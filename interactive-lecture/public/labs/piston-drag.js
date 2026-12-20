// Intersect a plane containing the guide rail through the exact point grabbed.
// This keeps the handle under the pointer at different zooms and camera angles.
export function railDrag({ THREE, canvas, camera, axis, origin, event }) {
  const ray = new THREE.Raycaster(), pointer = new THREE.Vector2(), point = new THREE.Vector3();
  const normal = camera.getWorldDirection(new THREE.Vector3()).projectOnPlane(axis);
  const plane = new THREE.Plane().setFromNormalAndCoplanarPoint(normal.normalize(), origin);
  function read(e) {
    const bounds = canvas.getBoundingClientRect();
    pointer.set(2 * (e.clientX - bounds.left) / bounds.width - 1, 1 - 2 * (e.clientY - bounds.top) / bounds.height);
    ray.setFromCamera(pointer, camera);
    if (Math.abs(ray.ray.direction.dot(normal)) < 0.12 || !ray.ray.intersectPlane(plane, point)) return null;
    return point.dot(axis);
  }
  const initial = read(event);
  return ({ event, delta }) => {
    const position = read(event);
    // The projection collapses for a view directly along the rail.
    return initial === null || position === null ? delta / 140 : position - initial;
  };
}

export function connectPistonDrag({ THREE, piston, camera, canvas, instrument, getVolume, min, max, step, move, release, hold, value }) {
  const rise = (piston.volumeToY(max) - piston.volumeToY(min)) / (max - min);
  const axis = new THREE.Vector3(0, 1, 0);
  const anchor = () => piston.piston.localToWorld(new THREE.Vector3(0, 0.09, 0));
  instrument({
    name: '活塞', hint: '向下压缩，向上膨胀', object: piston.piston,
    axis: axis.toArray(), anchor, enabled: () => Number.isFinite(getVolume()), value,
    onStart({ event, hit }) {
      hold?.();
      const displacement = railDrag({ THREE, canvas, camera, axis, origin: hit?.point ?? anchor(), event });
      return { volume: getVolume(), displacement };
    },
    onDrag(action) {
      const { volume, displacement } = action.start;
      const bounded = THREE.MathUtils.clamp(volume + displacement(action) / rise, min, max);
      move(Number((Math.round(bounded / step) * step).toFixed(8)));
    },
    onEnd: release,
  });
}
