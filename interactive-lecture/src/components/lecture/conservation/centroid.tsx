
import {
  type Point, blue, teal, red, ink, muted, ice, mint, rule, PI, deg, sin, cos, sqrt, clamp,
  label, rect, line, path, arrow, dot, ring, guide, arc, repeat, curve, poly,
} from '../teaching/figures/kit'
import { type Instrument, scene, horizontal, fmt, result } from '../kinematics/instruments'
import { paper, keys, gauges, bob, select, tabs, ticks } from '../dynamics/apparatus'

export function crossing(d:number,u=0,t=0){
  const hull=u*t-d/3
  return {hull,person:hull+d,center:u*t}
}
export function twoPositions(q:number) {
  return {x:(1+3*q)/(1+q),y:(3+q)/(1+q)}
}
export function midpointRod(n:number) {
  const dx=2/n
  let mass=0,moment=0
  for(let i=0;i<n;i++){
    const x=(i+.5)*dx,dm=(1+x)*dx
    mass+=dm
    moment+=x*dm
  }
  return moment/mass
}
// Surface area between polar angles a, b on a shell of unit radius.
// The caller orders the angles from top to base.
export const zone=(a:number,b:number)=>2*PI*(cos(a)-cos(b))
export function bandGeometry(n:number){
  const top=Math.acos((n+1)/10),bottom=Math.acos(n/10)
  return {top,bottom,width:bottom-top,area:zone(top,bottom)}
}
export function chain(y:number,v:number,L=2,rho=1,g=9.8) {
  const moving=rho*y,support=rho*(L-y)*g
  return {moving,support,center:y*y/(2*L),ac:v*v/L,weight:moving*g,p:moving*v,force:moving*g+rho*v*v}
}
export function flight(p:number){
  return {x:p,y:4*p*(1-p),left:Math.min(p,.5),right:p+Math.max(0,p-.5)}
}
export function burst(t:number,i:number):Point{
  const a=i*PI/4+.32,l=Math.max(0,t-.5)*(.32+.07*(i%2))
  return [t+l*cos(a),4*t*(1-t)+l*2*sin(a)]
}
const frac=(v:number)=>fmt(100*v,0)+'%'
const meters=(v:number)=>fmt(v)+' m'
const span=[95,107,473,213]
function boat(v:number,s:number,page:number,walk=2){
  const drifting=page===13,opening=page===1
  const d=drifting?walk:v
  const {hull,person,center}=crossing(d,drifting?v:0,2)
  const k=drifting?48:90,b=397+k*hull,a=397+k*(person-1.5),x=397+k*(center-.5)
  const w=2.18*k,step=sin(2*PI*d)
  return <>
    {keys(['人  60 kg',blue],['船  120 kg',teal],[drifting?'两秒后':opening?'岸边标尺':'质心',drifting||!opening?red:ink])}
    {rect(35,280,650,55,ice,'none',8)}
    {repeat(15,i=>path(`M${42+42*i} 314q10 -5 20 0t20 0`,'#a5c6ec',2))}
    <g transform={`translate(${b} 243)`}>
      {path(`M${-w} 0H${w}L${w-26} 48H${-w+26}Z`,teal,3,'#88d8c6')}
      {rect(-w-4,-9,w*2+8,16,teal,ink,5)}
      {line(-1.5*k,-8,-1.5*k,6,'white',6)}{line(1.5*k,-8,1.5*k,6,'white',6)}
      {dot(0,25,6,teal,'white',2)}
    </g>
    <g transform={`translate(${a} 234)`}>
      {line(0,-43,13+step*14,0,ink,9)}
      {line(0,-43,-13-step*14,0,muted,9)}
      {path('M-12 -82Q-5 -88 9 -85L14 -40H-14Z',blue,2,'#5989ed')}
      {line(0,-77,-19-10*step,-49,ink,6)}
      {line(8,-80,20+10*step,-57,blue,7)}
      {ring(0,-102,16,ink,'#ffdab7',2)}
      {path('M-15 -101Q-17 -128 15 -112L15 -107H-6L-12 -98Z',ink,2,ink)}
      {dot(8,-101,2,ink,'none')}
    </g>
    {drifting&&guide(373,79,373,341)}
    {!opening&&<>{line(x,81,x,336,red,3)}{dot(x,84,6,red)}</>}
    {ticks(397-3*k,337,6*k,6,'m',-3)}
    {drifting?gauges(['初始速度',fmt(v)+' m/s',ink],['经历时间','2 s',teal],['质心位移',meters(center),red]):
      gauges(['相对甲板',meters(d),ink],['人相对岸',s>=4?meters(person):'？',blue],['船相对岸',s>=4?meters(hull):'？',teal])}
  </>
}
const deck=(page:number)=>scene('让人沿甲板行走','人相对甲板和相对岸的位移相同吗？','忽略水平外力，船只平动。白线相距三米，标尺固定在岸边。人简化成一个质点，船的质心在船中央。',
  '相对甲板','m',[0,3,.01,0],[0,1,2,3],(v,s)=>boat(v,s,page),
  d=>result('相对位移',d,'m'),{drag:horizontal(262,180,0,3),atBuild:{2:3,3:3,4:3}})
