import {
  PI, abs, arrow, atan2, blue, cos, curve, dot, exp, guide, hypot, ice, ink,
  label, line, muted, num, path, rect, red, ring, rule, sin, sqrt, teal, trace,
} from '../teaching/figures/kit'
import { along, degree } from './graphs'
import { response } from './special-models'
import type { Sketches } from './sketch'

// Pages 9–12 use the same example. Positions in cm, time in seconds,
// ω₀ = 1 rad/s. At ω = .8 the exact coefficients are a = b = 1 cm.
const beta=.225,forcing=.72
export function forcedComponents(omega:number) {
  const detuning=1-omega**2,drag=2*beta*omega
  const q=detuning**2+drag**2
  const a=forcing*detuning/q,b=forcing*drag/q
  return [a,b,hypot(a,b),atan2(b,a)]
}
export function homogeneous(t:number,z:number,x:number,v:number){
  const w=sqrt(1-z*z),d=(v+z*x)/w
  const env=exp(-z*t)
  return [env*(x*cos(w*t)+d*sin(w*t)),env*hypot(x,d),w,d]
}
export function driven(t:number,x0:number){
  const [a,b]=forcedComponents(.8)
  const [transient,,,D]=homogeneous(t,beta,x0-a,-.8*b)
  const steady=a*cos(.8*t)+b*sin(.8*t)
  return [transient+steady,transient,steady,x0-a,D]
}
function displacementAxes(max:number,limit:number,values:number[]) {
  const X=(t:number)=>96+555*t/max,Y=(y:number)=>242-145*y/limit
  return <>
    {arrow(96,398,96,73,ink,2.5,15)}{arrow(96,242,685,242,ink,2.5,15)}
    {label(80,45,'x / cm',ink,25,'start')}
    {[-limit,0,limit].map(y=><g key={y}>
      {y!==0&&line(96,Y(y),651,Y(y),rule,1.6,'6 6')}
      {label(77,Y(y)+7,num(y),muted,23,'end')}
    </g>)}
    {values.map(t=><g key={t}>
      {line(X(t),235,X(t),249,muted,2)}
      {label(X(t),425,t,muted,23)}
    </g>)}
    {label(688,280,'t / s',ink,23,'end')}
  </>
}
function decay(z:number,s:number){
  const f=(t:number)=>homogeneous(t,z,1,0)
  const X=(t:number)=>96+555*t/24,Y=(x:number)=>242-145*x/1.5
  return <>
    {displacementAxes(24,1.5,[0,4,8,12,16,20,24])}
    {label(671,45,'ω₀ = 1 rad/s　从 1 cm 处静止释放',ink,23,'end')}
    {s>=3&&<>
      {[-1,1].map(k=><g key={k}>
        {path(trace(t=>[X(t),Y(k*f(t)[1])],0,24,160),teal,3,'none','8 7')}
      </g>)}
      {guide(X(1/z),96,X(1/z),387,red)}
      {dot(X(1/z),Y(f(1/z)[1]),7,red)}
    </>}
    {curve(t=>[X(t),Y(f(t)[0])],0,24,blue,4.2,420)}
    {dot(96,Y(1),8,blue)}
    {label(49,482,'━ 自由位移',blue,24,'start')}
    {s>=3&&label(373,482,'┄ 包络线',teal,24)}
    {s>=3&&label(683,482,'1/β = '+num(1/z,3)+' s',red,24,'end')}
  </>
}

