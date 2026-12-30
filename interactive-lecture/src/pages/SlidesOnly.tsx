import { hasRecordedScenes } from '@/lib/illustrated-courses'
import { inquiryCourse, inquiryFolder } from '@/lib/inquiry'
import { projectLecture } from '@/components/lecture/layouts'
import type { PlotSelection } from '@/components/lecture/gauss/teaching/motion'
import { hasGaussBoard } from '@/components/lecture/gauss/load'
import { hasIllustratedBoard, isSpringFile, isSpringPreview } from '@/components/lecture/harmonic/preview'
import { thermalPosition } from '@/lib/lecture-progress'
import { narrationCursor, revealSteps, stepStops } from '@/lib/lecture-steps'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, ChevronDown, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Maximize, Minimize, Pause, PenLine, Play, RotateCcw, Undo2, X } from 'lucide-react'
import { useSlideZoom } from '@/components/lecture/useSlideZoom'
import { SlideReading } from '@/components/lecture/SlideReading'
import { PageQuestion } from '@/components/lecture/PageQuestion'
import { isLectureCourse, useLessonCard } from '@/lib/lecture-card'
import { LecturePaper } from '@/components/lecture/LecturePaper'
import { useComposition } from '@/components/lecture/useComposition'
import { Element } from '@/components/lecture/SlideStage'
import { ANIMATED_DIAGRAMS } from '@/components/lecture/animatedDiagrams'
import QuizCard from '@/components/lecture/QuizCard'
import CourseAccount from '@/components/CourseAccount'
import { renderMath, stripMath, VIDEO_H, VIDEO_W } from '@/lib/lecture'
import { resolveTheme } from '@/lib/theme'
import type { WebElement, WebLec, WebPage } from '@/lib/weblec'
import { thermodynamicsLesson, thermalLabUrl, thermalPeriod, directThermalLab, weeklyStart } from '@/lib/teaching-series'
import { COURSE_BASE, COURSE_ID, DEFAULT_COURSE } from '@/lib/course'
import '@/chrome.css'
import './presenter.css'

declare global {
  interface Window {
    /** 单文件导出时由 export_slides.py 直接注入的课件数据（免去 fetch） */
    __WEBLEC__?: WebLec
    /** 单文件导出时注入的图片 data URL 表：文件名 → data:image/... */
    __WEBLEC_MEDIA__?: Record<string, string>
    /** 本科所属的目录页（同目录单文件，由 export_slides.py 注入）——右上角「← 目录」用 */
    __WEBLEC_HOME__?: { href: string; label: string }
  }
}

// Only use a layout when the embedded file identifies its own course.
// Legacy exports and the separate teaching demos keep their original stage.
const courseId = window.__WEBLEC_LESSON__?.id ?? COURSE_ID ?? DEFAULT_COURSE
const thermal = thermodynamicsLesson(courseId)
const weekRoute = thermal && new URLSearchParams(location.search).get('route') === 'week' ? '&route=week' : ''
const inquiry = inquiryCourse(courseId)
const modern = inquiry || ((!window.__WEBLEC__ || !!window.__WEBLEC_LESSON__) && isLectureCourse(courseId))
const params = new URLSearchParams(location.search)
// A file URL can safely replace its fragment, even where replacing its
// search string is forbidden. The original query still selects the lecture.
const standalone = document.documentElement.hasAttribute('data-native-offline')
const gaussFile = courseId === 'kin5-3' && document.documentElement.hasAttribute('data-gauss-classroom')
const teachingGauss = hasGaussBoard || gaussFile || (courseId === 'kin5-3' && modern && !!window.__WEBLEC__)
const universitySlides = modern && !thermal && !inquiry && courseId !== 'kin5-3'
const classroomSheet = teachingGauss || universitySlides || inquiry
const segment = inquiry && params.get('segment') === '1'
const offline = modern && (!!window.__WEBLEC__ || gaussFile)
const resume = offline ? new URLSearchParams(location.hash.slice(1)) : null
if (resume && (gaussFile || resume.has('page'))) {
  for (const key of ['page', 'mode', 'step', 'frame', ...(classroomSheet ? ['route'] : [])]) {
    const value = resume.get(key)
    if (value === null) params.delete(key)
    else params.set(key, value)
  }
}
const requestedPage = Number(params.get('page') ?? (weekRoute && !segment ? weeklyStart(courseId) : 0))
const requestedStep = Number(params.get('step'))
const requestedReturn = Number(params.get('at') ?? NaN)
const sourceBlock = Number(params.get('fromBlock') ?? requestedStep) || 1
type GaussDeck = typeof import('@/components/lecture/gauss/teaching/projector')
const ANIM_SPAN = 24 // Initial seek range and maximum time for a teaching-frame link.
const requestedFrame = Number(params.get('frame') || NaN)

/** 把 img 元素的 src 替换成内联 data URL（仅在单文件导出包里生效） */
function inlineMedia(lec: WebLec): WebLec {
  const media = window.__WEBLEC_MEDIA__
  if (!media) return lec
  return {
    ...lec,
    slides: lec.slides.map(p => ({
      ...p,
      elements: p.elements.map(el =>
        el.type === 'img' && el.src && media[el.src] ? { ...el, src: media[el.src] } : el,
      ),
    })),
  }
}

/* ---------- 批注 ---------- */

interface Stroke { color: string; pts: [number, number][] }
interface AnnStore { strokes: Record<string, Stroke[]>; notes: Record<string, string[]> }

const { previous, expanded } = thermalPosition(courseId) ?? {}
const originalKey = `slides-annotations-${courseId}`
const expandedKey = originalKey + ':expanded'
// Ink on the older video frames cannot be projected onto the new proof layout.
const LS_KEY = classroomSheet ? originalKey + ':classroom' :
  expanded ? originalKey + ':kinetics' : previous ? expandedKey : originalKey
const PEN_COLORS = ['#e03131', '#1971c2', '#212529']

function loadAnn(): AnnStore {
  try {
    const saved = localStorage.getItem(LS_KEY)
    if (previous && !saved) {
      const snapshot = expanded ? localStorage.getItem(expandedKey) : null
      const mapping = expanded && snapshot ? expanded : previous
      const prior = JSON.parse(snapshot ?? localStorage.getItem(originalKey) ?? '{}')
      const mapPages = (values: Record<string, unknown>) => Object.fromEntries(
        Object.entries(values ?? {}).map(([page,data]) => [mapping[Number(page)-1] ?? page, data]))
      return { strokes:mapPages(prior.strokes), notes:mapPages(prior.notes) } as AnnStore
    }
    const d = JSON.parse(saved ?? '{}')
    return { strokes: d.strokes ?? {}, notes: d.notes ?? {} }
  } catch {
    return { strokes: {}, notes: {} }
  }
}

