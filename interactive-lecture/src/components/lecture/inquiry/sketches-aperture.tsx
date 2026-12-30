import {
  PI, abs, arc, arrow, atan2, blue, cos, curve, dot, guide, ice, ink, label, line, measure,
  muted, num, path, poly, rect, red, repeat, ring, rule, sin, teal, trace,
} from '../teaching/figures/kit'
import { along, degree } from './graphs'
import { airy, airyZero, circularField } from './pilots'
import type { Sketches } from './sketch'

// The ring average J0 is evaluated before summing over radii. Here
// |v| ≤ 2u₁. The alternating series converges quickly on that interval.
export function ringField(v:number) {
  let sum=1,term=1
  for(let j=1;j<=48;j++){
    term*=-v*v/(4*j*j)
    sum+=term
    if(abs(term)<1e-16)break
  }
  return sum
}
const modes=['原仪器','目镜倍率加倍','物镜直径加倍']
const lightsAngle=1.22*550e-6/.005 // mrad
const maxKm=1.5/lightsAngle
const relative=(x:number)=>num(x,3)+' 倍'
const coloured=(x:number)=>x<0?red:blue
const objectX=(l:number)=>211+.73*l

// The scale x is displayed angle divided by the original first minimum.
// Raising M moves each image and widens its disk on this same scale.
// Raising D narrows the disk only. The two stars are mutually incoherent.
export function pairProfile(x:number,separation:number,magnification=1,diameter=1) {
  const u=x/magnification,k=airyZero*diameter
  return [airy(k*(u+separation/2)),airy(k*(u-separation/2))]
}
function twoStars(c:number,M:number,D:number,both:boolean){
  const X=(x:number)=>367+142*x,Y=(a:number)=>384-131*a
  const h=c*M/2,r=M/D
  const first=(x:number)=>pairProfile(x,c,M,D)[0]
  const second=(x:number)=>pairProfile(x,c,M,D)[1]
  return <>
    {label(42,40,'I / I₀',ink,26,'start')}
    {label(674,40,both?'等强、非相干双点':'先画左侧点源的像',ink,25,'end')}
    {[0,1,2].map(y=><g key={y}>
      {line(83,Y(y),651,Y(y),rule,1.5,'6 6')}
      {label(59,Y(y)+8,y,muted,23,'end')}
    </g>)}
    {arrow(83,384,83,79,ink,2.7,16)}{arrow(82,384,679,384,ink,2.7,16)}
    {guide(X(-h),98,X(-h),384)}
    {guide(X(h),98,X(h),384)}
    {measure(X(-h),X(h),105,'两中心',ink)}
    {repeat(5,i=><>
      {line(X(i-2),384,X(i-2),392,ink,2)}
      {label(X(i-2),420,num(i-2),muted,23)}
    </>)}
    {both&&curve(x=>[X(x),Y(first(x)+second(x))],-2,2,blue,5.4,360)}
    {path(trace(x=>[X(x),Y(first(x))],-2,2,360),teal,4,'none',both?'10 6':undefined)}
    {both&&path(trace(x=>[X(x),Y(second(x))],-2,2,360),'#764c98',4,'none','4 6')}
    {ring(X(-h+r),384,10,red,'white',4)}
    {label(41,475,'○ 左像第一暗环',red,23,'start')}
    {both&&label(345,475,'━ 总强度',blue,23)}
    {label(687,475,'视角 / 原角半径',ink,23,'end')}
  </>
}

