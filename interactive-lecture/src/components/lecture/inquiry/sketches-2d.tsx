import {
  arc, arrow, blue, curve, dot, exp, guide, ice, ink, label, line, muted,
  rect, red, repeat, ring, rule, sqrt, teal,
} from '../teaching/figures/kit'
import type { Sketches } from './sketch'
import { chart, fmt, foot, heatCapacity, meanEnergy, percent, thermalRatio, title } from './sketches-2-kit'

const dz={name:'高度差 / H',ticks:[-1,-.5,0,.5,1,1.5,2]}
const logPressure=chart(dz,{name:'ln(p₂/p₁)',ticks:[-2,-1.5,-1,-.5,0,.5,1]})
const pressureRatio=chart(dz,{name:'压强比 p₂/p₁',ticks:[0,.5,1,1.5,2,2.5,3]})
const fraction={name:'高度 z / L',ticks:[0,.25,.5,.75,1]}
const local=chart(fraction,{name:'相对底部的密度',ticks:[0,.25,.5,.75,1]})
const normalized=chart(fraction,{name:'数密度 / 全柱平均数密度',ticks:[0,1,2,3,4,5]})
const ground=(r:number)=>r===0?1:r/-Math.expm1(-r)
const logN=chart({name:'高度差 / m',ticks:[0,400,800,1200,1600]},
  {name:'ln(n₂/n₁)',ticks:[-.12,-.09,-.06,-.03,0]},{left:110,top:130})
const abundance=chart({name:'半径 / 筒半径',ticks:[0,.25,.5,.75,1]},
  {name:'密度 / 各自轴心密度',ticks:[1,1.5,2,2.5,3]},{top:125})
const light=(r:number)=>exp(.35*r*r), heavy=(r:number)=>exp(1.05*r*r)

function layer(area:number,s:number){
  // Illustrative finite layer. The two pressures differ by 1 kPa.
  // Multiply separately by the area in m² before balancing forces.
  const w=154*sqrt(area),length=30*area
  return <>
    {title('静止气柱　下表面 100 kPa，上表面 99 kPa')}
    {arrow(42,408,42,84,ink,3)}
    {label(42,73,'z',ink,25)}
    {rect(232-w/2,197,w,98,ice,muted)}
    {line(232-w/2,295,232+w/2,295,blue,5)}
    {line(232-w/2,197,232+w/2,197,teal,5)}
    {label(232,254,'截面 '+fmt(area)+' cm²',ink,23,'middle',false)}
    {s>=1&&<>
      {arrow(175,295+length,175,295,blue,6)}
      {label(201,349,'+'+fmt(10*area)+' N',blue,25,'start')}
    </>}
    {s>=2&&<>
      {arrow(175,197-.99*length,175,197,teal,6)}
      {label(201,153,'−'+fmt(9.9*area,4)+' N',teal,25,'start')}
    </>}
    {s>=3&&<>
      {label(548,112,'另放大 100 倍',ink,23)}
      {line(425,246,667,246,rule,2)}
      {arrow(473,246,473,246-length,blue,5)}
      {arrow(473,246,473,246+length,red,5)}
      {label(577,188,'压力合力',blue,24)}
      {label(577,225,'+'+fmt(.1*area)+' N',blue,24)}
      {label(577,290,'重力',red,24)}
      {label(577,327,'−'+fmt(.1*area)+' N',red,24)}
    </>}
    {foot(s<3?'示例薄层　向上为正，厚度示意放大':'面积改变时，压力和重量也按同一比例改变')}
  </>
}

