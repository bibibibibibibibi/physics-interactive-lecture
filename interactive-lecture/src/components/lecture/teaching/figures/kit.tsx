import type { ReactNode } from 'react'
import type { Exploration } from '../../explorations/types'

// The renderer and the drag target share the exact same inner graph bounds.
export const plotArea = { left: 130, width: 542, top: 69, height: 295 }
export const graphFraction = (x: number) => (x - plotArea.left) / plotArea.width
export const fraction = (model: Model, x: number) => (x - model.min) / (model.max - model.min)

export type Point = [number, number]
export type Picture = (x: number, model: Model, build: number) => ReactNode
export type Model = Exploration & {
  draw?: Picture
  stops?: number[]
  // In scene coordinates. A parameter such as an angle need not translate
  // horizontally with the pointer.
  drag?: (p: Point, previous: number, build?: number) => number
  // Some vector constructions and phase animations have no scalar y axis.
  sceneOnly?: boolean
  forwardOnly?: boolean
  tourSeconds?: number
  // A short, typeset relation under the controls, evaluated at the actual setting.
  reading?: (v: number, build: number) => string
  plotReading?: string
  presets?: [number, string][]
  format?: (v: number) => string
  // Momentarily hold important states even in forward time.
  pauseAt?: number[]
  controlsFrom?: number
  // Use a specific state when a teaching step calls attention to it.
  atBuild?: Record<number,number>
}
export const blue = '#1854c5', teal = '#007970', ink = '#132d4a', red = '#be4026', muted = '#516b89'
export const ice = '#e6effe', mint = '#d9f3ee', rule = '#bccfe4', gold = '#ac5e10', violet = '#754491'
export const { PI, sin, cos, abs, sqrt, exp, atan2, hypot, log, tan, asin, atan } = Math
export const deg = PI / 180
export const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x))
export function onGrid(d: Model, x: number) {
  // A pointer captured outside the drawing can cross zero even on a positive-only axis.
  if (!Number.isFinite(x)) return d.start
  if (x <= d.min) return d.min
  if (x >= d.max) return d.max
  const tick = (v: number) => Math.round((v-d.min)/d.step)
  const i = tick(x)
  // A node at L/3 and the decimal value returned by the range input
  // can differ by a few ulps. Keep the physical landmark on that tick.
  const anchor = [d.min,d.max,d.start,...(d.stops ?? []),...(d.marks ?? []),...(d.presets?.map(([v]) => v) ?? [])]
    .find(v => tick(v) === i && Math.abs(d.min + i*d.step - v) < d.step*1e-6)
  if (anchor !== undefined) return anchor
  const v = d.min + i*d.step
  return clamp(Math.abs(v) < d.step*1e-9 ? 0 : +v.toPrecision(12),d.min,d.max)
}

