// Measure rotation in the wheel's own plane, including when the camera is oblique.
export function connectHandwheel({ THREE, wheel, radiansPerVolume, camera, controls, canvas, getVolume, moveVolume, minV, maxV }) {
  const ray = new THREE.Raycaster(), pointer = new THREE.Vector2();
  const plane = new THREE.Plane(), hit = new THREE.Vector3();
  const normal = new THREE.Vector3(), center = new THREE.Vector3();
  let grip = null;
  function aim(event) {
    const rect = canvas.getBoundingClientRect();
    pointer.set(2*(event.clientX-rect.left)/rect.width-1, 1-2*(event.clientY-rect.top)/rect.height);
    ray.setFromCamera(pointer, camera);
  }
  function angle() {
    if (!ray.ray.intersectPlane(plane,hit)) return null;
    wheel.parent.worldToLocal(hit).sub(wheel.position);
    if (Math.hypot(hit.x,hit.y)<.075) return null;
    return Math.atan2(hit.y,hit.x);
  }
  canvas.addEventListener('pointerdown', e => {
    const volume = getVolume();
    if (grip || !e.isPrimary || e.button !== 0 || volume == null) return;
    aim(e);
    wheel.getWorldPosition(center);
    normal.set(0,0,1).transformDirection(wheel.parent.matrixWorld);
    if (ray.ray.direction.dot(normal)>-.18) return;
    plane.setFromNormalAndCoplanarPoint(normal,center);
    const start = angle();
    if (start === null || Math.hypot(hit.x,hit.y)>.38) return;
    grip={id:e.pointerId, angle:start, volume};
    canvas.setPointerCapture(e.pointerId);
    controls.enabled=false;
    canvas.classList.add('andrews-wheel-dragging');
    e.stopImmediatePropagation();
    moveVolume(volume);
  },true);
  canvas.addEventListener('pointermove', e => {
    if (grip?.id !== e.pointerId) return;
    aim(e);
    const next=angle();
    if (next === null) { grip.angle=null; return; }
    if (grip.angle !== null) {
      const delta=next-grip.angle;
      const turn=Math.atan2(Math.sin(delta),Math.cos(delta));
      grip.volume=THREE.MathUtils.clamp(grip.volume+turn/radiansPerVolume,minV,maxV);
      moveVolume(grip.volume);
    }
    grip.angle=next;
  });
  function release(e) {
    if (grip?.id !== e.pointerId) return;
    grip=null;
    controls.enabled=true;
    canvas.classList.remove('andrews-wheel-dragging');
  }
  for (const event of ['pointerup','pointercancel','lostpointercapture']) canvas.addEventListener(event,release);
}
