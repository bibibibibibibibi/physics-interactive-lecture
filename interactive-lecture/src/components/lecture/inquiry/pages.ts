import type { StudyPrompt, WebElement, WebLec, WebPage } from '@/lib/weblec'
import { asQuiz } from './model'
import { clarify } from './qualifications'
import { plotTask } from './plot-tasks'
import type { Exploration } from '../explorations/types'
import { askThermal, thermalQuestions } from './thermal-questions'
import { readingHints } from './reading-hints'
import { assignmentPage, guided } from './assignment-pages'
import { beforeCheck, checkOpenings } from './before-check'
import { lessons } from './catalogue'
import { exitHints, exitQuestion } from './context'
import { introductions } from './opening'
import { specialPrompts } from './special-prompts'
import { specialFeedback } from './special-feedback'
import { earlyReflections } from './reflections-1-4'
import { laterReflections } from './reflections-5-8'

const reflections = {...earlyReflections, ...laterReflections}

export interface Frame {
  id:number
  start:number
  label:string
}
export interface Page {
  key:string
  source: WebPage
  title:string
  steps:Frame[]
  lines:WebElement[]
  readingLines:WebElement[]
  media:WebElement[]
  prompt:string
  teacher:string
  plot?:Pick<Exploration,'question'|'instruction'|'model'>
}

export function words(e?:WebElement) {
  return e?.paras?.map(p=>p.map(r=>r.t).join('')).join(e.softWrap?'':' ').trim() ?? ''
}

export function frameAt(p:Page,t:number) {
  let i = p.steps.length - 1
  while (i>0 && p.steps[i].start>t+.001) i--
  return i
}

function page(raw:WebPage, courseId:string, name:string, subtitles:WebLec['subtitles']): Page {
  const special=courseId.startsWith('sp')
  const cover = raw.id === 1
  const key=courseId+'/'+raw.id
  const title = cover ? name : key==='sp8/7' ? '光子与电子的碰撞模型' : raw.heading
  const readingLines=raw.elements.filter(e=>e.tex || e.paras?.length || e.rows?.length)
    // The completed balance sheet is used for checking the three intervals.
    // Showing it with the question supplies W, Q and ΔU before the calculation.
    .map(e=>key==='td-c04-s06/18'&&e.rows?{...e,step:4}:e)
  if(readingLines[0]?.type==='text' && readingLines[0].y<185 && !readingLines[0].step)readingLines.shift()
  // Some early layouts print the spoken explanation a second time after
  // each equation. Keep that paragraph in the student's board reader and
  // in the teacher notes. The projection retains the heading and algebra.
  const lines=thermalQuestions[key] ? readingLines.filter((e,i)=>{
    const eq=readingLines[i-1],title=readingLines[i-2]
    return !(e.type==='text'&&eq?.tex&&eq.step===e.step&&title?.type==='text'&&title.step===e.step)
  }) : readingLines
  const media = raw.elements.filter(e=>e.type==='img' || e.type==='html' || e.type==='video')
  const starts = [raw.t_start, ...Object.values(raw.stepTimes)]
  const frames = [...new Set(starts.filter(t=>t>=raw.t_start && t<raw.t_end))].sort((a,b)=>a-b)
  const steps = frames.map((start,i)=>{
    const id = Math.max(0,...Object.entries(raw.stepTimes).filter(([,t])=>t<=start+.001).map(([k])=>+k))
    const group=lines.filter(e=>e.step===id)
    const text = words(group[0])
    // The rail is visible before playback, so never use results as button labels.
    const neutral = text && text.length<=10 && !/[。=，$：＋−↑↓]|核对|答案|正确|结论|[0-9]/.test(text)
    const label = i===0 ? (cover?'开场':'引入') : !special && neutral ? text :
      (i===frames.length-1 && group.some(e=>e.type==='box')?'回看': (group.some(e=>e.tex)?'推导':'观察') + ' ' + i)
    return {id,start,label}
  })
  const intro=words(lines.find(el=>el.type==='text' && el.step===0))
  const sentence=subtitles.find(s=>s.slide===raw.id && s.text.length>8)
  const [scene,focus]=introductions[courseId]
  const plot=media.some(m=>m.src==='../../?thermal-plot='+courseId)?plotTask(courseId):undefined
  const prompt=cover ? raw.interactions?.[0]?.q ?? focus :
    specialPrompts[key] || thermalQuestions[key]?.[1] || intro || sentence?.text || title
  const teacher=cover ? scene+' '+(prompt===focus?'先听两种判断，请各自指出可以检验判断的观测量。':focus) : raw.narration
  return {key,source:raw, title, steps, media, lines, readingLines, prompt:plot?.question??prompt, teacher,
    plot:plot && {question:plot.question,model:plot.model,instruction:plot.instruction}}
}

