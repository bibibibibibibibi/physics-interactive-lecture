// Hardware shared by the first-law experiments on the University Physics worktop.
import {particles,randomSequence} from './td-gas-bench.js'
import {marks,glow,dialKnob} from './td-kinetics.js'
import {tube,lit} from './td-transport-bench.js'

export const camera={position:[1.64,1.31,8.84],target:[0,-.055,0],zoom:1.34,framingAspect:1.11}
export const cyan='#66ddeb',gold='#ffbb52',coral='#ff765c'
export const keys=(a,b,c)=>[a,b,c].map((label,i)=>({label,color:[cyan,gold,coral][i]}))
export const clean=(n,d=2)=>(Math.abs(n)<.5*10**-d?0:n).toFixed(d)
export const j=n=>clean(n)+' J'
export const line=(vertices,value)=>Object.assign(()=>value,{vertices})
export const choose=(options,key)=>v=>({[key]:options[(options.indexOf(v[key])+1)%options.length]})
export function move(api,object,key,name,hint,vertical=false){
  api.instrument({object,key,name,hint,axis:vertical?[0,1,0]:[1,0,0],
    pixels:()=>Math.min(api.canvas.clientWidth,api.canvas.clientHeight)*.35})
}
export function tap(api,object,name,hint,change){
  api.instrument({object,name,hint,onClick:()=>api.applyValues(change(api.getValues()))})
}
export function base(b,x,y,z,w,d){
  b.box(w,.143,d,x,y,z,b.enamel)
  b.box(w-.042,.058,d-.032,x,y-.081,z,b.steel)
  for(const i of [-1,1])for(const k of [-1,1]){
    b.support(x+i*(w/2-.17),y-.08,z+k*(d/2-.17),.078)
    b.bolt(x+i*(w/2-.096),y,z+d/2)
  }
}
export function consoleBox(b,x,y,z,settings) {
  const spacing=1.043
  const w=spacing*settings.length+.146
  b.box(w,.74,.683,x,y,z-.386,b.enamel)
  b.box(w+.02,.052,.704,x,y-.366,z-.386,b.steel)
  for(const d of [-1,1]){
    b.support(x+d*(w/2-.21),y-.35,z-.59,.057)
    for(const a of [-1,1])b.bolt(x+d*(w/2-.078),y+a*.297,z-.029)
  }
  return settings.map((caption,i)=>{
    const screen=b.screen(.923,.524,x+spacing*(i+.5-settings.length/2),y,z)
    return value=>screen(caption,String(value))
  })
}

// Tick positions, pointer angle and the digital readout use a single scale.
export function manometer(b,x,y,z,high,unit,r=.419){
  b.cylinder(r+.056,.16,x,y,z-.092,b.steel,'z')
  b.ring(r+.009,.035,x,y,z,b.brass)
  b.cylinder(.085,.254,x,y-r-.121,z-.087,b.brass,'y',undefined,6)
  const face=b.label(2*r,2*r,x,y,z)
  face.draw((ctx,W)=>{
    ctx.translate(W/2,W/2)
    ctx.fillStyle='#fff8e2'
    ctx.beginPath();ctx.arc(0,0,.498*W,0,Math.PI*2);ctx.fill()
    ctx.fillStyle='#122532'
    ctx.font='bold '+W*.085+'px system-ui'
    for(let i=0;i<=40;i++){
      const a=(.75+i*1.5/40)*Math.PI
      ctx.save();ctx.rotate(a);ctx.fillRect(W*.434,0,(i%10===0?-.095:i%5===0?-.069:-.038)*W,(i%10?.006:.013)*W);ctx.restore()
      if(i%10===0)ctx.fillText(String(Number((i*high/40).toFixed(2))),.27*W*Math.cos(a),.27*W*Math.sin(a),.208*W)
    }
    ctx.font='bold '+W*.102+'px system-ui';ctx.fillText(unit,0,W*.225,W*.30)
  })
  const arm=b.group('指针')
  arm.position.set(x,y,z+.029)
  b.box(.021,r*.84,.013,0,r*.29,0,lit(b,0xce3214),arm)
  b.cylinder(.043,.056,0,0,0,b.dark,'z',arm)
  return v=>{arm.rotation.z=Math.PI*.75*(1-2*Math.max(0,Math.min(1,v/high)))}
}

export function steamWheel(b,x,y,z,r=.358,material=b.paint(0xbd4128),parent){
  const g=b.group('手轮',parent)
  g.position.set(x,y,z)
  b.ring(r,r*.145,0,0,0,material,'z',g)
  b.cylinder(r*.258,.19,0,0,0,b.brass,'z',g,8)
  for(let i=0;i<3;i++)b.cylinder(r*.078,2*r,0,0,0,material,'y',g,8).rotation.z=i*Math.PI/3
  b.cylinder(.042,.036,r,0,.044,b.chrome,'z',g)
  return g
}

