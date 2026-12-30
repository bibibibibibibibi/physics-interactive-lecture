import {
  abs, arrow, blue, cos, curve, deg, dot, exp, guide, ice, ink, label, line,
  measure, mint, muted, PI, poly, rect, red, repeat, ring, rule, sin, sqrt, teal,
} from '../teaching/figures/kit'
import { along } from './graphs'
import type { Sketches } from './sketch'
import { chart, fmt, foot, gauss, integral, maxwell, percent, title } from './sketches-2-kit'

const rms=sqrt(1.5), mean=2/sqrt(PI), sigma=sqrt(1.5-4/PI)
const R=8.314, nitrogen=.028
const vx=(v:number)=>82+1.11*v
const inWindow=(v:number,a:number)=>v>a && v<a+100
const peaks=[100,300,sqrt(50000)]
const admitted=(a:number)=>Number(inWindow(100,a))*.5+Number(inWindow(300,a))*.5
const gas=chart({name:'约化速率 u',ticks:[0,.5,1,1.5,2,2.5,3]},
  {name:'概率密度',ticks:[0,.25,.5,.75,1]},{top:117})
const edges=[0,.5,.8,1,1.4,2,3]
const bins=edges.slice(1).map((b,i)=>({a:edges[i],b,p:integral(maxwell,edges[i],b)}))
const exponential=chart({name:'上限 z',ticks:[0,2,4,6,8,10]},
  {name:'被积函数',ticks:[0,.25,.5,.75,1]})
const fourth=chart({name:'上限 u',ticks:[0,1,2,3,4]},
  {name:'被积函数',ticks:[0,.2,.4,.6]},{top:127})
const f2=(u:number)=>u*u*exp(-u*u),f4=(u:number)=>u*u*f2(u)
const reverse=chart({name:'速率读数 / (m/s)',ticks:[400,500,600,700,800]},
  {name:'反算温度 / K',ticks:[0,300,600,900,1200]},{left:113})
const temperature=(v:number)=>nitrogen*v*v/(3*R)
const rescale=chart({name:'速率 / 原峰位',ticks:[0,1,2,3,4,5,6]},
  {name:'密度 × 原峰位',ticks:[0,.25,.5,.75,1]})

// The finite bins on screen show u ≤ 3. Area is integrated separately
// in each bin, including a possible partial final bin at the right edge.
function densityBins(h:number){
  const n=Math.ceil(3/h-1e-8)
  return repeat(n,i=>{
    const a=i*h,b=Math.min(3,a+h),p=integral(maxwell,a,b),height=p/(b-a)
    return rect(gas.X(a),gas.Y(height),gas.X(b)-gas.X(a),gas.Y(0)-gas.Y(height),ice,muted,0,1.5)
  })
}
function miniCurve(y:number,x:number,f:(u:number)=>number,max:number,name:string,color:string){
  const X=(u:number)=>406+89*u,Y=(v:number)=>y+101-80*v/max
  return <>
    {label(406,y,name,color,23,'start')}
    {label(678,y,fmt(f(x)),color,23,'end')}
    {line(406,y+101,673,y+101,muted,2)}
    {curve(u=>[X(u),Y(f(u))],0,3,color,3.5)}
    {guide(X(x),y+101,X(x),Y(f(x)),color)}
    {dot(X(x),Y(f(x)),6.5,color)}
  </>
}

