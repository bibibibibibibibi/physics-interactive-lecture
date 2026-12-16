import { buildCarnotCycle, carnotStrokes, defaultCarnot, sampleCarnotStroke } from './carnot-heat-engine-physics.js';
import { createCarnotEngineScene } from './carnot-heat-engine-scene.js';
import { createCarnotEnginePanel } from './carnot-heat-engine-panel.js';

const strokeDuration = 4;
const bathLabels = { hot: '接通高温热源', cold: '接通低温热源', none: '隔热' };
const joules = value => (Math.abs(value) < 0.05 ? '0.0' : value.toFixed(1)) + ' J';

export default {
  id: 'carnot-heat-engine',
  camera: { position: [3.20, 2.55, 9.25], target: [0, -0.34, 0], zoom: 1.33, framingAspect: 1.10 },
  presentation: { environment: false },
  task: '逐段运行，标出热量进入和流出工质的两段。完整运行一周，对照 p–V 图围成的面积和净功，再改变冷源温度，比较热效率。',
  model: '0.25 mol 单原子理想气体作准静态可逆卡诺循环。Q₁ 为吸热量，|Q₂| 为放热量。工质对外做功为正，一周净功 W = Q₁ − |Q₂|。热效率 η = 1 − T₂/T₁，温度取开尔文。装置的行程、飞轮转速和导热切换是示意。',
  controls: [
    { key: 'hotTemperature', label: '高温热源 T₁', unit: 'K', min: 390, max: 590, step: 10, value: defaultCarnot.hotTemperature },
    { key: 'coldTemperature', label: '低温热源 T₂', unit: 'K', min: 270, max: 360, step: 5, value: defaultCarnot.coldTemperature },
    { key: 'volumeRatio', label: '等温膨胀体积比', min: 1.3, max: 2.2, step: 0.05, digits: 2, value: defaultCarnot.volumeRatio },
  ],
  mount({ THREE, scene, renderer }) {
    const apparatus = createCarnotEngineScene({ THREE, scene, renderer });
    let panel, cycle, state, requestPlayback, configured;
    let position = 0, stopAt = 4, atStrokeEnd = false, playing = false;

    function refresh(dt = 0) {
      const stroke = position === 4 ? 3 : Math.floor(position) - (atStrokeEnd ? 1 : 0);
      state = sampleCarnotStroke(cycle, stroke, position - stroke);
      state.playing = playing;
      state.flowing = playing && state.reservoir !== 'none';
      return apparatus.update(state, dt);
    }

    return {
      connect({ viewport, data, controls, setPlaying, applyValues }) {
        controls.maxPolarAngle = Math.PI * 0.54;
        requestPlayback = setPlaying;
        function seek(positionInCycle) {
          setPlaying(false);
          position = positionInCycle;
          atStrokeEnd = false;
          stopAt = 4;
          applyValues({});
        }
        panel = createCarnotEnginePanel({ viewport, data,
          onStroke(index) { seek(index); },
          onSeek(fraction) { seek(4 * fraction); },
          onStepStroke() {
            if (position === 4) seek(0);
            stopAt = Math.min(4, Math.floor(position) + 1);
            setPlaying(true);
          },
        });
        applyValues({});
        setPlaying(false);
      },
      reset() { configured = undefined; },
      update(values) {
        const key = [values.hotTemperature, values.coldTemperature, values.volumeRatio].join('/');
        if (configured === key) return;
        configured = key;
        cycle = buildCarnotCycle(values);
        position = 0;
        atStrokeEnd = false;
        stopAt = 4;
        panel.configure(cycle);
        refresh();
        requestPlayback(false);
      },
      setPlaying(value) {
        playing = value;
        if (playing) {
          if (position === 4) position = 0;
          if (stopAt <= position) stopAt = 4;
          atStrokeEnd = false;
        }
        refresh();
        panel.show(state);
      },
      frame(dt) {
        if (dt <= 0) return refresh();
        const limit = stopAt > position ? stopAt : 4;
        const next = Math.min(limit, position + dt / strokeDuration);
        if (next === position) return false;
        position = next;
        atStrokeEnd = position === limit && position < 4;
        refresh(dt);
        panel.show(state);
        if (position === limit && playing) requestPlayback(false);
      },
      idleFrame(dt) { return apparatus.update(state, dt); },
      dispose() { apparatus.dispose(); },
      read() {
        panel.show(state);
        return [
          { label: '工质温度', value: state.temperature.toFixed(1) + ' K' },
          { label: '工质体积', value: state.volume.toFixed(2) + ' L' },
          { label: '工质压强', value: state.pressure.toFixed(2) + ' kPa' },
          { label: '当前过程', value: carnotStrokes[state.stroke].label },
          { label: '热接触', value: bathLabels[state.reservoir] },
          { label: '累计吸热 Q₁', value: joules(state.heatIn) },
          { label: '累计放热 |Q₂|', value: joules(state.heatOut) },
          { label: '累计对外做功 W', primary: true, value: joules(state.work) },
          { label: '内能变化 ΔE', value: joules(state.deltaU) },
          { label: '热效率（完整循环）', value: (100 * cycle.efficiency).toFixed(1) + '%' },
        ];
      },
    };
  },
};
