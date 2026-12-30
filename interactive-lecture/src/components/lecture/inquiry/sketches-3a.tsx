import {
  arrow, blue, curve, dot, guide, ice, ink, label, line, measure, mint, muted, num, path,
  rect, red, ring, rule, teal, trace,
} from '../teaching/figures/kit'
import { along, series } from './graphs'
import type { Sketches } from './sketch'

const pct=(v:number)=>num(100*v)+'%'

// A given cylinder can be followed in transverse and longitudinal sections.
// Both later integrands are normalized by their wall value. The area ratio
// outside r is 1−s² for |du/dr| and 1−s⁴ for the dissipation per unit radius.
function tube(s:number,step:number,power:boolean) {
  const R=131, r=R*s, cx=169, cy=254
  const plot=step>=2
  const area=step>=(power?3:2)
  const X=(v:number)=>377+280*v, Y=(v:number)=>385-262*v
  const f=(v:number)=>power?v**3:v
  return <>
    {label(cx,53,'管内横截面',ink,26)}
    {ring(cx,cy,R,ink,area?mint:ice,4)}
    {s>0 && ring(cx,cy,r,blue,area?'white':'#d3e5ff',3)}
    {line(cx,cy,cx+r,cy,blue,4)}
    {dot(cx,cy,5,ink)}
    {dot(cx+r,cy,8,blue)}
    {label(cx,439,'r / R = '+num(s),blue,25)}
    {!plot ? <>
      {label(520,53,'同一段管的纵截面',ink,25)}
      {rect(355,123,324,262,ice)}
      {!power && s>0 && rect(355,cy-r,324,2*r,'#d3e5ff')}
      {[-1,1].map(d=><g key={d}>{guide(355,cy+d*r,679,cy+d*r,blue)}</g>)}
      {line(355,123,679,123,ink,5)}{line(355,385,679,385,ink,5)}
      {guide(355,cy,679,cy)}
      {power && series(9,i=>{
        const u=(i-4)/5
        return <>{arrow(373,cy+R*u,373+105*(1-u*u),cy+R*u,blue,3,14)}
          {arrow(550,cy+R*u,550+105*(1-u*u),cy+R*u,blue,3,14)}</>
      })}
      {!power && step===0 && arrow(395,cy,624,cy,blue,5)}
      {!power && step===1 && <>
        {arrow(366,cy,366+285*s*s,cy,blue,6)}
        {[-1,1].map(d=><g key={d}>
          {arrow(657,cy+d*r,657-142.5*s*s,cy+d*r,red,6)}
        </g>)}
        {label(407,439,'压差合力',blue,24)}
        {label(612,439,'侧面阻力',red,24)}
        {label(517,478,'箭长按合力比例绘制',muted,23)}
      </>}
      {label(374,104,'p₁',blue,25)}
      {label(660,104,'p₂',blue,25)}
      {power && step===1 && <>
        {arrow(355,420,480,420,teal,4)}
        {arrow(679,420,592,420,red,4)}
        {label(419,466,'压力做正功',teal,23)}{label(619,466,'压力做负功',red,23)}
      </>}
      {step===0 && measure(355,679,436,'L')}
    </> : <>
      {label(519,53,power?'每单位半径的耗散':'速率梯度的大小',ink,25)}
      {label(519,89,'以管壁处的值为 1',muted,23)}
      {area && s<1 && path(trace(v=>[X(v),Y(f(v))],s,1,80)+' L657 385 L'+X(s)+' 385 Z','none',0,mint)}
      {line(377,123,657,123,rule,2,'7 8')}
      {arrow(377,385,690,385,ink,2.4,14)}
      {arrow(377,385,377,104,ink,2.4,14)}
      {label(358,131,1,muted,23)}{label(358,393,0,muted,23)}
      {label(377,427,'0',muted,23)}
      {label(657,427,'1',muted,23)}
      {label(517,427,'r / R',ink,25)}
      {guide(X(s),123,X(s),385,teal)}
      {curve(v=>[X(v),Y(f(v))],0,1,blue,4)}
      {dot(X(s),Y(f(s)),8,blue)}
    </>}
    {area && label(521,480,power?'阴影对应外环耗散':'阴影面积正比于流速',teal,23)}
  </>
}
// The right pane switches from a longitudinal section to a graph. The
// radius is a vertical distance in the section and an abscissa afterwards.
const radiusDrag=(x:number,y:number,_previous:number,step:number)=>
  x<330?Math.hypot(x-169,y-254)/131:step<2?Math.abs(y-254)/131:(x-377)/280
