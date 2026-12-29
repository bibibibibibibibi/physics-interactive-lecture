import {blue,teal,red,ink,ice,muted,rule,repeat,line,rect,ring,arrow,label,dot,sin,cos,PI} from '../teaching/figures/kit'
import {ion, sign, span} from '../electric/electrodes'
import {keys, gauges} from '../dynamics/apparatus'
import {fmt, type Instrument} from '../kinematics/instruments'
import {lab, frame, chart, axisDrag} from './bench'

const unit=(v:number)=>sign(v)+' nC'
export function shellCharge(q:number,grounded:boolean) {
  return {inner:-q,outer:grounded?0:q,total:grounded?-q:0}
}
function wall(x:number,r:number,q:number) {
  return q!==0&&repeat(12,i=>ion(x+r*cos(i*PI/6),215+r*sin(i*PI/6),q,7+Math.abs(q)))
}
function shell(page:number) {
  const grounded=page===9, intro=page===1
  return lab('翻转球心电荷的符号','球壳的内外表面分别带多少电荷？',
    grounded?'球壳接地，外部无其他电荷。':'真空中孤立中性同心球壳，电荷位于球心。',
    '球心电量','nC',[-3,3,.1,2],[-2,0,2],(q,s)=>{
      const {inner,outer,total}=shellCharge(q,grounded)
      const a=!intro&&s>=2,b=!intro&&s>=3
      return <>{keys(['金属壳',muted],[grounded?'接地':'孤立',ink],['高斯面',teal])}
        {intro&&<>{rect(238,347,30,25,rule)}{rect(184,371,138,12,muted,'none',5)}</>}
        {ring(253,215,136,muted,ice)}{ring(253,215,78,muted,'white')}
        <circle cx="253" cy="215" r="107" stroke={teal} fill="none" strokeWidth="3" strokeDasharray="9 7"/>
        {ion(253,215,q,24)}
        {a&&wall(253,78,inner)}{b&&wall(253,136,outer)}
        {grounded&&<>{line(389,215,429,215)}{line(429,215,429,325)}
          {repeat(3,i=>line(406+i*7,325+i*10,452-i*7,325+i*10))}</>}
        {b&&outer!==0&&repeat(8,i=>{
          const t=i*PI/4,r=162-outer*4
          return span(253+r*cos(t),215+r*sin(t),outer*8*cos(t),-outer*8*sin(t),teal)
        })}
        {label(562,151,'球心电量',muted,24)}{label(562,200,unit(q),q<0?blue:red,35)}
        {label(562,277,grounded?'V 壳 = 0':'Q 壳 = 0',ink,26)}
        {gauges(['内壁',a?unit(inner):'待判断',blue],['外壁',b?unit(outer):'待判断',teal],['整个球壳',!grounded||b?unit(total):'待判断',ink])}</>
    },q=>'球心 '+unit(q)+'，'+(grounded?'与大地交换电荷':'球壳总电荷不变'))
}
export const metal:Instrument[]=[
  shell(1),
  lab('增加感应电荷','电子何时不再定向迁移？','取向右为正，场强以外场为单位。','感应程度','',[0,1,.01,0],[0,.5,1],v=>
    <>{keys(['外场',red],['感应场',blue],['合场',teal])}
      {rect(89,92,542,256,ice,rule,20)}
      {repeat(6,i=><g opacity={v}>{ion(113,119+40*i,-1,11)}{ion(607,119+40*i,1,11)}</g>)}
      {span(202,146,316,0,red)}{span(518,218,-316*v,0,blue)}{span(202,291,316*(1-v),0)}
      {gauges(['外场','+1',red],['感应场',sign(-v),blue],['合场',fmt(1-v),teal])}</>,v=>'合场为外场的 '+fmt(1-v)+' 倍'),
  lab('沿金属内的路径移动','绕过空腔会有电势降吗？','整条路径均在金属体内。','路径进度','',[0,1,.01,0],[0,.5,1],v=>
    <>{keys(['等势导体',muted],['测量路径',teal])}
      {rect(65,92,590,268,ice,muted,38)}{ring(360,238,80,muted,'white')}
      <path d="M 174 258 A 186 136 0 0 1 546 258" fill="none" stroke={teal} strokeWidth="4" strokeDasharray="9 6"/>
      {label(174,304,'A')}{label(546,304,'B')}{label(360,247,'空腔',muted)}
      {dot(174,258,7,ink)}{dot(546,258,7,ink)}{dot(360-186*cos(v*PI),258-136*sin(v*PI),13,teal)}
      {gauges(['起点','6 V',blue],['探针','6 V',teal],['电势差','0 V',ink])}</>,()=> '沿途场强为零，电势保持 6 V'),
  lab('改变表面电荷的正负','哪一个底面对通量有贡献？','金属表面平滑，外侧为真空。','σ / ε₀','V/m',[-2,2,.05,1],[-2,0,1,2],v=>
    <>{keys(['真空侧',teal],['金属侧',muted],['外法线',ink])}
      {rect(45,236,630,126,ice,muted,5)}{frame(234,153,252,153)}
      {repeat(11,i=><>{v!==0&&ion(90+i*52,236,v,10)}
        {i%2===0&&v!==0&&span(90+i*52,150+31*v,0,62*v)}</>)}
      {arrow(678,236,678,108,ink)}{label(678,93,'n̂',ink)}
      {label(360,343,'金属内  E = 0',ink,24)}
      {gauges(['外侧法向场',sign(v)+' V/m',teal],['切向场','0 V/m',muted])}</>,v=>'外侧法向分量 '+sign(v)+' V/m'),
  lab('缩小高斯面','净电荷为零会不会只是恰好抵消？','闭合面始终完全位于金属内部。','相对半径','',[.2,1,.01,1],[.2,.5,1],v=>
    <>{keys(['金属体内',muted],['局部高斯面',teal])}
      {rect(59,77,602,284,ice,rule,23)}
      <circle cx="360" cy="219" r={119*v} fill="white" stroke={teal} strokeWidth="4" strokeDasharray="9 7"/>
      {dot(360,219,6)}{line(360,219,360+119*v,219,teal)}
      {gauges(['相对体积',fmt(v**3,3)],['净通量','0',teal],['净电荷','0 C',ink])}</>,v=>'半径缩至 '+fmt(v)+' 倍，内部净电荷仍为零'),
  lab('缩小左球半径','同电势时哪边场更强？','相距很远的两球，固定正电势。场强以右球为单位。','半径比','',[.25,1,.01,1],[.25,.5,1],v=>
    <>{keys(['表面电场',teal],['等势细线',muted])}
      {line(172,217,548,217,muted)}
      {[v,1].map((r,i)=>{
        const x=172+376*i
        return <g key={i}>{ring(x,217,94*r,muted,ice)}{label(x,226,'V',ink,25)}
          {repeat(10,j=>{
            const a=(j+.5)*PI/5
            return span(x+(94*r+5)*cos(a),217+(94*r+5)*sin(a),29*cos(a)/r,-29*sin(a)/r)
          })}</g>
      })}
      {gauges(['左球半径',fmt(v)+' R'],['场强比',fmt(1/v),teal],['电量比',fmt(v),ink])}</>,v=>'左球表面场强是右球的 '+fmt(1/v)+' 倍'),
  lab('逐渐增强外电场','零通量是否足够？','左为无电荷的封闭空腔，右为匀强场内的假想球面。','相对场强','',[0,1,.01,0],[0,.5,1],v=>
    <>{keys(['封闭金属壳',muted],['无导体的对照',teal])}
      {ring(184,218,135,muted,ice)}{ring(184,218,98,muted,'white')}{label(184,228,'E = 0')}
      {repeat(5,i=><g opacity={v}>{ion(184-135*cos((i-2)*.43),218+135*sin((i-2)*.43),-1,10)}
        {ion(184+135*cos((i-2)*.43),218+135*sin((i-2)*.43),1,10)}</g>)}
      <circle cx="533" cy="218" r="112" fill="none" stroke={muted} strokeDasharray="8 8" strokeWidth="3"/>
      {repeat(5,i=>span(533-142*v,138+40*i,284*v,0))}
      {gauges(['腔内净通量','0'],['对照净通量','0',teal],['对照场强',fmt(v),ink])}</>,v=>v?'匀强场的净通量也为零':'两种情形都无场'),
  shell(8),shell(9),
  lab('沿横轴改变球心电量','接地改变哪一条线？','外部没有其他电荷，两种情形内壁电荷相同。','球心电量','nC',[-3,3,.1,2],[-2,0,2],v=>
    chart(v,[-3,-2,-1,0,1,2,3],[-3,-2,-1,0,1,2,3],'q / nC','电量 / nC',[['内壁',blue,x=>-x],['孤立外壁',red,x=>x],['接地外壁',teal,()=>0]]),
    v=>'孤立外壁 '+unit(v)+'，接地外壁 0 nC',{drag:axisDrag(-3,3)}),
]
