import {setup,range,row,fallback} from './td-instruments.js'
import {camera,keys,move,tap,base,consoleBox} from './td-first-law-bench.js'
import {marks,glow} from './td-kinetics.js'
import {randomSequence} from './td-gas-bench.js'
import {tube,lit} from './td-transport-bench.js'
import {scalar,signed,ball,skin,linspace,moduleMeter,sockets,plateArrow,windowFrame} from './td-phase-bench.js'

// Local approximation used by the lesson's dew-point plot. All pressures here
// are partial pressures (kPa), except in the separate submerged bubble model.
export const saturation=t=>2.064*Math.exp(44000/8.314*(1/291.15-1/(273.15+t)))
function plate(t,d){
  return {t,diff:t-d,excess:saturation(d)-saturation(t),wet:t<d,
    condition:t<d?'利于凝露':t===d?'平面饱和':'未饱和'}
}
export const dewState=({a,b,dew})=>({a:plate(a,dew),b:plate(b,dew),p:saturation(dew)})
export function nucleusState({excess,radius}) {
  const length=2*.072*18e-6/(8.314*300)*1e9
  const critical=length/Math.log1p(excess/100)
  const x=radius/critical
  const barrier=4*Math.PI*.072*(critical*1e-9)**2/3
  const energy=3*x*x-2*x*x*x
  return {critical,x,length,barrier,energy,rate:Math.abs(x-1)<1e-9?'峰顶':x>1?'倾向长大':'倾向缩小'}
}
export function boilingState({depth,radius,delta}){
  const hydro=98*depth,available=delta-hydro,laplace=120000/radius
  const margin=available-laplace,critical=available>0?120000/available:null
  return {hydro,available,laplace,margin,critical,state:Math.abs(margin)<1e-7?'临界平衡':margin>0?'趋于长大':'趋于收缩'}
}
const swap=v=>({a:v.b,b:v.a})
const deg=n=>scalar(n,1)+' ℃'
const kpa=n=>scalar(n,3)+' kPa'
const dew=setup({
  id:'td-dew',title:'露点与双板凝结实验',camera,
  task:'同一水汽分压下，先让甲乙两板温度分处露点两侧，再交换温度。把两板调到同温，改变露点，看哪次预测能区分温差和材料的作用。',
  model:'教学示例。平液面，近室温，汽化热取 44 kJ/mol，以 18 ℃、2.064 kPa 锚定饱和压曲线。水滴只标识凝结有利，数量和尺寸不预测水量。温度计均测表面，露点由同一空气的水汽分压决定。',
  controls:[range('a','甲板温度',10,26,.1,17,'℃',1),range('b','乙板温度',10,26,.1,21,'℃',1),range('dew','空气露点',12,24,.1,19,'℃',1)],
  calculate:dewState,legend:keys('凝露条件','露点调节','温度探头'),labels:['甲减露点 / K','乙减露点 / K','水汽 / kPa'],
  equation:'pᵥ = pₛ(T露)',hint:'上下拖动两块板调温，点中央钮交换',
  presets:[['汇报示例',{a:17,b:21,dew:19}],['两板同温',{a:19,b:19}],['室内示例',{a:16,b:20,dew:18}],['都降温',{a:15,b:16,dew:19}]],
  slider:{title:'空气露点',max:12,step:.1,move:x=>({dew:+(12+x).toFixed(1)})},action:['交换板温',swap],
  chart:{title:'冷板与水汽分压',xLabel:'板温 / ℃',yLabel:'水汽分压 / kPa',xTicks:[10,14,18,22,26],yTicks:[0,1,2,3,4],
    legend:['平面饱和压','实际水汽分压'],note:'两板温度之间标黄。曲线上两标记分别取甲、乙的板温。竖线经过两线交点，表示露点。'},
  read:(v,s)=>[row('甲板',s.a.condition,true),row('乙板',s.b.condition),row('水汽分压',kpa(s.p)),row('甲板饱和压',kpa(saturation(v.a))),row('乙板饱和压',kpa(saturation(v.b))),row('甲板分压余量',signed(s.a.excess,3)+' kPa'),row('乙板分压余量',signed(s.b.excess,3)+' kPa'),row('露点',deg(v.dew))],
  dial:(v,s)=>({indicators:[signed(s.a.diff),signed(s.b.diff),scalar(s.p,3)],detail:'甲 '+s.a.condition+' · 乙 '+s.b.condition,
    position:'露点 '+deg(v.dew),offset:v.dew-12,x:v.dew,cursor:deg(v.dew),band:[Math.min(v.a,v.b),Math.max(v.a,v.b)],
    curves:[Object.assign(t=>saturation(t),{marker:v.a}),Object.assign(()=>s.p,{marker:v.b})]}),
  create(b){
    base(b,0,-1.303,.04,4.334,1.569)
    const rand=randomSequence(603)
    const readings=consoleBox(b,0,-1.039,.909,['甲板 / ℃','露点 / ℃','乙板 / ℃'])
    const centre=b.group('双板交换旋钮')
    b.knob(0,.093,.014,centre)
    b.box(.539,1.994,.42,0,.193,-.21,b.enamel)
    b.support(0,-.71,-.25,.158)
    const dewDisplay=b.screen(.476,.481,0,.68,.029)
    marks(b,'互换',0,-.288,.022,.448,.133)
    const tiles=[-1,1].map((d,i)=>{
      const x=1.185*d,y=.218
      windowFrame(b,x,y,-.139,1.318,1.922)
      b.support(x,-.671,-.27,.126)
      const porcelain=b.paint(0xdbebef)
      const face=b.box(1.27,1.88,.135,x,y,-.061,porcelain)
      const patch=b.group('凝露位置')
      const wet=skin(b,0x1298d8,.81)
      for(let j=0;j<9;j++)for(let k=0;k<6;k++){
        const r=.028+rand()*.058
        const p=ball(b,r,wet,x+(k-2.5)*.19+(rand()-.5)*.074,y+(j-4)*.184+(rand()-.5)*.052,.01,patch,16)
        p.scale.set(1,1.13,.79)
        ball(b,r*.196,lit(b,0xeaffff),p.position.x-.37*r,p.position.y+.54*r,.628*r+.013,patch,10)
      }
      const tip=ball(b,.086,b.paint(0xdf5828),x+d*.412,y-.638,.072)
      tube(b,[[tip.position.x,tip.position.y,.053],[x+d*.713,y-.845,.194],[x+d*.715,-1.004,.263],[x,-1.204,.21]],b.rubber,.023)
      const therm=b.cylinder(.035,1,x+d*.785,0,-.138,b.paint(0xd24b26))
      b.cylinder(.06,1.754,x+d*.785,.206,-.138,b.glass)
      ball(b,.084,therm.material,x+d*.785,-.674,-.138)
      marks(b,i?'乙 · 瓷砖':'甲 · 瓷砖',x,1.408,-.088,1.18,.212)
      return {object:[face,tip,therm],show(sample){
        patch.visible=sample.wet
        const t=(sample.t-10)/16
        porcelain.color.set(0x86c2e1).lerp(new b.T.Color(0xffe0b0),t)
        therm.scale.y=.065+1.645*t
        therm.position.y=-.674+therm.scale.y/2
      }}
    })
    return {connect(api){
      tiles.forEach((plate,i)=>move(api,plate.object,i?'b':'a',i?'乙板温度':'甲板温度','向上拖动升温',true))
      tap(api,centre,'交换板温','点击交换两板温度',swap)
    },set(v,s){
      tiles[0].show(s.a);tiles[1].show(s.b)
      ;[v.a,v.dew,v.b].forEach((t,i)=>readings[i](scalar(t,1)))
      dewDisplay('水汽 kPa',scalar(s.p,2))
      centre.rotation.z=(v.dew-18)*-.34
    }}
  },
})

