import { createLabel } from './lab-visuals.js';

const VIEW_RADIUS = 12;
const SCALE = 2.65 / VIEW_RADIUS;
const POINT_COUNT = 8400;
const SLICE_SIZE = 161;
const HEIGHT = 2.72;
const POSITIVE_SLICE = [124, 194, 253];
const NEGATIVE_SLICE = [255, 166, 99];
const SLICE_BACKGROUND = [10, 24, 43];

const ORBITALS = {
  '1s': {
    meanRadius: 1.5, node: '无节点',
    wavefunction: (r) => Math.exp(-r) / Math.sqrt(Math.PI),
    radialWeight: (r) => r ** 2 * Math.exp(-2 * r),
    maxDensity: 1 / Math.PI,
  },
  '2s': {
    meanRadius: 6, node: '球面 r = 2a₀',
    wavefunction: (r) => (2 - r) * Math.exp(-r / 2) / (4 * Math.sqrt(2 * Math.PI)),
    radialWeight: (r) => r ** 2 * (2 - r) ** 2 * Math.exp(-r),
    maxDensity: 1 / (8 * Math.PI),
  },
  '2pz': {
    meanRadius: 5, node: '平面 z = 0',
    wavefunction: (r, z) => z * Math.exp(-r / 2) / (4 * Math.sqrt(2 * Math.PI)),
    radialWeight: (r) => r ** 4 * Math.exp(-r),
    maxDensity: Math.exp(-2) / (8 * Math.PI),
  },
};

export function radialCdf(orbital, radius) {
  const r = Math.max(0, radius), decay = Math.exp(-r);
  if (orbital === '1s') return 1 - Math.exp(-2 * r) * (1 + 2 * r + 2 * r * r);
  if (orbital === '2s') return 1 - decay * (r ** 4 + 4 * r ** 2 + 8 * r + 8) / 8;
  if (orbital === '2pz') return 1 - decay * (r ** 4 + 4 * r ** 3 + 12 * r ** 2 + 24 * r + 24) / 24;
  throw new RangeError('Unknown hydrogen orbital');
}

function radialDistribution(orbital) {
  const captured = radialCdf(orbital, VIEW_RADIUS);
  return fraction => {
    const threshold = Math.max(0, Math.min(1, fraction)) * captured;
    let low = 0, high = VIEW_RADIUS;
    for (let i = 0; i < 48; i++) {
      const mid = (low + high) / 2;
      if (radialCdf(orbital, mid) < threshold) low = mid;
      else high = mid;
    }
    return (low + high) / 2;
  };
}

function seededRandom(seed) {
  return () => {
    seed = (1664525 * seed + 1013904223) >>> 0;
    return (seed + 0.5) / 4294967296;
  };
}

function sliceNode(orbital, offset) {
  if (orbital === '1s') return '无节点';
  if (orbital === '2pz') return '直线 z = 0';
  if (Math.abs(offset) > 2) return '截面位于球形节点之外';
  if (Math.abs(offset) === 2) return '截面与球形节点相切';
  return '圆，半径 ' + Math.sqrt(4 - offset ** 2).toFixed(2) + ' a₀';
}

