import {setup,range,mode,row,fallback} from './td-instruments.js'
import {marks,dialKnob,pct} from './td-kinetics.js'
import {camera,keys,base,move,tap,clean,choose,circuit,j,manometer} from './td-first-law-bench.js'
import {sign,reservoir,rotor,heatColors,heatLight} from './td-second-law-bench.js'

export function comparisonState({output,cold,caseId}){
  const [hot,q]=caseId==='design'?[500,600]:[600,1000]
  const eta=output/q,limit=1-cold/hot,work=output-q*limit
  const coldLimit=hot*(1-eta)
  return {hot,q,eta,limit,coldLimit,work,deltaH:0,deltaC:-work,upper:[q,q],lower:[q-output,q*cold/hot],
    result:work>1e-7?'超过上限':work< -1e-7?'低于上限':'可逆极限'}
}
const balance=()=>({caseId:'class',cold:300,output:500})
// Left and right needles share an efficiency scale. The working fluid is
// cyclic in both machines. The cold line conducts the unmatched heat.
function comparisonRig(b){
  const {box,cylinder,enamel,brass,chrome}=b
  base(b,0,-1.295,0,4.325,1.532)
  const instruments=[],wheels=[],knobs=[],flows=[]
  for(const side of [-1,1]){
    const x=side*1.338
    box(1.106,1.785,.837,x,-.307,-.154,enamel)
    b.support(x,.353,-.398)
    cylinder(.093,.525,x,.594,0,brass)
    instruments.push(manometer(b,x,1.007,.132,100,'%',.494))
    wheels.push(rotor(b,x,-.063,.393,.426))
    box(1.115,.618,.316,x,-.894,.384,b.steel)
    knobs.push(dialKnob(b,x-.214,-.879,.554))
    marks(b,side<0?'效率':'冷温',x+.237,-.87,.546,.397,.204)
    for(const p of [0,1]){
      const dir=p===0?1:-1
      const coords=[[0,.275+dir*.76,-.21],[.448*side,.219+dir*.782,-.209],
        [.676*side,.139+dir*.677,.024],[.741*side,.041+dir*.328,.036],[1.023*side,-.044+dir*.256,.069]]
      flows.push(circuit(b,side*dir<0?coords:coords.reverse(),b.paint(heatColors[p]),heatLight[p],5,.052))
    }
    marks(b,side<0?'申报 A':'可逆 B',x,.53,.318,.681,.179)
  }
  b.support(0,1.191,-.346)
  const upper=reservoir(b,0,1.095,-.041,1.096,0,.677)
  const lower=reservoir(b,0,-.869,-.041,1.096,1,.649)
  cylinder(.06,2.586,0,-.113,-.001,chrome,'x')
  for(const x of [-.67,.67])cylinder(.108,.089,x,-.113,-.001,brass,'x')
  const shaft=b.group('轴功表')
  box(1.106,.742,.451,0,.036,.22,enamel,shaft)
  const output=b.screen(.958,.539,0,.036,.519,shaft)
  let rates=[]
  return {
    connect(api){
      for(const object of [wheels[0],knobs[0]])move(api,object,'output',object===wheels[0]?'驱动轮':'效率旋钮','改变申报机的输出功')
      move(api,knobs[1],'cold','冷端温度','改变冷源温度，观察可逆机的效率')
      tap(api,shaft,'轴功表','恢复两机配平示例',balance)
      tap(api,upper.shell,'热端条件','切换热源和每圈输入',choose(['class','design'],'caseId'))
    },
    set(v,s){
      instruments[0](s.eta*100)
      instruments[1](s.limit*100)
      knobs[0].rotation.z=-4.71*(v.output-200)/400
      knobs[1].rotation.z=-4.71*(v.cold-250)/100
      upper.screen('热源 / K',s.hot)
      lower.screen('冷源 / K',v.cold)
      output('剩余功 / J',sign(s.work,1))
      rates=[s.upper[0],s.lower[0],s.upper[1],s.lower[1]]
    },
    frame(dt){
      flows.forEach((flow,i)=>flow(dt,rates[i]/700))
      wheels[0].rotation.z-=dt*1.4
      wheels[1].rotation.z+=dt*1.4
    },
  }
}
const comparison=setup({
  id:'td-limit',title:'可逆机与效率上限',camera,legend:keys('冷源','配对机组','高温端'),
  task:'两机与热源交换等量的热。右机可逆倒转。横拖左轮调节效率，找出冷端净热量和轴功同时为零的位置。再验算取热 600 J 输出 260 J 的设计。',
  model:'待验机按申报值工作，只作逻辑检验。两机的高温端热量相消，轴上剩余功若为正，只可能从单一冷源取得。低于上限也仅表示通过这项检验。',
  controls:[mode('caseId','热端条件',[['class','600 K · 1000 J'],['design','500 K · 600 J']]),
    range('output','左机输出功',200,600,1,450,'J',0),range('cold','冷源温度',250,350,1,300,'K',0)],
  calculate:comparisonState,chart:{title:'效率与剩余功',xTicks:[0,20,40,60,80,100],yTicks:[-600,-300,0,300,600,900],
    xLabel:'左机效率 / %',yLabel:'功 / J',legend:['净功','配平线'],note:'横轴用申报输出除以取热量。降温时，可逆效率升高，交点右移。'},
  equation:'W′ = Qₕ (η − η可逆)',hint:'左轮调效率，右下旋钮调温，点功表配平',
  labels:['左机效率','可逆效率','剩余功 / J'],
  presets:[45,50,55].map(p=>[p+'%',{...balance(),output:10*p}]).concat([['设计值',{caseId:'design',cold:300,output:260}],['降温',{caseId:'design',cold:283,output:260}]]),
  slider:{max:400,step:1,title:'调节效率',move:x=>({output:x+200})},action:['配平示例',balance],
  read:(v,s)=>[row('净输出功',j(s.work),true),row('申报效率',pct(s.eta,2)),row('可逆效率',pct(s.limit,2)),
    row('热源增量',j(s.deltaH)),row('冷源增量',j(s.deltaC)),row('可逆机耗功',j(s.limit*s.q)),row('冷源温度上限',clean(s.coldLimit,2)+' K'),row('判据',s.result)],
  dial:(v,s)=>({indicators:[pct(s.eta,2),pct(s.limit,2),sign(s.work,1)],detail:s.result+' · '+v.cold+' K',offset:v.output-200,
    position:pct(s.eta,2),x:s.eta*100,cursor:j(s.work),curves:[x=>s.q*(x/100-s.limit),()=>0]}),
  create:comparisonRig,
})

