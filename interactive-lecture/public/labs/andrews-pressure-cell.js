export const wheelRadiansPerVolume = 3.25;

// Top-loaded optical cell. The floating separator follows a fixed charge of CO₂;
// a separate hydraulic line feeds its upper chamber, isolated from the water jacket.
export function createPressureCell(THREE, cell, {bore, floorY, heightPerVolume, tubeTop, materials}) {
  const {steel, polished, dark, paint, brass, rubber} = materials;
  const tau = 2 * Math.PI;
  function add(parent, geometry, material, x, y, z) {
    const object = new THREE.Mesh(geometry, material);
    object.position.set(x, y, z);
    parent.add(object);
    return object;
  }
  function turned(parent, profile, material, x = 0, y = 0, z = 0) {
    const points = profile.map(([r,h]) => new THREE.Vector2(r,h));
    return add(parent, new THREE.LatheGeometry(points,96), material,x,y,z);
  }
  function cylinder(parent, r, h, mat, x, y, z, sides = 48) {
    return add(parent, new THREE.CylinderGeometry(r,r,h,sides), mat,x,y,z);
  }
  function along(parent, a, b, radius, mat, sides = 24) {
    const start = new THREE.Vector3(...a), end = new THREE.Vector3(...b);
    const axis = end.clone().sub(start);
    const center = start.clone().lerp(end,.5);
    const rod = cylinder(parent,radius,axis.length(),mat,center.x,center.y,center.z,sides);
    rod.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0), axis.normalize());
    return rod;
  }

  // Model the thickness and lips of the two concentric transparent walls. The
  // soft reflection bands depend on reflected direction, so they travel across
  // the round surface as the user orbits rather than clinging to the glass.
  function opticalWall(inner, outer, bottom, top, strength, order) {
    const mat = new THREE.ShaderMaterial({
      transparent:true, depthWrite:false, side:THREE.FrontSide,
      uniforms:{ paneStrength:{value:strength} },
      vertexShader:`varying vec3 wallNormal; varying vec3 rayToEye;
        void main() {
          vec4 world = modelMatrix * vec4(position,1.);
          wallNormal = mat3(modelMatrix) * normal;
          rayToEye = cameraPosition - world.xyz;
          gl_Position = projectionMatrix * viewMatrix * world;
        }`,
      fragmentShader:`uniform float paneStrength; varying vec3 wallNormal; varying vec3 rayToEye;
        void main() {
          vec3 N = normalize(wallNormal), V = normalize(rayToEye);
          float F = pow(clamp(1. - abs(dot(N,V)),0.,1.), 2.4);
          vec3 R = reflect(-V,N);
          vec2 phi = R.xz / max(length(R.xz),.001);
          float tall = 1. - smoothstep(.36,.82, abs(R.y-.12));
          float key = smoothstep(.94,.984,dot(phi,vec2(-.80,.60))) * tall;
          float strip = smoothstep(.971,.994,dot(phi,vec2(.940,-.342))) * tall;
          float darkFlag = smoothstep(.957,.982,dot(phi,vec2(-.36,-.933))) * tall;
          vec3 glass = mix(vec3(.29,.50,.54),vec3(.065,.22,.23),F);
          glass = mix(glass,vec3(.036,.061,.065),darkFlag);
          glass = mix(glass,vec3(1.8,1.9,1.95),max(key,strip));
          float alpha = paneStrength*(.014 + .55*F + .30*key + .27*strip + .235*darkFlag);
          gl_FragColor = vec4(glass,alpha);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    });
    const pane = turned(cell, [[outer,bottom],[outer,top-.012],[outer-.003,top],
      [inner+.002,top],[inner,top-.007],[inner,bottom],[outer,bottom]], mat);
    pane.renderOrder = order;
    return pane;
  }

  // Solid end blocks transmit the reaction from the high-pressure head to
  // the base through three tie rods, leaving the front of the cell unobstructed.
  turned(cell,[[0,-1.58],[.695,-1.58],[.742,-1.55],[.742,-1.495],[.706,-1.481],
    [.706,-1.424],[.716,-1.419],[.716,-1.396],[.689,-1.382],[.635,-1.376],[0,-1.376]], steel);
  turned(cell,[[.709,-1.49],[.715,-1.486],[.715,-1.469],[.707,-1.467]],dark);
  turned(cell,[[.625,-1.379],[.651,-1.379],[.663,-1.369],[.663,-1.352],[.648,-1.348],[.632,-1.348]],rubber);
  const bed = add(cell,new THREE.CircleGeometry(bore,96),new THREE.MeshStandardMaterial({
    color:0x223338,roughness:.56,metalness:.36
  }),0,floorY+.0001,0);
  bed.rotation.x = -Math.PI / 2;
  const innerWall=opticalWall(bore+.002,.531,floorY-.018,tubeTop+.006,.90,6);
  // One refracting pressure wall brings the rear graduations, tie rods and
  // opaque objects into the glass. Keep the thinner outer jacket reflection-only.
  const lens = new THREE.Mesh(innerWall.geometry,new THREE.MeshPhysicalMaterial({
    color:0xf8fffd,roughness:.036,metalness:0,ior:1.47,transmission:.98,thickness:.048,
    transparent:true,opacity:.23,depthWrite:false,attenuationColor:0xc2e5db,
    attenuationDistance:.31,envMapIntensity:.95,
  }));
  cell.add(lens);
  opticalWall(.638,.655,floorY-.005,tubeTop+.005,.76,7);
  // The thick lower ends have a shallow ground bevel. Oblique rays travel
  // longer within the glass and reveal the green heel against its dark seat.
  const groundEdge = new THREE.MeshPhysicalMaterial({color:0x95b9b4,metalness:.12,
    roughness:.19,clearcoat:1,clearcoatRoughness:.09,transparent:true,
    opacity:.38,depthWrite:false});
  const heel=turned(cell,[[bore+.004,floorY+.002],[.523,floorY+.002],[.531,floorY+.008],
    [.531,floorY+.026],[.526,floorY+.033],[bore+.004,floorY+.033],
    [bore+.004,floorY+.002]],groundEdge);
  heel.renderOrder=6;
  const jacketLip=turned(cell,[[.633,floorY+.005],[.655,floorY+.005],[.660,floorY+.010],
    [.660,floorY+.020],[.654,floorY+.027],[.638,floorY+.027],[.633,floorY+.005]],groundEdge);
  jacketLip.renderOrder=7;
  // The bath has its own free surface in the annular gap outside the specimen.
  const bathTop = tubeTop-.065;
  const bathMaterial = new THREE.MeshBasicMaterial({
    color:0xb6d9db,transparent:true,opacity:.16,side:THREE.DoubleSide,depthWrite:false
  });
  const bathLevel = add(cell,new THREE.RingGeometry(.532,.637,96),bathMaterial,0,bathTop,0);
  bathLevel.rotation.x = -Math.PI / 2;
  bathLevel.renderOrder=6;

  const capY=tubeTop;
  turned(cell,[[0,-.018],[.616,-.018],[.650,-.010],[.662,0],[.686,.005],
    [.711,.023],[.711,.113],[.69,.133],[.51,.147],[.43,.174],[.34,.184],[0,.184]],steel,0,capY);
  turned(cell,[[.669,-.018],[.673,-.016],[.673,.002],[.667,.004]],rubber,0,capY);
  turned(cell,[[.700,.055],[.715,.058],[.715,.073],[.700,.075]],dark,0,capY);
  // The blind bore of this gland accepts the guide pin at the upper end of travel.
  turned(cell,[[0,0],[.307,0],[.308,.023],[.277,.032],[.258,.051],[.184,.058],
    [.138,.066],[.123,.087],[.118,.294],[.104,.315],[0,.315]],polished,0,capY+.156);
  for (const [x,z] of [[-.652,-.21],[.652,-.21],[0,-.680]]) {
    const high=capY+.126;
    cylinder(cell,.044,high+1.515,polished,x,(high-1.515)/2,z,28);
    for (const y of [-1.465,high-.020]) {
      cylinder(cell,.101,.065,steel,x,y,z,32);
      cylinder(cell,.086,.075,dark,x,y+.025,z,6);
      cylinder(cell,.050,.012,polished,x,y+.069,z,20);
    }
  }

  // A stainless scale strip sits in its own pair of brackets beside the
  // pressure tube. Graduation heights use the same datum as the piston face.
  const scaleLow=floorY-.055, scaleHigh=tubeTop+.018;
  const stripWidth=.238, stripHeight=scaleHigh-scaleLow, scaleX=-.665, scaleZ=.294;
  cylinder(cell,.046,.10,dark,scaleX,scaleLow+.05,scaleZ);
  cylinder(cell,.046,.10,dark,scaleX,scaleHigh-.04,scaleZ);
  const scaleCanvas=document.createElement('canvas');
  scaleCanvas.width=192; scaleCanvas.height=1800;
  const ctx=scaleCanvas.getContext('2d'), w=scaleCanvas.width,h=scaleCanvas.height;
  const metal = ctx.createLinearGradient(0,0,w,0);
  metal.addColorStop(0,'#829396');metal.addColorStop(.12,'#d4dedb');
  metal.addColorStop(.68,'#e0e7e2');metal.addColorStop(1,'#afbdba');
  ctx.fillStyle=metal;ctx.fillRect(0,0,w,h);
  ctx.fillStyle='#24363a';ctx.textAlign='right';ctx.textBaseline='middle';
  ctx.font='600 54px Arial,sans-serif';
  for(let i=0;i<=76;i++) {
    const reduced=i/20, y=h*(scaleHigh-floorY-reduced*heightPerVolume)/stripHeight;
    const major=i%10===0, medium=i%2===0;
    const left=major?120:medium?146:164;
    ctx.fillRect(left,y-(major?2.2:1.2),w-left,major?4.4:2.4);
    if(major)ctx.fillText(String(reduced),left-9,y);
  }
  ctx.fillStyle='#283e43';ctx.font='600 40px Arial,sans-serif';ctx.fillText('V/Vc',w-9,27);
  const scaleMap = new THREE.CanvasTexture(scaleCanvas);
  scaleMap.colorSpace=THREE.SRGBColorSpace; scaleMap.anisotropy=4;
  const rulerFace = new THREE.MeshStandardMaterial({map:scaleMap,roughness:.52,metalness:.22});
  const strip = add(cell,new THREE.BoxGeometry(stripWidth,stripHeight,.026),
    [dark,dark,dark,dark,rulerFace,dark],scaleX,(scaleHigh+scaleLow)/2,scaleZ);
  strip.rotation.y=.20;

  // Low and high hose tails communicate only with the bath. The lower metal
  // branch leads to the sample pressure gauge via the bottom block.
  for (const y of [-1.17,1.78]) {
    along(cell,[.47,y,-.30],[.63,y,-.32],.076,polished,28);
    along(cell,[.573,y,-.32],[.66,y,-.32],.077,steel,6);
  }
  along(cell,[.680,-1.43,.05],[.740,-1.43,.05],.042,brass,28);

  const piston=new THREE.Group(); cell.add(piston);
  turned(piston,[[0,0],[bore-.017,0],[bore-.004,.010],[bore-.004,.035],[bore-.015,.039],
    [bore-.015,.064],[bore-.003,.068],[bore-.003,.104],[bore-.022,.120],[.301,.129],
    [.275,.141],[.162,.141],[.132,.164],[.107,.170],[.101,.183],[0,.183]], polished);
  turned(piston,[[bore-.014,.037],[bore-.001,.042],[bore-.001,.061],[bore-.014,.066]],rubber);
  turned(piston,[[.093,.178],[.098,.185],[.098,.595],[.089,.621],[.066,.629],[0,.629]],steel);
  // A restrained warm tint distinguishes the hydraulic fluid above the
  // separator from the free water surface in the surrounding bath.
  const oilWall=add(cell,new THREE.CylinderGeometry(bore-.003,bore-.003,1,80,1,true),
    new THREE.MeshBasicMaterial({color:0xb29863,transparent:true,opacity:.085,depthWrite:false}),0,0,0);
  oilWall.renderOrder=2;

  // Metering pump with a rotating, three-spoke handwheel. A rigid external
  // capillary leads to the upper hydraulic chamber, clear of the calibrated space.
  const pumpX=-1.006,pumpY=-1.165;
  const pump = new THREE.Group();
  pump.position.set(pumpX,pumpY,.04); cell.add(pump);
  add(pump,new THREE.BoxGeometry(.43,.12,.64),dark,0,-.345,-.06);
  add(pump,new THREE.BoxGeometry(.31,.19,.49),paint,0,-.253,-.075);
  const body=turned(pump,[[0,-.40],[.199,-.40],[.225,-.376],[.225,-.319],[.20,-.30],
    [.196,.182],[.217,.196],[.217,.236],[.198,.251],[0,.251]],steel);
  body.rotation.x=Math.PI/2;
  const gland=cylinder(pump,.147,.136,dark,0,0,.277,6);
  gland.rotation.x=Math.PI/2;
  along(pump,[0,0,.32],[0,0,.625],.072,polished);
  const wheel = new THREE.Group();
  wheel.position.set(0,0,.565); pump.add(wheel);
  add(wheel,new THREE.TorusGeometry(.324,.048,16,80),dark,0,0,0);
  for(let i=0;i<3;i++) {
    const a=tau*i/3;
    along(wheel,[.062*Math.cos(a+.22),.062*Math.sin(a+.22),.012],
      [.319*Math.cos(a),.319*Math.sin(a),0],.027,steel,16);
  }
  along(wheel,[0,0,-.038],[0,0,.048],.102,dark,36);
  along(wheel,[0,0,.047],[0,0,.067],.057,steel,6);
  along(wheel,[0,.318,.002],[0,.318,.080],.028,polished,20);
  const crank=turned(wheel,[[0,0],[.045,0],[.054,.015],[.046,.058],[.040,.121],
    [.046,.153],[.039,.177],[0,.183]],rubber,0,.318,.075);
  crank.rotation.x=Math.PI/2;

  const oilPath = new THREE.CatmullRomCurve3([
    [pumpX,-1.006,-.16],[pumpX,-.944,-.18],[pumpX,-.916,-.29],[-.97,-.916,-.52],
    [-.91,-.827,-.57],[-.90,-.53,-.57],[-.90,1.80,-.57],[-.88,2.005,-.55],
    [-.81,2.085,-.47],[-.64,2.097,-.36],[-.53,2.097,-.31],
  ].map(v=>new THREE.Vector3(...v)),false,'centripetal');
  add(cell,new THREE.TubeGeometry(oilPath,76,.032,12,false),steel,0,0,0);
  cylinder(cell,.066,.080,brass,pumpX,-.985,-.16,6);
  along(cell,[-.659,2.097,-.376],[-.537,2.097,-.307],.058,brass,6);
  // Retaining clips attach the long capillary to the rear-left tension member.
  for(const y of [-.5,1.25]) {
    along(cell,[-.904,y,-.57],[-.650,y,-.213],.023,dark,14);
    cylinder(cell,.047,.056,polished,-.900,y,-.57,24);
  }

  return {
    piston,
    wheel,
    volumeToY: v => floorY + v * heightPerVolume + .075,
    update(v) {
      piston.position.y = floorY + v*heightPerVolume;
      const oilBottom=piston.position.y+.115;
      const oilTop=tubeTop-.017;
      oilWall.scale.y=Math.max(0,oilTop-oilBottom);
      oilWall.visible=oilWall.scale.y>.001;
      oilWall.position.y=(oilTop+oilBottom)/2;
      wheel.rotation.z=(v-3.80)*wheelRadiansPerVolume;
    },
  };
}
