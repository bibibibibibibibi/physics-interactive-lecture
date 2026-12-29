import {
  type Model, type Point, type Picture, blue, teal, red, ink, muted, rule, mint,
  deg, PI, sin, cos, atan2, num, abs, line, arrow, arc, ring, dot, sym, label,
  guide, poly, repeat, curve, cross,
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
    {dot(350,330,6,ink)}{label(350,404,num(v,4)+'°',red,30)}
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

export const vectors: Record<string,Partial<Model>> = {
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
}
