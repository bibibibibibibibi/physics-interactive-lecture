import { readStory } from '../story'
import lesson1 from './kin13-1.txt?raw'
import lesson2 from './kin13-2.txt?raw'
import lesson3 from './kin13-3.txt?raw'
import lesson4 from './kin13-4.txt?raw'
import lesson5 from './kin13-5.txt?raw'
import lesson6 from './kin13-6.txt?raw'
import lesson7 from './kin13-7.txt?raw'
import lesson8 from './kin13-8.txt?raw'
import lesson9 from './kin13-9.txt?raw'
import lesson10 from './kin14-1.txt?raw'
import lesson11 from './kin14-2.txt?raw'
import lesson12 from './kin14-3.txt?raw'
import lesson13 from './kin14-4.txt?raw'
import lesson14 from './kin14-5.txt?raw'
import lesson15 from './kin14-6.txt?raw'
import lesson16 from './kin14-7.txt?raw'
import lesson17 from './kin14-8.txt?raw'
import lesson18 from './kin15-1.txt?raw'
import lesson19 from './kin15-2.txt?raw'
import lesson20 from './kin15-3.txt?raw'
import lesson21 from './kin15-4.txt?raw'
import lesson22 from './kin15-5.txt?raw'
import lesson23 from './kin15-6.txt?raw'
import lesson24 from './kin15-7.txt?raw'
import lesson25 from './kin15-8.txt?raw'
import lesson26 from './kin15-9.txt?raw'
import lesson27 from './kin15-10.txt?raw'
import lesson28 from './kin15-11.txt?raw'
import lesson29 from './kin15-12.txt?raw'
import lesson30 from './kin15-13.txt?raw'
import lesson31 from './kin15-14.txt?raw'
import lesson32 from './kin15-15.txt?raw'

export const heatmodernGuide:Record<string,ReturnType<typeof readStory>> = {
  'kin13-1':readStory(lesson1),
  'kin13-2':readStory(lesson2),
  'kin13-3':readStory(lesson3),
  'kin13-4':readStory(lesson4),
  'kin13-5':readStory(lesson5),
  'kin13-6':readStory(lesson6),
  'kin13-7':readStory(lesson7),
  'kin13-8':readStory(lesson8),
  'kin13-9':readStory(lesson9),
  'kin14-1':readStory(lesson10),
  'kin14-2':readStory(lesson11),
  'kin14-3':readStory(lesson12),
  'kin14-4':readStory(lesson13),
  'kin14-5':readStory(lesson14),
  'kin14-6':readStory(lesson15),
  'kin14-7':readStory(lesson16),
  'kin14-8':readStory(lesson17),
  'kin15-1':readStory(lesson18),
  'kin15-2':readStory(lesson19),
  'kin15-3':readStory(lesson20),
  'kin15-4':readStory(lesson21),
  'kin15-5':readStory(lesson22),
  'kin15-6':readStory(lesson23),
  'kin15-7':readStory(lesson24),
  'kin15-8':readStory(lesson25),
  'kin15-9':readStory(lesson26),
  'kin15-10':readStory(lesson27),
  'kin15-11':readStory(lesson28),
  'kin15-12':readStory(lesson29),
  'kin15-13':readStory(lesson30),
  'kin15-14':readStory(lesson31),
  'kin15-15':readStory(lesson32),
}
