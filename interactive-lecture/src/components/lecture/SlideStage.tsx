import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { RefObject } from 'react'
import katex from 'katex'
import DIAGRAMS from './diagrams'
import RatePill from './RatePill'
import Teacher from './Teacher'
import { renderMath, stripMath, VIDEO_H, VIDEO_W } from '@/lib/lecture'
import { resolveTheme } from '@/lib/theme'
import type { PageTheme } from '@/lib/theme'
import type { Bullet, LaserTarget, Pose, Slide } from '@/lib/lecture'
import type { WebElement, WebLec, WebPage } from '@/lib/weblec'
import { COURSE_BASE } from '@/lib/course'

interface Props {
  mediaRef: RefObject<HTMLAudioElement | null>
  /** Quiz cards lock playback and navigation until the learner continues. */
  playbackLocked?: boolean
  weblec: WebLec | null
  curPage: WebPage | null
  t: number
  onTimeUpdate: (t: number) => void
  laserTarget: LaserTarget | null
  /** 当前页生效中的红线（bullet 下标 + 截止时刻） */
  underlines: { i: number; until: number }[]
  onOpenBullet: (slide: Slide, bullet: Bullet, idx: number) => void
  rate: number
  onRateChange: (r: number) => void
  shownPose: Pose
  character: string
  characterName: string
  charactersSwitchable: boolean
  onSwitchCharacter: () => void
  /** 全屏页码入口可退出放映并打开本节目录。 */
  onToggleNav?: () => void
}

/** 把 #RRGGBB 向白色混 t（0=原色，1=纯白）：用于把提示框的浓底色压淡 */
function tint(hex: string, t: number): string {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim())
  if (!m) return hex
  const n = parseInt(m[1], 16)
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255]
    .map(v => Math.round(v + (255 - v) * t))
  return `#${ch.map(v => v.toString(16).padStart(2, '0')).join('')}`
}

function fmt(s: number) {
  const m = Math.floor(s / 60)
  return `${m}:${String(Math.floor(s % 60)).padStart(2, '0')}`
}

/** 实测元素内容的墨迹边框盒（屏幕 px）。三部分并集：
    1) 逐文本节点的 Range（必须按文本节点走：「文字+行内公式」混排的 run span
       因为有子元素（.katex）不是叶子，只看叶子 span 会把裸文本节点丢掉导致虚窄；
       .katex-mathml 是屏幕阅读器用的隐藏 MathML 源文本，跳过）；
    2) 无文本但有面积的 span——KaTeX 用 CSS 画的分式线/根号线/上划线；
    3) 内嵌 SVG（如 \\vec 箭头）。
    不取 .katex-display 边框盒（带 1em 外边距，用于重叠判定会虚报相撞）。 */
export function measureContentRect(outer: Element) {
  let l = Infinity, t = Infinity, r = -Infinity, b = -Infinity
  const add = (rc: DOMRect) => {
    l = Math.min(l, rc.left); t = Math.min(t, rc.top)
    r = Math.max(r, rc.right); b = Math.max(b, rc.bottom)
  }
  const walker = document.createTreeWalker(outer, NodeFilter.SHOW_TEXT)
  let node: Node | null
  while ((node = walker.nextNode())) {
    if (!node.textContent || !node.textContent.trim()) continue
    if ((node as Text).parentElement?.closest('.katex-mathml')) continue
    const range = document.createRange()
    range.selectNodeContents(node)
    const rc = range.getBoundingClientRect()
    if (rc.width < 0.5 && rc.height < 0.5) continue
    add(rc)
  }
  outer.querySelectorAll('span').forEach(s => {
    if ((s.textContent ?? '').trim()) return
    if (s.classList.contains('strut') || s.classList.contains('pstrut')) return  // KaTeX 撑行杆不是墨迹
    const rc = s.getBoundingClientRect()
    if (rc.width >= 0.5 && rc.height >= 0.5) add(rc)
  })
  outer.querySelectorAll('svg').forEach(g => add(g.getBoundingClientRect()))
  if (r <= l) {
    const range = document.createRange()
    range.selectNodeContents(outer)
    add(range.getBoundingClientRect())
  }
  if (r <= l) return null
  return { left: l, top: t, right: r, bottom: b, width: r - l, height: b - t }
}

type VideoClock = { time: number; playing: boolean; rate: number; readTime?: () => number }

