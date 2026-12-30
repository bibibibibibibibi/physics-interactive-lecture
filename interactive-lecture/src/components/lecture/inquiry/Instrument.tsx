import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Pause, Play, RotateCcw } from 'lucide-react'
import { readings, setting, snap, type Experiment } from './model'
import './instrument.css'

export function Picture({lab, value, reveal, caption, move}: {
  lab: Experiment; value: number; reveal: boolean; caption: string; move?: (x:number)=>void
}) {
  return <Diagram lab={lab} value={value} caption={caption} move={move} className="iq-picture">
    {lab.draw(value,reveal)}
  </Diagram>
}

export function Diagram({lab,value,caption,move,className,children}:{
  lab: Pick<Experiment,'drag'|'range'>; value:number; caption:string; move?:(x:number)=>void
  className:string; children:ReactNode
}) {
  // getScreenCTM also accounts for letterboxing and projector scaling.
  function drag(e: PointerEvent<SVGSVGElement>) {
    const svg = e.currentTarget, matrix = svg.getScreenCTM()
    if (!move || !matrix || !lab.drag) return
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(matrix.inverse())
    const v=lab.drag(p.x,p.y,value)
    if(Number.isFinite(v))move(snap(lab,v))
  }
  return <svg viewBox="0 0 720 502" role="img" aria-label={caption} className={className}
    data-drag={!!move && !!lab.drag}
    onPointerDown={e=>{
      if(!move || !lab.drag || !e.isPrimary || e.button!==0) return
      e.currentTarget.setPointerCapture(e.pointerId)
      drag(e)
    }}
    onPointerMove={e=>{if(e.currentTarget.hasPointerCapture(e.pointerId)) drag(e)}}>
    {children}
  </svg>
}

export function Instrument({lab, value, onChange, target, disabled, resetValue, children}:{
  lab: Experiment; value: number; onChange:(x:number)=>void
  target?: HTMLElement | null; disabled?:boolean; resetValue?:number; children?:ReactNode
}) {
  const host=useRef<HTMLElement>(null)
  const [moving, setMoving] = useState(false)
  const [lo,hi,step] = lab.range
  const current = useRef(value)
  const follow = useRef(onChange)
  useEffect(()=>{current.current=value;follow.current=onChange},[value,onChange])
  useEffect(()=>{
    if(disabled || !moving) return
    // Stop at the next marked value. A second press continues from there.
    const from = current.current
    const index = lab.stops.findIndex(t=>Math.abs(t-from)<step/1000)
    const next = index>=0 ? lab.stops[(index+1)%lab.stops.length]
      : [...lab.stops].sort((a,b)=>a-b).find(t=>t>from) ?? lab.stops[0]
    const begin=performance.now(), duration=750 + Math.abs(next-from)/(hi-lo)*2900
    let frame=0
    function tick(t:number) {
      if(document.hidden || host.current?.closest('dialog:not([open])') || document.querySelector('.presenter dialog[open]')) {setMoving(false);return}
      const u = Math.min(1, (t-begin)/duration)
      follow.current(snap(lab, from + (next-from)*u*u*(3-2*u)))
      if (u===1) setMoving(false)
      else frame=requestAnimationFrame(tick)
    }
    frame=requestAnimationFrame(tick)
    return ()=>cancelAnimationFrame(frame)
  },[moving,lab,lo,hi,step,disabled])
  function move(v:number) {setMoving(false);onChange(snap(lab,v))}
  const resetLabel=resetValue==null?'复位':'回到本步图示，'+lab.input[0]+' '+setting(lab,resetValue)
  const controls = (remote=false) => <div className="iq-control gt-plot-controls" inert={disabled} data-remote={remote}>
    <div className="iq-control-line">
      <button type="button" data-motion-toggle="" aria-label={moving?'暂停演示':'演示到下一读数'}
        onClick={()=>setMoving(b=>!b)}>{moving?<Pause/>:<Play/>}</button>
      <input type="range" min={lo} max={hi} step={step} value={value}
        aria-label={lab.input[0]} aria-valuetext={setting(lab,value)}
        onChange={e=>move(e.currentTarget.valueAsNumber)}/>
      <output>{setting(lab,value)}</output>
      <button type="button" data-motion-reset="" aria-label={resetLabel} title={resetLabel} onClick={()=>move(resetValue??lab.stops[0])}><RotateCcw/></button>
    </div>
    <div className="iq-stops"><b>{lab.input[0]}</b>
      {lab.stops.map(v=><button type="button" key={v} aria-pressed={Math.abs(v-value)<1e-8} onClick={()=>move(v)}>{setting(lab,v)}</button>)}
    </div>
  </div>
  return <figure ref={host} className="iq-instrument gt-moving-art" onClick={e=>e.stopPropagation()} onKeyDown={e=>{
    if (e.key.startsWith('Arrow') || ['Enter',' ','Home','End'].includes(e.key)) e.stopPropagation()
  }}>
    <Picture lab={lab} value={value} reveal caption={lab.input[0]+'与'+lab.outputs.map(o=>o[0]).join('、')} move={disabled?undefined:move}/>
    <div className="iq-meter" aria-live={moving?'off':'polite'}>
      {readings(lab,value).map((v,i)=><span key={i}>{lab.outputs[i][0]}<strong>{v}</strong></span>)}
    </div>
    {controls()}{target && createPortal(controls(true),target)}
    {children}
  </figure>
}