const energy=x=>3*x*x-2*x*x*x
const jump=v=>({excess:v.excess>1?.8:1.4})
const nucleus=setup({
  id:'td-dew',title:'临界核与自由能势垒',camera,
  task:'保持胚滴半径 100 nm，逐步增加相对平液面的过饱和量。找出自由能斜率变号的位置，比较临界半径和自由能回到零时的半径。',
  model:'纯水球形核的经典毛细模型。T = 300 K，σ = 0.072 N/m，液体摩尔体积 18 cm³/mol，蒸气近似理想，忽略表面张力随尺度的改变。金环和蓝球用相同长度比例，轨道以 r* 和 ΔG* 为单位。趋势箭头不表示增长速度。',
  controls:[range('radius','胚滴半径',10,135,1,100,'nm',0),range('excess','过饱和量 (S − 1)',.8,1.4,.01,1,'%',2)],
  calculate:nucleusState,legend:keys('胚滴','临界半径','增长方向'),labels:['临界核 / nm','半径比','ΔG / ΔG*'],
  equation:'r* = 2σvₗ / (RT ln S)',hint:'拖动蓝球改半径，点金环换过饱和量',
  presets:[['小滴',{radius:70,excess:1}],['近峰',{radius:105,excess:1}],['大滴',{radius:125,excess:1}],['固定半径',{radius:100,excess:.8}]],
  slider:{title:'胚滴半径',max:125,step:1,move:q=>({radius:q+10})},action:['换环境',jump],
  chart:{title:'成核自由能',xLabel:'r / r*',yLabel:'ΔG / ΔG*',xTicks:[0,.5,1,1.5,2],yTicks:[-4,-3,-2,-1,0,1,2],
    legend:['球核的形成自由能','势垒高度'],note:'x = 1 是极大值，x = 1.5 才重新过零。曲线向下的一侧，半径增加时自由能降低。'},
  read:(v,s)=>[row('变化趋势',s.rate,true),row('临界半径',scalar(s.critical)+' nm'),row('相对平面饱和比',scalar(1+v.excess/100,4)),
    row('曲率长度',scalar(s.length,3)+' nm'),row('半径比',scalar(s.x,3)),row('势垒高度',scalar(s.barrier*1e15,3)+' fJ'),row('形成自由能',scalar(s.energy*s.barrier*1e15,3)+' fJ'),row('回到零点',scalar(1.5*s.critical)+' nm')],
  dial:(v,s)=>({indicators:[scalar(s.critical),scalar(s.x,3),scalar(s.energy,3)],detail:s.rate+' · S = '+scalar(1+v.excess/100,4),
    position:v.radius+' nm',offset:v.radius-10,x:s.x,cursor:scalar(s.x,3),curves:[energy,()=>1]}),
  create(b){
    sockets(b,-.62,-1.295,3.163,1.816)
    const m=moduleMeter(b,'过饱和量','excess','过饱和量'),x=-.563
    const cap=ball(b,1,skin(b,0x00a6d9,.736),x,.785,-.072)
    const rings=['z','y','x'].map(axis=>b.ring(1,.023,x,.785,-.072,b.brass,axis))
    const guide=b.group('临界半径刻度')
    b.cylinder(.049,1.888,x,-.188,-.541,b.chrome,'y',guide)
    windowFrame(b,x,-.499,-.367,2.887,1.043)
    const point=u=>[x-1.265+u*1.335,-.554+.442*energy(u),.18]
    const rail=linspace(80,t=>point(t*1.82))
    tube(b,rail,b.chrome,.034)
    b.box(2.611,.018,.034,x,-.554,-.267,lit(b,0xa9c8c3))
    b.box(.013,.913,.037,x+.07,-.555,-.284,b.brass)
    const marker=ball(b,.098,b.paint(0xe66925),0,0,0)
    const arrow=plateArrow(b,lit(b,0xff683b))
    marks(b,'0',x-1.266,-.755,-.13,.158,.142)
    marks(b,'峰顶',x+.055,-.813,-.13,.558,.162)
    marks(b,'1.5',x+.805,-.308,-.13,.378,.149)
    const meter=b.screen(1.827,.326,x,-1.304,.981)
    return {connect(api){
      m.connect(api)
      move(api,[cap,marker],'radius','胚滴半径','向右拖动增大半径')
      tap(api,rings,'换环境','点击金环换环境',jump)
    },set(v,s){
      m.set(['临界核 / nm',scalar(s.critical,1)],['半径比',scalar(s.x,3)],(v.excess-.8)/.6)
      cap.scale.setScalar(.00539*v.radius)
      rings.forEach(o=>o.scale.setScalar(.00539*s.critical))
      marker.position.set(...point(s.x))
      const direction=s.x<1?-1:1
      arrow([marker.position.x,marker.position.y+.047,.302],[marker.position.x+direction*.32,marker.position.y+.047,.302])
      meter('胚滴 '+v.radius+' nm',s.rate)
    }}
  },
})

