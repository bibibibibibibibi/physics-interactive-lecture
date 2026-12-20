import { createLabel, createTube } from './lab-visuals.js';

const CENTER = [0.9, 0.2, 0];
const RADII = [1.28, 0.78, 0.78];
const SOURCE_RADIUS = 0.34;
const POSITIVE = '#ffbc82';
const NEGATIVE = '#8fd6ff';
const FLOW = '#73efd5';
const TAU = 2 * Math.PI;
const MARKER_COUNT = 42;
const PULSE_LENGTH = 0.28;

function signTexture(THREE, sign, foreground, background) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 96;
  const ctx = canvas.getContext('2d');
  ctx.beginPath();
  ctx.arc(48, 48, 43, 0, TAU);
  ctx.fillStyle = background;
  ctx.fill();
  ctx.strokeStyle = foreground;
  ctx.lineWidth = 4.5;
  ctx.stroke();
  ctx.font = '700 64px ui-sans-serif, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = foreground;
  ctx.fillText(sign, 48, 49);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearFilter;
  return texture;
}

function sampleSites(charges, count) {
  if (charges.length <= count) return charges.map((_, index) => index);
  const picked = [];
  const nearest = new Float64Array(charges.length).fill(Infinity);
  let next = charges.reduce((index, point, i) => point.z > charges[index].z ? i : index, 0);
  for (let slot = 0; slot < count; slot++) {
    const { x, y, z } = charges[next];
    picked.push(next);
    nearest[next] = -1;
    let farthest = -1;
    let farthestDistance = -1;
    for (let index = 0; index < charges.length; index++) {
      if (nearest[index] < 0) continue;
      const point = charges[index];
      const distance = (point.x - x) ** 2 + (point.y - y) ** 2 + (point.z - z) ** 2;
      nearest[index] = Math.min(nearest[index], distance);
      if (nearest[index] > farthestDistance) {
        farthest = index;
        farthestDistance = nearest[index];
      }
    }
    next = farthest;
  }
  return picked;
}