/** Opt-in audio clock. Independent component keeps Element hooks unconditional. */
function SyncedVideo({ src, clock }: { src: string; clock: VideoClock }) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const sync = useCallback(() => {
    const video = videoRef.current
    if (!video) return
    const playbackRate = Number.isFinite(clock.rate) && clock.rate > 0 ? clock.rate : 1
    video.playbackRate = playbackRate
    if (!Number.isFinite(video.duration) || video.duration <= 0) {
      video.pause()
      return
    }
    const liveTime = clock.readTime?.() ?? clock.time
    const time = Number.isFinite(liveTime) ? Math.max(0, liveTime) : 0
    const target = time % video.duration
    const delta = Math.abs(video.currentTime - target)
    const drift = Math.min(delta, Math.abs(video.duration - delta))
    // Use wall-clock tolerance at higher rates and let an in-flight seek finish.
    if (!clock.playing || (!video.seeking && drift > 0.12 * playbackRate)) video.currentTime = target
    if (clock.playing) void video.play().catch(() => {})
    else video.pause()
  }, [clock.time, clock.playing, clock.rate, clock.readTime])
  useEffect(sync, [sync, src])
  useEffect(() => {
    const video = videoRef.current
    return () => video?.pause()
  }, [src])
  return <video ref={videoRef} src={src} muted loop playsInline onLoadedMetadata={sync}
    style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 8 }} />
}

/** 单个元素渲染（SlidesOnly 静态导出也复用） */
export function Element({ el, t, iframeRef, onIframeLoad, videoClock, theme }: {
  el: WebElement; t: number
  /** html 元素用：iframe 引用回调与加载完成回调（步进消息补发兜底） */
  iframeRef?: (node: HTMLIFrameElement | null) => void
  onIframeLoad?: () => void
  videoClock?: VideoClock
  /** 主题（色彩/图版/提示框风格）；缺省时按老课件的硬边样式渲染 */
  theme?: PageTheme
}) {
  const base: React.CSSProperties = {
    position: 'absolute', left: el.x, top: el.y, width: el.w,
    height: el.h, display: 'flex', flexDirection: 'column',
    justifyContent: el.valign === 'top' ? 'flex-start' : 'center',
    alignItems: el.align === 'center' ? 'center' : 'flex-start',
  }
  if (el.type === 'diagram') {
    const D = DIAGRAMS[el.name ?? '']
    if (!D) return null
    /** 图版：盒子尺寸不变（不重排、不缩放），只加底色与细边，让插图从纸面里「托」出来 */
    const plate: React.CSSProperties = theme?.diagramCard ? {
      background: 'linear-gradient(180deg, #FCFDFF 0%, #F5F8FD 100%)',
      border: '1px solid #E2EAF4',
      borderRadius: 16,
      boxShadow: '0 8px 22px rgba(23,54,98,0.055)',
      boxSizing: 'border-box',
    } : {}
    return <div style={{ ...base, ...plate }}><D t={t} /></div>
  }
  if (el.type === 'img') {
    return (
      <div style={base}>
        <img src={el.src?.startsWith('data:') ? el.src : `${COURSE_BASE}${el.src}`}
          style={{ width: '100%', height: '100%', objectFit: el.fit ?? 'contain', objectPosition: el.objectPosition ?? 'center' }} alt="" />
      </div>
    )
  }
  if (el.type === 'video') {
    if (el.timelineSync && videoClock) return <div style={base}><SyncedVideo src={`${COURSE_BASE}${el.src}`} clock={videoClock} /></div>
    /** 嵌入短视频：静音自动循环，cover 充满；muted 无自动播放限制，随 step 挂载即播 */
    return (
      <div style={base}>
        <video src={`${COURSE_BASE}${el.src}`} autoPlay muted loop playsInline
          style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 8 }} />
      </div>
    )
  }
  if (el.type === 'html') {
    /** 嵌入交互模拟页（iframe 自带事件边界，内部拖拽/缩放不会触发播放器手势） */
    return (
      <div style={base}>
        <iframe ref={iframeRef} onLoad={onIframeLoad}
          src={el.srcDoc ? undefined : `${COURSE_BASE}${el.src}`} srcDoc={el.srcDoc}
          loading="lazy" allowFullScreen title={el.label ?? '交互模拟'}
          style={{ width: '100%', height: '100%', border: 'none', borderRadius: 12, background: '#fff' }} />
      </div>
    )
  }
  if (el.type === 'table') {
    const cols = el.rows?.[0]?.length ?? 1
    const soft = theme?.softBox
    return (
      <div style={{
        ...base, display: 'grid', gridTemplateColumns: `repeat(${cols}, 1fr)`,
        borderRadius: soft ? 12 : undefined,
        overflow: soft ? 'hidden' : undefined,
        border: soft ? '1px solid rgba(80,110,150,0.20)' : undefined,
      }}>
        {el.rows?.flat().map((c, i) => {
          const head = soft && Math.floor(i / cols) === 0
          return (
            <div key={i} style={{
              background: soft ? tint(el.fill ?? '#FFFFFF', head ? 0.18 : 0.55) : el.fill,
              border: soft ? '1px solid rgba(80,110,150,0.14)' : '2px solid #4472C4',
              height: el.rowh, display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: el.size, fontFamily: 'SimSun, serif', margin: soft ? 0 : -1,
              fontWeight: head ? 700 : undefined,
              color: soft ? '#1D2B3A' : undefined,
              padding: soft ? '0 10px' : undefined,
            }}>{c}</div>
          )
        })}
      </div>
    )
  }
  const inner = el.tex != null
    ? <span style={{ fontSize: el.size, color: el.color }}
        dangerouslySetInnerHTML={{ __html: katex.renderToString(el.tex, { throwOnError: false, displayMode: true }) }} />
    : (el.paras ?? []).map((p, pi) => (
        <div key={pi} style={{ textAlign: el.align === 'center' ? 'center' : 'left', width: '100%' }}>
          {p.map((r, ri) => (
            <span key={ri} style={{
              fontSize: r.size ?? 40, color: r.color ?? '#111',
              fontWeight: r.b ? 'bold' : 'normal',
              fontFamily: r.font ?? 'SimSun, "Times New Roman", serif', lineHeight: 1.4,
            }} dangerouslySetInnerHTML={{ __html: renderMath(r.t) }} />
          ))}
        </div>
      ))
  if (el.type === 'box') {
    /** 软化：底色混白、边框收细、加圆角——只改「观感」，盒子位置与高度一点不动 */
    const soft = theme?.softBox
    return (
      <div style={{
        ...base, height: 'auto', minHeight: el.h,
        background: soft ? tint(el.fill ?? '#FFFFFF', 0.42) : el.fill,
        border: soft ? `1.5px solid ${tint(el.line ?? '#4472C4', 0.42)}` : `${el.lw ?? 3}px solid ${el.line}`,
        borderRadius: soft ? 14 : (el.radius ?? 0),
        padding: soft ? '12px 26px' : (el.pad ?? '8px 20px'),
        alignItems: el.align === 'left' ? 'flex-start' : 'center',
      }}>{inner}</div>
    )
  }
  return <div style={base}>{inner}</div>
}