export function trialBalance(b:number){
  // Coefficients of cos and sin in x'' + 2β x' + ω₀² x.
  return [1-.8**2+2*beta*.8*b,(1-.8**2)*b-2*beta*.8]
}
function trial(b:number,s:number){
  const X=(t:number)=>87+537*t/(2*PI)
  const Y=(u:number)=>181-55*u
  const [c,d]=trialBalance(b)
  return <>
    {label(40,40,'a = 1 cm　ω = 0.8 rad/s',ink,23,'start')}
    {label(682,40,'ω₀ = 1 rad/s　β = 0.225 s⁻¹',muted,23,'end')}
    {arrow(87,297,87,60,ink,2.6,15)}
    {arrow(87,181,684,181,ink,2.6,15)}
    {[-1,0,1].map(u=><g key={u}>
      {label(68,Y(u)+8,num(u),muted,23,'end')}
    </g>)}
    {[0,1,2,3,4].map(i=><g key={i}>
      {line(X(i*PI/2),175,X(i*PI/2),187,ink,2)}
      {label(X(i*PI/2),327,['0','π/2','π','3π/2','2π'][i],muted,23)}
    </g>)}
    {label(684,221,'ωt',ink,24,'end')}
    {curve(u=>[X(u),Y(cos(u)+b*sin(u))],0,2*PI,blue,4.8,200)}
    {s>=2&&path(trace(u=>[X(u),Y(.8*(-sin(u)+b*cos(u)))],0,2*PI),teal,4,'none','9 5')}
    {label(206,372,'━ 位移 / cm',blue,24)}
    {s>=2&&label(520,372,'┄ 速度 / (cm/s)',teal,24)}
    {s>=3?<>
      {label(360,427,'代回方程左端，各系数单位为 cm/s²',ink,23)}
      {label(177,475,'余弦项 '+num(c),abs(c-forcing)<1e-9?teal:red,25)}
      {label(546,475,'正弦项 '+num(d),abs(d)<1e-9?teal:red,25)}
    </>:<>
      {label(360,444,s<2?'观察一个驱动周期，改变正弦项系数 b':'t = 0 时，速度为 '+num(.8*b)+' cm/s',ink,25)}
    </>}
  </>
}

function lag(omega:number,s:number){
  const [a,b,A,delta]=forcedComponents(omega)
  const x=355+172*a,y=374-172*b
  return <>
    {label(41,40,'b / cm',ink,25,'start')}
    {label(679,40,'ω₀ = 1 rad/s　β = 0.225 s⁻¹',muted,23,'end')}
    {[-1,1].map(k=><g key={k}>
      {guide(355+172*k,91,355+172*k,374,rule)}
      {label(355+172*k,415,num(k),muted,23)}
    </g>)}
    {line(82,202,647,202,rule,1.8,'6 7')}
    {arrow(81,374,672,374,ink,3,15)}
    {arrow(355,390,355,64,ink,3,15)}
    {label(74,210,'1',muted,23,'end')}
    {label(355,415,'0',muted,23)}
    {label(679,416,'a / cm',ink,24,'end')}
    {line(355,374,x,374,blue,6)}
    {line(x,374,x,y,teal,6)}
    {s>=2&&<>
      {arrow(355,374,x,y,red,5)}
      {curve(u=>[355+56*cos(u),374-56*sin(u)],0,delta,red,3.5)}
      {label(624,91,'δ ≈ '+num(delta/degree,3)+'°',red,24)}
    </>}
    {dot(355,374,6,ink)}
    {dot(x,y,8,s>=2?red:blue)}
    {label(39,476,'a = '+num(a),blue,25,'start')}
    {label(351,476,'b = '+num(b),teal,25)}
    {label(684,476,s>=3?'A = '+num(A)+' cm':'A = ?',red,25,'end')}
  </>
}
function initialState(x0:number,s:number) {
  const X=(t:number)=>96+555*t/26,Y=(x:number)=>242-145*x/4
  const f=(t:number)=>driven(t,x0)
  return <>
    {displacementAxes(26,4,[0,5,10,15,20,25])}
    {label(659,45,'初速度为零　a = b = 1 cm',ink,24,'end')}
    {s>=1&&path(trace(t=>[X(t),Y(f(t)[2])],0,26,365),teal,3.9,'none','10 6')}
    {s>=2&&path(trace(t=>[X(t),Y(f(t)[1])],0,26,365),red,3.3,'none','4 5')}
    {curve(t=>[X(t),Y(f(t)[0])],0,26,blue,4.6,385)}
    {dot(96,Y(x0),9,blue)}
    {label(47,481,'━ 完整位移',blue,24,'start')}
    {s>=1&&label(364,481,'┄ 同频特解',teal,24)}
    {s>=2&&label(668,481,'··· 齐次解',red,24,'end')}
  </>
}

