// Static teaching models. The aircraft and the listener are positioned by the
// wave simulation, whose emission and reception coordinates stay at the origins.
function finish(THREE, color, options = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: .58, metalness: .13, ...options });
}

function part(THREE, group, geometry, material, x = 0, y = 0, z = 0) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  group.add(mesh);
  return mesh;
}

function oval(THREE, parent, material, center, radii) {
  const mesh = part(THREE, parent, new THREE.SphereGeometry(1, 20, 12), material, ...center);
  mesh.scale.set(...radii);
  return mesh;
}

function limb(THREE, group, material, start, end, r0, r1) {
  const axis = new THREE.Vector3(...end).sub(new THREE.Vector3(...start));
  const midpoint = new THREE.Vector3(...start).addScaledVector(axis, .5);
  const joint = part(THREE, group, new THREE.CylinderGeometry(r1, r0, axis.length(), 12),
    material, ...midpoint.toArray());
  joint.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), axis.normalize());
  return joint;
}

// Cross sections run tail to nose. A circular profile with independent vertical
// and horizontal radii keeps the crown, belly and tailcone smoothly connected.
const bodySections = [
  [-.755, .003, .003, .073], [-.70, .024, .027, .061], [-.60, .044, .050, .044],
  [-.47, .066, .070, .026], [-.32, .079, .085, .014], [-.13, .083, .089, .010],
  [.19, .083, .089, .010], [.36, .081, .087, .010], [.47, .078, .083, .008],
  [.55, .072, .073, .004], [.63, .059, .054, -.003], [.70, .040, .032, -.012],
  [.75, .015, .013, -.016], [.769, .002, .002, -.016],
];

function skinPoint(x, angle, lift = 0) {
  let i = 1;
  while (i < bodySections.length - 1 && bodySections[i][0] < x) i++;
  const [x0, w0, h0, y0] = bodySections[i - 1];
  const [x1, w1, h1, y1] = bodySections[i];
  const k = (x - x0) / (x1 - x0);
  return [x, y0 + k * (y1 - y0) + (h0 + k * (h1 - h0) + lift) * Math.cos(angle),
    (w0 + k * (w1 - w0) + lift) * Math.sin(angle)];
}

