import { railDrag } from './piston-drag.js';
import { createLabel, createTube } from './lab-visuals.js';
import { sampleStatistics, withUncertainty } from './measurement.js';

const gasConstant = 8.314462618;
const molarMass = 0.028;
const amount = 0.12;
const wallTravelPerLitre = 0.265;
const speedScale = 285;
const moleculeMass = molarMass / 6.02214076e23;
const binEdges = [0, 250, 500, 750, 1000, 1250, 1500, Infinity];

export function equilibriumGas(temperature, litres) {
  const oneAxisSpeed = Math.sqrt(gasConstant * temperature / molarMass);
  return {
    pressure: amount * gasConstant * temperature / litres,
    componentSpread: oneAxisSpeed,
    rmsSpeed: Math.sqrt(3) * oneAxisSpeed,
  };
}

function seededRandom(seed) {
  return () => {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    return ((seed >>> 0) + 0.5) / 4294967296;
  };
}

function normal(random) {
  return Math.sqrt(-2 * Math.log(random())) * Math.cos(2 * Math.PI * random());
}

export default {
  id: 'gas-kinetic-theory',
  title: '气体压强与速率分布',
  summary: '用分子撞击壁面的动量变化测压，并与状态方程比较。',
  task: '点“下一次端壁碰撞”，比较金色分子入射与反射时的速度分量。连续观察两次，判断端壁受到的冲量如何改变方向。再固定温度，沿导轨拖动端壁，把容器从 6 L 压缩到 3 L，比较两次稳定后的压强。',
  model: '理想氮气，物质的量固定为 0.12 mol。每个点代表统计样本，初速度的三个分量从对应温度的高斯分布抽样。粒子与壁面作弹性碰撞，忽略分子之间的碰撞；改变参数后重建相应平衡样本。碰壁压强取两端面的平均并换算到实际单位，以各个样本分子在测量时段内的累计冲量估计压强标准误。单次冲量按一个氮分子的质量计算，正 x 方向由端壁 A 指向端壁 B。',
  camera: { position: [4.85, 3.55, 7.1], target: [0, -0.12, 0], framingAspect: 1.12 },
  legend: [
    { color: '#63dec9', label: '测压端壁和撞击提示' },
    { color: '#ffdd73', label: '追踪分子与入射速度' },
    { color: '#f4a3f2', label: '反射速度' },
    { color: '#78bbfc', label: '速率较低样本' },
    { color: '#ffba77', label: '速率较高样本' },
  ],
  controls: [
    { key: 'temperature', label: '温度', min: 200, max: 650, step: 10, value: 300, unit: 'K' },
    { key: 'volume', label: '容器体积', min: 3, max: 9, step: 0.5, value: 6, unit: 'L' },
    { key: 'samples', label: '统计样本数', min: 100, max: 400, step: 50, value: 250, unit: '个' },
  ],
  mount({ THREE, scene }) {
    const box = new THREE.Group();
    const container = new THREE.BoxGeometry(1, 1, 1);
    const edges = new THREE.EdgesGeometry(container);
    box.add(new THREE.LineSegments(edges, new THREE.LineBasicMaterial({ color: 0xabcce8, transparent: true, opacity: 0.62, toneMapped: false })));
    box.add(new THREE.Mesh(container, new THREE.MeshPhysicalMaterial({
      color: 0x94c4ed, transparent: true, opacity: 0.085, side: THREE.BackSide, depthWrite: false,
      roughness: 0.23, clearcoat: 0.9, metalness: 0.12, emissive: 0x183a66, emissiveIntensity: 0.17,
    })));
    scene.add(box);
    const metal = new THREE.MeshPhysicalMaterial({ color: 0x3c6285, metalness: 0.58, roughness: 0.32, clearcoat: 0.58 });
    const rim = new THREE.MeshStandardMaterial({ color: 0x94b5d7, metalness: 0.60, roughness: 0.39 });
    const chamberHalfHeight = 1.23;
    const spread = chamberHalfHeight * 2;
    function block(host, width, height, depth, x, y, z, material = metal) {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), material);
      mesh.position.set(x, y, z);
      host.add(mesh);
      return mesh;
    }
    for (const z of [-0.92, 0.92]) {
      block(scene, 5.34, 0.145, 0.19, 0, -1.49, z);
      block(scene, 5.30, 0.018, 0.050, 0, -1.406, z, rim);
    }
    for (const x of [-2.42, 2.42]) block(scene, 0.26, 0.15, 2.13, x, -1.62, 0);
    const supportBars = [];
    for (const y of [-chamberHalfHeight, chamberHalfHeight]) {
      for (const z of [-chamberHalfHeight, chamberHalfHeight]) {
        supportBars.push(block(scene, 1, 0.058, 0.058, 0, y, z));
      }
    }

    const endWalls = [-1, 1].map((side, index) => {
      const end = new THREE.Group();
      const wall = new THREE.Mesh(new THREE.PlaneGeometry(spread, spread), new THREE.MeshBasicMaterial({
        color: 0x63dec9, transparent: true, opacity: 0.09, side: THREE.DoubleSide, depthWrite: false, toneMapped: false,
      }));
      wall.rotation.y = Math.PI / 2;
      end.add(wall);
      for (const border of [-chamberHalfHeight, chamberHalfHeight]) {
        block(end, 0.083, 0.095, spread + 0.10, 0, border, 0, rim);
        block(end, 0.083, spread - 0.04, 0.095, 0, 0, border, rim);
        block(end, 0.20, 0.23, 0.22, 0, -1.34, border * 0.75);
        for (const y of [-chamberHalfHeight, chamberHalfHeight]) {
          const bolt = new THREE.Mesh(new THREE.SphereGeometry(0.034, 12, 8), rim);
          bolt.position.set(side * 0.061, y, border);
          end.add(bolt);
        }
      }
      for (const y of [-0.82, 0.82]) {
        end.add(createTube(THREE, [[side * 0.014, y, -1.08], [side * 0.014, y, 1.08]], { color: 0x63dec9, radius: 0.009, opacity: 0.42 }));
      }
      // Insulated handle fixed to the front stile, outside the gas volume.
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.064, 0.73, 32),
        new THREE.MeshStandardMaterial({ color: 0x46baa8, roughness: 0.43, metalness: 0.2 }));
      handle.position.set(side * 0.18, 0, chamberHalfHeight + 0.10);
      end.add(handle);
      for (const y of [-0.36, 0.36]) {
        block(end, 0.28, 0.092, 0.15, side * 0.098, y, chamberHalfHeight + 0.063, rim);
      }
      const pulse = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.012, 8, 34), new THREE.MeshBasicMaterial({
        color: 0x9ff9e7, transparent: true, opacity: 0, depthWrite: false, toneMapped: false,
      }));
      pulse.rotation.y = Math.PI / 2;
      pulse.renderOrder = 2;
      end.add(pulse, createLabel(THREE, `端壁 ${index === 0 ? 'A' : 'B'}`, { color: '#acf5e9', height: 0.30, position: [0, 1.53, 0] }));
      scene.add(end);
      return { end, pulse, handle, side, lastHit: -1 };
    });
    const dots = new THREE.InstancedMesh(
      new THREE.SphereGeometry(0.045, 12, 9),
      new THREE.MeshStandardMaterial({ roughness: 0.34, metalness: 0.16, emissive: 0x183351, emissiveIntensity: 0.34 }),
      400,
    );
    dots.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    dots.frustumCulled = false;
    scene.add(dots);
    const tracer = new THREE.Mesh(new THREE.SphereGeometry(0.086, 24, 16),
      new THREE.MeshBasicMaterial({ color: 0xffdd73, toneMapped: false }));
    const hitPoint = new THREE.Vector3();
    const incoming = new THREE.Vector3();
    const reflected = new THREE.Vector3();
    const arrows = [0xffdd73, 0xf4a3f2].map(color => {
      const arrow = new THREE.ArrowHelper(new THREE.Vector3(1, 0, 0), new THREE.Vector3(), 0.75, color);
      arrow.visible = false;
      scene.add(arrow);
      return arrow;
    });
    scene.add(tracer);
    const matrix = new THREE.Matrix4();
    const slow = new THREE.Color(0x3d98ee);
    const fast = new THREE.Color(0xff8e49);
    const particleColor = new THREE.Color();
    const bounds = [0, chamberHalfHeight, chamberHalfHeight];

    let gas;
    let particles = [];
    let counts = [];
    let meanSpeed = 0;
    let sampledRms = 0;
    let accumulatedTime = 0;
    let wallImpulse = 0;
    let pressureScale = 0;
    let collisions = 0;
    let conditions;
    let impact;
    let tracerHits = 0;
    let collisionSummary;

    function timeToEndWall() {
      const {position, velocity} = particles[0];
      return (Math.sign(velocity[0]) * bounds[0] - position[0]) / velocity[0];
    }

    function showImpact(particle, tHit) {
      // y or z may have bounced earlier within this same integration step.
      const v = particle.velocity.slice();
      const pos = particle.position.map((value, axis) => {
        const next = value + v[axis] * tHit;
        if (axis === 0) return Math.sign(v[0]) * bounds[0];
        if (Math.abs(next) <= bounds[axis]) return next;
        v[axis] = -v[axis];
        return Math.sign(next) * (2 * bounds[axis] - Math.abs(next));
      });
      tracerHits++;
      impact = v.map(component => component * speedScale);
      hitPoint.fromArray(pos);
      incoming.fromArray(v).normalize();
      reflected.copy(incoming);
      reflected.x *= -1;
      // Stop each arrow at the next edge if the hit lies close to a corner.
      for (const [index, dir] of [incoming, reflected].entries()) {
        const sign = index === 0 ? -1 : 1;
        let length = 0.78;
        for (let axis = 0; axis < 3; axis++) {
          const d = sign * dir.getComponent(axis);
          if (Math.abs(d) < 1e-8) continue;
          length = Math.min(length, (Math.sign(d) * bounds[axis] - pos[axis]) / d);
        }
        const arrow = arrows[index];
        arrow.position.copy(hitPoint);
        if (index === 0) arrow.position.addScaledVector(dir, -length);
        arrow.setDirection(dir);
        arrow.setLength(length, Math.min(0.16, length * 0.35), Math.min(0.1, length * 0.23));
        arrow.visible = length > 0.02;
      }
    }

    function paint() {
      for (let i = 0; i < particles.length; i++) dots.setMatrixAt(i, matrix.makeTranslation(...particles[i].position));
      dots.instanceMatrix.needsUpdate = true;
      tracer.position.fromArray(particles[0].position);
    }

    function update(values) {
      if (conditions?.temperature === values.temperature && conditions?.volume === values.volume && conditions?.samples === values.samples) return read();
      conditions = { ...values };
      impact = null;
      if (collisionSummary) collisionSummary.hidden = true;
      tracerHits = 0;
      for (const arrow of arrows) arrow.visible = false;
      gas = equilibriumGas(values.temperature, values.volume);
      bounds[0] = values.volume * wallTravelPerLitre;
      box.scale.set(...bounds.map(value => value * 2));
      for (const beam of supportBars) beam.scale.x = 2 * bounds[0];
      for (const wall of endWalls) {
        wall.end.position.x = wall.side * bounds[0];
        wall.lastHit = -1;
        wall.pulse.material.opacity = 0;
      }
      const boxVolume = 8 * bounds[0] * bounds[1] * bounds[2];
      // Convert from sample mass, model velocity and model volume to kilopascals.
      pressureScale = amount * molarMass * speedScale ** 2 * boxVolume / (values.samples * values.volume);
      const random = seededRandom(4561337);
      counts = binEdges.slice(1).map(() => 0);
      meanSpeed = 0;
      sampledRms = 0;
      particles = Array.from({ length: values.samples }, (_, i) => {
        const position = bounds.map(value => (2 * random() - 1) * value);
        const velocity = bounds.map(() => normal(random) * gas.componentSpread / speedScale);
        const speed = Math.hypot(...velocity) * speedScale;
        const bucket = binEdges.findIndex(edge => speed < edge) - 1;
        counts[bucket]++;
        meanSpeed += speed;
        sampledRms += speed ** 2;
        particleColor.copy(slow).lerp(fast, Math.min(1, Math.max(0, (speed - 400) / 285)));
        dots.setColorAt(i, particleColor);
        return { position, velocity, impulse: 0 };
      });
      meanSpeed /= particles.length;
      sampledRms = Math.sqrt(sampledRms / particles.length);
      accumulatedTime = wallImpulse = collisions = 0;
      dots.count = particles.length;
      dots.instanceColor.needsUpdate = true;
      paint();
      return read();
    }

    function frame(dt) {
      if (dt <= 0) return;
      if (collisionSummary && !collisionSummary.hidden) collisionSummary.hidden = true;
      const nextHit = timeToEndWall();
      if (nextHit <= dt) showImpact(particles[0], nextHit);
      accumulatedTime += dt;
      for (const particle of particles) {
        const { position, velocity } = particle;
        for (let axis = 0; axis < 3; axis++) {
          position[axis] += velocity[axis] * dt;
          const wall = bounds[axis];
          if (Math.abs(position[axis]) < wall) continue;
          if (axis === 0) {
            const impulse = 2 * Math.abs(velocity[axis]);
            wallImpulse += impulse;
            particle.impulse += impulse;
            collisions++;
            const wall = endWalls[position[axis] > 0 ? 1 : 0];
            if (accumulatedTime - wall.lastHit > 0.24) {
              wall.lastHit = accumulatedTime;
              wall.pulse.position.set(wall.side * 0.021, position[1], position[2]);
            }
          }
          position[axis] = Math.sign(position[axis]) * (2 * wall - Math.abs(position[axis]));
          velocity[axis] *= -1;
        }
      }
      for (const { pulse, lastHit } of endWalls) {
        const fraction = Math.min(1, (accumulatedTime - lastHit) / 0.22);
        pulse.scale.setScalar(0.6 + fraction * 1.3);
        pulse.material.opacity = 0.81 * (1 - fraction) ** 1.4;
      }
      paint();
    }

    function read() {
      const endArea = 4 * bounds[1] * bounds[2];
      const measured = accumulatedTime >= 1.5 ?
        pressureScale * wallImpulse / (2 * endArea * accumulatedTime) : null;
      // Repeat collisions of one ballistic molecule are correlated. Estimate
      // uncertainty across independent molecules, including those with zero hits.
      const squares = particles.reduce((sum, p) => sum + p.impulse ** 2, 0);
      const impulseStats = sampleStatistics(particles.length, wallImpulse, squares);
      const pressureStdError = measured === null || impulseStats.standardError === null ? null
        : pressureScale * particles.length * impulseStats.standardError / (2 * endArea * accumulatedTime);
      const wall = impact && (impact[0] > 0 ? 'B' : 'A');
      const signed = value => (value >= 0 ? '+' : '−') + Math.abs(value).toFixed(0);
      return [
        { label: '状态方程压强', value: gas.pressure.toFixed(2) + ' kPa' },
        { label: '碰壁测得压强（均值 ± 标准误）', value: measured === null ? '等待采样' : withUncertainty(measured, pressureStdError, 2) + ' kPa' },
        { label: '两端壁碰撞数', value: String(collisions) },
        { label: '追踪分子最近碰壁', value: impact ? '第 ' + tracerHits + ' 次 · 端壁 ' + wall : '尚未到达端壁' },
        { label: '碰前 → 碰后 vₓ', value: impact ? signed(impact[0]) + ' → ' + signed(-impact[0]) + ' m/s' : '—' },
        { label: '切向速度 (vy, vz)', value: impact ? '(' + signed(impact[1]) + ', ' + signed(impact[2]) + ') m/s' : '—' },
        { label: '单分子给端壁的冲量 Jₓ', value: impact ? (2 * moleculeMass * impact[0] / 1e-23).toFixed(2) + ' × 10⁻²³ N·s' : '—' },
        { label: '样本平均速率', value: meanSpeed.toFixed(0) + ' m/s' },
        { label: '样本方均根速率', value: sampledRms.toFixed(0) + ' m/s' },
        { label: '理论方均根速率', value: gas.rmsSpeed.toFixed(0) + ' m/s' },
      ];
    }

    function histogram() {
      return counts.map((count, index) => ({
        label: index === counts.length - 1 ? '≥' + binEdges[index] : binEdges[index] + '–' + binEdges[index + 1],
        value: count,
      }));
    }
    function connect({ applyValues, viewport, camera, canvas, instrument }) {
      for (const { end, handle, side } of endWalls) {
        const anchor = () => handle.getWorldPosition(new THREE.Vector3());
        instrument({
          name: '端壁 ' + (side < 0 ? 'A' : 'B'), hint: '沿导轨推拉，两端壁同步移动',
          object: end, anchor, axis: [side, 0, 0], key: 'volume',
          value: () => conditions.volume.toFixed(1) + ' L · ' + gas.pressure.toFixed(2) + ' kPa',
          onStart({ event, hit }) {
            const displacement = railDrag({ THREE, canvas, camera, axis: new THREE.Vector3(side, 0, 0),
              origin: hit?.point ?? anchor(), event });
            return { displacement, volume: conditions.volume };
          },
          onDrag(action) {
            const next = action.start.volume + action.start.displacement(action) / wallTravelPerLitre;
            const volume = THREE.MathUtils.clamp(Math.round(next * 2) / 2, 3, 9);
            if (volume !== conditions.volume) applyValues({ volume });
          },
        });
      }
      collisionSummary = document.createElement('output');
      collisionSummary.hidden = true;
      collisionSummary.className = 'experiment-legend';
      collisionSummary.setAttribute('aria-label', '本次碰撞');
      viewport.after(collisionSummary);
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'lab-control';
      button.textContent = '下一次端壁碰撞';
      const playback = document.getElementById('toggle-motion');
      playback.parentElement.after(button);
      playback.addEventListener('click', () => {
        if (playback.getAttribute('aria-pressed') === 'false') collisionSummary.hidden = true;
      });
      button.addEventListener('click', () => {
        if (playback.getAttribute('aria-pressed') !== 'true') playback.click();
        // Move the whole sample, including the pressure accumulator, to the same event.
        let remaining = timeToEndWall() + 1e-8;
        while (remaining > 0) {
          const dt = Math.min(remaining, 0.035);
          frame(dt);
          remaining -= dt;
        }
        applyValues({});
        const [vx] = impact;
        const side = vx > 0 ? 'B' : 'A';
        collisionSummary.textContent = '端壁 ' + side + '　vₓ ' + Math.round(vx) + ' → ' + Math.round(-vx) +
          ' m/s　Jₓ ' + (2 * moleculeMass * vx / 1e-23).toFixed(2) + ' × 10⁻²³ N·s';
        collisionSummary.hidden = false;
      });
    }

    return { update, frame, read, histogram, connect, reset() { conditions = null; } };
  },
};
