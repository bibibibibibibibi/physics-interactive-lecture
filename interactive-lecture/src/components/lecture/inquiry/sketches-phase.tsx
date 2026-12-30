import {
  abs, arrow, blue, curve, dot, guide, ice, ink, label as drawLabel, line, measure, mint, muted, num,
  path, rect, red, repeat, ring, rule, sin, teal, trace, violet,
} from '../teaching/figures/kit'
import { along } from './graphs'
import { coexistence } from './special-models'
import type { Sketches } from './sketch'

// Same reduced variables and point names as the adjacent phase diagram.
// At T/Tc = .90 all pressure trials have three distinct roots. C is on the
// vapour side, E on the liquid side. No metastable segment is used as the
// equilibrium path. The primitive is in units of pc vc.
export const isotherm=(v:number)=>7.2/(3*v-1)-3/v**2
export const slope=(v:number)=>-21.6/(3*v-1)**2+6/v**3
const integral=(v:number)=>2.4*Math.log(3*v-1)+3/v
function root(f:(x:number)=>number,l:number,h:number) {
  let fl=f(l)
  if(fl*f(h)>0)throw Error('未夹住相平衡模型的根')
  for(let i=0;i<56;i++){
    const m=(l+h)/2,fm=f(m)
    if(fm===0)return m
    if(fl*fm>0){l=m;fl=fm}else h=m
  }
  return (l+h)/2
}
const e=root(slope,.56,1),c=root(slope,1,3)
export function trialPressure(p:number){
  const g=(v:number)=>isotherm(v)-p
  const l=root(g,.56,e),m=root(g,e,c),h=root(g,c,3.3)
  const area=(a:number,b:number)=>integral(b)-integral(a)-p*(b-a)
  const a1=-area(l,m),a2=area(m,h)
  const mu=a1-a2
  return {p,l,m,h,a1,a2,mu}
}
const ps=root(p=>trialPressure(p).mu,.57,.71)
export const binodal=trialPressure(ps)
const trialAt=(offset:number)=>ps+offset/1000
const display=(offset:number)=>num(trialAt(offset),5)
const trials={input:['候选压强 / 临界压强',''] as [string,string],range:[-70,55,1] as [number,number,number],
  marks:[-70,-30,0,35,55],start:35,format:display}
const plotX=(v:number)=>82+(v-.5)*203
const plotY=(p:number)=>384-355*(p-.25)
const volumeControl={input:['约化摩尔体积',''] as [string,string],range:[.6,3.2,.01] as [number,number,number],
  start:2.6,marks:[.6,.68,1,1.7,2.6,3.2],drag:along(.5,3.3,82,plotX(3.3))}
const areaNumber=(a:number)=>abs(a)<1e-11?'0':a.toFixed(4).replace('-','−')
const explain=(v:number)=>slope(v)>0?'正斜率，体积扰动会放大':'负斜率，体积扰动有恢复作用'

