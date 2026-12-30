import {setup,mode,range,row,fallback} from './td-instruments.js'
import {camera,keys,move,tap,base,consoleBox,choose} from './td-first-law-bench.js'
import {glow,marks,dialKnob} from './td-kinetics.js'
import {tube,trace,segment,lit} from './td-transport-bench.js'
import {scalar,signed,ratio,skin,ball,plateArrow,surfaceGrid,linspace,sockets,moduleMeter,windowFrame} from './td-phase-bench.js'
import {coexistence,equilibrium,pressure} from '../thermodynamics/coexistence.js'

export function phaseState({t,gas}){
  const sat=coexistence(t)
  const u=sat?sat.left+gas*(sat.right-sat.left)/100:1
  const selected=equilibrium(t,u,sat)
  return {sat,u,p:selected.p,gas:selected.gas,phase:selected.phase}
}
// A local model with constant jumps makes both calculations of the cycle
// internally consistent, leaving only the approximation Qh ≈ T ΔS to test.
export function stripState({step,moles}) {
  const T=400,ds=50,dv=.025,slope=ds/dv
  const dp=step*slope,width=moles*dv,work=dp*width
  const qh=(T+step)*ds*moles,qc=T*ds*moles
  return {dp,slope,width,work,qh,qc,efficiency:work/qh,linear:step/T}
}

export function meltState({material,increment}){
  const v=(material==='ice'?-1:1)*1.6e-6
  const slope=273*v*1e6/6000
  return {v,slope,delta:slope*increment,temperature:273+slope*increment,energy:v*increment*1e6}
}
const projection=choose(['pv','pt'],'view')
const pt={title:'沿体积轴投影',xLabel:'温度比 t',yLabel:'压强比 P',xTicks:[.86,.89,.92,.95,.98,1],yTicks:[0,.25,.5,.75,1],
  legend:['共存线','当前共存压强'],note:'同一温度的整条平台投到一个点。改变相分数，查看点是否移动。'}
const pv={title:'固定温度截面',xLabel:'摩尔体积比 u',yLabel:'压强比 P',xTicks:[.5,1,2,3,4,4.5],yTicks:[0,.4,.8,1.2,1.6],
  legend:['两相平衡','均匀态延拓'],note:'只在两端之间改变相分数。临界点的两个端点相同，开关不再改变试样。'}
