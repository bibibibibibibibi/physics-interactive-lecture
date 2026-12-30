import {setup,fallback,range,row,mode,signed} from './td-instruments.js'
import {particles,randomSequence} from './td-gas-bench.js'

// Unit diffusivity trajectories, observed at 4 frames per second. Every slider
// revisits the same random increments so paired comparisons are meaningful.
const step=.25
const N=256, frames=65
export function samplePaths(seed){
  const rng=randomSequence(seed)
  const gaussian=()=>Math.sqrt(-2*Math.log(1-rng()))*Math.cos(2*Math.PI*rng())
  return Array.from({length:N},()=>{
    let x=0,y=0,z=0
    return Array.from({length:frames},(_,j)=>{
      if(j){x+=gaussian();y+=gaussian();z+=gaussian()}
      return [x,y,z]
    })
  })
}
const sets=[samplePaths(632),samplePaths(294)]
export function statistics({sample,amount,time,diffusion,drift}) {
  const paths=sets[Number(sample)],factor=Math.sqrt(2*diffusion*step)
  const count=Number(amount)
  const read=t=>{
    const j=Math.round(t/step),at=j*step
    let sum=0,sq=0
    for(let i=0;i<count;i++){
      const x=factor*paths[i][j][0]+drift*at
      sum+=x
      sq+=x*x
    }
    const mean=sum/count,rms=Math.sqrt(sq/count)
    return {mean,rms,variance:Math.max(0,sq/count-mean*mean),first:factor*paths[0][j][0]+drift*at}
  }
  const theory=t=>Math.sqrt(2*diffusion*t+(drift*t)**2)
  return {...read(time),paths,factor,read,theory,count,frame:Math.round(time/step)}
}
const experiment=setup({
  id:'td-brownian',title:'扩散池 · 轨迹显微观察',
  numericTask: '用同一批微粒比较 4 s 和 16 s 的位移，区分单粒子与方均根位移。换一组样本，再比较两次结果。',
  task:'以同一批微粒为样本，比较 4 s 和 16 s 的横向位移。先看金色单粒子，再看所有微粒的方均根位移。切换样本，估计抽样误差。',
  model:'自由扩散的独立示踪粒子。每 0.25 s 取一帧，三个坐标的独立高斯增量方差均为 2DΔt。为便于比较，把每个粒子的起点重合，粒径放大，折线只连采样点。视窗外粒子仍参与统计。漂移速度沿 x 方向。曲线为横向二阶矩的平方根，含共同漂移。',
  legend:[{label:'第 1 粒与轨迹',color:'#ffb14a'},{label:'其余示踪粒子',color:'#4eddf4'},{label:'共同起点',color:'#e7ecf5'}],
  controls:[range('time','采样时刻',0,16,step,4,'s',2),range('diffusion','扩散系数 D',.5,4,.5,2,'μm²/s',1),
    mode('amount','观察粒子数',[['256','256 粒'],['64','64 粒'],['16','16 粒']]),range('drift','水平漂移速度',-.5,.5,.1,0,'μm/s',1),
    mode('view','观察方式',[['cloud','粒子群'],['single','仅看第 1 粒']]),
    mode('sample','独立样本',[['0','样本 A'],['1','样本 B']])],
  calculate:statistics,
  read:(v,s)=>[row('横向方均根位移',s.rms.toFixed(2)+' μm',true),row('第 1 粒 Δx',signed(s.first)+' μm'),row('样本平均位移',signed(s.mean)+' μm'),
    row('理论方均根位移',s.theory(v.time).toFixed(2)+' μm'),row('扣漂移后均方偏差',s.variance.toFixed(2)+' μm²'),
    row('由样本方差估计 D',v.time?(s.variance*s.count/(s.count-1)/(2*v.time)).toFixed(2)+' μm²/s':'需经过一段时间')],
  chart:{title:'横向方均根位移',xLabel:'时间 / s',yLabel:'位移 / μm',xTicks:[0,4,8,12,16],yTicks:[0,4,8,12,16,20],
    legend:['样本','理论'],note:'理论值为 √(2Dt + u²t²)。去除整体漂移后，用样本方差除以 2t 估计 D，采用 N−1 修正。'},
  labels:['第 1 粒 / μm','样本均值 / μm','方均根 / μm'],equation:'⟨Δx²⟩ = 2Dt + u²t²',hint:'拖动旋钮逐帧观察',
  presets:[['起点',{time:0}],['4 秒',{time:4}],['16 秒',{time:16}],['有漂移',{time:16,drift:.5}]],
  slider:{max:64,step:1,title:'采样帧',move:v=>({time:v*step})},action:['换样本',v=>({sample:v.sample==='0'?'1':'0'})],
  dial:(v,s)=>({indicators:[signed(s.first),signed(s.mean),s.rms.toFixed(2)],detail:s.count+' 粒 · '+(v.sample==='0'?'A':'B'),x:v.time,
    offset:s.frame,position:v.time.toFixed(2)+' s',cursor:s.rms.toFixed(2)+' μm',curves:[t=>s.read(t).rms,s.theory]}),
  create(b){
    const {T,group,box,cylinder,mesh,chrome,brass,enamel,steel,glass,support,knob,display,bolt,label}=b
    const x=-.68,y=.13
    const cell=group('轨迹视场')
    cell.position.set(x,y,0)
    box(2.83,2.56,.13,0,0,-.978,enamel,cell)
    label(2.6,2.36,0,0,-.903,cell).draw((c,w,h)=>{
      c.fillStyle='#0b2536';c.fillRect(0,0,w,h)
      c.translate(w/2,h/2);c.strokeStyle='#32516a';c.lineWidth=2
      for(let i=-4;i<=4;i++){c.strokeRect(-.5*w,i*w*.1,w,.1);c.strokeRect(i*w*.1,-.5*h,.1,h)}
      c.fillStyle='#c0dce8';c.fillRect(-w*.435,h*.39,.2*w,5)
      c.font='500 34px system-ui';c.textAlign='left';c.fillText('10 μm',-w*.424,h*.34)
    })
    for(const d of [-1,1]){
      support(x+d*1.12,-1.08,.02)
      box(.155,2.63,2.014,d*1.368,0,-.04,enamel,cell)
      box(2.83,.153,2.04,0,d*1.27,-.04,steel,cell)
      for(const sign of [-1,1])bolt(d*1.357,sign*1.27,.986,cell)
      box(.022,2.4,1.8,d*1.281,0,0,glass,cell)
    }
    box(2.654,2.43,.024,0,0,.936,glass,cell)
    const dots=particles(T,cell,N,.023,0x40d5ef)
    mesh(new T.SphereGeometry(.042,20,16),new T.MeshBasicMaterial({color:0xffffff}),0,0,0,cell)
    const tracer=mesh(new T.SphereGeometry(.076,24,16),new T.MeshBasicMaterial({color:0xff9400,depthTest:false}),0,0,0,cell)
    const line=new T.Line(new T.BufferGeometry().setFromPoints(Array.from({length:frames},()=>new T.Vector3())),
      new T.LineBasicMaterial({color:0xffbc53,transparent:true,opacity:.95}))
    line.frustumCulled=false;line.renderOrder=2;line.material.depthTest=false
    cell.add(line)
    support(1.453,-1.10,.04,.165)
    box(1.27,2.39,1.24,1.442,.02,0,enamel)
    for(const d of [-1,1])cylinder(.057,2.31,1.44+d*.56,.033,.612,chrome)
    const time=display(1.446,.782,.78,.862,.424)
    const rms=display(1.446,.105,.78,.862,.424)
    const dial=group('显微取样旋钮')
    dial.position.set(1.452,-.612,.685)
    cylinder(.289,.063,0,0,0,brass,'z',dial);knob(0,0,0,dial)
    let control,counter=0
    return {
      connect(api){
        control=api
        api.instrument({name:'采样时刻',object:dial,key:'time',hint:'拖动回放，比较两帧'})
        api.setPlaying(false)
      },
      set(v,s,api){
        const point=(path,j)=>path[j].map((r,k)=>.052*(s.factor*r+(k?0:v.drift*j*step)))
        let shown=0
        for(let i=1;i<s.count;i++){
          const [x,y,z]=point(s.paths[i],s.frame)
          if(Math.abs(x)<1.26&&Math.abs(y)<1.16&&Math.abs(z)<.87)dots.put(shown++,x,y,z)
        }
        dots.finish(v.view==='cloud'?shown:0)
        const positions=line.geometry.getAttribute('position')
        for(let j=0;j<=s.frame;j++)positions.setXYZ(j,...point(s.paths[0],j))
        positions.needsUpdate=true
        line.geometry.setDrawRange(0,s.frame+1)
        tracer.position.set(...point(s.paths[0],s.frame))
        dial.rotation.z=2.4-.3*v.time
        time('采样 / s',v.time.toFixed(2));rms('方均根 / μm',s.rms.toFixed(2))
        if(v.time>=16)api.setPlaying(false)
      },
      frame(dt,t,v){
        if(!dt)return false
        counter+=dt
        if(counter<step)return false
        counter-=step
        control.applyValues({time:v.time===16?0:v.time+step})
      },
      reset(){counter=0;control.setPlaying(false)},
    }
  },
})
export default experiment
export const showFallback=element=>fallback(element,experiment)
