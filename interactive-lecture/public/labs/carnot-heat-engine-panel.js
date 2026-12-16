const svgNS = 'http://www.w3.org/2000/svg';
const strokes = [
  { name: '高温等温膨胀', short: '等温膨胀', path: 'A → B', detail: '高温等温。气体吸热并对外做功。' },
  { name: '绝热膨胀', short: '绝热膨胀', path: 'B → C', detail: '无热交换。气体对外做功，温度下降。' },
  { name: '低温等温压缩', short: '等温压缩', path: 'C → D', detail: '低温等温。外界对气体做功，气体向冷源放热。' },
  { name: '绝热压缩', short: '绝热压缩', path: 'D → A', detail: '无热交换。外界对气体做功，温度升高。' },
];
const contactLabels = { hot: '高温热源接通', cold: '低温冷源接通', none: '隔热' };

function node(tag, text, className) {
  const item = document.createElement(tag);
  if (text) item.textContent = text;
  if (className) item.className = className;
  return item;
}

function svgNode(tag, attrs, text) {
  const item = document.createElementNS(svgNS, tag);
  for (const [key, value] of Object.entries(attrs)) item.setAttribute(key, value);
  if (text !== undefined) item.textContent = text;
  return item;
}

function setText(item, text) {
  if (item.textContent !== text) item.textContent = text;
}

function joules(value, signed = false) {
  if (Math.abs(value) < 0.05) return '0.0 J';
  const sign = value < 0 ? '−' : signed ? '+' : '';
  return sign + Math.abs(value).toFixed(1) + ' J';
}

function niceStep(span) {
  const rough = span / 5;
  const scale = 10 ** Math.floor(Math.log10(rough));
  return [1, 2, 2.5, 5, 10].find(step => step * scale >= rough) * scale;
}

