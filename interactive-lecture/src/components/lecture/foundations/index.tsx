import type { WebLec } from '@/lib/weblec'
import { illustratedBoard } from '../illustrated'
import { positionAt } from '../story'
import { foundationsGuide } from './guide'
import { foundationsModels } from './models'

export function foundationsBoard(course:string, material:WebLec) {
  const story=foundationsGuide[course], scenes=foundationsModels[course]
  const cards=new Map(story.flat().map(card=>[card.key,card]))
  return illustratedBoard(material,{
    course, title:material.nav, cards, modelAt:i=>scenes[i],
    steps:story.map(page=>page.map(card=>card.step)),
    questions:story.map(page=>page.map(({question,hint,answer})=>({question,hint,answer}))),
    labLabel:i=>scenes[i].action, labTitle:i=>scenes[i].question,
    readout:(i,v)=>scenes[i].caption(v),
    animated:(key,z)=>{
      const card=cards.get(key)!
      const [page,part]=key.split('-').map(Number)
      const d=scenes[page-1]
      const val=positionAt(card.motion,z)
      const v=d.discrete ? d.min+Math.round((val-d.min)/d.step)*d.step : val
      return [d.paint(v,card.step,part,z), d.caption(v)]
    },
  })
}
