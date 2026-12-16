import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'
import type { TeacherImg } from '@/lib/lecture'
import { teacherDrawing, type TeacherCue } from '@/lib/teacherMotion'
import './teacher-artwork.css'

const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)')
const prefersReducedMotion = () => motionPreference.matches
function subscribeMotion(listener: () => void) {
  motionPreference.addEventListener('change', listener)
  return () => motionPreference.removeEventListener('change', listener)
}
const animatedCharacters = new Set(['aqiang', 'zhongshan', 'professor'])
type Sheet = 'gesture-sequence' | 'cue-sequence'
type Asset = TeacherImg | Sheet

function isSheet(asset: Asset): asset is Sheet {
  return asset === 'gesture-sequence' || asset === 'cue-sequence'
}

function artUrl(character: string, asset: Asset) {
  return `/poses/${character}/${isSheet(asset) ? asset + '.webp' : 'pose_' + asset + '.png'}`
}

interface Props {
  character: string
  pose: TeacherImg
  cue: TeacherCue
  time: number
}

function DrawingLayer({ character, asset, cell, front, enter }: {
  character: string; asset: Asset; cell?: number; front: boolean; enter: boolean
}) {
  const layer = useRef<HTMLSpanElement>(null)
  // Leave the crop in place while this layer fades or awaits the next asset.
  useLayoutEffect(() => {
    if (cell === undefined || !layer.current) return
    layer.current.dataset.cell = String(cell)
    layer.current.style.setProperty('--frame-x', `${-(cell % 4) * 25}%`)
    layer.current.style.setProperty('--frame-y', `${-Math.floor(cell / 4) * 100 / 3}%`)
  }, [cell])
  return <span ref={layer} aria-hidden="true" data-teacher-art={asset} data-front={front}
    className={enter ? 'teacher-art-layer teacher-art-enter' : 'teacher-art-layer'}>
    <img alt="" draggable={false} src={artUrl(character, asset)}
      className={isSheet(asset) ? 'teacher-art-sheet' : 'teacher-art-still'} />
  </span>
}

/** Keep the last decoded drawing on screen until the next one is available. */
export default function TeacherArtwork({ character, pose, cue, time }: Props) {
  const reduce = useSyncExternalStore(subscribeMotion, prefersReducedMotion)
  const drawing = reduce || !animatedCharacters.has(character) ? null : teacherDrawing(cue, time)
  const wanted = drawing?.sheet ?? pose
  const [layers, setLayers] = useState<{ front: Asset; back?: Asset }>({ front: pose })

  useEffect(() => {
    let current = true
    function reveal(asset: Asset) {
      if (!current) return
      setLayers(old => old.front === asset ? old : { front: asset, back: old.front })
    }
    const next = new Image()
    next.src = artUrl(character, wanted)
    next.decode().then(() => reveal(wanted)).catch(() => {
      if (isSheet(wanted)) reveal(pose)
    })
    return () => { current = false }
  }, [character, wanted, pose])

  // A small weight shift about the feet. Use audio time for this as well,
  // so a paused character stays exactly where the lecturer stopped.
  const sway = reduce ? 0 : Math.sin(time * 1.6) * .35
  return <span className="teacher-art-window" style={{ transform: `rotate(${sway}deg)` }}>
    {layers.back && <DrawingLayer key={layers.back} character={character} asset={layers.back} front={false} enter={false} />}
    <DrawingLayer key={layers.front} character={character} asset={layers.front} front enter={!!layers.back}
      cell={drawing?.sheet === layers.front ? drawing.cell : undefined} />
  </span>
}
