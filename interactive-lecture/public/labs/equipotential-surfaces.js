import { createLabel, createTube } from './lab-visuals.js';
import { connectEquipotentialDrag } from './equipotential-drag.js';
import { createEquipotentialFieldLines } from './equipotential-field-lines.js';
import { connectEquipotentialMeasurements } from './equipotential-measurements.js';
import { gradientConsistency, tipAveragedPotential } from './equipotential-numerics.js';

const K = 8.9875517923;
const LIMIT = 3.5;
const CHARGE_DISTANCE = 1.76;
const SLICE_AXIS = { xy: 2, xz: 1, yz: 0 };
const MERIDIAN_STEPS = 144;
const AZIMUTH_STEPS = 160;
const SECTION_STEPS = 240;
const TAU = 2 * Math.PI;
const POSITIVE = 0xffad79;
const NEGATIVE = 0x82bfff;
const CHARGES = {
  single: [{ q: 1, x: 0, y: 0, z: 0 }],
  dipole: [{ q: 1, x: -0.88, y: 0, z: 0 }, { q: -1, x: 0.88, y: 0, z: 0 }],
  pair: [{ q: 0.75, x: -0.88, y: 0, z: 0 }, { q: 0.75, x: 0.88, y: 0, z: 0 }],
};
const TOTAL_STRENGTH = Object.fromEntries(Object.entries(CHARGES)
  .map(([mode, charges]) => [mode, charges.reduce((sum, charge) => sum + Math.abs(charge.q), 0)]));

function chargeDistanceScale(values) {
  return values.charges === 'single' ? 1 : (values.separation ?? CHARGE_DISTANCE) / CHARGE_DISTANCE;
}

function physicalCharges(values, distanceScale) {
  const strength = values.strength ?? 1;
  return CHARGES[values.charges].map(charge => ({ ...charge, x: charge.x * distanceScale, q: charge.q * strength }));
}

function tooClose(point, charges) {
  return charges.some(charge => Math.hypot(point[0] - charge.x, point[1] - charge.y, point[2] - charge.z) < 0.18);
}

export function potentialAt(x, y, z, charges) {
  let value = 0;
  for (const charge of charges) {
    const distance = Math.hypot(x - charge.x, y - charge.y, z - charge.z);
    value += K * charge.q / Math.max(0.035, distance);
  }
  return value;
}

export function fieldAt(x, y, z, charges) {
  let ex = 0;
  let ey = 0;
  let ez = 0;
  for (const charge of charges) {
    const dx = x - charge.x;
    const dy = y - charge.y;
    const dz = z - charge.z;
    const distance = Math.hypot(dx, dy, dz);
    const factor = K * charge.q / Math.max(0.035, distance) ** 3;
    ex += factor * dx;
    ey += factor * dy;
    ez += factor * dz;
  }
  return [ex, ey, ez];
}

function zeroBetween(evaluate, a, b) {
  const initialSign = Math.sign(evaluate(a));
  if (!initialSign) return a;
  if (!evaluate(b)) return b;
  for (let step = 0; step < 42; step++) {
    const middle = (a + b) / 2;
    const value = evaluate(middle);
    if (!value) return middle;
    if (Math.sign(value) === initialSign) a = middle;
    else b = middle;
  }
  return (a + b) / 2;
}

function maximumPosition(evaluate, right) {
  // On the positive half-axis each supported signed potential has at most one peak.
  let left = 0;
  const ratio = (Math.sqrt(5) - 1) / 2;
  let a = right - ratio * (right - left);
  let b = left + ratio * (right - left);
  let atA = evaluate(a);
  let atB = evaluate(b);
  for (let step = 0; step < 48; step++) {
    if (atA < atB) {
      left = a;
      a = b;
      atA = atB;
      b = left + ratio * (right - left);
      atB = evaluate(b);
    } else {
      right = b;
      b = a;
      atB = atA;
      a = right - ratio * (right - left);
      atA = evaluate(a);
    }
  }
  return (right + left) / 2;
}

function signedGap(mode, level, x, radius) {
  return Math.sign(level) * potentialAt(x, radius, 0, CHARGES[mode]) - Math.abs(level);
}

