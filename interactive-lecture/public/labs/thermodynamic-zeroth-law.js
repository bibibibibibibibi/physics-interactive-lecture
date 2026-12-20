import { railDrag } from './piston-drag.js';
import { createZerothState, engageContact, setups, stepZerothState } from './thermodynamic-zeroth-law-physics.js';
import { createZerothLawScene } from './thermodynamic-zeroth-law-scene.js';
import { createZerothLawPanel } from './thermodynamic-zeroth-law-panel.js';

const contacts = { none: '彼此隔开', a: 'C 接触 A', b: 'C 接触 B', ab: 'A 与 B 接触' };
const predictions = { none: '无净热流', 'a-to-b': 'A → B', 'b-to-a': 'B → A' };
const temperature = value => value === null ? '尚未取得稳定读数' : value.toFixed(1) + ' °C';
const signed = value => Math.abs(value) < 0.05 ? '0.0' : (value < 0 ? '−' : '+') + Math.abs(value).toFixed(1);

export default {
  id: 'thermodynamic-zeroth-law',
  camera: { position: [3.35, 2.52, 8.45], target: [0, -0.21, 0], zoom: 1.34, framingAspect: 1.18 },
  presentation: { environment: false },
  task: '先让温度计 C 分别接触 A 和 B，等待读数稳定。根据两次读数预测 A、B 接触后有无净热流。接通导热桥验证，再换成不同初温，重复测量和预测。',
  model: 'A 和 B 各自内部温度均匀，热容分别为 75 J/K 和 150 J/K，环境隔热。可切换零热容理想温度计或 1.2 J/K 实体温度计；后者接触样品时严格按两者总能量守恒，因此会产生测量扰动。显示分辨率为 0.1 °C。导热桥热流正比于 A、B 温差，正号表示 A 向 B 传热。',
  controls: [
    { key: 'thermometer', label: '温度计模型', value: 'ideal', options: [{ value: 'ideal', label: '理想零热容' }, { value: 'finite', label: '实体探头 · 1.2 J/K' }] },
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
      connect({ viewport, data, canvas, camera, controls, setPlaying, applyValues, instrument }) {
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
        for (const object of apparatus.hitTargets) {
          const contact = object.userData.thermalContact;
          const bridge = contact === 'ab';
          instrument({
            object, name: bridge ? '导热桥' : '试样 ' + contact.toUpperCase(),
            hint: bridge ? '点击接通或断开导热桥' : '点击放入或移开温度计',
            onClick: () => onContact(state.contact === contact ? 'none' : contact),
          });
        }
        const { carriage, sampleOffset } = apparatus;
        const anchor = () => carriage.localToWorld(new THREE.Vector3(0, 1.01, -0.42));
        let destination = 'none';
        instrument({
          name: '温度计 C', hint: '沿轨道拖到 A 或 B，松手测温', object: carriage, anchor, axis: [1, 0, 0],
          value: () => contacts[destination === 'none' ? state.contact : destination],
          onStart({ event, hit }) {
            const displacement = railDrag({ THREE, canvas, camera, axis: new THREE.Vector3(1, 0, 0),
              origin: hit?.point ?? anchor(), event });
            return { displacement, x: carriage.position.x };
          },
          onDrag(action) {
            // Lift the probe before it moves. Heat exchange starts only after seating.
            onContact('none');
            const x = THREE.MathUtils.clamp(action.start.x + action.start.displacement(action), -sampleOffset, sampleOffset);
            destination = Math.abs(x) < sampleOffset / 2 ? 'none' : x < 0 ? 'a' : 'b';
            apparatus.guideProbe(x);
            applyValues({});
          },
          onClick: () => onContact('none'),
          onEnd({ moved, cancelled }) {
            apparatus.guideProbe(null);
            if (moved && !cancelled) onContact(destination);
            destination = 'none';
          },
        });
        applyValues({});
        setPlaying(false);
      },
      reset() {
        requestPlayback(false);
        configured = undefined;
      },
      update({ initialA, initialB, thermometer }) {
        const key = initialA + '/' + initialB + '/' + thermometer;
        if (key === configured) return;
        configured = key;
        const caseName = Object.keys(setups).find(name =>
          setups[name].initialA === initialA && setups[name].initialB === initialB) || 'custom';
        state = { ...createZerothState(initialA, initialB, thermometer === 'finite' ? 1.2 : 0), caseName, history: [],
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
          { label: '探头热容与测量扰动', value: state.probeCapacity === 0 ? '理想零热容 · 无扰动' : state.contactSampleTemperature === null ? '1.2 J/K · 尚未接触样品' : '1.2 J/K · 样品温变 ' + signed((state.contact === 'a' ? state.temperatureA : state.temperatureB) - state.contactSampleTemperature) + ' °C' },
          { label: 'A → B 净热流率', value: state.contact === 'ab' && !state.connecting ? signed(state.heatFlow) + ' W' : '导热桥断开' },
          { label: '经导热桥传热量', value: state.contact === 'ab' && !state.connecting ? signed(state.transfer) + ' J' : '导热桥断开' },
          { label: '接触前预测', value: predictions[state.prediction] ?? '未作预测' },
        ];
      },
    };
  },
};
