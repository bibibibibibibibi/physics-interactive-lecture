import { explorations } from '../explorations'
import type { Instrument } from '../kinematics/instruments'
import { type Model, num, graphFraction, onGrid } from '../teaching/figures/kit'
import { vectors } from '../teaching/figures/vectors'
import { rotation } from '../teaching/figures/rotation'
import { particles } from '../teaching/figures/particles'
import { Graph } from '../teaching/Graph'
import { experiments } from './experiments'
import { sequence } from './sequence'

const apparatus:Record<string,Partial<Model>>={...vectors,...rotation,...particles,...experiments}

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
  // 0.045c already exceeds the tighter 0.1% error budget. Allow the cursor
  // to stop on the admissible side of both momentum thresholds.
  if(id==='kin4-9'&&tag==='plot'){
    d.step=.0001
    d.stops=[.01,.0447,.1,.141,.2,.4]
    d.presets=[.0447,.1,.141,.2].map(v=>[v,String(v)])
  }
  const stops=d.stops??[d.min,d.start,d.max]
  const focus=(stops.length<=4?stops:[stops[0],stops[1],stops[Math.floor(stops.length/2)],stops.at(-1)!])
  const format=(v:number)=>d.format?.(v)??num(v,4)
  const caption=(v:number)=>d.x+'　'+format(v)
  const graph=tag==='plot'
  const paint=(value:number,step:number)=>{
    const v=d.discrete ? onGrid(d,value) : +value.toPrecision(6)
    return graph?<Graph model={d} value={v}/>:d.draw!(v,d,step)
  }
  const reading=(v:number,step:number)=>{
    if(graph&&d.plotReading)return d.plotReading+'　'+d.y+' '+num(d.fn(v),4)
    if(d.reading)return d.reading(v,step)
    if(!d.y||d.sceneOnly)return caption(v)
    if(d.compare&&d.legend)return d.legend[0]+' '+num(d.fn(v),4)+'　'+d.legend[1]+' '+num(d.compare(v),4)
    return d.y+'　'+num(d.fn(v),4)
  }
  const drag=graph?([x]:[number,number])=>d.min+graphFraction(x)*(d.max-d.min):d.drag
  return {...d,action:graph?'移动游标':'调节实验',question:prompt,caption,reading,paint,drag,
    stops,format,pauseAt:d.pauseAt??stops,forwardOnly:d.forwardOnly??true,
    presets:d.presets??[...new Set(focus)].map(v=>[v,format(v)]),
    draw:(v,_,s)=>paint(onGrid(d,v),s),sceneOnly:graph||d.sceneOnly,
  }
}

export const foundationsModels:Record<string,Instrument[]>={}
export const foundationExperiments:Record<string,Instrument>={}
for(const [id,pages] of Object.entries(sequence)){
  foundationsModels[id]=pages.map(([spec,prompt],i)=>{
    const model=instrument(id,spec,prompt)
    foundationExperiments[id+'.'+(i+1)]=model
    return model
  })
}
