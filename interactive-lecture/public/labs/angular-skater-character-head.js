// Landmarks on an orthographic portrait are projected onto a round head. The
// same fixed surface carries the expression at every camera and spin angle.
const faceScaleX = .087;
const faceScaleY = .102;
// Pixel coordinates refer to the untrimmed square face plate. In addition to
// eye corners and pupils, the outline landmarks leave room for the cheek fade.
const facePlateSize = 1254;
const facePlateLandmarks = [
  [0,.104,638,240],[-.038,.088,483,335],[.039,.089,806,279],
  [-.050,.060,443,452],[.050,.060,835,452],
  [-.062,.023,401,570],[-.037,.023,496,579],[-.018,.017,567,615],
  [.018,.017,724,615],[.037,.023,791,579],[.062,.023,884,569],
  [-.078,.001,339,654],[.078,.001,944,650],
  [0,-.020,650,750],[-.020,-.027,580,778],[.020,-.027,723,775],
  [-.033,-.051,529,852],[0,-.054,646,867],[.033,-.051,779,846],
  [-.061,-.054,388,853],[.061,-.054,900,852],
  [0,-.101,645,1038],[-.030,-.090,511,990],[.030,-.090,784,986],
];
const profile = [
  [-.109,.002,.006,.044],[-.106,.017,.023,.042],
  [-.100,.027,.036,.035],[-.091,.038,.052,.025],[-.074,.055,.068,.012],
  [-.053,.066,.080,.004],[-.034,.076,.088,-.001],
  [-.010,.083,.092,-.006],[.015,.083,.092,-.006],
  [.041,.080,.089,-.008],[.064,.077,.088,-.010],
  [.085,.071,.081,-.012],[.111,.054,.065,-.014],
  [.127,.033,.038,-.016],[.135,.001,.001,-.016],
];

function faceSection(y) {
  let i = profile.findIndex(row => row[0] >= y) - 1;
  if (y >= profile.at(-1)[0]) i = profile.length - 2;
  i = Math.max(0, i);
  const a = profile[i], b = profile[i+1];
  const before = profile[Math.max(i-1,0)], after = profile[Math.min(i+2,profile.length-1)];
  const t = Math.max(0,Math.min(1,(y-a[0])/(b[0]-a[0])));
  return a.slice(1).map((value,k) => {
    const c = k+1;
    const incoming = (b[c]-before[c])*(b[0]-a[0])/(b[0]-before[0]);
    const outgoing = (after[c]-value)*(b[0]-a[0])/(after[0]-a[0]);
    return value+(incoming+(3*(b[c]-value)-2*incoming-outgoing+(2*(value-b[c])+incoming+outgoing)*t)*t)*t;
  });
}

function gaussian(x,y,x0,y0,sx,sy) {
  return Math.exp(-(((x-x0)/sx)**2+((y-y0)/sy)**2));
}

function sculptFace(x,y) {
  const cheek = gaussian(Math.abs(x), y, .052,-.020,.027,.028);
  const socket = gaussian(Math.abs(x), y, .036,.025,.026,.021);
  const bridge = gaussian(x,y,0,.017,.014,.026);
  const bridgeEnd = gaussian(x,y,0,-.009,.014,.027);
  const tip = gaussian(x,y,0,-.021,.020,.012);
  const philtrum = gaussian(x,y,0,-.039,.023,.017);
  const lip = gaussian(x,y,0,-.053,.028,.009);
  return .008*cheek-.007*socket+.009*bridge+.010*bridgeEnd+.016*tip-.002*philtrum+.004*lip;
}

