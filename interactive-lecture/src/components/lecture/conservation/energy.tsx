import {
  blue, teal, red, ink, muted, ice, mint, rule, PI, deg, sin, cos, sqrt, clamp, hypot,
  label, rect, poly, line, path, arrow, dot, ring, curve, guide, arc, repeat,
} from '../teaching/figures/kit'
import { type Instrument, scene, horizontal, fmt, result } from '../kinematics/instruments'
import { paper, keys, gauges, frame, bench, trolley, bob, select, tabs, globe } from '../dynamics/apparatus'
import { viewFrom } from './work'

export const rampBalance=(f:number)=>({kinetic:30-3*f,internal:3*f})
// Equal one-kilogram carts, massless spring (2 N/m), first cart pushed by 4 N.
// Exact solution measured from rest, before the first compression maximum.
export function pressed(t:number) {
  const d=1-cos(2*t), left=t*t+d/2, right=t*t-d/2
  const K=4*t*t+sin(2*t)**2
  return {left,right,d,K,U:d*d,W:4*left}
}
// A slides on B. C sticks to D. All four masses are 1 kg. k=4 N/m,
// starting compression .8 m, kinetic friction .5 N, only the sliding phase.
export function stack(t:number){
  const xA=-.25*t*t
  const z=(.8-.5/6)*(1-cos(sqrt(6)*t))
  const xB=(-xA-2*z)/3,xD=xB+z
  return {xA,xB,xC:xD,xD,slide:xA-xB,loss:.5*(xA-xB)}
}
export function sledge(h=50,L=500,mu=.05) {
  const run=sqrt(L*L-h*h), loss=mu*run
  return {run,loss,k:h-loss,stop:(h-loss)/mu}
}
export const bottomTest=(q:number)=>({energy:3-q,radial:q-1})
// The two displacements come from a common pair of constant, opposite forces.
// Units chosen so m1:m2=1:4, f=1, exit time=1 and thickness=1.
export function through(t:number) {
  const stone=1.625*t-.5*t*t,block=.125*t*t
  return {stone,block,relative:stone-block}
}
export function flow(d:number,h=0) {
  const v=1/(d*d), kinetic=.5*(v*v-1), lift=9.8*h
  return {v,kinetic,lift,pressure:kinetic+lift}
}
const R=6371,GM=398600.4418,earthV=29.8
export const circularSpeed=(h:number)=>sqrt(GM/(R+h))
export const escapeSpeed=(h:number)=>sqrt(2)*circularSpeed(h)
export const afterEarth=(sqrt(2)-1)*earthV
export const groundSpeed=(u:number)=>hypot(escapeSpeed(0),u)
export const sunFrame=(angle:number,u=afterEarth)=>hypot(earthV+u*cos(angle*deg),u*sin(angle*deg))
const frac=(t:number)=>fmt(100*t,0)+'%'
const plot=[94,104,502,227]
function band(x:number,y:number,w:number,u:number,c:string){
  return <>{rect(x,y,w,26,'#e9eff6','none',7)}{u>0&&rect(x,y,w*clamp(u,0,1),26,c,'none',6)}</>
}
function incline(f:number,s:number,page:number){
  const {kinetic,internal}=rampBalance(f),show=page===12||page===4||(page===5&&s>2)
  const t=.54,x=110+337.75*t,y=108+195*t
  return <>
    {keys(['斜面 3 m',muted],['重力',blue],['摩擦力',red])}
    {poly([[110,108],[110,303],[447.75,303]],'#edf4fc',rule,2)}
    {line(110,108,447.75,303,muted,5)}{line(55,304,644,304,ink,4)}
    {guide(80,108,80,303)}{label(73,211,'1.5 m',muted,23)}
    {label(364,289,'30°',muted,23)}
    <g transform={`translate(${x} ${y}) rotate(30)`}>
      {rect(-36,-51,72,49,ice,blue,8)}
      {arrow(0,-27,-6*f,-27,red,5)}
    </g>
    {arrow(x+13,y-22,x+13,y+98,blue,5)}
    {label(535,133,'起点 30 J',ink,25)}
    {label(535,182,'重力 20 N',blue,24)}
    {label(535,232,fmt(f)+' N',red,28)}
    {show&&rect(72,344,576,25,'#dfe8ef','none',6)}
    {show&&<>{rect(72,344,19.2*kinetic,25,blue,'none',6)}{rect(72+19.2*kinetic,344,19.2*internal,25,red,'none',5)}</>}
    {gauges(['下降高度','1.5 m',ink],['底端动能',page!==1||s>1?fmt(kinetic)+' J':'？',blue],
      [page===12?'内能增加':'机械能变化',show?fmt(page===12?internal:-internal)+' J':'？',red])}
  </>
}
function ramp(page:number){
  return scene('改变坡面摩擦力','底端动能减少多少？','物块重二十牛，三米长斜面的落差为一米半。从静止滑下，忽略空气阻力。图中只画沿途做功的力，能量读数均指底端。',
    '滑动摩擦力','N',[0,8,.1,0],[0,2,4,6],(v,s)=>incline(v,s,page),
    (v,s)=>page===1||page===5&&s<3?'比较底端读数':result('机械能损失',3*v,'J'),
    {atBuild:{2:2,3:page===12?4:2}})
}
function compression(t:number,s:number,numeric:boolean){
  const {left,right,d,K,U,W}=pressed(t)
  const x=145+125*left,y=533+125*right
  return <>
    {keys(['手推左车',blue],['弹簧力',red],['右车',teal])}
    {(numeric||s>=2)?frame(85,89,606,219,teal):frame(x-58,89,116,205,blue)}
    {bench(66,267,620)}
    {curve(u=>[x+42+(y-x-84)*u,234+13*sin(20*PI*u)],0,1,muted,3,280)}
    {trolley(x,267)}{trolley(y,267,teal)}
    {arrow(x-130,189,x-36,189,blue,6)}
    {arrow(x,142,x-47*d,142,red,5)}{arrow(y,142,y+47*d,142,red,5)}
    {guide(145,275,145,354)}{guide(533,275,533,354)}
    {arrow(145,346,x,346,blue,6)}{arrow(533,346,y,346,teal,6)}
    {numeric?gauges(['外力做功',fmt(W)+' J',blue],['动能增加',fmt(K)+' J',ink],['势能增加',fmt(U)+' J',teal]):
      gauges(['左车位移',fmt(left)+' m',blue],['右车位移',fmt(right)+' m',teal],['弹力总功',s<3?'？':fmt(-U)+' J',red])}
  </>
}
const pair=(numeric:boolean)=>scene('推动两车','左车比右车多走的距离在哪里？','每车一千克，弹簧每米两牛。由静止、弹簧原长出发。推力为四牛。观察第一秒内的压缩。',
  '时间','s',[0,1,.01,0],[0,.25,.5,1],(t,s)=>compression(t,s,numeric),t=>result('压缩量',pressed(t).d,'m'))
