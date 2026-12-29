import { type Model, blue, teal, ink, muted, rule, red, ice, mint, PI, deg, sin, cos, atan2, sqrt, exp, abs, num, rect, dot, ring, guide, arrow, label, line, repeat, measure, arc, sym, curve, spring, block } from './kit'

// τ = ω₀t. Keep the full angular coordinate (no wrapping at ±π).
// RK4 Δτ = .005. Every twentieth point is a slider tick.
function drivenTrace(start:number) {
  const points:number[]=[]
  let x=start, v=0
  const dt=.005,h=.0025
  const a=(t:number,q:number,w:number)=>-.2*w-(1+.9*sin(1.7*t))*sin(q)
  for(let j=0;j<=12800;j++){
    if(j%20===0) points.push(x)
    const t=j*dt, a1=a(t,x,v), v2=v+h*a1, a2=a(t+h,x+h*v,v2)
    const v3=v+h*a2, a3=a(t+h,x+h*v2,v3), v4=v+dt*a3, a4=a(t+dt,x+dt*v3,v4)
    x+=dt*(v+2*v2+2*v3+v4)/6
    v+=dt*(a1+2*a2+2*a3+a4)/6
  }
  return {points,line:points.map((q,j)=>(87+.9*j)+','+(248-52*q).toFixed(2)).join(' ')}
}
let comparison: ReturnType<typeof drivenTrace>[] | undefined

