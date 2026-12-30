import { type Model, blue, teal, ink, muted, rule, red, ice, mint, PI, sin, cos, num, abs, exp, rect, dot, ring, guide, arrow, label, line, charge, path, repeat, clamp } from './kit'


function shell(q:number,d:Model,s:number,earthed:boolean) {
  const c=221,y=235
  return <>
    {ring(c,y,179,muted,ice,3)}{ring(c,y,116,muted,'white',3)}
    {q!==0&&charge(c,y,q,17+abs(q)*1.9)}
    {s>1&&q!==0&&repeat(12,i=><>
      {charge(c+116*cos(i*PI/6),y+116*sin(i*PI/6),-q,9+abs(q)*.6)}
      {!earthed&&charge(c+179*cos(i*PI/6),y+179*sin(i*PI/6),q,10+abs(q)*.6)}
    </>)}
    {earthed&&<>{path('M400 235 H460 V357',ink,4)}
      {repeat(3,i=>line(434+8*i,357+12*i,486-8*i,357+12*i,ink,4))}</>}
    {label(563,69,earthed?'导体接地':'孤立中性壳',ink,28)}
    {s>1&&<>{label(570,156,'内表面',muted)}{label(570,201,num(d.fn(q))+' nC',ink,30)}
      {label(570,291,'外表面',muted)}{label(570,336,num(d.compare!(q))+' nC',ink,30)}</>}
    {label(222,476,'球心电荷 '+num(q)+' nC',q>0?red:q<0?blue:ink,27)}
  </>
}
function plates(x:number,y:number,h:number,fill:string) {
  return <>
    {rect(x-133,y-h/2,266,h,fill)}
    {line(x-137,y-h/2,x+137,y-h/2,red,9)}
    {line(x-137,y+h/2,x+137,y+h/2,blue,9)}
  </>
}
function capSection(q:number,d:Model,s:number,sphere:boolean) {
  const r=189/q
  return <>
    {ring(222,219,189,blue,ice,8)}
    {ring(222,219,r,red,'white',6)}
    {repeat(10,i=>{
      const a=i*PI/5,u=cos(a),v=sin(a)
      return arrow(222+(r+5)*u,219+(r+5)*v,222+182*u,219+182*v,teal,3.5,14)
    })}
    {charge(222,219,1,Math.min(19,.7*r))}
    {label(558,80,sphere?'过球心截面':'圆柱横截面',ink,26)}
    {label(556,158,'R₂ / R₁ = '+num(q),muted,27)}
    {s>1&&label(555,256,'外缘场 / 内缘场',teal,24)}
    {s>1&&label(555,301,num(sphere?1/(q*q):1/q),teal,32)}
    {s>3&&label(355,474,(sphere?'C / (4πεR₁) = ':'C / (2πεℓ) = ')+num(d.fn(q)),blue,29)}
  </>
}
function storage(t:number,d:Model,s:number,release:boolean) {
  const f=d.fn(t),g=d.compare!(t)
  return <>
    {label(351,45,release?'电阻放电':'恒压源充电',ink,28)}
    {repeat(2,i=>{
      const v=i?g:f,x=i?462:122,c=i?teal:blue
      return <>
        {rect(x,99,136,266,'white',rule,4)}
        {rect(x,365-2.66*clamp(v,0,100),136,2.66*v,c,'none',3)}
        {label(x+68,410,i?'储能':'电压',c)}
        {s>1&&label(x+68,467,num(v)+'%',c,31)}
      </>
    })}
    {guide(60,232,655,232)}{label(357,241,'50%',muted)}
  </>
}

