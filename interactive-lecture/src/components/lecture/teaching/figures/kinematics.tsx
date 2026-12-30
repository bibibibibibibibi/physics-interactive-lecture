import {
  type Model, type Point, type Picture, blue, teal, red, ink, muted, rule, ice, mint,
  deg, PI, sin, cos, atan2, clamp, num, abs, line, arrow, arc, ring, dot, sym, label,
  guide, poly, repeat, block, curve, rect, cross, measure,
} from './kit'

const angleFrom = (x: number,y: number) => ([u,v]: Point) =>
  atan2(Math.max(0,y-v),u-x)/deg

const projection: Picture = (v,d,s) => {
  const a=v*deg, x=350+274*cos(a), y=330-274*sin(a), foot=d.fn(v)
  return <>
    {arc(350,330,274,0,PI,rule,2)}
    {arrow(28,330,694,330,muted,2.6,16)}{sym(686,365,'x',muted)}
    {arc(350,330,59,0,a,red)}{guide(x,y,x,330)}
    {arrow(350,330,x,y,blue,6,23)}
    {s>1 && <>{arrow(350,330,x,330,teal,6,21)}{dot(x,330,6,teal)}
      {label(360,467,'Fₓ = '+num(foot)+' N',teal,32)}</>}
    {dot(350,330,6,ink)}{label(350,404,v+'°',red,30)}
    {label(350+167*cos(a)+(a<PI/2?-42:42)*sin(a),330-167*sin(a)-30*abs(cos(a))+6,'10 N',blue,29)}
  </>
}

function pair(kind: 'sum'|'diff'|'area'|'dot'): Partial<Model> {
  const product=kind==='area'||kind==='dot'
  return {
    model: product?'A = 4，B = 3，夹角从 A 转向 B':'A = 4，B = 3，固定 A 转动 B',
    x:'夹角 θ / °', min:0, max:180, step:1, start:55, stops:[0,60,90,120,180],
    y:kind==='area'?'叉积的模':kind==='dot'?'点积':kind==='sum'?'和的模':'差的模',
    fn:v=>kind==='area'?12*sin(v*deg):kind==='dot'?12*cos(v*deg):
      Math.sqrt(25+(kind==='sum'?24:-24)*cos(v*deg)),
    drag:angleFrom(kind==='sum'?248:284,346),
    draw:(v,d,s)=>{
      const a=v*deg, ox=kind==='sum'?248:284, oy=346, x=ox+159*cos(a), y=oy-159*sin(a), u=ox+212
      return <>
        {kind==='area' && poly([[ox,oy],[u,oy],[x+212,y],[x,y]],mint,teal,2)}
        {arc(ox,oy,43,0,a,red,3)}
        {arrow(ox,oy,u,oy,blue)}{arrow(ox,oy,x,y,teal)}
        {sym(ox+110,oy+42,'A',blue)}{sym(x,y-25,'B',teal)}
        {kind==='sum'&&s>1&&<>{guide(x,y,x+212,y)}{arrow(u,oy,x+212,y,teal,4)}
          {arrow(ox,oy,x+212,y,red,5)}{label(360,93,'A + B',red,32)}</>}
        {kind==='diff'&&s>1&&<>{arrow(x,y,u,oy,red,5)}{label(360,93,'A − B',red,32)}</>}
        {kind==='dot'&&<>{guide(x,y,x,oy)}{arrow(ox,oy,x,oy,red,6)}
          {label(360,82,'B cos θ = '+num(3*cos(a)),red,30)}</>}
        {kind==='area'&&<>{guide(x,y,x,oy)}{v>0&&v<180&&<>{cross(173,80,true,red,21)}
          {label(400,90,'A × B　垂直纸面向外',red,27)}</>}</>}
        {(s>1||product)&&label(360,466,d.y+'   '+num(d.fn(v)),ink,29)}
      </>
    },
  }
}