const pc=(p:number):Point=>[108+p*504,306-156*4*p*(1-p)]
const corner=(p:number,n=1.5):Point=>{
  const [x,y]=pc(p),a=2*PI*p*n
  return [x+62*cos(a)-27*sin(a),y-62*sin(a)-27*cos(a)]
}
function plate(x:number,y:number,a:number,c=teal,ghost=false){
  return <g transform={`translate(${x} ${y}) rotate(${-a})`}>
    <rect x="-62" y="-27" width="124" height="54" rx="4" fill={ghost?'none':'#a7e4d785'} stroke={c} strokeWidth="3" strokeDasharray={ghost?'6 5':''}/>
    {!ghost&&line(0,0,62,-27,c,3)}
    {dot(62,-27,7,c)}{dot(0,0,7,blue)}
  </g>
}
function tumble(v:number,s:number,compare:boolean){
  const t=compare ? .62 : v,n=compare?v:1.5
  const [x,y]=pc(t)
  return <>
    {compare?keys(['质心',blue],['试验板角',teal],['未转对照',muted]):keys(['质心 C',blue],['板角 P',teal])}
    {curve(p=>corner(p,n),0,t,teal,3,330)}
    {(s>=2||compare)&&curve(pc,0,t,blue,4,180)}
    {plate(x,y,360*n*t)}
    {compare&&plate(x,y,0,muted,true)}
    {gauges(['质心水平进度',frac(t),blue],['已转角度',fmt(360*t*n,0)+'°',teal],
      ['半对角线','长度不变',ink])}
  </>
}
function placement(t:number){
  const p=Math.min(1,2*t),a=46*Math.max(0,2*t-1),x=143+372*p,y=288-111*p
  return <>
    {keys(['中心平移',blue],['板角位置',teal],['目标',muted])}
    {plate(515,177,46,muted,true)}
    {plate(143,288,0,muted,true)}
    {line(143,288,x,y,blue,4)}{line(205,261,x+62,y-27,teal,3)}
    {curve(u=>[515+62*cos(u)-27*sin(u),177-62*sin(u)-27*cos(u)],0,a*deg,teal,3)}
    {plate(x,y,a)}
    {gauges(['中心移动',frac(p),blue],['绕中心旋转',fmt(a,1)+'°',teal])}
  </>
}
function beam(q:number){
  const x=96+522*q/(1+q)
  return <>
    {keys(['左球',blue],['右球',teal],['质心',red])}
    {line(96,204,618,204,muted,7)}
    {bob(96,204,24)}{bob(618,204,24*sqrt(q),teal)}
    {label(96,131,'1 kg',blue,25)}{label(618,131,fmt(q)+' kg',teal,25)}
    {guide(x,125,x,338,red)}{dot(x,204,7,red)}
    {poly([[x,212],[x-27,257],[x+27,257]],'#f7d4cd',red,3)}
    {label(x,110,'C',red,25)}
    {ticks(96,329,522,6,'m')}
    {gauges(['左球到质心',meters(6*q/(1+q)),blue],['右球到质心',meters(6/(1+q)),teal])}
  </>
}
function rod(n:number,s:number){
  const c=midpointRod(n)
  return <>
    {keys(['线密度逐渐增大',blue],['分段估计',red],['积分',teal])}
    {repeat(n,i=>{
      const x=83+536*i/n,u=(2*i+1)/n
      return <g>
        <rect x={x} y={172} width={536/n} height={72} fill={blue} opacity={.15+.39*u} stroke="white" strokeWidth="1.5"/>
        {dot(x+268/n,208,3,ink,'none')}
      </g>
    })}
    {label(126,140,'1 kg/m',muted,23)}{label(577,140,'3 kg/m',muted,23)}
    {guide(351,144,351,331)}
    {arrow(83+268*c,100,83+268*c,175,red,5)}
    {s>=3&&arrow(83+268*7/6,308,83+268*7/6,240,teal,5)}
    {ticks(83,329,536,4,'m',0,.5)}
    {gauges(['分段数',String(n),ink],['质心估计',fmt(c,5)+' m',red],['精确位置',s>=3?'7/6 m':'？',teal])}
  </>
}
function pair(q:number,s:number){
  const {x,y}=twoPositions(q)
  const d=paper(4,4,0,0,[220,94,255,255])
  return <>
    {keys(['质点一',blue],['质点二',teal],['质心',red])}
    {d.grid([0,1,2,3,4],[0,1,2,3,4],'x / m','y / m')}
    {line(d.x(1),d.y(3),d.x(3),d.y(1),muted,3)}
    {bob(d.x(1),d.y(3),12)}{bob(d.x(3),d.y(1),12*sqrt(q),teal)}
    {label(119,164,'(1, 3)',blue,24)}{label(558,289,'(3, 1)',teal,24)}
    {s>=3&&d.cursor(x,[y,red])}
    {gauges(['质量比 m₂ / m₁',fmt(q),ink],['横坐标',s>=3?meters(x):'？',red],['纵坐标',s>=3?meters(y):'？',red])}
  </>
}
const shapes=['矩形板','圆环','直角形薄板']
function figure(n:number){
  const x=161+65*13/6,y=354-65*7/6
  return <>
    {tabs(n,shapes)}
    {n===1?<>{rect(165,112,390,230,ice,blue,6)}{guide(360,87,360,373)}{guide(115,227,605,227)}</>:
      n===2?<>{ring(360,227,127,blue,'none',15)}{guide(360,87,360,372)}{guide(183,227,536,227)}</>:
      <>{rect(161,289,390,65,ice,blue,3)}{rect(161,94,65,195,mint,teal,3)}
        {label(454,329,'底块 A',blue,25)}{label(296,140,'竖块 B',teal,25)}
        {line(356,321.5,193.5,191.5,ink,2)}
        {dot(356,321.5,6,blue)}{dot(193.5,191.5,6,teal)}</>}
    {dot(n===3?x:360,n===3?y:227,8,red)}
    {label(n===3?x+28:390,n===3?y-11:217,'C',red,25)}
    {gauges(['质心位置',n===1?'中心':n===2?'圆心':'缺口内',red],['该处有材料吗',n===1?'有':'没有',ink])}
  </>
}


