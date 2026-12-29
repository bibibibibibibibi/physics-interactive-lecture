import { type Model, blue, teal, muted, ink, red, rule, ice, mint, violet, num, arrow, line, label, dot, guide, ring, rect, repeat, curve } from '../teaching/figures/kit'

type Param = (x:number)=>number
type Draw = NonNullable<Model['draw']>
const {sin,cos,PI,log,exp,sqrt,abs}=Math
const n=(v:number)=>Number.isSafeInteger(v)?String(v):num(v,4)
const cells=(a:number,b:number,u:string,v:string)=><>
  {label(185,435,u,blue,25)}{label(535,435,v,teal,25)}
  {label(185,481,n(a),blue,31)}{label(535,481,n(b),teal,31)}
</>
function scene(model:string,x:string,step:number,stops:number[],draw:Draw,fn:Param,y:string,start=stops[0],discrete=false):Partial<Model>{
  return {model,x,step,min:stops[0],max:stops.at(-1)!,start,stops,draw,fn,y,discrete,
    presets:stops.slice(0,5).map(v=>[v,n(v)]),tourSeconds:9}
}

// A cursor reads a physical value on the graph. Keep the scale fixed during
// the sweep, including endpoints and the zero line for signed quantities.
function scan(model:string,x:string,step:number,stops:number[],y:string,fn:Param,start=stops[0],discrete=false):Partial<Model>{
  const a=stops[0], b=stops.at(-1)!
  const values=Array.from({length:discrete?Math.round((b-a)/step)+1:301},(_,i)=>a+i*(discrete?step:(b-a)/300))
  const data=values.map(fn), lo=Math.min(...data,0),hi=Math.max(...data,0)
  const X=(u:number)=>124+522*(u-a)/(b-a), Y=(v:number)=>352-249*(v-lo)/(hi-lo||1)
  const draw:Draw=v=><>
    {label(360,45,y+'   '+n(fn(v)),blue,31)}
    {[lo,hi,...(lo<0&&hi>0?[0]:[])].map(t=><g key={t}>
      {guide(124,Y(t),648,Y(t),rule)}{label(107,Y(t)+8,n(t),muted,22,'end')}
    </g>)}
    {line(124,88,124,352,ink,2)}{line(124,Y(0),664,Y(0),ink,2)}
    {discrete?repeat(values.length,i=>{
      const u=values[i]
      return <>{line(X(u),Y(0),X(u),Y(fn(u)),u===v?blue:rule,9)}{dot(X(u),Y(fn(u)),7,teal)}</>
    }):curve(u=>[X(u),Y(fn(u))],a,b,teal,5,240)}
    {guide(X(v),Y(fn(v)),X(v),352,blue)}{dot(X(v),Y(fn(v)),10,blue)}
    {label(124,391,n(a),muted,24)}{label(646,391,n(b),muted,24)}
    {label(360,464,x+'   '+n(v),ink,28)}
  </>
  return {...scene(model,x,step,stops,draw,fn,y,start,discrete),reading:v=>y+'　'+n(fn(v)),drag:([u])=>a+(u-124)/522*(b-a)}
}
const gamma=(b:number)=>1/sqrt(1-b*b)
const binary=(p:number)=>p===0?0:-p*Math.log2(p)
const trans=(x:number)=>exp(-20*x)
const samples=[0,.25,.5,.75,1]
function uncertainty(p:number,scale:number,unit:string) {
  return scan('固定平均动量，改变相对展宽。横轴以万分之一为单位。','相对展宽 / 10⁻⁴',.05,[.25,.5,1,2,4],
    '位置下限 / '+unit,v=>1.054571817e-34/(2*p*v*1e-4)*scale,1)
}
const count=[1,2,3,4,5]
const span=(l:number)=>13.6/l**2
const thermal=(t:number)=>4180*(log(t/293)-(t-293)/373)
export const experiments:Record<string,Partial<Model>>={
  paddle:scene('两杯水分别接受机械功与电功。若改为外部热源传热，相同终态有相同内能增量。','输入能量 / J',5,[0,30,60,90],v=><>
    {repeat(2,i=>{
      const x=228+i*315
      return <>
        {label(x,55,i?'电源供电':'重物带动桨叶',ink,29)}
        {rect(x-122,168,244,145,i?ice:mint)}
        {line(x-122,122,x-122,313,muted,5)}
        {line(x+122,122,x+122,313,muted,5)}
        {line(x-122,313,x+122,313,muted,5)}
        {i?<>
          {line(x-75,68,x-75,240,muted,3)}{line(x+75,68,x+75,240,muted,3)}
          {line(x-75,68,x-8,68,muted,3)}{line(x+8,68,x+75,68,muted,3)}
          {line(x-8,51,x-8,85,ink,4)}{line(x+8,59,x+8,77,ink,4)}
          {curve(t=>[x-75+150*t,240-17*sin(t*PI*12)],0,1,v?red:muted,4+v/40)}
          {label(x,364,'电阻在系统内',muted,25)}
        </>:<>
          {line(x,88,x,239,ink,5)}
          {ring(x-162,106,18,muted,ice)}{dot(x-162,106,4,ink)}
          {line(x-162,88,x,88,muted,3)}
          {line(x-180,106,x-180,149+v*1.35,muted,3)}
          {rect(x-201,149+v*1.35,42,37,ink,ink,4)}
          {label(x-180,177+v*1.35,'m','white',26,'middle',false)}
          <g transform={'translate('+x+' 239) rotate('+v*5+')'}>
            {repeat(4,j=><g transform={'rotate('+j*90+')'}>{rect(0,-10,58,20,teal,'none',8)}</g>)}
            {dot(0,0,10,ink)}
          </g>
        </>}
        {label(x,131,'−W = '+n(v)+' J',i?blue:teal,25)}
      </>
    })}
    {cells(v,v,'内能增加 / J','内能增加 / J')}
  </>,v=>v,'内能增加 / J'),
  locked:scene('刚性容器内 1 mol 单原子理想气体，初温 300 K','吸热量 / J',10,[0,100,300,600],q=><>
    {label(360,48,'锁住活塞，体积不变',ink,30)}
    {rect(141,100,438,222,ice,muted,8)}
    {rect(131,90,458,26,muted)}
    {repeat(18,i=>{
      const x=185+i%6*69,y=160+65*Math.floor(i/6),a=i*2.4,b=17*sqrt(1+q/3741)
      return <>{line(x,y,x+b*cos(a),y+b*sin(a),teal)}{dot(x,y,6,blue)}</>
    })}
    {q>0&&repeat(5,i=>arrow(218+i*70,392,218+i*70,391-q/10,red,3,10))}
    {cells(q,300+q/12.471,'内能增量 / J','温度 / K')}
  </>,q=>q,'内能增量 / J'),
  heatStored:scan('1 mol 单原子理想气体，ΔU = 3RΔT/2','温差 / K',1,[-30,0,10,30],'内能增量 / J',v=>1.5*8.314*v,0),
  modes:{
    ...scene('忽略振动。对照三类分子的有效自由度与热容。','分子类型',1,[1,2,3],choice=>{
      const degrees=[3,5,6]
      const f=degrees[choice-1]
      return <>
        {repeat(5,i=>label([120,278,378,506,622][i],71,['分子','i','Cᵥ / R','Cₚ / R','γ'][i],muted,26))}
        {line(45,96,675,96,rule)}
        {repeat(3,j=>{
          const d=degrees[j],y=151+89*j,active=j===choice-1
          return <>
            {active&&rect(45,y-46,630,76,mint,'none',10)}
            {repeat(5,i=>label([120,278,378,506,622][i],y,[['单原子','线性','非线性'][j],String(d),n(d/2),n(1+d/2),['5/3','7/5','4/3'][j]][i],active?teal:ink,28))}
          </>
        })}
        {line(45,381,675,381,rule)}
        {label(360,451,'γ = 1 + 2 / '+f+' ≈ '+n(1+2/f),blue,30)}
      </>
    },i=>1+2/[3,5,6][i-1],'热容比',1,true),
    format:i=>['单原子','线性','非线性'][i-1],presets:[[1,'单原子'],[2,'线性'],[3,'非线性']],
  },
  molar:scan('定容摩尔热容取 5R/2，质量比热容等于摩尔热容除以摩尔质量。','摩尔质量 / (g/mol)',1,[2,14,28,32],'比热容 / (J kg⁻¹ K⁻¹)',m=>20785/m,28),
  isotherm:scan('取初态 p₀V₀ = 100 J，可逆等温过程','体积比 V/V₀',.01,[.5,1,2,3],'对外做功 / J',r=>100*log(r),1),
  nitrogen:scan('理想氮气自 300 K、50 atm 可逆绝热膨胀，γ = 1.4','末压 / atm',.1,[1,5,20,50],'末温 / K',p=>300*(p/50)**(2/7),50),
  vapor:scan('常压下 1 kg 沸水，近似每千克汽化吸热 2260 kJ、对外做功 169 kJ','汽化质量 / kg',.01,samples,'内能增量 / kJ',v=>(2260-169)*v),
  otto:scan('定热容理想奥托循环，γ = 1.4','压缩比',.1,[1,4,8,12,16],'热效率 / %',r=>100*(1-r**(-.4)),4),
  coupled:scene('假设单热源热机能把 100 J 热全部变为功，驱动右侧制冷机。','从冷端吸热 / J',5,[100,150,200,250],v=><>
    {rect(82,35,556,55,'#fbe4df')}{label(360,73,'高温热源',red)}
    {rect(82,320,556,55,ice)}{label(360,358,'低温热源',blue)}
    {repeat(2,i=><>{ring(185+350*i,202,65,teal,mint)}{label(185+350*i,212,i?'制冷机':'假想机',teal)}</>)}
    {arrow(185,90,185,137,red)}{arrow(535,137,535,90,red)}
    {label(105,123,'100 J',red,23)}{label(616,123,n(v+100)+' J',red,23)}
    {arrow(250,202,470,202,ink)}{label(360,177,'功 100 J',ink,25)}
    {arrow(535,320,535,267,blue)}{label(608,302,n(v)+' J',blue,24)}
    {cells(v,0,'热端净得 / J','外界供功 / J')}
  </>,v=>v,'热端净得 / J'),
  slice:scene('相邻循环共用的路径取向相反，逐对相消。','小循环数',1,[1,2,4,6],v=><>
    {label(360,54,'比较相邻边的箭头方向',ink,30)}
    {repeat(v,i=>{
      const w=552/v,x=84+i*w
      return <>{rect(x,125,w,216,i%2?ice:mint,muted)}
        {arrow(x+13,290,x+13,180,i?blue:teal)}
        {arrow(x+w-13,180,x+w-13,290,i===v-1?teal:red)}
        {arrow(x+w*.25,125,x+w*.75,125,teal)}{arrow(x+w*.75,341,x+w*.25,341,teal)}</>
    })}
    {cells(v,v-1,'小循环','抵消的公共边')}
  </>,v=>v-1,'抵消的公共边',2,true),
  entropyPath:scan('1 mol 单原子理想气体，末体积固定为初体积两倍。','温度比 T₂/T₁',.01,[.5,1,1.5,2],'熵变 / (J/K)',r=>8.314*(1.5*log(r)+log(2)),1),
  warming:scan('1 kg 水从 293 K 升温，热源保持在 373 K。','水温 / K',1,[293,313,353,373],'水和热源总熵变 / (J/K)',thermal),
  fourAtoms:scan('四个可分辨粒子独立等概率地进入左右两室。','左室粒子数',1,[0,1,2,3,4],'微观态数',i=>[1,4,6,4,1][i],2,true),
  surprise:scan('同一事件越罕见，获知它发生时的信息量越大。','事件概率',.01,[.01,.1,.25,.5,1],'自信息 / bit',p=>-Math.log2(p),.5),
  resetBit:scan('等能存储位无可利用的旁信息，可逆等温擦除的热代价为 kT ln 2 × H。','取一的概率',.01,samples,'最低放热 / (kT)',p=>log(2)*(binary(p)+binary(1-p)),.5),
  bits:scan('每增加一位，定长编码可区分的状态数加倍。','比特数',1,[1,2,3,5,8],'可用编码数',v=>2**v,5,true),
  chase:scene('向右追光，比较伽利略变换的预言与光速不变原理。','观察者速度 / c',.01,[0,.2,.5,.8,.95],b=><>
    {label(360,48,'同一束向右传播的光',ink,30)}
    {repeat(2,i=><>
      {label(84,126+i*145,i?'相对论':'经典外推',i?teal:blue,26,'start')}
      {line(84,165+i*145,636,165+i*145,rule)}
      {arrow(84,165+i*145,84+552*(i?1:1-b),165+i*145,i?teal:blue,6)}
    </>)}
    {guide(636,90,636,355,muted)}{label(636,80,'c',ink)}
    {cells(1-b,1,'经典速率 / c','实测速率 / c')}
  </>,b=>1-b,'经典预言 / c'),
  delay:scan('假设光速可加上源速，取距离 5000 光年。与光速不变的预言对照。','朝向地球的源速 / (km/s)',50,[0,500,1500,3000],'假想提前量 / 年',v=>5000*v/(300000+v),1500),
  transit:scene('假想以太系中的平行臂，时间以 L/c 作单位。速度取大值以看清差别。','仪器速率 / c',.01,[0,.2,.4,.6,.8],b=><>
    {label(360,48,'比较去程和回程的时间',ink,30)}
    {repeat(2,i=><>
      {rect(78,143+i*150,564,44,i?mint:ice)}
      {rect(78,143+i*150,112.8/(1+(i?b:-b)),44,i?teal:blue)}
      {label(78,123+i*150,i?'回程　1/(1 + β)':'去程　1/(1 − β)',ink,26,'start')}
    </>)}
    {guide(190.8,138,190.8,365,muted)}{label(190.8,391,'L/c',muted,24)}
    {cells(1/(1-b),1/(1+b),'去程 / (L/c)','回程 / (L/c)')}
  </>,b=>2/(1-b*b),'往返时间 / (L/c)'),
  lightSum:scene('沿正向或反向发光，比较合成式中两个因子。','飞船速度 / c',.01,[-.95,-.5,0,.5,.95],b=><>
    {label(360,42,'反向发光　速度合成式',ink,30)}
    {repeat(2,i=><>
      {label(360,111+i*148,i?'分母　1 − β':'分子 / c　β − 1',i?teal:blue)}
      {line(78,160+i*148,642,160+i*148,rule)}
      {arrow(360,160+i*148,360+(i?1:-1)*140*(1-b),160+i*148,i?teal:blue,5,12)}
      {label(360,211+i*148,n(i?1-b:b-1),i?teal:blue,26)}
    </>)}
    {label(360,463,'相除后　vₓ / c = −1',ink,30)}
  </>,b=>abs((b-1)/(1-b)),'反向光速率 / c',0),
  invariant:scene('同一只钟经历 1 μs，地面参考系的时空间隔平方差保持不变。','速度比 β',.01,[0,.4,.6,.8,.95],b=>{
    const t=gamma(b),x=t*b
    return <>{label(360,43,'(cΔt)² − (Δx)² = (cΔτ)²',ink,29)}
      {arrow(119,370,637,370,muted)}{arrow(119,370,119,81,muted)}
      {label(98,75,'cΔt',ink,24)}{label(650,403,'Δx',ink,24)}
      {curve(u=>[119+83*u,370-83*sqrt(1+u*u)],0,3.19,teal)}
      {line(119,370,119+83*x,370-83*t,blue,4)}
      {guide(119+83*x,370,119+83*x,370-83*t,blue)}
      {dot(119+83*x,370-83*t,9,red)}
      {cells(t,x,'Δt / μs','Δx / 光微秒')}
    </>
  },v=>gamma(v),'地面计时 / μs',.6),
  signal:scan('在接收系取发射间隔为 1 s，向远处为正。','径向速度比 β',.01,[-.8,-.6,0,.6,.8],'接收间隔 / s',b=>1+b,.6),
  binding:scan('孤立反应中，静质量减少量等于反应前后总静质量之差。','质量亏损 / u',.001,[-.02,0,.02,.05,.1],'释放能量 / MeV',m=>931.494*m,.02),
  breakup:scene('氘氚反应，质心系中用非相对论近似按反质量比分配动能。','可用动能 / MeV',.1,[10,15,17.6,20],v=><>
    {label(360,55,'反冲动量等大、方向相反',ink,29)}
    {ring(230,218,68,blue,ice)}{ring(490,218,35,teal,mint)}
    {label(230,228,'氦核',blue,26)}{label(490,228,'n',teal)}
    {arrow(160,218,160-28*sqrt(v),218,blue,5)}{arrow(525,218,525+28*sqrt(v),218,teal,5)}
    {rect(75,350,570*v/20,26,teal)}{rect(75,350,114*v/20,26,blue)}
    {cells(v/5,4*v/5,'氦核动能 / MeV','中子动能 / MeV')}
  </>,v=>4*v/5,'中子动能 / MeV',17.6),
  massShell:scan('有静质量粒子，能量用静能作单位，动量用 mc 作单位。','动量 / (mc)',.05,[0,.5,1,2,4],'总能量 / 静能',v=>sqrt(1+v*v)),
  screening:scan('弱扰动静电屏蔽，和相同距离处裸库仑势比较。','距离 / 德拜长度',.05,[0,1,2,3,5],'电势比',v=>exp(-v)),
  torus:scene('示意闭合磁力线上的引导中心，忽略漂移和碰撞。','沿环前进 / °',1,[0,90,180,270,360],v=><>
    {label(360,48,'环形约束消除了直管的端部',ink,29)}
    {ring(360,238,132,ice,'none',72)}
    {repeat(3,i=>ring(360,238,101+i*31,i===1?teal:muted,'none',i===1?4:2))}
    {repeat(4,i=>{
      const a=i*PI/2
      return arrow(360+132*cos(a-.12),238+132*sin(a-.12),360+132*cos(a+.12),238+132*sin(a+.12),teal,4)
    })}
    {dot(360+132*cos(v*PI/180),238+132*sin(v*PI/180),10,red)}
    {label(360,470,'绕行圈数　'+n(v/360),blue,28)}
  </>,v=>v/360,'绕行圈数'),
  lift:scene('无引力时，光水平进入向上加速的小舱。取短时间近似并放大偏移。','飞行时间 / 总时间',.01,samples,v=><>
    {label(360,49,'从加速舱内观察',ink,30)}
    {rect(96,88,528,280,ice,muted,12)}
    {guide(96,153,624,153,muted)}
    {curve(t=>[96+528*t,153+153*t*t],0,v,red)}
    {dot(96+528*v,153+153*v*v,9,red)}
    {arrow(665,307,665,151,teal,4)}{label(665,126,'a',teal)}
    {label(360,458,'向下偏移 / 末偏移　'+n(v*v),blue)}
  </>,v=>v*v,'相对偏移'),
  tidal:scan('球对称场中两个径向分隔的小物体。内端距离固定为 r。','径向间距 / r',.001,[0,.01,.05,.1,.2],'加速度差 / 内端加速度',u=>1-1/(1+u)**2),
  band:scene('黑体波长谱，温度固定为 5000 K，纵轴除以峰值。','波长 / μm',.01,[.2,.4,.58,.8,1.6],v=>{
    const p=(u:number)=>1/u**5/Math.expm1(2.87755/u),peak=p(.57955)
    const Y=(u:number)=>368-248*p(u)/peak
    return <>{label(360,46,'窄波段的面积约为谱密度乘带宽',ink,29)}
      {line(80,368,648,368,muted)}{line(80,368,80,87,muted)}
      {rect(80+315*(v-.025),Y(v),15.75,368-Y(v),mint,teal)}
      {curve(u=>[80+315*u,Y(u)],.05,1.8,blue)}
      {dot(80+315*v,Y(v),8,teal)}
      {cells(v,p(v)/peak,'波长 / μm','相对谱密度')}
    </>
  },v=>1/v**5/Math.expm1(2.87755/v)*.57955**5*Math.expm1(2.87755/.57955),'相对谱密度',.58),
  cavity:scan('每次遇到腔壁能量吸收一半，忽略小孔漏光。','反射次数',1,[0,1,3,5,8],'已吸收 / %',v=>100*(1-2**(-v)),1,true),
  planck:scan('热激发能与经典值之比为 x/(exp(x)−1)，取连续极限。','能量间隔 / (kT)',.01,[0,.1,1,3,8],'平均热激发能 / (kT)',v=>v?v/Math.expm1(v):1,1),
  quanta:scan('谐振子相邻能级间距为 hν。1 zJ = 10⁻²¹ J。','频率 / THz',.1,[.1,1,2,5,10],'能量间隔 / zJ',v=>.662607*v,1),
  aperture:scan('1 W 各向同性光源，相距 1 m，波长 589 nm。用小圆片近似。','圆片半径 / cm',.05,[.5,1,1.5,2],'光子数率 / 10¹³ s⁻¹',r=>r*r/40000/(6.62607e-34*299792458/589e-9)/1e13,1),
  gain:scan('一个初始光电子，每级产生 4 个次级电子的理想计数。','倍增级数',1,[1,2,4,6,8],'输出电子数',v=>4**v,2,true),
  scatterScale:scan('静止自由电子反向散射，绝对波长增量为 4.853 pm。横轴取十进对数。','log₁₀(入射波长 / pm)',.05,[2,3,4,5,6],'相对变化 / %',v=>485.3/10**v,2),
  levels:scan('忽略精细结构，氢原子以电离极限为能量零点。','主量子数 n',1,count,'能级 / eV',i=>-span(i),1,true),
  mercury:scan('忽略反冲，碰撞的激发能等于回到原能级时单光子的能量。','激发能 / eV',.05,[2,3,4.9,6],'发射波长 / nm',e=>1239.84/e,4.9),
  bragg:scan('电子从静止加速，低速近似。和晶体给出的波长比较。','电压 / V',1,[20,54,100,150,200],'电子波长 / nm',v=>1.2264/sqrt(v),54),
  macroLimit:uncertainty(2,1e31,'10⁻³¹ m'),
  microLimit:uncertainty(2.73e-24,1e9,'nm'),
  standing:scene('无限深势阱的基态，实部随相位振荡，概率密度不变。','相位 / 周期',.01,samples,v=><>
    {label(360,43,'波函数实部　× √L',blue,28)}
    {label(360,278,'概率密度　× L',teal,28)}
    {repeat(2,i=>line(87,152+233*i,633,152+233*i,rule))}
    {repeat(2,i=>line(87+546*i,60,87+546*i,386,muted,4))}
    {curve(t=>[87+546*t,152-79*sin(PI*t)*cos(2*PI*v)],0,1,blue)}
    {curve(t=>[87+546*t,385-82*sin(PI*t)**2],0,1,teal)}
    {cells(sqrt(2)*cos(2*PI*v),2,'中央实部 × √L','中央密度 × L')}
  </>,v=>sqrt(2)*cos(2*PI*v),'中央实部 × √L'),
  coulomb:scan('取无穷远势能为零，质子和电子之间为吸引作用。','半径 / 玻尔半径',.025,[.25,.5,1,2,5],'库仑势能 / eV',r=>-27.2114/r,1),
  orbitalSize:scan('轨道角动量大小按 √[ℓ(ℓ+1)] 变化。','角量子数 ℓ',1,[0,1,2,3,4],'角动量大小 / ℏ',l=>sqrt(l*(l+1)),1,true),
  spin:scene('选择沿 z 轴的自旋本征态。横线标记投影，不代表经典自转。','自旋磁量子数',1,[-.5,.5],s=><>
    {label(360,50,'沿同一轴只可能得到两个投影',ink,30)}
    {arrow(360,384,360,90,muted)}{label(399,103,'z',muted)}
    {line(168,236,552,236,rule)}
    {repeat(2,i=><>{guide(168,134+204*i,552,134+204*i,muted)}
      {label(605,143+204*i,i?'−ℏ/2':'+ℏ/2',ink,25)}</>)}
    {arrow(360,236,360,236-204*s,blue,6)}
    {cells(s,sqrt(3)/2,'自旋投影 / ℏ','自旋大小 / ℏ')}
  </>,s=>s,'自旋投影 / ℏ',.5,true),
  photonCount:scene('同一共振模式，比较一次吸收和一次受激发射。','入射光子数',1,[1,2,3,4,5],v=><>
    {repeat(2,i=><>
      {label(360,54+185*i,i?'受激发射':'吸收',ink,28)}
      {repeat(v,j=>dot(60+j*42,120+185*i,11,blue))}
      {arrow(275,120+185*i,384,120+185*i,muted)}
      {repeat(v+(i?1:-1),j=>dot(432+j*42,120+185*i,11,teal))}
    </>)}
    {cells(v-1,v+1,'吸收后','受激发射后')}
  </>,v=>v+1,'发射后光子数',1,true),
  pulse:scene('单脉冲 10 J，每秒一次，矩形脉冲。横轴仅显示前 20 ms。','脉宽 / ms',.5,[.5,1,2,5,10],v=><>
    {label(360,47,'脉冲面积保持不变',ink,30)}
    {rect(114,363-130/v,v*26,130/v,ice,blue)}
    {arrow(90,363,660,363,muted)}{arrow(114,363,114,72,muted)}
    {label(65,93,'kW',ink,24)}{label(620,396,'20 ms',muted,23)}
    {cells(10/v,10,'脉冲内 / kW','整秒平均 / W')}
  </>,v=>10/v,'脉冲内功率 / kW',1),
  conduction:scan('同样多的电子，参与输运的比例可不同。固定迁移率，忽略空穴。','参与输运的比例',.01,samples,'相对电导率',v=>v,.25),
  bands:scene('一个原子能级在相互作用下分裂。取等间距示意，不计自旋。','原子数',1,[2,4,8,16,32],v=><>
    {label(360,54,'原子靠近后，能级变得密集',ink,29)}
    {line(68,221,216,221,blue,5)}
    {repeat(v,i=>{
      const y=105+232*i/(v-1)
      return <>{line(216,221,438,y,rule,1.5)}{line(438,y,650,y,teal,3)}</>
    })}
    {cells(v,1/(v-1),'分裂能级数','间隔 / 总宽度')}
  </>,v=>1/(v-1),'相对间隔',4,true),
  dopants:scene('浅杂质能级示意，离带边的距离已放大。','施主 0 或受主 1',1,[0,1],v=><>
    {rect(84,60,552,75,ice)}{label(360,107,'导带',blue,28)}
    {rect(84,304,552,75,mint)}{label(360,352,'价带',teal,28)}
    {line(98,v?256:183,622,v?256:183,violet,4)}
    {arrow(164,v?304:183,164,v?256:135,red)}
    {label(360,230,v?'受主能级':'施主能级',violet,28)}
    {label(360,465,v?'价带留下空穴':'电子进入导带',ink,28)}
  </>,v=>v,'类型',0,true),
  transition:scene('理想化零场超导转变。转变处用电阻跃变示意。','温度比 T/Tc',.01,[.5,.95,1,1.05,1.5],v=><>
    {label(360,44,'从高温向低温扫描',ink,30)}
    {line(100,350,620,350,muted)}{arrow(100,350,100,88,muted)}
    {line(100,350,360,350,teal,6)}{line(360,350,360,165,muted,3,'6 7')}
    {line(360,165,620,105,blue,5)}{label(360,389,'临界温度',muted,24)}
    {dot(100+520*(v-.5),v>=1?165-120*(v-1):350,10,red)}
    {label(360,468,v<1?'零电阻':'正常态',ink,28)}
  </>,v=>v>=1?1+120*(v-1)/185:0,'相对电阻',1.5),
  pairs:scan('常规超导的库珀对由动量相反的电子构成。外场为零，画出弱耦合能隙的常用近似。','温度比 T/Tc',.01,[0,.3,.7,.9,1],'能隙 / 零温能隙',t=>t===0?1:Math.tanh(1.74*sqrt(1/t-1))),
  barrier:scene('矩形势垒内取主导衰减项，κ = 10 nm⁻¹。','深度 / nm',.005,[0,.05,.1,.2,.3],v=><>
    {label(360,46,'振幅指数衰减，模平方衰减更快',ink,29)}
    {rect(92,98,536,276,ice)}
    {repeat(2,i=><>{curve(t=>[92+536*t,374-264*exp(-(i+1)*3*t)],0,1,i?teal:blue)}
      {dot(92+536*v/.3,374-264*exp(-(i+1)*10*v),8,i?teal:blue)}</>)}
    {guide(92+536*v/.3,98,92+536*v/.3,374,muted)}
    {cells(exp(-10*v),trans(v),'相对振幅','相对模平方')}
  </>,trans,'相对模平方',.1),
  feedback:scan('恒流反馈，κ = 10 nm⁻¹，调节量为正表示针尖后退。','实测电流 / 设定电流',.05,[.25,.5,1,2,4],'应增加间距 / nm',v=>log(v)/20,1),
  aspect:scene('以 10 nm 为特征尺寸，比较三个方向上的限制。','受限方向数',1,[1,2,3],v=><>
    {label(360,49,['薄膜','纳米线','纳米颗粒'][v-1],ink,30)}
    {repeat(3,i=><>
      {label(98,141+i*100,['x','y','z'][i],ink)}
      {rect(150,112+i*100,i<v?48:416,34,i<v?teal:blue)}
      {label(619,141+i*100,i<v?'10 nm':'长',muted,24)}
    </>)}
    {cells(v,3-v,'受限方向','延展方向')}
  </>,v=>3-v,'延展方向',1,true),
  tube:scan('周向波函数单值，允许的横向波数间隔为 2π/C，C 为管周长。','周长 / nm',.1,[1,2,4,6,10],'波数间隔 / nm⁻¹',v=>2*PI/v,2),
  surface:scan('固定材料总体积，表面位点面密度不变，忽略团聚与饱和吸附。','半径 / nm',.25,[1,2,5,10,20],'位点数 / 10 nm 时位点数',r=>10/r,10),
}
