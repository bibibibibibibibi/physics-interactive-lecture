import { connectPistonDrag } from './piston-drag.js';
import { createInitialState, energyBalance, sampleProcess } from './thermodynamic-first-law-physics.js';
import { quantize } from './measurement.js';
import { createPistonScene } from './thermodynamic-piston-scene.js';
import { createThermodynamicPanel } from './thermodynamic-first-law-panel.js';

const modes = {
  isobaric: ['等压过程', '活塞可移动，外界维持恒定压力。'],
  isochoric: ['等容过程', '锁住活塞，用底部热台改变气体温度。'],
  isothermal: ['等温过程', '气体与恒温热源接触，活塞缓慢移动。'],
  adiabatic: ['可逆绝热过程', '气缸隔热，活塞缓慢移动。'],
};
const paths = {
  heatFirst: [['isochoric', 450], ['isothermal', 12]],
  expandFirst: [['isothermal', 12], ['isochoric', 450]],
};
const pathNames = { heatFirst: '先升温，后膨胀', expandFirst: '先膨胀，后升温' };
const singleLegDuration = 7;
const initial = createInitialState();

function buildPath(stages) {
  let start = initial, heatBefore = 0, workBefore = 0;
  return stages.map(([mode, target]) => {
    const leg = { start, mode, target, heatBefore, workBefore };
    start = sampleProcess(start, mode, target, 1);
    heatBefore += start.heat;
    workBefore += start.work;
    return leg;
  });
}

function at(path, fraction) {
  const position = fraction * path.length;
  const index = Math.min(path.length - 1, Math.floor(position));
  const segment = path[index];
  const sample = sampleProcess(segment.start, segment.mode, segment.target, position - index);
  return { ...sample, mode: segment.mode, index,
    heat: segment.heatBefore + sample.heat, work: segment.workBefore + sample.work,
    deltaU: sample.internalEnergy - initial.internalEnergy };
}

const energy = value => Math.abs(value) < 0.05 ? '0.0' : (value > 0 ? '+' : '−') + Math.abs(value).toFixed(1);
const plotPoints = path => Array.from({ length: 97 }, (_, i) => at(path, i / 96));
const bothPaths = Object.fromEntries(Object.entries(paths).map(([name, stages]) => [name, buildPath(stages)]));
const comparisons = Object.entries(bothPaths).map(([name, path]) => ({ name, label: pathNames[name], end: at(path, 1) }));

