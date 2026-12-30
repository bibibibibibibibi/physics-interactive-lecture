import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, BookOpen, CalendarDays, ChevronDown, ClipboardList, FlaskConical, LayoutGrid, Network, Search, Sigma, TriangleAlert, X, ChevronsDownUp, ChevronsUpDown } from 'lucide-react'
import SubjectCard, { SubjectGlyph, type RenderedChapter } from '@/components/SubjectCard'
import SiteHeader, { type SiteNavItem } from '@/components/SiteHeader'
import CoursePlate from '@/components/CoursePlate'
import { hasStudyMenu, type CourseChapter, type CourseEntry, type TeachingSeries } from '@/lib/teaching-series'
import { lectureHref, readLecturePosition, type LecturePosition } from '@/lib/lecture-progress'
import textbookMap from '@/lib/textbook-map.json'
import './course-menu.css'
import AqiangHero from '@/components/AqiangHero'

const personalSite = 'https://phys.caoxuanmin.chatgpt.site/'
const resourceIcons = { '交互实验': FlaskConical, '公式速查': Sigma, '知识图谱': Network, '随堂自测': ClipboardList }
interface CourseMenuProps {
  series: TeachingSeries
  nav: SiteNavItem[]
}

export default function CourseMenu({ series, nav }: CourseMenuProps) {
  const { title, description, groups, studyLink, resources: extras = [] } = series
  const mainMenu = hasStudyMenu(series.id)
  const rememberProgress = mainMenu || (import.meta.env.MODE==='inquiry' && series.id==='special')
  const multipleSubjects = groups.length > 1
  const [sections, setSections] = useState<{ name: string; chapters: RenderedChapter[] }[] | null>(null)
  const [failedCount, setFailedCount] = useState(0)
  const [retryKey, setRetryKey] = useState(0)
  const catalogRef = useRef<HTMLElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)
  const toolsRef = useRef<HTMLDetailsElement>(null)
  const [subjectIndex, setSubjectIndex] = useState<number | null>(null)
  const [chapterChoices, setChapterChoices] = useState<Partial<Record<number, number>>>(() => {
    const start = Number(new URLSearchParams(location.search).get('chapter')) - 1
    return series.id === 'thermodynamics' && groups[0]?.chapters?.[start]?.courses?.length ? { 0: start } : {}
  })
  const [query, setQuery] = useState('')
  const [positions, setPositions] = useState<Map<string, LecturePosition>>(() => new Map())
  const term = query.trim().toLowerCase()
  // 搜索单独记录开合状态，清空关键词即可恢复目录的展开状态。
  const [browseOpen, setBrowseOpen] = useState<Record<string, boolean>>({})
  const [searchOpen, setSearchOpen] = useState<Record<string, boolean>>({})
  const [expanded, setExpanded] = term ? [searchOpen, setSearchOpen] : [browseOpen, setBrowseOpen]

  useEffect(() => { document.title = `${title} · 物含妙理` }, [title])

  useEffect(() => {
    function focusSearch(event: KeyboardEvent) {
      if (event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey || event.isComposing ||
        (event.target instanceof Element && event.target.closest('input, textarea, select, [contenteditable]'))) return
      event.preventDefault()
      searchRef.current?.focus()
    }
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
    document.addEventListener('keydown', focusSearch)
    return () => {
      document.removeEventListener('pointerdown', closeTools)
      document.removeEventListener('click', closeMaterials)
      document.removeEventListener('keydown', focusSearch)
    }
  }, [])

  useEffect(() => {
    let active = true
    // 展开成 (学科, 章) 扁平任务，便于并发取数
    const jobs: { si: number; ch: CourseChapter }[] = []
    groups.forEach((s, si) => {
      const chs = s.chapters ?? [{ src: s.src, note: s.note }]
      chs.forEach(ch => jobs.push({ si, ch }))
    })
    Promise.all(jobs.map(({ ch }) => {
      if (!ch.src) return Promise.resolve({ ok: true, courses: ch.courses ?? [] })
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
            index, title: j.ch.title, planned: j.ch.planned, note: j.ch.note, labs: j.ch.labs,
            courses: (res[i]?.courses ?? []).map(c =>
              !c.textbookUrl && textbookMap[c.id as keyof typeof textbookMap]
                ? { ...c, textbookUrl: textbookMap[c.id as keyof typeof textbookMap] }
                : c),
          })),
      })))
    })
    return () => { active = false }
  }, [groups, retryKey])

  useEffect(() => {
    if (!rememberProgress || !sections) return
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
  }, [rememberProgress, sections])

  const recentId = [...positions].sort((a, b) => b[1].updatedAt - a[1].updatedAt)[0]?.[0]
  const catalogChapters = sections?.flatMap((subject, index) => subject.chapters.map(chapter => ({ subject: index, chapter })))
  const startingChapter = catalogChapters?.find(({ chapter }) => recentId && chapter.courses.some(course => course.id === recentId))
    ?? catalogChapters?.find(({ chapter }) => chapter.courses.length)
  const recentLesson = startingChapter?.chapter.courses.find(course => course.id === recentId)
  const recentPage = recentLesson && positions.get(recentLesson.id)
  const selectedSubject = subjectIndex ?? startingChapter?.subject ?? 0
  const selectedChapter = chapterChoices[selectedSubject] ?? startingChapter?.chapter.index

  const specialMenu = series.id === 'special'
  const totalLessons = catalogChapters?.reduce((sum, {chapter}) => sum + chapter.courses.length, 0)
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
  const searchLabel = mainMenu && !multipleSubjects ? '搜索章节或课节' : '搜索学科、章节或课节'
  const search = <div className="atlas-search">
    <Search size={18} aria-hidden="true" />
    <input ref={searchRef} type="search" aria-label={searchLabel} aria-keyshortcuts="/"
      placeholder={mainMenu ? searchLabel : '搜索本系列课程'} value={query} onChange={e => changeQuery(e.target.value)}
      onKeyDown={event => {
        if (event.key === 'Escape' && !event.nativeEvent.isComposing) {
          event.preventDefault()
          if (query) changeQuery('')
          else event.currentTarget.blur()
        }
      }} />
    {!query && <kbd aria-hidden="true">/</kbd>}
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
      hideSubjectHeading={singleSubject || (!mainMenu && groups.length === 1)} groupMaterials={mainMenu}
      open={singleSubject || (expanded[s.index] ?? true)}
      onToggle={() => setExpanded(prev => ({ ...prev, [s.index]: !(prev[s.index] ?? true) }))}
      isChapterOpen={isChapterOpen} onToggleChapter={ci => {
        if (singleSubject) {
          setChapterChoices(prev => ({ ...prev, [s.index]: activeChapter === ci ? -1 : ci }))
        } else {
          const key = `${s.index}:${ci}`
          setExpanded(prev => ({ ...prev, [key]: !(prev[key] ?? true) }))
        }
      }} />
  })

  const actions = mainMenu && <div className="atlas-actions">
    {studyLink && <a className="atlas-plan" href={studyLink.href} aria-label={studyLink.prefix + studyLink.label}>
      <CalendarDays size={17} aria-hidden="true" /><span><span className="tool-label-prefix">{studyLink.prefix}</span>{studyLink.label}</span>
    </a>}
    <details ref={toolsRef} className="atlas-tool-menu" onKeyDown={event => {
      if (event.key === 'Escape' && event.currentTarget.open) {
        event.currentTarget.open = false
        event.currentTarget.querySelector('summary')?.focus()
      }
    }}>
      <summary aria-label="学习工具"><LayoutGrid size={17} aria-hidden="true" /><span><span className="tool-label-prefix">学习</span>工具</span><ChevronDown size={14} aria-hidden="true" /></summary>
      {resources}
    </details>
  </div>

  return (
    <div className={`atlas${mainMenu ? ' atlas-physics' : ''}`} id="top">
      <SiteHeader nav={nav} sticky actions={actions} />
      <main>
        {mainMenu ? <section className="atlas-catalog" id="catalog" ref={catalogRef} aria-labelledby="atlas-title" tabIndex={-1}>
          <div className="atlas-physics-heading">
            <CoursePlate key={selectedSubject} subject={groups[selectedSubject]?.name} warm={series.id === 'thermodynamics'} />
            <div className="atlas-wrap atlas-study-title">
              <div className="catalog-label" lang="en">{series.englishTitle}</div>
              <h1 id="atlas-title">{title}</h1>
              <p>{multipleSubjects && <>{groups.length} 个学科<i /></>}{groups.reduce((n, s) => n + (s.chapters?.length ?? 1), 0)} 章
                {totalLessons != null && <><i />{!multipleSubjects && (series.id === 'thermodynamics' ? '课程预览 · ' : '已开放 ')}{totalLessons} 节课</>}</p>
              {recentLesson && recentPage && <a className="atlas-last-lesson" href={lectureHref(recentLesson.id, true)}>
                <span>继续学习</span>
                <strong>{recentLesson.title}</strong>
                <span>第 {recentPage.page} 页</span>
                <ArrowUpRight size={15} aria-hidden="true" />
              </a>}
            </div>
          </div>
          <div className={`atlas-wrap atlas-physics-workspace${multipleSubjects ? '' : ' atlas-single-subject'}`}>
            {multipleSubjects && <div className="atlas-physics-subjects" role="group" aria-label="按学科浏览">
              {groups.map((group, index) => <button type="button" key={group.name}
                aria-pressed={!term && index === selectedSubject} onClick={() => selectSubject(index)}>
                <SubjectGlyph name={group.name} />{group.name}
              </button>)}
            </div>}
            {multipleSubjects && <label className="atlas-physics-select">
              <span className="sr-only">学科</span>
              <span>
                <select value={term ? '' : selectedSubject} onChange={event => selectSubject(Number(event.target.value))}>
                  {term && <option disabled value="">全部学科</option>}
                  {groups.map((group, index) => <option key={group.name} value={index}>{group.name}</option>)}
                </select>
                <ChevronDown size={16} aria-hidden="true" />
              </span>
            </label>}
            {!multipleSubjects && <label className="atlas-physics-select">
              <span className="sr-only">按章节浏览</span>
              <span>
                <select value={term ? '' : selectedChapter ?? -1} onChange={event => {
                  changeQuery('')
                  setChapterChoices({ [selectedSubject]: Number(event.target.value) })
                }}>
                  {term && <option disabled value="">全部章节</option>}
                  <option disabled value={-1}>选择章节</option>
                  {sections?.[selectedSubject]?.chapters.map(chapter => (
                    <option key={chapter.index} value={chapter.index} disabled={!chapter.courses.length}>
                      {chapter.title}{chapter.planned && '（筹备中）'}
                    </option>
                  ))}
                </select>
                <ChevronDown size={16} aria-hidden="true" />
              </span>
            </label>}
            <div className="atlas-physics-search-heading">
              <div className="atlas-current">
                <h2>{term ? '搜索结果' : multipleSubjects ? groups[selectedSubject]?.name : '课程目录'}</h2>
                {sections && <span role="status">{term ? `${multipleSubjects ? '全部学科' : '全部章节'}中找到 ${matchCount} 节课` :
                  `${visible[0]?.chapters.length ?? 0} 章 · ${matchCount} 节课`}</span>}
              </div>
              {search}
            </div>
            <div className="atlas-physics-content">
              {loadError}
              {sections === null && <p className="atlas-count" role="status">正在加载课程…</p>}
              {empty}
              {cards}
            </div>
          </div>
        </section> : <>
        <section className={`atlas-wrap atlas-intro ${specialMenu ? 'atlas-intro-special' : ''}`} aria-labelledby="atlas-title">
          <div className={groups.length ? 'atlas-opening' : 'atlas-opening atlas-upcoming'}>
            {!specialMenu && <CoursePlate subject={title} />}
            <div className="atlas-intro-copy">
              <div className="catalog-label" lang="en">{series.englishTitle}</div>
              <h1 id="atlas-title">{title}</h1>
              <p>{series.id === 'special' && import.meta.env.MODE === 'inquiry' && '课程预览 · '}{description}</p>
              {!groups.length && <a href="/#courses">← 返回课程首页</a>}
            </div>
            {specialMenu && <AqiangHero />}
          </div>
        </section>

        {groups.length > 0 && <div className="atlas-wrap atlas-workspace">
          {resources}
          <section ref={catalogRef} id="catalog" aria-labelledby="catalog-heading" className="atlas-catalog" tabIndex={-1}>
            <div className="atlas-catalog-bar">
              <h2 id="catalog-heading">{term ? '搜索结果' : groups.length === 1 ? groups[0].name : '课程目录'}</h2>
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
        </div>}
        </>}
      </main>
      <footer className="atlas-wrap atlas-footer"><span>物含妙理 · 暨南大学物理学系</span><a href={personalSite}>操宣敏的个人主页 <ArrowUpRight size={13} /></a></footer>
    </div>
  )
}
