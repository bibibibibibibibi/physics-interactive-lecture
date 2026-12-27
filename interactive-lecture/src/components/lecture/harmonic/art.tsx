import { Globe, Coil } from './SpringParts'
import { type Model, type Point, abs, atan2, clamp, cos, deg, PI, sin, num, blue, red, teal, ink, muted, ice, rule, mint,
  arrow, curve, dot, guide, label, line, measure, rect, ring, sym, repeat, arc } from '../teaching/figures/kit'

// Units in the worked example: centimetres and seconds. One complete
// oscillation takes two seconds. Curves use signed components throughout.
const positionRatio = (t: number) => cos(PI*t), velocityRatio = (t: number) => -sin(PI*t)
const signed = (v: number, n=2) => (Math.abs(v)<.5*10**(-n) ? '0' : v.toFixed(n).replace(/\.?0+$/,'')).replace('-','−')
const zero = (v: number) => Math.abs(v)<1e-8
const sgn = (v: number) => zero(v) ? '=' : v>0?'>':'<'
const swing = (v: number) => v<0?'向左':'向右'
const lightBlue='#a4c0ed', lightTeal='#89c7bf', lightRed='#ebb09e'
const thin='#6281aa'
const no = (v:number)=>'$'+num(v,3)+'$'
const knob = (u:number,x0:number,w:number,max=1) => (u-x0)/w*max

function pointer(x:number,y:number,len:number,name:string,c:string) {
  if (Math.abs(len)<.35) return <>{dot(x,y,5,c)}{label(x+20,y+8,name+' = 0',c,24,'start')}</>
  return <>{arrow(x,y,x+len,y,c,5.5,19)}{sym(x+len+Math.sign(len)*17,y+8,name,c,30)}</>
}

export function rail(q:number, v?:number, force=false, y=128, half=184, axis=true, a=false) {
  const x=395+q*half
  return <g>
    {rect(42,y+38,645,14,'#d8e5f6','#7894b8',3,1.7)}
    {line(43,y+38,686,y+38,ink,3)}
    {rect(25,y-70,18,122,'#d8e5f6','#597596',2,2)}
    {repeat(7,i=>line(26,y-58+i*16,40,y-70+i*16,'#829abc',2.3))}
    {guide(395,y-70,395,y+82,thin)}
    {dot(46,y,7,muted)}
    <Coil a={46} b={x-37} y={y}/>
    <ellipse cx={x} cy={y+40} rx={36} ry={4} fill="#5378ad" opacity=".25"/>
    <Globe x={x} y={y} r={37} mark/>
    {axis&&<>
      {arrow(130,y+76,689,y+76,muted,2.6,15)}{sym(696,y+83,'x',ink,26)}
      {[-1,0,1].map((i,j)=><g key={i}>
        {line(395+half*i,y+69,395+half*i,y+82,muted,2)}
        {sym(395+half*i,y+110,['−A','O','A'][j],ink,28)}
      </g>)}
      {line(x,y+39,x,y+75,blue,2.4,'4 5')}{dot(x,y+76,6.4,blue)}
    </>}
    {(force||v!=null)&&guide(x,y-(v!=null&&force?109:64),x,y-37,thin)}
    {force&&pointer(x,y-63,-q*149,a?'a':'F',red)}
    {v!=null&&pointer(x,y-(force?109:63),v*131,'v',teal)}
  </g>
}

