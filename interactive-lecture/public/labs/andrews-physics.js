// CO₂ temperature and pressure scales from Span & Wagner (1996),
// https://doi.org/10.1063/1.555991 . The teaching EOS is van der Waals.
export const criticalTemperature = 30.9782; // °C
export const criticalPressure = 7.3773; // MPa
const criticalKelvin = 304.1282;
// van der Waals has Zc=3/8. 1 MPa cm³ = 1 J.
export const criticalVolume = (3 / 8) * 8.31446261815324 * criticalKelvin / criticalPressure; // cm³/mol

// Independent CO₂ vapour pressure correlation, Span & Wagner (1996), Eq. (3.13).
// This reference does not enter the van der Waals pressure or the computed liquid level.
export function referenceSaturation(celsius) {
  if (!Number.isFinite(celsius) || celsius < -56.558 || celsius > criticalTemperature) return null;
  const tau = (criticalTemperature - celsius) / criticalKelvin;
  const exponent = -7.0602087 * tau + 1.9391218 * tau ** 1.5 - 1.6463597 * tau ** 2 - 3.2995634 * tau ** 4;
  return criticalPressure * Math.exp(exponent / (1 - tau));
}

// v = Vm/Vc and tr = T/Tc. The return value is in MPa.
export function rawPressure({ tr }, v) {
  if (!Number.isFinite(v) || v <= 1 / 3) throw new RangeError('Reduced volume must exceed 1/3.');
  return criticalPressure * (8 * tr / (3 * v - 1) - 3 / (v * v));
}

// Lekner (1982), Eqs. 11–16, https://doi.org/10.1119/1.12877 .
// y = (1/2) ln[(vg−b)/(vl−b)] parametrizes the exact Maxwell equal-area construction.
function saturationAt(y) {
  const c = Math.cosh(y), s = Math.sinh(y);
  const y2 = y * y;
  // The numerator and denominator of f both start at order y³.
  const f = y < 0.04 ? 0.5 + y2 * (-1 / 20 + y2 * (19 / 8400 + y2 / 252000))
    : (y * c - s) / (s * c - y);
  const g = 1 + 2 * c * f + f * f;
  // Evaluate 1−tr directly near the critical point, where tr rounds to one.
  const deficit = y < 0.04 ? y2 * (1 / 9 + y2 * (-1 / 75 + y2 * 946 / 637875))
    : 1 - (27 / 4) * f * (c + f) / (g * g);
  return { deficit, liquid: (1 + Math.exp(-y) / f) / 3,
    vapor: (1 + Math.exp(y) / f) / 3, pressure: criticalPressure * 27 * f * f * (1 - f * f) / (g * g) };
}

function bisect(low, high, aboveRoot) {
  for (let i = 0; i < 64; i++) {
    const mid = (low + high) / 2;
    if (mid === low || mid === high) break;
    if (aboveRoot(mid)) high = mid;
    else low = mid;
  }
  return (low + high) / 2;
}

export function createIsotherm(celsius) {
  // The classroom apparatus operates at 5–50 °C. Below the CO₂ triple point
  // a liquid-vapour Maxwell solution would omit the stable solid phase.
  if (!Number.isFinite(celsius) || celsius <= -56.558) {
    throw new RangeError('The liquid–vapour model requires a temperature above the CO₂ triple point.');
  }
  const deficit = (criticalTemperature - celsius) / criticalKelvin;
  const tr = 1 - deficit;
  if (deficit <= 0) return { celsius, tr, coexistence: null, spinodals: null };

  let high = 1;
  while (saturationAt(high).deficit < deficit) high *= 2;
  const y = bisect(0, high, trial => saturationAt(trial).deficit > deficit);
  const { liquid, vapor, pressure } = saturationAt(y);
  // Sign of dp/dv. The expression in v−1 avoids cancellation near Tc.
  const slopeSign = v => 4 * deficit * v ** 3 - (v - 1) ** 2 * (4 * v - 1);
  const spinodals = { liquid: bisect(liquid, 1, v => slopeSign(v) > 0),
    vapor: bisect(1, vapor, v => slopeSign(v) < 0) };
  return { celsius, tr, coexistence: { liquid, vapor, pressure }, spinodals };
}

function atVolume(v, endpoint) {
  return Math.abs(v - endpoint) <= 32 * Number.EPSILON * Math.max(1, endpoint);
}

export function stateAt(curve, v) {
  const raw = rawPressure(curve, v);
  let pressure = raw, liquidMoleFraction = null, liquidVolumeFraction = null, phase;
  if (curve.coexistence) {
    const { liquid, vapor } = curve.coexistence;
    if (atVolume(v, vapor)) phase = 'dew';
    else if (atVolume(v, liquid)) phase = 'bubble';
    else if (v > vapor) phase = 'vapor';
    else if (v < liquid) phase = 'liquid';
    else phase = 'mixture';
    if (phase === 'vapor' || phase === 'dew') liquidMoleFraction = liquidVolumeFraction = 0;
    else if (phase === 'liquid' || phase === 'bubble') liquidMoleFraction = liquidVolumeFraction = 1;
    else {
      liquidMoleFraction = (vapor - v) / (vapor - liquid);
      liquidVolumeFraction = liquidMoleFraction * liquid / v;
    }
    if (phase !== 'liquid' && phase !== 'vapor') pressure = curve.coexistence.pressure;
  } else if (curve.celsius === criticalTemperature && atVolume(v, 1)) phase = 'critical';
  else if (curve.celsius > criticalTemperature && pressure > criticalPressure) phase = 'supercritical';
  else phase = 'fluid';
  return { v, pressure, rawPressure: raw, phase, liquidMoleFraction, liquidVolumeFraction };
}
