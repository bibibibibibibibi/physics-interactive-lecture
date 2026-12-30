import {setup,range,row,mode} from './td-instruments.js'
import {camera,keys,move,tap,choose,manometer,consoleBox,base} from './td-first-law-bench.js'
import {marks,glow} from './td-kinetics.js'
import {tube,trace,lit,segment} from './td-transport-bench.js'
import {displayName,ball,skin,scalar,signed,linspace,moduleMeter,plateArrow,sockets,surfaceGrid,sweep} from './td-phase-bench.js'

// Tension in mN/m. Slider lengths in cm, spherical radii in mm.
export function filmState({span,travel,tension}){
  const area=2*span*travel,force=.02*tension*span,work=10*force*travel
  return {area,force,work}
}
export function curvatureState({drop,tension,kind}){
  const faces=kind==='film'?2:1,single=2*tension/drop,pressure=faces*single
  return {faces,single,pressure,curvature:2/drop}
}
export function columnState({length,tension}){
  const radius=.5,head=2*tension/radius,staticP=98*length,bottom=staticP-head
  const limit=head/98,valid=length<=2*limit+1e-10,flat=Math.abs(bottom)<.05
  const shape=!valid?'无静止球冠':flat?'近似平面':bottom>0?'下凸':'下凹'
  return {head,limit,staticP,bottom,valid,shape,flat,curvature:bottom/(2*tension),
    radius:valid&&!flat?2*tension/Math.abs(bottom):null}
}
const tension=(value=30,max=75)=>range('tension','表面张力系数',25,max,1,value,'mN/m',0)
const cm=v=>scalar(v,2)+' cm'
const pa=n=>scalar(n,1)+' Pa'
const amber=0xffb627,cyan=0x19baca
const stroke=v=>({travel:v.travel===1?2:1})
export const film=setup({
  id:'td-capillary',title:'双面膜与滑杆测力计',camera,
  task:'让滑杆从零位拉出 1 cm，再拉到 2 cm。看测力计和功的读数。保持位移，把滑杆长度从 3 cm 变为 6 cm。',
  model:'均匀张力、恒温可逆拉伸，忽略摩擦和边缘效应。位移从零面积的理想起点累计。两面均计，F 是维持平衡的外力。弹簧伸长示意力的变化，彩纹用于辨认透明薄膜。播放时以每秒 0.5 cm 拉动滑杆。',
  controls:[range('travel','滑杆位移',0,4,.05,2,'cm',2),range('span','滑杆长度',3,7,.1,5,'cm',1),tension()],
  calculate:filmState,legend:keys('双面薄膜','滑动杆','膜的拉力'),labels:['外拉力 / mN','总增面 / cm²','功 / μJ'],
  equation:'F = 2σl　W = F Δx',hint:'横拖黄铜滑杆，竖拖上轨调杆长',
  presets:[['拉 1 cm',{travel:1,span:5,tension:30}],['拉 2 cm',{travel:2,span:5,tension:30}],['短杆',{span:3}],['长杆',{span:6}]],
  action:['换位移',stroke],slider:{title:'拉出距离',max:4,step:.05,move:travel=>({travel})},
  chart:{title:'外力做功与滑杆位移',xLabel:'滑杆位移 / cm',yLabel:'拉伸功 / μJ',xTicks:[0,1,2,3,4],yTicks:[0,100,200,300,400,500],
    legend:['双面总功','仅计单面'],note:'双面膜的斜率是单面结果的两倍。长度用厘米时，1 mN × 1 cm = 10 μJ。'},
  read:(v,s)=>[row('平衡拉力',scalar(s.force)+' mN',true),row('总面积增量',scalar(s.area)+' cm²'),row('拉伸功',scalar(s.work,1)+' μJ'),row('按单面误算',scalar(s.work/2,1)+' μJ'),row('每面张力',scalar(s.force/2,2)+' mN'),row('功 / 面积',s.area?v.tension+' mJ/m²':'零位，尚无增量')],
  dial:(v,s)=>({indicators:[scalar(s.force),scalar(s.area,1),scalar(s.work,1)],detail:'双面 · 杆长 '+cm(v.span),offset:v.travel,position:cm(v.travel),x:v.travel,
    cursor:scalar(s.work,1)+' μJ',curves:[x=>10*s.force*x,x=>5*s.force*x]}),
  create(b){
    base(b,0,-1.284,0,4.22,1.34)
    const x0=-1.78,y0=-.687
    for(const x of [x0,.33]){
      b.cylinder(.055,2.55,x,.062,-.166,b.chrome)
      b.cylinder(.112,.11,x,-1.159,-.166,b.brass,'y',undefined,6)
      b.cylinder(.089,.131,x,1.352,-.166,b.enamel)
    }
    b.scale(-.86,-.904,.15,1.84/.892,.249,['0','1','2','3','4'])
    marks(b,'滑杆位移 / cm',-.82,-1.274,.69,1.414,.168)
    const rail=b.group('可升降上轨')
    for(const parent of [undefined,rail]){
      b.cylinder(.049,2.19,-.745,parent?0:y0,0,b.steel,'x',parent)
      for(const x of [x0,.33])b.box(.166,.159,.32,x,parent?0:y0,-.087,b.enamel,parent)
    }
    const left=b.cylinder(.026,1,x0,0,.047,b.chrome)
    const bar=b.group('测力滑杆')
    const rod=b.cylinder(.052,1,0,0,.056,b.brass,'y',bar)
    const sliders=[-1,1].map(d=>b.box(.158,.176,.215,0,d,.06,b.brass,bar))
    const handle=b.cylinder(.108,.133,0,0,.16,b.enamel,'z',bar)
    const face=b.box(1,1,.025,0,0,.028,skin(b,0x31bce4,.47))
    const streaks=linspace(12,t=>b.box(1,.008+.017*t,.006,0,0,.045,glow(b,t<.5?0x64dcca:0xf4cc87,.46)))
    const pull=plateArrow(b,lit(b,0xd85425)),load=plateArrow(b,lit(b,0x097194))
    const trolley=b.group('测力计'),spring=trace(b,trolley,0x72431d,281)
    b.cylinder(.11,1,.6,0,.086,b.glass,'x',trolley)
    for(const x of [.113,1.087])b.cylinder(.126,.055,x,0,.086,b.steel,'x',trolley)
    const stop=b.cylinder(.092,.053,0,0,.086,b.brass,'x',trolley)
    const line=segment(b,.019,b.chrome,trolley)
    b.box(.256,.295,.31,1.189,0,.02,b.enamel,trolley)
    const gauge=manometer(b,1.406,.899,-.084,12,'mN',.413)
    b.cylinder(.073,1.6,1.406,-.434,-.182,b.steel)
    const read=b.display(1.56,-.758,.319,1.024,.454)
    return sweep({
      connect(api){
        move(api,[rod,...sliders,handle],'travel','滑杆位移','向右拉开液膜')
        move(api,rail,'span','杆长','向上拖动上轨',true)
        tap(api,face,'拉膜','点薄膜切换位移',stroke)
      },
      set(v,s){
        const h=v.span*.248,w=.46*v.travel,x=x0+w,y=y0+h/2
        bar.position.set(x,y,0);rail.position.y=y0+h
        rod.scale.y=left.scale.y=h
        left.position.y=y
        sliders.forEach((q,i)=>{q.position.y=(i-.5)*h})
        face.scale.set(w,h,1);face.visible=w>0;face.position.set(x0+w/2,y,.028)
        streaks.forEach((line,i)=>{
          line.position.set(x0+w/2,y0+h*(.058+i*.079),.045)
          line.scale.x=w;line.visible=w>0
        })
        pull([x,y+.211,.192],[x-.14-.044*s.force,y+.211,.192])
        load([x,y-.211,.192],[x+.14+.044*s.force,y-.211,.192])
        trolley.position.set(x,y,.027)
        const delta=.29+.051*s.force
        spring(linspace(281,t=>[1.067-delta*t,.077*Math.cos(t*28*Math.PI),.086+.077*Math.sin(t*28*Math.PI)]))
        stop.position.x=1.067-delta
        line([.05,0,.086],[stop.position.x,0,.086])
        gauge(s.force);read('表面功 / μJ',scalar(s.work,1))
      },
    },'travel',4,.05,.5)
  },
})

