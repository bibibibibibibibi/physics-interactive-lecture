import {blue,teal,red,ink,muted,ice,mint,exp,line,rect,arrow,label,repeat,dot} from '../teaching/figures/kit'
import {keys, gauges} from '../dynamics/apparatus'
import {fmt, type Instrument} from '../kinematics/instruments'
import {lab, bar, percent, axisDrag, chart, type Series} from './bench'

// Dimensionless time t/(RC). E = 10 V, R = 2 kΩ, C = 500 μF, τ = 1 s.
// The sign of current always refers to flow into the initially positive plate.
export function state(t:number,discharge=false) {
  const residual=exp(-t),a=discharge?residual:1-residual
  const field=a*a/2,source=discharge?0:a
  return {a,u:10*a,i:(discharge?-5:5)*residual,field,source,heat:source+(discharge?.5:0)-field}
}
const scale:[number,number,number,number]=[0,5,.001,0]
const controls={drag:axisDrag(0,5)}
function history(page:number,question:string,stops:number[],lines:Series[]) {
  const discharge=page===5
  return lab('沿时间轴寻找关键读数',question,
    discharge?'以放电初值为单位。电流仍以流入正板为正。':'各量分别以充电终值或初始最大值归一化。',
    't / τ','',scale,stops,v=>chart(v,[0,1,2,3,4,5],[0,.25,.5,.75,1],'t / τ','占比',lines),v=>{
      const {u,i}=state(v,discharge)
      return '电容电压 '+fmt(u)+' V，电流 '+fmt(i,3)+' mA'
    },controls)
}
const voltage:Series=['电压',blue,x=>state(x).a]
const stored:Series=['储能',teal,x=>state(x).a**2]
export const transient:Instrument[]=[
  lab('让电压先到一半','另一支表会停在哪里？','两支表各以自己的终值为满刻度。','t / τ','',scale,[0,.693,1.228,5],v=>{
    const {a}=state(v)
    return <>{keys(['电压占比',blue],['储能占比',teal])}
      {bar(159,'电压',a,percent(a))}{bar(270,'储能',a*a,percent(a*a),teal)}
      {line(342,96,342,328,muted,2,'7 5')}{label(342,360,'一半',ink,22)}
      {gauges(['电容电压',fmt(a*10)+' V'],['电场能',fmt(25*a*a)+' mJ',teal])}</>
  },v=>'电压占 '+percent(state(v).a)+'，储能占 '+percent(state(v).a**2)),
  lab('从开关闭合时刻向后拖动','十伏电压由谁分担？','开关在 t = 0 闭合，R = 2 kΩ，C = 500 μF。','t / τ','',scale,[0,1,2,5],v=>{
    const {a,u,i}=state(v)
    return <>{keys(['电阻压降',red],['电容电压',blue],['充电电流',teal])}
      <path d="M 133 164 V 111 H 578 V 321 H 133 V 206" fill="none" stroke={ink} strokeWidth="4"/>
      {line(98,164,168,164,ink,5)}{line(116,206,150,206,ink,5)}{label(80,264,'10 V',ink,22)}
      {label(79,171,'+',red)}{rect(272,88,163,46,'#fce2dc',red,6)}
      {label(354,119,'2 kΩ',red,23)}{line(578,179,578,253,'white',12)}
      {rect(531,178,94,76,ice)}{repeat(2,j=>line(524,179+74*j,632,179+74*j,blue,7))}
      {label(577,224,'C',blue,23)}{dot(177,111,6,teal)}{line(183,111,213,111,teal,5)}{dot(219,111,6,teal)}
      {i>.07&&arrow(224,168,224+37*i,168,teal,5,13)}
      {rect(197,207,285,36,mint)}{rect(197,207,285*(1-a),36,red)}{rect(482-285*a,207,285*a,36,blue)}
      {label(340,283,'总电压恒为 10 V',muted,22)}
      {gauges(['电阻',fmt(10-u)+' V',red],['电容',fmt(u)+' V',blue],['电流',fmt(i,3)+' mA',teal])}</>
  },v=>'电阻压降与电容电压之和 '+fmt((state(v).i*2)+state(v).u)+' V'),
  history(3,'电荷的剩余差额与电流怎样变化？',[0,1,3,5],[['电量',blue,x=>state(x).a],['电流',red,x=>exp(-x)]]),
  history(4,'一个时间常数后两支表相同吗？',[0,1,2,5],[voltage,stored]),
  history(5,'放电时哪一个量先减半？',[0,.347,.693,2],[['电压',blue,x=>exp(-x)],['储能',teal,x=>exp(-2*x)]]),
  lab('比较供能、储能与发热','任意时刻的能量能否对上？','三项均以电源最终供能为单位。','t / τ','',scale,[0,1,2,5],v=>{
    const {source,field,heat}=state(v)
    return <>{keys(['电源供能',blue],['电场能',teal],['焦耳热',red])}
      {bar(104,'电源',source,percent(source))}{bar(178,'电容器',field,percent(field),teal)}
      {bar(252,'电阻',heat,percent(heat),red)}
      {rect(153,313,378,25,ice)}{rect(153,313,378*field,25,teal)}{rect(153+378*field,313,378*heat,25,red)}
      {label(135,334,'两项和',ink,23,'end')}{line(153+378*source,81,153+378*source,355,muted,2,'6 6')}
      {gauges(['供能',fmt(source*50)+' mJ'],['场能',fmt(field*50)+' mJ',teal],['热量',fmt(heat*50)+' mJ',red])}</>
  },v=>'场能与热量之和为 '+fmt(state(v).source*50)+' mJ'),
  history(7,'充电时两条线各在何时经过 0.5？',[0,.693,1.228,5],[voltage,stored]),
]