function indexedGeometry(THREE, vertices, indices) {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function fuselage(THREE, group, materials) {
  const vertices = [], faces = [[], [], []];
  const divisions = 72;
  for (const [x] of bodySections) {
    for (let j = 0; j < divisions; j++) vertices.push(...skinPoint(x, 2 * Math.PI * j / divisions));
  }
  for (let i = 1; i < bodySections.length; i++) {
    for (let j = 0; j < divisions; j++) {
      const a = (i - 1) * divisions + j, d = (i - 1) * divisions + (j + 1) % divisions;
      const height = Math.cos(2 * Math.PI * (j + .5) / divisions);
      const band = height < -.36 ? 1 : height < -.26 ? 2 : 0;
      faces[band].push(a, d, a + divisions, d, d + divisions, a + divisions);
    }
  }
  const geometry = indexedGeometry(THREE, vertices, faces.flat());
  let from = 0;
  faces.forEach((face, index) => { geometry.addGroup(from, face.length, index); from += face.length; });
  part(THREE, group, geometry, materials);
}

// Each station specifies span, leading/trailing edges, dihedral and thickness.
// This swept airfoil is curved along the chord, including rounded leading edges.
function wing(THREE, group, stations, sign, material, vertical = false) {
  const vertices = [], faces = [], n = 24;
  for (const [span, leading, trailing, up, thickness] of stations) {
    for (let j = 0; j < n; j++) {
      const angle = j * 2 * Math.PI / n;
      const t = (1 - Math.cos(angle)) / 2;
      const chord = leading + (trailing - leading) * t;
      const h = up + thickness * Math.sin(angle) * (1 - .65 * t);
      vertices.push(chord, vertical ? span : h, vertical ? h : sign * span);
    }
  }
  for (let i = 1; i < stations.length; i++) {
    for (let j = 0; j < n; j++) {
      const a = (i - 1) * n + j, b = (i - 1) * n + (j + 1) % n;
      faces.push(a, b, b + n, a, b + n, a + n);
    }
  }
  const tip = (stations.length - 1) * n;
  for (let j = 1; j < n - 1; j++) faces.push(tip, tip + j, tip + j + 1);
  if (vertical || sign < 0) {
    for (let i = 0; i < faces.length; i += 3) [faces[i + 1], faces[i + 2]] = [faces[i + 2], faces[i + 1]];
  }
  return part(THREE, group, indexedGeometry(THREE, vertices, faces), material);
}

function nacelle(THREE, plane, side, shell, silver, intake) {
  const engine = new THREE.Group();
  engine.position.set(.042, -.085, side * .256);
  plane.add(engine);
  const sections = [[-.133,.026],[-.104,.039],[-.05,.048],[.044,.050],[.095,.048],[.113,.043],[.109,.036],[.085,.034]];
  // Lathe around its local y axis, then rotate this axis into the flight direction.
  const body = part(THREE, engine, new THREE.LatheGeometry(sections.map(([x,r]) => new THREE.Vector2(r,x)), 32), shell);
  body.rotation.z = -Math.PI / 2;
  function disk(x, outer, inner, material) {
    const mesh = part(THREE, engine, new THREE.RingGeometry(inner, outer, 32), material, x);
    mesh.rotation.y = Math.PI / 2;
  }
  disk(.109, .043, .036, silver);
  disk(.085, .036, .0001, intake);
  disk(-.132, .026, .0001, intake);
  oval(THREE, engine, silver, [.089,0,0], [.019,.010,.010]);
  const pylon = part(THREE, engine, new THREE.BoxGeometry(.10,.085,.017), silver, -.021,.052);
  pylon.rotation.z = -.37;
}

export function createAirplane(THREE) {
  const plane = new THREE.Group();
  plane.name = 'classroom-airliner';
  const ivory = finish(THREE, 0xf1f4ec, {roughness:.39});
  const navy = finish(THREE, 0x28516e, {roughness:.37});
  const copper = finish(THREE, 0xff9d4e, {roughness:.43});
  const wingMetal = finish(THREE, 0xb6cdd5, {metalness:.32,side:THREE.DoubleSide});
  const silver = finish(THREE, 0xc7dbe0, {metalness:.45,side:THREE.DoubleSide});
  const tailPaint = finish(THREE, 0xf39a4e, {side:THREE.DoubleSide});
  const glass = finish(THREE, 0x172e46, {emissive:0x122435,emissiveIntensity:.32,roughness:.22,side:THREE.DoubleSide});
  const intake = finish(THREE, 0x172431, {roughness:.89,side:THREE.DoubleSide});
  fuselage(THREE, plane, [ivory, navy, copper]);
  const wingStations = [[.048,.16,-.24,-.018,.020],[.22,.015,-.25,-.004,.014],
    [.51,-.19,-.33,.020,.009],[.67,-.295,-.367,.039,.005]];
  const tailStations = [[.032,-.476,-.665,.062,.009],[.25,-.628,-.705,.080,.005],[.297,-.675,-.712,.086,.003]];
  for (const side of [-1,1]) {
    wing(THREE,plane,wingStations,side,wingMetal);
    wing(THREE,plane,[[.67,-.295,-.367,.039,.005],[.694,-.337,-.377,.104,.004],[.708,-.372,-.388,.146,.002]],side,tailPaint);
    wing(THREE,plane,tailStations,side,wingMetal);
    nacelle(THREE,plane,side,ivory,silver,intake);
    // Three flush windscreen panels wrap from the nose into each side window.
    for (const [a,b,frontA,frontB,rearA,rearB] of [
      [.08,.66,.655,.64,.570,.544],[.72,1.12,.637,.602,.539,.497],[1.18,1.42,.598,.557,.490,.458],
    ]) {
      const vertices = [], faces = [];
      const samples = 7;
      for (let i = 0; i <= samples; i++) {
        const u = i / samples, t = side * (a + (b - a) * u);
        const front = frontA + (frontB - frontA) * u;
        const rear = rearA + (rearB - rearA) * u;
        for (let j = 0; j <= samples; j++) {
          vertices.push(...skinPoint(front + (rear - front) * j / samples, t, .0015));
          if (i && j) {
            const v = i * (samples + 1) + j;
            faces.push(v, v - 1, v - samples - 2, v, v - samples - 2, v - samples - 1);
          }
        }
      }
      part(THREE, plane, indexedGeometry(THREE, vertices, faces), glass);
    }
  }
  wing(THREE,plane,[[.067,-.37,-.713,0,.012],[.165,-.54,-.719,0,.009],[.305,-.672,-.748,0,.004]],
    1,tailPaint,true);
  const windows = new THREE.InstancedMesh(new THREE.SphereGeometry(1,10,8),glass,30);
  const transform = new THREE.Object3D();
  let index = 0;
  for (const side of [-1,1]) {
    for (let j = 0; j < 15; j++) {
      const x = -.421 + j*.056;
      transform.position.set(...skinPoint(x,side*1.33,.0016));
      transform.scale.set(.014,.010,.0038);
      transform.updateMatrix();
      windows.setMatrixAt(index++,transform.matrix);
    }
  }
  windows.instanceMatrix.needsUpdate = true;
  plane.add(windows);
  return plane;
}

export function createGroundObserver(THREE) {
  const observer = new THREE.Group();
  observer.name = 'classroom-listener';
  const jacket = finish(THREE,0x36bfac);
  const trim = finish(THREE,0xe2eace);
  const highVis = finish(THREE,0xd5d78d);
  const cloth = finish(THREE,0x324861);
  const boots = finish(THREE,0x253343);
  const skin = finish(THREE,0xd79873);
  const hair = finish(THREE,0x45342e);
  const muff = finish(THREE,0xffbb60);
  const body = new THREE.Group();
  body.position.z = -.040;
  observer.add(body);
  // Tailored jacket with an actual hem and shoulders. Its bands are sewn into
  // the same shell so they stay flush when the figure is viewed from behind.
  const vest = new THREE.LatheGeometry([
    [.83,-.221],[.86,-.207],[.87,-.200],[.91,-.165],[1.00,-.133],
    [1.03,-.112],[.91,-.096],[.53,-.081],[.45,-.080],
  ].map(([r,y]) => new THREE.Vector2(r,y)), 24);
  const jacketIndices = [], tapeIndices = [];
  const indices = vest.index.array;
  for (let face = 0; face < indices.length; face += 6) {
    const patch = (face / 6) % 8 === 1 ? tapeIndices : jacketIndices;
    patch.push(...indices.subarray(face, face + 6));
  }
  vest.setIndex([...jacketIndices, ...tapeIndices]);
  vest.clearGroups();
  vest.addGroup(0, jacketIndices.length, 0);
  vest.addGroup(jacketIndices.length, tapeIndices.length, 1);
  const coat = part(THREE,body,vest,[jacket,highVis]);
  coat.scale.set(.045,1,.055);
  limb(THREE,body,cloth,[.044,-.193,0],[.028,-.093,0],.0015,.0014);
  oval(THREE,body,cloth,[-.004,-.229,0],[.039,.032,.044]);
  const head = new THREE.Group();
  head.position.set(.009,-.005,0);
  head.rotation.z = .25;
  body.add(head);
  oval(THREE,head,skin,[0,0,0],[.041,.051,.038]);
  oval(THREE,head,hair,[-.008,.026,0],[.041,.034,.040]);
  oval(THREE,head,skin,[.037,-.003,0],[.014,.011,.013]);
  for (const z of [-.020,.020]) oval(THREE,head,hair,[.034,.007,z],[.0038,.0028,.0025]);
  for(const z of [-.038,.038]) oval(THREE,head,muff,[-.003,.001,z],[.021,.026,.010]);
  const headbandPoints = [];
  for(let i=0;i<=14;i++){
    const t=i*Math.PI/14;
    headbandPoints.push(new THREE.Vector3(-.005,.004+.057*Math.sin(t),.042*Math.cos(t)));
  }
  part(THREE,head,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(headbandPoints),18,.005,6,false),boots);
  limb(THREE,body,skin,[0,-.052,0],[0,-.095,0],.021,.024);
  for(const side of [-1,1]){
    const z=side*.026, step=side*.014;
    limb(THREE,body,cloth,[0,-.229,z],[step,-.318,z*1.23],.025,.021);
    limb(THREE,body,cloth,[step,-.318,z*1.23],[-step,-.405,z*1.5],.021,.017);
    oval(THREE,body,boots,[.009-step,-.414,z*1.5],[.034,.016,.022]);
  }
  // The nearest hand cups the ear protector. The other hand carries a notepad.
  limb(THREE,body,jacket,[0,-.105,.043],[.042,-.146,.081],.022,.016);
  oval(THREE,body,jacket,[.042,-.146,.081],[.017,.017,.017]);
  limb(THREE,body,jacket,[.042,-.146,.081],[.019,-.027,.052],.016,.013);
  oval(THREE,body,skin,[.012,-.018,.048],[.016,.022,.012]);
  limb(THREE,body,jacket,[0,-.105,-.043],[.010,-.197,-.072],.022,.016);
  oval(THREE,body,jacket,[.010,-.197,-.072],[.016,.016,.016]);
  limb(THREE,body,jacket,[.010,-.197,-.072],[.065,-.164,-.066],.016,.012);
  const pad=part(THREE,body,new THREE.BoxGeometry(.009,.063,.046),trim,.069,-.143,-.063);
  pad.rotation.z=-.36;
  oval(THREE,body,skin,[.062,-.16,-.065],[.014,.017,.014]);
  return observer;
}