/** 元素的短标签（导出批注时定位用） */
function elLabel(el: WebElement, idx: number): string {
  const raw = el.tex
    ?? el.paras?.flat().map(r => r.t).join('')
    ?? el.name ?? el.src
    ?? el.rows?.flat().join(' | ')
    ?? ''
  return `#${idx} ${el.type}: ${stripMath(raw).slice(0, 40)}`
}

function strokeBBox(s: Stroke): [number, number, number, number] {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9
  for (const [x, y] of s.pts) {
    x0 = Math.min(x0, x); y0 = Math.min(y0, y)
    x1 = Math.max(x1, x); y1 = Math.max(y1, y)
  }
  return [x0, y0, x1, y1]
}

/**
 * 纯幻灯片静态页：无配音/小人/侧边栏/激光，白底全页，
 * 键盘或点击逐步揭示，可脱离交互课堂独立投影使用。
 * → / 空格 / 单击：下一步（步尽翻页）   ← / 右键：上一步（页首回上页）
 * 大学物理分步放映时 PgDn / PgUp 逐步，按住 Shift 整页跳。Home / End：首尾页   F：全屏   A：批注模式
 * 动画图示由**页内时钟**驱动（翻页 / 步进归零，「走一趟」型动画每次进页重演）；
 * 底部「动画」控制条只在当页图示确实会动时出现（判定见 animatedDiagrams.ts）。
 */
