// A closed sample of monatomic ideal gas. kPa · L = J, so pV = nRT in these units.
const nR = 0.25 * 8.31446261815324;
const heatCapacityV = 1.5 * nR;
const gammaMinusOne = 2 / 3;

export function energyBalance({ heat, work, deltaU }) {
  return heat - work - deltaU;
}

export function integrateProcessWork(start, mode, target, steps = 2000) {
  let area = 0;
  let previous = sampleProcess(start, mode, target, 0);
  for (let i = 1; i <= steps; i++) {
    const next = sampleProcess(start, mode, target, i / steps);
    area += (previous.pressure + next.pressure) * (next.volume - previous.volume) / 2;
    previous = next;
  }
  return area;
}

function gasState(volume, temperature) {
  return { volume, temperature, pressure: nR * temperature / volume, internalEnergy: heatCapacityV * temperature };
}

export function createInitialState() {
  return gasState(8, 300);
}

// target is the final temperature in K for an isochore, or volume in L otherwise.
// heat, work, and deltaU are for this stroke only. Work is positive for expansion.
export function sampleProcess(start, mode, target, fraction) {
  const { volume: initialVolume, temperature: initialTemperature } = start;
  if (![initialVolume, initialTemperature, target].every(value => Number.isFinite(value) && value > 0)) {
    throw new RangeError('Volume and temperature must be finite and positive.');
  }
  if (!Number.isFinite(fraction)) throw new RangeError('Process progress must be finite.');
  const progress = Math.max(0, Math.min(1, fraction));
  const deltaV = mode === 'isochoric' ? 0 : progress * (target - initialVolume);
  const volume = initialVolume + deltaV;
  let deltaT, work;
  switch (mode) {
    case 'isochoric':
      deltaT = progress * (target - initialTemperature);
      work = 0;
      break;
    case 'isobaric':
      deltaT = initialTemperature * deltaV / initialVolume;
      work = nR * initialTemperature * deltaV / initialVolume;
      break;
    case 'isothermal':
      deltaT = 0;
      work = nR * initialTemperature * Math.log1p(deltaV / initialVolume);
      break;
    case 'adiabatic':
      // TV^(γ−1) stays constant along a reversible adiabat.
      deltaT = initialTemperature * Math.expm1(-gammaMinusOne * Math.log1p(deltaV / initialVolume));
      work = -heatCapacityV * deltaT;
      break;
    default:
      throw new RangeError('Unknown thermodynamic process: ' + mode);
  }
  const deltaU = heatCapacityV * deltaT;
  return { ...gasState(volume, initialTemperature + deltaT), heat: deltaU + work, work, deltaU };
}
