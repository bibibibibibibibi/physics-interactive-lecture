import {
  type Point, blue, teal, red, muted, ink, ice, mint, rule, PI, sin, cos, deg, abs, atan2, sqrt, exp, clamp,
  rect, guide, line, arrow, measure, ring, curve, arc, label, dot, repeat,
} from '../teaching/figures/kit'
import { type Instrument, scene, result, rail, horizontal, fmt } from '../kinematics/instruments'
import { paper, frame, tabs, select, weight, keys, gauges, cord, bob, tube, trolley, vector } from './apparatus'
import { atwood, circle, cone, projectile, landing, flightAt, settling, g } from './solutions'

function pulley(cx:number,Y:number,a:number,r:number) {
  return <>
    {ring(cx,Y,r,ink,ice,3)}{ring(cx,Y,r-10,muted,'white',2)}
    {repeat(5,i=>{
      const angle=a+2*PI*i/5
      return line(cx,Y,cx+(r-10)*cos(angle),Y-(r-10)*sin(angle),'#93aecb',7)
    })}
    {rect(cx-7,Y-r-25,14,r+26,muted,'none',6)}
    {dot(cx,Y,11,ink)}
    {arc(cx,Y,r,0,PI,ink,6)}
    {arc(cx,Y,r,0,PI,muted,2)}
  </>
}
const pulleyObjects=['只看甲','只看乙','找约束']
function atwoodDemo(page:number) {
  const elevator=page===7||page===8,choose=page===3,displace=page===4
  const drag=([x,y]:Point)=>elevator?(194-y)/32:displace?(y-287)*(x<270?1:-1)/140:(x-80)/112
  return scene(elevator?'加速电梯':choose?'圈选对象':displace?'拉动绳子':'换砝码',
    elevator?'甲一定向下加速吗？':choose?'哪几支力能相加？':displace?'左边下降多少，右边要升多少？':'互换轻重，读数怎样变？',
    elevator?'甲 3 kg，乙 2 kg。两端分别以向下、向上为正。竖直拖动电梯加速度箭头，比较相对于电梯和地面的读数。':
    choose?'轮轴无摩擦，滑轮转动惯量忽略，绳不可伸长。分别隔离两块砝码，单独写出两条方程。':
    displace?'两段直绳起初各长 1 m。上下拖动一个砝码，观察两段长度之和。两侧均向下为正。':
    '保持乙 2 kg，调节甲的质量。甲向下、乙向上为正。每次从静止释放，比较同一时刻的状态。',
    elevator?'电梯加速度':choose?'研究对象':displace?'甲的位移':'甲的质量',
    elevator?'m/s²':choose?'':displace?'m':'kg',
    choose?[1,3,1,1]:displace?[-.45,.45,.01,0]:elevator?[0,4,.01,0]:[1,6,.01,3],
    choose?[1,2,3]:displace?[-.4,0,.1,.4]:elevator?[0,2,2.5,3]:[1,2,3,6],
    (v,s,j,z)=>{
      const m=elevator||choose||displace?3:v,A=elevator?v:0
      const {relative,one,two,T}=atwood(m,A)
      const pick=choose?Math.round(v):3
      const ref=page===7?s>2:page===8
      const R=92,X=270,Y=109
      const shift=displace?v*140:choose?0:relative*11.2*(j&&page===1&&s===1?clamp(z*.6,0,1)**2:1)
      const showT=s>=4||page===6&&s>=3||page===25&&(s!==2||m===2)
      const forces=choose||page===5||page===6||page===8
      const drawMass=(left:boolean)=>{
        const x=X+(left?-R:R),y=(displace?287:265)+(left?shift:-shift),k=left?m:2,c=left?blue:teal
        const active=pick===3||pick===(left?1:2)
        return <g>
          {cord(x,Y,x,y-38)}
          {choose&&active&&frame(x-63,y-46,126,87,c)}
          {weight(x,y,left?'甲':'乙',c)}
          {forces&&active&&<>
            {arrow(x-28,y-12,x-28,y-12-T*1.68,teal,4,12)}
            {arrow(x+28,y+6,x+28,y+6+k*g*1.68,red,4,12)}
          </>}
          {displace&&<>
            {guide(x-42,249,x+44,249,muted)}{guide(x,y-38,x+(left?-72:68),y-38,muted)}
            {arrow(x+(left?-72:68),Y,x+(left?-72:68),y-38,muted,2)}
            {label(x+(left?-88:84),Y+57,left?'y₁':'y₂',muted,23)}
          </>}
          {(!displace&&!choose)&&<>
            {arrow(x+(left?-65:67),y,x+(left?-65:67),y+(left?1:-1)*(ref?(left?one:two):relative)*13,ink,4)}
          </>}
        </g>
      }
      return <>
        {elevator&&rect(42,7,452,380,'#f1f6fc',rule,16)}
        {pulley(X,Y,shift/R,R)}
        {drawMass(true)}{drawMass(false)}
        {choose?<>{label(576,93,'甲 3 kg　乙 2 kg',muted,22)}{label(576,146,'竖直受力',muted,24)}{label(576,202,'张力 ↑',teal,26)}
          {label(576,253,'重力 ↓',red,26)}<g transform="translate(0,392)">{tabs(v,pulleyObjects)}</g></>:
        displace?<>{label(573,138,'直绳总长',muted,23)}{label(573,192,'2.00 m',ink,32)}
          {label(573,289,'轮周段不变',teal,23)}
          {gauges(['左侧直绳',fmt(1+v)+' m',blue],['右侧直绳',fmt(1-v)+' m',teal])}</>:
        elevator?<>{label(588,51,'电梯向上',muted,24)}
          {arrow(592,194,592,194-A*32,blue,6)}{dot(592,194,6,blue)}
          {label(592,237,fmt(A)+' m/s²',blue,24)}
          {label(590,305,'张力',teal,22)}{label(590,343,showT?fmt(T,1)+' N':'？',teal,27)}
          {gauges(['甲相对电梯 ↓',fmt(relative)+' m/s²',blue],['甲对地 ↓',ref?fmt(one)+' m/s²':'？',ink],['乙对地 ↑',ref?fmt(two)+' m/s²':'？',teal])}</>:
        <>
          {label(566,105,'测力计',muted,23)}
          {rect(504,127,124,72,mint,teal,10,2)}
          {label(566,174,showT?fmt(T)+' N':'？',teal,26,'middle',false)}
          {label(565,256,'甲向下为正',muted,22)}
          {label(565,301,relative>0?'甲下　乙上':relative<0?'甲上　乙下':'保持静止',ink,24)}
          {gauges(['甲的质量',fmt(m)+' kg',blue],['乙的质量','2 kg',teal],['加速度',s===1&&page!==25||page===5&&s<4||page===25&&s===2?'？':fmt(relative)+' m/s²',ink])}
        </>}
      </>
    },(v,s)=>{
      const a=atwood(elevator?3:v,elevator?v:0)
      return choose?['甲受到重力与张力','乙受到重力与张力','绳长不变，理想滑轮两侧等张力'][Math.round(v)-1]:
        displace?'两段直绳的长度之和恒为 2 m':elevator?result('相对加速度',a.relative,'m/s²')+(s>3?'，'+result('张力',a.T,'N'):''):
          s<3||page===5&&s===3?'两端加速度大小相同':result('a',a.relative,'m/s²')+'，'+result('T',a.T,'N')
    },choose?{...select(pulleyObjects),atBuild:{2:2,3:3}}:
      {drag,atBuild:elevator?{2:2,3:2,4:3}:page===25?{2:1,3:1}:{}})
}
const cartMotion=scene('调节时刻','给定位移记录，能确定几个力？','2 kg 的小车由静止出发，向右的合力恒为 4 N。拖动车身，比较时间、位置、速度和合力。','时间','s',[0,2,.01,0],[0,1,2],
  (t,s)=>{
    const x=74+117*t*t
    return <>
      {keys(['位置记录',blue],['速度',teal],['水平合力',red])}
      {rail(26,229,665)}
      {repeat(5,i=><g opacity={i*.5<t?.28:0}>{trolley(74+117*i*i/4,229,muted)}</g>)}
      {trolley(x,229)}{arrow(x+43,194,x+135,194,red,6)}
      {arrow(x,132,x+2*t*32,132,teal,6)}
      {measure(74,x,282,t>.6?fmt(t*t)+' m':'',blue,true)}
      {gauges(['合力','4 N',red],['速度',fmt(2*t)+' m/s',teal],['位移',s<2?'？':fmt(t*t)+' m',blue])}
    </>
  },(t,s)=>s<3?result('x',t*t,'m'):'2 kg × 2 m/s² = 4 N',{drag:([x])=>sqrt(Math.max(0,(x-74)/117))})
