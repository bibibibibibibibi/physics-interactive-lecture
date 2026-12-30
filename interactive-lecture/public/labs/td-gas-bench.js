import { workshop, graph, loadStyle } from './td-workbench.js';

// Add gas-specific geometry and graduated instruments to the shared workshop.
export function gasBench({ THREE: T, scene, renderer }, title) {
  const base = workshop(T, scene, renderer, title);
  const { bench: body, mat, glass, dispose } = base;
  const { dark } = mat;
  function group(name, parent = body) {
    const part = base.group(parent);
    part.name = name;
    return part;
  }
  function mesh(geometry, mat, x, y, z, parent = body) {
    const part = base.mesh(parent, geometry, mat, x, y, z);
    if (mat.isMeshBasicMaterial) part.castShadow = part.receiveShadow = false;
    return part;
  }
  function box(w, h, d, x, y, z, mat, parent) {
    return mesh(new T.BoxGeometry(w, h, d), mat, x, y, z, parent);
  }
  function cylinder(r, h, x, y, z, mat, axis = 'y', parent, segments = 48) {
    const part = mesh(new T.CylinderGeometry(r, r, h, segments), mat, x, y, z, parent);
    if (axis === 'x') part.rotation.z = -Math.PI / 2;
    if (axis === 'z') part.rotation.x = Math.PI / 2;
    return part;
  }
  function ring(r, thickness, x, y, z, mat, axis = 'z', parent) {
    const part = mesh(new T.TorusGeometry(r, thickness, 10, 80), mat, x, y, z, parent);
    if (axis === 'x') part.rotation.y = Math.PI / 2;
    if (axis === 'y') part.rotation.x = Math.PI / 2;
    return part;
  }
  function label(w, h, x, y, z, parent) {
    const { plane, draw } = base.plate(parent ?? body, x, y, z, w, h, 640);
    plane.material.transparent = true;
    return { draw: paint => draw((ctx, width, height) => {
      ctx.clearRect(0, 0, width, height);
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'center';
      paint(ctx, width, height);
    }) };
  }
  function screen(width, height, x, y, z, parent) {
    box(width + .08, height + .08, .12, x, y, z - .069, dark, parent);
    const { draw } = label(width, height, x, y, z, parent);
    return (caption, value) => draw((ctx, w, h) => {
      ctx.fillStyle = '#10272d';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#a5c5c2';
      ctx.font = '500 ' + h * .21 + 'px system-ui,sans-serif';
      ctx.fillText(caption, w * .5, h * .26, w * .93);
      ctx.fillStyle = '#abffdb';
      ctx.font = '600 ' + h * .4 + 'px system-ui,sans-serif';
      ctx.fillText(value, w * .5, h * .67, w * .9);
    });
  }
  return { body, ...mat, chrome: mat.polished, enamel: mat.paint, glass,
    group, mesh, box, cylinder, ring, label, screen, dispose };
}

// Deterministic tracers let students change just one parameter between runs.
export function randomSequence(seed) {
  return () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
}

export function particles(T, parent, count, radius, color) {
  const sample = new T.InstancedMesh(new T.SphereGeometry(radius, 12, 8),
    new T.MeshStandardMaterial({ color, roughness: .28, metalness: .17,
      emissive: color, emissiveIntensity: .24 }), count);
  sample.frustumCulled = false;
  parent.add(sample);
  const matrix = new T.Matrix4();
  return {
    put(i, x, y, z) { sample.setMatrixAt(i, matrix.makeTranslation(x, y, z)); },
    finish(n = count) { sample.count = n; sample.instanceMatrix.needsUpdate = true; },
  };
}

export function scientific(number, digits = 2) {
  if (number === 0) return '0';
  const [mantissa, power] = number.toExponential(digits).split('e');
  const exponent = Array.from(String(Number(power)), n => n === '-' ? '⁻' : '⁰¹²³⁴⁵⁶⁷⁸⁹'[n]).join('');
  return mantissa + '×10' + exponent;
}

