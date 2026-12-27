import { type Point, blue, red, ink, teal, muted, rule, ice, mint, deg, PI, sin, cos, hypot, sqrt, abs, exp, clamp,
  line, rect, poly, path, guide, dot, ring, label, arrow, sym, measure, repeat, arc, curve, axis } from '../teaching/figures/kit'
import { type Instrument, scene, meter, frame, horizontal, polar, atAngle, ball, tag, train, rail, bicycle, compass, vectorKey, result, fmt } from './instruments'

const R=100/PI  // 200 metres per lap
export const lap=(t:number)=>({ distance:5*t, chord:2*R*sin(PI*t/40), phi:t*PI/20 })
function backtrack(distance:number) {
  const east=Math.min(distance,6), west=Math.max(0,distance-6)
  const here=81+89*(east-west)
  return <>
    {label(351,48,'先向东，再折回',ink,31)}
    {axis(81,235,683,235,'','')}
    {repeat(7,i=><>{line(81+89*i,228,81+89*i,243,muted,2)}
      {label(81+89*i,274,i,muted,24)}</>)}
    {label(674,218,'东',muted,26)}{label(351,311,'位置 / m',muted,23)}
    {arrow(81,110,81+89*east,110,teal,6)}
    {west>0&&arrow(615,161,here,161,red,6)}
    {arrow(81,204,here,204,blue,6)}
    {guide(here,188,here,235)}{ball(here,235)}
    {meter(200,410,'路程',fmt(distance)+' m',teal,254)}
    {meter(510,410,'位移大小',fmt(east-west)+' m',blue,254)}
  </>
}
const arcSetting = (page:number) => {
  const accelerates=page===23, avg=page===11, compare=page===10
  return scene('沿跑道骑行',accelerates?'改变方向也是加速吗？':avg?'平均速度如何变化？':compare?'半圈和一圈有什么不同？':'把终点拖回起点',
    '每圈 200 m，速率 5 m/s。沿环形跑道拖动车，比较半圈和一圈。','骑行时间','s',[0,40,.1,avg?40:compare?20:10],[0,10,20,40],
    (t,s,j)=>{
      if(page===9&&j===3) return backtrack(t)
      const {distance,chord,phi:a}=lap(t), cx=235,cy=247,r=163
      const [x,y]=atAngle(cx,cy,r,a), u=cos(a),v=sin(a)
      const display=(!accelerates&&!compare&&(!j||page!==1||j>2))
      return <>
        {ring(cx,cy,r,'#dce6ef','none',44)}
        {ring(cx,cy,r+23,rule,'none',2)}{ring(cx,cy,r-23,rule,'none',2)}
        {repeat(48,i=>arc(cx,cy,r,i*PI/24,(i+.43)*PI/24,'white',3))}
        {line(cx+r-22,cy,cx+r+22,cy,'white',11)}
        {dot(cx,cy,5,muted)}{sym(cx-17,cy+35,'O',muted,26)}
        {!accelerates&&<>{arc(cx,cy,r,0,a,teal,6)}{dot(cx+r,cy,6,blue)}</>}
        {compare&&<>{arrow(cx,cy-9,cx+r,cy-9,muted,3)}{arrow(cx,cy-9,x,y-9,muted,3)}</>}
        {(display||compare)&&arrow(cx+r,cy,x,y,blue,6,21)}
        {accelerates&&<>{guide(x,y,cx,cy)}
          {arrow(x,y,x-119*v,y-119*u,teal,6)}
          {s>=2&&arrow(x,y,x-107*u,y+107*v,red,6)}
          {ball(x,y,10)}
          {tag(464,128,'速度',teal)}{label(483,173,'5 m/s',teal,32,'start')}
          {s>=2&&<>{tag(464,275,'加速度',red)}{label(483,320,'0.785 m/s²',red,30,'start')}</>}
          {label(360,481,'速度和加速度采用不同的比例尺',muted,23)}
        </>}
        {!accelerates&&<>
          {bicycle(x,y,-90-a/deg)}
          {meter(574,142,compare?'离圆心距离':'路程',fmt(compare?R:distance)+' m',teal,222)}
          {display||compare ? meter(574,250,'位移大小',compare&&s<3?'待判断':fmt(chord)+' m',blue,222) : meter(574,250,'车速表','5 m/s',blue,222)}
          {avg&&meter(574,359,'平均速度大小',t===0?'未定义':fmt(chord/t)+' m/s',ink,222)}
          {compare&&s>=3&&meter(574,359,'距离变化','0 m',ink,222)}
          {!avg&&!compare&&label(575,374,'一圈 40 s',muted,25)}
          {label(356,480,display||compare?'绿色沿路量长度，蓝色连接起点和终点':'白线标记出发点',muted,24)}
        </>}
      </>
    },
    t=>accelerates?'速率不变，方向改变':avg?(t===0?'先走一段时间':result('平均速率',lap(t).distance/t,'m/s')):
      compare?result('与圆心的距离',R,'m'):result('路程',lap(t).distance,'m')+'，'+result('弦长',lap(t).chord,'m'),
    {drag:polar(235,247,9),numbers:['起点','¼ 圈','半圈','一圈'],
     ...(!accelerates?{y:'长度 / m',fn:(v:number)=>lap(v).distance,compare:(v:number)=>lap(v).chord,legend:['路程','位移大小'] as [string,string]}:{})})
}