export function createInductionScene({ THREE, scene }) {
  const origin = new THREE.Vector3(...CENTER);
  const up = new THREE.Vector3(0, 1, 0);
  const vector = new THREE.Vector3();
  const normal = new THREE.Vector3();
  const positiveTexture = signTexture(THREE, '+', POSITIVE, '#442e24');
  const negativeTexture = signTexture(THREE, '−', NEGATIVE, '#143347');
  const electronTexture = signTexture(THREE, '−', FLOW, '#123c40');
  const marker = (texture, size, aboveSurface = false) => {
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
      map: texture, transparent: true, depthWrite: false, depthTest: !aboveSurface, toneMapped: false,
    }));
    sprite.scale.setScalar(size);
    sprite.renderOrder = aboveSurface ? 12 : 5;
    return sprite;
  };

  const conductor = new THREE.Group();
  conductor.position.copy(origin);
  const body = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 40), new THREE.MeshPhysicalMaterial({
    color: 0xa1b9d0, metalness: 0.79, roughness: 0.25, clearcoat: 0.5, clearcoatRoughness: 0.31,
  }));
  body.scale.set(...RADII);
  conductor.add(body);
  const conductorLabel = createLabel(THREE, '金属椭球 N', {
    height: 0.42, position: [0, 1.15, 0], color: '#e8f3ff',
  });
  const nearLabel = createLabel(THREE, '近端', { height: 0.31, position: [-0.96, -0.79, 0.46] });
  const farLabel = createLabel(THREE, '远端', { height: 0.31, position: [0.96, -0.79, 0.46] });
  conductor.add(conductorLabel, nearLabel, farLabel);
  const signs = Array.from({ length: MARKER_COUNT }, () => marker(positiveTexture, 0.18));
  for (const sign of signs) {
    sign.visible = false;
    conductor.add(sign);
  }
  scene.add(conductor);

  const source = new THREE.Group();
  const chargeBody = new THREE.Mesh(new THREE.SphereGeometry(SOURCE_RADIUS, 48, 28), new THREE.MeshPhysicalMaterial({
    color: 0x4269ba, metalness: 0.37, roughness: 0.27, clearcoat: 0.64, clearcoatRoughness: 0.34,
    emissive: 0x193264, emissiveIntensity: 0.30, transparent: true,
  }));
  const sourceLabel = createLabel(THREE, '负电球 M', {
    height: 0.41, position: [0, 0.70, 0], color: '#b9e5ff',
  });
  const sourceSigns = [];
  for (const point of [[0, 0.28, 1], [1, 0.28, 0], [-1, 0.28, 0], [0, 0.28, -1], [0, 1, 0]]) {
    const sign = marker(negativeTexture, 0.198);
    sign.position.fromArray(point).normalize().multiplyScalar(SOURCE_RADIUS + 0.033);
    source.add(sign);
    sourceSigns.push(sign);
  }
  source.add(chargeBody, sourceLabel);
  scene.add(source);

  const cableMaterial = new THREE.MeshStandardMaterial({
    color: 0x749eb6, metalness: 0.53, roughness: 0.39, emissive: 0x294653, emissiveIntensity: 0.2,
  });
  const switchMetal = new THREE.MeshStandardMaterial({
    color: 0xe0ab75, metalness: 0.72, roughness: 0.30, emissive: 0x734840, emissiveIntensity: 0.24,
  });
  const terminalGeometry = new THREE.SphereGeometry(0.073, 24, 12);
  const cableTube = curve => new THREE.Mesh(new THREE.TubeGeometry(curve, 52, 0.030, 10), cableMaterial);

  function makeGround(side) {
    const direction = side === 'right' ? 1 : -1;
    const contact = CENTER[0] + direction * RADII[0];
    const point = (dx, y, z) => new THREE.Vector3(contact + direction * dx, y, z);
    const cap = point(0.028, 0.2, 0);
    const pivot = point(0.64, -0.62, 0.34);
    const terminal = point(0.64, -0.97, 0.43);
    const open = point(0.30, -0.68, 0.42);
    const earth = point(0.64, -1.51, 0.50);
    const upper = new THREE.CatmullRomCurve3([
      cap, point(0.26, 0.2, 0), point(0.51, 0.19, 0.025),
      point(0.63, 0.05, 0.11), point(0.64, -0.27, 0.25), pivot,
    ]);
    const lower = new THREE.CatmullRomCurve3([
      terminal, point(0.64, -1.13, 0.49), earth,
    ]);
    const route = new THREE.CurvePath();
    route.add(upper);
    route.add(new THREE.LineCurve3(pivot, terminal));
    route.add(lower);
    const group = new THREE.Group();
    group.add(cableTube(upper), cableTube(lower));
    const contacts = [];
    for (const center of [cap, pivot, terminal]) {
      const pad = new THREE.Mesh(terminalGeometry, switchMetal);
      pad.position.copy(center);
      group.add(pad);
      if (center !== cap) contacts.push(pad);
    }
    const blade = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 1, 12), switchMetal);
    // Insulated grip projects towards the viewer, clear of the live contact.
    const handle = new THREE.Group();
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(.052, .052, .13, 24), switchMetal);
    collar.rotation.x = Math.PI/2;
    collar.position.z = .06;
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(.095, .088, .16, 32),
      new THREE.MeshPhysicalMaterial({color:0xd95237, roughness:.36, clearcoat:.62}));
    grip.rotation.x = Math.PI/2;
    grip.position.z = .19;
    const button = new THREE.Mesh(new THREE.CylinderGeometry(.067,.081,.018,32),
      new THREE.MeshStandardMaterial({color:0xff8963, roughness:.44}));
    button.rotation.x = Math.PI/2;
    button.position.z = .276;
    handle.add(collar, grip, button);
    group.add(blade, handle);
    for (let level = 0; level < 3; level++) {
      const half = 0.27 - 0.076 * level;
      const y = earth.y - 0.087 * level;
      group.add(createTube(THREE, [[earth.x - half, y, earth.z], [earth.x + half, y, earth.z]], {
        radius: 0.020, color: '#a7c8df',
      }));
    }
    const earthLabel = createLabel(THREE, '大地', {
      height: 0.37, position: [earth.x, earth.y - 0.42, earth.z],
    });
    group.add(earthLabel);
    scene.add(group);
    return { group, blade, pivot, terminal, open, route, handle, grip, controls: [blade, handle, ...contacts] };
  }

  const wires = { left: makeGround('left'), right: makeGround('right') };
  const electrons = Array.from({ length: 5 }, () => marker(electronTexture, 0.16, true));
  scene.add(...electrons);
  const transferArrow = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.16, 20),
    new THREE.MeshBasicMaterial({ color: FLOW, transparent: true, depthTest: false, depthWrite: false, toneMapped: false }));
  transferArrow.renderOrder = 11;
  scene.add(transferArrow);
  const arrowTail = new THREE.Vector3();
  const arrowTip = new THREE.Vector3();
  let previousSide;
  let previousGrounded;
  let siteCount = -1;
  let sample = [];

  function updateSigns(charges, enabled) {
    if (charges.length !== siteCount) {
      siteCount = charges.length;
      sample = sampleSites(charges, MARKER_COUNT);
    }
    for (let i = 0; i < signs.length; i++) {
      const sign = signs[i];
      const charge = charges[sample[i]];
      const density = charge?.density ?? 0;
      const magnitude = Math.min(1, Math.abs(density));
      sign.visible = enabled && magnitude > 0.022;
      if (!sign.visible) continue;
      const { x, y, z } = charge;
      normal.set(x / RADII[0] ** 2, y / RADII[1] ** 2, z / RADII[2] ** 2).normalize();
      sign.position.set(x, y, z).addScaledVector(normal, 0.063);
      sign.material.map = density > 0 ? positiveTexture : negativeTexture;
      const densityStrength = Math.sqrt(magnitude);
      sign.material.opacity = (0.24 + 0.76 * densityStrength) * Math.min(1, (magnitude - 0.022) / 0.042);
      sign.scale.setScalar(0.105 + 0.17 * densityStrength);
    }
  }

  function update({ distance, grounded, contact, charges, flux, transferProgress = 1, showSigns, sourceOpacity = 1 }) {
    const fade = Math.max(0, Math.min(1, sourceOpacity));
    const displayedDistance = Math.min(fade < 0.999 ? 6.6 : 5.6, Math.max(2.45, distance));
    source.position.set(CENTER[0] - displayedDistance, CENTER[1], CENTER[2]);
    source.visible = fade > 0.004;
    nearLabel.visible = farLabel.visible = source.visible;
    nearLabel.material.opacity = farLabel.material.opacity = fade;
    chargeBody.material.opacity = fade;
    chargeBody.material.depthWrite = fade > 0.990;
    sourceLabel.material.opacity = fade;
    for (const sign of sourceSigns) {
      sign.visible = showSigns;
      sign.material.opacity = fade;
    }
    updateSigns(charges, showSigns);

    const side = contact === 'right' ? 'right' : 'left';
    const { blade, pivot, terminal, open, route } = wires[side];
    if (side !== previousSide || grounded !== previousGrounded) {
      wires.left.group.visible = side === 'left';
      wires.right.group.visible = side === 'right';
      const end = grounded ? terminal : open;
      vector.subVectors(end, pivot);
      blade.position.copy(pivot).lerp(end, 0.5);
      wires[side].handle.position.copy(pivot).lerp(end, .76);
      blade.scale.y = vector.length();
      blade.quaternion.setFromUnitVectors(up, vector.normalize());
      previousSide = side;
      previousGrounded = grounded;
    }
    // A pulse enters and leaves the wire once. Its clock belongs to the physical
    // state machine, so a paused or finished transfer cannot circulate particles.
    const strength = grounded && transferProgress > 0 && transferProgress < 1 ? Math.min(1, Math.abs(flux)) : 0;
    const active = strength > 0.018;
    const leading = transferProgress * (1 + PULSE_LENGTH);
    const along = position => flux > 0 ? position : 1 - position;
    for (let i = 0; i < electrons.length; i++) {
      const particle = electrons[i];
      const progress = leading - PULSE_LENGTH * i / (electrons.length - 1);
      particle.visible = active && progress > 0 && progress < 1;
      if (!particle.visible) continue;
      route.getPoint(along(progress), particle.position);
      const endpointFade = Math.min(1, 19 * progress, 19 * (1 - progress));
      particle.material.opacity = endpointFade * Math.min(1, 0.55 + 1.35 * strength);
    }
    const arrowProgress = leading + 0.035;
    transferArrow.visible = active && arrowProgress > 0.095 && arrowProgress < 0.975;
    if (transferArrow.visible) {
      route.getPoint(along(arrowProgress - 0.015), arrowTail);
      route.getPoint(along(arrowProgress + 0.015), arrowTip);
      transferArrow.position.copy(arrowTail).lerp(arrowTip, 0.5);
      transferArrow.quaternion.setFromUnitVectors(up, vector.subVectors(arrowTip, arrowTail).normalize());
      transferArrow.material.opacity = Math.min(1, 0.52 + 1.4 * strength);
    }
  }

  return { update, source, chargeBody, wires };
}
