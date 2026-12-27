import {
  type Point, blue, teal, red, ink, muted, ice, rule, mint, PI, deg, hypot, abs, sin, cos, sqrt,
  arrow, ring, dot, line, guide, label, arc, curve, sym, axis, path, poly, repeat, rect,
} from '../teaching/figures/kit'
import { type Instrument, scene, meter, ball, tag, fmt, result, atAngle, cart, vectorKey, polar } from './instruments'

export const bend=(v:number,t=4,r=9)=>{
  const n=v*v/r
  return {n,t,net:hypot(t,n),beta:Math.atan2(n,t)/deg}
}
function truck(page:number) {
  const brake=page===8
  return scene(brake?'模拟刹车':'调节车速',brake?'刹车时，哪一项没有变？':'合加速度偏向哪里？',
    brake?'比较同一圆轨上以 6 m/s 通过同一位置的瞬间。改变沿运动方向的切向分量。':
      '圆轨半径 9 m。每秒增加 4 m/s，拖动法向箭头的尖端，观察合加速度的方向。',
    brake?'切向加速度':'通过速率',brake?'m/s²':'m/s',brake?[-6,0,.1,-3]:[1,9,.1,page===7?6:3],
    brake?[-6,-4,0]:[3,6,9],
    (v,s,j)=>{
      const a=bend(brake?6:v,brake?v:4)
      const cx=203,y=243,r=177,x=cx+r,l=28,u=x-a.n*l,w=y-a.t*l
      const reveal=page===7||s>=2||page===1&&j===2
      const tip=y-18*(brake?6:v)
      return <>
        {ring(cx,y,r,'#dfe8f2','none',36)}
        {repeat(40,i=>arc(cx,y,r,i*PI/20,(i+.43)*PI/20,'white',3))}
        {cart(x,y,-90)}{guide(cx,y,x,y)}{dot(cx,y,6,ink)}
        {sym(cx-14,y+40,'O',muted,28)}
        {line(x,59,x,451,muted,2,'8 9')}
        {arrow(x+39,y,x+39,tip,ink,5)}
        {sym(x+39,tip-16,'v',ink)}
        {arrow(x,y,x,w,teal,6)}
        {reveal&&<>
          {arrow(x,y,u,y,blue,6)}
          {guide(x,w,u,w)}{guide(u,w,u,y)}
          {(page!==8||s>=3)&&<>
            {arrow(x,y,u,w,red,6)}
            {arc(x,y,52,PI/2,PI/2+a.beta*deg,red,4)}
          </>}
        </>}
        {dot(x,y,6,ink)}
        {meter(581,116,'切向 / (m/s²)',fmt(a.t),teal,217)}
        {reveal&&meter(581,223,'法向 / (m/s²)',fmt(a.n),blue,217)}
        {reveal&&(page!==8||s>=3)&&meter(581,330,'与速度夹角',fmt(a.beta,1)+'°',red,217)}
        {label(360,485,'在同一位置比较　·　半径 9 m',muted,24)}
      </>
    },(v,s)=>{
      if (brake && s<3) return s===1?'先判断切向分量的符号':'把两支箭头相加'
      const a=bend(brake?6:v,brake?v:4)
      return result('合加速度',a.net,'m/s²')+'，夹角 '+fmt(a.beta,1)+'°'
    },
    brake?{format:v=>fmt(v),drag:([,y])=>(243-y)/28,y:'合加速度 / (m/s²)',fn:v=>bend(6,v).net}:
      {drag:([x])=>Math.sqrt(Math.max(0,(380-x)*9/28)),y:'加速度 / (m/s²)',fn:v=>bend(v).n,compare:()=>4,legend:['法向','切向']})
}

