import { arrow, blue, curve, dot, guide, ice, ink, label, line, muted, poly, red, ring, teal, rect, rule } from '../teaching/figures/kit'
import { along, degree, plot, series, texNumber, tick } from './graphs'
import type { Experiment } from './model'

const {PI, sin, cos, sqrt, hypot} = Math
const inertia=(r:number)=>1+2*1.5*r*r
const initialRadius=.8
const angularMomentum=inertia(initialRadius)*4

export const rotor:Experiment={
  input:['收进距离','m'], range:[0,.55,.01],stops:[0,.3,.55],
  outputs:[['I','kg·m²'],['ω','rad/s'],['K','J']],
  measure(x){
    const I=inertia(initialRadius-x)
    return [I,angularMomentum/I,angularMomentum**2/(2*I)]
  },
  check(x){
    const I=inertia(initialRadius-x)
    return String.raw`K=\frac{11.68^2}{2\times ${+I.toFixed(4)}}\approx ${texNumber(angularMomentum**2/(2*I))}\,\mathrm{J}`
  },
  drag:x=>initialRadius-Math.abs(x-360)/310,
  draw(x,reveal){
    const r=initialRadius-x
    // A stroboscopic arc at the current steady angular velocity.
    const angle=.10*angularMomentum/inertia(r)
    const X=(a:number)=>360-175*sin(a),Y=(a:number)=>253-175*cos(a)
    return <>
      {label(360,43,'从竖轴上方俯视转台',ink,25)}
      {ring(360,253,185,'#c1d5f4',ice,3)}
      {ring(360,253,126,'#d2e0f2','white',3)}
      {line(360,69,360,87,teal,3)}
      {curve(a=>[X(a),Y(a)],0,angle-.10,teal,5)}
      {arrow(X(angle-.13),Y(angle-.13),X(angle),Y(angle),teal,5,19)}
      {label(X(angle)-48,Y(angle)-3,'ω',teal,31)}
      {line(112,253,608,253,rule,3,'7 8')}
      {line(360-r*310,253,360+r*310,253,blue,13)}
      {[-1,1].map(k=><g key={k}>
        {rect(360+248*k-19,213,38,80,'none','#9caeca',8,2)}
        {rect(360+310*r*k-21,214,42,78,blue,'#123873',9)}
        {line(360+310*r*k,224,360+310*r*k,282,'#92bdfc',4)}
        {label(360+310*r*k,198,'m',blue,28)}
      </g>)}
      {dot(360,253,12,ink)}{label(360,224,'O',ink,24)}
      {guide(360,272,360,332)}{guide(360+r*310,295,360+r*310,332)}
      {arrow(360,321,360+r*310,321,ink,2.5,13)}{arrow(360+r*310,321,360,321,ink,2.5,13)}
      {label(360+155*r,358,'r = '+r.toFixed(2)+' m',ink,24)}
      {label(360,480,reveal?'绿弧  0.10 s 内转过 '+(angle/degree).toFixed(1)+'°　灰框  初始位置':'两只哑铃相对转轴对称',muted,23)}
    </>
  },
}

const times=[0,.2,.5,.6], flux=[0,.04,.04,0]
const timeX=(t:number)=>110+880*t
const fluxY=(f:number)=>390-6150*f
export const coil:Experiment={
  input:['时间段',''],range:[1,3,1],stops:[1,2,3],format:n=>['','上升段','平台段','下降段'][n],
  outputs:[['Δt','s'],['ΔΦ','Wb'],['电动势','V']],
  measure(i){
    const dt=times[i]-times[i-1], df=flux[i]-flux[i-1]
    return [dt,df,-df/dt]
  },
  check(i){
    const dt=times[i]-times[i-1],df=flux[i]-flux[i-1]
    return String.raw`\mathcal E=-\frac{${df<0?'('+df+')':df}}{${texNumber(dt)}}\,\mathrm V=${texNumber(-df/dt)}\,\mathrm V`
  },
  drag:x=>x<timeX(.2)?1:x<timeX(.5)?2:3,
  draw(i,reveal){
    const X=timeX,Y=fluxY
    const a=X(times[i-1]),b=X(times[i])
    return <>
      {label(75,47,'Φ / Wb',ink,25,'start')}
      {label(643,48,'单匝　法向朝向读者',muted,23,'end')}
      {rect(a,94,b-a,296,ice)}
      {arrow(110,390,685,390,ink,3,15)}{arrow(110,390,110,76,ink,3,15)}
      {guide(110,Y(.04),640,Y(.04))}{label(95,Y(.04)+8,'0.04',muted,23,'end')}
      {series(3,j=><>
        {guide(X(times[j+1]),Y(flux[j+1]),X(times[j+1]),390)}
        {line(X(times[j]),Y(flux[j]),X(times[j+1]),Y(flux[j+1]),j+1===i?blue:muted,j+1===i?7:3)}
      </>)}
      {series(4,j=><>
        {dot(X(times[j]),Y(flux[j]),6,ink)}
        {label(X(times[j]),426,String(times[j]),ink,24)}
      </>)}
      {label(675,466,'t / s',ink,24,'end')}
      {reveal&&<>
        {label((a+b)/2,120,['','斜率 +','斜率 0','斜率 −'][i],teal,22)}
        {label(110,478,'避开折点，比较各段的斜率',muted,22,'start')}
      </>}
    </>
  },
}

