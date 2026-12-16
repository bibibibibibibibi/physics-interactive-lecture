const svgNamespace = 'http://www.w3.org/2000/svg';
const plot = { left: 54, right: 325, top: 23, bottom: 168 };
const visibleSeconds = 30;
const chartModes = {
  angularMomentum: {
    label: '角动量随时间 L–t', axis: 'L / kg·m²/s', field: 'angularMomentum', unit: 'kg·m²/s',
    digits: 3, minimum: .1, zero: true, reference: '基准角动量',
  },
  omega: {
    label: '角速度随时间 ω–t', axis: 'ω / rad/s', field: 'omega', unit: 'rad/s',
    digits: 2, minimum: 4, zero: true, reference: '基准角速度',
    note: '在角动量相同的条件下，配重靠近转轴，转动惯量减小，转速升高。',
  },
  kineticEnergy: {
    label: '转动动能随时间 K–t', axis: 'K / J', field: 'kineticEnergy', unit: 'J',
    digits: 3, minimum: .25, zero: true, reference: '基准转动动能',
    note: '无外力矩时，配重向内移动会使转动动能增加。增加的能量来自移动配重所做的功。',
  },
  inertia: {
    label: '转动惯量随时间 I–t', axis: 'I / kg·m²', field: 'inertia', unit: 'kg·m²',
    digits: 3, minimum: .035, zero: false, reference: '基准转动惯量',
    note: '两块配重到转轴的距离始终相等。把两块配重一起向外移，转动惯量增加。',
  },
  inertiaOmega: {
    label: '角速度与转动惯量 ω–I', axis: 'ω / rad/s', field: 'omega', unit: 'rad/s',
    digits: 2, minimum: 4, zero: true, reference: '守恒模型 ω = L₀ / I',
    note: '虚线按基准角动量计算。外力矩改变角动量时，轨迹会偏离这条曲线。',
  },
};
let chartCount = 0;

function html(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text) element.textContent = text;
  return element;
}

function svg(tag, attributes, text) {
  const element = document.createElementNS(svgNamespace, tag);
  for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value);
  if (text) element.textContent = text;
  return element;
}

function setText(element, text) {
  if (element.textContent !== text) element.textContent = text;
}

function setAttribute(element, name, value) {
  const next = String(value);
  if (next !== element.getAttribute(name)) element.setAttribute(name, next);
}

function niceStep(span, count) {
  const rough = span / count;
  const power = 10 ** Math.floor(Math.log10(rough));
  const normalized = rough / power;
  return ([1, 2, 2.5, 5, 10].find(step => step >= normalized) ?? 10) * power;
}

function scale(minimum, maximum, count, roundedBounds = true) {
  const step = niceStep(maximum - minimum, count);
  const min = roundedBounds ? Math.floor((minimum + step * 1e-9) / step) * step : minimum;
  const max = roundedBounds ? Math.ceil((maximum - step * 1e-9) / step) * step : maximum;
  const first = Math.ceil((min - step * 1e-9) / step);
  const last = Math.floor((max + step * 1e-9) / step);
  const ticks = Array.from({ length: last - first + 1 }, (_, index) => (first + index) * step);
  return { min, max, ticks };
}

function tickText(value) {
  return Number(value.toPrecision(6)).toString().replace('-', '−');
}

function domain(values, mode) {
  let min = Math.min(...values);
  let max = Math.max(...values);
  if (mode.zero) {
    min = Math.min(0, min);
    max = Math.max(0, max);
  }
  if (max - min < mode.minimum) {
    const pad = (mode.minimum - (max - min)) / 2;
    // Start from the origin for one-sign quantities. A changing sign expands both sides.
    if (!mode.zero || min < 0) min -= pad;
    if (!mode.zero || max > 0 || min === 0) max += pad;
    if (max - min < mode.minimum && min === 0) max = mode.minimum;
    if (max - min < mode.minimum && max === 0) min = -mode.minimum;
  }
  const pad = (max - min) * .06;
  return scale(min === 0 && mode.zero ? 0 : min - pad, max === 0 && mode.zero ? 0 : max + pad, 4);
}