function cycleDiagram() {
  const figure = node('figure', '', 'carnot-diagram');
  const caption = node('figcaption', '');
  const coordinate = node('span', '', 'carnot-point-reading');
  caption.append(node('strong', '压强–体积图'), coordinate);
  const svg = svgNode('svg', { viewBox: '0 0 360 227', role: 'img' });
  const grid = svgNode('g', { class: 'carnot-grid' });
  const area = svgNode('path', { class: 'carnot-cycle-area' });
  const segments = strokes.map((_, index) => {
    const group = svgNode('g', { 'data-carnot-stroke': index });
    const line = svgNode('path', { class: 'carnot-curve' });
    const arrow = svgNode('path', { class: 'carnot-direction', d: 'M5 0L-4 -3.3L-4 3.3Z' });
    group.append(line, arrow);
    return { group, line, arrow };
  });
  const guides = svgNode('path', { class: 'carnot-guides' });
  const corners = svgNode('g', { class: 'carnot-corners' });
  const dot = svgNode('circle', { r: 5, class: 'carnot-current-point' });
  svg.append(grid, area, guides, ...segments.map(({ group }) => group), corners, dot);
  const summary = node('div', '', 'carnot-cycle-result');
  const netWork = node('strong');
  summary.append(node('span', '闭合面积 · 整轮净功'), netWork);
  figure.append(caption, svg, summary, node('p', '回到 A 时内能恢复初值，整轮净功等于吸热量减去放热量。', 'carnot-plot-note'));

  const left = 47, right = 335, top = 24, bottom = 195;
  let x, y, activeStroke;
  const point = item => x(item.volume).toFixed(2) + ',' + y(item.pressure).toFixed(2);
  function axes(samples) {
    const volumes = samples.map(item => item.volume);
    const pressures = samples.map(item => item.pressure);
    function bounds(values) {
      const min = Math.min(...values), max = Math.max(...values);
      const span = max - min;
      const step = niceStep(span);
      return [Math.max(0, Math.floor((min - 0.055 * span) / step) * step),
        Math.ceil((max + 0.055 * span) / step) * step, step];
    }
    const [vMin, vMax, vStep] = bounds(volumes);
    const [pMin, pMax, pStep] = bounds(pressures);
    x = value => left + (value - vMin) / (vMax - vMin) * (right - left);
    y = value => bottom - (value - pMin) / (pMax - pMin) * (bottom - top);
    grid.replaceChildren();
    for (let p = pMin; p <= pMax + 0.01 * pStep; p += pStep) {
      const row = y(p);
      grid.append(svgNode('path', { d: `M${left} ${row}H${right}` }), svgNode('text',
        { x: left - 7, y: row + 4, 'text-anchor': 'end' }, Number(p.toFixed(2))));
    }
    for (let v = vMin; v <= vMax + 0.01 * vStep; v += vStep) {
      const col = x(v);
      grid.append(svgNode('path', { d: `M${col} ${top}V${bottom}` }), svgNode('text',
        { x: col, y: bottom + 15, 'text-anchor': 'middle' }, Number(v.toFixed(2))));
    }
    grid.append(svgNode('path', { class: 'carnot-axis', d: `M${left} ${top}V${bottom}H${right}` }),
      svgNode('text', { x: 6, y: 14 }, 'p / kPa'),
      svgNode('text', { x: right, y: 224, 'text-anchor': 'end' }, 'V / L'));
  }

  return {
    figure,
    configure(cycle) {
      const samples = cycle.paths.flat();
      axes(samples);
      area.setAttribute('d', 'M' + samples.map(point).join('L') + 'Z');
      cycle.paths.forEach((path, index) => {
        const { line, arrow } = segments[index];
        line.setAttribute('d', 'M' + path.map(point).join('L'));
        const step = Math.floor((path.length - 1) * 0.54);
        const item = path[step], next = path[step + 1];
        const angle = Math.atan2(y(next.pressure) - y(item.pressure), x(next.volume) - x(item.volume));
        arrow.setAttribute('transform', `translate(${x(item.volume)} ${y(item.pressure)}) rotate(${angle * 180 / Math.PI})`);
      });
      corners.replaceChildren();
      cycle.corners.slice(0, 4).forEach((corner, index) => {
        const cx = x(corner.volume), cy = y(corner.pressure);
        const [dx, dy, anchor] = [[-7, -6, 'end'], [8, -6, 'start'], [8, 12, 'start'], [8, 16, 'start']][index];
        corners.append(svgNode('circle', { cx, cy, r: 3.3 }),
          svgNode('text', { x: cx + dx, y: cy + dy, 'text-anchor': anchor }, 'ABCD'[index]));
      });
      setText(netWork, joules(cycle.work));
    },
    show(state) {
      if (!x) return;
      const px = x(state.volume), py = y(state.pressure);
      dot.setAttribute('cx', px);
      dot.setAttribute('cy', py);
      guides.setAttribute('d', `M${left} ${py}H${px}V${bottom}`);
      if (activeStroke !== state.stroke) {
        activeStroke = state.stroke;
        segments.forEach(({ group }, idx) => group.classList.toggle('carnot-active-curve', idx === activeStroke));
      }
      setText(coordinate, state.volume.toFixed(2) + ' L · ' + state.pressure.toFixed(1) + ' kPa');
      svg.setAttribute('aria-label', `卡诺循环 p–V 图，${strokes[state.stroke].name}，体积 ${state.volume.toFixed(2)} 升，压强 ${state.pressure.toFixed(1)} 千帕`);
    },
  };
}

function connectPlot(stage, viewport, data, figure) {
  const workspace = stage.closest('[data-lab-workspace]');
  const toggles = [...workspace.querySelectorAll('[data-lab-toggle]')];
  const compact = matchMedia('(max-width: 900px)');
  const dock = node('section', '', 'carnot-plot-dock');
  dock.id = 'carnot-plot-dock';
  dock.setAttribute('aria-label', '装置与压强体积图联看');
  dock.hidden = true;
  const pair = node('div', '', 'carnot-pair');
  viewport.before(pair);
  pair.append(viewport, dock);
  const toggle = node('button', '曲线联看', 'lab-control carnot-link-toggle');
  toggle.type = 'button';
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-controls', dock.id);
  toggles.at(-1).after(toggle);

  let previous = [];
  function open() {
    previous = toggles.filter(button => button.getAttribute('aria-expanded') === 'true');
    previous.forEach(button => button.click());
    dock.append(figure);
    dock.hidden = false;
    workspace.classList.add('carnot-linked');
    toggle.setAttribute('aria-expanded', 'true');
  }
  function close(restore) {
    if (dock.hidden) return;
    dock.hidden = true;
    data.querySelector('#readings').before(figure);
    workspace.classList.remove('carnot-linked');
    toggle.setAttribute('aria-expanded', 'false');
    if (restore) {
      for (const button of compact.matches ? previous.slice(0, 1) : previous) button.click();
    }
    previous = [];
  }
  toggle.addEventListener('click', () => dock.hidden ? open() : close(true));
  toggles.forEach(button => button.addEventListener('click', () => close(false), { capture: true }));
  if (!compact.matches) open();
}

