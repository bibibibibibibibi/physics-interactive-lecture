import { useRef, useLayoutEffect, useState, useEffect, type ReactNode, type RefObject } from 'react'
import { SlidersHorizontal, RotateCcw, MessagesSquare, Presentation, Pause, Play } from 'lucide-react'
import { install, type SceneFrame, type Probe } from './scene'
import lesson from './timeline.json'
import { partAt, outlineTitle, type teachingPart } from './timing'
import styles from './layout.css?raw'

export function LiveBoard({
  pageIndex,
  time,
  show,
  teacher,
  manual,
  ask,
  projecting,
}: SceneFrame & { projecting?: boolean }) {
  const host = useRef<HTMLDivElement>(null)
  const draw = useRef<ReturnType<typeof install> | null>(null)
  useLayoutEffect(() => {
    if (!host.current) return
    draw.current = install(host.current)
    return () => {
      draw.current = null
    }
  }, [])
  useLayoutEffect(() => {
    draw.current?.({ time, pageIndex, show, manual, teacher, ask })
  }, [time, pageIndex, show, manual, teacher, ask])
  return (
    <div
      ref={host}
      className="gauss-board"
      data-inline={(!teacher && !projecting) || undefined}
      role="group"
      aria-label={lesson[pageIndex]?.title}
    />
  )
}

interface HeaderProps {
  index: number
  time: number
  question: ReactNode
  outline: ReactNode
  expanded: boolean
  helpRef: RefObject<HTMLButtonElement | null>
  openHelp: () => void
}

export function LectureHeader({
  index,
  time,
  question,
  outline,
  openHelp,
  expanded,
  helpRef,
}: HeaderProps) {
  const target = partAt(index, time) + 1
  const href =
    '/slides.html?course=kin5-3&page=' +
    (index + 1) +
    '&mode=step&step=' +
    target +
    '&at=' +
    time.toFixed(3)
  return (
    <div className="live-head">
      <style>{styles}</style>
      <div className="live-head-left">
        {outline}
        <span>{outlineTitle(index)}</span>
      </div>
      <div className="live-head-right">
        {question}
        <button
          ref={helpRef}
          className="live-help"
          type="button"
          aria-pressed={expanded}
          onClick={openHelp}
        >
          <MessagesSquare size={17} />
          <span>字幕与答疑</span>
        </button>
        <a href={href} title="从这一步进入幻灯片，按方向键讲课或批注">
          <Presentation size={18} />
          <span>幻灯片</span>
        </a>
      </div>
    </div>
  )
}

