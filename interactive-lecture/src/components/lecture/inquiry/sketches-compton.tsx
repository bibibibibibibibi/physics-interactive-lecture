import {
  PI, abs, arc, arrow, blue, charge, cos, curve, dot, guide, ice, ink, label, line,
  measure, mint, muted, num, path, rect, red, repeat, ring, rule, sin, teal, trace,
} from '../teaching/figures/kit'
import { along, degree } from './graphs'
import { hc, lambdaC, shift } from './special-models'
import type { Sketches } from './sketch'

// Lengths in pm, energies in keV, momenta displayed as pc in keV. Compute
// the energy transfer directly to retain precision in near-forward events.
const rest=hc/lambdaC
const energy=(x:number,p=4)=>num(x,p)+' keV'
const length=(x:number,p=4)=>num(x,p)+' pm'
const angles=[0,60,90,120,180]
const angleInput:[string,string]=['散射角 θ','°']
const angleRange:[number,number,number]=[0,180,1]
const scattering={input:angleInput,range:angleRange,start:90,marks:angles}
const atomRatio=10000
const eV=(q:number,mass=1)=>1000*q*q/(2*mass*rest)
export function photonEvent(t:number,wave=50){
  const rad=t*degree
  const delta=shift(t),out=wave+delta
  const e=hc/wave,f=hc/out,k=e*delta/out
  const px=e-f*cos(rad),py=-f*sin(rad)
  return {rad,delta,out,e,f,k,px,py,pe2:px*px+py*py}
}
export function inferredAngle(remaining:number){
  const c=1-rest*(1/remaining-.01)
  return {c,theta:abs(c)>1?null:Math.acos(c)/degree}
}

// A common primary scale for the electron rest energy, photon energy and
// transferred kinetic energy. The illustrative initial energy is 200 keV.
const e0=200
const example=(t:number)=>photonEvent(t,hc/e0)
const full=e0+rest
const barEnd=(e:number)=>68+584*e/full
function energyAccount(t:number,s:number){
  const {f,k,pe2}=example(t)
  const colour=s>0?teal:rule
  const split=barEnd(rest)
  return <>
    {label(36,39,'系统能量 / keV',ink,26,'start')}
    {label(683,39,'入射能量 200 keV',blue,24,'end')}
    {label(68,101,'碰前',ink,24,'start')}
    {label(650,101,'光子',blue,24,'end')}
    {rect(barEnd(0),119,split-barEnd(0),65,ice)}
    {rect(split,119,barEnd(full)-split,65,blue)}
    {label((barEnd(0)+split)/2,160,'电子静能 ≈ 511 keV',ink,25)}
    {label((barEnd(full)+split)/2,160,'200 keV','white',24,'middle',false)}
    {guide(split,187,split,354,muted)}
    {label(68,254,'碰后',ink,24,'start')}
    {s>=1&&label(650,254,'光子',teal,24,'end')}
    {rect(barEnd(0),272,split-barEnd(0),65,ice)}
    {rect(split,272,barEnd(rest+k)-split,65,red)}
    {rect(barEnd(rest+k),272,barEnd(full)-barEnd(rest+k),65,colour)}
    {label((barEnd(0)+split)/2,313,'电子静能 ≈ 511 keV',ink,25)}
    {s>=1&&label((barEnd(rest+k)+barEnd(full))/2,313,num(f,4),'white',24,'middle',false)}
    {s>=2&&<>
      {measure(barEnd(0),barEnd(rest+k),370,'电子总能量',ink,true)}
      {label(360,471,s===2?'红段　电子动能 '+energy(k):'反冲动量 pₑ 乘 c 约为 '+energy(Math.sqrt(pe2)),red,25)}
    </>}
    {s<2&&label(359,429,t===0?'正向散射，电子没有获得反冲动能':s===0?'碰后多出的红段由谁提供？':'红段表示光子交给电子的能量',red,25)}
  </>
}
function elimination(t:number,s:number){
  const {f,k,rad}=example(t)
  const common=k*k,byEnergy=2*rest*k,byMomentum=2*e0*f*(1-cos(rad))
  const unit=s>=3?2:1
  const scale=555/1e5*unit
  const initial=s>=3?0:common
  return <>
    {label(36,40,'入射能量 200 keV',ink,25,'start')}
    {label(680,40,'单位  (keV/c)²',muted,23,'end')}
    {repeat(2,i=>{
      const y=127+168*i,c=i?teal:blue
      const a=i?byMomentum:byEnergy
      const on=s>=2||(!i&&s>=1)
      return <>
        {label(80,y-20,i?'从矢量动量守恒出发':'从能量守恒出发',c,25,'start')}
        {rect(80,y,555,53,'#f2f6fc')}
        {rect(80,y,scale*initial,53,red)}
        {rect(80+scale*initial,y,scale*a/unit,53,c)}
        {line(80,y-4,80,y+56,ink,2.5)}
        {on&&label(80,y+92,i?(s>=3?'pp′(1 − cos θ)':'2pp′(1 − cos θ)'):
          (s>=3?'mₑc(p − p′)':'2mₑc(p − p′)'),c,24,'start')}
        {on&&label(642,y+92,num(a/unit,5),c,24,'end')}
      </>
    })}
    {label(360,468,s>=3?'同除以 2，比较两条色带':s===0?'两条途径都在求 pₑ²':'共同的红段  (p − p′)² ≈ '+num(common,4),s>=3?teal:s===0?ink:red,25)}
  </>
}

