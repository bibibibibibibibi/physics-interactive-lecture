export const setups = {
  same: { initialA: 36, initialB: 36 },
  different: { initialA: 50, initialB: 26 },
};

// Two insulated, internally uniform samples. C can be ideal (zero heat
// capacity) or a finite 1.2 J/K probe, so back-action is explicitly testable.
export const heatCapacityA = 75;
export const heatCapacityB = 150;
export const thermometerHeatCapacity = 1.2;
const conductance = 26; // W/K, A–B bridge
const responseTime = 0.65; // s, zero-capacity probe response
const resolution = 0.035; // within the 0.1 °C display resolution
const totalCapacity = heatCapacityA + heatCapacityB;

export function createZerothState(temperatureA, temperatureB, probeCapacity = 0) {
  return {
    temperatureA, temperatureB, probeTemperature: 22, probeCapacity,
    contact: 'none', settled: true, time: 0, readingA: null, readingB: null,
    heatFlow: 0, contactStartedFlow: 0, transfer: 0, contactSampleTemperature: null,
  };
}

function stabilizeProbe(state) {
  const measuringA = state.contact === 'a';
  const target = measuringA ? state.temperatureA : state.temperatureB;
  if (Math.abs(target - state.probeTemperature) > resolution) return;
  state.probeTemperature = target;
  state.settled = true;
  if (measuringA) state.readingA = target;
  else state.readingB = target;
}

export function engageContact(state, contact, positioning = false) {
  if (state.contact === contact) return;
  state.contact = contact;
  const difference = state.temperatureA - state.temperatureB;
  state.contactStartedFlow = contact === 'ab' ? conductance * difference : 0;
  state.heatFlow = positioning ? 0 : state.contactStartedFlow;
  state.transfer = 0;
  state.contactSampleTemperature = contact === 'a' ? state.temperatureA : contact === 'b' ? state.temperatureB : null;
  state.settled = contact === 'none' || (!positioning && contact === 'ab' && difference === 0);
  if (!positioning && (contact === 'a' || contact === 'b')) {
    if (state.probeCapacity > 0 && Math.abs((contact === 'a' ? state.temperatureA : state.temperatureB) - state.probeTemperature) <= resolution) {
      stabilizeProbe(state);
    } else if (state.probeCapacity === 0) stabilizeProbe(state);
  }
}

function stepFiniteProbe(state, dt) {
  const measuringA = state.contact === 'a';
  const bodyCapacity = measuringA ? heatCapacityA : heatCapacityB;
  const initialBody = measuringA ? state.temperatureA : state.temperatureB;
  const total = bodyCapacity + state.probeCapacity;
  const equilibrium = (bodyCapacity * initialBody + state.probeCapacity * state.probeTemperature) / total;
  const probeConductance = state.probeCapacity / responseTime;
  const remainingDifference = Math.abs(initialBody - state.probeTemperature) <= resolution ? 0
    : (initialBody - state.probeTemperature) * Math.exp(-probeConductance * (1 / bodyCapacity + 1 / state.probeCapacity) * dt);
  const body = equilibrium + state.probeCapacity / total * remainingDifference;
  const probe = equilibrium - bodyCapacity / total * remainingDifference;
  if (measuringA) state.temperatureA = body;
  else state.temperatureB = body;
  state.probeTemperature = probe;
  if (remainingDifference === 0) {
    if (measuringA) state.temperatureA = equilibrium;
    else state.temperatureB = equilibrium;
    state.probeTemperature = equilibrium;
    state.settled = true;
    if (measuringA) state.readingA = equilibrium;
    else state.readingB = equilibrium;
  }
}

export function stepZerothState(state, dt) {
  if (state.settled || dt <= 0) return false;
  state.time += dt;
  if (state.contact === 'ab') {
    const initialA = state.temperatureA;
    const equilibrium = (heatCapacityA * initialA + heatCapacityB * state.temperatureB) / totalCapacity;
    const difference = (initialA - state.temperatureB) *
      Math.exp(-conductance * (1 / heatCapacityA + 1 / heatCapacityB) * dt);
    const remaining = Math.abs(difference) <= resolution ? 0 : difference;
    state.temperatureA = equilibrium + heatCapacityB / totalCapacity * remaining;
    state.temperatureB = equilibrium - heatCapacityA / totalCapacity * remaining;
    state.heatFlow = conductance * remaining;
    state.transfer += heatCapacityA * (initialA - state.temperatureA);
    state.settled = remaining === 0;
  } else if (state.probeCapacity > 0 && (state.contact === 'a' || state.contact === 'b')) {
    stepFiniteProbe(state, dt);
  } else {
    const target = state.contact === 'a' ? state.temperatureA : state.temperatureB;
    state.probeTemperature = target + (state.probeTemperature - target) * Math.exp(-dt / responseTime);
    stabilizeProbe(state);
  }
  return true;
}