// The through-flow is an entropy per cycle. A common scale factor cancels
// from each of the two inverse temperature measurements.
export function cascadeState({caseId,fraction}){
  const [hot,q]=caseId==='equal'?[900,900]:[600,1200],cold=300
  const mid=cold+(hot-cold)*fraction/100,m=q*mid/hot,c=m*cold/mid
  const a=q-m,b=m-c
  return {hot,cold,q,mid,m,c,a,b,eta1:a/q,eta2:b/m,eta:(a+b)/q,fromHot:hot*m/q,fromCold:cold*m/c,
    equal:100*(Math.sqrt(hot*cold)-cold)/(hot-cold)}
}
const switchHot=choose(['class','equal'],'caseId'),switchRoom=choose(['cold','hot'],'room')
function twoStage(b,pump){
  const {box,brass,enamel,chrome,steel}=b
  base(b,0,-1.28,0,4.39,1.417)
  const wheels=[],flows=[],faces=[]
  const baths=pump?[-1.439,1.439]:[-1.402,0,1.402]
  baths.forEach((x,i)=>{
    const p=i===0?0:i===baths.length-1?1:2
    b.support(x,.844,-.369)
    const tank=reservoir(b,x,.952,0,pump?1.221:1.021,p,.816)
    faces.push(tank)
  })
  for(const x of pump?[0]:[-.701,.701]){
    box(.889,.945,.817,x,-.209,-.065,enamel)
    box(.75,.647,.586,x,-.924,-.026,steel)
    wheels.push(rotor(b,x,-.177,.515,.441))
    for(const side of [-1,1]){
      const p=pump?Number(side>0):x*side>0?(x<0?0:1):2
      const points=[[x+side*(pump?1.44:.701),.573,.064],[x+side*(pump?1.33:.581),.199,.099],
        [x+side*.583,-.081,.152],[x+side*.39,-.086,.073]]
      flows.push(circuit(b,(pump?side<0:side>0)?points.reverse():points,b.paint(heatColors[p]),heatLight[p],5))
    }
  }
  const a=pump?1.464:1.638
  for(const s of [-1,1]){
    b.support(s*a,-.564,-.181)
    box(.883,.761,.743,s*a,-.816,-.01,enamel)
    for(const t of [-1,1])b.bolt(s*a+t*.354,-.527,.367)
  }
  const knob=dialKnob(b,-a,-.734,.38)
  marks(b,pump?'输入功率':'中间温度',-a,-1.072,.38,.693,.179)
  const gauge=b.screen(.789,.532,a,-.823,.418)
  if(!pump){
    b.cylinder(.059,2.39,.182,-.209,-.027,chrome,'x')
    b.cylinder(.126,.259,0,-.209,-.027,brass,'x')
  }else{
    circuit(b,[[-1.383,-.549,.061],[-.965,-.839,.113],[-.498,-.829,.098],[-.224,-.71,.063]],brass,0xffcf64,4, .033)(0)
    marks(b,'压缩机',0,-.927,.309,.628,.179)
  }
  const screens=pump?[]:[-.701,.701].map(x=>b.screen(.761,.353,x,-.922,.307))
  let speed=[]
  return {
    connect(api){
      move(api,knob,pump?'power':'fraction',pump?'电表旋钮':'中间旋钮',pump?'改变电功率':'移动中间温度')
      move(api,wheels[0],pump?'power':'fraction','飞轮','横向拖动调节')
      tap(api,faces[0].shell,'热端',pump?'切换供热与制冷':'在两组温度之间切换',pump?switchRoom:switchHot)
    },
    set(v,s){
      if(pump){
        faces[0].screen('300 K / kW','3.00')
        faces[1].screen('270 K / kW',clean(s.c))
        gauge(v.room==='cold'?'制冷 COP':'供热 COP',clean(s.cop))
        knob.rotation.z=-4.7*(v.power-.2)
        speed=[s.h/2,s.c/2]
      }else{
        const temperatures=[s.hot,s.mid,s.cold]
        temperatures.forEach((t,i)=>faces[i].screen(clean(t,1)+' K / J',clean([s.q,s.m,s.c][i],1)))
        gauge('总功 / J',clean(s.a+s.b,0))
        screens[0]('上级功 / J',clean(s.a,1))
        screens[1]('下级功 / J',clean(s.b,1))
        knob.rotation.z=-4.7*v.fraction/100
        speed=[s.q,s.m,s.m,s.c].map(n=>n/750)
      }
    },
    frame(dt){
      flows.forEach((draw,i)=>draw(dt,speed[i]))
      wheels.forEach((w,i)=>{w.rotation.z+=dt*(pump?1.87:-1.87*speed[i*2])})
    },
  }
}

