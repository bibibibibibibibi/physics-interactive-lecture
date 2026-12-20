import { fieldInstrument } from './field-instrument.js';
import { createDetector, line } from './optics-detector.js';
import { createSpeedSelector } from './molecular-speed-scene.js';
import {
  TRIALS, bandwidth, correctedDensity, densityUncertainty, maxwellDensity, mostProbableSpeed, sampleCount, selectedSpeed,
} from './molecular-speed-physics.js';

const minRpm = 100;
const maxRpm = 1400;
const stepRpm = 50;
const scanSize = (maxRpm - minRpm) / stepRpm + 1;
const plot = { left: 35, right: 263, top: 39, bottom: 153, maxSpeed: 900 };
const gold = '#ffcc7e';
const mint = '#76e2d4';

function lightBench(THREE, scene, renderer) {
  scene.background = new THREE.Color(0xb5bdbf);
  scene.fog = new THREE.Fog(0xb5bdbf, 17, 58);
  scene.environmentIntensity = 0.98;
  const sky = scene.children.find(light => light.isHemisphereLight);
  sky.groundColor.set(0x514840);
  sky.intensity = 1.06;
  const key = scene.children.find(light => light.isDirectionalLight);
  key.position.set(-3.5, 6, 5);
  key.color.set(0xfff4dd);
  key.intensity = 1.85;
  // A nearby work light gives the steel different highlights across its length.
  const workLight = new THREE.PointLight(0xfff4e3, 32, 14);
  workLight.position.set(0.8, 3.2, 3.8);
  scene.add(workLight);
  if (renderer) {
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.VSMShadowMap;
    key.castShadow = true;
    key.shadow.mapSize.set(768, 768);
    key.shadow.radius = 3.5;
    key.shadow.blurSamples = 5;
    Object.assign(key.shadow.camera, { left: -6.4, right: 6.4, top: 4.8, bottom: -4.8, near: 1, far: 18 });
    key.shadow.camera.updateProjectionMatrix();
    key.shadow.normalBias = 0.012;
    key.shadow.bias = -0.00025;
  }
  scene.traverse(mesh => {
    if (!mesh.isMesh || mesh.material.transparent) return;
    mesh.receiveShadow = true;
    // Fine hardware receives shadows. Larger components cast the silhouettes.
    mesh.geometry.computeBoundingSphere();
    mesh.castShadow = mesh.geometry.boundingSphere.radius > 0.28;
  });
  const size = 96;
  const grain = new Uint8Array(size * size * 4);
  let seed = 8347;
  for (let i = 0; i < grain.length; i += 4) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const value = 218 + (seed >>> 28);
    grain.set([value, value, value, 255], i);
  }
  const surface = new THREE.DataTexture(grain, size, size);
  surface.colorSpace = THREE.SRGBColorSpace;
  surface.wrapS = surface.wrapT = THREE.RepeatWrapping;
  surface.repeat.set(190, 190);
  surface.magFilter = THREE.LinearFilter;
  surface.minFilter = THREE.LinearMipmapLinearFilter;
  surface.generateMipmaps = true;
  surface.needsUpdate = true;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(160, 160),
    new THREE.MeshStandardMaterial({ color: 0x444c4b, roughness: 0.79, map: surface }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -1.966;
  floor.receiveShadow = true;
  scene.add(floor);
}

