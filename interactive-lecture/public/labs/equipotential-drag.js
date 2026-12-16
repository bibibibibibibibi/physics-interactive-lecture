const sectionAxes = { xz: 1, xy: 2, yz: 0 };

export function connectEquipotentialDrag({
  THREE, canvas, camera, controls, probe, chargeGroups, getValues, applyValues, probePoint,
}) {
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const screen = new THREE.Vector3();
  const world = new THREE.Vector3();
  const initialCursor = canvas.style.cursor;
  let drag = null;

  function rayAt(event, rect) {
    pointer.set(
      2 * (event.clientX - rect.left) / rect.width - 1,
      1 - 2 * (event.clientY - rect.top) / rect.height,
    );
    camera.updateWorldMatrix(true, false);
    raycaster.setFromCamera(pointer, camera);
    return raycaster.ray;
  }

  function toPixels(point, rect) {
    screen.copy(point).project(camera);
    return new THREE.Vector2(screen.x * rect.width / 2, -screen.y * rect.height / 2);
  }

  function pick(event, rect) {
    rayAt(event, rect);
    const candidates = (getValues().charges === 'single' ? [probe] : [probe, ...chargeGroups])
      .filter(group => group.visible);
    const owners = new Map();
    for (const group of candidates) {
      group.updateWorldMatrix(true, true);
      group.traverseVisible(object => owners.set(object, group));
    }
    const intersection = raycaster.intersectObjects(candidates, true).find(hit => owners.has(hit.object));
    if (intersection) return owners.get(intersection.object);

    // The physical probe and charge markers are intentionally small. A nearby touch
    // still selects the visible marker when a fingertip covers its outline.
    if (event.pointerType !== 'touch') return null;
    const relativeX = event.clientX - rect.left - rect.width / 2;
    const relativeY = event.clientY - rect.top - rect.height / 2;
    let nearest = 16;
    let target = null;
    for (const candidate of candidates) {
      candidate.getWorldPosition(world);
      const pixel = toPixels(world, rect);
      const distance = Math.hypot(pixel.x - relativeX, pixel.y - relativeY);
      if (screen.z >= -1 && screen.z <= 1 && distance < nearest) {
        target = candidate;
        nearest = distance;
      }
    }
    return target;
  }

  function projectedAxis(origin, axis, rect) {
    const step = 0.25;
    const ahead = origin.clone().setComponent(axis, origin.getComponent(axis) + step);
    const behind = origin.clone().setComponent(axis, origin.getComponent(axis) - step);
    return toPixels(ahead, rect).sub(toPixels(behind, rect)).multiplyScalar(1 / (2 * step));
  }

  function probeProjector(origin, fixedAxis, startRay, rect) {
    const plane = new THREE.Plane().setFromNormalAndCoplanarPoint(
      new THREE.Vector3().setComponent(fixedAxis, 1), origin,
    );
    const start = Math.abs(startRay.direction.getComponent(fixedAxis)) >= 0.18
      ? startRay.intersectPlane(plane, new THREE.Vector3()) : null;
    const offset = start ? origin.clone().sub(start) : null;

    const [axis1, axis2] = [0, 1, 2].filter(axis => axis !== fixedAxis);
    const u = projectedAxis(origin, axis1, rect);
    const v = projectedAxis(origin, axis2, rect);
    const strength = Math.max(u.lengthSq(), v.lengthSq(), 1);
    const a = u.lengthSq() + strength * 0.035;
    const b = u.dot(v);
    const c = v.lengthSq() + strength * 0.035;
    const determinant = a * c - b * b;
    const result = new THREE.Vector3();
    return (ray, delta) => {
      if (offset && Math.abs(ray.direction.getComponent(fixedAxis)) >= 0.12 && ray.intersectPlane(plane, result)) {
        return result.add(offset);
      }
      // A nearly edge-on plane is ill-conditioned for ray intersection. Recover
      // the visible motion in that plane via a damped local screen projection.
      const du = u.dot(delta);
      const dv = v.dot(delta);
      return result.copy(origin)
        .setComponent(axis1, origin.getComponent(axis1) + (c * du - b * dv) / determinant)
        .setComponent(axis2, origin.getComponent(axis2) + (a * dv - b * du) / determinant);
    };
  }

  function chargeProjector(origin, startRay, rect) {
    const relative = new THREE.Vector3();
    function alongAxis(ray) {
      const direction = ray.direction.x;
      const denominator = 1 - direction ** 2;
      if (denominator < 0.12) return null;
      relative.copy(ray.origin).sub(origin);
      return origin.x + (relative.x - direction * relative.dot(ray.direction)) / denominator;
    }
    const start = alongAxis(startRay);
    const projected = projectedAxis(origin, 0, rect);
    const size = projected.lengthSq();
    const pixelsPerMetre = Math.max(32, rect.width * 0.19);
    const side = Math.sign(origin.x) || 1;
    return (ray, delta) => {
      const next = alongAxis(ray);
      if (start !== null && next !== null) return origin.x + next - start;
      if (size > 16 ** 2) return origin.x + projected.dot(delta) / size;
      return origin.x + side * delta.x / pixelsPerMetre;
    };
  }

  function consume(event) {
    if (event.cancelable) event.preventDefault();
    event.stopImmediatePropagation();
  }

  function start(event) {
    if (drag) { consume(event); return; }
    if (!event.isPrimary || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const target = pick(event, rect);
    if (!target) return;

    const origin = target.getWorldPosition(new THREE.Vector3());
    const ray = rayAt(event, rect);
    const isProbe = target === probe;
    const projector = isProbe
      ? probeProjector(origin, sectionAxes[getValues().section] ?? 1, ray, rect)
      : chargeProjector(origin, ray, rect);
    drag = { pointerId: event.pointerId, x: event.clientX, y: event.clientY, isProbe, projector,
      controlsWereEnabled: controls.enabled };
    controls.enabled = false;
    canvas.style.cursor = 'grabbing';
    try { canvas.setPointerCapture(event.pointerId); } catch { /* Window cleanup also handles synthetic pointers. */ }
    consume(event);
  }

  function move(event) {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    if (!drag) {
      if (event.pointerType === 'mouse' && !event.buttons) {
        const target = pick(event, rect);
        canvas.style.cursor = target === probe ? 'move' : target ? 'ew-resize' : initialCursor;
      }
      return;
    }
    if (event.pointerId !== drag.pointerId) return;
    consume(event);
    const delta = new THREE.Vector2(event.clientX - drag.x, event.clientY - drag.y);
    const position = drag.projector(rayAt(event, rect), delta);
    if (drag.isProbe) applyValues(probePoint(position));
    else applyValues({ separation: 2 * Math.abs(position) });
  }

  function release(event) {
    if (!drag || (event && event.pointerId !== undefined && event.pointerId !== drag.pointerId)) return;
    const { pointerId, controlsWereEnabled } = drag;
    drag = null;
    controls.enabled = controlsWereEnabled;
    canvas.style.cursor = initialCursor;
    if (canvas.hasPointerCapture(pointerId)) canvas.releasePointerCapture(pointerId);
  }

  // OrbitControls also listens on the canvas. Capture first so a direct hit
  // does not start an orbit or a touch gesture.
  canvas.addEventListener('pointerdown', start, { capture: true });
  canvas.addEventListener('pointermove', move, { capture: true });
  canvas.addEventListener('pointerleave', () => { if (!drag) canvas.style.cursor = initialCursor; });
  canvas.addEventListener('lostpointercapture', release);
  window.addEventListener('pointerup', release);
  window.addEventListener('pointercancel', release);
  window.addEventListener('blur', release);
}
