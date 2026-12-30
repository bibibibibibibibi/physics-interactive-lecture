import { setup, fallback, range, row, mode } from './td-instruments.js'
import { R } from './td-speed-distribution.js'
import { gauge, dialKnob, marks } from './td-kinetics.js'

const species={
  he:{label:'He',atoms:1,rotation:0,vibration:0},
  n2:{label:'N₂',atoms:2,rotation:2,vibration:1},
  co2:{label:'CO₂',atoms:3,rotation:2,vibration:4},
  h2o:{label:'H₂O',atoms:3,rotation:3,vibration:3},
}
export function calorimetry({gas,active,delta,wall,amount}) {
  const molecule=species[gas]
  const rot=active==='translate'?0:molecule.rotation
  const vib=active==='all'?molecule.vibration:0
  const terms=3+rot+2*vib,cv=terms*R/2
  const capacity=cv*amount,unit=R*amount*delta/2
  return {molecule,terms,rot,vib,cv,capacity,unit,
    input:(capacity+wall)*delta,container:wall*delta,heat:unit*terms,
    translation:unit*3,rotation:unit*rot,vibration:unit*2*vib}
}
const ideal={amount:1,wall:10,delta:10}
const joules=q=>q.toFixed(1)+' J'
const experiment=setup({
  id:'td-equipartition',title:'定容量热计与能量均分',
  camera:{position:[2.52,1.929,8.76],target:[0,-.143,0],zoom:1.31,framingAspect:1.11},
  task:'一摩尔气体升温 10 K。先从电热输入中扣除容器吸热，再用净热量反推有效二次项数。对比双原子分子振动冻结和充分激发时的热容。',
  model:'定容理想气体，容器热容已标定，忽略散热、解离和电子激发。选择该温区内有效的运动，默认转动有效、振动冻结。各有效二次项贡献 R/2，每个简谐振动计动能、势能两项。CO₂ 线形，两个弯曲方向独立。分子放大慢放，示意质心运动、转动和键长键角变化。模型只比较极限值，温升不决定激发程度。',
  legend:[{label:'平动',color:'#65d5ed'},{label:'转动',color:'#ffb758'},{label:'振动',color:'#f68088'}],
  controls:[range('delta','温升 ΔT',1,20,1,10,'K'),
    mode('gas','分子结构',[['n2','氮气 · 双原子'],['he','氦气 · 单原子'],['co2','二氧化碳 · 直线形'],['h2o','水蒸气 · 折线形']]),
    mode('active','有效运动',[['rigid','平动和可用转动'],['all','全部充分激发'],['translate','仅平动']]),
    range('amount','物质的量',.25,2,.25,1,'mol',2),range('wall','空容器热容',0,20,1,10,'J/K')],
  calculate:calorimetry,
  read:(v,s)=>[row('气体净吸热',joules(s.heat),true),row('电热输入',joules(s.input)),row('容器吸热',joules(s.container)),
    row('有效二次项数',String(s.terms)),row('有效振动模式',s.vib+' / '+s.molecule.vibration),
    row('摩尔定容热容',s.cv.toFixed(2)+' J/(mol·K)'),
    row('平动吸热',joules(s.translation)),row('转动吸热',joules(s.rotation)),row('振动吸热',joules(s.vibration))],
  chart:{title:'电热输入与气体吸热',xTicks:[0,5,10,15,20],yTicks:[0,150,300,450,600],
    xLabel:'温升 ΔT / K',yLabel:'热量 / J',legend:['加热器输入','气体净吸热'],note:'两直线的斜率差等于空容器热容。气体直线的斜率除以物质的量，才是摩尔定容热容。'},
  presets:[['单原子',{...ideal,gas:'he',active:'translate'}],['刚性双原子',{...ideal,gas:'n2',active:'rigid'}],
    ['双原子振动',{...ideal,gas:'n2',active:'all'}],['直线三原子',{...ideal,gas:'co2',active:'all'}]],
  labels:['二次项数','Cᵥ,ₘ / R','吸热 / J'],equation:'Q气 = ½ f nR ΔT',hint:'拖动旋钮改变温升',
  slider:{max:19,step:1,title:'温升',move:x=>({delta:x+1})},
  action:['换气体',v=>{const names=Object.keys(species);return {gas:names[(names.indexOf(v.gas)+1)%names.length]}}],
  dial:(v,s)=>({indicators:[s.terms,(s.terms/2).toFixed(1),s.heat.toFixed(1)],detail:s.molecule.label+' · '+v.amount+' mol',
    offset:v.delta-1,position:'升温 '+v.delta+' K',x:v.delta,cursor:joules(s.heat),ceiling:Math.ceil((s.capacity+v.wall)/5)*100,
    curves:[d=>(s.capacity+v.wall)*d,d=>s.capacity*d]}),
  create(b){
    const {T,mesh,cylinder,ring,box,group,display,brass,steel,dark,chrome,glass,enamel,bolt,support}=b
    const cx=-.682,y=.193
    const cell=group('刚性量热筒')
    cell.position.set(cx,y,0)
    cylinder(1.253,1.946,0,0,0,glass,'y',cell,80)
    for(const s of [-1,1]){
      cylinder(1.326,.13,0,s*1.035,0,enamel,'y',cell,80)
      ring(1.267,.029,0,s*.969,0,chrome,'y',cell)
      ring(1.26,.026,0,s*1.106,0,brass,'y',cell)
      for(const u of [-1,1]){
        cylinder(.037,2.136,s*1.188,0,u*.54,chrome,'y',cell)
        for(const v of [-1,1])cylinder(.074,.046,s*1.187,v*1.124,u*.54,brass,'y',cell,6)
      }
    }
    for(const side of [-1,1]){
      cylinder(.127,.099,side*.54,1.158,0,dark,'y',cell)
      cylinder(.066,.186,side*.54,1.231,0,brass,'y',cell)
      support(cx+side*.93,-.914,0,.137)
    }
    const backdrop=mesh(new T.CylinderGeometry(1.232,1.232,1.915,54,1,true,.563*Math.PI,.874*Math.PI),b.paint(0x1b4148),0,0,0,cell)
    backdrop.material.side=T.DoubleSide
    const coil=[]
    for(let i=0;i<=228;i++){
      const a=i*Math.PI/19
      coil.push(new T.Vector3(.887*Math.cos(a),-.943+i*.00098,.887*Math.sin(a)))
    }
    const wire=new T.MeshStandardMaterial({color:0xff762b,emissive:0xfa4616})
    mesh(new T.TubeGeometry(new T.CatmullRomCurve3(coil),246,.021,9,false),wire,0,0,0,cell)
    const model=group('放大分子',cell)
    const materials={n:b.paint(0x21b9fa),o:b.paint(0xf04434),c:b.paint(0x475771),h:b.paint(0xfdfaf4),he:b.paint(0x38d8cb)}
    const atoms=Array.from({length:3},()=>mesh(new T.SphereGeometry(1,40,24),materials.n,0,0,0,model))
    const bonds=Array.from({length:2},()=>cylinder(.053,1,0,0,0,chrome,'y',model))
    const vec=new T.Vector3(),axis=new T.Vector3(0,1,0)
    function bond(i,j,k){
      const start=atoms[j].position,end=atoms[k].position
      const tube=bonds[i]
      tube.position.lerpVectors(start,end,.5)
      vec.subVectors(end,start)
      tube.scale.y=vec.length()
      tube.quaternion.setFromUnitVectors(axis,vec.normalize())
    }
    const x=1.48
    support(x,-1.125,0,.201)
    box(1.449,2.42,1.262,x,.053,-.057,enamel)
    for(const d of [-1,1])for(const e of [-1,1])bolt(x+.646*d,.054+e*1.119,.598)
    const meter=display(x,.789,.786,1.104,.419)
    const terms=gauge(b,x,-.004,.791,1.177,.77)
    const knob=dialKnob(b,x,-.757,.628)
    marks(b,'ΔT',x-.397,-.743,.601,.243,.153)
    const tag=display(cx,-1.079,1.055,1.542,.301)
    box(1.699,.339,.989,cx,-1.097,.398,steel)
    let s,time=0
    return {
      connect(api){
        api.instrument({name:'加热调节轮',object:knob,key:'delta',pixels:()=>api.canvas.clientWidth*.32,hint:'拖动改变定容温升'})
        api.instrument({name:'分子',object:model,hint:'依次改变分子结构',onClick:()=>api.applyValues(experiment.action[1](api.getValues()))})
      },
      set(v,state){
        s=state
        const elements={he:['he'],n2:['n','n'],co2:['c','o','o'],h2o:['o','h','h']}[v.gas]
        atoms.forEach((a,i)=>{
          const e=elements[i]
          a.visible=!!e
          if(!e)return
          a.material=materials[e];a.scale.setScalar({he:.323,n:.254,o:.219,c:.224,h:.164}[e])
        })
        bonds.forEach((line,i)=>{line.visible=elements.length>i+1})
        wire.emissiveIntensity=v.delta*.106
        knob.rotation.z=(8-v.delta)*.264
        meter('净吸热 / J',s.heat.toFixed(1))
        tag(s.molecule.label+'  ·  '+v.amount+' mol','ΔT = '+v.delta+' K')
        terms('有效二次项',(c,w,h)=>{
          const colors=['#65d5ed','#ffb758','#f68088']
          const labels=['平动','转动','振动']
          ;[3,s.rot,2*s.vib].forEach((n,i)=>{
            c.fillStyle=colors[i];c.font='600 '+h*.244+'px system-ui'
            c.fillText(labels[i],w*.124,h*(i+.5)/3,w*.245)
            for(let k=0;k<n;k++)c.fillRect(w*(.292+.087*k),h*(i+.18)/3,w*.071,h*.208)
          })
        },'Cᵥ,ₘ = '+(s.terms/2).toFixed(1)+' R')
      },
      frame(dt,t,v){
        time+=dt
        const a=time,amp=s.vib?.064:0
        // The molecular centre follows a bounded path. Internal displacements
        // are mass-centred so free flight and bond motion can be distinguished.
        const triangle=x=>2*Math.abs(2*(x-Math.floor(x+.5)))-1
        const extent=v.gas==='he'?.421:.098
        model.position.set((extent+.128)*triangle(.225*a+.163),.106+extent*triangle(.132*a+.281),.075+.161*triangle(.265*a))
        model.rotation.set(s.rot?.393*Math.sin(a*.74):0,s.rot?.616*Math.sin(a*.842):0,s.rot?.756*a:.27)
        if(v.gas==='he')atoms[0].position.set(0,0,0)
        if(v.gas==='n2'){
          const d=.344+amp*Math.sin(6.58*a)
          atoms[0].position.set(-d,0,0);atoms[1].position.set(d,0,0)
          bond(0,0,1)
        }
        if(v.gas==='co2'){
          const d=.479+amp*Math.sin(6.52*a),dx=.46*amp*Math.sin(8.3*a),dy=.61*amp*Math.cos(4.36*a),dz=.61*amp*Math.sin(4.36*a)
          atoms[0].position.set(-8*dx/3,-8*dy/3,-8*dz/3)
          atoms[1].position.set(-d+dx,dy,dz);atoms[2].position.set(d+dx,dy,dz)
          bond(0,0,1);bond(1,0,2)
        }
        if(v.gas==='h2o'){
          const h=52.25*Math.PI/180+amp*2.15*Math.sin(5.2*a)
          const r=.515+amp*Math.sin(8.1*a),dr=amp*.54*Math.sin(9.7*a)
          const dx=-2*dr*Math.sin(h)/18,dy=-2*r*Math.cos(h)/18
          atoms[0].position.set(dx,dy,0)
          for(const side of [-1,1]){
            const i=side<0?1:2
            atoms[i].position.set(dx+side*(r+side*dr)*Math.sin(h),dy+(r+side*dr)*Math.cos(h),0)
            bond(i-1,0,i)
          }
        }
      },
      reset(){time=0},
    }
  },
})
export default experiment
export const showFallback=element=>fallback(element,experiment)
