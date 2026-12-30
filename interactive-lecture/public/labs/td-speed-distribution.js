// The 3D beam and the Week 12 graph use the same normalization and units.
export const R = 8.31446261815324;
const sqrtPi = Math.sqrt(Math.PI);

export function speedDensities(v, peak) {
  if (v < 0) return { gas: 0, beam: 0 };
  const u = v / peak;
  const factor = u * u * Math.exp(-u * u) / peak;
  return { gas: 4 * factor / sqrtPi, beam: 2 * u * factor };
}

export function speedBand(peak, low, high) {
  if (![peak, low, high].every(Number.isFinite) || !(peak > 0 && low >= 0 && high > low))
    throw new RangeError('速率范围无效。');
  const steps = Math.max(64, 2 * Math.ceil(48 * (high - low) / peak));
  let gasBand = 0, beamBand = 0, moment = 0;
  for (let i = 0; i <= steps; i++) {
    const v = low + i * (high - low) / steps;
    const { gas, beam } = speedDensities(v, peak);
    const weight = (i === 0 || i === steps ? 1 : i % 2 ? 4 : 2) * (high - low) / (3 * steps);
    gasBand += gas * weight;
    beamBand += beam * weight;
    moment += v * gas * weight;
  }
  return { gasBand, beamBand, moment, conditional: gasBand > 0 ? moment / gasBand : null };
}
