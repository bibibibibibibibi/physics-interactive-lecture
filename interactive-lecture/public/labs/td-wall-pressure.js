import { graph, station } from './td-workbench.js';
import { gasBench, numericFallback, particles, randomSequence, scientific } from './td-gas-bench.js';

const mass = .028 / 6.02214076e23; // kg, one nitrogen molecule
const area = 1e-4; // m²
const secondsPerTick = 30e-6;

export function wallPressure({ direction, speed, density, angle, distribution }, seconds = 0) {
  const n = density * 1e25;
  const six = direction === 'six';
  const theta = six ? 0 : angle * Math.PI / 180;
  const flux = n * speed / (six ? 6 : 4);
  // In the continuous model the angular distribution at the wall is weighted by cos θ.
  // Half the molecules travel at v/2 and half at 3v/2. Encounters
  // select them 1:3, so the mean speed in the incident beam is 1.25v.
  const mixed = distribution === 'pair';
  const wallSpeed = speed * (mixed ? 1.25 : 1);
  const meanImpulse = 2 * mass * wallSpeed * (six ? 1 : 2 / 3);
  const pressure = flux * meanImpulse;
  const count = flux * area * seconds;
  return { theta, flux, pressure, wallSpeed, meanImpulse, count, impulse: count * meanImpulse,
    singleImpulse: 2 * mass * speed * Math.cos(theta) };
}

function readings(values, seconds) {
  const { flux, pressure, wallSpeed, meanImpulse, count, impulse, singleImpulse } = wallPressure(values, seconds);
  const rows = [
    { label: '碰壁通量', value: scientific(flux, 3) + ' m⁻²·s⁻¹', primary: true },
    { label: '压强', value: (pressure / 1000).toFixed(2) + ' kPa' },
    { label: '平均法向冲量', value: scientific(meanImpulse) + ' N·s' },
    { label: '体内平均速率', value: values.speed + ' m/s' },
    { label: '壁面平均速率', value: wallSpeed.toFixed(1) + ' m/s' },
    { label: '速率平方平均', value: (values.speed*wallSpeed).toFixed(0) + ' m²/s²' },
    { label: '计时', value: (seconds * 1e6).toFixed(1) + ' μs' },
    { label: '预计碰壁次数', value: scientific(count) },
    { label: '累计冲量', value: scientific(impulse) + ' N·s' },
  ];
  if (values.focus === 'impact') {
    rows.push({ label: '示例速率', value: values.speed + ' m/s' }, { label: '示例入射角', value: (values.direction === 'six' ? 0 : values.angle) + '°' },
      { label: '单次法向冲量', value: scientific(singleImpulse) + ' N·s' });
  }
  return rows;
}

function pressureGauge(T, bench) {
  const { cylinder, ring, group, screen, label, box, steel, chrome, brass, dark, ivory, enamel } = bench;
  const dial = group('机械压强表');
  dial.position.set(1.46, .64, .1);
  cylinder(.64, .34, 0, 0, 0, dark, 'z', dial, 88);
  cylinder(.65, .1, 0, 0, .17, steel, 'z', dial, 88);
  cylinder(.60, .03, 0, 0, .23, ivory, 'z', dial, 88);
  ring(.602, .035, 0, 0, .238, chrome, 'z', dial);
  label(1.18, 1.18, 0, 0, .25, dial).draw((ctx, w, h) => {
    ctx.translate(w / 2, h / 2);
    ctx.fillStyle = '#f7f5ed';
    ctx.beginPath();
    ctx.arc(0, 0, 320, 0, 2 * Math.PI);
    ctx.fill();
    ctx.fillStyle = ctx.strokeStyle = '#25343a';
    for (let i = 0; i <= 50; i++) {
      const phi = (.75 + i * .03) * Math.PI;
      const x = Math.cos(phi), y = Math.sin(phi);
      const r = i % 5 ? 274 : 251;
      ctx.lineWidth = i % 5 ? 3 : 6;
      ctx.beginPath();
      ctx.moveTo(x * r, y * r);
      ctx.lineTo(296 * x, 296 * y);
      ctx.stroke();
      if (i % 5 === 0) {
        ctx.font = '600 38px system-ui,sans-serif';
        ctx.fillText(i * 12, 211 * x, 211 * y);
      }
    }
    ctx.font = '500 45px system-ui,sans-serif';
    ctx.fillText('kPa', 0, 136);
  });
  const needle = group('压强指针', dial);
  box(.58, .025, .012, .204, 0, .271, new T.MeshBasicMaterial({ color: 0xc53423 }), needle);
  cylinder(.05, .055, 0, 0, .28, brass, 'z', dial);
  cylinder(.103, .47, 1.46, -.142, .1, brass);
  cylinder(.131, .125, 1.46, -.25, .1, chrome, 'y', undefined, 6);
  box(1.17, .81, .91, 1.46, -.74, .08, enamel);
  for (const x of [1.05, 1.87]) cylinder(.108, .457, x, -1.3515, .08, steel);
  const meter = screen(.99, .44, 1.46, -.69, .58);
  for (const x of [1.02, 1.90]) cylinder(.036, .018, x, -1.045, .54, chrome, 'z');
  return pressure => {
    needle.rotation.z = (1.25 - 1.5 * pressure / 6e5) * Math.PI;
    meter('压强  /  kPa', (pressure / 1000).toFixed(2));
  };
}

