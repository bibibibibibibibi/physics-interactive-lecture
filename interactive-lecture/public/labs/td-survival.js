import {setup,fallback,range,mode,row} from './td-instruments.js'
import {randomSequence,particles} from './td-gas-bench.js'
import {dialKnob,glow,marks,pct} from './td-kinetics.js'
import {batches,newBatch,lit,segment,roundOff} from './td-transport-bench.js'

const shots=[335,9944,38711,1293].map(seed=>{
  const rand=randomSequence(seed)
  return Array.from({length:4096},()=>{
    const distance=-Math.log(1-rand()),radius=.675*Math.sqrt(rand()),angle=rand()*Math.PI*2
    return {distance,y:radius*Math.sin(angle),z:radius*Math.cos(angle)}
  })
})
export function survivalState({lambda,x,batch,size}) {
  const n=Number(size),group=shots[batch]
  const lengths=group.slice(0,n).map(a=>lambda*a.distance).sort((a,b)=>a-b)
  const countAbove=position=>{
    let l=0,r=n
    while(l<r){
      const mid=(l+r)>>>1
      if(lengths[mid]<=position)l=mid+1
      else r=mid
    }
    return n-l
  }
  const theory=Math.exp(-x/lambda),survivors=countAbove(x),fraction=survivors/n
  const exposure=lengths.reduce((sum,v)=>sum+Math.min(x,v),0)
  return {n,group,survivors,fraction,theory,sem:Math.sqrt(theory*(1-theory)/n),countAbove,
    median:(lengths[n/2-1]+lengths[n/2])/2,half:Math.LN2*lambda,
    inferred:fraction>0&&fraction<1?-x/Math.log(fraction):null,
    mle:survivors<n?exposure/(n-survivors):null}
}
const baseline={lambda:2,x:2,size:'4096'}
const measurement=x=>x==null?'无法反算':x.toFixed(3)+' mm'
const experiment=setup({
  id:'td-survival',title:'分子束与自由程分布',
  camera:{position:[2.94,1.685,8.71],target:[0,-.075,0],zoom:1.353,framingAspect:1.12},
  task:'在 2 mm 和 4 mm 处分别计数，再把平均自由程从 2 mm 加到 4 mm。同一组中，让探测距离和平均自由程一起翻倍，未碰撞粒子数会变吗？',
  model:'均匀介质，单位路程碰撞率恒定。每个粒子用 X = −λ ln U 产生首次碰撞距离。同组沿用相同的均匀随机数。圆筒慢放前 96 条射线，橙点为首次碰撞，绿点为无碰撞抵达。实测曲线是整束的累计计数。只有端点计数时用 −x/ln Ŝ；若还能观测每个首次碰撞位置，可用总观测路程除以碰撞次数。',
  legend:[{label:'未碰撞直射束',color:'#68d9ff'},{label:'首次碰撞',color:'#ff9c51'},{label:'抵达计数屏',color:'#9bffa2'}],
  controls:[range('x','探测距离 x',0,10,.05,2,'mm',2),range('lambda','平均自由程 λ',1,5,.1,2,'mm',1),
    mode('size','束中粒子数',[['4096','4096 颗'],['1024','1024 颗'],['256','256 颗'],['128','128 颗']]),
    mode('batch','入射束',batches)],
  calculate:survivalState,
  read:(v,s)=>[row('无碰撞比例',pct(s.fraction,2),true),row('幸存数 / 入射数',s.survivors+' / '+s.n),
    row('理论透过率',pct(s.theory,2)),row('比例标准误',(100*s.sem).toFixed(2)+' 个百分点'),
    row('透过率反算 λ',measurement(s.inferred)),row('轨迹反算 λ',measurement(s.mle)),
    row('半透过厚度 · 样本',measurement(s.median)),row('半透过厚度 · 理论',measurement(s.half)),
    row('理论密度 f(x)',(s.theory/v.lambda).toFixed(4)+' mm⁻¹')],
  chart:{title:'直射束的衰减',xTicks:[0,2,4,6,8,10],yTicks:[0,25,50,75,100],xLabel:'距离 x / mm',yLabel:'未碰撞比例 / %',
    legend:['指数存活率','样本比例'],note:'曲线的高度给出剩余比例。两点的高度之差才是首次碰撞落在这一段内的概率。'},
  labels:['无碰撞数','样本透过率','理论透过率'],equation:'S(x) = exp(−x/λ)',hint:'拖动计数屏取样，点击束源换一组',
  presets:[['x=2 · λ=2',baseline],['x=4 · λ=2',{...baseline,x:4}],['x=2 · λ=4',{...baseline,lambda:4}],['x=4 · λ=4',{...baseline,x:4,lambda:4}]],
  slider:{max:10,step:.05,title:'计数屏到束源的距离',move:x=>({x:roundOff(x)})},action:['换一束',newBatch],
  dial:(v,s)=>({indicators:[s.survivors,pct(s.fraction,2),pct(s.theory,2)],offset:v.x,position:'x = '+v.x.toFixed(2)+' mm',
    detail:`λ = ${v.lambda.toFixed(1)} mm · N = ${s.n}`,x:v.x,cursor:pct(s.fraction,2),
    curves:[x=>100*Math.exp(-x/v.lambda),x=>s.countAbove(x)*100/s.n]}),
  create(b){
    const {T,box,group,ring,cylinder,brass,steel,dark,chrome,enamel,glass,support,scale,display,mesh}=b
    const start=-1.675, y0=.267, step=.332
    const source=group('平行束准直器'),screen=group('只接收直射分子的计数屏')
    source.position.set(start-.17,y0,0)
    cylinder(.798,.23,0,0,0,enamel,'x',source)
    cylinder(.736,.053,.134,0,0,dark,'x',source)
    for(let j=0;j<3;j++)ring(.791,.027,-.086+.095*j,0,0,brass,'x',source)
    const wall=mesh(new T.CylinderGeometry(.837,.837,3.656,80,1,true),glass,-.034,y0,0)
    wall.rotation.z=Math.PI/2
    for(const d of [-1,1]){
      support(1.865*d,-.529,0,.122)
      ring(.859,.078,1.865*d,y0,0,enamel,'x')
      ring(.864,.031,1.79*d,y0,0,brass,'x')
      cylinder(.029,3.794,0,y0-.679,.594*d,chrome,'x')
      box(.451,.1,1.11,1.787*d,-.634,0,steel)
    }
    cylinder(.789,.017,0,0,0,glow(b,0x52e6bd,.24),'x',screen,80)
    ring(.785,.044,0,0,0,brass,'x',screen)
    ring(.729,.01,0,0,0,lit(b,0x7dffc1),'x',screen)
    cylinder(.068,.25,0,.876,0,steel,'y',screen)
    cylinder(.113,.142,0,1.009,0,brass,'y',screen)
    box(.02,.283,.029,0,-.782,.783,lit(b,0xffcc48),screen)
    scale(-.015,-.749,.844,3.72,.229,['0','2','4','6','8','10'])
    box(3.29,.657,1.02,0,-1.19,.011,enamel)
    const count=display(-.887,-1.173,.694,1.072,.412)
    const ratio=display(.535,-1.173,.694,1.12,.412)
    const wheel=dialKnob(b,1.411,-1.182,.536)
    marks(b,'λ',1.42,-.891,.54,.31,.116)
    marks(b,'x  /  mm',-1.831,-1.164,.601,.435,.154)
    const n=96
    const impacts=particles(T,b.body,n,.028,0xff7e34)
    const hits=particles(T,b.body,n,.034,0x65ff82)
    const moving=particles(T,b.body,n,.024,0x74eaff)
    const paths=Array.from({length:19},()=>segment(b,.004,glow(b,0x8fdfff,.45),b.body))
    let segments=[],time=0
    function frame(dt){
      time+=dt
      let k=0
      for(const {from,to,y,z,index} of segments){
        const length=to-from
        const t=(time+.02713*index)%(length*.65+.63)
        if(t<length*.65)moving.put(k++,from+t/.65,y,z)
      }
      moving.finish(k)
    }
    return {
      connect(api){
        api.instrument({key:'x',name:'计数屏',hint:'左右移动计数屏',object:screen,axis:[1,0,0],anchor:()=>screen.localToWorld(new T.Vector3(0,.994,0))})
        api.instrument({key:'lambda',name:'平均自由程旋钮',hint:'选择介质',object:wheel,pixels:()=>api.canvas.clientWidth*.35})
        api.instrument({name:'入射束',hint:'换一组入射粒子',object:source,onClick:()=>api.applyValues(newBatch(api.getValues()))})
      },
      set(v,s){
        screen.position.set(start+step*v.x,y0,0)
        wheel.rotation.z=-(v.lambda-1)*1.35
        count('直达数 / 入射数',s.survivors+' / '+s.n)
        ratio('无碰撞比例',pct(s.fraction,2))
        let lost=0,arrived=0
        segments=s.group.slice(0,n).map(({distance,y,z},index)=>{
          const flight=distance*v.lambda,to=start+step*Math.min(v.x,flight)
          y+=y0
          if(index<paths.length)paths[index]([start,y,z],[to,y,z])
          if(flight<=v.x)impacts.put(lost++,to,y,z)
          else hits.put(arrived++,to+.013,y,z)
          return {from:start,to,y,z,index}
        })
        impacts.finish(lost);hits.finish(arrived);frame(0)
      },
      frame,reset(){time=0},
    }
  },
})
export default experiment
export const showFallback=element=>fallback(element,experiment)

