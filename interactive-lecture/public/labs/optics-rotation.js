// Angles on each mount are measured in the transverse plane, from +y toward +z.
const DEG = Math.PI / 180;

function scaleFace(THREE, sign, inner, outer) {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const c = canvas.getContext('2d');
  const half = size / 2;
  const hole = inner / outer * half;
  const outerMark = half - 6;
  c.fillStyle = '#33424a';
  c.fillRect(0, 0, size, size);
  c.translate(half, half);
  c.fillStyle = '#dce9e8';
  c.font = 'bold 16px system-ui, sans-serif';
  c.textAlign = 'center'; c.textBaseline = 'middle';
  for (let degrees = 0; degrees < 360; degrees += 5) {
    const a = degrees * DEG, major = degrees % 30 === 0;
    const x = -sign * Math.sin(a), y = -Math.cos(a);
    const depth = major ? 13 : degrees % 10 === 0 ? 8 : 5;
    c.beginPath(); c.moveTo(outerMark*x, outerMark*y); c.lineTo((outerMark-depth)*x,(outerMark-depth)*y);
    c.strokeStyle = major ? '#f6f6ec' : '#a9bbc0'; c.lineWidth = major ? 2 : 1; c.stroke();
    if (major) c.fillText(String(degrees), (hole+12)*x, (hole+12)*y);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

export function makeRotationMount(THREE, parent, { x, y, radius, accent, directed = false }) {
  const group = new THREE.Group();
  group.position.set(x, y, 0);
  parent.add(group);
  const inner = radius * 0.84;
  const width = radius * 0.16;
  const rim = new THREE.MeshStandardMaterial({ color: 0x52636d, roughness: 0.32, metalness: 0.77 });
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, width, 96, 1, true), rim);
  barrel.rotation.z = Math.PI / 2;
  group.add(barrel);
  const ridges = new THREE.InstancedMesh(new THREE.BoxGeometry(width*.88, radius*.021, radius*.022), rim, 108);
  const stamp = new THREE.Object3D();
  for (let i = 0; i < ridges.count; i++) {
    const a = 2*Math.PI*i/ridges.count;
    stamp.position.set(0, radius*Math.cos(a), radius*Math.sin(a));
    stamp.rotation.x = a; stamp.updateMatrix();
    ridges.setMatrixAt(i, stamp.matrix);
  }
  group.add(ridges);
  const annulus = new THREE.RingGeometry(inner, radius, 128);
  for (const side of [-1,1]) {
    const face = new THREE.Mesh(annulus, new THREE.MeshStandardMaterial({
      map: scaleFace(THREE, side, inner, radius), roughness: 0.5, metalness: 0.2,
    }));
    face.rotation.y = side * Math.PI / 2; face.position.x = side * width / 2;
    group.add(face);
  }
  const edge = new THREE.Mesh(new THREE.TorusGeometry(inner, radius*.014, 8, 96), rim);
  edge.rotation.y = Math.PI / 2;
  group.add(edge);
  const rotor = new THREE.Group();
  const needleMat = new THREE.MeshBasicMaterial({ color: accent, toneMapped: false });
  const needleGeo = new THREE.BoxGeometry(width+0.015, radius*.15, radius*.025);
  for (const side of directed ? [1] : [-1, 1]) {
    const needle = new THREE.Mesh(needleGeo, needleMat);
    needle.position.y = side * radius*.925;
    rotor.add(needle);
  }
  group.add(rotor);
  return { group, rotor, ridges, radius, grip: [barrel, edge, ...group.children.filter(o=>o.geometry===annulus)] };
}

// A direction index and an engraved input collar on the laser barrel. Its scale
// is calibrated to the incident polarisation after the source, before the sample.
export function sourceCollar(THREE, parent, x, y) {
  const dial = makeRotationMount(THREE, parent, { x, y, radius: 0.285, accent: '#78ebd1' });
  const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(.246, .246, .128, 64, 1, true),
    new THREE.MeshStandardMaterial({color:0x426775, metalness:.67, roughness:.32, side:THREE.DoubleSide}));
  sleeve.rotation.z = Math.PI/2;
  const index = new THREE.Mesh(new THREE.BoxGeometry(.142,.014,.038),
    new THREE.MeshBasicMaterial({ color:0x78ebd1, toneMapped:false }));
  index.position.y=.248;
  dial.rotor.add(index);
  dial.group.add(sleeve);
  dial.grip.push(sleeve);
  return dial;
}