const gx=(t:number)=>83+t*144
export function xt(t:number, opts:{ tangent?:boolean; shift?:number; amplitude?:boolean; paired?:boolean; initial?:boolean }={}) {
  const f=(z:number)=>positionRatio(z+(opts.shift||0))
  const y=(z:number)=>353-96*f(z),x=gx(t),Y=y(t)
  const v=velocityRatio(t+(opts.shift||0))
  const dy=-96*PI*v/144
  const a=Math.max(83,x-40),b=Math.min(659,x+40)
  return <>
    {arrow(69,353,692,353,muted,2.2,14)}{arrow(83,460,83,213,muted,2.2,14)}
    {sym(40,238,'x',ink,30)}{label(674,389,'t / s',ink,24)}
    {repeat(5,i=><>{i>0&&guide(gx(i),248,gx(i),449,rule)}{label(gx(i),488,String(i),muted,25)}</>)}
    {sym(48,265,'A',blue,27)}{sym(43,457,'−A',blue,27)}
    {curve(z=>[gx(z),y(z)],0,4,lightBlue,4.4)}
    {!!opts.paired&&[.5,1.5].map(z=><g key={z}>
      {dot(gx(z),353,9,muted)}
      {label(gx(z),z===.5?316:316,String(z),ink,24)}
    </g>)}
    {t>0&&curve(z=>[gx(z),y(z)],0,t,blue,5)}
    {guide(x,353,x,Y,thin)}
    {opts.tangent&&line(a,Y+dy*(a-x),b,Y+dy*(b-x),teal,4.7)}
    {dot(x,Y,9.7,red)}
  </>
}

const fromArrow=([u,y]:Point,last:number)=>{
  if(y>=206)return knob(u,83,576,4)
  // Preserve the branch of the motion when dragging the mass.
  const w=Math.acos(clamp((u-395)/184,-1,1))/PI
  return [w,2-w,2+w,4-w].reduce((a,b)=>abs(a-last)<abs(b-last)?a:b)
}

export function motion(t:number,s:number,initial=false,showPair=true){
  const z=t+(initial?.5:0)
  return <>
    {rail(positionRatio(z),s>=2?velocityRatio(z):undefined,false,88,184,false)}
    {sym(395,182,'O',muted,29)}
    {dot(395,127,5.4,muted)}
    {xt(t,{tangent:s>=2,paired:showPair&&!initial,shift:initial?.5:0})}
  </>
}

export function restoring(q:number,s:number){
  const x=365+229*q,y=358+106*q
  return <>
    {rail(q,undefined,s>1,86,184,false)}
    {arrow(112,176,665,176,muted,2.4,16)}
    {sym(680,187,'x',ink,28)}
    {line(395,165,395,186,ink,2.4)}{sym(395,212,'O',ink,27)}
    {guide(395+184*q,124,395+184*q,176,blue)}
    {arrow(395,176,395+184*q,176,blue,5,18)}
    {arrow(75,358,668,358,muted,2.4,16)}
    {arrow(365,476,365,224,muted,2.4,16)}
    {sym(692,369,'x',ink,29)}
    {sym(328,246,s>=3?'a':'F',red,30)}
    {s>1&&<>
      {line(136,252,594,464,red,4.8)}
      {guide(x,358,x,y,blue)}{guide(365,y,x,y,red)}
      {dot(x,y,10,red)}
      {label(471,269,s>=3?'斜率 −k/m':'斜率 −k',red,26,'start')}
    </>}
    {s===1&&<>{dot(x,358,9,blue)}{label(370,444,'力的方向如何判断？',muted,26)}</>}
  </>
}

export function statePlot(t:number,s:number,phasor=false){
  const p=PI*t
  return <>
    {rail(positionRatio(t),s>1?velocityRatio(t):undefined,s>2,151)}
    {s>1&&<>
      {label(100,350,'位移',blue,28,'start')}{label(100,420,'速度',teal,28,'start')}
      {s>2&&label(100,490,'合力',red,28,'start')}
      {repeat(s>2?3:2,i=>{
        const y=341+i*69,speed=[positionRatio(t),velocityRatio(t),-positionRatio(t)][i],color=[blue,teal,red][i]
        return <>{line(208,y,585,y,rule,2.2)}{line(395,y-10,395,y+10,muted,2)}
          {arrow(395,y,395+185*speed,y,color,6)}
          {dot(395+185*speed,y,6,color)}
          {label(620,y+9,zero(speed)?'为零':swing(speed),color,25,'start')}</>
      })}
    </>}
    {s===1&&<>{measure(211,579,372,'两端相距 2A')}{phasor&&label(395,453,'Φ = '+num(p/PI,3)+' π',ink)}</>}
  </>
}

