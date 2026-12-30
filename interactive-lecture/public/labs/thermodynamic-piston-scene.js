import { createLabel } from './lab-visuals.js';
import { equipmentMaterial, surfaceGrain } from './lab-equipment-materials.js';
import { contactShadow, laboratoryTable, slab, workshopLighting } from './andrews-bench.js';

// A section through a closed gas charge with a movable piston. Distances in
// the bore are proportional to volume; molecule radii and speeds are illustrative.
const boreFloor = -1.16;
const fullStroke = 12 * 0.222;
const boreRadius = 0.89;
const fullTurn = Math.PI * 2;

function part(THREE, parent, geometry, material, x = 0, y = 0, z = 0) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}

function canvasMaterial(THREE, width, height, paint) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  paint(canvas.getContext('2d'), width, height);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return new THREE.MeshBasicMaterial({ map: texture, toneMapped: false });
}

function createDial(THREE, parent, metal, polished, dark, rubber, ivory) {
  const dial = new THREE.Group();
  parent.add(dial);
  dial.name = 'Gas pressure gauge';
  dial.position.set(1.20, 0.16, 0.14);
  dial.rotation.y = 0.26;
  const radius = 0.55;
  const casing = part(THREE, dial, new THREE.CylinderGeometry(radius, radius * 0.93, 0.19, 96), metal);
  casing.rotation.x = Math.PI / 2;
  part(THREE, dial, new THREE.TorusGeometry(radius - 0.010, 0.022, 12, 96), dark, 0, 0, 0.062);
  const bezel = part(THREE, dial, new THREE.TorusGeometry(radius - 0.024, 0.029, 14, 96), polished, 0, 0, 0.094);
  part(THREE, dial, new THREE.TorusGeometry(radius - 0.048, 0.010, 10, 96), rubber, 0, 0, 0.103);
  const face = part(THREE, dial, new THREE.CircleGeometry(radius - 0.041, 80), ivory, 0, 0, 0.100);
  const pivot = new THREE.Group();
  pivot.position.z = bezel.position.z + 0.015;
  pivot.name = 'Gas pressure pointer';
  dial.add(pivot);
  const needle = new THREE.Shape();
  needle.moveTo(-0.022, -0.08);
  needle.lineTo(0.022, -0.08);
  needle.lineTo(0.004, 0.388);
  needle.lineTo(-0.004, 0.388);
  needle.closePath();
  part(THREE, pivot, new THREE.ShapeGeometry(needle), new THREE.MeshBasicMaterial({ color: 0x9f2e21 }));
  part(THREE, dial, new THREE.SphereGeometry(0.033, 18, 12), polished, 0, 0, pivot.position.z + 0.006);
  let range = 0;
  function drawFace(maximum) {
    const next = canvasMaterial(THREE, 768, 768, (ctx, w) => {
      ctx.scale(w / 512, w / 512);
      const paper = ctx.createRadialGradient(172, 136, 46, 256, 256, 270);
      paper.addColorStop(0, '#fcf9ef');
      paper.addColorStop(1, '#dfded0');
      ctx.fillStyle = paper;
      ctx.fillRect(0, 0, 512, 512);
      ctx.translate(256, 256);
      ctx.strokeStyle = '#293843';
      ctx.fillStyle = '#25343e';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (let i = 0; i <= 40; i++) {
        const angle = -2.26 + i / 40 * 4.52;
        const major = i % 8 === 0;
        const dx = Math.sin(angle), dy = -Math.cos(angle);
        const inner = major ? 178 : i % 4 === 0 ? 189 : 199;
        ctx.lineWidth = major ? 6 : 3;
        ctx.beginPath();
        ctx.moveTo(dx * inner, dy * inner);
        ctx.lineTo(dx * 218, dy * 218);
        ctx.stroke();
        if (major) {
          ctx.font = '600 34px system-ui,sans-serif';
          ctx.fillText(String(maximum * i / 40), dx * 146, dy * 146);
        }
      }
      ctx.font = '600 43px system-ui,sans-serif';
      ctx.fillText('kPa', 0, 106);
      ctx.font = '600 18px system-ui,sans-serif';
      ctx.fillText('ABS', 0, 146);
    });
    if (range) {
      face.material.map.dispose();
      face.material.dispose();
    }
    face.material = next;
    range = maximum;
  }
  return pressure => {
    // A readable face in the usual course range; auto-range for larger states.
    let maximum = 250;
    while (maximum < pressure && maximum < 100000) maximum *= 2;
    if (range !== maximum) drawFace(maximum);
    pivot.rotation.z = 2.26 - 4.52 * Math.min(1, Math.max(0, pressure / maximum));
  };
}

