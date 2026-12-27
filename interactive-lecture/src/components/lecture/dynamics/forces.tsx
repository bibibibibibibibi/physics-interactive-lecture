import {
  blue, teal, red, ink, muted, rule, mint, ice, PI, sin, cos, atan, atan2, exp, abs, deg,
  rect, ring, arrow, dot, label, line, guide, arc, block, measure, spring, repeat,
} from '../teaching/figures/kit'
import { scene, type Instrument, horizontal, rail, fmt, result, cart } from '../kinematics/instruments'
import { attraction } from './dimensions'
import { keys, gauges, paper, tabs, select, incline, bench, globe, frame, cord, weight, bob } from './apparatus'

export const tiltLimit=atan(.5)/deg
export function frictionLimits(angle:number) {
  const need=50*sin(angle*deg),cap=25*cos(angle*deg)
  return {need,cap,static:need<=cap+1e-10}
}
const fGraph=paper(40,35,0,0,[90,106,505,235])
function slope(graph:boolean){
  return scene('抬高木板','角度改变时，两条线怎样接近？',
    '木块重 50 N，静摩擦因数 0.50。缓慢抬高板面，比较假设静止时所需的摩擦力和能给出的最大值。超过临界角只显示静止假设失效。',
    '倾角','°',[0,40,.01,graph?20:0],[0,20,26.56,35],(u,s)=>{
      const {need,cap,static:held}=frictionLimits(u)
      const g=fGraph,a=u*deg
      const reveal=graph?s>=2:s>=3
      return <>
        {graph?<>{keys(['静止所需',blue],['摩擦上限',teal])}
          {g.grid([0,10,20,30,40],[0,10,20,30],'θ / °','力 / N')}
          {g.graph(v=>frictionLimits(v).need,blue,0,tiltLimit)}
          {g.graph(v=>frictionLimits(v).need,blue,tiltLimit,40,true)}
          {reveal&&g.graph(v=>frictionLimits(v).cap,teal)}
          {s>=3&&<>{dot(g.x(tiltLimit),g.y(frictionLimits(tiltLimit).cap),8,red)}
            {label(g.x(tiltLimit),141,'26.57°',red,24)}</>}
          {g.cursor(u,[need,blue],...(reveal?[[cap,teal] as [number,string]]:[]))}
        </>:<>
          {keys(['木块　50 N',blue],['μₛ = 0.50',teal])}
          {incline(107,352,439,a)}
          <g transform={`translate(107 352) rotate(${-u})`}>
            {block(249,-32,100,60,'',blue)}
            {s>=2&&arrow(249,-32,249-need*4,-32,blue,6)}
            {reveal&&held&&arrow(249,-32,249+need*4,-32,teal,6)}
            {dot(249,-32,7,ink)}{dot(439,0,10,teal)}
          </g>
          {arc(107,352,93,0,a,red,3)}
          {label(602,300,fmt(u)+'°',red,27)}
          {s>=2&&label(362,381,!reveal?'沿面向下的重力分量':held?'静摩擦力与沿面重力分量相抵':'无法静止　·　动摩擦力待定',held&&reveal?teal:blue,23)}
        </>}
        {graph||reveal?gauges(['所需',fmt(need)+' N',blue],['上限',reveal?fmt(cap)+' N':'？',teal],['静止解',!reveal?'待判断':held?'成立':'失效',held?teal:red]):
         gauges(['向下滑的趋势',u>0?'有':'无',blue],['保持静止',s<2?'先观察':held?'可以':'不可能',teal])}
      </>
    },(a,s)=>{
      const f=frictionLimits(a)
      return s<2?'比较沿斜面的两个方向':!f.static?'已超过上限，下滑时另求摩擦力':'所需 '+fmt(f.need)+' N，上限 '+fmt(f.cap)+' N'
    },{drag:graph?fGraph.drag:([x,y])=>atan2(352-y,Math.max(0,x-107))/deg,
      atBuild:graph?{2:20,3:26.56,4:35}:{2:20},numbers:['水平','20°','临界前','35°']})
}
const heightField=scene('提高位置','高度加倍，引力减半吗？','沿半径向外拖动小球，以地球半径为高度单位。忽略自转，外部引力按地心距离的平方反比变化。',
  '高度 h','R',[0,2,.01,0],[0,.5,1,2],(u,s)=>{
    const x=339+132*u,g=1/(1+u)**2,hide=s===3
    return <>
      {keys(['地心距离 r',blue],['离地高度 h',teal])}
      {globe(207,241,132)}{line(207,241,x,241,muted,2,'7 6')}
      {line(207,241,339,241,blue,3)}
      {label(266,275,'R',blue,25)}
      {guide(339,195,339,301,teal)}
      {u>.1&&measure(339,x,294,u>.38?'h':'',teal,true)}
      {measure(207,x,87,'r = '+fmt(1+u)+' R',blue)}
      {guide(x,90,x,240)}
      {s>=2&&!hide&&arrow(x,241,x-115*g,241,red,6)}
      {bob(x,241,10,ink)}
      {gauges(['离地高度',fmt(u)+' R',teal],['重力加速度',s<2||hide?'？':fmt(g,3)+' g₀',red])}
    </>
  },(h,s)=>s<4?'地心距离是 '+fmt(1+h)+' R':'重力加速度约为地面值的 '+fmt(100/(1+h)**2,1)+'%',
  {drag:horizontal(339,264,0,2),atBuild:{3:1,4:1}})
