import { createInductionDynamics, MIN_DISTANCE, MAX_DISTANCE } from './electrostatic-induction-dynamics.js';
import { createInductionScene } from './electrostatic-induction-scene.js';

const NEAR = 2.65;
const OBSERVE_DURATION = 0.65;

const startingValues = { distance: NEAR, presence: 'present', ground: 'open', contact: 'left', signs: 'on' };
const demonstrations = [
  { name: '先断地，再移开 M', first: { ground: 'open' }, second: { presence: 'absent' } },
  { name: '先移开 M，再断地', first: { presence: 'absent' }, second: { ground: 'open' } },
];

function showCharge(charge) {
  if (Math.abs(charge) < 0.0005) return '0.000 nC';
  return (charge > 0 ? '+' : '−') + Math.abs(charge).toFixed(3) + ' nC';
}

function endSigns(charges) {
  let left = charges[0];
  let right = left;
  for (const charge of charges) {
    if (charge.x < left.x) left = charge;
    if (charge.x > right.x) right = charge;
  }
  const sign = density => Math.abs(density) < 1e-5 ? '无净电荷' : (density > 0 ? '正' : '负');
  return `左端${sign(left.density)} · 右端${sign(right.density)}`;
}

function bindSourceDrag({ THREE, canvas, camera, controls, source, getValues, moveSource }) {
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const center = new THREE.Vector3();
  const projection = new THREE.Vector3();
  const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
  const hit = new THREE.Vector3();
  let active;

  function getPointer(event) {
    const bounds = canvas.getBoundingClientRect();
    pointer.set(
      2 * (event.clientX - bounds.left) / bounds.width - 1,
      1 - 2 * (event.clientY - bounds.top) / bounds.height,
    );
    camera.updateMatrixWorld();
    raycaster.setFromCamera(pointer, camera);
    return bounds;
  }

  function hitsSource(event) {
    if (getValues().presence !== 'present') return false;
    const bounds = getPointer(event);
    source.getWorldPosition(center);
    projection.copy(center).project(camera);
    const pixels = Math.hypot((pointer.x - projection.x) * bounds.width / 2, (pointer.y - projection.y) * bounds.height / 2);
    return projection.z >= -1 && projection.z <= 1 && (
      pixels <= (event.pointerType === 'touch' ? 21 : 13)
      || raycaster.intersectObject(source, true).some(({ object }) => object.isMesh)
    );
  }

  canvas.addEventListener('pointerdown', event => {
    if (active) { event.stopImmediatePropagation(); return; }
    if (!event.isPrimary || event.button !== 0 || !hitsSource(event)) return;
    if (Math.abs(raycaster.ray.direction.z) < 0.16 || !raycaster.ray.intersectPlane(plane, hit)) return;
    active = { pointerId: event.pointerId, x: hit.x, distance: getValues().distance, enabled: controls.enabled };
    controls.enabled = false;
    canvas.setPointerCapture(event.pointerId);
    canvas.style.cursor = 'grabbing';
    event.preventDefault();
    event.stopImmediatePropagation();
  }, true);

  canvas.addEventListener('pointermove', event => {
    if (!active) {
      if (event.pointerType === 'mouse' && !event.buttons) canvas.style.cursor = hitsSource(event) ? 'ew-resize' : '';
      return;
    }
    if (active.pointerId !== event.pointerId) return;
    event.stopImmediatePropagation();
    getPointer(event);
    if (raycaster.ray.intersectPlane(plane, hit)) moveSource(active.distance + active.x - hit.x);
  }, true);

  function end(event) {
    if (!active || (event.pointerId !== undefined && event.pointerId !== active.pointerId)) return;
    const { pointerId, enabled } = active;
    active = null;
    controls.enabled = enabled;
    if (canvas.hasPointerCapture(pointerId)) canvas.releasePointerCapture(pointerId);
    canvas.style.cursor = '';
  }
  canvas.addEventListener('lostpointercapture', end);
  canvas.addEventListener('pointerleave', () => { if (!active) canvas.style.cursor = ''; });
  window.addEventListener('pointerup', end);
  window.addEventListener('pointercancel', end);
  window.addEventListener('blur', end);
}

