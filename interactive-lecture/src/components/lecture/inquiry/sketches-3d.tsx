import {
  arrow, blue, curve, dot, guide, ice, ink, label, line, measure, mint, muted, num,
  path, rect, red, ring, rule, teal, trace, violet,
} from '../teaching/figures/kit'
import { series } from './graphs'
import type { Sketches } from './sketch'

export const gasConstant=8.314462618
export const speed=(T:number)=>Math.sqrt(8*gasConstant*T/(Math.PI*.028))
// n is displayed in 10²⁵/m³, equivalent to 0.01/nm³ per scale unit.
export const freePath=(n:number)=>1/(Math.SQRT2*.01*n*Math.PI*.35**2)
const rate=(T:number)=>speed(T)/freePath(2.5) // in 10⁹ s⁻¹

export const collisions:Sketches={
  'td-c03-s04/10':{
    input:['甲的速度','v₀'],range:[-3,5,.25],start:3,marks:[3,2,-1,-3,5],
    drag:x=>(x-329)/63,
    draw(u,step){
      const V=(u-2)/3, g=u+1, X=(s:number)=>329+63*s
      const centreEnergy=1.5*V*V, relativeEnergy=g*g/3
      return <>
        {label(360,43,'同一轴上的分量　甲质量 m，乙质量 2m',ink,25)}
        {arrow(X(-3)-5,97,679,97,ink,2.6,15)}
        {series(9,j=><>
          {line(X(j-3),90,X(j-3),103,ink,2)}
          {label(X(j-3),81,num(j-3),muted,23)}
        </>)}
        {label(670,139,'v / v₀',ink,23,'end')}
        {guide(X(0),100,X(0),343)}
        {step>=1 && guide(X(V),103,X(V),343,teal)}
        {series(step===0?2:3,j=>{
          const y=156+61*j, v=[u,-1,V][j], c=[blue,red,teal][j]
          return <>
            {label(104,y+8,['甲','乙','质心'][j],c,25,'end')}
            {step>=2 && j<2 && <>
              {arrow(X(0),y-14,X(V),y-14,teal,4,15)}
              {line(X(V),y-14,X(V),y,teal,2)}
            </>}
            {arrow(X(step>=2 && j<2?V:0),y,X(v),y,c,5,17)}
            {dot(X(v),y,6,c)}
          </>
        })}
        {step>0 && <>
          {label(104,347,'相对',violet,25,'end')}
          {arrow(X(-1),339,X(u),339,violet,5,17)}
          {dot(X(u),339,6,violet)}
        </>}
        {step<3
          ? label(360,424,step===0?'把两颗分子的速度画在同一标尺上':
            step===1?'相对速度从乙的读数指向甲的读数':'先沿绿箭头到质心速度，再补上相对分量',ink,24)
          : <>
            {rect(119,388,36*centreEnergy,24,teal)}{rect(119+36*centreEnergy,388,36*relativeEnergy,24,violet)}
            {line(119,378,119,423,ink,2)}
            {label(178,465,'质心动能 ≈ '+num(centreEnergy,4),teal,24)}
            {label(489,465,'相对动能 ≈ '+num(relativeEnergy,4),violet,24)}
          </>}
      </>
    },
    read:(u,step)=>step===0?'速度以 v₀ 为单位，乙的速度固定为 −v₀':
      step<3?'V = '+num((u-2)/3,3)+' v₀，g = '+num(u+1)+' v₀':
      '动能单位 mv₀²，两项之和 '+num(1+u*u/2,7),
  },
  'td-c03-s04/17':{
    input:['甲的比例','%'],range:[10,100,5],start:50,marks:[50,10,100],
    drag:(x,y,_,step)=>(x-87)/(step<2 || y<180?5.76:2.88),
    draw(percent,step){
      const f=percent/100
      return <>
        {label(360,44,'同种气体，只改变标签比例',ink,26)}
        {series(20,j=>{
          const c=j<20*f?blue:teal
          return ring(87+28.8*(j+.5),95,11,c,c===blue?ice:mint,3)
        })}
        {label(87,150,'甲 '+percent+'%',blue,24,'start')}
        {label(663,150,'乙 '+(100-percent)+'%',teal,24,'end')}
        {step<=1 && <>
          {ring(164,285,43,blue,ice,4)}
          {label(164,295,'甲',blue,26)}
          {arrow(233,285,338,285,ink,4)}
          {series(20,j=>{
            const c=j<20*f?blue:teal
            return ring(394+56*(j%5),204+46*Math.floor(j/5),16,c,c===blue?ice:mint,3)
          })}
          {step===0 && label(360,418,'跟踪一颗甲，它能遇到哪些分子？',ink,25)}
          {step===1 && <>
            {rect(87,389,576*f,31,blue)}{rect(87+576*f,389,576*(1-f),31,teal)}
            {label(375,466,'两色长度分别表示遇到甲、乙的频率占比',ink,23)}
          </>}
        </>}
        {step>=2 && <>
          {rect(87,182,288,288,mint)}
          {rect(87,182,288*f,288*f,blue)}
          {rect(87+288*f,182,288*(1-f),288*f,violet)}
          {rect(87,182+288*f,288*f,288*(1-f),violet)}
          {rect(87+288*f,182+288*f,288*(1-f),288*(1-f),teal)}
          {line(87+288*f,182,87+288*f,470,'white',3)}
          {line(87,182+288*f,375,182+288*f,'white',3)}
          {label(531,207,'碰撞事件占比',ink,24)}
          {series(3,j=>{
            const v=[f*f,2*f*(1-f),(1-f)**2][j],y=265+58*j
            return <>
              {rect(413,y-17,25,25,[blue,violet,teal][j])}
              {label(457,y+6,['甲甲','甲乙','乙乙'][j],ink,24,'start')}
              {label(649,y+6,num(100*v,4)+'%',ink,24,'end')}
            </>
          })}
          {label(535,449,percent===100?'只剩甲甲碰撞':'异色占两块面积',violet,23)}
        </>}
      </>
    },
    read:(_,step)=>step===0?'质量、直径和运动规律不变':step===1?'总频率不变，改变的是两类碰撞的比例':
      step===2?'横纵两边分别按两颗分子的标签分段':'三类占比之和为 100%，总碰撞率不变',
  },
  'td-c03-s04/18':{
    input:['数密度','×10²⁵ m⁻³'],range:[1,5,.1],start:2.5,marks:[2.5,5,1],
    draw(n,step){
      const l=freePath(n)
      return <>
        {label(360,42,'同种硬球　直径 0.35 nm　温度不变',ink,25)}
        {rect(65,88,285,173,ice,muted,3,2)}
        {series(Math.round(10*n),i=>{
          const k=(i*17+9)%50
          return dot(82+28*(k%10)+4*Math.sin(i),107+33*Math.floor(k/10)+5*Math.cos(i),7,blue)
        })}
        {label(208,305,'同体积内的疏密示意',muted,23)}
        {ring(483,176,41,blue,ice,3)}{ring(565,176,41,blue,ice,3)}
        {dot(524,176,6,red)}
        {arrow(399,176,433,176,blue,4,14)}{arrow(650,176,616,176,blue,4,14)}
        {step>0 && <>
          {label(483,111,'记 1',blue,23)}{label(565,111,'记 1',blue,23)}
          {label(525,261,'同一次相遇',red,24)}
        </>}
        {step<2
          ? label(360,408,step===0?'每颗分子都记一次，会怎样？':'从分子记录转成相遇次数，要除以 2',ink,25)
          : <>
            {line(78,415,624,415,ink,2)}
            {series(5,i=><>
              {line(78+135*i,409,78+135*i,423,ink,2)}
              {step>=3 && label(78+135*i,456,50*i,muted,23)}
            </>)}
            {measure(78,78+2.7*l,375,'λ',teal)}
            {step>=3 && label(683,456,'nm',ink,24)}
          </>}
      </>
    },
    read:(n,step)=>step===0?'右图放大一对碰撞中的分子':step===1?'每单位体积每秒发生 nZ/2 次碰撞':
      step===2?'总路程除以自由飞行段数':'平均自由程约 '+num(freePath(n),3)+' nm',
  },
  'td-c03-s04/21':{
    input:['温度','K'],range:[150,600,5],start:300,marks:[300,600,150],
    drag(x,_,previous,step){
      // At first only the mode is marked. Once both means are visible,
      // track the closest of the two markers as the pointer moves.
      const v=Math.max(0,x-86)/.27
      const useRelative=step>=2 && v>speed(previous)*(1+Math.SQRT2)/2
      const factor=step===0?Math.sqrt(Math.PI)/2:useRelative?Math.SQRT2:1
      return (v/(speed(1)*factor))**2
    },
    draw(T,step){
      const a=.028/(2*gasConstant*T)
      const X=(v:number)=>86+.27*v, Y=(f:number)=>353-82*f
      const f=(v:number)=>4000*Math.PI*(a/Math.PI)**1.5*v*v*Math.exp(-a*v*v)
      // The relative velocity of two independent thermal molecules of
      // equal mass has twice the variance in each Cartesian component.
      const relative=(g:number)=>f(g/Math.SQRT2)/Math.SQRT2
      const mean=speed(T), gMean=mean*Math.SQRT2
      return <>
        {label(360,40,'氮气　28 g/mol　直径 0.35 nm　n = 2.5×10²⁵ m⁻³',ink,23)}
        {label(102,90,'速率密度 / (10⁻³ s/m)',ink,24,'start')}
        {series(4,i=><>
          {label(67,Y(i)+8,i,muted,23,'end')}
          {line(86,Y(i),638,Y(i),rule,1.5,'6 7')}
        </>)}
        {arrow(86,353,86,99,ink,2.4,13)}{arrow(86,353,682,353,ink,2.4,13)}
        {series(5,i=><>
          {line(X(400*i),353,X(400*i),361,ink,2)}
          {label(X(400*i),394,400*i,muted,23)}
        </>)}
        {label(696,394,'速率 / (m/s)',ink,23,'end')}
        {curve(v=>[X(v),Y(f(v))],0,2100,blue,4.5,210)}
        {step===0 && dot(X(1/Math.sqrt(a)),Y(f(1/Math.sqrt(a))),7,blue)}
        {step>0 && <>
          {guide(X(mean),Y(f(mean)),X(mean),353,blue)}
          {dot(X(mean),Y(f(mean)),7,blue)}
          {line(362,112,400,112,blue,4)}
          {label(415,121,'平均速率 '+num(mean,3)+' m/s',blue,24,'start')}
        </>}
        {step>=2 && <>
          {path(trace(v=>[X(v),Y(relative(v))],0,2100,210),red,3.7,'none','9 6')}
          {guide(X(gMean),Y(relative(gMean)),X(gMean),353,red)}
          {dot(X(gMean),Y(relative(gMean)),7,red)}
          {line(362,155,400,155,red,3.7,'9 6')}
          {label(415,164,'平均相对速率 '+num(gMean,3)+' m/s',red,23,'start')}
        </>}
        {label(360,467,step===0?'峰值所在的横坐标就是平均速率吗？':
          step===1?'沿横轴看，均值在峰位右侧':'碰撞频率约 '+num(rate(T),3)+' × 10⁹ s⁻¹',ink,25)}
      </>
    },
    read:(T,step)=>step===0?'数密度固定，拖动峰顶改变温度':
      step===1?'平均速率约 '+num(speed(T),3)+' m/s':step===2?'平均碰撞间隔约 '+num(1/rate(T),3)+' ns':
      '平均自由程约 '+num(freePath(2.5),3)+' nm',
  },
}
