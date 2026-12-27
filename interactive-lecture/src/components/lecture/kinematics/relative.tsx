import {
  type Point, blue, teal, red, ink, muted, ice, rule, mint, hypot, abs, sqrt, PI,
  arrow, ring, dot, line, guide, label, arc, curve, sym, path, repeat, rect, measure,
} from '../teaching/figures/kit'
import { type Instrument, scene, meter, ball, tag, fmt, result, rail, horizontal, frame } from './instruments'

export const riverAt=(u:number)=>({across:hypot(4,u),upstream:abs(u-4),drift:u-4})
function boat(x:number,y:number,a:number) {
  return <g transform={`translate(${x} ${y}) rotate(${a})`}>
    {path('M-24 -12Q15 -17 33 0 Q15 17 -24 12Z',ink,2.5,'#fff')}
    {path('M9 -10L22 0L9 10Z',blue,1,blue)}
    {rect(-16,-8,18,16,teal,'none',3)}
  </g>
}
function river(end:boolean) {
  return scene('改变水流','船头朝上游，还能向下游走吗？','船对水的速率固定为 4 m/s。蓝色为船对水的速度，绿色表示水流，红色为船对岸的速度。',
    '水流速度','m/s',[0,6,.1,end?4:3],[0,3,4,5],
    (v,s,j)=>{
      const a=riverAt(v),x=125,l=43,y=260
      const first=!end&&s===1&&j===1
      const predict=!end&&j===3
      const upstream=s>=(end?3:2)
      return <>
        {tag(35,34,'船对水',blue)}{tag(281,34,'水对岸',teal)}{tag(530,34,'船对岸',red)}
        {rect(23,63,674,218,'#e5f5fb','none',13)}
        {line(24,61,696,61,'#8dbcae',6)}{line(24,283,696,283,'#8dbcae',6)}
        {repeat(12,i=>{
          const x=52+((i*127+v*25)%596),y=130+i%4*31
          return <>{line(x,y,x+25,y,'#b8dce9',2.3)}{line(x+31,y,x+39,y,'#b8dce9',2.3)}</>
        })}
        {path(`M${213+v*25} 152q13 -18 34 -5q-17 17 -34 5Z`,teal,2,'#9ed0a7')}
        {boat(x,y,-90)}
        {arrow(x,y,x,y-l*4,blue,5)}
        {arrow(x,y-l*4,x+l*v,y-l*4,teal,5)}
        {!first&&arrow(x,y,x+v*l,y-l*4,red,5)}
        {dot(x,y,6,ink)}
        {label(559,158,'船头朝对岸',ink,25)}
        {!first&&label(559,207,fmt(a.across)+' m/s',red,30)}
        {upstream?<>{boat(351,344,180)}
          {arrow(351,333,351-4*l,333,blue,5)}
          {guide(351-4*l,336,351-4*l,379)}
          {arrow(351-4*l,382,351+a.drift*l,382,teal,5)}
          {guide(351,359,351,436)}{!predict&&arrow(351,435,351+a.drift*l,435,red,6)}
          {dot(351,435,6,ink)}
          {label(555,351,'船头朝上游',ink,25)}
          {label(555,402,predict?'向左还是向右？':abs(a.drift)<1e-6?'相对岸静止':(a.drift<0?'向左 ':'向右 ')+fmt(a.upstream)+' m/s',red,26)}
          {label(354,484,'上游在左，下游在右',muted,23)}</>:
          <>{arrow(136,376,136+v*40,376,teal,5)}{label(521,385,v===0?'水流静止':'水向右流',teal)}
            {label(359,462,'垂直河岸的速度分量始终为 4 m/s',muted,25)}</>}
      </>
    },(v,s)=>s>=(end?3:2)?result('船头朝上游时的对岸速率',riverAt(v).upstream,'m/s'):result('正对彼岸时的对岸速率',riverAt(v).across,'m/s'),
    {fn:v=>riverAt(v).across,compare:v=>riverAt(v).upstream,legend:['正对彼岸','正对上游'],y:'对岸速率 / (m/s)',
     drag:([x,y])=>(x-(y>304?179:125))/43})
}

