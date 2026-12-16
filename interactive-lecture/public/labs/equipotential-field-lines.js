const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));
const MAX_STEP = 0.059;
const MAX_STEPS = 440;

function offset(point, vector, scale) {
  return [point[0] + vector[0] * scale, point[1] + vector[1] * scale, point[2] + vector[2] * scale];
}

function position(charge) {
  return [charge.x, charge.y, charge.z];
}

function distance(first, second) {
  return Math.hypot(first[0] - second[0], first[1] - second[1], first[2] - second[2]);
}

function unit(vector) {
  const length = Math.hypot(...vector);
  if (!Number.isFinite(length) || length <= 1e-9) return null;
  return [vector[0] / length, vector[1] / length, vector[2] / length];
}

function rungeKutta(point, step, direction) {
  const a = direction(point);
  if (!a) return null;
  const b = direction(offset(point, a, step / 2));
  if (!b) return null;
  const c = direction(offset(point, b, step / 2));
  if (!c) return null;
  const d = direction(offset(point, c, step));
  if (!d) return null;
  return a.map((value, axis) => point[axis] + step * (value + 2 * b[axis] + 2 * c[axis] + d[axis]) / 6);
}

function crossSphere(start, end, center, radius, entering) {
  const delta = end.map((component, axis) => component - start[axis]);
  const origin = start.map((component, axis) => component - center[axis]);
  const a = delta.reduce((sum, value) => sum + value * value, 0);
  const b = delta.reduce((sum, value, axis) => sum + value * origin[axis], 0);
  const c = origin.reduce((sum, value) => sum + value * value, 0) - radius * radius;
  const root = Math.sqrt(Math.max(0, b * b - a * c));
  const fraction = (-b + (entering ? -root : root)) / a;
  return offset(start, delta, Math.max(0, Math.min(1, fraction)));
}

function directions(count, phase) {
  return Array.from({ length: count }, (_, index) => {
    const x = 1 - 2 * (index + 0.5) / count;
    const radial = Math.sqrt(1 - x * x);
    const azimuth = phase + GOLDEN_ANGLE * index;
    return [x, radial * Math.cos(azimuth), radial * Math.sin(azimuth)];
  });
}

export function traceEquipotentialFieldLines(fieldAt, charges, limit) {
  const origin = [0, 0, 0];
  const sources = charges.filter(charge => charge.q > 0);
  if (!sources.length) return [];

  const chargePositions = charges.map(position);
  const captureRadius = point => Math.min(0.128, ...chargePositions
    .filter(other => distance(other, point) > 1e-8)
    .map(other => distance(other, point) * 0.24));
  const sinks = charges.filter(charge => charge.q < 0).map(charge => {
    const point = position(charge);
    return { point, radius: captureRadius(point) };
  });
  const direction = point => unit(fieldAt(point[0], point[1], point[2], charges));

  function trace(start) {
    const points = [start];
    let current = start;
    let ending = 'limit';
    for (let i = 0; i < MAX_STEPS; i++) {
      const closest = Math.min(...chargePositions.map(center => distance(center, current)));
      const step = Math.max(0.007, Math.min(MAX_STEP, 0.28 * closest));
      const next = rungeKutta(current, step, direction);
      if (!next || distance(current, next) < 0.001) {
        ending = 'stationary';
        break;
      }
      const sink = sinks.find(({ point, radius }) => distance(point, next) <= radius);
      if (sink) {
        points.push(crossSphere(current, next, sink.point, sink.radius, true));
        ending = 'negative';
        break;
      }
      if (distance(next, origin) >= limit) {
        points.push(crossSphere(current, next, origin, limit, false));
        ending = 'boundary';
        break;
      }
      points.push(next);
      current = next;
    }
    return { points, ending };
  }

  const count = sources.length === 1 ? 16 : 8;
  return sources.flatMap((source, index) => {
    const center = position(source);
    const shell = 1.28 * captureRadius(center);
    const rays = directions(sinks.length ? count - 1 : count, index * 1.55 + 0.27);
    if (sinks.length) {
      const sink = sinks[0].point;
      const axis = unit(sink.map((coordinate, i) => coordinate - center[i]));
      if (axis) rays.unshift(axis);
    }
    return rays.map(vector => offset(center, vector, shell))
      .filter(start => distance(start, origin) < limit)
      .map(trace)
      .filter(line => line.points.length > 2);
  });
}

export function createEquipotentialFieldLines({ THREE, scene, fieldAt, limit = 2.72 }) {
  const layer = new THREE.Group();
  layer.name = 'equipotential-field-lines';
  layer.visible = false;
  scene.add(layer);

  const ink = new THREE.MeshBasicMaterial({
    color: 0x65dfcd, transparent: true, opacity: 0.58, depthWrite: false, toneMapped: false,
  });
  const arrowInk = new THREE.MeshBasicMaterial({
    color: 0x89efd9, transparent: true, opacity: 0.83, depthWrite: false, toneMapped: false,
  });
  const tip = new THREE.ConeGeometry(0.026, 0.091, 12);
  const vertical = new THREE.Vector3(0, 1, 0);
  let currentKey;

  return { set(charges, visible) {
    layer.visible = visible;
    if (!visible) return;
    // A common charge scale changes |E| but leaves every trajectory unchanged.
    const scale = Math.max(1e-12, ...charges.map(charge => Math.abs(charge.q)));
    const key = charges.map(({ q, x, y, z }) => [q / scale, x, y, z].join(',')).join(';');
    if (key === currentKey) return;
    currentKey = key;
    for (const child of layer.children) {
      if (child.geometry !== tip) child.geometry.dispose();
    }
    layer.clear();

    const traces = traceEquipotentialFieldLines(fieldAt, charges, limit);
    traces.forEach(({ points }, index) => {
      const path = new THREE.CatmullRomCurve3(points.map(point => new THREE.Vector3(...point)));
      const segments = Math.max(14, Math.min(144, points.length * 2));
      const strand = new THREE.Mesh(new THREE.TubeGeometry(path, segments, 0.010, 6), ink);
      strand.renderOrder = 2;
      layer.add(strand);
      if (index % 3 === 0 && path.getLength() > 0.5) {
        const at = 0.43 + (index % 4) * 0.065;
        const arrow = new THREE.Mesh(tip, arrowInk);
        arrow.position.copy(path.getPointAt(at));
        arrow.quaternion.setFromUnitVectors(vertical, path.getTangentAt(at));
        arrow.renderOrder = 3;
        layer.add(arrow);
      }
    });
  } };
}