const equalEfficiency=v=>({fraction:+cascadeState(v).equal.toFixed(2)})
const scale=setup({
  id:'td-limit',title:'两级可逆机与温标',camera,legend:keys('冷库','中间热库','热库'),
  task:'从两级热表各反推一次中间温度。调节中间旋钮，记录两次分功。再换到 900 K，比较等功和等效率的温度。',
  model:'两级均可逆。上级排热全部送到下级，故中间热库无净换热。旋钮显示中间温度占总温差的百分数，0% 为冷端。等效率预设取最邻近的刻度。',
  controls:[mode('caseId','热端条件',[['class','600 K · 1200 J'],['equal','900 K · 900 J']]),range('fraction','中温在温差中的位置',10,90,.01,50,'%',2)],
  calculate:cascadeState,chart:{title:'两级输出怎样分配',xTicks:[300,450,600,750,900],yTicks:[0,150,300,450,600],
    xLabel:'中间温度 / K',yLabel:'输出功 / J',legend:['上级','下级'],note:'交点表示两台输出功相同。等效率要求两个温度比相等，位置不同。'},
  equation:'Qₕ / Tₕ = Qₘ / Tₘ = Q冷 / T冷',hint:'拖左下旋钮调温，点红色热库换条件',
  labels:['中间温度 / K','上级功 / J','下级功 / J'],
  presets:[['375 K',{caseId:'class',fraction:25}],['450 K',{caseId:'class',fraction:50}],['525 K',{caseId:'class',fraction:75}],
    ['等功',{caseId:'equal',fraction:50}],['等效率',{caseId:'equal',fraction:36.60}]],
  slider:{max:80,step:.01,title:'中间温度',move:x=>({fraction:x+10})},action:['等效率',equalEfficiency],
  read:(v,s)=>[row('中间温度',clean(s.mid)+' K',true),row('上级排出',j(s.m)),row('下级吸入',j(s.m)),row('冷端收到',j(s.c)),
    row('由上级反推',clean(s.fromHot)+' K'),row('由下级反推',clean(s.fromCold)+' K'),row('两级输出',j(s.a+s.b)),
    row('上级效率',pct(s.eta1,2)),row('下级效率',pct(s.eta2,2)),row('总效率',pct(s.eta,2))],
  dial:(v,s)=>({indicators:[s.mid,s.a,s.b].map(n=>clean(n,1)),detail:'中间净热 0 J · 合计 '+clean(s.a+s.b,1)+' J',offset:v.fraction-10,
    position:clean(s.mid)+' K',x:s.mid,cursor:clean(s.mid,1)+' K',curves:[x=>x<=s.hot?s.q*(1-x/s.hot):NaN,x=>x<=s.hot?s.q*(x-s.cold)/s.hot:NaN]}),
  create:b=>twoStage(b,false),
})

