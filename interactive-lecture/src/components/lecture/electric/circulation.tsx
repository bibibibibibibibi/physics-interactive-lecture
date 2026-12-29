import { blue, teal, red, ink, muted, ice, rule, PI, cos, sin, deg, hypot, dot, ring, line, guide, label, path, repeat, trace, type Point } from '../teaching/figures/kit'
import { type Instrument, scene, horizontal, fmt, result } from '../kinematics/instruments'
import { paper, gauges, keys, ticks } from '../dynamics/apparatus'
import { ion, sign, ruler, span, axis } from './electrodes'

export const radialWork=(a:number,b:number,coefficient=1)=>coefficient*(1/a-1/b)
export function route(t:number,bend=true):Point {
  return [1+t,bend ? .82*sin(PI*t):0]
}
const routePoint=(t:number,bend=true):Point=>{
  const [x,y]=route(t,bend)
  return [68+255*x,310-255*y]
}
function travel(back:boolean) {
  const max=back?2:1
  return scene('沿路径推进','怎样比较两条路线的功？','曲线和直线连接同样的两个端点。图上进度按水平位置计。','进度','',[0,max,.01,0],back?[0,.5,1,2]:[0,.5,1],u=>{
    const v=Math.min(1,u),t=back?2-Math.max(1,u):u
    const a=radialWork(1,hypot(...route(v)),back?-1:1)
    const b=back?radialWork(2,1+t,-1):radialWork(1,1+t)
    return <>{keys(['曲线',teal],[back?'回程':'直线',blue])}
      {ion(68,310,1)}{path(trace(x=>routePoint(x)),rule,3)}{line(...routePoint(0),...routePoint(1),rule,3)}
      {path(trace(x=>routePoint(x),0,v),teal,5)}{line(...routePoint(back?1:0),...routePoint(t,false),blue,5)}
      {guide(68,310,...routePoint(v),ink)}
      {label(323,360,'A · 1 m',ink,23)}{label(578,360,'B · 2 m',ink,23)}
      {dot(...routePoint(v),11,teal)}{(!back||u>=1)&&dot(...routePoint(t,false),9,blue)}
      {gauges(['曲线段',fmt(a,3)+' J',teal],[back?'直线回程':'直线段',fmt(b,3)+' J'],back?['累计功',fmt(a+b,3)+' J',ink]:['曲线上半径',fmt(hypot(...route(v)))+' m',ink])}
    </>
  },u=>back?(u<=1?'曲线去程':'直线回程'):result('进度',u*100,'%'),
  {drag:([x,y])=>back&&y>278?2-(x-323)/255:(x-323)/255})
}
const chart=paper(3,1,-1,.5,[103,109,489,218])
const pair=paper(4,1,-1,1,[97,102,508,220])
export const circulation:Instrument[]=[
  travel(false),
  scene('转动微小位移','投影何时变为负值？','径向向外为正，绿色箭头为局部位移。','夹角','°',[0,180,1,45],[0,45,90,120],v=>{
    const c=cos(v*deg),h=151*sin(v*deg)
    return <>{keys(['力',red],['位移',teal],['径向投影',blue])}
      {axis(266)}{ion(73,266,1)}{span(331,266,258,0,red)}{span(331,266,151*c,h)}
      {guide(331+151*c,266-h,331+151*c,329)}{span(331,329,151*c,0,blue)}{dot(331,266,5,ink)}
      {gauges(['径向投影 / 步长',sign(c,3)],['功的符号',v===90?'零':v<90?'正':'负',ink])}</>
  },v=>result('cos θ',cos(v*deg),'' ,3),{drag:([x,y])=>Math.atan2(Math.max(0,266-y),x-331)/deg}),
  scene('改变终点','路上折返会增加功吗？','从一米处出发。每次比较同样的两个端点。','末距','m',[.5,3,.05,1],[.5,1,2,3],(r,s)=><>
    {keys(['起点 A',ink],['终点 B',teal])}{ion(78,235,1)}{line(78,235,648,235,rule)}
    {s===3&&<>{span(268,127,380,0,ink)}{span(648,175,(r-3)*190,0,teal)}</>}
    {ring(268,235,13,ink)}{dot(78+190*r,235,9,teal)}{ticks(78,308,570,6,'m',0,.5)}
    {gauges(['初距','1 m',ink],['末距',fmt(r)+' m'],['总功',sign(radialWork(1,r),3)+' J',teal])}
  </>,r=>result('W',radialWork(1,r),'J',3),{drag:horizontal(78,570,0,3)}),
  scene('沿圆周移动终点','两条路上局部功也相等吗？','取 R 为 1 m，kQq₀ 为 1 J·m。弦不经过电荷。','圆心角','°',[15,150,1,90],[30,60,90,135],(a,s)=>{
    const pt=(v:number):Point=>[340+140*cos(v*deg),231-140*sin(v*deg)]
    const b=a/2,d=cos(b*deg),w=radialWork(1,d)
    return <>{keys(['力',red],['沿弧位移',teal],['弦',blue])}
      {ring(340,231,140,rule)}{ion(340,231,1)}
      {path(trace(pt,0,a),teal,5)}{guide(340,231,...pt(a))}
      {s===2&&<>{span(...pt(b),34*cos(b*deg),34*sin(b*deg),red)}{span(...pt(b),-52*sin(b*deg),52*cos(b*deg))}</>}
      {s>=3&&<>{line(...pt(0),...pt(a),blue)}{dot(340+140*d*cos(b*deg),231-140*d*sin(b*deg),7,blue)}</>}
      {dot(...pt(0),7,ink)}{dot(...pt(a),7,ink)}
      {gauges(['沿弧全程','0 J',teal],['弦前半段',s>2?sign(w)+' J':'待求'],['弦后半段',s>2?sign(-w)+' J':'待求'])}</>
  },a=>result('最小半径',cos(a*deg/2),'m'),{drag:([x,y])=>Math.atan2(Math.max(0,231-y),x-340)/deg}),
  scene('移动终点','每个场源贡献多少功？','取两项系数大小都为 1 J·m，起点在左源右方一米。','位置 x','m',[1,3,.05,1],[1,1.5,2,3],v=>{
    const a=radialWork(1,v),b=radialWork(3,4-v,-1)
    return <>{keys(['左侧贡献',red],['右侧贡献',blue])}
      {ion(94,214,1)}{ion(626,214,-1)}{line(121,214,598,214,rule)}{dot(94+133*v,214,11,teal)}
      {ruler(94,145,94+133*v,fmt(v)+' m',red)}{ruler(94+133*v,145,626,fmt(4-v)+' m',blue)}
      {ticks(94,303,532,4,'m')}{guide(227,191,227,303)}
      {gauges(['左侧',sign(a,3)+' J',red],['右侧',sign(b,3)+' J'],['合计',sign(a+b,3)+' J',teal])}</>
  },v=>result('W',radialWork(1,v)-radialWork(3,4-v),'J'),{drag:horizontal(94,532,0,4)}),
  travel(true),
  scene('放大球面','沿圆周和穿过球面有何不同？','场强、面积与通量均取相对初值。','半径 / 初值','',[1,2,.05,1],[1,1.5,2],(v,s)=>{
    const r=56*v
    return <>{keys(['外法向场',red],['切向',teal])}
      {ring(348,223,r,blue,s>1?ice:'none')}
      {s>1&&<ellipse cx={348} cy={223} rx={r} ry={r*.31} fill="none" stroke={muted} strokeWidth={2} strokeDasharray="6 6"/>}
      {ion(348,223,1)}
      {repeat(12,i=>{const a=i*PI/6;return span(348+r*cos(a),223-r*sin(a),78*cos(a)/v**2,78*sin(a)/v**2,red)})}
      {span(348+r,223,0,69)}
      {gauges(['场强',fmt(1/v**2,3),red],['面积',fmt(v*v)],['通量',s<3?'先比较':'1',teal])}</>
  },v=>result('相对场强',1/v**2),{drag:([x,y])=>hypot(x-348,y-223)/56}),
  scene('改变第二段功','势能增量和总功怎样比较？','第一段功为正四微焦，右侧为正。','第二段功','μJ',[-8,4,.1,-7],[-7,-4,0,3],(v,s)=>{
    const w=4+v
    return <>{keys(['功',blue],['势能变化',teal])}
      {guide(350,80,350,356)}{[4,v,w,-w].map((q,i)=><g key={i}>
        {label(79,114+67*i,['第一段','第二段','总功','势能差'][i],ink,21)}
        {(i<3||s===3)&&span(350,107+67*i,q*28,0,i===3?teal:blue)}
      </g>)}{gauges(['总功',sign(w)+' μJ'],['势能差',s===3?sign(-w)+' μJ':'先判断',teal])}</>
  },v=>result('总功',4+v,'μJ'),{drag:horizontal(126,336,-8,4)}),
  scene('增加间距','异号电荷分开后势能如何变化？','设相互作用系数的绝对值为 1 J·m。','间距','m',[1,4,.1,1],[1,2,3,4],(v,s)=>{
    const c=s===3?-1:1
    return <>{keys(['同号',red],['异号',blue])}{pair.grid([1,2,3,4],[-1,0,1],'m','势能 / J')}
      {pair.graph(x=>1/x,red)}{s===3&&pair.graph(x=>-1/x,blue)}{pair.cursor(v,[c/v,teal])}
      {gauges(['相互作用',c===1?'排斥':'吸引',ink],['势能',sign(c/v)+' J',teal])}</>
  },(v,s)=>result('势能',(s===3?-1:1)/v,'J'),{drag:pair.drag}),
  scene('拖动末距','两条曲线有什么对称性？','从一米处出发。势能变化取末态减初态。','末距','m',[.5,3,.05,1],[.5,1,2,3],v=>{
    const w=radialWork(1,v)
    return <>{keys(['静电力功',blue],['势能变化',teal])}{chart.grid([.5,1,1.5,2,2.5,3],[-1,-.5,0,.5,1],'m','能量 / J')}
      {chart.graph(x=>radialWork(1,x))}{chart.graph(x=>-radialWork(1,x),teal)}{chart.cursor(v,[w,blue],[-w,teal])}
      {gauges(['静电力功',sign(w)+' J'],['势能增量',sign(-w)+' J',teal])}</>
  },v=>result('W',radialWork(1,v),'J'),{drag:chart.drag}),
]