const clocks=scene('移动时钟','两端一起移动，长度变了吗？','车上刻度尺长 4 m，随车向右平移。两只钟的零点相差 5 s。','地面时间','s',[0,4,.02,2],[0,2,4],
  (v,s)=>{
    const x=96+64*v
    return <>
      {frame(34,46,'车厢  S′',teal,128)}
      {frame(34,271,'站台  S',blue,128)}
      {label(564,79,'t′ = '+fmt(5+v)+' s',teal,29)}
      {label(564,304,'t = '+fmt(v)+' s',blue,29)}
      {rect(x-14,162,284,58,mint,teal,10,2)}
      {repeat(17,i=><>{line(x+i*16,162,x+i*16,i%4?174:182,teal,2)}
        {i%4===0&&label(x+i*16,211,i/4,teal,23)}</>)}
      {measure(x,x+256,132,'4 m',teal)}
      {rect(82,347,540,59,ice,blue,10,2)}
      {repeat(33,i=><>{line(96+i*16,347,96+i*16,i%4?360:369,blue,2)}
        {i%4===0&&label(96+i*16,395,i/4,blue,23)}</>)}
      {guide(x,225,x,347,teal)}
      {s>=3&&guide(x+256,225,x+256,347,teal)}
      {label(362,472,s>=3?fmt(v+4)+' m − '+fmt(v)+' m = 4 m':'车相对站台向右匀速平动',ink,27)}
    </>
  },t=>'车上时间 '+fmt(t+5)+' s，地面时间 '+fmt(t)+' s',{drag:horizontal(96,256,0,4)})

export function tossAt(t:number,a=0) {
  const x=4*t, carriage=x+a*t*t/2
  return {x,y:10*t-5*t*t,carriage,relative:x-carriage}
}
function trolley(x:number,y:number) {
  return <g>
    {ring(x-34,y-9,8,ink,muted,2)}{ring(x+34,y-9,8,ink,muted,2)}
    {rect(x-60,y-27,120,12,ice,blue,5,2)}
    {line(x-22,y-28,x-22,y-62,teal,6)}
    {dot(x-22,y-75,10,teal)}{line(x-22,y-56,x,y-66,teal,5)}
    {line(x-35,y-28,x-22,y-40,teal,5)}{line(x-22,y-40,x-8,y-28,teal,5)}
  </g>
}
function simultaneous(t:number,a:number,hide:boolean) {
  // One clock and launch event. Top frame translates with the cart.
  const f=tossAt(t,a), k=24
  return <>
    {[true,false].map(car=>{
      const x=car?376:181,y=car?221:463,base=y-66
      const pathAt=(v:number):Point=>{
        const p=tossAt(v,a)
        return [x+(car?p.relative:p.x)*k,base-k*p.y]
      }
      return <g key={Number(car)} opacity={car||!hide?1:.23}>
        {frame(23,y-182,car?'车上  S′':'地面  S',car?teal:blue,133)}
        {car&&a!==0&&label(94,y-92,a>0?'车加速':'车减速',ink,24)}
        {rail(40,y,639)}
        {trolley(x+(car?0:f.carriage)*k,y)}
        {guide(x,base,x+348*(car?0:1),base,rule)}
        {curve(pathAt,0,t,car?teal:blue,4)}
        {ball(...pathAt(t),9,red)}
        {label(685,y-141,car?'x′ = '+fmt(f.relative)+' m':'x = '+fmt(f.x)+' m',car?teal:blue,24,'end')}
        {label(685,y-104,(car?'y′':'y')+' = '+fmt(f.y)+' m',muted,23,'end')}
      </g>
    })}
    {line(32,247,681,247,rule,1.5)}
  </>
}
const trainToss=scene('回放抛球','同一个球，两条轨迹','车匀速向右，球相对车竖直上抛。拖动地面视图中的球，比较同一时刻的两幅图。','时刻','s',[0,2,.01,1],[0,1,2],
  (t,s)=>simultaneous(t,0,s===2),t=>result('竖直速度',10-10*t,'m/s'),{drag:horizontal(181,192,0,2),numbers:['抛出','顶点','接住']})

