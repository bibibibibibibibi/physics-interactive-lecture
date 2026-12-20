import { createTube } from './lab-visuals.js';
import { createDetector, line } from './optics-detector.js';
import { addRailScale, makeRotationMount, connectRotationMounts, sourceCollar } from './optics-rotation.js';

const MATERIALS = {
  calcite: { ordinary: 1.6584, extraordinary: 1.4864 },
  quartz: { ordinary: 1.5443, extraordinary: 1.5534 },
  isotropic: { ordinary: 1.52, extraordinary: 1.52 },
};
const DEG = Math.PI / 180;
const ENTRANCE_X = -1.36;
const SCREEN_X = 2.38;
const MM_PER_UNIT = 8;
const LATERAL_SCALE = 2.2;
const BLUE = 0x78bbfc;
const RED = 0xffba77;
const PURPLE = 0xbca7fa;

export function eigenmodeIntensities(inputAngle, azimuth) {
  const difference = (inputAngle - azimuth) * DEG;
  return { ordinary: Math.sin(difference) ** 2, extraordinary: Math.cos(difference) ** 2 };
}

function signed(value, digits, suffix) {
  const rounded = Number(value.toFixed(digits));
  return `${rounded > 0 ? '+' : ''}${rounded.toFixed(digits)}${suffix}`;
}

