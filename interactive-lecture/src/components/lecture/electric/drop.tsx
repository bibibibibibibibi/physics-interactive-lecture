import { blue, teal, red, ink, muted, ice, mint, rule, PI, dot, ring, line, guide, label, rect, repeat } from '../teaching/figures/kit'
import { type Instrument, scene, horizontal, fmt, result } from '../kinematics/instruments'
import { paper, gauges, keys, ticks } from '../dynamics/apparatus'
import { sign, span, plates } from './electrodes'

export const terminal=(voltage:number)=>1-voltage
const q=[1.60,3.21,4.79,8.02,12.83], n=[1,2,3,5,8]
export const residuals=(unit:number)=>q.map((v,i)=>v-unit*n[i])
export const settling=(r:number)=>2*900*9.8*r*r/(9*1.8e-5)*1e-9 // µm to mm/s
const band=paper(5,.2,-.2,1,[105,105,491,224])
const graph=paper(2,1,-1,0,[97,106,495,219])
const slide={drag:horizontal(97,495,0,2)}
function direction(v:number) {return v>0?'下降':v<0?'上升':'悬停'}
function bead(x:number,y:number,r=18) {
  return <>{ring(x,y,r+5,'#d9942722','#f6c84327',2)}{dot(x,y,r,'#eda826','#9c5512',2)}
    {dot(x-r*.33,y-r*.4,r*.21,'#fff8','none')}{line(x-r*.38,y,x+r*.38,y,ink,3)}</>
}
function tank(page:number) {
  return scene('调节板间电压','哪一支力随运动反向？','左侧箭头为速度，右侧画三力。向下为正。','电压 U / Uₛ','',[0,2,.05,.5],[0,.5,1,1.5],(u,s)=>{
    const v=terminal(u), y=220, hide=page===1&&s===1
    return <>{keys(['有效重力',ink],['电场力',blue],['阻力',teal])}
      {plates(53,97,353,248,true,u>0)}{guide(61,220,400,220)}{guide(225,220+82*v,350,220+82*v,muted)}
      {span(280,220,0,-82*v,ink)}{bead(225,y)}{label(124,201,'速度',ink,22)}
      {guide(441,223,657,223)}
      {span(467,223,0,-72,ink)}{span(550,223,0,72*u,blue)}{span(633,223,0,72*v,teal)}
      {label(467,355,'G′',ink,23)}{label(550,355,'qE',blue,23)}{label(633,355,'阻力',teal,22)}
      {gauges(['电场力 / G′',fmt(u)],['终速 / v₁',hide?'先预测':sign(v),teal],['运动状态',direction(v),ink])}</>
  },u=>result('U / Uₛ',u),slide)
}
export const drop:Instrument[]=[
  tank(1),
  scene('改变共同倍数','仅凭比值能确定质量吗？','用假想粒子作对比，两个量各自以电子的相应数值为单位。','共同倍数','',[.5,3,.1,1],[.5,1,2,3],v=><>
    {keys(['电量大小 / e',blue],['质量 / 电子质量',teal])}
    {repeat(2,i=><>{rect(92,126+i*89,492,40,ice,'none',6)}
      {rect(92,126+i*89,164*v,40,i===0?blue:teal,'none',6)}{label(625,154+i*89,fmt(v))}</>)}
    {ticks(92,312,492,6,'倍',0,.5)}
    {gauges(['比荷取绝对值','1.76 × 10¹¹ C/kg',ink],['与电子比较','相同',teal])}
  </>,v=>result('共同倍数',v),{drag:horizontal(92,492,0,3)}),
  scene('改变电压再计时','时间能给出运动方向吗？','刻线间距 0.20 mm。示例取无场终速 0.10 mm/s。','U / Uₛ','',[0,2,.05,.5],[0,.5,1,1.5],u=>{
    const v=terminal(u)
    return <>{keys(['板间区域',ink],['显微镜视野',teal])}
      {plates(50,110,290,222,true,u>0)}{bead(195,221,10)}{guide(213,221,376,163)}{guide(213,221,376,282)}
      {ring(498,222,138,muted,ink)}{repeat(9,i=>line(i===0||i===8?392:412,154+17*i,i===0||i===8?607:443,154+17*i,rule,2))}
      {span(550,222,0,-68*v,'white')}{bead(505,222,9)}
      {gauges(['运动方向',direction(v)],['速度',sign(.1*v,3)+' mm/s',ink],['两线间用时',v===0?'不通过':fmt(2/Math.abs(v))+' s',teal])}</>
  },u=>result('U / Uₛ',u),slide),
  scene('比较不同油滴','半径变为两倍时终速如何变化？','取密度差 900 kg/m³，黏度 1.8 × 10⁻⁵ Pa·s，g 取 9.8 m/s²。','半径','μm',[.8,1.6,.05,1],[.8,1,1.2,1.6],r=>{
    const g=paper(1.6,.3,0,.8,[337,115,261,212])
    return <>{keys(['无场下落',ink],['终速',blue])}{bead(161,216,22*r)}
      {span(133,216,0,-27*r**3,ink)}{span(189,216,0,27*r**3,teal)}
      {g.grid([.8,1.2,1.6],[0,.15,.3],'μm','mm/s')}{g.graph(settling)}{g.cursor(r,[settling(r),teal])}
      {gauges(['有效重力',fmt(4*PI/3*8.82*r**3)+' fN',ink],['终速',fmt(settling(r),3)+' mm/s'])}</>
  },r=>result('v₁',settling(r),'mm/s',3),{drag:horizontal(337,261,.8,1.6)}),
  tank(5),
  scene('比较两次速度','为什么有时要把速率相加？','以无场终速为单位。正方向向下。','U / Uₛ','',[.25,2,.05,1],[.5,1,1.5,2],(u,s)=>{
    const v=terminal(u)
    return <>{keys(['无场速度',ink],['有场速度',blue],['速度差',teal])}
      {guide(65,221,661,221)}{span(145,221,0,-121,ink)}{span(356,221,0,-121*v,blue)}
      {guide(145,342,565,342)}{guide(356,221+121*v,565,221+121*v)}{span(565,221+121*v,0,-121*u)}
      {gauges(['v₁','+1',ink],['v₂',sign(v)],['v₁ − v₂',s<3?'先判断':fmt(u),teal])}</>
  },u=>result('v₂ / v₁',terminal(u)),slide),
  scene('逐组读数','哪些台阶没有出现？','示例电量单位为 10⁻¹⁹ C。候选步长为 1.602。','组号','',[1,5,1,1],[1,3,4,5],(i,s)=>{
    const k=i-1
    return <>{keys(['五组示例值',blue],['候选电量单位',teal])}
      {ticks(80,310,536,8,'倍')}{q.map((a,j)=><g key={j}>
        {line(80+a/1.602*67,301,80+a/1.602*67,173,j===k?teal:rule,3)}
        {dot(80+a/1.602*67,173,j===k?11:7,j===k?teal:blue)}
        {label(80+a/1.602*67,141,a.toFixed(2),j===k?teal:ink,22)}
      </g>)}
      {gauges(['第 '+i+' 组',q[k].toFixed(2)],['比值',s<2?'试算':(q[k]/1.602).toFixed(3),teal],['偏差',s<3?'待比较':sign(residuals(1.602)[k],3),ink])}</>
  },i=>'读数 '+q[i-1].toFixed(2),{discrete:true,drag:([x])=>1+q.reduce((a,b,j)=>Math.abs(x-80-b*67/1.602)<Math.abs(x-80-q[a]*67/1.602)?j:a,0)}),
  scene('微调候选电量','哪一组读数区分能力最强？','按 1、2、3、5、8 倍计算偏差，单位为 10⁻¹⁹ C。','候选值','',[1.58,1.62,.001,1.602],[1.59,1.6,1.602,1.61],u=>{
    const err=residuals(u)
    return <>{keys(['带内',teal],['超出假设范围',red])}
      {band.grid([1,2,3,4,5],[-.2,-.1,0,.1,.2],'组号','偏差')}{band.area(()=>.02,1,5,mint)}{band.area(()=>-.02,1,5,mint)}
      {err.map((v,i)=><g key={i}>{dot(...band.point(i+1,v),9,Math.abs(v)<=.02?teal:red)}</g>)}
      {gauges(['最大绝对偏差',fmt(Math.max(...err.map(Math.abs)),3),ink],['容许带内',err.filter(v=>Math.abs(v)<=.02).length+' / 5',teal])}</>
  },u=>result('候选值',u,'',3),{drag:horizontal(110,480,1.58,1.62)}),
  scene('寻找零点','怎样从图上读出悬停电压？','横纵轴均为比值。向下为正。','U / Uₛ','',[0,2,.05,1],[0,.5,1,1.5],u=><>
    {keys(['终速比',blue],['当前工作点',teal])}{graph.grid([0,.5,1,1.5,2],[-1,-.5,0,.5,1],'U/Uₛ','v₂/v₁')}
    {graph.graph(terminal)}{graph.cursor(u,[terminal(u),teal])}
    {gauges(['终速比',sign(terminal(u))],['运动状态',direction(terminal(u)),teal])}
  </>,u=>result('v₂ / v₁',terminal(u)),slide),
]
