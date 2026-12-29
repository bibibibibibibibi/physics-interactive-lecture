import { type Model, poly, sqrt, ring, exp, sym, path, trace, PI, sin, cos, deg, num, line, label, arrow, curve, guide, dot, repeat, measure, rect, arc, blue, teal, red, muted, ink, rule, ice, mint, violet } from './kit'


// A reproducible sequence makes a rewind show the same detection events.
// The marginal density is a Gaussian envelope times a two-path fringe factor.
function sampleHits() {
  let seed=42751
  const rand=()=>((seed=seed*16807%2147483647)/2147483647)
  return Array.from({length:2048},()=>{
    let x:number
    do {x=rand()*2-1} while (rand()>cos(5*PI*x)**2*exp(-2.1*x*x))
    return 'M'+(355+302*x).toFixed(1)+' '+(96+238*rand()).toFixed(1)+'h.1'
  })
}
let electronHits:string[]|undefined
export const quantum: Record<string,Partial<Model>> = {
  fluxHistory:{
    x:'降温过程',min:0,max:1,step:1,start:0,stops:[0,1],discrete:true,format:v=>v?'降温后':'降温前',
    presets:[[0,'先加弱磁场'],[1,'再降温']],forwardOnly:true,
    model:'初始有静磁场穿过样品。保持弱磁场降温，比较理想零电阻模型与平衡迈斯纳态。忽略长圆柱两端。',
    draw:q=><>
      {repeat(2,i=>{
        const y=72+i*238,ok=!!q&&i===1
        return <>
          {label(43,y-24,i?'Ⅰ类超导体':'仅假设零电阻的模型',ink,27,'start')}
          {rect(93,y+32,524,99,ok?mint:ice,ok?teal:blue,4)}
          {repeat(5,j=>(!ok||j===0||j===4)&&arrow(49,y+j*41,661,y+j*41,blue,3,13))}
          {q===1&&label(360,y+92,i?'内部排磁':'能保留原有磁通',i?teal:ink,27)}
        </>
      })}
    </>,
  },
  metalMode:{
    x:'时间 t/T',min:0,max:1,start:0,step:.005,stops:[0,.25,.5,.75,1],pauseAt:[.25,.75],
    model:'小金属球中传导电子相对正离子背景作偶极振荡，位移已大幅放大。示意集体响应，不能由此定量反推粒径。',
    forwardOnly:true,presets:[[0,'重合'],[.25,'右偏'],[.75,'左偏']],
    draw:(v,_d,s)=>{
      const b=62*sin(2*PI*v)
      return <>
        {label(48,51,'正离子背景',red,26,'start')}
        {label(657,51,'电子云',blue,26,'end')}
        {ring(354,249,155,red,'#fff0e5',4)}
        {ring(354+b,249,155,blue,'#b4d6ff99',4)}
        {Math.abs(b)>32&&repeat(3,j=>{
          const u=sqrt(155**2-((j-1)*77)**2),k=Math.sign(b)
          return <>
            {label(354-k*(u-19),260+(j-1)*77,'+',red,28)}
            {label(354+b+k*(u-19),260+(j-1)*77,'−',blue,28)}
          </>
        })}
        {s>1&&arrow(354+b,249,354-1.3*b,249,teal,5)}
        {dot(354,249,5,red)}{dot(354+b,249,7,blue)}
        {s>1&&label(350,477,'电子云受到恢复力 · 位移放大',teal,26)}
      </>
    },
  },
  laserThreshold:{
    x:'往返强度放大倍数 G',min:1,max:1.5,step:.01,start:1.1,stops:[1,1.1,1.25,1.35,1.5],
    model:'小信号示意。往返保留比例固定为 0.80。假设已满足相位条件，尚未考虑增益饱和。',
    fn:g=>g*.8,y:'往返净倍数',presets:[[1.1,'衰减'],[1.25,'临界'],[1.4,'增长']],
    draw:(g,d,s)=>{
      const f=d.fn(g)
      return <>
        {line(81,51,81,214,ink,10)}{line(563,51,563,214,muted,7,'15 5')}
        {rect(198,75,250,114,mint,teal,9)}
        {arrow(101,107,541,107,red,4)}{arrow(547,157,99,157,red,4)}
        {arrow(577,107,680,107,red,4)}
        {label(622,73,'输出',red,26)}
        {label(333,49,'增益介质',teal,26)}
        {s>=2&&<>
          {label(359,264,'往返保留 80 %　净倍数 '+num(f,3),ink,27)}
          {guide(87,376,625,376,muted)}
          {repeat(5,k=>{
            const h=67*f**k,x=110+113*k
            return <>{rect(x,443-h,55,h,k?f>1?teal:blue:muted)}
              {label(x+27,483,k+' 次',muted,24)}</>
          })}
        </>}
      </>
    },
  },
  gapMove:{
    x:'填补空位的次数',min:0,max:5,step:1,start:0,discrete:true,stops:[0,1,2,3,4,5],
    model:'价带中相邻电子依次向左填补空位，空穴向右移动。只示意电荷转移方向。',
    presets:[[0,'激发'],[3,'三次'],[5,'五次']],forwardOnly:true,
    draw:(n,_d,s)=><>
      {rect(47,68,622,96,ice,blue,8)}{label(638,127,'导带',blue,28,'end')}
      {dot(107,116,15,blue)}{line(100,116,114,116,'white',3)}
      {rect(47,317,622,94,mint,teal,8)}
      {repeat(6,j=>{
        const x=107+100*j
        return n===j?<>{ring(x,364,17,teal,'white',3)}{line(x-8,364,x+8,364,teal,3)}
          {line(x,356,x,372,teal,3)}</>:<>{dot(x,364,15,blue)}{line(x-7,364,x+7,364,'white',3)}</>
      })}
      {n===0?<>{arrow(107,312,107,167,red,5)}{label(136,253,'跨越带隙',red,26,'start')}</>:<>
        {arrow(107+100*n,223,107+100*(n-1),223,blue,5)}
        {arrow(107+100*(n-1),274,107+100*n,274,teal,5)}
        {label(n>2?67:659,231,'价带电子',blue,26,n>2?'start':'end')}
        {label(n>2?67:659,282,'空穴',teal,26,n>2?'start':'end')}
      </>}
      {s>1&&label(360,473,'价带中始终只有一个空位',teal,27)}
    </>,
  },
  slitMomentum:{
    x:'缝宽 a / λ',min:10,max:50,step:.5,start:40,stops:[10,15,20,30,40,50],y:'第一暗纹处 |pₓ| / p',
    fn:a=>1/a,model:'远场单缝衍射，横坐标是横向动量与总动量之比，中央峰按峰值归一。',
    presets:[[10,'窄缝'],[20,'中等'],[40,'宽缝']],
    draw:(a,d,s)=>{
      const p=2500*d.fn(a),f=(t:number)=>Math.abs(t)<1e-9?1:(sin(t)/t)**2
      return <>
        {label(52,50,'狭缝',muted,25,'start')}
        {line(55,99,356-3*a,99,ink,13)}{line(356+3*a,99,656,99,ink,13)}
        {measure(356-3*a,356+3*a,71,'a',teal)}
        {arrow(50,393,669,393,muted,2.3)}
        {curve(x=>[356+2500*x,393-226*f(PI*a*x)],-.12,.12,blue,4.5,860)}
        {s>=2&&repeat(2,i=>{
          const x=356+(i?1:-1)*p
          return <>{guide(x,263,x,403,teal)}{dot(x,393,7,teal)}</>
        })}
        {repeat(3,i=>label(106+250*i,433,['−0.1','0','0.1'][i],ink,23))}
        {label(356,480,'横向动量比  pₓ / p',ink,27)}
      </>
    },
  },
  wellArea:{
    x:'区间右端 b / L',min:0,max:1,step:.01,start:.25,stops:[0,.25,.5,.75,1],
    y:'区间概率',fn:t=>t-sin(2*PI*t)/(2*PI),drag:([x])=>(x-68)/585,
    presets:[[.25,'四分之一'],[.5,'左半阱'],[1,'全阱']],
    model:'无限深势阱基态，从阱的左端开始累加概率。横坐标 x/L，纵坐标为概率密度乘 L。',
    draw:(v,d,s)=>{
      const x=(t:number)=>68+585*t,y=(t:number)=>387-250*sin(PI*t)**2
      return <>
        {label(56,53,'L |ψ₁|²',ink,28,'start')}
        {s>1&&label(664,55,'区间概率  '+num(100*d.fn(v),4)+' %',teal,29,'end')}
        {path(trace(t=>[x(t),y(t)],0,v,180)+'L'+x(v)+' 387Z','none',0,mint)}
        {line(68,387,655,387,ink,2.5)}{line(68,387,68,82,ink,2.5)}
        {repeat(3,i=>label(42,397-125*i,i,muted,24))}
        {curve(t=>[x(t),y(t)],0,1,blue,5)}
        {guide(x(v),95,x(v),387,teal)}{dot(x(v),y(v),9,teal)}
        {repeat(5,i=>label(x(i/4),431,i/4,muted,23))}
        {label(399,484,'x / L',ink,27)}
      </>
    },
  },
  orbitalZ:{
    x:'磁量子数 mℓ',min:-2,max:2,step:1,start:2,discrete:true,stops:[-2,-1,0,1,2],
    model:'轨道角量子数为 2，测量轨道角动量在 z 方向上的投影。虚线是角动量大小给出的上下界。',sceneOnly:true,
    drag:([,y])=>(246-y)/78,presets:[[-2,'−2'],[0,'0'],[2,'+2']],
    draw:(m,_d,s)=><>
      {arrow(209,464,209,24,muted,3)}
      {sym(241,39,'z',muted)}
      {repeat(2,i=>guide(75,246+(i?1:-1)*78*sqrt(6),475,246+(i?1:-1)*78*sqrt(6),rule))}
      {repeat(5,i=>{
        const n=i-2,y=246-78*n,c=m===n?teal:muted
        return <>
          {line(115,y,346,y,c,m===n?5:2)}
          {label(84,y+9,n,c,27)}
          {s>1&&n===m&&<>{dot(209,y,9,teal)}{arrow(388,y,359,y,teal,4)}
            {label(415,y+10,'Lz = '+n+' ℏ',teal,30,'start')}</>}
        </>
      })}
      {label(488,479,'固定 ℓ = 2',ink,27)}
    </>,
  },
  bohrSize:{
    x:'主量子数 n',min:1,max:4,step:1,start:2,discrete:true,stops:[1,2,3,4],
    model:'玻尔圆轨道模型，质子固定。用第一条轨道的半径作单位。',y:'半径 / 第一轨道半径',fn:n=>n*n,
    draw:n=><>
      {repeat(4,k=>ring(276,256,13*(k+1)**2,k+1===n?blue:rule,'none',k+1===n?4.5:2))}
      {line(276,256,276+13*n*n,256,teal,4)}
      {dot(276,256,6,red)}{dot(276+13*n*n,256,7,blue)}
      {label(586,155,'玻尔模型',ink,28)}
      {label(586,235,'n = '+n,blue,30)}
      {label(586,311,'r = '+n*n+' r₁',teal,30)}
      {measure(78,78+52,441,'4 r₁',muted,true)}
    </>,
  },
  gridLoss:{
    x:'运动进度',min:0,max:100,step:.5,start:0,stops:[0,35,64,65,70,85,100],pauseAt:[64,65,70,85],format:q=>num(q,4)+'%',
    model:'忽略初能。加速电压 5.1 V，反向电压 0.5 V。假定电子在取得 4.9 eV 后立即发生激发碰撞。进度不按时间等分。',
    presets:[[64,'碰撞前'],[65,'碰撞后'],[85,'折返']],forwardOnly:true,
    draw:q=>{
      const u=q<65?4.9*Math.min(q,64)/64:q<=70?(q-65)*.04:Math.abs(q-85)/75
      const x=q<=70?97+361*(u+(q>=65?4.9:0))/5.1:458+190*(.2-u)/.5
      return <>
        {label(49,48,'加速  5.1 V',blue,26,'start')}
        {label(662,48,'反向  0.5 V',teal,26,'end')}
        {rect(40,87,645,196,'white',rule,44)}
        {line(83,111,83,258,red,11)}
        {line(458,95,458,273,muted,5,'8 12')}
        {line(648,111,648,258,teal,11)}
        {label(85,326,'阴极',red,25)}{label(458,326,'栅极',muted,25)}{label(645,326,'收集极',teal,25)}
        {guide(92,185,645,185,rule)}
        {ring(444,150,17,q>=65?red:muted,q>=65?'#ffe2d9':ice)}
        {q>=65&&ring(444,150,25,red,'none',2)}
        {dot(x,185,11,blue)}
        {q<85?arrow(x-70,222,x,222,blue,4):q>85&&arrow(x+70,222,x,222,blue,4)}
        {label(354,404,'电子动能  '+num(u,3)+' eV',blue,31)}
        {label(354,476,q<65?'电子被加速':q<70?'原子得到 4.9 eV':q<85?'电子进入反向电场':'电子未到达收集极',ink,26)}
      </>
    },
  },
  closedWave:{
    x:'圆周长 / 波长',min:1,max:6,step:.05,start:2.5,stops:[1,2,2.5,3,4,4.5,5,6],
    model:'沿圆周画出物质波实部的示意。首尾相位相差整周时相同。',presets:[[2,'两周'],[2.5,'两周半'],[3,'三周']],
    draw:(n,_d,s)=>{
      const q=2*PI*n,z=cos(q),whole=Math.abs(n-Math.round(n))<1e-6
      return <>
        {ring(306,238,166,rule)}
        {curve(a=>[(166+31*cos(a*n))*cos(a)+306,238-(166+31*cos(a*n))*sin(a)],0,2*PI,blue,4.8,720)}
        {line(426,238,534,238,muted,2,'6 7')}
        {dot(503,238,9,teal)}
        {dot(472+31*z,238,whole?6:9,whole?teal:red)}
        {label(568,188,'起点',teal,26)}
        {s>1&&label(558,298,whole?'重合':'终点',whole?teal:red,26)}
        {s>1&&label(354,489,whole?'回到相同相位':'相位未能接续',whole?teal:red,29)}
      </>
    },
  },
  hitScreen:{
    x:'累计电子数',min:1,max:2048,step:1,start:8,stops:[1,8,64,256,1024,2048],forwardOnly:true,tourSeconds:8,
    model:'模拟同一制备条件下的逐次探测。横向概率按干涉条纹和衍射包络的乘积取样。',
    presets:[[1,'单次'],[64,'64 次'],[2048,'2048 次']],
    draw:(n,_d,s)=>{
      electronHits??=sampleHits()
      return <>
        {label(47,49,'单电子探测模拟',ink,27,'start')}
        {label(665,49,n+' 次',teal,29,'end')}
        {rect(43,81,624,267,'#0a213e',ink,6)}
        <path d={electronHits.slice(0,Math.round(n)).join('')} stroke="#92f9e3" strokeWidth={n<30?8:4.5} strokeLinecap="round" fill="none" />
        {s>2&&<>
          {line(48,472,663,472,rule,2)}
          {curve(x=>[355+302*x,472-94*cos(5*PI*x)**2*exp(-2.1*x*x)],-1,1,blue,4.2,600)}
          {label(654,399,'相对概率',muted,23,'end')}
        </>}
      </>
    },
  },
  radiantExitance:{
    x:'温度 / K',min:3000,max:6000,step:50,start:4500,stops:[3000,4000,4500,5000,6000],
    presets:[[3000,'3000 K'],[4500,'4500 K'],[6000,'6000 K']],
    model:'两条波长谱共用纵轴标度，以 6000 K 波长谱峰值为单位。总辐出度比计入图外的长波尾部。',
    y:'总辐出度 / 3000 K 时的值',fn:t=>(t/3000)**4,
    drag:([x])=>2898000/Math.max(430,(x-71)/.235),
    draw:(v,d,s)=>{
      const X=(l:number)=>71+.235*l,Y=(l:number,t:number)=>{
        const u=2898000/(6000*l)
        return 366-273*u**5*Math.expm1(4.965114)/Math.expm1(4.965114*u*6000/t)
      }
      const peak=2898000/v
      return <>
        {arrow(71,366,687,366,muted,2.3)}{arrow(71,366,71,61,muted,2.3)}
        {label(66,41,'谱辐出度（同一标度）',ink,25,'start')}
        {label(659,59,num(v)+' K',blue,27,'end')}{label(659,101,'3000 K 参考',teal,25,'end')}
        {path(trace(l=>[X(l),Y(l,v)],1,2500,450)+'L'+X(2500)+' 366Z','none',0,ice)}
        {curve(l=>[X(l),Y(l,v)],1,2500,blue,4.4,450)}
        {curve(l=>[X(l),Y(l,3000)],1,2500,teal,4.4,450)}
        {s>1&&<>{guide(X(peak),Y(peak,v),X(peak),366,blue)}{dot(X(peak),Y(peak,v),7,blue)}
          {label(X(peak)+19,Y(peak,v)-8,num(peak,3)+' nm',blue,25,'start')}</>}
        {repeat(6,i=><>{line(X(i*500),366,X(i*500),376,muted,2)}{label(X(i*500),405,i*500,muted,22)}</>)}
        {label(656,446,'波长 / nm',muted,24,'end')}
        {s>=3&&label(355,490,'全谱面积比  '+num(d.fn(v),4),ink,28)}
      </>
    },
  },
  collectorIV:{
    min:-1.8,max:2,step:.01,start:-1.24,x:'阳极相对阴极电压 / V',stops:[-1.8,-1.24,-.6,0,.7,1.4,2],
    presets:[[-1.24,'遏止'],[0,'零偏压'],[1.6,'饱和']],
    model:'固定频率与材料，示意两种不同光强。曲线用平滑过渡表示收集效率，不表示实测数据。',
    sceneOnly:true,drag:([x])=>(x-349)/150,
    draw:(v,_d,s)=>{
      const X=(q:number)=>349+150*q,Y=(q:number,n:number)=>{
        const z=Math.min(1,Math.max(0,(q+1.24)/2.5))
        return 401-135*n*z*z*(3-2*z)
      }
      return <>
        {arrow(59,401,680,401,muted,2.6)}{arrow(349,440,349,72,muted,2.6)}
        {label(326,57,'光电流',ink,26,'end')}{label(657,444,'U / V',ink,25,'end')}
        {repeat(2,i=>{
          const n=i+1,c=i?blue:teal
          return <>{curve(q=>[X(q),Y(q,n)],-1.24,2,c,4.4)}
            {label(604,Y(2,n)-28,i?'两倍光强':'原光强',c,26)}
            {dot(X(v),Y(v,n),9,c)}</>
        })}
        {guide(X(v),83,X(v),401,rule)}
        {label(346,438,'0',muted,24)}
        {line(X(-1.24),392,X(-1.24),413,red,3.6)}
        {s>1&&label(X(-1.24),444,'−1.24 V',red,25)}
        {s>2&&label(354,490,'示意曲线 · 频率相同',muted,25)}
      </>
    },
  },
  comptonLines:{
    x:'散射角 / °',min:0,max:180,step:1,start:90,y:'峰位差 / pm',fn:t=>2.42631*(1-cos(t*deg)),
    model:'入射波长 100 pm。线宽与相对强度为示意，近似不移的谱线忽略整原子反冲。',
    stops:[0,30,60,90,120,150,180],presets:[[0,'正向'],[90,'直角'],[180,'反向']],
    draw:(t,d,s)=>{
      const x=(w:number)=>176+90*w,p=d.fn(t)
      const y=(u:number,b:number,h:number)=>394-h*exp(-.5*((u-b)/.144)**2)
      return <>
        {arrow(54,394,684,394,muted,2.4)}
        {arrow(64,405,64,54,muted,2.4)}
        {label(75,34,'相对强度示意',ink,25,'start')}
        {label(671,50,'散射角  '+num(t)+'°',ink,26,'end')}
        {curve(u=>[x(u),y(u,0,247)],-1.2,5.5,teal,4,480)}
        {curve(u=>[x(u),y(u,p,198)],-1.2,5.5,blue,4,480)}
        {s>=2&&<>
          {guide(x(p),145,x(p),394,blue)}
          {p>.03&&measure(x(0),x(p),125,'',ink)}
          {label(346,97,'Δλ = '+num(p,4)+' pm',blue,28)}
        </>}
        {repeat(6,j=><>{line(x(j),394,x(j),404,muted,2.2)}{label(x(j),435,j+100,muted,22)}</>)}
        {label(661,484,'波长 / pm',muted,26,'end')}
      </>
    },
  },
  'kin15-14':{
    stops:[0,.05,.1,.15,.2,.3],presets:[[0,'初始'],[.05,'0.05 nm'],[.1,'0.1 nm']],
    drag:([,y])=>(292-y)/550,
    draw:(h,d,s)=>{
      const y=292-550*h,g=d.fn(h)
      return <>
        {poly([[105,47],[403,47],[270,y],[237,y]],ice,blue,4)}
        {label(253,91,'金属针尖',blue,25)}
        {rect(50,368,407,76,mint,teal,4)}
        {repeat(8,i=>ring(78+i*50,350,23,teal,'white',3))}
        {label(250,421,'样品',teal,27)}
        {repeat(6,i=><g opacity={.1+.9*sqrt(g)}>{line(240+i*6,y+6,240+i*6,324,red,3)}</g>)}
        {guide(290,292,463,292,muted)}
        {guide(275,y,455,y,blue)}
        {h>0&&arrow(429,292,429,y,blue,3)}
        {label(470,301,'初始',muted,23,'start')}
        {rect(557,98,65,289,'#edf2f9')}
        {rect(557,387-289*g,65,289*g,red)}
        {label(589,65,'电流比',red,27)}
        {s>1&&label(590,437,num(g*100,3)+'%',red,28)}
      </>
    },
  },
  stmTrack:{
    x:'扫描位置 / nm',min:0,max:4,step:.01,start:2,presets:[[0,'平面'],[2,'台阶'],[4,'扫完']],stops:[0,1,1.5,2,3,3.5,4],
    model:'样品台阶起伏 0.1 nm，固定偏压与局部电子态，比较恒流模式的高度与恒高模式的电流。',
    drag:([x])=>(x-60)/150,
    draw:(v,_,s)=>{
      const x=60+150*v,u=(a:number)=>.5*(Math.tanh((a-1.1)*7)-Math.tanh((a-2.85)*7))
      return <>
        {repeat(2,i=>{
          const y=213+214*i,h=y-85-(i?43*u(v):0)
          return <>
            {label(46,y-180,i?'恒流 · 调高度':'恒高 · 读电流',ink,25,'start')}
            {label(670,y-180,i?'上移 '+num(.1*u(v),2)+' nm':'电流 × '+num(exp(2*u(v)),3),i?teal:red,25,'end')}
            {path(trace(a=>[60+a*150,y-43*u(a)],0,4,200)+' L660 '+(y+13)+' H60 Z',muted,3,ice)}
            {curve(a=>[60+a*150,y-85-(i?43*u(a):0)],0,v,teal,3)}
            {poly([[x-36,h-40],[x+36,h-40],[x,h]],mint,teal,3)}
            {guide(x,h,x,y-43*u(v),red)}
          </>
        })}
        {s>1&&label(353,470,'表面起伏与间距已放大',muted,23)}
      </>
    },
  },
  'kin15-15':{
    stops:[1,2,5,10,15,20],presets:[[2,'2 nm'],[5,'5 nm'],[10,'10 nm']],
    drag:([x,y])=>Math.hypot(x-214,y-229)/9.5,
    draw:(r,d,s)=>{
      const a=9.5*r
      return <>
        {ring(214,229,a,blue,ice,4)}
        {line(214,229,214+a,229,teal,4)}
        {dot(214,229,5,teal)}
        {measure(214,214+95,451,'10 nm',muted,true)}
        {label(464,81,'等总体积的样品',ink,26,'start')}
        {label(568,180,'颗粒数比',muted,25)}
        {label(568,229,num((10/r)**3,4),blue,31)}
        {s>1&&<>
          {label(568,320,'总表面积比',muted,25)}
          {label(568,369,num(d.fn(r)/.3,4),teal,31)}
        </>}
        {label(684,469,'以 10 nm 为基准',muted,25,'end')}
      </>
    },
  },
  boxGap:{
    min:.5,max:2,x:'阱宽比 L/L₀',step:.01,start:1,stops:[.5,1,1.5,2],presets:[[.5,'半宽'],[1,'原宽'],[2,'两倍宽']],
    model:'无限深方势阱，第一激发能相对参考值。竖轴刻度以原阱的基态能量为单位。',fn:l=>1/(l*l),y:'能级间隔比',
    draw:(l,d,s)=>{
      const a=78+220*l,y1=439-22*d.fn(l),y2=439-88*d.fn(l)
      return <>
        {line(78,37,78,439,ink,4)}
        {line(a,37,a,439,ink,4)}
        {line(78,439,a,439,ink,4)}
        {line(78,y1,a,y1,blue,4)}
        {line(78,y2,a,y2,teal,4)}
        {arrow(a+47,(y1+y2)/2,a+47,y2,red,3,14)}
        {arrow(a+47,(y1+y2)/2,a+47,y1,red,3,14)}
        {s>1&&label(680,52,'间隔比  '+num(d.fn(l),3),red,25,'end')}
        {measure(78,a,455,'阱宽',muted,true)}
      </>
    },
  },
  'kin15-11':{
    stops:[0,.2,.4,.5,.6,.8,1],presets:[[.2,'吸收'],[.5,'等布居'],[.8,'放大']],
    drag:([x])=>(x-78)/550,
    draw:(p,d,s)=>{
      const g=d.fn(p)
      return <>
        {repeat(2,i=>{
          const c=i?blue:teal,y=i?278:98,q=i?1-p:p
          return <>
            {label(77,y-31,i?'下能级':'上能级',c,28,'start')}
            {label(635,y-31,num(100*q)+'%',c,26,'end')}
            {rect(78,y,550,39,'#edf2f9')}
            {rect(78,y,550*q,39,c)}
            {guide(353,y-12,353,y+52,ink)}
          </>
        })}
        {s>1&&<>
          {label(79,464,'吸收占优',blue,25,'middle')}
          {label(639,464,'发射占优',teal,25,'middle')}
          {line(78,403,628,403,rule,3)}
          {arrow(353,403,353+275*g,403,g<0?blue:teal,6)}
          {dot(353,403,6,ink)}
          {label(353,478,'相对净增益  '+num(g),ink,26)}
        </>}
      </>
    },
  },
  'kin15-12':{
    presets:[[270,'270 K'],[300,'300 K'],[330,'330 K']],
    draw:(t,d,s)=>{
      const n=d.fn(t),q=n*11
      return <>
        {rect(64,60,318,81,ice,blue)}
        {rect(64,332,318,89,mint,teal)}
        {label(100,109,'导带',blue,26,'start',false)}
        {label(100,386,'价带',teal,26,'start',false)}
        {arrow(254,352,254,109,red,4)}
        {dot(254,90,12,blue)}
        {ring(254,381,11,teal,'white')}
        {label(232,237,'带隙  1.12 eV',ink,25,'end')}
        {label(674,60,'本征浓度比',ink,26,'end')}
        {repeat(2,i=>{
          const y=420-(i?q:11),c=i?teal:muted,x=467+111*i
          return <>
            {rect(x,y,61,420-y,c)}
            {label(x+30,y-16,i?num(n,3):'1',c,25)}
            {label(x+30,467,(i?t:300)+' K',c,25)}
          </>
        })}
        {s>1&&label(225,471,'电子与空穴成对出现',ink,24)}
      </>
    },
  },
  junction:{
    min:-.6,max:.6,step:.01,start:0,x:'外加电压 / V',y:'耗尽层宽度比',fn:v=>sqrt(1-v/.8),
    model:'对称突变结耗尽近似，内建电势 0.8 V。p 端相对 n 端的电势为正时是正偏。',
    stops:[-.6,-.4,0,.4,.6],presets:[[-.4,'反偏'],[0,'无偏'],[.4,'正偏']],
    draw:(v,d,s)=>{
      const b=116*d.fn(v)
      return <>
        {rect(52,118,308,183,'#ffeae6')}{rect(360,118,308,183,ice)}
        {rect(360-b,118,2*b,183,'#f7f7ef',muted,0,2)}
        {label(101,93,'p 区',red,29)}
        {label(614,93,'n 区',blue,29)}
        {repeat(30,i=>{
          const m=i%5,k=Math.floor(i/5),u=16+30*m,x=360+((k%2)*2-1)*u,y=151+57*Math.floor(k/2)
          return u+9<b&&label(x,y,k%2?'+' : '−',k%2?red:blue,27)
        })}
        {arrow(360+b*.7,67,360-b*.7,67,teal,4)}
        {label(360,43,'内建电场方向',teal,25)}
        {measure(360-b,360+b,336,'耗尽层',muted,true)}
        {s>1&&label(356,459,'势垒电势差  '+num(.8-v)+' V',ink,28)}
      </>
    },
  },
  'kin15-13':{
    stops:[0,.3,.5,.7,.71,.8,1],presets:[[.5,'0.50'],[.7,'0.70'],[.71,'0.71']],
    draw:(t,d,s)=>{
      const ok=d.fn(t)>.5
      return <>
        {label(55,50,'长圆柱中部 · 纵剖面',ink,26,'start')}
        {rect(48,179,621,164,ok?mint:ice,ok?teal:muted,6)}
        {repeat(9,i=>{
          const y=89+i*43
          return ok&&y>179&&y<343 ? null : arrow(30,y,688,y,blue,3,16)
        })}
        {s>1&&label(358,241,ok?'体内磁场近于零':'外场穿过样品',ok?teal:muted,28)}
        {label(356,487,ok?'迈斯纳态':'正常态',ok?teal:muted,27)}
      </>
    },
    reading:t=>'临界场比 '+num(1-t*t,4)+'　外场比 0.50',
  },
  'kin15-9':{
    stops:[0,.5,1,1.5,2,3,5],presets:[[0,'原点'],[1,'a₀'],[2,'2 a₀']],
    drag:([x,y])=>Math.hypot(x-244,y-250)/42,
    draw:(u,d,s)=><>
      {repeat(112,i=>ring(244,250,1.92*(i+.5),'rgba(24,84,197,'+Math.exp(-2*1.92*(i+.5)/42)+')','none',2))}
      {ring(244,250,42,rule,'none',1.8)}
      {ring(244,250,42*u,teal,'none',3.5)}
      {line(244,250,244+42*u,250,teal)}
      {dot(244+42*u,250,7,teal)}
      {label(45,43,'1s 态 · 过核截面',ink,25,'start')}
      {label(44,486,'半径  '+num(u)+' a₀',teal,27,'start')}
      {repeat(s>1?2:1,i=>{
        const y=162+178*i,q=i?d.compare!(u):d.fn(u),c=i?teal:blue
        return <>
          {label(481,y-28,i?'径向密度':'空间密度',c,27,'start')}
          {rect(479,y,184,27,'#edf1f6')}
          {rect(479,y,184*q,27,c)}
          {label(659,y+69,num(q,3),c,26,'end')}
        </>
      })}
      {label(679,475,'各自峰值为 1',muted,24,'end')}
    </>,
  },
  'kin15-10':{
    stops:[1,2,3,4,5,6,7],presets:[[1,'第一层'],[2,'第二层'],[3,'第三层']],
    draw:(n,d,s)=><>
      {label(58,49,'亚层',ink,26,'start')}
      {label(289,49,'每格一个空间轨道',ink,26)}
      {label(649,49,'容量',ink,26,'end')}
      {repeat(n,i=>{
        const y=99+i*47,c=i%2?teal:blue
        return <>
          {label(88,y+9,n+'spdfghi'[i],c,27)}
          {repeat(2*i+1,j=>{
            const x=157+34*j
            return <>
              {rect(x,y-16,30,33,'white',c,3,2)}
              {s>1&&<>{arrow(x+10,y+11,x+10,y-11,c,2,8)}{arrow(x+21,y-11,x+21,y+11,c,2,8)}</>}
            </>
          })}
          {label(644,y+9,String(2*(2*i+1)),c,27,'end')}
        </>
      })}
      {label(355,469,num(d.fn(n))+' 个空间轨道　最多 '+num(d.compare!(n))+' 个电子',ink,28)}
    </>,
  },
  orbitalFill:{
    min:1,max:10,step:1,start:6,discrete:true,x:'原子序数 Z',stops:[1,2,3,4,5,6,7,8,9,10],presets:[[2,'氦'],[3,'锂'],[6,'碳']],
    model:'前十种中性原子的基态排布。简并的 2p 轨道用一个可选的等价排布表示。',
    draw:z=>{
      const p=Math.max(0,z-4)
      return <>
        {label(52,51,'基态　'+'氢氦锂铍硼碳氮氧氟氖'[z-1],ink,30,'start')}
        {arrow(127,460,127,98,muted,3)}
        {label(76,119,'能量',muted,25)}
        {repeat(5,i=>{
          const y=i<2?422-169*i:128,x=i<2?220:220+(i-2)*145
          const q=i<2?Math.min(2,Math.max(0,z-2*i)):Number(p>=i-1)+Number(p>=i+2)
          return <>
            {line(x,y,x+102,y,muted,4)}
            {q>0&&arrow(x+32,y-9,x+32,y-74,blue,4)}
            {q>1&&arrow(x+70,y-74,x+70,y-9,teal,4)}
            {(i<2||i===3)&&label(x+51,y+38,['1s','2s','','2p'][i],ink,26)}
          </>
        })}
        {label(658,475,'能级间距示意',muted,24,'end')}
      </>
    },
  },
  'kin15-6':{
    stops:[25,50,100,200,400,500],presets:[[100,'100 V'],[200,'200 V'],[400,'400 V']],
    draw:(v,d,s)=>{
      const l=d.fn(v),scale=1.18
      return <>
        {label(57,55,'同一段空间中的波长',ink,27,'start')}
        {repeat(2,i=>{
          const y=i?324:152,c=i?blue:muted,q=i?l:d.fn(100)
          return <>
            {line(62,y,652,y,rule,2)}
            {curve(x=>[62+x*scale,y-47*cos(2*PI*x/q)],0,500,c,4.4,450)}
            {guide(62,y-55,62,y+63,c)}
            {guide(62+q*scale,y-55,62+q*scale,y+63,c)}
            {measure(62,62+q*scale,y+63,'',c)}
            {label(651,y+78,(i?num(v):'100')+' V',c,27,'end')}
          </>
        })}
        {s>1&&label(353,479,'λ = '+num(l,4)+' pm',blue,29)}
      </>
    },
    plotReading:'低速电子　从静止加速',reading:()=> '曲线表示空间相位，横向跨度 500 pm',
  },
  'kin15-7':{
    stops:[.1,.25,.5,1,1.5,2],step:.01,presets:[[.5,'0.5 nm'],[1,'1 nm'],[2,'2 nm']],
    draw:(x,d,s)=><>
      {repeat(2,i=>{
        const y=174+226*i,q=i?d.fn(x):x,c=i?teal:blue
        const r=q*(i?34:86)
        return <>
          {label(56,y-125,i?'动量分布':'位置分布',c,26,'start')}
          {label(668,y-125,num(q,4)+(i?' ℏ/nm':' nm'),c,26,'end')}
          {arrow(49,y,671,y,muted,2)}
          {guide(360,y-111,360,y+15,muted)}
          {curve(u=>[360+u,y-105*exp(-.5*(u/r)**2)],-300,300,c,4.3,650)}
          {s>1&&<>
            {guide(360+r,y-64,360+r,y+30,c)}
            {measure(360,360+r,y+28,i?'Δpₓ':'Δx',c,true)}
          </>}
        </>
      })}
    </>,
    plotReading:'曲线上取等号　曲线下方不允许',reading:()=> '最小不确定度高斯态　各自峰高归一',
  },
  'kin15-8':{
    stops:[0,.25,.5,.75,1],presets:[[.25,'左峰'],[.5,'阱中心'],[.75,'右峰']],
    draw:(x,d,s)=>{
      const h=64+588*x
      return <>
        {repeat(2,i=>{
          const y=184+216*i,c=i?teal:blue,q=(i?d.compare!:d.fn)
          return <>
            {label(58,y-130,'n = '+(i+1),c,27,'start')}
            {label(657,y-130,'L |ψ|² = '+num(q(x),3),c,26,'end')}
            {line(64,y,652,y,muted,2)}
            {line(64,y-108,64,y,muted,4)}{line(652,y,652,y-108,muted,4)}
            {path(trace(u=>[64+588*u,y-50*q(u)],0,1,240)+'Z',c,4,i?mint:ice)}
            {s>1&&guide(h,y-116,h,y+18,muted)}
            {dot(h,y-50*q(x),9,c)}
          </>
        })}
        {label(63,446,'0',muted,24)}
        {sym(652,446,'L',muted,27)}
        {label(359,474,'x / L = '+num(x),ink,28)}
      </>
    },
  },
  wellState:{
    min:1,max:6,step:1,start:2,discrete:true,stops:[1,2,3,4,5,6],presets:[[1,'基态'],[2,'n = 2'],[3,'n = 3']],
    x:'量子数 n',y:'能量比 Eₙ / E₁',fn:n=>n*n,model:'无限深方势阱，比较实的定态空间波函数及其模平方。横向为 x/L。',
    draw:(n,d,s)=><>
      {label(54,47,'空间波函数',blue,28,'start')}
      {label(654,47,'E = '+num(d.fn(n))+' E₁',ink,26,'end')}
      {line(70,159,650,159,muted,2)}
      {curve(z=>[70+580*z,159-76*sin(PI*n*z)],0,1,blue,4.6,340)}
      {repeat(n+1,j=><>
        {guide(70+j*580/n,159,70+j*580/n,431,rule)}
        {dot(70+j*580/n,159,6,red)}
      </>)}
      {s>1&&<>
        {label(54,290,'概率密度',teal,27,'start')}
        {line(70,431,650,431,muted,2)}
        {curve(z=>[70+580*z,431-116*sin(PI*n*z)**2],0,1,teal,4.6,480)}
        {repeat(n+1,j=>dot(70+j*580/n,431,6,red))}
      </>}
      {label(357,480,'内部节点数  '+(n-1),muted,26)}
    </>,
  },
  'kin15-1':{
    presets:[[3000,'3000 K'],[6000,'6000 K'],[9000,'9000 K']],
    drag:([x])=>2898000/Math.max(300,(x-76)/.235),
    draw:(t,d,s)=>{
      const peak=d.fn(t),X=(u:number)=>76+.235*u
      const y=(l:number,m:number)=>{
        const z=4.965114*2898000/m/Math.max(1,l)
        return 400-296*(z/4.965114)**5*Math.expm1(4.965114)/Math.expm1(z)
      }
      return <>
        {rect(X(380),69,X(780)-X(380),331,mint)}
        {label((X(380)+X(780))/2,62,'可见光',teal,25)}
        {arrow(76,400,681,400,muted,2.5)}
        {arrow(76,400,76,53,muted,2.5)}
        {label(679,45,'各自峰值归一',muted,25,'end')}
        {repeat(6,i=><>{line(X(500*i),400,X(500*i),408,muted,2)}{label(X(500*i),438,String(i*500),muted,22)}</>)}
        {label(669,481,'波长 / nm',muted,25,'end')}
        {s>1&&t!==3000&&curve(l=>[X(l),y(l,3000)],1,2500,rule,3.2,360)}
        {curve(l=>[X(l),y(l,t)],1,2500,blue,5.4,420)}
        {guide(X(peak),107,X(peak),400,blue)}
        {dot(X(peak),104,8,blue)}
        {label(X(peak)+(peak>1600?-20:20),101,num(peak,4)+' nm',blue,28,peak>1600?'end':'start')}
        {s>1&&t!==3000&&label(686,351,'灰线 3000 K',muted,24,'end')}
      </>
    },
  },
  'kin15-2':{
    stops:[500,600,700,800,900,1000,1100],presets:[[500,'阈频'],[600,'600 THz'],[900,'900 THz']],
    draw:(f,d,s)=>{
      const k=d.fn(f),x=52+125*2.068,z=x+k*125
      return <>
        {label(52,53,'单个光子能量',blue,29,'start')}
        {rect(52,87,z-52,52,ice,blue,6)}
        {measure(52,z,161,num(.004136*f,4)+' eV',blue,true)}
        {label(52,265,'逸出功',red,28,'start')}
        {rect(52,289,x-52,54,'#ffece6',red,4)}
        {guide(x,214,x,377,muted)}
        {label(176,389,'2.068 eV',red,27)}
        {s>1&&<>
          {label(x+30,265,'最大初动能',teal,28,'start')}
          {k>0&&rect(x,289,z-x,54,mint,teal,5)}
          {label(x+154,389,num(k,4)+' eV',teal,27)}
          {label(346,471,'遏止电压  '+num(k,4)+' V',ink,29)}
        </>}
      </>
    },
  },
  photonFlux:{
    min:1,max:5,step:1,start:2,stops:[1,2,3,4,5],discrete:true,
    x:'光强倍数',y:'饱和光电流倍数',fn:i=>i,model:'同一材料，800 THz 的光，单光子过程。量子效率恒定，电流达到饱和。',
    draw:(i,d,s)=><>
      {rect(303,57,44,341,ice,blue,5)}
      {rect(611,57,19,341,mint,teal,5)}
      {label(149,39,'入射光',violet)}{label(510,39,'逸出电子',teal)}
      {repeat(i,j=>{
        const y=226+(j-(i-1)/2)*66
        return <>
          {curve(a=>[39+210*a,y+14*sin(8*PI*a)],0,1,violet,4)}
          {arrow(244,y,291,y,violet,4,14)}
          {dot(380,y,9,teal)}{arrow(395,y,535,y,teal,4)}
        </>
      })}
      {label(323,437,'阴极',blue)}
      {label(617,437,'阳极',teal)}
      {s>1&&label(349,487,'饱和电流 × '+num(d.fn(i))+'　　遏止电压不变',ink,26)}
    </>,
  },
  'kin15-3':{
    stops:[0,30,60,90,120,150,180],presets:[[0,'正向'],[90,'直角'],[180,'反向']],
    drag:([x,y])=>Math.atan2(Math.max(0,291-y),x-350)/deg,
    draw:(t,d,s)=>{
      const a=t*deg,x=350+213*cos(a),y=291-213*sin(a)
      const f=100/(100+d.fn(t)),px=1-f*cos(a),py=f*sin(a)
      const scale=126/Math.max(.001,Math.hypot(px,py))
      return <>
        {guide(350,291,665,291,muted)}
        {arrow(42,291,350,291,blue,5)}
        {label(52,342,'入射光子',blue,25,'start')}
        {arrow(350,291,x,y,teal,5)}
        {label(x,y-24,'散射光子',teal,26)}
        {dot(350,291,8,ink)}
        {arc(350,291,61,0,a,muted)}
        {t>0&&s>1&&<>
          {arrow(350,291,350+scale*px,291+scale*py,red,4)}
          {label(375+scale*px,323+scale*py,'反冲电子',red,24,'start')}
        </>}
        {label(657,45,'θ = '+num(t)+'°',ink,28,'end')}
        {label(40,467,'Δλ = '+num(d.fn(t),4)+' pm',ink,28,'start')}
      </>
    },
    plotReading:'电子初始静止　只读波长改变量',reading:()=>'$\\lambda_0=100\\,\\mathrm{pm}$　箭头只标方向',
  },
  'kin15-4':{
    presets:[[1,'n = 1'],[2,'n = 2'],[5,'n = 5']],stops:[1,2,3,5,7,10],
    draw:(n,d,s)=>{
      const y=(j:number)=>66+372/(j*j)
      return <>
        {label(61,40,'氢原子能级 / eV',ink,26,'start')}
        {guide(59,66,316,66,muted)}
        {repeat(11,i=>line(60,y(i+1),304,y(i+1),i+1===n?blue:i===n?teal:rule,i+1===n||i===n?5:2))}
        {label(180,479,'−13.6',muted,25)}
        {guide(303,y(n),401,372,blue)}
        {guide(303,y(n+1),401,134,teal)}
        {label(684,40,'相邻两级 · 放大',ink,26,'end')}
        {line(401,372,671,372,blue,5)}
        {label(670,415,'n = '+n,blue,27,'end')}
        {line(401,134,671,134,teal,5)}
        {label(670,109,'n = '+(n+1),teal,27,'end')}
        {s>1&&<>
          {arrow(459,363,459,143,red)}
          {label(593,237,'吸收',red,24)}
          {label(590,278,num(d.fn(n),4)+' eV',red,25)}
        </>}
      </>
    },
  },
  balmer:{
    min:3,max:9,step:1,start:3,discrete:true,x:'上能级 n',y:'真空波长 / nm',
    fn:n=>1e9/(10967758.34*(.25-1/n**2)),model:'巴耳末系，均跃迁到 n = 2；采用氢原子里德伯常量。',
    stops:[3,4,5,6,7,8,9],presets:[[3,'红线'],[4,'蓝绿线'],[6,'紫线']],
    draw:(n,d,s)=>{
      const X=(k:number)=>55+1.8*(d.fn(k)-360)
      return <>
        {label(54,44,'不同起点，同一终点',ink,27,'start')}
        {line(64,95,450,95,teal,4)}{label(600,104,'n = '+n,teal)}
        {line(64,246,450,246,muted,4)}{label(600,255,'n = 2',muted)}
        {arrow(161,102,161,238,blue)}
        {label(420,178,num(d.fn(n),4)+' nm',blue,29)}
        {rect(53,298,614,111,'#0b1c35')}
        {repeat(7,i=><g opacity={n===i+3?1:.45}>{line(X(i+3),313,X(i+3),394,['#ff5a52','#6ffbf7','#7e9eff','#c49aff'][Math.min(3,i)],n===i+3?7:3)}</g>)}
        {s>1&&arrow(X(n),454,X(n),417,blue,4)}
        {label(50,486,'360 nm',muted,24,'start')}{label(672,486,'700 nm',muted,24,'end')}
      </>
    },
  },
  'kin15-5':{
    stops:[1,2,3,4,5,6],presets:[[1,'第一谷'],[3,'第三谷'],[6,'第六谷']],
    draw:(n,d,s)=>{
      const X=(v:number)=>65+18.3*v
      return <>
        {repeat(2,j=>{
          const y=200+j*203,c=j?teal:blue,f=j?d.compare!:d.fn
          const Y=(v:number)=>y-Math.min(1,v/2.45)*(21+98*(1-cos(PI*2*(v-1.5*j)/4.9))*.5)
          return <>
            {label(52,y-150,j?'恒定偏移 1.5 V':'无偏移',c,25,'start')}
            {arrow(65,y,689,y,muted,2)}
            {curve(v=>[X(v),Y(v)],j*1.5,33,c,4.5,440)}
            {repeat(6,i=>dot(X(f(i+1)),y-21,5,c))}
            {dot(X(f(n)),y-21,10,red)}
            {label(669,y-151,num(f(n))+' V',c,26,'end')}
          </>
        })}
        {s>1&&measure(X(d.compare!(Math.min(n,5))),X(d.compare!(Math.min(n,5)+1)),428,'4.9 V',red,true)}
      </>
    },
    plotReading:'斜率表示相邻极小值间的电压差',reading:()=> '横向为加速电压，纵向为示意电流',
  },
}
