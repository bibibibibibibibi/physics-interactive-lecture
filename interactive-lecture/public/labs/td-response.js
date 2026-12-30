import {setup,fallback,mode,range,row,signed} from './td-instruments.js'
import {particles,randomSequence} from './td-gas-bench.js'

export function response({path,change}){
  const k=1+change/100
  const T=path==='constantT'?300:300*k
  const p=path==='constantP'?100:100*k
  const V=T/p // fixed amount, νR = 1 kPa·L/K
  return {T,p,V,volume:100*(V/3-1),pressure:p-100,beta:1/T,kappa:1/p}
}
const experiment=setup({
  id:'td-response',title:'活塞筒 · 三种约束',
  task:'同一初态分别定压、定容升温 10%，记录体积和压强。切换到等温加压，比较切线估算与实际压缩量。',
  model:'密封稀薄气体，νR = 1 kPa·L/K。每个位置代表准静态路径上的平衡态。定压与定容时输入温度相对变化，等温时输入压强相对变化。气室长度正比于体积，示踪球仅显示相对热运动，速度尺度随温度平方根变化。',
  legend:[{label:'可动活塞',color:'#d39b42'},{label:'气体分子',color:'#34c8eb'},{label:'锁销',color:'#c43829'}],
  controls:[mode('path','控制条件',[['constantP','定压调温'],['constantV','定容调温'],['constantT','等温调压']]),range('change','输入相对变化',-20,40,1,10,'%')],
  calculate:response,
  read:(_,s)=>[row('气体体积',s.V.toFixed(4)+' L',true),row('绝对压强',s.p.toFixed(1)+' kPa'),row('热力学温度',s.T.toFixed(1)+' K'),
    row('体积变化',signed(s.volume)+' %'),row('压强变化',signed(s.pressure)+' %'),
    row('βₚ 与 αᵥ',s.beta.toFixed(6)+' K⁻¹'),row('κₜ',s.kappa.toFixed(6)+' kPa⁻¹'),row('pV / T',(s.p*s.V/s.T).toFixed(3)+' J/K')],
  chart:{title:'固定条件与相对响应',xLabel:'输入变化 / %',yLabel:'响应 / %',xTicks:[-20,0,20,40],yTicks:[-40,-20,0,20,40],
    legend:['体积','压强'],note:'在初态两侧各取一个小增量。斜率分别反映定压膨胀、定容升压或等温压缩。'},
  labels:['温度 / K','压强 / kPa','体积 / L'],equation:'pV = νRT',hint:'拖动旋钮调温或加压',
  presets:[['初态',{change:0}],['定压升温',{path:'constantP',change:10}],['锁住活塞',{path:'constantV',change:10}],['等温加压',{path:'constantT',change:10}]],
  slider:{max:60,step:1,title:'输入变化百分比',move:v=>({change:v-20})},action:['反向微调',v=>({change:v.change>=0?-1:1})],
  dial:(v,s)=>({indicators:[s.T.toFixed(0),s.p.toFixed(1),s.V.toFixed(3)],detail:{constantP:'定压 100 kPa',constantV:'定容 3 L',constantT:'等温 300 K'}[v.path],
    x:v.change,offset:v.change+20,position:(v.path==='constantT'?'调压 ':'调温 ')+signed(v.change,0)+'%',cursor:s.V.toFixed(2)+' L',
    curves:['volume','pressure'].map(k=>change=>response({...v,change})[k])}),
  create(b){
    const {group,T,body,chrome,cylinder,brass,dark,paint,ring,box,knob,steel,glass,support,display,scale,enamel}=b
    const y=.305,start=-1.77,unit=.703
    for(const side of [-1,1]){
      const x=side<0?start-.094:1.437
      for(const z of [-.482,.482])support(x,y-.53,z)
      cylinder(.889,.175,x,y,0,side<0?enamel:steel,'x')
      for(const d of [-1,1]){
        ring(.824,.036,x+d*.084,y,0,chrome,'x')
        cylinder(.042,3.46,-.21,y+d*.705,.419,chrome,'x')
        cylinder(.048,3.46,-.21,y+d*.705,-.419,steel,'x')
      }
      for(let i=0;i<8;i++){
        const theta=i*Math.PI/4
        cylinder(.067,.244,x,y+.76*Math.cos(theta),.76*Math.sin(theta),brass,'x',undefined,6)
      }
    }
    cylinder(.775,3.129,-.202,y,0,glass,'x')
    scale(-.294,y-.693,.803,3.311,.286,['0','1.05','2.10','3.15','4.20'],5)
    const piston=group('活塞')
    cylinder(.728,.123,.0615,0,0,brass,'x',piston)
    cylinder(.734,.041,.064,0,0,dark,'x',piston)
    const rod=cylinder(.11,1.84,1.015,0,0,chrome,'x',piston)
    const nut=cylinder(.177,.16,1.837,0,0,brass,'x',piston)
    const end=cylinder(.292,.075,1.94,0,0,enamel,'x',piston)
    const pin=group('锁销')
    cylinder(.068,.94,0,.689,0,steel,'y',pin)
    cylinder(.128,.187,0,1.158,0,paint(0xe14b2b),'y',pin)
    pin.position.set(start+unit*3+.061,y,0)
    const adjuster=group('调节旋钮')
    box(3.93,.647,1.70,0,-1.242,-.012,enamel)
    adjuster.position.set(1.57,-1.219,.886)
    knob(0,0,0,adjuster)
    const meters=[-1.308,-.196,.904].map(x=>display(x,-1.213,.992,.835,.378))
    const random=randomSequence(5102)
    const sample=Array.from({length:156},()=>{
      const angle=random()*Math.PI*2,r=.655*Math.sqrt(random()),u=2*random()-1
      const x=random(),phase=random()*2*Math.PI
      return {x,r,angle,u,phase}
    })
    const dots=particles(T,body,sample.length,.036,0x15b2da)
    let state,time=0
    return {
      connect(api){api.instrument({name:'调节旋钮',key:'change',object:adjuster,hint:'向右增大，向左减小'})},
      set(v,s){
        state=s
        pin.visible=v.path==='constantV'
        piston.position.set(start+unit*s.V,y,0)
        // Fit the outer end to a retractable rod on the demonstration bench.
        rod.scale.y=(2.08-piston.position.x)/1.84
        rod.position.x=(2.08-piston.position.x)/2+.085
        nut.position.x=2.08-piston.position.x
        end.position.x=2.18-piston.position.x
        adjuster.rotation.z=-v.change*.064
        meters[0]('温度 / K',s.T.toFixed(0));meters[1]('压强 / kPa',s.p.toFixed(1));meters[2]('体积 / L',s.V.toFixed(2))
      },
      reset(){time=0},
      frame(dt){
        time+=dt*Math.sqrt(state.T/300)
        const width=unit*state.V-.09
        sample.forEach(({r,x,angle,u,phase},i)=>{
          const phi=angle-phase
          // Specular reflection on the wall of a cylinder. The transverse
          // orbit is a chord with a conserved impact parameter.
          const impact=r*Math.sin(phase),half=Math.sqrt(.662**2-impact**2)
          const d=(half+r*Math.cos(phase)+Math.sqrt(1-u*u)*time)/(2*half)
          const k=Math.floor(d),s=(2*(d-k)-1)*half
          const a=phi-k*2*Math.acos(impact/.662)
          const axial=Math.abs(((x+u*time/width)%2+2)%2-1)
          dots.put(i,start+.042+width*axial,y+s*Math.cos(a)-impact*Math.sin(a),s*Math.sin(a)+impact*Math.cos(a))
        })
        dots.finish()
      },
    }
  },
})
export default experiment
export const showFallback=element=>fallback(element,experiment)

