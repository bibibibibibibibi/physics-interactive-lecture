import {
  PI, sin, cos, sqrt, deg, clamp, blue, teal, red, ink, muted, ice, mint, rule,
  rect, line, arrow, label, arc, dot, ring, guide, curve, path, repeat,
} from '../teaching/figures/kit'
import { type Instrument, scene, horizontal, fmt, result, tag } from '../kinematics/instruments'
import { paper, keys, gauges, frame, bench, trolley, bob, tabs, select } from '../dynamics/apparatus'

// Milliseconds on the abscissa. Both profiles have exactly −3 N·s of area.
// Average sin^16 on half a period = binom(16,8)/4^8.
export function impact(t:number,ms:number,peaked=false) {
  if(t<=0||t>=ms)return 0
  const a=sin(PI*t/ms)
  return -3000/ms*(peaked?a**16*65536/12870:2*a*a)
}
export function rebound(t:number,speed=5){
  const u=clamp(t/50,0,1)
  const v=10-(10+speed)*(u-sin(2*PI*u)/(2*PI))
  return {v,p:.2*v,impulse:.2*(v-10)}
}
export const impulseDelta=(angle:number)=>4*sin(angle*deg/2)
export const wallForce=(angle:number)=>20*cos(angle*deg)
export const handSupport=(ms:number)=>.5+200/ms
export const cartsPush=(hand:number)=>({left:hand-3,right:3,total:hand})

