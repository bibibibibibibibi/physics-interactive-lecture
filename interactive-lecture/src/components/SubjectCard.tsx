import { useId, useState, type CSSProperties } from 'react'
import {
  Atom, Axis3d, BookOpenText, CalendarDays, ChevronDown, ChevronRight, ClipboardList, Clock3, Compass, FileText, FlaskConical, Magnet,
  Orbit, Pause, Play, Presentation, Thermometer, Triangle, Waves,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { lectureHref, type LecturePosition } from '@/lib/lecture-progress'
import { inquiryCourse } from '@/lib/inquiry'
import { presenterLabel, type CourseEntry } from '@/lib/teaching-series'
import OrbitPlate from './OrbitPlate'
import './subject-card.css'

const subjectIcons: Record<string, LucideIcon> = {
  '力学': Orbit,
  '电磁学': Magnet,
  '振动与波': Waves,
  '光学': Triangle,
  '热学': Thermometer,
  '热力学': Thermometer,
  '相对论': Clock3,
  '量子与粒子物理': Atom,
  '数学基础（预备）': Axis3d,
  '拉格朗日力学': Compass,
  '示范课节段': FlaskConical,
}

export function SubjectGlyph({ name }: { name: string }) {
  const Icon = subjectIcons[name] ?? Orbit
  return <Icon size={19} strokeWidth={1.7} aria-hidden="true" />
}

export interface RenderedChapter {
  index: number
  title?: string
  planned?: boolean
  note?: string
  /** 配套交互实验链接（可选） */
  labs?: { href: string; label: string }[]
  courses: CourseEntry[]
}

interface SubjectCardProps {
  index: number
  name: string
  chapters: RenderedChapter[]
  positions: ReadonlyMap<string, LecturePosition>
  hideSubjectHeading?: boolean
  groupMaterials?: boolean
  open: boolean
  onToggle: () => void
  isChapterOpen: (ci: number) => boolean
  onToggleChapter: (ci: number) => void
}

function PendulumDemo() {
  const [mode, setMode] = useState<'closed' | 'playing' | 'paused'>('closed')
  const open = mode !== 'closed'

  return (
    <div className="course-demo">
      <button type="button" aria-expanded={open} onClick={() => setMode(open ? 'closed' : 'playing')}>
        单摆演示 <ChevronDown size={13} aria-hidden="true" />
      </button>
      {open && <div className="course-demo-figure">
        <OrbitPlate playing={mode === 'playing'} />
        <button type="button" onClick={() => setMode(mode === 'playing' ? 'paused' : 'playing')}>
          {mode === 'playing' ? <Pause size={13} /> : <Play size={13} />}
          {mode === 'playing' ? '暂停摆动' : '继续摆动'}
        </button>
      </div>}
    </div>
  )
}

function LessonDetails({ description }: { description: string }) {
  const stats = description.match(/^(?:专题 · )?(\d+ 页) · (约 \d+(?:\.\d+)? 分钟|\d+ 分 \d+ 秒)(?:(?: · |（)([^）]+)）?)?$/)
  if (!stats) return <p className="course-desc">{description}</p>
  return <p className="course-desc">
    <span><FileText size={13} aria-hidden="true" />{stats[1]}</span>
    <span><Clock3 size={13} aria-hidden="true" />{stats[2]}</span>
    {stats[3] && <span>{stats[3]}</span>}
  </p>
}

export default function SubjectCard({
  index, name, chapters, positions, hideSubjectHeading = false, groupMaterials = false,
  open, onToggle, isChapterOpen, onToggleChapter,
}: SubjectCardProps) {
  const title = name || '课程目录'
  const summaryId = useId()
  const lessonCount = chapters.reduce((count, chapter) => count + chapter.courses.length, 0)
  const namedChapters = chapters.filter(chapter => chapter.title).length
  const summary = [namedChapters ? `${namedChapters} 章` : '', `${lessonCount} 节课`].filter(Boolean).join(' · ')
  function chapterButton(chapter: RenderedChapter) {
    if (!chapter.title) return null
    const empty = chapter.courses.length === 0
    const selected = empty ? undefined : isChapterOpen(chapter.index)
    const prefix = chapter.title.match(/^(第\S+?章)\s*/)?.[0] ?? ''
    const label = <>
      {prefix && <span className="chapter-number">{prefix.trim()}</span>}
      <span className="chapter-name">{chapter.title.slice(prefix.length)}</span>
      <span className="chapter-count">{empty ? (chapter.planned ? '筹备中' : '未制作') : `${chapter.courses.length} 节`}</span>
    </>
    return <button type="button" className="chapter-toggle" disabled={empty}
      aria-expanded={selected} aria-controls={selected ? summaryId + '-' + chapter.index : undefined}
      onClick={event => {
        const button = event.currentTarget
        onToggleChapter(chapter.index)
        if (!selected && hideSubjectHeading) requestAnimationFrame(() => {
          const top = button.getBoundingClientRect().top
          if (top < 85 || top > window.innerHeight - 165) button.scrollIntoView({block:'start'})
        })
      }}>
      {label}
      {!empty && <ChevronDown className="chapter-chevron" size={18} aria-hidden="true" />}
    </button>
  }

  function chapterContent(chapter: RenderedChapter) {
    const empty = chapter.courses.length === 0
    if (chapter.planned && empty) return null
    const chapterTitle = chapter.title?.replace(/\s+/g, ' ')
    if (chapter.title && !empty && !isChapterOpen(chapter.index)) return null
    return <div id={summaryId + '-' + chapter.index} className="chapter-content">
      {empty && <p className="chapter-note">{chapter.note ?? '课节尚未制作'}</p>}
      {!!chapter.labs?.length && (
        <div className="chapter-labs">
          {chapter.labs.map(({href, label}) => {
            const Icon = href.includes('mode=plan') ? CalendarDays : href.includes('mode=worksheets') ? FileText : FlaskConical
            return <a key={href} href={href}><Icon size={13} aria-hidden="true" />{label}</a>
          })}
        </div>
      )}
      {!empty && (
        <ul className="course-list">
          {chapter.courses.map(course => {
            const position = positions.get(course.id)
            const prefix = `${chapterTitle} · `
            const desc = course.desc?.replace(/\s+/g, ' ')
            const description = chapterTitle && desc?.startsWith(prefix) ? desc.slice(prefix.length) : desc
            const code = groupMaterials ? course.title.match(/^\d+-\d+\s+/)?.[0] : undefined
            const preview = inquiryCourse(course.id)
            const slidesLabel = preview ? '授课幻灯片' : presenterLabel(course.id)
            const slides = <a href={preview ? '/slides.html?course=' + course.id + '&mode=step' : course.slidesUrl ?? `/slides.html?course=${encodeURIComponent(course.id)}`} className="course-slides"
              aria-label={`${course.title} · ${slidesLabel}`}>
              <Presentation size={14} aria-hidden="true" />{slidesLabel}
            </a>
            const textbook = course.textbookUrl && (
              <a href={course.textbookUrl} className="course-textbook" aria-label={`${course.title} · 课本内容`}>
                <BookOpenText size={13} aria-hidden="true" />课本内容
              </a>
            )
            const practice = course.selfCheckUrl ? <a href={course.selfCheckUrl} className="course-self-check"
              aria-label={`${course.title} · 自测`}>
              <ClipboardList size={14} aria-hidden="true" />自测
            </a> : <a href={`/classroom/?lesson=${encodeURIComponent(course.id)}`} className="course-homework"
              aria-label={`${course.title} · 作业`}>
              <ClipboardList size={14} aria-hidden="true" />作业
            </a>
            return (
              <li key={course.id} className="course-row">
                <div className="course-copy">
                  <h4 className="course-title">{groupMaterials || course.guideUrl ?
                    <a className="course-guide" href={course.guideUrl ?? `/learn/study.html?lesson=${encodeURIComponent(course.id)}`}>
                      {code && <span className="lesson-code">{code.trim()}</span>}
                      <span>{course.title.slice(code?.length ?? 0)} <span className="guide-label">导学<ChevronRight size={13} aria-hidden="true" /></span></span>
                    </a> : course.title}</h4>
                  {description && <LessonDetails description={description} />}
                  {position && <p className="course-desc course-position">
                    <progress aria-label="上次课堂位置" value={position.page} max={position.total} />上次停在第 {position.page} / {position.total} 页</p>}
                </div>
                <div className={groupMaterials ? 'course-links course-links-compact' : 'course-links'}>
                  {course.lectureAvailable !== false && (
                    <a href={course.lectureUrl ?? lectureHref(course.id, Boolean(position))} className="course-lecture"
                      aria-label={`${course.title} · ${position ? '继续学习' : '交互课堂'}`}>
                      <Play size={13} fill="currentColor" aria-hidden="true" />{position ? '继续学习' : '交互课堂'}
                    </a>
                  )}
                  {groupMaterials ? <>
                    {practice}
                    <details className="course-materials" name="physics-course-materials" onToggle={event => {
                      const menu = event.currentTarget
                      if (!menu.open) return
                      const panel = menu.querySelector('.course-materials-panel')
                      const bounds = menu.getBoundingClientRect()
                      const height = (panel?.getBoundingClientRect().height ?? 0) + 12
                      menu.classList.toggle('opens-up', innerHeight - bounds.bottom < height && bounds.top > height + 74)
                    }} onKeyDown={event => {
                      const menu = event.currentTarget
                      if (event.key === 'Escape' && menu.open) {
                        menu.open = false
                        menu.querySelector('summary')?.focus()
                      }
                    }}>
                      <summary aria-label={`${course.title} · 资料`}>资料 <ChevronDown size={14} aria-hidden="true" /></summary>
                      <div className="course-materials-panel">
                        <div className="course-materials-links">{textbook}{slides}
                          {course.experimentUrl && <a href={course.experimentUrl} aria-label={`${course.title} · 3D 实验`}>
                            <FlaskConical size={14} aria-hidden="true" />3D 实验
                          </a>}
                        </div>
                      </div>
                    </details>
                  </> : <>{slides}{textbook}{practice}</>}
                </div>
                {course.id === 'pendulum' && <PendulumDemo />}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  }

  const rows = chapters.map(chapter => <div key={chapter.index} className="chapter-row">
    {chapter.title && <h3>{chapterButton(chapter)}</h3>}
    {chapterContent(chapter)}
  </div>)

  const chapterGrid = groupMaterials && chapters.every(chapter => chapter.courses.length || chapter.planned)
  if (hideSubjectHeading) return <section className="subject-card subject-chapter-picker" data-subject={index + 1} aria-label={title}>
    <div className={chapterGrid ? 'subject-chapter-options chapter-grid' : 'subject-chapter-options'}
      style={{'--chapter-count': chapters.length} as CSSProperties} role="group" aria-label={namedChapters ? '章节' : '课节'}>
      {rows}
      {chapterGrid && !chapters.some(chapter => isChapterOpen(chapter.index)) &&
        <p className="chapter-prompt">选择章节，查看本章课节与资料</p>}
    </div>
  </section>

  return (
    <section className="subject-card" data-subject={index + 1}>
      <h3 className="subject-heading">
        <button type="button" className="subject-toggle" onClick={onToggle} aria-expanded={open}
          aria-label={title} aria-describedby={summaryId}>
          <span className="subject-icon" aria-hidden="true"><SubjectGlyph name={name} /></span>
          <span className="subject-label">
            <span className="subject-name">{title}</span>
            <span className="subject-summary" id={summaryId}>{summary}</span>
          </span>
          <span className="subject-chevron-well" aria-hidden="true"><ChevronDown className="subject-chevron" size={17} /></span>
        </button>
      </h3>
      {open && <div className="subject-body">{rows}</div>}
    </section>
  )
}
