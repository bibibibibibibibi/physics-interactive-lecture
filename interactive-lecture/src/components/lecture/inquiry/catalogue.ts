import { thermal6 } from './thermal-6'
import { thermal5 } from './thermal-5'
import { thermal4 } from './thermal-4'
import { thermal3 } from './thermal-3'
import { thermal2 } from './thermal-2'
import { thermal1 } from './thermal-1'
import { special } from './special'
import { pilots } from './pilots'
import type { Lessons } from './model'

export const lessons: Lessons = { ...pilots, ...thermal1, ...thermal2, ...thermal3, ...thermal4, ...thermal5, ...thermal6, ...special }
