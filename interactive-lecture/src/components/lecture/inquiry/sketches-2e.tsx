import {
  arc, arrow, blue, cos, cross, deg, dot, exp, guide, ice, ink, label, line,
  measure, mint, muted, PI, rect, red, repeat, ring, rule, sin, spring, sqrt, teal,
} from '../teaching/figures/kit'
import { along } from './graphs'
import type { Sketches } from './sketch'
import { chart, fmt, foot, heatCapacity, percent, thermalRatio, title } from './sketches-2-kit'

const R=8.314
const joules=(v:number)=>.5*4.65e-5*v*v // nitrogen, energy in 10⁻²¹ J
const speedX=(v:number)=>225+.58*v
const pressure=(t:number)=>R*t/24.94 // 1 mol, 24.94 L, kPa

function heating(dt:number,s:number){
  return <>
    {title('示例　两份相同理想气体各 1 mol，初温 300 K')}
    {repeat(2,i=>{
      const x=190+340*i,h=170*(1+(i?dt/300:0)),top=375-h,c=i?teal:blue
      return <>
        {label(x,89,i?'活塞保持定压':'刚性罐保持定容',c,25)}
        {rect(x-110,top,220,h,i?mint:ice)}
        {line(x-110,113,x-110,375,ink,5)}
        {line(x+110,113,x+110,375,ink,5)}
        {line(x-110,375,x+110,375,ink,5)}
        {rect(x-109,top-11,218,11,c)}
        {i===0?<>
          {rect(x-124,top-27,28,38,muted)}
          {rect(x+96,top-27,28,38,muted)}
        </>:<>
          {rect(x-66,top-28,132,16,muted)}
          {guide(x-109,205,x+109,205,muted)}
          {arrow(x+135,205,x+135,top,teal,4)}
        </>}
        {repeat(18,j=>{
          const dx=[-93,-59,-17,34,81,-78,62,-60,89,-90,70,-58,-19,22,86,-84,-42,44][j]
          const height=[.11,.16,.09,.18,.09,.28,.25,.45,.39,.58,.55,.72,.65,.73,.69,.86,.9,.88][j]
          return dot(x+dx,375-height*h,6,c)
        })}
        {label(x,304,(300+dt)+' K',ink,26)}
        {dt>0&&arrow(x,437,x,387,red,5)}
        {s>=1&&dt>0&&label(x-19,422,'Q',red,24,'end')}
      </>
    })}
    {foot(dt===0?'两份气体都在初态，试着增加温升':s===0?'要升高相同温度，两份气体需吸收同样多的热吗？':
      s===1?'只允许体积功　红箭头表示加热方向':
        s===2?'先说明过程，再把热容除以物质的量':
          '左边体积不变，右边活塞移动时还要对外做功')}
  </>
}

function movingBox(t:number,s:number){
  const l=90*t/600
  return <>
    {title('单原子理想气体　1 mol，体积 24.94 L')}
    {rect(85,131,235,234,ice,ink,4)}
    {repeat(12,j=>{
      const x=114+j%4*58,y=166+Math.floor(j/4)*80
      const angle=[.4,1.45,3.04,4.3,2.5,5.6][Math.floor(j/2)]+(j%2)*PI
      const pace=27*sqrt(t/600)
      return <>
        {arrow(x,y,x+pace*cos(angle),y+pace*sin(angle),muted,3.5,11)}
        {dot(x,y,6,blue)}
      </>
    })}
    {label(205,211,t+' K',ink,26)}
    {line(320,174,320,308,blue,8)}
    {arrow(325,240,325+l,240,blue,5)}
    {s>=1&&label(205,410,'压强 '+fmt(pressure(t),4)+' kPa',blue,24)}
    {s>=2&&<>
      {label(551,113,'平均平动能',ink,25)}
      {label(551,150,'J/mol',muted,23)}
      {repeat(3,j=>{
        const x=474+78*j,h=144*t/600
        return <>
          {rect(x-24,351-h,48,h,j===0?blue:teal)}
          {label(x,390,'xyz'[j],ink,25)}
        </>
      })}
      {line(433,351,669,351,ink,2)}
      {label(551,195,'每轴 '+fmt(.5*R*t,4),teal,24)}
    </>}
    {foot(s<2?'右壁测量法向动量流　分子运动示意':'每一柱为该方向的平均能量，三个方向等价')}
  </>
}

