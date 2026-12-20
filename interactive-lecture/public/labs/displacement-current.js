import { fieldInstrument, pickSurface, slideOnX } from './field-instrument.js';
import { createLabel, createTube } from './lab-visuals.js';
import { quantize } from './measurement.js';

const EPSILON_0 = 8.8541878128e-12;
const RADIUS_METRES = 0.065;
const AREA = Math.PI * RADIUS_METRES ** 2;
const LOOP_X = -1.32;
const LOOP_RADIUS = 1.48;
const PLATE_TRAVEL = .115; // Display travel per millimetre on each carriage.
const platePosition = distance => .19 + PLATE_TRAVEL * distance;

export function capacitorQuantities({ rate, distance, probeRadius = RADIUS_METRES * 100 }) {
  const gap = distance * 1e-3;
  const capacitance = EPSILON_0 * AREA / gap;
  const fullCurrent = capacitance * rate * 1e3;
  const radius = probeRadius / 100;
  const fraction = Math.min(1, (radius / RADIUS_METRES) ** 2);
  const enclosed = fullCurrent * fraction;
  return { capacitance, fullCurrent, fraction, enclosed,
    displacementDensity: EPSILON_0 * rate * 1e3 / gap,
    magneticField: radius > 0 ? 2e-7 * enclosed / radius : 0,
    circulation: 4e-7 * Math.PI * enclosed };
}

function signed(value, digits, unit) {
  const rounded = Number(value.toFixed(digits));
  return `${rounded > 0 ? '+' : ''}${rounded.toFixed(digits)} ${unit}`;
}

