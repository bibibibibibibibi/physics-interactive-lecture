import { rawPressure, criticalVolume } from './andrews-physics.js';

// The extrema bound the pressures with three distinct intersections. Keep a
// little clearance at both ends so that the two lobes are always distinguishable.
export function maxwellPressureRange(curve) {
  if (!curve.coexistence) return null;
  const pMin = Math.max(0, rawPressure(curve, curve.spinodals.liquid));
  const pMax = rawPressure(curve, curve.spinodals.vapor);
  const pad = 0.04 * (pMax - pMin);
  if (pad < 1e-10) return null;
  return { low: pMin + pad, high: pMax - pad, pMin, pMax };
}

function crossing(curve, pressure, lo, hi, rising) {
  for (let i = 0; i < 64; i++) {
    const mid = (lo + hi) / 2;
    if (mid === lo || mid === hi) break;
    if ((rawPressure(curve, mid) < pressure) === rising) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

// Four panels of eight-point Gaussian quadrature. Factoring the cubic by its
// three intersections preserves the tiny area between nearly critical curves.
const nodes = [.1834346424956498, .525532409916329, .7966664774136267, .9602898564975363];
const weights = [.362683783378362, .3137066458778873, .2223810344533745, .1012285362903763];
export function maxwellConstruction(curve, pressure) {
  const range = maxwellPressureRange(curve);
  if (!range || !(pressure > range.pMin && pressure < range.pMax)) return null;
  const spin = curve.spinodals;
  const left = crossing(curve, pressure, 1 / 3, spin.liquid, false);
  const middle = crossing(curve, pressure, spin.liquid, spin.vapor, true);
  let hi = Math.max(2 * spin.vapor, curve.coexistence.vapor);
  while (rawPressure(curve, hi) > pressure) hi *= 2;
  const right = crossing(curve, pressure, spin.vapor, hi, false);
  function difference(v) {
    return -3 * pressure * (v - left) * (v - middle) * (v - right) / ((3 * v - 1) * v * v);
  }
  function area(a, b) {
    const half = (b - a) / 8;
    let sum = 0;
    for (let panel = 0; panel < 4; panel++) {
      const center = a + (2 * panel + 1) * half;
      for (let i = 0; i < nodes.length; i++) {
        const offset = half * nodes[i];
        sum += weights[i] * (difference(center - offset) + difference(center + offset));
      }
    }
    // MPa · cm³/mol = J/mol.
    return Math.abs(sum * half * criticalVolume);
  }
  const below = area(left, middle), above = area(middle, right);
  return { left, middle, right, below, above };
}
