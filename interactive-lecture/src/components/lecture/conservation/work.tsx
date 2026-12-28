import {
  PI, exp, sin, cos, sqrt, deg, clamp, blue, teal, red, ink, muted, ice, mint, rule,
  rect, line, arrow, label, arc, dot, ring, guide, curve, path,
} from '../teaching/figures/kit'
import { type Instrument, scene, horizontal, fmt, result } from '../kinematics/instruments'
import { paper, keys, gauges, bench, trolley, bob, frame } from '../dynamics/apparatus'

export function variableWork(x:number,start=4) {
  const force=start*(1-x/3),w=start*(x-x*x/6)
  return {force,w,K:2+w,v:sqrt(4+2*w)}
}
export function submerged(t:number,m=1,b=1,u=2) {
  const v=u*exp(-b*t/m), k=m*v*v/2
  return {v,d:m*(u-v)/b,F:-b*v,P:-b*v*v,w:k-m*u*u/2,k}
}
export const quarterTurn=(a:number,R=2,F=3)=>F*R*(cos(a*deg)-1)
export const pulling=(a:number)=>12*cos(a*deg)
export function viewFrom(u:number){
  const A=2-u,B=4-u
  return {A,B,dx:3-u,w:2*(3-u),KA:A*A/2,KB:B*B/2}
}
export function swing(a:number){
  const h=cos(a*deg)-.5
  return {h,v:sqrt(19.6*Math.max(h,0)),mgH:9.8*h}
}
const upper=[101,55,490,90],lower=[101,237,490,96]
const graph=[99,100,497,227]
const plotX=(max:number)=>horizontal(101,490,0,max)
function signed(x:number,f0:number,dual:boolean){
  const a=paper(6,f0,-f0,0,dual?upper:graph)
  const F=(u:number)=>variableWork(u,f0).force
  const p=variableWork(x,f0)
  return <>
    {a.grid([0,1,2,3,4,5,6],[-f0,0,f0],'x / m','Fₓ / N')}
    {a.area(F,0,Math.min(x,3),mint)}
    {x>3&&a.area(F,3,x,'#ffdfd5')}
    {a.graph(F,blue)}{a.cursor(x,[p.force,blue])}
  </>
}
function peak(x:number,s:number,dual:boolean){
  const p=variableWork(x),d=paper(6,8,0,0,lower)
  return <>
    {!dual&&keys(['合力',blue],['正功',teal],['负功',red])}
    {signed(x,4,dual)}
    {dual&&<>{d.grid([0,1,2,3,4,5,6],[0,4,8],'x / m','K / J')}
      {d.graph(u=>variableWork(u).K,teal,0,s>=3?6:x)}{d.cursor(x,[p.K,teal])}
      {s>=2&&line(d.x(x)-54,d.y(p.K)+54*p.force*12*6/490,d.x(x)+54,d.y(p.K)-54*p.force*12*6/490,red,3)}
    </>}
    {gauges(['合力',fmt(p.force)+' N',blue],['动能',dual?fmt(p.K)+' J':'先预测',teal],['速率',dual&&s>=3?fmt(p.v)+' m/s':'？',ink])}
  </>
}
function track(dual:boolean){
  return scene('沿轨道移动','动能曲线的斜率怎样变？','质量一千克，初动能两焦。力从四牛线性降到负四牛。面积要带正负号。','位置','m',
    [0,6,.02,0],[0,1.5,3,6],(x,s)=>peak(x,s,dual),
    x=>dual?result('合功',variableWork(x).w,'J'):(x===3?'此刻合力为零':x<3?'向右加速':'向右减速'),{drag:plotX(6),atBuild:{2:3,3:dual?3:6}})
}
function axes(t:number,s:number,T:boolean){
  const top=paper(T?2:9,2.5,0,0,upper)
  const low=paper(T?4:3,T?2.5:36,0,0,lower)
  const x=t*t,q=T?t:x
  return <>
    {top.grid(T?[0,1,2]:[0,1,4,9],[0,2],T?'t / s':'x / m','Fₓ / N')}
    {top.area(()=>2,0,q,ice)}{top.graph(()=>2,blue)}{top.cursor(q,[2,blue])}
    {low.grid(T?[0,1,2,3,4]:[0,1,2,3],T?[0,2]:[0,18,36],T?'x / m':'t / s',T?'Fₓ / N':'v² / (m²/s²)')}
    {T?<>{low.area(()=>2,0,x,mint)}{low.graph(()=>2,teal)}{low.cursor(x,[2,teal])}</>:<>
      {low.graph(u=>4*u*u,teal,0,t)}{low.cursor(t,[4*x,teal])}
    </>}
    {T?gauges(['冲量',fmt(2*t)+' N·s',blue],['位移',fmt(x)+' m',muted],['功',s>1?fmt(2*x)+' J':'？',teal]):
      gauges(['合功',fmt(2*x)+' J',blue],['动能增量',s>=3?fmt(2*x)+' J':'？',teal])}
  </>
}
function pulley(a:number,s:number){
  const x=345,y=260,dx=206*cos(a*deg),dy=206*sin(a*deg)
  return <>
    {keys(['拉力',blue],['水平分量',teal],['位移',ink])}
    {bench(48,299,624)}
    {rect(x-52,227,104,72,'#e5edf5',ink,7)}
    {guide(x,y,x+249,y)}
    {arc(x,y,64,0,a*deg,red,3)}
    {guide(x+dx,y-dy,x+dx,y,muted)}
    {arrow(x,y,x+dx,y-dy,blue,6)}
    {arrow(x,y+21,x+dx,y+21,teal,6)}
    {dot(x,y,5,ink)}
    {arrow(206,345,496,345,ink,4)}
    {label(351,381,'3 m',ink,23)}
    {gauges(['夹角',fmt(a,0)+'°',ink],['水平分量',fmt(pulling(a)/3)+' N',teal],['拉力的功',s>2?fmt(pulling(a))+' J':'？',blue])}
  </>
}
function roundTrip(a:number){
  const u=a*deg,x=344+170*cos(u),y=276-170*sin(u)
  return <>
    {keys(['速度',blue],['向心力',teal],['半圆轨迹',ink])}
    {arc(344,276,170,0,PI,rule,3)}{arc(344,276,170,0,u,ink)}
    {guide(x,y,344,276)}
    {arrow(x,y,x-99*sin(u),y-99*cos(u),blue,6)}
    {arrow(x,y,x-95*cos(u),y+95*sin(u),teal,5)}
    {bob(x,y,15,ink)}{dot(344,276,6,muted)}
    {gauges(['转角',fmt(a,0)+'°',ink],['向心力的功','0 J',teal],['冲量 / (mv)',fmt(2*sin(u/2)),blue])}
  </>
}
function direction(both:boolean){
  return scene('转动箭头','力与位移夹角怎样影响功？',both?'先比较拉力做功的符号。最后一步换成匀速圆周运动，调节小球转过的角度。':'拉力四牛，箱子向右移动三米。拖动蓝色箭头，观察水平投影。','角度','°',
    [0,180,1,both?30:60],[0,60,90,180],(a,s)=>both&&s>=3?roundTrip(a):pulley(a,both?3:s),
    (a,s)=>both&&s>=3?'速度和向心力始终垂直':!both&&s<3?'沿位移做投影':result('拉力的功',pulling(a),'J'),
    {drag:([x,y],_v,s)=>Math.atan2(Math.max(0,(both&&(s??4)>=3?276:260)-y),x-345)/deg,atBuild:both?{2:90,3:0}:{2:60,3:60}})
}
function quarter(a:number,s:number){
  const t=a*deg,x=221+227*cos(t),y=315-227*sin(t)
  const tangential=3*sin(t)
  return <>
    {keys(['速度方向',blue],['向右恒力',red],['水平投影',teal])}
    {line(150,315,511,315,muted,2)}{line(221,354,221,69,muted,2)}
    {arc(221,315,227,0,PI,rule,7)}{arc(221,315,227,0,t,blue,6)}
    {guide(221,315,x,y)}{guide(x,315,x,y)}
    {arrow(x,y,x-78*sin(t),y-78*cos(t),blue,5)}
    {arrow(x,y,x+130,y,red,6)}{bob(x,y,14,ink)}
    {arrow(448,345,x,345,teal,6)}{dot(221,315,6,muted)}
    {label(157,350,'O',ink,24)}{label(553,295,'R = 2 m',ink,23)}{label(553,333,'F = 3 N',red,23)}
    {gauges(['转角',fmt(a,0)+'°',blue],['切向力',fmt(-tangential)+' N',red],['功',s>1?fmt(quarterTurn(a))+' J':'？',teal])}
  </>
}
function liquid(t:number){
  const p=submerged(t),y=127+p.d*102
  return <>
    {keys(['重力',ink],['浮力',teal],['阻力',red])}
    {rect(59,77,262,288,'#ebf5ff','#a4bfd6',12)}
    {curve(u=>[60+259*u,83+3*sin(40*u)],0,1,blue,2)}
    {guide(191,127,191,y)}
    {arrow(91,124,91,346,muted,2.5)}
    {label(96,110,'y',muted,23)}
    {bob(191,y,24,blue)}
    {arrow(226,y,226,y+24*p.v,blue,4)}
    {label(262,131,'0',muted,23)}{guide(219,127,246,127)}
    {dot(508,219,11,ink)}{arrow(508,207,508,109,teal,6)}
    {arrow(508,231,508,329,ink,6)}
    {arrow(548,219,548,219+10*p.F,red,6)}
    {label(556,113,'浮',teal,23)}{label(541,340,'重',ink,23)}
    {label(629,192,'阻',red,23)}
    {label(512,380,'受力图',muted,23)}
    {gauges(['下沉深度',fmt(p.d)+' m',blue],['速率',fmt(p.v)+' m/s',ink],['阻力分量',fmt(p.F)+' N',red])}
  </>
}
function dragWork(t:number,s:number){
  const d=paper(3,2,0,0,upper),f=paper(3,0,-4,0,lower),p=submerged(t)
  return <>
    {d.grid([0,1,2,3],[0,1,2],'t / s','v / (m/s)')}
    {d.graph(u=>submerged(u).v,blue)}{d.cursor(t,[p.v,blue])}
    {f.grid([0,1,2,3],[-4,-2,0],'t / s','P / W')}
    {s>=2&&<>{f.area(u=>submerged(u).P,0,t,'#ffdfd5')}
      {f.graph(u=>submerged(u).P,red)}{f.cursor(t,[p.P,red])}</>}
    {gauges(['速率',fmt(p.v)+' m/s',blue],['阻力功率',s>=2?fmt(p.P)+' W':'？',red],['阻力功',s>=3?fmt(p.w,3)+' J':'？',ink])}
  </>
}
function observer(u:number,s:number){
  const p=viewFrom(u)
  if(s===1) return <>
    {keys(['乘客',blue],['车厢',teal],['地面',ink])}
    {rect(124,141,463,151,mint,teal,23)}
    {rect(160,155,280,100,'#fff',teal,10)}
    {rect(456,156,110,109,ice,teal,12)}
    {line(288,246,288,185,muted,12)}
    {ring(315,184,14,ink,'#ffe9da')}
    {path('M311 206V233H346V246',blue,16)}
    {[206,496].map(x=><g key={x}>{ring(x,293,27,ink,'white',6)}{ring(x,293,9,teal,teal)}</g>)}
    {line(62,325,663,325,muted,4)}
    {arrow(267,103,267+75*u,103,teal,6)}
    {gauges(['乘客对车厢','0 m/s',blue],['乘客对地',fmt(u,1)+' m/s',teal])}
  </>
  return <>
    {keys(['初速度',blue],['末速度',teal],['车内观察',ink])}
    {guide(249,92,249,335)}
    {label(249,81,'0',ink,22)}
    {[p.A,p.B].map((v,i)=>{
      const c=i?teal:blue
      return <g key={i}>
        {arrow(249,142+i*102,249+93*v,142+i*102,c,7)}{dot(249,142+i*102,6,c)}
        {label(249+93*v,188+i*102,fmt(v)+' m/s',c,24)}
      </g>
    })}
    {label(358,365,'小车相对位移  '+fmt(p.dx)+' m',muted,24)}
    {gauges(['初动能',s<3?'？':fmt(p.KA)+' J',blue],['末动能',s<3?'？':fmt(p.KB)+' J',teal],['合功',s<3?'？':fmt(p.w,3)+' J',ink])}
  </>
}
function pendulum(a:number,s:number,numeric:boolean){
  const c=300,b=89,r=252,t=a*deg,x=c+r*sin(t),y=b+r*cos(t)
  const start=c+r*sin(PI/3),y0=b+r/2
  const p=swing(a),arrows=!numeric&&s>=3
  return <>
    {keys(['绳长 1 m',ink],['起点',muted],[numeric?'落差':'摆球',teal])}
    {line(c-65,89,c+65,89,muted,7)}
    {guide(c,b,c,372)}{guide(c,b,start,y0,muted)}
    {arc(c,b,r,-PI/2,-PI/6,rule,3)}
    {arc(c,b,r,-PI/2+t,-PI/6,teal,5)}
    {arc(c,b,61,-PI/2,-PI/2+t,blue,3)}
    {line(c,b,x,y,ink,4)}{dot(c,b,8,ink)}
    {ring(start,y0,16,muted)}
    {numeric?<>{guide(124,y0,start,y0)}{guide(124,y,x,y)}
      {arrow(159,y0,159,y,teal,4)}
      {label(131,(y+y0)/2+6,'h',teal,28)}
      {label(180,169,'初位置',muted,23)}</>:<>
      {arrows&&<>{arrow(x,y,x-109*sin(t),y-109*cos(t),teal,6)}
        {arrow(x,y,x,y+Math.min(81,382-y),red,5)}
        {arrow(x,y,x-109*cos(t),y+109*sin(t),blue,4)}
        {label(151,159,'绳的拉力',teal,23)}{label(151,215,'重力',red,23)}{label(151,271,'切向',blue,23)}</>}
    </>}
    {bob(x,y,18,teal)}
    {numeric?gauges(['摆角',fmt(a,0)+'°',ink],['落差',fmt(p.h,3)+' m',teal],['速率',s>=3?fmt(p.v)+' m/s':'？',blue]):
      gauges(['释放角','60°',muted],['当前摆角',fmt(a,0)+'°',ink])}
  </>
}
function swingTest(numeric:boolean){
  return scene('拖动摆球','是哪一个力改变了动能？','摆长一米，由六十度处静止释放。取重力加速度为每二次方秒九点八米。箭头只标方向。',
    '摆角','°',[0,60,1,60],[0,30,45,60],(a,s)=>pendulum(a,s,numeric),
    (a,s)=>numeric&&s>=2?result('重力功',swing(a).mgH,'J'):numeric?'看竖直投影':'从竖直方向量起',
    {drag:([x,y])=>Math.atan2(Math.max(0,x-300),Math.max(0,y-89))/deg,atBuild:{2:60,3:30},forwardOnly:false})
}
function push(x:number,s:number){
  const d=110*x
  return <>
    {keys(['推力',red],['甲位移',blue],['乙位移',teal])}
    {frame(30,71,660,285,teal)}
    {bench(61,267,598)}
    {rect(298-d,233,124+2*d,15,rule,ink,5)}
    {rect(285-d,225,96+d,31,ice,muted,7)}
    {trolley(262-d,267,blue)}{trolley(458+d,267,teal)}
    {arrow(262-d,183,171-d,183,red,6)}{arrow(458+d,183,549+d,183,red,6)}
    {guide(262,102,262,269)}{guide(458,102,458,269)}
    {arrow(262,127,262-d,127,blue,5)}{arrow(458,127,458+d,127,teal,5)}
    {label(360,117,'各 2 N',red,24)}
    {gauges(['对甲做功',s>=3?fmt(2*x)+' J':'？',blue],['对乙做功',s>=3?fmt(2*x)+' J':'？',teal],['总功',s>=3?fmt(4*x)+' J':'？',ink])}
  </>
}
const power=paper(2,8,0,0,graph)