const kinds=[['drop','液滴'],['bubble','液中气泡'],['film','薄膜泡']]
const nextKind=choose(kinds.map(k=>k[0]),'kind')
export const sphere=setup({
  id:'td-capillary',title:'球面内外压差计',camera,
  task:'左侧样品可切换液滴、液中气泡与薄膜泡。右侧固定为半径 1 mm 的单界面。先保持相同半径，再让双面泡的压力表和右侧相等。',
  model:'静态球形界面，忽略重力。两表均读内部减外部，压强单位 Pa。薄膜内外两面张力系数相同，厚度相对半径可忽略。球面剖口和两层间距为放大示意，蓝色为液相。',
  controls:[mode('kind','左侧样品',kinds),range('drop','左球半径',.5,2,.05,1,'mm',2),tension()],
  calculate:curvatureState,legend:keys('液相','测压口','界面轮廓'),labels:['左表 / Pa','右表 / Pa','界面数'],
  equation:'Δp = 2 j σ / R',hint:'拖动左球改半径，点右球换样品',
  presets:[['液滴',{kind:'drop',drop:1}],['液中泡',{kind:'bubble',drop:1}],['薄膜泡',{kind:'film',drop:1}],['双倍半径',{kind:'film',drop:2}]],
  action:['换界面',nextKind],slider:{title:'样品半径',max:1.5,step:.05,move:q=>({drop:+(.5+q).toFixed(2)})},
  chart:{title:'界面数与超压',xLabel:'球面半径 / mm',yLabel:'内压减外压 / Pa',xTicks:[.5,.8,1.1,1.4,1.7,2],yTicks:[0,150,300,450,600],legend:['单界面','双面薄膜'],note:'半径加倍，每种球面的超压都减半。两条曲线用相同的表面张力系数。'},
  read:(v,s)=>[row('左球超压',pa(s.pressure),true),row('右球超压',pa(2*v.tension)),row('左球类型',displayName(kinds,v.kind)),row('左球界面',s.faces+' 层'),row('每层超压',pa(s.single)),row('主曲率之和',scalar(s.curvature)+' mm⁻¹'),row('两表之比',scalar(s.faces/v.drop))],
  dial:(v,s)=>({indicators:[scalar(s.pressure,1),2*v.tension,s.faces],detail:'左 · '+displayName(kinds,v.kind),position:scalar(v.drop)+' mm',offset:v.drop-.5,x:v.drop,cursor:pa(s.pressure),curves:[x=>2*v.tension/x,x=>4*v.tension/x]}),
  create(b){
    base(b,0,-1.32,0,4.188,1.75)
    const labels=consoleBox(b,0,-1.079,1.003,['左表 / Pa','样品','右表 / Pa'])
    const samples=[-1.062,1.062].map((x,i)=>{
      b.cylinder(.64,.089,x,-1.179,0,b.steel)
      b.cylinder(.572,.039,x,-1.121,0,b.enamel)
      b.cylinder(.065,1.89,x,-.198,-.66,b.chrome)
      const gauge=manometer(b,x,1.099,-.25,i?160:640,'Pa',.466)
      tube(b,[[x,.565,-.341],[x,.52,-.604],[x,-.176,-.743],[x,-.17,0]],b.brass,.038)
      const specimen=b.group('样品剖面')
      specimen.position.set(x,-.17,0)
      const basin=b.box(2.035,2.02,2.035,0,0,0,skin(b,0x288bcc,.21),specimen)
      const liquid=skin(b,0x129abb,.81),gas=skin(b,0xebece5,.45),film=skin(b,0x1cb4ce,.42)
      const outer=b.mesh(new b.T.SphereGeometry(1,64,32,.8,Math.PI*1.76),liquid,0,0,0,specimen)
      const inner=ball(b,.894,film,0,0,0,specimen)
      for(const phi of [.8,.8+Math.PI*1.76]){
        const rim=trace(b,specimen,0xdc491b,51)
        rim(linspace(51,t=>[-Math.cos(phi)*Math.sin(t*Math.PI),Math.cos(t*Math.PI),Math.sin(phi)*Math.sin(t*Math.PI)]))
      }
      const nozzle=ball(b,.097,b.brass,x,-.17,0)
      const ring=b.ring(.912,.015,0,0,0,glow(b,0x16689d,.94),'y',specimen)
      const arm=segment(b,.013,lit(b,amber),specimen)
      arm([0,0,0],[.647,.422,.635])
      marks(b,i?'单界面 · 1 mm':'可调样品',x,1.736,-.133,1.485,.195)
      return {object:[outer,inner,nozzle],set:(r,kind,p)=>{
        specimen.scale.setScalar(.449*r)
        basin.visible=kind==='bubble';inner.visible=ring.visible=kind==='film'
        outer.material=kind==='film'?film:kind==='bubble'?gas:liquid;gauge(p)
      }}
    })
    return {connect(api){move(api,samples[0].object,'drop','左球半径','向右拖动扩大半径');tap(api,samples[1].object,'切换样品','点右球换左侧类型',nextKind)},
      set(v,s){
        samples[0].set(v.drop,v.kind,s.pressure);samples[1].set(1,'drop',2*v.tension)
        ;[scalar(s.pressure,1),displayName(kinds,v.kind),2*v.tension].forEach((value,i)=>labels[i](value))
      }}
  },
})