function apertureView(u:number,s:number){
  const X=(x:number)=>389+x*281,Y=(f:number)=>290-144*f
  return <>
    {label(181,44,'将圆孔分成窄环',ink,26)}
    {label(528,44,s<2?'环上的平均场 J₀':'整个圆孔的归一化场',ink,24)}
    {repeat(26,i=>{
      const r=(i+.5)/26,j=ringField(r*u)
      return <circle cx={177} cy={243} r={r*143} fill="none" stroke={coloured(j)}
        strokeWidth={5.7} strokeOpacity={.07+.9*abs(j)}/>
    })}
    {ring(177,243,143,ink,'none',2.5)}
    {arrow(177,243,320,243,ink,2.6,13)}
    {dot(177,243,5.5,ink)}
    {label(241,226,'a',ink,25)}
    {label(108,437,'蓝　正',blue,23)}
    {label(248,437,'红　负',red,23)}
    {label(177,478,'色深表示环平均场的大小',muted,23)}
    {arrow(389,378,389,97,ink,2.7,15)}
    {arrow(388,290,696,290,ink,2.7,15)}
    {[0,1].map(y=><g key={y}>
      {line(389,Y(y),665,Y(y),rule,1.5,'6 7')}
      {label(377,Y(y)+8,y,muted,23,'end')}
    </g>)}
    {s<2 ? <>
      {curve(r=>[X(r),Y(ringField(r*u))],0,1,blue,4.6)}
      {dot(X(1),Y(ringField(u)),7,teal)}
      {label(528,420,'相对半径 r / a',muted,24)}
      {label(528,463,'孔边  J₀(u) ≈ '+num(ringField(u),3),teal,24)}
    </> : <>
      {guide(X(.5),110,X(.5),368,rule)}
      {guide(X(u/(2*airyZero)),112,X(u/(2*airyZero)),367,muted)}
      {curve(x=>[X(x),Y(circularField(2*airyZero*x))],0,1,blue,4.7)}
      {dot(X(u/(2*airyZero)),Y(circularField(u)),8,blue)}
      {s>=3&&<>
        {path(trace(x=>[X(x),Y(airy(2*airyZero*x))]),teal,3.7,'none','8 5')}
        {dot(X(u/(2*airyZero)),Y(airy(u)),6.3,teal)}
      </>}
      {label(528,405,'u / 第一零点',muted,24)}
      {label(530,466,s===2?'━  场振幅':'━  场振幅　┄  光强',blue,24)}
    </>}
    {[.5,1].map(f=><g key={f}>
      {line(X(f),290,X(f),300,ink,2)}
      {label(X(f),s<2?378:358,s<2?f:f*2,muted,23)}
    </g>)}
  </>
}