function ballAndNet(ms:number){
  const bow=ms*1.2
  return <>
    {keys(['入射',blue],['反弹',teal],['接触时间',ink])}
    {rect(451,79,207,265,'#f3f7fd','none',15)}
    {line(480,94,480,324,rule,4,'6 8')}
    {repeat(6,i=>curve(u=>[468+5*i+bow*sin(u*PI),95+228*u],0,1,muted,2))}
    {repeat(15,i=>{const a=(i+1)/16;return line(468+bow*sin(a*PI),95+228*a,493+bow*sin(a*PI),95+228*a,muted,2)})}
    {ring(480,95,8,ink,ice)}{ring(480,323,8,ink,ice)}
    {arrow(106,142,392,142,blue,6)}{bob(106,142,23)}
    {label(256,118,'+10 m/s',blue)}
    {arrow(392,270,249,270,teal,6)}{bob(392,270,23,teal)}{label(319,320,'−5 m/s',teal)}
    {guide(484,208,480+bow,208)}{label(234,215,'同一只球　0.20 kg',ink,24)}
    {label(552,372,'球网形变示意',muted,21)}
    {gauges(['碰前动量','+2 kg·m/s',blue],['碰后动量','−1 kg·m/s',teal],['接触时间',fmt(ms,0)+' ms',ink])}
  </>
}
const pulses=paper(100,0,-160,0,[96,99,518,236])
function pulse(ms:number,s:number,final=false){
  const d=final?paper(100,0,-320,0,[96,99,518,236]):pulses
  const peak=final&&s>=3, col=peak?teal:blue
  const mean=-3000/ms,shade=peak?mint:ice
  return <>
    {tag(80,42,final?'第一次 · 50 ms':'水平力',blue)}
    {tag(379,42,peak?'分布更集中':final?'第二次':'等效矩形',final?teal:red)}
    {d.grid([0,25,50,75,100],final?[-320,-240,-160,-80,0]:[-160,-120,-80,-40,0],'t / ms','Fₓ / N')}
    {d.area(t=>impact(t,ms,peak),0,ms,shade)}
    {!final&&<>{rect(d.x(0),d.y(0),d.x(ms)-d.x(0),d.y(mean)-d.y(0),'#ff9b5d2b',red,0,2)}
      {line(d.x(0),d.y(mean),d.x(ms),d.y(mean),red,4,'8 6')}</>}
    {final&&d.graph(t=>impact(t,50),blue,0,50)}
    {d.graph(t=>impact(t,ms,peak),final?teal:col,0,ms)}
    {dot(d.x(ms/2),d.y(impact(ms/2,ms,peak)),7,final?teal:col)}
    {gauges(['冲量',final||s>1?'−3 N·s':'待求',ink],['平均力',s>=(final?2:3)?fmt(mean)+' N':'？',red],['峰值大小',final&&s<3?'？':fmt(-impact(ms/2,ms,peak),1)+' N',col])}
  </>
}
function timeView(t:number,s:number,state:boolean){
  const d=paper(50,0,-120,0,[85,97,503,234])
  const F=impact(t,50),one=state&&s>1
  const {p,impulse}=rebound(t,one?10:5)
  return <>
    {state?<>{keys(['动量 pₓ',blue],['合冲量 Iₓ',red])}
      {label(360,101,one?'换网 · 等速率反弹':'原网 · 以 5 m/s 反弹',ink,25)}
      {guide(486,129,486,366)}
      {arrow(486,174,642,174,muted,6)}
      {label(425,182,'初动量',muted,23,'end')}
      {arrow(486,246,486+78*p,246,blue,6)}
      {label(210,254,'此刻动量',blue,23)}
      {s!==2&&arrow(486,318,486+78*impulse,318,red,6)}
      {label(105,326,'合冲量',red,23)}
      {dot(486,246,5,blue)}{s===2?label(300,325,'？',red,28):dot(486,318,5,red)}
      {gauges(['时间',fmt(t)+' ms',ink],['动量',fmt(p)+' kg·m/s',blue],['合冲量',s===2?'先预测':fmt(impulse)+' N·s',red])}
    </>:<>
      {keys(['瞬时力',blue],['累积的冲量',teal])}
      {d.grid([0,10,20,30,40,50],[-120,-80,-40,0],'t / ms','Fₓ / N')}
      {s>=2&&d.area(u=>impact(u,50),0,t,mint)}
      {s>=2&&repeat(25,i=>{const u=i*2,w=clamp(t-u,0,2);return w>0&&rect(d.x(u),d.y(0),d.x(u+w)-d.x(u),d.y(impact(u+w/2,50))-d.y(0),'#019d8217',teal,0,1.6)})}
      {d.graph(u=>impact(u,50),blue)}{d.cursor(t,[F,blue])}
      {gauges(['已用时间',fmt(t)+' ms',ink],['水平力',fmt(F,1)+' N',blue],['冲量',s>1?fmt(impulse)+' N·s':'？',teal])}
    </>}
  </>
}
function turn(a:number,s:number){
  const x=334+200*cos(a*deg),y=295-200*sin(a*deg)
  return <>
    {keys(['初动量',blue],['末动量',teal],['合冲量',red])}
    {curve(u=>[334+200*cos(u),295-200*sin(u)],0,PI,rule,2.4)}
    {line(82,295,600,295,rule,2)}
    {arc(334,295,54,0,a*deg,muted)}
    {arrow(334,295,534,295,blue,a<2||a>178?12:6)}
    {arrow(334,295,x,y,teal,5)}
    {s>=3&&a>0&&arrow(534,295,x,y,red,5)}
    {dot(334,295,6,ink)}{dot(534,295,6,blue)}{dot(x,y,6,teal)}
    {label(334,357,a<1?'两支动量重合，方向相同':a>179?'末动量与初动量反向':'两支动量的大小均为 2 kg·m/s',muted,23)}
    {gauges(['夹角',fmt(a)+'°',ink],['冲量大小',s<3?'？':fmt(impulseDelta(a))+' N·s',red])}
  </>
}
function wall(a:number,s:number,page:number){
  const u=cos(a*deg),v=sin(a*deg),L=159
  const x=425,y=210,dx=u*L,dy=v*L
  // Offset the two rays near normal incidence so both directions remain visible.
  const gap=14*clamp(1-a/10,0,1)
  const resultPage=page===13,seeProjection=s>1||resultPage
  return <>
    {tag(50,44,'入射',blue)}{tag(264,44,'反射',teal)}
    {rect(448,48,23,323,'#cfdeec',muted,6)}
    {repeat(12,i=>line(475,76+i*25,492,61+i*25,rule,2))}
    {guide(80,y,x,y,muted)}
    {arc(x,y,66,PI-a*deg,PI,red,2.8)}
    {arrow(x-dx,y+dy+gap,x-22*u,y+22*v+gap,blue,5)}{arrow(x,y-gap,x-dx,y-dy-gap,teal,5)}
    {a>10&&seeProjection&&<>{guide(x-dx,y-dy,x-dx,y+dy,muted)}
      {arrow(x-dx,y+dy,x,y+dy,blue,3,14)}{arrow(x,y-dy,x-dx,y-dy,teal,3,14)}</>}
    {bob(x,y,19,ink)}
    {label(102,185,'法线',muted,23)}
    {label(595,80,'入射角',muted,23)}{label(595,122,fmt(a)+'°',ink,31)}
    {label(594,193,page===5?'向右为正':'向左为正',ink,23)}
    {page!==5&&s>=3&&<>{arrow(481,278,481+176*u,278,red,6)}{label(586,332,'球对板',red,23)}</>}
    {page===5?gauges(['水平初速',fmt(10*u)+' m/s',blue],['水平末速',s>=2?fmt(-10*u)+' m/s':'？',teal],['竖直速度',s>=3?fmt(10*v)+' m/s':'？',ink]):
      gauges(['法向速率',fmt(10*u)+' m/s',ink],['球受的平均力',resultPage&&s>=2?fmt(wallForce(a),1)+' N':'？',blue],['板受的平均力',resultPage&&s>=3?fmt(-wallForce(a),1)+' N':'？',red])}
  </>
}
function plate(page:number){
  return scene('改变入射角','让球擦过墙面，冲量怎样变？',
    page===5?'球的速率为每秒十米。入射角从法线量起，向右为正。':'钢球质量五十克，接触五十毫秒。法向正方向朝左。光滑板，入射和反射速率均为每秒十米。',
    '入射角','°',[0,75,1,45],[0,30,45,60],(v,s,j)=>wall(v,page===12&&j===3?2:s,page),
    (a,s)=>page===5?result('水平速度变化',-20*cos(a*deg),'m/s'):page===12||s<2?'沿板方向不传递冲量':result('板受力大小',wallForce(a),'N',1),
    {drag:([x,y])=>Math.atan2(Math.abs(y-210),Math.max(0,425-x))/deg})
}
function system(page:number) {
  const boundary=page===9
  const names=['只选甲','只选乙','两车和弹簧']
  return scene(boundary?'画系统边界':'推甲车',boundary?'框里有谁？':'手的推力能抵消弹簧的作用吗？',
    boundary?'两车靠轻弹簧互推。手已松开，水平轨道光滑，取向右为正。':'轻弹簧分别给两车向左和向右三牛顿秒的冲量，另有手向右推甲。比较相同时间间隔。',
    boundary?'研究对象':'手的冲量',boundary?'':'N·s',boundary?[1,3,1,1]:[0,5,.05,2],boundary?[1,2,3]:[0,1,2,5],
    (v,s)=>{
      const hand=boundary?0:v,{left,right,total}=cartsPush(hand),whole=boundary?v===3:page===7
      const q=(a:number)=>fmt(a)+' N·s'
      return <>
        {boundary?tabs(v,names):keys(['弹簧对甲',blue],['弹簧对乙',teal],['手对甲',red])}
        {whole?frame(82,88,554,218,teal):boundary?frame(v===1?123:417,88,180,218):null}
        {bench(66,276,588)}
        {trolley(213,276,blue)}{trolley(507,276,teal)}
        {curve(u=>[256+208*u,246+13*sin(22*PI*u)],0,1,muted,3.1)}
        {arrow(213,140,102,140,blue,6)}{arrow(507,140,618,140,teal,6)}
        {hand>0&&arrow(213,182,213+37*hand,182,red,6)}
        {label(211,211,'甲',blue,23)}{label(509,211,'乙',teal,23)}
        {label(360,357,boundary?names[v-1]+'　·　看哪些作用跨过边界':'水平向右为正',muted,23)}
        {gauges(['甲的动量变化',page===6&&s<2?'？':q(left),blue],['乙的动量变化',page===6&&s<3?'？':q(right),teal],
          ['两车总变化',whole&&s>=3?q(total):'？',ink])}
      </>
    },(v,s)=>boundary?(v===3?'水平外冲量为零':'弹簧从边界外施力'):
      page===7&&s>=3?result('总外冲量',v,'N·s'):result('弹簧给甲的冲量',-3,'N·s'),
    boundary?{...select(names),drag:([x])=>x<300?1:x>420?2:3,atBuild:{2:3,3:3}}:{drag:horizontal(213,185,0,5),atBuild:page===7?{2:1,3:1}:{}})
}
export function chainSpeed(y:number,start=.2,g=10) {
  return sqrt(Math.max(0,2*g*y*(1-(start/y)**3)/3))
}
function chain(page:number){
  return scene('拖动链端','把初始的二十厘米略去，误差有多大？',
    '全长 1.4 m，线密度 1 kg/m，初始悬长 0.20 m，重力加速度取 10 m/s²。桌面支持力只平衡堆积部分的重力。',
    '悬长 y','m',[.2,1.2,.01,.2],[.2,.4,.8,1.2],(y,s)=>{
      const h=105+209*y,m=1.4-y,v=chainSpeed(y), plot=page===16
      const d=paper(1.2,3,0,.2,[364,107,252,212])
      return <>
        {bench(24,92,108)}{bench(169,92,82)}
        {curve(u=>[145+107*u+11*sin(25*u),86-34*u+5*cos(25*u)],0,m/1.2,muted,6)}
        {path('M147 105 Q147 92 145 91',ink,6)}
        {line(147,105,147,h,blue,7)}
        {repeat(Math.floor((h-105)/14),i=><ellipse cx={147} cy={112+14*i} rx={5} ry={8} stroke={ink} fill="white" strokeWidth={2.2}/>)}
        {dot(147,h,9,teal)}{guide(147,h,55,h)}
        {line(55,121,55,h,muted,2.5)}{line(46,121,64,121,muted)}
        {label(29,(121+h)/2+7,'y',blue,25)}
        {arrow(199,142,199,142+v*60,teal,5)}{label(217,163,'v',teal,26)}
        {plot?<>
          {tag(305,38,'保留初值',blue)}{s>=4&&tag(507,38,'长链近似',teal)}
          {d.grid([.2,.4,.8,1.2],[0,1,2,3],'y / m','v / (m/s)')}
          {s>=4&&d.graph(u=>sqrt(20*u/3),teal,.2,1.2,true)}
          {curve(q=>d.point(.2+q*q,chainSpeed(.2+q*q)),0,1,blue)}
          {d.cursor(y,[v,blue])}
        </>:<>
          {label(482,68,'整条链的质量固定',ink,27)}
          {rect(312,110,340,32,ice,'none',6)}
          {rect(312,110,340*y/1.4,32,blue,'none',5)}
          {label(482,185,'运动段  '+fmt(y)+' kg',blue,25)}
          {label(482,229,'静止段  '+fmt(m)+' kg',muted,25)}
          {label(482,306,page===14?'哪些链节获得了动量？':'新加入质量率  '+fmt(v)+' kg/s',teal,23)}
        </>}
        {gauges(['悬长',fmt(y)+' m',ink],
          plot?['速率',s>=3?fmt(v)+' m/s':'？',blue]:['下垂段重力',fmt(y*10)+' N',red],
          plot?['近似速率',s>=4?fmt(sqrt(20*y/3))+' m/s':'？',teal]:['运动质量',fmt(y)+' kg',blue])}
      </>
    },(y,s)=>plotOrLength(y,s,page),{drag:([x,y])=>page===16&&x>300?.2+(x-364)/252:(y-105)/209})
}
const plotOrLength=(y:number,s:number,page:number)=>page===16&&s>=3?result('速率',chainSpeed(y),'m/s'):result('运动段的长度',y,'m')

