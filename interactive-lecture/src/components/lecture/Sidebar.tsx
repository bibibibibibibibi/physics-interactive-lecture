import { useLayoutEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import SubtitlePanel from './SubtitlePanel'
import TutorPanel from './TutorPanel'
import type { Msg, QA, Sub } from '@/lib/lecture'

interface Props {
  /** Increment for every external request, including an already selected hotspot. */
  revealVersion?: number
  closePanel?: () => void
  questionPaused?: boolean
  localLesson?: boolean
  subs: Sub[]
  curSubStart: number | null
  textOnly?: boolean
  t: number
  onOpenSubtitle: (s: Sub) => void
  messages: Msg[]
  thinking: boolean
  input: string
  onInputChange: (v: string) => void
  onAsk: (q: string) => void
  suggestions: QA[]
  contextLabel: string | null
  onClearContext: () => void
}

/** 右侧栏：可滚动字幕列表 + 常驻聊天框，宽度与分区高度均可拖拽，可整体收起 */
export default function Sidebar({
  closePanel, revealVersion = 0, questionPaused, localLesson, subs, curSubStart, textOnly, t, onOpenSubtitle,
  messages, thinking, input, onInputChange, onAsk, suggestions, contextLabel, onClearContext,
}: Props) {
  const [sideW, setSideW] = useState(380)
  const [subH, setSubH] = useState(240)
  // A new question opens the sidebar even if the preceding one was collapsed.
  const [collapsedAt, setCollapsedAt] = useState<number | null>(null)
  const collapsed = collapsedAt === revealVersion
  const panel = useRef<HTMLElement>(null)

  // On narrow screens the tutor follows the notes and all the page's
  // hotspots. Bring the answer into view when a student requests it.
  useLayoutEffect(() => {
    if (collapsed || (!questionPaused && contextLabel == null)) return
    const chat = panel.current?.querySelector<HTMLElement>('[data-lecture-chat]')
    if (chat) chat.scrollIntoView({ block: chat.clientHeight > window.innerHeight ? 'start' : 'nearest', behavior: 'instant' })
  }, [collapsed, contextLabel, questionPaused, revealVersion])

  function returnToLecture() {
    onClearContext()
    const stage = panel.current?.closest('.studio-lesson-layout')?.querySelector('.lesson-stage-viewport')
    stage?.scrollIntoView({ block: 'nearest', behavior: 'instant' })
  }

  /** 拖拽调整侧栏宽度 / 字幕区高度 */
  function startDrag(e: React.MouseEvent, mode: 'width' | 'subH') {
    e.preventDefault()
    const startX = e.clientX
    const startY = e.clientY
    const startW = sideW
    const startH = subH
    // Reserve the title, input and at least five readable lines for the reply.
    const maxSubH = (panel.current?.clientHeight ?? 620) - 320
    function onMove(ev: MouseEvent) {
      if (mode === 'width') setSideW(Math.min(600, Math.max(280, startW - (ev.clientX - startX))))
      else setSubH(Math.max(120, Math.min(maxSubH, startH + ev.clientY - startY)))
    }
    function onUp() {
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', onUp)
    }
    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
  }

  return (
    <aside
      ref={panel}
      className={`chrome-panel relative flex flex-col sticky top-6 overflow-hidden w-full lg:w-[var(--sidew)] transition-[width] duration-200 ${collapsed ? 'h-auto lg:h-[620px]' : 'h-[620px]'}`}
      style={{ '--sidew': collapsed ? '44px' : `${sideW}px` } as CSSProperties}
    >
      {collapsed ? (
        <button
          onClick={() => setCollapsedAt(null)}
          className="flex-1 flex flex-col items-center gap-3 py-4 transition"
          style={{ color: 'var(--c-mute)' }}
          title="展开侧栏"
        >
          <span className="text-lg leading-none">«</span>
          <span className="text-xs tracking-widest [writing-mode:vertical-rl]">讲解字幕 · AI 助教</span>
        </button>
      ) : (
        <>
          {/* 左缘宽度拖拽手柄 */}
          <div
            onMouseDown={e => startDrag(e, 'width')}
            className="hidden lg:block absolute left-0 top-0 bottom-0 w-1.5 cursor-ew-resize z-10 hover:bg-[#47675b]/25 active:bg-[#47675b]/40"
            title="拖动调整侧栏宽度"
          />
          <div className="px-4 py-2 flex items-baseline justify-between shrink-0" style={{ borderBottom: '1px solid var(--c-rule)' }}>
            <span className="text-sm chrome-label">{textOnly ? '本句以文字讲解' : '讲解字幕'}</span>
            <div className="flex items-center gap-2">
              <span className="text-xs" style={{ color: 'var(--c-faint)' }}>点击句子提问</span>
              <button
                onClick={closePanel ?? (() => setCollapsedAt(revealVersion))}
                className="min-w-9 min-h-8 text-lg leading-none"
                aria-label={closePanel ? "关闭字幕与答疑" : "收起侧栏"}
                style={{ color: 'var(--c-faint)' }}
                title={closePanel ? "关闭字幕与答疑" : "收起侧栏"}
              >
                {closePanel ? "×" : "»"}
              </button>
            </div>
          </div>
          <SubtitlePanel
            subs={subs}
            curSubStart={curSubStart}
            textOnly={textOnly}
            t={t}
            height={subH}
            onOpenSubtitle={onOpenSubtitle}
          />
          {/* 高度拖拽分隔条 */}
          <div
            onMouseDown={e => startDrag(e, 'subH')}
            className="h-1.5 shrink-0 cursor-ns-resize hover:bg-[#47675b]/30 active:bg-[#47675b]/50"
            style={{ background: 'var(--c-rule)' }}
            title="拖动调整字幕区高度"
          />
          <TutorPanel
            typesetSuggestions={!!closePanel}
            questionPaused={questionPaused}
            localLesson={localLesson}
            messages={messages}
            thinking={thinking}
            input={input}
            onInputChange={onInputChange}
            onAsk={onAsk}
            suggestions={suggestions}
            contextLabel={contextLabel}
            onClearContext={returnToLecture}
          />
        </>
      )}
    </aside>
  )
}