// Intersections with a line parallel to the charge axis and at offset radius.
export function axialIntervals(mode, level, radius = 0) {
  if (mode === 'single') {
    const sphereRadius = K * CHARGES.single[0].q / level;
    const halfWidth = Math.sqrt(Math.max(0, sphereRadius ** 2 - radius ** 2));
    return halfWidth > 1e-7 ? [[-halfWidth, halfWidth]] : [];
  }
  const direction = mode === 'dipole' ? -Math.sign(level) : 1;
  const evaluate = x => signedGap(mode, level, direction * x, radius);
  const bound = 0.88 + K * TOTAL_STRENGTH[mode] / Math.abs(level);
  const peak = maximumPosition(evaluate, bound);
  if (evaluate(peak) <= 1e-9) return [];
  const outer = zeroBetween(evaluate, peak, bound);
  const centered = evaluate(0);
  if (mode === 'pair' && centered > 1e-9) return [[-outer, outer]];
  const inner = Math.abs(centered) < 1e-9 ? 0 : zeroBetween(evaluate, 0, peak);
  if (mode === 'pair') return [[-outer, -inner], [inner, outer]];
  return direction < 0 ? [[-outer, -inner]] : [[inner, outer]];
}

export function levelRadius(mode, level, x) {
  if (mode === 'single') return Math.sqrt(Math.max(0, (K * CHARGES.single[0].q / level) ** 2 - x ** 2));
  const evaluate = radius => signedGap(mode, level, x, radius);
  return evaluate(0) > 0 ? zeroBetween(evaluate, 0, K * TOTAL_STRENGTH[mode] / Math.abs(level)) : 0;
}

const azimuth = Array.from({length: AZIMUTH_STEPS}, (_, step) => {
  const angle = TAU * step / AZIMUTH_STEPS;
  return [Math.cos(angle), Math.sin(angle)];
});

