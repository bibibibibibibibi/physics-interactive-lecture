import { readStory } from '../story'
import lesson1 from './kin10-1.txt?raw'
import lesson2 from './kin10-2.txt?raw'
import lesson3 from './kin10-3.txt?raw'
import lesson4 from './kin10-4.txt?raw'
import lesson5 from './kin10-5.txt?raw'
import lesson6 from './kin10-6.txt?raw'
import lesson7 from './opt11-1.txt?raw'
import lesson8 from './opt11-2.txt?raw'
import lesson9 from './opt11-3.txt?raw'
import lesson10 from './opt11-4.txt?raw'
import lesson11 from './opt11-5.txt?raw'
import lesson12 from './opt11-6.txt?raw'
import lesson13 from './opt11-7.txt?raw'
import lesson14 from './opt11-8.txt?raw'
import lesson15 from './opt11-9.txt?raw'
import lesson16 from './opt11-10.txt?raw'
import lesson17 from './opt11-11.txt?raw'
import lesson18 from './opt11-12.txt?raw'
import lesson19 from './opt11-13.txt?raw'
import lesson20 from './opt11-14.txt?raw'
import lesson21 from './kin12-1.txt?raw'
import lesson22 from './kin12-2.txt?raw'
import lesson23 from './kin12-3.txt?raw'
import lesson24 from './kin12-4.txt?raw'
import lesson25 from './kin12-5.txt?raw'
import lesson26 from './kin12-6.txt?raw'
import lesson27 from './kin12-7.txt?raw'
import lesson28 from './kin12-8.txt?raw'
import lesson29 from './kin12-9.txt?raw'
import lesson30 from './kin12-10.txt?raw'

export const waveopticsGuide:Record<string,ReturnType<typeof readStory>> = {
  'kin10-1':readStory(lesson1),
  'kin10-2':readStory(lesson2),
  'kin10-3':readStory(lesson3),
  'kin10-4':readStory(lesson4),
  'kin10-5':readStory(lesson5),
  'kin10-6':readStory(lesson6),
  'opt11-1':readStory(lesson7),
  'opt11-2':readStory(lesson8),
  'opt11-3':readStory(lesson9),
  'opt11-4':readStory(lesson10),
  'opt11-5':readStory(lesson11),
  'opt11-6':readStory(lesson12),
  'opt11-7':readStory(lesson13),
  'opt11-8':readStory(lesson14),
  'opt11-9':readStory(lesson15),
  'opt11-10':readStory(lesson16),
  'opt11-11':readStory(lesson17),
  'opt11-12':readStory(lesson18),
  'opt11-13':readStory(lesson19),
  'opt11-14':readStory(lesson20),
  'kin12-1':readStory(lesson21),
  'kin12-2':readStory(lesson22),
  'kin12-3':readStory(lesson23),
  'kin12-4':readStory(lesson24),
  'kin12-5':readStory(lesson25),
  'kin12-6':readStory(lesson26),
  'kin12-7':readStory(lesson27),
  'kin12-8':readStory(lesson28),
  'kin12-9':readStory(lesson29),
  'kin12-10':readStory(lesson30),
}
