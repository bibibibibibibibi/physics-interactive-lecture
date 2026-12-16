import type { Pose } from './lecture'

/** Absolute audio times. Scrubbing and replay sample the same drawing. */
export interface TeacherCue {
  pose: Pose
  start: number
  end: number
  words?: string
}

type Beat = readonly [at: number, cell: number]
// The long beats hold the hand on the idea. The short beats carry the
// elbow and wrist into and out of that position (cells in reading order).
const present: Beat[] = [
  [0, 0], [.08, 1], [.18, 2], [.30, 3], [1.16, 2], [1.27, 1], [1.40, 0],
]
const compare: Beat[] = [
  [0, 0], [.09, 1], [.19, 2], [.32, 3], [.90, 4], [1.02, 5],
  [1.14, 6], [1.70, 7], [1.82, 8], [1.95, 9], [2.62, 10], [2.76, 11], [2.92, 0],
]
const openPalms: Beat[] = [
  [0, 0], [.09, 11], [.20, 10], [.34, 9], [1.10, 10], [1.24, 11], [1.40, 0],
]
const greeting: Beat[] = [
  [0, 0], [.11, 1], [.24, 2], [.38, 3], [.56, 4], [.75, 2],
  [.93, 3], [1.12, 4], [1.31, 2], [1.62, 5], [1.82, 0],
]
const conclusion: Beat[] = [
  [0, 6], [.10, 7], [.22, 8], [.36, 9], [1.24, 10], [1.43, 11],
]

function sample(beats: Beat[], seconds: number) {
  let cell = beats[0][1]
  for (const [at, next] of beats) {
    if (seconds < at) break
    cell = next
  }
  return cell
}

export function teacherDrawing(cue: TeacherCue, time: number) {
  const elapsed = Math.max(0, time - cue.start)
  const duration = cue.end - cue.start
  if (cue.pose === 'wave') return { sheet: 'cue-sequence', cell: sample(greeting, elapsed) } as const
  if (cue.pose === 'point_up') {
    // Raise the finger once, hold through the conclusion, release at the end.
    const remaining = Math.max(0, cue.end - time)
    const phase = remaining < .3 ? 1.5 - remaining : Math.min(elapsed, .36)
    return { sheet: 'cue-sequence', cell: sample(conclusion, phase) } as const
  }
  if (cue.pose !== 'explain') return null
  if (!cue.words || duration < .9) return { sheet: 'gesture-sequence', cell: 0 } as const
  const contrasting = /分别|比较|相比|不同|一方面|另一方面|两种|两者|区别|对比/.test(cue.words)
  const beats = duration >= 2.2 && contrasting ? compare
    : Math.round(cue.start * 10) % 2 ? openPalms : present
  // Give longer sentences room to breathe; don't repeat a gesture on a timer.
  const gestureDuration = Math.min(duration, beats[beats.length - 1][0] + 1)
  return { sheet: 'gesture-sequence', cell: sample(beats, elapsed * beats[beats.length - 1][0] / gestureDuration) } as const
}
