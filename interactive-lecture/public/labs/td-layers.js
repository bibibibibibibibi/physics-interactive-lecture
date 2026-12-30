import {setup,fallback,mode,range,row} from './td-instruments.js'
import {dialKnob,marks} from './td-kinetics.js'
import {bead,lit,tube} from './td-transport-bench.js'

const hot=80,cold=20,area=.10,length=.02
export function layerState({x,conductivity,order,contact,face}) {
  const left=order==='ab'?1:conductivity,right=order==='ab'?conductivity:1
  const r1=length/(area*left),r2=length/(area*right)
  const resistance=r1+contact+r2,power=(hot-cold)/resistance,flux=power/area
  const minus=hot-power*r1,plus=cold+power*r2
  const profile=(position,side=face)=>position<2||(position===2&&side==='left')?
    hot-flux*position*.01/left:cold+flux*(4-position)*.01/right
  return {left,right,r1,r2,resistance,power,flux,minus,plus,jump:power*contact,
    gradient1:-flux*.01/left,gradient2:-flux*.01/right,probe:profile(x),profile}
}
const baseline={conductivity:.5,contact:0,order:'ab',face:'left',x:2}
const swap=v=>({order:v.order==='ab'?'ba':'ab'})
const turn=v=>({x:2,face:v.face==='left'?'right':'left'})
const experiment=setup({
  id:'td-layers',title:'双层板稳态导热仪',
  camera:{position:[1.81,1.68,8.64],target:[0,-.12,0],zoom:1.335,framingAspect:1.12},
  task:'探头移到接缝，记录界面温度和热流率。换序再测。加入接触热阻后，分别读接缝左面、右面的温度，用温差反算热流率。',
  model:'稳态一维导热，两端恒定在 80 与 20 ℃。两板各厚 2 cm，导热面积 0.10 m²，材料 A 的热导率为 1 W/(m·K)，无侧向散热。接触热阻指整个界面，单位 K/W。颜色编码温度，箭头表示能量流向，图中的竖线表示零厚度界面上的温度跳跃。切换参数后直接显示新稳态。',
  legend:[{label:'恒温热端',color:'#ff7250'},{label:'探头',color:'#ffdd58'},{label:'恒温冷端',color:'#48baff'}],
  controls:[range('x','探头位置 x',0,4,.05,2,'cm',2),
    mode('face','正好在接缝时',[['left','取左面'],['right','取右面']]),
    range('conductivity','材料 B 热导率',.25,2,.05,.5,'W/(m·K)',2),
    range('contact','接触热阻',0,.4,.01,0,'K/W',2),mode('order','从热到冷',[['ab','A → B'],['ba','B → A']])],
  calculate:layerState,
  read:(v,s)=>[row('稳态热流率',s.power.toFixed(2)+' W',true),row('探头温度',s.probe.toFixed(2)+' ℃'),
    row('接缝左面',s.minus.toFixed(2)+' ℃'),row('接缝右面',s.plus.toFixed(2)+' ℃'),
    row('接触温差',s.jump.toFixed(2)+' K'),row('左段温度梯度',s.gradient1.toFixed(2)+' K/cm'),
    row('右段温度梯度',s.gradient2.toFixed(2)+' K/cm'),row('热流密度',s.flux.toFixed(1)+' W/m²'),
    row('总热阻',s.resistance.toFixed(3)+' K/W')],
  chart:{title:'两段温度剖面',xTicks:[0,1,2,3,4],yTicks:[0,20,40,60,80],xLabel:'到热端的距离 x / cm',yLabel:'温度 / ℃',
    legend:['两层与接触面','全为 A · 无接触热阻'],note:'同一热流密度下，斜率大小与热导率成反比。接缝处读两次温度，再用温差除以接触热阻。'},
  labels:['左界面 / ℃','右界面 / ℃','热流率 / W'],equation:'Q̇ = ΔT / (R₁ + Rc + R₂)',hint:'拖动探头测温，点击板材交换层序',
  presets:[['两层相同',{...baseline,conductivity:1}],['A 接 B',baseline],['对调两层',{...baseline,order:'ba'}],
    ['接触不良',{...baseline,contact:.1}]],
  slider:{max:4,step:.05,title:'探头到热端的距离',move:x=>({x})},action:['换面测温',turn],
  dial:(v,s)=>({indicators:[s.minus.toFixed(2),s.plus.toFixed(2),s.power.toFixed(2)],
    detail:'探头 '+s.probe.toFixed(2)+' ℃'+(v.x===2?(v.face==='left'?' · 左面':' · 右面'):''),
    offset:v.x,position:'x = '+v.x.toFixed(2)+' cm',x:v.x,cursor:s.probe.toFixed(2)+' ℃',
    curves:[Object.assign(s.profile,{vertices:[[0,hot],[2,s.minus],[2,s.plus],[4,cold]]}),x=>hot-15*x]}),
  create(b) {
    const {T,box,group,mesh,cylinder,steel,chrome,brass,dark,enamel,support,bolt,display,scale}=b
    const red=b.paint(0xbf3825),blue=b.paint(0x217ebb),gold=lit(b,0xffc036)
    for(const d of [-1,1]){
      support(d*1.825,.782,-.47,.104)
      support(d*1.6,-.873,.32,.114)
      const color=d===-1?red:blue
      box(.255,1.16,1.465,1.747*d,-.235,0,color)
      box(.079,1.097,1.39,1.618*d,-.235,0,brass)
      for(let j=0;j<5;j++)box(.216,.067,1.16,1.954*d,-.625+j*.196,0,steel)
      for(const h of [-1,1])bolt(1.747*d,-.235+h*.48,.738)
      marks(b,d<0?'80':'20',1.751*d,-.235,.744,.24,.205)
      box(.364,.341,.561,1.81*d,.498,-.421,enamel)
      tube(b,[[1.75*d,-.62,-.6],[2.07*d,-.85,-.43],[2.12*d,-1.24,-.21],[1.83*d,-1.54,-.21]],color,.055)
    }
    box(3.966,.147,1.53,0,-.902,0,enamel)
    scale(0,-.959,.797,3.59,.229,['0','1','2','3','4'],5)
    marks(b,'x  /  cm',0,-1.209,.696,.72,.144)
    box(2.735,.707,.638,0,1.008,-.413,enamel)
    for(const side of [-1,1])bolt(side*1.276,1.013,-.085)
    const temp=display(-.632,1.011,.076,1.033,.457)
    const rate=display(.632,1.011,.076,1.033,.457)
    cylinder(.047,3.689,0,.489,-.298,chrome,'x')
    const wheel=dialKnob(b,1.813,.51,-.12)
    const probe=group('双面温度探针')
    cylinder(.083,.267,0,.49,-.298,dark,'x',probe)
    cylinder(.048,1.235,0,.49,.263,brass,'z',probe)
    cylinder(.026,.671,0,.185,.833,chrome,'y',probe)
    cylinder(.074,.188,0,.526,.78,dark,'y',probe)
    cylinder(.075,.085,0,.62,.78,brass,'y',probe)
    const tip=bead(b,.079,0xffdc44,probe)
    tip.position.set(0,-.17,.827)
    box(.016,.64,.012,0,-.5,.83,gold,probe)
    const halves=[-1,1].map(side=>{
      const g=group('复合平板')
      const strip=Array.from({length:32},(_,i)=>box(.05,1.036,1.233,side*.8-.775+.05*i,-.232,0,b.paint(0xffffff),g))
      const label=b.screen(1.169,.283,side*.83,-.513,.699,g)
      return {g,strip,label}
    })
    const seam=box(.016,1.05,1.269,0,-.232,0,dark)
    const arrows=Array.from({length:7},()=>{
      const arrow=group('热流方向')
      cylinder(.018,.245,0,0,0,gold,'x',arrow)
      const head=mesh(new T.ConeGeometry(.058,.118,16),gold,.148,0,0,arrow)
      head.rotation.z=-Math.PI/2
      return arrow
    })
    let offset=.03,speed=.2
    function animate(dt){
      offset=(offset+speed*dt)%1
      arrows.forEach((arrow,j)=>arrow.position.set(-1.397+(j+offset)*.396,.129,.682))
    }
    return {
      connect(api){
        api.instrument({name:'接触温度探头',object:probe,key:'x',hint:'沿板移动探头',axis:[1,0,0],anchor:()=>tip.getWorldPosition(new T.Vector3())})
        api.instrument({name:'接触调节轮',object:wheel,key:'contact',hint:'调节接触热阻',pixels:()=>api.canvas.clientWidth*.35})
        halves.forEach(({g},i)=>api.instrument({name:i?'右侧材料':'左侧材料',object:g,hint:'交换两层的位置',onClick:()=>api.applyValues(swap(api.getValues()))}))
      },
      set(v,s){
        probe.position.x=.8*(v.x-2)+(v.x===2?(v.face==='left'?-.027:.027):0)
        temp('探头 T / ℃',s.probe.toFixed(2))
        rate('热流率 / W',s.power.toFixed(2))
        wheel.rotation.z=-14*v.contact
        halves.forEach(({strip,label},i)=>{
          strip.forEach((part,j)=>{
            const theta=(s.profile(i*2+(j+.5)/16)-cold)/(hot-cold)
            part.material.color.setHSL(.6*(1-theta),.79,.56,T.SRGBColorSpace)
          })
          const mat=(i===0)===(v.order==='ab')?'A':'B'
          label('材料 '+mat+'    W/(m·K)','κ = '+(i?s.right:s.left).toFixed(2))
        })
        seam.scale.x=1+v.contact*7
        speed=s.power*.009
        animate(0)
      },
      frame:animate,
    }
  },
})
export default experiment
export const showFallback=element=>fallback(element,experiment)

