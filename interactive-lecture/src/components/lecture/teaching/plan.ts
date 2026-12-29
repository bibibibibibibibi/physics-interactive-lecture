import { fieldwavesGuide } from '../fieldwaves/guide'
import { waveopticsGuide } from '../waveoptics/guide'
import { heatmodernGuide } from '../heatmodern/guide'
import { foundationsGuide } from '../foundations/guide'
import { matterGuide } from '../matter/guide'
import { electricGuide } from '../electric/guide'
import { conservationGuide } from '../conservation/guide'
import { dynamicsGuide } from '../dynamics/guide'
import { kinematicsGuide } from '../kinematics/guide'
import type { StudyPrompt, WebElement, WebLec, WebPage, WebQuiz } from '@/lib/weblec'
import type { LectureCard } from '@/lib/lecture-card'
import type { Topic, Build } from '../gauss/teaching/lesson'
import type { Exploration } from '../explorations/types'
import { springReveals } from '../harmonic/links'
import { springChecks, springPrompts } from '../harmonic/discussion'

export interface Line {
  kind: 'text' | 'formula' | 'table' | 'lead'
  text: string
  accent?: boolean
  rows?: string[][]
}

export interface Page extends Topic {
  stages: Line[][]
  // An index refers to the vetted SVG on this particular page. A name
  // refers to a physical model, with its own variable, units and scales.
  figure?: string
  replacement?: string
  side?: boolean
  study: StudyPrompt[]
  moves: Record<number,number[]>
  checks: WebQuiz[]
}

export interface Seminar {
  course: string
  number: string
  name: string
  topics: Page[]
  lecture: WebLec
  fullOrder: number[]
  shortOrder: number[]
}

function asset(el: WebElement | undefined): Line {
  if (el?.type === 'tex' && el.tex) return { kind: 'formula', text: el.tex }
  if (el?.type === 'table' && el.rows) return { kind: 'table', text: '', rows: el.rows }
  if (el?.paras) {
    const text = el.paras.map(p => p.map(r => r.t).join('')).join(el.softWrap ? '' : ' ').trim()
    if (text) return { kind: 'text', text }
  }
  throw Error('Expected a typeset line or table')
}

function readStage(raw: string, page: WebPage, exp: Exploration): Line[] {
  return raw.split(/\s*;\s*/).flatMap((line): Line[] => {
    const accent = line.startsWith('!')
    const value = accent ? line.slice(1) : line
    if (/^\d+(?: +\d+)*$/.test(value)) {
      return value.split(/ +/).map(i => ({ ...asset(page.elements[+i]), accent }))
    }
    const codes: Record<string, string> = { ':q': exp.question, ':m': exp.model, ':a': exp.explain, ':i': exp.instruction }
    if (value.startsWith('=')) return [{ kind: 'formula', text: value.slice(1), accent }]
    if (value.startsWith('>')) return [{ kind: 'lead', text: value.slice(1), accent }]
    return [{ kind: 'text', text: codes[value] ?? value, accent }]
  })
}

function figureName(value: string | undefined, page: WebPage) {
  if (!value) return
  if (!/^\d+$/.test(value)) return value
  const name = page.elements[+value]?.name
  if (!name) throw Error('Expected a drawing at ' + value)
  return 'svg:' + name
}

// A + line supplies an extra untimed concept check. Each option has a
// separate explanation, so that a plausible wrong answer gets useful feedback.
// Prefix the prompt with = for a teacher edition in place of an imported question.
function concept(raw: string): WebQuiz {
  const [q,...choices]=raw.split(/\s+~~\s+/)
  const options: string[]=[], feedbackPerOption: string[]=[], correct:number[]=[]
  for (const entry of choices) {
    const [choice,comment]=entry.split(/\s+=>\s+/)
    if (!choice || !comment) throw Error('Missing option or reasoning')
    if (choice.startsWith('*')) correct.push(options.length)
    options.push(choice.replace(/^\*/, ''))
    feedbackPerOption.push(comment)
  }
  if (choices.length<2 || correct.length!==1) throw Error('Please mark a single correct option')
  return {t:0,type:'choice',q,options,answer:correct[0],feedbackPerOption}
}

