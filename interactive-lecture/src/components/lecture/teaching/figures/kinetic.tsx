import { type Model, blue, teal, red, ink, muted, rule, ice, mint, PI, sqrt, exp, num, arrow, line, dot, label, rect, guide, repeat, curve, measure, path, trace, ring } from './kit'

// The sample path is fixed so comparing adjacent trial numbers and averaging
// windows changes the observation, never the random input behind it.
function countingSamples(){
  let seed=565
  const uniform=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)+.5)/4294967296
  const frequency=[0]
  for(let i=0;i<512;i++) frequency.push(frequency[i]+(uniform()<.5?1:0))
  const impacts=[0]
  for(let i=0;i<400;i++){
    let hits=0,r=uniform()
    while(r>exp(-6)){hits++;r*=uniform()}
    impacts.push(impacts[i]+hits)
  }
  return {frequency,impacts}
}
const counts=countingSamples()

const maxwellU=(u:number)=>4*u*u*exp(-u*u)/sqrt(PI)
// Simpson quadrature of the dimensionless Maxwell density.
function massOfBin(a:number,b:number,n=48){
  const h=(b-a)/n
  let sum=maxwellU(a)+maxwellU(b)
  for(let j=1;j<n;j++)sum+=(j%2?4:2)*maxwellU(a+j*h)
  return sum*h/3
}

// Maxwell tie line at T/Tc = 0.90. Endpoints solve equal pressures and
// [2.4 ln(3v - 1) + 3/v]_{l}^{g} = ps (vg - vl) in reduced units.
const vl90=.603401903178003,vg90=2.348842376202228,ps90=.6469983518722511
const p90=(v:number)=>7.2/(3*v-1)-3/v**2
const knLength=1.380649e-23*300*1e6/(sqrt(2)*PI*(.37e-9)**2*10000)

