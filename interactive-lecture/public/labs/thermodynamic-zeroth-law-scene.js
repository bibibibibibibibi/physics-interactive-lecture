import { contactShadow, laboratoryTable, slab, workshopLighting } from './andrews-bench.js';
import { equipmentMaterial, surfaceGrain } from './lab-equipment-materials.js';

const sampleOffset = 1.09;
const sampleTop = -0.13;
const deckTop = -1.53;

function displaySurface(THREE, width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  const material = new THREE.MeshBasicMaterial({ map: texture, toneMapped: false });
  return {
    material,
    paint(render) {
      render(context, width, height);
      texture.needsUpdate = true;
    },
  };
}

export function createZerothLawScene({ THREE, scene, renderer }) {
  const environment = workshopLighting(THREE, scene, renderer);
  const apparatus = new THREE.Group();
  apparatus.name = 'Thermal equilibrium bench';
  scene.add(apparatus);
  const grain = surfaceGrain(THREE, true), powder = surfaceGrain(THREE, false);
  const steel = equipmentMaterial(THREE, 'brushedSteel', grain);
  const chrome = equipmentMaterial(THREE, 'polishedSteel', grain);
  const dark = equipmentMaterial(THREE, 'darkMetal', grain);
  const brass = equipmentMaterial(THREE, 'brass', grain);
  const green = equipmentMaterial(THREE, 'enamel', powder);
  const ivory = equipmentMaterial(THREE, 'housing', powder);
  const rubber = equipmentMaterial(THREE, 'rubber', powder);
  const copper = new THREE.MeshStandardMaterial({
    color: 0xb77956, metalness: 0.85, roughness: 0.34, roughnessMap: grain,
  });
  const floor = new THREE.MeshStandardMaterial({ color: 0x8a908b, roughness: 0.94, roughnessMap: powder });
  const slot = new THREE.MeshStandardMaterial({ color: 0x1a2526, roughness: 0.72 });
  const geometry = {
    box: new THREE.BoxGeometry(1, 1, 1),
    circle: new THREE.CylinderGeometry(1, 1, 1, 64),
    bolt: new THREE.CylinderGeometry(1, 1, 1, 6),
    plane: new THREE.PlaneGeometry(1, 1),
  };
  function object(parent, model, material, x, y, z) {
    const item = new THREE.Mesh(model, material);
    item.position.set(x, y, z);
    parent.add(item);
    return item;
  }
  function box(parent, w, h, d, material, x, y, z) {
    const item = object(parent, geometry.box, material, x, y, z);
    item.scale.set(w, h, d);
    return item;
  }
  function cylinder(parent, radius, length, material, x, y, z, model = geometry.circle) {
    const item = object(parent, model, material, x, y, z);
    item.scale.set(radius, length, radius);
    return item;
  }
  function ring(parent, major, minor, material, x, y, z) {
    const item = object(parent, new THREE.TorusGeometry(major, minor, 9, 64), material, x, y, z);
    item.rotation.x = -Math.PI / 2;
    return item;
  }
  function plane(parent, w, h, material, x, y, z) {
    const item = object(parent, geometry.plane, material, x, y, z);
    item.scale.set(w, h, 1);
    return item;
  }

  const worktopY = -2.015;
  laboratoryTable(THREE, apparatus, worktopY, equipmentMaterial(THREE, 'worktop', powder),
    equipmentMaterial(THREE, 'frame', powder), rubber, floor, 'Thermal equilibrium laboratory table');
  const shadow = contactShadow(THREE, worktopY);
  shadow.scale.set(1, 0.89, 1);
  apparatus.add(shadow);

  slab(THREE, apparatus, 4.76, 2.56, -1.91, -1.61, 0.16, 0.046, dark);
  slab(THREE, apparatus, 4.78, 2.59, -1.84, -1.58, 0.16, 0.048, ivory).castShadow = true;
  slab(THREE, apparatus, 4.67, 2.49, -1.60, deckTop, 0.12, 0.018, steel).receiveShadow = true;
  for (const x of [-2.09, 2.09]) for (const z of [-0.99, 0.99]) {
    cylinder(apparatus, 0.154, 0.120, rubber, x, worktopY + 0.060, z);
    cylinder(apparatus, 0.105, 0.018, dark, x, deckTop + 0.009, z);
    cylinder(apparatus, 0.065, 0.023, chrome, x, deckTop + 0.029, z, geometry.bolt);
  }
  const badge = displaySurface(THREE, 795, 132);
  badge.paint((ctx, w, h) => {
    ctx.fillStyle = '#25373a'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#f1efe4'; ctx.font = '600 58px system-ui, sans-serif';
    ctx.fillText('热平衡比较仪', 26, 88);
    ctx.fillStyle = '#a6bab7'; ctx.font = '650 38px system-ui, sans-serif';
    ctx.textAlign = 'right'; ctx.fillText('A · B · C', w - 27, 83);
  });
  plane(apparatus, 2.03, 0.18, badge.material, -1.03, -1.71, 1.298);

  const cold = new THREE.Color(0x3688a0);
  const neutral = new THREE.Color(0x57a291);
  const warm = new THREE.Color(0xbf6942);
  const hitTargets = [];
  function sample(x, label, material) {
    const group = new THREE.Group();
    group.name = 'Thermal sample ' + label;
    group.userData.thermalContact = label.toLowerCase();
    group.position.x = x;
    group.position.z = -0.12;
    apparatus.add(group);
    hitTargets.push(group);
    // The exchange pads are machined into the inner face of each specimen.
    cylinder(group, 0.713, 0.10, green, 0, deckTop + 0.05, 0);
    cylinder(group, 0.633, 0.105, rubber, 0, -1.379, 0);
    cylinder(group, 0.624, 0.842, material, 0, -0.93, 0).castShadow = true;
    cylinder(group, 0.652, 0.105, dark, 0, -0.49, 0);
    ring(group, 0.641, 0.018, chrome, 0, -0.446, 0);
    const band = new THREE.MeshStandardMaterial({ color: neutral, roughness: 0.51, metalness: 0.27 });
    cylinder(group, 0.642, 0.09, band, 0, -0.397, 0);
    cylinder(group, 0.65, 0.17, material, 0, -0.27, 0);
    ring(group, 0.623, 0.025, chrome, 0, -0.185, 0);
    cylinder(group, 0.167, 0.037, dark, 0, sampleTop - 0.028, 0);
    ring(group, 0.118, 0.024, brass, 0, sampleTop - 0.008, 0);
    cylinder(group, 0.090, 0.013, slot, 0, sampleTop - 0.008, 0);
    for (let i = 0; i < 4; i++) {
      const a = (i * 0.5 + 0.14) * Math.PI;
      const px = 0.493 * Math.cos(a), pz = 0.493 * Math.sin(a);
      cylinder(group, 0.050, 0.013, dark, px, -0.178, pz);
      cylinder(group, 0.033, 0.020, steel, px, -0.17, pz, geometry.bolt);
    }
    const inside = -Math.sign(x);
    box(group, 0.20, 0.26, 0.23, dark, inside * 0.61, -0.83, 0.08);
    box(group, 0.064, 0.19, 0.18, copper, inside * 0.73, -0.83, 0.08);
    const nameplate = displaySurface(THREE, 360, 248);
    nameplate.paint((ctx, w, h) => {
      ctx.fillStyle = '#25363b'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#708384'; ctx.lineWidth = 5; ctx.strokeRect(3, 3, w - 6, h - 6);
      ctx.fillStyle = '#f2efe1'; ctx.textAlign = 'center';
      ctx.font = '700 147px system-ui, sans-serif'; ctx.fillText(label, w / 2, 155);
      ctx.fillStyle = '#c4d0ca'; ctx.font = '600 42px system-ui, sans-serif'; ctx.fillText('试样', w / 2, 213);
    });
    box(group, 0.37, 0.30, 0.03, dark, 0, -0.816, 0.624);
    plane(group, 0.353, 0.275, nameplate.material, 0, -0.816, 0.642);
    return temperature => {
      const fade = THREE.MathUtils.clamp((temperature - 36) / (temperature < 36 ? 18 : 29), -1, 1);
      band.color.copy(neutral).lerp(fade < 0 ? cold : warm, Math.abs(fade));
    };
  }

  const updateA = sample(-sampleOffset, 'A', steel);
  const updateB = sample(sampleOffset, 'B', brass);

  // The rear gantry is bolted to the plinth. The sensor arm can slide
  // sideways only after withdrawing from a sample's probe well.
  const railY = 0.98, railZ = -0.68;
  for (const x of [-2.0, 2.0]) {
    box(apparatus, 0.49, 0.08, 0.43, dark, x, deckTop + 0.04, railZ);
    box(apparatus, 0.18, 2.52, 0.18, green, x, -0.21, railZ).castShadow = true;
    box(apparatus, 0.219, 0.32, 0.30, dark, x, railY - 0.025, railZ + 0.045);
    for (const z of [railZ - 0.139, railZ + 0.139]) {
      cylinder(apparatus, 0.037, 0.024, chrome, x + 0.148, deckTop + 0.087, z, geometry.bolt);
    }
  }
  box(apparatus, 4.13, 0.25, 0.18, steel, 0, railY + 0.023, railZ);
  box(apparatus, 3.81, 0.19, 0.013, dark, 0, railY + 0.029, railZ + 0.100);
  for (const height of [railY + 0.10, railY - 0.045]) {
    cylinder(apparatus, 0.036, 3.89, chrome, 0, height, railZ + 0.13).rotation.z = Math.PI / 2;
  }
  const index = displaySurface(THREE, 920, 85);
  index.paint((ctx, w, h) => {
    ctx.fillStyle = '#243639'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#c4d2cb'; ctx.textAlign = 'center';
    ctx.font = '650 53px system-ui, sans-serif';
    for (const [offset, letter] of [[-sampleOffset, 'A'], [0, 'C'], [sampleOffset, 'B']]) {
      ctx.fillText(letter, w / 2 + offset * w / 3.70, 61);
    }
  });
  plane(apparatus, 3.70, 0.106, index.material, 0, railY + 0.033, railZ + 0.155);

  const carriage = new THREE.Group();
  carriage.name = 'Thermometer C carriage';
  apparatus.add(carriage);
  box(carriage, 0.52, 0.32, 0.27, green, 0, railY + 0.02, railZ + 0.12);
  box(carriage, 0.35, 0.12, 0.58, dark, 0, railY - 0.13, railZ + 0.31);
  cylinder(carriage, 0.19, 0.30, ivory, 0, railY - 0.139, -0.12);
  ring(carriage, 0.172, 0.022, chrome, 0, railY - 0.262, -0.12);
  const immersion = new THREE.Group();
  immersion.name = 'Thermometer C contact probe';
  carriage.add(immersion);
  cylinder(immersion, 0.054, 0.721, chrome, 0, 0.458, -0.12);
  cylinder(immersion, 0.072, 0.095, brass, 0, 0.123, -0.12);
  cylinder(immersion, 0.044, 0.080, copper, 0, 0.058, -0.12);
  const probeTag = displaySurface(THREE, 200, 160);
  probeTag.paint((ctx, w, h) => {
    ctx.fillStyle = '#24464a'; ctx.fillRect(0, 0, w, h);
    ctx.textAlign = 'center'; ctx.fillStyle = '#f0f2e5';
    ctx.font = '700 131px system-ui, sans-serif'; ctx.fillText('C', w / 2, 124);
  });
  plane(carriage, 0.247, 0.208, probeTag.material, 0, railY + 0.032, railZ + 0.257);

  const bridge = new THREE.Group();
  bridge.name = 'Copper A–B thermal contact bridge';
  bridge.userData.thermalContact = 'ab';
  apparatus.add(bridge);
  hitTargets.push(bridge);
  box(bridge, 0.76, 0.143, 0.169, copper, 0, 0, 0);
  for (const x of [-0.35, 0.35]) {
    box(bridge, 0.095, 0.173, 0.190, brass, x, 0, 0);
    cylinder(bridge, 0.040, 0.022, chrome, x, 0.096, 0, geometry.bolt);
  }
  box(bridge, 0.33, 0.075, 0.165, green, 0, 0.109, 0);
  for (const x of [-0.11, 0.11]) {
    cylinder(bridge, 0.032, 0.031, chrome, x, 0.146, 0, geometry.bolt);
  }
  box(apparatus, 0.92, 0.073, 0.35, dark, 0, deckTop + 0.036, 0.71);
  for (const x of [-0.32, 0.32]) {
    box(apparatus, 0.077, 0.07, 0.27, green, x, deckTop + 0.106, 0.71);
  }
  const flow = new THREE.Group();
  flow.name = 'A–B heat-transfer arrow';
  flow.position.set(0, -0.48, 0.13);
  flow.visible = false;
  apparatus.add(flow);
  const luminous = new THREE.MeshBasicMaterial({ color: 0xc75928, toneMapped: false });
  cylinder(flow, 0.029, 0.52, luminous, -0.055, 0, 0).rotation.z = -Math.PI / 2;
  object(flow, new THREE.ConeGeometry(0.073, 0.163, 24), luminous, 0.27, 0, 0).rotation.z = -Math.PI / 2;
  const pulse = new THREE.MeshBasicMaterial({ color: 0xffe5af, toneMapped: false });
  const bead = object(flow, new THREE.SphereGeometry(0.041, 12, 8), pulse, -0.219, 0, 0);

  const controller = new THREE.Group();
  controller.name = 'Thermometer C display';
  controller.position.set(1.55, deckTop, 0.91);
  controller.rotation.y = 0.10;
  apparatus.add(controller);
  slab(THREE, controller, 1.13, 0.64, 0.03, 0.49, 0.052, 0.027, ivory);
  box(controller, 1.02, 0.367, 0.032, green, 0, 0.267, 0.324);
  const meter = displaySurface(THREE, 590, 207);
  plane(controller, 0.91, 0.320, meter.material, 0, 0.274, 0.344);
  for (const x of [-0.38, 0.38]) {
    cylinder(controller, 0.073, 0.038, rubber, x, 0.019, 0.23);
    cylinder(controller, 0.016, 0.010, chrome, x * 1.25, 0.414, 0.344).rotation.x = Math.PI / 2;
  }
  let meterKey;
  function updateMeter(temperature, contact, engaged) {
    const value = temperature.toFixed(1);
    const connected = contact === 'a' || contact === 'b';
    const mode = connected ? (engaged ? '接触 ' : '移向 ') + contact.toUpperCase() : '探头离开';
    const key = value + mode;
    if (meterKey === key) return false;
    meterKey = key;
    meter.paint((ctx, w, h) => {
      const glass = ctx.createLinearGradient(0, 0, 0, h);
      glass.addColorStop(0, '#294349'); glass.addColorStop(1, '#11252a');
      ctx.fillStyle = glass; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#b6ceca'; ctx.font = '650 40px system-ui, sans-serif';
      ctx.fillText('温度计 C', 22, 58);
      ctx.font = '550 31px system-ui, sans-serif'; ctx.textAlign = 'right';
      ctx.fillText(mode, w - 22, 54);
      ctx.textAlign = 'left'; ctx.fillStyle = '#ecf7d0';
      ctx.font = '650 110px monospace'; ctx.fillText(value, 30, 168);
      ctx.font = '650 51px system-ui, sans-serif'; ctx.fillText('°C', 355, 160);
    });
    return true;
  }

  const lifted = 0.42, lowered = -0.16;
  const parkedY = -1.345, parkedZ = 0.71, engagedY = -0.83, engagedZ = -0.04;
  immersion.position.y = lifted;
  bridge.position.set(0, parkedY, parkedZ);
  let phase = 0;
  let guidedX = null;
  const contactX = contact => contact === 'a' ? -sampleOffset : contact === 'b' ? sampleOffset : 0;
  const reaches = (object, axis, target) => Math.abs(object.position[axis] - target) < 0.002;
  function readyForContact(contact) {
    if (contact === 'ab') {
      return reaches(bridge, 'y', engagedY) && reaches(bridge, 'z', engagedZ)
        && reaches(immersion, 'y', lifted);
    }
    if (contact === 'a' || contact === 'b') {
      return reaches(carriage, 'x', contactX(contact)) && reaches(immersion, 'y', lowered);
    }
    return true;
  }
  function moveTo(object, axis, target, speed, dt) {
    const delta = target - object.position[axis];
    if (Math.abs(delta) < 0.001) return false;
    object.position[axis] += Math.sign(delta) * Math.min(Math.abs(delta), speed * dt);
    return true;
  }
  function update(state, dt = 0) {
    const { contact, probeTemperature, running, heatFlow } = state;
    updateA(state.temperatureA);
    updateB(state.temperatureB);
    let changed = false;
    const measuring = contact === 'a' || contact === 'b';
    const targetX = guidedX ?? contactX(contact);
    const aligned = reaches(carriage, 'x', targetX);
    changed = moveTo(immersion, 'y', measuring && aligned ? lowered : lifted, 2.3, dt) || changed;
    if (guidedX !== null && reaches(immersion, 'y', lifted)) {
      changed = changed || carriage.position.x !== guidedX;
      carriage.position.x = guidedX;
    } else if (immersion.position.y > lifted - 0.01) {
      changed = moveTo(carriage, 'x', targetX, 4.8, dt) || changed;
    }
    const coupled = contact === 'ab';
    changed = moveTo(bridge, 'y', coupled ? engagedY : parkedY, 2.2, dt) || changed;
    changed = moveTo(bridge, 'z', coupled ? engagedZ : parkedZ, 3.3, dt) || changed;
    changed = updateMeter(probeTemperature, contact, readyForContact(contact)) || changed;
    const visible = coupled && Math.abs(heatFlow) > 0.02 && readyForContact('ab');
    changed = changed || visible !== flow.visible;
    flow.visible = visible;
    if (visible) {
      flow.rotation.y = heatFlow > 0 ? 0 : Math.PI;
      if (running) {
        phase = (phase + dt * (0.65 + Math.min(2, Math.abs(heatFlow) / 175))) % 1;
        bead.position.x = -0.27 + 0.51 * phase;
        changed = true;
      }
    }
    return changed;
  }
  update({ temperatureA: 36, temperatureB: 36, probeTemperature: 22, contact: 'none', heatFlow: 0, running: false });

  function dispose() {
    environment?.dispose();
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
  return { update, dispose, hitTargets, readyForContact, carriage, sampleOffset,
    guideProbe(x) { guidedX = x; },
  };
}
