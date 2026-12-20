import { createLabel } from './lab-visuals.js';
import { createVacuumChamber } from './molecular-speed-chamber.js';

const TAU = 2 * Math.PI;
const firstX = -0.94;
const secondX = 0.99;
const sourceX = -2.52;
const screenX = 2.86;
const axisY = 0.13;
const axisZ = -0.22;
const beamY = 0.57;
const beamZ = 0.47;
// Enlarge the 2° lag in the slow-motion view, preserving slit-width/lag.
const lag = 0.74;
const slitWidth = 0.08 * lag;
const beamAngle = Math.atan2(beamY - axisY, axisZ - beamZ);

export function createSpeedSelector(THREE, scene) {
  function metal(color, roughness = 0.37) {
    return new THREE.MeshStandardMaterial({ color, metalness: 0.83, roughness });
  }
  function light(color) {
    return new THREE.MeshBasicMaterial({ color, toneMapped: false });
  }
  const base = metal(0x555f64, 0.52);
  const slate = metal(0x52595a, 0.45);
  const aluminum = metal(0xc3c5c0, 0.25);
  const titanium = metal(0x96938a, 0.41);
  const ceramic = new THREE.MeshStandardMaterial({ color: 0xe5d6b9, roughness: 0.72 });
  const blackened = metal(0x303334, 0.53);
  const copper = metal(0xa7694b, 0.37);
  const brass = metal(0xcaa772, 0.32);
  const scale = metal(0x535456, 0.7);
  const mint = light(0x63f8c8);
  const amber = light(0xffb06d);
  const coal = new THREE.MeshStandardMaterial({
    color: 0x9e6756, emissive: 0x852812, emissiveIntensity: 0.45, metalness: 0.58, roughness: 0.53,
  });

  function add(parent, geometry, material, x, y, z) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  }
  function block(x, y, z, width, height, depth, material) {
    return add(scene, new THREE.BoxGeometry(width, height, depth), material, x, y, z);
  }
  function shaft(x, y, z, length, radius, material) {
    const shaft = add(scene, new THREE.CylinderGeometry(radius, radius, length, 56),
      material, x, y, z);
    shaft.rotation.z = Math.PI / 2;
    return shaft;
  }
  function ring(x, y, z, radius, thickness, material) {
    const rim = add(scene, new THREE.TorusGeometry(radius, thickness, 8, 64),
      material, x, y, z);
    rim.rotation.y = Math.PI / 2;
    return rim;
  }
  // Cross-sections are specified from tail to nose, in axial position and radius.
  function turned(x, y, z, profile, material) {
    const points = profile.map(([station, r]) => new THREE.Vector2(r, station));
    const mesh = add(scene, new THREE.LatheGeometry(points, 64), material, x, y, z);
    mesh.rotation.z = -Math.PI / 2;
    return mesh;
  }
  function cable(points, radius, material) {
    const path = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)));
    const length = path.getLength();
    return add(scene, new THREE.TubeGeometry(path, Math.max(20, Math.ceil(length * 16)),
      radius, 7, false), material, 0, 0, 0);
  }
  const boltHead = new THREE.CylinderGeometry(0.046, 0.046, 0.030, 12);
  const socket = new THREE.CylinderGeometry(0.020, 0.020, 0.002, 6);
  const screws = new Map();
  function screw(parent, x, y, z, direction = 0) {
    if (!screws.has(parent)) screws.set(parent, []);
    screws.get(parent).push([x, y, z, direction]);
  }
  function fitScrews() {
    const matrix = new THREE.Object3D();
    for (const [parent, locations] of screws) {
      for (const [geo, mat, offset] of [[boltHead, aluminum, 0.013], [socket, blackened, 0.029]]) {
        const heads = new THREE.InstancedMesh(geo, mat, locations.length);
        locations.forEach(([x, y, z, dir], index) => {
          matrix.position.set(x, y + offset * Math.cos(dir), z + offset * Math.sin(dir));
          matrix.rotation.x = dir;
          matrix.updateMatrix();
          heads.setMatrixAt(index, matrix.matrix);
        });
        parent.add(heads);
      }
    }
  }
  function foot(x, z, topY, width, depth) {
    block(x, -1.265, z, width + 0.22, 0.10, depth + 0.32, slate);
    block(x, (topY - 1.215) / 2, z, width, topY + 1.215, depth, titanium);
    for (const sign of [-1, 1]) screw(scene, x, -1.215, z + sign * (depth / 2 + 0.086));
  }
  const labels = new THREE.Group();
  scene.add(labels);
  function tag(caption, x, y, z, color) {
    labels.add(createLabel(THREE, caption, { height: 0.31, position: [x, y, z], color }));
  }

  const chamber = createVacuumChamber(THREE, scene);

  // The instrument plate rests inside the chamber floor.
  block(-0.08, -1.45, 0.06, 7.37, 0.27, 2.41, base);
  for (const z of [-0.92, 0.98]) {
    block(-0.08, -1.295, z, 7.17, 0.043, 0.086, titanium);
    for (const x of [-3.48, 3.28]) screw(scene, x, -1.271, z);
  }
  block((firstX + secondX) / 2, -1.306, 0.72, secondX - firstX, 0.02, 0.018, scale);
  for (let i = 0; i <= 20; i++) {
    const depth = i % 5 === 0 ? 0.14 : 0.07;
    block(firstX + (secondX - firstX) * i / 20, -1.305, 0.72 + depth / 2,
      0.012, 0.021, depth, scale);
  }

  // Alumina heater former, wound resistance wire, clamped copper radiation
  // shield, and a turned nozzle whose bore runs back inside the crucible.
  const furnaceX = -3.13;
  for (const x of [-3.42, -2.86]) {
    foot(x, beamZ, beamY - 0.36, 0.15, 0.33);
    block(x, beamY - 0.365, beamZ, 0.20, 0.12, 0.53, ceramic);
  }
  const furnace = turned(furnaceX, beamY, beamZ, [
    [-0.47, 0], [-0.47, 0.32], [-0.443, 0.358], [-0.41, 0.358],
    [-0.41, 0.326], [0.33, 0.326], [0.33, 0.37], [0.386, 0.37],
    [0.40, 0.33], [0.40, 0.27],
  ], ceramic);
  const turns = 8;
  const coil = [];
  for (let i = 0; i <= turns * 32; i++) {
    const t = i / (turns * 32);
    const angle = TAU * turns * t;
    coil.push([furnaceX - 0.39 + t * 0.70, beamY + 0.344 * Math.sin(angle),
      beamZ + 0.344 * Math.cos(angle)]);
  }
  const heater = cable(coil, 0.023, coal);
  // A half-shell behind the winding leaves the heater visible from the front.
  const shield = new THREE.CylinderGeometry(0.448, 0.448, 0.91, 64, 1, true, 1.30, 3.4);
  const shieldMesh = add(scene, shield, copper, furnaceX - 0.027, beamY, beamZ);
  shieldMesh.rotation.z = -Math.PI / 2;
  shieldMesh.material.side = THREE.DoubleSide;
  for (const x of [furnaceX - 0.455, furnaceX + 0.395]) {
    turned(x, beamY, beamZ, [
      [-0.028, 0.355], [-0.028, 0.438], [-0.02, 0.459], [0.015, 0.459],
      [0.026, 0.443], [0.026, 0.355],
    ], titanium);
  }
  turned(furnaceX, beamY, beamZ, [
    [0.34, 0.255], [0.35, 0.313], [0.413, 0.313], [0.426, 0.28],
    [0.479, 0.231], [0.519, 0.142], [0.59, 0.140], [0.610, 0.126],
    [0.610, 0.066], [0.598, 0.061], [0.37, 0.061], [0.31, 0.108],
  ], brass);
  shaft(furnaceX + 0.306, beamY, beamZ, 0.01, 0.108, blackened);
  tag('A  铊蒸气炉', -3.12, 1.38, beamZ, '#ffe0ae');

  // Separate ceramic-insulated terminals through the rear wall. Short leads
  // join the actual ends of the heater winding to their two feedthrough pins.
  const flangeX = -3.16, feedY = -0.31;
  function alongZ(x, y, z, radius, length, material) {
    const pin = add(scene, new THREE.CylinderGeometry(radius, radius, length, 32),
      material, x, y, z);
    pin.rotation.x = Math.PI / 2;
    return pin;
  }
  alongZ(flangeX, feedY, -1.46, 0.255, 0.16, aluminum);
  for (let i = 0; i < 4; i++) {
    const a = Math.PI * (0.25 + 0.5 * i);
    screw(scene, flangeX + 0.194 * Math.cos(a), feedY + 0.194 * Math.sin(a), -1.38, Math.PI / 2);
  }
  for (const [i, sign] of [-1, 1].entries()) {
    const pinX = flangeX + sign * 0.105;
    alongZ(pinX, feedY, -1.46, 0.077, 0.29, ceramic);
    alongZ(pinX, feedY, -1.47, 0.038, 0.49, brass);
    const from = coil[i === 0 ? 0 : coil.length - 1];
    cable([from, [from[0], 0.19, beamZ + 0.34], [from[0], -0.32, beamZ + 0.30],
      [pinX, -0.58, -0.2], [pinX, -0.52, -0.91], [pinX, feedY, -1.24]], 0.021, copper);
  }

  // Slit S: bevelled steel jaws on a cross slide with opposing fine adjusters.
  const collimatorX = -1.95;
  foot(collimatorX, beamZ, beamY - 0.25, 0.13, 0.19);
  block(collimatorX, beamY - 0.276, beamZ, 0.208, 0.091, 0.83, slate);
  for (const sign of [-1, 1]) {
    const jaw = new THREE.Shape();
    const lip = sign * 0.028;
    jaw.moveTo(lip, -0.227);
    jaw.lineTo(sign * 0.255, -0.227);
    jaw.lineTo(sign * 0.255, 0.245);
    jaw.lineTo(sign * 0.066, 0.245);
    jaw.lineTo(lip, 0.21);
    jaw.closePath();
    const blade = add(scene, new THREE.ExtrudeGeometry(jaw, {
      depth: 0.065, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004,
      bevelSegments: 1, curveSegments: 1,
    }), blackened, collimatorX - 0.033, beamY, beamZ);
    blade.rotation.y = Math.PI / 2;
    block(collimatorX, beamY - 0.04, beamZ + sign * 0.363, 0.18, 0.39, 0.085, titanium);
    alongZ(collimatorX, beamY - 0.05, beamZ + sign * 0.34, 0.031, 0.24, aluminum);
    alongZ(collimatorX, beamY - 0.05, beamZ + sign * 0.48, 0.065, 0.084, brass);
  }
  tag('S  准直狭缝', collimatorX, 1.05, beamZ + 0.31, '#e8e7d9');

  // Ground steel shaft, two cast bearing pedestals, and the external drive
  // coupled coaxially through the clamped rotary vacuum feedthrough.
  shaft(1.11, axisY, axisZ, 5.42, 0.071, aluminum);
  for (const x of [-1.44, 1.49]) {
    foot(x, axisZ, axisY - 0.18, 0.236, 0.35);
    block(x, axisY - 0.19, axisZ, 0.30, 0.15, 0.56, slate);
    shaft(x, axisY, axisZ, 0.248, 0.225, slate);
    for (const sign of [-1, 1]) {
      const faceX = x + sign * 0.133;
      ring(faceX, axisY, axisZ, 0.147, 0.022, aluminum);
      ring(faceX, axisY, axisZ, 0.11, 0.015, blackened);
      screw(scene, x, axisY - 0.115, axisZ + sign * 0.223);
    }
  }
  turned(3.78, axisY, axisZ, [
    [-0.14, 0.072], [-0.14, 0.135], [-0.101, 0.15], [-0.069, 0.15],
    [-0.069, 0.255], [0.055, 0.255], [0.079, 0.225], [0.08, 0.151],
    [0.182, 0.151], [0.192, 0.13],
  ], aluminum);
  const motorMount = new THREE.Group();
  motorMount.position.set(3.835, axisY, axisZ);
  motorMount.rotation.z = -Math.PI / 2;
  scene.add(motorMount);
  for (let i = 0; i < 6; i++) {
    const angle = TAU * i / 6;
    screw(motorMount, 0.205 * Math.cos(angle), 0, 0.205 * Math.sin(angle));
  }
  const motor = shaft(4.216, axisY, axisZ, 0.51, 0.243, slate);
  for (let i = 0; i < 6; i++) {
    shaft(4.01 + i * 0.073, axisY, axisZ, 0.033, 0.276, titanium);
  }
  turned(4.477, axisY, axisZ, [[-0.021, 0.24], [0.01, 0.24], [0.042, 0.208],
    [0.043, 0.08], [0.055, 0.075], [0.055, 0]], slate);
  const diskRadius = 1.025;
  // Map the machined finish in disk coordinates, so the lathe rings remain
  // concentric as the observer moves and the plates rotate.
  function machinedFace() {
    const size = 384;
    const tones = new Uint8Array(size * size * 4);
    const rough = new Uint8Array(tones.length);
    let seed = 123124343;
    for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) {
      const u = (i + 0.5) / size - 0.5, v = (j + 0.5) / size - 0.5;
      const r = Math.hypot(u, v);
      const a = Math.atan2(v, u);
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const grain = seed / 4294967296 - 0.5;
      const ring = Math.sin(r * 1450 + 0.35 * Math.sin(r * 385) + 0.16 * Math.sin(3 * a));
      const pass = Math.sin(208 * r + 1.1 * Math.sin(72 * r));
      const fine = 210 + 8 * ring + 7 * pass + 5 * grain;
      const offset = (j * size + i) * 4;
      tones.set([fine, fine, fine, 255], offset);
      const finish = 169 + 25 * ring + 24 * pass + 8 * grain;
      rough.set([finish, finish, finish, 255], offset);
    }
    function texture(bytes) {
      const map = new THREE.DataTexture(bytes, size, size);
      map.magFilter = THREE.LinearFilter;
      map.minFilter = THREE.LinearMipmapLinearFilter;
      map.generateMipmaps = true;
      map.needsUpdate = true;
      return map;
    }
    const albedo = texture(tones);
    albedo.colorSpace = THREE.SRGBColorSpace;
    return new THREE.MeshStandardMaterial({ color: 0xeeeae2, metalness: 0.65,
      roughness: 0.60, roughnessMap: texture(rough), map: albedo });
  }
  function rotor(x, name, faceMaterial) {
    const carrier = new THREE.Group();
    carrier.position.set(x, axisY, axisZ);
    scene.add(carrier);
    const face = new THREE.Group();
    face.rotation.y = Math.PI / 2;
    carrier.add(face);
    const inner = 0.22;
    const start = slitWidth / 2;
    const end = TAU - start;
    const plate = new THREE.Shape();
    plate.absarc(0, 0, diskRadius, start, end, false);
    plate.lineTo(inner * Math.cos(end), inner * Math.sin(end));
    plate.absarc(0, 0, inner, end, start, true);
    plate.closePath();
    const geometry = new THREE.ExtrudeGeometry(plate, {
      depth: 0.025, bevelEnabled: false, curveSegments: 80,
    });
    const coords = geometry.getAttribute('position');
    const uv = geometry.getAttribute('uv');
    for (let i = 0; i < coords.count; i++) {
      uv.setXY(i, 0.5 + coords.getX(i) / (2.03 * diskRadius),
        0.5 + coords.getY(i) / (2.03 * diskRadius));
    }
    add(face, geometry, [faceMaterial, aluminum], 0, 0, -0.0125);
    // Split clamp flanges sandwich each disk and turn with it.
    for (const side of [-1, 1]) {
      const flange = add(face, new THREE.CylinderGeometry(0.30, 0.30, 0.049, 56),
        titanium, 0, 0, side * 0.037);
      flange.rotation.x = Math.PI / 2;
      const collar = add(face, new THREE.CylinderGeometry(0.138, 0.138, 0.113, 40),
        aluminum, 0, 0, side * 0.068);
      collar.rotation.x = Math.PI / 2;
      for (let i = 0; i < 5; i++) {
        const a = 0.38 + i * TAU / 5;
        screw(face, 0.225 * Math.cos(a), 0.225 * Math.sin(a), side * 0.0615,
          side * Math.PI / 2);
      }
      const z = side * 0.015;
      for (const edge of [start, end]) {
        const lip = add(face, new THREE.BoxGeometry(diskRadius - inner, 0.013, 0.01),
          brass, (diskRadius + inner) * Math.cos(edge) / 2,
          (diskRadius + inner) * Math.sin(edge) / 2, z);
        lip.rotation.z = edge;
      }
      const rim = add(face, new THREE.TorusGeometry(diskRadius - 0.012, 0.011,
        6, 92, end - start), aluminum, 0, 0, z);
      rim.rotation.z = start;

      // Fine graduations around the rim also make its rotation visible.
      const ticks = [];
      for (let i = 1; i < 36; i++) {
        const a = TAU * i / 36;
        const r = i % 3 === 0 ? 0.925 : 0.959;
        ticks.push(r * Math.cos(a), r * Math.sin(a), z,
          0.99 * Math.cos(a), 0.99 * Math.sin(a), z);
      }
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.Float32BufferAttribute(ticks, 3));
      face.add(new THREE.LineSegments(geometry, new THREE.LineBasicMaterial({ color: 0xb8c8d1 })));
    }
    tag(name, x, 1.52, 0.01, '#d1e9fb');
    return carrier;
  }
  const brushedSteel = machinedFace();
  const first = rotor(firstX, 'B  入射盘', brushedSteel);
  const second = rotor(secondX, 'C  选速盘', brushedSteel);

  // Removable glass collector in a slotted clamp. The incident face carries
  // the metallic deposit; the spot is also visible through the back of the glass.
  foot(screenX, beamZ, beamY - 0.53, 0.20, 0.22);
  const slideHeight = 1.05, slideWidth = 0.91;
  const film = new THREE.MeshPhysicalMaterial({ color: 0xd2e1d4, transparent: true,
    opacity: 0.49, metalness: 0.13, roughness: 0.23, clearcoat: 1, depthWrite: false });
  const collector = block(screenX, beamY, beamZ, 0.035, slideHeight, slideWidth, film);
  // Four etched registration marks frame the active deposition area.
  const targetMarks = [];
  for (const sY of [-1, 1]) for (const sZ of [-1, 1]) {
    const y = beamY + sY * 0.26, z = beamZ + sZ * 0.19;
    targetMarks.push(screenX - 0.019, y, z, screenX - 0.019, y - sY * 0.06, z,
      screenX - 0.019, y, z, screenX - 0.019, y, z - sZ * 0.06);
  }
  const etching = new THREE.BufferGeometry();
  etching.setAttribute('position', new THREE.Float32BufferAttribute(targetMarks, 3));
  scene.add(new THREE.LineSegments(etching, new THREE.LineBasicMaterial({ color: 0x65716d })));
  for (const sign of [-1, 1]) {
    block(screenX, beamY, beamZ + sign * (slideWidth / 2 + 0.008),
      0.054, slideHeight, 0.027, metal(0x8ca69c));
    block(screenX, beamY + sign * (slideHeight / 2 - 0.007), beamZ,
      0.054, 0.027, slideWidth, aluminum);
    for (const end of [-1, 1]) {
      block(screenX, beamY + end * 0.44, beamZ + sign * 0.47, 0.12, 0.155, 0.135, brass);
    }
  }
  block(screenX, beamY - 0.54, beamZ, 0.22, 0.124, 1.05, slate);
  for (const sign of [-1, 1]) {
    block(screenX, beamY - 0.11, beamZ + sign * 0.505, 0.093, 0.83, 0.052, titanium);
    screw(scene, screenX, beamY - 0.478, beamZ + sign * 0.35);
  }
  // One reproducible granular density mask gives the Tl coating a feathered edge.
  const maskSize = 128;
  const mask = new Uint8Array(maskSize * maskSize * 4);
  let seed = 347182;
  for (let y = 0; y < maskSize; y++) for (let x = 0; x < maskSize; x++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const grain = seed / 4294967296;
    const u = (x + 0.5 - maskSize / 2) * 2 / maskSize;
    const v = (y + 0.5 - maskSize / 2) * 2 / maskSize;
    const r = Math.hypot(u * 1.4, v);
    const value = 255 * Math.exp(-4.7 * r * r) * (0.52 + 0.48 * grain);
    mask.set([value, value, value, 255], (y * maskSize + x) * 4);
  }
  const alphaMap = new THREE.DataTexture(mask, maskSize, maskSize);
  alphaMap.magFilter = alphaMap.minFilter = THREE.LinearFilter;
  alphaMap.needsUpdate = true;
  const coating = new THREE.MeshStandardMaterial({ color: 0x6f706a, metalness: 0.74,
    roughness: 0.46, transparent: true, alphaMap, opacity: 0, side: THREE.DoubleSide, depthWrite: false });
  const patch = add(scene, new THREE.PlaneGeometry(0.52, 0.62), coating,
    screenX - 0.019, beamY, beamZ);
  patch.rotation.y = Math.PI / 2;
  tag('D  接收片', screenX, 1.43, beamZ, '#c7efdb');
  function setDeposit(count) {
    coating.opacity = 0.93 * (1 - Math.exp(-Math.max(0, count) / 230));
    patch.visible = coating.opacity > 0.001;
  }

  function tracer(radius, material) {
    return add(scene, new THREE.SphereGeometry(radius, 12, 8), material, 0, beamY, beamZ);
  }
  const samples = [
    { ratio: 0.60, dot: tracer(0.041, amber) },
    { ratio: 1, dot: tracer(0.046, mint) },
    { ratio: 1.65, dot: tracer(0.041, amber) },
  ];
  const incoming = Array.from({ length: 12 }, () => tracer(0.021, amber));
  const impactMaterial = new THREE.MeshBasicMaterial({
    color: 0x6cfbc6, transparent: true, opacity: 0, toneMapped: false,
  });
  const impact = ring(screenX + 0.019, beamY, beamZ, 0.105, 0.018, impactMaterial);

  const gap = secondX - firstX;
  let phase = 0.26;
  let angularSpeed = 1.62;
  function frame(dt) {
    phase = (phase + angularSpeed * dt) % TAU;
    first.rotation.x = beamAngle + phase;
    second.rotation.x = first.rotation.x - lag;
    // At phase zero all three example particles pass the centre of slit B.
    // For the centre speed the disk advances exactly lag during flight to C.
    const nearest = phase > Math.PI ? phase - TAU : phase;
    for (const { ratio, dot } of samples) {
      const x = firstX + nearest * ratio * gap / lag;
      const stop = ratio === 1 ? screenX : secondX - 0.022;
      dot.visible = x >= sourceX && x <= stop;
      if (dot.visible) dot.position.x = x;
    }
    // Off-phase incident particles reach B between slit openings and stop there.
    incoming.forEach((dot, i) => {
      const arrival = (i + 0.5) * TAU / incoming.length;
      const timeToDisk = (arrival - phase + TAU) % TAU;
      const x = firstX - timeToDisk * gap / lag;
      dot.position.x = x;
      dot.visible = x >= sourceX && x <= firstX - 0.022;
    });
    const timeSinceHit = nearest - lag * (screenX - firstX) / gap;
    impact.visible = timeSinceHit >= 0 && timeSinceHit < 0.62;
    if (impact.visible) {
      impact.scale.setScalar(1 + 4 * timeSinceHit);
      impactMaterial.opacity = 1 - timeSinceHit / 0.62;
    }
  }
  function update({ rpm, temperature }) {
    // Compress the playback-speed range so extreme settings remain observable.
    angularSpeed = Math.max(0.55, Math.min(3.0, 1.62 * Math.sqrt(rpm / 450)));
    coal.emissiveIntensity = Math.min(1.8, Math.max(0.28, temperature / 900));
    frame(0);
  }
  frame(0);
  setDeposit(0);
  fitScrews();
  function setCutaway(show) {
    labels.visible = show;
    chamber.setCutaway(show);
  }
  setCutaway(true);
  return { update, frame, setCutaway, setDeposit,
    furnace: [furnace, heater, shieldMesh], motor, rotors: [first, second], collector,
  };
}
