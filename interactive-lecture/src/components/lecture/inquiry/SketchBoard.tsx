import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type RefObject } from 'react'
import { createPortal } from 'react-dom'
import { Maximize2, Pause, Play, RotateCcw, X, ZoomIn, ZoomOut } from 'lucide-react'
import { Diagram } from './Instrument'
import { setting, snap } from './model'
import { nextMark, type Sketch } from './sketch'
import './sketch.css'
import speakerStyle from './sketch.css?raw'

type Props = {
  model:Sketch; step:number; title:string; teacher:boolean; blocked?:boolean
  closeBook?:()=>void
  audio?:RefObject<HTMLAudioElement|null>; target?:HTMLElement|null; mount?:HTMLElement|null
}
type Motion = {from:number; to:number}

// A separate drawing on the same board, sharing the numerical state between
// the class, the enlarged view and the speaker's controls. Page and step are
// part of the React key, so a trial never silently changes the next derivation.
export const SketchBoard=memo(function SketchBoard({model,step,title,teacher,blocked,audio,target,mount,closeBook}:Props){
  const dialog=useRef<HTMLDialogElement>(null)
  const resume=useRef(false)
  const [open,setOpen]=useState(!!closeBook)
  useLayoutEffect(()=>{if(closeBook&&!dialog.current?.open)dialog.current?.showModal()},[closeBook])
  const [zoom,setZoom]=useState(false)
  const [lo,hi,tick]=model.range
  const base=model.at?.[step]??model.start
  const [v,setValue]=useState(base)
  const [motion,setMotion]=useState<Motion|null>(null)
  const differs=Math.abs(v-base)>tick/100
  const current=setting(model,v)
  const info=model.read(v,step)
  const drawing=useMemo(()=>model.draw(v,step),[model,v,step])
  const reference=setting(model,base)
  const origin=closeBook?'课本':teacher?'板书':'讲解'
  const resetTitle='回到'+origin+'条件，'+model.input[0]+' '+reference
  const toggleTitle=motion?'暂停演示':'演示到下一读数'
  useEffect(()=>{
    const sound=audio?.current
    if(!sound)return
    function follow(){setMotion(null);setValue(base)}
    sound.addEventListener('play',follow)
    return ()=>sound.removeEventListener('play',follow)
  },[audio,base])
  useEffect(()=>{
    if(!motion)return
    let frame=0
    const {from,to}=motion
    const start=performance.now()
    const duration=640+Math.abs(to-from)/(hi-lo)*2650
    function tick(t:number){
      if(blocked||document.hidden||(!dialog.current?.open && document.querySelector('dialog[open]'))){
        setMotion(null)
        return
      }
      const u=Math.max(0,Math.min(1,(t-start)/duration))
      setValue(snap(model,from+(to-from)*u*u*(3-2*u)))
      if(u===1)setMotion(null)
      else frame=requestAnimationFrame(tick)
    }
    frame=requestAnimationFrame(tick)
    return ()=>cancelAnimationFrame(frame)
  },[motion,model,lo,hi,blocked])
  function pause(){
    resume.current=false
    audio?.current?.pause()
    setMotion(null)
  }
  function move(x:number){if(!blocked){pause();setValue(snap(model,x))}}
  function toggle(){
    if(blocked)return
    pause()
    if(!motion)setMotion({from:v,to:nextMark(model,v)})
  }
  function enlarge(){
    if(blocked)return
    resume.current=!!audio?.current&&!audio.current.paused
    audio?.current?.pause()
    setMotion(null)
    setOpen(true)
    dialog.current?.showModal()
  }
  function close(){
    setOpen(false)
    setZoom(false)
    setMotion(null)
    if(resume.current&&!blocked)void audio?.current?.play().catch(()=>{})
    resume.current=false
    closeBook?.()
  }
  function keys(e:KeyboardEvent){
    const k=e.key.toLowerCase()
    if(open&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&(k==='m'||k==='r')){
      e.preventDefault()
      if(!e.repeat){if(k==='m')toggle();else move(base)}
    }
    if(open||k.startsWith('arrow')||['enter',' ','home','end'].includes(k))e.stopPropagation()
  }
  function controls(place:'inline'|'focus'|'speaker'){
    return <div className="iq-sketch-panel" data-place={place} inert={blocked || (place!=='focus' && open)}>
      <div className="iq-sketch-read" aria-live={motion?'off':'polite'}>{info}</div>
      <div className="iq-sketch-setting">
        <b>{model.input[0]}</b>
        <output>{current}</output>
        {differs&&<span>{origin} {reference}</span>}
        {place==='inline'&&<button type="button" className="iq-sketch-open" onClick={enlarge}
          aria-label="放大图示并调节参数" aria-haspopup="dialog"><Maximize2/>放大</button>}
      </div>
      <div className="gt-plot-controls iq-sketch-slider">
        <button type="button" data-motion-toggle="" onClick={toggle} title={toggleTitle}
          aria-label={toggleTitle} aria-pressed={!!motion}>{motion?<Pause/>:<Play/>}</button>
        <input type="range" min={lo} max={hi} step={tick} value={v}
          aria-label={model.input[0]} aria-valuetext={current}
          style={{'--fraction':100*(v-lo)/(hi-lo)+'%'} as CSSProperties}
          onPointerDown={pause} onChange={e=>move(e.currentTarget.valueAsNumber)}/>
        <button type="button" data-motion-reset="" onClick={()=>move(base)} title={resetTitle}
          aria-label={resetTitle}><RotateCcw/></button>
      </div>
    </div>
  }
  function diagram(active:boolean){
    const inverse=model.drag
    const drag=inverse ? (x:number,y:number,previous:number)=>inverse(x,y,previous,step) : undefined
    return <Diagram lab={{range:model.range,drag}} caption={title+'，'+model.input[0]+' '+current+'。'+info}
      className="iq-sketch-diagram" value={v} move={!blocked&&active?move:undefined}>{drawing}</Diagram>
  }
  const enlarged=createPortal(<dialog ref={dialog} className="iq-sketch-focus" aria-label={title}
      onClose={close} onKeyDown={keys} onContextMenu={e=>e.stopPropagation()}>
      <header><strong>{title}</strong><button type="button" aria-pressed={zoom} title={zoom?'看全图':'放大细看'}
        onClick={()=>setZoom(x=>!x)}>{zoom?<ZoomOut/>:<ZoomIn/>}{zoom?'全图':'细看'}</button>
        <button type="button" onClick={()=>dialog.current?.close()}><X/>{closeBook?'返回课本':teacher?'返回板书':'返回课堂'}</button></header>
      {open&&<>
        <div className="iq-sketch-window" data-zoom={zoom}>{diagram(!zoom)}</div>
        {controls('focus')}
      </>}
    </dialog>,mount??document.body)
  if(closeBook)return enlarged
  return <figure className="iq-sketch gt-moving-art" data-at={base} data-value={v}
    onClick={e=>e.stopPropagation()} onKeyDown={keys}>
    {diagram(!open)}
    {controls('inline')}
    {target&&createPortal(<><style>{speakerStyle}</style>{controls('speaker')}</>,target)}
    {enlarged}
  </figure>
})
