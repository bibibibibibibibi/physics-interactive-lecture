import { type Model, blue, teal, ink, muted, rule, red, ice, mint, PI, deg, sin, cos, atan2, sqrt, abs, exp, num, rect, dot, ring, guide, arrow, label, line, block, path, poly, repeat, measure, arc, sym, wheel, curve, cross, clamp } from './kit'


export const rotation: Record<string,Partial<Model>> = {
  ringDistance:{
    x:'面元极角 θ / °',min:0,max:180,start:60,step:1,stops:[0,30,60,90,120,150,180],
    model:'含极轴的剖面，观察点在距球心两倍半径处。上下两点代表同一条纬圈与剖面的交点。',
    y:'距离比 s / R',fn:a=>sqrt(5-4*cos(a*deg)),drag:([x,y])=>atan2(abs(y-220),x-233)/deg,
    draw:(v,d)=>{
      const a=v*deg,x=233+177*cos(a),y=220-177*sin(a)
      return <>
        {ring(233,220,177,muted,ice,4)}{guide(22,220,676,220)}
        {line(233,220,x,y,blue,5)}{arc(233,220,55,0,a,blue)}
        {line(x,y,587,220,teal,4)}{guide(x,440-y,587,220,teal)}
        {line(x,220,x,y,red,4)}{guide(x,220,x,440-y,red)}
        {dot(233,220,7,ink)}{sym(233,254,'O')}
        {dot(587,220,8,ink)}{sym(617,230,'P')}
        {dot(x,y,10,red)}{dot(x,440-y,9,red)}
        {label(556,69,'s / R = '+num(d.fn(v),3),teal,28)}
        {label(550,355,'环半径',muted,24)}{label(550,398,num(sin(a),3)+' R',red,29)}
        {label(352,477,'过极轴的截面    OP = 2R',ink,26)}
      </>
    },
  },
  addLight:{
    x:'车上测得的速度比 u′ / c',min:0,max:1,start:.4,step:.01,stops:[0,.1,.4,.6,.9,1],
    model:'列车以 0.4c 相对地面匀速前进，信号沿运动方向传播。以真空光速为速度单位。',
    y:'地面测得的速度比 u / c',fn:q=>(q+.4)/(1+.4*q),compare:q=>q+.4,legend:['相对论','直接相加'],
    draw:(q,d,s)=><>
      {label(66,56,'列车速度  0.4 c',muted,26,'start')}
      {guide(465,84,465,412,muted)}
      {label(465,452,'c',ink,31)}
      {label(66,136,'直接相加   '+num(q+.4)+' c',red,26,'start')}
      {arrow(65,181,65+400*(q+.4),181,red,7)}
      {s>1&&<>{label(66,297,'相对论   '+num(d.fn(q))+' c',blue,26,'start')}
        {arrow(65,346,65+400*d.fn(q),346,blue,7)}</>}
    </>,
  },
  angularCone:{
    x:'倾角 θ / °',min:10,max:90,start:60,step:1,stops:[10,30,45,60,90],
    model:'稳定慢进动近似。自转角动量取 1 kg·m²/s，mgs 取 0.030 N·m，竖直投影轴固定。',
    y:'水平分量 / (kg·m²/s)',fn:a=>sin(a*deg),drag:([x,y])=>atan2(x-258,344-y)/deg,
    draw:(a,d,s)=>{
      const p=a*deg,r=216*sin(p),y=344-216*cos(p)
      return <>
        {guide(258,49,258,425)}{sym(260,34,'z',ink)}
        {path('M258 344 L'+(258-r)+' '+y+' H'+(258+r)+' Z','none',0,ice)}
        {curve(t=>[258+r*cos(t),y+.29*r*sin(t)],0,2*PI,teal,4)}
        {guide(258,344,258-r,y,muted)}{guide(258,y,258+r,y,teal)}
        {arrow(258,344,258+r,y,blue,6)}{dot(258,344,8,ink)}
        {arc(258,344,81,PI/2-p,PI/2,red,3)}
        {label(580,95,'水平分量',muted,25)}{label(580,139,num(d.fn(a)),teal,31)}
        {s>1&&<>{label(580,239,'力矩 / (N·m)',muted,25)}
          {label(580,282,num(.03*sin(p),3),blue,30)}</>}
        {label(345,476,'角动量端点的轨迹',teal,26)}
      </>
    },
  },
  tankJet:{
    x:'液面至孔口高度 / m',min:.1,max:2,start:1,step:.01,stops:[.1,.5,1,1.5,2],
    model:'开口大水箱，小孔水平出流。忽略黏性和收缩，重力加速度取 9.8 m/s²。图示液柱高度按瞬时值计算。',
    y:'流出速率 / (m/s)',fn:h=>sqrt(19.6*h),drag:([,y])=>(288-y)/122,
    draw:(h,d,s)=>{
      const y=288-122*h,dx=244*sqrt(h)
      return <>
        {rect(61,y,223,410-y,ice)}
        {line(60,26,60,410,ink,5)}{line(60,410,285,410,ink,5)}
        {line(285,26,285,282,ink,5)}{line(285,294,285,410,ink,5)}
        {line(63,y,281,y,blue,4)}{guide(70,288,283,288)}
        {line(154,y,154,288,teal,4)}{dot(154,y,5,teal)}{dot(154,288,5,teal)}
        {line(285,410,668,410,muted,3)}
        {curve(t=>[285+dx*t,288+122*t*t],0,1,blue,8)}
        {arrow(285,288,285+d.fn(h)*38,288,teal,6)}
        {label(479,96,'水头  '+num(h)+' m',teal,29)}
        {label(479,151,'孔口与液面均通大气',muted,24)}
        {s>=3&&label(354,473,'流出速率  '+num(d.fn(h),4)+' m/s',blue,29)}
      </>
    },
  },
  swingStick:{
    x:'摆角 / °',min:0,max:30,start:30,step:.5,stops:[0,10,20,30],
    y:'势能增量 / J',fn:a=>10*(1.5+.1*.8)*(1-cos(a*deg)),
    model:'示例取杆长 1 m，质量 3 kg，子弹质量 0.1 kg，距支点 0.8 m，取 g 为 10 m/s²。',
    drag:([x,y])=>atan2(x-152,y-52)/deg,
    draw:(v,d)=>{
      const a=v*deg,p=sin(a),q=cos(a)
      return <>
        {line(85,48,221,48,muted,6)}{guide(152,52,152,422)}
        {arc(152,52,342,-PI/2,-PI/3,rule,3)}
        {[.5,.8].map((r,i)=>{
          const c=i?blue:teal,b=52+342*r,u=b-342*r*(1-q)
          return <g key={r}>{guide(152,b,413,b,c)}{guide(152+342*r*p,u,413,u,c)}
            {line(413,b,413,u,c,5)}{label(433,b-4,(i?'子弹升高 ':'杆心升高 ')+num(100*r*(1-q),3)+' cm',c,25,'start')}</g>
        })}
        {line(152,52,152+342*p,52+342*q,ink,13)}
        {dot(152,52,12,muted)}{sym(118,95,'O')}
        {dot(152+171*p,52+171*q,11,teal)}
        {dot(152+273.6*p,52+273.6*q,13,blue)}
        {label(354,472,'势能增加  '+num(d.fn(v),4)+' J',ink,29)}
      </>
    },
  },
  inclineRun:{
    x:'已下降高度 / m',min:0,max:1,start:0,step:.01,stops:[0,.25,.5,.75,1],
    model:'匀质圆盘半径 0.32 m，从静止开始纯滚动。斜面底端对应质心下降 1 m，取 g 为 9.8 m/s²。',
    y:'质心速率 / (m/s)',fn:h=>sqrt(4*9.8*h/3),drag:([x])=>(x-155)/359,
    draw:(h,d)=>{
      const r=66.56,x=155+359*h,y=96+208*h,b=atan2(208,359),dx=r*sin(b),dy=r*cos(b)
      return <>
        {poly([[135-dx,96+dy-20*208/359],[135-dx,304+dy+20*208/359],[534-dx,304+dy+20*208/359]],ice,rule)}
        {line(135-dx,96+dy-20*208/359,534-dx,304+dy+20*208/359,muted,4)}
        {guide(155,96,535,96)}{guide(155,96,514,304)}
        {guide(38,96,155,96)}{guide(38,y,x,y)}
        {arrow(45,96,45,y,teal,4,16)}
        {wheel(x,y,r,-208*h/(r*sin(b)))}
        {arrow(x,y,x+40*d.fn(h)*cos(b),y+40*d.fn(h)*sin(b),teal,6)}
        {label(526,65,'下降  '+num(h)+' m',teal)}
        {label(354,470,'质心速率  '+num(d.fn(h),4)+' m/s',ink,30)}
      </>
    },
  },
  pushRoll:{
    x:'作用线高度比 r / R',min:0,max:1,start:.25,step:.01,stops:[0,.25,.5,.75,1],
    model:'固定板上纯滚动。推力大小保持不变，摩擦力以向左为正。',y:'摩擦力比 f / F',fn:r=>(1-2*r)/3,
    drag:([,y])=>(220-y)/164,
    draw:(r,d,s)=>{
      const y=220-164*r,f=d.fn(r)
      return <>
        {ring(274,220,164,blue,ice,5)}{line(28,384,664,384,muted,4)}
        {guide(274,220,274,384)}{line(274,220,274,y,teal,4)}
        {guide(150,y,549,y,red)}
        {arrow(274,y,518,y,red,6)}{sym(550,y+7,'F',red)}
        {dot(274,220,8,ink)}
        {label(560,282,'r / R',muted,25)}{label(560,326,num(r),teal,31)}
        {s>=2&&arrow(274,384,274-244*f,384,blue,6)}
        {s>=2&&label(347,464,!f?'无需摩擦':('摩擦力向'+(f<0?'右':'左')+'    f / F = '+num(f,3)),blue,29)}
      </>
    },
  },
  heavyWheel:{
    x:'滑轮质量 / kg',min:0,max:6,step:.1,start:2,stops:[0,1,2,4,6],y:'张力 / N',
    model:'A 为 2 kg，B 为 1 kg，重力加速度取 10 m/s²。均匀圆柱滑轮，轴无摩擦，轻绳不打滑。',
    fn:m=>20/(3+m*.5),compare:m=>10-10/(3+m*.5),legend:['桌面侧','悬挂侧'],
    draw:(m,d,s)=>{
      const a=10/(3+m*.5),p=d.fn(m),q=d.compare!(m)
      return <>
        {ring(390,166,87,muted,ice,4)}
        {line(93,79,390,79,ink,3)}{arc(390,166,87,0,PI/2,ink)}
        {line(477,166,477,349,ink,3)}
        {block(94,79,116,59,'2 kg',blue)}{line(19,110,280,110,muted,4)}
        {block(477,375,127,54,'1 kg',teal,mint)}
        {arrow(390,79,390-21*p,79,blue,6)}{arrow(477,166,477,166+21*q,teal,6)}
        {label(281,53,'T₁ = '+num(p,3)+' N',blue,26)}
        {label(587,248,'T₂ = '+num(q,3)+' N',teal,26)}
        {label(389,173,num(m)+' kg',ink,25)}
        {label(195,326,'张力差',muted,27)}{label(195,372,num(q-p,4)+' N',ink,30)}
        {s>=2&&label(358,475,'物块加速度  '+num(a,4)+' m/s²',ink,28)}
      </>
    },
  },
  fallingBar:{
    x:'杆与竖直方向夹角 / °',min:5,max:90,start:20,step:1,stops:[5,30,45,60,90],
    model:'均匀杆长 1.5 m，铰链无摩擦，从偏离竖直 5° 的位置静止释放，g 取 10 m/s²。',
    y:'角速度 / (rad/s)',fn:a=>sqrt(Math.max(0,20*(cos(5*deg)-cos(a*deg)))),
    drag:([x,y])=>atan2(Math.max(0,x-132),Math.max(0,343-y))/deg,
    draw:(v,d)=>{
      const a=v*deg,x=132+146*sin(a),y=343-146*cos(a)
      return <>
        {guide(132,28,132,360)}
        {arc(132,343,292,0,PI/2,rule,2)}
        {arc(132,343,73,PI/2-a,PI/2,blue)}
        {line(132,343,2*x-132,2*y-343,blue,13)}{dot(132,343,11,ink)}
        {dot(x,y,9,teal)}{arrow(x,y,x,y+96,red,5)}
        {guide(x,y,x,391,muted)}{measure(132,x,393,'',teal)}
        {label(523,126,'角加速度',muted,25)}
        {label(523,170,num(10*sin(a),3)+' rad/s²',ink,29)}
        {label(523,246,'角速度',muted,25)}
        {label(523,291,num(d.fn(v),3)+' rad/s',blue,29)}
        {label(358,476,'重力臂  '+num(.75*sin(a),3)+' m',teal,27)}
      </>
    },
  },
  quadraticMotor:{
    x:'时间 / s',min:0,max:300,step:1,start:150,stops:[0,100,150,200,300],pauseAt:[150],
    model:'从静止启动，角加速度从零线性增大。300 s 时转速为 300 转/秒。',
    y:'转速 / (转/秒)',fn:t=>t*t/300,compare:t=>t,legend:['角加速度递增','角加速度恒定'],
    drag:([x])=>(x-98)/1.7,
    draw:(t,d,s)=>{
      const X=(u:number)=>98+u*1.7,Y=(u:number)=>368-.87*u
      return <>
        {s>1&&poly([[98,368],[X(t),Y(t)],[X(t),368]],ice)}
        <polygon points={Array.from({length:101},(_,i)=>[X(t*i/100),Y(d.fn(t*i/100))].join(',')).join(' ')+' '+X(t)+',368'} fill={mint}/>
        {arrow(98,368,685,368,ink,2.5)}{arrow(98,368,98,54,ink,2.5)}
        {guide(98,Y(300),608,Y(300))}{guide(608,Y(300),608,368)}
        {guide(X(t),Y(t),X(t),368,muted)}
        {s>1&&line(98,368,608,Y(300),blue,3.5)}
        {curve(u=>[X(u),Y(d.fn(u))],0,300,teal,5)}
        {dot(X(t),Y(d.fn(t)),9,teal)}
        {label(52,115,'300',muted,23)}{label(606,403,'300 s',muted,24)}
        {label(242,50,'转速 / (转/秒)',ink,26)}
        {label(170,467,'实际  '+num(t**3/900,6)+' 转',teal,25)}
        {s>1&&label(511,467,'匀加速  '+num(t*t/2,6)+' 转',blue,25)}
      </>
    },
  },

  'kin4-6':{
    stops:[.3,.6,.9,1.2,1.5],
    drag:([x,y])=>Math.hypot(x-134,y-327)/318,
    draw:(l,d,s)=>{
      const r=318*l,a=d.fn(l)*5,x=134+r*cos(a),y=327-r*sin(a)
      return <>
        {label(66,48,'俯视 · 固定的 5 s 内',muted,26,'start')}
        {label(651,48,'重力矩 0.030 N·m',ink,26,'end')}
        {guide(134,327,654,327)}
        {arc(134,327,r,0,a,red,6)}
        {arrow(134,327,134+r,327,muted)}
        {arrow(134,327,x,y,blue,6)}
        {dot(134,327,8,ink)}{sym(100,340,'O')}
        {arrow(x,y,x-95*sin(a),y-95*cos(a),teal)}
        {sym(x-96*sin(a),y-95*cos(a)-20,'M',teal)}
        {sym(134+r/2,371,'L',blue)}
        {s>1&&<>{label(197,462,'转过 '+num(a/deg,3)+'°',red,29)}
          {label(518,462,'Ω ≈ '+num(d.fn(l))+' rad/s',blue,28)}</>}
      </>
    },
  },
  'kin4-7':{
    min:.25,stops:[.25,.5,.75,1,1.5,2],
    drag:([,y])=>abs(y-198)/80,
    draw:(r,d,s)=>{
      const half=(x:number)=>80*(1+(r-1)*(1-cos(PI*clamp((x-196)/279,0,1)))/2)
      return <>
        {path('M30 118 C196 118 196 118 196 118 C335 118 336 '+(198-80*r)+' 475 '+(198-80*r)+' H690 V'+(198+80*r)+' H475 C336 '+(198+80*r)+' 335 278 196 278 H30Z','none',0,ice)}
        {repeat(7,i=>curve(x=>[x,198+(i-3)*half(x)/3],30,690,i%6===0?ink:rule,i%6===0?4.5:2.5))}
        {guide(91,118,91,278)}{guide(501,198-r*80,501,198+r*80)}
        {arrow(91,198,138,198,blue,6)}{arrow(501,198,501+47/r,198,teal,6)}
        {label(127,386,'入口 2 m/s',blue)}
        {s>1&&label(561,386,'出口 '+num(2/r)+' m/s',teal)}
        {s>2&&label(360,466,'p₁ − p₂ = '+num(d.fn(r))+' kPa',red,30)}
      </>
    },
  },
  'kin4-8':{
    stops:[0,.5,1,2,4],drag:([x])=>(x-182)/120,
    draw:(r,d,s)=>{
      const x=182+120*r
      return <>
        {ring(182,231,120,teal,mint,7)}
        {arrow(182,231,690,231,muted,3)}{dot(182,231,6,ink)}
        {measure(182,302,76,'R')}
        {r>1&&s>1&&arrow(x-12,231,x-12-136/(r*r),231,blue,7)}
        {dot(x,231,12,red)}{sym(x,191,'P',red)}
        {label(182,396,'均匀薄球壳',teal)}
        {s>1&&label(485,397,r===1?'壳面 · 比较两侧极限':r<1?'壳内场强为零':'壳外场强指向球心',blue)}
        {s>2&&label(360,474,'ΦR / (GM) = '+num(d.fn(r)),ink,29)}
      </>
    },
  },
  orbitShape:{
    model:'半通径 p 固定，近心点在右侧。椭圆按比例缩放以显示全轨，开放轨道显示局部。',
    x:'偏心率 e',min:0,max:1.6,step:.02,start:.5,stops:[0,.5,.9,1,1.5],
    draw:e=>{
      // Keep close-to-parabolic ellipses closed in the viewing window.
      const zoom=e<1?Math.min(115,314*(1-e*e),164*sqrt(1-e*e)):115
      const c=e<1?355+zoom*e/(1-e*e):420
      const a=e<1?PI:Math.acos((115/462-1)/e)
      return <>
        <svg x="12" y="12" width="696" height="392" viewBox="12 12 696 392" overflow="hidden">
          {guide(15,211,701,211)}{guide(c,24,c,393)}
          {curve(t=>[c+zoom*cos(t)/(1+e*cos(t)),211-zoom*sin(t)/(1+e*cos(t))],-a,a,blue,5,400)}
          {dot(c,211,Math.min(12,zoom/(2.7*(1+e))),red)}{dot(c+zoom/(1+e),211,Math.min(8,zoom/(2.8*(1+e))),teal)}
          {label(c,257,'力心',red,24)}
          {label(41,38,e<1?'全轨 · 按比例缩放':'局部轨道',muted,23,'start')}
        </svg>
        {label(360,469,e===0?'圆 · E < 0':e<1?'椭圆 · E < 0':e===1?'抛物线 · E = 0':'双曲线 · E > 0',ink,32)}
      </>
    },
  },
  'kin4-9':{
    stops:[.01,.1,.141,.2,.4],
    draw:(b,d,s)=>{
      const ratio=sqrt(1-b*b)
      return <>
        {label(67,83,'相对论动量为基准',blue,28,'start')}
        {rect(67,105,573,36,blue,'none',4)}
        {label(67,209,'经典近似',teal,28,'start')}
        {rect(67,231,573*ratio,36,teal,'none',4)}
        {rect(67+573*ratio,231,573*(1-ratio),36,red)}
        {label(67,358,'低估幅度',ink,27,'start')}
        {line(67,399,640,399,rule,5)}
        {line(67+64,372,67+64,425,ink,4)}
        {line(67,399,67+64*d.fn(b),399,red,7)}
        {dot(67+64*d.fn(b),399,10,red)}
        {label(131,461,'1%',ink)}
        {s>1&&label(634,355,num(d.fn(b))+'%',red,38,'end')}
      </>
    },
  },
  logisticMap:{
    x:'迭代次数 n',min:0,max:35,step:1,start:24,discrete:true,stops:[0,10,20,25,35],
    model:'xₙ₊₁ = 4xₙ(1−xₙ)，初值分别为 0.2 和 0.200001。',
    draw:n=>{
      const seq=(x:number)=>Array.from({length:36},(_,i)=>i===0?x:(x=4*x*(1-x)))
      const a=seq(.2),b=seq(.200001)
      return <>
        {label(176,45,'初值 0.2',blue)}{label(514,45,'初值 0.200001',teal)}
        {line(55,88,55,385,muted)}
        {line(55,385,674,385,muted)}
        {label(31,95,'1')}{label(31,394,'0')}
        {repeat(2,j=><>
          {path((j?b:a).slice(0,n+1).map((v,i)=>(i?'L':'M')+(55+17*i)+' '+(385-297*v)).join(' '),j?teal:blue,j?3:5,'none',j?'8 5':undefined)}
          {dot(55+17*n,385-297*(j?b:a)[n],j?6:9,j?teal:blue)}
        </>)}
        {label(363,463,'第 '+n+' 步　差值 '+num(abs(a[n]-b[n]),4),ink,29)}
      </>
    },
  },

  'kin4-3':{
    stops:[2,4,6,8],drag:([x])=>2*((x-350)/92)**2,
    draw:(j,d,s)=>{
      const r=92*sqrt(j/2),w=12/j
      return <>
        {ring(350,219,184,rule,'none',2)}{ring(350,219,r,teal,mint)}
        {line(350-r,219,350+r,219,muted,10)}
        {dot(350-r,219,19,blue)}{dot(350+r,219,19,blue)}
        {cross(350,219,true,ink)}
        {arrow(350+r,199,350+r,199-47*sqrt(w),blue)}
        {arrow(350-r,239,350-r,239+47*sqrt(w),blue)}
        {label(350,285,'ω = '+num(w)+' rad/s',teal)}
        {s>1&&label(350,473,'转动动能  '+num(d.fn(j))+' J',blue,30)}
      </>
    },
  },
  angularPoint:{
    x:'参考点纵坐标 / m',min:-2,max:2,step:.05,start:-1,stops:[-2,-1,0,1,2],
    model:'质点沿 x 正方向运动，动量 3 kg·m/s。把参考点沿 y 轴移动。',y:'轴向角动量 / (kg·m²/s)',fn:y=>3*y,
    drag:([,y])=>(222-y)/86,
    draw:(h,d)=>{
      const y=222-86*h
      return <>
        {guide(65,222,672,222)}
        {guide(162,22,162,425)}
        {arrow(162,y,452,222,teal)}{dot(162,y,10,ink)}{sym(122,y+11,'O')}
        {arrow(452,222,660,222,blue,7)}{dot(452,222,13,red)}
        {sym(611,195,'p',blue)}{sym(307,(y+222)/2-13,'r',teal)}
        {label(360,473,'L(z) = '+num(d.fn(h))+' kg·m²/s',ink,29)}
      </>
    },
  },
  ringBead:{
    model:'半径 1 m，质量 1 kg，取 g = 9.8 m/s²。小球从圆环最右端由静止释放，顺时针为正。',
    x:'转角 θ / °',min:0,max:90,step:1,start:45,stops:[0,30,60,90],
    y:'角速度 / (rad/s)',fn:a=>sqrt(19.6*sin(a*deg)),
    drag:([x,y])=>atan2(y-203,x-284)/deg,
    draw:(v,d)=>{
      const a=v*deg,x=284+174*cos(a),y=203+174*sin(a)
      return <>
        {ring(284,203,174,rule,'none',6)}
        {guide(284,203,490,203)}
        {line(284,203,x,y,blue,5)}{arc(284,203,54,-a,0,teal)}
        {line(284,203,x,203,teal,5)}
        {guide(x,203,x,y)}{dot(284,203,7,ink)}
        {arrow(x,y,x,y+85,red)}{dot(x,y,15,blue)}
        {label(602,156,'重力臂 / m',teal,25)}{label(602,198,num(cos(a)),teal,31)}
        {label(602,295,'ω / (rad/s)',blue,25)}{label(602,337,num(d.fn(v)),blue,31)}
        {sym(242,198,'O')}
      </>
    },
  },
  'kin4-4':{
    stops:[0,4,8,12],tourSeconds:12,forwardOnly:true,
    draw:(v,d,s)=><>
      {wheel(255,231,176,v)}
      {arc(255,231,133,0,-1.1,red,6)}
      {arrow(315,350,294,359,red,6)}
      {rect(534,55,73,352,'white',rule,4)}
      {rect(534,407-d.fn(v)*352/36,73,d.fn(v)*352/36,teal,'none',3)}
      {label(570,38,'36 J',muted)}
      {label(241,468,'制动力矩 −3 N·m',red)}
      {s>1&&label(569,468,'动能 '+num(d.fn(v))+' J',teal)}
    </>,
  },
  'kin4-5':{
    stops:[0,90,180,270,360],drag:([x,y])=>(atan2(x-270,y-210)/deg+360)%360,
    draw:(a,d,s)=>{
      const v=a*deg,x=270+175*sin(v),y=210+175*cos(v),u=88*cos(v),w=88*sin(v)
      return <>
        {line(40,385,666,385,muted,4)}
        {ring(270,210,175,blue,ice,5)}
        {line(270,210,x,y,muted)}
        {dot(270,210,7,ink)}
        {arrow(270,210,358,210,blue,5)}
        {guide(270,210,270,385)}{arc(270,210,53,-PI/2,-PI/2+v,muted,2.5)}
        {arrow(x,y,x+88,y,blue,5)}
        {s>1&&arrow(x+88,y,x+88-u,y+w,teal,5)}
        {s>1&&arrow(x,y,x+88-u,y+w,red,6)}
        {dot(x,y,11,ink)}
        {label(586,48,'平动',blue)}{label(586,98,'绕心转动',teal)}
        {s>1&&label(337,468,'对地速率  '+num(d.fn(a))+' m/s',red,30)}
      </>
    },
  },
  rollingRace:{
    x:'转动惯量系数 J / (mR²)',min:.1,max:1,step:.01,start:.5,stops:[.4,.5,1],
    model:'沿固定斜面从静止纯滚动。取 g = 9.8 m/s²，下降高度 1 m。',y:'末速率 / (m/s)',fn:j=>sqrt(19.6/(1+j)),
    draw:(j,d)=><>
      {poly([[54,165],[54,379],[398,379]],ice,rule)}
      {line(54,165,398,379,muted,4)}{line(398,379,649,379,muted,4)}
      {ring(108,116.16,70,blue,'white')}
      {ring(108,116,70*sqrt(j),teal,'none',5)}{dot(108,116)}
      {label(109,335,'h',ink)}{ring(470,309,70,blue,'white')}
      {ring(470,309,70*sqrt(j),teal,'none',5)}{dot(470,309)}
      {arrow(470,309,470+40*d.fn(j),309,blue,6)}
      {label(360,467,'质心末速率  '+num(d.fn(j))+' m/s',blue,28)}
    </>,
  },

  'kin4-1':{
    stops:[0,1,2,3,4],tourSeconds:15,
    draw:(t,d,s)=>{
      const a=1.25*t*t, x=310,y=220
      return <>
        {ring(x,y,184,rule,ice)}{ring(x,y,92,rule,'white')}
        {guide(x,y,x+199,y)}
        {arc(x,y,184,0,Math.min(2*PI,a),blue,6)}
        {arc(x,y,92,0,Math.min(2*PI,a),teal,6)}
        {line(x,y,x+184*cos(a),y-184*sin(a),ink,5)}
        {dot(x,y,8,ink)}
        {dot(x+184*cos(a),y-184*sin(a),13,blue)}
        {dot(x+92*cos(a),y-92*sin(a),12,teal)}
        {label(608,199,'转角',muted,25)}{label(608,242,num(a)+' rad',ink,28)}
        {s>1&&<>{label(184,475,'轮缘  '+num(d.fn(t))+' m',blue)}
        {label(510,475,'半径中点  '+num(d.compare!(t))+' m',teal)}</>}
      </>
    },
  },
  motor:{
    model:'转速按指数规律趋近每秒 540 转，时间常数 2 s。',
    x:'时间 t / s',min:0,max:10,step:.05,start:6,stops:[0,2,4,6,10],
    y:'转速 / (转/秒)',fn:t=>540*(1-exp(-t/2)),drag:([x])=>(x-84)/57,
    draw:(t,d)=>{
      const n=d.fn(t),v=365-n*.52
      return <>
        {path('M84 365 '+Array.from({length:121},(_,i)=>'L'+(84+57*t*i/120)+' '+(365-.52*d.fn(t*i/120))).join(' ')+' V365Z','none',0,ice)}
        {arrow(84,365,684,365,muted,3)}{arrow(84,365,84,35,muted,3)}
        {guide(84,84.2,666,84.2)}{label(94,64,'540 转/秒',ink,25,'start')}
        {curve(u=>[84+57*u,365-.52*d.fn(u)],0,10)}
        {line(84+57*t,v,84+57*t,365,teal,3)}
        {dot(84+57*t,v,10,teal)}{label(667,404,'10 s',ink)}
        {label(193,468,'瞬时  '+num(n)+' 转/秒',blue)}
        {label(516,468,'累计  '+num(540*t-2*n,5)+' 转',teal)}
      </>
    },
  },
  'kin4-2':{
    stops:[.25,.5,.75,1],drag:([x])=>abs(x-360)/280,
    draw:(r,d,s)=><>
      {ring(360,229,160,rule,'none',2)}
      {arc(360,229,160,.3,2.42,teal,5)}
      {arrow(360+160*cos(2.41),229-160*sin(2.41),360+160*cos(2.56),229-160*sin(2.56),teal,5)}
      {label(360,42,'合力矩 3 N·m',teal)}
      {line(80,229,640,229,ink,12)}
      {repeat(2,i=>block(360+280*r*(2*i-1),229,98,76,'2 kg'))}
      {cross(360,229,true,ink)}
      {measure(360,360+280*r,322,'r',muted,true)}
      {s>1&&<>{label(185,473,'J = '+num(4*r*r)+' kg·m²',blue)}{label(521,473,'α = '+num(d.fn(r))+' rad/s²',teal)}</>}
    </>,
  },
  turningForce:{
    x:'有向角 θ / °',min:-180,max:180,step:1,start:45,stops:[-90,0,45,90,180],
    y:'轴向力矩 / (N·m)',model:'转轴垂直纸面向外，杆长 1 m，端点施力 10 N。',
    fn:a=>10*sin(a*deg),drag:([x,y])=>atan2(239-y,x-409)/deg,
    draw:(v,d,s)=>{
      const a=v*deg, u=cos(a),w=-sin(a),x=409-255*u*u,y=239-255*u*w
      return <>
        {guide(409-206*u,239-206*w,409+218*u,239+218*w)}
        {line(154,239,409,239,blue,9)}{cross(154,239,true,blue)}
        {guide(409,239,668,239)}
        {arc(409,239,58,0,a,red)}
        {s>1&&<>{line(154,239,x,y,teal,5)}{dot(x,y,7,teal)}</>}
        {arrow(409,239,409+170*u,239+170*w,red,6)}
        {sym(409+204*u,248+204*w,'F',red)}
        {sym(115,250,'O')}
        {label(179,475,'力臂  '+num(abs(sin(a)))+' m',teal)}
        {label(534,475,'力矩  '+num(d.fn(v))+' N·m',red)}
      </>
    },
  },
  parallelRod:{
    x:'转轴相对棒心的位置 x / ℓ',min:-.5,max:.5,step:.01,start:.5,stops:[-.5,-.25,0,.25,.5],
    model:'均匀细棒。所有转轴均垂直纸面。',y:'J / (mℓ²)',fn:x=>1/12+x*x,
    drag:([x])=>(x-360)/544,
    draw:(v,d)=><>
      {rect(88,209,544,53,ice,blue,6)}{guide(360,120,360,325)}
      {measure(88,632,335,'ℓ',muted,true)}
      {label(360,106,'质心',muted)}
      {cross(360+544*v,235,true,teal,21)}
      {abs(v)>.06&&measure(360,360+544*v,165,'d',teal)}
      {label(360,457,'J / J(C) = '+num(12*d.fn(v)),blue,32)}
    </>,
  },
}