export const impulse:Instrument[]=[
  scene('放松球网','接触时间加倍，平均力多大？','入射和反弹速度分别为正十和负五米每秒。改变接触时间，形变仅作示意。',
    '接触时间','ms',[50,100,1,50],[50,75,100],ballAndNet,(v,s)=>s<3?'哪张网推球更用力？':result('水平平均力',-3000/v,'N'),{drag:horizontal(540,60,50,100)}),
  scene('拖动时间线','瞬时力与累积量怎样变化？','测得的力用正弦平方脉冲模拟。曲线下面积取负，毫秒须换算成秒。','时刻','ms',[0,50,.1,0],[0,10,25,50],
    (v,s)=>timeView(v,s,false),(v,s)=>s<2?result('瞬时力',impact(v,50),'N'):result('冲量',rebound(v).impulse,'N·s'),{drag:horizontal(85,503,0,50)}),
  scene('逐帧看动量','球的动量先变到零，再反向','同速率反弹。质量为 0.20 kg，接触时间五十毫秒，力取正弦平方脉冲。',
    '时刻','ms',[0,50,.1,0],[0,12.5,25,50],(v,s)=>timeView(v,s,true),(v,s)=>s>=3?result('合冲量',rebound(v,10).impulse,'N·s'):'读箭头的方向',{atBuild:{2:0,3:50}}),
  scene('转动末动量','速率不变，冲量能有多大？','动量大小均为 2 kg·m/s。拖动末动量的箭头尖端，从初动量末端画出差矢量。',
    '转角','°',[0,180,1,90],[0,60,90,180],turn,(v,s)=>s>=3?result('合冲量大小',impulseDelta(v),'N·s'):'从初态指向末态',
    {drag:([x,y])=>Math.atan2(Math.max(0,295-y),x-334)/deg}),
  plate(5),system(6),system(7),
  scene('推第三块','三个滑块都动，总动量一定不为零吗？','前两块动量为正四和负三千克米每秒。只改变第三块。','第三块动量','kg·m/s',[-3,3,.1,-1],[-3,-1,0,2],
    (v,s)=><>
      {label(360,51,'水平动量　/　(kg·m/s)',muted,24)}
      {guide(343,75,343,375)}
      {[4,-3,v,1+v].map((z,i)=>{const y=110+78*i,c=[blue,teal,red,ink][i];return <g key={i}>
        {label(96,y+8,['甲','乙','丙','总和'][i],c,24)}
        {dot(343,y,5,c)}{arrow(343,y,343+51*z,y,c,6)}{label(633,y+8,fmt(z),c,25)}
      </g>})}
      {gauges(['总动量',fmt(v+1)+' kg·m/s',ink],['从丙为 −1 算起',s>=2?fmt(v+1)+' N·s':'？',red])}
    </>,v=>result('总动量',1+v,'kg·m/s'),{drag:horizontal(190,306,-3,3)}),
  system(9),
  scene('拉宽脉冲','保持面积，改变时间','合冲量为负三牛顿秒。正弦平方脉冲下方的有向面积与矩形相同。',
    '接触时间','ms',[50,100,1,50],[50,75,100],(v,s)=>pulse(v,s),(v,s)=>s>=3?result('平均力',-3000/v,'N'):'矩形与曲线的有向面积相同',{drag:pulses.drag}),
  scene('延长接球时间','手托住鸡蛋用了多大力？','鸡蛋质量五十克。入手时速率每秒四米，用匀减速模型估计手后撤的距离。','接球时间','ms',[20,100,1,20],[20,50,100],
    (v,s)=>{
      const y=84+2.15*v,N=handSupport(v)
      return <>
        {tag(52,40,'平均托力',teal)}{tag(252,40,'重力',red)}
        {guide(45,84,393,84)}
        {arrow(87,84,87,y,blue,4)}
        {label(65,207,'下',blue,21)}
        {path('M140 '+(y+23)+'q10 -10 65 0q65 7 110 -2l74 -6v41l-127 12q-80 12 -122 -45Z',muted,3,'#f8e5d1')}
        {path('M178 '+(y+29)+'q28 12 89 2',muted,2)}
        <ellipse cx={228} cy={y} rx={19} ry={26} fill="#fff4d9" stroke={ink} strokeWidth={2.5}/>
        {line(428,306,676,306,muted,2)}
        {rect(475,306-N*20,56,N*20,teal,'none',3)}
        {rect(585,296,56,10,red,'none',3)}
        {label(503,348,'托力',teal,23)}{label(613,348,'重力',red,23)}
        {label(503,290-N*20,s<2?'？':fmt(N)+' N',teal,22)}{label(613,269,'0.5 N',red,22)}
        {gauges(['下移距离',fmt(v*.2)+' cm',blue],['平均合力',s<2?'？':fmt(200/v)+' N',ink],['平均托力',s<2?'？':fmt(N)+' N',teal])}
      </>
    },(v,s)=>s<2?'向下运动，合冲量向上':result('手的平均托力',handSupport(v),'N'),{drag:([,y])=>(y-84)/2.15}),
  plate(12),plate(13),chain(14),chain(15),chain(16),
  scene('比较峰值','力的峰值由冲量唯一决定吗？','蓝线接触五十毫秒，绿线的形状更集中，二者的水平冲量均为负三牛顿秒。','接触时间','ms',[50,100,1,100],[50,80,100],
    (v,s)=>pulse(v,s,true),(v,s)=>s<3?'平均力和峰值会一起减半吗？':result('绿色峰值大小',-impact(v/2,v,true),'N',1),{drag:pulses.drag}),
]