interface SectionProps {
  index: number
  time: number
  locked: boolean
  seek: (time: number) => void
  change: (v: Probe | null) => void
  manual: Probe | null
}
type Experiment = { name: string; min: number; max: number; initial: number; unit: (n: number) => string }
const probes: Record<number, Experiment> = {
  1: {
    name: '拖动电荷',
    min: 0,
    max: 148,
    initial: 36,
    unit: (n) => '距球心 ' + (n / 100).toFixed(2) + ' R',
  },
  3: { name: '转动面元', min: 0, max: 180, initial: 54, unit: (n) => 'θ = ' + n + '°' },
  5: { name: '探索立体角', min: 0, max: 90, initial: 60, unit: (n) => 'θ = ' + n + '°' },
  7: {
    name: '改变半径',
    min: 100,
    max: 200,
    initial: 150,
    unit: (n) => 'r / r₀ = ' + (n / 100).toFixed(2),
  },
  10: { name: '调节半径', min: 13, max: 187, initial: 58, unit: (n) => 'r / R = ' + (n / 100).toFixed(2) },
  11: { name: '调节半径', min: 6, max: 206, initial: 61, unit: (n) => 'r / R = ' + (n / 100).toFixed(2) },
}
export function Sections({ index, time, locked, seek, change, manual }: SectionProps) {
  const p = lesson[index]
  const ref = useRef<HTMLDivElement>(null)
  const sliders = useRef<HTMLDivElement>(null)
  const close = useRef<HTMLButtonElement>(null)
  const wasOpen = useRef(false)
  const opened = !!manual
  useLayoutEffect(() => {
    if (opened && !wasOpen.current) {
      const tray = sliders.current
      const stage = tray?.closest('.lecture-stage')
      const region = stage && stage.getBoundingClientRect().height < window.innerHeight - 4 ? stage : tray
      region?.scrollIntoView({ block: 'nearest', behavior: 'instant' })
      tray?.querySelector('input')?.focus({ preventScroll: true })
    }
    if (!opened && wasOpen.current) close.current?.focus({ preventScroll: true })
    wasOpen.current = opened
  }, [opened])
  const i = partAt(index, time)
  const exp = probes[p?.id]
  const factor = p?.id === 3 || p?.id === 5 ? 1 : 100
  const raw = manual ? Math.round(manual.value * factor) : exp?.initial
  useLayoutEffect(() => {
    const rail = ref.current,
      selected = rail?.querySelector('[aria-current="step"]')
    if (!rail || !selected) return
    const x = selected.getBoundingClientRect(),
      view = rail.getBoundingClientRect()
    if (i === 0) rail.scrollLeft = 0
    else if (x.right > view.right - 2) rail.scrollLeft += x.right - view.right + 8
    else if (x.left < view.left + 2) rail.scrollLeft += x.left - view.left - 8
  }, [index, i, manual])
  if (!p) return null
  function scrub(v: number, sign = manual?.sign ?? 1, distance = manual?.distance ?? 1) {
    if (locked) return
    // Do not evaluate the singular field on a point charge or exactly on an ideal shell.
    const gap = p.id === 1 ? 16 : p.id === 10 ? 6 : 0
    if (gap && Math.abs(v - 100) < gap) {
      if (raw === 100 - gap && v === raw + 1) v = 100 + gap
      else if (raw === 100 + gap && v === raw - 1) v = 100 - gap
      else v = v < 100 ? 100 - gap : 100 + gap
    }
    change({ index, value: v / factor, sign, distance })
  }
  return (
    <div className="live-section">
      <nav className="live-nav" hidden={!!manual} aria-label="本页讲解分段">
        <span className="live-nav-label">本页</span>
        <select
          className="live-jump"
          aria-label="本页讲解分段"
          value={i}
          disabled={locked}
          onChange={(e) => {
            seek(p.start + p.blocks[Number(e.target.value)].start + 0.001)
            e.currentTarget.blur()
          }}
        >
          {p.blocks.map((b, j) => (
            <option key={b.key} value={j}>
              {j + 1} / {p.blocks.length}
              {'　'}
              {b.title}
            </option>
          ))}
        </select>
        <div ref={ref} className="live-rail">
          {p.blocks.map((b, j) => (
            <button
              type="button"
              key={b.key}
              data-part={b.key}
              aria-current={!manual && i === j ? 'step' : undefined}
              disabled={locked}
              title={'定位到「' + b.title + '」'}
              onClick={() => seek(p.start + b.start + 0.001)}
            >
              {b.title}
            </button>
          ))}
        </div>
        {exp && (
          <button
            type="button"
            ref={close}
            className="live-lab"
            aria-expanded={!!manual}
            disabled={locked}
            onClick={() => (manual ? change(null) : scrub(exp.initial))}
          >
            {manual ? <RotateCcw size={16} /> : <SlidersHorizontal size={16} />}
            <span>{manual ? '回到讲解' : exp.name}</span>
          </button>
        )}
      </nav>
      {manual && exp && (
        <div
          ref={sliders}
          className="live-parameters"
          role="group"
          onKeyDown={(e) => {
            if (e.key === 'Escape') change(null)
          }}
          aria-label="自主探究"
        >
          {p.id === 5 && (
            <div className="live-charges" role="group" aria-label="观察距离">
              {([1, 2] as const).map((d) => (
                <button
                  key={d}
                  type="button"
                  aria-pressed={manual.distance === d}
                  onClick={() => scrub(raw, 1, d)}
                >
                  {d === 1 ? '原距离' : '两倍距离'}
                </button>
              ))}
            </div>
          )}
          {p.id === 7 && (
            <div className="live-charges">
              {[1, -1].map((s) => (
                <button
                  key={s}
                  type="button"
                  aria-pressed={s === manual.sign}
                  onClick={() => scrub(raw, s)}
                >
                  {s > 0 ? '正电荷' : '负电荷'}
                </button>
              ))}
            </div>
          )}
          <input
            type="range"
            name="physical-variable"
            min={exp.min}
            max={exp.max}
            step={1}
            value={raw}
            aria-label={p.id === 5 ? '视线与法线的夹角' : exp.name}
            aria-valuetext={exp.unit(raw)}
            onChange={(event) => scrub(event.currentTarget.valueAsNumber)}
          />
          <output>{exp.unit(raw)}</output>
          <div className="live-presets">
            {(p.id === 7
              ? [100, 200]
              : p.id === 1
                ? [0, 60, 136]
                : p.id === 3
                  ? [0, 90, 180]
                  : p.id === 5
                    ? [0, 60, 90]
                    : [50, 150]
            ).map((v) => (
              <button key={v} type="button" aria-pressed={raw === v} onClick={() => scrub(v)}>
                {p.id === 7
                  ? v === 100
                    ? '原半径'
                    : '半径加倍'
                  : p.id === 1
                    ? v === 0
                      ? '球心'
                      : v < 100
                        ? '球内'
                        : '球外'
                    : p.id === 3 || p.id === 5
                      ? v + '°'
                      : v < 100
                        ? '内部'
                        : '外部'}
              </button>
            ))}
          </div>
          <button type="button" className="live-return" onClick={() => change(null)}>
            <RotateCcw size={16} />
            回到讲解
          </button>
        </div>
      )}
    </div>
  )
}

