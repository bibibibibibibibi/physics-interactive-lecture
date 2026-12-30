import { type Model, blue, ink, teal, muted, rule, red, ice, mint, deg, PI, sin, cos, atan2, atan, exp, num, line, arrow, dot, ring, rect, label, guide, arc, poly, block, spring, curve, path, repeat, sym, measure } from './kit'

function flight(k: number) {
  const x=(t:number)=>k ? -10*Math.expm1(-k*t)/k : 10*t
  const y=(t:number)=>k ? (1+1/k)*x(t)-10*t/k : 10*t-5*t*t
  let lo=0,hi=2
  for(let i=0;i<45;i++) {
    const mid=(hi+lo)/2
    if (y(mid)>0) lo=mid
    else hi=mid
  }
  return {x,y,time:hi,range:x(hi)}
}

function skater(dir: number,c: string) {
  return <g transform={'translate(360 0) scale('+dir+' 1)'}>
    {dot(-73,104,23,c,ice,3)}
    {path('M-80 135 L-105 220 L-72 256 L-119 296 M-104 220 L-164 291',c,16)}
    {path('M-82 148 L-46 181 L-5 164',c,13)}
    {line(-178,301,-143,301,ink,5)}{line(-132,301,-91,301,ink,5)}
  </g>
}
export const dynamics: Record<string,Partial<Model>> = {
  'kin2-4':{
    stops:[1,2,3,5],
    draw:(m,d,s)=>{
      const a=d.fn(m),u=315+a*9,v=315-a*9
      return <>
        {line(249,36,471,36,muted,5)}{line(360,36,360,127,muted,6)}
        {ring(360,127,72,muted,ice)}{dot(360,127,9,ink)}
        {line(288,127,288,u-38,ink,3)}{arc(360,127,72,0,PI,ink,3)}{line(432,127,432,v-38,ink,3)}
        {block(288,u,110,76,'甲',blue,ice)}{block(432,v,110,76,'乙',teal,mint)}
        {label(288,u+78,num(m)+' kg',blue,24)}{label(432,v+78,'2 kg',teal,24)}
        {s>1&&<>{arrow(169,u-13*a,169,u+13*a,blue)}{arrow(551,v+13*a,551,v-13*a,teal)}
          {label(360,477,'甲向下为正　a = '+num(a)+' m/s²',ink,27)}</>}
      </>
    },
  },
  'kin2-5':{
    stops:[-10,-5,0,5,10],
    drag:([x,y])=>10*(360-x)/Math.max(10,y-125),
    draw:(a,d,s)=>{
      const t=atan(a/10),x=360-211*sin(t),y=125+211*cos(t)
      return <>
        {rect(82,115,556,279,'#f6f9fd',rule,16)}
        {line(40,424,682,424,muted)}{dot(185,401,22,ink)}{dot(532,401,22,ink)}
        {dot(360,125,8,muted)}{guide(360,125,360,366)}
        {line(360,125,x,y,ink,4)}{arc(360,125,69,-PI/2,-PI/2-t,red,4)}
        {arrow(360,72,360+23*a,72,blue)}{label(360,38,'a = '+num(a)+' m/s²',blue)}
        {s>=2&&<>{arrow(x,y,x,y+87,red)}{arrow(x,y,x-a*8.7,y,teal)}
          {arrow(x,y,x+a*8.7,y-87,blue)}</>}
        {dot(x,y,18,ink)}
        {label(360,479,'稳定偏角  '+num(d.fn(a))+'°',red,28)}
      </>
    },
  },
  rotatingFrame:{
    model:'水平光滑转盘上，轻绳牵引物块匀速转动。质量 1 kg，距轴 0.5 m', x:'角速度 ω / (rad/s)', min:0,max:6,step:.1,start:4,
    y:'向心力大小 / N',fn:w=>w*w/2,stops:[0,2,4,6],
    draw:(w,d,s)=>{
      const f=d.fn(w)
      return <>
        {ring(295,238,203,rule,ice)}{ring(295,238,144,rule)}{dot(295,238,7,ink)}
        {line(295,238,414,238,muted,4)}{rect(414,212,50,52,ice,blue,6)}{sym(439,300,'m',blue,27)}
        {arrow(439,238,439-f*10,238,blue)}
        {s>1&&arrow(439,238,439+f*10,238,red)}
        {label(245,137,'绳的拉力',blue)}{s>1&&label(532,173,'惯性离心力',red,26)}
        {label(360,483,'张力  '+num(f)+' N',ink)}
      </>
    },
  },
  cartFrames:{
    model:'光滑地面上的物块静止。车与物块起初对齐，车从静止向右以 2 m/s² 加速。',
    x:'时间 / s',min:0,max:4,step:.02,start:2,stops:[0,1,2,3,4], y:'物块的位置 / m',fn:()=>0,compare:t=>-t*t,legend:['地面系','车厢系'],
    draw:(t,d)=>{
      const v=d.compare!(t)*17
      return <>
        {repeat(2,i=>{
          const y=137+i*202,x=(i?487:181),car=i?x:x-v,body=i?x+v:x
          return <>
            {label(42,y-74,i?'车厢系':'地面系',muted,26,'start')}
            {line(62,y+55,656,y+55,muted)}{guide(x,y-79,x,y+68)}
            {block(body,y-20,64,55,'A',blue)}
            {rect(car-72,y+11,144,23,mint,teal,5)}
            {dot(car-43,y+45,10,ink)}{dot(car+43,y+45,10,ink)}
            {arrow(i?body:car,y-60,(i?body:car)+(i?-1:1)*t*34,y-60,i?blue:teal,4)}
          </>
        })}
        {label(360,474,'车内读数  '+num(d.compare!(t))+' m',blue)}
      </>
    },
  },
  verticalLoop:{
    x:'转角 θ / °',min:0,max:180,step:1,start:0,stops:[0,60,90,120,180],
    model:'临界初速下的上升段，v₀² = 5gℓ。转角从最低点量起，张力和重力按同一比例画出。',
    y:'无量纲比值',fn:a=>3+2*cos(a*deg),compare:a=>3+3*cos(a*deg),legend:['v² / (gℓ)','张力 / 重力'],
    drag:([x,y])=>atan2(Math.max(0,x-221),y-225)/deg,
    draw:(a,d,s)=>{
      const u=a*deg, x=221+155*sin(u),y=225+155*cos(u),f=d.compare!(a)
      return <>
        {ring(221,225,155,rule)}{guide(221,225,221,380)}
        {arc(221,225,155,-PI/2,u-PI/2,teal,4)}{arc(221,225,41,-PI/2,u-PI/2,red,3)}
        {line(221,225,x,y,muted,3)}{dot(221,225,6,ink)}
        {s>1&&<>{arrow(x,y,x+38*Math.sqrt(d.fn(a))*cos(u),y-38*Math.sqrt(d.fn(a))*sin(u),teal)}
          {label(555,161,'v² / (gℓ) = '+num(d.fn(a),3),teal,26)}</>}
        {arrow(x,y,x,y+35,red,4,13)}
        {s>2&&<>{arrow(x,y,x-35*f*sin(u),y-35*f*cos(u),blue,5,15)}
          {label(555,237,'张力 / 重力',blue,26)}{label(555,283,num(f,3),blue,34)}</>}
        {dot(x,y,10,ink)}{label(555,89,'v₀² = 5gℓ',ink,30)}
        {label(360,474,a===180?'最高点　重力提供向心力':'临界初速　从最低点向上',ink)}
      </>
    },
  },
  conical:{
    x:'角速度 / (rad/s)',min:2,max:6,step:.02,start:3,stops:[2,2.5,3,4,6],
    model:'绳长 2.5 m，g 取 10 m/s²，圆锥摆取非竖直分支的极限',y:'张角 / °',fn:w=>Math.acos(4/(w*w))/deg,
    draw:(w,d)=>{
      const t=d.fn(w)*deg,r=254*sin(t),y=97+254*cos(t)
      return <>
        {guide(360,97,360,386)}
        <ellipse cx={360} cy={y} rx={r} ry={r*.19} fill={ice} stroke={rule} strokeWidth="3"/>
        {guide(360,97,360-r,y)}
        {line(360,97,360+r,y,ink,4)}{arc(360,97,66,-PI/2,-PI/2+t,red)}
        {dot(360,97,8,ink)}{dot(360+r,y,16,blue)}
        {measure(360,360+r,y+69,'',muted)}
        {label(360,477,w===2?'圆周半径趋于零':'θ = '+num(d.fn(w))+'°',blue,30)}
      </>
    },
  },
  dragPath:{
    x:'阻力系数 k/m / s⁻¹',min:0,max:1.2,step:.01,start:.4,stops:[0,.2,.4,.8,1.2],
    model:'初速度分量均为 10 m/s，g 取 10 m/s²，线性阻力，起落等高。',
    y:'水平射程 / m',
    fn:k=>flight(k).range,
    draw:k=>{
      const {x,y,time,range}=flight(k)
      return <>
        {arrow(66,383,681,383,muted,3)}{arrow(66,383,66,55,muted,3)}
        {sym(689,420,'x')}{sym(43,50,'y')}
        {curve(t=>[66+280*t,383-28*(10*t-5*t*t)],0,2,rule,4)}
        {curve(t=>[66+28*x(t),383-28*y(t)],0,time,blue,5)}
        {dot(66+28*range,383,9,red)}
        {label(362,465,'射程 '+num(range)+' m',blue)}
        {label(360,105,'无阻力时 20 m',muted,26)}
      </>
    },
  },
  terminal:{
    x:'时间 t / τ',min:0,max:6,step:.02,start:3,stops:[0,1,2,3,5,6],
    model:'从静止下沉，τ = m/b，恒定的重力与浮力之差为正。',y:'无量纲比值',
    legend:['速率比','加速度比'],fn:t=>1-exp(-t),compare:t=>exp(-t),
    draw:(t,d)=>{
      const y=97+48*(t-1+exp(-t)),f=d.fn(t)
      return <>
        {rect(91,47,228,399,ice,'none')}{path('M91 29 V446 H319 V29',muted,4)}
        {dot(206,y,24,blue)}
        {arrow(239,y,239,y+90*f,teal)}{label(408,168,'v / vₗ = '+num(f),teal,28,'start')}
        {label(408,251,'a / a₀ = '+num(exp(-t)),red,28,'start')}
        {arrow(173,y,173,y+70*exp(-t),red)}
      </>
    },
  },
  'kin2-1':{
    y:'加速度大小 / (m/s²)',stops:[0,60,120,180],
    draw:(f,d,s)=><>
      {line(55,310,665,310,rule,4)}
      {skater(1,blue)}{skater(-1,teal)}
      {label(200,57,'甲   40 kg',blue,27)}{label(520,57,'乙   60 kg',teal,27)}
      {s>1&&<>{arrow(350,164,350-1.32*f,164,red,6)}{arrow(370,164,370+1.32*f,164,red,6)}
        {label(360,124,num(f)+' N',red,26)}
      {arrow(324,392,324-50*d.fn(f),392,blue)}{arrow(396,392,396+50*d.compare!(f),392,teal)}
      {label(187,456,num(d.fn(f))+' m/s²',blue,28)}{label(526,456,num(d.compare!(f))+' m/s²',teal,28)}</>}
    </>,
  },
  freeCart:{
    model:'2 kg 小车初速向右 4 m/s，水平恒力向右为正。比较两秒后的运动。',
    x:'合力 / N',min:-8,max:8,step:.2,start:0,stops:[-8,-4,0,4,8],y:'末速度 / (m/s)',fn:f=>4+f,
    draw:(f,d,s)=>{
      const x=199+35*f/2+140
      return <>
        {line(32,282,670,282,muted,3)}{guide(199,90,199,318)}
        {block(199,108,90,41,'初态',muted,'white')}{arrow(247,108,327,108,muted,4)}
        {label(450,117,'4 m/s',muted)}
        {block(x,233,100,58,'2 kg')}{dot(x-29,272,10,ink)}{dot(x+29,272,10,ink)}
        {arrow(x,185,x+14*f,185,red,5)}
        {label(360,350,'2 s 后',ink)}
        {s>1&&<>{arrow(x,395,x+15*d.fn(f),395,teal)}{label(360,468,'末速度  '+num(d.fn(f))+' m/s',teal,29)}</>}
      </>
    },
  },
  swingRatio:{
    x:'时间 / 短摆周期',min:0,max:2,start:0,step:.01,stops:[0,.5,1,1.5,2],
    model:'小角度释放，摆长分别为 1 m 和 4 m。以短摆的周期为时间单位，比较两摆的角位移。',
    forwardOnly:true,tourSeconds:6,pauseAt:[1],
    draw:(t,_,s)=><>
      {line(59,64,662,64,muted,5)}
      {repeat(2,i=>{
        const L=i?4:1, r=70*L, c=i?blue:teal, x=i?520:173
        const displacement=(u:number)=>cos(2*PI*u/Math.sqrt(L))
        const angle=.17*displacement(t), X=x+r*sin(angle), Y=64+r*cos(angle)
        return <>
          {guide(x,66,x,64+r+22)}
          {arc(x,64,r,-PI/2-.17,-PI/2+.17,c,4)}
          {line(x,64,X,Y,ink,3)}{dot(x,64,7,ink)}{dot(X,Y,13,c)}
          {dot(X-3,Y-3,3,'white',c,0)}
          {label(x,40,(i?'长摆　':'短摆　')+L+' m',c,26)}
        </>
      })}
      {s>1&&<>
        {label(177,232,'摆角随时间的变化',muted,23)}
        {line(49,306,347,306,rule,2)}{line(49,247,49,366,rule,2)}
        {repeat(2,i=>{
          const k=i?PI:2*PI, c=i?blue:teal
          return <>{curve(u=>[49+145*u,306-48*cos(k*u)],0,t,c,4)}
            {dot(49+145*t,306-48*cos(k*t),7,c)}</>
        })}
      </>}
      {label(360,450,'短摆完成 '+num(t)+' 个周期',teal,28)}
    </>,
  },
  'kin2-2':{
    drag:([,y])=>(y-69)/78,stops:[.1,1,2,4],
    draw:(v,d,s)=><>
      {line(69,69,651,69,muted,5)}
      {repeat(2,i=>{
        const length=i?v:1, c=i?blue:teal, x=i?493:211
        return <>
          {guide(x,69,x,69+78*length)}
          {arc(x,69,78*length,-PI/2-.14,-PI/2+.14,c)}
          {line(x,69,x+78*length*sin(.14),69+78*length*cos(.14),ink,3)}
          {dot(x,69,6,ink)}{dot(x+78*length*sin(.14),69+78*length*cos(.14),14,c)}
          {label(x,41,(i?'可调':'参照')+'  '+num(length)+' m',c,26)}
          {s>1&&label(x,454,'T ≈ '+num(d.fn(length),3)+' s',c,28)}
        </>
      })}
    </>,
  },
  radAngle:{
    model:'圆半径 2 m。弧度是弧长与半径之比。',x:'圆心角 / rad',min:0,max:6.28,step:.01,start:1,
    y:'弧长 / m',fn:a=>2*a,stops:[0,1,2,3.14,6.28],
    drag:([x,y])=>(atan2(229-y,x-360)+2*PI)%(2*PI),
    draw:(a,d)=><>
      {ring(360,229,168,rule)}{line(360,229,528,229,ink)}
      {line(360,229,360+168*cos(a),229-168*sin(a),blue,4)}
      {arc(360,229,168,0,a,teal,8)}{arc(360,229,48,0,a,red)}{dot(360,229,6,ink)}
      {label(445,265,'2 m',ink)}{label(360,467,'s = '+num(d.fn(a))+' m',teal,31)}
    </>,
  },
  scaleTime:{
    x:'十进制指数 n',min:-25,max:18,step:1,start:0,stops:[-25,0,7,17],
    sceneOnly:true,model:'时间以秒计，指数每增加 1，时间扩大到原来的 10 倍。',
    draw:n=>{
      const x=(e:number)=>66+13.4*(e+25)
      return <>
        {arrow(55,248,678,248,muted,3)}
        {repeat(44,i=>line(x(i-25),248,x(i-25),248+(i%5?8:19),muted,2))}
        {repeat(9,i=>label(x(5*i-25),302,5*i-25,muted,23))}
        {label(116,122,'短寿命粒子',ink,26)}{guide(x(-25),150,x(-25),246)}
        {label(375,103,'脉搏',ink,26)}{guide(x(0),118,x(0),246)}
        {label(492,174,'公转',ink,26)}{guide(x(7.5),186,x(7.5),246)}
        {label(621,96,'宇宙年龄',ink,25)}{guide(x(17.64),109,x(17.64),246)}
        {dot(x(n),248,11,red)}{label(360,406,'10',blue,44)}{label(393,379,n,blue,28,'start')}
        {label(453,406,'s',blue,39)}
      </>
    },
  },
  'kin2-3':{
    stops:[0,15,26.5,26.6,45,60],drag:([x,y])=>atan2(410-y,x-122)/deg,
    draw:(v,d,s)=>{
      const a=v*deg,c=cos(a),z=sin(a),x=122+237*c-29*z,y=410-237*z-29*c
      const need=d.fn(v),limit=d.compare!(v),ok=need<=limit
      return <>
        {poly([[122,410],[122+408*c,410-408*z],[122+408*c,410]],ice,rule)}
        {line(48,410,664,410,muted)}{line(122,410,122+408*c,410-408*z,blue,5)}
        <g transform={'translate('+x+' '+y+') rotate('+(-v)+')'}>{block(0,0,98,58,'',blue,ice)}</g>
        {arc(122,410,63,0,a,blue)}
        {s>=2&&<>{arrow(x,y,x,y+105,red)}{arrow(x,y,x-105*c*z,y-105*c*c,muted)}
          {ok && arrow(x,y,x+105*z*c,y-105*z*z,blue)}
          {label(692,265,'所需 '+num(need,5)+' N',blue,24,'end')}{label(692,311,'上限 '+num(limit,5)+' N',teal,24,'end')}</>}
        {label(357,477,ok?'静摩擦足以平衡':'不能保持静止',ok?teal:red,29)}
      </>
    },
  },
  hooke:{
    x:'形变量 x / cm',min:-12,max:12,step:.2,start:6,stops:[-10,0,10],
    model:'水平弹簧 k = 200 N/m，向右为正',y:'弹力 / N',fn:x=>-2*x,
    drag:([x])=>(x-370)/13,
    draw:(v,d)=><>
      {line(63,101,63,335,ink,6)}{line(63,321,665,321,muted)}
      {guide(370,76,370,373)}{label(370,414,'原长位置',muted,24)}
      {spring(63,325+13*v,273)}{block(370+13*v,273,90,93,'m')}
      {arrow(370+13*v,191,370+3*v,191,red)}{label(360,86,'Fₓ = '+num(d.fn(v))+' N',red,32)}
    </>,
  },
  cord:{
    x:'位置 x / ℓ',min:0,max:1,step:.01,start:.45,y:'张力 / N',stops:[0,.5,1],
    model:'均匀绳 2 kg，物体 3 kg，光滑桌面上的拉力 10 N',fn:x=>6+4*x,
    drag:([x])=>(x-177)/382,
    draw:(x,d)=><>
      {line(33,302,673,302,muted)}{block(115,249,124,102,'3 kg')}
      {line(177,249,559,249,rule,10)}{line(177,249,177+382*x,249,teal,10)}
      {arrow(559,249,683,249,red)}{label(618,213,'10 N',red,25)}
      {measure(177,559,359,'2 kg',muted,true)}{dot(177+382*x,249,9,blue)}
      {guide(177+382*x,143,177+382*x,249)}{label(177+382*x,113,'T = '+num(d.fn(x))+' N',blue,28)}
    </>,
  },
  capstan:{
    x:'包角 θ / π',min:0,max:2,step:.01,start:1,stops:[0,.5,1,1.5,2],
    model:'临界静摩擦，μ = 0.25，A 端为张力较大的一端',y:'张力比 B / A',fn:v=>exp(-.25*PI*v),
    draw:(v,d)=>{
      const a=PI*v-PI/2,x=335+118*cos(a),y=241-118*sin(a),f=d.fn(v)
      return <>
        {ring(335,241,118,muted,ice)}{arc(335,241,118,-PI/2,a,teal,8)}
        {arrow(335,359,142,359,red,6)}{label(122,397,'A',red)}
        {arrow(x,y,x-193*f*sin(a),y-193*f*cos(a),blue)}
        {dot(x,y,7,blue)}{label(360,473,'B 端张力 / A 端张力 = '+num(f),blue,26)}
      </>
    },
  },
}