function connectRings(T,surface,{rings=84,sectors=104}={}) {
  const positions=[], indices=[], data=[];
  for (let j=0;j<=rings;j++) {
    for (let i=0;i<=sectors;i++) {
      const {point, extra} = surface(j/rings, i/sectors*2*Math.PI);
      positions.push(...point);
      data.push(extra);
      if (i<sectors && j<rings) {
        const a=j*(sectors+1)+i;
        const b=a+sectors+1;
        indices.push(a,b,a+1,a+1,b,b+1);
      }
    }
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  // The meridian is duplicated for mapping. Both sides share a normal.
  const normals=geometry.attributes.normal, a=new T.Vector3(), b=new T.Vector3();
  for (let j=0;j<=rings;j++) {
    const start=j*(sectors+1), end=start+sectors;
    a.fromBufferAttribute(normals,start);
    b.fromBufferAttribute(normals,end);
    a.add(b).normalize();
    normals.setXYZ(start,a.x,a.y,a.z);
    normals.setXYZ(end,a.x,a.y,a.z);
  }
  return {geometry,data};
}

function fiberFinish(T, surface, rings, sectors, sweep) {
  const result=connectRings(T,surface,{rings,sectors});
  const tangents=[], colors=[];
  const direction=new T.Vector3(), a=new T.Vector3(), b=new T.Vector3();
  for(let r=0;r<=rings;r++)for(let s=0;s<=sectors;s++){
    const h=r/rings, phi=s/sectors*2*Math.PI;
    const flow=sweep(h,phi);
    a.fromArray(surface(Math.max(0,h-.001),phi-.001*flow).point);
    b.fromArray(surface(Math.min(1,h+.001),phi+.001*flow).point);
    direction.subVectors(b,a);
    if(direction.lengthSq()<1e-9) direction.set(-Math.sin(phi),0,Math.cos(phi));
    direction.normalize();
    tangents.push(direction.x,direction.y,direction.z,1);
    const shade=result.data[r*(sectors+1)+s];
    colors.push(shade,shade*.91,shade*.84);
  }
  result.geometry.setAttribute('tangent',new T.Float32BufferAttribute(tangents,4));
  result.geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  return result.geometry;
}

function makeEar(T,side) {
  // The outer rim grows from the side of the head, with a recessed inner bowl.
  const warm=new T.Color(0xe8a490), rimTint=new T.Color(0xe5a593), inner=new T.Color(0xba6f63);
  const {geometry,data}=connectRings(T,(h,phi)=>{
    const latitude=h*Math.PI;
    const radius=Math.sin(latitude), thickness=Math.cos(latitude);
    const u=radius*Math.cos(phi),v=radius*Math.sin(phi);
    const outer=Math.max(0,thickness);
    const helix=gaussian(u,v,-.27,.18,.69,.78);
    const rim=Math.exp(-((radius-.77)**2)/.047)*(.78+.21*v);
    const hollow=gaussian(u,v,.15,-.14,.47,.48);
    const antihelix=gaussian(u,v,-.32,.15,.18,.49);
    const tragus=gaussian(u,v,.62,-.28,.21,.20);
    const relief=outer*(.005*rim+.003*antihelix+.004*tragus-.005*hollow);
    const x=side*(.079+thickness*.008+relief-.002*v);
    const y=-.016+.026*v;
    const z=.010+u*(.016+.003*v)-.008*v;
    const color=warm.clone().lerp(rimTint, .24*helix).lerp(inner,outer*hollow*.60);
    return {point:[x,y,z],extra:[color.r,color.g,color.b]};
  },{rings:32,sectors:44});
  geometry.setAttribute('color',new T.Float32BufferAttribute(data.flat(),3));
  // The mirrored mesh has the reverse winding.
  if(side<0) {
    const indices=geometry.index.array;
    for(let i=0;i<indices.length;i+=3) [indices[i+1],indices[i+2]]=[indices[i+2],indices[i+1]];
    geometry.computeVertexNormals();
  }
  const material=new T.MeshPhysicalMaterial({
    roughness:.79,specularIntensity:.20,vertexColors:true,side:T.DoubleSide,
  });
  return new T.Mesh(geometry,material);
}

function portraitProjection(map,anchors) {
  const width=map.image.width, height=map.image.height;
  if (!anchors?.length) return (x,y)=>[(x/.181)+.5,(y+.115)/.240];
  const nodes=anchors.map(([x,y,s,t])=>[x/faceScaleX,y/faceScaleY,s/width,1-t/height]);
  const n=nodes.length, size=n+3;
  const basis=(x,y)=>{
    const r=x*x+y*y;
    return r>.0000000001 ? r*Math.log(r)*.5 : 0;
  };
  const table=Array.from({length:size},()=>new Float64Array(size+2));
  for (let i=0;i<n;i++) {
    const [x,y,u,v]=nodes[i];
    for (let j=0;j<n;j++) table[i][j]=basis(x-nodes[j][0],y-nodes[j][1]);
    table[i][i]+=.00008;
    table[i][n]=table[n][i]=1;
    table[i][n+1]=table[n+1][i]=x;
    table[i][n+2]=table[n+2][i]=y;
    table[i][size]=u;
    table[i][size+1]=v;
  }
  // One solve for both image coordinates. The affine terms constrain the
  // projection outside the central eye, nose and mouth landmarks.
  for (let i=0;i<size;i++) {
    let pivot=i;
    for (let j=i+1;j<size;j++) if (Math.abs(table[j][i])>Math.abs(table[pivot][i])) pivot=j;
    [table[i],table[pivot]]=[table[pivot],table[i]];
    const scale=table[i][i];
    if (Math.abs(scale)<1e-10) return (x,y)=>[(x/.181)+.5,(y+.115)/.240];
    for (let k=i;k<size+2;k++) table[i][k]/=scale;
    for (let j=0;j<size;j++) {
      if (i===j) continue;
      const weight=table[j][i];
      for (let k=i;k<size+2;k++) table[j][k]-=weight*table[i][k];
    }
  }
  return (localX,localY)=>{
    const x=localX/faceScaleX, y=localY/faceScaleY;
    let u=table[n][size]+x*table[n+1][size]+y*table[n+2][size];
    let v=table[n][size+1]+x*table[n+1][size+1]+y*table[n+2][size+1];
    for (let i=0;i<n;i++) {
      const d=basis(x-nodes[i][0],y-nodes[i][1]);
      u+=d*table[i][size]; v+=d*table[i][size+1];
    }
    return [u,v];
  };
}

function neutralPortrait(T) {
  const canvas=document.createElement('canvas');
  canvas.width=400; canvas.height=530;
  const c=canvas.getContext('2d');
  const tint=c.createRadialGradient(195,225,33,202,240,215);
  tint.addColorStop(0,'#f4ba9a'); tint.addColorStop(1,'#e2a080');
  c.fillStyle=tint; c.fillRect(0,0,400,530);
  c.lineCap='round';
  for (const side of [-1,1]) {
    c.save(); c.translate(200,0); c.scale(side,1);
    const blush=c.createRadialGradient(105,302,3,105,302,50);
    blush.addColorStop(0,'#e79686'); blush.addColorStop(1,'#e7968600');
    c.fillStyle=blush; c.fillRect(49,248,116,110);
    c.fillStyle='#f4e6d9'; c.beginPath(); c.moveTo(36,228);
    c.bezierCurveTo(60,205,107,199,132,224);c.bezierCurveTo(110,245,66,247,36,228);c.fill();
    c.fillStyle='#74503e';c.beginPath();c.ellipse(83,224,18,17,0,0,2*Math.PI);c.fill();
    c.fillStyle='#31221e';c.beginPath();c.ellipse(83,224,10,13,0,0,2*Math.PI);c.fill();
    c.fillStyle='#fff5e9';c.beginPath();c.arc(79,217,3.4,0,2*Math.PI);c.fill();
    c.lineWidth=6;c.strokeStyle='#483027';c.beginPath();c.moveTo(37,228);
    c.bezierCurveTo(66,204,105,201,132,224);c.stroke();
    c.lineWidth=9;c.strokeStyle='#533b31';c.beginPath();c.moveTo(39,172);
    c.bezierCurveTo(65,157,99,153,137,173);c.stroke();c.restore();
  }
  c.fillStyle='#c98573'; c.beginPath();c.moveTo(151,375);
  c.quadraticCurveTo(181,382,200,375);c.quadraticCurveTo(216,381,248,372);
  c.quadraticCurveTo(203,410,151,375);c.fill();
  c.lineWidth=3;c.strokeStyle='#92594c';c.beginPath();c.moveTo(154,375);
  c.quadraticCurveTo(199,391,246,373);c.stroke();
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  return map;
}

export function createSkaterHead(T,portrait = {}) {
  const head = new T.Group();
  head.name='Zhu Yi head';
  const map=portrait.map ?? neutralPortrait(T);
  const anchors=portrait.anchors ?? (portrait.map &&
    facePlateLandmarks.map(([x,y,u,v])=>[x,y,u*map.image.width/facePlateSize,v*map.image.height/facePlateSize]));
  const uvAt=portraitProjection(map,anchors);
  const skin=new T.MeshPhysicalMaterial({
    color:0xe0a68b,roughness:.79,specularIntensity:.24,ior:1.43,map,
  });
  if (!portrait.map) skin.addEventListener('dispose',()=>map.dispose());
  skin.onBeforeCompile = shader=>{
    shader.vertexShader=shader.vertexShader
      .replace('#include <common>','#include <common>\nattribute float portraitWeight; varying float vPortraitWeight;')
      .replace('#include <begin_vertex>','#include <begin_vertex>\nvPortraitWeight = portraitWeight;');
    shader.fragmentShader=shader.fragmentShader
      .replace('#include <common>','#include <common>\nvarying float vPortraitWeight;')
      .replace('#include <map_fragment>',`
        vec4 painted = texture2D(map,vMapUv);
        // At the edge of the projection, taper out the photographed contour
        // shadow and stray hair before it can be read as a second jawline.
        float warmth = painted.r - painted.b;
        float skinEdge = smoothstep(.030,.145,warmth) * smoothstep(.20,.48,painted.r);
        float weight = vPortraitWeight * mix(skinEdge,1.0,smoothstep(.48,.89,vPortraitWeight));
        diffuseColor.rgb = mix(diffuseColor.rgb,painted.rgb,weight*painted.a);
      `);
  };
  skin.customProgramCacheKey=()=> 'angular-skater-fixed-portrait-v1';
  const {geometry:face,data}=connectRings(T,(height,phi)=>{
    const y=-.109+height*.244;
    const [width,depth,center]=faceSection(y);
    const front=Math.sin(phi);
    const x=Math.cos(phi)*width;
    const z=center+front*depth+Math.max(0,front)**4*sculptFace(x,y);
    const mask=T.MathUtils.smoothstep(front,.13,.83)*
      T.MathUtils.smoothstep(y,-.108,-.065)*(1-T.MathUtils.smoothstep(y,.088,.118));
    return {point:[x,y,z],extra:{uv:uvAt(x,y),mask}};
  });
  face.setAttribute('uv',new T.Float32BufferAttribute(data.flatMap(sample=>sample.uv),2));
  face.setAttribute('portraitWeight',new T.Float32BufferAttribute(data.map(sample=>sample.mask),1));
  const facialSurface=new T.Mesh(face,skin);
  facialSurface.castShadow=true;
  head.add(facialSurface);

  const hair=new T.MeshPhysicalMaterial({
    color:0x352724,roughness:.55,anisotropy:.55,specularIntensity:.59,
    sheen:.38,sheenColor:0x664334,sheenRoughness:.63,
    clearcoat:.10,clearcoatRoughness:.57,envMapIntensity:.82,vertexColors:true,
  });
  // The cap has two volumes divided by a side part. Tangents follow the same
  // sweep as the lobes, keeping the long highlight aligned with the hair.
  const swirl=phi=>.32+.56*Math.sin(phi-1.06);
  function cap(height,phi) {
    const ahead=Math.sin(phi), front=Math.max(0,ahead);
    const openEar=Math.exp(-((ahead-.03)**2)/.14);
    const part=1.16+.13*height;
    const arch=.011*Math.cos(phi+.8)*front;
    const lowest=-.067+.073*openEar+.178*front**.99+arch;
    const y=T.MathUtils.lerp(lowest,.135,height);
    const [width,depth,center]=faceSection(y);
    const turn=phi-swirl(phi)*height;
    const left=Math.exp(-((turn-2.45)**2)/.61);
    const right=Math.exp(-((turn-.48)**2)/.61);
    const opening=Math.exp(-((phi-part)**2)/.017)*front;
    const sections=.0023*Math.cos(17*turn+5*height);
    const fine=.00034*Math.cos(97*turn+7*height);
    const lift=Math.sin(Math.PI*height)**.76;
    const tip=(.38+.62*T.MathUtils.smoothstep(height,0,.25))*(1-height**15);
    const vol=.0016+( .0059+.010*left+.008*right+.005*front+.003*lift
      +(sections+fine)*lift-.0065*opening*lift)*tip;
    const crest=(.008+.008*left+.005*right-.003*opening)*lift;
    const x=(width+vol)*Math.cos(phi);
    const z=center+(depth+vol)*ahead+front**4*sculptFace(Math.cos(phi)*width,y);
    const luster=.86+.076*Math.cos(17*turn)+.029*Math.cos(97*turn)-.070*opening;
    return {point:[x-.002*lift*front,y+.009*height+crest,z],extra:luster};
  }
  const hairShell=new T.Mesh(fiberFinish(T,cap,68,184,(h,phi)=>swirl(phi)),hair);
  hairShell.castShadow=true;
  head.add(hairShell);
  function roll(h,phi) {
    const latitude=(h-.5)*Math.PI;
    const ridge=phi-1.15*latitude;
    const wave=1+.072*Math.cos(5*ridge)+.030*Math.cos(11*ridge)+.009*Math.cos(45*ridge);
    const reach=Math.cos(latitude)*wave;
    return {point:[-.030+.051*reach*Math.cos(phi),
      -.057+.043*Math.sin(latitude)-.008*reach*Math.cos(phi),
      -.112+.046*reach*Math.sin(phi)+.003*latitude],extra:.81+.10*Math.cos(5*ridge)};
  }
  const knot=new T.Mesh(fiberFinish(T,roll,52,112,()=>3.62),hair);
  knot.castShadow=true;
  head.add(knot);
  for(const side of [-1,1]) head.add(makeEar(T,side));
  return head;
}
