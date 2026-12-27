import { useRef, type PointerEvent } from 'react'
import { pointerStop, type MotionSpec } from './motion'
import { diskGrab, pointerValue } from './plotArt'

// Keep the initiating SVG throughout the gesture. In the expanded view the
// pointer may briefly cross the other half of a graph/section pair.
export function usePlotDrag(spec: MotionSpec, v: number, alternate: boolean, setValue: (n: number) => void) {
  const { page } = spec
  const drag = useRef<{ id: number; x: number; v: number; edge?: number; svg: SVGSVGElement } | null>(null)
  function locate(e: PointerEvent<HTMLDivElement>) {
    const area = e.currentTarget
    const svg = drag.current?.svg ?? (e.target as Element).closest('svg') ??
      (area.childElementCount === 1 ? area.querySelector('svg') : null)
    if (!svg) return
    const screen = svg?.getScreenCTM()
    if (!screen) return
    const pos = new DOMPoint(e.clientX, e.clientY).matrixTransform(screen.inverse())
    const disk = spec.unit === 'θ' ? diskGrab(page, pos.x, pos.y, alternate) : null
    if (!drag.current) {
      const edge = disk && disk.radius > 25 && disk.radius < (page === 3 ? 185 : 105)
        && Math.abs(Math.cos((disk.angle - v) * Math.PI / 180)) < .38 ? disk.angle : undefined
      drag.current = { id: e.pointerId, x: pos.x, v, edge, svg }
    }
    const start = drag.current
    const chart = svg.dataset.figure?.endsWith('Graph') ?? false
    let next = pointerValue(chart === spec.graph ? spec : { ...spec, graph: chart }, pos.x, pos.y, alternate)
    if (page === 8) next = start.v + (pos.x - start.x) / 2.2
    if (disk && start.edge != null) next = start.v + (disk.angle - start.edge + 540) % 360 - 180
    setValue(pointerStop(spec, next, e.pointerType === 'touch'))
  }
  function release(e: PointerEvent<HTMLDivElement>) {
    if (drag.current?.id === e.pointerId) drag.current = null
  }
  return {
    onPointerDown(e: PointerEvent<HTMLDivElement>) {
      if (e.button !== 0 || !e.isPrimary) return
      e.currentTarget.setPointerCapture(e.pointerId)
      locate(e)
    },
    onPointerMove(e: PointerEvent<HTMLDivElement>) {
      if (drag.current?.id === e.pointerId) locate(e)
    },
    onPointerUp: release,
    onPointerCancel: release,
    onLostPointerCapture: release,
  }
}
