import {setup,range,row,fallback} from './td-instruments.js'
import {camera,keys,clean} from './td-first-law-bench.js'
import {pairRig,sign} from './td-second-law-bench.js'

// Magnitudes on each machine, signed changes on the two reservoirs.
// Both fictitious devices conserve energy. Neither is a realizable machine.
export function couplingState({q,m}){
  const back=m!==undefined
  const upper=back?[600,m]:[q,360],lower=back?[400,m]:[0,240]
  const deltaH=upper[1]-upper[0],deltaC=lower[0]-lower[1]
  const work=upper[0]-lower[0]+lower[1]-upper[1]
  const balance=back?deltaC:work
  return {upper,lower,work,deltaH,deltaC,balance,scale:back?250:40,
    result:back?(balance>0?'冷源仍吸热':balance<0?'冷源净放热':'单热源出功'):
      (balance>0?'重物上升':balance<0?'需要外功':'仅向高温端传热')}
}
const joule=n=>sign(n)+' J'
function machine(back){
  const variable=back?'m':'q',span=back?[0,500]:[80,160],step=back?10:5
  const name=back?'回送量':'驱动功',hint=back?'改变无功回送量':'调节左机的驱动功'
  const match=()=>({[variable]:back?400:120})
  return setup({
    id:'td-coupling',title:'热机与制冷机联动台',camera,
    task:back?'让普通热机每圈从热端取 600 J，向冷端排 400 J。假定回送装置不耗功。改变回送量，找出冷源复原时的唯一效果。':
      '假定左机取热全部变成功。右机每圈用功 120 J，把 240 J 从冷端搬到热端。拖动驱动轮，找到重物一圈后不升不降的位置。',
    model:'第二定律反证。按每圈对外交换计量，热库增能和对外做功为正。假想部件只供检验推理。箭头长度表示可调热量，微点指示输热方向，配重相对零线的高度表示净功。'+
      (back?'右侧反向送热，无驱动功。':'左机没有向冷源排热的支路。'),
    controls:[range(variable,back?'无功回送量 M':'单源机取热量',...span,step,back?200:80,'J',0)],
    chart:{title:back?'冷源何时复原':'驱动轴何时配平',xTicks:back?[0,100,200,300,400,500]:[80,100,120,140,160],
      yTicks:back?[-100,0,100,200,300,400]:[-40,-20,0,20,40],xLabel:name+' / J',yLabel:back?'冷源增量 / J':'净输出功 / J',
      legend:[back?'冷库增能':'轴上余功','配平线'],note:back?'冷源净热归零后，再查热端与重物。普通热机仍在输出功。':'零线以上有功输出，以下须另行输入功。仅在交点可以把外界机械变化消去。'},
    calculate:couplingState,equation:back?'ΔE冷 = 400 − M':'W′ = Q − 120',hint:(back?'向上拖蓝色箭头':'向下拖红色箭头')+'调节，点配重配平',
    legend:keys('冷源','轴与配重','热源'),labels:['热源增量 / J','冷源增量 / J','输出功 / J'],
    presets:(back?[0,200,400,500]:[80,100,120,160]).map(x=>[x+' J',{[variable]:x}]),
    slider:{max:span[1]-span[0],step,title:name,move:x=>({[variable]:x+span[0]})},action:['配平',match],
    read:(v,s)=>[row(back?'冷源增量':'净输出功',joule(s.balance),true),row('热源增量',joule(s.deltaH)),
      row(back?'净输出功':'冷源增量',joule(back?s.work:s.deltaC)),row('左机取热',s.upper[0]+' J'),row('左机排热',s.lower[0]+' J'),
      row('右机取热',s.lower[1]+' J'),row('右机排热',s.upper[1]+' J'),row('能量余量',joule(s.work+s.deltaH+s.deltaC)),
      row('组合效果',s.result),row('违背的表述',s.balance?'尚未消项':back?'开尔文':'克劳修斯')],
    dial:(v,s)=>({indicators:[s.deltaH,s.deltaC,s.work].map(n=>sign(n)),detail:'反证假设 · '+s.result,
      offset:v[variable]-span[0],position:clean(v[variable],0)+' J',x:v[variable],cursor:joule(s.balance),
      curves:[back?x=>400-x:x=>x-120,()=>0]}),
    create:b=>pairRig(b,{name,variable,hint,span,match,type:back?'return':'drive'}),
  })
}
const drive=machine(false),back=machine(true)
export const arrange=key=>key==='return'?back:drive
export default drive
export const showFallback=(element,key)=>fallback(element,arrange(key))
