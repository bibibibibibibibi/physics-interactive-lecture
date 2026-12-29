import {
  type Model, type Picture, blue, teal, red, ink, muted, rule, ice, mint, deg, PI,
  sin, cos, abs, sqrt, num, cross, label, line, guide, ring, dot, rect, arrow, curve, repeat, charge,
} from '../teaching/figures/kit'

function lab(x:string, range:[number,number,number,number], stops:number[], model:string,
  y:string, fn:(v:number)=>number, draw:Picture, settings:Partial<Model>={}):Partial<Model>{
  const [min,start,max,step]=range
  return {x,min,start,max,step,stops,model,y,fn,draw,...settings}
}

function poles(x:number,y:number,w:number,forward:boolean) {
  return <g>
    {rect(x,y,w/2,52,forward?ice:mint,forward?blue:teal,6)}
    {rect(x+w/2,y,w/2,52,forward?mint:ice,forward?teal:blue,6)}
    {label(x+w/4,y+36,forward?'S':'N',ink)}
    {label(x+3*w/4,y+36,forward?'N':'S',ink)}
  </g>
}

export const experiments:Record<string,Partial<Model>>={
  firstMagnetization:lab('外场 H / H₀',[0,0,4,.01],[0,.5,2,4],
    '从退磁状态单调增场的示意模型，H₀ = 0.15 Mₛ。取 M/Mₛ = tanh(H/H₀)，仅说明饱和与磁感应强度的区别。',
    'M / Mₛ',Math.tanh,h=>{
      const y=(t:number)=>375-174*Math.tanh(t)
      const x=94+h*137
      return <>
        {label(194,43,'磁化 M / Mₛ',blue,26)}{label(506,43,'磁感应 B / (μ₀Mₛ)',teal,26)}
        {arrow(94,375,673,375,muted,2.6)}{arrow(94,375,94,65,muted,2.6)}
        {guide(94,201,647,201,rule)}{label(64,211,'1',muted)}
        {repeat(5,i=>label(94+137*i,412,String(i),muted,24))}
        {label(590,448,'H / H₀',muted,25)}
        {curve(t=>[94+137*t,y(t)],0,4,blue,5)}
        {curve(t=>[94+137*t,y(t)-26.1*t],0,4,teal,5)}
        {guide(x,375,x,y(h)-26.1*h)}
        {dot(x,y(h)-26.1*h,9,teal)}{dot(x,y(h),8,blue)}
        {label(290,317,h===0?'退磁起点':'从零开始增场',ink,25)}
      </>
    },{compare:h=>Math.tanh(h)+.15*h,legend:['M / Mₛ','B / (μ₀Mₛ)'],drag:([x])=>(x-94)/137}),
  thermalOrder:lab('温度 T / Tc',[0,.5,1.5,.01],[0,.5,1,1.5],
    '零外场下同一小区域内的局部磁矩。箭头只示意取向关联的变化，有限数量的箭头不用于拟合磁化曲线。',
    '约化温度',v=>v,t=>{
      const spread=Math.min(1,t)**2
      return <>
        {label(360,53,'无外场 · 局部磁矩取向示意',ink,27)}
        {rect(47,82,626,285,ice,rule,16)}
        {repeat(32,i=>{
          const x=104+73*(i%8),y=128+64*Math.floor(i/8)
          const angle=spread*(((i%16)*2.4)%(2*PI)+(i<16?0:PI)-1.5*PI)
          const dx=23*cos(angle),dy=23*sin(angle)
          return arrow(x-dx,y-dy,x+dx,y+dy,teal,5,14)
        })}
        {label(360,428,t>=1?'失去长程有序，局部磁矩仍在':'温度低于居里温度，取向相关',blue,26)}
      </>
    },{reading:t=>t<1?'低于居里温度':t===1?'居里温度':'高于居里温度'}),
  windingOverlap:lab('覆盖比例 ℓ / ℓ₀',[0,.75,1,.01],[0,.5,.75,1],
    '固定长内管和两个匝密度，外绕组覆盖长度从零增加到 ℓ₀。场集中于内管内，忽略端部效应。',
    'M / M₀',v=>v,v=>{
      const half=231*v
      return <>
        {label(360,43,'内管截面积 S　·　外管匝密度不变',ink,26)}
        {rect(63,179,594,122,mint)}
        {repeat(34,i=><ellipse cx={63+18*i} cy={240} rx={15} ry={61} fill="none" stroke={teal} strokeWidth={2.3}/>)}
        {repeat(3,i=>arrow(76,209+31*i,645,209+31*i,teal,4,14))}
        {v>0&&<>
          {repeat(Math.max(1,Math.round(18*v)),i=>{
            const n=Math.max(1,Math.round(18*v))
            return <ellipse cx={360+half*((2*i+1)/n-1)} cy={240} rx={22} ry={102} fill="none" stroke={blue} strokeWidth={4}/>
          })}
          {line(360-half,102,360+half,102,blue)}
          {repeat(2,i=>line(360+(2*i-1)*half,90,360+(2*i-1)*half,118,blue))}
          {label(360,92,'ℓ = '+num(v,2)+' ℓ₀',blue,25)}
        </>}
        {label(360,404,'内管产生的磁场',teal,26)}
        {label(360,447,'外管磁通链与覆盖长度成正比',blue,25)}
      </>
    },{drag:([x])=>abs(x-360)/231}),
  decayPeaks:lab('阻尼比 ζ',[.02,.08,.18,.01],[.02,.08,.15,.18],
    '欠阻尼，自静止释放。横轴以固有角频率归一化，标记初始峰和后两个同号峰。峰比与初始振幅无关。',
    '相邻正峰之比',z=>Math.exp(2*PI*z/sqrt(1-z*z)),z=>{
      const w=sqrt(1-z*z),period=2*PI/w
      const x=(t:number)=>64+40*t
      const y=(t:number)=>235-140*Math.exp(-z*t)*(cos(w*t)+z*sin(w*t)/w)
      return <>
        {arrow(64,235,675,235,muted,2.5)}{arrow(64,390,64,53,muted,2.5)}
        {label(60,39,'x/A',muted,25)}{label(659,279,'ω₀t',muted,25)}
        {curve(t=>[x(t),y(t)],0,14.5,blue,5)}
        {repeat(3,i=>{
          const t=period*i
          return <>
            {guide(x(t),235,x(t),y(t),rule)}
            {dot(x(t),y(t),8,red)}
            {label(x(t)+15,y(t)-23,num(Math.exp(-z*t),3),red,24)}
            {label(x(t),431,['0','ω₀Td','2ω₀Td'][i],ink,25)}
          </>
        })}
      </>
    }),
  compass:lab('磁针位置 / °',[0,45,360,1],[0,45,90,180,270,360],
    '水平磁偶极子指向右方。沿圆周移动小磁针，北极沿局部磁场。磁体外部按点偶极场近似。',
    '相对赤道场强',v=>sqrt(1+3*cos(v*deg)**2),v=>{
      const a=v*deg,x=360+153*cos(a),y=247-153*sin(a)
      const phi=-Math.atan2(3*cos(a)*sin(a),3*cos(a)**2-1)/deg
      return <>
        {label(360,38,'沿虚线移动小磁针',muted,25)}
        {ring(360,247,153,rule)}
        {repeat(2,j=>repeat(3,i=>{
          const r=102+i*51
          return curve(t=>[360+r*sin(t)**2*cos(t),247+(2*j-1)*r*sin(t)**3],.48,PI-.48,rule,3)
        }))}
        {poles(292,221,136,true)}
        {arrow(314,291,406,291,teal)}
        <g transform={`translate(${x} ${y}) rotate(${phi})`}>
          <path d="M-48 0L0 -12V12Z" fill={blue}/><path d="M48 0L0 -12V12Z" fill={red}/>
          {dot(0,0,5,ink)}
        </g>
        {label(360,479,'红端为 N 极　·　蓝端为 S 极',ink,24)}
      </>
    },{drag:([x,y])=>(Math.atan2(247-y,x-360)/deg+360)%360}),
  element:lab('位矢方向 / °',[-180,45,180,1],[-90,0,45,90,180],
    '电流元向右，场点到它的距离固定。向纸面外为正。只比较该电流元的贡献。',
    '法向分量 / 最大值',v=>sin(v*deg),(v,d,s)=>{
      const x=306+158*cos(v*deg),y=241-158*sin(v*deg),b=d.fn(v)
      return <>
        {guide(42,241,489,241)}{ring(306,241,158,rule)}
        {arrow(306,241,432,241,teal,8)}{label(396,282,'I dℓ',teal)}
        {arrow(306,241,x,y,blue)}{dot(306,241,7,ink)}{dot(x,y,10,blue)}
        {label(x,y-21,'P',blue)}
        {label(577,121,'磁场方向',muted,24)}
        {s>1&&<>{abs(b)>.001&&cross(577,241,b>0,red,51*abs(b)+4)}
          {label(577,361,abs(b)<.001?'零':b>0?'向外':'向里',red)}</>}
        {label(360,476,'角度从电流方向逆时针量起',ink,25)}
      </>
    },{drag:([x,y])=>Math.atan2(241-y,x-306)/deg}),
  coilAxis:lab('轴向位置 x/R',[-2,0,2,.01],[-2,-1,0,1,2],
    '圆线圈轴向为正方向。比较直径两端等长电流元，场强以环心场强为单位。',
    'B / B₀',v=>(1+v*v)**(-1.5),(v,_d,s)=>{
      const x=309+104*v,w=86/(1+v*v)**1.5
      return <>
        {guide(51,242,671,242)}
        <ellipse cx="309" cy="242" rx="33" ry="109" stroke={muted} strokeWidth="4" fill="none"/>
        {repeat(2,i=>{
          const t=i?1:-1,y=242+t*104
          return <>{guide(309,y,x,242)}{cross(309,y,t===-1,teal)}
            {arrow(x,242,x+w,242+t*v*w,blue)}</>
        })}
        {s>1&&arrow(x,242,x+2*w,242,red,5)}
        {dot(x,242,9,ink)}{label(x,213,'P')}
        {label(360,53,'两个电流元在 P 处的贡献',blue,25)}
        {label(360,452,'轴向相加　·　横向抵消',red,26)}
      </>
    },{drag:([x])=>(x-309)/104}),
  selector:lab('速率 v / (E/B)',[0,1,2,.01],[.5,1,1.5],
    '正离子向右入射。电场向下，磁场向里。只画入射瞬间，按电场力大小归一化。',
    '向上合力 / qE',v=>v-1,(v,d,s)=><>
      {rect(67,54,575,13,red)}{rect(67,417,575,13,blue)}
      {repeat(5,i=><>{cross(97+i*126,102,false,rule)}{cross(97+i*126,382,false,rule)}</>)}
      {arrow(105,187,105,296,red)}{label(105,164,'E',red)}
      {arrow(295,243,295+130*v,243,ink)}
      {arrow(295,243,295,323,red,6)}{label(238,323,'qE',red)}
      {arrow(295,243,295,243-80*v,blue,6)}{label(230,212-57*v,'qvB',blue)}
      {charge(295,243,1,17)}
      {s>1&&<>{arrow(602,243,602,243-80*d.fn(v),teal,7)}
        {label(602,355,abs(v-1)<.001?'平衡':'合力',teal,24)}</>}
      {label(360,479,'调速，找两支力箭头等长的位置',muted,24)}
    </>),
  segment:lab('导线与场夹角 / °',[0,90,180,1],[0,30,90,150,180],
    '匀强场向右。只转动直导线，电流沿青色箭头。观察垂直纸面的安培力。',
    '力的大小 / (B I ℓ)',v=>sin(v*deg),v=>{
      const x=143*cos(v*deg),y=-143*sin(v*deg)
      return <>
        {repeat(5,i=>arrow(46,79+81*i,488,79+81*i,rule,3))}
        {label(103,53,'B',blue)}
        {line(260-x,241-y,260+x,241+y,teal,10)}
        {arrow(260,241,260+x,241+y,teal,11,33)}
        {dot(260,241,7,ink)}{label(588,127,'安培力',ink)}
        {v>0&&v<180&&cross(588,240,false,red,4-y*.38)}
        {label(588,365,-y<.001?'为零':'向里',red)}
        {label(350,474,'只取垂直于磁场的长度',muted,25)}
      </>
    }),
  solenoid:lab('单位长度匝数 / m⁻¹',[100,500,1000,10],[100,500,1000],
    '理想长螺线管，稳恒电流 1 A。下边在管外，管外场近似为零。图中绕组疏密仅作示意。',
    '管内 B / mT',v=>4*PI*1e-4*v,(v,d,s)=>{
      const n=4+Math.round(v/55)
      return <>
        {label(353,51,'纵剖面　·　上方电流向外',muted,25)}
        {repeat(n,i=><>{cross(55+606*i/(n-1),113,true,teal,11)}{cross(55+606*i/(n-1),316,false,teal,11)}</>)}
        {repeat(3,i=>arrow(107,164+50*i,107+.48*v,164+50*i,blue))}
        {s>1&&<>{rect(142,223,425,181,'none',red,0,3)}
          {arrow(277,223,392,223,red,4)}{arrow(390,404,275,404,red,4)}</>}
        {label(360,471,'B = '+num(d.fn(v),3)+' mT',blue)}
      </>
    }),
  hysteresis:lab('矫顽场相对尺度',[.1,.4,1.4,.01],[.1,.4,1.4],
    '仅比较理想化磁滞回线的宽窄。横轴为外场，纵轴为归一化磁化强度，不代表特定材料的实测损耗。',
    '归一化矫顽场',v=>v,v=><>
      {arrow(54,245,662,245,muted,3)}{arrow(357,437,357,45,muted,3)}
      {label(669,280,'H')}{label(314,47,'M')}
      {repeat(2,i=>{
        const t=i?1:-1
        return <>{curve(h=>[357+94*h,245-139*Math.tanh((h-t*v)*2)],-3,3,i?blue:teal,5)}
          {dot(357+94*t*v,245,9,red)}</>
      })}
      {label(360,481,'两支回线与横轴的交点',red,25)}
    </>,{sceneOnly:true}),

  magnet:lab('时间 / s',[0,1,5,.01],[0,1,2,2.5,3,4,5],
    '磁铁先靠近，停一秒，再退回。用平滑曲线表示磁通链的变化，忽略自感。正方向选为磁通增加的方向。',
    '归一化电动势',t=>t<2?-sin(PI*t/2):t>3?sin(PI*(t-3)/2):0,(t,d,s)=>{
      const u=Math.min(t,5-t,2),x=36+152*(1-cos(PI*u/2)),e=d.fn(t)
      return <>
        {guide(31,156,682,156)}
        {poles(x,130,174,true)}
        {repeat(5,i=><ellipse cx={474+23*i} cy="156" rx="29" ry="95" fill="none" stroke={teal} strokeWidth="4"/>)}
        {label(226,53,t<2?'靠近':t<=3?'静止':'退回')}
        {arrow(65,368,661,368,rule,3)}
        {curve(a=>[80+110*a,368-82*d.fn(a)],0,5,blue)}
        {guide(80+110*t,273,80+110*t,456,muted)}
        {dot(80+110*t,368-82*e,10,red)}
        {s>1&&label(355,489,'电动势　'+num(e,2),blue,25)}
      </>
    },{drag:([x])=>(x-80)/110,forwardOnly:true}),
  storage:lab('电流 / A',[-2,1,2,.01],[-2,-1,0,1,2],
    '线性电感为 1 H。能量以 1 J 为单位，电流反向时线圈的场反向。',
    '磁能 / J',i=>.5*i*i,(v,d)=><>
      {repeat(11,i=><ellipse cx={105+27*i} cy="212" rx="31" ry="110" fill="none" stroke={rule} strokeWidth="5"/>)}
      {repeat(3,i=>arrow(240-v*68,156+56*i,240+v*68,156+56*i,blue))}
      {label(242,60,'管内场方向',blue,25)}
      {rect(489,77,128,296,ice,rule,4)}
      {rect(489,373-148*d.fn(v),128,148*d.fn(v),teal)}
      {label(553,413,'储能 / J',teal,24)}
      {label(553,54,num(d.fn(v),3),ink,30)}
      {label(240,413,'I = '+num(v,2)+' A')}
    </>),
  spectrum:lab('频率的常用对数',[6,14,20,.01],[6,10,14,16,20],
    '真空中，频率以 Hz 计。图示窗口为三个波长的固定参照框，频率每升高一个数量级，波长变为十分之一。',
    '波长的常用对数 / m',u=>Math.log10(299792458)-u,u=>{
      const x=67+42*(u-6)
      return <>
        {label(360,69,'频率 ν / Hz',blue)}
        {arrow(53,155,687,155,blue,3)}
        {repeat(8,i=><>{line(67+84*i,146,67+84*i,164,blue)}{label(67+84*i,198,'10^'+(6+2*i),ink,20)}</>)}
        {dot(x,155,10,red)}
        {line(67,266,655,266,rule)}
        {curve(t=>[67+588*t,266-38*sin(6*PI*t)],0,1,teal)}
        {line(67,332,263,332,ink)}
        {repeat(2,i=>line(67+196*i,322,67+196*i,342,ink))}
        {label(165,377,'一个波长',teal,23)}
        {label(360,462,'λ = '+(299792458/10**u).toExponential(3)+' m',ink,30)}
      </>
    },{sceneOnly:true,drag:([x])=>(x-67)/42}),
  pivot:lab('悬点距质心 / m',[.05,.5,.5,.005],[.1,.29,.5],
    '均匀细杆长 1 m，垂直于图面的固定轴穿过杆。比较小幅摆动，取 g = 9.81 m/s²。',
    '周期 / s',l=>2*PI*sqrt((1/12+l*l)/(9.81*l)),(v,d)=>{
      const y=237-347*v
      return <>
        {guide(194,34,194,450)}
        <g transform={`rotate(-18 194 ${y})`}>
          {rect(182,63.5,24,347,ice,blue,9)}{dot(194,237,9,red)}
          {arrow(194,237,148,379,red,5)}
        </g>
        {dot(194,y,11,ink)}{label(129,y+8,'悬点',ink,23)}
        {label(518,117,'等效摆长 / m',teal,25)}
        {label(518,171,num(v+1/(12*v),3),ink,35)}
        {label(518,273,'周期 / s',teal,25)}
        {label(518,327,num(d.fn(v),3),ink,35)}
        {label(360,475,'红点是质心　·　箭头表示重力',muted,24)}
      </>
    },{drag:([,y])=>(237-y)/347}),
  phase:lab('转角 / °',[0,90,360,1],[0,60,90,180,270,360],
    '初相为零。端点逆时针转动，位移和速度分别以各自振幅归一化。蓝色表示位置，红色表示速度。',
    '归一化投影',v=>cos(v*deg),(v,d)=>{
      const a=v*deg,x=234+128*cos(a),y=226-128*sin(a)
      return <>
        {guide(45,226,417,226)}{guide(234,42,234,402)}
        {ring(234,226,128,rule)}
        {arrow(234,226,x,y,blue)}
        {arrow(x,y,x-103*sin(a),y-103*cos(a),red)}
        {guide(x,y,x,426)}{dot(x,y,8,blue)}{dot(x,426,10,blue)}
        {arrow(x,426,x-103*sin(a),426,red)}
        {label(558,136,'位移 / A',blue,24)}
        {label(558,183,num(d.fn(v),3),ink,31)}
        {label(558,263,'速度 / (Aω)',red,24)}
        {label(558,310,num(-sin(a),3),ink,31)}
        {label(234,481,'水平投影',muted,24)}
      </>
    },{compare:v=>-sin(v*deg),legend:['位移','速度'],drag:([x,y])=>(Math.atan2(226-y,x-234)/deg+360)%360}),


  parallel:lab('右导线电流 / A',[-2,1,2,.05],[-2,-1,0,1,2],
    '两根无限长平行直导线相距 0.10 m。左导线通 1 A，向上为正。右线受力向左为正。',
    '单位长度引力 / (μN/m)',i=>2*i,(i,_d,s)=><>
      {repeat(2,j=>{
        const x=j?515:205,current=j?i:1
        return <>
          {line(x,79,x,398,rule,13)}
          {arrow(x,243+62*current,x,243-62*current,blue,6)}
          {label(x,51,num(current,3)+' A',blue)}
          {s>1&&arrow(x,243,x+(j?-1:1)*68*i,243,red,7)}
        </>
      })}
      {label(360,463,i===0?'无相互作用力':i>0?'同向相吸':'反向相斥',red)}
    </>),
  domains:lab('磁化方向',[-1,1,1,2],[-1,1],
    '沿圆柱轴线看向均匀磁化的材料。以微小电流环等效磁矩，方格只表示相邻关系。',
    '',v=>v,v=><>
      {repeat(3,j=>repeat(4,i=>{
        const x=207+i*102,y=137+j*102
        return <>
          {rect(x-48,y-48,96,96,ice,rule,4,2)}
          {cross(x,y,v>0,blue,12)}
          {repeat(4,k=><g transform={`rotate(${90*k} ${x} ${y})`}>
            {arrow(x+27*v,y-43,x-27*v,y-43,teal,3,13)}
          </g>)}
        </>
      }))}
      {label(360,50,v>0?'磁化方向向外':'磁化方向向里',blue,25)}
      {label(360,452,'相邻边反向抵消，外边界留下环流',teal,24)}
    </>,{sceneOnly:true,discrete:true,presets:[[-1,'向里'],[1,'向外']],format:v=>v>0?'向外':'向里'}),
  ringFlux:lab('向里磁场变化率 / (T/s)',[-2,-1,2,.05],[-1,0,1],
    '从线圈正面看。向里为正法线，顺时针为正绕向。线圈 10 匝，单匝面积 0.01 m²，忽略自感。',
    '电动势 / V',v=>-.1*v,(v,d,s)=><>
      {ring(250,243,166,blue,ice,5)}
      {repeat(5,i=>repeat(5,j=>(i-2)**2+(j-2)**2<7?cross(250+(i-2)*54,243+(j-2)*54,false,muted,11):null))}
      {s>1&&abs(v)>.001&&repeat(4,i=><g transform={`rotate(${90*i} 250 243)`}>
        {arrow(250+33*Math.sign(v),77,250-33*Math.sign(v),77,red,7)}
      </g>)}
      {label(548,174,'原磁场向里',muted,24)}
      {label(548,230,v===0?'不变':v>0?'增强':'减弱',blue,28)}
      {s>1&&label(548,311,num(d.fn(v),3)+' V',red)}
      {label(356,474,'先看变化，再判电流绕向',ink,25)}
    </>),
  kinetic:lab('位移 / m',[-2,0,2,.01],[-2,-1,0,1,2],
    '质量 1 kg，弹簧振子做简谐运动。横轴是位移，纵轴是动能。',
    '动能 / J',x=>32-8*x*x,(x,d)=>{
      const X=360+132*x,Y=382-9*d.fn(x)
      return <>
        {arrow(43,382,677,382,muted,3)}{arrow(360,421,360,38,muted,3)}
        {label(448,46,'动能 / J',blue,25)}
        {curve(t=>[360+t*132,382-9*d.fn(t)],-2,2,blue)}
        {repeat(5,i=>label(96+i*132,422,String(i-2),ink,23))}
        {guide(X,382,X,Y)}{dot(X,Y,9,red)}
        {label(307,103,'32',muted,24)}
        {label(357,480,'位移 / m',ink,24)}
      </>
    },{drag:([x])=>(x-360)/132}),
  viscous:lab('摆球半径 / mm',[2.5,5,10,.1],[2.5,5,10],
    '给定低雷诺数的黏滞阻力模型。密度 2650 kg/m³，黏度 1.78×10⁻⁵ Pa·s，摆长 1 m。',
    '衰减系数 / s⁻¹',r=>9*1.78e-5/(4*2650*(r*.001)**2), (r,d)=><>
      {line(53,60,377,60,ink,5)}{dot(215,60,8,ink)}
      {guide(215,60,215,419)}{line(215,60,258,321,ink)}
      {ring(258,321,6*r,blue,ice,4)}
      {arrow(258-6*r,321+r,139-6*r,340+r,teal,5)}
      {label(110,291,'速度',teal,24)}
      {arrow(258+6*r,321-r,346+6*r,307-r,red,5)}
      {label(385,265,'阻力',red,24)}
      {label(531,124,'衰减系数 / s⁻¹',blue,24)}
      {label(531,178,num(d.fn(r),3),ink)}
      {label(359,471,'摆球尺寸放大　·　阻力与速度反向',muted,23)}
    </>),
  accelerator:lab('通过间隙次数',[1,1,8,1],[1,2,4,8],
    '正离子在向里的匀强磁场中回旋。忽略初动能和间隙宽度，每次过缝增加相同的动能。',
    '半径 / 初次半径',v=>sqrt(v),v=>{
      let y=242
      const traces=[]
      for(let n=1;n<=v;n++){
        const r=30*sqrt(n),dir=n%2?1:-1,cy=y-dir*r
        traces.push(<g key={n}>{curve(t=>[351+dir*r*sin(t),cy+dir*r*cos(t)],0,PI,n===v?red:blue,n===v?5:3)}
          {arrow(351+dir*r,cy+dir*13,351+dir*r,cy-dir*13,n===v?red:blue,3.5,13)}</g>)
        y-=2*dir*r
      }
      return <>
        {ring(351,235,191,rule,ice)}
        {line(351,41,351,429,'white',16)}
        {guide(351,39,351,433)}
        {traces}{dot(351,242,6,ink)}{dot(351,y,9,red)}
        {cross(101,147,false,muted)}{label(100,189,'B',muted)}
        {label(360,479,'每次过缝都加速，半圈时间不变',ink,24)}
      </>
    },{discrete:true}),

}
