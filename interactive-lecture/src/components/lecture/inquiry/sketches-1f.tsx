import type { Sketches } from './sketch'
import {
  PI, arrow, blue, clamp, cos, curve, dot, guide, ice, ink, label, line,
  measure, mint, muted, num, path, rect, red, repeat, ring, rule, teal,
} from '../teaching/figures/kit'
import { along } from './graphs'
import { axes, nA, scatter, signed } from './sketches-1-common'

// The reduced pair potential, its derivative and both turning radii follow
// from U/ε + 1 = (x⁻⁶ − 1)². In a head-on encounter only the inner root exists.
const potential=(x:number)=>x**-12-2*x**-6
const derivative=(x:number)=>12*(x**6-1)/x**13
const inner=(h:number)=>(1+Math.sqrt(h))**(-1/6)
const outer=(h:number)=>(1-Math.sqrt(h))**(-1/6)
const harmonic=(x:number)=>36*(x-1)**2

// Time average along a 1D bound orbit, *not* a thermal ensemble average.
// x⁻⁶ = 1 + √h cosθ removes both endpoint singularities in dt ∝ dx/√(E−U).
// The constant multiplier in the quadrature cancels in the ratio.
function orbitMean(h:number){
  let sum=0, time=0
  for(let j=0;j<96;j++){
    const x=(1+Math.sqrt(h)*cos(PI*(j+.5)/96))**(-1/6)
    sum+=x**8
    time+=x**7
  }
  return sum/time
}

// Lecture example in bar, L and mol. The subcritical demonstration uses
// RT = 11 instead of 25, so the isotherm can contain a positive slope.
const a=2, b=.05, RT=25, cold=11
const ideal=(v:number)=>RT/v
const repulsive=(v:number)=>RT/(v-b)
const attractive=(v:number)=>a/v**2
const modelP=(v:number,rt=RT)=>rt/(v-b)-attractive(v)
const compressibility=(density:number)=>1/(1-b*density)-a*density/RT
const coldSlope=(v:number)=>-cold/(v-b)**2+2*a/v**3
const sphereVolume=(litres:number)=>litres*1e-3/(4*nA)
const diameter=(litres:number)=>(6*sphereVolume(litres)/PI)**(1/3)*1e9

