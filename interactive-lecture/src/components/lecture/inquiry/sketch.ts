import type { ReactNode } from 'react'
import type { Experiment } from './model'

// A quantitative diagram next to the derivation, distinct from the longer
// comparison experiment. Step is the ID in the original handout (often 0–4).
// Every drawing uses the same 720 × 502 coordinates as Picture and plot.
export interface Sketch extends Pick<Experiment,'input'|'range'|'format'> {
  drag?:(x:number,y:number,previous:number,step:number)=>number
  start:number
  at?:Partial<Record<number,number>>
  marks?:number[]
  draw:(x:number,step:number)=>ReactNode
  read:(x:number,step:number)=>string
}
export type Sketches=Record<string,Sketch>

// A press takes the diagram to one physical landmark, where it stops for
// discussion. Moving the slider freely never skips an intermediate tick.
export function nextMark(d:Sketch,v:number) {
  const [lo,hi,tick]=d.range
  const stops=d.marks?.length ? d.marks : [lo,d.start,hi]
  const i=stops.findIndex(x=>Math.abs(x-v)<tick/100)
  if(i<0)return v<hi ? Math.min(...stops.filter(x=>x>v),hi) : stops[0]
  for(let n=1;n<=stops.length;n++){
    const x=stops[(i+n)%stops.length]
    if(Math.abs(x-v)>tick/100)return x
  }
  return v===lo?hi:lo
}
