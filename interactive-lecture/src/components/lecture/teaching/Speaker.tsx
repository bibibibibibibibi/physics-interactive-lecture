import { useCallback, useEffect, useLayoutEffect, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { MonitorSpeaker } from 'lucide-react'
import { plotShortcut } from '../gauss/teaching/motion'
import type { Seminar } from './plan'
import type { WebQuiz } from '@/lib/weblec'
import { renderMath } from '@/lib/lecture'
import styles from '../gauss/teaching/speaker.css?raw'

// A separate document has its own style tree. Copy the local math fonts as
// well, so the speaker and the printed plan can read exactly the same notation.
function MathText({ text }: { text: string }) {
  return <span dangerouslySetInnerHTML={{ __html: renderMath(text) }} />
}

interface SpeakerProps {
  seminar: Seminar
  resetScroll?: boolean
  optionNotes?: boolean
  endNote?: {label:string; content:ReactNode}
  page: number
  build: number
  order: number[]
  whole: boolean
  locked: boolean
  navigate: (direction: 1 | -1) => void
  jump: (index: number) => void
  plotRef: (node: HTMLElement | null) => void
}

function Key({q, optionNotes}: {q: WebQuiz; optionNotes?:boolean}) {
  const choices=typeof q.answer==='number' ? [q.answer] : Array.isArray(q.answer)?q.answer:[]
  const letters=choices.map(i=>String.fromCharCode(65+i)).join('、')
  const reason=q.explain ?? choices.map(i=>q.feedbackPerOption?.[i] ?? '').join(' ')
  return <div className="key">
    <strong>随堂互动&emsp;<MathText text={q.q}/></strong>
    <p>{letters && <b>{letters}&emsp;</b>}<MathText text={typeof q.answer==='string' ? q.answer : reason}/></p>
    {optionNotes && q.feedbackPerOption?.map((raw,i)=>{
      if(choices.includes(i)||!raw)return null
      // Several student responses include the common solution at the end.
      // The teacher has already seen that part immediately above.
      const answer=choices.length===1?q.feedbackPerOption?.[choices[0]]:undefined
      const note=answer&&raw.endsWith(answer)&&raw!==answer?raw.slice(0,-answer.length).trim():raw
      return <div className="iq-wrong" key={i} data-choice={i}>
        <strong>选 {String.fromCharCode(65+i)}　<MathText text={q.options?.[i]??''}/></strong>
        <p><MathText text={note}/></p>
      </div>
    })}
  </div>
}

function Clock() {
  const [started, start] = useState<number | null>(null)
  const [seconds, setSeconds] = useState(0)
  useEffect(() => {
    if (!started) return
    const id = window.setInterval(() => setSeconds(Math.floor((Date.now() - started) / 1000)), 500)
    return () => window.clearInterval(id)
  }, [started])
  return <div className="clock">
    <output>{String(Math.floor(seconds / 60)).padStart(2, '0')}:{String(seconds % 60).padStart(2, '0')}</output>
    <button onClick={() => start(started ? null : Date.now() - seconds * 1000)}>
      {started ? '暂停计时' : seconds ? '继续计时' : '开始计时'}
    </button>
    <button onClick={() => { start(null); setSeconds(0) }}>归零</button>
  </div>
}

function Notes({ seminar, page, build, order, whole, locked, navigate, jump, plotRef, endNote, optionNotes }: SpeakerProps) {
  const { topics, number, name } = seminar
  const topic = topics[page]
  const position = order.indexOf(page)
  const following = topics[order[position + 1]]
  const checks = topic.checks
  const next = topic.builds[build]?.[1] ?? following?.title
  const period = order === seminar.shortOrder ? topic.period : null
  const stops = topic.builds.map(([, , point], i) => <li key={i} aria-current={i + 1 === build ? 'step' : undefined}>
    <span>{i + 1}</span><p>{whole && <strong><MathText text={topic.builds[i][1]}/><br/></strong>}<MathText text={point} /></p>
  </li>)
  return <main>
    <header><strong>{number}&emsp;讲者视图</strong><Clock /></header>
    <section>
      <div className="where">
        <select aria-label="跳转到授课页" value={page} onChange={e => {
          jump(Number(e.currentTarget.value))
          e.currentTarget.blur()
        }} disabled={locked}>
          {order.map((i,n) => <option key={i} value={i}>{n + 1}&emsp;{topics[i].title}{topics[i].checks.length?'　· 互动题':''}</option>)}
        </select>
        <span>{period ? '第 ' + period[0] + '–' + period[1] + ' 分钟' : '完整课件'}</span>
      </div>
      <h1>{topic.title}</h1>
      <aside className="remote" ref={plotRef} inert={locked} aria-label="控制投影图示" />
      <h2>{whole ? '整页讲授' : '本步讲授提示'}</h2>
      {!whole && <p className="now"><MathText text={topic.builds[build - 1][1]} /></p>}
      <ol>{whole ? stops : stops[build - 1]}</ol>
      <h2>留意学生的回答</h2><p><MathText text={topic.watch} /></p>
      {checks.map((q,i) => <div className="prompt" key={page+':'+i}>
        <button type="button" disabled={locked} onClick={() => document.querySelectorAll<HTMLButtonElement>('[data-teaching-check]')[i]?.click()}>投影互动题{checks.length>1?' '+(i+1):''}</button>
        <details><summary>查看答案与讲解</summary><Key q={q} optionNotes={optionNotes}/></details>
      </div>)}
      {endNote && !following && <details><summary>{endNote.label}</summary>{endNote.content}</details>}
      {next && <><h2>{build === topic.builds.length ? '下一页' : '下一步'}</h2><p><MathText text={next} /></p></>}
      <details><summary>放映与备课</summary>
        <p>使用扩展显示，将本窗口留在电脑上，把课件窗口移到投影屏并按 F 全屏。镜像显示会同时显示两个窗口的内容。</p>
        <p>用方向键或翻页笔逐步展示。按住 Shift 再按 Page Up 或 Page Down 可整页跳转。按 M 播放或暂停图示，R 复位。也可在可调图上拖动，点击曲线按钮对照函数与装置。按 A 批注，Z 放大，P 打开有扩展演示的页面。计时只供参考。</p>
        <button onClick={e => e.currentTarget.ownerDocument.defaultView?.print()}>打印这套讲课提纲</button>
      </details>
    </section>
    <footer>
      <button disabled={locked || (!position && (whole || build === 1))} onClick={() => navigate(-1)}>上一步</button>
      <span>{locked ? '请先回到投影页' : (position + 1) + ' / ' + order.length + ' 页' +
        (whole ? '' : '　' + build + ' / ' + topic.builds.length + ' 步')}</span>
      <button disabled={locked || !next} onClick={() => navigate(1)}>
        {next ? build === topic.builds.length ? '下一页' : '下一步' : '已到最后'}</button>
    </footer>
    <div className="handout">
      <h1>{number}&emsp;{name}</h1>
      {order.map((i, n) => {
        const t = topics[i]
        return <article key={i}>
          <h2>{n + 1}&emsp;{t.title}{order === seminar.shortOrder && t.period ? '　' + t.period.join('–') + ' 分钟' : ''}</h2>
          {t.builds.map(([, prompt, note], j) => <div key={j}><strong><MathText text={prompt} /></strong><p><MathText text={note} /></p></div>)}
          <p><MathText text={t.watch} /></p>
          {t.checks.map((q,j)=><Key key={j} q={q} optionNotes={optionNotes}/>)}
        </article>
      })}
      {endNote && <div style={{breakInside:'avoid'}}><h2>{endNote.label}</h2>{endNote.content}</div>}
    </div>
  </main>
}

export function Speaker(props: SpeakerProps) {
  const [win, setWin] = useState<Window | null>(null)
  useLayoutEffect(() => {
    if (props.resetScroll && win && !win.closed) win.scrollTo({top:0,behavior:'instant'})
  }, [win, props.resetScroll, props.page, props.build, props.whole])
  const [blocked, setBlocked] = useState(false)
  const open = useCallback(() => {
    if (win && !win.closed) { win.focus(); return }
    const w = window.open('', '_blank', 'popup,width=670,height=845,resizable=yes,scrollbars=yes')
    setBlocked(!w)
    if (!w) return
    const doc = w.document
    doc.documentElement.lang = 'zh-CN'
    doc.title = props.seminar.number + '　讲者视图'
    const style = doc.createElement('style')
    style.textContent = styles
    const viewport = doc.createElement('meta')
    viewport.name = 'viewport'
    viewport.content = 'width=device-width, initial-scale=1'
    for (const sheet of document.styleSheets) {
      try {
        const rules = Array.from(sheet.cssRules, rule => rule.cssText).filter(css => css.includes('KaTeX') || css.startsWith('.katex'))
        if (!rules.length) continue
        const fonts = doc.createElement('style')
        // A bundled @font-face is relative to the stylesheet in assets/.
        // In a popup a copied rule otherwise points one directory too high.
        const base = sheet.href ?? document.baseURI
        fonts.textContent = rules.join('\n').replace(/url\(["']?([^"')]+)["']?\)/g, (match, path: string) =>
          /^(?:data:|blob:|#)/.test(path) ? match : 'url("' + new URL(path, base).href + '")')
        doc.head.append(fonts)
      } catch { /* Cross-origin styles do not supply our local fonts. */ }
    }
    style.textContent += '\n.now, .handout, li p, section>p { overflow-wrap:anywhere } .katex { font-size:1.1em } .katex .katex-html{white-space:normal} .handout article>div {overflow-wrap:anywhere}'
    style.textContent += '\n.remote:empty{display:none} .remote-actions,.prompt{display:flex;flex-wrap:wrap;align-items:start;gap:6px;margin-top:10px} .remote-actions button{padding:7px 13px;background:#fff;color:#096055} .remote-actions button[aria-pressed=true]{background:#096055;color:white} .prompt details{flex:1 1 15em;border:none;margin:0;padding:5px 10px} .prompt summary{color:#2453a9} .key{border-left:3px solid #75b5a7;padding:0 0 0 12px;margin:14px 0} .key p{margin:5px 0} li>span{flex:none} li p span{font-weight:inherit;color:inherit}'
    if(props.optionNotes)style.textContent += '\n.key{overflow-wrap:anywhere}.key .iq-wrong{margin-top:10px;padding-top:9px;border-top:1px solid #d9e3ed;break-inside:avoid}.iq-wrong>strong{color:#29578a}.prompt details{min-width:0}'
    doc.head.append(viewport, style)
    setWin(w)
    w.addEventListener('pagehide', () => setWin(null), { once: true })
  }, [win, props.seminar.number, props.optionNotes])

  useEffect(() => {
    if (!win) return
    const close = () => { if (!win.closed) win.close() }
    window.addEventListener('pagehide', close)
    return () => { window.removeEventListener('pagehide', close); close() }
  }, [win])

  const [dialogOpen, setDialogOpen] = useState(false)
  useEffect(() => {
    if (!win) return
    const update = () => setDialogOpen(!!document.querySelector('dialog[open]'))
    const observer = new MutationObserver(update)
    observer.observe(document.body, { attributes: true, attributeFilter: ['open'], subtree: true })
    update()
    return () => observer.disconnect()
  }, [win])
  const locked = props.locked || dialogOpen
  const { navigate, jump, order, page } = props
  useEffect(() => {
    if (!win || win.closed) return
    function keys(e: KeyboardEvent) {
      if (e.altKey || e.ctrlKey || e.metaKey || e.defaultPrevented || locked ||
        document.querySelector('dialog[open]')) return
      if (plotShortcut(e)) return
      if (e.key.toLowerCase()==='q' && !e.repeat && !(e.target as HTMLElement)?.closest?.('input,select,textarea')) {
        document.querySelector<HTMLButtonElement>('[data-teaching-check]')?.click()
        return
      }
      if ((e.target as HTMLElement)?.closest?.('select,input,textarea') && !['PageDown', 'PageUp'].includes(e.key)) return
      if (e.key === ' ' && (e.target as HTMLElement)?.closest?.('button,summary')) return
      if (e.shiftKey && (e.key === 'PageDown' || e.key === 'PageUp')) {
        e.preventDefault()
        const target = order[order.indexOf(page) + (e.key === 'PageDown' ? 1 : -1)]
        if (target != null) jump(target)
        return
      }
      if (['PageDown', 'ArrowRight', ' ', 'PageUp', 'ArrowLeft'].includes(e.key)) {
        e.preventDefault()
        navigate(e.key === 'PageUp' || e.key === 'ArrowLeft' ? -1 : 1)
      }
    }
    win.addEventListener('keydown', keys)
    return () => win.removeEventListener('keydown', keys)
  }, [locked, navigate, win, jump, order, page])
  return <>
    {!props.locked && <button onClick={open} aria-label="讲者视图" title="在独立窗口打开讲者视图，适合扩展显示器">
      <MonitorSpeaker /><span className="presenter-wide">讲者视图</span>
    </button>}
    {blocked && <button className="gt-alert" role="alert" onClick={() => setBlocked(false)}>
      请允许本站弹出讲者窗口，点此关闭提示。
    </button>}
    {win && !win.closed && createPortal(<Notes {...props} locked={locked} />, win.document.body)}
  </>
}