const passenger=scene('移动列车','乘客和谁一起移动？','拖动列车，比较乘客到座椅和站台路标的水平距离。车速为 5 m/s。','时刻','s',[0,4,.02,2],[0,2,4],
  t=>{
    const p=162+t*84
    return <>
      {line(48,263,669,263,rule,2)}{rail(48,282,620)}
      {line(162,111,162,280,muted,6)}{frame(94,65,'站台路标',blue,136)}
      {train(p+141,282,252)}
      {rect(p-18,195,37,35,mint,teal,7)}
      {dot(p,207,6,teal,teal)}{rect(p-9,215,18,11,teal,'none',4)}
      {guide(162,293,162,371)}{guide(p,293,p,371)}
      {t>0.5&&arrow(162,334,p,334,blue)}
      {meter(207,431,'乘客相对座椅','0 m',teal,275)}
      {meter(513,431,'乘客相对路标',fmt(5*t)+' m',blue,275)}
      {t>1.7&&<>{label(p,145,'乘客',teal,25)}{line(p,156,p,191,teal,2)}</>}
    </>
  },t=>result('站台观测 x',5*t,'m'),{drag:horizontal(162,336,0,4)})

const bridge=scene('拖动车头','车尾什么时候离开桥面？','列车长 100 m，桥长 300 m，车速 20 m/s。车头到桥头时开始计时。','车头位置','m',[0,400,1,300],[0,300,400],
  (x,s)=>{
    const a=181,b=a+279,n=a+x*.93
    return <>
      {measure(a,b,90,'300 m')}
      {rect(30,321,660,84,'#e5f4fa','none',8)}
      {repeat(3,i=><path d={`M35 ${343+23*i}q36 -14 72 0t72 0t72 0t72 0t72 0t72 0t72 0t72 0t72 0`} fill="none" stroke="#b6dae7" strokeWidth={2}/>)}
      {rect(30,271,a-30,135,'#ccdcd6')}{rect(b,271,690-b,135,'#ccdcd6')}
      {repeat(3,i=>rect(a+39+i*92,289,16,114,'#bdcce0',muted,1,1.5))}
      {rect(a,277,b-a,17,muted)}{rail(30,273,659)}
      {guide(a,96,a,319)}{guide(b,96,b,319)}
      {s===2?<>{dot(n,270,11,blue)}{sym(n,247,'M',blue)}</>:<>{train(n,273,93)}
        {measure(n-93,n,149,'100 m',blue)}
        {s>=3&&<>{guide(n-93,276,n-93,368,teal)}{dot(n-93,273,7,teal)}</>}</>}
      {dot(n,273,6,blue)}
      {label(175,466,'车头  '+fmt(x)+' m',blue,27)}
      {label(527,466,'车尾  '+fmt(x-100)+' m',teal,27)}
    </>
  },v=>result('通过时间',v/20,'s'),{drag:horizontal(181,372,0,400),numbers:['上桥','车头到岸','整车通过']})

