import type { WebPage } from '@/lib/weblec'
import { questions1 } from './questions-1'
import { questions2 } from './questions-2'
import { questions3 } from './questions-3'
import { questions4a } from './questions-4a'
import { questions4b } from './questions-4b'
import { questions5 } from './questions-5'
import { questions6 } from './questions-6'

type Questions = [hint:string, first:string, second:string, third:string]

// Author in textbook order. The classroom and speaker use the same keys as
// the timed cues, so a chapter cannot silently drift to a neighbouring page.
export const thermalQuestions: Record<string,Questions> = {}
for(const chapter of [questions1,questions2,questions3,questions4a,questions4b,questions5,questions6]){
  for(const [folio,row] of Object.entries(chapter)){
    const [ch,section,page]=folio.split(/[-/]/)
    const key='td-c'+ch.padStart(2,'0')+'-s'+section.padStart(2,'0')+'/'+page
    if(thermalQuestions[key]) throw Error('重复的课内思考 '+key)
    thermalQuestions[key]=row
  }
}

export const freeExpansionQuestion='绝热刚性容器中的气体向真空自由膨胀。取全部气体为系统，气体与器壁不传热，忽略开阀功。即使不知道气体种类，比较初、末平衡态能直接确定什么？'

export function askThermal(course:string, page:WebPage):WebPage {
  if(course==='td-c04-s04'&&page.id===1)return {...page,
    interactions:page.interactions?.map((q,i)=>i===0?{...q,q:freeExpansionQuestion}:q),
  }
  const row=thermalQuestions[course+'/'+page.id]
  if(!row)return page
  // Preserve the solutions and their source indices for both the in-page
  // question dialog and the local caption/help window.
  const bullets=page.bullets.map(b=>{
    const step=page.elements[b.elIdx]?.step
    if(step<1 || step>3 || !b.qa[0]?.q.startsWith('怎样理解“'))return b
    return {...b,qa:[{...b.qa[0],q:row[step]},...b.qa.slice(1)]}
  })
  return {...page,bullets}
}