export function triples(t:number,s:number,all=false) {
  const x0=118, X=(u:number)=>x0+264*u
  const names=['x','v','a'], colors=[blue,teal,red], soft=[lightBlue,lightTeal,lightRed]
  const values=[positionRatio,velocityRatio,(u:number)=>-positionRatio(u)]
  const q=all?3:Math.min(3,s)
  return <>
    {repeat(q,i=>{
      const y=90+i*148,f=values[i],y1=y-56*f(t)
      return <>
        {arrow(98,y,687,y,muted,2,15)}{arrow(x0,y+65,x0,y-75,muted,2,15)}
        {sym(45,y+11,names[i],colors[i],39)}
        {repeat(4,j=>guide(X(j*.5+.5),y-60,X(j*.5+.5),y+60,rule))}
        {curve(z=>[X(z),y-56*f(z)],0,2,soft[i],3.9)}
        {curve(z=>[X(z),y-56*f(z)],0,t,colors[i],5)}
        {dot(X(t),y1,9,colors[i])}
        {label(690,y+32,'t',muted,24)}
      </>
    })}
    {guide(X(t),19,X(t),q*148+8,thin)}
    {repeat(5,i=>label(X(i/2),491,['0','T/4','T/2','3T/4','T'][i],ink,25))}
  </>
}

export function anglePlot(angle:number,s:number){
  const a=angle*deg,x=350+177*cos(a),y=254-177*sin(a)
  return <>
    {ring(350,254,177,lightBlue,'#edf4ff',2.5)}
    {arrow(71,254,635,254,muted,2.6,17)}{arrow(350,475,350,31,muted,2.6,17)}
    {sym(661,264,'x',blue,34)}
    {label(378,43,'−v / ω',teal,28,'start')}
    {guide(x,254,x,y,blue)}{guide(350,y,x,y,teal)}
    {line(350,254,x,254,blue,6)}
    {s>1&&line(350,254,350,y,teal,6)}
    {arrow(350,254,x,y,ink,4.5,19)}
    {s>1&&arc(350,254,56,0,a,red,4.2)}
    {dot(x,y,10,red)}
    {dot(350,254,6,ink)}
    {label(349,494,'Φ = '+num(angle,4)+'°',red,27)}
  </>
}

