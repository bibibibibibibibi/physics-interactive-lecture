import lesson from './timeline.json'

export const sheetHeight = 1920 * 0.018 * 86
export const stopsFor = (index: number) => {
  const p = lesson[index]
  return p ? p.blocks.map((b) => +(p.start + b.start).toFixed(5)) : []
}
export const stepsFor = (index: number) => lesson[index]?.blocks.map((_, i) => i + 1) || [1]
export function partAt(index: number, t: number) {
  const p = lesson[index]
  if (!p) return 0
  const id = p.blocks.findIndex((b) => p.start + b.end > t + 0.000001)
  return id < 0 ? p.blocks.length - 1 : id
}
export const stepStart = (page: number, step: number) => stopsFor(page - 1)[step - 1]
export const outlineTitle = (i: number) => lesson[i]?.title
// The presenter has no audio element. Its demonstration is bounded by one
// teaching step. A teacher may replay it or scrub to a specific frame.
export function teachingPart(index: number, step: number) {
  const p = lesson[index] || lesson[0]
  const b = p.blocks[step] ?? p.blocks[0]
  const duration = +(b.end - b.start).toFixed(5)
  // Leave the final frame on the final spoken line, clear of the next step.
  const last = p.cues[b.first + b.count - 1]
  return {
    start: p.start + b.start,
    duration,
    still: Math.min(duration - 0.03, Number(last[1]) - b.start - 0.024),
    name: b.title,
  }
}
