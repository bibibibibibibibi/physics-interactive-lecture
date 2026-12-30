import {transportState} from '../thermodynamics/transport.js'
import {setup,fallback,range,row} from './td-instruments.js'
import {particles,randomSequence,scientific} from './td-gas-bench.js'
import {glow,marks} from './td-kinetics.js'
import {frontCamera,meter,lit,segment,roundOff} from './td-transport-bench.js'

const molarMass=.028,R=8.314462618,cv=2.5*R/molarMass
export function exchangeState(values){
  const state=transportState(values)
  const n=values.density*1e25,rho=n*molarMass/6.02214076e23
  const eta=state.diffusion===null?null:rho*state.diffusion
  return {...state,rho,cv,pressure:n*1.380649e-26*values.temperature,eta,
    kappa:eta===null?null:eta*cv*.001,flux:n*state.speed/4,
    baseline:transportState({...values,density:2.4}).slope}
}
const initial={density:2.4,temperature:300,diameter:.35,gap:20,time:2}
const reference=exchangeState(initial)
const fmt=(v,d=2,unit='')=>v===null?'—':v.toFixed(d)+unit
const pressureChange=v=>({density:v.density>1.2?1.2:2.4})
const experiment=setup({
  id:'td-exchange',title:'跨层交换与输运系数',camera:frontCamera,
  task:'先只把数密度从 2.4 减至 1.2，比较均方位移斜率和三个系数。再等压升温，最后把间隙缩到 0.1 μm，检查公式能否继续用。',
  model:'近似氮气的硬球模型，摩尔质量 28 g/mol，平动与转动参与。估算 D = v̄λ/3，η = ρD，κ = ηcᵥ。均方位移沿平行于板的一个坐标计算。中间网格是过面位置，颜色表示上一次交换能量的一侧。采用各向同性过面余弦分布，飞行按演示尺度慢放，板距和轨迹分别压缩。Kn ≥ 0.1 时暂停体相预测，图中显示到壁面的路径，不模拟具体的气壁散射。',
  legend:[{label:'上侧分子',color:'#ff9457'},{label:'下侧分子',color:'#32dffc'},{label:'交换截面',color:'#b3f5bd'}],
  controls:[range('density','数密度 n',.1,5,.1,2.4,'×10²⁵ m⁻³',1),range('temperature','温度 T',200,800,10,300,'K',0),
    range('diameter','硬球直径 d',.2,.5,.01,.35,'nm',2),range('gap','板间隙 L',.1,50,.1,20,'μm',1),
    range('time','观察时间 t',.2,5,.1,2,'μs',1)],
  calculate:exchangeState,
  read:(v,s)=>[row('扩散系数',s.diffusion===null?'需考虑壁面':fmt(s.diffusion,3,' μm²/μs'),true),
    row('黏度 η',fmt(s.eta,3,' μPa·s')),row('热导率 κ',fmt(s.kappa,3,' mW/(m·K)')),
    row('平均自由程',fmt(s.lambda,4,' μm')),row('克努森数 Kn',s.kn.toPrecision(4)),
    row('斜率 2D',fmt(s.slope,2,' μm²/μs')),row('一维均方位移',fmt(s.msd,2,' μm²')),
    row('压强 p',s.pressure.toFixed(2)+' kPa'),row('质量密度',s.rho.toFixed(4)+' kg/m³'),
    row('平均速率',s.speed.toFixed(1)+' m/s'),row('单侧通量估计',scientific(s.flux,2)+' m⁻²s⁻¹'),
    row('模型范围',s.kn<.1?'体相粗估 · 无漂移':'切换到 3.7 壁面模型')],
  chart:{title:'一维均方位移',xTicks:[0,1,2,3,4,5],yTicks:[0,40,80,120,160],xLabel:'时间 / μs',yLabel:'⟨Δx²⟩ / μm²',
    legend:['当前数密度','固定 n = 2.4 × 10²⁵ m⁻³'],note:'斜率等于 2D。参考线保留当前温度、直径与间隙。Kn 达到 0.1 的曲线不再外推。'},
  equation:'D ≈ v̄λ / 3 · η ≈ ρD',hint:'拖动上板调间隙，转动旋钮调数密度',
  labels:['D / (μm²/μs)','η / μPa·s','κ / (mW/m·K)'],
  presets:[['初始值',initial],['密度减半',{...initial,density:1.2}],['等压升温',{...initial,density:1.2,temperature:600}],
    ['缩小间隙',{...initial,density:1.2,gap:.1}]],
  slider:{max:4.8,step:.1,title:'观察时间',move:t=>({time:roundOff(t+.2)})},action:['换密度',pressureChange],
  dial:(v,s)=>({
    indicators:[fmt(s.diffusion),fmt(s.eta),fmt(s.kappa)],
    detail:'Kn = '+s.kn.toPrecision(3)+(s.diffusion===null?' · 需计壁面':' · 体相估算'),
    offset:roundOff(v.time-.2),position:'t = '+v.time.toFixed(1)+' μs',x:v.time,
    cursor:s.msd===null?'暂停体相预测':fmt(s.msd,1,' μm²'),
    ceiling:40*Math.ceil(5*Math.max(1,s.slope??0,s.baseline??0)/40),
    curves:[s.slope,s.baseline].map(k=>t=>k===null?null:k*t),
  }),
  create(b) {
    const {T,group,box,cylinder,chrome,steel,enamel,dark,brass,bolt,support}=b
    const chamber=group('两壁和交换截面')
    const x0=-.493
    chamber.position.set(x0,0,0)
    const m=meter(b,1.711,'数密度 n')
    for(const d of [-1,1]){
      support(x0+1.463*d,1.28,-.724,.069)
      cylinder(.122,.097,1.463*d,1.31,-.724,brass,'y',chamber)
      box(.094,2.48,.11,1.46*d,-.11,-.856,enamel,chamber)
    }
    box(2.972,2.611,.068,0,-.024,-.875,dark,chamber)
    const mesh=glow(b,0x83efd4,.24)
    box(2.935,.01,1.497,0,0,0,mesh,chamber)
    for(let j=-6;j<=6;j++)box(.006,.01,1.481,.225*j,0,0,mesh,chamber)
    for(let j=-3;j<=3;j++)box(2.915,.01,.006,0,0,.238*j,mesh,chamber)
    const green=lit(b,0x84ebcb)
    box(2.935,.018,.017,0,0,.754,green,chamber)
    const plates=[1,-1].map(d=>{
      const plate=group(d>0?'上壁':'下壁',chamber)
      const paint=b.paint(d>0?0xb54c27:0x237fae)
      box(3.106,.204,1.642,0,0,0,paint,plate)
      box(3.113,.037,1.657,0,-d*.121,0,chrome,plate)
      for(const side of [-1,1]){
        cylinder(.131,.316,1.466*side,0,-.725,brass,'y',plate)
        bolt(1.428*side,0,.827,plate)
      }
      for(let j=-3;j<=3;j++)box(.18,.019,1.471,j*.371,d*.11,0,steel,plate)
      marks(b,d>0?'上层   ↓':'下层   ↑',0,0,.836,1.024,.161,plate)
      return plate
    })
    const read=b.display(x0,-1.335,.715,1.348,.251)
    box(2.31,.445,.663,0,-1.346,.277,enamel,chamber)
    for(const d of [-1,1])bolt(d*1.059,-1.329,.621,chamber)
    const draw=randomSequence(3627)
    const beams=[0xff8c43,0x23d7ff].map((color,index)=>{
      const d=index?-1:1
      const cloud=particles(T,chamber,88,.032,color)
      const paint=glow(b,color,.38)
      const trails=Array.from({length:88},(_,j)=>{
        // Incoming directions are sampled by crossing flux: P(μ ≤ x) = x².
        const mu=Math.sqrt(draw()),lateral=Math.sqrt(1-mu*mu),phi=2*Math.PI*draw()
        return {mu,dx:lateral*Math.cos(phi),dz:lateral*Math.sin(phi),
          x:draw()*2.14-1.07,z:draw()*.82-.41,t:draw(),tail:j<20?segment(b,.007,paint,chamber):null}
      })
      return {d,cloud,trails}
    })
    let half=.9,span=.4,N=1,t=0,rate=1
    function advance(dt){
      t+=dt*rate
      for(const {d,cloud,trails} of beams){
        for(let i=0;i<N;i++){
          const v=trails[i],f=(t+v.t)%1
          const a=Math.min(.348,span)
          const h=Math.min(half,v.mu*span)
          const x=v.x+v.dx*a*(2*f-1),z=v.z+v.dz*a*(2*f-1),y=d*h*(1-2*f)
          cloud.put(i,x,y,z)
        }
        cloud.finish(N)
      }
    }
    return {
      connect(api){
        api.instrument({key:'density',object:m.wheel,name:'进气调节轮',hint:'增减数密度',pixels:()=>api.canvas.clientWidth*.37})
        api.instrument({key:'gap',object:plates[0],name:'间隙调节板',hint:'上下移动改变间隙',axis:[0,1,0],pixels:()=>api.canvas.clientHeight*.34})
        api.instrument({object:plates[1],name:'下板',hint:'对比两组数密度',onClick:()=>api.applyValues(pressureChange(api.getValues()))})
      },
      set(v,s){
        m.high('自由程 / μm',s.lambda.toFixed(4))
        m.low('Kn',s.kn.toPrecision(3))
        m.wheel.rotation.z=-(v.density-2.4)*1.44
        read('板间隙 L / μm',v.gap.toFixed(1)+(s.diffusion===null?'  ·  壁面影响':'  ·  体相'))
        half=.235+.62*Math.log1p(v.gap*10)/Math.log(501)
        plates[0].position.y=half+.14
        plates[1].position.y=-half-.14
        N=Math.max(4,Math.round(v.density*17))
        span=s.diffusion===null?half*10:Math.min(1.05,.486*Math.sqrt(s.lambda/reference.lambda))
        rate=.57*s.speed/reference.speed
        for(const {d,trails} of beams)trails.forEach(({mu,x,z,dx,dz,tail},i)=>{
          if(!tail)return
          const h=Math.min(half,span*mu),a=Math.min(.348,span)
          tail([x-a*dx,d*h,z-a*dz],i<N?[x+a*dx,-d*h,z+a*dz]:[x-a*dx,d*h,z-a*dz])
        })
        advance(0)
      },
      frame:advance,reset(){t=0},
    }
  },
})
export default experiment
export const showFallback=element=>fallback(element,experiment)

