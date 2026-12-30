import type { Sketches } from './sketch'
import {
  PI, arc, arrow, blue, cos, dot, guide, ice, ink, label, line, measure, mint,
  muted, num, path, rect, red, repeat, ring, rule, sin, teal,
} from '../teaching/figures/kit'
import { along, degree } from './graphs'
import { kB, nA, scatter } from './sketches-1-common'

const moleculeMass=.028/nA
const normal=(a:number)=>a===90?0:500*cos(a*degree)
const impulse=(a:number)=>2*moleculeMass*normal(a)
const fillPercent=(ratio:number)=>100*PI/6*ratio**3
const pressure=(j:number)=>2*j/(3*2) // joules in 2 litres give kPa
const standardP=(x:number)=>x?101325:100000
function tenPower(n:number) {
  return '10'+String(n).split('').map(ch=>ch==='-'?'⁻':'⁰¹²³⁴⁵⁶⁷⁸⁹'[+ch]).join('')
}

function wall(x:number,top:number,base:number) {
  return <>
    {rect(x,top,24,base-top,ice)}
    {line(x,top,x,base,ink,5)}
    {repeat(10,i=>line(x+4,top+17+i*(base-top-23)/9,x+20,top+2+i*(base-top-23)/9,muted,2))}
  </>
}

