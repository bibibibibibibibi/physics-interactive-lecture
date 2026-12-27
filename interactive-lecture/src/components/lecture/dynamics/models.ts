import type { Instrument } from '../kinematics/instruments'
import { newton } from './newton'
import { dimensions } from './dimensions'
import { forces } from './forces'
import { applications } from './applications'
import { frames } from './frames'

export const dynamicsModels: Record<string, Instrument[]> = {
  'kin2-1': newton, 'kin2-2': dimensions, 'kin2-3': forces, 'kin2-4': applications, 'kin2-5': frames,
}

// Both views use the very same apparatus. The projector supplies its own
// ordered settings and never advances with the student's recording.
export const chapterTwoModels: Record<string, Instrument> = {}
for (const [course, lessons] of Object.entries(dynamicsModels)) {
  lessons.forEach((model,index) => { chapterTwoModels[course+'.'+(index+1)]=model })
}
