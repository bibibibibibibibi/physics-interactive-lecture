import type { Instrument } from '../kinematics/instruments'
import { impulse } from './impulse'
import { momentum } from './momentum'
import { work } from './work'
import { potential } from './potential'
import { energy } from './energy'
import { collisions } from './collisions'
import { centroid } from './centroid'
import { symmetry } from './symmetry'

export const conservationModels: Record<string, Instrument[]> = {
  'kin3-1': impulse,
  'kin3-2': momentum,
  'kin3-4': work,
  'kin3-5': potential,
  'kin3-6': energy,
  'kin3-7': collisions,
  'kin3-9': centroid,
  'kin3-10': symmetry,
}

// Each projection step and narrated scene uses the same numerical model.
export const chapterThreeModels: Record<string, Instrument> = {}
for (const [course, lessons] of Object.entries(conservationModels)) {
  lessons.forEach((instrument,index) => { chapterThreeModels[course+'.'+(index+1)] = instrument })
}