function translational(f:number,s:number){
  return <>
    {title(f===3?'三个平动方向　比较平均动能':'三个平动方向　另有 '+(f-3)+' 个独立二次项')}
    {label(188,109,'一个分子的分量',ink,24)}
    {arrow(44,258,327,258,muted,2)}
    {arrow(182,380,182,129,muted,2)}
    {arrow(273,167,87,353,muted,2)}
    {label(331,287,'x',ink,23)}
    {label(208,146,'y',ink,23)}
    {label(69,368,'z',ink,23)}
    {arrow(182,258,306,258,blue,5)}
    {arrow(182,258,182,194,blue,5)}
    {arrow(182,258,119,321,blue,5)}
    {dot(182,258,8,ink)}
    {label(526,109,'热平衡中的平均能量',ink,24)}
    {repeat(f,i=>{
      const y=145+40*i,c=i<3?blue:teal,show=s>(i<3?0:1)
      return <>
        {label(437,y+8,i<3?'xyz'[i]:'第 '+(i+1)+' 项',c,23,'end')}
        {line(459,y,643,y,rule,2)}
        {show?<>{rect(459,y-16,184,32,i<3?ice:mint,c,0,2)}
          {label(551,y+8,'kT / 2',c,23,'middle',false)}</>:label(551,y+8,'？',c,25)}
      </>
    })}
    {s>=3&&repeat(f,j=>rect(110+73*j,416,70,14,j<3?blue:teal))}
    {foot(s>=3?'每格贡献的定容摩尔热容为 R/2':'瞬时分量可以不同　比较充分激发后的平均值')}
  </>
}

function signedVelocity(v:number,s:number){
  const x=225,y=252
  return <>
    {title('示例　氮分子　另两个分量为 200、100 m/s')}
    {arrow(31,y,421,y,muted,2.5)}
    {arrow(x,415,x,76,muted,2.5)}
    {arrow(x,y,x,y-116,teal,5)}
    {arrow(x,y,speedX(v),y,blue,5)}
    {guide(speedX(v),y,speedX(v),y-116,blue)}
    {guide(x,y-116,speedX(v),y-116,teal)}
    {cross(x,y,true,red,13)}
    {label(410,290,'x',ink,24)}
    {label(255,92,'y',ink,24)}
    {label(222,449,'z 正向垂直纸面向外',red,23)}
    {s>=1&&<>
      {label(557,110,'各项动能 / 10⁻²¹ J',ink,24)}
      {repeat(3,i=>{
        const c=[blue,teal,red][i],energy=joules([v,200,100][i]),y0=187+71*i
        return <>
          {label(448,y0+7,'xyz'[i],c,24)}
          {line(477,y0,597,y0,rule,2)}
          {energy>0&&line(477,y0,477+120*energy/joules(300),y0,c,9)}
          {label(692,y0+7,fmt(energy),c,23,'end')}
        </>
      })}
      {s>=2&&<>
        {label(557,396,'横向动量',blue,23)}
        {label(557,435,fmt(.0465*v,4)+' × 10⁻²⁴ kg·m/s',blue,23)}
      </>}
    </>}
  </>
}

// Equal intervals of t correspond to equal time; the two rows are
// independent demonstrations with m₂ = 2m₁. In either row the weighted
// centroid is X, not the midpoint of the bond.
function twoAtoms(t:number,s:number){
  return <>
    {title('一维示例　右原子质量是左原子的 2 倍')}
    {repeat(2,j=>{
      const X=j===0?293+134*t:360,y=158+188*j
      const r=211+(j===0?0:50*cos(2*PI*t)),a=X-2*r/3,b=X+r/3
      // Derivatives of the plotted positions, with one scale for both rows.
      const vX=j===0?134:0,dr=j===0?0:-100*PI*sin(2*PI*t),scale=.3
      return <>
        {label(97,y-54,j?'伸缩':'平移',ink,25)}
        {guide(65,y,653,y,rule)}
        {j?spring(a+16,b-23,y,7,muted,13):line(a,y,b,y,muted,7)}
        {dot(a,y,20,blue)}{dot(b,y,29,teal)}
        {s>=1&&<>
          {guide(X,y-54,X,y+34,red)}
          {label(X,y-61,'X',red,24)}
          {measure(a,b,y+47,j?'r':'r₀',muted,true)}
        </>}
        {s>=2&&<>
          {arrow(a,y-36,a+scale*(vX-2*dr/3),y-36,blue,4)}
          {arrow(b,y-36,b+scale*(vX+dr/3),y-36,teal,4)}
        </>}
      </>
    })}
    {foot(s===0?'在两行中分别找出位置和间距的变化':
      s===1?'红线标出质心　比较两行原子间距':
        s===2?'红线标出质心　两行速度箭头用同一标尺':'下行的键能随伸缩变化，上行键能不变')}
  </>
}

