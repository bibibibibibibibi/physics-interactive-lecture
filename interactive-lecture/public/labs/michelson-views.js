function button(label, className) {
  const el = document.createElement('button');
  el.type = 'button';
  el.textContent = label;
  el.className = className;
  return el;
}

export function connectMichelsonViews(THREE, { viewport, canvas, camera, controls, data, getValues, applyValues, invalidate }, bench, screen, paths) {
  const stage = viewport.closest('.lab-workspace-stage');
  document.body.classList.add('michelson-lab');
  const toolbar = document.createElement('div');
  toolbar.className = 'mi-toolbar';
  const views = document.createElement('div');
  views.className = 'mi-view-choices';
  views.setAttribute('role', 'group');
  views.setAttribute('aria-label', '实验视图');
  const viewChoices = new Map();
  for (const [key, label] of [['apparatus', '装置全景'], ['plan', '俯视光路'], ['screen', '条纹测量']]) {
    const el = button(label, 'mi-tab');
    viewChoices.set(key, el);
    el.addEventListener('click', () => setView(key));
    views.append(el);
  }
  const pattern = document.createElement('select');
  pattern.setAttribute('aria-label', '条纹类型');
  pattern.className = 'mi-pattern';
  pattern.add(new Option('直条纹', 'stripes'));
  pattern.add(new Option('等倾圆环', 'rings'));
  pattern.addEventListener('change', () => applyValues({ pattern: pattern.value }));
  toolbar.append(views, pattern);
  viewport.before(toolbar);

  const largeScreen = document.createElement('section');
  largeScreen.className = 'michelson-screen-view';
  largeScreen.setAttribute('aria-label', '条纹测量');
  largeScreen.hidden = true;
  viewport.after(largeScreen);
  const detector = data.querySelector('.michelson-detector');
  const detectorPosition = document.createComment('观察屏在数据面板的位置');
  detector.before(detectorPosition);

  const timeline = document.createElement('div');
  timeline.className = 'mi-timeline';
  timeline.setAttribute('role', 'group');
  timeline.setAttribute('aria-label', '光路示踪，选择阶段以定格');
  const phases = new Map();
  for (const [key, label] of [['incident', '入射'], ['outward', '分束'], ['return', '反射'], ['output', '合束']]) {
    const el = button(label, 'mi-phase');
    el.title = '定格' + label + '阶段';
    el.addEventListener('click', () => {
      const play = document.getElementById('toggle-motion');
      if (play.getAttribute('aria-pressed') !== 'true') play.click();
      paths.seek(({ outward: 'split', return: 'reflect', output: 'recombine' })[key] ?? key, getValues());
      showPhase(paths.getStage());
      invalidate();
    });
    timeline.append(el);
    phases.set(key, el);
  }
  viewport.after(timeline);

  const overlay = document.createElement('div');
  overlay.className = 'mi-labels';

  viewport.append(overlay);
  const labels = [
    ['M₁', '可动镜', [2.38, 1.44, 0], 'moving'],
    ['M₂', '固定镜', [0, 1.46, 2.32], 'fixed'],
    ['BS', '分束镜', [0, 1.50, 0], 'splitter'],
    ['', '激光器', [-2.66, 1.40, 0], 'source'],
    ['', '观察屏', [0, 1.90, -2.27], 'screen'],
  ].map(([symbol, name, position, part]) => {
    const el = document.createElement('span');
    el.className = 'mi-callout mi-' + part;
    el.setAttribute('aria-hidden', 'true');
    const mark = document.createElement('b');
    mark.textContent = symbol;
    if (symbol) el.append(mark);
    el.append(name);
    overlay.append(el);
    return { el, point: new THREE.Vector3(...position), part };
  });
  // A larger touch target follows the real micrometer drum as the camera turns.
  const dial = document.createElement('span');
  dial.className = 'mi-callout mi-dial';
  dial.textContent = '↔ 微分头';
  dial.title = '左右拖动微分头，方向键微调，Shift 加方向键移动四分之一波长';
  dial.tabIndex = 0;
  dial.setAttribute('role', 'slider');
  dial.setAttribute('aria-label', '拖动微分头');
  dial.setAttribute('aria-valuemin', '-1.5');
  dial.setAttribute('aria-valuemax', '1.5');
  overlay.append(dial);
  const drum = { el: dial, point: new THREE.Vector3(), part: 'dial' };
  labels.unshift(drum);
  const movingLabel = labels.find(label => label.part === 'moving');
  let dialDrag;
  dial.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    dial.focus({ preventScroll: true });
    dial.setPointerCapture(event.pointerId);
    dialDrag = { x: event.clientX, d: getValues().displacement, id: event.pointerId };
  });
  dial.addEventListener('pointermove', event => {
    if (dialDrag?.id === event.pointerId) {
      applyValues({ displacement: dialDrag.d + (event.clientX - dialDrag.x) * getValues().wavelength / 100000 });
    }
  });
  dial.addEventListener('lostpointercapture', () => { dialDrag = null; });
  dial.addEventListener('keydown', event => {
    const { displacement, wavelength } = getValues();
    const step = event.shiftKey ? wavelength / 4000 : 0.005;
    const next = { ArrowLeft: displacement - step, ArrowRight: displacement + step, Home: -1.5, End: 1.5 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    event.stopPropagation();
    applyValues({ displacement: next });
  });
  const projected = new THREE.Vector3();
  function placeLabels() {
    const w = viewport.clientWidth, h = viewport.clientHeight;
    if (!w || !h) return;
    camera.updateMatrixWorld();
    const used = [];
    for (const { el, point, part } of labels) {
      projected.copy(point).project(camera);
      const x = (projected.x + 1) * w / 2, y = (1 - projected.y) * h / 2;
      const width = el.offsetWidth, height = el.offsetHeight;
      const left = Math.max(3, Math.min(w - width - 3, x - width / 2));
      const preferred = part === 'dial' ? y + 5 : y - height - (view === 'plan' ? 14 : 3);
      const base = Math.max(3, Math.min(h - height - 3, preferred));
      const outside = Math.abs(projected.x) > 1 || Math.abs(projected.y) > 1 || projected.z > 1;
      const top = [base, base - height - 3, base + height + 3].find(candidate => candidate >= 2 && candidate + height < h &&
        used.every(box => left + width + 3 < box.left || left > box.right + 3 || candidate + height + 2 < box.top || candidate > box.bottom + 2));
      el.style.visibility = outside || top === undefined ? 'hidden' : 'visible';
      if (outside || top === undefined) continue;
      used.push({ left, right: left + width, top, bottom: top + height });
      el.style.transform = 'translate(' + Math.round(left) + 'px,' + Math.round(top) + 'px)';
    }
  }

  const homePosition = camera.position.clone();
  const homeTarget = controls.target.clone();
  controls.maxPolarAngle = Math.PI * 0.485;
  let view = 'apparatus';
  let lastPhase;
  function setView(next) {
    view = next;
    const isScreen = next === 'screen';
    const isPlan = next === 'plan';
    stage.dataset.miView = next;
    for (const [key, el] of viewChoices) el.setAttribute('aria-pressed', String(key === next));
    if (isScreen) largeScreen.append(detector);
    else detectorPosition.after(detector);
    viewport.hidden = isScreen;
    largeScreen.hidden = !isScreen;
    // The plan view keeps the optical axes orthogonal while allowing zoom.
    controls.enableRotate = !isPlan;
    if (!isScreen) {
      const damping = controls.enableDamping;
      controls.enableDamping = false;
      controls.update();
      controls.target.copy(homeTarget);
      camera.position.copy(isPlan ? new THREE.Vector3(homeTarget.x, 10.65, homeTarget.z + 0.001) : homePosition);
      controls.update();
      controls.enableDamping = damping;
      placeLabels();
    }
    invalidate();
  }
  controls.addEventListener('change', placeLabels);
  new ResizeObserver(placeLabels).observe(viewport);
  stage.querySelector('[aria-label="还原视角"]').addEventListener('click', () => setView(view));
  // OrbitControls' keyboard shortcuts are supplied by the shared workspace.
  viewport.addEventListener('keydown', event => {
    if (event.target === viewport && view === 'plan' && event.key.startsWith('Arrow')) event.stopImmediatePropagation();
  }, true);

  const ray = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  function pick(event) {
    const rect = canvas.getBoundingClientRect();
    pointer.set(2 * (event.clientX - rect.left) / rect.width - 1, 1 - 2 * (event.clientY - rect.top) / rect.height);
    ray.setFromCamera(pointer, camera);
    return ray.intersectObjects([bench.micrometer, screen], true)[0];
  }
  let drag;
  let screenTap;
  canvas.addEventListener('pointerdown', event => {
    screenTap = null;
    if (!event.isPrimary || event.button !== 0) return;
    const hit = pick(event);
    if (!hit) return;
    if (hit.object === screen) {
      screenTap = { x: event.clientX, y: event.clientY, uv: hit.uv, id: event.pointerId };
      return;
    }
    event.stopImmediatePropagation();
    canvas.setPointerCapture(event.pointerId);
    drag = { id: event.pointerId, x: event.clientX, d: getValues().displacement };
    canvas.style.cursor = 'ew-resize';
  }, true);
  canvas.addEventListener('pointermove', event => {
    if (drag && event.pointerId === drag.id) {
      event.stopImmediatePropagation();
      const offset = (event.clientX - drag.x) * getValues().wavelength / 100000;
      applyValues({ displacement: drag.d + offset });
    } else if (!event.buttons && event.pointerType === 'mouse') {
      const hit = pick(event);
      canvas.style.cursor = hit ? hit.object === screen ? 'crosshair' : 'ew-resize' : '';
    }
  }, true);
  function finish(event) {
    if (drag?.id === event.pointerId) {
      event.stopImmediatePropagation();
      drag = null;
      if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
      canvas.style.cursor = '';
    } else if (event.type === 'pointerup' && screenTap?.id === event.pointerId && Math.hypot(event.clientX - screenTap.x, event.clientY - screenTap.y) < 5) {
      applyValues({ probeX: (screenTap.uv.x - 0.5) * 6, probeY: (screenTap.uv.y - 0.5) * 6 });
      // OrbitControls releases its active pointer in this event before the view is hidden.
      requestAnimationFrame(() => {
        setView('screen');
        detector.querySelector('canvas').focus({ preventScroll: true });
      });
    }
    screenTap = null;
  }
  canvas.addEventListener('pointerup', finish, true);
  canvas.addEventListener('pointercancel', finish, true);
  canvas.addEventListener('lostpointercapture', () => { drag = null; });
  function showPhase(key) {
    if (lastPhase === key) return;
    lastPhase = key;
    for (const [phase, el] of phases) el.setAttribute('aria-current', String(phase === key));
  }
  setView(view);
  return {
    setView, showPhase, showingApparatus: () => view !== 'screen',
    update(values) {
      pattern.value = values.pattern;
      timeline.hidden = values.trace !== 'on';
      document.getElementById('transport').hidden = timeline.hidden;
      movingLabel.point.x = 2.38 + values.displacement * 0.18;
      bench.micrometer.getWorldPosition(drum.point);
      dial.setAttribute('aria-valuenow', String(values.displacement));
      dial.setAttribute('aria-valuetext', values.displacement + ' 微米');
      placeLabels();
    },
  };
}
