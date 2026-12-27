import { useCallback, useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { MonitorSpeaker } from 'lucide-react'
import { plotShortcut } from './motion'
import { topics } from './lesson'
import styles from './speaker.css?raw'

// The console and printable outline use ordinary characters, even for the
// short variables that are set as inline mathematics on the projector.
const plain = (text: string) => text.replace(/\$([^$]+)\$/g, '$1')

interface SpeakerProps {
  page: number
  build: number
  order: number[]
  whole: boolean
  locked: boolean
  navigate: (direction: 1 | -1) => void
  jump: (index: number) => void
  plotRef: (node: HTMLElement | null) => void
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

function Notes({ page, build, order, whole, locked, navigate, jump, plotRef }: SpeakerProps) {
  const topic = topics[page]
  const position = order.indexOf(page)
  const following = topics[order[position + 1]]
  const next = topic.builds[build]?.[1] ?? following?.title
  const period = order.length !== topics.length ? topic.period : null
  const guide = (note: string) => period ? note : note.replace(/^\d+–\d+ 分。/, '')
  const stops = topic.builds.map(([, , point], i) => <li key={i} aria-current={i + 1 === build ? 'step' : undefined}>
    <span>{i + 1}</span><p>{guide(point)}</p>
  </li>)
  return <main>
    <header><strong>5-3&emsp;讲者视图</strong><Clock /></header>
    <section>
      <div className="where">
        <select aria-label="跳转到授课页" value={page} onChange={e => {
          jump(Number(e.currentTarget.value))
          e.currentTarget.blur()
        }} disabled={locked}>
          {order.map((i,n) => <option key={i} value={i}>{n + 1}&emsp;{topics[i].title}</option>)}
        </select>
        <span>{period ? '第 ' + period[0] + '–' + period[1] + ' 分钟' : '完整课件'}</span>
      </div>
      <h1>{topic.title}</h1>
      <aside className="remote" ref={plotRef} inert={locked} aria-label="控制投影图示" />
      <h2>{whole ? '整页讲授' : '本步讲授提示'}</h2>
      <p className="now">{plain(topic.builds[build - 1][1])}</p>
      <ol>{whole ? stops : stops[build - 1]}</ol>
      <h2>留意学生的回答</h2><p>{topic.watch}</p>
      {next && <><h2>{build === topic.builds.length ? '下一页' : '下一步'}</h2><p>{plain(next)}</p></>}
      <details><summary>放映与备课</summary>
        <p>使用扩展显示，将本窗口留在电脑上，把课件窗口移到投影屏并按 F 全屏。镜像显示会同时显示两个窗口的内容。</p>
        <p>用方向键或翻页笔逐步展示。按住 Shift 再按 Page Up 或 Page Down 可整页跳转。按 M 播放或暂停图示，R 复位。也可直接拖动投影页上的图。按 A 批注，Z 放大，P 打开有扩展演示的页面。计时只供参考。</p>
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
      <h1>5-3&emsp;电场强度通量与高斯定理</h1>
      {order.map((i, n) => {
        const t = topics[i]
        return <article key={i}>
          <h2>{n + 1}&emsp;{t.title}{order.length !== topics.length && t.period ? '　' + t.period.join('–') + ' 分钟' : ''}</h2>
          {t.builds.map(([, prompt, note], j) => <div key={j}><strong>{plain(prompt)}</strong><p>{guide(note)}</p></div>)}
          <p>{t.watch}</p>
        </article>
      })}
    </div>
  </main>
}

export function Speaker(props: SpeakerProps) {
  const [win, setWin] = useState<Window | null>(null)
  const [blocked, setBlocked] = useState(false)
  const open = useCallback(() => {
    if (win && !win.closed) { win.focus(); return }
    const w = window.open('', '_blank', 'popup,width=670,height=845,resizable=yes,scrollbars=yes')
    setBlocked(!w)
    if (!w) return
    const doc = w.document
    doc.documentElement.lang = 'zh-CN'
    doc.title = '5-3　讲者视图'
    const style = doc.createElement('style')
    style.textContent = styles
    const viewport = doc.createElement('meta')
    viewport.name = 'viewport'
    viewport.content = 'width=device-width, initial-scale=1'
    doc.head.append(viewport, style)
    setWin(w)
    w.addEventListener('pagehide', () => setWin(null), { once: true })
  }, [win])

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
