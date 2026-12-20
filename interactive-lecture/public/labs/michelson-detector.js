const HALF = 3; // Half-width of the physical observation field in mm.
const FOCAL_LENGTH = 50; // mm
const IMAGE_SIZE = 512;
const TAU = 2 * Math.PI;

export const detectorControls = [
  { key: 'pattern', label: '条纹观察方式', hidden: true, value: 'stripes', options: [
    { value: 'stripes', label: '等厚直条纹' }, { value: 'rings', label: '等倾圆环' },
  ] },
  { key: 'wavelength', label: '波长 λ', value: 550, min: 420, max: 680, step: 5, unit: 'nm' },
  { key: 'displacement', label: '镜面微动 Δd', value: 0, min: -1.5, max: 1.5, step: 0.00125, unit: 'μm' },
  { key: 'tiltX', label: '横向倾角 αₓ', value: 0.14, min: -0.36, max: 0.36, step: 0.01, unit: 'mrad' },
  { key: 'tiltY', label: '纵向倾角 αᵧ', value: 0.04, min: -0.36, max: 0.36, step: 0.01, unit: 'mrad' },
  { key: 'armOffset', label: '基准臂长差 d₀', value: 0.55, min: 0.15, max: 1.2, step: 0.05, digits: 2, unit: 'mm' },
  { key: 'coherence', label: '光源相干长度 Lc', value: 2000, min: 50, max: 5000, step: 50, unit: 'μm' },
  { key: 'probeX', label: '测光点 x', value: 0, min: -3, max: 3, step: 0.05, unit: 'mm', hidden: true },
  { key: 'probeY', label: '测光点 y', value: 0, min: -3, max: 3, step: 0.05, unit: 'mm', hidden: true },
];

export function pathDifference(values, x, y) {
  // mm × mrad gives micrometres. At the focal plane tan(theta) = r / f.
  if (values.pattern === 'rings') {
    const cosTheta = FOCAL_LENGTH / Math.hypot(FOCAL_LENGTH, x, y);
    return 2 * (1000 * values.armOffset + values.displacement) * cosTheta;
  }
  return 2 * (values.displacement + values.tiltX * x + values.tiltY * y);
}

function singleArm(values) {
  return values.arm === 'moving' || values.arm === 'fixed';
}

export function fringeVisibility(values, x, y) {
  if (singleArm(values)) return 0;
  return Math.exp(-Math.abs(pathDifference(values, x, y)) / values.coherence);
}

export function irradiance(values, x, y) {
  if (singleArm(values)) return 0.25;
  return 0.5 * (1 + fringeVisibility(values, x, y) * Math.cos(TAU * pathDifference(values, x, y) * 1000 / values.wavelength));
}

function lightColor(wavelength) {
  const stops = [
    [420, 129, 99, 255], [460, 78, 117, 255], [490, 58, 209, 251],
    [520, 89, 243, 158], [550, 166, 247, 101], [580, 245, 232, 86],
    [610, 255, 157, 80], [640, 252, 99, 68], [680, 237, 76, 79],
  ];
  const index = stops.findIndex(stop => stop[0] >= wavelength);
  if (index <= 0) return stops[index === 0 ? 0 : stops.length - 1].slice(1);
  const a = stops[index - 1], b = stops[index], t = (wavelength - a[0]) / (b[0] - a[0]);
  return a.slice(1).map((v, k) => Math.round(v + t * (b[k + 1] - v)));
}

