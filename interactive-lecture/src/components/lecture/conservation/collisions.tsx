
import {
  blue, teal, red, ink, muted, ice, mint, rule, deg, sin, cos, sqrt, clamp,
  label, rect, line, path, arrow, dot, ring, guide, arc, repeat,
} from '../teaching/figures/kit'
import { type Instrument, scene, fmt, result } from '../kinematics/instruments'
import { paper, keys, gauges, bench, trolley, bob } from '../dynamics/apparatus'

// m1 = 1 kg. q is m2/m1. E.g. without any dissipative mechanism, set e to one.
// No external impulse, spin or stored energy release. All velocities signed.
export function impact(q:number,e:number,u=5,w=1){
  const M=1+q,P=u+q*w,V=P/M,rel=e*(u-w)
  const a=V-q*rel/M,b=V+rel/M
  const K=.5*(a*a+q*b*b),minimum=.5*P*V
  return {P,V,a,b,K,minimum,loss:.5*(u*u+q*w*w)-K,J:u-a}
}
export function exchange(j:number) {
  const a=5-j,b=1+j/3
  return {a,b,fromA:(25-a*a)/2,toB:1.5*(b*b-1)}
}
export function collector(t:number) {
  const mass=2*sqrt(1+t)
  return {mass,x:(mass-2)/.5,v:4/mass}
}
// Target leaves at angle a above the incoming direction. The two final
// velocities are normal and transverse projections of the incoming velocity.
export function splitShot(angle:number) {
  const a=angle*deg,u=sin(a),v=cos(a)
  return {ax:u*u,ay:-u*v,bx:v*v,by:u*v,u,v}
}
const plot=[89,108,514,222]
const time=(v:number)=>fmt(100*v,0)+'%'
const speed=(v:number)=>fmt(v)+' m/s'
function chase(t:number,s:number,e:number){
  const {a,b}=impact(3,e)
  const u=t<=.5?5:a,w=t<=.5?1:b
  const x=271+u*68*(t-.5),y=364+w*68*(t-.5)
  return <>
    {keys(['甲  1 kg',blue],['乙  3 kg',teal],[e?'理想缓冲器':'车钩',ink])}
    {bench(42,273,636)}
    {guide(271,89,271,217)}{guide(364,89,364,217)}
    {trolley(x,273)}{trolley(y,273,teal)}
    {rect(x+42,235,4,17,ink)}{rect(y-46,235,4,17,ink)}
    {arrow(x,123,x+u*31,123,blue,6)}{dot(x,123,5,blue)}
    {arrow(y,182,y+w*31,182,teal,6)}{dot(y,182,5,teal)}
    {label(x,102,speed(u),blue,24)}{label(y,160,speed(w),teal,24)}
    {label(363,372,t<.5?'接近':t===.5?'接触前一瞬':e?'两车分离':'一起前进',ink,25)}
    {gauges(['速度差  乙 − 甲',speed(w-u),ink],['总动量','8 kg·m/s',blue],['总动能',s>=3?fmt((u*u+3*w*w)/2)+' J':'？',teal])}
  </>
}
const replay=(e:number)=>scene(e?'重放弹性正碰':'重放追碰','碰前和碰后谁跑得更快？','同一直线上，向右为正。接触瞬间保留入射速度，再向前拖动即可比较碰后的速度。忽略外冲量。',
  '播放进度','',[0,1,.005,0],[0,.5,.75,1],(t,s)=>chase(t,s,e),
  t=>t<=.5?'相互接近':e?'相互分离':'共同移动',{format:time,atBuild:{2:e ? .5 : 1,3:1}})
