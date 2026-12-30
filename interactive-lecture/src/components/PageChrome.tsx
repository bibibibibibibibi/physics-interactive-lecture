import { ArrowLeft, BookOpenText, ClipboardList, Clock3, Layers3, Presentation } from 'lucide-react'
import { presenterLabel } from '@/lib/teaching-series'
import SiteHeader, { type SiteNavItem } from '@/components/SiteHeader'
import '@/chrome.css'
import './lesson-studio.css'

export type LessonTone = 'mechanics' | 'electricity' | 'waves' | 'optics' | 'thermal' | 'relativity' | 'quantum' | 'mathematics' | 'special'

interface PageChromeProps {
  title: string
  back?: { href: string; label: string }
  textbookHref?: string
  slidesHref?: string
  compact?: boolean
  selfCheckHref?: string
  nav?: SiteNavItem[]
  lessonId?: string | null
  context: { chapter: string; tone: LessonTone; minutes?: number; pages?: number }
  children: React.ReactNode
}

export default function PageChrome({ title, compact, back, textbookHref, slidesHref, selfCheckHref, nav, lessonId, context, children }: PageChromeProps) {
  const { chapter, tone, minutes, pages } = context
  return (
    <div className="chrome studio-lesson min-h-screen" data-lesson-tone={tone} data-lecture={!!(lessonId && (textbookHref || compact))}>
      <title>{`${title} · 物含妙理`}</title>
      <SiteHeader nav={nav} />
      {compact ? <h1 className="sr-only">{title}</h1> : <header className="studio-lesson-masthead studio-lesson-wrap">
        <div className="studio-lesson-byline">
          <p className="studio-lesson-context">{chapter}</p>
          {(minutes != null || pages != null) && <ul className="studio-lesson-meta" aria-label="课时与页数">
            {minutes != null && <li><Clock3 size={15} aria-hidden="true" />约 {minutes} 分钟</li>}
            {pages != null && <li><Layers3 size={15} aria-hidden="true" />{pages} 页</li>}
          </ul>}
        </div>
        <h1>{title}</h1>
        <nav className="studio-lesson-resources" aria-label="本节资源">
          {back && <a href={back.href}><ArrowLeft size={16} aria-hidden="true" />{back.label}</a>}
          {textbookHref && <a href={textbookHref}><BookOpenText size={16} aria-hidden="true" />课本内容</a>}
          {slidesHref && <a href={slidesHref}><Presentation size={16} aria-hidden="true" />{presenterLabel(lessonId)}</a>}
          {selfCheckHref ? <a href={selfCheckHref}><ClipboardList size={16} aria-hidden="true" />随堂自测</a>
            : lessonId && <a href={`/classroom/?lesson=${encodeURIComponent(lessonId)}`}><ClipboardList size={16} aria-hidden="true" />作业</a>}
        </nav>
      </header>}
      {children}
    </div>
  )
}
