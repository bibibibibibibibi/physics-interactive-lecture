import type { WebLec } from '@/lib/weblec'
import { illustratedBoard } from '../illustrated'
import { clamp } from '../teaching/figures/kit'
import { kinematicsGuide } from './guide'
import { models } from './models'
import { slideAngle } from './motion'

// z measures progress through the actual recorded phrases. Recompute the
// physical state from z so pause, rate, seek and replay all give one picture.
export function positionAt(values: number[], z: number) {
  const j = Math.min(Math.floor(z),values.length-1)
  const f = clamp(z-j,0,1)
  return values[j]+((values[j+1]??values[j])-values[j])*f
}

export function kinematicsBoard(course:string, material:WebLec) {
  const story=kinematicsGuide[course], scenes=models[course]
  const modelAt=(i:number)=>scenes[i]
  const cards=new Map(story.flat().map(card=>[card.key,card]))
  return illustratedBoard(material,{
    course, title:material.nav, cards, modelAt,
    steps:story.map(page=>page.map(card=>card.step)),
    questions:story.map(page=>page.map(({question,hint,answer})=>({question,hint,answer}))),
    labLabel:i=>scenes[i].action, labTitle:i=>scenes[i].question,
    readout:(i,v)=>scenes[i].caption(v),
    animated:(key,z,elapsed)=>{
      const card=cards.get(key)!
      const [p,segment]=key.split('-').map(Number)
      const d=modelAt(p-1)
      let v=positionAt(card.motion,z)
      // The two snapshots have opposite transverse velocities. Interpolating
      // through zero would change the speed we are deliberately holding fixed.
      if(course==='kin1-1' && key==='14-03') v=z<2?4:-4
      if(course==='kin1-2' && (key==='06-01'||key==='06-02')) v=z<2?card.motion[0]:card.motion.at(-1)!
      if(course==='kin1-1' && key==='18-02') v=slideAngle(elapsed)
      const legend=course==='kin1-3'&&p===8 ? '时刻　'+Number(v.toFixed(2))+' s' :
        course==='kin1-1' && key==='09-03' ? '沿直线往返　向东为正' : d.caption(v)
      return [d.paint(v,card.step,segment,z),legend]
    },
  })
}
