import { explorations } from '../explorations'
import type { Instrument } from '../kinematics/instruments'
import { type Model, num, graphFraction, onGrid } from '../teaching/figures/kit'
import { propagation } from '../teaching/figures/propagation'
import { interference } from '../teaching/figures/interference'
import { diffraction } from '../teaching/figures/diffraction'
import { polarization } from '../teaching/figures/polarization'
import { kinetic } from '../teaching/figures/kinetic'
import { induction } from '../teaching/figures/induction'
import { Graph } from '../teaching/Graph'
import { experiments } from './experiments'
import { sequence } from './sequence'

const apparatus:Record<string,Partial<Model>>={...propagation,...interference,...diffraction,...polarization,...kinetic,planeWave:induction.planeWave,...experiments}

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
  // Counts have no intermediate physical state, including frames between two cues.
  if(['freePath','intervals','wander','fluctuation','pressureSamples','activeModes','maxwellBins','stackPower','missingThird'].includes(key))d.discrete=true
  const stops=d.stops??[d.min,d.start,d.max]
  // A full turn and zero often give identical pictures. Offer intermediate
  // states (or a pair of measured values) beside the continuous control.
  const landmarks:Record<string,number[]>={
    'kin10-1':[10,20,40], 'kin10-2':[0,.5,1,2], 'kin10-3':[0,45,90,270],
    'kin10-4':[0,.5,1], 'kin10-5':[0,1/6,1/3,.5], 'kin10-6':[0,10,100],
    'opt11-1':[0,90,180], 'opt11-2':[0,.9,1.3], 'opt11-3':[0,100,200],
    'opt11-4':[1,4,9], 'opt11-5':[.2,1,4], 'opt11-6':[0,1,2],
    'opt11-7':[5,13.8,25], 'opt11-8':[0,2,3,6], 'opt11-9':[0,45,90],
    'opt11-10':[0,45,56.3,75], 'opt11-11':[0,45,90], 'opt11-12':[0,.25,.5,1],
    'opt11-13':[0,45,90], 'opt11-14':[12,20,60],
    'kin12-1':[2,4], 'kin12-2':[0,4,5,6], 'kin12-3':[100,200,400],
    'kin12-4':[150,300,600], 'kin12-5':[0,20,50], 'kin12-6':[1,2,3],
    'kin12-7':[0,5.1,6.1], 'kin12-8':[10,50,100], 'kin12-9':[1,2,4],
    'kin12-10':[.8,1,1.2],
  }
  const focus=landmarks[key]??(stops.length<=4?stops:[stops[0],stops[1],stops[Math.floor(stops.length/2)],stops.at(-1)!])
  const format=(v:number)=>d.format?.(v)??num(v,4)
  const caption=(v:number)=>d.x+'　'+format(v)
  const graph=tag==='plot'
  const paint=(value:number,step:number)=>{
    const v=d.discrete ? onGrid(d,value) : +value.toPrecision(6)
    return graph?<Graph model={d} value={v}/>:d.draw!(v,d,step)
  }
  const reading=(v:number,step:number)=>{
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

export const waveopticsModels:Record<string,Instrument[]>={}
export const waveExperiments:Record<string,Instrument>={}
for(const [id,pages] of Object.entries(sequence)){
  waveopticsModels[id]=pages.map(([spec,prompt],i)=>{
    const model=instrument(id,spec,prompt)
    waveExperiments[id+'.'+(i+1)]=model
    return model
  })
}
