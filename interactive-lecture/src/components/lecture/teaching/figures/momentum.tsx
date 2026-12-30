import { type Model, blue, teal, ink, muted, rule, red, ice, mint, gold, PI, deg, sin, cos, atan2, sqrt, num, rect, dot, ring, guide, arrow, label, line, block, path, spring, poly, repeat, measure, arc, sym, curve } from './kit'


export const momentum: Record<string,Partial<Model>> = {
  spinningPlate:{
    x:'时间 / s',min:0,max:2,start:.6,step:.01,stops:[0,.5,1,1.5,2],pauseAt:[1],
    model:'抛出的均匀矩形薄板只受重力。跟踪质心与板边一点。质心自由飞行，板面内匀速转动。',
    draw:(t,_,s)=>{
      const x=(u:number)=>100+257*u,y=(u:number)=>355-210*u*(2-u)
      const a=(u:number)=>PI*1.5*u-.3
      const dx=(u:number)=>x(u)+66*cos(a(u)),dy=(u:number)=>y(u)+66*sin(a(u))
      return <>
        {curve(u=>[x(u),y(u)],0,2,rule,2.8)}
        {curve(u=>[x(u),y(u)],0,t,red,4)}
        {s>2&&curve(u=>[dx(u),dy(u)],0,t,blue,3.5)}
        <g transform={'translate('+x(t)+' '+y(t)+') rotate('+a(t)/deg+')'}>
          <g opacity=".85">{rect(-66,-30,132,60,ice,ink,4,3)}</g>
          {guide(-66,-30,66,30)}{guide(66,-30,-66,30)}
        </g>
        {dot(x(t),y(t),10,red)}{dot(dx(t),dy(t),10,blue)}
        {label(226,46,'质心',red,28)}{label(470,46,'板边标记',blue,28)}
        {label(360,472,'匀强重力场　忽略空气阻力',muted,25)}
      </>
    },
  },
  centroidShapes:{
    x:'右侧加长量 / 板宽',min:0,max:1.9,step:.05,start:1.6,stops:[0,1,1.6,1.9],controlsFrom:3,
    model:'均匀圆环与均匀薄板，红点标出质心。L 形板由高为板宽三倍的矩形及右下方的矩形拼成。',
    draw:(L,_,s)=>{
      const x=378,w=96,R=x+w*(1+L)
      const A=x+w/2,B=x+w*(1+L/2),cx=(3*A+L*B)/(3+L),cy=(3*218+L*314)/(3+L)
      return <>
        {ring(161,218,104,blue,ice,26)}{ring(161,218,91,blue,'white',1)}
        {guide(35,218,288,218)}{guide(161,90,161,346)}{dot(161,218,9,red)}
        {s>=3&&<>
          {rect(x,74,w,288,mint,teal,0,3)}
          {L>0&&<>{rect(x+w,266,w*L,96,ice,blue,0,3)}{guide(A,218,B,314)}
            {dot(A,218,7,muted)}{dot(B,314,7,muted)}</>}
          {dot(cx,cy,10,red)}
          {label((x+R)/2,424,'分块后的薄板',ink,25)}
        </>}
        {label(161,424,'均匀圆环',ink,25)}
        {label(360,486,'红点表示整体质心',red,26)}
      </>
    },
  },
  burstLand:{
    model:'最高点正下方取为原点。两块等质量时质心在它们的中点。按发射点到质心落点的距离定义 R。',
    x:'时间 / 上升时间',min:1,max:2,start:2,step:.01,forwardOnly:true,stops:[1,1.5,2],
    draw:(t,_,s)=>{
      const x=(u:number)=>70+190*u, y=(u:number)=>327-246*u*(2-u), b=(u:number)=>x(2*u-1)
      return <>
        {line(27,327,687,327,ink)}
        {curve(u=>[x(u),y(u)],0,2,rule,3)}
        {curve(u=>[x(u),y(u)],0,t,red,4)}
        {line(x(1),81,x(1),y(t),teal,4)}
        {curve(u=>[b(u),y(u)],1,t,blue,4)}
        {guide(x(1),y(t),b(t),y(t))}
        {dot(x(1),y(t),10,teal)}{dot(b(t),y(t),10,blue)}{dot(x(t),y(t),8,red)}
        {label(360,39,'从第一块落点量起',ink,26)}
        {label(73,366,'发射点',ink,24)}{label(x(1),366,'原点',teal,25)}
        {label(x(2),366,'质心',red,25)}{label(b(2),366,'第二块',blue,25)}
        {s>=2&&measure(x(1),b(2),382,'间距  R',blue,true)}
        {s>=3&&measure(70,b(2),477,'距发射点  3R/2',ink)}
      </>
    },
  },
  impulseVector:{
    model:'质量 0.2 kg 的抛体，初速分量均为 10 m/s，只受重力，g 取 10 m/s²。',
    x:'时间 / s',min:0,max:2,step:.02,start:.6,stops:[0,.5,1,1.5,2],pauseAt:[1],
    y:'竖直分量 / (N·s)',fn:t=>-2*t,compare:t=>2-2*t,legend:['冲量','末动量'],
    draw:(t,d,s)=>{
      const x=150,y=240,X=303,Y=240-153*(1-t)
      return <>
        {label(361,36,'抛体只受重力　水平方向动量不变',ink,25)}
        {guide(x,y,428,y)}
        {guide(X,87,X,393)}
        {arrow(x,y,X,87,muted,4)}
        {arrow(x,y,X,Y,blue,5)}
        {label(109,251,'O',ink,30)}{dot(x,y,6,ink)}
        {label(X-90,81,'初动量',muted,25)}
        {s>1&&arrow(X,87,X,Y,red,6)}
        {dot(X,Y,6,blue)}
        {label(446,110,'初态',muted,25,'start')}
        {label(446,157,'pᵧ = 2 N·s',muted,25,'start')}
        {label(446,232,'此刻',blue,25,'start')}
        {label(446,277,'pᵧ = '+num(d.compare!(t))+' N·s',blue,25,'start')}
        {s>1&&label(360,463,'重力冲量　Iᵧ = '+num(d.fn(t))+' N·s',red,29)}
      </>
    },
  },
  forceSplit:{
    model:'质量 1 kg 的质点在半径 2 m 的圆轨上，瞬时速率 3 m/s。保持此刻状态，改变合力的切向分量。',
    x:'切向合力 / N',min:-4,max:4,step:.1,start:2,stops:[-4,0,4],
    y:'瞬时功率 / W',fn:f=>3*f,
    draw:(f,d)=>{
      const x=354,y=132,u=x+59*f,v=y+59*4.5
      return <>
        {arc(x,502,370,.79,PI-.79,rule,4)}
        {arrow(354,89,470,89,blue,5)}
        {label(533,98,'3 m/s',blue,26)}
        {guide(x,60,x,413)}
        {guide(u,y,u,v)}{guide(x,v,u,v)}
        {arrow(x,y,x,v,muted,4)}{arrow(x,y,u,y,teal,5)}
        {arrow(x,y,u,v,red,5)}{dot(x,y,10,ink)}
        {label(360,42,'法向力 4.5 N　不做功',muted,25)}
        {label(356,468,'合力的瞬时功率  '+num(d.fn(f))+' W',teal,28)}
        {label(u,v+34,'合力',red,25)}
      </>
    },
  },
  tubeVolume:{
    x:'时间间隔 / s',min:0,max:1,step:.01,start:.6,stops:[0,.25,.5,1],pauseAt:[.5],
    model:'不可压缩定常流动。下方截面积 8 cm²，流速 1.5 m/s，上方截面积 4 cm²，流速 3 m/s。',
    y:'通过体积 / L',fn:t=>1.2*t,
    draw:(t,d)=> <>
      {path('M39 260 H213 C292 260 340 126 420 126 H683 V194 H420 C358 194 310 356 213 356 H39Z',muted,4,ice)}
      {rect(86,262,t*95,92,blue)}{rect(451,128,t*190,64,teal)}
      {guide(86,235,86,382,blue)}{guide(451,96,451,224,teal)}
      {arrow(86,228,86+95*t,228,blue,4,13)}{arrow(451,94,451+190*t,94,teal,4,13)}
      {label(182,180,'流入　8 cm²',blue,25)}
      {label(192,410,'1.5 m/s',blue,28)}
      {label(543,52,'流出　4 cm²',teal,25)}
      {label(546,245,'3 m/s',teal,28)}
      {label(360,474,'流入体积 = 流出体积 = '+num(d.fn(t))+' L',ink,27)}
    </>,
  },
  earthDeparture:{
    x:'与公转方向夹角 / °',min:0,max:180,step:1,start:75,stops:[0,45,90,135,180],
    model:'分段近似下，地球公转速率 29.8 km/s，相对地球的剩余速率取临界顺行值。比较日心速率。',
    y:'日心速率 / (km/s)',fn:a=>29.8*sqrt(1+(Math.SQRT2-1)**2+2*(Math.SQRT2-1)*cos(a*deg)),
    drag:([x,y])=>atan2(Math.max(0,254-y),x-420)/deg,
    draw:(a,d)=>{
      const r=320*(Math.SQRT2-1),x=420+r*cos(a*deg),y=254-r*sin(a*deg)
      return <>
        {label(360,43,'地球 29.8 km/s　剩余速率 12.34 km/s',ink,25)}
        {arc(420,254,r,0,PI,rule,2.7)}{guide(420,254,597,254)}
        {arrow(100,254,420,254,blue,5)}{arrow(420,254,x,y,teal,6)}
        {dot(100,254,7,blue)}{dot(x,y,8,teal)}
        {label(163,214,'地球公转',blue,25)}{label(x,y-33,'相对地球',teal,24)}
        {arrow(100,347,x,y+93,red,5)}
        {label(360,461,'日心速率  '+num(d.fn(a),4)+' km/s',red,29)}
      </>
    },
  },
  'kin3-6':{
    stops:[0,2,5,8,9],
    draw:(f,d,s)=>{
      const k=d.fn(f),heat=d.compare!(f)
      return <>
        {poly([[54,118],[54,337],[433.32,337]],ice,rule)}
        {line(54,118,433.32,337,muted,4)}
        <g transform="translate(224 216.15) rotate(30)">
          {block(0,-27,84,54,'20 N')}{arrow(-42,-27,-42-12*f,-27,red,5)}
        </g>
        {label(206,293,'1.5 m',muted,24)}{label(356,211,'3 m',ink)}
        {line(54,337,453,337,muted)}
        {rect(518,67,103,k*9,blue)}{rect(518,67+k*9,103,heat*9,gold)}
        {line(497,337,643,337,ink)}
        {label(568,47,'30 J',ink,28)}
        {s>1&&<>{label(194,438,'末动能  '+num(k)+' J',blue,27)}
          {label(522,438,'内能增加  '+num(heat)+' J',gold,27)}</>}
      </>
    },
  },
  fallEnergy:{
    model:'由静止下落，忽略阻力。地面为势能零点。',
    x:'已下落距离 s / H',max:1,min:0,step:.01,start:.5,stops:[0,.25,.5,.75,1],
    y:'相对初始机械能的比值',fn:x=>x,compare:x=>1-x,legend:['动能','势能'],
    drag:([,y])=>(y-68)/306,
    draw:x=><>
      {guide(169,68,169,392)}{dot(169,68+306*x,17,blue)}{line(70,392,649,392,muted,3.5)}
      {rect(355,392-306*x,101,306*x,blue)}{rect(493,86+306*x,101,306*(1-x),teal)}
      {guide(327,86,622,86)}{label(406,428,'动能',blue,25)}{label(544,428,'势能',teal,25)}
      {label(352,484,'速率 / 末速率 = '+num(sqrt(x)),ink,29)}
    </>,
  },
  orbitSpeed:{
    model:'只计地球引力，近地圆轨道速率取 7.9 km/s。',
    x:'轨道半径 r / R',min:1,max:4,step:.05,start:1,stops:[1,1.5,2,3,4],
    y:'速率 / (km/s)',legend:['圆轨道','逃逸'],fn:x=>7.9/sqrt(x),compare:x=>7.9*sqrt(2/x),
    drag:([x,y])=>Math.hypot(x-295,y-239)/54,
    draw:(r,d)=>{
      const u=295+54*r
      return <>
        {ring(295,239,54,blue,ice)}
        {ring(295,239,54*r,muted,'none',2.2)}
        {line(295,239,u,239,ink)}{dot(295,239,5,ink)}
        {arrow(u,239,u,239-15*d.fn(r),blue)}{arrow(u+28,239,u+28,239-15*d.compare!(r),teal)}
        {dot(u,239,9,red)}
        {label(214,485,'圆轨道  '+num(d.fn(r),3)+' km/s',blue,24)}
        {label(534,485,'逃逸  '+num(d.compare!(r),3)+' km/s',teal,24)}
      </>
    },
  },
  'kin3-7':{
    stops:[0,.25,.5,.75,1],
    draw:(e,d,s)=>{
      const a=2-3*e,b=2+e
      return <>
        {label(48,62,'碰前',ink,26,'start')}{line(60,202,654,202,muted)}
        {block(164,163,94,76,'1 kg')}{block(494,154,129,94,'3 kg',teal,mint)}
        {arrow(164,104,364,104,blue)}{arrow(494,84,534,84,teal)}
        {label(258,79,'5 m/s',blue,25)}{label(518,49,'1 m/s',teal,25)}
        {label(48,281,'碰后',ink,26,'start')}{line(60,421,654,421,muted)}
        {block(291-80*e,382,94,76,'1 kg')}{block(402.5+80*e,373,129,94,'3 kg',teal,mint)}
        {s>1&&<>{arrow(291-80*e,317,291-80*e+a*40,317,blue)}
          {arrow(402.5+80*e,302,402.5+80*e+b*40,302,teal)}
          {label(246,280,num(a)+' m/s',blue,25)}{label(499,262,num(b)+' m/s',teal,25)}
          {label(360,475,'碰后总动能  '+num(d.fn(e))+' J',ink,28)}</>}
      </>
    },
  },
  collisionClock:{
    model:'一维完全弹性追碰，A 质量 1 kg，B 质量 3 kg。取接触时刻为零，忽略碰撞持续时间。',
    x:'相对碰撞时刻 / s',min:-1,max:1,step:.01,start:-.8,forwardOnly:true,pauseAt:[-.02,.02],stops:[-1,0,1],
    draw:t=>{
      const a=t<0?5:-1,b=t<0?1:3, x=328+49*t*a, y=426+49*t*b
      return <>
        {line(29,306,691,306,rule,5)}
        {guide(368,126,368,336)}
        {block(x,267,80,76,'A',blue,ice)}{block(y,254,116,102,'B',teal,mint)}
        {label(x,350,'1 kg',blue,25)}{label(y,350,'3 kg',teal,25)}
        {arrow(x,155,x+36*a,155,blue)}{arrow(y,103,y+36*b,103,teal)}
        {label(355,46,t===0?'碰撞刚结束':t<0?'接近':'分离',ink,26)}
        {label(190,426,'A　'+num(a)+' m/s',blue,28)}
        {label(530,426,'B　'+num(b)+' m/s',teal,28)}
        {label(360,482,'总动量 8 kg·m/s　总动能 14 J',muted,25)}
      </>
    },
  },
  elastic:{
    model:'一维完全弹性碰撞，靶球初始静止，来球初速度为正。',x:'质量比 m₂ / m₁',
    min:.1,max:10,step:.1,start:1,stops:[.1,.5,1,2,5,10],y:'末速度与入射速度之比',
    fn:r=>(1-r)/(1+r),compare:r=>2/(1+r),legend:['来球','靶球'],
    draw:(r,d)=><>
      {label(356,59,'碰撞前',muted)}
      {dot(157,153,32,blue)}{arrow(200,153,324,153,blue)}
      {dot(482,153,32*Math.cbrt(r),teal)}
      {guide(45,244,680,244)}
      {label(356,292,'碰撞后',muted)}
      {dot(235,368,32,blue)}{dot(449,368,32*Math.cbrt(r),teal)}
      {arrow(235,368,235+124*d.fn(r),368,red)}
      {arrow(449,368,449+124*d.compare!(r),368,red)}
      {label(197,476,'v₁ / v₀ = '+num(d.fn(r),3),blue,25)}
      {label(510,476,'v₂ / v₀ = '+num(d.compare!(r),3),teal,25)}
    </>,
  },
  'kin3-9':{
    stops:[-3,-1.5,0,1.5,3],drag:([x])=>(x-360)/40,
    draw:(v,d,s)=>{
      const boat=360-20*v,human=360+40*v
      return <>
        {rect(35,323,650,56,'#ecf5fc')}
        {path('M35 323 H686',rule,3)}{guide(360,76,360,399)}
        {poly([[boat-236,285],[boat+236,285],[boat+195,351],[boat-195,351]],mint,teal,3)}
        {label(boat,327,'120 kg',teal,23,'middle',false)}
        {line(human,190,human,237,blue,12)}{dot(human,155,21,blue)}
        {path('M'+(human-35)+' 221 l35 -21 l35 21 M'+(human-24)+' 280 l24 -45 l24 45',blue,11)}
        {label(human,111,'60 kg',blue,25)}
        {line(360,369,360,390,red,4)}
        {label(360,410,'质心水平坐标不变',red,24)}
        {s>1&&<>{label(158,473,'人  '+num(d.fn(v))+' m',blue,28)}{label(554,473,'船  '+num(d.compare!(v))+' m',teal,28)}</>}
      </>
    },
  },
  shellLatitude:{
    model:'均匀薄半球壳。角度从对称轴量起，蓝色环带上各点等高。',
    x:'极角 θ / °',min:0,max:90,step:1,start:35,stops:[0,30,60,90],
    y:'以 R 为单位',fn:t=>cos(t*deg),compare:t=>sin(t*deg),legend:['高度','环半径'],
    drag:([,y])=>Math.acos(Math.max(0,Math.min(1,(318-y)/(225*cos(.23)))))/deg,
    draw:(t,d,s)=>{
      const x=297,y=318,r=225, tilt=.23,b=cos(tilt),a=sin(tilt)
      const ringAt=(u:number,c:string,w:number)=> <ellipse cx={x} cy={y-r*cos(u)*b}
        rx={r*sin(u)} ry={a*r*sin(u)} fill="none" stroke={c} strokeWidth={w}/>
      const Y=y-r*d.fn(t)*b,W=r*d.compare!(t)
      return <>
        {arrow(x,394,x,26,muted,3)}{sym(x+23,34,'y')}
        {arc(x,y,r,0,PI,muted,3)}
        {repeat(6,i=>ringAt((i+1)*PI/12,rule,i===5?3:1.6))}
        {line(x,y,x+W,Y,ink,3)}
        {ringAt(t*deg,blue,6)}
        {line(x,Y,x+W,Y,teal,4)}{dot(x+W,Y,6,teal)}
        {dot(x,y,6,ink)}{sym(x-21,y+33,'O')}
        {guide(x+W,Y,570,Y,muted)}{guide(x,y,570,y,muted)}
        {line(569,Y,569,y,blue,4)}{sym(595,(Y+y)/2+9,'y',blue)}
        {s>=3&&<>{dot(x,y-b*r/2,10,red)}{sym(x-29,y-b*r/2+7,'C',red)}</>}
        {label(193,457,'环半径  '+num(W/r,3)+' R',teal,26)}
        {label(524,457,'高度  '+num(d.fn(t),3)+' R',blue,26)}
      </>
    },
  },
  burstFlight:{
    model:'最高点分为等质量两块。一块竖直下落，另一块水平速度加倍，红点为质心。以飞到最高点所用时间为单位。',
    x:'时间 / 上升时间',min:0,max:2,start:.8,step:.01,forwardOnly:true,pauseAt:[1],stops:[0,.5,1,1.5,2],
    draw:t=>{
      const x=(u:number)=>70+190*u, y=(u:number)=>388-278*u*(2-u), b=(u:number)=>x(2*u-1)
      return <>
        {line(27,388,687,388,ink)}
        {curve(u=>[x(u),y(u)],0,2,rule,3)}
        {curve(u=>[x(u),y(u)],0,t,red,4)}
        {guide(x(1),y(1),x(1),388,muted)}
        {t>1&&<>
          {line(x(1),110,x(1),y(t),teal,4)}
          {curve(u=>[b(u),y(u)],1,t,blue,4)}
          {guide(x(1),y(t),b(t),y(t))}
          {dot(x(1),y(t),10,teal)}{dot(b(t),y(t),10,blue)}
        </>}
        {dot(x(t),y(t),t>1?8:12,red)}
        {label(360,44,'红点为质心，灰线为原轨迹',ink,26)}
        {label(73,423,'发射点',ink,24)}{label(x(1),423,'R/2',teal,25)}
        {label(x(2),423,'R',red,25)}{label(b(2),423,'?',blue,28)}
      </>
    },
  },
  massCentre:{
    model:'左侧 1 kg 在原点，右侧物块位于 4 m。',x:'右侧质量 / kg',min:.1,max:5,step:.1,start:1,stops:[.1,1,2,3,5],
    y:'质心位置 / m',fn:m=>4*m/(1+m),
    draw:(m,d)=>{
      const x=91+132*d.fn(m)
      return <>
        {line(91,238,619,238,muted,5)}{dot(91,238,35,blue)}{dot(619,238,35*Math.cbrt(m),teal)}
        {label(91,141,'1 kg',blue)}{label(619,141,num(m)+' kg',teal)}
        {poly([[x,238],[x-29,294],[x+29,294]],red)}
        {dot(x,238,7,red)}{measure(91,619,345,'4 m',muted,true)}
        {label(360,460,'质心位置  '+num(d.fn(m))+' m',red,30)}
      </>
    },
  },
  'kin3-10':{
    stops:[0,45,90,180,270,360],
    drag:([x,y])=>(atan2(240-y,x<360?x-182:x-538)/deg+360)%360,
    draw:(v,d,s)=><>
      {repeat(2,i=>{
        const x=182+356*i,c=i?teal:blue,u=(i?d.compare!:d.fn)(v)
        return <>
          {repeat(3,k=><ellipse cx={x} cy="240" rx={101*sqrt([.5,1,2][k])} ry={101*sqrt([.5,1,2][k]/(1+i))} fill="none" stroke={rule} strokeWidth="2.5"/>)}
          {line(x-152,240,x+152,240,rule,2)}{line(x,84,x,396,rule,2)}
          <circle cx={x} cy="240" r="101" fill="none" stroke={red} strokeDasharray="7 8" strokeWidth="2.5"/>
          <ellipse cx={x} cy="240" rx={101*sqrt(u)} ry={101*sqrt(u/(1+i))} fill="none" stroke={c} strokeWidth="4"/>
          {line(x,240,x+101*cos(v*deg),240-101*sin(v*deg),ink)}
          {dot(x+101*cos(v*deg),240-101*sin(v*deg),9,red)}
          {label(x,50,i?'椭圆等势线':'圆形等势线',c,25)}
          {s>1&&label(x,464,(i?'U₂':'U₁')+' = '+num(u)+' J',c,28)}
        </>
      })}
    </>,
  },
  timeShift:{
    x:'推迟释放 Δt / T',min:0,max:1,step:.01,start:.25,stops:[0,.25,.5,.75,1],
    model:'同一弹簧振子从相同位置静止释放，两次开始时刻相差 Δt，比较各自的第一个周期。',
    draw:(t,_,s)=>{
      const X=(u:number)=>72+289*u
      return <>
        {line(67,192,669,192,rule)}{arrow(72,316,72,60,muted,2)}
        {label(74,33,'x / A',ink,24)}
        {label(421,35,'横轴　时间 t / T',muted,23)}
        {repeat(5,i=><>{line(X(i/2),186,X(i/2),198,muted,2)}
          {label(X(i/2),349,num(i/2),muted,23)}</>)}
        {repeat(2,i=>{
          const a=i*t,c=i?teal:blue
          return <>
            {curve(u=>[X(u+a),192-109*cos(2*PI*u)],0,1,c,4)}
            {dot(X(a),83,8,c)}{dot(X(a+1),83,6,c)}
            {guide(X(a),83,X(a),306,c)}
          </>
        })}
        {label(198,406,'首次释放',blue,26)}{label(513,406,'推迟后释放',teal,26)}
        {s>=2&&label(355,471,'两次初始位移均为 A，初速均为零',ink,25)}
      </>
    },
  },
  symmetry:{
    x:'旋转角 / °',min:0,max:120,start:30,step:1,stops:[0,30,60,90,120],
    model:'比较绕各自中心转动时的轮廓。灰线表示初始位置。',
    draw:v=><>
      {ring(179,240,130,blue,'none',6)}
      {repeat(2,k=><g transform={'rotate('+(-v*k)+' 530 240)'}>
        {repeat(6,i=><g transform={'rotate('+(60*i)+' 530 240)'}>
          {path('M530 240 V92 M493 127 L530 164 L567 127 M506 181 L530 205 L554 181',k?teal:rule,k?5:8)}
        </g>)}
      </g>)}
      {label(180,458,'圆',blue,27)}{label(530,458,v%60===0?'六瓣图形重合':'六瓣图形错开',teal,27)}
    </>,
  },
  'kin3-1':{
    stops:[10,25,50,100,150],drag:([x])=>(x-107)/3.75,
    draw:(ms,d,s)=>{
      const h=-d.fn(ms),w=3.75*ms
      return <>
        {rect(107,76,w,h,ice,blue,3)}
        {arrow(107,402,107,27,muted,2.7)}{arrow(70,76,689,76,muted,2.7)}
        {label(56,38,'Fₓ / N',ink,24)}{label(595,36,'t / ms',ink,24,'end')}
        {repeat(3,i=>label(89,186+100*i,'−'+(100+100*i),muted,23,'end'))}
        {repeat(3,i=><>{line(107+187.5*(i+1),70,107+187.5*(i+1),82,muted,2)}
          {label(107+187.5*(i+1),56,(i+1)*50,muted,22)}</>)}
        {guide(107,76+h,669,76+h,blue)}{dot(107+w,76+h,8,teal)}
        {s>=2&&label(644,Math.min(410,132+h),'平均合力  '+num(-h)+' N',blue,26,'end')}
        {label(360,477,'等效矩形的有向面积  −3 N·s',teal,28)}
      </>
    },
  },
  impactPulse:{
    x:'接触时间 / ms',min:40,max:150,step:1,start:100,stops:[40,50,100,150],
    model:'同一水平冲量 −3 N·s，比较等时长的矩形和三角形脉冲。两者的有向面积相等。',
    y:'水平力分量 / N',fn:t=>-3000/t,compare:t=>-6000/t,legend:['平均力','三角脉冲极值'],
    drag:([x])=>(x-108)/3.65,
    draw:(t,d,s)=>{
      const w=t*3.65,h=-1.75*d.fn(t)
      return <>
        {rect(108,72,w,h,ice,blue,0,3)}
        {s>2&&<><polygon points={'108,72 '+(108+w/2)+','+(72+2*h)+' '+(108+w)+',72'}
          fill={teal} fillOpacity=".11" stroke={teal} strokeWidth="4"/>
          {dot(108+w/2,72+2*h,7,teal)}</>}
        {arrow(108,358,108,22,muted,2.7)}{arrow(60,72,692,72,muted,2.7)}
        {label(55,44,'Fₓ / N',ink,23)}{label(553,37,'t / ms',ink,23)}
        {repeat(3,i=><>{line(100,72+87.5*(i+1),110,72+87.5*(i+1),muted,2)}
          {label(86,81+87.5*(i+1),'−'+50*(i+1),muted,23,'end')}
          {line(108+182.5*(i+1),65,108+182.5*(i+1),79,muted,2)}
          {label(108+182.5*(i+1),50,(i+1)*50,muted,23)}</>)}
        {dot(108+w,72+h,7,blue)}
        {label(360,399,'矩形脉冲　'+num(d.fn(t))+' N',blue,28)}
        {s>2&&label(360,459,'三角形脉冲极值　'+num(d.compare!(t))+' N',teal,28)}
      </>
    },
  },
  chainFall:{
    x:'下垂长度 / m',min:.1,max:1,step:.01,start:.5,stops:[.1,.5,1],y:'速率 / (m/s)',
    model:'全长 1 m，初始下垂 0.1 m，g 取 9.8 m/s²。忽略孔口摩擦。',
    fn:y=>sqrt(Math.max(0,2*9.8*(y-.001/y**2)/3)),
    drag:([,y])=>(y-94)/318,
    draw:(y,d)=><>
      {line(52,94,319,94,ink,6)}{line(367,94,668,94,ink,6)}
      {repeat(Math.round(40*(1-y)),i=>ring(285-17*(i%11),79-16*Math.floor(i/11),10,muted,'none',3))}
      {line(343,94,343,94+318*y,teal,5)}
      {repeat(Math.floor(y*25),i=>ring(343,101+318*i/25,7,teal,ice,2.5))}
      {guide(367,94+318*y,478,94+318*y)}{guide(480,94,480,94+318*y)}
      {label(520,105+159*y,'y',ink,30)}{label(360,478,'v = '+num(d.fn(y))+' m/s',blue,30)}
    </>,
  },
  'kin3-2':{
    stops:[0,2,4,6],
    draw:(x,d,s)=><>
      {line(48,214,672,214,rule,4)}{block(281,168,89,86,'甲')}
      {block(439,156,110,110,'乙',teal,mint)}
      {label(283,93,'30 kg',blue,26)}{label(437,67,'50 kg',teal,26)}
      {arrow(234,165,234-31*x,165,blue)}{arrow(495,155,495+31*d.compare!(x),155,teal)}
      {label(353,267,'向东为正  →',muted,24)}
      {s>=2&&<>{arrow(330,351,330-39*x,351,blue,6)}{arrow(390,351,390+39*x,351,teal,6)}
        {label(173,420,'p₁ = '+num(-30*x),blue,29)}{label(539,420,'p₂ = '+num(30*x),teal,29)}
        {label(360,480,'动量 / (kg·m/s)',ink,25)}</>}
    </>,
  },
  momentumTriangle:{
    x:'箭头平移 / %',start:0,min:0,max:100,step:1,stops:[0,100],
    model:'电子和反电子中微子的动量互相垂直。保持三支箭头各自的方向与长度，只平移起点。',
    draw:(v,_,s)=>{
      const u=v/100,x=307,y=242+94*u,h=188,w=h*6.4/12
      const C=x+w*u,D=y-h*u
      return <>
        {guide(x,y-h,x+w,y-h)}{guide(x+w,y-h,x+w,y)}
        {arrow(x,y,x,y-h,blue,6)}
        {arrow(x,y-h*u,x+w,y-h*u,teal,6)}
        {s>1&&u<.96&&arrow(x,y,x+w,y-h,muted,3)}
        {arrow(C,D,C-w,D+h,red,6)}
        {dot(x,y,6,ink)}{label(x-30,y-h*.74,'电子',blue,28,'end')}
        {label(x+w+24,y-h*u+10,'反中微子',teal,28,'start')}
        {label(C-w-18,D+h-4,'子核',red,28,'end')}
        {s>=4&&v===0&&<>{arc(x,y,65,-Math.atan2(h,-w),0,ink,3)}{label(x+75,y+97,'118°',ink,28)}</>}
        {v===100&&label(371,461,'三支动量首尾相接，矢量和为零',ink,26)}
      </>
    },
  },
  separation:{
    x:'分离相对速率 / (m/s)',min:0,max:1600,step:10,start:1000,stops:[0,500,1000,1600],
    model:'初速 2500 m/s，前段 100 kg，后段 200 kg。忽略水平外冲量。',
    y:'对地速度 / (m/s)',fn:u=>2500+2*u/3,compare:u=>2500-u/3,legend:['前段','后段'],
    draw:(u,d)=>{
      const left=310-u*.055,right=310+u*.11
      return <>
        {rect(124,106,314,56,ice,muted,4)}{poly([[438,106],[501,134],[438,162]],mint,muted)}
        {line(310,106,310,162,muted)}{arrow(194,78,344,78,muted)}
        {label(309,45,'2500 m/s',ink)}
        {rect(left-186,292,186,56,ice,teal,4)}
        {rect(right,292,128,56,mint,blue,4)}{poly([[right+128,292],[right+191,320],[right+128,348]],mint,blue)}
        {arrow(left-186,263,left-186+.06*d.compare!(u),263,teal)}
        {arrow(right,263,right+.06*d.fn(u),263,blue)}
        {label(left-86,393,'200 kg',teal)}{label(right+71,393,'100 kg',blue)}
        {label(149,464,num(d.compare!(u))+' m/s',teal,28)}{label(547,464,num(d.fn(u))+' m/s',blue,28)}
      </>
    },
  },
  'kin3-4':{
    stops:[0,1,3,5,6],drag:([x])=>(x-99)/92,
    draw:(x,d,s)=>{
      const u=99+92*x,y=232-39*(4-4*x/3)
      return <>
        {poly([[99,232],[99,76],[Math.min(u,375),Math.min(y,232)],[Math.min(u,375),232]],mint)}
        {u>375&&poly([[375,232],[u,y],[u,232]],'#fce2da')}
        {arrow(99,417,99,46,muted,2.5)}{arrow(52,232,696,232,muted,2.5)}
        {label(60,37,'Fₓ / N',ink,25)}{label(688,271,'x / m',ink,23)}
        {label(66,84,'4',muted)}{label(60,398,'−4',muted)}
        {line(99,76,651,388,blue,4.7)}
        {repeat(7,i=>label(99+i*92,i>=4?217:265,i,muted,23))}
        {guide(u,232,u,y)}{dot(u,y,9,blue)}
        {s>=2&&label(360,474,'合力功  '+num(d.fn(x)-2)+' J',teal,28)}
      </>
    },
  },
  workAngle:{
    model:'恒力 10 N，位移大小 2 m，只有沿位移的分量做功。',x:'夹角 / °',min:0,max:180,step:1,start:55,
    stops:[0,60,90,120,180],y:'功 / J',fn:v=>20*cos(v*deg),
    drag:([x,y])=>atan2(Math.max(0,330-y),x-314)/deg,
    draw:(v,d)=>{
      const x=314+254*cos(v*deg),y=330-254*sin(v*deg)
      return <>
        {arrow(314,330,660,330,muted)}{label(604,376,'2 m',muted)}
        {guide(x,y,x,330)}{line(314,330,x,330,teal,7)}{arc(314,330,56,0,v*deg,red)}
        {arrow(314,330,x,y,blue,6)}{dot(314,330,6,ink)}
        {label(352,458,'W = '+num(d.fn(v))+' J',blue,32)}
      </>
    },
  },
  swing:{
    model:'1 m 单摆由 60° 处静止释放，忽略阻力，g = 9.8 m/s²',
    x:'摆角 / °',min:0,max:60,step:1,start:30,stops:[0,30,60],y:'速率 / (m/s)',
    fn:v=>sqrt(Math.max(0,19.6*(cos(v*deg)-.5))),
    drag:([x,y])=>atan2(x-188,Math.max(y-72,1))/deg,
    draw:(v,d)=>{
      const x=188+326*sin(v*deg),y=72+326*cos(v*deg)
      return <>
        {line(115,72,273,72,ink,6)}{guide(188,72,188,398)}
        {guide(188,72,470.3,235)}{arc(188,72,326,-PI/2,-PI/6,rule)}
        {guide(470,235,618,235)}{guide(x,y,618,y)}
        {line(589,235,589,y,teal,4)}{sym(613,251+(y-235)/2,'h',teal)}
        {line(188,72,x,y,ink)}{dot(x,y,17,blue)}{dot(188,72,7,ink)}
        {arrow(x,y,x-39*d.fn(v)*cos(v*deg),y+39*d.fn(v)*sin(v*deg),red)}
        {label(361,479,'v = '+num(d.fn(v),3)+' m/s',red,29)}
      </>
    },
  },
  'kin3-5':{
    stops:[-20,-10,0,10,20],drag:([x])=>(x-369)/11.3,
    draw:(x,d,s)=>{
      const a=369+11.3*x
      return <>
        {line(56,129,56,316,muted,6)}{line(56,309,664,309,muted)}
        {guide(369,85,369,340)}{label(369,383,'原长',muted,25)}
        {spring(56,a-37,265,9,teal,20)}{block(a,265,74,84,'m',blue)}
        {arrow(a,158,a-8*x,158,red,5)}
        {label(360,62,'Fₓ = '+num(-2*x)+' N',red,28)}
        {s>1&&label(360,466,'势能  '+num(d.fn(x))+' J',blue,31)}
      </>
    },
  },
  potentialZero:{
    model:'重力 10 N，A 高 1 m，B 高 3 m。移动零势能面。',x:'零点高度 / m',
    min:-1,max:4,step:.1,start:0,stops:[-1,0,1,3,4],y:'重力势能 / J',legend:['A','B'],fn:z=>10*(1-z),compare:z=>10*(3-z),
    drag:([,y])=>(361-y)/72,
    draw:(z,d)=><>
      {arrow(117,441,117,43,muted,2.6)}
      {repeat(6,i=>label(81,442-72*i,i-1,muted,24))}
      {guide(117,289,542,289)}{guide(117,145,542,145)}
      {line(117,361-72*z,640,361-72*z,red,4)}
      {dot(222,289,13,blue)}{dot(340,145,13,teal)}
      {label(506,272,'A　'+num(d.fn(z))+' J',blue,28)}
      {label(506,127,'B　'+num(d.compare!(z))+' J',teal,28)}
      {label(360,486,'势能差  20 J',ink,29)}
    </>,
  },
}
