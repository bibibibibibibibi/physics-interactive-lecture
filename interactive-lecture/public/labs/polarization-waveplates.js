import { createLabel, createTube } from './lab-visuals.js';
import { createDetector, line } from './optics-detector.js';
import { addRailScale, makeRotationMount, connectRotationMounts, sourceCollar } from './optics-rotation.js';

const DEGREES = Math.PI / 180;
const HEIGHT = 1;
const AMPLITUDE = 0.68;
const SAMPLE_X = 1.1;
const ANALYZER_X = 2.0;
const SAMPLE_COUNT = 94;
const WAVE_NUMBER = (2 * Math.PI) / 1.6;
const PHASE_DELAY = { none: 0, quarter: Math.PI / 2, half: Math.PI };

export function throughAnalyzer(fast, slow, delay, relativeAngle, leak = 0) {
  const f = fast * Math.cos(relativeAngle);
  const s = slow * Math.sin(relativeAngle);
  const ideal = Math.max(0, Math.min(1, f * f + s * s + 2 * f * s * Math.cos(delay)));
  return (1 - leak) * ideal + leak * (1 - ideal);
}

export function settings({ inputAngle, plateAxis, plate, analyzerAngle, extinction = 'ideal' }) {
  const phi = inputAngle * DEGREES;
  const alpha = plateAxis * DEGREES;
  const beta = analyzerAngle * DEGREES;
  const delta = PHASE_DELAY[plate];
  const fast = Math.cos(phi - alpha);
  const slow = Math.sin(phi - alpha);
  const leak = extinction === 'ideal' ? 0 : 1 / Number(extinction);
  const idealIntensity = throughAnalyzer(fast, slow, delta, beta - alpha);
  const intensity = throughAnalyzer(fast, slow, delta, beta - alpha, leak);
  const eigenGap = Math.hypot(fast ** 2 - slow ** 2, 2 * fast * slow * Math.cos(delta));
  const axisRatio = Math.sqrt(Math.max(0, 1 - eigenGap) / (1 + eigenGap));
  return {
    phi, alpha, beta, delta, fast, slow, axisRatio, leak, idealIntensity,
    intensity,
    cosAlpha: Math.cos(alpha), sinAlpha: Math.sin(alpha),
    cosBeta: Math.cos(beta), sinBeta: Math.sin(beta),
  };
}

