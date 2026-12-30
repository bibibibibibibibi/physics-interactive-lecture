import { equipmentMaterial, surfaceGrain } from './lab-equipment-materials.js';

// Scale and finish are chosen for a readable teaching instrument. The shaft,
// jackets and indicators remain independent three-dimensional parts.
// Preload this experiment's two local photo assets with the module. A slow or
// missing photo still leaves the window-card studio ready for the first frame.
async function readWorkshopPhoto() {
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), 4000);
  async function local(path) {
    const source = globalThis.__LAB_IMAGES__?.[path] ?? new URL(path, import.meta.url);
    const response = await fetch(source, { signal: abort.signal });
    if (!response.ok) throw new Error('Workshop image unavailable');
    return response;
  }
  try {
    const [packed, blob] = await Promise.all([
      local('./andrews-lab-light.rgbe').then(response => response.arrayBuffer()),
      local('./andrews-lab-room.jpg').then(response => response.blob()),
    ]);
    if (packed.byteLength !== 256 * 128 * 4) return null;
    const image = new Image();
    const src = URL.createObjectURL(blob);
    try {
      image.src = src;
      await image.decode();
    } finally { URL.revokeObjectURL(src); }
    return { rgbe: new Uint8Array(packed), image };
  } catch {
    return null;
  } finally { clearTimeout(timer); }
}
const workshopPhoto = typeof document === 'undefined' ? null : await readWorkshopPhoto();

function linearPanorama(T, rgbe) {
  const pixels = new Uint16Array(rgbe.length);
  const half = T.DataUtils.toHalfFloat;
  for (let i=0; i<rgbe.length; i+=4) {
    const gain = rgbe[i+3] ? 2 ** (rgbe[i+3] - 136) : 0;
    pixels[i]=half(rgbe[i]*gain); pixels[i+1]=half(rgbe[i+1]*gain);
    pixels[i+2]=half(rgbe[i+2]*gain); pixels[i+3]=0x3c00;
  }
  const map = new T.DataTexture(pixels,256,128,T.RGBAFormat,T.HalfFloatType);
  map.colorSpace=T.LinearSRGBColorSpace; map.mapping=T.EquirectangularReflectionMapping;
  map.flipY=true; map.magFilter=map.minFilter=T.LinearFilter; map.needsUpdate=true;
  return map;
}
export function workshopLighting(T, scene, renderer) {
  scene.background = new T.Color(0xc7d0d1);
  scene.fog = new T.FogExp2(0xc7d0d1, .046);
  scene.environmentIntensity = .58;
  scene.children.filter(o => o.isLight).forEach(light => scene.remove(light));
  scene.add(new T.HemisphereLight(0xfff7e7, 0x788990, .51));
  const key = new T.DirectionalLight(0xfff4e0, 1.75);
  key.position.set(-4.2, 7.2, 4.5);
  key.target.position.set(0, -.5, 0);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { left:-4.8, right:4.8, top:4.1, bottom:-5.1, near:.3, far:19 });
  key.shadow.camera.updateProjectionMatrix();
  key.shadow.bias = -.0003;
  key.shadow.normalBias = .012;
  key.shadow.radius = 6;
  key.shadow.blurSamples = 8;
  scene.add(key, key.target);
  const rim = new T.DirectionalLight(0xe1f0ff, 1.18);
  rim.position.set(2.6, 4.5, -4.7);
  scene.add(rim);
  if (!renderer) return;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = .99;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.VSMShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;

  // Off-camera softboxes make alternating bright and dark reflections on
  // machined cylinders. They illuminate the model in its world coordinates.
  const studio = new T.Scene();
  studio.background = new T.Color().setRGB(.24,.27,.28);
  let photographicLight, photographicBackdrop;
  if (workshopPhoto) {
    photographicLight=linearPanorama(T,workshopPhoto.rgbe);
    studio.background = photographicLight;
    studio.backgroundRotation.y = 1.40;
    studio.backgroundIntensity = .70;
    photographicBackdrop = new T.Texture(workshopPhoto.image);
    photographicBackdrop.colorSpace=T.SRGBColorSpace;
    photographicBackdrop.mapping=T.EquirectangularReflectionMapping;
    photographicBackdrop.needsUpdate=true;
    scene.background=photographicBackdrop;
    scene.backgroundRotation.y=studio.backgroundRotation.y;
    scene.backgroundIntensity=.92;
  }
  const plane = new T.PlaneGeometry(1,1);
  function card(x,y,z,w,h,r,g,b) {
    const material = new T.MeshBasicMaterial({color:new T.Color().setRGB(r,g,b)});
    const light = new T.Mesh(plane,material);
    light.position.set(x,y,z);
    light.lookAt(0,0,0);
    light.scale.set(w,h,1);
    studio.add(light);
  }
  card(-6,3,4,4.2,8, 4.8,4.6,4.1);
  card(-5.8,3,4.6,.12,8, .13,.14,.15);
  card(3.7,2,-5,2.5,7, 3.2,3.7,4);
  card(0,7,0,5,5, 2.8,2.9,3);
  card(5,.3,3,2,7, .075,.085,.095);
  card(5,1,2.4,.56,6, 2.4,2.5,2.65);
  card(-1,-4,1,11,11, .11,.12,.115);
  const generator = new T.PMREMGenerator(renderer);
  const target = generator.fromScene(studio,.018,.1,30);
  scene.environment = target.texture;
  studio.children.forEach(o => o.material.dispose());
  plane.dispose();
  generator.dispose();
  photographicLight?.dispose();
  return { dispose() {
    scene.environment=null;
    scene.background=null;
    target.dispose();
    photographicBackdrop?.dispose();
  }};
}

