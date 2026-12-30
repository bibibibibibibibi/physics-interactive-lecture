import {setup,fallback,row,range,signed} from './td-instruments.js'

// Lennard–Jones potential expressed using the equilibrium distance r₀.
export function potential({distance:x,energy}){
  const u=x**-6,turn=(1+Math.sqrt(1+energy))**(-1/6)
  const U=u*u-2*u,F=12*u*(u-1)/x
  return {U,F,turn,K:energy-U}
}
const experiment=setup({
  id:'td-potential',title:'分子相互作用 · 双球测力台',
  numericTask: '调节分子间距，比较势能过零和势阱底的力。改变正碰能量，按「转折点」检验最近距离。',
  task:'拖动右侧分子，让势能先过零，再到最低点。比较力的方向。指定正碰能量，按「转折点」核对最近距离。',
  model:'固定左球，测右球受到的径向力。x = r/r₀，U/ε = x⁻¹² − 2x⁻⁶，F = −dU/dr。箭头指示两分子的相互作用力，长度经压缩，球径仅示意。正碰的相对能量 E 从无穷远计起。E < U 处不能靠这次自由碰撞到达，仍可手动扫描。压缩至排斥区或提高入射能量时，纵轴自动扩展。',
  legend:[{label:'排斥',color:'#e9592f'},{label:'吸引',color:'#22bda6'},{label:'平衡位置',color:'#d6b95a'}],
  controls:[range('distance','相对间距 r/r₀',.79,1.8,.0001,1.25,'',4),range('energy','正碰能量 E/ε',0,8,.25,1,'',2)],
  calculate:potential,
  read:(v,s)=>[row('径向力',signed(s.F,3)+' ε/r₀',true),row('相对势能',s.U.toFixed(4)+' ε'),
    row('作用方向',s.F>0?'排斥':s.F<0?'吸引':'力为零'),row('最近距离 d/r₀',s.turn.toFixed(4)),
    row('正碰相对动能',Math.abs(s.turn-v.distance)<.000051?'转折点 ≈ 0':s.K<0?'此能量不可达':s.K.toFixed(3)+' ε')],
  chart:{title:'势阱与正碰能量',xLabel:'相对间距 r/r₀',yLabel:'能量 / ε',xTicks:[.79,1,1.2,1.5,1.8],yTicks:[-1,0,1,2],
    legend:['势能 U','入射能量 E'],note:'水平线与势能曲线的交点给出最近距离。纵轴随选定能量和探头位置缩放。'},
  labels:['U / ε','F r₀ / ε','d / r₀'],equation:'F = −dU/dr',hint:'沿水平轴拖动右球',
  presets:[['势能过零',{distance:.8909}],['负势能区',{distance:.95}],['势阱底',{distance:1}],['吸引区',{distance:1.25}]],
  slider:{max:10100,step:1,title:'分子间距',move:value=>({distance:.79+value/10000})},
  action:['转折点',v=>({distance:Number(potential(v).turn.toFixed(4))})],
  dial:(v,s)=>({indicators:[s.U.toFixed(3),signed(s.F,2),s.turn.toFixed(4)],detail:s.F>0?'排斥':s.F<0?'吸引':'力为零',x:v.distance,
    offset:(v.distance-.79)*10000,position:'r/r₀ '+v.distance.toFixed(4),cursor:'U = '+s.U.toFixed(2)+' ε',
    ceiling:2*Math.ceil(Math.max(2,s.U,v.energy)/2),
    curves:[distance=>potential({distance,energy:v.energy}).U,()=>v.energy]}),
  create(b){
    const {T,body,mesh,box,cylinder,group,chrome,brass,steel,paint,enamel,dark,display,support,scale}=b
    const left=-1.45,unit=1.61,y=.30
    box(3.96,.54,1.641,0,-1.306,0,enamel)
    for(const d of [-1,1]){
      support(d*1.806,-.36,0)
      box(.24,.34,.93,d*1.803,-.535,0,steel)
      cylinder(.164,.079,d*1.803,-.337,0,brass)
      cylinder(.064,3.618,0,-.557,d*.29,chrome,'x')
    }
    scale(.16,-.68,.542,3.610,.281,['0','0.5','1.0','1.5','2.0'],5)
    const parts=[group('参照分子'),group('可移动分子')]
    const forces=[]
    parts.forEach((g,i)=>{
      mesh(new T.SphereGeometry(.31,52,40),paint(i?0xf3a333:0x209fbd),0,y,0,g)
      cylinder(.048,.496,0,-.20,0,chrome,'y',g)
      cylinder(.117,.095,0,-.05,0,brass,'y',g)
      box(.351,.239,.869,0,-.506,0,dark,g)
      box(.04,.159,.024,0,-.521,.56,brass,g)
      const vector=group('力矢量',g)
      vector.position.y=y+.53
      const ink=new T.MeshBasicMaterial({color:0x008568})
      const shaft=cylinder(.026,1,0,0,0,ink,'x',vector)
      const tip=mesh(new T.ConeGeometry(.097,.16,24),ink,0,0,0,vector)
      tip.rotation.z=-Math.PI/2
      forces.push({vector,shaft,tip,ink})
    })
    const marker=mesh(new T.TorusGeometry(.372,.014,12,64),brass,left+unit,y,-.319,body)
    marker.name='平衡间距标记'
    const tow=display(0,1.35,-.193,1.55,.42)
    for(const x of [-.647,.647])support(x,1.35,-.386,.048)
    const displays=[-1.246,0,1.246].map(x=>display(x,-1.285,.958,.996,.345))
    return {
      connect(api){api.instrument({name:'右侧分子',object:parts[1],key:'distance',pixels:()=>api.canvas.clientWidth*.27,hint:'拖动改变间距，按住 Shift 微调'})},
      set(v,s){
        parts[0].position.x=left
        parts[1].position.x=left+unit*v.distance
        forces.forEach(({vector:a,shaft,tip,ink},i)=>{
          a.visible=s.F!==0
          a.rotation.y=(i?1:-1)*s.F<0?Math.PI:0
          shaft.scale.y=.16+.41*Math.tanh(Math.abs(s.F)/4)
          shaft.position.x=shaft.scale.y/2;tip.position.x=shaft.scale.y+.08
          ink.color.set(s.F<0?0x007e72:0xd7421a)
        })
        displays[0]('r / r₀',v.distance.toFixed(4));displays[1]('U / ε',s.U.toFixed(3));displays[2]('F r₀ / ε',signed(s.F,2))
        tow('正碰最近距离 d / r₀',s.turn.toFixed(4))
      },
    }
  },
})
export default experiment
export const showFallback=element=>fallback(element,experiment)

