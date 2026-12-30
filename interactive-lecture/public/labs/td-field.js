import { setup, fallback, range, row, mode, signed } from './td-instruments.js'
import { particles, randomSequence } from './td-gas-bench.js'
import { R } from './td-speed-distribution.js'
import { glow, pct, dialKnob, marks } from './td-kinetics.js'

const g=9.81,height=8000,radius=.4
const N=432,random=randomSequence(769320)
const points=Array.from({length:N},()=>[random(),random(),random()*2*Math.PI])
// Uniform-volume elements are proportional to dz in the column and d(r²) in the rotor.
export const fieldQuantile=(a,q)=>Math.abs(a)<1e-10?q:Math.log1p(Math.expm1(a)*q)/a
export const fieldFraction=(a,x)=>Math.abs(a)<1e-10?x:Math.expm1(a*x)/Math.expm1(a)
export function fieldReadings({temperature,mass,percent,rim,field,axis}) {
  const M=Number(mass)/1000,x=percent/100,H=R*temperature/(M*g),a=-height/H,b=M*rim*rim/(2*R*temperature)
  const column=Math.exp(a*x),rotor=Math.exp(b*x*x)
  const vertical=field==='column'
  return {H,a,b,x,omega:rim/radius,column,rotor,vertical,
    ratio:vertical?column:rotor,ordinate:vertical?a*x:b*x*x,
    u:vertical||axis==='radius'?x:x*x,
    fraction:vertical?fieldFraction(a,x):fieldFraction(b,x*x),
    enrichment:Math.exp(.012*rim*rim*x*x/(2*R*temperature))}
}
const toggle=v=>({field:v.field==='column'?'rotor':'column'})
const experiment=setup({
  id:'td-field',title:'等温气柱与旋转气筒',
  camera:{position:[2.4,3.05,8.52],target:[0,-.15,0],zoom:1.35,framingAspect:1.13},
  task:'取氮气，沿气柱从底部到中点再到顶部读数，反求标高。切到转筒，沿半径重复读数。比较用半径和半径平方作横坐标的两条曲线。',
  model:'两台装置装有相同温度和摩尔质量的理想气体，分别达到平衡。左侧高 8 km，g = 9.81 m/s²。右侧筒半径 0.40 m，比较同一高度，匀速共转，动画慢放筒体和整体运动。微粒表示一张平衡快照，密度读数来自解析分布。累计粒子占比按等截面高度或环带体积 2πr dr 积分。富集比指氩与氮的密度之比相对轴心增大的倍数。',
  legend:[{label:'等温气柱',color:'#63cfff'},{label:'旋转气筒',color:'#ff9d68'},{label:'取样位置',color:'#ffcf50'}],
  controls:[range('percent','相对高度或半径',0,100,1,50,'%'),
    mode('field','当前读数',[['column','重力场 · 气柱'],['rotor','旋转系 · 气筒']]),
    mode('mass','气体',[['28','氮气 · 28 g/mol'],['32','氧气 · 32 g/mol'],['40','氩气 · 40 g/mol']]),
    range('temperature','共同温度',250,500,5,300,'K'),range('rim','筒缘线速度',0,450,10,400,'m/s'),
    mode('axis','转筒曲线横坐标',[['potential','半径平方比 (r/R)²'],['radius','半径比 r/R']])],
  calculate:fieldReadings,
  read:(v,s)=>[row(s.vertical?'n(z) / n(0)':'n(r) / n(0)',s.ratio.toFixed(4),true),
    row(s.vertical?'高度':'距轴距离',s.vertical?(s.x*8).toFixed(2)+' km':(s.x*40).toFixed(1)+' cm'),
    row('对数密度比',signed(s.ordinate,4)),row(s.vertical?'探头以下粒子占比':'探头以内粒子占比',pct(s.fraction,2)),
    row('气柱标高 H',(s.H/1000).toFixed(3)+' km'),row('转筒角速度',s.omega.toFixed(0)+' rad/s'),
    row('筒缘参数 b',s.b.toFixed(4)),row('氩 / 氮径向富集比',s.enrichment.toFixed(4)),
    row('气柱顶部 / 底部',Math.exp(s.a).toFixed(4)),row('筒壁 / 轴心',Math.exp(s.b).toFixed(4))],
  chart:{title:'两种外场下的对数密度',xTicks:[0,25,50,75,100],yTicks:[-2,-1,0,1,2],
    xLabel:'相对坐标 / %',yLabel:'ln(n/n₀)',legend:['气柱 · z/Z','转筒 · 所选横坐标'],note:'气柱以相对高度作图。将转筒横坐标改成半径平方比，检查直线的斜率。竖线跟随当前装置。'},
  presets:[['起点',{percent:0}],['柱中点',{percent:50,field:'column'}],['端点',{percent:100}],['筒中点',{percent:50,field:'rotor'}]],
  labels:['气柱 n/n₀','转筒 n/n₀','当前 ln 比'],equation:'ln(n/n₀) = −Δεₚ / kT',hint:'上下拖动取样环或左右拖动探头',
  slider:{max:100,step:1,title:'相对高度或半径',move:p=>({percent:p})},action:['换装置',toggle],
  dial:(v,s)=>({indicators:[s.column.toFixed(3),s.rotor.toFixed(3),signed(s.ordinate,3)],
    detail:s.vertical?'气柱 · '+(8*s.x).toFixed(2)+' km':'转筒 · '+(40*s.x).toFixed(1)+' cm',
    offset:v.percent,position:v.percent+'%',x:100*s.u,cursor:(s.vertical?'柱 ':'筒 ')+signed(s.ordinate,3),
    curves:[x=>s.a*x/100,x=>s.b*(v.axis==='radius'?(x/100)**2:x/100)]}),
  create(b){
    const {T,box,cylinder,ring,group,chrome,enamel,glass,steel,dark,brass,support,display,scale,bolt}=b
    const x=-1.208,cx=1.005,bottom=-.884,top=1.269,R=.979
    const amber=new T.MeshBasicMaterial({color:0xffbf2e})
    const col=group('等温气柱')
    col.position.x=x
    cylinder(.669,top-bottom,0,(top+bottom)/2,0,glass,'y',col,72)
    const layer=particles(T,col,N,.028,0x219fc5)
    for(const y of [top+.065,bottom-.065]){
      cylinder(.763,.129,0,y,0,enamel,'y',col)
      ring(.742,.025,0,y,0,chrome,'y',col)
      cylinder(.393,.087,0,y+.086,0,steel,'y',col)
    }
    for(const z of [-.4,.4])for(const d of [-1,1])cylinder(.025,2.328,.655*d,.193,z,chrome,'y',col)
    scale(-.866,(top+bottom)/2,.408,.239,(top-bottom)/.892,['0','2','4','6','8'],4,col)
    marks(b,'km',-.864,1.507,.426,.249,.132,col)
    const probe=group('气柱取样环',col)
    const loop=ring(.709,.027,0,0,0,amber,'y',probe)
    cylinder(.673,.023,0,0,0,glow(b,0xefd142,.22),'y',probe)
    box(.449,.059,.077,-.603,0,.459,brass,probe)
    cylinder(.098,.16,0,0,.742,brass,'z',probe)
    const rotor=group('水平转筒')
    rotor.position.set(cx,.131,0)
    const rotating=group('共转气体',rotor)
    const orange=particles(T,rotating,N,.029,0xf47639)
    cylinder(.309,.731,cx,-.608,0,steel)
    cylinder(.414,.146,cx,-.833,0,brass)
    cylinder(R,.873,0,0,0,glass,'y',rotating,80)
    for(const side of [-1,1]){
      const y=side*.478
      cylinder(R+.053,.091,0,y,0,side<0?enamel:glass,'y',rotating,80)
      ring(R,.047,0,y,0,chrome,'y',rotating)
      ring(R-.065,.021,0,y,0,brass,'y',rotating)
    }
    for(let i=0;i<12;i++){
      const a=2*Math.PI*i/12,px=R*Math.cos(a),pz=R*Math.sin(a)
      if(i%3===0)cylinder(.017,.933,px,0,pz,steel,'y',rotating)
      cylinder(.026,.026,px,.531,pz,i===0?amber:steel,'y',rotating,6)
    }
    cylinder(.037,1.119,0,0,0,chrome,'y',rotor)
    cylinder(.021,1.409,.42,.706,0,chrome,'x',rotor)
    cylinder(.033,.349,-.243,.683,0,steel,'y',rotor)
    scale(.489,.906,.084,1.097,.166,['0','10','20','30','40'],5,rotor)
    marks(b,'cm',-.287,.911,.089,.266,.14,rotor)
    const radial=group('径向探头',rotor)
    const needle=cylinder(.027,.668,0,.406,.036,brass,'y',radial)
    cylinder(.076,.114,0,.713,0,brass,'y',radial)
    cylinder(.083,.051,0,.064,.036,amber,'y',radial)
    const mark=ring(1,.013,0,.044,0,amber,'y',rotor)
    mark.scale.setScalar(.5)
    box(1.47,.19,.438,cx,1.448,-.096,enamel)
    for(const m of [-.597,.597]){
      cylinder(.035,2.28,cx+m,.22,-.892,chrome)
      cylinder(.035,.806,cx+m,1.349,-.49,chrome,'z')
    }
    const speed=display(cx,1.369,.164,1.26,.359)
    box(4.461,.518,1.883,.014,-1.168,-.119,enamel)
    const read1=display(x,-1.172,.981,1.08,.381)
    const read2=display(cx,-1.172,.981,1.08,.381)
    const wheel=dialKnob(b,-.095,-1.172,.826)
    for(const d of [-1,1]){
      for(const z of [-.621,.53])support(d*1.757,-1.35,z)
      bolt(d*2.12,-1.167,.845)
    }
    return {
      connect(api){
        api.instrument({name:'气柱取样环',object:probe,key:'percent',axis:[0,1,0],pixels:()=>api.canvas.clientHeight*.33,hint:'沿气柱上下移动取样面'})
        api.instrument({name:'转筒探头',object:radial,key:'percent',axis:[1,0,0],pixels:()=>api.canvas.clientWidth*.21,hint:'从轴心向筒壁移动探针'})
        api.instrument({name:'调速钮',object:wheel,key:'rim',pixels:()=>api.canvas.clientWidth*.35,hint:'调节转筒边缘线速度'})
      },
      set(v,s){
        points.forEach(([u,w,a],i)=>{
          const r=.627*Math.sqrt(w)
          layer.put(i,r*Math.cos(a),bottom+(top-bottom)*fieldQuantile(s.a,u),r*Math.sin(a))
          const rho=R*Math.sqrt(fieldQuantile(s.b,w))
          orange.put(i,rho*Math.cos(a),.842*(u-.5),rho*Math.sin(a))
        })
        layer.finish();orange.finish()
        wheel.rotation.z=1.97-v.rim*.009
        probe.position.y=bottom+(top-bottom)*s.x
        loop.material=s.vertical?amber:brass
        radial.position.x=R*s.x
        needle.material=s.vertical?brass:amber
        mark.visible=s.x>0;mark.scale.setScalar(R*s.x)
        read1((s.vertical?'● ':'')+'气柱 n / n₀',s.column.toFixed(3))
        read2((s.vertical?'':'● ')+'转筒 n / n₀',s.rotor.toFixed(3))
        speed('筒缘 / (m/s)',String(v.rim))
      },
      frame(dt,t,v){
        if(!v.rim)return false
        rotating.rotation.y+=dt*v.rim*.0021
      },
      reset(){rotating.rotation.y=0},
    }
  },
})
export default experiment
export function arrange(preset) {
  if(preset!=='rotor')return experiment
  return {...experiment,controls:experiment.controls.map(c=>c.key==='field'?{...c,value:'rotor'}:c)}
}
export const showFallback=(element,preset)=>fallback(element,arrange(preset))