export function slab(T, parent, width, depth, bottom, top, radius, bevel, material) {
  const x = width/2 - bevel, z = depth/2 - bevel, r = radius;
  const shape = new T.Shape();
  shape.moveTo(-x+r,-z);
  shape.lineTo(x-r,-z); shape.quadraticCurveTo(x,-z,x,-z+r);
  shape.lineTo(x,z-r); shape.quadraticCurveTo(x,z,x-r,z);
  shape.lineTo(-x+r,z); shape.quadraticCurveTo(-x,z,-x,z-r);
  shape.lineTo(-x,-z+r); shape.quadraticCurveTo(-x,-z,-x+r,-z);
  const geom = new T.ExtrudeGeometry(shape,{ depth:top-bottom-2*bevel, bevelEnabled:true,
    bevelThickness:bevel, bevelSize:bevel, bevelSegments:4, curveSegments:10 });
  const body = new T.Mesh(geom,material);
  body.rotation.x = -Math.PI/2;
  body.position.y = bottom+bevel;
  parent.add(body);
  return body;
}

function makerPlate(T, bench) {
  const c = document.createElement('canvas');
  c.width=768; c.height=84;
  const ctx=c.getContext('2d');
  ctx.fillStyle='#2c3537'; ctx.fillRect(0,0,c.width,c.height);
  ctx.fillStyle='#f4f0e7'; ctx.font='500 38px system-ui,sans-serif';
  ctx.textBaseline='middle'; ctx.fillText('CO₂   等温压缩仪',24,42);
  ctx.fillStyle='#c3c9c8'; ctx.textAlign='right'; ctx.font='500 22px system-ui,sans-serif';
  ctx.fillText('p – V',738,42);
  const map=new T.CanvasTexture(c); map.colorSpace=T.SRGBColorSpace; map.anisotropy=4;
  const plate=new T.Mesh(new T.PlaneGeometry(1.42,.155),
    new T.MeshStandardMaterial({map,roughness:.42,metalness:.25}));
  plate.position.set(-.95,-1.754,1.164);
  bench.add(plate);
}

// A soft occlusion footprint at the bench and the four feet supplements the
// directional shadow. Its elongated footprint follows the actual base.
export function contactShadow(T, worktopY) {
  const c=document.createElement('canvas');
  c.width=384; c.height=256;
  const ctx=c.getContext('2d');
  ctx.filter='blur(14px)';
  ctx.fillStyle='rgba(22,30,33,.46)';
  ctx.fillRect(74,61,237,137);
  ctx.filter='blur(3px)';
  ctx.fillStyle='rgba(16,19,21,.72)';
  for(const x of [87,297]) for(const y of [72,184]) {
    ctx.beginPath(); ctx.ellipse(x,y,9,7,0,0,2*Math.PI); ctx.fill();
  }
  const texture = new T.CanvasTexture(c);
  texture.colorSpace=T.SRGBColorSpace;
  const shadow = new T.Mesh(new T.PlaneGeometry(6.5,4.35),
    new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}));
  shadow.rotation.x=-Math.PI/2; shadow.position.set(.12,worktopY+.002,0);
  return shadow;
}

