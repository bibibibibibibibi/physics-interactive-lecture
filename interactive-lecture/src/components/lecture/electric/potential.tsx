import { blue, teal, red, ink, muted, ice, mint, rule, hypot, dot, line, guide, label, rect, repeat } from '../teaching/figures/kit'
import { type Instrument, scene, horizontal, fmt, result } from '../kinematics/instruments'
import { paper, gauges, keys, ticks } from '../dynamics/apparatus'
import { ion, sign, ruler, span, axis } from './electrodes'

export function midpoint(x:number) {
  // x in cm. Potentials in V and fields in N/C.
  const a=898.76/(10+x),b=-898.76/(10-x)
  return {a,b,V:a+b,E:100*(a/(10+x)-b/(10-x))}
}
export const ringV=(x:number)=>18/hypot(.30,x)
export const diskV=(x:number,R=1)=>R*R/(hypot(x,R)+Math.abs(x))
const volts=paper(6,180,-180,-6,[109,104,492,226])
const decay=paper(6,9,0,1,[103,111,488,217])
const logs=paper(16,1,0,1,[99,104,505,217])
const axial=paper(.6,70,0,-.6,[101,110,489,219])
const scan={drag:horizontal(112,484,-6,6)}
function dipoleView(first:boolean) {
  return scene('沿两电荷连线移动','零电势处有哪些力？','取无穷远为零势。左右两源相距 20 cm。','坐标 x','cm',[-6,6,.1,0],[-4,0,4],(v,s)=>{
    const x=360+27*v,{a,b,V,E}=midpoint(v), show=first?s===2:s===3
    return <>{keys(['正源',red],['负源',blue],['场点',teal])}
      {axis(220)}{ion(90,220,1)}{ion(630,220,-1)}{guide(x,92,x,316)}
      {show&&<>{span(x,123,204*a*a/(a*a+b*b),0,red)}{span(x,163,204*b*b/(a*a+b*b),0,blue)}{label(103,109,'相对长度',muted,20)}</>}
      {dot(x,220,10,teal)}{ticks(90,315,540,4,'cm',-10,5)}
      {first?gauges(['电势',sign(V)+' V',teal],['向右的场',!show?'先预测':fmt(E,0)+' N/C',ink]):
        gauges(['正源',sign(a)+' V',red],['负源',sign(b)+' V',blue],['合电势',sign(V)+' V',teal])}</>
  },(x,s)=>!first&&s===3?result('Eₓ',midpoint(x).E,'N/C',0):result('V',midpoint(x).V,'V'),{drag:horizontal(90,540,-10,10)})
}
function probe(table:boolean) {
  return scene('更换探针','哪些量随电荷量改变？',table?'同一场点，约定相同参考点。':'A 到 B 的电势差固定为六伏。','电量','nC',[-2,2,.1,1],[-2,0,1,2],(v,s)=><>
    {keys(['场的性质',ink],['与探针有关',teal])}
    {table?<>
      {repeat(2,i=><>{rect(66,106+118*i,236,95,ice,'none',12)}{rect(404,106+118*i,250,95,mint,'none',12)}
        {span(315,151+118*i,75,0,muted)}{label(185,160+118*i,i?'V = 6 V':'Eₓ = 2 V/m',ink,24)}
        {label(529,160+118*i,i?'势能 '+sign(v*6)+' nJ':'力 '+sign(v*2)+' nN',teal,24)}</>)}
    </>:<>
      {line(122,112,122,320,ink)}{line(602,112,602,320,ink)}
      {label(122,94,'A · 6 V',ink)}{label(602,94,'B · 0 V',ink)}{span(141,290,434,0,muted)}
      {ion(360,196,v)}{span(360,244,v*92,0,teal)}
    </>}
    {gauges([table?'位置与参考点':'A 到 B',table?'不变':'6 V',ink],[table?'电荷量':'静电力功',table?sign(v)+' nC':s<3&&v<0?'先计算':sign(6*v)+' nJ',teal])}
  </>,v=>result('q₀',v,'nC'),{drag:horizontal(136,448,-2,2)})
}
export const potential:Instrument[]=[
  dipoleView(true),probe(false),
  scene('串联电池','电量改变后功会怎样？','同向串联，每节电池的标称电压为 1.5 V。','节数','',[1,8,1,1],[1,2,4,8],(v,s)=><>
    {keys(['低电势端',blue],['高电势端',red])}{line(47,233,46+78*v,233,rule)}
    {repeat(v,i=><>{rect(54+78*i,199,62,68,ice,blue,8)}{rect(103+78*i,200,13,66,red,'none',6)}
      {label(81+78*i,243,i+1,ink,23)}{line(116+78*i,233,121+78*i,233,red,12)}</>)}
    {label(58,161,'−',blue,33)}{label(37+78*v,161,'+',red,33)}
    {ruler(54,323,37+78*v,fmt(v*1.5)+' V')}
    {gauges(['通过电量',s===3?'2 C':'1 C'],['电场力功',fmt(v*(s===3?3:1.5))+' J',teal])}
  </>,v=>result('电压',v*1.5,'V'),{discrete:true,drag:horizontal(37,624,0,8)}),
  scene('改变起始半径','越往外，剩余面积怎样变？','取 k 约为 9 × 10⁹，图外从 6 米到无穷远仍贡献 1.5 V。','距离','m',[1,4,.05,1],[1,2,3,4],r=><>
    {keys(['径向场',blue],['积分区域',teal])}
    {decay.grid([1,2,3,4,5,6],[0,3,6,9],'m','径向场 / (V/m)')}
    {decay.area(x=>9/x**2,r,6,mint)}{decay.graph(x=>9/x**2)}{decay.cursor(r,[9/r**2,teal])}
    {gauges(['图内面积',fmt(9/r-1.5)+' V',teal],['图外尾项','1.5 V',ink],['电势',fmt(9/r)+' V'])}
  </>,r=>result('V',9/r,'V'),{drag:decay.drag}),
  dipoleView(false),
  scene('增大积分上限','两个积分都收敛吗？','起点场强与参考距离均归一化，比较两种衰减的累计面积。','r / r₀','',[1,16,.1,1],[1,2,4,16],v=><>
    {keys(['点电荷 · 平方反比',blue],['直线 · 一次方反比',teal])}
    {logs.grid([1,2,4,8,12,16],[0,.5,1],'r/r₀','相对场强')}
    {logs.area(x=>1/x,1,v,mint)}{logs.area(x=>1/x**2,1,v,ice)}{logs.graph(x=>1/x,teal)}{logs.graph(x=>1/x**2)}
    {logs.cursor(v,[1/v,teal],[1/v**2,blue])}
    {gauges(['点电荷积分',fmt(1-1/v,3)],['直线积分',fmt(Math.log(v),3),teal])}
  </>,v=>result('ln(r/r₀)',Math.log(v),'',3),{drag:logs.drag}),
  scene('选择玻尔能级','电离能与哪个能量有关？','只用圆轨道近似计算能量。绿色为动能，蓝色为势能。','量子数 n','',[1,3,1,1],[1,2,3],(v,s)=>{
    const K=13.6/v**2
    return <>{keys(['势能',blue],['动能',teal],['总能量',ink])}
      {line(131,194,637,194,rule)}{label(81,201,'0 eV',muted,21)}
      {s>=3&&rect(196,194,84,6*K,blue,'none',3)}
      {s>=4&&<>{rect(320,194-3*K,84,3*K,teal)}{rect(444,194,84,3*K,ink)}{guide(432,194+3*K,619,194+3*K,ink)}</>}
      {label(361,107,'r = '+v*v+' a₀',ink,26)}
      {gauges(['质子电势',fmt(2*K)+' V',ink],['势能',s<3?'待求':sign(-2*K)+' eV'],['总能量',s<4?'待求':sign(-K)+' eV',teal])}</>
  },v=>result('n',v),{discrete:true,drag:horizontal(108,504,1,3)}),
  scene('移动场点','电势最高处的电场多大？','环半径 0.30 m，总电量 2 nC，取无穷远零势。','轴向位置','m',[-.6,.6,.01,.4],[-.4,0,.4],(x,s)=><>
    {keys(['轴线电势',blue],['场点',teal],['局部切线',red])}
    {axial.grid([-.4,0,.4],[0,30,60],'m','电势 / V')}
    {axial.graph(ringV)}
    {s>=3&&axial.graph(u=>ringV(x)*(1-(u-x)*x/(.09+x*x)),red,Math.max(-.6,x-.13),Math.min(.6,x+.13))}
    {axial.cursor(x,[ringV(x),teal])}
    {gauges(['元到场点',fmt(hypot(.30,x),3)+' m'],['电势',s===3&&Math.abs(x)<.1?'请预测':fmt(ringV(x))+' V',teal],['场向',s<3?'待比较':x===0?'场为零':x>0?'向右':'向左',ink])}
  </>,x=>result('电势',ringV(x),'V'),{drag:axial.drag}),
  scene('调节半径比','圆盘与集中模型相差多少？','前两步固定 x = R，累加至 r。后两步圆盘固定，移动场点。','横轴进度','',[0,1,.005,.1],[0,.1,.5,1],(v,s)=>{
    const partial=s<=2,r=partial?v:1,x=partial?1:10*v,f=diskV(x,r)
    const g=paper(partial?1:10,partial ? .5 : 1,0,0,[103,112,486,212])
    return <>{keys(['圆盘电势',teal],[partial?'逐圈累加':'点电荷近似',blue])}
      {g.grid(partial?[0,.25,.5,.75,1]:[0,1,3,5,10],partial?[0,.25,.5]:[0,.5,1],partial?'r/R':'x/R','电势 / (2πkσR)')}
      {g.graph(u=>partial?diskV(1,u):diskV(u),teal)}
      {!partial&&g.graph(u=>1/(2*u),blue,.5,10,true)}
      {g.cursor(partial?r:x,[f,teal])}
      {gauges([partial?'积分至 r / R':'场点 x / R',fmt(partial?r:x)],['相对电势',fmt(f,4),teal])}</>
  },(v,s)=>result(s<=2?'r / R':'x / R',s<=2?v:10*v),{drag:horizontal(103,486)}),
  probe(true),
  scene('移动读数线','过零点的曲线斜率为零吗？','电势零点在无穷远。横轴以厘米计，求场强时换为米。','位置 x','cm',[-6,6,.05,0],[-4,0,4],(x,s)=>{
    const {V,E}=midpoint(x)
    return <>{keys(['电势',blue],['局部切线',teal])}
      {volts.grid([-6,-3,0,3,6],[-180,-90,0,90,180],'cm','电势 / V')}{volts.graph(u=>midpoint(u).V)}
      {s>=2&&volts.graph(u=>V-E*(u-x)/100,teal,Math.max(-6,x-1.25),Math.min(6,x+1.25))}
      {volts.cursor(x,[V,teal])}
      {gauges(['电势',sign(V)+' V'],['场强',s<3?'观察斜率':fmt(E,0)+' N/C',teal])}</>
  },x=>result('V',midpoint(x).V,'V'),scan),
]