// Orthographic projection onto two perpendicular axes, looking down at 14°.
// Both the solid view and the meridian use one physical polar angle.
const radius=143,az=14*deg
function latitude(a:number,c=rule,w=1.7){
  const y=272-radius*cos(a)*cos(az),r=radius*sin(a)
  return <>
    {curve(t=>[191+r*cos(t),y+r*sin(az)*sin(t)],PI,2*PI,c,w*.72,100)}
    {curve(t=>[191+r*cos(t),y+r*sin(az)*sin(t)],0,PI,c,w,100)}
  </>
}
function cut(v:number,s:number,page:number){
  const equal=page===10,exact=page===8
  const {top,bottom,width}=bandGeometry(equal?v:0)
  const a=equal?top:v*deg,b=equal?bottom:exact?a:(v+6)*deg
  const x=452,y=310,r=151,u=x+r*sin(a),h=y-r*cos(a),R=radius
  const drawBand=(lo:number,hi:number)=> <>
    {repeat(14,i=>latitude(lo+(hi-lo)*i/13,'#89ccbf',3.2))}
    {latitude(lo,teal,3.5)}{latitude(hi,teal,3.5)}
  </>
  return <>
    {keys(['球壳',blue],[exact?'纬圈':'所选环带',teal],['子午截面',muted])}
    {path('M48 272 A143 143 0 0 1 334 272 Q191 346 48 272',blue,3,'#f1f7ff')}
    {repeat(5,i=>curve(t=>[191+R*sin(t)*cos(i*PI/4),272-R*cos(t)*cos(az)+R*sin(t)*sin(i*PI/4)*sin(az)],0,PI/2,'#c7d6ec',1.5))}
    {latitude(PI/2,blue,2.5)}
    {equal&&repeat(9,i=>latitude(Math.acos((i+1)/10),'#a5bede',1.7))}
    {exact?latitude(a,teal,4.5):drawBand(a,b)}
    {guide(191,93,191,322)}
    {dot(191,272,5,ink)}
    {label(191,367,'曲面',blue,24)}
    {arrow(x,y,x,104,ink,3)}
    {label(x,88,'y',ink,22)}
    {line(x,y,x+r+28,y,muted,3)}
    {arc(x,y,r,0,PI/2,blue,3)}
    {line(x,y,u,h,blue,3)}
    {guide(x,h,u,h,teal)}
    {arc(x,y,56,PI/2-a,PI/2,red,3)}
    {dot(u,h,5,teal)}
    {!exact&&<>
      {line(x,y,x+r*sin(b),y-r*cos(b),muted,2)}
      {arc(x,y,r,PI/2-b,PI/2-a,teal,8)}
      {line(637,h,637,y-r*cos(b),red,5)}
      {guide(u,h,646,h)}
      {guide(x+r*sin(b),y-r*cos(b),646,y-r*cos(b))}
    </>}
    {label(x-16,y+12,'O',ink,23)}
    {equal&&s>=3&&<>{dot(x,y-r/2,7,red)}{label(x-22,y-r/2+6,'C',red,21)}</>}
    {label(533,367,equal?'等高分带':exact?'从竖直轴量角':'相同角宽',muted,23)}
    {exact?gauges(['极角',fmt(v)+'°',red],['高度',fmt(cos(a))+' R',blue],['纬圈半径',fmt(sin(a))+' R',teal]):
      equal?gauges(['竖直高度差','0.1 R',red],['沿面宽度',fmt(width,3)+' R',teal],['质量占比',s<2?'？':'10%',ink]):
        gauges(['角宽','6°',ink],['高度差',fmt(cos(a)-cos(b),3)+' R',red],['沿面宽度',s>=3?fmt(6*deg,3)+' R':'？',teal])}
  </>
}
const polarDrag=([x,y]:Point)=>Math.atan2(Math.max(0,x-452),Math.max(0,310-y))/deg
function fireworks(t:number,s:number,forces:boolean){
  const p=(x:number,y:number):Point=>[92+522*x,343-182*y]
  const c=(t:number)=>p(t,flight(t).y)
  const [x,y]=c(t)
  return <>
    {keys(['质心 C',blue],['等质量碎片',teal],[forces?'质心加速度':'原轨迹',forces?red:muted])}
    {line(65,352,664,352,muted,3)}
    {(s>=3||forces)&&curve(c,0,1,muted,2.5)}
    {t>.5&&repeat(8,i=>{
      const f=(u:number)=>p(...burst(u,i))
      return <>{curve(f,.5,t,teal,2.5,52)}{bob(...f(t),6,teal)}</>
    })}
    {curve(c,0,t,blue,4)}
    {forces&&s>=2&&arrow(x,y,x,y+66,red,5)}
    {bob(x,y,t<=.5?13:8,blue)}
    {label(363,383,'所有碎片都还在空中',muted,21)}
    {gauges(['状态',t<.5?'上升':t===.5?'最高点':'已散开',ink],['质心横坐标',fmt(t)+' R',blue],
      [forces?'质心加速度':'质心高度',forces?s>=3?'g  向下':'？':fmt(flight(t).y)+' H',forces?red:teal])}
  </>
}
const scatter=(force:boolean)=>scene('追踪所有碎片','散开后质心的轨迹会改变吗？','均匀重力场，忽略空气。八块等质量碎片的相对动量成对抵消。用原射程和最大高度分别作横、纵坐标的单位。',
  '占原飞行时间','',[0,.85,.005,0],[0,.5,.7,.85],(p,s)=>fireworks(p,s,force),
  p=>result('质心横坐标',p,'R'),{format:frac,drag:horizontal(92,522),atBuild:{2:.5,3:.85}})