function createTemperatureMeter(THREE, fixture, ivory, teal, polished, rubber) {
  const meter = new THREE.Group();
  meter.name = 'Gas temperature display';
  meter.position.set(1.12, -1.53, 0.58);
  meter.rotation.y = 0.19;
  fixture.add(meter);
  slab(THREE, meter, 1.10, 0.66, 0.046, 0.60, 0.043, 0.026, ivory);
  part(THREE, meter, new THREE.BoxGeometry(1.00, 0.44, 0.026), teal, 0, 0.318, 0.329);
  for (const x of [-0.36, 0.36]) {
    part(THREE, meter, new THREE.CylinderGeometry(0.079, 0.084, 0.056, 24), rubber, x, 0.026, 0.17);
    const screw = part(THREE, meter, new THREE.CylinderGeometry(0.018, 0.018, 0.014, 12),
      polished, x * 1.27, 0.466, 0.346);
    screw.rotation.x = Math.PI / 2;
  }
  const canvas = document.createElement('canvas');
  canvas.width = 520;
  canvas.height = 244;
  const ctx = canvas.getContext('2d');
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const glass = ctx.createLinearGradient(0, 0, 0, canvas.height);
  glass.addColorStop(0, '#293e43');
  glass.addColorStop(1, '#102427');
  part(THREE, meter, new THREE.PlaneGeometry(0.83, 0.353),
    new THREE.MeshBasicMaterial({ map: texture, toneMapped: false }), 0, 0.316, 0.345);
  let value;
  return temperature => {
    const formatted = temperature.toFixed(1);
    if (formatted === value) return;
    value = formatted;
    ctx.fillStyle = glass;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#a8c4c1';
    ctx.font = '600 41px system-ui,sans-serif';
    ctx.fillText('气体温度', 30, 65);
    ctx.fillStyle = '#ebf5ce';
    ctx.font = '600 108px monospace';
    ctx.fillText(value, 25, 192);
    ctx.font = '600 57px system-ui,sans-serif';
    ctx.fillText('K', 420, 188);
    texture.needsUpdate = true;
  };
}

function createMolecules(THREE, parent) {
  const count = 66;
  const surface = new THREE.MeshStandardMaterial({ color: 0x168778, roughness: 0.39, metalness: 0.13 });
  const particles = new THREE.InstancedMesh(new THREE.SphereGeometry(0.037, 12, 9), surface, count);
  particles.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  particles.frustumCulled = false;
  parent.add(particles);
  let seed = 348121;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return (seed + 0.5) / 4294967296;
  }
  function normal() {
    return Math.sqrt(-2 * Math.log(random())) * Math.cos(fullTurn * random());
  }
  const radius = boreRadius - 0.058;
  const centers = Array.from({ length: count }, () => {
    const angle = random() * fullTurn, distance = radius * Math.sqrt(random());
    return { x: Math.sin(angle) * distance, z: Math.cos(angle) * distance, h: random(),
      vx: normal() * 0.56, vy: normal() * 0.56, vz: normal() * 0.56 };
  });
  let previousHeight = 1;
  const transform = new THREE.Matrix4();
  const cold = new THREE.Color(0x316faa), warm = new THREE.Color(0xd86f34);
  const neutral = new THREE.Color(0x178479);
  return (height, temperature, dt) => {
    const clearHeight = height - 0.09;
    const elapsed = Math.max(0, Math.min(dt, 0.1)) * Math.sqrt(temperature / 300);
    const fraction = THREE.MathUtils.clamp((temperature - 300) / 350, -1, 1);
    surface.color.copy(neutral).lerp(fraction < 0 ? cold : warm, Math.abs(fraction));
    for (let i = 0; i < count; i++) {
      const p = centers[i];
      p.h = p.h / previousHeight * clearHeight + p.vy * elapsed;
      // Mirror the overshoot to keep molecules entirely below the piston.
      if (p.h < 0) { p.h = -p.h; p.vy = Math.abs(p.vy); }
      if (p.h > clearHeight) { p.h = 2 * clearHeight - p.h; p.vy = -Math.abs(p.vy); }
      p.x += p.vx * elapsed;
      p.z += p.vz * elapsed;
      const distance = Math.hypot(p.x, p.z);
      if (distance > radius) {
        const nx = p.x / distance, nz = p.z / distance;
        const vn = p.vx * nx + p.vz * nz;
        if (vn > 0) { p.vx -= 2 * vn * nx; p.vz -= 2 * vn * nz; }
        p.x = nx * (2 * radius - distance);
        p.z = nz * (2 * radius - distance);
      }
      particles.setMatrixAt(i, transform.makeTranslation(p.x, boreFloor + 0.045 + p.h, p.z));
    }
    particles.instanceMatrix.needsUpdate = true;
    previousHeight = clearHeight;
  };
}

