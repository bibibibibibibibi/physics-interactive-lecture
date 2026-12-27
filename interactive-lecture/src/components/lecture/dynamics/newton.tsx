import {
  blue, teal, red, ink, muted, rule, mint, PI, deg, hypot, abs, sin, cos,
  arrow, ring, dot, line, guide, label, arc, curve, path, poly, repeat, rect, measure,
} from '../teaching/figures/kit'
import { type Instrument, scene, fmt, cart, horizontal, result, rail } from '../kinematics/instruments'
import {
  paper, keys, gauges, ticks, tabs, select, bench, weight, frame, movingOrigin,
  globe, bob, trolley, cord, vector,
} from './apparatus'

export function icePair(force:number) {
  return {left:-force/40,right:force/60}
}
function skater(x:number,d:number,c:string) {
  return <g transform={`translate(${x},298) scale(${d},1)`}>
    <ellipse cx="-4" cy="45" rx="77" ry="6" fill="#d2e4f6" />
    {path('M-7 -44L-22 -12L-47 25',muted,19)}
    {path('M1 -43 L27 -13 L15 25',ink,22)}
    {[-48,16].map(k=><g key={k} transform={`translate(${k} 26)`}>
      {path('M-10 9V-7H10Q11 1 28 5L29 11H-11Z',ink,3,'#f9fdff')}
      {line(-11,16,29,16,muted,3)}{line(21,16,31,13,muted,3)}
    </g>)}
    {path('M-20 -44 L-5 -109 Q1 -131 31 -119 L41 -105 L17 -41Z',ink,2.5,c)}
    {path('M-12 -64 L23 -59','white',5)}
    {line(22,-121,27,-136,'#e8ad80',21)}
    {path('M2 -147Q1 -174 31 -171Q54 -169 50 -144L56 -136L49 -134Q48 -114 29 -121L14 -128Z',ink,2,'#ffcf9d')}
    {path('M0 -143Q-6 -175 25 -178Q54 -178 54 -151L18 -151L10 -131Q0 -133 0 -143Z',ink,3,c)}
    {line(7,-153,26,-162,'white',3)}
    {dot(41,-140,2.5,ink,'none')}
    {path('M14 -102 L62 -85 L99 -109',ink,26)}
    {path('M14 -102 L62 -85 L99 -109',c,21)}
    {line(87,-101,78,-115,'white',3)}
    {path('M94 -118L101 -134Q116 -140 115 -124L115 -102L99 -98Z',ink,2.5,ink)}
  </g>
}
function skating(page:number) {
  const range=page===8
  return scene(range?'改变边界':'调节推力',range?'圈内有哪些外力？':'同一次互推，谁的加速度大？',
    range?'依次圈住甲、乙和两人。比较同一对水平力在不同系统边界下的身份。':'调节手掌之间的推力。甲 40 kg，乙 60 kg，只看接触瞬间的水平运动。',
    range?'研究对象':'推力',range?'':'N',range?[0,2,1,0]:[0,120,2,page===14?120:60],range?[0,1,2]:[0,60,120],
    (u,s,j,z)=>{
      const n=range?Math.round(u):2,f=range?120:u,a=icePair(f)
      const open=page!==1||s>2
      const showA=page===14?s>=2:page===1&&s>2
      const loose=range&&s===3&&n===2
      const shift=loose?(j?Math.min(1,z*.6):1)*100:0
      const X=245-shift,Y=475+shift*2/3
      const force=(loose&&shift>0)?0:f
      return <>
        {range?tabs(n,['单看甲','单看乙','甲和乙'],0):keys(['甲　40 kg',blue],['乙　60 kg',teal])}
        {rect(24,339,672,21,'#e2f0ff','none',8)}{line(30,342,690,342,'#95b8da',2)}
        {range&&frame(n===1?370:38,77,n===2?644:312,288,n===2?muted:n===1?teal:blue)}
        {skater(X,1,blue)}{skater(Y,-1,teal)}
        {!loose&&<>{dot(360,180,6,red)}
          {open?<><g opacity={n===1?.2:1}>{arrow(360,96,360-force*1.85,96,blue,6)}
            {label(174,134,'乙推甲',blue,22)}</g>
            <g opacity={n===0?.2:1}>{arrow(360,96,360+force*1.85,96,teal,6)}
              {label(547,134,'甲推乙',teal,22)}</g></>
            :<>{ring(360,180,15+f*.11,red,'none',2.5)}
              {label(360,91,s===1?'比较两只手受到的力':'再比较两人的加速度',ink,26)}</>}
        </>}
        {loose&&<>
          {guide(383,86,383,360,red)}{dot(383,270,8,red)}
          {label(383,113,'质心不动',red,23)}
          {arrow(X,94,X-65,94,blue)}{arrow(Y,94,Y+43.33,94,teal)}
          {label(X-26,127,'v甲',blue,22)}{label(Y+34,127,'v乙',teal,22)}
        </>}
        {range?
          gauges(['系统水平外力',n===2?'0 N':n===0?'向左 120 N':'向右 120 N',blue],['手间作用',loose?'已分开':n===2?'一对内力':'跨越边界',teal]):
          gauges(['甲　'+(showA?'加速度':'推力'),open?(showA?fmt(a.left)+' m/s²':fmt(-f)+' N'):'？',blue],
                 ['乙　'+(showA?'加速度':'推力'),open?(showA?fmt(a.right)+' m/s²':fmt(f)+' N'):'？',teal])}
      </>
    },
    (u,s)=>range?(Math.round(u)===2?'系统的水平合外力为零':Math.round(u)===1?'乙受到甲向右的推力':'甲受到乙向左的推力'):
      page===1&&s<3?'先预测，最后一页再核对':s<2?'甲、乙受到等大、反向的力':
        `甲 ${fmt(icePair(u).left)} m/s²，乙 ${fmt(icePair(u).right)} m/s²`,
    range?{...select(['甲','乙','两人'],0),atBuild:{2:2,3:2}}:
      {drag:([x])=>abs(x-360)/1.85,format:v=>fmt(v,0)})
}
const orbit=scene('缩短间隔','月球的速度改变了多少？','拖动月球，比较两处切向速度。将两支箭头移到共同起点，查看从旧箭头到新箭头的变化。',
  '转角','°',[0,90,1,55],[5,45,90],
  (u,s)=>{
    const a=deg*u,x=203+127*cos(a),y=246-127*sin(a)
    return <>
      {keys(['近似圆轨道',blue],[s<2?'近地自由落体':'平移到同一起点',teal])}
      {ring(203,246,127,rule,'none',3)}
      {globe(203,246,44)}
      {arc(203,246,127,0,a,blue,5)}
      {guide(203,246,x,y)}{guide(203,246,330,246)}
      {arrow(330,246,330,150,muted,5)}{bob(330,246,10,muted)}
      {arrow(x,y,x-96*sin(a),y-96*cos(a),blue,5)}{bob(x,y,12,blue)}
      {s===1?<>{line(544,84,544,351,rule,3,'5 8')}
        {repeat(3,i=><g opacity={.35+i*.32}>
          {dot(544,104+i*i*36,15,red)}
          {path(`M544 ${91+i*i*36}q4 -16 18 -12q-6 13 -18 12`,teal,2,teal)}
          {arrow(576,105+i*i*36,576,105+i*i*36+38*i,teal,4)}
        </g>)}{label(544,385,'等时间隔',muted,24)}</>:
        <>
          {arrow(598,287,598,132,muted,5)}
          {arrow(598,287,598-155*sin(a),287-155*cos(a),blue,5)}
          {arrow(598,132,598-155*sin(a),287-155*cos(a),red,5)}
          {label(619,114,'v₁',muted,24)}
          {label(577-155*sin(a),319-155*cos(a),'v₂',blue,24)}
          {label(485,115,'Δv',red,27)}
          {dot(598,287,6,ink)}
        </>}
      {gauges(['速率','保持不变',blue],['方向改变',fmt(u,0)+'°',teal])}
    </>
  },v=>'速度增量大小约为原速率的 '+fmt(2*sin(v*deg*.5))+' 倍',
  {drag:([x,y])=>Math.atan2(246-y,Math.max(0,x-203))/deg})