function modes(d:number,s:number){
  const a=d*deg,r=106+24*cos(a)
  return <>
    {title('刚性转动与键长伸缩　分别演示')}
    {label(181,92,'刚性双原子',blue,25)}
    {label(541,92,'可伸缩双原子',teal,25)}
    {ring(180,223,92,rule)}
    {line(180-92*cos(a),223+92*sin(a),180+92*cos(a),223-92*sin(a),blue,7)}
    {dot(180-92*cos(a),223+92*sin(a),20,blue)}
    {dot(180+92*cos(a),223-92*sin(a),20,blue)}
    {arc(180,223,55,0,a,blue,3)}
    {spring(541-r,541+r,223,8,muted,16)}
    {dot(541-r,223,20,teal)}{dot(541+r,223,20,teal)}
    {s>=1&&<>
      {label(180,374,'平动 3 项，转动 2 项',blue,24)}
      {repeat(5,j=>rect(62+48*j,402,43,25,j<3?blue:muted))}
    </>}
    {s>=2&&<>
      {label(537,374,'振动动能与势能',teal,24)}
      {rect(416,402,242,25,ice,blue,0,2)}
      {rect(416,402,242*sin(a)**2,25,teal)}
      {rect(416+242*sin(a)**2,402,242*cos(a)**2,25,red)}
    </>}
    {foot(s<2?'左边只改变方向　右边只改变间距':'右条为瞬时能量占比　绿色是动能，红色是势能')}
  </>
}

const highT=chart({name:'热能比 kT / ΔE',ticks:[.05,1,2,3,4,5]},
  {name:'振动摩尔热容 / R',ticks:[0,.25,.5,.75,1]})
function freezing(t:number,s:number){
  const q=exp(-1/t)
  if(s>=3)return <>
    {highT.axes}
    {highT.stroke(heatCapacity)}
    {highT.cursor(t,heatCapacity(t))}
    {foot('一个简谐振动模　只讨论分子尚未显著解离的温区')}
  </>
  return <>
    {title('同一振动频率　改变温度')}
    {repeat(6,i=>{
      const y=398-54*i
      return <>
        {label(64,y+7,i,muted,23)}
        {line(83,y,258,y,blue,3)}
        {s>=2&&rect(340,y-9,291*(1-q)*q**i,18,teal)}
      </>
    })}
    {line(82,425,259,425,muted,2,'7 7')}
    {label(171,88,'能级编号',ink,23)}
    {s>=1&&<>
      {line(281,344,281,398,red,3)}
      {line(272,344,290,344,red,3)}{line(272,398,290,398,red,3)}
      {label(294,326,'ΔE',red,23)}
    </>}
    {s>=2?<>
      {label(495,87,'各能级的占据概率',teal,24)}
      {line(340,108,340,419,muted,2)}
      {line(340,419,631,419,muted,2)}
      {label(340,439,0,muted,23)}{label(631,439,1,muted,23)}
    </>:<>
      {rect(488,425-54*t,38,54*t,teal)}
      {label(507,105,'热能尺度 kT',teal,25)}
      {line(423,425,591,425,muted,2)}
    </>}
    {foot(s===0?'比较 kT 与相邻能级的间隔':s===1?'能隙由振动频率决定，温度改变不移动这些能级':
      '拖动基态概率条　基态仍有零点能')}
  </>
}

