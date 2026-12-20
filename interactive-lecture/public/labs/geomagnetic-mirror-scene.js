import { globeTexture } from './earth-texture.js';
import { createLabel, createTube } from './lab-visuals.js';
import { atmosphericLatitude, ATMOSPHERIC_RADIUS as ATMOSPHERE, dipolePoint as pointAt } from './geomagnetic-mirror-physics.js';

const TAU = 2 * Math.PI;
const ACTIVE_FIELD = 0x68e3d1;
const BACKGROUND_FIELD = 0x77adf3;
const MIRROR = 0xffba79;
const CUTOFF = 0xa6c5ef;
const PARTICLE = 0xffeeb2;

function particleTexture(THREE) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 96;
  const ctx = canvas.getContext('2d');
  const halo = ctx.createRadialGradient(48, 48, 0, 48, 48, 47);
  halo.addColorStop(0, 'rgba(255,238,178,.9)');
  halo.addColorStop(0.22, 'rgba(255,215,126,.52)');
  halo.addColorStop(0.48, 'rgba(252,165,80,.16)');
  halo.addColorStop(1, 'rgba(252,165,80,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, 96, 96);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function fieldPath(shell, limit, longitude, samples = 112) {
  return Array.from({ length: samples + 1 }, (_, index) => pointAt(shell, limit * (2 * index / samples - 1), longitude));
}