// The transparent cell is scaled so that the 0.92-wide pad represents 1 cm.
const bounds = [[-1.97, .60], [-1.04, 1.33], [-.89, .89]];
const centre = [.60, .17, 0];
function chamber(T, bench) {
  const { box, cylinder, ring, group, mesh, steel, chrome, brass, dark, glass, enamel } = bench;
  const cell = group('透明测压盒');
  for (const y of [-1.12, 1.41]) {
    box(2.82, .13, 2.02, -.685, y, 0, enamel, cell);
    box(2.85, .042, 2.05, -.685, y + Math.sign(y) * .059, 0, steel, cell);
    for (const x of [-1.93, .56]) for (const z of [-.87, .87]) {
      cylinder(.06, .035, x, y + .086, z, chrome, 'y', cell, 6);
    }
  }
  for (const x of [-2.015, .645]) {
    box(.025, 2.42, 1.89, x, .145, 0, glass, cell);
    for (const z of [-.944, .944]) {
      cylinder(.047, 2.43, x, .145, z, steel, 'y', cell);
      for (const y of [-.98, 1.27]) cylinder(.069, .14, x, y, z, brass, 'y', cell);
      cylinder(.088, .397, x, -1.382, z * .77, dark, 'y', cell);
      cylinder(.125, .055, x, -1.55, z * .77, steel, 'y', cell);
    }
  }
  box(2.65, 2.42, .022, -.685, .145, .944, glass, cell);
  box(2.65, 2.42, .035, -.685, .145, -.944, enamel, cell);
  // A calibrated backdrop makes straight paths and glancing impacts visible.
  const scale = bench.label(2.57, 2.37, -.685, .145, -.924, cell);
  scale.draw((ctx, w, h) => {
    ctx.fillStyle = '#172f39';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#416069';
    for (let x = w / 2 % 57.3; x < w; x += 57.3) ctx.fillRect(x, 0, 1.2, h);
    for (let y = h / 2 % 57.3; y < h; y += 57.3) ctx.fillRect(0, y, w, 1.2);
  });
  const pad = new T.MeshStandardMaterial({ color: 0xe9a84b, metalness: .46, roughness: .34, emissive: 0xdf7414 });
  const target = group('探测壁', cell);
  box(.036, .92, .92, .647, .17, 0, pad, target);
  box(.093, 1.04, 1.04, .702, .17, 0, brass, target);
  for (const side of [-1, 1]) {
    box(.06, 1.04, .044, .638, .17, side * .494, brass, cell);
    box(.06, .044, 1.04, .638, .17 + side * .494, 0, brass, cell);
  }
  for (const side of [-1, 1]) for (const z of [-.42, .42]) {
    cylinder(.028, .017, .75, .17 + side * .42, z, chrome, 'x', cell, 6);
  }
  cylinder(.152, .142, .787, .17, 0, steel, 'x', cell);
  cylinder(.101, .21, .935, .17, 0, brass, 'x', cell, 6);
  const hose = new T.CatmullRomCurve3([[1, .17, 0], [1.13, .12, 0], [1.21, -.12, .1], [1.46, -.14, .1]]
    .map(p => new T.Vector3(...p)));
  mesh(new T.TubeGeometry(hose, 32, .047, 12, false), chrome, 0, 0, 0, cell);
  const pulse = ring(.3, .015, .587, .17, 0, new T.MeshBasicMaterial({ color: 0xffdd72 }), 'x', cell);
  return (brightness, y, z) => {
    pulse.visible = brightness > .05;
    pulse.position.set(.587, y, z);
    pulse.scale.setScalar(1 - brightness * .89);
    pad.emissiveIntensity = .09 + .72 * brightness;
  };
}

