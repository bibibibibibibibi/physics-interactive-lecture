import { setup, fallback, range, row, mode } from './td-instruments.js'
import { particles } from './td-gas-bench.js'
import { R, speedBand, speedDensities } from './td-speed-distribution.js'
import { velocitySample, sampleSize, glow, pct, marks } from './td-kinetics.js'

const peak=Math.sqrt(2*R*300/.028)
const component=x=>Math.exp(-((x/peak)**2))/(Math.sqrt(Math.PI)*peak)
function slabProbability(a,b) {
  const h=(b-a)/64
  let sum=component(a)+component(b)
  for(let i=1;i<64;i++)sum+=(i%2?4:2)*component(a+i*h)
  return h*sum/3
}
const value=(v,dot)=>v.kind==='slab'?dot.x*peak:dot.u*peak
export function selectVelocities(v) {
  const {low,width,kind}=v,high=low+width
  const probability=(a,b)=>kind==='slab'?slabProbability(a,b):speedBand(peak,a,b).gasBand
  const slab=slabProbability(low,high),shell=speedBand(peak,low,high).gasBand
  const q=kind==='slab'?slab:shell
  const inside=velocitySample.map(dot=>value(v,dot)>=low&&value(v,dot)<high)
  const count=inside.filter(Boolean).length
  return {q,peak,low,high,slab,shell,inside,count,halfRatio:probability(low,low+width/2)/q,
    volume:4*Math.PI/3*((high/peak)**3-(low/peak)**3),error:Math.sqrt(q*(1-q)/sampleSize)}
}
const swap=v=>({kind:v.kind==='slab'?'shell':'slab'})
const experiment=setup({
  id:'td-velocity-space',title:'速度空间中的薄片与球壳',
  camera:{position:[3.92,2.62,8.88],target:[0,-.15,0],zoom:1.34,framingAspect:1.08},
  task:'保持 1200 个速度点不动，在同一区间切换薄片和球壳。从零开始把宽度减半，再比较两层等厚但半径不同的球壳。',
  model:'300 K 氮气，摩尔质量为 28 g/mol。每个点的三个分量独立，均值为零，方差为 RT/M。薄片限制正向分量 vₓ，球壳限制速率 v。图中薄片只画有限边框，统计时保留所有横向分量。曲线只画非负半轴，分量密度右半边的面积为 1/2。样本与下一讲小孔实验的气室相同。',
  legend:[{label:'区间内',color:'#ffb732'},{label:'区间外',color:'#51cde2'},{label:'边界',color:'#d79662'}],
  controls:[range('low','区间下限',0,800,10,0,'m/s'),range('width','区间宽度',20,240,2,84,'m/s'),
    mode('kind','取样几何',[['slab','薄片 · 限制 vₓ'],['shell','球壳 · 限制 v']])],
  calculate:selectVelocities,
  read:(v,s)=>[row(v.kind==='slab'?'薄片理论占比':'球壳理论占比',pct(s.q,3),true),row('样本计数',s.count+' / '+sampleSize),
    row('样本占比',pct(s.count/sampleSize,3)),row('抽样标准误',(s.error*100).toFixed(3)+' 个百分点'),
    row('另一种取样占比',pct(v.kind==='slab'?s.shell:s.slab,3)),row('宽度减半后 / 原概率',s.halfRatio.toFixed(4)),
    row('最概然速率',s.peak.toFixed(1)+' m/s'),row('约化宽度',(v.width/peak).toFixed(3)),
    row('壳体积 / vₚ³',s.volume.toFixed(4))],
  chart:{title:'分量密度与速率密度',xTicks:[0,300,600,900,1200],yTicks:[0,.5,1,1.5,2,2.5],
    xLabel:'vₓ 或 v / (m/s)',yLabel:'概率密度 / (10⁻³ s/m)',legend:['正半轴上的分量','速率'],note:'金色区间给出两个积分的上下限。原点处速率密度为零，分量密度取最大值。'},
  presets:[['宽 84',{low:0,width:84}],['宽 42',{low:0,width:42}],['低速壳',{kind:'shell',low:300,width:200}],['高速壳',{kind:'shell',low:600,width:200}]],
  labels:['理论占比','样本 / 颗','样本占比'],equation:'v² = vₓ² + vᵧ² + v𝓏²',hint:'拖动横尺上的金色滑块',
  slider:{max:800,step:10,title:'区间下限',move:x=>({low:x})},action:['片 / 壳',swap],
  dial:(v,s)=>({indicators:[pct(s.q,2),s.count,pct(s.count/sampleSize,2)],detail:(v.kind==='slab'?'分量薄片':'速率球壳')+' · '+sampleSize+' 点',
    offset:v.low,position:v.low+'–'+s.high+' m/s',x:v.low+v.width/2,cursor:pct(s.q,3),band:[v.low,s.high],
    curves:[x=>component(x)*1000,x=>speedDensities(x,peak).gas*1000]}),
  create(b) {
    const {T,box,group,mesh,cylinder,ring,display,support,brass,chrome,enamel,dark,bolt,scale}=b
    const base=-.475, unit=1.217/1000
    const cloud=group('气体分子速度点云')
    cloud.position.set(base,.161,0)
    const outside=particles(T,cloud,sampleSize,.0175,0x228eab)
    const selected=particles(T,cloud,sampleSize,.0295,0xff971e)
    for(const [dir,letter] of [[[1,0,0],'vₓ'],[[0,1,0],'vᵧ'],[[0,0,1],'v𝓏']]){
      const d=new T.Vector3(...dir)
      cloud.add(new T.ArrowHelper(d,d.clone().multiplyScalar(-1.359),2.75,0x163746,.102,.052))
      const pos=d.clone().multiplyScalar(1.493)
      marks(b,letter,pos.x,pos.y,pos.z,.23,.153,cloud)
      for(const sign of [-1,1]){
        const mid=d.clone().multiplyScalar(sign*unit*500)
        const tick=cylinder(.021,.027,mid.x,mid.y,mid.z,brass,'y',cloud)
        tick.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d)
      }
    }
    const boundary=[0,1].map(i=>{
      const plane=group('薄片边界',cloud), shell=group('球壳边界',cloud)
      const edge=glow(b,i?0xe5862b:0xd5561a,.88)
      const face=glow(b,i?0xffbb36:0xff8e24,.116)
      const h=1.268
      box(.002,2*h,2*h,0,0,0,face,plane)
      for(const side of [-1,1]){
        box(.014,2*h,.014,0,0,side*h,edge,plane)
        box(.014,.014,2*h,0,side*h,0,edge,plane)
      }
      mesh(new T.SphereGeometry(1,64,32),face,0,0,0,shell)
      for(const axis of ['x','y','z'])ring(1,.0068,0,0,0,edge,axis,shell)
      return (slab,v)=>{
        plane.visible=slab
        shell.visible=!slab&&v>0
        plane.position.x=unit*v
        shell.scale.setScalar(unit*v)
      }
    })
    cylinder(1.353,.132,base,-1.295,0,enamel)
    cylinder(1.22,.035,base,-1.21,0,dark)
    for(const a of [-1,1])for(const z of [-.51,.51])support(base+.973*a,-1.336,z)
    for(const r of [.5,.783,1.151])ring(r,.012,base,-1.18,0,r===1.151?brass:chrome,'y')
    const cx=1.794
    support(cx,-1.177,0,.154)
    box(1.007,2.45,1.03,cx,-.016,-.02,enamel)
    const read=display(cx,.738,.679,.747,.417)
    const ratio=display(cx,.042,.679,.747,.417)
    const toggle=group('片壳选择开关')
    toggle.position.set(cx,-.647,.573)
    cylinder(.194,.127,0,0,0,dark,'z',toggle)
    cylinder(.148,.095,0,0,.089,brass,'z',toggle)
    box(.076,.306,.062,0,0,.165,b.rubber,toggle)
    marks(b,'vₓ    /    v',cx,-.985,.524,.686,.16)
    for(const d of [-1,1])for(const e of [-1,1])bolt(cx+.427*d,-.016+e*1.16,.505)
    box(2.997,.328,.316,base,-1.231,1.14,enamel)
    cylinder(.026,2.83,base,-1.037,1.147,chrome,'x')
    scale(base,-1.224,1.318,2.921,.201,['0','200','400','600','800'],4)
    const slider=group('速率下限游标')
    box(.122,.136,.325,0,0,0,brass,slider)
    cylinder(.087,.1,0,.089,0,brass,'y',slider)
    box(.02,.126,.023,0,-.087,.181,b.paint(0xe35428),slider)
    return {
      connect(api){
        api.instrument({name:'下限游标',object:slider,key:'low',axis:[1,0,0],pixels:()=>api.canvas.clientWidth*.42,hint:'左右拖动选择速度区间'})
        api.instrument({name:'选择开关',object:toggle,onClick:()=>api.applyValues(swap(api.getValues())),hint:'薄片或球壳'})
      },
      set(v,s){
        const slab=v.kind==='slab'
        let n=0,m=0
        velocitySample.forEach(({x,y,z},i)=>{
          const on=s.inside[i]
          const batch=on?selected:outside
          batch.put(on?n++:m++,unit*peak*x,unit*peak*y,unit*peak*z)
        })
        selected.finish(n);outside.finish(m)
        boundary[0](slab,s.low);boundary[1](slab,s.high)
        slider.position.set(base+2.921*.892*(v.low/800-.5),-1.037,1.147)
        toggle.rotation.z=slab?.752:-.752
        read(slab?'薄片 / 颗':'球壳 / 颗',String(n))
        ratio('理论占比',pct(s.q,2))
      },
    }
  },
})
export default experiment
export function arrange(preset) {
  if(preset!=='shell')return experiment
  const start={low:300,width:200,kind:'shell'}
  return {...experiment,controls:experiment.controls.map(c=>({...c,value:start[c.key]??c.value}))}
}
export const showFallback=(element,preset)=>fallback(element,arrange(preset))
