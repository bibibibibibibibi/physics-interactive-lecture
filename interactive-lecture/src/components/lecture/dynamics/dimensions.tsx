import {
  blue, teal, red, ink, muted, ice, mint, rule, PI, sqrt, sin, cos, atan2,
  arrow, line, guide, rect, label, dot, measure, ring, curve, arc, repeat,
} from '../teaching/figures/kit'
import { type Instrument, scene, horizontal, fmt, result, rail } from '../kinematics/instruments'
import { gauges, keys, ticks, bob, tabs, select, cord, globe, trolley } from './apparatus'

// Use g=π² m/s² for a one-second reference pendulum. This makes the
// period comparisons exact within the stated small-amplitude model.
export const pendulumPeriod=(length:number,g=PI*PI)=>2*PI*sqrt(length/g)
function pair(compare=false) {
  return scene(compare?'改变摆长':'同时释放',compare?'摆长变成几倍，周期才会加倍？':'两只摆各摆了几次？',
    compare?'甲长 0.25 m，调节乙的长度，比较各自的周期。两只摆在同一地点做小角度振动。':
    '两只摆从相同小角度出发。以短摆的周期为时间单位，拖动时间，观察哪一个先回到出发点。',
    compare?'摆长比':'经过周期',compare?'倍':'T₁',compare?[1,4,.01,1]:[0,2,.01,0],
    compare?[1,2.25,4]:[0,.5,1,2],(v,s)=>{
      const k=compare?v:4,t=compare?1:v
      return <>
        {keys(['甲　0.25 m',blue],['乙　'+fmt(k/4,3)+' m',teal])}
        {line(74,82,646,82,ink,6)}
        {repeat(2,i=>{
          const x=188+334*i,r=i?k:1,l=58*r,n=t/sqrt(r),a=.17*cos(2*PI*n),c=i?teal:blue
          const X=x+l*sin(a),Y=84+l*cos(a)
          return <>
            {guide(x,83,x,336)}
            {arc(x,84,l,-PI/2-.17,-PI/2+.17,c,3)}
            {cord(x,84,X,Y)}{dot(x,84,7,ink)}{bob(X,Y,14,c)}
            {line(x-64,85,x-64,84+l,muted,2)}
            {line(x-72,84+l,x-56,84+l,muted,2)}
            {label(x-80,96+l/2,i?'ℓ₂':'ℓ₁',muted,24,'end')}
            {line(x-114,353,x+114,353,rule,10)}
            {line(x-114,353,x-114+114*n,353,c,10)}
            {repeat(3,j=>line(x-114+j*114,344,x-114+j*114,362,ink,2))}
          </>
        })}
        {compare?gauges(['两摆的摆长比',fmt(k)+' 倍',blue],['两摆的周期比',s<2?'？':fmt(sqrt(k))+' 倍',teal]):
          gauges(['甲完成',fmt(t)+' 个周期',blue],['乙完成',fmt(t/2)+' 个周期',teal])}
      </>
    },(v,s)=>compare?s<2?'比较短摆摆完一个周期时两摆的位置':'周期比 = '+fmt(sqrt(v)):'短摆经过 '+fmt(v)+' 个周期，长摆经过 '+fmt(v/2)+' 个周期',
    compare?{drag:([,y])=>(y-84)/58,atBuild:{2:2,3:4,4:4}}:
      {drag:horizontal(74,228,0,2),numbers:['出发','半周期','一周期','两周期']})
}
const scales=['米','分米','厘米']
const ruler=scene('换尺子','同一段长度，数字为什么变了？','选择每一小格代表的单位。尺子两端不动，只改变相邻刻线的间距。','长度单位','',[0,2,1,0],[0,1,2],
  v=>{
    const i=Math.round(v),n=Math.pow(10,i)
    return <>
      {tabs(i,scales,0)}{measure(72,648,158,'固定的两点',blue)}
      {rect(63,208,594,105,'#e7f2fd',muted,7,2)}
      {repeat(n+1,j=>{
        const major=n===100?j%10===0:true
        return <>
          {line(72+576*j/n,210,72+576*j/n,major?259:230,major?ink:muted,major?3:1.7)}
          {major&&label(72+576*j/n,294,String(j),blue,n===100?20:25)}
        </>
      })}
      {[72,648].map(x=><g key={x}>{guide(x,161,x,209)}{dot(x,209,6,red)}</g>)}
      {label(360,359,'相邻刻线之间是 1 '+scales[i],muted,25)}
      {gauges(['单位长度',fmt(1/n)+' m',teal],['读数',n+' '+scales[i],blue])}
    </>},v=>'1 米 = 10 分米 = 100 厘米　·　当前用'+scales[Math.round(v)],{...select(scales,0),atBuild:{2:2,3:0}})
