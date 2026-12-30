import {setup,range,mode,row,fallback} from './td-instruments.js'
import {marks,dialKnob,glow} from './td-kinetics.js'
import {tube,lit} from './td-transport-bench.js'
import {particles,randomSequence} from './td-gas-bench.js'
import {camera,keys,base,manometer,move,tap,clean,j,line,choose} from './td-first-law-bench.js'

export function pathWork({turn,progress:stroke,path,direction}){
  const straight=path==='linear',reverse=direction==='reverse'
  const progress=reverse?300-stroke:stroke
  // Three successive strokes. In the middle the piston is clamped.
  const f=Math.min(1,Math.max(0,progress/100-1))
  const v=straight?1+progress/300:progress<100?1+(turn-1)*progress/100:
    turn+(2-turn)*Math.max(0,progress/100-2)
  const p=straight?100*v:100+100*f
  const out=straight?(100+p)*(v-1)/2:100*(Math.min(v,turn)-1)+200*Math.max(0,v-turn)
  const total=straight?150:300-100*turn
  // Both directions use the same line integral, with a different lower limit.
  const u=1.5*(p*v-(reverse?400:100)),w=reverse?total-out:-out
  const vertices=straight?[[1,100],[2,200]]:[[1,100],[turn,100],[turn,200],[2,200]]
  const phases=reverse?['高压压缩','定容降压','低压压缩']:['低压膨胀','定容升压','高压膨胀']
  return {v,p,w,u,q:u-w,vertices:reverse?vertices.reverse():vertices,total:reverse?-total:total,
    phase:straight?(reverse?'直线压缩':'直线膨胀'):phases[Math.min(2,Math.floor(stroke/100))]}
}
export function loadWork({cm,p}){
  const force=5*p,delta=.005*cm*10,w=-force*cm*.01,u=-1.5*w
  return {force,delta,v:2+delta,p,w,u,q:u-w}
}
const linear=choose(['steps','linear'],'path')
const next=v=>({progress:v.progress>=300?0:100*Math.floor(1+v.progress/100)})
const preset=(turn,path='steps',direction='forward')=>({turn,path,direction,progress:300})
function rig(b,isLoad){
  const {T,box,cylinder,ring,chrome,steel,dark,brass,glass,enamel,group}=b
  base(b,0,-1.137,0,4.374,1.41)
  const a=-1.885,y=-.386,scale=isLoad?.754:1.383
  for(const [x,r] of [[a,.69],[1.242,.677]]){
    cylinder(r,.153,x,y,0,steel,'x')
    ring(r,.037,x,y,0,brass,'x')
    for(let i=0;i<8;i++)cylinder(.045,.205,x,y+.572*Math.cos(Math.PI*i/4),.572*Math.sin(Math.PI*i/4),chrome,'x',undefined,6)
    box(.26,.297,.7,x,-.929,0,enamel)
  }
  cylinder(.611,3.123,-.318,y,0,glass,'x')
  cylinder(.034,3.147,-.317,y+.447,-.447,chrome,'x')
  const gas=cylinder(.587,1,a,y,0,glow(b,0x33bbf0,.167),'x')
  const part=group('横向活塞及指针')
  cylinder(.594,.16,.076,y,0,brass,'x',part)
  cylinder(.601,.055,.05,y,0,dark,'x',part)
  cylinder(.102,1.514,.831,y,0,chrome,'x',part)
  cylinder(.21,.154,1.586,y,0,dark,'x',part)
  box(.026,.41,.036,0,-.931,.699,lit(b,0xff5437),part)
  const hot=b.paint(0xd74217)
  const hotSwitch=group('加热圈')
  for(let n=0;n<4;n++)ring(.619,.025,a+.22+.067*n,y,0,hot,'x',hotSwitch)
  const track=group('定容锁')
  box(.179,.107,.25,0,.307,.243,brass,track)
  box(.029,.169,.047,0,.204,.347,lit(b,0xf64424),track)
  cylinder(.058,.31,0,.454,.237,steel,'y',track)
  cylinder(.134,.065,0,.62,.237,dark,'y',track)
  cylinder(.038,2.971,-.302,.316,.232,chrome,'x')
  const labels=isLoad?['2','2.5','3','3.5','4']:['0','0.5','1','1.5','2']
  const lo=isLoad?2:0,hi=isLoad?4:2
  b.scale(a+scale*(lo+hi)/2,-1.136,.728,(hi-lo)*scale/.892,.232,labels)
  marks(b,'V / L',isLoad?-1.413:1.701,-1.136,.733,.399,.198)
  const needle=manometer(b,-1.563,.903,.01,300,'kPa',.413)
  tube(b,[[-1.56,.361,-.08],[-1.55,.284,-.07],[-1.572,.094,-.103]],brass,.042)
  box(2.381,.743,.464,.524,1.044,-.273,enamel)
  b.support(1.571,1.042,-.388)
  const gauge=b.screen(1.114,.501,.067,1.057,-.003)
  const knob=dialKnob(b,1.207,1.121,-.035)
  marks(b,isLoad?'外压':'定容位置',1.213,.814,-.036,.685,.157)
  const random=randomSequence(402)
  const seeds=Array.from({length:79},()=>[random(),.508*Math.sqrt(random()),random()*Math.PI*2,random()-.5,.28+.58*random()])
  const dots=particles(T,b.body,seeds.length,.037,0x50deff)
  let extent=2,speed=1,time=0
  function frame(dt){
    time+=dt*speed
    seeds.forEach(([t,r,angle,omega,d],i)=>{
      const phase=angle+omega*time
      dots.put(i,a+.125+(extent-.172)*Math.abs((2*t+d*time)%2-1),y+r*Math.cos(phase),r*Math.sin(phase))
    })
    dots.finish()
  }
  return {
    connect(api){
      if(isLoad)move(api,part,'cm','活塞','沿缸筒拖动，改变过程进度')
      else api.instrument({object:part,key:'progress',name:'活塞',hint:'沿缸筒拖动，改变过程进度',
        axis:()=>api.getValues().direction==='reverse'?[-1,0,0]:[1,0,0],
        pixels:()=>Math.min(api.canvas.clientWidth,api.canvas.clientHeight)*.35})
      move(api,knob,isLoad?'p':'turn','调节轮',isLoad?'调节负载压强':'选择定容升压体积')
      if(!isLoad)move(api,track,'turn','定容锁','拖到升压位置')
      tap(api,hotSwitch,'加热端',isLoad?'切换位移起止点':'切换直线与折线',isLoad?v=>({cm:v.cm===0?30:0}):linear)
    },
    set(v,s){
      extent=s.v*scale
      gas.position.x=a+extent/2;gas.scale.y=extent
      part.position.x=a+extent
      track.visible=!isLoad&&v.path==='steps'
      track.position.x=a+scale*(v.turn??0)
      gauge('外界功 W / J',clean(s.w))
      needle(s.p)
      hot.color.set(s.q<0?0x2275bb:0xd74217)
      hot.emissive.set(s.q<0?0x138aee:0xf32a08);hot.emissiveIntensity=.84*Math.abs(s.q)/1000
      knob.rotation.z=-4*(isLoad?v.p/250:v.turn-1)
      speed=Math.sqrt(s.p*s.v/250)
      frame(0)
    },frame,
  }
}
const common={id:'td-work',title:'活塞功与路径积分',camera,
  legend:keys('气体','活塞与限位锁','加热器'),labels:['外界功 / J','吸热 / J','内能增量 / J'],
  read:(v,s)=>[row('外界功 W',j(s.w),true),row('吸热 Q',j(s.q)),row('内能增量 ΔU',j(s.u)),row('体积',clean(s.v,3)+' L'),
    row('压强',clean(s.p)+' kPa'),row('对外功 W′',j(-s.w)),...(s.phase?[row('当前阶段',s.phase),row('全程输出',j(s.total))]:
      [row('负载力',clean(s.force,1)+' N'),row('体积变化',clean(s.delta)+' L')]),row('ΔU − Q − W',j(s.u-s.q-s.w))]}