export const apertureSketches:Sketches={
  'sp5/7':{
    input:['孔内方位角 φ','°'],range:[0,360,1],start:42,at:{3:60},marks:[0,60,90,120,180,270,360],
    drag:(x,y)=>{const a=atan2(243-y,x-191)/degree;return a<0?a+360:a},
    draw(v,s){
      const a=v*degree,phase=-PI*cos(a),x=191+117*cos(a),y=243-117*sin(a)
      return <>
        {label(191,42,'正对孔面观察',ink,26)}
        {label(542,42,'单个子波的复振幅',ink,25)}
        {ring(191,243,156,ink,ice,3)}
        {ring(191,243,117,rule,'none',1.8)}
        {guide(35,243,347,243,muted)}
        {s>=2&&<>
          {guide(x,y,x,243,teal)}
          {line(191,243,x,243,teal,6)}
          {arc(191,243,42,0,a,blue,3)}
        </>}
        {line(191,243,x,y,blue,3.6)}
        {dot(191,243,6,ink)}
        {dot(x,y,9,red)}
        {label(191,452,s<2?'红点所在圆环 r = 0.75a':'横向投影  r cos φ',s<2?muted:teal,24)}
        {ring(542,243,119,rule,'white',2.5)}
        {guide(416,243,672,243,rule)}{guide(542,116,542,370,rule)}
        {arrow(542,243,661,243,muted,4.5,18)}
        {arrow(542,243,542+119*cos(phase),243-119*sin(phase),red,5,20)}
        {dot(542,243,6,ink)}
        {label(541,401,'灰色为孔心参考',muted,23)}
        {label(541,452,s<3?'取 r sin θ = λ / 2':'相位 −kΔℓ ≈ '+num(phase/PI,3)+'π',red,24)}
      </>
    },
    read:(v,s)=>s<2?'转动孔内的红点，观察右边相量的方向':'取 r sin θ = λ / 2，Δℓ / λ ≈ '+num(.5*cos(v*degree),3),
  },
  'sp5/8':{
    input:['u = ka sin θ',''],range:[0,2,.01],start:.8,at:{2:1,3:1.34},marks:[0,.62,1,1.34,1.83,2],
    format:f=>num(f*airyZero,5),
    draw:(f,s)=>apertureView(f*airyZero,s),
    read(f,s){
      const field=circularField(f*airyZero)
      if(s===0)return '在同一个圆环上取平均，再比较不同半径'
      if(s===1)return '孔边 v = u，孔心 v = 0'
      if(s===2)return '按各环面积加权，E / E(0) ≈ '+num(field,4)
      return '场振幅比 '+num(field,4)+'，强度比 '+num(field*field,4)
    },
  },
  'sp5/11':{
    input:['新屏距 / L',''],range:[1,2.5,.05],start:2,marks:[1,1.5,2,2.5],
    drag:along(1,2.5,310,610),
    draw(l,s){
      const x=110+l*200,y=240
      return <>
        {label(37,44,'同一圆孔、同一波长',ink,25,'start')}
        {label(685,44,'纵向放大示意',muted,23,'end')}
        {line(110,125,110,223,ink,8)}
        {line(110,257,110,355,ink,8)}
        {guide(51,y,684,y,muted)}
        {rect(302,86,16,308,'#c2d3e7')}
        {rect(x-5,86,10,308,teal)}
        {line(110,y,s>=2?x:310,y-51*(s>=2?l:1),blue,3.6)}
        {line(110,y,s>=2?x:310,y+51*(s>=2?l:1),blue,3.6)}
        {arc(110,240,94,0,atan2(51,200),blue,3.3)}
        {label(208,196,'θ₁',blue,25)}
        {dot(110,y,6.5,ink)}
        {dot(310,189,7,blue)}{dot(310,291,7,blue)}
        {s<2&&l>1&&label(x+33,211,'?',teal,32)}
        {s>=2&&<>
          {dot(x,240-51*l,7,teal)}
          {dot(x,240+51*l,7,teal)}
          {arrow(x+23,240,x+23,240-51*l,red,3.2,14)}
          {label(x+40,249-26*l,'r′',red,25,'start')}
        </>}
        {measure(110,x,432,'屏距 '+num(l)+'L',teal,true)}
        {label(37,247,'轴',ink,23)}
      </>
    },
    read:(l,s)=>s<2?'灰色为原屏，绿色为新屏。先预测暗环位置':'角半径不变，屏上半径为原来的 '+relative(l),
  },
  'sp5/15':{
    input:['物距 L','m'],range:[100,600,10],start:300,at:{1:400,2:400,3:600},marks:[100,200,400,600],
    drag:x=>(x-211)/.73,
    draw(l,s){
      const x=objectX(l),h=.16*l
      return <>
        {label(34,43,'同一台仪器',ink,26,'start')}
        {label(686,43,'小角度，纵向放大示意',muted,23,'end')}
        {guide(30,254,678,254,rule)}
        {line(211,120,211,226,ink,8)}{line(211,282,211,388,ink,8)}
        {label(211,107,'孔径',ink,23)}
        {poly([[211,254],[x,254-h],[x,254+h]],ice)}
        {line(211,254,x,254-h,blue,3.4)}
        {line(211,254,x,254+h,blue,3.4)}
        {line(x,254-h,x,254+h,teal,3.3)}
        {dot(x,254-h,8,teal)}{dot(x,254+h,8,teal)}
        {label(x,126,'物点',teal,24)}
        {s>=1&&<>
          {arc(211,254,59,-atan2(h,x-211),atan2(h,x-211),blue,3)}
          {label(316,189,'θₘᵢₙ',blue,24)}
        </>}
        {s>=2&&label(x+22,262,'d',teal,25,'start')}
        {measure(211,x,424,'L',ink,true)}
        {s===3&&<>
          {ring(96,254,47,blue,ice,3.6)}
          {dot(96,254,6,blue)}
          {arrow(96,254,143,254,red,3.5,13)}
          {label(119,235,'r₁',red,24)}
          {label(96,348,'像面亮斑',muted,23)}
        </>}
      </>
    },
    read:(l,s)=>s===0?'两点恰可分辨，改变物距，观察间距':s===1?'保持最小可分辨角为 0.10 mrad':
      'θₘᵢₙ = 0.10 mrad，dₘᵢₙ ≈ '+num(l/10)+' mm',
  },
  'sp5/16':{
    input:['仪器方案',''],range:[0,2,1],start:0,at:{2:2},marks:[0,1,2],format:i=>modes[i],
    draw(i,s){
      if(s>=2)return twoStars(.6,i===1?2:1,i===2?2:1,true)
      const h=i===2?130:65
      const objective=284
      return <>
        {label(36,43,'理想望远镜',ink,26,'start')}
        {label(680,43,'光轴示意，波长固定',muted,24,'end')}
        {guide(30,238,680,238)}
        {repeat(3,j=>arrow(50,238+(j-1)*h*.78,248,238+(j-1)*h*.78,blue,3.8,16))}
        <ellipse cx={objective} cy={238} rx={18} ry={h} fill={ice} stroke={blue} strokeWidth={3.5}/>
        {line(objective,238-h*.78,471,238,blue,3.5)}
        {line(objective,238+h*.78,471,238,blue,3.5)}
        {dot(471,238,6.5,teal)}
        {line(471,139,471,335,teal,3)}
        <ellipse cx={i===1?546:621} cy={238} rx={i===1?20:10} ry={61} fill={ice} stroke={teal} strokeWidth={3}/>
        {label(284,419,'物镜  '+(i===2?'2D':'D'),blue,25)}
        {label(471,387,'焦面',teal,24)}
        {label(i===1?546:621,462,'目镜  '+(i===1?'2M':'M'),teal,25)}
        {label(136,109,'轴上入射光',muted,23)}
      </>
    },
    read:(i,s)=>s<2?'比较三个方案，先找决定角宽度的量':'两星角距 / 暗环角半径 = '+(i===2?'1.2':'0.6'),
  },
  'sp5/17':{
    input:['观察距离 L','km'],range:[5,20,.1],start:8,at:{1:10,2:11.2,3:15},marks:[5,8,11.2,15,20],
    drag:along(5,20,108,645),
    draw(l,s){
      const X=(z:number)=>108+(z-5)*35.8,Y=(t:number)=>389-931*t
      return <>
        {label(48,42,'角度 / mrad',ink,26,'start')}
        {label(682,42,'灯距 1.5 m　只计衍射',muted,24,'end')}
        {[0,.1,.2,.3].map(v=><g key={v}>
          {line(108,Y(v),655,Y(v),rule,1.5,'7 6')}
          {label(87,Y(v)+8,v,muted,23,'end')}
        </g>)}
        {arrow(108,389,108,72,ink,2.7,15)}{arrow(108,389,685,389,ink,2.7,15)}
        {[5,10,15,20].map(z=><g key={z}>
          {line(X(z),389,X(z),398,ink,2)}
          {label(X(z),426,z,muted,23)}
        </g>)}
        {curve(z=>[X(z),Y(1.5/z)],5,20,blue,4.7)}
        {s>=1&&line(108,Y(lightsAngle),645,Y(lightsAngle),red,3.8,'10 5')}
        {s>=2&&<>
          {guide(X(maxKm),Y(lightsAngle),X(maxKm),389,red)}
          {ring(X(maxKm),Y(lightsAngle),12,red,'none',3.6)}
        </>}
        {guide(X(l),Y(1.5/l),X(l),389,teal)}
        {dot(X(l),Y(1.5/l),8.5,blue)}
        {label(55,479,'━ 两灯角距',blue,24,'start')}
        {s>=1&&label(341,479,'┄ 分辨门槛',red,24)}
        {label(682,479,'距离 / km',ink,24,'end')}
      </>
    },
    read:(l,s)=>s<2?'两灯角距约 '+num(1.5/l,4)+' mrad':
      s===2?'交点对应约 '+num(maxKm,3)+' km，仅为衍射估算':
        l===11.2?'交点约 11.18 km，11.2 km 处角距略低于门槛':
        '按理想判据，当前角距'+(l<=maxKm?'达到':'小于')+'分辨门槛',
  },
  'sp5/19':{
    input:['新孔径 / D',''],range:[1,3,.05],start:1,at:{2:2},marks:[1,1.5,2,2.5,3],
    draw(a,s){
      return <>
        {label(35,44,'同样的 1.0 mm 间距',ink,26,'start')}
        {label(684,44,'两图共用一个角度标尺',muted,23,'end')}
        {repeat(2,i=>{
          const y=156+212*i,h=i?50:100,r=i?100/a:100
          return <>
            {label(32,y-12,i?'距离 2L':'距离 L',ink,24,'start')}
            {label(32,y+29,i?'孔径 '+num(a)+'D':'孔径 D',muted,23,'start')}
            {line(207,y,666,y,rule,2.5)}
            {s>=2||!i?<>{ring(316,y,r,blue,ice,3)}
              {arrow(316,y,316+r,y,blue,3.3,14)}
            </>:label(318,y-59,'新暗环？',blue,24)}
            {dot(316,y,7.5,ink)}{dot(316+h,y,7.5,teal)}
            {label(647,y+8,i?(s===2?'角距减半':'新角距？'):'恰可分辨',i?teal:blue,24,'end')}
          </>
        })}
      </>
    },
    read:(a,s)=>s<2?'黑点与绿点是两个像的中心，蓝圈是第一暗环':
      '新角距 / 新暗环角半径 = '+num(a/2,3),
  },
  'sp5/20':{
    input:['波长 λ','nm'],range:[400,800,10],start:600,at:{1:450,2:600},marks:[400,500,600,700,800],
    draw(lambda,s){
      const X=(t:number)=>369+30*t,Y=(i:number)=>383-252*i
      const disk=(t:number)=>airy(PI*100*t/lambda)
      const pair=(t:number)=>cos(PI*200*t/lambda)**2
      return <>
        {label(42,38,'归一化响应',ink,24,'start')}
        {label(681,38,'━  均匀圆孔 D = 10 cm',blue,24,'end')}
        {s>=2&&label(681,83,'┄  双点接收器 B = 20 cm',teal,24,'end')}
        {arrow(69,383,69,85,ink,2.7,16)}{arrow(69,383,694,383,ink,2.7,16)}
        {[0,.5,1].map(i=><g key={i}>
          {line(69,Y(i),668,Y(i),rule,1.6,'6 8')}
          {label(53,Y(i)+8,i,muted,23,'end')}
        </g>)}
        {repeat(5,j=><>
          {line(X(5*j-10),383,X(5*j-10),392,ink,2)}
          {label(X(5*j-10),423,num(5*j-10),muted,23)}
        </>)}
        {s>=2&&path(trace(t=>[X(t),Y(pair(t))],-10,10,640),teal,3.6,'none','9 7')}
        {curve(t=>[X(t),Y(disk(t))],-10,10,blue,4.8,400)}
        {s===1&&dot(X(airyZero*lambda/(PI*100)),383,8,red)}
        {label(363,476,s>=2?'沿基线方向的角偏移 / μrad':'角偏移 / μrad',ink,24)}
      </>
    },
    read:(l,s)=>s<2?'圆孔第一暗环角半径约 '+num(airyZero*l/(PI*100),3)+' μrad':
      '两等权点接收器同相合成，条纹周期约 '+num(l/200,3)+' μrad',
  },
  'sp5/21':{
    input:['角距 / 暗环角半径',''],range:[.3,1.8,.025],start:1.3,at:{2:1,3:.6},marks:[.6,1,1.3,1.6],
    drag:(x,y,previous)=>abs(y-384)<23&&abs(x-(509-71*previous))<24?(509-x)/71:abs(x-367)/71,
    draw:(c,s)=>twoStars(c,1,1,s>=2),
    read:(c,s)=>s<2?'两条虚线指向两个物点，观察左像的第一暗环':
      c===1?'左像的第一暗环恰好通过右像中心':c<1?'两中心间距小于第一暗环半径':'两中心间距大于第一暗环半径',
  },
}
