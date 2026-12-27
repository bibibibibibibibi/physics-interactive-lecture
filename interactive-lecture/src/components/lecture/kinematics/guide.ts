import { readStory } from '../story'
import motion from './motion.txt?raw'
import circular from './circular.txt?raw'
import relative from './relative.txt?raw'

export const kinematicsGuide: Record<string, ReturnType<typeof readStory>> = {
  'kin1-1': readStory(motion),
  'kin1-2': readStory(circular),
  'kin1-3': readStory(relative),
}