export const coast=(f:number)=>({v:4-f,x:8-f})
const coasting=scene('减小阻力','两秒后小车在哪儿？','阻力恒定，小车质量 2 kg。保持每秒四米的初速度，比较两秒后的小车和没有阻力时的参照位置。',
  '阻力','N',[0,2,.01,2],[0,1,2],(f,s)=>{
    const {x,v}=coast(f), X=72+70*x,show=s>=3||f>.02
    return <>
      {keys(['松手时',muted],['两秒后',blue],['水平阻力',red])}
      {rail(41,267,641)}
      <g opacity=".42">{trolley(72,267,muted)}</g>
      {arrow(72,166,136,166,muted)}
      {label(108,147,'4 m/s',muted,23)}
      {show?<>{trolley(X,267)}{arrow(X,156,X+v*16,156,blue)}
        {arrow(X-45,236,X-45-f*87,236,red)}{guide(X,267,X,304,blue)}
        {measure(72,X,99,fmt(x)+' m',teal,true)}</>:
        label(529,210,'会停在哪里？',blue,27)}
      {ticks(72,302,560,8,'m')}
      {gauges(['末速度',show?fmt(v)+' m/s':'？',blue],['位移',show?fmt(x)+' m':'？',teal])}
    </>
  },(f,s)=>f===0&&s<3?'撤去最后一点阻力，先预测位置':result('x(2 s)',coast(f).x,'m')+'，'+result('v',coast(f).v,'m/s'),
  {drag:([x])=>(632-x)/70,numbers:['无阻力','1 N','2 N']})
