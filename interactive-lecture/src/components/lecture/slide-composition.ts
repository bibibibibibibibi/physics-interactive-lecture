import type { WebElement, WebPage } from '@/lib/weblec'

// Work in the authored plane. Do not change the source, reveal order, media
// state, or element indices that link speech, questions, and laser targets.
export function composePage(page: WebPage, proof: HTMLElement): WebElement[] {
  const original = page.elements
  const header = original.every(e => e.y >= 88)
  const top = header ? 115 : 27
  const end = 1038
  const nodes = Array.from(proof.children, child => child.firstElementChild as HTMLElement | null)
  const left = Math.min(...original.map(e => e.x))
  const right = Math.max(...original.map(e => e.x + e.w))
  const stretch = Math.min(1.085, 1712 / Math.max(1, right - left))
  const widen = left >= 145 && right <= 1920 && right - left >= 1350
  const heading = (e: WebElement) => e.type === 'text' && e.y === 137 && e.x === 170
  const base = original.map((e, i) => {
    const el = { ...e, paperHeading: heading(e) }
    if (widen) {
      el.x = Math.round(104 + (e.x - left) * stretch)
      el.w = Math.floor(e.w * stretch)
    }
    if (!nodes[i]) return el
    if (((e.type === 'text' && e.align !== 'center') || e.type === 'tex') && !heading(e)) {
      // Some paragraphs have a full-width authoring box but share the
      // line with an illustration. Wrap at the actual column boundary.
      for (const other of original) {
        // Short labels such as “解得” and answer choices often have a
        // wider source box than their column. Limit them before stacking.
        if (other.x - e.x < 140 || other.x >= e.x + e.w + 12 || other.decorative || other.overlay) continue
        const mid = e.y + (e.h ?? 60) / 2
        if (other.y <= mid && other.y + (other.h ?? 0) >= mid)
          el.w = Math.min(el.w, Math.floor((other.x - e.x)*(widen ? stretch : 1)) - 26)
      }
    }
    return el
  })
  const settings = base.map((e, i) => {
    const node = nodes[i]
    if (!node) return []
    node.style.width = e.w + 'px'
    node.style.height = 'auto'
    node.style.minHeight = '0'
    const targets = Array.from(node.querySelectorAll<HTMLElement>('.paper-run, .paper-equation, .paper-cell'))
    const runs = e.paras?.flat()
    // Get sizes from the immutable source each time fonts finish loading.
    // Reusing an already fitted probe would progressively shrink equations.
    return targets.map((run, j) => {
      const size = runs?.[j]?.size ?? e.size ?? 32
      const wanted = e.paperHeading ? 56 : e.type === 'table' ? Math.max(size, 35)
        : e.tex ? Math.max(41, size) : e.type === 'box' ? Math.max(36, size) : Math.max(39, size)
      return { run, wanted, size }
    })
  })
  const scale = base.map(() => 1)
  const flow = base.map((_,i) => i).filter(i => !base[i].overlay && (!base[i].decorative || nodes[i]))
    .sort((a,b) => base[a].y - base[b].y || a-b)
  let output = base
  // Fit a whole reveal sequence together. Only compress an overfull path
  // through the page. An unrelated column or title keeps its large type.
  for (let pass = 0; pass < 14; pass++) {
    const padding = pass === 0 ? 24 : pass === 1 ? 17 : 11
    const gap = (j: number, i: number) => {
      if (base[j].paperHeading) return padding + 8
      if (base[i].step === base[j].step && base[i].type === 'text' && base[j].type === 'text') return Math.max(7, padding - 11)
      return padding
    }
    output = base.map((e,i) => {
      const node = nodes[i]
      if (!node) return { ...e, h: Math.ceil((e.h ?? 0)*scale[i]) }
      const el = { ...e }
      const runs = settings[i].map(({run, wanted, size}) => {
        const px = Math.floor(Math.max(Math.min(size, 24), wanted * scale[i]))
        run.style.fontSize = px + 'px'
        return px
      })
      if (e.type === 'table') {
        el.rowh = Math.round(Math.min(100, e.rowh ?? 70) * scale[i])
        settings[i].forEach(({run}) => { run.style.minHeight = el.rowh + 'px' })
      }
      if (e.tex || e.rows) el.size = runs[0]
      let k = 0
      if (e.paras) el.paras = e.paras.map(row => row.map(r => ({ ...r, size: runs[k++] })))
      return el
    })
    const retry = new Set<number>()
    // Comparable boxes authored side by side should share a top and bottom
    // even if one column wraps. Measure all siblings before placing the row.
    const paired = new Map<number, number>()
    for (let i=0; i<output.length; i++) {
      const e = output[i]
      if (e.type !== 'box' || e.decorative || e.overlay || !nodes[i]) continue
      for (let j=0; j<i; j++) {
        const f = output[j]
        if (f.type !== 'box' || f.decorative || f.overlay || !nodes[j] ||
          Math.abs(f.y-e.y)>16 || Math.abs(f.w-e.w)>90 ||
          Math.min(f.x+f.w, e.x+e.w)>Math.max(f.x,e.x)) continue
        const height = Math.max(nodes[i]!.offsetHeight, nodes[j]!.offsetHeight, paired.get(j) ?? 0)
        paired.set(i,height)
        paired.set(j,height)
      }
    }
    const spans = output.map((e,i) => {
      const node = nodes[i]
      if (node) {
        e.h = (paired.get(i) ?? node.offsetHeight) + (e.type === 'text' || e.type === 'tex' ? 2 : 0)
        const wide = node.scrollWidth > node.clientWidth + 2 ||
          (e.rows && settings[i].some(({run}) => run.scrollWidth > run.clientWidth + 1))
        if (wide) retry.add(i)
      }
      return { start:e.x, stop:e.x+e.w, low:top, high:end-(e.h ?? 0), parent:-1, before:[] as number[] }
    })
    for (const [pos,i] of flow.entries()) {
      const a = spans[i]
      for (let j = 0; j < pos; j++) {
        const idx = flow[j], b = spans[idx]
        if (Math.min(a.stop,b.stop) <= Math.max(a.start,b.start)) continue
        a.before.push(idx)
        const y = b.low + output[idx].h! + gap(idx,i)
        if (y > a.low) { a.low = y; a.parent = idx }
      }
      if (a.low > a.high) {
        for (let k = i; k >= 0; k = spans[k].parent) if (!base[k].paperHeading) retry.add(k)
      }
    }
    if (retry.size && pass < 13) {
      for (const i of retry) {
        if (pass < 2 && spans[i].low > spans[i].high) continue
        scale[i] *= .95
      }
      continue
    }
    for (const i of [...flow].reverse()) {
      for (const j of spans[i].before)
        spans[j].high = Math.min(spans[j].high, spans[i].high - output[j].h! - gap(j,i))
    }
    for (const i of flow) {
      const slot = spans[i], e = output[i]
      for (const j of slot.before) slot.low = Math.max(slot.low, output[j].y + output[j].h! + gap(j,i))
      const anchor = base[i].paperHeading ? top+2 : base[i].y + Math.round(((base[i].h ?? e.h!) - e.h!) / 2)
      e.y = Math.max(slot.low, Math.min(slot.high, anchor))
    }
    // Text-only pages often use a small part of the sheet. Preserve the
    // authored grouping while sharing spare room between teaching steps.
    if (header && !base.some(e=>e.overlay || e.decorative)) {
      const body = output.filter(e => !e.paperHeading)
      const first = Math.min(...body.map(e => e.y))
      const last = Math.max(...body.map(e => e.y + (e.h ?? 0)))
      if (last < 934 && first > 190) {
        const spare = Math.floor((974 - last) * .72)
        const range = Math.max(280, last-first)
        for (const e of body)
          e.y += Math.round(spare*(.32+.68*(e.y-first)/range))
      }
    }
    break
  }
  return output
}
