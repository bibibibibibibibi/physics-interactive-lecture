import type { Sketches } from './sketch'
import { systems } from './sketches-1a'
import { temperature } from './sketches-1b'
import { gasLaws } from './sketches-1c'
import { diffusion } from './sketches-1d'
import { kinetic } from './sketches-1e'
import { interactions } from './sketches-1f'

export const chapter1: Sketches = {
  ...systems,
  ...temperature,
  ...gasLaws,
  ...diffusion,
  ...kinetic,
  ...interactions,
}