const boundary=t=>t>=1?1:coexistence(t).p
const segments=linspace(121,q=>{const t=.86+q*.14;return [t,boundary(t)]})
const phase=setup({
  id:'td-phase',title:'共存平台与状态曲面',camera:{...camera,position:[3.36,3.32,8.35],zoom:1.23},
  task:'沿金色线段拖动红点，在图表中切换定温截面和沿体积轴的投影。旋转台架，从体积轴方向看。改变温度，找出线段缩到一点的位置。',
  model:'范德瓦耳斯平衡曲面。横轴是约化摩尔体积 u，向后是温度比 t，向上是压强比 P。只绘制 P ≤ 1.6 的部分。蓝色为流体曲面，绿区为允许两相分配的区域，金色为所选共存段，红点是当前状态。灰墙保留 p–T 投影。',
  controls:[range('t','温度比',.86,1,.005,.9,'',3),range('gas','气相摩尔分数设定',0,100,1,25,'%',0),
    mode('view','图表坐标',[['pv','定温 · 压强体积'],['pt','投影 · 压强温度']])],
  calculate:phaseState,legend:keys('平衡曲面','共存段','选定状态'),labels:['体积比','压强比','气相 / %'],
  equation:'(u, t, P) → (t, P)',hint:'横拖状态点，点蓝色临界点切图',
  presets:[['液端',{t:.9,gas:0}],['四分之一',{t:.9,gas:25}],['四分之三',{t:.9,gas:75}],['临界',{t:1}]],
  action:['切换图',projection],slider:{title:'定温截面',max:.14,step:.005,move:q=>({t:+(.86+q).toFixed(3)})},
  chart:{views:v=>v.view==='pt'?pt:pv},
  read:(v,s)=>[row('图上状态',s.phase,true),row('温度比',scalar(v.t,3)),row('压强比',scalar(s.p,5)),row('摩尔体积比',scalar(s.u,4)),
    row('气相摩尔分数',ratio(s.gas)),row('液相摩尔分数',ratio(s.gas===null?null:1-s.gas)),row('共存段宽',s.sat?scalar(s.sat.right-s.sat.left,4):'0 · 端点合并'),
    row('投影坐标','('+scalar(v.t,3)+', '+scalar(s.p,4)+')')],
  dial:(v,s)=>({indicators:[scalar(s.u,4),scalar(s.p,4),s.sat?v.gas:'—'],detail:s.phase+' · '+(v.view==='pv'?'p–v 截面':'p–T 投影'),
    offset:v.t-.86,position:'t '+scalar(v.t,3),x:v.view==='pt'?v.t:s.u,cursor:'P '+scalar(s.p,3),
    curves:v.view==='pt'?[Object.assign(boundary,{vertices:segments}),()=>s.p]:[x=>equilibrium(v.t,x,s.sat).p,x=>pressure(v.t,x)]}),
  create(b){
    base(b,0,-1.212,0,4.03,2.741)
    const X=u=>-1.74+.855*(u-.5),Y=p=>-1.072+p*1.492,Z=t=>1.077-(t-.86)*10.5
    const xyz=(u,p,t)=>[X(u),Y(p),Z(t)]
    const tone=lit(b,0x162e42)
    for(const dst of [[1.946,-1.072,1.077],[-1.74,1.637,1.077],[-1.74,-1.072,-1.655]]){
      plateArrow(b,tone)([-1.74,-1.072,1.077],dst)
    }
    marks(b,'v / vc',1.577,-.883,1.085,.489,.168)
    marks(b,'p / pc',-1.734,1.775,1.077,.523,.166)
    marks(b,'T / Tc',-1.563,-.825,-1.413,.596,.184)
    const wall=b.box(.013,2.391,2.588,-1.803,.127,-.148,glow(b,0x819ba8,.204))
    const planes=linspace(49,q=>{
      const t=.86+.24*q,sat=coexistence(t)
      let a=.5,c=.8
      for(let i=0;i<36;i++){const mid=(a+c)/2;if(pressure(t,mid)>1.6)a=mid;else c=mid}
      return {t,sat,min:c}
    })
    const coords=(q,s)=>{
      const {sat,t,min}=planes[Math.round(s*48)]
      const u=min+(4.5-min)*q**1.62
      return xyz(u,equilibrium(t,u,sat).p,t)
    }
    const model=surfaceGrid(b,100,48,skin(b,0x3895c4,.67))
    model.update(coords)
    for(let j=0;j<=48;j+=4){
      trace(b,b.body,0x12507d,101)(linspace(101,q=>coords(q,j/48)))
    }
    for(let k=0;k<=20;k++)trace(b,b.body,0x265c76,49)(linspace(49,s=>coords(k/20,s)))
    const states=planes.slice(0,29)
    const edge=(q,j)=>{
      const {t,sat}=states[j],u=sat?sat.left+q*(sat.right-sat.left):1
      return xyz(u,(sat?.p??1)+.004,t)
    }
    surfaceGrid(b,1,28,skin(b,0x26c590,.85)).update((q,s)=>edge(q,Math.round(s*28)))
    for(const d of [0,1])tube(b,states.map((_,j)=>edge(d,j)),b.enamel,.016)
    tube(b,states.map(({t,sat})=>[-1.799,Y(sat?.p??1),Z(t)]),b.brass,.022)
    const red=lit(b,0xf54119)
    const hot=ball(b,.083,lit(b,0x1058b9),...xyz(1,1,1))
    const pick=ball(b,.083,red),projected=ball(b,.065,red)
    const tie=segment(b,.027,lit(b,0xffbe24)),guide=segment(b,.011,lit(b,0xcf4617))
    const line=trace(b,b.body,0x283d47,126)
    const labels=consoleBox(b,0,-1.207,1.415,['温度比','体积比','压强比'])
    const knob=dialKnob(b,1.861,-1.228,1.363)
    return {connect(api){
      move(api,pick,'gas','相分数','横拖红球改变分数')
      move(api,knob,'t','截面温度','向右拖动升温')
      tap(api,[hot,wall],'投影','点击切换图表',projection)
    },set(v,s){
      const at=xyz(s.u,s.p,v.t),flat=[-1.797,at[1],at[2]]
      pick.position.set(...at);projected.position.set(...flat)
      tie(xyz(s.sat?.left??1,s.p,v.t),xyz(s.sat?.right??1,s.p,v.t))
      guide(flat,at)
      line(linspace(126,f=>.5+4*f).map(u=>xyz(u,equilibrium(v.t,u,s.sat).p,v.t)).filter(p=>p[1]<=Y(1.6)))
      knob.rotation.z=(.93-v.t)*29
      ;[v.t,s.u,s.p].forEach((n,i)=>labels[i](scalar(n,3)))
    }}
  },
})