// When 2 < k < 5, the string goes slack while the ball is still moving.
// At k = 2 both T and v vanish for an instant at the horizontal. The ball
// then reverses along the circle. At k = 5 it can pass over the top.
export const slackAngle=(k:number)=>Math.acos(clamp((2-k)/3,-1,1))
export const loopEnd=(k:number)=>k===2?'turn':k<5?'slack':k===5?'critical':'over'
function loop(page:number) {
  const challenge=page===11
  return scene(challenge?'试最低初速':'沿圆移动',challenge?'绳子先松，还是先到顶？':'什么力使小球减速？',
    challenge?'调节最低点速率平方与 gℓ 的比。红点标出绳将松弛的位置。比值为 2 时，球在水平处速率恰好为零，沿原弧折返。':
      '绳长 1 m，球质量 1 kg，最低点速率平方为 5gℓ。拖动右半圆上的小球，角度从最低点量起。',
    challenge?'v₀² / (gℓ)':'转角',challenge?'':'°',challenge?[2,6,.01,5]:[0,180,1,0],
    challenge?[2,4,5,6]:[0,90,180],(v,s,j)=>{
      const exploring=challenge&&j===0
      const k=exploring?v:5,theta=exploring?slackAngle(k):v*deg
      const answer=page===9?s>=4:page===10?s>=1:s>=2
      const a=circle(theta,k*g)
      const end=loopEnd(k),fail=end==='slack'
      const cx=219,cy=213,r=134,x=cx+r*sin(theta),y=cy+r*cos(theta)
      const show=page!==11||s===4
      return <>
        {ring(cx,cy,r,rule,'none',3)}
        {guide(cx,cy,cx,cy+r)}
        {arc(cx,cy,r,-PI/2,theta-PI/2,blue,5)}
        {arc(cx,cy,43,-PI/2,theta-PI/2,muted,2.3)}
        {cord(cx,cy,x,y)}{dot(cx,cy,6,ink)}
        {arrow(x,y,x+15*sqrt(Math.max(0,a.v2))*cos(theta),y-15*sqrt(Math.max(0,a.v2))*sin(theta),blue,5)}
        {answer&&<>
          {arrow(x-9,y,x-9,y+20,red,4,10)}
          {arrow(x+9,y,x+9-Math.max(a.T,0)*2*sin(theta),y-Math.max(a.T,0)*2*cos(theta),teal,4,10)}
        </>}
        {bob(x,y,8,fail?red:ink)}
        {label(544,69,'切向速度',blue,25)}
        {answer?<>{label(544,124,'重力 ↓',red,25)}{label(544,179,'绳的拉力',teal,25)}</>:
          <>{label(544,124,'绳长 1 m',muted,23)}{label(544,175,'球质量 1 kg',muted,23)}</>}
        {label(544,256,'θ = '+fmt(theta/deg,1)+'°',ink,27)}
        {label(544,318,fail?'绷紧弧段到此为止':end==='turn'?'停在水平处再折返':theta>=PI-.001?'最高点':'沿右侧上行',fail?red:muted,23)}
        {gauges(['速率',show?fmt(sqrt(Math.max(0,a.v2)))+' m/s':'待求',blue],['绳的张力',answer&&show?fmt(Math.max(0,a.T))+' N':'？',teal])}
      </>
    },(v,s)=>challenge&&s<4?'改变初速，检查绳能否始终保持绷紧':challenge?(loopEnd(v)==='turn'?'水平处速率与张力同时为零，随后折返':v<5?'松绳角 '+fmt(slackAngle(v)/deg,1)+'°':v===5?'临界时张力恰好为零':'顶部张力 '+fmt((v-5)*g)+' N'):
      s>=2?'向心合力 '+fmt(circle(v*deg).v2)+' N':'先画向心方向',
    {drag:challenge?horizontal(60,600,2,6):([x,y])=>atan2(Math.max(0,x-219),y-213)/deg,
      atBuild:challenge?{2:4,3:5,4:5}:{2:90,3:180}})
}
function conical(angular=false){
  return scene(angular?'改变转速':'改变张角',angular?'还能维持水平圆吗？':'半径和绳长相同吗？',
    '轻绳长 1 m，重力加速度取 10 m/s²。虚线椭圆表示水平圆的透视，竖直截面中的实线三角形按长度绘制。',
    angular?'角速度':'张角',angular?'rad/s':'°',angular?[2,6,.01,4]:[15,70,.5,30],
    angular?[2,3,4,6]:[15,30,45,60],(u,s)=>{
      const a=angular?cone(u).theta:u*deg,r=258*sin(a),h=258*cos(a),x=279+r,y=76+h
      const possible=a>0,hide=angular&&s===3
      return <>
        {rect(212,59,134,14,muted,'none',4)}
        {guide(279,76,279,365)}
        {possible&&<ellipse cx="279" cy={y} rx={r} ry={.19*r} stroke={blue} strokeWidth="3.5" strokeDasharray="8 6" fill={ice+'99'}/>}
        {cord(279,76,x,y)}{dot(279,76,7,ink)}
        {arc(279,76,62,-PI/2,-PI/2+a,red)}
        {line(279,y,x,y,blue,4)}{dot(279,y,6,blue)}
        {s>=3&&possible&&<>
          {arrow(x,y,x-57*Math.tan(a),y-57,teal,5)}
          {arrow(x,y,x,y+57,red,5)}
          {guide(x-57*Math.tan(a),y-57,x-57*Math.tan(a),y,muted)}
          {arrow(x,y,x-57*Math.tan(a),y,blue,5)}
        </>}
        {possible?<>{bob(x,y,14,teal)}
          {label(279+r*.5+38,54+h*.5,'ℓ',teal,30)}
          {r>68&&label(279+r*.45,y+35,'r',blue,27)}</>:<g opacity=".6">{bob(279,334,13,muted)}</g>}
        {label(568,130,possible?'绳长 1 m':hide?'能绕圈吗？':'无稳态圆',possible?teal:red,25)}
        {label(568,185,possible?'θ = '+fmt(a/deg,1)+'°':'半径待检验',ink,24)}
        {gauges(['水平半径',possible?fmt(sin(a))+' m':'—',blue],angular?
          ['所需余弦',hide?'？':fmt(g/u**2,3),red]:['竖直距离',fmt(cos(a))+' m',teal])}
      </>
    },(v,s)=>angular&&s===3?'先求维持非零半径所需的余弦':angular?cone(v).ok?'稳定角 '+fmt(cone(v).theta/deg,1)+'°':'达不到非零半径的条件':
      s<2?'半径是绳长的水平投影':'半径 '+fmt(sin(v*deg))+' m',
    {drag:angular?horizontal(60,600,2,6):([x,y])=>atan2(x-279,Math.max(0,y-76))/deg,
      atBuild:angular?{2:5,3:2,4:4}:{2:30,3:45}})
}
const governor=scene('调节转速','转得快时，阀门开大还是关小？','比较低速和高速的机构位置。连杆长度固定，套筒沿中轴升降。刻度只表示相对转速，不用于实际标定。',
  '相对转速','',[0,1,.01,.5],[0,.5,1],(v,s)=>{
    const a=(22+38*v)*deg,x=155*sin(a),y=155*cos(a),h=67+2*y
    return <>
      {line(250,31,250,381,muted,15)}{line(246,31,246,381,rule,4)}
      {rect(155,363,189,26,ink,'none',7)}
      {[-1,1].map(i=><g key={i}>{line(250,67,250+i*x,67+y,ink,8)}
        {line(250+i*x,67+y,250,h,teal,7)}{bob(250+i*x,67+y,25,blue)}</g>)}
      {dot(250,67,11,ink)}
      {rect(216,h-18,68,36,mint,teal,7)}
      {s>=2&&<>
        {line(284,h,548,h,teal,4,'8 7')}
        {line(548,h,548,192,teal,5)}
        {rect(450,117,198,75,ice,muted,6,2)}
        {line(453,154,641,154,rule,3,'5 7')}
        <g transform={`translate(548 154) rotate(${8+75*v})`}>
          {rect(-34,-5,68,10,teal,ink,3)}
        </g>
        {dot(548,154,7,ink)}
        {label(546,82,'进气阀',ink,24)}
      </>}
      {gauges(['飞球张开',v<.35?'较小':v>.65?'较大':'居中',blue],['套筒',s>=2?v>.65?'较高':v<.35?'较低':'居中':'？',teal],
        ['阀门开度',s>=2?v>.65?'较小':v<.35?'较大':'居中':'？',ink])}
    </>
  },v=>'转速升高时阀门关小　·　'+(v<.5?'较低转速':'较高转速'),
  {drag:([x])=>(Math.asin(clamp(abs(x-250)/155,0,1))/deg-22)/38,format:u=>fmt(u*100,0)+'%',numbers:['低','中','高']})