export function denominator(u:number,factor:number){
  return (1-u*u)**2+2*factor*u*u
}
function minimum(v:number,s:number){
  const b=sqrt(v/2),peak=v<1?sqrt(1-v):0
  const X=(u:number)=>99+373*u,Y=(g:number)=>389-146*g
  const edge=sqrt(1-v+sqrt((1-v)**2+1)) // G = 2
  return <>
    {label(51,45,'G / ω₀⁴',ink,26,'start')}
    {label(659,45,'β/ω₀ = '+num(b),muted,25,'end')}
    {[0,1,2].map(g=><g key={g}>
      {line(99,Y(g),661,Y(g),rule,1.8,'6 7')}
      {label(78,Y(g)+8,g,muted,23,'end')}
    </g>)}
    {arrow(99,389,682,389,ink,3,15)}{arrow(99,389,99,72,ink,3,15)}
    {[0,.5,1,1.5].map(u=><g key={u}>
      {line(X(u),389,X(u),397,ink,2)}
      {label(X(u),428,num(u),muted,23)}
    </g>)}
    {curve(u=>[X(u),Y(denominator(u,v))],0,Math.min(edge,1.5),blue,5,250)}
    {s>=2&&<>
      {guide(X(peak),Y(denominator(peak,v)),X(peak),389,red)}
      {dot(X(peak),Y(denominator(peak,v)),9,red)}
      {label(36,477,'最小处  ω/ω₀ = '+num(peak,3),red,24,'start')}
    </>}
    {label(683,477,'ω / ω₀',ink,24,'end')}
  </>
}

// At exact frequency matching and from rest. t in s, x in cm.
// Zero damping is solved separately to avoid the singular steady-state term.
export function startUp(t:number,z:number) {
  if(z===0)return .5*t*sin(t)
  const d=sqrt(1-z*z)
  return (sin(t)-exp(-z*t)*sin(d*t)/d)/(2*z)
}
const weak=.08
function buildUp(periods:number,s:number){
  const scale=s<2?1:s===2?6.25:8*PI
  const X=(n:number)=>95+69.5*n,Y=(v:number)=>242-138*v/scale
  const y=(n:number)=>Y(s<2?cos(2*PI*n):startUp(n*2*PI,s===2?weak:0))
  return <>
    {label(46,44,s<2?'驱动力 / F₀':'位移 / cm',ink,25,'start')}
    {label(678,44,s<2?'正阻尼　ω = ω₀':s===2?'β = 0.08 s⁻¹　ω = ω₀':'β = 0　ω = ω₀',ink,24,'end')}
    {arrow(95,398,95,72,ink,2.6,15)}{arrow(95,242,684,242,ink,2.6,15)}
    {[-1,0,1].map(k=><g key={k}>
      {label(78,Y(k*scale)+7,s===3&&k!==0?(k===1?'8π':'−8π'):num(k*scale),muted,23,'end')}
      {k!==0&&guide(95,Y(k*scale),651,Y(k*scale),rule)}
    </g>)}
    {[0,2,4,6,8].map(t=><g key={t}>
      {line(X(t),237,X(t),247,ink,2)}
      {label(X(t),425,t,muted,23)}
    </g>)}
    {s===2&&[-1,1].map(k=><g key={k}>{guide(95,Y(k*scale),651,Y(k*scale),red)}</g>)}
    {s===3&&[-1,1].map(k=><g key={k}>{guide(95,242,651,Y(k*scale),red)}</g>)}
    {curve(n=>[X(n),y(n)],0,8,blue,4,560)}
    {guide(X(periods),87,X(periods),389)}
    {dot(X(periods),y(periods),8,blue)}
    {label(32,480,s<2?'起点处位移、速度都为零':s===2?'┄ 稳态振幅　6.25 cm':'┄ 无阻尼包络　±t/2',s<2?muted:red,24,'start')}
    {label(677,480,'t / T',ink,25,'end')}
  </>
}
function criteria(z:number,s:number) {
  const [free,peak]=response.measure(z)
  const X=(b:number)=>95+543*b,Y=(w:number)=>384-271*w
  return <>
    {label(45,44,'角频率 / ω₀',ink,24,'start')}
    {label(678,44,'β / ω₀ = '+num(z),ink,24,'end')}
    {[0,.5,1].map(y=><g key={y}>
      {line(95,Y(y),638,Y(y),rule,2,'6 7')}
      {label(78,Y(y)+8,y,muted,23,'end')}
    </g>)}
    {arrow(95,384,95,76,ink,2.5,15)}{arrow(95,384,682,384,ink,2.5,15)}
    {[0,.25,.5,1].map(t=><g key={t}>
      {line(X(t),384,X(t),392,ink,2)}
      {label(X(t),425,t,muted,23)}
    </g>)}
    {curve(a=>[X(cos(a)),Y(sin(a))],0,PI/2,blue,4.8)}
    {guide(X(z),92,X(z),384)}
    {dot(X(z),Y(free),9,blue)}
    {s>=2&&<>
      {rect(X(Math.SQRT1_2),112,X(1)-X(Math.SQRT1_2),48,ice)}
      {guide(X(Math.SQRT1_2),112,X(Math.SQRT1_2),384,red)}
      {curve(a=>[X(cos(a)*Math.SQRT1_2),Y(sin(a))],0,PI/2,red,4.8)}
      {label(X(Math.SQRT1_2),425,'1/√2',red,23)}
      {label(558,145,'无正频率峰',red,23)}
      {peak>0&&dot(X(z),Y(peak),9,red)}
    </>}
    {label(34,479,'━ 自由振荡',blue,24,'start')}
    {s>=2&&label(344,479,'━ 位移峰位',red,24)}
    {label(679,479,'β / ω₀',ink,24,'end')}
  </>
}