const switchSize=v=>({radius:v.radius<=50?100:50})
const boiling=setup({
  id:'td-dew',title:'深水中的汽泡',camera,
  task:'在 10 cm 水深处把纯蒸气泡从 50 μm 放大到 100 μm。保持蒸气压高于外压 2500 Pa，改到 20 cm 深度，再观察增长方向。',
  model:'球形纯蒸气泡，σ = 60 mN/m，ρ = 1000 kg/m³，g = 9.8 m/s²。忽略非凝结气体及曲率对饱和压的微小修正。显示初始力学趋势，汽泡尺寸按微米刻度独立放大，未模拟气泡浮升、传热与破裂。',
  controls:[range('depth','汽泡深度',0,30,.5,10,'cm',1),range('radius','汽泡半径',50,300,5,100,'μm',0),range('delta','饱和压减外压',1000,4000,50,2500,'Pa',0)],
  calculate:boilingState,legend:keys('液相','深度探针','压差方向'),labels:['静水增压 / Pa','曲面增压 / Pa','余量 / Pa'],
  equation:'余量 = pₛ − p外 − ρgh − 2σ/r',hint:'下拖探针增大深度，横拖汽泡改变半径',
  presets:[['小泡',{depth:10,radius:50,delta:2500}],['大泡',{depth:10,radius:100,delta:2500}],['深水',{depth:20,radius:100,delta:2500}],['再加深',{depth:30,radius:100,delta:2500}]],
  action:['换半径',switchSize],slider:{title:'水深',max:30,step:.5,move:depth=>({depth})},
  chart:{title:'汽泡增长的条件',xLabel:'深度 / cm',yLabel:'压强差 / kPa',xTicks:[0,5,10,15,20,25,30],yTicks:[0,1,2,3,4,5,6],
    legend:['静水与曲率合计','饱和压减外压'],note:'实线低于虚线时具有向外增长的压差余量，交点给出这颗汽泡的临界深度。'},
  read:(v,s)=>[row('压力余量',signed(s.margin,1)+' Pa',true),row('汽泡趋势',s.state),row('水深贡献',s.hydro+' Pa'),row('单界面压差',scalar(s.laplace,1)+' Pa'),row('扣除水深后',signed(s.available,0)+' Pa'),row('临界半径',s.critical?scalar(s.critical,1)+' μm':'任意半径均不可长大')],
  dial:(v,s)=>({indicators:[s.hydro,scalar(s.laplace,0),signed(s.margin,0)],detail:s.state+' · '+v.radius+' μm',
    position:scalar(v.depth,1)+' cm',offset:v.depth,x:v.depth,cursor:signed(s.margin,0)+' Pa',curves:[x=>(98*x+s.laplace)/1000,()=>v.delta/1000]}),
  create(b){
    sockets(b,-.565,-1.33,3.148,1.704)
    const meter=moduleMeter(b,'饱和压差','delta','饱和压差',true)
    const x=-.466
    b.box(2.092,2.304,1.24,x,-.026,0,skin(b,0x169fcb,.28))
    b.box(2.143,.023,1.249,x,1.13,0,glow(b,0x1281b6,.49))
    for(const d of [-1,1]){
      b.box(.043,2.635,1.363,x+d*1.091,.111,0,b.glass)
      for(const z of [-.65,.65])b.cylinder(.027,2.63,x+d*1.104,.111,z,b.steel)
      b.box(2.262,.052,.06,x,1.425,.65*d,b.steel)
    }
    b.scale(-1.818,.14,.38,.362,1.98/.892,['30','25','20','15','10','5','0'],5)
    marks(b,'cm',-1.818,1.354,.376,.352,.141)
    const ballMat=skin(b,0x81ddfa,.64),sample=ball(b,1,ballMat,x,0,0)
    const rim=b.ring(.985,.017,x,0,0,b.chrome)
    const probe=b.group('深度探针')
    b.cylinder(.035,1.304,-1.105,0,0,b.brass,'x',probe)
    b.box(.196,.201,.242,-1.581,0,.036,b.enamel,probe)
    b.cylinder(.084,.15,-1.581,0,.19,b.brass,'z',probe)
    const arrows=[-1,1].map(()=>plateArrow(b,lit(b,0xcc481e)))
    const meterTip=b.screen(1.494,.316,x,-1.324,.916)
    return {connect(api){
      meter.connect(api)
      api.instrument({name:'水深',key:'depth',object:probe,axis:[0,-1,0],pixels:175,hint:'向下拖动增大深度'})
      move(api,[sample,rim],'radius','汽泡半径','横拖汽泡改变半径')
    },set(v,s){
      const y=1.13-.066*v.depth,r=.096+.00069*v.radius
      sample.scale.setScalar(r);rim.scale.setScalar(r)
      probe.position.y=sample.position.y=rim.position.y=y
      arrows.forEach((draw,i)=>{
        const d=i?1:-1
        const start=[x+d*r,y,.243],end=[x+d*(r+.302),y,.243]
        if(s.margin<0)draw(end,start)
        else draw(start,s.margin>0?end:start)
      })
      meter.set(['静压 / Pa',s.hydro],['余量 / Pa',signed(s.margin,0)],(v.delta-1000)/3000)
      meterTip(v.radius+' μm',s.state)
    }}
  },
})
export const arrange=key=>key==='nucleus'?nucleus:key==='boiling'?boiling:dew
export const showFallback=(el,key)=>fallback(el,arrange(key))
export default dew