// Each 0.001 cm step changes the required pressure by 0.098 Pa.
// The nearest step is therefore inside the displayed 0.05 Pa flatness tolerance.
const columnStep=.001
const threshold=v=>({length:+(4*v.tension/98).toFixed(3)})
export const column=setup({
  id:'td-capillary',title:'开口管中的悬挂水柱',camera,
  task:'上端完全润湿，下端接触线钉在管口。拖动下端圆环，先看 2 cm、4 cm，再找下端变平的长度。试着超过几何极限。',
  model:'内径 1 mm，ρ = 1000 kg/m³，g = 9.8 m/s²，两端空气等压。L 是两界面间的静压高度，忽略弯月面修正。上下凹凸都从各自空气一侧看。球冠和横向管径放大，压差小于 0.05 Pa 按近似平面显示。超过极限仅报所需压差，不画不存在的静止界面。',
  controls:[range('length','水柱长度',1,6.5,columnStep,4,'cm',3),tension(73)],
  calculate:columnState,legend:keys('水柱','钉扎口','下端弯月面'),labels:['上端 / Pa','下端需 / Pa','平面长度 / cm'],
  equation:'p下 − p₀ = ρgL − 2σ/r',hint:'下拖圆环加长水柱，点上端环找平面',
  presets:[2,2.98,4,6.2].map(length=>[length+' cm',{length,tension:73}]),
  action:['找平面',threshold],slider:{title:'水柱长度',max:5.5,step:columnStep,move:q=>({length:+(1+q).toFixed(3)})},
  chart:{title:'下端平衡所需压差',xLabel:'长度 / cm',yLabel:'液压减气压 / Pa',xTicks:[1,2,3,4,5,6.5],yTicks:[-300,-150,0,150,300,450,600],
    legend:['下端所需压差','可支持的最大压差'],note:'曲线穿过零点时下端平直，超过上限后模型不再有静止球冠。'},
  read:(v,s)=>[row('下端形状',s.shape,true),row('上端形状','上凹'),row('上端液压减气压',pa(-s.head)),row('水柱静压',pa(s.staticP)),row('下端所需压差',signed(s.bottom,2)+' Pa'),row('下端曲率半径',s.radius?scalar(s.radius)+' mm':s.valid?'趋于无穷':'超出范围'),row('平面时柱长',scalar(s.limit,3)+' cm'),row('最长静止柱',scalar(s.limit*2,3)+' cm')],
  dial:(v,s)=>({indicators:[-s.head,signed(s.bottom,2),scalar(s.limit,3)],detail:'下端 · '+s.shape,offset:v.length-1,position:scalar(v.length,3)+' cm',x:v.length,cursor:signed(s.bottom,2)+' Pa',curves:[x=>98*x-s.head,()=>s.head]}),
  create(b){
    const m=moduleMeter(b,'水柱长度','length','水柱长度',true)
    sockets(b,-.641,-1.417,2.78,1.45)
    const x=-.866,top=1.238,r=.26,axis=.36
    b.scale(-1.578,top-3.25*axis,0,.39,6.5*axis/.892,['6.5','6','5.5','5','4.5','4','3.5','3','2.5','2','1.5','1','0.5','0'],2)
    marks(b,'L / cm',-1.578,1.557,.051,.61,.149)
    b.support(-.25,1.528,-.423)
    const collar=y=>{
      const h=b.group('管口接触环')
      h.position.set(x,y,0)
      b.ring(r+.033,.026,0,0,0,b.brass,'y',h)
      b.box(.709,.047,.167,.309,0,-.388,b.chrome,h)
      b.box(.056,.047,.16,0,0,-.295,b.enamel,h)
      b.box(.254,.026,.043,-.393,0,.082,b.brass,h)
      return h
    }
    const upper=collar(top),lower=collar(0)
    const glass=b.mesh(new b.T.CylinderGeometry(r+.019,r+.019,1,64,1,true),b.glass,x,0,0)
    const body=b.mesh(new b.T.CylinderGeometry(r,r,1,64,1,true),skin(b,cyan,.63),x,0,0)
    const first=surfaceGrid(b,64,28,skin(b,0x178dce,.88))
    const last=surfaceGrid(b,64,28,skin(b,0xfe6433,.9))
    // Sag of a circular cap written without subtracting large radii near zero curvature.
    function cap(grid,y,q){
      const sag=s=>s===1?0:r*q*(1-s*s)/(Math.sqrt(Math.max(0,1-q*q*s*s))+Math.sqrt(Math.max(0,1-q*q)))
      grid.update((t,u)=>[x+r*u*Math.cos(2*Math.PI*t),y-sag(u),r*u*Math.sin(2*Math.PI*t)])
    }
    cap(first,top,1)
    const read=b.display(.226,.315,.088,.97,.399)
    const curve=b.display(.226,-.364,.088,.966,.425)
    marks(b,'从下方看',.172,.748,.09,1.08,.182)
    const rim=trace(b,b.body,0xe64d21,55)
    const button=b.cylinder(.077,.142,x,0,.31,b.brass,'z',lower)
    button.position.x=0
    const mark=plateArrow(b,lit(b,amber))
    return {connect(api){
      m.connect(api)
      api.instrument({name:'水柱长度',object:lower,key:'length',axis:[0,-1,0],pixels:158,hint:'向下拖动增大水柱长度'})
      tap(api,upper,'平面条件','点击上环找下端平面',threshold)
    },set(v,s){
      const d=axis*v.length,y=top-d
      lower.position.y=y
      for(const p of [body,glass]){p.scale.y=d;p.position.y=top-d/2}
      const q=s.valid&&!s.flat?Math.max(-1,Math.min(1,s.bottom/s.head)):0
      body.visible=last.part.visible=first.part.visible=s.valid
      cap(last,y,q)
      rim(s.valid?linspace(55,t=>{
        const u=2*t-1
        return [x+r*u,Math.abs(u)===1?y:y-r*q*(1-u*u)/(Math.sqrt(Math.max(0,1-q*q*u*u))+Math.sqrt(Math.max(0,1-q*q))),.292]
      }):[])
      mark([x+.033,y,.323],[x+.033,y-q*r,.323])
      read('下液面',s.shape)
      curve('曲率半径 / mm',s.radius?scalar(s.radius):s.valid?'∞':'—')
      m.set(['上端 / Pa',-s.head],['下端需 / Pa',signed(s.bottom,2)],(v.length-1)/5.5)
    }}
  },
})
