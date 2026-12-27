import {
  blue, teal, red, ink, muted, ice, mint, rule, PI, deg, sin, cos, atan, atan2, tan, abs,
  line, rect, label, repeat, arrow, block, dot, ring, arc, guide, measure,
} from '../teaching/figures/kit'
import { scene, type Instrument, fmt, result, rail, train } from '../kinematics/instruments'
import { tabs, select, keys, gauges, globe, bob, cord, incline, vector } from './apparatus'
import { g } from './solutions'

// θ > 0 means to the left of the downward vertical. The control represents
// independent equilibrium experiments. It is not an undamped transient.
export function plumb(a:number) {
  return {angle:atan(a/g)/deg,T:Math.hypot(g,a)}
}
function hanging(page:number) {
  return scene('调节加速度','向右行驶，悬球一定向左吗？',
    '取向右为正，读出每次稳定后的偏角。拖动悬球或改变加速度。正偏角在竖直线左边。各位置是不同的平衡状态。',
    '加速度','m/s²',[-8,8,.01,page===15?-5:0],[-5,0,5],
    (a,s,j,z)=>{
      const theta=plumb(a).angle
      const swinging=page===13&&s===3
      const b=swinging ? .48*Math.sin(PI*z) : theta*deg
      const dx=174*sin(b),dy=174*cos(b),x=307-dx,y=83+dy
      const predict=page===1&&s===1
      const reveal=!(page===15&&s<=2||predict)
      const accelerating=page===12?s>=2:page!==1
      return <>
        {rect(53,52,498,313,'#f0f6fa',rule,23)}
        {rect(69,80,465,249,'white',rule,12)}
        {line(72,344,532,344,blue,7)}
        {line(307,82,307,316,muted,2,'7 7')}
        {arc(307,83,142,-PI/2-.76,-PI/2+.76,rule,4)}
        {repeat(17,i=>{
          const q=(i-8)*5*deg,l=i%2===0?125:134
          return line(307+142*sin(q),83+142*cos(q),307+l*sin(q),83+l*cos(q),muted,1.7)
        })}
        {arrow(231,28,405,28,ink,4)}{label(431,37,'v',ink,26)}
        {swinging&&<>
          {arc(307,83,174,-PI/2-.48,-PI/2+.48,teal,3)}
          {[-1,1].map(sign=><g key={sign} opacity=".32">
            {line(307,83,307+sign*174*sin(.48),83+174*cos(.48),teal,3,'5 7')}
            {bob(307+sign*174*sin(.48),83+174*cos(.48),12,teal)}
          </g>)}
          {!j&&arrow(260,288,350,288,teal,4,11)}
        </>}
        {reveal?<>
          {cord(307,83,x,y)}
          {arc(307,83,71,-PI/2,-PI/2-b,red)}
          {accelerating&&!swinging&&<>
            {arrow(x,y,x+64*a/g,y-64,teal,5)}
            {arrow(x,y,x,y+64,red,5)}
            {(page!==12||s>=3)&&arrow(x,y,x-64*a/g,y,blue,5,12)}
          </>}
          {bob(x,y,14,swinging?red:teal)}</>:
          <>{label(246,247,'？',ink,31)}{label(364,247,'？',ink,31)}</>}
        {dot(307,83,7,ink)}
        {label(617,120,'a',blue,28)}
        {!swinging&&!predict&&arrow(616,178,616+9*a,178,blue,5,14)}
        {dot(616,178,5,blue)}
        {label(617,233,swinging||predict?'？':fmt(a),blue,26)}
        {label(617,265,'m/s²',blue,22)}
        {gauges(['列车状态',swinging||predict?'待判断':a<0?'刹车':a>0?'提速':'匀速',ink],['悬球位置',swinging?'摆动中':!reveal?'？':theta>0?'左偏':theta<0?'右偏':'竖直',teal],
          ['稳定偏角',!reveal||swinging?'？':fmt(theta,1)+'°',red])}
      </>
    },(a,s)=>page===1&&s===1?'速度向右，还缺哪个条件？':page===13&&s===3?'摆动经过竖直位置　·　能判断加速度吗？':page===15&&s<3?'先给惯性力画箭头':'稳定偏角 '+fmt(plumb(a).angle,1)+'°，向左为正',
    {drag:([x,y])=>g*(307-x)/Math.max(1,y-83),atBuild:page===13?{1:5,2:5,3:0,4:5}:page===15?{2:-5,3:-5,4:5}:{2:5,3:5},numbers:['刹车','匀速','提速']})
}
export const platform=(page:number,t:number)=>{
  const X=page===2?0:page===3?2*t:t*t
  return {X,relative:6-X,v:page===2?0:page===3?-2:-2*t}
}
function station(page:number) {
  const fixed=page===2,hi=page===4?3:fixed?2:4
  return scene('对照两把尺','哪一个原点在移动？',
    fixed?'沿时间轴移动，箱子相对站台的位置固定。把受力图与相同时间间隔的位置读数相互核对。':
    page===3?'列车每秒向右移动两米。在任意时刻，先读站台坐标，再减去列车原点的位置。':
      '列车从静止向右加速，箱子在站台上。下排以车为参照读箱子的位置。每秒位置改变量是否一样？',
    '时间','s',[0,hi,.01,0],page===4?[0,1,2,3]:fixed?[0,1,2]:[0,2,3,4],
    (t,s)=>{
      const {X,relative}=platform(page,t)
      const left=83,car=left+54*X,box=left+54*6
      return <>
        {label(42,47,'站台　·　向右为正',blue,24,'start')}
        {line(left,179,641,179,muted,3)}
        {repeat(11,i=><>
          {line(left+54*i,179,left+54*i,188,muted,2)}
          {label(left+54*i,213,String(i),muted,20)}
        </>)}
        {label(667,191,'m',muted,21)}
        {block(box,149,67,57,'A')}
        {guide(left,88,left,178)}
        {fixed?<>
          {measure(left,box,87,'6 m',blue)}
          {s>=2&&<>
            {vector(518,304,0,-62,'N',teal,40,6)}
            {vector(518,304,0,62,'mg',red,48,8)}
            {dot(518,304,8,ink)}{label(487,313,'A',ink,24)}
          </>}
          {label(249,314,'站台时钟　'+fmt(t)+' s',ink,27)}
        </>:<>
          {line(car,74,car,113,teal,3,'6 8')}{line(car,abs(relative)>.68?114:180,car,180,teal,3,'6 8')}
          {dot(car,88,8,teal)}
          {label(car+16,94,'O′',teal,22,'start')}
          {guide(277,242,277,360,teal)}
          {rail(48,358,624)}
          <g transform="translate(88 105) scale(.68)">{train(373,373,190)}</g>
          {block(277+54*relative,252,54,42,'A',blue,ice)}
          {dot(277,302,5,teal)}
          {label(83,327,'车上看',teal,23)}
          {s>1&&abs(relative)>1&&measure(277,277+54*relative,222,'',teal)}
        </>}
        {gauges(['地面读数','6 m',blue],fixed?['水平合力','0 N',red]:['车上读数',fmt(relative)+' m',teal])}
      </>
    },t=>fixed?'两秒内，位移为零':'相对位置 '+fmt(platform(page,t).relative)+' m，速度 '+fmt(platform(page,t).v)+' m/s',
    {drag:([x])=>page===4?sqrtDistance(x):fixed?(x-72)/285:(x-83)/108})
}
const sqrtDistance=(x:number)=>Math.sqrt(Math.max(0,(x-83)/54))
export const surfaceAcceleration=(latitude:number)=>7.29e-5**2*6.37e6*cos(latitude*deg)
const earth=scene('改变纬度','自转加速度指向地心吗？','由赤道向北拖动地面上的点。蓝线表示到转轴的距离。加速度指向自转轴，地球近似为球体。',
  '纬度','°',[0,90,.1,0],[0,30,60,90],u=>{
    const x=249+141*cos(u*deg),y=227-141*sin(u*deg)
    return <>
      {globe(249,227,141)}{line(249,45,249,377,ink,3)}
      {label(249,35,'自转轴',ink,24)}
      {line(249,227,x,y,muted,2,'6 5')}
      {arc(249,227,49,0,u*deg,blue,3)}
      {line(249,y,x,y,blue,4)}
      {arrow(x,y-11,249,y-11,red,5)}
      {dot(x,y,8,blue)}
      {label(552,134,'距自转轴',muted,23)}
      {label(552,183,fmt(cos(u*deg),3)+' R',blue,28)}
      {label(552,262,'向心加速度',muted,23)}
      {label(552,307,fmt(surfaceAcceleration(u),4)+' m/s²',red,25)}
      {label(357,448,'约占重力加速度的 '+fmt(surfaceAcceleration(u)/9.8*100,3)+'%',ink,26)}
    </>
  },v=>v===90?'极点在地轴上':result('向心加速度',surfaceAcceleration(v),'m/s²',4),
  {drag:([x,y])=>atan2(227-y,Math.max(0,x-249))/deg})
