import { type Model, blue, teal, ink, muted, rule, red, PI, deg, sin, cos, atan2, abs, num, sqrt, rect, dot, ring, guide, arrow, label, line, charge, path, repeat, measure, arc, sym, curve } from './kit'


export const electrostatic: Record<string,Partial<Model>> = {
  fieldGap:{
    model:'局部匀强电场。相邻等势面电势差为 2 V，沿法向改变间距。',x:'法向间距 / cm',min:1,max:4,start:3,step:.05,stops:[1,2,3,4],
    fn:r=>200/r,y:'场强 / (V/m)',drag:([x])=>(x-94)/43,
    draw:(r,d,s)=><>
      {repeat(4,i=><>
        {line(94+43*r*i,105,94+43*r*i,362,blue,3.5)}
        {label(94+43*r*i,73,String(i*2),blue,26)}
      </>)}
      {label(668,73,'V',blue,26)}
      {arrow(94+129*r,210,94+129*r-126/r,210,red,6)}
      {sym(94+129*r-63/r,185,'E',red)}
      {measure(94,94+43*r,321,'',teal)}
      {label(176,405,num(r)+' cm',teal,27)}
      {s>=3&&label(467,449,'场强  '+num(d.fn(r),4)+' V/m',ink,28)}
    </>,
  },
  chargeLadder:{
    x:'试探电量 / (10⁻¹⁹ C)',min:1.45,max:1.75,step:.001,start:1.53,stops:[1.45,1.55,1.602,1.65,1.75],
    model:'五次示例读数，保持整数指派 1、2、3、5、8 不变。考察各测量值与相应整数倍的差。未给定测量不确定度。',
    y:'残差均方根 / (10⁻¹⁹ C)',fn:e=>sqrt([1.60-e,3.21-2*e,4.79-3*e,8.02-5*e,12.83-8*e].reduce((sum,q)=>sum+q*q,0)/5),
    draw:(e,d)=><>
      {label(111,54,'组别',muted,24)}
      {label(366,54,'残差 / (10⁻¹⁹ C)',muted,26)}
      {guide(372,75,372,396)}
      {repeat(5,i=>{
        const n=[1,2,3,5,8][i],v=[1.60,3.21,4.79,8.02,12.83][i]-e*n,x=372+154*v,y=110+63*i,c=v>=0?blue:teal
        return <>{label(111,y+8,String(i+1),ink,26)}{line(372,y,x,y,c,9)}
        {dot(x,y,8,c)}{label(601,y+8,num(v,4),c,24,'start')}</>
      })}
      {label(352,466,'残差均方根   '+num(d.fn(e),3)+' × 10⁻¹⁹ C',ink,27)}
    </>,
  },
  dipoleRatio:{
    x:'距离比 r / ℓ',min:1,max:12,step:.1,start:2,stops:[1,2,4,8,12],
    model:'等量异号点电荷相距 ℓ。两点到中心的距离相同。场强大小以 kp/r³ 为单位，箭头保留方向。',
    y:'场强大小 / (kp/r³)',fn:u=>2/(1-.25/u**2)**2,compare:u=>(1+.25/u**2)**(-1.5),legend:['轴上','中垂面'],
    draw:(u,d,s)=>{
      const a=d.fn(u),b=d.compare!(u)
      return <>
        {label(58,53,'偶极矩',muted,26,'start')}{arrow(206,45,346,45,ink,5)}
        {label(411,54,'以 kp / r³ 为单位',muted,25,'start')}
        {guide(200,96,200,389)}
        {label(165,153,'轴上',blue,28,'end')}{arrow(200,145,200+120*a,145,blue,7)}
        {label(200+120*a,201,num(a),blue,30)}
        {s>=3&&<>{arrow(200,296,200-120*b,296,teal,7)}
          {label(231,305,'中垂面上',teal,28,'start')}{label(200-120*b,355,num(b),teal,30)}</>}
        {s>=4&&label(354,466,'两处场强大小之比  '+num(a/b,4),ink,28)}
      </>
    },
  },

  samePotential:{
    model:'正点电荷位于圆心，两个端点在同一等势圆上。',
    x:'终点方位角 / °',min:0,max:360,step:1,start:105,stops:[0,90,180,270,360],
    drag:([x,y])=>(atan2(236-y,x-360)/deg+360)%360,
    draw:v=>{
      const u=cos(v*deg),w=sin(v*deg),x=360+138*u,y=236-138*w
      return <>
        {repeat(3,i=>ring(360,236,67+71*i,rule,'none',2.4))}
        {charge(360,236)}{arc(360,236,138,0,v*deg,teal,6)}
        {abs(v-180)>18&&line(498,236,x,y,blue,3,'9 6')}{dot(498,236,9,blue)}
        {arrow(x,y,x+80*u,y-80*w,red,6)}{arrow(x,y,x-80*w,y-80*u,teal,6)}
        {dot(x,y,10,ink)}
        {label(121,478,'径向电场',red)}{label(360,478,'切向位移',teal)}
        {label(600,478,abs(v-180)>18?'两点间直线':'避开场源',blue)}
      </>
    },
  },
  ringGradient:{
    x:'轴向位置 x / R',min:-3,max:3,step:.02,start:0,stops:[-2,-1,0,1,2],
    model:'均匀正电圆环，V 以 kQ/R 为单位，轴向场以 kQ/R² 为单位。',
    fn:x=>1/sqrt(1+x*x),compare:x=>x/(1+x*x)**1.5,legend:['电势','场强分量'],y:'归一化值',
    drag:([x])=>(x-360)/93,
    draw:(v,d)=>{
      const x=360+93*v,y=343-245*d.fn(v),m=245/93*d.compare!(v)
      return <>
        {arrow(33,343,690,343,muted,3)}{arrow(360,387,360,32,muted,3)}
        {sym(670,379,'x')}{sym(394,51,'V',blue)}
        {curve(t=>[360+93*t,343-245*d.fn(t)],-3.38,3.38,blue,5)}
        {line(x-72,y-72*m,x+72,y+72*m,red,4)}
        {guide(x,y,x,343)}{dot(x,y,9,red)}
        {arrow(x,343,x+265*d.compare!(v),343,teal,7)}
        {label(173,458,'电势  '+num(d.fn(v)),blue)}
        {label(512,458,'轴向场  '+num(d.compare!(v)),teal)}
      </>
    },
  },

  'kin5-1':{
    stops:[1,1.5,2,2.5],drag:([x])=>(x-75)/190,
    draw:(r,d,s)=>{
      const x=75+190*r
      return <>
        {measure(75,645,75,'3 cm')}
        {guide(56,207,667,207)}
        {charge(75,207,1,34)}{charge(645,207,1,23)}
        {charge(x,207,1,19)}
        {label(75,149,'+4 nC',red)}{label(645,149,'+1 nC',red)}
        {label(x,156,'q₀',ink,31)}
        {s>1&&<>{arrow(x+20,207,x+20+d.fn(r)*.93,207,blue,6)}
          {arrow(x-20,207,x-20-d.compare!(r)*.93,207,teal,6)}</>}
        {measure(75,x,305,num(r)+' cm',muted,true)}
        {s>1&&<>{label(186,451,'向右 '+num(d.fn(r))+' μN',blue)}
          {label(537,451,'向左 '+num(d.compare!(r))+' μN',teal)}</>}
      </>
    },
  },
  'kin5-2':{
    stops:[-3,-.71,0,.71,3],drag:([x])=>{const f=(x-360)/(172*cos(16*deg));return f/sqrt(Math.max(.02,1-f*f/4))},
    draw:(u,d,s)=>{
      const r=172/sqrt(1+u*u/4), h=r*sin(16*deg), k=cos(16*deg), x=360+r*k*u,y=218
      return <>
        {arrow(27,y,697,y,muted,2.8)}{sym(684,259,'x',muted)}
        <ellipse cx="360" cy={y} rx={h} ry={r} fill="none" stroke={red} strokeWidth="5"/>
        {repeat(12,i=>charge(360+h*sin(i*PI/6),y-r*cos(i*PI/6),1,9))}
        {line(360,y,360,y-r,muted)}{sym(349-h,192-.55*r,'R',muted)}
        {guide(360,y-r,x,y)}{guide(360,y+r,x,y)}
        {dot(360,y,6,ink)}
        {s>1&&<>{arrow(x,y,x+k*134*d.fn(u),y-134/(1+u*u)**1.5,teal,3)}
          {arrow(x,y,x+k*134*d.fn(u),y+134/(1+u*u)**1.5,teal,3)}
          {arrow(x,y,x+k*268*d.fn(u),y,blue,7)}</>}
        {dot(x,y,10,blue)}
        {sym(x+(u<0?23:-23),190,'P',blue)}
        {s>1&&label(360,459,'Eₓ / (kQ/R²) = '+num(d.fn(u)),blue,30)}
      </>
    },
  },
  testCharge:{
    x:'试探电荷 / nC',min:-3,max:3,step:.1,start:1,stops:[-3,-1,0,1,3],
    model:'匀强电场向右，大小 2 kN/C，忽略试探电荷的扰动。',fn:q=>2*q,y:'受力的水平分量 / μN',
    draw:q=><>
      {repeat(5,i=>arrow(64,76+68*i,656,76+68*i,rule,3))}
      {label(359,42,'电场向右　2 kN/C',muted)}
      {q!==0?<>{arrow(360,212,360+86*q,212,q>0?red:blue,8)}{charge(360,212,q,23)}</>:dot(360,212,6)}
      {label(360,449,q===0?'移除试探电荷，原电场仍存在':'Fₓ = '+num(2*q)+' μN',ink,30)}
    </>,
  },
  'kin5-4':{
    stops:[0,.5,1,1.5,2],drag:([,y])=>(417-y)/188,
    draw:(u,d,s)=>{
      const v=d.fn(u)
      return <>
        {rect(60,22,599,16,u>0?red:muted)}{rect(60,433,599,16,u>0?blue:muted)}
        {u>0&&repeat(9,i=><>{label(91+i*67,72,'+',red,28)}{label(91+i*67,425,'−',blue,28)}
          {(i===0||i===8)&&arrow(91+i*67,106,91+i*67,369,rule,3)}</>)}
        {arrow(352,228,352,321,ink,6)}{label(312,326,'G′',ink)}
        {u>0&&<>{arrow(309,228,309,228-93*u,red,6)}{label(264,214-63*u,'Fₑ',red,28)}</>}
        {abs(v)>.005&&<>{arrow(395,228,395,228-93*v,teal,6)}{label(447,234-79*v,'阻力',teal,24)}</>}
        {line(309,228,395,228,rule)}{charge(352,228,-1,22)}
        {s>1&&<>{arrow(507,227,507,227+108*v,blue,7)}{label(548,204,v===0?'悬停':v>0?'下降':'上升',blue,25)}</>}
        {s>2&&label(360,491,'终速比 v₂ / v₁ = '+num(v),ink,28)}
      </>
    },
  },
  'kin5-5':{
    stops:[.5,1,1.5,2,4],drag:([x])=>(x-80)/140,
    draw:(r,d,s)=>{
      const x=80+r*140
      return <>
        {line(59,205,679,205,rule)}
        {charge(80,205,1,31)}{label(80,144,'Q',red,30)}
        {guide(220,155,220,300)}{label(220,337,'起点 1 m',muted)}
        {path('M220 205 Q'+(220+x)/2+' '+(206-abs(x-220)*.74)+' '+x+' 205',teal,4,'none','9 7')}
        {arrow(220,205,x,205,blue,5)}
        {charge(x,205,1,17)}{measure(80,x,90,'r',muted)}
        {s>1&&label(185,445,'电场力功 '+num(d.fn(r))+' J',blue)}
        {s>1&&label(535,445,'势能变化 '+num(d.compare!(r))+' J',teal)}
      </>
    },
  },
  'kin5-6':{
    stops:[-7,-3,0,3,7],drag:([x])=>(x-360)/29,
    draw:(v,d,s)=>{
      const x=360+v*29
      return <>
        {guide(70,233,650,233)}
        {charge(70,233,1,29)}{charge(650,233,-1,29)}
        {label(76,302,'−10 cm',red)}{label(645,302,'10 cm',blue)}
        {dot(x,233,10,ink)}{sym(x,201,'P')}
        {s>1&&<>{arrow(x,128,x+93,128,red,6)}{label(x-11,137,'E₊',red,25,'end')}
          {arrow(x,354,x+93,354,blue,6)}{label(x-11,363,'E₋',blue,25,'end')}
          {label(361,54,'箭头只表示场的方向',muted,24)}</>}
        {label(360,464,'V = '+num(d.fn(v))+' V',ink,32)}
      </>
    },
  },
  'kin5-7':{
    stops:[-2,-1,0,1,2],drag:([x])=>(x-360)/126,
    draw:(v,d,s)=>{
      const x=360+126*v,fx=d.fn(v)
      return <>
        <svg x="24" y="18" width="672" height="387" viewBox="24 18 672 387" overflow="hidden">
          {repeat(7,i=>curve(t=>[360+126*t,211+126*(2*t*t-(i-1)*3)/3],-2.7,2.7,rule,2.7))}
          {curve(t=>[360+126*t,211+84*(t*t-v*v)],-2.7,2.7,teal,5)}
          {arrow(36,211,687,211,muted,2.5)}{arrow(360,391,360,25,muted,2.5)}
          {sym(659,247,'x',muted)}{sym(327,51,'y',muted)}
          {s>1&&<>{arrow(x,211,x+23*fx,211,blue,5)}
            {arrow(x+23*fx,211,x+23*fx,280,teal,5)}</>}
          {arrow(x,211,x+23*fx,280,red,7)}{dot(x,211,9,ink)}
        </svg>
        {label(192,467,'Eₓ = '+num(fx)+' V/m',blue,29)}
        {label(522,467,'Eᵧ = −3 V/m',teal,29)}
      </>
    },
  },
  'kin5-8':{
    stops:[-30,0,90,180,210],
    drag:([x,y])=>{const a=atan2(228-y,x-354)/deg;return a< -90?a+360:a},
    draw:(v,d,s)=>{
      const a=v*deg,u=149*cos(a),w=149*sin(a)
      return <>
        {repeat(5,i=>arrow(52,48+90*i,669,48+90*i,rule,3))}
        {sym(687,58,'E',blue)}
        {line(354-u,228+w,354+u,228-w,muted,3)}
        {arc(354,228,67,0,a,teal,5)}
        {s>1&&<>{arrow(354+u,228-w,485+u,228-w,red,7)}
          {arrow(354-u,228+w,223-u,228+w,blue,7)}</>}
        {(abs(w)>48||u>0||s===1)&&arrow(354,228,354+.8*u,228-.8*w,teal,6,23)}
        {charge(354+u,228-w,1,22)}{charge(354-u,228+w,-1,22)}
        {dot(354,228,7,ink)}
        {s>1&&<>{label(178,478,'U / (pE) = '+num(d.fn(v)),blue)}
          {label(536,478,'M / (pE) = '+num(d.compare!(v)),teal)}</>}
      </>
    },
  },
}