const circular: Partial<Model> = {
  x:'时间 t / s', max:8, step:.05, start:1.25, stops:[0,2,4,6,8],
  model:'半径为 1，逆时针匀速转动，周期为 8 s', y:'位置分量',legend:['x','y'],
  fn:t=>cos(t*PI/4), compare:t=>sin(t*PI/4),
  drag:([x,y])=>(atan2(250-y,x-354)/deg+360)%360/45,
  draw:(t,d,s)=>{
    const a=PI*t/4, x=354+165*cos(a), y=250-165*sin(a)
    return <>
      {ring(354,250,165,rule)}{line(89,250,622,250,rule,2)}{line(354,39,354,462,rule,2)}
      {sym(643,261,'x')}{sym(354,35,'y')}{sym(331,288,'O')}
      {arc(354,250,165,0,a,blue,4)}
      {arrow(354,250,x,y,blue)}
      {s>=2&&<>{arrow(x,y,x-116*sin(a),y-116*cos(a),teal,5.5)}
        {label(44,60,'切向',teal,26,'start')}</>}
      {dot(x,y,10,red)}{dot(354,250,6,ink)}
      {label(655,462,'t = '+num(t)+' s',ink,25,'end')}
      {s===1&&<>{guide(x,y,x,250)}{guide(x,y,354,y)}
        {label(82,462,'x = '+num(d.fn(t),3),blue,25,'start')}</>}
    </>
  },
}