/** 网页版课件舞台：HTML 幻灯片 + 音频时钟 + 步进揭示 + 激光/红线/热点 + 授课键盘控制 */
export default function SlideStage({
  mediaRef, weblec, curPage, t, onTimeUpdate, laserTarget, underlines, onOpenBullet,
  rate, onRateChange, shownPose, character, characterName, charactersSwitchable, onSwitchCharacter,
  onToggleNav, playbackLocked = false,
}: Props) {
  const stageRef = useRef<HTMLDivElement>(null)
  const innerRef = useRef<HTMLDivElement>(null)
  const [fs, setFs] = useState(false)
  const [blackout, setBlackout] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [scale, setScale] = useState(0.5)
  const [narrowCaption, setNarrowCaption] = useState(() => window.innerWidth < 900)
  const showProjectedSubtitles = fs && !!weblec?.projectedSubtitles
  const fullscreenFooterHeight = showProjectedSubtitles ? narrowCaption ? 180 : 140 : 64
  const fullscreenStageWidth = `min(100vw, calc((100vh - ${fullscreenFooterHeight}px) * 16 / 9))`
  const projectedSubtitle = showProjectedSubtitles
    ? weblec?.subtitles.find(sub => t >= sub.start && t < sub.end) : null

  /** 逐帧时钟：播放中由 rAF 直接读音频 currentTime 回传。
      audio 的 timeupdate 只有约 4Hz，动画会一格一格地跳；这里补到逐帧，
      而 t 依旧是**配音时钟本身**——暂停、倍速、拖拽进度全部保持严格同步，
      所以图示动画的相位一律由 t 推导即可正确走位。 */
  useEffect(() => {
    if (!playing) return
    let id = requestAnimationFrame(function tick() {
      const a = mediaRef.current
      if (a && !a.paused && !a.seeking) onTimeUpdate(a.currentTime)
      id = requestAnimationFrame(tick)
    })
    return () => cancelAnimationFrame(id)
  }, [playing, onTimeUpdate, mediaRef])

  useEffect(() => {
    if (!fs || !weblec?.projectedSubtitles) return
    const updateCaptionWidth = () => setNarrowCaption(window.innerWidth < 900)
    updateCaptionWidth()
    window.addEventListener('resize', updateCaptionWidth)
    return () => window.removeEventListener('resize', updateCaptionWidth)
  }, [fs, weblec?.projectedSubtitles])

  /** 全屏圆钮：鼠标在舞台上活动时显示，空闲 3s 自动收起（不挡页码/画面） */
  const [fsBtnOn, setFsBtnOn] = useState(true)
  const fsBtnTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const pokeFsBtn = useCallback(() => {
    setFsBtnOn(true)
    if (fsBtnTimer.current) clearTimeout(fsBtnTimer.current)
    fsBtnTimer.current = setTimeout(() => setFsBtnOn(false), 3000)
  }, [])
  useEffect(() => {
    pokeFsBtn()
    return () => { if (fsBtnTimer.current) clearTimeout(fsBtnTimer.current) }
  }, [pokeFsBtn])

  /** 整体容器全屏（小人/激光点/倍速条在全屏时仍然可见） */
  function toggleFs() {
    if (document.fullscreenElement) document.exitFullscreen()
    else stageRef.current?.requestFullscreen()
  }
  useEffect(() => {
    const onFs = () => setFs(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', onFs)
    return () => document.removeEventListener('fullscreenchange', onFs)
  }, [])

  /** 幻灯片缩放：1920×1080 设计坐标 → 容器宽度 */
  useEffect(() => {
    const el = innerRef.current
    if (!el) return
    const ro = new ResizeObserver(() => setScale(el.clientWidth / VIDEO_W))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  /** 当前步序：最后一个揭示时刻 ≤ t 的步 */
  const curStep = useMemo(() => {
    if (!curPage) return 0
    let s = 0
    for (const [k, v] of Object.entries(curPage.stepTimes)) {
      if (t >= v - 0.05 && +k > s) s = +k
    }
    return s
  }, [curPage, t])

  /** 换页交叉淡化：旧页的静态元素（文字/公式/盒子/图/表）以快照形式保留一层
      淡出（约 0.45s），新页整层淡入，替代原来的瞬间切换。
      video/html 媒体元素不进快照——重挂载会重启媒体/模拟，直接随旧页消失。 */
  const [leaving, setLeaving] = useState<{ page: WebPage; seq: number } | null>(null)
  const prevPageRef = useRef<WebPage | null>(null)
  const leaveSeq = useRef(0)
  useEffect(() => {
    const prev = prevPageRef.current
    prevPageRef.current = curPage
    if (!prev || !curPage || prev.id === curPage.id) return
    const seq = ++leaveSeq.current
    setLeaving({ page: prev, seq })
    const id = setTimeout(() => setLeaving(l => (l?.seq === seq ? null : l)), 480)
    return () => clearTimeout(id)
  }, [curPage])

  /** html 元素的步进消息：步 reveal 时向 iframe postMessage({type})。
      已发集合按「页:元素:步」记账，换页清空；seek 回退到该步之前则销账，
      重放到该步会再发一次（模拟侧自行处理重复演示）。 */
  const htmlRefs = useRef(new Map<number, HTMLIFrameElement>())
  const firedMsgs = useRef(new Set<string>())
  useEffect(() => { firedMsgs.current.clear() }, [curPage?.id])
  useEffect(() => {
    if (!curPage) return
    curPage.elements.forEach((el, i) => {
      if (el.type !== 'html' || !el.msgs || el.timelineSync) return
      for (const [k, msg] of Object.entries(el.msgs)) {
        const key = `${curPage.id}:${i}:${k}`
        if (curStep >= +k) {
          if (firedMsgs.current.has(key)) continue
          firedMsgs.current.add(key)
          htmlRefs.current.get(i)?.contentWindow?.postMessage({ type: msg }, '*')
        } else {
          firedMsgs.current.delete(key)
        }
      }
    })
  }, [curPage, curStep])
  /** A course must opt in. Older iframe message behavior is unchanged. */
  function sendHtmlTimeline(elIdx: number, el: WebElement) {
    if (el.type !== 'html' || !el.timelineSync || !curPage) return
    htmlRefs.current.get(elIdx)?.contentWindow?.postMessage({
      type: 'lecture-state', mode: 'interactive', pageId: curPage.id,
      pageTime: Math.max(0, t - curPage.t_start), step: curStep, playing,
      steps: Object.fromEntries(Object.entries(curPage.stepTimes)
        .map(([k, v]) => [k, v - curPage.t_start])),
    }, window.location.origin)
  }
  useEffect(() => {
    curPage?.elements.forEach((el, i) => sendHtmlTimeline(i, el))
  }, [curPage, curStep, t, playing])

  /** iframe 加载完成兜底：补发当前已 reveal 步的消息（懒加载晚于步进的场景） */
  function flushHtmlMsgs(elIdx: number, el: WebElement) {
    if (el.type !== 'html') return
    sendHtmlTimeline(elIdx, el)
    if (!el.msgs || el.timelineSync) return
    const win = htmlRefs.current.get(elIdx)?.contentWindow
    if (!win) return
    for (const [k, msg] of Object.entries(el.msgs)) {
      if (curStep >= +k) win.postMessage({ type: msg }, '*')
    }
  }

  /** 文本/公式实测内容宽度（设计坐标）：热区/红线/激光按真实内容画，
      忽略 author 里拍的宽盒子；box/图/表保持声明尺寸（边框本身就是视觉边界） */
  const [fit, setFit] = useState<Record<number, { x: number; w: number }>>({})
  useEffect(() => {
    const host = innerRef.current
    if (!host || !curPage) { setFit({}); return }
    const design = host.querySelector('.aspect-video > div')
    if (!design) return
    const dr = design.getBoundingClientRect()
    const sc = dr.width / VIDEO_W
    if (!sc) return
    const next: Record<number, { x: number; w: number }> = {}
    curPage.elements.forEach((el, i) => {
      if (el.step > curStep) return
      if (el.type !== 'text' && el.type !== 'tex') return
      const outer = design.querySelector(`[data-elidx="${i}"]`)?.firstElementChild
      if (!outer) return
      const rc = measureContentRect(outer)
      if (!rc || rc.width < 4) return
      next[i] = { x: Math.round((rc.left - dr.left) / sc), w: Math.round(rc.width / sc) }
    })
    setFit(next)
  }, [curPage, curStep, scale])

  /** 元素的显示几何：文本/公式用实测宽度，其余用声明宽度 */
  function geoOf(elIdx: number, el: { x: number; w: number }) {
    const f = fit[elIdx]
    return f ? { x: f.x, w: f.w } : { x: el.x, w: el.w }
  }

  const pages = weblec?.slides ?? []
  const pageIdx = curPage ? pages.findIndex(p => p.id === curPage.id) : -1
  /** 页面版式主题：缺省/未知回落 default（第九章逐像素不变） */
  const th = resolveTheme(weblec?.theme)

  /** 分段导航：slides 带 sections 时，页码按钮改为显示当前所在大段（如「02 · 角动量守恒定律」），
      否则保持「页/总数 短名」逐页行为 */
  const sections = weblec?.sections?.length ? weblec.sections : null
  const curSectionIdx = sections && curPage
    ? sections.reduce((acc, s, i) => (s.page <= curPage.id ? i : acc), -1)
    : -1
  const curSection = sections && curSectionIdx >= 0 ? sections[curSectionIdx] : null
  function seekTo(time: number, autoplay = false) {
    if (playbackLocked) return
    const a = mediaRef.current
    if (!a) return
    a.currentTime = time
    if (autoplay) a.play()
  }
  function goPage(d: number) {
    const p = pages[pageIdx + d]
    if (p) {
      if (playbackLocked && mediaRef.current) {
        mediaRef.current.pause()
        mediaRef.current.currentTime = p.t_start + 0.01
        onTimeUpdate(p.t_start + 0.01)
      } else seekTo(p.t_start + 0.01, playing)
    }
  }
  /** 暂停时 ←/→ 按步进翻（翻页笔逻辑），播放时按页跳 */
  function stepNav(d: number) {
    if (!curPage) return
    if (playing) { goPage(d); return }
    const sts = Object.values(curPage.stepTimes).sort((a, b) => a - b)
    if (d > 0) {
      const nx = sts.find(s => s > t + 0.1)
      if (nx != null) seekTo(nx + 0.01)
      else goPage(1)
    } else {
      const pv = [...sts].reverse().find(s => s < t - 1.2)
      if (pv != null) seekTo(pv + 0.01)
      else if (t - curPage.t_start > 1.5) seekTo(curPage.t_start + 0.01)
      else goPage(-1)
    }
  }
  function togglePlay() {
    if (playbackLocked) return
    const a = mediaRef.current
    if (!a) return
    if (a.paused) a.play(); else a.pause()
  }

  /** 授课模式键盘控制：空格播放/暂停，←→翻页/步进，B 黑屏，F 全屏 */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName
      const space = e.code === 'Space' || e.key === ' '
      if (tag === 'INPUT' || tag === 'TEXTAREA' || space && tag === 'BUTTON') return
      if (playbackLocked && (space || e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { e.preventDefault(); return }
      if (space) { e.preventDefault(); togglePlay() }
      else if (e.key === 'ArrowRight') stepNav(1)
      else if (e.key === 'ArrowLeft') stepNav(-1)
      else if (e.key === 'b' || e.key === 'B') setBlackout(b => !b)
      else if (e.key === 'f' || e.key === 'F') toggleFs()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  // 课程页先显示控制条，放映时把控制条留在舞台和字幕下方。
  const pagePosition = curPage && (curSection
    ? `${String(curSectionIdx + 1).padStart(2, '0')} · ${curSection.title}`
    : `${curPage.id}/${pages.length} ${curPage.heading}`)
  const playerControls = (
    <div className={`lesson-player-controls flex items-center gap-3 ${fs ? 'lesson-player-fullscreen mt-3 w-full px-6' : 'mb-3 rounded-xl px-4 py-2.5'}`}
      style={fs ? { maxWidth: fullscreenStageWidth } : undefined}>
      <button onClick={() => goPage(-1)} className="chrome-btn px-2.5 py-1.5 text-sm" title="上一页（←）">⏮</button>
      <button onClick={togglePlay}
        className="chrome-btn chrome-btn-gold px-3.5 py-1.5 text-sm"
        title="播放/暂停（空格）">
        {playing ? '⏸' : '▶'}
      </button>
      <button onClick={() => goPage(1)} className="chrome-btn px-2.5 py-1.5 text-sm" title="下一页（→）">⏭</button>
      <div className="lesson-player-progress relative h-2.5 flex-1 cursor-pointer rounded-full bg-[#dfe3d5] ring-1 ring-[#d8dcd0]"
        onClick={e => {
          const r = (e.currentTarget as HTMLElement).getBoundingClientRect()
          const ratio = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width))
          if (weblec) seekTo(ratio * weblec.duration, playing)
        }}>
        <div className="lesson-player-progress-fill absolute left-0 top-0 h-full rounded-full bg-[#47675b]"
          style={{ width: `${weblec ? (t / weblec.duration) * 100 : 0}%` }} />
        {/* 分段刻度：大段起点（= 该段第一页 t_start）处画竖刻线 */}
        {weblec?.sections?.map(s => {
          const pg = pages.find(p => p.id === s.page)
          if (!pg || !weblec.duration) return null
          return (
            <div key={s.page} className="lesson-player-marker absolute top-[-2px] h-[14px] w-[2px] rounded bg-[#47675b]/60"
              style={{ left: `${(pg.t_start / weblec.duration) * 100}%` }}
              title={`${s.title}`} />
          )
        })}
      </div>
      <span className="lesson-player-clock shrink-0 text-xs text-[#8a948c] tabular-nums">
        {fmt(t)} / {fmt(weblec?.duration ?? 0)}
      </span>
      {pagePosition && (fs && onToggleNav
        ? <button type="button" onClick={onToggleNav}
            className="lesson-player-index chrome-btn shrink-0 px-2 py-1 text-xs"
            aria-label={`${pagePosition}，打开本节目录`} aria-controls="studio-lesson-outline"
            title="打开本节目录">
            <span>{pagePosition}</span>
          </button>
        : <span className="lesson-player-index lesson-player-position text-xs" title={pagePosition}>{pagePosition}</span>)}
    </div>
  )

  return (
    <div ref={stageRef} className={fs ? 'flex h-screen w-screen flex-col items-center justify-center bg-black' : ''}>
      <style>{`
        @keyframes wl-in{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}
        .wl-in{animation:wl-in .5s ease-out}
        @keyframes wl-page-in{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}
        .wl-page-in{animation:wl-page-in .45s ease-out}
        @keyframes wl-page-out{from{opacity:1}to{opacity:0}}
        .wl-page-out{animation:wl-page-out .45s ease-in forwards}
        @keyframes ul-in{from{transform:scaleX(0);opacity:0}to{transform:scaleX(1);opacity:1}}
        .anim-ul{animation:ul-in .4s ease-out;transform-origin:left center}
        @keyframes laser-orbit{to{transform:rotate(360deg)}}
        .laser-orbit{animation:laser-orbit 1.6s linear infinite;transform-origin:0 0}
      `}</style>
      {!fs && playerControls}
      <div ref={innerRef} className="group relative"
        onMouseMove={pokeFsBtn} onMouseEnter={pokeFsBtn} onTouchStart={pokeFsBtn}
        style={fs ? { width: fullscreenStageWidth } : undefined}>
        <div className={`relative w-full aspect-video overflow-hidden ${fs ? '' : 'lesson-stage-viewport rounded-xl shadow-2xl'}`}
          style={{ background: th.background, transition: 'background .6s ease' }}>
          <audio ref={mediaRef} src={`${COURSE_BASE}audio.mp3${weblec?.build_ts ? `?v=${weblec.build_ts}` : ''}`} preload="auto"
            onTimeUpdate={e => onTimeUpdate((e.target as HTMLAudioElement).currentTime)}
            onPlay={e => {
              if (playbackLocked) (e.target as HTMLAudioElement).pause()
              else setPlaying(true)
            }} onPause={() => setPlaying(false)} />
          {/* 1920×1080 设计坐标舞台 */}
          <div style={{
            position: 'absolute', width: VIDEO_W, height: VIDEO_H,
            transform: `scale(${scale})`, transformOrigin: 'top left',
            color: '#111',
          }}>
            {/* 页面版式：课程 logo / 顶部导航 / 页脚（按课程 theme 渲染） */}
            <img src={`${COURSE_BASE}logo.png${weblec?.build_ts ? `?v=${weblec.build_ts}` : ''}`} alt="" style={{
              ...th.logoStyle,
              height: 116 * (weblec?.logoScale ?? 1), width: 270 * (weblec?.logoScale ?? 1),
              objectFit: 'contain',
            }} />
            {th.navStyle && (
              <div style={th.navStyle}>
                <span style={th.navText}>{weblec?.nav}</span>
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
              <span style={th.footerPill ?? undefined}>{weblec?.footer}</span>
            </div>
            {!(th.pageNumSkipFirst && curPage?.id === 1) && (
              <div style={{
                position: 'absolute', right: 40, bottom: 22,
                zIndex: 20, pointerEvents: 'none',
                ...th.pageNumText, ...(th.pageNumPill ?? {}),
              }}>{curPage?.id}</div>
            )}

            {/* 标题竖条：内容页标题固定在 (170,137)/50px，竖条由主题统一定位（封面不画） */}
            {th.titleAccent && curPage && curPage.id !== 1 && (
              <div style={{
                position: 'absolute', left: 146, top: 152,
                width: th.titleAccent.width ?? 7, height: 58,
                background: th.titleAccent.color, borderRadius: 4,
              }} />
            )}

            {/* 旧页快照：换页时静态元素淡出（媒体元素除外），垫在新页下面 */}
            {leaving && leaving.page.id !== curPage?.id && (
              <div key={`leave-${leaving.seq}`} className="wl-page-out"
                style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
                {leaving.page.elements.map((el, i) =>
                  el.type === 'video' || el.type === 'html' ? null : (
                    <div key={i}>
                      <Element el={el} t={leaving.page.duration} theme={th} />
                    </div>
                  ))}
              </div>
            )}

            {/* 页面元素：按步揭示；整层随换页淡入 */}
            <div key={curPage?.id ?? 0} className="wl-page-in" style={{ position: 'absolute', inset: 0 }}>
              {curPage?.elements.map((el, i) => (
                el.step <= curStep
                  ? <div key={`${curPage.id}-${i}`} data-elidx={i} className="wl-in">
                      <Element el={el} t={t} theme={th}
                        videoClock={el.type === 'video' && el.timelineSync ? {
                          time: Math.max(0, t - (curPage.stepTimes[String(el.step)] ?? curPage.t_start)), playing, rate,
                          readTime: () => Math.max(0, (mediaRef.current?.currentTime ?? t)
                            - (curPage.stepTimes[String(el.step)] ?? curPage.t_start)),
                        } : undefined}
                        iframeRef={el.type === 'html' ? (n => { n ? htmlRefs.current.set(i, n) : htmlRefs.current.delete(i) }) : undefined}
                        onIframeLoad={el.type === 'html' && (el.msgs || el.timelineSync) ? () => flushHtmlMsgs(i, el) : undefined} />
                    </div>
                  : null
              ))}
            </div>

            {/* 热点：要点元素上的隐形热区，暂停时悬停显描边（播放中不打扰） */}
            {curPage?.bullets.map((b, bi) => {
              if (!b.hotspot) return null
              const el = curPage.elements[b.elIdx]
              if (!el || el.step > curStep) return null
              const g = geoOf(b.elIdx, el)
              return (
                <button key={bi}
                  onClick={e => { e.currentTarget.blur(); onOpenBullet(curPage, b, bi) }}
                  className="absolute group"
                  style={{
                    left: g.x, top: el.y, width: g.w, height: el.h ?? 90,
                  }}
                  title={stripMath(b.text)}>
                  {!playing && (
                    <span className="absolute inset-0 rounded ring-2 ring-transparent transition group-hover:ring-[#47675b]/60 group-hover:bg-[#47675b]/10" />
                  )}
                </button>
              )
            })}

            {/* 激光笔小光点：横向对准内容真实中心；同点指 >4s 时与小人「画圈强调」
                姿态联动（同一 elapsed 信号），光点真的绕目标点画小圈 */}
            {laserTarget && (() => {
              const b = curPage?.bullets[laserTarget.idx]
              const el = b ? curPage?.elements[b.elIdx] : null
              const g = el ? geoOf(b!.elIdx, el) : null
              const lx = g ? g.x + g.w / 2 : laserTarget.x
              const circling = (laserTarget.elapsed ?? 0) > 4
              return (
                <div className="absolute pointer-events-none transition-all duration-700 ease-in-out"
                  style={{ left: lx, top: laserTarget.y, transform: 'translate(-50%, -50%)', zIndex: 10 }}>
                  {circling ? (
                    <div className="laser-orbit relative h-0 w-0">
                      <span className="absolute block h-2 w-2 rounded-full bg-red-500 shadow-[0_0_10px_3px_rgba(239,68,68,0.7)]"
                        style={{ left: 30, top: -4 }} />
                    </div>
                  ) : (
                    <div className="relative h-2 w-2">
                      <span className="absolute inset-0 rounded-full bg-red-500 shadow-[0_0_10px_3px_rgba(239,68,68,0.7)]" />
                    </div>
                  )}
                </div>
              )
            })()}

            {/* 重要知识点下划红线：落在内容下沿、与内容同宽，10 秒，每页最多 3 条 */}
            {curPage && underlines.filter(u => u.until > t).map(u => {
              const b = curPage.bullets[u.i]
              const el = b ? curPage.elements[b.elIdx] : null
              if (!el) return null
              const g = geoOf(b.elIdx, el)
              const eh = el.h ?? 90
              return (
                <div key={`${u.i}-${u.until}`}
                  className="anim-ul absolute pointer-events-none"
                  style={{
                    left: g.x, top: el.y + eh + 8, width: g.w, height: 5, zIndex: 10,
                    background: '#ef476f', borderRadius: 3,
                    boxShadow: '0 0 8px 2px rgba(239,71,111,0.6)',
                  }} />
              )
            })}
          </div>

          {/* 黑屏（授课模式 B 键） */}
          {blackout && (
            <div className="absolute inset-0 z-40 bg-black cursor-pointer"
              title="按 B 或点击恢复" onClick={() => setBlackout(false)} />
          )}
        </div>

        <RatePill rate={rate} onChange={onRateChange} containerRef={innerRef} />
        {/* 全屏按钮：鼠标活动时显示，空闲 3s 自动收起 */}
        <button onClick={toggleFs}
          className={`absolute z-40 rounded-full bg-black/45 px-1.5 py-0.5 text-base leading-none text-slate-100 backdrop-blur-sm transition-opacity duration-300 hover:bg-black/70 ${
            fs ? 'bottom-24 right-1' : 'bottom-[7%] -right-1'
          } ${fsBtnOn ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
          title={fs ? '退出全屏（F）' : '全屏（F），含讲师与标注'}>
          {fs ? '⤡' : '⛶'}
        </button>
        {weblec?.showTeacher !== false && <Teacher
          character={character} characterName={characterName}
          switchable={charactersSwitchable} onSwitch={onSwitchCharacter}
          shownPose={shownPose} laserTarget={laserTarget} stageRef={innerRef} fs={fs}
        />}
      </div>

      {/* 投影字幕占舞台之外的独立区域；保留原句与原时钟，不遮挡公式或截断内容。 */}
      {showProjectedSubtitles && (
        <div data-projected-subtitles className="flex w-full shrink-0 items-center justify-center px-6 py-2 text-center text-slate-100"
          style={{
            minHeight: narrowCaption ? 112 : 76,
            fontSize: narrowCaption ? 'clamp(16px, 2.4vw, 18px)' : 'clamp(22px, 1.8vw, 24px)',
            lineHeight: 1.35, overflowWrap: 'anywhere',
          }}>
          <span>{projectedSubtitle?.text ?? '\u00a0'}</span>
        </div>
      )}

      {fs && playerControls}
    </div>
  )
}
