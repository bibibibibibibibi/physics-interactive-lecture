/** Coordinates in the slide plane, with positive y pointing down. */
type Point = [number, number]

/** 1-1. Use a single trajectory for the point, tangent and exact Bézier arc.
 *  The input vertical velocity is the upward launch speed. */
export function projectile(origin: Point, vx: number, vy: number, g: number) {
  const point = (t: number): Point => [origin[0] + vx * t, origin[1] - vy * t + g * t * t / 2]
  const velocity = (t: number): Point => [vx, g * t - vy]
  const path = (t: number) => `M ${origin} Q ${origin[0] + vx * t / 2} ${origin[1] - vy * t / 2} ${point(t)}`
  return { point, velocity, path, flight: 2 * vy / g }
}

/** 3-6 and 4-7. Equal time intervals sweep equal volumes in a circular tube. */
export function downstreamLength(length: number, radius1: number, radius2: number) {
  return length * (radius1 / radius2) ** 2
}

/** 11-2. At the illustrated upper fringe, S₂P is longer. Intersect it
 *  with the circle centred at P through S₁ before taking any far-field limit. */
export function doubleSlitPaths(near: Point, far: Point, p: Point) {
  const radius = Math.hypot(near[0] - p[0], near[1] - p[1])
  const ratio = radius / Math.hypot(far[0] - p[0], far[1] - p[1])
  const cut: Point = [p[0] + (far[0] - p[0]) * ratio, p[1] + (far[1] - p[1]) * ratio]
  return { radius, cut }
}

/** 11-5. The thin lens sends parallel incident rays to a single point
 *  in its rear focal plane. The ray through the optical centre is straight. */
export function diffractionBundle(axis: number, slit: number, lens: number, focalLength: number, slope: number) {
  const offset = (lens - slit) * slope
  const focus: Point = [lens + focalLength, axis + focalLength * slope]
  const rays = [offset, 0, -offset].map(height => ({
    incident: axis + height,
    atLens: axis + height + offset,
  }))
  return { rays, focus }
}
