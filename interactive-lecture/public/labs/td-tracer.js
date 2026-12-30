import {setup,fallback,range,mode,row,signed} from './td-instruments.js'
import {particles,randomSequence} from './td-gas-bench.js'
import {glow,marks} from './td-kinetics.js'
import {meter,frontCamera,batches,newBatch,trace,bead,lit,roundOff} from './td-transport-bench.js'

// A 3-D Wiener path sampled every 50 ms. The same paths are translated by ut,
// including for earlier times, so dragging time backward repeats an observation.
const dt=.05, steps=80, population=1024
const ensembles=new Map()
function paths(batch) {
  if(ensembles.has(batch))return ensembles.get(batch)
  const draw=randomSequence([51303,307482,15472,20103][Number(batch)])
  const frames=Array.from({length:steps+1},()=>new Float64Array(3*population))
  for(let i=1;i<=steps;i++){
    for(let j=0;j<population*3;j+=2){
      const amplitude=Math.sqrt(-4*dt*Math.log(1-draw())), angle=2*Math.PI*draw()
      frames[i][j]=frames[i-1][j]+amplitude*Math.cos(angle)
      frames[i][j+1]=frames[i-1][j+1]+amplitude*Math.sin(angle)
    }
  }
  ensembles.set(batch,frames)
  return frames
}
// Average the same paths used by the 3D chamber. Only the batch and size
// change the random part, so moving the time cursor does not resample it.
const means=new Map()
export function centerTrace({size,batch,diffusion,drift}){
  const key=batch+':'+size
  if(!means.has(key)){
    const n=Number(size)
    means.set(key,paths(batch).map(frame=>{
      let sum=0
      for(let i=0;i<n;i++)sum+=frame[3*i]
      return sum/n
    }))
  }
  return means.get(key).map((value,i)=>value*Math.sqrt(diffusion)+i*dt*drift)
}
function centerPanel(figure,x){
  const y=v=>60-4.5*v
  // The abscissas in the two panels line up, but the ordinates have
  // different dimensions. A shared scale would hide the sign of the drift.
  figure.querySelector('svg').insertAdjacentHTML('beforebegin',`
    <svg role="img" viewBox="0 0 278 112" aria-label="示踪粒子的平均位移与时间" data-center-trace>
      <g class="thermo-grid">
        ${[0,1,2,3,4].map(t=>`<path d="M${x(t)} 17V105"/>`).join('')}
        ${[-8,-4,0,4,8].map(a=>`<path d="M33 ${y(a)}H256"/><text x="28" y="${y(a)+4}" text-anchor="end">${a}</text>`).join('')}
        <path class="thermo-axis" d="M33 17V105M33 60H256"/>
        <text x="4" y="12">质心 / μm</text><text x="256" y="12" text-anchor="end">橙线为样本，虚线为 ut</text>
      </g>
      <path data-sample fill="none" stroke="#ba571c" stroke-width="2" stroke-linejoin="round"/>
      <path class="thermo-other"/><path class="thermo-guides"/><circle class="thermo-cursor" r="4"/>
    </svg>`)
  const top=figure.querySelector('[data-center-trace]')
  return v=>{
    const trace=centerTrace(v)
    const k=Math.round(v.time/dt)
    top.querySelector('[data-sample]').setAttribute('d',trace.map((a,j)=>(j?'L':'M')+x(j*dt).toFixed(2)+' '+y(a).toFixed(2)).join(''))
    top.querySelector('.thermo-other').setAttribute('d',`M33 60L256 ${y(v.drift*4)}`)
    top.querySelector('.thermo-guides').setAttribute('d',`M${x(v.time)} 17V105`)
    top.querySelector('circle').setAttribute('cx',x(v.time))
    top.querySelector('circle').setAttribute('cy',y(trace[k]))
    top.setAttribute('aria-label',`时间 ${v.time} 秒，质心样本值 ${signed(trace[k],3)} 微米，理论值 ${signed(v.drift*v.time)} 微米。`)
  }
}
export function tracerState({time,drift,diffusion,size,batch}) {
  const samples=paths(batch),index=Math.round(time/dt), n=Number(size)
  const cloud=samples[index],shift=drift*time, factor=Math.sqrt(diffusion)
  let mean=0,centered=0,raw=0
  for(let i=0;i<n;i++){
    const x=shift+factor*cloud[3*i]
    const d=x-mean
    mean+=d/(i+1)
    centered+=d*(x-mean)
    raw+=x*x
  }
  const spread=2*diffusion*time,variance=centered/(n-1)
  return {n,shift,factor,mean,variance,raw:raw/n,estimate:variance/(2*time),spread,second:spread+shift**2,
    sem:Math.sqrt(spread/n),cloud,path:samples.slice(0,index+1).map((a,j)=>[a[0]*factor+j*dt*drift,a[1]*factor,a[2]*factor])}
}
const baseline={time:2,drift:0,diffusion:1,size:'1024'}
const reverse=v=>({drift:v.drift?-v.drift:2})
const experiment=setup({
  id:'td-tracer',title:'漂移与扩散示踪池',camera:frontCamera,
  task:'用同一批示踪粒子，在第 2 秒分别关闭和开启水流。比较质心、原点均方位移与中心方差。再到第 4 秒，估算扩散系数。',
  model:'无界液体中的三维独立高斯增量，沿 x 匀速漂移。蓝点为所选时刻的快照，黄点回放其中一条轨迹，红框标记样本质心。观察窗只显示视野内粒子，统计使用全样本。中心方差用 N−1 作分母。上图比较样本质心和理论漂移，下图给出两个理论二阶矩。换组可复现四批独立样本。',
  legend:[{color:'#58dafa',label:'示踪粒子'},{color:'#ffcf5b',label:'单粒子轨迹'},{color:'#ff8775',label:'样本质心'}],
  controls:[range('time','观测时刻 t',.1,4,.05,2,'s',2),range('drift','水流速度 u',-2,2,.1,0,'μm/s',1),
    range('diffusion','扩散系数 D',.25,2,.05,1,'μm²/s',2),
    mode('size','粒子数 N',[['1024','1024 颗'],['256','256 颗'],['64','64 颗']]),mode('batch','轨迹组',batches)],
  calculate:tracerState,
  read:(v,s)=>[row('扩散系数估计',s.estimate.toFixed(3)+' μm²/s',true),
    row('质心 · 样本',signed(s.mean,3)+' μm'),row('质心 · 理论',signed(s.shift,2)+' μm'),
    row('质心标准误',s.sem.toFixed(4)+' μm'),row('原点均方位移 · 样本',s.raw.toFixed(2)+' μm²'),
    row('原点均方位移 · 理论',s.second.toFixed(2)+' μm²'),row('中心方差 · 样本',s.variance.toFixed(2)+' μm²'),
    row('中心方差 · 理论',s.spread.toFixed(2)+' μm²'),row('统计量','x 坐标 · '+s.n+' 颗')],
  chart:{title:'漂移与展宽',companion:centerPanel,xTicks:[0,1,2,3,4],yTicks:[0,4,8,12,16],xLabel:'时间 t / s',yLabel:'⟨X²⟩ 与方差 / μm²',
    legend:['相对原点 ⟨X²⟩','绕中心的方差'],note:'两图共用时间轴。下图两线之差为 (ut)²。水流反向时，理论质心变号，两个二阶矩不变。中心方差的斜率为 2D。'},
  equation:'⟨X²⟩ = (ut)² + 2Dt',hint:'拖动调速轮改变水流，点击黄点换一组',
  labels:['质心 / μm','中心方差 / μm²','估计 D / (μm²/s)'],
  presets:[['静水 2 s',baseline],['漂移 2 s',{...baseline,drift:2}],['漂移 4 s',{...baseline,drift:2,time:4}],['64 颗',{...baseline,size:'64'}]],
  slider:{max:3.9,step:.05,title:'观测时刻',move:t=>({time:roundOff(t+.1)})},action:['下一组',newBatch],
  dial:(v,s)=>({indicators:[signed(s.mean),s.variance.toFixed(2),s.estimate.toFixed(3)],offset:roundOff(v.time-.1),
    detail:`${s.n} 颗 · u = ${v.drift.toFixed(1)} μm/s`,position:'t = '+v.time.toFixed(2)+' s',x:v.time,
    cursor:`${s.second.toFixed(2)} / ${s.spread.toFixed(2)}`,curves:[t=>(v.drift*t)**2+2*v.diffusion*t,t=>2*v.diffusion*t],
    ceiling:Math.max(8,Math.ceil((16*v.drift**2+8*v.diffusion)/8)*8)}),
  create(b){
    const {T,box,cylinder,group,glass,steel,chrome,brass,dark,enamel,bolt,support}=b
    const cell=group('示踪池 · x 轴向右'),cx=-.49
    cell.position.set(cx,.004,0)
    const m=meter(b,1.717,'u  /  μm·s⁻¹')
    for(const i of [-1,1]){
      support(cx+i*1.16,-1.05,0,.116)
      box(3.176,.123,1.73,0,1.09*i,0,enamel,cell)
      box(.097,2.124,1.73,i*1.53,0,0,steel,cell)
      box(.023,2.038,1.595,i*1.47,0,0,brass,cell)
      box(3.04,2.04,.025,0,0,.814*i,glass,cell)
      for(const j of [-1,1])bolt(i*1.53,j*1.09,.879,cell)
      cylinder(.15,.101,i*1.17,1.2,.16,chrome,'y',cell)
      cylinder(.112,.114,i*1.17,1.29,.16,brass,'y',cell)
    }
    box(3,2.05,.041,0,0,-.884,dark,cell)
    const grid=lit(b,0x325b6b)
    for(let i=-4;i<=4;i++)box(2.93,.006,.008,0,.204*i,-.856,grid,cell)
    const dx=.092
    for(let i=-7;i<=7;i++)box(i?.006:.013,2.03,.008,dx*2*i,0,-.855,i?grid:brass,cell)
    b.scale(0,-1.122,.927,3.094,.212,['−15','−10','−5','0','5','10','15'],5,cell)
    const ref=group('质心取样面',cell)
    box(.014,1.99,1.54,0,0,0,glow(b,0xff7655,.082),ref)
    const edge=lit(b,0xff775b)
    for(const side of [-1,1]){
      box(.015,2,.018,0,0,side*.77,edge,ref)
      box(.017,.016,1.55,0,side,0,edge,ref)
    }
    const cloud=particles(T,cell,population,.021,0x47dcfe)
    const replay=bead(b,.052,0xffd35c,cell)
    const path=trace(b,cell,0xffdc67,steps+1)
    marks(b,'x  /  μm',0,-1.366,.46,.776,.167,cell)
    marks(b,'X   ·   Y   ·   Z',0,1.21,.49,1.06,.17,cell)
    let route=[],t=0
    const visible=([x,y,z])=>Math.abs(x)<1.46&&Math.abs(y)<1&&Math.abs(z)<.79
    return {
      connect(api){
        api.instrument({name:'水流调速轮',key:'drift',object:m.wheel,hint:'拖动调节漂移速度',pixels:()=>api.canvas.clientWidth*.36})
        api.instrument({name:'示踪粒子',object:replay,hint:'换一组轨迹',onClick:()=>api.applyValues(newBatch(api.getValues()))})
        api.instrument({name:'质心标记',object:ref,hint:'反转水流',onClick:()=>api.applyValues(reverse(api.getValues()))})
      },
      set(v,s){
        const scale=s.factor*dx
        let j=0
        for(let i=0;i<3*s.n;i+=3){
          const p=[s.cloud[i]*scale+dx*s.shift,s.cloud[i+1]*scale,s.cloud[i+2]*scale]
          if(visible(p))cloud.put(j++,...p)
        }
        cloud.finish(j)
        ref.position.x=dx*s.mean
        m.high('质心 / μm',signed(s.mean))
        m.low('D  /  μm²·s⁻¹',s.estimate.toFixed(2))
        m.wheel.rotation.z=-v.drift*1.62
        route=s.path.map(p=>p.map(u=>u*dx))
        const last=route.findIndex(p=>!visible(p))
        if(last>=0)route=route.slice(0,last)
        path(route)
        replay.position.set(...route.at(-1))
        t=0
      },
      frame(dt){
        t=(t+dt)%(route.length*.069+1.27)
        const f=Math.min(route.length-1,Math.max(0,t-.18)/.069), i=Math.floor(f), next=route[Math.min(i+1,route.length-1)]
        replay.position.set(...route[i].map((v,k)=>v+(next[k]-v)*(f-i)))
      },
      reset(){t=0},
    }
  },
})
export default experiment
export const showFallback=element=>fallback(element,experiment)

