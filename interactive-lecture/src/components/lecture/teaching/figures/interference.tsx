import { type Model, blue, teal, red, muted, rule, ink, ice, PI, cos, sin, deg, abs, sqrt, num, label, line, dot, rect, ring, repeat, guide, arrow, arc, measure, curve, poly } from './kit'

// Normal incidence, real nonmagnetic indices. Sum all internal reflections.
function reflectivity(n:number,substrate:number,thickness:number,lambda:number) {
  const u=(1-n)/(1+n),v=(n-substrate)/(n+substrate)
  const cross=2*u*v*cos(4*PI*n*thickness/lambda)
  return 100*(u*u+v*v+cross)/(1+u*u*v*v+cross)
}
const night='#0a2034'
function fringes(fn:(t:number)=>number,y:number,h:number,color='#71f1c5') {
  return <g>
    {rect(62,y,596,h,night)}
    {repeat(300,i=><g opacity={sqrt(Math.max(0,fn((i+.5)/300)))}>
      {line(62+596*(i+.5)/300,y,62+596*(i+.5)/300,y+h,color,2.12)}
    </g>)}
  </g>
}
const doubleBands = <>
  {label(355,43,'650 nm',red)}{fringes(t=>cos(4*PI*(t-.5))**2,78,102,'#ff6856')}
  {label(355,249,'450 nm',blue)}{fringes(t=>cos(5.2/.9*PI*(t-.5))**2,280,102,'#60a4ff')}
</>
const standard=fringes(t=>cos(PI*(t-.5)*16)**2,74,90)
const newton=<>
  {dot(234,249,211,night,night)}
  {repeat(420,i=>{
    const r=(420-i)/2,q=abs(sin(PI*(r/58)**2))
    return <g opacity={q}>{ring(234,249,r,'#60f5b1','none',.85)}</g>
  })}
