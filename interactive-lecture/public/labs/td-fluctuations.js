import { setup, fallback, range, row, mode } from './td-instruments.js'
import { particles, randomSequence } from './td-gas-bench.js'
import { gauge, glow, pct, meanAndWidth } from './td-kinetics.js'

// The same microstates are re-counted when the observing plane moves.
// Pairs have uniform marginal positions even for the correlated examples.
const trials=64
const maxN=256
function photos(seed) {
  const uniform=randomSequence(seed)
  return Float64Array.from({length:maxN*trials*3},()=>uniform())
}
const batches=[photos(3987019),photos(7632791),photos(886621)]
export function fluctuationWidth(n,q,pair) {
  const variance=q*(1-q)
  const cov=pair==='same'?variance:pair==='mirror'?Math.max(0,2*q-1)-q*q:0
  return Math.sqrt(Math.max(0,n*(variance+cov)))
}
export function gasPhotos({total,percent,pair,frame,batch}) {
  const q=percent/100, a=batches[Number(batch)]
  const points=[]
  const counts=new Uint16Array(trials)
  const sorted=[]
  for(let i=0;i<trials;i++){
    const xs=[]
    for(let j=0;j<total;j++){
      const k=(maxN*i+j)*3
      const x=j%2===0||pair==='none'?a[k]:pair==='same'?a[k-3]:1-a[k-3]
      if(i+1===frame)points.push([x,a[k+1],a[k+2]])
      if(x<q)counts[i]++
      xs.push(x)
    }
    sorted.push(xs.sort((u,v)=>u-v))
  }
  function estimate(p) {
    // Binary search makes it inexpensive to show the empirical curve while dragging.
    return meanAndWidth(sorted.map(xs=>{
      let l=0,r=xs.length
      while(l<r){
        const m=(l+r)>>1
        if(xs[m]<p)l=m+1
        else r=m
      }
      return l
    })).sd
  }
  const {mean,sd}=meanAndWidth(counts)
  const expected=total*q, sigma=fluctuationWidth(total,q,pair)
  return {q,points,counts,count:counts[frame-1],mean,sd,sigma,expected,relative:sigma/expected,estimate}
}

