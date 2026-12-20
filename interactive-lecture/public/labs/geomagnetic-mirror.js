import { atmosphericLatitude, buildMirrorOrbit, particleQuantities, PARTICLES } from './geomagnetic-mirror-physics.js';
import { buildMirrorPopulation } from './geomagnetic-mirror-population.js';
import { createMirrorScene } from './geomagnetic-mirror-scene.js';
import { createMirrorSwarm } from './geomagnetic-mirror-swarm.js';

const TO_DEGREES = 180 / Math.PI;
const PLAYBACK_RATE = 1.35;
const GYRO_STEPS = 160;
const TAU = 2 * Math.PI;
const SWARM_WINDOW = 16;
const OVERLAP_TIME = 4.8;

const START = { shell: 3.2, pitch: 45, direction: 'north' };
const ON_OFF = [{ value: 'on', label: '显示' }, { value: 'off', label: '隐藏' }];
const MODES = [{ value: 'population', label: '多粒子来流' }, { value: 'single', label: '单粒子测量' }];
const SWARM_LEGEND = [
  { color: '#ffda89', label: '赤道参考速度方向' },
  { color: '#a9d8ff', label: '外部来流' },
  { color: '#65edcc', label: '进入磁镜区' },
  { color: '#ffb47d', label: '向大气沉降' },
  { color: '#779dbd', label: '参考磁力线' },
];
const SINGLE_LEGEND = [
  { color: '#ffda89', label: '赤道初速度方向' },
  { color: '#779dbd', label: '背景磁力线' },
  { color: '#57dbc6', label: '所选磁力线' },
  { color: '#ffd684', label: '粒子' },
  { color: '#ffba79', label: '镜点' },
  { color: '#a6c5ef', label: '大气截止点' },
];
const SINGLE_TASK = '拖动金色箭头改变发射俯仰角。先点「捕获示例」，再用「北镜点」暂停观察。比较镜点和磁赤道的沿场速度。随后点「沉降示例」，观察粒子何时到达大气。';
const SWARM_TASK = '拖动金色箭头设置代表性俯仰角，拖动绿色磁力线选择磁壳。点「重放来流」，跟着粒子从远区进入磁镜区。用「来流与俘获」定格，找出仍在接近、已折返和正在沉降的粒子。';
const SINGLE_MODEL = '采用理想偶极磁场与导引中心近似，画面中地理轴与理想磁轴对齐。B₀ 为所选磁力线在磁赤道的场强。总速率和第一绝热不变量保持不变，所以沿场速度在强场区减小。大气边界取距地心 1.02 个地球半径。回旋和时间尺度为演示而调整。';
const SWARM_MODEL = '来流段示意外部粒子经磁层输运注入内磁层。进入磁镜区后，每个粒子按理想偶极场计算轨道。已俘获数只计发生过至少一次反射的粒子。本批比例由示例初始条件决定。地理轴与理想磁轴在画面中对齐。';

function populationStatus(counts) {
  if (counts.waiting || counts.incoming) return '来流与注入';
  if (counts.joining || counts.precipitating) return '粒子分流';
  return counts.trapped ? '俘获粒子仍在往返' : '本批粒子已沉降';
}

function latitudeLabel(latitude) {
  const degrees = Math.abs(latitude * TO_DEGREES);
  if (degrees < 0.05) return '0.0°（磁赤道）';
  return (latitude > 0 ? '北纬 ' : '南纬 ') + degrees.toFixed(1) + '°';
}

function buildGyroPhase(orbit) {
  const step = orbit.duration / GYRO_STEPS;
  const table = new Float64Array(GYRO_STEPS + 1);
  const rate = time => Math.min(16, 4.8 * orbit.sample(time).fieldRatio);
  let previous = rate(0);
  for (let i = 1; i <= GYRO_STEPS; i++) {
    const next = rate(step * i);
    table[i] = table[i - 1] + (previous + next) * step / 2;
    previous = next;
  }
  return time => {
    const cycle = orbit.trapped ? Math.floor(time / orbit.duration) : 0;
    const index = Math.max(0, Math.min(GYRO_STEPS, (time - cycle * orbit.duration) / step));
    const low = Math.min(GYRO_STEPS - 1, Math.floor(index));
    return (table[GYRO_STEPS] * cycle + table[low] + (table[low + 1] - table[low]) * (index - low)) % TAU;
  };
}

