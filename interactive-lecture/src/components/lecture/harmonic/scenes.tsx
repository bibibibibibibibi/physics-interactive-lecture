import type { ReactNode } from 'react'
import type { Model } from '../teaching/figures/kit'
import { blue, teal, muted, red, ink, rule, ice, line, arrow, label, guide, sym, dot, curve, clamp, PI, cos, sin, repeat, measure, ring } from '../teaching/figures/kit'
import { harmonic, rail, motion, restoring, statePlot, snapshots, triples, amplitudePlot, initialConditions,
  initialPoint, anglePlot, periodPlot, beats, wings, swingClock, synthesis } from './art'

type Scene=[picture:ReactNode, reading:string]
const positionRatio=(t:number)=>cos(t*PI),velocityRatio=(t:number)=>-sin(t*PI)
const fmt=(t:number)=>String(+t.toFixed(2)).replace('-','−')
function transit(t:number,velocity:boolean,force:boolean) {
  return <>
    {rail(positionRatio(t),velocity?velocityRatio(t):undefined,force,178)}{dot(395,217,7.4,red)}
    {measure(211,579,381,'8 cm')}
    {label(395,464,'x = '+fmt(4*positionRatio(t))+' cm',blue,32)}
  </>
}
function passage(s:number){
  const t=[.5,1.5,2.5],y=260
  return <>
    {arrow(66,y,676,y,muted,2.6,16)}{arrow(75,445,75,45,muted,2.6,16)}
    {sym(45,89,'x',ink,34)}{label(692,y+45,'t / s',ink,24,'end')}
    {curve(u=>[75+183*u,y-142*positionRatio(u)],0,3,blue,5)}
    {t.slice(0,s>=3?3:2).map((u,j)=>{
      const x=75+183*u
      const c=j===1?red:teal
      return <g key={u}>
        {guide(x,y,x,435,rule)}
        {s>=2&&line(x-30,y+142*PI*velocityRatio(u)*30/183,x+30,y-142*PI*velocityRatio(u)*30/183,c,5)}
        {dot(x,y,10,c)}
        {label(x,469,u+' s',c,27)}
      </g>
    })}
    {s>=3&&measure(166.5,532.5,60,'2 s',teal)}
  </>
}
function elapsed(t:number) {
  const distance=t<1?4*(1-positionRatio(t)):8+4*(1+positionRatio(t))
  const edge=160+462*distance/16
  return <>
    {rail(positionRatio(t),velocityRatio(t),false,122)}
    {measure(211,579,327,'8 cm',thin)}
    {line(160,389,622,389,rule,12)}
    {line(160,389,edge,389,teal,12)}
    {dot(edge,389,10,teal)}
    {label(393,466,'路程  '+fmt(distance)+' cm',ink,30)}
  </>
}
const thin='#58759c'
function frequency(scale:number) {
  const X=(t:number)=>61+145*t
  return <>
    {arrow(44,247,678,247,muted,2.4,17)}{arrow(61,420,61,44,muted,2.4,17)}
    {sym(32,64,'x',ink,32)}{label(691,288,'t / s',ink,26,'end')}
    {repeat(5,i=><>{label(X(i),462,String(i),ink,24)}{i>0&&guide(X(i),121,X(i),398,rule)}</>)}
    {curve(t=>[X(t),247-139*positionRatio(t)],0,4,teal,4)}
    {curve(t=>[X(t),247-139*positionRatio(t/scale)],0,4,blue,4.8)}
    {measure(X(0),X(2*scale),77,fmt(2*scale)+' s',blue)}
  </>
}
function twoStates(s:number) {
  return <>
    {ring(355,249,167,rule,ice,2)}
    {arrow(85,249,648,249,muted,2,14)}{arrow(355,469,355,23,muted,2,14)}
    {label(389,48,'−v₀ / ω',teal,26,'start')}{sym(673,260,'x₀',ink,32)}
    {dot(355,249,6,ink)}
    {repeat(2,i=>{
      const y=249+(i?167:-167)
      return <>
        {dot(355,y,10,s===2&&i?rule:blue)}{label(i?324:387,y+9,(i?'−':'')+'π/2',muted,28,i?'end':'start')}
        {s>=2&&<>{arrow(355,y,355+(i?135:-135),y,i?rule:teal,5.5)}
          {label(355+(i?169:-165),y+10,i?'v₀ > 0':'v₀ < 0',i?muted:teal,26,i?'start':'end')}</>}
      </>
    })}
  </>
}

