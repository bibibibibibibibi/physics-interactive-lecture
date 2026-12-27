import { createRef } from 'react'
import type { WebLec } from '@/lib/weblec'
import { getLectureCard } from '@/lib/lecture-card'
import index from '@/lib/textbook-map.json'
import { plotShortcut } from '../gauss/teaching/motion'
import { prepare } from './plan'
import { modelFor } from './figures/models'
import { Sheet } from './Sheet'
import { Speaker } from './Speaker'
import { Experiment } from './Figure'

// Source pages are retained as stable links to the student classroom, including
// when the instructor chooses the shorter route. The projector has no clock.
type Deck = typeof import('../gauss/teaching/projector')
// The notes are larger than the projector code. Load only the chapter in
// use. Offline exports inline the matching chapter into the same document.
const chapters = import.meta.glob<string>('./lessons/*.board', {query:'?raw',import:'default'})
export async function classroom(id: string, material: WebLec): Promise<Deck> {
  const link=(index as Record<string,string>)[id]
  const chapter=new URLSearchParams(link?.split('?')[1]).get('ch')?.slice(2)
  const path=Object.keys(chapters).find(s=>s.startsWith('./lessons/'+chapter+'-'))
  if (!path) throw Error('Missing chapter: '+id)
  const [source,guide]=await Promise.all([chapters[path](),getLectureCard(id)])
  const plan=source.trim().split(/\n(?=# )/).find(l=>l.startsWith('# '+id+' '))
  if (!plan) throw Error('Missing teaching plan: '+id)
  const seminar = prepare(id,plan,material,modelFor(id,'lab'),guide)
  const { topics, lecture, fullOrder, shortOrder } = seminar
  const lens = createRef<(() => void) | null>()
  return {
    topics, lecture, fullOrder, shortOrder,
    stepsFor: i => topics[i].builds.map((_,s)=>s+1),
    outlineTitle: i => topics[i].title, fromRecording: (i,b) => Math.max(0, topics[i]?.builds.findIndex(([blocks]) => blocks.includes(b)) ?? -1),
    plotShortcut,
    Sheet: props => <Sheet {...props} seminar={seminar} lens={lens}/>,
    Speaker: props => <Speaker {...props} seminar={seminar}/>,
    Experiment: props => <Experiment {...props} seminar={seminar} lens={lens}/>,
  }
}