const normal=landing()
const pathChart=paper(20,5.5,0,0,[75,100,540,235])
function rangePlot(){
  return scene('改变阻力','阻力加倍，射程会减半吗？','初速度两个分量都是 10 m/s。拖动选择阻力强度，灰色虚线是没有阻力的基准，同高度落地时停止。',
    'k / m','s⁻¹',[0,1.5,.01,0],[0,.5,1,1.5],u=>{
      const p=pathChart,L=landing(u)
      const locus=(t:number,lambda:number):Point=>{const q=projectile(t,lambda);return p.point(q.x,q.y)}
      const apex=locus(L.top,u)
      return <>
        {keys(['无阻力',muted],['当前轨迹',blue])}
        {p.grid([0,5,10,15,20],[0,2,4],'x / m','高度 / m')}
        {p.graph(x=>x-x*x/20,muted,0,20,true)}
        {curve(t=>locus(t,u),0,L.t,blue,5)}
        {guide(...apex,apex[0],p.y(0),red)}
        {bob(...apex,10,teal)}{dot(p.x(L.range),p.y(0),8,blue)}
        {gauges(['飞行时间',fmt(L.t,3)+' s',teal],['射程',fmt(L.range)+' m',blue])}
      </>
    },v=>result('射程',landing(v).range,'m')+'，最高点出现在 '+fmt(landing(v).top)+' s',
    {drag:horizontal(75,540,0,1.5),atBuild:{2:.5,3:1}})
}
// Equal metres on both axes keep v tangent and the drag exactly antiparallel.
const forceField=paper(8,4,0,0,[88,114,424,212])
const projection=scene('沿轨迹移动','过最高点，阻力消失了吗？','拖动蓝色小球。保持 k/m = 1 s⁻¹，忽略风。速度与阻力方向相反，阻力和重力共同决定加速度。',
  '时间','s',[0,1.59,.001,0],[0,.693,1,1.59],(t,s)=>{
    const p=forceField,f=projectile(t),[x,y]=p.point(f.x,f.y)
    return <>
      {keys(['速度',blue],['阻力',teal],['重力',red])}
      {p.grid([0,2,4,6,8],[0,1,2,3,4],'x / m','高度 / m')}
      {curve(a=>{const q=projectile(a);return p.point(q.x,q.y)},0,normal.t,muted,3)}
      {arrow(x,y,x+6.5*f.vx,y-6.5*f.vy,blue,5,14)}
      {arrow(x,y,x-6.5*f.vx,y+6.5*f.vy,teal,5,14)}
      {arrow(x,y,x,y+65,red,5,14)}
      {bob(x,y,9,ink)}
      {label(601,144,'水平加速度',ink,21)}{label(601,183,fmt(-f.vx),blue,29)}
      {s>=3&&<>{label(601,237,'竖直加速度',ink,21)}{label(601,276,fmt(-10-f.vy),teal,29)}</>}
      {label(601,328,'m/s²',muted,24)}
      {gauges(['水平速度',fmt(f.vx)+' m/s',blue],['竖直速度',fmt(f.vy)+' m/s',teal])}
    </>
  },v=>v<.6929?'上升，阻力有向下分量':v<.694?'只剩水平阻力':'下降，阻力有向上分量',
  {drag:([x])=>flightAt(clamp(forceField.drag([x,0]),0,7.97)),atBuild:{2:.693,3:1.4},numbers:['抛出','最高点','1 s','落地前']})
