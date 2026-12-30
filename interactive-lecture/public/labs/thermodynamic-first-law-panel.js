const svgNS = 'http://www.w3.org/2000/svg';
const presets = [
  { label: '等压膨胀', process: 'isobaric', target: 12 },
  { label: '等容加热', process: 'isochoric', target: 450 },
  { label: '等温压缩', process: 'isothermal', target: 5 },
  { label: '绝热压缩', process: 'adiabatic', target: 5 },
];

function node(tag, text, className) {
  const element = document.createElement(tag);
  if (text) element.textContent = text;
  if (className) element.className = className;
  return element;
}

function svgNode(tag, attrs, text) {
  const element = document.createElementNS(svgNS, tag);
  for (const [key, value] of Object.entries(attrs)) element.setAttribute(key, value);
  if (text) element.textContent = text;
  return element;
}

export function processDiagram({
  minVolume = 0, maxVolume = 13, ticks = [0, 4, 8, 12], describe,
} = {}) {
  const figure = node('figure', '', 'thermo-diagram');
  const caption = node('figcaption');
  const coordinate = node('span', '', 'thermo-point-reading');
  caption.append(node('strong', '压强–体积图'), coordinate);
  const svg = svgNode('svg', { viewBox: '0 0 278 184', role: 'img' });
  const grid = svgNode('g', { class: 'thermo-grid' });
  const area = svgNode('path', { class: 'thermo-area' });
  const other = svgNode('path', { class: 'thermo-other' });
  const planned = svgNode('path', { class: 'thermo-plan' });
  const traveled = svgNode('path', { class: 'thermo-traveled' });
  const initial = svgNode('circle', { r: 3.5, class: 'thermo-initial' });
  const end = svgNode('circle', { r: 3.5, class: 'thermo-initial' });
  const guides = svgNode('path', { class: 'thermo-guides' });
  const cursor = svgNode('circle', { r: 4.5, class: 'thermo-cursor' });
  svg.append(grid, area, other, planned, traveled, initial, end, guides, cursor);
  const legend = node('ul', '', 'thermo-plot-key');
  const alternativeKey = node('li', '另一条路径', 'thermo-alt-key');
  legend.append(node('li', '已走路径'), node('li', '本次路径', 'thermo-plan-key'), alternativeKey);
  const note = node('p', '', 'thermo-plot-note');
  figure.append(caption, svg, legend, note);
  let points, peak, comparing;
  const left = 36, right = 262, top = 22, bottom = 151;
  const x = volume => left + (volume - minVolume) / (maxVolume - minVolume) * (right - left);
  const y = pressure => bottom - pressure / peak * (bottom - top);
  const xy = state => x(state.volume).toFixed(2) + ',' + y(state.pressure).toFixed(2);
  const line = states => states.length ? 'M' + states.map(xy).join('L') : '';
  function dot(circle, state) {
    circle.setAttribute('cx', x(state.volume));
    circle.setAttribute('cy', y(state.pressure));
  }
  function configure(samples, alternative = [], markers = []) {
    points = samples;
    comparing = alternative.length > 0;
    alternativeKey.hidden = !comparing;
    const max = Math.max(...samples.concat(alternative).map(item => item.pressure));
    const step = max <= 94 ? 25 : max <= 140 ? 40 : max <= 185 ? 50 : 75;
    peak = Math.ceil(max * 1.06 / step) * step;
    grid.replaceChildren();
    for (let p = 0; p <= peak; p += step) {
      const h = y(p);
      grid.append(svgNode('path', { d: `M${left} ${h}H${right}` }),
        svgNode('text', { x: left - 5, y: h + 4, 'text-anchor': 'end' }, String(p)));
    }
    for (const v of ticks) {
      const w = x(v);
      grid.append(svgNode('path', { d: `M${w} ${top}V${bottom}` }),
        svgNode('text', { x: w, y: bottom + 15, 'text-anchor': 'middle' }, String(v)));
    }
    grid.append(svgNode('path', { class: 'thermo-axis', d: `M${left} ${top}V${bottom}H${right}` }),
      svgNode('text', { x: 4, y: 12 }, 'p / kPa'),
      svgNode('text', { x: right, y: 181, 'text-anchor': 'end' }, 'V / L'));
    for (const { volume, pressure, label } of markers) {
      const cx = x(volume), cy = y(pressure);
      grid.append(svgNode('circle', { cx, cy, r: 3.5, class: 'thermo-initial' }),
        svgNode('text', { x: cx + 3, y: cy - 8, 'font-weight': 700 }, label));
    }
    planned.setAttribute('d', line(points));
    other.setAttribute('d', line(alternative));
    dot(initial, points[0]);
    dot(end, points.at(-1));
  }
  function show(state, fraction, reference) {
    // A straight segment can be measured from either endpoint or a movable reference.
    const section = reference ? [reference] : points.slice(0, Math.floor(fraction * (points.length - 1)) + 1);
    section.push(state);
    const trace = line(section);
    const px = x(state.volume), py = y(state.pressure);
    traveled.setAttribute('d', trace);
    area.setAttribute('d', trace + `L${px},${bottom}L${x((reference ?? points[0]).volume)},${bottom}Z`);
    area.classList.toggle('thermo-compression', reference ? state.volume < reference.volume : state.work < 0);
    guides.setAttribute('d', `M${left} ${py}H${px}V${bottom}`);
    dot(cursor, state);
    const point = state.volume.toFixed(2) + ' L · ' + state.pressure.toFixed(1) + ' kPa';
    if (coordinate.textContent !== point) coordinate.textContent = point;
    const instruction = describe ? describe(state, reference) : comparing ? '两条路径连接同一初态与终态。比较路径下方的面积。' :
      state.work < 0 ? '向左压缩，W < 0。阴影面积给出外界对气体做的功。' :
        state.work > 0 ? '向右膨胀，W > 0。阴影面积给出气体对外做的功。' :
          '体积功等于压强沿体积的积分，1 kPa·L = 1 J。';
    if (note.textContent !== instruction) note.textContent = instruction;
    svg.setAttribute('aria-label', `压强体积图，当前体积 ${state.volume.toFixed(2)} 升，压强 ${state.pressure.toFixed(1)} 千帕`);
  }
  return { figure, configure, show };
}