function singleCollision(T, bench) {
  const layer = bench.group('单次弹性碰撞');
  const ball = bench.mesh(new T.SphereGeometry(.087, 32, 20),
    new T.MeshStandardMaterial({ color: 0xffad39, emissive: 0xff7200, emissiveIntensity: .31 }), ...centre, layer);
  const incoming = new T.ArrowHelper(new T.Vector3(1, 0, 0), new T.Vector3(), 1, 0xffb335, .16, .095);
  const outgoing = new T.ArrowHelper(new T.Vector3(-1, 0, 0), new T.Vector3(), 1, 0x5ef7eb, .16, .095);
  layer.add(incoming, outgoing);
  const normal = new T.Line(new T.BufferGeometry().setFromPoints([
    new T.Vector3(-1.85, .17, 0), new T.Vector3(...centre)]),
    new T.LineDashedMaterial({ color: 0xf6f4d4, dashSize: .065, gapSize: .05 }));
  normal.computeLineDistances();
  layer.add(normal);
  let x = 1, y = 0, length = 1;
  return {
    set(active, theta) {
      layer.visible = active;
      x = Math.cos(theta);
      y = Math.sin(theta);
      length = Math.min(2.25, 1.06 / Math.max(y, .01));
      incoming.setDirection(new T.Vector3(x, y, 0));
      incoming.position.set(.54 - x * length, .17 - y * length, 0);
      outgoing.setDirection(new T.Vector3(-x, y, 0));
      outgoing.position.set(.54, .17, 0);
      incoming.setLength(length, .17, .1);
      outgoing.setLength(length, .17, .1);
    },
    draw(distance) {
      const along = (distance + length * .36) % (length * 2) - length;
      ball.position.set(.54 - Math.abs(along) * x, .17 + along * y, 0);
      ball.material.color.set(along < 0 ? 0xffb335 : 0x5ef7eb);
      return Math.max(0, 1 - Math.abs(along) / .41);
    },
  };
}

function folded(start, travel, [low, high]) {
  const length = high - low;
  const d = (start - low + travel) % (2 * length);
  return low + length - Math.abs((d < 0 ? d + 2 * length : d) - length);
}

function chartData({ density, speed }) {
  return { curves:[v => density * v / 600, v => density * v / 400], x:speed, cursor:speed + ' m/s' };
}