export default {
  id: 'polarization-waveplates',
  title: '光的偏振与波片',
  summary: '沿传播轴查看电场的两个横向分量，在固定截面描出偏振椭圆，并转动检偏器观察透射强度。',
  task: '拖动光源的起偏器调节入射方向。转动检偏器的刻度环，观察默认圆偏振的透射强度。换半波片再转动，寻找消光方向。可以沿实物圆环拖动，也可以左右拖动角度标签。',
  model: '计算单色平面波经过理想波片和非理想线偏振检偏器后的光强。波片只改变快、慢轴分量的相对相位，忽略吸收和反射。检偏器可设消光比；非理想透射写为 (1−ε)I∥ + εI⊥，两个正交方向之和仍等于入射强度。图中缩短了空间波长并放慢动画。',
  legend: [
    { color: '#63dec9', label: '电场 y 分量' },
    { color: '#bca7fa', label: '电场 z 分量' },
    { color: '#8bc7ff', label: '合成电场' },
    { color: '#ffba77', label: '固定截面的偏振轨迹' },
  ],
  camera: { position: [4.9, 3.32, 6.18], target: [0.15, 1.0, 0], framingAspect: 1.0, zoom: 0.96 },
  controls: [
    { key: 'inputAngle', label: '入射线偏振方向', value: 45, min: 0, max: 180, step: 1, unit: '°' },
    { key: 'plate', label: '波片', value: 'quarter', options: [
      { value: 'none', label: '移除波片' },
      { value: 'quarter', label: '四分之一波片' },
      { value: 'half', label: '半波片' },
    ] },
    { key: 'plateAxis', label: '波片快轴方向', value: 0, min: 0, max: 180, step: 1, unit: '°' },
    { key: 'analyzerAngle', label: '检偏轴方向', value: 0, min: 0, max: 180, step: 1, unit: '°' },
    { key: 'extinction', label: '检偏器消光比', value: 'ideal', options: [
      { value: 'ideal', label: '理想检偏器' }, { value: '10000', label: '10 000 : 1' }, { value: '1000', label: '1 000 : 1' },
    ] },
  ],
  mount({ THREE, scene }) {
    const existing = new Set(scene.children);
    const steel = new THREE.MeshStandardMaterial({ color: '#546b89', metalness: 0.7, roughness: 0.30 });
    const railMaterial = new THREE.MeshStandardMaterial({ color: '#293e5a', metalness: 0.55, roughness: 0.35 });
    const chrome = new THREE.MeshStandardMaterial({ color: '#bdcee4', metalness: 0.78, roughness: 0.22 });
    const sourceMetal = new THREE.MeshStandardMaterial({ color: '#345766', metalness: 0.62, roughness: 0.29 });
    const amberMetal = new THREE.MeshStandardMaterial({ color: '#95603b', metalness: 0.55, roughness: 0.31 });
    const shape = (geometry, material, x, y, z) => {
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(x, y, z);
      return mesh;
    };
    const box = (w, h, d, material, x, y, z) => shape(new THREE.BoxGeometry(w, h, d), material, x, y, z);
    const cylinder = (radius, depth, material, x, y, z) => {
      const mesh = shape(new THREE.CylinderGeometry(radius, radius, depth, 48), material, x, y, z);
      mesh.rotation.z = Math.PI / 2;
      return mesh;
    };
    const emissive = (color) => new THREE.MeshBasicMaterial({ color, toneMapped: false });

    const base = box(6.2, 0.14, 1.92, railMaterial, 0, -0.045, 0);
    const top = box(6.05, 0.042, 1.82, steel, 0, 0.025, 0);
    scene.add(base, top);
    addRailScale(THREE, scene, -2.92, 2.92, 0.048, 0.75);
    for (const x of [-2.79,2.79]) for (const z of [-.69,.69]) {
      scene.add(shape(new THREE.CylinderGeometry(.125,.14,.10,24), railMaterial, x,-.17,z));
    }
    for (const z of [-0.58, 0.58]) {
      scene.add(box(5.85, 0.058, 0.075, railMaterial, 0, 0.075, z));
      for (const x of [-2.86, 2.86]) scene.add(shape(new THREE.CylinderGeometry(0.045, 0.045, 0.027, 6), chrome, x, 0.116, z));
    }
    scene.add(createTube(THREE, [[-2.92, HEIGHT, 0], [2.98, HEIGHT, 0]], { color: '#8d9fb8', radius: 0.007, opacity: 0.42 }));

    function opticalStand(x, height, collarMaterial) {
      const stand = new THREE.Group();
      stand.position.x = x;
      stand.add(
        box(0.46, 0.12, 0.48, railMaterial, 0, 0.11, 0),
        shape(new THREE.CylinderGeometry(0.064, 0.082, height, 18), steel, 0, 0.18 + height / 2, 0),
        shape(new THREE.CylinderGeometry(0.13, 0.13, 0.10, 32), collarMaterial, 0, 0.18 + height, 0),
      );
      return stand;
    }

    const source = new THREE.Group();
    source.add(
      opticalStand(-2.66, 0.61, sourceMetal),
      cylinder(0.18, 0.44, sourceMetal, -2.68, HEIGHT, 0),
      cylinder(0.184, 0.09, steel, -2.86, HEIGHT, 0),
      cylinder(0.151, 0.09, chrome, -2.47, HEIGHT, 0),
      cylinder(0.094, 0.012, emissive('#8bc7ff'), -2.421, HEIGHT, 0),
    );
    for (let i=0; i<5; i++) source.add(cylinder(.203,.021,steel,-2.84+i*.054,HEIGHT,0));
    scene.add(source);
    const polarizer = sourceCollar(THREE, scene, -2.55, HEIGHT);

    function opticalPlate(x, glassColor, axisColor, metal) {
      const group = new THREE.Group();
      group.position.x = x;
      const dial = makeRotationMount(THREE,group,{x:0,y:HEIGHT,radius:.91,accent:axisColor});
      const ring = new THREE.TorusGeometry(0.785, 0.022, 16, 80);
      const firstRim = shape(ring, metal, -0.038, HEIGHT, 0);
      const secondRim = shape(ring, metal, 0.038, HEIGHT, 0);
      firstRim.rotation.y = secondRim.rotation.y = Math.PI / 2;
      const highlight = shape(new THREE.TorusGeometry(0.815, 0.011, 8, 80), chrome, 0.088, HEIGHT, 0);
      highlight.rotation.y = Math.PI / 2;
      const glass = shape(new THREE.CircleGeometry(0.79, 64), new THREE.MeshPhysicalMaterial({
        color: glassColor, side: THREE.DoubleSide, opacity: 0.18, transparent: true, depthWrite: false,
        metalness: 0.1, roughness: 0.21, clearcoat: 0.62,
      }), 0, HEIGHT, 0);
      glass.rotation.y = Math.PI / 2;
      const stripe = new THREE.Group();
      stripe.position.set(0.109, HEIGHT, 0);
      stripe.add(
        box(0.025, 1.49, 0.025, emissive(axisColor), 0, 0, 0),
        box(0.043, 0.065, 0.062, emissive(axisColor), 0, -0.78, 0),
        box(0.043, 0.065, 0.062, emissive(axisColor), 0, 0.78, 0),
      );
      group.add(opticalStand(0, 0.14, metal), firstRim, secondRim, highlight, glass, stripe);
      scene.add(group);
      return { group, stripe, dial, glass };
    }
    const plate = opticalPlate(0, '#6e9dd4', '#8bc7ff', steel);
    const analyzer = opticalPlate(ANALYZER_X, '#e4a666', '#ffba77', amberMetal);
    const sensor = new THREE.Group();
    const sensorLight = cylinder(0.138, 0.025, emissive('#cffaff'), 2.76, HEIGHT, 0);
    sensor.add(
      opticalStand(2.95, 0.60, amberMetal),
      cylinder(0.235, 0.20, railMaterial, 2.94, HEIGHT, 0),
      cylinder(0.208, 0.055, chrome, 2.815, HEIGHT, 0),
      sensorLight,
    );
    scene.add(sensor);

    const sides = 8;
    const turn = Array.from({ length: sides }, (_, index) => {
      const angle = index * 2 * Math.PI / sides;
      return [Math.cos(angle), Math.sin(angle)];
    });
    const alongOptics = new THREE.Vector3(1, 0, 0);
    const transverse = new THREE.Vector3(0, 0, 1);
    const start = new THREE.Vector3(), end = new THREE.Vector3(), centre = new THREE.Vector3();
    const tangent = new THREE.Vector3(), normal = new THREE.Vector3(), binormal = new THREE.Vector3();
    function curve(count, color, radius, closed = false) {
      const points = new THREE.BufferAttribute(new Float32Array(count * 3), 3);
      const vertices = new THREE.BufferAttribute(new Float32Array(count * sides * 3), 3);
      vertices.setUsage(THREE.DynamicDrawUsage);
      const indices = [];
      for (let ring = 0; ring < (closed ? count : count - 1); ring++) {
        for (let side = 0; side < sides; side++) {
          const nextSide = (side + 1) % sides;
          const here = ring * sides;
          const next = ((ring + 1) % count) * sides;
          indices.push(here + side, here + nextSide, next + side, here + nextSide, next + nextSide, next + side);
        }
      }
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', vertices);
      geometry.setIndex(indices);
      const mesh = new THREE.Mesh(geometry, emissive(color));
      mesh.frustumCulled = false;
      const reference = closed || count === 2 ? alongOptics : transverse;
      const flush = () => {
        for (let index = 0; index < count; index++) {
          const before = closed ? (index + count - 1) % count : Math.max(0, index - 1);
          const after = closed ? (index + 1) % count : Math.min(count - 1, index + 1);
          centre.fromBufferAttribute(points, index);
          start.fromBufferAttribute(points, before);
          end.fromBufferAttribute(points, after);
          tangent.subVectors(end, start);
          if (tangent.lengthSq() < 1e-10) tangent.subVectors(end, centre);
          tangent.normalize();
          normal.crossVectors(tangent, reference).normalize().multiplyScalar(radius);
          binormal.crossVectors(tangent, normal);
          for (let side = 0; side < sides; side++) {
            const [cos, sin] = turn[side];
            vertices.setXYZ(index * sides + side,
              centre.x + normal.x * cos + binormal.x * sin,
              centre.y + normal.y * cos + binormal.y * sin,
              centre.z + normal.z * cos + binormal.z * sin,
            );
          }
        }
        vertices.needsUpdate = true;
      };
      scene.add(mesh);
      return { points, count, flush, mesh };
    }
    const incident = curve(SAMPLE_COUNT, '#95c4ee', 0.018);
    const fieldY = curve(SAMPLE_COUNT, '#63dec9', 0.013);
    const fieldZ = curve(SAMPLE_COUNT, '#bca7fa', 0.013);
    const resultant = curve(SAMPLE_COUNT, '#8bc7ff', 0.023);
    const passed = curve(44, '#9bcefb', 0.023);
    const ellipse = curve(84, '#ffba77', 0.014, true);
    const fieldVector = curve(2, '#ffba77', 0.021);
    scene.add(
      createTube(THREE, [[SAMPLE_X, HEIGHT - 0.76, 0], [SAMPLE_X, HEIGHT + 0.76, 0]], { color: '#cba786', radius: 0.007, opacity: 0.52 }),
      createTube(THREE, [[SAMPLE_X, HEIGHT, -0.76], [SAMPLE_X, HEIGHT, 0.76]], { color: '#cba786', radius: 0.007, opacity: 0.52 }),
    );

    if (typeof document !== 'undefined') {
      const addLabel = (caption, position, color) => {
        const label = createLabel(THREE, caption, { height: 0.24, color, position });
        scene.add(label);
        return label;
      };
      addLabel('入射光', [-2.46, 1.52, -0.16], '#b9dfff');
      addLabel('固定采样截面', [SAMPLE_X, 0.38, 0.78], '#ffcc9c');
    }

    const tracker = new THREE.Mesh(
      new THREE.SphereGeometry(0.062, 14, 10),
      new THREE.MeshBasicMaterial({ color: '#ffce91', toneMapped: false }),
    );
    scene.add(tracker);
    const detectorBackground = new THREE.Color('#263d5b');
    const detectorBright = new THREE.Color('#a5f2ff');
    const field = [0, 0];
    let polarization, detector, updateDials;
    let phaseTime = 0;
    let sectionView = false;
    let componentReading, yReading, zReading;
    const scope = new THREE.Group();
    scope.visible = false;
    scene.add(scope);
    const backing = shape(new THREE.PlaneGeometry(1.8,1.8), emissive('#172c3c'), SAMPLE_X-.035, HEIGHT, 0);
    backing.rotation.y = Math.PI/2;
    scope.add(backing);
    const ticks=[];
    for(let n=-4;n<=4;n++){
      const p=n*.17;
      ticks.push(SAMPLE_X-.018,HEIGHT-.76,p, SAMPLE_X-.018,HEIGHT+.76,p);
      ticks.push(SAMPLE_X-.018,HEIGHT+p,-.76, SAMPLE_X-.018,HEIGHT+p,.76);
    }
    const grid=new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(ticks,3));
    scope.add(new THREE.LineSegments(grid,new THREE.LineBasicMaterial({color:0x375264})));
    const componentPoints = new THREE.BufferAttribute(new Float32Array(12), 3);
    const componentGeometry = new THREE.BufferGeometry();
    componentGeometry.setAttribute('position', componentPoints);
    const componentColors = new Float32Array(12);
    for(let i=0; i<4; i++) new THREE.Color(i<2 ? '#63dec9' : '#bca7fa').toArray(componentColors, i*3);
    componentGeometry.setAttribute('color',new THREE.BufferAttribute(componentColors,3));
    const components = new THREE.LineSegments(componentGeometry, new THREE.LineBasicMaterial({vertexColors:true,toneMapped:false}));
    components.frustumCulled = false;
    scope.add(components);
    if (typeof document !== 'undefined') {
      scope.add(createLabel(THREE,'+y',{position:[SAMPLE_X+.01,HEIGHT+.79,0],height:.14}));
      scope.add(createLabel(THREE,'+z',{position:[SAMPLE_X+.01,HEIGHT,.79],height:.14}));
    }

    // Keep the sampling plane visible through the downstream optics in axial view.
    const rig = new THREE.Group();
    const sampleObjects = new Set([scope,tracker,fieldVector.mesh,ellipse.mesh]);
    for(const object of [...scene.children]) if(!existing.has(object) && !sampleObjects.has(object)) rig.add(object);
    scene.add(rig);
    function showComponents(ey,ez) {
      componentPoints.setXYZ(0,SAMPLE_X+.005,HEIGHT,ez);
      componentPoints.setXYZ(1,SAMPLE_X+.005,HEIGHT+ey,ez);
      componentPoints.setXYZ(2,SAMPLE_X+.005,HEIGHT+ey,0);
      componentPoints.setXYZ(3,SAMPLE_X+.005,HEIGHT+ey,ez);
      componentPoints.needsUpdate=true;
      if(componentReading) {
        const signed = v => (Math.abs(v) < .0005 ? 0 : v).toFixed(3);
        yReading.textContent = signed(ey / AMPLITUDE);
        zReading.textContent = signed(ez / AMPLITUDE);
      }
    }
    function opticalComponents(phase) {
      const fastField = polarization.fast * Math.cos(phase) * AMPLITUDE;
      const slowField = polarization.slow * Math.cos(phase + polarization.delta) * AMPLITUDE;
      field[0] = fastField * polarization.cosAlpha - slowField * polarization.sinAlpha;
      field[1] = fastField * polarization.sinAlpha + slowField * polarization.cosAlpha;
      return field;
    }

    function drawField() {
      const inputY = Math.cos(polarization.phi);
      const inputZ = Math.sin(polarization.phi);
      for (let index = 0; index < SAMPLE_COUNT; index++) {
        const ratio = index / (SAMPLE_COUNT - 1);
        const xIn = -2.42 + ratio * 2.42;
        const incidentValue = AMPLITUDE * Math.cos(WAVE_NUMBER * xIn - phaseTime);
        incident.points.setXYZ(index, xIn, HEIGHT + inputY * incidentValue, inputZ * incidentValue);

        const xOut = ratio * ANALYZER_X;
        const [ey, ez] = opticalComponents(WAVE_NUMBER * xOut - phaseTime);
        fieldY.points.setXYZ(index, xOut, HEIGHT + ey, 0);
        fieldZ.points.setXYZ(index, xOut, HEIGHT, ez);
        resultant.points.setXYZ(index, xOut, HEIGHT + ey, ez);
      }
      for (let index = 0; index < passed.count; index++) {
        const x = ANALYZER_X + (index / (passed.count - 1)) * 0.75;
        const [ey, ez] = opticalComponents(WAVE_NUMBER * x - phaseTime);
        const amplitude = ey * polarization.cosBeta + ez * polarization.sinBeta;
        passed.points.setXYZ(index, x, HEIGHT + amplitude * polarization.cosBeta, amplitude * polarization.sinBeta);
      }
      const [ey, ez] = opticalComponents(WAVE_NUMBER * SAMPLE_X - phaseTime);
      if (sectionView) showComponents(ey,ez);
      tracker.position.set(SAMPLE_X, HEIGHT + ey, ez);
      fieldVector.points.setXYZ(0, SAMPLE_X, HEIGHT, 0);
      fieldVector.points.setXYZ(1, SAMPLE_X, HEIGHT + ey, ez);
      for (const item of [incident, fieldY, fieldZ, resultant, passed, fieldVector]) item.flush();
    }

    return {
      connect(workspace) {
        const { data, applyValues, getValues } = workspace;
        const {camera,controls,viewport}=workspace;
        componentReading=document.createElement('p');
        componentReading.className='optical-components';
        componentReading.innerHTML = 'E<sub>y</sub> / E₀ <b></b>　 E<sub>z</sub> / E₀ <b></b>';
        [yReading, zReading] = componentReading.querySelectorAll('b');
        componentReading.hidden=true;
        viewport.append(componentReading);
        const sight=new THREE.Vector3();
        const samplePoint=new THREE.Vector3(SAMPLE_X,HEIGHT,0);
        function showSamplingSection() {
          const showing=controls.target.distanceToSquared(samplePoint)<.03 &&
            sight.copy(camera.position).sub(controls.target).normalize().x > .965;
          if(showing===sectionView)return;
          sectionView=showing;
          scope.visible=showing;
          viewport.classList.toggle('optical-section-view',showing);
          rig.visible=!showing;
          fieldVector.mesh.material.color.set(showing ? '#8bc7ff' : '#ffba77');
          componentReading.hidden=!showing;
          if(showing && polarization) drawField();
        }
        controls.addEventListener('change',showSamplingSection);
        updateDials = connectRotationMounts(THREE, workspace, [
          {mount:polarizer,extra:source.children.slice(1),key:'inputAngle',name:'起偏器',accent:'#78ebd1',period:180,max:180},
          {mount:plate.dial,extra:[plate.glass],key:'plateAxis',name:'波片快轴',accent:'#96d8ef',period:180,max:180,available:v=>v.plate !== 'none'},
          {mount:analyzer.dial,extra:[analyzer.glass],key:'analyzerAngle',name:'检偏器',accent:'#ffcf93',period:180,max:180},
        ]);
        const left = 41, right = 264, top = 14, bottom = 97;
        detector = createDetector(data, {
          title: '检偏器角扫描', height: 126,
          description: '实心点是当前读数，空心点是正交方向。点选曲线设置角度，方向键微调。',
          draw(ctx) {
            const { fast, slow, delta, alpha, intensity, leak } = polarization;
            for (const level of [0, 0.5, 1]) {
              const y = bottom - level * (bottom - top);
              line(ctx, left, y, right, y, '#385369');
              ctx.fillStyle = '#c7d9e9';
              ctx.textAlign = 'right';
              ctx.fillText(level * 100 + '%', left - 4, y);
            }
            for (const angle of [0, 45, 90, 135, 180]) {
              const x = left + angle / 180 * (right - left);
              line(ctx, x, top, x, bottom + 2, '#30495d');
              ctx.fillStyle = '#c7d9e9';
              ctx.textAlign = 'center';
              ctx.fillText(angle + '°', x, bottom + 14);
            }
            ctx.beginPath();
            for (let angle = 0; angle <= 180; angle++) {
              const value = throughAnalyzer(fast, slow, delta, angle * DEGREES - alpha, leak);
              const x = left + angle * (right - left) / 180;
              const y = bottom - value * (bottom - top);
              if (angle === 0) ctx.moveTo(x, y);
              else ctx.lineTo(x, y);
            }
            ctx.strokeStyle = '#78dcce';
            ctx.lineWidth = 2.3;
            ctx.stroke();
            const selected = getValues().analyzerAngle;
            for (const [angle, value, filled] of [[(selected + 90) % 180, 1 - intensity, false], [selected, intensity, true]]) {
              const x = left + angle * (right - left) / 180;
              const y = bottom - value * (bottom - top);
              line(ctx, x, bottom, x, y, filled ? '#9b8a71' : '#567088');
              ctx.beginPath();
              ctx.arc(x, y, 4.5, 0, 2 * Math.PI);
              ctx.fillStyle = filled ? '#ffbc79' : '#10253b';
              ctx.fill();
              ctx.strokeStyle = filled ? '#ffdcad' : '#addbe8';
              ctx.lineWidth = 1.75;
              ctx.stroke();
            }
          },
          pick(x) {
            applyValues({ analyzerAngle: Math.round(180 * Math.max(0, Math.min(1, (x - left) / (right - left)))) });
          },
          key(key, coarse) {
            const step = coarse ? 10 : 1;
            const angle = getValues().analyzerAngle;
            const next = { Home: 0, End: 180, ArrowLeft: angle - step, ArrowRight: angle + step };
            if (!(key in next)) return false;
            applyValues({ analyzerAngle: next[key] });
            return true;
          },
        });
        detector.button('检偏轴转 90°', () => applyValues({ analyzerAngle: (getValues().analyzerAngle + 90) % 180 }));
      },
      update(values) {
        polarization = settings(values);
        detector?.refresh();
        detector?.setReading('检偏轴 ' + values.analyzerAngle + '°　透射 ' + (100 * polarization.intensity).toFixed(1) + '%');
        plate.group.visible = values.plate !== 'none';
        updateDials?.(values);
        plate.stripe.rotation.x = polarization.alpha;
        analyzer.stripe.rotation.x = polarization.beta;
        sensorLight.material.color.copy(detectorBackground).lerp(detectorBright, Math.sqrt(polarization.intensity));
        for (let index = 0; index < ellipse.count; index++) {
          const [ey, ez] = opticalComponents((2 * Math.PI * index) / ellipse.count);
          ellipse.points.setXYZ(index, SAMPLE_X, HEIGHT + ey, ez);
        }
        ellipse.flush();
        drawField();
        const ratio = polarization.axisRatio;
        const kind = ratio < 1e-7 ? '线偏振' : ratio > 1 - 1e-7 ? '圆偏振' : '椭圆偏振';
        return [
          { label: '波片相对相位延迟', value: (polarization.delta / DEGREES).toFixed(0) + '°' },
          { label: '检偏前的偏振态', value: kind },
          { label: '偏振椭圆短轴 / 长轴', value: ratio.toFixed(3) },
          { label: '检偏器透射强度', value: (100 * polarization.intensity).toFixed(2) + '%' },
          { label: '正交方向透射强度', value: (100 * (1 - polarization.intensity)).toFixed(2) + '%' },
          { label: '漏光系数 ε', value: polarization.leak === 0 ? '0（理想）' : polarization.leak.toExponential(1) },
          { label: '理想检偏器透射强度', value: (100 * polarization.idealIntensity).toFixed(2) + '%' },
        ];
      },
      frame(dt) {
        if (!polarization) return;
        phaseTime = (phaseTime + dt * 2.2) % (2 * Math.PI);
        drawField();
      },
    };
  },
};
