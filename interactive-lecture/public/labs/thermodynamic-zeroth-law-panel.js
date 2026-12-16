const svgNS = 'http://www.w3.org/2000/svg';
const setups = [['same', '同温起点'], ['different', '异温起点']];
const contacts = [['a', '测量 A'], ['b', '测量 B'], ['ab', '接触 A 与 B'], ['none', '隔开']];
const predictions = [['none', '无净热流'], ['a-to-b', 'A → B'], ['b-to-a', 'B → A']];
const temperatureSeries = [
  ['a', 'temperatureA', 'A（模型）'],
  ['b', 'temperatureB', 'B（模型）'],
  ['c', 'probeTemperature', '温度计 C'],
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
  if (text !== undefined) element.textContent = text;
  return element;
}

function buttonGroup(label, options, onSelect, className) {
  const group = node('div', '', className);
  group.setAttribute('role', 'group');
  group.setAttribute('aria-label', label);
  const buttons = options.map(([value, text]) => {
    const button = node('button', text, 'lab-control');
    button.type = 'button';
    button.setAttribute('aria-pressed', 'false');
    button.addEventListener('click', () => onSelect(value));
    group.append(button);
    return [value, button];
  });
  return {
    group,
    select(selected, disabled = false) {
      for (const [value, button] of buttons) {
        button.setAttribute('aria-pressed', String(value === selected));
        button.disabled = disabled;
      }
    },
  };
}

function setText(target, text) {
  if (target.textContent !== text) target.textContent = text;
}

function temperatureChart() {
  const figure = node('figure', '', 'zeroth-chart');
  const svg = svgNode('svg', { viewBox: '0 0 300 174', role: 'img', 'aria-label': '温度随时间变化' });
  figure.append(node('figcaption', '温度–时间曲线'), svg);
  const key = node('ul', '', 'zeroth-chart-key');
  const grid = svgNode('g', { class: 'zeroth-chart-grid' });
  svg.append(grid);
  const traces = temperatureSeries.map(([series, field, label]) => {
    key.append(node('li', label, 'zeroth-chart-' + series));
    const path = svgNode('path', { class: 'zeroth-chart-' + series });
    const point = svgNode('circle', { class: 'zeroth-chart-' + series, r: 2.7 });
    svg.append(path, point);
    return { field, path, point };
  });
  figure.append(key);
  let last;
  const left = 41, right = 287, top = 23, bottom = 137;
  return {
    figure,
    show(history) {
      const now = history.at(-1);
      if (!now || now === last) return;
      last = now;
      const first = history[0];
      const range = now.time - first.time;
      const timeStep = range > 40 ? 15 : range > 20 ? 10 : range > 10 ? 5 : 2.5;
      const start = Math.floor(first.time / timeStep) * timeStep;
      const stop = Math.max(start + 4 * timeStep, Math.ceil(now.time / timeStep) * timeStep);
      const values = history.flatMap(row => temperatureSeries.map(([, field]) => row[field]));
      const minimum = Math.min(...values), maximum = Math.max(...values);
      const degreeStep = maximum - minimum > 32 ? 10 : maximum - minimum > 14 ? 5 : 4;
      const low = Math.floor((minimum - 1) / degreeStep) * degreeStep;
      const high = Math.max(low + 2 * degreeStep, Math.ceil((maximum + 1) / degreeStep) * degreeStep);
      const x = time => left + (time - start) / (stop - start) * (right - left);
      const y = degrees => bottom - (degrees - low) / (high - low) * (bottom - top);
      grid.replaceChildren();
      for (let degrees = low; degrees <= high; degrees += degreeStep) {
        const position = y(degrees);
        grid.append(svgNode('path', { d: `M${left} ${position}H${right}` }),
          svgNode('text', { x: left - 6, y: position + 3.5, 'text-anchor': 'end' }, degrees));
      }
      for (let time = start; time <= stop; time += timeStep) {
        const position = x(time);
        grid.append(svgNode('path', { d: `M${position} ${top}V${bottom}` }),
          svgNode('text', { x: position, y: bottom + 14, 'text-anchor': 'middle' }, time));
      }
      grid.append(svgNode('path', { class: 'zeroth-chart-axis', d: `M${left} ${top}V${bottom}H${right}` }),
        svgNode('text', { x: 5, y: 13 }, 'T / °C'),
        svgNode('text', { x: right, y: 170, 'text-anchor': 'end' }, 't / s'));
      for (const { field, path, point } of traces) {
        path.setAttribute('d', 'M' + history.map(row =>
          x(row.time).toFixed(1) + ',' + y(row[field]).toFixed(1)).join('L'));
        point.setAttribute('cx', x(now.time));
        point.setAttribute('cy', y(now[field]));
      }
    },
  };
}

