// Instrument coordinates are in the bench frame. p is absolute pressure (MPa).
const maxPressure = 60;
const dialSweep = Math.PI * 1.5;

function canvasFace(THREE, width, height, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  draw(context, width, height);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return new THREE.MeshBasicMaterial({map: texture, toneMapped: false});
}

function printScale(ctx, width) {
  const r = width / 2;
  ctx.translate(r, r);
  ctx.scale(r, r);
  const paper = ctx.createRadialGradient(-.22, -.4, .08, .1, .12, 1.12);
  paper.addColorStop(0, '#fcfaef');
  paper.addColorStop(.84, '#efecdf');
  paper.addColorStop(1, '#c0bfaf');
  ctx.fillStyle = paper;
  ctx.fillRect(-1, -1, 2, 2);
  ctx.strokeStyle = ctx.fillStyle = '#142025';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '650 .157px Arial, sans-serif';
  for (let i = 0; i <= 120; i++) {
    const angle = (i / 120 - .5) * dialSweep;
    const x = Math.sin(angle), y = -Math.cos(angle);
    const major = i % 20 === 0, intermediate = i % 10 === 0;
    const inside = major ? .711 : intermediate ? .777 : i % 2 === 0 ? .816 : .852;
    ctx.beginPath();
    ctx.lineWidth = major ? .020 : intermediate ? .014 : i % 2 === 0 ? .0077 : .0045;
    ctx.moveTo(inside * x, inside * y);
    ctx.lineTo(.895 * x, .895 * y);
    ctx.stroke();
    if (major) ctx.fillText(String(i / 2), .595 * x, .595 * y);
  }
  ctx.font = 'bold .175px Arial, sans-serif';
  ctx.fillText('MPa', 0, .32);
  ctx.fillStyle = '#495555';
  ctx.font = '.085px Arial, sans-serif';
  ctx.fillText('ABS', 0, .49);
  ctx.beginPath();
  ctx.lineWidth = .005;
  ctx.arc(0, 0, .899, -.5*Math.PI - dialSweep/2, -.5*Math.PI + dialSweep/2);
  ctx.stroke();
}

// A four-digit segmented panel. The display glass and its recessed mask stay
// fixed when the bath set point changes.
const segmentLetters = ['abcdef', 'bc', 'abdeg', 'abcdg', 'bcfg', 'acdfg', 'acdefg', 'abc', 'abcdefg', 'abcdfg'];
const segments = {
  a:[[6,4],[36,4],[40,8],[34,13],[10,13],[3,8]],
  b:[[38,12],[43,9],[43,33],[38,38],[34,33],[34,17]],
  c:[[38,42],[43,47],[43,71],[38,68],[34,63],[34,47]],
  d:[[9,66],[33,66],[40,71],[35,75],[6,75],[2,71]],
  e:[[4,42],[8,47],[8,62],[3,68],[0,71],[0,47]],
  f:[[0,10],[6,15],[9,18],[9,32],[4,38],[0,33]],
  g:[[9,35],[33,35],[38,40],[33,44],[9,44],[4,40]],
};
function paintTemperature(ctx, temperature) {
  ctx.clearRect(0,0,384,188);
  const glass = ctx.createLinearGradient(0,0,0,188);
  glass.addColorStop(0,'#293c40'); glass.addColorStop(.48,'#172c31'); glass.addColorStop(1,'#102126');
  ctx.fillStyle=glass; ctx.fillRect(0,0,384,188);
  ctx.fillStyle='#afc6c5'; ctx.font='500 23px Arial,sans-serif';
  ctx.fillText('BATH',21,38);
  ctx.fillStyle='#e4f0d2'; ctx.font='500 33px Arial,sans-serif'; ctx.fillText('°C',318,93);
  const number = temperature.toFixed(2).padStart(5,' ');
  ctx.save(); ctx.translate(23,64); ctx.scale(1.26,1.26);
  for (const digit of number) {
    if (digit==='.') {
      ctx.fillStyle='#e2f1ba'; ctx.beginPath(); ctx.arc(2,71,3.9,0,Math.PI*2); ctx.fill();
      ctx.translate(11,0); continue;
    }
    const lit = digit===' ' ? '' : segmentLetters[Number(digit)];
    for (const [key,points] of Object.entries(segments)) {
      ctx.fillStyle=lit.includes(key) ? '#edf4c9' : '#233539';
      ctx.beginPath(); points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y)); ctx.closePath();ctx.fill();
    }
    ctx.translate(53,0);
  }
  ctx.restore();
}