function splitView(t:number){
  const {left,right,x,y}=flight(t)
  const X=(p:number)=>84+355*p,Y=(p:number)=>313-190*p
  return <>
    {keys(['原抛物线',blue],['第一块',red],['第二块',teal])}
    {curve(p=>[X(p),Y(flight(p).y)],0,1,'#8daee4',3)}
    {line(54,324,666,324,muted,3)}
    {guide(X(.5),Y(1),X(.5),321)}{guide(X(1),Y(1),X(1),321)}
    {curve(p=>[X(p),Y(flight(p).y)],0,t,blue,4)}
    {t>.5&&<>
      {line(X(.5),Y(1),X(.5),Y(y),red,4)}
      {curve(p=>[X(flight(p).right),Y(flight(p).y)],.5,t,teal,4)}
      {guide(X(left),Y(y),X(right),Y(y))}{bob(X(left),Y(y),10,red)}
      {bob(X(right),Y(y),10,teal)}
    </>}
    {bob(X(x),Y(y),t<=.5?13:7)}
    {label(X(0),363,'0',ink,25)}{label(X(.5),363,'R / 2',ink,25)}
    {label(X(1),363,'R',ink,25)}{t===1&&label(X(1.5),363,'3R / 2',teal,25)}
    {gauges(['第一块',t>.5?'0.5 R':'未分开',red],['质心横坐标',fmt(x)+' R',blue],['第二块',t>.5?fmt(right)+' R':'未分开',teal])}
  </>
}
function origin(v:number){
  const f=(x:number)=>91+349*x
  const val=(x:number)=>fmt(x-v)+' R'
  return <>
    {keys(['发射点',ink],['原点',red],['两落点',teal])}
    {guide(f(v),71,f(v),356,red)}
    {line(f(0),199,f(1.5),199,muted,3)}
    {[0,.5,1,1.5].map((p,i)=><g key={i}>
      {dot(f(p),199,8,[ink,teal,blue,teal][i])}
      {label(f(p),160,['出发','第一块','质心','第二块'][i],[ink,teal,blue,teal][i],23)}
      {label(f(p),248,val(p),muted,23)}
    </g>)}
    {dot(f(v),199,6,red)}
    {arrow(f(.5),309,f(1.5),309,teal,4)}
    {label(f(1),355,'两落点相距 R',teal,24)}
    {gauges(['第一块坐标',val(.5),teal],['质心坐标',val(1),blue],['第二块坐标',val(1.5),teal])}
  </>
}
const chainPlot=paper(1,.5,0,0,[354,124,218,206])
function links(t:number,s:number,plot:boolean){
  const h=2*t,{center,p,moving,support}=chain(h,1),x=plot?137:211,y=337-225*t
  const d=chainPlot
  return <>
    {plot?keys(['运动段中点',blue],['全链质心',teal]):keys(['运动段',blue],['静止部分',muted],['上提',teal])}
    {line(x-103,346,x+117,346,ink,4)}
    {repeat(25,i=>{
      const u=t-i/25
      return u>=0?<ellipse cx={x} cy={337-225*u} rx={i%2===0?4:2} ry="7.4" stroke={blue} strokeWidth="2.5" fill="none"/>:
        <ellipse cx={x+86*sin(i*2.47)} cy={337-5*cos(i*2.55)} rx="9" ry="4" fill="none" stroke={muted} strokeWidth="2.5"/>
    })}
    {rect(x-28,y-9,56,12,teal,ink,4)}
    {arrow(x+60,y+24,x+60,y-30,teal,4)}
    {plot?<>{dot(x,337-112.5*t,6,blue)}{dot(x,337-112.5*t*t,8,teal)}
      {d.grid([0,.5,1],[0,.25,.5],'y / ℓ','高度 / ℓ')}
      {d.graph(u=>u/2,blue)}
      {s>=2&&d.graph(u=>u*u/2,teal)}
      {d.cursor(t,[t/2,blue])}
      {s>=2&&dot(d.x(t),d.y(t*t/2),6,teal)}
      {gauges(['手的高度',meters(h),ink],['运动段中点',meters(h/2),blue],['全链质心',s<2?'？':fmt(center,3)+' m',teal])}
    </>:<>
      {label(523,120,'总长  2 m',ink,25)}
      {label(523,170,'线密度  1 kg/m',muted,23)}
      {label(523,221,'手速  1 m/s',teal,24)}
      {label(523,283,'地面支持力',muted,22)}
      {label(523,324,fmt(support)+' N',ink,26)}
      {gauges(['运动质量',fmt(moving)+' kg',blue],['静止质量',fmt(2-moving)+' kg',muted],['总动量',s>=3?fmt(p)+' kg·m/s':'？',ink])}
    </>}
  </>
}
const forcesPlot=paper(3,20,0,0,span)
function lifting(v:number,s:number){
  const d=forcesPlot,{ac,force}=chain(1,v)
  return <>
    {keys(['运动段重力',blue],['手的拉力',teal],['额外拉力',red])}
    {d.grid([.5,1,1.5,2,2.5,3],[0,5,10,15,20],'v / (m/s)','F / N')}
    {d.graph(()=>9.8,blue,.5,3)}
    {s>=4&&<>{d.graph(x=>chain(1,x).force,teal,.5,3)}
      {line(d.x(v),d.y(9.8),d.x(v),d.y(force),red,6)}
      {dot(d.x(v),d.y(force),7,teal)}
    </>}
    {d.cursor(v,[9.8,blue])}
    {gauges(['质心加速度',s>1?fmt(ac)+' m/s²':'？',blue],['所需拉力',s>=4?fmt(force)+' N':'？',teal],
      ['超出重力',s>=4?fmt(v*v)+' N':'？',red])}
  </>
}