// Equal masses, one at rest. At t = 0 their centers are separated by
// one diameter along (1, −1). The normal velocity is exchanged, so the
// two outgoing velocities in screen coordinates are (65,65), (65,−65).
function relaxation(t:number,s:number){
  const dt=s===0?Math.min(0,t):t
  const x=277-130*Math.abs(dt),y=206-65*dt
  const h=13*sqrt(2),u=524+(t<0?130:65)*t,v=213+65*Math.max(0,t)
  const w=524+h+65*Math.max(t,0),z=213-h-65*Math.max(t,0)
  return <>
    {title('比较光滑壁面反射和等质量粒子碰撞')}
    {label(186,95,'光滑壁面',ink,24)}
    {line(290,114,290,310,ink,6)}
    {guide(147,271,277,206,rule)}
    {s>=1&&guide(277,206,147,141,rule)}
    {dot(x,y,13,blue,blue,0)}
    {dt>=0&&s>0?arrow(x,y,x-59,y-29.5,blue,4):arrow(x-59,y+29.5,x,y,blue,4)}
    {s>=2&&<>
      {label(526,95,'一粒原先静止',ink,24)}
      {guide(394,213,524,213,rule)}
      {guide(524,213,589,278,rule)}
      {guide(524+h,213-h,589+h,148-h,rule)}
      {dot(u,v,13,blue,blue,0)}
      {dot(w,z,13,teal,teal,0)}
      {t<0?arrow(u-59,v,u,v,blue,4):arrow(u,v,u+29.5,v+29.5,blue,4)}
      {t>=0&&arrow(w,z,w+29.5,z-29.5,teal,4)}
    </>}
    {s>=1&&repeat(s>=2?2:1,i=>{
      const x0=53+354*i,ratio=i===0 ? .8 : t<0?1:.5
      return <>
        {rect(x0,352,260*ratio,29,blue)}
        {rect(x0+260*ratio,352,260*(1-ratio),29,teal)}
        {label(x0+130,419,'水平 '+percent(ratio)+'　竖直 '+percent(1-ratio),ink,23)}
      </>
    })}
    {foot(s===0?'碰撞时刻取 0　右壁会改变哪个分量？':
      t===0?'碰撞时刻取碰后速度　条形表示动能占比':
      s===1?'条形表示一个粒子两个方向的动能占比':
        '碰撞时刻取 0　右图统计一对粒子的动能占比')}
  </>
}

// Fundamental longitudinal mode of five equal masses on six identical
// springs between fixed ends. The arrows are velocities, not forces.
function chain(d:number,s:number){
  const a=d*deg,shape=(j:number)=>sin(j*PI/6)
  const x=(j:number)=>57+101*j+38*shape(j)*cos(a)
  const kinetic=sin(a)**2
  return <>
    {title('简正振动示例　两端固定的一维原子链')}
    {repeat(2,j=>rect(50+606*j,119,14,115,ink))}
    {repeat(6,j=>spring(x(j)+6,x(j+1)-6,176,5,muted,12))}
    {repeat(5,i=>{
      const j=i+1
      return <>
        {guide(57+j*101,123,57+j*101,234,rule)}
        {arrow(x(j),118,x(j)-44*sin(a)*shape(j),118,teal,4)}
        {dot(x(j),176,18,blue)}
      </>
    })}
    {label(360,269,d%180===0?'虚线为平衡位置　此刻各原子速度为零':'虚线为平衡位置　绿箭头为速度',muted,23)}
    {s>=1&&<>
      {rect(82,319,556*kinetic,35,teal)}
      {rect(82+556*kinetic,319,556*(1-kinetic),35,red)}
      {label(204,399,'动能 '+percent(kinetic),teal,25)}
      {label(520,399,'势能 '+percent(1-kinetic),red,25)}
    </>}
    {foot(s<2?'只看同一振动模式中的能量交换':'三维大晶体的高温极限约有 3N 个模式')}
  </>
}

const scaled=chart({name:'x = q / q₀',ticks:[-3,-2,-1,0,1,2,3]},
  {name:'相对权重或密度',ticks:[0,.3,.6,.9,1.2]},{top:118})
const boundary=chart({name:'x = q √(βa)',ticks:[-4,-3,-2,-1,0,1,2,3,4]},
  {name:'乘积或其导数',ticks:[-.5,0,.5,1]},{top:119})
