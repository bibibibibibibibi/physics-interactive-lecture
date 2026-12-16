import { createAngularRig } from './angular-momentum-rig.js';
import { createAngularPanel } from './angular-momentum-panel.js';
import { createSkatingDemo } from './angular-skating-demo.js';
import { advanceRotor, gatePass, radiusLimits, readGateTime, reduceMeasurement, sampleRotor, startRotor, turn, withUncertainty } from './angular-momentum-physics.js';

const initialRadius = .27;
const cameraPoses = {
  rig:{position:[3.1,2.5,5.3],target:[.15,-.05,.08],zoom:1.35,framingAspect:1.18},
  skater:{position:[2.82,1.24,5.47],target:[0,.90,0],zoom:2.15,framingAspect:.74},
};
const sceneCamera=()=>cameraPoses[document.body.dataset.angularView] ?? cameraPoses.rig;
const defaultMarkers = {ring:true, angularMomentum:false, omega:false, velocity:false};
const positive = value => (value > 0 ? '+' : '') + value.toFixed(3);

function connectRadialDrag(THREE, rig, {canvas,camera,controls}, move, getRadius) {
  const ray = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const plane = new THREE.Plane(new THREE.Vector3(0,1,0),-rig.center.y);
  const point = new THREE.Vector3();
  let grip;
  function radiusAt(event) {
    const {left,top,width,height}=canvas.getBoundingClientRect();
    pointer.set(2*(event.clientX-left)/width-1,1-2*(event.clientY-top)/height);
    ray.setFromCamera(pointer,camera);
    if (!ray.ray.intersectPlane(plane,point)) return null;
    return Math.hypot(point.x-rig.center.x,point.z-rig.center.z)/rig.unitsPerMeter;
  }
  canvas.addEventListener('pointerdown',event=>{
    const currentRadius=getRadius();
    if (!event.isPrimary || event.button !== 0 || grip || currentRadius===null) return;
    const radius = radiusAt(event);
    if (radius === null || !ray.intersectObjects(rig.weights,true).length) return;
    grip={id:event.pointerId, offset:currentRadius-radius, orbitWasEnabled:controls.enabled};
    canvas.setPointerCapture(event.pointerId);
    controls.enabled=false;
    canvas.classList.add('angular-dragging');
    event.stopImmediatePropagation();
  },true);
  canvas.addEventListener('pointermove',event=>{
    if (event.pointerId !== grip?.id) return;
    const radius=radiusAt(event);
    if (radius !== null) move(radius+grip.offset);
  });
  for (const end of ['pointerup','pointercancel','lostpointercapture']) {
    canvas.addEventListener(end,event=>{
      if (event.pointerId !== grip?.id) return;
      controls.enabled=grip.orbitWasEnabled;
      grip=null;
      canvas.classList.remove('angular-dragging');
    });
  }
}

