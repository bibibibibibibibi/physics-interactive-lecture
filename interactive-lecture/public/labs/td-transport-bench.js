import { dialKnob, marks } from './td-kinetics.js'

// Physical details shared by the transport experiments on the Andrews table.
export const frontCamera={position:[1.52,1.37,8.74],target:[0,-.10,0],zoom:1.32,framingAspect:1.11}
export const batches=[['0','甲'],['1','乙'],['2','丙'],['3','丁']]
export const newBatch=v=>({batch:String((+v.batch+1)%batches.length)})
export const roundOff=x=>Number(x.toFixed(4))

export function meter(b,x=1.694,caption='调节',z=-.06) {
  const {box,bolt,enamel,steel,display,support}=b
  support(x,-1.18,z,.15)
  box(1.049,2.385,1.02,x,-.022,z,enamel)
  box(.99,.039,.993,x,-1.22,z,steel)
  for(const i of [-1,1])for(const j of [-1,1])bolt(x+.448*i,-.022+1.115*j,z+.523)
  for(let j=0;j<6;j++)box(.031,.015,.57,x+.523,.84-j*.067,z,b.rubber)
  const high=display(x,.744,z+.651,.786,.439)
  const low=display(x,.042,z+.651,.786,.439)
  const wheel=dialKnob(b,x,-.661,z+.554)
  marks(b,caption,x,-1.004,z+.52,.69,.146)
  return {high,low,wheel}
}

export function tube(b,points,material,r=.026,parent) {
  const curve=new b.T.CatmullRomCurve3(points.map(p=>new b.T.Vector3(...p)))
  return b.mesh(new b.T.TubeGeometry(curve,36,r,10,false),material,0,0,0,parent)
}

// A cylinder of arbitrary length with its end points in the local frame.
export function segment(b,r,material,parent) {
  const part=b.cylinder(r,1,0,0,0,material,'y',parent,10)
  const Y=new b.T.Vector3(0,1,0), dir=new b.T.Vector3()
  part.castShadow=false
  return ([x,y,z],[u,v,w])=>{
    dir.set(u-x,v-y,w-z)
    const length=dir.length()
    part.visible=length>1e-7
    if(!part.visible)return
    part.scale.y=length
    part.position.set((x+u)/2,(y+v)/2,(z+w)/2)
    part.quaternion.setFromUnitVectors(Y,dir.normalize())
  }
}

export function trace(b,parent,color,n) {
  const T=b.T,geometry=new T.BufferGeometry()
  const positions=new T.BufferAttribute(new Float32Array(n*3),3)
  geometry.setAttribute('position',positions)
  const path=new T.Line(geometry,new T.LineBasicMaterial({color,transparent:true,opacity:.91}))
  path.frustumCulled=false
  parent.add(path)
  return points=>{
    for(let i=0;i<points.length;i++)positions.setXYZ(i,...points[i])
    geometry.setDrawRange(0,points.length)
    positions.needsUpdate=true
  }
}

export function bead(b,r,color,parent) {
  const mat=new b.T.MeshStandardMaterial({color,emissive:color,emissiveIntensity:.35,metalness:.19,roughness:.21})
  return b.mesh(new b.T.SphereGeometry(r,32,20),mat,0,0,0,parent)
}

export function lit(b,color) {
  return new b.T.MeshBasicMaterial({color})
}