export function swingClock(angle:number,s:number) {
  const p=angle*deg, d=312, x=360+d*sin(p), y=84+d*cos(p)
  const a=36*deg
  return <>
    {rect(204,44,312,26,'#d7e5f8','#6983a4',5,2)}
    {repeat(12,i=>line(213+i*25,66,231+i*25,48,lightBlue,2))}
    {ring(360,81,15,ink,ice,3)}
    {arc(360,84,d,-PI/2-a,-PI/2+a,thin,2)}
    {[-1,1].map(k=><g key={k} opacity=".55">
      {guide(360,84,360+k*d*sin(a),84+d*cos(a),lightBlue)}
      {ring(360+k*d*sin(a),84+d*cos(a),34,lightBlue,'#ecf3ff',2)}
    </g>)}
    {s>=2&&guide(360,87,360,442,teal)}
    {line(360,84,x,y,ink,4)}
    {dot(360,84,7,ink)}
    <Globe x={x} y={y} r={34}/>
    {s>=2&&<>{line(319,443,401,443,teal,2)}{label(360,484,'平衡位置',teal,28)}</>}
    {s===1&&<>{arrow(319,458,160,426,blue,4)}{arrow(401,458,560,426,blue,4)}</>}
  </>
}
export function synthesis(a:number,s:number,partsOnly=false){
  const X=(u:number)=>85+263*u
  return <>
    {repeat(partsOnly?2:s>1?3:1,i=>{
      const y=i*157+92
      const base=(t:number)=>cos(2*PI*t)
      const f=(t:number)=>i===0?base(t):i===1?a*cos(6*PI*t):base(t)+a*cos(6*PI*t)
      const c=[blue,teal,ink][i]
      return <>
        {arrow(76,y,656,y,muted,2.2,15)}
        {arrow(85,y+70,85,y-78,muted,2.2,14)}
        {label(39,y+8,['x₁','x₂','x'][i],c,29)}{sym(676,y+9,'t',muted,28)}
        {repeat(2,j=>guide(X(1+j),y-57,X(1+j),y+57,rule))}
        {i===2&&curve(t=>[X(t),y-43*base(t)],0,2,lightBlue,2.5)}
        {curve(t=>[X(t),y-43*f(t)],0,2,c,4.2,360)}
      </>
    })}
    {s===1&&<>{measure(85,348,236,'一个周期')}{label(360,368,'只含一个频率',blue,33)}</>}
  </>
}
export function amplitudePlot(A:number,s:number,compare=false) {
  const X=(t:number)=>94+269*t, Y=(a:number,t:number)=>243-31*a*positionRatio(t)
  return <>
    {arrow(65,243,682,243,muted,2.3,17)}
    {arrow(94,451,94,35,muted,2.3,17)}
    {label(38,34,'x / cm',muted,23,'start')}
    {label(695,282,'t / s',muted,24,'end')}
    {repeat(5,i=><>
      {i>0&&guide(X(i/2),55,X(i/2),435,rule)}
      {label(X(i/2),475,String(i/2),muted,25)}
    </>)}
    {compare&&<>
      {curve(t=>[X(t),Y(3,t)],0,2,teal,4.8)}
      {s>1&&[.5,1.5].map(t=><g key={t}>{dot(X(t),243,8,teal)}</g>)}
    </>}
    {curve(z=>[X(z),Y(A,z)],0,2,blue,5)}
    {s>=2&&!compare&&<>
      {guide(94,Y(A,0),363,Y(A,0),blue)}
      {guide(94,Y(A,1),363,Y(A,1),blue)}
      {arrow(363,243,363,Y(A,0),red,4.3,16)}{sym(392,251-15.5*A,'A',red,31)}
      {label(64,Y(A,0)+9,num(A,2),blue,23,'end')}
      {label(64,Y(A,1)+9,num(-A,2),blue,23,'end')}
    </>}
    {compare&&<>{measure(94,632,73,'T = 2 s')}{label(552,444,'参照振幅 3 cm',teal,24)}</>}
  </>
}
export function periodPlot(t:number,s:number){
  // Display precisely one period between movable events. A and B are
  // guaranteed to have the same coordinate AND the same tangent.
  const X=(x:number)=>69+x*143,Y=(x:number)=>274-129*positionRatio(x)
  const end=s===1?t+1:t+2
  return <>
    {arrow(56,274,685,274,muted,2.5,16)}{arrow(69,441,69,95,muted,2.5,16)}
    {sym(40,120,'x',muted,30)}{label(694,315,'t / s',muted,24,'end')}
    {repeat(5,i=>label(X(i),475,String(i),muted,25))}
    {curve(a=>[X(a),Y(a)],0,4,lightBlue,4)}
    {curve(a=>[X(a),Y(a)],t,end,blue,5.4)}
    {measure(X(t),X(end),78,s===1?'1 s':'一个周期')}
    {[t,end].map(a=><g key={a}>
      {guide(X(a),80,X(a),Y(a),thin)}
      {s>=2&&line(X(a)-23,Y(a)+23*129*PI/143*velocityRatio(a),X(a)+23,Y(a)-23*129*PI/143*velocityRatio(a),teal,5)}
      {dot(X(a),Y(a),10,teal)}
    </g>)}
    {s>=3&&<>
      {dot(X(t+1),Y(t+1),9.5,red)}
      {label(X(t+1),Y(t+1)+(positionRatio(t)<0?42:-25),'半周期后',red,24)}
    </>}
  </>
}
export function initialConditions(phi:number,s:number){
  const a=phi*deg
  const f=(t:number)=>cos(PI*t+a),g=(t:number)=>cos(PI*t-a),X=(t:number)=>101+254*t
  return <>
    {arrow(53,248,667,248,muted,2,15)}{arrow(101,447,101,34,muted,2,15)}
    {sym(62,62,'x',ink,35)}{sym(681,255,'t',ink,32)}
    {guide(355,76,355,422,rule)}{guide(609,76,609,422,rule)}
    {sym(609,475,'T',ink,30)}
    {label(355,475,'T/2',ink,25)}
    {sym(101,475,'0',muted,27)}
    {s>=2&&<>
      {curve(t=>[X(t),248-143*g(t)],0,2,teal,4.2)}
      {line(101,248-143*f(0),154,248-143*f(0)-53*143*PI*sin(a)/254,teal,5)}
    </>}
    {curve(t=>[X(t),248-143*f(t)],0,2,blue,5.4)}
    {line(101,248-143*f(0),154,248-143*f(0)+53*143*PI*sin(a)/254,blue,5)}
    {dot(101,248-143*f(0),10,red)}
    {label(68,258-143*f(0),'x₀',red,26)}
    {label(294,48,'φ = '+num(phi,4)+'°',blue,26)}
    {s>1&&label(510,48,'φ = '+num(-phi,4)+'°',teal,26)}
  </>
}