// One authored line per classroom page. A vertical bar is a deliberate pause,
// not a timed caption. Only individual math/text/figure references are read
// from the material shared with the student version. No layout or timing is copied.
export function prepare(course: string, raw: string, material: WebLec, exp: Exploration, guide?: LectureCard): Seminar {
  const [head, ...lines] = raw.trim()
    .replace(/\r?\n +\? +/g, ' :: ')
    .replace(/\r?\n +\+ +/g, ' ++ ')
    .split(/\r?\n/).map(l => l.trim()).filter(l => l && !l.startsWith('//'))
  const [id, number, ...rest] = head.substring(2).trim().split(' ')
  const name = rest.join(' ')
  if (id !== course || !name || lines.length !== material.slides.length) {
    throw Error(course + ' teaching plan: ' + lines.length + ' pages for ' + material.slides.length)
  }
  const guidePages = kinematicsGuide[course] ?? dynamicsGuide[course] ?? conservationGuide[course] ?? electricGuide[course] ?? matterGuide[course] ?? foundationsGuide[course] ?? heatmodernGuide[course] ?? waveopticsGuide[course] ?? fieldwavesGuide[course]
  const prediction=course!=='shm' && !material.slides.some(p=>p.interactions?.length) ? guide : undefined
  let last = 0
  const topics = lines.map((line, index): Page => {
    try {
      const p = material.slides[index]
      const [board, ...quizzes] = line.split(/\s+\+\+\s+/)
      const [source, ...notes] = board.split(/\s+::\s+/)
      const [start, ...entries] = source.split(/\s+\|\s+/)
      const parts = start.match(/^(\d+)(?:\/(\d+))?\s+([^@]+?)(?:\s+@(\S+))?$/)
      if (!parts || +parts[1] !== index + 1 || !entries.length) throw Error('Page number, heading or stages')
      const [, , end, title, plot] = parts
      const [first, next] = (plot ?? '').replace(/^</, '').split('+')
      const figure = figureName(first, p)
      const replacement = figureName(next, p)
      const period: [number, number] | undefined = end ? [last, Number(end)] : undefined
      if (period) {
        if (period[1] <= last || period[1] > 45) throw Error('Pacing')
        last = period[1]
      }
      const stages = entries.map(e => readStage(e, p, exp))
      const passages = guidePages?.[index]
      const reveals = course === 'shm' ? springReveals[index] : passages?.map(p => p.step)
      const study: StudyPrompt[] = course === 'shm' ? springPrompts[index].map((q,i)=>({...q,start:springReveals[index][i]}))
        : passages?.map(({ question, hint, answer, step }) => ({question, hint, answer, start:step})) ?? []
      const moves: Record<number,number[]> = {}
      const spring=course==='shm' && springChecks[index+1]
      const checks: WebQuiz[] = course==='shm' ? (spring ? [spring]:[]) :
        (p.interactions ?? []).map(q=>({...q,t:0,options:q.options?.map((text,i)=>{
          const prefix=text.match(/^([A-Z])[.．、]\s*/)
          return prefix && prefix[1]===String.fromCharCode(65+i) ? text.slice(prefix[0].length):text
        })}))
      if (prediction?.page===index+1) {
        checks.push({t:0,type:'choice',q:prediction.prediction,options:prediction.options,
          answer:prediction.correct,feedbackPerOption:prediction.feedback})
      }
      for (const quiz of quizzes) {
        if (quiz.startsWith('=')) {
          if (!checks.length) throw Error('Expected an existing question')
          checks.splice(0,1,concept(quiz.slice(1)))
        } else checks.push(concept(quiz))
      }
      if (!notes[0] || notes.length!==stages.length+1) throw Error('Teaching note and one cue per step required')
      const builds = stages.map((_, i): Build => {
        const [cue, sweep] = notes[i+1].split(/\s+>>\s+/)
        const [question, point, hint, ...extra] = cue.split(/\s+~~\s+/)
        if (!question || !point || extra.length) throw Error('Expected a question and a teaching point at step '+(i+1))
        if (hint && !passages) study.push({question, hint, answer:point, start:i+1})
        if (sweep) moves[i+1]=sweep.split(',').map(Number)
        const blocks = reveals ? reveals.flatMap((v,k) => v===i+1?[k+1]:[]) : [i+1]
        if (!blocks.length) throw Error('Unmapped teaching step')
        return [blocks, question, point]
      })
      if (index>0 && !study.length) throw Error('Missing discussion prompt')
      return {
        title, figure, replacement, side: plot?.startsWith('<'), period, stages, builds, study, moves, checks,
        watch: notes[0],
      }
    } catch (error) {
      throw Error(course + ' p.' + (index + 1) + ' · ' + error)
    }
  })
  const fullOrder = topics.map((_, i) => i)
  const shortOrder = fullOrder.filter(i => !!topics[i].period)
  if (last !== 45 || shortOrder[0] !== 0 || shortOrder.at(-1) !== topics.length - 1)
    throw Error(course + ' route must begin at the opening and end at minute 45')
  const lecture: WebLec = {
    title: number + ' ' + name, nav: material.nav, footer: '物含妙理', duration: 0, subtitles: [],
    slides: topics.map(({ title, study, checks }, index) => ({
      id: index + 1, heading: index ? title : '封面', kind: 'lecture', narration: '', elements: [],
      bullets: material.slides[index].bullets,
      studyPrompts: study, interactions: checks,
      laser: [], stepTimes: {}, t_start: 0, t_end: 0, duration: 0,
    })),
  }
  return { course, number, name, topics, fullOrder, shortOrder, lecture }
}