export const controls:[string,string][]=[
  ['shm','比较两次经过'], ['addHarmonic','改变波形'],['watchSpring','移动小球'],['springForce','观察回复力'],
  ['forceLaw','拖动小球'], ['compareStart','比较初相'],['shmDerivative','移动切线'],['springTime','对齐三条曲线'],
  ['springA','改振幅'],['springPeriod','移动起点'], ['isochronous','比较振幅'],['pulseTime','调整频率'],
  ['wingRate','改变振翅频率'], ['phasePlane','转动相位角'], ['findAngle','改变初速度'], ['springExit','从原点出发'],
]
export function modelAt(index:number) {
  const name=controls[index][0]
  const d=harmonic[name] as Model
  return d
}

// z counts the phrases actually spoken in this block. A given voice cue always
// produces the same frame, even after seeking or changing the transport rate.
export function animated(key:string,z:number):Scene {
  const at=(l:number,r:number)=>clamp((z-l)/(r-l),0,1)
  const ramp=(l:number,r:number)=>{const k=at(l,r);return k*k*(3-2*k)}
  switch(key){
    case '01-01':return [transit(2.5*at(.05,2.85),false,false),'红点标出平衡位置']
    case '01-02':return [transit(.5*at(.23,1.71),false,false),'从右端到平衡位置']
    case '01-03':return z<.95?[transit(.5+at(0,.95),false,false),'回到同一位置']:[snapshots(1),'两次曝光，位置相同']
    case '01-04':return [snapshots(z<.94?1:z<1.95?2:3),'绿色箭头表示速度']
    case '01-05':return [motion(z<1?.5:1.5,z<2?1:2),'位移曲线在两处的斜率相反']
    case '02-01':return [swingClock(24*cos(PI*z*1.37),2),'虚线通过摆锤的平衡位置']
    case '02-02':return [synthesis(0,1),'每一周的波形相同']
    case '02-03':return [synthesis(.32*ramp(.1,1),2,true),'比较同一时间内的完整周期数']
    case '02-04':return [synthesis(.32,3),'蓝线和绿线的纵坐标相加得到深色曲线']
    case '02-05':return [synthesis(.32*(1-ramp(.12,1.33)),3),'第三条曲线逐渐恢复为单一的余弦曲线']
    case '03-01':case '03-02':return [transit(.5,false,false),'弹簧处于自然长度']
    case '03-03':return [transit(.5-.5*ramp(.9,1.8)+ramp(2.75,3.55),false,false),'位移的正负表示位置在原点的哪一侧']
    case '03-04':return [transit(1-ramp(0,.85)+at(1.76,3.85),false,false),'从右端运动到左端']
    case '03-05':return [transit(z<1?1:0,true,false),'比较两端的速度与弹簧形变']
    case '04-01':return [transit(0,true,true),'弹簧伸长，拉力向左']
    case '04-02':return [transit(1,true,true),'弹簧压缩，推力向右']
    case '04-03':return [transit(1+at(0,1.25),false,true),'红色箭头表示回复力']
    case '04-04':return [statePlot(.05+.43*at(0,2.93),3),'速度与合力同向，速率增大']
    case '04-05':return [statePlot(.5,3),'速率最大，合力为零']
    case '04-06':return [statePlot(.5+.5*at(0,2.45),3),'速率减小，直到小球瞬时静止']
    case '05-01':return [<>{rail(.77-1.54*ramp(1.8,2.6),undefined,true,189)}{measure(211,579,409,'以 O 为坐标原点')}</>,'向右为正']
    case '05-02':return [restoring(.42+.42*ramp(.96,1.8),2),'伸长量越大，弹力越大']
    case '05-03':return [restoring(-.95+1.87*ramp(.07,2.7),2),'蓝色表示位移，红色表示弹力']
    case '05-04':return [restoring(.79,z<2?2:3),'同一位移下，加速度与弹力同向']
    case '05-05':case '05-06':return [restoring(.88*cos(2*PI*at(0,3.02)),3),'加速度与位移的关系']
    case '06-01':return [restoring(.72*cos(2*PI*at(0,3.2)),3),'从运动方程出发']
    case '06-02':return [synthesis(0,1),'余弦曲线']
    case '06-03':return [triples(2*at(0,3.5),z<1?1:z<2?2:3),'同一时刻依次读出位移、速度和加速度']
    case '06-04':case '06-05':return [initialConditions(60,2),'同一起点，两条切线的斜率相反']
    case '07-01':return [motion(.25*at(.5,2.3),1,false,false),'时间轴的单位是秒']
    case '07-02':return [motion(.25,2,false,false),'绿色直线是该点的切线']
    case '07-03':return [motion(.05+.45*at(.15,3),2,false,false),'切线斜率的绝对值增大']
    case '07-04':case '07-05':return [triples(2*at(.15,2.87),3),'横轴对齐，纵轴分别按峰值归一化']
    case '08-01':return [triples(2*at(.1,2.93),3),'纵轴从上到下依次为 x、v、a 的相对值']
    case '08-02':return [triples(0,3),'t = 0']
    case '08-03':return [triples(.5*at(0,.98),3),'从右端到原点']
    case '08-04':return [<>{triples(1.5+.5*at(1.69,2.72),3)}{dot(514,182,11,teal)}{dot(646,34,11,blue)}
      {guide(514,182,514,10,teal)}{guide(646,34,646,10,blue)}{measure(514,646,9,'T/4',ink,true)}</>,'从绿色波峰到下一个蓝色波峰']
    case '08-05':return [<>{triples(1.25,3)}
      {curve(t=>[118+264*t,386-56*positionRatio(t)*(1-2*ramp(2.46,3.53))],0,2,blue,2.9)}
    </>,'比较归一化后的位移和加速度']
    case '08-06':return [triples(1.5,3),'t = 3T/4']
    case '09-01':case '09-02':return [amplitudePlot(4,key==='09-02'?2:1),'振幅从平衡位置量起']
    case '09-03':return [elapsed(2*at(0,.97)),'从右端出发，再次回到右端']
    case '09-04':return [motion(at(.13,1.72),2,true),'初位移为零，初速度不为零']
    case '10-01':return [passage(1),'相邻两次过零']
    case '10-02':return [passage(2),'切线的斜率一负一正']
    case '10-03':return [passage(3),'第一次与第三次经过原点的速度相同']
    case '10-04':case '10-05':return [periodPlot(key==='10-04'?.5+1.45*ramp(.03,2.79):.5,2),'两个标记相隔一个周期']
    case '11-01':case '11-02':return [frequency(1),'4 秒内完成两周']
    case '11-03':return [amplitudePlot(3+2*ramp(.99,1.82),1,true),'绿色曲线对应 3 cm 的振幅']
    case '11-04':case '11-05':return [amplitudePlot(5,2,true),'两个振幅，同一个周期']
    case '11-06':return [frequency(2),'蓝线对应四倍质量，绿线对应原质量']
    case '12-01':case '12-02':return [beats(80,1),'第一个记号在零时刻']
    case '12-03':case '12-04':case '12-05':return [beats(80,2),'绿色数字标出相邻的时间间隔']
    case '13-01':case '13-02':return [wings(400,1),'相邻的色带各表示一个周期']
    case '13-03':return [wings(400,2),'四个周期']
    case '13-04':return [wings(500,2),'五个周期']
    case '13-05':return [<>
      {repeat(2,i=>{
        const y=128+207*i, n=4+i, c=i?teal:blue
        return <>
          {label(70,y-82,n*100+' Hz',c,30,'start')}
          {label(646,y-82,'T = '+10/n+' ms',c,28,'end')}
          {arrow(59,y,675,y,muted,2.3,16)}
          {repeat(n+1,j=>guide(71+575*j/n,y-56,71+575*j/n,y+56,rule))}
          {curve(u=>[71+575*u,y-55*cos(2*PI*u*n)],0,1,c,5,440)}
        </>
      })}
      {repeat(6,i=>label(71+115*i,455,i*2,ink,25))}
      {label(645,493,'t / ms',muted,25,'end')}
    </>,'上图 400 Hz，下图 500 Hz']
    case '14-01':return [snapshots(3),'相同位置，不同速度']
    case '14-02':case '14-03':return [anglePlot(55,2),'两个坐标都有长度的量纲']
    case '14-04':return [anglePlot(110*ramp(.1,1.9),2),'从横轴正向开始逆时针量角']
    case '14-05':return [anglePlot(90+180*ramp(2.65,3.08),2),'注意纵坐标中速度前面的负号']
    case '14-06':return [anglePlot(360*at(0,2.92),2),'圆上的点标记直线运动的状态']
    case '15-01':return [<>{rail(-.6,-.8,false,186)}{label(360,389,'x₀ = −3 cm',blue,31)}{label(360,449,'v₀ = −8 cm/s',teal,31)}</>,'向右为正']
    case '15-02':case '15-03':case '15-04':case '15-05':case '15-06':return [initialPoint(-8,Math.min(3,+key.slice(-1)-1)+(key==='15-06'?1:0)),'横纵坐标以厘米为单位']
    case '16-01':return [<>{rail(0,-1,false,181)}{label(355,401,'x₀ = 0',blue,35)}</>,'小球沿负方向经过原点']
    case '16-02':return [twoStates(1),'两个候选相位']
    case '16-03':return [twoStates(2),'绿色箭头表示实际的初速度']
    case '16-04':return [anglePlot(90,2),'加上整数周，状态不变']
    case '16-05':return [motion(.27*at(1.36,3.45),2,true),'起点处的斜率为负']
    case '16-06':return [snapshots(3),'回到最初的两张照片']
    default:throw Error('Missing recorded scene '+key)
  }
}
