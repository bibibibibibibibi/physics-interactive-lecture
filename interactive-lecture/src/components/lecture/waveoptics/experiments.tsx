import { type Model, blue, teal, muted, ink, red, rule, ice, mint, violet, PI, cos, sin, deg, num, arrow, line, label, dot, guide, ring, rect, repeat, measure, curve, sqrt, exp, asin, tan, atan, abs } from '../teaching/figures/kit'

const tau=2*PI
const n=(a:number)=>num(a,4)
const cells=(a:number,b:number,left:string,right:string)=><>
  {label(189,438,left,blue,26)}{label(533,438,right,teal,26)}
  {label(189,483,n(a),blue,31)}{label(533,483,n(b),teal,31)}
</>
type Drawing=NonNullable<Model['draw']>
// Stops are the states used for comparison in class. Each slider also
// supports continuous, reversible inspection between these states.
function scene(model:string,x:string,step:number,stops:number[],draw:Drawing,fn?:(v:number)=>number,y='',start=stops[0]):Partial<Model>{
  return {model,x,step,min:stops[0],max:stops.at(-1)!,start,stops,draw,fn:fn??(v=>v),y,sceneOnly:!fn,
    presets:stops.slice(0,5).map(v=>[v,n(v)]),tourSeconds:9}
}
const time=[0,.25,.5,.75,1]
function trace(title:string,phase:(s:number)=>number,x:string,stops:number[],step=.01){
  return scene(title,x,step,stops,v=>{
    const p=phase(v)
    return <>
      {label(360,42,'观察同一时刻两条曲线的水平偏移',ink)}
      {repeat(2,i=><>
        {line(62,153+174*i,658,153+174*i,rule)}
        {curve(a=>[62+596*a,153+174*i-59*cos(2*tau*a-i*p)],0,1,i?teal:blue)}
        {dot(62,153+174*i-59*cos(i*p),8,i?teal:blue)}
        {guide(62+298*(i*p/tau%1+1),153+174*i-59,62+298*(i*p/tau%1+1),153+174*i+60)}
      </>)}
      {cells(p/tau,p/deg,'相移 / 周期','相移 / °')}
    </>
  },v=>phase(v)/deg,'相移 / °')
}
const sound=340
function doppler(mode:'source'|'receiver'|'both'){
  const movingSource=mode!=='receiver',movingEar=mode!=='source'
  const f=(v:number)=>440*(sound+(movingEar?v:0))/(sound-(movingSource?v:0))
  return scene('空气静止，声速 340 m/s，声源 440 Hz。波面间距按比例示意。','靠近速率 / (m/s)',1,[0,10,100,170],v=>{
    const u=movingSource?v/sound:0
    return <>
      {label(360,48,'相邻波面到达听者的时间间隔',ink)}
      <svg x="26" y="84" width="668" height="287" overflow="hidden">
        {repeat(18,i=>ring(132-(i+1)*72*u,142,(i+1)*72,rule,'none',3))}
        {dot(132,142,16,blue)}{dot(552,142,16,teal)}
        {movingSource&&arrow(132,105,132+210*u,105,blue)}
        {movingEar&&arrow(552,105,552-210*v/sound,105,teal)}
        {label(132,207,'声源',blue)}{label(552,207,'听者',teal)}
      </svg>
      {cells((340-(movingSource?v:0))/440,f(v),'前方波长 / m','接收频率 / Hz')}
    </>
  },f,'接收频率 / Hz')
}
const bar=(x:number,y:number,w:number,h:number,color:string)=><>{rect(x,y-h,w,h,color,'none',4)}</>
function phaseSum(title:string,x:string,phase:(v:number)=>number,stops:number[]){
  return scene(title,x,.01,stops,v=>{
    const a=phase(v)
    return <>
      {label(360,45,'两路等振幅信号在同一点相加',ink)}
      {ring(190,234,120,rule)}
      {arrow(190,234,310,234,blue)}
      {arrow(310,234,310+120*cos(a),234-120*sin(a),teal)}
      {arrow(190,234,310+120*cos(a),234-120*sin(a),red,4)}
      {dot(190,234,6,ink)}
      {rect(533,107,75,254,ice,rule)}{bar(533,361,75,254*cos(a/2)**2,red)}
      {label(570,87,'相对强度',red,25)}
      {cells(a/deg,4*cos(a/2)**2,'相位差 / °','合强度 / 单束强度')}
    </>
  },v=>4*cos(phase(v)/2)**2,'合强度 / 单束强度')
}

