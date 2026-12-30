import { graph, station } from './td-workbench.js';
import { gasBench, numericFallback, particles, randomSequence, scientific } from './td-gas-bench.js';

import { sampleSize, velocitySample } from './td-kinetics.js';
import { R as gasConstant, speedDensities, speedBand } from './td-speed-distribution.js';
export { speedDensities };
const molarMass = .028, numberDensity = 1e19;
const screenRadius = .12, gate = .001; // m, s
const sqrtPi = Math.sqrt(Math.PI);

export function beamReadings({ temperature, center, width, distance, diameter }) {
  const peak = Math.sqrt(2 * gasConstant * temperature / molarMass);
  const gasMean = 2 * peak / sqrtPi, beamMean = 3 * sqrtPi * peak / 4;
  const low = center - width / 2, high = center + width / 2;
  const { gasBand, beamBand, conditional } = speedBand(peak, low, high);
  const length = distance / 100, area = Math.PI * (diameter * 5e-7) ** 2;
  // The angular law is proportional to cos(theta) dOmega. A circular screen
  // subtends a cone and receives sin²(thetaMax) of the emitted molecules.
  const acceptance = screenRadius ** 2 / (screenRadius ** 2 + length ** 2);
  const count = numberDensity * gasMean * area / 4 * acceptance * beamBand * gate;
  return { peak, gasMean, beamMean, gasRms: peak*Math.sqrt(1.5), beamRms: peak*Math.SQRT2, low, high, gasBand, beamBand, conditional, count, acceptance,
    noise: Math.sqrt(count), fractionError: Math.sqrt(gasBand * (1 - gasBand) / sampleSize),
    early: length / high, late: length / low };
}

const intervalLabel = s => Number(s.low.toFixed(1)) + '–' + Number(s.high.toFixed(1)) + ' m/s';

function readings(values) {
  const state = beamReadings(values);
  const percent = fraction => (fraction * 100).toFixed(2) + '%';
  const rows = [
    { label: '束流平均速率', value: state.beamMean.toFixed(1) + ' m/s', primary: true },
    { label: '体内平均速率', value: state.gasMean.toFixed(1) + ' m/s' },
    { label: '体内方均根速率', value: state.gasRms.toFixed(1) + ' m/s' },
    { label: '束流方均根速率', value: state.beamRms.toFixed(1) + ' m/s' },
    { label: '平均平动能 · 体内 / 束流', value: '1.5 kT / 2 kT' },
    { label: '所选速率', value: intervalLabel(state) },
    { label: '体内区间平均速率', value: state.conditional.toFixed(2) + ' m/s' },
    { label: '体内区间占比', value: percent(state.gasBand) },
    { label: '束流区间占比', value: percent(state.beamBand) },
    { label: '轴向到达时段', value: (state.early * 1e3).toFixed(3) + '–' + (state.late * 1e3).toFixed(3) + ' ms' },
    { label: '屏接收比例', value: percent(state.acceptance) },
    { label: '每毫秒预计到达', value: scientific(state.count) + ' 个' },
    { label: '计数标准差', value: scientific(state.noise) + ' 个' },
    { label: '计数相对涨落', value: (100 / state.noise).toFixed(3) + '%' },
  ];
  if (values.space === 'shell') {
    const count = velocitySample.reduce((sum, dot) =>
      sum + Number(dot.u * state.peak >= state.low && dot.u * state.peak < state.high), 0);
    rows.push({ label: '壳内样本', value: count + ' / ' + sampleSize },
      { label: '抽样标准误', value: (state.fractionError * 100).toFixed(2) + ' 个百分点' });
  }
  return rows;
}



