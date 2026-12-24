import { useEffect, useState } from 'react'
import { ArrowDown, ArrowUpRight, CalendarDays, Play, X } from 'lucide-react'
import SiteHeader from '@/components/SiteHeader'
import { useCourseAccount } from '@/lib/course-account'
import CoursePlate from '@/components/CoursePlate'
import WaveField from '@/components/WaveField'
import { lectureHref, readRecentLecture } from '@/lib/lecture-progress'
import { seriesHref, teachingSeries } from '@/lib/teaching-series'
import { CHAPTER_FILES } from '@/lib/course'
import textbookMap from '@/lib/textbook-map.json'
import './teaching-home.css'

function useRecentLesson() {
  const [recent, setRecent] = useState(readRecentLecture)
  const [lesson, setLesson] = useState<{ id: string; title: string }>()
  const id = recent?.lessonId

  useEffect(() => {
    const refresh = () => setRecent(readRecentLecture())
    window.addEventListener('pageshow', refresh)
    window.addEventListener('storage', refresh)
    return () => {
      window.removeEventListener('pageshow', refresh)
      window.removeEventListener('storage', refresh)
    }
  }, [])

  useEffect(() => {
    if (!id || !Object.hasOwn(textbookMap,id)) return
    const section = textbookMap[id as keyof typeof textbookMap]
    const chapter = new URL(section, location.origin).searchParams.get('ch')?.match(/^ch(\d+)$/)
    if (!chapter) return
    const file = CHAPTER_FILES[Number(chapter[1])]
    if (!file) return
    const controller = new AbortController()
    fetch('/weblec/'+file,{signal:controller.signal})
      .then(r => r.ok ? r.json() : [])
      .then(items => setLesson(items.find((item: {id: string}) => item.id === id)))
      .catch(() => { /* The saved link works even when its title is unavailable. */ })
    return () => controller.abort()
  },[id])

  return recent && { ...recent, title: lesson?.id === id ? lesson?.title : undefined }
}

export default function TeachingHome() {
  const account = useCourseAccount()
  const recent = useRecentLesson()
  const [showPrinciple,setShowPrinciple] = useState(false)
  const user = account.user?.mustChangePassword ? null : account.user
  const actions = <nav className="teaching-nav" aria-label="站点导航">
    <a href="/learn/study.html">学习计划</a>
    <a href="/labs/index.html">交互实验</a>
    {user && <a className="teaching-schedule" href={'/classroom/?role='+user.role+'&view=semester'}>
      <CalendarDays size={15} aria-hidden="true" />
      {user.role === 'teacher' ? '我的教学课表' : '本周课程与作业'}
    </a>}
  </nav>

  return (
    <div className="teaching-home">
      <SiteHeader home account={account} actions={actions} />
      <main>
        <section className="teaching-hero" aria-labelledby="teaching-title">
          <WaveField />
          <div className="teaching-hero-copy">
            <h1 id="teaching-title">物含妙理</h1>
            <button className="solar-question" type="button" aria-expanded={showPrinciple} aria-controls="solar-principle"
              onClick={() => setShowPrinciple(!showPrinciple)}>
              月球那么小，为什么能遮住太阳？
              {showPrinciple ? <X size={17}/> : <ArrowUpRight size={17}/>}
            </button>
            <div id="solar-principle" hidden={!showPrinciple}>
              太阳的直径约为月球的 400 倍，到地球的距离也约为月地距离的 400 倍，所以两者看起来差不多大。
              拖动月球，看看它的视圆面何时刚好盖住整个太阳。演示放慢了全食前后的过程。
            </div>
            <div className="teaching-shortcuts">
              {recent ? <a className="teaching-resume" href={lectureHref(recent.lessonId, true)}>
                <Play size={13} fill="currentColor" aria-hidden="true" />继续学习
                <span>{recent.title && <b>{recent.title}</b>}第 {recent.page} 页</span>
              </a> : <a href="#courses" className="teaching-enter">浏览课程 <ArrowDown size={16} aria-hidden="true" /></a>}
            </div>
          </div>
        </section>
        <section className="course-shelf" id="courses" aria-labelledby="portal-courses">
          <h2 id="portal-courses">课程目录</h2>
          <nav className="teaching-hero-links" aria-label="选择课程">
            {teachingSeries.map(course => <a key={course.id} href={seriesHref(course.id)} aria-label={course.title}>
              <CoursePlate subject={course.id === 'special' ? '光学' : course.title} />
              <span className="teaching-course-copy">
                <small lang="en">{course.id === 'physics' ? 'University Physics' : course.id === 'analysis' ? 'Analytical Mechanics' : 'Selected Lectures'}</small>
                <strong>{course.title}<ArrowUpRight size={18} aria-hidden="true" /></strong>
                <span>{course.id === 'physics' ? '从经典力学到近代物理' : course.id === 'analysis' ? '从约束到拉格朗日方程' : '精选课堂演示与专题讲解'}</span>
              </span>
            </a>)}
          </nav>
        </section>
      </main>
      <footer className="teaching-footer">
        <span>暨南大学物理学系</span>
        <span lang="en">Department of Physics, Jinan University</span>
      </footer>
    </div>
  )
}
