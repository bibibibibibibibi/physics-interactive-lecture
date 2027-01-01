import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import katex from 'katex'
import { createPortal } from 'react-dom'
import { ListTree, MonitorPlay } from 'lucide-react'
import { ChapterNav, HotspotList, QuizCard, Sidebar, SlideStage } from '@/components/lecture'
import QaRunner from '@/components/lecture/QaRunner'
import { aiAnswer, lessonAnswer, offlineAnswer } from '@/lib/qa'
import type { AskContext } from '@/lib/qa'
import { projectLecture } from '@/components/lecture/layouts'
import { lectureCorrection } from '@/lib/lecture-corrections'
import { narratedPageAt, narrationCursor, revealSteps } from '@/lib/lecture-steps'
import { PageQuestion } from '@/components/lecture/PageQuestion'
import { getLectureCard, type LectureCard } from '@/lib/lecture-card'
import { studyAt, availableStudy, spokenCheck } from '@/lib/inquiry-study'
import { renderMath, stripMath } from '@/lib/lecture'
import type { Active, Bullet, Msg, Pose, Slide, Sub, Timeline } from '@/lib/lecture'
import type { WebLec, WebPage } from '@/lib/weblec'
import { COURSE_ID, CHAPTER_FILES } from '@/lib/course'
import { hasIllustratedBoard, hasInquiryBoard, isSpringFile, isSpringPreview, loadLectureBoard, playbackBase, passageHelp, promptIndex, type GaussBoard } from '@/components/lecture/harmonic/preview'
import { bookmarkLecturePage, lectureHref, readLecturePosition, saveLecturePosition } from '@/lib/lecture-progress'
import textbookMap from '@/lib/textbook-map.json'
import CourseMenu from '@/pages/CourseMenu'
import TeachingHome from '@/pages/TeachingHome'
import { hasStudyMenu, menuNav, seriesHref, teachingSeries, thermalCourseTitle, thermodynamicsCourses, thermodynamicsLesson, thermalLabUrl, thermalPeriod, directThermalLab, weeklyNeighbors, weeklyStart, type CourseEntry } from '@/lib/teaching-series'
import PageChrome, { type LessonTone } from '@/components/PageChrome'
import '@/chrome.css'

/** 返回当前课程系列的目录。 */
function courseHome(id: string | null | undefined) {
  if (id && thermodynamicsLesson(id)) return { href: seriesHref('thermodynamics') + '&chapter=' + Number(id.slice(4, 6)) + '#catalog', label: '课程目录' }
  if (id && /^sp\d+$/.test(id)) return { href: seriesHref('special'), label: '课程目录' }
  if (id === 'analytical-mechanics') return { href: seriesHref('analysis'), label: '课程目录' }
  return { href: seriesHref('physics') + '#catalog', label: '课程目录' }
}

export default function Home() {
  if (!COURSE_ID) {
    const menu = new URLSearchParams(window.location.search).get('menu')
    // 已有的 /#catalog 书签和旧系列参数继续打开教学目录。
    if (!menu && window.location.hash !== '#catalog') return <TeachingHome />
    const series = teachingSeries.find(entry => entry.id === (menu === 'analytical' ? 'analysis' : menu)) ?? teachingSeries[0]
    return <CourseMenu series={series} nav={menuNav(series.id)} />
  }
  if (/^sp[1-8]$/.test(COURSE_ID)) return <SpecialLecture />
  return <Lecture />
}

interface SpecialCourseStatus {
  id: string
  title: string
  desc?: string
  lectureAvailable?: boolean
  slidesUrl?: string
}

/** Check the same status as the menu before mounting an unfinished classroom. */
function SpecialLecture() {
  const [course, setCourse] = useState<SpecialCourseStatus | null>(null)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    const controller = new AbortController()
    fetch('/weblec/courses_special.json', { cache: 'no-store', signal: controller.signal })
      .then(r => {
        if (!r.ok) throw new Error('Course status unavailable')
        return r.json() as Promise<SpecialCourseStatus[]>
      })
      .then(courses => {
        const current = courses.find(c => c.id === COURSE_ID)
        if (!current) throw new Error('Course status missing')
        setCourse(current)
      })
      .catch(() => { if (!controller.signal.aborted) setFailed(true) })
    return () => controller.abort()
  }, [])

  if (course && course.lectureAvailable !== false) return <Lecture />
  return (
    <PageChrome title={course?.title ?? '教学节段专题'} back={courseHome(COURSE_ID)} nav={menuNav('special')}
      context={{ chapter: '教学节段专题', tone: 'special' }}>
      <main className="studio-lesson-wrap studio-lesson-state" aria-busy={!course && !failed}>
        <p role="status">{course ? course.desc ?? '本课有声课堂尚待验收，可先查看静态课件。'
          : failed ? '暂时无法读取课程状态，请刷新后重试。' : '正在读取课程状态…'}</p>
        {course && <a href={course.slidesUrl ?? `/slides.html?course=${course.id}`} className="chrome-btn chrome-btn-gold">查看静态审阅稿</a>}
        {failed && <button onClick={() => window.location.reload()} className="chrome-btn chrome-btn-gold">重新加载</button>}
      </main>
    </PageChrome>
  )
}

function guideHref(id: string) {
  const query = new URLSearchParams({ lesson: id })
  const entry = new URLSearchParams(location.search)
  if (entry.get('study') === id) {
    for (const name of ['week', 'meeting', 'class', 'preview']) {
      const value = entry.get(name)
      if (value) query.set(name, value)
    }
  }
  return '/learn/study.html?' + query
}

const lessonTones: Record<string, LessonTone> = {
  'courses_foundation.json': 'mathematics',
  'courses_mechanics.json': 'mechanics', 'courses_newton.json': 'mechanics',
  'courses_momentum.json': 'mechanics', 'courses_rotation.json': 'mechanics',
  'courses_electric.json': 'electricity', 'courses_conductor.json': 'electricity',
  'courses_magnetic.json': 'electricity', 'courses_induction.json': 'electricity',
  'courses.json': 'waves', 'courses_wave.json': 'waves', 'courses_optics.json': 'optics',
  'courses_thermal.json': 'thermal', 'courses_thermo.json': 'thermal',
  'courses_relativity.json': 'relativity', 'courses_quantum.json': 'quantum', 'courses_nuclear.json': 'quantum',
  'courses_analytical.json': 'mathematics', 'courses_special.json': 'special',
}

const chapterFallback = { physics: '大学物理', thermodynamics: thermalCourseTitle, analysis: '分析力学', special: '教学节段专题' }

/** Main-course navigation follows the chapter sequence and never mixes separate series. */
function weekly() {
  return new URLSearchParams(location.search).get('route') === 'week'
}