const cycle=setup({
  id:'td-phase',title:'相邻平台的卡诺循环',camera,
  task:'固定转变物质量 1 mol，把温差由 1 K 减半。用共存平台的压强差乘转变体积求循环功，比较 W′/Q热 与 ΔT/400。',
  model:'局部模型取冷端 400 K、Δs = 50 J/(mol·K)、Δv = 0.025 m³/mol，并在小区间内视两者为常量。热端吸热用 (400 + ΔT) ΔS，斜率 2000 Pa/K。两条短边表示可逆绝热连接，纵向仅量压强差，横向仅量转变体积。白点依次通过吸热、绝热膨胀、放热和绝热压缩四段，各段用时仅供演示。',
  controls:[range('step','冷热端温差',.1,4,.1,1,'K',1),range('moles','转变物质量',.25,1.5,.05,1,'mol',2)],
  calculate:stripState,legend:keys('冷平台','循环面积','热平台'),labels:['压强差 / Pa','净功 / J','热端吸热 / kJ'],
  equation:'W′ = Δp ΔV　η = W′ / Q热',hint:'竖拖热端调温差，横拖右端改变转变量',
  presets:[.2,.5,1,4].map(step=>[step+' K',{step,moles:1}]),action:['转变减半',v=>({moles:v.moles===1?.5:1})],
  slider:{title:'温差',max:3.9,step:.1,move:q=>({step:+(.1+q).toFixed(1)})},
  chart:{title:'循环面积与供热量',xLabel:'两热源温差 / K',yLabel:'净功 / J',xTicks:[0,1,2,3,4],yTicks:[0,75,150,225,300],
    legend:['当前转变量','固定 1 mol'],note:'纵轴是功。固定温差，发生转变的物质量加倍，净功和热端吸热同时加倍。'},
  read:(v,s)=>[row('相界斜率',s.slope+' Pa/K',true),row('压强差',scalar(s.dp,0)+' Pa'),row('转变体积',scalar(s.width*1000,2)+' L'),
    row('循环净功',scalar(s.work,2)+' J'),row('热端吸热',scalar(s.qh,2)+' J'),row('冷端放热量',scalar(s.qc,2)+' J'),
    row('由功热求效率',ratio(s.efficiency,5)),row('一阶近似',ratio(s.linear,5)),row('卡诺效率',ratio(v.step/(400+v.step),5))],
  dial:(v,s)=>({indicators:[scalar(s.dp,0),scalar(s.work),scalar(s.qh*.001,3)],detail:'ΔV = '+scalar(1000*s.width,2)+' L',
    position:scalar(v.step,1)+' K',offset:v.step-.1,x:v.step,cursor:scalar(s.work,1)+' J',curves:[x=>50*v.moles*x,x=>50*x]}),
  create(b){
    sockets(b,-.604,-1.275,3.086,1.468)
    const m=moduleMeter(b,'两端温差','step','温差',true)
    windowFrame(b,-.582,.14,-.214,2.951,2.274)
    for(const x of [-1.861,.705])b.support(x,-.53,-.373)
    const anchor=[-1.823,-.695,.022],warm=lit(b,0xe85129),cool=lit(b,0x4ad6e2)
    for(let j=0;j<9;j++)b.box(2.659,.008,.01,-.54,anchor[1]+j*.214,-.18,b.chrome)
    for(let j=0;j<7;j++)b.box(.008,1.893,.01,-1.823+j*.394,.18,-.18,b.steel)
    const area=b.box(1,1,.059,0,0,0,glow(b,0xf3b536,.52))
    const rails=[warm,cool].map(m=>b.cylinder(.028,1,0,0,.031,m,'x'))
    const stop=ball(b,.096,b.brass)
    const marker=ball(b,.060,lit(b,0xfff6d6))
    let step=0,points
    function place(){
      const i=Math.floor(step),u=step-i,a=points[i],z=points[(i+1)%4]
      marker.position.set(a[0]+u*(z[0]-a[0]),a[1]+u*(z[1]-a[1]),.21)
    }
    const sides=[segment(b,.017,b.chrome),segment(b,.017,b.chrome)]
    const arrows=[warm,b.brass,cool,b.brass].map(k=>plateArrow(b,k,undefined,.019,.115))
    const label=b.screen(1.615,.31,-.613,-1.264,.787)
    marks(b,'Δp',-1.873,1.137,-.054,.315,.171)
    marks(b,'ΔV →',.417,-.852,-.06,.54,.148)
    return {connect(api){
      m.connect(api)
      if(globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches)api.setPlaying(false)
      move(api,[area,rails[0]],'step','压强差','向上拖动增大温差',true)
      move(api,[stop,rails[1]],'moles','转变量','向右拖动增加转变量')
    },set(v,s){
      const [x,y]=anchor,h=s.dp*.000214,w=s.width*63
      points=[[x,y+h,.069],[x+w,y+h,.069],[x+w,y,.069],[x,y,.069]]
      place()
      area.position.set(x+w/2,y+h/2,.008);area.scale.set(w,h,1)
      rails.forEach((o,i)=>{o.scale.y=w;o.position.set(x+w/2,i?y:y+h,.08)})
      sides.forEach((f,i)=>f(points[i],points[3-i]))
      stop.position.set(x+w,y,.137)
      arrows.forEach((arrow,i)=>{
        const a=points[i],p=points[(i+1)%4]
        const mix=t=>[a[0]+t*(p[0]-a[0]),a[1]+t*(p[1]-a[1]),.125]
        arrow(mix(.15),mix(.73))
      })
      label('循环面积',scalar(s.work,2)+' J')
      m.set(['热端 / K',scalar(400+v.step,1)],['压差 / Pa',scalar(s.dp,0)],(v.step-.1)/3.9)
    },frame(dt){
      if(!dt)return false
      step=(step+.5*dt)%4
      place()
    },reset(){step=0}}
  },
})