export default {
  id: 'birefringence',
  title: '单轴晶体双折射',
  summary: '转动晶体光轴，比较寻常光和非寻常光的能流轨迹与屏上光斑。',
  task: '转动光源上的起偏器，寻找单束消光位置。点观察屏标记方解石的 e 光斑，拖动晶片刻度环或角度标签。只转方位角，观察光斑的距离和方向。再换石英，与原标记比较。',
  model: '589.3 nm 单色线偏振光垂直入射平行平板。o、e 光强由入射偏振方向相对两个本征电位移方向的投影决定，忽略菲涅耳损耗。蓝、橙分别标出 o、e 两束同频光；波法线沿板面法线，晶体内光路沿能流方向。出射光束平行，画面横向偏移放大 2.2 倍。忽略自然旋光。转动晶片改变方位角 φ；调整 θ 相当于换用不同切割方向的平板。',
  legend: [
    { color: '#78bbfc', label: '寻常光 o' },
    { color: '#ffba77', label: '非寻常光 e' },
    { color: '#bca7fa', label: '晶体光轴' },
    { color: '#aabdd6', label: '垂直于波法线的截面' },
  ],
  camera: { position: [-3.25, 2.96, 5.7], target: [-0.08, -0.15, 0], framingAspect: 1.24, zoom: 1.06 },
  controls: [
    { key: 'material', label: '晶体材料', value: 'calcite', options: [{ value: 'calcite', label: '方解石（负单轴）' }, { value: 'quartz', label: '石英（正单轴）' }, { value: 'isotropic', label: '各向同性对照' }] },
    { key: 'inputAngle', label: '入射偏振方向（相对 y）', value: 45, min: 0, max: 180, step: 1, unit: '°' },
    { key: 'polar', label: '晶片切割角 θ（光轴与法线）', value: 45, min: 0, max: 90, step: 1, unit: '°' },
    { key: 'azimuth', label: '光轴方位角 φ', value: 29, min: 0, max: 359, step: 1, unit: '°' },
    { key: 'thickness', label: '平板厚度 d', value: 12, min: 4, max: 20, step: 1, unit: 'mm' },
  ],
  mount({ THREE, scene }) {
    const make = (x, y = 0, z = 0) => new THREE.Vector3(x, y, z);
    const cylinderAxis = make(0, 1, 0);
    const delta = make(0);
    function ray(color, radius) {
      const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, 1, 12), new THREE.MeshBasicMaterial({ color, toneMapped: false }));
      scene.add(mesh);
      return mesh;
    }
    function place(mesh, start, end) {
      delta.subVectors(end, start);
      const length = delta.length();
      mesh.visible = length > 1e-7;
      if (!mesh.visible) return;
      mesh.position.copy(start).addScaledVector(delta, 0.5);
      mesh.quaternion.setFromUnitVectors(cylinderAxis, delta.multiplyScalar(1 / length));
      mesh.scale.set(1, length, 1);
    }
    const entry = make(ENTRANCE_X);
    place(ray(0xc8d8ec, 0.022), make(-2.21), entry);
    const ordinaryRay = ray(BLUE, 0.027);
    const extraordinaryInside = ray(RED, 0.026);
    const extraordinaryOutside = ray(RED, 0.026);
    const separation = ray(0xfed7aa, 0.011);

    const anodized = new THREE.MeshStandardMaterial({ color: 0x334962, metalness: 0.68, roughness: 0.35 });
    const trim = new THREE.MeshStandardMaterial({ color: 0x7892ad, metalness: 0.6, roughness: 0.32 });
    function block(width, height, depth, x, y, z, material = anodized) {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), material);
      mesh.position.set(x, y, z);
      scene.add(mesh);
      return mesh;
    }
    block(6.05,.10,1.85,0,-1.30,0);
    addRailScale(THREE,scene,-2.78,2.78,-1.246,.745);
    for (const z of [-0.58, 0.58]) {
      block(5.63, 0.14, 0.17, 0, -1.15, z);
      block(5.57, 0.018, 0.029, 0, -1.073, z, trim);
    }
    block(0.65, 0.14, 1.44, -2.37, -1.0, 0);
    block(0.31, 0.78, 0.35, -2.37, -0.55, 0);
    const emitter = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.58, 36), anodized);
    emitter.rotation.z = Math.PI / 2;
    emitter.position.x = -2.49;
    scene.add(emitter);
    const polarizer = sourceCollar(THREE,scene,-2.32,0);
    const finGeometry=new THREE.CylinderGeometry(.178,.178,.027,44);
    for(let i=0;i<5;i++) {
      const fin=new THREE.Mesh(finGeometry,trim);
      fin.rotation.z=Math.PI/2;fin.position.x=-2.75+i*.06;scene.add(fin);
    }
    const aperture = new THREE.Mesh(new THREE.TorusGeometry(0.116, 0.019, 10, 48), trim);
    aperture.rotation.y = Math.PI / 2;
    aperture.position.x = -2.195;
    scene.add(aperture);
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.078, 32), new THREE.MeshBasicMaterial({ color: 0xccedff, side: THREE.DoubleSide, toneMapped: false }));
    lens.rotation.y = Math.PI / 2;
    lens.position.x = -2.189;
    scene.add(lens);

    const crystalGeometry = new THREE.CylinderGeometry(.82, .82, 1, 96).rotateZ(Math.PI/2);
    const crystal = new THREE.Group();
    const crystalMesh = new THREE.Mesh(crystalGeometry, new THREE.MeshPhysicalMaterial({
      color: 0x7dc5f2, emissive: 0x132d47, emissiveIntensity: 0.8, transparent: true, opacity: 0.21,
      roughness: 0.18, metalness: 0.12, clearcoat: 0.8, depthWrite: false,
    }));
    crystal.add(crystalMesh);
    const lipGeometry = new THREE.TorusGeometry(.816,.012,8,100).rotateY(Math.PI/2);
    const lipMaterial = new THREE.MeshPhysicalMaterial({color:0x9ac1d2,metalness:.25,roughness:.25,clearcoat:.65});
    for (const side of [-.5,.5]) {
      const lip = new THREE.Mesh(lipGeometry,lipMaterial);
      lip.position.x=side; crystal.add(lip);
    }
    const cell = makeRotationMount(THREE,scene,{x:ENTRANCE_X+.08,y:0,radius:.965,accent:'#d9c3ff',directed:true});
    const upright=block(.28,.17,.38,ENTRANCE_X+.08,-1.02,0,trim);
    block(.50,.105,1.4,upright.position.x,-1.079,0);

    scene.add(crystal);
    const cradle = block(1.06, 0.14, 1.63, 0, -0.99, 0);
    const clips = [-0.87, 0.87].map(z => block(0.86, 0.10, 0.16, 0, -0.89, z, trim));


    let screenFace;
    function markScreen() {
      const screen = new THREE.Group();
      const surface = new THREE.PlaneGeometry(1.86, 1.86);
      const panel = new THREE.Mesh(new THREE.BoxGeometry(1.98, 1.98, 0.06), anodized);
      panel.position.z = 0.043;
      screen.add(panel);
      screenFace=new THREE.Mesh(surface, new THREE.MeshBasicMaterial({
        color: 0x1d395d, side: THREE.DoubleSide, toneMapped: false,
      }));
      screen.add(screenFace);
      screen.add(new THREE.LineSegments(new THREE.EdgesGeometry(surface), new THREE.LineBasicMaterial({ color: 0x7190b0, toneMapped: false })));
      const positions = [];
      for (let index = -4; index <= 4; index++) {
        const line = index * 0.18;
        positions.push(-0.84, line, -0.003, 0.84, line, -0.003, line, -0.84, -0.003, line, 0.84, -0.003);
      }
      const grid = new THREE.BufferGeometry();
      grid.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      screen.add(new THREE.LineSegments(grid, new THREE.LineBasicMaterial({ color: 0x9eb2c9, transparent: true, opacity: 0.48 })));
      screen.rotation.y = Math.PI / 2;
      screen.position.x = SCREEN_X;
      scene.add(screen);
      const zeroLine = createTube(THREE, [[SCREEN_X - 0.007, -0.86, 0], [SCREEN_X - 0.007, 0.86, 0]], { color: 0xa7bdd7, radius: 0.008, opacity: 0.52 });
      scene.add(zeroLine);
      block(0.43, 0.18, 1.44, SCREEN_X, -1.04, 0);
    }
    markScreen();
    const oSpot = new THREE.Mesh(new THREE.SphereGeometry(0.051, 20, 12), new THREE.MeshBasicMaterial({ color: BLUE, toneMapped: false }));
    const eSpot = new THREE.Mesh(oSpot.geometry, new THREE.MeshBasicMaterial({ color: RED, toneMapped: false }));
    oSpot.position.x = eSpot.position.x = SCREEN_X;
    scene.add(oSpot, eSpot);
    const orbitGeometry = new THREE.BufferGeometry().setFromPoints(Array.from({length:144},(_,i)=>
      make(0,Math.cos(i*2*Math.PI/144),Math.sin(i*2*Math.PI/144))));
    const spotOrbit=new THREE.LineLoop(orbitGeometry,new THREE.LineBasicMaterial({color:0xffbc8a,transparent:true,opacity:.57}));
    spotOrbit.position.x=SCREEN_X-.014; scene.add(spotOrbit);
    const referenceSpot=new THREE.Mesh(new THREE.TorusGeometry(.079,.009,8,48).rotateY(Math.PI/2),
      new THREE.MeshBasicMaterial({color:0xe5f5ff,toneMapped:false}));
    referenceSpot.visible=false; scene.add(referenceSpot);


    const axisSections = Array.from({ length: 11 }, () => ray(PURPLE, 0.013));
    const frontEdges = new THREE.EdgesGeometry(new THREE.PlaneGeometry(0.73, 0.73));
    const frontMaterial = new THREE.LineBasicMaterial({ color: 0xb8cbe0, transparent: true, opacity: 0.54, toneMapped: false });
    const fronts = Array.from({ length: 4 }, () => {
      const front = new THREE.LineSegments(frontEdges, frontMaterial);
      front.rotation.y = Math.PI / 2;
      scene.add(front);
      return front;
    });
    const beamEnd = make(SCREEN_X);
    const eExit = make(0);
    const axis = make(0);
    const axisStart = make(0);
    const axisEnd = make(0);
    let markButton, detector, updateDials, spot = { y: 0, z: 0 }, reference = null, clear;
    function refreshDetector(singleSpot) {
      if (!detector) return;
      clear.disabled = !reference;
      detector.setReading(singleSpot || (reference
        ? '距标记 ' + Math.hypot(spot.y - reference.y, spot.z - reference.z).toFixed(3) + ' mm'
        : 'e 光斑 (y, z) = (' + signed(spot.y, 3, '') + ', ' + signed(spot.z, 3, '') + ') mm'));
      detector.refresh();
    }
    return {
      connect(workspace) {
        const {data,camera,applyValues} = workspace;
        updateDials = connectRotationMounts(THREE,workspace,[
          {mount:polarizer,extra:[emitter],key:'inputAngle',name:'起偏器',accent:'#78ebd1',period:180,max:180},
          {mount:cell,extra:[crystalMesh],key:'azimuth',name:'晶片方位',accent:'#d9c3ff',period:360,max:359,available:v=>v.material!=='isotropic'},
        ]);
        function mark() {
          reference={...spot}; applyValues({});
        }
        workspace.instrument({
          object: screenFace, name: '观察屏', hint: '点按记录 e 光斑位置',
          enabled: () => camera.position.x < SCREEN_X && eSpot.visible,
          onClick: mark,
        });
        const cy = 92, cx = 140, radius = 68;
        detector = createDetector(data, {
          title: '观察屏光斑坐标', height: 184,
          description: '蓝点为 o 光，橙圈为 e 光。细圆给出只转方位角时 e 光斑的轨迹，虚线圈保留标记。',
          draw(ctx) {
            const maximum = Math.max(eSpot.visible ? Math.hypot(spot.y,spot.z) : 0, Math.hypot(reference?.y ?? 0,reference?.z ?? 0));
            const range = [0.1, 0.25, 0.5, 1, 2.5, 5].find(value => value >= maximum) ?? 5;
            const px = radius / range;
            // Screen is viewed from the source. +z points to the right and +y up.
            for (let i = -2; i <= 2; i++) {
              const offset = radius * i / 2;
              line(ctx, cx + offset, cy - radius, cx + offset, cy + radius, '#31495f');
              line(ctx, cx - radius, cy + offset, cx + radius, cy + offset, '#31495f');
            }
            line(ctx, cx - radius - 5, cy, cx + radius + 6, cy, '#8299b0');
            line(ctx, cx, cy + radius + 4, cx, cy - radius - 5, '#8299b0');
            ctx.fillStyle = '#dae8f3';
            ctx.textAlign = 'center';
            ctx.fillText('y / mm', cx, 10);
            ctx.fillText('z / mm', cx + radius + 34, cy);
            ctx.fillText('−' + range, cx - radius, cy + radius + 14);
            ctx.fillText('0', cx, cy + radius + 14);
            ctx.fillText('+' + range, cx + radius, cy + radius + 14);
            ctx.textAlign = 'right';
            ctx.fillText('+' + range, cx - radius - 8, cy - radius);
            ctx.fillText('−' + range, cx - radius - 8, cy + radius);
            const x = cx + spot.z * px, y = cy - spot.y * px;
            if (eSpot.visible) {
              ctx.beginPath();
              ctx.arc(cx,cy,Math.hypot(spot.y,spot.z)*px,0,2*Math.PI);
              ctx.strokeStyle='#927e67';ctx.lineWidth=1;ctx.stroke();
              line(ctx, cx, cy, x, y, '#e4ad7d', 1.5);
            }
            ctx.beginPath();
            ctx.arc(cx, cy, oSpot.visible ? 4 : 0, 0, 2 * Math.PI);
            ctx.fillStyle = '#8fc9ff';
            ctx.fill();
            ctx.beginPath();
            ctx.arc(x, y, eSpot.visible ? 6.5 : 0, 0, 2 * Math.PI);
            ctx.strokeStyle = '#ffbd81';
            ctx.lineWidth = 2;
            ctx.stroke();
            if (reference) {
              ctx.beginPath();
              ctx.arc(cx + reference.z * px, cy - reference.y * px, 9.5, 0, 2 * Math.PI);
              ctx.setLineDash([3, 2]);
              ctx.strokeStyle = '#c7d5e4';
              ctx.stroke();
              ctx.setLineDash([]);
            }
          },
        });
        markButton = detector.button('标记 e 光斑', mark);
        clear = detector.button('清除标记', () => {
          reference = null;
          applyValues({});
        });
      },
      reset() { reference = null; },
      update(values) {
      const { ordinary, extraordinary } = MATERIALS[values.material];
      const intensities = eigenmodeIntensities(values.inputAngle, values.azimuth);
      const theta = values.polar * DEG;
      const phi = values.azimuth * DEG;
      const sin = Math.sin(theta);
      const cos = Math.cos(theta);
      const yo = Math.cos(phi);
      const zo = Math.sin(phi);
      const o = 1 / ordinary ** 2;
      const e = 1 / extraordinary ** 2;
      const axial = o * cos ** 2 + e * sin ** 2;
      const eIndex = 1 / Math.sqrt(axial);
      // The ellipsoid normal gives the energy direction, with S along ∇k ω.
      const slope = (o - e) * sin * cos / axial;
      const walkoff = Math.atan(slope) / DEG;
      const displacement = values.thickness * slope;
      spot = { y: displacement * yo, z: displacement * zo };
      const lateral = displacement / MM_PER_UNIT * LATERAL_SCALE;
      const y = lateral * yo;
      const z = lateral * zo;

      const length = values.thickness / MM_PER_UNIT;
      const center = ENTRANCE_X + length / 2;
      crystal.position.x = center;
      crystal.scale.x = length;
      cradle.position.x = center;
      updateDials?.(values);
      cell.rotor.visible = values.material !== 'isotropic';
      referenceSpot.visible=!!reference;
      if(reference) referenceSpot.position.set(SCREEN_X-.034, reference.y/MM_PER_UNIT*LATERAL_SCALE, reference.z/MM_PER_UNIT*LATERAL_SCALE);
      spotOrbit.scale.setScalar(Math.abs(lateral));
      spotOrbit.visible=Math.abs(displacement)>.001;

      cradle.scale.x = Math.max(0.64, 0.90 * length);
      for (const clip of clips) {
        clip.position.x = center;
        clip.scale.x = Math.max(0.62, 0.87 * length);
      }
      axis.set(cos, sin * yo, sin * zo);
      axisSections.forEach((dash, i) => {
        axisStart.set(center, 0, 0).addScaledVector(axis, -1.12 + i * 0.20);
        axisEnd.copy(axisStart).addScaledVector(axis, 0.13);
        place(dash, axisStart, axisEnd);
        dash.visible = values.material !== 'isotropic';
      });
      fronts.forEach((front, i) => { front.position.x = ENTRANCE_X + (i + 1) * length / 5; });

      place(ordinaryRay, entry, beamEnd);
      eExit.set(ENTRANCE_X + length, y, z);
      eSpot.position.set(SCREEN_X, y, z);
      place(extraordinaryInside, entry, eExit);
      place(extraordinaryOutside, eExit, eSpot.position);
      place(separation, oSpot.position, eSpot.position);
      const distinct = Math.abs(displacement) > 1e-5;
      const showE = distinct && intensities.extraordinary > 1e-8;
      const showO = !distinct || intensities.ordinary > 1e-8;
      ordinaryRay.visible = oSpot.visible = showO;
      extraordinaryInside.visible = extraordinaryOutside.visible = eSpot.visible = showE;
      separation.visible = showE && showO;
      spotOrbit.visible = spotOrbit.visible && showE;
      oSpot.scale.setScalar(distinct ? Math.sqrt(intensities.ordinary) : 1);
      if (markButton) markButton.disabled = !showE;
      refreshDetector(!distinct ? '光束未分离，屏上只有中心光斑' : !showE ? 'e 光消光，屏上只有 o 光斑' : '');

      ordinaryRay.material.transparent = extraordinaryInside.material.transparent = extraordinaryOutside.material.transparent = true;
      ordinaryRay.material.opacity = distinct ? Math.sqrt(intensities.ordinary) : 1;
      extraordinaryInside.material.opacity = extraordinaryOutside.material.opacity = Math.sqrt(intensities.extraordinary);
      eSpot.scale.setScalar(Math.max(0.25, Math.sqrt(intensities.extraordinary)));
      return [
        { label: 'o 光强 / 入射光强', value: (100 * intensities.ordinary).toFixed(1) + '%' },
        { label: 'e 光强 / 入射光强', value: (100 * intensities.extraordinary).toFixed(1) + '%' },
        { label: '两束光强之和（忽略反射）', value: (100 * (intensities.ordinary + intensities.extraordinary)).toFixed(1) + '%' },
        { label: '寻常光折射率 nₒ', value: ordinary.toFixed(4) },
        { label: '晶体主值 nₑ', value: extraordinary.toFixed(4) },
        { label: '此波法线折射率 nₑ(θ)', value: eIndex.toFixed(4) },
        { label: '晶内能流偏离角 ρ', value: signed(walkoff, 2, '°') },
        { label: '理论带符号位移 d tanρ', value: signed(displacement, 3, ' mm') },
        { label: '屏上两斑间距', value: !distinct ? '光束未分离' : !showE || !showO ? '仅一个光斑' : `${Math.abs(displacement).toFixed(3)} mm` },
        ...(reference ? [{label:'e 光斑距标记',value:showE ? Math.hypot(spot.y-reference.y,spot.z-reference.z).toFixed(3)+' mm' : '—'}] : []),
        { label: 'e 光斑坐标 (y, z)', value: showE ? `(${signed(spot.y, 3, '')}, ${signed(spot.z, 3, '')}) mm` : '—' },
      ];
    } };
  },
};