const translate=scene('移动原点','两段位移怎样接在一起？','车厢原点做匀加速平动。拖动它，比较从地面原点直接量的位移和两段位移之和。两组坐标轴始终平行。','时刻','s',
  [0,2,.01,0],[0,1,2],(t,s)=>{
    const x=164+84*t*t
    return <>
      {keys(['对地位置',blue],['车的位置',teal],['相对位置',red])}
      {[89,x].map((X,i)=><g key={i}>
        {arrow(X,325,X+109,325,muted,2,12)}{arrow(X,325,X,175,muted,2,12)}
        {label(X,361,i?'O′':'O',ink,27)}
      </g>)}
      {arrow(89,325,591,116,blue,5)}{arrow(89,325,x,325,teal,6)}
      {arrow(x,325,591,116,red,5)}
      {dot(89,325,6,ink)}{dot(x,325,6,ink)}{bob(591,116,13)}
      {label(633,124,'P',ink,27)}
      {label(307,194,'r',blue,26)}{label((x+89)/2,305,'R',teal,26)}
      {label((x+591)/2+30,241,'r′',red,26)}
      {label(360,443,s===1?'位置相加':s===2?'速度相加　·　共用时间':'加速度相加　·　坐标轴平行',ink,27)}
    </>
  },(_t,s)=>s===1?'首尾相接后是同一支位置矢量':s===2?'对地速度 = 参考系速度 + 相对速度':'对地加速度 = 参考系加速度 + 相对加速度',
  {drag:([x])=>Math.sqrt(Math.max(0,(x-164)/84))})
