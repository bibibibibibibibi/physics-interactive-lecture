import {
  PI, sin, cos, deg, clamp, blue, teal, red, ink, muted, ice, mint, rule,
  rect, line, arrow, label, arc, dot, guide, curve, path, repeat,
} from '../teaching/figures/kit'
import { type Instrument, scene, horizontal, fmt, result } from '../kinematics/instruments'
import { paper, keys, gauges, bench, globe, bob } from '../dynamics/apparatus'

// Input in cm for the student control. Convert before computing forces and energies.
export const elasticU=(cm:number,k=200)=>k/2*(cm/100)**2
export const springF=(cm:number,k=200)=>-k*cm/100
export const elasticWork=(from:number,to:number,k=200)=>elasticU(from,k)-elasticU(to,k)
export const orbitalWork=(r:number,r0=1)=>1/r-1/r0
export const orbitPoint=(p:number)=>({r:1+Math.min(p,1),a:PI*Math.max(p-1,0)})
export const routes=(p:number)=>({short:10*p,long:p<.5?40*p:30-20*p})
export const loopHeight=(p:number)=>p<.5?2*p+.21*sin(2*PI*p):2-2*p+.21*sin(2*PI*p)
export const roughTable=(d:number)=>({x:2-Math.abs(2-d),w:-3*d})
const axis=[101,96,489,230]
const hooke=paper(10,20,-20,-10,axis)
const well=paper(20,4.5,0,-10,axis)
const slope=paper(15,2.4,-.4,-15,axis)
const offset=paper(15,4.5,-2,-15,axis)
const signed=(a:number)=>fmt(a,1)+(a===0?'':' cm')
function coil(x:number,intro:boolean){
  const a=350+17*x,L=a-113
  return <>
    {keys(['弹力',blue],['原长位置',muted],['滑块',teal])}
    {rect(54,89,24,193,ice,ink,4)}
    {repeat(9,i=>line(36,106+i*21,54,92+i*21,rule,3))}
    {bench(57,282,612)}
    {guide(350,77,350,368)}
    {path(`M78 235H88`,muted,5)}
    {curve(t=>[88+(L-13)*t-4*sin(24*PI*t),235+22*sin(24*PI*t)],0,1,muted,4,412)}
    {line(88+L-13,235,a-32,235,muted,5)}
    {rect(a-33,210,66,72,mint,teal,10)}
    {line(a,190,a,284,teal,2)}{dot(a,236,6,teal)}
    {arrow(a,148,a-15*x,148,blue,6)}{dot(a,148,6,blue)}
    {label(350,105,x===0?'恢复原长':x<0?'压缩':'伸长',muted,24)}
    {[-10,0,10].map(cm=><g key={cm}>
      {line(350+cm*17,321,350+cm*17,335,muted,2)}
      {label(350+cm*17,365,signed(cm),muted,23)}
    </g>)}
    {gauges(['形变量',fmt(x/100,3)+' m',ink],['弹力',intro?(x===0?'零':x<0?'向右':'向左'):fmt(springF(x),1)+' N',blue])}
  </>
}
function elastic(intro:boolean){
  return scene('拖动滑块','越过原长后，哪支箭头换向？','劲度系数为每米两百牛，横坐标原点在弹簧处于原长时的滑块中心。','形变量','cm',
    [-10,10,.1,-10],[-10,-5,0,10],v=>coil(v,intro),(v,s)=>intro||s<2?'固定端在左侧':result('弹力',springF(v),'N'),{drag:horizontal(180,340,-10,10)})
}
function radial(a:number,s:number){
  const u=a*deg,x=414+164*cos(u),y=266-164*sin(u)
  return <>
    {keys(['向外径向',muted],['引力',red],['微小位移',blue])}
    {globe(103,267,48)}
    {guide(103,266,647,266,muted)}{bob(414,266,15,ink)}
    {label(103,359,'M',ink,24)}{label(414,318,'m',ink,24)}
    {arrow(414,266,577,266,muted,4)}
    {s>=2&&arrow(414,287,273,287,red,6)}
    {s>=3&&<>{arrow(414,266,x,y,blue,6)}
      {arc(414,266,55,0,u,teal)}{guide(x,y,x,266)}
      {arrow(414,352,x,352,teal,5)}{dot(414,352,5,ink)}</>}
    {gauges(['位移方向',fmt(a,0)+'°',blue],['径向投影比例',fmt(cos(u)),teal],['引力的功',s<3?'？':a===90?'零':a<90?'负功':'正功',red])}
  </>
}
function raised(p:number,s:number){
  const {r,a}=orbitPoint(p),x=355+106*r*cos(a),y=297-106*r*sin(a)
  return <>
    {keys(['径向段',blue],['圆弧段',teal],['引力',red])}
    {arc(355,297,106,0,PI,rule,2)}{arc(355,297,212,0,PI,rule,3)}
    {guide(143,297,567,297)}
    {line(461,297,355+r*106,297,blue,6)}
    {arc(355,297,212,0,a,teal,5)}
    {guide(355,297,x,y)}{globe(355,297,39)}
    {arrow(x-10*cos(a),y+10*sin(a),x-(10+60/(r*r))*cos(a),y+(10+60/(r*r))*sin(a),red,5)}
    {bob(x,y,10,ink)}
    {label(460,356,'R',blue,23)}
    {label(568,356,'2R',teal,23)}
    {gauges(['半径比 r/R',fmt(r),ink],['绕转角',fmt(a/deg,0)+'°',teal],['功 / (GMm/R)',s>=3?fmt(orbitalWork(r),3):'？',blue])}
  </>
}
function forceArea(cm:number,s:number){
  const d=hooke
  return <>
    {keys(['弹力',blue],['正功',teal],['负功',red])}
    {d.grid([-10,-5,0,5,10],[-20,-10,0,10,20],'x / cm','Fₓ / N')}
    {d.area(springF,-10,Math.min(cm,0),mint)}
    {cm>0&&d.area(springF,0,cm,'#ffdfd5')}
    {d.graph(springF,blue)}{d.cursor(cm,[springF(cm),blue])}
    {gauges(['左侧功',fmt(elasticWork(-10,Math.min(cm,0)))+' J',teal],
      ['右侧功',fmt(-elasticU(Math.max(cm,0)))+' J',red],
      ['总功',s>=3?fmt(elasticWork(-10,cm))+' J':'？',ink])}
  </>
}
function comparePaths(t:number,s:number){
  const {short,long}=routes(t)
  const a=(x:number)=>116+24*x
  if(s===1){
    const polar=(u:number,extra:number):[number,number]=>{
      const r=88*(1+u+extra*sin(PI*u))
      return [357+r*cos(PI*u),299-r*sin(PI*u)]
    }
    const d=1+t+.6*sin(PI*t)
    return <>
      {keys(['缓慢外移',blue],['先外移再折回',teal])}
      {globe(357,299,44)}
      {curve(u=>polar(u,0),0,1,rule,2)}{curve(u=>polar(u,.6),0,1,rule,2)}
      {curve(u=>polar(u,0),0,t,blue)}{curve(u=>polar(u,.6),0,t,teal)}
      {bob(...polar(t,0),11,blue)}{bob(...polar(t,.6),10,teal)}
      {label(448,352,'A',ink,25)}{label(181,352,'B',ink,25)}
      {gauges(['蓝线功 / (GMm/R)',fmt(orbitalWork(1+t),3),blue],['绿线功 / (GMm/R)',fmt(orbitalWork(d),3),teal])}
    </>
  }
  return <>
    {keys(['直接到终点',blue],['先超出再退回',teal])}
    {[short,long].map((current,i)=>{
      const y=133+128*i,c=i?teal:blue,back=i===1&&t>=.5
      return <g key={i}>
        {line(a(0),y,a(20),y,rule,3)}
        {line(a(0),y,a(back?20:current),y,c,6)}
        {back&&arrow(a(20),y+22,a(current),y+22,red,4)}
        {bob(a(current),y,13,c)}
      </g>
    })}
    {guide(a(10),80,a(10),319)}
    {[0,10,20].map(v=><g key={v}>{label(a(v),362,fmt(v)+' cm',muted,23)}</g>)}
    {gauges(['直接路径的功',fmt(-elasticU(short))+' J',blue],['折返路径的功',fmt(-elasticU(long))+' J',teal])}
  </>
}
function closed(t:number){
  const pt=(u:number):[number,number]=>[117+470*(1-Math.abs(1-2*u)),322-204*loopHeight(u)]
  const [x,y]=pt(t)
  return <>
    {keys(['去程',blue],['回程',teal],['重力',red])}
    {curve(pt,0,1,rule,3)}
    {curve(pt,0,Math.min(.5,t),blue)}
    {t>.5&&curve(pt,.5,t,teal)}
    {line(52,335,180,335,muted,6)}{line(529,132,658,132,muted,6)}
    {label(88,375,'A　桌面',ink,23)}{label(592,83,'B　书架',ink,23)}
    {guide(108,118,498,118)}
    {arrow(x+59,y+2,x+59,y+47,red,5)}
    {rect(x-29,y-12,58,24,ice,ink,5)}{line(x-25,y-7,x+22,y-7,blue,5)}
    {gauges(['离桌高度',fmt(loopHeight(t))+' m',ink],['重力功',fmt(-2*loopHeight(t))+' J',red])}
  </>
}
function zero(c:number,s:number){
  const d=offset
  return <>
    {keys(['势能曲线',blue],['A　伸长',teal],['B　原长',red])}
    {d.grid([-15,-10,-5,0,5,10,15],[-2,0,1,2,3,4],'x / cm','U / J')}
    {d.graph(x=>elasticU(x)+c,blue)}
    {guide(d.x(0),d.y(c),d.x(10),d.y(c),red)}
    {guide(d.x(10),d.y(c),d.x(10),d.y(c+1),ink)}
    {dot(d.x(10),d.y(c+1),9,teal)}{dot(d.x(0),d.y(c),9,red)}
    {gauges(['A 处势能',fmt(c+1)+' J',teal],['B 处势能',fmt(c)+' J',red],['势能变化',s<3?'？':'−1 J',ink])}
  </>
}
function trio(t:number,s:number){
  const diagrams=[
    {f:(u:number)=>u,title:'重力',unit:'h / m',start:0,scale:2,read:'U / J',color:blue},
    {f:(u:number)=>(2*u-1)**2,title:'弹力',unit:'x / cm',start:-10,scale:20,read:'U / J',color:teal},
    {f:(u:number)=>1-1/(1+3*u),title:'引力',unit:'r / R',start:1,scale:3,read:'U / (GMm/R)',color:red},
  ]
  return <>
    {diagrams.map(({title,unit,f,start,scale,color,read},i)=>{
      const x=67+226*i,p=paper(1,1,0,0,[x,131,150,169]),on=s>=i+1
      const value=i===0?2*t:i===1?f(t):f(t)-1
      return <g key={i} opacity={on?1:.32}>
        {label(x+75,50,title,color,27)}{label(x+75,103,read,muted,20)}
        {rect(x,131,150,169,'#f6f9ff',rule,4,1)}
        {line(x,p.y(i===2?1:0),x+150,p.y(i===2?1:0),muted,2)}
        {line(x,131,x,300,muted,2)}
        {i===1&&guide(x+75,131,x+75,300)}
        {label(x-12,139,i===2?'0':i===1?'1':'2',muted,20,'end')}
        {label(x-12,308,i===2?'−1':'0',muted,20,'end')}
        {p.graph(f,color)}{p.cursor(t,[f(t),color])}
        {label(x+7,343,fmt(start),muted,20)}{label(x+150,343,fmt(start+scale),muted,20)}
        {label(x+75,373,unit,ink,22)}
        {rect(x-29,399,209,79,'white',rule,14,1.8)}
        {label(x+75,425,unit.split(' ')[0]+' = '+fmt(start+t*scale),muted,21)}
        {label(x+75,466,on?fmt(value,3):'—',color,26)}
      </g>
    })}
  </>
}
function landscape(x:number,s:number,final:boolean){
  const d=final?well:slope,v=elasticU(x),f=springF(x)
  const u=Math.max(-15,x-5),z=Math.min(15,x+5)
  const tangent=(t:number)=>v-(t-x)*f/100
  return <>
    {final?keys(['势能',blue],['起点',muted],['终点',teal]):keys(['势能',blue],['切线',teal],['弹力方向',red])}
    {d.grid(final?[-10,0,10,20]:[-15,-10,-5,0,5,10,15],final?[0,1,2,3,4]:[0,1,2],'x / cm','U / J')}
    {d.graph(t=>elasticU(t),blue)}
    {final?<>{guide(d.x(-10),d.y(1),d.x(20),d.y(1))}{dot(d.x(-10),d.y(1),8,muted)}</>:<>
      {line(d.x(u),d.y(tangent(u)),d.x(z),d.y(tangent(z)),teal,5)}
      {arrow(d.x(x),d.y(v),d.x(x)+4.2*f,d.y(v),red,5)}
    </>}
    {d.cursor(x,[v,teal])}
    {final?gauges(['初势能','1 J',muted],['末势能',fmt(v)+' J',teal],['弹力功',s<3?'？':fmt(1-v)+' J',ink]):
      gauges(['势能',fmt(v)+' J',blue],['斜率',fmt(-f,1)+' J/m',teal],['弹力',fmt(f,1)+' N',red])}
  </>
}
function friction(d:number){
  const {x,w}=roughTable(d),pos=143+x*218,sign=d<=2?1:-1
  return <>
    {keys(['去程',blue],['回程',teal],['滑动摩擦力',red])}
    {arrow(143,103,143+Math.min(2,d)*218,103,blue,5)}
    {d>2&&arrow(579,141,pos,141,teal,5)}
    {bench(77,267,570)}
    {repeat(28,i=>line(79+i*20,264,90+i*20,257,muted,2))}
    {rect(pos-48,196,96,62,ice,ink,9)}
    {arrow(pos,228,pos-sign*130,228,red,6)}{dot(pos,228,5,ink)}
    {label(360,367,sign===1?'向右滑行':'沿原路返回',ink,24)}
    {gauges(['路程',fmt(d)+' m',ink],['位置',fmt(x)+' m',teal],['摩擦力功',fmt(w)+' J',red])}
  </>
}
const pct=(v:number)=>fmt(v*100,0)+'%'
export const potential:Instrument[]=[
  elastic(true),
  scene('转动小位移','径向投影有多大？','在同一个位置改变微小位移与正径向的夹角，位移放大示意。','径向夹角','°',
    [0,180,1,0],[0,60,90,180],radial,(v,s)=>s<3?'从中心指向外侧':result('径向投影比例',cos(v*deg)),
    {drag:([x,y])=>Math.atan2(Math.max(0,266-y),x-414)/deg}),
  scene('移动卫星','到中心的距离什么时候变？','第一段移出一个参考半径，第二段绕半圆。用 GMm/R 作功的单位。引力箭头长度按距离平方反比变化。','路径进度','',
    [0,2,.01,0],[0,1,1.5,2],raised,(v,s)=>s>=3?result('引力功',orbitalWork(orbitPoint(v).r),'GMm/R',3):v<=1?'径向升高':'保持距离绕转',
    {drag:([x,y])=>y>276&&x>=355+106?clamp((x-461)/106,0,1):1+Math.atan2(Math.max(0,297-y),x-355)/PI,format:x=>pct(x/2)}),
  elastic(false),
  scene('读有向面积','两侧的功怎样相加？','弹簧每米两百牛，从压缩十厘米处开始向右，横轴厘米要换成米。','末坐标','cm',
    [-10,10,.1,-10],[-10,0,5,10],forceArea,(v,s)=>s<3?result('弹力',springF(v),'N'):result('总功',elasticWork(-10,v),'J'),{drag:hooke.drag}),
  scene('对照两条路线','到同一终点，做功是否相等？','第一步比较两条引力路径，随后改为弹簧。两次都从原长出发，折返实验先拉到二十厘米再退到十厘米。','路径进度','',
    [0,1,.01,0],[0,.5,.75,1],comparePaths,(t)=>t===1?'到达同一终点':'比较累计的功',{format:pct}),
  scene('搬书上架再放回','绕行一圈后总功是多少？','书重两牛，书架高出桌面一米。前一半为去程，后一半为回程。','路径进度','',
    [0,1,.01,0],[0,.25,.5,1],closed,t=>result('累计重力功',-2*loopHeight(t),'J'),{format:pct}),
  scene('平移势能曲线','整条曲线平移，功会变吗？','弹簧由伸长十厘米回到原长。改变所有点共同加上的势能常量。','势能常量','J',
    [-2,2,.05,0],[-2,-1,0,1],zero,(_,s)=>s<3?'比较 A 与 B 的高度':'两点始终相差一焦',{drag:([,y])=>(offset.y(0)-y)*6.5/230}),
  scene('移动三个读数点','三条势能曲线为什么形状不同？','三个独立例子。重力大小一牛，弹簧劲度系数为每米两百牛，引力势能以 GMm/R 作单位。','读图进度','',
    [0,1,.01,0],[0,.25,.5,1],trio,()=> '每幅图使用自己的坐标和单位',{format:pct,drag:([x])=>((Math.max(0,x-67))%226)/150}),
  scene('移动切点','弹力为什么要取负斜率？','横坐标以厘米标注，斜率换为焦每米。红箭头表示恢复力。','形变量','cm',
    [-15,15,.1,0],[-10,0,5,10],(x,s)=>landscape(x,s,false),x=>result('弹力',springF(x),'N'),{drag:slope.drag}),
  scene('推动滑块往返','换向时哪个力也变了？','相对于静止桌面滑动，摩擦力三牛。两米为去程终点，换向处取去程末的力方向。','路程','m',
    [0,4,.01,0],[0,2,3,4],friction,t=>result('累计摩擦功',roughTable(t).w,'J'),
    {drag:([x,y])=>y<126?(x-143)/218:4-(x-143)/218}),
  scene('改变终点','过了原长，弹力的总功一定为负吗？','起点为压缩十厘米，终点可调。蓝线的高度是弹性势能。','终点位置','cm',
    [-10,20,.1,-10],[-10,0,10,20],(x,s)=>landscape(x,s,true),(x,s)=>s<3?'比较两个端点':result('弹力功',elasticWork(-10,x),'J'),{drag:well.drag,atBuild:{2:10,3:20}}),
]
