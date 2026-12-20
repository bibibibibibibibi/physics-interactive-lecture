import { fieldInstrument, pickSurface, slideOnX } from './field-instrument.js';
import { createLabel } from './lab-visuals.js';

const VACUUM_PERMITTIVITY = 8.8541878128e-12;
const NANOCOULOMB = 1e-9;
const SURFACE_SCALES = {
  sphere: [1, 1, 1],
  ellipsoid: [1, 1.32, 0.67],
};

function makeSphereTiles() {
  const rings = 20;
  const sectors = 40;
  const point = (ring, sector) => {
    const latitude = Math.PI * ring / rings;
    const azimuth = 2 * Math.PI * sector / sectors;
    return [Math.sin(latitude) * Math.cos(azimuth), Math.cos(latitude), Math.sin(latitude) * Math.sin(azimuth)];
  };
  const tiles = [];
  for (let ring = 0; ring < rings; ring++) {
    for (let sector = 0; sector < sectors; sector++) {
      const a = point(ring, sector), b = point(ring + 1, sector);
      const c = point(ring + 1, sector + 1), d = point(ring, sector + 1);
      if (ring < rings - 1) tiles.push([a, c, b]);
      if (ring > 0) tiles.push([a, d, c]);
    }
  }
  return tiles;
}
const sphereTiles = makeSphereTiles();

// These are material faces of the same sphere/ellipsoid mesh at every radius.
const xCentre = sphereTiles.map(tile => tile.reduce((sum, p) => sum + p[0], 0) / 3);
const nearFace = xCentre.indexOf(Math.max(...xCentre));
const farFace = xCentre.indexOf(Math.min(...xCentre));

function signedSolidAngle(tile, radius, offset, [sx, sy, sz]) {
  const [a, b, c] = tile.map(([x, y, z]) => [x * radius * sx - offset, y * radius * sy, z * radius * sz]);
  const dot = (u, v) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
  const [la, lb, lc] = [a, b, c].map(v => Math.hypot(...v));
  const triple = a[0] * (b[1] * c[2] - b[2] * c[1])
    + a[1] * (b[2] * c[0] - b[0] * c[2])
    + a[2] * (b[0] * c[1] - b[1] * c[0]);
  return 2 * Math.atan2(triple, la * lb * lc + dot(a, b) * lc + dot(b, c) * la + dot(c, a) * lb);
}
export function pointChargeField(distance, charge) {
  return charge * NANOCOULOMB / (4 * Math.PI * VACUUM_PERMITTIVITY * distance ** 2);
}

export function gaussFlux({ radius, offset, charge, shape = 'sphere' }) {
  // Near the boundary, exclude both the point singularity and the tessellation gap.
  const onSurface = Math.abs(offset - radius) <= radius * 0.025;
  const crossing = onSurface && charge !== 0;
  const enclosed = offset < radius ? charge : 0;
  const scale = charge * NANOCOULOMB / (4 * Math.PI * VACUUM_PERMITTIVITY);
  const surfaceScale = SURFACE_SCALES[shape];
  const patches = crossing ? [] : sphereTiles.map(tile => scale === 0 ? 0 : scale * signedSolidAngle(tile, radius, offset, surfaceScale));
  let outward = 0;
  let inward = 0;
  for (const flux of patches) {
    outward += Math.max(flux, 0);
    inward += Math.min(flux, 0);
  }
  return { crossing, enclosed, patches, outward, inward, total: outward + inward,
    expected: enclosed * NANOCOULOMB / VACUUM_PERMITTIVITY };
}

