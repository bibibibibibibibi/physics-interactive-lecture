import { railDrag } from './mechanics-drag.js';
import { globeTexture } from './earth-texture.js';
import { createLabel, createTube } from './lab-visuals.js';
import { pendulumPeriod, precessionRate } from './foucault-physics.js';
import { quantize } from './measurement.js';

const radians = Math.PI / 180;
export { precessionRate } from './foucault-physics.js';

export default {
  id: 'foucault-pendulum',
  title: '非惯性系与傅科摆',
  summary: '让同一座摆在不同纬度运行，比较相对地面的转向与速率。',
  task: '在地球上拖动选址，沿橙色直线拉开摆球，松手起摆。选“6 小时后”，从上方读出转角。比较赤道两侧相同纬度的结果。',
  model: '理想傅科摆的摆动平面相对地面以 −Ω⊕ sin φ 转动。摆长可调，摆动周期用完全椭圆积分计算有限摆幅修正，而非小角近似；摆架按固定比例示意。摆动用有限摆幅周期和近似正弦轨迹，进动使用加速后的地球时间。刻度盘量角最小分度为 2°。忽略阻尼、支点各向异性和初始椭圆摆动。',
  camera: { position: [3.4, 4.0, 8.5], target: [0, 0.05, 0], framingAspect: 1.09 },
  legend: [
    { color: '#63dec9', label: '所选纬度圈' },
    { color: '#ffba77', label: '摆的位置与当前摆动平面' },
    { color: '#91a9c2', label: '初始方向' },
  ],
  controls: [
    { key: 'latitude', label: '纬度（北正南负）', min: -90, max: 90, step: 1, value: 45, unit: '°' },
    { key: 'longitude', label: '经度（东正西负）', min: -180, max: 180, step: 1, value: 0, unit: '°', hidden: true },
    { key: 'clock', label: '观测时刻', value: 'live', options: [
      { value: 'live', label: '连续观测' }, { value: '6', label: '6 小时后' },
      { value: '12', label: '12 小时后' }, { value: '24', label: '24 小时后' },
    ] },
    { key: 'rate', label: '每秒模拟时间', min: 15, max: 120, step: 5, value: 60, unit: '分钟' },
    { key: 'amplitude', label: '摆幅（相对竖直）', min: 4, max: 14, step: 1, value: 12, unit: '°' },
    { key: 'length', label: '实际摆长', min: 2, max: 30, step: 1, value: 10, unit: 'm' },
  ],
  mount({ THREE, scene }) {
    function line(points, color, opacity = 1) {
      return new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(points),
        new THREE.LineBasicMaterial({ color, transparent: opacity !== 1, opacity, toneMapped: false }),
      );
    }
    const globeRadius = 1.35;
    const globe = new THREE.Group();
    globe.position.set(-2.03, 0.09, 0);
    globe.rotation.y = -1.03; // Keep the selected Greenwich meridian facing the initial camera.
    scene.add(globe);
    const earth = new THREE.Mesh(
      new THREE.SphereGeometry(globeRadius, 64, 48),
      new THREE.MeshPhysicalMaterial({ map: globeTexture(THREE), roughness: 0.53, clearcoat: 0.38, metalness: 0.12, emissive: 0x112b44, emissiveIntensity: 0.31 }),
    );
    globe.add(earth);
    const gridRadius = globeRadius + 0.012;
    const angles = Array.from({ length: 97 }, (_, n) => n * Math.PI / 48);
    for (const deg of [-60, -30, 0, 30, 60]) {
      const lat = deg * radians;
      globe.add(line(angles.map(a => new THREE.Vector3(
        gridRadius * Math.cos(lat) * Math.cos(a), gridRadius * Math.sin(lat), gridRadius * Math.cos(lat) * Math.sin(a),
      )), deg === 0 ? 0xb0d3ed : 0x89aeca, deg === 0 ? 0.62 : 0.29));
    }
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 6;
      globe.add(line(angles.map(t => new THREE.Vector3(
        gridRadius * Math.sin(t) * Math.cos(a), gridRadius * Math.cos(t), gridRadius * Math.sin(t) * Math.sin(a),
      )), 0x89aeca, 0.24));
    }
    globe.add(new THREE.ArrowHelper(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, globeRadius + 0.02, 0), 0.39, 0x78bbfc, 0.16, 0.10));
    const latitude = createTube(THREE, angles.slice(0, -1).map(a => [Math.cos(a), 0, Math.sin(a)]), { color: 0x63dec9, radius: 0.018, closed: true, segments: 96 });
    globe.add(latitude);
    const marker = new THREE.Mesh(new THREE.SphereGeometry(0.095, 24, 14), new THREE.MeshBasicMaterial({ color: 0xffba77, toneMapped: false }));
    globe.add(marker);
    globe.add(createLabel(THREE, '地球自转轴', { color: '#b9dbff', height: 0.30, position: [0, 1.94, 0] }));

    const stand = new THREE.Group();
    stand.position.set(1.99, -1.39, 0);
    scene.add(stand);
    const metal = new THREE.MeshPhysicalMaterial({ color: 0x6c86a5, metalness: 0.64, roughness: 0.36, clearcoat: 0.48 });
    const darkMetal = new THREE.MeshStandardMaterial({ color: 0x2d4664, metalness: 0.52, roughness: 0.43 });
    const floor = new THREE.Mesh(new THREE.CylinderGeometry(1.43, 1.48, 0.17, 64), darkMetal);
    floor.position.y = -0.025;
    stand.add(floor);
    const dial = new THREE.Mesh(new THREE.CylinderGeometry(1.36, 1.36, 0.022, 64), new THREE.MeshStandardMaterial({ color: 0x223c58, roughness: 0.56, metalness: 0.18 }));
    dial.position.y = 0.072;
    const dialRim = new THREE.Mesh(new THREE.TorusGeometry(1.372, 0.021, 10, 72), metal);
    dialRim.rotation.x = -Math.PI / 2;
    dialRim.position.y = 0.076;
    stand.add(dial, dialRim);
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.061, 0.076, 2.65, 22), metal);
    post.position.set(0, 1.35, -1.08);
    stand.add(post);
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.049, 0.049, 1.1, 20), metal);
    arm.rotation.x = Math.PI / 2;
    arm.position.set(0, 2.67, -0.54);
    stand.add(arm);
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.19, 0.14, 26), metal);
    foot.position.set(0, 0.13, -1.08);
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.087, 0.092, 0.10, 24), darkMetal);
    collar.position.set(0, 2.67, -1.08);
    stand.add(foot, collar);
    const dialCanvas = document.createElement('canvas');
    dialCanvas.width = dialCanvas.height = 768;
    const face = dialCanvas.getContext('2d');
    face.translate(384, 384);
    face.textAlign = 'center';
    face.textBaseline = 'middle';
    face.font = '600 25px system-ui, sans-serif';
    for (let deg = -180; deg < 180; deg += 2) {
      const a = deg * radians;
      const major = deg % 30 === 0;
      const inner = major ? 325 : deg % 10 === 0 ? 339 : 354;
      face.strokeStyle = major ? '#dfedf2' : '#84a5b5';
      face.lineWidth = major ? 3.3 : 1.6;
      face.beginPath(); face.moveTo(inner * Math.cos(a), -inner * Math.sin(a));
      face.lineTo(367 * Math.cos(a), -367 * Math.sin(a)); face.stroke();
      if (major) {
        face.fillStyle = deg === 0 ? '#ffce93' : '#d5e4eb';
        face.fillText((deg === -180 ? '180' : String(deg)) + '°', 282 * Math.cos(a), -282 * Math.sin(a));
      }
    }
    const ticks = new THREE.CanvasTexture(dialCanvas);
    ticks.colorSpace = THREE.SRGBColorSpace;
    ticks.anisotropy = 4;
    const markings = new THREE.Mesh(new THREE.PlaneGeometry(2.72, 2.72),
      new THREE.MeshBasicMaterial({map: ticks, transparent: true, depthWrite: false, toneMapped: false}));
    markings.position.y = 0.089;
    markings.rotation.x = -Math.PI / 2;
    stand.add(markings);
    const pivot = new THREE.Vector3(0, 2.67, 0);
    const bob = new THREE.Mesh(new THREE.SphereGeometry(0.18, 32, 22), new THREE.MeshPhysicalMaterial({
      color: 0xffbd7e, emissive: 0xa85a22, emissiveIntensity: 0.21, metalness: 0.58, roughness: 0.27, clearcoat: 0.53,
    }));
    const pivotCap = new THREE.Mesh(new THREE.SphereGeometry(0.103, 20, 14), metal);
    pivotCap.position.copy(pivot);
    const string = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 1, 10), new THREE.MeshBasicMaterial({ color: 0xc3d6eb, toneMapped: false }));
    const sweepPoints = new Float32Array(121 * 3);
    const sweepGeometry = new THREE.BufferGeometry();
    const sweepAttribute = new THREE.BufferAttribute(sweepPoints, 3).setUsage(THREE.DynamicDrawUsage);
    sweepGeometry.setAttribute('position', sweepAttribute);
    const sweep = new THREE.Line(sweepGeometry, new THREE.LineBasicMaterial({ color: 0xffcf8e, toneMapped: false }));
    sweep.frustumCulled = false;
    const sweepTip = new THREE.Mesh(new THREE.SphereGeometry(0.057, 16, 12),
      new THREE.MeshBasicMaterial({ color: 0xffcf8e, toneMapped: false }));
    stand.add(sweep, sweepTip);
    const reference = new THREE.Group();
    for (const [start, end] of [[-1.16, -0.86], [-0.73, -0.48], [-0.32, -0.12], [0.12, 0.32], [0.48, 0.73], [0.86, 1.16]]) {
      reference.add(createTube(THREE, [[start, 0.098, 0], [end, 0.098, 0]], { color: 0x91a9c2, radius: 0.013 }));
    }
    const swingPlane = new THREE.Group();
    swingPlane.add(createTube(THREE, [[-1.12, 0.103, 0], [1.12, 0.103, 0]], { color: 0xffba77, radius: 0.021 }));
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(1.58, 2.46), new THREE.MeshBasicMaterial({
      color: 0xffb477, opacity: 0.075, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false,
    }));
    plane.position.y = 1.37;
    swingPlane.add(plane);
    const standLabel = createLabel(THREE, '当地摆动平面', { color: '#ffd8ac', height: 0.30, position: [0, 3.00, 0] });
    stand.add(reference, swingPlane, bob, string, pivotCap, standLabel);
    const direction = new THREE.Vector3();
    const vertical = new THREE.Vector3(0, 1, 0);
    const length = 2.37;
    let hours = 0;
    let lastLatitude;
    let angle = 0;
    let lastClock;
    let rateSetting;
    let previousSweep;
    let phase = 0, held = false, releaseSign = 1;
    let period = 0;

    function frame(dt, elapsed, values) {
      if (held && dt > 0) return false;
      const live = values.clock === 'live';
      if (live) hours += dt * values.rate / 60;
      else hours = Number(values.clock);
      angle = precessionRate(values.latitude) * hours;
      const turn = (angle % 360) * radians;
      if (live) phase = (phase + 2 * Math.PI * dt / period) % (2 * Math.PI);
      const swing = values.amplitude * radians * (live ? Math.cos(phase) : releaseSign);
      const shift = length * Math.sin(swing);
      bob.position.set(shift * Math.cos(turn), pivot.y - length * Math.cos(swing), -shift * Math.sin(turn));
      string.position.copy(bob.position).lerp(pivot, 0.5);
      direction.copy(pivot).sub(bob.position);
      string.scale.y = direction.length();
      string.quaternion.setFromUnitVectors(vertical, direction.normalize());
      swingPlane.rotation.y = turn;
      // The dial shows the last incomplete revolution; the reading keeps full turns.
      if (previousSweep !== turn) {
        previousSweep = turn;
        sweep.visible = Math.abs(turn) > 0.005;
        for (let i = 0; i < sweepAttribute.count; i++) {
          const a = turn * i / (sweepAttribute.count - 1);
          sweepAttribute.setXYZ(i, 1.13 * Math.cos(a), 0.11, -1.13 * Math.sin(a));
        }
        sweepAttribute.needsUpdate = true;
        sweepTip.position.set(1.13 * Math.cos(turn), 0.12, -1.13 * Math.sin(turn));
      }
    }

    function read(values) {
      const rate = precessionRate(values.latitude);
      const period = Math.abs(rate) > 1e-8 ? (360 / Math.abs(rate)).toFixed(2) + ' 小时' : '无进动';
      return [
        { label: '模拟时间', value: hours.toFixed(2) + ' 小时' },
        { label: '相对地面角速度', value: (rate === 0 ? '0.00' : rate.toFixed(2)) + ' °/小时' },
        { label: '从上方俯视', value: rate < 0 ? '顺时针' : rate > 0 ? '逆时针' : '方向不变' },
        { label: '摆平面累计转角（理论）', value: angle.toFixed(1) + '°' },
        { label: '刻度盘读数（分度 2°）', value: quantize(angle, 2).toFixed(0) + '°' },
        { label: '有限摆幅周期', value: pendulumPeriod(values.length, values.amplitude).toFixed(3) + ' s' },
        { label: '小角近似周期', value: (2 * Math.PI * Math.sqrt(values.length / 9.80665)).toFixed(3) + ' s' },
        { label: '完整进动一圈', value: period },
      ];
    }

    function update(values) {
      if (values.latitude !== lastLatitude || values.clock !== lastClock) hours = angle = 0;
      if (values.clock !== lastClock) { phase = 0; releaseSign = 1; }
      period = pendulumPeriod(values.length, values.amplitude);
      lastClock = values.clock;
      if (rateSetting) rateSetting.hidden = values.clock !== 'live';
      lastLatitude = values.latitude;
      const lat = values.latitude * radians;
      latitude.position.y = gridRadius * Math.sin(lat);
      latitude.scale.setScalar(Math.max(0.001, gridRadius * Math.cos(lat)));
      const lon = (values.longitude ?? 0) * radians;
      marker.position.set(Math.cos(lat) * Math.cos(lon), Math.sin(lat), -Math.cos(lat) * Math.sin(lon)).multiplyScalar(globeRadius + 0.065);
      return read(values);
    }
    return {
      connect(api) {
        const { settings, canvas, camera, controls, applyValues, instrument, getValues } = api;
        rateSetting = settings.querySelector('#setting-rate').closest('.lab-setting');
        const sightline = new THREE.Vector3();
        function revealDial() {
          const lookingDown = camera.getWorldDirection(sightline).y < -0.88;
          // In plan view the bracket and its label sit directly over the scale.
          for (const part of [standLabel, arm, collar, pivotCap, post, foot]) part.visible = !lookingDown;
        }
        controls.addEventListener('change', revealDial);
        revealDial();
        const ray = new THREE.Raycaster();
        function place({event, hit}) {
          const rect = canvas.getBoundingClientRect();
          ray.setFromCamera(new THREE.Vector2(2 * (event.clientX - rect.left) / rect.width - 1, 1 - 2 * (event.clientY - rect.top) / rect.height), camera);
          const pick = ray.intersectObject(earth, false)[0] ?? hit;
          if (!pick) return;
          const point = globe.worldToLocal(pick.point.clone()).normalize();
          applyValues({ latitude: Math.round(Math.asin(point.y) / radians), longitude: Math.round(Math.atan2(-point.z, point.x) / radians) });
        }
        instrument({
          name: '选址', object: earth, exact: true, key: 'latitude',
          anchor: () => marker.getWorldPosition(new THREE.Vector3()),
          hint: '点选或拖动地球上的观测位置',
          value: () => getValues().latitude + '° · ' + getValues().longitude + '°',
          onClick: args => { if (args.hit) place(args); },
          onDrag: ({event}) => place({event}),
        });
        instrument({
          name: '摆球', object: bob, key: 'amplitude',
          hint: '沿橙色直线拉开，松手从端点起摆',
          onStart({hit}) {
            held = true;
            const turn = angle * radians;
            const axis = new THREE.Vector3(Math.cos(turn), 0, -Math.sin(turn));
            return railDrag(api, hit?.point ?? bob.getWorldPosition(new THREE.Vector3()), axis, bob.position.dot(axis));
          },
          onDrag({start, dx, dy}) {
            const distance = start(dx, dy);
            releaseSign = Math.sign(distance) || releaseSign;
            phase = releaseSign < 0 ? Math.PI : 0;
            const amplitude = Math.asin(Math.min(1, Math.abs(distance) / length)) / radians;
            applyValues({ amplitude: Math.round(amplitude) });
          },
          onEnd() { held = false; },
        });
      },
      update, frame, read,
      reset() { hours = angle = phase = 0; releaseSign = 1; },
    };
  },
};