function flowArrow(THREE, parent, height, radius, symbol) {
  const group = new THREE.Group();
  parent.add(group);
  const material = new THREE.MeshBasicMaterial({ color: 0xffb266, toneMapped: false });
  const headHeight = height * 0.29, shaft = height - headHeight;
  part(THREE, group, new THREE.CylinderGeometry(radius * 0.35, radius * 0.35, shaft, 16),
    material, 0, -headHeight / 2);
  part(THREE, group, new THREE.ConeGeometry(radius, headHeight, 24), material, 0, shaft / 2);
  const bead = part(THREE, group, new THREE.TorusGeometry(radius * 0.62, radius * 0.15, 8, 24),
    new THREE.MeshBasicMaterial({ color: 0xfff1d6, toneMapped: false }));
  bead.rotation.x = Math.PI / 2;
  const label = createLabel(THREE, symbol, { height: 0.225 });
  label.material.depthTest = false;
  label.renderOrder = 4;
  parent.add(label);
  return (rate, x, y, z, time, color) => {
    label.visible = group.visible = Math.abs(rate) > 0.00001;
    if (!group.visible) return;
    material.color.setHex(color);
    group.position.set(x, y, z);
    label.position.set(x + 0.207, y + 0.065, z + 0.010);
    group.rotation.z = rate < 0 ? Math.PI : 0;
    bead.position.y = -height / 2 + (time * 1.6 % 1) * shaft;
  };
}

