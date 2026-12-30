import { useEffect, useState } from 'react'
import { ArrowUpRight, ChevronRight, Search } from 'lucide-react'
import { projectLecture } from '@/components/lecture/layouts'
import { thermalCourseTitle } from '@/lib/teaching-series'
import type { WebLec } from '@/lib/weblec'
import './slide-directory.css'

type Entry = { id: string; title: string; chapter: string; number: string; goal: string; pages: number }
type LessonStart = { id: string; focus: string; first: number }

declare global {
  interface Window {
    /** Only present when the entire semester has been exported to a single file. */
    __WEBLEC_DIRECTORY__?: Entry[]
    __WEBLEC_LABS__?: {
      items: { id: string; title: string; section: string }[]
      open: (id: string, page?: number) => void
      units: Record<string, string>
      weeks: { week: number; periods: (LessonStart & { number: number; recap?: LessonStart })[] }[]
    }
  }
}

const params = new URLSearchParams(location.search)
const compact = (s: string) => s.normalize('NFKC').toLowerCase().replace(/\s+/g, '')
  .replace(/[.‐‑–—]/g, '-').replaceAll('布鲁斯特', '布儒斯特')

type Topic = { page: number; heading: string; title: string; text: string }
const topics = new Map<string, Topic[]>()

// Keep the directory fast on open. Only read the inline deck when a search
// goes beyond its listing, and cache text instead of the media and slide data.
function indexPages(id: string): Topic[] {
  const cached = topics.get(id)
  if (cached) return cached
  const json = document.getElementById('lesson-' + id)?.textContent
  if (!json) return []
  const { deck, board } = JSON.parse(json) as { deck: WebLec; board?: [string,string][] }
  if (board) {
    const pages = board.map(([heading, body], i) => ({
      page: i + 1, heading, title: compact(heading), text: compact(heading + ' ' + body),
    }))
    topics.set(id, pages)
    return pages
  }
  const pages = projectLecture(id, deck).slides.flatMap(({ id: page, heading, elements }) => {
    // The cover's old text is replaced by an interactive exercise.
    if (heading === '封面') return []
    const title = compact(heading)
    const body = elements.flatMap(el => [
      ...(el.paras ?? []).map(row => row.map(run => run.t).join('')),
      ...(el.rows ?? []).flat(),
      el.tex ?? '',
    ])
    return [{ page, heading, title, text: title + '\n' + body.map(compact).join('\n') }]
  })
  topics.set(id, pages)
  return pages
}

function findLesson(entry: Entry, terms: string[]): Array<Entry & { topic?: Topic }> {
  const listing = [entry.number, entry.title, entry.chapter, entry.goal].map(compact).join('\n')
  const words: string[] = []
  for (const term of terms) {
    if (/^\d+-\d+$/.test(term)) {
      if (term !== entry.number) return []
    } else if (!listing.includes(term)) {
      words.push(term)
    }
  }
  // Ordinary lesson searches still open the first page. A topic search
  // requires all remaining words on one page. Prefer its title to a passing
  // mention on an earlier overview slide.
  if (!words.length) return [entry]
  const hits = indexPages(entry.id).filter(p => words.every(word => p.text.includes(word)))
  if (!hits.length) return []
  const topic = hits.find(p => words.every(word => p.title.includes(word))) ?? hits[0]
  return [{ ...entry, topic }]
}