function makeField() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = IMAGE_SIZE;
  const context = canvas.getContext('2d');
  const image = context.createImageData(IMAGE_SIZE, IMAGE_SIZE);
  const positions = Float64Array.from({ length: IMAGE_SIZE }, (_, i) => ((i + 0.5) / IMAGE_SIZE * 2 - 1) * HALF);
  let cosines;
  let cachedKey;

  function update(values, color) {
    const rings = values.pattern === 'rings';
    const single = singleArm(values);
    const key = [values.wavelength, values.coherence, single, rings, values.displacement, rings ? values.armOffset : values.tiltX, rings ? 0 : values.tiltY].join('/');
    if (key === cachedKey) return false;
    cachedKey = key;
    if (rings && !single && !cosines) {
      cosines = new Float64Array(IMAGE_SIZE ** 2);
      for (let j = 0; j < IMAGE_SIZE; j++) {
        for (let i = 0; i < IMAGE_SIZE; i++) {
          cosines[j * IMAGE_SIZE + i] = FOCAL_LENGTH / Math.sqrt(FOCAL_LENGTH ** 2 + positions[i] ** 2 + positions[j] ** 2);
        }
      }
    }
    const k = 2 * TAU * 1000 / values.wavelength;
    const axialPhase = k * (values.displacement + (rings ? 1000 * values.armOffset : 0));
    for (let j = 0; j < IMAGE_SIZE; j++) {
      const stripeOffset = axialPhase - k * values.tiltY * positions[j];
      for (let i = 0; i < IMAGE_SIZE; i++) {
        const idx = j * IMAGE_SIZE + i;
        const phase = rings && !single ? axialPhase * cosines[idx] : stripeOffset + k * values.tiltX * positions[i];
        const visibility = Math.exp(-Math.abs(phase / k) / values.coherence);
        const intensity = single ? 0.25 : 0.5 * (1 + visibility * Math.cos(phase));
        // Approximate display gamma; the numerical probe and section plot remain linear.
        const display = Math.sqrt(intensity);
        image.data[4 * idx] = 4 + (color[0] - 4) * display;
        image.data[4 * idx + 1] = 8 + (color[1] - 8) * display;
        image.data[4 * idx + 2] = 12 + (color[2] - 12) * display;
        image.data[4 * idx + 3] = 255;
      }
    }
    context.putImageData(image, 0, 0);
    return true;
  }
  return { canvas, update };
}

const FIELD = { x: 36, y: 12, side: 248, width: 312, height: 284 };
const NAMESPACE = 'http://www.w3.org/2000/svg';
function svgElement(tag, attributes) {
  const node = document.createElementNS(NAMESPACE, tag);
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
  return node;
}