const origins=scene('移动小车','同一只球，加速度相同吗？','小车从静止开始向右加速，光滑底板上的球初始静止。上下两排分别在地面系、车厢系读出位移。',
  '时刻','s',[0,2,.01,0],[0,1,2],movingOrigin,
  (t,s)=>s<2?'球对地保持静止':'相对车向左移动 '+fmt(t*t)+' m',
  {drag:([x,y])=>Math.sqrt(Math.max(0,(y<227?x-201:360-x)/36))})

const pGraph=paper(3,16,0,0,[91,96,519,249])
const momentum=scene('沿图取点','动量每秒增加多少？','读出质量为 2 kg 的小车在各时刻的动量。比较线上任意相隔一秒的两个点。',
  '时刻','s',[0,3,.01,0],[0,1,2,3],(t,s)=>{
    const g=pGraph,p=(u:number)=>2+4*u,l=Math.min(t,2)
    return <>
      {g.grid([0,1,2,3],[0,4,8,12,16],'t / s','动量　p / (kg·m/s)')}
      {g.graph(p,blue,0,s===1?t:3)}
      {s>=2&&<>
        {poly([g.point(l,p(l)),g.point(l+1,p(l)),g.point(l+1,p(l+1))],mint,teal,2)}
        {label(g.x(l+.5),g.y(p(l))+28,'1 s',teal,23)}
        {label(g.x(l+1)+17,g.y(p(l)+2)+7,'+4',teal,25,'start')}
      </>}
      {g.cursor(t,[p(t),blue])}
      {gauges(['水平动量',fmt(p(t))+' kg·m/s',blue],['合力',s<2?'读斜率':'4 N',teal])}
    </>
  },(u,s)=>s<2?result('p',2+4*u,'kg·m/s'):'每秒增加 4 kg·m/s，合力是 4 N',{drag:pGraph.drag})
export const resolveForce=(fy:number)=>({ax:3,ay:fy/2,net:hypot(6,fy)/2})
const directions=scene('反转纵向力','大小不变，方向改变了吗？','小车质量 2 kg，向东的力保持 6 N。上下拖动纵向箭头，北为正。红色箭头是水平面内的合力。',
  '纵向力','N',[-8,8,.1,8],[-8,0,8],(f,s)=>{
    const a=resolveForce(f), X=215,Y=211,x=X+114,y=Y-f*19
    return <>
      {label(174,50,'北',muted,22)}
      {arrow(95,Y,461,Y,muted,2)}{arrow(X,380,X,32,muted,2)}
      {label(487,Y+7,'东',muted,23)}
      {guide(x,Y,x,y)}{guide(X,y,x,y)}
      {arrow(X,Y,x,Y,blue,6)}{arrow(X,Y,X,y,teal,6)}
      {s>=2&&arrow(X,Y,x,y,red,5)}
      {dot(X,Y,9,ink)}
      {label(576,93,'水平力',blue,23)}{label(576,129,'6 N',blue,28)}
      {label(576,207,'纵向力',teal,23)}{label(576,243,fmt(f)+' N',teal,28)}
      {s>=3&&label(576,335,'合力 '+fmt(a.net*2)+' N',red,23)}
      {gauges(['向东分量','3 m/s²',blue],['向北分量',fmt(a.ay)+' m/s²',teal],['加速度大小',s>=3?fmt(a.net)+' m/s²':'？',red])}
    </>
  },(v,s)=>s>=3?'加速度大小为 '+fmt(resolveForce(v).net)+' m/s²':'分别除以质量，再按矢量相加',
  {drag:([,y])=>(211-y)/19})