export const centroid:Instrument[]=[
  deck(1),
  scene('让矩形板翻转','哪一个点走抛物线？','在竖直平面抛出刚性板，忽略空气。蓝点是质心，绿点是一个板角。','飞行进度','',[0,1,.005,0],[0,.25,.5,1],
    (v,s)=>tumble(v,s,false),v=>result('质心高度',flight(v).y,'H'),{format:frac,drag:horizontal(108,504)}),
  scene('把板摆到目标位置','两步构造会给出真实运动轨迹吗？','前半段保持姿态平移，后半段以中心为轴转动四十六度。虚线标示起始与目标的姿态。','摆放进度','',[0,1,.005,0],[0,.5,.75,1],placement,
    v=>v<=.5?'保持初始姿态':'中心固定，改变姿态',{format:frac,atBuild:{1:.5,2:1,3:1}}),
  scene('调节右球质量','哪个球离质心更近？','两球视为质点，细棒质量忽略。左端一千克，两端相距六米。','右球质量','kg',[.5,4,.05,1],[.5,1,3,4],beam,
    q=>result('质心坐标',6*q/(1+q),'m'),{drag:([x])=>clamp((x-96)/Math.max(1,618-x),.5,4),atBuild:{2:3,3:3}}),
  scene('把细棒分得更细','用中点估计的结果会趋向哪里？','两米细棒线密度从每米一千克均匀递增到每米三千克。每段质量先放在该段中点，颜色表示线密度。','分段数','',[2,32,1,2],[2,4,8,32],rod,
    n=>result('质心估计',midpointRod(n),'m',5),{discrete:true,atBuild:{2:16,3:32}}),
  scene('改变第二点质量','两点的质心还在连线上吗？','一号点在一米、三米，二号点在三米、一米。先比较相同质量的情况，再只改变第二点的质量。','质量比','',[.25,3,.05,1],[.5,1,2,3],pair,
    v=>result('第二点的质量占比',100*v/(1+v),'%',1),{atBuild:{2:1,3:1}}),
  scene('依次选取三种形状','质心一定在有材料的地方吗？','各板均匀等厚。第三块由两块不重叠的矩形拼成，底块六乘一，竖块一乘三。','形状','',[1,3,1,1],[1,2,3],figure,
    v=>shapes[v-1],select(shapes)),
  scene('移动壳面上的纬圈','怎样让宽度很小的一圈处处等高？','薄半球壳不含底面。右图表示同一条子午线的剖面，角从上方竖轴量起。','极角','°',[0,90,1,0],[0,30,60,90],(v,s)=>cut(v,s,8),
    a=>result('当前高度',cos(a*deg),'R'),{drag:polarDrag,atBuild:{2:60,3:45}}),
  scene('沿子午线移动窄带','竖直高度差是不是带宽？','取六度角宽示意，比较沿面宽度与高度差。微分公式取角宽趋近零的极限。','上缘极角','°',[0,84,1,15],[0,15,45,75],(v,s)=>cut(v,s,9),
    a=>result('上缘周长',2*PI*sin(a*deg),'R'),{drag:polarDrag,atBuild:{2:15,3:75}}),
  scene('从底部逐带选取','竖直高度相同，质量会有不同吗？','沿竖直高度等分十条带，从下往上编号。面积和带宽都按球面精确计算。','由下至上','',[0,9,1,0],[0,3,6,9],(v,s)=>cut(v,s,10),
    v=>result('上缘高度',(v+1)/10,'R'),{discrete:true,format:v=>'第'+(v+1)+'带',drag:([,y])=>(310-y)/15.1-.5,atBuild:{2:0,3:9}}),
  scatter(false),scatter(true),
  scene('改变初始漂流速度','无水平外力，质心是否保持原位？','各次实验都从同一位置开始，两秒内人相对甲板移动两米。虚线是原质心位置。沿水平方向比较质心位移。',
    '初始速度','m/s',[-1,1,.05,0],[-1,0,.5,1],(v,s,j,z)=>boat(v,s,13,s===3&&j?clamp(2*(z-1),0,2):2),v=>result('质心位移',2*v,'m'),{drag:horizontal(277,192,-1,1),atBuild:{2:1,3:0}}),
  scene('跟随分离的两块','各落点离发射点多远？','最高点分成等质量两块，一块瞬时静止。两块都从同一高度开始竖直自由下落，横轴以原射程为单位。','飞行进度','',[0,1,.005,0],[0,.5,.75,1],splitView,
    t=>result('质心横坐标',t,'R'),{format:frac,drag:horizontal(84,355),atBuild:{2:.65,3:1}}),
  scene('平移坐标原点','移动原点，落点的间距变吗？','红线指示新原点，所有坐标都从这里重新量起，以原射程为长度单位。','原点右移','R',[0,1,.01,0],[0,.25,.5,1],origin,
    v=>result('第二块坐标',1.5-v,'R'),{drag:horizontal(91,349),atBuild:{2:.5,3:0}}),
  scene('调节抛出时的转速','同一时刻，板角位置相同吗？','虚线为无转动的对照板。两次的质心初始速度相同，飞行总时间相同，图取飞行进度百分之六十二时的叠影。','全程转数','圈',[0,2,.01,0],[0,.5,1,1.5],(v,s)=>tumble(v,s,true),
    n=>result('当前转角',.62*n*360,'°',1)),
  scene('提起链条','为什么总动量还在增加？','理想柔软链全长两米，线密度为每米一千克，手速每秒一米。地面仅支撑静止链堆。比例是提起高度除以全长。','提起比例','',[.05,.95,.005,.05],[.05,.25,.5,.95],(v,s)=>links(v,s,false),
    t=>result('手的高度',2*t,'m'),{format:frac,drag:([,y])=>(337-y)/225}),
  scene('比较两个质心','整条链质心和运动段中点重合吗？','全长两米，横轴为手的高度与全长的比值。纵轴表示运动段中点或整条链的质心高度与全长的比值。','提起比例','',[.05,.95,.005,.05],[.05,.25,.5,.95],(v,s)=>links(v,s,true),
    t=>result('手的高度',2*t,'m'),{format:frac,drag:chainPlot.drag,atBuild:{2:.5,3:.95}}),
  scene('比较不同的提拉速率','匀速提链为什么还需要额外的力？','每次实验保持手速不变。线密度为每米一千克，全长两米，均取提起一米时的读数。静止部分由地面托住。','手速','m/s',[.5,3,.01,.5],[.5,1,2,3],lifting,
    v=>result('每秒提起质量',v,'kg/s'),{drag:forcesPlot.drag,atBuild:{2:2,3:2,4:2}}),
  deck(20),
]