function surfaceGeometry(THREE, mode, level, intervals) {
  const ringSize = AZIMUTH_STEPS;
  const verticesPerLobe = (MERIDIAN_STEPS + 1) * ringSize;
  const positions = new Float32Array(intervals.length * verticesPerLobe * 3);
  const normals = new Float32Array(positions.length);
  const indices = new Uint16Array(intervals.length * (MERIDIAN_STEPS - 1) * ringSize * 6);
  let vertex = 0;
  let face = 0;
  for (const [left, right] of intervals) {
    const start = vertex / 3;
    for (let ring = 0; ring <= MERIDIAN_STEPS; ring++) {
      const x = left + (right - left) * (1 - Math.cos(Math.PI * ring / MERIDIAN_STEPS)) / 2;
      const radius = ring === 0 || ring === MERIDIAN_STEPS ? 0 : levelRadius(mode, level, x);
      const [ex, radial] = fieldAt(x, radius, 0, CHARGES[mode]);
      const direction = Math.sign(level) / (Math.hypot(ex, radial) || 1);
      for (const [cosine, sine] of azimuth) {
        positions[vertex] = x;
        normals[vertex++] = ex * direction;
        positions[vertex] = radius * cosine;
        normals[vertex++] = radial * cosine * direction;
        positions[vertex] = radius * sine;
        normals[vertex++] = radial * sine * direction;
      }
      if (ring === MERIDIAN_STEPS) continue;
      for (let side = 0; side < ringSize; side++) {
        const a = start + ring * ringSize + side;
        const b = start + ring * ringSize + (side + 1) % ringSize;
        const d = a + ringSize;
        const c = b + ringSize;
        if (ring > 0) {
          indices[face++] = a;
          indices[face++] = b;
          indices[face++] = d;
        }
        if (ring < MERIDIAN_STEPS - 1) {
          indices[face++] = d;
          indices[face++] = b;
          indices[face++] = c;
        }
      }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  geometry.setIndex(new THREE.BufferAttribute(indices, 1));
  return geometry;
}

export function sectionPaths(mode, level, axis, offset, intervals = axialIntervals(mode, level)) {
  if (axis === 0) {
    if (!intervals.some(([lo, hi]) => offset > lo && offset < hi)) return [];
    const radius = levelRadius(mode, level, offset);
    if (radius < 1e-6) return [];
    return [Array.from({length: SECTION_STEPS}, (_, i) => {
      const angle = TAU * i / SECTION_STEPS;
      return [offset, radius * Math.cos(angle), radius * Math.sin(angle)];
    })];
  }
  return axialIntervals(mode, level, Math.abs(offset)).map(([lo, hi]) => (
    Array.from({length: SECTION_STEPS}, (_, i) => {
      const angle = TAU * i / SECTION_STEPS;
      const x = (lo + hi) / 2 + (hi - lo) * Math.cos(angle) / 2;
      const radius = levelRadius(mode, level, x);
      const stem = Math.sign(Math.sin(angle)) * Math.sqrt(Math.max(0, radius ** 2 - offset ** 2));
      return axis === 1 ? [x, offset, stem] : [x, stem, offset];
    })
  ));
}

function probeCoordinates(point) {
  const limits = point.toArray().map(value => Math.max(-LIMIT, Math.min(LIMIT, value)));
  return { x: limits[0], y: limits[1], z: limits[2] };
}

function nearestContour(THREE, point, paths, axis, charges) {
  const result = new THREE.Vector3();
  const a = new THREE.Vector3();
  const segment = new THREE.Vector3();
  const tip = new THREE.Vector3();
  let best = Infinity;
  let target;
  for (const { level, points } of paths) {
    for (let index = 0; index < points.length; index++) {
      a.fromArray(points[index]);
      segment.fromArray(points[(index + 1) % points.length]).sub(a);
      const lengthSquared = segment.lengthSq();
      if (!lengthSquared) continue;
      const t = Math.max(0, Math.min(1, tip.copy(point).sub(a).dot(segment) / lengthSquared));
      tip.copy(a).addScaledVector(segment, t);
      const distance = tip.distanceToSquared(point);
      if (distance < best) {
        best = distance;
        target = level;
        result.copy(tip);
      }
    }
  }
  if (target === undefined) return null;
  // Refine the nearest chord point on the exact level in the selected plane.
  for (let step = 0; step < 5; step++) {
    const residual = potentialAt(result.x, result.y, result.z, charges) - target;
    if (Math.abs(residual) < 1e-8) break;
    segment.fromArray(fieldAt(result.x, result.y, result.z, charges)).setComponent(axis, 0);
    const strength = segment.lengthSq();
    if (strength < 1e-10) break;
    result.addScaledVector(segment, Math.max(-0.02, Math.min(0.02, residual / strength)));
  }
  return result;
}

const PRESETS = [
  { label: '偶极中面', values: { charges: 'dipole', section: 'xz', x: 0, y: 0.3, z: 0.25, tracking: 'off' } },
  { label: '沿等势线', values: { charges: 'single', section: 'xz', x: K / 8, y: 0, z: 0, tracking: 'on' } },
  { label: '径向比较', values: { charges: 'single', section: 'xz', x: 0.85, y: 0, z: 0, tracking: 'off' } },
];

export default {
  id: 'equipotential-surfaces',
  title: '等势面与电场方向',
  summary: '拖动电荷与探针，对照等势线、电场线和两点电势差。',
  task: '选「沿等势线」预设，用探针在同一条等势线上选 A、B 两点比较电势差。再试「径向比较」，把探针沿电场方向移动，观察电势怎样变化。',
  model: '真空中同轴点电荷的叠加场，取无穷远电势为零。拖动任一电荷会对称改变间距，同一倍率作用于各个电荷。曲面与截线由电势方程求解，电场线沿局部电场积分。无源探头用球面六点与中心的七点格式模拟直径 4 cm 探头的空间平均，不改变源电荷分布；另列点模型电势及 −∇V 与解析电场的数值一致性。探针距电荷不足 0.18 m 时暂停读数。',
  legend: [
    { color: '#ffad79', label: '正电势面及截线' },
    { color: '#82bfff', label: '负电势面及截线' },
    { color: '#ffdf97', label: '探针' },
    { color: '#63dec9', label: '电场方向与场线' },
  ],
  camera: { position: [2.3, 3.25, 6.1], target: [0, 0, 0], framingAspect: 0.99 },
  controls: [
    { key: 'charges', label: '电荷配置', value: 'dipole', options: [{ value: 'single', label: '单个正电荷' }, { value: 'dipole', label: '等量异号' }, { value: 'pair', label: '等量同号（正）' }] },
    { key: 'strength', label: '电荷量倍率', value: 1, min: 0.5, max: 1.25, step: 0.05, unit: '×' },
    { key: 'separation', label: '两电荷间距', value: CHARGE_DISTANCE, min: 0.8, max: 2.6, step: 0.02, unit: 'm' },
    { key: 'level', label: '等势面 |V|', value: 8, min: 6, max: 20, step: 0.5, unit: 'V' },
    { key: 'section', label: '过探针的截面', value: 'xz', options: [{ value: 'off', label: '关闭截面' }, { value: 'xy', label: '平行 xy 平面' }, { value: 'xz', label: '平行 xz 平面' }, { value: 'yz', label: '平行 yz 平面' }] },
    ...['x', 'y', 'z'].map((axis, index) => ({ key: axis, label: '探针 ' + axis, value: [0, 0.3, 0.25][index], min: -LIMIT, max: LIMIT, step: 'any', digits: 2, unit: 'm' })),
    ...[
      ['lines', '电场线', '显示电场线'],
      ['bands', '多条等势线', '显示多条等势线'],
      ['tracking', '沿线定点', '沿选定等势线移动'],
    ].map(([key, label, on]) => ({ key, label, value: 'off', hidden: true, options: [{ value: 'off', label: '关闭' }, { value: 'on', label: on }] })),
  ],
  mount({ THREE, scene }) {
    const spheres = [0, 1].map(() => {
      const group = new THREE.Group();
      const sphere = new THREE.Mesh(new THREE.SphereGeometry(0.135, 32, 24), new THREE.MeshPhysicalMaterial({
        color: POSITIVE, emissive: '#62201c', emissiveIntensity: 0.28, roughness: 0.30, metalness: 0.30, clearcoat: 0.8,
      }));
      const halo = new THREE.Mesh(new THREE.SphereGeometry(0.194, 24, 16), new THREE.MeshBasicMaterial({
        color: POSITIVE, transparent: true, opacity: 0.15, depthWrite: false, toneMapped: false,
      }));
      group.add(halo, sphere);
      const labels = [];
      if (typeof document !== 'undefined') {
        for (const [sign, color] of [['+q', '#ffbf9a'], ['−q', '#a7d5ff']]) {
          const label = createLabel(THREE, sign, { position: [0, 0.36, 0], height: 0.24, color });
          label.renderOrder = 5;
          labels.push(label);
          group.add(label);
        }
      }
      scene.add(group);
      return { group, sphere, halo, labels };
    });
    const surfaces = [POSITIVE, NEGATIVE].map(color => {
      const mesh = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshPhysicalMaterial({
        color, transparent: true, opacity: 0.41, side: THREE.DoubleSide, depthWrite: false,
        roughness: 0.33, clearcoat: 0.63, clearcoatRoughness: 0.3, metalness: 0.16,
      }));
      mesh.renderOrder = 1;
      scene.add(mesh);
      return mesh;
    });
    const cylinderAxis = new THREE.Vector3(0, 1, 0);
    const contours = [POSITIVE, NEGATIVE].map(color => {
      const group = new THREE.Group();
      scene.add(group);
      return {
        group,
        draw(paths, secondary) {
          for (const mesh of group.children) {
            mesh.geometry.dispose();
            mesh.material.dispose();
          }
          group.clear();
          for (const { points, main } of [...paths.map(points => ({ points, main: true })), ...secondary.map(points => ({ points, main: false }))]) {
            const curve = createTube(THREE, points, {
              color, radius: main ? 0.012 : 0.0065, opacity: main ? 0.98 : 0.53,
              closed: true, smooth: true, segments: main ? SECTION_STEPS * 2 : SECTION_STEPS,
            });
            curve.renderOrder = main ? 4 : 3;
            group.add(curve);
          }
        },
      };
    });
    const planeShape = new THREE.PlaneGeometry(2 * LIMIT, 2 * LIMIT);
    const slice = new THREE.Group();
    slice.add(new THREE.Mesh(planeShape, new THREE.MeshBasicMaterial({ color: '#80a1cb', side: THREE.DoubleSide, transparent: true, opacity: 0.07, depthWrite: false })));
    slice.add(createTube(THREE, [[-LIMIT, -LIMIT, 0], [LIMIT, -LIMIT, 0], [LIMIT, LIMIT, 0], [-LIMIT, LIMIT, 0]], {
      color: '#8ba9cc', opacity: 0.34, radius: 0.006, closed: true,
    }));
    const grid = [];
    for (let i = -3; i <= 3; i++) {
      const t = i * LIMIT / 4;
      grid.push(-LIMIT, t, 0.002, LIMIT, t, 0.002, t, -LIMIT, 0.002, t, LIMIT, 0.002);
    }
    const gridGeometry = new THREE.BufferGeometry();
    gridGeometry.setAttribute('position', new THREE.Float32BufferAttribute(grid, 3));
    slice.add(new THREE.LineSegments(gridGeometry, new THREE.LineBasicMaterial({
      color: '#90add1', transparent: true, opacity: 0.14, depthWrite: false,
    })));
    scene.add(slice);
    const probe = new THREE.Group();
    const probeInk = new THREE.MeshBasicMaterial({ color: '#ffdf97', toneMapped: false });
    probe.add(new THREE.Mesh(new THREE.SphereGeometry(0.071, 24, 18), probeInk));
    const locator = new THREE.Mesh(new THREE.TorusGeometry(0.137, 0.009, 10, 48), probeInk);
    locator.rotation.x = Math.PI / 2;
    probe.add(locator);
    const vector = new THREE.Vector3(1, 0, 0);
    const arrow = new THREE.Group();
    const arrowInk = new THREE.MeshBasicMaterial({ color: '#63dec9', toneMapped: false });
    const arrowBody = new THREE.Mesh(new THREE.CylinderGeometry(0.023, 0.023, 1, 16), arrowInk);
    const arrowHead = new THREE.Mesh(new THREE.ConeGeometry(0.075, 1, 24), arrowInk);
    arrow.add(arrowBody, arrowHead);
    let fieldLabel;
    if (typeof document !== 'undefined') {
      fieldLabel = createLabel(THREE, 'E', { height: 0.22, color: '#90efde' });
      fieldLabel.renderOrder = 5;
      scene.add(fieldLabel);
    }
    scene.add(probe, arrow);

    const fieldLines = createEquipotentialFieldLines({ THREE, scene, fieldAt, limit: LIMIT });
    let charges = CHARGES.dipole;
    let activeKey;
    let profiles = [];
    let activeLevel;
    let previousSection;
    let snapPaths = [];
    let measurement;
    let sceneButtons;
    let separationInput;
    let dragHint;
    const replaceGeometry = (object, geometry) => {
      object.geometry.dispose();
      object.geometry = geometry;
    };

    function connect({ canvas, camera, instrument, viewport, settings, data, getValues, applyValues, invalidate }) {
      const css = document.createElement('link');
      css.rel = 'stylesheet';
      css.href = './equipotential-measurements.css';
      document.head.append(css);
      separationInput = settings.querySelector('#setting-separation');

      const presets = document.createElement('div');
      presets.className = 'ep-presets';
      presets.setAttribute('role', 'group');
      presets.setAttribute('aria-label', '实验预设');
      for (const { label, values } of PRESETS) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'lab-control';
        button.textContent = label;
        button.addEventListener('click', () => applyValues({ strength: 1, separation: CHARGE_DISTANCE, level: 8, lines: 'on', bands: 'on', ...values }));
        presets.append(button);
      }
      settings.prepend(presets);

      const bar = document.createElement('div');
      bar.className = 'ep-scene-tools';
      bar.setAttribute('role', 'group');
      bar.setAttribute('aria-label', '等势面观察方式');
      sceneButtons = new Map();
      for (const [key, label] of [['lines', '电场线'], ['bands', '多条等势线'], ['tracking', '沿线拖动']]) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'lab-control';
        button.textContent = label;
        button.addEventListener('click', () => {
          const current = getValues();
          const value = current[key] === 'on' ? 'off' : 'on';
          if (key === 'tracking' && value === 'on') {
            const active = nearestContour(THREE, probe.position, snapPaths, SLICE_AXIS[current.section], charges);
            if (active) applyValues({ tracking: value, ...probeCoordinates(active) });
          } else {
            applyValues({ [key]: value });
          }
        });
        sceneButtons.set(key, button);
        bar.append(button);
      }
      dragHint = document.createElement('p');
      dragHint.className = 'ep-drag-hint';
      bar.append(dragHint);
      viewport.before(bar);
      connectEquipotentialDrag({
        THREE, canvas, camera, instrument, probe, chargeGroups: spheres.map(item => item.group), getValues, applyValues,
        probePoint(point) {
          const values = getValues();
          const axis = SLICE_AXIS[values.section];
          if (values.tracking !== 'on') return probeCoordinates(point);
          const snapped = nearestContour(THREE, point, snapPaths, axis, charges);
          return probeCoordinates(snapped ?? probe.position);
        },
      });

      const measurementHost = document.createElement('div');
      data.querySelector('#readings').after(measurementHost);
      const showMeasurement = document.createElement('button');
      showMeasurement.type = 'button';
      showMeasurement.className = 'lab-control';
      showMeasurement.textContent = '两点测量';
      showMeasurement.addEventListener('click', () => {
        const dataToggle = document.querySelector('[data-lab-toggle="data"]');
        if (dataToggle.getAttribute('aria-expanded') === 'false') dataToggle.click();
        measurementHost.querySelector('button')?.focus();
        measurementHost.scrollIntoView({ block: 'nearest' });
      });
      bar.insertBefore(showMeasurement, dragHint);
      measurement = connectEquipotentialMeasurements({
        THREE, scene, host: measurementHost,
        getProbe: () => probe.position.toArray(),
        getPotential: point => tooClose(point, charges) ? null : tipAveragedPotential(point, charges, potentialAt),
        getFieldKey: () => activeKey,
        invalidate,
      });
    }

    return { connect, reset() { measurement?.reset(); }, update(values) {
      const distanceScale = chargeDistanceScale(values);
      const chargeScale = values.strength ?? 1;
      const key = [values.charges, distanceScale, chargeScale].join(':');
      if (key !== activeKey) {
        activeKey = key;
        charges = physicalCharges(values, distanceScale);
        activeLevel = undefined;
        for (let i = 0; i < spheres.length; i++) {
          const charge = charges[i];
          const { group, sphere, halo, labels } = spheres[i];
          group.visible = Boolean(charge);
          if (charge) {
            group.position.set(charge.x, charge.y, charge.z);
            const color = charge.q > 0 ? POSITIVE : NEGATIVE;
            sphere.material.color.setHex(color);
            sphere.material.emissive.setHex(color);
            halo.material.color.setHex(color);
            if (labels.length) {
              labels[0].visible = charge.q > 0;
              labels[1].visible = charge.q < 0;
            }
          }
        }
      }
      const negative = values.charges === 'dipole';
      const changed = values.level !== activeLevel;
      const scaledLevel = level => level * distanceScale / chargeScale;
      if (changed) {
        activeLevel = values.level;
        const levels = negative ? [values.level, -values.level] : [values.level];
        profiles = levels.map(level => ({
          level,
          normalizedLevel: scaledLevel(level),
          intervals: axialIntervals(values.charges, scaledLevel(level)),
        }));
        profiles.forEach(({ normalizedLevel, intervals }, index) => {
          replaceGeometry(surfaces[index], surfaceGeometry(THREE, values.charges, normalizedLevel, intervals));
          surfaces[index].scale.setScalar(distanceScale);
        });
        surfaces[1].visible = negative;
      }

      const { x, y, z } = values;
      const axis = SLICE_AXIS[values.section];
      const offset = [x, y, z][axis];
      const section = [axis, offset, values.bands].join(':');
      slice.visible = axis !== undefined;
      const sectionLevels = [values.level - 2, values.level, values.level + 2];
      if (slice.visible && (changed || previousSection !== section)) {
        slice.position.set(0, 0, 0).setComponent(axis, offset);
        slice.rotation.set(axis === 1 ? Math.PI / 2 : 0, axis === 0 ? Math.PI / 2 : 0, 0);
        snapPaths = [];
        const worldPaths = (level, intervals) => sectionPaths(values.charges, level, axis, offset / distanceScale, intervals)
          .map(path => path.map(point => point.map(value => value * distanceScale)));
        profiles.forEach(({ level, normalizedLevel, intervals }, index) => {
          const primary = worldPaths(normalizedLevel, intervals);
          const other = values.bands === 'on'
            ? [sectionLevels[0], sectionLevels[2]].flatMap(value => worldPaths(scaledLevel(Math.sign(level) * value))) : [];
          snapPaths.push(...primary.map(points => ({ level, points })));
          contours[index].draw(primary, other);
        });
      }
      if (!slice.visible) snapPaths = [];
      previousSection = section;
      contours[0].group.visible = slice.visible;
      contours[1].group.visible = slice.visible && negative;
      fieldLines.set(charges, values.lines === 'on');
      if (separationInput) separationInput.disabled = values.charges === 'single';
      if (sceneButtons) {
        for (const [name, button] of sceneButtons) button.setAttribute('aria-pressed', String(values[name] === 'on'));
        sceneButtons.get('tracking').disabled = !snapPaths.length && values.tracking !== 'on';
        sceneButtons.get('bands').disabled = !slice.visible && values.bands !== 'on';
        dragHint.textContent = values.tracking === 'on'
          ? (snapPaths.length ? '拖动探针，沿选定等势线取点' : '当前截面没有可追踪的等势线')
          : (values.charges === 'single' ? '拖动探针，拖动空白处旋转' : '拖动电荷或探针，拖动空白处旋转');
      }

      probe.position.set(x, y, z);
      arrow.position.copy(probe.position);
      measurement?.update();
      const close = tooClose([x, y, z], charges);
      const potential = potentialAt(x, y, z, charges);
      const components = fieldAt(x, y, z, charges);
      const strength = Math.hypot(...components);
      arrow.visible = !close && strength > 1e-8;
      if (fieldLabel) fieldLabel.visible = arrow.visible;
      if (arrow.visible) {
        arrow.quaternion.setFromUnitVectors(cylinderAxis, vector.fromArray(components).normalize());
        const size = Math.min(0.9, 0.28 + 0.15 * Math.log1p(strength));
        const tip = Math.min(0.18, 0.31 * size);
        const tail = size - tip;
        arrowBody.position.y = tail / 2;
        arrowBody.scale.y = tail;
        arrowHead.position.y = tail + tip / 2;
        arrowHead.scale.y = tip;
        if (fieldLabel) {
          fieldLabel.position.copy(probe.position).addScaledVector(vector, size * 0.60);
          fieldLabel.position.y += 0.18;
        }
      }
      const rows = [
        { label: '当前等势面', value: `${negative ? '±' : '+'}${values.level.toFixed(1)} V` },
        { label: '探针位置 (x, y, z)', value: `(${[x, y, z].map(coordinate => coordinate.toFixed(2)).join(', ')}) m` },
      ];
      rows.push({ label: '单个电荷量 |q|', value: Math.abs(charges[0].q).toFixed(2) + ' nC' });
      if (slice.visible && values.bands === 'on') {
        rows.push({ label: '截线电势 |V|', value: sectionLevels.map(value => value.toFixed(1)).join(' / ') + ' V' });
      }
      if (close) return [...rows, { label: '探针读数', value: '距点电荷过近' }];
      const tipPotential = tipAveragedPotential([x, y, z], charges, potentialAt);
      const gradient = gradientConsistency([x, y, z], charges, potentialAt, fieldAt);
      return [
        ...rows,
        { label: '点模型电势 V', value: `${potential.toFixed(2)} V` },
        { label: '2 cm 无源探头平均电势', primary: true, value: `${tipPotential.toFixed(2)} V` },
        { label: '场强 |E|', value: `${strength.toFixed(2)} V/m` },
        { label: '场强分量 (Eₓ, Eᵧ, E_z)', value: `(${components.map(component => component.toFixed(2)).join(', ')}) V/m` },
        { label: '数值微分一致性 |−∇V−E| / |E|', value: gradient.relative.toExponential(2) },
      ];
    } };
  },
};