export function createPistonScene({ THREE, scene, renderer, maxVolume = 12 }) {
  // Keep the same instrument and calibrate both the ruler and drag travel in litres.
  const heightPerLitre = fullStroke / maxVolume;
  const environment = workshopLighting(THREE, scene, renderer);
  const fixture = new THREE.Group();
  fixture.name = 'Thermodynamics teaching apparatus';
  scene.add(fixture);
  const body = new THREE.Group();
  body.position.x = -0.42;
  fixture.add(body);
  const finish = (color, roughness, metalness = 0.62) =>
    new THREE.MeshStandardMaterial({ color, roughness, metalness });
  const brushed = surfaceGrain(THREE, true);
  const powder = surfaceGrain(THREE, false);
  const steel = equipmentMaterial(THREE, 'brushedSteel', brushed);
  const polished = equipmentMaterial(THREE, 'polishedSteel', brushed);
  const dark = equipmentMaterial(THREE, 'darkMetal', brushed);
  const rubber = equipmentMaterial(THREE, 'rubber', powder);
  const copper = finish(0xbb7448, 0.38, 0.73);
  const teal = equipmentMaterial(THREE, 'enamel', powder);
  const ivory = equipmentMaterial(THREE, 'housing', powder);
  const brass = equipmentMaterial(THREE, 'brass', brushed);
  const cylinder = (parent, bottom, top, height, x, y, z, material, steps = 80) =>
    part(THREE, parent, new THREE.CylinderGeometry(top, bottom, height, steps), material, x, y, z);
  function ring(parent, radius, thickness, y, material, x = 0, z = 0) {
    const mesh = part(THREE, parent, new THREE.TorusGeometry(radius, thickness, 10, 96), material, x, y, z);
    mesh.rotation.x = Math.PI / 2;
    return mesh;
  }
  function tube(parent, points, radius, material) {
    const path = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)));
    return part(THREE, parent, new THREE.TubeGeometry(path, 44, radius, 10, false), material);
  }

  // A layered plinth bolts the cylinder and gauges to the same workshop table.
  slab(THREE, fixture, 3.84, 2.38, -1.87, -1.77, 0.16, 0.027, dark);
  const platform = slab(THREE, fixture, 3.89, 2.43, -1.80, -1.57, 0.16, 0.035, ivory);
  const deck = slab(THREE, fixture, 3.79, 2.34, -1.61, -1.53, 0.15, 0.021, steel);
  platform.castShadow = true;
  deck.receiveShadow = true;
  const plate = canvasMaterial(THREE, 680, 105, (ctx, w, h) => {
    ctx.fillStyle = '#26363b';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#edeee4';
    ctx.font = '600 42px system-ui,sans-serif';
    ctx.fillText('活塞式量热装置', 28, 69);
    ctx.fillStyle = '#adbfbe';
    ctx.textAlign = 'right';
    ctx.font = '600 32px system-ui,sans-serif';
    ctx.fillText('Q  ·  W', w - 24, 65);
  });
  part(THREE, fixture, new THREE.PlaneGeometry(1.48, 0.18), plate, -0.91, -1.70, 1.216);
  const tableY = -1.984;
  laboratoryTable(THREE, scene, tableY, equipmentMaterial(THREE, 'worktop', powder),
    equipmentMaterial(THREE, 'frame', powder), rubber, finish(0x8a908b, 0.94, 0.02),
    'Thermodynamics laboratory table');
  const shadow = contactShadow(THREE, tableY);
  shadow.scale.set(0.86, 0.87, 1);
  scene.add(shadow);
  for (const x of [-1.51, 1.51]) for (const z of [-0.87, 0.87]) {
    cylinder(fixture, 0.119, 0.133, 0.12, x, -1.924, z, rubber, 32);
    cylinder(fixture, 0.079, 0.079, 0.014, x, -1.522, z, dark, 36);
    cylinder(fixture, 0.063, 0.062, 0.031, x, -1.501, z, polished, 6);
  }
  cylinder(body, 1.04, 1.04, 0.08, 0, -1.49, 0, teal);
  cylinder(body, 0.84, 0.84, 0.31, 0, -1.40, 0, dark);
  const thermal = finish(0xcd7847, 0.39, 0.52);
  thermal.emissive.setHex(0xff6935);
  const heater = [-1.48, -1.38, -1.28].map(y => cylinder(body, 0.99, 0.99, 0.056, 0, y, 0, thermal));
  heater.push(cylinder(body, 0.97, 0.952, 0.09, 0, boreFloor - 0.045, 0, copper));
  const top = 1.65;
  const height = top - boreFloor;
  const cutAngle = 1.55, wrap = fullTurn - 1.68;
  const glass = new THREE.MeshPhysicalMaterial({ color: 0xa5dde1, transparent: true, opacity: 0.14,
    roughness: 0.18, metalness: 0.02, clearcoat: 0.65, side: THREE.DoubleSide, depthWrite: false });
  glass.forceSinglePass = true;
  const shell = part(THREE, body, new THREE.CylinderGeometry(0.94, 0.94, height, 128, 1, true, cutAngle, wrap),
    glass, 0, boreFloor + height / 2, 0);
  shell.renderOrder = 2;
  const glassEdge = finish(0xa2d6d5, 0.27, 0.18);
  for (const angle of [cutAngle, cutAngle + wrap]) {
    cylinder(body, 0.013, 0.013, height, 0.94 * Math.sin(angle), boreFloor + height / 2, 0.94 * Math.cos(angle), glassEdge, 12);
  }
  for (const y of [boreFloor + 0.045, top]) {
    ring(body, 0.958, 0.058, y, dark);
    ring(body, 0.976, 0.025, y + 0.047, polished);
    ring(body, 0.968, 0.020, y - 0.047, steel);
    ring(body, 0.936, 0.013, y + 0.057, rubber);
  }
  const jacket = new THREE.Group();
  body.add(jacket);
  const blanket = finish(0x738487, 0.93, 0.03);
  blanket.side = THREE.DoubleSide;
  const seam = finish(0x364d54, 0.76, 0.13);
  seam.side = THREE.DoubleSide;
  const jacketStart = 1.75, jacketArc = 3.77;
  function jacketBand(radius, lo, hi, material) {
    const wall = [new THREE.Vector2(radius - 0.035, lo), new THREE.Vector2(radius, lo),
      new THREE.Vector2(radius, hi), new THREE.Vector2(radius - 0.035, hi)];
    part(THREE, jacket, new THREE.LatheGeometry(wall, 96, jacketStart, jacketArc), material);
  }
  jacketBand(1.025, boreFloor - 0.025, top - 0.10, blanket);
  for (const y of [boreFloor + 0.12, 0.18, top - 0.26]) {
    jacketBand(1.033, y, y + 0.038, seam);
    jacketBand(0.989, y, y + 0.017, seam);
  }
  for (const angle of [jacketStart, jacketStart + jacketArc]) {
    const edge = part(THREE, jacket, new THREE.BoxGeometry(0.014, height - 0.076, 0.093),
      seam, 0.988 * Math.sin(angle), (top + boreFloor) / 2 - 0.062, 0.988 * Math.cos(angle));
    edge.rotation.y = angle;
  }
  // The padded base physically interrupts contact with the thermal block.
  cylinder(jacket, 1.026, 1.026, 0.112, 0, boreFloor - 0.048, 0, blanket);
  ring(jacket, 1.026, 0.014, boreFloor - 0.060, seam);
  for (const x of [-0.81, 0.81]) {
    const z = -0.57;
    cylinder(body, 0.047, 0.047, height + 0.14, x, boreFloor + height / 2, z, polished, 24);
    for (const y of [boreFloor + 0.03, top]) {
      cylinder(body, 0.101, 0.101, 0.040, x, y - 0.064, z, steel, 32);
      cylinder(body, 0.079, 0.079, 0.104, x, y, z, dark, 6);
      cylinder(body, 0.058, 0.056, 0.038, x, y + 0.064, z, brass, 6);
    }
  }

  const piston = new THREE.Group();
  piston.name = 'Travelling piston and volume grip';
  body.add(piston);
  cylinder(piston, 0.884, 0.905, 0.13, 0, 0.065, 0, steel);
  cylinder(piston, 0.886, 0.868, 0.070, 0, 0.165, 0, dark);
  cylinder(piston, 0.865, 0.834, 0.047, 0, 0.221, 0, steel);
  for (const y of [0.043, 0.130]) ring(piston, 0.889, 0.019, y, rubber);
  cylinder(piston, 0.15, 0.105, 0.13, 0, 0.304, 0, dark);
  cylinder(piston, 0.073, 0.073, 0.45, 0, 0.575, 0, polished);
  cylinder(piston, 0.220, 0.220, 0.043, 0, 0.792, 0, brass);
  cylinder(piston, 0.261, 0.252, 0.089, 0, 0.851, 0, rubber, 56);
  cylinder(piston, 0.233, 0.207, 0.031, 0, 0.911, 0, polished);
  for (let i = 0; i < 24; i++) {
    const theta = i * fullTurn / 24;
    cylinder(piston, 0.012, 0.012, 0.079, 0.254 * Math.cos(theta), 0.85, 0.254 * Math.sin(theta), dark, 8);
  }
  for (let i = 0; i < 6; i++) {
    const angle = i * fullTurn / 6;
    cylinder(piston, 0.044, 0.040, 0.019, Math.cos(angle) * 0.685, 0.253, Math.sin(angle) * 0.685, dark, 6);
  }
  // A jaw couples the piston rim to a fixed rear guide when volume is locked.
  const lock = new THREE.Group();
  lock.scale.x = -1;
  body.add(lock);
  cylinder(lock, 0.113, 0.113, 0.165, -0.81, 0.14, -0.57, dark, 24);
  const jaw = part(THREE, lock, new THREE.BoxGeometry(0.37, 0.105, 0.14), copper, -0.76, 0.14, -0.48);
  jaw.rotation.y = -0.58;
  const pin = cylinder(lock, 0.041, 0.041, 0.30, -1.021, 0.14, -0.57, steel, 24);
  pin.rotation.z = Math.PI / 2;
  const thumb = cylinder(lock, 0.107, 0.107, 0.086, -1.186, 0.14, -0.57, copper, 12);
  thumb.rotation.z = Math.PI / 2;

  // Ruler marks occupy the exact gas heights for the calibrated range. It remains fixed
  // while the effective lower piston face moves past it.
  const rulerWidth = 0.32, rulerHeight = height + 0.12;
  const scale = canvasMaterial(THREE, 154, 1120, (ctx, w, h) => {
    ctx.fillStyle = '#283d48';
    ctx.fillRect(0, 0, w, h);
    ctx.textBaseline = 'middle';
    ctx.font = '600 44px system-ui,sans-serif';
    ctx.fillStyle = '#e6f3e8';
    ctx.textAlign = 'left';
    ctx.font = '600 34px system-ui,sans-serif';
    ctx.fillText('L', 12, 21);
    ctx.font = '600 44px system-ui,sans-serif';
    for (let tick = 0; tick <= 24; tick++) {
      const y = h * (1 - (tick / 24 * fullStroke + 0.06) / rulerHeight);
      const major = tick % 8 === 0;
      ctx.fillRect(major ? 76 : 108, y - (major ? 3 : 2), major ? 65 : 33, major ? 6 : 4);
      if (major) ctx.fillText(String(tick / 24 * maxVolume), 9, y);
    }
  });
  const ruler = part(THREE, body, new THREE.BoxGeometry(rulerWidth, rulerHeight, 0.04),
    [dark,dark,dark,dark,scale,dark], -0.96, (top + boreFloor) / 2, 0.40);
  ruler.rotation.y = 0.33;
  // Rigid pressure tap from the sealed lower chamber to the supported dial.
  for (const [x, material] of [[0.52, dark], [0.60, brass]]) {
    const coupling = cylinder(fixture, 0.075, 0.075, 0.090, x, -1.126, -0.09, material, 6);
    coupling.rotation.z = Math.PI / 2;
  }
  tube(fixture, [[0.60,-1.126,-0.09],[0.79,-1.126,-0.09],[1.09,-1.12,-0.09],
    [1.20,-0.99,-0.09],[1.20,-0.60,-0.09],[1.20,-0.48,0.04],[1.20,-0.43,0.14]], 0.031, copper);
  cylinder(fixture, 0.144, 0.106, 0.063, 1.30, -1.499, -0.28, teal, 42);
  cylinder(fixture, 0.065, 0.054, 1.33, 1.30, -0.83, -0.28, steel, 36);
  part(THREE, fixture, new THREE.BoxGeometry(0.195, 0.14, 0.38),
    dark, 1.26, -0.17, -0.09);
  cylinder(fixture, 0.082, 0.083, 0.081, 1.20, -0.429, 0.14, brass, 6);
  cylinder(fixture, 0.061, 0.061, 0.060, 1.20, -0.385, 0.14, polished, 32);
  const setPressure = createDial(THREE, fixture, steel, polished, dark, rubber, ivory);
  const setTemperature = createTemperatureMeter(THREE, fixture, ivory, teal, polished, rubber);
  const animateMolecules = createMolecules(THREE, body);
  const heat = flowArrow(THREE, body, 0.61, 0.102, 'Q');
  const work = flowArrow(THREE, body, 0.72, 0.114, 'W');
  const volumeToY = volume => boreFloor + volume * heightPerLitre + 0.122;
  let time = 0;
  function update({ volume, temperature, pressure, heatRate = 0, workRate = 0, mode }, dt = 0) {
    time += dt;
    const gasHeight = volume * heightPerLitre;
    piston.position.y = boreFloor + gasHeight;
    lock.visible = mode === 'isochoric';
    lock.position.y = piston.position.y;
    jacket.visible = mode === 'adiabatic';
    animateMolecules(gasHeight, temperature, dt);
    setPressure(pressure);
    const cooling = heatRate < 0;
    setTemperature(temperature);
    const heatColor = cooling ? 0x347fb3 : 0xcc6329;
    const power = Math.min(Math.abs(heatRate) / 100, 1);
    thermal.color.setHex(jacket.visible ? 0x45545b : cooling ? 0x739caf : 0xcd7847);
    thermal.emissive.setHex(heatColor);
    thermal.emissiveIntensity = jacket.visible ? 0 : 0.06 + 0.49 * power;
    heat(heatRate, -0.34, boreFloor + 0.11, 0.88, time, heatColor);
    work(workRate, 0.68, piston.position.y + 0.68, 0.035, time, 0x277d8b);
  }
  update({ volume: maxVolume * 2 / 3, temperature: 300, pressure: 100 }, 0);
  return {
    update, piston, volumeToY, heater,
    idle(state, dt) { animateMolecules(state.volume * heightPerLitre, state.temperature, dt); },
    dispose() { environment?.dispose(); },
  };
}