const amplitude=(b:number,u:number)=>1/hypot(1-u*u,2*b*u)
function resonance(b:number) {
  const peak = b>=1/Math.SQRT2 ? 0 : sqrt(1-2*b*b)
  return [sqrt(1-b*b),peak,amplitude(b,peak)]
}
export const response:Experiment={
  input:['阻尼比 β/ω₀',''],range:[.15,.95,.01],stops:[.2,.6,.8],
  outputs:[['自由角频率比',''],['最大处 ω/ω₀',''],['最大振幅 / A静','']],
  measure:resonance,
  check(b){
    return b>=1/Math.SQRT2 ? String.raw`2(${b})^2\ge1\ \Rightarrow\ u_{\max}=0`
      : String.raw`u_{\max}=\sqrt{1-2(${b})^2}\approx ${texNumber(resonance(b)[1])}`
  },
  draw(b,reveal){
    const [free,peak,value]=resonance(b)
    const X=(x:number)=>94+281*x, Y=(y:number)=>395-297*y/3.6
    return <>
      {plot({axes:['ω / ω₀','A / A静'],x:[0,2],y:[0,3.6],xticks:[0,.5,1,1.5,2],yticks:[0,1,2,3],
        graph:[[u=>amplitude(b,u),blue,'']],marks:[1],
        caption:'外力振幅固定　β/ω₀ = '+tick(b),invite:'先画出预想的扫频曲线'},-1,reveal)}
      {reveal&&<>
        {line(X(peak),Y(value),X(peak),395,blue,2,'8 6')}
        {dot(X(peak),Y(value),9,blue)}
        {poly([[X(free)-10,395],[X(free)+10,395],[X(free),374]],teal)}
        {dot(90,473,8,blue)}{label(110,480,'最大振幅处',blue,22,'start')}
        {poly([[288,481],[308,481],[298,461]],teal)}
        {label(320,480,'自由振荡频率',teal,22,'start')}
      </>}
    </>
  },
}

export const standing:Experiment={
  input:['时刻 t/T',''],range:[.25,.75,.005],stops:[.25,.375,.5],
  outputs:[['y(0)/2A',''],['y(λ/4)/2A',''],['y(λ/2)/2A','']],
  measure:t=>[cos(2*PI*t),0,-cos(2*PI*t)],
  check:t=>String.raw`\frac{y(0,t)}{2A}=\cos(2\pi\times ${t})\approx ${texNumber(cos(2*PI*t))}`,
  drag:along(.25,.75,128,584),
  draw(t,reveal){
    const X=(v:number)=>86+540*v
    return <>
      {label(360,46,reveal?'红圈标出波节　浅线示振动范围':'两列等振幅反向行波',ink,25)}
      {arrow(52,237,686,237,ink,2.5,15)}{arrow(86,383,86,76,ink,2.5,15)}
      {label(46,88,'y',ink,25)}{label(686,272,'x',ink,25)}
      {label(68,125,'2A',muted,21,'end')}{label(68,363,'−2A',muted,21,'end')}
      {reveal && [-1,1].map(j=><g key={j}>{curve(v=>[X(v),237+j*119*cos(2*PI*v)],0,1,'#b0c4de',3)}</g>)}
      {series(5,i=><>
        {i>0&&guide(X(i/4),105,X(i/4),378)}
        {label(X(i/4),410,['0','λ/4','λ/2','3λ/4','λ'][i],ink,23)}
      </>)}
      {curve(v=>[X(v),237-119*cos(2*PI*v)*cos(2*PI*t)],0,1,blue,5)}
      {series(5,i=>reveal&&i%2?ring(X(i/4),237,9,red,'white',4):
        dot(X(i/4),237-119*cos(PI*i/2)*cos(2*PI*t),8,blue))}
      {reveal?<>{label(42,477,'t/T',ink,22)}
        {line(128,470,584,470,rule,4)}
        {series(3,i=><>{line(128+i*228,462,128+i*228,479,muted,2)}
          {label(128+i*228,455,['¼','½','¾'][i],muted,23)}</>)}
        {dot(128+912*(t-.25),470,9,teal)}</>:label(360,475,'此刻 t = T/4，所有点的位移都为零',muted,23)}
    </>
  },
}

