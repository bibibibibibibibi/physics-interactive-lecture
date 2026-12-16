import { createAndrewsDiagram } from './andrews-diagram.js';
import { createWorkbench } from './andrews-workbench.js';

const explanations = {
  vapor: '转动手轮压缩蒸气，对照活塞旁的体积刻度和右侧压力表。',
  dew: '到达饱和蒸气端。继续压缩，观察管底出现的第一批液滴。',
  mixture: '从正面看管后的明暗分界，液面处的折射使它发生错位。继续压缩，观察液面升高时压力表怎样变化。',
  bubble: '到达饱和液体端。反向膨胀一点，第一点蒸气就会出现。',
  liquid: '观察管内充满液体，继续减小体积会使压强迅速升高。',
  critical: '气液两端在这里合并。临界等温线有水平拐点，界面消失。',
  fluid: '此处为均匀单相流体，压强和密度随活塞位置连续变化。',
  supercritical: '温度和压强均高于临界值。密度可连续改变，管内保持单相。',
};
function node(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text) el.textContent = text;
  return el;
}
function button(label, click) {
  const el = node('button','lab-control',label);
  el.type = 'button';
  el.addEventListener('click',click);
  return el;
}
function write(el, value) { if (el.textContent !== value) el.textContent = value; }

export function createAndrewsPanel({ settings, viewport, data, initialPlot, minV, maxV, temperatureLabel, detour, seek, setVolume, moveVolume, start, resume, finish, stop, showTracers }) {
  const stylesheet = node('link');
  stylesheet.rel = 'stylesheet';
  stylesheet.href = new URL('./andrews-isotherms.css',import.meta.url).href;
  document.head.append(stylesheet);
  const stage = viewport.parentElement;
  stage.classList.add('aw-stage');

  const jumps = node('fieldset','aw-landmarks');
  const legend = node('legend','', '定位观测状态');
  const jumpList = node('div','aw-jumps');
  jumps.append(legend,jumpList);
  const markers = node('label','aw-tracer-choice');
  const markerToggle = node('input');
  markerToggle.type = 'checkbox';
  markerToggle.checked = true;
  markerToggle.addEventListener('change',() => showTracers(markerToggle.checked));
  markers.append(markerToggle,document.createTextNode('显示分子示踪'));
  jumps.append(markers);
  const hint = node('p','aw-explanation');
  settings.append(jumps,hint);

  const diagram = createAndrewsDiagram({ minV, maxV, detour, setVolume });
  data.querySelector('#readings').before(diagram.figure);
  const bathSetting = settings.querySelector('#setting-bath').closest('.lab-setting');
  const customSetting = settings.querySelector('#setting-temperature').closest('.lab-setting');
  const bench = createWorkbench(viewport, data, settings, diagram);
  const sources = node('nav','aw-sources');
  sources.setAttribute('aria-label','实验参考资料');
  for (const [text,url] of [['安德鲁斯原始论文','https://academicweb.nd.edu/~powers/ame.20231/andrews1869.pdf'],
    ['CO₂ 临界参数文献','https://doi.org/10.1063/1.555991'],
    ['伯克利 CO₂ 临界点演示装置','https://berkeleyphysicsdemos.net/node/320']]) {
    const a = node('a','',text);
    a.href = url; a.target = '_blank'; a.rel = 'noopener';
    sources.append(a);
  }
  data.querySelector('#model-section').append(sources);

  const readout = node('div','aw-scene-status');
  const phaseLabel = node('strong'), bathLabel = node('span'), fractionLabel = node('span','aw-liquid-share');
  readout.append(phaseLabel,bathLabel,fractionLabel);
  const gesture = node('span','aw-gesture');
  viewport.append(readout,gesture);
  const console = node('section','aw-console');
  console.setAttribute('aria-label','压缩管操作');
  const line = node('div','aw-console-heading');
  const runLabel = node('span'), volumeLabel = node('span'), pressureLabel = node('strong');
  runLabel.setAttribute('role','status');
  line.append(runLabel,volumeLabel,pressureLabel);
  const transport = node('div','aw-travel');
  const forward = button('压缩',()=>start(1)), reverse = button('膨胀',()=>start(-1));
  const range = node('input');
  range.type = 'range';
  let detouring = false;
  let draggingRange = false;
  range.addEventListener('pointerdown', () => { draggingRange = false; });
  range.addEventListener('input', () => {
    if (detouring) seek(range.valueAsNumber/1000);
    else if (draggingRange) moveVolume(range.valueAsNumber);
    else setVolume(range.valueAsNumber);
    draggingRange = true;
  });
  range.addEventListener('keydown', () => { draggingRange = true; });
  range.addEventListener('change', () => { draggingRange = false; });
  transport.append(forward,range,reverse);
  const choices = node('div','aw-checkpoint');
  choices.hidden = true;
  choices.setAttribute('role','group');
  choices.setAttribute('aria-label','平台端点操作');
  const resumeButton = button('继续压缩',resume);
  const finishButton = button('直接压缩到底',finish);
  const stopButton = button('停止',stop);
  stopButton.title = '将活塞停在当前体积';
  choices.append(resumeButton,finishButton,stopButton);
  console.append(line,transport,choices);
  stage.querySelector('.lab-stage-controls').before(console);
  let customNotice = '';
  function configure({ detouring: route, custom, landmarks, changedRoute }) {
    detouring = route;
    bathSetting.hidden = route;
    customSetting.hidden = route || !custom;
    jumpList.replaceChildren(...landmarks.map(([label,click])=>button(label,click)));
    jumpList.querySelectorAll('button').forEach(b => {
      if (b.textContent === '半数凝结') b.title = '液相占总物质的量的 50%';
    });
    range.min = route ? 0 : minV;
    range.max = route ? 1000 : maxV;
    range.step = route ? 1 : 0.001;
    range.setAttribute('aria-label',route ? '绕行进度' : '约化摩尔体积');
    forward.textContent = route ? '正向' : '压缩';
    reverse.textContent = route ? '反向' : '膨胀';
    gesture.hidden = route;
    gesture.textContent = '转动手轮或拖动活塞';
    if (changedRoute) diagram.setRoute(route);
    if (initialPlot) {
      if (['pv','family','maxwell','pt'].includes(initialPlot)) {
        diagram.selectPlot(initialPlot, { startTrial: initialPlot === 'maxwell', observeOnly: initialPlot === 'pv' });
        bench.open();
      }
      initialPlot = null;
    }
    customNotice = route ? '沿三段路线观察界面是否出现。' : '';
  }
  function show({ curve, state, position, leg, phase, playing, direction, checkpoint, strokeTrace }) {
    bench.show(temperatureLabel(state.celsius), detouring);
    write(phaseLabel,phase);
    write(bathLabel,temperatureLabel(state.celsius)+' °C');
    fractionLabel.hidden = state.phase !== 'mixture';
    if (!fractionLabel.hidden) write(fractionLabel,'液相占体积 '+(state.liquidVolumeFraction*100).toFixed(1)+'%');
    write(volumeLabel,'Vₘ / Vc  '+state.v.toFixed(3));
    write(pressureLabel,state.pressure.toFixed(3)+' MPa');
    const still = playing ? '' : ' · 已停';
    const directionLabel = direction > 0 ? '等温压缩' : '等温膨胀';
    const reverseLeg = { '定容升温':'定容冷却', '高温等温压缩':'高温等温膨胀', '定容冷却':'定容升温' };
    const edge = checkpoint === 'dew' ? '饱和蒸气端' : '饱和液体端';
    const atStart = !detouring && !playing && position === 0 && !strokeTrace?.segments.length;
    write(runLabel,checkpoint ? edge + ' · 已停' : atStart ? '准备压缩' :
      (detouring ? (direction > 0 ? leg : reverseLeg[leg]) : directionLabel) + still);
    const action = direction > 0 ? '压缩' : '膨胀';
    write(resumeButton,'继续'+action);
    write(finishButton,'直接'+action+'到底');
    const active = document.activeElement;
    const focusOnChoices = checkpoint && transport.contains(active);
    const focusOnTravel = !checkpoint && choices.contains(active);
    choices.hidden = !checkpoint;
    transport.hidden = Boolean(checkpoint);
    stage.classList.toggle('aw-awaiting-choice',Boolean(checkpoint));
    if (focusOnChoices) resumeButton.focus({ preventScroll: true });
    if (focusOnTravel) (direction > 0 ? forward : reverse).focus({ preventScroll: true });
    const next = checkpoint === 'dew'
      ? (direction > 0 ? '继续压缩，观察管底第一批液滴' : '液滴已蒸发，管内充满蒸气')
      : (direction > 0 ? '最后一点蒸气已凝结，管内充满液体' : '继续膨胀，观察蒸气出现');
    write(gesture,checkpoint ? next : atStart ? '顺时针转动手轮，或点击压缩' : '转动手轮或拖动活塞');
    range.value = detouring ? Math.round(position*1000) : state.v;
    range.setAttribute('aria-valuetext',detouring ? Math.round(position*100)+'%' : state.v.toFixed(3)+' 倍临界体积');
    forward.setAttribute('aria-pressed',String(playing && direction > 0));
    reverse.setAttribute('aria-pressed',String(playing && direction < 0));
    forward.disabled = position >= 1;
    reverse.disabled = position <= 0;
    const firstDrops = state.phase === 'mixture' && state.liquidMoleFraction <= 0.035;
    write(hint,customNotice + (firstDrops ? '观察管底的小液滴。继续压缩，液滴会长大、连成液层；此时压强仍在平台上。' : explanations[state.phase]));
    diagram.show(curve,state,detouring,strokeTrace);
  }
  return { configure,show };
}