export function createMirrorScene({ THREE, scene }) {
  const map = globeTexture(THREE);
  const earth = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 48), new THREE.MeshStandardMaterial({
    map, color: map ? 0xe4f1fa : 0x386891, roughness: 0.81, metalness: 0.02,
    emissive: 0x213e64, emissiveIntensity: 0.15,
  }));
  earth.rotation.y = -0.70; // Atlantic sector in the starting view; the north axis stays +y.
  const air = new THREE.Mesh(new THREE.SphereGeometry(ATMOSPHERE, 64, 40), new THREE.MeshBasicMaterial({
    color: 0x79b9ff, transparent: true, opacity: 0.17, side: THREE.BackSide, depthWrite: false, toneMapped: false,
  }));
  scene.add(earth, air);

  const equator = createTube(THREE, Array.from({ length: 104 }, (_, index) => {
    const angle = TAU * index / 104;
    return [1.055 * Math.cos(angle), 0, 1.055 * Math.sin(angle)];
  }), { color: 0xa2c7fe, radius: 0.008, closed: true, opacity: 0.70 });
  const equatorLabel = createLabel(THREE, '磁赤道', { color: '#d0e4ff', height: 0.25, position: [-1.03, -0.11, 0.90] });
  const northLabel = createLabel(THREE, '北', { height: 0.25, position: [0, 1.34, 0] });
  const southLabel = createLabel(THREE, '南', { height: 0.25, position: [0, -1.34, 0] });
  const poleMaterial = new THREE.MeshBasicMaterial({ color: 0xa2c7fe, toneMapped: false });
  const poleGeometry = new THREE.SphereGeometry(0.026, 18, 12);
  for (const direction of [-1, 1]) {
    const stem = createTube(THREE, [[0, direction * 1.012, 0], [0, direction * 1.18, 0]], {
      color: 0xa2c7fe, radius: 0.009, opacity: 0.74,
    });
    const post = new THREE.Mesh(poleGeometry, poleMaterial);
    post.position.y = direction * 1.18;
    scene.add(stem, post);
  }
  scene.add(equator, equatorLabel, northLabel, southLabel);

  const fieldGroup = new THREE.Group();
  const references = new THREE.Group();
  const activeField = new THREE.Group();
  fieldGroup.add(references, activeField);
  scene.add(fieldGroup);
  let lastShell = null;
  let lastBoundary;
  const clear = group => {
    for (const mesh of [...group.children]) {
      group.remove(mesh);
      mesh.geometry.dispose();
      mesh.material.dispose();
    }
  };
  function rebuild(shell, boundary) {
    clear(references);
    clear(activeField);
    const paths = [
      { angle: 0.72, ratio: 0.92 }, { angle: -0.83, ratio: 0.96 },
      { angle: 1.85, ratio: 0.82 }, { angle: -1.89, ratio: 0.86 }, { angle: Math.PI, ratio: 1 },
    ];
    for (const { angle, ratio } of paths) {
      const companion = shell * ratio;
      if (companion <= ATMOSPHERE) continue;
      const limit = atmosphericLatitude(companion);
      references.add(createTube(THREE, fieldPath(companion, limit, angle, 76), {
        color: BACKGROUND_FIELD, radius: 0.0065, opacity: 0.31, smooth: true, segments: 100,
      }));
    }
    activeField.add(createTube(THREE, fieldPath(shell, boundary, 0), {
      color: ACTIVE_FIELD, radius: 0.014, opacity: 0.96, smooth: true, segments: 144,
    }));
    lastShell = shell;
    lastBoundary = boundary;
  }

  const tangent = new THREE.Vector3();
  const planeVector = new THREE.Vector3();
  const center = new THREE.Vector3();
  const zAxis = new THREE.Vector3(0, 0, 1);
  const yAxis = new THREE.Vector3(0, 1, 0);
  function tangentAt(latitude) {
    const sine = Math.sin(latitude), cosine = Math.cos(latitude);
    return tangent.set(-3 * cosine * sine, cosine * cosine - 2 * sine * sine, 0).normalize();
  }

  // Reference vector at the magnetic equator, separate from the gyrating
  // particle. Its length is fixed so only the direction encodes pitch.
  const launch = new THREE.Group();
  const pivot = new THREE.Mesh(new THREE.SphereGeometry(.064, 20, 12),
    new THREE.MeshBasicMaterial({color:ACTIVE_FIELD, toneMapped:false}));
  const v0 = new THREE.Group();
  const headingInk = new THREE.MeshBasicMaterial({color:0xffda89, toneMapped:false});
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(.013,.013,.6,12), headingInk);
  shaft.position.y = .30;
  const head = new THREE.Mesh(new THREE.ConeGeometry(.065,.18,24), headingInk);
  head.position.y = .68;
  const caption = createLabel(THREE, 'α', {color:'#ffe6ae',height:.22});
  v0.add(shaft, head);
  launch.add(pivot, v0, caption);
  scene.add(launch);
  const singleParticle = new THREE.Group();
  scene.add(singleParticle);
  const buttonGeometry = new THREE.SphereGeometry(0.029, 22, 16);
  const makePoint = (color, caption, size) => {
    const group = new THREE.Group();
    const dot = new THREE.Mesh(buttonGeometry, new THREE.MeshBasicMaterial({ color, toneMapped: false }));
    const ring = new THREE.Mesh(new THREE.TorusGeometry(size, 0.006, 8, 48),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.86, depthWrite: false, toneMapped: false }));
    const label = caption ? createLabel(THREE, caption, { height: 0.23, position: [0.21, 0.13, 0.06] }) : null;
    group.add(dot, ring);
    if (label) group.add(label);
    singleParticle.add(group);
    return { group, dot, ring, label };
  };
  const northMirror = makePoint(MIRROR, '北侧镜点', 0.072);
  const southMirror = makePoint(MIRROR, '南侧镜点', 0.072);
  const pairedMirrorLabel = createLabel(THREE, '南北镜点', { height: 0.23, color: '#ffdbac' });
  const northBoundary = makePoint(CUTOFF, null, 0.048);
  const southBoundary = makePoint(CUTOFF, null, 0.048);
  const impactLabel = createLabel(THREE, '大气边界', { color: '#fbd6b0', height: 0.25 });
  singleParticle.add(impactLabel, pairedMirrorLabel);

  function place(point, shell, latitude, visible) {
    point.group.visible = visible;
    if (!visible) return;
    point.group.position.fromArray(pointAt(shell, latitude));
    point.ring.quaternion.setFromUnitVectors(zAxis, tangentAt(latitude));
  }

  const particle = new THREE.Group();
  const particleCore = new THREE.Mesh(new THREE.SphereGeometry(0.044, 24, 16),
    new THREE.MeshBasicMaterial({ color: PARTICLE, toneMapped: false }));
  particle.add(particleCore);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({
    map: particleTexture(THREE), transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending,
    depthWrite: false, toneMapped: false,
  }));
  glow.scale.setScalar(0.36);
  particle.add(glow);
  singleParticle.add(particle);

  const gyroGuide = new THREE.Mesh(new THREE.TorusGeometry(1, 0.020, 8, 64),
    new THREE.MeshBasicMaterial({ color: 0xffdb86, transparent: true, opacity: 0.52, depthWrite: false, toneMapped: false }));
  singleParticle.add(gyroGuide);
  const tailGeometry = new THREE.CylinderGeometry(1, 1, 1, 8);
  const tailMaterial = new THREE.MeshBasicMaterial({
    color: 0xffffff, transparent: true, opacity: 0.75, depthWrite: false, toneMapped: false,
  });
  const tail = new THREE.InstancedMesh(tailGeometry, tailMaterial, 15);
  tail.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  tail.frustumCulled = false;
  singleParticle.add(tail);
  const samplePositions = Array.from({ length: 15 }, () => new THREE.Vector3());
  const scratch = new THREE.Object3D();
  const span = new THREE.Vector3();
  const color = new THREE.Color();
  const oldTeal = new THREE.Color(0x255176);
  const mint = new THREE.Color(0xa0f9e3);
  let sampleCount = 0;
  let nextSample = 0;
  let sampleClock = 0;
  let lastTrailVersion;
  let previousBounces = 0;
  let flash = 0;

  function drawTrail(position, dt, version, visible, finished) {
    if (lastTrailVersion !== version || !visible) {
      sampleCount = nextSample = sampleClock = 0;
      lastTrailVersion = version;
    }
    tail.visible = visible;
    if (!visible) return;
    sampleClock += dt;
    if (!sampleCount || (!finished && sampleClock >= 0.046)) {
      samplePositions[nextSample].copy(position);
      nextSample = (nextSample + 1) % samplePositions.length;
      sampleCount = Math.min(samplePositions.length, sampleCount + 1);
      sampleClock = 0;
    }
    const oldest = (nextSample - sampleCount + samplePositions.length) % samplePositions.length;
    let drawn = 0;
    for (let index = 0; index < sampleCount; index++) {
      const a = samplePositions[(oldest + index) % samplePositions.length];
      const b = index + 1 < sampleCount ? samplePositions[(oldest + index + 1) % samplePositions.length] : position;
      const length = span.subVectors(b, a).length();
      if (length < 0.001) continue;
      const progress = (index + 1) / sampleCount;
      const width = 0.007 + 0.014 * progress;
      scratch.position.copy(a).lerp(b, 0.5);
      scratch.quaternion.setFromUnitVectors(yAxis, span.multiplyScalar(1 / length));
      scratch.scale.set(width, length * 1.015, width);
      scratch.updateMatrix();
      tail.setMatrixAt(drawn, scratch.matrix);
      tail.setColorAt(drawn, color.copy(oldTeal).lerp(mint, progress));
      drawn++;
    }
    tail.count = drawn;
    tail.instanceMatrix.needsUpdate = true;
    if (tail.instanceColor) tail.instanceColor.needsUpdate = true;
  }

  return {
    pivot, v0, head, activeField, northMirror, southMirror,
    update({
      shell, latitude, mirrorLatitude, boundaryLatitude, trapped, pitch, launchDirection,
      fieldVisible, gyroVisible, trailVisible, trailVersion, phase, bounces, finished, dt = 0,
      fieldRatio = 1, perpendicular = Math.sin(pitch * Math.PI / 180), showReference = true,
    }) {
      const boundary = boundaryLatitude ?? atmosphericLatitude(shell);
      const changedShell = shell !== lastShell || boundary !== lastBoundary;
      if (changedShell) {
        rebuild(shell, boundary);
        sampleCount = nextSample = sampleClock = 0;
      }
      references.visible = fieldVisible;
      launch.position.set(shell,0,0);
      const angle = pitch * Math.PI / 180;
      const hemisphere = showReference ? launchDirection : 1;
      v0.rotation.z = hemisphere === 1 ? -angle : angle - Math.PI;
      caption.position.set(.53 * Math.sin(angle)+.17, hemisphere * .53 * Math.cos(angle), .03);
      singleParticle.visible = showReference;
      if (!showReference) {
        sampleCount = nextSample = sampleClock = 0;
        lastTrailVersion = undefined;
        return;
      }

      const hasMirror = trapped && Number.isFinite(mirrorLatitude) && Math.abs(mirrorLatitude) <= boundary;
      const mirror = Math.abs(mirrorLatitude ?? 0);
      const closeMirrors = mirror < 0.065;
      const mirrorScale = Math.max(0.32, Math.min(1, mirror / 0.065));
      for (const [point, sign] of [[northMirror, 1], [southMirror, -1]]) {
        place(point, shell, sign * mirror, hasMirror);
        point.label.visible = !closeMirrors;
        point.label.position.set(0.18, sign * 0.31, 0.12);
        point.dot.scale.setScalar(mirrorScale);
        point.ring.scale.setScalar(mirrorScale);
      }
      pairedMirrorLabel.visible = hasMirror && closeMirrors;
      pairedMirrorLabel.position.set(shell - 0.16, 0.33, 0.10);
      place(northBoundary, shell, boundary, true);
      place(southBoundary, shell, -boundary, true);
      const cutoff = launchDirection < 0 ? -boundary : boundary;
      impactLabel.visible = !trapped;
      if (impactLabel.visible) {
        impactLabel.position.fromArray(pointAt(shell, cutoff)).addScaledVector(zAxis, 0.15);
        impactLabel.position.y += launchDirection < 0 ? -0.26 : 0.26;
        impactLabel.position.x += 0.33;
      }

      const shownLatitude = finished && !trapped ? cutoff : latitude;
      center.fromArray(pointAt(shell, shownLatitude));
      tangentAt(shownLatitude);
      planeVector.crossVectors(tangent, zAxis);
      const clearance = Math.max(0, center.length() - ATMOSPHERE);
      const radius = gyroVisible && !finished
        ? Math.min(clearance * 0.70, 0.20 * Math.max(0, perpendicular) / Math.max(1, fieldRatio))
        : 0;
      particle.position.copy(center)
        .addScaledVector(zAxis, radius * Math.cos(phase || 0))
        .addScaledVector(planeVector, radius * Math.sin(phase || 0));
      gyroGuide.visible = radius > 0.02;
      gyroGuide.position.copy(center);
      gyroGuide.quaternion.setFromUnitVectors(zAxis, tangent);
      gyroGuide.scale.setScalar(radius);

      if (bounces > previousBounces) flash = 1;
      previousBounces = bounces;
      flash = Math.max(0, flash - dt * 4.5);
      const highlighted = finished || (hasMirror && Math.abs(Math.abs(shownLatitude) - mirror) < 0.024);
      particleCore.scale.setScalar(highlighted ? 1.26 : 1);
      glow.scale.setScalar((highlighted ? 0.43 : 0.34) + 0.10 * flash);
      glow.material.opacity = highlighted ? 0.94 : 0.77 + 0.19 * flash;
      drawTrail(particle.position, dt, trailVersion, trailVisible, finished);
    },
  };
}