const envelope=(m:number,k:number)=>m===0?1:(sin(PI*m/k)/(PI*m/k))**2
// Between two marked ratios, permit exact thirds and sixths as well as halves.
// That keeps the 7/3 transfer case reachable after the independent check.
const gratingRatio=(k:number)=>[[2,1],[13,6],[7,3],[5,2],[8,3],[17,6],[3,1]][Math.round(6*(k-2))]
const gratingX=(m:number)=>72+82*m
export const grating:Experiment={
  input:['缝距 / 缝宽',''],range:[2,3,1/6],stops:[2,2.5,3],
  format(k){
    const [m,p]=gratingRatio(k)
    return p>2 ? m+'/'+p : String(k)
  },
  check(k){
    // The first positive coincidence is the reduced numerator. The detector
    // covers the first seven orders. Order 8 would be a grazing direction.
    const [m,p]=gratingRatio(k)
    const ratio=p===1 ? String(m) : String.raw`\frac{${m}}{${p}}`
    const limit=m>8 ? String.raw`>8\ \text{(不可达)}` : m===8 ? String.raw`\ (\theta=90^\circ)` : ''
    return String.raw`m=${p}\times ${ratio}=${m}${limit}`
  },
  outputs:[['二级相对强度',''],['三级相对强度',''],['五级相对强度','']],
  measure:k=>[2,3,5].map(m=>envelope(m,k)),
  drag:along(2,3,gratingX(2),gratingX(3)),
  draw(k,reveal){
    const X=gratingX
    const Y=(i:number)=>395-288*Math.sqrt(Math.max(i,0))
    return <>
      {label(360,43,reveal?'蓝线标整数级方向　绿线为单缝包络':'竖虚线标出各个整数级的方向',ink,24)}
      {label(360,78,'纵轴为相对强度的平方根',muted,22)}
      {arrow(72,395,686,395,ink,2.6,14)}{arrow(72,395,72,93,ink,2.6,14)}
      {label(50,117,'1',ink,22)}
      {label(664,474,'d sin θ / λ',ink,24,'end')}
      {series(8,i=><>{guide(X(i),107,X(i),395)}{label(X(i),430,String(i),ink,23)}</>)}
      {reveal && <>
        {curve(m=>[X(m),Y(envelope(m,k))],0,7.25,teal,4,580)}
        {series(8,m=><>
          {line(X(m),395,X(m),Y(envelope(m,k)),blue,6)}
          {envelope(m,k)<1e-12 ? ring(X(m),395,9,red,'white',4) : dot(X(m),Y(envelope(m,k)),6,blue)}
        </>)}
        {line(X(k),282,X(k),381,teal,2,'6 5')}
        {label(X(k),267,'首个暗点',teal,22)}
        {label(109,475,'○　缺级',red,23,'start')}
      </>}
      {!reveal && label(360,238,'哪些整数方向会遇到暗点？',blue,28)}
    </>
  },
}