export default {
  id: 'electrostatic-induction',
  task: '习题 6-2。M 在左侧时，先观察中性导体 N 的近端和远端。合上左端开关，追踪接地线上的电子，再看 N 的净电荷和电势如何达到平衡。',
  model: '题图的左正右负对应合闸前。椭球模型中，负球 M 留在近处时，接地平衡后的 N 近端正电荷较密、远端较稀。接地动画用等效电阻放慢电子转移，平衡时 N 的电势为零。断开开关后，N 保留当时的净电荷。',
  legend: [
    { color: '#ffad79', label: '正表面电荷' },
    { color: '#82bfff', label: '负表面电荷' },
    { color: '#65e4d3', label: '接地线上的电子' },
  ],
  camera: { position: [1.45, 2.45, 7.6], target: [-0.6, -0.18, 0], framingAspect: 1.46 },
  controls: [
    { key: 'distance', label: 'M 与 N 中心距', value: NEAR, min: MIN_DISTANCE, max: MAX_DISTANCE, step: 0.01, digits: 2, unit: 'm' },
    { key: 'contact', label: '接地点', value: 'left', options: [{ value: 'left', label: '左端（原题）' }, { value: 'right', label: '右端' }] },
    { key: 'presence', label: 'M 的位置', value: 'present', hidden: true, options: [{ value: 'present', label: '在场' }, { value: 'absent', label: '已移开' }] },
    { key: 'ground', label: '接地开关', value: 'open', hidden: true, options: [{ value: 'open', label: '断开' }, { value: 'closed', label: '接地' }] },
    { key: 'signs', label: '表面电荷标记', value: 'on', options: [{ value: 'on', label: '显示' }, { value: 'off', label: '隐藏' }] },
  ],

  mount({ THREE, scene }) {
    const dynamics = createInductionDynamics(NEAR);
    const display = createInductionScene({ THREE, scene });
    let state;
    let sequence;
    let completed = '';
    let reducedMotion = false;
    let panel;
    let apply;

    function stopDemonstration() {
      sequence = undefined;
      completed = '';
    }

    function read(values) {
      const charge = state.solution;
      return [
        { label: '导体 N 净电荷', value: showCharge(charge.netCharge) },
        { label: '导体 N 电势', value: (Math.abs(charge.potential) < 0.005 ? '0.00' : charge.potential.toFixed(2)) + ' V' },
        { label: '两端表面电荷', value: endSigns(charge.charges) },
        { label: '正表面电荷合计', value: showCharge(charge.positiveCharge) },
        { label: '负表面电荷合计', value: showCharge(charge.negativeCharge) },
        { label: '接地状态', value: values.ground === 'closed' ? (values.contact === 'left' ? '左端接地' : '右端接地') : '与大地断开' },
        { label: '电子迁移', value: state.direction === 0 ? '无跨接地线转移' : (state.direction > 0 ? 'N → 大地' : '大地 → N') },
      ];
    }

    function advance(values, dt) {
      state = dynamics.advance({
        present: values.presence === 'present', distance: values.distance, grounded: values.ground === 'closed',
      }, dt, reducedMotion);
    }

    function renderPanel(values) {
      if (!panel) return;
      const present = values.presence === 'present';
      const grounded = values.ground === 'closed';
      const side = values.contact === 'left' ? '左端' : '右端';
      const switchLabel = grounded ? '断开接地' : side + '接地';
      if (panel.switch.textContent !== switchLabel) panel.switch.textContent = switchLabel;
      const sourceLabel = present ? '移开 M' : '移回 M';
      if (panel.source.textContent !== sourceLabel) panel.source.textContent = sourceLabel;
      const pressed = String(grounded);
      if (panel.switch.getAttribute('aria-pressed') !== pressed) panel.switch.setAttribute('aria-pressed', pressed);
      if (panel.distance.disabled === present) panel.distance.disabled = !present;
      const phase = grounded ? `N ${side}接地` : 'N 与大地断开';
      const source = state.traveling ? (present ? 'M 正在移回' : 'M 正在远离') : (present ? 'M 在场' : 'M 已移开');
      let transfer = '';
      if (state.direction > 0) transfer = ' · 电子由 N 流向大地';
      else if (state.direction < 0) transfer = ' · 电子由大地流回 N';
      else if (grounded && !state.traveling) transfer = ' · 已达静电平衡';
      const status = source + ' · ' + phase + transfer;
      if (panel.status.textContent !== status) panel.status.textContent = status;
      for (const [index, button] of panel.demos.entries()) {
        const active = String(sequence?.index === index);
        if (button.getAttribute('aria-pressed') !== active) button.setAttribute('aria-pressed', active);
      }
      const progress = sequence ? '演示中 · ' + demonstrations[sequence.index].name : completed;
      if (panel.progress.textContent !== progress) panel.progress.textContent = progress;
    }

    return {
      connect({ canvas, camera, controls, viewport, settings, getValues, applyValues }) {
        apply = applyValues;
        reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
        const styles = document.createElement('link');
        styles.rel = 'stylesheet';
        styles.href = './electrostatic-induction.css';
        document.head.append(styles);

        const toolbar = document.createElement('div');
        toolbar.className = 'induction-toolbar';
        toolbar.innerHTML = `
          <button type="button" class="lab-control induction-ground">左端接地</button>
          <button type="button" class="lab-control induction-source">移开 M</button>
          <button type="button" class="lab-control induction-compare">顺序对照</button>
          <p class="induction-status" role="status"></p>`;
        viewport.before(toolbar);

        const comparison = document.createElement('section');
        comparison.className = 'induction-comparison';
        comparison.innerHTML = `
          <h3>比较操作顺序</h3>
          <div class="induction-sequences"></div>
          <p class="induction-progress" role="status"></p>`;
        settings.append(comparison);
        const demos = demonstrations.map(({ name }, index) => {
          const button = document.createElement('button');
          button.type = 'button';
          button.className = 'lab-control';
          button.textContent = name;
          button.addEventListener('click', () => {
            stopDemonstration();
            dynamics.reset();
            sequence = { index, time: 0, next: 0, actions: [{ ground: 'closed' }, demonstrations[index].first, demonstrations[index].second] };
            applyValues({ ...startingValues, contact: getValues().contact });
            const playback = document.getElementById('toggle-motion');
            if (playback.getAttribute('aria-pressed') === 'true') playback.click();
          });
          comparison.querySelector('.induction-sequences').append(button);
          return button;
        });
        panel = {
          demos, switch: toolbar.querySelector('.induction-ground'), source: toolbar.querySelector('.induction-source'),
          status: toolbar.querySelector('.induction-status'), progress: comparison.querySelector('.induction-progress'),
          distance: settings.querySelector('#setting-distance'),
        };
        panel.switch.addEventListener('click', () => {
          stopDemonstration();
          applyValues({ ground: getValues().ground === 'closed' ? 'open' : 'closed' });
        });
        panel.source.addEventListener('click', () => {
          stopDemonstration();
          applyValues({ presence: getValues().presence === 'present' ? 'absent' : 'present' });
        });
        toolbar.querySelector('.induction-compare').addEventListener('click', () => {
          const parameters = document.querySelector('[data-lab-toggle="parameters"]');
          if (parameters.getAttribute('aria-expanded') === 'false') parameters.click();
          demos[0].focus();
          comparison.scrollIntoView({ block: 'nearest' });
        });
        settings.addEventListener('input', stopDemonstration, true);
        bindSourceDrag({ THREE, canvas, camera, controls, source: display.source, getValues, moveSource(distance) {
          stopDemonstration();
          const bounded = Math.max(MIN_DISTANCE, Math.min(MAX_DISTANCE, distance));
          applyValues({ distance: bounded });
        } });
      },
      reset() {
        stopDemonstration();
        dynamics.reset();
      },
      update(values) {
        advance(values, 0);
        renderPanel(values);
        return read(values);
      },
      read,
      frame(dt, elapsed, values) {
        if (dt) advance(values, dt);
        if (dt && sequence && !state.traveling && !state.settling) {
          sequence.time += dt;
          if (sequence.time >= OBSERVE_DURATION) {
            sequence.time = 0;
            const next = sequence.actions[sequence.next++];
            if (next) {
              apply(next);
            } else {
              const charge = state.solution.netCharge;
              completed = Math.abs(charge) < 0.0005 ? '演示结束 · N 恢复电中性' : '演示结束 · N 保留正净电荷';
              sequence = undefined;
            }
          }
        }
        display.update({
          distance: state.distance, sourceOpacity: state.sourceOpacity,
          grounded: values.ground === 'closed', contact: values.contact, charges: state.solution.charges,
          flux: state.flux, transferProgress: state.transferProgress, showSigns: values.signs === 'on',
        }, reducedMotion ? 0 : dt, elapsed);
        renderPanel(values);
      },
    };
  },
};
