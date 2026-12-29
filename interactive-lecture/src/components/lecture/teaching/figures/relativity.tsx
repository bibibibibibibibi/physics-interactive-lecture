import { type Model, sqrt, cos, sin, PI, deg, num, arrow, line, label, sym, rect, dot, repeat, guide, measure, curve, teal, ink, muted, red, rule, blue, ice, ring, wheel, arc, cross } from './kit'

function clock(x:number,y:number,r:number,t:number,c:string){
  const a=t*PI/2
  return <>
    {ring(x,y,r,c,'white',3)}
    {repeat(20,i=>{
      const h=PI*i/10,q=i%5?r-8:r-16
      return line(x+q*sin(h),y-q*cos(h),x+(r-2)*sin(h),y-(r-2)*cos(h),c,i%5?2:4)
    })}
    {arrow(x,y,x+.76*r*sin(a),y-.76*r*cos(a),c,5,16)}{dot(x,y,8,c)}
  </>
}
export const relativity: Record<string,Partial<Model>> = {
  electronLayer:{
    x:'时间 t/T',min:0,max:1,step:.005,start:0,stops:[0,.25,.5,.75,1],pauseAt:[.25,.5,.75],forwardOnly:true,
    y:'电子层位移 / 振幅',fn:t=>cos(2*PI*t),
    presets:[[0,'右偏'],[.25,'平衡位置'],[.5,'左偏']],
    model:'均匀电子层在平面模型中作小幅集体振荡，位移放大，离子暂时视为不动。',
    draw:(t,d,s)=>{
      const q=d.fn(t),b=71*q
      return <>
        {label(52,50,'离子背景',red,26,'start')}
        {label(659,50,'电子层',blue,26,'end')}
        {rect(133,100,452,184,'#fff1eb',red,2)}
        {rect(133+b,100,452,184,'#c4dcff88',blue,2)}
        {repeat(24,i=>{
          const x=166+i%8*55,y=118+Math.floor(i/8)*58
          return <>{line(x-6,y+7,x+6,y+7,red,2.7)}
            {line(x,y+1,x,y+13,red,2.7)}
            {line(x+b-6,y+31,x+b+6,y+31,blue,2.7)}</>
        })}
        {guide(359,326,359,475)}
        {label(75,365,'电场',teal,25,'start')}
        {arrow(359,356,359+218*q,356,teal,5)}
        {s>1&&<>
          {label(46,444,'电子受力',blue,25,'start')}
          {arrow(359,435,359-188*q,435,blue,5)}
        </>}
        {Math.abs(q)<.001&&label(361,401,'电场为零',muted,25)}
      </>
    },
  },
  pitchMirror:{
    x:'中心处速度与磁场的夹角 / °',min:5,max:85,step:1,start:45,stops:[5,15,30,45,60,75,85],
    presets:[[15,'小角度'],[30,'临界'],[60,'大角度']],
    model:'沿轴线从中心到端部，缓变静磁场由 B₀ 增至 4B₀。忽略碰撞与电场。',
    y:'垂直动能所占比例（起点）',fn:a=>sin(a*deg)**2,
    draw:(a,d,s)=>{
      const p=d.fn(a),q=Math.min(1,sqrt((1/p-1)/3)),x=360+266*q
      return <>
        {label(359,43,'中心 B₀，端部 4B₀',ink,28)}
        {repeat(7,i=>curve(t=>[360+266*t,202+(i-3)*40/sqrt(1+3*t*t)],-1,1,rule,2.8))}
        {guide(360,72,360,336,muted)}
        {arrow(360,202,360+132*cos(a*deg),202-132*sin(a*deg),blue,5)}
        {dot(360,202,8,blue)}
        {s>=2&&<>
          {arrow(360,202,x,202,teal,5)}
          {dot(x,202,10,red)}
          {a>30&&arrow(x,227,360,227,red,4)}
          {a<30&&arrow(x,202,685,202,teal,5)}
          {label(360,387,'初始垂直动能占比  '+num(p*100,3)+' %',blue,27)}
        </>}
        {s>=3&&label(360,461,a>30?'反射处   B = '+num(1/p,3)+' B₀':a===30?'临界条件   B = 4 B₀':'到达端部前未反射',a>30?red:teal,29)}
      </>
    },
  },
  towerShift:{
    x:'高度差 / m',min:0,max:1000,step:5,start:100,stops:[0,25,100,250,500,1000],
    presets:[[25,'25 m'],[100,'100 m'],[1000,'1 km']],
    model:'近地面静止发射、接收，取 g = 9.8 m/s²。仅计引力势差，频差按同种本地频标比较。',
    fn:h=>-9.8*h/(299792458**2)*1e15,y:'相对频移 / 10⁻¹⁵',
    drag:([,y])=>(400-y)/.31,
    draw:(h,d,s)=>{
      const y=400-.31*h
      return <>
        {line(54,413,665,413,muted,3)}
        {line(129,80,129,400,rule,5)}
        {repeat(11,i=>line(102,400-i*31,128,400-i*31,muted,2.5))}
        {arrow(159,389,159,y,teal,5)}
        {dot(128,400,10,blue)}{dot(158,y,10,teal)}
        {label(192,408,'发射',blue,26,'start')}
        {label(192,Math.min(360,y-21),'接收',teal,26,'start')}
        {label(490,120,'高度差  '+h+' m',ink,29)}
        {s>1&&<>
          {label(490,230,'相对频移',muted,26)}
          {label(490,293,num(d.fn(h),4)+' × 10⁻¹⁵',red,32)}
        </>}
        {s>2&&label(366,489,h>0?'上方收到的频率较低':'两处等高',teal,28)}
      </>
    },
  },
  forceDirection:{
    x:'加速度与速度的夹角 / °',min:0,max:180,step:1,start:45,stops:[0,30,45,60,90,120,150,180],
    y:'力与速度的夹角 / °',fn:t=>Math.atan2(sin(t*deg),25*cos(t*deg)/9)/deg,
    model:'瞬时速率为 0.8c，速度向右。实线箭头仅比较方向。加速度相同时，沿速度方向需要的力更大。',
    presets:[[0,'平行'],[45,'斜向'],[90,'垂直']],drag:([x,y])=>Math.atan2(Math.max(0,377-y),x-356)/deg,
    draw:(t,d,s)=>{
      const a=t*deg,b=d.fn(t)*deg,X=(p:number,r=235)=>356+r*cos(p),Y=(p:number,r=235)=>377-r*sin(p)
      return <>
        {label(49,50,'加速度  '+num(t)+'°',blue,27,'start')}
        {s>1&&label(655,50,'合力  '+num(d.fn(t),3)+'°',red,27,'end')}
        {arc(356,377,235,0,PI,rule,2)}
        {line(67,377,649,377,rule,2)}
        {arrow(356,377,X(a),Y(a),blue,7)}
        {s>1&&arrow(356,377,X(b,188),Y(b,188),red,5)}
        {dot(356,377,8,ink)}
        {arrow(356,449,566,449,teal,5)}
        {label(327,458,'瞬时速度',teal,27,'end')}
      </>
    },
    reading:(_,s)=>s>1?'$F_{\\parallel}=\\gamma^3 m_0 a_{\\parallel},\\quad F_{\\perp}=\\gamma m_0 a_{\\perp}$':'',
  },
  trainLight:{
    x:'地面计时 / ns',min:0,max:100,step:.5,start:0,stops:[0,25,50,75,100],pauseAt:[25],forwardOnly:true,
    model:'地面系中列车长 24 m，向右匀速行驶，速率 0.6c。取光速 0.30 m/ns。',
    presets:[[0,'发光'],[25,'车尾收光'],[100,'车头收光']],
    draw:(t,_d,s)=>{
      const x=226+2.52*t
      return <>
        {label(42,51,'地面系',ink,29,'start')}{label(664,51,'车速  0.6c',blue,27,'end')}
        {guide(226,93,226,365,muted)}
        {label(226,115,'发光点',muted,24)}
        {rect(x-168,192,336,116,ice,blue,14,4)}
        {line(41,335,670,335,muted,3)}
        {repeat(4,i=>wheel(x-130+260*i/3,322,13,t*.2,blue))}
        {arrow(x+62,157,x+160,157,blue,5)}
        {line(226,240,226-4.2*Math.min(25,t),240,teal,4)}
        {line(226,240,226+4.2*t,240,red,4)}
        {t<25&&dot(226-4.2*t,240,10,teal)}{dot(226+4.2*t,240,10,red)}
        {dot(x-168,240,13,t>=25?teal:ink)}{dot(x+168,240,13,t>=100?red:ink)}
        {s>1&&<>
          {label(77,411,t<25?'车尾等待':'车尾  25 ns',teal,28,'start')}
          {label(649,411,t<100?'车头等待':'车头  100 ns',red,28,'end')}
        </>}
        {measure(58,394,460,'发光时两端相距 24 m',muted,true)}
      </>
    },
  },
  rocketLength:{
    x:'速度比 v/c',min:0,max:.95,step:.01,start:.95,stops:[0,.6,.8,.95],y:'地面测得的长度 / m',
    fn:b=>15*sqrt(1-b*b),model:'固有长度为 15 m，地面同时记录运动方向上船尾和船头的位置。',
    presets:[[0,'静止'],[.6,'0.60 c'],[.95,'0.95 c']],drag:([x])=>sqrt(Math.max(0,1-((x-98)/528)**2)),
    draw:(b,d,s)=><>
      {repeat(2,i=>{
        const y=i?367:147,w=i?528*d.fn(b)/15:528,c=i?blue:teal
        return <>
          {label(60,y-84,i?'地面同时测两端':'船上测两端',c,28,'start')}
          {rect(98,y-37,w,74,ice,c,11,4)}
          {repeat(4,k=>ring(98+w*(k+.5)/4,y,10,c,'white',3))}
          {measure(98,98+w,y+65,i?num(d.fn(b),3)+' m':'15 m',c,true)}
        </>
      })}
      {guide(98,100,98,238,muted)}{guide(98,304,98,404,muted)}
      {s>1&&guide(626,100,626,404,rule)}
    </>,
  },
  rocketTime:{
    x:'速度比 v/c',min:0,max:.95,step:.01,start:.95,stops:[0,.6,.8,.95],y:'地面计时 / min',
    fn:b=>10/sqrt(1-b*b),model:'同一只船钟的两次滴答相隔十分钟。地面上的钟已在地面系同步。',
    presets:[[0,'静止'],[.6,'0.60 c'],[.95,'0.95 c']],
    draw:(b,d)=><>
      {label(54,54,'同一对计时事件',ink,28,'start')}
      {repeat(2,i=>{
        const t=i?d.fn(b):10,x=i?535:183,y=384+i*71,c=i?blue:teal
        return <>
          {clock(x,185,94,t/15,c)}
          {label(x,329,(i?'地面  ':'船上  ')+num(t,4)+' min',c,28)}
          {line(64,y,656,y,rule,2)}
          {line(64,y,64+18*t,y,c,12)}
          {dot(64+18*t,y,10,c)}
        </>
      })}
    </>,
  },
  lineShift:{
    x:'接收波长 / nm',min:370,max:690,step:1,start:600,stops:[370,410,434,500,600,656,690],
    model:'把同一条谱线的变化全部归因于纵向相对运动。静止波长 434 nm。',y:'等效退行速度 / c',
    presets:[[390,'蓝移'],[434,'静止'],[600,'红移']],fn:w=>(w*w-434**2)/(w*w+434**2),
    drag:([x])=>370+(x-64)/1.85,
    draw:(v,d,s)=><>
      {repeat(2,i=>{
        const y=i?294:96,w=i?v:434,x=64+1.85*(w-370)
        return <>
          {label(59,y-26,i?'接收':'静止参考',ink,27,'start')}
          {label(657,y-26,w+' nm',ink,27,'end')}
          {rect(64,y,592,73,ink)}
          {line(x,y+5,x,y+68,'white',6)}
          {line(64,y+84,656,y+84,muted,2)}
          {repeat(3,j=><>{line(119.5+j*185,y+85,119.5+j*185,y+92,muted,2)}
            {label(119.5+j*185,y+120,(400+100*j)+'',muted,23)}</>)}
        </>
      })}
      {guide(182.4,98,182.4,377,rule)}
      {s>1&&label(363,488,'v / c = '+num(d.fn(v),4),v<434?blue:red,30)}
    </>,
  },
  boatDrop:{
    x:'下落时间 / s',y:'下落高度 / m',min:0,max:.6,step:.005,start:0,stops:[0,.15,.3,.45,.6],
    model:'船速 4 m/s，杯口在水滴下方 1.764 m。忽略空气阻力，取 g = 9.8 m/s²。',
    fn:t=>4.9*t*t,drag:([,y])=>sqrt(Math.max(0,(y>240?y-303:y-61)/(4.9*75))),
    presets:[[0,'释放'],[.3,'中途'],[.6,'落入杯口']],forwardOnly:true,
    draw:(t,d,s)=><>
      {repeat(2,i=>{
        const y=i*242+61,X=(u:number)=>i?255+300*u:348,Y=(u:number)=>y+75*d.fn(u)
        return <>
          {label(54,y-12,i?'岸上看':'舱内看',ink,28,'start')}
          {line(196,y+182,521,y+182,muted,3)}
          {guide(X(0),y,X(0),y+132,rule)}
          {i===1&&guide(X(t),y,X(t),y+132,muted)}
          {curve(u=>[X(u),Y(u)],0,t,teal,4)}
          {repeat(7,j=>t+.00001>=j/10&&dot(X(j/10),Y(j/10),5,teal))}
          {line(X(t)-30,y+132,X(t)-22,y+177,blue,5)}
          {line(X(t)+30,y+132,X(t)+22,y+177,blue,5)}
          {line(X(t)+22,y+177,X(t)-22,y+177,blue,5)}
          {dot(X(t),Y(t),12,blue)}
          {s>1&&i===1&&label(645,y+82,'Δx = '+num(4*t)+' m',teal,26,'end')}
        </>
      })}
    </>,
  },
  mirrorTrip:{
    x:'往返进度',min:0,max:100,step:.5,start:0,format:t=>num(t)+'%',stops:[0,25,50,75,100],
    presets:[[0,'分束'],[50,'折返'],[100,'会合']],pauseAt:[50],forwardOnly:true,
    model:'以太模型的垂直臂，横向位移为便于观察而放大。t 表示单程时间。',
    drag:([x])=>(x-125)/4.4,
    draw:v=>{
      const x=125+4.4*v,y=404-6.2*Math.min(v,100-v)
      return <>
        {label(38,41,'假设的以太系',muted,26,'start')}
        {guide(125,94,125,404,muted)}
        {guide(125,94,345,94,muted)}
        {guide(125,404,565,404,muted)}
        {sym(87,255,'ℓ',ink,32)}
        {sym(238,78,'vt',teal,29)}
        {line(x,102,x,397,rule,6)}
        {line(x-49,93,x+49,93,ink,7)}
        {line(x-24,428,x+24,380,ink,7)}
        {arrow(x+9,469,x+91,469,teal,4)}
        {sym(x+52,455,'v',teal,27)}
        {v<=50?line(125,404,x,y,blue,5):<>{line(125,404,345,94,blue,5)}{line(345,94,x,y,blue,5)}</>}
        {v>=50&&sym(196,233,'ct',blue,32)}
        {dot(x,y,12,red)}
      </>
    },
  },
  'kin14-5':{
    stops:[-.8,-.6,-.3,0,.3,.6,.8],presets:[[-.6,'接近'],[0,'静止'],[.6,'远离']],
    draw:(b,d,s)=>{
      const f=d.fn(b),color=b<0?blue:(b>0?red:teal)
      return <>
        {repeat(2,i=>{
          const y=130+i*196,c=i?color:muted
          return <>
            {label(56,y-72,i?'接收信号':'源静止时的参考信号',c,26,'start')}
            {line(56,y,666,y,rule,2.4)}
            {curve(t=>[56+610*t,y-48*sin(8*PI*t*(i?f:1))],0,1,c,4.5,650)}
            {guide(56,y-56,56,y+60,c)}
            {guide(56+152.5/(i?f:1),y-56,56+152.5/(i?f:1),y+60,c)}
          </>
        })}
        {s>1&&measure(56,56+152.5/f,418,'λ = '+num(1/f,3)+' λ₀',color,true)}
        {label(666,458,'f = '+num(f,4)+' f₀',color,27,'end')}
      </>
    },
  },
  transverseShift:{
    x:'接收系中的夹角 / °',min:0,max:180,step:1,start:90,stops:[0,45,90,135,180],
    model:'光源速度为 0.6c。角度在接收者参考系中量，光线从发射点指向接收者。',fn:t=>.8/(1-.6*cos(t*deg)),y:'接收频率 / 原频率',
    presets:[[0,'迎面'],[90,'横向'],[180,'背离']],
    drag:([x,y])=>Math.atan2(Math.max(0,356-y),x-355)/deg,
    draw:(t,d,s)=>{
      const a=t*deg,x=355+272*cos(a),y=356-272*sin(a)
      return <>
        {arc(355,356,272,0,PI,rule,2)}
        {line(53,356,675,356,rule,2)}
        {arrow(355,356,548,356,blue,6)}
        {label(462,398,'光源速度',blue,27)}
        {arrow(355,356,x,y,teal,4.5)}
        {dot(355,356,12,red)}{dot(x,y,11,teal)}
        {label(x,y-23,'接收者',teal,26)}
        {arc(355,356,75,0,a,red,4)}
        {label(277,398,'发射点',red,26)}
        {s>1&&label(354,471,'f / f₀ = '+num(d.fn(t),4),ink,30)}
      </>
    },
  },
  'kin14-6':{
    presets:[[.1,'低速'],[.8,'0.8 c'],[.97,'0.97 c']],stops:[0,.1,.3,.6,.8,.97],
    draw:(b,d,s)=>{
      const k=d.fn(b),j=d.compare!(b),p=b*(k+1)
      return <>
        {repeat(2,i=>{
          const y=i?231:93,c=i?teal:blue,q=i?j:k
          return <>
            {label(56,y-29,i?'经典近似动能':'相对论动能',c,27,'start')}
            {label(656,y-29,num(q,4)+' E₀',c,27,'end')}
            {rect(56,y,600,39,'#eef4fd')}
            {rect(56,y,190*q,39,c)}
          </>
        })}
        {measure(56,246,304,'一个静能',muted,true)}
        {s>1&&<>
          {arrow(56,418,56+150*p,418,red,5)}{dot(56,418,7,red)}
          {label(56,476,'动量  p = '+num(p,4)+' m₀c',red,28,'start')}
        </>}
      </>
    },
  },
  'kin14-7':{
    stops:[1,2,3,4,5,6],presets:[[1,'1 T'],[2,'2 T'],[4,'4 T']],
    drag:([x,y])=>190/Math.max(1,Math.hypot(x-278,y-248)),
    draw:(b,d,s)=>{
      const r=190/b,x=278+r
      return <>
        <g opacity={.2+.075*b}>{repeat(30,i=>cross(53+92*(i%6),67+90*Math.floor(i/6),true,blue,11))}</g>
        {ring(278,248,r,teal,'none',4.6)}
        {line(278,248,x,248,teal,3)}
        {dot(278,248,5,ink)}
        {arrow(x,248,x,365,blue,5)}{sym(x+27,374,'v',blue)}
        {s>1&&<>{arrow(x,248,x-22*b,248,red,5)}{sym(x-19*b-21,225,'F',red)}</>}
        {dot(x,248,12,teal)}
        {label(681,69,'B 向外',blue,27,'end')}
        {label(677,213,'回旋半径',ink,26,'end')}
        {label(679,257,num(d.fn(b),4)+' mm',teal,29,'end')}
        {measure(46,46+190/2.088,467,'10 mm',muted)}
      </>
    },
  },
  'kin14-8':{
    stops:[1.1,1.5,2,3,5,10],presets:[[1.1,'近处'],[2,'2 rₛ'],[10,'10 rₛ']],
    drag:([x])=>((x-72)/56),
    draw:(r,d,s)=>{
      const x=72+56*r,q=d.fn(r)
      return <>
        {label(54,44,'远处经过 1 秒',ink,27,'start')}
        {clock(174,160,76,1,muted)}{clock(544,160,76,q,teal)}
        {label(174,287,'远方  1 s',muted,26)}{label(544,287,'当地  '+num(q,3)+' s',teal,26)}
        {arrow(71,400,671,400,muted,2.4)}
        {ring(72,400,56,ink,ink)}
        {line(128,385,128,426,red,3)}
        {dot(x,400,11,teal)}
        {label(x,370,'静止钟',teal)}
        {s>1&&<>{sym(126,461,'rₛ',red,30)}{sym(660,451,'r',muted,30)}</>}
      </>
    },
  },
  strain:{
    min:0,max:1,step:.005,start:.25,x:'时间 t/T',model:'垂直入射的加偏振引力波。自由试验质点环，形变量大幅放大。',
    y:'相对伸缩量（示意）',fn:t=>.22*sin(2*PI*t),stops:[0,.25,.5,.75,1],presets:[[.25,'横向伸展'],[.5,'圆环'],[.75,'纵向伸展']],
    draw:(t,d,s)=>{
      const q=d.fn(t)
      return <>
        {ring(360,256,168,rule)}
        {s>1&&<>{guide(106,256,618,256,muted)}{guide(360,27,360,486,muted)}</>}
        {repeat(24,i=>dot(360+168*(1+q)*cos(i*PI/12),256-168*(1-q)*sin(i*PI/12),7,i%6?teal:blue))}
        {label(48,43,'初始圆环',muted,25,'start')}
        {sym(644,265,'x',muted,31)}
        {label(671,470,'形变放大',red,25,'end')}
      </>
    },
  },
  'kin14-1':{
    stops:[0,4,8,12,16],presets:[[4,'车较慢'],[8,'同速'],[12,'快车']],
    drag:([x])=>(x-127)/29,
    draw:(u,d,s)=>{
      const x=127+29*u
      return <>
        {label(54,40,'地面系 · 经过 1 s',ink,28,'start')}
        {line(49,214,665,214,muted,4)}
        {guide(127,60,127,224,rule)}
        {rect(x-63,136,126,43,ice,blue,7)}
        {wheel(x-38,195,17,u,blue)}{wheel(x+38,195,17,u,blue)}
        {arrow(127,121,x,121,blue,5)}
        {arrow(127,76,359,76,teal,5)}{dot(359,76,13,teal)}
        {label(401,85,'球  8 m/s',teal,24,'start')}
        {label(55,288,'车厢系 · 同一秒',ink,28,'start')}
        {line(76,389,644,389,muted,3)}
        {guide(359,306,359,422,muted)}
        {arrow(359,357,359+29*d.fn(u),357,teal,5)}
        {dot(359+29*d.fn(u),357,14,teal)}
        {sym(355,433,'O′',muted,28)}
        {s>1&&label(357,480,'v′ = '+num(d.fn(u))+' m/s',teal,28)}
      </>
    },
  },
  'kin14-2':{
    stops:[0,10,20,30,40,45],presets:[[0,'静止'],[15,'半速'],[30,'30 km/s']],
    draw:(v,d,s)=>{
      const delta=d.fn(v)
      return <>
        {repeat(2,i=>{
          const y=65+i*212,c=i?teal:blue
          return <>
            {label(58,y-20,i?'转动后 · 经典预言':'转动前 · 参考条纹',c,26,'start')}
            {rect(56,y,608,118,'#062343')}
            {repeat(304,j=><g opacity={.5+.5*cos(2*PI*(j/76-(i?delta:0)))}>
              {rect(56+j*2,y,2.3,118,'#76ffe6')}
            </g>)}
            {guide(360,y-5,360,y+131,'#d55a29')}
            {i>0&&line(360+152*delta,y-3,360+152*delta,y+127,red,3)}
          </>
        })}
        {s>1&&measure(360,360+152*delta,429,num(delta,3)+' 个间距',red,true)}
      </>
    },
    plotReading:'经典预期位移正比于速度平方',reading:(_,s)=>s>2?'$|\\Delta N|\\propto v^2$':'每一亮纹到下一亮纹为一个间距',
  },
  'kin14-3':{
    model:'同轴运动　vₓ/c = (w + 0.8)/(1 + 0.8w)，w = v′ₓ/c',y:'地面速度比 vₓ/c',
    stops:[-.95,-.8,-.4,0,.2,.6,.8,.95],presets:[[-.8,'反向'],[0,'随船'],[.8,'同向']],
    draw:(w,d)=>{
      const X=(b:number)=>263+213*b
      return <>
        {guide(X(1),25,X(1),448,red)}
        {repeat(3,i=>{
          const y=120+i*143,c=[ink,blue,teal][i],u=[w,d.fn(w),d.compare!(w)][i]
          return <>
            {label(48,y-53,['船上测量','地面 · 相对论','地面 · 经典外推'][i],c,27,'start')}
            {label(674,y-53,num(u,4)+' c',c,27,'end')}
            {arrow(37,y,682,y,muted,2.6,17)}
            {line(263,y-13,263,y+13,muted,2.5)}
            {arrow(263,y,X(u),y,c,5)}
            {dot(X(u),y,10,c)}
          </>
        })}
        {label(263,465,'0',muted,25)}
        {label(X(1),465,'c',red,28)}
      </>
    },
    reading:(w,s)=>s>1?'$1+0.8w='+num(1+.8*w)+'$':'飞船相对地面向右以 0.8c 运动',
  },
  lorentzPlane:{
    model:'时空图的纵横轴都是长度，飞船沿 x 轴匀速运动。虚线为向右的光。红点为同一个事件。',
    min:0,max:.93,step:.01,start:.6,x:'相对速度 u/c',y:'洛伦兹因子',fn:b=>1/sqrt(1-b*b),stops:[0,.3,.6,.8,.93],
    presets:[[0,'静止'],[.6,'0.6 c'],[.9,'0.9 c']],
    drag:([x,y])=>x-123>426-y ? (426-y)/Math.max(10,x-123) : (x-123)/Math.max(10,426-y),
    draw:(b,d,s)=><>
      {arrow(58,426,617,426,muted,2.4)}{arrow(123,465,123,34,muted,2.4)}
      {sym(647,438,'x',ink)}{sym(86,55,'ct',ink)}
      {guide(123,426,505,44,red)}
      {arrow(123,426,123+b*328,98,blue,4.8)}
      {sym(126+b*328,74,'ct′',blue,29)}
      {s>1&&<>{arrow(123,426,543,426-420*b,teal,4.8)}{sym(570,439-420*b,'x′',teal,30)}</>}
      {sym(97,464,'O',muted,27)}
      {dot(235,202,9,red)}{sym(205,190,'P',red,27)}
      {s>2&&label(370,489,'γ = '+num(d.fn(b),4),ink)}
    </>,
  },
  'kin14-4':{
    stops:[0,.3,.6,.8,.95],presets:[[0,'静止'],[.6,'0.60 c'],[.95,'0.95 c']],
    draw:(b,d,s)=>{
      const g=d.fn(b),f=d.compare!(b)
      return <>
        {label(60,55,'同一对滴答',ink,27,'start')}
        {clock(170,172,78,1,teal)}{clock(545,172,78,g,blue)}
        {label(170,293,'船上  1 s',teal,26)}{label(545,293,'地面  '+num(g,4)+' s',blue,26)}
        {s>1&&<>
          {line(120,364,600,364,teal,11)}
          {line(120,425,120+480*f,425,blue,11)}
          {label(359,349,'船上量长度  L₀',teal,24)}
          {label(359,479,'地面同时量两端  '+num(f,3)+' L₀',blue,26)}
        </>}
      </>
    },
  },
  angleRod:{
    min:0,max:.96,step:.001,start:.866,x:'速度比 v/c',stops:[0,.6,.8,.866,.96],
    y:'地面倾角 / °',fn:b=>Math.atan(1/sqrt(1-b*b))/deg,model:'静止长度 1 m，静止系倾角 45°。杆沿水平轴运动。',
    draw:(b,d,s)=>{
      const x=140+307*sqrt(1-b*b)
      return <>
        {arrow(93,407,643,407,muted,2.4)}{arrow(140,454,140,34,muted,2.4)}
        {sym(666,419,'x',ink)}{sym(100,62,'y',ink)}
        {guide(140,100,447,100,rule)}{guide(x,100,x,407,blue)}
        {line(140,407,447,100,teal,6)}
        {line(140,407,x,100,blue,8)}{dot(x,100,9,blue)}
        {dot(140,407,8,ink)}
        {arc(140,407,77,0,d.fn(b)*deg,red,4)}
        {label(558,144,'静止 45°',teal)}
        {label(542,278,'地面 '+num(d.fn(b),3)+'°',blue,27)}
        {s>1&&measure(140,x,450,'水平分量',muted,true)}
      </>
    },
  },
}