export default {
  id: 'thermodynamic-first-law',
  camera: { position: [3.55, 2.12, 8.4], target: [0.02, 0.03, 0.04], zoom: 1.17, framingAspect: 0.92 },
  presentation: { environment: false },
  task: '从 8 L 压缩到 5 L，分别选「绝热压缩」和「等温压缩」。对照温度、Q 和 W，解释两次压缩的内能变化。再用「比较两条路径」检查同一终态下哪些量相同。',
  model: '取气缸内 0.25 mol 单原子理想气体为封闭系统。初态为 300 K、8 L。只考虑准静态无摩擦的体积功，吸热为正，气体对外做功为正。按教材符号，ΔE = Q − W，W = ∫p dV，ΔE = (3/2)nRΔT。可逆绝热过程满足 pV^γ = 常数，γ = 5/3。另列体积尺、压力表量化读数和能量平衡残差；分子和过程速度为演示尺度。',
  controls: [
    { key: 'activity', label: '实验内容', value: 'single', options: [{ value: 'single', label: '探索单个过程' }, { value: 'compare', label: '比较两条路径' }] },
    { key: 'process', label: '热力过程', value: 'isobaric', options: Object.entries(modes).map(([value, [label]]) => ({ value, label })) },
    { key: 'volume', label: '终态体积', unit: 'L', min: 4, max: 12, step: 0.1, digits: 1, value: 12 },
    { key: 'temperature', label: '终态温度', unit: 'K', min: 180, max: 480, step: 5, value: 450 },
    { key: 'path', label: '从初态到终态', value: 'heatFirst', options: Object.entries(pathNames).map(([value, label]) => ({ value, label })) },
  ],
  mount({ THREE, scene, renderer }) {
    const piston = createPistonScene({ THREE, scene, renderer });
    let path, progress = 0, current, signature, comparing, pathName, panel, dragFlow;
    let playing = false, requestPlayback, idleTime = 0;

    function describe() {
      const modeLabel = modes[current.mode][0];
      if (progress >= 1) return comparing ? '两段完成 · 已到终态' : modeLabel + ' · 已到终态';
      return comparing ? `第 ${current.index + 1} 段 · ${modeLabel}` : modeLabel;
    }

    function updateApparatus(dt) {
      current = at(path, progress);
      let heatRate = 0, workRate = 0;
      if (playing && progress < 1) {
        // Use the right-hand slope at the join, so the arrows describe the active leg.
        const next = Math.min((current.index + 1) / path.length, progress + 0.0001);
        const ahead = at(path, next);
        const seconds = (next - progress) * path.length * singleLegDuration;
        if (seconds > 1e-9) {
          heatRate = (ahead.heat - current.heat) / seconds;
          workRate = (ahead.work - current.work) / seconds;
        }
      }
      piston.update({ ...current, heatRate, workRate, ...dragFlow }, dt);
    }

    return {
      connect({ viewport, settings, data, canvas, camera, controls, setPlaying, applyValues, instrument }) {
        controls.maxPolarAngle = Math.PI * 0.55;
        requestPlayback = setPlaying;
        panel = createThermodynamicPanel({ viewport, settings, data, energy,
          seek(fraction) {
            setPlaying(false);
            progress = fraction;
            applyValues({});
          },
          restart() {
            progress = 0;
            applyValues({});
            setPlaying(true);
          },
          applyPreset(process, target) {
            setPlaying(false);
            progress = 0;
            applyValues({ activity: 'single', process,
              [process === 'isochoric' ? 'temperature' : 'volume']: target });
          },
          applyComparison(path) {
            setPlaying(false);
            progress = 0;
            applyValues({ activity: 'compare', path });
          },
        });
        function setEndpoint(target) {
          const end = sampleProcess(initial, current.mode, target, 1);
          // The hand sets a quasistatic endpoint; the arrows show the direction of transfer.
          dragFlow = { heatRate: Math.sign(end.heat - current.heat) * 40, workRate: Math.sign(end.work - current.work) * 40 };
          progress = 1;
          applyValues({ [current.mode === 'isochoric' ? 'temperature' : 'volume']: target });
        }
        function release() { dragFlow = undefined; applyValues({}); }
        const value = () => current.volume.toFixed(1) + ' L · ' + current.temperature.toFixed(1) + ' K';
        connectPistonDrag({ THREE, piston, canvas, camera, instrument,
          min: 4, max: 12, step: 0.1, hold: () => setPlaying(false), value,
          getVolume: () => !comparing && current?.mode !== 'isochoric' ? current?.volume : null,
          move: setEndpoint, release,
        });
        instrument({
          name: '控温热台', hint: '向上加热，向下冷却', object: piston.heater, axis: [0, 1, 0],
          enabled: () => !comparing && ['isobaric', 'isochoric'].includes(current?.mode),
          anchor: () => piston.heater[1].localToWorld(new THREE.Vector3(0, 0, 0.99)),
          value, onStart() { setPlaying(false); return current.temperature; },
          onDrag({ start, delta }) {
            const temperature = start + delta * 1.5;
            // At fixed pressure V/T stays constant. At fixed volume the piston remains locked.
            if (current.mode === 'isochoric') setEndpoint(THREE.MathUtils.clamp(Math.round(temperature / 5) * 5, 180, 480));
            else setEndpoint(THREE.MathUtils.clamp(Math.round(initial.volume * temperature / initial.temperature * 10) / 10, 4, 12));
          },
          onEnd: release,
        });
        applyValues({});
        setPlaying(false);
      },
      reset() {
        signature = undefined;
        progress = 0;
        requestPlayback(false);
      },
      setPlaying(value) {
        playing = value;
        if (value && progress === 1) progress = 0;
        if (current) updateApparatus(0);
      },
      update(values) {
        comparing = values.activity === 'compare';
        const mode = values.process;
        const target = mode === 'isochoric' ? values.temperature : values.volume;
        const key = comparing ? 'compare/' + values.path : mode + '/' + target;
        if (key === signature) return;
        signature = key;
        progress = dragFlow ? 1 : 0;
        pathName = values.path;
        path = comparing ? bothPaths[pathName] : buildPath([[mode, target]]);
        const other = comparing ? bothPaths[pathName === 'heatFirst' ? 'expandFirst' : 'heatFirst'] : null;
        panel.configure({ comparing, mode, pathName, hint: modes[mode][1],
          points: plotPoints(path), alternative: other ? plotPoints(other) : [], comparisons });
      },
      frame(dt) {
        progress = Math.min(1, progress + dt / (singleLegDuration * path.length));
        updateApparatus(dt);
        if (dt > 0 && progress === 1) requestPlayback(false);
      },
      idleFrame(dt) {
        idleTime += dt;
        if (idleTime < 1 / 30) return false;
        piston.idle(current, idleTime);
        idleTime = 0;
        return true;
      },
      dispose() { piston.dispose(); },
      read() {
        const stage = describe();
        panel.show({ current, progress, stage, playing });
        return [
          { label: '内能变化 ΔE', primary: true, value: energy(current.deltaU) + ' J' },
          { label: '吸收热量 Q', value: energy(current.heat) + ' J' },
          { label: '对外做功 W', value: energy(current.work) + ' J' },
          { label: '气体温度', value: current.temperature.toFixed(1) + ' K' },
          { label: '体积尺读数（0.01 L）', value: quantize(current.volume, 0.01).toFixed(2) + ' L' },
          { label: '压力表读数（0.01 kPa）', value: quantize(current.pressure, 0.01).toFixed(2) + ' kPa' },
          { label: '能量平衡残差 Q − W − ΔE', value: energyBalance(current).toExponential(1) + ' J' },
          { label: '当前过程', value: modes[current.mode][0] },
          { label: '过程进度', value: Math.round(progress * 100) + '%' },
        ];
      },
    };
  },
};