export function SlideDirectory({ entries }: { entries: Entry[] }) {
  const labs = window.__WEBLEC_LABS__
  const [query, setQuery] = useState(params.get('q') || '')
  const [chapter, setChapter] = useState(params.get('chapter') || '')
  const [full, setFull] = useState(params.get('mode') === 'full')
  const chapters = [...new Set(entries.map((e) => e.chapter))]
  const total = entries.reduce((n, e) => n + e.pages, 0)
  const terms = query.trim().split(/\s+/).map(compact)
  const match = entries.flatMap(e => chapter && e.chapter !== chapter ? [] : findLesson(e, terms))
  function link(id: string, page?: number) {
    const p = new URLSearchParams({ course: id, mode: full ? 'full' : 'step' })
    if (page) p.set('page', String(page))
    if (chapter) p.set('chapter', chapter)
    if (query) p.set('q', query)
    return '?' + p.toString()
  }
  useEffect(() => {
    const anchor = document.getElementById(location.hash.slice(1))
    if (anchor) {
      anchor.scrollIntoView({ block: 'center' })
      anchor.focus({ preventScroll: true })
    }
  }, [])
  return (
    <main className="slide-directory">
      <header>
        <div>
          <div className="sd-mark">
            物含妙理 <span>离线放映</span>
          </div>
          <h1>{labs ? thermalCourseTitle : '大学物理'}</h1>
          <p>
            {entries.length} 讲 · {total.toLocaleString('zh-CN')} 页&#x3000;
            <span>← → 分步讲解&#x3000;{!labs && 'Shift + '}PgUp / PgDn 翻页&#x3000;F 全屏</span>
          </p>
        </div>
        <svg aria-hidden="true" viewBox="0 0 454 190" fill="none">
          {Array.from({ length: 14 }, (_, i) => (
            <path
              key={i}
              d={
                'M20 ' +
                (150 - i * 8) +
                ' C126 9 143 ' +
                (90 + 11 * i) +
                ' 236 94 S338 ' +
                (178 - i * 13) +
                ' 434 ' +
                (34 + 9 * i)
              }
              stroke={i < 7 ? '#2562bc' : '#077f77'}
              strokeWidth={i === 0 || i === 13 ? 2.5 : 1.4}
              opacity={0.38 + Math.abs(i - 6.5) / 11}
            />
          ))}
          <circle cx="236" cy="94" r="6" fill="#14396a" />
        </svg>
      </header>
      <section className="sd-controls" aria-label="筛选课次">
        <label>
          <Search size={19} aria-hidden="true" />
          <input
            type="search"
            aria-label="搜索课程"
            placeholder="搜索讲次、课名或知识点"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <select aria-label="选择章节" value={chapter} onChange={(e) => setChapter(e.target.value)}>
          <option value="">全部章节</option>
          {chapters.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <div role="group" aria-label="进入时的放映方式">
          <button type="button" aria-pressed={!full} onClick={() => setFull(false)}>
            分步讲解
          </button>
          <button type="button" aria-pressed={full} onClick={() => setFull(true)}>
            整页浏览
          </button>
        </div>
      </section>
      {labs && <div className="sd-course-tools">
        <details>
          <summary>按教学周放映</summary>
          <div className="sd-weeks">
            {labs.weeks.map(w => <section key={w.week}>
              <strong>第 {w.week} 周</strong>
              {w.periods.map(p => <div className="sd-period" key={p.number}>
                <a href={link(p.id, p.first)}>{p.number}&#x3000;{p.focus}</a>
                {p.recap && <a className="sd-recap" href={link(p.recap.id,p.recap.first)}>↳ {p.recap.focus}</a>}
              </div>)}
              {!w.periods.length && <span>五一假期</span>}
            </section>)}
          </div>
        </details>
        <details>
          <summary>3D 实验&#x3000;{labs.items.length} 项</summary>
          <div className="sd-labs">
            {labs.items.map(l => <button key={l.id} onClick={() => labs.open(l.id)}>
              <span>{l.section}</span>&#x3000;{l.title}
            </button>)}
          </div>
        </details>
      </div>}
      <div role="status" className="sd-status">
        {query || chapter ? '找到 ' + match.length + ' 讲' : ''}
        {(query || chapter) && (
          <button
            onClick={() => {
              setQuery('')
              setChapter('')
            }}
          >
            显示全部
          </button>
        )}
      </div>
      {chapters.map((c) => {
        const items = match.filter((e) => e.chapter === c)
        return (
          items.length > 0 && (
            <section className="sd-chapter" key={c}>
              <h2>{c.startsWith('课前数学基础') ? '课前数学基础' : c}</h2>
              {items.map((e) => (
                <a key={e.id} id={e.id} href={link(e.id, e.topic?.page)}>
                  <span className="sd-number">{e.number}</span>
                  <strong>{e.title}</strong>
                  <span className="sd-goal">
                    {e.topic ? <>直达第 {e.topic.page} 页 · {e.topic.heading}</> : e.goal}
                  </span>
                  <span className="sd-count">{e.pages} 页</span>
                  <ChevronRight className="sd-next" size={20} aria-hidden="true" />
                  <ArrowUpRight className="sd-open" size={20} aria-hidden="true" />
                </a>
              ))}
            </section>
          )
        )
      })}
    </main>
  )
}
