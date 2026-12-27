import { useEffect, useImperativeHandle, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent, type RefObject } from 'react'
import { renderMath } from '@/lib/lecture'
import { createPortal } from 'react-dom'
import { ChartSpline, Pause, Play, RotateCcw, Shapes, SlidersHorizontal, X } from 'lucide-react'
import type { ComponentProps } from 'react'
import type { Experiment as GaussExperiment } from '../gauss/teaching/Experiment'
import DIAGRAMS from '../diagrams'
import { ANIMATED_DIAGRAMS } from '../animatedDiagrams'
import type { Seminar } from './plan'
import { Graph } from './Graph'
import { type Model, clamp, num, fraction, graphFraction } from './figures/kit'
import { modelFor } from './figures/models'

export type Lens = RefObject<(() => void) | null>
interface Props {
  lens: Lens
  course: string
  name: string
  moves: Record<number,number[]>
  animate: boolean
  build: number
  title: string
  blocked: boolean
  remote: HTMLElement | null
}

export function Experiment({ page, buttonRef, seminar, lens }: ComponentProps<typeof GaussExperiment> & {seminar: Seminar; lens: Lens}) {
  if (!seminar.topics[page-1].figure) return null
  return <button ref={buttonRef} type="button" title="放大图示与对照读数（P）" aria-haspopup="dialog"
    onClick={() => lens.current?.()} aria-label="物理演示"><SlidersHorizontal /><span className="presenter-wide">演示</span></button>
}

function onGrid(d: Model, x: number) {
  const tick = (v: number) => Math.round((v-d.min)/d.step)
  const i = tick(x)
  // A node at L/3 and the decimal value returned by the range input
  // can differ by a few ulps. Keep the physical landmark on that tick.
  const anchor = [d.min,d.max,d.start,...(d.stops ?? []),...(d.marks ?? []),...(d.presets?.map(([v]) => v) ?? [])]
    .find(v => tick(v) === i && Math.abs(d.min + i*d.step - v) < d.step*1e-6)
  if (anchor !== undefined) return anchor
  const v = d.min + i*d.step
  return Math.abs(v) < d.step*1e-9 ? 0 : clamp(+v.toPrecision(12),d.min,d.max)
}

function SvgDiagram({source, t = 0}: {source: string; t?: number}) {
  // Fit the two-frame translation into one 12 s demonstration, with the complete triangle at both ends.
  const Visual = DIAGRAMS[source]
  return <div className="ct-svg paper-diagram" data-svg={source}><Visual t={source==='rel_displacement' ? t+2.12 : t}/></div>
}

const clock: Model = {
  x:'演示进度', y:'', min:0, max:12, step:.02, start:0, fn:x => x, sceneOnly:true, tourSeconds:12,
  model:'', question:'', instruction:'', explain:'',
}

function laboratory(course: string, name: string) {
  if (!name.startsWith('svg:')) return modelFor(course,name)
  return ANIMATED_DIAGRAMS.has(name.slice(4)) ? clock : undefined
}

