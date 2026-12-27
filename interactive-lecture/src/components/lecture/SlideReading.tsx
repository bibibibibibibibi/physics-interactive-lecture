import { memo, useEffect, useRef } from 'react'
import { renderMath } from '@/lib/lecture'
import type { WebElement, WebPage } from '@/lib/weblec'
import './slide-reading.css'

function math(text: string) {
  return <span dangerouslySetInnerHTML={{ __html: renderMath(text) }} />
}

function ReadingLine({ el }: { el: WebElement }) {
  if (el.rows) return <div className="reading-math" tabIndex={0}>
    <table><tbody>{el.rows.map((row, i) =>
      <tr key={i}>{row.map((cell, j) => i ? <td key={j}>{math(cell)}</td> : <th scope="col" key={j}>{math(cell)}</th>)}</tr>
    )}</tbody></table>
  </div>
  if (el.tex) return <div className="reading-math" tabIndex={0}>{math('$' + el.tex + '$')}</div>
  const paragraphs = el.softWrap && el.paras ? [el.paras.flat()] : el.paras
  return <div className={el.type === 'box' ? 'reading-point' : undefined}>
    {paragraphs?.map((runs, i) => <p key={i}>
      {runs.map((run, j) => <span key={j} style={{ fontWeight: run.b ? 650 : undefined }}>{math(run.t)}</span>)}
    </p>)}
  </div>
}

// Mirror only revealed text. Keep the original figure, hotspot and media on
// the slide, without mounting another running video or simulation.
export const SlideReading = memo(function SlideReading({ page, step }: { page: WebPage; step: number }) {
  const scroll = useRef<HTMLDivElement>(null)
  const previous = useRef(step)
  const elements = page.elements.filter(e => e.step <= step &&
    (e.tex || e.paras?.length || e.rows?.length)).sort((a,b) =>
      Number(!!b.paperHeading) - Number(!!a.paperHeading) || a.step - b.step)
  useEffect(() => {
    const box = scroll.current
    if (!box) return
    const next = box.querySelector<HTMLElement>('[data-reveal="' + step + '"]')
    if (next && previous.current !== step && box.clientHeight)
      box.scrollTop = Math.min(next.offsetTop - 10, box.scrollHeight - box.clientHeight)
    previous.current = step
  }, [step])
  if (!elements.length) return null
  return <div ref={scroll} tabIndex={0} className="slide-reading" role="region" aria-label="本页大字阅读">
    {elements.map((el, i) => <div key={i} data-reveal={el.step} data-current={el.step === step}>
      <ReadingLine el={el} />
    </div>)}
  </div>
})