const effects=['天体','接触','核内','衰变']
const forceKinds=scene('切换现象','哪种相互作用参与了这个过程？','选择对象，从宏观现象找到相应的微观过程。示意图不按尺度，也不表示粒子的真实外形。',
  '现象','',[1,4,1,1],[1,2,3,4],v=>{
    const k=Math.round(v)
    return <>
      {tabs(v,effects)}
      {k===1?<>{globe(240,244,101)}{bob(537,244,32,teal)}
        {arrow(240,244,353,244,red)}{arrow(537,244,424,244,red)}</>:
        k===2?<>{bench(102,303,513)}
          {[0,1].map(r=><g key={r}>
            {rect(126,120+91*r,468,86,r?ice:mint,r?blue:teal,7,2)}
            {repeat(6,i=>bob(166+i*76,165+r*91,22,r?blue:teal))}
          </g>)}
          {arrow(360,200,360,89,teal)}{arrow(360,223,360,335,blue)}</>:
        k===3?<>{nucleon(236,228,'质子','uud',teal)}
          {nucleon(483,228,'中子','udd',blue)}
          {arrow(329,228,354,228,red,4,12)}{arrow(389,228,364,228,red,4,12)}</>:
        decay(false)}
      {label(360,437,['万有引力','原子间电磁作用与量子规律','强相互作用与核子间的核力','弱相互作用'][k-1],ink,28)}
    </>
  },v=>['沿两球心连线相互吸引','宏观的支持力来自材料形变','核力是剩余强相互作用','中子衰变为质子、电子和电子反中微子'][Math.round(v)-1],
  {...select(effects),atBuild:{2:3}})
