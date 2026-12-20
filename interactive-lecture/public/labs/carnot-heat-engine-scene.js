import { contactShadow, laboratoryTable, slab, workshopLighting } from './andrews-bench.js';
import { equipmentMaterial, surfaceGrain } from './lab-equipment-materials.js';

const deckY = -1.53;
const worktopY = -2.015;
const axisY = -0.015;
const wheelX = 1.48;
const crankRadius = 0.43;
const rodLength = 1.36;
const linkZ = 0.27;
const pistonOffset = 0.48;
const cylinderHead = -2.22;

function displaySurface(THREE, width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  return {
    material: new THREE.MeshBasicMaterial({ map, toneMapped: false }),
    paint(draw) { draw(context, width, height); map.needsUpdate = true; },
  };
}

export function createCarnotEngineScene({ THREE, scene, renderer }) {
  const lighting = workshopLighting(THREE, scene, renderer);
  const apparatus = new THREE.Group();
  apparatus.name = 'Carnot heat engine apparatus';
  scene.add(apparatus);
  const grain = surfaceGrain(THREE, true);
  const powder = surfaceGrain(THREE, false);
  const steel = equipmentMaterial(THREE, 'brushedSteel', grain);
  const polished = equipmentMaterial(THREE, 'polishedSteel', grain);
  const dark = equipmentMaterial(THREE, 'darkMetal', grain);
  const ivory = equipmentMaterial(THREE, 'housing', powder);
  const enamel = equipmentMaterial(THREE, 'enamel', powder);
  const brass = equipmentMaterial(THREE, 'brass', grain);
  const rubber = equipmentMaterial(THREE, 'rubber', powder);
  const finish = (color, metalness, roughness) =>
    new THREE.MeshStandardMaterial({ color, metalness, roughness });
  const copper = finish(0xb87551, 0.79, 0.38);
  const hotPaint = finish(0xa85534, 0.22, 0.42);
  const coldPaint = finish(0x2b7285, 0.22, 0.47);
  const ink = finish(0x243234, 0.19, 0.66);
  const floor = finish(0x8a908b, 0.02, 0.94);

  const cube = new THREE.BoxGeometry(1, 1, 1);
  const cylinder = new THREE.CylinderGeometry(1, 1, 1, 64);
  const boltShape = new THREE.CylinderGeometry(1, 1, 1, 6);
  const plane = new THREE.PlaneGeometry(1, 1);
  function mesh(parent, geometry, material, x = 0, y = 0, z = 0) {
    const item = new THREE.Mesh(geometry, material);
    item.position.set(x, y, z);
    parent.add(item);
    return item;
  }
  function box(parent, w, h, d, material, x, y, z) {
    const item = mesh(parent, cube, material, x, y, z);
    item.scale.set(w, h, d);
    return item;
  }
  function disc(parent, radius, length, material, x, y, z, orientation, model = cylinder) {
    const item = mesh(parent, model, material, x, y, z);
    item.scale.set(radius, length, radius);
    if (orientation === 'x') item.rotation.z = Math.PI / 2;
    if (orientation === 'z') item.rotation.x = Math.PI / 2;
    return item;
  }
  function ring(parent, radius, thickness, material, x, y, z, orientation) {
    const item = mesh(parent, new THREE.TorusGeometry(radius, thickness, 12, 96), material, x, y, z);
    if (orientation === 'x') item.rotation.y = Math.PI / 2;
    return item;
  }
  function print(parent, w, h, x, y, z, caption, mark) {
    const plaque = displaySurface(THREE, 700, 160);
    plaque.paint((ctx, width, height) => {
      ctx.fillStyle = '#23383b';
      ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = '#f0efe2';
      ctx.font = '650 67px system-ui, sans-serif';
      ctx.fillText(caption, 22, 103);
      ctx.fillStyle = '#c2d3c9';
      ctx.textAlign = 'right';
      ctx.font = '600 48px system-ui, sans-serif';
      ctx.fillText(mark, width - 22, 102);
    });
    const plate = mesh(parent, plane, plaque.material, x, y, z);
    plate.scale.set(w, h, 1);
    return plate;
  }

  laboratoryTable(THREE, apparatus, worktopY, equipmentMaterial(THREE, 'worktop', powder),
    equipmentMaterial(THREE, 'frame', powder), rubber, floor, 'Heat engine laboratory table');
  const shadow = contactShadow(THREE, worktopY);
  shadow.scale.set(1.04, 0.92, 1);
  apparatus.add(shadow);
  slab(THREE, apparatus, 5.42, 2.54, -1.91, -1.62, 0.16, 0.046, dark);
  slab(THREE, apparatus, 5.44, 2.57, -1.84, -1.58, 0.16, 0.043, ivory).castShadow = true;
  slab(THREE, apparatus, 5.33, 2.45, -1.61, deckY, 0.13, 0.019, steel).receiveShadow = true;
  for (const x of [-2.39, 2.39]) for (const z of [-0.96, 0.96]) {
    disc(apparatus, 0.15, 0.12, rubber, x, -1.955, z);
    disc(apparatus, 0.08, 0.016, dark, x, deckY + 0.01, z);
    disc(apparatus, 0.052, 0.024, polished, x, deckY + 0.03, z, 'y', boltShape);
  }
  print(apparatus, 2.14, 0.22, -1.29, -1.71, 1.291, '可逆热机', '卡诺循环');

  // Cutaway cylinder with a sealed left head and an open drive side.
  for (const x of [-2.09, -0.35]) {
    box(apparatus, 0.49, 0.09, 1.30, dark, x, deckY + 0.045, -0.07);
    box(apparatus, 0.23, 0.94, 0.24, enamel, x, -1.0, -0.39).castShadow = true;
    ring(apparatus, 0.576, 0.064, enamel, x, axisY, 0, 'x');
  }
  disc(apparatus, 0.622, 0.10, steel, cylinderHead - 0.068, axisY, 0, 'x');
  disc(apparatus, 0.604, 0.072, copper, cylinderHead - 0.021, axisY, 0, 'x');
  disc(apparatus, 0.565, 0.038, polished, cylinderHead + 0.016, axisY, 0, 'x');
  ring(apparatus, 0.623, 0.036, polished, cylinderHead - 0.037, axisY, 0, 'x');
  const boreEnd = 0.20;
  const shellLength = boreEnd - cylinderHead;
  const shellCenter = (boreEnd + cylinderHead) * 0.5;
  const startAngle = 1.38;
  const sweep = 4.46;
  const glass = new THREE.MeshPhysicalMaterial({ color: 0xa1d5d8, roughness: 0.14, metalness: 0.06,
    clearcoat: 1, clearcoatRoughness: 0.13, transparent: true, opacity: 0.23,
    side: THREE.DoubleSide, depthWrite: false, forceSinglePass: true });
  const shell = mesh(apparatus, new THREE.CylinderGeometry(0.573, 0.573, shellLength, 100, 1, true,
    startAngle, sweep), glass, shellCenter, axisY, 0);
  shell.rotation.z = Math.PI / 2;
  shell.renderOrder = 2;
  for (const angle of [startAngle, startAngle + sweep]) {
    disc(apparatus, 0.021, shellLength + 0.04, polished, shellCenter,
      axisY + 0.573 * Math.sin(angle), 0.573 * Math.cos(angle), 'x');
  }
  ring(apparatus, 0.572, 0.042, polished, boreEnd, axisY, 0, 'x');
  ring(apparatus, 0.568, 0.019, dark, boreEnd - 0.057, axisY, 0, 'x');

  // Saddle and two thermal contacts, carried on separate solid channels.
  const hotX = -2.06, coldX = -0.91, bathZ = 0.88;
  box(apparatus, 0.81, 0.15, 0.92, copper, -1.59, -0.617, 0.03);
  box(apparatus, 0.81, 0.07, 1.02, dark, -1.59, -0.720, 0.11);
  const baths = {};
  function bath(name, x, paint, metal, caption, symbol) {
    const group = new THREE.Group();
    group.position.set(x, 0, bathZ);
    group.name = name === 'hot' ? 'Hot reservoir' : 'Cold reservoir';
    apparatus.add(group);
    slab(THREE, group, 1.08, 0.54, deckY + 0.032, -1.044, 0.065, 0.032, paint);
    slab(THREE, group, 1.05, 0.53, -1.096, -1.017, 0.046, 0.017, metal);
    for (let i = 0; i < 7; i++) box(group, 0.088, 0.058, 0.216, metal, (i - 3) * 0.13, -0.994, 0.015);
    for (const dx of [-0.38, 0.38]) disc(group, 0.061, 0.040, rubber, dx, deckY + 0.02, 0.085);
    const screen = displaySurface(THREE, 520, 176);
    const face = mesh(group, plane, screen.material, 0, -1.302, 0.279);
    face.scale.set(0.905, 0.302, 1);
    const layoutX = name === 'hot' ? -1.81 : -1.38;
    box(apparatus, 0.25, 0.12, 0.23, metal, layoutX, -0.937, 0.34);
    box(apparatus, 0.22, 0.14, 0.51, metal, layoutX, -0.976, 0.575).rotation.y = (x - layoutX) * 0.72;
    const shoe = box(apparatus, 0.217, 0.174, 0.165, copper, layoutX, -0.808, 0.52);
    shoe.name = (name === 'hot' ? 'Hot' : 'Cold') + ' thermal contact shoe';
    let shown;
    baths[name] = {
      shoe, group,
      setTemperature(value) {
        const rounded = Math.round(value);
        if (shown === rounded) return;
        shown = rounded;
        screen.paint((ctx, w, h) => {
          ctx.fillStyle = '#283638';
          ctx.fillRect(0, 0, w, h);
          ctx.fillStyle = name === 'hot' ? '#ffd0a7' : '#bdeaf6';
          ctx.font = '650 46px system-ui,sans-serif';
          ctx.fillText(caption, 21, 63);
          ctx.fillStyle = '#e7eee3';
          ctx.font = '630 75px monospace';
          ctx.fillText(rounded + ' K', 21, 143);
          ctx.font = '600 45px system-ui,sans-serif';
          ctx.fillText(symbol, 390, 135);
        });
      },
    };
  }
  bath('hot', hotX, hotPaint, copper, '高温热源', 'T₁');
  bath('cold', coldX, coldPaint, steel, '低温热源', 'T₂');

  const connector = new THREE.Group();
  connector.name = 'Heat transfer direction';
  apparatus.add(connector);
  const pulseMat = new THREE.MeshBasicMaterial({ color: 0xe47e3c, toneMapped: false });
  const pulseLine = disc(connector, 0.030, 0.49, pulseMat, 0, -0.08, 0);
  mesh(connector, new THREE.ConeGeometry(0.069, 0.158, 20), pulseMat, 0, 0.205, 0);
  const bead = mesh(connector, new THREE.SphereGeometry(0.043, 14, 10),
    new THREE.MeshBasicMaterial({ color: 0xffecd1, toneMapped: false }), 0, -0.26, 0);
  pulseLine.name = 'Heat transfer shaft';
  const axis = new THREE.Vector3(0, 1, 0);
  const direction = new THREE.Vector3();

  // Slider crank in the X-Y plane with the working piston and flywheel on the
  // same shaft centerline. The wrist pin remains on the slider track.
  const wheelZ = -0.11, outerRadius = 0.99;
  const drive = new THREE.Group();
  drive.position.set(wheelX, axisY, wheelZ);
  drive.name = 'Engine flywheel';
  apparatus.add(drive);
  box(apparatus, 0.85, 0.14, 0.86, dark, wheelX, deckY + 0.07, -0.62);
  box(apparatus, 0.259, 1.47, 0.33, enamel, wheelX, -0.75, -0.70).castShadow = true;
  const axle = disc(apparatus, 0.085, 0.88, polished, wheelX, axisY, -0.44, 'z');
  axle.name = 'Flywheel shaft';
  disc(apparatus, 0.244, 0.37, dark, wheelX, axisY, -0.62, 'z');
  disc(apparatus, 0.191, 0.28, polished, wheelX, axisY, -0.49, 'z');
  const rimProfile = [[0.877,-0.105],[0.960,-0.105],[1.009,-0.077],[1.020,-0.041],
    [1.020,0.041],[1.009,0.077],[0.960,0.105],[0.877,0.105],[0.877,-0.105]];
  const rim = mesh(drive, new THREE.LatheGeometry(rimProfile.map(([x, y]) => new THREE.Vector2(x, y)), 120), steel);
  rim.rotation.x = Math.PI / 2;
  ring(drive, outerRadius, 0.016, polished, 0, 0, 0.102, 'z');
  ring(drive, 0.902, 0.012, dark, 0, 0, 0.103, 'z');
  for (let i = 0; i < 6; i++) {
    const angle = i * Math.PI / 3;
    const beam = box(drive, 0.685, 0.101, 0.101, enamel, 0.556 * Math.cos(angle), 0.556 * Math.sin(angle), 0);
    beam.rotation.z = angle;
    disc(drive, 0.027, 0.013, polished, 0.923 * Math.cos(angle), 0.923 * Math.sin(angle), 0.114, 'z', boltShape);
  }
  disc(drive, 0.242, 0.158, steel, 0, 0, 0.051, 'z');
  disc(drive, 0.158, 0.128, dark, 0, 0, 0.149, 'z');
  const crankZ = linkZ - wheelZ;
  box(drive, 0.455, 0.17, 0.073, steel, -0.151, 0, crankZ - 0.080);
  disc(drive, 0.107, 0.127, polished, -crankRadius, 0, crankZ - 0.047, 'z');
  disc(drive, 0.059, 0.045, brass, -crankRadius, 0, crankZ + 0.036, 'z', boltShape);
  box(drive, 0.096, 0.051, 0.016, brass, 0.77, 0, 0.086);

  const piston = new THREE.Group();
  piston.name = 'Working gas piston';
  apparatus.add(piston);
  disc(piston, 0.544, 0.138, steel, 0, axisY, 0, 'x');
  disc(piston, 0.545, 0.058, polished, -0.088, axisY, 0, 'x');
  for (const x of [-0.060, 0.066]) ring(piston, 0.544, 0.015, rubber, x, axisY, 0, 'x');
  disc(piston, 0.074, 0.48, polished, 0.245, axisY, 0, 'x');
  box(piston, 0.187, 0.17, 0.352, enamel, pistonOffset, axisY, 0.115);
  disc(piston, 0.099, 0.071, steel, pistonOffset, axisY, linkZ - 0.011, 'z');
  disc(piston, 0.056, 0.035, brass, pistonOffset, axisY, linkZ + 0.044, 'z', boltShape);
  const link = box(apparatus, rodLength, 0.110, 0.058, steel, 0, axisY, linkZ);
  link.name = 'Fixed-length connecting rod';

  const particlesMaterial = finish(0xb86e52, 0.10, 0.44);
  const particles = new THREE.InstancedMesh(new THREE.SphereGeometry(0.038, 10, 8), particlesMaterial, 62);
  particles.name = 'Illustrative working gas particles';
  particles.frustumCulled = false;
  apparatus.add(particles);
  let seed = 7103;
  const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  const grains = Array.from({ length: particles.count }, () => ({
    x: random() * 2, speed: 0.45 + random() * 1.25,
    rho: Math.sqrt(random()) * 0.456, phase: random() * 2 * Math.PI, spin: (random() - 0.5) * 2.45,
  }));
  const tempCool = new THREE.Color(0x338aa6), tempHot = new THREE.Color(0xc36434);
  const particleMatrix = new THREE.Matrix4();

  const meter = displaySurface(THREE, 640, 260);
  const module = new THREE.Group();
  module.position.set(1.72, 0, 0.89);
  apparatus.add(module);
  slab(THREE, module, 1.41, 0.64, deckY + 0.025, -1.003, 0.048, 0.027, ivory);
  box(module, 1.27, 0.41, 0.025, enamel, 0, -1.268, 0.323);
  const meterFace = mesh(module, plane, meter.material, 0, -1.274, 0.338);
  meterFace.scale.set(1.17, 0.351, 1);

  let heatTime = 0, particleTime = 0, lastReading = '', lastKey = '';
  function update(state, dt = 0) {
    const { temperature, pressure, pistonFraction, expanding, reservoir, flowing,
      hotTemperature, coldTemperature } = state;
    const hotT = hotTemperature ?? 500;
    const coldT = coldTemperature ?? 300;
    const moving = state.playing ?? dt > 0;
    const heatVisible = reservoir !== 'none' && flowing;
    const key = [temperature, pressure, pistonFraction, expanding, reservoir, hotT, coldT, heatVisible].join('/');
    if (lastKey === key && !(dt > 0 && (moving || heatVisible))) return false;
    lastKey = key;
    const fraction = THREE.MathUtils.clamp(pistonFraction, 0, 1);
    const sliderX = wheelX - rodLength + crankRadius * (2 * fraction - 1);
    const offset = wheelX - sliderX;
    const cosine = (offset * offset + crankRadius * crankRadius - rodLength * rodLength) / (2 * offset * crankRadius);
    const angle = Math.acos(THREE.MathUtils.clamp(cosine, -1, 1));
    const theta = expanding ? angle : 2 * Math.PI - angle;
    const pinX = wheelX - crankRadius * Math.cos(theta);
    const pinY = axisY + crankRadius * Math.sin(theta);
    drive.rotation.z = -theta;
    piston.position.x = sliderX - pistonOffset;
    link.position.set((sliderX + pinX) * 0.5, (axisY + pinY) * 0.5, linkZ);
    link.rotation.z = Math.atan2(pinY - axisY, pinX - sliderX);

    for (const name of ['hot', 'cold']) {
      const bath = baths[name];
      const active = reservoir === name;
      bath.shoe.position.z = active ? 0.357 : 0.56;
      bath.shoe.position.y = active ? -0.807 : -0.900;
      bath.setTemperature(name === 'hot' ? hotT : coldT);
    }
    connector.visible = heatVisible;
    if (connector.visible) {
      const hot = reservoir === 'hot';
      heatTime = (heatTime + dt * 1.9) % 1;
      connector.position.set(hot ? -1.90 : -1.43, -0.706, 0.577);
      direction.set(hot ? 0.39 : 0.33, hot ? 0.88 : -0.89, hot ? -0.24 : 0.28).normalize();
      connector.quaternion.setFromUnitVectors(axis, direction);
      pulseMat.color.setHex(hot ? 0xee8141 : 0x45aaca);
      bead.position.y = -0.26 + 0.40 * heatTime;
    }

    if (moving) particleTime += dt * Math.sqrt(Math.max(1, temperature) / 400);
    const available = Math.max(0.01, piston.position.x - cylinderHead - 0.22);
    const blend = THREE.MathUtils.clamp((temperature - coldT) / Math.max(1, hotT - coldT), 0, 1);
    particlesMaterial.color.copy(tempCool).lerp(tempHot, blend);
    for (let i = 0; i < grains.length; i++) {
      const p = grains[i];
      const stretch = (p.x + p.speed * particleTime) % 2;
      const ax = cylinderHead + 0.075 + available * (1 - Math.abs(1 - stretch));
      const az = p.phase + p.spin * particleTime;
      particleMatrix.makeTranslation(ax, axisY + p.rho * Math.sin(az), p.rho * Math.cos(az));
      particles.setMatrixAt(i, particleMatrix);
    }
    particles.instanceMatrix.needsUpdate = true;
    const reading = Math.round(temperature) + '|' + pressure.toFixed(1);
    if (reading !== lastReading) {
      lastReading = reading;
      meter.paint((ctx, w, h) => {
        ctx.fillStyle = '#162c31';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#b6cec5';
        ctx.font = '640 49px system-ui,sans-serif';
        ctx.fillText('工作气体', 23, 62);
        ctx.fillStyle = '#e9f5cc';
        ctx.font = '650 77px monospace';
        ctx.fillText(Math.round(temperature) + ' K', 23, 147);
        ctx.font = '600 55px monospace';
        ctx.fillText(pressure.toFixed(1) + ' kPa', 26, 224);
      });
    }
    return true;
  }

  function dispose() {
    lighting?.dispose();
    const resources = new Set();
    apparatus.traverse(item => {
      if (!item.isMesh) return;
      resources.add(item.geometry);
      resources.add(item.material);
      for (const texture of [item.material.map, item.material.roughnessMap, item.material.alphaMap]) {
        if (texture) resources.add(texture);
      }
    });
    for (const resource of resources) resource.dispose();
    scene.remove(apparatus);
  }
  // Invert the displayed slider–crank constraint. The two half turns have
  // the same piston positions but correspond to different heat contacts.
  function fractionForTurn(theta) {
    const along = crankRadius * Math.cos(theta);
    const across = crankRadius * Math.sin(theta);
    const offset = along + Math.sqrt(rodLength ** 2 - across ** 2);
    return THREE.MathUtils.clamp((rodLength + crankRadius - offset) / (2 * crankRadius), 0, 1);
  }
  return { update, dispose, piston, drive, baths, fractionForTurn, travel: 2 * crankRadius };
}
