import { foundationExperiments } from '../../foundations/models'
import { modernExperiments } from '../../heatmodern/models'
import { waveExperiments } from '../../waveoptics/models'
import { classroomExperiments } from '../../fieldwaves/models'
import { chapterSixModels } from '../../matter/models'
import { chapterFiveModels } from '../../electric/models'
import { chapterThreeModels } from '../../conservation/models'
import { chapterTwoModels } from '../../dynamics/models'
import { chapterOneModels } from '../../kinematics/models'
import { explorations } from '../../explorations'
import { kinematics } from './kinematics'
import { dynamics } from './dynamics'
import { momentum } from './momentum'
import { rotation } from './rotation'
import { electrostatic } from './electrostatic'
import { matter } from './matter'
import { magnetic } from './magnetic'
import { induction } from './induction'
import { oscillations } from './oscillations'
import { propagation } from './propagation'
import { interference } from './interference'
import { diffraction } from './diffraction'
import { polarization } from './polarization'
import { kinetic } from './kinetic'
import { harmonic } from '../../harmonic/art'
import { heat } from './heat'
import { relativity } from './relativity'
import { quantum } from './quantum'
import { particles } from './particles'
import type { Model } from './kit'

const sources: Record<string, Partial<Model>> = {
  ...kinematics,
  ...particles,
  ...quantum,
  ...relativity,
  ...heat,
  ...harmonic,
  ...chapterOneModels,
  ...kinetic,
  ...polarization,
  ...diffraction,
  ...interference,
  ...propagation,
  ...oscillations,
  ...induction,
  ...magnetic,
  ...matter,
  ...electrostatic,
  ...rotation,
  ...momentum,
  ...dynamics,
  ...chapterTwoModels,
  ...chapterThreeModels,
  ...chapterFiveModels,
  ...chapterSixModels,
  ...foundationExperiments,
  ...modernExperiments,
  ...waveExperiments,
  ...classroomExperiments,
}
const instruments = new Map<string,Model>()

export function modelFor(course: string, name: string): Model {
  const [base, value] = name.split(':')
  if (value !== undefined) {
    const tag = course + ':' + name
    const original = modelFor(course,base)
    if (!instruments.has(tag)) instruments.set(tag,{...original,start:Number(value)})
    return instruments.get(tag)!
  }
  const main = name === 'lab' || name === 'plot'
  const key = main ? course : name
  const ready = instruments.get(key)
  if (ready) return ready
  const def = sources[key]
  const source = main ? explorations[course] : undefined
  if (!def && !source) throw Error('Missing instrument: '+key)
  const model: Model = {
    x:'',y:'',min:0,max:1,start:0,step:.01,fn:x=>x,
    model:'',question:'',instruction:'',explain:'',
    sceneOnly: !source && !def?.fn, ...source,...def,
  }
  if (!model.question) model.question = model.model
  instruments.set(key,model)
  return model
}