const triangle=scene('拖动标记','把两段位移首尾相接','用同一个时刻读图。蓝色给出车的位移，绿色是球对车的位移。','经过时间','s',[0,2,.01,1],[0,.5,1,2],
  (v,s)=>{
    const f=tossAt(v), x=125,y=385,l=52,q:Point=[x+l*f.x,y-l*f.y]
    return <>
      {tag(32,44,'车的平移',blue)}{tag(270,44,'相对位移',teal)}{tag(497,44,'对地位移',red)}
      {curve(u=>[x+4*l*u,y-l*tossAt(u).y],0,2,rule,3)}
      {rail(65,429,582)}{rect(q[0]-47,y+10,94,29,ice,blue,6)}
      {guide(q[0],y,...q)}
      {s>=2&&arrow(x,y,q[0],y,blue,5)}
      {s>=3&&<>{arrow(q[0],y,...q,teal,5)}{arrow(x,y,...q,red,5)}</>}
      {dot(x,y,6,blue)}{dot(q[0],y,6,teal)}{ball(...q,8,red)}
      {sym(x-28,y+8,'P',ink,29)}
      {v>0.07&&sym(q[0]+60,y+6,'P′',teal,29)}
      {sym(q[0]-4,q[1]-25,'Q',ink,29)}
      {label(360,486,'水平 '+fmt(f.x)+' m　　竖直 '+fmt(f.y)+' m',muted,25)}
    </>
  },t=>result('对地位移大小',hypot(tossAt(t).x,tossAt(t).y),'m'),{drag:horizontal(125,416,0,2)})

function arrows(mean:boolean):Instrument {
  return scene(mean?'缩短间隔':'比较速度',mean?'从平均速度到初速度':'三支箭头分别属于谁？',
    mean?'从抛出的时刻开始取样，拖动滑块缩短时间间隔。零点显示瞬时极限。':'车相对地面向右 4 m/s。球在上升与下降时，相对车的竖直速度符号不同。',
    mean?'时间间隔':'时刻','s',[0,2,.01,mean?1:.5],[0,1,2],
    (t,s)=>{
      const y=mean?10-5*t:10-10*t,z=mean?400:252,l=mean?28:18,x=mean?130:180,r=x+l*4
      return <>
        {guide(62,z,411,z,muted)}{guide(r,mean?87:54,r,mean?421:452,rule)}
        {arrow(x,z,r,z,blue,5)}
        {(s>1||mean)&&arrow(r,z,r,z-y*l,teal,5)}
        {(s>=3||mean)&&arrow(x,z,r,z-y*l,red,5)}
        {dot(x,z,6,ink)}{(s>1||mean)&&dot(r,z-y*l,7,red)}
        {meter(552,119,'车对地 · 向右','4 m/s',blue,245)}
        {(s>1||mean)&&meter(552,229,'球对车 · 竖直',fmt(y)+' m/s',teal,245)}
        {(s>=3||mean)&&meter(552,339,'球对地 · 大小',fmt(hypot(4,y))+' m/s',red,245)}
        {label(360,486,mean?(t>0?'从抛出时刻起计算平均速度':'时间间隔趋于零的极限'):'球对地的瞬时速度',muted,24)}
      </>
    },t=>result(mean?(t===0?'初速率（极限）':'平均速度大小'):'速度大小',hypot(4,10-(mean?5:10)*t),'m/s'),
    {drag:([,y])=>mean?(y-120)/140:(y-72)/180,numbers:mean?['极限','1 s','2 s']:['抛出','顶点','返回']})
}

const translating=scene('改变车的加速度','车不转动，加速度就相同吗？','球在地面上静止。改变车的加速度，比较两个参考系测得的水平加速度。',
  '车的加速度','m/s²',[-3,3,.1,2],[-2,0,2],
  (a,s)=><>
    {frame(32,32,'地面  S')}{frame(32,263,'车厢  S′',teal)}
    {rail(45,206,621)}{rail(45,437,621)}
    {ball(342,181,15,red)}{ball(342,412,15,red)}
    {arrow(342,111,342+70*a,111,blue,6)}
    {s>=3&&arrow(342,354,342-70*a,354,teal,6)}
    {label(656,66,'车的加速度　'+fmt(a)+' m/s²',blue,25,'end')}
    {label(655,189,'球　0 m/s²',red,25,'end')}
    {s>=3&&label(656,297,'球的加速度　'+fmt(-a)+' m/s²',teal,25,'end')}
    {label(350,491,'向右取正　·　同一瞬间的加速度',muted,23)}
  </>,a=>result('相对车的加速度',-a,'m/s²'),{drag:([x,y])=>(y>245?-1:1)*(x-342)/70,
    fn:a=>-a,y:'球相对车的加速度 / (m/s²)'})