export const matter: Record<string,Partial<Model>> = {
  storeArea:{
    model:'电容 1 F，从零充电。蓝线为电容电压，阴影表示电容器中储存的能量。',
    x:'电荷量 / C',min:0,max:4,start:2,step:.02,stops:[0,1,2,3,4],y:'储能 / J',fn:q=>q*q/2,
    drag:([x])=>(x-108)/128,
    draw:(q,d,s)=>{
      const x=108+128*q,y=372-74*q
      return <>
        {path('M108 372 L'+x+' '+y+' V372 Z','none',0,ice)}
        {arrow(108,392,108,37,ink,3)}{arrow(83,372,687,372,ink,3)}
        {label(63,37,'u / V',muted,24)}{label(642,419,'q / C',muted,24)}
        {line(108,372,620,76,blue,5)}
        {guide(x,372,x,y)}{guide(108,y,x,y)}{dot(x,y,9,teal)}
        {label(96,y+7,num(q),teal,25,'end')}
        {s>1&&label(344,479,'阴影面积  '+num(d.fn(q))+' J',blue,29)}
      </>
    },
  },
  energyLayers:{
    x:'薄层半径 r / R₁',min:1,max:4,step:.02,start:1.8,stops:[1,2,3,4],
    model:'同心球间为均匀线性介质。比较等厚薄层的贡献，分别用紧邻内球处的值归一化。',
    y:'相对值',fn:r=>1/r**2,compare:r=>1/r**4,legend:['等厚层储能','能量密度'],
    drag:([x,y])=>Math.hypot(x-224,y-223)/47,
    draw:(r,d,s)=><>
      {ring(224,223,188,blue,ice,5)}{ring(224,223,47,red,'white',5)}{charge(224,223,1,15)}
      {ring(224,223,47*r,teal,'none',9)}{line(224,223,224+47*r,223,ink,3)}
      {label(550,107,'能量密度比',muted,25)}{label(550,153,num(d.compare!(r),4),blue,29)}
      {s>1&&<>{label(550,284,'等厚层储能比',muted,25)}{label(550,331,num(d.fn(r),4),teal,29)}</>}
      {label(338,473,'与内球外侧的相应值比较',ink,25)}
    </>,
  },
  rcWork:{
    x:'充电时间 t/τ',min:0,max:8,start:1,step:.001,stops:[0,.693,1,2,5,8],
    model:'从零充电。三项能量都按电源全程供给的能量归一化。首行应等于其余两行之和。',
    y:'全过程供能占比 / %',fn:t=>50*(1-exp(-t))**2,compare:t=>50*(1-exp(-2*t)),legend:['储能','焦耳热'],
    draw:(t,d)=><>
      {repeat(3,i=>{
        const u=i===0?100*(1-exp(-t)):i===1?d.fn(t):d.compare!(t),y=71+i*128,c=[ink,blue,teal][i]
        return <>{label(63,y,['电源已供给','电容器储能','电阻放热'][i],c,26,'start')}
          {label(645,y,num(u,4)+'%',c,28,'end')}
          {rect(65,y+16,580,33,ice)}{rect(65,y+16,5.8*u,33,c)}</>
      })}
      {guide(355,61,355,397)}{label(355,442,'50%',muted,25)}
      {label(355,488,'均以电源全程供能为基准',ink,24)}
    </>,
  },
  coaxRatio:{
    x:'外、内半径之比 R₂ / R₁',min:1.1,max:6,start:2,step:.05,stops:[1.1,1.5,2,3,6],
    model:'长同轴电容器。保持内半径与长度不变，增大外半径，截面缩放以适合窗口。',fn:q=>1/Math.log(q),
    y:'电容 / (2πεℓ)',draw:(q,d,s)=>capSection(q,d,s,false),
  },
  sphereRatio:{
    x:'外、内半径之比 R₂ / R₁',min:1.1,max:10,start:2,step:.05,stops:[1.1,1.5,2,4,10],
    model:'同心球形电容器。内半径固定，按同一介质中孤立内球的电容归一化。截面按比例缩放。',
    fn:q=>q/(q-1),y:'电容 / (4πεR₁)',draw:(q,d,s)=>capSection(q,d,s,true),
  },
  spinSpread:{
    x:'取向范围半角 / °',min:0,max:180,start:170,step:1,stops:[0,60,90,120,180],
    model:'18 个等长的偶极矩在指定角度范围内均匀排布。仅演示取向的矢量平均，角度范围与温度不作定量对应。',
    y:'沿场平均分量 / p',fn:x=>x===0?1:sin(PI*x/180)/(18*sin(PI*x/3240)),
    draw:(v,d,s)=><>
      {label(58,54,'外场',muted,24,'start')}{arrow(137,45,652,45,blue,5)}
      {repeat(18,i=>{
        const a=PI*v*((i*7%18)-8.5)/1620,x=107+101*(i%6),y=124+98*Math.floor(i/6)
        return <>{arrow(x-30*cos(a),y+30*sin(a),x+30*cos(a),y-30*sin(a),teal,5,17)}
          {dot(x-30*cos(a),y+30*sin(a),5,teal)}</>
      })}
      {s>=2&&<>{guide(101,416,619,416)}{arrow(101,416,101+518*d.fn(v),416,ink,6)}
      {label(359,480,'沿场平均分量   '+num(d.fn(v),3)+' p',ink,27)}</>}
    </>,
  },

  'kin6-1':{
    stops:[-5,-2,0,2,5],
    draw:(q,d,s)=>shell(q,d,s,false),
  },
  earthShell:{
    x:'腔内电荷 / nC',min:-5,max:5,step:.1,start:2,stops:[-5,-2,0,2,5],
    model:'球心带电，球壳接地，无外场。标记颜色表示表面电荷的符号。',
    y:'表面电荷 / nC',fn:q=>-q,compare:()=>0,legend:['内表面','外表面'],
    draw:(q,d,s)=>shell(q,d,s,true),
  },
  'kin6-2':{
    stops:[1,2,4,8],
    draw:(k,d,s)=><>
      {repeat(2,i=>{
        const x=i===0?188:532,c=i===0?blue:teal
        return <>
          {label(x,55,i===0?'断开电源':'保持电压',c,30)}
          {plates(x,228,224,k===1?'white':i===0?ice:mint)}
          {repeat(4,j=>arrow(x-91+60*j,133,x-91+60*j,133+188/(i===0?k:1),c,6))}
          {s>1&&label(x,398,'E / E₀ = '+num(i===0?d.fn(k):1),c)}
          {s>2&&label(x,460,'Q / Q₀ = '+num(i===0?1:k),c)}
        </>
      })}
    </>,
  },
  'kin6-3':{
    stops:[1,1.5,2,3,6],
    draw:(k,d,s)=>{
      const a=d.fn(k),b=d.compare!(k)
      return <>
        {label(360,56,'固定自由面电荷密度',ink)}
        {arrow(69,127,651,127,ink,8)}
        {label(360,105,'D',ink)}{guide(69,136,69,327)}{guide(651,136,651,327)}
        {arrow(69,279,69+582*a,279,blue,9)}{arrow(69+582*a,279,651,279,teal,9)}
        {dot(69+582*a,279,8,ink)}
        {label(69+291*a,242,'ε₀E',blue,30)}{b>.07&&label(651-291*b,242,'P',teal,30)}
        {s>1&&<>{label(183,422,'ε₀E / D = '+num(a),blue)}
          {label(535,422,'P / D = '+num(b),teal)}</>}
      </>
    },
  },
  'kin6-4':{
    stops:[1,2,4,6,9],
    draw:(k,d,s)=><>
      {repeat(2,i=>{
        const x=i===0?183:537,c=i?teal:blue
        return <>
          {label(x,56,i?'半面积':'半厚度',c,30)}
          {rect(x-136,110,272,238,'white',rule)}
          {rect(x-136,i?110:229,i?136:272,i?238:119,i?mint:ice)}
          {line(x-136,110,x+136,110,red,10)}{line(x-136,348,x+136,348,blue,10)}
          {label(x-(i?68:0),i?239:295,'εᵣ = '+num(k),c,25)}
          {label(x+(i?68:0),i?239:175,'真空',muted)}
          {s>1&&label(x,438,'C / C₀ = '+num(i?d.compare!(k):d.fn(k)),c,28)}
        </>
      })}
    </>,
  },
  'kin6-5':{
    stops:[1,1.5,2,2.5,3],drag:([,y])=>abs(y-218)/46,
    draw:(v,d,s)=><>
      {repeat(2,i=>{
        const x=i?530:190,c=i?teal:blue,h=92*v
        return <>
          {label(x,42,i?'定电压':'定电荷',c,30)}
          {plates(x,218,h,i?mint:ice)}
          {repeat(4,j=>arrow(x+60*j-90,218-26, x+60*j-90,218-26+57/(i?v:1),c,5))}
          {s>1&&label(x,415,'W / W₀ = '+num(i?d.compare!(v):d.fn(v)),c,28)}
          {s>2&&label(x,473,'E / E₀ = '+num(i?1/v:1),ink,25)}
        </>
      })}
    </>,
  },
  'kin6-6':{
    step:.001,stops:[0,.693,1,1.228,2,3,5],tourSeconds:10,
    draw:(t,d,s)=>storage(t,d,s,false),
  },
  discharge:{
    model:'断开电源，仅通过 R 放电。电压和能量分别按各自初值归一化。',
    x:'放电时间 t/τ',min:0,max:5,step:.001,start:1,tourSeconds:10,stops:[0,.347,.693,1,2,3,5],
    y:'初值占比 / %',fn:t=>100*exp(-t),compare:t=>100*exp(-2*t),legend:['电压','储能'],
    draw:(t,d,s)=>storage(t,d,s,true),
  },
  'kin6-7':{
    stops:[0,25,40,50,100],
    draw:(v,d,s)=><>
      {label(160,56,'5 μm',blue,28)}{label(516,56,'10 μm',teal,28)}
      {repeat(2,i=>{
        const o=i?390:34, dx=40*(i?d.compare!(v):d.fn(v)),c=i?teal:blue
        return <>
          {rect(o,103,290,262,i?mint:ice)}
          {line(o+290,95,o+290,373,red,9)}
          {guide(o+26,112,o+26,350)}
          {line(o+26,112,o+26+dx,350,c,3)}
          {repeat(7,j=>dot(o+26+dx*j/6,112+238*j/6,i?9:5,c))}
          {s>1&&label(o+144,425,num(dx/40)+' mm/s',c,30)}
        </>
      })}
      {label(359,485,'气流向下 · 相同时间间隔取点',muted,25)}
    </>,
  },
}