const profileScale=(viscous:boolean,offset:number)=>1.91*(viscous?2*(1-offset**2):1)

// Direct iterations retain full precision. The tangent multiplier at j
// applies to j → j+1, while the finite-time average uses 0,…,j−1.
function orbit(x0:number) {
  const x=[x0]
  for(let i=0;i<24;i++)x.push(4*x[i]*(1-x[i]))
  return x
}
const a=orbit(.2), b=orbit(.200001)
const slope=(i:number)=>4*(1-2*a[i])
const meanLog=(j:number)=>a.slice(0,j).reduce((sum,_,i)=>sum+Math.log(Math.abs(slope(i))),0)/j
function mapPlot(j:number,step:number,error:boolean) {
  const end=error?20:24
  const X=(n:number)=>95+548*n/end
  const Y=(v:number)=>378-273*v
  const logY=(v:number)=>Y(1+Math.log10(v)/7)
  const stop=step===0?0:j
  const threshold=Math.log2(1e4)
  return <>
    {label(74,47,error?'偏差绝对值（对数刻度）':'两条轨迹的取值',ink,25,'start')}
    {label(672,47,error?'初差 10⁻⁶':'同一更新规则',muted,24,'end')}
    {(error?[['10⁻⁶',1/7],['10⁻⁴',3/7],['10⁻²',5/7],['1',1]] as const
        :[['0',0],['0.5',.5],['1',1]] as const).map(([t,h])=><g key={t}>
      {line(95,Y(h),655,Y(h),error && step>=3 && h===5/7?red:rule,2,'6 8')}
      {label(79,Y(h)+8,t,muted,23,'end')}
    </g>)}
    {arrow(95,378,680,378,ink,2.5,16)}
    {arrow(95,378,95,76,ink,2.5,16)}
    {series(1+end/4,i=><>{line(X(i*4),378,X(i*4),386,ink,2)}{label(X(i*4),416,4*i,muted,23)}</>)}
    {label(683,416,'j',ink,26)}
    {guide(X(j),90,X(j),378,teal)}
    {error && step>=3 && <>
      {line(X(0),logY(1e-6),X(threshold),logY(.01),teal,4,'9 6')}
      {dot(X(threshold),logY(.01),8,red)}
    </>}
    {series(stop+1,i=>{
      const top=(n:number)=>error?logY(Math.abs(b[n]-a[n])):Y(a[n])
      return <>
        {i>0 && line(X(i-1),top(i-1),X(i),top(i),blue,3.5)}
        {!error && i>0 && line(X(i-1),Y(b[i-1]),X(i),Y(b[i]),red,3,'6 7')}
        {dot(X(i),top(i),6,blue)}
        {!error && ring(X(i),Y(b[i]),8,red,'none',2.3)}
      </>
    })}
    {!error && <>
      {dot(137,464,6,blue)}{label(157,473,'初值 0.2',blue,24,'start')}
      {ring(388,464,8,red)}{label(408,473,'初值 0.200001',red,24,'start')}
    </>}
    {error && step<3 && label(360,473,step===0?'先判断前两步的偏差方向':'蓝点表示实际偏差的绝对值',blue,24)}
    {error && step>=3 && <>
      {label(151,474,'实线　实际偏差',blue,24)}{label(498,474,'虚线　每步加倍的估计',teal,24)}
    </>}
  </>
}