const polarPlot=scene('转动半径','跨过坐标轴，哪个分量变号？','圆半径 2 m。从向右的极轴开始逆时针转动，角度与两个投影同时更新。','极角','°',[0,360,1,60],[0,90,135,360],
  (v,s)=>{
    const a=v*deg, [x,y]=atAngle(236,249,167,a)
    return <>
      {axis(236,249,447,46,'x','y',31,459)}
      {ring(236,249,167,rule)}{arc(236,249,50,0,a,red)}
      {s>1&&<>{guide(x,y,x,249)}{guide(x,y,236,y)}
        {arrow(236,249,x,249,teal,5)}{arrow(236,249,236,y,red,5)}
        {meter(582,238,'x / m',fmt(2*cos(a)),teal,187)}
        {meter(582,346,'y / m',fmt(2*sin(a)),red,187)}</>}
      {arrow(236,249,x,y,blue,5)}{ball(x,y,9)}
      {meter(582,131,'角度',fmt(v)+'°',blue,187)}
      {label(368,482,'r = 2 m　　θ = '+fmt(a,3)+' rad',ink,26)}
    </>
  },v=>result('x',2*cos(v*deg),'m')+'，'+result('y',2*sin(v*deg),'m'),
  {drag:polar(236,249),y:'位置 / m',fn:v=>2*cos(v*deg),compare:v=>2*sin(v*deg),legend:['横坐标','纵坐标']})

function spin(page:number) {
  return scene('反转转盘','转向变了，向心项也变吗？','半径 2 m，观察最右端。同一极角位置，逆时针为正，顺时针为负。',
    '角速度','rad/s',[-2,2,.02,1],[-2,0,2],
    (v,s)=>{
      const n=2*v*v, x=405,y=243
      const u=v>0?1:-1
      return <>
        {ring(241,y,164,rule,'none',5)}
        {line(241,y,x,y,rule)}{dot(241,y,6,muted)}
        {v!==0&&<>{arc(241,y,142,PI/2-u*.5,PI/2+u*.36,blue,3)}
          {arrow(...atAngle(241,y,142,PI/2+u*.35),...atAngle(241,y,142,PI/2+u*.46),blue,4,17)}</>}
        {label(241,y+59,v===0?'静止':v<0?'顺时针':'逆时针',muted,24)}
        {arrow(x,y,x,y-74*v,teal,6)}
        {page===6&&s>=2&&arrow(x,y,x-26*n,y,red,6)}
        {ball(x,y)}
        {meter(577,136,'角速度 / (rad/s)',fmt(v),blue,223)}
        {(s>=2||page===6)&&meter(577,249,'切向速度 / (m/s)',fmt(2*v),teal,223)}
        {s>=3&&meter(577,363,page===6?'法向 / (m/s²)':'速率 / (m/s)',fmt(page===6?n:2*abs(v)),page===6?red:ink,223)}
        {label(353,476,page===6?'绿色表示速度，红色表示向心加速度':'在最右端，正切向竖直向上',muted,24)}
      </>
    },v=>page===6?result('法向加速度',2*v*v,'m/s²'):result('速率',2*abs(v),'m/s'),
    {drag:([,y])=>(243-y)/74,fn:v=>page===6?2*v*v:2*v,compare:page===3?v=>2*abs(v):undefined,
      y:page===6?'法向加速度 / (m/s²)':'速度 / (m/s)',legend:['正切向分量','速率'],numbers:['顺时针','静止','逆时针']})
}

const basis=scene('旋转基矢','转动时，哪一项不能丢？','拖动圆周上的点。两支单位矢量始终垂直，它们却一起改变方向。','极角','°',[0,360,1,40],[0,90,180,270],
  (v,s)=>{
    const a=v*deg, p=atAngle(337,244,148,a)
    return <>
      {ring(337,244,148,rule)}{guide(337,244,558,244)}{line(337,244,...p,rule,3)}
      {dot(337,244,6,ink)}{arc(337,244,37,0,a,red,3)}
      {arrow(...p,...atAngle(...p,104,a+PI/2),teal,5)}
      {arrow(...p,...atAngle(...p,104,a+PI),blue,5)}
      {s>=2&&v>15&&v<352&&<>
        {arrow(485,244,485,140,muted,3.5)}
        {arc(485,244,104,PI/2,PI/2+a,rule,2)}
        {arrow(485,244,...atAngle(485,244,104,a+PI/2),teal,3.5)}
      </>}
      {ball(...p,8)}{tag(72,474,'正切向',teal)}{tag(295,474,'内法向',blue)}
      {s>=2&&tag(509,474,'平移对照',muted)}
    </>
  },v=>'基矢也转过 '+fmt(v)+'°',{drag:polar(337,244)})

