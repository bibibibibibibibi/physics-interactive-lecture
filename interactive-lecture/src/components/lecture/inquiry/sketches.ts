import type { Sketches } from './sketch'
import { chapter1 } from './sketches-1'
import { chapter2 } from './sketches-2'
import { chapter3 } from './sketches-3'

import { rotationSketches } from './sketches-rotation'
import { inductionSketches } from './sketches-induction'
import { responseSketches } from './sketches-response'
import { wavesSketches } from './sketches-waves'
import { apertureSketches } from './sketches-aperture'
import { comptonSketches } from './sketches-compton'
import { phaseSketches } from './sketches-phase'
import { gratingSketches } from './sketches-grating'

export const sketches:Sketches={
  ...chapter1,...chapter2,...chapter3,
  ...rotationSketches,...inductionSketches,...responseSketches,...wavesSketches,
  ...apertureSketches,...gratingSketches,...phaseSketches,...comptonSketches,
}