// Narration follows the ball in time. During a manual comparison the
// elapsed time stays at 2 s and we vary the acceleration of the vehicle.
const accelerate=scene('比较落点','球落到手的哪一侧？','改变车的水平加速度，向右为正。两秒后球回到抛出高度。比较加速、匀速和刹车时的相对位置。',
  '车的加速度','m/s²',[-2,2,.1,2],[-2,0,2],
  (v,_,j)=>j ? simultaneous(v,j===4?-2:2,false) : simultaneous(2,v,false),
  a=>result('两秒后球相对手的水平位移',tossAt(2,a).relative,'m'),
  {drag:([x,y])=>y<247?(376-x)/48:(x-373)/48,numbers:['刹车','匀速','加速'],
   fn:a=>tossAt(2,a).relative,y:'球相对手的水平位移 / m'})


const up=10*sqrt(3)
export const apex=up/9.8
export function backward(t:number) {
  return {groundX:0,cartX:10*t,relativeX:-10*t,height:up*t-4.9*t*t,vy:up-9.8*t}
}
const reverseTriangle=scene('改变水平分量','怎样让合速度竖直？','车向右 10 m/s。保持竖直分量不变，拖动红箭头的尖端，改变向后的水平速度。','向后分量大小','m/s',[0,16,.1,10],[8,10,12],
  (v,s)=>{
    const x=310,y=385,l=16,u=x+10*l,z=u-v*l,h=y-up*l
    return <>
      {tag(38,44,'车对地',blue)}{tag(281,44,'球对车',teal)}{tag(519,44,'球对地',red)}
      {guide(x,76,x,y+40,muted)}{guide(u,104,u,y+40,rule)}
      {arrow(x,y,u,y,blue,6)}{arrow(u,y,z,h,teal,5.5)}{arrow(x,y,z,h,red,5)}
      {s>1&&<>{guide(z,h,z,y,rule)}{arrow(u,h,z,h,teal,3.5)}
        {label((u+z)/2,h-19,fmt(-v)+' m/s',teal,22)}</>}
      {label(391,428,'10 m/s',blue,26)}
      {dot(x,y,6,ink)}{dot(z,h,7,red)}
      {meter(583,254,'对地水平分量',fmt(10-v)+' m/s',red,214)}
      {label(355,482,v===10?'水平方向恰好抵消':v>10?'球对地向左运动':'球对地向右运动',ink,25)}
    </>
  },v=>result('向右分量',10-v,'m/s'),{drag:([x])=>(470-x)/16,numbers:['向后 8','向后 10','向后 12']})

function rearView(height:boolean) {
  return scene('回放抛球',height?'最高点时，球相对车静止吗？':'同一次抛球看见两种轨迹','车向右 10 m/s，球相对车向后上方 60° 抛出。参照地面，水平速度恰好抵消。','抛出后','s',
    [0,3.534,.001,1.767],[0,1.767,3.534],
    (t,s)=>{
      const f=backward(t===1.767?apex:t===3.534?2*apex:t),x=103,base=377,l=13
      const X=x+l*f.cartX,Y=base-l*f.height
      return <>
        {line(28,142,688,142,rule,1,'8 8')}
        {guide(x,base-15.306*l,281,base-15.306*l,rule)}
        {guide(x,base,x,base-15.306*l)}
        {rail(39,base+66,642)}{trolley(X,base+66)}
        {line(x,base,x,Y,red,5)}{ball(x,Y,11,red)}
        {height&&<>{arrow(x+30,Y,x+30,Y-4.6*f.vy,teal,5)}
          {label(657,229,'高度 '+fmt(f.height)+' m',blue,26,'end')}</>}
        {(!height||s===1)&&<>
          {guide(303,302,521,302,muted)}
          {arrow(501,302,439,302-62*sqrt(3),teal,5)}
          {arc(501,302,46,PI-PI/3,PI,blue)}
          {label(389,277,'60°',blue,26)}
          {label(456,177,'相对车的初速度',teal,23)}
        </>}
        {meter(187,73,'球对地水平位置','0 m',red,274)}
        {meter(515,73,'球相对车的横坐标',fmt(f.relativeX)+' m',teal,276)}
        {label(393,492,'竖直速度 '+fmt(f.vy)+' m/s',ink,23)}
      </>
    },t=>result('上升高度',backward(t).height,'m'),{drag:horizontal(103,3.534*130,0,3.534),numbers:['抛出','顶点','返回'],
      y:'相对抛出点的高度 / m',fn:t=>backward(t).height,format:v=>fmt(v,3)})
}
export const relative:Instrument[]=[
  river(false),clocks,trainToss,triangle,arrows(true),arrows(false),translating,accelerate,rearView(false),
  reverseTriangle,rearView(true),river(true),
]