function velocity(page:number){
  const shifted=page===17,area=page===19
  const top=shifted?20:10,hi=shifted?2:area?1.594:5
  const p=paper(hi,top,-10,0,[93,109,507,225])
  const fx=(v:number)=>projectile(v).vx,fy=(v:number)=>projectile(v).vy,w=(v:number)=>fy(v)+10
  const ticks=area?[0,.5,1,1.5]:shifted?[0,.5,1,1.5,2]:[0,1,2,3,4,5]
  return scene(area?'积累面积':shifted?'平移曲线':'追踪速度',
    area?'哪两块面积正好抵消？':shifted?'新变量从几开始？':'哪个分量最后趋于零？',
    area?'上方淡蓝表示正面积，下方浅橙表示负面积。比较竖直速度积分与小球的高度。':
    shifted?'水平初速度和竖直初速度均为 10 m/s。把竖直速度加上 10 m/s，比较新变量与水平速度的衰减规律。':
      '虚线表示去掉地面后继续下落的模型。水平速度保持为正，竖直速度在最高点改变符号。',
    '时间','s',[0,hi,.001,0],area?[0,.693,1,1.594]:shifted?[0,.693,1,2]:[0,.693,1.594,5],
    (v,s)=>{
      const q=projectile(v),y=s>=2||!area
      return <>
        {area?<>{keys([s===1?'水平速度':'竖直速度',s===1?blue:teal],[s===1?'水平位移':'带符号的面积',muted])}</>:shifted?keys(['水平速度',blue],['竖直速度',teal],['平移后',red]):
          keys(['水平速度',blue],['竖直速度',teal])}
        {p.grid(ticks,shifted?[-10,0,10,20]:[-10,-5,0,5,10],'t / s','速度 / (m/s)')}
        {area&&(s===1?p.area(fx,0,v):<>
          {p.area(fy,0,Math.min(normal.top,v),'#cde5fa')}
          {v>normal.top&&p.area(fy,normal.top,v,'#ffdfcb')}</>)}
        {(!area||s===1)&&p.graph(fx,blue,0,Math.min(normal.t,hi))}
        {y&&p.graph(fy,teal,0,Math.min(normal.t,hi))}
        {hi>1.595&&<>
          {p.graph(fx,blue,normal.t,hi,true)}
          {p.graph(fy,teal,normal.t,hi,true)}
        </>}
        {shifted&&s>=2&&<>
          {p.graph(w,red,0,normal.t)}{p.graph(w,red,normal.t,hi,true)}
          {arrow(p.x(v),p.y(fy(v)),p.x(v),p.y(w(v)),red,4,12)}
          {dot(p.x(v),p.y(w(v)),6,red)}</>}
        {p.cursor(v,...(area&&s>=2?[]:[[q.vx,blue] as [number,string]]),...(y?[[q.vy,teal] as [number,string]]:[]))}
        {area?gauges(['水平位移',fmt(q.x)+' m',blue],['竖直位移',s<2?'？':fmt(q.y)+' m',teal]):
          shifted?gauges(['水平速度',fmt(q.vx)+' m/s',blue],['竖直速度',fmt(q.vy)+' m/s',teal],['平移后',s<2?'？':fmt(w(v))+' m/s',red]):
          gauges(['水平速度',fmt(q.vx)+' m/s',blue],['竖直速度',fmt(q.vy)+' m/s',teal])}
      </>
    },(t,s)=>area?result('x',projectile(t).x,'m')+'，'+result('y',projectile(t).y,'m'):
      shifted&&s>=2?result('w',w(t),'m/s'):result('水平速度',fx(t),'m/s'),
    {drag:p.drag,atBuild:area?{2:.693,3:1.594}:shifted?{2:1,3:0}:{2:.693,3:2.5},
      numbers:area?['起点','最高点','1 s','落地']:shifted?['起点','最高点','1 s','2 s']:['起点','最高点','原高度','5 s']})
}
const traj=paper(10,4,-14,0,[92,105,480,221])
const trajectory=scene('改变横坐标','能到十米处吗？','从抛出点沿横轴向右拖动。越过落地点后虚线仅表示假想下落。图中只取小于 10 m 的水平坐标。',
  '横坐标','m',[0,9.6,.01,0],[0,5,7.97,9.6],(x,s)=>{
    const t=flightAt(x),actual=(u:number)=>projectile(flightAt(u)).y,p=traj
    return <>
      {keys(['落地前',blue],['假想延伸',teal],['渐近线',red])}
      {p.grid([0,2,4,6,8,10],[-12,-8,-4,0,4],'x / m','y / m')}
      {p.graph(actual,blue,0,normal.range)}
      {s>1&&p.graph(actual,teal,normal.range,9.6,true)}
      {guide(p.x(10),p.y(4),p.x(10),p.y(-14),red)}
      {dot(p.x(x),p.y(actual(x)),9,ink)}
      {dot(p.x(normal.range),p.y(0),6,blue)}
      {label(250,241,'地面以下',muted,23)}{label(250,279,'仅作数学延伸',muted,23)}
      {gauges(['累计时间',fmt(t)+' s',blue],['竖直坐标',fmt(actual(x))+' m',teal])}
    </>
  },x=>result('t',flightAt(x),'s')+'，'+result('y',projectile(flightAt(x)).y,'m'),
  {drag:traj.drag,atBuild:{2:5,3:9.6}})
