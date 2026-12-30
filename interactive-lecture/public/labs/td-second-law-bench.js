// Calorimeters and shaft apparatus for the thermodynamics workbench.
import {marks,dialKnob} from './td-kinetics.js'
import {circuit,base,move,tap,clean} from './td-first-law-bench.js'
import {lit} from './td-transport-bench.js'

export const R=8.31446261815324
export const entropy=(n,d=3)=>clean(n,d)+' J/K'
export const sign=(n,d=0)=>(n>=.5*10**-d?'+':'')+clean(n,d)
export const kelvin=t=>clean(t,1)+' K'
export const heatColors=[0xc84122,0x247eae,0xb38832]
export const heatLight=[0xff9773,0x47e9ff,0xffdc71]

// A jacketed reservoir with a calorimeter in front and finned end caps.
export function reservoir(b,x,y,z,w,i,h=.639){
  const shell=b.group('热库')
  shell.position.set(x,y,z)
  const mat=b.paint(heatColors[i]),d=.736
  b.box(w,h,d,0,0,0,mat,shell)
  for(const s of [-1,1]){
    b.box(.057,h+.037,d+.054,s*w/2,0,0,b.chrome,shell)
    for(let j=-2;j<=2;j++)b.box(.148,.033,d,s*(w/2+.06),j*h*.187,0,b.steel,shell)
    for(const t of [-1,1])b.bolt(s*(w*.5-.075),t*(h*.5-.071),d/2,shell)
  }
  const screen=b.screen(Math.min(1.27,w-.232),h*.742,0,0,d/2+.058,shell)
  return {shell,screen}
}
export function rotor(b,x,y,z,r=.472){
  const {cylinder,ring,steel,chrome,brass,dark}=b
  const rotor=b.group('飞轮')
  rotor.position.set(x,y,z)
  ring(r,.061,0,0,0,steel,'z',rotor)
  ring(r,.023,0,0,.06,brass,'z',rotor)
  for(let k=0;k<4;k++)cylinder(.037,2*r,0,0,0,brass,'y',rotor,12).rotation.z=k*Math.PI/4
  cylinder(.143,.16,0,0,0,dark,'z',rotor)
  cylinder(.085,.202,0,0,0,chrome,'z',rotor,6)
  cylinder(.039,.026,r,0,.08,lit(b,0xff6b32),'z',rotor)
  cylinder(.081,.504,x,y,z-.269,chrome,'z')
  return rotor
}
export function lift(b,x,y,z,h){
  const {box,cylinder,steel,brass,chrome,dark}=b
  box(.383,.071,.396,x,y+h,z,steel)
  box(.383,.071,.396,x,y-h,z,steel)
  for(const s of [-1,1])cylinder(.027,h*2,x+.162*s,y,z,chrome)
  cylinder(.105,.148,x,y+h-.127,z,brass,'z')
  const load=b.group('配重')
  for(let j=-1;j<=1;j++)cylinder(.136,.081,0,j*.095,0,brass,'y',load)
  cylinder(.063,.349,0,0,0,steel,'y',load)
  const cord=cylinder(.015,1,x,y,z+.09,dark)
  return {load,update(u){
    const y0=y+(h-.323)*u
    load.position.set(x,y0,z+.09)
    cord.position.y=(y0+y+h)/2
    cord.scale.y=y+h-y0
  }}
}

// The arrow is read from its brass tail. The red one points away from
// the source. The blue one points back from the cold reservoir.
function heatArrow(b,back){
  const flow=b.group('可调热流')
  flow.position.set(back?1.085:-1.765,back?-.827:1.015,.341)
  flow.rotation.z=back?0:Math.PI
  const color=lit(b,back?0x37cef6:0xff6045)
  const stem=b.cylinder(.045,1,0,.4,0,color,'y',flow)
  const tip=b.mesh(new b.T.ConeGeometry(.128,.202,24),color,0,1,0,flow)
  b.cylinder(.088,.126,0,0,0,b.brass,'z',flow)
  b.cylinder(.053,.134,0,0,0,b.dark,'z',flow)
  return {flow,update(fraction){
    const h=1.399*fraction
    stem.visible=tip.visible=h>0
    const head=Math.min(.202,h*.55)
    stem.scale.y=h-head
    stem.position.y=(h-head)/2
    tip.position.y=h-head/2
    tip.scale.y=head/.202
  }}
}