// Axis values are relative to the incident line. The peak heights and
// Gaussian widths below are illustrative choices, not a material data set.
function spectrum(weight:number,s:number){
  const X=(w:number)=>82+136*(w+.65)
  const Y=(p:number)=>386-339*p
  const lineA=(w:number)=>(1-weight)*Math.exp(-.5*(w/.13)**2)
  const lineB=(w:number)=>weight*Math.exp(-.5*((w-lambdaC)/.225)**2)
  return <>
    {label(37,43,'相对谱强度',ink,26,'start')}
    {label(682,43,'示意谱　θ = 90°',muted,24,'end')}
    {arrow(82,386,82,83,ink,2.6,16)}
    {arrow(81,386,678,386,ink,2.6,16)}
    {[0,.4,.8].map(t=><g key={t}>
      {line(82,Y(t),640,Y(t),rule,1.5,'6 7')}
      {label(66,Y(t)+8,t,muted,22,'end')}
    </g>)}
    {repeat(4,i=><>
      {line(X(i),386,X(i),394,ink,2)}
      {label(X(i),423,i,muted,23)}
    </>)}
    {s>=1&&<>
      {guide(X(0),109,X(0),386,blue)}
      {guide(X(lambdaC),109,X(lambdaC),386,teal)}
      {measure(X(0),X(lambdaC),102,'2.426 pm',ink)}
    </>}
    {curve(w=>[X(w),Y(lineA(w))],-.65,1,blue,4.5)}
    {curve(w=>[X(w),Y(lineB(w))],1,3.5,teal,4.5)}
    {dot(X(0),Y(1-weight),7,blue)}{dot(X(lambdaC),Y(weight),7,teal)}
    {label(365,474,'相对入射波长的增量 / pm',ink,24)}
  </>
}
function polarReading(phi:number,s:number) {
  const angle=phi*degree
  const X=177+91*cos(angle),Y=239-91*sin(angle)
  const t=inferredAngle(90).theta!
  // A model angular response for ψ=0. Its modulation is a chosen parameter.
  const A=(v:number)=>1-.4*cos(2*v*degree)
  const xp=(v:number)=>391+.79*v,yp=(n:number)=>357-152*n
  return <>
    {label(176,40,'探测平面示意',ink,25)}
    {repeat(7,i=>repeat(7,j=>rect(43+39*i,105+39*j,34,34,ice,'white',4,1)))}
    {guide(44,239,317,239)}
    {guide(177,104,177,375)}
    {arc(177,239,45,0,angle,muted,2.7)}
    {arrow(177,239,X,Y,blue,4.7,15)}
    {dot(177,239,8,red)}
    {dot(X,Y,9,blue)}
    {label(177,423,'两击中连线　φ = '+phi+'°',ink,23)}
    {s<3?<>
      {label(523,40,'一次理想事件',ink,25)}
      {label(523,153,'入射 100 keV',blue,26)}
      {label(523,218,'散射后 90 keV',teal,26)}
      {s>=1&&label(523,283,'反冲动能 10 keV',red,25)}
      {s>=2&&label(523,351,'极角 θ ≈ '+num(t,3)+'°',ink,26)}
      {label(523,423,'已知入射能量与次序',muted,23)}
    </>:<>
      {label(532,40,'许多事例的相对计数',ink,24)}
      {label(534,92,'理论示例，平均为 1',muted,23)}
      {arrow(391,357,391,125,ink,2.5,14)}{arrow(391,357,699,357,ink,2.5,14)}
      {[0,1].map(v=><g key={v}>
        {line(391,yp(v),680,yp(v),rule,1.5,'6 7')}
        {label(373,yp(v)+7,v,muted,23,'end')}
      </g>)}
      {[0,180,360].map(v=><g key={v}>
        {line(xp(v),357,xp(v),365,ink,2)}
        {label(xp(v),390,v+'°',muted,23)}
      </g>)}
      {curve(v=>[xp(v),yp(A(v))],0,360,teal,4.3,300)}
      {guide(xp(phi),yp(A(phi)),xp(phi),357)}
      {dot(xp(phi),yp(A(phi)),7,blue)}
      {label(536,444,'方位角 φ',ink,24)}
    </>}
  </>
}

