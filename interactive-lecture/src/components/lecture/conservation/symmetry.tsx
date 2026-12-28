
import {
  type Point, blue, teal, red, ink, muted, ice, mint, rule, PI, deg, sin, cos, clamp,
  label, rect, line, path, arrow, dot, ring, guide, arc, repeat, curve, poly,
} from '../teaching/figures/kit'
import { type Instrument, scene, horizontal, fmt, result, polar } from '../kinematics/instruments'
import { paper, keys, gauges, bob, select, tabs, trolley } from '../dynamics/apparatus'

export function turning(a:number){
  const t=a*deg,x=cos(t),y=sin(t)
  return {x,y,U1:x*x+y*y,U2:x*x+2*y*y,T1:0,T2:-2*x*y}
}
export function springShift(dx:number) {
  const a=.2-dx,b=.2+(-dx)
  // U1 and U2 are measured relative to the common initial energy.
  return {a,b,U1:50*(a*a-.04),U2:50*(b*b-.04)}
}
export function held(k:number) {
  return {force:.1*k,energy:.005*k,added:.005*(k-100)}
}
export function lift(delta:number) {
  return {input:90,out:10*(9+delta),added:10*delta}
}
const joules=(x:number)=>fmt(x)+' J'
const torque=(x:number)=>fmt(x)+' N·m'
const m=(x:number)=>fmt(x)+' m'
const newtons=(x:number)=>fmt(x)+' N'
const equal=(a:number,k:number)=>Math.abs(sin(a*PI/k))<.00001
function around(x:number,y:number,r:number,a:number,c:string){
  const t=a*deg
  return <>
    {line(x-r-25,y,x+r+25,y,muted,2)}
    {line(x,y-r-19,x,y+r+20,muted,2)}
    {ring(x,y,r,rule,'none',3)}
    {arc(x,y,35,0,t,red,3)}
    {line(x,y,x+r*cos(t),y-r*sin(t),c,4)}
    {dot(x,y,6,ink)}
    {bob(x+r*cos(t),y-r*sin(t),10,c)}
  </>
}
function fields(a:number){
  const {x,y,U1,U2}=turning(a)
  return <>
    {keys(['第一势场',blue],['第二势场',teal],['相同半径',muted])}
    {around(185,211,112,a,blue)}
    {around(530,211,112,a,teal)}
    {label(185,374,'U₁ = x² + y²',blue,24)}
    {label(530,374,'U₂ = x² + 2y²',teal,24)}
    {gauges(['第一场势能',joules(U1),blue],['试探点坐标',fmt(x)+',  '+fmt(y),ink],['第二场势能',joules(U2),teal])}
  </>
}
const operations=['平移','旋转','镜像']
function compare(n:number){
  const v:Point[]=[[-196,-58],[-60,1],[-156,90]]
  const w=v.map(([x,y]):Point=>n===1?[x+268,y]:n===2?[-x,-y]:[-x,y])
  const draw=(p:Point[],c:string,fill:string)=> <>
    {poly(p,fill,c,3)}
    {p.map(([x,y],i)=><g key={i}>
      {dot(x,y,15,c,'white',2)}{label(x,y+7,String(i+1),'white',20,'middle',false)}
    </g>)}
  </>
  return <>
    {tabs(n,operations)}
    <g transform="translate(360,225)">
      {line(-300,0,300,0,rule,2)}{line(0,-129,0,137,n===3?red:muted,3)}
      {dot(0,0,6,ink)}
      {v.map(([x,y],i)=><g key={i}>{guide(x,y,...w[i])}</g>)}
      {draw(v,blue,ice)}{draw(w,teal,mint)}
    </g>
    {gauges(['边长','相同',blue],['绕行方向',n===3?'反向':'相同',teal],['距原点',n===1?'一般改变':'不变',ink])}
  </>
}
function petals(a:number,s:number){
  const contour=(t:number):Point=>{
    const r=99+29*cos(6*t)
    return [188+r*cos(t),222-r*sin(t)]
  }
  return <>
    {keys(['原轮廓',ink],['旋转后',teal],['参考半径',muted])}
    {curve(contour,0,2*PI,ink,3.6,500)}
    <g transform={`rotate(${-a} 188 222)`}>{curve(contour,0,2*PI,teal,4,500)}</g>
    {s>=3&&<>{ring(526,222,111,ink,'none',5)}
      {ring(526,222,111,teal,'none',3)}
      {guide(526,222,637,222)}
      {line(526,222,526+111*cos(a*deg),222-111*sin(a*deg),muted,3)}
      {arc(526,222,39,0,a*deg,muted,3)}{dot(526,222,5,muted)}</>}
    {s<3&&<>{label(524,207,'花瓣与间隙',ink,26)}{label(524,256,'能否重合？',muted,24)}</>}
    {gauges(['转角',fmt(a)+'°',ink],['六瓣花',equal(a,60)?'重合':'错开',teal],['无标记圆周',s>=3?'重合':'？',blue])}
  </>
}
const tests=['空间平移','时间平移','空间旋转']
function invariant(n:number){
  return <>
    {tabs(n,tests)}
    {n===1?<>
      {line(63,289,657,289,ink,4)}{trolley(162,288)}{trolley(518,288,teal)}
      {arrow(162,185,518,185,muted,5)}
      {label(340,149,'同时平移整个系统',ink,25)}
      {label(162,343,'初位置',blue,22)}{label(518,343,'平移后',teal,22)}
    </>:n===2?<>
      {arrow(65,334,651,334,muted,3)}
      {curve(u=>[103+355*u,206-72*cos(u*2*PI)],0,1,blue,4)}
      {curve(u=>[255+355*u,206-72*cos(u*2*PI)],0,1,teal,4)}
      {guide(103,134,103,335)}{guide(255,134,255,335)}
      {arrow(103,103,255,103,ink,3)}{label(103,372,'开始',blue,22)}{label(255,372,'推迟后',teal,22)}
      {label(601,372,'时刻',muted,22)}
    </>:<>
      {around(360,220,113,65,teal)}
      {guide(360,220,473,220,blue)}
      {label(555,166,'绕 z 轴',ink,24)}{label(555,264,'改变方位',teal,23)}
    </>}
    {gauges(['连续参数',['水平位移','起始时刻','转角'][n-1],ink],['相应守恒量',['水平动量','能量','轴向角动量'][n-1],blue])}
  </>
}
function oneAxis(a:number,s:number){
  const x=171,y=269
  return <>
    {keys(['水平移动',blue],['竖直移动',teal],['等势线',muted])}
    {repeat(4,i=><>{line(91,y+79-79*i,618,y+79-79*i,rule,3)}
      {label(653,y+86-79*i,fmt(i*i)+' J',muted,22)}</>)}
    {line(x,86,x,358,muted,2)}
    {arrow(x,y,x+79*a,y,blue,5)}{bob(x+79*a,y,11,blue)}
    {s>=2&&<>{arrow(x,y,x,y-79*a,teal,5)}{bob(x,y-79*a,11,teal)}</>}
    {dot(x,y,5,ink)}
    {label(458,180,'k = 2 N/m',ink,24)}
    {label(459,256,'起点 (0, 1)',muted,23)}
    {gauges(['初始势能','1 J',ink],['向右移动后','1 J',blue],['向上移动后',s>=2?joules((1+a)**2):'？',teal])}
  </>
}
function coupled(a:number,b:number,y:number){
  return <>
    {line(48,y,676,y,ink,3)}
    {curve(u=>[a+42+(b-a-84)*u,y-31+13*sin(u*24*PI)],0,1,muted,3,280)}
    {trolley(a,y)}{trolley(b,y,teal)}
  </>
}
function stretch(v:number,s:number){
  const {a,b,U1,U2}=springShift(v),k=620
  return <>
    {keys(['甲车',blue],['乙车',teal],['位置变化',red])}
    {guide(214,80,214,365)}{guide(501,80,501,365)}
    {coupled(214+v*k,501,191)}
    {arrow(214,109,214+v*k,109,red,5)}
    {label(608,145,'乙固定',teal,22)}
    {s>1&&<>
      {coupled(214,501-v*k,338)}
      {arrow(501,257,501-v*k,257,red,5)}
      {label(110,288,'甲固定',blue,22)}
    </>}
    {gauges(['上方伸长',m(a),blue],['下方伸长',s>1?m(b):'？',teal],['两次势能变化',s>2&&Math.abs(U1-U2)<1e-9?joules(U1):'？',ink])}
  </>
}
function projections(a:number,s:number){
  const t=a*deg,c=cos(t),u=sin(t)
  return <>
    {keys(['甲受力',blue],['乙受力',teal],['试探方向',red])}
    {[1,-1].map((k,i)=>{
      const x=193+332*i,y=215,w=x+103*c*c*k,h=y-103*c*u*k
      return <g key={i}>
        {line(x-c*114,y+u*114,x+c*114,y-u*114,rule,3)}
        {guide(x+103*k,y,w,h)}
        {arrow(x,y,x+121*c,y-121*u,red,3.5)}
        {arrow(x,y,x+103*k,y,i?teal:blue,6)}
        {dot(x,y,5,ink)}{dot(w,h,6,i?teal:blue)}
        {label(x,370,i?'乙':'甲',i?teal:blue,24)}
      </g>
    })}
    {gauges(['甲的投影',newtons(10*c),blue],['乙的投影',newtons(-10*c),teal],['投影之和',s>=3?'0 N':'？',ink])}
  </>
}
function many(a:number,s:number){
  const v:Point[]=[[153,265],[233,172],[357,246],[427,145]]
  const dx=72*a
  return <>
    {keys(['起始位置',muted],['整体平移',blue],['重力',red])}
    {repeat(4,i=>{
      const [x,y]=v[i],[u,w]=v[(i+1)%4]
      return <>
        {guide(x,y,u,w)}{guide(x,y,x+dx,y)}
        {ring(x,y,10,muted,'none',2)}
        {line(x+dx,y,u+dx,w,blue,3)}
        {s>2&&arrow(x+dx,y,x+dx,y+62,red,4)}
        {bob(x+dx,y,10,blue)}
      </>
    })}
    {arrow(169,94,169+dx,94,blue,4)}
    {label(354,372,'各粒子同时沿 x 方向移动',muted,23)}
    {gauges(['相对位置','不变',ink],['内势能变化','0 J',blue],['重力势能变化',s>2?'0 J':'未加场',red])}
  </>
}


