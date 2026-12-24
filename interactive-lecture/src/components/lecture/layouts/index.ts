import type { WebElement, WebLec, WebPage, WebRun } from '@/lib/weblec'
import { revealSteps } from '../../../lib/lecture-steps'
import { dynamics } from './dynamics'
import { momentum } from './momentum'
import { rotation } from './rotation'
import { materials } from './materials'
import { magnetism } from './magnetism'
import { induction } from './induction'
import { oscillations } from './oscillations'
import { waves } from './waves'
import { optics } from './optics'
import { kinetics } from './kinetics'
import { relativity } from './relativity'
import { quantum } from './quantum'
import { particles } from './particles'
import { foundations } from './foundations'
import { electrostatics } from './electrostatics'
import { thermodynamics } from './thermodynamics'

/**
 * A page-specific typesetting pass for the classroom and the presenter. The
 * coordinates use the same units as the source deck, before font measurement.
 * Keep the media, narration, reveal steps and hotspot indices in the deck.
 */
type Edit = Pick<
  Partial<WebElement>,
  'x' | 'y' | 'w' | 'h' | 'align' | 'name' | 'overlay' | 'src' | 'tex' | 'rows' | 'rowh' | 'fill'
> & {
  text?: string
  size?: number
  tone?: 'key' | 'ink' | 'blue' | 'muted' | 'teal'
  lead?: boolean
  bold?: boolean
  box?: boolean
}
type Supplement = { name: string; step: number; x: number; y: number; w: number; h: number }
type PageEdits = Record<number, Edit> & { figure?: Supplement; title?: string }
export type Layouts = Record<string, Record<number, PageEdits>>
export const layouts: Layouts = {
  ...foundations,
  ...particles,
  ...quantum,
  ...relativity,
  ...kinetics,
  ...optics,
  ...waves,
  ...oscillations,
  ...induction,
  ...magnetism,
  ...materials,
  ...rotation,
  ...momentum,
  ...dynamics,
  ...electrostatics,
  ...thermodynamics,
}

const colors = { key: '#C00000', ink: '#111111', blue: '#0000CD', muted: '#666', teal: '#006f66' }

function editElement(el: WebElement, change: Edit): WebElement {
  const { text, tone, bold, box, size, lead, ...coords } = change
  const out = { ...el, ...coords }
  if (box) out.type = 'box'
  if (size !== undefined) out.size = size
  if (tone) out.color = colors[tone]
  if (text !== undefined) {
    // Each paragraph is an intentional break, kept in large-text reading too.
    out.paras = text.split('\n').map((t, i) => {
      const original = el.paras?.[i]?.[0] ?? el.paras?.at(-1)?.[0]
      return [{ ...original, t }]
    })
  }
  if (out.paras && (size || tone || bold !== undefined)) {
    out.paras = out.paras.map((row) =>
      row.map((r) => {
        const run: WebRun = { ...r }
        if (tone) run.color = colors[tone]
        if (bold !== undefined) run.b = bold
        if (size) run.size = size
        return run
      }),
    )
  }
  if (lead && out.paras)
    out.paras = out.paras.map((row, i) =>
      row.map((run) => ({
        ...run,
        b: i === 0,
        color: i === 0 ? colors[tone ?? 'blue'] : colors.ink,
      })),
    )
  return out
}

export function projectPage(id: string, page: WebPage): WebPage {
  const edits = layouts[id]?.[page.id]
  if (!edits) return page
  const elements = page.elements.map((el, i) => (edits[i] ? editElement(el, edits[i]) : el))
  // Append, never insert. A title or diagram must not renumber any laser,
  // audio or question targets in the recording or add a click to the player.
  const { figure, title } = edits
  if (figure && !elements.some((e) => e.type === 'diagram' && e.name === figure.name)) {
    elements.push({ type: 'diagram', ...figure })
  }
  if (title && !elements.some((e) => e.paperHeading)) {
    elements.push({
      type: 'text',
      paperHeading: true,
      step: revealSteps(page, page.id - 1, true)[0],
      x: 170,
      y: 137,
      w: 1580,
      h: 90,
      paras: [[{ t: title, b: true, size: 56 }]],
    })
  }
  // Use the title students see for page jump, the outline and screen readers.
  // The original short label is more useful in a native select for a formula.
  const titleIndex = elements.findIndex((e, i) => edits[i]?.text && e.type === 'text' && e.x === 170 && e.y === 137)
  const label = title ?? edits[titleIndex]?.text
  const heading = label && !/[$\n]/.test(label) && page.heading !== '封面' ? label : page.heading
  return { ...page, elements, heading }
}

export function projectLecture(id: string | null, lecture: WebLec): WebLec {
  if (!id || !Object.hasOwn(layouts, id)) return lecture
  return { ...lecture, slides: lecture.slides.map((p) => projectPage(id, p)) }
}
