import { memo, useState } from 'react'
import { ArrowLeft, ArrowRight, RotateCcw } from 'lucide-react'
import type { WebLec } from '@/lib/weblec'
import { renderMath } from '@/lib/lecture'
import textbook from '@/lib/textbook-map.json'
import { useLessonCard, type LectureCard } from '@/lib/lecture-card'
import { ExplorationPlot } from './ExplorationPlot'
import { explorations } from './explorations'
import { ConceptExperiment } from './ConceptExperiment'
import './lecture-paper.css'

const experimentPrompts: Record<string, [string, string]> = {
  'kin1-1': ['质点折返后，位移和路程怎样变化？', '拖动时间轴，比较折返前后同一位置的速度。'],
  'kin5-3': ['把正电荷移到球外，净通量和球面各点的场强会怎样变化？', '拖动电荷，观察电场方向与球面外法线的夹角。'],
  'kin13-2': ['同样膨胀到原体积的两倍，气体做功的能量从哪里来？', '移动活塞，比较三种过程的能量收支。'],
}

type ExampleProps =
  | { example: LectureCard['example']; derivation?: false }
  | { example: NonNullable<LectureCard['derivations']>[number]; derivation: true }

export function Example({ example, derivation }: ExampleProps) {
  const [step, setStep] = useState(0)
  const stages = [...example.steps, example.conclusion]
  const end = step === stages.length
  return <section className="paper-example" aria-label={derivation ? '分步推导' : '分步例题'}
    onClick={e => e.stopPropagation()} onDoubleClick={e => e.stopPropagation()}
    onKeyDown={e => { if (e.key !== 'Escape') e.stopPropagation() }}
    onTouchStart={e => e.stopPropagation()} onTouchEnd={e => e.stopPropagation()}>
    <div className="paper-label">{derivation ? '逐步推导' : '随堂例题'}</div>
    <p className="paper-problem" dangerouslySetInnerHTML={{ __html: renderMath(example.problem) }} />
    <div className="paper-solution" aria-live="polite">
      {derivation && step === 0 && <><div className="paper-label">条件</div>
        <p dangerouslySetInnerHTML={{ __html: renderMath(example.setup) }} /></>}
      {step > 0 && <><div className="paper-label">{end ? '结论' : '第 ' + step + (derivation ? ' / ' + example.steps.length : '') + ' 步'}</div>
        <p dangerouslySetInnerHTML={{ __html: renderMath(stages[step - 1]) }} /></>}
      {derivation && end && <details className="paper-check">
        <summary>核对结果</summary>
        <p dangerouslySetInnerHTML={{ __html: renderMath(example.check) }} />
      </details>}
    </div>
    <div className="paper-actions">
      {step > 0 && <button type="button" onClick={() => setStep(step - 1)} aria-label={derivation ? '推导上一步' : '例题上一步'}><ArrowLeft size={42} /></button>}
      <button type="button" onClick={() => setStep(end ? 0 : step + 1)}>
        {end ? '重新思考' : step === 0 ? (derivation ? '开始推导' : '查看思路') : step === stages.length - 1 ? '查看结论' : '下一步'}
        {end ? <RotateCcw size={36} /> : <ArrowRight size={40} />}
      </button>
    </div>
  </section>
}

// Keep numbers with their units in the question and experiment instructions.
function keepUnits(text: string) {
  return text.replace(/(\d) (?=(?:[ckmμnp]?m(?:\/s²?)?|rad(?:\/s²?)?|kg|ms|[kMT]?Hz|k?Pa|mol|[kM]?eV|[NJVWKTgsAC])(?:[^\w]|$))/g, '$1\u00a0')
}

// Break at a clause first. If one clause is long, keep the same physics
// terms together as on the derivation pages, including numbers with units.
function openingText(text: string, question = false) {
  return keepUnits(text).split(/(?<=[，。？])/).filter(Boolean).map((clause,i) =>
    <span key={i} className={question ? 'paper-clause' : undefined}
      dangerouslySetInnerHTML={{ __html: renderMath(clause, true) }} />)
}