const earth=scene('转动地球','教室何时转到背光面？','左侧太阳光平行入射。示意图放大地球，转动地表标记观察昼夜。','自转角','°',[0,360,1,100],[0,90,180,270],
  (a,s)=>{
    const cx=471,cy=246,r=153,p=atAngle(cx,cy,r,PI+a*deg),lit=cos(a*deg)
    return <>
      {ring(94,cy,60,'#f0ab33','#ffe7a4',4)}
      {repeat(16,i=>line(...atAngle(94,cy,67,i*PI/8),...atAngle(94,cy,81,i*PI/8),'#e7a237',3))}
      {repeat(7,i=>arrow(196,96+50*i,303,96+50*i,'#d79324',3,14))}
      {ring(cx,cy,r,blue,'#c5e2fa')}
      {path(`M471 93 A153 153 0 0 1 471 399 Z`,ink,2,'#2f4b79')}
      {repeat(5,i=>arc(cx,cy,26+i*30,0,2*PI,'#779cc8',1.4))}
      {line(cx,93,cx,399,'white',2)}
      {line(cx,cy,...p,'white',5)}{line(cx,cy,...p,teal,2.5)}
      {dot(...p,12,red)}{label(471,49,s<3?'地表随地球自转':abs(lit)<.0001?'晨昏线':lit>0?'标记在向阳面':'标记在背阳面',ink,29)}
      {label(95,354,'太阳',ink)}{label(cx,cy+8,'地心',ink,24)}
      {label(360,476,'沿地轴观察　·　大小与间距不按比例',muted,24)}
    </>
  },v=>abs(cos(v*deg))<.00001?'标记处于晨昏线':cos(v*deg)>0?'地表标记受到阳光照射':'阳光被地球遮挡',
  {drag:polar(471,246,1,180)})

function space(t:number,example:boolean,s:number) {
  const proj=(x:number,y:number,z:number):Point=>example ? [294+x*40-y*21,354+x*10+y*15-z*22] : [251+x*61+y*52,366+x*31-y*20-z*51]
  const o=proj(0,0,0),vx=example?3:t*.4-1,vy=example?4:3*t,vz=example?t:2+2*t
  const p=proj(vx,vy,vz),h=proj(vx,vy,0)
  const to=(v:number,alt=false)=>proj(-1+.4*v,3*v,2+2*v+(alt?1.4*sin(PI*v):0))
  return <>
    {arrow(...proj(-1.6,0,0),...proj(example?6:4,0,0),muted,2.5)}
    {arrow(...o,...proj(0,example?7:6,0),muted,2.5)}
    {arrow(...o,...proj(0,0,example?14:5.7),muted,2.5)}
    {sym(example?561:518,example?430:491,'x',muted)}
    {sym(example?115:587,example?465:253,'y',muted)}{sym(o[0]+29,48,'z',muted)}
    {sym(o[0]-18,o[1]+34,'O',muted,25)}
    {guide(...proj(vx,0,0),...h)}{guide(...proj(0,vy,0),...h)}{guide(...h,...p,teal)}
    {example&&<>{arrow(...o,...h,teal,4)}
      {s>=2&&line(...h,...p,teal,4)}
      {label(141,80,'水平投影 5 m',teal,25)}
      {label(548,80,'高度 '+fmt(t,1)+' m',blue,25)}
      {label(548,137,'距离 '+fmt(hypot(5,t))+' m',ink,25)}
      {s>=3&&label(548,194,'cos γ = '+fmt(t/hypot(5,t),3),teal,25)}</>}
    {!example&&<>{line(...to(0),...to(1),rule,3)}
      {s>=3&&curve(v=>to(v,true),0,1,teal,4)}
      {dot(...to(0),6,muted)}{dot(...to(1),6,muted)}
      {label(553,43,'t = '+(.1+.1*t).toFixed(3)+' s',muted,25)}
      {label(553,94,'('+[vx,vy,vz].map(x=>fmt(x)).join(', ')+') m',blue,27)}</>}
    {arrow(...o,...p,blue,5.5)}{ball(...p,8)}
  </>
}
const sample=scene('移动采样点','能从照片恢复整条路径吗？','两个端点有实测记录，中间用直线插值。对照弯曲的候选路线。','采样进度','%',[0,1,.01,.5],[0,.5,1],
  (v,s)=>space(v,false,s),v=>result('时刻',.1+v*.1,'s',3),{format:x=>fmt(100*x),numbers:['第一帧','中间','第二帧']})
