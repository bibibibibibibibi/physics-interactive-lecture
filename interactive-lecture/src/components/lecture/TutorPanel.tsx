import { useEffect, useRef } from 'react'
import { renderMath } from '@/lib/lecture'
import type { Msg, QA } from '@/lib/lecture'

interface Props {
  questionPaused?: boolean
  localLesson?: boolean
  typesetSuggestions?: boolean
  messages: Msg[]
  thinking: boolean
  input: string
  onInputChange: (v: string) => void
  onAsk: (q: string) => void
  /** 当前上下文相关的候选问题（消息为空时展示） */
  suggestions: QA[]
  /** 已选中的上下文标签；null=默认围绕当前页提问 */
  contextLabel: string | null
  onClearContext: () => void
}

/** AI 助教常驻聊天区：上下文标签 + 候选问题 + 对话记录 + 输入框 */
export default function TutorPanel({ typesetSuggestions, questionPaused, localLesson, messages, thinking, input, onInputChange, onAsk, suggestions, contextLabel, onClearContext }: Props) {
  const chatEndRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const last = chatEndRef.current
    const box = last?.parentElement
    if (!box || !messages.length) return
    // A long explanation should open at the first line of the new answer.
    const top = thinking ? box.scrollHeight : last.offsetTop - 8
    box.scrollTo({ top, behavior: 'instant' })
  }, [messages, thinking])

  return (
    <div data-lecture-chat className="flex flex-col min-h-0 flex-1">
      <div className="px-3 py-1 shrink-0 flex items-center gap-2 min-h-[44px]">
        <span className="text-sm chrome-label shrink-0">{localLesson ? '本课答疑' : 'AI 助教'}</span>
        {contextLabel != null || questionPaused ? (
          <>
            <span className="flex-1 truncate text-xs" title={contextLabel ?? undefined}>{contextLabel ?? '已暂停'}</span>
            <button type="button" onClick={onClearContext} className="chrome-btn chrome-btn-gold shrink-0 min-h-10 px-3 text-sm"
              title="清除上下文并继续播放">继续课堂</button>
          </>
        ) : (
          <span className="text-xs truncate" style={{ color: 'var(--c-faint)' }}>默认围绕当前页提问</span>
        )}
      </div>
      <div className="relative flex-1 overflow-y-auto px-4 py-2 space-y-3" role="log" aria-label="答疑记录">
        {messages.length === 0 && (
          <div className="text-sm" style={{ color: 'var(--c-mute)' }}>
            点击字幕句或金色知识点可带着上下文提问，也可以直接输入问题：
          </div>
        )}
        {suggestions.length > 0 && messages.length === 0 && (
          <div className="flex flex-wrap gap-2">
            {suggestions.map((qa, i) => (
              <button key={i} onClick={() => onAsk(qa.q)}
                className="rounded-full border border-[#47675b]/45 px-3 py-1 text-xs text-[#47675b] hover:bg-[#47675b] hover:text-[#faf8e9] transition">
                {typesetSuggestions ? <span dangerouslySetInnerHTML={{ __html: renderMath(qa.q) }} /> : qa.q}
              </button>
            ))}
          </div>
        )}
        {messages.map((m, i) => (
          <div key={i} ref={i === messages.length - 1 ? chatEndRef : undefined} className={m.role === 'user' ? 'text-right' : ''}>
            <div className={`inline-block max-w-[90%] overflow-x-auto [overflow-wrap:anywhere] rounded-xl px-3 py-2 text-sm leading-relaxed text-left ${
              m.role === 'user' ? 'chrome-bubble-user' : 'chrome-bubble-ai'
            }`}
              dangerouslySetInnerHTML={{ __html: renderMath(m.text) }} />
            {m.source && <a href={m.source.href} className="block text-sm mt-2 font-semibold" style={{ color: 'var(--studio-accent)' }}>{m.source.label}</a>}
          </div>
        ))}
        {thinking && (
          <div className="text-sm animate-pulse" style={{ color: 'var(--c-mute)' }}>{localLesson ? '正在查找本讲推导…' : 'AI 助教思考中…'}</div>
        )}
      </div>
      <div className="p-3 shrink-0" style={{ borderTop: '1px solid var(--c-rule)' }}>
        <div className="flex gap-2">
          <input
            value={input}
            onChange={e => onInputChange(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter' && !e.nativeEvent.isComposing && e.keyCode !== 229 && !thinking) onAsk(input)
            }}
            aria-label="向助教提问"
            placeholder="输入你的问题…"
            className="chrome-input min-w-0 flex-1 px-3 py-3 text-base"
          />
          <button onClick={() => onAsk(input)} disabled={thinking || !input.trim()}
            className="chrome-btn chrome-btn-gold shrink-0 px-4 py-3 text-base">
            提问
          </button>
        </div>
        <div className="mt-2 text-xs" style={{ color: 'var(--c-faint)' }}>{localLesson ? '只查本讲的讲解、推导和例题' : '支持知识点提问 · 优先使用本课预设问答'}</div>
      </div>
    </div>
  )
}