function distributionDisplay(bench) {
  const { box, cylinder, label, enamel, chrome, dark } = bench;
  box(4.03, .915, .45, 0, -1.068, .761, enamel);
  box(3.81, .80, .03, 0, -1.06, 1, dark);
  for (const x of [-1.94, 1.94]) for (const y of [-1.4, -.75]) cylinder(.024, .016, x, y, .99, chrome, 'z', undefined, 6);
  for (const x of [-1.58, 1.58]) cylinder(.133, .079, x, -1.54, .75, dark);
  const display = label(3.75, .737, 0, -1.056, 1.018);
  return state => display.draw((ctx, w, h) => {
    const left = 17, plot = 401, base = h - 25, maxSpeed = 1600;
    const gasColor = '#67dbed', beamColor = '#ffd070';
    const at = v => left + plot * v / maxSpeed;
    ctx.fillStyle = '#10272e';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#344e52';
    ctx.fillRect(at(state.low), 8, at(state.high) - at(state.low), base - 8);
    ctx.fillStyle = '#7b9399';
    ctx.fillRect(left, base, plot, 1.5);
    ctx.fillRect(left, 8, 1.5, base - 8);
    ctx.font = '500 16px system-ui,sans-serif';
    for (let v = 0; v <= maxSpeed; v += 400) {
      const x = at(v);
      ctx.fillStyle = '#7b9399';
      ctx.fillRect(x, base, 1.5, 5);
      ctx.fillStyle = '#adc7ca';
      ctx.fillText(v, x, h - 10);
    }
    for (const [i, key, color, name, mean] of [
      [0, 'gas', gasColor, '体内', state.gasMean], [1, 'beam', beamColor, '射束', state.beamMean],
    ]) {
      ctx.beginPath();
      ctx.strokeStyle = color;
      ctx.lineWidth = 3.4;
      for (let v = 0; v <= maxSpeed; v += 5) {
        const y = base - speedDensities(v, state.peak)[key] * 30700;
        if (v === 0) ctx.moveTo(at(v), y);
        else ctx.lineTo(at(v), y);
      }
      ctx.stroke();
      ctx.fillStyle = color;
      ctx.font = '600 25px system-ui,sans-serif';
      ctx.fillText(name + '   ' + mean.toFixed(1), 531, 55 + i * 39);
    }
    ctx.font = '500 18px system-ui,sans-serif';
    ctx.fillStyle = '#cee1dd';
    ctx.fillText('平均速率  /  m·s⁻¹', 531, 18);
  });
}

