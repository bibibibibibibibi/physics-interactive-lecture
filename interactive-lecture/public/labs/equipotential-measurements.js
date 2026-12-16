import { createLabel } from './lab-visuals.js';

const POINTS = {
  A: { color: '#73d8ef', labelHeight: 0.22 },
  B: { color: '#c8afff', labelHeight: -0.23 },
};
const PROFILE_SAMPLES = 151;
const CONNECTOR_DASHES = 24;

function create(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text) element.textContent = text;
  return element;
}

function volts(value, signed = false) {
  if (value === null) return '—';
  const rounded = Number(value.toFixed(2));
  return (signed && rounded > 0 ? '+' : '') + rounded.toFixed(2) + ' V';
}

function makeChart(canvas) {
  const context = canvas.getContext('2d');
  let samples = [];
  let distance = 0;

  function paint() {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height || !samples.length) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    context.setTransform(dpr, 0, 0, dpr, 0, 0);

    const valid = samples.filter(value => value !== null);
    const low = Math.min(...valid);
    const high = Math.max(...valid);
    const padding = Math.max(0.12, (high - low) * 0.13);
    const min = low - padding;
    const max = high + padding;
    const left = width < 230 ? 38 : 44;
    const right = width - 12;
    const top = 26;
    const bottom = height - 29;
    const x = index => left + (right - left) * index / (samples.length - 1);
    const y = voltage => top + (bottom - top) * (max - voltage) / (max - min);

    context.font = '11px system-ui, sans-serif';
    context.fillStyle = '#afc9e3';
    context.textBaseline = 'alphabetic';
    context.textAlign = 'left';
    context.fillText('电势（V）', 10, 16);
    const axisY = min < 0 && max > 0 ? y(0) : y((min + max) / 2);
    const ticks = [[max, top], [min < 0 && max > 0 ? 0 : (min + max) / 2, axisY], [min, bottom]];
    context.textBaseline = 'middle';
    context.textAlign = 'right';
    for (const [voltage, position] of ticks) {
      context.fillText(Number(voltage.toFixed(max - min < 2 ? 2 : 1)).toString(), left - 5, position);
      context.strokeStyle = voltage === 0 ? '#7a94b1' : '#374e68';
      context.beginPath();
      context.moveTo(left, position);
      context.lineTo(right, position);
      context.stroke();
    }
    context.strokeStyle = '#718ca9';
    context.beginPath();
    context.moveTo(left, top);
    context.lineTo(left, bottom);
    context.lineTo(right, bottom);
    context.stroke();

    const color = context.createLinearGradient(left, 0, right, 0);
    color.addColorStop(0, POINTS.A.color);
    color.addColorStop(1, POINTS.B.color);
    context.strokeStyle = color;
    context.lineWidth = 1.8;
    context.lineJoin = 'round';
    context.lineCap = 'round';
    context.beginPath();
    let contiguous = false;
    samples.forEach((voltage, index) => {
      if (voltage === null) contiguous = false;
      else {
        if (contiguous) context.lineTo(x(index), y(voltage));
        else context.moveTo(x(index), y(voltage));
        contiguous = true;
      }
    });
    context.stroke();
    for (const [index, point] of [[0, 'A'], [samples.length - 1, 'B']]) {
      const voltage = samples[index];
      if (voltage === null) continue;
      context.fillStyle = POINTS[point].color;
      context.beginPath();
      context.arc(x(index), y(voltage), 3, 0, 2 * Math.PI);
      context.fill();
    }
    context.fillStyle = POINTS.A.color;
    context.textAlign = 'left';
    context.fillText('A · 0', left, bottom + 15);
    context.fillStyle = POINTS.B.color;
    context.textAlign = 'right';
    context.fillText('B · ' + distance.toFixed(2) + ' m', right, bottom + 15);
  }

  new ResizeObserver(paint).observe(canvas);
  return (nextSamples, nextDistance) => {
    samples = nextSamples;
    distance = nextDistance;
    paint();
  };
}

