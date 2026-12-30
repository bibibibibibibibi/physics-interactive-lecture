import { COURSE_BASE } from '@/lib/course'
import { arrow, blue, curve, dot, guide, ice, ink, label, line, mint, muted, path, rect, red, ring, teal } from '../teaching/figures/kit'
import { series } from './graphs'
import type { Course } from './pages'

// Schematics for the events in the first recorded sentences. The experiment
// is a separate comparison and can have a different initial condition.
const particles=(x:number,y:number,w:number,h:number,n:number,r=6)=>
  series(n,i=>dot(x+((i*37+13)%103)/103*w,y+((i*i*71+23*i+11)%107)/107*h,r,i%4?blue:teal))
function cylinder(locked:boolean,x:number,y:number,w:number,h:number){
  return <>
    {rect(x,y,w,h,ice,ink,5,4)}
    {particles(x+14,y+24,w-35,h-36,17,5)}
    {rect(x-3,y-4,w+6,20,muted)}
    {line(x+w/2,y-4,x+w/2,y-63,ink,9)}
    {locked ? <>{rect(x-25,y-8,25,23,red)}{rect(x+w,y-8,25,23,red)}</>:
      <>{arrow(x+w*.73,y-23,x+w*.73,y-95,teal,5,18)}</>}
  </>
}
function engine(fridge:boolean,dual:boolean) {
  return <>
    {rect(65,42,590,74,'#ffe8df','none',9)}
    {rect(65,390,590,74,ice,'none',9)}
    {label(360,89,fridge?'室内':'高温热源',red,27)}
    {label(360,438,fridge?'箱内':'低温热源',blue,27)}
    {series(dual?2:1,i=>{
      const x=dual?160+i*330:315
      return <>
        {ring(x,251,67,teal,mint,3)}
        {label(x,259,dual?(i?'乙':'甲'):fridge?'冰箱':'工质',ink,26)}
        {arrow(x,fridge?183:117,x,fridge?117:183,red,5,18)}
        {arrow(x,fridge?390:319,x,fridge?319:390,blue,5,18)}
        {arrow(fridge?537:x+68,251,fridge?383:x+181,251,ink,5,19)}
        {label(x+131,225,fridge?'100 J':'功',ink,24)}
      </>
    })}
    {!dual&&<>
      {label(283,161,fridge?'?':'800 J',red,25,'end')}
      {label(283,366,fridge?'300 J':'500 J',blue,25,'end')}
    </>}
  </>
}
function freeExpansion(){
  return <>
    {rect(72,94,576,264,'white',ink,10,7)}
    {rect(77,99,283,254,ice)}
    {particles(93,120,249,214,28)}
    {line(360,95,360,356,ink,5)}{rect(350,193,20,66,red)}
    {label(504,235,'真空',ink,29)}
    {label(219,403,'体积 V',blue,24)}{label(502,403,'体积 V',ink,24)}
    {label(360,466,'打开中间的阀门　外壁绝热且固定',muted,22)}
  </>
}
function scene({id,lesson}:Course) {
  const {lab}=lesson
  switch(id){
    case 'td-c01-s02':
      return <>
        {path('M108 126V405H610V126',ink,5)}
        {rect(111,245,496,157,ice)}
        {rect(211,52,33,269,'white',ink,14,3)}
        {line(227,337,227,139,red,13)}{dot(227,341,27,red)}
        {series(11,j=>line(246,84+j*18,259+(j%5?0:15),84+j*18,ink,2))}
        {path('M436 114V274l-19 12 38 24-38 24 38 24 16-12 V114',teal,4)}
        {ring(454,93,40,ink,'white',3)}{label(454,104,'Ω',teal,31)}
        {label(360,464,'同一杯水　两种测温属性',ink,26)}
      </>
    case 'td-c01-s03':case 'td-c02-s07':
      return <>
        {series(2,i=>{
          const x=106+292*i
          return <>{cylinder(id==='td-c02-s07'||i===1,x,171,214,196)}
            {arrow(x+103,436,x+103,374,red,5,17)}
            {label(x+103,477,id==='td-c02-s07'?(i?'刚性双原子':'单原子'):(i?'锁住':'可移动'),ink,24)}</>
        })}
      </>
    case 'td-c01-s04':
      return <>
        {particles(70,50,586,360,76,5)}
        {ring(360,238,106,teal,mint,4)}{label(360,247,'花粉微粒',ink,29)}
        {guide(441,160,554,74)}{label(594,70,'视野',ink,24)}
        {label(360,468,'示意图　大小和数目不按比例',muted,24)}
      </>
    case 'td-c01-s06':return lab.draw(1.6,false)
    case 'td-c02-s01':
      return <>
        {label(91,57,'探测器信号',ink,26,'start')}
        {arrow(91,366,91,86,ink,3,18)}{arrow(91,366,671,366,ink,3,18)}
        {rect(154,119,208,244,ice)}
        {series(33,i=>{
          const x=104+((i*i*73+i*17)%563)
          return line(x,364,x,320-((i*53)%171),blue,4)
        })}
        {label(258,105,'时间窗',teal,25)}
        {label(644,404,'时间',ink,25)}
        {label(360,477,'每个脉冲表示一次碰壁',muted,23)}
      </>
    case 'td-c02-s05':case 'td-c03-s05':
      return <>
        {rect(90,98,338,294,ice)}
        {path('M428 229 V98 H90 V392 H428 V261',ink,5)}
        {particles(113,121,286,250,33)}
        {arrow(349,249,592,235,teal,5,17)}
        {rect(605,159,23,172,muted)}
        {label(429,60,id==='td-c02-s05'?'小孔':'入口',ink,25)}
        {label(613,369,'探测屏',ink,24)}
        {label(360,466,id==='td-c02-s05'?'体内抽样　　　　出孔计数':'只接收途中没有碰撞的分子',muted,24)}
      </>
    case 'td-c02-s06':
      return <>
        {rect(223,54,276,360,ice,ink,7,4)}
        {particles(244,73,231,320,48)}
        {rect(226,203,270,65,'#89cfc3aa',teal,0,2)}
        {arrow(595,121,595,299,ink,4,15)}{label(628,214,'g',ink,28)}
        {arrow(117,412,117,58,ink,3,16)}{label(86,65,'z',ink,25)}
        {label(360,466,'等温气柱中取一薄层',muted,24)}
      </>
    case 'td-c03-s01':case 'td-c03-s06':
      return <>
        {rect(52,95,616,307,ice)}{rect(52,78,616,17,muted)}{rect(52,402,616,17,muted)}
        {particles(80,113,552,268,52,6)}
        {guide(55,247,666,247,teal)}
        {id==='td-c03-s01'&&<>{arrow(212,43,514,43,red,5,18)}
          {series(4,i=>arrow(104,134+73*i,328-52*i,134+73*i,blue,5,14))}</>}
        {dot(399,317,12,red)}{arrow(399,317,512,177,red,4,16)}
        {label(360,467,'追踪一次跨层运动',muted,24)}
      </>
    case 'td-c03-s02':
      return <>
        {rect(70,111,580,101,ice,ink,7,3)}
        {particles(333,127,57,70,37)}
        {rect(70,299,580,101,ice,ink,7,3)}
        {series(34,i=><>{dot(360-(i/34)**2*228,315+(i*43%71),5,blue)}{dot(360+(i/34)**2*228,315+(i*43%71),5,blue)}</>)}
        {guide(360,66,360,432)}
        {label(360,55,'一小团标记粒子',ink,25)}{label(360,466,'较晚时刻的分布示意',muted,23)}
      </>
    case 'td-c04-s01':case 'td-c04-s02':case 'td-c04-s03':case 'td-c05-s01':
      return <>
        {cylinder(false,175,169,370,236)}
        {id==='td-c04-s01'&&series(8,i=>dot(196+18*i,154,9,red))}
        {id==='td-c04-s02'&&<>{arrow(287,154,287,68,red,5,16)}{arrow(287,191,287,277,blue,5,16)}
          {label(246,62,'活塞受力',red,24)}{label(286,312,'气体受力',blue,23)}</>}
        {(id==='td-c04-s03'||id==='td-c05-s01')&&arrow(361,477,361,412,red,6,18)}
        {label(481,463,id==='td-c04-s03'||id==='td-c05-s01'?'传热':'气体',ink,23)}
      </>
    case 'td-c04-s04':case 'td-c05-s04':return freeExpansion()
    case 'td-c04-s05':case 'td-c05-s03':
      return <>
        {arrow(95,400,95,63,ink,3,16)}{arrow(95,400,659,400,ink,3,16)}
        {label(68,84,'p',ink,26)}{label(659,436,'V',ink,26)}
        {id==='td-c04-s05'?<>
          {curve(x=>[175+(x-1)*410,402-270/x],1,2,blue,4)}
          {curve(x=>[175+(x-1)*410,402-270/x**(5/3)],1,2,teal,4)}
          {guide(585,138,585,398)}
        </>:<>
          {path('M175 132 Q190 284 585 324',blue,4)}
          {path('M175 132 Q560 143 585 324',teal,4)}
          {dot(585,324,8,ink)}{label(616,322,'B',ink,26)}
        </>}
        {dot(175,132,8,ink)}{label(153,119,'A',ink,26)}
        {label(360,475,id==='td-c04-s05'?'哪一条是等温线？':'两条连接 A、B 的可逆路径',muted,24)}
      </>
    case 'td-c04-s07':return engine(false,false)
    case 'td-c04-s08':return engine(true,false)
    case 'td-c05-s02':return engine(false,true)
    case 'td-c06-s01':
      return <>
        {series(2,i=><>
          {rect(40+330*i,77,291,302,'#f2f6ff',muted,8,2)}
          {series(49,j=>dot(62+i*330+(j%7)*39+Math.sin(i+3*j)*7,103+Math.floor(j/7)*42+Math.cos(i+j*7)*7,14,j%8?blue:teal))}
          {label(183+i*330,419,i?'乙':'甲',ink,24)}
        </>)}
        {label(360,476,'局部排列相近的两张快照示意',muted,23)}
      </>
    case 'td-c06-s02':
      return <>
        {label(360,63,'同样大小的两滴水',ink,26)}
        {series(3,i=>{
          const x=[116,280,560][i],r=70*(i===2?Math.cbrt(2):1)
          return <>
            {ring(x,242,r,teal,mint,3)}
            {dot(x,242,4,teal)}
            {line(x,242,x+r,242,ink,3)}
            {label(x,381,i===2?'半径 R′':'半径 R',ink,23)}
          </>
        })}
        {arrow(368,242,451,242,blue,5,18)}
        {label(361,468,'合并前后保持水的总体积不变',muted,23)}
      </>
    case 'td-c06-s03':
      return <>
        {label(355,71,'气温 25 °C　　　露点 18 °C',ink,27)}
        {series(2,i=><>
          {rect(65+320*i,140,270,220,i?mint:ice,muted,8,3)}
          {label(200+320*i,265,i?'20 °C':'16 °C',i?teal:blue,46)}
          {label(200+320*i,404,i?'乙砖':'甲砖',ink,25)}
        </>)}
        {label(360,470,'两块砖接触同一团空气',muted,23)}
      </>
    case 'td-c06-s04':case 'td-c06-s05':
      return <>
        {series(2,i=>{
          const x=96+297*i,y=i?192:89,boundary=i?294:316
          return <>
            {rect(x,y,226,boundary-y,ice,ink,3)}
            {rect(x,boundary,226,382-boundary,mint,ink,3)}
            {rect(x,y-12,226,19,muted)}
            {label(x+113,y+68,'蒸气',blue,24)}
            {label(x+113,356,'液体',teal,24)}
          </>
        })}
        {arrow(329,257,383,257,ink,3,15)}
        {label(360,470,'恒温压缩　均在两相共存区',muted,24)}
      </>
    default:return lab.draw(lab.stops[0],false)
  }
}
export function OpeningPicture({course}:{course:Course}) {
  const first=course.pages[0]
  const photo=first.media.find(e=>e.type==='img')
  return <figure className="iq-cover iq-cover-source">
    {photo?<img className="iq-image" alt={photo.label||course.name} src={COURSE_BASE+photo.src}/>:
    <svg className="iq-picture" role="img" aria-label={first.prompt} viewBox="0 0 720 502">{scene(course)}</svg>}
    {photo?.label && <figcaption>{photo.label}</figcaption>}
  </figure>
}