const radius=scene('改变高度','位置和方向怎样一起变？','水平坐标固定为 (3, 4) m。拖动蓝点改变高度，看看长度和竖直方向余弦。','高度 z','m',[0,12,.1,12],[0,5,12],
  (v,s)=>space(v,true,s),v=>result('距离',hypot(5,v),'m')+'，'+result('cos γ',v/hypot(v,5),'',3),
  {drag:([,y])=>(444-y)/22})
const timing=scene('移动时钟','同一条圆周，不同的快慢','两个点从右端同时逆时针出发，分别用 2 s、4 s 跑完一圈。','时刻','s',[0,4,.01,1],[0,1,2,4],
  t=><>
    {ring(359,243,165,rule,'none',6)}
    {repeat(4,i=>dot(...atAngle(359,243,165,i*PI/2),5,muted))}
    {[2,4].map((T,j)=>{
      const a=t*2*PI/T,p=atAngle(359,243,165,a),c=j?teal:blue
      return <g key={T}>{arrow(359,243,...p,c,4.5)}
        {ring(...p,j?9:16,c,j?'white':ice,4)}{tag(j?450:87,42,(j?'慢':'快')+'　周期 '+T+' s',c)}</g>
    })}
    {dot(359,243,5,ink)}{label(360,470,'累计转角　'+fmt(180*t)+'°　/　'+fmt(90*t)+'°',muted,26)}
  </>,t=>result('快点圈数',t/2)+'，'+result('慢点圈数',t/4))

const displacement=scene('移动原点','换原点会改变位移吗？','两个观察位置固定。水平拖动原点，比较位置矢量和由 A 指向 B 的位移。','原点平移','m',[0,5,.1,2],[0,2,5],
  (v,s)=>{
    const x=99+67*v,y=402
    return <>
      {axis(x,y,674,73,'x','y',49,y)}
      {line(276,325,477,325,rule,3)}{line(477,325,477,57,rule,3)}
      {arrow(x,y,276,325,teal,4)}{arrow(x,y,477,57,teal,4)}
      {arrow(276,325,477,57,blue,6)}
      {sym(248,315,'A')}{sym(508,67,'B')}{dot(x,y,7,red)}{sym(x,448,'O',red)}
      {s>1&&<>{label(372,362,'3 m',muted,26)}{label(523,203,'4 m',muted,26)}</>}
      {tag(545,46,'位置矢量',teal)}{tag(545,97,'位移',blue)}
    </>
  },()=> '位移始终向右 3 m、向上 4 m',{drag:([x])=>(x-99)/67})


const secant=(direction:boolean)=>scene('缩短间隔','割线怎样趋近切线？','固定 A，把 B 沿跑道拖向 A。间隔为零时显示理论极限，不计算零除以零。','时间间隔','s',[0,10,.01,4],[0,1,5,10],
  (t,s)=>{
    const {phi:a}=lap(t)
    const start=-PI/2, end=start+a, cx=222,cy=139,r=245
    const A=atAngle(cx,cy,r,start),B=atAngle(cx,cy,r,end)
    const slope=a/2
    return <>
      {arc(cx,cy,r,start-.5,.02,rule,5)}{arc(cx,cy,r,start,end,blue,6)}
      {line(60,384,652,384,teal,3,'10 9')}
      {line(...atAngle(...A,-103,slope),...atAngle(...A,355,slope),red,3)}
      {t>0&&arrow(...A,...B,blue,5)}{s>1&&arrow(...A,391,384,teal,5)}
      {ball(...A,8,teal)}{ball(...B,8)}{sym(A[0],425,'A',ink)}
      {t>0&&sym(B[0]+20,B[1]-23,'B',blue)}
      {tag(52,43,'切线',teal)}{tag(222,43,'割线',red)}
      {meter(561,80,'夹角',fmt(slope/deg)+'°',red,221)}
      {label(352,481,t===0?'极限　v = 5 m/s':direction?'弦长 / 弧长 = '+fmt(lap(t).chord/(5*t),5):
        '平均速度大小　'+fmt(lap(t).chord/t,4)+' m/s',ink,27)}
    </>
  },t=>t===0?'极限速度沿切线':result('割线偏角',4.5*t,'°'),
  {drag:([x,y])=>clamp(Math.atan2(x-222,y-139)*20/PI,0,10),numbers:['极限','1 s','5 s','10 s']})
