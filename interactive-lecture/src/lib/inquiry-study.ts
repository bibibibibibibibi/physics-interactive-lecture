import type { StudyPrompt, WebLec, WebPage } from './weblec'

type Completed = Record<string,boolean>

export function spokenCheck(p:WebPage,time:number,completed:Completed) {
  const i=p.checkStarts?.findIndex((s,j)=>time>=s-.001 && time<p.interactions![j].t)??-1
  if(i<0)return
  const q=p.interactions![i]
  const done=!!completed[p.id+':'+q.t]
  return {question:q.q,reply:done?q.explain! : p.checkHints![i],done}
}

// A recorded question has a preparation cue. Until the student has reached
// it, neither the local search index nor the dialog should supply a solution.
// A guided, ungraded discussion already contains only a hint and a follow-up.
export function studyAt(p:WebPage, time:number, completed:Completed) {
  const first=p.studyPrompts?.[0]
  const asking=p.interactions?.findIndex(q=>q.t>time && !completed[p.id+':'+q.t]) ?? -1
  const cue=p.checkHints?.[asking]
  if(!first || time<p.t_start-.001)return {items:[] as StudyPrompt[],waiting:false}
  const passage=p.checkPassage
  if(passage && first.followUp && time>=passage.start && time<passage.end){
    const q=p.interactions![passage.index]
    const hint=p.checkHints![passage.index]
    const waiting=asking===passage.index
    return {items:[{question:q.q,hint,answer:waiting?hint:q.explain!,start:passage.start}],waiting}
  }
  if(cue && !first.followUp && !(passage?.index===asking && time<passage.start)){
    const check=p.interactions![asking]
    const current=asking>0 ? check.q : first.question
    const hint=asking>0 ? cue : first.hint
    return {items:[{question:current,hint,answer:cue,start:first.start}],waiting:true}
  }
  const items=p.studyPrompts!.filter((v,i)=>i===0 || (v.start??0)<=time+.00001)
  return {items,waiting:false}
}

// A question can also be asked from an older subtitle. Restrict the search
// to material available at that point, even if the player has moved on.
export function availableStudy(lecture:WebLec,time:number,completed:Completed) {
  const slides=lecture.slides.map(p=>({...p,bullets:[]}))
  const rows=lecture.slides.flatMap(p=>{
    const {items,waiting}=studyAt(p,time,completed)
    return items.map(v=>({page:p.id,q:v.question,a:waiting||v.followUp ? v.hint??v.question : v.answer}))
  })
  return {rows,lecture:{...lecture,slides}}
}