function makeProfile(host) {
  const plot = svgElement('svg', { viewBox: '-31 -2 281 76', role: 'img', 'aria-label': '沿测光点所在水平线的相对光强曲线，横轴从负三至正三毫米，纵轴从零至百分之百' });
  const grid = svgElement('path', { d: 'M0 5H240 M0 30H240 M0 55H240', stroke: '#4c6472', 'stroke-width': '.65', fill: 'none' });
  const curve = svgElement('path', { fill: 'none', 'stroke-width': '1.8', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
  const guide = svgElement('path', { d: 'M0 0V60', stroke: '#e1ebef', 'stroke-dasharray': '2 3', opacity: '.72' });
  const dot = svgElement('circle', { r: '2.8', stroke: '#10232e', 'stroke-width': '1.25', fill: '#fff' });
  plot.append(grid, curve, guide, dot);
  for (const [x, y, anchor, value] of [[-4, 9, 'end', '100%'], [-4, 57, 'end', '0'], [0, 69, 'start', '−3'], [120, 69, 'middle', 'x / mm'], [240, 69, 'end', '+3']]) {
    const tick = svgElement('text', { x, y, 'text-anchor': anchor, fill: '#bfced4', 'font-size': '10' });
    tick.textContent = value;
    plot.append(tick);
  }
  host.append(plot);
  return (values, color) => {
    const points = [];
    for (let x = 0; x <= 240; x++) {
      points.push((x === 0 ? 'M' : 'L') + x + ' ' + (55 - 50 * irradiance(values, 2 * HALF * x / 240 - HALF, values.probeY)).toFixed(2));
    }
    curve.setAttribute('d', points.join(' '));
    curve.setAttribute('stroke', 'rgb(' + color.join(',') + ')');
    const x = 240 * (values.probeX + HALF) / (2 * HALF);
    guide.setAttribute('transform', 'translate(' + x + ' 0)');
    dot.setAttribute('cx', x);
    dot.setAttribute('cy', 55 - 50 * irradiance(values, values.probeX, values.probeY));
  };
}

function drawInstrument(canvas, image, values) {
  const { x, y, width, height, side } = FIELD;
  const ctx = canvas.getContext('2d');
  ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
  ctx.fillStyle = '#101e26';
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(image, x, y, side, side);
  ctx.strokeStyle = '#82979d';
  ctx.lineWidth = 0.65;
  ctx.strokeRect(x - 0.5, y - 0.5, side + 1, side + 1);
  ctx.fillStyle = '#c7d5db';
  ctx.font = '9px system-ui,sans-serif';
  for (let i = 0; i <= 12; i++) {
    const dx = side * i / 12;
    const major = i % 2 === 0;
    ctx.beginPath();
    ctx.moveTo(x + dx, y + side + 1); ctx.lineTo(x + dx, y + side + (major ? 5 : 3));
    ctx.moveTo(x - 1, y + dx); ctx.lineTo(x - (major ? 5 : 3), y + dx);
    ctx.stroke();
    if (!major) continue;
    ctx.textAlign = 'center'; ctx.fillText(String(i / 2 - HALF), x + dx, y + side + 16);
    ctx.textAlign = 'right'; ctx.fillText(String(HALF - i / 2), x - 9, y + dx + 3);
  }
  ctx.textAlign = 'right'; ctx.fillText('mm', width - 2, y + side + 16);
  const px = x + side * (values.probeX + HALF) / (2 * HALF);
  const py = y + side * (HALF - values.probeY) / (2 * HALF);
  ctx.save();
  ctx.beginPath(); ctx.rect(x, y, side, side); ctx.clip();
  ctx.strokeStyle = 'rgba(225,238,244,.65)'; ctx.setLineDash([1, 4]);
  ctx.beginPath(); ctx.moveTo(x, py); ctx.lineTo(x + side, py); ctx.stroke();
  ctx.setLineDash([]);
  for (const [stroke, weight] of [['#10202a', 3], ['#fff', 1.25]]) {
    ctx.strokeStyle = stroke; ctx.lineWidth = weight;
    ctx.beginPath(); ctx.arc(px, py, 4.8, 0, TAU);
    ctx.moveTo(px - 10, py); ctx.lineTo(px - 3, py); ctx.moveTo(px + 3, py); ctx.lineTo(px + 10, py);
    ctx.moveTo(px, py - 10); ctx.lineTo(px, py - 3); ctx.moveTo(px, py + 3); ctx.lineTo(px, py + 10);
    ctx.stroke();
  }
  ctx.restore();
}

function connectInstrument({ data, applyValues, getValues }, image) {
  if (!document.querySelector('link[data-michelson-detector]')) {
    const sheet = document.createElement('link');
    sheet.rel = 'stylesheet'; sheet.href = new URL('./michelson-detector.css', import.meta.url).href;
    sheet.dataset.michelsonDetector = '';
    document.head.append(sheet);
  }
  const figure = document.createElement('figure');
  figure.className = 'optics-detector michelson-detector';
  figure.innerHTML = '<figcaption>观察屏测光</figcaption><div class="md-body"><div class="md-image"><canvas tabindex="0" aria-label="测光面板，点选位置或用方向键移动探针"></canvas></div><div class="md-measure"><div class="md-meter"><span>测光点相对强度</span><output></output><small class="md-position"></small></div><div class="md-profile"><div>水平光强剖面</div></div><p class="md-step-label"></p><div class="md-actions"></div></div></div>';
  data.querySelector('.lab-pane-heading').after(figure);
  const canvas = figure.querySelector('canvas');
  canvas.width = FIELD.width * 3; canvas.height = FIELD.height * 3;
  const output = figure.querySelector('output');
  const position = figure.querySelector('.md-position');
  const stepLabel = figure.querySelector('.md-step-label');
  const profile = makeProfile(figure.querySelector('.md-profile'));
  function pick(event) {
    const rect = canvas.getBoundingClientRect();
    const u = ((event.clientX - rect.left) / rect.width * FIELD.width - FIELD.x) / FIELD.side;
    const v = ((event.clientY - rect.top) / rect.height * FIELD.height - FIELD.y) / FIELD.side;
    if (u < 0 || u > 1 || v < 0 || v > 1) return;
    applyValues({ probeX: (2 * u - 1) * HALF, probeY: (1 - 2 * v) * HALF });
  }
  canvas.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    canvas.setPointerCapture(event.pointerId); pick(event);
  });
  canvas.addEventListener('pointermove', event => { if (canvas.hasPointerCapture(event.pointerId)) pick(event); });
  canvas.addEventListener('keydown', event => {
    if (event.altKey || event.metaKey || event.ctrlKey) return;
    const { probeX, probeY } = getValues(), step = event.shiftKey ? 0.5 : 0.05;
    const choices = { ArrowLeft: { probeX: probeX - step }, ArrowRight: { probeX: probeX + step },
      ArrowUp: { probeY: probeY + step }, ArrowDown: { probeY: probeY - step }, Home: { probeX: 0, probeY: 0 } };
    if (choices[event.key]) { event.preventDefault(); applyValues(choices[event.key]); }
  });
  const steps = [-1, 1].map(sign => {
    const button = document.createElement('button');
    button.type = 'button'; button.className = 'lab-control'; button.textContent = sign > 0 ? '推进 λ/4' : '后退 λ/4';
    button.addEventListener('click', () => {
      const { wavelength, displacement } = getValues();
      applyValues({ displacement: displacement + sign * wavelength / 4000 });
    });
    figure.querySelector('.md-actions').append(button);
    return button;
  });
  const settingRows = Object.fromEntries(['tiltX', 'tiltY', 'armOffset'].map(key => [key, document.getElementById('setting-' + key)?.closest('.lab-setting')]));
  return (values, color, measured) => {
    const rings = values.pattern === 'rings';
    for (const key of Object.keys(settingRows)) if (settingRows[key]) settingRows[key].hidden = key === 'armOffset' ? !rings : rings;
    drawInstrument(canvas, image, values);
    profile(values, color);
    output.textContent = measured;
    position.textContent = 'x ' + values.probeX.toFixed(2) + '　y ' + values.probeY.toFixed(2) + ' mm';
    stepLabel.textContent = '镜面微动 ' + Number(values.displacement.toFixed(5)) + ' μm';
    steps[0].disabled = values.displacement - values.wavelength / 4000 < -1.5 - 1e-10;
    steps[1].disabled = values.displacement + values.wavelength / 4000 > 1.5 + 1e-10;
  };
}