export const work:Instrument[]=[
  track(false),
  scene('对齐两个矩形','同一个力，面积代表什么？','小车由静止出发，质量一千克，合力两牛。上图按时间，下面按位置。','时间','s',
    [0,2,.01,0],[0,1,2],(v,s)=>axes(v,s,true),t=>result('速率',2*t,'m/s'),
    {drag:([x,y])=>y<194?(x-101)/245:sqrt(Math.max(0,(x-101)/122.5))}),
  direction(false),
  scene('沿轨迹向前','恒力能直接乘弧长吗？','先沿水平圆弧转过九十度，再用另一辆车沿六米长的直轨比较正负功。进度条分别对应完整路径。',
    '路径进度','',[0,90,1,0],[0,30,45,90],(a,s,j)=>{
      const x=a/15,{force,w}=variableWork(x,6)
      return s<3?quarter(a,s):<>
        {keys(['合力',blue],['正功',teal],['负功',red])}
        {signed(x,6,false)}
        {gauges(['位置',fmt(x)+' m',ink],['合力',fmt(force)+' N',blue],
          ['合功',j===3?'？':fmt(w)+' J',teal])}
      </>
    },(a,s)=>s<3?result('切向力',-3*sin(a*deg),'N'):result('动能',variableWork(a/15,6).K,'J'),
    {drag:([x,y],_,s)=>(s??4)>=3?(x-99)*90/497:Math.atan2(Math.max(0,315-y),Math.max(0,x-221))/deg,
      format:a=>fmt(a*100/90,0)+'%',atBuild:{2:0,3:0}}),
  direction(true),
  scene('缩短计时间隔','平均功率和瞬时功率怎样比较？','车从静止出发，质量一千克，力为两牛。虚线是从零到当前时刻的平均功率。','时间','s',
    [0,2,.01,.5],[0,.5,1,2],(t,s)=><>
      {keys(['瞬时功率',blue],['平均功率',red],['功',teal])}
      {power.grid([0,.5,1,1.5,2],[0,2,4,6,8],'t / s','P / W')}
      {power.area(x=>4*x,0,t,mint)}
      {power.graph(x=>4*x,blue)}
      {t>0&&power.graph(()=>2*t,red,0,t,true)}
      {power.cursor(t,[4*t,blue])}
      {gauges(['合功',fmt(2*t*t)+' J',teal],['平均功率',t===0?'—':fmt(2*t)+' W',red],['瞬时功率',s<3?'？':fmt(4*t)+' W',blue])}
    </>,t=>result('车速',2*t,'m/s'),{drag:power.drag}),
  scene('追踪浸没的小球','下沉过程中哪支力在减弱？','从浸没后的初位置量深度。重力和浮力等大，阻力大小与速度成正比。图中取重力加速度为每二次方秒十米。',
    '时间','s',[0,3,.01,0],[0,.5,1,3],liquid,t=>result('阻力大小',submerged(t).v,'N'),
    {drag:([,y])=>-Math.log(clamp(1-(y-127)/204,exp(-3),1))}),
  scene('比较两种衰减','阻力功率衰减得有多快？','取质量一千克，阻力系数每秒一千克，初速度每秒两米。阻力功等于下图的有向面积。',
    '时间','s',[0,3,.01,0],[0,.5,1,3],dragWork,(t,s)=>s<2?'速度逐渐趋于零':result('剩余动能',submerged(t).k,'J',3),{drag:plotX(3)}),
  scene('核对功与动能','变的是速率还是速度方向？','用一千克、静止起步、合力两牛的小车核对定理。上图蓝色面积是功，下图读出速率平方。',
    '时间','s',[0,3,.01,0],[0,1,2,3],(t,s)=>axes(t,s,false),v=>result('车速',2*v,'m/s'),
    {drag:([x,y])=>y<192?3*sqrt(Math.max(0,(x-101)/490)):3*(x-101)/490}),
  scene('更换观察车','同一个过程，谁看见负功？','向右为正。观察者对地速度恒定，小车质量一千克，在一秒内从每秒两米匀加速至每秒四米。',
    '观察车速度','m/s',[0,4,.1,0],[0,2,3,4],observer,(v,s)=>s<3?'所有速度都在同一参考系内比较':result('动能变化',viewFrom(v).w,'J'),
    {drag:([x,y],_,s)=>s===1?(x-267)/75:(y>202?4:2)-(x-249)/93,atBuild:{2:3,3:3}}),
  swingTest(false),swingTest(true),
  scene('拉开两车','内力怎样改变总动能？','质量相等，从静止开始互推。两车所受的内部推力各为两牛，作用点向外移动。',
    '各车路程','m',[0,1,.01,0],[0,.5,1],push,(x,s)=>s<3?'分别看两个作用点':result('总动能增加',4*x,'J'),{drag:([x])=>(Math.abs(x-360)-98)/110}),
  track(true),
]