function label(...[x,y,text,...style]:Parameters<typeof drawLabel>){
  const body=typeof text==='string'&&text.includes('_')?
    text.split(/(_[Tc])/).map((v,i)=>i%2?<tspan key={i} baselineShift="sub" fontSize=".78em">{v.slice(1)}</tspan>:v):text
  return drawLabel(x,y,body,...style)
}
function frame(){
  return <>
    {label(40,39,'p / p_c',ink,25,'start')}
    {label(679,39,'T / T_c = 0.90',muted,24,'end')}
    {[.4,.6,.8,1].map(t=><g key={t}>
      {line(82,plotY(t),647,plotY(t),rule,1.7,'6 7')}
      {label(65,plotY(t)+8,t,muted,23,'end')}
    </g>)}
    {arrow(82,384,82,67,ink,2.5,15)}
    {arrow(82,384,680,384,ink,2.5,15)}
    {[.5,1,1.5,2,2.5,3].map(t=><g key={t}>
      {line(plotX(t),384,plotX(t),391,ink,2)}
      {label(plotX(t),421,t,muted,23)}
    </g>)}
    {label(681,471,'vₘ / v_c',ink,25,'end')}
  </>
}
function branches(s:boolean) {
  const x=plotX,y=plotY
  return <>
    {curve(v=>[x(v),y(isotherm(v))],.56,e,blue,4.5,120)}
    {curve(v=>[x(v),y(isotherm(v))],e,c,s?red:blue,4.5,160)}
    {curve(v=>[x(v),y(isotherm(v))],c,3.3,blue,4.5,160)}
    {s&&<>
      {dot(x(e),y(isotherm(e)),6,red)}
      {dot(x(c),y(isotherm(c)),6,red)}
      {label(x(e),365,'E',red,24)}
      {label(x(c),y(isotherm(c))-20,'C',red,24)}
    </>}
  </>
}
function maxwellConstruction(offset:number,s:number) {
  const {p,l,m,h,a1,a2}=trialPressure(trialAt(offset))
  const x=plotX,y=plotY
  const region=(a:number,b:number,colour:string)=>
    <path d={trace(v=>[x(v),y(isotherm(v))],a,b,150)+' Z'} fill={colour} fillOpacity={.35}/>
  return <>
    {frame()}
    {s>=2&&<>
      {region(l,m,teal)}
      {region(m,h,'#d07415')}
    </>}
    {branches(false)}
    {line(x(.54),y(p),x(3.3),y(p),ink,3,'9 7')}
    {[l,m,h].map((v,i)=><g key={i}>
      {dot(x(v),y(p),7,ink)}
      {label(x(v)+(i===0?23:i===1?5:0),y(p)+(i===1?38:-20),['F','D','B'][i],ink,24)}
    </g>)}
    {s>=3 ? <>
      {label(45,470,'A₁ = '+areaNumber(a1),teal,24,'start')}
      {label(291,470,'A₂ = '+areaNumber(a2),'#9e520e',24,'start')}
    </> : label(41,469,s===2?'绿区在水平线下方，橙区在上方':'F、B 是水平线的两个外侧交点',muted,23,'start')}
  </>
}
function chemical(offset:number,s:number){
  const {p,l,h,mu}=trialPressure(trialAt(offset))
  const x=plotX,gibbs=s>=3
  const f=(v:number)=>integral(l)-integral(v)
  const phi=(v:number)=>f(v)+(gibbs?p*(v-l):0)
  const y=(w:number)=>gibbs?249-820*w:104-121*w
  const title=gibbs?'f + p₀ vₘ 的相对值':'摩尔自由能 f 的相对值'
  return <>
    {label(42,40,title,ink,25,'start')}
    {label(681,40,'T / T_c = 0.90',muted,24,'end')}
    {(gibbs?[-.1,0,.1]:[-2,-1,0]).map(t=><g key={t}>
      {line(82,y(t),648,y(t),rule,1.6,'6 7')}
      {label(66,y(t)+7,num(t),muted,22,'end')}
    </g>)}
    {arrow(82,385,82,69,ink,2.6,15)}
    {arrow(82,385,680,385,ink,2.6,15)}
    {[.5,1,1.5,2,2.5,3].map(v=><g key={v}>
      {line(x(v),385,x(v),393,ink,2)}
      {label(x(v),421,v,muted,23)}
    </g>)}
    {curve(v=>[x(v),y(phi(v))],.56,3.22,blue,4.4,400)}
    {s===2&&[l,h].map((v,i)=>{
      const at=(a:number)=>y(f(v)-p*(a-v))
      return <g key={i}>{line(x(.5),at(.5),x(3.22),at(3.22),i?red:teal,3.4,'9 6')}</g>
    })}
    {gibbs&&guide(x(l),y(0),x(h),y(0),teal)}
    {gibbs&&guide(x(h),y(mu),x(h),y(0),red)}
    {dot(x(l),y(0),8,teal)}
    {dot(x(h),y(phi(h)),8,red)}
    {label(x(l)+31,y(0)+(gibbs?38:-18),'液',teal,23)}
    {label(x(h),y(phi(h))-31,'气',red,23)}
    {label(41,471,'以液相点为零，单位 p_c v_c',muted,23,'start')}
    {label(681,471,'vₘ / v_c',ink,25,'end')}
  </>
}
const heat=(i:number)=>[22,18,16,14,10][i-1]
const background=(i:number)=>[14,65,135,265,560][i-1]
const fraction=(n:number)=>n-Math.floor(n)
// The same fixed track in each comparison. No real detector counts or
// inferred efficiency, just a reproducible pattern of background droplets.
function visibleTrack(i:number) {
  function bead(j:number) {
    const x=59+598*fraction(43758.5453*sin(12.9898*j+.9))
    const y=110+266*fraction(16572.8121*sin(17.372*j+1.4))
    return dot(x,y,4.6,ice,'none',0)
  }
  return <>
    {label(360,47,'云室示意　保持同一条径迹',ink,26)}
    {rect(38,90,644,311,'#153454','none',12)}
    {repeat(background(i),bead)}
    {repeat(29,j=>dot(75+j*20,336-j*6.8+3.5*sin(27.7*j),4.6,ice,'none',0))}
    {label(360,460,'背景液滴数 '+background(i)+'　径迹液滴数 29',muted,24)}
  </>
}
function condensation(i:number,s:number){
  const surface=heat(i),X=(t:number)=>80+19*t
  return <>
    {label(37,45,'同一团湿空气',ink,26,'start')}
    {label(679,45,'温度 / ℃',muted,24,'end')}
    {repeat(7,j=><>
      {line(X(j*5),95,X(j*5),381,rule,1.7,'6 8')}
      {label(X(j*5),415,j*5,muted,23)}
    </>)}
    {arrow(80,375,682,375,ink,2.6,15)}
    {repeat(s===2?2:3,j=>{
      const temp=[24,surface,16][j],y=147+89*j,c=[ink,blue,teal][j]
      return <>
        {label(80,y-21,['室内空气','瓷砖表面','露点'][j]+'  '+temp+' ℃',c,24,'start')}
        {line(80,y,X(temp),y,c,9)}
        {dot(X(temp),y,9,c)}
      </>
    })}
    {s>=3&&guide(X(16),102,X(16),374,teal)}
    {label(360,477,s===2?'还需要测出湿空气的哪个量？':'取室内空气的露点为 16 ℃',muted,24)}
  </>
}
const barrier=(r:number)=>3*r*r-2*r**3
const barrierX=(r:number)=>78+345*r
const barrierY=(f:number)=>279-150*f