function createMarks(THREE, scene) {
  const pins = {};
  const pin = new THREE.SphereGeometry(0.051, 18, 12);
  const rim = new THREE.TorusGeometry(0.094, 0.012, 8, 32);
  for (const [key, style] of Object.entries(POINTS)) {
    const group = new THREE.Group();
    group.name = 'Potential measurement ' + key;
    const ink = new THREE.MeshBasicMaterial({ color: style.color, toneMapped: false });
    const ring = new THREE.Mesh(rim, ink);
    ring.rotation.x = Math.PI / 2;
    const label = createLabel(THREE, key, { color: style.color, height: 0.21, position: [0, style.labelHeight, 0] });
    label.renderOrder = 30;
    group.add(new THREE.Mesh(pin, ink), ring, label);
    group.visible = false;
    pins[key] = group;
    scene.add(group);
  }

  const connector = new THREE.Group();
  connector.name = 'Potential measurement segment AB';
  const shaft = new THREE.CylinderGeometry(0.012, 0.012, 1, 8);
  const material = new THREE.MeshBasicMaterial({
    color: '#b4c9f1', transparent: true, opacity: 0.80, depthWrite: false, toneMapped: false,
  });
  for (let index = 0; index < CONNECTOR_DASHES; index++) connector.add(new THREE.Mesh(shaft, material));
  connector.visible = false;
  scene.add(connector);
  const direction = new THREE.Vector3();
  const start = new THREE.Vector3();
  const end = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0);
  return ({ A, B }) => {
    for (const [key, coords] of Object.entries({ A, B })) {
      pins[key].visible = Boolean(coords);
      if (coords) pins[key].position.fromArray(coords);
    }
    connector.visible = Boolean(A && B);
    if (!connector.visible) return;
    start.fromArray(A);
    end.fromArray(B);
    direction.subVectors(end, start);
    const length = direction.length();
    connector.visible = length > 1e-6;
    if (!connector.visible) return;
    direction.normalize();
    for (let i = 0; i < CONNECTOR_DASHES; i++) {
      const dash = connector.children[i];
      dash.position.copy(start).lerp(end, (i + 0.5) / CONNECTOR_DASHES);
      dash.quaternion.setFromUnitVectors(up, direction);
      dash.scale.y = 0.60 * length / CONNECTOR_DASHES;
    }
  };
}

