import { createContext, useContext, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react'
import type { CSSProperties, ReactNode, RefObject } from 'react'
import { createPortal } from 'react-dom'
import { Pause, Play, RotateCcw } from 'lucide-react'
import { Drawing } from './Figure'
import { fieldRatio, projectedFraction } from './measurements'
import { atTime, limit, motionFor, plotBlocked, pointerStop, quantity, trajectory, type MotionSpec, type Path, type PlotSelection } from './motion'
import { geometryFor, plotArt } from './plotArt'
import { usePlotDrag } from './usePlotDrag'
import './motion.css'

interface Display {
  enabled: boolean
  target: HTMLElement | null
  selection: RefObject<PlotSelection | null>
}

const PlotDisplay = createContext<Display | null>(null)
export function PlotMode({ children, ...frame }: Display & { children: ReactNode }) {
  return <PlotDisplay.Provider value={frame}>{children}</PlotDisplay.Provider>
}

interface PlotState {
  build: number
  v: number
  alternate: boolean
  touched: boolean
  path: Path
  elapsed: number
  running: boolean
}

function rest(spec: MotionSpec): PlotState {
  return { build: spec.build, v: spec.home, alternate: false, touched: false, elapsed: 0, path: [], running: false }
}

function changeStep(spec: MotionSpec, last: PlotState, animate: boolean) {
  const fresh = rest(spec)
  const stepForward = last.build + 1 === spec.build
  // A tilt chosen by the teacher should survive the next line of algebra.
  // Questions which introduce a different geometry get their own starting state.
  if (last.touched && !spec.graph && ![6, 10, 11, 12, 16, 17].includes(spec.page)) {
    return { ...fresh, touched: true, alternate: last.alternate, v: last.v }
  }
  if (!animate || !stepForward || !spec.enter || matchMedia('(prefers-reduced-motion: reduce)').matches) return fresh
  return { ...fresh, v: spec.enter[0], running: true, path: trajectory(spec, spec.enter, true) }
}

function frame(current: PlotState, delta: number) {
  if (!current.running) return current
  const time = current.elapsed + delta
  const ended = time >= current.path.at(-1)!.end
  return {
    ...current, v: atTime(current.path, time), elapsed: ended ? 0 : time,
    path: ended ? [] : current.path, running: !ended,
  }
}

const number = (value: number) => value.toFixed(2).replace('-', '−')
function reading(spec: MotionSpec, v: number, alternate: boolean) {
  const { page, build } = spec
  const f = v / 100
  if (page === 3 && build > 1) return 'cos θ = ' + number(projectedFraction(v))
  if (page === 4 && build > 1) return 'A/A₀ = ' + number(f * f)
  if (page === 5 && build >= 3) return 'dΩ/dΩ₀ = ' + projectedFraction(v, alternate ? 1 : 2).toFixed(3)
  if (page === 7 && build > 1) return 'Eᵣ/E₀ = ' + number((alternate ? -1 : 1) / f ** 2)
  if (page === 9 && build === 3) return 'E/E₀ = ' + number(1 / f ** 2)
  if (spec.graph) {
    const e = fieldRatio(geometryFor(page), f)
    return e === null ? '壳面处跃变' : 'E/E₀ = ' + number(e)
  }
  return ''
}

interface PlotProps {
  page: number
  build: number
  label: string
  children?: (v: number, alternate: boolean, touched: boolean) => ReactNode
}

export function MotionPlot({ page, build, label, children }: PlotProps) {
  const spec = useMemo(() => motionFor(page, build), [page, build])
  const { enabled: animate, target: remote, selection } = useContext(PlotDisplay)!
  const [state, set] = useState<PlotState>(() => rest(spec))
  const rangePointer = useRef<string | null>(null)
  if (state.build !== build) set(changeStep(spec, state, animate))
  const { v, running, alternate, touched } = state
  useImperativeHandle(selection, () => ({ value: v, alternate }), [v, alternate])
  const trace = spec.graph && !touched && state.path.some(p => p.to === spec.max && state.elapsed < p.end)
  const { name, box, art } = useMemo(() => plotArt(spec, v, alternate, touched, trace), [spec, v, alternate, touched, trace])
  const value = quantity(spec, v)
  const result = reading(spec, v, alternate)

  useEffect(() => {
    if (!running) return
    let request = 0
    let previous = performance.now()
    const pause = () => {
      cancelAnimationFrame(request)
      set(s => ({ ...s, running: false }))
    }
    function advance(t: number) {
      if (plotBlocked()) {
        pause()
        return
      }
      const delta = Math.max(0, Math.min(65, t - previous))
      previous = t
      set(current => frame(current, delta))
      request = requestAnimationFrame(advance)
    }
    document.addEventListener('visibilitychange', pause)
    request = requestAnimationFrame(advance)
    return () => {
      cancelAnimationFrame(request)
      document.removeEventListener('visibilitychange', pause)
    }
  }, [running, spec])

  function toggle() {
    set(s => {
      if (s.path.length) return { ...s, running: !s.running }
      if (spec.graph && !s.touched && spec.enter) {
        return { ...s, v: spec.enter[0], running: true, path: trajectory(spec, spec.enter) }
      }
      const path = trajectory(spec, [s.v, ...spec.tour])
      return { ...s, running: true, touched: true, path, elapsed: 0 }
    })
  }
  function setValue(next: number) {
    set(s => ({ ...rest(spec), alternate: s.alternate, touched: true, v: limit(spec, next) }))
  }
  const gesture = usePlotDrag(spec, v, alternate, setValue)
  const mode = page === 5 ? <span>{alternate ? 'r' : '2r'}<sub>0</sub></span> :
    page === 7 ? (alternate ? '−q' : '+q') : ''
  const hint = page === 5 ? '切换距离 r₀ 和 2r₀' : '切换正、负点电荷'
  const graphicLabel = label + '，' + value + (result ? '，' + result : '')
  const zone = v === 0 && [10, 11, 12, 16].includes(page) ? 'axis' :
    v < 100 ? 'inner' : v === 100 ? 'surface' : 'outer'
  const comparison = page === 6 || page === 15
  const cursor = spec.graph || [1, 2, 6, 8, 9, 13, 14, 15, 17].includes(page)
    ? 'ew-resize' : [12, 16].includes(page) ? 'ns-resize' : 'grab'
  // The desk and screen share a state and animation clock. Only the compact
  // parameter controls are mirrored in the teacher's other window.
  const controls = (fromDesk: boolean) => (
    <div className="gt-plot-controls" role="group" aria-label={spec.label} data-playing={running}
      onClick={e => e.stopPropagation()} onContextMenu={e => { e.stopPropagation(); e.preventDefault() }}>
      <button type="button" data-motion-toggle="" aria-keyshortcuts="M" aria-pressed={running}
        aria-label={running ? '暂停图示' : '播放图示'}
        title={(running ? '暂停图示' : '播放图示') + '（M）'} onClick={toggle}>
        {running ? <Pause fill="currentColor" /> : <Play fill="currentColor" />}
      </button>
      {mode && <button type="button" className="gt-plot-switch" aria-label={hint} aria-pressed={alternate}
        title={hint} onClick={() => set(s => ({ ...s, alternate: !s.alternate, touched: true }))}>{mode}</button>}
      <input type="range" aria-label={spec.label} min={spec.min} max={spec.max} step={1}
        value={v} aria-valuetext={value + (result ? '，' + result : '')}
        style={{ '--fraction': 100 * (v - spec.min) / (spec.max - spec.min) + '%' } as CSSProperties}
        onChange={e => {
          const raw = e.currentTarget.valueAsNumber
          setValue(rangePointer.current ? pointerStop(spec, raw, rangePointer.current === 'touch') : raw)
        }}
        onKeyDown={() => { rangePointer.current = null }}
        onPointerDown={e => { rangePointer.current = e.pointerType }}
        onPointerUp={e => { rangePointer.current = null; e.currentTarget.blur() }}
        onPointerCancel={() => { rangePointer.current = null }}
        onBlur={() => { rangePointer.current = null }} />
      {!fromDesk && !comparison && <span className="gt-plot-value">{value}</span>}
      {!fromDesk && result && <span className="gt-plot-reading">{result}</span>}
      <button type="button" data-motion-reset="" aria-keyshortcuts="R" title="图示复位（R）" aria-label="图示复位" onClick={() => set(rest(spec))}>
        <RotateCcw />
      </button>
    </div>
  )
  return <>
    <div className="gt-moving-art" data-motion-plot={page} data-value={v} data-touched={touched} data-tracing={trace}
      data-zone={zone} style={{ cursor }} title={'拖动' + (spec.graph ? '曲线' : '图形') + '，' + spec.label}
      {...gesture}
      onClick={e => e.stopPropagation()} onContextMenu={e => { e.stopPropagation(); e.preventDefault() }}>
      <Drawing kind={name} box={box} art={art} label={graphicLabel} />
    </div>
    {controls(false)}
    {remote && createPortal(<>
      <div className="remote-title"><strong>{spec.label}</strong>
        <span>{value}{result && <b>{result}</b>}</span>
      </div>
      {controls(true)}
    </>, remote)}
    {children?.(v, alternate, touched)}
  </>
}
