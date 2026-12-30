import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { connectLabWorkspace } from './lab-workspace.js';
import { connectObservations } from './experiment-observations.js';
import { connectExperimentViews } from './experiment-views.js';
import { connectInstruments } from './lab-instruments.js';
import { courseExperiments, experimentUrl, labExperiments } from './lab-experiments.js';

const $ = id => document.getElementById(id);
const embeddedLab = document.documentElement.dataset.presenterLab;
const onSlide = document.documentElement.dataset.slideInstrument;
const query = new URLSearchParams(embeddedLab || onSlide ? {lab:embeddedLab || onSlide} : location.search);
const id = query.get('lab');
const index = labExperiments.findIndex(entry => entry.id === id);
const course = courseExperiments.find(entry => entry.id === id);
const inline = course && (onSlide || (self !== top && query.get('embed') === 'slide'));
if (inline) document.documentElement.dataset.slideInstrument = id;
const offline = document.documentElement.hasAttribute('data-native-offline');
const courseLink = href => offline ? href.slice(href.indexOf('?')) : href;
const sourcePage = Number(document.documentElement.dataset.instrumentPage || query.get('page'));
const page = Number.isSafeInteger(sourcePage) && sourcePage > 0 ? sourcePage : course?.page;
const unit = query.get('unit');
const related = course && /^td-c0[1-6]-s0[1-8]$/.test(unit) &&
  (Number(unit.slice(4,6)) === Number(course.section.split('.')[0]) || course.also?.includes(unit)) &&
  Number(unit.slice(-2)) <= [0,6,7,7,8,6,5][Number(unit.slice(4,6))];
const lesson = related ? unit : course?.lesson ?? id;
const route = query.get('route') === 'week' ? '&route=week' : '';
const reading = course && (lesson === 'td-c04-s06' ? course.textbook :
  '/thermodynamics/index.html?mode=read&id=' + lesson) + '&page=' + page + route;
const from = query.get('from');
const arrangement = document.documentElement.dataset.instrumentSetup || query.get('setup') || course?.stations?.find(([p]) => p === page)?.[1] || (id==='td-dewar' && page>=20 && page<=22 ? 'leak'
  : id==='td-field' && page>=13 && page<=19 ? 'rotor'
  : id==='td-velocity-space' && page>=21 ? 'shell' : '');

function textbookUrl(section) {
  const chapter = section.split('.')[0].padStart(2, '0');
  return '/learn/textbook.html?' + new URLSearchParams({ ch: 'ch' + chapter, sec: section });
}

function text(tag, content, className) {
  const element = document.createElement(tag);
  element.textContent = content;
  if (className) element.className = className;
  return element;
}

function observationKey(lab) {
  if (course?.sharedReadings) return lab;
  const state = course?.stations?.find(([,key])=>key && key===arrangement);
  return state ? lab+':'+state[1] : lab;
}

function pairFor(lab) {
  if (course?.menu !== 'thermodynamics') return
  const key = 'thermodynamics:measurements:v1:' + observationKey(lab)
  if (lab === 'td-equipartition') return {
    key, label: '保留这组量热数据到第 14 周',
    message: '两组量热数据已保存在本机。第 4 周和第 14 周讲义可调出，不含截图。',
  };
  if (lab === 'td-wall-pressure') return {
    key, label: '保留这组对照到第 13 周',
    message: '两组测压读数已保存在本机。第 3 周和第 13 周讲义可调出，不含截图。',
  };
  if (course.section.startsWith('3.')) return {
    key, label: '保存这两次读数到第三章自学',
    message: '两次读数已保存在本机浏览器的第三章自学讲义中，不含截图。',
  };
  const chapter = '一二三四五六'[Number(course.section.split('.')[0]) - 1]
  return {
    key, label: '保存这两次读数到第' + chapter + '章讲义',
    message: '已在本机保存两组数值。回到对应教学周的课堂讲义可抄录，不含截图。',
  };
}

function fail(message, description, section) {
  $('fallback-heading').textContent = message;
  $('fallback-message').textContent = description;
  if (!embeddedLab && !inline && (course || section)) {
    $('fallback-textbook').href = course ? courseLink(reading + course.readingAnchor) : textbookUrl(section);
    $('fallback-textbook').hidden = false;
  }
  $('lab-webgl-fallback').hidden = false;
  document.body.classList.add('lab-no-webgl');
}

