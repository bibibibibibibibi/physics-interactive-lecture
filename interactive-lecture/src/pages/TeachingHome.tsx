import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Play } from 'lucide-react'
import SiteHeader from '@/components/SiteHeader'
import WaveField from '@/components/WaveField'
import { lectureHref, readRecentLecture } from '@/lib/lecture-progress'
import { seriesHref, teachingSeries } from '@/lib/teaching-series'
import './teaching-home.css'

export default function TeachingHome() {
  const [recent, setRecent] = useState(readRecentLecture)
  const heroRef = useRef<HTMLElement>(null)
  const courses = teachingSeries.filter(series => !series.collection)
  const collections = teachingSeries.filter(series => series.collection)

  useEffect(() => {
    const refresh = () => setRecent(readRecentLecture())
    window.addEventListener('pageshow', refresh)
    window.addEventListener('storage', refresh)
    return () => {
      window.removeEventListener('pageshow', refresh)
      window.removeEventListener('storage', refresh)
    }
  }, [])

  return (
    <div className="teaching-home">
      <SiteHeader home />
      <main>
        <section ref={heroRef} className="teaching-hero" aria-labelledby="teaching-title">
          <WaveField className="teaching-hero-field" controls="motion" pointerSurface={heroRef} />
          <div className="teaching-hero-copy">
            <h1 id="teaching-title">物含妙理</h1>
            <p>从课堂讲解到实验探究，<span>沿着自己的进度学习物理。</span></p>
            <nav className="teaching-hero-links" aria-label="选择课程">
              {courses.map(course => <a key={course.id} href={seriesHref(course.id)}>{course.title}<ArrowRight size={16} aria-hidden="true" /></a>)}
            </nav>
            {recent && <a className="teaching-resume" href={lectureHref(recent.lessonId, true)}>
              <Play size={15} aria-hidden="true" />继续上次课堂<span>第 {recent.page} 页</span>
            </a>}
          </div>
        </section>
      </main>
      {collections.length > 0 && <footer className="teaching-footer">
        <nav aria-label="教学专题">
          {collections.map(collection => <a key={collection.id} href={seriesHref(collection.id)}>{collection.title}<ArrowRight size={14} aria-hidden="true" /></a>)}
        </nav>
      </footer>}
    </div>
  )
}