const standards=['秒','米','千克']
const definitions=scene('换基准','从哪个常量得到哪个单位？','依次查看频率、光速和普朗克常量怎样关联基本单位。图中振荡与飞行时间均作示意。',
  '基本单位','',[1,3,1,1],[1,2,3],(v,_s,j,z)=>{
    const n=Math.round(v)
    return <>
      {tabs(n,standards)}
      {n===1?<>{label(360,127,'铯 133　·　计数稳定的周期',ink,26)}
        {line(64,238,655,238,rule,2)}
        {curve(t=>[66+585*t,238-67*sin(14*PI*t)],0,1,blue,4,320)}
        {repeat(8,i=>guide(66+i*585/7,165,66+i*585/7,324,muted))}
        {measure(66+585*2/7,66+585*3/7,336,'',teal)}
        {gauges(['每秒的周期数','9 192 631 770',blue],['定义','秒　s',teal])}</>:n===2?<>{label(360,129,'真空中的光脉冲',ink,27)}
        {rect(65,211,49,65,blue,ink,4)}{rect(608,192,33,105,muted,ink,4)}
        {line(114,244,607,244,'#c2e5db',12)}
        {arrow(114,244,607,244,teal,4)}
        {dot(136+(j?Math.min(z*.48,1):.65)*440,244,10,red)}{measure(114,608,332,'1 m',blue,true)}
        {gauges(['真空光速','299 792 458 m/s',teal],['光走一米','约 3.34 ns',blue])}</>:
        <>
          {label(360,130,'普朗克常量的单位',muted,26)}
          {label(360,204,'J·s   =   kg · m² / s',ink,42)}
          {frameTerm(236,241,106,'千克',blue)}{frameTerm(364,241,106,'米',teal)}{frameTerm(493,241,90,'秒',teal)}
          {arrow(430,319,298,319,muted,3)}
          {label(360,396,'米和秒已定',teal,28)}
          {label(360,449,'再固定 h 的数值，确定千克',blue,26)}
        </>}
    </>
  },v=>['周期给出时间','路程等于光速乘时间','1 J·s = 1 kg·m²/s'][Math.round(v)-1],
  {...select(standards),atBuild:{2:2,3:3}})
