import type { ReactNode } from 'react'
import type { WebQuiz } from '@/lib/weblec'

export type Check = {
  question: string
  options: [string, string, string]
  answer: 0 | 1 | 2
  reasons: [string, string, string]
}
export type Proof = [label: string, equation: string, argument: string]
export type Quantity = [name: string, unit: string]
export interface Experiment {
  // Numerical values are in the units printed on the instrument.
  input: Quantity
  range: [min: number, max: number, step: number]
  stops: [number, number, number]
  outputs: Quantity[]
  measure: (value: number) => number[]
  // A live substitution for the student's optional check after the derivation.
  check?: (value:number) => string
  draw: (value: number, reveal: boolean) => ReactNode
  // Inverse of the actual plot coordinate, not the width of its SVG.
  drag?: (x: number, y: number, old: number) => number
  format?: (value: number) => string
}
export interface Lesson {
  // Opening, measurement, argument, verification, transfer, discussion.
  // These are page numbers in the corresponding original recording.
  pages: [number, number, number, number, number, number]
  topic: string
  given: string
  predict: Check
  action: string
  proof: [Proof, Proof, Proof]
  transfer: Check
  watch: string
  fallback: string
  revisit: string
  lab: Experiment
}
export type Lessons = Record<string, Lesson>

export function asQuiz(c: Check, t = 0): WebQuiz {
  return { type: 'choice', t, q: c.question, options: c.options, answer: c.answer, feedbackPerOption: c.reasons }
}

export function snap(d: Pick<Experiment,'range'>, x: number) {
  const [lo, hi, step] = d.range
  return +Math.min(hi, Math.max(lo, lo + Math.round((x - lo) / step) * step)).toPrecision(12)
}
export function showValue(v: number, unit = '') {
  const n = Math.abs(v) < 1e-10 ? 0 : +v.toPrecision(5)
  return String(n).replaceAll('-', '−') + (unit ? ' ' + unit : '')
}
export function setting(d: Pick<Experiment,'format'|'input'>, value: number) {
  return d.format?.(value) ?? showValue(value, d.input[1])
}
export function readings(lab: Experiment, x: number) {
  return lab.measure(x).map((v, i) => showValue(v, lab.outputs[i][1]))
}
export function readingLine(d: Experiment, x: number) {
  return [d.input[0] + ' ' + setting(d,x), ...readings(d,x).map((v,i) => d.outputs[i][0]+' '+v)].join('　')
}

// The three board lines and the return to the prediction refer to different
// observations. These are indices in the same lab.stops used by the student.
type Stop = 0 | 1 | 2
const boardStops:Partial<Record<string,[Stop, Stop, Stop, Stop]>> = {
  sp1:[1,1,2,2],sp2:[0,1,2,2],sp3:[0,1,2,2],sp4:[2,0,2,0],
  sp5:[1,1,1,0],sp7:[1,2,2,2],sp8:[1,1,2,2],
  'td-c01-s01':[1,2,2,0],'td-c01-s02':[2,1,1,1],'td-c01-s03':[1,1,2,1],
  'td-c01-s04':[1,1,2,2],'td-c01-s06':[0,2,1,0],
  'td-c02-s01':[1,2,2,2],'td-c02-s02':[0,1,2,0],'td-c02-s03':[1,1,2,2],
  'td-c02-s04':[0,1,2,2],'td-c02-s05':[1,1,2,2],'td-c02-s06':[1,2,2,2],
  'td-c02-s07':[0,1,2,1],
  'td-c03-s01':[1,2,2,2],'td-c03-s02':[1,2,2,2],'td-c03-s03':[1,1,2,1],
  'td-c03-s04':[1,1,1,2],'td-c03-s05':[1,1,2,1],'td-c03-s06':[1,2,1,1],
  'td-c03-s07':[1,2,2,2],
  'td-c04-s02':[0,1,2,2],'td-c04-s03':[1,1,2,1],'td-c04-s05':[1,1,2,1],
  'td-c04-s06':[0,1,2,1],'td-c04-s07':[1,1,2,1],'td-c04-s08':[1,1,2,1],
  'td-c05-s01':[1,2,2,2],'td-c05-s02':[1,2,2,2],'td-c05-s03':[0,1,2,1],
  'td-c05-s05':[0,1,1,1],'td-c05-s06':[1,2,1,1],
  'td-c06-s01':[0,1,2,0],'td-c06-s02':[1,1,2,1],'td-c06-s03':[1,1,2,2],
  'td-c06-s04':[1,2,2,1],
}

// Both views return to the condition used by this line. 4 selects the
// lecturer's discussion after the three displayed calculations.
export function proofSetting(id:string,lab:Experiment,line:number) {
  if(id==='td-c06-s04'&&line===3)return .647
  return lab.stops[boardStops[id]?.[line-1]??1]
}