export function createCarnotEnginePanel({ viewport, data, onStroke, onSeek, onStepStroke }) {
  const css = node('link');
  css.rel = 'stylesheet';
  css.href = new URL('./carnot-heat-engine.css', import.meta.url).href;
  document.head.append(css);
  const stage = viewport.parentElement;
  stage.classList.add('carnot-stage');
  const playback = stage.querySelector('#toggle-motion');
  const overlay = node('div', '', 'carnot-reservoir-state');
  const reservoir = node('span');
  const temperature = node('strong');
  overlay.append(reservoir, temperature);
  viewport.append(overlay);

  const diagram = cycleDiagram();
  data.querySelector('#readings').before(diagram.figure);
  connectPlot(stage, viewport, data, diagram.figure);

  const instrument = node('section', '', 'carnot-instrument');
  instrument.setAttribute('aria-label', '热机循环操作和能量收支');
  const strokeButtons = node('div', '', 'carnot-strokes');
  strokeButtons.setAttribute('role', 'group');
  strokeButtons.setAttribute('aria-label', '选择卡诺循环的过程');
  const buttons = strokes.map(({ path, name, short }, index) => {
    const button = node('button', '', 'lab-control');
    button.type = 'button';
    button.setAttribute('aria-label', name);
    button.setAttribute('aria-pressed', 'false');
    button.dataset.carnotStroke = index;
    button.append(node('span', path, 'carnot-stroke-path'), node('span', short));
    button.addEventListener('click', () => onStroke(index));
    strokeButtons.append(button);
    return button;
  });
  const detail = node('p', '', 'carnot-stroke-detail');
  const balance = node('dl', '', 'carnot-balance');
  const readings = {};
  let workLabel;
  for (const [key, label, symbol] of [
    ['heatIn', '累计吸热', 'Q₁'], ['heatOut', '累计放热', '|Q₂|'],
    ['work', '累计功', 'W'], ['efficiency', '整轮效率', 'η'],
  ]) {
    const cell = node('div', '', 'carnot-balance-' + key);
    const term = node('dt');
    const labelNode = node('span', label);
    term.append(node('b', symbol), labelNode);
    readings[key] = node('dd');
    readings[key].dataset.carnotReading = key;
    if (key === 'work') workLabel = labelNode;
    cell.append(term, readings[key]);
    balance.append(cell);
  }
  const timeline = node('div', '', 'carnot-seek');
  const progressLabel = node('label', '循环进度');
  progressLabel.htmlFor = 'carnot-progress';
  const scrub = node('input');
  scrub.id = progressLabel.htmlFor;
  scrub.type = 'range';
  scrub.min = '0';
  scrub.max = '1000';
  scrub.value = '0';
  scrub.addEventListener('input', () => onSeek(scrub.valueAsNumber / 1000));
  const percent = node('output');
  percent.htmlFor = scrub.id;
  const step = node('button', '播放本段', 'lab-control');
  step.type = 'button';
  step.addEventListener('click', onStepStroke);
  timeline.append(progressLabel, scrub, percent, step);
  instrument.append(strokeButtons, detail, balance, timeline);
  stage.querySelector('.lab-stage-controls').before(instrument);

  return {
    configure(cycle) {
      setText(readings.efficiency, (100 * cycle.efficiency).toFixed(1) + '%');
      diagram.configure(cycle);
    },
    show(state) {
      const current = strokes[state.stroke];
      const progress = Math.round(100 * state.cycleProgress) + '%';
      overlay.dataset.reservoir = state.reservoir;
      setText(reservoir, contactLabels[state.reservoir]);
      setText(temperature, state.temperature.toFixed(1) + ' K');
      buttons.forEach((button, index) => {
        button.setAttribute('aria-pressed', String(state.stroke === index));
      });
      setText(detail, state.completed ? '回到 A。气体内能恢复初值，热机输出一轮净功。' : current.detail);
      setText(readings.heatIn, joules(state.heatIn));
      setText(readings.heatOut, joules(state.heatOut));
      setText(readings.work, joules(state.work, true));
      setText(workLabel, state.completed ? '循环净功' : '累计功');
      scrub.value = Math.round(1000 * state.cycleProgress);
      scrub.setAttribute('aria-valuetext', current.name + '，整轮进度 ' + progress);
      setText(percent, progress);
      step.disabled = state.playing || state.completed;
      setText(step, state.progress === 1 && !state.completed ? '播放下一段' : '播放本段');
      setText(playback, state.playing ? '暂停' : state.completed ? '重演' : state.cycleProgress === 0 ? '播放' : '继续');
      diagram.show(state);
    },
  };
}