const radar=scene('改变横向运动','距离变化率能给出速率吗？','保持向东 3 m/s。上下拖动速度箭头，只改变目标在南北方向的分量。','向北分量','m/s',[-5,5,.1,4],[-4,0,4],
  (v,s)=>{
    const x=337,y=248,r=35
    return <>
      {repeat(4,i=>arc(87,y,63*(i+1),-1.17,1.17,'#d7e4f5',2))}
      {compass(64,124)}
      {path('M49 230Q72 292 118 231Q87 256 49 230Z',muted,3,ice)}
      {line(82,263,82,299,muted,6)}{line(62,299,105,299,muted,6)}
      {line(87,248,337,248,muted,3,'7 6')}{label(192,226,'视线',muted,26)}
      {guide(x+3*r,y,x+3*r,y-r*v)}{guide(x,y-v*r,x+3*r,y-r*v)}
      {arrow(x,y,x+3*r,y,teal,6)}{arrow(x,y,x,y-v*r,blue,6)}
      {s>=3&&arrow(x,y,x+3*r,y-v*r,red,6)}
      {ball(x,y,8,ink)}
      {meter(603,146,'径向', '3 m/s',teal,183)}
      {meter(603,248,'向北',fmt(v)+' m/s',blue,183)}
      {s>=3&&meter(603,350,'速率',fmt(hypot(3,v))+' m/s',red,183)}
      {label(358,479,'视线方向的分量保持不变',muted,24)}
    </>
  },v=>result('速率',hypot(3,v),'m/s'),{drag:([,y])=>(248-y)/35,y:'速率 / (m/s)',fn:v=>hypot(3,v)})

export const trajectory=(t:number)=>({x:t+2,y:t*t/4+2,vx:1,vy:t/2,speed:hypot(1,t/2)})
function parabola(page:number):Instrument {
  const shift=page===31, velocity=page===16, acceleration=page===22
  const prompt=shift?'平移以后哪些量不变？':velocity?'速度方向为什么越来越陡？':acceleration?'加速度是否改变？':'沿抛物线移动质点'
  return scene('拖动质点',prompt,shift?'比较原轨迹和整体向上移动 2 m 的轨迹。在同一时刻，两点的速度和加速度都相同。':'时间以秒计，坐标以米计。拖动蓝点，观察速度和轨迹的关系。','时刻','s',[0,4,.01,3],[0,1,3,4],
    (t,s)=>{
      const a=trajectory(t), ox=82,oy=403,r=shift?42:53
      const f=(t:number,h=0):Point=>[ox+r*(t+2),oy-r*(t*t/4+2+h)]
      const [x,y]=f(t)
      const vel=velocity||acceleration||shift||page===15&&s>=2
      const l=shift?27:34
      return <>
        {axis(ox,oy,ox+6*r+44,50,'','y / m')}
        {label(ox+6*r+43,oy-17,'x / m',muted,24,'end')}
        {repeat(7,i=><>
          {line(ox+r*i,oy,ox+r*i,oy+7,muted,2)}{label(ox+r*i,oy+31,i,muted,19)}
          {i>0&&<>{line(ox-7,oy-r*i,ox,oy-r*i,muted,2)}
            {label(ox-25,oy-r*i+7,i,muted,20)}</>}
        </>)}
        {curve(v=>f(v),page===17&&s<=2?-2:0,4,rule,4)}
        {curve(v=>f(v),0,t,blue,4.5)}
        {guide(ox,y,x,y)}{guide(x,y,x,oy)}
        {shift&&s>=3&&<>
          {curve(v=>f(v,2),0,4,teal,3)}
          {arrow(x,y-r*2,x+l,y-r*2-l*a.vy,teal,4)}{dot(x,y-r*2,7,teal)}
        </>}
        {vel&&<>
          {velocity&&<>{arrow(x,y,x+l,y,blue,4)}{s>=2&&arrow(x,y,x,y-l*a.vy,muted,4)}
            {guide(x+l,y,x+l,y-l*a.vy)}{guide(x,y-l*a.vy,x+l,y-l*a.vy)}</>}
          {(!velocity||s>=3)&&arrow(x,y,x+l,y-l*a.vy,teal,5)}
          {(shift||acceleration)&&arrow(x,y,x,y-56,red,5)}
        </>}
        {ball(x,y,8)}
        {meter(578,91,'位置 / m','('+fmt(a.x)+', '+fmt(a.y)+')',blue,227)}
        {vel&&meter(578,204,'速度 / (m/s)','(1, '+fmt(a.vy)+')',teal,227)}
        {velocity&&s>=3&&meter(578,318,'速率',fmt(a.speed)+' m/s',teal,227)}
        {(shift||acceleration)&&meter(578,318,'竖直加速度','0.5 m/s²',red,227)}
        {page===17&&s>=3&&<>{dot(...f(0),7,ink)}{arrow(...f(.3),...f(.97),blue,4)}</>}
        {label(348,486,shift||acceleration?'绿色表示速度，红色表示加速度':velocity?'速度方向角　'+fmt(Math.atan(a.vy)/deg,1)+'°':'灰色为候选轨迹，蓝色为已走过的部分',muted,24)}
      </>
    },v=>velocity?result('速率',trajectory(v).speed,'m/s'):result('横坐标',trajectory(v).x,'m')+'，'+result('纵坐标',trajectory(v).y,'m'),
    {drag:horizontal(82+(shift?42:53)*2,4*(shift?42:53),0,4),fn:t=>t+2,compare:t=>t*t/4+2,y:'位置 / m',legend:['横坐标','纵坐标']})
}