function drop(q:number,s:number){
  const d=paper(1,1,0,0,[299,108,279,210])
  return <>
    {keys(['距顶端',ink],['动能比',blue],['速率比',teal])}
    {guide(122,87,122,337)}
    {line(65,353,194,353,muted,4)}
    {repeat(5,i=>line(91,87+i*62.5,151,87+i*62.5,rule,2))}
    {bob(122,87+250*q,16,blue)}
    {label(115,385,'H = 5 m',muted,22)}
    {d.grid([0,.5,1],[0,.5,1],'s / H','比值')}
    {d.graph(x=>x,blue)}{s>=3&&d.graph(Math.sqrt,teal)}
    {d.cursor(q,[q,blue])}{s>=3&&dot(d.x(q),d.y(sqrt(q)),7,teal)}
    {gauges(['下降距离',fmt(q*5)+' m',ink],['动能比',fmt(q),blue],['速率比',s<3?'？':fmt(sqrt(q),3),teal])}
  </>
}
function slipping(p:number,s:number){
  const f=stack(.6*p),a=215+153*f.xA,b=215+153*f.xB,c=470+153*f.xC
  return <>
    {keys(['左侧滑动',blue],['同速运动',teal],['系统边界',ink])}
    {frame(42,78,636,245,ink)}{bench(48,294,624)}
    {curve(t=>[b+94+(c-b-188)*t,260+12*sin(t*22*PI)],0,1,muted,3,280)}
    {[[a,174,84],[b,234,192],[c,174,84],[c,234,192]].map(([x,y,w],i)=>{
      const col=i<2?blue:teal
      return <g key={i}>
        {rect(x-w/2,y,w,58,i<2?ice:mint,col,6)}
        {label(x,y+38,'ABCD'[i],col,26)}
      </g>
    })}
    {guide(b,109,b,174)}{guide(a,109,a,174)}{arrow(b,126,a,126,red,5)}
    {label(363,368,'水平桌面光滑',muted,23)}
    {gauges(['相对滑动',fmt(f.slide,3)+' m',blue],['总动量',s<3?'？':'0 kg·m/s',ink],['机械能减少',s<3?'？':fmt(f.loss,3)+' J',red])}
  </>
}
function winter(t:number,s:number,detail:boolean){
  const {loss,k,stop}=sledge()
  const l=Math.min(2*t,1),run=Math.max(0,2*t-1)
  const x=90+248*l+260*run,y=123+154*l
  const lost=l*loss+run*k,kt=k*(l-run)
  return <>
    {keys(['斜段',blue],['水平段',teal],['高度放大',muted])}
    {poly([[90,123],[90,277],[338,277]],'#edf6ff',rule,1.5)}
    {line(90,123,338,277,blue,5)}{line(338,277,658,277,teal,5)}
    {label(66,205,'50 m',muted,23)}
    {label(168,247,'500 m',blue,24)}
    {label(88,321,'A 的投影',muted,20)}{label(338,321,'B',blue,25)}{label(598,321,'C',teal,25)}
    {label(498,117,detail?'能量除以 mg':'A → B → C',ink,26)}
    {label(498,163,detail?'以等效高度表示':'μ = 0.050',muted,24)}
    <g transform={`translate(${x} ${y}) rotate(${t<.5?31.84:0})`}>
      {path('M-36 -5H24Q39 -5 42 -21',ink,5)}
      {line(-17,-6,-17,-23,ink,4)}{line(13,-6,13,-23,ink,4)}
      {rect(-33,-32,60,10,'#aa6744',ink,4)}
      {rect(-20,-58,38,25,ice,blue,5)}
    </g>
    {band(65,355,590,lost/50,red)}
    {detail?gauges(['摩擦损失 / mg',fmt(lost)+' m',red],['动能 / mg',fmt(kt)+' m',blue],['平地总程',s>=4?fmt(stop,1)+' m':'？',teal]):
      gauges(['斜坡已走',fmt(500*l)+' m',blue],['当前位置',t<.5?'坡上':t===.5?'坡底':t<1?'平地':'停止',teal])}
  </>
}
const ski=(detail:boolean)=>scene('移动雪橇','同一摩擦因数，阻力一样吗？','长五百米的斜坡高五十米。两个路段分别占一半进度，纵向放大。红条表示累计机械能损失所占比例。',
  '滑行进度','',[0,1,.005,0],[0,.25,.5,1],(v,s)=>winter(v,s,detail),
  v=>v<.5?'斜坡阻力含余弦因子':v===.5?'两段交界':v<1?'水平减速':'末动能为零',{format:frac,drag:horizontal(90,508)})
