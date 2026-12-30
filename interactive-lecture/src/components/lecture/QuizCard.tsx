import { useId, useLayoutEffect, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import './quiz-card.css'
import { renderMath } from '@/lib/lecture'
import type { WebQuiz } from '@/lib/weblec'
import DIAGRAMS from './diagrams'

interface Props {
  quiz: WebQuiz
  /** 作答完成后点「继续播放」：恢复播放并记为已答 */
  onContinue: () => void
  continueLabel?: string
  skipLabel?: string
  /** 仅课程显式启用时使用适合课堂投影的大字号；窄屏沿用原排版。 */
  largeDisplay?: boolean
}

/** 普通题在弹层作答；活动题依次经历预测、任务、操作、解释。
    操作阶段只留紧凑浮条，不遮挡 iframe，父组件始终锁住讲解音频。 */
export default function QuizCard({ quiz, onContinue, continueLabel = '继续播放', largeDisplay = false, skipLabel = '跳过本题' }: Props) {
  const isChoice = Array.isArray(quiz.options)
  const isActivity = quiz.type === 'activity'
  const titleId = useId()
  const [picks, setPicks] = useState<number[]>([])
  const multi = Array.isArray(quiz.answer)
  const correct = Array.isArray(quiz.answer) ? quiz.answer : typeof quiz.answer === 'number' ? [quiz.answer] : []
  const matches = correct.length === picks.length && correct.every(i => picks.includes(i))
  const Diagram = quiz.diagram ? DIAGRAMS[quiz.diagram] : undefined
  const [revealed, setRevealed] = useState(false)
  const [hintOpen, setHintOpen] = useState(false)
  const hint = import.meta.env?.MODE === 'inquiry' && !revealed ? quiz.inquiryHint : undefined
  const [operating, setOperating] = useState(false)
  const predictionDone = revealed
  const [operationDone, setOperationDone] = useState(false)
  const done = isActivity ? operationDone : predictionDone
  const showFeedback = predictionDone && (!isActivity || operationDone)
  const selectedFeedback = picks.map(i => quiz.feedbackPerOption?.[i]).filter(Boolean).join(' ')
  function selectOption(i: number) {
    if (multi) {
      setPicks(current => current.includes(i) ? current.filter(index => index !== i) : [...current, i])
    } else {
      setPicks([i])
      setRevealed(true)
    }
  }
  const panel = useRef<HTMLDivElement>(null)
  const nextButton = useRef<HTMLButtonElement>(null)
  const canChoose = !predictionDone || (!multi && !isActivity)
  const submitMultiple = multi && !predictionDone
  const letter = (i: number) => String.fromCharCode(65 + i)

  // Keep keyboard input inside the question, including when the portal moves
  // into or out of the fullscreen player. Leave the activity iframe alone.
  const taskOpen = isActivity && predictionDone && !operationDone
  const dialogOpen = !taskOpen || !operating
  useLayoutEffect(() => {
    const box = panel.current
    if (!box || !dialogOpen) return
    const previous = document.activeElement
    const focus = () => box.focus({ preventScroll: true })
    focus()
    document.addEventListener('fullscreenchange', focus)
    return () => {
      document.removeEventListener('fullscreenchange', focus)
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus({ preventScroll: true })
    }
  }, [dialogOpen, taskOpen])

  // Submitting locks the choices. Move focus off the now disabled option,
  // so the next Enter can advance without tabbing through the page behind it.
  useLayoutEffect(() => {
    if (multi && showFeedback) {
      nextButton.current?.focus({ preventScroll: true })
      panel.current?.querySelector('.quiz-explanation')?.scrollIntoView({ block: 'nearest' })
    }
  }, [multi, showFeedback])

  function onQuizKey(e: KeyboardEvent<HTMLDivElement>) {
    if (e.altKey || e.metaKey || e.ctrlKey || e.nativeEvent.isComposing) return
    const box = e.currentTarget
    if (e.key === 'Tab') {
      const buttons = box.querySelectorAll<HTMLButtonElement>('button:enabled')
      const first = buttons[0], last = buttons[buttons.length - 1]
      if (first && (e.shiftKey ? e.target === first || e.target === box : e.target === last)) {
        e.preventDefault()
        const target = e.shiftKey ? last : first
        target.focus()
      }
      return
    }
    if (e.key === 'Enter') {
      if (e.repeat) { e.preventDefault(); return }
      const onPick = e.target instanceof HTMLElement && e.target.matches('[data-quiz-option][aria-pressed="true"]')
      if ((onPick || e.target === box) && (done || (submitMultiple && picks.length))) {
        e.preventDefault()
        if (done) onContinue()
        else setRevealed(true)
      }
      return
    }
    if (!isChoice || !/^[a-z1-9]$/i.test(e.key)) return
    const index = /[1-9]/.test(e.key) ? Number(e.key) - 1 : e.key.toUpperCase().charCodeAt(0) - 65
    const option = box.querySelectorAll<HTMLButtonElement>('[data-quiz-option]')[index]
    if (!option) return
    e.preventDefault()
    e.stopPropagation()
    if (e.repeat || !canChoose) return
    option.focus({ preventScroll: true })
    option.scrollIntoView({ block: 'nearest' })
    selectOption(index)
  }

  if (taskOpen) {
    if (operating) {
      return (
        <div className="classroom-quiz-toolbar fixed bottom-3 left-3 z-50 flex max-w-[calc(100vw-24px)] flex-wrap items-center gap-2 rounded-lg border border-[#ccd9ed] bg-[#ffffff] p-3 text-sm text-[#102646] shadow-xl"
          data-classroom-quiz={largeDisplay ? 'large' : undefined}
          role="region" aria-label="课堂活动操作阶段">
          <span className="font-semibold text-[#2759ae]">讲解已暂停 · 请完成操作</span>
          <button onClick={() => setOperating(false)}
            className="chrome-btn px-3 py-2">任务说明</button>
          <button onClick={() => setOperationDone(true)}
            className="chrome-btn chrome-btn-gold px-3 py-2">
            已完成操作，查看解释
          </button>
        </div>
      )
    }
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
        data-classroom-quiz={largeDisplay ? 'large' : undefined}
        role="dialog" aria-modal="true" aria-labelledby={titleId}>
        <div ref={panel} tabIndex={-1} onKeyDown={onQuizKey} className="classroom-quiz-panel w-[min(560px,92vw)] max-h-[80vh] overflow-y-auto rounded-xl border border-[#ccd9ed] bg-[#ffffff] p-6 shadow-2xl">
          <h2 id={titleId} className="mb-3 font-semibold text-[#2359ca]">预测已记录 · 操作任务</h2>
          {picks.length > 0 && <div className="mb-3 text-sm leading-relaxed text-[#304665]">
            你的预测：<span dangerouslySetInnerHTML={{ __html: renderMath(picks.map(i => quiz.options![i]).join('、')) }} />
          </div>}
          {quiz.task && <div className="mb-3 text-base leading-relaxed text-[#102646]"
            dangerouslySetInnerHTML={{ __html: renderMath(quiz.task) }} />}
          {quiz.observe && <div className="rounded-lg bg-[#f1f6ff] px-4 py-3 text-sm leading-relaxed text-[#304665]">
            <div className="mb-1 font-semibold text-[#2759ae]">需要观察的量</div>
            <span dangerouslySetInnerHTML={{ __html: renderMath(quiz.observe) }} />
          </div>}
          {quiz.plannedSeconds != null && <p className="mt-3 text-xs leading-relaxed text-[#516582]">
            操作时间约 {Math.round(quiz.plannedSeconds / 60 * 10) / 10} 分钟，完成预测、操作和结论整理后继续。
          </p>}
          <p data-quiz-secondary className="mt-3 text-sm text-[#304665]">操作期间讲解保持暂停。完成后查看理论解释，再继续播放。</p>
          <button onClick={() => setOperating(true)}
            className="chrome-btn chrome-btn-gold mt-5 w-full py-2.5 text-base">
            开始操作（收起提示）
          </button>
          <button type="button" className="chrome-btn mt-2 w-full py-2" onClick={() => setOperationDone(true)}>暂不操作，查看解释</button>
        </div>
      </div>
    )
  }

  return (
    <div className={`fixed inset-0 z-50 flex items-center justify-center ${multi || Diagram ? 'bg-[#26383f]' : 'bg-black/60 backdrop-blur-sm'}`}
      data-classroom-quiz={largeDisplay ? 'large' : undefined}
      role="dialog" aria-modal="true" aria-labelledby={titleId}>
      <div ref={panel} tabIndex={-1} onKeyDown={onQuizKey}
        className="classroom-quiz-panel quiz-card rounded-xl border border-[#ccd9ed] bg-white shadow-2xl">
        <div className="quiz-body">
          <div className="mb-1 flex flex-wrap items-center justify-between gap-x-2 text-xs font-semibold tracking-wider text-[#2359ca]">
            <span>随堂互动 · {isActivity ? operationDone ? '观察后的理论解释' : '操作前的预测' : multi ? '多选题' : isChoice ? '选择题' : '思考题'}</span>
            {isChoice && canChoose && <span className="quiz-key-hint">按 A–{letter(quiz.options!.length - 1)} 选择{multi ? '，回车提交' : ''}</span>}
            {hint && <button type="button" className="iq-clue-toggle" aria-expanded={hintOpen}
              aria-controls={titleId+'-hint'} onClick={()=>setHintOpen(v=>!v)}>{hintOpen?'收起提示':'给我提示'}</button>}
          </div>
          <div id={titleId} className="mb-4 text-base leading-relaxed text-[#102646]"
            dangerouslySetInnerHTML={{ __html: renderMath(quiz.q) }} />
          {hint && <div id={titleId+'-hint'} className="iq-clue text-sm" aria-live="polite" hidden={!hintOpen}>{hintOpen?hint:null}</div>}
          {Diagram && <div className="mb-3 h-[clamp(150px,23vh,200px)]"><Diagram /></div>}

          {isChoice ? (
            <div className="space-y-2">
              {quiz.options!.map((opt, i) => {
                let cls = 'border-[#ccd9ed] text-[#102646] hover:bg-[#eff5ff]'
                if (showFeedback) {
                  if (correct.includes(i)) cls = 'border-emerald-500 bg-emerald-50 text-emerald-700'
                  else if (picks.includes(i)) cls = 'border-[#ef476f] bg-[#ef476f]/10 text-[#c2274f]'
                  else cls = 'border-[#d6dfed] text-[#516582]'
                } else if (picks.includes(i)) {
                  cls = 'border-[#2759ae] bg-[#e4edff] text-[#102646]'
                }
                return (
                  <button key={i} type="button" data-quiz-option aria-keyshortcuts={letter(i)} disabled={!canChoose} aria-pressed={picks.includes(i)}
                    onClick={() => selectOption(i)}
                    className={`flex w-full items-center gap-3 rounded-lg border px-4 py-2.5 text-left text-sm transition ${cls}`}>
                    <span className="shrink-0 font-bold">{letter(i)}</span>
                    <span dangerouslySetInnerHTML={{ __html: renderMath(opt) }} />
                    {showFeedback && correct.includes(i) && <span className="ml-auto shrink-0">{multi && !picks.includes(i) ? '漏选' : '✓'}</span>}
                    {showFeedback && picks.includes(i) && !correct.includes(i) && <span className="ml-auto shrink-0">✗</span>}
                  </button>
                )
              })}
            </div>
          ) : (
            <div>
              {!revealed ? (
                <button onClick={() => setRevealed(true)}
                  className="chrome-btn px-4 py-2 text-sm text-[#2759ae]">
                  {isActivity ? '已写下预测，查看操作任务' : '查看参考答案'}
                </button>
              ) : (
                <div className="rounded-lg bg-[#f1f6ff] px-4 py-3 text-sm leading-relaxed text-[#102646]">
                  <div className="mb-1 text-xs font-semibold text-[#2359ca]">参考答案</div>
                  <span dangerouslySetInnerHTML={{ __html: renderMath(String(quiz.answer)) }} />
                </div>
              )}
            </div>
          )}

          {showFeedback && (selectedFeedback || quiz.explain) && (
            <div className="quiz-explanation text-sm text-[#304665]">
              {selectedFeedback && <p dangerouslySetInnerHTML={{ __html: renderMath(selectedFeedback) }} />}
              {quiz.explain && <p><strong>{isActivity ? '观察与理论的联系' : '解析'}</strong>{' '}
                <span dangerouslySetInnerHTML={{ __html: renderMath(quiz.explain) }} /></p>}
            </div>
          )}
        </div>

        <div className="quiz-actions">
          {isChoice && showFeedback && <span role="status" className={matches ? 'text-emerald-700' : 'text-[#b52b4b]'}>
            {matches ? `回答正确 · ${picks.map(letter).join('、')}` : `已选 ${picks.map(letter).join('、')}，正确答案 ${correct.map(letter).join('、')}`}
          </span>}
          {!done && !picks.length && <button type="button" className="chrome-btn quiz-skip" onClick={onContinue}>{skipLabel}</button>}
          {submitMultiple && picks.length > 0 && <span role="status">已选 {picks.map(letter).join('、')}</span>}
          {submitMultiple ? (
            <button type="button" disabled={!picks.length} onClick={() => setRevealed(true)}
              className="chrome-btn quiz-next">提交选择</button>
          ) : (
            <button ref={nextButton} type="button" onClick={onContinue} disabled={!done} className="chrome-btn quiz-next">
              {continueLabel}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
