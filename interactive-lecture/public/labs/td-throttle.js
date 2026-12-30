import {setup,range,mode,row,fallback} from './td-instruments.js'
import {marks,dialKnob} from './td-kinetics.js'
import {tube,segment} from './td-transport-bench.js'
import {camera,keys,base,manometer,steamWheel,move,tap,clean,choose,circuit} from './td-first-law-bench.js'

const reservoir=choose(['cool','ideal','warm','invert'],'law')
const change=choose(['ideal','loss'],'motor')
const units=(v,s,d=2)=>clean(v,d)+' '+s
const energy=x=>units(x,'kJ/kg',1)
export function throttleState({out,law}){
  const slope=p=>law==='invert'?.2*(p-5):law==='cool'?.2:law==='warm'?-.2:0
  const change=p=>law==='invert'?.1*((p-5)**2-4):(p-7)*slope(p)
  const drop=change(out)
  return {change,drop,t:300+drop,mu:slope(out),linear:p=>(p-7)*slope(7)}
}
export function reservoirState({cold,hot,gap}){
  const evaporating=cold-gap,condensing=hot+gap
  const required=g=>900*(hot-cold+2*g)/(cold-g)
  const power=required(gap)
  return {evaporating,condensing,power,rejected:900+power,cop:900/power,required}
}
export function loopState({liquid,mass,motor}){
  const h1=400,h2=440,h3=liquid,h4=h3,eta=motor==='loss'?.8:1
  const qc=h1-h4,qh=h2-h3,w=h2-h1
  const x=(h4-200)/(400-200),shaft=mass*w,electric=shaft/eta
  return {h1,h2,h3,h4,eta,x,qc,qh,w,cop:qc/w,shaft,electric,cooling:mass*qc,heating:mass*qh+electric-shaft}
}
function exchanger(b,x,y,color,label){
  const {box,cylinder,brass,steel}=b
  const block=b.group(label)
  for(let k=0;k<7;k++)box(.057,.744,.646,x-.543+k*.181,y,-.113,steel,block)
  for(let k=0;k<4;k++){
    const yy=y-.267+k*.178
    cylinder(.058,1.339,x,yy,.213,color,'x',block)
    if(k===3)continue
    const d=k%2?-1:1
    tube(b,[[x+.668*d,yy,.213],[x+.746*d,yy+.035,.213],[x+.746*d,yy+.132,.213],[x+.668*d,yy+.178,.213]],color,.058,block)
  }
  for(const d of [-1,1])cylinder(.102,.125,x+d*.649,y,.079,brass,'z',block)
  const gauge=b.screen(.926,.373,x,y,.388,block)
  return {block,gauge}
}
function rig(b,pump){
  const {box,cylinder,chrome,brass,dark,support,ring,steel}=b
  base(b,0,-1.236,0,4.157,1.539)
  const red=b.paint(0xc74324),blue=b.paint(0x217fc1)
  const high=exchanger(b,-.235,1.044,red,'冷凝器')
  const low=exchanger(b,-.235,-.792,blue,'蒸发器')
  for(const i of [-1,1])support(-.235+i*.51,1.206,-.427,.057)
  const hot=circuit(b,[[1.375,.329,0],[1.373,.962,.073],[1.16,1.311,.22],[.394,1.311,.214]],red,0xffae36,5,.066)
  const warm=circuit(b,[[-.868,.77,.211],[-1.291,.749,.24],[-1.527,.659,.23],[-1.527,.122,.23]],red,0xffc052,4,.061)
  const liquid=circuit(b,[[-1.527,-.019,.23],[-1.527,-.657,.23],[-1.382,-1.011,.23],[-.869,-1.059,.214]],blue,0x59efff,5,.061)
  const gas=circuit(b,[[.43,-.529,.214],[.857,-.537,.221],[1.378,-.426,.047],[1.376,-.289,0]],blue,0x69edff,4,.063)
  b.support(-1.534,-.166,-.11)
  cylinder(.205,.403,-1.529,.071,.193,brass,'y',undefined,6)
  cylinder(.072,.444,-1.529,.07,.413,chrome,'z')
  const wheel=steamWheel(b,-1.529,.072,.643,.248,pump?steel:red)
  marks(b,pump?'膨胀机':'节流阀',-1.532,-.336,.492,.672,.177)
  b.support(1.377,-.26,-.043,.136)
  cylinder(.473,.76,1.374,.017,-.035,steel,'z')
  cylinder(.404,.055,1.374,.017,.385,dark,'z')
  ring(.398,.023,1.374,.017,.42,brass)
  const rotor=steamWheel(b,1.374,.016,.487,.316,chrome)
  marks(b,'压缩机',1.374,-.622,.293,.826,.187)
  const center=b.display(-.25,.134,.276,1.105,.45)
  const knob=dialKnob(b,.948,-1.157,.795)
  marks(b,pump?'换热温差':'阀前比焓',1.545,-1.189,.787,.63,.187)
  if(!pump)for(const [i,x,y] of [[1,.516,-.272],[2,.696,1.54],[3,-1.376,1.107],[4,-1.397,-.808]])marks(b,i,x,y,.342,.218,.203)
  let speed=.74
  return {
    connect(api){
      move(api,wheel,pump?'gap':'liquid',pump?'换热调节轮':'阀前液体状态','拖动比较两次循环')
      move(api,knob,pump?'gap':'liquid','调节轮',pump?'改变换热温差':'改变冷凝器出口比焓')
      if(pump){
        move(api,high.block,'hot','高温端','改变环境温度',true)
        move(api,low.block,'cold','低温端','改变冷库温度',true)
      }else{
        tap(api,rotor,'电动机','切换理想电机与八成效率',change)
        move(api,low.block,'mass','蒸发器','调节循环质量流率')
      }
    },
    set(v,s){
      const theta=pump?v.gap/10:(v.liquid-200)/120
      wheel.rotation.z=-theta*5;knob.rotation.z=-theta*5
      speed=pump?.75:v.mass*35
      high.gauge(pump?'高温端 / K':'放热 / (kJ/kg)',clean(pump?s.condensing:s.qh,1))
      low.gauge(pump?'低温端 / K':'吸热 / (kJ/kg)',clean(pump?s.evaporating:s.qc,1))
      center(pump?'最低功率 / W':'制冷系数',clean(pump?s.power:s.cop))
    },
    frame(dt){
      rotor.rotation.z-=dt*speed*4;hot(dt,speed);warm(dt,speed);liquid(dt,speed);gas(dt,speed)
    },
  }
}
function valveRig(b){
  const {cylinder,ring,brass,chrome,dark,glass,steel}=b
  const y=-.276
  base(b,0,-1.251,0,4.227,1.561)
  const needles=[]
  const wall=b.paint(0x3188c9)
  const gauges=[]
  for(const i of [-1,1]){
    const x=i*1.215
    cylinder(.337,1.641,x,y,0,glass,'x')
    for(const side of [-1,1]){
      const a=x+side*.727
      cylinder(.406,.092,a,y,0,brass,'x')
      ring(.402,.026,a,y,0,steel,'x')
      cylinder(.066,.581,a,y-.593,0,chrome)
    }
    needles.push(manometer(b,x,.867,.041,8,'bar',.452))
    cylinder(.055,.527,x,.216,0,brass)
    gauges.push(b.display(x,-.918,.259,1.149,.43))
  }
  cylinder(.441,.854,0,y,0,steel,'x')
  cylinder(.166,.62,0,.353,0,brass,'y',undefined,6)
  cylinder(.066,.397,0,.523,.148,chrome,'z')
  const wheel=steamWheel(b,0,.556,.367,.379)
  const throat=segment(b,.039,brass)
  throat([-.251,y+.12,.417],[.251,y-.12,.417])
  const label=b.screen(.912,.394,0,-.828,.55)
  const handle=dialKnob(b,0,-1.247,.828)
  const flows=[]
  for(const i of [-1,0,1]){
    const a=-.276+.167*i
    flows.push(circuit(b,[[-1.912,a,.097],[-.668,a,.097],[0,y,.097]],dark,0xffbb3e,4,.017))
    flows.push(circuit(b,[[0,y,.097],[.755,a,.097],[1.903,a,.097]],wall,0x64f1fd,4,.017))
  }
  let speed
  return {
    connect(api){
      move(api,wheel,'out','背压手轮','调节出口压强')
      tap(api,handle,'物性切换轮','切换斜率模型',reservoir)
    },
    set(v,s){
      gauges[0]('入口 / K','300.00');gauges[1]('出口 / K',clean(s.t))
      label('局部 μ / (K/bar)',clean(s.mu))
      needles[0](7);needles[1](v.out)
      wheel.rotation.z=-v.out*1.7
      handle.rotation.z=['cool','ideal','warm','invert'].indexOf(v.law)*1.57
      speed=(7-v.out)/5
      wall.color.set(s.drop>0?0xce4429:0x2583c7)
    },
    frame(dt){flows.forEach(trace=>trace(dt,speed))},
  }
}
const common={id:'td-throttle',title:'节流阀与制冷回路',camera,legend:keys('低压侧','流动示踪','高压侧')}
const experiment=setup({...common,
  task:'从 7 bar、300 K 出发，把出口调到 2 bar，对比三种常斜率。切到反转模型，从 7 bar 逐次降低背压，寻找最低温。',
  model:'单相稳流，隔热、无轴功且两截面动能及势能变化可忽略，h₁ ≈ h₂。μ 的单位为 K/bar，反转模型 μ = 0.20(p/bar − 5)。各点分别是一次节流后的平衡态，连线是等焓线。参数用于教学，无具体制冷剂物性含义。',
  controls:[mode('law','局部物性模型',[['cool','正斜率'],['ideal','零斜率'],['warm','负斜率'],['invert','跨越反转点']]),range('out','出口背压',2,7,.1,2,'bar',1)],
  calculate:throttleState,
  read:(v,s)=>[row('出口温度',units(s.t,'K'),true),row('温度变化',units(s.drop,'K',3)),row('压强变化',units(v.out-7,'bar',1)),
    row('出口 μ',units(s.mu,'K/bar',3)),row('按入口斜率估算',units(300+s.linear(v.out),'K')),
    row('入口近似误差',units(s.linear(v.out)-s.drop,'K',3)),row('比焓变化','0 kJ/kg')],
  chart:{title:'等焓端点的温差',xTicks:[2,3,4,5,6,7],yTicks:[-2,-1,0,1],xLabel:'出口压强 / bar',yLabel:'温度变化 / K',
    legend:['积分结果','入口切线'],note:'从右向左降压。反转模型在 5 bar 降温最多，此后继续降压会升温。'},
  labels:['背压 / bar','温差 / K','出口 / K'],equation:'ΔT = ∫ μJT dp　(h 不变)',hint:'拖动红色手轮降压，点击下方小旋钮切换物性',
  presets:[['降温','cool'],['理想','ideal'],['升温','warm'],['反转','invert']].map(([name,law])=>[name,{law,out:2}]),
  slider:{max:50,step:1,title:'背压',move:k=>({out:2+k/10})},action:['下一模型',reservoir],
  dial:(v,s)=>({indicators:[clean(v.out,1),clean(s.drop,3),clean(s.t)],detail:'μ = '+clean(s.mu)+' K/bar',
    offset:v.out*10-20,position:clean(v.out,1)+' bar',x:v.out,cursor:clean(s.t)+' K',curves:[s.change,s.linear]}),
  create:valveRig,
})
const pump=setup({...common,
  task:'固定冷库 270 K、环境 300 K、制冷负荷 900 W。把两端换热温差从零各调到 5 K，再把环境改到 315 K。',
  model:'内循环用逆卡诺模型，左侧为理想膨胀机。外界两端各需克服相同换热温差，工质蒸发温度比冷库低，冷凝温度比环境高。忽略压降和机械损失。每个点表示给定温差下内部可逆时的功率下限。',
  controls:[range('cold','冷库温度',250,280,1,270,'K',0),range('hot','环境温度',295,320,1,300,'K',0),range('gap','每端换热温差',0,10,.5,5,'K',1)],
  calculate:reservoirState,
  read:(v,s)=>[row('最低输入功率',units(s.power,'W'),true),row('蒸发温度',units(s.evaporating,'K',1)),row('冷凝温度',units(s.condensing,'K',1)),
    row('制冷系数',clean(s.cop,3)),row('供热系数',clean(s.cop+1,3)),row('热端放热率',units(s.rejected,'W')),row('增加的功率',units(s.power-s.required(0),'W'))],
  chart:{title:'换热温差与输入功率',xTicks:[0,2,4,6,8,10],yTicks:[0,90,180,270,360],xLabel:'每端温差 / K',yLabel:'功率 / W',
    legend:['内部可逆','两端零温差'],note:'冷库和环境温度给定。换热器所需温差越大，工质实际跨越的温差越大。'},
  labels:['制冷系数','供热系数','功率 / W'],equation:'P = 900 (T高 − T低) / T低',hint:'拖动红蓝换热器改温度，旋钮改变温差',
  presets:[['零温差',270,300,0],['各差 5 K',270,300,5],['热天',270,315,0],['深冷',250,300,0]].map(([t,cold,hot,gap])=>[t,{cold,hot,gap}]),
  slider:{max:20,step:1,title:'每端温差',move:k=>({gap:k/2})},action:['比较温差',v=>({gap:v.gap?0:5})],
  dial:(v,s)=>({indicators:[s.cop,s.cop+1,s.power].map(x=>clean(x)),detail:'冷库 '+v.cold+' K · 环境 '+v.hot+' K',offset:v.gap*2,
    position:clean(v.gap,1)+' K',x:v.gap,cursor:units(s.power,'W',1),curves:[s.required,()=>s.required(0)]}),create:b=>rig(b,true),
})
const loop=setup({...common,
  task:'将阀前比焓从 240 调至 220 kJ/kg，比较闪蒸比例和蒸发器吸热。切换电机效率，检查室外总排热与电表输入。',
  model:'四个截面按压缩机、冷凝器、节流阀、蒸发器顺序标为 1、2、3、4。h₁ = 400，h₂ = 440，h₄ = h₃。低压饱和液体和蒸气比焓分别为 200、400 kJ/kg。忽略其他用电，电机损失流向室外。各焓值为教学数据。',
  controls:[range('liquid','阀前液体比焓',200,320,1,240,'kJ/kg',0),range('mass','质量流率',.01,.05,.001,.02,'kg/s',3),
    mode('motor','电动机效率',[['ideal','100%'],['loss','80%']])],
  calculate:loopState,
  read:(v,s)=>[row('工质制冷系数',clean(s.cop),true),row('阀后比焓',energy(s.h4)),row('蒸气质量分数',clean(s.x*100,1)+'%'),
    row('蒸发器吸热',energy(s.qc)),row('压缩机比功',energy(s.w)),row('冷凝器放热',energy(s.qh)),
    row('制冷量率',units(s.cooling,'kW')),row('轴功率',units(s.shaft,'kW')),row('电表功率',units(s.electric,'kW')),
    row('整机制冷系数',clean(s.cooling/s.electric)),row('室外总排热率',units(s.heating,'kW'))],
  chart:{title:'过冷与制冷量',xTicks:[200,230,260,290,320],yTicks:[0,60,120,180,240],xLabel:'阀前比焓 / (kJ/kg)',yLabel:'能量 / (kJ/kg)',
    legend:['蒸发吸热','冷凝放热'],note:'两线之差始终为 40 kJ/kg。这里假设额外冷却不引入额外轴功。'},
  labels:['闪蒸 / %','吸热 / (kJ/kg)','制冷系数'],equation:'COP = (h₁ − h₄) / (h₂ − h₁)',hint:'调节阀前比焓，点击压缩机切换电机效率',
  presets:[['基准',240,'ideal'],['再冷却',220,'ideal'],['无闪蒸',200,'ideal'],['电机损失',240,'loss']].map(([t,liquid,motor])=>[t,{liquid,motor,mass:.02}]),
  slider:{max:120,step:1,title:'阀前比焓',move:k=>({liquid:200+k})},action:['电机效率',change],
  dial:(v,s)=>({indicators:[s.x*100,s.qc,s.cop].map(x=>clean(x)),detail:'电表 '+units(s.electric,'kW')+' · 整机 '+clean(s.cooling/s.electric),
    offset:v.liquid-200,position:v.liquid+' kJ/kg',x:v.liquid,cursor:energy(s.qc),curves:[x=>400-x,x=>440-x]}),create:b=>rig(b,false),
})
export const arrange=key=>key==='pump'?pump:key==='loop'?loop:experiment
export default experiment
export const showFallback=(element,key)=>fallback(element,arrange(key))