// The lower end travels equal horizontal distances in equal time.
// Interpolating the angle would incorrectly accelerate it near the wall.
export const slideAngle=(progress:number)=>Math.asin((1-progress)*sin(70*deg)+progress*sin(12*deg))/deg
export const rod=(a:number)=>({x:sin(a*deg),y:cos(a*deg),ratio:Math.tan(a*deg)})
function ladder(page:number) {
  return scene('拖动杆端','两端何时一样快？','滑动 A 或 B，保持杆长不变。下端向左，夹角从墙面量起。','杆与墙夹角','°',[10,75,.1,60],[30,45,60],
    (a,s)=>{
      const o=99,bottom=420,L=294,h=rod(a),x=o+L*h.x,y=bottom-L*h.y
      const reveal=page===20||s>=4
      return <>
        {rect(o-17,42,17,390,'#cee0ef')}{rail(o-17,bottom,585)}
        {arrow(o,bottom,685,bottom,muted,3)}{arrow(o,bottom,o,27,muted,3)}
        {sym(657,395,'x',muted)}{sym(70,41,'y',muted)}{sym(66,459,'O',muted)}
        {arc(o,y,51,-PI/2,-PI/2+a*deg,red,3)}
        {sym(o+88*sin(a*deg/2),y+85*cos(a*deg/2)+8,'α',red,26)}
        {line(o,y,x,bottom,ink,15)}{line(o,y,x,bottom,'#88aad1',9)}
        {dot(x,bottom,12,blue)}{dot(o,y,12,teal)}
        {arrow(x,bottom-21,x-52,bottom-21,blue,4)}
        {(page!==18||reveal)&&arrow(o+17,y,o+17,y-52*h.ratio,teal,5)}
        {sym(56,y+9,'B',teal)}{sym(x+27,464,'A',blue)}
        {meter(555,118,'下端速率','v',blue,219)}
        {meter(555,226,'上端速率',reveal?fmt(h.ratio)+' v':'待求',teal,219)}
        {label(554,336,'α = '+fmt(a,1)+'°',red,31)}
      </>
    },(a,s)=>page===20||s>=4?result('速率比',rod(a).ratio,'',3):result('杆与墙夹角',a,'°',1),
    {drag:([x,y])=>x<129?Math.acos(clamp((420-y)/294,0,1))/deg:Math.asin(clamp((x-99)/294,0,1))/deg,
      y:'上端与下端的速率比',fn:a=>rod(a).ratio,numbers:['30°','45°','60°']})
}
const change=scene('转动末速度','两支等长箭头相减','初末速率均为 5 m/s。拖动蓝色箭头的尖端，观察红色箭头。','转过的角度','°',[0,180,1,90],[0,60,90,180],
  (a,s,j)=>{
    const cx=358,cy=321,r=194,p=atAngle(cx,cy,r,a*deg)
    return <>
      {vectorKey()}{arc(cx,cy,r,0,PI,rule,3)}
      {arc(cx,cy,59,0,a*deg,muted,2)}
      {arrow(cx,cy,cx+r,cy,teal,6)}{arrow(cx,cy,...p,blue,6)}
      {(s>1||j!==1)&&arrow(cx+r,cy,...p,red,5)}
      {dot(cx,cy,7,ink)}
      {label(cx,384,'初末速率均为 5 m/s',muted,26)}
      {(s>1||j!==1)&&label(cx,460,'速度增量大小　'+fmt(10*sin(a*deg/2))+' m/s',red,30)}
    </>
  },a=>result('增量大小',10*sin(a*deg/2),'m/s'),{drag:polar(358,321)})
