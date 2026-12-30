import {
  arc, arrow, blue, cos, curve, deg, dot, exp, guide, ice, ink, label, line, measure, mint,
  muted, PI, poly, rect, red, repeat, ring, rule, sin, sqrt, teal, trace,
} from '../teaching/figures/kit'
import { along } from './graphs'
import type { Sketches } from './sketch'
import { chart, fluxSpeed, fmt, foot, gauss, integral, maxwell, percent, title } from './sketches-2-kit'

const density=2.7e25, mass=4.65e-26
const pressure=(v:number)=>density*mass*v*v/3000
const flux=(v:number,divisor:number)=>density*v/divisor/1e27
const fromAngle=(d:number)=>Math.max(0,cos(d*deg))
const countWeight=(d:number)=>sin(d*deg)*fromAngle(d)/2
const normal=chart({name:'法向分量 uₓ',ticks:[-3,-2,-1,0,1,2,3]},
  {name:'分量密度 × uₓ²',ticks:[0,.05,.1,.15,.2,.25]},{top:122})
const second=(u:number)=>u*u*gauss(u)
const beam=chart({name:'速率 / (m/s)',ticks:[0,300,600,900,1200,1500,1800]},
  {name:'概率密度 / (10⁻³ s/m)',ticks:[0,1,2,3]},{top:122})
const peak=(t:number)=>sqrt(2*8.314*t/.028)
const cellMean=(t:number)=>2*peak(t)/sqrt(PI)
const beamMean=(t:number)=>cellMean(t)*3*PI/8

// The incident directions are parametrized by their angle to the outward
// normal. The left polygon is a section of the oblique volume A v dt cosθ.
function incidence(d:number,s:number){
  const c=fromAngle(d),h=sin(d*deg),x=316,y=194,l=177,X=x-l*c,Y=y+l*h
  return <>
    {label(179,45,'斜柱的侧视图',ink,25)}
    {label(532,45,'等速率球面',ink,25)}
    {line(x,80,x,404,muted,9)}
    {line(x,y-30,x,y+30,teal,12)}
    {label(x-38,134,'dA',teal,24)}
    {guide(46,y,x,y)}
    {label(73,y-15,'法线',muted,23)}
    {s>=2&&<>
      {poly([[x,y-30],[x,y+30],[X,Y+30],[X,Y-30]],ice,blue,2)}
      {guide(X,Y+30,X,424,muted)}
      {guide(x,y+30,x,424,muted)}
      {line(X,422,x,422,red,5)}
    </>}
    {d<90&&arrow(X,Y,x,y,blue,5)}
    {arc(x,y,61,PI,PI+d*deg,red,3)}
    {ring(527,179,96,muted,'white',2.5)}
    {guide(420,179,650,179,muted)}
    {line(527+96*c,179-96*h,527+96*c,179+96*h,teal,5)}
    {arrow(527,179,527+96*c,179-96*h,blue,4)}
    {dot(527,179,5,ink)}
    {s>0&&repeat(Math.min(3,s),i=>{
      const value=[h/2,c,h*c/2][i],color=[teal,red,blue][i],y0=321+48*i
      return <>
        {label(365,y0+6,['角权重','投影比','乘积'][i],color,23,'start')}
        {line(458,y0,588,y0,rule,2)}
        {value>0&&line(458,y0,458+130*value,y0,color,7)}
        {label(684,y0+8,fmt(value),color,23,'end')}
      </>
    })}
    {foot(d===90?'掠射极限，没有法向位移':s>=2?'下方红线是可达距离在法线上的投影':'蓝箭头取同一速率　极角从法线量起')}
  </>
}