function frameTerm(x:number,y:number,w:number,t:string,c:string){
  return <g>{rect(x,y,w,54,c===teal?mint:ice,c,9,2)}{label(x+w/2,y+36,t,c,26)}</g>
}
const radian=scene('改变半径','圆的大小会影响角度吗？','从圆心向外拖动，保持两条射线固定，比较弧长和半径。用弧度表示，一弧度对应的弧长恰好等于半径。',
  '半径','m',[.5,2,.01,1],[.5,1,2],(r,s)=>{
    const l=r*154
    return <>
      {label(42,49,'同一个圆心角',ink,27,'start')}
      {line(121,348,536,348,muted)}{line(121,348,121+350*cos(1),348-350*sin(1),muted)}
      {arc(121,348,154,0,1,rule,3)}
      {arc(121,348,l,0,1,teal,8)}
      {line(121,348,121+l,348,blue,7)}
      {dot(121,348,6,ink)}{dot(121+l,348,8,blue)}
      {arc(121,348,39,0,1,red,3)}{label(175,322,'θ',red,24)}
      {label(145+l*cos(.5),344-l*sin(.5),'s',teal,28)}
      {label(121+l*.5,378,'r',blue,26)}
      {label(569,110,'弧长 ÷ 半径',muted,23)}
      {label(569,155,s===1?'？':'1',red,36)}
      {s>=3&&label(568,221,'1 rad ≈ 57.3°',ink,24)}
      {gauges(['半径 r',fmt(r)+' m',blue],['弧长 s',fmt(r)+' m',teal])}
    </>
  },(v,s)=>s===1?'弧长 '+fmt(v)+' m':fmt(v)+' ÷ '+fmt(v)+' = 1 rad',
  {drag:([x,y])=>Math.hypot(x-121,348-y)/154})
const derived=scene('推车做功','时间多一倍，做功多几倍？','小车从静止出发，合力恒为 4 N。拖动小车，比较加速过程中的速率、位移和做功。',
  '时间','s',[0,2,.01,0],[0,1,2],(t,s)=>{
    const x=103+118*t*t
    return <>
      {keys(['位移',muted],['瞬时速度',blue],['合力',teal])}
      {rail(48,264,629)}{ticks(103,300,472,4,'m')}
      {t>0&&measure(103,x,115,t>.65?fmt(t*t)+' m':'',muted)}
      {trolley(x,264)}{arrow(x,178,x+24*t*2,178,blue,5)}
      {s>=2&&arrow(x+44,228,x+105,228,teal,5)}
      {gauges(['速率',fmt(2*t)+' m/s',blue],['合力',s>1?'4 N':'？',teal],['合力的功',s>2?fmt(4*t*t)+' J':'？',red])}
    </>
  },(t,s)=>s<3?result('x',t*t,'m'):result('W',4*t*t,'J'),{drag:([x])=>sqrt(Math.max(0,(x-103)/118))})
function scientificValue(exponent:number) {
  const decade=Math.floor(+exponent.toFixed(5))
  const factor=fmt(10**(exponent-decade),2)
  const power=String(decade).replace(/./g,c=>'⁰¹²³⁴⁵⁶⁷⁸⁹⁻'['0123456789-'.indexOf(c)])
  if(decade===0)return factor
  return factor==='1'?'10'+power:'≈ '+factor+' × 10'+power
}
function scale(length:boolean){
  const lo=length?-16:-26,hi=length?8:9,X=(n:number)=>70+573*(n-lo)/(hi-lo)
  const data:[number,string,string][]=length?[[-15,'质子',teal],[-10,'原子',blue],[6.8,'地球',red]]:
    [[-25,'粒子寿命',teal],[0,'脉搏间隔',blue],[7.5,'一年',red]]
  return scene(length?'跨越尺度':'读时间轴',length?'五格差多少倍？':'横坐标为零代表什么？',
    length?'每往右一格代表长度乘十。移动游标读出半径，图标大小不按比例。':
    '向左一格代表缩短到十分之一。轴上的零对应一秒，负的指数表示比一秒更短的时间。',
    '指数','',[lo,hi,.1,length?-10:0],data.map(d=>d[0]),
    (u,s)=>{
      const linear=!length&&s===1
      return <>
        {label(38,47,linear?'先试线性刻度':length?'半径 / m　·　对数刻度':'时间 / s　·　对数刻度',ink,26,'start')}
        {linear?<>{tape()}
          {label(360,319,'若把一秒画成一厘米',muted,25)}
          {label(360,371,'一年约需 320 km',blue,30)}</>:<>
          {line(70,278,643,278,ink,3)}
          {repeat(hi-lo+1,i=><>
            {line(X(i+lo),278,X(i+lo),(i+lo)%5===0?298:289,muted,2)}
            {(i+lo)%5===0&&label(X(i+lo),326,fmt(i+lo),muted,22)}
          </>)}
          {data.map(([t,k,c],j)=>{
            const x=X(t)
            return <g key={k}>
              {guide(x,184,x,270,c)}{dot(x,278,7,c)}
              {label(x,122,k,c,23)}
              {length?(j===2?globe(x,163,24):<>
                {ring(x,163,22,c,ice)}
                {j===1?dot(x,163,6,c):repeat(3,i=>dot(x+10*cos(i*PI*2/3),163+10*sin(i*PI*2/3),6,c))}
              </>):<>{ring(x,163,21,c,'white')}{line(x,163,x,150,c)}{line(x,163,x+11,169,c)}</>}
            </g>
          })}
          {arrow(X(u),371,X(u),333,ink,4,14)}
          {gauges(['指数 x',fmt(u,1),blue],['实际'+(length?'长度':'时间'),scientificValue(u)+' '+(length?'m':'s'),teal])}
        </>}
      </>
    },u=>'与 1 '+(length?'m':'s')+(u===0?' 相同':u<0?' 相比小 '+fmt(-u,1)+' 个数量级':' 相比大 '+fmt(u,1)+' 个数量级'),
    {drag:horizontal(70,573,lo,hi),numbers:data.map(d=>d[1])})
}
function tape() {
  return <>
    {rect(66,144,588,67,ice,muted,4,2)}
    {repeat(39,i=>line(69+i*15.3,144,69+i*15.3,i%5===0?185:164,muted,2))}
    {label(68,251,'0 s',muted,22)}
    {label(651,251,'约 3.2 × 10⁷ s',blue,23,'end')}
    {dot(69,143,6,teal)}{label(70,114,'1 s',teal,26,'start')}
  </>
}