const turning=scene('减小转角','连接两支单位箭头的尖端','从圆的最右端逆时针出发。减小转角，看差矢量与水平向左的夹角。','正转角','°',[.5,90,.5,45],[.5,15,45,90],
  (v,s)=>{
    const a=v*deg,h=202, x=524,y=340,q=atAngle(x,y,h,a+PI/2)
    return <>
      {vectorKey()}
      {arc(x,y,h,PI/2,PI,rule,3)}
      {arrow(x,y,x,y-h,teal,6)}
      {arrow(x,y,...q,blue,6)}
      {arc(x,y,49,PI/2,PI/2+a,muted)}
      {s>=2&&<>{arrow(x,y-h,...q,red,5)}
        {guide(x,y-h,291,y-h,teal)}
        {rect(27,93,236,244,'#f2f7fd',rule,14,1.5)}
        {label(145,137,'只比较方向',muted,23)}
        {arrow(231,196,56,196,teal,3)}
        {arrow(231,196,...atAngle(231,196,152,PI+a/2),red,5)}
        {label(145,317,'偏角 '+fmt(v/2)+'°',red,24)}</>}
      {dot(x,y,6,ink)}
      {label(363,419,'转角 '+fmt(a,4)+' rad',blue,24)}
      {s>=2&&label(363,467,'弦长 '+fmt(2*sin(a/2),5),red,27)}
    </>
  },v=>result('弦长 / 弧长',2*sin(v*deg/2)/(v*deg),'',6),
  {drag:([x,y])=>Math.atan2(524-x,340-y)/deg,y:'长度',fn:v=>2*sin(v*deg/2),compare:v=>v*deg,legend:['弦长','弧长']})

const unwind=scene('展开圆弧','倒着走，哪一个量会减小？','半径 2 m。转角从零开始，逆时针为正。比较有向弧坐标与单程路程。',
  '转角','°',[-180,180,1,-90],[-180,-90,0,90],
  (v,s)=>{
    const a=v*deg, q=atAngle(239,213,135,a)
    return <>
      {ring(239,213,135,rule)}{line(239,213,374,213,rule,3)}
      {arc(239,213,135,0,a,teal,7)}{arrow(239,213,...q,blue)}
      {ball(...q,7)}
      {meter(551,124,'转角 / rad',fmt(a),blue)}
      {meter(551,230,'有向弧长 / m',fmt(2*a),teal)}
      {s>=2&&meter(551,336,'路程 / m',fmt(2*abs(a)),red)}
      {line(72,422,648,422,rule,3)}{line(360,405,360,434,ink,2)}
      {arrow(360,422,360+288*v/180,422,teal,6)}
      {label(360,463,'0',muted,23)}{label(72,463,'−2π',muted,23)}{label(648,463,'2π',muted,23)}
    </>
  },v=>result('弧坐标变化',2*v*deg,'m'),{drag:([x,y])=>y>384?(x-360)/1.6:Math.atan2(213-y,x-239)/deg,
    fn:v=>2*v*deg,compare:v=>abs(2*v*deg),y:'长度 / m',legend:['有向弧长','路程']})