export function num(v: number, digits = 4) {
  if (Math.abs(v) < 1e-11) return '0'
  return String(+v.toPrecision(digits)).replace(/-/g, '−')
}
export function line(x: number, y: number, u: number, v: number, c = ink, w = 3, dash?: string) {
  return <line x1={x} y1={y} x2={u} y2={v} stroke={c} strokeWidth={w} strokeDasharray={dash} strokeLinecap="round" />
}
export function guide(x: number, y: number, u: number, v: number, c = muted) {
  return line(x,y,u,v,c,2.2,'8 9')
}
export function dot(x: number, y: number, r = 7, c = blue, stroke = 'white', w = 2.5) {
  return <circle cx={x} cy={y} r={r} fill={c} stroke={stroke} strokeWidth={w} />
}
export function ring(x: number, y: number, r: number, c = muted, fill = 'none', w = 3) {
  return <circle cx={x} cy={y} r={r} fill={fill} stroke={c} strokeWidth={w} />
}
export function rect(x: number, y: number, w: number, h: number, fill: string, c = 'none', r = 0, stroke = 3) {
  return <rect x={x} y={y} width={w} height={h} rx={r} fill={fill} stroke={c} strokeWidth={stroke}/>
}
export function poly(points: Point[], fill: string, stroke = 'none', w = 2) {
  return <polygon points={points.map(p => p.join(',')).join(' ')} fill={fill} stroke={stroke} strokeWidth={w} />
}
export function arrow(x: number, y: number, u: number, v: number, c = blue, w = 5, head = 19) {
  const len = hypot(u-x,v-y)
  if (len < .7) return null
  const a = (u-x)/len, b = (v-y)/len, l = Math.min(head, len*.68), h = l*.42
  return <g>{line(x,y,u-a*l*.7,v-b*l*.7,c,Math.min(w,l*.4))}
    {poly([[u,v],[u-a*l-b*h,v-b*l+a*h],[u-a*l+b*h,v-b*l-a*h]],c)}</g>
}
export function label(x: number, y: number, txt: ReactNode, c = ink, size = 27, anchor: 'start'|'middle'|'end' = 'middle', halo = true) {
  return <text x={x} y={y} fill={c} textAnchor={anchor} fontSize={size} fontWeight={550}
    stroke={halo ? 'white' : 'none'} strokeWidth={halo ? 6 : 0} strokeLinejoin="round" paintOrder="stroke">{txt}</text>
}
export function sym(x: number, y: number, txt: string, c = ink, size = 32) {
  return <g fontStyle="italic" fontFamily="KaTeX_Main, Times New Roman, serif">{label(x,y,txt,c,size)}</g>
}
export function path(d: string, c = blue, w = 4.5, fill = 'none', dash?: string) {
  return <path d={d} stroke={c} strokeWidth={w} fill={fill} strokeLinejoin="round" strokeLinecap="round" strokeDasharray={dash}/>
}
export function trace(fn: (t: number) => Point, a = 0, b = 1, count = 160) {
  return Array.from({length:count+1}, (_,i) => {
    const [x,y] = fn(a + (b-a)*i/count)
    return (i ? 'L' : 'M') + +x.toFixed(3) + ' ' + +y.toFixed(3)
  }).join(' ')
}
export function curve(fn: (t: number) => Point, a = 0, b = 1, c = blue, w = 4.5, count = 160) {
  return path(trace(fn, a, b, count), c, w)
}
export function arc(x: number, y: number, r: number, a: number, b: number, c = red, w = 3.5) {
  return curve(t => [x+r*cos(t), y-r*sin(t)], a, b, c, w, 80)
}
export function repeat(n: number, fn: (i: number) => ReactNode) {
  return Array.from({length:n}, (_,i) => <g key={i}>{fn(i)}</g>)
}
export function measure(x: number, u: number, y: number, text: string, c = muted, below = false) {
  const m=(x+u)/2
  return <g>{line(x,y-10,x,y+10,c,2)}{line(u,y-10,u,y+10,c,2)}
    {arrow(m,y,x,y,c,2,13)}{arrow(m,y,u,y,c,2,13)}{label(m,y+(below?35:-12),text,c,25)}</g>
}
export function cross(x: number, y: number, out = true, c = blue, r = 16) {
  const a = r*.65
  return <g>{ring(x,y,r,c,'white')}{out ? dot(x,y,r*.34,c,c,0)
    : <>{line(x-a,y-a,x+a,y+a,c,3)}{line(x-a,y+a,x+a,y-a,c,3)}</>}</g>
}
export function charge(x: number, y: number, sign = 1, r = 22) {
  const c = sign > 0 ? red : blue
  return <g>{dot(x,y,r,c)}{line(x-r*.48,y,x+r*.48,y,'white',r*.16)}
    {sign>0 && line(x,y-r*.48,x,y+r*.48,'white',r*.16)}</g>
}
export function wheel(x: number, y: number, r: number, angle: number, c = blue) {
  return <g>{ring(x,y,r,c,ice,5)}{repeat(6,i => line(x,y,x+r*cos(angle+i*PI/3),y-r*sin(angle+i*PI/3),c,2.5))}
    {dot(x,y,9,c)}{dot(x+r*cos(angle),y-r*sin(angle),10,red)}</g>
}
export function block(x: number, y: number, w: number, h: number, name: string, c = blue, fill = ice) {
  return <g>{rect(x-w/2,y-h/2,w,h,fill,c,6)}{label(x,y+9,name,c,26,'middle',false)}</g>
}
export function spring(a: number, b: number, y: number, count = 10, c = muted, h = 22) {
  return <g>{line(a,y,a+12,y,c)}{line(b-12,y,b,y,c)}
    {curve(t => [a+12+(b-a-24)*t-7*sin(2*PI*count*t),y+h*sin(2*PI*count*t)],0,1,c,3,400)}</g>
}
export function axis(x: number, y: number, x1: number, y1: number, titleX: string, titleY: string, x0 = x, y0 = y) {
  return <g>{arrow(x0,y,x1,y,muted,2.6,16)}{arrow(x,y0,x,y1,muted,2.6,16)}
    {label(x1,y+34,titleX,muted,25,'end')}{label(x-12,y1-10,titleY,muted,25,'start')}</g>
}