const bounds=paper(20,.04,0,0,plot)
function scale(t:number){
  const d=bounds,u=t*.002
  return <>
    {keys(['外冲量上界',blue],['合外力上限  2 N',muted])}
    {d.grid([0,5,10,15,20],[0,.01,.02,.03,.04],'ms','N·s')}
    {d.graph(v=>.002*v)}
    {d.cursor(t,[u,blue])}
    {gauges(['时间',fmt(t)+' ms',muted],['外冲量上界',fmt(u,4)+' N·s',blue],['占 3 N·s 的比例',fmt(100*u/3)+'%',teal])}
  </>
}
function opposed(e:number,s:number){
  const {a,b}=impact(1,e,2,-2),x=337-166*e,y=383+166*e
  return <>
    {keys(['甲球',blue],['乙球',teal],['等质量',muted])}
    {label(80,110,'碰前',ink,23)}{label(80,266,'碰后',ink,23)}
    {line(139,125,597,125,rule,2)}
    {arrow(171,125,283,125,blue,6)}{arrow(549,125,437,125,teal,6)}
    {bob(171,125,21)}{bob(549,125,21,teal)}
    {label(227,94,'2 m/s',blue,22)}{label(493,94,'−2 m/s',teal,22)}
    {guide(360,137,360,355)}
    {line(140,288,595,288,rule,2)}
    {arrow(x,288,x+52*a,288,blue,6)}{arrow(y,288,y+52*b,288,teal,6)}
    {bob(x,288,21)}{bob(y,288,21,teal)}
    {label(x-43,243,speed(a),blue,23)}{label(y+43,243,speed(b),teal,23)}
    {label(360,372,'碰后在同一时刻比较',muted,22)}
    {gauges(['接近速率','4 m/s',blue],['分离速率',speed(b-a),teal],['动能保留比例',s>=3?time(e*e):'？',ink])}
  </>
}
function ship(t:number,s:number){
  const {mass,x,v}=collector(t),p=169+92*x
  return <>
    {keys(['已附着',teal],['静止尘埃',muted],['速度',blue])}
    {rect(169,174,p-169,103,mint,'none',2)}
    {repeat(77,i=>{
      const a=i%11,b=Math.floor(i/11),px=176+48*a+12*sin(i*5)
      return px>p?dot(px,170+18*b+6*cos(i),3.6,muted,'none'):null
    })}
    {guide(169,142,169,344)}
    {arrow(169,340,p,340,teal,5)}
    {label(360,381,'每米收集  0.5 kg',ink,23)}
    <g transform={`translate(${p} 226)`}>
      {path('M-132 -30L-93 -45H-7V45H-93L-132 30Z',ink,3,ice)}
      {rect(-143,-33,13,66,muted,ink,3)}
      {line(-113,0,-16,0,blue,4)}
      {ring(-59,0,20,ink,'#dbe7fd',3)}
      {ring(-59,0,11,blue,'#fbfeff',2)}
      {rect(-13,-53,13,106,teal,ink,3)}
      {repeat(Math.round(x*5),i=>dot(-4-(i%3)*5,-47+12*Math.floor(i/3),3,'#9de0c6','none'))}
    </g>
    {arrow(p-46,113,p-46+v*84,113,blue,6)}
    {gauges(['前进距离',fmt(x)+' m',ink],['总质量',fmt(mass)+' kg',teal],['速度',s<3?'？':speed(v),blue])}
  </>
}
const travel=paper(4,5,0,0,plot)
function collectPlot(t:number,s:number){
  const d=travel,{mass,v}=collector(t)
  return <>
    {keys(['质量比的平方',teal],['质量比',blue],['速度比',red])}
    {d.grid([0,1,2,3,4],[0,1,2,3,4,5],'t / s','比值')}
    {s>=2&&<>{d.graph(u=>1+u,teal)}{dot(d.x(t),d.y(1+t),7,teal)}</>}
    {d.graph(u=>collector(u).mass/2,blue)}{d.cursor(t,[mass/2,blue])}
    {s>=4&&<>{d.graph(u=>collector(u).v/2,red)}{dot(d.x(t),d.y(v/2),7,red)}</>}
    {gauges(['质量比的平方',s<2?'？':fmt(1+t),teal],['总质量',fmt(mass)+' kg',blue],['速度',s<4?'？':speed(v),red])}
  </>
}
const impulse=paper(6,14,0,0,plot)
function kinetic(j:number,s:number){
  const d=impulse,{fromA,toB}=exchange(j)
  return <>
    {keys(['甲动能减小量',blue],['乙动能增加量',teal])}
    {d.grid([0,1,2,3,4,5,6],[0,3,6,9,12],'N·s','动能变化量的大小  /  J')}
    {d.graph(u=>exchange(u).fromA,blue)}
    {d.graph(u=>exchange(u).toB,teal)}
    {line(d.x(j),d.y(fromA),d.x(j),d.y(toB),red,6)}
    {d.cursor(j,[fromA,blue],[toB,teal])}
    {gauges(['甲减少',fmt(fromA)+' J',blue],['乙增加',fmt(toB)+' J',teal],['暂存弹性势能',s>1?fmt(fromA-toB)+' J':'？',red])}
  </>
}


