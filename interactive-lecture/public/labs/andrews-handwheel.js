// Measure rotation in the wheel's own plane, including when the camera is oblique.
// Return incremental angles so crossing ±π and reversing at an end stop are continuous.
export function wheelDrag({ THREE, camera, canvas, wheel, event, radius }) {
  const ray = new THREE.Raycaster(), pointer = new THREE.Vector2(), hit = new THREE.Vector3();
  const center = wheel.getWorldPosition(new THREE.Vector3());
  const normal = new THREE.Vector3(0, 0, 1).transformDirection(wheel.parent.matrixWorld);
  const plane = new THREE.Plane().setFromNormalAndCoplanarPoint(normal, center);
  function angle(e) {
    const rect = canvas.getBoundingClientRect();
    pointer.set(2 * (e.clientX - rect.left) / rect.width - 1, 1 - 2 * (e.clientY - rect.top) / rect.height);
    ray.setFromCamera(pointer, camera);
    if (Math.abs(ray.ray.direction.dot(normal)) < 0.12 || !ray.ray.intersectPlane(plane, hit)) return null;
    wheel.parent.worldToLocal(hit).sub(wheel.position);
    if (Math.hypot(hit.x, hit.y) < 0.18 * radius) return null;
    return Math.atan2(hit.y, hit.x);
  }
  let previous = angle(event);
  // Across the hub or edge-on, allow a straight pull to drive the crank.
  if (previous === null) {
    let lastX = event.clientX;
    return e => {
      const turn = (lastX - e.clientX) * Math.PI / 150;
      lastX = e.clientX;
      return turn;
    };
  }
  return e => {
    const next = angle(e);
    const diff = next === null || previous === null ? 0 : next - previous;
    previous = next;
    return Math.atan2(Math.sin(diff), Math.cos(diff));
  };
}

export function connectHandwheel({ THREE, wheel, radiansPerVolume, camera, canvas, instrument, getVolume, moveVolume, minV, maxV, value }) {
  instrument({
    name: '加压手轮', hint: '沿轮缘顺时针压缩，反转膨胀', object: wheel, value,
    anchor: () => wheel.localToWorld(new THREE.Vector3(0, 0.318, 0.15)),
    enabled: () => Number.isFinite(getVolume()),
    onStart({ event }) {
      moveVolume(getVolume());
      return wheelDrag({ THREE, camera, canvas, wheel, event, radius: 0.324 });
    },
    onDrag({ event, start }) {
      moveVolume(THREE.MathUtils.clamp(getVolume() + start(event) / radiansPerVolume, minV, maxV));
    },
  });
}