export const speeds:Sketches={
  'td-c02-s03/2':{
    input:['速率窗下限','m/s'],range:[0,400,10],start:400,at:{3:250,4:250},marks:[50,250,400],
    drag:along(0,500,vx(0),vx(500)),
    read:(a,s)=>s===0?'只知温度，能算出窗内比例吗？':s===1?'温度确定均方速率，窗内比例也确定吗？':s===2?'两组均方速率都是 50000 m²/s²':
      '入选比例　甲 '+percent(admitted(a))+'，乙 '+percent(+inWindow(peaks[2],a)),
    draw(a,s){
      return <>
        {title(s<2?'氮气温度稳定　只选速率在窗内的分子':'构造样本　同质量、同数密度，各组各向同性')}
        {rect(vx(a),110,vx(100)-vx(0),265,ice)}
        {measure(vx(a),vx(a+100),97,'100 m/s',blue)}
        {arrow(vx(0),375,675,375,ink,2.5)}
        {repeat(6,j=>label(vx(100*j),412,100*j,muted,23))}
        {label(660,459,'速率 / (m/s)',ink,23,'end')}
        {s<2?<>{repeat(3,j=>{
          const y=158+79*j
          return <>
            {guide(84,y,640,y,rule)}
            {dot(vx(0),y,8,ink)}
            {arrow(vx(0),y,vx([110,220,450][j]),y,blue,5,18)}
            {label(45,y+9,'ABC'[j],ink,23)}
          </>
        })}</>:<>
          {repeat(2,i=>{
            const y=221+i*118
            return <>
              {label(44,y-13,i?'乙':'甲',ink,25)}
              {line(82,y,637,y,rule,2)}
              {repeat(i?1:2,j=>{
                const v=peaks[i?2:j],x=vx(v),c=s>=3&&inWindow(v,a)?teal:blue
                return <>
                  {rect(x-14,y-(i?70:35),28,i?70:35,c)}
                  {label(x,y-(i?82:47),i?'√50000':v,c,24)}
                  {label(x,y+29,i?'全部':'一半',ink,23)}
                </>
              })}
            </>
          })}
        </>}
        {label(62,461,s<2?'三粒速率示意，浅色为开区间':'只计开区间内的速率　未要求热平衡',muted,23,'start')}
      </>
    },
  },
  'td-c02-s03/9':{
    input:['第二群速率倍数',''],range:[1,4,.1],start:2,marks:[1,2,4],
    drag:(x,y,old)=>y>170&&y<348?(604-x)/110:old,
    read:(r,s)=>s===0?'同一段时间，谁能从更远处赶到？':s===1?'第二群占穿孔事件的 '+percent(r/(1+r)):
      s===2?'用第一群速率作单位，校正后总重 '+fmt(2/(1+r)):'重新归一后，两群各占一半',
    draw(r,s){
      return <>
        {title('两群等量　同一入射方向、相同时间')}
        {repeat(2,i=>{
          const x=604-110*(i?r:1),y=131+140*i,c=i?teal:blue
          return <>
            {label(102,y-38,i?'第二群':'第一群',c,24)}
            {rect(604,y-54,13,42,ink)}{rect(604,y+12,13,42,ink)}
            {line(134,y,603,y,rule,2,'6 6')}
            {rect(x,y-12,604-x,24,i?mint:ice)}
            {arrow(x,y,602,y,c,4.5,18)}{dot(x,y,10,c)}
            {label(632,y+8,'孔',muted,23,'start')}
            {label(350,y+42,'可达距离 '+fmt(i?r:1)+' 倍',c,23)}
          </>
        })}
        {s>0&&<>
          {label(360,375,['','穿孔事件占比','按速率倒数校正，暂未归一','恢复气室比例'][Math.min(3,s)],ink,24)}
          {rect(100,396,520,36,'white',rule)}
          {rect(100,396,520*(s>=3 ? .5 : 1/(1+r)),36,blue)}
          {rect(100+520*(s>=3 ? .5 : 1/(1+r)),396,520*(s>=3 ? .5 : (s===2?1:r)/(1+r)),36,teal)}
          {foot('蓝色为第一群　绿色为第二群')}
        </>}
        {s===0&&foot('以第一群的可达距离作单位')}
      </>
    },
  },
  'td-c02-s03/11':{
    input:['约化速率 u',''],range:[0,3,.01],start:1,marks:[0,1,3],
    drag:(x,y)=>x>390?(x-406)/89:Math.hypot(x-191,y-239)/50,
    read:(u,s)=>s===0?'原点最密，速率为零处也最高吗？':s===1?'球面面积与 u 的平方成正比':
      s===2?'体密度是原点的 '+percent(exp(-u*u)):'两因子相乘，结果为 '+fmt(f2(u)),
    draw(u,s){
      const r=50*u
      return <>
        {label(187,45,'等速率球面',ink,26)}
        {line(23,239,358,239,rule,2)}{line(191,69,191,409,rule,2)}
        {ring(191,239,r,blue,ice,3)}
        <ellipse cx={191} cy={239} rx={r} ry={r*.32} fill="none" stroke={blue} strokeWidth={2.5}/>
        {line(191,239,191+r,239,red,4)}{dot(191,239,6,ink)}{dot(191+r,239,7,red)}
        {label(191,447,'半径 u = '+fmt(u),red,25)}
        {s>=1&&miniCurve(42,u,x=>x*x,9,'面积因子',blue)}
        {s>=2&&miniCurve(189,u,x=>exp(-x*x),1,'能量权重',teal)}
        {s>=3&&miniCurve(336,u,f2,1/Math.E,'乘积',red)}
        {s===0&&<>
          {label(535,132,'球面面积怎样变？',blue,24)}
          {label(535,242,'每一点的权重呢？',teal,24)}
          {label(535,351,'试着从原点向外扫',muted,24)}
        </>}
        {s>=1&&label(540,479,'横轴均为 u，范围 0 至 3',muted,23)}
      </>
    },
  },
  'td-c02-s03/16':{
    input:['分箱编号',''],range:[1,6,1],start:3,marks:[1,3,6],
    drag:x=>Math.min(6,1+bins.filter(q=>gas.drag(x)>=q.b).length),
    read:(k,s)=>{
      const {p,a,b}=bins[k-1]
      return s===0?'箱宽 '+fmt(b-a)+'，用高度还是面积作权重？':
        s===1?'该箱概率 '+percent(p)+'，中点 '+fmt((a+b)/2):
          '该段对平均速率的贡献约 '+fmt(integral(u=>u*maxwell(u),a,b))+' vₚ'
    },
    draw(k,s){
      const g=gas,{a,b}=bins[k-1],weighted=(u:number)=>u*maxwell(u)
      return <>
        {g.axes}
        {bins.map((box,i)=>{
          const height=box.p/(box.b-box.a)
          return <g key={i}>{rect(g.X(box.a),g.Y(height),g.X(box.b)-g.X(box.a),g.Y(0)-g.Y(height),
            i===k-1?mint:ice,i===k-1?teal:muted,0,2)}</g>
        })}
        {s>=1&&guide(g.X((a+b)/2),122,g.X((a+b)/2),391,teal)}
        {s>=2&&<>
          {g.stroke(maxwell,blue)}
          {g.area(weighted,a,b,red)}
          {g.stroke(weighted,red,0,3,'9 7')}
        </>}
        {label(364,88,s>=2?'蓝线为密度　红虚线为密度乘 u':'麦克斯韦分布　仅画出 u ≤ 3 部分',muted,23)}
        {foot(s===0?'比较每个箱的宽度和高度':s===1?'绿虚线标出所选箱的中点':'红色阴影是这一段对平均 u 的贡献')}
      </>
    },
  },
  'td-c02-s03/17':{
    input:['积分上限 z',''],range:[0,10,.1],start:2,at:{1:6,3:10},marks:[1,4,10],drag:exponential.drag,
    read:(z,s)=>s===0?'向右移动上限，观察尾部的高度':s===1?'有限上限的边界项为 '+fmt(-z*exp(-z)):
      s===2?'阴影面积的一半为 '+fmt((1-(z+1)*exp(-z))/2,4):'峰位 400 m/s，均速约 451 m/s',
    draw(z,s){
      const g=exponential,f=(x:number)=>x*exp(-x)
      return <>
        {g.axes}
        {g.area(f,0,z)}{g.stroke(f)}{g.cursor(z,f(z))}
        {s>=1&&<>
          {g.stroke(x=>exp(-x),teal,0,10,'10 7')}
          {label(439,125,'实线　z exp(−z)',blue,24)}
          {label(439,169,'虚线　exp(−z)',teal,24)}
          {label(439,228,'阴影面积 '+fmt(1-(1+z)*exp(-z),4),ink,25)}
        </>}
        {foot(s===0?'阴影为从 0 到当前上限的积分':'上限趋于无穷时，实线和虚线下的总面积均为 1')}
      </>
    },
  },
  'td-c02-s03/18':{
    input:['积分上限 u',''],range:[0,4,.05],start:1.5,at:{2:2,3:4},marks:[1,2,4],drag:fourth.drag,
    read:(u,s)=>s===0?'算平方平均，密度还需乘什么？':s===1?'四次幂积分累计 '+fmt(integral(f4,0,u),4):
      s===2?'有限上限的边界项为 '+fmt(-.5*u**3*exp(-u*u)):'积分至无穷，方均根速率约为 1.225 vₚ',
    draw(u,s){
      const g=fourth,f=s?f4:f2
      return <>
        {g.axes}{g.area(f,0,u)}{g.stroke(f)}{g.cursor(u,f(u))}
        {s>=2&&<>
          {g.stroke(x=>1.5*f2(x),teal,0,4,'9 7')}
          {g.cursor(u,1.5*f2(u),teal)}
        </>}
        {label(360,88,s>=2?'实线　u⁴ exp(−u²)　　 虚线　1.5 u² exp(−u²)':s?'u⁴ exp(−u²)':'u² exp(−u²)',ink,23)}
        {foot(s>=2?'两条曲线在整个正半轴上的积分相等':'阴影只积到当前上限')}
      </>
    },
  },
  'td-c02-s03/20':{
    input:['速率箱宽 Δu',''],range:[.05,.5,.05],start:.5,marks:[.05,.2,.5],
    read:(h,s)=>s===0?'箱宽改变后，能认出峰的位置吗？':
      s===1?'峰 1，均值 1.128，方均根 1.225':
        '标准差约 0.476，当前箱宽 '+fmt(h),
    draw(h,s){
      const g=gas
      return <>
        {g.axes}{densityBins(h)}
        {s>=1&&<>
          {g.stroke(maxwell,ink)}
          {[1,mean,rms].map((u,i)=>{
            const c=[blue,teal,red][i]
            return <g key={u}>
              {line(g.X(u),g.Y(maxwell(u)),g.X(u),391,c,3.5,i===1?'9 5':i===2?'3 6':undefined)}
              {dot(g.X(u),g.Y(maxwell(u)),6,c)}
              {label(151+211*i,90,['峰位','平均速率','方均根速率'][i],c,24)}
            </g>
          })}
        </>}
        {s>=2&&<>
          {line(g.X(mean-sigma),136,g.X(mean+sigma),136,teal,4)}
          {dot(g.X(mean-sigma),136,6,teal)}{dot(g.X(mean+sigma),136,6,teal)}
        </>}
        {foot(s>=2?'上方绿线以均值为中心，左右各一个标准差':'柱高为每个箱中的平均概率密度')}
      </>
    },
  },
  'td-c02-s03/22':{
    input:['方均根速率','m/s'],range:[400,800,1],start:731,marks:[517,597,731],drag:reverse.drag,
    read:(v,s)=>s===0?'哪只温度槽更接近实测数据？':s===1?'氮气　摩尔质量 0.028 kg/mol':s===2?
      '反算 '+fmt(temperature(v))+' K，峰位约 '+Math.round(v/rms)+' m/s':
      '方均根推得 '+fmt(temperature(v))+' K，误作峰值则为 '+fmt(1.5*temperature(v))+' K',
    draw(v,s){
      const g=reverse
      return <>
        {g.axes}
        {[300,600].map(t=><g key={t}>
          {guide(113,g.Y(t),651,g.Y(t),teal)}
        </g>)}
        {s<2&&guide(g.X(v),95,g.X(v),391,blue)}
        {s>=2&&<>
          {g.stroke(temperature)}{g.cursor(v,temperature(v))}
          {s>=3&&<>
            {g.stroke(x=>1.5*temperature(x),red,400,800,'9 6')}
            {g.cursor(v,1.5*temperature(v),red)}
          </>}
        </>}
        {foot(s>=3?'蓝线按方均根反算　红虚线误用峰位公式':'两条绿虚线对应 300 K 和 600 K 的温度槽')}
      </>
    },
  },
  'td-c02-s03/32':{
    input:['温度比',''],range:[1,4,.05],start:2,marks:[1,2,4],
    read:(t,s)=>s===0?'对应区间变宽，密度该怎样变？':s===1?(t===1?'两次温度相同，横坐标不变':'横坐标伸长为原来的 '+fmt(sqrt(t))+' 倍'):
      s===2?'对应两段的概率均为 '+percent(integral(maxwell,.8,1.2)):
        '峰位比 '+fmt(sqrt(t))+'，峰高比 '+fmt(1/sqrt(t)),
    draw(t,s){
      const g=rescale,k=sqrt(t),hot=(x:number)=>maxwell(x/k)/k
      return <>
        {g.axes}{g.area(maxwell,.8,1.2)}{g.stroke(maxwell)}
        {s>=1&&<>
          {line(g.X(k*.8),382,g.X(k*1.2),382,teal,7)}
          {guide(g.X(k),g.Y(.92),g.X(k),391,teal)}
        </>}
        {s>=2&&<>
          {g.area(hot,.8*k,1.2*k,teal)}
          {g.stroke(hot,teal,0,6,'9 7')}
        </>}
        {s>=3&&<>
          {g.cursor(1,maxwell(1))}{g.cursor(k,hot(k),teal)}
        </>}
        {s===0&&label(484,156,'温度比 '+fmt(t),teal,26)}
        {foot(s<2?'原区间从峰位的 0.8 倍到 1.2 倍':'实线为原分布　虚线为变温后的分布')}
      </>
    },
  },
}