function useCourseSiblings(board: keyof typeof chapterFallback, page: number) {
  type Siblings = { prev: CourseEntry | null; next: CourseEntry | null; current: CourseEntry; tone: LessonTone }
  const [siblings, setSiblings] = useState<Siblings | null>(null)
  useEffect(() => {
    if (!COURSE_ID || board === 'thermodynamics' || isSpringFile) return
    const controller = new AbortController()
    const files = board === 'physics' ? CHAPTER_FILES : [board === 'analysis' ? 'courses_analytical.json' : 'courses_special.json']
    Promise.all(files.map(f =>
      fetch(`/weblec/${f}`, { signal: controller.signal })
        .then(r => r.ok ? r.json() as Promise<CourseEntry[]> : [])
        .catch(() => [] as CourseEntry[])))
      .then(lists => {
        if (controller.signal.aborted) return
        for (const [chapter, list] of lists.entries()) {
          const i = list.findIndex(c => c.id === COURSE_ID)
          if (i >= 0) {
            setSiblings({
              prev: list[i - 1] ?? lists[chapter - 1]?.at(-1) ?? null,
              next: list[i + 1] ?? lists[chapter + 1]?.[0] ?? null,
              current: list[i],
              tone: lessonTones[files[chapter]] ?? 'mechanics',
            })
            break
          }
        }
      })
      .catch(() => { /* 清单读取失败时隐藏相邻导航 */ })
    return () => controller.abort()
  }, [board])
  if (board === 'thermodynamics') {
    const current: CourseEntry | undefined = thermodynamicsLesson(COURSE_ID)
    if (!current) return null
    const neighbors = !window.__WEBLEC__ && weekly() && weeklyNeighbors(current.id, page)
    if (neighbors) return { current, tone: 'thermal' as const, ...neighbors }
    const route = window.__WEBLEC__ ? [current.id] : thermodynamicsCourses.map(c => c.id)
    const i = route.indexOf(current.id)
    const result: Siblings = { current, tone: 'thermal', prev: thermodynamicsLesson(route[i-1]) ?? null,
      next: i < 0 ? null : thermodynamicsLesson(route[i+1]) ?? null }
    return result
  }
  return siblings
}

const LessonReasoning = memo(function LessonReasoning({ id }: { id: string }) {
  const node = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    if (!open || !node.current || node.current.querySelector('.physics-guide')) return
    let active = true
    const source = new URL('/learn/js/physics-guide.js', location.origin)
    import(/* @vite-ignore */ source.href)
      .then(mod => mod.physicsGuide(id, null, katex))
      .then(body => { if (active) node.current?.replaceChildren(body) })
      .catch(() => { if (active) setFailed(true) })
    return () => { active = false }
  }, [id, open])
  return <details className="lesson-physics" onToggle={event => setOpen(event.currentTarget.open)}>
    <summary>物理推导与反例</summary>
    {failed ? <a href={guideHref(id) + '#reasoning'}>在本节导学中打开推导 →</a>
      : <div ref={node}>正在加载推导…</div>}
  </details>
})

const PageNotes = memo(function PageNotes({ page }: { page: WebPage }) {
  const equations = [...new Set(page.elements.flatMap(item => item.type === 'tex' && item.tex ? [item.tex] : []))]
  return <details className="lesson-notes">
    <summary>第 {page.id} 页讲稿{equations.length > 0 && '与公式'}</summary>
    {equations.map(tex => <div key={tex} tabIndex={0} className="lesson-equation"
      dangerouslySetInnerHTML={{ __html: renderMath('$' + tex + '$') }} />)}
    <p dangerouslySetInnerHTML={{ __html: renderMath(page.narration) }} />
  </details>
})

