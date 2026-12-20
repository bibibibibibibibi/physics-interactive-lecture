import { createAngularChart } from './angular-momentum-chart.js';
import { radiusLimits, withUncertainty } from './angular-momentum-physics.js';

const signed = (value, digits=3) => (value > 0 ? '+' : '') + value.toFixed(digits);

function node(tag, className, content) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (content) element.textContent = content;
  return element;
}

function button(label, action) {
  const control = node('button','lab-control',label);
  control.type = 'button';
  control.addEventListener('click',action);
  return control;
}

function write(element, value) {
  if (element.textContent !== value) element.textContent = value;
}

export function createAngularPanel(api, actions) {
  const { settings, data, viewport } = api;
  const stage = viewport.closest('.lab-workspace-stage');
  const workspace = stage.closest('[data-lab-workspace]');
  const pointerHint=stage.querySelector('.lab-stage-hint-pointer');
  const touchHint=stage.querySelector('.lab-stage-hint-touch');
  const chart = createAngularChart();
  if (actions.chartMode) chart.selectMode(actions.chartMode);
  const readings = data.querySelector('#readings');
  readings.before(chart.figure);

  // The data panel and the side-by-side view share one chart and one selection.
  const pair = node('div','angular-pair');
  const dock = node('section','angular-plot-dock');
  dock.id = 'angular-plot-dock';
  dock.hidden = true;
  dock.setAttribute('aria-label','与三维场景同步的图表');
  viewport.before(pair);
  pair.append(viewport,dock);
  const toggles = Array.from(workspace.querySelectorAll('[data-lab-toggle]'));
  const linked = button('曲线联看',()=>dock.hidden ? open() : close(true));
  linked.setAttribute('aria-controls',dock.id);
  linked.setAttribute('aria-expanded','false');
  toggles.at(-1).after(linked);
  const scenario = node('div','angular-scene-switch');
  scenario.setAttribute('role','group');
  scenario.setAttribute('aria-label','选择演示装置');
  const sceneButtons = [
    button('花滑演示',()=>actions.switchScene('skater')),
    button('实验转台',()=>actions.switchScene('rig')),
  ];
  scenario.hidden=!actions.skaterAvailable;
  scenario.append(...sceneButtons);
  workspace.querySelector('.lab-workspace-bar').prepend(scenario);
  // Remember which panels the instructor had open before switching to projection.
  let previous = [];
  function open() {
    if (!dock.hidden) return;
    previous = toggles.filter(toggle=>toggle.getAttribute('aria-expanded') === 'true');
    previous.forEach(toggle=>toggle.click());
    dock.hidden = false;
    dock.append(chart.figure);
    workspace.classList.add('angular-linked');
    linked.setAttribute('aria-expanded','true');
  }
  function close(restore) {
    if (dock.hidden) return;
    dock.hidden = true;
    readings.before(chart.figure);
    workspace.classList.remove('angular-linked');
    linked.setAttribute('aria-expanded','false');
    const panels = previous;
    previous = [];
    if (restore) (matchMedia('(max-width:900px)').matches ? panels.slice(0,1) : panels).forEach(toggle=>toggle.click());
  }
  for (const toggle of toggles) toggle.addEventListener('click',()=>close(false),{capture:true});

  const badge = node('div','angular-scene-status');
  const condition = node('strong');
  const movement = node('span');
  badge.append(condition,movement);
  viewport.append(badge);

  const console = node('section','angular-console');
  console.setAttribute('aria-label','转台操作');
  const run = node('div','angular-run-actions');
  const spin = document.getElementById('toggle-motion');
  run.append(document.getElementById('transport'));
  const inward = button('配重内移',()=>actions.move(.11));
  const outward = button('配重外移',()=>actions.move(.27));
  const fold = button('收臂',()=>actions.moveSkater(1));
  const extend = button('展臂',()=>actions.moveSkater(0));
  const radiusRow = node('div','angular-control');
  const radius = node('input','lab-range');
  radius.id = 'angular-radius';
  radius.type = 'range';
  radius.min = radiusLimits.min;
  radius.max = radiusLimits.max;
  radius.step = .001;
  radius.addEventListener('input',()=>actions.radius(radius.valueAsNumber));
  const radiusText = node('label','', '配重半径');
  radiusText.htmlFor = radius.id;
  const radiusReading = node('output');
  radiusReading.htmlFor = radius.id;
  radiusRow.append(radiusText,radius,radiusReading);
  run.append(inward,outward,fold,extend);
  const poseRow = node('div','angular-control');
  const pose = node('input','lab-range');
  pose.id='angular-arm-pose';
  pose.type='range';
  pose.min=0;
  pose.max=100;
  pose.step=1;
  pose.addEventListener('input',()=>actions.setSkaterPose(pose.valueAsNumber/100));
  const poseText=node('label','','收臂程度');
  poseText.htmlFor=pose.id;
  const poseValue=node('output');
  poseValue.htmlFor=pose.id;
  poseRow.append(poseText,pose,poseValue);
  const measurement = node('div','angular-measure');
  const measure = button('测一周',actions.measure);
  const reference = button('设为对照',actions.reference);
  reference.title='用当前半径和读数作为对照';
  const record = button('记录测量',actions.record);
  record.title='把最近一次光电门测量（含不确定度）填入数据表';
  record.disabled=true;
  const clear = button('清空记录',actions.clearRecords);
  clear.disabled=true;
  const period = node('output','angular-timing');
  period.setAttribute('aria-live','polite');
  const auto = button('播放收臂演示',actions.demo);
  const demoGuide=node('span','angular-skate-guide','看收臂前后，哪条曲线变了？');
  measurement.append(measure,auto,reference,record,clear,period,demoGuide);
  const readout = node('dl','angular-readout angular-baseline');
  const comparison = ['角动量 L','角速度 ω','转动动能 K'].map(label=>{
    const column = node('div');
    const key = node('dt','',label);
    const numbers = node('dd');
    column.append(key,numbers);
    readout.append(column);
    return {key,numbers};
  });
  console.append(run,radiusRow,poseRow,measurement,readout);
  stage.querySelector('.lab-stage-controls').before(console);

  // Lab-report data table: measured values with instrument uncertainties.
  const recordsSection=node('section','angular-records');
  recordsSection.setAttribute('aria-label','测量数据表');
  const recordsTitle=node('h3','','测量数据表 · 光电门与导轨刻度读数');
  const recordsTable=node('table','angular-records-table');
  const head=node('thead');
  const headRow=node('tr');
  ['#','r / mm','T / s','ω / (rad/s)','I / (kg·m²)','L / (kg·m²/s)'].forEach(label=>headRow.append(node('th','',label)));
  head.append(headRow);
  const recordsBody=node('tbody');
  recordsTable.append(head,recordsBody);
  const recordsEmpty=node('p','angular-records-empty','完成一次「测一周」后点「记录测量」，再移动配重重测，检验角动量守恒。');
  const verdict=node('p','angular-records-verdict');
  verdict.setAttribute('aria-live','polite');
  recordsSection.append(recordsTitle,recordsTable,recordsEmpty,verdict);
  readings.after(recordsSection);

  const presets = node('fieldset','angular-controls');
  presets.append(node('legend','','工况切换'));
  const experiments = [
    ['自由转动','isolated',0,0],
    ['逆时针施矩','driven',.037,0],
    ['顺时针施矩','driven',-.037,0],
    ['只看阻尼','driven',0,.012],
  ];
  const presetButtons = experiments.map(([label,mode,motorTorque,drag])=>
    button(label,()=>api.applyValues({mode,motorTorque,drag})));
  presets.append(...presetButtons,button('自动内移再外移',actions.sweep));
  // The presets remain available beside the graph and remain keyboard accessible
  // when the graph is returned to the data pane.
  chart.figure.querySelector('figcaption').after(presets);
  const demoNote=node('p','angular-demo-note','短时忽略冰面对竖直转轴的阻力矩。读数来自人体的等效模型。');
  chart.figure.append(demoNote);

  const visibility = node('fieldset','angular-controls');
  visibility.append(node('legend','','测量辅助'));
  const checks = [
    ['ring','配重轨迹',true],['angularMomentum','角动量矢量',false],
    ['omega','角速度矢量',false],['velocity','切向速度矢量',false],
  ].map(([key,label,initial])=>{
    const control = node('label');
    const check = node('input');
    check.type='checkbox';
    check.checked=initial;
    check.addEventListener('change',()=>actions.marker(key,check.checked));
    control.append(check,document.createTextNode(label));
    visibility.append(control);
    return {key,check,initial};
  });
  settings.append(visibility);
  const manual = node('a','lab-control','转台与光电门装置参考');
  manual.href='https://cdn.pasco.com/product_document/Complete-Rotational-System-Manual-ME-8950A.pdf#page=30';
  manual.target='_blank';
  manual.rel='noopener';
  data.querySelector('#textbook-links').append(manual);
  const characterCredit=node('a','lab-control','花滑人物模型 · VRoid Sample A');
  characterCredit.href='https://hub.vroid.com/en/characters/2843975675147313744/models/5644550979324015604';
  characterCredit.target='_blank';
  characterCredit.rel='noopener';
  data.querySelector('#textbook-links').append(characterCredit);
  const allRows=Array.from(settings.querySelectorAll('.lab-setting'));
  const fixedRows = ['motorTorque','drag'].map(key=>settings.querySelector('#setting-'+key).closest('.lab-setting'));
  const heading=stage.querySelector('.experiment-camera-select');
  const task=document.getElementById('experiment-task');
  const labTask=task.textContent;
  const parameterToggle=workspace.querySelector('[data-lab-toggle="parameters"]');
  const parameterHeading=document.getElementById('parameters-heading');
  const reset=document.getElementById('reset-parameters');
  let skater=false, labConfig;
  return {
    open,
    scene(mode) {
      skater=mode==='skater';
      sceneButtons.forEach((button,index)=>button.setAttribute('aria-pressed',String(skater===(index===0))));
      for (const item of [fold,extend,poseRow,auto,demoNote,demoGuide]) item.hidden=!skater;
      for (const item of [...allRows,inward,outward,radiusRow,measure,record,clear,period,recordsSection,presets,visibility,reset,heading]) {
        if (item) item.hidden=skater;
      }
      if (!skater && labConfig) fixedRows.forEach(row=>{ row.hidden=labConfig.mode==='isolated'; });
      console.setAttribute('aria-label',skater ? '花滑旋转操作' : '转台操作');
      parameterToggle.textContent=skater ? '步骤' : '参数';
      parameterHeading.textContent=skater ? '观察步骤' : '实验参数';
      task.textContent=skater
        ? '向身体方向拖动手臂，观察转速和角动量。再向外拖动，观察转速是否回到起点。'
        : labTask;
      pointerHint.textContent=skater ? '拖动手臂调姿态 · 拖动空处转视角' : '拖动配重调半径 · 拖动空处转视角';
      touchHint.textContent=skater ? '拖动手臂调姿态 · 双指缩放' : '拖动配重调半径 · 双指缩放';
    },
    configure(values) {
      labConfig=values;
      fixedRows.forEach(row=>{ row.hidden=skater || values.mode === 'isolated'; });
      experiments.forEach(([,mode,torque,drag],i)=>{
        const active = values.mode === mode && (mode === 'isolated' ||
          Math.abs(torque-values.motorTorque)<.00001 && Math.abs(drag-values.drag)<.00001);
        presetButtons[i].setAttribute('aria-pressed',String(active));
      });
    },
    resetMarkers() {
      checks.forEach(({check,initial})=>{ check.checked=initial; });
    },
    syncRecords(list, canRecord) {
      record.disabled=!canRecord;
      clear.disabled=list.length===0;
      recordsEmpty.hidden=list.length>0;
      recordsTable.hidden=list.length===0;
      recordsBody.replaceChildren(...list.map((m,i)=>{
        const row=node('tr');
        [String(i+1),(m.radius*1000).toFixed(0),m.period.toFixed(4),
          withUncertainty(m.omega,m.uOmega),m.inertia.toFixed(4),
          withUncertainty(m.L,m.uL)].forEach(value=>row.append(node('td','',value)));
        return row;
      }));
      if (list.length>=2) {
        const a=list[0], b=list[list.length-1];
        const delta=b.L-a.L;
        const combined=Math.hypot(a.uL,b.uL);
        verdict.textContent='ΔL = '+delta.toFixed(4)+' kg·m²/s，合成标准不确定度 '+combined.toFixed(4)+
          (Math.abs(delta)<=2*combined
            ? '：在 2 倍不确定度内一致，测量支持角动量守恒。'
            : '：超出 2 倍不确定度，请检查测量，或考虑轴承阻力矩的影响。');
      } else verdict.textContent=list.length===1 ? '已记录第 1 次测量。移动配重后再测一次，即可检验 L 是否守恒。' : '';
    },
    show(sample, snapshot, history, timing, running, amount=0) {
      if (skater) {
        const percent=Math.round(amount*100);
        pose.value=percent;
        write(poseValue,percent+'%');
        write(condition,percent<3 ? '双臂展开' : percent>97 ? '双臂收拢' : '双臂过渡');
      } else {
        radius.value=sample.radius;
        write(radiusReading,sample.radius.toFixed(3)+' m');
        write(condition, Math.abs(sample.torque)<.00005 ? '净外力矩为零' : '净外力矩 ' + signed(sample.torque) + ' N·m');
        write(measure,timing.active ? '取消计时' : '测一周');
        write(period,timing.message);
      }
      if (!running) write(spin,sample.time === 0 ? '开始转动' : '继续转动');
      const spinStatus=Math.abs(sample.omega)<.005 ? '静止' :
        (sample.omega>0 ? '逆时针' : '顺时针') + ' · ' + Math.abs(sample.omega).toFixed(2) + ' rad/s';
      write(movement,running ? spinStatus : '已暂停 · '+spinStatus);
      const values = [[snapshot.angularMomentum,sample.angularMomentum,3,'kg·m²/s'],
        [snapshot.omega,sample.omega,2,'rad/s'],skater
          ? [snapshot.inertia,sample.inertia,3,'kg·m²']
          : [snapshot.kineticEnergy,sample.kineticEnergy,3,'J']];
      write(comparison[2].key,skater ? '转动惯量 I' : '转动动能 K');
      values.forEach(([before,after,digits,unit],i)=>{
        write(comparison[i].numbers, before.toFixed(digits)+' → '+after.toFixed(digits)+' '+unit);
      });
      chart.update(history,sample,snapshot);
    },
  };
}
