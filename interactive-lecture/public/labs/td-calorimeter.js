import {setup,range,mode,row,fallback} from './td-instruments.js'
import {marks,dialKnob,glow} from './td-kinetics.js'
import {tube,meter} from './td-transport-bench.js'
import {camera,keys,base,barrel,coil,move,tap,clean,j,choose} from './td-first-law-bench.js'

const gasR=8.314462618,cell=40,sample=16
export function heatBalance({electric,rise}){
  const h=58*rise,w=-2*gasR*rise,q=h-electric
  return {q,h,w,u:h+w}
}
export function cupState({power,leak,fill,delta}){
  const c=cell+(fill==='cup'?0:sample),net=power-leak
  const t0=cell*delta/net,t1=(cell+sample)*delta/net,time=c*delta/net
  return {c,time,t0,t1,net,input:power*time,lost:leak*time,stored:c*delta,raw:power*(t1-t0)/delta,corrected:net*(t1-t0)/delta}
}
const swap=choose(['cup','full'],'fill')
const source=v=>({electric:v.electric===0?v.rise*58:0})
function apparatus(b,cup){
  const {box,cylinder,brass,steel,dark,chrome,glass,group,ring}=b
  base(b,-.72,-1.246,0,2.539,1.677)
  const x=-.87
  const dual=meter(b,1.526,cup?'电功率':'电功')
  const plug=group('电阻丝与接线柱')
  const heat=coil(b,x,-1.018,0,.492,.454,4,plug)
  for(const d of [-1,1]){
    const mat=b.paint(d<0?0x223340:0xc6422a)
    cylinder(.074,.19,x+d*.48,-1.11,.313,brass,'y',plug)
    cylinder(.062,.095,x+d*.48,-1.045,.313,mat,'y',plug)
    tube(b,[[x+d*.48,-1.043,.33],[x+d*.47,-1.072,.809],[.408+d*.144,-1.284,1.02],[.835+d*.069,-.816,.68],[1.02,-.579+d*.195,.126]],mat,.028)
  }
  const body=group('量热杯')
  const beam=group('样品篮')
  let gas
  if(cup){
    cylinder(.716,1.97,x,-.108,0,glass,'y',body)
    cylinder(.655,1.39,x,-.399,0,glow(b,0x36a5fa,.244),'y',body)
    ring(.64,.013,x,.29,0,chrome,'y',body)
    for(const y of [-1.121,.875])cylinder(.784,.132,x,y,0,steel,'y',body)
    for(const y of [-1.045,.804])ring(.719,.038,x,y,0,brass,'y',body)
    cylinder(.08,.352,x,1.069,0,chrome)
    cylinder(.183,.144,x,1.198,0,dark)
    for(const d of [-1,1])cylinder(.024,.972,x+d*.29,.436,0,chrome,'y',beam)
    for(let i=0;i<4;i++)cylinder(.37,.095,x,-.479+i*.113,0,brass,'y',beam)
    marks(b,'样品',x,-.276,.41,.448,.156,beam)
  }else{
    gas=barrel(b,{x,y:-1.083,h:2.145,r:.653,scale:false})
    cylinder(.14,.289,0,.27,0,chrome,'y',gas.piston)
    cylinder(.46,.209,0,.473,0,brass,'y',gas.piston)
    marks(b,'恒定负载',0,.47,.472,.638,.16,gas.piston)
  }
  const scale=cup?10:15
  b.scale(.281,.037,.072,.251,2.013,cup?['0','2','4','6','8','10']:['0','3','6','9','12','15'])
  const bulb=b.paint(0xed4130)
  cylinder(.085,1.952,.093,.023,.093,glass)
  const rise=cylinder(.048,1,.093,-.833,.097,bulb)
  cylinder(.113,.209,.093,-.933,.093,bulb)
  marks(b,'ΔT / K',.177,1.15,.055,.569,.198)
  b.support(.197,-.941,0,.073)
  const display=b.screen(1.347,.335,-.89,-1.247,.874)
  const select=dialKnob(b,-1.768,-1.212,.866)
  return {
    connect(api){
      move(api,dual.wheel,cup?'power':'electric','电源调节轮',cup?'改变电功率':'调节输入电功')
      move(api,select,cup?'delta':'rise','温升标尺','设定目标温升')
      tap(api,cup?body:gas.piston,cup?'量热杯':'活塞负载',cup?'装入或取出样品':'在纯电功与纯加热间切换',cup?swap:source)
    },
    set(v,s){
      const d=cup?v.delta:v.rise
      const h=1.796*d/scale
      rise.scale.y=h;rise.position.y=-.86+h/2
      select.rotation.z=-d*.405
      if(cup){
        beam.visible=v.fill==='full'
        heat(v.power/20)
        dual.high('电功率 / W',clean(v.power,1));dual.low('加热时间 / s',clean(s.time))
        dual.wheel.rotation.z=-v.power*.238
        display('吸收的能量 / J',clean(s.stored,1))
      }else{
        gas.set(.657*(1+d/300),1+d/300)
        heat(v.electric/500)
        dual.high('输入电功 / J',clean(v.electric,0));dual.low('热交换 / J',clean(s.q,0))
        dual.wheel.rotation.z=-v.electric*.006
        display('焓增量 / J',clean(s.h,1))
      }
    },frame:gas?.frame,
  }
}
const common={id:'td-calorimeter',title:'量热杯与恒压电热器',camera,legend:keys('量热介质','负载或样品','电阻丝')}
const experiment=setup({...common,
  task:'固定温升 10 K，逐次输入电功 0、180、580 和 700 J。读出热流方向在哪个读数附近改变，计算气体的内能变化。',
  model:'2 mol 理想气体从 300 K 起恒压升温，Cp,m = 29 J/(mol·K)。电阻属于系统，忽略其储能。终点由外部热浴配合电源控制。活塞位移按定压体积比，右边温度计读温升。',
  controls:[range('electric','电源输入功',0,900,1,180,'J',0),range('rise','温升',2,15,1,10,'K',0)],
  calculate:heatBalance,
  read:(v,s)=>[row('气体吸热 Q',j(s.q),true),row('热流方向',s.q>0?'热浴 → 气体':s.q<0?'气体 → 热浴':'无净热交换'),
    row('焓增量 ΔH',j(s.h)),row('外界体积功',j(s.w)),row('电功',j(v.electric)),row('内能增量',j(s.u)),
    row('ΔU − Q − W总',j(s.u-s.q-s.w-v.electric))],
  chart:{title:'同一温升的两种供能',xTicks:[0,225,450,675,900],yTicks:[-900,-450,0,450,900],
    xLabel:'电功 / J',yLabel:'能量 / J',legend:['气体吸热','焓增量'],note:'斜线与横轴的交点表示电源独自提供所需能量。再增大电功，热浴必须取走多余能量。'},
  labels:['电功 / J','吸热 / J','焓增量 / J'],equation:'Q = ΔH − W电',hint:'转动电源旋钮，观察量热器的热流方向',
  presets:[['纯加热',{rise:10,electric:0}],['混合供能',{rise:10,electric:180}],['热量为零',{rise:10,electric:580}],['向外放热',{rise:10,electric:700}]],
  slider:{max:900,step:1,title:'输入电功',move:electric=>({electric})},action:['切换供能',source],
  dial:(v,s)=>({indicators:[v.electric,s.q,s.h].map(String),detail:'ΔT = '+v.rise+' K · '+(s.q===0?'无净换热':s.q>0?'吸热':'放热'),
    offset:v.electric,position:v.electric+' J',x:v.electric,cursor:'Q = '+s.q+' J',curves:[x=>s.h-x,()=>s.h]}),
  create:b=>apparatus(b,false),
})
const empty=setup({...common,
  task:'先测空杯，再装入样品达到同样温升。把功率加倍，检查差分得到的热容。加入漏热，比较校正前后的结果。',
  model:'杯体与温度计总热容 40 J/K，样品热容 16 J/K。两次量热都用相同的恒定漏热功率近似，忽略空间温差和温度计的滞后。本台固定真实热容，加入漏热后加热时间会延长。课本第 8 页则固定已测的 20 s、28 s，反推未知热容。',
  controls:[mode('fill','杯内状态',[['cup','空杯'],['full','杯与样品']]),range('delta','目标温升',1,10,.5,5,'K',1),
    range('power','电功率',5,20,.5,10,'W',1),range('leak','漏热功率',0,1,.1,0,'W',1)],
  calculate:cupState,
  read:(v,s)=>[row('加热时间',clean(s.time)+' s',true),row('空杯用时',clean(s.t0)+' s'),row('带样品用时',clean(s.t1)+' s'),
    row('输入电功',j(s.input)),row('向外散热',j(s.lost)),row('吸收能量',j(s.stored)),row('表观样品热容',clean(s.raw)+' J/K'),
    row('校正样品热容',clean(s.corrected)+' J/K')],
  chart:{title:'相同功率下的温升',xTicks:[0,35,70,105,140],yTicks:[0,2,4,6,8,10,12],xLabel:'时间 / s',yLabel:'温升 / K',
    legend:['空杯','装入样品'],note:'在同一温升下，水平比较两点的时间差。差值乘净功率再除以温升，得到样品热容。'},
  labels:['空杯 / s','带样品 / s','样品 / (J/K)'],equation:'C样 = (P − P漏) Δt / ΔT',hint:'点击杯体装入样品，再转动功率旋钮',
  presets:[['空杯',{fill:'cup',power:10,delta:5,leak:0}],['装样',{fill:'full',power:10,delta:5,leak:0}],
    ['功率加倍',{fill:'full',power:20,delta:5,leak:0}],['漏热',{fill:'full',power:10,delta:5,leak:.5}]],
  slider:{max:18,step:1,title:'温升',move:k=>({delta:1+.5*k})},action:['取放样品',swap],
  dial:(v,s)=>({indicators:[s.t0,s.t1,s.corrected].map(x=>clean(x)),detail:'净功率 '+clean(s.net,1)+' W',offset:2*(v.delta-1),
    position:clean(v.delta,1)+' K',x:s.time,cursor:clean(s.time)+' s',band:[s.t0,s.t1],
    curves:[Object.assign(x=>s.net*x/cell,{marker:s.t0}),Object.assign(x=>s.net*x/(cell+sample),{marker:s.t1})]}),
  create:b=>apparatus(b,true),
})
export const arrange=key=>key==='empty'?empty:experiment
export default experiment
export const showFallback=(element,key)=>fallback(element,arrange(key))
