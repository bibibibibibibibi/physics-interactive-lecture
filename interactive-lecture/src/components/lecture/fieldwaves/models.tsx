import { explorations } from '../explorations'
import type { Instrument } from '../kinematics/instruments'
import { type Model, num, graphFraction, onGrid } from '../teaching/figures/kit'
import { magnetic } from '../teaching/figures/magnetic'
import { induction } from '../teaching/figures/induction'
import { oscillations } from '../teaching/figures/oscillations'
import { Graph } from '../teaching/Graph'
import { experiments } from './experiments'
import { sequence } from './sequence'

const apparatus:Record<string,Partial<Model>>={...magnetic,...induction,...oscillations,...experiments}

// The same model supports continuous playback, direct manipulation and a
// teacher's manual step. A plot opens on the measured quantity, not a new fit.
function instrument(id:string, spec:string, prompt:string):Instrument {
  const [tag,initial]=spec.split(':')
  const key=tag==='lab'||tag==='plot'?id:tag
  const def=apparatus[key]
  if (!def?.draw) throw Error('Missing experiment '+spec+' in '+id)
  const source=key in explorations ? explorations[key] : undefined
  const d:Model={
    min:0,max:1,start:0,step:.01,fn:v=>v,x:'',y:'',instruction:'',question:'',model:'',explain:'',
    sceneOnly:!source&&!def.fn, ...source,...def,
  }
  if(initial!==undefined)d.start=Number(initial)
  // Include the quarter-quadrant stops in the in-phase and anti-phase demonstrations.
  if(key==='compose')d.step=1
  const stops=d.stops??[d.min,d.start,d.max]
  const format=(v:number)=>d.format?.(v)??num(v,4)
  const caption=(v:number)=>d.x+'　'+format(v)
  const graph=tag==='plot'
  const paint=(v:number,step:number)=>graph?<Graph model={d} value={v}/>:d.draw!(v,d,step)
  const reading=(v:number,step:number)=>{
    if(d.reading)return d.reading(v,step)
    if(!d.y||d.sceneOnly)return caption(v)
    if(d.compare&&d.legend)return d.legend[0]+' '+num(d.fn(v),4)+'　'+d.legend[1]+' '+num(d.compare(v),4)
    return d.y+'　'+num(d.fn(v),4)
  }
  const drag=graph?([x]:[number,number])=>d.min+graphFraction(x)*(d.max-d.min):d.drag
  return {...d,action:graph?'移动游标':'调节实验',question:prompt,caption,reading,paint,drag,
    stops,format,pauseAt:d.pauseAt??stops,forwardOnly:d.forwardOnly??true,
    presets:d.presets??[...new Set([d.min,d.start,d.max])].map(v=>[v,format(v)]),
    draw:(v,_,s)=>paint(onGrid(d,v),s),sceneOnly:graph||d.sceneOnly,
  }
}

export const fieldwavesModels:Record<string,Instrument[]>={}
export const classroomExperiments:Record<string,Instrument>={}
for(const [id,pages] of Object.entries(sequence)){
  fieldwavesModels[id]=pages.map(([spec,prompt],i)=>{
    const model=instrument(id,spec,prompt)
    classroomExperiments[id+'.'+(i+1)]=model
    return model
  })
}