const switchMatter=choose(['ice','solid'],'material')
const slope=273*1.6/6000
const melt=setup({
  id:'td-phase',title:'冰的熔化线与增压',camera,
  task:'选择普通冰，让压强从参考值增加 1 MPa，再增加到 2 MPa。保持潜热和增压不变，换成体积变化符号相反的材料。',
  model:'常压附近线性近似，参考温度 273 K，L = 6000 J/mol，Δv 取 ±1.6 cm³/mol。蓝样品为普通冰，橙样品是假想材料。竖尺放大熔点变化，砝码组高度表示外加压强。不外推到其他冰晶型。',
  controls:[mode('material','选择读数',[['ice','普通冰'],['solid','假想材料']]),range('increment','外压增量',0,3,.05,1,'MPa',2)],
  calculate:meltState,legend:keys('普通冰','增压砝码','假想材料'),labels:['冰 ΔT / K','对照 ΔT / K','斜率 K/MPa'],
  equation:'ΔT ≈ (T Δv / L) Δp',hint:'竖拖砝码增压，点击两侧样品换读数',
  presets:[0,1,2,3].map(increment=>['+'+increment+' MPa',{increment}]),
  slider:{title:'压强增量',max:3,step:.05,move:increment=>({increment})},action:['换样品',switchMatter],
  chart:{title:'熔点变化的方向',xLabel:'压强增量 / MPa',yLabel:'熔点变化 / K',xTicks:[0,.5,1,1.5,2,2.5,3],yTicks:[-.24,-.12,0,.12,.24],
    legend:['普通冰','假想材料'],note:'以原熔点作零点。增压时，两种材料的摩尔体积差符号相反，所以熔点变化也相反。'},
  read:(v,s)=>[row('熔点变化',signed(s.delta,4)+' K',true),row('熔化时 Δv',signed(s.v*1e6,1)+' cm³/mol'),row('局部斜率',signed(s.slope,4)+' K/MPa'),row('反斜率',signed(1/s.slope,2)+' MPa/K'),row('新熔点',scalar(s.temperature,4)+' K'),row('原温下液减固 Δg',signed(s.energy,2)+' J/mol')],
  dial:(v,s)=>({indicators:[signed(-v.increment*slope,3),signed(v.increment*slope,3),signed(s.slope,4)],
    detail:v.material==='ice'?'普通冰 · 熔化收缩':'假想材料 · 熔化膨胀',offset:v.increment,position:scalar(v.increment)+' MPa',
    x:v.increment,cursor:signed(s.delta,4)+' K',curves:[x=>-slope*x,x=>slope*x]}),
  create(b){
    base(b,0,-1.307,0,4.18,1.894)
    b.scale(0,.161,.587,.492,2.217,['−.24','−.12','0','+.12','+.24'],4)
    marks(b,'ΔT / K',0,1.422,.561,.719,.174)
    const samples=[-1,1].map(d=>{
      const x=d*1.316
      const paint=b.paint(d<0?0x138cbb:0xec6239)
      b.cylinder(.622,.165,x,-1.161,0,b.enamel)
      b.cylinder(.531,.119,x,-1.057,0,b.steel)
      const tank=b.cylinder(.479,1.69,x,-.148,0,b.glass)
      const sample=b.mesh(new b.T.IcosahedronGeometry(.356,1),paint,x,-.371,0)
      b.cylinder(.458,.955,x,-.522,0,skin(b,d<0?0x29adce:0xff9942,.39))
      for(const y of [-.999,.691])b.ring(.485,.038,x,y,0,b.chrome,'y')
      b.cylinder(.472,.141,x,.587,0,b.rubber)
      const weight=b.cylinder(.401,1,x,.942,0,b.brass)
      const tip=b.group('熔点标志')
      b.box(.38,.036,.071,d*.467,0,.596,paint,tip)
      b.cylinder(.079,.064,d*.296,0,.608,paint,'z',tip)
      b.cylinder(.028,2.033,d*.628,.161,.57,b.steel)
      marks(b,d<0?'普通冰':'假想材料',x,1.613,0,1.184,.19)
      return {weight,body:[tank,sample],tip,d}
    })
    const display=consoleBox(b,0,-1.169,1.021,['普通冰 ΔT','增压 / MPa','对照 ΔT'])
    return {connect(api){
      move(api,samples.map(p=>p.weight),'increment','外压增量','向上拖动增加压强',true)
      samples.forEach((p,i)=>tap(api,p.body,i?'对照':'普通冰','选择材料',()=>({material:i?'solid':'ice'})))
    },set(v){
      const temp=slope*v.increment,h=.034+.24*v.increment
      for(const p of samples){
        p.weight.scale.y=h;p.weight.position.y=.667+h/2
        p.tip.position.y=.161+temp*p.d*2.217*.892/.48
      }
      ;[signed(-temp,4),scalar(v.increment),signed(temp,4)].forEach((n,i)=>display[i](n))
    }}
  },
})
export const arrange=key=>key==='cycle'?cycle:key==='melt'?melt:phase
export const showFallback=(el,key)=>fallback(el,arrange(key))
export default phase
