import type { Sketches } from './sketch'
import {
  arrow, blue, clamp, curve, dot, guide, ice, ink, label, line, mint, muted,
  num, path, rect, red, repeat, ring, rule, teal,
} from '../teaching/figures/kit'
import { along } from './graphs'
import { axes, scatter, signed } from './sketches-1-common'

// Common state for the gas-law sketches: p₀ = 100 kPa, T₀ = 300 K,
// V₀ = 3 L, i.e. νR = 1 J/K. 1 kPa·L is exactly 1 J.
const p0=100, T0=300, V0=3
const R=8.314

function piston(x:number,w:number,bottom:number,height:number,count:number,c:string,locked=false) {
  const top=bottom-height, left=x-w/2
  return <>
    {rect(left,top,w,height,c===blue?ice:mint)}
    {repeat(count,j=>dot(left+11+(w-22)*scatter(j,2),top+9+(height-18)*scatter(j,3),5,c))}
    {path(`M${left} ${top-36} V${bottom} h${w} V${top-36}`,ink,4)}
    {rect(left+2,top-16,w-4,16,c,ink,2)}
    {line(x,top-16,x,top-48,muted,8)}
    {line(x-24,top-48,x+24,top-48,ink,5)}
    {locked&&repeat(2,i=>rect(left-9+i*w,top-25,18,10,red,ink,1,1))}
  </>
}

function fractionBar(x:number,y:number,w:number,f:number) {
  const a=f*w
  return <>
    {rect(x,y,a,34,blue)}
    {rect(x+a,y,w-a,34,teal)}
    {repeat(21,i=>line(x+i*w/20,y+34,x+i*w/20,y+(i%5===0?48:40),ink,1.8))}
    {line(x+a,y-9,x+a,y+36,ink,3)}
  </>
}

const processes = ['等温压缩','等温压缩','定压加热','定容加热','定容加热']
const experimental = (f:number,s:number) => {
  const t=s<2?T0:T0+30*f
  const v=s<2?V0*(1-f/2):s===2?V0*t/T0:V0
  return { t,v,p:t/v }
}
const phaseVolume=(x:number)=>1+7*x/100
const response=(x:number,s:number)=>s===2?1/(1+x/100):1+x/100