// A dimensionless virtual-work comparison, not a measured bridge.
// The shape is normalized to unit deflection at midspan.
export function modalProjection(r:number){
  return sin(PI*r)
}
function bridge(r:number,s:number){
  const x=86+548*r,y=227+111*modalProjection(r)
  return <>
    {label(360,44,'简支梁的一个振型　跨中归一为 1',ink,25)}
    {label(360,89,'同样大小的向下点力，换一个位置',muted,23)}
    {line(86,227,634,227,muted,2.5,'8 7')}
    {[86,634].map(a=><g key={a}>
      {path('M'+a+' 227 l-21 36 h42 Z',muted,3,ice)}
      {line(a-30,266,a+30,266,muted,3)}
    </g>)}
    {curve(u=>[86+548*u,227+111*modalProjection(u)],0,1,blue,7)}
    {guide(x,227,x,y,teal)}
    {arrow(x,y-109,x,y-6,red,6,21)}
    {dot(x,y,9,red)}
    {ring(86,227,7,muted,'white')}
    {ring(634,227,7,muted,'white')}
    {line(86,381,634,381,rule,2.7)}
    {dot(x,381,8,teal)}
    {[0,.25,.5,.75,1].map(v=><g key={v}>
      {line(86+548*v,375,86+548*v,388,ink,2)}
      {label(86+548*v,419,v,muted,23)}
    </g>)}
    {label(44,477,s<2?'蓝线表示振型，形变已放大':'振型权重 sin(πx/L) = '+num(modalProjection(r),3),s<2?blue:teal,24,'start')}
    {label(677,477,'x / L',ink,24,'end')}
  </>
}