// Same linear scale on the two abscissas (radians, then sine), so the
// shaded areas are equal on paper as well as under the substitution.
function angularIntegral(d:number,s:number){
  const t=d*deg,u=sin(t),Y=(y:number)=>352-436*y
  const panel=(offset:number,end:number,limit:number,f:(x:number)=>number,ticks:string[],c:string)=>{
    const X=(x:number)=>offset+201*x
    return <>
      {arrow(offset,352,offset,111,ink,2.5)}
      {arrow(offset,352,X(end)+23,352,ink,2.5)}
      {repeat(3,j=>{
        const y=Y(j/4)
        return <>
          {label(offset-11,y+8,fmt(j/4),muted,23,'end')}
          {j>0&&line(offset,y,X(end),y,rule,1.7,'6 7')}
          {label(X(j*end/2),392,ticks[j],muted,23)}
        </>
      })}
      <path fill={c} fillOpacity={.18}
        d={trace(a=>[X(a),Y(f(a))],0,limit)+' L'+X(limit)+' 352Z'}/>
      {curve(a=>[X(a),Y(f(a))],0,end,c,4)}
      {guide(X(limit),Y(f(limit)),X(limit),352,c)}
      {dot(X(limit),Y(f(limit)),7,c)}
    </>
  }
  return <>
    {title('入射半球　从法线积到 '+d+'°')}
    {label(222,89,'½ sin θ cos θ',blue,25)}
    {panel(68,PI/2,t,a=>.5*sin(a)*cos(a),['0','π/4','π/2'],blue)}
    {label(223,429,'极角 θ / rad',muted,23)}
    {s>=1&&<>
      {label(558,89,'½ w',teal,25)}
      {panel(461,1,u,a=>a/2,['0','0.5','1'],teal)}
      {label(565,429,'w = sin θ',muted,23)}
    </>}
    {foot(s===0?'令正弦作新变量，面积会怎样变？':
      s===1?'换元后，右图的三角形和左图阴影等面积':
        s===2?'阴影面积给出当前角域对通量系数的贡献':'取 n = 2.7 × 10²⁵ m⁻³，共同速率 500 m/s')}
  </>
}

function collision(d:number,s:number){
  const c=fromAngle(d),h=sin(d*deg),x=299,y=237,l=159
  return <>
    {title(d===90?'掠射极限　沿壁面运动':'等速分子　光滑壁面弹性反射')}
    {line(x,64,x,420,muted,9)}
    {guide(45,y,x,y,muted)}
    {label(65,y-19,'法线',muted,23)}
    {d===90?arrow(x-14,y+l,x-14,y-l,blue,5):<>
      {arrow(x-l*c,y+l*h+(d?0:7),x,y+(d?0:7),blue,5)}
      {arrow(x,y-(d?0:7),x-l*c,y-l*h-(d?0:7),teal,5)}
      {arc(x,y,55,PI,PI+d*deg,red,3)}
    </>}
    {d<90&&label(111,92,'反射',teal,25)}
    {d<90&&label(111,404,'入射',blue,25)}
    {s>=1&&<>
      {label(499,130,'壁面所得冲量',red,25)}
      {arrow(x+6,y,x+6+330*c,y,red,6)}
      {label(500,189,fmt(2*c)+' mv',red,25)}
    </>}
    {s>=2&&<>
      {label(507,304,'通量角权重　'+fmt(countWeight(d)),blue,23)}
      {label(507,369,'压强角权重　'+fmt(2*c*countWeight(d)),teal,23)}
    </>}
    {foot(d===0?'正入射时两条轨迹重合，图中上下错开':s>=2?'压强角权重多乘一个单次冲量因子':'改变与法线的夹角，比较法向速度')}
  </>
}