export function pumpState({power,room}){
  const h=3,c=h-power,min=h*(1-270/300)
  const cooling=room==='cold'
  return {h,c,min,cop:(cooling?c:h)/power,limit:cooling?9:10,rate:1000*(h/300-c/270),
    result:power>min+1e-8?'有耗散':power<min-1e-8?'低于耗功下限':'可逆极限'}
}
const pump=setup({
  id:'td-limit',title:'两间恒温室与一只电表',camera,legend:keys('冷房','压缩机','暖房'),
  task:'选汇报用的电表读数 0.60 kW。换房间读两种性能系数，再试着降低功率。检查什么时候两室总熵反而会减少。',
  model:'两个恒温室为 270 K 和 300 K，供暖热流固定为 3 kW。不计其他漏热。低于可逆耗功的读数代表待审查的申报值。总熵变化率用 W/K。',
  controls:[range('power','输入功率',.2,1.2,.01,.6,'kW',2),mode('room','考察目标',[['cold','制冷'],['hot','供暖']])],
  calculate:pumpState,chart:{title:'供暖与制冷性能系数',xTicks:[.2,.4,.6,.8,1,1.2],yTicks:[0,3,6,9,12,15],
    xLabel:'输入功率 / kW',yLabel:'COP',legend:['供暖','制冷'],note:'浅色区的供暖 COP 超过 10。电表读数满足能量守恒，仍须接受温度上限的检验。'},
  equation:'COP供暖 − COP制冷 = 1',hint:'横拖旋钮调功率，点红色热库换目标',
  labels:['暖房 / kW','冷房 / kW','目标 COP'],
  presets:[['汇报 · 制冷',{power:.6,room:'cold'}],['供暖',{power:.6,room:'hot'}],['可逆下限',{power:.3,room:'hot'}],['再降',{power:.25,room:'hot'}]],
  slider:{max:1,step:.01,title:'电表读数',move:x=>({power:x+.2})},action:['换目标',switchRoom],
  read:(v,s)=>[row('目标 COP',clean(s.cop),true),row('可逆上限',clean(s.limit)),row('制冷 COP',clean(s.c/v.power)),row('供暖 COP',clean(s.h/v.power)),
    row('最低输入',clean(s.min)+' kW'),row('能量余量',clean(s.h-s.c-v.power)+' kW'),row('两室熵变率',clean(s.rate,3)+' W/K'),row('判据',s.result)],
  dial:(v,s)=>({indicators:[s.h,s.c,s.cop].map(n=>clean(n)),detail:(v.room==='cold'?'制冷':'供暖')+' · '+s.result,offset:v.power-.2,
    position:clean(v.power)+' kW',x:v.power,cursor:clean(v.power)+' kW',band:[.2,.3],curves:[x=>s.h/x,x=>s.h/x-1]}),
  create:b=>twoStage(b,true),
})
export const arrange=key=>key==='scale'?scale:key==='pump'?pump:comparison
export default comparison
export const showFallback=(element,key)=>fallback(element,arrange(key))