// Period integral divided by its zero-amplitude limit. A sine substitution
// removes the square-root singularity at a turning point.
function periodRatio(a:number) {
  const k=sin(a*deg/2)
  let sum=0
  for(let i=0;i<128;i++) sum+=1/sqrt(1-(k*sin((i+.5)*PI/256))**2)
  return sum/128
}
function track(x:number) {
  return <g>
    {line(40,152,685,152,ink,5)}{line(40,73,40,152,ink,8)}
    {guide(395,50,395,161,muted)}
    {spring(40,x-34,115,10,teal,19)}
    {block(x,115,68,69,'m',blue,ice)}
    {dot(395,153,6,red)}
  </g>
}
export const oscillations: Record<string,Partial<Model>> = {
  lcPeak:{
    x:'电容 / pF',min:30,max:480,step:1,start:120,stops:[30,120,270,480],presets:[[30,'四分之一'],[120,'原值'],[480,'四倍']],
    model:'电感 260 μH，初始电压 1 V，初始电流为零。将电容改为原值的四分之一或四倍。',
    draw:v=>{
      const c=v*1e-12,l=.00026
      return <>
        {label(359,53,'初始电荷  '+num(v)+' pC',ink,32)}
        {repeat(2,i=>{
          const f=i?sqrt(c/l)*1000:1/(2*PI*sqrt(l*c))*1e-6,y=178+i*194,b=i?teal:blue
          return <>{label(359,y-31,(i?'电流振幅  ':'频率  ')+num(f,3)+(i?' mA':' MHz'),b,32)}
            {rect(74,y,572,31,'white',rule,4)}{rect(74,y,286*f/(i?.679:.901),31,b,'none',4)}
            {guide(360,y-8,360,y+49,ink)}
            {label(360,y+82,'原值',muted,24)}
          </>
        })}
      </>
    },
  },
  drivenPair:{
    x:'时间 ω₀t',min:0,max:64,step:.1,start:0,stops:[0,16,32,40,48,56,64],pauseAt:[16,40,56],forwardOnly:true,
    tourSeconds:15,presets:[[0,'起点'],[16,'前段'],[40,'分离'],[48,'靠近'],[56,'再分离']],
    model:'初角为 1 和 1.001 弧度，初角速度均为零。纵坐标为摆角，读数为同一时刻两摆角之差的绝对值。',
    drag:([x])=>(x-87)/9,
    draw:t=>{
      const pair=comparison ??= [1,1.001].map(drivenTrace)
      const j=Math.round(t*10),x=87+9*t
      return <>
        {label(192,45,'初角 1 rad',blue,27)}{label(507,45,'初角 1.001 rad',red,27)}
        {line(87,82,87,417,muted,2.6)}{line(87,248,669,248,muted,2.6)}
        {repeat(3,i=><>
          {label(56,152+i*104,String(2-i*2),muted,25)}
          {guide(87,144+i*104,663,144+i*104,rule)}
        </>)}
        {repeat(5,i=><>{guide(87+144*i,82,87+144*i,411,rule)}
          {label(87+i*144,437,String(i*16),muted,24)}</>)}
        {sym(52,95,'θ',muted,30)}
        {line(x,82,x,404,ink,2)}
        {pair.map(({points,line},i)=><g key={i}>
          <polyline points={line} stroke={i?red:blue} strokeWidth={i?3.5:4.5} strokeDasharray={i?'11 7':undefined} fill="none"/>
          {dot(x,248-52*points[j],i?6:10,i?red:blue)}
        </g>)}
        {label(363,490,'角度差  '+num(abs(pair[1].points[j]-pair[0].points[j]),4)+' rad',ink,29)}
      </>
    },
  },
  finiteSwing:{
    x:'振幅 / °',min:0,max:60,step:.5,start:5,stops:[0,2,5,10,30,60],
    model:'刚性轻杆摆，忽略阻力。周期增量由能量积分数值计算，再与二阶近似比较。力矩误差以线性项大小为基准。',
    presets:[[2,'2°'],[5,'5°'],[10,'10°'],[30,'30°'],[60,'60°']],
    draw:v=>{
      const a=v*deg,values=[a*a/16,periodRatio(v)-1,v===0?0:1-sin(a)/a]
      return <>
        {guide(170,150,170,386)}{arc(170,150,166,-PI/2-a,-PI/2+a,teal,5)}
        {line(170,150,170+166*sin(a),150+166*cos(a),ink,5)}
        {dot(170,150,8,ink)}{dot(170+166*sin(a),150+166*cos(a),15,blue)}
        {label(170,411,'振幅  '+num(v)+'°',blue,30)}
        {repeat(3,i=><>
          {label(514,72+148*i,['相对周期增量 · 近似','相对周期增量 · 积分','端点力矩相对误差'][i],muted,25)}
          {label(514,130+148*i,num(100*values[i],4)+'%',i===2?teal:blue,36)}
        </>)}
      </>
    },
  },
  timeEnergy:{
    x:'时间 t / T',min:0,max:1,step:.0025,start:0,stops:[0,.125,.25,.375,.5,.75,1],
    pauseAt:[.25,.5,.75],tourSeconds:10,
    model:'从正端点释放，能量除以总能量。横轴为时间，竖线标出小球当前所处的时刻。',
    drag:([x])=>(x-64)/588,
    draw:t=><>
      {track(395+204*cos(2*PI*t))}
      {label(181,211,'势能占比',blue)}{label(533,211,'动能占比',teal)}
      {line(64,409,652,409,muted,2)}{guide(64,249,652,249,rule)}
      {repeat(5,i=><>
        {guide(64+147*i,243,64+147*i,409,rule)}
        {label(64+147*i,462,['0','T/4','T/2','3T/4','T'][i],muted)}
      </>)}
      {label(34,259,'1',muted)}{label(34,417,'0',muted)}
      {line(64+588*t,235,64+588*t,426,red,2.6)}
      {repeat(2,i=>{
        const y=(u:number)=>409-160*(i?sin:cos)(2*PI*u)**2,c=i?teal:blue
        return <>{curve(u=>[64+588*u,y(u)],0,1,c,4)}{dot(64+588*t,y(t),9,c)}</>
      })}
    </>,
  },
  oilDrops:{
    x:'接住的滴数 n',min:0,max:12,step:1,start:0,stops:[0,1,4,8,12],discrete:true,
    model:'每滴质量取空容器的四分之一。蓝色为剩余振幅，绿色为接住下一滴所需的时间，以初始半周期为单位。',
    draw:n=>{
      const r=sqrt(1+n/4)
      return <>
        {label(360,56,'总质量 / 空容器质量  =  '+num(r*r),ink,30)}
        {repeat(2,i=>{
          const y=i?360:156,v=i?r:1/r,c=i?teal:blue
          return <>
            {label(360,y-26,(i?'半周期比  ':'振幅比  ')+num(v,3),c,30)}
            {rect(84,y,552,38,'white',rule,4)}
            {rect(84,y,276*v,38,c,'none',4)}
            {guide(360,y-8,360,y+58,ink)}
            {repeat(3,j=>label(84+276*j,y+90,String(j),muted,25))}
          </>
        })}
      </>
    },
  },
  ellipseSize:{
    x:'振幅比 A₂ / A₁',min:.25,max:1.25,step:.01,start:.5,stops:[.25,.5,.75,1,1.25],
    model:'相位差固定为正九十度。两坐标轴按同一比例绘制，虚线圆半径为 A₁。',
    drag:([,y])=>abs(249-y)/151,
    draw:v=><>
      {arrow(102,249,617,249,muted,2.5)}{arrow(359,468,359,31,muted,2.5)}
      {sym(620,289,'x')}{sym(396,45,'y')}
      {ring(359,249,151,rule)}
      {curve(u=>[359+151*cos(u),249+151*v*sin(u)],0,2*PI,blue,5)}
      {line(359,249,510,249,teal,5)}{line(359,249,359,249-151*v,red,5)}
      {dot(510,249,9,teal)}{dot(359,249-151*v,9,red)}
      {sym(532,221,'A₁',teal)}{sym(327,259-151*v,'A₂',red)}
      {label(359,493,v===1?'两轴等长，轨迹为圆':'两轴不等长',ink,26)}
    </>,
  },
  sixArrows:{
    x:'相邻初相差 / °',min:0,max:120,step:1,start:24,stops:[0,30,60,90,120],
    model:'六个等幅、同方向、同频率的振动。蓝色为各分振动的振幅矢量，红色为合矢量。',
    presets:[[0,'同相'],[30,'相差 30°'],[60,'相差 60°'],[120,'相差 120°']],
    draw:v=>{
      const X=[0],Y=[0]
      for(let j=0;j<6;j++){
        X.push(X[j]+94*cos((j-2.5)*v*deg))
        Y.push(Y[j]-94*sin((j-2.5)*v*deg))
      }
      const u=360-(Math.min(...X)+Math.max(...X))/2,h=247-(Math.min(...Y)+Math.max(...Y))/2
      return <>
        {label(360,48,'6 个等长矢量',ink,28)}
        {repeat(6,i=>arrow(u+X[i],h+Y[i],u+X[i+1],h+Y[i+1],blue,5,19))}
        {v===0&&<>{guide(u,h,u,h+53)}{guide(u+X[6],h,u+X[6],h+53)}</>}
        {arrow(u,h+(v===0?53:0),u+X[6],h+(v===0?53:0),red,5)}
        {dot(u,h,7,ink)}{dot(u+X[6],h+Y[6],8,red)}
        {label(360,466,'合振幅 / 单个振幅  =  '+num(abs(X[6])/94,3),red,30)}
      </>
    },
  },
  decayByTime:{
    x:'时间 / s',min:0,max:300,step:1,start:0,stops:[0,87,174,300],tourSeconds:10,pauseAt:[87,174],
    model:'线性弱阻尼，振幅和平均能量均除以各自初值。横虚线为初值的九成，纵轴从 0.65 开始。',
    presets:[[0,'释放'],[87,'87 秒'],[174,'174 秒']],
    drag:([x])=>(x-91)/1.86,
    draw:t=><>
      {line(91,87,91,411,muted,2.6)}{line(91,411,649,411,muted,2.6)}
      {repeat(4,i=><>{label(91+186*i,451,String(i*100),muted)}
        {guide(91+186*i,108,91+186*i,410,rule)}</>)}
      {label(367,493,'时间 / s',muted,24)}
      {repeat(4,i=><>
        {label(52,119+86*i,num(1-i/10),muted,24)}
        {guide(91,110+86*i,649,110+86*i,i===1?red:rule)}
      </>)}
      {line(91+1.86*t,92,91+1.86*t,411,ink,2.6)}
      {repeat(2,i=>{
        const f=(u:number)=>exp(-.000605*(1+i)*u),y=(u:number)=>110+860*(1-f(u)),c=i?teal:blue
        return <>
          {curve(u=>[91+1.86*u,y(u)],0,300,c,4)}
          {dot(91+1.86*t,y(t),9,c)}
          {label(i?515:171,50,(i?'平均能量  ':'振幅  ')+num(100*f(t),3)+'%',c,29)}
        </>
      })}
    </>,
  },
  phaseTrial:{
    x:'已转过的角度 / °',min:0,max:360,step:1,start:0,stops:[0,30,60,90,120,180,360],
    model:'初相 60°，每秒逆时针转过 90°。浅色竖线标出位移 −4 cm。',forwardOnly:true,
    presets:[[0,'出发'],[60,'首次到达'],[90,'一秒'],[180,'再次到达']],
    pauseAt:[60,90,180],tourSeconds:10,
    drag:([x,y])=>(atan2(243-y,x-238)/deg+300)%360,
    draw:v=>{
      const a=(60+v)*deg,c=cos(a),x=238+176*c,y=243-176*sin(a)
      return <>
        {ring(238,243,176,rule)}{guide(150,65,150,422,teal)}
        {arrow(28,243,454,243,muted,2)}{guide(238,34,238,447,rule)}
        {sym(446,279,'x',muted)}{dot(150,243,7,teal)}
        {line(238,243,326,243-88*sqrt(3),rule,4)}
        {arc(238,243,176,60*deg,a,blue,5)}
        {arrow(238,243,x,y,ink,5)}{guide(x,y,x,243,blue)}
        {dot(x,y,8,ink)}{dot(x,243,11,blue)}
        {label(570,66,'经过时间',muted)}{label(570,116,num(v/90,3)+' s',ink,32)}
        {label(570,216,'水平位移',blue)}{label(570,266,num(8*c,3)+' cm',blue,32)}
        {label(570,366,'合力（右正）',red)}{label(570,416,num(-.2*PI**2*c,3)+' mN',red,32)}
        {label(238,484,'目标位置  −4 cm',teal,26)}
      </>
    },
  },
  twoStarts:{
    x:'已转过的角度 / °',min:0,max:360,step:1,start:0,stops:[0,30,60,90,180,300,360],
    model:'同时从 +4 cm 出发，初速度相反。比较第一次到达 −4 cm 的时刻。',forwardOnly:true,
    presets:[[0,'起点'],[60,'转过 1/6 圈'],[180,'转过半圈']],pauseAt:[60,180],tourSeconds:11,
    draw:v=><>
      {repeat(2,i=>{
        const b=(i?-60:60)*deg,a=b+v*deg,u=i?538:182,x=u+140*cos(a),y=235-140*sin(a),c=i?teal:blue
        return <>
          {label(u,51,i?'初速度向右':'初速度向左',c,30)}
          {ring(u,235,140,rule)}{guide(u-70,84,u-70,385,red)}
          {line(u-162,235,u+162,235,muted,2)}
          {line(u,235,u+70,235-140*sin(b),rule,4)}
          {arc(u,235,140,b,a,c,5)}{arrow(u,235,x,y,ink,4)}
          {guide(x,y,x,235,c)}{dot(x,235,10,c)}
          {label(u,439,num(8*cos(a),3)+' cm',c,32)}
        </>
      })}
      {label(360,492,'红虚线对应  −4 cm',red,25)}
    </>,
  },
  gravityArm:{
    x:'摆角 θ / °',min:-50,max:50,step:1,start:25,stops:[-45,-10,0,10,45],
    model:'绕悬点看重力矩，逆时针为正。画出重力的作用线，绿色线段为力臂。',
    drag:([x,y])=>atan2(x-235,y-77)/deg,
    presets:[[-35,'左侧'],[0,'平衡位置'],[10,'小角度'],[35,'右侧']],
    draw:v=>{
      const a=v*deg,x=235+231*sin(a),y=77+231*cos(a)
      return <>
        {rect(132,54,206,22,ice,muted,3)}
        {guide(235,77,235,435)}{arc(235,77,231,-PI/2-50*deg,-PI/2+50*deg,rule)}
        {line(235,77,x,y,ink,5)}{guide(x,77,x,y,red)}{line(235,77,x,77,teal,6)}
        {arc(235,77,89,-PI/2,-PI/2+a,blue,5)}
        {dot(235,77,7,ink)}{sym(234,41,'O')}
        {arrow(x,y,x,y+119,red,6)}{dot(x,y,15,blue)}
        {label(x,y+155,'mg',red,29)}
        {label(568,92,'力臂 / ℓ',teal,28)}
        {label(568,145,num(abs(sin(a)),3),teal,36)}
        {label(568,227,'力矩 / (mgℓ)',red,27)}
        {label(568,280,num(-sin(a),3),red,36)}
        {label(568,365,'−θ（弧度）',muted,27)}
        {label(568,418,num(-a,3),muted,36)}
      </>
    },
  },
  bowlRace:{
    x:'时间 / 滑动周期',min:0,max:2,step:.0025,start:0,stops:[0,.25,.5,1,1.1825,1.5,2],tourSeconds:13,
    model:'同一圆弧轨道，从相同的小摆角静止释放。两图中圆心到质点与球心的距离相同，采用小角近似。',
    presets:[[0,'释放'],[.25,'左图过底'],[1,'左图返回'],[1.1825,'右图返回']],pauseAt:[.25,1,1.1825],
    draw:t=>repeat(2,i=>{
      const a0=12*deg,a=a0*cos(2*PI*t*(i?sqrt(5/7):1)),r=i?30:0,f=(a0-a)*295/30,
        u=i?538:182,x=u+295*sin(a),y=51+295*cos(a),c=i?teal:blue
      return <>
        {label(u,38,i?'实心球纯滚动':'质点无摩擦滑动',c,29)}
        {guide(u,69,u,388)}{line(u,60,x,y,rule,2)}
        {arc(u,51,295+r,-PI/2-.54,-PI/2+.54,ink,4)}
        {arc(u,51,295,-PI/2-a0,-PI/2+a0,c,3)}
        {i===1&&<>{ring(x,y,r,c,mint,3)}
          {line(x,y,x+27*cos(f),y-27*sin(f),teal,5)}</>}
        {dot(x,y,7,c)}
        {label(u,461,'θ = '+num(a/deg,3)+'°',c,29)}
      </>
    }),
  },

  phaseLag:{
    x:'相位差 / °',min:-180,max:180,step:1,start:-90,stops:[-180,-90,0,90,180],
    model:'x₁ = A cos ωt，x₂ = A cos(ωt + Δφ)',
    draw:v=><>
      {arrow(57,250,687,250,muted,2.6)}{arrow(57,424,57,76,muted,2.6)}
      {label(160,48,'振动 1',blue)}{label(560,48,'振动 2',teal)}
      {repeat(5,i=><>{guide(57+146*i,106,57+146*i,400,rule)}{label(57+146*i,466,['0','T/2','T','3T/2','2T'][i],muted)}</>)}
      {curve(t=>[57+t*292,250-139*cos(t*2*PI)],0,2,blue,5)}
      {curve(t=>[57+t*292,250-139*cos(t*2*PI+v*deg)],0,2,teal,4)}
      {dot(349,111,9,blue)}{dot(349-292*v/360,111,9,teal)}
    </>,
  },

  damping:{
    stops:[0,.6,.9,.99,1,1.3,2],
    draw:(v,d)=><>
      {label(355,48,'稳态位移范围（相同静力位移）',ink)}
      {guide(361,79,361,414)}
      {repeat(2,i=>{
        const a=i?d.compare!(v):d.fn(v),x=54*a,y=173+173*i,c=i?teal:blue
        return <>
          {label(358,y-42,'ζ = '+(i?'0.3':'0.1'),c)}
          {rect(361-x,y-20,2*x,40,i?mint:ice,c,4)}
          {dot(361+x,y,9,c)}{dot(361-x,y,9,c)}
          {label(361,y+62,'振幅比  '+num(a,3),c)}
        </>
      })}
      {measure(307,415,470,'静位移的两倍')}
    </>,
  },
  freeDecay:{
    min:0,max:2,step:.01,start:.15,x:'阻尼比 ζ',model:'释放条件 x(0) = A，v(0) = 0。横轴为无量纲时间 ω₀t',
    stops:[0,.15,.5,1,1.5,2],
    draw:z=>{
      const r=sqrt(abs(1-z*z))
      const x=(t:number)=>exp(-z*t)*(z===1?1+t:z<1?cos(r*t)+z*sin(r*t)/r:Math.cosh(r*t)+z*Math.sinh(r*t)/r)
      return <>
        {label(365,47,z===0?'无阻尼':z<1?'欠阻尼':z===1?'临界阻尼':'过阻尼',blue,32)}
        {arrow(72,253,689,253,muted,2.4)}{arrow(72,438,72,60,muted,2.4)}
        {label(68,49,'x/A',muted)}{label(689,297,'ω₀t',muted,26,'end')}
        {repeat(4,i=><>{guide(72+i*191,99,72+i*191,407,rule)}{label(72+i*191,456,String(4*i),muted,24)}</>)}
        {curve(t=>[72+47.75*t,253-153*x(t)],0,12,blue,5)}
        {dot(72,100,8,red)}
      </>
    },
  },
  emosc:{
    x:'时间 t/T',min:0,max:1,start:.25,step:.0025,stops:[0,.25,.5,.75,1],tourSeconds:12,
    fn:u=>50*cos(2*PI*u)**2,compare:u=>50*sin(2*PI*u)**2,
    draw:(t,d)=>{
      const q=cos(2*PI*t),i=-sin(2*PI*t),e=d.fn(t)
      return <>
        {line(93,119,93,213,ink,5)}{line(93,282,93,376,ink,5)}
        {line(93,119,345,119,ink,5)}{line(93,376,345,376,ink,5)}
        <g transform="translate(345,119) rotate(90)">{spring(0,257,0,6,teal,29)}</g>
        {repeat(2,k=>{
          const y=k?282:213,f=q*(k?-1:1)
          return <>{line(33,y,153,y,ink,6)}
            <g opacity={abs(q)}>{repeat(4,j=>label(43+j*33,y+(k?33:-11),f>0?'+':'−',f>0?red:blue,24))}</g></>
        })}
        {arrow(218+101*i,119,218-101*i,119,red,7)}
        {label(233,65,'i = '+num(.1*i,3)+' A',red)}
        {label(227,432,'q = '+num(q*10,3)+' μC',blue)}
        {sym(101,259,'C')}{sym(413,256,'L')}
        {repeat(2,j=>{
          const x=519+115*j,u=j?50-e:e,c=j?teal:blue
          return <>
            {label(x,95,j?'磁场能':'电场能',c)}
            {rect(x-27,121,54,248,'white',rule,4)}
            {rect(x-27,369-4.96*u,54,4.96*u,c,'none',3)}
            {label(x,414,num(u,3),c)}
          </>
        })}
        {label(227,479,'t = '+num(200*PI*t)+' μs',muted,24)}
        {label(580,466,'单位  μJ',muted,24)}
      </>
    },
  },
  nonlinear:{
    stops:[0,5,30,60,90,135,180],
    drag:([x,y])=>atan2(x-199,y-224)/deg,
    draw:(v,d)=>{
      const a=v*deg,x=199+155*sin(a),y=224+155*cos(a)
      return <>
        {guide(199,49,199,407)}{arc(199,224,155,-PI/2,PI/2,rule)}
        {arc(199,224,58,-PI/2,-PI/2+a,teal,5)}
        {line(199,224,x,y,ink,5)}{dot(199,224,7,ink)}
        {arrow(x,y,x,y+86,red,6)}{dot(x,y,14,blue)}
        {guide(x,224,x,y)}{line(199,224,x,224,teal,5)}
        {label(201,485,'绿色为重力臂',teal,24)}
        {repeat(2,i=>{
          const y=141+185*i,u=i?d.compare!(v):d.fn(v),c=i?teal:blue
          return <>
            {label(559,y-41,i?'线性近似':'实际力矩 / mgℓ',c,25)}
            {rect(445,y-13,229,26,'white',rule,3)}
            {rect(674+u*72.8,y-13,-u*72.8,26,c)}
            {label(560,y+59,num(u),c,30)}
          </>
        })}
      </>
    },
  },
  pendulumEnergy:{
    x:'总能量 / (mgℓ)',min:0,max:3,step:.05,start:1,stops:[.5,1,1.95,2,2.05,2.5],
    model:'摆球最低点势能为零，角速度按 √(g/ℓ) 归一化',
    draw:h=>{
      const lim=h<2?Math.acos(1-h):PI
      return <>
        {arrow(36,248,686,248,muted,2.7)}{arrow(353,457,353,37,muted,2.7)}
        {sym(400,50,'θ̇/ω₀')}{sym(677,286,'θ')}
        {repeat(2,i=>{
          const x=353+(i?277:-277)
          return <>{guide(x,69,x,436,rule)}{label(x,474,i?'π':'−π',muted,29)}
          {curve(t=>[353+277*t/PI,248+(i?1:-1)*143*cos(t/2)],-PI,PI,rule,3)}
          {curve(t=>[353+277*t/PI,248+(i?1:-1)*71.5*sqrt(Math.max(0,2*(h-1+cos(t))))],-lim,lim,blue,5,360)}
          {h>.025&&arrow(353,248+(i?1:-1)*71.5*sqrt(2*h),353+(i?-35:35),248+(i?1:-1)*71.5*sqrt(2*h),teal,5,15)}
          </>
        })}
        {dot(353,248,7,ink)}
      </>
    },
  },

  rotvec:{
    stops:[0,60,90,180,270,360],forwardOnly:true,
    drag:([x,y])=>(atan2(243-y,x-240)/deg+360)%360,
    draw:(v,d,s)=>{
      const a=v*deg,x=240+172*cos(a),y=243-172*sin(a)
      return <>
        {ring(240,243,172,rule)}
        {arrow(32,243,450,243,muted,2.6)}{arrow(240,458,240,23,muted,2.6)}
        {sym(445,278,'x',muted)}{sym(267,39,'y',muted)}
        {guide(x,243,x,y,blue)}{guide(240,y,x,y,teal)}
        {arc(240,243,59,0,a,red)}{arrow(240,243,x,y,ink,6)}
        {dot(x,243,11,blue)}{dot(240,y,9,teal)}
        {label(580,90,'水平投影',blue)}{label(580,138,num(d.fn(v))+' cm',blue,30)}
        {label(580,222,'竖直投影',teal)}{label(580,270,num(d.compare!(v))+' cm',teal,30)}
        {s>1&&<>{label(580,360,'水平速度',ink)}
          {label(580,408,abs(sin(a))<.0001?'为零':sin(a)>0?'向左':'向右',red,30)}</>}
      </>
    },
  },
  pendulum:{
    stops:[.25,.5,1,2,2.5],drag:([,y])=>(y-54)/145,
    draw:(l,d)=>{
      const a=10*deg,h=145*l,x=225+h*sin(a),y=54+h*cos(a)
      return <>
        {rect(101,32,248,21,ice,muted,3)}{guide(225,54,225,456)}
        {line(225,54,x,y,ink,5)}{dot(225,54,7,ink)}
        {arc(225,54,h,-PI/2-a,-PI/2+a,teal)}
        {dot(x,y,14,blue)}
        {line(133,54,133,y,muted,2)}{line(116,54,150,54,muted)}{line(116,y,150,y,muted)}
        {sym(105,(54+y)/2+8,'ℓ',blue)}
        {label(514,104,'小角度周期',ink)}
        {label(514,166,num(d.fn(l))+' s',blue,42)}
        {repeat(4,i=>{
          const x=392+77*i
          return <>{line(x,265,x,342,rule,3)}{label(x,380,String(i),muted,24)}</>
        })}
        {line(392,306,676,306,muted,2)}{line(392,306,392+77*d.fn(l),306,blue,10)}
        {dot(392+77*d.fn(l),306,10,teal)}
        {label(529,450,'时间 / s',muted,25)}
      </>
    },
  },
  energy:{
    step:.01,stops:[-10,-7.07,0,5,7.07,10],drag:([x])=>(x-395)/20.4,
    draw:(v,d)=>{
      const x=395+20.4*v,p=d.fn(v)
      return <>
        {track(x)}{measure(191,599,211,'2A = 20 cm')}
        {rect(70,299,580,50,'white',ink,2)}
        {rect(70,299,580*p,50,blue)}{rect(70+580*p,299,(1-p)*580,50,teal)}
        {label(360,269,'总能量  1 J',ink)}
        {label(180,425,'势能  '+num(p,3)+' J',blue)}{label(537,425,'动能  '+num(1-p,3)+' J',teal)}
      </>
    },
  },
  compose:{
    stops:[0,60,90,120,180,240,360],
    draw:(v,d)=>repeat(2,i=>{
      const a=v*deg,r=i?60:120,y=240,x=i?441:135,u=x+120+r*cos(a),z=y-r*sin(a)
      return <>
        {label(x+99,50,i?'2 cm 与 1 cm':'2 cm 与 2 cm',ink)}
        {ring(x+120,y,r,rule)}
        {arrow(x,y,x+120,y,blue,6)}{arrow(x+120,y,u,z,teal,6)}
        {guide(x,y,x+r*cos(a),z)}{guide(x+r*cos(a),z,u,z)}
        {arrow(x,y,u,z,red,4,15)}
        {dot(x,y,7,ink)}{dot(u,z,8,red)}
        {label(x+99,442,'合振幅  '+num(i?d.compare!(v):d.fn(v),3)+' cm',red,26)}
      </>
    }),
  },
  phaseEllipse:{
    x:'初相差 Δφ / °',min:-180,max:180,step:1,start:45,stops:[-90,0,45,90],
    model:'x = A cos ωt，y = A cos(ωt + Δφ)　红点表示 t = 0',
    draw:v=>{
      const a=v*deg
      return <>
        {arrow(113,250,612,250,muted,2.5)}{arrow(360,461,360,31,muted,2.5)}
        {sym(611,285,'x')}{sym(397,44,'y')}
        {rect(178,68,364,364,'none',rule,0,2)}
        {curve(t=>[360+182*cos(t),250-182*cos(t+a)],0,2*PI,blue,5)}
        {dot(542,250-182*cos(a),10,red)}
        {arrow(542,250-182*cos(a),542,250-182*cos(a)+108*sin(a),teal,6)}
        {label(362,489,abs(sin(a))<1e-6?'往返直线运动':a>0?'顺时针':'逆时针',teal)}
      </>
    },
  },
  beats:{
    x:'频差 / Hz',min:0,max:4,step:.25,start:1,stops:[0,.5,1,2,3,4],
    model:'等幅、同向、同初相，平均频率 20 Hz，横轴为时间',
    draw:v=><>
      {label(364,52,'频率  '+num(20-v/2)+' Hz  与  '+num(20+v/2)+' Hz',ink)}
      {line(46,237,674,237,muted,2)}
      {repeat(5,i=><>{guide(46+157*i,96,46+157*i,396,rule)}{label(46+157*i,439,num(i*.5),muted,24)}</>)}
      {curve(t=>[46+314*t,237-139*cos(40*PI*t)*cos(PI*v*t)],0,2,blue,3,1400)}
      {repeat(2,i=>curve(t=>[46+314*t,237+(i?139:-139)*abs(cos(PI*v*t))],0,2,teal,4,500))}
      {label(361,486,'时间 / s',muted,24)}
    </>,
  },
}
