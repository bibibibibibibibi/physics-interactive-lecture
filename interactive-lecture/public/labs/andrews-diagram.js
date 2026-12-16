import { maxwellPressureRange, maxwellConstruction } from './andrews-maxwell.js';
import { createIsotherm, rawPressure, criticalTemperature, criticalPressure } from './andrews-physics.js';

const ns = 'http://www.w3.org/2000/svg';
const left = 46, right = 288, top = 23, bottom = 161;
const labTemps = [16.85, criticalTemperature, 40];
const palette = ['#6884a6', '#955c7b', '#938547'];
const patterns = ['2 3','6 3','9 3 2 3'];
const actualStyle = {stroke:'#145451','stroke-width':3};
const predictionStyle = {stroke:'#537978','stroke-width':1.8,'stroke-dasharray':'4 3'};
const seq = (n, get) => Array.from({ length: n + 1 }, (_, i) => get(i / n));
function element(tag, attrs, text) {
  const el = document.createElementNS(ns, tag);
  for (const [name, value] of Object.entries(attrs)) el.setAttribute(name, value);
  if (text !== undefined) el.textContent = text;
  return el;
}
function linspace(a, b, count) { return seq(count, t => a + (b - a) * t); }
function equilibrium(curve, v) {
  const sat = curve.coexistence;
  return sat && v >= sat.liquid && v <= sat.vapor ? sat.pressure : rawPressure(curve, v);
}

function createTrialControls(onTrial) {
  const controls = document.createElement('div');
  controls.className = 'aw-maxwell';
  controls.hidden = true;
  const label = document.createElement('label');
  label.textContent = '试探线压强';
  const input = document.createElement('input');
  input.type = 'range'; input.min = '0'; input.max = '2000'; input.step = '1';
  input.setAttribute('aria-label','麦克斯韦试探线压强');
  const reading = document.createElement('output');
  const reset = document.createElement('button');
  reset.type = 'button'; reset.textContent = '回到等面积解'; reset.className = 'lab-control';
  label.append(reading,input);
  controls.append(label,reset);
  input.addEventListener('input', () => onTrial(input.valueAsNumber / Number(input.max)));
  input.addEventListener('keydown', event => event.stopPropagation());
  reset.addEventListener('click', () => onTrial(null));
  return { controls, set(range, pressure) {
    controls.hidden = !range;
    if (!range) return;
    input.value = String((pressure - range.low) / (range.high - range.low) * Number(input.max));
    const digits = Math.min(10, Math.max(3, Math.ceil(-Math.log10((range.high - range.low) / 1000))));
    reading.textContent = pressure.toFixed(digits) + ' MPa';
    input.setAttribute('aria-valuetext',reading.textContent);
  }};
}

