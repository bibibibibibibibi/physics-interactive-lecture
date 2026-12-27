import type { Instrument } from './instruments'
import { motion } from './motion'
import { circular } from './circular'
import { relative } from './relative'

export const models: Record<string, Instrument[]> = {
  'kin1-1': motion, 'kin1-2': circular, 'kin1-3': relative,
}

// The projector uses the same physical laws, graphics and controls without
// importing the student transport, its captions or its timing.
export const chapterOneModels: Record<string, Instrument> = { 'kin1-1': motion[0] }
for (const [course, lessons] of Object.entries(models)) {
  lessons.forEach((model, index) => { chapterOneModels[course+'.'+(index+1)]=model })
}