function testMass(q:number,s:number,rest:boolean){
  const {a,b}=impact(q,1,rest?1:5,rest?0:1)
  const x=rest?281:243,k=rest?186:63
  const u=rest?1:5,w=rest?0:1
  const val=(x:number)=>rest?fmt(x)+' u₁':speed(x)
  return <>
    {keys(['碰前速度',muted],['甲末速度',blue],['乙末速度',teal])}
    {guide(x,73,x,367)}
    {[[u,100,muted],[w,152,muted],[a,248,blue],[b,310,teal]].map(([v,y,c],i)=>{
      const xx=x+Number(v)*k,yy=Number(y),color=String(c)
      return <g key={i}>{arrow(x,yy,xx,yy,color,6)}{dot(x,yy,5,color)}
        {label(54,yy+7,i%2?'乙':'甲',color,24)}
        {i<2&&label(645,yy+7,val(Number(v)),color,22,'end')}
      </g>
    })}
    {line(72,201,651,201,rule,2)}
    {label(363,374,'质量比  m₂ / m₁ = '+fmt(q),muted,23)}
    {rest?
      gauges(['甲的末速度',val(a),blue],['乙的末速度',s>=2?val(b):'？',teal],['甲的方向',s>=3?a>1e-6?'向右':a< -1e-6?'向左':'停止':'？',ink]):
      gauges(['甲的末速度',val(a),blue],['乙的末速度',val(b),teal],['分离速率',s>=2?val(b-a):'？',ink])}
  </>
}
function triangle(angle:number,s:number){
  const {ax,ay,u,v}=splitShot(angle),x=132,r=456,y=113
  const a=x+r*ax,b=y-r*ay
  const nonzero=angle>0&&angle<90 && Math.min(u,v)>.00001

  return <>
    {keys(['初速度',ink],['来球末速度',blue],['靶球末速度',teal])}
    {path(`M132 113A228 228 0 0 0 588 113`,rule,2,'none','7 7')}
    {arrow(x,y-12,x+r,y-12,ink,5)}
    {guide(x,y-13,x,y)}{guide(588,y-13,588,y)}
    {arrow(x,y,a,b,blue,6)}{arrow(a,b,588,113,teal,6)}
    {dot(x,y,4,blue)}{dot(588,113,4,teal)}
    {s>=3&&nonzero&&Math.min(u,v)>.05&&<g transform={`translate(${a} ${b}) rotate(${-angle})`}>
      {path('M0 -17H17V0',red,3)}
    </g>}
    {nonzero&&v>.17&&arc(588,113,41,Math.PI,Math.PI+angle*deg,teal)}
    {nonzero&&u>.21&&v>.21&&label(588-82*cos(angle*deg/2),120+82*sin(angle*deg/2),fmt(angle)+'°',teal,20)}
    {label(360,383,'以入射速率为单位',muted,22)}
    {gauges(['来球速率',fmt(u,3),blue],['靶球速率',fmt(v,3),teal],['两末速度夹角',s<3?'？':nonzero?'90°':'无定义',ink])}
  </>
}
const balance=paper(1,15,0,0,plot)
function retained(e:number,s:number) {
  const d=balance,{K,minimum,loss}=impact(3,e)
  return <>
    {keys(['末动能',blue],['共同运动',teal],['动能损失',red])}
    {d.grid([0,.25,.5,.75,1],[0,3,6,9,12,15],'e','能量  /  J')}
    {s<3?<>{line(d.x(0),d.y(14),d.x(1),d.y(14),muted,3)}
      {label(365,218,'初动能 14 J',ink,27)}
      {d.cursor(e)}</>:<>
      {d.graph(x=>impact(3,x).K,blue)}
      {d.graph(()=>minimum,teal,0,1,true)}
      {s===4&&<>{d.graph(x=>impact(3,x).loss,red)}
        {dot(d.x(e),d.y(loss),7,red)}</>}
      {d.cursor(e,[K,blue])}
    </>}
    {gauges(['末动能',s<3?'？':fmt(K)+' J',blue],['整体动能',s<3?'？':'8 J',teal],['动能损失',s<4?'？':fmt(loss)+' J',red])}
  </>
}
export const collisions:Instrument[]=[
  replay(0),
  scene('改变接触时长','外力对系统的影响能忽略吗？','合外力的水平分量大小不超过两牛，横轴以毫秒为单位。蓝线给出最大可能的外冲量大小。','持续时间','ms',[0,20,.1,0],[0,5,10,20],scale,
    t=>result('冲量上界',.002*t,'N·s',4),{drag:bounds.drag,atBuild:{2:10,3:10}}),
  scene('调节恢复系数','碰后的两球分开得有多快？','等质量、等速相向正碰。上方是初态，下方比较各次实验在碰后经过相同时间时的球心位置。',
    '恢复系数','',[0,1,.01,1],[0,.25,.5,1],opposed,e=>result('分离速率',4*e,'m/s'),
    {drag:([x])=>(Math.abs(x-360)-23)/166,atBuild:{2:.5,3:0}}),
  scene('推进飞船','质量增加以后，每秒还会收集同样多的尘埃吗？','尘埃起初静止。一艘质量两千克、初速每秒两米的模型船每前进一米增加半千克。','时间','s',[0,4,.01,0],[0,1,3,4],ship,
    t=>result('已收集',collector(t).mass-2,'kg'),{drag:([x])=>(1+clamp(x-169,0,455)/368)**2-1,atBuild:{2:2,3:3}}),
  scene('沿时间轴比较','速度减半时，质量比的平方是多少？','质量和速度分别除以自己的初值。图中一米路程增加半千克，飞船初质量两千克，初速每秒两米。',
    '时间','s',[0,4,.01,0],[0,1,3,4],collectPlot,t=>result('质量比',collector(t).mass/2),{drag:travel.drag,atBuild:{2:1,3:2,4:3}}),
  replay(1),
  scene('改变车间冲量','哪两个点满足总动能与初始值相同？','理想弹性缓冲器。横轴是乙到此刻获得的冲量。两条曲线的纵坐标之差，是缓冲器暂存的弹性势能。','冲量','N·s',[0,6,.01,0],[0,3,5,6],kinetic,
    j=>result('甲车速度',exchange(j).a,'m/s')+'　'+result('乙车速度',exchange(j).b,'m/s'),{drag:impulse.drag,atBuild:{2:3,3:6}}),
  scene('改变两车质量比','轻到什么程度，后车才会反弹？','甲追乙，向右为正。初速度分别为每秒五米与一米。只改变乙车质量，比较完全弹性正碰的结果。',
    '乙甲质量比','',[.5,5,.01,1],[.5,1,1.67,3],(v,s)=>testMass(v,s,false),()=> '接近速率  4 m/s',{atBuild:{2:1,3:1.67,4:3}}),
  scene('调整靶球质量','来球将继续向前还是反弹？','乙起初静止。箭头按速度大小和方向绘制。取甲的初速为速度单位。','乙甲质量比','',[.1,10,.05,1],[.1,1,3,10],
    (v,s)=>testMass(v,s,true),q=>result('乙甲质量比',q),{atBuild:{2:.1,3:1}}),
  scene('改变靶球出射角','两条出射轨迹为何可能恰成直角？','等质量，靶球初静止，忽略自转。两支末速度首尾相接。零度为正碰，九十度为刚好擦过的极限。','靶球方向','°',[0,90,1,20],[0,30,45,90],triangle,
    a=>a===0?'正碰，来球停下':a===90?'擦过极限，靶球不动':result('靶球方向',a,'°'),
    {drag:([x,y])=>Math.atan2(Math.max(0,y-113),Math.max(0,588-x))/deg,atBuild:{2:30,3:45,4:35}}),
  scene('重新调节车间的恢复系数','任意一次碰撞，末动能有下限吗？','一千克的车以每秒五米追上三千克、速度每秒一米的同向小车，忽略外冲量。','恢复系数','',[0,1,.01,1],[0,.25,.5,1],retained,
    (e,s)=>s<3?'总动量  8 kg·m/s':result('相对运动动能',impact(3,e).K-8,'J'),{drag:balance.drag,atBuild:{2:0,3:1,4:0}}),
]
