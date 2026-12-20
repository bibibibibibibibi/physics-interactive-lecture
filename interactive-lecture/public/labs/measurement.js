// Small, deterministic measurement utilities shared by the teaching labs.
// Model values stay exact; only explicitly labelled instrument readings are
// quantised. Random measurement error belongs in a sampling action, not a render.
export function quantize(value, leastCount) {
  if (!(Number.isFinite(value) && Number.isFinite(leastCount) && leastCount > 0)) {
    throw new RangeError('A finite value and positive instrument least count are required');
  }
  return Math.round(value / leastCount) * leastCount;
}

export function rectangularUncertainty(leastCount) {
  if (!(leastCount > 0)) throw new RangeError('Least count must be positive');
  return leastCount / Math.sqrt(12);
}

export function sampleStatistics(count, sum, sumSquares) {
  if (!Number.isInteger(count) || count < 1) return { mean: 0, standardError: null, variance: null };
  const mean = sum / count;
  const variance = count > 1 ? Math.max(0, (sumSquares - count * mean * mean) / (count - 1)) : 0;
  return { mean, variance, standardError: count > 1 ? Math.sqrt(variance / count) : null };
}

export function withUncertainty(value, uncertainty, digits) {
  if (!(Number.isFinite(uncertainty) && uncertainty > 0)) return String(value);
  const places = digits ?? Math.min(8, Math.max(0, Math.ceil(-Math.log10(uncertainty))));
  return value.toFixed(places) + ' ± ' + uncertainty.toFixed(places);
}

export function poissonUncertainty(count) {
  return Number.isFinite(count) && count > 0 ? Math.sqrt(count) : 0;
}
