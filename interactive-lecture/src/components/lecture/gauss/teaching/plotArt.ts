import { gaussFigures } from '../illustrations.js'
import { limit, type MotionSpec } from './motion'

export const draw = gaussFigures()
const { g, circle, ellipse, arr, ball, line, txt, polar, blue, navy, warm, gray, teal } = draw
const lines = draw.dipole('linesOnly')
const tangent = draw.tangentPath
const tangentPath = '<path fill="none" stroke="' + blue + '" stroke-width="3.3" d="M' +
  tangent.map(p => p.map(n => n.toFixed(2)).join(' ')).join('L') + '"/>'

function fieldLine(progress: number) {
  const t = (0.17 + 0.66 * progress) * (tangent.length - 1)
  const i = Math.floor(t)
  const [x, y] = tangent[i].map((v, k) => v + (tangent[i + 1][k] - v) * (t - i))
  // At the selected location evaluate the actual superposed field, including
  // its sign. Interpolation is used only to locate P on the integrated line.
  const a = Math.hypot(x + 135, y) ** 3, b = Math.hypot(x - 135, y) ** 3
  const dx = (x + 135) / a - (x - 135) / b, dy = y / a - y / b
  const magnitude = Math.hypot(dx, dy)
  const ux = dx / magnitude, uy = dy / magnitude
  const arrow = line(x - 52 * ux, y - 52 * uy, x, y, teal, 2.5, '6 5') +
    arr(x, y, x + 74 * ux, y + 74 * uy, teal, 4.5, 16)
  return g(0, -25, '<g opacity=".46">' + lines + '</g>' + tangentPath +
    ball(-135, 0, 1, 24) + ball(135, 0, -1, 24) + arrow +
    circle(x, y, 7, teal, 'white', 3) + txt(x - 25 * uy, y + 27 * ux + 10, 'P', navy, 28, true) +
    txt(x + 65 * ux + 30 * uy, y + 65 * uy - 30 * ux, 'E', teal, 29, true))
}

function twoCharges(a: number, showField: boolean) {
  const radius = 135 * a
  let s = ellipse(0, 0, 239, 145, teal, '#6cbaaf0b', 3.6, '11 6')
  if (showField) {
    // Coulomb's field scales as a⁻². The dimensionless field-line solution
    // depends on x/a and y/a, while the Gaussian surface stays fixed.
    s += '<clipPath id="dipole-window"><rect x="-294" y="-218" width="588" height="436"/></clipPath>' +
      '<g clip-path="url(#dipole-window)">' + g(0, 0, lines, 'scale(' + a + ')') + '</g>'
    s += arr(0, 0, 33 / (a * a), 0, navy, 5.2, 15)
  } else {
    s += line(-radius, 0, radius, 0, gray, 1.8, '7 5')
    for (const sign of [-1, 1]) s += txt(sign * radius / 2, -14, 'a', gray, 27, true)
  }
  return g(0, -15, s + circle(0, 0, 6, navy, 'white', 2.6) +
    ball(-radius, 0, 1, 24) + ball(radius, 0, -1, 24))
}

function radialField(f: number, negative: boolean) {
  const r = 98 * f
  let s = draw.surface(r)
  for (let i = 0; i < 12; i++) {
    const a = Math.PI * i / 6
    s += arr(...polar(r, a), ...polar(r + (negative ? -65 : 65) / (f * f), a), blue, 3.7, 14)
  }
  const axis = -Math.PI * 0.415
  s += line(0, 0, ...polar(r, axis), navy, 2.4) + txt(r * 0.15 - 13, -r * 0.62, 'r', navy, 28, true)
  return s + ball(0, 0, negative ? -1 : 1, 23)
}

export function geometryFor(page: number) {
  return page === 10 ? 'shell' : page === 11 ? 'solid' : page === 12 ? 'pipe' : 'rod'
}

function graph(page: number, f: number, trace: boolean) {
  const shape = geometryFor(page)
  const shell = shape === 'shell' || shape === 'pipe'
  // The small cross-section shares the graph's sample radius. Mark the
  // charges on a shell only at R, and throughout a solid section.
  const R = 46
  let inset = circle(0, 0, R, warm, shell ? 'white' : '#fff0e9', 2.6)
  for (let j = 0; j < (shell ? 10 : 6); j++) {
    const [x, y] = polar(shell ? R : R * .66, 2 * Math.PI * j / (shell ? 10 : 6))
    inset += line(x - 4, y, x + 4, y, warm, 2) + line(x, y - 4, x, y + 4, warm, 2)
  }
  if (f > 0) {
    const [x, y] = polar(R * f, -.71)
    inset += circle(0, 0, R * f, teal, '#1e9e9513', 3.3, '7 4') +
      line(0, 0, x, y, teal, 3.1) + circle(x, y, 5, 'white', warm, 1.6)
  }
  inset += circle(0, 0, 3, navy, navy, 1)
  return draw.chart(shape, f, 'teaching', trace) + g(153, -156, inset)
}