export const comptonSketches:Sketches={
  'sp8/6':{
    input:['转移动量 q 乘 c','keV'],range:[5,25,.5],start:15,marks:[5,15,25],
    draw(q,s){
      const tip=78+q*9
      return <>
        {label(360,40,'相同动量 q　低速反冲估算',ink,26)}
        {repeat(2,i=>{
          const y=151+i*174
          return <>
            {arrow(75,y,tip,y,blue,5,17)}
            {label(76,y-30,'qc = '+energy(q),blue,24,'start')}
            {i?ring(373,y,45,ink,ice):charge(373,y,-1,17)}
            {label(470,y-18,i?'整体  10⁴ mₑ':'电子  mₑ',ink,25,'start')}
            {s>i&&label(470,y+28,i?'K ≈ '+num(eV(q,atomRatio)*1000)+' meV':
              'K ≈ '+num(eV(q))+' eV',i?teal:red,24,'start')}
          </>
        })}
        {label(360,464,'整体质量取示例值，图中大小不代表质量',muted,23)}
      </>
    },
    read:(q,s)=>s<2?'先比较质量，再从动量判断能量的数量级':s===2?'同一 q 下，整体反冲动能为电子的万分之一':
      '整体仍有约 '+num(eV(q,atomRatio)*1000)+' meV 的反冲能量',
  },
  'sp8/7':{
    input:['入射波长 λ','pm'],range:[35,90,1],start:50,marks:[35,50,75,90],
    draw(wave,s){
      const {e,f,px,py,rad}=photonEvent(60,wave)
      const scale=6.4
      return <>
        {label(34,41,'一次碰撞',ink,26,'start')}
        {label(685,41,s<2?'碰前':'出射方向取 θ = 60°',muted,24,'end')}
        {guide(43,246,665,246)}
        {arrow(328-scale*e,246,328,246,blue,5.7,19)}
        {label(199,212,'入射动量 p',blue,25)}
        {charge(349,246,-1,17)}
        {s<2?label(350,315,'电子初态需要哪些条件？',ink,25):<>
          {arrow(349,246,349+scale*f*cos(rad),246-scale*f*sin(rad),teal,5.4,19)}
          {arrow(349,246,349+scale*px,246-scale*py,red,5.4,19)}
          {label(570,157,'出射动量 p′',teal,25)}
          {label(570,337,'反冲动量 pₑ',red,25)}
        </>}
        {label(360,473,s<1?'选定光子与电子组成的系统':'光子入射能量  pc ≈ '+energy(e),s<1?muted:blue,25)}
      </>
    },
    read:(w,s)=>s<2?'改变入射波长，看同一标尺上的动量箭头':
      '光子散射后 p′c ≈ '+energy(photonEvent(60,w).f),
  },
  'sp8/9':{
    ...scattering,at:{2:120,3:150},draw:energyAccount,
    read:(t,s)=>s<1?'改变散射角，总能量条的长度会变吗？':s===1?'两条总能量均约为 711 keV':
      '电子总能量约为 '+energy(rest+example(t).k)+'，已含静能',
  },
  'sp8/10':{
    ...scattering,start:120,draw:elimination,
    read:(t,s)=>s>=3?'约去共同项，两条途径都给出 '+num(rest*example(t).k,5)+' (keV/c)²':
      '反冲动量平方约为 '+num(example(t).pe2,5)+' (keV/c)²',
  },
  'sp8/11':{
    ...scattering,at:{2:120,3:180},
    draw(t,s){
      const {e,f,out,delta}=photonEvent(t)
      // Separate calibrated rulers. Neither starts at zero. They illustrate
      // the displacement of a reading, not the ratio of two arrow lengths.
      const Xp=(p:number)=>124+(p-22)*161
      const Xl=(l:number)=>124+(l-50)*99
      return <>
        {label(32,38,'入射波长 50 pm',blue,26,'start')}
        {label(680,38,'出射读数',teal,25,'end')}
        {label(124,109,'动量乘 c / keV',ink,24,'start')}
        {arrow(124,161,662,161,ink,2.6,15)}
        {repeat(4,i=><>
          {line(Xp(i+22),161,Xp(i+22),171,ink,2)}
          {label(Xp(i+22),201,i+22,muted,23)}
        </>)}
        {arrow(Xp(e),148,Xp(f),148,teal,3.6,13)}
        {dot(Xp(e),161,11,blue)}
        {dot(Xp(f),161,7,teal)}
        {s>=1&&<>
          {label(124,269,s===1?'动量的倒数乘 h / pm':'波长 / pm',ink,24,'start')}
          {arrow(124,326,662,326,ink,2.6,15)}
          {repeat(6,i=><>
            {line(Xl(50+i),326,Xl(50+i),336,ink,2)}
            {label(Xl(50+i),368,i+50,muted,23)}
          </>)}
          {arrow(Xl(50),311,Xl(out),311,teal,3.6,13)}
          {dot(Xl(50),326,11,blue)}
          {dot(Xl(out),326,7,teal)}
          {s===3&&label(360,458,'Δλ = λ′ − λ ≈ '+length(delta,5),teal,26)}
        </>}
        {s<3&&label(360,458,'pc ≈ '+energy(e)+'　p′c ≈ '+energy(f),ink,25)}
      </>
    },
    read:(t,s)=>t===0?'正向散射，入射和出射的读数重合':
      s===0?'蓝点为入射读数，绿点为出射读数':s===1?'p′ 小于 p，先写哪个倒数才能得到正差？':
      s===2?'出射波长 λ′ ≈ '+length(photonEvent(t).out,5):'1 − cos θ ≈ '+num(1-cos(t*degree)),
  },
  'sp8/15':{
    input:['位移分量峰高',''],range:[.2,.8,.01],start:.35,at:{2:.7},marks:[.2,.35,.5,.7,.8],
    draw:spectrum,
    read:(w,s)=>s<2?'在同一散射角下比较两个分量的中心位置':
      '原波长附近峰高 '+num(1-w)+'，位移分量峰高 '+num(w),
  },
  'sp8/16':{
    ...scattering,range:[30,180,1],start:180,marks:[30,60,90,120,180],
    draw(t,s){
      const X=(q:number)=>74+95*(7+Math.log10(q))
      const d=shift(t)
      const power=['⁻⁷','⁻⁶','⁻⁵','⁻⁴','⁻³','⁻²','⁻¹']
      return <>
        {label(40,43,'相对波长位移　Δλ / λ',ink,26,'start')}
        {label(681,43,'对数刻度',muted,24,'end')}
        {s>=3&&<>
          {rect(X(.001),86,X(.1)-X(.001),289,mint)}
          {guide(X(.001),87,X(.001),376,red)}
        </>}
        {repeat(7,i=><>
          {line(74+95*i,102,74+95*i,383,rule,1.5,'5 6')}
          {label(74+95*i,421,'10'+power[i],muted,23)}
        </>)}
        {arrow(74,376,685,376,ink,2.7,16)}
        {[70.9,500000].map((w,i)=>{
          const y=175+i*141,c=i?teal:blue
          const x=X(d/w)
          return <g key={w}>
            {label(94,y-37,i?'可见光  500 nm':'X 射线  70.9 pm',c,25,'start')}
            {line(74,y,644,y,rule,2)}
            {line(74,y,x,y,c,5)}
            {dot(x,y,9,c)}
          </g>
        })}
        {label(360,477,s>=3?'浅绿色　达到给定阈值的范围':'先统一单位，500 nm = 500 000 pm',s>=3?teal:ink,24)}
      </>
    },
    read:(t,s)=>s>=3?'理想模型的比较还要结合束缚能条件':'同一 θ 下，两种光的位移均约为 '+length(shift(t),4),
  },
  'sp8/17':{
    ...scattering,start:120,marks:[0,90,120,180],
    drag:along(0,180,93,648),
    draw(t,s){
      const X=(x:number)=>93+x*555/180
      const delta=s<2
      const Y=(v:number)=>389-289*v/(delta?5:2.5)
      const value=(x:number,w=50)=>delta?shift(x):photonEvent(x,w).k
      const close=s>=4&&Math.abs(Y(value(t))-Y(value(t,100)))<19
      return <>
        {label(39,43,delta?'Δλ / pm':'电子动能 / keV',ink,25,'start')}
        {label(676,43,'━  入射 50 pm',blue,24,'end')}
        {s>=4&&label(412,43,'┄ 100 pm',teal,23)}
        {[0,.4,.8,1].map(f=>{
          const v=f*(delta?5:2.5)
          return <g key={f}>
            {label(74,Y(v)+7,v,muted,23,'end')}
            {line(93,Y(v),656,Y(v),rule,1.5,'6 6')}
          </g>
        })}
        {arrow(93,389,93,70,ink,2.7,15)}
        {arrow(93,389,682,389,ink,2.7,15)}
        {repeat(7,i=><>
          {line(X(i*30),389,X(i*30),397,ink,2)}
          {label(X(i*30),426,i*30,muted,23)}
        </>)}
        {guide(X(t),97,X(t),389,muted)}
        {curve(x=>[X(x),Y(value(x))],0,180,blue,4.7,360)}
        {close?ring(X(t),Y(value(t)),11.5,blue,'none',3.6):dot(X(t),Y(value(t)),8.5,blue)}
        {s>=4&&<>
          {path(trace(x=>[X(x),Y(value(x,100))],0,180,360),teal,4.5,'none','10 6')}
          {dot(X(t),Y(value(t,100)),close?5.5:8,teal)}
          {close&&label(350,147,t===0?'正向散射，两者都为零':'两点很近，比较下方读数',ink,23)}
        </>}
        {label(360,477,'散射角 θ / °',ink,25)}
      </>
    },
    read(t,s){
      const {k,out,delta}=photonEvent(t)
      if(s===0)return '给定角度时，先从曲线上读出波长位移'
      if(s===1)return 'Δλ ≈ '+length(delta,4)+'，λ′ ≈ '+length(out,5)
      if(s===2)return '入射波长 50 pm，电子动能约为 '+energy(k,3)
      if(s===3)return '蓝线只画出原条件。先预测波长加倍的结果'
      const slow=photonEvent(t,100).k
      const compare=(v:number)=>slow>0&&slow<.01?num(v*1000,3)+' eV':energy(v,3)
      return '50 pm 时 '+compare(k)+'，100 pm 时 '+compare(slow)
    },
  },
  'sp8/18':{
    input:['出射能量 E′','keV'],range:[65,105,.25],start:90,marks:[90,80,72,70,100,105],
    draw(f,s){
      const {c,theta}=inferredAngle(f)
      const a=(theta??0)*degree
      return <>
        {label(35,43,'入射能量 100 keV',blue,25,'start')}
        {label(685,43,'拟检验的 E′ = '+energy(f),teal,24,'end')}
        {guide(42,301,677,301)}
        {arrow(89,301,340,301,blue,5.7,19)}
        {s<2 ? <>
          {arc(340,301,171,0,PI,rule,2.8)}
          {label(340,236,'θ = ?',ink,29)}
        </> : theta===null ? <>
          {label(360,156,'此组读数不能给出实角',red,27)}
          {label(360,215,'检查能量收集与事件次序',muted,24)}
        </> : <>
          {arc(340,301,72,0,a,ink,3.2)}
          {arrow(340,301,340+2.51*f*cos(a),301-2.51*f*sin(a),teal,5.2,19)}
          {label(360,379,'θ ≈ '+num(theta,3)+'°',ink,27)}
        </>}
        {dot(340,301,7.5,ink)}
        {label(360,464,s<1?'电子初态静止':s===1?'先算 cos θ，留意两个倒数的顺序':'cos θ ≈ '+num(c,4)+(s>=2&&theta===null?'，超出 [−1, 1]':''),s>=2&&theta===null?red:ink,25)}
      </>
    },
    read:(f,s)=>s===0?'尝试改变 E′，哪些读数组合可能成立？':s===1?'检查余弦是否落在 −1 和 1 之间':
      inferredAngle(f).theta===null?'这组读数不符合静止自由电子的单次散射':
      s===2?'光子损失的能量为 '+energy(100-f):'代入前，仍须核实 E′ 对应哪一次散射',
  },
  'sp8/21':{
    input:['方位角 φ','°'],range:[0,360,1],start:36,marks:[0,45,90,180,270,360],at:{3:90},
    drag:(x,y,previous,s)=>{
      if(s>=3&&x>=350)return (x-391)/.79
      if(Math.hypot(x-177,239-y)<5)return previous
      const a=Math.atan2(239-y,x-177)/degree
      if(abs(a)<1e-9)return previous>180?360:0
      return a<0?a+360:a
    },
    draw:polarReading,
    read:(v,s)=>s<3?'只转动击中连线，保持能量与极角不变':
      '示例分布  1 − 0.4 cos(2φ) ≈ '+num(1-.4*cos(2*v*degree),3),
  },
}
