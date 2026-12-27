import { readStory } from '../story'
import newton from './newton.txt?raw'
import dimensions from './dimensions.txt?raw'
import forces from './forces.txt?raw'
import applications from './applications.txt?raw'
import frames from './frames.txt?raw'

export const dynamicsGuide: Record<string, ReturnType<typeof readStory>> = {
  'kin2-1': readStory(newton),
  'kin2-2': readStory(dimensions),
  'kin2-3': readStory(forces),
  'kin2-4': readStory(applications),
  'kin2-5': readStory(frames),
}