export default {
  id: 'hydrogen-orbitals',
  title: '氢原子的轨道与节点',
  summary: '切换 1s、2s 和 2p_z，比较位置概率、波函数符号和节点形状。移动截面可以观察三维节点留下的截线。',
  task: '选择「截面取点测量」。在 2p_z 轨道上比较 z = +2a₀ 和 −2a₀ 处的符号与概率密度，再把探针移到 z = 0。换成 2s，沿半径寻找球形节点。',
  model: '点云由理想氢原子的解析位置概率密度 |ψ|² 抽样，显示 r ≤ 12a₀ 的区域。蓝与橙表示所选实波函数的正负。截面颜色随相对密度非线性增强，探针显示解析概率密度。z 轴竖直，截面垂直于 y 轴。',
  legend: [
    { color: '#7cc2fd', label: '正号波函数' },
    { color: '#ffa663', label: '负号波函数' },
    { color: '#bdabfa', label: '节点参考面与截线' },
  ],
  camera: { position: [5.6, 4.8, 7.0], target: [0, HEIGHT, 0], framingAspect: 0.86, zoom: 1.01 },
  controls: [
    { key: 'orbital', label: '轨道', value: '2pz', options: [
      { value: '1s', label: '1s' },
      { value: '2s', label: '2s' },
      { value: '2pz', label: '2p_z' },
    ] },
    { key: 'view', label: '显示', value: 'both', options: [
      { value: 'both', label: '点云和截面' },
      { value: 'cloud', label: '概率点云' },
      { value: 'slice', label: '密度截面' },
      { value: 'probe', label: '截面取点测量' },
    ] },
    { key: 'sliceY', label: '截面 y 坐标', value: 0, min: -4, max: 4, step: 0.1, unit: 'a₀' },
    { key: 'probeX', label: '探针 x 坐标', value: 0, min: -12, max: 12, step: 0.1, digits: 1, unit: 'a₀' },
    { key: 'probeZ', label: '探针 z 坐标', value: 2, min: -12, max: 12, step: 0.1, digits: 1, unit: 'a₀' },
  ],
  mount({ THREE, scene }) {
    const display = new THREE.Group();
    display.position.y = HEIGHT;
    scene.add(display);
    const positive = new THREE.Color('#7cc2fd');
    const negative = new THREE.Color('#ffa663');
    const cache = new Map();
    const dotSide = 32;
    const dotData = new Uint8Array(dotSide * dotSide * 4);
    for (let y = 0; y < dotSide; y++) {
      for (let x = 0; x < dotSide; x++) {
        const radial = Math.hypot(2 * (x + 0.5) / dotSide - 1, 2 * (y + 0.5) / dotSide - 1);
        const pixel = (y * dotSide + x) * 4;
        dotData[pixel] = dotData[pixel + 1] = dotData[pixel + 2] = 255;
        dotData[pixel + 3] = 255 * Math.max(0, 1 - radial * radial) ** 1.8;
      }
    }
    const dotTexture = new THREE.DataTexture(dotData, dotSide, dotSide, THREE.RGBAFormat);
    dotTexture.minFilter = dotTexture.magFilter = THREE.LinearFilter;
    dotTexture.needsUpdate = true;

    function createCloud(key) {
      const { wavefunction } = ORBITALS[key];
      const radialSample = radialDistribution(key);
      const random = seededRandom(745399);
      const positions = new Float32Array(POINT_COUNT * 3);
      const colors = new Float32Array(POINT_COUNT * 3);
      for (let i = 0; i < POINT_COUNT; i++) {
        const r = radialSample(random());
        const azimuth = 2 * Math.PI * random();
        const uniform = 2 * random() - 1;
        const mu = key === '2pz' ? Math.cbrt(uniform) : uniform;
        const transverse = r * Math.sqrt(1 - mu ** 2);
        const z = r * mu;
        const index = i * 3;
        positions[index] = SCALE * transverse * Math.cos(azimuth);
        positions[index + 1] = SCALE * z;
        positions[index + 2] = SCALE * transverse * Math.sin(azimuth);
        const color = wavefunction(r, z) >= 0 ? positive : negative;
        color.toArray(colors, index);
      }
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
      const material = new THREE.PointsMaterial({
        map: dotTexture, vertexColors: true, size: key === '1s' ? 0.057 : 0.071,
        transparent: true, opacity: key === '1s' ? 0.34 : 0.48, alphaTest: 0.027,
        depthWrite: false, toneMapped: false,
      });
      const cloud = new THREE.Points(geometry, material);
      cloud.name = key + ' probability cloud';
      display.add(cloud);
      return cloud;
    }

    const nucleus = new THREE.Mesh(
      new THREE.SphereGeometry(0.064, 20, 16),
      new THREE.MeshStandardMaterial({ color: '#fcf0d7', emissive: '#8e602c', emissiveIntensity: 0.4, roughness: 0.26, metalness: 0.2 }),
    );
    display.add(nucleus);
    const axisGeometry = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, -2.65, 0), new THREE.Vector3(0, 2.65, 0),
    ]);
    const axis = new THREE.Line(axisGeometry, new THREE.LineDashedMaterial({
      color: '#b4c6e3', dashSize: 0.07, gapSize: 0.055, opacity: 0.38, transparent: true, depthWrite: false,
    }));
    axis.computeLineDistances();
    display.add(axis);

    const nodeSphere = new THREE.Group();
    nodeSphere.name = '2s nodal sphere';
    const ringMaterial = new THREE.MeshBasicMaterial({ color: '#bdabfa', transparent: true, opacity: 0.64, depthWrite: false, toneMapped: false });
    const rings = new THREE.TorusGeometry(2 * SCALE, 0.008, 8, 80);
    for (const [x, y] of [[0, 0], [Math.PI / 2, 0], [0, Math.PI / 2], [0, Math.PI / 4]]) {
      const ring = new THREE.Mesh(rings, ringMaterial);
      ring.rotation.set(x, y, 0);
      nodeSphere.add(ring);
    }
    const nodePlane = new THREE.Mesh(
      new THREE.CircleGeometry(2.42, 80),
      new THREE.MeshBasicMaterial({ color: '#8e82ca', transparent: true, opacity: 0.12, depthWrite: false, side: THREE.DoubleSide }),
    );
    nodePlane.rotation.x = -Math.PI / 2;
    nodePlane.name = '2pz nodal plane';
    const nodeRim = new THREE.Mesh(new THREE.TorusGeometry(2.42, 0.009, 7, 80), ringMaterial);
    nodeRim.rotation.x = -Math.PI / 2;
    nodeRim.position.y = 0.006;
    nodePlane.renderOrder = 1;
    nodeRim.renderOrder = 1;
    display.add(nodeSphere, nodePlane);
    display.add(nodeRim);

    const image = new Uint8Array(SLICE_SIZE * SLICE_SIZE * 4);
    const texture = new THREE.DataTexture(image, SLICE_SIZE, SLICE_SIZE, THREE.RGBAFormat);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.minFilter = texture.magFilter = THREE.LinearFilter;
    const slice = new THREE.Mesh(
      new THREE.PlaneGeometry(2 * VIEW_RADIUS * SCALE, 2 * VIEW_RADIUS * SCALE),
      new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }),
    );
    slice.name = 'orbital density section';
    display.add(slice);
    const guide = new THREE.LineLoop(
      new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(-2.65, -2.65, 0), new THREE.Vector3(2.65, -2.65, 0),
        new THREE.Vector3(2.65, 2.65, 0), new THREE.Vector3(-2.65, 2.65, 0),
      ]),
      new THREE.LineBasicMaterial({ color: '#8da4c5', transparent: true, opacity: 0.51, depthWrite: false }),
    );
    display.add(guide);
    const sliceNodeMaterial = new THREE.MeshBasicMaterial({ color: '#daceff', transparent: true, opacity: 0.9, depthWrite: false, toneMapped: false });
    const sliceNodeCircle = new THREE.Mesh(new THREE.TorusGeometry(2 * SCALE, 0.01, 8, 76), sliceNodeMaterial);
    const sliceNodeLine = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 4.72, 8), sliceNodeMaterial);
    sliceNodeLine.rotation.z = Math.PI / 2;
    sliceNodeLine.renderOrder = sliceNodeCircle.renderOrder = 5;
    display.add(sliceNodeCircle, sliceNodeLine);
    const probe = new THREE.Group();
    const targetRing = (radius, stroke, color) => {
      const line = new THREE.Mesh(new THREE.TorusGeometry(radius, stroke, 8, 48),
        new THREE.MeshBasicMaterial({ color, depthTest: false, depthWrite: false, toneMapped: false }));
      line.renderOrder = 8;
      return line;
    };
    probe.add(targetRing(0.094, 0.016, 0x102236), targetRing(0.091, 0.008, 0xffedaf));
    display.add(probe);
    let probeUI;
    let measuring = false;
    let sectionLabel;
    if (typeof document !== 'undefined') {
      const axisLabel = createLabel(THREE, 'z', { position: [0, 2.76, 0], color: '#b9d2f2', height: 0.21 });
      sectionLabel = createLabel(THREE, '密度截面', { position: [2.08, -2.40, 0], color: '#bcd4f5', height: 0.24 });
      axisLabel.renderOrder = sectionLabel.renderOrder = 6;
      display.add(axisLabel, sectionLabel);
    }
    let previousCloud;
    let sliceKey = '';

    function drawSection(key, offset, showOnlySlice) {
      const { wavefunction, maxDensity } = ORBITALS[key];
      const half = SLICE_SIZE / 2;
      const logScale = Math.log(61);
      for (let row = 0; row < SLICE_SIZE; row++) {
        const z = ((row + 0.5) / half - 1) * VIEW_RADIUS;
        for (let column = 0; column < SLICE_SIZE; column++) {
          const x = ((column + 0.5) / half - 1) * VIEW_RADIUS;
          const r = Math.sqrt(x * x + offset * offset + z * z);
          const psi = wavefunction(r, z);
          const intensity = Math.log1p(60 * psi ** 2 / maxDensity) / logScale;
          const tint = psi >= 0 ? POSITIVE_SLICE : NEGATIVE_SLICE;
          const index = (row * SLICE_SIZE + column) * 4;
          for (let channel = 0; channel < 3; channel++) {
            const background = SLICE_BACKGROUND[channel];
            image[index + channel] = showOnlySlice ? background + (tint[channel] - background) * intensity : tint[channel];
          }
          image[index + 3] = showOnlySlice ? 245 : Math.round(235 * intensity);
        }
      }
      texture.needsUpdate = true;
    }

    return {
      connect({ canvas, camera, controls, settings, getValues, applyValues, instrument }) {
        const rows = ['probeX', 'probeZ'].map(key => settings.querySelector('#setting-' + key).closest('.lab-setting'));
        probeUI = { camera, controls, rows, saved: new THREE.Vector3(), target: new THREE.Vector3() };
        const ray = new THREE.Raycaster();
        function sample(event) {
          const rect = canvas.getBoundingClientRect();
          ray.setFromCamera(new THREE.Vector2(2 * (event.clientX - rect.left) / rect.width - 1, 1 - 2 * (event.clientY - rect.top) / rect.height), camera);
          const hit = ray.intersectObject(slice, false)[0];
          if (hit) applyValues({ probeX: (2 * hit.uv.x - 1) * VIEW_RADIUS, probeZ: (2 * hit.uv.y - 1) * VIEW_RADIUS });
        }
        instrument({
          name: '密度截面', object: slice, key: 'sliceY', axis: [0,0,1],
          enabled: () => getValues().view !== 'probe',
          hint: '拖动平移截面，点按进入取点测量',
          onClick({hit}) {
            applyValues({ view:'probe', ...(hit ? {
              probeX:(2 * hit.uv.x - 1) * VIEW_RADIUS, probeZ:(2 * hit.uv.y - 1) * VIEW_RADIUS,
            } : {}) });
          },
        });
        instrument({
          name: '取点探针', object: slice, enabled: () => getValues().view === 'probe',
          anchor: () => probe.getWorldPosition(new THREE.Vector3()),
          hint: '在截面上拖动，连续测量概率密度',
          value: () => '(' + getValues().probeX.toFixed(1) + ', ' + getValues().probeZ.toFixed(1) + ') a₀',
          onClick: ({event,hit}) => { if (hit) sample(event); },
          onDrag: ({event}) => sample(event),
        });
      },
      update({ orbital, view, sliceY, probeX, probeZ }) {
        const isProbe = view === 'probe';
        const onlySlice = view === 'slice' || isProbe;
        if (probeUI) {
          const { camera, controls, saved, target, rows } = probeUI;
          for (const row of rows) row.hidden = !isProbe;
          if (isProbe !== measuring) {
            if (isProbe) {
              saved.copy(camera.position);
              target.copy(controls.target);
              controls.target.set(0, HEIGHT, 0);
              camera.position.set(0, HEIGHT, 9.8);
            } else {
              camera.position.copy(saved);
              controls.target.copy(target);
            }
            controls.update();
          }
        }
        measuring = isProbe;
        probe.visible = isProbe;
        probe.position.set(probeX * SCALE, probeZ * SCALE, sliceY * SCALE);
        if (previousCloud) previousCloud.visible = false;
        if (!onlySlice) {
          if (!cache.has(orbital)) cache.set(orbital, createCloud(orbital));
          previousCloud = cache.get(orbital);
          previousCloud.visible = true;
        }
        const showSlice = view !== 'cloud';
        slice.visible = guide.visible = showSlice;
        slice.position.z = guide.position.z = sliceY * SCALE;
        if (sectionLabel) {
          sectionLabel.visible = showSlice;
          sectionLabel.position.z = slice.position.z;
        }
        const renderKey = [orbital, sliceY, view].join(':');
        if (showSlice && sliceKey !== renderKey) {
          drawSection(orbital, sliceY, onlySlice);
          sliceKey = renderKey;
        }
        nodeSphere.visible = orbital === '2s' && !onlySlice;
        nodePlane.visible = orbital === '2pz' && !onlySlice;
        nodeRim.visible = nodePlane.visible;
        sliceNodeLine.visible = showSlice && orbital === '2pz';
        sliceNodeCircle.visible = showSlice && orbital === '2s' && Math.abs(sliceY) < 2;
        sliceNodeLine.position.z = sliceNodeCircle.position.z = slice.position.z;
        if (sliceNodeCircle.visible) sliceNodeCircle.scale.setScalar(Math.sqrt(1 - (sliceY / 2) ** 2));
        const readings = [
          { label: '轨道节点', value: ORBITALS[orbital].node },
          { label: '理论平均半径（全空间）', value: ORBITALS[orbital].meanRadius.toFixed(1) + ' a₀' },
          { label: 'r ≤ 12a₀ 内概率（解析积分）', value: (100 * radialCdf(orbital, VIEW_RADIUS)).toFixed(4) + '%' },
          { label: '点云抽样方法', value: POINT_COUNT.toLocaleString('zh-CN') + ' 点 · 解析径向 CDF 反演' },
          { label: '截面上的节点', value: showSlice ? sliceNode(orbital, sliceY) : '开启截面查看' },
        ];
        if (isProbe) {
          const radius = Math.hypot(probeX, sliceY, probeZ);
          const psi = ORBITALS[orbital].wavefunction(radius, probeZ);
          const atNode = (orbital === '2pz' && probeZ === 0) || (orbital === '2s' && Math.abs(radius - 2) < 1e-10);
          readings.push(
            { label: '探针处波函数符号', value: atNode ? '零（节点）' : psi > 0 ? '正' : '负' },
            { label: '探针处概率密度 |ψ|²', primary: true, value: (atNode ? '0' : (psi * psi).toPrecision(4)) + ' a₀⁻³' },
          );
        }
        return readings;
      },
    };
  },
};
