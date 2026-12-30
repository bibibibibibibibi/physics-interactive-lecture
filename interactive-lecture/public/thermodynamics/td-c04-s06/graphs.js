import {pathState,processState,R} from './physics.js'
const blue='#245ed1',teal='#07847d',gold='#ce6726',red='#c64940',ink='#415772'
const line=(a,b,c,d,col,dash='')=>`<path d="M${a} ${b}L${c} ${d}" stroke="${col}" stroke-dasharray="${dash}" fill="none" stroke-width="1.3"/>`
const label=(x,y,t,c=ink,align='middle',sz=14)=>`<text x="${x}" y="${y}" text-anchor="${align}" fill="${c}" font-size="${sz}">${t}</text>`
const dot=(x,y,c=blue,r=5)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="white" stroke-width="2"/>`
function chart(alt,body){return `<svg class="plot" viewBox="0 0 420 260" role="img" aria-label="${alt}" style="font-family:Arial,PingFang SC,sans-serif">${body}</svg>`}
function axes(xmin,xmax,ymax,xs,ys,yunit,xunit='V / L',ymin=0){
  const x=a=>51+346*(a-xmin)/(xmax-xmin), y=b=>222-184*(b-ymin)/(ymax-ymin)
  let s=label(14,20,yunit,ink,'start')+label(405,255,xunit,ink,'end',13)
  for(const u of ys)s+=line(51,y(u),397,y(u),'#dbe5f0','4 4')+label(42,y(u)+5,u,ink,'end',13)
  for(const u of xs)s+=line(x(u),38,x(u),222,'#dbe5f0','4 4')+label(x(u),236,u,ink,'middle',13)
  s+=line(51,32,51,222,ink)+line(51,222,403,222,ink)
  function graph(fn,a,b,c,fill=false,dash=''){
    const v=Array.from({length:101},(_,i)=>{const t=a+i/100*(b-a);return x(t).toFixed(2)+' '+y(fn(t)).toFixed(2)}).join('L')
    return (fill?`<path d="M${v}L${x(b)} ${y(0)}H${x(a)}Z" fill="${c}" opacity=".12"/>`:'')+`<path d="M${v}" fill="none" stroke="${c}" stroke-width="3" stroke-dasharray="${dash}" stroke-linecap="round"/>`
  }
  return {x,y,s,graph}
}
export function pv(x0=2.24,f=3,mode='lab'){
  const {x,y,s,graph}=axes(.75,3.25,168,[1,1.5,2,2.5,3],[0,50,100,150],'p / kPa')
  const fn=t=>200-50*t
  const e=pathState(1,f).turn
  let a=s
  if(mode==='lab'||mode==='heat')a+=`<rect x="${x(2)}" y="38" width="${x(e)-x(2)}" height="184" fill="#ffbc58" opacity=".22"/>`
  if(mode==='touch')a+=graph(t=>75*(2.5/t)**(5/3),1.56,3.22,teal,false,'6 5')+label(215,52,'可逆绝热线',teal)
  if(mode==='temp')a+=graph(v=>200/v,1.22,3.2,teal,false,'5 5')+label(332,70,'最高等温线',teal)
  if(mode==='lab')a+=graph(fn,1,x0,blue,true)
  a+=graph(fn,1,3,blue)
  const marks=[[1,'a'],[2,'h'],[3,'b']]
  if(mode!=='temp')marks.push([e,'e'])
  for(const [u,k] of marks){
    const col=k==='e'?gold:k==='h'?teal:blue
    a+=line(x(u),y(fn(u)),x(u),222,col,'3 5')+dot(x(u),y(fn(u)),col)
    a+=label(x(u)+(u===1?-14:10),y(fn(u))+(mode==='temp'&&k==='b'?18:-10),k,col,'middle',16)
  }
  if(mode==='lab')a+=line(x(x0),y(fn(x0)),x(x0),222,'#122647')+dot(x(x0),y(fn(x0)),'#10254a',7)
  return chart('压强随体积从 1 L 时的 150 kPa 线性下降到 3 L 时的 50 kPa。',a)
}
export function curves(kind,n=1.3,t=1){
  if(kind==='iso'){
    const {x,y,s,graph}=axes(.8,2.25,2700,[1,1.25,1.5,1.75,2],[0,1000,2000,2500],'p / kPa')
    return chart('1 mol 理想气体在 300 K 等温膨胀，体积从 1 L 增大到 2 L',s+graph(v=>300*R/v,1,2,blue,true)+dot(x(1),y(300*R))+dot(x(2),y(150*R))+label(x(1.7),y(300*R/1.7)-14,'300 K',blue))
  }
  if(kind==='const'){
    const {x,y,s,graph}=axes(9.5,11.5,225,[10,10.5,11,11.5],[0,50,100,150,200],'p / kPa')
    const v2=10+20*R/150, p2=150+20*R/10
    return chart('等压和等容均升温 20 K',s+graph(()=>150,10,v2,blue,true)+line(x(10),y(150),x(10),y(p2),teal)+dot(x(10),y(150))+dot(x(10),y(p2),teal)+dot(x(v2),y(150))+label(x(10),y(p2)-12,'等容',teal)+label(x(v2),y(150)-11,'等压',blue))
  }
  const {x,y,s,graph}=axes(.5,2.25,kind==='compare'?310:195,[.5,1,1.5,2],kind==='compare'?[0,75,150,225,300]:[0,50,100,150],'p / kPa')
  let a=s
  if(kind==='up'){
    a+=line(x(.5),y(42),x(1),y(84),blue,'4 4')+graph(v=>84*v,1,2,blue,true)+dot(x(1),y(84))+dot(x(2),y(168))+label(x(1)-11,y(84)-9,'A')+label(x(2)+10,y(168)-6,'B')
  } else if(kind==='exp'){
    a+=graph(v=>150*Math.exp(1-v),1,2,blue,true)+label(302,73,'p₀ exp(−KV)',blue)
  } else if(kind==='work') {
    a+=graph(v=>210-60*v,1,2,blue,true)+label(259,178,'对外功 W′',blue)
  } else {
    a+=graph(v=>150/v,1,2.2,blue)
    a+=graph(v=>150/v**(5/3),1,2.2,teal)
    if(kind!=='compare')a+=label(x(1.9),y(150/1.9)-10,'等温',blue)
    if(kind==='ad')a+=label(x(1.88),y(150/1.88**(5/3))+22,'绝热',teal)
    if(kind==='compare'||kind==='poly'){
      if(n===Infinity)a+=line(x(1),y(150),x(1),y(300),gold)
      else a+=graph(v=>150/v**n,1,2,gold,true)
      const p=processState(n,t)
      a+=line(x(p.v),y(p.p),x(p.v),222,gold,'3 4')+dot(x(p.v),y(p.p),gold,7)
    }
  }
  if(kind!=='exp'&&kind!=='up')a+=dot(x(1),y(150))
  return chart('热力学过程的压强体积图',a)
}
export function joule(open) {
  const particles=Array.from({length:66},(_,i)=>{
    const half=open&&i%2,xx=(half?244:46)+(i*41%129), yy=78+((i*119+i*i*7)%86)
    return `<circle cx="${xx}" cy="${yy}" r="3.1" fill="${i%3?blue:teal}" opacity=".84"/>`
  }).join('')
  return chart('焦耳自由膨胀装置示意图',`<rect x="12" y="30" width="396" height="180" fill="#e2efff" rx="17"/>
  <g fill="white" stroke="#7995af" stroke-width="2"><rect x="30" y="56" width="159" height="130" rx="28"/><rect x="231" y="56" width="159" height="130" rx="28"/><path d="M187 112H233 M187 130H233" stroke-width="4"/></g>
  ${particles}<path d="M210 112V86" stroke="${ink}" stroke-width="4"/><path d="M198 86H222" stroke="${teal}" stroke-width="6" stroke-linecap="round"/><path d="${open?'M199 121H221':'M210 109V133'}" stroke="${open?teal:red}" stroke-width="5" stroke-linecap="round"/>
  ${label(109,235,'A　气体')}${label(312,235,open?'B　气体':'B　真空')}${label(210,20,'水浴 · 刚性容器')}`)
}
export const applicationLabels={
  intercept: ['截距的贡献','橙色矩形面积等于截距乘体积增量'],
  upcompare: ['两条直线','相同的温升，气体对外做功相差 30 J'],
  exparea: ['入口压力与矩形上界','指数路径下的面积小于等入口压强的面积'],
  exprates: ['指数线上的两个零点','蓝线表示内能变化率，绿线表示热量变化率'],
  expheat: ['从入口累计的热量','最高点对应局部吸热截止，末态累计值为负'],
  scale: ['还原能量单位','横轴一格是 1 L，纵轴一格是 10 kPa'],
  slopes: ['过同一点的三条切线','蓝色路径比等温线陡，比绝热线平缓'],
  rates: ['热量变化率','从 h 到 e 的正三角形面积是 25 J'],
  tangent: ['等宽的两段','切点两侧各 0.1 L，热量大小相等、符号相反'],
  dof: ['两种理想热容','横轴交点向左移动，温度峰仍在 2 L'],
  inverse: ['从零点反演热容','越靠近两升，曲线越陡，热容对体积误差越敏感'],
  reverse: ['沿原路压缩','从右往左走，外界对气体做正功'],
}
function applicationPlot(k){
  const title=applicationLabels[k][0]
  if(k==='intercept'||k==='upcompare'){
    const {x,y,s,graph}=axes(0,2.2,215,[0,.5,1,1.5,2],[0,60,120,180],'p / kPa')
    let a=s+graph(v=>60+64*v,0,1,teal,false,'4 5')+graph(v=>60+64*v,1,2,teal,true)
    if(k==='intercept'){
      a+=graph(()=>60,1,2,gold,true)+line(51,y(60),x(1),y(60),gold,'3 5')
        +label(x(1.5),y(23),'b ΔV',gold)+label(189,79,'p = b + kV',teal)
    }else a+=graph(v=>84*v,0,1,blue,false,'4 5')+graph(v=>84*v,1,2,blue,true)
      +label(168,74,'B　有截距',teal)+label(318,161,'A　过原点',blue)
    return chart(title,a)
  }
  if(k==='exparea'){
    const {x,y,s,graph}=axes(.85,2.2,178,[1,1.5,2],[0,50,100,150],'p / kPa')
    return chart(title,s+graph(()=>150,1,2,teal,false,'5 5')+graph(v=>150*Math.exp(1-v),1,2,blue,true)
      +dot(x(1),y(150))+dot(x(2),y(150/Math.E))+label(274,49,'p₁ = 150 kPa',teal)+label(192,176,'94.8 J',blue))
  }
  if(k==='exprates'){
    const {x,y,s,graph}=axes(.8,1.9,2,[.8,1,1.2,1.4,1.6,1.8],[-2,-1,0,1,2],'每单位体积的能量变化率 / p','KV',-2.5)
    return chart(title,s+line(51,y(0),397,y(0),ink)+graph(u=>2.5*(1-u),.8,1.9,blue)+graph(u=>1+2.5*(1-u),.8,1.9,teal)
      +dot(x(1),y(0))+dot(x(1.4),y(0),teal)+label(x(1)-12,y(0)+23,'h',blue)+label(x(1.4)+12,y(0)-9,'e',teal)
      +label(310,78,'δQ / (p dV)',teal)+label(122,186,'dU / (p dV)',blue))
  }
  if(k==='expheat'){
    const {x,y,s,graph}=axes(.9,2.1,33,[1,1.2,1.4,1.6,1.8,2],[-5,0,10,20,30],'累计热量 / J','V / L',-8)
    const amount=v=>150*((2.5*v-1)*Math.exp(1-v)-1.5)
    return chart(title,s+line(51,y(0),397,y(0),ink)+graph(amount,1,2,teal,true)
      +dot(x(1.4),y(amount(1.4)),teal)+label(x(1.4),y(amount(1.4))-14,'1.4 L　吸热截止',teal)
      +dot(x(2),y(amount(2)),red)+label(x(1.8),y(-5.5),'−4.27 J',red))
  }
  if(k==='scale'||k==='reverse'){
    const scaled=k==='scale'
    const {x,y,s,graph}=axes(.7,3.3,17,[1,1.5,2,2.5,3],[0,5,10,15],scaled?'y = p / (10⁴ Pa)':'p / (10 kPa)',scaled?'x = V / L':'V / L')
    let a=s+graph(u=>20-5*u,1,3,blue)
    if(scaled){
      a+=graph(u=>20-5*u,1,3,blue,true)+label(216,191,'20 格 × 10 J',blue)
      for(let i=1;i<15;i++)a+=line(x(1),y(i),x(Math.min(3,4-i/5)),y(i),'#95b7d2')
      for(let i=1;i<=3;i++)a+=line(x(i),y(0),x(i),y(20-5*i),'#95b7d2')
    }else a+=graph(u=>20-5*u,2,2.5,gold,true)+dot(x(2.5),y(7.5),gold)+dot(x(2),y(10),gold)
        +label(x(2.25),72,'←　压缩',gold)+label(x(2.25),186,'+43.75 J',gold)
    return chart(title,a)
  }
  if(k==='slopes'){
    const {x,y,s,graph}=axes(1.45,3.05,150,[1.5,2,2.25,2.5,3],[50,75,100,125,150],'p / kPa','V / L',25)
    const m=87.5/2.25
    return chart(title,s+graph(v=>87.5-(v-2.25)*m,1.5,3,teal)+graph(v=>87.5-(v-2.25)*m*5/3,1.5,3,gold)
      +graph(v=>200-50*v,1.5,3,blue)+dot(x(2.25),y(87.5))+label(320,83,'等温切线',teal)+label(237,201,'绝热切线',gold))
  }
  if(k==='inverse'){
    const {x,y,s,graph}=axes(2,3,5,[2,2.2,2.4,2.6,2.8,3],[0,1,2,3,4,5],'c = Cᵥ,ₘ / R','xₑ')
    return chart(title,s+graph(u=>1/(u-2)-.5,2+1/5.5,3,blue)+line(x(2.4),y(0),x(2.4),y(2),teal,'4 4')
      +line(51,y(2),x(2.4),y(2),teal,'4 4')+dot(x(2.4),y(2),teal)+label(x(2.6),y(2.6),'(2.4, 2)',teal))
  }
  const narrow=k==='tangent', two=k==='dof'
  const [a,b,top,bottom]=narrow?[2.35,2.65,33,-33]:[1.9,2.8,140,-140]
  const {x,y,s,graph}=axes(a,b,top,narrow?[2.4,2.5,2.6]:[2,2.2,2.4,2.5,2.6,2.8],
    narrow?[-20,0,20]:[-100,-50,0,50,100],'δQ / dx    (J)','x = V / L',bottom)
  const rate=v=>500-200*v
  let g=s+line(51,y(0),397,y(0),ink)+graph(rate,a,b,blue)+dot(x(2.5),y(0))
  if(two)g+=graph(v=>700-300*v,a,2.78,teal)+dot(x(7/3),y(0),teal)+label(155,199,'f = 5',teal)+label(308,76,'f = 3',blue)
  else if(narrow)g+=graph(rate,2.4,2.5,teal,true)+graph(rate,2.5,2.6,red,true)
       +label(x(2.44),y(21),'+1 J',teal)+label(x(2.56),y(-24),'−1 J',red)
  else g+=graph(rate,2,2.5,teal,true)+label(x(2.1),y(31),'25 J',teal)
       +label(x(2),y(109),'h',teal)+label(x(2.5),y(0)-12,'e',blue)
  return chart(title,g)
}

export function fixedVisual(k) {
  if(Object.hasOwn(applicationLabels,k))return applicationPlot(k)
  if(k==='mayer'){
    return chart('定压与定容加热所需能量',label(22,27,'1 mol 单原子理想气体升温 1 K',ink,'start')+
      [0,1].map(i=>label(57,94+i*70,i?'定压':'定容','currentColor')+`<rect x="90" y="68" width="156" height="42" rx="5" fill="${blue}" transform="translate(0 ${i*70})"/>`+label(168,94+i*70,'ΔU  12.47 J','#fff')).join('')+
      `<rect x="246" y="138" width="104" height="42" fill="${teal}" rx="5"/>`+label(298,164,'W′  8.31 J','#fff')+label(216,218,'Q = ΔU + W′'))
  }
  if(k==='state'){
    const {x,y,s,graph}=axes(0,400,5500,[0,100,200,300,400],[0,1250,2500,3750,5000],'ΔU / J（以 0 K 外推为零点）','T / K')
    return chart('单原子理想气体的内能随温度变化',s+graph(a=>1.5*R*a,0,400,blue)+line(x(100),y(1.5*R*100),x(300),y(1.5*R*100),teal)+line(x(300),y(1.5*R*100),x(300),y(1.5*R*300),teal)+label(286,194,'ΔT',teal)+label(332,146,'ΔU',teal))
  }
  return ['heat','temp','touch'].includes(k)?pv(2.25,3,k):curves(k)
}