const originX = -.92, axisY = .305;
function flightTube(T, bench) {
  const { box, cylinder, ring, group, mesh, label, steel, chrome, brass, ivory, dark, glass, enamel } = bench;
  const real = group('薄壁小孔与飞行导轨');
  const chamber = group('平衡气室', real);
  for (const y of [axisY - .78, axisY + .78]) {
    box(1.23, .086, 1.54, -1.54, y, 0, steel, chamber);
    box(1.19, .036, 1.52, -1.54, y + .055, 0, enamel, chamber);
  }
  for (const x of [-2.102, -.976]) for (const z of [-.7, .7]) {
    cylinder(.042, 1.52, x, axisY, z, chrome, 'y', chamber);
    for (const sign of [-1, 1]) cylinder(.063, .1, x, axisY + .68 * sign, z, brass, 'y', chamber);
  }
  box(1.15, 1.48, .024, -1.54, axisY, .72, glass, chamber);
  box(1.15, 1.48, .024, -1.54, axisY, -.72, enamel, chamber);
  box(.026, 1.48, 1.44, -2.118, axisY, 0, glass, chamber);
  box(.043, 1.48, 1.44, -.968, axisY, 0, steel, chamber);
  cylinder(.16, .21, -1.56, 1.207, 0, brass, 'y', chamber, 6);
  cylinder(.089, .14, -1.56, 1.376, 0, chrome, 'y', chamber);
  cylinder(.242, .076, -1.56, 1.446, 0, enamel, 'y', chamber);
  cylinder(.101, .025, -1.56, 1.488, 0, steel, 'y', chamber);
  cylinder(.231, 1.07, -1.54, -1.043, 0, dark, 'y', chamber);
  cylinder(.343, .077, -1.54, -1.54, 0, steel, 'y', chamber);
  cylinder(.262, .077, -.94, axisY, 0, brass, 'x', chamber);
  ring(.192, .022, -.896, axisY, 0, chrome, 'x', chamber);
  const aperture = cylinder(.055, .005, -.897, axisY, 0, dark, 'x', chamber);
  const dots = particles(T, chamber, 72, .031, 0x57d9ec);
  const rand = randomSequence(528);
  const tracers = velocitySample.slice(0, 72).map(({ x, y, z }) => ({
    x, y, z, a: rand() * 2, b: rand() * 2, c: rand() * 2,
  }));
  const fold = value => 1 - 2 * Math.abs((value % 2 + 2) % 2 - 1);

  for (const z of [-.306, .306]) cylinder(.055, 3.13, .596, -.526, z, chrome, 'x', real);
  for (const x of [-.88, 2.044]) {
    box(.131, .184, .81, x, -.53, 0, enamel, real);
    cylinder(.087, 1, x, -1.069, 0, steel, 'y', real);
    cylinder(.138, .06, x, -1.548, 0, dark, 'y', real);
  }
  const scale = label(3.04, .146, .598, -.509, .409, real);
  scale.draw((ctx, w, h) => {
    ctx.fillStyle = '#d8d5c4';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#1a3539';
    ctx.font = '500 16px system-ui,sans-serif';
    for (let i = 0; i <= 80; i++) {
      const x = i * .036 * w / 3.04;
      ctx.fillRect(x, 0, 1.3, i % 10 ? 6 : 12);
      if (!(i % 10) && i) ctx.fillText(i, x, 22);
    }
  });
  const detector = group('荧光探测屏', real);
  box(.245, .126, .806, 0, -.415, 0, brass, detector);
  cylinder(.075, .28, 0, -.259, 0, steel, 'y', detector);
  cylinder(.48, .11, .046, axisY, 0, dark, 'x', detector, 80);
  cylinder(.439, .026, -.017, axisY, 0, ivory, 'x', detector, 80);
  ring(.448, .027, -.029, axisY, 0, chrome, 'x', detector);
  for (const radius of [.108, .216, .324]) ring(radius, .004, -.032, axisY, 0, steel, 'x', detector);
  cylinder(.048, .005, -.035, axisY, 0, brass, 'x', detector);
  const spot = particles(T, detector, 36, .013, 0xd24c1e);
  const beam = particles(T, real, 36, .026, 0xffa521);
  const tracks = new T.BufferGeometry();
  const points = new Float32Array(36 * 6);
  tracks.setAttribute('position', new T.BufferAttribute(points, 3));
  const streaks = new T.LineSegments(tracks, new T.LineBasicMaterial({
    color: 0xffb13b, opacity: .68, transparent: true, depthWrite: false }));
  streaks.frustumCulled = false;
  real.add(streaks);
  const light = new T.MeshBasicMaterial({ color: 0xefa62c, opacity: .079, transparent: true, depthWrite: false });
  const cone = mesh(new T.ConeGeometry(.426, 1, 48, 1, true), light, 0, axisY, 0, real);
  cone.rotation.z = Math.PI / 2;
  const rays = Array.from({ length: 36 }, () => ({
    offset: rand(), radius: rand(), azimuth: rand() * Math.PI * 2, fraction: rand(),
  }));
  let length, peak;
  return {
    detector, aperture,
    set(values, state) {
      real.visible = values.space === 'flight';
      if (!real.visible) return;
      length = values.distance * .036 - .03;
      detector.position.x = originX + values.distance * .036;
      peak = state.peak;
      cone.position.x = originX + length / 2;
      cone.scale.y = length;
      aperture.scale.x = aperture.scale.z = values.diameter / 10;
      for (const ray of rays) {
        const sin2 = ray.radius * state.acceptance;
        const r = length * Math.sqrt(sin2 / (1 - sin2));
        ray.y = r * Math.cos(ray.azimuth);
        ray.z = r * Math.sin(ray.azimuth);
        // Representative trajectories cover the selected interval. Brightness
        // and the number of markers are not the count used in the readings.
        ray.rate = (state.low + ray.fraction * values.width) * .0036 / Math.hypot(length, r);
      }
    },
    draw(t) {
      if (!real.visible) return;
      const path = t * peak * .0036;
      for (const [i, { x, y, z, a, b, c }] of tracers.entries()) {
        dots.put(i, -1.54 + .50 * fold(a + path * x), axisY + .665 * fold(b + path * y / 1.33),
          .638 * fold(c + path * z / 1.276));
      }
      dots.finish();
      let strikes = 0;
      for (const [i, ray] of rays.entries()) {
        const f = (ray.offset + ray.rate * t) % 1;
        const x = originX + f * length, y = axisY + f * ray.y, z = f * ray.z;
        beam.put(i, x, y, z);
        const tail = Math.max(0, f - .045);
        points.set([x, y, z, originX + tail * length, axisY + tail * ray.y, tail * ray.z], 6 * i);
        if (f < .16) spot.put(strikes++, -.047, axisY + ray.y, ray.z);
      }
      tracks.attributes.position.needsUpdate = true;
      beam.finish();
      spot.finish(strikes);
    },
  };
}