function hoop(a:number,s:number){
  const t=a*deg,r=132,c=240,b=217
  const x=c+r*sin(t),y=b-r*cos(t),P=b-r
  const d=2*sin(t/2), h=.5-cos(t)
  return <>
    {keys(['弹簧',teal],['小球',blue],['约束圆环',muted])}
    {ring(c,b,r,muted,'#f5f8fc',5)}
    {guide(c,P,c,b+r)}{line(c,b,x,y,muted,3)}
    {arc(c,b,39,PI/2-t,PI/2,blue)}
    {dot(c,b,6,ink)}{label(c-26,b+8,'O',ink,22)}
    {dot(c,P,7,ink)}
    {label(c-27,P-4,'P',ink,22)}
    {guide(c,b-66,c+114,b-66,muted)}
    <g transform={`translate(240 85) rotate(${a/2-90})`}>
      {curve(u=>[7*sin(u*24*PI),u*r*d],0,1,teal,3.2,330)}
    </g>
    {dot(c+114,b-66,6,ink)}{bob(x,y,13)}{label(c+146,b-73,'A',ink,23)}{label(c-30,b+r+27,'B',ink,23)}
    {s<3?<>{label(541,157,'原长 = R',muted,25)}{label(541,222,'由静止释放',ink,24)}
      {label(541,296,'光滑圆环',teal,24)}</>:<>
      {label(541,111,'B 点受力',ink,25)}
      {arrow(555,250,555,145,teal,6)}{arrow(555,250,555,303,red,5)}
      {bob(555,250,13,ink)}{label(601,172,'kR',teal,23)}{label(611,297,'mg',red,23)}
      {label(547,361,'环的作用力为零',muted,22)}
    </>}
    {gauges(['弹簧长度',fmt(d)+' R',teal],['伸长量',fmt(d-1)+' R',blue],['下降高度',fmt(h)+' R',ink])}
  </>
}
const crossing=paper(3,2,0,1,plot)
function intersection(q:number,s:number){
  const d=crossing,{energy,radial}=bottomTest(q)
  return <>
    {keys(['能量条件',blue],['零压力条件',teal])}
    {d.grid([1,1.5,2,2.5,3],[0,.5,1,1.5,2],'kR / mg','v² / (gR)')}
    {d.graph(v=>3-v,blue)}
    {d.cursor(q,[energy,blue])}
    {s>=2&&<>{d.graph(v=>v-1,teal)}{dot(d.x(q),d.y(radial),8,teal)}</>}
    {gauges(['能量条件',fmt(energy),blue],['径向条件',s>=2?fmt(radial):'？',teal],['是否同时满足',s<3?'？':Math.abs(q-2)<.001?'满足':'不满足',ink])}
  </>
}
const systems=['雪橇','加入冰道与地球','对外传热']
function boundary(n:number){
  return <>
    {tabs(n,systems)}
    {frame(n===1?193:74,139,n===1?210:507,n===1?125:231,ink)}
    {rect(133,277,375,58,ice,'none',12)}
    {label(323,316,'冰道与地球',muted,24)}
    {rect(226,160,142,71,mint,teal,12)}{label(295,205,'雪橇',teal,26)}
    {line(295,231,295,277,muted,3)}{dot(295,254,5,muted)}
    {n===3&&<>{arrow(370,214,674,214,red,6)}{label(603,114,'向外传热',red,22)}</>}
    {gauges(['重力',n===1?'外力':'内力',blue],['摩擦',n===1?'外力':'内力',red],['热交换',n===3?'向外':'忽略',ink])}
  </>
}
function movingBlock(t:number,s:number){
  const {block,stone,relative}=through(t)
  const start=139,width=348,a=start+width*stone,b=start+width*block
  return <>
    {keys(['子弹对地',blue],['木块对地',teal],['相对位移',red])}
    {frame(start,133,width,115,muted)}
    {rect(b,133,width,115,'#f4e8d8','#ae7950',8)}
    {repeat(5,i=>line(b+9,145+23*i,b+width-12,145+23*i,'#e6d4ba',3))}
    {line(b,189,a,189,'white',22)}
    {bob(a,189,9)}
    {guide(start,71,start,331)}
    {arrow(start,91,a,91,blue,6)}{dot(start,91,4,ink)}
    {arrow(start,281,b,281,teal,6)}{dot(start,281,4,ink)}
    {arrow(b,337,a,337,red,6)}{dot(b,337,4,ink)}
    {guide(b,248,b,340)}{guide(a,207,a,340)}
    {label(610,190,'厚度 L',muted,24)}
    {gauges(['子弹位移',fmt(stone,3)+' L',blue],['木块位移',fmt(block,3)+' L',teal],
      [s>=4?'动能损失':'相对位移',fmt(relative,3)+(s>=4?' fL':' L'),red])}
  </>
}
function changeFrame(u:number,s:number){
  const {A,B,w}=viewFrom(u)
  return <>
    {keys(['初动量',blue],['末动量',teal],['变化量',ink])}
    {guide(268,78,268,354)}
    {[A,B,2].map((p,i)=>{
      const y=115+i*86,j=[blue,teal,ink][i]
      return <g key={i}>
        {arrow(268,y,268+p*85,y,j,6)}
        {dot(268,y,5,j)}
        {label(652,y+7,fmt(p),j,24)}
      </g>
    })}
    {label(360,370,'动量单位   kg·m/s',muted,24)}
    {gauges(['合冲量','2 N·s',ink],['合功',s>2?fmt(w)+' J':'？',teal])}
  </>
}