// Correlation of two measured harmonics, independent of any mechanical
// transfer function. A negative mean work rate indicates energy leaving
// the structure through this force.
export function windPower(angle:number){
  return .5*cos(angle*degree)
}
function wind(angle:number,s:number){
  const X=(t:number)=>83+515*t/(2*PI),Y=(a:number)=>231-131*a
  const f=(t:number)=>cos(t-angle*degree)
  const q=(t:number)=>cos(t)*f(t)
  return <>
    {label(42,43,'一个周期内的同频分量',ink,25,'start')}
    {label(675,43,'力滞后速度 '+angle+'°',muted,24,'end')}
    {s>=2&&<>
      {path(trace(t=>[X(t),Y(Math.max(q(t),0))],0,2*PI,300)+' L598 231 H83 Z','none',0,'#a5ded4')}
      {path(trace(t=>[X(t),Y(Math.min(q(t),0))],0,2*PI,300)+' L598 231 H83 Z','none',0,'#f6c5b9')}
    </>}
    {arrow(83,379,83,72,ink,2.5,15)}{arrow(83,231,675,231,ink,2.5,15)}
    {[-1,0,1].map(y=><g key={y}>{label(65,Y(y)+7,num(y),muted,23,'end')}</g>)}
    {curve(t=>[X(t),Y(cos(t))],0,2*PI,blue,4.7,260)}
    {path(trace(t=>[X(t),Y(f(t))],0,2*PI,260),red,4,'none','9 6')}
    {[0,.25,.5,.75,1].map(k=><g key={k}>
      {line(X(2*PI*k),225,X(2*PI*k),237,ink,2)}
      {label(X(2*PI*k),414,k,muted,23)}
    </g>)}
    {label(680,419,'t / T',ink,23,'end')}
    {label(27,475,'━ v/v₀',blue,24,'start')}
    {label(234,475,'┄ F/F₀',red,24)}
    {s>=2&&label(679,475,'填色为功率　绿正，橙负',ink,23,'end')}
  </>
}
export const responseSketches:Sketches={
  'sp3/8':{
    input:['阻尼 β','s⁻¹'],range:[.05,.65,.01],start:.16,marks:[.16,.05,.5],
    draw:decay,
    read:(z,s)=>s<2?'初态相同，加大阻尼，比较前两个波峰':
      s===2?'自由角频率 '+num(sqrt(1-z*z))+' rad/s':'红线处，包络降为初值的 1/e',
  },
  'sp3/9':{
    input:['正弦系数 b','cm'],range:[-1.25,1.5,.05],start:0,at:{1:.5,2:.5,3:1},marks:[0,.5,1,-1],
    draw:trial,
    read:(b,s)=>s<2?'驱动项 0.72 cos(0.8t) cm/s²':s===2?'看 π/2 处，余弦求导后带什么符号？':
      b===1?'左端恰好只剩 0.72 cos(0.8t) cm/s²':'调整 b，使正弦系数为零，核对余弦系数',
  },
  'sp3/10':{
    input:['驱动角频率','rad/s'],range:[.4,1.6,.01],start:.8,at:{2:1.15,3:.8},marks:[.8,1,1.2,1.6],
    draw:lag,
    read:(u,s)=>s<2?'f₀ = 0.72 cm/s²，读出 a 和 b 的正负':
      s===2?'相位滞后角从 a 轴正向量起，注意象限':
      '系数合成后，位移振幅为 '+num(forcedComponents(u)[2])+' cm',
  },
  'sp3/12':{
    input:['初始位移','cm'],range:[-2,2,.05],start:0,at:{2:-1,3:2},marks:[0,-2,2],
    drag:(_,y)=>4*(242-y)/145,draw:initialState,
    read:(x,s)=>s<2?'沿用 ω = 0.8 rad/s，拖动初始点':
      s===2?'C = '+num(driven(0,x)[3])+' cm，D = '+num(driven(0,x)[4])+' cm':'改变起点，比较开头和末尾的蓝绿两线',
  },
  'sp3/14':{
    input:['2(β/ω₀)²',''],range:[.04,1.8,.02],start:.5,at:{2:.82,3:1.28},marks:[.5,.82,1,1.28],
    draw:minimum,
    read:(v,s)=>s<2?'固定力幅，分母平方的最小点在哪里？':
      v===1?'刚到阈值，最小点退到零频率':v>1?'分母从零频率起增大，位移振幅单调下降':'正频率处的极小对应位移振幅峰',
  },
  'sp3/16':{
    input:['驱动周期数',''],range:[0,8,.025],start:.25,at:{1:1,2:2.25,3:5.25},marks:[.25,1,2.25,5.25,7.75],
    drag:along(0,8,95,651),draw:buildUp,
    read:(n,s)=>s<2?'第一周期内，位移最大值会有多大？':
      'ω₀ = 1 rad/s，f₀ = 1 cm/s²，x = '+num(startUp(2*PI*n,s===2?weak:0),3)+' cm',
  },
  'sp3/17':{
    input:['阻尼比 β/ω₀',''],range:[.1,.99,.01],start:.8,marks:[.8,.5,.7,.71,.9],
    drag:along(0,1,95,638),draw:criteria,
    read:(z,s)=>s<2?'自由角频率比 '+num(response.measure(z)[0])+'，能用它代替峰位吗？':
      z<Math.SQRT1_2?'有正频率峰，ωᵣ/ω₀ = '+num(response.measure(z)[1]):'有衰减振荡，位移峰却已退到零频率',
  },
  'sp3/23':{
    input:['施力位置 x/L',''],range:[0,1,.01],start:.5,at:{2:.2},marks:[.5,.25,0,.75,1],
    drag:along(0,1,86,634),draw:bridge,
    read:(_,s)=>s<2?'先做点力试验。桥的固有频率会改变吗？':'点力投影随位置变，实际风荷载还需测量',
  },
  'sp3/24':{
    input:['力与速度相差','°'],range:[0,180,1],start:60,at:{2:30,3:90},marks:[0,60,90,135,180],
    draw:wind,
    read:(a,s)=>s<2?'把速度与风力看成测到的两列信号':
      '平均功率 / (F₀v₀) = '+num(windPower(a),3)+(a===90?'，正负抵消':a<90?'，风力供能':'，风力耗能'),
  },
}
