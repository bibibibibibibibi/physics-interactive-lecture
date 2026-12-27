import { useId } from 'react'
import { draw } from './plotArt'

// Keep the reference cases still while the teacher moves the third charge.
export function ChargeReference({ position, label }: { position: number; label: string }) {
  return <Drawing kind="sphere" box="-282 -246 604 456"
    art={draw.chargePosition(position, true, true)} label={label} />
}

export function Drawing({ kind, box, art, label }: { kind: string; box: string; art: string; label: string }) {
  const id = useId().replace(/[^a-z0-9]/gi, '')
  // More than one instance can appear on a comparison page or in a lab.
  // Local gradient ids must not collide with another figure or a hidden slide.
  const content = (draw.defs + art).replace(/(id="|url\(#)/g, '$1' + id + '-')
  return <svg className="gt-figure" data-figure={kind} viewBox={box} aria-label={label}
    role="img" dangerouslySetInnerHTML={{ __html: content }} />
}
