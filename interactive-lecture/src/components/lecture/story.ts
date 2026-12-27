import { clamp } from './teaching/figures/kit'

// The key links one spoken passage to a manual reveal, its picture and a
// question. Frame values use the diagram's physical variable at caption
// boundaries. Times are read from the mastered audio track, never from text.
export function readStory(text: string) {
  return text.trim().split(/\r?\n\r?\n/).map((section, i) => {
    const [title, ...lines] = section.split(/\r?\n/)
    if (!title.startsWith('@') || +title.slice(1, 3) !== i+1) throw Error('Invalid page '+title)
    return lines.map((line, j) => {
      const [key, stage, heading, body, equation, question, hint, answer, values, reveal] = line.split('|')
      if (!values || key !== title.slice(1,3)+'-'+String(j+1).padStart(2, '0')) throw Error('Invalid passage '+line)
      return {key, step:Number(stage), heading, paragraphs:[body], equation, question, hint, answer,
        motion:values.split(',').map(Number), revealAt:Number(reveal)}
    })
  })
}

// z measures progress through the actual recorded phrases. Recompute the
// physical state from z so pause, rate, seek and replay all give one picture.
export function positionAt(values: number[], z: number) {
  const j = Math.min(Math.floor(z),values.length-1)
  const f = clamp(z-j,0,1)
  return values[j]+((values[j+1]??values[j])-values[j])*f
}