function aqueduct(v:number,s:number,page:number){
  const d=page===18?v:.5,h=page===17?v:0,t=page===16?v:1
  const {kinetic,lift,pressure,v:speed}=flow(d,h)
  const y=240-h*99,r=67*d
  const wall=(k:number)=>`M54 ${240+k*67}H218C335 ${240+k*67} 337 ${y+k*r} 453 ${y+k*r}H659`
  const L=t*36,U=L*speed
  return <>
    {page===16?keys(['入流体积',blue],['出流体积',teal],['定常流动',ink]):
      page===17?keys(['入口压力',blue],['出口压力',red],['速度方向',teal]):
        keys(['入口直径',blue],['出口直径',teal],['同一高度',muted])}
    {path(wall(-1)+` V${y+r} H453 C337 ${y+r} 335 307 218 307 H54 Z`,'none',0,'#e3f2fa')}
    {path(wall(-1),ink,5)}{path(wall(1),ink,5)}
    {path(`M54 240H218C335 240 337 ${y} 453 ${y}H659`,muted,2,'none','7 7')}
    {page===16?<>{rect(102,176,L,128,blue)}{rect(483,y-r+3,U,2*r-6,teal)}
      {guide(102,146,102,333)}{guide(483,y-r-27,483,y+r+27)}
      {arrow(102,145,102+L,145,blue,5)}{arrow(483,y-r-28,483+U,y-r-28,teal,5)}
      {label(154,365,'入口截面',blue,23)}{label(540,365,'出口截面',teal,23)}
    </>:page===17?<>{guide(129,160,129,322)}{guide(580,y-r-14,580,y+r+14)}
      {arrow(40,240,129,240,blue,6)}{arrow(669,y,580,y,red,6)}
      {arrow(153,240,180,240,teal,5)}{arrow(451,y,559,y,teal,5)}
      {label(126,123,'入口  p₁',blue,25)}{label(572,343,'出口  p₂',red,25)}
      {label(315,378,'各项单位   kJ/m³',muted,22)}
    </>:<>
      {line(127,173,127,307,blue,4)}{line(549,y-r,549,y+r,teal,4)}
      {label(131,144,'D₁',blue,26)}{label(552,144,'D₂',teal,26)}
      {label(345,369,'入口流速   1 m/s',muted,24)}
    </>}
    {page===16?gauges(['入流长度',fmt(L/36)+' m',blue],['出流长度',fmt(U/36)+' m',teal],['两个体积',t>0?'相等':'起始',ink]):
      page===17?gauges(['压力总功 / 体积',fmt(pressure),blue],['重力功 / 体积',fmt(-lift),red],['动能变化 / 体积',s<3?'？':fmt(kinetic),teal]):
      gauges(['面积比  A₂ / A₁',fmt(d*d,3),blue],['出口流速',s<3?'？':fmt(speed)+' m/s',teal],['压强差  p₁ − p₂',s<3?'？':fmt(pressure)+' kPa',ink])}
  </>
}
function satellite(h:number,s:number,reveal:boolean){
  const center=218,y=224,r=76*(1+h/R),v=circularSpeed(h),x=center+r
  return <>
    {keys(['卫星轨道',muted],['切向速度',teal],['引力',red])}
    {ring(center,y,r,muted,'none',2.5)}
    {globe(center,y,76)}
    {line(center,y,x,y,ink,2)}
    {guide(center,y,center,336)}{guide(x,y,x,336)}
    {line(center,333,x,333,ink,2)}
    {label((x+center)/2,362,'r',ink,25)}
    {arrow(x,y,x,y-v*17,teal,6)}
    {(s>=2||reveal)&&arrow(x,y,x-104*(76/r)**2,y,red,6)}
    {bob(x,y,9,ink)}
    {label(548,134,'地球平均半径',muted,23)}
    {label(548,179,'6 371 km',ink,30)}
    {label(548,260,reveal?'圆轨道速率比':'圆轨道',muted,23)}
    {label(548,303,reveal?fmt(v/circularSpeed(0),3):'速度垂直半径',teal,26)}
    {gauges(['高度 h',fmt(h,0)+' km',blue],['地心距 r',fmt(R+h,0)+' km',ink],['圆轨道速率',reveal?fmt(v)+' km/s':'？',teal])}
  </>
}
const orbit=(show:boolean)=>scene('改变圆轨道高度','轨道升高后需要怎样的速率？','对照同一天体的多条圆轨道。速度沿切线，引力指向地心。高度为零表示忽略大气和地形的极限。',
  '离地高度','km',[0,R,1,0],[0,400,3000,R],(h,s)=>satellite(h,s,show),
  h=>result('地心距',1+h/R,'R',3),{drag:horizontal(294,76,0,R)})