export default {
  id: 'gauss-law',
  title: '高斯定理',
  summary: '移动点电荷，在球面与椭球面之间切换。比较闭合面各处的通量与净通量。',
  task: '点选曲面上的面元，比较电场与外法线的夹角。沿刻度轴拖动点电荷到面外，依次选「近端面元」与「远端面元」，核对局部通量的符号和整个面的净通量。',
  model: '模型采用真空中的单个点电荷。球面和椭球面都用三角小面近似，按从点电荷看出的有向立体角计算每片通量。两种闭合面沿电荷移动轴的半轴相同。连续着色按理想曲面的法向电场计算，以电荷居中时同一点的法向场强为参照。接近曲面时暂停通量读数。探针的 n 是所选三角面片的外法线，E 取面片重心的电场。面元通量按有向立体角积分，箭头长度仅用于辨认方向。',
  legend: [
    { color: '#ffba77', label: '向外通量' },
    { color: '#78bbfc', label: '向内通量' },
    { color: '#8299b2', label: '微弱或未定义' },
  ],
  camera: { position: [5.8, 3.5, 9.4], target: [0.85, 0, 0], framingAspect: 0.92 },
  controls: [
    { key: 'face', label: '所选面元编号（从零起）', hidden: true, value: nearFace, min: 0, max: sphereTiles.length - 1, step: 1 },
    { key: 'shape', label: '高斯面形状', value: 'sphere', options: [
      { value: 'sphere', label: '球面' },
      { value: 'ellipsoid', label: '椭球面' },
    ] },
    { key: 'offset', label: '电荷距中心', value: 0.65, min: 0, max: 4.5, step: 0.05, unit: 'm' },
    { key: 'radius', label: '沿移动轴的半轴', value: 2, min: 1.2, max: 2.8, step: 0.05, unit: 'm' },
    { key: 'charge', label: '点电荷量', value: 4, min: -6, max: 6, step: 0.5, unit: 'nC' },
  ],
  mount({ THREE, scene }) {
    const positions = new Float32Array(sphereTiles.length * 9);
    sphereTiles.forEach((tile, index) => positions.set(tile.flat(), index * 9));
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    // The smooth colour map samples the local normal field on the analytical
    // ellipsoid. The selected facet below keeps its exact integrated flux.
    const surfaceInk = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.FrontSide, toneMapped: false,
      uniforms: {
        axes: {value: new THREE.Vector3(1,1,1)}, chargeX: {value: 0}, signQ: {value: 1},
        inward: {value: new THREE.Color(0x54b1ff)}, outward: {value: new THREE.Color(0xffb475)},
        neutral: {value: new THREE.Color(0x496477)},
      },
      vertexShader: `varying vec3 unitPoint;
        void main() { unitPoint = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `varying vec3 unitPoint;
        uniform vec3 axes, inward, outward, neutral;
        uniform float chargeX, signQ;
        void main() {
          vec3 p = normalize(unitPoint) * axes;
          vec3 normal = normalize(p / (axes * axes));
          vec3 delta = p - vec3(chargeX,0.,0.);
          float centre = dot(normal,p) / pow(length(p),3.);
          float relative = signQ * dot(normal,delta) / max(1.e-8, pow(length(delta),3.) * centre);
          float strength = 1. - exp(-1.5 * sqrt(abs(relative)));
          vec3 tint = mix(neutral, relative < 0. ? inward : outward, strength);
          float rim = pow(1. - abs(dot(normal,normalize(cameraPosition-p))), 2.);
          gl_FragColor = vec4(mix(tint,vec3(.67,.84,.96), rim*.30),.42 + rim*.27);
          #include <colorspace_fragment>
        }`,
    });
    const surface = new THREE.Mesh(geometry,surfaceInk);
    surface.renderOrder = 2;
    const gridPoints = [];
    function gridCurve(sample) {
      let previous = sample(0);
      for (let n = 1; n <= 120; n++) {
        const next = sample(n / 120);
        gridPoints.push(...previous, ...next);
        previous = next;
      }
    }
    const onSphere = (theta, phi) => [Math.sin(theta) * Math.cos(phi), Math.cos(theta), Math.sin(theta) * Math.sin(phi)];
    for (let i = 1; i < 10; i++) gridCurve(t => onSphere(i * Math.PI / 10, t * 2 * Math.PI));
    for (let i = 0; i < 20; i++) gridCurve(t => onSphere(t * Math.PI, i * Math.PI / 10));
    const gridGeometry = new THREE.BufferGeometry();
    gridGeometry.setAttribute('position', new THREE.Float32BufferAttribute(gridPoints, 3));
    const grid = new THREE.LineSegments(gridGeometry,
      new THREE.LineBasicMaterial({ color: 0xaad4dc, transparent: true, opacity: 0.24, depthWrite: false }));
    grid.renderOrder = 3;
    const closedSurface = new THREE.Group();
    closedSurface.add(surface, grid);
    const sectionRing = new THREE.TorusGeometry(1, 0.005, 6, 128);
    const ringMaterial = new THREE.MeshBasicMaterial({ color: 0xc6e7fb, transparent: true, opacity: 0.49, depthWrite: false });
    for (let i = 0; i < 3; i++) {
      const ring = new THREE.Mesh(sectionRing, ringMaterial);
      if (i === 1) ring.rotation.x = Math.PI / 2;
      if (i === 2) ring.rotation.y = Math.PI / 2;
      ring.renderOrder = 4;
      closedSurface.add(ring);
    }
    scene.add(closedSurface);

    const axis = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-3.1, 0, 0), new THREE.Vector3(4.75, 0, 0)]),
      new THREE.LineDashedMaterial({ color: 0x92b7d9, transparent: true, opacity: 0.65, dashSize: 0.085, gapSize: 0.058 }),
    );
    axis.computeLineDistances();
    scene.add(axis);
    const center = new THREE.Mesh(new THREE.SphereGeometry(0.054, 16, 12), new THREE.MeshBasicMaterial({ color: 0xb4cce5 }));
    const sweepGeometry = new THREE.BufferGeometry();
    const sweepCoordinates = [];
    for (let tick = -6; tick <= 9; tick++) {
      const height = tick % 2 === 0 ? 0.063 : 0.035;
      sweepCoordinates.push(tick / 2, -height, 0, tick / 2, height, 0);
    }
    sweepGeometry.setAttribute('position', new THREE.Float32BufferAttribute(sweepCoordinates, 3));
    const sweep = new THREE.LineSegments(sweepGeometry, new THREE.LineBasicMaterial({
      color: 0x92b7d9, transparent: true, opacity: 0.5,
    }));
    scene.add(center, sweep);

    const chargeMarker = new THREE.Mesh(new THREE.SphereGeometry(0.19, 32, 22),
      new THREE.MeshStandardMaterial({ color: 0xffba77, emissive: 0xffba77, emissiveIntensity: 0.35, roughness: 0.29 }));
    const chargeHalo = new THREE.Mesh(new THREE.SphereGeometry(0.24, 26, 18),
      new THREE.MeshBasicMaterial({ color: 0xffba77, transparent: true, opacity: 0.19, depthWrite: false }));
    chargeMarker.add(chargeHalo);
    scene.add(chargeMarker);
    const chargeLabel = createLabel(THREE, '点电荷 q', { height: 0.34 });
    const surfaceLabel = createLabel(THREE, '高斯面', { color: '#cde7ff', height: 0.35 });
    chargeLabel.renderOrder = surfaceLabel.renderOrder = 8;
    scene.add(chargeLabel, surfaceLabel);
    const directions = [];
    const arrows = [];
    const arrowDirection = new THREE.Vector3();
    const shaftGeometry = new THREE.CylinderGeometry(0.019, 0.019, 0.45, 8);
    const shaftMaterial = new THREE.MeshBasicMaterial({ color: 0xacdef8 });
    for (let index = 0; index < 15; index++) {
      const y = 1 - 2 * (index + 0.5) / 15;
      const angle = Math.PI * (3 - Math.sqrt(5)) * index;
      const range = Math.sqrt(1 - y * y);
      const direction = new THREE.Vector3(range * Math.cos(angle), y, range * Math.sin(angle));
      directions.push(direction);
      const arrow = new THREE.ArrowHelper(direction, new THREE.Vector3(), 0.6, 0xc4ecfb, 0.16, 0.105);
      const shaft = new THREE.Mesh(shaftGeometry, shaftMaterial);
      shaft.position.y = 0.224;
      arrow.line.visible = false;
      arrow.add(shaft);
      arrows.push(arrow);
      scene.add(arrow);
    }
    const neutral = new THREE.Color(0x4f6988);
    const positive = new THREE.Color(0xffaf74);
    const negative = new THREE.Color(0x6bb5ff);
    const number = x => (Math.abs(x) < 0.005 ? 0 : x).toFixed(2);
    const fluxText = x => number(x) + ' N·m²/C';
    const selection = new THREE.BufferGeometry();
    const corners = new THREE.Float32BufferAttribute(new Float32Array(9), 3);
    selection.setAttribute('position', corners);
    const patch = new THREE.Mesh(selection, new THREE.MeshBasicMaterial({
      color: 0xf7e6a7, transparent: true, opacity: .75, side: THREE.DoubleSide, depthTest: false, toneMapped: false,
    }));
    const outline = new THREE.LineLoop(selection, new THREE.LineBasicMaterial({color: 0xfff1b0, depthTest: false}));
    patch.frustumCulled = outline.frustumCulled = false;
    patch.renderOrder = 6; outline.renderOrder = 7;
    const normal = new THREE.Vector3(), field = new THREE.Vector3(), centre = new THREE.Vector3();
    const vertices = [0, 1, 2].map(() => new THREE.Vector3());
    function probeArrow(name, color, length) {
      const arrow = new THREE.ArrowHelper(new THREE.Vector3(0,1,0), new THREE.Vector3(), length, color, .13, .10);
      const label = createLabel(THREE, name, {color, height:.26});
      label.renderOrder = 11;
      arrow.traverse(child => { if (child.isLine || child.isMesh) child.renderOrder = 9; });
      scene.add(arrow,label);
      return { arrow,label,length };
    }
    const nArrow = probeArrow('n', '#8ff4cc', .51);
    const eArrow = probeArrow('E', '#ffe0a1', .91);
    scene.add(patch, outline);
    let meter;
    function measureFace(values, result, scales) {
      const face = values.face ?? nearFace;
      const tile = sphereTiles[face];
      for (let i = 0; i < 3; i++) {
        vertices[i].fromArray(tile[i]).multiply(scales);
        corners.setXYZ(i, vertices[i].x, vertices[i].y, vertices[i].z);
      }
      corners.needsUpdate = true;
      centre.copy(vertices[0]).add(vertices[1]).add(vertices[2]).multiplyScalar(1/3);
      normal.subVectors(vertices[1], vertices[0]).cross(vertices[2].clone().sub(vertices[0])).normalize();
      field.copy(centre); field.x -= values.offset;
      const fieldMagnitude = Math.abs(pointChargeField(field.length(), values.charge));
      field.multiplyScalar(Math.sign(values.charge)).normalize();
      for (const [instrument, vector] of [[nArrow,normal],[eArrow,field]]) {
        instrument.arrow.position.copy(centre);
        instrument.arrow.setDirection(vector.lengthSq() ? vector : normal);
        instrument.label.position.copy(centre).addScaledVector(vector, instrument.length + .09);
      }
      eArrow.arrow.visible = eArrow.label.visible = values.charge !== 0 && !result.crossing;
      const angle = eArrow.arrow.visible ? (normal.angleTo(field) * 180 / Math.PI).toFixed(1) + '°' : '—';
      const value = result.crossing ? '—' : fluxText(result.patches[face]);
      if (meter) {
        meter.reading.textContent = '面元通量 ' + value;
        meter.buttons[0].setAttribute('aria-pressed', String(face === nearFace));
        meter.buttons[1].setAttribute('aria-pressed', String(face === farFace));
      }
      return [{label:'所选面元通量',value}, {label:'电场与外法线夹角',value:angle},
        {label:'面元重心场强 |E|',value:result.crossing ? '—' : fieldMagnitude.toFixed(2)+' N/C'},
        {label:'重心到电荷距离',value:centre.distanceTo(new THREE.Vector3(values.offset,0,0)).toFixed(3)+' m'}];
    }
    return {
      connect(workspace) {
        const select = face => workspace.applyValues({face});
        meter = fieldInstrument(workspace.viewport, '面元通量探针', [
          ['近端面元', () => select(nearFace)], ['远端面元', () => select(farFace)],
        ]);
        workspace.instrument({
          name: '点电荷 q', hint: '沿刻度轴拖动，比较穿出高斯面前后的净通量', object: chargeMarker, key: 'offset',
          onStart({event}) {
            const offset = workspace.getValues().offset;
            const slide = slideOnX(THREE, workspace, chargeMarker.position, event);
            return drag => offset + slide(drag);
          },
          onDrag: drag => workspace.applyValues({offset: drag.start(drag)}),
          value() {
            const {offset, radius} = workspace.getValues();
            return offset.toFixed(2) + ' m · ' + (Math.abs(offset - radius) <= radius * .025 ? '接近曲面' : offset < radius ? '面内' : '面外');
          },
        });
        pickSurface(THREE, workspace, surface, hit => select(hit.faceIndex));
      },
      update(values) {
        const { charge, radius, offset, shape } = values;
        const result = gaussFlux(values);
        const [sx, sy, sz] = SURFACE_SCALES[shape];
        closedSurface.scale.set(radius * sx, radius * sy, radius * sz);
        chargeMarker.position.x = offset;
        chargeLabel.position.set(offset, 0.52, 0);
        surfaceLabel.position.set(0, radius * sy + 0.25, 0);
        const chargeColor = charge > 0 ? positive : charge < 0 ? negative : neutral;
        chargeMarker.material.color.copy(chargeColor);
        chargeMarker.material.emissive.copy(chargeColor);
        chargeHalo.material.color.copy(chargeColor);
        for (let index = 0; index < arrows.length; index++) {
          const arrow = arrows[index], direction = directions[index];
          arrow.visible = charge !== 0;
          arrow.position.copy(direction).multiplyScalar(charge < 0 ? 1.4 : 0.8);
          arrow.position.x += offset;
          arrow.setDirection(arrowDirection.copy(direction).multiplyScalar(Math.sign(charge) || 1));
        }
        surfaceInk.uniforms.axes.value.copy(closedSurface.scale);
        surfaceInk.uniforms.chargeX.value = offset;
        surfaceInk.uniforms.signQ.value = result.crossing ? 0 : Math.sign(charge);
        const location = result.crossing ? '接近闭合面' : offset < radius ? '面内' : offset > radius ? '面外' : '面上';
        const closure = result.total - result.expected;
        const closureText = result.expected === 0
          ? Math.abs(closure).toExponential(2) + ' N·m²/C（绝对残差）'
          : (100 * Math.abs(closure) / Math.abs(result.expected)).toFixed(3) + '%（相对残差）';
        return [
          { label: '点电荷位置', value: location },
          { label: '闭合面内电荷', value: result.crossing ? '—' : number(result.enclosed) + ' nC' },
          { label: '出通量', value: result.crossing ? '—' : fluxText(result.outward) },
          { label: '入通量', value: result.crossing ? '—' : fluxText(result.inward) },
          ...measureFace(values, result, closedSurface.scale),
          { label: '净通量', value: result.crossing ? '—' : fluxText(result.total) },
          { label: '高斯定理 q内/ε₀', value: result.crossing ? '—' : fluxText(result.expected) },
          { label: '三角面数值闭合误差', value: result.crossing ? '—' : closureText },
        ];
      },
    };
  },
};
