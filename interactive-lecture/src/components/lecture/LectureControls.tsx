import { Captions, ChevronLeft, ChevronRight, Fullscreen, Minimize2, Pause, Play, StepBack, StepForward, UserRound } from 'lucide-react'
import { useRef, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import { RATES } from '@/lib/lecture'
import type { WebLec } from '@/lib/weblec'
import './lecture-controls.css'

interface Controls {
  lecture: WebLec
  index: number
  time: number
  playing: boolean
  locked: boolean
  rate: number
  rateChange: (r: number) => void
  seek: (time: number, autoplay?: boolean) => void
  play: () => void
  canStepBack: boolean
  canStepForward: boolean
  step: (dir: number) => void
  page: (dir: number) => void
  zoom: ReactNode
  fullscreen: boolean
  toggleFs: () => void
  teacher: boolean
  toggleTeacher: () => void
  caption: boolean
  toggleCaption: () => void
  outline?: () => void
}

function clock(s: number) {
  // A constant clock width keeps the thumb under the finger past 10:00.
  return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(Math.floor(s % 60)).padStart(2, '0')
}

export function LectureControls({ lecture, index, time, playing, locked, rate, rateChange, seek, play,
  canStepBack, canStepForward, step, page, zoom, fullscreen, toggleFs, teacher, toggleTeacher, caption, toggleCaption, outline }: Controls) {
  const slide = lecture.slides[index]
  const total = lecture.slides.length
  const label = (index + 1) + ' / ' + total
  const description = slide?.heading === '封面' ? '引入' : slide?.heading
  // Preview a drag on the scale only. Seeking on every input event lets a
  // question under the moving thumb disable the slider before release.
  const drag = useRef<{ pointer: number; resume: boolean; start: number } | null>(null)
  const [preview, setPreview] = useState<number | null>(null)
  const position = preview ?? time
  function finishDrag(pointer: number, destination?: number) {
    const current = drag.current
    if (!current || current.pointer !== pointer) return
    drag.current = null
    setPreview(null)
    seek(destination ?? current.start, current.resume)
  }
  return <div className="lecture-transport">
    <div className="transport-track">
      <input type="range" min="0" max={lecture.duration} step="0.1" value={position} disabled={locked}
        aria-label="讲解进度" aria-valuetext={clock(position) + '，共 ' + clock(lecture.duration)}
        style={{ '--progress': 100 * position / lecture.duration + '%' } as CSSProperties}
        onPointerDown={e => {
          if (!e.isPrimary || e.button !== 0 || locked) return
          e.currentTarget.setPointerCapture(e.pointerId)
          drag.current = { pointer: e.pointerId, resume: playing, start: time }
          if (playing) play()
        }}
        onChange={e => {
          if (drag.current) setPreview(e.currentTarget.valueAsNumber)
          else seek(e.currentTarget.valueAsNumber)
        }}
        onPointerUp={e => finishDrag(e.pointerId, e.currentTarget.valueAsNumber)}
        onPointerCancel={e => finishDrag(e.pointerId)}
        onLostPointerCapture={e => finishDrag(e.pointerId, e.currentTarget.valueAsNumber)} />
      <span>{clock(position)} / {clock(lecture.duration)}</span>
    </div>
    <div className="transport-buttons">
      <button type="button" className="transport-play" disabled={locked} title={playing ? '暂停讲解（空格）' : '播放讲解（空格）'}
        aria-label={playing ? '暂停讲解' : '播放讲解'} onClick={play}>
        {playing ? <Pause fill="currentColor" /> : <Play fill="currentColor" />}
      </button>
      <button type="button" title="上一页（Page Up）" aria-label="上一页" disabled={locked || index <= 0} onClick={() => page(-1)}><ChevronLeft /></button>
      <button type="button" title="打开本节目录" aria-label={label + '，打开本节目录'} disabled={locked}
        className="transport-number" onClick={outline}>{label}</button>
      <button type="button" title="下一页（Page Down）" aria-label="下一页" disabled={locked || index + 1 >= total} onClick={() => page(1)}><ChevronRight /></button>
      <span className="transport-name">{description}</span>
      <button type="button" title="暂停并回到上一步（←）" aria-label="上一步" disabled={locked || !canStepBack} onClick={() => step(-1)}><StepBack /></button>
      <button type="button" title="暂停并揭示下一步（→）" aria-label="下一步" disabled={locked || !canStepForward} onClick={() => step(1)}><StepForward /></button>
      <select aria-label="播放速度" title="播放速度" value={rate} onChange={e => rateChange(Number(e.currentTarget.value))}>
        {[0.75, ...RATES, 1.25].sort((a,b) => a - b).map(n => <option key={n} value={n}>{n}×</option>)}
      </select>
      <button type="button" title="同步字幕" aria-label="同步字幕" aria-pressed={caption} onClick={toggleCaption}><Captions /></button>
      {lecture.showTeacher !== false && <button type="button" className="transport-teacher" aria-label="显示虚拟讲师" title="在正文页显示虚拟讲师"
        aria-pressed={teacher} onClick={toggleTeacher}><UserRound /></button>}
      {zoom}
      <button type="button" title={fullscreen ? '退出全屏（F）' : '全屏（F）'} aria-label={fullscreen ? '退出全屏' : '全屏'} onClick={toggleFs}>
        {fullscreen ? <Minimize2 /> : <Fullscreen />}
      </button>
    </div>
  </div>
}