function trajectoryStatus(orbit, sample) {
  if (sample.finished) return '已到大气边界';
  if (!orbit.trapped) return '损失锥内';
  if (Math.abs(sample.parallel) < 1e-6) return sample.latitude > 0 ? '到达北镜点' : '到达南镜点';
  return '往返捕获';
}

export default {
  id: 'geomagnetic-mirror',
  task: SWARM_TASK,
  model: SWARM_MODEL,
  legend: SWARM_LEGEND,
  camera: {
    position: [5.4, 3.0, 11.7], target: [0.45, 0.05, 0], framingAspect: 1.23, minDistance: 5, maxDistance: 35,
    zoom: ({ shell, mode }) => mode === 'population'
      ? 1.45 * 6 / Math.max(6, shell + 2.65)
      : Math.min(2.15, 1.86 * START.shell / shell),
  },
  controls: [
    { key: 'mode', label: '观察方式', value: 'population', options: MODES, hidden: true },
    { key: 'count', label: '本批粒子数', value: '36', options: ['18', '36', '60'].map(value => ({ value, label: value + ' 个' })) },
    { key: 'pitch', label: '赤道俯仰角 α', value: START.pitch, min: 1, max: 89, step: 0.5, unit: '°' },
    { key: 'shell', label: '磁赤道交点半径', value: START.shell, min: 2.2, max: 5.2, step: 0.1, digits: 1, unit: 'Rₑ' },
    { key: 'particle', label: '粒子种类', value: 'electron', options: [{ value: 'electron', label: '电子' }, { value: 'proton', label: '质子' }] },
    { key: 'energy', label: '粒子动能', value: 20, min: 1, max: 100, step: 1, unit: 'keV' },
    { key: 'direction', label: '初始方向', value: START.direction, options: [{ value: 'north', label: '向磁北半球' }, { value: 'south', label: '向磁南半球' }] },
    { key: 'field', label: '背景磁力线', value: 'on', options: ON_OFF },
    { key: 'gyro', label: '回旋运动（放大）', value: 'on', options: ON_OFF },
    { key: 'trail', label: '粒子轨迹', value: 'on', options: ON_OFF },
  ],

  mount({ THREE, scene }) {
    const diagram = new THREE.Group();
    scene.add(diagram);
    const view = createMirrorScene({ THREE, scene: diagram });
    const swarm = createMirrorSwarm({ THREE, scene: diagram });
    let orbit;
    let current;
    let population;
    let populationFrame;
    let simulationKey;
    let gyroPhase;
    let populationMode = true;
    let time = 0;
    let trailVersion = 0;
    let ui;

    function read(values) {
      const physical = particleQuantities(values);
      if (populationMode) {
        const { counts } = populationFrame;
        return [
          { label: '轨道状态', value: populationStatus(counts) },
          { label: '等待入射', value: String(counts.waiting) },
          { label: '外部来流', value: String(counts.incoming) },
          { label: '待首次反射', value: String(counts.joining) },
          { label: '已俘获', value: String(counts.trapped) },
          { label: '正在沉降', value: String(counts.precipitating) },
          { label: '已到大气边界', value: String(counts.lost) },
        ];
      }
      const parallel = Math.abs(current.parallel) < 1e-6 ? 0 : current.parallel;
      return [
        { label: '轨道状态', value: trajectoryStatus(orbit, current) },
        { label: '当前磁纬', value: latitudeLabel(current.latitude) },
        { label: '磁场强度 B/B₀', value: current.fieldRatio.toFixed(2) + ' 倍' },
        { label: '粒子与动能', value: PARTICLES[values.particle].label + ' · ' + values.energy + ' keV' },
        { label: '赤道磁场 B₀', value: (physical.equatorialField * 1e9).toFixed(1) + ' nT' },
        { label: '粒子速率', value: (physical.speed / 299792458).toFixed(3) + ' c' },
        { label: '第一绝热不变量 μ', value: physical.magneticMoment.toExponential(3) + ' J/T' },
        { label: '当前局地俯仰角', value: (Math.atan2(current.perpendicular, Math.abs(current.parallel)) * TO_DEGREES).toFixed(1) + '°' },
        { label: '完整弹跳周期（换算）', value: orbit.trapped ? (orbit.duration * physical.secondsPerOrbitUnit).toFixed(2) + ' s' : '不形成弹跳' },
        { label: '沿场速度 v∥/v', value: parallel.toFixed(3) },
        { label: '垂直速度 v⊥/v', value: current.perpendicular.toFixed(3) },
        { label: '镜点磁纬', value: orbit.trapped ? '±' + (orbit.mirrorLatitude * TO_DEGREES).toFixed(1) + '°' : '大气边界前无镜点' },
        { label: '镜点场强 Bₘ/B₀', value: orbit.trapped ? orbit.mirrorFieldRatio.toFixed(2) + ' 倍' : '—' },
        { label: '损失锥半角', value: (orbit.lossAngle * TO_DEGREES).toFixed(1) + '°' },
        { label: '反射次数', value: String(current.bounces) },
      ];
    }

    function renderMode() {
      if (!ui || ui.mode === populationMode) return;
      ui.mode = populationMode;
      ui.groupMode.setAttribute('aria-pressed', String(populationMode));
      ui.singleMode.setAttribute('aria-pressed', String(!populationMode));
      ui.groupTools.hidden = !populationMode;
      ui.singleTools.hidden = populationMode;
      ui.overlap.hidden = !populationMode;
      ui.energyBox.hidden = populationMode;
      ui.countField.hidden = !populationMode;
      ui.directionField.hidden = populationMode;
      ui.pitchLabel.textContent = populationMode ? '代表性赤道俯仰角 α' : '赤道俯仰角 α';
      ui.task.textContent = populationMode ? SWARM_TASK : SINGLE_TASK;
      ui.model.textContent = populationMode ? SWARM_MODEL : SINGLE_MODEL;
      const items = (populationMode ? SWARM_LEGEND : SINGLE_LEGEND).map(({ color, label }) => {
        const item = document.createElement('li');
        const key = document.createElement('span');
        key.className = 'experiment-key';
        key.style.backgroundColor = color;
        key.setAttribute('aria-hidden', 'true');
        item.append(key, label);
        return item;
      });
      ui.legend.replaceChildren(...items);
    }

    function sample() {
      if (populationMode) populationFrame = population.sample(time);
      else current = orbit.sample(time);
    }

    function display(values, dt) {
      const reference = !populationMode;
      diagram.position.x = populationMode ? -1 : 0;
      view.update({
        shell: values.shell, pitch: values.pitch, launchDirection: values.direction === 'north' ? 1 : -1,
        latitude: reference ? current.latitude : 0,
        fieldRatio: reference ? current.fieldRatio : 1,
        perpendicular: reference ? current.perpendicular : 0,
        mirrorLatitude: reference ? orbit.mirrorLatitude : null,
        boundaryLatitude: atmosphericLatitude(values.shell), trapped: reference && orbit.trapped,
        phase: reference ? gyroPhase(time) : 0,
        bounces: reference ? current.bounces : 0,
        finished: reference && current.finished, dt, showReference: reference,
        fieldVisible: values.field === 'on', gyroVisible: values.gyro === 'on', trailVisible: values.trail === 'on', trailVersion,
      });
      swarm.update({
        visible: populationMode, particles: populationMode ? populationFrame.particles : [],
        showTrails: values.trail === 'on', showGyro: values.gyro === 'on',
        outerRadius: population?.outerRadius, shell: values.shell, time,
      });
      if (!ui) return;
      renderMode();

      if (populationMode) {
        const { incoming, trapped, precipitating, lost } = populationFrame.counts;
        const summary = `来流 ${incoming} · 俘获 ${trapped} · 沉降 ${precipitating + lost}`;
        if (ui.status.textContent !== summary) ui.status.textContent = summary;
        ui.timeline.value = String(Math.round(1000 * Math.min(1, time / SWARM_WINDOW)));
        ui.timeline.setAttribute('aria-valuetext', '演示 ' + Math.min(time, SWARM_WINDOW).toFixed(1) + ' 秒');
        if (ui.timelineLabel.textContent !== '来流回放') ui.timelineLabel.textContent = '来流回放';
        ui.north.hidden = ui.south.hidden = ui.atmosphere.hidden = true;
        return;
      }

      const state = trajectoryStatus(orbit, current);
      if (ui.status.textContent !== state) ui.status.textContent = state;
      const within = orbit.trapped && time > orbit.duration ? time % orbit.duration : time;
      ui.timeline.value = String(Math.round(1000 * within / orbit.duration));
      ui.timeline.setAttribute('aria-valuetext', latitudeLabel(current.latitude));
      ui.timelineLabel.textContent = orbit.trapped ? '往返进度' : '沉降进度';
      ui.north.hidden = ui.south.hidden = !orbit.trapped;
      ui.atmosphere.hidden = orbit.trapped;
      ui.parallel.style.width = (100 * current.parallel ** 2).toFixed(2) + '%';
      ui.perpendicular.style.width = (100 * current.perpendicular ** 2).toFixed(2) + '%';
      const both = '沿场 ' + Math.round(100 * current.parallel ** 2) + '% · 回旋 ' + Math.round(100 * current.perpendicular ** 2) + '%';
      if (ui.energy.textContent !== both) ui.energy.textContent = both;
    }

    function restart() {
      time = 0;
      trailVersion++;
    }

    return {
      connect({ viewport, data, settings, getValues, applyValues, instrument }) {
        const styles = document.createElement('link');
        styles.rel = 'stylesheet';
        styles.href = './geomagnetic-mirror.css';
        document.head.append(styles);

        const toolbar = document.createElement('div');
        toolbar.className = 'mirror-toolbar';
        toolbar.innerHTML = `
          <div class="mirror-mode-switch" role="group" aria-label="观察方式">
            <button type="button" class="lab-control" id="mirror-mode-population">多粒子来流</button>
            <button type="button" class="lab-control" id="mirror-mode-single">单粒子测量</button>
          </div>
          <div class="mirror-actions" id="mirror-group-tools">
            <button type="button" class="lab-control" id="mirror-replay">重放来流</button>
          </div>
          <div class="mirror-actions" id="mirror-single-tools" hidden>
            <button type="button" class="lab-control" id="mirror-trapped">捕获示例</button>
            <button type="button" class="lab-control" id="mirror-loss">沉降示例</button>
            <button type="button" class="lab-control" id="mirror-relaunch">重新发射</button>
          </div>
          <span id="mirror-status" class="mirror-status"></span>`;
        viewport.before(toolbar);

        const seeking = document.createElement('div');
        seeking.className = 'mirror-seeking';
        seeking.innerHTML = `
          <label id="mirror-timeline-label" for="mirror-timeline">来流回放</label>
          <input id="mirror-timeline" class="lab-range" type="range" min="0" max="1000" step="1" value="0">
          <div class="mirror-jumps">
            <button type="button" class="lab-control" id="mirror-overlap">来流与俘获</button>
            <button type="button" class="lab-control" id="mirror-north" hidden>北镜点</button>
            <button type="button" class="lab-control" id="mirror-south" hidden>南镜点</button>
            <button type="button" class="lab-control" id="mirror-atmosphere" hidden>大气边界</button>
          </div>`;
        viewport.after(seeking);

        const energy = document.createElement('section');
        energy.className = 'mirror-energy';
        energy.innerHTML = `
          <h3>动能分配</h3>
          <div class="mirror-energy-bars" aria-hidden="true"><span></span><span></span></div>
          <p class="mirror-energy-reading"></p>
          <p class="mirror-sign-note">沿场速度以磁纬增大的方向为正。</p>`;
        data.querySelector('#readings').after(energy);
        ui = {
          groupMode: toolbar.querySelector('#mirror-mode-population'), singleMode: toolbar.querySelector('#mirror-mode-single'),
          groupTools: toolbar.querySelector('#mirror-group-tools'), singleTools: toolbar.querySelector('#mirror-single-tools'),
          status: toolbar.querySelector('#mirror-status'), timeline: seeking.querySelector('#mirror-timeline'),
          overlap: seeking.querySelector('#mirror-overlap'), legend: document.getElementById('experiment-legend'),
          timelineLabel: seeking.querySelector('#mirror-timeline-label'), north: seeking.querySelector('#mirror-north'),
          south: seeking.querySelector('#mirror-south'), atmosphere: seeking.querySelector('#mirror-atmosphere'),
          countField: settings.querySelector('#setting-count').closest('.lab-setting'),
          directionField: settings.querySelector('#setting-direction').closest('.lab-setting'),
          pitchLabel: settings.querySelector('label[for="setting-pitch"]'),
          task: document.getElementById('experiment-task'), model: document.getElementById('model-note'), energyBox: energy,
          parallel: energy.querySelector('.mirror-energy-bars span:first-child'),
          perpendicular: energy.querySelector('.mirror-energy-bars span:last-child'), energy: energy.querySelector('.mirror-energy-reading'),
        };

        const playback = document.getElementById('toggle-motion');
        function pause(shouldPause) {
          if ((playback.getAttribute('aria-pressed') === 'true') !== shouldPause) playback.click();
        }
        function launch(changes = {}) {
          restart();
          applyValues(changes);
          pause(false);
        }
        function seek(seconds) {
          pause(true);
          time = seconds;
          trailVersion++;
          applyValues({});
        }
        instrument({
          name: '赤道俯仰角', hint: '向右拖动金色箭头增大俯仰角，向左减小',
          object: view.v0, anchor: () => view.head.getWorldPosition(new THREE.Vector3()),
          key: 'pitch', pixels: 180,
        });
        instrument({
          name: '磁壳半径', hint: '沿磁赤道拖动，改变入射磁力线',
          object: [view.pivot, view.activeField], anchor: () => view.pivot.getWorldPosition(new THREE.Vector3()),
          key: 'shell', axis: [1,0,0], pixels: 190,
        });
        for (const [point,name,button] of [[view.northMirror,'北镜点',ui.north], [view.southMirror,'南镜点',ui.south]]) {
          instrument({
            name, hint: '点击定格，检查沿场速度是否为零', object: point.group,
            anchor: () => point.dot.getWorldPosition(new THREE.Vector3()),
            enabled: () => !populationMode && orbit?.trapped && point.label.visible,
            onClick: () => button.click(),
          });
        }
        toolbar.querySelector('#mirror-trapped').addEventListener('click', () => launch(START));
        toolbar.querySelector('#mirror-loss').addEventListener('click', () => launch({ ...START, pitch: 5 }));
        toolbar.querySelector('#mirror-relaunch').addEventListener('click', () => launch());
        toolbar.querySelector('#mirror-replay').addEventListener('click', () => launch());
        ui.groupMode.addEventListener('click', () => { if (!populationMode) launch({ mode: 'population' }); });
        ui.singleMode.addEventListener('click', () => { if (populationMode) launch({ mode: 'single' }); });
        ui.timeline.addEventListener('input', () => seek(ui.timeline.valueAsNumber * (populationMode ? SWARM_WINDOW : orbit.duration) / 1000));
        ui.overlap.addEventListener('click', () => seek(OVERLAP_TIME));
        ui.north.addEventListener('click', () => seek(orbit.duration * (getValues().direction === 'north' ? 0.25 : 0.75)));
        ui.south.addEventListener('click', () => seek(orbit.duration * (getValues().direction === 'south' ? 0.25 : 0.75)));
        ui.atmosphere.addEventListener('click', () => seek(orbit.duration));
        playback.addEventListener('click', () => {
          if (!populationMode && current.finished && playback.getAttribute('aria-pressed') === 'true') {
            restart();
            applyValues({});
          }
        }, true);
      },
      reset: restart,
      update(values) {
        populationMode = values.mode === 'population';
        const key = [values.mode, values.shell, values.pitch, populationMode ? values.count : values.direction].join(':');
        if (key !== simulationKey) {
          simulationKey = key;
          if (populationMode) {
            population = buildMirrorPopulation({ shell: values.shell, pitch: values.pitch, count: Number(values.count) });
          } else {
            orbit = buildMirrorOrbit({ shell: values.shell, pitch: values.pitch, direction: values.direction === 'north' ? 1 : -1 });
            gyroPhase = buildGyroPhase(orbit);
          }
          restart();
        }
        sample();
        return read(values);
      },
      frame(dt, _elapsed, values) {
        if (dt && (populationMode || !current.finished)) {
          time += dt * (populationMode ? 1 : PLAYBACK_RATE);
          if (!populationMode && !orbit.trapped) time = Math.min(orbit.duration, time);
          sample();
        }
        display(values, dt);
      },
      read,
    };
  },
};
