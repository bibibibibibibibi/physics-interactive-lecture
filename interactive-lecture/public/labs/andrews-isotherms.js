import { criticalTemperature, criticalPressure, criticalVolume, createIsotherm, referenceSaturation, stateAt } from './andrews-physics.js';
import { createAndrewsScene } from './andrews-scene.js';
import { createAndrewsPanel } from './andrews-panel.js';
import { connectPistonDrag } from './piston-drag.js';
import { minV, maxV, firstDropsFraction, pistonPosition, createStroke } from './andrews-stroke.js';
import { createStrokeTrace } from './andrews-trace.js';
import { connectHandwheel } from './andrews-handwheel.js';
import { quantize } from './measurement.js';

const cold = 16.85, hot = 40, dense = 0.60;
const presets = { low: cold, near: 30.8, critical: criticalTemperature, high: hot };
const phaseNames = {
  vapor: '未饱和蒸气', dew: '饱和蒸气', mixture: '气液共存', bubble: '饱和液体',
  liquid: '压缩液体', critical: '临界点', fluid: '单相流体', supercritical: '超临界流体',
};
const clamp = (x, low, high) => Math.min(high, Math.max(low, x));
const volumeAt = (start, end, t) => start * (end / start) ** t;

// The detour shares its endpoints with the cold isotherm and stays outside the coexistence dome.
function detour(progress) {
  if (progress < 1 / 3) return { celsius: cold + (hot - cold) * progress * 3, v: maxV, leg: '定容升温' };
  if (progress < 2 / 3) return { celsius: hot, v: volumeAt(maxV, dense, progress * 3 - 1), leg: '高温等温压缩' };
  return { celsius: hot + (cold - hot) * (progress * 3 - 2), v: dense, leg: '定容冷却' };
}

function temperatureLabel(t) {
  return t === criticalTemperature ? t.toFixed(4) : Number(t.toFixed(2)).toString();
}

