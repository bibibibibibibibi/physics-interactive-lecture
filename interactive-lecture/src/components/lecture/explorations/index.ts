import { mechanics } from './mechanics'
import { fields } from './fields'
import { waves } from './waves'
import { thermal } from './thermal'
import { modern } from './modern'
import type { Exploration } from './types'

export const explorations: Record<string, Exploration> = { ...mechanics, ...fields, ...waves, ...thermal, ...modern }