function compareReadings({ readingA, readingB, temperatureA, temperatureB }) {
  if ([ [readingA, temperatureA], [readingB, temperatureB] ].some(([reading, actual]) =>
    reading !== null && Math.abs(reading - actual) > 0.05)) {
    return '样品温度已改变。可重新测量 A 和 B。';
  }
  if (readingA === null && readingB === null) return '点击样品或测量按钮，让 C 分别测量 A 和 B。';
  if (readingA === null) return 'B 的稳定读数已记录。接下来测量 A。';
  if (readingB === null) return 'A 的稳定读数已记录。接下来测量 B。';
  if (readingA.toFixed(1) === readingB.toFixed(1)) return '两次稳定读数相同。接通导热桥，观察有无净热流。';
  return '两次稳定读数不同。先判断传热方向，再接通导热桥。';
}

function contactMessage(state) {
  const { contact, contactStartedFlow, prediction, running, settled, connecting } = state;
  if (connecting) {
    if (contact === 'ab') return '导热桥正在接通。';
    return '温度计 C 正在就位。';
  }
  if (contact === 'ab') {
    const outcome = contactStartedFlow > 0 ? 'a-to-b' : contactStartedFlow < 0 ? 'b-to-a' : 'none';
    const direction = outcome === 'a-to-b' ? 'A → B' : 'B → A';
    const evaluation = prediction === null ? '' : prediction === outcome ? '与预测一致。' : '与预测不同。';
    if (outcome === 'none') return '导热桥已接通，无净热流。' + evaluation;
    if (settled) return 'A 与 B 已达到热平衡，净热流为零。' + evaluation;
    if (!running) return '传热已暂停。继续播放可观察温差变化。';
    return '热量从 ' + direction + ' 传递，温差逐渐减小。' + evaluation;
  }
  if ((contact === 'a' || contact === 'b') && !settled) {
    const sample = contact.toUpperCase();
    return running ? 'C 正在测量 ' + sample + '，等待读数稳定。' : '测量 ' + sample + ' 已暂停。';
  }
  return compareReadings(state);
}

export function createZerothLawPanel({ viewport, data, onContact, onCase, onPredict }) {
  const css = node('link');
  css.rel = 'stylesheet';
  css.href = new URL('./thermodynamic-zeroth-law.css', import.meta.url).href;
  document.head.append(css);

  const stage = viewport.parentElement;
  stage.classList.add('zeroth-stage');
  const instrument = node('section', '', 'zeroth-instrument');
  instrument.setAttribute('aria-label', '热平衡实验操作台');
  const conditions = node('div', '', 'zeroth-conditions');
  const setupControls = buttonGroup('样品初始条件', setups, onCase, 'zeroth-setups');
  const predictionControls = buttonGroup('预测净热流方向', predictions, onPredict, 'zeroth-prediction-options');
  const prediction = node('details', '', 'zeroth-prediction');
  prediction.append(node('summary', '先预测（可选）'), predictionControls.group);
  conditions.append(setupControls.group, prediction);
  const contactControls = buttonGroup('选择接触方式', contacts, onContact, 'zeroth-contacts');
  const readings = node('dl', '', 'zeroth-readings');
  readings.setAttribute('aria-label', '温度计当前值和末次稳定读数');
  const values = Object.fromEntries([['current', '温度计 C'], ['a', 'C 测 A'], ['b', 'C 测 B']].map(([slot, label]) => {
    const cell = node('div');
    const reading = node('dd');
    reading.dataset.probeReading = slot;
    cell.append(node('dt', label), reading);
    readings.append(cell);
    return [slot, reading];
  }));
  const status = node('p', '', 'zeroth-contact-status');
  status.setAttribute('role', 'status');
  instrument.append(conditions, contactControls.group, readings, status);
  stage.querySelector('.lab-stage-controls').before(instrument);

  const chart = temperatureChart();
  data.querySelector('#readings').before(chart.figure);
  return {
    show(state) {
      setupControls.select(state.caseName);
      contactControls.select(state.contact);
      predictionControls.select(state.prediction, state.contact === 'ab');
      setText(values.current, state.probeTemperature.toFixed(1) + ' °C');
      for (const [slot, reading] of [['a', state.readingA], ['b', state.readingB]]) {
        const pending = state.contact === slot && (state.connecting || !state.settled);
        const text = pending ? '等待读数稳定' : reading === null ? '未测量' : reading.toFixed(1) + ' °C';
        setText(values[slot], text);
        values[slot].classList.toggle('zeroth-reading-pending', pending || reading === null);
      }
      setText(status, contactMessage(state));
      chart.show(state.history);
    },
  };
}
