import {blue,teal,red,ink,muted,ice,mint,repeat,line,rect,label} from '../teaching/figures/kit'
import {keys, gauges, paper} from '../dynamics/apparatus'
import {fmt, type Instrument} from '../kinematics/instruments'
import {lab, field, plate, chart, axisDrag} from './bench'

export function pulling(x:number) {
  const work=1-1/x
  return {isolated:x,connected:1/x,work,returned:2*work}
}
function parallel(page:number) {
  return lab('把板距缓慢拉到两倍','额外的功去了哪里？','相同初态，忽略边缘与损耗，能量以 W₀ 为单位。','d / d₀','',[1,3,.01,1],[1,1.5,2,3],v=>{
    const {isolated,connected}=pulling(v)
    return <>{keys(['断电 · 定电荷',blue],['接电 · 定电压',teal])}
      {[1,1/v].map((e,i)=>{
        const x=52+350*i,y=203-37*v
        return <g key={i}><g opacity={e*e}>{rect(x,y,266,74*v,i?mint:ice)}</g>
          {page===5&&<>{repeat(7,j=>line(x+j*266/6,y,x+j*266/6,y+74*v,'#8cb2cc',1.2))}
            {repeat(Math.ceil(2*v),j=>line(x,y+37*j,x+266,y+37*j,'#8cb2cc',1.2))}</>}
          {plate(x,y,266,1)}{plate(x,y+74*v,266,-1)}
          {field(x,163,266,80,e)}
          {label(x+133,364,'E / E₀ = '+fmt(e),i?teal:blue,24)}</g>
      })}
      {page===1?gauges(['左侧电容比',fmt(connected)],['右侧电容比',fmt(connected),teal]):
        page===5?gauges(['左侧密度比','1'],['体积比',fmt(v),ink],['右侧密度比',fmt(connected**2,3),teal]):
        gauges(['断电 W / W₀',fmt(isolated)],['恒压 W / W₀',fmt(connected,3),teal])}</>
  },v=>'板距比 '+fmt(v)+'，两组电容均为原来的 '+fmt(1/v,3)+' 倍')
}
const triangle=paper(4,2,0,0,[101,113,480,216])
export const energy:Instrument[]=[
  parallel(1),
  lab('沿横轴逐步充电','移入最后一小份电荷要做多少功？','电容为 2 F，阴影面积是已储存的能量。','电荷量','C',[0,4,.01,0],[0,1,2,4],(v,s)=>{
    const p=triangle,f=(x:number)=>x/2,l=Math.max(0,v-.15)
    return <>{keys(['已储能',blue],['最后一小份功',teal])}
      {p.grid([0,1,2,3,4],[0,.5,1,1.5,2],'q / C','u / V')}
      {s>=4&&rect(p.x(0),p.y(f(v)),p.x(v)-p.x(0),p.y(0)-p.y(f(v)),'#e8936522',red,0,1)}
      {p.area(f,0,v,'#b9d5fe')}{p.area(f,l,v,teal)}{p.graph(f)}
      {line(p.x(v),p.y(f(v)),p.x(v),p.y(0),teal,3)}
      {p.cursor(v,[f(v),blue])}
      {gauges(['瞬时电压',fmt(f(v),3)+' V'],['储能',fmt(v*v/4,3)+' J',teal],['末电压 × 电量',fmt(v*v/2,3)+' J',muted])}</>
  },v=>'图线下方面积 '+fmt(v*v/4,3)+' J',{drag:triangle.drag}),
  lab('改变电容，比较两种约束','电容减半，能量会增加还是减少？','横轴是电容比，纵轴是储能比。','C / C₀','',[.5,2,.01,1],[.5,1,2],v=>
    chart(v,[.5,1,1.5,2],[0,.5,1,1.5,2],'C / C₀','W / W₀',[['定电荷',blue,x=>1/x],['定电压',teal,x=>x]]),
    v=>'定电量时为 '+fmt(1/v)+' 倍，定电压时为 '+fmt(v)+' 倍',{drag:axisDrag(.5,2)}),
  parallel(4),parallel(5),
  lab('向外移动等厚球层','球层储能怎样随半径变化？','两条线分别以紧靠内球外侧的数值归一化。','r / R₁','',[1,3,.01,1],[1,1.5,2,3],v=>
    chart(v,[1,1.5,2,2.5,3],[0,.25,.5,.75,1],'r / R₁','相对值',[['能量密度',blue,x=>x**-4],['等厚层能量',teal,x=>x**-2]]),
    v=>'层体积比 '+fmt(v*v)+'，能量比 '+fmt(v**-2,3),{drag:axisDrag(1,3)}),
  lab('调节电缆两导体间的电压','电压加倍，储能怎样变？','外内半径比为 2，每米电容 100 pF。','电压','kV',[1,3,.01,1],[1,2,3],v=>
    chart(v,[1,1.5,2,2.5,3],[0,100,200,300,400,500],'U / kV','μJ/m',[['单位长度储能',teal,x=>50*x*x]]),
    v=>'每米储能 '+fmt(50*v*v)+' μJ',{drag:axisDrag(1,3)}),
  lab('核对两倍板距时的能量收支','电源收回的能量全部来自电场吗？','能量以 W₀ 为单位，第三条线表示恒压时回到电源的能量。','d / d₀','',[1,3,.01,1],[1,1.5,2,3],v=>
    chart(v,[1,1.5,2,2.5,3],[0,.5,1,1.5,2,2.5,3],'d / d₀','能量比',[['断电场能',blue,x=>x],['恒压场能',teal,x=>1/x],['电源收回',red,x=>pulling(x).returned]]),
    v=>'恒压时手做功 '+fmt(pulling(v).work,3)+' W₀，电源收回 '+fmt(pulling(v).returned,3)+' W₀',{drag:axisDrag(1,3)}),
]
