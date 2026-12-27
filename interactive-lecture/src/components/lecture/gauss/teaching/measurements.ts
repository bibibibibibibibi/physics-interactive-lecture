// For d > R a cone from +q tangent to the Gaussian sphere has sin α=R/d.
// The fraction of directions crossing the sphere is (1−cos α)/2. Each
// contributing ray enters once and leaves once. Units of flux are q/ε₀.
export function normalizedFlux(distance: number) {
  if (distance === 1) return null
  if (distance < 1) return { inward: 0, outward: 1, net: 1 }
  const intercepted = (1 - Math.sqrt(1 - 1 / distance ** 2)) / 2
  return { inward: -intercepted, outward: intercepted, net: 0 }
}

export function fieldRatio(kind: 'solid' | 'shell' | 'rod' | 'pipe', r: number) {
  const shell = kind === 'shell' || kind === 'pipe'
  if (shell && r === 1) return null
  if (r < 1) return shell ? 0 : r
  return kind === 'rod' || kind === 'pipe' ? 1 / r : 1 / r ** 2
}

export function projectedFraction(degrees: number, distance = 1) {
  return (degrees === 90 ? 0 : Math.cos(degrees * Math.PI / 180)) / distance ** 2
}
