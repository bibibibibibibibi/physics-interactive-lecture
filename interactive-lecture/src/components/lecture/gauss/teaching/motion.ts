// One control in the projected figure. Distances are in hundredths of the
// indicated reference length. Exact integer thresholds matter at d=R and r=R.
export interface PlotSelection { value: number; alternate: boolean }
export interface MotionSpec {
  page: number
  build: number
  label: string
  min: number
  max: number
  home: number
  tour: number[]
  enter?: number[]
  graph: boolean
  unit: string
}

export function motionFor(page: number, build: number): MotionSpec {
  const spec = (label: string, unit: string, min: number, max: number, home: number, tour: number[],
    enter?: number[], graph = false): MotionSpec => ({ page, build, label, unit, min, max, home, tour, enter, graph })
  switch (page) {
    case 1:
    case 17: {
      const last = page === 17 && build === 3
      return spec('移动正点电荷', 'd/R', 0, 200, last ? 50 : 200, last
        ? [100, 200, 100, 50] : [100, 50, 0, 100, 200], last ? [200, 100, 50] : undefined)
    }
    case 2:
      return spec('沿电场线移动 P 点', '沿场线', 0, 100, 26, [0, 50, 100, 26], build === 2 ? [8, 50, 92] : undefined)
    case 3:
      return spec('转动面元法线', 'θ', 0, 180, 60, [0, 90, 120, 180, 60], build === 2 ? [60, 90, 120, 60] : undefined)
    case 4:
      return spec('改变正方体的棱长', 'a/a₀', 52, 110, 100, [52, 110, 100])
    case 5:
      return spec('改变面元的朝向', 'θ', 0, 90, 60, [0, 60, 90, 60], build === 2 ? [0, 60] : undefined)
    case 6:
      return spec('移动右图的正电荷', 'd/R', 0, 200, 200, [0, 50, 100, 200], build === 3 ? [50, 100, 200] : undefined)
    case 7:
      return spec('改变高斯球半径', 'r/r₀', 100, 200, 100, [150, 200, 100], build === 3 ? [100, 200] : undefined)
    case 8:
      return spec('改变闭合面形状', '曲面形状', 0, 100, 91, [0, 100, 91], build === 2 || build === 3 ? [0, 91] : undefined)
    case 9:
      return spec('改变两电荷的间距', 'a/a₀', 70, 143, 100, [70, 143, 100], build === 3 ? [100, 143, 100] : undefined)
    case 10:
    case 11:
    case 12:
    case 16: {
      const shell = page === 10 || page === 12
      const plot = build === (page === 11 ? 6 : page === 12 ? 3 : 4)
      const outside = page === 11 ? 5 : page === 12 ? 2 : 3
      const start = page === 12 || page === 16 ? 12 : 0
      const home = plot ? 100 : build >= outside ? 145 : 62
      const enter = plot ? [0, 100, 200, 100] :
        build === outside ? [62, 100, 145] : undefined
      const tour = plot ? [0, 50, 100, 150, 200, home] : shell ? [45, 100, 113, 200, home] : [start, 50, 100, 200, home]
      return spec(plot ? '沿场强曲线移动读数点' : '调节高斯面半径', 'r/R', plot ? 0 : start, 200, home, tour, enter, plot)
    }
    case 13:
      return spec('改变高斯柱的高度', 'h/h₀', 58, 134, 100, [58, 134, 100], build === 3 ? [60, 134, 100] : undefined)
    case 14:
      return spec('改变两带电面的间距', 'd/d₀', 74, 131, 100, [74, 131, 100])
    case 15:
      return spec('改变右图中点电荷的偏心距', 'd/R', 0, 76, 57, [0, 30, 76, 57], build === 2 ? [0, 57] : undefined)
    default: throw new RangeError('Unknown Gauss slide ' + page)
  }
}

export const limit = (spec: MotionSpec, value: number) =>
  Math.min(spec.max, Math.max(spec.min, Math.round(value)))

// Modest magnetic stops make the mathematical boundaries reachable on a
// short touch slider. Keyboard arrows still change one unit at a time.
export function pointerStop(spec: MotionSpec, raw: number, touch: boolean) {
  const value = limit(spec, raw)
  const anchors = spec.unit === 'θ' ? [0, 30, 45, 60, 90, 120, 135, 150, 180] :
    ['d/R', 'r/R', 'r/r₀'].includes(spec.unit) ? [0, 50, 100, 150, 200] :
      spec.page === 2 ? [50] : [100]
  const tolerance = touch ? 4 : 2
  return anchors.find(a => a >= spec.min && a <= spec.max && Math.abs(a - value) <= tolerance) ?? value
}

export function quantity(spec: MotionSpec, v: number) {
  if (spec.unit === 'θ') return 'θ = ' + v + '°'
  if (spec.page === 8) return v === 0 ? '球面' : '非球面'
  if (spec.page === 2) return '沿场线'
  return spec.unit + ' = ' + (v / 100).toFixed(2)
}

// Animate the independent variable only. All geometry and measurements are
// evaluated from it on each frame, including a stop at a discontinuity.
export type Path = { from: number; to: number; start: number; duration: number; end: number }[]
export function trajectory(spec: MotionSpec, values: number[], quick = false) {
  const path: Path = []
  const stops = [values[0]]
  for (const destination of values.slice(1)) {
    const previous = stops.at(-1)!
    if (previous === destination) continue
    if ([1, 6, 10, 12, 17].includes(spec.page) && (previous - 100) * (destination - 100) < 0) stops.push(100)
    stops.push(destination)
  }
  let start = 0
  for (let i = 1; i < stops.length; i++) {
    const from = stops[i - 1], to = stops[i]
    const progress = Math.abs(from - to) / (spec.max - spec.min)
    const duration = quick && spec.graph ? 580 + 2070 * progress : (quick ? 350 : 540) + (quick ? 870 : 2450) * progress
    const hold = to === 100 && [1, 6, 10, 12, 17].includes(spec.page) ? 720 : quick ? 235 : 505
    const end = start + duration + hold
    path.push({ from, to, start, duration, end })
    start = end
  }
  return path
}
export function atTime(path: Path, t: number) {
  const leg = path.find(part => t < part.end)
  if (!leg) return path.at(-1)!.to
  const u = Math.max(0, Math.min(1, (t - leg.start) / leg.duration))
  return Math.round(leg.from + (leg.to - leg.from) * u * u * (3 - 2 * u))
}

export function plotBlocked() {
  return document.hidden || !!document.querySelector('dialog[open], .gt-slide[inert]')
}

// Both windows drive the same plot in the projector document.
export function plotShortcut(e: KeyboardEvent) {
  const key = e.key.toLowerCase()
  if (key !== 'm' && key !== 'r') return false
  if (plotBlocked()) return false
  const control = document.querySelector<HTMLButtonElement>(key === 'm' ? '[data-motion-toggle]' : '[data-motion-reset]')
  if (!control) return false
  if (!e.repeat) control.click()
  e.preventDefault()
  return true
}
