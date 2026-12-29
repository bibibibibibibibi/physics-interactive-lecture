import { type Model, blue, teal, ink, muted, rule, red, ice, PI, deg, sin, cos, atan2, sqrt, abs, num, rect, dot, ring, guide, arrow, label, line, charge, repeat, measure, arc, sym, curve, cross } from './kit'


export const magnetic: Record<string,Partial<Model>> = {
  domainWalls:{
    x:'向右磁化的体积分数 / %',min:0,max:100,step:1,start:50,stops:[0,25,50,75,100],
    model:'两组磁畴的饱和磁化强度相同而方向相反。忽略畴壁本身的体积，只表示畴壁移动的作用。',
    y:'平均磁化 / Mₛ',fn:p=>2*p/100-1,drag:([x])=>(x-60)/6,
    draw:(p,d,s)=>{
      const x=60+6*p
      return <>
        {label(355,49,'磁畴各自的磁化方向',muted,26)}
        {rect(60,81,600,241,'#e0f4ee')}{rect(60,81,x-60,241,ice)}
        {repeat(4,i=>repeat(9,j=>{
          const u=94+66*j,y=113+i*58,dir=u<x?1:-1
          return abs(u-x)>22?arrow(u-23*dir,y,u+23*dir,y,dir===1?blue:teal,4,15):null
        }))}
        {line(x,76,x,328,ink,4)}
        {s>1&&<>{guide(110,389,610,389)}{arrow(360,389,360+250*d.fn(p),389,ink,7)}
          {dot(360,389,6,ink)}
          {label(355,472,'平均磁化 / Mₛ = '+num(d.fn(p)),ink,29)}</>}
      </>
    },
  },
  hallSheet:{
    x:'载流子电荷 / e',min:-1,max:1,step:2,start:1,stops:[-1,1],discrete:true,sceneOnly:true,
    model:'单一载流子，约定电流向右、磁场向里。霍尔电压取上侧电势减下侧电势。',
    fn:v=>v,format:v=>v>0?'+e':'−e',presets:[[-1,'电子'],[1,'正载流子']],
    draw:(v,_d,s)=><>
      {rect(93,106,516,234,ice,muted,5)}
      {repeat(5,i=><>
        {cross(136+106*i,152,false,rule,10)}
        {cross(136+106*i,298,false,rule,10)}
        {charge(136+106*i,106,v,13)}{charge(136+106*i,340,-v,13)}
      </>)}
      {arrow(238,37,459,37,ink,5)}{label(161,45,'电流',ink,25)}
      {charge(351,223,v,18)}
      {arrow(351+22*v,223,351+149*v,223,v>0?red:blue,6)}
      {label(351+104*v,203,'漂移',v>0?red:blue,24)}
      {arrow(351,204,351,129,teal,6)}
      {label(449,165,'磁场力',teal,25)}
      {s>1&&<>{arrow(351,242,351,317,ink,6)}{label(449,300,'电场力',ink,25)}</>}
      {label(351,402,v>0?'上侧带正电，电势较高':'上侧带负电，电势较低',v>0?red:blue,27)}
      {label(351,468,v>0?'V上 − V下 > 0':'V上 − V下 < 0',ink,30)}
    </>,
  },
  turnLoop:{
    x:'磁矩与磁场夹角 / °',min:0,max:180,step:1,start:60,stops:[0,30,60,90,150,180],
    y:'相对值',fn:v=>-sin(v*deg),compare:v=>-cos(v*deg),legend:['有向力矩 / pₘB','势能 / pₘB'],
    model:'从转轴方向观察。磁场向右，纸面向外为正。以磁矩与场正交时的势能为零，电流不反向。',
    drag:([x,y])=>atan2(Math.max(0,220-y),x-339)/deg,
    draw:(v,d,s)=>{
      const a=v*deg,x=147*sin(a),y=147*cos(a)
      return <>
        {repeat(5,i=>arrow(39,60+80*i,651,60+80*i,rule,3))}
        {sym(679,71,'B',muted)}
        {line(339-x,220-y,339+x,220+y,ink,6)}{dot(339,220,7,ink)}
        {arc(339,220,57,0,a,teal,4)}
        {arrow(339,220,339+169*cos(a),220-169*sin(a),teal,6)}
        {cross(339-x,220-y,true,blue,17)}{cross(339+x,220+y,false,blue,17)}
        {s>1&&<>{arrow(339-x,201-y,339-x,156-y,red,5)}
          {arrow(339+x,239+y,339+x,284+y,red,5)}</>}
        {label(142,460,'磁矩',teal,26)}
        {label(454,460,'有向力矩 / (pₘB) = '+num(d.fn(v),3),red,25)}
      </>
    },
  },
  fluxPipe:{
    model:'轴对称磁通管的纵剖面。端面近似匀强且垂直于场，磁通相同。蓝色曲线为侧面上的磁感线。',
    x:'截面积比 S₂ / S₁',min:.25,max:2.25,step:.01,start:1,stops:[.25,.5,1,1.5,2.25],
    y:'磁场比 B₂ / B₁',fn:x=>1/x,
    drag:([,y])=>(abs(y-213)/105)**2,
    draw:(r,d,s)=>{
      const h=105*sqrt(r)
      return <>
        {repeat(7,i=>curve(t=>[70+568*t,213+(i-3)/3*(105+(h-105)*t*t*(3-2*t))],0,1,i%6?rule:blue,i%6?2.5:4.5))}
        {line(70,108,70,318,teal,5)}{line(638,213-h,638,213+h,teal,5)}
        {arrow(70,213,151,213,teal,6)}{arrow(638-81/r,213,638,213,teal,6)}
        {label(69,80,'S₁',teal,27)}{label(637,194-h,'S₂',teal,27)}
        {label(350,406,'同一磁通管 · 沿轴剖开',muted,24)}
        {s>=3&&label(350,470,'B₂ / B₁ = '+num(d.fn(r)),ink,30)}
      </>
    },
  },
  fluxTilt:{
    model:'匀强磁场向右。图中沿线圈的直径方向观察，蓝线为圆面侧视图，绿色箭头为正法线。',
    x:'法线自场方向逆时针转角 / °',min:0,max:360,step:1,start:60,stops:[0,60,90,120,150,180,240,270,360],
    fn:a=>cos(a*deg),y:'Φ / (BS)',drag:([x,y])=>(atan2(217-y,x-336)/deg+360)%360,
    draw:(a,d)=>{
      const x=cos(a*deg),y=sin(a*deg)
      return <>
        {repeat(5,i=>arrow(58,57+80*i,647,57+80*i,rule,3))}{sym(674,67,'B',muted)}
        {arc(336,217,67,0,a*deg,red,4)}
        {line(336-160*y,217-160*x,336+160*y,217+160*x,blue,8)}
        {arrow(336,217,336+153*x,217-153*y,teal,6)}
        {sym(336+181*x,227-181*y,'n',teal)}{dot(336,217,7,ink)}
        {label(358,469,'Φ / (BS) = '+num(d.fn(a)),teal,30)}
      </>
    },
  },
  loopCore:{
    x:'距中心的半径 / cm',min:7,max:13,step:.1,start:9,stops:[7,8,10,12,13],
    model:'理想非磁性螺绕环，200 匝，电流 0.50 A。圆点和叉表示绕组电流向外和向里。',
    y:'磁感应强度 / mT',fn:r=>2/r,drag:([x,y])=>Math.hypot(x-246,y-235)/15,
    draw:(r,d,s)=><>
      {ring(246,235,195,muted,ice)}{ring(246,235,105,muted,'white')}
      {repeat(16,i=><>
        {cross(246+91*cos(i*PI/8),235+91*sin(i*PI/8),true,muted,8)}
        {cross(246+211*cos(i*PI/8),235+211*sin(i*PI/8),false,muted,8)}
      </>)}
      {ring(246,235,r*15,teal,'none',5)}
      {line(246,235,246+15*r,235,ink,3)}{dot(246,235,6,ink)}
      {s>1&&arrow(246+15*r,235,246+15*r,235-574*d.fn(r),blue,6)}
      {dot(246+15*r,235,9,teal)}
      {label(583,131,'200 匝',muted,27)}{label(583,182,'I = 0.50 A',muted,26)}
      {label(583,290,'r = '+num(r)+' cm',teal,27)}
      {s>1&&label(583,343,num(d.fn(r),3)+' mT',blue,28)}
    </>,
  },
  straightFlux:{
    x:'电流 / A',min:-3,max:3,step:.1,start:2,stops:[-3,-1,0,1,3],
    model:'长直导线垂直于屏幕，电流向外为正。P 位于右侧 1 cm 处，取竖直向上为磁场正方向。',
    y:'P 处磁场分量 / μT',fn:i=>20*i,
    draw:(i,d,s)=><>
      {i!==0&&[72,125,179].map(r=><g key={r}>
        {ring(245,221,r,rule)}
        {repeat(4,k=>{
          const a=(k+.5)*PI/2,x=245+r*cos(a),y=221-r*sin(a),dx=Math.sign(i)*21*sin(a),dy=Math.sign(i)*21*cos(a)
          return arrow(x+dx,y+dy,x-dx,y-dy,blue,4,15)
        })}
      </g>)}
      {i===0?ring(245,221,21,muted):cross(245,221,i>0,ink,21)}
      {guide(269,221,370,221)}{dot(370,221,8,teal)}
      {sym(397,231,'P',teal)}
      {s>1&&arrow(370,221,370,221-i*48,teal,6)}
      {label(559,127,i===0?'无电流':i>0?'电流向外':'电流向里',ink)}
      {s>1&&<>{label(559,268,'P 处磁场',muted,25)}{label(559,318,num(d.fn(i))+' μT',teal,31)}</>}
      {label(351,476,'右侧场点    距导线 1 cm',ink,27)}
    </>,
  },
  electronRadius:{
    x:'速率 / (10⁶ m/s)',min:1,max:10,step:.1,start:1,stops:[1,2,5,10],
    model:'电子垂直进入 0.10 T 的磁场。磁场朝向屏幕外，非相对论近似。虚线标记低速轨道。',
    y:'半径 / mm',fn:v=>9.10938/1.60218*.01*v,
    draw:(v,d,s)=>{
      const r=18.6*v
      return <>
        {repeat(20,i=>cross(59+(i%5)*89,61+Math.floor(i/5)*105,true,rule,11))}
        <circle cx="236" cy="222" r="18.6" fill="none" stroke={muted} strokeWidth="3" strokeDasharray="5 4"/>
        {ring(236,222,r,blue,'none',4)}{dot(236,222,5,ink)}
        {line(236,222,236,222-r,teal,4)}{charge(236,222-r,-1,14)}
        {arrow(222,222-r,205-13*v,222-r,blue,5)}
        {label(551,96,'B 向外',muted,26)}
        {s>=2&&<>{label(551,183,'轨道半径',muted,24)}{label(551,226,num(d.fn(v),3)+' mm',blue,29)}</>}
        {s>=3&&<>{label(551,308,'回旋周期',muted,24)}{label(551,351,'0.357 ns',teal,29)}</>}
        {label(355,475,'匀强磁场    B = 0.10 T',ink,27)}
      </>
    },
  },
  wirePair:{
    x:'电流比 I₂ / I₁',min:-1,max:1,step:.05,start:1,stops:[-1,-.5,0,.5,1],
    y:'向内的合场 / B₁',fn:u=>1-u,
    model:'左侧电流固定向上，右侧电流向上为正。取两线中点，磁场以单根左导线在该处产生的磁场大小为单位。',
    draw:(u,d,s)=><>
      {line(88,64,88,369,muted,7)}{line(623,64,623,369,muted,7)}
      {arrow(88,329,88,101,blue,8)}{arrow(623,215+114*u,623,215-114*u,teal,8)}
      {label(132,54,'左线',blue)}{label(583,54,'右线',teal)}
      {guide(88,215,623,215)}{dot(355,215,7,ink)}
      {cross(243,133,false,blue,21)}{label(243,94,'左线贡献',blue,24)}
      {u!==0?cross(468,133,u>0,teal,21):label(468,143,'0',teal,27)}
      {label(468,94,'右线贡献',teal,24)}
      {s>=2&&<>{d.fn(u)>0?cross(355,299,false,ink,25):ring(355,299,25,rule)}
        {label(355,383,'中点合场  '+(u===1?'为零':'向里'),ink,28)}
        {label(355,469,'B / B₁ = '+num(d.fn(u)),ink,32)}</>}
    </>,
  },

  orbitPitch:{
    model:'匀强磁场沿轴向右，只有磁力。非相对论，速率和荷质比固定。画出两个回旋周期。',
    x:'入射角 / °',min:0,max:90,step:1,start:60,stops:[0,30,60,90],
    fn:v=>sin(v*deg),compare:v=>cos(v*deg),y:'相对于各自最大值',legend:['回旋半径','一周轴向位移'],
    draw:(v,d)=>{
      const r=143*d.fn(v),pitch=273*d.compare!(v),left=352-pitch
      return <>
        {arrow(34,219,686,219,muted,3.5)}
        {sym(665,185,'B',muted)}
        {curve(a=>[left+pitch*a/(2*PI)+.31*r*sin(a),219-r*cos(a)],0,4*PI,blue,5.4,360)}
        {dot(left,219-r,10,red)}
        {dot(left+pitch,219-r,8,teal)}
        {pitch>44&&measure(left,left+pitch,399,'螺距',teal,true)}
        {label(352,485,v===0?'沿场直线运动':v===90?'圆周运动':'螺旋运动',blue,26)}
      </>
    },
  },
  wireLength:{
    x:'半长 ℓ / a',min:.1,max:5,step:.05,start:1,stops:[.1,.5,1,2,5],
    model:'对称截取直线段，场点到导线的垂距 a 固定。只计算所选线段贡献。',
    y:'B / B∞',fn:t=>t/sqrt(1+t*t),drag:([x])=>abs(x-345)/64,
    draw:(v,d)=>{
      const w=v*64
      return <>
        {line(22,190,682,190,rule,4)}
        {line(345-w,190,345+w,190,blue,9)}
        {arrow(270,118,408,118,blue,5)}{sym(228,126,'I',blue)}
        {guide(345-w,190,345,254)}{guide(345+w,190,345,254)}
        {line(345,190,345,254,teal,4)}{sym(301,224,'a',teal,25)}
        {cross(345,254,false,red,14+19*d.fn(v))}
        {sym(345,340,'P')}
        {label(353,453,'占无限长结果的 '+num(d.fn(v)*100)+'%',blue,30)}
      </>
    },
  },

  'kin7-1':{
    stops:[0,30,60,90,150,180],drag:([x,y])=>atan2(Math.max(0,265-y),x-319)/deg,
    draw:(v,d,s)=>{
      const a=v*deg,f=d.fn(v)
      return <>
        {repeat(4,i=>arrow(43,77+94*i,658,77+94*i,rule,3))}
        {sym(681,87,'B',blue)}
        {arrow(319,265,319+174*cos(a),265-174*sin(a),blue,7)}
        {arc(319,265,72,0,a,teal)}
        {sym(319+205*cos(a),273-205*sin(a),'v',blue)}
        {charge(319,265,-1,20)}
        {s>1&&<>{f>.001&&cross(105,453,true,red,20)}
          {label(268,463,f>.001?'电子受力朝外':'磁力为零',red)}
          {label(550,463,num(f)+' fN',ink,31)}</>}
      </>
    },
  },
  'kin7-2':{
    stops:[-1.5,-.5,0,.5,1.5],drag:([x])=>(x-310)/sqrt(88**2-23**2),
    draw:(v,d,s)=><>
      {repeat(2,i=>{
        const y=118+245*i,x=310+sqrt(88**2-23**2)*v,c=i?teal:blue,f=i?d.compare!(v):d.fn(v)
        return <>
          {guide(39,y,677,y)}
          {repeat(i+1,j=><ellipse cx={310+i*(j-.5)*sqrt(88**2-23**2)} cy={y} rx="23" ry="88" fill="none" stroke={muted} strokeWidth="4"/>)}
          {arrow(x,y,x+133*f,y,c,7)}{dot(x,y,10,c)}
          {label(115,y-66,i?'双环':'单环',c)}
          {s>1&&label(590,y+72,num(f),c,30)}
        </>
      })}
      {label(342,246,'各自中心场归一化',ink,24)}
    </>,
  },
  'kin7-3':{
    stops:[0,30,60,90,120,180],drag:([x,y])=>atan2(Math.max(0,216-y),x-362)/deg,
    draw:(v,d,s)=>{
      const a=v*deg
      return <>
        {repeat(5,i=>arrow(50,51+i*84,644,51+i*84,rule,3.5))}
        {sym(675,64,'B',muted)}
        <g transform={'translate(362 216) rotate('+-v+')'}>
          {rect(-24,-152,48,304,'#e8f1faaa',muted,2,3)}
          {line(24,-152,24,152,blue,8)}{line(-24,-152,-24,152,teal,8)}
          {arrow(24,0,179,0,blue,6)}{arrow(-24,0,-179,0,teal,6)}
        </g>
        {arc(362,216,73,0,a,red)}
        {s>1&&<>{label(178,474,'顶面 '+num(d.fn(v))+' mWb',blue)}
          {label(534,474,'底面 '+num(d.compare!(v))+' mWb',teal)}</>}
      </>
    },
  },
  'kin7-4':{
    model:'稳恒均匀电流，非磁性圆柱，半径 R，B(R) 为表面磁感应强度。',legend:['B/B(R)','包围电流占比'],
    stops:[0,.5,1,2,3],drag:([x,y])=>Math.hypot(x-268,y-245)/72,
    draw:(r,d,s)=>{
      const x=268+r*72
      return <>
        {ring(268,245,72,blue,ice)}
        {repeat(9,i=>dot(268+48*cos(i*2*PI/9),245+48*sin(i*2*PI/9),4,muted,muted))}
        {cross(268,245,true,blue)}
        {ring(268,245,r*72,teal,'none',4)}
        {line(268,245,x,245,ink,3)}
        {s>1&&arrow(x,245,x,245-177*d.fn(r),red,7)}{dot(x,245,9,teal)}
        {label(598,82,'电流向外',blue)}
        {s>1&&<>{label(596,184,'包围比例',teal)}
          {label(596,228,num(d.compare!(r)*100)+'%',teal,32)}
          {label(596,326,'B / B(R)',red)}{label(596,371,num(d.fn(r)),red,32)}</>}
      </>
    },
  },
  'kin7-5':{
    stops:[1,10,20,30,40],drag:([x])=>(x-144)/12.5,
    draw:(v,d,s)=><>
      {rect(70,28,614,352,ice)}
      {repeat(5,i=>repeat(3,j=>cross(121+126*i,71+119*j,true,rule,10)))}
      {label(352,72,'磁场垂直纸面向外',muted,25)}
      {line(58,380,133,380,muted,6)}{line(156,380,695,380,muted,6)}
      {arrow(144,465,144,376,ink,6)}
      {repeat(s>1?2:1,i=>{
        const r=6.25*v/(i+1),c=i?teal:blue
        return <>
          {arc(144+r,380,r,PI,0,c,5)}
          {dot(144+2*r,380,8,c)}
        </>
      })}
      {s>1&&<>{label(312,449,'+e　'+num(d.fn(v))+' cm',blue,26)}
        {label(561,449,'+2e　'+num(d.compare!(v))+' cm',teal,26)}</>}
    </>,
  },
  'kin7-6':{
    stops:[0,90,180,270,360],
    draw:(v,d,s)=>{
      const a=v*deg/2,x=298+157*cos(a),dy=157*sin(a)
      return <>
        {repeat(5,i=>repeat(3,j=>cross(76+138*i,59+155*j,true,rule,10)))}
        {ring(298,221,157,rule,'none',2)}
        {arc(298,221,157,-a,a,blue,7)}
        {v>8&&arrow(298+157*cos(a*.78-.14),221-157*sin(a*.78-.14),298+157*cos(a*.78),221-157*sin(a*.78),blue,5,21)}
        {s>1&&arrow(x,221+dy,x,221-dy,teal,5)}
        {dot(x,221+dy,8,ink)}{dot(x,221-dy,8,ink)}
        {s>1&&arrow(293,221,293+179*sin(a),221,red,7)}
        {label(591,130,'磁场朝外',ink)}
        {label(591,239,'有向弦',teal)}
        {label(591,333,'电流沿弧',blue)}
        {s>1&&label(359,466,'合力 '+num(d.fn(v))+' N',red,30)}
      </>
    },
  },
  'kin7-7':{
    stops:[0,90,180,240,270,360],
    draw:(v,d,s)=>{
      const a=v*deg
      return <>
        {repeat(2,i=>{
          const x=180+356*i,y=229,c=i?teal:blue,sg=i&&v>180?-1:1
          return <>
            {label(x,52,i?'每半周换向':'不换向',c,30)}
            {repeat(3,j=>arrow(x-145,y-91+j*91,x+145,y-91+j*91,rule,3))}
            {ring(x,y,116,rule)}
            {line(x-112*sin(a),y-112*cos(a),x+112*sin(a),y+112*cos(a),muted,6)}
            {arrow(x,y,x-sg*118*cos(a),y+sg*118*sin(a),c,7)}
            {dot(x,y,7,ink)}
            {s>1&&label(x,428,num(i?d.compare!(v):d.fn(v))+' N·m',c,28)}
          </>
        })}
        {label(360,489,'磁场向右 · 彩色箭头表示磁矩',ink,24)}
      </>
    },
  },
  'kin7-8':{
    stops:[7,8,10,12,13],drag:([x,y])=>Math.hypot(x-254,y-241)/16,
    draw:(v,d,s)=>{
      const x=254+16*v
      return <>
        {ring(254,241,208,muted,ice)}{ring(254,241,112,muted,'white')}
        {repeat(36,i=>line(254+112*cos(i*PI/18),241+112*sin(i*PI/18),254+208*cos(i*PI/18),241+208*sin(i*PI/18),rule,2))}
        {ring(254,241,160,teal,'none',2)}
        {ring(254,241,16*v,blue,'none',4)}
        {line(254,241,x,241,ink)}{dot(254,241,6,ink)}
        {arrow(x,241,x,241-.75*d.fn(v),blue,6)}{dot(x,241,8,red)}
        {label(254,279,num(v)+' cm',blue,25)}
        {s>1&&<>{label(586,138,'探头处',blue)}{label(586,188,num(d.fn(v))+' A/m',blue,27)}
          {label(586,297,'平均半径处',teal)}{label(586,347,num(d.compare!(v))+' A/m',teal,27)}</>}
      </>
    },
  },
  'kin7-9':{
    stops:[-4,-1,0,1,4],drag:([x])=>(x-349)/71,
    draw:(h,d,s)=>{
      const x=349+71*h
      return <>
        {arrow(39,224,681,224,muted,2.5)}{arrow(349,406,349,23,muted,2.5)}
        {label(35,49,'M / Mₛ',ink,25,'start')}{label(687,261,'H / H₀',ink,25,'end')}
        {repeat(2,i=>{
          const f=i?d.compare!:d.fn,c=i?teal:blue,p=i?.3:-.3,q=i?.6:-.6
          return <>
            {curve(v=>[349+71*v,224-154*f(v)],-4,4,c,5)}
            {arrow(349+71*p,224-154*f(p),349+71*q,224-154*f(q),c,6)}
            {dot(x,224-154*f(h),10,c)}
          </>
        })}
        {guide(x,50,x,396,ink)}
        {s>1&&<>{label(178,476,'减场支  '+num(d.fn(h)),blue)}
          {label(542,476,'增场支  '+num(d.compare!(h)),teal)}</>}
      </>
    },
  },
}
