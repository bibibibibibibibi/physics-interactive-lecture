import { workshopLighting } from './andrews-bench.js';
import { equipmentMaterial, surfaceGrain } from './lab-equipment-materials.js';

const unitsPerMeter = 4.6;
const measurementHeight = .88;
const rimRadius = 1.62;

function canvasTexture(T, width, height, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  draw?.(ctx, width, height);
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 4;
  return { texture, ctx, width, height };
}

function rectOutline(T, width, depth, radius) {
  const x = width / 2, z = depth / 2;
  const shape = new T.Shape();
  shape.moveTo(-x + radius,-z);
  shape.lineTo(x - radius,-z);
  shape.quadraticCurveTo(x,-z,x,-z + radius);
  shape.lineTo(x,z - radius);
  shape.quadraticCurveTo(x,z,x - radius,z);
  shape.lineTo(-x + radius,z);
  shape.quadraticCurveTo(-x,z,-x,z - radius);
  shape.lineTo(-x,-z + radius);
  shape.quadraticCurveTo(-x,-z,-x + radius,-z);
  return shape;
}

export function createAngularRig({ THREE: T, scene, renderer }) {
  const environment = workshopLighting(T, scene, renderer);
  const lights = scene.children.filter(object => object.isLight);
  const lighting = {
    background: scene.background, fog: scene.fog, environment: scene.environment,
    environmentIntensity: scene.environmentIntensity, backgroundIntensity: scene.backgroundIntensity,
    backgroundRotation: scene.backgroundRotation.clone(),
  };
  const renderSettings = renderer && {
    toneMapping: renderer.toneMapping, toneMappingExposure: renderer.toneMappingExposure,
    shadows: renderer.shadowMap.enabled, shadowType: renderer.shadowMap.type,
    autoUpdateShadows: renderer.shadowMap.autoUpdate,
  };
  const brushed = surfaceGrain(T, true);
  const powder = surfaceGrain(T, false);
  const steel = equipmentMaterial(T, 'brushedSteel', brushed);
  const chrome = equipmentMaterial(T, 'polishedSteel', brushed);
  const blackSteel = equipmentMaterial(T, 'darkMetal', brushed);
  const machinedDisk = equipmentMaterial(T, 'brushedSteel');
  const paint = equipmentMaterial(T, 'enamel', powder);
  const pale = equipmentMaterial(T, 'housing', powder);
  const rubber = equipmentMaterial(T, 'rubber', powder);
  const gold = equipmentMaterial(T, 'brass', brushed);
  const orange = finish(0xc47c35,.45,.39,brushed);
  const tool = new T.Group();
  tool.name = 'Angular momentum apparatus';
  const rotor = new T.Group(), surroundings = new T.Group();
  rotor.name = 'Angular momentum rotor';
  tool.add(rotor);
  scene.add(surroundings, tool);

  function finish(color, metalness, roughness, roughnessMap) {
    return new T.MeshStandardMaterial({ color, metalness, roughness, roughnessMap });
  }
  function mesh(parent, geometry, material, x = 0, y = 0, z = 0, shade = true) {
    const shape = new T.Mesh(geometry, material);
    shape.position.set(x,y,z);
    shape.castShadow = shape.receiveShadow = shade;
    parent.add(shape);
    return shape;
  }
  function cylinder(parent, radius, height, material, x, y, z, segments = 44) {
    return mesh(parent,new T.CylinderGeometry(radius,radius,height,segments),material,x,y,z);
  }
  function rounded(parent,width,depth,height,bevel,radius,material,x,y,z,shade = true) {
    const profile = rectOutline(T,width - bevel * 2,depth - bevel * 2,radius);
    const geometry = new T.ExtrudeGeometry(profile,{
      depth:height - bevel * 2,bevelEnabled:true,bevelSegments:3,bevelThickness:bevel,bevelSize:bevel,curveSegments:12,
    });
    geometry.translate(0,0,-(height - bevel * 2) / 2);
    geometry.rotateX(-Math.PI / 2);
    return mesh(parent,geometry,material,x,y,z,shade);
  }
  function turned(parent, profile, material, x=0, y=0, z=0) {
    return mesh(parent,new T.LatheGeometry(profile.map(([r,h]) => new T.Vector2(r,h)),112),material,x,y,z);
  }
  function ring(parent, radius, thickness, material, y, x=0, z=0) {
    const part = mesh(parent,new T.TorusGeometry(radius,thickness,10,112),material,x,y,z);
    part.rotation.x = -Math.PI / 2;
    return part;
  }
  function bolt(parent, x, y, z, radius = .040) {
    cylinder(parent,radius*1.18,.012,blackSteel,x,y,z,20);
    cylinder(parent,radius,.023,steel,x,y+.015,z,6);
    cylinder(parent,radius*.42,.0025,blackSteel,x,y+.028,z,6);
  }

  const bench = new T.Group();
  bench.name = 'Laboratory bench and supports';
  surroundings.add(bench);
  const floorY = -4.78, topY = -.931;
  const frame = equipmentMaterial(T, 'frame', powder);
  const worktop = equipmentMaterial(T, 'worktop', powder);
  rounded(bench,6.60,4.42,.18,.022,.12,blackSteel,.15,topY-.118,-.08);
  const surface = rounded(bench,6.61,4.43,.20,.025,.12,worktop,.15,topY-.10,-.08);
  surface.name = 'Laboratory worktop';
  for (const z of [-1.75,1.59]) {
    rounded(bench,5.76,.23,.30,.035,.075,frame,.15,-1.25,z);
  }
  const footOcclusion = canvasTexture(T,128,128,(ctx,w,h)=>{
    const glow=ctx.createRadialGradient(w*.5,h*.5,w*.095,w*.5,h*.5,w*.49);
    glow.addColorStop(0,'rgba(10,22,26,.55)');
    glow.addColorStop(.45,'rgba(13,23,27,.27)');
    glow.addColorStop(1,'rgba(14,29,34,0)');
    ctx.fillStyle=glow;
    ctx.fillRect(0,0,w,h);
  });
  const footShadow = new T.MeshBasicMaterial({map:footOcclusion.texture,transparent:true,depthWrite:false});
  for (const x of [-2.65,2.95]) {
    // Welded side frame with two uprights and a lower cross rail.
    rounded(bench,.21,3.48,.28,.031,.065,frame,x,-1.25,-.08);
    rounded(bench,.19,3.43,.21,.028,.061,frame,x,-3.64,-.08);
    for (const z of [-1.75,1.59]) {
      const top = -1.143, bottom = floorY+.214;
      const leg = rounded(bench,.245,.255,top-bottom,.026,.079,frame,x,(top+bottom)/2,z);
      leg.name = 'Steel bench leg';
      rounded(bench,.285,.298,.15,.019,.075,frame,x,bottom+.071,z);
      cylinder(bench,.069,.158,steel,x,floorY+.174,z,28);
      cylinder(bench,.154,.050,blackSteel,x,floorY+.095,z,36);
      const foot = cylinder(bench,.178,.079,rubber,x,floorY+.0395,z,44);
      foot.name = 'Leveling foot';
      const shadow = mesh(surroundings,new T.PlaneGeometry(.88,.88),footShadow,x,floorY+.003,z,false);
      shadow.rotation.x=-Math.PI/2;
    }
  }
  rounded(bench,5.64,.176,.210,.030,.068,frame,.15,-3.63,-1.75);
  const tiles = canvasTexture(T,256,256,(ctx,w,h)=>{
    const tone=ctx.createLinearGradient(0,0,w,h);
    tone.addColorStop(0,'#a4afaf');
    tone.addColorStop(.5,'#aab4b4');
    tone.addColorStop(1,'#a5afaf');
    ctx.fillStyle=tone;
    ctx.fillRect(0,0,w,h);
    ctx.strokeStyle='#94a2a3';
    ctx.lineWidth=1.1;
    ctx.strokeRect(.5,.5,w-1,h-1);
  }).texture;
  tiles.wrapS=tiles.wrapT=T.RepeatWrapping;
  tiles.repeat.set(28,28);
  const floor = mesh(surroundings,new T.PlaneGeometry(110,110),
    new T.MeshStandardMaterial({color:0x9ba6a9,map:tiles,roughness:.93,roughnessMap:powder}),
    0,floorY,0);
  floor.name = 'Laboratory floor';
  floor.rotation.x=-Math.PI/2;
  floor.castShadow=false;

  // A real floor-to-wall junction also anchors the scene when seen from above.
  const plaster = finish(0xb5bbb6,0,.90,powder);
  const trim = finish(0x738083,.12,.68,powder);
  const glazing = finish(0x9baeb2,.02,.53);
  // Interior faces remain single-sided so orbiting behind the wall is unobstructed.
  const wallPanel = (width,height,material,x,y,z) =>
    mesh(surroundings,new T.PlaneGeometry(width,height),material,x,y,z,false);
  wallPanel(82,11.9,plaster,0,floorY+5.95,-8.82);
  wallPanel(82,.27,trim,0,floorY+.135,-8.742);
  wallPanel(82,.036,pale,0,floorY+.289,-8.737);
  wallPanel(9.75,4.35,trim,-2.85,1.76,-8.722);
  for (const x of [-6.04,-2.85,.34]) {
    wallPanel(3.13,4.13,glazing,x,1.76,-8.709);
  }
  wallPanel(9.84,.087,pale,-2.85,-.429,-8.693);
  const footprint = canvasTexture(T,256,192,(ctx,w,h)=>{
    ctx.filter='blur(12px)';
    ctx.fillStyle='rgba(13,21,19,.43)';
    ctx.fillRect(30,29,w-60,h-58);
    ctx.filter='blur(5px)';
    ctx.fillStyle='rgba(13,20,18,.56)';
    for (const x of [38,w-38]) for(const y of [37,h-37]) {
      ctx.beginPath(); ctx.ellipse(x,y,12,8,0,0,2*Math.PI); ctx.fill();
    }
  });
  const contact = mesh(surroundings,new T.PlaneGeometry(6.02,4.35),
    new T.MeshBasicMaterial({map:footprint.texture,transparent:true,depthWrite:false}),
    .14,-.929,.03,false);
  contact.rotation.x=-Math.PI/2;
  for(const x of [-1.98,2.29]) for(const z of [-1.42,1.44]) {
    cylinder(tool,.161,.128,rubber,x,-.867,z).name='Instrument rubber foot';
    cylinder(tool,.125,.031,blackSteel,x,-.785,z);
  }
  rounded(tool,4.95,3.40,.18,.032,.15,blackSteel,.15,-.73,.03);
  rounded(tool,4.96,3.42,.275,.048,.19,pale,.15,-.593,.03);
  rounded(tool,4.79,3.26,.076,.016,.12,paint,.15,-.437,.03);
  for(const x of [-2.07,2.38]) for(const z of [-1.43,1.48]) bolt(tool,x,-.392,z,.047);

  // Wide cast bearing shell and its independently mounted rotating spindle.
  turned(tool,[[0,-.395],[.64,-.395],[.644,-.360],[.597,-.336],[.550,-.324],[.512,-.286],
    [.488,-.230],[.440,-.145],[.394,.054],[.368,.23],[.385,.266],[.409,.292],
    [.410,.349],[.365,.373],[.308,.384],[0,.384]],paint);
  turned(tool,[[.298,.367],[.350,.367],[.378,.387],[.378,.433],[.351,.451],[.282,.455],
    [.282,.377],[.298,.367]],steel);
  turned(rotor,[[.166,.43],[.273,.43],[.273,.477],[.244,.486],[.244,.543],
    [.346,.565],[.408,.604],[.408,.640],[0,.640]],chrome);
  for(let i=0;i<5;i++) {
    const a=i*2*Math.PI/5;
    bolt(tool,.538*Math.cos(a),-.323,.538*Math.sin(a),.051);
  }

  // Single flag allows the fixed fork sensor to time one pulse per revolution.
  turned(rotor,[[0,.582],[.382,.582],[1.505,.591],[1.559,.604],[1.600,.622],
    [1.618,.652],[1.620,.680],[1.613,.700],[1.580,.712],[0,.712]],machinedDisk);
  turned(rotor,[[1.610,.641],[1.621,.649],[1.624,.680],[1.615,.690]],blackSteel);
  ring(rotor,1.557,.004,steel,.712);
  ring(rotor,1.540,.004,blackSteel,.713);
  const flag = mesh(rotor,new T.BoxGeometry(.115,.037,.115),orange,rimRadius,.674,0);
  flag.name='One pulse per revolution';
  mesh(rotor,new T.BoxGeometry(.087,.006,.148),orange,1.576,.715,0,false);
  for(const a of [Math.PI/4,3*Math.PI/4,5*Math.PI/4,7*Math.PI/4])
    bolt(rotor,1.397*Math.cos(a),.713,1.397*Math.sin(a),.033);

  // Brackets, two stainless guide shafts, and an etched ruler rotate with the disk.
  const rail = new T.Group(); rotor.add(rail);
  for(const z of [-.105,.105]) {
    const dowel = cylinder(rail,.039,3.00,chrome,0,.799,z,44);
    dowel.rotation.z=Math.PI/2;
  }
  for(const x of [-1.493,1.493]) {
    rounded(rail,.192,.402,.128,.019,.055,blackSteel,x,.789,0);
    for(const z of [-.138,.138]) bolt(rail,x,.849,z,.027);
  }
  const ruler = canvasTexture(T,1536,188,(ctx,w,h)=>{
    const tint=ctx.createLinearGradient(0,0,0,h);
    tint.addColorStop(0,'#a3b0b0');
    tint.addColorStop(.28,'#d1d8d2');
    tint.addColorStop(.90,'#dfddd2');
    tint.addColorStop(1,'#b3bcba');
    ctx.fillStyle=tint;
    ctx.fillRect(0,0,w,h);
    ctx.fillStyle='#273736';
    ctx.font='700 44px Arial,sans-serif';
    ctx.textAlign='center';
    for(const sign of [-1,1]) for(let centimeter=8;centimeter<=30;centimeter++) {
      const pixel=w/2 + sign*(centimeter*unitsPerMeter/100)*w/2.87;
      const major=centimeter%4===0 || centimeter===30;
      ctx.fillRect(pixel-1.2,0,2.4,major?61:39);
      if(major) ctx.fillText(centimeter,pixel,centimeter===30?174:124);
    }
    ctx.fillText('r · cm',w/2,h-38);
  });
  const scale = mesh(rail,new T.PlaneGeometry(2.87,.291),
    new T.MeshStandardMaterial({map:ruler.texture,roughness:.54,metalness:.10}),0,.748,.236,false);
  scale.rotation.x=-Math.PI/2;
  const rulerMount = rounded(rail,2.96,.332,.026,.005,.034,blackSteel,0,.732,.238);
  rulerMount.castShadow=false;
  turned(rotor,[[0,.705],[.219,.705],[.224,.723],[.220,.767],[.199,.780],
    [.188,.818],[.157,.857],[.117,.871],[0,.871]],steel);
  cylinder(rotor,.085,.022,blackSteel,0,.881,0,32);
  cylinder(rotor,.032,.0025,chrome,0,.893,0,6);

  const weights = [], carriages = [];
  for(const direction of [-1,1]) {
    const carrier = new T.Group(); rotor.add(carrier);
    for(const z of [-.106,.106]) {
      const sleeve = cylinder(carrier,.071,.246,blackSteel,0,.798,z,32);
      sleeve.rotation.z=Math.PI/2;
      for(const sign of [-1,1]) {
        const bushing = cylinder(carrier,.059,.016,gold,sign*.128,.798,z,36);
        bushing.rotation.z=Math.PI/2;
      }
    }
    const block = rounded(carrier,.302,.389,.112,.022,.058,paint,0,.845,0);
    const mass = new T.Group(); mass.position.y=.894; carrier.add(mass);
    const part = turned(mass,[[0,0],[.112,0],[.147,.015],[.151,.051],[.146,.056],
      [.146,.067],[.150,.072],[.150,.138],[.144,.149],[.111,.160],[0,.160]],gold);
    const collar = ring(mass,.142,.006,blackSteel,.058);
    const face = cylinder(mass,.108,.023,blackSteel,0,.169,0,40);
    const threaded = cylinder(mass,.040,.007,chrome,0,.183,0,6);
    for(const item of [block,part,collar,face,threaded]) {
      item.name='Radial sliding weight';
      item.userData.direction=direction;
      weights.push(item);
    }
    const index = mesh(carrier,new T.ConeGeometry(.063,.080,3),orange,0,.785,.243);
    index.rotation.set(Math.PI/2,0,Math.PI/3);
    carriages.push({carrier,mass,direction});
  }

  // Stationary sensor; its fork clears the rotating tab above and below.
  rounded(tool,.304,.39,.074,.012,.055,blackSteel,1.824,-.354,0);
  turned(tool,[[0,-.313],[.12,-.313],[.125,-.286],[.091,-.260],[.072,-.210],[.072,.385],
    [.084,.416],[.101,.438],[.101,.461],[0,.461]],steel,1.831);
  const gate = [
    rounded(tool,.211,.270,.394,.023,.032,blackSteel,1.823,.644,0),
    rounded(tool,.309,.270,.100,.017,.034,paint,1.731,.490,0),
    rounded(tool,.309,.270,.100,.017,.034,paint,1.731,.796,0),
  ];
  const ledMaterial = new T.MeshStandardMaterial({
    color:0xac6236,emissive:0xff3329,emissiveIntensity:.02,roughness:.32,metalness:.09,
  });
  const glass = new T.MeshStandardMaterial({color:0x3a201b,roughness:.29,metalness:.18});
  cylinder(tool,.032,.013,glass,1.616,.543,0,28);
  cylinder(tool,.035,.015,ledMaterial,1.616,.743,0,28);
  const led = mesh(tool,new T.SphereGeometry(.026,20,12),ledMaterial,1.837,.788,.137,false);
  led.scale.z=.35;

  // A visible brake shoe reaches over a separate friction collar under the disk.
  turned(rotor,[[.327,.478],[.508,.478],[.531,.491],[.531,.528],[.507,.538],[.327,.538]],blackSteel);
  rounded(tool,.277,.317,.087,.014,.036,blackSteel,-.79,-.344,.21);
  cylinder(tool,.074,.673,steel,-.79,.014,.20,40);
  const shoe = rounded(tool,.277,.206,.153,.017,.048,paint,-.68,.426,.183);
  rounded(tool,.101,.150,.094,.014,.031,rubber,-.546,.485,.145);
  const brakeDial = cylinder(tool,.089,.077,gold,-.787,.516,.189,32);
  cylinder(tool,.040,.005,blackSteel,-.787,.556,.189,6);
  shoe.name='Adjustable brake caliper';

  // Recessed panel with an actual tachometer readout, fed by the rotor state.
  const housing = new T.Group();
  housing.position.set(1.75,-.149,1.150);
  housing.rotation.y=-.12;
  tool.add(housing);
  rounded(housing,1.181,.616,.411,.041,.058,blackSteel,0,0,0);
  rounded(housing,1.157,.584,.378,.037,.056,pale,0,.003,0);
  const bezel = mesh(housing,new T.PlaneGeometry(1.063,.308),paint,0,.002,.300);
  bezel.castShadow=false;
  for(const x of [-.474,.476]) {
    for (const y of [-.113,.121]) {
      const screw=cylinder(housing,.024,.019,steel,x,y,.307,18);
      screw.rotation.x=Math.PI/2;
    }
  }
  const display = canvasTexture(T,1024,288);
  const displayMesh = mesh(housing,new T.PlaneGeometry(.878,.245),
    new T.MeshBasicMaterial({map:display.texture}),0,.009,.315,false);
  displayMesh.name='Optical tachometer';
  function updateDisplay(rpm,active) {
    const {ctx,width:w,height:h}=display;
    ctx.fillStyle='#101f23';
    ctx.fillRect(0,0,w,h);
    ctx.fillStyle='#253935';
    ctx.fillRect(17,17,990,254);
    ctx.fillStyle='#20322f';
    for(let row=24;row<263;row+=6)ctx.fillRect(24,row,840,1);
    ctx.font='600 35px Arial,sans-serif';
    ctx.textBaseline='middle';
    ctx.fillStyle='#aab7ad';
    ctx.fillText('OPTICAL TACHOMETER',48,48);
    ctx.font='700 155px Menlo,Consolas,monospace';
    ctx.fillStyle='#dfebbc';
    ctx.fillText(rpm,45,158);
    ctx.font='600 53px Arial,sans-serif';
    ctx.fillStyle='#c1d1ad';
    ctx.fillText('rpm',615,174);
    ctx.font='700 25px Arial,sans-serif';
    ctx.fillStyle='#94a69b';
    ctx.fillText(rpm==='—'?'WAIT   ·   1 PULSE / REV':'HOLD   ·   1 PULSE / REV',52,243);
    ctx.fillStyle=active?'#e7bd83':'#48594e';
    ctx.beginPath(); ctx.arc(908,150,17,0,2*Math.PI); ctx.fill();
    display.texture.needsUpdate=true;
  }
  const cablePath = new T.CatmullRomCurve3([
    [1.886,.444,-.109],[1.993,.376,-.189],[2.105,.194,-.152],[2.087,-.270,.155],
    [2.170,-.357,.418],[2.179,-.367,.640],[2.012,-.244,.834],
  ].map(p=>new T.Vector3(...p)));
  mesh(tool,new T.TubeGeometry(cablePath,72,.022,10,false),rubber);

  const id = canvasTexture(T,728,102,(ctx,w,h)=>{
    ctx.fillStyle='#27383c'; ctx.fillRect(0,0,w,h);
    ctx.fillStyle='#deeadf'; ctx.font='600 43px sans-serif'; ctx.textBaseline='middle';
    ctx.fillText('角动量实验台',24,h/2);
    ctx.textAlign='right'; ctx.font='600 27px Arial,sans-serif';
    ctx.fillStyle='#a4bab6'; ctx.fillText('L = Iω',w-24,h/2);
  });
  mesh(tool,new T.PlaneGeometry(1.471,.202),new T.MeshStandardMaterial({
    map:id.texture,roughness:.72,
  }),-.965,-.598,1.744,false);

  function pathRing(color,reference) {
    const points = Array.from({length:129},(_,i)=>{
      const a=i*2*Math.PI/128;
      return new T.Vector3(Math.cos(a),0,Math.sin(a));
    });
    const options={color,transparent:true,opacity:reference ? .84 : .53,depthWrite:false};
    const material=reference?new T.LineDashedMaterial({...options,dashSize:.033,gapSize:.026}):
      new T.LineBasicMaterial(options);
    const loop=new T.Line(new T.BufferGeometry().setFromPoints(points),material);
    loop.computeLineDistances();
    loop.position.y=reference ? .752 : .751;
    tool.add(loop);
    return loop;
  }
  const path = pathRing(0x48bcbd,false);
  const reference = pathRing(0xdf9b56,true);
  const up = new T.Vector3(0,1,0);
  const temp = new T.Vector3();
  function arrow(color,symbol,x,y,z) {
    const pointer=new T.ArrowHelper(up,new T.Vector3(x,y,z),.5,color,.15,.09);
    const label=canvasTexture(T,88,64,(ctx,w,h)=>{
      ctx.fillStyle='rgba(255,255,251,.96)';
      ctx.beginPath(); ctx.roundRect(2,2,w-4,h-4,12); ctx.fill();
      ctx.strokeStyle='#cad7d6';ctx.lineWidth=2;ctx.stroke();
      ctx.fillStyle='#'+color.toString(16).padStart(6,'0');
      ctx.font='italic 700 46px Georgia,serif';
      ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(symbol,w/2,h/2+2);
    });
    const chip = new T.Sprite(new T.SpriteMaterial({map:label.texture,toneMapped:false,depthWrite:false}));
    chip.name='vector-label';
    chip.scale.set(.225,.164,1);
    chip.position.y=.60;
    pointer.add(chip);
    pointer.visible=false;
    surroundings.add(pointer);
    return pointer;
  }
  const angularMomentum = arrow(0xbb511c,'L',0,.91,0);
  const directionalOmega = arrow(0x0b687e,'ω',.25,.91,0);
  const velocity = carriages.map(()=>arrow(0x1d776b,'v',0,.97,0));
  function vectorLength(pointer,magnitude,scale,min,max,head,headWidth) {
    const length=T.MathUtils.clamp(Math.abs(magnitude)*scale,min,max);
    pointer.setLength(length,head,headWidth);
    pointer.getObjectByName('vector-label').position.y=length+.10;
  }
  const center=new T.Vector3(0,measurementHeight,0);
  let lastAngle=NaN,lastRadius=NaN,lastMass=NaN,lastRpm='',lastPulse=false,lastDisplayPulse;

  function update(sample,view={}) {
    const {radius,angle,omega}=sample;
    const {mass=.32,markers={},referenceRadius,gatePulse=false}=view;
    const rawRadius=unitsPerMeter*radius;
    rotor.rotation.y=angle;
    const height=T.MathUtils.mapLinear(mass,.15,.50,.69,1.27);
    for(const {carrier,mass:weight,direction} of carriages) {
      carrier.position.x=direction*rawRadius;
      weight.scale.y=height;
    }
    path.visible=markers.ring!==false;
    path.scale.set(rawRadius,1,rawRadius);
    reference.visible=path.visible && Number.isFinite(referenceRadius);
    if(reference.visible) reference.scale.setScalar(referenceRadius*unitsPerMeter);

    function axial(pointer,magnitude,visible,scale) {
      pointer.visible=Boolean(visible) && Math.abs(magnitude)>.001;
      if(!pointer.visible) return;
      pointer.setDirection(temp.copy(up).multiplyScalar(Math.sign(magnitude)));
      vectorLength(pointer,magnitude,scale,.22,.91,.15,.095);
    }
    axial(angularMomentum,sample.angularMomentum,markers.angularMomentum,4);
    axial(directionalOmega,omega,markers.omega,.115);
    velocity.forEach((pointer,i)=>{
      pointer.visible=Boolean(markers.velocity) && Math.abs(omega)>.001;
      if(!pointer.visible) return;
      const position=carriages[i].carrier.position.x;
      pointer.position.set(position*Math.cos(angle),.987,-position*Math.sin(angle));
      temp.crossVectors(up,pointer.position).normalize().multiplyScalar(Math.sign(omega));
      pointer.setDirection(temp);
      vectorLength(pointer,omega*radius,.58,.16,.83,.13,.08);
    });
    if(Boolean(gatePulse)!==lastPulse) {
      ledMaterial.emissiveIntensity=gatePulse?1.85:.02;
      lastPulse=Boolean(gatePulse);
    }
    const torque=Math.abs(view.frictionTorque ?? sample.frictionTorque ?? 0);
    brakeDial.rotation.y=torque*8;
    const rpm=Number.isFinite(view.tachometerOmega) ? (Math.abs(view.tachometerOmega)*60/(2*Math.PI)).toFixed(1) : '—';
    if(lastRpm!==rpm || lastDisplayPulse!==lastPulse) {
      updateDisplay(rpm,lastPulse);
      lastDisplayPulse=lastPulse;
      lastRpm=rpm;
    }
    if(renderer && (!(Math.abs(angle-lastAngle)<.11) || !(Math.abs(radius-lastRadius)<.003) || mass!==lastMass)) {
      renderer.shadowMap.needsUpdate=true;
      lastAngle=angle;
      lastRadius=radius;
      lastMass=mass;
    }
  }

  function dispose() {
    environment?.dispose();
    const resources=new Set([brushed,powder,footprint.texture,ruler.texture,display.texture,id.texture]);
    for(const part of [tool,surroundings]) {
      part.traverse(child=>{
        // ArrowHelper geometries come from a shared Three.js cache.
        if(child.geometry && !child.isSprite && !child.parent?.isArrowHelper)resources.add(child.geometry);
        if(child.material) {
          resources.add(child.material);
          if(child.material.map)resources.add(child.material.map);
        }
      });
      part.removeFromParent();
    }
    for(const resource of resources)resource.dispose();
  }

  function setVisible(visible) {
    surroundings.visible=tool.visible=visible;
    lights.forEach(light=>{light.visible=visible;});
    if (!visible) return;
    scene.background=lighting.background;
    scene.fog=lighting.fog;
    scene.environment=lighting.environment;
    scene.environmentIntensity=lighting.environmentIntensity;
    scene.backgroundIntensity=lighting.backgroundIntensity;
    scene.backgroundRotation.copy(lighting.backgroundRotation);
    if (renderer) {
      renderer.toneMapping=renderSettings.toneMapping;
      renderer.toneMappingExposure=renderSettings.toneMappingExposure;
      renderer.shadowMap.enabled=renderSettings.shadows;
      renderer.shadowMap.type=renderSettings.shadowType;
      renderer.shadowMap.autoUpdate=renderSettings.autoUpdateShadows;
      renderer.shadowMap.needsUpdate=true;
    }
  }
  return { update, setVisible, dispose, weights, center, unitsPerMeter, gate, tachometer:housing };
}