interface DemoProps {
  part: ReturnType<typeof teachingPart>
  elapsed: number | null
  setElapsed: (value: number) => void
  buttonRef: RefObject<HTMLButtonElement | null>
  locked: boolean
}

// A teacher can project the completed step, then replay or scrub it without
// starting the student's audio. This control remounts at each step boundary.
export function Demonstration({ part, elapsed, setElapsed, buttonRef, locked }: DemoProps) {
  const [moving, setMoving] = useState(false)
  const end = part.duration - 0.025
  const last = useRef(elapsed ?? 0)
  function position(t: number) {
    last.current = t
    setElapsed(t)
  }
  function toggle() {
    if (!moving && last.current >= end - 0.015) position(0)
    setMoving(!moving)
  }
  useEffect(() => {
    if (!moving || locked) return
    const start = performance.now() - last.current * 1000
    let frame = 0
    const tick = (now: number) => {
      const t = Math.max(0, Math.min(end, (now - start) / 1000))
      last.current = t
      setElapsed(t)
      if (t < end) frame = requestAnimationFrame(tick)
      else setMoving(false)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [moving, locked, end, setElapsed])
  return (
    <div className="presenter-anim live-teach-controls" role="group" aria-label="本步演示">
      <button
        type="button"
        ref={buttonRef}
        onClick={toggle}
        title="播放或暂停本步演示（P）"
        aria-label={moving ? '暂停演示' : '演示本步'}
      >
        {moving ? <Pause /> : <Play />}
        <span>{moving ? '暂停演示' : '演示本步'}</span>
      </button>
      <input
        type="range"
        aria-label="本步演示进度"
        min={0}
        max={end}
        step={0.01}
        value={elapsed ?? part.still}
        onChange={(e) => {
          setMoving(false)
          position(e.target.valueAsNumber)
        }}
      />
      <output style={{ minWidth: '6em', width: 'auto' }}>{part.name}</output>
      <button
        type="button"
        title="回到本步开头"
        aria-label="回到本步开头"
        onClick={() => {
          setMoving(false)
          position(0)
        }}
      >
        <RotateCcw />
      </button>
    </div>
  )
}
