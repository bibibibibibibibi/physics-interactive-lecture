export const setups = {
  same: { initialA: 36, initialB: 36 },
  different: { initialA: 50, initialB: 26 },
};

// Two insulated, internally uniform samples. C is the ideal limit of a small
// thermometer with negligible back-action and a finite response time.
export const heatCapacityA = 75;
export const heatCapacityB = 150;
const conductance = 26; // W/K
const responseTime = 0.65; // s
const resolution = 0.035; // within the 0.1 °C display resolution
const totalCapacity = heatCapacityA + heatCapacityB;

export function createZerothState(temperatureA, temperatureB) {
  return {
    temperatureA, temperatureB, probeTemperature: 22,
    contact: 'none', settled: true, time: 0, readingA: null, readingB: null,
    heatFlow: 0, contactStartedFlow: 0, transfer: 0,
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
  state.settled = contact === 'none' || (!positioning && contact === 'ab' && difference === 0);
  if (!positioning && (contact === 'a' || contact === 'b')) stabilizeProbe(state);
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
  } else {
    const target = state.contact === 'a' ? state.temperatureA : state.temperatureB;
    state.probeTemperature = target + (state.probeTemperature - target) * Math.exp(-dt / responseTime);
    stabilizeProbe(state);
  }
  return true;
}