// Profiles with the same magnitude of the endpoint energy change.
// The gravitational field is uniform; the rotating frame uses −mω²r²/2.
function twoPotentials(q:number,s:number){
  const left=(u:number)=>90+212*u,right=(u:number)=>447+212*u
  const A=(v:number)=>230-119*v,B=(v:number)=>347-79*v
  return <>
    {title('重力场中向上取点　转筒中从轴向外取点')}
    {label(199,86,'势能变化 / kT',ink,24)}
    {label(553,86,'密度 / 起点密度',ink,24)}
    {arrow(90,357,90,104,muted,2.5)}
    {arrow(90,230,321,230,muted,2.5)}
    {arrow(447,347,447,104,muted,2.5)}
    {arrow(447,347,679,347,muted,2.5)}
    {repeat(3,i=><>
      {label(62,A(i-1)+8,fmt(i-1),muted,23)}
      {label(420,B(i)+8,i,muted,23)}
    </>)}
    {guide(447,B(1),660,B(1),rule)}
    {line(left(0),A(0),left(1),A(q),blue,4)}
    {curve(x=>[left(x),A(-q*x*x)],0,1,teal,4)}
    {dot(left(1),A(q),7,blue)}{dot(left(1),A(-q),7,teal)}
    {s>=1&&q>0&&<>
      {arrow(274,384,274-145*q,384,blue,4)}
      {arrow(127,409,127+145*q,409,teal,4)}
    </>}
    {s>=3&&<>
      {curve(x=>[right(x),B(exp(-q*x))],0,1,blue,4)}
      {curve(x=>[right(x),B(exp(q*x*x))],0,1,teal,4)}
      {dot(right(1),B(exp(-q)),7,blue)}{dot(right(1),B(exp(q)),7,teal)}
    </>}
    {label(551,401,'起点　　　　终点',muted,23)}
    {foot(s>=1?'蓝色为重力场，绿色为旋转系　箭头只示力的方向':'横轴为从起点到终点的位置比例')}
  </>
}

function energyFlow(q:number,s:number){
  const X=(e:number)=>362+131*e
  return <>
    {title('小系统与热库　总能量固定')}
    {line(X(-2),196,X(2),196,ink,2)}
    {repeat(5,j=>label(X(j-2),232,fmt(j-2),muted,23))}
    {guide(X(0),68,X(0),189,muted)}
    {arrow(X(0),108,X(q),108,blue,6)}
    {dot(X(q),108,7,blue)}
    {s>0?<>{arrow(X(0),161,X(-q),161,teal,6)}{dot(X(-q),161,7,teal)}</>:
      <>{guide(X(-2),161,X(2),161,teal)}{label(362,169,'？',teal,24)}</>}
    {label(83,116,'小系统',blue,23,'end')}
    {label(83,169,'热库',teal,23,'end')}
    {label(652,232,'kT',muted,23,'start')}
    {s===0&&label(360,352,'两边的能量变化怎样配对？',ink,25)}
    {s===1&&<>
      {label(360,316,'热库能量相对参考值变化 '+fmt(-q)+' kT',teal,25)}
      {foot('只数能与当前小系统状态配对的热库态')}
    </>}
    {s>=2&&<>
      {repeat(s===2?1:2,j=>{
        const x=s===2?360:193+341*j,c=j?blue:teal
        const U=(v:number)=>x+56*v,V=(v:number)=>j?410-14*exp(-v):354+27*v
        return <>
          {label(x,280,j?'相对权重':'热库熵变 / k',c,24)}
          {line(x-112,j?410:354,x+112,j?410:354,rule,2)}
          {guide(x,300,x,410,muted)}
          {curve(e=>[U(e),V(e)],-2,2,c,4)}
          {dot(U(q),V(q),7,c)}
          {repeat(3,k=>label(U(2*k-2),441,fmt(2*k-2),muted,23))}
          {label(x-142,313,j?'8':'2',muted,23,'end')}
          {label(x-142,418,j?'0':'−2',muted,23,'end')}
        </>
      })}
      {foot('大热库近似　横轴为小系统能量变化 / kT')}
    </>}
  </>
}

function fractionText(a:number,b:number){
  for(let i=a;i>=2;i--)if(a%i===0 && b%i===0)return a/i+'/'+b/i
  return a+'/'+b
}
const vibration=chart({name:'热能比 kT / Δ',ticks:[.1,2,4,6,8,10]},
  {name:'相对经典极限',ticks:[0,.25,.5,.75,1]},{top:118})
const qLevel=(t:number)=>exp(-1/t)