const speed=scene('改变读数','怎样换单位而不改变速度？','同一辆小车做匀速直线运动。比较两把标尺和两个速度表，追踪每秒向前走过的距离。',
  '时间','s',[0,2,.01,0],[0,1,2],(v,s)=>{
    const x=85+26*v*10
    return <>
      {keys(['距离用米',blue],['距离用千米',teal])}
      {trolley(x,152)}{rail(40,153,640)}
      {ticks(85,189,520,4,'m',0,5)}
      {guide(x,158,x,308,red)}
      {ticks(85,297,520,4,'km',0,.005)}
      {dot(x,189,7,blue)}{dot(x,297,7,teal)}
      {label(360,375,'相同的位移，读数单位不同',muted,23)}
      {gauges(['按秒读',s===1?'？':'10 m/s',blue],['按小时读','36 km/h',teal])}
    </>
  },t=>fmt(t,2)+' s 内移动 '+fmt(10*t)+' m',{drag:horizontal(85,520,0,2)})
const revolve=scene('沿圆移动','角速度和速率，哪个含有长度？','小球质量 1 kg，沿半径 2 m 的圆周匀速运动，角速度 1 rad/s。拖动圆弧，观察速度方向与合力方向。',
  '时间','s',[0,2,.01,0],[0,1,2],(t,s)=>{
    const a=t,x=224+145*cos(a),y=234-145*sin(a)
    return <>
      {ring(224,234,145,rule)}
      {arc(224,234,145,0,a,blue,6)}
      {guide(224,234,369,234)}{line(224,234,x,y,muted)}
      {s>=2&&arc(224,234,51,0,a,teal,3)}
      {s>=3&&arrow(x,y,x-95*cos(a),y+95*sin(a),red)}
      {arrow(x,y,x-94*sin(a),y-94*cos(a),blue)}
      {dot(224,234,6,ink)}{bob(x,y,12)}
      {label(544,80,'速率 v',blue,24)}{label(544,123,'2 m/s',blue,28)}
      {s>=2&&<>{label(544,204,'角速度 ω',teal,24)}{label(544,246,'1 rad/s',teal,28)}</>}
      {s>=3&&<>{label(544,320,'内向合力',red,24)}{label(544,361,'2 N',red,28)}</>}
      {gauges(['弧长',fmt(2*t)+' m',blue],['转角',s>=2?fmt(t)+' rad':'？',teal])}
    </>
  },t=>'弧长 '+fmt(t*2)+' m，转角 '+fmt(t)+' rad',
  {drag:([x,y])=>atan2(Math.max(0,234-y),x-224)})
