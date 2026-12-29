import { readStory } from '../story'
import lesson1 from './pre_vector.txt?raw'
import lesson2 from './kin4-1.txt?raw'
import lesson3 from './kin4-2.txt?raw'
import lesson4 from './kin4-3.txt?raw'
import lesson5 from './kin4-4.txt?raw'
import lesson6 from './kin4-5.txt?raw'
import lesson7 from './kin4-6.txt?raw'
import lesson8 from './kin4-7.txt?raw'
import lesson9 from './kin4-8.txt?raw'
import lesson10 from './kin4-9.txt?raw'
import lesson11 from './kin16-1.txt?raw'
import lesson12 from './kin16-2.txt?raw'
import lesson13 from './kin16-3.txt?raw'

export const foundationsGuide:Record<string,ReturnType<typeof readStory>> = {
  'pre_vector':readStory(lesson1),
  'kin4-1':readStory(lesson2),
  'kin4-2':readStory(lesson3),
  'kin4-3':readStory(lesson4),
  'kin4-4':readStory(lesson5),
  'kin4-5':readStory(lesson6),
  'kin4-6':readStory(lesson7),
  'kin4-7':readStory(lesson8),
  'kin4-8':readStory(lesson9),
  'kin4-9':readStory(lesson10),
  'kin16-1':readStory(lesson11),
  'kin16-2':readStory(lesson12),
  'kin16-3':readStory(lesson13),
}
