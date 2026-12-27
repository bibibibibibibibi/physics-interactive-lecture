import type { WebLec } from '@/lib/weblec'
import { illustratedBoard } from '../illustrated'
import { positionAt } from '../story'
import { dynamicsGuide } from './guide'
import { dynamicsModels } from './models'

export function dynamicsBoard(course:string, material:WebLec) {
  const story=dynamicsGuide[course], scenes=dynamicsModels[course]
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
      const v=d.discrete ? Math.round(val) : val
      const legend=course==='kin2-5'&&key==='01-01' ? '只知道速度向右' :
        course==='kin2-5'&&key==='13-03' ? '摆动过竖直位置　·　仅凭照片能判断加速度吗？' :
        course==='kin2-2'&&key==='06-01' ? '同一把直尺　1 cm 代表 1 s' :
        course==='kin2-4'&&page===11 ? '转角　'+Number(v.toFixed(1))+'°' :
        course==='kin2-3'&&key==='11-04' ? '绳的质量　'+Number(v.toFixed(2))+' kg' : d.caption(v)
      return [d.paint(v,card.step,part,z), legend]
    },
  })
}
