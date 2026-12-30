import type { Sketches } from './sketch'
import { counting, probability } from './sketches-2a'
import { speeds, components } from './sketches-2b'
import { collisions } from './sketches-2c'
import { externalField } from './sketches-2d'
import { equipartition } from './sketches-2e'

export const chapter2:Sketches={
  ...counting,
  ...probability,
  ...speeds,
  ...components,
  ...collisions,
  ...externalField,
  ...equipartition,
}