const free=scene('反转加速度','惯性力跟着谁改变方向？','一千克小球在水平光滑底板上。水平拖动车厢加速度箭头，取向右为正。只比较还没有碰到车壁的时刻。',
  '车的加速度','m/s²',[-4,4,.01,0],[-2,0,2],(v,s)=>{
    return <>
      {label(167,54,'地面系',blue,26)}
      {label(533,54,'车厢系',teal,26)}
      {repeat(2,i=>{
        const x=175+i*365
        return <>
          {rect(x-146,138,295,206,ice,muted,12)}
          {rect(x-136,151,275,172,'white','none',6)}
          {line(x-145,325,x+145,325,teal,6)}
          {arrow(x,111,x+34*v,111,blue,6)}
          {dot(x,111,6,blue)}
          {bob(x,295,25)}
          {i===1&&s>=3&&arrow(x,258,x-34*v,258,red,6)}
          {label(x,209,i===0?'真实水平力为零':s>=3?'平动惯性力':'补哪一项？',i===0?muted:red,22)}
        </>
      })}
      {gauges(['对地加速度','0 m/s²',blue],['相对加速度',s>=3?fmt(-v)+' m/s²':'？',red])}
    </>
  },(v,s)=>s<3?'原点加速度 '+fmt(v)+' m/s²':result('车厢系惯性力',-v,'N'),{drag:([x,y])=>{
    const center=x>360?540:175
    return (x-center)/34*(center===540&&y>206?-1:1)
  },atBuild:{2:2,3:2,4:-2}})
const objects=['底板与球','惯性力','左壁与球']
const reaction=scene('检查另一端','每支箭头都能找到施力者吗？','小球与车厢之间可能出现两种接触。把每一种接触的两个力分开画，再比较随车系引入的惯性力。',
  '观察','',[1,3,1,1],[1,2,3],v=>{
    const n=Math.round(v),wall=n===3,x=wall?214:369
    return <>
      {tabs(v,objects)}
      {rect(130,126,44,207,rule,muted,6)}
      {rect(130,327,458,22,rule,muted,4)}
      {bob(x,286,39)}
      {n===1?<>{vector(x,324,0,-95,'板托球',teal,-74,-6)}
        {vector(x,330,0,95,'球压板',blue,74,3)}</>:n===2?<>{arrow(x,232,x-153,232,red)}
        {label(x-85,200,'惯性力',red,26)}{label(401,146,'车向右加速',muted,23)}</>:
        <>{vector(177,286,133,0,'壁推球',teal,63,6)}
          {arrow(174,286,41,286,blue,5)}{label(85,272,'球压壁',blue,23)}</>}
      {label(360,470,n===2?'没有施力物体，也没有反作用力':'同一次接触，分别画在两个物体上',ink,25)}
    </>
  },v=>Math.round(v)===2?'来自车厢的加速度':'一对作用力与反作用力',
  {...select(objects),atBuild:{2:2,3:3}})


