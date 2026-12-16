import { atmosphericLatitude, buildMirrorOrbit, dipolePoint } from './geomagnetic-mirror-physics.js';

const DEGREES = Math.PI / 180;
const TRANSIT_RATE = 3.1; // R_E/v of orbital time per demonstration second.
const EARLY_LAUNCHES = [-0.86, -0.73, -0.54, -0.46, -0.31, -0.11, 0.20, 0.43];
const STAGES = ['waiting', 'incoming', 'joining', 'trapped', 'precipitating', 'lost'];

function fractional(value) {
  return value - Math.floor(value);
}

function meridianPoint(radius, y, longitude) {
  return [radius * Math.cos(longitude), y, radius * Math.sin(longitude)];
}

function localDipole(position, shell) {
  const [x, y, z] = position;
  const radius = Math.hypot(x, y, z);
  return {
    latitude: Math.atan2(y, Math.hypot(x, z)),
    fieldRatio: (shell / radius) ** 3 * Math.sqrt(1 + 3 * (y / radius) ** 2),
  };
}

function sampleBezier([start, approach, join, end], u) {
  const remaining = 1 - u;
  return start.map((value, axis) => remaining ** 3 * value + 3 * remaining ** 2 * u * approach[axis]
    + 3 * remaining * u ** 2 * join[axis] + u ** 3 * end[axis]);
}

function launchTime(id, count) {
  if (id < EARLY_LAUNCHES.length) return EARLY_LAUNCHES[id];
  const position = (id - EARLY_LAUNCHES.length) / Math.max(1, count - EARLY_LAUNCHES.length - 1);
  return 0.76 + 7.25 * position + 0.19 * (fractional(id * 0.754877666 + 0.21) - 0.5);
}

function makeParticle(id, total, shell, pitch, outerRadius) {
  const shellSample = fractional(id * 0.618033989 + 0.28);
  const offsetSample = fractional(id * 0.414213562 + 0.34);
  const pitchSample = fractional(id * 0.732050808 + 0.61);
  const minShell = Math.max(2.2, shell - 0.64);
  const maxShell = Math.min(5.2, shell + 0.62);
  const localShell = id === 0 ? shell : minShell + shellSample * (maxShell - minShell);
  const longitude = 1.30 * (fractional(id * 0.381966011 + 0.45) - 0.5);
  const direction = id % 2 === 0 ? 1 : -1;
  const cutoff = dipolePoint(localShell, atmosphericLatitude(localShell));
  const cutoffField = localDipole(cutoff, localShell).fieldRatio;
  const lossPitch = Math.asin(1 / Math.sqrt(cutoffField)) / DEGREES;

  // The representative pitch describes the main group. A second group samples
  // a lower-pitch tail to expose both mirror reflection and atmospheric loss.
  const lowPitch = lossPitch * (0.40 + 0.39 * pitchSample) * (pitch / 45) ** 1.35;
  const mainPitch = pitch + (pitchSample - 0.5) * (10 + 0.37 * pitch);
  const localPitch = Math.max(1, Math.min(89, id % 3 === 2 ? lowPitch : id === 0 ? pitch : mainPitch));
  const entryPitch = localPitch * DEGREES;
  const orbit = buildMirrorOrbit({ shell: localShell, pitch: localPitch, direction });
  const launch = launchTime(id, total);
  const approachTime = 1.62 + 0.75 * offsetSample;
  const equator = launch + approachTime;
  const firstReflection = equator + orbit.duration / (4 * TRANSIT_RATE);
  const loss = equator + orbit.duration / TRANSIT_RATE;
  const tailDelay = 0.13 + 0.045 * shellSample;

  const launchY = -direction * (0.57 + 1.38 * pitchSample);
  const launchRadius = Math.sqrt(outerRadius ** 2 - launchY ** 2);
  const radialDistance = launchRadius - localShell;
  const controls = [
    meridianPoint(launchRadius, launchY, longitude),
    meridianPoint(launchRadius - 0.48 * radialDistance, launchY * 0.86, longitude),
    meridianPoint(localShell, -direction * TRANSIT_RATE * Math.cos(entryPitch) * approachTime / 3, longitude),
    dipolePoint(localShell, 0, longitude),
  ];

  function at(time) {
    if (time < equator) {
      // This entry curve depicts external transport. A static dipole with a
      // conserved first adiabatic invariant alone cannot perform this injection.
      const u = Math.max(0, (time - launch) / approachTime);
      const position = sampleBezier(controls, u);
      const { latitude, fieldRatio } = localDipole(position, localShell);
      const perpendicular = Math.min(1, Math.sin(entryPitch) * Math.sqrt(fieldRatio));
      if (time < launch) return { stage: 'waiting', position, latitude, fieldRatio, perpendicular, stageAge: 0 };
      return { stage: 'incoming', position, latitude, fieldRatio, perpendicular, stageAge: time - launch };
    }

    const state = orbit.sample((time - equator) * TRANSIT_RATE);
    const { latitude, fieldRatio, perpendicular } = state;
    const position = dipolePoint(localShell, latitude, longitude);
    if (orbit.trapped) {
      const reflected = state.bounces > 0;
      return {
        stage: reflected ? 'trapped' : 'joining', position, latitude, fieldRatio, perpendicular,
        stageAge: Math.max(0, time - (reflected ? firstReflection : equator)),
      };
    }
    return {
      stage: state.finished ? 'lost' : 'precipitating', position, latitude, fieldRatio, perpendicular,
      stageAge: Math.max(0, time - (state.finished ? loss : equator)),
    };
  }

  return time => ({ id, longitude, ...at(time), tail: at(time - tailDelay).position });
}

export function buildMirrorPopulation({ shell, pitch, count }) {
  if (!(Number.isFinite(shell) && shell >= 2.2 && shell <= 5.2)) {
    throw new RangeError('入射磁壳必须在 2.2 至 5.2 之间');
  }
  if (!(Number.isFinite(pitch) && pitch >= 0 && pitch <= 90)) {
    throw new RangeError('代表性赤道俯仰角必须在 0° 至 90° 之间');
  }
  if (!(Number.isSafeInteger(count) && count >= 0)) throw new RangeError('粒子数量必须是非负整数');

  const outerRadius = Math.max(6, shell + 2.65);
  const particlesAt = Array.from({ length: count }, (_, id) => makeParticle(id, count, shell, pitch, outerRadius));
  return {
    outerRadius,
    sample(time = 0) {
      if (!(Number.isFinite(time) && time >= 0)) throw new RangeError('演示时间必须是有限的非负值');
      const particles = particlesAt.map(particleAt => particleAt(time));
      const counts = Object.fromEntries(STAGES.map(stage => [stage, 0]));
      for (const particle of particles) counts[particle.stage]++;
      return { particles, counts };
    },
  };
}