export const experiments:Record<string,Partial<Model>>={
  waveFront:scene('扰动从左端发出。无色散介质中，波前到达前质元静止。','时间 / T',.01,[0,.5,1,1.5,2],v=><>
    {label(360,58,'相邻质元依次开始振动',ink)}
    {line(60,231,660,231,rule)}
    {curve(a=>[60+300*a,231-87*sin(tau*Math.max(0,v-a))],0,2,blue)}
    {repeat(33,i=>dot(60+600*i/32,231-87*sin(tau*Math.max(0,v-i/16)),6,i===16?red:teal))}
    {guide(60+300*v,99,60+300*v,358,red)}
    {measure(60,360,377,'λ',muted,true)}
    {label(360,481,'波前已前进 '+n(v)+' 个波长',red)}
  </>),
  phaseLag:trace('沿传播方向，后一处振动比前一处滞后。',v=>tau*v,'间距 / λ',[0,.25,.5,1]),
  phaseDial:trace('从初相为零的参考振动出发，向右平移时间曲线。',v=>v*deg,'滞后角 / °',[0,90,180,270,360],1),
  boundary:scene('固定振源频率，只比较两侧已传播的波。忽略反射，振幅按相同尺度归一化。','波速比 u₂/u₁',.01,[.5,1,1.5,2],v=><>
    {rect(360,65,300,291,mint)}
    {label(210,109,'入射侧',blue)}{label(510,109,'透射侧',teal)}
    {line(60,234,660,234,rule)}{guide(360,65,360,356)}
    {curve(x=>[360+x,234-66*cos(tau*x/150)],-300,0,blue)}
    {curve(x=>[360+x,234-66*cos(tau*x/(150*v))],0,300,teal)}
    {measure(210,360,342,'λ₁')}{measure(360,360+150*v,342,'λ₂',teal)}
    {cells(1,v,'频率比','波长比')}
  </>,v=>v,'波长比'),
  fronts:scene('均匀各向同性介质，传播方向垂直于波面。','经过时间 / T',.01,time,v=><>
    {label(190,60,'点源的球面波',blue)}{label(534,60,'平面波',teal)}
    {dot(190,249,8,ink)}
    {repeat(4,i=><>{ring(190,249,39*(i+v),blue)}
      {line(443+46*(i+v),100,443+46*(i+v),398,teal)}</>)}
    {repeat(5,i=>arrow(190,249,190+147*cos(i*tau/5),249+147*sin(i*tau/5),red,3))}
    {repeat(3,i=>arrow(401,152+i*97,671,152+i*97,red,3))}
    {label(360,469,'波线指向传播方向，相邻波面相隔一个波长',ink,25)}
  </>),
  energySlice:scene('小振幅右行简谐波。红色区间固定在空间中，能量由两端进出。','时间 / T',.005,time,t=>{
    const g=(x:number)=>sin(tau*(t-x))**2
    return <>
      {rect(280,78,100,308,ice)}
      {label(359,45,'固定一段弦，比较两端的瞬时能流',ink)}
      {curve(a=>[60+400*a,158-53*cos(tau*(t-a))],0,1.5,blue)}
      {curve(a=>[60+400*a,379-103*g(a)],0,1.5,teal)}
      {line(60,379,660,379,rule)}{label(105,267,'能流',teal,23)}
      {repeat(2,i=><>{guide(280+100*i,78,280+100*i,380,red)}
        {dot(280+100*i,379-103*g(.55+i/4),8,red)}</>)}
      {cells(g(.55),g(.8),'左端流入 / 峰值','右端流出 / 峰值')}
    </>
  }),
  springVsWave:scene('比较相同相位下的势能。各自除以最大势能。','相位 / °',1,[0,45,90,180],v=><>
    {label(360,46,'势能取决于哪一种形变？',ink)}
    {repeat(2,i=><>{rect(153+i*344,105,72,260,ice)}
      {bar(153+i*344,365,72,260*(i?sin(v*deg):cos(v*deg))**2,i?teal:blue)}
      {label(189+i*344,395,i?'斜率的平方':'位移的平方',muted,23)}</>)}
    {cells(cos(v*deg)**2,sin(v*deg)**2,'弹簧振子','弦上行波')}
  </>),
  soundPower:scene('平面简谐声波，保持介质与频率不变。速度振幅正比于位移振幅。','位移振幅比',.01,[0,.5,1,2],v=><>
    {label(360,52,'位移振幅与平均声强',ink)}
    {line(51,208,434,208,rule)}
    {curve(x=>[51+383*x,208-59*v*sin(tau*x)],0,1,blue)}
    {rect(519,89,75,257,mint)}{bar(519,346,75,257*v*v/4,teal)}
    {cells(v,v*v,'速度振幅比','声强比')}
  </>,v=>v*v,'声强比'),
  gap:scene('单缝远场。用第一暗纹的方向衡量中央亮区的扩展。','缝宽 / λ',.01,[1,2,4,8],v=>{
    const a=asin(1/v)
    return <>
      {label(360,46,'屏障后中央主瓣的角范围',ink)}
      {repeat(2,i=>line(264,84+i*308,264,238+(2*i-1)*v*14,ink,8))}
      {repeat(6,i=>line(48+36*i,108,48+36*i,373,blue))}
      {guide(264,238,656,238)}
      {repeat(2,i=>arrow(264,238,264+152*cos(a),238+152*sin(a)*(2*i-1),red))}
      {curve(t=>[264+141*cos(t),238+141*sin(t)],-a,a,teal)}
      {label(360,456,'第一暗纹半角 '+n(a/deg)+'°',teal,30)}
    </>
  },v=>asin(1/v)/deg,'半角 / °'),
  pathPhases:phaseSum('两源同相，同频，振动方向相同。','波程差 / λ',v=>tau*v,[0,.5,1,1.5,2]),
  delays:phaseSum('只计传播引起的相移，反射导致的相变另计。','光程差 / λ₀',v=>tau*v,[0,.25,.5,1,2]),
  coherence:scene('曝光期间相位差在宽度为 Δφ 的区间均匀漂移。两束光等强，同向偏振。','漂移范围 / °',1,[0,90,180,360],v=>{
    const c=v===0?1:sin(v*deg/2)/(v*deg/2)
    return <>
      {label(360,51,'探测器记录曝光时间内的平均光强',ink)}
      {repeat(120,i=>rect(60+5*i,95,5.5,87,'hsl(213,80%,'+(9+42*(1+c*cos(tau*i/30)))+'%)'))}
      {line(60,370,660,370,rule)}
      {curve(x=>[60+x*600,286-75*c*cos(x*tau*4)],0,1,blue)}
      {label(360,453,'条纹可见度 '+n(c),teal,30)}
    </>
  },v=>v===0?1:sin(v*deg/2)/(v*deg/2),'可见度'),
  strain:scene('驻波的动能与形变势能，按局部可达到的共同峰值归一化。','时间 / T',.005,time,v=><>
    {label(360,53,'波节附近也能储存形变势能',ink)}
    {line(68,155,652,155,rule)}
    {curve(x=>[68+584*x,155-79*sin(3*PI*x)*cos(tau*v)],0,1,ink)}
    {repeat(4,i=>guide(68+584*i/3,108,68+584*i/3,402))}
    {curve(x=>[68+584*x,402-135*(sin(3*PI*x)*sin(tau*v))**2],0,1,blue)}
    {curve(x=>[68+584*x,402-135*(cos(3*PI*x)*cos(tau*v))**2],0,1,teal)}
    {label(190,470,'动能密度',blue)}{label(530,470,'势能密度',teal)}
  </>),
  fixedEnd:scene('理想固定端。反射脉冲与入射脉冲等宽、反号，端点总位移恒为零。','脉冲中心相对位置',.01,[-1,-.5,0,.5,1],v=>{
    const pulse=(x:number)=>89*exp(-24*x*x)
    return <>
      {label(360,46,'固定端反射',ink)}
      {line(613,85,613,397,ink,8)}
      {repeat(2,i=>line(58,174+i*137,613,174+i*137,rule))}
      {curve(x=>[613+350*x,174-pulse(x-v)],-1.57,0,blue)}
      {curve(x=>[613+350*x,174+pulse(x+v)],-1.57,0,teal)}
      {curve(x=>[613+350*x,311-pulse(x-v)+pulse(x+v)],-1.57,0,red)}
      {dot(613,311,7,ink)}
      {label(173,469,'入射',blue)}{label(351,469,'反射',teal)}{label(535,469,'叠加',red)}
    </>
  }),
  source:doppler('source'),receiver:doppler('receiver'),mixedSound:doppler('both'),
  passing:scene('静止听者在航线下方。按发射时刻的位置计算视线方向的声源速度。','沿航线位置 / 高度',.02,[-4,-1,0,1,4],v=>{
    const a=100*v/sqrt(1+v*v)
    return <>
      {label(360,45,'匀速通过，声源速率 100 m/s',ink)}
      {line(44,147,676,147,rule)}{guide(360,216,360+69*v,147)}
      {dot(360+69*v,147,12,blue)}{arrow(360+69*v,110,412+69*v,110,blue)}
      {dot(360,216,10,teal)}{label(360,267,'听者',teal)}
      {label(360,342,'以声速 340 m/s 为例',muted)}
      {cells(-a,340/(340+a),'靠近分量 / (m/s)','接收频率 / 发射频率')}
    </>
  }),
  lightShift:scene('真空中纵向相对运动，向观察者靠近为正。','接近速度 / c',.01,[-.8,0,.6,.8],v=>{
    const f=sqrt((1+v)/(1-v))
    return <>
      {label(360,46,'光的相对论多普勒效应',ink)}
      {repeat(2,i=><>{line(54,158+i*149,666,158+i*149,rule)}
        {curve(x=>[54+x*612,158+149*i-50*sin(3*tau*x*(i?f:1))],0,1,i?teal:blue,4,320)}</>)}
      {cells(1,f,'发射频率为单位','接收频率比')}
    </>
  },v=>sqrt((1+v)/(1-v)),'频率比'),
  photons:scene('原子跃迁放出的光子，取真空波长。','能级差 / eV',.01,[1.6,2,2.5,3.1],v=><>
    {label(360,47,'一个光子的能量等于能级差',ink)}
    {line(55,346,295,346,ink)}{line(55,346-79*v,295,346-79*v,blue)}
    {arrow(175,346-79*v,175,346,red)}
    {curve(a=>[336+304*a,222-31*sin(tau*a*1.6*v)],0,1,teal)}
    {arrow(334,271,653,271,teal,3)}
    {cells(v,1239.84/v,'能量 / eV','真空波长 / nm')}
  </>,v=>1239.84/v,'波长 / nm'),
  spectrumBand:scene('近轴窄双缝，屏距 1 m，缝距 0.5 mm。分别观察三个波长的单色条纹。','波长 / nm',1,[450,550,650],v=><>
    {label(360,47,'中央亮纹重合，其他级次逐渐分开',ink,28)}
    {repeat(3,i=>{
      const a=[450,550,650][i],c=[blue,teal,red][i]
      return <>
        {label(83,138+i*94,a,c,25)}
        {repeat(100,j=><g opacity={cos(PI*(j-50)*.05/(.002*a))**2}>
          {rect(135+5*j,100+i*94,5.2,62,c)}</g>)}
      </>
    })}
    {guide(385,80,385,369,ink)}{guide(385+.2*v,80,385+.2*v,369,ink)}
    {label(360,452,'所选波长的第一级位置 '+n(v*.002)+' mm',ink)}
  </>,v=>v*.002,'第一级位置 / mm'),
  intervals:scene('第一级到第四级亮纹相距 7.5 mm。改变终点，数间隔。','终点级次',1,[2,3,4,5],v=><>
    {label(360,46,'起点始终选第一级亮纹',ink)}
    {repeat(6,i=><>
      {rect(63+114*i,126,24,127,i>=1&&i<=v?blue:rule)}
      {label(75+114*i,299,i,ink)}
    </>)}
    {measure(189,75+114*v,344,n((v-1)*2.5)+' mm',teal,true)}
    {cells(v-1,2.5,'间隔数','条纹间距 / mm')}
  </>,v=>(v-1)*2.5,'跨度 / mm'),
  mirrorPath:scene('洛埃镜。用镜像光源作图，另计掠入射反射引起的半波损失。','屏上高度 / cm',.1,[0,1,2,4],v=>{
    const y=267-42*v,x=95+518*2/(v+2)
    return <>
      {label(360,45,'实光源与虚光源',ink)}
      {line(78,267,640,267,ink,6)}
      {line(613,79,613,267,rule,5)}
      {line(95,183,613,y,blue)}{line(95,183,x,267,teal)}
      {line(x,267,613,y,teal)}{guide(95,351,x,267,teal)}
      {dot(95,183,8,blue)}{dot(95,351,8,teal)}{dot(613,y,9,red)}
      {label(61,169,'S',blue)}{label(61,360,'S′',teal)}{label(645,y,'P',red)}
      {label(360,447,'贴近镜面时两路几何路程差趋于零',ink)}
    </>
  }),
  filmAngle:scene('空气中的平行薄膜，折射率 1.5，膜厚 200 nm，只算传播光程差。','入射角 / °',1,[0,30,45,60],v=>{
    const b=asin(sin(v*deg)/1.5),d=119*tan(b),s=99*tan(v*deg)
    return <>
      {label(360,46,'在同一出射波面上比较相位',ink)}
      {rect(41,199,638,119,ice)}
      {guide(242,85,242,360)}{line(41,199,679,199,ink)}{line(41,318,679,318,ink)}
      {arrow(242-s,100,242,199,blue)}
      {line(242,199,242+d,318,teal,4)}{line(242+d,318,242+2*d,199,teal,4)}
      {arrow(242,199,242+s,100,blue)}
      {arrow(242+2*d,199,242+2*d+s,100,teal)}
      {line(242+2*d,199,242+2*d*sin(v*deg)**2,199-2*d*sin(v*deg)*cos(v*deg),red)}
      {label(520,274,'n = 1.5',ink)}
      {label(214,226,'A',blue,22)}
      {label(242+d,351,'B',teal,22)}
      {v>6&&label(268+2*d,224,'C',teal,22)}
      {v>6&&label(219+2*d*sin(v*deg)**2,182-2*d*sin(v*deg)*cos(v*deg),'D',red,22)}
      {cells(b/deg,600*cos(b),'折射角 / °','光程差 / nm')}
    </>
  },v=>600*cos(asin(sin(v*deg)/1.5)),'光程差 / nm'),
  slitScale:scene('近轴单缝衍射，焦距 1 m，波长 500 nm。中央亮纹宽度取两侧第一暗纹的间隔。','缝宽 / mm',.01,[.25,.5,1],v=>{
    const d=65/v
    return <>
      {label(360,51,'同一焦面刻度，各曲线按峰值归一化',ink,26)}
      {line(57,323,663,323,rule)}
      {curve(x=>[360+x,323-209*(x===0?1:sin(PI*x/d)/(PI*x/d))**2],-302,302,blue,4,350)}
      {repeat(2,i=>guide(360+(2*i-1)*d,170,360+(2*i-1)*d,382,red))}
      {measure(360-d,360+d,370,n(1/v)+' mm',teal,true)}
      {label(360,463,'缝越宽，主峰越窄',muted)}
    </>
  },v=>1/v,'中央宽度 / mm'),
  aperture:scene('理想圆孔，固定波长 550 nm。以瑞利角为最小可分辨角。','口径 / m',.01,[.1,.2,1,2.4],v=><>
    {label(360,48,'分辨角与口径成反比',ink)}
    {line(92,362,646,362,muted)}{line(92,362,92,90,muted)}
    {curve(x=>[92+x*230,362-25/x],.1,2.4,blue)}
    {guide(92+230*v,362-25/v,92+230*v,362)}
    {dot(92+230*v,362-25/v,9,red)}
    {label(157,94,'角秒',muted,22)}{label(570,394,'口径 / m',muted,22)}
    {cells(v,1.22*550e-9*206265/v,'口径 / m','瑞利角 / 角秒')}
  </>,v=>1.22*550e-9*206265/v,'瑞利角 / 角秒'),
  reverseB:scene('光由折射率 1.5 的玻璃射向空气。比较布儒斯特角和临界角。','玻璃内入射角 / °',.1,[0,33.7,41.8,50],v=>{
    const a=v*deg,b=asin(Math.min(1,1.5*sin(a)))
    return <>
      {rect(40,85,640,158,ice)}{line(40,243,680,243,ink)}
      {guide(360,71,360,417)}
      {label(114,130,'玻璃',blue)}{label(114,372,'空气',teal)}
      {arrow(360-150*sin(a),243-150*cos(a),360,243,blue)}
      {arrow(360,243,360+143*sin(a),243-143*cos(a),red)}
      {1.5*sin(a)<=1&&arrow(360,243,360+158*sin(b),243+158*cos(b),teal)}
      {label(360,467,1.5*sin(a)>1?'全反射':(abs(v-33.7)<.08?'反射光为 s 偏振':'折射角 '+n(b/deg)+'°'),ink,30)}
    </>
  }),
  snell:scene('光从空气入射玻璃，折射率 1.50。角度都从法线量起。','入射角 / °',1,[0,30,45,75],v=>{
    const a=v*deg,b=asin(sin(a)/1.5)
    return <>
      {rect(40,224,640,165,mint)}
      {line(40,224,680,224,ink)}{guide(360,45,360,389)}
      {arrow(360-151*sin(a),224-151*cos(a),360,224,blue)}
      {arrow(360,224,360+151*sin(b),224+151*cos(b),teal)}
      {curve(t=>[360-63*sin(t),224-63*cos(t)],0,a,blue,3)}
      {curve(t=>[360+74*sin(t),224+74*cos(t)],0,b,teal,3)}
      {cells(v,b/deg,'空气中 / °','玻璃中 / °')}
    </>
  },v=>asin(sin(v*deg)/1.5)/deg,'折射角 / °'),
  depth:scene('水中点光源的真实深度为 1 m。比较不同方向光线反向延长后的轴截距。','空气中观察角 / °',1,[0,10,30,60],v=>{
    const a=v*deg,b=asin(.75*sin(a)),x=240+211*tan(b),y=211*(v===0?.75:tan(b)/tan(a))
    return <>
      {rect(40,167,640,236,ice)}{guide(240,52,240,390)}
      {arrow(240,378,x,167,blue)}{arrow(x,167,x+93*sin(a),167-93*cos(a),teal)}
      {guide(x,167,240,167+y,red)}
      {dot(240,378,8,blue)}{dot(240,167+y,8,red)}
      {label(142,378,'实物',blue)}{label(142,167+y,'虚像',red)}
      {label(360,466,'视深 '+n(y/211)+' m',red)}
    </>
  },v=>v===0?.75:tan(asin(.75*sin(v*deg)))/tan(v*deg),'视深 / m'),
  mirrorImage:scene('近轴凹面镜，焦距 10 cm。蓝、绿箭头分别为实物和实像。','物距 / cm',1,[15,20,30,40],v=>{
    const p=10*v/(v-10)
    return <>
      {line(34,238,664,238,rule)}{line(608,70,608,402,ink,6)}
      {arrow(608-13*v,238,608-13*v,178,blue)}
      {arrow(608-13*p,238,608-13*p,238+60*p/v,teal)}
      {line(608-13*v,178,608,178,red,2)}{line(608,178,608-13*p,238+60*p/v,red,2)}
      {dot(478,238,7,ink)}{label(478,284,'F',ink)}
      {cells(v,p,'物距 / cm','像距 / cm')}
    </>
  },v=>10*v/(v-10),'像距 / cm'),
  refractImage:scene('球面折射近轴模型。空气到玻璃，n₂ = 1.5，曲率半径 10 cm。','物距 / cm',1,[30,40,60],v=>{
    const p=1.5/(.05-1/v)
    return <>
      {line(46,225,678,225,rule)}
      {curve(a=>[350-40*cos(a),225+40*sin(a)],-1.25,1.25,ink)}
      {dot(310-4*v,225,9,blue)}{dot(310+4*p,225,9,teal)}
      {repeat(2,i=><>{line(310-4*v,225,310,209+32*i,blue)}
        {line(310,209+32*i,310+4*p,225,teal)}</>)}
      {label(185,131,'空气',blue)}{label(516,131,'玻璃',teal)}
      {label(360,330,'近轴光线按顶点平面折转',muted,24)}
      {cells(v,p,'物距 / cm','像距 / cm')}
    </>
  },v=>1.5/(.05-1/v),'像距 / cm'),
  lensShape:scene('对称双凸薄透镜，空气中，玻璃折射率 1.5。光线按近轴模型绘制。','曲率半径大小 / cm',1,[10,20,30],v=><>
    {label(360,48,'曲率越大，平行光会聚越快',ink)}
    {line(57,232,663,232,rule)}
    {repeat(2,i=>curve(t=>[285+(i*2-1)*360*(1-t*t)/v,232+t*139],-1,1,blue))}
    {repeat(5,i=><>{line(50,152+40*i,285,152+40*i,teal,2)}
      {line(285,152+40*i,285+11*v,232,teal,2)}</>)}
    {dot(285+11*v,232,9,red)}{label(285+11*v,277,'F',red)}
    {label(360,457,'焦距 '+n(v)+' cm',blue,29)}
  </>,v=>v,'焦距 / cm'),
  microscope:scene('显微镜调到末像在无穷远。物镜焦距 1 cm，目镜焦距 5 cm，明视距离 25 cm。','光学筒长 / cm',.5,[10,15,20],v=><>
    {label(360,54,'中间像落在目镜物方焦平面上',ink)}
    {line(46,214,677,214,rule)}
    {line(146,93,146,373,blue,7)}{line(242+16*v,93,242+16*v,373,teal,7)}
    {arrow(146-16*(1+1/v),214,146-16*(1+1/v),207,red,3,5)}
    {arrow(162+16*v,214,162+16*v,214+7*v,red)}
    {measure(162,162+16*v,135,'光学筒长')}
    {label(121,400,'物镜',blue,24)}{label(242+16*v,400,'目镜',teal,24)}
    {label(360,468,'角放大率的大小 '+n(5*v),ink)}
  </>,v=>5*v,'角放大率大小'),
  countGas:scene('取 1 cm³ 理想气体，温度 300 K。用每个分子平均占有的体积估算中心间距。','压强 / kPa',1,[10,50,100,200],v=>{
    const d=(1.380649e-23*300/(v*1000))**(1/3)*1e9
    return <>
      {label(360,47,'按平均间距排列，仅用于比较数量级',ink,26)}
      {repeat(15,i=>dot(360+23*d*(i%5-2),214+23*d*(Math.floor(i/5)-1),6,teal))}
      {measure(360,360+23*d,226,'',red,true)}
      {cells(v*1e-22/(1.380649e-23*300),d,'分子数 / 10¹⁹','间距 / nm')}
    </>
  },v=>(1.380649e-23*300/(v*1000))**(1/3)*1e9,'平均间距 / nm'),
  equilibrium:scene('等量同种理想气体，容器等容绝热，隔板导热。温差按指数规律衰减。','时间 / 弛豫时间',.05,[0,1,2,5],t=><>
    {label(360,51,'隔板传热，总内能不变',ink)}
    {repeat(2,i=><>
      {rect(75+285*i,100,285,235,i?ice:mint,rule,6)}
      {bar(196+285*i,301,43,115+(i?-80:80)*exp(-t),i?teal:blue)}
    </>)}
    {line(360,100,360,335,ink,6)}
    {arrow(360-95*exp(-t),355,360+95*exp(-t),355,red)}
    {cells(300+100*exp(-t),300-100*exp(-t),'左侧温度 / K','右侧温度 / K')}
  </>),
  forcePair:scene('用 Lennard-Jones 势示意分子相互作用。沿间距增大的方向取正。','间距 / 平衡距离',.01,[.92,1,1.2,1.5,2],v=>{
    const f=(r:number)=>r**-13-r**-7
    return <>
      {dot(133,77,23,blue)}{dot(133+214*v,77,23,teal)}
      {arrow(133+214*v,77,133+214*v+96*f(v),77,red,4)}
      {line(86,316,658,316,muted)}{line(86,140,86,391,muted)}
      {curve(r=>[86+(r-.92)*526,316-152*f(r)],.92,2,blue)}
      {dot(86+(v-.92)*526,316-152*f(v),8,red)}
      {label(303,185,'斥力为正',muted,25)}{label(481,367,'引力为负',muted,25)}
      {label(360,456,v<1?'短程排斥':v===1?'合力为零':'吸引',ink,29)}
    </>
  },v=>v**-13-v**-7,'约化力 / 12'),
  wander:scene('二维随机游走的一条固定样本。每隔同样长的时间记录悬浮粒子的位置。','记录步数',1,[0,10,30,60,100],v=>{
    let x=349,y=262
    const path=Array.from({length:v},(_,i)=>{
      const a=tau*(sin(378.7*(i+1))*4738.91%1)
      x+=11*cos(a);y+=11*sin(a)
      return x+','+y
    })
    return <>
      {label(360,52,'一次轨迹不能代表平均位移',ink)}
      <polyline points={'349,262 '+path.join(' ')} fill="none" stroke={blue} strokeWidth="3" strokeLinejoin="round"/>
      {guide(349,262,x,y,red)}{dot(349,262,7,teal)}{dot(x,y,9,red)}
      {label(360,456,'红线为首末记录点之间的位移',muted)}
    </>
  },undefined,'',10),
  thermalEnergy:scene('理想气体的平均平动动能，每个平动自由度贡献半个 kT。','温度 / K',10,[100,300,600,900],v=><>
    {label(360,50,'三个方向的平均贡献相等',ink)}
    {repeat(3,i=><>
      {rect(170+i*157,89,66,250,ice)}
      {bar(170+i*157,339,66,250*v/900,[blue,teal,violet][i])}
      {label(203+i*157,376,['x','y','z'][i],ink)}
    </>)}
    {cells(.5*v*.01380649,1.5*v*.01380649,'单方向 / 10⁻²¹ J','总平动 / 10⁻²¹ J')}
  </>,v=>1.5*v*.01380649,'平均平动动能 / 10⁻²¹ J'),
  maxwellMarks:scene('平衡氮气，摩尔质量 28 g/mol。速率概率密度下的总面积保持为一。','温度 / K',10,[150,300,600,1200],v=>{
    const p=sqrt(2*8.3144626*v/.028)
    const f=(z:number)=>4/sqrt(PI)*(z/p)**2*exp(-((z/p)**2))/p
    return <>
      {label(360,45,'最概然速率、平均速率与方均根速率',ink,27)}
      {line(45,343,675,343,rule)}
      {curve(z=>[45+.45*z,343-88000*f(z)],0,1400,ink)}
      {repeat(3,i=>{
        const z=p*[1,2/sqrt(PI),sqrt(1.5)][i],x=45+.45*z,c=[blue,teal,red][i]
        return <>
          {line(x,343,x,343-88000*f(z),c,3)}{dot(x,343-88000*f(z),6,c)}
          {label(149+211*i,408,['最概然','平均','方均根'][i],c)}
          {label(149+211*i,462,n(z)+' m/s',c,27)}
        </>
      })}
    </>
  },v=>sqrt(2*8.3144626*v/.028),'最概然速率 / (m/s)',300),
  freePath:scene('硬球气体中一条示意轨迹。各次飞行长度不同，取已完成的总路程除以飞行次数。','自由飞行次数',1,[1,3,5,8],v=>{
    const points=[[67,276],[114,141],[242,175],[262,313],[385,224],[415,103],[510,123],[558,343],[658,305]]
    let sum=0
    return <>
      {label(360,43,'两次连续碰撞之间的路程',ink)}
      {repeat(v,i=>{
        const [x,y]=points[i],[a,b]=points[i+1]
        sum+=Math.hypot(a-x,b-y)/100
        return <>{line(x,y,a,b,i===v-1?teal:blue,4)}{dot(x,y,9,ink)}</>
      })}
      {dot(points[v][0],points[v][1],9,red)}
      {cells(sum,sum/v,'总路程 / 单位长度','样本平均 / 单位长度')}
    </>
  }),
  volumeLoss:scene('一摩尔范德瓦耳斯气体。单独比较排除体积与吸引两项的压强修正。','摩尔体积 / b',.05,[2,3,5,10],v=>{
    const d=500/v
    return <>
      {label(360,50,'排除体积 b 与可用体积',ink)}
      {rect(110,109,500,161,mint,rule,4)}{rect(110,109,d,161,ice,rule)}
      {label(110+d/2,189,'b',blue)}{label(360+d/2,189,'Vₘ − b',teal)}
      {measure(110,610,304,'Vₘ',ink,true)}
      {cells(v/(v-1),1/(v*v),'排斥项压力 / 理想值','吸引修正量 / (a/b²)')}
    </>
  }),
  slitProjection:scene('远场把两束光看作平行光。H 是上缝到下缝出射线的垂足。','观察角 / °',1,[0,15,30,45],v=>{
    const a=v*deg,c=cos(a),s=sin(a),x=158+189*s*c,y=342-189*s*s
    return <>
      {label(360,44,'同一波面上的两点等相位',ink)}
      {line(158,80,158,417,rule,8)}
      {guide(158,342,630,342)}
      {arrow(158,153,158+110*c,153-110*s,blue,4)}
      {arrow(158,342,158+396*c,342-396*s,teal,4)}
      {line(158,153,x,y,red,3)}
      {line(158,342,x,y,teal,7)}
      {dot(158,153,8,blue)}{dot(158,342,8,teal)}
      {label(111,151,'S₁',blue)}{label(111,351,'S₂',teal)}
      {label(118,249,'d',muted)}
      {v>3&&<>{dot(x,y,8,red)}{label(x+22,y+32,'H',red)}
        {line(x+13*c,y-13*s,x+13*(c-s),y-13*(s+c),red,2)}
        {line(x+13*(c-s),y-13*(s+c),x-13*s,y-13*c,red,2)}</>}
      {curve(t=>[158+251*cos(t),342-251*sin(t)],0,a,ink,3)}
      {label(472,378,'θ = '+n(v)+'°',ink)}
      {label(360,461,'S₂H / d = sin θ = '+n(s),teal,30)}
    </>
  },v=>sin(v*deg),'波程差 / d',30),
  oilOrders:scene('空气、油膜、玻璃依次为 1、1.20、1.50。正入射，两次反射相移相同，真空波长 600 nm。','局部厚度 / nm',1,[0,250,500,750,800],v=>{
    const x=71+v*.73
    return <>
      {label(360,52,'每增加 250 nm，反射光又一次相长',ink)}
      {repeat(4,i=>guide(71+182.5*i,89,71+182.5*i,330))}
      {line(71,330,655,330,rule)}
      {curve(a=>[71+.73*a,330-201*cos(PI*a/250)**2],0,800,blue)}
      {dot(x,330-201*cos(PI*v/250)**2,10,red)}
      {repeat(4,i=>label(71+182.5*i,373,i*250,ink,24))}
      {label(360,447,'往返光程 / λ = '+n(v/250),teal,29)}
      {label(360,487,'按两束光的调制度示意',muted,22)}
    </>
  }),
  ringMotion:scene('固定干涉级与波长。选取起初在中心的圆环，用正切给出它在焦面上的相对半径。','镜间距 / 初始值',.001,[1,1.005,1.01,1.02],v=>{
    const r=sqrt(v*v-1)
    return <>
      {label(360,50,'同一级圆环向哪里移动？',ink)}
      {ring(360,227,156,rule,ice)}
      {repeat(3,i=>ring(360,227,678*sqrt((v/(1-.002*i))**2-1),i?rule:teal,'none',i?3:7))}
      {dot(360,227,5,ink)}
      {cells(1/v,r,'cos i','环半径 / 焦距')}
    </>
  },v=>sqrt(v*v-1),'环半径 / 焦距'),
  gasCell:scene('干涉仪单臂中往返穿过 10.0 cm 气室，真空波长 546 nm。','折射率增量 / 10⁻⁴',.001,[0,1,2,2.927,4],v=><>
    {label(360,47,'气室中光程的增量要计算两次',ink)}
    {rect(155,111,368,168,mint,teal,6)}
    {line(604,95,604,297,ink,9)}
    {arrow(69,151,602,151,blue,4)}
    {arrow(602,236,69,236,teal,4)}
    {label(336,202,'n = '+(1+v*.0001).toFixed(7),ink)}
    {measure(155,523,326,'10.0 cm',ink,true)}
    {cells(20*v,20*v/.546,'往返光程增量 / μm','条纹移动数')}
  </>,v=>20*v/.546,'条纹移动数'),
  glassPlate:scene('空气中的平行玻璃板，折射率 1.5。比较前后两个界面的法线。','入射角 / °',.1,[0,30,56.3,70],v=>{
    const a=v*deg,b=asin(sin(a)/1.5),x=307+151*tan(b)
    return <>
      {rect(41,165,638,151,ice)}
      {guide(307,42,307,299)}{guide(x,183,x,408)}
      {arrow(307-122*sin(a),165-122*cos(a),307,165,blue)}
      {arrow(307,165,307+112*sin(a),165-112*cos(a),red,3)}
      {arrow(307,165,x,316,blue)}
      {arrow(x,316,x+85*sin(a),316+85*cos(a),teal)}
      {arrow(x,316,x+129*sin(b),316-129*cos(b),red,3)}
      {label(154,249,'玻璃',ink,26)}
      {cells(v,b/deg,'前表面入射角 / °','后表面入射角 / °')}
    </>
  },v=>asin(sin(v*deg)/1.5)/deg,'内角 / °',56.3),
  submerged:scene('空气至水取布儒斯特角。板的法线向远离水中光线的一侧转动。','板的倾角 / °',.01,[0,5,11.82,16],v=>{
    const a=atan(1.333),r=PI/2-a,t=v*deg,x=232+164*tan(r),y=308
    return <>
      {rect(40,144,640,239,ice)}
      {line(40,144,680,144,muted)}
      {label(91,88,'空气',ink,24)}{label(86,220,'水',ink,25)}
      {guide(232,32,232,289)}
      {arrow(232-139*sin(a),144-139*cos(a),232,144,blue)}
      {arrow(232,144,232+127*sin(a),144-127*cos(a),teal)}
      {arrow(232,144,x,y,blue)}
      {guide(x+153*sin(t),y-153*cos(t),x-81*sin(t),y+81*cos(t),red)}
      {line(x-220*cos(t),y-220*sin(t),x+220*cos(t),y+220*sin(t),ink,7)}
      {arrow(x,y,x+151*sin(r+2*t),y-151*cos(r+2*t),teal)}
      {curve(b=>[x+70*sin(b),y-70*cos(b)],-r,t,red,3)}
      {label(183,358,'玻璃板',ink)}
      {cells((r+t)/deg,atan(1.517/1.333)/deg,'第二次入射角 / °','水至玻璃起偏角 / °')}
    </>
  },v=>90-atan(1.333)/deg+v,'第二次入射角 / °',11.82),
  immersion:scene('双凸薄透镜，折射率 1.5，两面曲率半径大小均为 10 cm。','环境折射率',.001,[1,1.2,1.333,1.5,1.6],v=>{
    const power=20*(1.5/v-1)
    return <>
      {label(360,43,'焦度为零时，光线不再会聚',ink)}
      {line(46,243,659,243,rule)}
      {repeat(2,i=>curve(t=>[266+(i*2-1)*33*(1-t*t),243+t*140],-1,1,blue))}
      {repeat(4,i=><>
        {line(50,153+i*60,266,153+i*60,teal,3)}
        {line(266,153+i*60,649,243+(i*60-90)*(1-.16*power),teal,3)}
      </>)}
      {label(360,453,'焦度  '+n(power)+' m⁻¹',teal,29)}
    </>
  },v=>20*(1.5/v-1),'焦度 / m⁻¹'),
  ruler:scene('毫米尺读数。真空波长 546.1 nm，缝宽 0.10 mm，焦距 50 cm。','焦面位置 / mm',.0005,[-5.461,-2.7305,0,2.7305,5.461],x=>{
    const width=2.7305
    const I=(v:number)=>abs(v)<1e-10?1:(sin(PI*v/width)/(PI*v/width))**2
    const px=(v:number)=>360+52*v
    return <>
      {label(360,40,'从第一对暗纹量出中央主峰宽度',ink)}
      {line(46,289,674,289,rule)}
      {curve(v=>[px(v),289-189*I(v)],-6,6,blue,4,350)}
      {repeat(13,i=><>
        {line(px(i-6),289,px(i-6),299,muted)}
        {i%2===0&&label(px(i-6),327,i-6,muted,22)}
      </>)}
      {repeat(2,i=>guide(px((2*i-1)*width),110,px((2*i-1)*width),385,teal))}
      {measure(px(-width),px(width),379,'5.46 mm',teal)}
      {line(px(x),78,px(x),295,red,2)}
      {dot(px(x),289-189*I(x),8,red)}
      {label(360,460,'相对光强  '+num(I(x),4),red,29)}
    </>
  },undefined,'',0),
  missingThird:scene('波长 600 nm，光栅常数 2400 nm，最小缝宽 800 nm。只画主极大可能出现的方向。','级次',1,[0,1,2,3,4],v=>{
    const a=asin(v/4)
    return <>
      {label(343,44,'第三级缺失，第四级沿光栅表面掠出',ink,26)}
      {line(106,82,106,366,ink,6)}
      {repeat(5,i=>{
        const t=asin(i/4)
        return line(106,364,106+266*cos(t),364-266*sin(t),i===3?red:rule,3,i===3?'6 8':undefined)
      })}
      {arrow(106,364,106+247*cos(a),364-247*sin(a),v===3?red:blue,5)}
      {label(519,160,'sin θ = k / 4',ink,29)}
      {label(517,245,v===3?'包络零点':v===4?'掠射方向':'屏上有亮纹',v>=3?red:teal,27)}
      {cells(v,a/deg,'光栅级次','衍射角 / °')}
    </>
  },v=>asin(v/4)/deg,'方向 / °',2),
  sodium:scene('稀薄钠原子气体，摩尔质量 0.023 kg/mol，按经典热平衡估算。','温度 / mK',.01,[.06,.12,.24,.48,.96],v=><>
    {label(360,54,'先把毫开换算成开尔文',ink)}
    {line(78,370,648,370,rule)}{line(78,92,78,370,rule)}
    {curve(z=>[78+563*z,370-262*sqrt(3*8.314*z/23)],0,1,blue)}
    {guide(78+563*v,370,78+563*v,370-262*sqrt(3*8.314*v/23),teal)}
    {dot(78+563*v,370-262*sqrt(3*8.314*v/23),8,red)}
    {label(165,108,'方均根速率',muted,24)}
    {cells(v*.001,sqrt(3*8.314*v/23),'温度 / K','速率 / (m/s)')}
  </>,v=>sqrt(3*8.314*v/23),'方均根速率 / (m/s)',.24),
  oxygen:scene('相同温度下，氢气的摩尔质量约为氧气的十六分之一。','温度 / K',1,[200,273,400,600],v=>{
    const speed=sqrt(3*8.314*v/.032)
    return <>
      {label(360,45,'同一速度标尺，箭头长度之比不随温度变',ink,25)}
      {repeat(2,i=><>
        {label(106,155+142*i,i?'氢气':'氧气',ink)}
        {arrow(175,148+142*i,175+(i?4:1)*speed*.177,148+142*i,i?teal:blue,8)}
      </>)}
      {cells(speed,4*speed,'氧气方均根速率 / (m/s)','氢气方均根速率 / (m/s)')}
    </>
  },undefined,'',273),
  twoMoles:scene('氧气和氦气各两摩尔，温度在室温附近，忽略振动。','温升 / K',1,[0,25,50,100],v=><>
    {label(360,46,'每列按储能的自由度分格',ink)}
    {repeat(2,i=>repeat(i?3:5,j=>bar(139+344*i,360-51*j*v/100,100,.48*v,j<3?blue:teal)))}
    {line(68,360,655,360,rule)}
    {label(360,398,'蓝色为平动，绿色为转动',muted,22)}
    {cells(5*8.314*v/1000,3*8.314*v/1000,'氧气 / kJ','氦气 / kJ')}
  </>),
  summit:scene('等温大气估算，273 K，摩尔质量 29 g/mol。取恒定重力加速度 9.8 m/s²。','海拔 / m',1,[0,4000,8848,10000],v=>{
    const f=(h:number)=>exp(-.029*9.8*h/(8.314*273))
    return <>
      {label(360,46,'以海平面气压作单位',ink)}
      {line(71,358,648,358,muted)}{line(71,358,71,95,muted)}
      {curve(h=>[71+.056*h,358-252*f(h)],0,10000,blue)}
      {guide(71+.056*v,358,71+.056*v,358-252*f(v),teal)}
      {dot(71+.056*v,358-252*f(v),9,teal)}
      {label(540,390,'海拔 / m',muted,22)}
      {cells(v,f(v),'海拔 / m','气压比')}
    </>
  },v=>exp(-.029*9.8*v/(8.314*273)),'气压比',8848),
  rareGas:scene('温度 273 K，碰撞直径 0.35 nm。横轴压强与纵轴平均自由程均用对数刻度。','抽气进度 / %',1,[0,25,50,75,100],stage=>{
    const v=Math.log10(101300*(1.333/101300)**(stage/100))
    const length=1.380649e-23*273/(sqrt(2)*PI*(3.5e-10)**2*10**v)
    return <>
      {label(360,49,'等温减压与平均自由程',ink)}
      {line(110,369,620,369,rule)}{line(110,369,110,101,rule)}
      {label(170,95,'lg (λ / m)',muted,24)}
      {label(586,399,'lg (p / Pa)',muted,23)}
      {line(110,133,611,333.4,blue,4)}
      {dot(110+100*v,133+40*v,9,red)}
      {cells(10**v,length*1e3,'压强 / Pa','自由程 / mm')}
    </>
  }),
  nebula:scene('中性氢原子，20 K，硬球碰撞直径 0.10 nm。取一年 365.25 天。','数密度 / cm⁻³',1,[10,25,50,100],v=>{
    const speed=sqrt(8*8.314*20/(PI*.001)),time=1/(sqrt(2)*PI*1e-20*v*1e6*speed)
    return <>
      {label(360,52,'固定温度，比较平均等待时间',ink)}
      {line(86,360,647,360,rule)}{line(86,360,86,86,rule)}
      {curve(z=>[86+5.5*z,360-2320/z],10,100,blue)}
      {guide(86+5.5*v,360,86+5.5*v,360-2320/v,teal)}
      {dot(86+5.5*v,360-2320/v,8,teal)}
      {label(235,107,'等待时间',muted,24)}{label(524,390,'数密度',muted,24)}
      {cells(1e9/time,time/31557600,'碰撞频率 / 10⁻⁹ Hz','平均时间 / 年')}
    </>
  },undefined,'',50),
}