const launch=paper(12.5,20,-35,7.91,[98,108,509,220])
function escape(v:number){
  const k=v*v/2,u=-GM/R,e=k+u
  const d=launch
  return <>
    {keys(['单位质量机械能',blue],['零能量',teal])}
    {d.grid([8,9,10,11,12],[-30,-20,-10,0,10,20],'km/s','MJ/kg')}
    {line(d.x(7.91),d.y(0),d.x(12.5),d.y(0),teal,3)}
    {d.graph(x=>x*x/2+u,blue)}{d.cursor(v,[e,blue])}
    {gauges(['比动能',fmt(k)+' MJ/kg',ink],['比势能',fmt(u)+' MJ/kg',red],['比机械能',fmt(e)+' MJ/kg',blue])}
  </>
}
function compound(a:number){
  const x=77,y=266,r=12.5,c=x+r*earthV,b=c+r*afterEarth*cos(a*deg),t=y-r*afterEarth*sin(a*deg)
  return <>
    {keys(['地球公转',blue],['地心剩余速度',teal],['日心速度',red])}
    {path(`M${c-r*afterEarth} ${y} A${r*afterEarth} ${r*afterEarth} 0 0 1 ${c+r*afterEarth} ${y}`,rule,2,'none','7 7')}
    {guide(x,y,x,334)}{guide(b,t,b,t+68)}
    {guide(c,y,668,y)}{arrow(x,y,c,y,blue,7)}
    {arrow(c,y,b,t,teal,6)}{dot(c,y,6,ink)}
    {arrow(x,y+68,b,t+68,red,6)}
    {gauges(['公转速率','29.8 km/s',blue],['剩余速率',fmt(afterEarth)+' km/s',teal],['日心速率',fmt(sunFrame(a))+' km/s',red])}
  </>
}
const transfer=paper(14,19,10,0,[92,112,487,207])
function depart(u:number,s:number){
  const d=transfer
  return <>
    {keys(['地表发射速率',blue],['目标剩余速率',teal])}
    {d.grid([0,3,6,9,12,14],[10,12,14,16,18],'剩余速率','发射速率  /  km/s')}
    {s>=2&&line(d.x(afterEarth),d.y(10),d.x(afterEarth),d.y(19),teal,3)}
    {s>=3&&d.graph(groundSpeed,blue)}
    {d.cursor(u,...(s>=3?[[groundSpeed(u),blue] as [number,string]]:[]))}
    {gauges(['日心逃逸',fmt(sqrt(2)*earthV,1)+' km/s',ink],['实际日心速率',fmt(earthV+u,1)+' km/s',teal],['地表发射',s>=3?fmt(groundSpeed(u),1)+' km/s':'？',blue])}
  </>
}
const sums=paper(8,32,0,0,plot)
function total(f:number,s:number){
  const d=sums,{kinetic,internal}=rampBalance(f)
  return <>
    {keys(['底端动能',blue],['内能增加',red],['两者之和',teal])}
    {d.grid([0,2,4,6,8],[0,6,12,18,24,30],'f / N','能量  /  J')}
    {d.graph(x=>rampBalance(x).kinetic,blue)}
    {s>=2&&<>{d.graph(x=>rampBalance(x).internal,red)}{dot(d.x(f),d.y(internal),8,red)}</>}
    {s>=3&&<>{d.graph(()=>30,teal)}{dot(d.x(f),d.y(30),8,teal)}</>}
    {d.cursor(f,[kinetic,blue])}
    {gauges(['底端动能',fmt(kinetic)+' J',blue],['内能增加',s>1?fmt(internal)+' J':'？',red],['两者之和',s>2?'30 J':'？',teal])}
  </>
}