export function beats(bpm:number,s:number) {
  const T=60/bpm,X=(t:number)=>63+94*t
  const ticks=Math.floor(6/T+.0001)+1
  return <>
    {label(360,57,'计时 6 s',muted,28)}
    {arrow(51,274,673,274,muted,2.4,16)}
    {label(689,344,'t / s',ink,25,'end')}
    {repeat(7,i=><>{line(X(i),274,X(i),284,muted,2)}{label(X(i),313,String(i),ink,24)}</>)}
    {repeat(ticks,i=><>
      {line(X(i*T),274,X(i*T),166,blue,3.2)}
      {dot(X(i*T),166,8,blue)}
    </>)}
    {s>=2&&<>
      {repeat(ticks-1,i=>{
        const xb=X(i*T),xe=X((i+1)*T)
        return <>{line(xb+4,119,xe-4,119,teal,2.4)}{dot(xb,119,4.4,teal)}
          {dot(xe,119,4.4,teal)}{label((xb+xe)/2,100,String(i+1),teal,22)}</>
      })}
      {label(360,397,'相邻两次的间隔为  '+num(T,3)+' s',teal,30)}
    </>}
    {s>2&&label(360,471,'每个圆点代表一次心跳',muted,24)}
  </>
}

export function wings(freq:number,s:number){
  const X=(t:number)=>68+576*t/10
  const count=freq*.01
  return <>
    {label(352,50,'10 ms 内的振翅次数',ink,31)}
    {repeat(Math.ceil(count),i=>{
      const x=X(1000/freq*i),x1=X(Math.min(1000/freq*(i+1),10))
      return rect(x,113,x1-x,237,i%2?mint:ice)
    })}
    {arrow(55,232,682,232,muted,2.2,17)}
    {repeat(6,i=><>{line(X(i*2),359,X(i*2),366,muted,2)}{label(X(i*2),400,String(i*2),ink,25)}</>)}
    {label(688,442,'t / ms',muted,24,'end')}
    {curve(t=>[X(t),232-94*cos(2*PI*freq*t/1000)],0,10,blue,4.4,450)}
    {s>=2&&measure(68,X(1000/freq),97,'T',blue)}
    {label(350,479,num(count,4)+' 个周期',teal,30)}
  </>
}

const timed={min:0,max:2,start:.5,step:.005,x:'时间 t / s',tourSeconds:8,forwardOnly:true,
  stops:[0,.5,1,1.5,2],presets:[[.5,'向左过零'],[1.5,'向右过零']] as [number,string][]}