export function laboratoryTable(T, scene, worktopY, worktopMaterial, frameMaterial, feetMaterial, floorMaterial, name = 'Andrews laboratory table') {
  const table=new T.Group();
  table.name=name;
  scene.add(table);
  const underside=worktopY-.19, floorY=-4.49, footHeight=.075;
  const legX=2.58, legZ=1.26;
  const worktop=slab(T,table,5.95,3.21,underside,worktopY,.08,.019,worktopMaterial);
  worktop.name='Tabletop';

  function framePart(width, height, depth, x, y, z, material, name) {
    const part=new T.Mesh(new T.BoxGeometry(width,height,depth),material);
    part.name=name;
    part.position.set(x,y,z);
    table.add(part);
  }
  const legBottom=floorY+footHeight;
  for (const x of [-legX,legX]) for (const z of [-legZ,legZ]) {
    framePart(.20,underside-legBottom,.20,x,(legBottom+underside)/2,z,frameMaterial,'Table leg');
    framePart(.25,footHeight,.25,x,floorY+footHeight/2,z,feetMaterial,'Table foot');
  }
  for (const z of [-legZ,legZ]) {
    framePart(2*legX,.18,.12,0,underside-.09,z,frameMaterial,'Table apron');
  }
  for (const x of [-legX,legX]) {
    framePart(.12,.13,2*legZ,x,floorY+.55,0,frameMaterial,'Table stretcher');
  }
  framePart(2*legX,.13,.12,0,floorY+.55,-legZ,frameMaterial,'Table stretcher');
  for (const part of table.children) {
    part.castShadow=true;
    part.receiveShadow=true;
  }

  // Fade the rendered floor into the photographic room past the table.
  const maskCanvas=document.createElement('canvas');
  maskCanvas.width=maskCanvas.height=128;
  const mask=maskCanvas.getContext('2d');
  const fade=mask.createRadialGradient(64,64,19,64,64,62);
  fade.addColorStop(0,'white');
  fade.addColorStop(1,'black');
  mask.fillStyle=fade;
  mask.fillRect(0,0,128,128);
  floorMaterial.alphaMap=new T.CanvasTexture(maskCanvas);
  floorMaterial.transparent=true;
  floorMaterial.depthWrite=false;
  const floor=new T.Mesh(new T.PlaneGeometry(31,31),floorMaterial);
  floor.name='Workshop floor';
  floor.rotation.x=-Math.PI/2;
  floor.position.y=floorY;
  floor.receiveShadow=true;
  scene.add(floor);
}

export function createAndrewsBench(THREE, scene, renderer) {
  const T=THREE;
  const env=workshopLighting(T,scene,renderer);
  const brushed=surfaceGrain(T,true), powder=surfaceGrain(T,false);
  const metal=(color,metalness,roughness,roughnessMap) => new T.MeshStandardMaterial({
    color, metalness, roughness, roughnessMap:roughnessMap || null,
  });
  const materials={
    steel:equipmentMaterial(T,'brushedSteel',brushed), polished:equipmentMaterial(T,'polishedSteel',brushed),
    dark:equipmentMaterial(T,'darkMetal',brushed), brass:equipmentMaterial(T,'brass',brushed),
    paint:equipmentMaterial(T,'enamel',powder), ivory:equipmentMaterial(T,'housing',powder),
    rubber:equipmentMaterial(T,'rubber',powder),
  };
  const bench=new T.Group(); bench.name='Andrews apparatus'; scene.add(bench);
  slab(T,bench,4.48,2.26,-1.89,-1.62,.16,.04,materials.dark);
  slab(T,bench,4.49,2.32,-1.86,-1.615,.16,.042,materials.ivory);
  slab(T,bench,4.40,2.22,-1.632,-1.58,.12,.013,metal(0x79817e,.72,.54,brushed));
  function cylinder(radius,height,x,y,z,material,segments=32) {
    const item=new T.Mesh(new T.CylinderGeometry(radius,radius,height,segments),material);
    item.position.set(x,y,z); bench.add(item); return item;
  }
  const worktopY=-2.015;
  for(const x of [-1.91,1.91]) for(const z of [-.90,.90]) {
    cylinder(.137,.115,x,-1.9575,z,materials.rubber);
    cylinder(.112,.048,x,-1.886,z,materials.dark);
    cylinder(.052,.011,x,-1.576,z,materials.polished);
    cylinder(.019,.002,x,-1.5695,z,materials.dark,6);
  }
  makerPlate(T,bench);
  laboratoryTable(T,scene,worktopY,
    equipmentMaterial(T,'worktop',powder),equipmentMaterial(T,'frame',powder),materials.rubber,
    metal(0x8a908b,.02,.94,powder));
  scene.add(contactShadow(T,worktopY));
  return {bench, materials, env};
}
