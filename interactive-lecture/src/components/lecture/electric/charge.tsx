import { blue, teal, red, ink, muted, ice, mint, rule, cos, sin, deg, clamp, dot, ring, line, guide, label, rect, repeat } from '../teaching/figures/kit'
import { type Instrument, scene, horizontal, fmt, result } from '../kinematics/instruments'
import { paper, gauges, keys, ticks, frame } from '../dynamics/apparatus'
import { ion, sign, ruler, span, axis } from './electrodes'

export function forces(x:number) {
  // cm, nC, µN. Classroom rounding k = 9 × 10⁹.
  const left=360/x**2, right=90/(3-x)**2
  return {left,right,total:left-right,work:900*(4/1.5+1/1.5-4/x-1/(3-x))}
}
function balance(page:number) {
  return scene('移动试探电荷','两支力能相互抵消吗？','两端固定，试探电荷量的大小为 1 nC。','位置 x','cm',
    [1.2,2.4,.05,1.5],[1.5,1.8,2,2.3],(x,s)=>{
      const {left,right,total,work}=forces(x), a=90+180*x, hide=page===1&&s===1
      const v=page===11&&s===4?-1:1, energy=page===2&&s>1
      return <>{keys(['左端施力',red],['右端施力',blue],['合力',teal])}
        {axis(231)}{ticks(90,321,540,6,'cm',0,.5)}
        {label(90,180,'+4 nC',red)}{ion(90,231,1,26)}
        {label(630,180,'+1 nC',red)}{ion(630,231,1)}
        {guide(a,84,a,321)}{ion(a,231,v,17)}
        {energy&&<>{guide(360,202,360,321)}{span(360,288,a-360,0,ink)}</>}
        {!hide&&<>{span(a,103,left*v*.79,0,red)}{span(a,141,-right*v*.79,0,blue)}{span(a,180,total*v*.79,0)}</>}
        {gauges(['左距',fmt(x)+' cm',red],['右距',fmt(3-x)+' cm',blue],
          energy?['从中点做功',fmt(work)+' nJ',teal]:hide?['比较','向哪边？',ink]:['合力分量',sign(total*v)+' μN',teal])}</>
    },(x,s)=>page===1&&s===1?result('x',x,'cm'):page===2&&s>1?result('W',forces(x).work,'nJ'):result('Fₓ',forces(x).total*(page===11&&s===4?-1:1),'μN'),
    {drag:horizontal(90,540,0,3)})
}
function sample(cx:number,q:number) {
  return <>{rect(cx-108,109,216,224,ice,rule,20)}
    {repeat(8,i=>ion(cx-72+48*(i%4),146+43*Math.floor(i/4),1,13))}
    {repeat(8-q,i=>ion(cx-72+48*(i%4),228+40*Math.floor(i/4),-1,13))}</>
}
const counts=paper(4,4,-4,-4,[358,100,251,222])
const norm=paper(4,1,0,1,[102,98,490,235])
const ratio=(r:number)=>.5*((r/(r-.5))**2+(r/(r+.5))**2)
const mag=(x:number)=>2*cos(x*deg/2)
const pairX=(x:number)=>82+x*45
export const charge:Instrument[]=[
  balance(1),balance(2),
  scene('转移电子','电荷可以连续改变吗？','红色代表正电荷，蓝色代表电子。','失去电子数','',[-4,4,1,0],[-3,0,1,3],v=><>
    {keys(['物体内的电荷',ink],['允许的净电荷',teal])}{sample(157,v)}
    {counts.grid([-4,-2,0,2,4],[-4,0,4],'N','q / e')}
    {repeat(9,i=>dot(...counts.point(i-4,i-4),i-4===v?11:6,i-4===v?teal:rule))}
    {gauges(['正电荷','+8e',red],['负电荷','−'+(8-v)+'e',blue],['净电荷',sign(v)+'e',teal])}
  </>,v=>'q / e = '+sign(v),{drag:counts.drag,discrete:true}),
  scene('调节电荷量','多少个电子才看得见？','每个满格约合十亿个元电荷。','电量大小','nC',[.1,2,.05,1],[.1,.5,1,2],(v,s)=><>
    {keys(['宏观读数',blue],['十亿个元电荷 / 格',teal])}
    {label(360,127,fmt(v)+' nC',blue,37)}
    {rect(70,157,580,14,ice)}{rect(70,157,290*v,14,blue)}{dot(70+290*v,164,11,blue)}
    {repeat(13,i=><>{rect(72+i*45,235,35,84,mint,'none',5)}
      {rect(72+i*45,319-84*clamp(6.24*v-i,0,1),35,84*clamp(6.24*v-i,0,1),teal,'none',5)}</>)}
    {gauges(['换算系数','1 nC ≈ 62.4 亿 e',blue],['电子数',s>1?'约 '+fmt(v*62.4)+' 亿':'试估算',teal])}
  </>,v=>result('N',62.4*v,'亿'),{drag:horizontal(70,580,0,2)}),
  scene('在两物体间移送电子','哪些量相加才守恒？','只允许电子跨过两个物体间的边界。','向右转移数','',[-4,4,1,0],[-2,0,2,3],v=><>
    {keys(['玻璃棒 A',ink],['封闭系统',teal],['材料 B',ink])}{frame(49,74,622,294,teal)}
    {sample(183,v)}{sample(537,-v)}{span(360-12*v,215,24*v,0,blue)}{label(360,180,'电子',blue,22)}
    {gauges(['左侧',sign(v)+'e'],['右侧',sign(-v)+'e'],['合计','0',teal])}
  </>,v=>'A 与 B　'+sign(v)+'e，'+sign(-v)+'e',{discrete:true,drag:horizontal(170,380,-4,4)}),
  scene('拖动观察点','距离多远才可以忽略间距？','观察点在两电荷连线右侧。末步改变右端符号。','距中点 r','cm',[2,12,.5,2],[2,4,8,12],(r,s)=><>
    {keys(['实际分布',ink],['集中到中点',muted])}
    {line(59,155,653,155,rule)}{ion(pairX(-.5),155,1,15)}{ion(pairX(.5),155,s===3?-1:1,15)}
    {line(59,289,653,289,rule)}{ion(82,289,s===3?0:1,20)}
    {guide(pairX(r),104,pairX(r),321,teal)}{dot(pairX(r),155,9,teal)}{dot(pairX(r),289,9,teal)}
    {label(pairX(r),96,'P',teal)}{ruler(82,355,pairX(r),fmt(r)+' cm')}
    {gauges(['左端至 P',fmt(r+.5)+' cm'],['右端至 P',fmt(r-.5)+' cm'],s===3?['实际场','向左',teal]:['场强比',fmt(ratio(r),4),teal])}
  </>,(r,s)=>s===3?'集中模型给出零场':result('比值',ratio(r),'',4),{drag:horizontal(82,540,0,12)}),
  scene('改变间距','距离加倍时力怎样变？','观察同一对电荷之间的相互作用。','距离','cm',[2,6,.1,3],[2,3,4,6],r=>{
    const x=94+84*r,f=270/r**2
    return <>{keys(['+1 nC',red],['−3 nC',blue])}{ruler(94,115,x,fmt(r)+' cm')}
      {line(94,218,x,218,rule)}{ion(94,218,1)}{ion(x,218,-1,26)}
      {span(94,166,f*1.92,0,red)}{span(x,274,-f*1.92,0,blue)}
      {ticks(94,321,504,6,'cm')}{guide(x,245,x,321)}
      {gauges(['左侧受力',sign(f)+' μN',red],['右侧受力',sign(-f)+' μN',blue])}</>
  },r=>result('F',270/r**2,'μN'),{drag:horizontal(94,504,0,6)}),
  scene('改变右边电荷','参考方向会随正负号改变吗？','固定左端带正电，水平向右为正。','右端电量','nC',[-3,3,.25,1],[-3,-1,0,3],(v,s)=><>
    {keys(['从 1 到 2',ink],['受力',teal])}{span(178,127,105,0,ink)}{s>=3&&span(542,127,-105,0,ink)}
    {axis(219)}{ion(178,219,1)}{ion(542,219,v)}{label(178,178,'1')}{label(542,178,'2')}
    {s>=2&&span(542,285,v*45,0)}{s>=3&&span(178,285,-v*45,0)}
    {gauges(['参考方向','向右',ink],['电量乘积',v===0?'零':v>0?'正':'负',blue],['2 的受力',s<2?'先判断':v===0?'零':v>0?'向右':'向左',teal])}
  </>,v=>'q₂ = '+sign(v)+' nC',{drag:horizontal(160,400,-3,3)}),
  scene('转动第二个场源','合力怎样随夹角改变？','两个场源在同一圆周上，两支力从圆心出发。','夹角','°',[40,180,1,180],[60,90,120,180],(v,s)=>{
    const a=v*deg,b=104*cos(a),c=104*sin(a)
    return <>{keys(['力一',blue],['力二',red],['合力',teal])}
      {ring(348,223,137,rule)}{ion(211,223,1,16)}{ion(348-137*cos(a),223+137*sin(a),1,16)}
      {guide(211,223,348,223)}{guide(348-137*cos(a),223+137*sin(a),348,223)}
      {span(348,223,104,0,blue)}{span(348,223,b,c,red)}
      {s===3&&<>{guide(452,223,452+b,223-c)}{guide(348+b,223-c,452+b,223-c)}{span(348,223,104+b,c)}</>}
      {ion(348,223,1,10)}
      {gauges(['两力夹角',fmt(v)+'°'],['合力大小',s===3?fmt(mag(v))+' F':'先作图',teal])}</>
  },(v,s)=>s===3?result('合力',mag(v),'F'):result('夹角',v,'°'),
  {drag:([x,y])=>Math.atan2(Math.max(0,y-223),348-x)/deg}),
  scene('增大粒子间距','两力之比与间距有关吗？','两条曲线都以各自在 1 nm 处的力为单位。','间距','nm',[1,4,.05,1],[1,2,3,4],v=><>
    {keys(['静电力',blue],['引力 · 虚线',red])}
    {norm.grid([1,2,3,4],[0,.5,1],'nm','相对大小')}
    {norm.graph(x=>1/x**2)}{norm.graph(x=>1/x**2,red,1,4,true)}{norm.cursor(v,[1/v**2,teal])}
    {gauges(['静电力 / 初值',fmt(1/v**2,4)],['引力 / 初值',fmt(1/v**2,4),red])}
  </>,v=>result('相对大小',1/v**2,'',4),{drag:norm.drag}),
  balance(11),
  scene('沿横轴移动','大小相等的交点是否一定平衡？','前两步看两电荷之间，最后看右端外侧。','位置 x','cm',[1.5,6,.05,2],[1.5,2,4,6],(x,s)=>{
    const outer=x>3, g=paper(6,165,0,1.5,[102,106,492,225])
    const a=x,{left,right}=forces(a), gap=Math.sqrt(90/165)
    return <>{keys(['左端 +4q',red],[s>1?'右端 −q':'右端 +q',blue])}
      {g.grid([1.5,2,3,4,5,6],[0,25,90,160],'cm','力的大小 / μN')}
      {g.graph(u=>forces(u).left,red)}{g.graph(u=>forces(u).right,blue,1.5,3-gap)}{g.graph(u=>forces(u).right,blue,3+gap,6)}{guide(g.x(3),106,g.x(3),331,muted)}{label(g.x(3),92,'源点',muted,20)}
      {g.cursor(a,[left,red])}{right<=165&&dot(...g.point(x,right),7,blue)}
      {gauges(['向右',fmt(left)+' μN',red],[x===3?'源点':(outer===(s===1))?'向右':'向左',x===3?'无定义':fmt(right)+' μN',blue])}</>
  },(x,s)=>x===3?'源点处无定义':result('合力',forces(x).left+Math.sign(x-3)*(s===1?1:-1)*forces(x).right,'μN'),
  {drag:horizontal(102,492,1.5,6)}),
]
