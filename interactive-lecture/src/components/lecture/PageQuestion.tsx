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

interface Props { page: WebPage; courseId: string; onOpen?: () => void; onClose?: () => void }

/** A local, ungraded thinking break. Opening it never completes a timed quiz. */
export function PageQuestion({ courseId, page, onOpen, onClose }: Props) {
  const title = useId()
  const ref = useRef<HTMLDialogElement>(null)
  const [index, setIndex] = useState(0)
  const [show, setShow] = useState(0)
  const items = questions(courseId, page)
  const item = items[index] ?? items[0]
  const study = explorations[courseId]
  const cover = page.heading === '封面'
  const intro = !!study && !cover && page.id === 1
  // The three custom experiments use a different cover, but their worked
  // examples are provided by the same lesson cards.
  const card = useLessonCard(cover ? courseId : '')
  const [exploring, setExploring] = useState(intro)
  if (!item && !(cover && card)) return null
  function choose(i: number) { setIndex(i); setShow(0) }
  return <>
    <button className="paper-prompt-trigger" type="button" aria-label={cover ? '随堂例题' : intro ? '本节探究与思考' : '本页思考'} aria-haspopup="dialog"
      onClick={() => { onOpen?.(); choose(0); setExploring(intro); ref.current?.showModal() }}>{cover ? '例题' : intro ? '探究' : '思考'}</button>
    {createPortal(<dialog ref={ref} className="paper-prompt" aria-labelledby={title} onClose={onClose}
      onClick={e => e.stopPropagation()} onKeyDown={e => e.stopPropagation()}>
      <div className="prompt-top">
        <span id={title}>第 {page.id} 页{'\u3000'}{cover ? '随堂例题' : page.heading}</span>
        <button type="button" onClick={() => ref.current?.close()}>返回</button>
      </div>
      {cover && card ? <Example example={card.example} /> : <>
        {study && <div className="prompt-modes">
          <button type="button" aria-pressed={!exploring} onClick={()=>setExploring(false)}>本页思考</button>
          <button type="button" aria-pressed={exploring} onClick={()=>setExploring(true)}>本节探究</button>
        </div>}
        {exploring && study ? <div className="prompt-lab">
          <div><h2>{study.question}</h2><p>{study.instruction}</p></div>
          <ExplorationPlot data={study}/>
        </div> : <>
      <div className="prompt-content" aria-live="polite">
        <h2 dangerouslySetInnerHTML={{ __html: renderMath(item.question) }} />
        {show >= 1 && item.hint && <p><b>提示{'\u3000'}</b><span dangerouslySetInnerHTML={{ __html: renderMath(item.hint) }} /></p>}
        {show === 2 && <p dangerouslySetInnerHTML={{ __html: renderMath(item.answer) }} />}
      </div>
      <div className="prompt-actions">
        {show === 0 && item.hint && <button type="button" onClick={() => setShow(1)}>给我提示</button>}
        <button type="button" className="prompt-primary" onClick={() => setShow(show === 2 ? 0 : 2)}>{show === 2 ? '收起解释' : '查看解释'}</button>
        {items.length > 1 && <button type="button" onClick={() => choose((index + 1) % items.length)}>换一题{'\u3000'}{index + 1}/{items.length}</button>}
      </div>
        </>}
      </>}
    </dialog>, document.fullscreenElement ?? document.body)}
  </>
}
