import { readStory } from '../story'
import impulse from './impulse.txt?raw'
import momentum from './momentum.txt?raw'
import work from './work.txt?raw'
import potential from './potential.txt?raw'
import energy from './energy.txt?raw'
import collisions from './collisions.txt?raw'
import centroid from './centroid.txt?raw'
import symmetry from './symmetry.txt?raw'

export const conservationGuide: Record<string, ReturnType<typeof readStory>> = {
  'kin3-1': readStory(impulse),
  'kin3-2': readStory(momentum),
  'kin3-4': readStory(work),
  'kin3-5': readStory(potential),
  'kin3-6': readStory(energy),
  'kin3-7': readStory(collisions),
  'kin3-9': readStory(centroid),
  'kin3-10': readStory(symmetry),
}
