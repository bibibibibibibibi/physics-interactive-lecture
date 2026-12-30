import {setup,range,mode,row,fallback} from './td-instruments.js'
import {particles,randomSequence} from './td-gas-bench.js'
import {marks,glow,dialKnob} from './td-kinetics.js'
import {tube} from './td-transport-bench.js'
import {camera,keys,base,manometer,steamWheel,move,tap,clean,j,choose} from './td-first-law-bench.js'

const R=8.314462618
export function expansionEnd(volume,a,wall){
  // One mole. At each endpoint V is read in L, p in kPa, a in Pa m^6/mol^2.
  const c=20,total=1+volume,interaction=1000*a*(1-1/total)
  const drop=interaction/(c+wall),t=300-drop
  const p0=R*300-1000*a,p=R*t/total-1000*a/(total*total)
  return {total,p0,p,t,ratio:p/p0,drop,interaction,wallEnergy:-wall*drop,gasEnergy:interaction-c*drop,
    inferred:volume===0?null:(c+wall)*drop/(1000*(1-1/total))}
}
export function jouleState({volume,a,wall,valve}){
  const end=expansionEnd(volume,a,Number(wall))
  const open=valve==='after'
  return {...end,open,left:open?end.p:end.p0,right:open?end.p:0,temp:open?end.t:300}
}
const switchValve=choose(['before','after'],'valve')
const picks=[
  ['等大双室',{valve:'after',volume:1,a:0,wall:'0'}],['大空腔',{valve:'after',volume:2,a:0,wall:'0'}],
  ['有吸引力',{valve:'after',volume:1,a:.2,wall:'0'}],['接入水浴',{valve:'after',volume:1,a:.2,wall:'4000'}],
]
function rig(b){
  const {T,box,cylinder,ring,chrome,steel,brass,dark,glass,group}=b
  const left=-1.148,y=-.39,length=.928
  base(b,0,-1.253,.012,4.359,1.67)
  const bath=box(4.224,.735,1.49,0,-.798,0,glow(b,0x349ae8,.169))
  for(const i of [-1,1]){
    box(4.291,.76,.038,0,-.793,.76*i,glass)
    box(.036,.764,1.53,2.13*i,-.793,0,glass)
    box(4.302,.033,.057,0,-.407,.766*i,chrome)
    box(.044,.047,1.541,2.129*i,-.407,0,chrome)
  }
  const tanks=[left,.476].map((x,i)=>{
    const g=group(i?'真空接收室 B':'储气室 A')
    const shell=cylinder(.506,1,x,y,0,glass,'x',g)
    const ends=[-1,1].map(d=>{
      const cap=group('刚性端盖',g)
      cylinder(.555,.092,0,y,0,steel,'x',cap)
      ring(.539,.035,-.054*d,y,0,brass,'x',cap)
      box(.143,.301,.632,0,-1.026,0,dark,cap)
      for(const k of [-1,1])for(const h of [-1,1])cylinder(.035,.128,0,y+.315*k,.311*h,chrome,'x',cap,6)
      return cap
    })
    return {g,shell,ends}
  })
  cylinder(.094,.91,-.204,y,0,brass,'x')
  cylinder(.148,.324,-.198,y,0,steel,'x',undefined,6)
  cylinder(.06,.56,-.195,-.023,0,chrome)
  cylinder(.095,.396,-.195,.279,.148,brass,'z')
  const handle=steamWheel(b,-.195,.278,.39,.254)
  const needles=[left,.879].map(x=>{
    tube(b,[[x,.568,-.143],[x,.311,-.096],[x,.096,0]],brass,.044)
    return manometer(b,x,.816,-.038,3,'MPa',.405)
  })
  const thermometer=b.display(-.17,1.271,.207,.94,.393)
  b.support(-.207,1.142,-.386,.057)
  const knob=dialKnob(b,1.719,-1.177,.867)
  marks(b,'A　1 L',left,-1.22,.887,.9,.216)
  const indicator=b.screen(1.218,.298,.312,-1.188,.884)
  const random=randomSequence(416)
  const n=135,atoms=particles(T,b.body,n,.043,0x5ee6ff)
  const seed=Array.from({length:n},()=>[random(),random()*2*Math.PI,Math.sqrt(random())*.421,.2+random()*.84,random()-.5])
  let t=0,count=n,w=1,speed=1
  function frame(dt){
    t+=dt*speed
    seed.forEach(([u,phi,r,v,spin],i)=>{
      const right=i>=count
      const min=right ? .155:left-length/2
      const x=min+.071+((right?w:length)-.142)*Math.abs(1-(t*v+u*2)%2)
      atoms.put(i,x,y+r*Math.cos(phi+spin*t),r*Math.sin(phi+spin*t))
    })
    atoms.finish()
  }
  return {
    connect(api){
      tap(api,handle,'连通阀','切换开阀前与平衡后',switchValve)
      move(api,tanks[1].ends[1],'volume','接收室端盖','在实验前改变接收室体积')
      move(api,knob,'a','吸引参数旋钮','调节吸引参数')
      tap(api,bath,'水浴','接入或隔离水浴',choose(['0','4000'],'wall'))
    },
    set(v,s){
      w=v.volume*length
      tanks.forEach(({shell,ends},i)=>{
        shell.scale.y=i?w:length
        shell.position.x=i?.155+w/2:left
        ends.forEach((end,k)=>{end.position.x=shell.position.x+shell.scale.y*(k-.5)})
      })
      count=s.open?Math.round(n/s.total):n
      speed=Math.sqrt(s.temp/300)
      handle.rotation.z=s.open?-1.85:0
      knob.rotation.z=-14*v.a
      bath.material.opacity=v.wall==='0'?.028:.329
      thermometer('平衡温度 / K',clean(s.temp,3))
      needles[0](s.left/1000);needles[1](s.right/1000)
      indicator('B　体积 / L',clean(v.volume,2))
      frame(0)
    },frame,
  }
}
function make(real){
  return setup({
    id:'td-joule',title:'焦耳双室自由膨胀仪',camera,
    task:real?'先隔热，选择吸引参数 0.20，比较空室为 1 L 与 2 L 的末温。接入水浴后复测，解释温降为何难以检出。':
      '使右室真空，切换红色阀轮前后的平衡状态。改变空室大小，按两只压力表核对末压与初压之比。',
    model:'1 mol 气体初态 1 L、300 K。刚性容器，整套装置绝热。Uₘ = 20 T − a/Vₘ，p = RT/Vₘ − a/Vₘ²，代入国际单位。a = 0 给出理想模型。水浴初温相同。图中各点是独立试验的末态，压力表和示踪粒子仅显示阀门前后两次平衡，不给自由膨胀安排一条准静态路径。',
    legend:keys('两室气体','阀体','连通阀轮'),
    controls:[mode('valve','读取状态',[['after','开阀并平衡后'],['before','开阀前']]),range('volume','右室初始真空体积',.5,2,.05,1,'L',2),
      range('a','吸引参数 a',0,.3,.01,real?.2:0,'Pa·m⁶/mol²',2),mode('wall','器壁与水浴热容',[['0','隔离'],['4000','4000 J/K']])],
    calculate:jouleState,
    read:(v,s)=>[row('平衡温度',clean(s.temp,4)+' K',true),row('左室压强',clean(s.left,2)+' kPa'),row('右室压强',clean(s.right,2)+' kPa'),
      row('左室与初压之比',clean(s.left/s.p0,5)),row('温度变化',clean(s.temp-300,4)+' K'),
      row('相互作用能增量',j(s.open?s.interaction:0)),row('气体内能变化',j(s.open?s.gasEnergy:0)),
      row('器壁和水浴吸热',j(s.open?s.wallEnergy:0)),row('边界功','0.00 J'),row('末温反算 a',s.open?clean(s.inferred,3)+' Pa·m⁶/mol²':'等候开阀')],
    chart:real?{title:'平衡后的降温量',xTicks:[0,.5,1,1.5,2],yTicks:[0,2,4,6,8,10],xLabel:'真空室体积 / L',yLabel:'初温减末温 / K',
      legend:['当前装置','气体单独隔热'],note:'每一点都从 300 K 出发。接入水浴时气体和水浴有共同末温。'}:
      {title:'平衡后的压强比',xTicks:[0,.5,1,1.5,2],yTicks:[0,.25,.5,.75,1],xLabel:'真空室体积 / L',yLabel:'末压 / 初压',
        legend:['当前模型','理想气体'],note:'横轴改变的是试验前空室的体积。连线将一组末态相连，只用于比较。'},
    labels:['A / MPa','B / MPa','温度 / K'],equation:'ΔU气 ＋ ΔU壁 = 0',hint:'点击阀轮切换状态，拖动右端盖选体积',
    presets:picks,slider:{max:30,step:1,title:'右室体积',move:i=>({volume:(i+10)/20})},action:['切换阀门',switchValve],
    dial:(v,s)=>({indicators:[clean(s.left/1000,3),clean(s.right/1000,3),clean(s.temp,3)],detail:(s.open?'开阀后':'开阀前')+(+v.wall?' · 含水浴':' · 隔热'),
      offset:v.volume*20-10,position:'B '+clean(v.volume,2)+' L',x:v.volume,cursor:real?'末态 ↓ '+clean(s.drop,3)+' K':'末态 '+clean(s.ratio,3),
      curves:real?[x=>expansionEnd(x,v.a,+v.wall).drop,x=>expansionEnd(x,v.a,0).drop]:
        [x=>expansionEnd(x,v.a,+v.wall).ratio,x=>1/(1+x)]}),create:rig,
  })
}
const experiment=make(false),attraction=make(true)
export const arrange=key=>key==='attraction'?attraction:experiment
export default experiment
export const showFallback=(element,key)=>fallback(element,arrange(key))
