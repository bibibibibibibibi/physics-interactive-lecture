import type { Instrument } from '../kinematics/instruments'
import { metal } from './metal'
import { polarization } from './polarization'
import { displacement } from './displacement'
import { capacitor } from './capacitor'
import { energy } from './energy'
import { transient } from './transient'
import { applications } from './applications'

export const matterModels: Record<string, Instrument[]> = {
  'kin6-1': metal,
  'kin6-2': polarization,
  'kin6-3': displacement,
  'kin6-4': capacitor,
  'kin6-5': energy,
  'kin6-6': transient,
  'kin6-7': applications,
}

// Each projection step and narrated scene uses the same numerical model.
export const chapterSixModels: Record<string, Instrument> = {}
for (const [course, lessons] of Object.entries(matterModels)) {
  lessons.forEach((instrument,index) => { chapterSixModels[course+'.'+(index+1)] = instrument })
}
