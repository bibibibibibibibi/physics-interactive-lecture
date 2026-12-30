import {
  PI, abs, arc, arrow, asin, atan2, blue, clamp, cos, curve, dot, guide, ink, label, line,
  measure, muted, num, path, rect, red, repeat, ring, rule, sin, teal, trace, type Point,
} from '../teaching/figures/kit'
import { along, degree } from './graphs'
import type { Sketches } from './sketch'

// Spatial frequencies are cycles, not radians. Taking the residual before
// dividing gives the coherent limit at every integer, including order zero.
const sinc=(u:number)=>abs(u)<1e-12 ? 1 : sin(PI*u)/(PI*u)
export function fringe(n:number,u:number) {
  const x=u-Math.round(u)
  return (sinc(n*x)/sinc(x))**2
}
const signed=(v:number)=>v>0?'+'+num(v):num(v)
const degrees=(v:number)=>num(v/degree,3)+'°'
const ratio=(m:number)=>m/3.5
const amplitude=(m:number,k:number)=>abs(sinc(m/k))
const missing=(m:number,k:number)=>m!==0 && abs(m/k-Math.round(m/k))<1e-9
const slitLabels=['原条件','增加缝数','减小缝距','加宽狭缝']
const configs=[[6,6,2],[12,6,2],[6,3,2],[6,6,4]]
const choices=[0,1,2,3]

// First draw each unit vector at its own origin. Then translate the same
// vectors head to tail. A parallel dimension line is used at small phase
// steps so the sum does not conceal the four equal contributions.
export function phasors(phase:number) {
  const a=phase*degree
  const points:Point[]=[[0,0]]
  for(let i=0;i<4;i++){
    const [x,y]=points[i]
    points.push([x+cos(a*i),y-sin(a*i)])
  }
  return points
}
function fourFields(phase:number,step:number) {
  const p=phasors(phase)
  const xs=p.map(([x])=>x),ys=p.map(([,y])=>y)
  const x0=360-57*(Math.min(...xs)+Math.max(...xs))
  const y0=250-57*(Math.min(...ys)+Math.max(...ys))
  const X=(i:number)=>x0+114*p[i][0],Y=(i:number)=>y0+114*p[i][1]
  const a=phase*degree
  return <>
    {label(35,43,'四缝等幅',ink,27,'start')}
    {label(685,43,'相邻转角  2β = '+phase+'°',blue,26,'end')}
    {step===0 ? repeat(4,i=>{
      const x=100+172*i,y=261
      return <>
        {ring(x,y,70,rule,'white',2)}
        {guide(x-69,y,x+69,y,rule)}
        {arc(x,y,31,0,a*i,teal,3)}
        {dot(x,y,5,ink)}
        {arrow(x,y,x+70*cos(i*a),y-70*sin(i*a),blue,5,18)}
        {label(x,379,'第 '+(i+1)+' 缝',ink,24)}
      </>
    }) : <>
      {repeat(4,i=><>
        {arrow(X(i),Y(i),X(i+1),Y(i+1),blue,5.5,20)}
        {dot(X(i),Y(i),4.2,blue,blue,0)}
      </>)}
      {step>=2 && (phase===90 ? ring(X(0),Y(0),12,red,'none',4) :
        phase<=18 ? <>
          {guide(X(0),Y(0)+7,X(0),Y(0)+50)}
          {guide(X(4),Y(4)+7,X(4),Y(4)+50)}
          {arrow(X(0),Y(0)+45,X(4),Y(4)+45,red,5.8,21)}
        </> : arrow(X(0),Y(0),X(4),Y(4),red,5.8,21))}
      {dot(X(0),Y(0),6.5,ink)}
    </>}
    {label(360,471,step===0?'以第一缝为相位零点':step===1?'只平移箭头，保留原来的方向和长度':
      phase===90?'首尾重合，合场为零':(phase<=18?'红箭头已平移　':'红色合场　')+'|E₄| / |E₁| = '+num(4*Math.sqrt(fringe(4,phase/360))),step<2?muted:red,25)}
  </>
}

