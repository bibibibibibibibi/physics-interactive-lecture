export const ATMOSPHERIC_RADIUS = 1.02;
export const EARTH_RADIUS = 6371000;
export const PARTICLES = {
  electron: { mass: 9.1093837015e-31, label: '电子' },
  proton: { mass: 1.67262192369e-27, label: '质子' },
};

// Relativistic kinetic energy is used for the speed, while the guiding-center
// first invariant is μ = p⊥²/(2mB). This remains valid at tens of keV.
export function particleQuantities({ shell, pitch, particle = 'electron', energy = 20 }) {
  const { mass } = PARTICLES[particle] ?? PARTICLES.electron;
  const kinetic = energy * 1000 * 1.602176634e-19;
  const c = 299792458;
  const gamma = 1 + kinetic / (mass * c * c);
  const speed = c * Math.sqrt(1 - 1 / gamma ** 2);
  const momentum = gamma * mass * speed;
  const equatorialField = 31.2e-6 / shell ** 3;
  const alpha = pitch * Math.PI / 180;
  return { speed, gamma, equatorialField,
    magneticMoment: momentum ** 2 * Math.sin(alpha) ** 2 / (2 * mass * equatorialField),
    secondsPerOrbitUnit: EARTH_RADIUS / speed };
}
const HALF_PI = Math.PI / 2;
const DEGREES = Math.PI / 180;
const TIME_STEPS = 480;
const GAUSS_NODES = [
  [0.3399810435848563, 0.6521451548625461],
  [0.8611363115940526, 0.3478548451374538],
];

export function dipolePoint(shell, latitude, longitude = 0) {
  const cosine = Math.cos(latitude);
  const radius = shell * cosine ** 2;
  const radial = radius * cosine;
  return [radial * Math.cos(longitude), radius * Math.sin(latitude), radial * Math.sin(longitude)];
}

export function atmosphericLatitude(shell) {
  if (!(Number.isFinite(shell) && shell > ATMOSPHERIC_RADIUS)) {
    throw new RangeError('偶极磁壳的赤道半径必须大于大气截止半径');
  }
  return Math.acos(Math.sqrt(ATMOSPHERIC_RADIUS / shell));
}

function logFieldRatio(latitude) {
  const sineSquared = Math.sin(latitude) ** 2;
  return 0.5 * Math.log1p(3 * sineSquared) - 3 * Math.log1p(-sineSquared);
}

function findMirror(logMirrorField) {
  let low = 0;
  let high = HALF_PI;
  for (let i = 0; i < 54; i++) {
    const middle = (low + high) / 2;
    if (logFieldRatio(middle) < logMirrorField) low = middle;
    else high = middle;
  }
  return (low + high) / 2;
}

function integrate(integrand, low, high) {
  const half = (high - low) / 2;
  const center = (high + low) / 2;
  return half * GAUSS_NODES.reduce((sum, [node, weight]) => (
    sum + weight * (integrand(center - half * node) + integrand(center + half * node))
  ), 0);
}

function timeAlongHalfFieldLine(shell, end, mirrorLatitude, parallelOnly) {
  // Latitude λ = end·u(2−u) cancels the inverse-square-root mirror singularity.
  const angle = u => end * u * (2 - u);
  const timeDensity = u => {
    const latitude = angle(u);
    const sine = Math.sin(latitude);
    const cosine = Math.cos(latitude);
    const arcDensity = shell * cosine * Math.sqrt(1 + 3 * sine ** 2);
    let parallel = 1;
    if (!parallelOnly) {
      // sin²(λ_m)−sin²(λ) stays accurate even in the final quadrature cell.
      const gap = mirrorLatitude - end + end * (1 - u) ** 2;
      const difference = Math.sin(mirrorLatitude + latitude) * Math.sin(gap);
      const logMirrorOverField = 0.5 * Math.log1p(3 * difference / (1 + 3 * sine ** 2))
        - 3 * Math.log1p(-Math.min(1, difference / cosine ** 2));
      parallel = Math.sqrt(-Math.expm1(-logMirrorOverField));
    }
    return 2 * end * (1 - u) * arcDensity / parallel;
  };

  const elapsed = new Float64Array(TIME_STEPS + 1);
  for (let i = 1; i <= TIME_STEPS; i++) {
    elapsed[i] = elapsed[i - 1] + integrate(timeDensity, (i - 1) / TIME_STEPS, i / TIME_STEPS);
  }
  const total = elapsed[TIME_STEPS];
  return { total, latitudeAt(time) {
    if (time <= 0) return 0;
    if (time >= total) return end;
    let low = 0;
    let high = TIME_STEPS;
    while (high - low > 1) {
      const middle = (high + low) >>> 1;
      if (elapsed[middle] > time) high = middle;
      else low = middle;
    }
    const left = low / TIME_STEPS;
    const right = high / TIME_STEPS;
    const localTime = time - elapsed[low];
    let u = left + (right - left) * localTime / (elapsed[high] - elapsed[low]);
    for (let i = 0; i < 2 && u > left && u < right; i++) {
      const error = integrate(timeDensity, left, u) - localTime;
      u = Math.max(left, Math.min(right, u - error / timeDensity(u)));
    }
    return angle(u);
  } };
}