const bend=scene('改变切向力','刹车会让法向力消失吗？','半径 9 m，小车质量 2 kg。在 6 m/s 经过同一位置。上下拖动切向箭头，观察合力方向。',
  '切向力','N',[-8,8,.1,0],[-8,0,8],(f,s)=>{
    const x=368,y=216,h=y-f*17
    return <>
      {ring(222,y,146,'#dfe8f2','none',31)}
      {repeat(40,i=>arc(222,y,146,i*PI/20,(i+.43)*PI/20,'white',3))}
      {dot(222,y,6,ink)}{guide(x,41,x,374)}
      {cart(x,y,-90)}{vector(x+48,y,0,-107,'v',ink,0,-15)}
      {guide(x,y,222,y)}{arrow(x,y,x,h,teal,5)}
      {s>=2&&arrow(x,y,x-136,y,blue,5)}
      {s>=3&&<>{guide(x-136,y,x-136,h)}{guide(x,h,x-136,h)}{arrow(x,y,x-136,h,red,6)}</>}
      {dot(x,y,5,ink)}
      {label(567,77,'切向力',teal,24)}{label(567,118,fmt(f)+' N',teal,30)}
      {label(567,196,'向心合力',blue,24)}{label(567,237,s>=2?'8 N':'？',blue,30)}
      {label(567,321,f>0?'加速':f<0?'减速':'速率瞬时不变',ink,25)}
      {gauges(['速率变化率',fmt(f/2)+' m/s²',teal],['轨道半径','9 m',blue])}
    </>
  },(v,s)=>s>=3?result('合力大小',hypot(v,8),'N'):'比较两条互相垂直的轴',{drag:([,y])=>(216-y)/17})

const names=['支持力','相互作用','书的平衡']
const table=scene('选受力对象','另一支力画在哪里？','书静放在桌上。选中接触处的两个物体，再只保留作用在书上的两支力。单独分析书的平衡时，沿同一竖直线画出两个力。',
  '观察', '',[1,3,1,1],[1,2,3],(v,s)=>{
    const n=Math.round(v),pair=n===2,iso=n===3
    return <>
      {tabs(n,s<3?['桌对书','？','？']:names)}
      {bench(125,266,470)}
      {rect(261,199,198,66,teal,ink,9,2)}
      {rect(279,206,174,52,'#f8fcff',ink,4,2)}
      {repeat(4,i=>line(289,215+10*i,451,215+10*i,rule,2))}
      {label(232,240,'书',teal,27)}{label(90,290,'桌',muted,27)}
      {iso&&frame(238,183,248,91,teal)}
      {vector(360,iso?231:263,0,-112,'桌对书',blue,-81,0)}
      {pair&&vector(360,269,0,112,'书对桌',teal,79,-14)}
      {iso&&vector(360,231,0,112,'地球对书',red,99,6)}
      {label(360,449,iso?'同一物体　·　竖直方向平衡':pair?'两个物体　·　同一次接触':'哪两个物体发生了接触？',ink,27)}
    </>
  },v=>names[Math.round(v)-1]+'　'+['向上托书','等大反向','支持力与重力'][Math.round(v)-1],
  {...select(names),atBuild:{2:1,3:2}})
const ropeNames=['绳与重物','地球与重物','只看重物']
const hanging=scene('交换对象','哪些力可以在同一方程里相加？','上端固定的绳吊着重物。切换相互作用和受力图，注意每支力分别作用在哪个物体上。',
  '观察','',[1,3,1,1],[1,2,3],v=>{
    const n=Math.round(v)
    return <>
      {tabs(n,ropeNames)}
      {rect(264,86,192,11,muted,'none',4)}{cord(360,93,360,219)}
      {weight(360,242,'m')}
      {n===2?<>{globe(360,409,55)}
        {vector(360,245,0,72,'地球吸引重物',blue,-124,0)}
        {vector(360,410,0,-72,'重物吸引地球',teal,128,12)}</>:n===1?
        <>{vector(345,208,0,97,'物拉绳',teal,-93,0)}
          {vector(375,208,0,-97,'绳拉物',blue,94,21)}
          {label(360,422,'两支箭头为辨认而错开',muted,23)}</>:
        <>{frame(283,193,154,98)}
          {vector(360,242,0,-116,'张力',blue,-62,4)}
          {vector(360,242,0,116,'重力',red,61,1)}
          {label(360,437,'静止时　T = mg',teal,29)}</>}
    </>
  },v=>Math.round(v)===3?'可以相加，两力都作用在重物上':'分别作用在两物体上',
  {...select(ropeNames),atBuild:{2:2,3:3}})
