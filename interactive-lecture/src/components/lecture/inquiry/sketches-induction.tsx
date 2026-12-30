import {
  PI, abs, arc, arrow, blue, cos, cross, curve, dot, guide, ice, ink, label, line,
  muted, num, path, rect, red, repeat, ring, rule, sin, teal, trace,
} from '../teaching/figures/kit'
import { along } from './graphs'
import type { Sketches } from './sketch'

// Φ is the signed flux of ONE turn. In this example Φ = ΔΦ (t/T)².
// The last step replaces the vertical scale by the ten-turn linkage.
const delta=.04
export function fluxRates(T:number,n=1){
  const mean=-n*delta/T
  return [mean,mean*1.5]
}
function secant(T:number,s:number) {
  const n=s>=3?10:1
  const X=(t:number)=>114+605*t,Y=(u:number)=>380-256*u
  const [mean,now]=fluxRates(T,n)
  return <>
    {label(52,43,s>=3?'λ / Wb':'Φ / Wb',ink,25,'start')}
    {label(283,43,s>=3?'λ ∝ t²':'Φ ∝ t²',ink,24)}
    {label(676,43,'第二次用时 T = '+num(T)+' s',blue,24,'end')}
    {[0,.5,1].map(u=><g key={u}>
      {line(114,Y(u),598,Y(u),rule,1.8,'6 7')}
      {label(93,Y(u)+8,num(u*n*delta),muted,23,'end')}
    </g>)}
    {arrow(114,380,684,380,ink,3,15)}
    {arrow(114,380,114,76,ink,3,15)}
    {repeat(5,i=><>
      {line(X(.2*i),380,X(.2*i),389,ink,2.5)}
      {label(X(.2*i),418,num(.2*i),muted,23)}
    </>)}
    {label(690,418,'t / s',ink,23,'end')}
    {path(trace(u=>[X(.4*u),Y(u*u)]),muted,4,'none','9 7')}
    {dot(X(.4),Y(1),6,muted)}
    {guide(X(T),Y(1),X(T),380,blue)}
    {curve(u=>[X(T*u),Y(u*u)],0,1,blue,5)}
    {s>=1&&line(X(0),Y(0),X(T),Y(1),teal,3.5,'10 6')}
    {s>=2&&<>
      {line(X(.375*T),Y(0),X(T*1.05),Y(1.0125),red,4)}
      {dot(X(.75*T),Y(.75**2),8,red)}
    </>}
    {dot(X(T),Y(1),8,blue)}
    {label(27,474,T===.4?'两次用时相同':'灰　首次 0.40 s',muted,23,'start')}
    {s>=1&&label(345,474,'平均 '+num(mean,3)+' V',teal,23)}
    {s>=2&&label(691,474,'瞬时 '+num(now,3)+' V',red,23,'end')}
  </>
}

