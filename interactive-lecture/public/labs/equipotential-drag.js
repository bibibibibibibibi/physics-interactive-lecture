import { slideOnX } from './field-instrument.js';
const sectionAxes = { xz: 1, xy: 2, yz: 0 };

export function connectEquipotentialDrag({
  THREE, canvas, camera, instrument, probe, chargeGroups, getValues, applyValues, probePoint,
}) {
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const screen = new THREE.Vector3();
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

  instrument({
    name: '电势探针', hint: '在当前截面拖动测量，开启沿线定点可贴合等势线',
    object: probe, anchor: () => probe.getWorldPosition(new THREE.Vector3()),
    onStart({event}) {
      const rect = canvas.getBoundingClientRect();
      const origin = probe.getWorldPosition(new THREE.Vector3());
      const project = probeProjector(origin, sectionAxes[getValues().section] ?? 1, rayAt(event, rect), rect);
      return ({event: next, dx, dy}) => probePoint(project(rayAt(next, rect), new THREE.Vector2(dx, dy)));
    },
    onDrag: drag => applyValues(drag.start(drag)),
    value: () => '(' + probe.position.toArray().map(n => n.toFixed(2)).join(', ') + ') m',
  });

  chargeGroups.forEach((group, index) => instrument({
    name: index === 0 ? '左侧电荷' : '右侧电荷', hint: '沿水平轴拖动，对称调节两电荷间距',
    key: 'separation', object: group, enabled: () => getValues().charges !== 'single',
    anchor: () => group.getWorldPosition(new THREE.Vector3()),
    onStart({event}) {
      const origin = group.getWorldPosition(new THREE.Vector3());
      const slide = slideOnX(THREE, {camera, canvas}, origin, event);
      return drag => Math.abs(origin.x) + Math.sign(origin.x) * slide(drag);
    },
    onDrag: drag => {
      const separation = Math.max(.8, Math.min(2.6, Math.round(drag.start(drag) * 100) / 50));
      if (separation !== getValues().separation) applyValues({separation});
    },
    value: () => '间距 ' + getValues().separation.toFixed(2) + ' m',
  }));
}