export const interactions: Sketches = {
  'td-c01-s06/2':{
    input:['压缩倍数',''],range:[1,10,.1],start:2,at:{2:4,3:10,4:6},marks:[1,4,10],
    drag:(x,_y,_old,s)=>s===0?550/Math.max(55,x-76):1+(x-108)/60,
    draw(x,s){
      // Start with one mole in one litre; show only the relative response
      // here. The model parameters are introduced on page 16.
      const {base,pt}=axes('压缩倍数',[1,4,7,10],'压强比 Z',[.9,1,1.1,1.2],
        '等温模型示例，非实测',335)
      if(!s)return <>
        {label(360,52,'示例取 1 mol 气体，等温压缩',ink)}
        {path('M662 128 H76 V336 H662',ink,4)}
        {rect(76,130,550/x,204,ice)}
        {repeat(18,i=>dot(84+(550/x-16)*scatter(i,2),144+177*scatter(i,3),5,blue))}
        {rect(76+550/x,126,16,212,teal,ink,3)}
        {line(92+550/x,232,684,232,muted,7)}
        {measure(76,626,383,'初始体积 1 L',muted,true)}
        {label(360,474,'压缩后体积 '+num(1/x,3)+' L',blue,25)}
      </>
      return <>
        {base}
        {line(...pt(1,1),...pt(10,1),muted,3,'8 7')}
        {curve(z=>pt(z,compressibility(z)),1,10,blue,4)}
        {guide(...pt(x,.9),...pt(x,compressibility(x)),teal)}
        {dot(...pt(x,compressibility(x)),9,blue)}
        {label(84,420,'虚线为理想预言',muted,23,'start')}
        {label(360,478,'同温、同量、同体积的两种预言相除',ink,24)}
      </>
    },
    read:(x,s)=>!s?'体积占初值的 '+num(100/x,3)+'%':s===1?'模型压强除以理想压强':
      '压强比 '+num(compressibility(x),4)+(x===7.5?'，此处两者相等':x>7.5?'，高于理想值':'，低于理想值'),
  },
  'td-c01-s06/4':{
    input:['间距比',''],range:[.88,1.6,.001],start:1,at:{0:1.2,2:1.2,3:.95,4:1},marks:[.891,1,1.2],
    drag:along(.88,1.6,108,648),
    draw(x,s){
      const {pt,base}=axes('r / r₀',[.88,1,1.2,1.4,1.6],'势能 / ε',[-1.25,-1,-.5,0,.5],s?'远处势能取零':'先比较两端的变化',348)
      const u=potential(x),d=derivative(x)
      const span=Math.min(.09,.14/(Math.abs(d)+1e-8))
      const tangent=(z:number)=>pt(z,u+(z-x)*d)
      return <>
        {base}
        {line(...pt(.88,0),...pt(1.6,0),muted,2.5)}
        {curve(z=>pt(z,potential(z)),.88,1.6,blue,4,230)}
        {guide(...pt(x,-1.25),...pt(x,u))}
        {s>=2&&line(...tangent(Math.max(.88,x-span)),...tangent(Math.min(1.6,x+span)),red,4)}
        {dot(...pt(x,u),8,blue)}
        {label(90,437,s<2?'移动探针看势能':'红线为切线',s<2?blue:red,24,'start')}
        {s>=3&&<>
          {dot(360,473,10,ink)}
          {arrow(360,473,360+Math.sign(-d)*110,473,teal,5,15)}
          {label(90,482,x<1?'径向斥力':x===1?'径向力为零':'径向引力',teal,23,'start')}
          {label(594,482,'只示方向',muted,23)}
        </>}
      </>
    },
    read:(x,s)=>s<1?'试找最低点和过零点':s===1?'势能约 '+num(potential(x),4)+' ε':
      s===2?'图中切线斜率约 '+signed(derivative(x)):'径向力约 '+signed(-derivative(x))+' ε/r₀',
  },
  'td-c01-s06/8':{
    input:['入射能与阱深比',''],range:[.1,2.5,.1],start:1,at:{2:1.5,3:2},marks:[.1,1,2.5],
    drag:(_,y)=>4*(345-y)/248-1,
    draw(e,s){
      const {pt,X,base}=axes('r / r₀',[.835,.95,1.1,1.25,1.4],'能量 / ε',[-1,0,1,2,3],
        '正碰，相对运动',345)
      const turn=inner(1+e)
      return <>
        {base}
        {line(...pt(.835,0),...pt(1.4,0),rule,2)}
        {curve(z=>pt(z,potential(z)),.835,1.4,blue,4,240)}
        {line(...pt(.835,e),...pt(1.4,e),red,3.5,'11 5')}
        {arrow(...pt(1.37,e),...pt(1.16,e),red,4,16)}
        {s>=2&&<>
          {guide(...pt(turn,e),...pt(turn,-1),teal)}
          {dot(...pt(turn,e),9,teal)}
          {arrow(X(turn)+105,426,X(turn),426,teal,3,14)}
          {label(X(turn)+120,434,'最近距离',teal,24,'start')}
        </>}
        {label(360,482,'蓝线为势能，红线为相对运动总能量',ink,24)}
      </>
    },
    read:(e,s)=>s<1?'让两分子沿连心线相向运动':s===1?'总能量与势能之差是相对动能':
      s===2?'正碰最近间距约 '+num(inner(1+e),4)+' r₀':'有界振动要另选低于零的总能量',
  },
  'td-c01-s06/10':{
    input:['高出阱底','ε'],range:[0,.75,.01],start:.36,at:{2:.49,3:.64,4:.64},marks:[0,.36,.64],
    drag:(_,y)=>(348-y)/251,
    draw(h,s){
      const {pt,base}=axes('r / r₀',[.8,.9,1,1.1,1.2,1.3,1.4],'高出阱底的能量 / ε',[0,.25,.5,.75,1],
        '一维模型',348)
      const pair=s>=2, left=pair?inner(h):1-Math.sqrt(h)/6, right=pair?outer(h):1+Math.sqrt(h)/6
      return <>
        {base}
        {guide(...pt(1,0),...pt(1,1))}
        {curve(x=>pt(x,harmonic(x)),1-1/6,1+1/6,pair?rule:blue,3.6)}
        {pair&&curve(x=>pt(x,potential(x)+1),inner(1),1.4,blue,4.5)}
        {line(...pt(.8,h),...pt(1.4,h),red,2.6,'8 6')}
        {[left,right].map((x,i)=><g key={i}>
          {guide(...pt(x,0),...pt(x,h),teal)}
          {dot(...pt(x,h),8,teal)}
        </g>)}
        {s>=3&&line(...pt(orbitMean(h),0),...pt(orbitMean(h),1),red,3.5)}
        {label(84,433,pair?'蓝线为非对称势，灰线为谐振子势':'蓝线为谐振子势',ink,23,'start')}
        {label(360,481,s>=3?'红色竖线表示一周期内的时间平均间距':'左右转折点处势能相同',muted,23)}
      </>
    },
    read:(h,s)=>s<1?'升高能量，最低点会移动吗？':s===1?'左右对称，平均间距仍为 r₀':
      s===2?'转折点为 '+num(inner(h),3)+'、'+num(outer(h),3)+' 倍平衡间距':
        '单对分子轨道平均约 '+num(orbitMean(h),4)+' r₀',
  },
  'td-c01-s06/12':{
    input:['排除体积 b','L/mol'],range:[.01,.1,.005],start:.05,marks:[.01,.05,.1],
    format:x=>x.toFixed(3)+' L/mol',
    drag:x=>.05*(Math.abs(x-222)/110)**3,
    draw(b,s){
      const d=110*(b/.05)**(1/3)
      return <>
        {label(360,40,'两个等大硬球刚好相切',ink,27)}
        {s>=2&&<>
          {ring(222,245,d,teal,mint,2)}
          {label(222,245-d-14,'球心禁入区截面',teal,23)}
        </>}
        {repeat(2,i=><>
          {ring(222+i*d,245,d/2,blue,ice,3)}
          {dot(222+i*d,245,6,blue)}
        </>)}
        {measure(222,222+d,254,'d',ink)}
        {label(560,157,'排除体积',ink,25)}
        {label(560,209,b.toFixed(3)+' L/mol',blue,25)}
        {s>=1&&label(560,263,num(b*100,2)+' × 10⁻⁵ m³/mol',blue,23)}
        {s>=2&&<>
          {label(560,334,'单个硬球体积',ink,24)}
          {label(560,381,num(sphereVolume(b)*1e29,3)+' × 10⁻²⁹ m³',teal,23)}
        </>}
        {label(360,459,s>=2?'禁入球体积为单球的 8 倍，每对只计一次':'球心之间最短距离为直径 d',muted,23)}
      </>
    },
    read:(b,s)=>s<1?'先换算成立方米每摩尔':s<2?'半径 d 的球有多大？':
      s<3?'分摊到每个分子，排除体积为单球的四倍':'模型有效直径约 '+num(diameter(b),3)+' nm',
  },
  'td-c01-s06/13':{
    input:['数密度倍数',''],range:[.5,2,.125],start:1,at:{1:2,2:2,3:2,4:2},marks:[1,2,.5],
    draw(r,s){
      return <>
        {label(360,46,'同温，速率分布形状不变',ink)}
        {repeat(2,i=>{
          const y=i?276:110,k=i?r:1,c=i?teal:blue
          return <>
            {label(88,y+75,i?'调节后':'参照',c,24)}
            {rect(159,y,371,125,i?mint:ice)}
            {repeat(16*k,j=>dot(170+257*scatter(j,2),y+9+108*scatter(j,3),6,c))}
            {line(530,y,530,y+125,ink,6)}
            {dot(502,y+63,11,c)}
            {s>=1&&arrow(490,y+63,490-55*k,y+63,red,5,14)}
            {label(609,y+43,'数密度',muted,23)}
            {label(609,y+85,'× '+num(k),c,25)}
          </>
        })}
        {label(360,467,s?'红箭头表示向内的平均吸引':'右侧是器壁，靠近壁面的邻居有何不同？',s?red:muted,24)}
      </>
    },
    read:(r,s)=>s<1?'观察壁面附近的分子':
      s===1?'每次少给壁的冲量约为原来的 '+num(r)+' 倍':
        s===2?'碰壁通量也约为原来的 '+num(r)+' 倍':
          '吸引压强修正为负，大小约 '+num(r*r,3)+' 倍',
  },
  'td-c01-s06/14':{
    input:['摩尔体积','L/mol'],range:[.1,.4,.005],start:.2,marks:[.1,.2,.4],
    drag:along(0,.4,114,618),
    draw(v,s){
      const w=1260*v, excluded=s>=1?1260*b:0, t=repulsive(v)/ideal(v)
      const corrected=modelP(v)/ideal(v)
      return <>
        {label(360,44,'1 mol，RT = 25 L·bar/mol，a = 2 bar·L²/mol²',ink,25)}
        {label(110,106,'总体积 '+num(v)+' L',blue,25,'start')}
        {rect(114,136,w,58,ice,blue,3)}
        {s>=1&&<>
          {rect(114,136,excluded,58,mint,teal,2)}
          {repeat(5,i=>line(116+12*i,183,126+12*i,146,teal,2))}
          {label(643,106,'扣除 0.050 L',teal,24,'end')}
        </>}
        {s>=1?<>
          {label(114,245,'可用体积 '+num(v-b)+' L',teal,25,'start')}
          {label(618,245,s===1?'蓝条只计排斥':'红线计入吸引',s===1?blue:red,24,'end')}
        </>:label(362,245,'计算可用体积时，要扣掉多少？',teal,25)}
        {line(114,377,618,377,ink,2)}
        {repeat(5,i=><>
          {line(114+i*126,377,114+i*126,388,ink,2)}
          {label(114+i*126,421,num(i/2),muted,23)}
        </>)}
        {guide(366,267,366,377)}
        {rect(114,311,252*(s>=1?t:1),33,blue)}
        {s>=2&&<>
          {arrow(114+252*t,292,114+252*corrected,292,red,4,13)}
          {line(114+252*corrected,295,114+252*corrected,376,red,4)}
        </>}
        {label(360,476,'与同温、同量、同体积理想气体的压强之比',ink,24)}
      </>
    },
    read:(v,s)=>s<1?'模型示例，先按理想气体比较压强':
      s===1?'扣除排除体积后压强约 '+num(repulsive(v))+' bar':
        s===2?'吸引修正约 −'+num(attractive(v))+' bar':
          '模型压强约 '+num(modelP(v))+' bar',
  },
  'td-c01-s06/15':{
    input:['物质的量','mol'],range:[1,4,1],start:2,marks:[1,2,4],
    drag:along(0,4,92,628),
    draw(n,s){
      return <>
        {label(360,43,'等比例扩大样品，保持温度不变',ink,25)}
        {label(360,90,'示例每摩尔占 0.20 L，排除体积为 0.05 L',muted,23)}
        {repeat(2,i=>{
          const m=i?n:1, y=137+i*155, w=134*m
          return <>
            {rect(92,y,w,74,ice,blue,2)}
            {repeat(m-1,j=>guide(92+134*(j+1),y,92+134*(j+1),y+74,muted))}
            {s>=1&&rect(92,y,w/4,74,mint,teal,2)}
            {label(92,y+112,m+' mol　总体积 '+num(.2*m)+' L',blue,24,'start')}
            {s>=1&&label(634,y+112,'可用 '+num(.15*m)+' L',teal,24,'end')}
          </>
        })}
        {label(360,475,s?'绿色表示总排除体积，蓝色表示可用体积':'每格代表一摩尔',muted,23)}
      </>
    },
    read:(n,s)=>s<1?'气体量和总体积同时放大 '+n+' 倍':s===1?'总排除体积 '+num(.05*n)+' L':
      s===2?'物质的量与体积之比仍为 5 mol/L':'同温同摩尔体积，压强保持不变',
  },
  'td-c01-s06/16':{
    input:['摩尔密度','mol/L'],range:[0,2,.025],start:1,at:{3:.1,4:0},marks:[0,.1,1,2],
    format:d=>d?num(d)+' mol/L':'趋近零',
    drag:along(0,2,108,648),
    draw(d,s){
      const {pt,base}=axes('摩尔密度 / (mol/L)',[0,.5,1,1.5,2],'压缩因子 Z',[.94,.96,.98,1,1.02],
        'RT = 25 L·bar/mol',346)
      const z=compressibility(d)
      return <>
        {base}
        {line(...pt(0,1),...pt(2,1),teal,3,'8 7')}
        {guide(...pt(d,.94),...pt(d,1.02))}
        {s>=1&&<>
          {curve(x=>pt(x,compressibility(x)),0,2,blue,4.5)}
          {ring(...pt(0,1),6,blue,'white')}
          {d>0&&dot(...pt(d,z),8,blue)}
        </>}
        {label(84,433,'虚线为理想气体',teal,23,'start')}
        {label(360,482,d?'摩尔体积 '+num(1/d)+' L/mol':'稀薄极限，摩尔体积趋于无穷',ink,24)}
      </>
    },
    read:(d,s)=>s<1?'先预测稀薄时压强之比':!d?'压缩因子的极限为 1':s===1?'压缩因子约 '+num(compressibility(d),4):
      s===2?'模型 '+num(modelP(1/d))+' bar，理想 '+num(RT*d,5)+' bar':
        '压缩因子约 '+num(compressibility(d),5),
  },
  'td-c01-s06/19':{
    // RT = 11 L bar/mol < RTc = 8a/(27b); this is a homogeneous trial
    // branch. Its negative slope is necessary, never sufficient, for stability.
    input:['摩尔体积','L/mol'],range:[.09,.42,.001],start:.15,at:{1:.31,2:.1,3:.15,4:.15},marks:[.1,.15,.31],
    drag:along(.09,.42,108,648),
    draw(v,s){
      const {pt,base}=axes('摩尔体积 / (L/mol)',[.09,.15,.24,.33,.42],'压强 / bar',[15,20,25,30],
        '另取 RT = 11 L·bar/mol',340)
      const slope=coldSlope(v), p=modelP(v,cold)
      const h=Math.min(.035,1.7/(Math.abs(slope)+1e-8))
      const tangent=(u:number)=>pt(u,p+(u-v)*slope)
      return <>
        {base}
        {curve(u=>pt(u,modelP(u,cold)),.09,.42,blue,4.5,340)}
        {guide(...pt(v,15),...pt(v,p))}
        {s>=1&&line(...tangent(clamp(v-h,.09,.42)),...tangent(clamp(v+h,.09,.42)),red,4)}
        {dot(...pt(v,p),9,s?red:blue)}
        {label(83,426,'均匀分支',blue,23,'start')}
        {label(360,476,'沿用 a、b，降低温度，考察局部机械稳定性',muted,23)}
      </>
    },
    read:(v,s)=>s<1?'轻微压缩，内压会怎样变？':
      s<3?'局部斜率约 '+signed(coldSlope(v),3)+' bar·mol/L':
        coldSlope(v)>0?'压缩使内压降低，均匀分支不稳定':'压缩使内压升高，仍须检查全局稳定性',
  },
}