function Adjustable({d, name, build, remote, blocked, lens, open, initial, moves, animate, large = false}: {
  d: Model; name: string; build: number; remote?: HTMLElement | null; blocked?: boolean; lens?: Lens
  open?: (x: number) => void; initial?: number; moves: Props['moves']; animate?: boolean; large?: boolean
}) {
  const timed = d === clock
  const visible=large || build>=(d.controlsFrom??1)
  const move=moves[build]
  // A direct link, a fast advance or a full-slide print must show the same
  // endpoint as letting the most recent demonstration play through.
  let focus=d.start
  for (let n=1;n<=build;n++) focus=moves[n]?.at(-1) ?? d.atBuild?.[n] ?? focus
  const [value, valueTo] = useState(initial ?? focus)
  const [shown, showStep] = useState<{step: number; move?: number[]}>({step: build})
  const [held, hold] = useState(false)
  const path=useRef<{values:number[]; cursor:number; elapsed:number; quick:boolean} | null>(null)
  const [running, play] = useState(false)
  const startGraph = name.split(':')[0] === 'plot' || (!d.draw && !timed)
  const [graph, graphTo] = useState(startGraph)
  // Keep a manual setting through algebra. On a new step, resolve the
  // instructor's intent before painting the first frame of the new diagram.
  if (shown.step !== build) {
    const next = shown.step + 1 === build
    const reset = d.atBuild?.[build] !== undefined || !visible
    const travel = next && visible && animate && move && !blocked && (!held || reset) &&
      !matchMedia('(prefers-reduced-motion: reduce)').matches
    showStep({step: build, move: travel ? move : undefined})
    play(!!travel)
    if (travel) valueTo(move[0])
    else if (reset || (!held && (shown.move || move || !next))) valueTo(focus)
    if (reset) hold(false)
    if (!visible) graphTo(startGraph)
  } else if (running && (blocked || !visible)) play(false)
  useLayoutEffect(() => {
    path.current = shown.move ? {values:shown.move, cursor:1, elapsed:-260, quick:true} : null
  }, [shown])
  const [mark, markAt] = useState<number>()
  const [reveal, show] = useState(false)
  const canSwap = !!d.draw && !d.sceneOnly
  const fractionNow = fraction(d,value)
  const change = (x: number) => {
    path.current=null
    hold(true)
    play(false)
    valueTo(onGrid(d,x))
  }
  const reset = () => { change(focus); hold(false); markAt(undefined) }
  const last = useRef(value)
  useLayoutEffect(() => { last.current = value }, [value])
  useImperativeHandle(lens, () => () => { play(false); open?.(last.current) }, [open])
  useEffect(() => {
    if (!running || blocked) return
    const forward = timed || (d.forwardOnly ?? /^(?:时间 |时刻 |迭代次数 |充电时间 |放电时间 )/.test(d.x))
    if (!path.current) {
      const values=[last.current]
      if (forward) {
        if (last.current >= d.max) values[0]=d.min
        values.push(...(d.pauseAt ?? []).filter(x=>x>values[0] && x<d.max),d.max)
      } else {
        const stops = d.stops ?? d.marks ?? [d.min,d.max]
        const go = [...new Set([d.min, ...stops, d.max])].sort((a,b) => a-b)
        values.push(...go.filter(v => v>last.current), ...go.reverse().slice(1))
      }
      path.current={values,cursor:1,elapsed:0,quick:false}
    }
    const trip=path.current
    const span=d.max-d.min
    const speed=d.tourSeconds ?? Math.max(6,d.discrete ? .44*span/d.step : 0)
    let raf=0,lastFrame=0
    const tick = (now: number) => {
      if (trip!==path.current) return
      if (!visible || document.hidden || (!large && document.querySelector('dialog[open]'))) { play(false); return }
      if (lastFrame) trip.elapsed+=Math.min(now-lastFrame,70)
      lastFrame=now
      const a=trip.values[trip.cursor-1], b=trip.values[trip.cursor]
      const delta=Math.abs(b-a)/span
      const ms=trip.quick ? (forward ? Math.max(550,Math.min(4200,speed*1000*delta)) : 540+1950*delta) :
        Math.max(130,speed*1000*delta)
      const u=clamp(trip.elapsed/ms,0,1)
      const fraction=forward ? u : u*u*(3-2*u)
      valueTo(onGrid(d,a+(b-a)*fraction))
      const final=trip.cursor===trip.values.length-1
      const hold=final?0:trip.quick?620:480
      if (trip.elapsed>=ms+hold) {
        if (final) { path.current=null; play(false); return }
        trip.cursor++; trip.elapsed=0
      }
      raf=requestAnimationFrame(tick)
    }
    raf=requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  },[running,d,blocked,timed,large,visible,build])
  useEffect(() => {
    const pause = () => { if (document.hidden) play(false) }
    document.addEventListener('visibilitychange',pause)
    return () => document.removeEventListener('visibilitychange',pause)
  },[])

  function fmt(v: number) { return timed ? Math.round(100*fraction(d,v))+'%' : d.format?.(v) ?? num(v,7) }
  const status = (x: number) => d.x + '　' + fmt(x)
  const relation=visible && (graph && (!large || !canSwap) && d.plotReading !== undefined
    ? d.plotReading : d.reading?.(value,build))
  function presets() {
    return d.presets?.map(([v,label]) => <button key={v} type="button" className="ct-preset"
      aria-pressed={v===value} onClick={()=>change(v)}>{label}</button>)
  }
  function controls(speaker = false) {
    return <div className="gt-plot-controls" role="group" aria-label="图示控制">
      <button type="button" aria-pressed={running} data-motion-toggle="" title={running?'暂停图示（M）':'播放图示（M）'}
        aria-label={running?'暂停图示':'播放图示'} disabled={!visible} onClick={() => { hold(true); play(!running) }}>{running?<Pause/>:<Play/>}</button>
      <input type="range" min={d.min} max={d.max} step={d.step} aria-label={d.x} aria-valuetext={status(value)}
        value={value} style={{'--fraction':fractionNow*100+'%'} as CSSProperties} onChange={e => change(+e.currentTarget.value)} />
      {canSwap && !large && <button type="button" className="gt-plot-switch" aria-label={graph?'显示物理图':'显示函数图'}
        title={graph?'显示物理图':'显示函数图'} onClick={() => graphTo(!graph)}>{graph?<Shapes/>:<ChartSpline/>}</button>}
      <button type="button" data-motion-reset="" title="复位（R）" aria-label="图示复位" onClick={reset}><RotateCcw/></button>
      {!speaker && <output className="ct-value">{fmt(value)}</output>}
    </div>
  }

  function point(e: PointerEvent<HTMLDivElement>, showPlot: boolean) {
    if (!visible) return
    const el=e.currentTarget
    const svg=el.querySelector('svg')
    const matrix=svg?.getScreenCTM()
    const r=el.getBoundingClientRect()
    const p=matrix && new DOMPoint(e.clientX,e.clientY).matrixTransform(matrix.inverse())
    if (p && !timed && !showPlot && d.drag) {
      change(d.drag([p.x,p.y],value,build))
      return
    }
    const z=timed || !p ? (e.clientX-r.left)/r.width : showPlot ? graphFraction(p.x) : (p.x-62)/596
    change(d.min+clamp(z,0,1)*(d.max-d.min))
  }

  function art(showPlot: boolean) {
    return <div className="gt-moving-art ct-art" data-locked={!visible} data-kind={timed?'animation':showPlot?'plot':'scene'}
      onPointerDown={e => {
        if (e.button !== 0 || !e.isPrimary) return
        e.currentTarget.setPointerCapture(e.pointerId)
        point(e,showPlot)
      }}
      onPointerMove={e => { if (e.currentTarget.hasPointerCapture(e.pointerId)) point(e,showPlot) }}>
      {timed ? <SvgDiagram source={name.slice(4)} t={value}/> :
        <svg viewBox="0 0 720 502" width="100%" height="100%" role="img" aria-label={d.question+'　'+status(value)}>
          {showPlot ? <Graph model={d} value={value} mark={mark}/> : d.draw?.(value,d,build)}
        </svg>}
    </div>
  }

  const readings = (x: number) => fmt(x) + ' → ' + [d.fn, ...(d.compare?[d.compare]:[])].map(f => num(f(x),5)).join(' / ')
  const stops = [...new Set([d.min,d.start,...(d.stops ?? d.marks ?? []),d.max])].sort((a,b)=>a-b)
  const options = stops.filter((_,i) => stops.length<=8 || !i || i===stops.length-1 || i%Math.ceil(stops.length/6)===0)
  return <>
    {large && !timed && <div className="ct-model">{d.model}</div>}
    <div className="ct-panels" data-dual={large && canSwap && reveal}>
      {large && canSwap ? <>{art(false)}{reveal && art(true)}</> : art(graph)}
    </div>
    <div className="ct-controls" hidden={!visible}>
      <div className="ct-toolbar"><span className="ct-variable">{d.x}</span>{!large && presets()}</div>{controls()}
    </div>
    {relation && <div className="ct-reading" dangerouslySetInnerHTML={{__html:renderMath(relation,true)}}/>}
    {large && !timed && <div className="ct-compare">
      <div>{d.presets ? presets() : options.map(x => <button key={x} type="button" aria-pressed={x===value} onClick={() => change(x)}>{fmt(x)}</button>)}
        {canSwap && <button type="button" aria-pressed={reveal} onClick={() => show(!reveal)}>{reveal?'收起曲线':'核对曲线'}</button>}
        {!d.sceneOnly && <button type="button" onClick={() => markAt(mark===undefined?value:undefined)}>{mark===undefined?'记录对照点':'清除记录'}</button>}
      </div>
      {mark!==undefined && <p>{d.y}&emsp;记录 {readings(mark)}&emsp;当前 {readings(value)}</p>}
    </div>}
    {visible && remote && createPortal(<>
      <div className="remote-title">{d.x}<b>{fmt(value)}</b></div>
      {controls(true)}
      {d.presets && <div className="remote-actions">{presets()}</div>}
    </>,remote)}
  </>
}