export const kinetic: Record<string,Partial<Model>> = {
  'kin12-1':{
    model:'0.10 mol 理想气体，每个气缸均满足 pV = νRT。',
    stops:[1,2,3,4,5],drag:([x])=>(x-49)/88,
    draw:(v,d)=>repeat(2,i=>{
      const p=i?d.compare!(v):d.fn(v),y=139+i*227,c=i?red:blue,x=49+88*v
      return <>
        {rect(49,y-72,88*v,144,i?'#fff0ec':ice)}
        {line(49,y-72,500,y-72,ink,4)}{line(49,y+72,500,y+72,ink,4)}{line(49,y-72,49,y+72,ink,4)}
        {repeat(14,j=>dot(64+(88*v-29)*((j*29)%17)/16,y-55+((j*5)%14)*8.2,5,c,c))}
        {line(x,y,512,y,muted,13)}{rect(x-6,y-70,18,140,muted,ink,3)}
        {label(612,y-37,i?'450 K':'300 K',c)}
        {label(612,y+17,num(p),c,34)}{label(612,y+60,'kPa',muted,24)}
      </>
    }),
  },
  'kin12-2':{
    stops:[0,1,2,4,5,6,10],
    draw:(k,d)=><>
      {label(207,58,'左侧  '+k,blue,30)}{label(516,58,'右侧  '+(10-k),teal,30)}
      {rect(50,97,620,243,'white',ink,6)}{guide(360,97,360,340)}
      {repeat(10,i=>{
        const j=i<k?i:i-k,c=i<k?blue:teal,x=(i<k?89:402)+(j%5)*56,y=170+99*Math.floor(j/5)
        return <>{dot(x,y,24,c)}{label(x,y+8,String(i+1),'white',23,'middle',false)}</>
      })}
      {label(359,400,'对应分配数  '+Math.round(d.fn(k)*10.24)+' / 1024',ink,30)}
      {label(359,464,'概率  '+num(d.fn(k))+'%',blue,30)}
    </>,
  },
  fluctuation:{
    x:'独立投球数 N',min:1,max:5,step:1,start:1,stops:[1,2,3,4,5],sceneOnly:true,
    presets:[[1,'10'],[2,'100'],[3,'千'],[4,'万'],[5,'十万']],
    y:'相对标准差 / %',fn:t=>100/sqrt(10**t),format:t=>String(10**t),
    model:'取每个球落入目标槽的概率为 1/2，每调一格将投球数扩大十倍。区间宽度为均值两侧各一个标准差。',
    draw:(t,d)=>{
      const n=10**t,w=576/sqrt(n)
      return <>
        {label(360,55,'独立投球   '+n+' 次',ink,31)}
        {label(360,135,'平均落入 '+(n/2)+' 次    标准差 '+num(sqrt(n)/2,3)+' 次',ink,27)}
        {line(72,305,648,305,muted,3)}
        {rect(360-w/2,223,w,82,mint,teal,2)}
        {guide(360,182,360,323,teal)}
        {repeat(5,i=><>
          {line(72+144*i,305,72+144*i,317,muted,3)}
          {label(72+144*i,350,25*i+'%',muted,24)}
        </>)}
        {label(360,452,'相对标准差   '+num(d.fn(t),3)+'%',teal,32)}
      </>
    },
  },
  coinFrequency:{
    x:'独立试验次数 N',min:1,max:512,step:1,start:2,stops:[1,2,3,8,32,128,512],
    presets:[[2,'2'],[3,'3'],[32,'32'],[512,'512']],forwardOnly:true,tourSeconds:11,
    fn:i=>counts.frequency[Math.round(i)]/Math.round(i),discrete:true,sceneOnly:true,y:'向左的频率',
    model:'重复一次左右等概率的分叉。横坐标按加倍次数等间隔排列，显示同一组模拟记录。',
    drag:([x])=>2**((x-80)/64),
    draw:(n,d)=>{
      const x=(i:number)=>80+64*Math.log2(i),y=(i:number)=>380-254*d.fn(i)
      return <>
        {label(360,57,'向左   '+counts.frequency[n]+' / '+n+'    频率 '+num(100*d.fn(n),3)+'%',ink,30)}
        {line(80,108,80,380,muted,3)}{line(80,380,669,380,muted,3)}
        {guide(80,253,669,253,teal)}
        {repeat(3,i=>label(64,390-127*i,num(i/2),muted,25,'end'))}
        {repeat(10,i=>label(80+64*i,423,String(2**i),muted,22))}
        {label(360,480,'独立试验次数',ink)}
        {path(Array.from({length:n},(_,i)=>(i?'L':'M')+x(i+1)+' '+y(i+1)).join(' '),blue,4)}
        {dot(x(n),y(n),9,red)}
      </>
    },
  },
  'kin12-3':{
    stops:[100,200,300,400,600],
    draw:(v,d)=><>
      {label(349,53,'相对 200 m/s 的倍数',ink)}
      {repeat(3,i=>{
        const y=135+117*i,r=i===2?v*v/40000:v/200,c=i===2?teal:blue
        return <>
          {label(202,y+8,['单次法向冲量','碰壁频率','压强'][i],c,25,'end')}
          {rect(229,y-17,323,34,'white',rule,3)}
          {rect(229,y-17,323*r/9,34,c,'none',3)}
          {label(635,y+9,'× '+num(r,3),c,26)}
        </>
      })}
      {label(349,468,'压强  '+num(d.fn(v))+' kPa',teal,29)}
    </>,
  },
  wallCycle:{
    x:'时间 / ms',min:0,max:4,step:.01,start:0,stops:[0,.5,1,1.5,2,2.5,3,4],tourSeconds:11,forwardOnly:true,
    model:'忽略分子间碰撞。相对两壁相距 20 cm，初始分子刚离开左壁',
    draw:t=>repeat(2,i=>{
      const a=t*(i?2:1),y=135+229*i,r=a%2,x=81+540*(r>1?2-r:r),c=i?teal:blue
      return <>
        {label(48,y-74,i?'400 m/s':'200 m/s',c,26,'start')}
        {label(671,y-74,'撞右壁  '+Math.floor((a+1)/2)+' 次',c,26,'end')}
        {rect(64,y-47,574,94,i?mint:ice)}
        {line(64,y-60,64,y+60,ink,6)}{line(638,y-60,638,y+60,ink,6)}
        {arrow(x,y,x+(r>=1?-1:1)*Math.min((i+1)*58,r>=1?x-64:638-x),y,c,5)}
        {dot(x,y,15,c)}
        {r>=1&&r<1.12&&arrow(638,y,638+31*(i+1),y,red,6)}
      </>
    }),
  },
  pressureSamples:{
    min:1,max:32,step:1,start:1,x:'取样时间窗 / ms',stops:[1,2,4,8,16,32],
    y:'相对标准差 / %',fn:w=>100/sqrt(6*w),sceneOnly:true,
    model:'计数模型，每次法向冲量相同，每毫秒平均 6 次独立碰撞。比较同一组数据在不同取样窗下的滑动平均。',
    draw:(w,d)=>{
      const x=(i:number)=>62+(i-32)*590/368
      const y=(i:number)=>403-108*(counts.impacts[i]-counts.impacts[i-w])/(6*w)
      return <>
        {label(360,52,'理论相对标准差   '+num(d.fn(w),3)+'%',ink,32)}
        {label(59,117,'压强 / 平均压强',muted,24,'start')}
        {line(62,142,62,403,muted,3)}{line(62,403,663,403,muted,3)}
        {repeat(3,i=><>{guide(62,403-i*108,656,403-i*108,i===1?teal:rule)}
          {label(35,411-i*108,String(i),muted,24)}</>)}
        {path(Array.from({length:369},(_,i)=>(i?'L':'M')+x(i+32)+' '+y(i+32)).join(' '),blue,3)}
        {label(62,460,'32 ms',muted,24,'start')}{label(360,460,'时间',ink)}{label(654,460,'400 ms',muted,24,'end')}
      </>
    },
  },
  'kin12-4':{
    stops:[100,150,300,450,600,900],
    draw:(v,d)=><>
      {label(360,48,'方均根速率',ink)}
      {repeat(2,i=>{
        const y=161+i*175,q=i?d.compare!(v):d.fn(v),c=i?teal:blue
        return <>
          {label(82,y-52,i?'O₂':'He',c,30)}
          {dot(i?65:82,y,i?18:15,c)}{i===1&&dot(99,y,18,c)}
          {arrow(136,y,136+.215*q,y,c,7)}
          {label(674,y-49,num(q)+' m/s',c,27,'end')}
        </>
      })}
      {label(360,461,'每个粒子的平均平动动能相同',ink,25)}
    </>,
  },
  thermalFrame:{
    x:'气体相对地面的整体速率 / (m/s)',min:0,max:300,step:5,start:0,stops:[0,50,100,200,300],
    y:'地面系的方均根速率 / (m/s)',fn:u=>Math.hypot(u,480),compare:()=>480,
    model:'水平为整体平移方向，彩色短矢量是热运动速度在平面内的投影。三维热运动方均根速率给定为 480 m/s。',
    legend:['地面系','气体静止系'],
    draw:(u,d)=>{
      const x=255+u*.61
      return <>
        {label(333,52,'红色箭头表示整体速度',red,26)}
        {guide(76,232,635,232,rule)}
        {line(255,183,255,281,muted,3)}
        {repeat(12,j=>{
          const a=Math.PI*j/6,r=[110,154,88,130,82,156][j%6]
          const m=x+r*Math.cos(a),n=232-r*Math.sin(a)
          return <>{line(255,232,m,n,rule,2)}{arrow(x,232,m,n,teal,4,12)}</>
        })}
        {arrow(255,232,x,232,red,7,18)}{dot(255,232,6,ink)}{dot(x,232,7,red)}
        {label(360,421,'地面系方均根速率   '+num(d.fn(u))+' m/s',ink,26)}
        {label(360,475,'热运动方均根速率   480 m/s',teal,26)}
      </>
    },
  },
  'kin12-5':{
    model:'两种气体各 1 mol，室温附近忽略振动，ΔU = iνRΔT/2。',
    stops:[0,20,40,50,80,100],
    draw:(v,d)=><>
      {label(360,50,'每格代表一个活跃的二次项',ink)}
      {repeat(2,i=>{
        const y=i?268:100
        return <>
          {label(80,y+47,i?'N₂':'He',ink,30)}
          {repeat(i?5:3,j=><>{rect(149+j*99,y,86,72,'white',rule,4)}
            {rect(149+j*99,y+72*(1-v/100),86,72*v/100,j<3?blue:teal,'none',3)}</>)}
          {label(353,y+119,'ΔU = '+num(i?d.compare!(v):d.fn(v))+' J',ink,26)}
        </>
      })}
      {label(263,471,'平动',blue)}{label(481,471,'转动',teal)}
    </>,
  },
  activeModes:{
    x:'双原子分子的模型',min:0,max:2,step:1,start:1,sceneOnly:true,stops:[0,1,2],
    presets:[[0,'仅平动'],[1,'加转动'],[2,'加振动']],format:v=>[3,5,7][v]+' 项',
    model:'逐项加入充分激发的经典二次项，振动计入一项动能和一项势能。示意模型不代表随温度突然跳变。',
    draw:v=><>
      {label(360,52,'每个着色格代表平均能量  kT / 2',ink,26)}
      {repeat(3,i=>{
        const y=138+i*95,c=i===0?blue:i===1?teal:red
        return <>
          {label(104,y+11,['平动','转动','振动'][i],i<=v?c:muted)}
          {repeat(i===0?3:2,j=><>
            {rect(182+140*j,y-33,126,66,i<=v?c:'white',i<=v?c:rule,4)}
            {label(245+140*j,y+9,i===0?['x','y','z'][j]:i===1?'转轴 '+(j+1):['动能','势能'][j],i<=v?'white':muted,25,'middle',false)}
          </>)}
        </>
      })}
      {label(360,459,'共 '+(3+2*v)+' 项     平均能量 '+(1.5+v)+' kT',ink,32)}
    </>,
  },
  'kin12-6':{
    stops:[0,.5,1,1.5,2,3,4,5],drag:([x])=>(x-65)/83,
    draw:(v,d)=><>
      {label(352,44,'超过标记速率的分子比例',ink)}
      {repeat(2,i=>{
        const fn=i?d.compare!:d.fn,y=216+202*i,c=i?teal:blue
        const probability=Math.min(1,massOfBin(v/(i?2:1),8,180))
        return <>
          {line(65,y,654,y,rule,2)}
          {path(trace(u=>[65+83*u,y-157*fn(u)],v,7,150)+' L646 '+y+' L'+(65+83*v)+' '+y+'Z','none',0,i?mint:ice)}
          {curve(u=>[65+83*u,y-157*fn(u)],0,7,c,4)}
          {label(591,y-106,(i?'4T₀  ':'T₀  ')+num(100*probability,3)+'%',c,24)}
        </>
      })}
      {guide(65+83*v,69,65+83*v,430,red)}
      {repeat(8,i=>label(65+83*i,464,String(i),muted,24))}
    </>,
  },
  maxwellBins:{
    x:'格宽 Δv / vₚ',min:0,max:3,step:1,start:1,sceneOnly:true,stops:[0,1,2,3],
    format:j=>num(2**(-j)),presets:[[0,'1'],[1,'0.5'],[2,'0.25'],[3,'0.125']],
    model:'横轴按最概然速率归一化，柱高取各格理论平均密度。标出从峰位开始的一格，显示这格占全部分子的比例。',
    draw:j=>{
      const w=2**(-j),X=(v:number)=>67+191*v,Y=(h:number)=>385-306*h
      return <>
        {label(355,56,'绿色一格的占比   '+num(100*massOfBin(1,1+w),3)+'%',teal,31)}
        {repeat(3/w,i=>{
          const y=Y(massOfBin(i*w,(i+1)*w)/w)
          return rect(X(i*w),y,191*w,385-y,i*w===1?teal:ice,muted,0,1.6)
        })}
        {curve(u=>[X(u),Y(maxwellU(u))],0,3,blue,4)}
        {line(67,385,655,385,ink,2.5)}
        {repeat(7,i=>label(X(i/2),429,num(i/2),muted,25))}
        {label(360,488,'v / vₚ',ink)}
      </>
    },
  },
  maxwellInterval:{
    min:.5,max:3,step:.025,start:1.4,x:'右端速率 v₂ / vₚ',y:'区间内分子占比',stops:[.5,1,1.4,2,2.5,3],
    model:'从最概然速率的一半开始计数，横轴以最概然速率为单位。纵轴为相应概率密度。',
    fn:v=>massOfBin(.5,v,160),drag:([x])=>(x-78)/184,
    draw:(v,d)=>{
      const X=(u:number)=>78+184*u,F=(u:number)=>376-327*maxwellU(u)
      return <>
        {label(353,52,'区间内占比  '+num(100*d.fn(v),4)+' %',teal,30)}
        {arrow(64,376,679,376,muted,2.4)}{arrow(78,383,78,73,muted,2.4)}
        {path(trace(u=>[X(u),F(u)],.5,v,150)+' L'+X(v)+' 376 L170 376Z','none',0,mint)}
        {curve(u=>[X(u),F(u)],0,3.15,blue,5)}
        {line(170,376,170,F(.5),teal,3)}
        {guide(X(v),376,X(v),F(v),red)}{dot(X(v),F(v),9,red)}
        {repeat(7,i=>label(X(.5*i),416,num(i/2),muted,25))}
        {label(360,478,'v / vₚ',ink,28)}
      </>
    },
  },
  maxwellSlope:{
    min:0,max:2.5,step:.025,start:.5,x:'速率比 u = v / vₚ',y:'无量纲概率密度',fn:maxwellU,
    stops:[0,.5,1,1.5,2,2.5],drag:([x])=>(x-93)/204,
    model:'沿归一化的麦克斯韦速率分布移动切线，观察峰值前后斜率的符号。',
    draw:u=>{
      const m=8*u*(1-u*u)*exp(-u*u)/sqrt(PI)
      const x=93+204*u,y=379-312*maxwellU(u),a=80/Math.hypot(1,312*m/204),b=a*312*m/204
      return <>
        {label(360,53,Math.abs(m)<1e-8?(u===0?'端点，密度为零':'峰顶，切线水平'):(m>0?'斜率为正':'斜率为负'),ink,30)}
        {line(93,379,671,379,muted)}{line(93,379,93,96,muted)}
        {curve(v=>[93+204*v,379-312*maxwellU(v)],0,2.8,blue,5)}
        {guide(297,379,297,379-312*maxwellU(1),teal)}
        {repeat(6,i=>label(93+102*i,424,num(.5*i),muted,25))}
        {line(x-a,y+b,x+a,y-b,red,4)}{dot(x,y,9,red)}
        {label(360,483,'v / vₚ',ink)}
      </>
    },
  },
  'kin12-7':{
    stops:[0,3,5.1,6.1,8.8,12,16],drag:([,y])=>(415-y)/20,
    draw:(v,d)=><>
      {repeat(2,i=>{
        const x=211+330*i,f=i?d.compare!:d.fn,c=i?teal:blue
        return <>
          {label(x,53,i?'300 K':'250 K',c,29)}
          {repeat(64,j=><g opacity={f(j/4)}>{rect(x-92,410-5*j,184,5.2,c)}</g>)}
          {line(x-105,415-20*v,x+105,415-20*v,ink,4)}
          {label(x,465,'p / p₀ = '+num(f(v),3),c,28)}
        </>
      })}
      {repeat(5,i=>label(55,422-i*80,String(i*4),muted,25))}
      {label(54,55,'km',muted,24)}
    </>,
  },
  energyWeight:{
    x:'能差 Δε / kT',y:'单态权重比',min:0,max:5,step:.05,start:1,stops:[0,1,2,3,4,5],fn:x=>exp(-x),
    model:'热平衡，两微观态的能量相差 Δε，不计简并度',
    draw:(v,d)=><>
      {label(360,57,'两种微观态的相对权重',ink)}
      {rect(117,116,151,268,blue)}{rect(455,384-268*d.fn(v),151,268*d.fn(v),teal)}
      {line(60,384,658,384,muted,3)}
      {label(193,442,'低能态  1',blue)}{label(530,442,'高能态  '+num(d.fn(v)),teal)}
    </>,
  },
  speciesHeights:{
    min:0,max:16,start:3,step:.1,x:'高度 / km',y:'数密度比 n / n₀',stops:[0,3,6,9,12,16],
    fn:h=>exp(-4*9.8*h/(8.314*300)),compare:h=>exp(-28*9.8*h/(8.314*300)),
    legend:['氦气','氮气'],model:'两种气体各自处于扩散平衡，均为 300 K。以各自的地面数密度为基准。',
    drag:([,y])=>(395-y)/19,
    draw:(h,d)=><>
      {repeat(2,i=>{
        const f=i?d.compare!:d.fn,x=218+304*i,c=i?teal:blue
        return <>
          {label(x,51,i?'氮气    300 K':'氦气    300 K',c,27)}
          {repeat(64,j=><g opacity={f(j/4)}>{rect(x-85,395-4.75*(j+1),170,4.95,c)}</g>)}
          {line(x-105,395-h*19,x+105,395-h*19,ink,4)}
          {label(x,464,'n / n₀ = '+num(f(h),3),c,28)}
        </>
      })}
      {repeat(5,i=>label(52,403-76*i,String(i*4),muted,24))}{label(52,53,'km',muted,24)}
    </>,
  },
  airLayers:{
    min:0,max:10,step:.1,start:0,x:'高度 / km',y:'压强比 p / p₀',stops:[0,2,4,6,8,10],
    model:'地面温度 288 K。蓝线等温，绿线每升高一千米气温降低 6.5 K，重力加速度与摩尔质量相同且恒定。',
    fn:h=>exp(-29*9.8*h/(8.314*288)),compare:h=>(1-6.5*h/288)**(29*9.8/(8.314*6.5)),
    legend:['等温','线性降温'],drag:([x])=>(x-65)/57,
    draw:(h,d)=><>
      {label(360,56,'同一高度的气压比  p / p₀',ink,28)}
      {guide(65+57*h,97,65+57*h,356)}
      {line(65,357,647,357,muted,2)}{line(65,98,65,357,muted,2)}{label(36,111,'1',muted,25)}{label(36,365,'0',muted,25)}
      {repeat(6,i=>label(65+114*i,395,i*2+'',muted,24))}
      {repeat(2,i=>{
        const c=i?teal:blue,f=i?d.compare!:d.fn
        return <>
          {curve(z=>[65+57*z,357-254*f(z)],0,10,c,4)}
          {dot(65+57*h,357-254*f(h),8,c)}
          {label(i?499:184,473,(i?'逐渐降温   ':'等温   ')+num(f(h),4),c,27)}
        </>
      })}
      {label(687,397,'km',muted,24)}
    </>,
  },
  'kin12-8':{
    stops:[5,10,20,50,100],
    draw:(v,d)=>{
      const l=d.fn(v)
      return <>
        {label(360,52,'同一长度标尺上的平均自由程',ink)}
        {repeat(2,i=>{
          const y=184+198*i,c=i?teal:blue,z=i?d.fn(100):l,u=64+z*.44
          return <>
            {line(64,y,676,y,rule,3)}
            {ring(64,y,10,c,'white')}{ring(u,y,10,c,'white')}
            {line(64,y,u,y,c,6)}
            {label(64,y-54,i?'参照  100 kPa':'当前  '+v+' kPa',c,26,'start')}
            {label(663,y-54,num(z)+' nm',c,27,'end')}
          </>
        })}
        {measure(65,285,445,'500 nm',muted,true)}
      </>
    },
  },
  'kin12-9':{
    stops:[1,2,4,5,8,10],drag:([x])=>(x-110)/49,
    draw:(v,d)=>{
      const x=110+49*v
      return <>
        {label(361,50,'两壁温差 10 K',ink)}
        {guide(110,116,630,116)}{guide(110,334,630,334)}
        {line(110,98,110,352,red,10)}{line(x,98,x,352,blue,10)}
        {line(110,116,x,334,teal,5)}
        {label(74,121,'热',red)}{label(x+41,343,'冷',blue)}
        {measure(110,x,381,'L',muted,true)}
        {arrow(110,461,110+1.1*d.fn(v),461,red,6)}
        {label(671,470,'热流密度  '+num(d.fn(v))+' W/m²',red,25,'end')}
      </>
    },
  },
  'kin12-10':{
    stops:[.65,.8,1,1.2,1.5,2],drag:([x])=>.65+(x-80)/425,
    draw:(v,d)=>{
      const x=80+425*(v-.65)
      return <>
        {label(350,53,'等温线及局部切线',ink)}
        {arrow(80,392,690,392,muted,2.5)}{arrow(80,392,80,70,muted,2.5)}
        {label(47,82,'pᵣ',muted)}{label(691,428,'vᵣ',muted)}
        {guide(x,93,x,392)}
        {repeat(2,i=>{
          const f=i?d.compare!:d.fn,c=i?teal:blue,y=466-161*f(v),m=-24*(i?1.1:1)/(3*v-1)**2+6/v**3
          const l=69/Math.hypot(1,161*m/425),h=-l*161*m/425
          return <>
            {curve(t=>[80+425*(t-.65),466-161*f(t)],.65,2,c,4.7)}
            {line(x-l,y-h,x+l,y+h,red,3.5)}{dot(x,y,8,c)}
            {label(i?535:178,472,(i?'1.1 倍临界温度':'临界温度')+'  斜率 '+num(m,3),c,24)}
          </>
        })}
        {repeat(3,i=>label(80+425*(.35+i*.5),425,num(1+i*.5),muted,24))}
      </>
    },
  },
  impactWidth:{
    min:0,max:1.5,step:.01,start:.8,x:'瞄准距离与直径之比 b / d',stops:[0,.5,.8,1,1.25,1.5],
    model:'相对运动图。虚线圆内是入射球心不可进入的区域，蓝球停在接触位置或最接近时。虚线表示未受碰撞的延长线。',
    drag:([,y])=>(309-y)/120,
    draw:b=>{
      const x=446-120*sqrt(Math.max(0,1-b*b)),y=309-120*b
      return <>
        {label(350,49,b<1?'接触':b===1?'恰好相切':'不会接触',b<=1?teal:red,31)}
        {guide(39,309,657,309,rule)}
        <circle cx={446} cy={309} r={120} stroke={red} strokeWidth={3} strokeDasharray="11 8" fill="#fff5f2"/>
        {ring(446,309,60,red,'#ffded6',3)}
        {guide(39,y,639,y,blue)}
        {arrow(80,y,x-62,y,blue,5)}
        {ring(x,y,60,blue,ice,3)}
        {line(x,y,446,309,ink,3)}
        {dot(x,y,7,blue)}{dot(446,309,7,red)}
        {line(161,309,161,y,teal,3)}
        {label(108,483,'b / d = '+num(b),ink,25)}
        {label(486,483,b<=1?'两球心相距 d':'两球心相距 b > d',ink,25)}
      </>
    },
  },
  knRatio:{
    min:-2,max:4,step:.05,start:0,x:'容器特征长度 L / μm',format:v=>num(10**v,3),
    stops:[-2,-1,0,1,2,3,4],presets:[[-2,'0.01'],[0,'1'],[2,'100'],[4,'万']],
    model:'气体保持 300 K、10 kPa，分子直径 0.37 nm。长度轴按十倍等间隔排列，使用体气体的平均自由程。',
    drag:([x])=>(x-66)/96-2,
    draw:v=>{
      const p=66+96*(v+2),z=66+96*(Math.log10(knLength)+2)
      return <>
        {label(360,73,'λ = '+num(knLength,3)+' μm      L = '+num(10**v,3)+' μm',ink,30)}
        {label(z,178,'λ',teal,34)}
        {arrow(z,190,z,246,teal,5)}
        {line(66,246,642,246,muted,3)}
        {repeat(7,i=><>{line(66+i*96,240,66+i*96,260,muted)}{label(66+i*96,299,num(10**(i-2),5),muted,23)}</>)}
        {dot(p,246,11,blue)}{label(p,355,'L',blue,32)}
        {label(360,457,'Kn = λ / L = '+num(knLength/(10**v),3),ink,32)}
      </>
    },
  },
  couette:{
    min:-2,max:2,step:.1,start:1,x:'上板速度 / (m/s)',y:'气体对上板的切向应力 / mPa',
    model:'空气黏度 18 μPa·s，板距 2 mm。无滑移边界，比较已经各自建立的稳态剪切流。',
    stops:[-2,-1,0,1,2],fn:u=>-9*u,drag:([x])=>(x-360)/112,
    draw:(u,d)=><>
      {label(360,46,'气体对上板的力',red,26)}
      {arrow(360,79,360-88*u,79,red,6)}
      {rect(61,111,598,21,ink,'none',4)}{rect(61,372,598,21,ink,'none',4)}
      {guide(360,132,360,372)}
      {line(360,366,360+112*u,137,teal,3)}
      {repeat(7,i=>{
        const r=(i+1)/7,y=366-229*r
        return arrow(360,y,360+112*u*r,y,blue,5,15)
      })}
      {label(360,468,'切向应力   '+num(d.fn(u),3)+' mPa',ink,30)}
    </>,
  },
  diffusionScale:{
    min:1,max:10,step:.1,start:1,x:'扩散距离 / cm',y:'特征时间 / s',fn:x=>5*x**2,
    stops:[1,2,3,5,8,10],drag:([x])=>(x-90)/53,
    model:'取扩散长度尺度为 √(Dt)，扩散系数为 0.20 cm²/s。精确的传播时间还要说明边界与判据。',
    draw:(v,d)=><>
      {label(360,59,'特征时间约为 '+num(d.fn(v))+' s',ink,32)}
      {line(90,365,651,365,muted,3)}{line(90,91,90,365,muted,3)}
      {repeat(3,i=><>{guide(90,365-125*i,620,365-125*i,rule)}{label(78,373-125*i,String(250*i),muted,23,'end')}</>)}
      {curve(t=>[90+53*t,365-2.5*t*t],0,10,blue,5)}
      {guide(90+53*v,365,90+53*v,365-2.5*v*v,teal)}
      {dot(90+53*v,365-2.5*v*v,10,teal)}
      {repeat(6,i=>label(90+106*i,407,String(i*2),muted,24))}
      {label(361,480,'距离 / cm',ink)}
    </>,
  },
  coexistence:{
    min:.55,max:2.8,step:.001,start:2.7,x:'摩尔体积比 Vₘ / Vₘ,c',y:'压强比 p / pc',
    model:'温度为临界温度的 0.90 倍。虚线为均匀模型的延拓，水平实线由麦克斯韦等面积条件确定。液相比例按物质的量计算。',
    stops:[.55,.604,1,1.476,2,2.348,2.8],presets:[[.55,'液态'],[1.476,'两相各半'],[2.8,'气态']],
    fn:v=>v>=vl90&&v<=vg90?ps90:p90(v),compare:p90,legend:['平衡路径','均匀模型'],
    drag:([x])=>.55+(x-82)/252,
    draw:(v,d)=>{
      const X=(u:number)=>82+252*(u-.55),Y=(p:number)=>391-304*(p-.3)
      const l=Math.max(0,Math.min(1,(vg90-v)/(vg90-vl90)))
      return <>
        {label(102,47,'p / pc',muted,23)}{label(395,47,'T / Tc = 0.90    液相占 '+num(100*l,3)+'%',ink,29)}
        {line(82,391,664,391,muted)}{line(82,391,82,88,muted)}
        {repeat(4,i=><>{label(67,Y(.3+.3*i)+9,num(.3+.3*i),muted,22,'end')}
          {guide(82,Y(.3+.3*i),655,Y(.3+.3*i),rule)}</>)}
        {repeat(4,i=>label(X(1+.5*i),431,num(1+.5*i),muted,23))}
        {curve(u=>[X(u),Y(p90(u))],.55,vl90,blue,5)}
        {curve(u=>[X(u),Y(p90(u))],vg90,2.8,blue,5)}
        {path(trace(u=>[X(u),Y(p90(u))],vl90,vg90,260),red,4,'none','9 6')}
        {line(X(vl90),Y(ps90),X(vg90),Y(ps90),teal,5)}
        {guide(X(v),Y(d.fn(v)),X(v),391)}
        {dot(X(v),Y(d.fn(v)),10,ink)}
        {label(360,488,'摩尔体积比',ink)}
      </>
    },
  },
}