export function connectEquipotentialMeasurements({
  THREE, scene, host, getProbe, getPotential, getFieldKey, invalidate,
}) {
  const section = create('section', 'equipotential-measurements');
  const heading = create('h3', null, '两点电势测量');
  const header = create('div', 'potential-measurement-header');
  const clear = create('button', 'lab-control potential-clear', '清空两点');
  clear.type = 'button';
  clear.id = 'clear-probe-points';
  header.append(heading, clear);

  const instructions = create('p', 'potential-measurement-instructions', '移动探针，分别记录 A、B 两点，比较电势差与沿途电势。');
  const actions = create('div', 'potential-measurement-actions');
  const warning = create('p', 'potential-measurement-warning', '探针距电荷过近。移动探针后再记录。');
  warning.hidden = true;
  const cards = create('div', 'potential-measurement-cards');
  const records = { A: null, B: null };
  const controls = {};

  for (const key of Object.keys(POINTS)) {
    const id = key.toLowerCase();
    const button = create('button', 'lab-control potential-mark', '记录 ' + key + ' 点');
    button.type = 'button';
    button.id = 'record-probe-' + id;
    button.dataset.point = key;
    button.addEventListener('click', () => record(key));
    actions.append(button);

    const point = create('div', 'potential-measurement-point');
    point.dataset.point = key;
    const title = create('span', 'potential-measurement-point-title', key + ' 点 · V');
    title.id = 'potential-title-' + id;
    title.append(create('sub', null, key));
    const value = create('output', 'potential-measurement-point-value', '—');
    value.id = 'potential-' + id;
    value.setAttribute('aria-labelledby', title.id);
    const coordinates = create('span', 'potential-measurement-point-coordinates', '等待记录');
    point.append(title, value, coordinates);
    controls[key] = { button, value, coordinates };
    cards.append(point);
  }

  const differences = create('dl', 'potential-measurement-summary');
  const deltaRow = create('div');
  const deltaLabel = create('dt');
  deltaLabel.append('ΔV = V', create('sub', null, 'B'), ' − V', create('sub', null, 'A'));
  const delta = create('dd', null, '—');
  delta.id = 'potential-difference';
  deltaRow.append(deltaLabel, delta);
  const distanceRow = create('div');
  const distanceValue = create('dd', null, '—');
  distanceValue.id = 'potential-distance';
  distanceRow.append(create('dt', null, '两点间距 |AB|'), distanceValue);
  differences.append(deltaRow, distanceRow);

  const figure = create('figure', 'potential-measurement-profile');
  const canvas = create('canvas', 'potential-profile-plot');
  canvas.id = 'potential-profile';
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', '从 A 点到 B 点的电势剖面');
  const note = create('p', 'potential-profile-note');
  figure.append(create('figcaption', null, '沿 AB 的电势'), canvas, note);
  figure.hidden = true;

  const status = create('p', 'potential-measurement-status');
  status.setAttribute('role', 'status');
  section.append(header, instructions, actions, warning, cards, differences, figure, status);
  host.replaceChildren(section);

  const draw = makeChart(canvas);
  const moveMarks = createMarks(THREE, scene);
  let fieldKey;

  function refresh() {
    const values = {};
    for (const [key, coordinates] of Object.entries(records)) {
      const control = controls[key];
      const value = coordinates ? getPotential(coordinates) : null;
      values[key] = value;
      control.value.textContent = coordinates && value === null ? '距电荷过近' : volts(value);
      control.coordinates.textContent = coordinates ? '(' + coordinates.map(v => v.toFixed(2)).join(', ') + ') m' : '等待记录';
    }
    clear.disabled = !(records.A || records.B);
    delta.textContent = (values.A === null || values.B === null) ? '—' : volts(values.B - values.A, true);
    const { A, B } = records;
    figure.hidden = !(A && B);
    distanceValue.textContent = '—';
    if (figure.hidden) return;

    const displacement = A.map((coordinate, i) => B[i] - coordinate);
    const distance = Math.hypot(...displacement);
    distanceValue.textContent = distance.toFixed(2) + ' m';
    const samples = distance > 1e-6 ? Array.from({ length: PROFILE_SAMPLES }, (_, i) => {
      const fraction = i / (PROFILE_SAMPLES - 1);
      return getPotential(A.map((coordinate, j) => coordinate + fraction * displacement[j]));
    }) : [];
    const missing = samples.filter(value => value === null).length;
    canvas.hidden = !samples.length || missing === samples.length;
    note.textContent = '';
    note.hidden = !canvas.hidden && missing === 0;
    if (!samples.length) note.textContent = '两点重合。移动探针再记录，才能比较沿途电势。';
    else if (missing === samples.length) note.textContent = '线段距电荷过近，当前没有可绘制的样点。';
    else if (missing) note.textContent = '曲线缺口对应距电荷过近的区段。';
    canvas.setAttribute('aria-label', '从 A 到 B 的电势随距离变化。A 点电势 ' + volts(values.A)
      + '，B 点电势 ' + volts(values.B) + '，距离 ' + distanceValue.textContent
      + (missing ? '，图中跳过距电荷过近的样点。' : '。'));
    draw(canvas.hidden ? [] : samples, distance);
  }

  function record(key) {
    const positions = getProbe();
    if (!positions || getPotential(positions) === null) return;
    records[key] = Array.from(positions);
    refresh();
    moveMarks(records);
    status.textContent = '已记录 ' + key + ' 点。';
    invalidate();
  }

  function reset() {
    records.A = records.B = null;
    refresh();
    moveMarks(records);
    status.textContent = '';
    invalidate();
  }

  clear.addEventListener('click', () => {
    reset();
    status.textContent = '已清空 A、B 点。';
  });

  function update() {
    const position = getProbe();
    const invalid = !position || getPotential(position) === null;
    warning.hidden = !invalid;
    for (const { button } of Object.values(controls)) button.disabled = invalid;
    const configuration = getFieldKey();
    if (configuration !== fieldKey) {
      fieldKey = configuration;
      refresh();
    }
  }

  refresh();
  update();
  return { update, reset };
}
