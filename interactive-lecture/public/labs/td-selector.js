import { setup, fallback, range, row, signed } from './td-instruments.js'
import { R, speedBand, speedDensities } from './td-speed-distribution.js'
import { gauge, dialKnob, marks, glow, pct } from './td-kinetics.js'

const separation=.4, angle=18, peak=Math.sqrt(2*R*300/.028)
const center=f=>360*f*separation/angle
const align=v=>({probe:center(v.frequency)})
export function selectorWindow({frequency,half,probe}) {
  const c=360*frequency*separation
  const low=c/(angle+half),high=c/(angle-half),phase=c/probe
  const passed=Math.abs(phase-angle)<=half+1e-10
  return {peak,low,high,phase,passed,error:phase-angle,central:center(frequency),ms:1000*separation/probe,
    ...speedBand(peak,low,high)}
}
const experiment=setup({
  id:'td-selector',title:'双盘分子速率选择器',
  camera:{position:[4.89,2.34,8.15],target:[-.04,-.16,0],zoom:1.36,framingAspect:1.12},
  task:'盘距固定为 40 cm。先算分子到达出口时双盘转过的角度。试射 350、400、460 m/s 的分子，缩小缝宽后再找出两个临界速率。',
  model:'同轴圆盘等速转动，出口缝落后 18°。入射为沿轴向准直的短脉冲，首盘开缝只作触发。动画逐次慢放单个分子，冻结在判别时刻或接收时刻，再复位重放。只看转过不足一周的一级窗口，忽略多转、重力和碰撞。曲线按 300 K 氮气的小孔射束归一，透射比例是选中窗口占全部入射分子的份额。',
  legend:[{label:'入射方向',color:'#55ddec'},{label:'缝口与分子',color:'#ffc247'},{label:'到达接收器',color:'#65e4ad'}],
  controls:[range('probe','测试分子速率',200,900,2,400,'m/s'),
    range('frequency','双盘转频',25,90,1,50,'Hz'),range('half','出口缝半角宽',1,4,.5,2,'°',1)],
  calculate:selectorWindow,
  read:(v,s)=>[row('出口判定',s.passed?'通过':s.error>0?'偏慢 · 截住':'偏快 · 截住',true),
    row('中心速率',s.central+' m/s'),row('透射下限',s.low.toFixed(1)+' m/s'),row('透射上限',s.high.toFixed(1)+' m/s'),
    row('首盘到末盘',s.ms.toFixed(3)+' ms'),row('转过角度',s.phase.toFixed(2)+'°'),row('出口相位差',signed(s.error)+'°'),
    row('射束透射比例',pct(s.beamBand,2)),row('体内同窗占比',pct(s.gasBand,2))],
  chart:{title:'射束中哪些分子通过',xTicks:[0,250,500,750,1000],yTicks:[0,.5,1,1.5,2,2.5],
    xLabel:'速率 / (m/s)',yLabel:'概率密度 / (10⁻³ s/m)',legend:['小孔射束','体内气体'],note:'金色区间内射束曲线下的面积是透射比例。缩小缝宽可提高速率分辨率，同时减少信号。'},
  presets:[['偏慢',{probe:350,frequency:50,half:2}],['正中',{probe:400,frequency:50,half:2}],
    ['偏快',{probe:460,frequency:50,half:2}],['窄缝',{probe:440,frequency:50,half:1}]],
  labels:['中心 m/s','飞行 ms','相位差'],equation:'|ωL/v − α| ≤ δ',hint:'拖动铜轮调节双盘转频',
  slider:{max:700,step:2,title:'测试分子的速率',move:x=>({probe:200+x})},action:['对准中心',align],
  dial:(v,s)=>({indicators:[s.central,s.ms.toFixed(3),signed(s.error,1)+'°'],
    detail:s.passed?'通过 · 接收器亮起':s.error>0?'偏慢 · 转角过大':'偏快 · 转角不足',
    offset:v.probe-200,position:v.probe+' m/s',x:v.probe,band:[s.low,s.high],cursor:pct(s.beamBand,2)+' 透射',
    curves:[x=>speedDensities(x,peak).beam*1000,x=>speedDensities(x,peak).gas*1000]}),
  create(b) {
    const {T,group,box,cylinder,mesh,ring,enamel,brass,steel,dark,chrome,rubber,support,bolt,display}=b
    const deg=Math.PI/180, beta=28*deg, y=.018, r=.833, yy=y+r*Math.cos(beta), z=r*Math.sin(beta)
    const left=-1.14,right=1.07,distance=right-left, receiver=1.878
    const yellow=new T.MeshBasicMaterial({color:0xffca55})
    const cyan=glow(b,0x36e6ff,.82),green=glow(b,0x5ef39d,.87)
    const red=new T.MeshBasicMaterial({color:0xff523a})
    const plate=b.paint(0x346a82)
    for(const x of [-1.52,1.52]){
      for(const side of [-1,1])support(x,-1.237,.56*side,.115)
      box(.137,1.25,.405,x,-.604,0,steel)
      cylinder(.243,.36,x,y,0,enamel,'x')
      cylinder(.168,.408,x,y,0,brass,'x')
      cylinder(.098,.438,x,y,0,rubber,'x')
      box(.482,.125,.679,x,-1.143,0,steel)
      cylinder(.044,yy+1.19,x+.49*Math.sign(x),(yy-1.19)/2,-.075,chrome)
      box(.104,.098,.58,x+.49*Math.sign(x),yy,-.05+z*.5,steel)
    }
    box(4.535,.174,1.609,0,-1.286,0,enamel)
    for(const side of [-1,1]){
      cylinder(.042,4.36,0,-1.175,side*.682,chrome,'x')
      for(const x of [-2.12,2.12])bolt(x,-1.29,.814)
    }
    cylinder(.069,4.12,0,y,0,chrome,'x')
    cylinder(.183,.382,-1.947,y,0,steel,'x')
    cylinder(.126,.386,-2.012,yy,z,dark,'x')
    cylinder(.094,.108,-1.776,yy,z,brass,'x')
    cylinder(.046,.098,-1.697,yy,z,cyan,'x')
    cylinder(.18,.342,receiver+.195,yy,z,enamel,'x')
    cylinder(.146,.061,receiver+.024,yy,z,brass,'x')
    const lamp=cylinder(.117,.029,receiver-.016,yy,z,dark,'x')
    cylinder(.009,right+1.668,(right-1.668)/2,yy,z,cyan,'x')
    const exit=cylinder(.012,receiver-right,(receiver+right)/2,yy,z,green,'x')
    const probe=mesh(new T.SphereGeometry(.047,22,16),yellow,0,yy,z)

    function rotor(x,title) {
      const g=group(title)
      g.position.set(x,y,0)
      // Extrude a disk with a genuine open radial slot through its rim.
      const disk=mesh(new T.BufferGeometry(),plate,0,0,0,g)
      disk.rotation.y=Math.PI/2
      for(const side of [-1,1]){
        cylinder(.221,.129,side*.063,0,0,brass,'x',g)
        cylinder(.147,.176,side*.087,0,0,steel,'x',g)
        ring(.286,.013,side*.041,0,0,chrome,'x',g)
        for(let k=1;k<=6;k++)cylinder(.027,.085,side*.081,.182*Math.cos(k*Math.PI/3),.182*Math.sin(k*Math.PI/3),chrome,'x',g,6)
      }
      const rims=[-1,1].map(()=>box(.093,.661,.012,0,0,0,yellow,g))
      for(let i=1;i<24;i++){
        const a=i*15*deg
        const mark=box(.091,i%3?.048:.097,.013,0,.919*Math.cos(a),.919*Math.sin(a),i%3?steel:brass,g)
        mark.rotation.x=a
      }
      let old=-1
      return {g,cut(delta){
        if(old===delta)return
        old=delta
        const a=delta*deg,start=Math.PI/2+a,end=Math.PI*5/2-a
        const shape=new T.Shape()
        shape.absarc(0,0,.98,start,end,false)
        shape.absarc(0,0,.332,end,start,true)
        shape.closePath()
        disk.geometry.dispose()
        disk.geometry=new T.ExtrudeGeometry(shape,{depth:.068,steps:1,bevelEnabled:false,curveSegments:64})
        disk.geometry.translate(0,0,-.034)
        rims.forEach((rim,i)=>{
          const t=(i?1:-1)*(a+.009)
          rim.position.set(0,.655*Math.cos(t),.655*Math.sin(t))
          rim.rotation.x=t
        })
      }}
    }
    const start=rotor(left,'触发盘'),stop=rotor(right,'选择盘')
    start.cut(.92)
    cylinder(.023,distance,-.035,-1.055,.778,brass,'x')
    for(const x of [left,right])box(.022,.135,.04,x,-1.046,.774,brass)
    marks(b,'L = 40 cm',-.187,-1.076,.854,.963,.164)
    box(1.772,.821,.665,-.06,-.572,.146,enamel)
    const read=display(-.392,-.572,.675,.901,.489)
    const dial=dialKnob(b,.532,-.538,.505)
    for(const x of [-.525,.457])cylinder(.024,.692,x,.192,-.31,chrome)
    const scope=gauge(b,-.034,.758,-.215,1.27,.526)
    let elapsed=0,s
    return {
      connect(api){
        api.instrument({name:'转频旋钮',hint:'左右拖动改变转频',object:dial,key:'frequency',pixels:()=>api.canvas.clientWidth*.38})
        api.instrument({name:'出口盘',hint:'拖动改变缝宽',object:stop.g,key:'half',pixels:()=>api.canvas.clientWidth*.31})
      },
      set(v,state){
        s=state;elapsed=0
        stop.cut(v.half)
        read('转频 / Hz',String(v.frequency))
        dial.rotation.z=(50-v.frequency)*.056
        scope('到达时的出口相位',(c,w,h)=>{
          const a=Math.max(v.half*2.5,Math.abs(s.error)*1.2)
          c.fillStyle='#367e68'
          c.fillRect(.5*w*(1-v.half/a),0,w*v.half/a,h)
          c.fillStyle='#abc4bf';c.fillRect(0,.5*h,w,2)
          c.fillStyle=s.passed?'#8ffcca':'#ff8467'
          c.fillRect(.5*w*(1+s.error/a)-4,0,8,h)
        },signed(s.error,1)+'°   '+(s.passed?'通过':'截住'))
      },
      frame(dt,t,v){
        const arrival=s.ms*(s.passed?(receiver-left)/distance:1)
        elapsed=(elapsed+dt*.548)%(arrival+.566)
        const time=Math.min(elapsed,arrival)
        const turn=2*Math.PI*v.frequency*time*.001
        start.g.rotation.x=beta+turn
        stop.g.rotation.x=beta-angle*deg+turn
        probe.position.x=left+distance*time/s.ms
        probe.material=time>=s.ms&&!s.passed?red:yellow
        exit.visible=s.passed&&time>=s.ms
        lamp.material=elapsed>=arrival&&s.passed?green:dark
      },
      reset(){elapsed=0},
    }
  },
})
export default experiment
export const showFallback=element=>fallback(element,experiment)
