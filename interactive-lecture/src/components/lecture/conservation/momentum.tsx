import {
  PI, sin, sqrt, hypot, deg, blue, teal, red, ink, muted, ice, mint, rule,
  rect, line, arrow, label, arc, dot, ring, guide, curve, path, repeat,
} from '../teaching/figures/kit'
import { type Instrument, scene, horizontal, fmt, result } from '../kinematics/instruments'
import { paper, keys, gauges, bench, trolley, bob } from '../dynamics/apparatus'

export const skaterSpeeds=(J:number)=>({west:-J/30,east:J/50})
export const excursion=(t:number)=>3+2*t-t*t
export function separation(u:number,v=2500,m=100,M=200){
  return {first:v+M*u/(m+M),second:v-m*u/(m+M)}
}
export const relativisticP=(b:number)=>b/sqrt(1-b*b)
export function recoil(p:number) {
  const r=hypot(1.2,p)
  return {px:-1.2,py:-p,r,angle:Math.acos(-p/r)/deg}
}

function skater(x:number,y:number,face:number,k:number,c:string) {
  return <g transform={`translate(${x},${y}) scale(${face*k},${k})`}>
    <ellipse cy={5} rx={58} ry={9} fill="#6b9ad436"/>
    {path('M-11 -61 L-24 -25 L-44 -10 M5 -56 L23 -33 L9 -9',ink,15)}
    {[-44,9].map(k=><g key={k}>{line(k-6,-8,k+15,-8,c,11)}{path(`M${k-9} 0 h27 q7 0 9 -4`,muted,3)}</g>)}
    {path('M-23 -54 Q-18 -101 1 -105 Q24 -107 27 -92 L10 -51 Z',ink,2.8,c)}
    {path('M3 -94 L24 -73 L56 -80','#fff',17)}
    {path('M3 -94 L24 -73 L56 -80',c,12)}
    {dot(59,-81,7,ink,ink)}
    {ring(17,-121,18,ink,'#ffe0c4',2)}
    {path('M-4 -121 A20 21 0 0 1 37 -121 L15 -122 L4 -111 Z',ink,2,c)}
    {dot(28,-116,2,ink,ink,0)}
    {line(-4,-104,21,-101,red,6)}
  </g>
}
function iceRink(J:number,s:number,last:boolean){
  const {west,east}=skaterSpeeds(J),reveal=last&&s>=3
  return <>
    {keys(['甲　30 kg',blue],['乙　50 kg',teal])}
    {rect(51,216,618,42,'#ebf7ff','none',18)}
    {line(57,216,663,216,rule,3)}
    {skater(304,214,1,.9,blue)}{skater(419,214,-1,1,teal)}
    {label(90,168,'西',muted,25)}{label(630,168,'东',muted,25)}
    {guide(360,259,360,356)}
    {arrow(360,311,360-J*2.35,311,blue,7)}
    {arrow(360,311,360+J*2.35,311,teal,7)}
    {dot(360,311,6,ink)}
    {label(180,285,'甲受的冲量',blue,24)}{label(540,285,'乙受的冲量',teal,24)}
    {gauges(['甲的速度',last?fmt(west)+' m/s':'？',blue],['冲量大小',fmt(J,0)+' N·s',ink],['乙的速度',reveal?fmt(east)+' m/s':'？',teal])}
  </>
}
function iceTrial(last:boolean){
  return scene('拖动冲量箭头','谁先到岸？','光滑冰面。向东为正，二人所受冲量始终等大反向。均从静止出发。',
    '冲量大小','N·s',[0,120,1,0],[0,60,90,120],(v,s)=>iceRink(v,s,last),(v,s)=>last&&s>=3?result('乙的速度',v/50,'m/s'):'冲量等大，速率呢？',
    {drag:([x])=>Math.abs(x-360)/2.35,atBuild:last?{2:120}:undefined})
}
const timeline=paper(2,4.5,2.5,0,[95,108,512,216])
const beta=paper(.9,2.2,0,0,[95,106,512,221])
const finish=paper(5,13,0,0,[94,95,512,233])

function exchange(J:number){
  return <>
    {keys(['甲球',blue],['乙球',teal],['总动量',ink])}
    {guide(251,82,251,349)}{guide(515,82,515,349,ink)}
    {[3-J,J,3].map((x,i)=>{
      const c=[blue,teal,ink][i],y=122+93*i
      return <g key={i}>
        {i!==2?bob(74,y,20,c):label(74,y+8,'总和',c,23)}
        {arrow(251,y,251+x*88,y,c,9)}{dot(251,y,6,c)}
        {label(667,y+9,fmt(x,1),c,26)}
      </g>
    })}
    {label(382,364,'动量　/　(kg·m/s)',muted,23)}
    {gauges(['甲受冲量',fmt(-J,1)+' N·s',blue],['乙受冲量',fmt(J,1)+' N·s',teal],['总动量','3 kg·m/s',ink])}
  </>
}