function velocitySpace(T, bench) {
  const { group, mesh, ring, label, cylinder, chrome, dark } = bench;
  const layer = group('气室内速度空间');
  const center = group('速度原点', layer);
  center.position.set(0, .43, 0);
  const dims = particles(T, center, sampleSize, .012, 0x4cbbd5);
  const bright = particles(T, center, sampleSize, .022, 0xffac23);
  const sphere = new T.SphereGeometry(1, 56, 36);
  const faces = [.074, .114].map(opacity => {
    const shell = group('球壳边界', center);
    mesh(sphere, new T.MeshBasicMaterial({ color: 0xe6a838, transparent: true,
      opacity, depthWrite: false }), 0, 0, 0, shell);
    const guide = new T.MeshBasicMaterial({ color: 0x9d752b, opacity: .65, transparent: true, depthWrite: false });
    for (const axis of ['x', 'y', 'z']) ring(1, .005, 0, 0, 0, guide, axis, shell);
    return shell;
  });
  const axisColor = 0x163744;
  for (const [direction, name] of [[[1, 0, 0], 'vₓ'], [[0, 1, 0], 'vᵧ'], [[0, 0, 1], 'v𝓏']]) {
    const v = new T.Vector3(...direction);
    center.add(new T.ArrowHelper(v, v.clone().multiplyScalar(-1.1), 2.32, axisColor, .093, .045));
    const tag = label(.24, .155, ...v.multiplyScalar(1.34).toArray(), center);
    tag.draw((ctx, w, h) => {
      ctx.font = '600 352px serif';
      ctx.fillStyle = '#163744';
      ctx.fillText(name, w / 2, h / 2);
    });
  }
  cylinder(.48, .085, 0, -1.497, 0, dark, 'y', layer);
  cylinder(.27, .52, 0, -1.228, 0, chrome, 'y', layer);
  cylinder(.42, .129, 0, -.922, 0, dark, 'y', layer);
  ring(.351, .029, 0, -.856, 0, new T.MeshBasicMaterial({ color: 0x70deed }), 'y', layer);
  return (values, state) => {
    layer.visible = values.space === 'shell';
    if (!layer.visible) return;
    // Use the same speed scale on all axes. Unplotted tails remain in the sample statistics.
    const scale = 1 / Math.max(1000, 2.1 * state.peak);
    faces[0].scale.setScalar(state.low * scale);
    faces[1].scale.setScalar(state.high * scale);
    let inside = 0, outside = 0;
    for (const dot of velocitySample) {
      const v = dot.u * state.peak;
      const s = state.peak * scale;
      if (v >= state.low && v < state.high) bright.put(inside++, dot.x * s, dot.y * s, dot.z * s);
      else if (v * scale < 1.075) dims.put(outside++, dot.x * s, dot.y * s, dot.z * s);
    }
    dims.finish(outside);
    bright.finish(inside);
  };
}

function chartData(values, {peak} = beamReadings(values)) {
  return { curves:[v => 1000 * speedDensities(v, peak).gas, v => 1000 * speedDensities(v, peak).beam],
    x:values.center, cursor:values.center + ' m/s' };
}

