import { type Model, blue, teal, muted, ink, red, rule, ice, mint, num, arrow, line, label, dot, guide, ring, rect, repeat, curve, path, poly } from '../teaching/figures/kit'

type Param = (x:number)=>number
type Draw = NonNullable<Model['draw']>
const {sin,cos,PI,sqrt,abs}=Math
const n=(v:number)=>Number.isSafeInteger(v)?String(v):num(v,4)
const cells=(a:number,b:number,u:string,v:string)=><>
  {label(185,435,u,blue,25)}{label(535,435,v,teal,25)}
  {label(185,481,n(a),blue,31)}{label(535,481,n(b),teal,31)}
</>
function scene(model:string,x:string,step:number,stops:number[],draw:Draw,fn:Param,y:string,start=stops[0],discrete=false):Partial<Model>{
  return {model,x,step,min:stops[0],max:stops.at(-1)!,start,stops,draw,fn,y,discrete,
    presets:stops.slice(0,5).map(v=>[v,n(v)]),tourSeconds:9}
}

// A cursor reads a physical value on the graph. Keep the scale fixed during
// the sweep, including endpoints and the zero line for signed quantities.
function scan(model:string,x:string,step:number,stops:number[],y:string,fn:Param,start=stops[0],discrete=false):Partial<Model>{
  const a=stops[0], b=stops.at(-1)!
  const values=Array.from({length:discrete?Math.round((b-a)/step)+1:301},(_,i)=>a+i*(discrete?step:(b-a)/300))
  const data=values.map(fn), lo=Math.min(...data,0),hi=Math.max(...data,0)
  const X=(u:number)=>124+522*(u-a)/(b-a), Y=(v:number)=>352-249*(v-lo)/(hi-lo||1)
  const draw:Draw=v=><>
    {label(360,45,y+'   '+n(fn(v)),blue,31)}
    {[lo,hi,...(lo<0&&hi>0?[0]:[])].map(t=><g key={t}>
      {guide(124,Y(t),648,Y(t),rule)}{label(107,Y(t)+8,n(t),muted,22,'end')}
    </g>)}
    {line(124,88,124,352,ink,2)}{line(124,Y(0),664,Y(0),ink,2)}
    {discrete?repeat(values.length,i=>{
      const u=values[i]
      return <>{line(X(u),Y(0),X(u),Y(fn(u)),u===v?blue:rule,9)}{dot(X(u),Y(fn(u)),7,teal)}</>
    }):curve(u=>[X(u),Y(fn(u))],a,b,teal,5,240)}
    {guide(X(v),Y(fn(v)),X(v),352,blue)}{dot(X(v),Y(fn(v)),10,blue)}
    {label(124,391,n(a),muted,24)}{label(646,391,n(b),muted,24)}
    {label(360,464,x+'   '+n(v),ink,28)}
  </>
  return {...scene(model,x,step,stops,draw,fn,y,start,discrete),reading:v=>y+'　'+n(fn(v)),drag:([u])=>a+(u-124)/522*(b-a)}
}
const gamma=(b:number)=>1/sqrt(1-b*b)
const rad=PI/180
const t=[0,1,2,3,4]
const half=[0,.25,.5,.75,1]
const spoke=(a:number,r:number)=>[350+r*cos(a),215-r*sin(a)] as const

// Exact midpoint rule with the moment of each finite slice about its own centre.
const rodMoment=(count:number)=>repeatSum(count,i=>(((i+.5)/count-.5)**2)/count)
function repeatSum(count:number,term:Param){
  let sum=0
  for(let i=0;i<count;i++)sum+=term(i)
  return sum
}
function catalog(x:string,model:string,names:string[],rows:string[][]):Partial<Model> {
  const ix=names.map((_,i)=>i)
  return {x,model,min:0,max:ix.length-1,start:0,step:1,stops:ix,presets:names.map((a,i)=>[i,a]),
    format:i=>names[i],discrete:true,
    draw:v=><>
      {label(360,67,names[v],ink,36)}
      {repeat(rows[v].length,j=>{
        const [a,b]=rows[v][j].split('：'), y=147+87*j
        return <>{rect(37,y-47,646,77,j%2?mint:ice,'none',12)}
          {label(159,y+3,a,j%2?teal:blue,26)}{label(452,y+3,b,ink,26)}
        </>
      })}
    </>}
}