export function prepare(id:string, src:WebLec) {
  const lesson = lessons[id]
  if (!lesson || lesson.pages.some((n,i)=>!src.slides[n-1] || (i>0 && n<=lesson.pages[i-1]))) throw Error(id+' 探究页与源稿不匹配')
  const special=id.startsWith('sp')
  const name=special?src.title:src.title.replace(/^\S+\s+/,'')
  const pages=src.slides.map(p=>page(clarify(id,special?assignmentPage(id,p):askThermal(id,p)),id,name,src.subtitles))
  const slides=pages.map(({source:p, steps,lines},i)=>{
    const interactions=(p.interactions??[]).map((question,j)=>{
      if(!special)return question
      const key = pages[i].key + (j ? '/'+(j+1) : '')
      const feedbackPerOption=specialFeedback[key]
      if(!feedbackPerOption || feedbackPerOption.length!==question.options?.length)
        throw Error(key+' 随堂题的选项和讲解不匹配')
      // The angle and the non-zero modulation come from the recorded example.
      // Include them when the question is read in isolation or projected.
      if(key==='sp8/17')return {...question,feedbackPerOption,
        q:'光子与静止自由电子碰撞。散射角保持 120°，入射波长加倍，结果怎样？'}
      if(key==='sp8/20')return {...question,feedbackPerOption,
        q:'图中的线偏振光产生非零调制。固定散射极角 θ 与入射光子能量，偏振方向 ψ 转过 90°，理想模型中会怎样？',
        explain:'光子的波长位移只随散射极角 θ 改变。方位分布含有 $\\cos[2(\\varphi-\\psi)]$ 项。把 ψ 转过 90°，这一项变号，峰谷交换。测量偏振度需要许多事例和仪器标定。'}
      return {...question,feedbackPerOption}
    })
    // Keep all existing stops. The new transfer check belongs to the silent
    // tail of the final page, after the source's last spoken question.
    if (i===pages.length-1) {
      const time = Math.min(src.duration,p.t_end)-.34
      if (time > p.t_start && interactions.every(q=>q.t<time-1)) {
        interactions.push({...asQuiz(lesson.transfer,time),q:exitQuestion(id,lesson.transfer.question),inquiryHint:exitHints[id]})
      }
    }
    const studyPrompts:StudyPrompt[] = i===0 ? [{
      question:pages[0].prompt, hint:introductions[id][0], answer: p.interactions?.length ? introductions[id][1] : introductions[id][0], start:p.t_start,
    }] : steps.flatMap(({id:stage,start})=>{
      const b=lines.filter(e=>e.step===stage && e.qa?.length).flatMap(e=>e.qa!)
      if(b.length) return b.map(({q,a})=>({question:q,answer:a,start}))
      const cue = p.bullets.find(b=>p.elements[b.elIdx]?.step===stage && b.qa?.length)?.qa[0]
      if(cue) return [{question:cue.q, answer:cue.a,start}]
      return []
    })
    const row=thermalQuestions[pages[i].key]
    if(row){
      if(studyPrompts.length!==3 || studyPrompts.some((q,n)=>q.question!==row[n+1]))
        throw Error(pages[i].key+' 思考题与板书步骤不匹配')
      studyPrompts[0].hint=row[0]
      studyPrompts[0].start=p.t_start
    }else if(readingHints[pages[i].key]){
      studyPrompts[0].hint=readingHints[pages[i].key]
      studyPrompts[0].start=p.t_start
    }
    const checkStarts:number[]=[]
    const checkHints=(p.interactions??[]).map((_,j)=>{
      const key=pages[i].key+(j?'/'+(j+1):'')
      if(special){
        const lines=src.subtitles.filter(s=>s.slide===p.id && s.text.startsWith(checkOpenings[key]))
        if(lines.length!==1)throw Error(key+' 设问字幕已改变')
        checkStarts.push(lines[0].start)
      }
      return special ? beforeCheck[key] : studyPrompts[0].hint!
    })
    if(id==='td-c04-s06' && p.id===30)checkHints.push('把反向过程的体积改变量带上符号。先分开核算内能变化和外界做功。')
    if(special && i){
      const {key,prompt}=pages[i]
      const [hint,answer]=reflections[key]
      const first={question:prompt,hint,answer,start:p.t_start}
      if(key==='sp1/17' || key==='sp7/21'){
        // Match the words, not an absolute time from a different encoding.
        const roll=key==='sp1/17'
        const ix=roll?0:1
        const lines=src.subtitles.filter(s=>s.slide===p.id)
        const start=checkStarts[ix]
        const end=roll?lines.find(s=>s.text.includes('今天的课到这里'))?.start:p.t_end
        if(!start || !end || !(start<interactions[ix].t && interactions[ix].t<end))throw Error(key+' 换题字幕已变更')
        return {...p,interactions,checkHints,checkStarts,checkPassage:{index:ix,start,end},
          studyPrompts:roll ? [{...first,followUp:true}] :
            [first,{question:interactions[ix].q,hint:checkHints[ix],answer:interactions[ix].explain!,start},...studyPrompts]}
      }
      if(guided.has(key))return {...p,interactions,checkHints,checkStarts,studyPrompts:[{...first,followUp:true}]}
      // On the two grating pages with an immediate second question, the
      // second recorded sentence introduces the laser and the fibre count.
      if(key==='sp6/3'||key==='sp6/20'){
        const sentence=src.subtitles.find(s=>s.slide===p.id && s.start>p.t_start+.1)
        if(sentence && studyPrompts.length)studyPrompts[0].start=sentence.start
      }
      studyPrompts.unshift(first)
    }
    return {...p, interactions, checkHints, checkStarts, studyPrompts}
  })
  // Keep the original timing manifest intact. A corrected line travels
  // with its recording through playback, review and private teacher notes.
  const replacements=src.inquiryTake && src.inquiryLines
  const subtitles=replacements ? src.subtitles.map((line,i)=>replacements[i+1]
    ? {...line,text:replacements[i+1]} : line) : src.subtitles
  const recording:WebLec = {...src, sections:undefined, showTeacher:false, slides, subtitles}
  const number=special?'专题 '+id.slice(2):src.title.split(/\s/)[0]
  return {id,number,name,lesson,pages,recording}
}
export type Course = ReturnType<typeof prepare>
