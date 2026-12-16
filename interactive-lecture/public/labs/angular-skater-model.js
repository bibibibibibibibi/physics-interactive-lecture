import { createSkaterHead } from './angular-skater-character-head.js';

async function loadFaceImage() {
  if (typeof Image==='undefined') return null;
  const image=new Image();
  image.src=new URL('./angular-skater-face.jpg',import.meta.url).href;
  try {
    await image.decode();
    return image;
  } catch {
    return null;
  }
}
const faceImage=await loadFaceImage();

// Original figure assembled from fitted surfaces. The limb sweeps move together
// with the joint centers, so changing posture does not open seams at the elbows.
export function createSkaterModel(THREE) {
  const T = THREE;
  const group = new T.Group();
  group.name = 'Figure skater';
  const costume = new T.Group();
  group.add(costume);
  const V = (x, y, z) => new T.Vector3(x, y, z);
  const material = (color, roughness = .58, metalness = 0) =>
    new T.MeshStandardMaterial({ color, roughness, metalness });
  const skin = new T.MeshPhysicalMaterial({
    color:0xe9ad90, roughness:.72, clearcoat:.04,
    sheen:.16, sheenColor:0xf8c3a9, sheenRoughness:.87,
  });
  const enamel = material(0xf4e6da, .67);
  const velvet = new T.MeshPhysicalMaterial({
    color:0x75192b, roughness:.66, sheen:.52, sheenColor:0xaa3647, sheenRoughness:.77,
  });
  const leggings = material(0x342a39, .69);
  const binding = material(0xb46668, .54);
  const silver = material(0xf0e4e4, .41, .25);
  const crystal = new T.MeshPhysicalMaterial({
    color:0xf2dcd9, metalness:.46, roughness:.27, clearcoat:.7, clearcoatRoughness:.2,
  });
  const leather = material(0xf4e6d7, .54);
  const sole = material(0x62453a, .68);
  const steel = material(0xc6d7df, .19, .91);
  const bladeEdge = material(0xa6c0cf, .25, .68);

  // A low-amplitude woven relief catches grazing light without painting in highlights.
  const weaveSize=64, weavePixels=new Uint8Array(weaveSize*weaveSize*4);
  for (let y=0;y<weaveSize;y++) for (let x=0;x<weaveSize;x++) {
    const horizontal=Math.cos(Math.PI*.5*(x+2*(y%2)));
    const vertical=Math.cos(Math.PI*.5*(y+2*(x%2)));
    const value=128+29*(horizontal+vertical)+16*horizontal*vertical;
    const i=4*(y*weaveSize+x);
    weavePixels.set([value,value,value,255],i);
  }
  const weave=new T.DataTexture(weavePixels,weaveSize,weaveSize);
  weave.wrapS=weave.wrapT=T.RepeatWrapping;
  weave.repeat.set(5,7);
  weave.minFilter=T.LinearMipmapLinearFilter;
  weave.magFilter=T.LinearFilter;
  weave.generateMipmaps=true;
  weave.needsUpdate=true;
  velvet.bumpMap=weave;
  velvet.bumpScale=.00058;
  leggings.bumpMap=weave;
  leggings.bumpScale=.00049;

  function mesh(parent, geometry, finish, at, shadows = true) {
    const object = new T.Mesh(geometry, finish);
    if (at) object.position.copy(at);
    object.castShadow = shadows;
    object.receiveShadow = shadows;
    parent.add(object);
    return object;
  }
  const sphere = new T.SphereGeometry(1, 32, 22);
  const detailSphere = new T.SphereGeometry(1, 16, 12);
  function ellipsoid(parent, finish, at, x, y, z, detail = false) {
    const object = mesh(parent, detail ? detailSphere : sphere, finish, at, !detail);
    object.scale.set(x, y, z);
    return object;
  }
  function thread(parent, points, radius, finish) {
    const curves = new T.CatmullRomCurve3(points);
    return mesh(parent, new T.TubeGeometry(curves, Math.max(9, points.length * 4), radius, 7),
      finish, null, false);
  }

  function contour(samples, t) {
    const index = Math.min(samples.length - 2, Math.floor(t));
    const q = t - index;
    const previous = samples[Math.max(0, index-1)];
    const start = samples[index];
    const end = samples[index+1];
    const next = samples[Math.min(samples.length-1,index+2)];
    const a = .5 * (end - previous);
    const b = .5 * (next - start);
    return start + q * (a + q * (3 * (end-start)-2*a-b + q * (2 * (start-end)+a+b)));
  }

  // A lofted garment or body surface, sampled smoothly between anatomical levels.
  function loft(parent, rows, finish, form, sectors = 56) {
    const rings = (rows.length - 1) * 4 + 1;
    const position = [], uv = [], index = [];
    const columns = rows[0].map((_,i)=>rows.map(row=>row[i]));
    for (let r=0; r<rings; r++) {
      const row = columns.map(column=>contour(column,r/4));
      for (let j=0; j<=sectors; j++) {
        const phi = j * Math.PI * 2 / sectors;
        const p = form(row,phi);
        position.push(...p);
        uv.push(j/sectors,r/(rings-1));
        if (r<rings-1 && j<sectors) {
          const k=r*(sectors+1)+j;
          index.push(k,k+sectors+1,k+1,k+1,k+sectors+1,k+sectors+2);
        }
      }
    }
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(position,3));
    geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    geometry.setIndex(index);
    geometry.computeVertexNormals();
    return mesh(parent,geometry,finish);
  }
  function section([y, width, depth, z, x], phi) {
    return [x+Math.cos(phi)*width,y,z+Math.sin(phi)*depth];
  }
  // Evaluate the same loft used by the rendered surface. Face details and
  // fine embroidery can then follow the curvature instead of floating above it.
  function frontProfile(rows) {
    const columns=rows[0].map((_,i)=>rows.map(row=>row[i]));
    return (x,y)=>{
      let min=0,max=rows.length-1;
      for(let step=0;step<17;step++){
        const mid=(min+max)/2;
        if(contour(columns[0],mid)<y)min=mid;
        else max=mid;
      }
      const [,width,depth,center,cx]=columns.map(column=>contour(column,(min+max)/2));
      const front=Math.sqrt(Math.max(0,1-((x-cx)/width)**2));
      return [center+depth*front, front];
    };
  }
  const torso = [
    [.885,.073,.061,-.008,0],
    [.920,.109,.091,-.017,0],
    [.977,.157,.104,-.019,0],
    [1.037,.151,.102,-.013,0],
    [1.101,.134,.091,-.004,0],
    [1.132,.125,.087,.001,0],
    [1.177,.105,.080, .004,0],
    [1.233,.114,.086,-.002,0],
    [1.312,.137,.104,-.011,0],
    [1.378,.159,.118,-.013,0],
    [1.430,.173,.101,-.015,0],
    [1.476,.153,.092,-.017,0],
    [1.493,.129,.093,-.016,0],
  ];
  // A diagonal scoop runs between the shoulders. The skin loft starts at
  // precisely this cut edge, so the open collar reveals the clavicles.
  function collar(phi) {
    const front=Math.max(0,Math.sin(phi)), asymmetry=Math.cos(phi);
    return 1.488 + .015*asymmetry - .060*front**2.1;
  }
  function bodice(row,phi) {
    const p=section(row,phi);
    p[1]+=(collar(phi)-1.493)*T.MathUtils.smoothstep(row[0],1.365,1.493);
    return p;
  }
  const dress=loft(costume,torso,velvet,bodice,80);
  const collarRows=[
    torso.at(-1),[1.507,.111,.079,-.016,0],[1.535,.061,.054,-.013,0],
    [1.558,.048,.043,-.009,0],[1.590,.061,.052,-.004,0],
  ];
  loft(costume,collarRows,skin,(row,phi)=>{
    const p=section(row,phi);
    p[1]+=(collar(phi)-1.493)*(1-T.MathUtils.smoothstep(row[0],1.493,1.545));
    return p;
  },80);
  const collarPoints=Array.from({length:81},(_,i)=>{
    const phi=i*Math.PI/40,p=bodice(torso.at(-1),phi);
    return V(p[0]*1.002,p[1],p[2]+Math.sin(phi)*.0015);
  });
  thread(costume,collarPoints,.0017,binding);

  // The floral thread and petals lie on the sculpted bodice at a constant
  // offset. Projecting them avoids floating near the cut and side seams.
  const embroideryRay=new T.Raycaster();
  const inward=V(0,0,-1);
  const surfaceZ=frontProfile(torso);
  function stitch(x,y,lift=.0026) {
    embroideryRay.set(V(x,y,.5),inward);
    const hit=embroideryRay.intersectObject(dress,false)[0];
    return V(x,y,(hit?.point.z ?? surfaceZ(x,y)[0])+lift);
  }
  const branch = new T.CatmullRomCurve3([
    stitch(-.111,1.118),stitch(-.087,1.154),stitch(-.042,1.221),
    stitch(-.005,1.266),stitch(.035,1.349),stitch(.081,1.395),stitch(.126,1.453),
  ]);
  mesh(costume,new T.TubeGeometry(branch,56,.0014,6),silver,null,false);
  for(const [[x0,y0],[x1,y1],[x2,y2]] of [
    [[-.104,1.133],[-.079,1.139],[-.046,1.159]],
    [[-.070,1.170],[-.079,1.201],[-.094,1.225]],
    [[-.008,1.265],[.021,1.268],[.047,1.280]],
    [[.044,1.362],[.061,1.359],[.084,1.374]],
    [[.072,1.385],[.060,1.403],[.062,1.419]],
    [[.105,1.425],[.124,1.426],[.143,1.439]],
  ]) {
    thread(costume,[stitch(x0,y0),stitch(x1,y1),stitch(x2,y2)],.0011,silver);
    const leaf=ellipsoid(costume,silver,stitch(x2,y2,.0028),.007,.0028,.0017,true);
    leaf.rotation.z=Math.atan2(y2-y1,x2-x1);
  }
  for(const [x,y,r,phase] of [
    [-.103,1.128,.021,.2],[-.059,1.181,.012,.6],[-.006,1.263,.017,.7],
    [.038,1.339,.013,.5],[.080,1.388,.015,.3],[.104,1.418,.022,.5],
    [.124,1.449,.017,.6],[.092,1.448,.010,.6],
  ]){
    const z=stitch(x,y).z;
    ellipsoid(costume,binding,V(x,y,z+.002),.004,.004,.0024,true);
    for(let i=0;i<6;i++) {
      const angle=i*Math.PI/3+phase;
      const px=x+r*.63*Math.cos(angle),py=y+r*.63*Math.sin(angle);
      const petal=ellipsoid(costume,silver,stitch(px,py,.003),r*.53,r*.24,.0019,true);
      petal.rotation.z=angle;
    }
  }
  const crystalPositions=[];
  for(let i=0;i<122;i++){
    const t=(i+.5)/122, center=branch.getPoint(t);
    const spread=.012+.036*Math.sin(i*1.44)**2;
    const x=center.x+Math.sin(i*2.74)*spread,y=center.y+.032*Math.cos(i*2.17);
    embroideryRay.set(V(x,y,.5),inward);
    if (embroideryRay.intersectObject(dress,false).length)
      crystalPositions.push(stitch(x,y,.0023));
  }
  const rhinestones=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),crystal,crystalPositions.length);
  const gem=new T.Object3D();
  crystalPositions.forEach((center,i)=>{
    const size=.0011+.0016*(.5+.5*Math.sin(i*3.17));
    gem.position.copy(center);
    gem.scale.set(size,size,.0013);
    gem.rotation.set(i*.49,i*.33,i*.37);
    gem.updateMatrix();
    rhinestones.setMatrixAt(i,gem.matrix);
    rhinestones.setColorAt(i,new T.Color(i%5===0 ? 0xffc1c3 : 0xffeeeb));
  });
  costume.add(rhinestones);

  function skirt(layer, finish) {
    const n=104, rows=18, index=[];
    const points=new Float32Array((n+1)*(rows+1)*3);
    const uv=new Float32Array((n+1)*(rows+1)*2);
    const geometry=new T.BufferGeometry();
    const position=new T.BufferAttribute(points,3).setUsage(T.DynamicDrawUsage);
    const colors=new Float32Array(points.length);
    for (let r=0;r<rows;r++) for (let j=0;j<n;j++) {
      const a=r*(n+1)+j,b=a+n+1;
      index.push(a,a+1,b,b,a+1,b+1);
    }
    geometry.setAttribute('position',position);
    geometry.setAttribute('color',new T.BufferAttribute(colors,3));
    geometry.setIndex(index);
    for(let r=0;r<=rows;r++) for(let j=0;j<=n;j++){
      const k=3*(r*(n+1)+j),phi=j*2*Math.PI/n;
      const t=r/rows;
      uv.set([j/n,t],2*(r*(n+1)+j));
      const shade=1+t*(.02+.06*Math.cos(phi+.45))-.075*Math.sin(5*phi+.42)*t**1.8;
      const edge=r===rows ? 1.05 : 1;
      colors[k]=shade*(1+.15*t)*edge;
      colors[k+1]=shade*(1+.03*t)*edge;
      colors[k+2]=shade*edge;
    }
    geometry.setAttribute('uv',new T.BufferAttribute(uv,2));
    const cloth=mesh(costume,geometry,finish);
    cloth.frustumCulled=false;
    return function dress(amount, elapsed) {
      const ripple=.42*Math.sin(2.3*elapsed)+.16*Math.sin(4.1*elapsed+.4);
      for (let r=0;r<=rows;r++) {
        const t=r/rows, flared=t**1.42, trailing=ripple*flared;
        for (let j=0;j<=n;j++) {
          const phi=j*2*Math.PI/n;
          const twist=phi+(.18+.27*amount+trailing*.06)*flared;
          const fold=Math.sin(6*phi+.88*Math.sin(3*phi)+1.65*t+trailing)
            +.27*Math.cos(11*phi+.48*elapsed+.72*t);
          const freeLeg=Math.max(0,Math.cos(phi+.12))**2;
          const sweep=(.014+.079*freeLeg)*(1-.62*amount)-.026*Math.sin(2*phi+.28)
            +.010*Math.sin(3*phi+.42)*flared;
          const radial=flared*(.065+.032*amount+.026*fold+.049*freeLeg*(1-amount)-.006*layer);
          const hem=Math.sin(4*phi+.72)*t**5*.014;
          const y=1.132-t*(.217-.025*amount+.041*layer)+flared*(sweep+.024*fold+hem);
          position.setXYZ(r*(n+1)+j,.020*freeLeg*flared+Math.cos(twist)*(.125-.003*layer+radial+.034*t),y,
            .001-.011*t+Math.sin(twist)*(.087-.003*layer+radial+.033*t));
        }
      }
      position.needsUpdate=true;
      geometry.computeVertexNormals();
    };
  }
  const underSkirt=skirt(1,new T.MeshPhysicalMaterial({
    color:0x813047,roughness:.63,side:T.DoubleSide,vertexColors:true,sheen:.53,sheenColor:0x9c495d,
    bumpMap:weave,bumpScale:.00044,
  }));
  const overSkirt=skirt(0,new T.MeshPhysicalMaterial({
    color:0x75192b,roughness:.66,side:T.DoubleSide,vertexColors:true,sheen:.52,sheenColor:0xaa3647,sheenRoughness:.77,
    bumpMap:weave,bumpScale:.00058,
  }));

  const faceMap=faceImage ? new T.Texture(faceImage) : null;
  if (faceMap) {
    faceMap.colorSpace=T.SRGBColorSpace;
    faceMap.anisotropy=4;
    faceMap.needsUpdate=true;
  }
  const head=createSkaterHead(T,{map:faceMap});
  head.position.set(0,1.646,.014);
  head.scale.set(1.24,1.24,1.25);
  costume.add(head);

  function limb(parent, profile, finish, sectors=24) {
    const longitudinal=(profile.length-1)*4+1;
    const position=new T.BufferAttribute(new Float32Array(longitudinal*(sectors+1)*3),3)
      .setUsage(T.DynamicDrawUsage);
    const geometry=new T.BufferGeometry(), index=[],uv=[];
    for(let i=0;i<longitudinal-1;i++) for(let j=0;j<sectors;j++){
      const a=i*(sectors+1)+j,b=a+sectors+1;
      index.push(a,b,a+1,b,b+1,a+1);
    }
    for(let i=0;i<longitudinal;i++)for(let j=0;j<=sectors;j++)uv.push(j/sectors,i/(longitudinal-1));
    geometry.setAttribute('position',position);
    geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    geometry.setIndex(index);
    const object=mesh(parent,geometry,finish);
    object.frustumCulled=false;
    const u=V(0,0,0),w=V(0,0,0),base=V(0,0,1);
    return (joints,bend=.025)=>{
      // Keep the middle of the joint narrow without introducing a hard corner.
      const [a,b,c]=joints;
      const path=new T.CatmullRomCurve3([
        a, a.clone().lerp(b,.52), b.clone().lerp(a,bend),
        b.clone().lerp(c,bend),b.clone().lerp(c,.55),c,
      ],false,'centripetal');
      for(let i=0;i<longitudinal;i++) {
        const t=i/(longitudinal-1), p=path.getPoint(t), axis=path.getTangent(t);
        w.crossVectors(axis,base);
        if(w.lengthSq()<.001)w.crossVectors(axis,V(0,1,0));
        w.normalize();
        u.crossVectors(w,axis).normalize();
        const width=contour(profile,i/4);
        for(let j=0;j<=sectors;j++) {
          const phi=j*2*Math.PI/sectors, x=width*Math.cos(phi), z=width*.85*Math.sin(phi);
          position.setXYZ(i*(sectors+1)+j,p.x+w.x*x+u.x*z,p.y+w.y*x+u.y*z,p.z+w.z*x+u.z*z);
        }
      }
      position.needsUpdate=true;
      geometry.computeVertexNormals();
    };
  }

  function boot() {
    const unit=new T.Group();
    group.add(unit);
    const foot=[
      [.030,.035,.108,.051,0],[.044,.042,.127,.056,0],
      [.065,.042,.128,.055,0],[.085,.039,.126,.054,0],
      [.100,.039,.107,.050,0],[.116,.038,.088,.029,0],
      [.150,.044,.052,.007,0],[.206,.041,.044,.004,0],
      [.226,.041,.043,.002,0],[.233,.033,.035,.002,0],
    ];
    loft(unit,foot,leather,section,40);
    loft(unit,[
      [.030,.035,.106,.051,0],[.037,.042,.127,.056,0],[.045,.041,.128,.056,0],
    ],sole,section,40);
    const bootsAt=frontProfile(foot);
    for (const side of [-1,1]) {
      const edge=[.101,.122,.147,.179,.208,.226].map((y,i)=>{
        const x=side*(.020+.004*Math.sin(i/5*Math.PI));
        return V(x,y,bootsAt(x,y)[0]+.0024);
      });
      thread(unit,edge,.0013,leather);
    }
    // Steel runner in the yz plane, with a slight rocker at heel and toe.
    const runner=new T.Shape();
    runner.moveTo(-.074,.012);
    runner.quadraticCurveTo(-.035,0,.023,0);
    runner.lineTo(.127,0);
    runner.quadraticCurveTo(.166,.002,.179,.015);
    runner.lineTo(.189,.026);
    runner.lineTo(.177,.028);
    runner.quadraticCurveTo(.149,.015,.127,.015);
    runner.lineTo(-.073,.024);
    runner.closePath();
    const pre=new T.ExtrudeGeometry(runner,{depth:.008,bevelEnabled:false});
    pre.rotateY(-Math.PI/2);pre.translate(.004,0,0);
    mesh(unit,pre,bladeEdge);
    for(const [z,h] of [[-.047,.025],[.100,.024]]) {
      mesh(unit,new T.BoxGeometry(.025,h,.027),steel,V(0,.028,z));
    }
    for(const y of [.103,.116,.132,.147,.164,.184,.203]) {
      const x=.017+.002*T.MathUtils.smoothstep(y,.13,.20);
      for(const side of [-1,1]) {
        ellipsoid(unit,sole,V(side*x,y,bootsAt(side*x,y)[0]+.0019),.0024,.0026,.0027,true);
      }
      thread(unit,[
        V(-x,y-.002,bootsAt(-x,y-.002)[0]+.003),V(0,y+.002,bootsAt(0,y+.002)[0]+.0041),
        V(x,y+.006,bootsAt(x,y+.006)[0]+.003),
      ],.00145,enamel);
    }
    const bowAt=(x,y,rise)=>V(x,y,bootsAt(x,y)[0]+rise);
    for (const s of [-1,1]) {
      thread(unit,[
        bowAt(0,.207,.0051),bowAt(s*.016,.211,.012),bowAt(s*.024,.223,.008),
        bowAt(s*.014,.227,.006),bowAt(0,.207,.0051),
      ],.00145,enamel);
      thread(unit,[
        bowAt(0,.207,.0051),bowAt(s*.013,.199,.009),bowAt(s*.026,.183,.0035),
      ],.0014,enamel);
    }
    return unit;
  }

  function skatingHand(side) {
    const palm=new T.Group();
    costume.add(palm);
    loft(palm,[
      [-.008,.016,.011,0,0],[.003,.018,.012,0,0],[.021,.021,.013,.002,0],
      [.040,.025,.013,.003,0],[.057,.024,.011,.003,side*.001],[.066,.020,.007,.003,0],
      [.073,.007,.002,.001,side*.001],
    ],skin,section,30);
    const digits=[];
    const lengths=[.036,.047,.047,.041];
    for(let i=0;i<4;i++) {
      const digit=new T.Group();
      const x=side*(i-1.5)*.011;
      const length=lengths[i],w=.0051+(i>0&&i<3 ? .0006 : 0);
      digit.position.set(x,.057+length*.12,.003);
      palm.add(digit);
      loft(digit,[
        [-.006,w*.9,w*.75,0,0],[.006,w,w*.76,0,0],[length*.43,w*.85,w*.71,-.002,0],
        [length*.72,w*.75,w*.645,-.005,0],[length*.94,w*.61,w*.55,-.009,0],
        [length*1.01,.0016,.0016,-.0104,0],
      ],skin,section,22);
      const nail=ellipsoid(digit,nailTone,V(0,length*.84,-.0049),w*.57,length*.096,.0009,true);
      nail.rotation.x=-.24;
      digits.push(digit);
    }
    const thumb=new T.Group();
    thumb.position.set(-side*.015,.026,-.005);
    thumb.rotation.z=side*.64;
    thumb.rotation.x=-.24;
    palm.add(thumb);
    loft(thumb,[
      [-.007,.008,.008,.003,0],[.009,.009,.007,.001,0],[.023,.007,.006,-.003,0],
      [.030,.005,.005,-.005,0],[.035,.0015,.0015,-.0058,0],
    ],skin,section,24);
    return {
      palm,
      pose(pull) {
        for(let i=0;i<digits.length;i++) {
          digits[i].rotation.x=-.035-(i%3)*.027-.47*pull;
          digits[i].rotation.z=side*(1.5-i)*(.07-.026*pull);
        }
        thumb.rotation.z=side*(.64-.22*pull);
      },
    };
  }

  const nailTone=material(0xd89f90,.57);
  const leftSkate=boot(), freeSkate=boot();
  const leftLeg=limb(costume,[.071,.073,.066,.057,.049,.044,.046,.042,.035,.029],leggings);
  const freeLeg=limb(costume,[.073,.073,.067,.057,.051,.045,.046,.042,.035,.029],leggings);
  const arms=[-1,1].map(side=>{
    const sleeve=limb(costume,[.049,.050,.048,.044,.037,.033,.033,.031,.026,.022,.020],velvet);
    const hand=skatingHand(side);
    return {side,sleeve,hand};
  });

  const axis=V(0,1,0);
  function solve(shoulder,wrist,pole,upper=.283,lower=.262) {
    const direction=wrist.clone().sub(shoulder);
    const distance=T.MathUtils.clamp(direction.length(),Math.abs(upper-lower)+.008,upper+lower-.003);
    direction.normalize();
    const reach=shoulder.clone().addScaledVector(direction,distance);
    const along=(upper*upper-lower*lower+distance*distance)/(2*distance);
    const bend=Math.sqrt(Math.max(0,upper*upper-along*along));
    const outer=pole.clone().addScaledVector(direction,-direction.dot(pole)).normalize();
    return [shoulder,shoulder.clone().addScaledVector(direction,along).addScaledVector(outer,bend),reach];
  }
  function pose(amount = 0, elapsed = 0) {
    const x=T.MathUtils.clamp(amount,0,1);
    const pull=x*x*(3-2*x);
    underSkirt(pull,elapsed);
    overSkirt(pull,elapsed);
    head.rotation.set(-.107+.040*pull,.666-.316*pull,-.033+.019*pull);
    for(const {side,sleeve,hand} of arms) {
      const shoulder=V(side*.124,side===1?1.453:1.449,-.013);
      const open=V(side*.657,side===1?1.433:1.438,side===1?.044:.006);
      const folded=V(-side*.096,side===1?1.323:1.246,.205+side*.022);
      const wrist=open.lerp(folded,pull);
      const pole=V(side*.56,-.43+.29*pull,-.38+.45*pull);
      const joints=solve(shoulder,wrist,pole);
      sleeve(joints,.12);
      hand.palm.position.copy(joints[2]);
      const pointing=joints[2].clone().sub(joints[1]).normalize();
      pointing.y-=(side===1 ? .27 : .33)*(1-pull);
      hand.palm.quaternion.setFromUnitVectors(axis,pointing.normalize());
      hand.palm.rotateY(side*(1.11-.25*pull));
      hand.pose(pull);
    }
    leftSkate.position.set(-.020,0,-.050);
    leftSkate.rotation.y=-.19;
    const supportAnkle=V(-.020,.184,-.052);
    const supportKnee=V(-.032,.548-.013*pull,.019+.027*(1-pull));
    leftLeg([V(-.075,.973,-.025),supportKnee,supportAnkle],.06);
    freeSkate.position.set(.073-.151*pull,.454-.319*pull,.052+.122*pull);
    freeSkate.rotation.set(-.34+.28*pull,-.59+.36*pull,-.74+.81*pull);
    const freeAnkle=V(0,.184,.004).applyEuler(freeSkate.rotation).add(freeSkate.position);
    const pole=V(.92-.34*pull,.06,.27+.44*pull);
    freeLeg(solve(V(.075,.973,-.020),freeAnkle,pole,.405,.352),.10);
  }
  pose();

  return {
    group,pose,
    dispose() {
      const resources=new Set();
      group.traverse(object=>{
        if(object.geometry)resources.add(object.geometry);
        if(object.material)resources.add(object.material);
      });
      for(const resource of resources)resource.dispose();
      faceMap?.dispose();
      weave.dispose();
      group.removeFromParent();
    },
  };
}
