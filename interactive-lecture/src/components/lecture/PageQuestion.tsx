import { useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import type { WebPage } from '@/lib/weblec'
import { renderMath } from '@/lib/lecture'
import { useLessonCard } from '@/lib/lecture-card'
import { questions } from './explorations/prompts'
import { explorations } from './explorations'
import { Example } from './LecturePaper'
import { ExplorationPlot } from './ExplorationPlot'
import './page-question.css'

interface Props { page: WebPage; courseId: string; folio?: number; initial?: number; beforeQuiz?: boolean; onOpen?: () => void; onClose?: () => void }

/** A local, ungraded thinking break. Opening it never completes a timed quiz. */
export function PageQuestion({ courseId, page, folio, initial, beforeQuiz, onOpen, onClose }: Props) {
  const title = useId()
  const ref = useRef<HTMLDialogElement>(null)
  const [index, setIndex] = useState(0)
  const [show, setShow] = useState(0)
  const items = questions(courseId, page)
  const item = items[index] ?? items[0]
  const followUp = page.studyPrompts?.[0]?.followUp
  const study = explorations[courseId]
  const opening = page.heading === '封面' && !!page.studyPrompts?.length
  const cover = page.heading === '封面' && !opening
  const intro = !!study && !cover && !page.studyPrompts?.length && page.id === 1
  // The three custom experiments use a different cover, but their worked
  // examples are provided by the same lesson cards.
  const card = useLessonCard(courseId)
  const derivation = card?.derivations?.find(d => d.page === page.id)
  const [mode, setMode] = useState<'question' | 'experiment' | 'derivation' | 'example'>(intro ? 'experiment' : 'question')
  if (!item && !(cover && card)) return null
  function choose(i: number) { setIndex(i); setShow(0) }
  return <>
    <button className="paper-prompt-trigger" type="button" aria-label={cover ? '随堂例题' : intro ? '本节探究与思考' : '本页思考'} aria-haspopup="dialog"
      onClick={() => { onOpen?.(); choose(initial ?? 0); setMode(intro ? 'experiment' : 'question'); ref.current?.showModal() }}>{cover ? '例题' : intro ? '探究' : '思考'}</button>
    {createPortal(<dialog ref={ref} className="paper-prompt" aria-labelledby={title} onClose={onClose}
      onClick={e => e.stopPropagation()} onKeyDown={e => e.stopPropagation()}>
      <div className="prompt-top">
        <span id={title}>第 {folio ?? page.id} 页{'\u3000'}{cover ? '随堂例题' : page.heading}</span>
        <button type="button" onClick={() => ref.current?.close()}>返回</button>
      </div>
      {cover && card ? <Example example={card.example} /> : <>
        {(study || derivation || opening) && <div className="prompt-modes">
          <button type="button" aria-pressed={mode==='question'} onClick={()=>setMode('question')}>本页思考</button>
          {opening && card && <button type="button" aria-pressed={mode==='example'} onClick={()=>setMode('example')}>随堂例题</button>}
          {derivation && <button type="button" aria-pressed={mode==='derivation'} onClick={()=>setMode('derivation')}>逐步推导</button>}
          {study && <button type="button" aria-pressed={mode==='experiment'} onClick={()=>setMode('experiment')}>本节探究</button>}
        </div>}
        {mode==='example' && card ? <Example example={card.example}/> :
          mode==='derivation' && derivation ? <Example example={derivation} derivation /> :
          mode==='experiment' && study ? <div className="prompt-lab">
          <div><h2>{study.question}</h2><p>{study.instruction}</p></div>
          <ExplorationPlot data={study}/>
        </div> : <>
      <div className="prompt-content" aria-live="polite">
        <h2 dangerouslySetInnerHTML={{ __html: renderMath(item.question) }} />
        {show >= 1 && item.hint && <p><b>提示{'\u3000'}</b><span dangerouslySetInnerHTML={{ __html: renderMath(item.hint) }} /></p>}
        {show === 2 && <p dangerouslySetInnerHTML={{ __html: renderMath(item.answer) }} />}
        {beforeQuiz && <small>完成本页随堂题后，可回到这里查看解释。</small>}
      </div>
      <div className="prompt-actions">
        {show === 0 && item.hint && <button type="button" onClick={() => setShow(1)}>给我提示</button>}
        {beforeQuiz && show>0 && item.answer!==item.hint && <button type="button" className="prompt-primary"
          onClick={()=>setShow(show===2?1:2)}>{show===2?'收起线索':'再给一条线索'}</button>}
        {!beforeQuiz && (!followUp || show>0) && <button type="button" className="prompt-primary" onClick={() => setShow(show === 2 ? (followUp?1:0) : 2)}>
          {followUp ? (show === 2 ? '收起追问' : '再追问') : (show === 2 ? '收起解释' : '查看解释')}
        </button>}
        {items.length > 1 && <button type="button" onClick={() => choose((index + 1) % items.length)}>换一题{'\u3000'}{index + 1}/{items.length}</button>}
      </div>
        </>}
      </>}
    </dialog>, document.fullscreenElement ?? document.body)}
  </>
}