export const flow:Sketches={
  'td-c03-s01/6':{
    input:['薄层高度 z/L',''],range:[.1,.9,.05],start:.5,marks:[.1,.5,.9],
    drag:(_,y)=>(386-y)/282,
    draw(s,step){
      const y=386-282*s
      return <>
        {label(142,58,'上板',ink,25)}{arrow(199,50,409,50,blue,5)}
        {label(440,58,'U',blue,27)}
        {rect(103,104,543,282,ice)}
        {line(103,104,646,104,ink,8)}{line(103,386,646,386,ink,8)}
        {arrow(76,386,76,78,muted,2.6,14)}{label(56,75,'z',ink,25)}
        {label(56,112,'L',muted,24)}{label(56,394,'0',muted,24)}
        {rect(127,y-10,195,20,mint,teal,2,2)}
        {line(76,y,121,y,teal,3)}
        {guide(324,y,636,y,teal)}
        {step>0 && <>
          {arrow(207,y-11,309,y-11,red,5,17)}
          {arrow(242,y+11,140,y+11,red,5,17)}
        </>}
        {step>=2 && <>
          {line(391,386,391,104,muted,2)}
          {line(391,386,601,104,blue,4)}
          {series(7,i=>arrow(391,386-282*(i+1)/8,391+210*(i+1)/8,386-282*(i+1)/8,blue,3,13))}
          {dot(391+210*s,y,9,teal)}
        </>}
        {step>=3 && <>{dot(391,386,7,blue)}{dot(601,104,7,blue)}</>}
        {label(130,444,'下板静止',ink,25,'start')}
        {label(633,444,step>=2?'蓝线为速度剖面':step===1?'红箭头表示剪力':'沿板没有压差',step>=2?blue:step===1?red:muted,24,'end')}
      </>
    },
    read:(s,step)=>step===0?'移动薄层，预判上下两面怎样受力':step===1?'两面剪力等大反向':step===2?'黏度均匀，速度梯度处处相同':'无滑移，薄层流速为上板速度的 '+pct(s),
  },
  'td-c03-s01/14':{
    input:['半径比 r/R',''],range:[0,1,.02],start:.5,marks:[0,.5,1],drag:radiusDrag,
    draw:(s,step)=>tube(s,step,false),
    read:(s,step)=>step===0?'压差作用在端面，黏力作用在哪里？':step===1?'剪应力大小为管壁处的 '+pct(s):
      step===2?'从管壁向内积，注意积分方向':'局部速度为中心速度的 '+pct(1-s*s),
  },
  'td-c03-s01/17':{
    input:['内边界 r/R',''],range:[0,1,.02],start:.5,marks:[0,.5,1],drag:radiusDrag,
    draw:(s,step)=>tube(s,step,true),
    read:(s,step)=>step===0?'两端速度剖面相同，比较压力功':step===1?'流向向右，出口压力向左':step===2?'梯度平方乘以环周长，正比于 r³':'外环耗散占全管的 '+pct(1-s**4),
  },
  'td-c03-s01/20':{
    input:['速度尺度 U','mm/s'],range:[.5,3,.1],start:1,marks:[.5,1,3],
    drag(x,y,_,step){
      if(step>0 && y>=293){
        const scale=Math.max(0,x-172)/47
        return y<394 || step===1 ? Math.sqrt(scale) : scale
      }
      return x<500?(x-172)/91:(x-538)/45.5
    },
    draw(u,step){
      return <>
        {label(360,45,'示例　ρ = 1000 kg/m³　η = 1 mPa·s',ink,25)}
        {line(83,148,679,148,rule,3,'9 7')}
        {dot(172,148,12,teal)}{dot(538,148,12,teal)}
        {arrow(172,148,172+91*u,148,blue,5)}
        {arrow(538,148,538+45.5*u,148,blue,5)}
        {label(163,115,'U',blue,24)}
        {label(527,115,'U/2',blue,24)}
        {measure(172,538,206,'L = 1 mm',ink,true)}
        {step===0 && label(360,350,'速度加倍，走过同样距离需要多久？',ink,26)}
        {step>=1 && <>
          {label(360,298,'单位体积的力　量级估算 / (N/m³)',muted,24)}
          {series(step===1?1:2,i=>{
            const v=i?u:u*u,c=i?teal:blue,y=357+74*i
            return <>
              {label(139,y+8,i?'黏性项':'惯性项',c,25,'end')}
              {rect(172,y-14,47*v,28,c)}
              {label(185+47*v,y+9,num(v),c,25,'start')}
            </>
          })}
          {line(172,329,172,464,muted,2)}
        </>}
      </>
    },
    read:(u,step)=>step===0?'箭头表示两处流速，长度尺度固定':step===1?'时间尺度约 '+num(1/u,3)+' s':step===2?'速度加倍，两条色带各增至几倍？':'Re = '+num(u)+'，只比较两项的量级',
  },
  'td-c03-s01/28':{
    input:['平均流速','mm/s'],range:[10,50,1],start:25,marks:[10,25,50],
    drag(x,y){
      const offset=Math.min(2,Math.round(3*Math.abs(y-336)/35))/3
      return (x-(x<400?181:423))/profileScale(y>246,offset)
    },
    draw(u,step){
      // For the illustrated straight pipe Δp = 8ηLU/R², U in mm/s.
      const drop=32*u
      return <>
        {label(360,40,'水平等径管　L = 1 m　R = 0.50 mm',ink,25)}
        {series(2,i=>{
          const y=151+185*i, show=step>=i+2, c=i?teal:blue
          return <>
            {label(33,y+8,i?'黏性':'理想',c,26,'start')}
            {rect(140,y-35,523,70,i?mint:ice)}
            {line(140,y-35,663,y-35,ink,4)}
            {line(140,y+35,663,y+35,ink,4)}
            {series(2,k=>{
              const x=181+242*k
              return <>
                {series(5,l=>{
                  const t=(l-2)/3
                  return arrow(x,y+35*t,x+u*profileScale(!!i,t),y+35*t,c,3,11)
                })}
                {label(x+58,y-53,show?num(102-i*k*drop/1000,6)+' kPa':k?'p₂':'p₁',c,24)}
              </>
            })}
            {!i && step===1 && <>
              {rect(332,y-17,42,34,'white',blue,1,2)}
              {arrow(292,y,330,y,red,4,13)}
              {arrow(414,y,376,y,red,4,13)}
              {label(401,y+74,'沿流线取一小段，比较两端压力',red,24)}
            </>}
            {show && label(401,y+74,i?'压降 '+drop+' Pa':'沿流线比较，两端等压',c,24)}
          </>
        })}
        {label(360,478,'示例　黏性液体 η = 1 mPa·s，充分发展层流',muted,23)}
      </>
    },
    read:(u,step)=>step<2?'两端同高，沿一条流线比较速度':step===2?'理想流体维持流动需要压差吗？':'黏性耗散功率 '+num(32*u*Math.PI*.25*u/1000,3)+' μW',
  },
  'td-c03-s01/31':{
    input:['迭代步数 j',''],range:[1,24,1],start:1,at:{2:1,3:18,4:24},marks:[1,12,24],
    drag:along(0,24,95,643),
    draw:(j,step)=>mapPlot(j,step,false),
    read:(j,step)=>step===0?'把初值放得很近，轨迹会一直重合吗？':step===1?'第 '+j+' 步，比较同一规则下的两个点':
      step===2?'第 '+j+' 步的局部导数 '+num(slope(j-1),4):'前 '+j+' 步平均对数增长率 '+num(meanLog(j),4),
  },
  'td-c03-s01/32':{
    input:['迭代步数 j',''],range:[1,20,1],start:2,at:{2:10,3:14,4:18},marks:[1,2,14],
    drag:along(0,20,95,643),
    draw:(j,step)=>mapPlot(j,step,true),
    read:(j,step)=>{
      if(step===0)return '起点相差百万分之一，何时会反号？'
      const delta=b[j]-a[j]
      if(step===1 && j<=2)return '第 '+j+' 步，偏差约 '+num(delta*1e6,3)+' × 10⁻⁶'
      return '第 '+j+' 步，偏差'+(step===1?' '+num(delta,3):'绝对值 '+num(Math.abs(delta),3))
    },
  },
}
