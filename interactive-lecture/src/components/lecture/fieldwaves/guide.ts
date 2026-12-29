import { readStory } from '../story'
import lesson1 from './kin7-1.txt?raw'
import lesson2 from './kin7-2.txt?raw'
import lesson3 from './kin7-3.txt?raw'
import lesson4 from './kin7-4.txt?raw'
import lesson5 from './kin7-5.txt?raw'
import lesson6 from './kin7-6.txt?raw'
import lesson7 from './kin7-7.txt?raw'
import lesson8 from './kin7-8.txt?raw'
import lesson9 from './kin7-9.txt?raw'
import lesson10 from './kin8-1.txt?raw'
import lesson11 from './kin8-2.txt?raw'
import lesson12 from './kin8-3.txt?raw'
import lesson13 from './kin8-4.txt?raw'
import lesson14 from './kin8-5.txt?raw'
import lesson15 from './rotvec.txt?raw'
import lesson16 from './pendulum.txt?raw'
import lesson17 from './energy.txt?raw'
import lesson18 from './compose.txt?raw'
import lesson19 from './damping.txt?raw'
import lesson20 from './emosc.txt?raw'
import lesson21 from './nonlinear.txt?raw'

export const fieldwavesGuide:Record<string,ReturnType<typeof readStory>> = {
  'kin7-1':readStory(lesson1),
  'kin7-2':readStory(lesson2),
  'kin7-3':readStory(lesson3),
  'kin7-4':readStory(lesson4),
  'kin7-5':readStory(lesson5),
  'kin7-6':readStory(lesson6),
  'kin7-7':readStory(lesson7),
  'kin7-8':readStory(lesson8),
  'kin7-9':readStory(lesson9),
  'kin8-1':readStory(lesson10),
  'kin8-2':readStory(lesson11),
  'kin8-3':readStory(lesson12),
  'kin8-4':readStory(lesson13),
  'kin8-5':readStory(lesson14),
  'rotvec':readStory(lesson15),
  'pendulum':readStory(lesson16),
  'energy':readStory(lesson17),
  'compose':readStory(lesson18),
  'damping':readStory(lesson19),
  'emosc':readStory(lesson20),
  'nonlinear':readStory(lesson21),
}
