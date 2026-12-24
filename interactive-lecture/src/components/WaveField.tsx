import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { ChevronDown, Pause, Play, RotateCcw } from 'lucide-react'
import { dragPhase, eclipsePhase, eclipseScene, paintEclipse } from '@/lib/eclipse'
import './wave-field.css'

/** The homepage sky is a scrubbable eclipse, with the Sun fixed as the reference. */
export default function WaveField() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [phase,setPhase] = useState(580)
  const [playing,setPlaying] = useState(false)
  const scene = useRef<ReturnType<typeof eclipseScene> | null>(null)
  const current = useRef(phase)
  const playFromStart = useRef(true)
  const grab = useRef<{ x: number; y: number; phase: number } | null>(null)
  const [reduced,setReduced] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)

  useEffect(() => {
    const preference = matchMedia('(prefers-reduced-motion: reduce)')
    const change = () => {
      setReduced(preference.matches)
      if (preference.matches) setPlaying(false)
    }
    preference.addEventListener('change',change)
    return () => preference.removeEventListener('change',change)
  }, [])

  useEffect(() => {
    const target = canvas.current
    const ctx = target?.getContext('2d')
    if (!target || !ctx) return
    function resize() {
      if (!target || !ctx) return
      const w = target.clientWidth, h = target.clientHeight
      if (!w || !h) return
      const ratio = Math.min(2, Math.max(1.4,window.devicePixelRatio), Math.sqrt(6500000/(w*h)))
      if (target.width === Math.round(w*ratio) && target.height === Math.round(h*ratio) && scene.current) return
      target.width = Math.round(w*ratio)
      target.height = Math.round(h*ratio)
      ctx.setTransform(target.width/w,0,0,target.height/h,0,0)
      scene.current = eclipseScene(w,h,ratio,scene.current?.sun)
      paintEclipse(ctx,scene.current,current.current,0)
    }
    const observer = new ResizeObserver(resize)
    observer.observe(target)
    resize()
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    current.current = phase
    const ctx = canvas.current?.getContext('2d')
    if (ctx && scene.current) paintEclipse(ctx,scene.current,phase,performance.now()*.002)
  },[phase])

  useEffect(() => {
    if (!playing) return
    let id: number
    let last = performance.now()
    let value = current.current
    function step(now: number) {
      if (!document.hidden && now-last > 32) {
        value += Math.min(now-last,80)/15
        const stop = [420,500,580].find(event => Math.abs(event-value) < 12)
        setPhase(stop ?? Math.min(1000,Math.round(value)))
        last = now
      }
      if (value < 1000) id = requestAnimationFrame(step)
      else setPlaying(false)
    }
    id = requestAnimationFrame(step)
    return () => cancelAnimationFrame(id)
  },[playing])

  const { label, dx, dy, d } = eclipsePhase(phase)
  function scrub(value: number, reset = false) {
    playFromStart.current = reset
    setPlaying(false)
    setPhase(value)
  }
  function overMoon(event: React.PointerEvent<HTMLCanvasElement>) {
    if (!scene.current) return false
    const { cx,cy,radius } = scene.current
    const { left,top } = event.currentTarget.getBoundingClientRect()
    const x = event.clientX-left-cx-radius*d*dx
    const y = event.clientY-top-cy-radius*d*dy
    return Math.hypot(x,y) < radius*1.04
  }
  return <figure className="solar-stage" aria-label="日全食演示">
    <canvas ref={canvas} aria-hidden="true"
      onPointerDown={e => {
        if (e.button !== 0 || !e.isPrimary || !overMoon(e)) return
        grab.current = {x:e.clientX, y:e.clientY, phase}
        e.currentTarget.setPointerCapture(e.pointerId)
        setPlaying(false)
        e.currentTarget.style.cursor = 'grabbing'
      }}
      onPointerMove={e => {
        if (!scene.current || !e.isPrimary) return
        const { radius } = scene.current
        const start = grab.current
        if (start && e.currentTarget.hasPointerCapture(e.pointerId)) {
          scrub(dragPhase(start.phase,(e.clientX-start.x)/radius,(e.clientY-start.y)/radius))
        } else {
          e.currentTarget.style.cursor = overMoon(e) ? 'grab' : ''
        }
      }}
      onLostPointerCapture={e => { grab.current = null; e.currentTarget.style.cursor = '' }} />
    <figcaption className="solar-deck">
      <button className="wave-field-motion" type="button" aria-label={playing ? '暂停背景动效' : '播放背景动效'}
        title={playing ? '暂停日食演示' : '播放日食演示'} onClick={() => {
          if (!playing && (playFromStart.current || phase === 1000)) setPhase(0)
          playFromStart.current = false
          setPlaying(!playing)
        }}>
        {playing ? <Pause size={14}/> : <Play size={13} fill="currentColor" />}
      </button>
      <span>日全食</span>
      <input type="range" aria-label="拖动观察日食过程" aria-valuetext={label} min={0} max={1000} value={phase}
        style={{ '--phase': phase / 10 + '%' } as CSSProperties}
        onChange={e => scrub(Number(e.currentTarget.value))} />
      <label className="solar-event">
        <select value={String(phase)} aria-label="跳到日食关键时刻" onPointerDown={() => setPlaying(false)}
          onFocus={() => setPlaying(false)} onChange={e => scrub(Number(e.currentTarget.value))}>
          {![0,420,500,580,1000].includes(phase) && <option disabled value={phase}>{label}</option>}
          {[0,420,500,580,1000].map(value => <option key={value} value={value}>{eclipsePhase(value).label}</option>)}
        </select>
        <ChevronDown size={12} aria-hidden="true" />
      </label>
      <button type="button" aria-label="回到生光时刻" title="回到生光时刻" onClick={() => scrub(580,true)}><RotateCcw size={15}/></button>
    </figcaption>
    {!reduced && <span className="solar-star" aria-hidden="true" />}
  </figure>
}