const experiment = {
  chart: {
    title: '归一化速率分布', xLabel: '速率 / (m/s)', yLabel: '概率密度 / (10⁻³ s/m)',
    xTicks: [0, 400, 800, 1200, 1600], yTicks: [0, 1, 2, 3],
    legend: ['体内平衡气体', '小孔射束'],
    note: '两条曲线在体内平均速率处相交。金色区间对应所选球壳，竖线标记中心。',
  },
  presets: [
    ['低速段', { width:200, center:400 }], ['高速段', { width:200, center:700 }],
  ],
  action: ['看交点', v => ({ center: Number(beamReadings(v).gasMean.toFixed(1)) })],
  id: 'td-beam',
  camera: { position: [-3.1, 2.2, 8.7], target: [0, -.11, 0], zoom: 1.31, framingAspect: 1.03 },
  presentation: { environment: false },
  numericTask: '逐次选取低速段、高速段，比较体内与射束的速率占比。改变飞行距离，观察到达时段和预计计数。',
  task: '比较低速段和高速段的两条归一化曲线，记录同一区间内体内与射束的占比。切到速度空间，看区间对应的球壳。回到实空间，拉远探测屏，观察到达时段和计数。',
  model: '氮气数密度为 10¹⁹ m⁻³，薄壁小孔直径远小于平均自由程，孔外为真空。体内服从麦克斯韦分布，射束密度为 v f(v) 除以体内平均速率。均值取全速域。理想圆屏半径 12 cm，按余弦角分布接收，给出所选速率段内稳态 1 ms 的期望计数及泊松标准差。轴线上 t=L/v，相同时间宽度对应的速率宽度约为 LΔt/t²，斜射时用实际路程。小孔与粒子放大，轨迹仅作示意，播放一秒对应一毫秒。球壳以 1200 个独立速度样本估计体内占比，极远点只计入统计。',
  legend: [{ label: '体内速率分布', color: '#67dbed' }, { label: '射束速率分布', color: '#ffd070' },
    { label: '选定速率区间', color: '#647b80' }],
  controls: [
    { key: 'space', label: '观察空间', value: 'flight', options: [
      { value: 'flight', label: '实空间 · 小孔分子束' }, { value: 'shell', label: '速度空间 · 体内球壳' }] },
    { key: 'temperature', label: '气室温度', unit: 'K', min: 200, max: 600, value: 300, step: 10 },
    { key: 'center', label: '区间中心', unit: 'm/s', min: 200, max: 850, value: 400, step: .1, digits: 1 },
    { key: 'width', label: '区间宽度', unit: 'm/s', min: 40, max: 300, value: 200, step: 20 },
    { key: 'distance', label: '飞行距离', unit: 'cm', min: 20, max: 80, value: 65, step: 5 },
    { key: 'diameter', label: '小孔直径', unit: 'μm', min: 2, max: 18, value: 10, step: 1 },
  ],
  mount(context) {
    const T = context.THREE, bench = gasBench(context, '氮气 · 小孔分子束仪');
    const tube = flightTube(T, bench);
    const velocities = velocitySpace(T, bench);
    const plot = distributionDisplay(bench);
    const diagram = graph(experiment.chart);
    let panel, time = 0;
    return {
      connect(api) {
        api.controls.maxPolarAngle = Math.PI * .55;
        panel = station(api, {
          diagram, equation: 'f束(v) = v f(v) / v̄', hint: '沿导轨拖动圆屏，改变飞行距离',
          labels: [['体内均速 (m/s)', '#a9d9ee'], ['束流均速 (m/s)', '#ffc19b'], ['到达数 / ms', '#d5f1e6']],
          presets: [...experiment.presets.map(([label,values]) => [label, () => api.applyValues(values)]),
            ['看球壳', () => api.applyValues({ space: 'shell' })],
            ['看射束', () => api.applyValues({ space: 'flight' })]],
          slider: { max: 650, step: .1, title: '速率区间中心', move: offset => api.applyValues({ center: Number((offset + 200).toFixed(1)) }) },
          action: [experiment.action[0], () => api.applyValues(experiment.action[1](api.getValues()))],
        });
        api.instrument({ name: '探测屏', hint: '沿导轨拖动改变距离', object: tube.detector,
          key: 'distance', axis: [1, 0, 0], pixels: () => api.canvas.clientWidth * .35 });
        api.instrument({ name: '小孔', hint: '上下拖动改变孔径', object: tube.aperture,
          key: 'diameter', axis: [0, 1, 0] });
      },
      update(values) {
        const state = beamReadings(values);
        const shell = values.space === 'shell';
        const chart = chartData(values, state);
        diagram.plot(...chart.curves);
        diagram.point(chart.x, chart.cursor, [state.low,state.high]);
        panel.message.textContent = shell ? '拖动速率滑块，观察壳内金色样本' : '沿导轨拖动圆屏，改变飞行距离';
        panel.show([state.gasMean.toFixed(1), state.beamMean.toFixed(1), scientific(state.count)],
          values.temperature + ' K · ' + (shell ? '体内速度空间' : '距离 ' + values.distance + ' cm'),
          values.center - 200, intervalLabel(state), shell ? 2 : 3);
        plot(state);
        tube.set(values, state);
        velocities(values, state);
        return readings(values);
      },
      reset() { time = 0; },
      frame(dt, elapsed, values) {
        if (values.space === 'shell') return false;
        time += dt;
        tube.draw(time);
      },
      dispose: bench.dispose,
    };
  },
};
export function showFallback(element) { return numericFallback(element, experiment, readings, chartData); }
export default experiment;