export const phaseSketches:Sketches={
  'sp7/6':{
    input:['体积 / 原体积',''],range:[.125,1,.025],start:1,at:{1:.65,2:.25,3:.125},marks:[1,.5,.25,.125],
    draw(v,s){
      const d=204*Math.cbrt(v)
      return <>
        {label(360,43,'同样数目的分子　等比例压缩',ink,26)}
        {rect(360-1.45*d,231-.8*d,2.9*d,1.6*d,ice,ink,3,3)}
        {repeat(6,i=>{
          const x=360+d*(i%3-1),y=231+(i<3?-.4:.4)*d
          return dot(x,y,22,blue,'#124496',2.5)
        })}
        {measure(360-d,360,231-.4*d+39,'间距',teal,true)}
        {label(360,460,s<1?'用小球的位置示意典型间距':'典型间距约为原来的 '+num(Math.cbrt(v),3)+' 倍',muted,24)}
      </>
    },
    read:(_,s)=>s<3?'先单独改变体积，保持分子的大小不变':'再降温，吸引作用相对热运动更显著',
  },
  'sp7/7':{
    input:['约化摩尔体积',''],range:[1.5,5,.05],start:2,marks:[1.5,2,3,5],
    draw(v,s){
      const ideal=8*1.1/(3*v)
      const repulsive=8*1.1/(3*v-1)
      const attraction=3/v**2
      const actual=(s>=3?repulsive:ideal)-attraction
      const H=(p:number)=>115*p
      const columns=s<2?[ideal]:s===2?[ideal,actual]:[ideal,repulsive,actual]
      const names=s<3?['理想值','只计吸引']:['理想值','扣除 b 后','两项合入']
      return <>
        {label(43,39,'p / p_c',ink,26,'start')}
        {label(681,39,'T / T_c = 1.10',muted,24,'end')}
        {[0,1,2].map(t=><g key={t}>
          {line(82,386-H(t),660,386-H(t),rule,1.5,'6 6')}
          {label(65,394-H(t),t,muted,22,'end')}
        </g>)}
        {arrow(82,386,82,68,ink,2.7,16)}
        {line(82,386,669,386,ink,2.5)}
        {columns.map((p,i)=>{
          const x=196+i*180,y=386-H(p),colour=[blue,s===2?teal:violet,teal][i]
          return <g key={i}>
            {rect(x-54,y,108,H(p),colour,'none',3)}
            {label(x,y-15,num(p,3),colour,24)}
            {label(x,431,names[i],colour,23)}
          </g>
        })}
        {s>=2&&<>
          {arrow(s===2?286:466,386-H(s===2?ideal:repulsive),s===2?286:466,386-H(actual),red,4.6,16)}
          {label(358,480,'红箭头表示吸引造成的压强降低',red,23)}
        </>}
      </>
    },
    read:(v,s)=>s<=1?'比较同温、同摩尔体积下的压强':
      s===2?'吸引项 a / vₘ² 约为 '+num(3/v**2,3)+' 倍临界压强':'可用体积为原来的 '+num(100*(1-1/(3*v)),3)+'%',
  },
  'sp7/9':{
    ...volumeControl,at:{2:2,3:1},
    draw(v,s){
      const x=plotX(v),y=plotY(isotherm(v)),m=slope(v)
      const gradient=-355*m/203
      const dx=Math.min(64/Math.hypot(1,gradient),x-82,680-x),dy=gradient*dx
      // Clip the lower ray without changing the derivative at the point.
      const fraction=(h:number)=>h>0?Math.min(1,(332-y)/h):1
      const left=fraction(-dy),right=fraction(dy)
      return <>
        {frame()}{branches(s>=3)}
        {guide(x,y,x,384)}
        {guide(82,y,x,y)}
        {s>=1&&line(x-dx*left,y-dy*left,x+dx*right,y+dy*right,ink,4.2)}
        {dot(x,y,9,m>0?red:teal)}
        {label(38,471,s===0?'先预测微小膨胀后的压强变化':s===2?'p_c κ_T ≈ '+num(-1/(v*m),4):
          '约化斜率 ≈ '+num(m,4),s===0?ink:m<0?teal:red,24,'start')}
      </>
    },
    read:(v,s)=>s===0?'先固定外压，再让体积增大一点':s===2?'由当前切线斜率取倒数，再乘 −1 / v':'当前点为'+explain(v),
  },
  'sp7/11':{
    ...trials,at:{3:-40,4:0},
    draw:chemical,
    read:(a,s)=>s<2?'同温、同压，分别找到液态和气态候选点':s===2?'两条切线斜率都等于候选压强的负值':
      'μ气 − μ液 ≈ '+areaNumber(trialPressure(trialAt(a)).mu)+'（约化值），'+
      (a===0?'两相平衡':a<0?'汽化有利':'凝结有利'),
  },
  'sp7/12':{
    ...trials,at:{2:-30,3:0,4:0},
    drag:(_,y)=>1000*(.25+(384-y)/355-ps),
    draw:maxwellConstruction,
    read:(a,s)=>s<2?'上下移动水平线。两端同压就够了吗？':s===2?'沿均匀模型的等温线计算两个外侧交点间的积分':
      'A₂ − A₁ = '+areaNumber(-trialPressure(trialAt(a)).mu)+(a===0?'，两块面积相等':a<0?'，上移水平线再试':'，下移水平线再试'),
  },
  'sp7/14':{
    // Ten equal subdivisions leave the one-quarter question for students.
    input:['平均摩尔体积','L/mol'],range:[1,9,.8],start:5,marks:[1,2.6,5,6.6,9],
    drag:along(1,9,82,648),
    draw(v,s){
      const [amount,volume]=coexistence.measure(v)
      return <>
        {label(360,41,'1 mol 示意样品，两端为 1 和 9 L/mol',ink,24)}
        {line(82,102,648,102,ink,3)}
        {repeat(11,i=>line(82+56.6*i,94,82+56.6*i,111,muted,2.5))}
        {dot(82+566*(v-1)/8,102,10,red)}
        {label(82,145,'液端',teal,23)}
        {label(648,145,'气端',blue,23)}
        {[amount,volume].map((z,i)=>{
          const y=219+117*i,cut=82+566*(1-z/100)
          return <g key={i}>
            {label(82,y-16,i?'体积':'物质的量',ink,24,'start')}
            {s>=2&&label(648,y-16,'气相占 '+num(z,3)+'%',blue,24,'end')}
            {rect(82,y,cut-82,58,'#9dd7c9')}
            {rect(cut,y,648-cut,58,'#bfd5ff')}
            {rect(82,y,566,58,'none',ink,2,2)}
            {line(cut,y,cut,y+58,ink,2)}
          </g>
        })}
        {rect(161,446,36,24,'#9dd7c9')}{label(213,468,'液相',teal,25,'start')}
        {rect(427,446,36,24,'#bfd5ff')}{label(479,468,'气相',blue,25,'start')}
      </>
    },
    read:(v,s)=>v===1?'液端，样品全部为液相':v===9?'气端，样品全部为气相':
      s<2?'两条色带都表示总量的 100%，分母相同吗？':'气相占 '+num((v-1)/8)+' mol、'+num(9*(v-1)/8)+' L',
  },
  'sp7/16':{
    input:['核半径 r / r*',''],range:[0,1.6,.01],start:.48,at:{2:1.18,3:1},marks:[0,.5,1,1.25,1.5,1.6],
    drag:(x,y)=>x>553&&y<209?Math.hypot(x-623,y-136)/39:(x-78)/345,
    draw(r,s){
      const x=barrierX,y=barrierY
      return <>
        {label(39,39,'形成自由能 / 势垒高度',ink,24,'start')}
        {label(681,39,'均质球形核模型',muted,23,'end')}
        {[0,1].map(v=><g key={v}>
          {line(78,y(v),445,y(v),rule,1.7,'6 7')}
          {label(64,y(v)+8,v,muted,23,'end')}
        </g>)}
        {arrow(78,383,78,76,ink,2.6,15)}
        {arrow(78,279,685,279,ink,2.6,15)}
        {s>=1&&curve(z=>[x(z),y(barrier(z))],0,1.6,blue,4.7,320)}
        {s>=2&&<>
          {guide(x(1),y(1),x(1),279,red)}
          {dot(x(1),y(1),8,red)}
          {label(x(1),99,'临界核',red,24)}
        </>}
        {s>=1&&<>
          {guide(x(r),279,x(r),y(barrier(r)),teal)}
          {dot(x(r),y(barrier(r)),8,teal)}
        </>}
        {[0,.5,1,1.5].map(z=><g key={z}>
          {line(x(z),279,x(z),287,ink,2)}
          {label(x(z),398,z,muted,23)}
        </g>)}
        {label(697,398,'r / r*',ink,23,'end')}
        {ring(623,136,39*r,teal,mint,3.3)}
        <circle cx={623} cy={136} r={39} stroke={muted} strokeWidth={2.5} strokeDasharray="6 6" fill="none"/>
        {line(623,136,623+39*r,136,teal,3)}
        {dot(623,136,4,teal)}

        {label(360,470,s===0?'比较半径增长时的表面积与体积':
          '界面项 '+num(3*r*r,4)+'　体积项 '+num(-2*r**3,4),ink,25)}
      </>
    },
    read:(r,s)=>s<2?'灰圈标出临界尺寸，改变半径观察液滴':r===1?'位于势垒顶端，微小涨落可使它偏向两侧':
      r===0?'还没有形成液滴':r<1?'减小半径能降低自由能':'增大半径能降低自由能',
  },
  'sp7/21':{
    input:['对照条件',''],range:[1,5,1],start:1,at:{1:4,2:1,3:4},marks:[1,2,3,4,5],
    format:i=>'第 '+i+' 组',
    draw:(i,s)=>s<2?visibleTrack(i):condensation(i,s),
    read:(i,s)=>s<2?'切换背景，试着在图中指出粒子经过的路径':s===2?'保持空气的温度和湿度，单独改变瓷砖温度':
      heat(i)<16?'瓷砖低于露点，水汽可在表面凝结':heat(i)===16?'瓷砖恰在露点，表面空气达到饱和':'瓷砖高于露点，表面空气尚未饱和',
  },
  'sp7/22':{
    ...volumeControl,at:{1:1.2,2:1,3:1.89},
    draw(v,s){
      const x=plotX,y=plotY,{l,h,p}=binodal
      const eq=v>l&&v<h?p:isotherm(v)
      return <>
        {frame()}
        {s>=2&&<>
          {path(trace(a=>[x(a),y(isotherm(a))],l,h,320),violet,3.8,'none','9 6')}
          {s===3&&curve(z=>[x(z),y(isotherm(z))],e,c,red,4.5)}
        </>}
        {curve(a=>[x(a),y(isotherm(a))],.56,l,blue,4.8)}
        {curve(a=>[x(a),y(isotherm(a))],h,3.3,blue,4.8)}
        {line(x(l),y(p),x(h),y(p),blue,4.8)}
        {dot(x(l),y(p),7,teal)}{dot(x(h),y(p),7,teal)}
        {guide(x(v),y(s<2?eq:Math.max(eq,isotherm(v))),x(v),384,muted)}
        {dot(x(v),y(eq),9,blue)}
        {s>=2&&v>l&&v<h&&dot(x(v),y(isotherm(v)),7,s===3&&v>e&&v<c?red:violet)}
        {label(45,471,'━  平衡',blue,24,'start')}
        {s>=2&&label(235,471,'┄  均匀模型',violet,23,'start')}
        {s===3&&label(436,471,'━  不稳定',red,23,'start')}
      </>
    },
    read:(v,s)=>s<2?'沿蓝线读低于临界温度时的平衡压强':v<binodal.l||v>binodal.h?'当前在单相区':
      s===2?'平台由平衡条件决定。均匀态稳定吗？':v<e||v>c?'均匀态可亚稳，等待时间还取决于成核':'均匀态的正斜率会放大小扰动',
  },
}