const primitive=(x:number)=>x*exp(-x*x)
const derivative=(x:number)=>(1-2*x*x)*exp(-x*x)

export const equipartition:Sketches={
  'td-c02-s07/2':{
    input:['温升','K'],range:[0,120,5],start:60,marks:[0,60,120],
    drag:(x,y,old)=>x>386?(205-y)*300/170:old,
    read:(dt,s)=>s===0?'给两份气体同样的温升 '+dt+' K':s===1?'比较定容与定压两条加热路径':
      s===2?'取 1 mol 气体，比较摩尔热容':'定容时体积功为零，定压时对外做功 '+fmt(R*dt,4)+' J',
    draw:heating,
  },
  'td-c02-s07/5':{
    input:['温度','K'],range:[150,600,10],start:300,marks:[150,300,600],
    drag:(x,y,old,s)=>x>=445&&s>=2?(351-y)*600/144:x>=316&&x<=429?(x-325)*600/90:old,
    read:(t,s)=>s===0?'换一个壁面，测得的压强会变吗？':s===1?'两种方法都给出 '+fmt(pressure(t),4)+' kPa':
      s===2?'每个方向贡献 '+fmt(.5*R*t,4)+' J/mol':'摩尔平动能 '+fmt(1.5*R*t,4)+' J/mol',
    draw:movingBox,
  },
  'td-c02-s07/6':{
    input:['活跃项数 f',''],range:[3,7,1],start:3,at:{2:5,3:5},marks:[3,5,7],
    read:(n,s)=>s===0?'三项平动怎样分配平均动能？':s===1?'每个平动方向的平均能量为 kT/2':
      s===2?'总平均能量 '+fmt(n/2)+' kT':'定容摩尔热容 '+fmt(n/2)+' R',
    draw:translational,
  },
  'td-c02-s07/7':{
    input:['水平分量 vₓ','m/s'],range:[-300,300,10],start:200,marks:[-200,0,200],
    drag:along(-300,300,speedX(-300),speedX(300)),
    read:(v,s)=>s===0?'把水平分量反号，哪项动能改变？':s===1?'水平动能 '+fmt(joules(v))+' × 10⁻²¹ J':
      s===2?'同一运动换用动量表示，只计一项':'平动动能合计 '+fmt(joules(v)+joules(200)+joules(100))+' × 10⁻²¹ J',
    draw:signedVelocity,
  },
  'td-c02-s07/9':{
    input:['经过周期数',''],range:[0,1,.01],start:0,at:{1:.5,2:.25,3:.5},marks:[0,.25,.5],
    read:(t,s)=>s===0?'上行整体平移，下行只改键长':s===1?'比较两行的质心与原子间距':
      s===2?'下行两原子的总动量保持为零':'简谐近似下键势能增量占振动能 '+percent(cos(2*PI*t)**2),
    draw:twoAtoms,
  },
  'td-c02-s07/11':{
    input:['转角与相位','°'],range:[0,360,5],start:40,at:{2:90},marks:[0,90,180],
    read:(d,s)=>s===0?'改变杆的方向与改变键长有何区别？':s===1?'刚性分子五项，定容摩尔热容 2.5 R':
      s===2?'振动动能占 '+percent(sin(d*deg)**2)+'，势能占 '+percent(cos(d*deg)**2):
        '振动充分激发时，定容摩尔热容 3.5 R',
    draw:modes,
  },
  'td-c02-s07/16':{
    input:['热能比 kT/ΔE',''],range:[.05,5,.05],start:1,at:{2:.05,3:5},marks:[.05,1,5],
    drag(x,y,old,s){
      if(s<2)return (425-y)/54
      if(s===2)return y>364?thermalRatio((x-340)/291,.05,5):old
      return highT.drag(x)
    },
    read:(t,s)=>s===0?'改变温度，能级间隔会改变吗？':s===1?'振动频率以 Hz 计，能隙以 J 计':
      s===2?'基态占据概率 '+percent(1-exp(-1/t)):
        '振动摩尔热容'+(heatCapacity(t)<1e-4?'小于 0.0001':'约 '+fmt(heatCapacity(t),4))+' R',
    draw:freezing,
  },
  'td-c02-s07/17':{
    input:['相对时刻',''],range:[-1,1,.05],start:-.8,at:{1:.6,2:.8},marks:[-.8,0,.8],
    drag(x,y,old,s){
      if(x<342)return (206-y)/65
      if(s<2)return old
      if(x<524)return (x-524)/130
      return (x-524-(y<204?13*sqrt(2):0))/65
    },
    read:(t,s)=>s===0?(t>=0?'停在碰撞处，先预测水平动能':'先预测反射后的水平动能'):s===1?'碰撞时刻取 0，镜面只反转法向分量':s===2?
      (t<0?'右图碰撞前，动能全在水平方向':'右图碰撞后，水平和竖直各占一半'):
      '一次碰撞能交换能量，仍需检验弛豫时间',
    draw:relaxation,
  },
  'td-c02-s07/19':{
    input:['振动相位','°'],range:[0,360,5],start:0,at:{1:45,2:90},marks:[0,45,90],
    read:(d,s)=>s===0?'原子偏离平衡位置时，储存了什么能量？':s===1?'本模式的动能占 '+percent(sin(d*deg)**2):
      s===2?'每个经典振动模式平均储能 kT':'每摩尔原子约 24.94 J/(mol·K)',
    draw:chain,
  },
  'td-c02-s07/20':{
    input:['aq₀²/(kT)',''],range:[.5,4,.05],start:1,marks:[.5,1,4],
    read:(a,s)=>s===0?'固定温度，系数增大时曲线如何变化？':s===1?'积分遍及全轴，Z / q₀ = '+fmt(sqrt(PI/a),4):
      s===2?'对系数求导后多出负号和平方因子':'全轴平均的 x² 为 '+fmt(1/(2*a),4),
    draw(a,s){
      const g=scaled,f=(x:number)=>exp(-a*x*x),p=(x:number)=>sqrt(a/PI)*f(x)
      const weight=(x:number)=>x*x*(s>=3?p(x):f(x))
      return <>
        {g.axes}
        {label(360,87,'选定 q₀ > 0 作单位，改变 a 时温度不变',muted,23)}
        {g.stroke(s===1||s>=3?p:f)}
        {s>=2&&<>
          {g.area(weight,-3,3,teal)}
          {g.stroke(weight,teal,-3,3,'10 6')}
        </>}
        {foot(['未归一化的玻尔兹曼权重','归一后的密度，全轴总面积为 1',
          '蓝线为权重，绿虚线是权重乘 x²','蓝线为概率密度，绿虚线是密度乘 x²'][Math.min(s,3)])}
      </>
    },
  },
  'td-c02-s07/22':{
    input:['对称截点 b',''],range:[0,4,.05],start:1,at:{2:2,3:4},marks:[.5,1.5,4],drag:x=>Math.abs(boundary.drag(x)),
    read:(b,s)=>s===0?'向两侧移动，观察乘积的端点值':s===1?
      (b===0?'两端重合，积分区间宽度为零':b<=1/sqrt(2)?'所选区间内导数非负':'两端出现负面积，积分时保留符号'):
      s===2?'有限区间的边界差为 '+fmt(2*primitive(b),4):'全轴边界项消失，平均能量为 kT/2',
    draw(b,s){
      const g=boundary,a=Math.min(1/sqrt(2),b),f=s?derivative:primitive
      return <>
        {g.axes}
        {label(360,86,s>=2?'实线为导数　虚线为原函数':s?'对 x exp(−x²) 求导':'先观察乘积 x exp(−x²)',ink,24)}
        {s>0&&<>
          {g.area(derivative,-a,a,blue)}
          {g.area(derivative,-b,-a,red)}
          {g.area(derivative,a,b,red)}
        </>}
        {g.stroke(f)}
        {s>=2&&g.stroke(primitive,teal,-4,4,'9 6')}
        {g.cursor(-b,s>=2?primitive(-b):f(-b),teal)}{g.cursor(b,s>=2?primitive(b):f(b),teal)}
        {foot(s===0?'两个绿点为对称区间的端点':'正负面积的代数和等于原函数右端值减左端值')}
      </>
    },
  },
}