export function createAirfield(THREE) {
  const group=new THREE.Group();
  group.name='classroom-observation-ground';
  // A subdued airfield provides a ground reference beneath the direct wavefronts.
  const plane=(width,depth,x,z,color,opacity,y) => {
    const ground=part(THREE,group,new THREE.PlaneGeometry(width,depth),
      new THREE.MeshBasicMaterial({color,transparent:true,opacity,side:THREE.DoubleSide,depthWrite:false}),
      x,y,z);
    ground.rotation.x=-Math.PI/2;
    return ground;
  };
  plane(13.4,7.4,0,0,0x34534f,.25,0);
  plane(12.4,.90,0,-2.2,0x586573,.38,.002);
  const strips=[];
  function line(x1,z1,x2,z2) { strips.push(x1,.006,z1,x2,.006,z2); }
  for(const z of [-2.60,-1.80]) line(-6.17,z,6.17,z);
  for(let x=-5.78;x<5.85;x+=.75) line(x,-2.2,x+.42,-2.2);
  // A short ground baseline supplies distance context near the observer.
  line(-4.5,1.98,4.5,1.98);
  for(let x=-4.5;x<=4.5;x+=.5) line(x,1.98,x,Number.isInteger(x)?2.09:2.04);
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(strips,3));
  group.add(new THREE.LineSegments(geometry,new THREE.LineBasicMaterial({color:0x9fb0af,transparent:true,opacity:.42,depthWrite:false})));
  return group;
}