const next=v=>({frame:v.frame%trials+1})
const experiment=setup({
  id:'td-fluctuations',title:'气箱与粒子计数',
  task:'移动金色取样面，数出左侧蓝色粒子。用同一批快照比较半箱和四分之一箱，再把独立位置改成成对同行或镜像排列。',
  model:'每组有 64 幅独立快照。三维点表示无外场理想气体的瞬时位置，平面只作计数。每对粒子的横坐标可独立、相同或关于中面镜像，另两坐标独立。配对只用于说明协方差。样本宽度用这组照片的均方偏差开方，分母为 64。相对涨落为理论标准差除以理论均值。',
  legend:[{label:'取样区内',color:'#41dcff'},{label:'取样区外',color:'#ff9473'},{label:'假想截面',color:'#ffc458'}],
  controls:[range('percent','观察体积占比',10,90,1,50,'%'),range('total','粒子总数',16,maxN,16,64,'颗'),
    mode('pair','粒子位置',[['none','彼此独立'],['same','成对同侧 · 等横坐标'],['mirror','成对镜像']]),
    range('frame','快照序号',1,trials,1,1,''),mode('batch','样本组',[['0','甲'],['1','乙'],['2','丙']])],
  calculate:gasPhotos,
  read:({total},s)=>[row('相对涨落',pct(s.relative,2),true),row('左侧 · 此次',s.count+' 颗'),row('右侧 · 此次',total-s.count+' 颗'),
    row('理论均值',s.expected.toFixed(2)),row('理论标准差',s.sigma.toFixed(2)),
    row('64 幅均值',s.mean.toFixed(2)),row('64 幅标准差',s.sd.toFixed(2))],
  chart:{title:'左侧粒子数的标准差',xTicks:[0,25,50,75,100],yTicks:[0,4,8,12,16],
    xLabel:'取样体积占比 / %',yLabel:'标准差 / 颗',legend:['理论','64 幅快照'],note:'独立取样时标准差在半箱最大，增大取样区仍会使相对涨落下降。'},
  presets:[['半箱',{total:64,percent:50,pair:'none'}],['四分之一',{total:64,percent:25,pair:'none'}],
    ['成对',{total:64,percent:50,pair:'same'}],['镜像',{total:64,percent:50,pair:'mirror'}]],
  labels:['左侧 / 颗','理论均值','相对涨落'],equation:'σ² = Nq(1−q)　独立',hint:'左右拖动金色计数面',
  slider:{max:80,step:1,title:'观察体积占比',move:p=>({percent:p+10})},action:['下一幅',next],
  dial:(v,s)=>({indicators:[s.count,s.expected.toFixed(1),pct(s.relative)],detail:`第 ${v.frame} / 64 幅`,
    offset:v.percent-10,position:`体积 ${v.percent}%`,x:v.percent,cursor:'σ = '+s.sigma.toFixed(2),
    curves:[x=>fluctuationWidth(v.total,x/100,v.pair),x=>s.estimate(x/100)]}),
  create(b) {
    const {T,box,cylinder,enamel,dark,steel,chrome,brass,glass,bolt,group,scale,display,support}=b
    const cell=group('可移动取样截面')
    cell.position.set(-.49,.1,0)
    for(const side of [-1,1]){
      for(const z of [-.66,.66]){
        support(-.49+side*1.45,-.98,z)
        cylinder(.037,2.26,side*1.53,0,z,chrome,'y',cell)
      }
      box(3.28,.135,1.57,0,side*1.12,0,enamel,cell)
      box(3.22,.032,1.58,0,side*1.028,0,chrome,cell)
      box(.033,2.03,1.35,side*1.52,0,0,glass,cell)
      box(3.05,2.03,.022,0,0,side*.69,glass,cell)
      for(const d of [-1,1])bolt(d*1.53,side*1.12,.795,cell)
    }
    box(3,1.99,.023,0,0,-.713,dark,cell)
    const left=particles(T,cell,maxN,.045,0x44dbff)
    const right=particles(T,cell,maxN,.045,0xff9067)
    const gate=group('金色取样面',cell)
    box(.015,2,1.4,0,0,0,glow(b,0xffca38,.24),gate)
    for(const d of [-1,1]){
      cylinder(.027,2.05,0,0,d*.704,brass,'y',gate)
      box(.075,.055,1.44,0,d*1.007,0,brass,gate)
    }
    box(.21,.15,1.63,0,1.213,0,brass,gate)
    cylinder(.089,.18,0,1.353,.05,steel,'y',gate)
    cylinder(.134,.081,0,1.466,.05,brass,'y',gate)
    scale(0,-1.116,.805,3.415,.209,['0','¼','½','¾','1'],4,cell)
    const cx=1.721
    support(cx,-1.04,0,.148)
    box(1.08,2.34,1.21,cx,.064,-.01,enamel)
    for(const x of [cx-.464,cx+.464])for(const y of [-.99,1.127])bolt(x,y,.609)
    const read=display(cx,.783,.793,.792,.406)
    const graph=gauge(b,cx,-.013,.778,.86,.846)
    const trigger=group('采样按钮')
    trigger.position.set(cx,-.803,.63)
    cylinder(.243,.125,0,0,0,dark,'z',trigger)
    cylinder(.189,.158,0,0,.065,brass,'z',trigger)
    cylinder(.147,.063,0,0,.156,b.paint(0xe25523),'z',trigger)
    return {
      connect(api){
        api.instrument({name:'取样面',object:gate,key:'percent',hint:'拖动改变计数体积',pixels:()=>api.canvas.clientWidth*.38})
        api.instrument({name:'快门',object:trigger,onClick:()=>api.applyValues(next(api.getValues())),hint:'观察下一幅快照'})
      },
      set(v,s){
        gate.position.x=3*(s.q-.5)
        let l=0,r=0
        for(const [x,y,z] of s.points){
          const yes=x<s.q
          ;(yes?left:right).put(yes?l++:r++,3*(x-.5),1.9*(y-.5),1.23*(z-.5))
        }
        left.finish(l);right.finish(r)
        read('N 左 / N',s.count+' / '+v.total)
        graph('64 幅快照',(c,w,h)=>{
          const max=Math.max(2,3.2*s.sigma,1,...Array.from(s.counts,x=>Math.abs(x-s.expected)))
          c.fillStyle='#a8b8b7'; c.fillRect(0,h/2,w,3)
          s.counts.forEach((k,i)=>{
            c.fillStyle=i+1===v.frame?'#ffbf48':'#58e4ff'
            const y=(k-s.expected)*h*.47/max
            c.fillRect(i*w/trials,h/2,w/trials*.77,-y||3)
          })
        },'σ = '+s.sd.toFixed(2))
      },
    }
  },
})
export default experiment
export const showFallback=element=>fallback(element,experiment)