export const experiments:Record<string,Partial<Model>>={
  components:scene('在三维直角坐标中令 C = A + k B，逐个坐标相加。','倍率 k',.05,[-1,0,1],v=>{
    const c=[3-v,2+4*v,-1+2*v]
    return <>
      {label(360,50,'A + k B',ink,35)}
      {repeat(3,j=>{
        const y=127+99*j
        return <>{label(46,y+9,'xyz'[j],muted,29)}
          {guide(101,y,632,y)}{guide(268,y-40,268,y+40)}
          {line(268,y,268+c[j]*55,y,blue,13)}{dot(268+c[j]*55,y,8,teal)}
          {label(666,y+9,n(c[j]),blue,28)}
        </>
      })}
      {label(360,451,'模长   '+n(Math.hypot(...c)),teal,32)}
    </>
  },v=>Math.hypot(3-v,2+4*v,-1+2*v),'合矢量模长',1),
  productRule:scan('标量和矢量的 x 分量都等于 t，乘积是 t²。','时间 t',.02,t,'乘积的导数',v=>2*v),
  translation:scene('刚体沿曲线平动，两点间的连线始终水平。','路径参数 θ / °',1,[0,45,90,135,180],v=>{
    const a=v*rad,x=180-120*cos(a), y=322-176*sin(a)
    return <>
      {repeat(2,j=><>
        {curve(b=>[180+306*j-120*cos(b),322-176*sin(b)],0,PI,rule,4)}
        {dot(x+306*j,y,12,j?teal:blue)}
        {arrow(x+306*j,y,x+306*j+66*sin(a),y-97*cos(a),j?teal:blue,5)}
      </>)}
      {line(x,y,x+306,y,ink,5)}
      {label(360,476,'两端速度矢量相同',ink,30)}
    </>
  },v=>176*sin(v*rad),'竖直位移 / cm'),
  turnAngle:scene('沿正轴看向原点，逆时针为正。圆点朝外，叉号朝内。','有向转角 / °',1,[-180,-90,0,90,180],v=>{
    const [x,y]=spoke(v*rad,157)
    return <>
      {ring(350,215,157,rule,ice,3)}{guide(350,215,556,215)}
      {line(350,215,x,y,blue,6)}{dot(x,y,10,teal)}
      {curve(a=>[350+104*cos(a),215-104*sin(a)],0,v*rad,teal,5)}
      {ring(350,215,23,ink,'white',3)}
      {v>0?dot(350,215,7,ink):v<0?<>{line(338,203,362,227,ink,4)}{line(338,227,362,203,ink,4)}</>:null}
      {label(350,457,v===0?'参考位置':v>0?'正转角 · 朝外':'负转角 · 朝内',teal,31)}
    </>
  },v=>v*rad,'转角 / rad',90),
  rpm:scan('一圈是 2π 弧度，一分钟是 60 秒。','转速 / (转/分)',1,[0,30,60,120,180],'角速率 / (rad/s)',v=>v*PI/30,120),
  negativeSpin:scan('初始角速度 2 rad/s，角加速度恒为 −1 rad/s²。看过零前后的速率。','时间 / s',.02,t,'角速率 / (rad/s)',v=>abs(2-v)),
  constantSpin:scene('比较两条斜率相同、初始角速度不同的直线。矩形和三角形的面积之和是转角。','时间 / s',.02,t,u=>{
    const x=105+127*u, y=341-56*u
    return <>
      {label(360,46,'角速度 / (rad/s)',ink,29)}
      {rect(105,341,x-105,28,ice)}
      {poly([[105,341],[x,341],[x,y]],mint)}
      {line(105,369,658,369,ink,3)}{line(105,369,105,68,ink,3)}
      {guide(105,341,615,341,blue)}
      {line(105,341,613,117,teal,5)}{line(105,369,613,145,blue,3)}
      {guide(x,369,x,y,muted)}{dot(x,y,9,teal)}
      {label(77,349,'1',blue,24)}{label(77,121,'9',teal,24)}
      {label(632,402,'t / s',ink,24)}
      {cells(u,u*u,'矩形 / rad','三角形 / rad')}
    </>
  },u=>u+u*u,'角位移 / rad'),
  radial:scene('同一时刻取角速度 2 rad/s、角加速度 1 rad/s²。蓝色为法向，绿色为切向。','半径 / m',.01,half,r=>{
    const x=195+300*r
    return <>
      {guide(103,276,597,276)}{dot(195,276,9,ink)}
      {line(195,276,x,276,rule,5)}
      {r>0&&<>{arrow(x,276,x-248*r,276,blue,6)}{arrow(x,276,x,276-62*r,teal,6)}
        {arrow(x,276,x-248*r,276-62*r,red,4)}</>}
      {dot(x,276,8,ink)}{label(360,82,'合加速度   '+n(r*sqrt(17))+' m/s²',red,29)}
      {cells(4*r,r,'法向 / (m/s²)','切向 / (m/s²)')}
    </>
  },v=>v*sqrt(17),'合加速度 / (m/s²)',1),
  steady:scan('角速度固定为 2 rad/s，切向加速度为零。','半径 / m',.01,half,'法向加速度 / (m/s²)',r=>4*r,.5),
  couple:scene('两力均为 5 N，反向平行，合力为零。改变作用线间距。','力臂间距 / m',.01,half,r=><>
    {rect(118,151,484,134,ice,'none',12)}{dot(360,218,9,ink)}
    {arrow(360+180*r,218,360+180*r,62,blue,6)}
    {arrow(360-180*r,218,360-180*r,374,teal,6)}
    {cells(0,5*r,'合力 / N','总力矩 / (N·m)')}
  </>,r=>5*r,'力矩 / (N·m)',.75),
  internal:scene('作用力和反作用力大小为 4 N，作用线相同。左右读数取同一个矩心。','作用线高度 / m',.01,[-1,-.5,0,.5,1],r=><>
    {dot(362,221,9,ink)}{guide(362,221,362,221-134*r)}
    {guide(43,221-134*r,672,221-134*r)}
    {repeat(2,i=><>
      {arrow(202+320*i,221-134*r,82+560*i,221-134*r,i?teal:blue,5)}
      {dot(202+320*i,221-134*r,9,ink)}
    </>)}
    {cells(4*r,-4*r,'左力矩 / (N·m)','右力矩 / (N·m)')}
  </>,r=>4*r,'左力矩 / (N·m)',.5),
  slicedRod:scene('单位质量、单位长度。把每段质量暂放在中点，逐步增加分段数。','分段数',1,[1,2,4,8,32],m=><>
    {label(360,50,'中点求和与积分',ink,32)}
    {repeat(m,i=>{
      const u=(i+.5)/m-.5,x=360+590*u
      return <>{rect(x-293/m,283-752*u*u,586/m,752*u*u,ice)}
        {dot(x,283-752*u*u,5,blue)}{line(x-290/m,331,x+290/m,331,teal,13)}</>
    })}
    {guide(360,85,360,367)}{cells(rodMoment(m),1/12,'中点和','精确值')}
  </>,rodMoment,'J / (mℓ²)',4,true),
  descent:scan('下落 1 m，悬挂物 1 kg，滑轮质量忽略，g 取 10 m/s²。','桌面物质量 / kg',.05,t,'末速率 / (m/s)',m=>sqrt(20/(1+m)),2),
  pull:scan('同一重量改作恒定拉力。横坐标为悬挂物惯量与滑轮惯量之比。','mR²/J',.02,[.1,.5,1,2,4],'直接拉与悬挂的角加速度比',r=>1+r,1),
  impulse:scan('合外力矩恒为 2 N·m。角动量增量等于力矩与时间的乘积。','作用时间 / s',.02,t,'角动量增量 / (N·m·s)',v=>2*v),
  singleMomentum:scene('质量 1 kg，距原点 2 m，速率 3 m/s。从径向逆时针量到速度，取有向角。','有向角 / °',1,[-90,-45,0,45,90],u=>{
    const x=346+163*cos(u*rad),y=212-163*sin(u*rad)
    return <>
      {arrow(90,212,346,212,blue,6)}
      {guide(346,212,640,212)}
      {dot(90,212,7,ink)}{label(90,258,'O',ink,30)}
      {label(209,171,'r',blue,31)}
      {arrow(346,212,x,y,teal,6)}
      {guide(x,y,346,y,muted)}{guide(346,212,346,y,red)}
      {curve(a=>[346+56*cos(a),212-56*sin(a)],0,u*rad,red,4)}
      {dot(346,212,8,ink)}{label(x+33,y+5,'v',teal,31)}
      {cells(3*sin(u*rad),6*sin(u*rad),'切向速度 / (m/s)','Lz / (kg·m²/s)')}
    </>
  },u=>6*sin(u*rad),'轴向角动量 / (kg·m²/s)',45),
  spinPair:scene('两质点各 1 kg，距轴 1 m，逆时针转动。动量相反，角动量同向。','角速度 / (rad/s)',.02,t,w=><>
    {ring(360,218,135,rule,ice,3)}
    {repeat(2,j=><>
      {dot(225+270*j,218,12,blue)}
      {w>0&&arrow(225+270*j,218,225+270*j,218+(1-2*j)*37*w,teal,6)}
    </>)}
    {dot(360,218,7,ink)}
    {cells(2*w,w*w,'角动量 / (kg·m²/s)','动能 / J')}
  </>,v=>2*v,'轴向角动量 / (kg·m²/s)',2),
  pulse:scan('保持冲量矩 1 N·m·s 不变，比较不同碰撞时间对应的平均力矩。','碰撞时间 / ms',.1,[1,2,5,10,20],'平均力矩 / (N·m)',v=>1000/v,10),
  contraction:scan('两球对称移动，杆质量忽略，角动量保持不变。','半径比 r/r₀',.01,[.25,.5,.75,1],'角速度比 ω/ω₀',r=>1/(r*r),1),
  bug:scene('虫和杆质量相同，碰撞瞬间忽略重力的冲量矩。沿杆改变落点。','距轴比例 r/ℓ',.01,[0,.1,.25,.4,.5],u=><>
    {line(64,269,656,269,blue,14)}{dot(360,269,12,ink)}
    {arrow(360+592*u,57,360+592*u,210,teal,5)}
    {dot(360+592*u,233,17,teal)}
    {cells(1/12+u*u,u/(1/12+u*u),'J / (mℓ²)','ωℓ / v₀')}
  </>,u=>u/(1/12+u*u),'碰后 ωℓ / v₀',.25),
  crawl:scan('取 g = 10 m/s²，ω = 5 rad/s，假定此段尚未爬到杆端。','顺时针转角 / °',1,[0,15,30,45,60],'向外爬行速率 / (m/s)',a=>cos(rad*a)),
  seesaw:scan('两演员等质量，碰撞后同速，改变跳板与一人的质量比。','板与人质量比',.1,[0,1,3,6,12],'上升高度比 h′/h',m=>(3/(6+m))**2,3),
  brake:scan('制动力矩大小 3 N·m，初角速度 6 rad/s，惯量 2 kg·m²。','制动时间 / s',.02,t,'累积转角 / rad',u=>6*u-.75*u*u),
  power:scan('输出功率固定为 120 W，忽略传动损耗。','角速度 / (rad/s)',.2,[2,4,6,10,20],'输出力矩 / (N·m)',w=>120/w,6),
  embed:scan('杆质量 3 kg、长 1 m，子弹质量 0.1 kg，入射速率 20 m/s。','嵌入位置 a / m',.01,[0,.25,.5,.8,1],'碰后角速度 / (rad/s)',a=>2*a/(1+.1*a*a),.8),
  capture:scan('子弹总角动量为零，比较嵌入后附加惯量的影响。','附加惯量比 ΔJ/J',.01,half,'角速度比 ω′/ω',v=>1/(1+v)),
  splitEnergy:scan('均匀实心圆盘质量 2 kg，纯滚动时转动动能为平动动能的一半。','质心速率 / (m/s)',.02,t,'总动能 / J',v=>1.5*v*v,3),
  unwind:scene('质量 3 kg，g 取 10 m/s²。缠绳处无相对滑动，圆盘从静止下落。','下落时间 / s',.01,half,u=>{
    // The left rim is instantaneously at rest. Positive screen angles turn clockwise.
    const y=114+184*u*u,a=(y-114)/85
    return <>
      {line(143,29,359,29,ink,5)}{line(225,29,225,y,teal,5)}
      {ring(310,y,85,blue,ice,4)}
      {line(310,y,310+80*cos(a),y+80*sin(a),blue,5)}
      {dot(225,y,8,red)}{dot(310,y,7,ink)}
      {u>0&&arrow(428,y,428,y+91*u,blue,5)}
      {label(539,100,'绳端固定',teal,26)}
      {cells(20*u/3,0,'质心速率 / (m/s)','接触点速率 / (m/s)')}
    </>
  },u=>20*u/3,'质心速率 / (m/s)',.5),
  boardMotion:scan('板加速向右，圆柱只受板的水平静摩擦力且不打滑。','板加速度 / (m/s²)',.03,[0,1.5,3,4.5,6],'圆柱质心加速度 / (m/s²)',a=>a/3,3),
  reverseGyro:scene('重力矩不变，保持自转角动量大小不变，仅反转它的方向。','自转方向',2,[-1,1],v=><>
    {label(360,61,'俯视 · 重力矩方向固定',muted,27)}
    {arrow(360,255,360,113,teal,6)}
    {arrow(360,255,360+249*v,255,blue,7)}
    {dot(360,255,8,ink)}
    {label(360+249*v,313,'L',blue,30)}{label(409,128,'M',teal,30)}
    {label(360,445,v>0?'逆时针进动':'顺时针进动',ink,33)}
  </>,v=>v*.05,'进动角速度 / (rad/s)',1,true),
  flywheel:scan('忽略外力矩，初始角动量为零。机身转动惯量取 20 kg·m²。','轮角动量 / (kg·m²/s)',.1,[-4,-2,0,2,4],'机身角速度 / (rad/s)',l=>-l/20),
  earth:scene('示意模型取倾角 23.4°、周期 26000 年，忽略章动和倾角缓变。','经过年数',100,[0,6500,13000,19500,26000],v=>{
    const a=-2*PI*v/26000
    return <>
      {ring(360,244,117,teal,mint,4)}
      {guide(360,37,360,391)}
      <ellipse cx="360" cy="81" rx="92" ry="41" stroke={rule} fill="none" strokeWidth="3"/>
      {arrow(360,244,360+92*cos(a),81-41*sin(a),blue,6)}
      {dot(360,244,7,ink)}{label(360,452,'进动相位变化   '+n(a/rad)+'°',blue,29)}
    </>
  },v=>-360*v/26000,'进动相位变化 / °'),
  outlet:scan('水平管，两端面积比为二比一，理想水流。','入口流速 / (m/s)',.02,[0,.5,1,1.5,2],'压强差 / kPa',u=>1.5*u*u,1),
  pointMass:scan('以固定长度 R 和 GM/R 为单位，观察势随距离增加而上升，场指向相反方向。','距离 r/R',.01,[.5,1,2,3,4],'质点引力势 ΦR/(GM)',r=>-1/r,2),
  gravity:scan('两个不重叠的球对称物体，以半径之和为长度单位，接触时引力大小为单位力。','中心距 / 半径和',.01,[1,1.5,2,3,4],'相对引力大小',r=>1/r**2,2),
  orbitVelocity:scene('按同一速度标度，固定切向分量为 2 m/s。拖动径向分量，比较总速率。','径向速度 / (m/s)',.05,[-3,-1,0,1,3],u=><>
    {guide(48,310,675,310)}{dot(77,310,11,ink)}
    {arrow(360,310,360,154,teal,5)}
    {u!==0&&arrow(360,310,360+78*u,310,blue,5)}
    {guide(360+78*u,310,360+78*u,154)}
    {arrow(360,310,360+78*u,154,red,5)}
    {cells(u,Math.hypot(u,2),'径向分量 / (m/s)','速率 / (m/s)')}
  </>,u=>Math.hypot(u,2),'速率 / (m/s)',1),
  galileo:scan('经典近似，地面测得物体沿正向以 2 m/s 运动。','参考系速度 / (m/s)',.05,t,'相对速度 / (m/s)',v=>2-v),
  lowSpeed:scan('比较动能低速展开的第二项和第一项，比例随速度平方增加。','速度比 v/c',.005,[0,.1,.2,.3,.4],'次项占首项 / %',b=>75*b*b,.1),
  gammaEnergy:scan('保持静质量不变，只改变粒子的速度。','速度比 v/c',.005,[0,.3,.6,.8,.9],'总能量与静能比',gamma,.6),
  levels:scan('简谐振子，能量以一个能量量子为单位。只能选非负整数能级。','量子数 n',1,[0,1,2,3,6],'E / (hν)',j=>j+.5,0,true),
  packet:scan('一维最小不确定度高斯波包，长度以固定尺度 a 表示。','位置标准差 Δx/a',.01,[.25,.5,1,1.5,2],'动量宽度 Δp a/ℏ',u=>.5/u,1),
  carbon:scene('同为碳核，蓝色为六个质子，绿色为中子。排列只表示计数。','质量数 A',1,[12,13,14],a=><>
    {label(360,62,'碳 − '+a,ink,36)}
    {repeat(6,i=>dot(160+i*80,157,29,blue))}
    {repeat(a-6,i=>dot(360+(i-(a-7)/2)*80,304,29,teal))}
    {cells(6,a-6,'质子数 Z','中子数 A − Z')}
  </>,a=>a-6,'中子数',12,true),
  neighbours:scene('近邻示意，二维点阵只用来计数，不代表核内位置。逐层增大系统，观察中心周围的最近邻。','层数',1,[1,2,3,4],m=><>
    {ring(360,209,57,teal,mint,3)}
    {repeat(2*m+1,i=>repeat(2*m+1,j=>{
      const x=i-m,y=j-m,r=Math.hypot(x,y)
      return r<=m?dot(360+40*x,209+40*y,13,r===0?red:r===1?teal:blue):null
    }))}
    {cells(repeatSum(2*m+1,i=>1+2*Math.floor(sqrt(m*m-(i-m)**2))),4,'总点数','中心最近邻数')}
  </>,m=>repeatSum(2*m+1,i=>1+2*Math.floor(sqrt(m*m-(i-m)**2))),'示意点总数',1,true),
  binding:catalog('比较核素','比结合能取近似值。比较平均结合程度，能否放能还要核对整个反应。',['氘','氦-4','铁-56','铀-238'],
    [[2,1.11],[4,7.07],[56,8.79],[238,7.57]].map(([a,e])=>['质量数：'+a,'每核子：约 '+e+' MeV','总结合能：约 '+n(a*e)+' MeV'])),
  decay:catalog('衰变类型','逐项核对母核与子核的质量数和电荷数，忽略伴随退激。',['α 衰变','β⁻ 衰变','β⁺ 衰变','γ 跃迁'],[
    ['发射：氦核','质量数：减少 4','电荷数：减少 2'],
    ['发射：电子与电子反中微子','质量数：不变','电荷数：增加 1'],
    ['发射：正电子与电子中微子','质量数：不变','电荷数：减少 1'],
    ['发射：光子','质量数：不变','电荷数：不变']]),
  dose:scan('总光子能量 8.54 J，截获比例 7.46 × 10⁻⁷，吸收其中一半。','量热器质量 / kg',1,[35,70,105,140],'平均吸收剂量 / nGy',m=>8.54*746*.5/m,70),
  collisionStages:catalog('比较过程','取支点为矩心，碰撞时间很短，忽略重力冲量矩，摆动时忽略阻力。',['嵌入悬杆','随后摆动','嵌入沙袋'],[
    ['总动量：一般不守恒','绕支点角动量：近似守恒','机械能：部分转为内能'],
    ['总动量：随速度变化','绕支点角动量：重力矩使其改变','机械能：动能与势能相互转化'],
    ['水平动量：近似守恒','绕悬点角动量：近似守恒','机械能：部分转为内能']]),
  exchange:scene('电子弹性散射的一种图示。选取一条外线，改变始末动量的夹角，内部线不表示轨迹。','散射角 / °',1,[0,30,60,90,120,180],a=>{
    const x=132*cos(a*rad), y=132*sin(a*rad)
    return <>
      {label(176,56,'散射图示意',ink,29)}
      {label(523,56,'一条外线的动量',ink,27)}
      {repeat(2,j=>{
        const u=103+152*j
        return <>{arrow(u,188,u-43+86*j,101,teal,5)}{arrow(u-43+86*j,371,u,188,blue,5)}
          {dot(u,188,7,ink)}</>
      })}
      {curve(t=>[103+152*t,188+9*sin(12*PI*t)],0,1,red,3)}
      {label(180,242,'虚光子',red,23)}
      {arrow(510,310,642,310,blue,6)}{arrow(510,310,510+x,310-y,teal,6)}

      {arrow(642,310,510+x,310-y,red,4)}
      {label(523,385,'红色为动量变化',red,24)}
      {label(360,452,'动量转移大小 / p   '+n(2*sin(a*rad/2)),red,31)}
    </>
  },a=>2*sin(a*rad/2),'动量转移大小 / p',60),
  forces:catalog('基本相互作用','在常见低能现象里比较作用对象和尺度。',['强','电磁','弱','引力'],[
    ['作用：夸克和胶子的色荷','核内：核子间剩余强作用','例子：原子核的结合'],
    ['作用：电荷与电流','媒介：光子','例子：原子中的束缚'],
    ['作用：夸克和轻子等','媒介：W 和 Z 玻色子','例子：中子 β 衰变'],
    ['作用：能量与动量等','经典极限：万有引力','例子：行星轨道']]),
  classes:catalog('比较对象','用内部结构和相互作用分类。只凭电荷或静质量无法区分类别。',['质子和中子','电子与中微子','光子和胶子'],[
    ['类别：重子，属于强子','内部结构：含夸克、胶子','强相互作用：参与'],
    ['类别：轻子','内部结构：标准模型中为基本粒子','强相互作用：不参与'],
    ['类别：规范玻色子','光子：传递电磁相互作用','胶子：传递强相互作用']]),
  families:catalog('费米子世代','左列为类型，右列为该代的基本费米子。质子与中子由夸克和胶子组成。',['第一代','第二代','第三代'],[
    ['上型夸克：上夸克 u','下型夸克：下夸克 d','带电轻子：电子','中微子：电子中微子'],
    ['上型夸克：粲夸克 c','下型夸克：奇夸克 s','带电轻子：μ 子','中微子：μ 子中微子'],
    ['上型夸克：顶夸克 t','下型夸克：底夸克 b','带电轻子：τ 子','中微子：τ 子中微子']]),
  isospin:catalog('核子','同位旋第三分量取质子为正的约定。改变自旋投影不会改变粒子电荷。',['质子 ↑','质子 ↓','中子 ↑','中子 ↓'],
    [0,1,2,3].map(i=>['价夸克：'+(i<2?'uud':'udd'),'电荷 / e：'+(i<2?1:0),'同位旋 I₃：'+(i<2?'＋½':'−½'),'自旋投影：'+(i%2?'−ℏ/2':'＋ℏ/2')])),
  reflection:catalog('变换','比较三维空间的连续变换和离散变换。连续对称性给出相应的守恒量。',['时间平移','空间平移','空间转动','空间反演'],[
    ['改变：时间原点','变换类型：连续','对称时守恒：能量'],
    ['改变：位置','变换类型：连续','对称时守恒：动量'],
    ['改变：空间朝向','变换类型：连续，保持手性','对称时守恒：角动量'],
    ['改变：三根基矢全部反向','变换类型：离散，改变手性','反演下：动量反向，自旋不变']]),
  tubeVolume:{
    x:'时间间隔 / s',min:0,max:1,step:.01,start:.6,stops:[0,.25,.5,1],pauseAt:[.5],
    model:'不可压缩定常流动。下方截面积 8 cm²，流速 1.5 m/s，上方截面积 4 cm²，流速 3 m/s。',
    y:'通过体积 / L',fn:t=>1.2*t,
    draw:(t,d)=> <>
      {path('M39 260 H213 C292 260 340 126 420 126 H683 V194 H420 C358 194 310 356 213 356 H39Z',muted,4,ice)}
      {rect(86,262,t*95,92,blue)}{rect(451,128,t*190,64,teal)}
      {guide(86,235,86,382,blue)}{guide(451,96,451,224,teal)}
      {arrow(86,228,86+95*t,228,blue,4,13)}{arrow(451,94,451+190*t,94,teal,4,13)}
      {label(182,180,'流入　8 cm²',blue,25)}
      {label(192,410,'1.5 m/s',blue,28)}
      {label(543,52,'流出　4 cm²',teal,25)}
      {label(546,245,'3 m/s',teal,28)}
      {label(360,474,'流入体积 = 流出体积 = '+num(d.fn(t))+' L',ink,27)}
    </>,
  },
}