export const fall=(t:number)=>({speed:10*exp(-t),y:10*(1-exp(-t))})
function damping(page:number) {
  return scene('观察衰减','还能再向下走多少？','向下为正。初速 10 m/s，衰减常量为 1 s⁻¹。比较速度、位移和剩余距离。','时间 t','s',[0,11,.01,page===26?9.21:1],[0,2.3,4.61,9.21],
    (t,s)=>{
      const a=fall(t),y=92+29*a.y,px=225+40*t,py=358-25*a.speed
      const points=[[225,358],...Array.from({length:101},(_,i)=>[225+40*t*i/100,358-250*exp(-t*i/100)]),[px,358]] as Point[]
      return <>
        {rect(58,76,87,327,'#e6f4fb',rule,18)}
        {guide(40,382,173,382,teal)}{label(104,442,'10 m',muted,24)}
        {arrow(45,y,45,y+9*a.speed,teal,4)}
        {arrow(158,y,158,y-8*a.speed,red,4)}
        {ball(101,y,16)}
        {axis(225,358,693,82,'t / s','v / (m/s)')}
        {label(196,114,10,muted,21)}{guide(225,108,676,108)}
        {repeat(6,i=><>{line(225+80*i,358,225+80*i,365,muted,2)}{label(225+80*i,389,2*i,muted,21)}</>)}
        {page!==24&&s>=2&&poly(points,mint)}
        {curve(x=>[225+40*x,358-250*exp(-x)],0,11,rule,3)}
        {curve(x=>[225+40*x,358-250*exp(-x)],0,t,teal,5)}
        {guide(px,py,px,358)}{ball(px,py,8,teal)}
        <g>{meter(508,176,'速度',fmt(a.speed,6)+' m/s',teal,274)}
          {page!==24&&meter(508,270,'下落距离',fmt(a.y,5)+' m',blue,274)}</g>
        {label(449,475,page!==24?'距极限位置还有 '+fmt(10-a.y,6)+' m':'绿色速度向下，红色加速度向上',muted,25)}
      </>
    },t=>result('速度',fall(t).speed,'m/s',5),{drag:horizontal(225,440,0,11),fn:t=>fall(t).speed,compare:t=>fall(t).y,
      y:'速度值与距离值',legend:['v / (m/s)','y / m'],numbers:['起点','1/10','1/100','万分之一']})
}