function setNavigation(link, entry, direction) {
  if (!entry) return;
  link.href = experimentUrl(entry.id);
  link.setAttribute('aria-label', direction + ' ' + entry.title);
  link.title = entry.title;
  link.hidden = false;
}

function showExperiment(manifest, experiment, renderer) {
  renderer.toneMapping = THREE.AgXToneMapping;
  renderer.toneMappingExposure = 1.06;
  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xdbeaff, 0x6d7d97, 1.36));
  const keyLight = new THREE.DirectionalLight(0xffead5, 2.75);
  keyLight.position.set(4, 7, 6);
  scene.add(keyLight);
  const fill = new THREE.DirectionalLight(0x9dcaff, 1.58);
  fill.position.set(-5, 3, -4);
  scene.add(fill);
  if (experiment.presentation?.environment !== false) {
    const generator = new THREE.PMREMGenerator(renderer);
    const room = new RoomEnvironment();
    scene.environment = generator.fromScene(room, 0.05).texture;
    scene.environmentIntensity = 0.85;
    room.dispose();
    generator.dispose();
  }

  const camera = new THREE.PerspectiveCamera(42, 1, 0.04, 150);
  camera.position.fromArray(experiment.camera?.position ?? [7, 5, 8]);
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.65));
  renderer.domElement.id = 'scene3d';
  renderer.domElement.setAttribute('aria-hidden', 'true');
  const viewport = document.querySelector('[data-lab-viewport]');
  viewport.append(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.fromArray(experiment.camera?.target ?? [0, 0, 0]);
  controls.minDistance = experiment.camera?.minDistance ?? 2.3;
  controls.maxDistance = experiment.camera?.maxDistance ?? 30;
  controls.enableDamping = true;
  controls.dampingFactor = 0.12;
  controls.update();

  const model = experiment.mount({ THREE, scene, renderer });
  const values = Object.fromEntries(experiment.controls.map(setting => [setting.key, setting.value]));
  let readings = [];
  let elapsed = 0;
  let lastFrame = null;
  let lastRead = 0;
  let paused = false;
  let dirty = true;
  const inputs = new Map();
  const displayedReadings = new Map();
  let primaryLabel;
  const readingSelect = $('scene-reading-select');
  let pinnedLabel = null;

  function fitCameraZoom() {
    const configured = experiment.camera?.zoom;
    const zoom = typeof configured === 'function' ? configured(values) : (configured ?? 1.13);
    const framing = experiment.camera?.framingAspect;
    const aspect = typeof framing === 'function' ? framing(values) : (framing ?? 0.88);
    camera.zoom = zoom * Math.min(1, camera.aspect / aspect);
    camera.updateProjectionMatrix();
  }

  $('experiment-task').textContent = experiment.task;
  $('task-section').hidden = !experiment.task;
  $('model-note').textContent = experiment.model;
  $('model-section').hidden = false;
  if (course && !embeddedLab && !inline) {
    const link = text('a', '课本内容');
    link.href = courseLink(reading + course.readingAnchor);
    $('textbook-links').append(link);
  }
  for (const section of course ? [] : [manifest.section, ...(manifest.related ?? [])]) {
    const link = text('a', '课本 §' + section);
    link.href = textbookUrl(section);
    $('textbook-links').append(link);
  }
  for (const { color, label } of experiment.legend ?? []) {
    const key = text('span', '', 'experiment-key');
    key.style.backgroundColor = typeof color === 'number' ? '#' + color.toString(16).padStart(6, '0') : color;
    const item = document.createElement('li');
    item.append(key, text('span', label));
    $('experiment-legend').append(item);
  }
  $('experiment-legend').hidden = !$('experiment-legend').childElementCount;

  function renderSceneReading() {
    const selected = readings.find(row => row.label === pinnedLabel)
      ?? readings.find(row => row.label === primaryLabel) ?? readings[0];
    $('scene-reading').hidden = !selected;
    if (!selected) return;
    if (readingSelect.value !== selected.label) readingSelect.value = selected.label;
    if ($('scene-reading-label').textContent !== selected.label) $('scene-reading-label').textContent = selected.label;
    const value = $('scene-reading-value');
    if (value.textContent !== String(selected.value)) value.textContent = String(selected.value);
  }

  readingSelect.addEventListener('change', () => {
    pinnedLabel = readingSelect.value;
    renderSceneReading();
  });

  function renderReadings(next) {
    if (!Array.isArray(next)) return;
    readings = next;
    const container = $('readings');
    const primary = next.find(row => row.primary) ?? next.find(row => row.label === manifest.focus);
    if (primary?.label !== primaryLabel || next.length !== displayedReadings.size || next.some(row => !displayedReadings.has(row.label))) {
      primaryLabel = primary?.label;
      container.replaceChildren();
      displayedReadings.clear();
      const display = primary ? [primary, ...next.filter(row => row !== primary)] : next;
      readingSelect.replaceChildren(...display.map(row => new Option(row.label, row.label)));
      if (!display.some(row => row.label === pinnedLabel)) pinnedLabel = null;
      for (const row of display) {
        const line = document.createElement('div');
        line.className = 'lab-data-row';
        if (row === primary) line.classList.add('experiment-primary-reading');
        const value = text('dd', String(row.value), 'lab-data-value');
        line.append(text('dt', row.label), value);
        container.append(line);
        displayedReadings.set(row.label, value);
      }
    } else {
      for (const row of next) {
        const value = displayedReadings.get(row.label);
        if (value.textContent !== String(row.value)) value.textContent = String(row.value);
      }
    }
    renderSceneReading();
    $('record-observation').disabled = next.length === 0;
  }

  function update() {
    if (typeof experiment.camera?.zoom === 'function') fitCameraZoom();
    renderReadings(model.update(values));
    if (model.frame) model.frame(0, elapsed, values);
    if (model.read) renderReadings(model.read(values));
    if (model.histogram) {
      const bins = model.histogram();
      const max = Math.max(1, ...bins.map(bin => bin.value));
      const items = bins.map(({ label, value }) => {
        const item = document.createElement('li');
        const bar = text('span', '', 'experiment-histogram-bar');
        bar.setAttribute('aria-hidden', 'true');
        bar.style.setProperty('--bin-fill', value / max * 100 + '%');
        item.append(text('span', label), bar, text('span', String(value)));
        return item;
      });
      $('histogram-bins').replaceChildren(...items);
      $('histogram').hidden = false;
    }
    dirty = true;
  }

  function reflectValues(changes) {
    for (const [key, value] of Object.entries(changes)) {
      inputs.get(key)?.syncInput(value);
    }
  }

  function applyValues(changes) {
    reflectValues(changes);
    update();
  }

  for (const setting of experiment.controls) {
    const row = document.createElement('div');
    row.className = 'lab-setting';
    row.hidden = setting.hidden === true;
    const header = document.createElement('div');
    header.className = 'lab-setting-label';
    const label = text('label', setting.label);
    label.htmlFor = 'setting-' + setting.key;
    header.append(label);
    let input;
    let output;
    if (setting.options) {
      input = document.createElement('select');
      input.className = 'experiment-select lab-control';
      for (const choice of setting.options) {
        const option = text('option', choice.label);
        option.value = choice.value;
        input.append(option);
      }
    } else {
      input = document.createElement('input');
      input.type = 'range';
      input.className = 'lab-range';
      input.min = setting.min;
      input.max = setting.max;
      input.step = setting.step;
      output = text('output', '', 'lab-setting-value');
      output.setAttribute('for', label.htmlFor);
      header.append(output);
    }
    input.id = label.htmlFor;
    function syncInput(value) {
      input.value = value;
      values[setting.key] = setting.options ? input.value : input.valueAsNumber;
      if (output) {
        const number = setting.digits === undefined ? input.value : input.valueAsNumber.toFixed(setting.digits);
        output.textContent = number + (setting.unit ? ' ' + setting.unit : '');
      }
    }
    syncInput(setting.value);
    input.addEventListener('input', () => {
      applyValues({ [setting.key]: input.value });
    });
    inputs.set(setting.key, { setting, input, syncInput });
    row.append(header, input);
    $('settings').append(row);
  }

  const playback = $('toggle-motion');
  const rate = $('playback-rate');
  const step = $('step-motion');
  function advance(dt) {
    elapsed += dt;
    if (model.frame(dt, elapsed, values) !== false) dirty = true;
  }
  function setPlaying(playing) {
    if (paused === !playing) return;
    paused = !playing;
    model.setPlaying?.(playing);
    playback.textContent = playing ? '暂停' : '继续';
    playback.setAttribute('aria-pressed', String(paused));
    step.hidden = playing;
    if (paused && model.read) renderReadings(model.read(values));
  }
  if (model.frame) {
    $('transport').hidden = false;
    playback.addEventListener('click', () => setPlaying(paused));
    step.addEventListener('click', () => {
      if (!paused) return;
      for (let i = 0; i < 6; i++) advance(1 / 60);
      if (model.read) renderReadings(model.read(values));
    });
  }
  $('scene-reading-details').addEventListener('click', () => {
    const toggle = document.querySelector('[data-lab-toggle="data"]');
    if (toggle.getAttribute('aria-expanded') === 'false') toggle.click();
    $('data-heading').focus({ preventScroll: true });
  });
  $('reset-parameters').disabled = false;
  $('reset-parameters').addEventListener('click', () => {
    elapsed = 0;
    lastRead = 0;
    rate.value = '1';
    for (const { setting, syncInput } of inputs.values()) {
      syncInput(setting.value);
    }
    model.reset?.(values);
    update();
  });

  function captureScene() {
    if (!viewport.clientWidth || !viewport.clientHeight) return null;
    const source = renderer.domElement;
    const scale = Math.min(1, 680 / source.width, 454 / source.height);
    const photo = document.createElement('canvas');
    photo.width = Math.max(1, Math.round(source.width * scale));
    photo.height = Math.max(1, Math.round(source.height * scale));
    const ctx = photo.getContext('2d');
    const background = ctx.createRadialGradient(photo.width / 2, photo.height * 0.38, 0,
      photo.width / 2, photo.height * 0.38, Math.max(photo.width, photo.height) * 0.68);
    background.addColorStop(0, '#264869');
    background.addColorStop(1, '#0b1729');
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, photo.width, photo.height);
    // Read the same simulation frame before the browser clears its drawing buffer.
    renderer.render(scene, camera);
    ctx.drawImage(source, 0, 0, photo.width, photo.height);
    return photo.toDataURL('image/webp', 0.82);
  }
  connectObservations({ id: observationKey(manifest.id), focus: manifest.focus,
    keepPair: pairFor(manifest.id),
    capture: manifest.id === 'michelson-interferometer' ? null : captureScene, snapshot() {
    if (model.read) renderReadings(model.read(values));
    const rows = [];
    for (const { setting } of inputs.values()) {
      const control = $('setting-' + setting.key);
      if (!setting.hidden && control.closest('.lab-setting').hidden) continue;
      const current = values[setting.key];
      const number = typeof current === 'number' && setting.digits !== undefined ? current.toFixed(setting.digits) : current;
      const value = setting.options?.find(option => option.value === current)?.label ??
        (number + (setting.unit ? ' ' + setting.unit : ''));
      rows.push({ key: 'setting:' + setting.key, label: control.labels[0].textContent, value: String(value) });
    }
    for (const { label, value } of readings) rows.push({ key: 'reading:' + label, label, value: String(value), primary: label === primaryLabel });
    return rows;
  } });
  controls.addEventListener('change', () => { dirty = true; });
  const workspace = connectLabWorkspace({
    camera,
    controls,
    onResize(width, height) {
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      fitCameraZoom();
      // Resizing clears the drawing buffer even when the experiment is paused.
      if (viewport.dataset.experimentReady) renderer.render(scene, camera);
      else dirty = true;
    }
  });
  if (inline) {
    // The shared workspace folds both panes when the slide shrinks. Remember
    // explicit desktop choices separately from the compact layout.
    const desktop = matchMedia('(min-width: 901px)');
    for (const button of document.querySelectorAll('[data-lab-toggle]')) {
      let preferred = true;
      const expanded = () => button.getAttribute('aria-expanded') === 'true';
      const restore = () => {
        if (desktop.matches && expanded() !== preferred) button.click();
      };
      button.addEventListener('click', () => {
        if (desktop.matches) preferred = expanded();
      });
      desktop.addEventListener('change', restore);
      restore();
    }
  }
  const showView = connectExperimentViews({ id: manifest.views ?? manifest.id, camera, controls, viewport, getValues: () => values });
  const instruments = connectInstruments({ THREE, canvas: renderer.domElement, camera, controls,
    viewport, inputs, applyValues });
  model.connect?.({
    instrument: instruments.instrument,
    showView,
    setCameraHome: workspace?.setCameraHome,
    canvas: renderer.domElement,
    camera,
    controls,
    viewport,
    settings: $('settings'),
    data: $('data'),
    getValues: () => values,
    applyValues,
    setPlaying,
    invalidate: () => { dirty = true; },
  });
  if (inline && model.frame && matchMedia('(prefers-reduced-motion: reduce)').matches) setPlaying(false);
  if (model.dispose) window.addEventListener('pagehide', event => {
    if (!event.persisted) model.dispose();
  });
  update();
  instruments.refresh();
  $('experiment-loading').hidden = true;
  viewport.dataset.experimentReady = experiment.id;

  renderer.setAnimationLoop(now => {
    if (document.hidden) { lastFrame = null; return; }
    const dt = lastFrame === null ? 0 : Math.min(0.05, (now - lastFrame) / 1000);
    lastFrame = now;
    // Prevent camera inertia from changing the projected axis during a drag.
    if (controls.enabled) controls.update();
    if (model.frame && !paused) {
      const duration = dt * Number(rate.value);
      // Keep collision, transfer and trail integration stable during fast playback.
      const slices = Math.max(1, Math.ceil(duration / 0.05));
      for (let i = 0; i < slices && !paused; i++) advance(duration / slices);
      if (now - lastRead >= 180 && model.read) {
        renderReadings(model.read(values));
        lastRead = now;
      }
    } else if (paused && dt > 0 && model.idleFrame?.(dt)) {
      // The Andrews piston can stop at fixed volume while its molecular tracers move.
      dirty = true;
    }
    if (dirty) {
      renderer.render(scene, camera);
      instruments.refresh();
      dirty = false;
    }
  });
}

