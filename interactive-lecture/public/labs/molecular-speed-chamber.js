// The box, removable lid and two pump connections follow the outline of Fig. 12-9.
// The section cuts the front and upper walls, retaining the rear of both ports.
export function createVacuumChamber(THREE, scene) {
  const chamber = new THREE.Group();
  const cut = new THREE.Group();
  const closed = new THREE.Group();
  chamber.add(cut, closed);
  scene.add(chamber);

  const left = -3.99, right = 3.79, back = -1.50, front = 1.38;
  const floor = -1.64, lid = 1.49, lip = -0.72;
  const midpoint = (left + right) / 2;
  const steel = (color, roughness, metalness = 0.55) =>
    new THREE.MeshStandardMaterial({ color, roughness, metalness });
  // One tile represents a patch of sheet stock. Long, irregular polishing
  // streaks alter both the reflectance and the width of the highlight.
  function brushedSheet() {
    const width = 256, height = 384;
    const tones = new Uint8Array(width * height * 4);
    const finish = new Uint8Array(tones.length);
    let seed = 134592;
    function noise() {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296 - 0.5;
    }
    for (let j = 0; j < height; j++) {
      const row = noise();
      const phase = 2 * Math.PI * j / height;
      const brushedBand = 0.5 * Math.sin(7 * phase + 2 * Math.sin(phase)) + 0.28 * Math.sin(13 * phase);
      const patches = Array.from({ length: 12 }, noise);
      for (let i = 0; i < width; i++) {
        const u = i * patches.length / width;
        const k = Math.floor(u), mix = u - k;
        const grain = row + patches[k] * (1 - mix) + patches[(k + 1) % patches.length] * mix;
        const tint = 232 + 11 * grain + 3 * brushedBand + 2 * noise();
        const rough = 184 + 34 * grain + 13 * brushedBand;
        const offset = 4 * (j * width + i);
        tones.set([tint, tint, tint, 255], offset);
        finish.set([rough, rough, rough, 255], offset);
      }
    }
    function texture(bytes) {
      const map = new THREE.DataTexture(bytes, width, height);
      map.magFilter = THREE.LinearFilter;
      map.minFilter = THREE.LinearMipmapLinearFilter;
      map.generateMipmaps = true;
      map.wrapS = map.wrapT = THREE.RepeatWrapping;
      map.repeat.set(0.46, 0.77);
      map.anisotropy = 4;
      map.needsUpdate = true;
      return map;
    }
    const albedo = texture(tones);
    albedo.colorSpace = THREE.SRGBColorSpace;
    return new THREE.MeshStandardMaterial({ color: 0xc2c9ca, map: albedo,
      roughness: 0.58, roughnessMap: texture(finish), metalness: 0.71 });
  }
  const outer = brushedSheet();
  const inner = steel(0x667783, 0.49, 0.44);
  const polished = steel(0xc5cdd1, 0.27);
  const slate = steel(0x546674, 0.48);
  const gasket = steel(0x27353b, 0.65, 0.18);
  const copper = steel(0xa06b49, 0.5);

  function part(parent, geometry, material, x, y, z) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  }
  function block(parent, x, y, z, width, height, depth, material) {
    return part(parent, new THREE.BoxGeometry(width, height, depth), material, x, y, z);
  }
  function rectangle(x0, y0, x1, y1, radius = 0.055) {
    const path = new THREE.Shape();
    path.moveTo(x0 + radius, y0);
    path.lineTo(x1 - radius, y0);
    path.quadraticCurveTo(x1, y0, x1, y0 + radius);
    path.lineTo(x1, y1 - radius);
    path.quadraticCurveTo(x1, y1, x1 - radius, y1);
    path.lineTo(x0 + radius, y1);
    path.quadraticCurveTo(x0, y1, x0, y1 - radius);
    path.lineTo(x0, y0 + radius);
    path.quadraticCurveTo(x0, y0, x0 + radius, y0);
    return path;
  }
  function bore(shape, x, y, radius) {
    const hole = new THREE.Path();
    hole.absarc(x, y, radius, 0, Math.PI * 2, true);
    shape.holes.push(hole);
  }
  function plate(parent, shape, material, depth, x, y, z, bevel = 0) {
    const geometry = new THREE.ExtrudeGeometry(shape, {
      depth: depth - 2 * bevel, bevelEnabled: bevel > 0, curveSegments: 28,
      bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 3,
    });
    if (bevel) geometry.translate(0, 0, bevel);
    return part(parent, geometry, material, x, y, z);
  }

  function lettering(text, { width, height, ink, background }) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = ink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `600 ${height * 0.62}px system-ui, "PingFang SC", sans-serif`;
    ctx.fillText(text, width / 2, height / 2 + 1, width * 0.92);
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 4;
    return new THREE.MeshStandardMaterial({ map, metalness: 0.37, roughness: 0.46 });
  }

  // Socket-head screws share geometry. A dark hexagon recessed within the top
  // face remains legible when viewed through the close-up cameras.
  const head = new THREE.CylinderGeometry(0.043, 0.049, 0.038, 12);
  const socket = new THREE.CircleGeometry(0.0205, 6);
  const fasteners = new Map([[chamber, []], [closed, []]]);
  function screw(group, x, y, z, normal = [0, 1, 0]) {
    fasteners.get(group).push({ position: new THREE.Vector3(x, y, z), normal });
  }
  function installFasteners() {
    const transform = new THREE.Object3D();
    const up = new THREE.Vector3(0, 1, 0);
    const localZ = new THREE.Vector3(0, 0, 1);
    for (const [group, items] of fasteners) {
      const heads = new THREE.InstancedMesh(head, polished, items.length);
      const sockets = new THREE.InstancedMesh(socket, gasket, items.length);
      items.forEach(({ position, normal }, i) => {
        const axis = new THREE.Vector3(...normal);
        transform.position.copy(position);
        transform.quaternion.setFromUnitVectors(up, axis);
        transform.updateMatrix();
        heads.setMatrixAt(i, transform.matrix);
        transform.position.addScaledVector(axis, 0.0194);
        transform.quaternion.setFromUnitVectors(localZ, axis);
        transform.updateMatrix();
        sockets.setMatrixAt(i, transform.matrix);
      });
      group.add(heads, sockets);
    }
  }

  // The interior machinery sits on its own raised deck within this welded box.
  block(chamber, midpoint, floor + 0.05, (front + back) / 2,
    right - left, 0.10, front - back, slate);
  block(chamber, midpoint, (lid + floor) / 2, back + 0.04,
    right - left - 0.16, lid - floor, 0.08, [outer, outer, polished, outer, inner, outer]);
  for (const x of [-2.95, 2.72]) {
    block(chamber, x, floor - 0.12, -0.06, 0.31, 0.25, 2.24, slate);
    for (const z of [-1.04, 0.93]) {
      block(chamber, x, floor - 0.27, z, 0.55, 0.11, 0.41, gasket);
    }
  }
  // Lower flange and seal, retained even when the front wall is sectioned.
  block(chamber, midpoint, floor + 0.105, front - 0.017,
    right - left + 0.05, 0.105, 0.13, outer);
  block(chamber, midpoint, floor + 0.166, front - 0.035,
    right - left - 0.08, 0.018, 0.074, copper);
  for (const x of [left + 0.35, left + 2.0, left + 3.6, left + 5.2, right - 0.45]) {
    screw(chamber, x, floor + 0.104, front + 0.056, [0, 0, 1]);
  }

  // Right end plate retains the area around the sealed rotary feedthrough.
  // In the cut view the opening below and in front of the beam is continuous.
  for (const [x, sign] of [[left, -1], [right - 0.08, 1]]) {
    const endPlate = rectangle(-front, floor + 0.10, -back, lid, 0.045);
    if (sign > 0) bore(endPlate, 0.22, 0.13, 0.115);
    plate(closed, endPlate, [outer, polished], 0.08, x, 0, 0, 0.012).rotation.y = Math.PI / 2;

    const section = new THREE.Shape();
    const frontAtAxis = sign > 0 ? 0.16 : -0.56;
    section.moveTo(-back, floor + 0.10);
    section.lineTo(-front, floor + 0.10);
    section.lineTo(-front, -1.35);
    section.lineTo(-0.81, -1.35);
    section.quadraticCurveTo(-0.54, -1.35, -0.47, -1.08);
    section.lineTo(-frontAtAxis, 0.37);
    section.quadraticCurveTo(-frontAtAxis + 0.015, 0.47, -frontAtAxis + 0.14, 0.47);
    section.lineTo(-lip - 0.09, 0.69);
    section.quadraticCurveTo(-lip, 0.73, -lip, 0.84);
    section.lineTo(-lip, lid);
    section.lineTo(-back, lid);
    section.closePath();
    if (sign > 0) bore(section, 0.22, 0.13, 0.115);
    plate(cut, section, [inner, polished], 0.08, x, 0, 0).rotation.y = Math.PI / 2;
    // External end flanges stiffen the detachable plates. Hidden front/upper
    // portions are restored along with the rest of the shell in exterior view.
    const flangeX = x + 0.04 + sign * 0.055;
    for (const z of [back + 0.025, front - 0.025]) {
      const group = z < 0 ? chamber : closed;
      block(group, flangeX, (floor + lid) / 2, z, 0.08, lid - floor, 0.135, outer);
      for (const y of [-1.27, -0.62, 0.03, 0.68, 1.30]) {
        screw(group, flangeX + sign * 0.052, y, z, [sign, 0, 0]);
      }
    }
    block(chamber, flangeX, floor + 0.06, -0.06, 0.08, 0.13, front - back, outer);
  }

  const portXs = [-1.31, 1.52];
  const portZ = -1.08;
  function cover(parent, edge) {
    // Shape x/-z becomes world x/z when rotated flat; both case modes have
    // actual bores, so the inside of each connector opens into the chamber.
    for (const [y, depth, material, extension] of [
      [lid - 0.018, 0.031, gasket, 0.025],
      [lid + 0.013, 0.105, [outer, polished], 0.072],
    ]) {
      const forward = parent === cut ? edge : edge + extension;
      const panel = rectangle(left - extension, -forward, right + extension, -back + extension);
      portXs.forEach(x => bore(panel, x, -portZ, 0.205));
      plate(parent, panel, material, depth, 0, y, 0, material === gasket ? 0 : 0.012)
        .rotation.x = -Math.PI / 2;
    }
  }
  cover(cut, lip);
  cover(closed, front);

  // The two vacuum lines are connected throughout. Each turns behind the
  // box, then drops through the bench to the pumping equipment below it.
  function annulus(x, y, z, profile, material) {
    const shape = profile.map(([radius, height]) => new THREE.Vector2(radius, height));
    return part(chamber, new THREE.LatheGeometry(shape, 48), material, x, y, z);
  }
  const pumpTube = steel(0xa2b5bd, 0.24, 0.70);
  const bellows = steel(0x7f8f94, 0.42, 0.67);
  for (const x of portXs) {
    annulus(x, lid + 0.117, portZ, [
      [0.205, 0], [0.273, 0], [0.273, 0.035], [0.232, 0.066],
      [0.228, 0.37], [0.26, 0.405], [0.326, 0.405], [0.326, 0.479],
      [0.28, 0.479], [0.268, 0.466], [0.218, 0.466], [0.205, 0.447], [0.205, 0],
    ], polished);
    const portLabel = lettering(x === portXs[0] ? '抽气 1' : '抽气 2', {
      width: 192, height: 64, ink: '#e7ece7', background: '#304855',
    });
    // A curved identification band follows the welded neck, below the flange.
    part(chamber, new THREE.CylinderGeometry(0.2308, 0.2325, 0.142, 40, 1, true,
      -1.02, 2.04), portLabel, x, lid + 0.358, portZ);
    const joint = lid + 0.596;
    annulus(x, joint, portZ, [
      [0.192, -0.015], [0.283, -0.015], [0.283, 0.012], [0.192, 0.012], [0.192, -0.015],
    ], copper);
    annulus(x, joint + 0.013, portZ, [
      [0.181, 0], [0.326, 0], [0.326, 0.070], [0.239, 0.070],
      [0.200, 0.103], [0.188, 0.154], [0.181, 0.154], [0.181, 0],
    ], polished);
    for (let i = 0; i < 6; i++) {
      const angle = i * Math.PI / 3;
      screw(chamber, x + 0.294 * Math.cos(angle), joint + 0.10, portZ + 0.294 * Math.sin(angle));
    }

    const bendRadius = 0.305, flexLength = 0.32, tubeRadius = 0.188;
    const bendY = joint + 0.166;
    const firstBendZ = portZ - bendRadius;
    const returnBendZ = firstBendZ - flexLength;
    const downpipeZ = returnBendZ - bendRadius;
    for (const [z, startAngle] of [[firstBendZ, Math.PI / 2], [returnBendZ, 0]]) {
      const bend = new THREE.TorusGeometry(bendRadius, tubeRadius, 24, 28, Math.PI / 2);
      bend.rotateZ(startAngle);
      part(chamber, bend, pumpTube, x, bendY, z).rotation.y = Math.PI / 2;
    }
    const folds = [[tubeRadius, 0]];
    for (let i = 0; i < 6; i++) {
      folds.push([0.203, flexLength * (i + 0.20) / 6],
        [0.214, flexLength * (i + 0.45) / 6], [tubeRadius, flexLength * (i + 1) / 6]);
    }
    annulus(x, bendY + bendRadius, firstBendZ, folds, bellows).rotation.x = -Math.PI / 2;

    const tableY = -1.966, pipeBottom = tableY - 0.06;
    part(chamber, new THREE.CylinderGeometry(tubeRadius, tubeRadius,
      bendY - pipeBottom, 48, 1, true), pumpTube, x, (bendY + pipeBottom) / 2, downpipeZ);
    annulus(x, tableY, downpipeZ, [
      [tubeRadius, 0], [0.34, 0], [0.34, 0.064], [0.237, 0.064], [tubeRadius, 0.104],
    ], slate);
    for (const sign of [-1, 1]) screw(chamber, x + sign * 0.281, tableY + 0.079, downpipeZ);
    // Pipe clamp and standoff fixed to the back panel.
    const clampY = -0.39;
    block(chamber, x, clampY, (back + downpipeZ) / 2, 0.122, 0.13, back - downpipeZ, slate);
    annulus(x, clampY, downpipeZ, [
      [tubeRadius, -0.058], [0.213, -0.058], [0.213, 0.058], [tubeRadius, 0.058],
    ], polished);
  }
  for (const x of [-3.71, -2.80, -1.90, -1.00, -0.10, 0.80, 1.70, 2.60, 3.51]) {
    screw(chamber, x, lid + 0.134, back + 0.04);
    screw(closed, x, lid + 0.134, front - 0.04);
  }

  // Front access cover has one sealed inspection window. The gasket, the
  // machined flange and the glass all share a real opening in the metal.
  const windowX = 0.91, windowY = 0.06, windowRadius = 0.465;
  const frontPanel = rectangle(left + 0.065, floor + 0.12, right - 0.065, lid - 0.025);
  bore(frontPanel, windowX, windowY, windowRadius);
  plate(closed, frontPanel, [outer, polished], 0.08, 0, 0, front - 0.08, 0.015);
  const windowRim = new THREE.Shape();
  windowRim.absarc(0, 0, 0.615, 0, 2 * Math.PI);
  bore(windowRim, 0, 0, windowRadius);
  plate(closed, windowRim, polished, 0.085, windowX, windowY, front - 0.006, 0.011);
  const glass = new THREE.MeshPhysicalMaterial({
    color: 0x4d827d, transparent: true, opacity: 0.45, roughness: 0.14, metalness: 0.25,
    clearcoat: 1, depthWrite: false, side: THREE.DoubleSide,
  });
  part(closed, new THREE.CircleGeometry(windowRadius, 64), glass, windowX, windowY, front + 0.006);
  for (let i = 0; i < 10; i++) {
    const angle = i * Math.PI / 5;
    screw(closed, windowX + 0.556 * Math.cos(angle), windowY + 0.556 * Math.sin(angle),
      front + 0.092, [0, 0, 1]);
  }
  const nameX = -1.87, nameY = 0.21;
  const plaque = rectangle(-1.08, -0.188, 1.08, 0.188, 0.039);
  plate(closed, plaque, polished, 0.030, nameX, nameY, front + 0.003, 0.006);
  const name = lettering('双盘分子束选速器', {
    width: 640, height: 112, ink: '#e8e9e2', background: '#283943',
  });
  part(closed, new THREE.PlaneGeometry(1.93, 0.302), name, nameX, nameY, front + 0.034);
  const rivet = new THREE.SphereGeometry(0.028, 12, 8);
  for (const side of [-1, 1]) {
    const pin = part(closed, rivet, polished, nameX + side * 1.012, nameY, front + 0.031);
    pin.scale.z = 0.45;
  }
  // The long removable face has raised longitudinal stiffeners.
  for (const y of [-1.18, 1.02]) {
    block(closed, midpoint, y, front + 0.025, right - left - 0.36, 0.094, 0.072, outer);
  }
  installFasteners();

  function setCutaway(enabled) {
    cut.visible = enabled;
    closed.visible = !enabled;
  }
  setCutaway(true);
  return { setCutaway };
}