export const gasLaws: Sketches = {
  'td-c01-s03/2':{
    input:['调节进度','%'],range:[0,100,1],start:0,at:{1:100,2:100,3:100,4:100},marks:[0,50,100],
    draw(x,s){
      const {t,v,p}=experimental(x/100,s)
      return <>
        {label(360,45,processes[s]+(s<2?'，目标体积为原来的一半':'，目标温升 30 K'),ink,26)}
        {repeat(2,i=>{
          const u=188+344*i, h=(i?v:V0)*54, c=i?teal:blue
          return <>
            {piston(u,170,344,h,22,c,s>=3)}
            {label(u,99,i?'调节后':'同一初态',c,25)}
            {label(u,391,num(i?t:T0)+' K　'+num(i?v:V0)+' L',c,26)}
            {label(u,443,i&&s===0&&x>0?'压强 ？':num(i?p:p0)+' kPa',ink)}
          </>
        })}
        {guide(273,182,447,182,muted)}
        {label(360,484,'一定量理想气体，均取平衡读数',muted,23)}
      </>
    },
    read:(x,s)=>s<1?'缓慢压缩，先预测绝对压强变化':s===1?'压强乘体积保持 300 J':
      (s===2?'定压体积增加 ':'定容压强增加 ')+num(x/10)+'%',
  },
  'td-c01-s03/4':{
    input:['样品总量','mol'],range:[1,4,1],start:2,marks:[1,2,4],
    drag:along(0,4,92,628),
    draw(n,s){
      const w=134*n
      return <>
        {label(360,49,'同温同压，取 300 K、100 kPa',ink)}
        {repeat(n,i=><>
          {rect(92+134*i,107,134,87,ice,blue,4)}
          {repeat(8,j=>dot(101+134*i+113*scatter(j,2),110+77*scatter(j,3),5,blue))}
          {label(159+134*i,91,'1 mol',blue,25)}
        </>)}
        {s>=2?<>
          {arrow(92+w/2,211,92+w/2,260,muted,3,14)}
          {rect(92,276,w,87,mint,teal,4)}
          {repeat(n-1,i=>guide(226+134*i,277,226+134*i,363,teal))}
          {label(92+w/2,328,num(n*R*T0/p0)+' L',teal,25)}
          {label(360,422,(n===1?'单份　':'合并后　')+n+' mol',teal,25)}
          {s>=3&&label(360,474,'每摩尔体积约 24.94 L',ink,25)}
        </>:<>
          {line(92,281,92+w,281,muted)}
          {repeat(2,i=>line(92+i*w,269,92+i*w,293,muted))}
          {label(360,365,n===1?'先看一份气体':'合起来需要多大体积？',ink,26)}
        </>}
      </>
    },
    read:(n,s)=>s<2?'增加气体量，原来的常数还能沿用吗？':s<3?'比较合并前后各份体积之和':
      '压强乘体积再除以温度约 '+num(n*R,5)+' J/K',
  },
  'td-c01-s03/6':{
    input:['气相摩尔分数','%'],range:[0,100,1],start:25,at:{0:50,1:50,2:25,3:75,4:50},marks:[0,25,75,100],
    drag:along(0,100,110,610),
    draw(x,s){
      const f=x/100, w=62.5
      return <>
        {label(360,45,'同一纯物质，固定温度和饱和压强',ink,26)}
        {label(360,100,'共 1 mol，假设气、液摩尔体积之比为 8∶1',muted,23)}
        {fractionBar(110,153,500,f)}
        {label(110,241,'气相 '+num(f)+' mol',blue,24,'start')}
        {label(610,241,'液相 '+num(1-f)+' mol',teal,24,'end')}
        {s>=2?<>
          {rect(110,304,8*w*f,60,ice,blue,0,2)}
          {rect(110+8*w*f,304,w*(1-f),60,mint,teal,0,2)}
          {line(110,367,610,367,ink,2)}
          {repeat(9,i=><>
            {line(110+w*i,367,110+w*i,375,ink,2)}
            {label(110+w*i,405,i,muted,23)}
          </>)}
          {label(360,467,'平均摩尔体积 / 液相摩尔体积',ink,25)}
        </>:<>
          {line(110,336,610,336,rule,3,'8 7')}
          {label(360,344,'平均摩尔体积 ？',ink,26)}
          {label(360,452,s===0?'先给出单相理想气体的判断':'理想气体体积唯一，两相共存时呢？',muted,25)}
        </>}
      </>
    },
    read:(x,s)=>s<2?'改变气相比例，检查两相共存的情形':
      '平均摩尔体积为液相的 '+num(phaseVolume(x))+' 倍',
  },
  'td-c01-s03/7':{
    input:['相对改变量','%'],range:[-6,6,.25],start:4,marks:[0,4,-4],
    draw(x,s){
      const ratio=response(x,s), pressure=s===2, fixed=s>=3
      return <>
        {label(360,48,pressure?'等温改变压强':fixed?'定容改变温度':'定压改变温度',ink,28)}
        {label(360,98,'同种理想气体，初温 300 K，初压 100 kPa',muted,24)}
        {repeat(2,i=>{
          const u=191+338*i, initial=108*(i+1), w=initial*(fixed?1:ratio)
          const c=i?teal:blue
          return <>
            {label(u,164,'初始体积 '+2*(i+1)+' L',c,25)}
            {rect(u-119,226,w,105,i?mint:ice)}
            {path(`M${u+126} 226 H${u-119} V331 H${u+126}`,ink,4)}
            {guide(u-119+initial,196,u-119+initial,353,muted)}
            {rect(u-119+w,227,10,103,c,ink,2)}
            {fixed&&repeat(2,j=>arrow(u-119+w-78*ratio,260+40*j,u-119+w,260+40*j,c,4.5,14))}
            {fixed&&repeat(2,j=>rect(u-119+w+10,212+109*j,13,24,red))}
            {s>=1&&label(u,396,fixed?'压强 '+num(100*ratio,5)+' kPa':'体积 '+num(2*(i+1)*ratio,5)+' L',c,26)}
          </>
        })}
        {label(360,465,(pressure?'压强改为 '+num(100+x)+' kPa':'温度改为 '+num(300+3*x,5)+' K')+'，虚线为初始位置',muted,24)}
      </>
    },
    read:(x,s)=>s<1?'比较两筒体积改变量和相对变化量':s===2?'体积相对变化 '+signed(100*(response(x,s)-1),3)+'%':
      (s>=3?'压强':'体积')+'相对变化都是 '+signed(x)+'%',
  },
  'td-c01-s03/11':{
    input:['温度','K'],range:[270,330,1],start:324,marks:[300,324,276],
    drag:along(270,330,108,648),
    draw(t,s){
      const {pt,base}=axes('T / K',[270,285,300,315,330],'压强 / kPa',[90,95,100,105,110],'理想气体，等容线 3 L',357)
      const p=t/3
      return <>
        {base}
        {line(...pt(270,90),...pt(330,110),blue,4.5)}
        {s>=1&&<>
          {arrow(...pt(T0,p0),...pt(t,p0),teal,4,15)}
          {arrow(...pt(t,p0),...pt(t,p),red,4,15)}
          {label(100,448,'定压变温',teal,24,'start')}
          {label(271,448,'等温调压',red,24,'start')}
        </>}
        {dot(...pt(300,100),8,ink)}
        {dot(...pt(t,p),9,blue)}
        {s>=2&&label(360,489,'两个体积改变量等大、反向',ink,23)}
      </>
    },
    read:(t,s)=>s<1?'沿蓝线移动，先判断压强变化方向':s<2?
      '压强变化 '+signed((t-T0)/3,3)+' kPa，体积不变':
      '分两步，体积依次变 '+signed((t-T0)/100)+'、'+signed((T0-t)/100)+' L',
  },
  'td-c01-s03/12':{
    // Read a derivative *at* the selected state. Slopes are taken in physical
    // coordinates; a tangent of a hyperbola must not be drawn as a secant.
    input:['横坐标比初值',''],range:[.8,1.2,.01],start:1,marks:[1,.8,1.2],
    drag:along(.8,1.2,108,648),
    draw(x,s){
      const iso=s===2, rigid=s>=3, u=iso?100:300, v=rigid?100:3
      const {pt,base}=axes(iso?'p / kPa':'T / K',iso?[80,90,100,110,120]:[240,270,300,330,360],
        rigid?'压强 / kPa':'体积 / L',rigid?[70,85,100,115,130]:[2.1,2.55,3,3.45,3.9],
        iso?'等温 300 K':rigid?'定容 3 L':'定压 100 kPa')
      const f=(z:number)=>iso?v/z:v*z
      const slope=iso?-v/(x*x):v
      const left=clamp(x-.09,.8,1.2), right=clamp(x+.09,.8,1.2)
      const tangent=(z:number)=>pt(u*z,f(x)+slope*(z-x))
      return <>
        {base}
        {curve(z=>pt(u*z,f(z)),.8,1.2,blue,4.5)}
        {s>=1&&line(...tangent(left),...tangent(right),red,4.5,'10 5')}
        {guide(...pt(u*x,f(x)),...pt(u*x,v*.7))}
        {dot(...pt(u*x,f(x)),9,s?red:blue)}
        {label(87,472,s?'红色虚线为局部切线':'只改变横坐标',s?red:muted,23,'start')}
      </>
    },
    read:(x,s)=>s<1?'横轴上的量变了，固定的是哪一项？':
      s===2?'局部斜率 '+signed(-.03/(x*x),4)+' L/kPa':s>=3?'局部斜率约 +0.333 kPa/K':'局部斜率 +0.010 L/K',
  },
  'td-c01-s03/15':{
    input:['温升','K'],range:[0,4,.1],start:2,marks:[0,2,4],
    draw(t,s){
      const h=s>=1?28*t:0
      return <>
        {label(360,45,'两份液体各 1 L，无气泡，同升温 '+num(t)+' K',ink,25)}
        {repeat(2,i=>{
          const x=i?422:90,y=i?225:225-h,c=i?teal:blue
          return <>
            {rect(x,y,195,358-y,ice)}
            {!i&&rect(x,y,195,h,mint)}
            {path(`M${x} ${i?225:89} V358 h195 V${i?225:89}`,ink,4)}
            {rect(x+1,y-14,193,14,c,ink,2)}
            {guide(x-25,225,x+220,225,muted)}
            {i===1&&<>
              {repeat(7,j=>line(x+13+27*j,210,x+26+27*j,190,muted,2.6))}
              {s>=2&&t>0&&repeat(3,j=>arrow(x+43+56*j,290,x+43+56*j,290-15*t,teal,5,12))}
            </>}
            {label(x+98,398,i?'刚性容器':'定压活塞',c,26)}
          </>
        })}
        {label(188,448,s>=1?'体积增加 '+num(.2*t)+' mL':'膨胀量 ？',blue,25)}
        {label(521,448,s>=3?'增压 '+num(.5*t)+' MPa':'压强增量 ？',teal,25)}
        {label(360,487,'虚线为原液面，左侧位移放大示意',muted,23)}
      </>
    },
    read:(t,s)=>s<1?'一边保持定压，一边保持定容':s<2?'定压体积增幅约 '+num(.02*t)+'%':
      s===2?'右侧需用压缩抵消膨胀':'小温升近似，刚性容器内升压 '+num(.5*t)+' MPa',
  },
  'td-c01-s03/16':{
    input:['组分一原占比','%'],range:[0,100,5],start:25,marks:[25,50,75],
    drag:along(0,100,92,628),
    draw(x,s){
      const n=x/5, only=s===1
      return <>
        {label(360,45,'理想混合气体，温度和容积固定',ink,25)}
        {label(360,95,only?'想象只保留组分一':'混合气体总压 100 kPa',muted,24)}
        {rect(92,125,536,175,'#f6f9fe',ink,7)}
        {repeat(20,i=>{
          const a=109+502*scatter(i+2,2),b=142+141*scatter(i+2,3)
          const first=i<n
          return first?dot(a,b,10,blue):
            only?null:ring(a,b,9,teal,'white',4)
        })}
        {dot(142,349,10,blue)}
        {label(164,357,(only?'占原总量 ':'组分一 ')+x+'%',blue,24,'start')}
        <g>
          {ring(425,349,9,teal,'white',4)}
          {label(446,357,only?'组分二已移走':'组分二 '+(100-x)+'%',teal,24,'start')}
        </g>
        {fractionBar(92,399,536,x/100)}
        {label(360,483,s>=2?'两段长度表示对总压的贡献':'标记等量，色条按原来的摩尔分数分段',ink,23)}
      </>
    },
    read:(x,s)=>s<1?'每个组分能到达容器的哪些位置？':
      s===1?'移走另一组分，温度和容积保持不变':s===2?'比较两种标记的数量和压强条的长度':
        '分压依次为 '+x+' kPa、'+(100-x)+' kPa',
  },
  'td-c01-s03/17':{
    input:['氧气质量','g'],range:[4,32,4],start:4,marks:[4,16,32],
    draw(m,s){
      const f=1/(1+m/32)
      return <>
        {label(360,46,'每次取同温混合气体，总压均为 90 kPa',ink,25)}
        {repeat(2,i=>{
          const x=i?492:179,c=i?teal:blue
          return <>
            {label(x,112,(i?'氧气 '+m:'氦气 4')+' g',c)}
            {label(x,159,(i?'32':'4')+' g/mol',muted,24)}
            {s>=1?<>
              {repeat(i?m/4:8,j=>{
                const a=x-96+64*(j%4), b=215+49*Math.floor(j/4)
                return i?<>{ring(a-9,b,11,c,mint)}{ring(a+9,b,11,c,mint)}</>:dot(a,b,13,c)
              })}
              {label(x,325,(i?num(m/32):'1')+' mol',c,26)}
            </>:<>
              {line(x-109,380,x+109,380,muted,3)}
              {rect(x-56,380-5.5*(i?m:4),112,5.5*(i?m:4),i?mint:ice,c,3)}
              {label(x,431,(i?m:4)+' g',c,24)}
            </>}
          </>
        })}
        {s>=2&&fractionBar(92,374,536,f)}
        {s>=3?<>
          {label(190,474,'氦 '+num(90*f)+' kPa',blue,25)}
          {label(519,474,'氧 '+num(90*(1-f))+' kPa',teal,25)}
        </>:s===0?label(360,478,'柱高表示质量，先换算物质的量',muted,23):
          s===1?label(360,433,'单个圆或一对相连的圆都代表 0.125 mol',muted,23):
          s===2?label(360,475,'色条分界表示氦的摩尔分数',ink,24):null}
      </>
    },
    read:(m,s)=>s<1?'质量相同就一定有相同的粒子数吗？':
      s<2?'氦原子数约为氧分子数的 '+num(32/m,3)+' 倍':
        s===2?'氦的摩尔分数约 '+num(100/(1+m/32),3)+'%':'相加复核，总压仍为 90 kPa',
  },
}