function nucleon(x:number,y:number,t:string,flavour:string,c:string) {
  return <g>{ring(x,y,87,c,c===teal?mint:ice,3)}
    {repeat(3,i=><>
      {dot(x+44*sin(i*PI*2/3),y-44*cos(i*PI*2/3),23,c)}
      {label(x+44*sin(i*PI*2/3),y-44*cos(i*PI*2/3)+8,flavour[i],'white',26,'middle',false)}
    </>)}
    {label(x,y+128,t,c,24)}
  </g>
}
function decay(deep:boolean) {
  return <>
    {nucleon(142,219,'中子','udd',blue)}
    {nucleon(571,219,'质子','uud',teal)}
    {arrow(238,219,472,219,muted,4)}
    {label(350,192,deep?'d → u':'β⁻ 衰变',ink,26)}
    {line(316,220,353,288,red,3)}
    {arrow(353,288,309,353,red,4)}
    {arrow(353,288,409,353,red,4)}
    {deep&&label(391,267,'W⁻*',red,24)}
    {label(291,378,'e⁻',red,27)}{label(422,378,'ν̅ₑ',red,27)}
  </>
}
const levels=['衰变','夸克变化','实验检验']
const unification=scene('换观察层次','末态带电就一定是电磁过程吗？','从初末态看到夸克变化，再查看电弱理论的检验。星号表示虚中间态，图中的线表示过程。','看点','',
  [1,3,1,1],[1,2,3],v=>{
    const n=Math.round(v)
    return <>
      {tabs(v,levels)}
      {n===3?<>{label(360,135,'电弱理论',ink,32)}
        {repeat(3,i=><>{line(360,161,171+189*i,234,rule)}
          {ring(171+189*i,258,48,i===1?teal:blue,i===1?mint:ice,3)}
          {label(171+189*i,269,['W⁺','Z⁰','W⁻'][i],ink,33)}</>)}
        {label(360,381,'带电弱流　·　中性弱流',teal,27)}
        {label(360,439,'更进一步的统一仍待检验',muted,24)}
      </>:<>{decay(n===2)}
        {label(360,453,n===1?'中子 → 质子 + 电子 + 电子反中微子':'中子内部一个下夸克变成上夸克',ink,25)}</>}
    </>
  },v=>['初态和末态总电荷都为零','虚 W⁻ 参与带电弱流过程','观测到 W 与 Z 玻色子'][Math.round(v)-1],
  {...select(levels),atBuild:{2:2,3:3}})
const touches=['斜面','软绳','弹簧']
const contact=scene('切换接触','物体能受到推力吗？','从接触位置开始画力，分别看板面对木块、绳对重物、弹簧对物块的弹力方向。',
  '对象','',[1,3,1,1],[1,2,3],v=>{
    const k=Math.round(v)
    return <>
      {tabs(v,touches)}
      {k===1?<>{incline(143,368,425,25*deg)}
        <g transform="translate(355 269.14) rotate(-25)">
          {block(0,-35,114,68,'')}{arrow(0,-2,0,-171,teal,6)}{line(0,-15,15,-15,teal)}{line(15,-15,15,0,teal)}
        </g></>:k===2?<>{rect(270,103,186,14,muted)}{cord(360,117,360,295)}{weight(360,331,'m')}
          {arrow(360,294,360,162,teal,6)}</>:
        <>{repeat(2,i=><g transform={`translate(84 ${201+150*i})`}>
          {rect(0,-82,14,82,muted)}
          {spring(14,i?188:422,-35)}
          {block(i?228:462,-35,80,70,'')}
          {line(0,0,550,0,muted,3)}
          {guide(299,-85,299,4)}
          {i?arrow(228,-35,352,-35,teal,6):arrow(462,-35,338,-35,teal,6)}
        </g>)}</>}
      {label(360,446,['法线方向　·　向外支持','沿绳的切线　·　只能拉','伸长拉回　·　压缩推开'][k-1],teal,28)}
    </>
  },v=>['支持力垂直板面','只有绷紧的绳才能传力','形变相反，弹力反向'][Math.round(v)-1],
  {...select(touches),atBuild:{2:2,3:3}})
const hookeGraph=paper(5,5,-5,-5,[108,233,486,198])
const hooke=scene('拖动弹簧','负号跟速度有关吗？','劲度系数 100 N/m，向右为正。拖动弹簧右端的物块，让它穿过自然长度对应的原点。',
  '形变','cm',[-5,5,.01,0],[-2,0,4],(v,s,j)=>{
    const x=351+48.6*v,g=hookeGraph,show=s>1&&j!==3
    return <>
      {rect(30,81,14,85,muted)}
      {rail(33,166,631)}
      {spring(44,x,130,9,muted,18)}
      {block(x+32,132,64,66,'')}
      {guide(351,49,351,177)}{dot(x,130,5,ink)}{label(351,40,'自然长度标记',ink,24)}
      {show&&arrow(x,130,x-v*33,130,red,6)}
      {g.grid([-4,-2,0,2,4],[-4,-2,0,2,4],'x / cm','Fₓ / N')}
      {show&&<>{g.graph(u=>-u,red)}{g.cursor(v,[-v,red])}</>}
      {!show&&label(351,277,'预测弹力的方向',blue,24)}
    </>
  },(v,s)=>s<2?'先从标记量位移':result('Fₓ',-v,'N'),
  {drag:hookeGraph.drag,atBuild:{1:4,2:4,3:-2}})

