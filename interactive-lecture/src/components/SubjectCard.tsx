import { useId, useState } from 'react'
import {
  Atom, Axis3d, BookOpenText, ChevronDown, ClipboardList, Clock3, Compass, FlaskConical, Magnet,
  Orbit, Pause, Play, Presentation, Thermometer, Triangle, Waves,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { lectureHref, type LecturePosition } from '@/lib/lecture-progress'
import OrbitPlate from './OrbitPlate'
import './subject-card.css'

const subjectIcons: Record<string, LucideIcon> = {
  '力学': Orbit,
  '电磁学': Magnet,
  '振动与波': Waves,
  '光学': Triangle,
  '热学': Thermometer,
  '相对论': Clock3,
  '量子与粒子物理': Atom,
  '数学基础（预备）': Axis3d,
  '拉格朗日力学': Compass,
  '示范课节段': FlaskConical,
}

export interface CourseEntry {
  id: string
  title: string
  desc?: string
  lectureAvailable?: boolean
  slidesUrl?: string
  /** 对应课本小节阅读页（build-textbook.mjs 生成的映射） */
  textbookUrl?: string
}

export interface RenderedChapter {
  index: number
  title?: string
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
  chapterPicker?: boolean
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

export default function SubjectCard({
  index, name, chapters, positions, chapterPicker = false, groupMaterials = false,
  open, onToggle, isChapterOpen, onToggleChapter,
}: SubjectCardProps) {
  const Icon = subjectIcons[name] ?? Orbit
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
      <span className="chapter-count">{empty ? '未制作' : `${chapter.courses.length} 节`}</span>
    </>
    if (chapterPicker && namedChapters === 1) {
      return <h2 key={chapter.index} className="chapter-toggle chapter-current">{label}</h2>
    }
    return <button key={chapter.index} type="button" className="chapter-toggle" disabled={empty}
      aria-pressed={chapterPicker ? selected : undefined} aria-expanded={chapterPicker ? undefined : selected}
      onClick={() => onToggleChapter(chapter.index)}>
      {label}
      {!empty && !chapterPicker && <ChevronDown className="chapter-chevron" size={15} aria-hidden="true" />}
    </button>
  }

  function chapterContent(chapter: RenderedChapter) {
    const empty = chapter.courses.length === 0
    const chapterTitle = chapter.title?.replace(/\s+/g, ' ')
    return <>
      {empty && <p className="chapter-note">{chapter.note ?? '课节尚未制作'}</p>}
      {!!chapter.labs?.length && (
        <div className="chapter-labs">
          {chapter.labs.map(lab => <a key={lab.href} href={lab.href}><FlaskConical size={13} aria-hidden="true" />{lab.label}</a>)}
        </div>
      )}
      {!empty && (!chapter.title || isChapterOpen(chapter.index)) && (
        <ul className="course-list">
          {chapter.courses.map(course => {
            const position = positions.get(course.id)
            const prefix = `${chapterTitle} · `
            const description = chapterTitle && course.desc?.startsWith(prefix) ? course.desc.slice(prefix.length) : course.desc
            const slides = <a href={course.slidesUrl ?? `/slides.html?course=${encodeURIComponent(course.id)}`} className="course-slides"
              aria-label={`${course.title} · 静态幻灯片`}>
              <Presentation size={14} aria-hidden="true" />静态幻灯片
            </a>
            const textbook = course.textbookUrl && (
              <a href={course.textbookUrl} className="course-textbook" aria-label={`${course.title} · 课本内容`}>
                <BookOpenText size={13} aria-hidden="true" />课本内容
              </a>
            )
            const homework = <a href={`/classroom/?lesson=${encodeURIComponent(course.id)}`} className="course-homework"
              aria-label={`${course.title} · 作业`}>
              <ClipboardList size={14} aria-hidden="true" />作业
            </a>
            return (
              <li key={course.id} className="course-row">
                <div className="course-copy">
                  <h4 className="course-title">{course.title}</h4>
                  {description && <p className="course-desc">{description}</p>}
                  {position && <p className="course-desc course-position">上次停在第 {position.page} / {position.total} 页</p>}
                </div>
                <div className={groupMaterials ? 'course-links course-links-compact' : 'course-links'}>
                  {course.lectureAvailable !== false && (
                    <a href={lectureHref(course.id, Boolean(position))} className="course-lecture"
                      aria-label={`${course.title} · ${position ? '继续学习' : '交互课堂'}`}>
                      <Play size={13} aria-hidden="true" />{position ? '继续学习' : '交互课堂'}
                    </a>
                  )}
                  {groupMaterials ? <>
                    {homework}
                    <details className="course-materials" name="physics-course-materials" onKeyDown={event => {
                      const menu = event.currentTarget
                      if (event.key === 'Escape' && menu.open) {
                        menu.open = false
                        menu.querySelector('summary')?.focus()
                      }
                    }}>
                      <summary aria-label={`${course.title} · 资料`}>资料 <ChevronDown size={14} aria-hidden="true" /></summary>
                      <div className="course-materials-panel">
                        <div className="course-materials-links">{textbook}{slides}</div>
                      </div>
                    </details>
                  </> : <>{slides}{textbook}{homework}</>}
                </div>
                {course.id === 'pendulum' && <PendulumDemo />}
              </li>
            )
          })}
        </ul>
      )}
    </>
  }

  if (chapterPicker) {
    const activeChapter = chapters.find(chapter => !chapter.title || isChapterOpen(chapter.index))
    return <section className="subject-card subject-chapter-picker" data-subject={index + 1} aria-label={title}>
      {namedChapters > 0 && <div className="subject-chapter-options" role={namedChapters > 1 ? 'group' : undefined}
        aria-label={namedChapters > 1 ? '章节' : undefined}>{chapters.map(chapterButton)}</div>}
      {activeChapter ? <div className="subject-chapter-content" key={activeChapter.index}>{chapterContent(activeChapter)}</div>
        : chapters.map(chapter => <div key={chapter.index} className="chapter-row">{chapterContent(chapter)}</div>)}
    </section>
  }

  return (
    <section className="subject-card" data-subject={index + 1}>
      <h3 className="subject-heading">
        <button type="button" className="subject-toggle" onClick={onToggle} aria-expanded={open}
          aria-label={title} aria-describedby={summaryId}>
          <span className="subject-icon" aria-hidden="true"><Icon size={29} strokeWidth={1.65} /></span>
          <span className="subject-label">
            <span className="subject-name">{title}</span>
            <span className="subject-summary" id={summaryId}>{summary}</span>
          </span>
          <span className="subject-chevron-well" aria-hidden="true"><ChevronDown className="subject-chevron" size={17} /></span>
        </button>
      </h3>
      {open && (
        <div className="subject-body">
          {chapters.map(chapter => <div key={chapter.index} className="chapter-row">
            {chapterButton(chapter)}
            {chapterContent(chapter)}
          </div>)}
        </div>
      )}
    </section>
  )
}
