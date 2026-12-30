import type { ReactNode } from 'react'
import {
  arrow, blue, curve, dot, guide, ice, ink, label, line, measure, mint, muted, num,
  path, rect, red, rule, teal, trace,
} from '../teaching/figures/kit'
import { series } from './graphs'
import { freePath, gasConstant, speed } from './sketches-3d'
import type { Sketches } from './sketch'

// All three six-direction examples count the same number of upward and
// downward crossings. Only the mean quantity per traveller differs. The
// net arrow refers to that quantity; no bulk flow along z is implied.
function exchange(step:number,delta:number,name:string,unit:string,layer:(upper:boolean,y:number)=>ReactNode) {
  return <>
    {label(360,42,'六方向近似　向上为正，'+unit,ink,24)}
    {arrow(61,383,61,86,ink,2.6,15)}{label(52,74,'z',ink,25)}
    {series(2,i=>{
      const y=i?353:138
      return <>
        {rect(87,y-63,417,126,ice)}
        {layer(!i,y)}
      </>
    })}
    {line(84,245,664,245,muted,2.5,'8 7')}
    {label(95,254,'截面',muted,23,'start')}
    {arrow(397,177,397,309,teal,4,16)}
    {arrow(463,309,463,177,blue,4,16)}
    {dot(397,177,7,teal)}{dot(463,309,7,blue)}
    {step>=2 && <>
      {label(599,110,'净'+name+'通量',ink,23)}
      {delta===0 ? label(596,254,'0',ink,28) :
        arrow(596,245-87*delta,596,245+87*delta,delta>0?red:blue,6,19)}
    </>}
    {label(360,470,step<2?'两边穿过的分子数相同，每颗带来的量呢？':
      '比较从下方带来的量和从上方带来的量',muted,24)}
  </>
}
function net(delta:number,name:string) {
  return delta===0?'平均携带量相等，净通量为零':name+'通量'+(delta>0?'为负，净传递向下':'为正，净传递向上')
}
const pulseD=[10,15,20] // numerical values in mm²/s
const airD=(v:number)=>68*v/30000 // numerical value in 10⁻⁵ m²/s
function nitrogen(n:number) {
  // Return μm²/μs, μPa·s and mW/(m·K) respectively. Do not use the
  // displayed rounded 12.15 as input for the viscosity or conductivity.
  const rho=1e25*n*.028/6.02214076e23
  const D=speed(300)*freePath(n)/3000
  const eta=rho*D
  const k=eta*gasConstant*2.5/.028/1000
  return {rho,D,eta,k}
}
export const transport:Sketches={
  'td-c03-s06/9':{
    input:['上层标记比','%'],range:[44,56,2],start:54,marks:[54,50,46],
    draw:(p,step)=>exchange(step,(p-50)/6,'标记','每层示意 50 颗',(upper,y)=>{
      const n=upper?p/2:25
      return <>
        {series(50,i=>{
          const active=(i*13)%50<n
          return dot(109+17*(i%10),y-40+19*Math.floor(i/10),6.5,active?blue:'white',active?blue:rule,1.5)
        })}
        {label(328,y-9,n+' 颗',blue,23)}
        {step>0 && label(328,y+29,n*2+'%',blue,24)}
      </>
    }),
    read:(p,step)=>step===0?'只给蓝点加标记，其余分子不带标记':
      step===1?'上层 '+p/2+' 颗带标记，占 '+p+'%':net(p-50,'标记粒子'),
  },
  'td-c03-s06/12':{
    input:['上层流速','m/s'],range:[0,2,.1],start:1.5,marks:[1.5,1,.5],
    drag:x=>(x-120)/119,
    draw:(u,step)=>exchange(step,u-1,'动量','流速向右为正',(upper,y)=>{
      const speed=upper?u:1
      return <>
        {label(217,y-20,'流速 '+num(speed)+' m/s',ink,24)}
        {arrow(120,y+6,120+119*speed,y+6,blue,5)}
        {dot(120,y+6,6,blue)}
        {step>0 && <>
          {arrow(211,y+37,144,y+37,muted,3,12)}
          {arrow(232,y+37,299,y+37,muted,3,12)}
        </>}
      </>
    }),
    read:(u,step)=>step===0?'上层和下层谁带来更多向右的动量？':
      step===1?'灰箭头表示相消的热运动分量':net(u-1,'水平动量'),
  },
  'td-c03-s06/14':{
    input:['上层温度','K'],range:[294,306,1],start:303,marks:[303,300,297],
    drag:x=>294+(x-117)/20,
    draw:(T,step)=>exchange(step,(T-300)/6,'能量','刚性双原子气体',(upper,y)=>{
      const t=upper?T:300, x=117+(t-294)*20
      return <>
        {label(237,y-19,'温度 '+t+' K',ink,25)}
        {line(117,y+4,357,y+4,rule,4)}
        {series(13,i=>line(117+20*i,y,117+20*i,y+10,muted,2))}
        {dot(x,y+4,10,t>300?red:t===300?teal:blue)}
        {label(117,y+44,'294',muted,23)}{label(357,y+44,'306',muted,23)}
      </>
    }),
    read:(T,step)=>step===0?'只比较热运动能量，忽略宏观对流':
      step===1?'单分子定容热容约 3.45×10⁻²³ J/K':net(T-300,'能量'),
  },
  'td-c03-s06/16':{
    input:['方向余弦 μ',''],range:[0,1,.01],start:.6,marks:[.6,1,0],
    drag:(x,y)=>x<364?(y-250)/130:(x-419)/233,
    draw(mu,step){
      // Use the continuous-angle argument of page 8, not the single
      // normal flight of the six-direction approximation on pages 9–14.
      const X=(u:number)=>419+233*u, Y=(v:number)=>367-234*v
      const h=130*mu, dx=130*Math.sqrt(1-mu*mu)
      return <>
        {label(360,41,'沿用连续方向模型　取一次飞行距离为 λ',ink,24)}
        {label(184,93,'回溯高度 λμ',teal,24)}
        {line(28,250,345,250,ink,3)}
        {guide(186,113,186,387,muted)}
        {guide(186-dx,250+h,186,250+h,teal)}
        {arrow(186-dx,250+h,186,250,blue,5,17)}
        {dot(186-dx,250+h,8,blue)}
        {dot(186,250,6,ink)}
        {line(186,250,186,250+h,teal,3)}
        {label(184,422,mu===0?'沿截面平行飞行':'从下方飞向截面',ink,23)}
        {label(535,93,'方向权重',ink,24)}
        {arrow(419,367,683,367,ink,2.5,15)}{arrow(419,367,419,110,ink,2.5,15)}
        {label(400,141,'1',muted,23)}{label(400,376,'0',muted,23)}
        {label(652,404,'1',muted,23)}{label(529,404,'μ',ink,25)}
        {step===0 && guide(X(mu),133,X(mu),367,teal)}
        {step===0 && label(540,231,'两次投影',blue,25)}
        {step>0 && <>
          {path(trace(u=>[X(u),Y(u*u)],0,1,80)+' L652 367 Z','none',0,mint)}
          {curve(u=>[X(u),Y(u*u)],0,1,blue,4)}
          {guide(X(mu),Y(mu*mu),X(mu),367,teal)}
          {dot(X(mu),Y(mu*mu),8,blue)}
          {label(537,167,'μ²',blue,25)}
        </>}
        {label(360,477,['先看穿越机会，再看回溯高度','标记比例的梯度','水平动量的梯度','平均内能的梯度','三个系数共享同一方向积分'][step],ink,24)}
      </>
    },
    read:(mu,step)=>step===0?'改变方向，法向投影怎样变？':
      '方向权重 '+num(mu*mu)+'，曲线下面积为 1/3',
  },
  'td-c03-s06/17':{
    input:['经过时间','s'],range:[.2,4,.1],start:1,marks:[1,4,.2],
    drag(x,y,_,step){
      // The twin markers lie at ±σ, where the normalized peak is exp(−½).
      const row=Math.round((y-165+77*Math.exp(-.5))/116)
      const j=Math.max(0,Math.min(2,step-1,row))
      return ((x-421)/7.6)**2/(2*pulseD[j])
    },
    draw(t,step){
      const X=(x:number)=>421+7.6*x
      return <>
        {label(360,43,'一维脉冲示例　各曲线按自身峰高归一',ink,24)}
        {series(Math.max(1,Math.min(3,step)),j=>{
          const coeff=pulseD[j], y=165+116*j, c=[blue,teal,red][j]
          const f=(x:number)=>Math.exp(-x*x/(4*coeff*t))
          const sigma=Math.sqrt(2*coeff*t)
          return <>
            {line(177,y,665,y,muted,2)}
            {guide(X(0),y-83,X(0),y)}
            {curve(x=>[X(x),y-77*f(x)],-32,32,c,4)}
            {label(82,y-51,['标记','动量','温度'][j],c,24)}
            {step>0 && label(82,y-12,['D','ν','αₚ'][j]+' = '+coeff,c,24)}
            {dot(X(-sigma),y-77*f(sigma),6,c)}
            {dot(X(sigma),y-77*f(sigma),6,c)}
          </>
        })}
        {[-30,-15,0,15,30].map(x=><g key={x}>
          {line(X(x),401,X(x),408,muted,2)}
          {label(X(x),436,num(x),muted,23)}
        </g>)}
        {line(X(-32),401,X(32),401,muted,2)}
        {label(388,480,step===0?'横轴为位置 / mm':'位置 / mm　系数单位均为 mm²/s',ink,23)}
      </>
    },
    read:(t,step)=>step===0?'脉冲越展越宽，宽度和时间成正比吗？':
      step===1?'标记分布标准差 '+num(Math.sqrt(20*t),3)+' mm':
      step===2?'两点在中心两侧各距一个标准差':'近等压示例，Pr = 15/20 = 0.75',
  },
  'td-c03-s06/22':{
    input:['平均速率','m/s'],range:[350,600,5],start:470,marks:[470,600,350],
    drag:x=>(x-89)/.89,
    draw(v,step){
      const D=airD(v)
      return <>
        {label(360,39,'空气估算　自由程 68 nm　密度 1.2 kg/m³',ink,24)}
        {label(360,90,'按平均速率计算 1 ns 内的总路程',muted,24)}
        {line(89,151,623,151,rule,3)}
        {line(89,151,89+.89*v,151,blue,6)}
        {dot(89+.89*v,151,8,blue)}
        {series(9,j=>line(89+.89*68*j,140,89+.89*68*j,162,ink,2.5))}
        {measure(89,89+.89*68,194,'λ',teal,true)}
        {label(408,226,'每格 68 nm，路程 '+v+' nm',ink,24)}
        {step===0 && label(360,354,'一个平均自由程有多少米？',ink,25)}
        {series(Math.min(step,3),i=>{
          const y=296+66*i,c=[blue,teal,red][i]
          return <>
            {label(65,y,['扩散','黏度','导热'][i],c,25,'start')}
            {line(153,y-8,244,y-8,rule,2,'6 6')}
            {label(270,y,['D ≈ '+num(D,3)+' × 10⁻⁵ m²/s',
              'η ≈ '+num(1.2*D,3)+' × 10⁻⁵ Pa·s',
              'κ ≈ '+num(.00864*D,3)+' W/(m·K)'][i],c,25,'start')}
          </>
        })}
        {step>=3 && label(360,483,'取定容比热容 720 J/(kg·K)',muted,23)}
      </>
    },
    read:(v,step)=>step===0?'固定密度和自由程，只改变平均速率':
      step<3?'1 ns 内约走过 '+num(v/68,3)+' 个平均自由程':'数值仅为跨层交换模型的量级估计',
  },
  'td-c03-s06/23':{
    input:['数密度','×10²⁵ m⁻³'],range:[1.2,3.6,.1],start:2.4,marks:[2.4,1.2,3.6],
    draw(n,step){
      const {rho,D,eta,k}=nitrogen(n)
      return <>
        {label(360,40,'氮气硬球　300 K　28 g/mol　直径 0.35 nm',ink,24)}
        {rect(65,90,308,176,ice,muted,3,2)}
        {series(Math.round(n*10),i=>{
          const j=(i*13+8)%36, x=87+34*(j%9),y=114+42*Math.floor(j/9)
          return <>
            {dot(x-5,y,7,blue,'white',1)}
            {dot(x+5,y,7,blue,'white',1)}
          </>
        })}
        {label(217,310,'同体积示意',muted,24)}
        {label(525,133,'质量密度',ink,24)}
        {step>0 && <>
          {line(417,202,658,202,rule,3)}
          {rect(417,172,136*rho,30,teal)}
          {label(537,251,num(rho,4)+' kg/m³',teal,25)}
        </>}
        {step===0 && label(538,207,'每立方米多少千克？',blue,24)}
        {step>=2 && <>
          {label(360,365,'D = '+num(D,4)+' μm²/μs　η ≈ '+num(eta,4)+' μPa·s',blue,25)}
          {label(360,425,step===2?'1 μm²/μs = 10⁻⁶ m²/s':
            'κ ≈ '+num(k,4)+' mW/(m·K)',teal,25)}
        </>}
        {step>=3 && label(360,478,'平动与转动参与，定容比热容约 742 J/(kg·K)',muted,23)}
      </>
    },
    read:(n,step)=>step===0?'把摩尔质量先换成千克每摩尔':step===1?'单颗质量约 4.65×10⁻²⁶ kg':
      step===2?'D ≈ '+num(nitrogen(n).D/10,4)+' × 10⁻⁵ m²/s':'热导率约 '+num(nitrogen(n).k/1000,4)+' W/(m·K)',
  },
}