export default {
  id:'angular-momentum-conservation',
  presentation:{environment:false},
  camera:{...cameraPoses.rig,zoom:()=>sceneCamera().zoom,framingAspect:()=>sceneCamera().framingAspect},
  task:'选「自由转动」，先测一周，点「记录测量」填入数据表；再将两个配重向内移并重测记录。比较两次测得的 L 及其不确定度，判断角动量是否在测量误差内守恒。保持半径，分别施加顺、逆时针外力矩，观察角动量–时间图的斜率。',
  model:'花滑演示用本体惯量和两块等效质量来描述姿态。收臂并拢自由腿时，质量更靠近转轴，等效转动半径减小。短时忽略冰面对竖直转轴的阻力矩，角动量 L 保持不变，角速度 ω = L/I 随转动惯量 I 减小而增大。演示中的数值是模型值。\n实验转台把旋转部分和两个对称滑块作为同一个系统。从转轴上方看，逆时针为正。将滑块近似为质点，转动惯量 I = I₀ + 2mr²。滑块受到沿径向的驱动。模型随时间积分 dL/dt = τ − bω，τ 是电机的有符号外力矩，−bω 是轴承阻力矩。初始角速度、配重质量或本体惯量改变时，开始一轮新实验。\n自由转动时，配重内移使转动动能 K = L²/(2I) 增加，增加的动能来自径向驱动机构做功。光电门记录轮缘标记连续两次同向通过的时间差，由 2π/T 测得该周平均角速度的大小。计时器分辨率 0.1 ms、触发抖动约 0.05 ms，配重半径按导轨刻度读到 1 mm；数据表按这些仪器精度给出测量值及其合成不确定度。',
  controls:[
    { key:'mode',label:'转台条件',value:'isolated',options:[
      {value:'isolated',label:'自由转动 · 无外力矩'},
      {value:'driven',label:'外加力矩与轴承阻尼'},
    ]},
    {key:'initialOmega',label:'初始角速度',min:-5,max:8,step:.1,value:2.8,digits:1,unit:'rad/s'},
    {key:'mass',label:'单侧配重质量',min:.15,max:.50,step:.01,value:.32,digits:2,unit:'kg'},
    {key:'baseInertia',label:'转台本体惯量',min:.010,max:.050,step:.001,value:.018,digits:3,unit:'kg·m²'},
    {key:'motorTorque',label:'驱动力矩',min:-.080,max:.080,step:.001,value:.037,digits:3,unit:'N·m'},
    {key:'drag',label:'轴承阻尼系数',min:0,max:.032,step:.001,value:0,digits:3,unit:'N·m·s'},
  ],
  mount({THREE,scene,renderer}) {
    const rig=createAngularRig({THREE,scene,renderer});
    const skating=createSkatingDemo({THREE,scene,renderer});
    const style=document.createElement('link');
    style.rel='stylesheet';
    style.href=new URL('./angular-momentum.css',import.meta.url).href;
    document.head.append(style);
    document.body.classList.add('angular-lab');
    document.body.dataset.angularView='rig';
    if (new URLSearchParams(location.search).has('embed')) document.body.classList.add('angular-embed');

    let api, panel, sceneMode='rig';
    let config=Object.fromEntries(this.controls.map(setting=>[setting.key,setting.value]));
    let state=startRotor(config,initialRadius), current=sampleRotor(state,config), reference=current;
    let history=[current], lastSample=0, running=true, resetPending=false, pulseUntil=-1;
    let markers={...defaultMarkers};
    let plan=null;
    let timing={active:false,message:'光电门计时'};
    let firstPass=null;
    let lastGate=null, tachometerOmega=null;
    // The most recent COMPLETED photogate measurement, reduced like a lab
    // report (instrument readings + uncertainties), and the recorded runs.
    let lastMeasurement=null;
    let records=[];

    function syncRecords() { panel?.syncRecords(records, Boolean(lastMeasurement && !lastMeasurement.recorded)); }
    function recordMeasurement() {
      if (!lastMeasurement || lastMeasurement.recorded) return;
      lastMeasurement={...lastMeasurement,recorded:true};
      records=[...records,lastMeasurement];
      syncRecords();
    }
    function clearRecords() { records=[]; syncRecords(); }

    function render() {
      current=sampleRotor(state,config);
      rig.update(current,{markers,referenceRadius:reference.radius,mass:config.mass,
        motorTorque:current.motorTorque,frictionTorque:current.frictionTorque,
        gatePulse:state.time<pulseUntil,tachometerOmega,running});
    }
    function sample(force=false) {
      if (!force && state.time-lastSample < .10) return;
      if (history.at(-1)?.time === current.time) history[history.length-1]=current;
      else history.push(current);
      if (history.length>640) history.shift();
      lastSample=state.time;
    }
    function cancelTiming(message) {
      if (timing.active) {
        firstPass=null;
        timing={active:false,message};
      }
    }
    function setRadius(radius) {
      const value=THREE.MathUtils.clamp(radius,radiusLimits.min,radiusLimits.max);
      if (state.radius === value) return;
      plan=null;
      cancelTiming('配重已移动，请重新测一周');
      state={...state,radius:value};
      api.applyValues({});
    }
    function startMove(destinations) {
      cancelTiming('配重将移动，请重新测一周');
      plan={from:state.radius,to:destinations[0],start:state.time,rest:destinations.slice(1)};
      api.setPlaying(true);
      api.applyValues({});
    }
    function nextRadius(at) {
      if (!plan) return state.radius;
      const phase=THREE.MathUtils.clamp((at-plan.start)/1.18,0,1);
      const radius=THREE.MathUtils.lerp(plan.from,plan.to,phase**2*(3-2*phase));
      if (phase >= 1 && at-plan.start >= (plan.rest.length ? 2.05 : 1.18)) {
        plan=plan.rest.length ? {from:plan.to,to:plan.rest[0],start:at,rest:plan.rest.slice(1)} : null;
      }
      return radius;
    }
    function measure() {
      if (timing.active) cancelTiming('计时已取消');
      else {
        plan=null;
        firstPass=null;
        timing={active:true,message:'等待轮缘标记通过'};
        api.setPlaying(true);
      }
      api.applyValues({});
    }
    function recordGate(pass) {
      pulseUntil=state.time+.105;
      // The timer never sees the exact crossing: it reports a quantised,
      // jittered trigger time, just like the physical photogate.
      const measuredTime=readGateTime(pass.time);
      const trigger={...pass,measuredTime};
      if (lastGate?.sign===pass.sign && pass.index-lastGate.index===pass.sign) {
        tachometerOmega=pass.sign*turn/(measuredTime-lastGate.measuredTime);
      } else tachometerOmega=null;
      lastGate=trigger;
      if (!timing.active) return;
      if (!firstPass || firstPass.sign!==pass.sign || pass.index-firstPass.index!==pass.sign) {
        firstPass=trigger;
        timing.message='计时中 · 等待下一次同向通过';
        return;
      }
      const duration=measuredTime-firstPass.measuredTime;
      lastMeasurement={...reduceMeasurement({radius:state.radius,period:duration,
        sign:pass.sign,mass:config.mass,baseInertia:config.baseInertia}),recorded:false};
      const m=lastMeasurement;
      timing={active:false,message:'实测 T = '+withUncertainty(duration,m.uT)+' s · '+
        'ω = '+withUncertainty(m.omega,m.uOmega)+' rad/s（周平均）'};
      syncRecords();
    }
    function setReference() {
      if (sceneMode==='skater') skating.reference();
      else reference=current;
      api.applyValues({});
    }
    function switchScene(next) {
      const skater=next==='skater';
      if (next!==sceneMode) api.setPlaying(false);
      sceneMode=next;
      if (skater) {
        rig.setVisible(false);
        skating.setVisible(true);
      } else {
        skating?.setVisible(false);
        rig.setVisible(true);
      }
      document.body.dataset.angularView=next;
      const pose=cameraPoses[next];
      api.setCameraHome(pose.position,pose.target);
      panel.scene(next);
      api.applyValues({});
    }
    function startSkater(amount) {
      skating.move(amount);
      api.setPlaying(true);
      api.applyValues({});
    }
    const entry=new URLSearchParams(location.search);
    const requestedModes={l:'angularMomentum',omega:'omega',energy:'kineticEnergy',inertia:'inertiaOmega'};
    return {
      connect(host) {
        api=host;
        host.controls.maxPolarAngle=Math.PI*.48;
        panel=createAngularPanel(host,{
          move:radius=>startMove([radius]), radius:setRadius, measure, reference:setReference,
          record:recordMeasurement, clearRecords,
          marker(key,visible) { markers[key]=visible; render(); api.invalidate(); },
          sweep:()=>startMove([.11,.27]),
          chartMode:requestedModes[entry.get('view')],
          switchScene,
          skaterAvailable:Boolean(skating),
          moveSkater:startSkater,
          setSkaterPose(value) { skating.setAmount(value); api.applyValues({}); },
          demo() { skating.demo(); api.setPlaying(true); api.applyValues({}); },
        });
        panel.configure(config);
        connectRadialDrag(THREE,rig,host,setRadius,()=>sceneMode==='rig' ? state.radius : null);
        if (entry.get('view') !== 'apparatus') panel.open();
        render();
        host.setPlaying(false);
        switchScene(!skating || entry.get('scene')==='rig' || entry.get('view')==='apparatus' ? 'rig' : 'skater');
      },
      reset() { resetPending=true; },
      update(values) {
        if (sceneMode==='skater') return;
        const newRun=resetPending || ['initialOmega','mass','baseInertia'].some(key=>config[key]!==values[key]);
        const changed=Object.keys(values).some(key=>config[key]!==values[key]);
        config={...values};
        if (newRun) {
          const radius=resetPending ? initialRadius : state.radius;
          state=startRotor(config,radius);
          timing={active:false,message:'光电门计时'};
          plan=null;
          firstPass=null;
          lastGate=tachometerOmega=null;
          lastMeasurement=null;
          records=[];
          syncRecords();
          pulseUntil=-1;
          if (resetPending) {
            markers={...defaultMarkers};
            panel.resetMarkers();
          }
          reference=sampleRotor(state,config);
          history=[];
          lastSample=0;
          resetPending=false;
          api.setPlaying(false);
        }
        if (changed || newRun) panel.configure(config);
        render();
        sample(true);
      },
      setPlaying(value) { running=value; },
      frame(dt) {
        if (sceneMode==='skater') {
          if (!skating.update(dt)) api.setPlaying(false);
          return;
        }
        if (dt>0) {
          const old=state;
          state=advanceRotor(state,config,dt,nextRadius(state.time+dt));
          for (let pass=gatePass(old,state); pass; pass=gatePass(old,state,pass.index)) recordGate(pass);
        }
        render();
        if (dt>0) sample();
      },
      read() {
        if (sceneMode==='skater') {
          const {current,reference,history,amount}=skating.sample();
          panel.show(current,reference,history,null,running,amount);
          return [
            {label:'演示场景',value:'花滑演示 · 等效模型'},
            {label:'角动量 L',primary:true,value:current.angularMomentum.toFixed(3)+' kg·m²/s'},
            {label:'收臂程度',value:Math.round(amount*100)+'%'},
            {label:'转动惯量 I',value:current.inertia.toFixed(3)+' kg·m²'},
            {label:'角速度 ω',value:current.omega.toFixed(3)+' rad/s'},
            {label:'转动动能 K',value:current.kineticEnergy.toFixed(3)+' J'},
            {label:'实验时间 t',value:current.time.toFixed(2)+' s'},
          ];
        }
        panel.show(current,reference,history,timing,running);
        return [
          {label:'演示场景',value:'实验转台'},
          {label:'角动量 L',primary:true,value:current.angularMomentum.toFixed(4)+' kg·m²/s'},
          {label:'配重半径 r',value:current.radius.toFixed(3)+' m'},
          {label:'转动惯量 I',value:current.inertia.toFixed(4)+' kg·m²'},
          {label:'角速度 ω',value:current.omega.toFixed(3)+' rad/s'},
          {label:'有符号转速',value:(current.omega*60/turn).toFixed(1)+' r/min'},
          {label:'转动动能 K',value:current.kineticEnergy.toFixed(4)+' J'},
          {label:'驱动力矩',value:positive(current.motorTorque)+' N·m'},
          {label:'轴承阻力矩',value:positive(current.frictionTorque)+' N·m'},
          {label:'净外力矩',value:positive(current.torque)+' N·m'},
          {label:'实验时间 t',value:current.time.toFixed(2)+' s'},
        ];
      },
      dispose() { skating?.dispose(); rig.dispose(); },
    };
  },
};