export const cutTension=(x:number,ropeMass=2)=>10*(3+ropeMass*x/2)/(3+ropeMass)
function pull(page:number){
  const piece=page===10,plot=page===11
  const g=paper(2,11,4,0,[151,258,424,168])
  const start=page===9?2:page===10?1:0
  return scene(piece?'改变段长':'移动截面',piece?'绳段缩短时，力差怎样变？':'左边的系统需要多大的拉力？',
    piece?'均匀绳每米质量 1 kg，加速度 2 m/s²。固定小段中心，改变所取绳段的长度。':
      '绳长 2 m，质量 2 kg，木块 3 kg，手向右拉 10 N。拖动截面，从左侧所包含的质量读出张力。',
    piece?'段长':'截面 x','m',piece?[.1,2,.01,start]:[0,2,.01,start],piece?[.1,.4,1,2]:[0,1,2],
    (u,s,j)=>{
      const light=plot&&s===4&&j>0
      const mass=light?u:2
      const x=light?2:u
      const a=piece?1-u/2:0,b=piece?1+u/2:x,l=151+212*a,r=151+212*b
      const f=(v:number)=>cutTension(v,mass)
      const Y=plot?142:201,ready=page===8?s>=4:page===9?s>=3:s>=2
      return <>
        {keys([light?'用更轻的绳':piece?'隔离一段绳':'截面左侧',blue],['右端拉力 10 N',red])}
        {rail(36,Y+39,588)}
        {block(96,Y,108,76,'3 kg',muted,ice)}
        {cord(151,Y,575,Y)}
        {repeat(21,i=>dot(151+i*21.2,Y,i%5===0?5:3,muted,'none'))}
        {frame(piece?l-10:32,Y-(piece?28:48),piece?r-l+20:r-18,piece?56:96,teal)}
        {line(l,Y,r,Y,teal,7)}{dot(r,Y,7,teal)}
        {guide(r,Y-43,r,Y+45,teal)}
        {piece&&<>{guide(l,Y-43,l,Y+45,teal)}{dot(l,Y,7,teal)}
          {measure(l,r,Y+84,'',muted)}</>}
        {arrow(575,Y,675,Y,red,6)}
        {(ready||piece||plot)&&arrow(r,Y-38,r+10*f(b),Y-38,teal,5)}
        {piece&&arrow(l,Y-38,l-10*f(a),Y-38,blue,5)}
        {!plot&&!piece&&<>
          {measure(151,575,Y+102,'绳长 2 m',muted,true)}
          {label(360,105,'取 x = '+fmt(x)+' m',teal,24)}</>}
        {piece&&label(360,343,'取出 '+fmt(u)+' m',teal,25)}
        {plot?<>{g.grid([0,1,2],[4,6,8,10],'x / m','T / N')}
          {s>1&&g.graph(f,teal)}{s>=4&&!light&&<>{g.graph(()=>10,muted,0,2,true)}{label(278,402,'虚线为轻绳极限',muted,21)}</>}{g.cursor(x,[f(x),teal])}
          {light&&label(313,389,'绳质量 '+fmt(u)+' kg',blue,23)}</>:
          piece?gauges(['左端',fmt(f(a))+' N',blue],['右端',fmt(f(b))+' N',teal],['力差',ready?fmt(2*u)+' N':'？',red]):
          gauges(['圈内质量',fmt(3+x)+' kg',teal],['截面张力',ready?fmt(f(x))+' N':'？',blue])}
      </>
    },(v,s)=>piece?'两端相差 '+fmt(2*v)+' N，斜率为 2 N/m':
      s<2||page===8&&s<4||page===9&&s<3?'左侧总质量 '+fmt(3+v)+' kg':result('T',cutTension(v),'N'),
    {drag:([x])=>piece?2*abs(x-363)/212:(x-151)/212,atBuild:page===9?{2:0,3:0}:plot?{2:1,3:2}:{}})
}
// A force ramp from rest has a single value at incipient slip. Do not
// interpolate across the jump, or imply this path also describes unloading.
export const rampFriction=(force:number)=>force<=8?force:6
const rampPlot=paper(12,10,0,0,[92,209,484,189])
const ramp=scene('增大拉力','八牛是不是每次都要用完？','木块从静止开始。选择逐渐增大拉力的实验中的某一时刻，过临界后改用向左的滑动摩擦力。',
  '拉力','N',[0,12,.01,0],[3,8,8.1,12],(v,s)=>{
    const f=rampFriction(v),g=rampPlot
    return <>
      {keys(['向右的拉力',blue],['向左的摩擦力',teal])}
      {rail(80,147,560)}{block(340,112,121,69,'')}
      {arrow(402,105,402+19*v,105,blue,6)}
      {arrow(280,140,280-19*f,140,teal,6)}
      {g.grid([0,4,8,12],[0,4,6,8,10],'F / N','摩擦力大小 / N')}
      {guide(g.x(0),g.y(8),g.x(12),g.y(8),red)}
      {g.graph(v=>v,teal,0,8)}
      {s>=3&&<>{g.graph(()=>6,teal,8,12)}{ring(g.x(8),g.y(6),6,teal,'white')}
        {dot(g.x(8),g.y(8),6,teal)}</>}
      {g.cursor(v,[f,teal])}
      {label(356,477,(v<=8?'静摩擦　':'滑动摩擦　')+fmt(f)+' N',teal,25)}
    </>
  },f=>f<=8?'未滑动，摩擦力为 '+fmt(f)+' N':'向右滑动，摩擦力约为 6 N',
  {drag:rampPlot.drag,atBuild:{2:8,3:10},numbers:['3 N','临界','刚滑动','12 N']})