export const liftReading=(a:number)=>2*(10+a)
const lift=scene('调节加速度','上升时，拉力一定大吗？','速度始终向上。改变电梯加速度，向上为正。比较悬挂物受到的两个力和测力计的读数。',
  '加速度','m/s²',[-4,4,.1,2],[-2,0,2],(a,s)=>{
    const t=liftReading(a),hidden=s===2&&a<0
    return <>
      {rect(153,36,342,347,'#f0f5fb',muted,16)}
      {rect(165,50,318,318,'white',rule,10)}
      {line(326,50,326,205,ink,5)}
      {rect(265,76,122,48,mint,teal,7)}
      {label(326,109,hidden?'？':fmt(t)+' N',teal,26,'middle',false)}
      {weight(326,231,'2 kg')}
      {!hidden&&vector(278,222,0,-t*4.8,'T',teal,-36,5)}
      {vector(374,222,0,96,'mg',red,40,7)}
      {vector(86,253,0,-96,'v',ink,0,-19)}
      {label(88,297,'上升',ink,23)}
      {arrow(565,214,565,214-a*33,blue,6)}{dot(565,214,6,blue)}
      {label(613,224,'a',blue,29)}
      {gauges(['运动状态',a<0?'上升减速':a>0?'上升加速':'匀速上升',blue],['重力','20 N',red],['张力',hidden?'？':fmt(t)+' N',teal])}
    </>
  },(a,s)=>s===2&&a<0?'先看加速度的方向':result('T',liftReading(a),'N'),
  {drag:([,y])=>(214-y)/33,atBuild:{2:-2,3:-2}})
const relativePlot=paper(4,10,-4,0,[86,100,504,244])
const observer=scene('换观察者','哪一个观察者读得更快？','小车对地初速度为 1 m/s，加速度为 2 m/s²。改变观察者向右的恒定速度，查看两份速度记录。',
  '观察者速度','m/s',[0,5,.05,0],[0,2,4,5],u=>{
    const g=relativePlot,f=(x:number)=>1+2*x
    return <>
      {keys(['地面记录',blue],['随车记录',teal])}
      {g.grid([0,1,2,3,4],[-4,0,4,8],'t / s','速度 / (m/s)')}
      {g.graph(f,blue)}{g.graph(x=>f(x)-u,teal,0,4,u<.2)}
      {u>.2&&<>
        {arrow(g.x(2),g.y(5),g.x(2),g.y(5-u),red,3,12)}
        {label(g.x(2)+52,g.y(5-u/2)+7,'−'+fmt(u),red,22)}
      </>}
      {gauges(['初速度（地面）','1 m/s',blue],['初速度（车内）',fmt(1-u)+' m/s',teal],['共同斜率','2 m/s²',ink])}
    </>
  },()=> '速度图线保持平行，斜率相同',{drag:([,y])=>(y-relativePlot.y(5))*14/244})
function bounce(t:number,s:number){
  const h=(u:number)=>19*u*(2-u),x=123+221*t
  return <>
    {label(37,47,'车内',teal,24,'start')}
    {rect(181,30,357,161,'#edf9f5',teal,12)}
    {guide(360,52,360,166)}
    {bob(360,163-5.55*h(t),11,teal)}
    {line(342,178,378,178,ink,5)}
    <g opacity={s===1?.15:1}>
      {label(37,251,'地面',blue,24,'start')}
      {rect(x-73,210,146,162,'#f0f5ff',blue,12)}
      {curve(u=>[123+221*u,345-5.55*h(u)],0,t,blue,4)}
      {guide(x,222,x,356)}
      {line(x-17,359,x+17,359,ink,5)}
      {bob(x,345-5.55*h(t),11,blue)}
      {rail(32,375,650)}
    </g>
    {gauges(['相对手的水平位移','0 m',teal],['球上升的高度',fmt(5*t*(2-t))+' m',blue])}
  </>
}
const inside=scene('跟随小球','球为什么落回手里？','列车向右匀速行驶。球相对车厢竖直向上抛出，初始竖直分量 10 m/s，重力加速度取 10 m/s²。两幅图的标尺独立。','时间','s',[0,2,.01,0],[0,1,2],
  bounce,t=>t===2?'球落回原处':result('竖直速度',10-10*t,'m/s'),{drag:horizontal(123,442,0,2)})

export const newton: Instrument[] = [
  skating(1),orbit,coasting,origins,momentum,directions,bend,
  skating(8),table,hanging,lift,observer,inside,skating(14),
]
