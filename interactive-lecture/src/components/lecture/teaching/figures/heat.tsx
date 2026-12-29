import { type Model, type Point, abs, num, arrow, line, label, sym, rect, dot, repeat, guide, measure, curve, trace, path, teal, ink, muted, red, rule, blue, ice, mint } from './kit'

function endpoints(p:number,step:number,cycle=false) {
  // Both routes join A (1 L, 120 kPa) and B (3 L, 60 kPa). A kPa L is a joule.
  const y=424-2.6*p, top=112, low=268
  return <>
    {arrow(88,424,670,424,muted,2.6)}{arrow(97,433,97,49,muted,2.6)}
    {label(53,42,'p / kPa',ink,25,'start')}{label(679,475,'V / L',ink,24,'end')}
    {repeat(2,i=><>
      {guide(97,i?low:top,565,i?low:top,rule)}
      {label(75,(i?low:top)+9,i?'60':'120',ink,25,'end')}
      {label(i?565:253,464,i?'3':'1',ink,25)}
      {guide(i?565:253,top,i?565:253,424,rule)}
    </>)}
    {rect(253,y,312,(cycle?low:424)-y,cycle?mint:ice)}
    {!cycle&&step>1&&path('M253 112V268H565V112H253',rule,3,'none','8 8')}
    {line(253,cycle?low:top,253,y,blue,4)}{line(253,y,565,y,blue,5)}
    {line(565,y,565,low,blue,4)}
    {arrow(375,y,442,y,blue,4,22)}
    {cycle&&<>{line(253,low,565,low,teal,5)}{arrow(442,low,375,low,teal,4,22)}
      {arrow(253,low,253,y,teal,4,18)}{arrow(565,y,565,low,teal,4,18)}</>}
    {!cycle&&<>{dot(253,top,9,ink)}{sym(230,91,'A',ink)}
      {dot(565,low,9,ink)}{sym(602,278,'B',ink)}</>}
    {label(409,376,cycle?'面积  '+num(2*(p-60))+' J':'面积  '+num(2*p)+' J',cycle?teal:blue,28)}
  </>
}
function balance(q:number,w:number,s:number,fixedZero=false) {
  // Energy ledger for a family of processes. Piston travel encodes signed work
  // schematically. It does not specify a common pressure or a p–V path.
  const piston=370+w*1.05, e=q-w,origin=fixedZero?414:238
  const flow=(u:number)=>Math.sign(u)*(19+.54*abs(u))
  const txt=(v:number)=>v>0?'+'+v:num(v)
  return <>
    {label(351,42,'气体为系统',ink,29)}
    {rect(184,124,piston-184,167,'#e5f1ff')}
    {line(184,124,184,291,ink,5)}{line(184,124,562,124,ink,5)}{line(184,291,562,291,ink,5)}
    {line(piston,207,664,207,muted,16)}{rect(piston-9,128,18,159,muted,ink,4,2)}
    {guide(370,106,370,304,muted)}
    {repeat(20,i=>dot(206+(piston-237)*((i*17)%23)/22,145+((i*7)%20)*6.7,5,blue,blue))}
    {arrow(98-flow(q),207,98+flow(q),207,red,7,23)}
    {label(93,333,'Q = '+txt(q)+' J',red,24)}
    {arrow(595-flow(w),91,595+flow(w),91,teal,6.6,22)}
    {label(574,333,'W = '+txt(w)+' J',teal,24)}
    {s>=2&&<>
      {line(137,417,580,417,rule,3)}{line(origin,398,origin,436,ink,2)}
      {arrow(origin,417,origin+2.15*e,417,blue,7,21)}
      {dot(origin+2.15*e,417,7,blue)}
      {label(344,484,'ΔE = '+txt(e)+' J',blue,31)}
    </>}
  </>
}
function powers(r:number,n:number,s:number) {
  const X=(u:number)=>89+178*(u-1), Y=(p:number)=>402-299*p
  return <>
    {arrow(78,402,680,402,muted,2.4)}{arrow(89,419,89,60,muted,2.4)}
    {label(65,42,'p / p₀',ink,25,'start')}{label(665,483,'V / V₀',ink,26,'end')}
    {repeat(4,i=>label(X(i+1),444,String(i+1),ink,25))}
    {label(63,112,'1',muted,25)}
    {guide(X(r),85,X(r),402,rule)}
    {repeat(2,i=>{
      const a=i?n:1,c=i?teal:blue, f=(u:number)=>u**(-a)
      return <>
        {curve(u=>[X(u),Y(f(u))],1,4,c,4.7)}
        {dot(X(r),Y(f(r)),8,c)}
        {label(674,41+i*42,'n = '+num(a,3)+(s>1?'    p/p₀ = '+num(f(r),3):''),c,25,'end')}
      </>
    })}
  </>
}
function engine(h:number,c:number,q:number,r:number,reverse=false) {
  const arrowFlow=(x:number,y:number,u:number,v:number,val:number,col:string)=>{
    if(!(val>0))return null
    const w=3.2+12*val/Math.max(q,r)
    return reverse?arrow(u,v,x,y,col,w,20):arrow(x,y,u,v,col,w,20)
  }
  return <>
    {rect(50,12,601,68,'#feeee9',red,10,2)}
    {label(350,56,'高温热源    '+num(h,5)+' K',red,30)}
    {rect(50,426,601,65,mint,teal,10,2)}
    {label(350,468,'低温热源    '+num(c,5)+' K',teal,30)}
    {rect(175,188,190,122,ice,blue,16)}
    {label(270,263,reverse?'制冷机':'工质',blue,32)}
    {arrowFlow(270,86,270,181,q,red)}{arrowFlow(270,318,270,418,r,teal)}
    {arrowFlow(376,249,628,249,q-r,blue)}
    {label(315,146,'Q₁ = '+num(q)+' J',red,27,'start')}
    {label(315,382,'Q₂ = '+num(r)+' J',teal,27,'start')}
    {label(513,223,(reverse?'输入 ':'输出 ')+num(q-r)+' J',blue,27)}
  </>
}
function carnot(t:number) {
  // V₁,V₂,V₃,V₄ = 1,2,3,1.5 and γ=5/3. T₂/T₁=(2/3)^(2/3).
  const x=(v:number)=>112+241*(v-1),y=(p:number)=>443-363*p,k=(2/3)**(2/3)
  function pos(u:number):Point{
    const v=u<=1?1+u:u<=2?1+u:u<=3?3-1.5*(u-2):1.5-.5*(u-3)
    const p=u<=1?1/v:u<=2?.5*(2/v)**(5/3):u<=3?k/v:v**(-5/3)
    return [x(v),y(p)]
  }
  return <>
    {arrow(59,443,684,443,muted,2.5)}{arrow(75,453,75,43,muted,2.5)}
    {sym(43,66,'p',ink)}{sym(674,479,'V',ink)}
    {path(trace(pos,0,4,360)+'Z','none',0,ice)}
    {repeat(4,i=>{
      const [a,b]=pos(i),[u,w]=pos(i+.48),[j,l]=pos(i+.57),c=[red,ink,teal,ink][i]
      return <>
        {curve(pos,i,i+1,c,4.3)}{arrow(u,w,j,l,c,4.5,16)}
        {dot(a,b,7,c)}{label(a+[-6,17,25,-24][i],b+[-22,-18,13,29][i],i+1,c,27)}
      </>
    })}
    {dot(...pos(t),12,blue)}
    {label(631,69,'高温等温线',red,26,'end')}
    {label(631,115,'低温等温线',teal,26,'end')}
    {label(347,486,t===0?'从状态 1 出发':t===4?'回到初态':Number.isInteger(t)?'到达状态 '+(t+1):['等温膨胀','绝热膨胀','等温压缩','绝热压缩'][Math.floor(t)],ink,27)}
  </>
}
export const heat: Record<string,Partial<Model>> = {
  countSpread:{
    x:'粒子数 N',min:4,max:144,step:2,start:16,y:'相对涨落',fn:n=>1/Math.sqrt(n),
    model:'每个粒子独立地落在任一侧，概率各半。柱高按同一分布的峰值归一，比较左室比例的宽度。',
    stops:[4,16,36,64,100,144],presets:[[4,'4 个'],[16,'16 个'],[144,'144 个']],
    draw:(v,d,s)=>{
      const n=2*Math.round(v/2),b=n/2,x=(j:number)=>83+j*552/n,w=552/n
      const probs=[2**(-n)]
      for(let k=1;k<=n;k++)probs.push(probs[k-1]*(n-k+1)/k)
      const r=Math.sqrt(n)/2
      return <>
        {label(49,57,'计数标准差  '+num(r,3),blue,28,'start')}
        {s>1&&label(672,57,'相对涨落  '+num(d.fn(n)*100,3)+' %',teal,28,'end')}
        {label(360,125,'柱高为概率与峰值之比',muted,24)}
        {repeat(n+1,k=>{
          const h=219*probs[k]/probs[b]
          return h<.4?null:rect(x(k)-w*.41,387-h,w*.82,h,abs(k-b)<=r?teal:blue)
        })}
        {line(21,387,697,387,ink,2.6)}
        {repeat(5,i=><>{line(x(i*n/4),388,x(i*n/4),396,ink,2.5)}{label(x(i*n/4),426,i/4,ink,23)}</>)}
        {label(353,490,'左室比例   n / N',ink)}
      </>
    },
  },
  rainForecast:{
    x:'降雨概率',y:'信息熵 / bit',min:0,max:1,step:.01,start:.2,stops:[0,.1,.2,.5,.8,.9,1],presets:[[.1,'10 %'],[.2,'20 %'],[.8,'80 %']],
    fn:p=>p===1||p===0?0:-p*Math.log2(p)-(1-p)*Math.log2(1-p),
    model:'以给出的概率为准，比较降雨和不降雨两种结果的不确定性。',drag:([x])=>(x-70)/580,
    draw:(p,d,s)=><>
      {label(55,56,'降雨  '+num(100*p)+' %',blue,28,'start')}
      {label(660,56,'不降雨  '+num(100*(1-p))+' %',teal,28,'end')}
      {rect(70,97,580*p,56,blue)}{rect(70+580*p,97,580*(1-p),56,teal)}
      {dot(70+580*p,125,12,ink)}
      {label(54,241,'信息熵',ink,29,'start')}
      {label(661,241,num(d.fn(p),3)+' bit',blue,31,'end')}
      {rect(70,274,580,48,ice)}{rect(70,274,580*d.fn(p),48,blue)}
      {label(70,365,'0',muted)}{label(650,365,'1 bit',muted)}
      {s>=3&&label(358,465,'还需要检验实际降雨频率',teal,27)}
    </>,
  },
  thermalSlope:{
    min:1.1,max:1.7,step:.01,start:1.4,x:'热容比 γ',stops:[1.1,1.25,1.33,1.4,1.5,1.67,1.7],
    model:'在同一状态比较。蓝色等温，绿色可逆绝热，虚线给出两者在交点的切线。取该点压强和体积为单位。',
    draw:g=>{
      const X=(r:number)=>318+452*(r-1),Y=(p:number)=>249-263*(p-1)
      return <>
        {label(360,44,'共同起点处的斜率',ink,28)}
        {repeat(2,j=>{
          const a=j?g:1,c=j?teal:blue
          return <>
            {curve(u=>[X(u),Y(u**-a)],.77,1.66,c,5)}
            {guide(X(.71),Y(1+.29*a),X(1.43),Y(1-.43*a),c)}
            {label(j?518:183,476,(j?'绝热   −':'等温   −')+num(a),c,30)}
          </>
        })}
        {arrow(71,249,670,249,muted,2.4)}{arrow(318,419,318,77,muted,2.4)}
        {dot(318,249,8,ink)}
        {label(642,227,'V / V₀',muted,23)}{label(384,88,'p / p₀',muted,23)}
      </>
    },
  },
  compressHydrogen:{
    min:1,max:10,step:.1,start:1,x:'压缩比 V₁ / V₂',stops:[1,2,4,6,8,10],
    y:'外界做功 / kJ',legend:['等温','可逆绝热'],
    fn:r=>5*8.314*293*Math.log(r)/1000,compare:r=>5*8.314*293*(r**.41-1)/410,
    model:'5 mol 理想氢气，初温 293 K。热容比近似取 1.41，图中正数表示外界输入的功。',
    draw:(r,d)=>repeat(2,i=>{
      const w=(i?d.compare!:d.fn)(r),y=141+225*i,c=i?teal:blue
      return <>
        {label(72,y-51,i?'可逆绝热':'等温',c,30,'start')}
        {label(642,y-51,'末温   '+num(293*(i?r**.41:1),3)+' K',ink,26,'end')}
        {rect(72,y-7,570,38,'white',rule,4)}{rect(72,y-7,11.4*w,38,c,'none',4)}
        {label(355,y+91,'外界输入  '+num(w,3)+' kJ',c,30)}
      </>
    }),
  },
  frictionTravel:{
    x:'往返路程 / cm',min:0,max:20,start:0,step:.1,forwardOnly:true,stops:[0,5,10,15,20],
    pauseAt:[10],presets:[[0,'出发'],[10,'折返'],[20,'回到原位']],tourSeconds:10,
    y:'耗散的机械能 / J',fn:v=>.2*v,
    model:'假设滑动摩擦力恒为 20 N，单程 10 cm，外界控制缓慢往返。这里累计的是耗散能量，不是气体的体积功。',
    draw:(v,d)=>{
      const x=176+32*(v>10?20-v:v),dir=v<10?1:-1
      return <>
        {label(356,49,'滑动摩擦力大小   20 N',red,28)}
        {line(76,160,626,160,ink,5)}{line(76,298,626,298,ink,5)}{line(76,160,76,298,ink,5)}
        {rect(78,164,x-78,130,ice)}
        {guide(176,150,176,335)}{guide(496,150,496,335)}
        {rect(x-10,163,20,132,muted,ink,2)}
        {line(x+13,229,666,229,muted,12)}
        {v>0&&v<20&&v!==10&&<>
          {arrow(x,122,x-105*dir,122,red,6)}
          {arrow(x,342,x+105*dir,342,blue,6)}
        </>}
        {label(342,394,v===0?'初态':v===10?'折返':v===20?'回到原位':dir>0?'活塞向右':'活塞向左',blue,27)}
        {label(342,470,'累计耗散   '+num(d.fn(v))+' J',red,31)}
      </>
    },
  },
  workCap:{
    x:'高温热源温度 / K',min:310,max:1000,start:600,step:10,stops:[310,400,500,600,800,1000],
    y:'循环净功上限 / J',fn:h=>600*(1-300/h),
    model:'热机每个循环从高温热源吸取 600 J，冷源固定在 300 K。比较理想可逆上限。',
    draw:h=>engine(h,300,600,180000/h),
  },
  sandPiston:{
    min:0,max:20,step:1,start:0,x:'已移去的等量载荷数',y:'平衡体积 / L',stops:[0,1,5,10,15,20],
    model:'气体与恒温热源接触。余载每份对应 2 kPa，基础外压为 60 kPa，初始体积 1 L。比较各次等待后的平衡态。',
    presets:[[0,'初态'],[1,'一份'],[10,'一半'],[20,'全部']],fn:k=>100/(100-2*k),
    drag:([,y])=>(100-15000/Math.max(60,438-y))/2,
    draw:(k,d)=>{
      const y=438-150*d.fn(k)
      return <>
        {rect(75,y,296,438-y,ice)}
        {line(75,70,75,438,ink,5)}{line(371,70,371,438,ink,5)}{line(75,438,371,438,ink,5)}
        {repeat(30,j=>dot(92+((13*j)%31)*8.7,y+19+(418-y)*((j*.61803399+.23)%1),5.3,blue))}
        {rect(77,y-14,292,14,muted,ink,2)}
        {repeat(20-k,j=>rect(91+(j%5)*54,y-36-Math.floor(j/5)*22,49,18,'#dce6f3',muted,2,2))}
        {guide(377,288,418,288)}
        {label(529,92,'等温平衡态',ink,31)}
        {label(529,173,'压强',muted)}
        {label(529,225,(100-2*k)+' kPa',teal,34)}
        {label(529,311,'体积',muted)}
        {label(529,363,num(d.fn(k))+' L',blue,34)}
        {label(223,491,'等待气体重新平衡',ink,25)}
      </>
    },
  },
  workSum:{
    x:'等分段数 N',min:1,max:48,start:2,step:1,stops:[1,2,4,8,16,24,48],
    model:'同一条等温膨胀路径。压强用 kPa，体积用 L，pV = 100 J。每个长方形的高度取小区间左端点的压强。',
    draw:n=>{
      const delta=2/n
      let w=0
      const bars=repeat(n,j=>{
        const x=1+j*delta,h=250/x
        w+=100*delta/x
        return rect(116+j*delta*255,362-h,delta*255,h,ice,blue,0,Math.max(1,2.5-n/24))
      })
      return <>
        {label(350,52,'左端点估算   '+num(w,5)+' J',blue,31)}
        {line(68,362,660,362,muted,3)}
        {line(68,362,68,89,muted,3)}
        {guide(68,112,116,112)}{label(62,120,'100',muted,23,'end')}
        {bars}
        {curve(u=>[116+255*(u-1),362-250/u],1,3,teal,5)}
        {repeat(3,j=>label(116+j*255,403,j+1,muted,25))}
        {label(360,470,'等温膨胀   p / kPa，V / L',ink,26)}
      </>
    },
  },
  sameRise:{
    x:'共同温升 / K',min:0,max:30,start:10,step:1,stops:[0,1,5,10,20,30],
    y:'吸热量 / J',fn:v=>1.5*8.314*v,compare:v=>2.5*8.314*v,
    model:'一摩尔单原子理想气体，只做体积功。蓝色是内能增量，绿色是等压膨胀时对外做的功。',legend:['等容','等压'],
    draw:(v,d)=><>
      {label(356,58,'同升 '+v+' K   各需多少热量？',ink,30)}
      {repeat(2,i=><>
        {label(103,161+139*i,i?'等压':'等容',ink)}
        {rect(160,132+139*i,491,40,'white',rule,3)}
        {rect(160,132+139*i,9.8*v,40,blue)}
        {i===1&&rect(160+9.8*v,271,9.8*v*2/3,40,teal)}
        {label(160,215+139*i,'吸热  '+num((i?d.compare!:d.fn)(v),4)+' J',ink,28,'start')}
      </>)}
      {label(356,458,'等压时多吸热  '+num(8.314*v,4)+' J',teal,31)}
    </>,
  },
  'kin13-5':{
    model:'可逆热机每个循环吸热 600 J，低温热源为 300 K。箭头表示能量传递方向。',
    presets:[[400,'400 K'],[500,'500 K'],[800,'800 K'],[900,'900 K']],
    draw:h=>engine(h,300,600,180000/h),reading:(h,s)=>s===1?'$T_2=300\\,\\mathrm K$':'$\\eta_{\\mathrm C}='+num(100*(1-300/h),4)+'\\%$',
  },
  fridge:{
    x:'冷藏室温度 / K',min:250,max:290,start:278,step:1,y:'所需功 / J',stops:[250,260,270,278,285,290],
    model:'可逆制冷机每个循环从冷端取出 100 J，室温 293 K。热量与输入功均按大小标注。',
    fn:c=>100*(293-c)/c,draw:c=>engine(293,c,29300/c,100,true),reading:c=>'$\\omega_{\\rm C}='+num(c/(293-c),3)+'$',
  },
  carnotLoop:{
    min:0,max:4,step:.01,start:0,forwardOnly:true,atBuild:{1:0,2:2,3:3,4:4},tourSeconds:14,pauseAt:[1,2,3],stops:[0,1,2,3,4],
    presets:[[0,'状态 1'],[1,'2'],[2,'3'],[3,'4']],x:'过程进度',format:x=>num(x*25,4)+'%',
    model:'定热容单原子理想气体，进度按四段路径分别参数化。红线吸热，绿线放热，深色线绝热。',
    draw:t=>carnot(t),
  },
  'kin13-6':{
    stops:[0,150,200,300,450,600],presets:[[200,'200 J'],[300,'300 J'],[450,'450 J']],
    y:'热效率 / %',fn:q=>100*(1-q/600),compare:()=>50,legend:['试算值','可逆上限'],model:'热源 600 K，冷源 300 K，循环吸热 600 J。对照试算热效率与可逆上限。',
    draw:q=>engine(600,300,600,q),reading:(q,s)=>s<2?'试算循环':q<300?'超过可逆效率上限':q===300?'达到可逆效率上限':q===600?'没有净功输出':'低于可逆效率上限',
  },
  'kin13-7':{
    stops:[1,1.5,2,3,4,5],presets:[[1,'原体积'],[2,'两倍'],[4,'四倍']],drag:([x])=>(x-78)/110,
    draw:(v,d,s)=><>
      {repeat(2,i=>{
        const y=82+i*217,w=110*v,b=i?w:110
        return <>
          {label(58,y-26,i?'终态':'初态',ink,27,'start')}
          {rect(78,y,b,143,ice)}
          {rect(78,y,w,143,'none',ink,4,3.8)}
          {v>1&&!i&&line(188,y,188,y+143,blue,5.2)}
          {v>1.88&&!i&&label(133+w/2,y+80,'真空',muted,26)}
          {repeat(28,j=>{
            const u=(j*.61803398875)%1,f=(j+.5)/28
            return dot(88+(b-20)*u,y+10+123*f,6.1,blue,blue)
          })}
          {s>1&&label(661,y-26,i?'V₂ = '+num(v,3)+' V₁':'T₁ = T₂',teal,26,'end')}
        </>
      })}
      {s>2&&label(345,492,'ΔS = '+num(d.fn(v),3)+' J/K',blue,28)}
    </>,
  },
  reverseHeat:{
    x:'热端温度 / K',y:'两热源总熵变 / (J/K)',min:302,max:600,start:600,step:2,stops:[320,400,500,600],
    model:'反向传热的假设。热量 300 J 由低温处传向高温处，且外界没有其他变化。',fn:v=>300/v-1,
    draw:(h,d,s)=><>
      {label(360,63,'假设没有外界做功',red,31)}
      {rect(29,142,234,155,'#fff1e9',red,10)}{rect(456,142,234,155,mint,teal,10)}
      {label(146,230,h+' K',red,34)}{label(573,230,'300 K',teal,34)}
      {arrow(443,222,278,222,red,6)}
      {label(360,186,'300 J',ink)}
      {s>=2&&label(361,393,'两热源总熵变  '+num(d.fn(h),3)+' J/K',red,30)}
      {s>2&&label(361,467,'孤立整体不允许这样的变化',muted,26)}
    </>,
  },
  reservoirPair:{
    model:'两大热源内部各自保持平衡。假定 300 J 热量从热端流向温度为 300 K 的冷端。',
    x:'热端温度 / K',min:300,max:600,start:450,step:2,y:'两热源总熵变 / (J/K)',fn:h=>1-300/h,stops:[300,360,450,600],
    draw:(h,d,s)=><>
      {rect(29,73,234,155,'#fff1e9',red,10)}{rect(456,73,234,155,mint,teal,10)}
      {label(146,164,h+' K',red,34)}{label(573,164,'300 K',teal,34)}
      {arrow(278,156,443,156,h===300?muted:blue,6)}
      {label(360,127,'300 J',ink)}
      {s>=2&&<>
        {line(362,277,362,412,muted,2)}
        {rect(362-273*300/h,287,273*300/h,47,red)}{rect(362,350,273,47,teal)}
        {label(354-273*300/h,321,'−',red,32,'end')}{label(644,383,'+',teal,32,'start')}
        {label(360,474,'总熵变  '+num(d.fn(h),4)+' J/K',blue,30)}
      </>}
    </>,
  },
  'kin13-8':{
    stops:[0,2,5,8,10,12,15,18,20],presets:[[10,'各半'],[18,'18 比 2'],[20,'全在左']],
    draw:(n,d,s)=><>
      {label(198,55,'左侧  '+n,blue,30)}{label(529,55,'右侧  '+(20-n),teal,30)}
      {rect(49,88,621,249,'white',ink,7)}{guide(359,88,359,338)}
      {repeat(20,i=>{
        const j=i<n?i:i-n,x=(i<n?84:395)+59*(j%5),y=121+60*Math.floor(j/5)
        return <>{dot(x,y,26,i<n?blue:teal)}
          {label(x,y+8,i+1,'white',22,'middle',false)}</>
      })}
      {label(359,403,'分配方式  '+Math.round(Math.exp(d.fn(n)))+' 种',ink,30)}
      {s>1&&label(359,472,'S / k = '+num(d.fn(n),5),blue,28)}
    </>,
  },
  'kin13-9':{
    stops:[0,.1,.2,.5,.8,.9,1],presets:[[0,'确定'],[.2,'偏置'],[.5,'等可能']],drag:([x])=>(x-73)/574,
    draw:(p,d,s)=>{
      const x=73+p*574
      return <>
        {label(84,68,'正面  '+num(p),blue,30,'start')}{label(634,68,'反面  '+num(1-p),teal,30,'end')}
        {rect(73,103,574*p,71,blue)}{rect(x,103,574*(1-p),71,teal)}
        {dot(x,138,11,ink)}
        {label(359,270,'每次抛掷的平均信息量',ink,29)}
        {rect(73,314,574,54,'white',rule,3)}
        {rect(73,314,574*d.fn(p),54,blue,'none',3)}
        {label(73,411,'0',muted)}{label(648,411,'1 bit',muted)}
        {s>=2&&label(350,473,'H = '+num(d.fn(p),4)+' bit',blue,30)}
      </>
    },
  },
  adiabaticWork:{
    model:'绝热气缸，膨胀时气体对外做正功，压缩时外界对气体做正功。',
    x:'对外做功 W / J',min:-60,max:140,step:1,start:70,stops:[-60,0,40,70,140],presets:[[-40,'压缩'],[0,'固定'],[70,'膨胀']],
    y:'内能变化 / J',fn:w=>-w,draw:(w)=>balance(0,w,2,true),drag:([x])=>(x-370)/1.05,
  },
  pistonStrip:{
    x:'位移 Δℓ / cm',y:'边界功 / J',min:-7,max:9,step:.1,start:5,stops:[-5,0,5,9],fn:x=>x*10,
    model:'准静态等压过程，压强 100 kPa，活塞面积 100 cm²，向右为正。',
    drag:([x])=>(x-336)/25,presets:[[-5,'压缩'],[0,'原位'],[5,'膨胀']],
    draw:(u,_,s)=>{
      const x=336+25*u
      return <>
        {label(353,47,'p = 100 kPa      S = 100 cm²',ink,27)}
        {rect(82,141,x-82,162,ice)}
        {rect(Math.min(336,x),141,25*abs(u),162,u>0?mint:'#fee1da')}
        {line(82,141,605,141,ink,4)}{line(82,303,605,303,ink,4)}{line(82,141,82,303,ink,5)}
        {repeat(15,i=>dot(99+((11*i+7)%17)/16*(x-121),163+((i*4+3)%15)*8.4,5,blue,blue))}
        {line(x,222,640,222,muted,15)}{rect(x-6,145,13,154,muted,ink,3)}
        {guide(336,91,336,347)}
        {arrow(x,102,x+109,102,red,5.5)}
        {label(x+55,85,'F',red,27)}
        {measure(Math.min(336,x),Math.max(336,x),360,'Δℓ',teal,true)}
        {s>1&&label(356,469,'ΔV = '+num(u*.1)+' L',blue,29)}
      </>
    },
    reading:(u,s)=>s>2?'$W='+num(u*10)+'\\,\\mathrm J$':'$F=1000\\,\\mathrm N$',
  },
  'kin13-1':{
    stops:[1,1.5,2,2.5,3],presets:[[1,'初态'],[2,'两升'],[3,'三升']],drag:([x])=>1+(x-264)/183,
    draw:(v,d,s)=>{
      const x=264+183*(v-1),y=383-243/v
      return <>
        {label(158,47,'恒压  '+num(d.fn(v))+' J',blue,29)}
        {label(534,47,'等温  '+num(d.compare!(v))+' J',teal,29)}
        {arrow(71,383,681,383,muted,2.4)}{arrow(81,392,81,111,muted,2.4)}
        {label(35,100,'p / kPa',ink,23,'start')}{label(685,472,'V / L',ink,25,'end')}
        {rect(264,140,x-264,243,ice)}
        {path(trace(u=>[264+183*(u-1),383-243/u],1,v)+'L'+x+' 383H264Z','none',0,'#bfe9e4')}
        {guide(81,140,264,140,muted)}{label(60,150,'100',ink,24,'end')}
        {line(264,140,630,140,blue,5)}{curve(u=>[264+183*(u-1),383-243/u],1,3,teal,5)}
        {guide(x,135,x,383,red)}{dot(x,140,9,blue)}{dot(x,y,9,teal)}
        {repeat(3,j=>label(264+183*j,425,j+1,ink,24))}
        {s>1&&label(331,474,'1 kPa · L = 1 J',muted,26)}
      </>
    },
  },
  fixedEnds:{
    model:'同一对端点，改变等压膨胀这段的压强。两端的竖线都是等容过程。',
    x:'膨胀时的压强 / kPa',min:60,max:120,step:1,start:90,stops:[60,90,120],
    presets:[[60,'先降压'],[120,'先膨胀']],y:'气体做功 / J',fn:v=>2*v,drag:([,y])=>(424-y)/2.6,
    draw:(v,_,s)=>endpoints(v,s),
    reading:v=>'$W='+2*v+'\\,\\mathrm J$',
  },
  energyPaths:{
    model:'单原子理想气体，内能取 E = 3pV / 2。端点固定，只做体积功。',
    x:'等压段压强 / kPa',min:60,max:120,step:1,start:60,stops:[60,90,120],
    y:'能量 / J',fn:v=>2*v,compare:v=>90+2*v,legend:['气体做功','吸热'],
    drag:([,y])=>(424-y)/2.6,presets:[[60,'低压膨胀'],[120,'高压膨胀']],
    draw:(v,_,s)=>endpoints(v,s),reading:(v,s)=>s===1?'$W='+2*v+'\\,\\mathrm J$':
      '$Q='+num(2*v+90)+'\\,\\mathrm J,\\quad W='+num(2*v)+'\\,\\mathrm J$',
  },
  heatCycle:{
    model:'上边向右、下边向左。两条等容线不做体积功。低压段固定在 60 kPa。',
    x:'高压段 / kPa',min:60,max:120,start:120,step:1,y:'净功 / J',fn:v=>2*(v-60),
    drag:([,y])=>(424-y)/2.6,draw:(v,_,s)=>endpoints(v,s,true),
    reading:v=>'$W_{\\text{净}}='+num(2*(v-60))+'\\,\\mathrm J$',
  },
  'kin13-2':{
    model:'封闭系统吸热 90 J，以系统对外做功为正，忽略整体动能和势能变化。',
    question:'吸收的热量相同，内能一定增加同样多吗？',instruction:'用活塞改变做功。依次试试不做功、做功 40 J、做功 90 J。',
    explain:'内能变化等于吸收的热量减去对外做的功。对外做功超过吸热时，内能减少。',
    x:'对外做功 W / J',min:-60,max:140,step:1,start:40,stops:[-60,0,40,90,140],
    presets:[[-40,'受压'],[0,'固定'],[90,'热功相等']],y:'内能变化 / J',fn:w=>90-w,
    draw:(w,_,s)=>balance(90,w,s),drag:([x])=>(x-370)/1.05,
    reading:(w,s)=>s<2?'比较吸热量和对外做功':w===90?'内能不变':w>90?'内能减少':w<0?'做功与传热均使内能增加':'内能增加',
  },
  signedHeat:{
    model:'固定外界对气体做功 30 J，改变传热的大小与方向。只计热量和体积功。',
    x:'热量 Q / J',min:-90,max:90,step:1,start:-10,stops:[-90,-30,-10,0,30,90],
    presets:[[-10,'放热'],[0,'无净传热'],[30,'吸热']],y:'内能变化 / J',fn:q=>q+30,
    draw:(q,_,s)=>balance(q,-30,s>=3?2:1),
    reading:(q,s)=>s<3?'外界对气体做功 30 J':q===-30?'内能不变':q<-30?'内能减少':'内能增加',
  },
  'kin13-3':{
    stops:[0,100,200,300,400,500,600],model:'1 mol 单原子理想气体，只做体积功，摩尔定容热容为 3R/2',
    draw:(q,d,s)=>repeat(2,i=>{
      const y=145+i*220,k=i?.6:1,dt=(i?d.compare!:d.fn)(q)
      return <>
        {label(78,y-61,i?'等压':'等容',ink,29,'start')}
        {label(644,y-61,'升温  '+num(dt,3)+' K',red,28,'end')}
        {rect(77,y-29,564,58,'#f4f7fb',rule,4,2)}
        {rect(77,y-29,.94*q*k,58,blue)}{rect(77+.94*q*k,y-29,.94*q*(1-k),58,teal)}
        {s>1&&<>{label(78,y+83,'内能增加  '+num(q*k)+' J',blue,26,'start')}
          {label(644,y+83,'对外做功  '+num((1-k)*q)+' J',teal,26,'end')}</>}
      </>
    }),
    drag:([x])=>(x-77)/.94,
  },
  'kin13-4':{
    stops:[1,1.5,2,2.5,3,4],drag:([x])=>1+(x-89)/178,
    draw:(r,_,s)=>powers(r,1.4,s),reading:(r,s)=>s<2?'等温膨胀':'$T_{\\text{绝热}}/T_0='+num(r**(-.4),3)+'$',
  },
  polytrope:{
    model:'定热容理想气体，从同一状态出发，按 pVⁿ 为常量的路径膨胀，蓝线是等温参照。',
    x:'多方指数 n',min:0,max:2.2,step:.01,start:1.4,y:'体积加倍后的压强比',fn:n=>2**(-n),
    stops:[0,.6,1,1.4,2],presets:[[0,'等压'],[1,'等温'],[1.4,'可逆绝热']],
    draw:(n,_,s)=>powers(2,n,s),reading:n=>'$p_2/p_1='+num(2**(-n),3)+'$',
  },
}