export function addRailScale(THREE, scene, start, end, y, z) {
  const vertices = [];
  const divisions = Math.round((end-start)/0.07);
  for (let i=0; i<=divisions; i++) {
    const x = start + (end-start)*i/divisions;
    vertices.push(x,y,z, x,y,z+(i%5 === 0 ? .085 : .042));
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  scene.add(new THREE.LineSegments(geometry, new THREE.LineBasicMaterial({color: 0xb4c7c9})));
}

export function connectRotationMounts(THREE, { canvas, camera, controls, viewport, getValues, applyValues, instrument }, stations) {
  const layer = document.createElement('div');
  layer.className = 'optical-dials';
  viewport.append(layer);
  const ray = new THREE.Raycaster(), pointer = new THREE.Vector2(), point = new THREE.Vector3();
  const axis = new THREE.Vector3(1, 0, 0), plane = new THREE.Plane();
  const active = station => station.available?.(getValues()) ?? true;
  const wrap = (n, range) => ((Math.round(n) % range) + range) % range;
  function mapPointer(event) {
    const bounds = canvas.getBoundingClientRect();
    pointer.set(2*(event.clientX-bounds.left)/bounds.width-1, 1-2*(event.clientY-bounds.top)/bounds.height);
    ray.setFromCamera(pointer, camera);
  }
  function ringAngle(station) {
    const centre = station.mount.group.getWorldPosition(new THREE.Vector3());
    plane.setFromNormalAndCoplanarPoint(axis, centre);
    if (Math.abs(ray.ray.direction.x) < .15 || !ray.ray.intersectPlane(plane,point)) return null;
    if (point.distanceTo(centre) < station.mount.radius * .48) return null;
    return Math.atan2(point.z-centre.z,point.y-centre.y)/DEG;
  }
  function bind(surface, station) {
    const { key, mount } = station;
    instrument({
      name: station.name, key, object: [...mount.grip, ...(station.extra ?? [])],
      enabled: () => active(station) && !viewport.classList.contains('optical-section-view'),
      hint: '沿刻度环旋转，也可左右拖动标签',
      anchor: () => mount.group.localToWorld(new THREE.Vector3(0, mount.radius * .7, mount.radius * .59)),
      onStart({event, hit}) {
        mapPointer(event);
        return { initial: getValues()[key], angle: hit ? ringAngle(station) : null };
      },
      onDrag({ event, start, delta }) {
        mapPointer(event);
        const next = start.angle === null ? null : ringAngle(station);
        const change = next === null ? delta * .8 : next - start.angle;
        applyValues({ [key]: wrap(start.initial + change, station.period) });
      },
    });
    let drag;
    surface.addEventListener('pointerdown', e => {
      if (!e.isPrimary || e.button !== 0 || !active(station)) return;
      surface.setPointerCapture(e.pointerId);
      drag = { id: e.pointerId, x: e.clientX, initial: getValues()[key] };
    });
    surface.addEventListener('pointermove', e => {
      if (drag?.id === e.pointerId) applyValues({ [key]:wrap(drag.initial + (e.clientX - drag.x) * .8, station.period) });
    });
    surface.addEventListener('lostpointercapture', () => { drag = null; });
  }
  for (const station of stations) {
    const label = document.createElement('span');
    label.className = 'optical-dial-handle';
    label.tabIndex = 0;
    label.setAttribute('role','slider'); label.setAttribute('aria-label', station.name + '刻度环');
    label.title = '左右拖动，或用方向键微调';
    label.setAttribute('aria-valuemin','0'); label.setAttribute('aria-valuemax',String(station.max));
    label.style.setProperty('--optical-dial-accent',station.accent);
    station.label = label;
    layer.append(label);
    label.addEventListener('keydown',event=>{
      const current=getValues()[station.key], step = event.shiftKey ? 10 : 1;
      const next={ ArrowRight:Math.min(station.max,current+step), ArrowLeft:Math.max(0,current-step), Home:0, End:station.max }[event.key];
      if(next===undefined || event.ctrlKey || event.metaKey || event.altKey)return;
      event.preventDefault(); event.stopPropagation(); applyValues({[station.key]:next});
    });
    bind(label,station);
  }

  function positionLabels() {
    const w=viewport.clientWidth, h=viewport.clientHeight;
    if (!w || !h) return;
    camera.updateMatrixWorld();
    const occupied = [];
    for (const station of stations) {
      const { label, mount } = station;
      if (label.hidden) continue;
      mount.group.getWorldPosition(point);
      point.y += mount.radius+.14;
      point.project(camera);
      if (Math.abs(point.x) > 1.12 || Math.abs(point.y) > 1.12 || point.z>1) { label.style.visibility='hidden';continue; }
      label.style.visibility='visible';
      const left=Math.max(4,Math.min(w-label.offsetWidth-4,(point.x+1)*w/2-label.offsetWidth/2));
      let top=Math.max(5,Math.min(h-label.offsetHeight-5,(1-point.y)*h/2-label.offsetHeight));
      for(const box of occupied) if(left<box.right+3 && left+label.offsetWidth>box.left-3 && top<box.bottom+3 && top+label.offsetHeight>box.top-3)
        top=top>label.offsetHeight+8 ? top-label.offsetHeight-6 : top+label.offsetHeight+6;
      label.style.transform='translate('+Math.round(left)+'px,'+Math.round(top)+'px)';
      occupied.push({left, right:left+label.offsetWidth, top,bottom:top+label.offsetHeight});
    }
  }
  controls.addEventListener('change',positionLabels);
  new ResizeObserver(positionLabels).observe(viewport);
  return function update(values) {
    for (const station of stations) {
      const value=values[station.key], {mount,label}=station;
      mount.rotor.rotation.x=mount.ridges.rotation.x=value*DEG;
      label.hidden=!active(station);
      label.textContent = station.name+' '+value+'° ↔';
      label.setAttribute('aria-valuenow',String(value));
      label.setAttribute('aria-valuetext',value+' 度');
    }
    positionLabels();
  };
}