export function Figure({course, lens, name, build, title, blocked, remote, moves, animate}: Props) {
  const d=laboratory(course,name)
  const dialog = useRef<HTMLDialogElement>(null)
  const [initial, setInitial] = useState<number>()
  function open(x: number) {
    setInitial(x)
    dialog.current?.showModal()
  }
  function dismiss() {
    const el = dialog.current
    if (!el) return
    el.close()
    // P can open the dialog without a previously focused control. In that
    // case a browser can leave the keyboard on the hidden return button.
    const target = document.activeElement
    if (target instanceof HTMLElement && el.contains(target)) target.blur()
    setInitial(undefined)
  }
  useImperativeHandle(d ? null : lens, () => () => open(0))
  return <figure className="ct-figure" data-figure={name} data-motion={moves[build]?.join(',')}>
    {d ? <Adjustable d={d} name={name} build={build} moves={moves} animate={animate} remote={remote} lens={lens} open={open} blocked={blocked}/>
      : <SvgDiagram source={name.slice(4)}/>}
    {createPortal(<dialog ref={dialog} className="ct-lens" aria-labelledby="ct-lens-title"
      onPointerDown={e => e.stopPropagation()} onClick={e => e.stopPropagation()} onContextMenu={e => e.stopPropagation()}
      onCancel={e => { e.preventDefault(); dismiss() }}
      onKeyDown={e => {
        if (!e.currentTarget.open) return
        e.stopPropagation()
        if (e.altKey || e.ctrlKey || e.metaKey) return
        const k=e.key.toLowerCase()
        if (!e.repeat && (k==='m' || k==='r')) e.currentTarget.querySelector<HTMLButtonElement>(k==='m'?'[data-motion-toggle]':'[data-motion-reset]')?.click()
      }} onClose={e => { if (!e.currentTarget.open) setInitial(undefined) }}>
      <header><h2 id="ct-lens-title">{title}</h2><button type="button" aria-label="返回幻灯片" onClick={dismiss}><X/>返回幻灯片</button></header>
      {initial!==undefined && (d ? <Adjustable d={d} name={name} build={build} moves={moves} initial={initial} large/> :
        <SvgDiagram source={name.slice(4)}/>)}
    </dialog>,document.body)}
  </figure>
}
