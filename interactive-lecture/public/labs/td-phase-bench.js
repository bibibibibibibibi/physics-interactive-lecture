// Components for the phase experiments on the shared University Physics bench.
import {base,move,tap,clean} from './td-first-law-bench.js'
import {meter,segment} from './td-transport-bench.js'
import {marks,dialKnob} from './td-kinetics.js'

export const displayName=(items,k)=>items.find(([id])=>id===k)?.[1]
export const black='—'
export const signed=(n,d=1)=>!Number.isFinite(n)?black:(n>=.5*10**-d?'+':'')+clean(n,d).replace('-','−')
export const scalar=(n,d=2)=>Number.isFinite(n)?clean(n,d).replace('-','−'):black
export const ratio=(n,d=1)=>Number.isFinite(n)?clean(n*100,d)+'%':black
export const linspace=(n,f)=>Array.from({length:n},(_,i)=>f(i/(n-1),i))
export function skin(b,color,opacity=.48) {
  return new b.T.MeshPhysicalMaterial({color,transparent:true,opacity,depthWrite:false,
    roughness:.19,metalness:.14,side:b.T.DoubleSide,clearcoat:.65})
}
export function ball(b,r,mat,x=0,y=0,z=0,parent,detail=32){
  return b.mesh(new b.T.SphereGeometry(r,detail,Math.max(10,detail/2)),mat,x,y,z,parent)
}
export function sockets(b,x=-.58,y=-1.26,w=3.08,d=1.9){
  base(b,x,y,0,w,d)
  b.box(w-.16,.04,d-.10,x,y+.08,0,b.chrome)
  for(const side of [-1,1])for(const a of [-1,1])
    b.cylinder(.06,.029,x+side*(w/2-.18),y+.111,a*(d/2-.15),b.brass,'y',undefined,6)
}
export function windowFrame(b,x,y,z,w,h,label){
  b.box(w+.16,h+.16,.178,x,y,z-.12,b.enamel)
  b.box(w+.014,h+.014,.05,x,y,z-.035,b.brass)
  b.box(w,h,.021,x,y,z-.014,b.rubber)
  for(const i of [-1,1])for(const j of [-1,1])b.bolt(x+i*(w/2+.039),y+j*(h/2+.039),z-.018)
  if(label)marks(b,label,x,y-h/2-.174,z,w*.84,.163)
}
export function toggle(b,name,x,y,z,choice,text,parent) {
  const knob=dialKnob(b,x,y,z,parent)
  marks(b,text,x,y-.287,z+.01,.68,.119,parent)
  return {knob,connect(api){tap(api,knob,name,'点黄铜钮'+text,choice)}}
}
export function moduleMeter(b,label,variable,title,vertical=false,x=1.645) {
  const m=meter(b,x,label)
  return {...m,connect(api){
    move(api,m.wheel,variable,title,vertical?'上拖旋钮增加读数':'右拖旋钮增加读数',vertical)
  },set(a,c,f){
    m.high(...a);m.low(...c)
    m.wheel.rotation.z=Math.PI*.77*(1-2*f)
  }}
}
// Points are in instrument coordinates. A single mesh is updated in place.
export function surfaceGrid(b,n,m,material,parent) {
  const {T}=b,geometry=new T.BufferGeometry()
  const pos=new T.BufferAttribute(new Float32Array((n+1)*(m+1)*3),3)
  const indices=[]
  for(let j=0;j<m;j++)for(let i=0;i<n;i++){
    const a=j*(n+1)+i,c=a+n+1
    indices.push(a,c,a+1,a+1,c,c+1)
  }
  geometry.setAttribute('position',pos)
  geometry.setIndex(indices)
  const part=b.mesh(geometry,material,0,0,0,parent)
  part.frustumCulled=false
  return {part,update(fn){
    for(let j=0;j<=m;j++)for(let i=0;i<=n;i++)pos.setXYZ(j*(n+1)+i,...fn(i/n,j/m))
    pos.needsUpdate=true
    geometry.computeVertexNormals()
    geometry.computeBoundingSphere()
  }}
}

export function plateArrow(b,material,parent,r=.018,head=.105){
  const span=segment(b,r,material,parent)
  const tip=b.mesh(new b.T.ConeGeometry(r*2.9,head,16),material,0,0,0,parent)
  const axis=new b.T.Vector3(0,1,0),d=new b.T.Vector3()
  return ([x,y,z],[u,v,w])=>{
    d.set(u-x,v-y,w-z)
    const length=d.length()
    tip.visible=length>1e-6
    const l=Math.min(head,length)
    d.normalize()
    tip.scale.y=l/head
    tip.position.set(u,v,w).addScaledVector(d,-l/2)
    if(tip.visible)tip.quaternion.setFromUnitVectors(axis,d)
    span([x,y,z],[u-l*d.x,v-l*d.y,w-l*d.z])
  }
}

// A clock and a pulling rod both advance a calibrated slider. Playback shares
// the ordinary input path so the recorded values, plot and model stay in sync.
export function sweep(scene,key,limit,step,rate){
  let api,position=0,updating=false
  function write(value){
    if(value===api.getValues()[key])return false
    updating=true
    try{api.applyValues({[key]:value})}finally{updating=false}
    return true
  }
  return {
    ...scene,
    connect(context){
      api=context
      scene.connect?.(api)
      api.setPlaying(false)
    },
    set(v,s){
      if(!updating){
        position=v[key]
        api.setPlaying(false)
      }
      scene.set(v,s,api)
    },
    reset(){api.setPlaying(false)},
    setPlaying(active){
      if(active && position>=limit){
        position=0
        write(0)
      }
    },
    frame(dt){
      if(!dt)return false
      position=Math.min(limit,position+rate*dt)
      const changed=write(+(Math.floor((position+1e-9)/step)*step).toFixed(6))
      if(position>=limit-1e-9){
        position=limit
        api.setPlaying(false)
      }
      return changed
    },
  }
}
