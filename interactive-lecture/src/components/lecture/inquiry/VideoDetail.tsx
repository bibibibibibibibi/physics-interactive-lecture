import { useLayoutEffect, useRef, useState, type RefObject } from 'react'
import { createPortal } from 'react-dom'
import { Maximize2, Pause, Play, X, ZoomIn, ZoomOut } from 'lucide-react'
import { COURSE_BASE } from '@/lib/course'

const prompts:Record<string,[string,string]> = {
  'train.mp4':['列车减速','车速下降时，减少的动能可能去了哪里？'],
  'move-coil.mp4':['线圈的相对位置','比较靠近、停住、远离时指针的偏转。'],
  'change-current.mp4':['励磁电流','线圈位置不动时，指针在哪些时刻偏转？'],
  'moving-rod.mp4':['运动的导体棒','先看棒的运动方向，再判断回路面积怎样变。'],
  'source/media1.mp4':['飞机尾迹','白线从哪里开始？飞机离开后，白线还在吗？'],
  'source/media2.mp4':['云室中的径迹','留意细线出现、变宽和消失的时间。'],
  'source/media3.mp4':['压缩录像一','先看活塞下降了多少，再看曲线上相邻两点的高度差。'],
  'source/media4.mp4':['压缩录像二','活塞下移时，液面和曲线上的点分别怎样移动？'],
  'source/media5.mp4':['压缩录像三','压强明显增加时，体积还能减少多少？'],
  'source/media7.mp4':['过热液体','仅看录像，请勿模仿。观察汽泡何时开始迅速长大。'],
}

interface Props {
  src:string
  teacher:boolean
  blocked?:boolean
  audio?:RefObject<HTMLAudioElement|null>
}

// Keep the embedded movie bound to the lecture clock. Seek on a separate,
// always silent copy. A teacher can leave the chosen frame on the board.
export function VideoDetail({src,teacher,blocked,audio}:Props) {
  const [name,guide]=prompts[src]??['课堂录像','比较前后两个时刻。']
  const [mount,setMount]=useState<Element|null>(null)
  const button=useRef<HTMLButtonElement>(null)
  const dialog=useRef<HTMLDialogElement>(null)
  const film=useRef<HTMLVideoElement>(null)
  const pan=useRef<[number,number,number,number]|null>(null)
  const initial=useRef(0)
  const resume=useRef(false)
  const [zoom,setZoom]=useState(false)
  const [playing,setPlaying]=useState(false)
  const [duration,setDuration]=useState(0)
  const [time,setTime]=useState(0)
  const [error,setError]=useState(false)
  const source=()=>button.current?.closest('.iq-object')?.querySelector('video')
  useLayoutEffect(()=>{if(mount&&!dialog.current?.open)dialog.current?.showModal()},[mount])
  function open(){
    const v=source()
    if(!v||blocked)return
    initial.current=v.currentTime
    resume.current=!!audio?.current&&!audio.current.paused
    audio?.current?.pause()
    if(teacher)v.closest('.iq-art')?.querySelectorAll('video').forEach(c=>c.pause())
    setDuration(0)
    setTime(initial.current)
    setZoom(false)
    setPlaying(false)
    setError(false)
    setMount(document.fullscreenElement??document.body)
  }
  function close(){
    const v=film.current,board=source()
    v?.pause()
    // A seek immediately updates currentTime but can drop readyState to
    // HAVE_METADATA until the decoder paints the selected frame.
    if(teacher&&v&&board&&!v.error&&v.readyState>=HTMLMediaElement.HAVE_METADATA)
      board.currentTime=v.currentTime
    pan.current=null
    setMount(null)
    if(resume.current&&!blocked)void audio?.current?.play().catch(()=>{})
    resume.current=false
  }
  function seek(t:number){
    const v=film.current
    if(!v||!duration)return
    v.pause()
    v.currentTime=Math.min(duration,Math.max(0,t))
    setTime(v.currentTime)
  }
  function toggle(){
    const v=film.current
    if(!v)return
    if(v.paused)void v.play().catch(()=>{if(v.isConnected&&v.error)setError(true)})
    else v.pause()
  }
  return <>
    <button type="button" ref={button} className="iq-film-open" data-teacher={teacher} aria-haspopup="dialog"
      disabled={blocked} aria-label={'放大录像　'+name} onClick={e=>{e.stopPropagation();open()}}>
      <span><Maximize2/>{src==='source/media7.mp4'?'只看录像，勿模仿':'放大'}</span>
    </button>
    {mount&&createPortal(
      <dialog ref={dialog} className="iq-sketch-focus iq-film-focus" aria-label={name} onClose={close}
        onClick={e=>e.stopPropagation()} onContextMenu={e=>e.stopPropagation()} onKeyDown={e=>e.stopPropagation()}>
        <header><strong>{name}</strong>
          <button type="button" aria-pressed={zoom} onClick={()=>setZoom(x=>!x)}>
            {zoom?<ZoomOut/>:<ZoomIn/>}{zoom?'全图':'细看'}</button>
          <button type="button" onClick={()=>dialog.current?.close()}><X/>{teacher?'返回板书':'返回课堂'}</button>
        </header>
        <div className="iq-film-frame" data-zoom={zoom} tabIndex={0} role="region" aria-label={name+'画面'}
          onPointerDown={e=>{
            if(!zoom||!e.isPrimary||e.pointerType==='touch'||e.button!==0)return
            const box=e.currentTarget
            pan.current=[e.clientX,e.clientY,box.scrollLeft,box.scrollTop]
            box.setPointerCapture(e.pointerId)
          }}
          onPointerMove={e=>{
            const box=e.currentTarget
            if(!pan.current||!box.hasPointerCapture(e.pointerId))return
            const [x,y,l,t]=pan.current
            box.scrollTo(l+x-e.clientX,t+y-e.clientY)
          }}
          onLostPointerCapture={()=>{pan.current=null}}>
          <video ref={film} src={COURSE_BASE+src} playsInline muted preload="auto" aria-label={name}
            onLoadedMetadata={e=>{
              const v=e.currentTarget
              setDuration(v.duration)
              v.currentTime=Math.min(initial.current,v.duration)
            }}
            onTimeUpdate={e=>setTime(e.currentTarget.currentTime)}
            onPlay={()=>setPlaying(true)} onPause={()=>setPlaying(false)} onError={()=>setError(true)}/>
        </div>
        <footer>
          {error?<p role="alert">录像未能打开。请返回原页重试。</p>:<>
            <p>{guide}</p>
            <div className="iq-film-timeline">
              <input type="range" min={0} max={duration} step="any" value={time} aria-label="录像进度"
                aria-valuetext={time.toFixed(1)+' 秒'} onChange={e=>seek(e.currentTarget.valueAsNumber)}/>
              <span>{time.toFixed(1)} / {duration.toFixed(1)} s</span>
            </div>
            <div className="iq-film-play">
              <button type="button" disabled={!duration} onClick={()=>seek((film.current?.currentTime??0)-1)}>退 1 秒</button>
              <button type="button" disabled={!duration} onClick={toggle}>
                {playing?<Pause/>:<Play/>}{playing?'暂停':'播放'}</button>
              <button type="button" disabled={!duration} onClick={()=>seek((film.current?.currentTime??0)+1)}>进 1 秒</button>
            </div>
          </>}
        </footer>
      </dialog>,mount)}
  </>
}
