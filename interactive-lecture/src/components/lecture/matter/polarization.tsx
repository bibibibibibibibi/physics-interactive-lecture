import {blue,teal,red,ink,muted,ice,mint,rule,repeat,line,rect,ring,arrow,label,sin,cos,PI,deg,guide,arc} from '../teaching/figures/kit'
import {ion, span, sign} from '../electric/electrodes'
import {keys, gauges} from '../dynamics/apparatus'
import {fmt, type Instrument} from '../kinematics/instruments'
import {lab, plate, field, axisDrag, chart} from './bench'

function molecule(x:number,y:number,a:number,d:number) {
  const u=cos(a)*d,v=sin(a)*d
  return <>{ring(x,y,36,rule,ice,1.5)}
    {Math.abs(d)<1?ring(x,y,11,blue,red,5):<>{line(x-u,y+v,x+u,y-v,ink,3)}
      {ion(x-u,y+v,-1,8)}{ion(x+u,y-v,1,8)}</>}</>
}
function comparison(page:number) {
  return lab('更换填满板间的材料','场强和电量能否同时保持原值？','忽略边缘效应。各量与填充前比较。','εᵣ','',[1,6,.01,1],[1,2,4,6],(v,s)=>{
    const show=page!==1||s>1
    return <>{keys([page===10&&s<2?'甲':'断开电源',blue],[page===10&&s<3?'乙':'接恒压源',teal])}
      {[1/v,1].map((e,i)=>{
        const x=56+350*i
        return <g key={i}>{rect(x,102,258,166,mint,'none',3)}
          {field(x,102,258,166,e)}{plate(x,102,258,1)}{plate(x,268,258,-1)}
          {label(x+129,333,i?'U = U₀':'Q = Q₀',ink)}</g>
      })}
      {page===10?gauges(['甲 · U / U₀',fmt(1/v,3),blue],['乙 · Q / Q₀',fmt(v),teal],['共同 C / C₀',fmt(v),ink]):
      gauges(['断开后 E / E₀',show?fmt(1/v,3):'？',blue],['恒压 E / E₀',show?'1':'？',teal],['恒压 Q / Q₀',show?fmt(v):'？',ink])}</>
  },(v,s)=>page===10&&s<3?'比较甲、乙两组读数，再判断接线方式':'定电量时电压比 '+fmt(1/v,3)+'，定电压时电量比 '+fmt(v))
}
const offsets=[-11,5,-3,9,-7,1,11,-5,3,-9,7,-1]
export const average=(v:number)=>offsets.reduce((s,k)=>s+cos(k*v*deg/12),0)/offsets.length
export const polarization:Instrument[]=[
  comparison(1),
  lab('调强外电场','电荷能否离开原来的分子？','向右施加外场，比较静电平衡后的响应。','外场强度比','',[0,1,.01,0],[0,.5,1],v=>
    <>{keys(['导体',blue],['电介质',teal])}
      {span(221,88,278*v,0,ink)}
      {rect(53,128,261,215,ice,rule,14)}
      {repeat(5,i=><g opacity={v}>{ion(75,154+i*40,-1,12)}{ion(292,154+i*40,1,12)}</g>)}
      {label(184,244,'E = 0',ink)}
      {repeat(6,i=>molecule(433+i%3*96,180+Math.floor(i/3)*109,0,v*22))}
      {gauges(['金属','自由电荷重排'],['电介质','局部极化',teal])}</>,v=>'外场相对强度 '+fmt(v)),
  lab('转动永久偶极子','宏观极化为零时，分子有偶极矩吗？','无外场，两两反向的样本。','整体转角 / π','',[0,1,.01,0],[0,.5,1],v=>
    <>{keys(['无极分子',blue],['有极分子',red])}
      {repeat(6,i=><>{molecule(83+i%3*99,151+Math.floor(i/3)*130,0,0)}
        {molecule(438+i%3*99,151+Math.floor(i/3)*130,(v+i%3*.72+Math.floor(i/3))*PI,22)}</>)}
      {gauges(['单个无极分子','p₀ = 0'],['单个有极分子','p₀ ≠ 0',red],['样本矢量和','0',teal])}</>,v=>'旋转 '+fmt(v*180,1)+'°，矢量和不变'),
  lab('打开或撤去局部电场','位移如何响应弱场？','用线性模型放大正负中心的相对位移。','局部场强比','',[0,1,.01,0],[0,.5,1],v=>
    <>{keys(['负电荷中心',blue],['正电荷中心',red],['局部场',teal])}
      {span(192,95,336*v,0)}{ring(360-86*v,238,116,blue,ice)}
      {ring(360+86*v,238,101,red,'#fbb99442')}
      {v?<>{span(360-86*v,238,172*v,0,ink)}{ion(360-86*v,238,-1)}{ion(360+86*v,238,1)}</>:ring(360,238,18,blue,red,7)}
      {gauges(['相对位移',fmt(v),ink],['相对感应偶极矩',fmt(v),teal])}</>,v=>'感应偶极矩为最大演示值的 '+fmt(v)+' 倍'),
  lab('改变取向的分散范围','沿外场方向的平均投影是多少？','十二支等长矢量按角度等距取样，外场向右。','分散半角','°',[0,180,1,90],[0,60,130,180],v=>
    <>{keys(['分子偶极矩',blue],['平均投影',teal])}
      {repeat(12,i=>{
        const x=122+i%4*157,y=102+Math.floor(i/4)*97,a=offsets[i]*v*deg/12
        return <>{line(x-46,y,x+46,y,rule,2)}{span(x,y,38*cos(a),38*sin(a),blue)}
          {line(x,y+45,x+38*cos(a),y+45,teal,4)}</>
      })}
      {span(210,373,300*average(v),0)}
      {gauges(['平均水平投影 / p',fmt(average(v),3),teal],['平均竖直投影','0',ink])}</>,v=>'平均水平投影为 '+fmt(average(v),3)+' p'),
  lab('对调电源极性','束缚电荷与哪块极板异号？','均匀极化的平板，向下为正。','极化强度比','',[-1,1,.01,0],[-1,0,1],v=>
    <>{keys(['正电荷',red],['负电荷',blue],['电介质',teal])}
      {plate(94,87,532,v)}{plate(94,351,532,-v)}{rect(106,119,508,200,mint,teal,6)}
      {repeat(15,i=>molecule(151+i%5*104,152+Math.floor(i/5)*67,-PI/2,23*v))}
      {gauges(['上表面 σ / P₀',sign(-v),v>0?blue:red],['下表面 σ / P₀',sign(v),v<0?blue:red],['体内束缚电荷','0',ink])}</>,v=>v>0?'上负下正':v<0?'上正下负':'上下均为零'),
  lab('转动面元外法线','极化强度相同，哪一面带负电？','均匀极化，P = 4 μC/m²。','夹角 θ','°',[0,180,1,0],[0,60,90,180],v=>{
    const a=v*deg,x=343,y=227
    return <>{keys(['极化强度 P',blue],['外法线 n',teal],['法向投影',red])}
      <g transform={`translate(${x} ${y}) rotate(${-v})`}>{rect(-46,-122,46,244,mint)}
        {line(0,-122,0,122,muted,5)}</g>
      {guide(x+140,y,x+140*cos(a)**2,y-140*cos(a)*sin(a))}
      {arrow(x,y,x+140,y,blue)}{span(x,y,173*cos(a),173*sin(a))}
      {line(x,y,x+140*cos(a)**2,y-140*cos(a)*sin(a),red,4,'7 7')}
      {v>0&&arc(x,y,51,0,a,ink)}
      {gauges(['夹角',fmt(v,1)+'°'],['束缚面密度',sign(4*cos(a))+' μC/m²',red])}</>
  },v=>'束缚面密度 '+sign(4*cos(v*deg))+' μC/m²'),
  comparison(8),
  lab('拖动读数线比较材料','介电常数越大，场强怎样变化？','固定自由电荷，介质均匀填满。','εᵣ','',[1,80,1,1],[1,4,40,80],v=>
    chart(v,[1,20,40,60,80],[0,.25,.5,.75,1],'εᵣ','场强比',[['E / E₀',teal,x=>1/x]]),
    v=>'电场为原来的 1/'+v,{drag:axisDrag(1,80)}),
  comparison(10),
]