export function curvatureAt(p:number) {
  // Screen y increases downwards. The osculating circle of y = x²/2
  // has centre (−p³,1+3p²/2) and radius (1+p²)^(3/2).
  const a=96,cx=324,cy=390
  const q:Point=[cx+a*p,cy-a*p*p/2]
  const center:Point=[cx-a*p**3,cy-a*(1+1.5*p*p)]
  return {q,center,r:a*(1+p*p)**1.5,angle:Math.atan(p)}
}
function curvature(page:number):Instrument {
  const compare=page===11, natural=page===12
  return scene(compare?'比较弯道':'移动接触点',natural?'把局部坐标带到下一个点':compare?'哪一处需要更小的圆？':'哪里转得更急？',
    '拖动曲线上的点。横坐标以米计，曲线的纵坐标数值等于横坐标平方的一半。横纵比例相同。',
    '接触点 x','m',[-.8,.8,.01,0],[-.8,0,.8],
    (v,s)=>{
      const {q,center,r,angle}=curvatureAt(v)
      function osculate(p:number,c:string){
        const {center:o,q:f,r:rad}=curvatureAt(p)
        return <>{ring(...o,rad,c,'none',3.3)}{guide(...o,...f,c)}{dot(...o,5,c)}</>
      }
      return <>
        {compare&&s>=2&&<>{osculate(0,teal)}{osculate(.8,red)}</>}
        {!compare&&!natural&&s===1&&<>{[.43,.72,1.01].map((ratio,i)=>
          <g key={i}>{ring(...atAngle(...q,r*ratio,angle+PI/2),r*ratio,rule)}</g>)}</>}
        {!compare&&(s>=2||natural)&&osculate(v,muted)}
        {curve(p=>curvatureAt(p).q,-2.55,2.55,blue,5.5)}
        {line(...atAngle(...q,-112,angle),...atAngle(...q,112,angle),teal,3)}
        {compare&&<>
          {dot(...curvatureAt(0).q,8,teal)}{sym(300,424,'A',teal,29)}
          {dot(...curvatureAt(.8).q,8,red)}{sym(434,383,'B',red,29)}
        </>}
        {natural&&<>
          {arrow(...q,...atAngle(...q,104,angle),teal,6)}
          {arrow(...q,...atAngle(...q,104,angle+PI/2),red,6)}
          {dot(...center,5,muted)}{tag(608,86,'切向',teal)}{tag(608,137,'主法向',red)}
        </>}
        {ball(...q,7,blue)}
        {s>=2&&label(359,477,'曲率半径  '+fmt(r/96,3)+' m　　 曲率  '+fmt(96/r,3)+' m⁻¹',ink,25)}
      </>
    },v=>result('曲率半径',(1+v*v)**1.5,'m',3),{drag:([x])=>(x-324)/96,y:'曲率半径 / m',fn:v=>(1+v*v)**1.5})
}

const uniform=scene('移动时钟','比较相隔半圈的状态','半径 2 m，从右端出发。每 4 s 转一圈，固定的浅灰色箭头作为起点参照。',
  '时刻','s',[0,4,.01,1],[0,1,2,4],
  (t,s)=>{
    const a=t*PI/2, q=atAngle(350,241,156,a)
    return <>
      {ring(350,241,156,rule)}
      {repeat(4,i=>dot(...atAngle(350,241,156,i*PI/2),7,muted))}
      {arc(350,241,156,0,a,blue,4)}
      {guide(350,241,...q)}
      {arrow(506,241,506,130,rule,4)}{s>1&&arrow(506,241,406,241,rule,4)}
      {arrow(...q,...atAngle(...q,111,a+PI/2),teal,6)}
      {s>1&&arrow(...q,...atAngle(...q,100,a+PI),red,6)}
      {dot(350,241,6,ink)}{ball(...q)}
      {tag(42,42,'速度',teal)}{s>1&&tag(541,42,'加速度',red)}
      {label(360,479,'累计转角　'+fmt(90*t)+'°　　每秒 90°',ink,26)}
    </>
  },t=>result('转角',t*PI/2,'rad',3),{drag:polar(350,241,90),numbers:['出发','¼ 圈','半圈','一圈']})