const component=chart({name:'水平分量 / (m/s)',ticks:[-1200,-600,0,600,1200]},
  {name:'密度 / (10⁻³ s/m)',ticks:[0,1,2,3]},{top:128})
const positive=chart({name:'水平分量 uₓ',ticks:[-3,-2,-1,0,1,2,3]},
  {name:'概率密度',ticks:[0,.2,.4,.6]})

function velocityCells(n:number){
  // Oblique projection. There are two representative points in each
  // elementary (10 m/s)^3 cell of the illustrated part of the sample.
  const w=n*100
  return <>
    {poly([[82,355],[82+w,355],[82+w,175],[82,175]],ice)}
    {poly([[82,175],[82+w,175],[194+w,103],[194,103]],mint)}
    {poly([[82+w,355],[194+w,283],[194+w,103],[82+w,175]],mint)}
    {repeat(5,i=>{
      const x=82+i*100,c=i<=n?blue:rule
      return <>
        {line(x,175,x,355,c,2)}{line(x,175,x+112,103,c,2)}
        {line(x,355,x+112,283,c,2,'6 6')}{line(x+112,283,x+112,103,c,2,'6 6')}
      </>
    })}
    {repeat(3,j=>{
      const dx=56*j,dy=36*j
      return <>
        {line(82+dx,175-dy,482+dx,175-dy,rule,2)}
        {line(82+dx,175-dy,82+w+dx,175-dy,blue,2)}
        {line(82,355-90*j,482,355-90*j,rule,2)}
        {line(82,355-90*j,82+w,355-90*j,blue,2)}
      </>
    })}
    {repeat(32,i=>{
      const a=Math.floor(i/8),b=(i>>2)&1,c=(i>>1)&1,d=i%2
      const x=82+100*(a+(d ? .65 : .24))+56*(b+.5)
      const y=355-90*(c+(d ? .55 : .39))-36*(b+.5)
      return dot(x,y,7.5,a<n?teal:rule)
    })}
    {line(82+w,355,194+w,283,blue,3)}
    {line(194+w,283,194+w,103,blue,3)}
    {measure(82,82+w,392,n*10+' m/s',blue,true)}
    {label(392,78,'深 20 m/s',teal,23)}
    {label(46,269,'20',blue,23)}
    {label(47,303,'m/s',blue,23)}
  </>
}

