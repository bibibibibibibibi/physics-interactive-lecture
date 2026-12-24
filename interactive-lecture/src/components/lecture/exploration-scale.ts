import type { Exploration } from './explorations/types'

/** Values on a decimal grid, without residues like 0.30000000004. */
function multiples(min: number, max: number, interval: number) {
  const first = Math.ceil(min / interval - 1e-9)
  const last = Math.floor(max / interval + 1e-9)
  return Array.from({ length: last - first + 1 }, (_, i) => Number(((first + i) * interval).toPrecision(12)))
}

/** Aim for four intervals with enough room for 31 px labels. Prefer short,
 * round numbers that cover the plotted range, including zero where relevant. */
export function axisTicks(min: number, max: number, axis: 'x' | 'y' | 'discrete' = 'y') {
  if (min === max) return [min]
  const span = max - min
  const unit = 10 ** Math.floor(Math.log10(span / 4))
  const minStep = span / (axis === 'y' ? 5.95 : 6.1)
  const options = [1, 2, 2.5, 3, 4, 5, 10]
    .map((n) => n * unit)
    .filter((step) => step >= minStep - 1e-10 && (axis !== 'discrete' || Number.isInteger(step)))
  const score = (step: number) => {
    const count = multiples(min, max, step).length
    const edge = (v: number) => Math.abs(v / step - Math.round(v / step))
    return Math.abs(count - 5) + edge(min) + edge(max) + (step === 3 * unit ? 0.2 : 0)
  }
  const best = options.reduce((a, b) => (score(a) < score(b) ? a : b), options[0] ?? 1)
  return multiples(min, max, best)
}

export function xTicks({
  min,
  max,
  step,
  discrete,
  x,
  marks,
}: Pick<Exploration, 'min' | 'max' | 'step' | 'discrete' | 'x' | 'marks'>) {
  if (marks) return marks
  if (discrete && (max - min) / step <= 12) return multiples(min, max, step)
  if (x.endsWith('°')) {
    const span = max - min
    if (span === 60 || span === 90) return multiples(min, max, 15)
    if (span === 180) return multiples(min, max, 30)
    if (span === 240) return multiples(min, max, 45)
    if (span === 360) return multiples(min, max, 90)
  }
  return axisTicks(min, max, discrete ? 'discrete' : 'x')
}

// If the curve stops just short of a round value, keep that tick visible.
// The input domain, measurements, sampled values and explicit bounds stay exact.
export function yScale(min: number, max: number, fixed = false) {
  const pad = fixed ? 0 : (max - min) * 0.055
  const labels = axisTicks(min === 0 ? min : min - pad, max === 0 ? max : max + pad)
  return { low: Math.min(min, labels[0]), high: Math.max(max, labels.at(-1)!), labels }
}