export function capstanRatio(turns:number,mu=.25) {
  return exp(-2*PI*mu*turns)
}
function wrap(evaluate:boolean){
  return scene('改变包角','多绕半圈，手上的力会减半吗？','紧端张力为 100 N，静摩擦因数为 0.25。比较刚好不滑动时松端所需的最小拉力，绳圈之间无摩擦。',
    '绕柱','圈',[0,1,.01,.5],[0,.5,1],(v,s)=>{
      const angle=2*PI*v,r=97,cx=230,cy=221
      const f=capstanRatio(v),show=evaluate&&s>1||!evaluate&&s===4
      const t=PI-angle,x=cx+r*cos(t),y=cy-r*sin(t)
      return <>
        {keys(['手握 B 端',teal],['载荷 A 端',red])}
        {ring(cx,cy,r,muted,'#e5edf6',3)}
        {ring(cx,cy,72,rule,'white',3)}
        {repeat(8,i=>dot(cx+82*cos(i*PI/4),cy+82*sin(i*PI/4),4,muted,'none'))}
        {arc(cx,cy,r,t,PI,blue,9)}
        {line(cx,cy,cx-r,cy,rule,2)}{line(cx,cy,x,y,rule,2)}
        {arc(cx,cy,42,t,PI,blue,3)}
        {dot(cx,cy,6,muted)}
        {line(cx-r,cy,cx-r,cy+103,muted,3)}
        {arrow(cx-r,cy+2,cx-r,cy+2+(show?102*f:50),teal,6,14)}
        {guide(cx-r,cy+103,98,356,teal)}{label(84,372,'B',teal,25)}
        {arrow(x,y,x+102*sin(t),y+102*cos(t),red,6)}
        {label(x+121*sin(t),y+121*cos(t)+7,'A',red,24)}
        {label(542,119,'累计包角',muted,24)}
        {label(542,164,(v===0?'0':v===.5?'π':fmt(2*v)+'π')+' rad',blue,30)}
        {label(542,233,'手力 / 载荷',muted,24)}
        {label(542,280,show?fmt(f,3):'？',teal,31)}
        {label(540,345,show?'按张力比例画箭头':'先看拉力方向',muted,21)}
        {gauges(['B 端最小张力',show?fmt(100*f,1)+' N':'待求',teal],['A 端张力','100 N',red])}
      </>
    },(v,s)=>s<2||!evaluate&&s<4?'包角为 '+fmt(2*v)+' π rad':result('手力下限',100*capstanRatio(v),'N',1),
    {drag:([x,y],old)=>{
      const q=(PI-atan2(221-y,x-230))/(2*PI)
      return (old>.8&&q<.05)?1:old<.2&&q>.95?0:q
    },numbers:['直绳','半圈','一圈'],atBuild:{2:1,3:.5}})
}
export const ratioSine=(a:number)=>a===0?1:sin(a*deg/2)/(a*deg/2)
function arcSegment(limit:boolean) {
  return scene('缩短弧段','两个向心分量为何要相加？','拖动右端切点，缩小弧段。切线的倾角各等于包角的一半。两端张力沿切线。图中放大了小弧段，用来比较切向分量之差和法向分量之和。',
    '小段包角','°',[1,60,.5,limit?30:60],[2,15,30,60],(v,s)=>{
      const a=v*deg/2,cx=359,cy=466,r=247,x=r*sin(a),y=cy-r*cos(a)
      const L=116,dT=L*Math.expm1(.25*2*a),R=L+dT,N=(L+R)*sin(a)
      return <>
        {keys(['两端的张力',blue],['支持力',teal],['摩擦力',red])}
        {arc(cx,cy,r,PI/2-.92,PI/2+.92,rule,4)}
        {guide(cx,cy,cx-x,y)}{guide(cx,cy,cx+x,y)}
        {line(104,219,614,219,rule,2,'6 6')}{guide(cx,cy,cx,67)}
        {arc(cx,cy,r,PI/2-a,PI/2+a,ink,9)}
        {arrow(cx-x,y,cx-x-L*cos(a),y+L*sin(a),blue,5)}
        {arrow(cx+x,y,cx+x+R*cos(a),y+R*sin(a),blue,5)}
        {label(cx-x-L*cos(a)-22,y+L*sin(a)+6,'T',blue,25)}
        {label(cx+x+R*cos(a)+14,y+R*sin(a)-20,'T + dT',blue,23)}
        {dot(cx-x,y,6,ink)}{dot(cx+x,y,6,ink)}
        {(s>1||limit)&&<>
          {arrow(cx,219,cx,219-N,teal,5)}
          {label(cx+38,Math.min(173,218-N),'dN',teal,23)}
          {guide(cx-x-L*cos(a),y,cx-x-L*cos(a),y+L*sin(a),teal)}
          {guide(cx+x+R*cos(a),y,cx+x+R*cos(a),y+R*sin(a),teal)}
        </>}
        {s>=3||limit&&s>=2?<>{arrow(cx,209,cx-dT*cos(a),209,red,5,10)}
          {label(cx-83,183,'df',red,23)}</>:null}
        {arc(cx,cy,76,PI/2-a,PI/2+a,red,3)}
        {dot(cx,cy,5,ink)}
        {label(107,429,'dθ = '+fmt(v)+'°',red,23)}
        {label(558,417,limit?'sin(dθ/2) ÷ (dθ/2)':'切向差，法向和',muted,22)}
        {label(558,455,limit?fmt(ratioSine(v),5):'圆心在下',ink,26)}
      </>
    },(v,s)=>s===1?'每一端倾斜 '+fmt(v/2)+'°':'小角近似比值为 '+fmt(ratioSine(v),5),
    {drag:([x,y])=>2*atan2(abs(x-359),Math.max(1,466-y))/deg})
}
const wallGraph=paper(80,41,0,40,[352,119,290,202])
const wall=scene('调节推力','增大推力，哪一条线会上升？','物块重 20 N，静摩擦因数 0.50。保持静止，改变水平推力。沿墙方向的实际摩擦力和上限分别是多少？',
  '推力','N',[40,80,.1,50],[40,50,80],(u,s)=>{
    const g=wallGraph
    return <>
      {keys(['水平推力',blue],['摩擦上限',red],['静摩擦力',teal])}
      {rect(241,102,26,249,rule,muted,4,2)}
      {block(197,215,86,98,'',blue)}
      {arrow(154-u*1.52,214,154,214,blue,6)}
      {arrow(241,193,241-u*1.52,193,ink,5)}{label(204,161,'N',ink,24)}
      {arrow(194,240,194,270.4,red,5,11)}{label(154,306,'mg',red,22)}
      {s>=3&&<>{arrow(235,180,235,149.6,teal,5,11)}{label(247,121,'fₛ',teal,24)}</>}
      {g.grid([40,60,80],[0,10,20,30,40],'F / N','力 / N')}
      {s>=3&&g.graph(()=>20,teal)}{s>=4&&g.graph(v=>.5*v,red)}
      {s>=3&&g.cursor(u,[20,teal],...(s>=4?[[u/2,red] as [number,string]]:[]))}
      {gauges(['支持力',fmt(u)+' N',ink],['静摩擦力',s>=3?'20 N':'？',teal],['上限',s>=4?fmt(u/2)+' N':'？',red])}
    </>
  },(f,s)=>s<3?'物块静止，先按竖直方向列式':'实际 20 N，上限 '+fmt(f/2)+' N',
  {drag:wallGraph.drag,atBuild:{2:80,3:80,4:50}})