export function createAngularChart() {
  const figure = html('figure', 'angular-diagram');
  const caption = html('figcaption', 'angular-diagram-heading');
  const title = html('span', 'angular-diagram-title', '实时曲线');
  const select = html('select', 'lab-control angular-diagram-select');
  select.setAttribute('aria-label', '选择图表');
  for (const [value, mode] of Object.entries(chartModes)) {
    select.add(new Option(mode.label, value));
  }
  const currentValue = html('span', 'angular-diagram-value', '—');
  const currentUnit = html('span', 'angular-diagram-unit');
  const readout = html('div', 'angular-diagram-reading');
  readout.append(currentValue, currentUnit);
  caption.append(title, select, readout);

  const clipId = 'angular-plot-window-' + (++chartCount);
  const canvas = svg('svg', { class: 'angular-diagram-plot', viewBox: '0 0 340 206', role: 'img' });
  const description = svg('title', {});
  const definitions = svg('defs', {});
  const clipPath = svg('clipPath', { id: clipId });
  clipPath.append(svg('rect', { x: plot.left, y: plot.top, width: plot.right - plot.left, height: plot.bottom - plot.top }));
  definitions.append(clipPath);
  const axes = svg('g', { class: 'angular-diagram-axes' });
  const data = svg('g', { 'clip-path': `url(#${clipId})` });
  const theory = svg('path', { class: 'angular-diagram-theory' });
  const trace = svg('path', { class: 'angular-diagram-trace' });
  const anchor = svg('circle', { class: 'angular-diagram-anchor', r: 4.25 });
  const cursor = svg('circle', { class: 'angular-diagram-cursor', r: 4.75 });
  data.append(theory, trace);
  canvas.append(description, definitions, axes, data, anchor, cursor);

  const legend = html('ul', 'angular-diagram-legend');
  function key(type, label) {
    const item = html('li', type);
    const line = html('span', 'angular-diagram-swatch');
    line.setAttribute('aria-hidden', 'true');
    const name = html('span', '', label);
    item.append(line, name);
    legend.append(item);
    return { item, name };
  }
  key('is-measured', '模拟轨迹');
  const modelKey = key('is-reference', '基准线');
  const pointKey = key('is-baseline', '标记点');
  const detail = html('p', 'angular-diagram-note');
  figure.append(caption, canvas, legend, detail);

  let modeName = 'angularMomentum';
  let lastUpdate;
  let lastAxes;

  function drawAxes(xScale, yScale, X, Y, xLabel, yLabel) {
    const key = [xScale.ticks.join(), yScale.ticks.join(), xScale.min, xScale.max, modeName].join('/');
    if (key === lastAxes) return;
    lastAxes = key;
    const elements = [];
    for (const t of xScale.ticks) {
      const x = X(t);
      const first = t === xScale.ticks[0];
      const last = t === xScale.ticks.at(-1);
      const alignment = first && x < plot.left + 9 ? 'start' : last && x > plot.right - 9 ? 'end' : 'middle';
      elements.push(svg('path', { d: `M${x} ${plot.top} V${plot.bottom}` }));
      elements.push(svg('text', {
        x, y: plot.bottom + 17, 'text-anchor': alignment,
      }, tickText(t)));
    }
    for (const t of yScale.ticks) {
      const y = Y(t);
      elements.push(svg('path', {
        d: `M${plot.left} ${y} H${plot.right}`, class: t === 0 ? 'angular-zero-line' : '',
      }));
      elements.push(svg('text', { x: plot.left - 6, y: y + 4, 'text-anchor': 'end' }, tickText(t)));
    }
    elements.push(svg('path', { class: 'angular-axis-frame', d: `M${plot.left} ${plot.top} V${plot.bottom} H${plot.right}` }));
    elements.push(svg('text', { class: 'angular-axis-label', x: 5, y: 12 }, yLabel));
    elements.push(svg('text', {
      class: 'angular-axis-label', x: plot.right, y: 202, 'text-anchor': 'end',
    }, xLabel));
    axes.replaceChildren(...elements);
  }

  function update(history = [], sample = null, reference = null) {
    lastUpdate = [history, sample, reference];
    const mode = chartModes[modeName];
    const inertiaPlot = modeName === 'inertiaOmega';
    const xField = inertiaPlot ? 'inertia' : 'time';
    const current = sample ?? history.at(-1);
    const hasSample = current && Number.isFinite(current[xField]) && Number.isFinite(current[mode.field]);
    const hasReference = reference && Number.isFinite(reference[xField]) && Number.isFinite(reference[mode.field]);
    const theoretical = hasReference && (!inertiaPlot || Number.isFinite(reference.angularMomentum));
    const end = Math.max(10, Math.ceil((current?.time ?? 0) / 5) * 5);
    const start = Math.max(0, end - visibleSeconds);
    const candidates = history.slice(-720);
    const first = candidates.findIndex(point => point.time >= start);
    const samples = candidates.slice(Math.max(0, first - 1)).filter(point =>
      Number.isFinite(point[xField]) && Number.isFinite(point[mode.field]) &&
      (!inertiaPlot || point.inertia > 0));
    if (hasSample && samples.at(-1) !== current) samples.push(current);

    let xScale = scale(start, end, 5, false);
    const values = samples.map(point => point[mode.field]);
    if (hasReference) values.push(reference[mode.field]);
    if (inertiaPlot) {
      const inertias = samples.map(point => point.inertia);
      if (hasReference) inertias.push(reference.inertia);
      const min = inertias.length ? Math.min(...inertias) : .025;
      const max = inertias.length ? Math.max(...inertias) : .13;
      const margin = .18 * Math.max(max - min, .57 * max);
      const low = Math.max(.005,min-margin);
      const high = max+margin;
      // Keep the left bound positive so a signed L₀ has a finite inverse curve.
      xScale = scale(low, high, 4, false);
      if (theoretical) values.push(reference.angularMomentum / low, reference.angularMomentum / high);
    }
    const yScale = domain(values.length ? values : [0], mode);
    const X = value => plot.left + (value - xScale.min) * (plot.right - plot.left) / (xScale.max - xScale.min);
    const Y = value => plot.bottom - (value - yScale.min) * (plot.bottom - plot.top) / (yScale.max - yScale.min);
    drawAxes(xScale, yScale, X, Y, inertiaPlot ? 'I / kg·m²' : 't / s', mode.axis);
    const pair = (x, y) => `${X(x).toFixed(2)},${Y(y).toFixed(2)}`;
    const path = points => points.map(([x, y], index) => (index ? 'L' : 'M') + pair(x, y)).join('');
    setAttribute(trace, 'd', path(samples.map(point => [point[xField], point[mode.field]])));

    let modelPath = '';
    if (theoretical && inertiaPlot) {
      modelPath = path(Array.from({ length: 81 }, (_, i) => {
        const inertia = xScale.min + i / 80 * (xScale.max - xScale.min);
        return [inertia, reference.angularMomentum / inertia];
      }));
    } else if (theoretical) {
      modelPath = path([[xScale.min, reference[mode.field]], [xScale.max, reference[mode.field]]]);
    }
    setAttribute(theory, 'd', modelPath);
    function mark(element, row, visible) {
      setAttribute(element, 'visibility', visible ? 'visible' : 'hidden');
      if (!visible) return;
      setAttribute(element, 'cx', X(row[xField]).toFixed(2));
      setAttribute(element, 'cy', Y(row[mode.field]).toFixed(2));
    }
    const anchorVisible = hasReference && reference[xField] >= xScale.min && reference[xField] <= xScale.max;
    mark(anchor, reference, anchorVisible);
    mark(cursor, current, hasSample);
    modelKey.item.hidden = !theoretical;
    setText(modelKey.name, mode.reference);
    pointKey.item.hidden = !anchorVisible;
    const shown = hasSample ? current[mode.field].toFixed(mode.digits).replace('-', '−') : '—';
    setText(description, mode.label + '，当前 ' + shown + ' ' + mode.unit);
    setText(currentValue, shown);
    setText(currentUnit, mode.unit);
    const note = mode.note ?? (Math.abs(sample?.torque ?? 0) > 0.0001
      ? '外力矩恒定时，曲线斜率等于带符号的外力矩。'
      : '无外力矩时，移动配重并观察曲线是否保持水平。');
    setText(detail, (start > 0 && !inertiaPlot ? '当前窗口宽度为 30 秒。' : '') + note);
  }

  function selectMode(mode) {
    if (!Object.hasOwn(chartModes, mode) || modeName === mode) return;
    modeName = mode;
    select.value = mode;
    update(...(lastUpdate ?? []));
  }
  select.addEventListener('change', () => selectMode(select.value));
  update();
  return { figure, update, selectMode };
}