export default {
  id: 'displacement-current',
  title: '位移电流与安培环路',
  summary: '沿同一个环路换两张积分面，比较电流如何计入磁场环量。',
  task: '拖动任一极板改变间距，切换 S₁、S₂ 比较总电流。选「板间测磁」，拖动金色探针，寻找磁场最强的位置。反转电压变化率，观察磁场的环绕方向。',
  model: '准静态真空平行板电容器，板间电场近似均匀。忽略边缘场与导线附近的位移电流，板外接线只示意局部。两板对称移动，间距放大显示，数值按标尺读数计算。两面采用同一环路方向与右手法则。板间绿色箭头表示 ε₀∂E/∂t，金色动点表示导线中约定电流的方向。板间探针在中面测量半径 r 的同心圆，板半径 R = 6.5 cm。均匀场近似下 r ≤ R 时包围的位移电流随 r² 变，r > R 时包围全部位移电流。',
  legend: [
    { color: '#bca7fa', label: '共同积分环路 C' },
    { color: '#ffba77', label: '传导电流' },
    { color: '#63dec9', label: '板间位移电流' },
    { color: '#a8c6f1', label: '积分面的正法向' },
  ],
  camera: { position: [3.1, 2.55, 6.1], target: [0.14, -0.10, 0], framingAspect: 1.04, zoom: 1.02 },
  controls: [
    { key: 'surface', label: '积分面', value: 'wire', options: [{ value: 'wire', label: 'S₁ · 穿过导线' }, { value: 'gap', label: 'S₂ · 穿过板间' }, { value: 'probe', label: '板间同心环测磁' }] },
    { key: 'probeRadius', label: '探针半径 r', value: 6.5, min: 0, max: 10, step: .1, digits: 1, unit: 'cm' },
    { key: 'probeAzimuth', label: '探针方位角', hidden: true, value: 35, min: -180, max: 180, step: 1, unit: '°' },
    { key: 'rate', label: '电压变化率 dU/dt', value: 40, min: -100, max: 100, step: 5, unit: 'V/ms' },
    { key: 'voltage', label: '此刻左板对右板电压', value: 120, min: -200, max: 200, step: 10, unit: 'V' },
    { key: 'distance', label: '板间距 d', value: 2.5, min: 1, max: 6, step: 0.5, unit: 'mm' },
  ],
  mount({ THREE, scene }) {
    const axis = new THREE.Vector3(1, 0, 0);
    const reverse = new THREE.Vector3(-1, 0, 0);
    const point = (x, y = 0, z = 0) => new THREE.Vector3(x, y, z);
    const material = (color, options = {}) => new THREE.MeshStandardMaterial({ color, ...options });
    const cold = '#78bbfc', warm = '#e29a72', silver = '#9eafc9';
    const loopColor = '#bca7fa', wireColor = '#ffba77', gapColor = '#63dec9';
    const metal = material('#a9bedc', { metalness: 0.72, roughness: 0.23 });
    const support = material('#536f94', { metalness: 0.52, roughness: 0.35 });
    const base = new THREE.Mesh(new THREE.BoxGeometry(5.95, 0.105, 2.95), material('#293f5d', { metalness: 0.52, roughness: 0.46 }));
    base.position.y = -1.57;
    scene.add(base);
    const plateGeometry = new THREE.CylinderGeometry(1.12, 1.12, 0.085, 88);
    const torus = new THREE.TorusGeometry(1.12, 0.038, 12, 96);
    const plateSurface = { metalness: 0.21, roughness: 0.36, transparent: true, clearcoat: 0.55, clearcoatRoughness: 0.25 };
    function makePlate(color, faceDirection) {
      const group = new THREE.Group();
      const disk = new THREE.Mesh(plateGeometry, new THREE.MeshPhysicalMaterial({ color, ...plateSurface }));
      const rim = new THREE.Mesh(torus, new THREE.MeshStandardMaterial({ color, metalness: 0.63, roughness: 0.25 }));
      rim.rotation.y = Math.PI / 2;
      disk.rotation.z = Math.PI / 2;
      const clamp = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.145, 0.13, 28), metal);
      clamp.rotation.z = Math.PI / 2;
      clamp.position.x = faceDirection * 0.082;
      const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.085, 0.36, 18), support);
      stalk.position.y = -1.30;
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.31, 0.068, 0.41), metal);
      foot.position.y = -1.49;
      group.add(disk, rim, clamp, stalk, foot);
      scene.add(group);
      return { group, disk, rim, fixtures: [clamp, stalk, foot] };
    }
    const leftPlate = makePlate(warm, -1);
    const rightPlate = makePlate(cold, 1);

    const rail = new THREE.Group();
    const track = new THREE.Mesh(new THREE.BoxGeometry(2.36, .045, .14), metal);
    track.position.set(0, -1.5, 0);
    rail.add(track);
    const graduations = [];
    const brass = material('#ffc984', { metalness:.48, roughness:.32 });
    for (const sign of [-1,1]) {
      const cursor = new THREE.Mesh(new THREE.ConeGeometry(.048,.116,4), brass);
      cursor.rotation.x = Math.PI / 2;
      cursor.position.set(0, -1.47, .257);
      (sign < 0 ? leftPlate : rightPlate).group.add(cursor);
      (sign < 0 ? leftPlate : rightPlate).fixtures.push(cursor);
      for (let d = 1; d <= 6; d += .5) {
        const x = sign * platePosition(d);
        graduations.push(x,-1.512,.33,x,-1.512,d%1 ? .41 : .49);
      }
    }
    const ticksGeometry = new THREE.BufferGeometry();
    ticksGeometry.setAttribute('position',new THREE.Float32BufferAttribute(graduations,3));
    rail.add(new THREE.LineSegments(ticksGeometry, new THREE.LineBasicMaterial({color:0xffdeaa})));
    scene.add(rail);

    const makeWire = (start, end) => {
      const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.051, 0.051, 1, 24), material('#ac7755', { metalness: 0.74, roughness: 0.25 }));
      wire.rotation.z = Math.PI / 2;
      scene.add(wire);
      wire.position.x = (start + end) / 2;
      wire.scale.y = end - start;
      return wire;
    };
    const leftWire = makeWire(-2.65, -0.35);
    const rightWire = makeWire(0.35, 2.65);

    const ring = new THREE.Mesh(new THREE.TorusGeometry(LOOP_RADIUS, 0.024, 10, 96), new THREE.MeshBasicMaterial({ color: loopColor, toneMapped: false }));
    ring.rotation.y = Math.PI / 2;
    ring.position.x = LOOP_X;
    ring.renderOrder = 3;
    scene.add(ring);
    const up = point(0, 1, 0);
    const arrowShaft = new THREE.CylinderGeometry(1, 1, 1, 10);
    const arrowTip = new THREE.ConeGeometry(0.5, 1, 14);
    function makeArrow(direction, origin, length, color, headLength, width) {
      const group = new THREE.Group();
      const ink = new THREE.MeshBasicMaterial({ color, toneMapped: false });
      const shaft = new THREE.Mesh(arrowShaft, ink);
      const tip = new THREE.Mesh(arrowTip, ink);
      group.add(shaft, tip);
      group.position.copy(origin);
      group.setDirection = (heading) => group.quaternion.setFromUnitVectors(up, heading);
      group.setLength = (size, head, headWidth) => {
        const tail = Math.max(.01, size - head);
        shaft.position.y = tail / 2;
        shaft.scale.set(headWidth * 0.22, tail, headWidth * 0.22);
        tip.position.y = tail + head / 2;
        tip.scale.set(headWidth, head, headWidth);
      };
      group.setDirection(direction);
      group.setLength(length, headLength, width);
      return group;
    }
    const tangent = makeArrow(point(0, 0, 1), point(LOOP_X, LOOP_RADIUS, -0.19), 0.38, loopColor, 0.16, 0.13);
    const normal = makeArrow(axis, point(LOOP_X - 0.37, 0.85, -0.53), 0.48, '#a8c6f1', 0.14, 0.12);
    scene.add(tangent, normal);

    function spanningSurface(bulging) {
      const group = new THREE.Group();
      const vertices = [bulging ? 0 : LOOP_X, 0, 0];
      const indices = [];
      const rings = 15;
      const steps = 72;
      for (let r = 1; r <= rings; r++) {
        const u = r / rings;
        const bend = Math.max(0, (u - 0.78) / 0.22);
        const x = bulging ? LOOP_X * bend ** 2 : LOOP_X;
        for (let i = 0; i < steps; i++) {
          const phi = 2 * Math.PI * i / steps;
          vertices.push(x, LOOP_RADIUS * u * Math.cos(phi), LOOP_RADIUS * u * Math.sin(phi));
          const a = 1 + (r - 1) * steps + i;
          const b = 1 + (r - 1) * steps + (i + 1) % steps;
          if (r === 1) indices.push(0, a, b);
          else indices.push(a - steps, a, b, a - steps, b, b - steps);
        }
      }
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
      geometry.setIndex(indices);
      geometry.computeVertexNormals();
      const color = bulging ? '#63dec9' : '#a18cde';
      const surface = new THREE.Mesh(geometry, material(color, {
        side: THREE.DoubleSide, transparent: true, opacity: bulging ? 0.29 : 0.22, depthWrite: false, roughness: 0.46,
      }));
      surface.renderOrder = 2;
      group.add(surface);
      for (let i = 0; i < 8; i++) {
        const phi = 2 * Math.PI * i / 8;
        const points = Array.from({ length: 17 }, (_, index) => {
          const u = index / 16;
          const x = bulging ? LOOP_X * Math.max(0, (u - 0.78) / 0.22) ** 2 : LOOP_X;
          return [x + 0.004, LOOP_RADIUS * u * Math.cos(phi), LOOP_RADIUS * u * Math.sin(phi)];
        });
        const meridian = createTube(THREE, points, { color, radius: 0.0075, opacity: 0.46, segments: 24 });
        meridian.renderOrder = 3;
        group.add(meridian);
      }
      scene.add(group);
      return group;
    }
    const wireSurface = spanningSurface(false);
    const gapSurface = spanningSurface(true);
    const gapArrows = [];
    for (const y of [-0.56, 0, 0.56]) {
      for (const z of [-0.56, 0, 0.56]) {
        const arrow = makeArrow(axis, point(0, y, z), 0.5, gapColor, 0.12, 0.13);
        gapArrows.push(arrow);
        scene.add(arrow);
      }
    }

    const beadGeometry = new THREE.SphereGeometry(0.071, 16, 12);
    const beadMaterial = new THREE.MeshBasicMaterial({ color: wireColor, toneMapped: false });
    const beads = Array.from({ length: 12 }, () => {
      const bead = new THREE.Mesh(beadGeometry, beadMaterial);
      scene.add(bead);
      return bead;
    });
    let loopLabel;
    if (typeof document !== 'undefined') {
      loopLabel = createLabel(THREE, '环路 C', { position: [LOOP_X, 1.68, -0.35], color: loopColor, height: 0.25 });
      const wireLabel = createLabel(THREE, 'S₁ · 导线截面', { position: [-1.5, -0.94, 1.02], color: loopColor, height: 0.25 });
      const gapLabel = createLabel(THREE, 'S₂ · 板间曲面', { position: [-0.23, -0.92, 1.15], color: gapColor, height: 0.25 });
      scene.add(loopLabel);
      wireSurface.add(wireLabel);
      gapSurface.add(gapLabel);
    }
    let halfGap = 0.36;

    const probeRing = new THREE.Mesh(new THREE.TorusGeometry(1,.014,10,128),
      new THREE.MeshBasicMaterial({color:0xaaedf3, depthTest:false, toneMapped:false}));
    probeRing.rotation.y = Math.PI / 2;
    probeRing.renderOrder = 5;
    const probe = new THREE.Mesh(new THREE.SphereGeometry(.060,24,16),
      new THREE.MeshBasicMaterial({color:0xffd58d, depthTest:false, toneMapped:false}));
    probe.renderOrder = 8;
    const maxRadius = 1.12 * 10 / 6.5;
    const pickDisk = new THREE.Mesh(new THREE.CircleGeometry(maxRadius, 128),
      new THREE.MeshBasicMaterial({side:THREE.DoubleSide, colorWrite:false, depthWrite:false}));
    pickDisk.rotation.y = Math.PI / 2;
    const probeScale = new THREE.Group();
    const ticks = [];
    for (let cm=0; cm<=10; cm++) {
      const z = cm * 1.12/6.5;
      const length = cm % 5 === 0 ? .08 : .04;
      ticks.push(0,-length,z,0,length,z);
    }
    ticks.push(0,0,0,0,0,maxRadius);
    const scaleGeometry = new THREE.BufferGeometry();
    scaleGeometry.setAttribute('position',new THREE.Float32BufferAttribute(ticks,3));
    probeScale.add(new THREE.LineSegments(scaleGeometry,new THREE.LineBasicMaterial({color:0xcce9ee})));
    if (typeof document !== 'undefined') {
      probeScale.add(createLabel(THREE,'板缘 R = 6.5 cm',{color:'#dff5f1',height:.17,position:[.02,-.19,1.12]}));
    }
    const bArrow = makeArrow(axis, point(0), .45, '#ffe09f', .13, .12);
    const radialGuide = new THREE.Line(new THREE.BufferGeometry().setFromPoints([point(0),point(0,1)]),
      new THREE.LineBasicMaterial({color:0xc4e7e6, depthTest:false, transparent:true, opacity:.85}));
    radialGuide.renderOrder = 6;
    scene.add(probeRing,probe,pickDisk,bArrow,radialGuide,probeScale);
    // Tangents on concentric rings sample B at the same x = 0 cross-section.
    const azimuthArrows = [];
    for (const scaledRadius of [.42, .78, 1.18]) {
      const count = scaledRadius < .5 ? 5 : 9;
      for (let i = 0; i < count; i++) {
        const phi = (i + .42) * 2*Math.PI/count;
        const origin = point(.015, scaledRadius*1.12*Math.cos(phi), scaledRadius*1.12*Math.sin(phi));
        const tangent = point(0,-Math.sin(phi),Math.cos(phi));
        const arrow = makeArrow(tangent, origin, .24, '#76d2d9', .08, .073);
        azimuthArrows.push({arrow,tangent,scaledRadius});
        scene.add(arrow);
      }
    }
    let workspace, meter, savedView, radiusRow;
    function alignProbe(enter) {
      if (!workspace) return;
      const {camera,controls} = workspace;
      if (enter && !savedView) {
        savedView = [camera.position.clone(), controls.target.clone()];
        controls.target.set(0,0,0);
        camera.position.set(5.55,0,.05);
        controls.update();
      } else if (!enter && savedView) {
        camera.position.copy(savedView[0]); controls.target.copy(savedView[1]);
        controls.update();
        savedView = null;
      }
    }
    return {
      connect(context) {
        workspace = context;
        radiusRow = context.settings.querySelector('#setting-probeRadius').closest('.lab-setting');
        const select = surface => context.applyValues({surface});
        meter = fieldInstrument(context.viewport,'安培回路测量',[
          ['S₁ 导线', () => select('wire')], ['S₂ 板间', () => select('gap')], ['板间测磁', () => select('probe')],
        ]);
        for (const [plate, sign] of [[leftPlate, -1], [rightPlate, 1]]) {
          context.instrument({
            name: sign < 0 ? '左极板' : '右极板', hint: '沿导轨拖动，两板对称开合',
            object: plate.group, key: 'distance', enabled: () => context.getValues().surface !== 'probe',
            anchor: () => plate.group.localToWorld(point(0, sign * .6, 0)),
            onStart({event}) {
              const d = context.getValues().distance;
              const slide = slideOnX(THREE, context, plate.group.position, event);
              return drag => d + sign * slide(drag) / PLATE_TRAVEL;
            },
            onDrag: drag => context.applyValues({distance: drag.start(drag)}),
            value: () => '板间距 ' + context.getValues().distance.toFixed(1) + ' mm',
          });
        }
        function probeAt(p) {
          const length = Math.hypot(p.y,p.z);
          context.applyValues({probeRadius:length*6.5/1.12,
            probeAzimuth:length > .001 ? Math.atan2(p.z,p.y)*180/Math.PI : context.getValues().probeAzimuth});
        }
        const caster = new THREE.Raycaster();
        const pointer = new THREE.Vector2();
        const plane = new THREE.Plane(axis, 0);
        context.instrument({
          name: '磁场探针', hint: '拖动金色探针，寻找磁场最强的位置',
          object: probe, key: 'probeRadius', enabled: () => context.getValues().surface === 'probe',
          onDrag({event}) {
            const rect = context.canvas.getBoundingClientRect();
            pointer.set(2*(event.clientX-rect.left)/rect.width-1, 1-2*(event.clientY-rect.top)/rect.height);
            caster.setFromCamera(pointer,context.camera);
            if (Math.abs(caster.ray.direction.x) < .1) return;
            const p = caster.ray.intersectPlane(plane,new THREE.Vector3());
            if (p) probeAt(p);
          },
          value: () => 'r = ' + context.getValues().probeRadius.toFixed(1) + ' cm',
        });
        pickSurface(THREE,context,pickDisk,({point:p}) => probeAt(p));
      },
      update(values) {
        halfGap = platePosition(values.distance);
        leftPlate.group.position.x = -halfGap;
        rightPlate.group.position.x = halfGap;
        const wireLength = 2.65 - halfGap;
        leftWire.position.x = -(2.65 + halfGap) / 2;
        rightWire.position.x = (2.65 + halfGap) / 2;
        leftWire.scale.y = rightWire.scale.y = wireLength;
        const throughWire = values.surface === 'wire';
        const measuring = values.surface === 'probe';
        alignProbe(measuring);
        if (radiusRow) radiusRow.hidden = !measuring;
        if (meter) meter.buttons.forEach((button,index) => button.setAttribute('aria-pressed', String(values.surface === ['wire','gap','probe'][index])));
        for (const obj of [ring,tangent,normal,loopLabel]) if (obj) obj.visible = !measuring;
        for (const obj of [base,rail,leftWire,rightWire,...leftPlate.fixtures,...rightPlate.fixtures]) obj.visible = !measuring;
        probeRing.visible = radialGuide.visible = measuring && values.probeRadius > 0;
        probe.visible = pickDisk.visible = probeScale.visible = measuring;
        bArrow.visible = measuring && values.rate !== 0 && values.probeRadius > 0;
        const phi = (values.probeAzimuth ?? 35) * Math.PI / 180;
        const r = (values.probeRadius ?? 6.5) * 1.12/6.5;
        probeRing.scale.setScalar(r);
        probe.position.set(0,r*Math.cos(phi),r*Math.sin(phi));
        radialGuide.quaternion.setFromAxisAngle(axis,phi);
        radialGuide.scale.y = r;
        bArrow.position.copy(probe.position);
        bArrow.setDirection(point(0,-Math.sin(phi),Math.cos(phi)).multiplyScalar(Math.sign(values.rate) || 1));
        for (const [plate, voltage] of [[leftPlate, values.voltage], [rightPlate, -values.voltage]]) {
          const color = voltage > 0 ? warm : voltage < 0 ? cold : silver;
          plate.disk.material.color.set(color);
          plate.rim.material.color.set(color);
          plate.disk.material.opacity = measuring ? 0.12 : throughWire ? 0.91 : 0.5;
          plate.disk.material.depthWrite = throughWire;
        }
        wireSurface.visible = throughWire;
        gapSurface.visible = values.surface === 'gap';
        const direction = values.rate < 0 ? reverse : axis;
        const arrowLength = (1.5 * halfGap) * (0.5 + 0.5 * Math.abs(values.rate) / 100);
        for (const arrow of gapArrows) {
          arrow.visible = values.rate !== 0 && !measuring;
          arrow.position.x = -0.5 * direction.x * arrowLength;
          arrow.setDirection(direction);
          arrow.setLength(arrowLength, Math.min(0.105, 0.32 * arrowLength), 0.13);
        }
        for (const bead of beads) bead.visible = values.rate !== 0 && !measuring;

        const gap = values.distance * 1e-3;
        const capacitance = EPSILON_0 * AREA / gap;
        const fluxRate = AREA * values.rate * 1e3 / gap;
        const fullCurrent = capacitance * values.rate * 1e3;
        const radiusMetres = (values.probeRadius ?? 6.5) / 100;
        const fraction = measuring ? Math.min(1, (radiusMetres / RADIUS_METRES) ** 2) : 1;
        const total = fullCurrent * fraction;
        for (const {arrow,tangent,scaledRadius} of azimuthArrows) {
          arrow.visible = measuring && values.rate !== 0;
          if (!arrow.visible) continue;
          arrow.setDirection(tangent.clone().multiplyScalar(Math.sign(values.rate)));
          const magnitude = Math.min(scaledRadius,1/scaledRadius) * Math.abs(fullCurrent) * 1e6;
          const length = .31 * Math.sqrt(magnitude / (magnitude + 1.5));
          arrow.setLength(length, .40*length, .29*length);
        }
        const bField = radiusMetres > 0 ? 2e-7 * total / radiusMetres * 1e12 : 0;
        const probeReading = quantize(bField, 0.01);
        const strength = Math.min(1, Math.abs(bField) / 16);
        bArrow.setLength(.36 + .36 * strength,.12,.12);
        if (meter) meter.reading.textContent = measuring ? 'Bφ ' + signed(probeReading,2,'pT') : 'I + I_d ' + signed(total * 1e6,2,'μA');
        return [
          { label: '当前积分面', value: throughWire ? 'S₁ · 导线截面' : measuring ? '板间同心圆盘' : 'S₂ · 板间曲面' },
          { label: '传导电流 I', value: signed((throughWire ? total : 0) * 1e6, 2, 'μA') },
          { label: '位移电流 I_d', value: signed((throughWire ? 0 : total) * 1e6, 2, 'μA') },
          { label: '总电流 I + I_d', value: signed(total * 1e6, 2, 'μA') },
          { label: '位移电流密度 J_d', value: (EPSILON_0 * values.rate * 1e3 / gap).toExponential(3) + ' A/m²' },
          { label: '磁场环量 ∮B·dl', value: signed(4e-7 * Math.PI * total * 1e12, 2, 'pT·m') },
          { label: '此面电通量变化率', value: signed(throughWire ? 0 : fluxRate * fraction, 0, 'V·m/s') },
          { label: '板间电场沿正法向', value: signed(values.voltage / gap / 1e3, 2, 'kV/m') },
          ...(measuring ? [
            { label: '探针处磁场 Bφ（理论）', value: signed(bField,2,'pT') },
            { label: '磁强计读数（分辨率 0.01 pT）', primary: true, value: signed(probeReading,2,'pT') },
            { label: '探针半径 / 板半径', value: (radiusMetres/RADIUS_METRES).toFixed(2) },
            { label: '圈内位移电流占比', value: (100*fraction).toFixed(1) + '%' },
          ] : []),
          { label: '板间距 d', value: values.distance.toFixed(1) + ' mm' },
          { label: '电容 C', value: `${(capacitance * 1e12).toFixed(2)} pF` },
        ];
      },
      frame(_dt, elapsed, values) {
        const step = elapsed * Math.abs(values.rate) / 85;
        for (let i = 0; i < beads.length; i++) {
          const part = (step + (i % 6) / 6) % 1;
          const along = values.rate < 0 ? 1 - part : part;
          if (i < 6) beads[i].position.x = -2.65 + along * (2.61 - halfGap);
          else beads[i].position.x = halfGap + 0.04 + along * (2.61 - halfGap);
        }
      },
    };
  },
};