export default {
  id: 'andrews-isotherms',
  presentation: { environment:false },
  camera: { position: [2.80, 1.82, 8.65], target: [0.01, 0.15, 0.05], zoom: 1.17, framingAspect: 0.90 },
  task: '在 16.85 °C 下压缩蒸气。活塞第一次停住时看管底，再点“继续压缩”。从第一批液滴出现到最后一点蒸气消失，压强怎样变化？反向膨胀，再观察一次。上下拖动恒温浴旋钮改变浴温，再选临界温度，比较两条等温线。',
  model: '装置采用上置隔离活塞的教学剖面。顺时针转动手轮，油路推动活塞压缩样品；外侧夹套由恒温浴循环供水。观察管的口径和液滴经过放大，便于观察相界面。密闭管内有固定物质的量的 CO₂，模拟过程足够缓慢，各状态处于平衡。压强、曲线和液相体积由范德瓦耳斯方程、麦克斯韦等面积条件与杠杆定则给出。临界尺度取 304.1282 K、7.3773 MPa，横坐标 v = Vₘ / Vc 使用模型临界摩尔体积。数据栏另列 Span–Wagner 式（3.13）给出的 CO₂ 参考饱和压强，供比较模型偏差。\n展示温度为 5 至 50 °C。在三相点温度（约 −56.6 °C）以下，从稀薄蒸气等温压缩会先遇到气固相界。CO₂ 本身无色，管内颜色深浅表示密度。画面选取少量 O–C–O 分子，放大、减速显示它们的热运动。活塞停住时，气相分子仍在运动。单相流体变得致密时，自由飞行的示踪逐渐淡出。管底液滴的形状和铺展过程为教学示意。',
  controls: [
    { key: 'route', label: '实验路线', value: 'isotherm', options: [
      { value: 'isotherm', label: '等温压缩与膨胀' }, { value: 'detour', label: '绕过临界点' }] },
    { key: 'bath', label: '恒温浴', value: 'low', options: [
      { value: 'low', label: '低于临界温度 · 16.85 °C' }, { value: 'near', label: '接近临界温度 · 30.8 °C' },
      { value: 'critical', label: '临界温度 · 30.9782 °C' }, { value: 'high', label: '高于临界温度 · 40 °C' },
      { value: 'custom', label: '自行设定温度' }] },
    { key: 'temperature', label: '自定浴温', min: 5, max: 50, step: 0.1, digits: 1, value: 20, unit: '°C' },
  ],
  mount({ THREE, scene, renderer }) {
    const cell = createAndrewsScene({ THREE, scene, renderer });
    const trace = createStrokeTrace();
    let entryPlot = new URLSearchParams(location.search).get('view');
    let panel, curve, current, route, signature, bathTemperature, controlsApi, stroke;
    let checkpoint = null, parkPiston = true;
    let position = 0, direction = 1, leg = '', playing = true;
    function isDetour() { return route === 'detour'; }
    function refreshState(dt = 0) {
      const sample = isDetour() ? detour(position) : { celsius: bathTemperature, v: volumeAt(maxV, minV, position), leg: '' };
      leg = sample.leg;
      if (sample.celsius !== curve?.celsius) curve = createIsotherm(sample.celsius);
      current = { ...stateAt(curve, sample.v), celsius: curve.celsius, tr: curve.tr, coexistence: curve.coexistence };
      cell.update(current, dt);
    }
    function seek(progress, edge = null, recordTravel = false) {
      controlsApi.setPlaying(false);
      checkpoint = edge;
      position = clamp(progress, 0, 1);
      if (!isDetour()) {
        const v = volumeAt(maxV, minV, position);
        if (recordTravel) trace.travel(curve, current.v, v);
        else trace.seek(curve, v);
      }
      controlsApi.applyValues({});
    }
    function setVolume(v) { seek(pistonPosition(v)); }
    function moveVolume(v) { seek(pistonPosition(v), null, true); }
    function start(sign) {
      if (sign > 0 && position >= 1 || sign < 0 && position <= 0) return;
      checkpoint = null;
      direction = sign;
      controlsApi.setPlaying(true);
      controlsApi.applyValues({});
    }
    function landmarks() {
      if (isDetour()) return [
        ['初始蒸气', () => seek(0)], ['升至 40 °C', () => seek(1 / 3)],
        ['高温压缩结束', () => seek(2 / 3)], ['冷却至终态', () => seek(1)],
      ];
      if (curve.coexistence) {
        const { liquid, vapor } = curve.coexistence;
        return [['饱和蒸气', () => seek(pistonPosition(vapor), 'dew')],
          ['初凝液滴', () => {
            setVolume(vapor - firstDropsFraction * (vapor - liquid));
            controlsApi.showView?.('近看管底液滴');
          }],
          ['半数凝结', () => setVolume((liquid + vapor) / 2)],
          ['饱和液体', () => seek(pistonPosition(liquid), 'bubble')]];
      }
      return curve.tr === 1 ? [['定位临界点', () => setVolume(1)]] : [
        ['稀薄端', () => setVolume(maxV)], ['致密端', () => setVolume(minV)],
      ];
    }
    return {
      connect(api) {
        controlsApi = api;
        api.controls.maxPolarAngle = Math.PI * 0.55;
        panel = createAndrewsPanel({ ...api, initialPlot: entryPlot, minV, maxV, temperatureLabel, detour, seek, setVolume, moveVolume, start,
          showTracers: visible => { cell.setTracers(visible); api.invalidate(); },
          resume: () => start(direction), finish: () => seek(direction > 0 ? 1 : 0), stop: () => seek(position) });
        const value = () => (current.v * criticalVolume).toFixed(2) + ' cm³/mol · ' + phaseNames[current.phase];
        connectPistonDrag({ ...api, THREE, piston: cell, value,
          min: minV, max: maxV, step: 0.001, hold: () => api.setPlaying(false),
          getVolume: () => isDetour() ? null : current?.v, move: moveVolume });
        connectHandwheel({ ...api, THREE, wheel: cell.wheel, radiansPerVolume: cell.wheelRadiansPerVolume,
          minV, maxV, getVolume: () => isDetour() ? null : current?.v, moveVolume, value });
        api.instrument({
          name: '恒温浴旋钮', hint: '上下拖动调浴温，保持体积不变', object: cell.bath,
          anchor: () => cell.knob.localToWorld(new THREE.Vector3(0, 0, 0.08)),
          axis: [0, 1, 0], enabled: () => !isDetour(),
          value: () => temperatureLabel(current.celsius) + ' °C',
          onStart() { api.setPlaying(false); return bathTemperature; },
          onDrag({ start, delta }) {
            const temperature = clamp(Math.round((start + delta / 5) * 10) / 10, 5, 50);
            if (temperature !== bathTemperature) api.applyValues({ bath: 'custom', temperature });
          },
        });
      },
      reset() { signature = null; checkpoint = null; position = 0; direction = 1; parkPiston = true; },
      update(values) {
        const nextTemperature = values.bath === 'custom' ? values.temperature : presets[values.bath];
        const key = [values.route, values.bath, nextTemperature].join('/');
        if (key === signature) return;
        const changedRoute = route !== values.route;
        signature = key;
        checkpoint = null;
        route = values.route;
        bathTemperature = nextTemperature;
        if (changedRoute) { position = 0; direction = 1; }
        refreshState();
        if (entryPlot === 'maxwell' && curve.coexistence) {
          const { vapor, liquid } = curve.coexistence;
          position = pistonPosition((vapor + liquid) / 2);
          refreshState();
          controlsApi.showView?.('近看气液界面');
        }
        entryPlot = null;
        stroke = isDetour() ? null : createStroke(curve.coexistence);
        trace.reset(curve, current.v);
        panel.configure({ detouring: isDetour(), custom: values.bath === 'custom', landmarks: landmarks(), changedRoute });
        if (parkPiston) {
          parkPiston = false;
          controlsApi.setPlaying(false);
        }
      },
      setPlaying(value) {
        playing = value;
        if (value) checkpoint = null;
        if (!value && current) cell.update(current,0);
        if (value && (position <= 0 && direction < 0 || position >= 1 && direction > 0)) direction *= -1;
      },
      frame(dt) {
        if (dt <= 0) { refreshState(); return; }
        if (checkpoint) return false;
        if (!playing && (position <= 0 && direction < 0 || position >= 1 && direction > 0)) direction *= -1;
        const from = current.v;
        if (isDetour()) position = clamp(position + direction * dt / 17, 0, 1);
        else {
          const next = stroke.advance(position, direction, dt);
          position = next.position;
          checkpoint = next.stop || null;
        }
        refreshState(dt);
        if (!isDetour()) trace.travel(curve, from, current.v);
        if (checkpoint || position === 0 || position === 1) controlsApi.setPlaying(false);
      },
      idleFrame(dt) { return cell.updateMolecules(current, dt); },
      dispose() { cell.dispose(); },
      read() {
        const phase = phaseNames[current.phase];
        const mol = current.liquidMoleFraction;
        const height = current.liquidVolumeFraction;
        panel.show({ curve, state: current, position, leg, phase, playing, direction, checkpoint,
          strokeTrace: isDetour() ? null : trace.sample() });
        return [
          { label: '体系压强（模型）', primary: true, value: current.pressure.toFixed(3) + ' MPa' },
          { label: '压力表读数（分度 0.005 MPa）', value: quantize(current.pressure, 0.005).toFixed(3) + ' MPa' },
          { label: '恒温浴温度', value: temperatureLabel(current.celsius) + ' °C' },
          { label: '当前状态', value: phase },
          { label: '约化体积 Vₘ / Vc', value: current.v.toFixed(4) },
          { label: '模型摩尔体积', value: (current.v * criticalVolume).toFixed(2) + ' cm³/mol' },
          { label: '体积尺读数（分度 0.01 cm³/mol）', value: quantize(current.v * criticalVolume, 0.01).toFixed(2) + ' cm³/mol' },
          { label: '液相物质的量占比', value: mol == null ? '不区分气液' : (100 * mol).toFixed(1) + '%' },
          { label: '液相体积占比', value: height == null ? '不区分气液' : (100 * height).toFixed(1) + '%' },
          { label: '模型的饱和压强', value: curve.coexistence ? curve.coexistence.pressure.toFixed(3) + ' MPa' : '无两相平台' },
          { label: 'CO₂ 参考饱和压强', value: curve.coexistence ? referenceSaturation(curve.celsius).toFixed(3) + ' MPa' : '无两相平台' },
          { label: '临界压强', value: criticalPressure + ' MPa' },
        ];
      },
    };
  },
};
