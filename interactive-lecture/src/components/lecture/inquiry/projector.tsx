import type { WebLec } from '@/lib/weblec'
import { plotShortcut } from '../gauss/teaching/motion'
import { Speaker } from '../teaching/Speaker'
import type { Seminar } from '../teaching/plan'
import { prepare } from './pages'
import { Material } from './Material'
import { focusTopic, fullTopic } from './projection-plan'
import { Demonstration, Segment } from './Projection'
import { practice, type Practice } from './practice'

type Deck = typeof import('../gauss/teaching/projector')

function practiceNote(task:Practice) {
  return <div className="practice-note">
    <p>{task.setup}<strong>{task.question}</strong></p>
    {task.options.map((choice,i)=><p key={choice}>
      <strong>{'ABC'[i]}&emsp;{choice}{i===task.answer?'（正确）':''}</strong><br/>{task.reasons[i]}
    </p>)}
  </div>
}

export function projector(id:string, source:WebLec, segment:boolean):Deck {
  const course=prepare(id,source)
  const {pages,lesson,name,number}=course
  const fullOrder=pages.map((_,i)=>i)
  const shortOrder=lesson.pages.map(n=>n-1)
  const topics=pages.map((p,i)=>segment && shortOrder.includes(i)?
    focusTopic(course,p,shortOrder.indexOf(i)):fullTopic(course,p,i))
  const lecture:WebLec={
    title:number+' '+name,nav:source.nav,footer:source.footer,duration:0,subtitles:[],
    slides:topics.map((p,i)=>({id:i+1,heading:p.title,kind:'lecture',narration:'',elements:[],bullets:[],laser:[],
      stepTimes:{},t_start:0,t_end:0,duration:0,interactions:p.checks})),
  }
  const seminar:Seminar={course:id,name,number,lecture,topics,shortOrder,fullOrder}
  const endNote={label:'自主探究末题与错因追问',content:practiceNote(practice[id])}
  return {
    lecture,topics,fullOrder,shortOrder,plotShortcut,
    stepsFor:i=>topics[i].builds.map((_,k)=>k+1),
    outlineTitle:i=>topics[i]?.title,
    fromRecording:(i,b)=>Math.max(0,topics[i]?.builds.findIndex(([s])=>s.includes(b))??-1),
    Speaker:props=><Speaker {...props} seminar={seminar} endNote={endNote} optionNotes resetScroll/>,
    Experiment:props=><Demonstration buttonRef={props.buttonRef} course={course}/>,
    Sheet:({page,build,plotTarget,blocked,whole})=>segment && shortOrder.includes(page-1)?
      <Segment key={[2,5].includes(shortOrder.indexOf(page-1))?build:0} course={course} phase={shortOrder.indexOf(page-1)} build={build} target={plotTarget} blocked={blocked}/>:
      <Material course={course} index={page-1} stage={build-1} teacher whole={whole} plotTarget={plotTarget} blocked={blocked}/>,
  }
}