function drawScan(ctx, rows, values, corrected) {
  const density = v => 1000 * maxwellDensity(v, values.temperature);
  const points = rows.map(row => ({
    v: selectedSpeed(row.rpm),
    y: corrected ? 1000 * correctedDensity(row.count, row.shots, row.rpm, values.temperature) : row.count / row.shots,
  }));
  const peak = corrected ? density(mostProbableSpeed(values.temperature)) : 1000;
  const increment = corrected ? 1 : 250;
  const limit = increment * Math.ceil(Math.max(peak, ...points.map(p => p.y)) * 1.05 / increment);
  const x = v => plot.left + (plot.right - plot.left) * v / plot.maxSpeed;
  const y = n => plot.bottom - (plot.bottom - plot.top) * n / limit;
  ctx.fillStyle = '#d4e5f2';
  ctx.fillText(corrected ? '炉内概率密度（10⁻³ s/m）' : '平均接收数（每万粒子）', 10, 17);
  ctx.font = '11px system-ui, sans-serif';
  ctx.fillStyle = '#adbfce';
  for (let i = 0; i <= 2; i++) {
    const n = limit * i / 2;
    line(ctx, plot.left, y(n), plot.right, y(n), '#37516a');
    ctx.textAlign = 'right';
    ctx.fillText(String(n), plot.left - 5, y(n));
  }
  ctx.textAlign = 'center';
  for (let v = 0; v <= plot.maxSpeed; v += 150) {
    line(ctx, x(v), plot.bottom, x(v), plot.bottom + 4, '#8ca5b9');
    ctx.fillText(String(v), x(v), plot.bottom + 14);
  }
  ctx.textAlign = 'right';
  ctx.fillText('速率（m/s）', plot.right, plot.bottom + 34);

  const cursor = x(selectedSpeed(values.rpm));
  ctx.setLineDash([2, 3]);
  line(ctx, cursor, plot.top, cursor, plot.bottom, '#8b9fb3');
  ctx.setLineDash([]);
  if (corrected) {
    ctx.beginPath();
    for (let v = 0; v <= plot.maxSpeed; v += 5) {
      if (v === 0) ctx.moveTo(x(v), y(0));
      else ctx.lineTo(x(v), y(density(v)));
    }
    ctx.strokeStyle = gold;
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }
  for (const p of points) {
    if (!corrected) line(ctx, x(p.v), plot.bottom, x(p.v), y(p.y), '#438e92', 2.5);
    ctx.beginPath();
    ctx.arc(x(p.v), y(p.y), 2.8, 0, 2 * Math.PI);
    ctx.fillStyle = mint;
    ctx.fill();
  }
  ctx.textAlign = 'left';
  ctx.fillStyle = mint;
  ctx.fillText('● 测量点', 9, 205);
  if (corrected) {
    ctx.fillStyle = gold;
    ctx.fillText('━ 麦克斯韦理论', 78, 205);
  }
  if (!points.length) {
    ctx.textAlign = 'center';
    ctx.fillStyle = '#d4e5f2';
    ctx.fillText('等待采样', x(660), y(limit * 0.64));
  }
}

