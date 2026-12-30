import type { WebPage } from './weblec'

/** The narration includes pauses between pages. Keep the previous slide on
 * screen until the next start cue, including when seeking inside a pause. */
export function narratedPageAt<T extends { t_start: number }>(pages: readonly T[], time: number): T | null {
  for (let i = pages.length - 1; i > 0; i--) {
    if (time >= pages[i].t_start) return pages[i]
  }
  return pages[0] ?? null
}

/** Only opt-in iframe commands add otherwise invisible presentation steps. */
export function revealSteps(page: WebPage, index: number, modern: boolean): number[] {
  if (modern && index === 0 && page.heading === '封面') return [0]
  const values = page.elements.map(el => el.step)
  page.elements.forEach(el => {
    if (el.type !== 'html' || !el.timelineSync || !el.msgs) return
    Object.keys(el.msgs).forEach(key => {
      if (/^\d+$/.test(key)) values.push(Number(key))
    })
  })
  const ordered = [...new Set(values.filter(step => Number.isSafeInteger(step) && step >= 0))]
    .sort((a, b) => a - b)
  // Present the first idea together with a lone heading. Keep every media cue.
  if (modern && ordered.length > 1 && !page.elements.some(el => el.timelineSync)) {
    const first = page.elements.filter(el => el.step === ordered[0])
    if (first.length === 1 && first[0].type === 'text' && first[0].y < 200 && first[0].paras?.[0]?.[0]?.b) {
      return ordered.slice(1)
    }
  }
  return ordered.length ? ordered : [0]
}

// A pause for a question can fall after the last reveal on a page. Visiting
// the next page first would drop it from the current page's question list.
export function nextLectureStop(stops: readonly number[], time: number, nextPage?: number, question?: number) {
  const reveal = stops.find(s => s > time + .05) ?? nextPage
  return question != null && question > time && (reveal == null || question < reveal) ? question : reveal
}

// The first meaningful reveal is visible when navigating to a page, even
// if narration starts a few seconds before the first formula.
export function stepStops(page: WebPage, index: number): number[] {
  return [...new Set(revealSteps(page, index, true).map((step, i) =>
    i === 0 ? page.t_start : page.stepTimes[step]).filter(Number.isFinite))]
}

/** Match the player's 50 ms reveal tolerance. Keep an end-of-lecture
 * bookmark just inside the last page so returning cannot restart it. */
export function narrationCursor(page: WebPage, index: number, time: number) {
  const at = Math.min(page.t_end - .001, Math.max(page.t_start, time))
  const stops = stepStops(page, index)
  const next = stops.findIndex(start => start > at + .05)
  return { at: at.toFixed(3), step: next < 0 ? stops.length : next }
}