function candidateShape(a:number,s:number){
  const L=(z:number)=>66+63*z,H=(t:number)=>152-55*t
  const X=(x:number)=>538+65*x,Y=(t:number)=>s>=2?372-83*t:H(t)
  return <>
    {title('以固定速率作单位　比较系数 a 的符号')}
    {label(193,88,'对数比 ln[g(x)/g(0)]',ink,23)}
    {label(535,88,s>=2?'候选比值 g(x)/g(0)':'对数比 ln[g(x)/g(0)]',ink,23)}
    {arrow(L(0),H(-4),L(0),H(1),ink,2.5)}
    {arrow(L(0),H(0),L(4)+20,H(0),ink,2.5)}
    {line(L(0),H(0),L(4),H(-4*a),blue,4)}
    {label(42,H(0)+8,0,muted,23)}
    {label(42,H(-4)+8,'−4',muted,23)}
    {guide(L(4),H(-4*a),L(4),H(-4),blue)}
    {label(L(4),409,4,muted,23)}
    {label(175,411,'横轴 x²',muted,23)}
    {arrow(X(-2)-5,Y(0),X(2)+18,Y(0),ink,2.4)}
    {arrow(X(0),372,X(0),100,ink,2.4)}
    {curve(x=>[X(x),Y(s>=2?exp(-a*x*x):-a*x*x)],-2,2,teal,4)}
    {repeat(3,j=>label(X(2*j-2),409,fmt(2*j-2),muted,23))}
    {label(688,409,'x',muted,23)}
    {s===1&&<>
      {line(X(.5),Y(0),X(1.5),Y(-2*a),red,3)}
      {dot(X(1),Y(-a),7,red)}
    </>}
    {s>=2&&<>
      {guide(X(-2),Y(1),X(2),Y(1),rule)}
      {label(386,Y(1)+8,1,muted,23)}
      {dot(X(0),Y(1),7,teal)}
    </>}
    {foot(s===1?'红色切线在 x = 1 处，斜率为 '+fmt(-2*a):s>=2?'左图看斜率，右图看两端能否衰减':'左图横轴为平方，右图横轴保留正负')}
  </>
}