export const gravityRatio=(r:number)=>1/(r*r)
export function attraction(units:boolean){
  return scene('移动两球',units?'怎样让距离和力互相抵消？':'距离加倍，哪个力变得更小？',
    '水平拖动任一球，保持两者质量不变。箭头表示两物体受到的力，球心间距以最小设置为单位。',
    '间距比','',[1,3,.01,1],[1,2,3],(r,s)=>{
      const d=gravityRatio(r),x=360-87*r,u=360+87*r
      return <>
        {keys(['球 1',blue],['球 2',teal],['相互引力',red])}
        {measure(x,u,128,fmt(r)+' r₀',muted)}
        {guide(x,138,x,250)}{guide(u,138,u,250)}
        {line(68,253,651,253,rule,2,'5 10')}
        {bob(x,253,32,blue)}{bob(u,253,47,teal)}
        {arrow(x,253,x+83*d,253,red,5,16)}{arrow(u,253,u-83*d,253,red,5,16)}
        {dot(x,253,4,ink)}{dot(u,253,4,ink)}
        {label(x,338,'m₁',blue,27)}{label(u,338,'m₂',teal,27)}
        {gauges(['引力比 F / F₀',fmt(d,3),red],units?
          ['乘间距比的平方',s>=2?'1':'？',teal]:['两边的引力大小','始终相等',teal])}
      </>
    },(v,s)=>units&&s>1?'F 与 r² 的乘积不变':'引力约为原来的 '+fmt(gravityRatio(v),3)+' 倍',
    {drag:([x])=>Math.abs(360-x)/87})
}
export const shear=(u:number)=>({speed:u,gradient:u/.01,force:.2*.05*u/.01})
const viscosity=scene('移动上板','上板移得更快，拉力多大？','取黏度 0.20 Pa·s，板间距 1 cm，面积 0.05 m²。拖动上板的速度箭头，比较不同高度处液体的速度。',
  '上板速率','m/s',[.1,2,.01,1],[.5,1,2],(u,s)=>{
    const f=shear(u)
    return <>
      {keys(['水平拉力',red],['液体的速度',blue])}
      {rect(113,110,453,222,'#e1f0fc')}
      {rect(80,86,520,25,muted,ink,6,2)}
      {rect(80,332,520,25,muted,ink,6,2)}
      {arrow(236,98,236+148*u,98,red,6)}
      {line(81,111,81,332,teal)}{line(70,111,92,111,teal)}{line(70,332,92,332,teal)}
      {label(56,230,'z',teal,26)}
      {guide(236,324,236,119)}
      {s>1&&<>
        {guide(236,332,236+148*u,111,teal)}
        {repeat(6,i=>arrow(236,332-31.57*(i+1),236+148*u*(i+1)/7,332-31.57*(i+1),blue,4.3,14))}
      </>}
      {label(626,230,'线性',teal,23)}{label(626,262,'剪切',teal,23)}
      {gauges(['上板速率',fmt(u)+' m/s',blue],['所需拉力',fmt(f.force)+' N',red],['速度梯度',s>=2?fmt(f.gradient)+' s⁻¹':'？',teal])}
    </>
  },(v,s)=>s>=4?'动力黏度恒为 0.20 Pa·s':result('F',shear(v).force,'N'),
  {drag:([x])=>(x-236)/148})
export const dimensions: Instrument[] = [
  pair(),ruler,definitions,radian,derived,scale(false),scale(true),speed,revolve,attraction(true),viscosity,pair(true),
]