function Lecture() {
  const mediaRef = useRef<HTMLAudioElement>(null)
  const [guide, setGuide] = useState<LectureCard>()
  const thermal = thermodynamicsLesson(COURSE_ID)
  const firstAssigned = thermal && weekly() ? weeklyStart(thermal.id) : undefined
  const byWeek = firstAssigned != null
  const routeParam = byWeek ? '&route=week' : ''
  const board = thermal ? 'thermodynamics' : /^sp\d+$/.test(COURSE_ID ?? '') ? 'special' : COURSE_ID === 'analytical-mechanics' ? 'analysis' : 'physics'
  const study = hasStudyMenu(board) || hasInquiryBoard
  /** Move one stable portal host so fullscreen changes preserve quiz answers. */
  const [quizHost] = useState(() => document.createElement('div'))
  useEffect(() => {
    const updateHost = () => {
      const parent = document.fullscreenElement ?? document.body
      if (quizHost.parentNode !== parent) parent.appendChild(quizHost)
    }
    updateHost()
    document.addEventListener('fullscreenchange', updateHost)
    return () => {
      document.removeEventListener('fullscreenchange', updateHost)
      quizHost.remove()
    }
  }, [quizHost])
  const [weblec, setWeblec] = useState<WebLec | null>(null)
  const [gauss, setGauss] = useState<GaussBoard>()
  const [helpOpen, setHelpOpen] = useState(false)
  const [wideHelp, setWideHelp] = useState(() => window.innerWidth >= 1150)
  const [shortNav, setShortNav] = useState(() => window.innerWidth <= 560)
  const helpToggle = useRef<HTMLButtonElement>(null)
  // The local classroom server serves the lesson library. The development
  // server can additionally provide the existing /api/ask proxy.
  const localGauss = hasInquiryBoard || (!!gauss && !import.meta.env.DEV && !import.meta.env.VITE_LECTURE_ASK)
  const [loadFailed, setLoadFailed] = useState(false)
  /** 版式质检模式：地址栏带 ?qa=1 时自动巡检全部页面 */
  const qaMode = useMemo(() => new URLSearchParams(window.location.search).has('qa'), [])
  const [bookPractice] = useState(() => {
    if (!hasInquiryBoard) return
    const query = new URLSearchParams(location.search)
    const step = query.get('practice')
    if (step && /^[0-4]$/.test(step)) return { page: Number(query.get('derive')), step }
  })
  const [resumePosition] = useState(() => COURSE_ID && study && !qaMode &&
    new URLSearchParams(window.location.search).get('resume') === '1' ? readLecturePosition(COURSE_ID) : null)
  const savedPage = useRef(0)
  const startTime = useRef(0)
  // Entering a particular recorded passage from the teacher deck should
  // not immediately put an earlier question over the diagram. Rewinding
  // past that question arms it again without recording an answer.
  const [missed, setMissed] = useState<{page:number; time:number; end:number} | null>(null)
  const [t, setTime] = useState(0)
  const setT = useCallback((next: number) => {
    if (missed && (next < missed.time || next >= missed.end)) setMissed(null)
    setTime(next)
  }, [missed])
  const [active, setActive] = useState<Active | null>(null)
  const [chats, setChats] = useState<Record<string, Msg[]>>({})
  const [input, setInput] = useState('')
  const [pending, setPending] = useState<ReadonlySet<string>>(new Set())
  const [pausedChat, setPausedChat] = useState<string | null>(null)
  const [rate, setRate] = useState(1)
  /** 章节导航默认收起，点进度条右侧页码指示器展开（跳页后自动收起） */
  const [navOpen, setNavOpen] = useState(false)

  /** 卡通讲师可切换：记住用户选择，默认用课程指定的角色 */
  const [preferredCharacter, setCharacter] = useState(() => {
    try { return localStorage.getItem('teacher-character') || 'aqiang' }
    catch { return 'aqiang' }
  })
  const character = weblec?.characters?.length && !weblec.characters.some(c => c.id === preferredCharacter)
    ? weblec.character ?? weblec.characters[0].id : preferredCharacter
  function switchCharacter() {
    const list = weblec?.characters
    if (!list?.length) return
    const next = list[(list.findIndex(c => c.id === character) + 1) % list.length]
    setCharacter(next.id)
    try { localStorage.setItem('teacher-character', next.id) }
    catch { /* The current selection still works for this class. */ }
  }
  const characterName = weblec?.characters?.find(c => c.id === character)?.name ?? ''

  function changeRate(r: number) {
    setRate(r)
    if (mediaRef.current) mediaRef.current.playbackRate = r
  }

  function seekTo(time: number) {
    if (activeQuiz) return
    if (mediaRef.current) {
      mediaRef.current.currentTime = time
      setT(time)
      if (!study) void mediaRef.current.play()
    }
  }

  useEffect(() => {
    // Bind the version before mounting audio: changing its src interrupts playback.
    const controller = new AbortController()
    const lesson = window.__WEBLEC__ ? Promise.resolve(window.__WEBLEC__) : fetch(`${playbackBase}weblec.json?t=${Date.now()}`, { signal: controller.signal })
      .then(r => {
        if (!r.ok) throw new Error('Course data unavailable')
        return r.json() as Promise<WebLec>
      })
    const card = study && COURSE_ID && !(hasInquiryBoard && !thermal)
      ? getLectureCard(COURSE_ID) : undefined
    Promise.all([lesson, card, loadLectureBoard(lesson)])
      .then(([source, prompt, board]) => {
        if (controller.signal.aborted) return
        setGauss(board)
        const projected = board?.recording ?? (hasIllustratedBoard ? { ...source, slides: source.slides.map((p, i) => ({
          ...p, studyPrompts: board?.studyPrompts?.[i],
        })) } : projectLecture(COURSE_ID, source))
        // Resolve guide questions before restoring a recorded passage. In
        // 5-3 the page 4 question comes from the guide, in 9-1 from the track.
        const data: WebLec = !prompt || projected.slides.some(page => page.interactions?.length)
          ? projected
          : { ...projected, slides: projected.slides.map((page, i) => i !== prompt.page - 1 ? page : {
              ...page, interactions: [{ t: page.t_start + 0.1, type: 'choice',
                q: prompt.prediction, options: prompt.options, answer: prompt.correct, feedbackPerOption: prompt.feedback }],
            }) }
        const params = new URLSearchParams(location.search)
        const derive = Number(params.get('derive'))
        const focus = Number.isInteger(derive) && derive > 0 && data.slides[derive - 1]
          ? derive : params.get('focus') === '1' ? prompt?.page : undefined
        const point = focus ? board?.stepStart(focus, Number(params.get('step'))) : undefined
        const start = point ?? data.slides[(focus ?? resumePosition?.page ?? firstAssigned ?? 1) - 1]?.t_start
        const cursor = hasInquiryBoard && !focus && resumePosition?.total===data.slides.length
          ? resumePosition.cursor : undefined
        const resumed = cursor && resumePosition && cursor.duration===data.duration &&
          Number.isFinite(cursor.at) && cursor.at>=start && cursor.at<data.slides[resumePosition.page-1].t_end
        const at = resumed ? cursor.at : Number(params.get('at'))
        const returnToStep = (thermal || board) && focus && start != null && at >= start && at < data.slides[focus - 1].t_end
        startTime.current = returnToStep || resumed ? at : start ? start + 0.01 : 0
        const target=resumed ? resumePosition.page : focus
        if (board && target && (point != null || returnToStep || resumed)) {
          const skipped = data.slides[target-1].interactions?.filter(q=>q.t<startTime.current).at(-1)
          setMissed(skipped ? {page:target, time:skipped.t, end:data.slides[target]?.t_start ?? Infinity} : null)
        }
        setTime(startTime.current)
        setGuide(prompt)
        setWeblec(data)
      })
      .catch(() => { if (!controller.signal.aborted) setLoadFailed(true) })
    return () => controller.abort()
  }, [study, resumePosition, thermal, firstAssigned])

  useLayoutEffect(() => {
    // Before metadata arrives currentTime sets the pending start position.
    // A later student seek must win, even if the quiz is already on screen.
    if (mediaRef.current && startTime.current) mediaRef.current.currentTime = startTime.current
  }, [weblec])

  /** 姿态/激光状态机用的时间轴（激光时刻转成页内相对值） */
  const timeline: Timeline | null = useMemo(() => weblec ? {
    slides: weblec.slides.map(p => ({
      id: p.id,
      duration: p.duration,
      t_start: p.t_start,
      t_end: p.t_end,
      laser: p.laser.map(m => ({
        bullet: m.bullet,
        start: m.start - p.t_start,
        end: m.end - p.t_start,
      })),
    })),
  } : null, [weblec])

  const curTime = timeline && narratedPageAt(timeline.slides, t)
  const curPage: WebPage | null = weblec?.slides.find(s => s.id === curTime?.id) ?? null
  const pageNumber = curPage && weblec ? weblec.slides.indexOf(curPage) + 1 : 0
  const period = useMemo(() => thermal && thermalPeriod(thermal.id, pageNumber), [thermal, pageNumber])
  const pauseTime = byWeek && !qaMode && period && weblec && period.last < weblec.slides.length
    ? weblec.slides[period.last - 1].t_end - 0.45 : null
  const lastMediaTime = useRef(0)
  const pausedAt = useRef<number | null>(null)
  useLayoutEffect(() => {
    const audio = mediaRef.current
    if (!byWeek || !audio || !weblec) return
    const seek = () => {
      lastMediaTime.current = audio.currentTime
      if (pausedAt.current != null && audio.currentTime < pausedAt.current - .1) pausedAt.current = null
    }
    seek()
    audio.addEventListener('seeking', seek)
    audio.addEventListener('seeked', seek)
    return () => {
      audio.removeEventListener('seeking', seek)
      audio.removeEventListener('seeked', seek)
    }
  }, [byWeek, weblec])
  const updateTime = useCallback((time: number) => {
    const audio = mediaRef.current
    // WebGL initialization may span the whole silent tail. Detect crossing
    // the cue even after a late frame, keeping explicit seeks and Play free.
    const previous = lastMediaTime.current
    lastMediaTime.current = time
    if (pauseTime != null && audio && !audio.paused && !audio.seeking &&
        previous < pauseTime && time >= pauseTime && pausedAt.current !== pauseTime) {
      // The media timeline may round a seek down by a microsecond.
      pausedAt.current = pauseTime
      audio.pause()
      lastMediaTime.current = pauseTime
      if (time > pauseTime + .08) audio.currentTime = pauseTime + .01
      setT(pauseTime)
      return
    }
    setT(time)
  }, [pauseTime, setT])
  const hasMoved = pageNumber > 1 || t >= 1
  useEffect(() => {
    if (!study || qaMode || !COURSE_ID || !weblec || !pageNumber || savedPage.current === pageNumber) return
    if (!hasMoved && savedPage.current === 0) return
    savedPage.current = pageNumber
    bookmarkLecturePage(pageNumber)
    if (!isSpringPreview) saveLecturePosition(COURSE_ID, pageNumber, weblec.slides.length)
  }, [study, qaMode, pageNumber, hasMoved, weblec])
  const correction = study && lectureCorrection(COURSE_ID, t, weblec?.subtitles)
  const curSub = weblec?.subtitles.find(s => t >= s.start && t < s.end) ?? null
  /** Reveal the lower hotspot list at the same time as its stage element. */
  const openingStep = curPage && study
    ? revealSteps(curPage, pageNumber - 1, true)[0] : 0
  const hotspotPage: WebPage | null = curPage ? {
    ...curPage,
    bullets: curPage.bullets.filter(b => {
      const el = curPage.elements[b.elIdx]
      if (!el) return false
      return el.step <= openingStep || t >= (curPage.stepTimes[String(el.step)] ?? Infinity) - .05
    }),
  } : null
  const subs = useMemo(() => gauss?.reviewLines ?? weblec?.subtitles ?? [], [gauss,weblec])

  /** 网页小人姿态与时间轴、讲稿语义联动。全部纯派生（由 t 与各时刻直接算出），
      重放/跳页/拖进度条结果一致。**不做强制轮换**：没有语义触发时保持讲解姿态，
      非语义动作只有激光指点、页尾收束（思考/点头）。语义映射（按词在句内位置插值
      出说出时刻，说到才触发；句尾剩余 >1.5s 才换）：
        摊手 shrug    = 提出问题（句尾问号，或含 为什么/怎么办/如何 等提问词）
        指天 point_up = 得出结论（含 所以/因此/得到/可见/也就是说/结论 等收束词）
        思考 think    = 引导思考（含 想一想/思考/不妨/回忆一下）
        板书 write    = 推导演算（含 推导/公式/代入/展开/写成/写为/整理）
      emphasis（双手举过头）只在特殊节点出现：
      整课收尾最后 6 秒，或 important 难点激光刚收笔的 1.8 秒内 */
  function poseAtTime(): Pose {
    if (!curTime || !timeline || !curPage) return 'explain'
    if (curTime.id === 1 && t < 6) return 'wave'
    const rel = t - curTime.t_start
    if (curTime.laser.some(m => rel >= m.start && rel <= m.end)) return 'laser'
    const tEnd = timeline.slides[timeline.slides.length - 1].t_end
    if (t > tEnd - 6) return 'emphasis'
    if (curTime.laser.some(m => curPage.bullets[m.bullet]?.important && rel > m.end && rel <= m.end + 1.8)) return 'emphasis'
    /** 讲稿语义姿态：语义词按句内字符位置比例插值出「被说出的时刻」
        （与构建器步进时刻同一套算法），说到才换动作，不抢拍；
        句尾剩余太短就不换，避免刚淡入就切走的闪动感 */
    if (curSub && curSub.end - t > 1.5) {
      const txt = curSub.text
      /** 返回语义词被说出的绝对时刻；句尾问号整句皆为提问，从句首触发 */
      const cueAt = (re: RegExp, fromStart = false): number | null => {
        const m = txt.match(re)
        if (!m) return null
        const frac = fromStart ? 0 : (m.index ?? 0) / Math.max(txt.length, 1)
        return curSub.start + frac * (curSub.end - curSub.start)
      }
      const cues: [Pose, number | null][] = [
        ['shrug', cueAt(/[？?]\s*$/, true) ?? cueAt(/为什么|怎么办|如何|能不能|有没有/)],
        ['point_up', cueAt(/所以|因此|于是|得到|可见|也就是说|结论|即得|这就是/)],
        ['think', cueAt(/想一想|思考|不妨|回忆一下|考虑/)],
        ['write', cueAt(/推导|公式|代入|展开|写成|写为|整理/)],
      ]
      for (const [p, at] of cues) if (at !== null && t >= at) return p
    }
    if (rel > curTime.duration - 4) return curTime.id % 2 === 0 ? 'think' : 'nod'
    return 'explain'
  }
  const pose = poseAtTime()

  /** 当前激光笔指向的知识点坐标（1920×1080 设计坐标）与要点下标 */
  function laserAtTime() {
    if (!curTime || !curPage) return null
    const rel = t - curTime.t_start
    const m = curTime.laser.find(m => rel >= m.start && rel <= m.end)
    if (!m) return null
    const b = curPage.bullets[m.bullet]
    return b ? { x: b.x, y: b.y, idx: m.bullet, elapsed: rel - m.start } : null
  }
  const laserTarget = laserAtTime()

  /** 重要知识点下划红线：脚本标注 important 的要点被激光指点时起持续 10 秒，每页最多 3 条。
      纯派生计算（fire ≤ t ≤ fire+10s），不存状态——跳页/回退/重放都自动正确 */
  function underlinesAtTime() {
    if (!curPage) return []
    const seen = new Set<number>()
    const out: { i: number; until: number }[] = []
    for (const m of curPage.laser) {
      if (out.length >= 3) break
      if (!curPage.bullets[m.bullet]?.important) continue
      if (t < m.start || t > m.start + 10) continue
      if (seen.has(m.bullet)) continue
      seen.add(m.bullet)
      out.push({ i: m.bullet, until: m.start + 10 })
    }
    return out
  }
  const underlines = underlinesAtTime()

  /** 姿势平滑过渡：两个非中立姿势之间先回到讲解姿势作中间态，再淡入新姿势 */
  const [settledPose, setSettledPose] = useState<Pose>('explain')
  const shownPose = pose === settledPose || settledPose === 'explain' ? pose : 'explain'
  useEffect(() => {
    if (pose === settledPose) return
    const id = setTimeout(() => setSettledPose(pose), shownPose === pose ? 0 : 420)
    return () => clearTimeout(id)
  }, [pose, shownPose, settledPose])

  /** 随堂互动题：t 越过当前页某题时刻且未作答过 → 自动暂停弹出答题卡。
      「已答/已跳过」集合按 `页id:题时刻` 键管理，seek 回退再播放到同一点不重复弹；
      拖进度条一次跨过多道未答题时只弹最后越过的那道，前面的记为跳过（视为不触发）。
      qa 质检模式（?qa=1）自动巡页时不触发，避免打断巡检。 */
  const [answeredQuiz, setAnsweredQuiz] = useState<Record<string, boolean>>({})
  const currentStudy=hasInquiryBoard && curPage ? studyAt(curPage,t,answeredQuiz) : undefined
  const resumeAfterQuestion = useRef(false)
  const outstanding = !qaMode && curPage?.interactions
    ? curPage.interactions.filter(q => !answeredQuiz[`${curPage.id}:${q.t}`]) : []
  const queued = outstanding.filter(q => !(missed && curPage?.id === missed.page && q.t<=missed.time))
  const due = queued.filter(q => t >= q.t)
  const nextStop = hasInquiryBoard && !due.length && queued.length > 0 ? Number(queued[0].t) : undefined
  const prompt = due.at(-1)
  const activeQuiz = curPage && prompt ? { pageId: curPage.id, quiz: prompt } : null
  // Keep only a local listening position. No question text, selections or
  // student identity are written. An interrupted question opens again.
  useEffect(()=>{
    const media=mediaRef.current
    const id=COURSE_ID
    if(!hasInquiryBoard || qaMode || !media || !curPage || !weblec || !id || !hasMoved)return
    const save=()=>{
      const at=prompt?.t??media.currentTime
      if(media.seeking || media.error || at<curPage.t_start || at>=curPage.t_end)return
      saveLecturePosition(id,pageNumber,weblec.slides.length,{at,duration:weblec.duration})
    }
    const hide=()=>{if(document.hidden)save()}
    if(media.paused)save()
    media.addEventListener('pause',save)
    media.addEventListener('seeked',save)
    window.addEventListener('pagehide',save)
    document.addEventListener('visibilitychange',hide)
    return ()=>{
      media.removeEventListener('pause',save)
      media.removeEventListener('seeked',save)
      window.removeEventListener('pagehide',save)
      document.removeEventListener('visibilitychange',hide)
    }
  },[curPage,hasMoved,pageNumber,prompt,qaMode,weblec])
  // Pause before the browser can paint a question over the recorded scene.
  useLayoutEffect(() => {
    if (hasInquiryBoard && prompt) mediaRef.current?.pause()
  }, [prompt])
  useEffect(() => {
    if (hasInquiryBoard || !prompt || !mediaRef.current) return
    mediaRef.current.pause()
  }, [prompt])

  // WebKit may report the earlier seek target again just after pause.
  // Freeze both the prompt and the underlying slide until the student leaves it.
  const blocked = prompt != null
  const pageEnd = curPage?.t_end
  const syncPlayback = useCallback((time: number) => {
    if (blocked) return
    const audio = mediaRef.current
    // Do not wait for a React render or a 3D frame before stopping the audio.
    if (nextStop != null && time >= nextStop && pageEnd != null && time < pageEnd &&
        audio && !audio.seeking && !audio.paused) audio.pause()
    updateTime(time)
  }, [blocked, updateTime, nextStop, pageEnd])

  // The player normally samples the clock on animation frames. A busy or
  // hidden tab can miss the short silent tail after a spoken problem. Arm
  // a single additional wake-up at the next question, using the media clock
  // as the only trigger. Never edit the playhead or turn a seek into play.
  useEffect(()=>{
    const a=mediaRef.current
    if (!a || nextStop==null || !curPage) return
    let timer:number|undefined
    const cancel=()=>window.clearTimeout(timer)
    const arm=()=>{
      cancel()
      if (a.paused || a.seeking || a.ended || a.error || a.playbackRate<=0) return
      const now=a.currentTime
      if (now<curPage.t_start || now>=curPage.t_end) return
      if (now>=nextStop) { syncPlayback(now); return }
      timer=window.setTimeout(arm,Math.max(10,(nextStop-now)*1000/a.playbackRate))
    }
    const events=['playing','seeked','ratechange','pause','seeking']
    events.forEach(event=>a.addEventListener(event,arm))
    arm()
    return ()=>{
      cancel()
      events.forEach(event=>a.removeEventListener(event,arm))
    }
  },[curPage,nextStop,syncPlayback])

  /** 作答完成：记为已答、关掉答题卡、恢复播放 */
  function finishQuiz() {
    if (!activeQuiz) return
    const completed = Object.fromEntries(due.map(q => [`${activeQuiz.pageId}:${q.t}`, true]))
    setAnsweredQuiz(prev => ({ ...prev, ...completed }))
    const audio = mediaRef.current
    if (!audio) return
    if (!audio.error && audio.currentTime < activeQuiz.quiz.t) audio.currentTime = t
    // Keep play in the button's user gesture, including after a paused seek.
    void audio.play().catch(() => {})
  }

  /** 提问上下文：要点或字幕句，都归一到当前页 */
  function contextOf(a: Active): AskContext {
    const slidePage = weblec?.slides.find(page => page.id === a.slide.id)
    const slideQa = (a.kind === 'subtitle' && passageHelp(slidePage, a.sub.start)) || (slidePage?.bullets ?? []).filter(b => {
      const el = slidePage?.elements[b.elIdx]
      return !!el && (el.step <= (slidePage === curPage ? openingStep : 0) || t >= (slidePage!.stepTimes[String(el.step)] ?? Infinity) - .05)
    }).flatMap(b => b.qa.map(x => ({ ...x, _b: b })))
    return {
      slide: a.slide,
      label: a.kind === 'bullet' ? a.bullet.text : a.sub.text,
      qa: a.kind === 'bullet' ? a.bullet.qa : slideQa.slice(0, 4),
      qaAll: slideQa,
      contextText: a.kind === 'bullet' ? a.bullet.text : a.sub.text,
    }
  }

  /** 未选中具体上下文时，默认围绕当前页/当前句提问 */
  const activeCtx: AskContext | null = active
    ? contextOf(active)
    : curPage
      ? {
          slide: curPage,
          label: curSub?.text ?? curPage.heading,
          qa: (passageHelp(curPage, t) ?? (hotspotPage?.bullets ?? []).flatMap(b => b.qa)).slice(0, 4),
          qaAll: passageHelp(curPage, t) ?? (hotspotPage?.bullets ?? []).flatMap(b => b.qa),
          contextText: curSub?.text ?? curPage.heading,
        }
      : null

  function localThread(base:string,id:number) {
    if(!hasInquiryBoard)return base
    // A previous hint-only answer should not replace the requested worked
    // explanation when a student returns to the same sentence after a check.
    const passed=weblec?.slides[id-1]?.interactions?.filter(q=>answeredQuiz[id+':'+q.t]).length
    return passed?base+'/'+passed:base
  }
  const chatKey = active
    ? localThread(active.kind === 'bullet' ? `b-${active.slide.id}-${active.bulletIdx}` : `s-${active.sub.start}`,active.slide.id)
    : localThread(`g-${curPage?.id ?? 0}`,curPage?.id??0)
  const messages = chats[chatKey] ?? []

  const [sidebarRevealVersion, setSidebarRevealVersion] = useState(0)
  const outlineToggle = useRef<HTMLButtonElement>(null)

  function closeHelp() {
    setHelpOpen(false)
    helpToggle.current?.focus({ preventScroll: true })
  }

  function toggleHelp() {
    if (helpOpen) { closeHelp(); return }
    setNavOpen(false)
    mediaRef.current?.pause()
    setHelpOpen(true)
  }

  useEffect(() => {
    if (!gauss) return
    const updateWidth = () => {
      setWideHelp(window.innerWidth >= 1150)
      setShortNav(window.innerWidth <= 560)
    }
    function close(event: KeyboardEvent) {
      if (event.key !== 'Escape' || document.fullscreenElement || document.querySelector('dialog[open]')) return
      if (helpOpen) closeHelp()
      if (navOpen) {
        setNavOpen(false)
        outlineToggle.current?.focus({ preventScroll: true })
      }
    }
    updateWidth()
    window.addEventListener('resize', updateWidth)
    window.addEventListener('keydown', close)
    return () => {
      window.removeEventListener('resize', updateWidth)
      window.removeEventListener('keydown', close)
    }
  }, [gauss, helpOpen, navOpen])

  /** The sidebar is outside the stage fullscreen subtree. Reveal it before asking. */
  function openInSidebar(open: () => void) {
    if (gauss) { setNavOpen(false); setHelpOpen(true) }
    setSidebarRevealVersion(version => version + 1)
    mediaRef.current?.pause()
    if (document.fullscreenElement) {
      void document.exitFullscreen().then(open)
    } else {
      open()
    }
  }

  function openBullet(slide: Slide, bullet: Bullet, idx: number) {
    openInSidebar(() => {
      const a: Active = { kind: 'bullet', slide, bullet, bulletIdx: idx }
      setActive(a)
      const key = localThread(`b-${slide.id}-${idx}`,slide.id)
      if (!(chats[key]?.length)) {
        send(`请讲解这个知识点：${bullet.text}`, contextOf(a), key)
      }
    })
  }

  function openSubtitle(sub: Sub) {
    const slide = weblec?.slides.find(s => s.id === sub.slide)
    if (!slide) return
    openInSidebar(() => {
      const a: Active = { kind: 'subtitle', slide, sub }
      setActive(a)
      const key = localThread(`s-${sub.start}`,slide.id)
      if (!(chats[key]?.length)) {
        send(`请讲解这句话：${sub.text}`, contextOf(a), key)
      }
    })
  }

  function clearContext(resume: boolean) {
    if (gauss) closeHelp()
    setActive(null)
    setPausedChat(null)
    if (resume && !activeQuiz) void mediaRef.current?.play().catch(() => {})
  }

  async function send(q: string, ctx: AskContext, key: string) {
    if (!q.trim() || pending.has(key) || !weblec) return
    setPending(prev => new Set(prev).add(key))
    setChats(prev => ({ ...prev, [key]: [...(prev[key] ?? []), { role: 'user', text: q }] }))
    // A different subtitle can be selected before this request finishes.
    // Deliver each answer to the question that originated it.
    let reply: string
    let source: Msg['source']
    try {
      if (hasInquiryBoard) {
        const page=weblec.slides[ctx.slide.id-1]
        const at=key.startsWith('s-') ? Math.min(t,Number(key.slice(2).split('/')[0])) : t
        const {items,waiting}=studyAt(page,at,answeredQuiz)
        const checked=key.startsWith('s-') ? spokenCheck(page,at,answeredQuiz) : undefined
        const first=items[0]
        // A new question after a check can refer to an earlier example.
        // Keep the explanation pinned only for requests about the selection.
        const aboutSelection=q.startsWith('请讲解这句话') || q.startsWith('请讲解这个知识点') ||
          (!key.startsWith('g-') && /(?:选中|这句|这段|这道题|这一步|这里|再讲一遍|再解释)/.test(q))
        if(checked && (!checked.done || aboutSelection || q===checked.question)) {
          reply=checked.question+'\n\n'+checked.reply+(checked.done?'':'\n\n先完成本页随堂题，再核对解释。')
        } else if(!first) {
          reply='请先回到这段讲解，再对照当前的图或读数提问。'
        } else if (waiting || first.followUp) {
          reply=chats[key]?.length ? first.answer : first.hint ?? first.question
          if(waiting)reply+='\n\n先完成本页随堂题，再核对解释。'
        } else if(aboutSelection){
          const note=items.find(v=>v.question===ctx.qa[0]?.q) ?? items.at(-1)!
          reply=note.question+'\n\n'+note.answer
        } else {
          const search=availableStudy(weblec,at,answeredQuiz)
          const local=items.map(p=>({q:p.question,a:p.answer}))
          const tutorial=guide?.tutorial?.filter(v=>weblec.slides[v.page-1]?.t_end<=at)??[]
          const result=lessonAnswer(q,{...ctx,qa:local,qaAll:local},search.lecture,[...search.rows,...tutorial])
          reply=result.text
          if(thermal && result.page)source={href:thermal.textbookUrl+'&page='+result.page+routeParam,
            label:'第 '+result.page+' 页　'+weblec.slides[result.page-1].heading+' →'}
        }
      } else if (hasIllustratedBoard && localGauss) {
        // For a selected caption the context follows its original passage,
        // even if playback has since moved to another page.
        const rows = weblec.slides.flatMap(p => (p.studyPrompts ?? []).map(v => ({
          page: p.id, q: v.question, a: v.answer,
        })))
        const note = q.startsWith('请讲解这句话') ? ctx.qa[0] : undefined
        reply = note ? note.q + '\n\n' + note.a : lessonAnswer(q, ctx, weblec, rows).text
      } else if (thermal) {
        const result = lessonAnswer(q, ctx, weblec, guide?.tutorial)
        reply = result.text
        const n = result.page
        if (n && !window.__WEBLEC__) source = { href: thermal.textbookUrl + '&page=' + n + routeParam,
          label: '第 ' + n + ' 页　' + weblec.slides[n-1].heading + ' →' }
      } else {
        const { text, online } = localGauss
          ? { text: offlineAnswer(q, ctx, weblec), online: false }
          : await aiAnswer(q, ctx, weblec)
        reply = text + (online ? '' : '\n\n（离线答疑库回答）')
      }
    } catch {
      reply = '暂时无法回答，请稍后再试。你可以先继续课堂。'
    }
    setChats(prev => ({
      ...prev,
      [key]: [...(prev[key] ?? []), { role: 'ai', text: reply, source }],
    }))
    setPending(prev => {
      const next = new Set(prev)
      next.delete(key)
      return next
    })
  }

  async function ask(q: string) {
    if (!activeCtx || !q.trim() || pending.has(chatKey)) return
    mediaRef.current?.pause()
    setPausedChat(chatKey)
    if (q === input) setInput('')
    await send(q, activeCtx, chatKey)
  }

  /** 分段导航：slides 带 sections 时章节导航按大段列出（点段名跳该段首页），否则逐页 */
  const sections = weblec?.sections?.length ? weblec.sections : null
  const chapters = useMemo(() => {
    if (!weblec) return []
    if (sections) {
      return sections.map((s, i) => ({
        id: i + 1,
        t_start: weblec.slides.find(p => p.id === s.page)?.t_start ?? 0,
        heading: s.title,
      }))
    }
    return weblec.slides.map(p => ({ id: p.id, t_start: p.t_start, heading: gauss?.outlineTitle(p.id - 1) ?? p.heading }))
  }, [weblec, sections, gauss])
  /** 章节导航高亮：分段模式高亮当前段（序号），逐页模式高亮当前页 id */
  const navCurrentId = sections && curPage
    ? sections.reduce((acc, s, i) => (s.page <= curPage.id ? i + 1 : acc), 0)
    : curTime?.id

  const siblings = useCourseSiblings(board, pageNumber)
  const chapter = board === 'special' ? chapterFallback.special : siblings?.current.desc?.split('·')[0].trim() || chapterFallback[board]
  const tone = siblings?.tone ?? (board === 'special' ? 'special' : board === 'analysis' ? 'mathematics' : 'mechanics')

  useEffect(() => {
    if (navOpen) outlineToggle.current?.scrollIntoView({ block: 'nearest' })
  }, [navOpen])

  function toggleNavigation() {
    if (gauss) setHelpOpen(false)
    if (study) mediaRef.current?.pause()
    if (document.fullscreenElement) {
      void document.exitFullscreen().then(() => {
        setNavOpen(true)
        outlineToggle.current?.focus({ preventScroll: true })
      }, () => undefined)
    } else {
      setNavOpen(open => !open)
    }
  }

  if (!weblec) return (
    <PageChrome title={siblings?.current.title ?? chapterFallback[board]} back={courseHome(COURSE_ID)}
      nav={menuNav(board)} context={{ chapter, tone }}>
      <main className="studio-lesson-wrap studio-lesson-state" aria-busy={!loadFailed}>
        <p role="status">{loadFailed ? '课件读取失败' : '正在加载课件…'}</p>
        {loadFailed && <button onClick={() => window.location.reload()} className="chrome-btn chrome-btn-gold">重新加载</button>}
      </main>
    </PageChrome>
  )

  const pageParam = '&page=' + Math.max(1, pageNumber) + routeParam
  const cursor = thermal && curPage && !window.__WEBLEC__ ? narrationCursor(curPage, pageNumber - 1, t) : null
  const labHref = thermal && cursor ? thermalLabUrl(thermal.id, pageNumber, 'class') + routeParam + '&at=' + cursor.at : undefined
  const presenterPosition = cursor ? '&mode=step&step=' + cursor.step + '&at=' + cursor.at : ''
  const directLab = thermal && directThermalLab(thermal.id)
  const proof = guide?.derivations?.find(d => d.page === pageNumber)
  const example = proof ?? guide?.examples?.find(b => period && b.page && b.page >= period.first && b.page <= period.last) ?? guide?.example
  const selfCheck = thermal ? thermal.selfCheckUrl + pageParam : undefined
  const backToPractice = bookPractice?.page===pageNumber ? '&practice='+bookPractice.step+'#page-'+pageNumber : ''
  const textbookHref = thermal ? thermal.textbookUrl + pageParam + backToPractice : textbookMap[COURSE_ID as keyof typeof textbookMap]
  const resources = hasInquiryBoard ? [
    shortNav ? {label:'目录',href:courseHome(COURSE_ID).href} : courseHome(COURSE_ID),
    ...(thermal && textbookHref && selfCheck && labHref ? [
      {label:'课本', href:textbookHref},
      ...shortNav ? [] : [{label:'导学', href:thermal.textbookUrl + pageParam + '#guide'}],
      {label:'自测', href:selfCheck},
      {label:'实验', href:labHref},
    ] : []),
    ...shortNav && thermal ? [] : [{label:thermal ? '探究放映' : '20 分钟放映', href:'/slides.html?course=' + COURSE_ID + '&segment=1&mode=step' + routeParam}],
  ] : isSpringFile ? [{label:'9-1　简谐振动 · AI 配音试听',href:'',current:true}] : gauss && COURSE_ID ? [
    shortNav ? { label: '目录', href: courseHome(COURSE_ID).href } : courseHome(COURSE_ID),
    { label: shortNav ? '课本' : '课本内容', href: textbookHref },
    { label: shortNav ? '导学' : '本节导学', href: guideHref(COURSE_ID) },
    { label: '作业', href: '/classroom/?lesson=' + encodeURIComponent(COURSE_ID) },
  ] : menuNav(board)
  const currentPrompt = currentStudy ? Math.max(0,currentStudy.items.length-1) : curPage ? promptIndex(curPage,t) : 0
  const thinkingPage = currentStudy && curPage ? {...curPage,studyPrompts:currentStudy.items} : curPage
  const specialNav=hasInquiryBoard && COURSE_ID?.startsWith('sp')
  const question = study && COURSE_ID && thinkingPage && <PageQuestion key={thinkingPage.id} courseId={COURSE_ID} page={thinkingPage} initial={currentPrompt} beforeQuiz={currentStudy?.waiting} onOpen={() => {
      resumeAfterQuestion.current = mediaRef.current?.paused === false
      mediaRef.current?.pause()
    }} onClose={() => {
      if (resumeAfterQuestion.current && !activeQuiz) void mediaRef.current?.play().catch(() => {})
      resumeAfterQuestion.current = false
    }} />
  const outline = <button ref={outlineToggle} type="button" className="chrome-btn studio-nav-toggle" aria-expanded={navOpen}
    aria-controls="studio-lesson-outline" onClick={toggleNavigation}><ListTree size={17} aria-hidden="true" />本节目录</button>
  const chatMode = helpOpen ? (wideHelp ? 'wide' : 'narrow') : 'closed'
  return (
    <PageChrome title={weblec.title}
      lessonId={COURSE_ID}
      compact={!!gauss}
      textbookHref={textbookHref}
      selfCheckHref={selfCheck}
      slidesHref={study && COURSE_ID
        ? '/slides.html?course=' + encodeURIComponent(COURSE_ID) + pageParam + presenterPosition
        : siblings?.current.slidesUrl ?? `/slides.html?course=${encodeURIComponent(COURSE_ID ?? '')}`}
      context={{ chapter, tone, minutes: Math.max(1, Math.ceil(weblec.duration / 60)), pages: weblec.slides.length }}
      back={courseHome(COURSE_ID)}
      nav={resources}>
      <main className="studio-lesson-wrap studio-lesson-layout" data-live-chat={gauss ? chatMode : undefined}>
        <section className="studio-lesson-main" aria-labelledby={gauss ? undefined : 'studio-lesson-heading'}
          aria-label={gauss ? weblec.title : undefined}>
          <div className="studio-lesson-player">
            {gauss ? <gauss.LectureHeader index={pageNumber - 1} time={t} helpRef={helpToggle}
              openHelp={toggleHelp} expanded={helpOpen} question={question} outline={outline} />
              : <div className="studio-lesson-player-heading">
              <h2 id="studio-lesson-heading"><MonitorPlay size={19} aria-hidden="true" /> 交互课堂</h2>
              {guide && COURSE_ID && <a className="chrome-btn" href={thermal ? thermal.textbookUrl + pageParam + '#guide' : guideHref(COURSE_ID)}>本节导学</a>}
              {labHref && directLab && <a className="chrome-btn lesson-lab" href={labHref}
                onClick={() => mediaRef.current?.pause()}>3D 实验</a>}
              {question}
              {outline}
            </div>}
            <div className="studio-lesson-outline" id="studio-lesson-outline" hidden={!navOpen}>
              {navOpen && <ChapterNav chapters={chapters} currentId={navCurrentId}
                onSeek={time => {
                  seekTo(time)
                  setNavOpen(false)
                  outlineToggle.current?.focus({ preventScroll: true })
                }} cols={sections ? 4 : 8} />}
            </div>
          <SlideStage
            gauss={gauss}
            askCaption={gauss ? () => curSub ? openSubtitle(curSub) : toggleHelp() : undefined}
            mediaRef={mediaRef}
            playbackLocked={!!activeQuiz}
            nextQuestion={outstanding.find(q => q.t > t)?.t}
            weblec={weblec}
            curPage={curPage}
            t={t}
            onTimeUpdate={syncPlayback}
            laserTarget={laserTarget}
            underlines={underlines}
            onOpenBullet={openBullet}
            rate={rate}
            onRateChange={changeRate}
            shownPose={shownPose}
            character={character}
            characterName={characterName}
            charactersSwitchable={!!weblec?.characters?.length}
            onSwitchCharacter={switchCharacter}
            onToggleNav={toggleNavigation}
          />
            {guide && curPage && (!hasInquiryBoard || t >= curPage.t_end - 0.5) && <div className="lesson-reading">
              <PageNotes page={curPage} />
            </div>}
            {guide && COURSE_ID && !isSpringFile && <p className="lesson-goal">{curPage?.heading === '封面' ? '' : guide.goal}{' '}
              {labHref && !directLab && <a href={labHref} onClick={() => mediaRef.current?.pause()}>本章 3D 实验</a>}{' '}
              {period && !window.__WEBLEC__ && <a href={period.href}>{period.label} · 课堂讲义</a>}{' '}
              <a href={selfCheck ?? guideHref(COURSE_ID) + '#check'}>独立自测与后续学习 →</a></p>}
            {guide && COURSE_ID && !isSpringFile && (thermal && example ? <details className="lesson-physics lesson-worked">
              <summary>物理推导与例题</summary>
              <p dangerouslySetInnerHTML={{ __html: renderMath(example.problem) }} />
              {proof && <p dangerouslySetInnerHTML={{ __html: renderMath(proof.setup) }} />}
              <ol>{example.steps.map((step, i) => <li key={i} dangerouslySetInnerHTML={{ __html: renderMath(step) }} />)}</ol>
              <p dangerouslySetInnerHTML={{ __html: renderMath(example.conclusion) }} />
              {proof && <details key={proof.page}><summary>验算与适用条件</summary>
                <p dangerouslySetInnerHTML={{ __html: renderMath(proof.check) }} />
              </details>}
              <a href={thermal.textbookUrl + '&page=' + (example.page ?? pageNumber) + routeParam + (proof ? '#proof-' + proof.page : '')}>
                {example.page ? '查阅第 ' + example.page + ' 页推导 →' : '查阅完整推导 →'}
              </a>
            </details> : <LessonReasoning id={COURSE_ID} key={COURSE_ID} />)}
            <p className="studio-lesson-shortcuts">快捷键 <kbd>空格</kbd> 播放或暂停 {study && <><kbd>←</kbd><kbd>→</kbd> 逐步推演</>}<kbd>F</kbd> 全屏 <kbd>B</kbd> 黑屏</p>
          </div>
          {curPage && hotspotPage && !currentStudy?.waiting && <HotspotList slide={hotspotPage}
            onOpenBullet={(_slide, bullet) => openBullet(curPage, bullet,
              curPage.bullets.findIndex(original => original === bullet))} />}
          {(siblings?.prev || siblings?.next) && <nav className="chrome-neighbors" aria-label="相邻课节">
            {siblings.prev && <a href={byWeek ? siblings.prev.lectureUrl : lectureHref(siblings.prev.id)} rel="prev">
              <span>{byWeek ? '← 周历上一节' : specialNav ? '← 上一专题' : guide ? '← 目录上一节' : '← 上一节'}</span><strong>{siblings.prev.title}</strong>
            </a>}
            {siblings.next && <a href={byWeek ? siblings.next.lectureUrl : lectureHref(siblings.next.id)} rel="next">
              <span>{byWeek ? '周历下一节 →' : specialNav ? '下一专题 →' : guide ? '目录下一节 →' : '下一节 →'}</span><strong>{siblings.next.title}</strong>
            </a>}
          </nav>}
        </section>

        {gauss && helpOpen && !wideHelp &&
          <button type="button" className="live-scrim" aria-label="关闭答疑" onClick={closeHelp} />}
        {(!gauss || helpOpen) && <Sidebar
          closePanel={gauss ? closeHelp : undefined}
          revealVersion={sidebarRevealVersion}
          localLesson={!!thermal || localGauss}
          subs={hasInquiryBoard || /^sp\d+$/.test(COURSE_ID ?? '') ? subs.filter(s => s.start <= t) : subs}
          curSubStart={correction ? correction.start : curSub?.start ?? null}
          textOnly={!!correction}
          t={t}
          onOpenSubtitle={openSubtitle}
          messages={messages}
          thinking={pending.has(chatKey)}
          questionPaused={pausedChat === chatKey}
          input={input}
          onInputChange={setInput}
          onAsk={ask}
          suggestions={currentStudy && (!active || currentStudy.waiting) ?
            currentStudy.items.slice(-4).reverse().map(p=>({q:p.question,a:p.hint??''})) : activeCtx?.qa ?? []}
          contextLabel={active && activeCtx ? stripMath(activeCtx.label) : null}
          onClearContext={() => clearContext(true)}
        />}
      </main>
      {qaMode && <QaRunner mediaRef={mediaRef} weblec={weblec} />}
      {activeQuiz && curPage?.id === activeQuiz.pageId && createPortal(
        <QuizCard key={`${activeQuiz.pageId}:${activeQuiz.quiz.t}`}
          quiz={activeQuiz.quiz} continueLabel="继续课堂" largeDisplay={study || !!weblec?.projectedSubtitles} onContinue={finishQuiz} />, quizHost
      )}
    </PageChrome>
  )
}