export function createAndrewsDiagram({ minV, maxV, detour, setVolume }) {
  const figure = document.createElement('figure');
  figure.className = 'aw-diagram';
  const link = document.createElement('link');
  link.rel = 'stylesheet'; link.href = new URL('./andrews-maxwell.css', import.meta.url).href;
  document.head.append(link);
  const caption = document.createElement('figcaption');
  const select = document.createElement('select');
  select.className = 'experiment-select lab-control';
  select.setAttribute('aria-label', '选择图表');
  for (const [value, label] of [['pv','压强–体积图'],['family','多温度等温线'],['maxwell','麦克斯韦等面积构造'],['pt','压强–温度相图']]) {
    select.add(new Option(label, value));
  }
  caption.append(select);
  const svg = element('svg', { viewBox: '0 0 302 195', role: 'img' });
  const clip = element('clipPath', { id: 'aw-plot-window' });
  clip.append(element('rect', { x:left, y:top, width:right-left, height:bottom-top }));
  const defs = element('defs', {});
  defs.append(clip);
  const axes = element('g', { class:'aw-axes' });
  const ink = element('g', { class:'aw-model-curves','clip-path':'url(#aw-plot-window)' });
  const travelInk = element('g', { class:'aw-measured-trace', 'clip-path':'url(#aw-plot-window)', 'pointer-events':'none' });
  const cursor = element('circle', { r:4.6, class:'aw-cursor' });
  const outside = element('text', { x:right, y:12, 'text-anchor':'end', class:'aw-offscale' },'当前状态在放大区外');
  svg.append(defs, axes, ink, travelInk, cursor, outside);
  const note = document.createElement('p');
  let trialFraction = null, trialTemperature, range, trialPressure, trialBounds, beginTrial = false;
  const trial = createTrialControls(fraction => {
    trialFraction = fraction;
    if (last) show(...last);
  });
  const keyList = document.createElement('ul');
  keyList.className = 'aw-plot-key';
  keyList.setAttribute('aria-label','曲线图例');
  const predictionToggle = document.createElement('input');
  predictionToggle.type = 'checkbox'; predictionToggle.checked = true;
  predictionToggle.setAttribute('aria-label','显示模型预测');
  predictionToggle.addEventListener('change', () => { if (last) show(...last); });
  figure.append(caption, svg, keyList, trial.controls, note);
  const reference = labTemps.map(createIsotherm);
  const saturationLine = seq(44, f => {
    if (f === 1) return [criticalTemperature, criticalPressure];
    const c = createIsotherm(5 + (criticalTemperature - 5) * f);
    return [c.celsius, c.coexistence.pressure];
  });
  const bypass = seq(120, f => {
    const { celsius, v } = detour(f);
    const p = rawPressure({ tr: (celsius + 273.15) / (criticalTemperature + 273.15) }, v);
    return { celsius, v, p };
  });
  let cacheKey, last, limits, travelRevision, legendKey;
  const X = a => left + (a - limits.x0) / (limits.x1 - limits.x0) * (right - left);
  const Y = p => bottom - (p - limits.p0) / (limits.p1 - limits.p0) * (bottom - top);
  function path(points, style, closed = false, parent = ink) {
    const d = points.map(([x,p], i) => (i ? 'L' : 'M') + X(x).toFixed(2) + ',' + Y(p).toFixed(2)).join('') + (closed ? 'Z' : '');
    parent.append(element('path', { d, fill:'none', ...style }));
  }
  function dot(x, p, color, radius = 3) {
    ink.append(element('circle', { cx:X(x), cy:Y(p), r:radius, fill:'white', stroke:color, 'stroke-width':1.5 }));
  }
  function drawAxes(xs, ps, xLab) {
    axes.replaceChildren();
    for (const x of xs) {
      const px = X(x);
      axes.append(element('path', { d:`M${px} ${top}V${bottom}` }),
        element('text', { x:px, y:bottom+14, 'text-anchor':'middle' }, Number(x.toFixed(3)).toString()));
    }
    const digits = Math.max(0, Math.ceil(-Math.log10((limits.p1 - limits.p0) / 4)) + 1);
    for (const p of ps) {
      const py = Y(p);
      axes.append(element('path', { d:`M${left} ${py}H${right}` }),
        element('text', { x:left-4, y:py+3, 'text-anchor':'end' }, Number(p.toFixed(digits)).toString()));
    }
    axes.append(element('path', { d:`M${left} ${top}V${bottom}H${right}`, class:'aw-axis' }),
      element('text', { x:5, y:12 }, 'p / MPa'), element('text', { x:right, y:190, 'text-anchor':'end' }, xLab));
  }
  function pv(c, style, a, b) {
    const sat = c.coexistence;
    const xs = linspace(a,b,178);
    if (sat) xs.push(...[sat.liquid,sat.vapor].filter(v => v > a && v < b));
    xs.sort((x,y) => x-y);
    path(xs.map(x => [x,equilibrium(c,x)]), style);
  }
  function legend(plot, curve, measured) {
    const nextKey = [plot,curve.celsius,measured].join('/');
    if (legendKey === nextKey) return;
    legendKey = nextKey;
    keyList.replaceChildren();
    keyList.hidden = !(plot === 'family' || plot === 'pv' && measured);
    if (keyList.hidden) return;
    function item(label, style, toggle) {
      const row = document.createElement('li');
      const sample = element('svg', {viewBox:'0 0 24 10','aria-hidden':'true'});
      sample.append(element('path', {d:'M1 5 H23',...style}));
      if (toggle) {
        const control = document.createElement('label');
        control.append(toggle,sample,document.createTextNode(label));
        row.append(control);
      } else row.append(sample, document.createTextNode(label));
      keyList.append(row);
    }
    const currentLabel = plot === 'family' ? Number(curve.celsius.toFixed(2))+' °C 预测' : '模型预测';
    if (measured) item('已走行程',actualStyle);
    item(currentLabel, measured ? predictionStyle : {stroke:'#176d70','stroke-width':2.65},
      plot === 'pv' && measured ? predictionToggle : null);
    if (plot === 'family') reference.forEach((c,i) => {
      if (c.celsius !== curve.celsius) item(['16.85 °C','临界温度','40 °C'][i],{
        stroke:palette[i],'stroke-width':1.7,'stroke-dasharray':patterns[i],
      });
    });
  }
  function trace(plot, curve, isDetour, measured) {
    const sat = curve.coexistence;
    ink.replaceChildren();
    const active = { stroke:'#176d70','stroke-width':2.65 };
    if (plot === 'pt') {
      drawAxes([5,15,25,35,45], linspace(0,limits.p1,4), '浴温 / °C');
      path(saturationLine, active);
      dot(criticalTemperature, criticalPressure, '#9c5675', 3.8);
      if (isDetour) {
        // At the cold temperature the direct compression crosses the binodal; both routes join the same states.
        path([[bypass[0].celsius,bypass[0].p],[bypass[0].celsius,bypass.at(-1).p]], {stroke:'#758496','stroke-width':1.8,'stroke-dasharray':'2 3'});
        path(bypass.map(s => [s.celsius,s.p]), {stroke:'#996634','stroke-width':1.8,'stroke-dasharray':'5 2'});
      } else path([[curve.celsius,0],[curve.celsius,limits.p1]], {stroke:'#899b9f','stroke-dasharray':'4 3'});
      return isDetour ? '两条路线具有相同始末态。灰线直接等温压缩，穿过绿色共存线。棕线从临界点上方绕行，全程保持单相。' : '绿线为气液共存线，空心圆为临界点。等温压缩在此图中沿竖线进行。';
    }
    const zoom = plot === 'maxwell' && range;
    drawAxes(zoom ? [sat.liquid, (sat.liquid+sat.vapor)/2, sat.vapor] : [0.5,1,2,3,3.8],
      linspace(limits.p0,limits.p1,4), 'Vₘ / Vc');
    if (zoom) {
      const {left: v1, middle, right: v3, below, above} = maxwellConstruction(curve,trialPressure);
      for (const [a,b,fill] of [[v1,middle,'#efc696'],[middle,v3,'#a9d8d3']]) {
        path([[a,trialPressure],...linspace(a,b,80).map(v=>[v,rawPressure(curve,v)]),[b,trialPressure]],{fill},true);
      }
      const {liquid, vapor} = sat;
      const spin = curve.spinodals;
      for (const [a,b,stroke,dash] of [
        [limits.x0,liquid,'#276764','none'], [liquid,spin.liquid,'#855537','5 2'],
        [spin.liquid,spin.vapor,'#863d53','2 2'], [spin.vapor,vapor,'#855537','5 2'],
        [vapor,limits.x1,'#276764','none'],
      ]) path(linspace(a,b,80).map(v=>[v,rawPressure(curve,v)]),{stroke,'stroke-width':1.8,'stroke-dasharray':dash});
      path([[limits.x0,trialPressure],[limits.x1,trialPressure]],{ stroke:'#29485d','stroke-width':1.55 });
      for (const v of [v1,middle,v3]) dot(v,trialPressure,'#29485d',2.6);
      const fmt = value => value < 0.01 ? value.toExponential(2) : value.toFixed(2);
      const delta = below - above;
      const balance = Math.abs(delta) < .002 * (below + above) ? '两块面积相等（在读图精度内）。'
        : delta > 0 ? '下方面积较大，试着降低试探线。' : '上方面积较大，试着升高试探线。';
      return `线下橙色、线上青色面积分别为 ${fmt(below)} 和 ${fmt(above)} J/mol。${balance}虚线为亚稳支，点线为不稳定支。橙点标记仪器状态，试探线仅用于作图。`;
    }
    if (plot === 'family') {
      reference.forEach((c,i) => {
        if (c.celsius !== curve.celsius) pv(c,{stroke:palette[i],'stroke-dasharray':patterns[i],'stroke-width':1.7},minV,maxV);
      });
    }
    if (isDetour) path(bypass.map(s => [s.v,s.p]), {stroke:'#996634','stroke-width':1.7,'stroke-dasharray':'4 2'});
    if (plot === 'pv' && measured && !predictionToggle.checked) {
      return '移动活塞，记录压强随体积的变化。勾选模型预测可与完整等温线对照。';
    }
    pv(curve,measured ? predictionStyle : active,minV,maxV);
    if (sat) {
      dot(sat.liquid,sat.pressure,'#176d70'); dot(sat.vapor,sat.pressure,'#176d70');
    } else if (curve.tr === 1) dot(1,criticalPressure,'#9c5675',3.8);
    if (plot === 'family') return '比较三条参照等温线。升温时，平台两端怎样靠近临界点？';
    if (plot === 'maxwell' && sat) return '气液两端已非常接近，等面积构造的压差低于显示精度。降低浴温可调整试探线。';
    if (plot === 'maxwell') return '此温度下没有气液共存平台。选择低于临界温度的恒温浴，可放大等面积构造。';
    return sat ? '两个空心圆标出饱和液体与饱和蒸气。沿水平段移动时压强相同。' :
      curve.tr === 1 ? '空心圆标出水平拐点，平台宽度在此缩为零。' : '曲线平滑，压缩全程保持单相。';
  }
  function show(curve, state, isDetour, strokeTrace = null) {
    last = [curve,state,isDetour,strokeTrace];
    const plot = select.value;
    const pt = plot === 'pt';
    if (plot === 'maxwell' && trialTemperature !== curve.celsius) {
      trialTemperature = curve.celsius;
      trialFraction = null;
      range = maxwellPressureRange(curve);
      if (range) {
        const xMin = maxwellConstruction(curve,range.high).left;
        const xMax = maxwellConstruction(curve,range.low).right;
        const dx = (xMax - xMin) * .035, dp = (range.pMax - range.pMin) * .25;
        trialBounds = {x0:Math.max(1/3 + .001, xMin - dx), x1:xMax + dx, p0:range.pMin - dp, p1:range.pMax + dp};
      }
    }
    const zoom = plot === 'maxwell' && range;
    if (beginTrial && plot === 'maxwell') {
      trialFraction = zoom ? 0.23 : null;
      beginTrial = false;
    }
    const measured = !isDetour && (plot === 'pv' || plot === 'family') && strokeTrace?.celsius === curve.celsius;
    trialPressure = zoom && (trialFraction === null ? curve.coexistence.pressure : range.low + trialFraction * (range.high - range.low));
    const pMax = Math.max(isDetour ? 18 : 12, Math.ceil(state.pressure / 6) * 6);
    const key = [plot,pt && isDetour ? 'route' : curve.celsius,zoom ? trialPressure : pMax,isDetour,measured,
      plot === 'pv' && measured && predictionToggle.checked].join('/');
    const redraw = cacheKey !== key;
    if (redraw) {
      cacheKey = key;
      limits = {x0:pt ? 3 : minV, x1:pt ? 52 : maxV, p0:0, p1:pMax};
      if (zoom) limits = trialBounds;
      legend(plot,curve,measured);
      trial.set(zoom,trialPressure);
      note.textContent = trace(plot,curve,isDetour,measured);
    }
    if (redraw || (measured && travelRevision !== strokeTrace.revision)) {
      travelInk.replaceChildren();
      travelRevision = measured ? strokeTrace.revision : undefined;
      if (measured) {
        for (const points of strokeTrace.segments) {
          if (points.length > 1) path(points,actualStyle,false,travelInk);
        }
      }
    }
    const x = pt ? state.celsius : state.v;
    const inside = x >= limits.x0 && x <= limits.x1 && state.pressure >= limits.p0 && state.pressure <= limits.p1;
    cursor.setAttribute('visibility', inside ? 'visible' : 'hidden');
    outside.setAttribute('visibility', zoom && !inside ? 'visible' : 'hidden');
    cursor.setAttribute('cx', X(x)); cursor.setAttribute('cy', Y(state.pressure));
    svg.setAttribute('aria-label', select.selectedOptions[0].textContent + '，当前压强 ' + state.pressure.toFixed(3) + ' MPa');
  }
  select.addEventListener('change', () => { if (last) show(...last); });
  svg.addEventListener('click', event => {
    if (!last || last[2] || select.value === 'pt' || select.value === 'maxwell') return;
    const m = svg.getScreenCTM();
    if (!m) return;
    const pt = new DOMPoint(event.clientX,event.clientY).matrixTransform(m.inverse());
    if (pt.x < left || pt.x > right || pt.y < top || pt.y > bottom) return;
    setVolume(limits.x0+(pt.x-left)/(right-left)*(limits.x1-limits.x0));
  });
  function selectPlot(value, {startTrial = false, observeOnly = false} = {}) {
    if (![...select.options].some(o => o.value === value)) return;
    beginTrial = value === 'maxwell' && startTrial;
    if (value === 'pv' && observeOnly) predictionToggle.checked = false;
    select.value = value;
    if (last) show(...last);
  }
  return { figure, show, selectPlot, setRoute(detouring) {
    select.value = detouring ? 'pt' : 'pv'; cacheKey = null; trialTemperature = undefined;
  } };
}