export function createMichelsonDetector(THREE) {
  const field = makeField();
  const texture = new THREE.CanvasTexture(field.canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.magFilter = THREE.LinearFilter;
  let renderInstrument;
  return {
    texture,
    connect(context) { renderInstrument = connectInstrument(context, field.canvas); },
    update(values) {
      const color = lightColor(values.wavelength);
      if (field.update(values, color)) texture.needsUpdate = true;
      const measured = (100 * irradiance(values, values.probeX, values.probeY)).toFixed(1) + '%';
      renderInstrument?.(values, color, measured);
      const rings = values.pattern === 'rings', single = singleArm(values);
      const tilt = Math.hypot(values.tiltX, values.tiltY);
      const rows = [
        { label: '测光点 (x, y)', value: '(' + values.probeX.toFixed(2) + ', ' + values.probeY.toFixed(2) + ') mm' },
        { label: '测光点相对强度', value: measured },
        { label: '中心光程差', value: pathDifference(values, 0, 0).toFixed(3) + ' μm' },
        { label: '测光点条纹可见度 V', value: single ? '单臂无条纹' : (100 * fringeVisibility(values, values.probeX, values.probeY)).toFixed(1) + '%' },
        { label: '等效光谱宽度 λ²/Lc', value: (values.wavelength ** 2 / (1000 * values.coherence)).toFixed(3) + ' nm' },
        { label: '中心条纹移动周期数', value: single ? '—' : (2000 * values.displacement / values.wavelength).toFixed(2) + ' 周' },
        { label: '中心相对强度', value: (100 * irradiance(values, 0, 0)).toFixed(1) + '%' },
      ];
      if (rings) {
        rows.push({ label: '探测倾角 θ', value: (Math.atan(Math.hypot(values.probeX, values.probeY) / FOCAL_LENGTH) * 180 / Math.PI).toFixed(2) + '°' });
        rows.push({ label: '焦距 f', value: FOCAL_LENGTH + ' mm' });
      } else {
        rows.push({ label: '相邻明纹间距', value: single ? '—' : tilt ? (values.wavelength / (2000 * tilt)).toFixed(2) + ' mm' : '屏面均匀' });
      }
      return rows;
    },
  };
}
