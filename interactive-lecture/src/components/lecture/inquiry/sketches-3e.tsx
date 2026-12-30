import {
  arrow, blue, dot, guide, ice, ink, label, line, measure, mint, muted, num,
  path, rect, red, rule, teal, trace, violet,
} from '../teaching/figures/kit'
import { along, series } from './graphs'
import type { Sketches } from './sketch'

const percent=(p:number)=>num(100*p,3)+'%'
const beam=(x:number)=>Math.exp(-x/2)
const slow=(t:number)=>beam(.5*t), fast=(t:number)=>beam(t)
const mix=(t:number)=>(slow(t)+fast(t))/2
const layers=(x:number,swap=false)=>Math.exp(-Math.min(x,2)/(swap?4:2)-Math.max(0,x-2)/(swap?2:4))
const denser=(t:number)=>Math.exp(-Math.min(t,4)/4-Math.max(t-4,0)/2)

// Probability is always vertical. The density of first collisions is a
// different graph in the longer investigation, where areas give probabilities.
const positionX=(x:number,max:number)=>87+510*x/max
const probabilityY=(p:number)=>361-228*p
function axes(max:number,count:number,time=false,vertical=true) {
  return <>
    {vertical && series(3,i=><>
      {line(87,probabilityY(i*.5),600,probabilityY(i*.5),rule,1.6,'7 7')}
      {label(70,probabilityY(i*.5)+8,50*i,muted,23,'end')}
    </>)}
    {vertical && arrow(87,361,87,109,ink,2.4,14)}
    {arrow(87,361,682,361,ink,2.4,14)}
    {series(count+1,i=><>
      {line(positionX(i,count),361,positionX(i,count),368,ink,2)}
      {label(positionX(i,count),399,num(i*max/count),muted,23)}
    </>)}
    {label(693,399,time?'t / μs':'x / mm',ink,23,'end')}
  </>
}
function probability(f:(x:number)=>number,max:number,v:number,c:string,dashed=false) {
  const d=trace(x=>[positionX(x,max),probabilityY(f(x))],0,max,192)
  return <>
    {path(d,c,4,'none',dashed?'9 7':undefined)}
    {dot(positionX(v,max),probabilityY(f(v)),7,c)}
  </>
}
function ray(x:number,max:number,y:number,c:string) {
  return <>
    {line(87,y,597,y,rule,2,'6 7')}
    {arrow(87,y,positionX(x,max),y,c,5,17)}
    {dot(positionX(x,max),y,7,c)}
  </>
}
export const flight:Sketches={
  'td-c03-s05/11':{
    input:['每段长度','mm'],range:[.5,4,.1],start:2,marks:[2,4,1],
    drag:x=>(x-87)*8/510,
    draw(l,step){
      const a=positionX(l,8), b=positionX(2*l,8)
      return <>
        {label(360,42,'入射 10 000 颗　平均自由程 2 mm',ink,25)}
        {label(83,92,step?'未碰撞比例 / %':'入射束',ink,24,'start')}
        {step===0 && <>
          {rect(87,175,a-87,131,ice)}
          {line(a,135,a,360,blue,5)}
          {series(4,i=>arrow(23,204+24*i,83,204+24*i,teal,3,13))}
          {label(425,108,'移动探测器，只数直射束',blue,24)}
        </>}
        {step>=2 && guide(a,probabilityY(beam(2*l)),b,probabilityY(beam(2*l)),teal)}
        {axes(8,4,false,step>0)}
        {step>0 && <>
          {guide(a,132,a,361,blue)}
          {probability(beam,8,l,blue)}
        </>}
        {step>=2 && <>
          {guide(b,132,b,361,teal)}
          {guide(a,probabilityY(beam(l)),b,probabilityY(beam(l)),teal)}
          {arrow(b,probabilityY(beam(l)),b,probabilityY(beam(2*l)),teal,4,14)}
          {dot(b,probabilityY(beam(2*l)),7,teal)}
        </>}
        {label(360,467,step===0?'预计还有多少颗能到达蓝线？':
          step===1?'走过 '+num(l)+' mm 后，保留 '+percent(beam(l)):
          '预计剩余颗数　'+Math.round(1e4*beam(l))+' → '+Math.round(1e4*beam(l*2)),ink,25)}
      </>
    },
    read:(l,step)=>step===0?'直射束只计一次也没碰撞的分子':
      step===1?'预计未碰撞约 '+Math.round(1e4*beam(l))+' 颗':
      step===2?'高度差给出第二段首次碰撞占比 '+percent(beam(l)-beam(2*l)):
      '以到达第一段末端的分子为准，再保留 '+percent(beam(l)),
  },
  'td-c03-s05/21':{
    input:['飞行时间','μs'],range:[0,12,.1],start:4,at:{3:8,4:8},marks:[4,8,12,0],
    drag:along(0,12,87,597),
    draw(t,step){
      return <>
        {label(360,42,'单速束　500 m/s　均匀介质中 λ = 2 mm',ink,25)}
        {label(86,92,step?'未碰撞比例 / %':'同一段飞行的两把标尺',ink,24,'start')}
        {step===0 ? <>
          {ray(t,12,244,blue)}
          {line(87,155,597,155,muted,2)}
          {line(87,332,597,332,muted,2)}
          {series(7,i=><>
            {line(positionX(i,6),155,positionX(i,6),167,ink,2)}{label(positionX(i,6),139,i,muted,23)}
            {line(positionX(i,6),320,positionX(i,6),332,ink,2)}{label(positionX(i,6),370,2*i,muted,23)}
          </>)}
          {label(687,161,'mm',ink,24,'end')}{label(687,339,'μs',ink,24,'end')}
          {guide(positionX(t,12),155,positionX(t,12),332,teal)}
        </> : <>
          {axes(12,6,true)}
          {guide(positionX(t,12),probabilityY(slow(t)),positionX(t,12),361,teal)}
          {probability(slow,12,t,blue)}
          {step>=3 && <>
            {guide(positionX(4,12),133,positionX(4,12),361,red)}
            {probability(denser,12,t,red,true)}
            {label(494,183,'虚线　越过 2 mm 后',red,23)}
            {label(494,220,'后段改用 λ = 1 mm',red,23)}
          </>}
        </>}
        {label(360,470,step===0?'沿虚线读时间和路程':step<3?'飞行 '+num(t)+' μs，路程 '+num(t/2)+' mm':
          '实线 '+percent(slow(t))+'　虚线 '+percent(denser(t)),ink,25)}
      </>
    },
    read:(t,step)=>step===0?'同样的时间内，飞过多远？':step===1?'均匀介质中未碰撞概率 '+percent(slow(t)):
      step===2?'平均等待 4 μs，碰撞率 2.5×10⁵ s⁻¹':'比较同一时刻两种介质的直射束',
  },
  'td-c03-s05/22':{
    input:['飞行时间','μs'],range:[0,12,.1],start:4,marks:[4,8,12,0],
    // Before the graph appears, the two rays use a common distance ruler.
    drag:(x,y,_,step)=>(x-87)*(step===0 && y<223?24:12)/510,
    draw(t,step){
      return <>
        {label(360,42,'两组等量发射　平均自由程均为 2 mm',ink,25)}
        {step===0 ? <>
          {series(2,i=><>
            {label(87,113+132*i,(i?'1000':'500')+' m/s',i?teal:blue,25,'start')}
            {ray(i?t:t*.5,12,157+132*i,i?teal:blue)}
          </>)}
          {measure(87,positionX(2,12),372,'λ = 2 mm',muted,true)}
          {label(423,398,'拖动任一组，比较同一时刻的路程',ink,23)}
        </> : <>
          {label(86,93,'未碰撞比例 / %',ink,24,'start')}
          {axes(12,6,true)}
          {guide(positionX(t,12),probabilityY(slow(t)),positionX(t,12),361,muted)}
          {probability(slow,12,t,blue)}
          {probability(fast,12,t,teal,true)}
          {step>=3 && probability(mix,12,t,violet)}
          {label(497,144,'慢组均值 4 μs',blue,24)}
          {label(497,184,'快组均值 2 μs',teal,24)}
          {step>=2 && label(497,224,'混合均值 3 μs',violet,24)}
        </>}
        {label(360,471,step===0?'比较两组飞过一个平均自由程的用时':
          step<3?'慢组保留 '+percent(slow(t))+'　快组保留 '+percent(fast(t)):
          '紫线表示发射数等权混合后的存活概率',ink,24)}
      </>
    },
    read:(t,step)=>step===0?'只比较尚未碰撞时的直线飞行':step===1?'先分别把平均自由程除以两组速率':
      step===2?'按发射数等权，平均等待 3 μs':'混合后未碰撞的比例 '+percent(mix(t)),
  },
  'td-c03-s05/24':{
    input:['探测位置','mm'],range:[0,4,.05],start:4,marks:[4,2,0],
    drag:along(0,4,87,597),
    draw(x,step){
      return <>
        {rect(87,23,255,56,ice)}{rect(342,23,255,56,mint)}
        {label(214,60,'λ₁ = 2 mm',blue,25)}{label(469,60,'λ₂ = 4 mm',teal,25)}
        {step>0 && label(87,110,'未碰撞比例 / %',ink,23,'start')}
        {axes(4,4,false,step>0)}
        {line(342,79,342,361,muted,2,'6 9')}
        {step===0 && <>
          {series(5,i=>arrow(115,166+38*i,223,166+38*i,blue,3.5,14))}
          {label(478,261,'如何合成？',ink,25)}
        </>}
        {step>0 && probability(layers,4,x,blue)}
        {step===2 && probability(v=>layers(v,true),4,x,red,true)}
        {step>=3 && probability(v=>Math.exp(-3*v/8),4,x,red,true)}
        {guide(positionX(x,4),step?123:79,positionX(x,4),361,teal)}
        {label(360,468,step===0?'探测器走到分界处，再移到出口':
          step===1?'第一层和第二层各自的透过率相乘':
          step===2?'虚线交换两层次序，比较中途和出口':'虚线为等效均匀层，平均自由程 2.67 mm',ink,24)}
      </>
    },
    read:(x,step)=>step===0?'只数从入口到探测器都没有碰撞的分子':
      step===1?'当前累积的指数衰减量 '+num(Math.min(x,2)/2+Math.max(x-2,0)/4):
      step===2?'原次序 '+percent(layers(x))+'，调换后 '+percent(layers(x,true)):
      '原次序 '+percent(layers(x))+'，均匀层 '+percent(Math.exp(-3*x/8)),
  },
}