export const kinetic: Sketches = {
  'td-c01-s05/2':{
    input:['直径与间距比',''],range:[.05,.9,.01],start:.1,marks:[.1,.45,.9],
    drag:x=>Math.abs(x-119)/65,
    draw(f,s){
      const d=130*f
      return <>
        {label(360,46,'用每个分子平均占有的立方体估计间距',ink,25)}
        {measure(119,249,130,'特征间距',muted)}
        {repeat(2,i=>repeat(3,j=>rect(54+130*j,147+130*i,130,130,'none',rule,1,1.7)))}
        {repeat(2,i=>repeat(3,j=>ring(119+130*j,212+130*i,d/2,blue,ice,2.7)))}
        {line(119-d/2,212,119+d/2,212,red,3)}
        {label(249,457,'球形分子示意，直径按比例画出',muted,23)}
        {wall(630,109,400)}
        {label(551,91,'静止平壁',ink,24)}
        {s<2?<>
          {ring(534,256,d/2,teal,mint,3)}
          {arrow(534+d/2,256,627,256,teal,4,12)}
        </>:<>
          {guide(462,255,634,255)}
          {arrow(486,150,630,255,blue,4.5)}
          {arrow(630,255,486,360,teal,4.5)}
          {arrow(486,150,630,150,red,3,12)}
          {label(552,138,'法向分量',red,23)}
          {label(544,439,'光滑弹性壁',teal,23)}
        </>}
      </>
    },
    read:(f,s)=>s<1?'缩小直径，观察分子间的空隙':
      '球体占总体积约 '+num(fillPercent(f),3)+'%'+(f>=.5?'，已不稀薄':''),
  },
  'td-c01-s05/4':{
    input:['入射角','°'],range:[0,90,1],start:60,marks:[60,0,90],
    drag:(x,y)=>Math.atan2(Math.abs(252-y),Math.max(0,462-x))/degree,
    draw(a,s){
      const dx=192*cos(a*degree),dy=192*sin(a*degree)
      const separation=a===0&&s>=2?9:0
      return <>
        {label(345,40,'氮分子　500 m/s',ink,27)}
        {wall(462,55,450)}
        {guide(65,252,665,252)}
        {label(113,285,'法线',muted,24)}
        {label(128,109,'入射角 '+a+'°',blue,26)}
        {arrow(462-dx,252-dy-separation,462,252-separation,blue,5,18)}
        {a>0&&arc(462,252,65,PI-a*degree,PI,blue,2.6)}
        {s>=2&&<>
          {arrow(462,252+separation,462-dx,252+dy+separation,teal,5,18)}
          {a>0&&a<90&&guide(462-dx,252-dy,462-dx,252+dy)}
          {arrow(462-dx,252,462,252,red,3.4,14)}
          {label(129,161,'法向 '+num(normal(a),3)+' m/s',red,24)}
          {label(103,392,a===0?'原路反射':a===90?'擦边极限':'反射',teal,24)}
        </>}
        {s>=3&&<>
          {arrow(487,252,487+174*normal(a)/500,252,red,6)}
          {label(586,210,'壁受冲量',red,24)}
          {label(586,307,a===90?'为零':'向右',red,24)}
        </>}
        {s>=1&&label(285,482,'单个分子质量约 4.65 × 10⁻²⁶ kg',ink,23)}
      </>
    },
    read:(a,s)=>s<1?'摩尔质量 28 g/mol，先换成千克':s<2?'角度从法线量起':s===2?'切向速度不变，法向速度反号':
      a===90?'擦边极限下法向冲量为零':'壁受冲量约 '+num(impulse(a)*1e23,3)+' × 10⁻²³ N·s',
  },
  'td-c01-s05/7':{
    input:['快慢速率比',''],range:[1,3,.25],start:2,marks:[1,2,3],
    drag:(x,y,_old,s)=>s===0||y>365?(x-181)/78:(574-x)/132,
    draw(r,s){
      return <>
        {label(360,45,'六向模型，同种分子，两组数密度相同',ink,25)}
        {label(360,91,'只画朝右壁飞来的分子，观察时间相同',muted,23)}
        {wall(574,119,407)}
        {repeat(2,i=>{
          const y=180+157*i, c=i?teal:blue, ratio=i?r:1, reach=132*ratio
          return <>
            {label(96,y+9,i?'乙组':'甲组',c,25)}
            {s>=1&&<>
              {rect(574-reach,y-53,reach,106,i?mint:ice)}
              {guide(574-reach,y-53,574-reach,y+53,c)}
            </>}
            {repeat(12,j=>{
              const x=556-33*j
              return dot(x,y-27+54*scatter(j,3),7,s>=1&&x<574-reach?rule:c)
            })}
            {arrow(181,y+38,181+78*ratio,y+38,c,4,13)}
            {s>=1&&arrow(599,y,599+32*ratio,y,red,5,13)}
          </>
        })}
        {label(360,463,s>=1?'色块为能赶到的范围，红箭头为单次冲量':'箭头长度表示速率，甲组作参照',muted,23)}
      </>
    },
    read:(r,s)=>s<1?'两组速率不同时，墙上样本还各半吗？':
      s===1?'乙的通量与单次冲量均为甲的 '+num(r)+' 倍':
        s===2?'乙的压强贡献为甲的 '+num(r*r,4)+' 倍':
          '乙在碰壁样本中约占 '+num(100*r/(1+r),3)+'%',
  },
  'td-c01-s05/10':{
    input:['坐标轴转角','°'],range:[0,90,1],start:30,at:{3:0,4:45},marks:[0,45,90],
    drag:(x,y)=>Math.atan2(Math.max(0,250-y),Math.max(0,x-217))/degree,
    draw(a,s){
      const c=cos(a*degree), b=sin(a*degree)
      const ax=217, ay=250, l=143, ux=ax+l*c*c, uy=ay-l*c*b
      return <>
        {label(360,36,'沿水平正反向等速运动，转动坐标轴',ink,25)}
        {arrow(ax-123*c,ay+123*b,ax+160*c,ay-160*b,muted,2.8,13)}
        {arrow(ax+123*b,ay+123*c,ax-160*b,ay-160*c,muted,2.8,13)}
        {label(ax+181*c,ay-183*b+9,'x',muted,25)}
        {label(ax-180*b,ay-183*c+9,'y',muted,25)}
        {arrow(ax,ay,ax+l,ay,blue)}
        {arrow(ax,ay,ax-l,ay,blue)}
        {s>=1&&<>
          {arrow(ax,ay,ux,uy,red,4,14)}
          {arrow(ux,uy,ax+l,ay,teal,4,14)}
        </>}
        {dot(ax,ay,6,ink)}
        {label(206,410,'蓝色为一对相反速度',blue,23)}
        {label(206,463,'两者的 z 分量均为零',muted,23)}
        {label(551,102,'平方占比',ink,25)}
        {repeat(3,i=>{
          const f=[c*c,b*b,0][i], y=146+i*74
          return <>
            {label(453,y+23,['x','y','z'][i],ink,24)}
            {rect(478,y,180,27,ice,rule,3,1.5)}
            {s>=1&&rect(478,y,180*f,27,i?teal:red,'none',3)}
          </>
        })}
        {s>=3&&<>
          {guide(538,136,538,335,ink)}
          {label(551,388,'虚线为各向同性时',muted,23)}
          {label(551,427,'每轴平均占比 ⅓',ink,24)}
        </>}
      </>
    },
    read:(a,s)=>s<1?'平均速度为零，三个方向就等价吗？':
      '水平方向粒子对，x 分量平方占 '+num(100*cos(a*degree)**2,3)+'%',
  },
  'td-c01-s05/11':{
    input:['速率与原值比',''],range:[.5,2,.05],start:1,at:{1:1.5,2:2,3:1.5,4:2},marks:[1,2,.5],
    drag:(x,y)=>y>317?Math.sqrt(Math.max(0,(x-171)/102)):(x-171)/102,
    draw(r,s){
      const angle=s===2?60:0
      return <>
        {label(360,44,s===2?'单看与法线成 60° 的一束':'同速六向模型，数密度和粒子质量固定',ink,25)}
        {label(360,89,'各项均与原速率下的同项相比',muted,24)}
        {repeat(3,i=>{
          const y=157+107*i, c=[blue,teal,red][i]
          const f=i===2?r*r:r
          const w=102
          return <>
            {label(141,y+7,['碰壁通量','单次冲量','压强贡献'][i],c,24,'end')}
            {rect(171,y-20,w,40,'#f2f6fc',rule,2,2)}
            {(s>=1||i===0)&&<>
              {rect(171,y-20,w*f,40,c)}
              {guide(171+w,y-34,171+w,y+34,ink)}
              {label(701,y+9,num(f,4)+' 倍',c,23,'end')}
            </>}
          </>
        })}
        {label(360,467,angle?'入射角不变，法向速度也随速率同比变化':'虚线标出原值',muted,24)}
      </>
    },
    read:(r,s)=>s<1?'看通量后，预测单次冲量和压强':
      s===1?'两项相乘，压强是原来的 '+num(r*r,4)+' 倍':
        s===2?'只取飞向右壁的入射束':'在两种模型中，压强都随速率平方变化',
  },
  'td-c01-s05/15':{
    input:['气体体积','L'],range:[10,40,1],start:25,marks:[10,25,40],
    drag:along(0,40,82,636),
    draw(v,s){
      const w=v*554/40
      return <>
        {label(360,47,'一定量理想气体，保持 300 K',ink)}
        {label(360,97,s<1?'粒子总数取 6.022 × 10²³ 个':'示例取 1 mol，约 6.022 × 10²³ 个粒子',muted,24)}
        {rect(82,153,w,168,ice)}
        {path('M652 153 H82 V321 H652',ink,4)}
        {repeat(30,i=>dot(94+(w-24)*scatter(i,2),164+148*scatter(i,3),7,blue))}
        {rect(82+w,149,13,176,teal,ink,3)}
        {line(95+w,237,670,237,muted,6)}
        {measure(82,82+w,368,num(v)+' L',ink,true)}
        {label(360,469,s>=3?'数密度约 '+num(nA/(v*1e-3)/1e25)+' × 10²⁵ m⁻³':'移动活塞，粒子总数固定',blue,25)}
      </>
    },
    read:(v,s)=>s<1?'怎样从粒子总数换成物质的量？':
      s<2?'物质的量固定，改变体积':s<3?'每个粒子的能量尺度约 4.14 × 10⁻²¹ J':
        '压强约 '+num(nA*kB*300/v)+' kPa',
  },
  'td-c01-s05/17':{
    input:['每瓶总平动能','J'],range:[150,600,15],start:300,marks:[150,300,600],
    drag:along(0,600,74,578),
    draw(e,s){
      return <>
        {label(360,44,'各装 2 L 平衡理想气体，总平动能相同',ink,25)}
        {repeat(2,i=>{
          const x=197+326*i, c=i?teal:blue
          return <>
            {label(x,105,i?'双原子气体':'单原子气体',c,25)}
            {rect(x-120,131,240,146,i?mint:ice,ink,8)}
            {repeat(8,j=>{
              const a=x-89+59*(j%4),b=168+70*Math.floor(j/4)
              return <g transform={`translate(${a} ${b}) rotate(${71*j})`}>
                {i?<>{ring(-9,0,10,c,'white')}{ring(9,0,10,c,'white')}</>:dot(0,0,11,c)}
                {s>=1&&dot(0,0,4,red)}
              </g>
            })}
            {label(x,324,s>=3?'压强 '+num(pressure(e))+' kPa':'压强 ？',c,25)}
          </>
        })}
        {repeat(2,i=><>
          {rect(74,356+55*i,.84*e,24,i?teal:blue)}
          {label(597,376+55*i,e+' J',i?teal:blue,24,'start')}
        </>)}
        {label(360,480,s>=1?'红点标质心，只比较分子质心的平动能':'色条长度表示总平动能',muted,23)}
      </>
    },
    read:(e,s)=>s<1?'比较两瓶气体，它们的压强相同吗？':
      s===1?'分子的转动能不计入平动能':s===2?'每瓶平动能密度 '+num(e/2)+' J/L':'两瓶气体压强都是 '+num(pressure(e))+' kPa',
  },
  'td-c01-s05/19':{
    input:['压强条件',''],range:[0,1,1],start:1,marks:[1,0],
    drag:(_,y)=>(y-151)/143,
    format:x=>x?'1 atm':'1 bar',
    draw(x,s){
      const X=(p:number)=>98+(p-99500)*.26
      return <>
        {label(360,52,'同样取 0 °C，比较两种压强规定',ink)}
        {repeat(2,i=>{
          const y=151+143*i,p=standardP(i), c=i===x?blue:muted
          return <>
            {label(89,y-35,i?'1 atm':'1 bar',c,26,'start')}
            {line(98,y,618,y,rule,3)}
            {s>=1&&<>
              {line(98,y,X(p),y,c,i===x?7:3)}
              {dot(X(p),y,i===x?10:7,c)}
              {label(618,y-35,p+' Pa',c,26,'end')}
            </>}
            {i===x&&arrow(35,y,82,y,teal,4,12)}
          </>
        })}
        {s>=1?<>
          {line(98,357,618,357,ink,2.4)}
          {repeat(5,i=><>
            {line(98+130*i,357,98+130*i,367,ink,2)}
            {label(98+130*i,401,99500+500*i,muted,23)}
          </>)}
          {label(360,466,'压强 / Pa　局部放大',ink,25)}
        </>:label(360,418,'两种条件的数值完全相同吗？',muted,25)}
      </>
    },
    read:(x,s)=>s<1?(x?'本例标准状况选 1 atm':'另取 1 bar 作对照'):s===1?'0 °C 合 273.15 K，压强相差 1325 Pa':
      '理想气体数密度约 '+num(standardP(x)/(kB*273.15)*1e-25)+' × 10²⁵ m⁻³',
  },
  'td-c01-s05/20':{
    input:['探测面积','m²'],range:[-19,0,1],start:0,at:{2:-4,3:-19,4:-19},marks:[0,-4,-19],
    format:e=>e===0?'1 m²':e===-4?'1 cm²':tenPower(e)+' m²',
    drag:along(-19,0,94,626),
    draw(e,s){
      const X=(u:number)=>94+28*(u+19)
      const show=s>=3||s===2&&e>=-4||s===1&&e===0
      return <>
        {label(360,46,'六向模型，观察 1 s',ink)}
        {label(360,96,'数密度 2.7 × 10²⁵ m⁻³　平均速率 500 m/s',muted,24)}
        {show&&guide(X(e),208,X(e),345)}
        {repeat(2,i=>{
          const y=i?357:194,c=i?teal:blue
          return <>
            {label(94,y-58,i?'平均碰壁次数':'面积 / m²',c,25,'start')}
            {label(647,y-58,i?show?'2.25 × '+tenPower(27+e):'？':e?tenPower(e):'1',c,26,'end')}
            {line(94,y,626,y,ink,2.8)}
            {repeat(20,j=>{
              const u=j-19, tick=[0,7,13,19].includes(j)
              return <>
                {line(X(u),y,X(u),y+(tick?16:8),ink,2)}
                {tick&&(!i||s>=3)&&label(X(u),y+49,i?'2.25 × '+tenPower(27+u):u?tenPower(u):'1',muted,23)}
              </>
            })}
            {(!i||show)&&dot(X(e),y,9,c)}
          </>
        })}
        {label(360,480,'两条尺都按十倍分格',muted,24)}
      </>
    },
    read:(e,s)=>s<1?'先算每秒每平方米的碰壁数':s<2?'每平方米每秒约 2.25 × 10²⁷ 次':
      s===2&&e<-4?'面积继续减小，计数会怎样？':'每秒约 2.25 × '+tenPower(27+e)+' 次',
  },
  'td-c01-s05/22':{
    input:['乙甲分子质量比',''],range:[1,9,.25],start:4,marks:[1,4,9],
    draw(r,s){
      const scale=Math.sqrt(r)
      return <>
        {label(360,45,'两瓶平衡理想气体，压强和数密度相同',ink,26)}
        {repeat(2,i=>{
          const x=i?519:201,c=i?teal:blue,k=i?scale:1
          return <>
            {label(x,104,i?'乙　质量 '+num(r)+' m':'甲　质量 m',c,25)}
            {s<2?<>
              {rect(x-116,148,232,189,i?mint:ice,ink,8)}
              {repeat(15,j=>dot(x-99+198*scatter(j,2),161+159*scatter(j,3),8,c))}
              {label(x,394,s===0?'温度 ？':'温度 T',c,26)}
            </>:<>
              {s===2&&<>
                {arrow(x-90,236,x-90+180/k,236,c,5)}
                {label(x,196,'平均速率 × '+num(1/k,3),c,24)}
              </>}
              {s>=3&&rect(x-90,379-65*k,180/k,65*k,i?mint:ice,c)}
              {line(x-90,379,x-90+180/k,379,c,5)}
              {line(x-90,369,x-90,389,c)}
              {line(x-90+180/k,369,x-90+180/k,389,c)}
              {s>=3&&label(x,354-65*k,'平均冲量 × '+num(k,3),c,24)}
              {label(x,422,'通量 × '+num(1/k,3),c,24)}
            </>}
          </>
        })}
        {label(360,479,s<2?'两个容器等容，每个点代表同样多的分子':
          s===2?'各向同性、速率分布形状相同，以甲为基准':'以甲为基准，矩形面积表示压强',muted,23)}
      </>
    },
    read:(r,s)=>s<1?'改变分子质量，温度能不同吗？':s===1?'同压强和数密度决定同温度':
      s===2?'乙的通量约为甲的 '+num(1/Math.sqrt(r),3)+' 倍':'碰壁通量乘平均法向冲量，两瓶相等',
  },
}
