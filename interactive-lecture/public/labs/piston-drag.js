export function connectPistonDrag({ THREE, piston, camera, canvas, controls, getVolume, min, max, step, activeClass, move, release }) {
  const caster = new THREE.Raycaster();
  const plane = new THREE.Plane();
  const hit = new THREE.Vector3();
  const normal = new THREE.Vector3();
  const pointer = new THREE.Vector2();
  const rise = (piston.volumeToY(max) - piston.volumeToY(min)) / (max - min);
  let grip;
  function aim(event) {
    const bounds = canvas.getBoundingClientRect();
    pointer.set(2 * (event.clientX - bounds.left) / bounds.width - 1, 1 - 2 * (event.clientY - bounds.top) / bounds.height);
    caster.setFromCamera(pointer, camera);
  }
  canvas.addEventListener('pointerdown', event => {
    const volume = getVolume();
    if (!Number.isFinite(volume) || grip || event.button !== 0 || !event.isPrimary) return;
    aim(event);
    const surface = caster.intersectObject(piston.piston, true)[0];
    if (!surface) return;
    camera.getWorldDirection(normal);
    normal.y = 0;
    if (normal.lengthSq() < 0.04) return;
    plane.setFromNormalAndCoplanarPoint(normal.normalize(), surface.point);
    grip = { id: event.pointerId, volume, y: surface.point.y, startY: event.clientY };
    canvas.setPointerCapture(event.pointerId);
    controls.enabled = false;
    canvas.classList.add(activeClass);
    event.stopImmediatePropagation();
  }, true);
  canvas.addEventListener('pointermove', event => {
    if (grip?.id !== event.pointerId) return;
    aim(event);
    if (Math.abs(event.clientY - grip.startY) < 2 && !grip.moved) return;
    if (!caster.ray.intersectPlane(plane, hit)) return;
    grip.moved = true;
    const value = Math.min(max, Math.max(min, grip.volume + (hit.y - grip.y) / rise));
    move(Number((Math.round(value / step) * step).toFixed(8)));
  });
  function end(event) {
    if (grip?.id !== event.pointerId) return;
    const moved = grip.moved;
    grip = null;
    controls.enabled = true;
    canvas.classList.remove(activeClass);
    if (moved) release?.();
  }
  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) canvas.addEventListener(event, end);
}