const volumeX=(v:number)=>129+56*v
export const coexistence:Experiment={
  input:['平均摩尔体积','L/mol'],range:[1,9,.1],stops:[1,3,5],
  outputs:[['气相摩尔分数','%'],['气相体积分数','%'],['液相摩尔分数','%']],
  measure:v=>[100*(v-1)/8,100*9*(v-1)/(8*v),100*(9-v)/8],
  check:v=>String.raw`\frac{V_g}{V}=\frac{9\times ${texNumber((v-1)/8)}}{${v}}\approx ${texNumber(900*(v-1)/(8*v))}\%`,
  drag:along(1,9,volumeX(1),volumeX(9)),
  draw(v,reveal){
    const xg=(v-1)/8, end=volumeX(v), amountEnd=volumeX(9)
    const liquid='#9dd7c9',vapour='#c7ddff'
    function phases(y:number,h:number,right:number,liquidSize:number,unit:string,scale:number) {
      const left=volumeX(0), gasSize=right-left-liquidSize
      return <>
        {rect(left,y,right-left,h,reveal?vapour:'#e3e8ef')}
        {reveal&&<>
          {rect(left,y,liquidSize,h,liquid)}
          {liquidSize>.5&&gasSize>.5&&line(left+liquidSize,y,left+liquidSize,y+h,ink,2)}
          {liquidSize>108&&label(left+liquidSize/2,y+h/2+7,tick(liquidSize/scale)+unit,ink,21,'middle',false)}
          {gasSize>108&&label(right-gasSize/2,y+h/2+7,tick(gasSize/scale)+unit,ink,21,'middle',false)}
        </>}
      </>
    }
    return <>
      {label(360,45,'1 mol 纯物质　恒温共存平台',ink,26)}
      {label(67,144,'体积',ink,23)}
      {phases(86,98,end,56*(1-xg),' L',56)}
      {line(129,84,645,84,ink,4)}{line(129,186,645,186,ink,4)}
      {line(129,84,129,186,ink,4)}
      {rect(end,86,13,98,muted)}{line(end+13,135,677,135,muted,10)}
      {guide(end,188,end,263)}
      {line(volumeX(1),263,volumeX(9),263,blue,5)}
      {series(9,i=>line(volumeX(i+1),256,volumeX(i+1),270,muted,2))}
      {dot(volumeX(1),263,9,teal)}{dot(volumeX(9),263,9,blue)}
      {dot(end,263,11,red)}
      {label(volumeX(1),307,'液端 1',teal,23)}{label(volumeX(9),307,'气端 9',blue,23)}
      {label(end,230,tick(v)+' L/mol',red,23)}
      {label(66,386,'物质的量',ink,22)}
      {phases(348,60,amountEnd,504*(1-xg),' mol',504)}
      {rect(129,348,504,60,'none',ink,2,2)}
      {reveal?<>{rect(178,449,31,24,liquid)}{label(222,470,'液相在左',ink,22,'start')}
        {rect(398,449,31,24,vapour)}{label(442,470,'气相在右',ink,22,'start')}</>:
        label(360,469,'总物质的量保持不变',muted,23)}
    </>
  },
}

const photonLength=50 // pm
export const lambdaC=2.42631 // pm
export const hc=1239.841984 // keV pm
export const shift=(t:number)=>lambdaC*(1-cos(t*degree))
export const compton:Experiment={
  input:['散射角 θ','°'],range:[0,180,1],stops:[0,90,120],
  outputs:[['波长位移','pm'],['散射波长','pm'],['电子动能','keV']],
  measure:t=>{
    const d=shift(t)
    return [d,photonLength+d,hc*(1/photonLength-1/(photonLength+d))]
  },
  check:t=>String.raw`\Delta\lambda=\lambda_C(1-\cos ${t}^\circ)\approx ${texNumber(shift(t))}\,\mathrm{pm}`,
  drag:(x,y)=>Math.atan2(Math.max(0,261-y),x-340)/degree,
  draw(t,reveal){
    const rad=t*degree, scale=photonLength/(photonLength+shift(t))
    const x=340+180*cos(rad)*scale,y=261-180*sin(rad)*scale
    // All arrows share an origin. The recoil momentum closes p′ + p_e = p.
    const ex=340+(520-x),ey=261+(261-y)
    return <>
      {arrow(47,39,96,39,blue,5,16)}{label(105,47,'入射动量 p',blue,23,'start')}
      {arrow(270,39,319,39,teal,5,16)}{label(328,47,'出射动量 p′',teal,23,'start')}
      {reveal&&<>{arrow(510,39,559,39,red,5,16)}{label(569,47,'反冲电子',red,23,'start')}</>}
      {guide(91,261,674,261)}
      {reveal && t>0 && t<180 && <>
        {guide(x,y,520,261,red)}
        {guide(520,261,ex,ey,teal)}
      </>}
      {t>0&&curve(a=>[340+61*cos(a),261-61*sin(a)],0,rad,ink,2.5,80)}
      {reveal&&t>0&&arrow(340,261,ex,ey,red,5,18)}
      {arrow(340,261,520,261,blue,t===0?10:5,18)}
      {arrow(340,261,x,y,teal,t===0?3:5,19)}
      {dot(340,261,7,ink)}
      {label(115,450,'θ = '+t+'°',ink,27)}
      {t===0 && label(355,189,'入射与散射动量重合',muted,24)}
      {reveal&&t===180&&label(501,319,'反冲与入射同向',red,23)}
      {t>0&&t<180&&label(258,481,'箭长按同一动量标尺绘制',muted,22,'start')}
    </>
  },
}
