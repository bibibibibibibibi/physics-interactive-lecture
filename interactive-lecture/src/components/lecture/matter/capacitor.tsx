import {blue,teal,red,ink,muted,ice,mint,rule,repeat,rect,ring,line,label,sin,cos,PI,log,measure} from '../teaching/figures/kit'
import {ion, span} from '../electric/electrodes'
import {keys, gauges} from '../dynamics/apparatus'
import {fmt, type Instrument} from '../kinematics/instruments'
import {lab, plate, field, chart, axisDrag} from './bench'

export const layers=(k:number)=>2*k/(1+k)
export const strips=(k:number)=>(1+k)/2
export const cylindrical=(ratio:number)=>1/log(ratio)
export const spherical=(ratio:number)=>ratio/(ratio-1)
export function seriesPair(u:number) {
  const q=2*u
  return {q,first:q/3,second:q/6}
}
function fill(page:number) {
  return lab('改变同一块介质的介电常数','两种放法哪一种增容更多？','同一总电压，介质占总体积的一半，箭长按各处场强比例绘制。','εᵣ','',[1,8,.01,1],[1,2,4,8],(v,s)=>
    <>{keys(['分两层',blue],['并排放',teal])}
      {rect(57,106,260,192,ice)}{rect(57,202,260,96,mint)}{line(57,202,317,202,rule)}
      {rect(407,106,130,192,ice)}{rect(537,106,130,192,mint)}{line(537,106,537,298,rule)}
      {[57,407].map(x=><g key={x}>{plate(x,106,260,1)}{plate(x,298,260,-1)}</g>)}
      {repeat(5,i=><>{span(83+52*i,154-16*layers(v),0,-32*layers(v))}
        {span(83+52*i,250-16*layers(v)/v,0,-32*layers(v)/v)}
        {span(433+52*i,186,0,-32)}</>)}
      {label(187,358,'上真空 · 下介质',muted,23)}{label(537,358,'左真空 · 右介质',muted,23)}
      {page===7?gauges(['真空分压比',fmt(v/(1+v),3)],['介质分压比',fmt(1/(1+v),3),teal],['串联 C / C₀',fmt(layers(v),3),ink]):
        page===9?gauges(['左侧 Q / Q₀','0.5'],['右侧 Q / Q₀',fmt(v/2),teal],['并联 C / C₀',fmt(strips(v)),ink]):
        gauges(['分层 C / C₀',s===1?'待比较':fmt(layers(v),3)],['并排 C / C₀',s===1?'待比较':fmt(strips(v)),teal])}</>,
    v=>'分层与并排的电容比为 '+fmt(layers(v)/strips(v),3))
}
function nested(sphere:boolean) {
  const c=sphere?spherical:cylindrical
  return lab('增大外导体半径','越靠近哪一侧场强越大？',sphere?'同心球截面，电容以 4πεR₁ 为单位。':'长同轴圆柱截面，电容以 2πεL 为单位。',
    'R₂ / R₁','',[1.5,10,.01,2],[1.5,2,4,10],v=>{
      const r=136/v,n=sphere?2:1
      return <>{keys(['内导体',red],['外导体',blue],['径向场',teal])}
        {ring(195,216,140,blue,ice,9)}{ring(195,216,r,red,'#ffe2db',4)}
        {repeat(12,i=>{
          const a=i*PI/6,b=r+4,h=(130-b)*.73
          return span(195+b*cos(a),216+b*sin(a),h*cos(a),-h*sin(a))
        })}
        {label(516,126,'E(r) / E(R₁⁺)',ink,23)}
        {repeat(5,i=>{
          const a=1+(v-1)*i/4
          return <>{rect(393,151+40*i,240,19,ice)}{rect(393,151+40*i,240/a**n,19,teal)}</>
        })}
        {label(515,373,'从内壁到外壁',muted,22)}
        {gauges(['外侧与内侧场强比',fmt(1/v**n,3),teal],['归一化电容',fmt(c(v),3),blue])}</>
    },v=>'归一化电容 '+fmt(c(v),3))
}
export const capacitor:Instrument[]=[
  fill(1),
  lab('增加孤立金属球的电量','电量增大，电容也增加吗？','半径 10 cm，真空，无穷远为零势。','电量','nC',[1,3,.01,1],[1,2,3],v=>
    <>{keys(['等势球面',muted],['表面场',teal])}
      {ring(360,217,82,muted,ice)}{label(360,226,'R 不变',ink,24)}
      {repeat(12,i=>{
        const a=i*PI/6
        return <>{span(360+93*cos(a),217+93*sin(a),18*v*cos(a),-18*v*sin(a))}
          {ion(360+82*cos(a),217+82*sin(a),1,9)}</>
      })}
      {gauges(['球面电势',fmt(v*89.8755,1)+' V'],['电容','11.13 pF',teal])}</>,
    v=>'球面电势 '+fmt(89.8755*v,1)+' V，电容恒定'),
  lab('拖动直线上的工作点','在原点怎样读电容？','两板带等量异号电荷，图线斜率给出电容。','电压','V',[0,8,.01,0],[0,2,4,8],v=>
    chart(v,[0,2,4,6,8],[0,6,12,18,24],'U / V','Q / μC',[['单板电量 / μC',blue,x=>3*x]]),
    v=>'Q = '+fmt(3*v)+' μC，斜率 3 μF',{drag:axisDrag(0,8)}),
  lab('拉开两板','板间电场会随板距变化吗？','固定电荷量、正对面积与介质，忽略边缘。','d / d₀','',[.5,2,.01,1],[.5,1,2],v=>
    <>{keys(['正板',red],['负板',blue],['场强恒定',teal])}
      {plate(101,218-63*v,443,1)}{plate(101,218+63*v,443,-1)}
      {field(101,190,443,56,1)}
      {line(596,218-63*v,596,218+63*v)}{repeat(2,i=>line(579,218+(2*i-1)*63*v,613,218+(2*i-1)*63*v))}
      {label(634,226,'d')}
      {gauges(['E / E₀','1',teal],['U / U₀',fmt(v)],['C / C₀',fmt(1/v,3),ink])}</>,
    v=>'电压增至 '+fmt(v)+' 倍，电容变为 '+fmt(1/v,3)+' 倍'),
  nested(false),nested(true),fill(7),
  lab('调节串联总电压','分压和各自电容有什么关系？','中间导体初始中性，串联 3 μF 与 6 μF。','总电压','V',[0,12,.01,0],[0,6,12],v=>{
    const {q,first,second}=seriesPair(v)
    return <>{keys(['第一只',blue],['第二只',teal])}
      {line(64,182,656,182,muted,4)}
      {[blue,teal].map((c,i)=>{
        const x=198+324*i
        return <g key={i}>{rect(x-24,110,48,144,'white')}
          {repeat(2,j=><>{line(x-23+j*46,111,x-23+j*46,253,c,9)}
            {v>0&&ion(x-45+j*90,155,1-j*2,12)}</>)}
          {label(x,92,(3+3*i)+' μF',c,24)}
          {label(x,295,fmt(i?second:first)+' V',c)}</g>
      })}
      {measure(221,499,329,'中间导体净电荷为零',muted,true)}
      {gauges(['串联电量',fmt(q)+' μC'],['分压之和',fmt(first+second)+' V',teal],['等效电容','2 μF',ink])}</>
  },v=>'两只电容器各带 '+fmt(2*v)+' μC'),
  fill(9),
  lab('比较两条增容曲线','哪一种结构有上限？','C₀ 为完全没有介质时的电容。','εᵣ','',[1,8,.01,1],[1,2,4,8],v=>
    chart(v,[1,2,4,6,8],[0,1,2,3,4,5],'εᵣ','C / C₀',[['分层',blue,layers],['并排',teal,strips]]),
    v=>'并排比分层多 '+fmt(strips(v)-layers(v),3)+' C₀',{drag:axisDrag(1,8)}),
]