export default {
  id: 'molecular-speed-distribution',
  camera: { position: [6.6, 3.65, 10.9], target: [0.24, 0, 0], framingAspect: 1.48, zoom: 1.34, minDistance: 2.6, maxDistance: 18 },
  legend: [
    { color: '#63f8c8', label: '中心速率粒子' },
    { color: '#ffb06d', label: '其他入射粒子' },
  ],
  task: '上下拖动选速盘调节转速，在 450 r/min 下点击接收片 D 测量一次。分子从 B 飞到 C 时，第二个狭缝恰好转过多少角度？再自动扫描，比较原始计数和校正分布的峰位。升高炉温后重新扫描，观察峰位怎样移动。',
  model: '束线按教材图 12-9 布置。剖视图移去了部分箱壁，测量时装置处于真空中。铊炉内的蒸气处于热平衡，逸出后在真空中自由飞行。双盘相距 ℓ = 0.20 m，两缝错开 θ = 2°，各缝全角宽 0.16°。当飞行时间 ℓ/v 等于圆盘转过错角的时间 θ/ω 时，中心速率 v₀ = ωℓ/θ。模拟取主透射带。动画放大错角、缝宽和粒子，放慢运动以展示筛选过程。\n每批从已通过 B 的逸出束中随机抽取一万个粒子。快粒子更容易逸出，束内速率密度为 vf(v)/〈v〉。用屏上接收比例除以等效带宽，再乘以 〈v〉/v₀，可估计炉内密度 f(v₀)。接收片上的沉积斑按当前温度与转速下的累计计数示意。这里 〈v〉 按炉温和铊的摩尔质量计算。每个测量点都保留了随机计数的波动。',
  controls: [
    { key: 'rpm', label: '圆盘转速', min: minRpm, max: maxRpm, step: stepRpm, value: 450, unit: 'r/min' },
    { key: 'temperature', label: '铊炉温度', min: 650, max: 1150, step: 10, value: 870, unit: 'K' },
  ],
  mount({ THREE, scene, renderer }) {
    const apparatus = createSpeedSelector(THREE, scene);
    lightBench(THREE, scene, renderer);
    const series = new Map();
    let values;
    let strip, detector, rawButton, correctedButton;
    let corrected = false;
    let timer = null;
    let scanningStep = false;
    let nextRpm;

    function refresh() {
      if (!values || !detector) return;
      const rows = series.get(values.temperature);
      const current = rows.get(values.rpm);
      apparatus.setDeposit(current?.count ?? 0);
      strip.reading.textContent = current
        ? values.rpm + ' r/min · 累计 ' + current.count + ' 个 / ' + current.shots + ' 批'
        : values.rpm + ' r/min · 待测量';
      strip.buttons[0].disabled = timer !== null;
      strip.buttons[1].textContent = timer === null ? '自动扫描' : '停止扫描';
      rawButton.setAttribute('aria-pressed', String(!corrected));
      correctedButton.setAttribute('aria-pressed', String(corrected));
      rawButton.disabled = !corrected;
      correctedButton.disabled = corrected;
      let summary = values.temperature + ' K · 已测 ' + rows.size + ' / ' + scanSize + ' 个转速';
      if (rows.size === scanSize) {
        const ordinate = row => corrected
          ? correctedDensity(row.count, row.shots, row.rpm, values.temperature) : row.count / row.shots;
        const peak = [...rows.values()].reduce((a, b) => ordinate(a) >= ordinate(b) ? a : b);
        summary += ' · 最高测点 ' + selectedSpeed(peak.rpm).toFixed(0) + ' m/s';
      }
      detector.setReading(summary);
      detector.refresh();
    }

    function sample() {
      const rows = series.get(values.temperature);
      const row = rows.get(values.rpm) ?? { rpm: values.rpm, shots: 0, count: 0 };
      row.count += sampleCount(values.rpm, values.temperature);
      row.shots++;
      rows.set(row.rpm, row);
    }

    function stopScan() {
      clearInterval(timer);
      timer = null;
    }

    return {
      update(next) {
        // applyValues updates the shared controls object in place.
        if (values && !scanningStep && (next.temperature !== values.temperature || next.rpm !== values.rpm)) stopScan();
        values = { ...next };
        if (!series.has(values.temperature)) series.set(values.temperature, new Map());
        apparatus.update(values);
        refresh();
      },
      reset() { stopScan(); },
      frame(dt) { return apparatus.frame(dt); },
      read() {
        const row = series.get(values.temperature).get(values.rpm);
        return [
          { label: '选中速率', value: selectedSpeed(values.rpm).toFixed(0) + ' m/s', primary: true },
          { label: '盘间飞行时间', value: (200 / selectedSpeed(values.rpm)).toFixed(3) + ' ms' },
          { label: '等效带宽', value: bandwidth(values.rpm).toFixed(1) + ' m/s' },
          { label: '屏上累计计数', value: row ? row.count + ' / ' + (row.shots * TRIALS).toLocaleString('zh-CN') : '待测量' },
          { label: '校正概率密度', value: row ? correctedDensity(row.count, row.shots, row.rpm, values.temperature).toExponential(2) + ' s/m' : '待测量' },
          { label: '计数统计标准差（1σ）', value: row ? '± ' + densityUncertainty(row.count, row.shots, row.rpm, values.temperature).toExponential(2) + ' s/m' : '待测量' },
          { label: '计数不确定度来源', value: row ? 'Poisson √N；未含系统误差' : '—' },
          { label: '理论最概然速率', value: mostProbableSpeed(values.temperature).toFixed(1) + ' m/s' },
        ];
      },
      connect({ viewport, settings, data, controls, applyValues, invalidate, instrument }) {
        controls.maxPolarAngle = Math.PI * 0.53;
        const shell = document.createElement('button');
        shell.type = 'button';
        shell.className = 'experiment-camera-select';
        shell.style.inset = '8px 8px auto auto';
        shell.style.width = 'auto';
        let cutaway = true;
        function reflectShell() {
          apparatus.setCutaway(cutaway);
          shell.textContent = cutaway ? '查看整机外观' : '剖开真空箱';
          invalidate();
        }
        shell.addEventListener('click', () => {
          cutaway = !cutaway;
          reflectShell();
        });
        viewport.querySelector('select.experiment-camera-select')?.addEventListener('change', () => {
          cutaway = true;
          reflectShell();
        });
        viewport.append(shell);
        reflectShell();
        const calibration = document.createElement('section');
        calibration.className = 'experiment-model';
        const heading = document.createElement('h3');
        heading.textContent = '双盘选速条件';
        const description = document.createElement('p');
        description.textContent = '盘距 ℓ = 0.20 m，错角 θ = 2°。当分子依次穿过两道狭缝的中心时，盘间飞行时间等于第二道缝转到束线所用的时间。';
        const equation = document.createElement('p');
        equation.textContent = 'ℓ / v₀ = θ / ω';
        calibration.append(heading, description, equation);
        settings.append(calibration);
        function measure() {
          sample();
          applyValues({});
        }
        function interruptScan() {
          if (timer !== null) { stopScan(); refresh(); }
        }
        instrument({
          name: '选速电机', hint: '上下拖动调节双盘转速，每格 50 r/min', axis: [0, 1, 0],
          object: () => cutaway ? [...apparatus.rotors, apparatus.motor] : apparatus.motor,
          anchor: () => (cutaway ? apparatus.rotors[1] : apparatus.motor).getWorldPosition(new THREE.Vector3()),
          key: 'rpm', pixels: 208, onStart: interruptScan,
          value: () => values.rpm + ' r/min · ' + selectedSpeed(values.rpm).toFixed(0) + ' m/s',
        });
        instrument({
          name: '炉温调节', hint: '上下拖动改变炉温，按炉温分组记录', object: apparatus.furnace,
          key: 'temperature', pixels: 220, axis: [0, 1, 0], enabled: () => cutaway, onStart: interruptScan,
        });
        instrument({
          name: '接收片 D', hint: '点击采集一批，重复点击累加', object: apparatus.collector,
          enabled: () => cutaway && timer === null, onClick: measure,
        });
        function scanTick() {
          scanningStep = true;
          applyValues({ rpm: nextRpm });
          scanningStep = false;
          nextRpm += stepRpm;
          if (nextRpm > maxRpm) stopScan();
          measure();
        }
        function toggleScan() {
          if (timer !== null) { stopScan(); refresh(); return; }
          nextRpm = minRpm;
          timer = setInterval(scanTick, 180);
          scanTick();
        }
        function showGraph() {
          if (data.hidden) document.querySelector('[data-lab-toggle="data"]').click();
          data.scrollTop = 0;
          (corrected ? rawButton : correctedButton).focus({ preventScroll: true });
        }
        strip = fieldInstrument(viewport, '速率测量', [
          ['测量当前转速', measure], ['自动扫描', toggleScan], ['查看分布', showGraph],
        ]);
        detector = createDetector(data, {
          title: '速率分布测量',
          description: '每批取通过首盘的 10 000 个粒子。重复测量同一转速可累加计数。点图选取转速，或用左右方向键调节。',
          height: 217,
          draw(ctx) { drawScan(ctx, [...series.get(values.temperature).values()], values, corrected); },
          pick(px) {
            const speed = (px - plot.left) / (plot.right - plot.left) * plot.maxSpeed;
            const rpm = Math.round(speed / selectedSpeed(stepRpm)) * stepRpm;
            applyValues({ rpm: Math.min(maxRpm, Math.max(minRpm, rpm)) });
          },
          key(key) {
            if (key !== 'ArrowLeft' && key !== 'ArrowRight') return false;
            const rpm = values.rpm + (key === 'ArrowLeft' ? -stepRpm : stepRpm);
            applyValues({ rpm: Math.min(maxRpm, Math.max(minRpm, rpm)) });
            return true;
          },
        });
        rawButton = detector.button('原始计数', () => { corrected = false; refresh(); });
        correctedButton = detector.button('校正分布', () => { corrected = true; refresh(); });
      },
    };
  },
};