async function start() {
  if (index === -1 && !course) {
    fail('找不到这个实验', '请从实验目录选择一个三维实验。');
    return;
  }
  const station = course?.stations?.find(([,key]) => key && key===arrangement);
  const entry = station?.[3] ? {...course, title:station[2], summary:station[3]} : course ?? labExperiments[index];
  $('lab-title').textContent = entry.title;
  $('lab-summary').textContent = entry.summary;
  document.title = entry.title + ' · 物含妙理';
  if (inline) {
    // Escape and the return control belong to the parent slide's dialog.
    document.querySelectorAll('.lab-masthead,.lab-return-link,.experiment-navigation,#textbook-links').forEach(node=>{node.hidden=true});
  } else if (course && embeddedLab) {
    // The projector keeps the live slide underneath this dialog, including
    // its annotations and current reveal step. It has no textbook server.
    const leave = () => parent.postMessage('close-thermodynamics-lab', '*');
    for (const link of document.querySelectorAll('.lab-return-link')) {
      link.href = '#';
      link.textContent = '返回放映';
      link.addEventListener('click', event => {event.preventDefault();leave()});
    }
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !document.querySelector('dialog[open]') && !document.fullscreenElement) leave();
    });
    document.querySelector('.experiment-navigation').hidden = !$('lab-arrangement');
    $('textbook-links').hidden = true;
  } else if (course) {
    for (const link of document.querySelectorAll('.lab-return-link')) {
      const catalog = from === 'catalog' && !offline;
      const chapter = course.section.split('.')[0]
      const filter = query.get('chapter') === chapter && /^[1-6]$/.test(chapter) ? '&chapter='+chapter : ''
      link.href = courseLink((catalog ? '/labs/index.html' : '/') + '?menu=' + course.menu + (catalog ? filter : '&chapter=' + Number(lesson.slice(4,6))));
      link.textContent = catalog ? '实验目录' : '课程目录';
    }
    const nav = document.querySelector('.experiment-navigation');
    nav.setAttribute('aria-label', '课程材料');
    const step = Number(query.get('step'))
    const frame = query.get('mode') === 'full' ? '&mode=full' : query.get('mode') === 'step'
      ? '&mode=step' + (Number.isSafeInteger(step) && step>0 ? '&step='+step : '') : ''
    const week = Number(query.get('week')), period = Number(query.get('period'))
    const meeting = from === 'meeting' && Number.isInteger(week) && week >= 1 && week <= 16 && week !== 10 && [7,8,9].includes(period)
    const offset = Number(query.get('at'))
    const audio = Number.isFinite(offset) && offset>0 ? '&at='+offset : ''
    const classroom = '/?course=' + lesson + '&derive=' + page + route + audio
    const studyUnit = /^td-c03-s0[1-7]$/.test(lesson) ? Number(lesson.slice(-2)) : 0
    const studyGroup = studyUnit<=3?1:studyUnit<=5?2:3
    const source = from === 'study' && studyUnit ? ['返回自学讲义','/thermodynamics/index.html?mode=study&group='+studyGroup+'#study-'+studyUnit]
      : from === 'class' ? ['返回课堂', classroom]
      : meeting ? ['返回课堂讲义','/thermodynamics/index.html?mode=meeting&week='+week+'&route=week#period-'+period]
      : from === 'slides' ? ['返回放映', '/slides.html?course=' + lesson + '&page=' + page + route + frame + audio]
      : from === 'page' ? ['返回推导',reading + '#page-'+page]
      : from === 'read' ? ['返回课本', reading + course.readingAnchor]
      : [from === 'guide' ? '返回导学' : '实验探究', reading + course.guideAnchor];
    const other = from === 'class' ? ['实验探究', reading + course.guideAnchor] : ['交互课堂', classroom]
    for (const [label, href] of [source, other]) {
      const link = text('a', label, 'lab-control');
      link.href = courseLink(href);
      nav.append(link);
    }
  } else {
    setNavigation($('previous-experiment'), labExperiments[index - 1], '上一项');
    setNavigation($('next-experiment'), labExperiments[index + 1], '下一项');
  }

  let renderer;
  try {
    // Probe WebGL2 for course labs with a non-3D lesson fallback.
    if (course) {
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('webgl2', { alpha: true, antialias: true });
      if (!context) throw new Error('WebGL2 unavailable');
      renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true, antialias: true });
    } else {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    }
  } catch {
    fail('此设备无法启动三维实验', course ? '可根据下图和分段读数完成同一实验。' : '可以阅读对应课本小节，或返回实验目录。', entry.section);
    if (course) {
      const module = await course.load().catch(() => null);
      const fallback = module?.showFallback?.($('fallback-message'),arrangement);
      if (fallback?.snapshot) {
        $('fallback-heading').textContent = entry.title + ' · 读图实验';
        const button = $('record-observation');
        button.disabled = false;
        fallback.recordHost.append(button);
        const host = $('lab-webgl-fallback');
        host.querySelector('details').before($('observation-section'));
        connectObservations({ id:observationKey(entry.id), focus:entry.focus, snapshot:fallback.snapshot, keepPair:pairFor(entry.id) });
        const note = document.createElement('small');
        note.className = 'numeric-note';
        note.textContent = '当前设备未启用 WebGL 2。曲线和读数沿用三维装置的计算模型。';
        $('fallback-heading').after(note);
      }
      if (!inline && (!embeddedLab || $('lab-arrangement'))) {
        $('fallback-heading').before(document.querySelector('.experiment-navigation'));
      }
    }
    return;
  }
  try {
    const modulePath = './' + entry.id + '.js';
    const loaded = await (entry.load?.() ?? import(modulePath));
    const experiment = loaded.arrange?.(arrangement) ?? loaded.default;
    if (experiment.id !== entry.id) throw new Error('实验编号与目录不一致');
    showExperiment(entry, experiment, renderer);
  } catch (error) {
    renderer.dispose();
    console.error(error);
    fail('实验暂时无法载入', '可以刷新页面重试，或阅读对应课本小节。', entry.section);
  }
}

// Let visitors from the catalog switch between the activities for one lesson.
// Keep the slide and meeting ids when the learner came from a particular page.
if (course?.stations?.length > 1 && !inline) {
  const picker = document.createElement('select');
  picker.className = 'lab-control';
  picker.id = 'lab-arrangement';
  picker.setAttribute('aria-label','选择本讲实验');
  for (const [,key,title] of course.stations) picker.add(new Option(title, key || 'main'));
  picker.value = arrangement || 'main';
  picker.onchange = () => {
    if (embeddedLab) {
      parent.postMessage({type:'thermodynamics-setup', setup:picker.value}, '*');
      return;
    }
    const url = new URL(location.href);
    url.searchParams.set('setup',picker.value);
    if (!sourcePage || !from || from==='catalog') url.searchParams.set('page',course.stations.find(([,key]) => (key || 'main') === picker.value)[0]);
    location.assign(url);
  };
  document.querySelector('.experiment-navigation').prepend(picker);
}
start();
