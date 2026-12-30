import {setup,fallback,range,mode,row} from './td-instruments.js'
import {dialKnob,glow,marks,pct,gauge} from './td-kinetics.js'
import {randomSequence,particles,scientific} from './td-gas-bench.js'
import {tube,lit,bead,roundOff,segment} from './td-transport-bench.js'

export function angularSurvival(kn){
  // Diffuse emission: flux-weighted polar cosine has density 2μ.
  // Midpoint quadrature avoids the removable end-point at μ = 0.
  let sum=0
  for(let j=0;j<384;j++){
    const mu=(j+.5)/384
    sum+=2*mu*Math.exp(-1/(kn*mu))
  }
  return sum/384
}
const gasCoefficient=.060 // W/Pa, for this calibrated vessel only
export function dewarState({logPressure,gap,support,shield}) {
  const pressure=10**logPressure,lambda=7000/pressure,kn=Number((lambda/Number(gap)).toPrecision(12))
  const normal=Math.exp(-1/kn),diffuse=angularSurvival(kn)
  const solid=support==='long'?.125:.25,radiation=shield==='on'?.075:.15
  const free=kn>=10,gas=free ? gasCoefficient*pressure : null
  const floor=solid+radiation,total=free?gas+floor:null
  const region=free?'自由分子估算':kn<.01?'体相为主':kn<.1?'近壁修正':'过渡区'
  return {pressure,lambda,kn,normal,diffuse,gas,solid,radiation,floor,total,free,region,
    warming:free?total*3600/4200:null}
}
const pressure=p=>p>=1000?Number((p/1000).toPrecision(3))+' kPa':Number(p.toPrecision(3))+' Pa'
const short=x=>x<.001||x>=1000?scientific(x,2):String(Number(x.toPrecision(3)))
const watts=x=>x===null?'暂不外推':x.toFixed(3)+' W'
const reference={logPressure:4,gap:'7',support:'normal',shield:'off'}
const toggle=v=>({gap:v.gap==='7'?'70':'7'})
const changeLeg=v=>({support:v.support==='normal'?'long':'normal'})
const changeScreen=v=>({shield:v.shield==='off'?'on':'off'})
const pump=v=>({logPressure:roundOff(Math.max(-1,v.logPressure-1))})
const specification={
  id:'td-dewar',title:'真空夹层与杜瓦瓶',
  camera:{position:[2.046,1.765,8.94],target:[0,-.109,0],zoom:1.38,framingAspect:1.08},
  task:'先比较同压的两条缝。再选「10 Pa」，逐次抽气到 1 Pa 和 0.1 Pa，记录总热漏。回到 1 Pa 只改支撑或辐射屏，比较哪一种改变更有效。',
  model:'夹层局部近似平行板，剖面间距放大。100 kPa 时 λ 取 70 nm，恒温下 λp 不变。曲线给正入射的直达比例，另算漫发射角平均。分子小球仅示意疏密，橙色波纹示意辐射。Kn ≥ 10 才按本装置低压标定 Q̇g ≈ 0.060p（p 用 Pa）估算。固定温差，支撑路径加倍或增设一层相同发射率屏各自减半对应热漏，忽略通道间耦合。总热容 4200 J/K，无相变。',
  legend:[{label:'残余气体',color:'#6be9ff'},{label:'固体支撑',color:'#fee08c'},{label:'辐射',color:'#ff8156'}],
  controls:[range('logPressure','压强档 lg(p/Pa)',-1,5,.05,4,'',2),mode('gap','夹层宽度 L',[['7','7 μm'],['70','70 μm']]),
    mode('support','支撑导热路径',[['normal','2 mm'],['long','4 mm · 加倍']]),
    mode('shield','中间辐射屏',[['off','无屏'],['on','加一层反射屏']])],
  calculate:dewarState,
  read:(v,s)=>[row('克努森数 Kn',short(s.kn),true),row('压强 p',pressure(s.pressure)),row('平均自由程',short(s.lambda)+' μm'),
    row('适用范围',s.region),row('正入射直达比例',pct(s.normal,3)),row('漫发射直达比例',pct(s.diffuse,3)),
    row('残余气体',watts(s.gas)),row('固体支撑',watts(s.solid)),row('辐射热漏',watts(s.radiation)),
    row('总热漏',watts(s.total)),row('低压极限',watts(s.floor)),row('一小时温升',s.free?s.warming.toFixed(3)+' K':'暂不外推')],
  chart:{title:'正入射无碰撞比例',xTicks:[-1,0,1,2,3,4,5],yTicks:[0,25,50,75,100],xLabel:'压强档 lg(p/Pa)',yLabel:'直达比例 / %',
    legend:['7 μm 夹层','70 μm 夹层'],note:'横轴每向左一格，压强降到十分之一。两缝在 pL 相同时直达比例相同。Kn ≥ 10 才显示低压热漏估计。'},
  labels:['压强','克努森数','总热漏 / W'],equation:'Kn = λ/L · Q̇ = Q̇g + Q̇s + Q̇r',hint:'转动抽气轮降压，点击内胆调间隙',
  presets:[['窄缝',reference],['宽缝',{...reference,gap:'70'}],['10 Pa',{...reference,logPressure:1}],['1 Pa',{...reference,logPressure:0}]],
  slider:{max:6,step:.05,title:'压强对数档位',move:x=>({logPressure:roundOff(x-1)})},action:['降一档',pump],
  dial:(v,s)=>({indicators:[pressure(s.pressure),short(s.kn),s.free?s.total.toFixed(3):'—'],offset:roundOff(v.logPressure+1),
    position:'p = '+pressure(s.pressure),detail:s.region+' · '+v.gap+' μm',x:v.logPressure,cursor:pct(s.normal,2),
    curves:[7,70].map(L=>x=>100*Math.exp(-L*10**x/7000))}),
  create(b){
    const {T,group,mesh,box,cylinder,ring,chrome,steel,brass,dark,enamel,support,display,glass,bolt}=b
    const cx=-.761,body=group('杜瓦瓶剖面')
    body.position.x=cx
    const vessel=group('冷端内胆',body)
    const screen=group('可拆卸辐射屏',body)
    const blue=b.paint(0x24789c)
    const cut=Math.PI*.35
    function shell(r,h,y,mat,g,phi=cut){
      const material=mat.clone()
      material.side=T.DoubleSide
      const surface=mesh(new T.CylinderGeometry(r,r,h,92,1,true,phi,2*Math.PI-2*phi),material,0,y,0,g)
      for(const d of [-1,1])cylinder(.018,h,d*r*Math.sin(phi),y,r*Math.cos(phi),chrome,'y',g)
      return surface
    }
    for(const d of [-1,1]){
      support(cx+d*.731,-1.139,0,.121)
      cylinder(.087,2.245,1.125*d,-.116,-.168,steel,'y',body)
      cylinder(.122,.221,1.125*d,1.012,-.168,brass,'y',body)
    }
    cylinder(1.199,.147,0,-1.194,0,enamel,'y',body)
    ring(1.163,.041,0,-1.136,0,brass,'y',body)
    shell(1.083,2.203,-.003,steel,body)
    shell(1.04,2.192,-.004,glass,body)
    ring(1.073,.046,0,1.097,0,chrome,'y',body)
    ring(1.076,.043,0,-1.093,0,chrome,'y',body)
    cylinder(1.091,.108,0,1.166,0,enamel,'y',body)
    cylinder(.518,.094,0,1.252,0,brass,'y',body)
    cylinder(.416,.113,0,1.341,0,dark,'y',body)
    for(let i=0;i<6;i++)bolt(-.785+.313*i,-1.203,Math.sqrt(1.2**2-(-.785+.313*i)**2),body)
    shell(.672,1.676,.028,chrome,vessel,.68)
    cylinder(.665,.089,0,-.842,0,blue,'y',vessel)
    cylinder(.625,1.185,0,-.213,0,b.paint(0x176893),'y',vessel)
    cylinder(.627,.031,0,.384,0,lit(b,0x69dcee),'y',vessel,72)
    ring(.674,.043,0,.854,0,brass,'y',vessel)
    ring(.666,.032,0,-.866,0,chrome,'y',vessel)
    cylinder(.617,.241,0,.986,0,dark,'y',vessel)
    marks(b,'冷端',0,-.232,.675,.592,.207,vessel)
    shell(.878,1.903,.016,brass,screen,.84)
    for(const side of [-1,1])ring(.878,.021,0,.016+side*.952,0,brass,'y',screen)
    const feet=group('隔热支撑',body),zigzag=group('折返支撑',body)
    for(let i=0;i<5;i++){
      const phi=i*2*Math.PI/5,x=.485*Math.sin(phi),z=.485*Math.cos(phi)
      cylinder(.055,.25,x,-1.003,z,brass,'y',feet)
      tube(b,[[x,-1.124,z],[x-.102,-1.069,z],[x+.098,-.954,z],[x,-.886,z]],brass,.037,zigzag)
    }
    tube(b,[[.229,.799,-.312],[.532,.813,-.312],[.792,1.176,-.312],[1.296,1.235,-.167],[1.355,1.05,0]],brass,.066)
    const x=1.332
    support(x,-1.183,0,.165)
    box(1.612,2.39,1.118,x,-.073,0,enamel)
    for(const d of [-1,1])for(const side of [-1,1])bolt(x+.722*d,-.073+side*1.107,.568)
    const pressureDial=display(x,.727,.743,1.257,.422)
    const chart=gauge(b,x,-.008,.673,1.331,.707)
    const wheel=dialKnob(b,x-.369,-.808,.618)
    const valve=bead(b,.122,0xe15d37)
    valve.position.set(x+.382,-.802,.687)
    ring(.144,.026,x+.382,-.803,.618,chrome)
    marks(b,'调压',x-.369,-1.118,.582,.417,.141)
    marks(b,'屏蔽',x+.382,-1.118,.582,.417,.141)
    const draw=randomSequence(37526),n=116,gas=particles(T,body,n,.022,0x67eeff)
    const cells=Array.from({length:n},()=>({a:(draw()-.5)*2.784,t:draw(),y:1.663*draw()-.793,s:.211+.66*draw()}))
    const waves=Array.from({length:3},(_,i)=>{
      const side=i===1?-1:1
      const g=group('辐射传能',body)
      g.position.set(side*.981,.63-i*.574,.455)
      const mat=lit(b,0xff7b39)
      const hop=Array.from({length:15},()=>segment(b,.011,mat,g))
      return {g,hop,side}
    })
    let fraction=1,radius=.673,elapsed=0,shield=false
    function animate(dt){
      elapsed+=dt
      const count=Math.round(fraction*n)
      for(let i=0;i<count;i++){
        const c=cells[i],u=(elapsed*c.s+c.t)%1
        const a=c.a+.11*Math.sin(elapsed+c.s*22),r=radius+.035+(.956-radius)*(1-Math.abs(2*u-1))
        gas.put(i,r*Math.sin(a),c.y+.044*Math.cos(9*u*Math.PI+c.a),r*Math.cos(a))
      }
      gas.finish(count)
      for(const {g,hop,side} of waves){
        const path=j=>[-side*(1.047-radius*.73)*j/15,.034*Math.sin(j*1.18-elapsed*5),0]
        g.scale.x=shield?.48:1
        for(let j=0;j<15;j++)hop[j](path(j),path(j+1))
      }
    }
    return {
      connect(api){
        api.instrument({name:'抽气旋钮',object:wheel,key:'logPressure',hint:'向左降压，向右升压',pixels:()=>api.canvas.clientWidth*.346})
        api.instrument({name:'冷端内胆',object:vessel,hint:'切换夹层宽度',onClick:()=>api.applyValues(toggle(api.getValues()))})
        api.instrument({name:'反射屏开关',object:valve,hint:'放入或取出辐射屏',onClick:()=>api.applyValues(changeScreen(api.getValues()))})
        for(const part of [feet,zigzag])api.instrument({name:'支撑',object:part,hint:'改变支撑路径',onClick:()=>api.applyValues(changeLeg(api.getValues()))})
      },
      set(v,s){
        vessel.scale.x=vessel.scale.z=v.gap==='7'?1.129:.82
        radius=.672*vessel.scale.x
        fraction=.035+.965*(v.logPressure+1)/6
        screen.visible=shield=v.shield==='on'
        valve.material.color.setHex(shield?0x18df91:0xe15d37)
        valve.material.emissive.copy(valve.material.color)
        zigzag.visible=v.support==='long'
        feet.visible=!zigzag.visible
        wheel.rotation.z=-(v.logPressure-1)*1.125
        pressureDial('夹层压强',pressure(s.pressure))
        // The narrow gap remains in the calibrated regime up to 100 Pa.
        // Keep the same scale on all three channels, including above 10 Pa.
        const fullScale=s.gas>.6?6:.6
        chart(s.free?'总热漏 '+s.total.toFixed(3)+' W':'Kn = '+short(s.kn),(c,w,h)=>{
          const x=[s.gas,s.solid,s.radiation]
          for(const [j,color] of ['#71e5fb','#ffdb7d','#ff8659'].entries()){
            c.fillStyle=color
            c.fillRect(0,h*j/3,w*(x[j]??0)/fullScale,h*.215)
            if(!s.free&&j===0){
              c.font='500 '+h*.264+'px system-ui'
              c.fillText('气体项待定',w*.433,h*.094,w*.81)
            }
          }
        },'气体·支撑·辐射  满量程 '+fullScale+' W')
        animate(0)
      },
      frame:animate,reset(){elapsed=0},
    }
  },
}
const experiment=setup(specification)
// In the low-pressure calibration both gaps satisfy Kn ≥ 10 over the
// full control range. Linear p shows the intercept without a log transform.
const low={...reference,logPressure:1}
const calorimeter=setup({
  ...specification,
  task:'选 10 Pa、1 Pa 和 0.1 Pa，读总热漏。延长支撑或加一层反射屏，观察热漏曲线的截距和斜率分别怎样变。',
  model:specification.model+' 本次只在 0.1 至 10 Pa 标定，压强刻度按对数调节，读图横轴为线性压强。零压截距由测量外推。',
  controls:specification.controls.map(c=>c.key==='logPressure'?{...c,max:1,value:1}:c),
  presets:[['10 Pa',low],['1 Pa',{...low,logPressure:0}],['0.1 Pa',{...low,logPressure:-1}],['长支撑',{...low,logPressure:0,support:'long'}]],
  slider:{...specification.slider,max:2},
  chart:{title:'低压热漏标定',xTicks:[0,2,4,6,8,10],yTicks:[0,.25,.5,.75,1],xLabel:'压强 p / Pa',yLabel:'热流率 / W',
    legend:['总热漏','残余气体'],note:'两条线的间距等于支撑导热与辐射之和。把总热漏直线外推至零压，检验这个截距。'},
  dial(v,s){
    return {...specification.dial(v,s),x:s.pressure,cursor:watts(s.total),curves:[p=>gasCoefficient*p+s.floor,p=>gasCoefficient*p]}
  },
})
export function arrange(preset){
  return preset==='leak'?calorimeter:experiment
}
export default experiment
export const showFallback=(element,preset)=>fallback(element,arrange(preset))

