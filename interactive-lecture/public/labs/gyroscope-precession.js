import { createLabel, createTube } from './lab-visuals.js';

const TAU = Math.PI * 2;
const ROTOR_RADIUS = 0.34;
const ROTOR_MASS = 1;
const SPIN_INERTIA = ROTOR_MASS * ROTOR_RADIUS ** 2 / 2;

export function gyroQuantities({ spin, spinDirection, arm, gravity, tilt }) {
  const angle = tilt * Math.PI / 180;
  const spinRate = (spinDirection === 'reverse' ? -1 : 1) * spin;
  const momentum = SPIN_INERTIA * spinRate;
  const torque = ROTOR_MASS * gravity * arm * Math.sin(angle);
  const precession = ROTOR_MASS * gravity * arm / momentum;
  return { angle, spinRate, momentum, torque, precession,
    period: precession === 0 ? Infinity : TAU / Math.abs(precession) };
}

export function gyroVectors(values, elapsed) {
  const quantities = gyroQuantities(values);
  return vectorsAtAzimuth(values, quantities, quantities.precession * elapsed);
}

function vectorsAtAzimuth(values, { angle, momentum }, azimuth) {
  const axis = [Math.sin(angle) * Math.cos(azimuth), Math.cos(angle), -Math.sin(angle) * Math.sin(azimuth)];
  const scale = ROTOR_MASS * values.gravity * values.arm;
  return {
    axis,
    spinMomentum: axis.map(component => component * momentum),
    torque: [scale * axis[2], 0, -scale * axis[0]],
  };
}

