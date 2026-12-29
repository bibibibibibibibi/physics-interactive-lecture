import {blue,teal,red,ink,muted,ice,mint,repeat,rect,ring,line,label,sin,cos,PI} from '../teaching/figures/kit'
import {ion, span} from '../electric/electrodes'
import {keys, gauges} from '../dynamics/apparatus'
import {fmt, type Instrument} from '../kinematics/instruments'
import {lab, plate, field, frame, bar, chart, axisDrag} from './bench'

export const fractions=(k:number)=>({electric:1/k,polar:1-1/k})
function split(question:string,intro=false) {
  return lab('保持自由电荷，换一种材料',question,'平行板中充满均匀、线性、各向同性的介质。以两段总长为单位。','εᵣ','',[1,6,.01,1],[1,2,4,6],v=>{
    const {electric:e,polar:p}=fractions(v)
    return <>{keys(['ε₀ E',blue],['P',teal],[intro?'矢量和':'D',ink])}
      {bar(115,'ε₀ E',e,fmt(e,3))}{bar(179,'P',p,fmt(p,3),teal)}
      {span(153,256,378*e,0,blue)}{p>0&&span(153+378*e,256,378*p,0)}
      {span(153,322,378,0,ink)}{label(126,331,intro?'和':'D',ink)}
      {gauges(['极化率 χₑ',fmt(v-1),teal],['总和',fmt(e+p),ink])}</>
  },v=>'场的贡献为 1/'+fmt(v)+'，极化补足其余部分')
}
export const radialD=(r:number)=>1/r**2
export const displacement:Instrument[]=[
  split('材料变了，哪一项保持不变？',true),
  lab('增加穿出边界的偶极子','哪一端留在高斯面内？','每对电荷大小均为 q，图中仅统计束缚电荷。','跨界对数','',[1,4,1,1],[1,2,3,4],(v,s)=>
    <>{keys(['负端',blue],['正端',red],['高斯面',teal])}
      {frame(115,74,361,280)}{s===2&&<>{line(295,75,295,354,muted,2,'6 7')}
        {span(264,216,28,0,blue)}{span(327,216,-28,0,red)}</>}
      {repeat(v,i=><>{span(410,115+i*67,138,0,ink)}
        {ion(410,115+i*67,-1,14)}{ion(548,115+i*67,1,14)}</>)}
      {gauges(['穿出极化通量',v+' q',teal],['面内束缚电荷',s>=4?'−'+v+' q':'待判断',blue])}</>,
    v=>'正端在外的偶极子有 '+v+' 对',{discrete:true}),
  split('把两段首尾相接，得到什么？'),
  lab('增强穿过闭合面的匀强场','净通量为零，场能有多大？','考察没有自由电荷的单位截面小盒，电位移向右。','D','nC/m²',[1,4,.01,1],[1,2,4],v=>
    <>{keys(['电位移',blue],['闭合面',teal])}
      {frame(202,94,316,243)}
      {repeat(4,i=>repeat(2,j=>span(202+316*j-35*v,133+55*i,70*v,0,blue)))}
      {label(202,373,'穿入',muted,22)}{label(518,373,'穿出',muted,22)}
      {gauges(['左面通量','−'+fmt(v)+' nC'],['右面通量','+'+fmt(v)+' nC',teal],['总通量','0 nC',ink])}</>,
    v=>'各点 D = '+fmt(v)+' nC/m²，净通量为零'),
  split('如何从电位移反求真实电场？'),
  lab('扩大同心高斯球','固定自由电荷，通量如何分配？','自由点电荷为 4π nC，介质相对介电常数为 2。','半径 r','m',[.5,1.5,.01,1],[.5,1,1.5],v=>
    <>{keys(['自由点电荷',red],['高斯球截面',muted],['D',teal])}
      {ring(350,214,85*v,muted,mint,2)}
      {repeat(12,i=>{
        const a=i*PI/6
        return span(350+85*v*cos(a),214+85*v*sin(a),22*radialD(v)*cos(a),-22*radialD(v)*sin(a))
      })}{ion(350,214,1)}
      {gauges(['D / (nC/m²)',fmt(radialD(v),3),teal],['E / (V/m)',fmt(radialD(v)*500/8.8542),blue],['通量','4π nC',ink])}</>,
    v=>'球面积 '+fmt(4*v*v)+'π m²，D = '+fmt(radialD(v),3)+' nC/m²'),
  lab('改变极板间介质','高斯柱的哪个端面有贡献？','固定正板自由电荷面密度，取板内和板间各一个底面。','εᵣ','',[1,4,.01,1],[1,2,4],v=>
    <>{keys(['正极板',red],['高斯柱',teal],['板间介质',muted])}
      {rect(72,79,576,75,ice)}{rect(72,154,576,186,mint)}
      {plate(72,154,576,1)}{plate(72,340,576,-1)}{frame(195,96,330,187)}
      {field(72,154,576,186,1)}{label(360,135,'D = 0',muted,21)}
      {gauges(['D / σ自由','1',teal],['E / E₀',fmt(1/v,3)],['U / U₀',fmt(1/v,3),ink])}</>,
    v=>'电位移不变，电压比为 '+fmt(1/v,3)),
  lab('把读数线移到交点','什么时候极化贡献恰为一半？','固定自由面电荷密度，以电位移为单位。','εᵣ','',[1,6,.01,1],[1,2,4,6],v=>
    chart(v,[1,2,3,4,5,6],[0,.25,.5,.75,1],'εᵣ','占比',[['ε₀ E / D',blue,x=>1/x],['P / D',teal,x=>1-1/x]]),
    v=>'P / D = '+fmt(fractions(v).polar,3),{drag:axisDrag(1,6)}),
]
