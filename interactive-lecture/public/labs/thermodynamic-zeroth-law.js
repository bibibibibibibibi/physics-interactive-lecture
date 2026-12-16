import { createZerothState, engageContact, setups, stepZerothState } from './thermodynamic-zeroth-law-physics.js';
import { createZerothLawScene } from './thermodynamic-zeroth-law-scene.js';
import { createZerothLawPanel } from './thermodynamic-zeroth-law-panel.js';

const contacts = { none: '彼此隔开', a: 'C 接触 A', b: 'C 接触 B', ab: 'A 与 B 接触' };
const predictions = { none: '无净热流', 'a-to-b': 'A → B', 'b-to-a': 'B → A' };
const temperature = value => value === null ? '尚未取得稳定读数' : value.toFixed(1) + ' °C';
const signed = value => Math.abs(value) < 0.05 ? '0.0' : (value < 0 ? '−' : '+') + Math.abs(value).toFixed(1);

function connectContactPicking(THREE, canvas, camera, targets, onContact) {
  const ray = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let press;
  canvas.addEventListener('pointerdown', event => {
    press = event.isPrimary && event.button === 0 ? { id: event.pointerId, x: event.clientX, y: event.clientY } : null;
  });
  canvas.addEventListener('pointermove', event => {
    if (press?.id === event.pointerId && Math.hypot(event.clientX - press.x, event.clientY - press.y) > 6) press = null;
  });
  canvas.addEventListener('pointercancel', () => { press = null; });
  canvas.addEventListener('pointerup', event => {
    if (press?.id !== event.pointerId) return;
    press = null;
    const rect = canvas.getBoundingClientRect();
    pointer.set(2 * (event.clientX - rect.left) / rect.width - 1, 1 - 2 * (event.clientY - rect.top) / rect.height);
    ray.setFromCamera(pointer, camera);
    let target = ray.intersectObjects(targets, true)[0]?.object;
    while (target && !target.userData.thermalContact) target = target.parent;
    if (target) onContact(target.userData.thermalContact);
  });
}

export default {
  id: 'thermodynamic-zeroth-law',
  camera: { position: [3.35, 2.52, 8.45], target: [0, -0.21, 0], zoom: 1.34, framingAspect: 1.18 },
  presentation: { environment: false },
  task: '先让温度计 C 分别接触 A 和 B，等待读数稳定。根据两次读数预测 A、B 接触后有无净热流。接通导热桥验证，再换成不同初温，重复测量和预测。',
  model: 'A 和 B 各自内部温度均匀，热容分别为 75 J/K 和 150 J/K。环境隔热。温度计 C 的热容在模型中可忽略，读数有响应时间。导热桥接通时，热流正比于温差，正号表示 A 向 B 传热。温差小于仪器分辨能力时，模拟按共同平衡温度收尾。',
  controls: [
    { key: 'initialA', label: 'A 初温', unit: '°C', min: 18, max: 65, step: 1, value: setups.same.initialA },
    { key: 'initialB', label: 'B 初温', unit: '°C', min: 18, max: 65, step: 1, value: setups.same.initialB },
  ],
  mount({ THREE, scene, renderer }) {
    const apparatus = createZerothLawScene({ THREE, scene, renderer });
    let state, panel, playback, step, requestPlayback, configured;

    function record(force = false) {
      const history = state.history;
      const { time, temperatureA, temperatureB, probeTemperature } = state;
      if (!force && history.length && time - history.at(-1).time < 0.12) return;
      history.push({ time, temperatureA, temperatureB, probeTemperature });
      if (history.length > 360) history.shift();
    }

    function showControls() {
      playback.disabled = state.settled;
      step.disabled = state.settled;
      panel.show(state);
    }

    return {
      connect({ viewport, data, canvas, camera, controls, setPlaying, applyValues }) {
        controls.maxPolarAngle = Math.PI * 0.53;
        requestPlayback = setPlaying;
        playback = document.getElementById('toggle-motion');
        step = document.getElementById('step-motion');
        function onContact(contact) {
          if (state.contact === contact) return;
          setPlaying(false);
          state.connecting = contact !== 'none';
          engageContact(state, contact, state.connecting);
          applyValues({});
          if (!state.settled) setPlaying(true);
        }
        panel = createZerothLawPanel({ viewport, data, onContact,
          onCase(name) {
            setPlaying(false);
            configured = undefined;
            applyValues(setups[name]);
          },
          onPredict(prediction) {
            if (state.contact === 'ab') return;
            state.prediction = prediction;
            applyValues({});
          },
        });
        connectContactPicking(THREE, canvas, camera, apparatus.hitTargets, onContact);
        applyValues({});
        setPlaying(false);
      },
      reset() {
        requestPlayback(false);
        configured = undefined;
      },
      update({ initialA, initialB }) {
        const key = initialA + '/' + initialB;
        if (key === configured) return;
        configured = key;
        const caseName = Object.keys(setups).find(name =>
          setups[name].initialA === initialA && setups[name].initialB === initialB) || 'custom';
        state = { ...createZerothState(initialA, initialB), caseName, history: [],
          prediction: null, running: false, connecting: false };
        record(true);
        requestPlayback(false);
      },
      setPlaying(value) {
        state.running = value && !state.settled;
        showControls();
      },
      frame(dt) {
        const moved = apparatus.update(state, dt);
        if (state.connecting) state.connecting = !apparatus.readyForContact(state.contact);
        const advanced = !state.connecting && stepZerothState(state, dt);
        if (advanced) record(state.settled);
        if (advanced) apparatus.update(state, 0);
        if (state.settled && state.running) requestPlayback(false);
        return advanced || moved;
      },
      idleFrame(dt) { return apparatus.update(state, dt); },
      dispose() { apparatus.dispose(); },
      read() {
        showControls();
        return [
          { label: '温度计 C', primary: true, value: temperature(state.probeTemperature) },
          { label: 'C 测 A · 末次稳定值', value: temperature(state.readingA) },
          { label: 'C 测 B · 末次稳定值', value: temperature(state.readingB) },
          { label: '接触方式', value: contacts[state.contact] },
          { label: 'A 当前温度（模型）', value: temperature(state.temperatureA) },
          { label: 'B 当前温度（模型）', value: temperature(state.temperatureB) },
          { label: 'A → B 净热流率', value: state.contact === 'ab' && !state.connecting ? signed(state.heatFlow) + ' W' : '导热桥断开' },
          { label: '经导热桥传热量', value: state.contact === 'ab' && !state.connecting ? signed(state.transfer) + ' J' : '导热桥断开' },
          { label: '接触前预测', value: predictions[state.prediction] ?? '未作预测' },
        ];
      },
    };
  },
};
