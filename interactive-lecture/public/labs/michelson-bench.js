import { equipmentMaterial, surfaceGrain } from './lab-equipment-materials.js';

// Bench coordinates are in drawing units. The optical axis passes through y = 0.82.
export function createMichelsonBench(THREE, scene) {
  const bench = new THREE.Group();
  bench.name = 'Michelson optical bench';
  scene.add(bench);
  const metal = (color, roughness, metalness = 0.65) =>
    new THREE.MeshStandardMaterial({ color, roughness, metalness });
  const brushed = surfaceGrain(THREE, true);
  const anodized = metal(0x27313b, 0.34, 0.57);
  const graphite = metal(0x171d25, 0.44, 0.38);
  const alloy = equipmentMaterial(THREE, 'brushedSteel', brushed);
  const edge = equipmentMaterial(THREE, 'polishedSteel', brushed);
  const boardFinish = metal(0x465860, 0.50, 0.70);
  const gunmetal = metal(0x485866, 0.35);
  const brass = equipmentMaterial(THREE, 'brass', brushed);
  const grip = metal(0x364353, 0.37);
  const rubber = equipmentMaterial(THREE, 'rubber');
  const dark = new THREE.MeshBasicMaterial({ color: 0x1c2530 });
  const tick = new THREE.MeshBasicMaterial({ color: 0xd1dadd, toneMapped: false });
  const indexMark = new THREE.MeshBasicMaterial({ color: 0xfbc577, toneMapped: false });
  const mirrorGlass = new THREE.MeshPhysicalMaterial({
    color: 0xd5edfc, roughness: 0.09, metalness: 0.81, clearcoat: 1, clearcoatRoughness: 0.055,
  });
  const cache = new Map();
  function mesh(group, geo, mat, x, y, z) {
    const item = new THREE.Mesh(geo, mat);
    item.position.set(x, y, z);
    group.add(item);
    return item;
  }
  // Machine-shaped plates have rounded corners along their broad faces, with a small edge bevel.
  function plateGeometry(w, d, h, r) {
    const key = [w, d, h, r].join('/');
    if (cache.has(key)) return cache.get(key);
    const s = new THREE.Shape();
    const a = w / 2, b = d / 2;
    s.moveTo(-a+r,-b); s.lineTo(a-r,-b); s.quadraticCurveTo(a,-b,a,-b+r);
    s.lineTo(a,b-r); s.quadraticCurveTo(a,b,a-r,b); s.lineTo(-a+r,b);
    s.quadraticCurveTo(-a,b,-a,b-r); s.lineTo(-a,-b+r); s.quadraticCurveTo(-a,-b,-a+r,-b);
    const bevel = Math.min(0.012, h * 0.12);
    const geo = new THREE.ExtrudeGeometry(s, { depth: h-2*bevel, bevelEnabled: true,
      bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 5 });
    geo.center(); geo.rotateX(-Math.PI/2);
    cache.set(key, geo);
    return geo;
  }
  const plate = (g,w,d,h,r,mat,x,y,z) => mesh(g,plateGeometry(w,d,h,r),mat,x,y,z);
  const unitBox = new THREE.BoxGeometry(1,1,1);
  function box(g,w,h,d,mat,x,y,z) {
    const m = mesh(g,unitBox,mat,x,y,z); m.scale.set(w,h,d); return m;
  }
  function cyl(g,r,length,mat,x,y,z,axis='y',segments=40) {
    const key = 'cyl'+segments;
    if (!cache.has(key)) cache.set(key,new THREE.CylinderGeometry(1,1,1,segments));
    const m = mesh(g,cache.get(key),mat,x,y,z);
    m.scale.set(r,length,r);
    if (axis === 'x') m.rotation.z = -Math.PI/2;
    if (axis === 'z') m.rotation.x = Math.PI/2;
    return m;
  }
  function ring(g,r,thickness,mat,x,y,z,axis='z') {
    const key = [r,thickness,'ring'].join('/');
    if (!cache.has(key)) cache.set(key, new THREE.TorusGeometry(r,thickness,9,64));
    const m = mesh(g,cache.get(key),mat,x,y,z);
    if(axis==='x') m.rotation.y = Math.PI/2;
    if(axis==='y') m.rotation.x = -Math.PI/2;
    return m;
  }
  const canvasTexture = (size, draw) => {
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=size;
    draw(canvas.getContext('2d'),size);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace=THREE.SRGBColorSpace;
    texture.anisotropy=4;
    return texture;
  };

  plate(bench,7.85,6.25,0.20,0.24,boardFinish,0,-0.10,0);
  plate(bench,7.80,6.20,0.038,0.24,alloy,0,-0.205,0);
  plate(bench,7.73,6.13,0.13,0.22,graphite,0,-0.273,0);
  for(const x of [-3.3,3.3]) for(const z of [-2.55,2.55]) {
    cyl(bench,0.27,0.15,rubber,x,-0.39,z);
    cyl(bench,0.26,0.035,alloy,x,-0.347,z);
  }
  const bores=canvasTexture(96,ctx=>{
    // Fine parallel machining marks remain visible on close inspection.
    for (let row=1;row<96;row+=3) {
      ctx.fillStyle=row%2?'rgba(225,236,240,.026)':'rgba(13,30,39,.021)';
      ctx.fillRect(0,row,96,.75);
    }
    const cone=ctx.createRadialGradient(48,48,2,48,48,11);
    cone.addColorStop(0,'#16242c'); cone.addColorStop(.55,'#253640');
    cone.addColorStop(.68,'#1e2b34'); cone.addColorStop(.82,'#8999a0');
    cone.addColorStop(.94,'#728895'); cone.addColorStop(1,'rgba(110,128,138,0)');
    ctx.fillStyle=cone; ctx.fillRect(35,35,26,26);
  });
  bores.wrapS=bores.wrapT=THREE.RepeatWrapping;
  bores.repeat.set(23,18);
  const top=mesh(bench,new THREE.PlaneGeometry(7.36,5.76),
    new THREE.MeshBasicMaterial({map:bores,transparent:true,depthWrite:false,toneMapped:false}),0,0.003,0);
  top.rotation.x=-Math.PI/2; top.renderOrder=1;
  const shade=canvasTexture(64,ctx=>{
    const g=ctx.createRadialGradient(32,32,0,32,32,32);
    g.addColorStop(0,'rgba(12,18,24,.56)');g.addColorStop(.52,'rgba(14,21,28,.35)');g.addColorStop(1,'rgba(14,21,28,0)');
    ctx.fillStyle=g;ctx.fillRect(0,0,64,64);
  });
  const shadowMat=new THREE.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false,toneMapped:false});
  // The bench feet rest on a softly lit work surface; keep the surrounding field transparent.
  const grounding = new THREE.Mesh(new THREE.PlaneGeometry(10.9, 9.1),
    new THREE.MeshBasicMaterial({map: shade, color: 0x17212b, opacity: .85, transparent: true, depthWrite: false}));
  grounding.rotation.x = -Math.PI / 2;
  grounding.position.set(.15, -.48, .12);
  scene.add(grounding);
  const shadowGeo=new THREE.PlaneGeometry(1,1);
  function shadow(g,x,z,w,d) {
    const m=mesh(g,shadowGeo,shadowMat,x,0.007,z);m.scale.set(w,d,1);m.rotation.x=-Math.PI/2;m.renderOrder=2;
  }
  function capBolt(g,x,y,z) {
    cyl(g,.047,.024,gunmetal,x,y,z,'y',16);
    cyl(g,.023,.004,dark,x,y+.013,z,'y',6);
  }
  function pedestal(g,x,z,height=.68) {
    shadow(g,x,z+.04,1.18,0.96);
    plate(g,.65,.52,.085,.07,anodized,x,.046,z);
    capBolt(g,x-.235,.099,z);capBolt(g,x+.235,.099,z);
    cyl(g,.134,.08,gunmetal,x,.134,z);
    cyl(g,.088,height-.13,alloy,x,(height+.13)/2,z);
    cyl(g,.123,.075,anodized,x,height-.05,z);
  }
  // Cylindrical diode head with a fluted heat sink and an exposed collimator nose.
  shadow(bench,-3.0,0,1.8,1.04);
  for(const x of [-3.42,-2.86]) {
    plate(bench,.28,.68,.09,.05,anodized,x,.05,0);
    box(bench,.19,.51,.34,gunmetal,x,.32,0);
    ring(bench,.252,.041,alloy,x,.82,0,'x');
  }
  const blueBody=metal(0x36596d,.31,.72);
  cyl(bench,.246,.91,blueBody,-3.15,.82,0,'x');
  cyl(bench,.23,.10,anodized,-3.66,.82,0,'x');
  for(let i=0;i<7;i++) cyl(bench,.266,.028,gunmetal,-3.54+i*.055,.82,0,'x');
  cyl(bench,.195,.16,graphite,-2.67,.82,0,'x');
  cyl(bench,.145,.16,alloy,-2.54,.82,0,'x');
  cyl(bench,.108,.042,graphite,-2.451,.82,0,'x');
  cyl(bench,.058,.003,new THREE.MeshBasicMaterial({color:0xf1fcff}),-2.43,.82,0,'x');
  ring(bench,.078,.008,brass,-2.432,.82,0,'x');

  // The central coating, not the front of a thick drawn plate, intersects the axis at the origin.
  pedestal(bench,0,0,.52);
  const splitter=new THREE.Group();
  splitter.position.set(0,.82,0);splitter.rotation.y=-Math.PI/4;bench.add(splitter);
  const coating=new THREE.MeshPhysicalMaterial({color:0x8ce0e6,roughness:.13,metalness:.16,
    transparent:true,opacity:.33,side:THREE.DoubleSide,depthWrite:false,clearcoat:1});
  const glass=box(splitter,.83,.73,.052,coating,0,0,0);glass.renderOrder=5;
  const glassEdge=metal(0x95cccf,.22,.32);
  box(splitter,.83,.015,.052,glassEdge,0,.36,0);
  for(const x of [-.41,.41]) box(splitter,.016,.72,.05,glassEdge,x,0,0);
  box(splitter,.87,.09,.17,anodized,0,-.35,0);
  for(const x of [-.34,.34]) cyl(splitter,.038,.035,brass,x,-.35,.09,'z',12);

  function mirrorHead() {
    // Local +z is the reflecting-side normal, the optical face lies at z=0.
    const head=new THREE.Group();
    const body=plate(head,.91,.89,.092,.15,anodized,0,0,-.135); body.rotation.x=Math.PI/2;
    const back=plate(head,.88,.86,.072,.14,gunmetal,0,0,-.249);back.rotation.x=Math.PI/2;
    cyl(head,.36,.092,graphite,0,0,-.056,'z',64);
    cyl(head,.324,.021,mirrorGlass,0,0,-.0105,'z',72);
    ring(head,.337,.016,edge,0,0,-.004);
    ring(head,.371,.013,graphite,0,0,-.063);
    for(const [x,y] of [[-.321,.308],[.321,.308],[-.321,-.304]]) {
      cyl(head,.036,.14,edge,x,y,-.205,'z',16);
      cyl(head,.086,.105,brass,x,y,-.332,'z',24);
      cyl(head,.063,.058,grip,x,y,-.402,'z',18);
      cyl(head,.029,.006,edge,x,y,-.435,'z',16);
      cyl(head,.041,.013,alloy,x,y,-.083,'z',16);
    }
    cyl(head,.185,.03,anodized,0,0,-.302,'z');
    ring(head,.173,.009,alloy,0,0,-.32);
    return head;
  }
  const fixed=mirrorHead();
  fixed.position.set(0,.82,2.278);fixed.rotation.y=Math.PI;bench.add(fixed);
  pedestal(bench,0,2.46,.58);
  const carriage=new THREE.Group();
  bench.add(carriage);
  plate(bench,1.70,.83,.115,.09,graphite,2.35,.066,0);
  for(const z of [-.265,.265]) {
    box(bench,1.54,.065,.075,edge,2.35,.153,z);
    for(const x of [1.61,3.08]) capBolt(bench,x,.136,z);
  }
  shadow(bench,2.46,0,2.14,1.18);
  plate(carriage,.63,.70,.12,.062,gunmetal,2.43,.235,0);
  cyl(carriage,.122,.26,alloy,2.44,.409,0);
  const moving=mirrorHead();moving.position.set(2.278,.82,0);carriage.add(moving);
  const microY=.255, microZ=.02;
  const spindle=cyl(bench,.071,.5,edge,2.86,microY,microZ,'x');
  box(bench,.17,.23,.43,anodized,3.05,.165,microZ);
  cyl(bench,.106,.4,alloy,2.93,microY,microZ,'x');
  cyl(bench,.132,.34,brass,3.23,microY,microZ,'x');
  box(bench,.28,.011,.014,dark,3.24,microY+.132,microZ);
  const micrometer=new THREE.Group();
  bench.add(micrometer);
  cyl(micrometer,.174,.19,alloy,-.105,0,0,'x',64);
  cyl(micrometer,.193,.28,grip,.107,0,0,'x',48);
  cyl(micrometer,.146,.052,brass,.269,0,0,'x',48);
  cyl(micrometer,.104,.025,anodized,.302,0,0,'x');
  for(let i=0;i<32;i++) {
    const a=2*Math.PI*i/32;
    const length=i%4===0?.08:.043;
    const mark=box(micrometer,length,.009,.009,i===0?indexMark:dark,-.194+length/2,Math.cos(a)*.174,Math.sin(a)*.174);
    mark.rotation.x=a;
    const ridge=box(micrometer,.218,.012,.008,gunmetal,.109,Math.cos(a)*.192,Math.sin(a)*.192);
    ridge.rotation.x=a;
  }
  // Large diffusing screen, with a recessed bezel and two leveling feet.
  const screenZ=-2.266;
  plate(bench,1.58,.50,.085,.07,anodized,0,.048,screenZ-.11);
  shadow(bench,0,screenZ-.1,2.12,.94);
  for(const x of [-.62,.62]) capBolt(bench,x,.10,screenZ+.04);
  const housing=plate(bench,1.69,1.62,.094,.065,graphite,0,.82,screenZ-.058);
  housing.rotation.x=Math.PI/2;
  for(const x of [-.78,.78]) box(bench,.032,1.51,.038,gunmetal,x,.82,screenZ-.001);
  for(const y of [.065,1.572]) box(bench,1.57,.03,.036,gunmetal,0,y,screenZ-.001);
  for(let i=-6;i<=6;i++) {
    const w=i%2===0?.047:.025;
    box(bench,w,.009,.005,tick,.762+w/2,.82+i*1.49/12,screenZ+.012);
  }
  // A removable converging lens puts equal-inclination fringes in its focal plane.
  const lensStand=new THREE.Group();
  bench.add(lensStand);
  const lensZ=-1.28, lensRadius=.34;
  pedestal(lensStand,0,lensZ,.51);
  const lensProfile=[];
  for (const side of [-1,1]) {
    for (let i=0;i<=18;i++) {
      const r=lensRadius*(side===-1?i:18-i)/18;
      lensProfile.push(new THREE.Vector2(r,side*(.011+.044*(1-(r/lensRadius)**2))));
    }
  }
  const lensSurface=new THREE.MeshPhysicalMaterial({
    color:0xafeaf3, roughness:.12, metalness:.08, clearcoat:1,
    transparent:true, opacity:.19, depthWrite:false, side:THREE.DoubleSide,
  });
  const fieldLens=mesh(lensStand,new THREE.LatheGeometry(lensProfile,64),lensSurface,0,.82,lensZ);
  fieldLens.rotation.x=Math.PI/2;
  fieldLens.renderOrder=5;
  ring(lensStand,lensRadius+.012,.025,anodized,0,.82,lensZ);
  ring(lensStand,lensRadius+.008,.009,alloy,0,.82,lensZ+.024);

  // Aggregate rigid mesh batches once. Detailed hardware stays inexpensive on classroom phones.
  function batch(g,keep=[]) {
    const leaves=[];
    const visit=node=>{
      if(keep.includes(node)) return;
      if(node.isMesh && !node.material.transparent) leaves.push(node);
      else for(const child of node.children) visit(child);
    };
    for(const child of g.children) visit(child);
    g.updateWorldMatrix(true,true);
    const inv=new THREE.Matrix4().copy(g.matrixWorld).invert();
    const groups=new Map();
    for(const leaf of leaves) {
      const list=groups.get(leaf.material)??[];
      list.push(leaf);groups.set(leaf.material,list);
    }
    for(const [material,list] of groups) {
      if(list.length<2) continue;
      const count=list.reduce((sum,m)=>sum+m.geometry.attributes.position.count,0);
      const ipc=list.reduce((sum,m)=>sum+(m.geometry.index?.count??m.geometry.attributes.position.count),0);
      const p=new Float32Array(count*3), n=new Float32Array(count*3);
      const idx=count>65535?new Uint32Array(ipc):new Uint16Array(ipc);
      let base=0, offset=0;
      const matrix=new THREE.Matrix4(), normals=new THREE.Matrix3(), v=new THREE.Vector3();
      for(const m of list) {
        matrix.multiplyMatrices(inv,m.matrixWorld);normals.getNormalMatrix(matrix);
        const geo=m.geometry;
        for(let j=0;j<geo.attributes.position.count;j++) {
          v.fromBufferAttribute(geo.attributes.position,j).applyMatrix4(matrix).toArray(p,3*(base+j));
          v.fromBufferAttribute(geo.attributes.normal,j).applyNormalMatrix(normals).toArray(n,3*(base+j));
        }
        const indices=geo.index, len=indices?.count??geo.attributes.position.count;
        for(let j=0;j<len;j++) idx[offset++]=base+(indices?indices.getX(j):j);
        base+=geo.attributes.position.count;
        m.removeFromParent();
      }
      const united=new THREE.BufferGeometry();
      united.setAttribute('position',new THREE.BufferAttribute(p,3));
      united.setAttribute('normal',new THREE.BufferAttribute(n,3));
      united.setIndex(new THREE.BufferAttribute(idx,1));
      g.add(new THREE.Mesh(united,material));
    }
  }
  batch(bench,[carriage,micrometer,lensStand,spindle]);
  batch(carriage,[moving]);batch(moving);batch(micrometer);batch(lensStand);
  function setMirror(displacement, tiltX, tiltY) {
    carriage.position.x=displacement*.18;
    moving.rotation.set(tiltY*.34,-Math.PI/2+tiltX*.34,0,'YXZ');
    const carriageEnd=2.72+carriage.position.x;
    spindle.position.x=(3.05+carriageEnd)/2;
    spindle.scale.y=3.05-carriageEnd;
    micrometer.position.set(3.52+displacement*.055,microY,microZ);
    micrometer.rotation.x=-displacement*2.4;
  }
  setMirror(0,0,0);
  function setPattern(pattern) { lensStand.visible=pattern==='rings'; }
  setPattern('stripes');
  return {setMirror, setPattern, screenXSpan:1.49, screenZ, micrometer, moving};
}
