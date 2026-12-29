import { type Model, blue, teal, red, ink, muted, rule, ice, mint, PI, sin, cos, asin, atan2, deg, sqrt, abs, num, label, line, arrow, arc, dot, guide, rect, ring, curve, repeat, sym, path } from './kit'

function disc(x:number,y:number,r:number,a:number,c:string) {
  return <g>{ring(x,y,r,c,c===teal?mint:ice,4)}
    {line(x-r*cos(a),y+r*sin(a),x+r*cos(a),y-r*sin(a),c,6)}
    {dot(x+r*cos(a),y-r*sin(a),8,c)}
  </g>
}
function dispersedRods() {
  const centers: [number,number][]=[]
  for(let i=1;centers.length<40&&i<2000;i++){
    const x=77+566*((i*Math.sqrt(3))%1),y=100+280*((i*Math.sqrt(2))%1)
    if(centers.every(([u,v])=>Math.hypot(u-x,v-y)>50)) centers.push([x,y])
  }
  return centers
}
const rodCenters=dispersedRods()

function waveplateTilt(quarter:boolean):Partial<Model>{
  // Coordinates in the principal frame of the plate. The analyzer is crossed
  // with the incident polarization, not with either material axis.
  const delay=quarter?PI/2:PI
  return {
    min:0,max:90,step:1,start:45,x:'入射线偏振与快轴的夹角 / °',stops:[0,15,30,45,60,75,90],
    y:'正交检偏透射率 / %',fn:v=>100*(sin(2*v*deg)*sin(delay/2))**2,
    drag:([x,y])=>atan2(abs(y-242),abs(x-220))/deg,
    model:(quarter?'四分之一':'二分之一')+'波片，快轴水平、慢轴竖直。蓝色虚线是入射偏振方向，绿色是出射电场端点的轨迹。',
    draw:(v,d)=>{
      const a=v*deg,m=cos(a),n=sin(a)
      return <>
        {line(30,242,414,242,rule)}{line(220,50,220,434,rule)}
        {guide(220-191*m,242+191*n,220+191*m,242-191*n,blue)}
        {curve(t=>[220+171*m*cos(t),242-171*n*cos(t-delay)],0,2*PI,teal,6,200)}
        {dot(220+191*m,242-191*n,9,blue)}
        {label(220,488,'快轴沿水平方向',muted,25)}
        {label(558,91,'出射偏振态',ink)}
        {label(558,169,!quarter||v===0||v===90?'线偏振':v===45?'圆偏振':'椭圆偏振',teal,36)}
        {label(558,279,'正交检偏',ink)}
        {rect(447,309,222,28,'white',rule,4)}
        {rect(447,309,2.22*d.fn(v),28,blue,'none',4)}
        {label(558,399,num(d.fn(v),3)+'%',blue,34)}
      </>
    },
  }
}
export const polarization: Record<string,Partial<Model>> = {
  rodOrder:{
    min:0,max:90,step:1,start:90,x:'取向相对水平的最大偏角 / °',stops:[0,10,20,30,60,90],
    y:'最大偏角',fn:v=>v,sceneOnly:true,model:'二维取向示意。只改变长轴方向分布，分子中心保持无规则分布。',
    draw:v=><>
      {rect(48,71,624,338,ice,rule,13)}
      {repeat(rodCenters.length,i=>{
        const [x,y]=rodCenters[i]
        const a=v*deg*((i*17)%40-19.5)/19.5
        return line(x-19*cos(a),y-19*sin(a),x+19*cos(a),y+19*sin(a),teal,10)
      })}
      {label(360,472,v===90?'各方向近似均匀':v===0?'长轴平行':'观察长轴的取向分布',ink,27)}
    </>,
  },
  lcDelay:{
    x:'等效相位延迟 δ / π',min:0,max:2,step:.01,start:0,stops:[0,.5,1,1.5,2],
    y:'正交检偏透射率 / %',fn:v=>100*sin(v*PI/2)**2,compare:v=>25*sin(v*PI/2)**2,
    legend:['45°','15°'],model:'等效无损均匀波片，比较主轴分别与入射偏振成 45° 和 15° 时的透射率。横轴为相位延迟，不代表电压。',
    draw:(v,d)=><>
      {label(360,59,'主轴与入射偏振的夹角',ink)}
      {repeat(2,i=>{
        const x=200+i*320,c=i?teal:blue,q=i?d.compare!(v):d.fn(v)
        return <>
          {label(x,126,i?'15°':'45°',c,34)}
          {rect(x-121,158,242,168,'#0b203b',ink,6)}
          <g opacity={sqrt(q/100)}>{rect(x-108,171,216,142,'#c6fff1','none',2)}</g>
          {label(x,397,num(q,3)+'%',c,34)}
        </>
      })}
      {label(360,478,'正交检偏透射率',ink)}
    </>,
  },
  criticalGlass:{
    x:'入射角正弦与临界角正弦之比',min:0,max:1.45,step:.01,start:.75,
    stops:[0,.75,.99,1,1.01,1.2,1.45],presets:[[.75,'折射'],[1,'临界'],[1.2,'全反射']],
    y:'入射角 / °',fn:v=>asin(v/1.5)/deg,sceneOnly:true,
    model:'光从玻璃射向空气，折射率分别为 1.50、1.00。只画几何光路，忽略强度变化。比值恰为一时折射线沿界面。',
    drag:([x,y])=>1.5*sin(atan2(abs(x-225),abs(y-244))),
    draw:(v,d)=>{
      const a=asin(v/1.5),i=205*sin(a),j=205*cos(a)
      return <>
        {rect(23,244,433,223,ice)}{line(23,244,456,244,ink,3)}
        {guide(225,28,225,468,muted)}
        {arrow(225-i,244+j,225,244,blue,5)}
        {arrow(225,244,225+i,244+j,red,4)}
        {arc(225,244,68,-PI/2-a,-PI/2,blue)}
        {v<=1&&<>
          {arrow(225,244,225+213*v,244-213*sqrt(1-v*v),teal,6)}
          {arc(225,244,68,PI/2-asin(v),PI/2,teal)}
        </>}
        {dot(225,244,6,ink)}
        {label(83,66,'空气',ink)}{label(83,447,'玻璃',ink)}
        {label(577,80,'入射角',blue)}{label(577,136,num(d.fn(v))+'°',blue,33)}
        {label(577,220,'折射角',teal)}
        {label(577,277,v>1?'无折射线':num(asin(v)/deg)+'°',teal,30)}
        {label(577,399,v<1?'有折射':v===1?'沿界面':'全反射',ink,33)}
      </>
    },
  },
  quarterTilt:waveplateTilt(true),
  halfTilt:waveplateTilt(false),
  walkOff:{
    x:'波矢与光轴夹角 / °',min:0,max:90,step:1,start:45,stops:[0,15,30,42,60,75,90],
    y:'e 波的离散角 / °',fn:v=>atan2(sin(v*deg)*1.658**2,cos(v*deg)*1.486**2)/deg-v,
    model:'方解石，光轴水平。固定频率，蓝色半径给出波矢，椭圆法线给出 e 波的能流方向。',
    drag:([x,y])=>atan2(363-y,x-117)/deg,
    draw:(v,d)=>{
      const a=v*deg,b=a+d.fn(v)*deg,m=1.486/1.658
      const r=211/sqrt(cos(a)**2+(sin(a)/m)**2)
      const x=117+r*cos(a),y=363-r*sin(a)
      return <>
        {line(54,363,438,363,rule)}{line(117,79,117,425,rule)}
        {curve(t=>[117+211*cos(t),363-211*m*sin(t)],-.26,PI/2+.25,muted,4)}
        {guide(x-56*sin(b),y-56*cos(b),x+56*sin(b),y+56*cos(b))}
        {arrow(117,363,x,y,blue,6)}
        {arrow(x,y,x+106*cos(b),y-106*sin(b),teal,6,18)}
        {dot(x,y,7,teal)}
        {label(240,472,'e 波等频线',ink)}
        {label(562,99,'波矢方向',blue)}
        {label(562,153,num(v)+'°',blue,32)}
        {label(562,227,'能流方向',teal)}
        {label(562,279,num(b/deg)+'°',teal,32)}
        {label(562,370,'两者夹角',ink)}
        {label(562,428,num(d.fn(v),3)+'°',ink,35)}
      </>
    },
  },
  delayBand:{
    x:'真空波长 / nm',min:400,max:760,step:.1,start:430,stops:[400,430,477.8,537.5,614.3,716.7,760],
    y:'正交检偏透射率 / %',fn:v=>100*sin(PI*4300/v)**2,
    model:'波片光程差为 4300 nm。下方数字表示消光级次，控件数值取到 0.1 nm。',
    drag:([x])=>400+(x-66)*360/588,
    draw:(v,d)=>{
      const px=(l:number)=>66+(l-400)*588/360,py=(l:number)=>361-2.15*d.fn(l)
      return <>
        {label(360,64,'正交检偏透射率   '+(d.fn(v)<.001?'≈ 0':num(d.fn(v),3))+'%',ink,32)}
        {line(66,361,654,361,muted,3)}{guide(66,146,654,146,rule)}
        {repeat(5,i=>{
          const x=px(4300/(10-i))
          return <>{dot(x,361,7,red)}{label(x,405,String(10-i),red,25)}</>
        })}
        {curve(u=>[px(u),py(u)],400,760,blue,5,520)}
        {guide(px(v),126,px(v),370,teal)}{dot(px(v),py(v),10,teal)}
        {label(66,476,'400 nm',muted,24,'start')}
        {label(360,476,'消光级次',red,25)}
        {label(654,476,'760 nm',muted,24,'end')}
      </>
    },
  },
  partialPol:{
    x:'透振轴相对线偏振方向的转角 / °',min:-90,max:90,step:.1,start:15.3,
    y:'透射率 / %',stops:[-90,-60,-15.3,0,15.3,60,90],fn:a=>25+50*cos(a*deg)**2,
    model:'自然光与水平线偏振光各占入射光的一半。每次测量只放一片理想检偏器。',
    drag:([x,y])=>(atan2(232-y,x-207)/deg+270)%180-90,
    draw:(v,d)=>{
      const a=v*deg,q=d.fn(v)
      return <>
        {ring(207,232,158,rule,ice,3)}
        {guide(35,232,379,232,ink)}
        {arc(207,232,68,0,a,red)}
        {line(207-158*cos(a),232+158*sin(a),207+158*cos(a),232-158*sin(a),teal,7)}
        {dot(207+158*cos(a),232-158*sin(a),9,teal)}
        {label(207,452,'透振轴   '+num(v)+'°',teal)}
        {label(538,93,'透射光强占比',ink)}
        {label(538,167,num(q,3)+'%',ink,42)}
        {rect(402,209,268,59,'white',rule,3)}
        {rect(402,209,67,59,blue)}
        {rect(469,209,2.68*(q-25),59,teal)}
        {label(538,342,'自然光贡献  25%',blue,25)}
        {label(538,407,'线偏振光  '+num(q-25,3)+'%',teal,25)}
      </>
    },
  },
  stackPower:{
    min:0,max:10,step:1,start:1,x:'平行玻璃板数',stops:[0,1,2,4,6,8,10],
    y:'直通光的线偏振度 / %',fn:n=>{const f=(1-(5/13)**2)**(2*n);return 100*(1-f)/(1+f)},
    model:'玻璃折射率 1.50，板间为空气。在布儒斯特角下，每个界面反射 s 分量的 25/169。忽略吸收与多次反射。',
    draw:(n,d)=>{
      // Screen tangent at iB - 90. Internal angle r=90-iB deflects a ray downward by iB-r.
      const a=Math.atan(1/1.5),b=PI/2-2*a, y=(k:number)=>114+10*(k-n/2)
      const dx=10/Math.tan(b)
      const x=(k:number)=>349-27*n+54*k
      return <>
        {repeat(n,i=>{
          const ox=x(i),oy=y(i),u=59*cos(a),v=-59*sin(a)
          return <>
            <path d={'M'+(ox-u)+' '+(oy-v)+' l'+dx+' 10 l'+2*u+' '+2*v+' l-'+dx+' -10 Z'} fill={ice} stroke={muted} strokeWidth={2}/>
            {line(ox,oy,ox+dx,oy+10,blue,5)}
            <g opacity={.93**(2*i)}>{arrow(ox,oy,ox+42*cos(2*a),oy-42*sin(2*a),red,3,12)}</g>
            {line(ox+dx,oy+10,i+1===n?677:x(i+1),oy+10,blue,5)}
          </>
        })}
        {line(32,y(0),n?x(0):677,y(0),blue,5)}
        {arrow(648,y(n),691,y(n),blue,5)}
        {repeat(2,i=>{
          const yy=267+76*i,q=i?50*(1-(5/13)**2)**(2*n):50,c=i?teal:blue
          return <>
            {label(73,yy+10,i?'s':'p',c,34)}
            {rect(114,yy-15,375,30,'white',rule,3)}{rect(114,yy-15,7.5*q,30,c)}
            {label(592,yy+10,num(q,3)+'%',c,29)}
          </>
        })}
        {label(355,453,'直通光的线偏振度   '+num(d.fn(n),3)+'%',ink,32)}
      </>
    },
  },

  'opt11-9':{
    stops:[0,15,30,45,60,75,90],
    drag:([x,y])=>(atan2(193-y,x-360)/deg+180)%180,
    draw:(v,d)=>repeat(3,i=>{
      const x=130+230*i,c=i===1?teal:blue,a=i===1?v*deg:i===0?0:PI/2
      const q=i===2?d.fn(v):i===1?50*cos(a)**2:50
      return <>
        {label(x,57,['起偏','中间片','检偏'][i],ink)}
        {disc(x,193,84,a,c)}
        {rect(x-89,331,178,26,'white',rule,3)}
        {rect(x-89,331,178*q/50,26,c,'none',3)}
        {label(x,412,num(q,3)+'%',c,28)}
        {i===1&&label(360,473,'占入射自然光强度的比例',muted,25)}
      </>
    }),
  },
  malusLaw:{
    min:0,max:180,step:1,start:30,x:'轴夹角 / °',stops:[0,30,45,60,90,135,180],
    y:'透射率 / %',fn:v=>100*cos(v*deg)**2,
    model:'入射为水平线偏振光。蓝色表示入射电场，绿色表示沿检偏轴的分量',
    drag:([x,y])=>(atan2(248-y,x-220)/deg+180)%180,
    draw:(v,d)=>{
      const a=v*deg,x=220+159*cos(a)**2,y=248-159*cos(a)*sin(a)
      return <>
        {ring(220,248,176,rule)}
        {line(220-176*cos(a),248+176*sin(a),220+176*cos(a),248-176*sin(a),ink,4)}
        {arrow(220,248,379,248,blue,6)}{guide(379,248,x,y)}
        {arrow(220,248,x,y,teal,6)}
        {dot(220,248,8,ink)}{dot(x,y,8,teal)}
        {label(566,104,'透过光强',ink)}
        {rect(458,134,212,204,'#0b233c',ink,8)}
        <g opacity={abs(cos(a))}>{dot(564,236,74,'#8cf0cc','none')}</g>
        {label(564,411,num(d.fn(v),4)+'%',teal,35)}
      </>
    },
  },
  'opt11-10':{
    stops:[0,30,45,56.3,65,75,80],
    drag:([x,y])=>atan2(abs(244-x),abs(241-y))/deg,
    draw:(v,d)=>{
      const a=v*deg,r=asin(sin(a)/1.5),p=d.fn(v),s=d.compare!(v)
      return <>
        {rect(25,241,435,222,ice)}
        {line(25,241,460,241,ink,4)}{guide(244,29,244,458)}
        {arrow(244-202*sin(a),241-202*cos(a),244,241,ink,5)}
        {arrow(244,241,244+202*sin(a),241-202*cos(a),red,5)}
        {arrow(244,241,244+201*sin(r),241+201*cos(r),blue,5)}
        {arc(244,241,70,PI/2,PI/2+a,teal)}
        {arc(244,241,76,-PI/2,-PI/2+r,teal)}
        {abs(v-56.31)<.08&&<path d="M264 228 L277 248 L257 261" stroke={teal} strokeWidth={4} fill="none"/>}
        {label(68,42,'空气',ink)}{label(105,427,'玻璃',blue)}
        {label(579,86,'反射率',ink)}
        {repeat(2,i=>{
          const y=182+i*169,c=i?teal:blue,q=i?s:p
          return <>
            {label(578,y-22,(i?'s   ':'p   ')+(q<.0001?'≈ 0':num(q,3))+'%',c)}
            {rect(486,y,186,26,'white',rule,2)}
            {rect(486,y,1.86*q,26,c)}
          </>
        })}
      </>
    },
  },
  'opt11-11':{
    stops:[0,15,30,45,60,75,90],
    drag:([x,y])=>atan2(267-y,x-228)/deg,
    draw:(v,d)=>{
      const a=v*deg,n=d.fn(v)
      return <>
        {arrow(37,267,432,267,muted,3)}
        {guide(228,77,228,447,rule)}
        {ring(228,267,169,blue,'none',4)}
        {curve(t=>[228+169*cos(t),267-151.47*sin(t)],0,2*PI,teal,4)}
        {arrow(228,267,228+208*cos(a),267-208*sin(a),ink,5)}
        {arc(228,267,64,0,a,red,4)}
        {dot(228+169*cos(a),267-169*sin(a),9,blue)}
        {dot(228+169*n/1.658*cos(a),267-169*n/1.658*sin(a),8,teal)}
        {label(418,317,'光轴',muted,25)}
        {label(227,491,'相折射率极图',ink,25)}
        {label(567,92,'波矢方向',ink)}{label(567,147,num(v)+'°',red,32)}
        {label(567,242,'o 波   1.658',blue)}
        {label(567,311,'e 波   '+num(n,5),teal)}
        {label(567,416,'差值  '+num(1.658-n,3),muted,24)}
      </>
    },
  },
  'opt11-12':{
    stops:[0,.125,.25,.5,.75,1,1.5,2],
    draw:(v,d)=>{
      const a=2*PI*v
      return <>
        {label(214,53,'电场端点轨迹',ink)}
        {line(39,241,389,241,rule,2)}{line(214,66,214,416,rule,2)}
        {guide(75,380,353,102,teal)}{guide(75,102,353,380,blue)}
        {curve(t=>[214+128*cos(t),241-128*cos(t-a)],0,2*PI,ink,5,180)}
        {dot(342,241-128*cos(a),9,red)}
        {label(214,475,abs(sin(a))<1e-8?'线偏振':abs(cos(a))<1e-8?'圆偏振':'椭圆偏振',ink,29)}
        {repeat(2,i=>{
          const y=164+200*i,c=i?teal:blue,q=i?d.compare!(v):d.fn(v)
          return <>
            {label(564,y-47,i?'平行检偏':'正交检偏',c)}
            {rect(454,y-13,220,28,'white',rule,3)}
            {rect(454,y-13,220*q,28,c,'none',3)}
            {label(564,y+64,num(100*q)+'%',c,30)}
          </>
        })}
      </>
    },
  },
  'opt11-13':{
    stops:[0,15,30,45,60,75,90],
    draw:(v,d)=><>
      {label(347,46,'理想线偏振方向随深度转动',ink)}
      {repeat(7,i=>{
        const a=v*i/6*deg,x=86+91*i
        return <>
          {ring(x,167,44,rule,'none',2)}
          {line(x-40*cos(a),167+40*sin(a),x+40*cos(a),167-40*sin(a),i===0?blue:teal,7)}
        </>
      })}
      {arrow(70,248,667,248,muted,3)}
      {repeat(2,i=>{
        const x=164+i*380,c=i?teal:blue,q=i?d.compare!(v):d.fn(v)
        return <>
          {rect(x-113,285,226,99,'#0b203b',ink,6)}
          <g opacity={sqrt(q)}>{rect(x-102,296,204,77,'#b6fce5','none',3)}</g>
          {label(x,449,(i?'正交  ':'平行  ')+num(q*100,3)+'%',c,28)}
        </>
      })}
    </>,
  },
  'opt11-14':{
    stops:[12,15,20,25,30,40,60],drag:([x])=>(356-x)/5,
    draw:(v,d)=>{
      const u=d.fn(v),x=356-5*v,w=356+5*u,y=249+35*u/v
      return <>
        {label(167,53,'物距  '+num(v)+' cm',blue)}
        {label(538,53,'像距  '+num(u)+' cm',teal)}
        {line(28,249,692,249,muted,2)}
        {path('M356 83 Q390 249 356 435 Q322 249 356 83Z',muted,2.5,ice)}
        {repeat(2,i=><>{dot(i?406:306,249,6,ink)}{sym(i?406:306,309,i?'F′':'F',ink,26)}</>)}
        {line(x,214,356,214,red,3)}{line(356,214,w,y,red,3)}
        {line(x,214,w,y,teal,3)}
        {arrow(x,249,x,214,blue,7,13)}{arrow(w,249,w,y,teal,7,13)}
        {dot(x,214,6,blue)}{dot(w,y,6,teal)}
        {label(x,170,'物',blue)}{label(w,Math.max(349,y+51),'像',teal)}
        {label(183,467,'横向放大率  '+num(-u/v,3),muted,25)}
      </>
    },
  },
}