// Two 1 kg fragments, g=10. Coordinates measured from the apex in metres.
export const fragment=(t:number,i:number)=>[(12+4*i)*t,i*3*t-5*t*t] as const
function burst(t:number,s:number){
  const at=(u:number,i:number):[number,number]=>{
    const [x,y]=fragment(u,i)
    return [130+32*x,102-32*y]
  }
  return <>
    {keys(['第一块',blue],['第二块',teal],['中点',ink])}
    {path('M31 113 Q82 102 130 102',muted,2.5)}
    <g strokeDasharray="8 9">{curve(u=>at(u,0),0,1,muted,3)}</g>
    {curve(u=>at(u,-1),0,t,blue)}{curve(u=>at(u,1),0,t,teal)}
    {guide(...at(t,-1),...at(t,1))}
    {bob(...at(t,-1),14,blue)}{bob(...at(t,1),14,teal)}
    {dot(...at(t,0),7,ink)}{label(190,276,'各 1 kg，g = 10 m/s²',muted,22)}
    {gauges(['水平总动量',s<2?'？':'24 kg·m/s',blue],['竖直总动量',s<2?'？':fmt(-20*t,1)+' kg·m/s',teal])}
  </>
}
function falling(t:number,reveal:boolean){
  // Impact at t=.75. The cart mass is twice that of the stone.
  const x=151+193*Math.min(.75,t)+244*Math.max(0,t-.75)
  const dx=Math.max(0,.75-t)
  const y=89+144*(1-dx/.75)**2
  return <>
    {keys(['石块',blue],['小车',teal],['光滑轨道',muted])}
    {bench(47,302,626)}
    {trolley(x,302,teal)}
    {path(`M${x-60} 216 v53 h120 v-53`,teal,6)}
    {curve(u=>[36.25+346*u,89+144*(u/.75)**2],0,Math.min(t,.75),blue,2.6)}
    {bob(x-153*dx,y,15,blue)}
    {arrow(x+78,273,x+(t<.75?146:164),273,teal,5)}
    {arrow(x+52,301,x+52,188,red,5)}{label(x+112,166,'轨道支持力',red,24)}
    {gauges(['接触状态',t<.75?'即将落入':'一起运动',ink],['水平动量',reveal?'不变':'？',blue],['竖直动量变化',reveal?'向上':'？',teal])}
  </>
}
function decay(p:number,s:number,j:number,triangle:boolean){
  const a=recoil(p)
  // Momentum space, one common scale. Translate the green vector to measure
  // the angle at the tail of the red vector, not the adjacent triangle angle.
  const compare=triangle&&s>=4&&p>0, show=triangle||(s===3&&j===4)||s===4
  const scale=triangle?201:119, x=triangle?116:324, y=triangle?343:218
  const right=x+1.2*scale, high=y-p*scale
  const ax=triangle?right:x
  return <>
    {label(360,44,'动量单位　10⁻²² kg·m/s',ink,25)}
    {s===1&&!triangle?<>{bob(360,207,43,blue)}{label(360,299,'静止母核',ink,26)}</>:<>
      {arrow(x,y,right,y,blue,6)}
      {arrow(ax,y,ax,high,teal,6)}
      {triangle&&<>{p>.1&&path(`M${ax-19} ${y}v-19h19`,muted,2)}
        {show&&arrow(right,high-(p<.08?12:0),x,y-(p<.08?12:0),red,5)}</>}
      {!triangle&&show&&arrow(x,y,x-1.2*scale,y+p*scale,red,5)}
      {!triangle&&show&&<>{guide(x-1.2*scale,y,x-1.2*scale,y+p*scale)}{guide(x,y+p*scale,x-1.2*scale,y+p*scale)}</>}
      {dot(x,y,5,ink)}{dot(ax,high,4,teal)}
      {compare&&<>
        {arrow(552,233,552,110,teal,5)}
        {arrow(552,233,552-150*1.2/a.r,233+150*p/a.r,red,5)}
        {arc(552,233,48,PI/2,PI/2+a.angle*deg,ink)}
        {dot(552,233,5,ink)}
        {label(582,279,fmt(a.angle,1)+'°',ink,24)}
      </>}
    </>}
    {gauges(['电子',!triangle&&s<2?'？':'1.20',blue],['反电子中微子',!triangle&&s<2?'？':fmt(p),teal],
      ['子核',show?triangle&&s>1?fmt(a.r):p>0?'向左下':'向左':'？',red])}
  </>
}
function nucleus(triangle:boolean){
  return scene('拉动绿色箭头','反冲方向与向上方向的夹角有多大？',
    '取电子动量为 1.20。让另一个粒子的动量正交变化，比较不同的动量三角形。角度小图只比较方向。',
    '绿色动量','',[0,1.2,.01,triangle?.64:0],[0,.32,.64,1.1],
    (p,s,j)=>decay(p,s,j,triangle),(p,s)=>!triangle||s<2?'动量首尾相接':s<4?result('反冲动量',recoil(p).r):p===0?'零矢量没有方向':'夹角 = '+fmt(recoil(p).angle,1)+'°',
    {drag:([,y])=>triangle?(343-y)/201:(218-y)/119,atBuild:{2:.64,3:.64,4:.64}})
}
function craft(u:number,s:number,values:boolean) {
  const {first,second}=separation(u)
  const x=(v:number)=>135+.144*v, a=x(first),b=x(second)
  const gap=u/10, back=332-gap/3, pod=332+gap*2/3
  return <>
    {keys(['仪器舱',blue],['容器',teal],['原速度',muted])}
    <g transform={`translate(${back} 113)`}>
      {path('M-176 -17 L-206 -33 V33 L-176 17 Z',ink,3,rule)}
      {rect(-176,-31,176,62,mint,teal,11)}
      {repeat(3,i=>line(-159+i*19,-27,-159+i*19,27,teal,3))}
      {label(-64,8,'200 kg',teal,23)}
    </g>
    <g transform={`translate(${pod} 113)`}>
      {path('M0 -31 H94 Q142 -28 171 0 Q142 28 94 31 H0 Z',blue,3,ice)}
      {ring(125,0,11,ink,blue,2)}{label(52,8,'100 kg',blue,23)}
    </g>
    {guide(x(2500),162,x(2500),362,muted)}
    {guide(135,195,135,340)}
    {label(80,211,'前舱',blue,23)}{label(80,339,'容器',teal,23)}
    {arrow(135,203,a,203,blue,6)}
    {arrow(135,331,b,331,teal,6)}
    {guide(a,203,a,267,blue)}{guide(b,331,b,267,teal)}
    {arrow(b,267,a,267,red,4,15)}
    {label(225,277,'速度差',red,23)}
    {gauges(['前舱对地',values&&s>=3?fmt(first,0)+' m/s':'？',blue],['容器对地',values&&s>=3?fmt(second,0)+' m/s':'？',teal],
      ['相对速度',fmt(u,0)+' m/s',red])}
  </>
}
function split(values:boolean){
  return scene('改变分离速率','还需要哪一条方程？','两部分质量为一百和两百千克。分离前共同速度为每秒两千五百米。上方位置示意，下方速度条按同一比例。',
    '分离速率','m/s',[0,1500,10,0],[0,500,1000,1500],(u,s)=>craft(u,s,values),
    (u,s)=>values&&s>=3?result('质心速度',(separation(u).first+2*separation(u).second)/3,'m/s'):'虚线表示原来的速度',
    {drag:([x])=>(x-495)/.096,atBuild:{2:1000,3:1000,4:1000}})
}
function boat(M:number,s:number){
  const {first,second}=separation(3,0,60,M)
  const l=210+M*.25
  return <>
    {keys(['人',blue],['船',teal],['向岸为正',ink])}
    {rect(595,247,93,110,'#e2dbd1',muted,9)}{line(583,247,698,247,ink,9)}
    {rect(32,289,562,68,'#e5f5fb','none',10)}
    {repeat(3,i=>curve(t=>[39+t*532,300+i*21+3*sin(44*t)],0,1,'#b2d9eb',2))}
    {path(`M439 253h-${l}l35 52h${l-78}Z`,teal,3,mint)}
    {line(439-l,254,439,254,teal,6)}
    {ring(433,137,17,ink,'#ffe1cc',2)}
    {path('M424 158 L399 207',blue,24)}
    {path('M398 201 L430 208 L436 243 M399 204 L375 224 L344 227',ink,13)}
    {path('M415 171 L459 179 L490 159',blue,10)}
    {arrow(446,95,446+first*81,95,blue,6)}
    {arrow(325,198,325+second*81,198,teal,6)}
    {label(642,328,'岸',ink,25)}
    {gauges(['人的速度',s<3?'？':fmt(first)+' m/s',blue],['船的速度',s<3?'？':fmt(second)+' m/s',teal],['相对速率','3 m/s',ink])}
  </>
}
export const momentum:Instrument[]=[
  iceTrial(false),
  scene('检查三个时刻','看两秒的首尾够不够？','蓝线的合外力为零。另一例的水平合外力为 2−2t，时间以秒计。','时刻','s',
    [0,2,.01,0],[0,1,2],(t,s)=><>
      {keys(['始终不变',blue],['首尾相同',red])}
      {timeline.grid([0,.5,1,1.5,2],[2.5,3,3.5,4,4.5],'t / s','Pₓ / (kg·m/s)')}
      {timeline.graph(()=>3,blue)}
      {s>=3&&timeline.graph(excursion,red)}
      {timeline.cursor(t,[3,blue])}
      {s>=3&&dot(timeline.x(t),timeline.y(excursion(t)),7,red)}
      {gauges(['第一例动量','3 kg·m/s',blue],['第二例动量',s<3?'？':fmt(excursion(t))+' kg·m/s',red])}
    </>,(t,s)=>s>=3?result('第二例合外力',2-2*t,'N'):'保持初值',{drag:timeline.drag,atBuild:{3:0}}),
  scene('把冲量传给乙','甲能在碰撞中反向吗？','甲和乙的初动量分别为三和零。两个冲量大小相等，方向相反。','乙受冲量','N·s',
    [0,4,.1,0],[0,1,3,4],exchange,v=>result('甲的动量',3-v,'kg·m/s'),{drag:horizontal(251,352,0,4),atBuild:{2:3,3:4}}),
  scene('移动时间标记','两个方向都守恒吗？','前两步是炸裂后一秒。第三步演示斜落在车上的石块，进度四分之三时接触。只比较碰撞前后一瞬。',
    '过程进度','',[0,1,.01,0],[0,.5,.75,1],(v,s,j)=>s<3?burst(v,s):falling(v,j===4||s>3),
    (v,s)=>s<3?result('时间',v,'s'):v<.75?'石块下落中':'落入后与车同速',{drag:horizontal(90,483),atBuild:{2:0,3:0},format:x=>fmt(100*x,0)+'%'}),
  scene('推高速率','何时低速公式失准？','横轴用光速作单位，纵轴用静质量乘光速作单位。仅适用于有静质量的粒子。',
    '速率与光速之比','',[0,.9,.01,0],[0,.1,.6,.9],(v,s)=><>
      {keys(['低速公式',blue],['相对论公式',teal])}
      {beta.grid([0,.3,.6,.9],[0,.5,1,1.5,2],'v / c','p / (mc)')}
      {beta.graph(x=>x,blue)}{s>=2&&beta.graph(relativisticP,teal)}
      {beta.cursor(v,[v,blue])}{s>=2&&dot(beta.x(v),beta.y(relativisticP(v)),8,teal)}
      {gauges(['低速公式',fmt(v),blue],['相对论公式',s>=2?fmt(relativisticP(v)):'？',teal],['修正因子',s>=2?fmt(1/sqrt(1-v*v)):'？',ink])}
    </>,(v,s)=>s>=2?result('修正因子',1/sqrt(1-v*v)):'观察低速区',{drag:beta.drag}),
  nucleus(false),nucleus(true),split(false),split(true),
  scene('换一条船','重船上起跳，人的对岸速度怎样变？','人质量为六十千克，相对船的水平速率固定。箭头表示刚离船时相对岸的水平速度。',
    '船的质量','kg',[30,540,10,60],[30,60,240,540],boat,(M,s)=>s<3?'固定相对速率':result('人的对岸速度',separation(3,0,60,M).first,'m/s'),{drag:([x])=>4*(229-x)}),
  iceTrial(true),
  scene('滑到岸边','甲先到岸时乙还有多远？','从分开时开始计时，只记录各自到岸前的路程。甲速率为每秒四米，乙为每秒二点四米。','时间','s',
    [0,5,.05,0],[0,3,4,5],(t,s)=><>
      {keys(['甲的路程',blue],['乙的路程',teal],['岸边',red])}
      {finish.grid([0,1,2,3,4,5],[0,3,6,9,12],'t / s','s / m')}
      {finish.graph(()=>12,red,0,5,true)}
      {finish.graph(x=>4*x,blue,0,Math.min(3,t))}
      {finish.graph(x=>2.4*x,teal,0,t)}
      {finish.cursor(t,[2.4*t,teal])}{dot(finish.x(Math.min(3,t)),finish.y(Math.min(12,t*4)),8,blue)}
      {gauges(['甲',t>=3?'已到岸':fmt(4*t)+' m',blue],['乙',t>=5?'已到岸':fmt(2.4*t)+' m',teal],
        ['乙距岸边',s===1?'？':fmt(12-2.4*t)+' m',ink])}
    </>,t=>t<3?'两人都在滑行':t<5?'甲先到岸':'乙也到岸',{drag:finish.drag,atBuild:{2:3,3:5}})
]
