import { blue, teal, red, ink, muted, ice, mint, rule, cos, sin, deg, hypot, arrow, dot, ring, line, guide, label, path, rect, repeat, trace, type Point } from '../teaching/figures/kit'
import { type Instrument, scene, horizontal, fmt, result } from '../kinematics/instruments'
import { paper, gauges, keys, ticks } from '../dynamics/apparatus'
import { ion, sign, ruler, span, axis } from './electrodes'

export const ringField=(x:number)=>x/Math.pow(1+x*x,1.5)
export const axialRatio=(r:number)=>2*r*Math.pow(r*r+.25,1.5)/(r*r-.25)**2
export const fractionOfLine=(v:number)=>v/hypot(1,v)
export const diskFraction=(r:number)=>1-1/hypot(1,r)
const slope=paper(3,12,-12,-3,[112,109,480,215])
const linePlot=paper(4,1,0,-4,[93,111,500,216])
const profile=paper(3,.4,-.4,-3,[105,107,494,218])
function loop(first:boolean) {
  return scene('沿轴移动场点','环心两侧的合场有何不同？','轴截面及一对电荷元。场强分量以 kQ/R² 为单位。','x / R','',[-3,3,.01,0],[-1,0,.71,3],(x,s)=>{
    const cx=337+79*x,f=98/(1+x*x)**1.5
    return <>{keys(['对径两元',teal],['合场',blue])}
      {axis(219)}<ellipse cx={337} cy={219} rx={24} ry={79} fill={ice} fillOpacity={.34} stroke={red} strokeWidth={4}/>
      {[-1,1].map(d=><g key={d}>{guide(337,219+79*d,cx,219)}
        {ion(337,219+79*d,1,13)}{span(cx,219,x*f,f*d)}</g>)}
      {(!first||s>1)&&span(cx,219,2*x*f,0,blue)}
      {dot(cx,219,6,ink)}{label(cx,91,'P',ink)}{guide(cx,105,cx,212)}
      {ticks(100,339,474,6,'x/R',-3)}
      {gauges(['元到 P 的距离',fmt(hypot(1,x))+' R'],['轴向分量',first&&s===1?'先预测':sign(ringField(x),3),blue])}
    </>
  },(x,s)=>first&&s===1?result('x / R',x):result('相对分量',ringField(x),'',3),{drag:horizontal(100,474,-3,3)})
}
function probe(mode:number) {
  const source=mode===5, positive=mode===2
  return scene(source?'改变场源电量':'改变试探电荷量','谁的方向会改变？',source?'源距 3 cm，试探电荷 −1 nC。':'场源固定，电量取零表示拿走探针。',
    source?'源电量':'试探电荷','nC',[positive?0:-2,2,.1,positive?0:1],positive?[0,1,2]:[-2,0,1,2],(v,s)=>{
      const field=source?10*v:2,q=source?-1:v,show=(!source||s>=3),P=408
      return <>{keys(['电场',teal],['力',blue])}
        {mode===4?repeat(5,i=>arrow(73,106+57*i,651,106+57*i,rule,2,15)):<>
          {ion(116,220,source?v:1,26)}{label(116,169,'Q',ink)}{guide(148,220,P,220)}
          {source&&span(174,259,98,0,ink)}</>}
        {guide(P,92,P,349)}
        {show&&span(P,135,field*(source?9:72),0)}
        {q!==0?ion(P,220,q):ring(P,220,17,muted)}
        {label(P-54,229,'P',ink)}
        {q!==0&&(!source||s>=2)&&span(P,304,field*q*(source?9:45),0,blue)}
        {gauges(['电场分量',show?sign(field)+' kN/C':'待求',teal],['力的分量',source&&s===1?'待求':q===0?'未放探针':sign(q*field)+' μN'])}
      </>
    },v=>source?result('Q',v,'nC'):result('q₀',v,'nC'),{drag:horizontal(90,540,positive?0:-2,2)})
}
function wire(parts:number,show:boolean) {
  const w=462/parts
  let sum=0
  const pairs=Array.from({length:parts},(_,i)=>{
    const u=(i+.5-parts/2)*w/154,f=144/parts/(1+u*u)**1.5
    sum+=f
    return <g key={i}>{rect(128+w*i,307,w-2,16,'#f5d6cb',red,3,1)}
      {guide(359+154*u,303,359,161,rule)}{span(359,161,-f*u,f,teal)}</g>
  })
  return <>{keys(['细棒 · 等分',red],['各段的场',teal],['合场',blue])}
    {pairs}{show&&span(359,161,0,sum,blue)}{dot(359,161,6,ink)}
    {label(391,156,'P')}{ruler(128,359,590,'3a')}
    {gauges(['分段数',fmt(parts),red],['竖直场 / (kQ/a²)',show?fmt(sum/144,4):'先合成',blue])}</>
}
export const field:Instrument[]=[
  loop(true),probe(2),
  scene('拖动测量点','换成负电荷，斜率变吗？','向东为正，理想小探针不扰动场源。','电量','nC',[-3,3,.1,1],[-3,-1,0,2],(v,s)=><>
    {keys(['受力与电荷量',ink],['测量点',teal])}{slope.grid([-3,-2,-1,0,1,2,3],[-12,-6,0,6,12],'nC','向东的力 / μN')}
    {slope.graph(x=>4*x)}{slope.cursor(v,[v*4,teal])}
    {gauges(['电荷量',sign(v)+' nC'],['力',sign(v*4)+' μN',teal],['比值',v===0?'无定义':s<4?'读斜率':'4 kN/C',ink])}
  </>,v=>result('Fₓ',v*4,'μN'),{drag:slope.drag}),
  probe(4),probe(5),
  scene('细分电荷','分段数增加，近似值如何变化？','细棒长 3a，场点距棒 a。箭头为各段在中点近似下的贡献。','段数','',[2,20,1,4],[2,4,8,20],
    (v,s)=>wire(v,s>=2),v=>'每段电量 Q / '+fmt(v),{drag:horizontal(128,462,2,20),discrete:true}),
  scene('沿中垂线拖动','哪两项相消？','比较同一点两支场，长度以间距为单位。','r / ℓ','',[.5,2,.05,1],[.5,1,1.5,2],(r,s)=>{
    const y=299-94*r,amplitude=73/(r*r+.25)**1.5, f=Math.min(140,Math.max(amplitude,72/r))
    return <>{keys(['正源',red],['负源',blue],['合场 · 自动缩放',teal])}
      {ion(313,299,-1)}{ion(407,299,1)}{guide(360,90,360,299)}
      {guide(313,299,360,y)}{guide(407,299,360,y)}{dot(360,y,7,ink)}
      {s>1&&<>{span(313,351,94,0,ink)}{label(439,359,'p',ink)}</>}
      {s>=3&&<>{span(360,y,-f/2,r*f,red)}{span(360,y,-f/2,-r*f,blue)}{span(360,y,-f,0)}</>}
      {gauges(['到两端',fmt(hypot(.5,r))+' ℓ'],['轴向分量 / (kq/ℓ²)',s<3?'先判断':fmt(-amplitude/73,3),teal])}
    </>
  },r=>result('r / ℓ',r),{drag:([,y])=>(299-y)/94}),
  scene('逐渐远离偶极子','两倍关系有多准确？','在相同半径处比较大小，两条色带以该处中垂面场强为单位。','r / ℓ','',[1,10,.1,2],[1,2,4,10],r=>{
    const ratio=axialRatio(r)
    return <>{keys(['轴线',blue],['中垂面',teal])}
      {repeat(6,i=><>{line(111+96*i,113,111+96*i,301,rule,1)}{label(111+96*i,332,i,muted,22)}</>)}
      {rect(111,141,96*ratio,46,blue,'none',6)}{rect(111,226,96,46,teal,'none',6)}
      {guide(303,95,303,301,ink)}{label(303,86,'远场比值',ink,21)}
      {gauges(['距离',fmt(r)+' ℓ'],['轴线 / 中垂面',fmt(ratio,3),teal])}</>
  },r=>result('比值',axialRatio(r),'',3),{drag:horizontal(111,480,1,10)}),
  scene('移动配对线元','哪一分量会抵消？','垂足为原点，长度以垂距 a 为单位。','横坐标大小 / a','',[.25,2.5,.05,1],[.5,1,1.5,2],(v,s)=>{
    const f=63/hypot(1,v)
    return <>{keys(['一对线元',red],['分场',blue],['合场 · 自动缩放',teal])}
      {line(53,301,667,301,red,4)}{guide(360,184,360,301)}{label(387,261,'a')}
      {[-1,1].map(d=><g key={d}>{ion(360+117*d*v,301,1,14)}
        {guide(360+117*d*v,301,360,184)}{span(360,184,-d*v*f,f,blue)}</g>)}
      {s>2&&span(360,184,0,2*f)}{dot(360,184,5,ink)}{label(393,204,'P')}
      {ruler(360,351,360+117*v,fmt(v)+'a')}
      {gauges(['r / a',fmt(hypot(1,v))],['垂直投影因子',fmt(1/hypot(1,v),3),teal])}</>
  },v=>result('r / a',hypot(1,v)),{drag:([x])=>Math.abs(x-360)/117}),
  scene('扩大积分范围','线段多长才近似无限长？','颜色覆盖的线段为 −L 至 L，纵轴显示相对贡献。','半长 L / a','',[0,4,.05,1],[.2,1,2,4],v=>{
    const f=(u:number)=>1/Math.pow(1+u*u,1.5)
    return <>{keys(['线元贡献',blue],['积分区域',teal])}
      {linePlot.grid([-4,-2,0,2,4],[0,.5,1],'x/a','相对贡献')}
      {linePlot.area(f,-v,v,mint)}{linePlot.graph(f)}{linePlot.cursor(v,[f(v),teal])}
      {guide(linePlot.x(-v),linePlot.y(0),linePlot.x(-v),linePlot.y(f(v)),teal)}
      {gauges(['积分上限角',fmt(Math.atan(v)/deg,1)+'°'],['全线场的占比',fmt(100*fractionOfLine(v),1)+'%',teal])}</>
  },v=>result('占比',100*fractionOfLine(v),'%',1),{drag:([x])=>Math.abs(linePlot.drag([x,0]))}),
  loop(false),
  scene('累加同心环','增加半径时，场强怎样接近平面结果？','固定 x。左图俯看，右图为累积场与无限大平面场之比。','横轴进度','',[0,1,.005,1],[.1,.25,.5,1],(v,s)=>{
    const max=s<4?1:10,r=v*max,scale=123/max,g=paper(max,1,0,0,[383,114,218,210])
    return <>{keys(['已累积的环带',teal],['场强比值',blue])}
      {ring(164,225,123,rule,ice)}{ring(164,225,scale*r,teal,mint,4)}
      {span(164,225,r*scale,0,teal)}{dot(164,225,4,ink)}
      {label(164,383,'外圈半径 '+fmt(123/scale)+'x',muted,21)}
      {g.grid([0,max/2,max],[0,.5,1],'r/x','场强比值')}{g.graph(diskFraction)}{g.cursor(r,[diskFraction(r),teal])}
      {gauges(['已积至',fmt(r)+' x'],['占平面场',fmt(100*diskFraction(r),1)+'%',teal])}</>
  },(v,s)=>result('比值',diskFraction(v*(s<4?1:10)),'',3),{drag:horizontal(383,218)}),
  scene('推进时间','速度会与场线相切吗？','正电荷初速度向上。绿色是场线，蓝色为速度。','相对时间','',[0,1,.01,0],[0,.3,.6,1],(v,s)=>{
    const pt=(t:number):Point=>[115+365*t*t,343-191*t],[x,y]=pt(v)
    return <>{keys(['电场',teal],['速度',blue],['轨迹',red])}
      {repeat(5,i=>arrow(58,103+57*i,664,103+57*i,teal,2,14))}
      {s===3&&path(trace(pt,0,v),red,4)}
      {s>1&&span(x,y,146*v,38.2,blue)}{ion(x,y,1,13)}
      {gauges(['水平位移 / 末值',fmt(v*v,3),red],['竖直位移 / 末值',fmt(v),blue])}</>
  },v=>result('相对时间',v),{drag:([x])=>Math.sqrt(Math.max(0,(x-115)/365))}),
  scene('绕圆走一周','路径上每一小步都沿电场吗？','匀强场向右。从圆顶顺时针绕行，箭头表示路径切向。','转角','°',[0,360,1,0],[0,90,180,360],v=>{
    const pt=(u:number):Point=>[351+111*sin(u*deg),221-111*cos(u*deg)]
    return <>{keys(['匀强电场',teal],['圆形路径',ink],['切向',red])}
      {repeat(5,i=>arrow(65,111+55*i,655,111+55*i,teal,2,14))}
      {ring(351,221,111,rule)}{path(trace(pt,0,v),ink,4)}
      {span(...pt(v),82*cos(v*deg),-82*sin(v*deg),red)}{dot(...pt(v),7,red)}
      {gauges(['切向场 / E',fmt(cos(v*deg)),red],['累计环路积分 / ER',fmt(sin(v*deg)),teal])}</>
  },v=>result('切向场 / E',cos(v*deg)),{drag:([x,y],last)=>{const a=Math.atan2(x-351,221-y)/deg;return a<0||(!a&&last>180)?360+a:a}}),
  scene('寻找两个极值','哪里场强最大？','纵坐标保留符号，大小看纵坐标的绝对值。','x / R','',[-3,3,.01,0],[-.71,0,.71,3],(u,s)=><>
    {keys(['轴向分量',blue],['场点',teal])}
    {profile.grid([-3,-2,-1,0,1,2,3],[-.4,-.2,0,.2,.4],'x/R','相对场强分量')}{profile.graph(ringField)}
    {s>=3&&[-Math.SQRT1_2,Math.SQRT1_2].map(x=><g key={x}>{dot(...profile.point(x,ringField(x)),6,red)}</g>)}
    {profile.cursor(u,[ringField(u),teal])}
    {gauges(['分量',sign(ringField(u),4)],['大小',fmt(Math.abs(ringField(u)),4),teal])}
  </>,u=>result('f',ringField(u),'',4),{drag:profile.drag}),
]
