/** Projection-ready geometry, also used by the recorded lesson. */
export function gaussFigures(): {
  defs: string
  externalPoint(reveal: boolean, distance?: number): string
  chargePosition(position: number, show?: boolean, directionsOnly?: boolean): string
  tangentPath: [number, number][]
  dipole(mode: 'linesOnly' | 'question' | 'start' | 'tangent' | 'closed' | 'midpoint', fraction?: number): string
  flux(degrees: number, projection?: boolean, curved?: boolean, teaching?: boolean): string
  box(stage: number, reverse?: boolean, side?: number): string
  angleCone(degrees: number, distance: number, projection?: boolean): string
  closedShape(distortion: number, mode: 'probe' | 'patch' | 'pair' | 'inside'): string
  chart(kind: 'shell' | 'solid' | 'rod' | 'pipe', ratio: number, style?: 'teaching', trace?: boolean): string
  sphereSection(solid: boolean, ratio: number, atCenter?: boolean, teaching?: boolean): string
  cylinder(solid: boolean, ratio: number, emphasis?: 'question' | 'side' | 'caps'): string
  pillbox(stage: number, height: number): string
  plates(stage: number, showMiddleOnly?: boolean, gap?: number): string
  g(x: number, y: number, child: string, transform?: string): string
  surface(radius: number): string
  circle(x: number, y: number, radius: number, color: string, fill: string, width?: number, dash?: string): string
  ellipse(x: number, y: number, rx: number, ry: number, color: string, fill: string, width?: number, dash?: string): string
  arr(x: number, y: number, x1: number, y1: number, color?: string, width?: number, tip?: number): string
  line(x: number, y: number, x1: number, y1: number, color?: string, width?: number, dash?: string): string
  txt(x: number, y: number, text: string, color?: string, size?: number, math?: boolean, align?: string): string
  ball(x: number, y: number, sign?: number, radius?: number): string
  polar(r: number, angle: number): [number, number]
  navy: string
  blue: string
  gray: string
  teal: string
  warm: string
}
export function makeIllustrations(svg: SVGSVGElement): (
  page: number, block: number, phase: number, phrase: number, manual?: number | null, distance?: number
) => void
