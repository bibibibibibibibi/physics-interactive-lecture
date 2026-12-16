import { stateAt } from './andrews-physics.js';

// Preserve disconnected strokes after a jump. If a user makes many isolated
// strokes, retire the oldest one instead of joining unvisited volumes.
const maxIntervals = 48;
const pressureTolerance = 0.005; // MPa

function sampleInterval(curve, lo, hi) {
  const points = [[lo, stateAt(curve, lo).pressure]];
  const sat = curve.coexistence;
  const corners = sat ? [sat.liquid, sat.vapor] : [1];
  function appendTo(v1, p1, depth) {
    const [v0, p0] = points.at(-1);
    if (depth < 10 && !(sat && v0 >= sat.liquid && v1 <= sat.vapor)) {
      const mid = (v0 + v1) / 2;
      const pm = stateAt(curve, mid).pressure;
      // Limit the span as well as the interpolation error. The midpoint test
      // alone can miss an inflection on a near-critical single-phase curve.
      if (v1 > 1.12 * v0 || Math.abs(pm - (p0 + p1) / 2) > pressureTolerance) {
        appendTo(mid, pm, depth + 1);
        appendTo(v1, p1, depth + 1);
        return;
      }
    }
    points.push([v1, p1]);
  }
  for (const v of corners) {
    if (lo < v && v < hi) appendTo(v, stateAt(curve, v).pressure, 0);
  }
  appendTo(hi, stateAt(curve, hi).pressure, 0);
  return points;
}

export function createStrokeTrace() {
  let isotherm = null;
  let intervals = [];
  let revision = 0;
  let snapshot;

  function reset(curve) {
    isotherm = curve;
    intervals = [];
    revision++;
  }
  function seek(curve) {
    // The chart's live cursor represents a stationary sample, even after a
    // jump. Ink is added only by an explicit travel(fromV, toV).
    if (curve.celsius !== isotherm?.celsius) reset(curve);
  }
  function travel(curve, fromV, toV) {
    seek(curve);
    if (fromV === toV) return;
    let lo = Math.min(fromV, toV), hi = Math.max(fromV, toV);
    if (!Number.isFinite(lo) || !Number.isFinite(hi) || lo <= 1/3) return;
    if (intervals.some(span => lo >= span.lo && hi <= span.hi)) return;
    intervals = intervals.filter(span => {
      if (hi < span.lo || lo > span.hi) return true;
      lo = Math.min(lo, span.lo);
      hi = Math.max(hi, span.hi);
      return false;
    });
    intervals.push({ lo, hi });
    if (intervals.length > maxIntervals) intervals.shift();
    revision++;
  }
  function sample() {
    if (snapshot?.revision !== revision) {
      const segments = intervals.map(({lo, hi}) => sampleInterval(isotherm, lo, hi));
      snapshot = { celsius: isotherm?.celsius ?? null, segments, revision };
    }
    return snapshot;
  }
  return { reset, travel, seek, sample };
}