</>
export const interference: Record<string,Partial<Model>> = {
  oilSpectrum:{
    x:'真空波长 / nm',min:380,max:780,step:.2,start:440,stops:[380,441.6,552,736,780],
    model:'空气、油、水折射率取 1、1.20、1.30，膜厚 460 nm。正入射，计入多次反射。图示无吸收时的反射率。',
    presets:[[441.6,'441.6 nm'],[552,'552 nm'],[736,'736 nm']],
    drag:([x])=>380+(x-78)/1.42,
    draw:v=>{
      const q=(l:number)=>reflectivity(1.2,1.3,460,l),x=78+1.42*(v-380)
      return <>
        {label(183,51,'反射  '+num(q(v),3)+'%',blue,30)}
        {label(529,51,'透射  '+num(100-q(v),4)+'%',teal,30)}
        {line(78,99,78,381,muted,2)}{line(78,381,661,381,muted,2)}
        {repeat(3,i=><>{guide(78,381-i*135,646,381-i*135,rule)}{label(40,389-i*135,i+'%',muted,23)}</>)}
        {curve(l=>[78+1.42*(l-380),381-135*q(l)],380,780,blue,5,320)}
        {guide(x,94,x,381,ink)}{dot(x,381-135*q(v),10,red)}
        {repeat(5,i=>label(78+i*142,425,String(380+100*i),muted,24))}
        {label(364,482,'真空波长 / nm',muted,25)}
      </>
    },
  },
  coatMinimum:{
    x:'膜厚 / nm',min:0,max:200,step:.2,start:0,stops:[0,50,99.6,150,199.2,200],
    model:'例取玻璃折射率 1.52，镀膜折射率 1.38。真空波长 550 nm，空气中正入射，计入多次反射。',
    drag:([x])=>(x-77)/2.9,presets:[[0,'无膜'],[99.6,'四分之一波'],[199.2,'半波']],
    draw:v=>{
      const q=(d:number)=>reflectivity(1.38,1.52,d,550),x=77+2.9*v
      return <>
        {label(355,47,'反射率  '+num(q(v),4)+'%',blue,32)}
        {label(357,100,'例取玻璃折射率 1.52',muted,24)}
        {line(77,137,77,386,muted,2)}{line(77,386,657,386,muted,2)}
        {repeat(3,i=><>
          {label(40,393-i*108,i*2+'%',muted,23)}
          {guide(77,386-i*108,657,386-i*108,rule)}
        </>)}
        {curve(u=>[77+2.9*u,386-54*q(u)],0,200,blue,5)}
        {guide(x,142,x,386,ink)}{dot(x,386-54*q(v),10,red)}
        {repeat(5,i=>label(77+i*145,428,String(50*i),muted,24))}
        {label(364,484,'几何厚度 / nm',muted,25)}
      </>
    },
  },
  ringGap:{
    x:'中心空气间隙 / nm',min:0,max:400,step:1,start:0,stops:[0,125,250,400],
    model:'R = 2 m，λ = 500 nm。跟踪绝对级次 4 和 9 的两条暗环，它们的直径平方差不随间隙改变。',
    presets:[[0,'接触'],[125,'中心亮'],[250,'中心暗']],
    draw:v=>{
      const r=(m:number)=>sqrt(m-.004*v)
      return <>
        {ring(221,244,195,rule,'white',2)}
        {repeat(2,i=>{
          const m=i?9:4,u=r(m),c=i?teal:blue
          return <>
            {ring(221,244,60*u,c,'none',4.5)}
            {line(221+(i?0:-60*u),244+(i?-60*u:0),221+(i?0:60*u),244+(i?60*u:0),c,3)}
            {label(553,105+i*131,'第 '+m+' 级直径',c,27)}
            {label(553,159+i*131,num(2*u)+' mm',c,30)}
          </>
        })}
        {label(549,373,'直径平方差',muted,26)}
        {dot(221,244,10,'white',ink,2)}<g opacity={cos(.004*PI*v)**2}>{dot(221,244,9,ink,'none')}</g>
        {label(549,426,num(4*(r(9)**2-r(4)**2))+' mm²',ink,33)}
      </>
    },
  },
  amplitudeBalance:{
    x:'第二束与第一束的振幅比',min:0,max:1,step:.01,start:.5,stops:[0,.25,.5,.75,1],
    model:'同偏振完全相干光，第一束光强取为单位。上图为条纹，下图为线性刻度的光强。显示亮度仅示意。',
    presets:[[0,'遮住一路'],[.5,'半幅'],[1,'等幅']],
    draw:v=>{
      const q=(x:number)=>1+v*v+2*v*cos(8*PI*x)
      return <>
        {label(191,52,'最小  '+num((1-v)**2,3)+' I₁',teal,28)}
        {label(524,52,'最大  '+num((1+v)**2,3)+' I₁',blue,28)}
        {fringes(t=>q(t)/4,80,98)}
        {line(62,426,658,426,muted,2)}{line(62,226,62,426,muted,2)}
        {repeat(3,i=>label(33,434-98*i,String(2*i),muted,24))}
        {guide(62,426-49*(1+v*v),658,426-49*(1+v*v),teal)}
        {curve(t=>[62+596*t,426-49*q(t)],0,1,blue,4.5)}
        {label(357,486,'虚线为平均光强  '+num(1+v*v,3)+' I₁',teal,26)}
      </>
    },
  },
  slitPitch:{
    x:'双缝间距 / mm',min:1,max:10,step:.1,start:1,stops:[1,2,5,10],
    model:'波长 589.3 nm，屏距 0.800 m。两排均取中央附近 2 mm 宽的观察范围，忽略单缝包络。',
    presets:[[1,'原间距'],[2,'两倍'],[10,'十倍']],
    draw:v=>{
      const dx=.8*.5893/v
      return <>
        {label(360,61,'原缝距 1 mm',muted)}
        {fringes(t=>cos(2*PI*(t-.5)/.47144)**2,94,92,'#ffb947')}
        {label(360,253,'当前缝距  '+num(v)+' mm',ink)}
        {fringes(t=>cos(2*PI*(t-.5)/dx)**2,284,92,'#ffb947')}
        {guide(360,75,360,211,muted)}{guide(360,270,360,401,muted)}
        {label(360,456,'亮纹间距  '+num(dx,4)+' mm',blue,32)}
      </>
    },
  },
  lakeRay:{
    x:'仰角 α / °',min:0,max:18,step:.01,start:0,stops:[0,5.74,11.54,17.46,18],
    presets:[[0,'地平线'],[5.74,'首次最强'],[11.54,'下一极小']],
    model:'接收器高度 0.50 m，波长 0.200 m。理想等振幅，反射带来半波相移。点线表示接收器的镜像方向。',
    draw:v=>{
      const a=v*deg,q=sin(a)/.2
      return <>
        {label(347,41,'几何路程差 / λ  =  '+num(q,4),ink,28)}
        {line(38,258,382,258,teal,5)}
        {guide(319,130,319,386,muted)}
        {dot(319,130,10,ink)}{dot(319,386,9,muted)}
        {arrow(40,130-279*Math.tan(a),319,130,blue,4)}
        {guide(40,386-279*Math.tan(a),319,386,muted)}
        {line(319,130,319+256*sin(a)*cos(a),130+256*sin(a)**2,red,4)}
        {guide(319+256*sin(a)*cos(a),130+256*sin(a)**2,319,386,red)}
        {label(207,237,'湖面',teal,25)}
        {label(194,444,'接收器与镜像',muted,25)}
        {rect(519,96,90,290,'white',rule,5)}
        {rect(519,386-290*sin(PI*q)**2,90,290*sin(PI*q)**2,blue,'none',4)}
        {label(566,442,'相对强度',blue,26)}
        {label(566,484,num(sin(PI*q)**2,3),blue,28)}
      </>
    },
  },

  'opt11-1':{
    stops:[0,90,180,270,360],
    draw:(v,d)=><>
      {label(192,54,'同向偏振',blue)}{label(527,54,'正交偏振',teal)}
      {repeat(2,i=>{
        const q=i?d.compare!(v):d.fn(v),x=192+335*i
        return <>
          {rect(x-136,98,272,229,night,ink,8)}
          <g opacity={sqrt(q/4)}>{dot(x,212,89,'#6df4cf','none')}{dot(x,212,62,'#aaffdf','none')}</g>
          {label(x,395,num(q)+' I₀',i?teal:blue,34)}
        </>
      })}
      {label(360,469,'同一探测点，两种偏振配置',muted,25)}
    </>,
  },
  polVisibility:{
    x:'偏振夹角 / °',min:0,max:90,step:1,start:0,stops:[0,30,45,60,90],
    y:'条纹可见度',fn:a=>cos(a*deg),model:'等强、完全相干的两束线偏振光，直接探测',
    draw:v=><>
      {label(359,46,'条纹可见度  '+num(cos(v*deg)),ink)}
      {fringes(t=>(1+cos(10*PI*t)*cos(v*deg))/2,82,112)}
      {line(62,332,658,332,rule,2)}
      {curve(t=>[62+596*t,332-78*cos(10*PI*t)*cos(v*deg)],0,1,teal,4,320)}
      {label(360,466,'屏上光强分布',teal)}
    </>,
  },
  'opt11-2':{
    stops:[-1.3,-.9,0,.9,1.3,1.8],step:.01,drag:([x])=>(x-360)*5.2/596,
    draw:(x,d)=>{
      const u=360+596*x/5.2
      return <>
        {doubleBands}
        {repeat(2,i=><>{line(u,i?275:65,u,i?395:185,'white',5)}{line(u,i?275:65,u,i?395:185,ink,2)}</>)}
        {dot(u,65,8,ink)}{dot(u,395,8,ink)}
        {label(187,452,'红  '+num(d.fn(x),3),red)}
        {label(538,452,'蓝  '+num(d.compare!(x),3),blue)}
      </>
    },
  },
  glassSlide:{
    min:0,max:7,step:.01,start:1.5,x:'附加光程 / λ₀',y:'原中心相对光强',fn:v=>cos(PI*v)**2,
    stops:[0,.5,1,1.5,3,6.96,7],model:'覆盖一条光路，忽略吸收和界面二次反射。向右为被覆盖狭缝一侧',
    draw:v=><>
      {label(62,53,'未加薄片',ink,26,'start')}{standard}
      {label(62,265,'加片后',ink,26,'start')}{label(658,265,'上缝一侧 →',muted,25,'end')}
      {fringes(t=>cos(PI*((t-.5)*16-v))**2,299,95)}
      {guide(360,66,360,172,muted)}{guide(360,213,360,422,muted)}
      {arrow(360,192,360+596*v/16,192,red,5)}
      {dot(360+596*v/16,299,10,red)}
      {label(360,459,'移动  '+num(v)+'  个间距',red)}
    </>,
  },
  'opt11-3':{
    stops:[0,50,100,200,300,400,600],drag:([,y])=>(y-151)*600/220,
    draw:(v,d)=>{
      const y=151+v*220/600,r=d.fn(v)
      return <>
        {rect(38,151,370,y-151,ice)}
        {line(38,151,408,151,teal,4)}{line(38,y,408,y,teal,4)}
        {arrow(99,42,99,151,ink,5)}{arrow(119,151,119,42,red,5)}
        {arrow(237,42,237,y,ink,5)}{arrow(257,y,257,42,red,5)}
        {line(347,151,347,y,blue,3)}{dot(347,151,6,blue)}{dot(347,y,6,blue)}
        {label(220,416,'两束反射光错开示意',muted,24)}
        {label(220,464,'膜厚  '+num(v)+' nm',blue)}
        {label(556,78,'总反射率',ink)}
        {rect(464,110,184,205,night,ink,6)}
        <g opacity={sqrt(r/100)}>{dot(556,212,71,'#ffe5ac','none')}</g>
        {label(556,375,num(r)+'%',red,32)}
        {label(556,464,'含多次反射',muted,24)}
      </>
    },
  },
  'opt11-4':{
    stops:[0,1,2,4,8,9,12],
    draw:(v,d)=>{
      const r=d.fn(v)*58
      return <>
        {newton}
        {ring(234,249,r,red,'none',3.5)}
        {arrow(234,249,234+r,249,'white',3,12)}
        {dot(234+r,249,6,red)}
        {label(572,119,v?'第 '+v+' 级暗环':'中央暗点',ink)}
        {label(572,187,num(d.fn(v))+' mm',blue,31)}
        {label(572,318,'与上一级之差',muted,25)}
        {label(572,383,v?num(d.fn(v)-d.fn(v-1),3)+' mm':'—',red,29)}
      </>
    },
  },
  wedgeView:{
    min:.1,max:.8,step:.01,start:.3,x:'劈尖角 / mrad',y:'条纹间距 / mm',fn:a=>.3/a,stops:[.1,.2,.3,.6,.8],
    model:'λ = 600 nm，空气膜，反射观察。截面纵向放大，横向长度为 6 mm。',
    draw:(v,d)=><>
      {poly([[62,201],[658,201],[658,201-187*v]],ice)}
      {line(62,201,658,201,ink,6)}{line(62,201,658,201-187*v,teal,6)}
      {arc(62,201,133,0,Math.atan(187*v/596),red,5)}
      {label(159,99,'空气劈尖',teal)}{label(538,244,'厚端',muted,24)}
      {label(116,244,'接触边',muted,24)}
      {fringes(t=>sin(PI*t*6/d.fn(v))**2,284,111)}
      {measure(62,62+596*d.fn(v)/6,423,'b',red,true)}
      {label(500,472,'间距  '+num(d.fn(v))+' mm',ink)}
    </>,
  },
  mirrorShift:{
    min:0,max:1.5,step:.005,start:0,x:'反射镜位移 / μm',y:'相对光强',fn:x=>cos(PI*2*x/.6)**2,
    stops:[0,.15,.3,.6,.9,1.2,1.5],model:'λ = 600 nm，忽略损耗与固定相移。选定一处初始为亮的探测点',
    draw:(v,d)=>{
      const x=396+167*v,y=305,q=d.fn(v)
      return <>
        {line(225,50,362,50,ink,10)}
        {v>0&&guide(396,239,396,374)}
        {line(x,239,x,374,ink,10)}
        {v>0&&measure(396,x,201,'Δd',blue)}
        {line(244,355,351,248,muted,10)}
        {arrow(46,y,288,y,blue,5)}{arrow(290,y,x,y,blue,5)}
        {arrow(x,321,278,321,teal,4)}{arrow(278,321,278,411,teal,4)}{arrow(290,y,290,54,blue,5)}
        {arrow(304,53,304,295,teal,4)}{arrow(304,295,304,411,teal,4)}
        {rect(230,418,148,57,night,ink,5)}
        <g opacity={sqrt(q)}>{dot(304,446,22,'#ffce80','none')}</g>
        {label(152,139,'固定镜',muted)}
        {label(524,81,'光程变化 / λ',muted,25)}{label(524,129,num(2*v/.6),blue,33)}
        {label(536,446,'相对光强  '+num(q,3),teal,24)}
      </>
    },
  },
}