// A common pair of axes for a point-by-point comparison of two line shapes.
// When separation is taught, u is the angular offset in units of the first
// minimum. At the normalisation question u is d sinθ/λ measured from m=0.
function comparison(value:number,step:number,resolution:boolean) {
  const [lo,hi]=resolution ? [-2,4] : [-.06,.06]
  const X=(u:number)=>80+570*(u-lo)/(hi-lo)
  const Y=(y:number)=>383-234*y
  const f=(u:number)=>resolution?sinc(u)**2:fringe(20,u)
  const g=(u:number)=>resolution?sinc(u-2*value)**2:fringe(80,u)
  const ticks=resolution?[-2,-1,0,1,2,3,4]:[-.06,-.03,0,.03,.06]
  return <>
    {label(47,38,'各自主峰归一为 1',ink,25,'start')}
    {label(384,38,resolution?'━  谱线 1':'━  20 缝',blue,24,'start')}
    {label(555,38,resolution?'┄  谱线 2':'┄  80 缝',teal,24,'start')}
    {resolution&&label(688,84,'500 nm　一级　N = 1 000',muted,22,'end')}
    {resolution&&step>=1&&<>
      {guide(X(0),83,X(0),383,blue)}
      {guide(X(2*value),83,X(2*value),383,teal)}
      {value>0&&measure(X(0),X(2*value),105,'Δθ',ink)}
    </>}
    {[0,.5,1].map(t=><g key={t}>
      {line(80,Y(t),650,Y(t),rule,1.8,'6 7')}
      {label(64,Y(t)+8,t,muted,23,'end')}
    </g>)}
    {arrow(80,383,80,100,ink,2.7,15)}{arrow(80,383,683,383,ink,2.7,15)}
    {ticks.map(t=><g key={t}>
      {line(X(t),383,X(t),391,ink,2)}
      {label(X(t),429,num(t),muted,22)}
    </g>)}
    {curve(t=>[X(t),Y(f(t))],lo,hi,blue,4.4,480)}
    {path(trace(t=>[X(t),Y(g(t))],lo,hi,480),teal,4.5,'none','10 7')}
    {resolution ? <>
      {step>=2&&<>
        {dot(X(-1),383,8,blue)}
        {guide(X(-1),105,X(-1),375,blue)}
        {measure(X(-1),X(0),105,'δθ',blue)}
        {step>=3&&dot(X(1),383,7,blue)}
      </>}
      {dot(X(0),Y(1),8,blue)}
      {dot(X(2*value),Y(1),6,teal)}
      {label(365,473,'相对第一条谱线的角偏移 / δθ',ink,25)}
    </> : <>
      {guide(X(value),127,X(value),383,red)}
      {dot(X(value),Y(f(value)),9,blue)}
      {dot(X(value),Y(g(value)),6,teal)}
      {label(365,473,'相对零级的偏移  d sin θ / λ',ink,25)}
    </>}
  </>
}

