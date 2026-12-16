// A practice rink sized around an upright spin. Ice, boards and the
// translucent upper panels use different materials at real ground heights.

async function loadHall() {
  if (typeof Image==='undefined') return null;
  const image=new Image();
  image.src=new URL('./angular-skating-hall.jpg',import.meta.url).href;
  try {
    await image.decode();
    return image;
  } catch {
    return null;
  }
}
const hallImage=await loadHall();

function drawing(T, size, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  draw(canvas.getContext('2d'), size);
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function rinkIce(T) {
  return drawing(T, 1536, (ctx, size) => {
    ctx.fillStyle = '#9ab4d1';
    ctx.fillRect(0, 0, size, size);
    let seed = 173;
    const next = () => ((seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296);
    for (let i = 0; i < 56; i++) {
      const x = next() * size, y = next() * size, length = 20 + next() * 260;
      const grad = ctx.createRadialGradient(x, y, 0, x, y, length);
      grad.addColorStop(0, i%3 === 0 ? 'rgba(97,126,163,.14)' : 'rgba(215,235,255,.24)');
      grad.addColorStop(1, 'rgba(234,247,252,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(x-length, y-length, 2*length, 2*length);
    }
    ctx.lineCap = 'round';
    for (let i = 0; i < 1300; i++) {
      const x = next()*size, y = next()*size, angle = 2*Math.PI*next();
      const dx = Math.cos(angle), dy = Math.sin(angle), length = 6 + 114 * next()**2;
      const bend = (next()-.5) * Math.min(31, length*.74);
      ctx.strokeStyle = i%3 === 0 ? 'rgba(107,145,161,.20)' : 'rgba(251,253,254,.51)';
      ctx.lineWidth = .34 + next() * .82;
      ctx.beginPath();
      ctx.moveTo(x,y);
      ctx.quadraticCurveTo(x+dx*length*.49-dy*bend,y+dy*length*.49+dx*bend,x+dx*length,y+dy*length);
      ctx.stroke();
    }
  });
}

function roundedOutline(T, width, depth, radius) {
  const path = new T.Shape();
  const x=width/2, z=depth/2, r=radius;
  path.moveTo(-x+r,-z);
  path.lineTo(x-r,-z);
  path.quadraticCurveTo(x,-z,x,-z+r);
  path.lineTo(x,z-r);
  path.quadraticCurveTo(x,z,x-r,z);
  path.lineTo(-x+r,z);
  path.quadraticCurveTo(-x,z,-x,z-r);
  path.lineTo(-x,-z+r);
  path.quadraticCurveTo(-x,-z,-x+r,-z);
  return path;
}

function perimeterGeometry(T, points, low, high) {
  const positions=[], uvs=[], indices=[];
  // Texture coordinates follow actual length so panels use the same scale on curves.
  let distance=0;
  for (let i=0;i<points.length;i++) {
    const p=points[i];
    if (i) distance+=p.distanceTo(points[i-1]);
    positions.push(p.x,low,p.y,p.x,high,p.y);
    uvs.push(distance,0,distance,1);
    if (!i) continue;
    const j=2*i;
    indices.push(j-2,j-1,j,j,j-1,j+1);
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

// Render the rink from the reflected eye position. Project the image into the
// floor with a roughness-dependent blur instead of drawing a duplicate skater.
function addIceReflection(T, ice) {
  const target = new T.WebGLRenderTarget(1, 1, {
    minFilter:T.LinearFilter, magFilter:T.LinearFilter, depthBuffer:true,
  });
  target.texture.colorSpace=T.LinearSRGBColorSpace;
  const reflected = new T.PerspectiveCamera();
  const projection = new T.Matrix4();
  const normal = new T.Vector3(0,1,0);
  const point = new T.Vector3(0,.012,0);
  const direction = new T.Vector3();
  const plane = new T.Plane();
  const clip = new T.Vector4(), corner = new T.Vector4();
  const texel = new T.Vector2(1,1);
  let drawingReflection=false;

  ice.material.onBeforeCompile = shader => {
    Object.assign(shader.uniforms,{
      rinkReflection:{value:target.texture}, rinkProjection:{value:projection}, rinkTexel:{value:texel},
    });
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>',`#include <common>
        uniform mat4 rinkProjection;
        varying vec3 rinkPosition;
        varying vec4 rinkProjectionUV;
      `)
      .replace('#include <worldpos_vertex>',`#include <worldpos_vertex>
        rinkPosition = (modelMatrix * vec4(transformed,1.0)).xyz;
        rinkProjectionUV = rinkProjection * vec4(rinkPosition,1.0);
      `);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>',`#include <common>
        uniform sampler2D rinkReflection;
        uniform vec2 rinkTexel;
        varying vec3 rinkPosition;
        varying vec4 rinkProjectionUV;
      `)
      .replace('#include <opaque_fragment>',`
        vec2 iceUV = (rinkProjectionUV.xy / rinkProjectionUV.w) * .5 + .5;
        vec3 iceEye = cameraPosition - rinkPosition;
        float grazing = pow(1.0 - max(0.0, normalize(iceEye).y), 2.7);
        float edge = min(min(iceUV.x,iceUV.y),min(1.0-iceUV.x,1.0-iceUV.y));
        vec2 ripple = vec2(sin(rinkPosition.z * 72.0 + sin(rinkPosition.x * 36.0)),
                           cos(rinkPosition.x * 66.0 - sin(rinkPosition.z * 42.0)));
        iceUV += ripple * rinkTexel * (.24 + .43 * grazing);
        vec2 blur = rinkTexel * (1.8 + 3.1 * grazing);
        vec3 iceReflection = texture2D(rinkReflection,iceUV).rgb * .40;
        iceReflection += texture2D(rinkReflection,iceUV + vec2(blur.x,0.0)).rgb * .15;
        iceReflection += texture2D(rinkReflection,iceUV - vec2(blur.x,0.0)).rgb * .15;
        iceReflection += texture2D(rinkReflection,iceUV + vec2(0.0,blur.y)).rgb * .15;
        iceReflection += texture2D(rinkReflection,iceUV - vec2(0.0,blur.y)).rgb * .15;
        float amount = (.12 + .48 * grazing) * smoothstep(.004,.065,edge);
        vec3 blueIce = outgoingLight * vec3(.70,.82,1.02);
        outgoingLight = mix(blueIce, iceReflection * vec3(.88,.94,1.04), amount);
        #include <opaque_fragment>
      `);
  };

  ice.onBeforeRender = (renderer, scene, camera) => {
    if (drawingReflection || !camera.isPerspectiveCamera) return;
    reflected.position.setFromMatrixPosition(camera.matrixWorld);
    if (reflected.position.y < .025) return;

    camera.getWorldDirection(direction).reflect(normal);
    reflected.position.y *= -1;
    reflected.up.setFromMatrixColumn(camera.matrixWorld,1).normalize().reflect(normal);
    reflected.lookAt(direction.add(reflected.position));
    reflected.far=camera.far;
    reflected.updateMatrixWorld();
    reflected.projectionMatrix.copy(camera.projectionMatrix);
    projection.multiplyMatrices(reflected.projectionMatrix,reflected.matrixWorldInverse);

    plane.setFromNormalAndCoplanarPoint(normal,point).applyMatrix4(reflected.matrixWorldInverse);
    clip.set(plane.normal.x,plane.normal.y,plane.normal.z,plane.constant);
    const p = reflected.projectionMatrix.elements;
    corner.set((Math.sign(clip.x)+p[8])/p[0],(Math.sign(clip.y)+p[9])/p[5],-1,(1+p[10])/p[14]);
    clip.multiplyScalar(2/clip.dot(corner));
    p[2]=clip.x; p[6]=clip.y; p[10]=clip.z+1; p[14]=clip.w;

    const width = renderer.domElement.width;
    const height = renderer.domElement.height;
    const resolution = Math.min(.72, 720/Math.max(width,height));
    const reflectedWidth=Math.max(1,Math.round(width*resolution));
    const reflectedHeight=Math.max(1,Math.round(height*resolution));
    target.setSize(reflectedWidth,reflectedHeight);
    texel.set(1/reflectedWidth,1/reflectedHeight);

    const previousTarget = renderer.getRenderTarget();
    const shadowAutoUpdate = renderer.shadowMap.autoUpdate;
    const xrEnabled = renderer.xr.enabled;
    drawingReflection=true;
    ice.visible=false;
    renderer.xr.enabled=false;
    renderer.shadowMap.autoUpdate=false;
    try {
      renderer.setRenderTarget(target);
      renderer.state.buffers.depth.setMask(true);
      if (!renderer.autoClear) renderer.clear();
      renderer.render(scene,reflected);
    } finally {
      renderer.xr.enabled=xrEnabled;
      renderer.shadowMap.autoUpdate=shadowAutoUpdate;
      renderer.setRenderTarget(previousTarget);
      if (camera.viewport) renderer.state.viewport(camera.viewport);
      ice.visible=true;
      drawingReflection=false;
    }
  };
  return target;
}

function addBoards(T, rink) {
  const points=roundedOutline(T,20,15.6,2.45).getPoints(14);
  points.push(points[0].clone());
  const surface=(bottom,top,color,roughness) => {
    const face=new T.Mesh(perimeterGeometry(T,points,bottom,top),new T.MeshStandardMaterial({
      color,roughness,side:T.DoubleSide,
    }));
    rink.add(face);
  };
  surface(0,.088,0xc1a366,.65);
  surface(.088,.942,0xbdcadb,.46);
  surface(.942,1.029,0x496380,.49);
  const bevel=new T.CurvePath();
  for (let i=1;i<points.length;i++) {
    const a=points[i-1], b=points[i];
    bevel.add(new T.LineCurve3(new T.Vector3(a.x,1.027,a.y),new T.Vector3(b.x,1.027,b.y)));
  }
  const trim=new T.Mesh(new T.TubeGeometry(bevel,180,.016,8,true),new T.MeshStandardMaterial({
    color:0x697d9a,roughness:.40,metalness:.51,
  }));
  rink.add(trim);
  const panels=new T.Mesh(perimeterGeometry(T,points,1.03,1.78),new T.MeshPhysicalMaterial({
    color:0x9bbadf,roughness:.24,metalness:.23,transparent:true,opacity:.095,
    clearcoat:.65,side:T.DoubleSide,depthWrite:false,
  }));
  rink.add(panels);
  const joins=roundedOutline(T,19.98,15.58,2.445).getSpacedPoints(40).slice(0,-1);
  const frame=new T.MeshStandardMaterial({color:0x6f80a0,roughness:.52,metalness:.27});
  const upright=new T.BoxGeometry(.012,.698,.012);
  for (const p of joins) {
    const pillar=new T.Mesh(upright,frame);
    pillar.position.set(p.x,1.388,p.y);
    rink.add(pillar);
  }
  const seamMaterial=new T.MeshStandardMaterial({color:0xa9b9cf,roughness:.80});
  const seam=new T.BoxGeometry(.009,.851,.009);
  for(const p of joins) {
    const joint=new T.Mesh(seam,seamMaterial);
    joint.position.set(p.x,.514,p.y);
    rink.add(joint);
  }
}

function addHall(T,rink) {
  const matte=(color) => new T.MeshStandardMaterial({color,roughness:.88});
  const cement=matte(0x4d6384), wainscot=matte(0x344e70), beam=matte(0x32445f);
  const column=matte(0x657690);
  const frost=drawing(T,384,(ctx,size)=>{
    const sky=ctx.createLinearGradient(0,0,size,size);
    sky.addColorStop(0,'#fff4e3');
    sky.addColorStop(.26,'#bfc8e1');
    sky.addColorStop(.69,'#a2b1d3');
    sky.addColorStop(1,'#708ab4');
    ctx.fillStyle=sky;
    ctx.fillRect(0,0,size,size);
    const glow=ctx.createRadialGradient(size*.22,size*.25,2,size*.22,size*.25,size*.62);
    glow.addColorStop(0,'#fff2db74');
    glow.addColorStop(.52,'#f9e7d129');
    glow.addColorStop(1,'#f9e7d100');
    ctx.fillStyle=glow;
    ctx.fillRect(0,0,size,size);
    const sill=ctx.createLinearGradient(0,size*.87,0,size);
    sill.addColorStop(0,'#37596f00');
    sill.addColorStop(1,'#37596f52');
    ctx.fillStyle=sill;
    ctx.fillRect(0,size*.87,size,size*.13);
  });
  const diffuseWindow=new T.MeshStandardMaterial({
    color:0x9eaed2,map:frost,roughness:.45,emissive:0x98afd9,emissiveMap:frost,emissiveIntensity:.36,
  });
  function box(width,height,depth,x,y,z,material) {
    const part=new T.Mesh(new T.BoxGeometry(width,height,depth),material);
    part.position.set(x,y,z);
    rink.add(part);
    return part;
  }
  box(25,6.3,.36,0,3.11,-10.05,cement);
  box(.36,6.3,20.4,-12.3,3.11,0,cement);
  box(.36,6.3,20.4,12.3,3.11,0,cement);
  box(25,6.3,.36,0,3.11,10.05,cement);
  box(25,.97,.09,0,.55,-9.82,wainscot);
  box(.09,.97,20,-12.08,.55,0,wainscot);
  box(.09,.97,20,12.08,.55,0,wainscot);
  box(24.5,.13,.10,0,3.93,-9.82,beam);
  box(24.5,.08,.10,0,1.96,-9.82,beam);
  for (const x of [-10.08,-6.7,-3.35,0,3.35,6.7,10.08]) {
    box(.23,6.0,.18,x,3.0,-9.75,column);
  }
  for (const x of [-8.4,-5.035,-1.675,1.675,5.035,8.4]) {
    box(2.65,1.50,.08,x,4.85,-9.80,beam);
    box(2.51,1.36,.05,x,4.85,-9.73,diffuseWindow);
    box(.037,1.45,.042,x,4.85,-9.69,beam);
    box(2.59,.04,.042,x,4.83,-9.69,beam);
    box(2.81,1.43,.08,x,2.77,-9.80,beam);
    box(2.72,1.34,.05,x,2.77,-9.73,diffuseWindow);
    box(.034,1.39,.042,x,2.77,-9.69,beam);
    box(2.78,.036,.042,x,2.82,-9.69,beam);
  }
  const roof=matte(0x5e6d88);
  box(25,.22,20.15,0,6.23,0,roof);
  const fluorescent=new T.MeshBasicMaterial({color:0xf2f9fb,toneMapped:false});
  for (const z of [-7,-2,3,8]) {
    box(23,.20,.22,0,6.02,z,beam);
    for (const x of [-8,0,8]) {
      box(3.58,.08,.18,x,5.84,z,fluorescent);
    }
  }
}

// The image sits on the distant wall. The boards, glass and ice still have
// their own geometry, including when the camera turns away from the image.
function addDistantWall(T,rink) {
  if (!hallImage) return null;
  const photograph=new T.Texture(hallImage);
  photograph.colorSpace=T.SRGBColorSpace;
  photograph.anisotropy=4;
  photograph.needsUpdate=true;
  const material=new T.ShaderMaterial({
    uniforms:{plate:{value:photograph}},
    transparent:true,depthWrite:false,toneMapped:false,
    vertexShader:`
      varying vec2 wallUV;
      void main() {
        wallUV = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader:`
      uniform sampler2D plate;
      varying vec2 wallUV;
      void main() {
        vec2 source = vec2(wallUV.x, .534 + .466 * wallUV.y);
        vec3 color = texture2D(plate, source).rgb;
        float sideways = smoothstep(.0, .09, min(wallUV.x, 1.0-wallUV.x));
        float height = smoothstep(.015, .13, wallUV.y) * (1.0-smoothstep(.91, 1.0, wallUV.y));
        gl_FragColor = vec4(color*vec3(.94,.97,1.0),sideways*height);
        #include <colorspace_fragment>
      }
    `,
  });
  const layer=new T.Mesh(new T.PlaneGeometry(15.5,2.82),material);
  layer.position.set(-3.95,2.37,-9.56);
  rink.add(layer);
  return photograph;
}

export function createSkatingRink({THREE:T,scene,renderer}) {
  const root=new T.Group();
  root.name='Figure-skating practice rink';
  root.visible=false;
  scene.add(root);

  const iceMap=rinkIce(T);
  const ice=new T.Mesh(new T.PlaneGeometry(24.6,19.8),new T.MeshPhysicalMaterial({
    color:0xcddff7,map:iceMap,roughness:.31,metalness:.06,clearcoat:.35,clearcoatRoughness:.36,
  }));
  ice.rotation.x=-Math.PI/2;
  ice.receiveShadow=true;
  root.add(ice);
  const iceReflection=addIceReflection(T,ice);
  addBoards(T,root);
  addHall(T,root);
  const distantWall=addDistantWall(T,root);
  const linePaint=new T.MeshBasicMaterial({color:0x72a1ba,transparent:true,opacity:.23,depthWrite:false});
  const arc=new T.TorusGeometry(3.16,.022,6,96);
  for (const x of [-7.31,7.31]) {
    const line=new T.Mesh(arc,linePaint);
    line.rotation.x=-Math.PI/2;
    line.position.set(x,-.020,-1.72);
    root.add(line);
  }

  // Soft directional reflections spread across the ice, leaving enough local
  // contrast to read the blade against the floor.
  const glints=drawing(T,512,(ctx, size)=>{
    for (const x of [122,259,383]) {
      ctx.save();
      ctx.translate(x,251);
      ctx.rotate(-.22);
      ctx.scale(.46,2.35);
      const halo=ctx.createRadialGradient(0,0,0,0,0,77);
      halo.addColorStop(0,'rgba(219,233,255,.36)');
      halo.addColorStop(.46,'rgba(201,221,252,.14)');
      halo.addColorStop(1,'rgba(230,244,254,0)');
      ctx.fillStyle=halo;
      ctx.fillRect(-78,-78,156,156);
      ctx.restore();
    }
  });
  const bounce=new T.Mesh(new T.PlaneGeometry(13,11),new T.MeshBasicMaterial({
    map:glints,transparent:true,opacity:.55,depthWrite:false,toneMapped:false,
  }));
  bounce.position.set(0,.0015,-3.48);
  bounce.rotation.x=-Math.PI/2;
  root.add(bounce);

  const contact=drawing(T,192,(ctx,size)=>{
    ctx.scale(1,.50);
    const shadow=ctx.createRadialGradient(size/2,size,0,size/2,size,size*.495);
    shadow.addColorStop(0,'rgba(19,54,74,.42)');
    shadow.addColorStop(.30,'rgba(29,61,78,.29)');
    shadow.addColorStop(.65,'rgba(49,75,87,.10)');
    shadow.addColorStop(1,'rgba(49,75,87,0)');
    ctx.fillStyle=shadow;
    ctx.fillRect(0,0,size,2*size);
  });
  const shade=new T.Mesh(new T.PlaneGeometry(.76,.88),new T.MeshBasicMaterial({
    map:contact,transparent:true,depthWrite:false,toneMapped:false,
  }));
  shade.rotation.x=-Math.PI/2;
  shade.position.set(.018,.0033,.035);
  root.add(shade);

  const scuffMap=drawing(T,384,(ctx,size)=>{
    const half=size/2;
    ctx.lineCap='round';
    for (let pass=0;pass<15;pass++) {
      ctx.beginPath();
      ctx.lineWidth=pass%4 === 0 ? 2 : .9;
      ctx.strokeStyle=pass%3 === 0 ? 'rgba(99,151,171,.4)' : 'rgba(249,253,255,.72)';
      const starting=pass*1.58;
      const r=27+(pass%8)*10.2;
      ctx.ellipse(half + Math.sin(pass)*12,half + Math.cos(pass)*15,r,r*(.94+pass%3*.07),
        pass*.22, starting, starting+.79+(pass%4)*.37);
      ctx.stroke();
    }
  });
  const marksMaterial=new T.MeshBasicMaterial({
    map:scuffMap,transparent:true,opacity:0,depthWrite:false,toneMapped:false,
  });
  const marks=new T.Mesh(new T.PlaneGeometry(.94,.94),marksMaterial);
  marks.rotation.x=-Math.PI/2;
  marks.position.set(0,.004,0);
  root.add(marks);

  const sky=new T.HemisphereLight(0xd8e7ff,0x7a93c0,1.23);
  const main=new T.DirectionalLight(0xffe6cc,2.52);
  main.position.set(-3.24,5.65,3.08);
  main.target.position.set(.18,.35,-.1);
  main.castShadow=true;
  main.shadow.mapSize.set(1024,1024);
  Object.assign(main.shadow.camera,{near:.4,far:14,left:-2.3,right:2.3,bottom:-2.3,top:2.3});
  main.shadow.camera.updateProjectionMatrix();
  main.shadow.normalBias=.009;
  main.shadow.bias=-.00032;
  main.shadow.radius=9;
  main.shadow.blurSamples=12;
  const edge=new T.DirectionalLight(0xd7e6ff,1.43);
  edge.position.set(3.9,3.6,-2.8);
  const hairLight=new T.DirectionalLight(0xffe3ce,1.85);
  hairLight.position.set(-2.8,3.5,-4.8);
  const fill=new T.DirectionalLight(0xd7e7ff,.69);
  fill.position.set(1.7,2.6,4.6);
  root.add(sky,main,main.target,edge,hairLight,fill);

  const backdrop=new T.Color(0x8298b5);
  const atmosphere=new T.FogExp2(0x8d9fba,.037);
  let environment;
  function setVisible(visible) {
    root.visible=visible;
    if (!visible) return;
    scene.background=backdrop;
    scene.backgroundIntensity=1;
    scene.fog=atmosphere;
    scene.environmentIntensity=.62;
    if (!renderer) return;
    if (!environment) {
      const chamber=new T.Scene();
      chamber.background=new T.Color().setRGB(.42,.51,.58);
      const plane=new T.PlaneGeometry(1,1);
      function source(x,y,z,width,height,light) {
        const face=new T.Mesh(plane,new T.MeshBasicMaterial({color:new T.Color().setRGB(...light)}));
        face.position.set(x,y,z);
        face.lookAt(0,1,0);
        face.scale.set(width,height,1);
        chamber.add(face);
      }
      source(-5,4,3,4,5,[2.7,2.38,2.04]);
      source(2,6,1,7,1.8,[2.35,2.4,2.7]);
      source(1,4,-5,6,2.7,[1.48,2.04,2.65]);
      const filter=new T.PMREMGenerator(renderer);
      environment=filter.fromScene(chamber,.055,.1,24);
      filter.dispose();
      chamber.children.forEach(part=>part.material.dispose());
      plane.dispose();
    }
    scene.environment=environment.texture;
    renderer.toneMapping=T.ACESFilmicToneMapping;
    renderer.toneMappingExposure=.94;
    renderer.shadowMap.enabled=true;
    renderer.shadowMap.type=T.VSMShadowMap;
    renderer.shadowMap.autoUpdate=false;
    renderer.shadowMap.needsUpdate=true;
  }
  function update(sample) {
    marksMaterial.opacity=.64*T.MathUtils.smoothstep(Math.abs(sample.angle)-.26,0,8);
  }
  function dispose() {
    root.removeFromParent();
    iceReflection.dispose();
    distantWall?.dispose();
    if (scene.environment===environment?.texture) scene.environment=null;
    environment?.dispose();
    const resources=new Set([iceMap,glints,contact,scuffMap]);
    root.traverse(part=>{
      if(part.geometry) resources.add(part.geometry);
      if(part.material) resources.add(part.material);
      if(part.material?.map) resources.add(part.material.map);
      part.shadow?.dispose();
    });
    for (const resource of resources) resource.dispose();
  }
  return {setVisible,update,dispose};
}
