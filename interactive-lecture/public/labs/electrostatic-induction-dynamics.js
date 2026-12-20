import { createInductionPhysics } from './electrostatic-induction-physics.js';

export const MIN_DISTANCE = 2.45;
export const MAX_DISTANCE = 5.60;
const EXIT_DISTANCE = 6.60;
const TRAVEL_DURATION = 1.65;
const RELAXATION_TIME = 0.35;
const CHARGE_TOLERANCE = 0.00006;
const PULSE_DURATION = 2.50;
const VISIBLE_TRANSFER = 0.002;

export function createInductionDynamics(initialDistance) {
  const physics = createInductionPhysics();
  const capacitance = physics.solve({ distance: initialDistance, netCharge: 0 }).capacitance; // nC/V
  const resistance = RELAXATION_TIME / (capacitance * 1e-9); // Ω
  let previousPresence;
  let inverseDistance;
  let travel;
  let netCharge;
  let pulse;
  let previousDistance;
  let solution;

  function reset() {
    previousPresence = true;
    inverseDistance = 1 / initialDistance;
    travel = undefined;
    netCharge = 0;
    pulse = undefined;
    solution = undefined;
  }
  reset();

  function advance({ present, distance: selectedDistance, grounded }, dt, reducedMotion) {
    const destination = present ? 1 / selectedDistance : 0;
    if (present !== previousPresence) {
      travel = { start: inverseDistance, time: 0 };
      previousPresence = present;
    }
    if (travel && !reducedMotion) {
      travel.time += dt;
      const fraction = Math.min(1, travel.time / TRAVEL_DURATION);
      const eased = fraction * fraction * (3 - 2 * fraction);
      inverseDistance = travel.start * (1 - eased) + destination * eased;
      if (fraction === 1) travel = undefined;
    } else {
      inverseDistance = destination;
      travel = undefined;
    }
    const distance = inverseDistance === 0 ? Infinity : 1 / inverseDistance;

    // N stays approximately equipotential while the wire transfers charge.
    // An effective RC time makes the relaxation visible on classroom timescales.
    const target = grounded ? physics.groundedCharge(distance) : netCharge;
    const drive = target - netCharge;
    if (drive === 0 || !grounded) {
      pulse = undefined;
    } else {
      const direction = Math.sign(drive);
      if (pulse && pulse.direction !== direction) pulse = undefined;
      if (pulse && (pulse.time += dt) >= PULSE_DURATION) pulse = undefined;
      if (!pulse && Math.abs(drive) >= VISIBLE_TRANSFER) pulse = { time: 0, direction };
      if (dt > 0) {
        const remaining = drive * Math.exp(-dt / RELAXATION_TIME);
        netCharge = Math.abs(remaining) < CHARGE_TOLERANCE ? target : target - remaining;
        if (netCharge === target) pulse = undefined;
      }
    }

    if (!solution || previousDistance !== distance || solution.netCharge !== netCharge) {
      solution = physics.solve({ distance, netCharge });
      previousDistance = distance;
    }
    const sourceOpacity = Math.max(0, Math.min(1, (EXIT_DISTANCE - distance) / (EXIT_DISTANCE - MAX_DISTANCE)));
    return {
      solution, distance, sourceOpacity, capacitance, resistance,
      relaxationTime: RELAXATION_TIME,
      groundCurrent: grounded ? drive / RELAXATION_TIME : 0, // nC/s = nA
      traveling: Boolean(travel),
      settling: netCharge !== target,
      direction: Math.sign(target - netCharge),
      flux: pulse ? pulse.direction : 0,
      transferProgress: pulse ? (reducedMotion ? 0.5 : pulse.time / PULSE_DURATION) : 1,
    };
  }

  return { advance, reset };
}