// The prescribed primary current rises smoothly from 0 to 2 A.
// M = 20 mH. Draw the open-circuit voltage on a separate signed scale.
export function dcTest(t:number) {
  const ramp=Math.min(1,Math.max(0,t/.4))
  const current=1-cos(PI*ramp)
  const dI=ramp===1||ramp===0?0:PI*sin(PI*ramp)/.4
  return [current,.02*current,-.02*dI]
}
function transient(t:number,s:number){
  const X=(u:number)=>127+510*u
  const I=(i:number)=>193-i*54
  const E=(e:number)=>s>=3?295-658*e:399-2600*e
  const j=s>=3?2:1
  const values=dcTest(t)
  return <>
    {label(73,41,'发射电流 / A',blue,24,'start')}
    {label(654,41,'互感 20 mH',ink,24,'end')}
    {rect(X(.4),65,X(1)-X(.4),350,ice)}
    {line(127,I(2),637,I(2),rule,2,'6 7')}
    {arrow(127,193,682,193,ink,2.5,14)}
    {arrow(127,193,127,62,ink,2.5,14)}
    {label(106,I(2)+7,'2',muted,23,'end')}{label(106,201,'0',muted,23,'end')}
    {curve(u=>[X(u),I(dcTest(u)[0])],0,1,blue,5,200)}
    {arrow(127,E(0),682,E(0),ink,2.5,14)}
    {arrow(127,411,127,266,ink,2.5,14)}
    {label(106,E(0)+7,'0',muted,23,'end')}
    {label(106,E(s>=3?-.15:.04)+7,s>=3?'−0.15':'0.04',muted,23,'end')}
    {curve(u=>[X(u),E(dcTest(u)[j])],0,1,s>=3?red:teal,5,200)}
    {guide(X(.4),70,X(.4),414)}
    {line(X(t),65,X(t),414,ink,2)}
    {dot(X(t),I(values[0]),8,blue)}
    {dot(X(t),E(values[j]),8,s>=3?red:teal)}
    {label(70,245,s>=3?'接收端电动势 / V':'接收线圈磁通链 / Wb',s>=3?red:teal,24,'start')}
    {label(536,245,'电流已稳定',muted,24)}
    {repeat(6,i=><>
      {line(X(i/5),414,X(i/5),423,muted,2)}
      {label(X(i/5),455,num(i/5),muted,23)}
    </>)}
    {label(692,487,'t / s',ink,23,'end')}
  </>
}
function inductionLoops(rate:number,s:number){
  const dir=-Math.sign(rate)
  return <>
    {label(360,41,'法向朝外，沿逆时针绕行为正',ink,25)}
    {line(360,73,360,434,rule,2)}
    {repeat(2,i=>{
      const x=i?539:180,y=244,n=i?10:1
      return <>
        {label(x,104,i?'接收线圈　10 匝':'铜管等效为一匝',ink,24)}
        {repeat(n,j=>ring(x,y,105-2.9*j,i?blue:'#b66a37','none',i?2:9))}
        {rate===0?ring(x,y,22,rule):cross(x,y,rate>0,teal,13+abs(rate)*24)}
        {s>=3&&dir!==0&&<>
          {arc(x,y,122,-.19*PI,.47*PI,red,5)}
          {dir>0?arrow(x+42,y-115,x+5,y-123,red,5,19):
            arrow(x+109,y+56,x+87,y+86,red,5,19)}
        </>}
        {label(x,406,s<2?'每匝 '+num(rate)+' Wb/s':'电动势 '+num(-n*rate)+' V',s<2?teal:red,24)}
      </>
    })}
    {label(360,471,s===0?'两处的变化能用同一个量描述吗？':s<3?(rate===0?'此刻磁通量不变':'绿色表示变化方向，'+(rate>0?'向外为正':'向里为负')):
      (dir===0?'此刻感应电动势为零':'红箭头只表示感应电动势方向'),s<3?teal:red,24)}
  </>
}
export const inductionSketches:Sketches={
  'sp2/9':{
    input:['第二次用时 T','s'],range:[.1,.8,.01],start:.4,at:{1:.2,2:.2,3:.2},marks:[.4,.2,.1,.8],
    drag:along(0,.8,114,598),
    draw:secant,
    read:(_,s)=>s<1?'每匝磁通都增加 0.04 Wb，试把用时减半':
      s===1?'首次均值 −0.1 V，绿线是第二次的割线':
      s===2?'红线是 0.75T 处的切线，斜率要取负号':'改为 10 匝串联，读磁通链在 0.75T 处的斜率',
  },
  'sp2/19':{
    input:['接通后时间','s'],range:[0,1,.01],start:.2,at:{2:.7,3:.7},marks:[0,.2,.4,.7],
    drag:along(0,1,127,637),draw:transient,
    read:(t,s)=>s<3?'I = '+num(dcTest(t)[0])+' A，比较两段蓝线的斜率':
      '磁通链 '+num(dcTest(t)[1],3)+' Wb，电动势 '+num(dcTest(t)[2],3)+' V',
  },
  'sp2/20':{
    input:['每匝变化率','Wb/s'],range:[-.8,.8,.02],start:.2,marks:[.2,0,-.2,.8],
    draw:inductionLoops,
    read:(_,s)=>s===0?'从 Wb/s 这个单位出发，判断哪个量在变':
      s===1?'每匝的磁通变化率相同，比较两处匝数':
      s===2?'各匝同向串联，电动势相加':'铜管由机械能供能，接收线圈由发射端供能',
  },
}
