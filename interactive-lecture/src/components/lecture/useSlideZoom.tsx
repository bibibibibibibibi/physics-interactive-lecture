import { useCallback, useEffect, useRef, useState } from 'react'
import type { PointerEvent } from 'react'
import { ZoomIn, ZoomOut } from 'lucide-react'

/** Keep form editing and native range navigation intact. After a seek the
 * narration slider retains focus, but playback and display shortcuts still work. */
export function slideControlOwnsKey(e: KeyboardEvent) {
  const target = e.target
  if (!(target instanceof HTMLElement)) return false
  if (target.matches('.ct-slide .gt-plot-controls input[type="range"]') &&
      ['z', 'escape'].includes(e.key.toLowerCase())) return false
  if (target.matches(':is(.transport-track, .concept-experiment, .exploration) input[type="range"]')) {
    return e.code !== 'Space' && ![' ', 'b', 'f', 'z', 'escape'].includes(e.key.toLowerCase())
  }
  return !!target.closest('input, textarea, select, [contenteditable]')
}

// Zoom the actual vector sheet, keeping media mounted. The transparent layer
// takes pointer input while magnified so panning cannot operate an experiment.
export function useSlideZoom(index: number, enabled: boolean) {
  const touch = useRef(false)
  const [target, setTarget] = useState<number>()
  const active = enabled && target === index
  const toggle = useCallback(() => setTarget(active ? undefined : index), [active, index])
  useEffect(() => {
    if (!enabled) return
    function key(e: KeyboardEvent) {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || e.defaultPrevented ||
        document.querySelector('dialog[open]') || slideControlOwnsKey(e)) return
      if (e.key.toLowerCase() === 'z' || (active && e.key === 'Escape')) {
        e.preventDefault()
        toggle()
      }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [active, enabled, toggle])
  // Reset on page navigation and on entry into pen or quiz mode.
  useEffect(() => () => setTarget(undefined), [index, enabled])

  function locate(e: PointerEvent<HTMLDivElement>) {
    touch.current = e.pointerType === 'touch'
    const node = e.currentTarget
    const rect = node.getBoundingClientRect()
    const sheet = node.parentElement?.querySelector<HTMLElement>('.lecture-paper')
    if (!sheet || !rect.width || !rect.height) return
    const pan = (v: number) => -100 * Math.min(1, Math.max(0, v)) + '%'
    sheet.style.setProperty('--pan-x', pan((e.clientX - rect.left) / rect.width))
    sheet.style.setProperty('--pan-y', pan((e.clientY - rect.top) / rect.height))
  }

  return {
    transform: active ? ' translate(var(--pan-x,-50%),var(--pan-y,-50%)) scale(2)' : '',
    button: enabled && <button type="button" className="slide-zoom" aria-pressed={active}
      aria-label={active ? '还原画面' : '放大画面'} title={active ? '移动指针查看细节，单击画面还原（Z）' : '放大画面并移动指针查看细节（Z）'}
      onClick={toggle}>{active ? <ZoomOut size={19} /> : <ZoomIn size={19} />}</button>,
    layer: active && <div data-slide-pan="" style={{ position: 'absolute', inset: 0, zIndex: 32, touchAction: 'none', cursor: 'zoom-out' }}
      onPointerDown={locate} onPointerMove={locate}
      onClick={e => { e.stopPropagation(); if (e.nativeEvent.detail && !touch.current) toggle() }}
      onContextMenu={e => { e.preventDefault(); e.stopPropagation(); toggle() }} />,
  }
}