export const externalField:Sketches={
  'td-c02-s06/3':{
    input:['截面面积','cm²'],range:[1,4,.1],start:2,marks:[1,2,4],
    read:(a,s)=>s===0?'能直接把压强和重量相加吗？':s===1?'下表面受向上的力 '+fmt(a*10)+' N':
      s===2?'上表面受向下的力 '+fmt(a*9.9,4)+' N':'两面压力合力向上 '+fmt(a*.1)+' N，平衡重力',
    draw:layer,
  },
  'td-c02-s06/4':{
    input:['带符号高度差','H'],range:[-1,2,.05],start:1,marks:[-1,0,1],drag:pressureRatio.drag,
    read:(z,s)=>s===0?'把第一点定为参考高度':s===1?'起点用 p₁，移动后的终点用 p₂':
      s===2?'压强比的自然对数为 '+fmt(-z):'两点的数密度比和压强比均为 '+fmt(exp(-z),4),
    draw(z,s){
      const g=s===2?logPressure:pressureRatio,f=(x:number)=>s===2?-x:exp(-x)
      return <>
        {g.axes}
        {s>=2&&g.stroke(f)}
        {guide(g.X(0),95,g.X(0),391,muted)}
        {dot(g.X(0),g.Y(f(0)),7,ink)}
        {s<2?<>
          {guide(g.X(z),95,g.X(z),391,blue)}
          {arrow(g.X(0),79,g.X(z),79,blue,4)}
        </>:g.cursor(z,f(z))}
        {foot(s===2?'以标高 H 为单位，对数比的斜率为 −1':
          '示例取等温气柱　高度差为负表示向下取点')}
      </>
    },
  },
  'td-c02-s06/6':{
    input:['柱高比 L/H',''],range:[0,4,.05],start:2,at:{3:.1,4:0},marks:[0,1,4],
    read:(r,s)=>s===0?'固定总数、柱高和截面积，只改外场':s===1?
      '阴影面积为 '+fmt(1/ground(r),4):'底部密度是全柱均值的 '+fmt(ground(r),4)+' 倍',
    draw(r,s){
      const g=s<2?local:normalized,f=(z:number)=>(s<2?1:ground(r))*exp(-r*z)
      return <>
        {g.axes}
        {s>0&&g.area(f,0,1)}
        {g.stroke(f)}
        {g.cursor(0,f(0))}
        {s>=2&&guide(g.X(0),g.Y(1),g.X(1),g.Y(1),teal)}
        {foot(s<2?'固定 N、A、L，只改变外场强度':r===0?'无外场极限　数密度处处等于均值':'重新归一后总面积为 1，绿虚线为全柱均值')}
      </>
    },
  },
  'td-c02-s06/7':{
    input:['假设高度差','m'],range:[400,1600,50],start:800,marks:[400,800,1600],drag:logN.drag,
    read:(h,s)=>s===0?'同一密度比，试换不同的高度差':s===1?'斜率 '+fmt(-900/h,4)+' × 10⁻⁴ m⁻¹':
      s===2?'标高约为 '+fmt(h/90,4)+' km':'氮气温度约 '+Math.round(.028*9.8*h/(.09*8.314))+' K',
    draw(h,s){
      const g=logN
      return <>
        {g.axes}
        {label(397,91,'固定两点密度比为 exp(−0.09)',muted,24)}
        {dot(g.X(0),g.Y(0),7,ink)}
        {g.cursor(h,-.09)}
        {s>=1&&<>
          {g.stroke(z=>-.09*z/h,blue,0,h)}
          {guide(g.X(0),g.Y(-.09),g.X(h),g.Y(-.09),teal)}
        </>}
        {foot(s>=3?'等温氮气　M = 0.028 kg/mol，g = 9.8 m/s²':'两点只给出平均斜率，需更多测点检验直线性')}
      </>
    },
  },
  'td-c02-s06/16':{
    input:['相对半径',''],range:[0,1,.01],start:.8,at:{3:0},marks:[0,.5,1],
    drag:(x,y,_old,s)=>s===0?Math.hypot(x-335,y-251)/164:abundance.drag(x),
    read:(r,s)=>s===0?'由轴心向外，两种密度怎样变？':s===1?'轻组分为轴心的 '+fmt(light(r))+' 倍，重组分 '+fmt(heavy(r))+' 倍':
      '重轻密度比为轴心处的 '+fmt(heavy(r)/light(r),4)+' 倍',
    draw(r,s){
      const g=abundance
      return s===0?<>
        {title('等温转筒横截面　两种气体已达扩散平衡')}
        {ring(335,251,164,ink,ice,4)}
        {arc(335,251,187,.2,1.23,teal,4)}
        {arrow(404,77,383,70,teal,4)}
        {dot(335,251,8,ink)}{guide(335,251,499,251,muted)}
        {line(335,251,335+164*r,251,blue,6)}
        {dot(335+164*r,251,10,blue)}
        {label(335,307,'轴心',ink,24)}
        {foot('所选半径为筒半径的 '+percent(r))}
      </>:<>
        {g.axes}
        {label(377,86,'示例　重组分摩尔质量为轻组分的 3 倍',muted,23)}
        {g.stroke(light,blue)}{g.stroke(heavy,teal,0,1,'9 7')}
        {g.cursor(r,light(r))}{g.cursor(r,heavy(r),teal)}
        {foot('实线为轻组分，虚线为重组分　轻组分壁面指数 0.35')}
      </>
    },
  },
  'td-c02-s06/17':{
    input:['端点势能差大小','kT'],range:[0,1,.05],start:.7,marks:[0,.5,1],
    read:(q,s)=>s===0?'两种势能差大小相同，符号如何？':s===1?(q?'力沿势能降低方向，压强沿力增大':'势能不变，力和压强梯度均为零'):
      s===2?(q?'温度固定，密度梯度与压强梯度同向':'势能不变，密度和压强梯度都为零'):'密度比　向上 '+fmt(exp(-q))+'，向外 '+fmt(exp(q)),
    draw:twoPotentials,
  },
  'td-c02-s06/22':{
    input:['小系统能量变化','kT'],range:[-2,2,.05],start:1,marks:[-1,0,1],
    drag(x,y,_old,s){
      if(s>=2&&y>268){
        const centre=s===2?360:x<360?193:534
        return (x-centre)/56
      }
      return (s>0&&y>=135&&y<202?362-x:x-362)/131
    },
    read:(q,s)=>s===0?'总能量不变，热库相应改变多少？':s===1?'热库能量变化 '+fmt(-q)+' kT':
      s===2?'热库熵变约为 '+fmt(-q)+' k':'相对参考态，权重约为 '+fmt(exp(-q))+' 倍',
    draw:energyFlow,
  },

  'td-c02-s06/24':{
    input:['上能级态数',''],range:[1,6,1],start:4,marks:[1,2,4],
    read:(m,s)=>s===0?'一个上层态和整个上层一样常见吗？':s===1?'下层态权重为 1，每个上层态为 1/2':
      s===2?'所有微观态的总权重为 '+fmt(1+m/2):
        '上层每态 '+fractionText(1,m+2)+'，上层合计 '+fractionText(m,m+2),
    draw(m,s){
      const w=566/(m+2)
      return <>
        {title('低能级不简并　能隙为 kT ln 2')}
        {arrow(87,345,87,89,ink,3)}
        {label(54,87,'能量',ink,23)}
        {label(66,318,0,muted,23)}
        {repeat(2,j=>{
          const y=308-140*j,c=j?teal:blue,n=j?m:1
          return <>
            {line(126,y,653,y,c,3)}
            {repeat(n,i=>{
              const x=390+(i-(n-1)/2)*88
              return <>
                {dot(x,y,12,c)}
                {s>=1&&label(x,y-26,s>=3?fractionText(j?1:2,m+2):j?'1/2':'1',c,24)}
              </>
            })}
          </>
        })}
        {s>=2&&<>
          {rect(77,377,2*w,45,blue)}
          {repeat(m,j=>rect(77+(2+j)*w,377,w,45,teal,'white',0,2))}
        </>}
        {foot(s===0?'每个圆点表示一个微观态':s===1?'每个数字给出一个态的相对权重':
          s===2?'蓝段计入下层权重，每个绿段计入一个上层态':
            '下层总概率 '+fractionText(2,m+2)+'　上层总概率 '+fractionText(m,m+2))}
      </>
    },
  },
  'td-c02-s06/25':{
    input:['相邻权重比 q',''],range:[.05,.9,.05],start:.5,marks:[.1,.5,.9],
    read:(q,s)=>s===0?'升高一级，权重乘以 '+fmt(q):s===1?'无限级数的总权重为 '+fmt(1/(1-q),4):
      s===2?'编号乘权重的总和为 '+fmt(q/(1-q)**2,4):'平均激发能约为 '+fmt(q/(1-q),4)+' Δ',
    draw(q,s){
      const X=(i:number)=>119+i*65,Y=(v:number)=>380-v*(s>=2?71:254)
      return <>
        {title(s<2?'蓝柱为各态的相对权重':'蓝柱为权重　绿柱为编号乘权重')}
        {arrow(75,380,75,78,ink,2.5)}{arrow(75,380,686,380,ink,2.5)}
        {repeat(s>=2?5:3,i=>{
          const v=i*(s>=2?1:.5)
          return <>
            {label(60,Y(v)+8,fmt(v),muted,23,'end')}
            {v!==0&&line(75,Y(v),670,Y(v),rule,1.5,'7 7')}
          </>
        })}
        {repeat(9,i=>{
          const p=q**i
          return <>
            {rect(X(i)-(s>=2?24:16),Y(p),s>=2?22:32,Y(0)-Y(p),blue)}
            {s>=2&&rect(X(i)+2,Y(i*p),22,Y(0)-Y(i*p),teal)}
            {label(X(i),417,i,muted,23)}
          </>
        })}
        {foot(s===0?'从基态 0 开始，只画前九个态':
          '横轴为能级编号　未画出的权重占 '+percent(q**9))}
      </>
    },
  },
  'td-c02-s06/26':{
    input:['热能比 kT/Δ',''],range:[.1,10,.1],start:1,at:{2:.2,3:10},marks:[.1,1,10],
    drag(x,y,old,s){
      if(s===0)return (392-y)/28
      if(s===1)return y>362?thermalRatio((x-321)/321,.1,10):old
      return vibration.drag(x)
    },
    read:(t,s)=>s===0?'热能和一级能隙相比有多大？':s===1?'相邻权重比 '+fmt(qLevel(t))+'，基态占 '+percent(1-qLevel(t)):
      s===2?'平均激发能约为 '+fmt(meanEnergy(t),4)+' kT':'每摩尔振动热容约为 '+fmt(heatCapacity(t),4)+' R',
    draw(t,s){
      const q=qLevel(t),g=vibration
      return s<2?<>
        {title('等间隔能级　能量从基态算起')}
        {repeat(s===0?11:8,i=>{
          const y=391-(s===0?28:40)*i
          return <>
            {(s!==0||i%2===0)&&label(65,y+7,i,muted,23)}
            {line(92,y,246,y,blue,3)}
            {s===1&&rect(321,y-10,321*(1-q)*q**i,20,teal)}
          </>
        })}
        {label(158,83,'能级编号',ink,24)}
        {s===1?<>
          {label(490,83,'各态概率',teal,24)}
          {line(321,91,321,411,muted,2)}
          {line(321,411,642,411,muted,2)}
          {label(321,441,0,muted,23)}{label(642,441,1,muted,23)}
        </>:<>
          {label(509,83,'热能与间隔对比',ink,24)}
          {rect(413,392-28*t,16,28*t,teal)}
          {rect(586,364,16,28,blue)}
          {label(421,434,'kT',teal,24)}{label(594,434,'Δ',blue,24)}
        </>}
        {foot(s===0?'每个刻度间隔对应一份能隙':'拖动基态概率条　只画出前八个态')}
      </>:<>
        {g.axes}
        {g.stroke(meanEnergy)}{g.cursor(t,meanEnergy(t))}
        {s>=3&&<>
          {g.stroke(heatCapacity,teal,.1,10,'9 7')}
          {g.cursor(t,heatCapacity(t),teal)}
        </>}
        {label(353,87,'蓝线为平均激发能 / kT',blue,23)}
        {foot(s>=3?'绿虚线为单个振动模式的摩尔热容 / R':
          t<.4?'低温时，热运动难以跨过能隙':'升温后，至少激发一级的概率怎样变化？')}
      </>
    },
  },
}