export const gratingSketches:Sketches={
  'sp6/7':{
    input:['级次 m',''],range:[-4,4,1],start:1,at:{3:-2,4:4},marks:[-4,-3,-1,0,1,2,3,4],format:signed,
    drag:(x,y)=>clamp(3.5*sin(atan2(251-y,Math.max(0,x-237))),-3,3),
    draw(m,step){
      const a=ratio(m), valid=abs(a)<=1
      return <>
        {label(35,42,'正入射　d = 3.5λ',ink,25,'start')}
        {repeat(5,i=><>
          {arrow(45,119+66*i,212,119+66*i,muted,3.4,17)}
          {rect(230,63+66*i,14,46,ink)}
        </>)}
        {rect(230,393,14,46,ink)}
        {guide(237,251,661,251)}
        {arc(237,251,146,-PI/2,PI/2,rule,2.4)}
        {repeat(7,i=>{
          const n=i-3,t=asin(ratio(n))
          if(n!==m&&step<2)return null
          const c=n===m?blue:muted
          return <>
            {arrow(237,251,237+171*cos(t),251-171*sin(t),n===m?blue:rule,n===m?5.5:3,18)}
            {label(237+205*cos(t),259-205*sin(t),signed(n),c,24)}
          </>
        })}
        {valid&&arc(237,251,88,0,asin(a),red,4)}
        {dot(237,251,6,ink)}
        {label(667,235,'法线',muted,24,'end')}
        {label(39,477,'m = '+signed(m),blue,26,'start')}
        {label(683,477,step===0?'同相需要怎样的相位差？':step===1?'所需相位差  '+signed(2*m)+'π':valid?
          'sin θ = '+num(a,3)+'　θ ≈ '+degrees(asin(a)):'|mλ / d| > 1，无此方向',valid?teal:red,25,'end')}
      </>
    },
    read:(m,s)=>s===0?'选定一个级次，寻找同相方向':s===1?'同相要求相邻两缝的光程差为 '+signed(m)+'λ':
      abs(ratio(m))>1?'试着把 |m| 减小一级':m===0?'零级沿法线出射':'正负级次关于法线对称',
  },
  'sp6/8':{
    input:['相邻相位差 2β','°'],range:[0,90,1],start:45,at:{3:60,4:0},marks:[0,30,45,60,90],
    draw:fourFields,
    read:(v,s)=>s===0?'四个箭头的长度都取 1':s===1?'从第一支箭的起点看到最后一支的终点':
      s===2?'转过相同的角度，对应乘同一个公比 q':(v===0?'四缝同相，':'')+'干涉因子 F₄ = '+num(16*fringe(4,v/360)),
  },
  'sp6/9':{
    input:['缝数 N',''],range:[2,12,1],start:5,at:{3:10,4:5},marks:[2,3,5,8,10,12],
    draw(n,s){
      const X=(x:number)=>82+562*x, Y=(f:number)=>376-243*f
      return <>
        {label(46,40,'相对主峰强度',ink,27,'start')}
        {label(685,40,'零级与正一级之间',muted,24,'end')}
        {line(82,Y(1),644,Y(1),rule,1.8,'6 6')}
        {arrow(82,376,82,78,ink,2.7,16)}{arrow(82,376,680,376,ink,2.7,16)}
        {[0,.5,1].map(t=><g key={t}>
          {label(62,Y(t)+8,t,muted,23,'end')}
          {line(82,Y(t),90,Y(t),ink,2.3)}
          {line(X(t),376,X(t),384,ink,2.3)}
          {label(X(t),413,t,muted,24)}
        </g>)}
        {curve(t=>[X(t),Y(fringe(n,t))],0,1,blue,4.6,n*64)}
        {s>=1&&<>
          {guide(X(1/n),111,X(1/n),371,teal)}
          {line(82,132,82,101,teal,2)}
          {line(X(1/n),102,X(1/n),122,teal,2)}
          {arrow(X(.5/n),112,82,112,teal,2,13)}{arrow(X(.5/n),112,X(1/n),112,teal,2,13)}
          {label(Math.max(128,(82+X(1/n))/2),98,'1/'+n,teal,25)}
          {repeat(s>=4?n-1:1,i=>dot(X((i+1)/n),376,7,i?red:teal))}
        </>}
        {label(360,473,'d sin θ / λ',ink,26)}
      </>
    },
    read:(n,s)=>s===0?'把主峰高度定为 1，只比较形状':s===1?'从零级到第一暗点，β 增加 π / '+n:
      s===2?'两方向的正弦之差为 λ / ('+n+'d)':s===3?'取 d = 4λ，零级角半宽约 '+num(1/(4*n),3)+' rad':
      '两峰之间有 '+(n-1)+' 个暗点、'+(n-2)+' 个次极大',
  },
  'sp6/10':{
    input:['偏移 d sin θ / λ',''],range:[-.06,.06,.0005],start:.01,at:{2:0,3:.0125},marks:[0,.0125,.025,.05],
    drag:along(-.06,.06,80,650),
    draw:(x,s)=>comparison(x,s,false),
    read:(x,s)=>s===2?'先读纵轴，再选择':s>=3?'原来的峰高要用各自的归一化因子复原':
      '20 缝读数 '+num(fringe(20,x),3)+'　80 缝读数 '+num(fringe(80,x),3),
  },
  'sp6/12':{
    input:['缝距与缝宽之比 d/a',''],range:[2,4,.1],start:3,marks:[2,2.5,3,3.5,4],
    draw(k,s){
      const X=(m:number)=>90+80*m,Y=(f:number)=>380-255*f
      return <>
        {label(40,41,s===1?'同相方向':s===0?'主级次的相对场幅':'|E₁(θ)| / |E₁(0)|',ink,26,'start')}
        {label(675,41,'d = 8λ　正入射',muted,24,'end')}
        {arrow(90,380,90,79,ink,2.6,15)}
        {arrow(88,380,683,380,ink,2.6,15)}
        {s!==1&&[0,.5,1].map(t=><g key={t}>
          {label(72,Y(t)+8,t,muted,23,'end')}
          {line(90,Y(t),665,Y(t),rule,1.6,'6 6')}
        </g>)}
        {s>=2&&curve(m=>[X(m),Y(amplitude(m,k))],0,7.25,teal,4.3,580)}
        {repeat(8,m=>{
          const gone=missing(m,k)
          const y=Y(s===1?1:amplitude(m,k))
          return <>
            {s===1?guide(X(m),126,X(m),380,blue):line(X(m),y,X(m),380,blue,5.7)}
            {gone&&s>=3 ? <>
              {line(X(m)-9,371,X(m)+9,389,red,4.5)}
              {line(X(m)-9,389,X(m)+9,371,red,4.5)}
            </> : dot(X(m),y,8,blue)}
            {label(X(m),417,m,gone&&s>=3?red:ink,25)}
          </>
        })}
        {label(360,474,'光栅级次 m',muted,24)}
      </>
    },
    read(k,s){
      const empty=Array.from({length:7},(_,i)=>i+1).filter(m=>missing(m,k))
      if(s===0)return '改变缝宽，哪些蓝点会降到零？'
      if(s===1)return '每条虚线标出一个缝间同相的方向'
      if(s===2)return '绿色包络第一次为零时，横坐标为 '+num(k)
      return empty.length ? '图中缺级出现在 m = '+empty.join('、') : '图中 1 至 7 级都没有恰好缺失'
    },
  },
  'sp6/15':{
    input:['一级衍射角 θ','°'],range:[10,36,1],start:24,marks:[12,18,24,30,36],
    drag:(x,y,previous)=>{
      const dx=Math.max(0,x-155)
      // For 10°–36° the top ray ends before x=451. At those
      // abscissas the bottom ray always lies well below y=150.
      const slit=y<150&&x<=460?119:395
      return Math.hypot(dx,slit-y)<5?previous:atan2(slit-y,dx)/degree
    },
    draw(theta,s){
      const a=degree*theta,d=276,h=d*sin(a),dx=cos(a),dy=-sin(a)
      const x=155, y=395, X=x+h*dx, Y=y+h*dy
      return <>
        {label(40,40,'给定间距  d = 1.6 μm',ink,26,'start')}
        {label(683,40,'一级　m = 1',blue,26,'end')}
        {repeat(2,i=>{
          const v=y-i*d
          const length=i?Math.min(430,52/sin(a)):514
          return <>
            {guide(87,v,x,v)}
            {line(100,v-10,100,v+10,muted,2)}
            {arrow(x,v,x+length*dx,v+length*dy,blue,4.7,19)}
            {dot(x,v,7,ink)}
          </>
        })}
        {line(x,y-d,x,y,rule,3)}
        {arrow(100,y-d/2,100,y,muted,2.5,14)}
        {arrow(100,y-d/2,100,y-d,muted,2.5,14)}
        {label(73,y-d/2+8,'d',muted,30)}
        {guide(x,y,673,y)}
        {arc(x,y,206,0,a,blue,3)}
        {label(x+243*cos(a/2),y-243*sin(a/2)+8,theta+'°',blue,25)}
        {s>=1&&<>
          {guide(x,y-d,X,Y,teal)}
          {line(X,Y,x,y,red,6.8)}
          {path('M'+(X-16*dx)+' '+(Y-16*dy)+'l'+(16*dy)+' '+(-16*dx)+'l'+(16*dx)+' '+(16*dy),teal,2.6)}
          {dot(X,Y,6,red)}
          {label(425,117,s>=2?'红段  d sin θ':'红段为光程差',red,26)}
        </>}
        {label(364,470,s>=3?'λ ≈ '+Math.round(1600*sin(a))+' nm':s>=2?'sin θ ≈ '+num(sin(a),4):'转动蓝色出射方向，角度由法线起量',s>=2?teal:ink,26)}
      </>
    },
    read:(theta,s)=>s<2?(s===0?'把两缝视为等相位的光源':'作垂线，检查红色光程差和角度的关系'):
      s===2?'先换算间距，1.6 μm = 1 600 nm':s===3?'用 1 600 nm 乘以 sin '+theta+'°':'复核  λ / d ≈ '+num(sin(theta*degree),3)+' < 1',
  },
  'sp6/16':{
    input:['刻纹间距 d','μm'],range:[.4,2,.01],start:1.6,at:{1:1.2,2:1,3:1,4:.65},marks:[1.6,1,.8,.65,.55],
    draw(d,s){
      const gap=119*d, y=247, x=420
      const f=.65/d
      const a=asin(clamp(f,0,1))
      return <>
        {label(30,41,'相邻两缝',ink,25,'start')}
        {label(683,41,'λ = 650 nm　m = ±1',ink,25,'end')}
        {rect(203,76,17,342,ink)}
        {[-1,1].map(n=><g key={n}>
          {rect(199,y+n*gap/2-6,25,12,'white')}
          {arrow(41,y+n*gap/2,190,y+n*gap/2,blue,4.5,16)}
          {guide(220,y+n*gap/2,260,y+n*gap/2)}
          {arrow(254,y,254,y+n*gap/2,muted,2.5,13)}
        </g>)}
        {label(278,y+8,'d',muted,26)}
        {guide(x,y,690,y)}
        {arc(x,y,153,-PI/2,PI/2,rule,2.5)}
        {label(689,y+9,'法线',muted,23,'end')}
        {s<3 ? <>
          {label(x+102,y-51,'+1 级？',blue,26)}
          {label(x+102,y+64,'−1 级？',blue,26)}
        </> : f<=1 ? [-1,1].map(n=><g key={n}>
          {arrow(x,y,x+150*cos(a),y-150*n*sin(a),blue,5,18)}
          {arc(x,y,78,0,n*a,teal,3.4)}
          {label(x+179*cos(a),y-179*n*sin(a)+8,signed(n),blue,23)}
        </g>) : label(x+83,y-73,'无实角',red,25)}
        {dot(x,y,7,ink)}
        {label(360,474,s<3?'先预测，再用光栅方程检查':f>1?'λ / d ≈ '+num(f,3)+' > 1':
          f===1?'|θ| = 90°，恰在掠射边界':'|θ| ≈ '+degrees(a),s<3?muted:f>1?red:teal,25)}
      </>
    },
    read:(d,s)=>s<3?'保持波长和级次不变，只调左图间距':d<.65?'零级仍沿法线，正负一级已不可达':
      d===.65?'边界射线不能落到正前方的屏上':'正负一级与法线的夹角大小相等',
  },
  'sp6/18':{
    input:['波长差 Δλ','nm'],range:[0,1,.025],start:.35,at:{2:.4,3:.5,4:.75},marks:[0,.25,.5,.75,1],
    drag:along(0,1,270,460),
    draw:(x,s)=>comparison(x,s,true),
    read:(x,s)=>s===0?'取大缝数近似，分别画出两条谱线的形状':s===1?'增大波长差，看两个峰顶的角间距':
      s===2?'蓝色峰顶到左侧第一暗点是单峰半宽':
        'Δθ / δθ ≈ '+num(2*x)+'，'+(x<.5?'小于瑞利间隔':x===.5?'达到瑞利间隔':'大于瑞利间隔'),
  },
  'sp6/21':{
    input:['对照条件',''],range:[0,3,1],start:0,at:{1:2,2:1,3:3,4:0},marks:choices,
    format:i=>slitLabels[i],
    draw(i,s){
      const [n,d,a]=configs[i]
      const X=(u:number)=>361+426*u,Y=(f:number)=>369-245*f
      const strength=(u:number)=>fringe(n,d*u)*sinc(a*u)**2
      return <>
        {label(37,41,'I / I(0)',ink,26,'start')}
        {label(682,41,'N = '+n+'　d = '+d+'λ　a = '+a+'λ',ink,25,'end')}
        {arrow(77,370,77,85,ink,2.5,15)}
        {arrow(77,369,681,369,ink,2.5,15)}
        {[0,.5,1].map(f=><g key={f}>
          {line(77,Y(f),645,Y(f),rule,1.6,'7 6')}
          {label(63,Y(f)+7,f,muted,23,'end')}
        </g>)}
        {repeat(7,j=>{
          const u=(j-3)/6
          return <>
            {line(X(u),369,X(u),376,ink,2)}
            {label(X(u),406,num(u,2),muted,23)}
          </>
        })}
        {s===1&&repeat(2*d+1,j=>{
          const m=j-d
          return abs(m/d)<=2/3&&guide(X(m/d),124,X(m/d),369,rule)
        })}
        {s>=3&&path(trace(u=>[X(u),Y(sinc(a*u)**2)],-2/3,2/3,480),teal,3.7,'none','9 6')}
        {curve(u=>[X(u),Y(strength(u))],-2/3,2/3,blue,4,1728)}
        {label(680,466,'sin θ',ink,26,'end')}
        {s>=3&&label(42,466,'┄  单缝包络',teal,24,'start')}
      </>
    },
    read:(i,s)=>s===0?'对照原条件，每次只改变一个量':[
      '各图用各自的中央强度归一化','受照缝数加倍，第一暗点向主峰靠近',
      '缝距减半，正弦坐标上的级间距加倍','缝宽加倍，包络的第一个零点移到 0.25',
    ][i],
  },
}
