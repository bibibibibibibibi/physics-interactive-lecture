// Enlarged O–C–O tracers in the optically transparent sample. The displayed
// speed and size are illustrative; the equilibrium EOS sets the phase amounts.
export function createGasMolecules(THREE, parent, {bore, floorY}) {
  const count = 28;
  const bond = .042, carbonRadius = .030, oxygenRadius = .025;
  const extent = bond + oxygenRadius;
  const ball = new THREE.SphereGeometry(1, 12, 8);
  function atoms(name, color, emission, capacity) {
    const coating = new THREE.MeshStandardMaterial({
      color, emissive: emission, roughness: .35, metalness: .15,
    });
    const mesh = new THREE.InstancedMesh(ball, coating, capacity);
    mesh.name = name;
    mesh.frustumCulled = false;
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    mesh.count = 0;
    parent.add(mesh);
    return mesh;
  }
  const carbon = atoms('CO₂ · C', 0x435057, 0x111a1e, count);
  const oxygen = atoms('CO₂ · O', 0xb64c38, 0x33140f, count * 2);

  // A repeatable starting distribution keeps the molecules from jumping when
  // the user scrubs the piston or switches views. Scatter times are independent.
  let seed = 0x58a5bc9;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return (seed + .5) / 4294967296;
  }
  function unitVector() {
    const z = 2 * random() - 1;
    const phi = random() * 2 * Math.PI, r = Math.sqrt(1 - z * z);
    return new THREE.Vector3(r * Math.cos(phi), z, r * Math.sin(phi));
  }
  const tracers = Array.from({length: count}, () => {
    const radius = Math.sqrt(random()) * (bore - extent);
    const phi = random() * 2 * Math.PI;
    return {
      x: radius * Math.cos(phi), z: radius * Math.sin(phi), yFraction: random(),
      speed: .51 + .53 * random(), heading: unitVector(),
      axis: unitVector(), spin: unitVector(), omega: 1.25 + 2.5 * random(),
      freePath: -.64 * Math.log(random()),
    };
  });
  const transform = new THREE.Object3D();
  function place(mesh, index, x, y, z, radius) {
    transform.position.set(x, y, z);
    transform.scale.setScalar(radius);
    transform.updateMatrix();
    mesh.setMatrixAt(index, transform.matrix);
  }
  function advance(particle, distance, dt, radialLimit, freeHeight, density) {
    particle.freePath -= distance;
    if (particle.freePath <= 0) {
      // These schematic deflections represent collisions with other CO₂
      // molecules. A denser phase has a shorter typical free path.
      particle.heading.copy(unitVector());
      particle.spin.copy(unitVector());
      particle.freePath = -Math.log(random()) * .34 / density;
    }
    const direction = particle.heading;
    particle.x += distance * direction.x;
    particle.z += distance * direction.z;
    const r = Math.hypot(particle.x, particle.z);
    if (r > radialLimit) {
      const nx = particle.x / r, nz = particle.z / r;
      const dot = Math.max(0, direction.x * nx + direction.z * nz);
      direction.x -= 2 * dot * nx;
      direction.z -= 2 * dot * nz;
      particle.x = nx * (2 * radialLimit - r);
      particle.z = nz * (2 * radialLimit - r);
    }
    particle.yFraction += distance * direction.y / freeHeight;
    if (particle.yFraction < 0 || particle.yFraction > 1) {
      // A very thin vapour layer can be crossed more than once per frame.
      const period = (particle.yFraction % 2 + 2) % 2;
      particle.yFraction = period <= 1 ? period : 2 - period;
      if (period > 1) direction.y *= -1;
    }
    particle.axis.applyAxisAngle(particle.spin, particle.omega * dt);
  }

  function update(state, {height, gasBottom, dt = 0}) {
    const gasHeight = height - gasBottom;
    const vaporShare = state.liquidMoleFraction == null
      ? (state.phase === 'liquid' || state.phase === 'bubble' ? 0 : 1)
      : 1 - state.liquidMoleFraction;
    const sampleVolume = state.phase === 'mixture' ? state.coexistence.vapor : state.v;
    // These are dilute-flight tracers. In a dense homogeneous sample their
    // visibility decreases continuously; it must not switch off on crossing
    // Tc along a path outside the coexistence dome. The fade is schematic.
    const thermalWidth = THREE.MathUtils.smoothstep(state.tr ?? 1, 1, 1.03);
    const visibility = THREE.MathUtils.smoothstep(sampleVolume,
      1 - .34 * thermalWidth, 1.10 + .48 * thermalWidth);
    const amount = count * THREE.MathUtils.clamp(vaporShare, 0, 1) * visibility;
    carbon.count = gasHeight > .00001 ? Math.ceil(amount) : 0;
    oxygen.count = 2 * carbon.count;
    if (!carbon.count) return false;

    const density = 1 / sampleVolume;
    const size = Math.min(1, gasHeight / (4 * extent)) *
      (1 - .18 * THREE.MathUtils.smoothstep(density, .5, 2));
    const margin = extent * size;
    const radialLimit = bore - extent;
    const freeHeight = gasHeight - 2 * margin;
    const bottom = floorY + gasBottom + margin;
    const seconds = Math.min(Math.max(0, dt), .06);
    const thermalSpeed = Math.sqrt((273.15 + state.celsius) / 293.15);
    for (let i = 0; i < carbon.count; i++) {
      const p = tracers[i];
      if (seconds) advance(p, p.speed * thermalSpeed * seconds, seconds, radialLimit, freeHeight, density);
      const y = bottom + freeHeight * p.yFraction;
      // Change glyph size smoothly as a marker enters or leaves the sample.
      const scale = size * Math.cbrt(Math.min(1, amount - i));
      const offset = bond * scale;
      const dx = p.axis.x * offset, dy = p.axis.y * offset, dz = p.axis.z * offset;
      place(carbon, i, p.x, y, p.z, carbonRadius * scale);
      place(oxygen, 2*i, p.x + dx, y + dy, p.z + dz, oxygenRadius * scale);
      place(oxygen, 2*i+1, p.x - dx, y - dy, p.z - dz, oxygenRadius * scale);
    }
    carbon.instanceMatrix.needsUpdate = true;
    oxygen.instanceMatrix.needsUpdate = true;
    return seconds > 0;
  }
  return {update};
}