export const energy:Instrument[]=[
  ramp(1),pair(false),pair(true),ramp(4),ramp(5),
  scene('改变下落距离','下落一半距离，速率也只有一半吗？','自由下落。两条图线分别把当前的动能和速率除以落到底端时的相应量。','下降比例','',[0,1,.01,0],[0,.25,.5,1],drop,
    v=>result('剩余高度',5*(1-v),'m'),{format:frac,drag:horizontal(299,279),atBuild:{2:.5,3:.25}}),
  scene('释放压缩的弹簧','总动量不变，机械能呢？','四个物块质量各为一千克，桌面光滑。左侧发生相对滑动，摩擦力为零点五牛。右侧保持相对静止。只画最初零点六秒。','释放进度','',[0,1,.01,0],[0,.25,.5,1],slipping,
    v=>result('释放时间',.6*v,'s',3),{format:frac}),
  ski(false),ski(true),
  scene('沿圆环移动小球','到最低点时，弹簧伸长多少？','小球套在竖直光滑圆环上。角度从竖直向上的半径量起。弹簧上端在最高点，起初恰好没有伸长。','圆心角','°',[60,180,1,60],[60,90,120,180],hoop,
    a=>result('弹簧长',2*sin(a*deg/2),'R'),{drag:([x,y])=>Math.atan2(Math.max(0,x-240),217-y)/deg}),
  scene('调整弹簧劲度','两个条件在哪里同时成立？','两条直线分别由机械能守恒和最低点的零压力条件给出。横坐标是弹簧在最低点的拉力与重力的比值。','kR / mg','',[1,3,.01,1],[1,1.5,2,3],intersection,
    q=>result('最低点弹力',q,'mg'),{drag:crossing.drag,atBuild:{2:2.5,3:2}}),
  ramp(12),
  scene('切换系统边界','哪些相互作用位于边界之内？','虚线围住研究系统。比较相对滑动的两接触物体，最后允许能量以传热的方式离开。','研究范围','',[1,3,1,1],[1,2,3],boundary,
    n=>systems[Math.round(n)-1],select(systems)),
  scene('让子弹穿出木块','哪个位移决定了总动能损失？','水平面光滑，阻力恒定。木块质量为子弹的四倍。取木块厚度为长度单位，起始速度使子弹刚好在进度终点穿出。','穿透进度','',[0,1,.005,0],[0,.25,.5,1],movingBlock,
    t=>result('相对位移',through(t).relative,'L',3),{format:frac,drag:([x])=>1.625-sqrt(Math.max(.390625,1.625**2-2*(x-139)/348))}),
  scene('调节观察者速度','换参考系后，哪一项保持不变？','一千克小车在地面系从每秒两米加速到每秒四米。观察者向右匀速运动。','观察者速度','m/s',[0,4,.1,0],[0,2,3,4],changeFrame,
    v=>result('相对位移',viewFrom(v).dx,'m')),
  scene('推进同一批水','同一时间内流过的水一样多吗？','入口流速为每秒一米，出口直径是入口的一半。颜色标示在这段时间内穿过两个截面的水柱。','时间','s',[0,1,.01,0],[0,.25,.5,1],
    (v,s)=>aqueduct(v,s,16),v=>result('时间间隔',v,'s')),
  scene('抬高出水口','出口变高会增加多少压力功？','水的密度为每立方米一千千克。入口流速每秒一米，出口每秒四米，取重力加速度为每二次方秒九点八米。','出口升高','m',[0,1,.01,0],[0,.25,.5,1],
    (v,s)=>aqueduct(v,s,17),v=>result('入口减出口压强',flow(.5,v).pressure,'kPa'),{drag:([,y])=>(240-y)/99}),
  scene('改变圆管直径','出口直径减半时，速率会翻几倍？','保持水平，水无黏、不可压缩，流动定常，无外部设备做功。两端速度近似均匀。','直径比','',[.5,1,.01,1],[.5,.6,.75,1],
    (v,s)=>aqueduct(v,s,18),v=>result('出口面积',v*v,'A₁',3),{drag:([,y])=>Math.abs(y-240)/67,atBuild:{2:.5,3:.5}}),
  orbit(false),orbit(true),
  scene('调节地表发射速率','单位质量机械能在哪里变号？','在地球引力场中取无穷远为零势能，忽略阻力、自转和其他天体。图中读数保留到小数点后两位。','发射速率','km/s',[7.91,12.5,.001,7.91],[7.91,10,11.186,12],escape,
    v=>Math.abs(v-escapeSpeed(0))<.0005?'临界速率附近':v<escapeSpeed(0)?'能量不足':'有剩余动能',{drag:launch.drag,atBuild:{2:11.186,3:11.186}}),
  scene('转动地心剩余速度','怎样利用地球的公转速度？','两支速度矢量首尾相接。下方平移后的红箭头表示日心速度。地心剩余速率固定，改变它与公转方向的夹角。','夹角','°',[0,180,1,0],[0,45,90,180],compound,
    a=>result('日心速率',sunFrame(a),'km/s'),{drag:([x,y])=>Math.atan2(Math.max(0,266-y),x-449.5)/deg,atBuild:{2:90,3:0}}),
  scene('调整地心剩余速率','顺行时需要多大的地表发射速率？','横轴表示克服地球引力后的地心剩余速率，单位为千米每秒。采用分段两体近似，忽略地球自转与空气阻力。','剩余速率','km/s',[0,14,.01,0],[0,6,12.34,14],depart,
    u=>result('顺行日心速率',u+earthV,'km/s'),{drag:transfer.drag,atBuild:{2:12.34,3:12.34}}),
  scene('对照两项能量','摩擦力改变后，谁保持不变？','回到最初三米长的斜面。物块、斜面与地球构成封闭系统，无热交换。','滑动摩擦力','N',[0,8,.1,0],[0,2,5,6],total,
    f=>result('底端动能',rampBalance(f).kinetic,'J'),{drag:sums.drag,atBuild:{2:6,3:8,4:2}}),
]