// Projection titles may be shorter than the chapter index. Keep physics
// terms together when a long title would otherwise wrap inside a word.
const coverTopics: Record<string, string[]> = {
  'kin16-3': ['守恒量、对称性', '和标准模型'],
  'kin13-1': ['准静态过程、功与热量'],
  'kin12-10': ['实际气体的', '范德瓦耳斯方程'],
  'kin12-8': ['分子平均碰撞频率', '和平均自由程'],
  'kin12-6': ['麦克斯韦气体分子', '速率分布律'],
  'opt11-4': ['劈尖与牛顿环', '迈克尔孙干涉仪'],
  'kin8-5': ['位移电流与', '麦克斯韦方程组'],
  'kin4-4': ['力矩做功', '定轴转动的动能定理'],
}

function Opening({ courseId, lecture }: { courseId: string; lecture: WebLec }) {
  const card = useLessonCard(courseId)
  const [number, ...words] = lecture.title.trim().split(/\s+/)
  const topic = coverTopics[courseId] ?? words
  const study = explorations[courseId]
  const [question, instruction] = experimentPrompts[courseId] ?? [study?.question, study?.instruction]
  const title = topic.join(' ') || number
  const size = Math.min(96, Math.max(70, Math.floor(772 / Math.max(...topic.map(w => w.length)))))
  const titleLines = title.length > 9 && topic.length > 1
    ? topic.map(w => <span key={w} style={{ display: 'inline-block', maxWidth:'100%', marginInlineEnd: '.1em' }}>{w}</span>)
    : title
  const source = lecture.slides[0].elements.map(e => e.paras?.flat().map(r => r.t).join('')).filter(Boolean)
  return <div className="paper-opening">
    <div className="paper-intro">
      <div className="paper-kicker"><b>{number}</b>{lecture.footer}</div>
      <h2 style={{ fontSize: size }}>{titleLines}</h2>
      <p className="paper-question">{openingText(question || card?.goal || '', true)}</p>
      {(instruction || card) && <div className="paper-prior">
        <div className="paper-label">{instruction ? '动手试一试' : '先修知识'}</div>
        {openingText(instruction || card?.prerequisite || '')}
      </div>}
    </div>
    <div className="paper-feature">
      {study ? <ExplorationPlot data={study} /> : question ? <ConceptExperiment courseId={courseId} /> : card?.example ? <Example example={card.example} />
        : <div className="paper-fallback">{source.slice(2).map((s, i) =>
          <p key={i} dangerouslySetInnerHTML={{ __html: renderMath(s!) }} />)}</div>}
    </div>
  </div>
}

/** Draw only in the reserved margin. Chapter 0 has its own top-aligned heading. */
export const LecturePaper = memo(function LecturePaper({ courseId, lecture, index }: {
  courseId: string; lecture: WebLec; index: number
}) {
  const page = lecture.slides[index]
  if (!page) return null
  if (!index && page.heading === '封面') return <Opening courseId={courseId} lecture={lecture} />
  const [num, ...words] = lecture.title.trim().split(/\s+/)
  const numbered = /^\d+-\d+$/.test(num)
  // The older chapter 9 files store just the title. Use their textbook link
  // to match the section number on the course directory and the other pages.
  const section = numbered ? num :
    textbook[courseId as keyof typeof textbook]?.match(/[?&]sec=(\d+\.\d+)/)?.[1].replace('.', '-')
  return <>
    {page.elements.every(e => e.y >= 88) && <div className="paper-running">
      <span className="paper-name">{section && <strong>{section}</strong>}{numbered ? words.join(' · ') : lecture.title}</span>
      <span>{courseId === 'pre_vector' ? '课前数学基础' : lecture.footer}</span>
      <b>{String(index + 1).padStart(2, '0')} <small>/ {lecture.slides.length}</small></b>
    </div>}
    <div className="paper-progress" aria-hidden="true"><div style={{ width: (index + 1) / lecture.slides.length * 100 + '%' }} /></div>
  </>
})