const experiment = {
  chart: {
    title: '单位面积碰壁通量', xLabel: '平均速率 / (m/s)', yLabel: '通量 / (10²⁷ m⁻²·s⁻¹)',
    xTicks: [0, 200, 400, 600, 800], yTicks: [0, 3, 6, 9],
    legend: ['六向等概率', '各向同性'],
    note: '同样的速率与数密度下，连续方向的通量是六向模型的 1.5 倍。平均法向冲量变为三分之二。',
  },
  presets: [
    ['六向碰壁', { direction:'six', focus:'gas', angle:0 }], ['各向同性', { direction:'isotropic', focus:'gas', angle:45 }],
    ['正入射', { direction:'six', focus:'impact', angle:0 }], ['斜入射', { direction:'isotropic', focus:'impact', angle:60 }],
  ],
  id: 'td-wall-pressure',
  camera: { position: [3.3, 2.1, 8.6], target: [0, -.12, 0], zoom: 1.32, framingAspect: 1.04 },
  presentation: { environment: false },
  task: '先记录六向模型的通量和压强。保持速率与数密度不变，切换到各向同性，比较每次碰撞平均传给壁面的冲量。选择「单次碰撞」观察斜入射。',
  model: '速率分组与方向独立。可选等速或两组各半，两组的速率分别为平均速率的 0.5 倍和 1.5 倍。取平均速率 200 m/s 可复现第 8 页。六向指沿三条坐标轴的正、负方向等概率运动。探测面积为 1 cm²。六向与各向同性的通量分别为 nv/6、nv/4，理想弹性碰撞传给壁面的法向冲量为 2mv cos θ。抵达壁面的分子按法向速度加权，v 表示平均速率。压强为 nm⟨v²⟩/3。单次演示用平均速率的测试分子，示例角度不影响总体统计。计数和累计冲量为理论期望，粒子经抽样放大，播放一秒对应 30 微秒。改变条件重新计时。',
  legend: [{ label: '等速组或慢组', color: '#61dbea' }, { label: '快组', color: '#f09ccc' }, { label: '探测壁与入射分子', color: '#efaa38' },
    { label: '反射方向', color: '#5ef7be' }],
  controls: [
    { key: 'direction', label: '方向分布', value: 'six', options: [
      { value: 'six', label: '六向等概率' }, { value: 'isotropic', label: '各向同性' }] },
    { key: 'distribution', label: '速率分组', value: 'single', options: [
      { value: 'single', label: '单一速率' }, { value: 'pair', label: '快慢各半（1∶3）' }] },
    { key: 'speed', label: '平均速率', min: 200, max: 800, value: 500, step: 10, unit: 'm/s' },
    { key: 'density', label: '数密度', min: .5, max: 4.5, value: 2.7, step: .1, digits: 1, unit: '×10²⁵ m⁻³' },
    { key: 'focus', label: '观察内容', value: 'gas', options: [
      { value: 'gas', label: '气室全体' }, { value: 'impact', label: '单次碰撞' }] },
    { key: 'angle', label: '示例入射角', min: 0, max: 75, value: 45, step: 5, unit: '°',
      visibleWhen: ({direction,focus}) => direction !== 'six' && focus === 'impact' },
  ],
  mount(context) {
    const T = context.THREE, bench = gasBench(context, '氮气 · 分子碰壁测压盒');
    const setPressure = pressureGauge(T, bench);
    const pulse = chamber(T, bench);
    const collision = singleCollision(T, bench);
    const random = randomSequence(2026);
    const sample = Array.from({ length: 270 }, (_, i) => {
      const start = bounds.map(([a, b]) => a + random() * (b - a));
      const u = 2 * random() - 1, phi = random() * Math.PI * 2, r = Math.sqrt(1 - u * u);
      return { start, six: [0, 1, 2].map(axis => axis === i % 3 ? i % 2 ? -1 : 1 : 0),
        isotropic: [u, r * Math.cos(phi), r * Math.sin(phi)] };
    });
    const dots = particles(T, bench.body, sample.length, .033, 0x51d9ed);
    const fast = particles(T, bench.body, sample.length / 2, .033, 0xf09ccc);
    const diagram = graph(experiment.chart);
    let panel, frameImpact, seconds = 0, glow = 0, hitY = .17, hitZ = 0, angleRow, signature;
    return {
      connect(api) {
        api.controls.maxPolarAngle = Math.PI * .55;
        let previousView;
        frameImpact = active => {
          const { camera, controls, showView } = api;
          if (!showView || active === Boolean(previousView)) return;
          if (active) {
            previousView = { position: camera.position.clone(), target: controls.target.clone() };
            showView('近看探测壁');
          } else {
            camera.position.copy(previousView.position);
            controls.target.copy(previousView.target);
            controls.update();
            previousView = undefined;
          }
        };
        angleRow = api.settings.querySelector('#setting-angle').closest('.lab-setting');
        const toggleImpact = () => api.applyValues({ focus: api.getValues().focus === 'gas' ? 'impact' : 'gas' });
        panel = station(api, {
          diagram, equation: 'p = Γ ⟨Δpₙ⟩', hint: '点击金色探测壁，切换单次碰撞',
          labels: [['通量 / m⁻²·s⁻¹', '#ffc19b'], ['压强 / kPa', '#a9d9ee'], ['平均冲量 / N·s', '#d5f1e6']],
          presets: experiment.presets.map(([name,values]) => [name,() => api.applyValues(values)]),
          slider: { max: 600, step: 10, title: '分子速率', move: offset => api.applyValues({ speed: offset + 200 }) },
          action: ['重新计时', () => { seconds = glow = 0; api.applyValues({}); }],
        });
        api.instrument({ name: '探测壁', hint: '切换单次碰撞与全体分子',
          object: bench.body.getObjectByName('探测壁'), onClick: toggleImpact });
      },
      reset() { seconds = glow = 0; },
      update(values) {
        const next = JSON.stringify(values);
        if (next !== signature) seconds = glow = 0;
        signature = next;
        const { pressure, theta, flux, meanImpulse } = wallPressure(values);
        const { direction, speed, density, focus } = values;
        const impact = focus === 'impact', six = direction === 'six';
        frameImpact(impact);
        const chart = chartData(values);
        diagram.plot(...chart.curves);
        diagram.point(chart.x, chart.cursor);
        panel.show([scientific(flux, 3), (pressure / 1000).toFixed(2), scientific(meanImpulse)],
          impact ? '入射角 ' + (six ? 0 : values.angle) + '°' : '数密度 ' + density + '×10²⁵ m⁻³',
          speed - 200, '速率 ' + speed + ' m/s', (impact ? 2 : 0) + (six ? 0 : 1));
        if (angleRow) angleRow.hidden = values.direction === 'six' || values.focus !== 'impact';
        setPressure(pressure);
        collision.set(values.focus === 'impact', theta);
        return readings(values, seconds);
      },
      frame(dt, elapsed, values) {
        seconds += dt * secondsPerTick;
        const travel = values.speed * seconds * 92;
        if (values.focus === 'impact') {
          dots.finish(0);fast.finish(0);
          pulse(collision.draw(travel), .17, 0);
          return;
        }
        const n = Math.round(values.density * 60);
        const mixed = values.distribution === 'pair';
        let slowCount = 0, fastCount = 0;
        glow = Math.max(0, glow - dt * 3.6);
        for (let i = 0; i < n; i++) {
          const quick = mixed && i >= n / 2;
          const ratio = mixed ? quick ? 1.5 : .5 : 1;
          const distance = travel * ratio;
          const step = dt * secondsPerTick * values.speed * 92 * ratio;
          const start = sample[i].start, v = sample[i][values.direction];
          const x = folded(start[0], distance * v[0], bounds[0]);
          const y = folded(start[1], distance * v[1], bounds[1]);
          const z = folded(start[2], distance * v[2], bounds[2]);
          if(quick)fast.put(fastCount++,x,y,z);else dots.put(slowCount++,x,y,z);
          if (!step || !v[0] || .6 - x > step * Math.abs(v[0])) continue;
          const before = folded(start[0], (distance - step) * v[0], bounds[0]);
          if (.6 - before + .6 - x > step * Math.abs(v[0]) + 1e-9) continue;
          const hit = distance - (.6 - x) / Math.abs(v[0]);
          const yy = folded(start[1], hit * v[1], bounds[1]), zz = folded(start[2], hit * v[2], bounds[2]);
          if (Math.abs(yy - .17) < .46 && Math.abs(zz) < .46) {
            glow = 1;
            hitY = yy;
            hitZ = zz;
          }
        }
        dots.finish(slowCount);fast.finish(fastCount);
        pulse(glow, hitY, hitZ);
      },
      read(values) { return readings(values, seconds); },
      dispose: bench.dispose,
    };
  },
};

export function showFallback(element) {
  return numericFallback(element, experiment, values => readings(values, secondsPerTick), chartData);
}
export default experiment;