export function rampState(alpha:number,A:number=g*tan(alpha*deg)) {
  const c=cos(alpha*deg),s=sin(alpha*deg)
  return {A,N:g*c+A*s,up:A*c-g*s}
}
function wedge(page:number) {
  const ground=page===10,relative=page===11
  return scene(ground?'改变倾角':'向左加速',ground?'支持力一定比重力小吗？':'木块会沿哪个方向滑动？',
    ground?'木块质量 1 kg。改变倾角，自动调节向左加速度，让木块与斜面一起平动。看支持力的两个分量。':
      '光滑斜面向右升高 30°，木块质量 1 kg。调节斜面向左的加速度，观察从相对静止释放的瞬间。',
    ground?'倾角':'向左加速度',ground?'°':'m/s²',ground?[5,45,.1,30]:[0,8,.0001,0],
    ground?[15,30,45]:[0,3,5.7735,8],(v,s)=>{
      const u=ground?v:30,a=u*deg
      const {N,A,up}=ground?rampState(u):rampState(u,v)
      const x=80+226*cos(a)-26*sin(a),y=370-226*sin(a)-26*cos(a)
      const H=8.4,Nx=-N*sin(a)*H,Ny=-N*cos(a)*H
      const balanced=abs(up)<.00001
      return <>
        {label(44,43,relative?'斜面系':'地面系',ink,25,'start')}
        {arrow(376,59,376-20*A,59,blue,5)}
        {dot(376,59,5,blue)}
        {incline(80,370,415,a)}
        <g transform={`translate(${x} ${y}) rotate(${-u})`}>{block(0,0,81,51,'')}</g>
        {arrow(x,y,x+Nx,y+Ny,teal,5)}
        {arrow(x,y,x,y+g*H,red,5)}
        {dot(x,y,6,ink)}
        {ground&&s>=2&&<>
          {guide(x+Nx,y+Ny,x,y+Ny)}{arrow(x,y,x,y+Ny,teal,3,12)}
          {s>=3&&<>{guide(x+Nx,y+Ny,x+Nx,y)}{arrow(x,y,x+Nx,y,blue,3,11)}</>}
        </>}
        {relative&&<>
          {arrow(x,y,x+A*H,y,blue,5)}
          {arrow(525,199,525,199+H*g,red,5)}
          {arrow(525,199+H*g,525+H*A,199+H*g,blue,5)}
          {arrow(525+H*A,199+H*g,525+H*A+Nx,199+H*g+Ny,teal,5)}
          {dot(525,199,4,ink)}
          {label(563,139,balanced?'首尾闭合':'尚有缺口',balanced?teal:red,23)}
        </>}
        {!relative&&<>
          {label(578,117,'支持力',teal,24)}
          {label(578,160,fmt(N)+' N',teal,27)}
          {label(578,231,'重力',red,24)}{label(578,271,'10 N',red,27)}
        </>}
        {gauges(['斜面倾角',fmt(u)+'°',teal],
          ['向左加速度',fmt(A)+' m/s²',blue],['相对斜面',balanced?'静止':up<0?'下滑':'上滑',balanced?teal:red])}
      </>
    },v=>{
      const r=ground?rampState(v):rampState(30,v)
      return result('支持力',r.N,'N')+'，'+result('沿面相对加速度',r.up,'m/s²')
    },{drag:ground?([x,y])=>atan2(370-y,Math.max(0,x-80))/deg:([x])=>(376-x)/20,
      atBuild:ground?{2:30,3:45,4:30}:{2:3,3:5.7735,4:5.7735},
      ...(ground?{}:{format:(v:number)=>fmt(v,3),numbers:['静止','3','平衡','8']})})
}
const turntable=scene('转动圆台','同一物块，为什么一边画一支力，另一边画两支力？','两边都是俯视图。物块相对转台不动。左侧站在地面上看，右侧与转台一起转，竖直力未画出。',
  '转角','°',[0,360,1,0],[0,90,180,270],(v,s)=>{
    return <>
      {keys(['地面系',blue],['转台系',teal])}
      {repeat(2,i=>{
        const X=180+i*356,Y=226,a=i?0:v*deg,x=X+85*cos(a),y=Y-85*sin(a)
        return <g opacity={i===1&&s<2?.24:1}>
          {ring(X,Y,147,rule,i?mint:ice)}
          {repeat(12,j=>line(X+132*cos(a+j*PI/6),Y-132*sin(a+j*PI/6),X+145*cos(a+j*PI/6),Y-145*sin(a+j*PI/6),muted,2))}
          {ring(X,Y,85,rule,'none',2)}
          {line(X,Y,x,y,ink,3)}
          {dot(X,Y,7,ink)}
          <g transform={`translate(${x} ${y}) rotate(${i?0:-v})`}>{block(0,0,34,34,'',ink,'white')}</g>
          {arrow(x,y,x-65*cos(a),y+65*sin(a),blue,5)}
          {i===1&&arrow(x,y,x+65,y,red,5)}
          {label(X,434,i?'张力与离心惯性力':'绳的张力',i?teal:blue,25)}
          {label(X,473,i?'计入惯性力后平衡':'合力指向轴心',ink,23)}
        </g>
      })}
    </>
  },(_v,s)=>s===1?'地面系　向心力由绳提供':'转台系　相对静止时两力平衡',
  {drag:([x,y])=>(360+atan2(226-y,x-180)/deg)%360,atBuild:{2:180}})
export const frames: Instrument[] = [
  hanging(1),station(2),station(3),station(4),earth,translate,free,reaction,wedge(9),wedge(10),wedge(11),
  hanging(12),hanging(13),turntable,hanging(15),
]