export const kinematics: Record<string,Partial<Model>> = {
  trackAcceleration:{
    min:0,max:40,step:.1,start:5,x:'时间 t / s',stops:[0,10,20,30,40],
    y:'加速度分量 / (m/s²)',legend:['水平分量','竖直分量'],tourSeconds:10,forwardOnly:true,
    model:'周长 200 m，速率 5 m/s。速度沿切线，加速度指向圆心。两个物理量各用自己的比例尺。',
    fn:t=>-PI/4*cos(t*PI/20), compare:t=>-PI/4*sin(t*PI/20),
    drag:([x,y])=>(atan2(248-y,x-351)/deg+360)%360/9,
    draw:(t,_,s)=>{
      const a=t*PI/20,u=cos(a),v=sin(a),x=351+166*u,y=248-166*v
      return <>
        {ring(351,248,166,rule,'none',3)}
        {guide(351,248,x,y)}{dot(351,248,6,ink)}
        {line(x-123*v,y-123*u,x+123*v,y+123*u,rule,2.5)}
        {arrow(x,y,x-126*v,y-126*u,teal,6,20)}
        {s>1&&arrow(x,y,x-105*u,y+105*v,red,6,20)}
        {dot(x,y,10,blue)}
        {label(24,42,'速度  v',teal,28,'start')}
        {s>1&&label(696,42,'加速度  a',red,28,'end')}
        {label(360,482,'速率 5 m/s　　周期 40 s',ink,27)}
      </>
    },
    reading:(_,s)=>s<3?'同一跑道，速率不变':'$a_{\\mathrm t}=0,\\qquad a_{\\mathrm n}=v^2/R$',
  },
  trajectory:{
    x:'时间 t / s',min:0,max:4,step:.02,start:3,stops:[0,1,2,3,4],y:'速度分量 / (m/s)',
    model:'x = t + 2，y = t²/4 + 2，坐标以 m 计，时间以 s 计',legend:['水平','竖直'],fn:()=>1,compare:t=>.5*t,
    drag:([x])=>(x-223)/54,
    draw:t=>{
      const x=223+t*54,y=410-54*(2+t*t/4), len=32
      return <>
        {arrow(115,410,605,410,muted,2.6)}{arrow(115,410,115,29,muted,2.6)}
        {label(618,441,'x / m',muted,25)}{label(105,42,'y / m',muted,24,'end')}
        {repeat(8,i=><>{line(115+54*i,410,115+54*i,419,muted,2)}{label(115+i*54,443,i,muted,23)}
          {i>0&&i<7&&<>{line(108,410-54*i,115,410-54*i,muted,2)}{label(84,418-i*54,i,muted,23)}</>}</>)}
        {curve(p=>[223+54*p,302-54*p*p/4],0,4,rule,4)}
        {curve(p=>[223+54*p,302-54*p*p/4],0,t,blue)}
        {guide(x,y,x,410)}{guide(x,y,115,y)}
        {arrow(x,y,x+len,y-len*.5*t,teal)}{dot(x,y,8,blue)}
        {label(363,480,'速度分量  (1, '+num(.5*t)+') m/s',teal,27)}
      </>
    },
  },
  decay:{
    x:'时间 t / s',min:0,max:11,step:.01,start:9.21,stops:[0,2.3,4.61,6.91,9.21,11],
    model:'初速 10 m/s，k = 1 s⁻¹。两条曲线均用各自的参考值归一化。',
    y:'无量纲比值',legend:['v / v₀','ky / v₀'],fn:t=>Math.exp(-t),compare:t=>1-Math.exp(-t),
    draw:(t,d)=>{
      const f=d.fn,h=d.compare!,x=92+51*t
      return <>
        {line(92,72,92,383,muted,2.5)}{line(92,383,661,383,muted,2.5)}
        {guide(92,83,660,83)}{label(65,92,'1',muted,23)}{label(66,392,'0',muted,23)}
        {curve(p=>[92+51*p,383-300*f(p)],0,11,blue)}
        {curve(p=>[92+51*p,383-300*h(p)],0,11,teal)}
        {guide(x,83,x,383)}{dot(x,383-300*f(t),9,blue)}{dot(x,383-300*h(t),9,teal)}
        {repeat(6,i=>label(92+i*102,417,i*2,muted,24))}{label(674,417,'t / s',muted,24)}
        {label(220,46,'v / v₀',blue,29)}{label(504,46,'ky / v₀',teal,29)}
        {label(188,477,'v = '+num(10*f(t),3)+' m/s',blue,26)}
        {label(548,477,'y = '+num(10*h(t),5)+' m',teal,26)}
      </>
    },
  },
  basis:{
    x:'极角 θ / °',min:0,max:360,step:1,start:35,stops:[0,90,180,270,360],
    model:'逆时针为正，转动的切向基矢垂直于当地的半径方向。',
    drag:([x,y])=>(atan2(246-y,x-354)/deg+360)%360,
    draw:(v,_d,s)=>{
      const a=v*deg,x=354+162*cos(a),y=246-162*sin(a)
      return <>
        {ring(354,246,162,rule)}{line(354,246,576,246,rule,2)}{dot(354,246,6,muted)}
        {arc(354,246,48,0,a,red)}{arrow(354,246,x,y,blue)}
        {arrow(x,y,x-123*sin(a),y-123*cos(a),teal)}
        {s>=2&&arrow(x,y,x-94*cos(a),y+94*sin(a),red)}
        {dot(x,y,7,ink)}
        {label(123,487,'径向',blue,25)}{label(353,487,'正切向',teal,25)}
        {s>=2&&label(587,487,'法向',red,25)}
      </>
    },
  },
  slowing:{
    model:'半径 9 m，瞬时速率 6 m/s，正切向沿运动方向',x:'切向加速度 / (m/s²)', y:'合加速度 / (m/s²)',
    min:-6,max:0,step:.1,start:-3,stops:[-6,-4,-2,0],fn:a=>Math.hypot(a,4),
    draw:(a,d,s)=><>
      {ring(310,247,164,rule)}{guide(310,247,474,247)}{dot(310,247,6,muted)}
      {arrow(474,247,474,99,ink)}{sym(499,104,'v',ink)}
      {s>1&&<>{arrow(474,247,362,247,blue)}{arrow(474,247,474,247-a*28,teal)}
        {label(408,222,'aₙ',blue)}{a<0&&label(506,270-a*14,'aₜ',teal)}</>}
      {s>=3&&<>{guide(362,247,362,247-a*28)}{guide(362,247-a*28,474,247-a*28)}
        {arrow(474,247,362,247-a*28,red)}{label(360,481,'a = '+num(d.fn(a))+' m/s²',red,28)}</>}
      {dot(474,247,7,ink)}
    </>,
  },
  pre_vector:{draw:projection,drag:angleFrom(350,330),stops:[0,60,90,120,180]},
  sum:pair('sum'), difference:pair('diff'), product:pair('dot'), area:pair('area'),
  scaleVector:{
    x:'倍率 m', min:-2, max:2, step:.02, start:1.5, stops:[-2,-1,0,1,2], y:'模长比 B/A',
    model:'B = m A，A ≠ 0', fn:abs,drag:([x])=>(x-360)/140,
    draw:m=><>
      {guide(48,255,665,255)}{arrow(360,142,500,142,muted)}
      {sym(430,113,'A',muted)}{arrow(360,255,360+140*m,255,blue,7)}
      {dot(360,255,7,ink)}
      {repeat(5,i=><>{line(80+140*i,270,80+140*i,279,muted,2)}{label(80+140*i,315,i-2,muted,25)}</>)}
      {label(360,415,m===0?'零矢量':(m<0?'反向':'同向')+'　B / A = '+num(abs(m)),blue,32)}
    </>,
  },
  direction:{
    x:'方位角 φ / °',min:0,max:360,step:1,start:138,stops:[0,45,90,180,270,360],
    y:'方向余弦',legend:['cos α','cos β'],model:'单位矢量与正 z 轴成 60°，绕 z 轴旋转',
    fn:v=>sin(PI/3)*cos(v*deg), compare:v=>sin(PI/3)*sin(v*deg),
    draw:(v,d,s)=>{
      const f=(x:number,y:number,z:number):Point=>[360+185*(y-x),281+77*(x+y)-218*z]
      const o=f(0,0,0),x=d.fn(v),y=d.compare!(v),p=f(x,y,.5),h=f(x,y,0)
      return <>
        {curve(t=>f(.8660254*cos(t),.8660254*sin(t),.5),0,2*PI,rule,2)}
        {arrow(...f(-.9,0,0),...f(1.35,0,0),muted,2.5)}
        {arrow(...f(0,-.9,0),...f(0,1.35,0),muted,2.5)}
        {arrow(...o,...f(0,0,1.1),muted,2.5)}{sym(81,408,'x')}{sym(637,408,'y')}{sym(385,43,'z')}
        {guide(...p,...h)}{guide(...p,...f(0,0,.5))}{guide(...h,...f(x,0,0))}{guide(...h,...f(0,y,0))}
        {arrow(...o,...f(x,0,0),blue)}{arrow(...o,...f(0,y,0),teal)}{arrow(...o,...f(0,0,.5),red)}
        {arrow(...o,...p,ink,5.5)}{dot(...p,7,ink)}
        {s>=2&&<>{label(130,470,'cos α = '+num(x,3),blue,24)}
          {label(365,470,'cos β = '+num(y,3),teal,24)}{label(588,470,'cos γ = 0.5',red,24)}</>}
      </>
    },
  },
  turn:circular,
  deltaVector:{
    x:'夹角 Δθ / °',min:1,max:130,start:75,step:1,stops:[1,15,45,90],y:'差矢量的模',
    model:'A 为单位矢量，比较转过不同角度时的增量',fn:v=>2*sin(v*deg/2),
    draw:(v,d,s)=>{
      const x=295+232*cos(v*deg), y=335-232*sin(v*deg)
      return <>
        {arc(295,335,232,0,135*deg,rule)}{arrow(295,335,527,335,blue)}{arrow(295,335,x,y,blue)}
        {arrow(527,335,x,y,red,5)}{sym(425,378,'A(t)',blue)}
        {label(Math.min(490,x-15),y-31,'A(t + Δt)',blue,25,'end')}
        {v<=18 && <>
          {label(89,80,'ΔA 放大',red,24)}
          {guide(91,252,91,106,teal)}
          {arrow(91,238,91-112*sin(v*deg/2),238-112*cos(v*deg/2),red,5)}
        </>}
        {s>=2&&<>{guide(527,335,527,52,teal)}{arrow(527,335,527,130,teal)}
          {label(569,118,'切线',teal,24,'start')}</>}
        {label(360,459,'|ΔA| = '+num(d.fn(v)),red,30)}
      </>
    },
  },
  'kin1-1':{
    question:'骑车绕跑道一圈，平均速度和平均速率分别是多少？',
    instruction:'先停在半圈，再回到起点，分别画有向线段和走过的弧。',
    model:'圆形跑道周长 200 m，匀速骑行 5 m/s', x:'时间 t / s',y:'长度 / m',
    min:0,max:40,step:.1,start:10,stops:[0,10,20,30,40],legend:['位移大小','路程'],
    fn:t=>200/PI*sin(PI*t/40),compare:t=>5*t,
    explain:'40 s 后回到原位，平均速度为零。路程为 200 m，平均速率为 5 m/s。',
    drag:([x,y])=>(atan2(222-y,x-354)/deg+360)%360/9,
    draw:(t,d,s)=>{
      const a=PI*t/20,x=354+162*cos(a),y=222-162*sin(a)
      return <>
        {ring(354,222,162,'#edf2fa','none',30)}{ring(354,222,162,rule,'none',2)}
        {arc(354,222,162,0,a,teal,9)}{dot(516,222,8,ink)}
        {s>1&&arrow(516,222,x,y,blue,6)}{dot(x,y,11,red)}
        {label(551,231,'起点',ink,26,'start')}
        {s>1&&<>{label(178,462,'位移大小  '+num(d.fn(t))+' m',blue,27)}
          {label(542,462,'路程  '+num(5*t)+' m',teal,27)}</>}
      </>
    },
  },
  range:{
    model:'平地上以 20 m/s 抛出，g 取 10 m/s²，忽略空气阻力', x:'抛射角 θ / °',y:'射程 / m',
    min:0,max:90,step:1,start:30,stops:[0,30,45,60,90], fn:a=>40*sin(2*a*deg),
    drag:([x,y])=>clamp(atan2(382-y,x-76)/deg,0,90),
    draw:(v,d,s)=>{
      const a=v*deg, origin=76, base=382, scale=14.4
      const trajectory=(b:number,c:string)=>curve(t=>[origin+scale*20*cos(b)*t,base-scale*(20*sin(b)*t-5*t*t)],0,4*sin(b),c,4.5)
      return <>
        {line(42,base,686,base,ink)}{line(origin,base,origin,48,muted,2)}
        {s>1&&trajectory(PI/2-a,teal)}
        {trajectory(a,blue)}{arrow(origin,base,origin+131*cos(a),base-131*sin(a),red,5)}
        {arc(origin,base,43,0,a,red)}
        {dot(origin+scale*d.fn(v),base,8,blue)}
        {measure(origin,origin+scale*d.fn(v),430,'',muted)}
        {label(360,478,'射程  '+num(d.fn(v))+' m',blue,29)}
        {s>1&&label(669,75,'互余角  '+(90-v)+'°',teal,25,'end')}
      </>
    },
  },
  'kin1-2':{
    stops:[0,3,6,9], drag:([x])=>Math.sqrt(9*clamp((514-x)/29,0,9)),
    draw:(v,d,s)=>{
      const an=d.fn(v), x=514-29*an
      return <>
        {ring(335,250,179,rule)}{guide(335,250,514,250)}
        {dot(335,250,6,muted)}{sym(318,286,'O')}
        {arrow(514,250,x,250,blue)}{arrow(514,250,514,134,teal)}
        {v>0 && <>{guide(x,250,x,134)}{guide(x,134,514,134)}</>}
        {s>1&&<>{arrow(514,250,x,134,red,5.5)}{arc(514,250,49,PI/2,PI/2+atan2(an,4),red)}
          {label(360,479,'与正切向夹角  '+num(atan2(an,4)/deg,3)+'°',red,27)}</>}
        {dot(514,250,9,ink)}
        {label(537,178,'aₜ = 4',teal,26,'start')}{label(514,302,'aₙ = '+num(an),blue,26)}
        {label(345,43,'加速度分量 / (m/s²)',muted,25)}
      </>
    },
  },
  'kin1-3':{
    stops:[0,2,4,6],
    draw:(v,d,s)=>{
      const x=146+50*v
      return <>
        {rect(30,56,660,266,'#f1f7fe')}{line(30,56,690,56,rule,4)}{line(30,322,690,322,rule,4)}
        {arrow(146,290,146,90,blue)}{arrow(146,90,x,90,teal)}{arrow(146,290,x,90,red,5)}
        {label(117,183,'4',blue)}{label(638,105,'横渡',ink,28)}
        {block(146,290,36,48,'',blue,ice)}
        {arrow(318,383,118,383,blue)}{arrow(118,406,118+50*v,406,teal)}
        {s>=2&&<>{arrow(318,435,118+50*v,435,red)}
          {label(535,473,'对岸速率  '+num(d.compare!(v))+' m/s',red,25)}</>}
        {label(638,400,'逆流',ink,28)}
        {label(360,34,'船对水速度',blue,24)}{label(583,34,'水流速度',teal,24)}
        {label(132,34,'合速度',red,24)}
      </>
    },
  },
}