export const components:Sketches={
  'td-c02-s04/4':{
    input:['盒宽 Δvₓ','m/s'],range:[10,40,10],start:10,marks:[10,20,40],drag:along(0,40,82,482),
    read:(v,s)=>s===0?'深色点占全部 1000 个点的多少？':s===1?
      '盒中 '+.8*v+' 个点，体积 '+400*v+' (m/s)³':'估算的体密度为 2 × 10⁻⁶ (s/m)³',
    draw(v,s){
      return <>
        {title('局部样本示意　总共 1000 个速度点')}
        {velocityCells(v/10)}
        {foot(s===0?'改变盒宽，数盒中的深色点':s===1?'盒中点数占总体的 '+percent(.8*v/1000):
          s===2?'比例要除以宽、高、深的乘积':'只画局部　全部小盒的概率之和为 1')}
      </>
    },
  },
  'td-c02-s04/6':{
    input:['分量 uᵧ',''],range:[-1.5,1.5,.05],start:.75,marks:[-1.5,0,1.5],
    drag:(_x,y)=>(243-y)/104,
    read:(v,s)=>s===0?'固定 uₓ，改变 uᵧ 会怎样？':s===1?'P 的三个分量为 1、'+fmt(v)+'、0':
      s===2?'P、Q 的速率相同，约为 '+fmt(Math.hypot(1,v))+' vₚ':'分量独立时，改变 uᵧ 不改变横向对数导数',
    draw(v,s){
      const r=104*Math.hypot(1,v),x=239,y=243
      return <>
        {title('速度空间截面　P 点横分量为 1，第三分量为 0')}
        {arrow(26,y,455,y,muted,2.5)}
        {arrow(x,443,x,63,muted,2.5)}
        {label(449,y+33,'uₓ',muted,23)}
        {label(266,79,'uᵧ',muted,23)}
        {s>=2&&ring(x,y,r,teal,'none',2.5)}
        {s>=1&&<>
          {guide(x+104,y,x+104,y-104*v,blue)}
          {guide(x,y-104*v,x+104,y-104*v,blue)}
        </>}
        {arrow(x,y,x+104,y-104*v,blue,5)}
        {dot(x+104,y-104*v,8,blue)}
        {label(x+131,y-104*v+8,'P',blue,24)}
        {s>=2&&<>
          {arrow(x,y,x-r,y,teal,4)}
          {dot(x-r,y,8,teal)}
          {label(x-r,y-18,'Q',teal,24)}
        </>}
        {label(580,158,'P 的分量',ink,25)}
        {label(580,213,'(1, '+fmt(v)+', 0)',blue,24)}
        {s>=2&&<>
          {label(580,296,'Q 的分量',ink,25)}
          {label(580,351,'(−'+fmt(r/104)+', 0, 0)',teal,24)}
        </>}
        {foot(s>=2?'各向同性时，同一圆上的点有相同体密度':'拖动蓝点，只改变竖直分量')}
      </>
    },
  },
  'td-c02-s04/8':{
    input:['试取系数 a',''],range:[-.25,1,.05],start:.5,marks:[-.25,0,.5],
    read:(a,s)=>s===0?'左图斜率 '+fmt(-a)+'，右图形状如何？':
      s===1?'在 x = 1 处斜率为 '+fmt(-2*a):s===2?'右图在 x = ±2 处均为 '+fmt(exp(-4*a)):
        a>0?'两侧都衰减，积分有限':a===0?'高度恒定，积分发散':'两侧都升高，积分发散',
    draw:candidateShape,
  },
  'td-c02-s04/10':{
    input:['速率尺度 1/√a','m/s'],range:[200,600,10],start:400,marks:[200,400,600],
    read:(p,s)=>s===0?'若只积正半轴，漏了哪一部分？':s===1?'全轴归一，峰高 '+fmt(1000*gauss(0)/p)+' × 10⁻³ s/m':
      s===2?'分量二阶矩 '+p*p/2+' m²/s²':'同种气体，温度与速率尺度的平方成正比',
    draw(p,s){
      const g=component,f=(x:number)=>1000*gauss(x/p)/p,w=p/sqrt(2)
      return <>
        {g.axes}
        {g.area(f,0,1200)}
        {s>=1&&g.area(f,-1200,0,teal)}
        {g.stroke(f)}
        {guide(g.X(0),128,g.X(0),391,muted)}
        {s>=2&&<>
          {line(g.X(-w),100,g.X(w),100,teal,5)}
          {dot(g.X(-w),100,7,teal)}{dot(g.X(w),100,7,teal)}
        </>}
        {foot(s===0?'阴影只取正向分量':s===1?'曲线向两侧延伸，正负半轴各占一半':'绿线端点标出负、正一个标准差')}
      </>
    },
  },
  'td-c02-s04/13':{
    input:['上限 a',''],range:[0,3,.01],start:2,marks:[.5,1,2],drag:positive.drag,
    read:(a,s)=>s===0?'正方向接收窗有多宽？':s===1?'密度在整个实轴上归一':s===2?'从零开始积，不能补上左半边':
      '接收概率约 '+(100*integral(gauss,0,a)).toFixed(3)+'%',
    draw(a,s){
      const g=positive
      return <>
        {g.axes}
        {s===0?<>{line(g.X(0),374,g.X(a),374,blue,8)}
          {guide(g.X(0),g.Y(.6),g.X(0),g.Y(0),muted)}
          {guide(g.X(a),g.Y(.6),g.X(a),g.Y(0),blue)}</>:<>
          {g.stroke(gauss)}{g.area(gauss,0,a)}{g.cursor(a,gauss(a))}
          {guide(g.X(0),g.Y(.6),g.X(0),g.Y(0),muted)}
          {s>=3&&g.area(gauss,a,3,red)}
        </>}
        {foot(s>=3?(a?'蓝色为接收区域，右侧余尾未计入':'上限为零，接收窗为空'):'只接收正分量　从 0 到 '+fmt(a))}
      </>
    },
  },
  'td-c02-s04/15':{
    input:['极角上限','°'],range:[0,180,1],start:90,at:{1:180,2:180,3:180,4:180},marks:[0,90,180],
    drag:(x,y)=>x<389?Math.atan2(abs(x-196),245-y)/deg:(x-425)*180/235,
    read:(d,s)=>s===0?'沿球面从北极扫向南极':s===1?'方位角绕一整周，极角取至 '+d+'°':
      s===2?'扫过的立体角为 '+fmt(2*(1-cos(d*deg)))+'π sr':
        '各向同性时，同速率入选比例 '+percent((1-cos(d*deg))/2),
    draw(d,s){
      const t=d*deg,x=196,y=245,r=152,w=r*sin(t),Y=y-r*cos(t)
      return <>
        {title('固定速率　每个极角都绕一整周')}
        {ring(x,y,r,muted,'white',2.5)}
        {d===180?ring(x,y,r,blue,ice,2.5):d>0&&
          <path d={'M'+(x-w)+' '+Y+' A152 152 0 '+(d>90?1:0)+' 1 '+(x+w)+' '+Y+' Z'} fill={ice} stroke={blue} strokeWidth={2.5}/>}
        {line(x,y-r,x,y+r,muted,2,'7 7')}
        {line(x-w,Y,x+w,Y,teal,4)}
        {arrow(x,y,x+w,Y,blue,4)}{dot(x+w,Y,7,blue)}
        {label(x,439,'球面正投影',ink,24)}
        {label(543,112,'极角 θ',ink,25)}
        {arrow(425,351,425,140,ink,2.5)}{arrow(425,351,686,351,ink,2.5)}
        {repeat(3,i=>label(425+117.5*i,390,i*90+'°',muted,23))}
        {s>=1&&<>
          <path fill={mint} d={'M425 351 '+Array.from({length:121},(_,i)=>
            'L'+(425+235*d/180*i/120)+' '+(351-155*sin(t*i/120))).join(' ')+' L'+(425+235*d/180)+' 351Z'}/>
          {curve(a=>[425+235*a/PI,351-155*sin(a)],0,PI,teal,4)}
          {label(529,166,'sin θ',teal,24)}
        </>}
        {guide(425+235*d/180,186,425+235*d/180,351,blue)}
        {foot(s>=2?'球面上等宽的极角带，在赤道附近面积最大':'分清球面面积和投影面积')}
      </>
    },
  },
}