export default {
  id: 'gyroscope-precession',
  title: '陀螺的进动',
  summary: '调节陀螺自转速度和支点位置，观察重力力矩怎样改变角动量的方向。',
  task: '选“从上方看进动”，在数据面板开始测量 90° 进动时间。保持支点位置，增大自转角速度，再测一次。反转自转方向，观察计时弧沿哪一侧展开。',
  model: '一端支承的对称匀质圆盘，质量 1 kg，半径 0.34 m，支承杆质量忽略。快自转、稳态进动近似下，Ω = mgl/(I₃ω)，忽略章动、摩擦及进动本身对总角动量的修正。轮面的自转标记慢放，进动按模型时间显示。作图把现在和稍后的角动量移到同一起点，虚线按当前参数外推，绿箭头连接两个矢量的末端。',
  legend: [
    { color: '#78bbfc', label: '角动量 Lₛ' },
    { color: '#ffba77', label: '重力力矩 τ' },
    { color: '#bca7fa', label: '重力 mg' },
    { color: '#63dec9', label: '质心轨迹' },
  ],
  camera: { position: [5.3, 3.65, 6.55], target: [0.18, -0.30, 0], framingAspect: 0.93 },
  controls: [
    { key: 'spin', label: '自转角速度大小', value: 70, min: 42, max: 130, step: 1, unit: 'rad/s' },
    { key: 'arm', label: '支点到质心的距离', value: 0.4, min: 0.22, max: 0.55, step: 0.01, unit: 'm' },
    { key: 'tilt', label: '转轴与竖直的夹角', value: 62, min: 20, max: 80, step: 1, unit: '°' },
    { key: 'gravity', label: '重力加速度', value: 9.8, min: 0, max: 9.8, step: 0.1, unit: 'm/s²' },
    { key: 'interval', label: '角动量作图', value: 'off', options: [
      { value: 'off', label: '关闭' }, { value: '0.6', label: '比较 0.6 s 后' },
      { value: '0.3', label: '比较 0.3 s 后' }, { value: '0.1', label: '比较 0.1 s 后' },
    ] },
    { key: 'spinDirection', label: '自转方向', value: 'forward', options: [
      { value: 'forward', label: '沿转轴正向' },
      { value: 'reverse', label: '沿转轴负向' },
    ] },
  ],
  mount({ THREE, scene }) {
    const displayScale = 3.2;
    const radius = ROTOR_RADIUS * displayScale;
    const up = new THREE.Vector3(0, 1, 0);
    const down = new THREE.Vector3(0, -1, 0);
    const pivot = new THREE.Vector3(0, -0.65, 0);
    const postMaterial = new THREE.MeshStandardMaterial({ color: 0x6687a5, roughness: 0.31, metalness: 0.68 });
    const graphite = new THREE.MeshStandardMaterial({ color: 0x23384c, roughness: 0.43, metalness: 0.47 });
    const accentMetal = new THREE.MeshStandardMaterial({ color: 0xdbaf76, roughness: 0.36, metalness: 0.59 });
    function cylinder(top, bottom, height, y, material, segments = 40) {
      const part = new THREE.Mesh(new THREE.CylinderGeometry(top, bottom, height, segments), material);
      part.position.y = y;
      return part;
    }
    const base = cylinder(0.76, 0.80, 0.16, -2.18, graphite, 64);
    const baseTrim = cylinder(0.73, 0.77, 0.07, -2.07, postMaterial, 64);
    const pedestal = cylinder(0.31, 0.51, 0.18, -1.95, graphite);
    const post = cylinder(0.082, 0.13, 1.32, -1.35, postMaterial, 32);
    const upperCuff = cylinder(0.156, 0.156, 0.16, -0.82, graphite, 32);
    const brace = cylinder(0.21, 0.18, 0.05, -0.74, accentMetal, 32);
    const pivotJoint = new THREE.Mesh(new THREE.SphereGeometry(0.137, 24, 16), accentMetal);
    pivotJoint.position.copy(pivot);
    scene.add(base, baseTrim, pedestal, post, upperCuff, brace, pivotJoint);
    const boltGeometry = new THREE.CylinderGeometry(0.040, 0.040, 0.04, 6);
    for (let i = 0; i < 6; i++) {
      const a = i * TAU / 6;
      const bolt = new THREE.Mesh(boltGeometry, postMaterial);
      bolt.position.set(Math.cos(a) * 0.60, -2.014, Math.sin(a) * 0.60);
      scene.add(bolt);
    }
    const pivotLabel = createLabel(THREE, '支点', { height: 0.31, position: [-0.48, -0.54, 0.34] });
    pivotLabel.renderOrder = 9;
    scene.add(pivotLabel);

    const assembly = new THREE.Group();
    assembly.position.copy(pivot);
    const spindle = cylinder(0.071, 0.071, 1, 0, postMaterial, 24);
    assembly.add(cylinder(0.095, 0.095, 0.16, 0.21, accentMetal, 26));
    assembly.add(spindle);
    const rotor = new THREE.Group();
    const disc = cylinder(radius, radius, 0.17, 0, graphite, 72);
    rotor.add(disc, cylinder(radius * 0.91, radius * 0.91, 0.026, 0.095, postMaterial, 72),
      cylinder(radius * 0.91, radius * 0.91, 0.026, -0.095, postMaterial, 72),
      cylinder(0.23, 0.23, 0.28, 0, graphite), cylinder(0.13, 0.13, 0.33, 0, accentMetal, 28));
    const rimGeometry = new THREE.TorusGeometry(radius * 0.92, 0.042, 12, 72);
    for (const y of [-0.083, 0.083]) {
      const rim = new THREE.Mesh(rimGeometry, accentMetal);
      rim.rotation.x = Math.PI / 2;
      rim.position.y = y;
      rotor.add(rim);
    }
    const spokeGeometry = new THREE.BoxGeometry(radius * 0.48, 0.026, 0.064);
    const brightSpoke = new THREE.MeshBasicMaterial({ color: 0xffbe7a });
    const darkSpoke = new THREE.MeshBasicMaterial({ color: 0x133653 });
    for (let index = 0; index < 6; index++) {
      const angle = index * TAU / 6;
      for (const side of [-1, 1]) {
        const spoke = new THREE.Mesh(spokeGeometry, index === 0 ? brightSpoke : darkSpoke);
        spoke.position.set(radius * 0.55 * Math.cos(angle), side * 0.113, -radius * 0.55 * Math.sin(angle));
        spoke.rotation.y = angle;
        rotor.add(spoke);
      }
    }
    assembly.add(rotor);
    scene.add(assembly);

    const orbit = new THREE.Mesh(new THREE.TorusGeometry(1, 0.013, 8, 128), new THREE.MeshBasicMaterial({
      color: 0x63dec9, transparent: true, opacity: 0.62, depthWrite: false,
    }));
    orbit.rotation.x = -Math.PI / 2;
    const sweptCone = new THREE.Mesh(new THREE.ConeGeometry(1, 1, 64, 1, true), new THREE.MeshBasicMaterial({
      color: 0x57a9c9, side: THREE.DoubleSide, transparent: true, opacity: 0.075, depthWrite: false,
    }));
    sweptCone.rotation.z = Math.PI;
    const axis = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([pivot, new THREE.Vector3(0, 1.9, 0)]),
      new THREE.LineDashedMaterial({ color: 0x90b9df, dashSize: 0.12, gapSize: 0.09 }),
    );
    axis.computeLineDistances();
    const floorDial = createTube(THREE, Array.from({ length: 96 }, (_, i) => {
      const a = i * TAU / 96;
      return [0.94 * Math.cos(a), -2.25, 0.94 * Math.sin(a)];
    }), { closed: true, color: 0x8cafcf, radius: 0.009, opacity: 0.46 });
    scene.add(floorDial, orbit, axis, sweptCone);

    const shaftGeometry = new THREE.CylinderGeometry(0.028, 0.028, 1, 10);
    function makeVector(color, text, initialDirection) {
      const arrow = new THREE.ArrowHelper(initialDirection, new THREE.Vector3(), 1, color, 0.23, 0.15);
      // Force and momentum are analytical overlays; the rotor must not hide their directions.
      const shaft = new THREE.Mesh(shaftGeometry, new THREE.MeshBasicMaterial({
        color, transparent: true, depthTest: false, depthWrite: false, toneMapped: false,
      }));
      arrow.cone.material.transparent = true;
      arrow.cone.material.depthTest = false;
      arrow.cone.material.depthWrite = false;
      arrow.cone.material.toneMapped = false;
      arrow.cone.renderOrder = shaft.renderOrder = 8;
      const label = createLabel(THREE, text, { height: 0.31 });
      label.material.depthTest = false;
      label.renderOrder = 9;
      arrow.line.visible = false;
      arrow.add(shaft);
      scene.add(arrow, label);
      return { arrow, shaft, label };
    }
    const momentumArrow = makeVector(0x78bbfc, 'Lₛ', up);
    const torqueArrow = makeVector(0xffba77, 'τ', up);
    const gravityArrow = makeVector(0xbca7fa, 'mg', down);
    const axisDirection = new THREE.Vector3();
    const vector = new THREE.Vector3();
    const center = new THREE.Vector3();
    let azimuth = 0;
    let spinPhase = 0;
    let measurement, measurementConditions, startMeasurement;
    const arcPoints = new THREE.BufferAttribute(new Float32Array(3 * 65), 3);
    const arcGeometry = new THREE.BufferGeometry();
    arcGeometry.setAttribute('position', arcPoints);
    const measuredArc = new THREE.Line(arcGeometry, new THREE.LineBasicMaterial({ color: 0xffec9a, toneMapped: false }));
    measuredArc.frustumCulled = false;
    const gates = new THREE.Group();
    for (const color of [0x9bc3de, 0xffdc85]) {
      const gate = createTube(THREE, [[0.83, 0, 0], [1.17, 0, 0]], { color, radius: 0.019 });
      gates.add(gate);
    }
    scene.add(measuredArc, gates);
    function drawMeasurement(radius, height) {
      gates.visible = measuredArc.visible = Boolean(measurement);
      if (!measurement) return;
      const { start, sweep, sign } = measurement;
      gates.position.y = height + 0.05;
      gates.scale.set(radius, 1, radius);
      gates.children[0].rotation.y = start;
      gates.children[1].rotation.y = start + sign * Math.PI / 2;
      for (let i = 0; i < arcPoints.count; i++) {
        const a = start + sign * sweep * i / (arcPoints.count - 1);
        arcPoints.setXYZ(i, radius * Math.cos(a), gates.position.y, -radius * Math.sin(a));
      }
      arcPoints.needsUpdate = true;
    }
    const changeArrow = makeVector(0x75ead3, 'ΔL', up);
    const nextTip = new THREE.Vector3();
    const tip = new THREE.Vector3();
    const nextLine = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]),
      new THREE.LineDashedMaterial({ color: 0x9dcff5, dashSize: 0.064, gapSize: 0.036, depthTest: false, transparent: true, opacity: 0.85 }),
    );
    nextLine.geometry.setAttribute('lineDistance', new THREE.Float32BufferAttribute([0, 0], 1));
    nextLine.frustumCulled = false;
    nextLine.renderOrder = 7;
    scene.add(nextLine);

    function placeArrow({ arrow, shaft, label }, start, direction, scale) {
      vector.fromArray(direction);
      const length = vector.length() * scale;
      arrow.visible = label.visible = length > 1e-6;
      if (!arrow.visible) return;
      arrow.position.copy(start);
      arrow.setDirection(vector.normalize());
      const head = Math.min(length * 0.32, 0.24);
      arrow.setLength(length, head, Math.min(length * 0.2, 0.16));
      shaft.scale.y = length - head * 0.8;
      shaft.position.y = shaft.scale.y / 2;
      label.position.copy(start).addScaledVector(vector, length + 0.18);
    }

    function draw(values, quantities) {
      const displayArm = values.arm * displayScale;
      const { axis: spinAxis, spinMomentum, torque } = vectorsAtAzimuth(values, quantities, azimuth);
      axisDirection.fromArray(spinAxis);
      assembly.quaternion.setFromUnitVectors(up, axisDirection);
      rotor.position.y = displayArm;
      rotor.rotation.y = spinPhase;
      spindle.position.y = (displayArm + 0.19) / 2;
      spindle.scale.y = displayArm + 0.45;
      center.copy(pivot).addScaledVector(axisDirection, displayArm);
      placeArrow(momentumArrow, center, spinMomentum, 0.24);
      placeArrow(torqueArrow, center, torque, 0.23);
      placeArrow(gravityArrow, center, [0, -ROTOR_MASS * values.gravity, 0], 0.075);
      nextLine.visible = values.interval !== 'off' && quantities.precession !== 0;
      if (!nextLine.visible) {
        changeArrow.arrow.visible = changeArrow.label.visible = false;
        return;
      }
      const futureAzimuth = azimuth + Number(values.interval) * quantities.precession;
      const future = vectorsAtAzimuth(values, quantities, futureAzimuth).spinMomentum;
      tip.fromArray(spinMomentum).multiplyScalar(0.24).add(center);
      nextTip.fromArray(future).multiplyScalar(0.24).add(center);
      const positions = nextLine.geometry.attributes.position;
      positions.setXYZ(0, center.x, center.y, center.z);
      positions.setXYZ(1, nextTip.x, nextTip.y, nextTip.z);
      positions.needsUpdate = true;
      // The common tail is zero distance along the line; its end lies at |L| in display units.
      nextLine.geometry.attributes.lineDistance.setX(1, Math.abs(quantities.momentum) * 0.24);
      nextLine.geometry.attributes.lineDistance.needsUpdate = true;
      placeArrow(changeArrow, tip, nextTip.sub(tip).toArray(), 1);
      changeArrow.label.position.y += 0.17;
    }

    function read(values) {
      const quantities = gyroQuantities(values);
      const { angle, spinRate, momentum, torque, precession, period } = quantities;
      const signed = precession < 0 ? '−' : precession > 0 ? '+' : '';
      const readings = [
        { label: '自转角动量大小', value: Math.abs(momentum).toFixed(2) + ' kg·m²/s' },
        { label: '重力力矩大小', value: torque.toFixed(2) + ' N·m' },
        { label: '进动角速度 Ω', value: signed + Math.abs(precession).toFixed(2) + ' rad/s' },
        { label: '从上向下观察', value: precession === 0 ? '无进动' : precession > 0 ? '逆时针' : '顺时针' },
        { label: '进动一周用时', value: Number.isFinite(period) ? period.toFixed(2) + ' s' : '—' },
        { label: '进动与自转速率之比', value: (100 * Math.abs(precession / spinRate)).toFixed(2) + '%' },
      ];
      if (values.interval !== 'off') {
        const interval = Number(values.interval);
        const change = 2 * Math.abs(momentum * Math.sin(angle) * Math.sin(precession * interval / 2));
        readings.push({ label: '|ΔL| / Δt', value: (change / interval).toFixed(3) + ' N·m' });
      }
      if (measurement) {
        readings.push({ label: '本次计时', value: measurement.seconds.toFixed(3) + ' s' },
          { label: '本次扫过角度', value: (measurement.sign * measurement.sweep * 180 / Math.PI).toFixed(1) + '°' });
      }
      return readings;
    }
    return {
      connect({ data, getValues, applyValues }) {
        startMeasurement = document.createElement('button');
        startMeasurement.className = 'lab-control gyro-clock';
        startMeasurement.type = 'button';
        startMeasurement.textContent = '测量 90° 进动时间';
        startMeasurement.addEventListener('click', () => {
          const values = getValues();
          const { precession } = gyroQuantities(values);
          if (!precession) return;
          measurement = { start: azimuth, sign: Math.sign(precession), sweep: 0, seconds: 0 };
          const play = document.getElementById('toggle-motion');
          if (play.getAttribute('aria-pressed') === 'true') play.click();
          applyValues({});
        });
        data.querySelector('#readings').after(startMeasurement);
      },
      update(values) {
        const quantities = gyroQuantities(values);
        const conditions = [values.spin, values.spinDirection, values.gravity, values.arm, values.tilt].join('/');
        if (conditions !== measurementConditions) measurement = null;
        measurementConditions = conditions;
        const displayArm = values.arm * displayScale;
        const radius = displayArm * Math.sin(quantities.angle);
        const height = pivot.y + displayArm * Math.cos(quantities.angle);
        orbit.scale.setScalar(radius);
        orbit.position.y = height;
        sweptCone.position.y = (pivot.y + height) / 2;
        sweptCone.scale.set(radius, height - pivot.y, radius);
        orbit.visible = sweptCone.visible = quantities.precession !== 0;
        if (startMeasurement) startMeasurement.disabled = !quantities.precession;
        drawMeasurement(radius, height);
        draw(values, quantities);
        return read(values);
      },
      read,
      reset() { azimuth = spinPhase = 0; measurement = null; },
      frame(dt, _elapsed, values) {
        const quantities = gyroQuantities(values);
        if (measurement && measurement.sweep < Math.PI / 2) {
          const speed = Math.abs(quantities.precession);
          const sweep = Math.min(Math.PI / 2 - measurement.sweep, speed * dt);
          measurement.seconds += sweep / speed;
          measurement.sweep += sweep;
          drawMeasurement(orbit.scale.x, orbit.position.y);
        }
        azimuth = (azimuth + quantities.precession * dt) % TAU;
        spinPhase = (spinPhase + quantities.spinRate * dt * 0.13) % TAU;
        draw(values, quantities);
      },
    };
  },
};