// Keep the quantitative comparison usable on machines without WebGL2.
export function numericFallback(element, experiment, read, chartData) {
  const diagram = graph(experiment.chart);
  return numericPanel(element, experiment, read, diagram.figure, parameters => {
    const { curves, x, cursor, band, ceiling } = chartData(parameters);
    diagram.plot(...curves,ceiling);
    diagram.point(x, cursor, band, parameters);
  });
}

// Some experiments already have an annotated diagram shared with their 3D rig.
export function numericPanel(element, experiment, read, figure, draw) {
  loadStyle();
  const scene = element.parentElement;
  element.textContent = experiment.numericTask ?? experiment.task;
  scene.classList.add('thermo-fallback', 'thermo-data-lab');
  const panel = document.createElement('section');
  panel.className = 'numeric-panel';
  const left = document.createElement('div');
  const right = document.createElement('div');
  const output = document.createElement('dl');
  const parameters = {};
  const controls = new Map();
  const visibility = [];
  const options = document.createElement('div');
  options.className = 'numeric-presets';
  let readings;
  const presetValues = value => typeof value==='function' ? value(parameters) : value;
  function refresh() {
    for (const update of visibility) update();
    readings = read(parameters);
    draw(parameters);
    output.replaceChildren(...readings.flatMap(({ label, value, primary }) => {
      const key = document.createElement('dt'), result = document.createElement('dd');
      key.textContent = label;
      result.textContent = value;
      if (primary) result.className = 'numeric-primary';
      return [key, result];
    }));
    for (const item of options.querySelectorAll('button[value]')) {
      const preset = presetValues(experiment.presets[Number(item.value)][1]);
      item.setAttribute('aria-pressed', String(Object.entries(preset).every(([k,v]) => parameters[k] === v)));
    }
  }
  for (const setting of experiment.controls) {
    const row = document.createElement('label');
    row.textContent = setting.label;
    const input = document.createElement(setting.options ? 'select' : 'input');
    if (setting.options) {
      for (const { label, value } of setting.options) input.add(new Option(label, value));
    } else Object.assign(input, { type:'range', min:setting.min, max:setting.max, step:setting.step });
    input.value = setting.value;
    const current = document.createElement('span');
    function sync() {
      parameters[setting.key] = setting.options ? input.value : input.valueAsNumber;
      if (!setting.options) current.textContent = input.value + (setting.unit ? ' ' + setting.unit : '');
    }
    sync();
    input.addEventListener('input', () => { sync(); refresh(); });
    controls.set(setting.key, value => { input.value = value; sync(); });
    row.append(input, current);
    if (setting.visibleWhen) visibility.push(() => { row.hidden = !setting.visibleWhen(parameters); });
    right.append(row);
  }
  function apply(values) {
    for (const [key, value] of Object.entries(values)) controls.get(key)?.(value);
    refresh();
  }
  for (const [i, [label, values]] of (experiment.presets ?? []).entries()) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'lab-control';
    button.value = String(i);
    button.textContent = label;
    button.onclick = () => apply(presetValues(values));
    options.append(button);
  }
  if (experiment.action) {
    const [label, update] = experiment.action;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'lab-control';
    button.textContent = label;
    button.onclick = () => apply(update(parameters));
    options.append(button);
  }
  output.setAttribute('aria-live','polite');
  const note = document.createElement('details');
  const summary = document.createElement('summary');
  summary.textContent = '模型与条件';
  note.append(summary,experiment.model);
  left.append(figure,options);
  right.append(output);
  panel.append(left,right);
  element.after(panel,note);
  refresh();
  return {
    recordHost:right,
    snapshot(){
      const rows = experiment.controls.filter(s => !s.visibleWhen || s.visibleWhen(parameters)).map(setting => {
        const current = parameters[setting.key];
        const value = setting.options?.find(option => option.value === current)?.label ??
          (current + (setting.unit ? ' ' + setting.unit : ''));
        return { key:'setting:' + setting.key, label:setting.label, value:String(value) };
      });
      return rows.concat(readings.map(row => ({ ...row, key:'reading:' + row.label, value:String(row.value) })));
    },
  };
}