function adjust(k:number,s:number){
  const {force,energy,added}=held(k)
  return <>
    {keys(['弹力',teal],['固定形变',blue],['调节输入',red])}
    {coupled(172,545,248)}
    {arrow(172,146,172+5*force,146,teal,6)}
    {arrow(545,146,545-5*force,146,teal,6)}
    {label(357,109,'两端保持不动',ink,23)}
    {guide(172,251,172,316)}
    {guide(545,251,545,316)}
    {line(172,309,545,309,blue,2.5)}
    {label(357,301,'伸长量  0.10 m',blue,23)}
    {rect(146,351,426,22,rule,'none',7)}
    {rect(146,351,213,22,teal,'none',7)}
    {rect(359,351,426*added,22,red,'none',4)}
    {gauges(['两端弹力大小',newtons(force),teal],['弹性势能',joules(energy),ink],['输入能量',s<3?'？':joules(added),red])}
  </>
}
function storage(v:number,s:number){
  const {input,out,added}=lift(v)
  return <>
    {keys(['抽水',blue],['放水',teal],['外部调节',red])}
    {rect(70,262,159,85,ice,muted,7)}
    {rect(475,106,159,85,mint,muted,7)}
    {label(150,315,'低处',blue,25)}{label(555,158,'高处',teal,25)}
    {path('M152 257V147H428',blue,6)}{arrow(427,147,469,147,blue,6)}
    {path('M556 196V304H272',teal,6)}{arrow(273,304,234,304,teal,6)}
    {label(290,124,'弱场提升',blue,24)}
    {label(403,343,'放水回收',teal,24)}
    {label(350,216,'高度差 10 m',ink,25)}
    {label(350,263,'Δg = '+fmt(v)+' m/s²',red,23)}
    {gauges(['消耗',joules(input),blue],['回收',s<2?'？':joules(out),teal],['净输出',s<2?'？':joules(added),red])}
  </>
}
const polarPlot=paper(360,2.1,.85,0,[85,108,526,217])
function slope(a:number,s:number,end:boolean){
  const d=polarPlot,{x,y,U2,T2}=turning(a)
  const X=200+111*x,Y=221-111*y
  const lo=clamp(a-18,0,360),hi=clamp(a+18,0,360)
  return <>
    {end?keys(['U₁',blue],['U₂',teal],['U₂ 的切线',red]):keys(['第二势场',teal],['切向力',red],['径向力',blue])}
    {end?<>
      {d.grid([0,90,180,270,360],[1,1.25,1.5,1.75,2],'θ / °','势能  /  J')}
      {d.graph(()=>1,blue)}
      {d.graph(t=>turning(t).U2,teal)}
      {s>=2&&d.graph(t=>U2-T2*(t-a)*deg,red,lo,hi)}
      {d.cursor(a,[U2,teal],[1,blue])}
    </>:<>
      {around(200,221,111,a,teal)}
      {arrow(X,Y,X-y*T2*22,Y-x*T2*22,red,5)}
      {arrow(X,Y,X-22*U2*2*x,Y+22*U2*2*y,blue,5)}
      {label(509,128,'第二势场 U₂',teal,25)}
      {label(509,188,'半径  1 m',muted,24)}
      {label(509,244,'逆时针为正',ink,24)}
      {label(509,304,'切向力  '+newtons(T2),red,24)}
    </>}
    {gauges(['第二场势能',joules(U2),teal],['第一场力矩',s>=2?'0 N·m':'？',blue],['第二场力矩',s>=2?torque(T2):'？',red])}
  </>
}
const dir=(a:number)=>result('方位角',a,'°',0)
export const symmetry:Instrument[]=[
  scene('转动试探点','哪一个势场不偏爱任何方位？','半径固定为一米。左右两幅图绕原点转过相同角度，比较两个势能函数的取值。','转角','°',[0,360,1,0],[0,45,90,180],fields,
    a=>result('势能差',turning(a).U2-1,'J'),{drag:(p,old)=>polar(p[0]<360?185:530,211)(p,old),atBuild:{2:90,3:180}}),
  scene('选择几何操作','哪些特征保持原样？','蓝色是初始的三角形，绿色是操作之后的图形。比较边长、顶点离原点的距离和顶点的绕行顺序。','操作','',[1,3,1,1],[1,2,3],compare,n=>operations[n-1],select(operations)),
  scene('转动六瓣花','哪个图形只在特殊角度重合？','六瓣图形和圆周绕各自中心旋转，灰色半径只用来指示转角。','转角','°',[0,180,1,0],[0,30,60,120],petals,dir,
    {drag:(p,old)=>polar(p[0]<360?188:526,222)(p,old),atBuild:{1:30,2:60,3:73}}),
  scene('切换对称变换','哪种操作对应哪个守恒量？','限于本节普通动能与位置势能的经典系统。对称性要求变换不改变作用量。','对称性','',[1,3,1,1],[1,2,3],invariant,n=>tests[n-1],select(tests)),
  scene('沿两个方向平移','沿哪个方向移动不改变势能？','给定势能只正比于纵坐标的平方。令劲度系数每米两牛，从横坐标零、纵坐标一米处出发，比较向右和向上移动的结果。','移动距离','m',[0,2,.01,0],[0,.5,1,2],oneAxis,
    a=>result('移动距离',a,'m'),{drag:([x,y])=>Math.max(x-171,269-y)/79,atBuild:{2:2,3:1}}),
  scene('改变甲的位移','移动哪个端点会影响势能变化吗？','从相同初始构型出发。弹簧起初伸长零点二米，劲度系数每米一百牛。两次位移正好相反，读数取精确的有限变化。','甲的位移','m',[-.1,.1,.005,0],[-.1,-.05,0,.1],stretch,
    v=>result('乙的反向位移',-v,'m',3),{drag:([x,y])=>y<220?(x-214)/620:(501-x)/620,atBuild:{1:-.1,2:-.1,3:-.1}}),
  scene('转动试探位移','一个方向的点积为零就够了吗？','示例中的两力在同一水平方向反向作用，大小各为十牛。红箭头表示选取的正方向，圆点标出投影。',
    '试探方向','°',[0,180,1,0],[0,45,90,135],projections,
    a=>result('甲力投影',10*cos(a*deg),'N'),{drag:(p,old)=>polar(p[0]<360?193:525,215)(p,old),atBuild:{2:90,3:135}}),
  scene('平移四个粒子','有重力时哪一方向仍有平移对称？','灰色圆圈表示初始位置。四个点一起沿横轴移动，红箭头表示加入重力后的受力方向。','水平位移','m',[-1.5,1.5,.01,0],[-1.5,0,1,1.5],many,
    v=>result('整体位移',v,'m'),{drag:horizontal(182,216,-1.5,1.5)}),
  scene('增大弹簧劲度系数','只改变弹簧硬度，机械能会改变吗？','两端保持不动，弹簧伸长十厘米。能量条以初始构型为基准，红色部分表示调节装置输入的能量。','劲度系数','N/m',[100,200,1,100],[100,125,150,200],adjust,
    k=>result('弹性势能',held(k).energy,'J',3),{atBuild:{2:200,3:200},drag:horizontal(359,213,100,200)}),
  scene('改变两次操作的场强差','无损蓄能循环多出的能量从何而来？','设想在高处把重力加速度由九调高，在底部恢复原值。一千克水，升高十米。忽略所有设备损耗。','场强增量','m/s²',[0,1,.01,0],[0,.25,.5,1],storage,
    v=>result('放水时的重力加速度',9+v,'m/s²'),{atBuild:{2:1,3:1}}),
  scene('旋转取样半径','力矩的正负和势能斜率有什么关系？','半径为一米，图示第二势场中力的径向与切向分量。角度读数用度，力矩取势能对弧度的导数再变号。',
    '方位角','°',[0,360,1,0],[0,45,90,135],(a,s)=>slope(a,s,false),dir,{drag:polar(200,221),atBuild:{2:90,3:135}}),
  scene('移动势能图的切线','特殊位置的零力矩能否说明角动量守恒？','保持半径为一米。蓝线是第一势场，绿线是第二势场。切线斜率换算到弧度后取负即为力矩。','方位角','°',[0,360,1,0],[0,45,90,180],(a,s)=>slope(a,s,true),
    a=>result('第二势场的力矩',turning(a).T2,'N·m'),{drag:polarPlot.drag,atBuild:{2:45,3:90}}),
]
