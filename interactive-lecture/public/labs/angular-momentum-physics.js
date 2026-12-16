export const radiusLimits = { min: 0.08, max: 0.30 };
export const turn = 2 * Math.PI;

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
