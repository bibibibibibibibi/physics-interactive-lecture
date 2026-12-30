import { setup, fallback, range, row, mode } from './td-instruments.js'
import { randomSequence } from './td-gas-bench.js'
import { dialKnob, marks, pct } from './td-kinetics.js'

// Fix the draws for each ball and row. A larger run contains the smaller run,
// and changing the bias replays the same trials with a different threshold.
const draws=[85710,39751,75424,18501].map(seed=>{
  const draw=randomSequence(seed)
  return Float64Array.from({length:4096*10},()=>draw())
})
export function galtonSample({rows,bias,size,batch,ball}) {
  const p=bias/100, n=Number(size), k=Math.floor(rows/2)
  const probabilities=[1], counts=Array(rows+1).fill(0), path=[0]
  for(let r=1;r<=rows;r++){
    probabilities[r]=0
    for(let i=r;i>=1;i--)probabilities[i]=(1-p)*probabilities[i]+p*probabilities[i-1]
    probabilities[0]*=1-p
  }
  let sum=0, sum2=0
  for(let i=0;i<n;i++){
    let j=0
    for(let r=0;r<rows;r++){
      if(draws[batch][i*10+r]<p)j++
      if(i===ball-1)path.push(j)
    }
    counts[j]++
    sum+=j;sum2+=j*j
  }
  const q=probabilities[k], freq=counts.map(x=>x/n)
  return {p,n,k,q,counts,freq,path,probabilities,mean:rows*p,sd:Math.sqrt(rows*p*(1-p)),
    se:Math.sqrt(q*(1-q)/n),sampleMean:sum/n,sampleSd:Math.sqrt(sum2/n-(sum/n)**2)}
}
const next=v=>({ball:v.ball%64+1})
const experiment=setup({
  id:'td-galton',title:'高尔顿板与落槽频率',
  camera:{position:[1.16,1.01,8.7],target:[0,-.08,0],zoom:1.34,framingAspect:1.08},
  task:'用四排钉子数路径，再在八排对称板上比较 64 和 1024 颗球。观察四号槽的频率与理论短线，换一组投球再试。',
  model:'每次偏转是独立的伯努利试验。整批球先计数，黄球慢放其中一颗的路径，轨迹按各排间的抛物线绘制。每组固定随机数，大样本保留前面的球。蓝柱为落槽频率，红线为二项分布理论值。标准误针对中间槽（奇数排取左中槽），以百分点表示。样本标准差用 N 作分母。',
  legend:[{label:'回放小球',color:'#ffd96a'},{label:'实测频率',color:'#40daef'},{label:'理论概率',color:'#ff8267'}],
  controls:[range('bias','每排向右概率',20,80,1,50,'%'),range('rows','钉子排数',4,10,1,8,'排'),
    mode('size','投球总数',[['64','64 颗'],['256','256 颗'],['1024','1024 颗'],['4096','4096 颗']]),
    mode('batch','投球组',[['0','甲'],['1','乙'],['2','丙'],['3','丁']]),range('ball','回放前 64 颗中的第',1,64,1,1,'颗')],
  calculate:galtonSample,
  read:(v,s)=>[row(s.k+' 号槽频率',pct(s.freq[s.k],2),true),row(s.k+' 号槽计数',s.counts[s.k]+' / '+s.n),
    row('该槽理论概率',pct(s.q,2)),row('频率标准误',(s.se*100).toFixed(2)+' 个百分点'),
    row('槽号均值 · 理论',s.mean.toFixed(3)),row('槽号均值 · 样本',s.sampleMean.toFixed(3)),
    row('槽号标准差 · 理论',s.sd.toFixed(3)),row('槽号标准差 · 样本',s.sampleSd.toFixed(3)),
    row('回放路径',s.path.slice(1).map((k,i)=>k>s.path[i]?'右':'左').join('')),row('回放小球的槽号',String(s.path.at(-1)))],
  chart:{title:'各槽的概率与频率',xTicks:[0,2,4,6,8,10],yTicks:[0,10,20,30,40,50,60],discrete:true,
    xLabel:'槽号 k',yLabel:'占比 / %',legend:['二项概率','落槽频率'],note:'每对竖线对应同一个槽。投球总数增加 16 倍，频率标准误变为原来的四分之一。'},
  labels:['关注槽号','落槽频率','理论概率'],equation:'P(k) = C(n,k) pᵏ(1−p)ⁿ⁻ᵏ',hint:'拖动调节轮改变偏转概率',
  presets:[['四排',{rows:4,bias:50,size:'64'}],['八排 64',{rows:8,bias:50,size:'64'}],
    ['八排 1024',{rows:8,bias:50,size:'1024'}],['向右偏',{rows:8,bias:70,size:'1024'}]],
  slider:{max:60,step:1,title:'向右偏转概率',move:x=>({bias:x+20})},action:['下一颗',next],
  dial:(v,s)=>({indicators:[s.k,pct(s.freq[s.k]),pct(s.q)],detail:'第 '+v.ball+' 颗 → '+s.path.at(-1)+' 号槽',
    offset:v.bias-20,position:'向右 '+v.bias+'%',x:s.k,cursor:'k = '+s.k,curves:[k=>s.probabilities[k]*100,k=>s.freq[k]*100]}),
  create(b){
    const {T,box,cylinder,mesh,group,enamel,steel,chrome,brass,dark,glass,bolt,support,display}=b
    const board=group('透明高尔顿板')
    board.position.set(-.48,0,-.08)
    for(const d of [-1,1]){
      support(-.48+1.46*d,-1.18,0,.105)
      box(.113,2.89,.52,1.61*d,0,0,enamel,board)
      box(3.31,.117,.52,0,1.39*d,0,enamel,board)
      box(.023,2.68,.025,1.543*d,0,.236,brass,board)
      for(const e of [-1,1])bolt(1.61*d,1.39*e,.265,board)
      const funnel=box(.355,.038,.2,d*.156,1.258,0,chrome,board)
      funnel.rotation.z=d*.42
    }
    box(3.12,2.7,.114,0,0,-.176,dark,board)
    box(3.09,2.67,.018,0,0,.246,glass,board)
    const peg=[]
    for(let r=0;r<10;r++){
      peg.push(Array.from({length:r+1},()=>cylinder(.031,.316,0,0,.05,brass,'z',board,16)))
    }
    const blue=b.paint(0x21cce7)
    const red=new T.MeshBasicMaterial({color:0xff735e})
    const yellow=new T.MeshStandardMaterial({color:0xffca3c,metalness:.25,roughness:.25,emissive:0x8f4805})
    const trail=Array.from({length:10},()=>box(.013,1,.008,0,0,-.114,yellow,board))
    const tracer=mesh(new T.SphereGeometry(.053,24,16),yellow,0,1,.038,board)
    const bins=Array.from({length:11},(_,k)=>{
      const g=group('第 '+k+' 槽',board)
      box(.016,.757,.28,-.5,-.795,.04,steel,g)
      const bar=box(.86,1,.128,0,0,.012,blue,g)
      const tick=box(.92,.019,.031,0,0,.133,red,g)
      const caption=group('槽号',g)
      marks(b,String(k),0,-1.241,.191,.235,.148,caption)
      return {g,bar,tick,caption}
    })
    box(.016,.757,.28,1.49,-.795,.04,steel,board)
    box(3,.037,.26,0,-1.165,.04,brass,board)
    const x=1.738
    support(x,-1.06,0,.158)
    box(1.023,2.428,1.05,x,.126,-.032,enamel)
    const total=display(x,.919,.685,.768,.429)
    const read=display(x,.221,.685,.768,.434)
    const wheel=dialKnob(b,x,-.579,.526)
    marks(b,'p  →',x,-.897,.51,.527,.144)
    for(const d of [-1,1])for(const e of [-1,1])bolt(x+.435*d,.126+e*1.13,.505)
    let elapsed=0,route=[],pitch=0,dy=0
    const point=i=>[(route[i]-.5*i)*pitch,1.059-i*dy]
    return {
      connect(api){
        api.instrument({name:'偏转调节轮',object:wheel,key:'bias',hint:'改变每排向右概率',pixels:()=>api.canvas.clientWidth*.32})
        api.instrument({name:'回放球',object:tracer,hint:'切到下一颗球',onClick:()=>api.applyValues(next(api.getValues()))})
      },
      set(v,s){
        route=s.path
        elapsed=0
        pitch=2.98/(v.rows+1);dy=1.468/v.rows
        for(let r=0;r<10;r++){
          peg[r].forEach((p,j)=>{
            p.visible=r<v.rows
            p.position.set((j-r/2)*pitch,1.059-r*dy-.084,0)
          })
          const segment=trail[r]
          segment.visible=r<v.rows
          if(!segment.visible)continue
          const [x0,y0]=point(r),[x1,y1]=point(r+1)
          segment.position.set((x0+x1)/2,(y0+y1)/2,-.109)
          segment.rotation.z=Math.atan2(x1-x0,dy)
          segment.scale.y=Math.hypot(x1-x0,dy)
        }
        const amp=.665/Math.max(.28,...s.freq,...s.probabilities)
        bins.forEach(({g,bar,tick,caption},k)=>{
          g.visible=k<=v.rows
          if(!g.visible)return
          g.position.x=(k-v.rows/2)*pitch;g.scale.x=pitch;caption.scale.x=1/pitch
          const h=Math.max(.002,s.freq[k]*amp)
          bar.scale.y=h;bar.position.y=-1.139+h/2
          tick.position.y=-1.139+s.probabilities[k]*amp
        })
        wheel.rotation.z=(.5-s.p)*6
        total('投球数 N',String(s.n))
        read(s.k+' 号槽',pct(s.freq[s.k]))
      },
      frame(dt,t,v){
        const n=v.rows
        elapsed=(elapsed+dt*3.25)%(n+3.6)
        const i=Math.min(n-1,Math.floor(elapsed)),u=Math.min(1,elapsed-i)
        const [x0,y0]=point(i),[x1,y1]=point(i+1)
        tracer.position.set(x0+(x1-x0)*u,y0+(y1-y0)*u+1.44*dy*u*(1-u)-.199*Math.min(1,Math.max(0,elapsed-n))**2,.189)
        tracer.visible=elapsed<n+3
      },
      reset(){elapsed=0},
    }
  },
})
export default experiment
export const showFallback=element=>fallback(element,experiment)
