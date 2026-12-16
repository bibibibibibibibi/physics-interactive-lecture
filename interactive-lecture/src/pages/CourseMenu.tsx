import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, BookOpen, ChevronDown, FlaskConical, Network, Search, Sigma, TriangleAlert, X, ChevronsDownUp, ChevronsUpDown } from 'lucide-react'
import SubjectCard, { type CourseEntry, type RenderedChapter } from '@/components/SubjectCard'
import SiteHeader, { type SiteNavItem } from '@/components/SiteHeader'
import type { CourseChapter, TeachingSeries } from '@/lib/teaching-series'
import { readLecturePosition, type LecturePosition } from '@/lib/lecture-progress'
import textbookMap from '@/lib/textbook-map.json'
import './course-menu.css'
import AqiangHero from '@/components/AqiangHero'

const personalSite = 'https://phys.caoxuanmin.chatgpt.site/'
const resourceIcons = { '交互实验': FlaskConical, '公式速查': Sigma, '知识图谱': Network }
interface CourseMenuProps {
  series: TeachingSeries
  nav: SiteNavItem[]
}

export default function CourseMenu({ series, nav }: CourseMenuProps) {
  const { title, description, groups, resources: extras = [] } = series
  const mainMenu = series.id === 'physics'
  const [sections, setSections] = useState<{ name: string; chapters: RenderedChapter[] }[] | null>(null)
  const [failedCount, setFailedCount] = useState(0)
  const [retryKey, setRetryKey] = useState(0)
  const catalogRef = useRef<HTMLElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)
  const toolsRef = useRef<HTMLDetailsElement>(null)
  const [subjectIndex, setSubjectIndex] = useState<number | null>(null)
  const [chapterChoices, setChapterChoices] = useState<Partial<Record<number, number>>>({})
  const [query, setQuery] = useState('')
  const [positions, setPositions] = useState<Map<string, LecturePosition>>(() => new Map())
  const term = query.trim().toLowerCase()
  // 搜索单独记录开合状态，清空关键词即可恢复目录的展开状态。
  const [browseOpen, setBrowseOpen] = useState<Record<string, boolean>>({})
  const [searchOpen, setSearchOpen] = useState<Record<string, boolean>>({})
  const [expanded, setExpanded] = term ? [searchOpen, setSearchOpen] : [browseOpen, setBrowseOpen]

  useEffect(() => { document.title = `${title} · 物含妙理` }, [title])

  useEffect(() => {
    if (!mainMenu) return
    function closeTools(event: PointerEvent) {
      const menu = toolsRef.current
      if (menu?.open && event.target instanceof Node && !menu.contains(event.target)) menu.open = false
    }
    function closeMaterials(event: MouseEvent) {
      const menu = catalogRef.current?.querySelector<HTMLDetailsElement>('.course-materials[open]')
      if (menu && event.target instanceof Node && !menu.contains(event.target)) menu.open = false
    }
    document.addEventListener('pointerdown', closeTools)
    document.addEventListener('click', closeMaterials)
    return () => {
      document.removeEventListener('pointerdown', closeTools)
      document.removeEventListener('click', closeMaterials)
    }
  }, [mainMenu])

  useEffect(() => {
    let active = true
    // 展开成 (学科, 章) 扁平任务，便于并发取数
    const jobs: { si: number; ch: CourseChapter }[] = []
    groups.forEach((s, si) => {
      const chs = s.chapters ?? [{ src: s.src, note: s.note }]
      chs.forEach(ch => jobs.push({ si, ch }))
    })
    Promise.all(jobs.map(({ ch }) => {
      if (!ch.src) return Promise.resolve({ ok: true, courses: [] as CourseEntry[] })
      const sep = ch.src.includes('?') ? '&' : '?'
      return fetch(`${ch.src}${sep}t=${Date.now()}`, { cache: 'no-store' })
        .then(r => {
          if (!r.ok) throw new Error(`HTTP ${r.status}`)
          return r.json()
        })
        .then((courses: CourseEntry[]) => ({ ok: true, courses }))
        .catch(() => ({ ok: false, courses: [] as CourseEntry[] }))
    })).then(res => {
      if (!active) return
      setFailedCount(res.filter(r => !r.ok).length)
      setSections(groups.map((s, si) => ({
        name: s.name,
        chapters: jobs
          .map((j, i) => ({ j, i }))
          .filter(({ j }) => j.si === si)
          .map(({ j, i }, index) => ({
            index, title: j.ch.title, note: j.ch.note, labs: j.ch.labs,
            courses: (res[i]?.courses ?? []).map(c =>
              textbookMap[c.id as keyof typeof textbookMap]
                ? { ...c, textbookUrl: textbookMap[c.id as keyof typeof textbookMap] }
                : c),
          })),
      })))
    })
    return () => { active = false }
  }, [groups, retryKey])

  useEffect(() => {
    if (!mainMenu || !sections) return
    function refreshPositions() {
      const next = new Map<string, LecturePosition>()
      for (const subject of sections ?? []) for (const chapter of subject.chapters) for (const course of chapter.courses) {
        if (course.lectureAvailable === false) continue
        const position = readLecturePosition(course.id)
        if (position) next.set(course.id, position)
      }
      setPositions(next)
    }
    refreshPositions()
    window.addEventListener('pageshow', refreshPositions)
    window.addEventListener('storage', refreshPositions)
    return () => {
      window.removeEventListener('pageshow', refreshPositions)
      window.removeEventListener('storage', refreshPositions)
    }
  }, [mainMenu, sections])

  const recentId = [...positions].sort((a, b) => b[1].updatedAt - a[1].updatedAt)[0]?.[0]
  const catalogChapters = sections?.flatMap((subject, index) => subject.chapters.map(chapter => ({ subject: index, chapter })))
  const startingChapter = catalogChapters?.find(({ chapter }) => recentId && chapter.courses.some(course => course.id === recentId))
    ?? catalogChapters?.find(({ chapter }) => chapter.courses.length)
  const selectedSubject = subjectIndex ?? startingChapter?.subject ?? 0

  const specialMenu = series.id === 'special'
  const visible = (sections ?? []).map((subject, index) => {
    const chapters = subject.chapters.flatMap(ch => {
      if (!term || subject.name.toLowerCase().includes(term) || ch.title?.toLowerCase().includes(term)) return [ch]
      const courses = ch.courses.filter(c => c.title.toLowerCase().includes(term))
      return courses.length ? [{ ...ch, courses }] : []
    })
    return { ...subject, index, chapters }
  }).filter(s => s.chapters.length > 0 && (!mainMenu || term || s.index === selectedSubject))

  function changeQuery(value: string) {
    setQuery(value)
    setSearchOpen({})
  }
  function selectSubject(index: number) {
    changeQuery('')
    setSubjectIndex(index)
    const catalog = catalogRef.current
    if (catalog && catalog.getBoundingClientRect().top < 0) catalog.scrollIntoView({ block: 'start' })
  }

  function setAll(open: boolean) {
    const next: Record<string, boolean> = {}
    visible.forEach(s => {
      next[s.index] = open
      s.chapters.forEach(ch => { next[`${s.index}:${ch.index}`] = open })
    })
    setExpanded(prev => ({ ...prev, ...next }))
  }
  const matchCount = visible.reduce((n, s) => n + s.chapters.reduce((m, ch) => m + ch.courses.length, 0), 0)
  const hasBulkControls = visible.length > 1 || visible.some(s => s.chapters.some(chapter => chapter.title && chapter.courses.length))
  const search = <div className="atlas-search">
    <Search size={18} aria-hidden="true" />
    <input ref={searchRef} type="search" aria-label="搜索学科、章节或课节" placeholder={mainMenu ? '搜索学科、章节或课节' : '搜索本系列课程'} value={query} onChange={e => changeQuery(e.target.value)} />
    {query && <button type="button" aria-label="清除搜索" onClick={() => {
      changeQuery('')
      searchRef.current?.focus()
    }}><X size={16} aria-hidden="true" /></button>}
  </div>
  const resources = extras.length > 0 && <nav className="atlas-resources" aria-label="学习工具">
    {extras.map(({ href, label }) => {
      const Icon = resourceIcons[label as keyof typeof resourceIcons] ?? BookOpen
      return <a key={href} href={href}><Icon size={17} aria-hidden="true" />{label}</a>
    })}
  </nav>
  const loadError = failedCount > 0 && <div className="atlas-error" role="alert">
    <TriangleAlert size={16} aria-hidden="true" />
    <p>有 {failedCount} 份课程清单加载失败，部分课程暂未显示。</p>
    <button type="button" onClick={() => setRetryKey(k => k + 1)}>重试</button>
  </div>
  const empty = sections && visible.length === 0 && <p className="atlas-empty">{term ? '没有找到匹配课程' : '暂无课程'}</p>
  const cards = visible.map(s => {
    const singleSubject = mainMenu && !term
    const defaultChapter = startingChapter?.subject === s.index ? startingChapter.chapter.index
      : s.chapters.find(chapter => chapter.courses.length)?.index
    const activeChapter = chapterChoices[s.index] ?? defaultChapter
    const isChapterOpen = (ci: number) => singleSubject ? activeChapter === ci : expanded[`${s.index}:${ci}`] ?? true
    return <SubjectCard key={s.index} index={s.index} name={s.name} chapters={s.chapters} positions={positions}
      chapterPicker={singleSubject} groupMaterials={mainMenu} open={singleSubject || (expanded[s.index] ?? true)}
      onToggle={() => setExpanded(prev => ({ ...prev, [s.index]: !(prev[s.index] ?? true) }))}
      isChapterOpen={isChapterOpen} onToggleChapter={ci => {
        if (singleSubject) {
          setChapterChoices(prev => ({ ...prev, [s.index]: ci }))
        } else {
          const key = `${s.index}:${ci}`
          setExpanded(prev => ({ ...prev, [key]: !(prev[key] ?? true) }))
        }
      }} />
  })

  return (
    <div className={`atlas${mainMenu ? ' atlas-physics' : ''}`} id="top">
      <SiteHeader nav={nav} sticky />
      <main>
        {mainMenu ? <section className="atlas-wrap atlas-catalog" id="catalog" ref={catalogRef} aria-labelledby="atlas-title" tabIndex={-1}>
          <div className="atlas-physics-heading">
            <h1 id="atlas-title">{title}</h1>
            {search}
            <details ref={toolsRef} className="atlas-tool-menu" onKeyDown={event => {
              if (event.key === 'Escape' && event.currentTarget.open) {
                event.currentTarget.open = false
                event.currentTarget.querySelector('summary')?.focus()
              }
            }}>
              <summary>学习工具 <ChevronDown size={15} aria-hidden="true" /></summary>
              {resources}
            </details>
          </div>
          {loadError}
          <div className="atlas-physics-workspace">
            <div className="atlas-physics-subjects" role="group" aria-label="按学科浏览">
              <p>学科</p>
              {groups.map((group, index) => <button type="button" key={group.name}
                aria-pressed={!term && index === selectedSubject} onClick={() => selectSubject(index)}>{group.name}</button>)}
            </div>
            <label className="atlas-physics-select">
              学科
              <span>
                <select value={selectedSubject} onChange={event => selectSubject(Number(event.target.value))}>
                  {groups.map((group, index) => <option key={group.name} value={index}>{group.name}</option>)}
                </select>
                <ChevronDown size={16} aria-hidden="true" />
              </span>
            </label>
            <div className="atlas-physics-content">
              {term && <div className="atlas-physics-search-heading">
                <h2>搜索结果</h2>
                {sections && <span role="status">全部学科中找到 {matchCount} 节课</span>}
              </div>}
              {sections === null && <p className="atlas-count" role="status">正在加载课程…</p>}
              {empty}
              {cards}
            </div>
          </div>
        </section> : <>
        <section className={`atlas-wrap atlas-intro ${specialMenu ? 'atlas-intro-special' : ''}`} aria-labelledby="atlas-title">
          <div className="atlas-opening">
            <div className="atlas-intro-copy">
              <h1 id="atlas-title">{title}</h1>
              <p>{description}</p>
            </div>
            {specialMenu && <AqiangHero />}
          </div>
        </section>

        <div className="atlas-wrap atlas-workspace">
          {resources}
          <section ref={catalogRef} id="catalog" aria-labelledby="catalog-heading" className="atlas-catalog" tabIndex={-1}>
            <div className="atlas-catalog-bar">
              <h2 id="catalog-heading">{term ? '搜索结果' : '课程目录'}</h2>
              {search}
            </div>
            {loadError}
            <div className="atlas-tools">
              <div className="atlas-count" role="status">{sections === null ? '正在加载课程…' : term ? `找到 ${matchCount} 节匹配课程` :
                `共 ${matchCount} 节课`}</div>
              {hasBulkControls && <div className="atlas-controls">
                <button type="button" onClick={() => setAll(true)}><ChevronsUpDown size={14} />全部展开</button>
                <button type="button" onClick={() => setAll(false)}><ChevronsDownUp size={14} />全部收起</button>
              </div>}
            </div>
            {empty}
            <div className={`atlas-list ${visible.length === 1 ? 'atlas-list-single' : ''}`}>
              {cards}
            </div>
          </section>
        </div>
        </>}
      </main>
      <footer className="atlas-wrap atlas-footer"><span>物含妙理 · 暨南大学物理学系</span><a href={personalSite}>操宣敏的个人主页 <ArrowUpRight size={13} /></a></footer>
    </div>
  )
}
