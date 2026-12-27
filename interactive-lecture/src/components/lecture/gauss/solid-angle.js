// The meridian containing OP and the normal faces the reader. Oblique
// projection preserves the angle in this plane and exposes the depth of dS.
const { sin, cos, PI, hypot, asin } = Math

export function solidAngleGeometry(degrees, distance) {
  const theta = (degrees * PI) / 180
  const c = degrees === 90 ? 0 : cos(theta)
  const s = sin(theta)
  const radius = 94 // The differential element is enlarged for display.
  const r = 194 * distance
  const depth = 0.42
  const reference = 96
  const rim = (u) => [r + radius * s * cos(u), -radius * c * cos(u), radius * sin(u)]
  const view = ([x, y, z]) => [x + depth * z, y]
  const onSphere = (point) => point.map((v) => (v * reference) / hypot(...point))
  // Tangency of a ray from O to the projected rim occurs when the
  // projected radius and the rim tangent are parallel.
  const alpha = -asin((depth * radius) / r)
  const beta = PI - alpha
  return {
    r,
    theta,
    radius,
    reference,
    c,
    s,
    alpha,
    beta,
    view,
    rim,
    onSphere,
    relative: c / (distance * distance),
  }
}