const phaseDrag=([x,y]:Point,last:number)=>{
  if(Math.hypot(x-350,y-254)<10) return last
  const angle=atan2(254-y,x-350)/deg
  if(angle<0&&last>300&&angle>-2)return 360
  return (angle+360)%360
}
const quarter=(t:number)=>zero(4*t/2-Math.round(4*t/2)) ? ['0','T/4','T/2','3T/4','T'][Math.round(t*2)] : num(t/2,3)+'T'
const a4='理想弹簧振子　A = 4 cm，T = 2 s'
const amplify={
  x:'振幅 A / cm',min:1,max:6,step:.05,start:4,stops:[1,3,4,6],model:'线性弹簧，质量与劲度系数不变，周期为 2 s',
  drag:([,y]:Point)=>Math.abs(y-243)/31,
}
export const harmonic: Record<string,Partial<Model>> = {
  shm:{
    ...timed,max:4,start:.5,atBuild:{1:.5,2:1.5},tourSeconds:14,stops:[0,.5,1,1.5,2,2.5,3,4],
    controlsFrom:2,draw:(t,_,s)=>s===1?snapshots(1):motion(t,s),drag:fromArrow,
    reading:(t,s)=>s===1?'$x='+signed(4*positionRatio(t))+'\\,\\mathrm{cm}$':
      '$x='+signed(4*positionRatio(t))+'\\,\\mathrm{cm},\\quad v='+signed(4*PI*velocityRatio(t))+'\\,\\mathrm{cm/s}$',
  },
  clockBob:{
    min:-36,max:36,step:.1,start:24,stops:[-36,0,36],x:'摆角 / °',model:'竖直虚线标出摆锤的平衡位置',
    drag:([x,y])=>atan2(x-360,y-84)/deg,draw:(v,_,s)=>swingClock(v,s),
  },
  addHarmonic:{
    controlsFrom:2,min:0,max:.65,step:.01,start:.32,stops:[0,.1,.32,.65],x:'振幅比 A₂/A₁',model:'基频分量与三倍频分量的线性叠加',
    presets:[[0,'单频'],[.32,'双频']],draw:(a,_,s)=>synthesis(a,s),reading:(a,s)=>s===1||a===0?'$x_1=A_1\\cos\\omega t$':'$x_2='+num(a,2)+'A_1\\cos(3\\omega t)$',
  },
  watchSpring:{
    ...timed,model:a4,atBuild:{1:.5,2:.25,3:1},presets:[[0,'右端'],[.5,'原点'],[1,'左端']],draw:(t,_,s)=>statePlot(t,s),
    drag:([x],t)=>fromArrow([x,100],t),
    reading:(t,s)=>s<3?'$x='+signed(4*positionRatio(t))+'\\,\\mathrm{cm}$':'$x='+signed(4*positionRatio(t))+'\\,\\mathrm{cm},\\qquad F'+sgn(-positionRatio(t))+'0$',
  },
  forceLaw:{
    x:'位移 x / cm',min:-4,max:4,start:3,step:.02,stops:[-4,-2,0,2,4],presets:[[-3,'压缩'],[0,'平衡'],[3,'伸长']],
    model:'光滑水平面，弹簧处于线性范围。向右为正方向。',
    drag:([x,y])=>y>220?(x-365)/229*4:(x-395)/184*4,draw:(x,_,s)=>restoring(x/4,s),
    reading:(x,s)=>s===1?'$x='+num(x,3)+'\\,\\mathrm{cm}$':'$x'+sgn(x)+'0,\\quad F'+sgn(-x)+'0'+(s>=3?',\\quad a'+sgn(-x)+'0':'')+'$',
  },
  compareStart:{
    min:0,max:180,step:1,start:60,presets:[[60,'相差 120°'],[90,'经过原点'],[180,'左端重合']],stops:[0,45,60,90,135,180],x:'初相的绝对值 / °',model:'同一振子，同一初始位移，选择两种初速度',
    draw:(v,_,s)=>initialConditions(v,s),reading:(v,s)=>s===1?'$x_0/A='+signed(cos(v*deg))+'$':'$x_0/A='+signed(cos(v*deg))+',\\qquad |v_0|/(A\\omega)='+signed(sin(v*deg))+'$',
  },
  springTime:{
    ...timed,atBuild:{1:0,2:1.5,3:1,4:.5},model:'φ = 0，纵轴依次按 A、Aω、Aω² 归一化',x:'时间 t',format:quarter,drag:([x])=>(x-118)/264,
    draw:(t,_,s)=>triples(t,s),pauseAt:[.5,1,1.5],
    reading:(t,s)=>'$x'+sgn(positionRatio(t))+'0'+(s>=2?',\\quad v'+sgn(velocityRatio(t))+'0':'')+(s>=3?',\\quad a'+sgn(-positionRatio(t))+'0':'')+'$',
  },
  springA:{
    ...amplify,draw:(v,_,s)=>amplitudePlot(v,s),reading:(v,s)=>s<2?'$A='+num(v,4)+'\\,\\mathrm{cm}$':'$2A='+num(v*2,4)+'\\,\\mathrm{cm}$',
  },
  springPeriod:{
    ...timed,controlsFrom:2,x:'起始时刻 / s',model:a4+'，标记相隔一个周期的两个时刻',draw:(t,_,s)=>periodPlot(t,s),
    presets:[[0,'从右端'],[.5,'从原点'],[1,'从左端']],drag:([x])=>(x-69)/143,reading:t=>'从 '+no(t)+' s 到 '+no(t+2)+' s',
  },
  isochronous:{
    ...amplify,start:5,draw:(v,_,s)=>amplitudePlot(v,s,true),
    reading:()=>'$T=2\\,\\mathrm s,\\qquad \\nu=0.5\\,\\mathrm{Hz}$',
  },
  pulseTime:{
    controlsFrom:3,min:40,max:160,start:80,step:1,x:'每分钟次数',model:'相邻时刻等间隔，以第一个记号为零时刻，观察六秒内的心跳',stops:[40,60,80,120,160],presets:[[60,'7 个点'],[80,'9 个点'],[120,'13 个点']],
    draw:(bpm,_,s)=>beats(bpm,s),reading:v=>'$\\nu='+num(v/60,3)+'\\,\\mathrm{Hz}$',
  },
  wingRate:{
    controlsFrom:2,atBuild:{1:400,2:400,3:500},min:200,max:600,start:400,step:1,stops:[200,300,400,500,600],presets:[[400,'400 Hz'],[500,'500 Hz']],x:'振翅频率 / Hz',
    model:'以余弦曲线表示振翅的周期性，单次振翅的实际波形可更复杂',
    draw:(v,_,s)=>wings(v,s),reading:v=>'$T='+num(1000/v,3)+'\\,\\mathrm{ms}$',
  },
  phasePlane:{
    min:0,max:360,step:1,start:60,x:'相位 / °',model:'横坐标是位移，纵坐标是负速度除以角频率。半径是振幅。',
    stops:[0,60,90,180,270,360],presets:[[90,'90°'],[270,'270°'],[360,'一周']],drag:phaseDrag,
    draw:(a,_,s)=>anglePlot(a,s),pauseAt:[90,180,270],forwardOnly:true,tourSeconds:11,
    reading:a=>'$x/A='+signed(cos(a*deg))+',\\quad v/(A\\omega)='+signed(-sin(a*deg))+'$',
  },
  springExit:{
    ...timed,max:4,start:0,atBuild:{1:0,2:0,3:0,4:1},stops:[0,.5,1,1.5,2,3,4],tourSeconds:14,presets:[[0,'初态'],[1,'半周期'],[2,'一周期']],
    model:'从平衡位置向左出发，T = 2 s',draw:(t,_,s)=>motion(t,Math.max(2,s),true),
    drag:([u])=>(u-83)/144,reading:(t,s)=>s<2?'$x_0=0,\\qquad v_0<0$':'$x'+sgn(positionRatio(t+.5))+'0,\\quad v'+sgn(velocityRatio(t+.5))+'0$',
  },
}