export function flight(angle:number, fraction=1, height=0) {
  const vx=20*cos(angle*deg), vy=20*sin(angle*deg)
  const tof=(vy+sqrt(vy*vy+20*height))/10, time=fraction*tof
  return {vx,vy:vy-10*time,x:vx*time,y:height+vy*time-5*time*time,time,tof,range:vx*tof}
}
function projectile(page:number) {
  const choose=page===27||page===30
  const compare=page===30
  return scene(choose?'改变抛射角':'拖动小球',choose?(compare?'从高台抛出，最佳角多大？':'哪两个角落在一起？'):'到顶点时，球会停下吗？',
    choose?(compare?'初速 20 m/s。对比等高落地与从 10 m 高台抛出的射程，分别寻找最大值。':'在同一水平面上起落。拖动角度，比较 30°、45° 和 60° 的落点。'):
      '从地面以 20 m/s、60° 斜向上抛出。沿轨迹拖动球，观察速度分量。',
    choose?'抛射角':'飞行进度',choose?'°':'%',choose?[5,85,.1,45]:[0,1,.01,.5],choose?(compare?[30,39.2,45,60]:[30,45,60]):[0,.5,1],
    (v,s)=>{
      const a=choose?v:60, z=choose?1:v, high=compare&&s>=4, h=high?10:0
      const f=flight(a,z,h),x0=69,y0=382,scale=high?9.85:12.8
      const at=(a:number,u:number,H=h):Point=>{
        const p=flight(a,u,H)
        return [x0+scale*p.x,y0-scale*p.y]
      }
      const [x,y]=at(a,z),uy=y0-h*scale,gr=flight(a)
      const l=4.6
      return <>
        {axis(x0,y0,689,62,'','y / m')}
        {label(688,363,'x / m',muted,24,'end')}
        {repeat(high?6:5,i=><>
          {line(x0+10*scale*i,y0,x0+10*scale*i,y0+7,muted,2)}
          {label(x0+10*scale*i,413,i*10,muted,21)}
        </>)}
        {repeat(high?3:2,i=><>{label(42,y0-scale*10*(i+1)+8,(i+1)*10,muted,21)}
          {guide(x0,y0-scale*10*(i+1),660,y0-scale*10*(i+1),rule)}</>)}
        {high&&<>
          {rect(55,uy,14,scale*h,rule)}{guide(69,uy,187,uy)}
          {curve(t=>at(a,t,0),0,1,teal,3)}{dot(...at(a,1,0),6,teal)}
          {tag(208,37,'地面抛出',teal)}{tag(460,37,'高台抛出',blue)}
        </>}
        {!high&&choose&&s>=2&&<>
          {curve(t=>at(90-a,t),0,1,teal,3)}
          {label(493,40,'对照角　'+fmt(90-a,1)+'°',teal,25)}</>}
        {curve(t=>at(a,t),0,1,rule,3)}
        {curve(t=>at(a,t),0,z,blue,5)}
        {choose&&<>
          {arc(x0,uy,47,0,a*deg,red,3)}
          {arrow(x0,uy,x0+l*f.vx,uy-l*20*sin(a*deg),red,4.5)}
        </>}
        {!choose&&<>
          {guide(x,y,x,y0)}{guide(x,y,x0,y)}
          {arrow(x,y,x+l*f.vx,y,teal,5)}{arrow(x,y,x,y-l*f.vy,red,5)}
          {arrow(x,y,x+l*f.vx,y-l*f.vy,blue,4)}
          {label(592,82,'vₓ = 10 m/s',teal,24)}
          {label(592,155,'vᵧ = '+fmt(f.vy,1)+' m/s',red,24)}
        </>}
        {ball(x,y,8)}
        {label(360,484,high?'地面 '+fmt(gr.range)+' m　　高台 '+fmt(f.range)+' m':choose?
          '飞行 '+fmt(f.tof)+' s　　 射程 '+fmt(f.range)+' m':'t = '+fmt(f.time)+' s　　y = '+fmt(f.y)+' m',ink,26)}
      </>
    },(v,s)=>choose?(compare&&s>=4?result('高台射程',flight(v,1,10).range,'m'):result('射程',flight(v).range,'m')):
      result('竖直速度',flight(60,v).vy,'m/s'),choose?{
        fn:a=>flight(a).range, y:'射程 / m', numbers:compare?['30°','39.2°','45°','60°']:['30°','45°','60°'],
        drag:([x,y],_,s=4)=>Math.atan2(Math.max(0,(compare&&s>=4?283.5:382)-y),Math.max(0,x-69))/deg,
        ...(compare?{compare:(a:number)=>flight(a,1,10).range,legend:['地面','高台'] as [string,string]}:{})
      }:{format:v=>fmt(100*v),numbers:['出发','最高点','落地'],drag:horizontal(69,12.8*flight(60).range)})
}

export const motion:Instrument[]=[
  arcSetting(1),passenger,bridge,earth,sample,radius,timing,displacement,
  arcSetting(9),arcSetting(10),arcSetting(11),secant(false),secant(true),radar,
  parabola(15),parabola(16),parabola(17),ladder(18),ladder(19),ladder(20),change,parabola(22),arcSetting(23),
  damping(24),damping(25),damping(26),projectile(27),projectile(28),projectile(29),projectile(30),parabola(31),
]