export function createInstruments(THREE, bench, {materials}) {
  const {steel,polished,dark,paint,brass,rubber,ivory} = materials;
  const group = (parent,x,y,z) => {
    const node = new THREE.Group(); node.position.set(x,y,z); parent.add(node); return node;
  };
  function mesh(parent,geometry,material,x=0,y=0,z=0) {
    const object = new THREE.Mesh(geometry,material);
    object.position.set(x,y,z); parent.add(object); return object;
  }
  function box(parent,w,h,d,m,x,y,z) {return mesh(parent,new THREE.BoxGeometry(w,h,d),m,x,y,z);}
  function barrel(parent,r1,r2,h,m,x,y,z,n=48) {
    return mesh(parent,new THREE.CylinderGeometry(r1,r2,h,n),m,x,y,z);
  }
  function spun(parent,profile,material) {
    const geo = new THREE.LatheGeometry(profile.map(([radius,depth])=>new THREE.Vector2(radius,depth)),100);
    const obj=mesh(parent,geo,material); obj.rotation.x=Math.PI/2; return obj;
  }
  function roundedPanel(parent,w,h,depth,r,m,x,y,z) {
    const s=new THREE.Shape(), l=-w/2, b=-h/2;
    s.moveTo(l+r,b);s.lineTo(-l-r,b);s.quadraticCurveTo(-l,b,-l,b+r);
    s.lineTo(-l,-b-r);s.quadraticCurveTo(-l,-b,-l-r,-b);
    s.lineTo(l+r,-b);s.quadraticCurveTo(l,-b,l,-b-r);
    s.lineTo(l,b+r);s.quadraticCurveTo(l,b,l+r,b);
    const geometry = new THREE.ExtrudeGeometry(s,{depth,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:3,curveSegments:7});
    return mesh(parent,geometry,m,x,y,z);
  }
  function tubing(points,radius,material) {
    const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)),false,'centripetal');
    return mesh(bench,new THREE.TubeGeometry(curve,58,radius,16,false),material);
  }
  function unionX(x,y,z,large) {
    const ferrule=barrel(bench,large*.90,large,.065,steel,x+.035,y,z);
    ferrule.rotation.z=Math.PI/2;
    const nut=barrel(bench,large,large,.095,polished,x+.098,y,z,6);
    nut.rotation.z=Math.PI/2;
    const neck=barrel(bench,large*.66,large*.78,.06,steel,x+.172,y,z);
    neck.rotation.z=Math.PI/2;
  }

  // Rigid pressure line enters the fixed block underneath the gauge. The
  // weight is taken by the bolted support, not by the capillary tubing.
  const gx=1.15, gz=-.53;
  box(bench,.63,.07,.52,dark,gx,-1.545,gz);
  box(bench,.25,.80,.24,steel,gx,-1.12,gz);
  for (const x of [-.23,.23]) barrel(bench,.046,.046,.03,polished,gx+x,-1.498,gz,6);
  roundedPanel(bench,.39,.27,.255,.025,dark,gx,-.64,gz-.15);
  barrel(bench,.095,.095,.095,steel,gx,-.453,gz,6);
  barrel(bench,.105,.105,.11,polished,gx,-.351,gz,6);
  barrel(bench,.082,.082,.131,steel,gx,-.242,gz);
  unionX(.04,-1.43,.17,.070);
  tubing([[.16,-1.43,.17],[.36,-1.43,.17],[.495,-1.426,.14],[.573,-1.38,.06],
    [.60,-1.24,-.055],[.60,-.86,gz],[.635,-.698,gz],[.71,-.646,gz],[1.0,-.646,gz]],.024,polished);
  unionX(.805,-.646,gz,.066);

  const gauge=group(bench,gx,.502,gz);
  gauge.scale.setScalar(1.13);
  gauge.name='Absolute pressure gauge'; gauge.rotation.y=.19;
  // Folded steel cup, rolled bezel, rubber glass seat, separate domed crystal.
  spun(gauge,[[.001,-.156],[.48,-.156],[.543,-.149],[.571,-.123],[.58,-.085],
    [.58,.018],[.568,.059],[.54,.066],[.001,.065]],steel);
  spun(gauge,[[.55,.04],[.578,.047],[.593,.062],[.594,.096],[.581,.119],[.559,.125],
    [.538,.112],[.528,.093],[.527,.07]],polished);
  spun(gauge,[[.512,.065],[.528,.07],[.538,.081],[.536,.095],[.517,.093]],rubber);
  const scale = canvasFace(THREE,768,768,printScale);
  mesh(gauge,new THREE.CircleGeometry(.525,100),scale,0,0,.071);
  const hand=group(gauge,0,0,.077);
  hand.name='Absolute pressure pointer';
  const needle=new THREE.Shape();
  needle.moveTo(-.027,-.098);needle.quadraticCurveTo(0,-.127,.027,-.098);
  needle.lineTo(.024,-.048);needle.lineTo(.018,.075);needle.lineTo(.004,.445);
  needle.lineTo(-.004,.445);needle.lineTo(-.020,.074);needle.closePath();
  mesh(hand,new THREE.ExtrudeGeometry(needle,{depth:.002,bevelEnabled:true,bevelSize:.0018,bevelThickness:.0015,bevelSegments:2}),
    new THREE.MeshStandardMaterial({color:0x8f2116,roughness:.49,metalness:.08}));
  const hub=barrel(gauge,.036,.045,.019,polished,0,0,.085); hub.rotation.x=Math.PI/2;
  const stud=barrel(gauge,.023,.025,.018,dark,0,0,.095); stud.rotation.x=Math.PI/2;
  const crystal = new THREE.MeshPhysicalMaterial({color:0xf0f8fa,transparent:true,opacity:.034,roughness:.13,
    depthWrite:false,metalness:.12,clearcoat:1,clearcoatRoughness:.09,side:THREE.DoubleSide});
  crystal.forceSinglePass=true;
  spun(gauge,[[.001,.123],[.22,.122],[.39,.117],[.51,.102],[.529,.094]],crystal);

  // The temperature controller is a closed benchtop enclosure with an inlet
  // and a return at its rear. Keep all flexible lines behind the sample.
  const unit=group(bench,1.24,-1.161,.235);
  roundedPanel(unit,1.20,.606,.72,.056,ivory,0,0,-.50);
  const mask=roundedPanel(unit,1.14,.548,.025,.037,paint,0,0,.227);
  const edge=roundedPanel(unit,.742,.372,.022,.026,dark,-.144,0,.257);
  const display=canvasFace(THREE,384,188,ctx=>paintTemperature(ctx,16.85));
  mesh(unit,new THREE.PlaneGeometry(.694,.327),display,-.144,0,edge.position.z+.036);
  for (const x of [-.46,.46]) for (const z of [-.371,.126]) {
    barrel(unit,.085,.077,.103,rubber,x,-.367,z);
  }
  // Recessed fasteners, ventilation louvres, and a fluted set-point knob.
  for (const x of [-.526,.526]) for (const y of [-.224,.224]) {
    const screw=barrel(unit,.019,.019,.008,steel,x,y,mask.position.z+.044,24);
    screw.rotation.x=Math.PI/2;
    const slot=box(unit,.022,.004,.003,dark,x,y,mask.position.z+.049);
    slot.rotation.z=.38;
  }
  for (let i=0;i<8;i++) box(unit,.008,.026,.155,dark,.613,.13-i*.038,-.31);
  const knob=group(unit,.408,-.034,.283);
  spun(knob,[[.064,-.016],[.086,-.003],[.091,.026],[.086,.068],[.070,.076]],dark);
  for(let i=0;i<16;i++) {
    const a=i*Math.PI/8;
    const rib=box(knob,.009,.015,.041,rubber,.087*Math.cos(a),.087*Math.sin(a),.045);
    rib.rotation.z=a;
  }
  mesh(knob,new THREE.CircleGeometry(.071,40),steel,0,0,.076);
  const index=box(knob,.009,.033,.002,dark,-.022,.042,.079); index.rotation.z=.48;
  const lampMaterial=new THREE.MeshStandardMaterial({color:0xa5bd8e,emissive:0x23491a,roughness:.35});
  const lamp=barrel(unit,.012,.012,.008,lampMaterial,.406,.142,.277,16); lamp.rotation.x=Math.PI/2;

  const hose=new THREE.MeshPhysicalMaterial({color:0x57746f,roughness:.36,metalness:0,clearcoat:.52,clearcoatRoughness:.28});
  for (const [y,coords] of [
    [-1.17,[[.19,-1.17,-.20],[.375,-1.175,-.22],[.51,-1.23,-.33],[.63,-1.30,-.54],
      [.83,-1.35,-.67],[1.08,-1.32,-.65],[1.13,-1.245,-.52],[1.13,-1.245,-.35]]],
    [1.78,[[.19,1.78,-.20],[.32,1.78,-.22],[.43,1.68,-.33],[.49,1.36,-.56],
      [.48,.63,-.67],[.51,-.29,-.71],[.63,-.92,-.74],[.95,-1.29,-.75],
      [1.36,-1.30,-.71],[1.51,-1.20,-.56],[1.51,-1.125,-.49],[1.51,-1.125,-.35]]],
  ]) {
    unionX(.04,y,-.20,.064);
    tubing(coords,.047,hose);
    const [xEnd,yEnd]=coords.at(-1);
    const nipple=barrel(bench,.067,.065,.13,brass,xEnd,yEnd,-.322,6); nipple.rotation.x=Math.PI/2;
    const band=barrel(bench,.052,.052,.035,steel,xEnd,yEnd,-.389); band.rotation.x=Math.PI/2;
  }
  let lastTemperature = null, lastPaint = -Infinity;
  return { unit, knob, update(pressure, celsius, immediate) {
    // A 270° dial with its zero mark at the lower left.
    knob.rotation.z = 1.5 * Math.PI * (0.5 - (celsius - 5) / 45) - 0.48;
    hand.rotation.z=dialSweep*(.5 - THREE.MathUtils.clamp(pressure/maxPressure,0,1));
    const reading=celsius.toFixed(2);
    const now=performance.now();
    if(reading!==lastTemperature && (immediate || now-lastPaint>=80)) {
      paintTemperature(display.map.image.getContext('2d'),celsius);
      display.map.needsUpdate=true;
      lastTemperature=reading;lastPaint=now;
    }
  }};
}