function disk(analogy:boolean) {
  return scene('转动转盘','一秒后，哪些量翻倍？','从静止开始，角加速度为 1 rad/s²，半径取 2 m。比较角速度与转角。','时刻','s',[0,3,.01,2],[0,1,2,3],
    (t,s)=>{
      const a=t*t/2, p=atAngle(176,225,116,a), ox=386,oy=334,x=ox+86*t,y=oy-74*t
      return <>
        {ring(176,225,116,rule,ice,4)}
        {repeat(36,i=>line(...atAngle(176,225,107,i*10*deg+a),...atAngle(176,225,116,i*10*deg+a),muted,2))}
        {arc(176,225,82,0,a,teal,4)}{guide(176,225,301,225)}
        {arrow(176,225,...p,blue,5)}{dot(176,225,8,ink)}
        {analogy&&s>=3&&<>
          {arrow(...p,...atAngle(...p,24,a+PI/2),teal,5,14)}
          {arrow(...p,...atAngle(...p,24*t*t,PI+a),red,5)}
          {label(95,393,'切向 2',teal,23)}
          {label(245,393,'法向 '+fmt(2*t*t,1),red,23)}
          {label(514,404,'加速度单位　m/s²',muted,22)}
        </>}
        {dot(...p,9,blue)}
        {axis(ox,oy,697,69,'','ω / (rad/s)')}{label(699,317,'t / s',muted,24,'end')}
        {repeat(4,i=><>
          {label(ox+86*i,368,i,muted,22)}
          {i>0&&<>{label(ox-22,oy-74*i+8,i,muted,21)}{guide(ox,oy-i*74,ox+258,oy-i*74,rule)}</>}
        </>)}
        {s>=2&&poly([[ox,oy],[x,oy],[x,y]],mint)}
        {line(ox,oy,ox+258,oy-222,rule,3)}{line(ox,oy,x,y,blue,5)}{guide(x,y,x,oy)}{dot(x,y,8,blue)}
        {label(181,57,'角位移 '+fmt(a)+' rad',teal,25)}
        <g>{label(359,453,analogy?'弧坐标　'+fmt(2*a)+' m　　 速度分量　'+fmt(2*t)+' m/s':
          'ω = '+fmt(t)+' rad/s　　 θ = '+fmt(a)+' rad',ink,26)}</g>
      </>
    },t=>analogy?result('法向',2*t*t,'m/s²'):result('转角',t*t/2,'rad'),
    {drag:([x,y],last)=>x<330?sqrt(Math.min(9,2*polar(176,225)([x,y],last*last/(2*deg))*deg)):(x-386)/86,
      y:'转角 / rad',fn:t=>t*t/2})
}
const speedA=1940/3.6, speedB=2192/3.6
export function diveAt(t:number) {
  const tangential=(speedB-speedA)/3, speed=speedA+t*tangential
  const distance=(speed+speedA)*t/2, normal=speed*speed/3500
  return {tangential,normal,speed,distance,turn:distance/3500,net:hypot(normal,tangential),
    offset:Math.atan(tangential/normal)/deg}
}

function aeroplane(x:number,y:number,a:number) {
  return <g transform={`translate(${x} ${y}) rotate(${-a/deg})`}>
    {path('M-32 -4L-43 -17H-34L-18 -7H0L-19 -33H-7L20 -6Q44 -6 49 0 Q44 6 20 6L-7 33H-19L0 7H-18L-34 17H-43L-32 4Z',blue,2.5,ice)}
    {path('M23 -5 L34 -3 L34 3 L23 5 Z',ink,1,ink)}{line(-23,0,12,0,blue,3.5)}
  </g>
}
function SpeedArea({t}:{t:number}) {
  // v = 0 lies on the horizontal axis. Keeping the actual intercept makes
  // the area a measure of the whole distance, including the initial speed.
  const a=diveAt(t), u=222+119*t, v=170-.19*a.speed
  return <>
    {axis(222,170,673,37,'t / s','v / (m/s)')}
    {poly([[222,170],[222,170-.19*speedA],[u,v],[u,170]],mint)}
    {line(222,170-.19*speedA,579,170-.19*speedB,muted,2,'5 7')}
    {line(222,170-.19*speedA,u,v,teal,4)}
    {guide(u,v,u,170,teal)}{dot(u,v,7,teal)}
    {label(207,76,'538.9',muted,24,'end')}
    {label(601,60,'608.9',muted,24,'start')}
    {label(222,203,0,muted,23)}{label(579,203,3,muted,23)}
    {label(398,132,'图线下的面积',ink,25)}
  </>
}

