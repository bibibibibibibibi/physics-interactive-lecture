// SI units. Each exposure follows particles already transmitted by slit B.
import { poissonUncertainty } from './measurement.js';
export const TRIALS = 10000;
const GAS_CONSTANT = 8.314462618;
const TL_MOLAR_MASS = 0.20438;
const DISC_SPACING = 0.20;
const SLIT_OFFSET = 2 * Math.PI / 180;
const SLIT_WIDTH = 0.16 * Math.PI / 180;

export function mostProbableSpeed(temperature) {
  return Math.sqrt(2 * GAS_CONSTANT * temperature / TL_MOLAR_MASS);
}

export function selectedSpeed(rpm) {
  return (2 * Math.PI * rpm / 60) * DISC_SPACING / SLIT_OFFSET;
}

export function bandwidth(rpm) {
  // Area under the main-band transmission versus speed. Equal slits give
  // a triangular overlap versus phase error δ = ωL/v − θ, not versus v.
  const ratio = SLIT_WIDTH / SLIT_OFFSET;
  return selectedSpeed(rpm) * -Math.log1p(-ratio * ratio) / ratio;
}

export function maxwellDensity(speed, temperature) {
  if (speed <= 0 || temperature <= 0) return 0;
  const peakSpeed = mostProbableSpeed(temperature);
  const x = speed / peakSpeed;
  return 4 * x * x * Math.exp(-x * x) / (Math.sqrt(Math.PI) * peakSpeed);
}

export function sampleCount(rpm, temperature, random = Math.random) {
  if (rpm <= 0 || temperature <= 0) return 0;
  const peakSpeed = mostProbableSpeed(temperature);
  const angularFlightFactor = selectedSpeed(rpm) * SLIT_OFFSET;
  let count = 0;
  for (let particle = 0; particle < TRIALS; particle++) {
    // Effusion weights the reservoir Maxwell density by speed. In the beam,
    // (v/v_peak)^2 therefore has a Gamma(2,1) law, the sum of two exponentials.
    const energy = -Math.log1p(-random()) - Math.log1p(-random());
    const speed = peakSpeed * Math.sqrt(energy);
    const entryPhase = (random() - 0.5) * SLIT_WIDTH;
    const exitPhase = entryPhase + angularFlightFactor / speed - SLIT_OFFSET;
    if (Math.abs(exitPhase) <= SLIT_WIDTH / 2) count++;
  }
  return count;
}

export function correctedDensity(count, shots, rpm, temperature) {
  if (shots <= 0 || rpm <= 0 || temperature <= 0) return 0;
  const meanSpeed = 2 * mostProbableSpeed(temperature) / Math.sqrt(Math.PI);
  const beamDensity = count / (shots * TRIALS * bandwidth(rpm));
  // Centre-speed estimate within the finite transmission band.
  return beamDensity * meanSpeed / selectedSpeed(rpm);
}

export function densityUncertainty(count, shots, rpm, temperature) {
  return correctedDensity(poissonUncertainty(count), shots, rpm, temperature);
}