export function connectPlotDock(stage, viewport, data, chart) {
  const workspace = stage.closest('[data-lab-workspace]');
  const panels = [...workspace.querySelectorAll('[data-lab-toggle]')];
  const compact = matchMedia('(max-width: 900px)');
  const pair = node('div', '', 'thermo-pair');
  const dock = node('section', '', 'thermo-plot-dock');
  dock.id = 'thermo-plot-dock';
  dock.setAttribute('aria-label', '装置与压强体积图联看');
  dock.hidden = true;
  viewport.before(pair);
  pair.append(viewport, dock);

  const toggle = node('button', '曲线联看', 'lab-control thermo-link-toggle');
  toggle.type = 'button';
  toggle.setAttribute('aria-controls', dock.id);
  toggle.setAttribute('aria-expanded', 'false');
  panels.at(-1).after(toggle);

  let previous = [];
  function open() {
    previous = panels.filter(button => button.getAttribute('aria-expanded') === 'true');
    for (const button of previous) button.click();
    dock.append(chart);
    dock.hidden = false;
    workspace.classList.add('thermo-linked');
    toggle.setAttribute('aria-expanded', 'true');
  }
  function close(restore) {
    if (dock.hidden) return;
    dock.hidden = true;
    data.querySelector('#readings').before(chart);
    workspace.classList.remove('thermo-linked');
    toggle.setAttribute('aria-expanded', 'false');
    if (restore) {
      for (const button of compact.matches ? previous.slice(0, 1) : previous) button.click();
    }
    previous = [];
  }
  toggle.addEventListener('click', () => dock.hidden ? open() : close(true));
  for (const button of panels) button.addEventListener('click', () => close(false), { capture: true });
}

function pathTable(comparisons, active, energy) {
  const table = node('table', '', 'thermo-comparison');
  table.append(node('caption', '两条路径的终态收支（J）'));
  const headings = table.createTHead().insertRow();
  for (const text of ['路径', 'Q', 'W', 'ΔE']) {
    const th = node('th', text);
    th.scope = 'col';
    headings.append(th);
  }
  const tbody = table.createTBody();
  for (const { label, name, end } of comparisons) {
    const row = tbody.insertRow();
    row.classList.toggle('thermo-selected', name === active);
    const header = node('th', label);
    header.scope = 'row';
    row.append(header);
    for (const value of [end.heat, end.work, end.deltaU]) row.insertCell().textContent = energy(value);
  }
  return table;
}

