import {setup,range,mode,row,fallback} from './td-instruments.js'
import {marks,dialKnob,pct} from './td-kinetics.js'
import {tube,lit} from './td-transport-bench.js'
import {camera,keys,base,barrel,coil,move,tap,clean,choose,circuit,j} from './td-first-law-bench.js'
import {rotor,lift,reservoir,heatColors,heatLight,R,entropy} from './td-second-law-bench.js'

export function brakeState({brake,ratio,temp,path}){
  const gas=R*Math.log(ratio),limit=temp*gas,free=path==='free'
  const gross=free?0:limit,back=gross*brake/60
  const work=gross-back,bath=-work/temp
  const total=gas+bath
  return {gas,limit,gross,back,work,bath,total,lost:temp*total,free,share:free?1:brake/60}
}
export function inequalityState({branch,reject}){
  const q=branch==='three'?300:0,absorb=900+q
  const plus=900/600+q/450,min=300*plus
  const sum=plus-reject/300,work=absorb-reject
  return {q,absorb,plus,min,sum,work,max:absorb-min,gen:-sum,lost:reject-min,
    result:reject<min?'不可能':reject>min?'不可逆':'可逆极限'}
}

const toggle=choose(['loaded','free'],'path')
function loadRig(b){
  const {box,cylinder,brass,chrome,steel,enamel}=b
  base(b,0,-1.298,0,4.36,1.426)
  const x=-1.462
  const piston=barrel(b,{x,y:-1.161,r:.456,h:1.79,ticks:['0','1','2','3']})
  const jacket=coil(b,x,-1.11,0,.538,.237,4)
  const bath=reservoir(b,.326,-.834,-.04,1.884,0,.698)
  const wheel=rotor(b,.295,.412,.175,.517)
  box(.48,1.065,.54,.296,.046,-.278,enamel)
  const pad=b.group('制动杆')
  box(.491,.131,.212,0,0,0,steel,pad)
  cylinder(.046,.417,0,.234,0,chrome,'y',pad)
  cylinder(.118,.284,0,.359,.018,brass,'x',pad)
  const lining=b.paint(0x43251b)
  box(.382,.08,.206,0,-.086,0,lining,pad)
  const mass=lift(b,1.738,.138,.064,1.264)
  b.support(1.738,1.402,-.144)
  b.scale(1.419,.138,.182,.181,1.882/.892,['0','½','1'])
  const cord=tube(b,[[x,.755,.015],[x+.129,1.061,.008],[-1.048,1.116,.014],[-.546,.935,.071],[-.05,.828,.159]],brass,.021)
  const shaft=cylinder(.042,1,x,.802,.009,chrome)
  const belt=tube(b,[[.618,.824,.184],[.858,.944,.172],[1.168,1.072,.122],[1.694,1.273,.091]],brass,.031)
  const pipe=tube(b,[[.839,.39,.109],[1.053,.101,.059],[1.022,-.503,.035]],b.paint(0xbb4629),.048)
  const heat=b.screen(1.017,.458,x,1.216,.411)
  b.support(x,1.222,-.308)
  marks(b,'制动',.989,.768,.36,.43,.17)
  const rim=lit(b,0x4fd9ee)
  const barrier=box(.892,.045,.61,x,-.56,.013,rim)
  const pointer=b.group('制动读数')
  b.scale(.32,-1.299,.784,1.95,.209,['0','15','30','45','60'])
  cylinder(.082,.093,0,-1.259,.808,brass,'z',pointer)
  let angle=0
  return {
    connect(api){
      for(const object of [pad,pointer])api.instrument({object,name:'制动杆',hint:'横向拖动，调节制动比例',axis:[1,0,0],
        onStart:()=>api.getValues().brake,onDrag:({start,delta})=>api.applyValues({
          brake:Math.min(60,Math.max(0,Math.round(start+delta*60/(api.canvas.clientWidth*.361)))),path:'loaded'})})
      tap(api,bath.shell,'热浴开关','切换带负载和自由膨胀',toggle)
      move(api,piston.piston,'ratio','活塞','上移改变末态体积比',true)
    },
    set(v,s){
      piston.set(v.ratio/3,v.temp/300)
      jacket(s.free?0:1)
      pad.position.set(.295,s.share>0?1.099:1.208,.189)
      const top=piston.piston.position.y+.139
      shaft.scale.y=.811-top; shaft.position.y=(.811+top)/2
      shaft.visible=belt.visible=!s.free
      pad.visible=pointer.visible=cord.visible=!s.free
      pipe.visible=s.back>0
      barrier.visible=s.free
      pointer.position.x=(s.share-.5)*1.95*.892+.32
      mass.update(2*s.work/s.limit-1)
      heat('气体吸热 / J',clean(s.gross,1))
      bath.screen('制动回热 / J',clean(s.back,2))
      lining.emissive.set(0xff4114)
      lining.emissiveIntensity=s.back/2200
      angle=s.free?0:Math.log(v.ratio)*4
      wheel.rotation.z=-angle
    },frame:piston.frame,
  }
}
const brake=(n,extra={})=>({brake:n,temp:300,ratio:2,path:'loaded',...extra})
const load=setup({
  id:'td-availability',title:'等温膨胀与制动损耗',camera,legend:keys('气体','负载与制动杆','热浴'),
  task:'同样的初末态，先松开制动，再把滑块移到 20 格。比较气体吸热、回到热浴的热量和重物所得的功。最后撤去负载与热接触，改作自由膨胀。',
  model:'1 mol 理想气体。刻度为 V/V初。带负载时准静态等温，制动器耗散部分活塞功并将热量还给原热浴。每格分去 1/60。显示终态，重物高度为实得功占上限的比例。自由膨胀时制动器脱开，气体不吸热。',
  controls:[mode('path','膨胀方式',[['loaded','带制动器'],['free','向真空自由膨胀']]),range('brake','制动刻度（带载）',0,60,1,20,'格',0),range('ratio','体积比',1.2,3,.1,2,'',1),
    range('temp','温度',250,350,5,300,'K',0)],
  calculate:brakeState,chart:{title:'同端点少做的功',xTicks:[0,25,50,75,100],yTicks:[0,900,1800,2700,3600],
    xLabel:'损失占上限的比例 / %',yLabel:'功 / J',legend:['负载所得','损失的功'],note:'自由膨胀也在最右端。它和全部制动的净功相同，气体热表读数却不同。'},
  equation:'W′可逆 − W′负载 = T₀ S产生',hint:'横拖制动杆，点热浴切换自由膨胀',
  labels:['气体吸热 / J','制动回热 / J','负载功 / J'],
  presets:[['无制动',brake(0)],['三分之一',brake(20)],['一半',brake(30)],['全制动',brake(60)],['自由',brake(0,{path:'free'})]],
  slider:{max:60,step:1,title:'制动刻度',move:brake=>({brake,path:'loaded'})},action:['换路径',toggle],
  read:(v,s)=>[row('负载所得功',j(s.work),true),row('气体吸热',j(s.gross)),row('制动回热',j(s.back)),row('热浴净放热',j(s.gross-s.back)),
    row('可逆上限',j(s.limit)),row('气体熵变',entropy(s.gas,4)),row('热浴熵变',entropy(s.bath,4)),
    row('总熵产生',entropy(s.total,4)),row('少做的功',j(s.lost)),row('损失占比',pct(s.share,2))],
  dial:(v,s)=>({indicators:[s.gross,s.back,s.work].map(n=>clean(n)),detail:s.free?'无热接触 · 自由膨胀':'制动 '+pct(s.share,1)+' · '+v.temp+' K',
    offset:v.brake,position:s.free?'脱开':v.brake+' / 60',x:s.share*100,cursor:j(s.work),curves:[x=>s.limit*(1-x/100),x=>s.limit*x/100]}),
  create:loadRig,
})