export const roadDemand=(v:number,r=20)=>v*v/r
const road=scene('调节车速','当前速率还能保持原半径吗？','弯道半径 20 m，静摩擦因数 0.50。向心需求与摩擦上限都按单位质量计算。超过临界值时红线只是所需值。',
  '速率','m/s',[0,12,.05,4],[4,8,10,12],(v,s)=>{
    const a=roadDemand(v),held=a<=5
    return <>
      {keys(['速度方向',ink],['所需向心加速度',blue])}
      {ring(220,211,142,'#dfe8f2','none',41)}
      {repeat(40,i=>arc(220,211,142,i*PI/20,(i+.45)*PI/20,'white',3))}
      {cart(362,211,-90)}{guide(220,211,362,211)}
      {dot(220,211,6,ink)}{label(264,249,'20 m',muted,22)}
      {arrow(407,218,407,218-12*v,ink,5)}
      {arrow(362,211,362-19*a,211,held?blue:red,5)}
      {label(555,112,'单位质量',muted,22)}
      {rect(462,151,198,23,ice,'none',6)}
      {rect(462,151,26*a,23,held?blue:red,'none',6)}
      {s>=2&&<>{line(592,135,592,195,red,3)}{label(567,228,'上限 5 m/s²',red,23)}</>}
      {label(563,306,s>=3?held?'可保持':'会侧滑':'能保持吗？',held?teal:red,27)}
      {gauges(['所需向心加速度',fmt(a)+' m/s²',blue],['临界速率',s>=3?'10 m/s':'？',red])}
    </>
  },(v,s)=>s<3?'比较向心需求与摩擦上限':v>10?'所需摩擦力超过了上限':'可以保持给定半径',
  {drag:([,y])=>(218-y)/12,atBuild:{2:8,3:10}})

export const forces: Instrument[] = [
  slope(false),attraction(false),heightField,forceKinds,unification,contact,hooke,
  pull(8),pull(9),pull(10),pull(11),ramp,wrap(false),arcSegment(false),arcSegment(true),
  wrap(true),wall,road,slope(true),
]
