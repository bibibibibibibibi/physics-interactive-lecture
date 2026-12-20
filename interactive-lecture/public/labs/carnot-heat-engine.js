import { railDrag } from './piston-drag.js';
import { wheelDrag } from './andrews-handwheel.js';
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
  task: '顺时针转动飞轮或点击飞轮逐段运行，找出吸热和放热的两段。完整运行一周，对照 p–V 图围成的面积和净功，再改变冷源温度，比较热效率。',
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
      connect({ viewport, data, controls, setPlaying, applyValues, camera, canvas, instrument }) {
        controls.maxPolarAngle = Math.PI * 0.54;
        requestPlayback = setPlaying;
        function seek(positionInCycle) {
          setPlaying(false);
          position = positionInCycle;
          atStrokeEnd = false;
          stopAt = 4;
          applyValues({});
        }
        function stepStroke() {
          if (position === 4) seek(0);
          stopAt = Math.min(4, Math.floor(position) + 1);
          setPlaying(true);
        }
        panel = createCarnotEnginePanel({ viewport, data,
          onStroke(index) { seek(index); },
          onSeek(fraction) { seek(4 * fraction); },
          onStepStroke: stepStroke,
        });
        function seekVolume(fraction, expanding) {
          const [a, b, c, d] = cycle.corners;
          const volume = a.volume + (c.volume - a.volume) * THREE.MathUtils.clamp(fraction, 0, 1);
          const stroke = expanding ? (volume < b.volume ? 0 : 1) : (volume > d.volume ? 2 : 3);
          const { start, target } = cycle.strokes[stroke];
          seek(stroke + THREE.MathUtils.clamp((volume - start.volume) / (target - start.volume), 0, 1));
        }
        const value = () => carnotStrokes[state.stroke].label + ' · ' + state.volume.toFixed(2) + ' L';
        const { drive, piston, baths } = apparatus;
        instrument({
          name: '飞轮', hint: '沿轮缘顺时针走完一周，点按播放本段', object: drive, value,
          anchor: () => drive.parent.localToWorld(drive.position.clone().add(new THREE.Vector3(0, 0.94, 0.10))),
          onClick: stepStroke,
          onStart({ event }) {
            setPlaying(false);
            return { turn: wheelDrag({ THREE, camera, canvas, wheel: drive, event, radius: 1 }), theta: -drive.rotation.z };
          },
          onDrag({ start, event }) {
            start.theta = THREE.MathUtils.clamp(start.theta - start.turn(event), 0, Math.PI * 2);
            seekVolume(apparatus.fractionForTurn(start.theta), start.theta < Math.PI);
          },
        });
        const pistonAnchor = () => piston.localToWorld(new THREE.Vector3(0, 0, 0.53));
        instrument({
          name: '工质活塞', hint: '沿气缸推拉，至行程端松手换向', object: piston,
          anchor: pistonAnchor, axis: [1, 0, 0], value,
          onStart({ event, hit }) {
            setPlaying(false);
            const displacement = railDrag({ THREE, camera, canvas, axis: new THREE.Vector3(1, 0, 0),
              origin: hit?.point ?? pistonAnchor(), event });
            return { displacement, fraction: state.pistonFraction, expanding: position < 2 || position === 4 };
          },
          onDrag(action) {
            const { displacement, fraction, expanding } = action.start;
            seekVolume(fraction + displacement(action) / apparatus.travel, expanding);
          },
        });
        for (const [bath, name] of [['hot', '高温热源'], ['cold', '低温热源']]) {
          instrument({
            name, object: baths[bath].group, key: bath + 'Temperature', axis: [0, 1, 0],
            anchor: () => baths[bath].group.localToWorld(new THREE.Vector3(0,-1.30,.28)),
            hint: '上下拖动设定温度，重置循环', pixels: 160,
          });
        }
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
          { label: 'p–V 图数值围面积', value: joules(cycle.loopWork) },
          { label: '围面积 − 解析净功', value: cycle.loopResidual.toExponential(1) + ' J' },
          { label: '热效率（完整循环）', value: (100 * cycle.efficiency).toFixed(1) + '%' },
        ];
      },
    };
  },
};