// At the matching point either the shaft or a heat reservoir returns to its
// initial state. The movable weight encodes the signed work per comparison.
export function pairRig(b,{name,variable,hint,span,match,type}){
  const drive=type==='drive',back=type==='return'
  const {box,cylinder,enamel,chrome,brass,steel}=b
  base(b,-.065,-1.337,0,4.36,1.349)
  const x=-.337,hot=reservoir(b,x,1.101,-.137,2.903,0)
  const cold=reservoir(b,x,-.934,-.137,2.903,1)
  const wheels=[],jets=[],flow=heatArrow(b,back)
  for(let i=0;i<2;i++){
    const a=x+(2*i-1)*.788
    b.support(a,1.152,-.454)
    box(.856,.857,.61,a,.075,-.107,enamel)
    wheels.push(rotor(b,a,.075,.398,.404))
    for(let p=0;p<2;p++){
      if(drive&&i===0&&p===1){jets.push(()=>{});continue}
      const nodes=[[a,(p?-.64:.826),-.059],[a,(p?-.481:.628),.098],[a,(p?-.307:.446),.071]]
      jets.push(circuit(b,(i+p)%2?nodes.reverse():nodes,b.paint(heatColors[p]),heatLight[p],2,.059))
    }
    const text=i?(back?'无功回送':'制冷机'):(back?'普通热机':'单源假设')
    marks(b,text,a,.692,.32,.76,.177)
  }
  const driveZ=back?-.541:.001
  cylinder(.073,2.98,.285,.083,driveZ,chrome,'x')
  if(back){
    cylinder(.082,.504,x-.788,.083,-.326,brass,'z')
    cylinder(.082,.564,1.731,.083,-.281,brass,'z')
  }
  for(const a of [x-.27,x+.27,1.156])cylinder(.117,.098,a,.083,driveZ,brass,'x',undefined,10)
  if(back){
    // Disconnect the fictitious return device from the drive shaft.
    box(.564,.294,.269,x,.083,.041,steel)
    marks(b,'脱开',x,.083,.194,.456,.165)
  }
  const mass=lift(b,1.77,-.012,-.099,1.218)
  b.scale(1.508,-.012,.093,.198,2*.895/.892,['−','0','+'],5)
  const knob=dialKnob(b,x,.033,.446)
  marks(b,name,x,-.333,.445,.711,.188)
  const out=b.display(1.653,1.392,-.007,.834,.361)
  b.support(1.68,1.335,-.344)
  let speeds=[]
  return {
    connect(api){
      api.instrument({object:flow.flow,key:variable,name:back?'回送箭头':'取热箭头',
        hint:back?'向上拖，增大回送量':'向下拖，增大取热量',axis:[0,back?1:-1,0],
        pixels:()=>Math.min(api.canvas.clientWidth,api.canvas.clientHeight)*(back?.27:.135)})
      move(api,knob,variable,name,hint)
      move(api,wheels[back?1:0],variable,back?'回热管手柄':'驱动轮',hint)
      tap(api,mass.load,'配重','切换到配平点',match)
    },
    set(v,s){
      const {upper,lower,work,deltaH,deltaC,scale}=s
      knob.rotation.z=-4.712*(v[variable]-span[0])/(span[1]-span[0])
      flow.update(v[variable]/span[1])
      hot.screen('热源增量 / J',sign(deltaH,1))
      cold.screen('冷源增量 / J',sign(deltaC,1))
      mass.update(work/scale)
      out('输出功 / J',sign(work,1))
      speeds=[upper[0],lower[0],upper[1],lower[1]]
    },
    frame(dt){
      jets.forEach((draw,i)=>draw(dt,speeds[i]/(drive?200:400)))
      wheels.forEach((wheel,i)=>{wheel.rotation.z-=dt*(back&&i? -speeds[2]/200 : 1.72)})
    },
  }
}
