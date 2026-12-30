// The actuator sets the load. Piston displacement is proportional to volume
// in a constant-area chamber. All graphical dimensions are in model units.
import * as T from '../../weblec/sp5/vendor/three.module.js'
import { equipmentMaterial } from '../../labs/lab-equipment-materials.js'

const FLOOR = 32, PITCH = 54, LID = 227, R = 90, TAU = 2 * Math.PI
const clamp = (value, a, b) => Math.max(a, Math.min(b, value))
const defaultView = { yaw: .16, pitch: .18 }

// The dots illustrate density and speed, not an equation-of-state solver.
// Both renderers use the same sample, with a fixed number of molecules.
function makeParticles() {
  let seed = 1463
  const random = () => ((seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296)
  return Array.from({ length: 44 }, () => {
    const r = 80 * Math.sqrt(random()), a = TAU * random(), b = TAU * random()
    return {
      x: r * Math.cos(a), z: r * Math.sin(a), y: random(), phase: random() * TAU,
      vx: 29 * Math.cos(b), vz: 29 * Math.sin(b), vy: 35 * (random() - .5),
    }
  })
}

function advance(dots, dt, x) {
  const t = dt * Math.sqrt(x * (20 - 5 * x) / 20)
  for (const p of dots) {
    p.x += t * p.vx; p.z += t * p.vz; p.y += t * p.vy / (PITCH * x)
    if (p.y < 0 || p.y > 1) {
      p.y = p.y < 0 ? -p.y : 2 - p.y
      p.vy *= -1
    }
    const r2 = p.x ** 2 + p.z ** 2
    if (r2 > 80 ** 2) {
      const proj = 2 * (p.vx * p.x + p.vz * p.z) / r2
      p.vx -= proj * p.x; p.vz -= proj * p.z
      const inward = 160 / Math.sqrt(r2) - 1
      p.x *= inward; p.z *= inward
    }
    p.phase += 2 * t
  }
}

function paint(w, h, draw) {
  const canvas = document.createElement('canvas')
  canvas.width = w; canvas.height = h
  draw(canvas.getContext('2d'))
  const texture = new T.CanvasTexture(canvas)
  texture.colorSpace = T.SRGBColorSpace
  return texture
}

// A tiny procedurally lit studio. The dark flags and white strips give the
// aluminium rings, guide rod, and brass collets distinct highlights.
function studio() {
  const env = paint(512, 256, c => {
    const g = c.createLinearGradient(0, 0, 0, 256)
    ;['#f9fcff', '#bac8d6', '#4e6075', '#f1e8dc', '#e2edf7'].forEach((color, i) => g.addColorStop(i / 4, color))
    c.fillStyle = g; c.fillRect(0, 0, 512, 256)
    for (const [x, w, color] of [[2, 58, '#fff'], [68, 9, '#172533'], [92, 44, '#183044'], [124, 23, '#e4f6ff'],
      [171, 68, '#fff'], [251, 24, '#091827'], [289, 53, '#fff6e7'], [368, 35, '#173144'], [409, 65, '#fff'], [488, 14, '#fefeff']]) {
      c.fillStyle = color; c.fillRect(x, 48, w, 130)
    }
  })
  env.mapping = T.EquirectangularReflectionMapping
  return env
}

function model3d(host, canvas, context, dots) {
  const renderer = new T.WebGLRenderer({ canvas, context, antialias: true, alpha: true })
  renderer.setClearColor(0, 0)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  const scene = new T.Scene(), camera = new T.OrthographicCamera(-175, 175, 160, -160, .1, 1700)
  const env = studio()
  scene.environment = env
  scene.add(new T.HemisphereLight(0xf7fcff, 0xc6d1e6, 1.24))
  function light(x, y, z, power, color) {
    const lamp = new T.DirectionalLight(color, power)
    lamp.position.set(x, y, z); scene.add(lamp)
  }
  light(-5, 8, 6, 1.9, 0xfff5e5)
  light(3, 4, -5, 2, 0xd0efff)
  light(6, 2, 4, .46, 0xc4dcff)
  const steel = equipmentMaterial(T, 'brushedSteel')
  steel.color.setHex(0xd1d3d2); steel.roughness = .33
  const trim = equipmentMaterial(T, 'polishedSteel')
  const brass = equipmentMaterial(T, 'brass')
  brass.color.setHex(0xe2b36b); brass.roughness = .28
  const navy = equipmentMaterial(T, 'enamel')
  navy.color.setHex(0x14345a); navy.roughness = .33
  const rubber = equipmentMaterial(T, 'rubber')
  const blue = new T.MeshBasicMaterial({ color: 0x0d7387 })
  const mark = new T.MeshBasicMaterial({ color: 0xe7881d })
  const piston = new T.Group()
  scene.add(piston)
  function part(geo, m, y, owner = scene, x = 0, z = 0) {
    const mesh = new T.Mesh(geo, m)
    mesh.position.set(x, y, z)
    owner.add(mesh)
    return mesh
  }
  function drum(r, y, h, m, bevel = 0, owner = scene) {
    const b = Math.min(h * .48, bevel)
    const profile = [[0,0],[r-b,0],[r-.29*b,.29*b],[r,b],[r,h-b],[r-.29*b,h-.29*b],[r-b,h],[0,h]]
    const geo = b ? new T.LatheGeometry(profile.map(([a,c])=>new T.Vector2(a,c)), 96) :
      new T.CylinderGeometry(r, r, h, 96)
    return part(geo, m, y + (b ? 0 : h / 2), owner)
  }
  function peg(r, y, h, m, x, z, segments = 24) {
    part(new T.CylinderGeometry(r, r, h, segments), m, y+h/2, scene, x, z)
  }
  const shadow = paint(256, 256, c => {
    const g = c.createRadialGradient(128, 128, 0, 128, 128, 128)
    for (const [k,a] of [[0,.52],[.55,.38],[.73,.13],[1,0]]) g.addColorStop(k, 'rgba(15,43,65,'+a+')')
    c.fillStyle=g; c.fillRect(0,0,256,256)
  })
  const floor = part(new T.PlaneGeometry(345,345), new T.MeshBasicMaterial({
    map:shadow, transparent:true, depthWrite:false }), 0)
  floor.rotation.x = -Math.PI / 2
  floor.renderOrder = -8

  // The base and top flange share tie-rod lugs and captive hex nuts.
  drum(113, 1, 8, rubber, 3)
  drum(119, 6, 18, navy, 4)
  drum(118.8, 11, 1.5, brass)
  drum(116, 24, 3, trim, 1)
  drum(96, 27, 5, steel, 1.2)
  drum(90, 31, 1, blue)
  drum(115, LID, 5, trim, 1)
  drum(115, LID+5, 11, navy, 2)
  drum(108, LID+16, 2, steel, .8)
  for (const side of [-1, 1]) {
    const x = side * 104
    peg(4.1, 26, 203, trim, x, 0)
    for (const y of [27, LID-12, LID+17]) {
      peg(7, y, 9, brass, x, 0, 6)
      peg(6, y+8, 4, steel, x, 0)
    }
  }
  for (let i=0; i<6; i++) {
    const a = TAU * (i+.5) / 6
    peg(3.6, 27, 2.5, steel, 105*Math.sin(a), 105*Math.cos(a), 6)
  }

  // The annular actuator retracts into its housing as the chamber expands.
  drum(38, 245, 4, trim, 1)
  drum(30, 249, 8, brass, 2)
  drum(23, 257, 7, trim, 1)
  drum(36, 264, 18, navy, 3)
  drum(30, 282, 3, brass, 1)
  drum(20, 285, 1, steel, .35)
  for (let i=0; i<36; i++) {
    const a = TAU*i/36
    peg(1.1, 267, 12, navy, 35.6*Math.sin(a), 35.6*Math.cos(a), 8)
  }
  const rod = drum(10, 0, 1, trim)
  drum(20, 223, 4, brass, 1)
  drum(15, 220, 4, steel, 1)
  drum(87, 0, 5, steel, 1, piston)
  drum(88, 4, 5, rubber, 1, piston)
  drum(88, 9, 8, trim, 1.5, piston)
  drum(87, 17, 4, steel, 1.5, piston)
  drum(33, 21, 3, trim, 1, piston)
  drum(20, 24, 5, brass, 1.5, piston)
  drum(88.5, .4, 2.7, mark, 0, piston)

  // Render back glass, volume, and edge highlights in a stable order.
  const wall = (r,h,color,opacity,side,order) => {
    const m = new T.MeshBasicMaterial({color,opacity,transparent:true,depthWrite:false,side})
    const layer = part(new T.CylinderGeometry(r,r,h,96,1,true),m,FLOOR+h/2)
    layer.renderOrder = order
    return layer
  }
  wall(R,LID-FLOOR,0x9ac9e2,.22,T.BackSide,1)
  const gasBack = wall(88,1,0x08adcb,.36,T.BackSide,2)
  const gasFront = wall(88,1,0x00b9cf,.27,T.FrontSide,3)
  const glass = new T.ShaderMaterial({
    transparent:true, depthWrite:false,
    vertexShader: 'varying vec3 n; void main(){ n=normalMatrix*normal; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec3 n;
      void main(){
        vec3 normal=normalize(n);
        float u=normal.x;
        float edge=pow(1.-abs(normal.z),2.);
        float shine=.50*exp(-pow(abs(u+.73)*23.,2.))+.32*exp(-pow(abs(u-.81)*35.,2.))
                   +.12*exp(-pow(abs(u+.51)*6.,2.));
        gl_FragColor=vec4(mix(vec3(.23,.57,.68),vec3(1.),min(shine*4.,1.)),.036+.78*edge+shine);
      }`
  })
  part(new T.CylinderGeometry(R,R,LID-FLOOR,128,1,true),glass,(LID+FLOOR)/2).renderOrder=4
  const tick = new T.MeshBasicMaterial({color:0x16425c,transparent:true,opacity:.9,depthWrite:false})
  for (let i=1;i<=32;i++) {
    const major = i % 10 === 0, width = major ? .22 : i % 5 === 0 ? .16 : .085
    const geo = new T.CylinderGeometry(R+.4,R+.4,major?1.75:1,8,1,true,.85-width,width)
    part(geo,tick,FLOOR+PITCH*i/10).renderOrder=5
  }
  const molecule = new T.MeshStandardMaterial({color:0x028bb4,roughness:.25,metalness:.12})
  const beads = new T.InstancedMesh(new T.SphereGeometry(1,12,8),molecule,dots.length*2)
  beads.frustumCulled=false
  scene.add(beads)
  const matrix = new T.Matrix4()
  host.append(canvas)
  return {
    resize(w,h) {
      renderer.setSize(w,h,false)
      const half = Math.max(163, 135*h/w)
      camera.top=half; camera.bottom=-half
      camera.right=half*w/h; camera.left=-camera.right
      camera.updateProjectionMatrix()
    },
    draw(x,f,{ yaw,pitch }) {
      const y = FLOOR + PITCH*x
      piston.position.y = y
      rod.scale.y = 226-y-24
      rod.position.y = y+24 + rod.scale.y / 2
      for (const fill of [gasFront,gasBack]) {
        fill.scale.y = PITCH*x
        fill.position.y = FLOOR+PITCH*x/2
      }
      let i=0
      const pair = f===5, r = pair?2.75:3.6
      for (const p of dots) {
        const y0=FLOOR+7+(PITCH*x-14)*p.y
        const dx=pair?Math.cos(p.phase)*2.45:0, dy=pair?Math.sin(p.phase)*2.45:0
        beads.setMatrixAt(i++,matrix.makeScale(r,r,r).setPosition(p.x+dx,y0+dy,p.z))
        if(pair) beads.setMatrixAt(i++,matrix.makeScale(r,r,r).setPosition(p.x-dx,y0-dy,p.z))
      }
      beads.count=i; beads.instanceMatrix.needsUpdate=true
      const centre = 143-39*Math.sin(pitch)
      camera.position.set(Math.sin(yaw)*740, centre+Math.tan(pitch)*740, Math.cos(yaw)*740)
      camera.lookAt(0,centre,0)
      renderer.render(scene,camera)
    },
    dispose() {
      const mats=new Set()
      scene.traverse(p=>{
        p.geometry?.dispose()
        if(p.material) mats.add(p.material)
      })
      beads.dispose()
      for(const m of mats) m.dispose()
      env.dispose(); shadow.dispose(); renderer.dispose(); renderer.forceContextLoss(); canvas.remove()
    }
  }
}

// A vector projection for machines without WebGL 2. Both versions use a
// 54-unit stroke per litre, and project the same markers onto the barrel.
let drawingId=0
function vectorModel(host, dots) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg','svg')
  svg.setAttribute('viewBox','-165 -17 330 330')
  const prefix='cyl'+(++drawingId)
  const fill = id=>'url(#'+prefix+id+')'
  const grad = (id,colors)=>'<linearGradient id="'+prefix+id+'">'+colors.map((c,j)=>
    '<stop offset="'+j/(colors.length-1)+'" stop-color="'+c+'"/>').join('')+'</linearGradient>'
  const defs='<defs>'+grad('s',['#536674','#dce5e9','#fffdf5','#a9b4bf','#65798d','#a6bac9','#f3f2eb','#637788'])+
    grad('n',['#091f36','#345671','#234866','#11304d','#091e35','#2c506a'])+
    grad('b',['#825529','#fad286','#ffecb4','#c1904e','#926428','#f2d291'])+
    grad('g',['#139bb8','#7bdded','#3fd4e6','#2ebcd4','#00a2bc'])+
    '<radialGradient id="'+prefix+'dot" cx=".34" cy=".25" r=".8"><stop stop-color="#e8ffff"/><stop offset=".43" stop-color="#128db1"/><stop offset="1" stop-color="#00648e"/></radialGradient>'+
    '<radialGradient id="'+prefix+'shade"><stop stop-color="#1b3d5b" stop-opacity=".41"/><stop offset=".65" stop-color="#1c4767" stop-opacity=".22"/><stop offset="1" stop-color="#234662" stop-opacity="0"/></radialGradient></defs>'
  host.append(svg)
  return {
    resize(){},
    draw(x,f,{yaw,pitch}) {
      const t=Math.sin(pitch), y=254-PITCH*x
      const ellipse=(r,a,c)=>'<ellipse cy="'+a+'" rx="'+r+'" ry="'+r*t+'" fill="'+c+'"/>'
      function band(r,a,b,c,cap=false) {
        return '<path fill="'+c+'" d="M'+(-r)+' '+a+'a'+r+' '+r*t+' 0 0 0 '+(2*r)+' 0V'+b+'a'+r+' '+r*t+' 0 0 1 '+(-2*r)+' 0Z"/>'+
          (cap?ellipse(r,a,cap):'')
      }
      let body=defs+'<ellipse cy="284" rx="160" ry="32" fill="'+fill('shade')+'"/>'+
        band(111,276,284,'#192d3e')+band(119,263,279,fill('n'),fill('s'))+
        band(119,272,274,fill('b'))+band(116,259,263,fill('s'),'#b8c9d3')+
        band(95,254,259,fill('s'),'#579eb1')+
        '<g opacity=".36">'+band(90,59,254,'#bfe7f5','#94cddd')+'</g>'+
        '<g opacity=".62">'+band(88,y,254,fill('g'),fill('g'))+'</g>'
      for(const p of dots) {
        const u=p.x*Math.cos(yaw)-p.z*Math.sin(yaw)
        const dep=p.z*Math.cos(yaw)+p.x*Math.sin(yaw)
        const v=247-(PITCH*x-14)*p.y+dep*t
        const bead=(u,v,r)=>'<circle cx="'+u+'" cy="'+v+'" r="'+r+'" fill="'+fill('dot')+'"/>'
        const dx=2.4*Math.cos(p.phase),dy=2.4*Math.sin(p.phase)
        body+=f===5?bead(u+dx,v+dy,2.9)+bead(u-dx,v-dy,2.9):bead(u,v,3.75)
      }
      body+=band(88,y-20,y,fill('s'),'#d9dfe4')+band(88,y-3,y,'#de9038')+
        band(88,y-9,y-5,'#153248')+band(29,y-25,y-20,fill('b'),fill('b'))+
        band(10,65,y-25,fill('s'))+band(18,58,68,fill('b'))+
        '<path d="M-90 59V254M90 59V254" stroke="#6299ad" stroke-width="2"/>'+
        '<path d="M-68 69V261M75 67V260" stroke="white" stroke-width="6" opacity=".58"/>'+
        '<path d="M-55 71V263" stroke="white" stroke-width="16" opacity=".22"/>'
      for(let i=1;i<=32;i++){
        const a = .85 - yaw, w = i % 10 === 0 ? .22 : i % 5 === 0 ? .16 : .085
        if(Math.cos(a)>0) body+='<path stroke="#194d66" stroke-width="'+(i%10===0?2:1)+'" d="M'+(90*Math.sin(a))+' '+(254-PITCH*i/10+90*t*Math.cos(a))+'L'+(90*Math.sin(a-w))+' '+(254-PITCH*i/10+90*t*Math.cos(a-w))+'"/>'
      }
      for(const s of [-1,1]){
        body+='<g transform="translate('+s*104*Math.cos(yaw)+' '+s*104*t*Math.sin(yaw)+')">'+
          band(4,56,255,fill('s'))+band(7,248,259,fill('b'))+band(7,59,71,fill('b'))+'</g>'
      }
      svg.innerHTML=body+band(115,54,59,fill('s'))+band(115,42,54,fill('n'),fill('s'))+
        ellipse(107,41,'#becbd1')+band(38,37,41,fill('s'),fill('s'))+band(29,29,37,fill('b'))+
        band(23,22,29,fill('s'))+band(36,4,22,fill('n'),'#27465e')+band(30,1,4,fill('b'),'#d2b17f')
    },
    dispose(){svg.remove()}
  }
}

export function createPiston(host) {
  const canvas = document.createElement('canvas')
  const dots = makeParticles()
  let model
  try {
    const gl = canvas.getContext('webgl2', {alpha:true,antialias:true})
    if(gl) model = model3d(host,canvas,gl,dots)
  } catch {
    canvas.remove()
  }
  if(!model) model=vectorModel(host,dots)
  const image=host.lastElementChild
  Object.assign(image.style,{display:'block',width:'100%',height:'100%',cursor:'grab',touchAction:'none',userSelect:'none'})
  image.setAttribute('role','img')
  image.setAttribute('aria-label',canvas === image ? '可拖动旋转的三维活塞量热台':'活塞量热台示意图')
  const motion=window.matchMedia('(prefers-reduced-motion: reduce)')
  const view={...defaultView}
  let x=1, f=3, drag=null, frame=0, last=0, visible=true, destroyed=false
  function draw(){if(!destroyed)model.draw(x,f,view)}
  function tick(time){
    frame=0
    if(!visible || destroyed || motion.matches) return
    if(time-last>=1000/24){
      advance(dots,Math.min(.06,(time-last)/1000),x)
      last=time
      draw()
    }
    frame=requestAnimationFrame(tick)
  }
  function resume(){if(!frame && !destroyed && !motion.matches && visible) frame=requestAnimationFrame(tick)}
  function resize(){
    if(host.clientWidth && host.clientHeight){
      model.resize(host.clientWidth,host.clientHeight)
      draw()
    }
  }
  const size=new ResizeObserver(resize)
  size.observe(host)
  const watch = new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;resume()})
  watch.observe(host)
  motion.addEventListener('change',resume)
  image.onpointerdown=e=>{
    if(e.button!==0 || drag)return
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,...view}
    image.setPointerCapture(e.pointerId)
    image.style.cursor='grabbing'
  }
  image.onpointermove=e=>{
    if(!drag||drag.id!==e.pointerId)return
    view.yaw=drag.yaw-(e.clientX-drag.x)*.013
    if(image !== canvas) view.yaw = clamp(view.yaw,-.4,.45)
    view.pitch=clamp(drag.pitch+(e.clientY-drag.y)*.005,.055,image === canvas ? .32 : .22)
    draw()
  }
  image.onlostpointercapture=()=>{drag=null;image.style.cursor='grab'}
  resize();resume()
  return {
    update(volume,dof=3){x=clamp(Number(volume)||1,1,3);f=Number(dof);draw()},
    reset(){Object.assign(view,defaultView);draw()},
    destroy(){
      destroyed=true
      cancelAnimationFrame(frame)
      size.disconnect();watch.disconnect()
      motion.removeEventListener('change',resume)
      image.onpointerdown=image.onpointermove=image.onlostpointercapture=null
      model.dispose()
    }
  }
}