export function snapshots(s:number){
  return <>
    {repeat(2,i=><g transform={'translate(0 '+(238*i+28)+')'}>
      {label(60,24,i?'1.5 s':'0.5 s',muted,26,'start')}
      {rail(0,(s>=i+2)?(i?1:-1):undefined,false,108,184,false)}
      {dot(395,149,7,red)}
      {sym(395,198,'O',muted,28)}
    </g>)}
  </>
}

export function initialPoint(v:number,s:number,reflectVelocity=false){
  const x=395-3*39,y=243+v*39/2
  const angle=atan2(-v/2,-3)
  const r=39*Math.hypot(3,v/2)
  return <>
    {s>=2&&ring(395,243,r,lightBlue,'#eef4ff',2)}
    {arrow(98,243,650,243,muted,2.4,16)}
    {arrow(395,465,395,20,muted,2.4,16)}
    {label(699,281,'x₀ / cm',ink,25,'end')}
    {label(429,49,'−v₀ / ω  (cm)',teal,25,'start')}
    {sym(413,274,'O',ink,27)}
    {guide(x,243,x,y,blue)}{guide(x,y,395,y,teal)}
    {line(395,243,x,243,blue,5.3)}
    {line(395,243,395,y,teal,5.3)}
    {s>=2&&arrow(395,243,x,y,ink,4.6,18)}
    {s>=3&&arc(395,243,49,0,angle<0?angle+2*PI:angle,red,4)}
    {s>=4 && reflectVelocity && Math.abs(v)>.01 && <>
      {guide(x,y,x,486-y,thin)}{line(395,243,x,486-y,muted,2.4,'8 6')}
      {ring(x,486-y,9,teal,'white',3)}
    </>}
    {s>=4 && !reflectVelocity && <>{guide(x,y,790-x,486-y,thin)}{ring(790-x,486-y,9,thin,'white',3)}</>}
    {dot(x,y,10,red)}
    {label(240,y+8,'(−3, '+num(-v/2,3)+')',red,27,'end')}
    {s>=2&&label(604,483,'A = '+num(r/39,3)+' cm',blue,26,'end')}
  </>
}
harmonic.findAngle={
  x:'初速度 / (cm/s)',min:-10,max:10,step:.1,start:-8,stops:[-10,-8,0,8,10],presets:[[-8,'向左'],[8,'向右']],
  model:'初位移 −3 cm，角频率 2 rad/s。比较同一位置出发的两种方向。',
  drag:([,y])=>2*(y-243)/39,draw:(v,_,s)=>initialPoint(v,s,true),
  reading:(v,s)=>s<3?'$-v_0/\\omega='+num(-v/2,3)+'\\,\\mathrm{cm}$':
  '$\\varphi\\approx'+num((atan2(-v/2,-3)/deg+360)%360,4)+'^\\circ$',
}
harmonic.shmDerivative={
  ...timed,max:4,tourSeconds:14,start:.25,model:a4,
  drag:fromArrow,draw:(t,_,s)=>motion(t,s,false,false),
  reading:(t,s)=>'$x='+signed(4*positionRatio(t))+'\\,\\mathrm{cm}'+(s>=2?',\\quad v='+signed(4*PI*velocityRatio(t))+'\\,\\mathrm{cm/s}':'')+'$',
}
harmonic.springForce={
  ...timed,model:a4,atBuild:{1:.25,2:.5,3:.75},presets:[[0,'右端'],[.5,'过原点'],[.75,'向左减速']],start:0,drag:([x],t)=>fromArrow([x,100],t),pauseAt:[.5,1,1.5],
  draw:(t)=>statePlot(t,3),reading:t=>'$x'+sgn(positionRatio(t))+'0,\\qquad F'+sgn(-positionRatio(t))+'0,\\qquad v'+sgn(velocityRatio(t))+'0$',
}
harmonic.shm!.x='时间 t / s'
harmonic.shm!.model=a4
harmonic.shm!.fn=(t:number)=>4*positionRatio(t)
harmonic.shm!.y='位移 x / cm'
harmonic.shm!.pauseAt=[.5,1.5,2.5]