export default function SlidesOnly() {
  const [weblec, setWeblec] = useState<WebLec | null>(null)
  const [pageIdx, setPageIdx] = useState(0)
  const [gauss, setGauss] = useState<GaussDeck>()
  const [shortClass, setShortClass] = useState(false)
  const plotSelection = useRef<PlotSelection | null>(null)
  const demoButton = useRef<HTMLButtonElement>(null)
  const [loadFailed, setLoadFailed] = useState(false)
  // Portrait readers can start with the complete page. A shared step-by-step
  // bookmark takes priority, including on a phone.
  const [whole, setWhole] = useState(() => params.get('mode') === 'full' ||
    (modern && !classroomSheet && !params.has('mode') && matchMedia('(max-width: 600px) and (orientation: portrait)').matches))
  const [fullscreen, setFullscreen] = useState(false)
  const viewport = useRef<HTMLElement>(null)
  const [plotTarget, setPlotTarget] = useState<HTMLElement | null>(null)
  const ignoreSlideClick = useRef(false)
  const guide = useLessonCard(modern ? courseId : '')
  const [stepIdx, setStepIdx] = useState(0)
  const [room, setRoom] = useState({ width: VIDEO_W / 2, height: VIDEO_H / 2 })
  // Measure the first projection before paint. A phone must not render the
  // landscape placeholder while waiting for the first resize notification.
  const mountProjection = useCallback((box: HTMLElement | null) => {
    viewport.current = box
    if (box) setRoom({ width: box.clientWidth, height: box.clientHeight })
  }, [])
  const [animT, setAnimT] = useState(0)
  const [animRange, setAnimRange] = useState(ANIM_SPAN)
  /** 图示动画是否在跑。关掉后画面定格在当前相位，便于指着某一瞬间讲解 */
  // A link to a teaching frame pauses just that slide. A deliberate pause
  // by the lecturer, by contrast, persists until they resume the animation.
  const [playback, setPlayback] = useState<'playing' | 'paused' | 'frame'>('playing')
  const animRun = playback === 'playing'
  const atFrame = playback === 'frame'
  const toggleAnimation = useCallback(() => {
    setPlayback(status => status === 'playing' ? 'paused' : 'playing')
  }, [])
  const clockRef = useRef(0)
  const [quizIdx, setQuizIdx] = useState<number | null>(null)
  const htmlRefs = useRef(new Map<number, HTMLIFrameElement>())

  /* 批注状态 */
  const [annotate, setAnnotate] = useState(false)
  const [penColor, setPenColor] = useState(PEN_COLORS[0])
  const [ann, setAnn] = useState<AnnStore>(loadAnn)
  const [cur, setCur] = useState<Stroke | null>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [noteDraft, setNoteDraft] = useState<string | null>(null)
  const noteDialogRef = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = noteDialogRef.current
    if (!dialog) return
    if (noteDraft !== null && !dialog.open) dialog.showModal()
    else if (noteDraft === null && dialog.open) dialog.close()
  }, [noteDraft])

  // A lecturer needs to point at the diagram without waking either toolbar.
  // The requested edge docks outside the sheet, including while scrubbing.
  const [controls, setControls] = useState<'none' | 'top' | 'bottom' | 'both'>('none')
  useEffect(() => {
    if (!fullscreen || annotate) return
    let timer: number | undefined
    const point = (e: PointerEvent) => {
      if (e.pointerType === 'touch' || e.buttons || document.querySelector('dialog[open]')) return
      const el = e.target instanceof window.Element ? e.target : null
      const edge = el?.closest('[data-slide-pan]') ? 'none'
        : el?.closest('.presenter-head') || e.clientY <= 16 ? 'top'
        : el?.closest('.presenter-tools') || e.clientY >= window.innerHeight - 16 ? 'bottom'
        : 'none'
      window.clearTimeout(timer)
      // A slider left focused by a pointer can consume the next arrow key
      // even after it has disappeared. Keep intentional keyboard focus.
      const focused = document.activeElement
      if (edge !== 'bottom' && focused instanceof HTMLInputElement &&
        focused.closest('.presenter-anim') && !focused.matches(':focus-visible')) focused.blur()
      setControls(edge)
    }
    const touch = (e: PointerEvent) => {
      if (e.pointerType !== 'touch') return
      window.clearTimeout(timer)
      // Keep a range input stationary for the entire drag. A tap in a
      // simulation or on an activity button belongs to that activity.
      if (e.type === 'pointerdown') return
      const el = e.target instanceof window.Element ? e.target : null
      if (e.type === 'pointerup' && !el?.closest('button, a, input, select, textarea, [contenteditable], dialog, .paper-feature, .gt-moving-art, .gt-plot-controls'))
        setControls('both')
      timer = window.setTimeout(() => setControls('none'), 3000)
    }
    window.addEventListener('pointermove', point)
    window.addEventListener('pointerdown', touch)
    window.addEventListener('pointerup', touch)
    window.addEventListener('pointercancel', touch)
    return () => {
      window.removeEventListener('pointermove', point)
      window.removeEventListener('pointerdown', touch)
      window.removeEventListener('pointerup', touch)
      window.removeEventListener('pointercancel', touch)
      window.clearTimeout(timer)
    }
  }, [fullscreen, annotate])

  useEffect(() => {
    const controller = new AbortController()
    function ready(d: WebLec, board?: GaussDeck) {
      if (controller.signal.aborted) return
      setGauss(board)
      if (!d.slides?.length) { setLoadFailed(true); return }
      const deck = modern && !board ? projectLecture(courseId, d) : d
      const selected = Number.isInteger(requestedPage) && (!segment || board?.shortOrder.includes(requestedPage - 1)) && deck.slides[requestedPage - 1]
      if (board && (inquiry ? segment : params.get('route') === '45') && (!selected || board.shortOrder.includes(requestedPage - 1))) {
        setShortClass(true)
      }
      if (selected) {
        setPageIdx(requestedPage - 1)
        // Classroom deep links identify a recorded passage. A teacher bookmark
        // instead identifies the reveal, even when it links back to that passage.
        const step = board && params.has('at') && !params.has('fromBlock')
          ? board.fromRecording(requestedPage - 1, sourceBlock) + 1 : requestedStep
        if (modern && Number.isInteger(step) && step > 1 &&
          step <= (board?.stepsFor(requestedPage - 1) ?? revealSteps(selected, requestedPage - 1, modern)).length) {
          setStepIdx(step - 1)
        }
        if (modern && params.get('mode') === 'full' && requestedFrame >= 0 && requestedFrame <= ANIM_SPAN &&
          selected.elements.some(el => el.type === 'diagram' && ANIMATED_DIAGRAMS.has(el.name ?? ''))) {
          const t = Math.round(requestedFrame * 20) / 20
          clockRef.current = t
          setAnimT(t)
          setPlayback('frame')
        }
      }
      setWeblec(inlineMedia(deck))
    }
    if (inquiry) {
      const data = fetch(COURSE_BASE + inquiryFolder(courseId) + 'weblec.json', { signal: controller.signal })
        .then(r => { if (!r.ok) throw Error('Course data unavailable'); return r.json() as Promise<WebLec> })
      Promise.all([data, import('@/components/lecture/inquiry/projector')])
        .then(([source, { projector }]) => {
          if (controller.signal.aborted) return
          const deck = projector(courseId, source, segment)
          ready(deck.lecture, deck)
        })
        .catch(error => { if (!controller.signal.aborted) { console.error(error); setLoadFailed(true) } })
    } else if (universitySlides) {
      // Teacher pages are independently written. For recorded chapters, reuse
      // only the page IDs and current questions, never the playback clock.
      const fromStudio = hasRecordedScenes(courseId) && courseId !== 'shm'
      const data = window.__WEBLEC__ ?? fetch(COURSE_BASE + (fromStudio ? 'live/' : '') + 'weblec.json', { signal: controller.signal })
        .then(r => {
          if (!r.ok) throw Error('Course data unavailable')
          return r.json() as Promise<WebLec>
        })
      Promise.all([data, import('@/components/lecture/teaching/projector')])
        .then(async ([source, { classroom }]) => {
          if (controller.signal.aborted) return
          const deck = await classroom(courseId, fromStudio ? source : projectLecture(courseId, source))
          if (!controller.signal.aborted) ready(deck.lecture, deck)
        })
        .catch(error => {
          if (!controller.signal.aborted) { console.error(error); setLoadFailed(true) }
        })
    }
    else if (teachingGauss) import('@/components/lecture/gauss/teaching/projector')
      .then(board => ready(board.lecture, board))
      .catch(() => { if (!controller.signal.aborted) setLoadFailed(true) })
    else if (window.__WEBLEC__) ready(window.__WEBLEC__)
    else fetch(`${COURSE_BASE}weblec.json`, { signal: controller.signal })
      .then(r => {
        if (!r.ok) throw new Error('Course data unavailable')
        return r.json()
      })
      .then(data => ready(data))
      .catch(() => { if (!controller.signal.aborted) setLoadFailed(true) })
    return () => controller.abort()
  }, [])

  useEffect(() => {
    if (weblec?.title) document.title = `${weblec.title} · 幻灯片`
    const box = viewport.current
    if (!box) return
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect
      setRoom({ width, height })
    })
    observer.observe(box)
    return () => observer.disconnect()
  }, [weblec])

  // Retain the exact audio position for an unchanged thermodynamics reveal.
  // Moving to another reveal instead cues the corresponding explanation.
  const recorded = thermal && !inquiry && !offline ? weblec?.slides[pageIdx] : undefined
  const samePassage = recorded && requestedPage === pageIdx + 1 &&
    requestedReturn >= recorded.t_start && requestedReturn < recorded.t_end &&
    (whole || narrationCursor(recorded, pageIdx, requestedReturn).step === stepIdx + 1)
  const returnTime = samePassage ? requestedReturn :
    recorded && !whole && stepIdx > 0 ? stepStops(recorded, pageIdx)[stepIdx] : undefined
  const returnAudio = returnTime == null ? '' : '&at=' + returnTime
  const atSource = (teachingGauss || hasIllustratedBoard) && gauss && pageIdx + 1 === requestedPage && Number.isFinite(requestedReturn) &&
    gauss.fromRecording(pageIdx, sourceBlock) === stepIdx
  useEffect(() => {
    if (!weblec || (window.__WEBLEC__ && !modern)) return
    const url = new URL(location.href)
    const state = offline ? new URLSearchParams() : url.searchParams
    state.set('page', String(pageIdx + 1))
    if (whole) state.set('mode', 'full')
    else if (modern) state.set('mode', 'step')
    else state.delete('mode')
    if (modern && (!whole || gauss) && stepIdx > 0) state.set('step', String(stepIdx + 1))
    else state.delete('step')
    if (gauss) {
      if (!inquiry) {
        if (shortClass) state.set('route', '45')
        else state.delete('route')
      }
      if (atSource) {
        state.set('fromBlock', String(sourceBlock))
        state.set('at', String(requestedReturn))
      } else {
        state.delete('fromBlock')
        state.delete('at')
      }
    }
    if (recorded && !samePassage) state.delete('at')
    if (atFrame && whole) state.set('frame', String(requestedFrame))
    else state.delete('frame')
    if (offline) url.hash = state.toString()
    if (url.href !== location.href) {
      try { history.replaceState(history.state, '', url) }
      catch { /* Restricted file viewers may disallow local bookmarks. */ }
    }
  }, [weblec, pageIdx, stepIdx, whole, atFrame, gauss, shortClass, atSource, recorded, samePassage])

  /** 批注持久化到浏览器本地 */
  useEffect(() => {
    try { localStorage.setItem(LS_KEY, JSON.stringify(ann)) } catch { /* 内存中的批注仍可导出 */ }
  }, [ann])

  const pages = useMemo(() => {
    const slides = weblec?.slides ?? []
    if (!guide || slides.some(p => p.interactions?.length)) return slides
    return slides.map((p, i): WebPage => i !== guide.page - 1 ? p : {
      ...p, interactions: [{ t: p.t_start + 0.1, type: 'choice', q: guide.prediction,
        options: guide.options, answer: guide.correct, feedbackPerOption: guide.feedback }],
    })
  }, [weblec, guide])
  const page: WebPage | null = pages[pageIdx] ?? null
  const order = useMemo(() => gauss
    ? (shortClass ? gauss.shortOrder : gauss.fullOrder)
    : pages.map((_, i) => i), [gauss, pages, shortClass])
  const position = order.indexOf(pageIdx)
  const { proof, items } = useComposition(Element, page, modern && !gauss, resolveTheme(weblec?.theme))
  const pageKey = page ? (segment ? 'segment-' : '') + String(page.id) : ''
  const transcript = useMemo(() => modern && !gauss && page?.narration ? renderMath(page.narration) : '', [page, gauss])
  const steps = useMemo(
    () => gauss?.stepsFor(pageIdx) ?? (page ? revealSteps(page, pageIdx, modern) : [0]),
    [gauss, page, pageIdx],
  )
  const cover = modern && pageIdx === 0 && page?.heading === '封面'
  // A portrait cover uses the same stacked activity layout as the player.
  // Keep ink on the standard sheet so saved coordinates survive device rotation.
  const showInk = !!gauss && !!ann.strokes[pageKey]?.length
  const tall = !!(gauss || cover) && !annotate && !showInk && room.width < (gauss ? 980 : 660) && room.height >= room.width
  // In a portrait teaching segment the space between the two toolbars can
  // be much taller than a page. Use the extra height for the plot. Saved
  // pen strokes always stay on the original landscape board.
  const portraitBoard = tall && segment && gauss?.shortOrder.includes(pageIdx)
  const sheetHeight = portraitBoard
    ? Math.min(3680, Math.max(2830, Math.floor(room.height * VIDEO_W / Math.max(1, room.width))))
    : tall ? (gauss ? 2830 : 2880) : VIDEO_H
  const scale = Math.min(room.width / VIDEO_W, room.height / sheetHeight)
  const curStep = steps[whole ? steps.length - 1 : stepIdx] ?? 0
  const activeQuiz = quizIdx === null ? null : page?.interactions?.[quizIdx] ?? null

  const zoom = useSlideZoom(pageIdx, modern && (!!gauss || !cover) && !annotate && !activeQuiz)

  /** Static presentation uses the chosen step, never a free-running demo clock. */
  const sendHtmlTimeline = useCallback((elIdx: number, el: WebElement) => {
    if (el.type !== 'html' || !el.timelineSync || !page) return
    htmlRefs.current.get(elIdx)?.contentWindow?.postMessage({
      type: 'lecture-state', mode: 'static', pageId: page.id,
      pageTime: Math.max(0, (page.stepTimes[String(curStep)] ?? page.t_start) - page.t_start),
      step: curStep, playing: false,
      steps: Object.fromEntries(Object.entries(page.stepTimes)
        .map(([k, v]) => [k, v - page.t_start])),
    }, window.location.origin)
  }, [page, curStep])
  useEffect(() => {
    page?.elements.forEach((el, i) => sendHtmlTimeline(i, el))
  }, [page, sendHtmlTimeline])

  /* ---------- 图示动画时钟 ----------
   * 幻灯片模式没有配音，动画由这里自带的时钟驱动（30fps；用 setInterval 而非 rAF，
   * 在嵌入 / 投屏等 rAF 被节流的浏览器环境里也能稳定走时）。
   * 关键：这是**页内**时钟——翻页 / 步进都把相位归零，这样「走一趟」型动画
   * （抛体轨迹、位移增长等）每次进页都从头演一遍，而不是早已演完定格在终点。
   * 老师可以暂停定格某一瞬间，或拖滑块手动扫相位。 */
  /** 当页图示是否**真的会动**。
   *  为什么要判：图示分两类——真随时间演化的（抛体、位移增长、相对运动轨迹…）和
   *  一次成型的静态图（定义图、讨论题、坐标系…），后者占多数。静态图上拖相位毫无反应，
   *  控制条却照样出现，会让人以为这条控件坏了（用户反馈过）。
   *  依据是 `animatedDiagrams.ts` 那份**从源码生成**的清单：渲染依赖时钟 t 的图示
   *  （见 work/gen_anim_list.py，`--check` 可校验是否过期）。 */
  const hasAnim = useMemo(
    () => !gauss && !!page?.elements.some(
      el => el.type === 'diagram' && el.step <= curStep && ANIMATED_DIAGRAMS.has(el.name ?? ''),
    ),
    [page, curStep, gauss],
  )
  const resetAnim = useCallback(() => {
    clockRef.current = 0
    setAnimT(0)
    setAnimRange(ANIM_SPAN)
    setPlayback(status => status === 'frame' ? 'playing' : status)
  }, [])
  useEffect(() => {
    if (!animRun || !hasAnim) return
    let last = performance.now()
    const id = setInterval(() => {
      const now = performance.now()
      clockRef.current += (now - last) / 1000
      last = now
      // Let a long demonstration continue on the same clock as its drawing.
      // Retain the expanded range while scrubbing back across a boundary.
      const elapsed = clockRef.current
      if (elapsed > ANIM_SPAN)
        setAnimRange(previous => Math.max(previous, Math.ceil(elapsed / ANIM_SPAN) * ANIM_SPAN))
      setAnimT(elapsed)
    }, 33)
    return () => clearInterval(id)
  }, [animRun, hasAnim])
  /** 拖滑块：定格到指定相位（自动暂停，避免松手后又跑掉） */
  const scrubAnim = (v: number) => {
    setPlayback('paused')
    clockRef.current = v
    setAnimT(v)
  }

  const goPage = useCallback((i: number | undefined, last = false) => {
    if (i == null || !pages[i]) return
    if (shortClass && !order.includes(i)) setShortClass(false)
    setPageIdx(i)
    setStepIdx(last ? (gauss?.stepsFor(i) ?? revealSteps(pages[i], i, modern)).length - 1 : 0)
    setCur(null)
    resetAnim()
  }, [pages, resetAnim, gauss, shortClass, order])

  const nav = useCallback((d: 1 | -1) => {
    if (whole || stepIdx + d < 0 || stepIdx + d >= steps.length) {
      goPage(order[position + d], !whole && d < 0)
    } else {
      setStepIdx(stepIdx + d)
      resetAnim()
    }
  }, [whole, stepIdx, steps, order, position, goPage, resetAnim])

  useEffect(() => {
    function onChange() { setFullscreen(!!document.fullscreenElement) }
    document.addEventListener('fullscreenchange', onChange)
    return () => document.removeEventListener('fullscreenchange', onChange)
  }, [])

  const toggleFs = useCallback(() => {
    setControls('none')
    if (document.fullscreenElement) void document.exitFullscreen()
    else if (fullscreen || !document.fullscreenEnabled) setFullscreen(!fullscreen)
    else document.documentElement.requestFullscreen().catch(() => setFullscreen(true))
  }, [fullscreen])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (document.querySelector('dialog[open]') || noteDraft !== null || e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented) return
      if (activeQuiz) {
        if (e.key === 'Escape') setQuizIdx(null)
        return
      }
      // The magnifier owns Escape until its pan layer is gone. Its listener
      // can be installed after this one when the sheet is enlarged.
      if (e.key === 'Escape' && document.querySelector('[data-slide-pan]')) return
      if (e.target instanceof HTMLElement && e.target.closest('input, textarea, select, [contenteditable]')) {
        if (e.key === 'Escape') e.target.blur()
        // A paused demonstration should resume on P immediately after a
        // drag. The arrow keys still fine-tune a focused range control.
        const keys = e.target.closest('.gt-plot-controls') ? ['a', 'p', 'f', 'm', 'r', 'q', 'pagedown', 'pageup']
          : e.target.closest('.presenter-anim') ? ['p', 'a', 'f'] : []
        if (!keys.includes(e.key.toLowerCase())) return
        e.target.blur()
      }
      if (e.key === ' ' && e.target instanceof HTMLElement && e.target.closest('button, a, summary')) return
      if (gauss && !annotate && gauss.plotShortcut(e)) return
      switch (e.key.toLowerCase()) {
        case 'arrowright': case ' ': nav(1); break
        case 'arrowleft': nav(-1); break
        // Many lecture remotes send PageDown / PageUp rather than arrows.
        case 'pagedown': if (gauss && !e.shiftKey) nav(1); else goPage(order[position + 1]); break
        case 'pageup': if (gauss && !e.shiftKey) nav(-1); else goPage(order[position - 1]); break
        case 'home': goPage(inquiry ? order[0] : 0); break
        case 'end': goPage(inquiry ? order[order.length - 1] : pages.length - 1); break
        case 'p':
          if (demoButton.current) demoButton.current.click()
          else if (hasAnim) toggleAnimation()
          break
        case 'f': toggleFs(); break
        case 'q': if (!annotate && page?.interactions?.length) setQuizIdx(0); break
        case 'a': setAnnotate(v => !v); break
        case 'escape':
          if (annotate) setAnnotate(false)
          else if (!document.fullscreenElement) setFullscreen(false)
          break
        default: return
      }
      e.preventDefault()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [nav, goPage, order, position, pages.length, toggleFs, noteDraft, activeQuiz, page, annotate, hasAnim, toggleAnimation, gauss])

  /* ---------- 批注绘制 ---------- */

  /** 重画当前页全部笔迹（含进行中的一笔） */
  useEffect(() => {
    const c = canvasRef.current
    if (!c || !page) return
    const ctx = c.getContext('2d')
    if (!ctx) return
    ctx.clearRect(0, 0, VIDEO_W, VIDEO_H)
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    const all = [...(ann.strokes[pageKey] ?? []), ...(cur ? [cur] : [])]
    for (const s of all) {
      if (s.pts.length === 0) continue
      ctx.strokeStyle = s.color
      ctx.lineWidth = 7
      ctx.beginPath()
      s.pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)))
      if (s.pts.length === 1) ctx.lineTo(s.pts[0][0] + 0.1, s.pts[0][1] + 0.1)
      ctx.stroke()
    }
  }, [ann, cur, annotate, page, pageKey])

  const toDesign = (e: React.PointerEvent): [number, number] => {
    const r = canvasRef.current!.getBoundingClientRect()
    return [
      ((e.clientX - r.left) / r.width) * VIDEO_W,
      ((e.clientY - r.top) / r.height) * VIDEO_H,
    ]
  }

  function onPointerDown(e: React.PointerEvent) {
    if (!e.isPrimary || e.button !== 0) return
    e.currentTarget.setPointerCapture(e.pointerId)
    setCur({ color: penColor, pts: [toDesign(e)] })
  }
  function onPointerMove(e: React.PointerEvent) {
    if (!e.isPrimary || !cur) return
    const pt = toDesign(e)
    setCur(c => (c ? { ...c, pts: [...c.pts, pt] } : c))
  }
  function onPointerUp() {
    if (!cur || !page) return
    if (cur.pts.length > 0) {
      setAnn(a => ({
        ...a,
        strokes: { ...a.strokes, [pageKey]: [...(a.strokes[pageKey] ?? []), cur] },
      }))
    }
    setCur(null)
  }

  const undoStroke = () =>
    setAnn(a => ({
      ...a,
      strokes: { ...a.strokes, [pageKey]: (a.strokes[pageKey] ?? []).slice(0, -1) },
    }))
  const clearPage = () =>
    setAnn(a => ({ ...a, strokes: { ...a.strokes, [pageKey]: [] } }))
  const addNote = () => setNoteDraft('')
  const saveNote = () => {
    const text = noteDraft?.trim()
    if (text) {
      setAnn(a => ({
        ...a,
        notes: { ...a.notes, [pageKey]: [...(a.notes[pageKey] ?? []), text] },
      }))
    }
    setNoteDraft(null)
  }

  /** 导出批注 JSON：每笔自动标注与哪些页面元素重叠，直接指导后续修改 weblec.json */
  function exportAnnotations() {
    if (!weblec) return
    const out = {
      type: 'slides-annotations',
      course: weblec.title,
      exportedAt: new Date().toISOString(),
      pages: weblec.slides
        .map(p => {
          const k = String(p.id)
          const ss = ann.strokes[k] ?? []
          const ns = ann.notes[k] ?? []
          return {
            page: p.id,
            ...(gauss ? { edition: 'classroom' } : {}),
            heading: gauss?.outlineTitle(p.id - 1) ?? p.heading,
            notes: ns,
            strokes: ss.map(s => {
              const [x0, y0, x1, y1] = strokeBBox(s)
              return {
                color: s.color,
                bbox: [Math.round(x0), Math.round(y0), Math.round(x1), Math.round(y1)],
                overlaps: p.elements
                  .map((el, i) => ({ el, i }))
                  .filter(({ el }) =>
                    x0 < el.x + el.w && x1 > el.x &&
                    y0 < el.y + (el.h ?? 90) && y1 > el.y)
                  .map(({ el, i }) => elLabel(el, i)),
                pts: s.pts.map(([x, y]) => [Math.round(x), Math.round(y)]),
              }
            }),
          }
        })
        .filter(p => p.strokes.length > 0 || p.notes.length > 0),
    }
    const blob = new Blob([JSON.stringify(out, null, 2)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `幻灯片批注-${weblec.title}-${new Date().toISOString().slice(0, 16).replace(/[T:]/g, '-')}.json`
    a.click()
    URL.revokeObjectURL(a.href)
  }

  const logoSrc = window.__WEBLEC_MEDIA__?.['logo.png'] ?? `${COURSE_BASE}logo.png`
  /** 所属目录页（单文件导出时注入；开发服务器下没有则不出按钮） */
  const home = window.__WEBLEC_HOME__
  const pageStrokeCount = (ann.strokes[pageKey] ?? []).length
  const pageNoteCount = (ann.notes[pageKey] ?? []).length

  if (loadFailed) {
    return <main className="presenter-error">
      <h1>这份幻灯片暂时无法打开</h1>
      <button onClick={() => location.reload()}>重新加载</button>
      <a href={home?.href ?? (thermal ? '/?menu=thermodynamics' : '/?menu=physics')}>返回课程目录</a>
    </main>
  }
  if (!weblec || !page) {
    return <div className="chrome flex h-screen items-center justify-center" style={{ color: 'var(--c-faint)' }}>加载中…</div>
  }
  /** 页面版式主题：缺省/未知回落 default（与交互课堂同一套 token） */
  const th = resolveTheme(weblec.theme)

  const lectureUrl = (isSpringFile ? '' : '/') + `?course=${encodeURIComponent(courseId)}&derive=${pageIdx + 1}${weekRoute}`
    + (isSpringPreview ? '&studio=1' : '')
    + ((teachingGauss || hasIllustratedBoard) && gauss ? '&step=' + (atSource ? sourceBlock : gauss.topics[pageIdx].builds[stepIdx][0][0]) : '')
    + (atSource ? '&at=' + requestedReturn : returnAudio)
  const bars = fullscreen && !annotate ? controls : 'both'
  const lastStep = stepIdx === steps.length - 1
  const lastPage = position === order.length - 1
  const animPosition = animT
  // Open the existing frame in the top layer. Remounting it or changing
  // the slide would discard the reference volume and camera position.
  const period = thermal && thermalPeriod(thermal.id, pageIdx + 1)
  const instrument = window.__WEBLEC_LABS__?.units[courseId]
  const labIndex = thermal && page.kind === 'lab' ? page.elements.findIndex(el =>
    el.type === 'html' && el.step <= curStep && !el.timelineSync && !el.msgs) : -1
  function expandExperiment() {
    const dialog = htmlRefs.current.get(labIndex)?.closest('dialog')
    if (dialog && !dialog.open) dialog.showModal()
  }
  function onFigureLoad(i: number, el: WebElement) {
    if (i !== labIndex) return sendHtmlTimeline(i, el)
    // Keyboard events in an iframe don't reach the presenter document.
    const frame = htmlRefs.current.get(i)
    frame?.contentDocument?.addEventListener('keydown', e => {
      if (e.key === 'Escape') frame.closest<HTMLDialogElement>('dialog[open]')?.close()
    }, true)
  }

  return (
    <div className="chrome presenter" data-fullscreen={fullscreen} data-controls={bars} data-pen={annotate}
      data-teaching={universitySlides || inquiry ? 'seminar' : gauss ? 'gauss' : undefined}>
      <header className="presenter-head" inert={!!activeQuiz}>
        {!annotate ? <>
          {!gaussFile && (home || standalone || !window.__WEBLEC__) &&
            <a className="presenter-back" href={home?.href ?? lectureUrl} title={home?.label ?? '在交互课堂打开本页'}>
              <ArrowLeft />{home?.label ?? '交互课堂'}
            </a>}
          <span className="presenter-title">{inquiry ? weblec.title : gauss ? weblec.title.split(' ')[0] + '　授课幻灯片' : weblec.title}</span>
          {instrument && <button type="button" aria-haspopup="dialog" onClick={() => window.__WEBLEC_LABS__?.open(instrument, pageIdx + 1)}>
            {directThermalLab(courseId) ? '3D 实验' : '本章 3D 实验'}
          </button>}
          {!gaussFile && !window.__WEBLEC__ && !fullscreen && <>
            {period && weekRoute && <a href={period.href} title={period.focus}>第 {period.number} 节讲义</a>}
            {thermal && (labIndex >= 0 || directThermalLab(thermal.id)) ? <a href={thermalLabUrl(thermal.id, pageIdx + 1, 'slides') + weekRoute + returnAudio +
              (whole ? '&mode=full' : '&mode=step&step=' + (stepIdx + 1))}>3D 实验</a>
              : thermal ? <a href={thermal.selfCheckUrl + '&page=' + (pageIdx + 1) + weekRoute}>随堂自测</a>
              : inquiry ? <a href="/?menu=special">专题目录</a>
              : <a href={`/classroom/?lesson=${encodeURIComponent(courseId)}`}>作业</a>}
            <CourseAccount className="presenter-account" />
          </>}
          {gauss && <gauss.Experiment key={pageIdx} page={pageIdx + 1} selection={plotSelection} buttonRef={demoButton} />}
          {zoom.button}
          {labIndex >= 0 && <button type="button" className="presenter-primary lecture-lab-open"
            aria-haspopup="dialog" onClick={expandExperiment}>放大实验</button>}
          {modern && !inquiry && <PageQuestion key={pageKey} courseId={courseId} page={page} folio={shortClass ? position + 1 : undefined}
            initial={Math.max(0, page.studyPrompts?.findIndex(q=>q.start===curStep) ?? 0)} />}
          {page.interactions?.map((_, i) => (
            <button key={i} data-teaching-check={universitySlides || inquiry || undefined}
              data-inquiry-number={inquiry && page.interactions!.length>1?i+1:undefined}
              aria-label={inquiry && page.interactions!.length>1?'互动题 '+(i+1):undefined}
              onClick={() => setQuizIdx(i)} className="presenter-primary" title="打开随堂互动题（Q）">
              互动题{page.interactions!.length > 1 ? ` ${i + 1}` : ''}
            </button>
          ))}
          <button onClick={() => setAnnotate(true)} title="批注（A）" aria-label="批注">
            <PenLine /><span className="presenter-wide">批注{pageStrokeCount > 0 && ` · ${pageStrokeCount}`}</span>
          </button>
        </> : <>
          <div className="presenter-pens">
            {PEN_COLORS.map((c, i) => <button
              key={c} aria-label={['红笔', '蓝笔', '黑笔'][i]} aria-pressed={penColor === c}
              onClick={() => setPenColor(c)}>
              <i style={{ color: c }} />
            </button>)}
          </div>
          <button onClick={undoStroke} disabled={!pageStrokeCount} aria-label="撤销" title="撤销">
            <Undo2 /><span className="presenter-wide">撤销</span>
          </button>
          <button onClick={clearPage} disabled={!pageStrokeCount}>清除本页</button>
          <button onClick={addNote}>备注{pageNoteCount > 0 && ` (${pageNoteCount})`}</button>
          <button onClick={exportAnnotations} className="presenter-export">导出批注</button>
          <button onClick={() => setAnnotate(false)} title="退出批注（A / Esc）" aria-label="退出批注">
            <X /><span className="presenter-wide">退出批注</span>
          </button>
        </>}
        {gauss && <gauss.Speaker page={pageIdx} build={curStep} order={order} whole={whole}
          locked={!!activeQuiz || annotate || !!zoom.transform} navigate={nav} jump={goPage} plotRef={setPlotTarget} />}
        <button className="presenter-fs" onClick={toggleFs} title={fullscreen ? '退出全屏（F）' : '全屏（F） · 移到屏幕上沿或下沿显示工具'}
          aria-label={fullscreen ? '退出全屏' : '全屏'}>
          {fullscreen ? <Minimize /> : <Maximize />}
        </button>
      </header>

      <main ref={classroomSheet ? mountProjection : viewport} className="presenter-view" aria-label={`第 ${position + 1} 页 ${gauss?.outlineTitle(pageIdx) ?? page.heading}`}
        onPointerDownCapture={e => {
          // A slider drag may end outside the control that began the gesture.
          ignoreSlideClick.current = (bars === 'none' && e.pointerType === 'touch') ||
            !!(e.target as HTMLElement).closest('.gt-moving-art, .gt-plot-controls')
        }}
        onClick={e => {
          if (ignoreSlideClick.current) return
          if ((e.target as HTMLElement).closest('button, a, input, select, textarea, [contenteditable], dialog.lecture-experiment, .gt-moving-art, .gt-plot-controls')) return
          if (!annotate && !activeQuiz) nav(1)
        }}
        onContextMenu={e => {
          e.preventDefault()
          if ((e.target as HTMLElement).closest('dialog.lecture-experiment, .gt-moving-art, .gt-plot-controls')) return
          if (!annotate && !activeQuiz) nav(-1)
        }}>
        {/* 缩放后的可视框 */}
        <div
          className="presenter-sheet"
          style={{ width: VIDEO_W * scale, height: sheetHeight * scale, overflow: 'hidden' }}
        >
          {/* 1920×1080 设计坐标舞台 */}
          <div
            className={modern ? (tall ? 'lecture-paper paper-tall' : 'lecture-paper') : undefined}
            style={{
              position: 'absolute', width: VIDEO_W, height: sheetHeight,
              transform: `scale(${scale})` + zoom.transform, transformOrigin: 'top left',
              color: '#111', background: th.background, overflow: 'hidden',
              transition: 'background .6s ease',
            }}
          >
            {gauss ? <gauss.Sheet key={pageIdx} folio={position + 1} page={pageIdx + 1} build={curStep}
              plotTarget={plotTarget} selection={plotSelection} animate={!whole && !showInk} tall={tall} whole={whole}
              blocked={annotate || !!activeQuiz || !!zoom.transform} /> : <>
            {modern ? <LecturePaper courseId={courseId} lecture={weblec} index={pageIdx} /> : <>
              <img src={logoSrc} alt="" style={{
                ...th.logoStyle,
                height: 116 * (weblec.logoScale ?? 1), width: 270 * (weblec.logoScale ?? 1),
                objectFit: 'contain',
              }} />
              {th.navStyle && (
                <div style={th.navStyle}>
                  <span style={th.navText}>{weblec.nav}</span>
                  <div style={th.navBar} />
                </div>
              )}
              {th.headerRule && <div style={th.headerRule} />}
              {th.bottomLine && (
                <div style={{
                  position: 'absolute', left: 700, right: 700, bottom: 18, height: 3,
                  background: 'linear-gradient(90deg, transparent, #0000CD, transparent)',
                }} />
              )}
              <div style={{
                position: 'absolute', left: 0, right: 0, bottom: 26, textAlign: 'center',
                zIndex: 20, pointerEvents: 'none', ...th.footerText,
              }}>
                <span style={th.footerPill ?? undefined}>{weblec.footer}</span>
              </div>
              {!(th.pageNumSkipFirst && page.id === 1) && (
                <div style={{
                  position: 'absolute', right: 40, bottom: 22,
                  zIndex: 20, pointerEvents: 'none',
                  ...th.pageNumText, ...(th.pageNumPill ?? {}),
                }}>{page.id}</div>
              )}

              {/* 标题竖条：与交互课堂同一套主题 token */}
              {th.titleAccent && page.id !== 1 && (
                <div style={{
                  position: 'absolute', left: 146, top: 152,
                  width: th.titleAccent.width ?? 7, height: 58,
                  background: th.titleAccent.color, borderRadius: 4,
                }} />
              )}

            </>}

            {/* A fresh page replaces the old one immediately, without two sets of equations overlapping. */}
            {!cover && <div key={page.id} className="wl-page-in" style={{ position: 'absolute', inset: 0 }}>
              {items?.map((el, i) =>
                el.step <= curStep
                  ? <div key={`${page.id}-${i}`} className="wl-in" data-elidx={i}><Element el={el} t={el.type === 'diagram' ? animT : 0} theme={th}
                      iframeRef={node => { if (node) htmlRefs.current.set(i, node); else htmlRefs.current.delete(i) }}
                      experimentReturnLabel={i === labIndex ? '返回幻灯片' : undefined}
                      onIframeLoad={() => onFigureLoad(i, el)} /></div>
                  : null,
              )}
            </div>}

            {proof}
            </>}
            {/* 批注画布：覆盖整页，设计坐标 1920×1080 */}
            {(annotate || showInk) && (
              <canvas
                ref={canvasRef}
                width={VIDEO_W}
                height={VIDEO_H}
                style={{
                  position: 'absolute', inset: 0, width: VIDEO_W, height: VIDEO_H,
                  zIndex: 30, touchAction: 'none', pointerEvents: annotate ? 'auto' : 'none',
                }}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={e => { if (e.isPrimary) onPointerUp() }}
                onPointerCancel={() => setCur(null)}
              />
            )}
          </div>
          {zoom.layer}
        </div>

      </main>

      {!gauss && modern && !cover && !annotate && !fullscreen && <SlideReading key={pageKey + String(whole)} page={page} step={curStep} />}
      {transcript && !fullscreen &&
        <details key={pageKey} className="presenter-transcript">
          <summary>本页讲稿 · {gauss?.outlineTitle(pageIdx) ?? page.heading}</summary>
          <p dangerouslySetInnerHTML={{ __html: transcript }} />
        </details>}

      <footer className="presenter-tools" inert={!!activeQuiz}>
        {hasAnim && !annotate && (
          <div className="presenter-anim" role="group" aria-label="图示动画">
            <button onClick={toggleAnimation} title="暂停或继续图示动画（P）" aria-label={animRun ? '暂停动画' : '继续动画'}>
              {animRun ? <Pause /> : <Play />}<span>{animRun ? '暂停动画' : '继续动画'}</span>
            </button>
            <input type="range" aria-label="图示动画进度" min={0} max={animRange} step={0.05}
              value={animPosition} onChange={e => scrubAnim(Number(e.target.value))}
              title="拖动可定格到任意瞬间" />
            <output>{animPosition.toFixed(Number.isInteger(animPosition * 10) || animRun ? 1 : 2)} s</output>
            <button onClick={resetAnim} title="动画回到起点" aria-label="动画回到起点"><RotateCcw /></button>
          </div>
        )}
        <nav className="presenter-nav" aria-label="幻灯片控制">
          {gauss && <label className="presenter-jump gt-route" title="选择授课顺序">
            <span>{shortClass ? inquiry ? thermal ? '课内探究' : '20 分钟' : '45 分钟' : '完整课件'}</span><ChevronDown />
            <select aria-label="授课顺序" value={shortClass ? '45' : 'all'}
              onChange={e => {
                const shorter = e.currentTarget.value === '45'
                if (inquiry) {
                  const target = new URL(location.href)
                  if (shorter) target.searchParams.set('segment', '1')
                  else target.searchParams.delete('segment')
                  for (const k of ['at','step','fromBlock','frame']) target.searchParams.delete(k)
                  target.searchParams.set('mode', 'step')
                  target.searchParams.set('page', String(shorter ? 1 : pageIdx + 1))
                  location.assign(target)
                  return
                }
                if (shorter && !gauss.shortOrder.includes(pageIdx)) goPage(0)
                setShortClass(shorter)
                e.currentTarget.blur()
              }}>
              <option value="all">完整课件（{pages.length} 页）</option>
              <option value="45">{inquiry ? thermal ? '课内探究' : '20 分钟专题' : '45 分钟课堂'}（{gauss.shortOrder.length} 页）</option>
            </select>
          </label>}
          <div className="presenter-pages">
            <button onClick={() => goPage(order[position - 1])} disabled={!position} aria-label="上一页" title={gauss ? '上一页（Shift + PgUp）' : '上一页（PgUp）'}>
              <ChevronsLeft /><span className="presenter-wide">上一页</span>
            </button>
            <label className="presenter-jump" title="按标题跳转到指定页">
              <span>{shortClass ? position + 1 : pageIdx + 1} / {order.length} 页</span><ChevronDown />
              <select aria-label="跳转到指定页" value={pageIdx}
                onChange={e => { goPage(Number(e.currentTarget.value)); e.currentTarget.blur() }}>
                {order.map((i, n) => <option key={i} value={i}>
                  {n + 1} · {gauss?.outlineTitle(i) ?? stripMath(pages[i].heading)}{pages[i].interactions?.length ? ' · 互动题' : ''}
                </option>)}
              </select>
            </label>
            <button onClick={() => goPage(order[position + 1])} disabled={lastPage} aria-label="下一页" title={gauss ? '下一页（Shift + PgDn）' : '下一页（PgDn）'}>
              <span className="presenter-wide">下一页</span><ChevronsRight />
            </button>
          </div>
          <div className="presenter-mode" role="group" aria-label="展示方式">
            <button aria-pressed={!whole} onClick={() => setWhole(false)} title="逐步展示">分步</button>
            <button aria-pressed={whole} onClick={() => setWhole(true)} title="本页及后续页面直接展示所有步骤">整页</button>
          </div>
          {!whole && <div className="presenter-steps">
            <button onClick={() => nav(-1)} disabled={!pageIdx && !stepIdx} title="上一步（← 或右键）" aria-label="上一步">
              <ChevronLeft /><span className="presenter-wide">上一步</span>
            </button>
            <span aria-live="polite">{stepIdx + 1} / {steps.length} 步</span>
            <button onClick={() => nav(1)} className="presenter-primary" disabled={lastPage && lastStep}
              title="下一步，步尽翻页（→ 或空格或单击画面）" aria-label="下一步">
              <span className="presenter-wide">下一步</span><ChevronRight />
            </button>
          </div>}
        </nav>
      </footer>

      {activeQuiz && (
        <div onClick={e => e.stopPropagation()} onContextMenu={e => { e.preventDefault(); e.stopPropagation() }}>
          {inquiry ? <div className="iq-question" role="dialog" aria-modal="true" aria-label="课堂提问">
            <section>
              <h2 dangerouslySetInnerHTML={{__html:renderMath(activeQuiz.q)}}/>
              {activeQuiz.options?.map((o,i)=><p key={i}><b>{'ABCDEFG'[i]}</b>
                <span dangerouslySetInnerHTML={{__html:renderMath(o)}}/></p>)}
              <button type="button" autoFocus onClick={()=>setQuizIdx(null)}>返回放映</button>
            </section>
          </div> : <QuizCard key={`${pageKey}-${quizIdx}`} quiz={activeQuiz}
            largeDisplay={modern || !!weblec?.projectedSubtitles}
            skipLabel="关闭题目" continueLabel="返回幻灯片" onContinue={() => setQuizIdx(null)} />}
        </div>
      )}

      {/* HTML dialog remains inspectable when the host suppresses window.prompt. */}
      <dialog ref={noteDialogRef}
        aria-labelledby="slide-note-title"
        onCancel={e => { e.preventDefault(); setNoteDraft(null) }}
        onClick={e => e.stopPropagation()}
        onContextMenu={e => e.stopPropagation()}
        style={{ width: 'min(560px,92vw)', borderRadius: 12, padding: 24, color: '#273d3a', background: '#fdfdf9', border: '1px solid #d8dcd0' }}>
        <form onSubmit={e => { e.preventDefault(); saveNote() }}>
          <h2 id="slide-note-title" style={{ fontSize: 20, fontWeight: 700, marginBottom: 12 }}>第 {shortClass ? position + 1 : page.id} 页备注</h2>
          {(ann.notes[pageKey] ?? []).map((text, index) =>
            <p className="presenter-note" key={index}>{text}</p>)}
          <label htmlFor="slide-note-text" style={{ display: 'block', marginBottom: 8 }}>备注文字（随批注导出）</label>
          <textarea id="slide-note-text" autoFocus value={noteDraft ?? ''}
            onChange={e => setNoteDraft(e.target.value)}
            style={{ width: '100%', minHeight: 120, border: '1px solid #d8dcd0', borderRadius: 6, padding: 8, fontSize: 16, userSelect: 'text' }} />
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 12 }}>
            <button type="button" onClick={() => setNoteDraft(null)} style={{ padding: '8px 16px' }}>取消</button>
            <button type="submit" style={{ padding: '8px 16px', borderRadius: 6, background: '#47675b', color: '#faf8e9' }}>保存备注</button>
          </div>
        </form>
      </dialog>

    </div>
  )
}
