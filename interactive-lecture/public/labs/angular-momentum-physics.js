export const radiusLimits = { min: 0.08, max: 0.30 };
export const turn = 2 * Math.PI;

// Instrument specifications of the teaching apparatus. The rotor model above
// is exact; what a student can READ is limited by the instruments, exactly as
// in a real laboratory. Timing is quantised to the photogate timer resolution
// and carries a small trigger jitter; the radial scale is read to 1 mm.
export const instruments = {
  gateResolution: 0.0001, // s — timer least count 0.1 ms
  gateJitter: 0.00005, // s — rms trigger jitter at the flag edge
  scaleLeastCount: 0.001, // m — radial scale read to the nearest mm
};

// One photogate trigger as the timer would display it.
export function readGateTime(exactTime, random = Math.random) {
  const jitter = (random() + random() - 1) * instruments.gateJitter;
  return Math.round((exactTime + jitter) / instruments.gateResolution) * instruments.gateResolution;
}

// Radius as read on the rail scale (nearest millimetre).
export function readRadius(radius) {
  return Math.round(radius / instruments.scaleLeastCount) * instruments.scaleLeastCount;
}

// Type-B standard uncertainty of a period from the timer least count and jitter.
export function periodUncertainty() {
  return Math.hypot(instruments.gateResolution / Math.sqrt(12), instruments.gateJitter / Math.sqrt(3));
}

// Format "value ± u" with the uncertainty at one significant digit and the
// value rounded to the same decimal place, as in a lab report.
export function withUncertainty(value, u) {
  if (!(u > 0) || !Number.isFinite(u)) return String(value);
  const decimals = Math.min(6, Math.max(0, Math.ceil(-Math.log10(u))));
  return value.toFixed(decimals) + ' ± ' + u.toFixed(decimals);
}

// Reduce one photogate measurement the way a lab report does:
// omega = 2pi/T, I = I0 + 2 m r^2, L = I omega, with propagated uncertainties.
export function reduceMeasurement({ radius, period, sign, mass, baseInertia }) {
  const r = readRadius(radius);
  const omega = sign * turn / period;
  const uT = periodUncertainty();
  const uOmega = Math.abs(omega) * uT / period;
  const inertia = baseInertia + 2 * mass * r * r;
  const uRadius = instruments.scaleLeastCount / Math.sqrt(12);
  const uInertia = 4 * mass * r * uRadius; // I0 and m are calibrated values
  const L = inertia * omega;
  const uL = Math.abs(L) * Math.hypot(uInertia / inertia, uOmega / Math.abs(omega));
  return { radius: r, period, omega, uOmega, inertia, uInertia, L, uL, uT };
}

export function inertia({ baseInertia, mass }, radius) {
  return baseInertia + 2 * mass * radius ** 2;
}

export function sampleRotor(state, config) {
  const I = inertia(config, state.radius);
  const L = state.angularMomentum;
  const omega = L / I;
  const motorTorque = config.mode === 'isolated' ? 0 : config.motorTorque;
  const frictionTorque = config.mode === 'isolated' ? 0 : -config.drag * omega;
  return {
    ...state, inertia: I, omega, kineticEnergy: L * omega / 2,
    motorTorque, frictionTorque, torque: motorTorque + frictionTorque,
  };
}

export function startRotor(config, radius) {
  return { radius, time: 0, angle: 0, angularMomentum: inertia(config, radius) * config.initialOmega };
}

export function advanceRotor(state, config, dt, nextRadius = state.radius) {
  // Midpoint inertia during a radial stroke, with the linear damping equation
  // integrated exactly at that inertia. A purely radial displacement adds no L.
  const midpoint = sampleRotor({ ...state, radius: (state.radius + nextRadius) / 2 }, config);
  const k = config.mode === 'isolated' ? 0 : config.drag / midpoint.inertia;
  const decayIntegral = k === 0 ? dt : -Math.expm1(-k * dt) / k;
  const nextL = state.angularMomentum + midpoint.torque * decayIntegral;
  const delta = dt * (state.angularMomentum + nextL) / (2 * midpoint.inertia);
  return {
    radius: nextRadius, time: state.time + dt,
    angle: state.angle + delta, angularMomentum: nextL,
  };
}

export function gatePass(before, after, previousIndex) {
  const delta = after.angle - before.angle;
  if (Math.abs(delta) < 1e-10) return null;
  const start = before.angle / turn;
  const sign = Math.sign(delta);
  const index = (previousIndex ?? (sign > 0 ? Math.floor(start) : Math.ceil(start))) + sign;
  const fraction = (index * turn - before.angle) / delta;
  if (fraction < 0 || fraction > 1) return null;
  return { index, sign, time: before.time + fraction * (after.time - before.time) };
}