function diving(page:number) {
  const forces=page===17,dist=page===18
  return scene('跟随飞机',forces?'方向角从哪里算起？':dist?'飞过的弧有多长？':'比较初末速度',
    '半径 3.5 km，三秒内速率从 1940 km/h 均匀增至 2192 km/h。拖动飞机，速率与转角同步。',
    '时刻','s',[0,3,.01,forces?3:1.5],[0,1,2,3],
    (t,s)=>{
      const a=diveAt(t),beta=diveAt(3).turn
      const point=(u:number):Point=>atAngle(614,-650,1040,-PI/2-beta+u)
      const p=point(a.turn),tangent=-beta+a.turn,normal=tangent+PI/2
      const q=atAngle(...p,1.74*a.normal,normal),z=atAngle(...p,1.74*a.tangential,tangent)
      const w=atAngle(...z,1.74*a.normal,normal)
      const read=dist?result('弧长',a.distance,'m',1):result('速率',a.speed,'m/s')
      return <>
        {curve(point,0,beta,rule,5)}
        {curve(point,0,a.turn,blue,4)}
        {dist&&guide(...point(0),...p,muted)}
        {sym(86,332,'A')}{sym(650,435,'B')}
        {aeroplane(...p,tangent)}
        {!forces&&<>
          {arrow(...p,...atAngle(...p,.15*a.speed,tangent),teal,5)}
          {dist&&s===1?<SpeedArea t={t}/>:<>
            {meter(195,98,'此刻速率',fmt(a.speed)+' m/s',teal,249)}
            {meter(496,98,'累计转角',fmt(a.turn/deg,2)+'°',blue,249)}
          </>}
          {label(372,479,dist?read:'与起点相比，速率增加 '+fmt(a.speed-speedA)+' m/s',ink,26)}
        </>}
        {forces&&<>
          {arrow(...p,...z,teal,5,15)}
          {s>1&&arrow(...p,...q,blue,5)}
          {s>=3&&<>{guide(...z,...w)}{guide(...q,...w)}
            {arrow(...p,...w,red,5)}
            {arc(...p,89,normal-a.offset*deg,normal,red,3.5)}
          </>}
          {tag(36,45,'切向 '+fmt(a.tangential,1),teal)}
          {s>1&&tag(259,45,'法向 '+fmt(a.normal,1),blue)}
          {s>2&&tag(489,45,'合成 '+fmt(a.net,1),red)}
          {label(365,481,s>=4?'从内法线向前偏 '+fmt(a.offset,1)+'°':'加速度单位　m/s²',ink,26)}
        </>}
      </>
    },t=>dist?result('转角',diveAt(t).turn/deg,'°'):forces?result('加速度',diveAt(t).net,'m/s²'):result('速率',diveAt(t).speed,'m/s'),
    {drag:([x,y],_,s)=>{
      if(dist && s===1 && y<246) return (x-222)/119
      const distance=3500*(diveAt(3).turn+Math.asin(Math.max(-.5,Math.min(0,(x-614)/1040))))
      const a=diveAt(0).tangential
      return (sqrt(speedA*speedA+2*a*distance)-speedA)/a
    },fn:t=>forces?diveAt(t).normal:diveAt(t).speed,
     ...(forces?{compare:(t:number)=>diveAt(t).tangential,legend:['法向','切向'] as [string,string]}:{}),
     y:forces?'加速度 / (m/s²)':'速率 / (m/s)'})
}
export const circular:Instrument[]=[
  truck(1),polarPlot,spin(3),basis,turning,spin(6),truck(7),truck(8),unwind,
  curvature(10),curvature(11),curvature(12),uniform,disk(false),disk(true),diving(16),diving(17),diving(18),
]
