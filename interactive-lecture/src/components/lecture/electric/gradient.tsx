import { blue, teal, red, ink, muted, ice, rule, PI, cos, sin, deg, hypot, arrow, dot, ring, line, guide, label, path, poly, repeat, trace, type Point } from '../teaching/figures/kit'
import { type Instrument, scene, horizontal, fmt, result } from '../kinematics/instruments'
import { paper, gauges, keys, tabs, select } from '../dynamics/apparatus'
import { ion, sign, ruler, span, axis, projection } from './electrodes'
import { ringField } from './field'

const cut=paper(1,3,-3,-1,[102,105,502,221])
const parabola=paper(2.4,13,-18,-2.4,[112,101,482,226])
const compare=paper(1.5,6,-6,-1.5,[110,106,491,218])
const profile=paper(2,1.24,0,-2,[111,106,492,220])
export const localField=(x:number):Point=>[-4*x,-3]
const onCircle=(v:number,r=97):Point=>[355+r*cos(v*deg),227-r*sin(v*deg)]
const rotate={drag:([x,y]:Point,last:number)=>{
  const a=Math.atan2(227-y,x-355)/deg
  return a<0||(!a&&last>180)?360+a:a
}}
function contours(x:number,s:number) {
  // Equal axis scales preserve angles. Draw only the portion in view.
  const pt=(u:number,v:number):Point=>[355+99*u,211-99*v]
  const [cx,cy]=pt(x,0)
  const [a,b]=localField(x),v=2*x*x
  const arc=(V:number,c:string,w:number)=>{
    const high=Math.min(2.92,Math.sqrt((V+4.95)/2)),low=Math.sqrt(Math.max(0,(V-3.84)/2))
    const f=(x:number):Point=>pt(x,(V-2*x*x)/3)
    return <>{path(trace(f,-high,-low),c,w)}{path(trace(f,low,high),c,w)}</>
  }
  return <>{keys(['等势线',blue],['场方向',teal],['分量',red])}
    {repeat(10,i=>arc((i-2)*1.5,rule,2))}{arc(v,blue,4)}
    {axis(211)}{arrow(355,375,355,66,muted,2,13)}{label(378,83,'y',muted,21)}
    {s>=2&&<>{span(cx,cy,a*22,0,red)}{span(cx,cy,0,b*22,red)}{projection([cx,cy],a*22,b*22)}</>}
    {s>=3&&span(cx,cy,a*22,b*22)}{dot(cx,cy,7,ink)}
    {gauges(['水平坐标',sign(x)+' m',ink],['所在等势线',fmt(v)+' V'],['场强',s>=3?fmt(hypot(a,b))+' V/m':'待求',teal])}</>
}
export const gradient:Instrument[]=[
  scene('沿坐标轴移动','水平切线意味着什么？','先沿水平轴，再沿竖直轴取电势截线。','沿轴位置','m',[-1,1,.05,0],[-1,0,1],(v,s)=>{
    const f=(u:number)=>s===1?2*u*u:3*u,g=s===1?4*v:3
    return <>{keys([s===1?'沿 x 方向':'沿 y 方向',blue],['切线',teal])}
      {cut.grid([-1,-.5,0,.5,1],[-3,0,3],'m','电势 / V')}{cut.graph(f)}
      {cut.graph(u=>f(v)+g*(u-v),teal,Math.max(-1,v-.43),Math.min(1,v+.43))}
      {cut.cursor(v,[f(v),ink])}
      {gauges(['电势',fmt(f(v))+' V'],['斜率',sign(g)+' V/m',teal])}</>
  },(v,s)=>result('斜率',s===1?4*v:3,'V/m'),{drag:cut.drag}),
  scene('绕场源转动','保持半径，哪些量会改变？','三个同心球的截面。中圈取 r = 1 m，kQ = 6 V·m。','方位','°',[0,360,1,0],[0,90,180,270],v=><>
    {keys(['等势截线',blue],['电场方向',teal])}
    {[49,97,143].map((r,i)=><g key={r}>{ring(355,227,r,i===1?blue:rule)}
      {guide(355-r,227,205-i*31,127+i*90)}
      {label(98,133+i*90,fmt(582/r,1)+' V',muted,22)}</g>)}
    {ion(355,227,1)}{span(...onCircle(v),54*cos(v*deg),54*sin(v*deg))}{dot(...onCircle(v),7,ink)}
    {gauges(['电势','6 V'],['场强大小','6 V/m',teal])}
  </>,v=>result('场向方位角',v,'°'),rotate),
  scene('旋转切向位移','一根切向够不够？','斜投影视图。图中的椭圆表示切平面内的圆。','切向方位','°',[0,360,1,0],[0,90,180,270],(v,s)=><>
    {keys(['局部切平面',blue],['切向微移',red],['法向场',teal])}
    {poly([[79,340],[466,340],[641,178],[254,178]],ice,rule)}
    <ellipse cx={360} cy={259} rx={168} ry={65} stroke={blue} fill="none" strokeWidth={3}/>
    {s===3&&span(360,259,0,165)}
    {span(360,259,168*cos(v*deg),65*sin(v*deg),red)}
    {s>=2&&span(360,259,-168*sin(v*deg),65*cos(v*deg),ink)}
    {dot(360,259,7,ink)}
    {gauges(['沿切向的电势变化','0 V',red],['电场切向分量','0 V/m',teal])}
  </>,v=>result('方位',v,'°'),{drag:([x,y],last)=>rotate.drag([355+x-360,227+(y-259)*168/65],last)}),
  scene('改变行程进度','走到一半时累计功是多少？','端点在同一个圆上。功以 qVₐ 为单位，取无穷远零势。','行程比例','',[0,1,.01,0],[0,.25,.5,1],(t,s)=>{
    const x=225+237*t,y=104+237*t,r=hypot(1-t,t)
    return <>{keys(['等势圆弧',blue],['弦',teal])}
      {ion(225,341,1)}{path(trace(u=>[225+237*sin(PI*u/2),341-237*cos(PI*u/2)]),blue,4)}
      {line(225,104,462,341,teal)}{guide(225,341,s===3?x:225+237*sin(PI*t/2),s===3?y:341-237*cos(PI*t/2))}
      {dot(225+237*sin(PI*t/2),341-237*cos(PI*t/2),9,blue)}{s===3&&dot(x,y,10,teal)}
      {label(193,111,'A')}{label(491,347,'B')}
      {gauges(['沿圆弧累计功','0'],['沿弦累计功',s===3?sign(1-1/r,3):'先预测',teal])}</>
  },v=>result('进度',v*100,'%'),{drag:horizontal(225,237,0,1)}),
  scene('调整等势面间距','两伏的差值分布在多远？','向右每跨一面升高两伏，长度比例尺保持相同。','间距','cm',[1,3,.05,2],[1,1.5,2,3],(d,s)=><>
    {keys(['等势面',blue],['正法向',ink],['电场',teal])}
    {repeat(5,i=>{const x=353+44*d*(i-2);return <>{line(x,133,x,312,blue,2)}{label(x,114,2*i+' V',blue,20)}</>})}
    {span(353,171,132,0,ink)}{s>=2&&span(353,257,-232/d,0,teal)}
    {ruler(353,358,353+44*d,fmt(d)+' cm')}
    {gauges(['相邻电势差','2 V'],['场强',s===4?fmt(200/d)+' V/m':'先估算',teal])}
  </>,d=>result('间距',d,'cm'),{drag:horizontal(353,132,0,3)}),
  scene('逐轴测量','方向导数为什么带负号？','局部匀强场。每次只沿一个坐标的正向微移。','坐标方向','',[1,3,1,1],[1,2,3],v=>{
    const field=[2,-3,1],a=field[v-1]
    return <>{tabs(v,['沿 x','沿 y','沿 z'])}
      {guide(352,92,352,356)}
      {field.map((u,i)=><g key={i} opacity={v===i+1?1:.42}>{label(86,138+90*i,'xyz'[i])}
        {span(352,113+90*i,-65*u,0,blue)}{span(352,143+90*i,65*u,0,teal)}</g>)}
      {gauges(['电势变化率',sign(-a)+' V/m'],['场强分量',sign(a)+' V/m',teal])}</>
  },v=>'沿 '+ 'xyz'[v-1]+' 方向',select(['x','y','z'])),
  scene('平移电势曲线','参考值会改变斜率吗？','固定在 x = −2 m，改变零点只改变常数项。','原点电势','V',[0,12,.1,12],[0,4,8,12],(c,s)=><>
    {keys(['电势',blue],['固定位置的切线',teal])}
    {parabola.grid([-2,-1,0,1,2],[-16,-8,0,8,12],'m','电势 / V')}{parabola.graph(x=>c-3*x*x)}
    {parabola.graph(x=>c-12+12*(x+2),teal,-2.4,-1)}
    {parabola.cursor(-2,[c-12,ink])}
    {gauges(['该点电势',fmt(c-12)+' V'],['水平电场',s>=3?'−12 V/m':'看斜率',teal])}
  </>,v=>result('V(0)',v,'V'),{drag:([,y])=>(parabola.y(0)-y)/(parabola.y(0)-parabola.y(1))}),
  scene('沿水平轴移动','合场是否始终垂直于等势线？','长度单位为米，取 y = 0。横纵轴等比例。','x','m',[-1.4,1.4,.05,1],[-1,0,1],contours,
    v=>result('x',v,'m'),{drag:horizontal(256,198,-1,1)}),
  scene('沿圆环轴线移动','如何从电势曲线得到场强？','以 R、kQ/R、kQ/R² 分别作为长度、电势、场强单位。','x / R','',[-2,2,.01,1],[-.71,0,.71,2],x=>{
    const v=(a:number)=>1/hypot(1,a),e=ringField(x)
    return <>{keys(['圆环电势',blue],['切线',teal])}
      {profile.grid([-2,-1,0,1,2],[0,.5,1],'x/R','相对电势')}{profile.graph(v)}
      {profile.graph(u=>v(x)-e*(u-x),teal,Math.max(-2,x-.54),Math.min(2,x+.54))}{profile.cursor(x,[v(x),blue])}
      {gauges(['电势斜率',sign(-e,3),teal],['轴向场',sign(e,3)])}</>
  },x=>result('相对场',ringField(x),'',3),{drag:profile.drag}),
  scene('移动读数线','两条分量曲线是否同时过零？','竖直分量不随位置改变。横坐标以米计。','x','m',[-1.5,1.5,.05,0],[-1,0,1],(x,s)=><>
    {keys(['水平分量',blue],['竖直分量',teal])}
    {compare.grid([-1,0,1],[-6,-3,0,3,6],'m','场分量 / (V/m)')}
    {compare.graph(v=>-4*v)}{compare.graph(()=>-3,teal)}{compare.cursor(x,[-4*x,blue],[-3,teal])}
    {gauges(['水平分量',sign(-4*x)+' V/m'],['场强',s>=3?fmt(hypot(4*x,3))+' V/m':'先判断',teal])}
  </>,v=>result('位置',v,'m'),{drag:compare.drag}),
]