export function createThermodynamicPanel({
  viewport, settings, data, energy, seek, restart, applyPreset, applyComparison,
}) {
  const css = node('link');
  css.rel = 'stylesheet';
  css.href = new URL('./thermodynamic-first-law.css', import.meta.url).href;
  document.head.append(css);
  const stage = viewport.parentElement;
  stage.classList.add('thermo-stage');
  const playback = stage.querySelector('#toggle-motion');
  const manipulation = node('span', '拖动活塞设定体积', 'thermo-direct-hint');
  const overlay = node('div', '', 'thermo-state');
  const conditions = node('span');
  const equation = node('strong', 'ΔE = Q − W', 'thermo-equation');
  overlay.append(equation, conditions);
  viewport.append(manipulation, overlay);

  const policy = node('p', '', 'thermo-constraint');
  settings.append(policy);
  const diagram = processDiagram();
  const compare = node('div');
  const chart = node('div', '', 'thermo-chart');
  const routeControls = node('div', '', 'thermo-route-tools');
  const compareButton = node('button', '比较两条路径', 'lab-control');
  const routeButtons = [
    ['heatFirst', '先升温'], ['expandFirst', '先膨胀'],
  ].map(([path, label]) => {
    const button = node('button', label, 'lab-control');
    button.type = 'button';
    button.addEventListener('click', () => applyComparison?.(path));
    return { button, path };
  });
  compareButton.type = 'button';
  compareButton.addEventListener('click', () => applyComparison?.('heatFirst'));
  routeControls.setAttribute('role', 'group');
  routeControls.setAttribute('aria-label', '比较同一终态的两条路径');
  routeControls.append(compareButton, ...routeButtons.map(({ button }) => button));
  routeControls.hidden = !applyComparison;
  chart.append(routeControls);
  chart.append(diagram.figure, compare);
  data.querySelector('#readings').before(chart);
  connectPlotDock(stage, viewport, data, chart);

  const instrument = node('section', '', 'thermo-instrument');
  instrument.setAttribute('aria-label', '气体能量收支，内能变化等于吸收热量减去对外做功');
  const balance = node('dl', '', 'thermo-balance');
  const numbers = [
    ['Q', '吸收热量', 'heat'],
    ['W', '对外做功', 'work'],
    ['ΔE', '内能变化', 'change'],
  ].map(([symbol, label, kind]) => {
    const cell = node('div');
    cell.className = 'thermo-balance-' + kind;
    const term = node('dt');
    term.append(node('b', symbol), document.createTextNode(label));
    const value = node('dd', '0.0 J');
    cell.append(term, value);
    balance.append(cell);
    return value;
  });
  const timeline = node('div', '', 'thermo-timeline');
  const stageLabel = node('label');
  stageLabel.htmlFor = 'thermo-progress';
  const scrubber = node('input');
  scrubber.type = 'range';
  scrubber.id = stageLabel.htmlFor;
  scrubber.min = '0';
  scrubber.max = '1000';
  scrubber.value = '0';
  scrubber.setAttribute('aria-label', '过程进度');
  scrubber.addEventListener('input', () => seek(scrubber.valueAsNumber / 1000));
  const replay = node('button', '重演', 'lab-control');
  replay.type = 'button';
  replay.title = '从初态重新演示当前路径';
  replay.addEventListener('click', restart);
  timeline.append(stageLabel, scrubber, replay);
  const presetBar = node('div', '', 'thermo-presets');
  presetBar.setAttribute('role', 'group');
  presetBar.setAttribute('aria-label', '典型热力过程');
  const presetButtons = applyPreset ? presets.map(({ label, process, target }) => {
    const button = node('button', label, 'lab-control');
    button.type = 'button';
    button.title = label + '至 ' + target + (process === 'isochoric' ? ' K' : ' L');
    button.setAttribute('aria-pressed', 'false');
    button.addEventListener('click', () => applyPreset(process, target));
    presetBar.append(button);
    return button;
  }) : [];
  presetBar.hidden = presetButtons.length === 0;
  instrument.append(presetBar, balance, timeline);
  stage.querySelector('.lab-stage-controls').before(instrument);

  const row = key => settings.querySelector('#setting-' + key).closest('.lab-setting');
  function configure({ comparing, mode, pathName, hint, points, alternative, comparisons }) {
    row('process').hidden = comparing;
    row('path').hidden = !comparing;
    row('temperature').hidden = comparing || mode !== 'isochoric';
    row('volume').hidden = comparing || mode === 'isochoric';
    manipulation.hidden = comparing;
    manipulation.textContent = mode === 'isochoric' ? '活塞锁定 · 拖动热台调温'
      : mode === 'isobaric' ? '拖动活塞或底部热台' : '拖动活塞设定体积';
    policy.textContent = comparing ? '两条路径均从 8 L、300 K 到达 12 L、450 K。' : hint;
    compareButton.hidden = comparing;
    for (const { button, path } of routeButtons) {
      button.hidden = !comparing;
      button.setAttribute('aria-pressed', String(path === pathName));
    }
    const endpoint = points.at(-1);
    presetButtons.forEach((button, i) => {
      const preset = presets[i];
      const target = preset.process === 'isochoric' ? endpoint.temperature : endpoint.volume;
      button.setAttribute('aria-pressed', String(!comparing && mode === preset.process && Math.abs(target - preset.target) < 0.001));
    });
    compare.replaceChildren();
    if (comparing) compare.append(pathTable(comparisons, pathName, energy));
    diagram.configure(points, alternative);
  }
  function show({ current, progress, stage, playing }) {
    const gas = current.temperature.toFixed(0) + ' K · ' + current.volume.toFixed(1) + ' L';
    if (conditions.textContent !== gas) conditions.textContent = gas;
    [current.heat, current.work, current.deltaU].forEach((quantity, index) => {
      const text = energy(quantity) + ' J';
      if (numbers[index].textContent !== text) numbers[index].textContent = text;
    });
    if (stageLabel.textContent !== stage) stageLabel.textContent = stage;
    if (typeof playing === 'boolean') {
      const action = playing ? '暂停' : progress === 0 ? '开始' : progress >= 1 ? '重演' : '继续';
      if (playback.textContent !== action) playback.textContent = action;
      replay.hidden = !playing && progress >= 1;
    }
    scrubber.value = Math.round(progress * 1000);
    scrubber.setAttribute('aria-valuetext', Math.round(progress * 100) + '%');
    diagram.show(current, progress);
  }
  return { configure, show };
}
