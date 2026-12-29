import { readStory } from '../story'
import metal from './metal.txt?raw'
import polarization from './polarization.txt?raw'
import displacement from './displacement.txt?raw'
import capacitor from './capacitor.txt?raw'
import energy from './energy.txt?raw'
import transient from './transient.txt?raw'
import applications from './applications.txt?raw'

export const matterGuide: Record<string, ReturnType<typeof readStory>> = {
  'kin6-1': readStory(metal),
  'kin6-2': readStory(polarization),
  'kin6-3': readStory(displacement),
  'kin6-4': readStory(capacitor),
  'kin6-5': readStory(energy),
  'kin6-6': readStory(transient),
  'kin6-7': readStory(applications),
}
