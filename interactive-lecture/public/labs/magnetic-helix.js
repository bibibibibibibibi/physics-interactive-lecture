import { fieldInstrument } from './field-instrument.js';
import { createLabel, createTube } from './lab-visuals.js';

const TAU = Math.PI * 2;
const SHOWN_AXIAL_LENGTH = 5.4;

export function helixQuantities({ field, perpendicular, parallel, charge }) {
  const sign = charge === 'negative' ? -1 : 1;
  const omega = sign * field; // |q| = 1 C; m = 1 kg
  const period = TAU / Math.abs(omega);
  return {
    omega, period,
    radius: perpendicular / field,
    pitch: parallel * period,
    speed: Math.hypot(perpendicular, parallel),
    force: field * perpendicular,
  };
}

export function helixState(values, time) {
  const { omega } = helixQuantities(values);
  const angle = omega * time;
  const sine = Math.sin(angle), cosine = Math.cos(angle);
  const radius = values.perpendicular / omega;
  const vx = values.perpendicular * cosine, vz = values.perpendicular * sine;
  return {
    position: [radius * sine, values.parallel * time, -radius * cosine],
    velocity: [vx, values.parallel, vz],
    force: [-omega * vz, 0, omega * vx],
  };
}

export default {
  id: 'magnetic-helix',
  title: '带电粒子在磁场中的运动',
  summary: '分别调节初速度的平行与垂直分量，观察直线、圆周和螺旋运动。',
  task: '从起点定格到 ¼ 周，读出轴向位移，与一周螺距比较。观察粒子旁的直角标记，判断磁场是否对粒子做功。切换电荷符号，再看回转方向。',
  model: '磁场均匀且指向竖直向上。模型粒子质量为 1 kg，电荷量为 ±1 C，只受洛伦兹力 q(v × B)。螺距以向上为正。粒子沿画面内的一段轨迹运动，抵达末端后从起点重放。',
  legend: [
    { color: '#78bbfc', label: '磁场 B' },
    { color: '#63dec9', label: '运动轨迹' },
    { color: '#ffba77', label: '速度 v' },
    { color: '#bca7fa', label: '洛伦兹力 F' },
    { color: '#f7cc84', label: '定格时已走过的弧段' },
  ],
  camera: { position: [6.4, 3.3, 9.1], target: [0, 0.08, 0], framingAspect: 0.98 },
  controls: [
    { key: 'ruler', label: '测量视图', value: 'free', options: [
      { value: 'free', label: '自由观察' }, { value: 'radius', label: '沿磁场看半径' }, { value: 'pitch', label: '从侧面量螺距' },
    ] },
    { key: 'perpendicular', label: '垂直速度 v⊥', value: 1.35, min: 0, max: 1.8, step: 0.05, unit: 'm/s' },
    { key: 'parallel', label: '轴向速度 v∥', value: 0.34, min: -0.65, max: 0.65, step: 0.01, unit: 'm/s' },
    { key: 'field', label: '磁感应强度 B', value: 0.95, min: 0.65, max: 1.6, step: 0.05, unit: 'T' },
    { key: 'charge', label: '电荷符号', value: 'positive', options: [
      { value: 'positive', label: '正电荷 +1 C' },
      { value: 'negative', label: '负电荷 −1 C' },
    ] },
  ],
  mount({ THREE, scene }) {
    const up = new THREE.Vector3(0, 1, 0);
    const magneticField = new THREE.Group();
    const fieldRod = new THREE.CylinderGeometry(0.018, 0.018, 5.18, 10);
    const fieldMaterial = new THREE.MeshBasicMaterial({ color: 0x78bbfc, transparent: true, opacity: 0.46, depthWrite: false });
    for (const x of [-2.45, 2.45]) {
      for (const z of [-2.12, 2.12]) {
        const arrow = new THREE.ArrowHelper(up, new THREE.Vector3(x, -2.7, z), 5.4, 0x78bbfc, 0.27, 0.16);
        const rod = new THREE.Mesh(fieldRod, fieldMaterial);
        rod.position.y = 2.59;
        arrow.line.visible = false;
        arrow.add(rod);
        magneticField.add(arrow);
      }
    }
    const fieldLabel = createLabel(THREE, 'B', { color: '#b6ddff', height: 0.34, position: [2.45, 3.02, 2.12] });
    scene.add(magneticField, fieldLabel);
    const axisGeometry = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, -3, 0), new THREE.Vector3(0, 3, 0)]);
    const axis = new THREE.Line(axisGeometry, new THREE.LineDashedMaterial({ color: 0xa8c4e3, dashSize: 0.14, gapSize: 0.1 }));
    axis.computeLineDistances();
    scene.add(axis);

    const referenceRing = new THREE.Mesh(new THREE.TorusGeometry(1, 0.008, 8, 128),
      new THREE.MeshBasicMaterial({ color: 0x8ce6d8, transparent: true, opacity: 0.26, depthWrite: false }));
    referenceRing.rotation.x = Math.PI / 2;
    scene.add(referenceRing);
    const ruler = new THREE.Group();
    scene.add(ruler);
    let view;
    let viewMode;

    function alignView(mode) {
      if (!view || viewMode === mode) return;
      viewMode = mode;
      const { camera, controls, initialPosition, initialTarget } = view;
      controls.target.copy(initialTarget);
      const distance = initialPosition.distanceTo(initialTarget);
      camera.position.copy(initialPosition);
      if (mode === 'radius') camera.position.copy(controls.target).add(new THREE.Vector3(0, distance, 0.001));
      if (mode === 'pitch') camera.position.copy(controls.target).add(new THREE.Vector3(0, 0, distance));
      controls.update();
    }

    function measure(values, radius, pitch, origin) {
      for (const object of [...ruler.children]) {
        object.removeFromParent();
        if (!object.isSprite) object.geometry.dispose();
        object.material.map?.dispose();
        object.material.dispose();
      }
      if (values.ruler === 'free') return;
      const barred = (a, b, guide = false) => {
        ruler.add(createTube(THREE, [a, b], {
          color: guide ? 0x90b6cd : 0xffd588, radius: guide ? 0.008 : 0.018, opacity: guide ? 0.65 : 1,
        }));
      };
      const label = (value, position) => ruler.add(createLabel(THREE, value, {
        position, color: '#ffe4ac', height: 0.36,
      }));
      const start = -origin;
      if (values.ruler === 'radius') {
        if (radius > 0) {
          barred([0, start, 0], [radius, start, 0]);
          for (const x of [0, radius]) barred([x, start, -0.10], [x, start, 0.10]);
        }
        label('r = ' + radius.toFixed(2) + ' m', [radius / 2, start + 0.08, 0.38]);
        return;
      }
      if (values.perpendicular === 0) {
        label('无回转周期', [0.95, 0.2, 0]);
        return;
      }
      const x = radius + 0.5;
      const z = values.charge === 'positive' ? -radius : radius;
      if (pitch !== 0) {
        barred([x, start, z], [x, start + pitch, z]);
        for (const y of [start, start + pitch]) {
          barred([0, y, z], [x, y, z], true);
          barred([x - 0.1, y, z], [x + 0.1, y, z]);
        }
      }
      label('h = ' + pitch.toFixed(2) + ' m', [x, start + pitch / 2 + (pitch ? 0 : 0.35), z + 0.06]);
    }
    let trajectory, inspectedArc;
    const axialBracket = new THREE.BufferGeometry();
    const bracketPoints = new THREE.Float32BufferAttribute(new Float32Array(18),3);
    axialBracket.setAttribute('position', bracketPoints);
    const bracket = new THREE.LineSegments(axialBracket, new THREE.LineBasicMaterial({color:0xf3d393, transparent:true,opacity:.80}));
    bracket.frustumCulled = false;
    scene.add(bracket);

    const particle = new THREE.Mesh(new THREE.SphereGeometry(0.16, 28, 16),
      new THREE.MeshStandardMaterial({ color: 0xffba77, emissive: 0xffba77, emissiveIntensity: 0.34, roughness: 0.32 }));
    const halo = new THREE.Mesh(new THREE.SphereGeometry(0.225, 24, 16),
      new THREE.MeshBasicMaterial({ color: 0xffba77, transparent: true, opacity: 0.15, depthWrite: false }));
    particle.add(halo);
    scene.add(particle);
    const shaftGeometry = new THREE.CylinderGeometry(0.026, 0.026, 1, 10);
    function vector(color, text) {
      const arrow = new THREE.ArrowHelper(up, new THREE.Vector3(), 1, color, 0.2, 0.13);
      const rod = new THREE.Mesh(shaftGeometry, new THREE.MeshBasicMaterial({ color }));
      const label = createLabel(THREE, text, { height: 0.30 });
      arrow.line.visible = false;
      arrow.add(rod);
      scene.add(arrow, label);
      return { arrow, rod, label };
    }
    const velocityArrow = vector(0xffba77, 'v');
    const forceArrow = vector(0xbca7fa, 'F');
    const direction = new THREE.Vector3();

    const quarterMarks = new THREE.Group();
    const dot = new THREE.SphereGeometry(.051,16,12);
    const ink = new THREE.MeshBasicMaterial({ color:0xeff4c7, toneMapped:false });
    for (let i = 0; i < 4; i++) quarterMarks.add(new THREE.Mesh(dot,ink));
    scene.add(quarterMarks);
    const squarePoints = new THREE.Float32BufferAttribute(new Float32Array(9),3);
    const squareGeometry = new THREE.BufferGeometry();
    squareGeometry.setAttribute('position', squarePoints);
    const square = new THREE.Line(squareGeometry, new THREE.LineBasicMaterial({color:0xffeaa5, depthTest:false}));
    square.frustumCulled = false;
    square.renderOrder = 5;
    scene.add(square);
    const alongV = new THREE.Vector3(), alongF = new THREE.Vector3();
    let lastElapsed = 0, meter, readingInterval = 0, selected = -1, fixedReadings = [];
    function markSelection(index) {
      selected = index;
      if (index < 0) {
        bracket.visible = false;
        if (inspectedArc) inspectedArc.visible = false;
      }
      meter?.buttons.forEach((button,i) => button.setAttribute('aria-pressed',String(index === i)));
    }
    let duration = 1;
    const placeArrow = ({ arrow, rod, label }, components, scale) => {
      direction.fromArray(components);
      const length = direction.length() * scale;
      arrow.visible = label.visible = length > 1e-6;
      if (!arrow.visible) return;
      arrow.position.copy(particle.position);
      arrow.setDirection(direction.normalize());
      const head = Math.min(length * 0.35, 0.25);
      arrow.setLength(length, head, Math.min(length * 0.24, 0.17));
      rod.scale.y = length - head * 0.8;
      rod.position.y = rod.scale.y / 2;
      label.position.copy(particle.position).addScaledVector(direction, length + 0.17);
    };
    const drawParticle = values => {
      const time = lastElapsed % duration;
      const { position, velocity, force } = helixState(values, time);
      particle.position.set(position[0], position[1] - values.parallel * duration / 2, position[2]);
      placeArrow(velocityArrow, velocity, 0.68);
      placeArrow(forceArrow, force, 0.48);
      const size = Math.min(.28, Math.hypot(...velocity)*.29, Math.hypot(...force)*.23);
      square.visible = size > .04;
      if (square.visible) {
        alongV.fromArray(velocity).setLength(size);
        alongF.fromArray(force).setLength(size);
        squarePoints.setXYZ(0,alongV.x,alongV.y,alongV.z);
        squarePoints.setXYZ(1,alongV.x+alongF.x,alongV.y+alongF.y,alongV.z+alongF.z);
        squarePoints.setXYZ(2,alongF.x,alongF.y,alongF.z);
        squarePoints.needsUpdate = true;
        square.position.copy(particle.position);
      }
      if (meter && readingInterval <= 0) {
        meter.reading.textContent = '轴向位移 ' + (time*values.parallel).toFixed(2) + ' m';
        readingInterval = .10;
      }
    };

    return {
      connect({ camera, controls, viewport, applyValues, getValues }) {
        function seek(i) {
          const values = getValues();
          const playback = document.getElementById('toggle-motion');
          if (playback.getAttribute('aria-pressed') !== 'true') playback.click();
          lastElapsed = helixQuantities(values).period * i / 4;
          markSelection(i);
          applyValues({});
        }
        meter = fieldInstrument(viewport, '定格首周轨迹', ['起点','¼ 周','½ 周','¾ 周'].map((caption,i) => [caption,() => seek(i)]));
        view = { camera, controls, initialPosition: camera.position.clone(), initialTarget: controls.target.clone() };
      },
      reset() { lastElapsed = 0; markSelection(-1); },
      update(values) {
        const { perpendicular, parallel, charge } = values;
        const { period, radius, pitch, speed, force } = helixQuantities(values);
        const axialSpeed = Math.abs(parallel);
        duration = axialSpeed === 0 ? period : Math.min(3.25 * period, SHOWN_AXIAL_LENGTH / axialSpeed);
        if (perpendicular > 0) duration = Math.max(period, duration);
        if (perpendicular === 0 && axialSpeed !== 0) duration = SHOWN_AXIAL_LENGTH / axialSpeed;
        const axialOrigin = parallel * duration / 2;
        quarterMarks.visible = perpendicular !== 0;
        quarterMarks.children.forEach((mark,i) => {
          mark.position.fromArray(helixState(values,period*i/4).position);
          mark.position.y -= axialOrigin;
        });
        if (meter) meter.buttons.forEach((button,i) => {button.disabled = !perpendicular && i > 0;});
        if (selected >= 0) lastElapsed = perpendicular ? period * selected / 4 : 0;
        readingInterval = 0;
        if (trajectory) {
          trajectory.removeFromParent();
          trajectory.geometry.dispose();
          trajectory.material.dispose();
          trajectory = null;
        }
        if (speed > 0) {
          const samples = 128;
          const points = Array.from({ length: samples + 1 }, (_, i) => {
            const [x, y, z] = helixState(values, duration * i / samples).position;
            return [x, y - axialOrigin, z];
          });
          trajectory = createTube(THREE, points, { color: 0x63dec9, radius: 0.034, smooth: true, segments: 210 });
          scene.add(trajectory);
        }
        if (inspectedArc) {
          inspectedArc.removeFromParent();
          inspectedArc.geometry.dispose();
          inspectedArc.material.dispose();
          inspectedArc = null;
        }
        bracket.visible = selected > 0 && perpendicular > 0 && parallel !== 0;
        if (selected > 0 && perpendicular > 0) {
          const end = period * selected / 4;
          const curve = Array.from({length: 57},(_,i) => {
            const [x,y,z] = helixState(values,end*i/56).position;
            return [x,y-axialOrigin,z];
          });
          inspectedArc = createTube(THREE,curve,{color:0xf7cc84,radius:.044,smooth:true,segments:96});
          scene.add(inspectedArc);
          const [x,h,z] = curve.at(-1), guideX = radius+.38;
          const start = curve[0];
          const corners = [start,[guideX,start[1],start[2]],[guideX,start[1],start[2]],[guideX,h,start[2]],[guideX,h,start[2]],[x,h,z]];
          corners.forEach((p,i) => bracketPoints.setXYZ(i,...p));
          bracketPoints.needsUpdate = true;
        }
        referenceRing.visible = radius > 0 && (axialSpeed > 0 || values.ruler === 'radius');
        referenceRing.scale.setScalar(radius);
        referenceRing.position.y = -axialOrigin;
        alignView(values.ruler);
        measure(values, radius, pitch, axialOrigin);
        const particleColor = charge === 'negative' ? 0xa6b4ff : 0xffba77;
        particle.material.color.set(particleColor);
        particle.material.emissive.set(particleColor);
        halo.material.color.set(particleColor);
        drawParticle(values);
        const motion = perpendicular === 0 ? parallel === 0 ? '静止' : '沿磁场轴直线运动' : parallel === 0 ? '圆周运动' : '螺旋运动';
        const cycle = perpendicular === 0 ? '—' : period.toFixed(2) + ' s';
        fixedReadings = [
          { label: '运动形态', value: motion },
          { label: '从磁场正端俯视', value: perpendicular === 0 ? '—' : charge === 'negative' ? '逆时针' : '顺时针' },
          { label: '回转半径', primary: values.ruler === 'radius', value: radius.toFixed(2) + ' m' },
          { label: '回转周期', value: cycle },
          { label: '每周轴向位移', primary: values.ruler === 'pitch', value: perpendicular === 0 ? '—' : pitch.toFixed(2) + ' m' },
          { label: '洛伦兹力大小', value: force.toFixed(2) + ' N' },
          { label: '速率', value: speed.toFixed(2) + ' m/s' },
        ];
        return fixedReadings;
      },
      read(values) {
        const time = lastElapsed % duration;
        const {velocity,force} = helixState(values,time);
        const components = v => '(' + v.map(n => (Math.abs(n) < .005 ? 0 : n).toFixed(2)).join(', ') + ')';
        return [...fixedReadings,
          {label:'距起点的轴向位移', value:(time*values.parallel).toFixed(2)+' m'},
          {label:'瞬时速度 (x, y, z)', value:components(velocity)+' m/s'},
          {label:'磁力瞬时功率 F·v', value:(velocity[0]*force[0]+velocity[2]*force[2]).toFixed(2).replace('-0.00','0.00')+' W'},
        ];
      },
      frame(dt, _elapsed, values) {
        if (dt && selected !== -1) markSelection(-1);
        lastElapsed = (lastElapsed + dt) % duration;
        readingInterval -= dt;
        drawParticle(values);
      },
    };
  },
};