const switchPipe=choose(['three','two'],'branch')
function thermalRig(b){
  const {box,cylinder,enamel,brass,chrome,steel}=b
  base(b,0,-1.321,0,4.341,1.469)
  const tanks=[],flows=[]
  const drive=rotor(b,.009,.191,.51,.447)
  box(.983,.965,.762,0,.156,-.016,enamel)
  b.support(0,.106,-.191)
  const needle=b.display(0,-.899,.214,1.208,.517)
  b.support(0,-.775,-.219)
  const valve=dialKnob(b,1.488,-.737,.285)
  box(1.017,.9,.72,1.488,-.791,-.109,enamel)
  marks(b,'排热量',1.488,-1.091,.287,.632,.164)
  for(const [i,[x,y,color]] of [[-1.456,.933,0],[-1.456,-.611,2],[1.456,.933,1]].entries()){
    const tank=reservoir(b,x,y,-.14,1.06,color,.837)
    b.support(x,y,-.409)
    const coords=[[x*.65,y,.011],[x*.529,y,.059],[x*.469,y*.576+.047,.109],[x*.311,y*.289+.094,.093]]
    flows.push(circuit(b,i===2?coords.reverse():coords,b.paint(heatColors[color]),heatLight[color],3,.053))
    tanks.push(tank)
  }
  cylinder(.071,.911,1.471,.082,0,chrome)
  const lever=b.group('中间支路')
  lever.position.set(-.746,-.561,.155)
  cylinder(.046,.331,0,.117,0,brass,'y',lever)
  cylinder(.101,.168,0,.301,0,steel,'z',lever)
  let rates=[]
  return {
    connect(api){
      move(api,valve,'reject','冷端阀门','横拖改变冷端排热')
      move(api,drive,'reject','飞轮','横拖改变排热量')
      tap(api,tanks[1].shell,'中间热库','接通或断开 450 K 支路',switchPipe)
      tap(api,lever,'支路手柄','切换两库与三库',switchPipe)
    },
    set(v,s){
      rates=[900,s.q,v.reject]
      lever.rotation.z=s.q?0:Math.PI/2
      valve.rotation.z=-4.7*(v.reject-350)/500
      tanks.forEach((tank,i)=>tank.screen([600,450,300][i]+' K / J',(i===2?'−':rates[i]?'+':'')+rates[i]))
      needle('输出功 / J',clean(s.work,0))
    },
    frame(dt){
      drive.rotation.z-=dt*1.84
      flows.forEach((draw,i)=>draw(dt,rates[i]/500))
    },
  }
}
const cycle=setup({
  id:'td-availability',title:'三热库循环量热台',camera,legend:keys('300 K 排热','450 K 支路','600 K 吸热'),
  task:'调节排热阀，找到克劳修斯和为零的位置。保持两笔吸热不变，再多排 60 J。断开 450 K 热库，重新确定最低排热量。',
  model:'按工质吸热为正逐项计入温度。整圈内能变化为零，轴功等于净吸热。申报值可以违反克劳修斯不等式。此时负的计算结果表示假设不可能。',
  controls:[mode('branch','热库连接',[['three','三热库'],['two','两热库']]),range('reject','向冷端排热',350,850,5,710,'J',0)],
  calculate:inequalityState,chart:{title:'每一笔热都除以自己的温度',xTicks:[350,450,550,650,750,850],yTicks:[-1.5,-1,-.5,0,.5,1],
    xLabel:'排热大小 / J',yLabel:'克劳修斯和 / (J/K)',legend:['代数和','可逆界限'],note:'曲线在零线上方意味着整圈总熵会减少。找交点即可确定最低排热。'},
  equation:'I = Σ Qᵢ / Tᵢ ≤ 0',hint:'点黄铜色热库换支路，拖右下旋钮调排热',
  labels:['代数和 / (J/K)','输出功 / J','最大功 / J'],
  presets:[['两库',{reject:540,branch:'two'}],['三库极限',{reject:650,branch:'three'}],['多排 60 J',{reject:710,branch:'three'}],['少排 10 J',{reject:640,branch:'three'}]],
  slider:{max:500,step:5,title:'冷端排热',move:x=>({reject:x+350})},action:['换支路',switchPipe],
  read:(v,s)=>[row('克劳修斯和',entropy(s.sum,4),true),row('600 K 项',entropy(1.5,4)),row('450 K 项',entropy(s.q/450,4)),row('300 K 项',entropy(-v.reject/300,4)),
    row('最低排热',j(s.min)),row('输出功',j(s.work)),row('最大输出',j(s.max)),row('计算总熵变',entropy(s.gen,4)),row('判据',s.result)],
  dial:(v,s)=>({indicators:[clean(s.sum,3),clean(s.work,0),clean(s.max,0)],detail:(s.q?'三库':'两库')+' · '+s.result,offset:v.reject-350,
    position:v.reject+' J',x:v.reject,cursor:entropy(s.sum),curves:[x=>s.plus-x/300,()=>0]}),
  create:thermalRig,
})
export const arrange=key=>key==='cycle'?cycle:load
export default load
export const showFallback=(element,key)=>fallback(element,arrange(key))

