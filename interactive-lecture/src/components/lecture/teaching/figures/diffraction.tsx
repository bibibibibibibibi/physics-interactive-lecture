import { type Model, blue, teal, red, ink, muted, rule, ice, PI, cos, sin, abs, deg, num, arrow, guide, line, label, curve, repeat, rect, dot, measure, arc, ring, path, trace } from './kit'

function hue(nm:number) {
  if(nm<440) return 274-(nm-380)*.58
  if(nm<490) return 239-(nm-440)*1.22
  if(nm<530) return 178-(nm-490)*1.55
  if(nm<580) return 116-(nm-530)*1.18
  return Math.max(0,57-(nm-580)*.95)
}
const sinc=(x:number)=>abs(x)<1e-12?1:sin(x)/x

// Normalized field 2 J1(u)/u. Precompute the circular-aperture integral
// by symmetric midpoint quadrature over the pupil, u <= 30 here.
function field(u:number) {
  let a=0
  for (let i=0;i<96;++i) {
    const t=PI*(i+.5)/192,c=cos(t)
    a+=c*c*cos(u*sin(t))
  }
  return a/48
}
const disk=Array.from({length:3201},(_,i)=>field(i/100)**2)
function airy(x:number,r:number) {
  const u=383.170597*abs(x)/r,i=Math.floor(u)
  return disk[i]+(disk[i+1]-disk[i])*(u-i)
}
const slitBands=repeat(2,i=>{
  const y=122+i*226
  return <>
    {label(360,y-80,i?'缝宽  0.50 mm':'缝宽  0.25 mm',i?teal:blue)}
    {rect(60,y-60,600,120,'#081e37')}
    {repeat(480,j=>{
      const x=(j+.5)/40-6
      return <g opacity={abs(sinc(PI*x/(i?1:2)))}>
        {line(360+x*50,y-60,360+x*50,y+60,'#90f9c5',1.53)}
      </g>
    })}
  </>
})
export const diffraction: Record<string,Partial<Model>> = {
  eyeDistance:{
    x:'物距 / cm',min:10,max:60,step:1,start:25,stops:[10,20,25,40,50,60],
    model:'理想瞳孔直径 3 mm，λ = 550 nm。图中角度放大，红色线段为物方刚好可分辨的距离。',
    presets:[[25,'25 cm'],[50,'50 cm']],drag:([x])=>(x-65)/9,
    draw:v=>{
      const x=65+9*v,h=1.75*v
      return <>
        {label(357,46,'固定分辨角，改变物距',ink,30)}
        {line(65,266,x,266,muted,2,'8 7')}{arc(65,266,83,-.192,.192,teal,5)}
        {line(65,266,x,266-h,blue,4)}{line(65,266,x,266+h,blue,4)}
        {line(x,266-h,x,266+h,red,5)}{dot(x,266-h,8,red)}{dot(x,266+h,8,red)}
        {dot(65,266,10,ink)}{label(65,322,'眼',ink)}
        {label(360,116,'物方间距  '+num(1.22*550e-9/.003*v*1e4,3)+' μm',red,30)}
        {measure(65,x,420,num(v)+' cm',muted,true)}
      </>
    },
  },
  thirdBand:{
    x:'真空波长 / nm',min:400,max:760,step:.1,start:400,stops:[400,450,500,512.8,513,650,760],
    model:'光栅每厘米 6500 条刻线，空气近似真空。仅按光栅方程跟踪正三级，未计入单缝包络。',
    presets:[[400,'紫端'],[512.8,'近掠射'],[513,'513 nm'],[760,'红端']],
    draw:l=>{
      const r=3*l*6500/1e7
      return <>
        {label(355,40,'三级要求的正弦值  '+num(r,6),ink)}
        {line(207,121,207,420,ink,6)}
        {repeat(11,i=>line(198,132+i*27,216,132+i*27,teal,3))}
        {arrow(45,362,201,362,muted,3)}
        {guide(207,362,653,362,muted)}
        {arc(207,362,247,0,PI/2,rule,3)}
        {r<=1&&<>
          {arc(207,362,73,0,Math.asin(r),red,4)}
          {arrow(207,362,207+247*Math.sqrt(1-r*r),362-247*r,blue,6)}
        </>}
        {label(535,232,r<=1?'衍射角':'无实数解',r<=1?ink:red,29)}
        {r<=1&&label(535,289,num(Math.asin(r)/deg,4)+'°',blue,36)}
        {label(363,473,'只跟踪正三级方向',muted,25)}
      </>
    },
  },
  moveSlit:{
    x:'调节量 q',min:-2,max:2,step:.02,start:0,stops:[-2,-1,0,1,2],
    model:'上图把缝横移 q 倍缝宽，入射方向不变。下图缝不动，入射方向满足 b sin i / λ = q。横轴为 b sin θ / λ。',
    presets:[[-1,'向左'],[0,'居中'],[1,'向右']],
    draw:v=><>
      {repeat(2,i=>{
        const y=188+222*i,u=i?v:0,c=i?teal:blue
        return <>
          {label(358,y-145,i?'仅改入射角':'仅横移狭缝',c,27)}
          {line(56,y,664,y,muted,2)}{guide(360,y-119,360,y+11,rule)}
          {curve(x=>[360+76*x,y-108*sinc(PI*(x-u))**2],-4,4,c,4,360)}
          {dot(360+76*u,y-108,9,c)}
          {repeat(5,j=>label(360+152*(j-2),y+32,num(2*(j-2)),muted,22))}
        </>
      })}
      {label(360,493,'观察方向  b sin θ / λ',muted,25)}
    </>,
  },
  roadBeam:{
    x:'道路与主轴夹角 / °',min:15,max:40,step:.5,start:25,stops:[15,20,25,30,40],
    model:'天线距路 15 m，主瓣半张角 arcsin(0.18)。按实际距离比例绘制，道路上两红点是边界射线与路面的交点。',
    presets:[[15,'题设'],[25,'25°'],[40,'40°']],
    draw:v=>{
      const a=v*deg,b=Math.asin(.18),p=15/Math.tan(a+b),q=15/Math.tan(a-b)
      return <>
        {label(360,52,'主瓣与道路的交线',ink,29)}
        {label(62,123,'雷达',blue,26,'start')}{guide(62,163,658,163,muted)}
        {line(62,209.5,660,209.5,ink,5)}{guide(62,163,62,209.5,blue)}
        {line(62,163,62+46.5/Math.tan(a),209.5,blue,2.8,'6 6')}
        {repeat(2,i=>{
          const x=62+3.1*(i?q:p)
          return <>{line(62,163,x,209.5,teal,3)}{dot(x,209.5,7,red)}{guide(x,224,x,278,red)}</>
        })}
        {dot(62,163,8,blue)}
        {measure(62+3.1*p,62+3.1*q,280,'',teal)}
        {label(180,360,'近端  '+num(p,3)+' m',muted)}
        {label(533,360,'远端  '+num(q,3)+' m',muted)}
        {label(360,452,'覆盖长度  '+num(q-p,4)+' m',teal,32)}
      </>
    },
  },

  spectrumProbe:{
    x:'真空波长 / nm',min:380,max:780,step:1,start:550,stops:[380,450,550,650,780],
    model:'可见光波段示意，色调近似，c 取 3.00 × 10⁸ m/s',y:'频率 / THz',fn:v=>3e5/v,
    drag:([x])=>380+(x-64)/1.47,
    draw:(v,d)=>{
      const x=64+1.47*(v-380)
      return <>
        {label(360,76,'真空波长  '+v+' nm',ink,32)}
        {label(133,64,'短波',blue,24)}{label(580,64,'长波',red,24)}
        {repeat(196,i=>line(64+3*i,200,64+3*i,319,'hsl('+hue(380+400*i/196)+' 76% 50%)',3.4))}
        {arrow(x,124,x,192,ink,4)}{dot(x,324,8,ink)}
        {label(361,406,'频率  '+num(d.fn(v))+' THz',teal,32)}
        {label(359,473,'颜色为屏幕示意',muted,24)}
      </>
    },
  },
  'opt11-5':{
    stops:[.2,.4,1,2,3.2,4],
    draw:(v,d)=><>
      {label(360,49,'孔边与中心的相位差大小',ink)}
      {repeat(2,i=>{
        const x=179+i*360,f=i?d.compare!(v):d.fn(v),c=i?teal:blue
        return <>
          {ring(x,251,131,rule,'none',2)}
          {guide(x-138,251,x+138,251)}
          {arc(x,251,125,0,PI*f,c,6)}
          {arrow(x,251,x+125*cos(PI*f),251-125*sin(PI*f),c,5)}
          {dot(x,251,7,ink)}
          {label(x,423,i?'a = 0.40 mm':'a = 0.20 mm',c)}
          {label(x,474,'|Δφ| ≈ '+num(f,3)+'π',c)}
        </>
      })}
    </>,
  },
  'opt11-6':{
    stops:[-2,-1,0,1,2],drag:([x])=>(x-360)/50,
    draw:(v,d)=><>
      {slitBands}
      {repeat(2,i=>{
        const x=360+50*v,y=122+i*226
        return <>
          {line(x,y-62,x,y+67,'white',4)}{dot(x,y+72,7,red)}
          {label(360,y+108,'相对光强  '+num(i?d.compare!(v):d.fn(v),3),i?teal:blue,25)}
        </>
      })}
    </>,
  },
  halfZones:{
    min:0,max:6,step:.02,start:2,x:'边缘程差 / (λ/2)',y:'相对光强',fn:n=>sinc(PI*n/2)**2,
    stops:[0,1,2,3,4,5,6],model:'均匀单缝，缝内每个半波带对应相位增量 π',
    draw:n=>{
      const a=n*PI,endX=339+289*sinc(a),endY=297-289*sinc(a/2)*sin(a/2)
      return <>
        {label(171,50,'缝宽分带',ink)}
        {rect(60,81,158,336,'white',muted,2)}
        {repeat(Math.max(1,Math.ceil(n)),i=>{
          const y=81+336*i/(n||1),h=Math.min(417-y,336/(n||1))
          return <>{rect(60,y,158,h,i%2?teal:blue)}
            {h>41&&label(139,y+h*.5+9,String(i+1),'white',26,'middle',false)}</>
        })}
        {label(494,50,'相量首尾相接',ink)}
        {line(310,297,649,297,rule,2)}
        {curve(t=>[339+289*t*sinc(a*t),297-289*t*sinc(a*t/2)*sin(a*t/2)],0,1,muted,4,260)}
        {arrow(339,297,endX,endY,red,5,16)}{dot(339,297,5,ink)}{dot(endX,endY,6,red)}
        {label(492,423,'合振幅比  '+num(abs(sinc(a/2)),3),red,26)}
        {label(353,481,n===0?'零程差，各处同相':'相位连续变化，红色表示合矢量',muted,24)}
      </>
    },
  },
  'opt11-7':{
    stops:[5,10,13.8,16,25,40],
    draw:(v,d)=>{
      const r=d.fn(v),point=(x:number)=>airy(x,r)
      return <>
        {label(360,44,'两点相距 1 角秒，沿连线取截面',ink)}
        {repeat(2,i=>{
          const a=i?.5:-.5
          return <>
            {guide(360+150*a,84,360+150*a,395,rule)}
            {curve(x=>[360+150*x,392-142*point(x-a)],-2,2,i?teal:blue,3,340)}
          </>
        })}
        {line(56,392,664,392,muted,2)}
        {curve(x=>[360+150*x,392-142*(point(x-.5)+point(x+.5))],-2,2,ink,5,360)}
        {measure(285,435,89,'1″',muted,true)}
        {label(355,443,'黑线为两点像的光强和',ink,25)}
        {label(355,485,'第一暗环角半径  '+num(r,3)+'″',blue,25)}
      </>
    },
  },
  'opt11-8':{
    stops:[-6,-3,0,3,6],drag:([x])=>(x-360)/42,
    draw:(m,d)=><>
      {label(352,47,'单缝包络与各级中心强度',ink)}
      {line(41,345,678,345,muted,2)}
      {path(trace(t=>[360+42*t,345-236*sinc(PI*t/3)**2],-7.5,7.5,380),teal,3,'none','8 6')}
      {repeat(15,j=>{
        const k=j-7,x=360+k*42,y=345-236*d.fn(k)
        return <>
          {line(x,345,x,y,k===m?red:blue,5)}
          {dot(x,y,k===m?10:6,k===m?red:blue)}
          {label(x,392,num(k),k===m?red:ink,23)}
        </>
      })}
      {label(360,465,num(m)+' 级  ·  '+(d.fn(m)<1e-9?'缺级':'相对光强  '+num(d.fn(m),3)),red,29)}
    </>,
  },
  gratingN:{
    x:'照亮的缝数 N',min:2,max:36,step:1,start:5,stops:[2,5,10,20,36],discrete:true,
    model:'等幅窄缝阵列，横轴为相邻缝程差除以波长，各图按自身峰值归一化',
    y:'两侧第一零点间距',fn:n=>2/n,
    draw:n=><>
      {label(360,51,'中央主峰与两侧次峰',ink)}
      {line(53,359,667,359,muted,2)}
      {curve(t=>[360+600*t,359-239*(sinc(n*PI*t)/sinc(PI*t))**2],-.5,.5,blue,4,1200)}
      {repeat(2,i=>guide(360+(i?600:-600)/n,95,360+(i?600:-600)/n,368,teal))}
      {measure(360-600/n,360+600/n,401,'2/N',teal,true)}
      {label(360,486,'相邻缝程差 / λ',muted,24)}
    </>,
  },
  braggAngle:{
    x:'掠射角 θ / °',y:'一级波长 / nm',min:0,max:80,step:.05,start:11.25,stops:[0,11.25,30,36,45,60,80],
    fn:v=>.15*sin(v*deg)/sin(11.25*deg),model:'平行晶面间距由 λ = 0.15 nm、一级掠射角 11.25° 标定',
    draw:(v,d)=>{
      const a=v*deg
      return <>
        {repeat(2,i=>{
          const y=289+98*i,c=i?teal:blue
          return <>
            {line(48,y,669,y,muted,2)}
            {repeat(13,j=>dot(60+50*j,y,8,ice,muted,2))}
            {arrow(360-259*cos(a),y-259*sin(a),360,y,c,4)}
            {arrow(360,y,360+259*cos(a),y-259*sin(a),c,4)}
          </>
        })}
        {arc(360,289,100,0,a,red)}
        {label(130,71,'θ = '+num(v)+'°',red,29)}
        {label(358,461,'2d sin θ = '+num(d.fn(v))+' nm',ink)}
      </>
    },
  },
}
