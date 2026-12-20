// Scene-side controls keep the measurement usable with either side panel collapsed.
export function fieldInstrument(viewport, label, actions) {
  if (!document.querySelector('link[data-field-instrument]')) {
    const sheet = document.createElement('link');
    sheet.rel = 'stylesheet';
    sheet.dataset.fieldInstrument = '';
    sheet.href = new URL('./field-instrument.css', import.meta.url).href;
    document.head.append(sheet);
  }
  const strip = document.createElement('div');
  strip.className = 'field-instrument';
  strip.setAttribute('role', 'group');
  strip.setAttribute('aria-label', label);
  const buttons = actions.map(([caption, handler]) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = caption;
    button.addEventListener('click', handler);
    strip.append(button);
    return button;
  });
  const reading = document.createElement('span');
  reading.className = 'field-instrument-reading';
  strip.append(reading);
  viewport.after(strip);
  return { buttons, reading };
}

export function pickSurface(THREE, { canvas, camera }, mesh, onPick) {
  const ray = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let press;
  canvas.addEventListener('pointerdown', event => {
    press = event.isPrimary && event.button === 0 ? { id: event.pointerId, x: event.clientX, y: event.clientY } : null;
  }, true);
  canvas.addEventListener('pointermove', event => {
    if (press && Math.hypot(event.clientX - press.x, event.clientY - press.y) > 6) press = null;
  }, true);
  canvas.addEventListener('pointercancel', () => { press = null; }, true);
  canvas.addEventListener('pointerup', event => {
    if (!press || press.id !== event.pointerId || !mesh.visible) return;
    press = null;
    const rect = canvas.getBoundingClientRect();
    pointer.set(2 * (event.clientX - rect.left) / rect.width - 1, 1 - 2 * (event.clientY - rect.top) / rect.height);
    ray.setFromCamera(pointer, camera);
    const hit = ray.intersectObject(mesh, false)[0];
    if (hit) onPick(hit);
  }, true);
}

// Working in world coordinates keeps the grabbed part under the pointer even
// after orbiting or zooming. Preserve the initial offset from the part's axis.
export function slideOnX(THREE, { camera, canvas }, origin, event) {
  const bounds = canvas.getBoundingClientRect();
  const caster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const normal = camera.position.clone().sub(origin);
  normal.x = 0;
  const plane = new THREE.Plane().setFromNormalAndCoplanarPoint(normal.normalize(), origin);
  const hit = new THREE.Vector3();
  function xAt(e) {
    pointer.set((e.clientX - bounds.left) * 2 / bounds.width - 1, 1 - (e.clientY - bounds.top) * 2 / bounds.height);
    caster.setFromCamera(pointer, camera);
    if (Math.abs(normal.dot(caster.ray.direction)) < 0.20) return null;
    return caster.ray.intersectPlane(plane, hit)?.x ?? null;
  }
  const start = xAt(event);
  // End-on the axis has no stable projection; keep the rail usable horizontally.
  const sign = camera.position.z < origin.z ? -1 : 1;
  return ({ event: current, dx }) => {
    const currentX = xAt(current);
    return start === null || currentX === null ? sign * dx / Math.max(50, bounds.width * .18) : currentX - start;
  };
}