function sink(page:number){
  const neutral=page===24,compare=page===23,force=page===21
  const p=paper(5,1,0,0,[317,110,292,223])
  const depth=neutral?1:settling(5).y
  return scene('观察下沉',neutral?'浮力与重力相等，速度会怎样？':compare?'何时可以近似认为匀速？':'为什么球的速度趋向常量？',
    neutral?'浮力与重力抵消。速度按初速度归一化，位移按初速度乘时间常数归一化。':
     '纵轴用速度与极限速度的比值。横轴用经过的时间与时间常数的比值。模型忽略流体的附加质量与历史效应。',
    't / τ','',[0,5,.01,0],[0,1,3,5],(z,s)=>{
      const q=settling(z,neutral)
      const y=155+156*q.y/depth
      const vel=(u:number)=>settling(u,neutral).speed
      const extra=compare||neutral
      const visible=s>=2&&extra
      const predict=compare&&s<3&&z>1.01
      return <>
        {keys([neutral?'速度比 v / v₀':'速度比 v / vL',blue],[
          neutral?'位移比':force?'力的方向':compare?'加速度比 a / a₀':'与极限速度之差',teal])}
        {tube(37,66,185,316)}
        {bob(125,y,17)}
        {force&&<>
          {vector(125,y+15,0,59,'mg',red,32,-3)}
          {vector(110,y-11,0,-30,'B',teal,-21,-3)}
          {arrow(141,y-11,141,y-11-29*q.speed,ink,4,10)}
          {q.speed>.2&&label(169,y-33,'阻力',ink,18)}
        </>}
        {p.grid([0,1,2,3,4,5],[0,.5,1],'t / τ','比值')}
        {neutral&&s>=3&&p.area(vel,0,z,ice)}
        {p.graph(vel,blue)}
        {visible&&p.graph(t=>neutral?settling(t,true).y:exp(-t),teal)}
        {!extra&&!force&&<>{guide(p.x(0),p.y(1),p.x(5),p.y(1),teal)}
          {arrow(p.x(z),p.y(q.speed),p.x(z),p.y(1),teal,4,14)}</>}
        {p.cursor(z,[q.speed,blue],...(visible?[[neutral?q.y:q.a,teal] as [number,string]]:[]))}
        {gauges(['速度比',predict?'待预测':fmt(q.speed*100,1)+'%',blue],neutral?
          ['位移比',fmt(q.y*100,1)+'%',teal]:
          [compare?'加速度比':'距极限还差',predict?'待预测':fmt(q.a*100,1)+'%',teal])}
      </>
    },(v,s)=>compare&&s<3&&v>1.01?'先估计两条曲线的读数':neutral?'速度降到初值的 '+fmt(100*exp(-v),1)+'%':'距离极限速度还差 '+fmt(100*exp(-v),1)+'%',
    {drag:p.drag,atBuild:{2:1,3:3}})
}
export const applications: Instrument[] = [
  atwoodDemo(1),cartMotion,atwoodDemo(3),atwoodDemo(4),atwoodDemo(5),atwoodDemo(6),atwoodDemo(7),atwoodDemo(8),
  loop(9),loop(10),loop(11),conical(),conical(true),governor,rangePlot(),projection,velocity(17),velocity(18),velocity(19),
  trajectory,sink(21),sink(22),sink(23),sink(24),atwoodDemo(25),
]