export function buildMirrorOrbit({ shell, pitch, direction = 1 }) {
  const boundaryLatitude = atmosphericLatitude(shell);
  if (!(Number.isFinite(pitch) && pitch >= 0 && pitch <= 90)) {
    throw new RangeError('赤道俯仰角必须在 0° 至 90° 之间');
  }
  const initialSign = direction < 0 ? -1 : 1;
  const pitchRadians = pitch * DEGREES;
  const initialPerpendicular = Math.sin(pitchRadians);
  const logBoundaryField = logFieldRatio(boundaryLatitude);
  const lossAngle = Math.asin(Math.exp(-logBoundaryField / 2));
  const atCutoff = Math.abs(pitchRadians - lossAngle) <= 4 * Number.EPSILON;
  const trapped = !atCutoff && pitchRadians > lossAngle;
  const mirrorFieldRatio = 1 / initialPerpendicular ** 2;
  const mirrorLatitude = pitch === 0 ? HALF_PI : atCutoff ? boundaryLatitude : findMirror(-2 * Math.log(initialPerpendicular));

  if (pitch === 90 || mirrorLatitude <= 1e-12) {
    return {
      trapped: true, boundaryLatitude, mirrorLatitude: 0, lossAngle, mirrorFieldRatio, duration: 0,
      sample: () => ({ latitude: 0, fieldRatio: 1, parallel: 0, perpendicular: 1, bounces: 0, finished: false }),
    };
  }

  // The atmosphere absorbs paths that reach r = 1.02, including grazing contact.
  const endLatitude = trapped ? mirrorLatitude : boundaryLatitude;
  const arc = timeAlongHalfFieldLine(shell, endLatitude, mirrorLatitude, pitch === 0);
  const duration = trapped ? 4 * arc.total : arc.total;

  function read(latitude, motionSign, bounces = 0, finished = false) {
    const fieldRatio = Math.exp(logFieldRatio(latitude));
    const atMirror = Math.abs(latitude) === mirrorLatitude;
    const perpendicular = atMirror ? 1 : Math.min(1, initialPerpendicular * Math.sqrt(fieldRatio));
    const parallel = atMirror ? 0 : motionSign * Math.sqrt(Math.max(0, 1 - perpendicular ** 2));
    return { latitude, fieldRatio, parallel, perpendicular, bounces, finished };
  }

  return {
    trapped, boundaryLatitude, mirrorLatitude, lossAngle, mirrorFieldRatio, duration,
    sample(time = 0) {
      if (!(Number.isFinite(time) && time >= 0)) throw new RangeError('轨道时间必须是有限的非负值');
      if (!trapped) return read(arc.latitudeAt(time) * initialSign || 0, initialSign, 0, time >= duration);

      // Quarter phases trace equator → first mirror → equator → second mirror → equator.
      const quarters = time / arc.total;
      const fraction = quarters % 4;
      const nearestQuarter = Math.round(fraction);
      const phase = Math.abs(nearestQuarter - fraction) <= 1e-12 ? nearestQuarter : fraction;
      const cycles = Math.floor(quarters / 4);
      const outward = phase < 1 || phase >= 3;
      const along = phase < 2 ? 1 - Math.abs(1 - phase) : 1 - Math.abs(3 - phase);
      const hemisphere = phase < 2 ? initialSign : -initialSign;
      const bounces = 2 * cycles + Number(phase >= 1) + Number(phase >= 3);
      const latitude = arc.latitudeAt(along * arc.total) * hemisphere || 0;
      return read(latitude, outward ? initialSign : -initialSign, bounces);
    },
  };
}