const balance=s=>[s.w,s.q,s.u].map(n=>clean(n))
const experiment=setup({...common,
  task:'在 1、1.5、2 L 处改变压强，比较端点相同时的功和热量。先选「先升压」完成膨胀，再选「低压压回」闭合循环，核对净功。',
  model:'单原子理想气体，缓慢变化，无摩擦。每一段各占进度尺的三分之一，长度为零的水平段保持静止。刻度对应坐标，微粒和加热圈仅示意。ΔU = 3Δ(pV)/2。',
  controls:[range('turn','定容位置',1,2,.01,1.5,'L',2),mode('path','路径',[['steps','分段变压'],['linear','沿直线']]),
    mode('direction','行进方向',[['forward','正向膨胀'],['reverse','反向压缩']]),
    range('progress','过程进度',0,300,1,300,'格',0)],
  calculate:pathWork,chart:{title:'同端点的两条路径',xTicks:[1,1.25,1.5,1.75,2],yTicks:[0,50,100,150,200],
    xLabel:'体积 / L',yLabel:'压强 / kPa',legend:['选定路径','对照路径'],note:'反向时从 2 L、200 kPa 出发。定容段指针转动，功的读数保持原值。'},
  equation:'W = −∫p dV　 Q = ΔU − W',hint:'移动上方限位锁，点击加热圈切换路径',
  presets:[['先升压',preset(1)],['中间升压',preset(1.5)],['后升压',preset(2)],['直线',preset(1.5,'linear')],['低压压回',preset(2,'steps','reverse')]],
  slider:{max:300,step:1,title:'各段进度',move:progress=>({progress})},action:['下一段',next],
  dial:(v,s)=>({indicators:balance(s),detail:s.phase+' · '+clean(s.p,1)+' kPa',offset:v.progress,position:clean(s.v)+' L',
    x:s.v,cursor:clean(s.v)+' L',curves:[line(s.vertices,s.p),v.path==='steps'?x=>100*x:
      line([[1,100],[v.turn,100],[v.turn,200],[2,200]],s.v<v.turn?100:200)]}),
  create:b=>rig(b,false),
})
const loading=setup({...common,
  task:'设外压 150 kPa，拖动活塞走过 30 cm。用负载力乘位移和压强乘体积增量独立测功。',
  model:'光滑活塞横截面积 50 cm²，气体从 2 L 出发缓慢等压膨胀，压强包括全部外部负载。单原子理想气体，只计体积功。改变外压会重新选择等压初态。',
  controls:[range('cm','外移距离',0,40,.5,30,'cm',1),range('p','外压',50,250,5,150,'kPa',0)],
  calculate:loadWork,chart:{title:'等压膨胀功',xTicks:[2,2.5,3,3.5,4],yTicks:[0,50,100,150,200,250],xLabel:'体积 / L',yLabel:'压强 / kPa',
    legend:['所选压强','基准 150 kPa'],note:'阴影区间为已走过的体积。压强与该区间宽度的乘积是输出功。'},
  equation:'W = −F Δl = −p ΔV',hint:'向右拖动活塞，转动旋钮改变外压',
  presets:[['起点',{p:150,cm:0}],['半程',{p:150,cm:15}],['30 cm',{p:150,cm:30}],['加大外压',{p:200,cm:30}]],
  slider:{max:40,step:.5,title:'活塞位移',move:cm=>({cm})},action:['复测',v=>({cm:v.cm?0:30})],
  dial:(v,s)=>({indicators:balance(s),detail:clean(s.force,0)+' N · '+clean(s.delta)+' L',offset:v.cm,position:v.cm+' cm',
    x:s.v,cursor:clean(s.v)+' L',band:[2,s.v],curves:[()=>s.p,()=>150]}),create:b=>rig(b,true),
})
export const arrange=key=>key==='load'?loading:experiment
export default experiment
export const showFallback=(element,key)=>fallback(element,arrange(key))
