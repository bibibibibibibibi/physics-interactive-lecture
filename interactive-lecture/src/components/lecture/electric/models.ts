import type { Instrument } from '../kinematics/instruments'
import { charge } from './charge'
import { field } from './field'
import { drop } from './drop'
import { circulation } from './circulation'
import { potential } from './potential'
import { gradient } from './gradient'
import { dipole } from './dipole'

export const electricModels: Record<string, Instrument[]> = {
  'kin5-1': charge,
  'kin5-2': field,
  'kin5-4': drop,
  'kin5-5': circulation,
  'kin5-6': potential,
  'kin5-7': gradient,
  'kin5-8': dipole,
}

// Each projection step and narrated scene uses the same numerical model.
export const chapterFiveModels: Record<string, Instrument> = {}
for (const [course, lessons] of Object.entries(electricModels)) {
  lessons.forEach((instrument,index) => { chapterFiveModels[course+'.'+(index+1)] = instrument })
}