export const collisions:Sketches={
  'td-c02-s05/2':{
    input:['分子速率','m/s'],range:[200,800,10],start:500,marks:[250,500,750],
    read:(v,s)=>s===0?'改变方向分布，哪一项读数会变？':s===1?'六向通量为 '+fmt(flux(v,6),4)+' × 10²⁷ m⁻²s⁻¹':
      s===2?'连续方向使计数增加 50%':'两种压强均为 '+fmt(pressure(v),4)+' kPa',
    draw(v,s){
      return <>
        {title('氮气　数密度 2.7 × 10²⁵ m⁻³')}
        {label(360,108,'碰壁通量 / (10²⁷ m⁻²s⁻¹)',ink,25)}
        {repeat(2,i=>{
          const y=162+62*i,f=flux(v,i?4:6),c=i?teal:blue
          return <>
            {label(82,y+9,i?'连续方向':'六向',c,24)}
            {line(164,y,548,y,rule,2)}
            {s>i&&line(164,y,164+384*f/5.4,y,c,17)}
            {label(623,y+9,s>i?fmt(f,4):'？',c,25)}
          </>
        })}
        {line(58,267,663,267,rule,2)}
        {label(360,312,'压强 / kPa',ink,25)}
        {repeat(2,i=>{
          const y=357+57*i,c=i?teal:blue
          return <>
            {label(82,y+8,i?'连续方向':'六向',c,24)}
            {line(164,y,548,y,rule,2)}
            {s>=3&&line(164,y,164+384*pressure(v)/pressure(800),y,c,17)}
            {label(623,y+8,s>=3?fmt(pressure(v),4):'？',c,25)}
          </>
        })}
        {foot('共同速率 '+v+' m/s　单个氮分子质量 4.65 × 10⁻²⁶ kg')}
      </>
    },
  },
  'td-c02-s05/5':{
    input:['入射极角','°'],range:[0,90,1],start:45,marks:[0,45,90],
    drag:(x,y)=>x<369?Math.atan2(y-194,316-x)/deg:Math.atan2(Math.abs(179-y),x-527)/deg,
    read:(d,s)=>s===0?'改变入射方向，观察可达距离':s===1?'角权重为 '+fmt(.5*sin(d*deg))+' 每弧度':
      s===2?'法向可达距离占路程的 '+percent(fromAngle(d)):
        '每弧度对通量系数的贡献为 '+fmt(countWeight(d)),
    draw:incidence,
  },
  'td-c02-s05/7':{
    input:['极角上限','°'],range:[0,90,1],start:45,at:{1:90,2:90,3:90,4:90},marks:[0,45,90],
    drag:x=>x<429?(x-68)/201/deg:Math.asin(Math.max(0,Math.min(1,(x-461)/201)))/deg,
    read:(d,s)=>s===0?'只有正入射才会碰壁吗？':s<3?'累计角积分为 '+fmt(sin(d*deg)**2/4,4):
      '通量 '+fmt(3.375*sin(d*deg)**2,4)+' ×10²³ cm⁻²s⁻¹',
    draw:angularIntegral,
  },
  'td-c02-s05/11':{
    input:['入射角','°'],range:[0,90,1],start:45,marks:[0,60,90],
    drag:(x,y)=>Math.atan2(Math.abs(y-237),299-x)/deg,
    read:(d,s)=>s===0?'角度增大，哪一方向的动量改变量减小？':s===1?'壁面所得冲量为正入射的 '+percent(fromAngle(d)):
      '压强角权重为 '+fmt(2*countWeight(d)*fromAngle(d))+' 每弧度',
    draw:collision,
  },
  'td-c02-s05/12':{
    input:['正向上限 a',''],range:[0,3,.05],start:1,marks:[.5,1,3],
    drag:(x,_y,_old,s)=>s>=2?Math.abs(normal.drag(x)):normal.drag(x),
    read:(a,s)=>s===0?'朝向探测壁的分量取正':s===1?'正半轴选中面积 '+fmt(integral(second,0,a),4):
      s===2?'两侧面积之和 '+fmt(2*integral(second,0,a),4):'积满全轴，法向二阶矩为 0.5 vₚ²',
    draw(a,s){
      const g=normal
      return <>
        {g.axes}
        {label(369,84,'平衡气体　速度分量以 vₚ 为单位',muted,23)}
        {g.stroke(second)}
        {g.area(second,0,a)}
        {g.cursor(a,second(a))}
        {s>=2&&<>
          {g.area(second,-a,0,teal)}
          {g.cursor(-a,second(a),teal)}
        </>}
        {foot(s===0?'给法向速度加了几次权重？':s<2?'正半轴同时计入到达速度与单次冲量':'左右两块面积相等　负向只用于对称换算')}
      </>
    },
  },

  'td-c02-s05/15':{
    input:['孔径比 d/λ',''],range:[.02,1.2,.02],start:.1,marks:[.02,.1,1],
    drag:(_x,y)=>Math.abs(y-215)/100,
    read:(d,s)=>s===0?'孔径变大，孔口附近的碰撞还能忽略吗？':s===1?
      (d>=1?'孔径已不小于自由程，不满足小孔条件':'孔径为自由程的 '+percent(d)+'，检验小孔条件'):
      s===2?'与直径 0.1λ 的孔相比，面积比为 '+fmt(100*d*d):'区别穿孔计数和下游某一刻的快照',
    draw(d,s){
      const r=100*d
      return <>
        {title('薄壁圆孔　孔外足够稀薄')}
        {rect(40,78,320,274,ice)}
        {line(360,78,360,215-r,ink,6)}{line(360,215+r,360,352,ink,6)}
        {line(40,78,360,78,ink)}{line(40,352,360,352,ink)}{line(40,78,40,352,ink)}
        {repeat(23,i=>{
          const x=65+(i*97)%253,y=98+(i*79)%231
          return (x<150||x>240||y>145) && dot(x,y,6,muted)
        })}
        {line(360,215-r,360,215+r,teal,4)}
        {dot(360,215-r,5,teal)}{dot(360,215+r,5,teal)}
        {label(382,246+r,'d',teal,24,'start')}
        {s>=1&&measure(101,301,397,'平均自由程 λ',blue,true)}
        {s>=2&&<>
          {arrow(192,275,351,219,blue,4)}
          {label(195,131,'气室',ink,25)}
        </>}
        {line(664,96,664,348,muted,8)}
        {label(636,395,'探测屏',muted,24)}
        {s>=3&&<>
          <g opacity={.45}>{rect(498,90,49,255,mint,teal,3,2)}</g>
          {arrow(364,214,657,110,blue,4)}
          {dot(531,155,8,blue)}
          {label(508,381,'快照区',teal,24)}
        </>}
        {foot(s>=3?'示意一条无碰撞轨迹，碰撞频繁时需另建模型':
          s===2?'还需将离开数与气室总数比较':'改变孔径，气室内的平均自由程不变')}
      </>
    },
  },
  'td-c02-s05/16':{
    input:['物理速率','m/s'],range:[0,1600,10],start:400,marks:[400,800,1600],drag:along(0,1600,235,658),
    read:(v,s)=>s===0?'按穿孔事件计数，应给快分子多大权重？':s===1?
      '加权后全曲线的面积约为 451 m/s':s===2?'归一后密度 '+fmt(fluxSpeed(v/400)*2.5)+' × 10⁻³ s/m':
        '累计占比约 '+fmt(100*(1-(1+(v/400)**2)*exp(-((v/400)**2))),6)+'%',
    draw(v,s){
      const X=(z:number)=>235+423*z/1600
      return <>
        {title('示例　气室峰位 400 m/s')}
        {repeat(3,i=>{
          const bottom=174+112*i,c=[blue,red,teal][i]
          const f=(z:number)=>[maxwell(z/400)*2.5,z/400*maxwell(z/400),fluxSpeed(z/400)*2.5][i]
          const Y=(z:number)=>bottom-80*f(z)/(i===1?1:2.5)
          return <>
            {label(95,bottom-54,['气室密度','乘以速率后','束流密度'][i],c,24)}
            {label(95,bottom-19,i===1?'无量纲':'10⁻³ s/m',muted,23)}
            {line(235,bottom,658,bottom,muted,2)}
            {line(235,bottom,235,bottom-80,muted,2)}
            {label(219,bottom-68,i===1?'1':'2.5',muted,23,'end')}
            {label(219,bottom+4,'0',muted,23,'end')}
            {guide(X(v),bottom-89,X(v),bottom,muted)}
            {s>=i&&<>
              {i===2&&s>=3&&<path fill={mint} d={trace(z=>[X(z),Y(z)],0,v)+' L'+X(v)+' '+bottom+' L235 '+bottom+' Z'}/>}
              {curve(z=>[X(z),Y(z)],0,1600,c,3.5)}
              {dot(X(v),Y(v),7,c)}
            </>}
          </>
        })}
        {repeat(5,i=>label(X(i*400),433,i*400,muted,23))}
        {foot('三图共用横轴　速率 / (m/s)')}
      </>
    },
  },
  'td-c02-s05/18':{
    input:['氮气温度','K'],range:[150,600,10],start:300,marks:[150,300,600],
    read:(t,s)=>s===0?'气室与穿孔样本的均速会相同吗？':s===1?'气室平均速率约 '+Math.round(cellMean(t))+' m/s':
      '气室 '+Math.round(cellMean(t))+' m/s，穿孔 '+Math.round(beamMean(t))+' m/s',
    draw(t,s){
      const p=peak(t),g=beam
      return <>
        {g.axes}
        {label(360,86,'气室内的氮气　'+t+' K',ink,24)}
        {g.stroke(v=>1000*maxwell(v/p)/p)}
        {s>=1&&guide(g.X(cellMean(t)),126,g.X(cellMean(t)),391,blue)}
        {s>=2&&<>
          {g.stroke(v=>1000*fluxSpeed(v/p)/p,teal,0,1800,'11 7')}
          {guide(g.X(beamMean(t)),126,g.X(beamMean(t)),391,teal)}
        </>}
        {s>=3&&line(g.X(cellMean(t)),119,g.X(beamMean(t)),119,red,5)}
        {foot(s<2?'实线为气室速率分布，纵轴按速率归一':'实线为气室，虚线为穿孔事件　竖线标出均速')}
      </>
    },
  },
}
