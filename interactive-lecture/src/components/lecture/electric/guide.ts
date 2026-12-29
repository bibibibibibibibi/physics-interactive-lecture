import { readStory } from '../story'
import charge from './charge.txt?raw'
import field from './field.txt?raw'
import drop from './drop.txt?raw'
import circulation from './circulation.txt?raw'
import potential from './potential.txt?raw'
import gradient from './gradient.txt?raw'
import dipole from './dipole.txt?raw'

export const electricGuide: Record<string, ReturnType<typeof readStory>> = {
  'kin5-1': readStory(charge),
  'kin5-2': readStory(field),
  'kin5-4': readStory(drop),
  'kin5-5': readStory(circulation),
  'kin5-6': readStory(potential),
  'kin5-7': readStory(gradient),
  'kin5-8': readStory(dipole),
}