export interface Artwork {
  box: string
  art: string
  name: string
}

export function plotArt(spec: MotionSpec, v: number, alternate: boolean, touched: boolean, trace = false): Artwork {
  const { page, build } = spec
  const f = v / 100
  const make = (name: string, box: string, art: string) => ({ name, box, art })
  if (spec.graph) {
    return make(geometryFor(page) + 'Graph', '-278 -266 565 473', graph(page, f, trace))
  }
  switch (page) {
    case 1:
    case 17:
      return make('point', '-290 -205 595 410', draw.externalPoint(build > 1, f))
    case 2: return make('dipole', '-310 -286 620 520', fieldLine(f))
    case 3: return make('flux', '-290 -269 580 507', draw.flux(v, build >= 2, false, true))
    case 4: return make('box', '-300 -283 600 510', draw.box(build >= 2 ? 2 : 1, false, f))
    case 5: return make('angle', '-303 -272 620 550', draw.angleCone(v, alternate ? 1 : 2, build >= 2))
    case 6: return make('sphere', '-282 -246 604 456', draw.chargePosition(f, true, true))
    case 7: return make('sphere', '-252 -239 504 478', radialField(f, alternate))
    case 8: return build < 3
      ? make('patch', '-257 -302 534 509', draw.closedShape(f, 'probe'))
      : make('pair', '-300 -252 595 461', draw.closedShape(f, 'pair'))
    case 9: return make('middle', '-309 -249 618 468', twoCharges(f, build >= 3))
    case 10:
    case 11: return make(page === 10 ? 'shell' : 'solid', '-270 -284 540 536',
      draw.sphereSection(page === 11, page === 11 && build === 1 && !touched ? 0 : f, false, true))
    case 12:
    case 16: return make(page === 16 ? 'rod' : 'cylinder', '-301 -245 602 488',
      draw.cylinder(page === 16, f, f > 0 && (build > 1 || touched) ? 'side' : 'question'))
    case 13: return make('sheet', '-305 -268 610 488', draw.pillbox(build >= 2 ? 3 : 1, (125 * f - 125) / 52))
    case 14: return make('plates', '-304 -284 608 512',
      draw.plates(build === 2 ? 2 : build === 3 ? 1 : 0, build === 2, 110 * f))
    case 15: return make('sphere', '-282 -246 604 456', draw.chargePosition(f, true, true))
    default: throw new RangeError('Unknown Gauss diagram')
  }
}

// A teacher may grab the edge of the disk or the normal itself. Grabbing
// the rim keeps the original angular offset instead of rotating by 90°.
export function diskGrab(page: number, x: number, y: number, alternate: boolean) {
  const dx = page === 3 ? x : x + 248 - (alternate ? 194 : 388)
  const dy = page === 3 ? -y - 11 : y + 111
  return { angle: Math.atan2(dy, dx) * 180 / Math.PI, radius: Math.hypot(dx, dy) }
}

// Pointer coordinates are in the SVG frame, independent of projector zoom,
// aspect-ratio letterboxing, page magnification, or device pixel density.
export function pointerValue(spec: MotionSpec, x: number, y: number, alternate: boolean) {
  if (spec.graph) return limit(spec, (x + 215) / 2.05)
  const parameter = () => {
    switch (spec.page) {
      case 1:
      case 17: return (x + 83) / 1.68
      case 2: {
        let nearest = 0, distance = Infinity
        tangent.forEach(([u, v], i) => {
          const d = (u - x) ** 2 + (v - y - 25) ** 2
          if (d < distance) { nearest = i; distance = d }
        })
        return 100 * (nearest / (tangent.length - 1) - 0.17) / 0.66
      }
      case 3:
      case 5: {
        const { angle } = diskGrab(spec.page, x, y, alternate)
        return angle < -90 ? spec.max : angle
      }
      case 4: return Math.max(Math.abs(x), Math.abs(y + 28)) / 1.32
      case 6:
      case 15: return (x + 29) / 1.63
      case 7: return Math.hypot(x, y) / 0.98
      case 8: return 50 + x / 4
      case 9: return Math.abs(x) / 1.35
      case 10:
      case 11: return Math.hypot(x, y + 16) / 1.19
      case 12:
      case 16: return Math.abs(y + 18) / 0.87
      case 13: return Math.abs(x) / 1.25
      case 14: return Math.abs(x) / 1.1
      default: return 0
    }
  }
  return limit(spec, parameter())
}