// Markers travel along all three axes of the pipe. These trace direction, not molecular speeds.
export function circuit(b,coords,material,color,count,r=.054){
  const pipe=tube(b,coords,material,r)
  const path=pipe.geometry.parameters.path
  const tracer=particles(b.T,b.body,count,r*1.23,color)
  let phase=0
  const point=new b.T.Vector3()
  function frame(dt,flow=1){
    phase=(phase+dt*.197*flow+1)%1
    for(let i=0;i<count;i++){
      path.getPointAt((i/count+phase)%1,point)
      tracer.put(i,point.x,point.y,point.z)
    }
    tracer.finish()
  }
  frame(0)
  return frame
}
export function coil(b,x,y,z,r,h,n,parent){
  const heater=b.paint(0xda5825)
  const path=Array.from({length:n*18+1},(_,i)=>{
    const a=i/9*Math.PI
    return [x+r*Math.cos(a),y+h*i/(18*n),z+r*Math.sin(a)]
  })
  const geom=new b.T.TubeGeometry(new b.T.CatmullRomCurve3(path.map(p=>new b.T.Vector3(...p))),n*42,.026,8,false)
  b.mesh(geom,heater,0,0,0,parent)
  return on=>{
    heater.color.set(on>0?0xf16830:on<0?0x419eca:0x856854)
    heater.emissive.set(on>0?0xff3915:0x2078ff)
    heater.emissiveIntensity=Math.min(1,Math.abs(on))*.83
  }
}

// Graduated cylinder. The gas extends from the fixed bottom to the moving lower piston face.
export function barrel(b,{x=-.69,y=-1.1,z=0,r=.62,h=2.16,ticks=['0','1','2','3','4'],scale=true}={}){
  const {T,cylinder,brass,chrome,steel,dark,glass,ring}=b
  cylinder(r+.035,h,x,y+h/2,z,glass)
  cylinder(r+.079,.137,x,y-.066,z,steel)
  for(const [p,mat] of [[-.013,brass],[.069,chrome],[h,chrome]])ring(r+.036,.035,x,y+p,z,mat,'y')
  for(const s of [-1,1]){
    cylinder(.036,h+.21,x+s*(r+.049),y+h/2,z-.077,chrome)
    for(const t of [-.076,h+.047])cylinder(.075,.07,x+s*(r+.049),y+t,z-.077,brass,'y',undefined,6)
  }
  if(scale)b.scale(x+r+.096,y+h/2,z+r*.81,.235,h/.892,ticks,5)
  const piston=b.group('可动活塞')
  piston.position.set(x,y+h*.6,z)
  cylinder(r,.136,0,.068,0,steel,'y',piston)
  cylinder(r+.006,.046,0,.045,0,dark,'y',piston)
  cylinder(r+.009,.045,0,.128,0,brass,'y',piston)
  if(scale)b.box(.192,.023,.029,r+.042,.005,r*.86,lit(b,0xfa4927),piston)
  const fill=glow(b,0x40cbee,.16)
  const volume=cylinder(r-.008,1,x,y,z,fill)
  const atoms=particles(T,b.body,74,.038,0x52cdf5)
  const random=randomSequence(4021)
  const points=Array.from({length:74},()=>[Math.sqrt(random())*(r-.067),random()*Math.PI*2,random(),random()-.5,.2+random()*.64])
  let length=.5,speed=1,clock=0
  function frame(dt){
    clock+=dt*speed
    points.forEach(([s,a,p,omega,v],i)=>{
      const phi=a+clock*omega
      const u=Math.abs((p*2+v*clock)%2-1)
      atoms.put(i,x+s*Math.cos(phi),y+.045+u*Math.max(.01,length-.09),z+s*Math.sin(phi))
    })
    atoms.finish()
  }
  return {piston,frame,set(fraction,Trel=1){
    length=h*fraction
    volume.scale.y=length;volume.position.y=y+length/2
    piston.position.y=y+length
    fill.color.setHSL(Math.max(.021,Math.min(.61,.56-.46*(Trel-1))),.86,.56,T.SRGBColorSpace)
    speed=Math.sqrt(Trel)
    frame(0)
  }}
}

export function controller(b,x,y,z,name){
  b.box(.82,.82,.424,x,y,z-.239,b.enamel)
  for(const d of [-1,1])for(const s of [-1,1])b.bolt(x+.333*d,y+.325*s,z-.02)
  const wheel=dialKnob(b,x,y+.062,z)
  marks(b,name,x,y-.251,z-.013,.55,.151)
  return wheel
}
