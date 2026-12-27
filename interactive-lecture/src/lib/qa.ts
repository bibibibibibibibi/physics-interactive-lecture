import { bigrams, overlap, stripMath } from '@/lib/lecture'
import type { Lecture, QA, Slide } from '@/lib/lecture'

/** 提问上下文：要点或字幕句，都归一到当前页 */
export interface AskContext {
  slide: Slide
  label: string
  qa: QA[]
  qaAll: QA[]
  contextText: string
}

/** 离线答疑库：先匹配预设问答，再退到讲解原文，最后给出候选问题 */
export function offlineAnswer(question: string, ctx: AskContext, lecture: Lecture): string {
  const qBg = bigrams(question)
  let best: { score: number; a: string } = { score: 0, a: '' }
  for (const s of lecture.slides) {
    for (const b of s.bullets) {
      for (const qa of b.qa) {
        let score = overlap(qBg, bigrams(qa.q + ' ' + b.text))
        if (s.id === ctx.slide.id) score *= 1.3
        if (score > best.score) best = { score, a: qa.a }
      }
    }
  }
  if (best.score >= 2) return best.a
  let bestS: { score: number; text: string } = { score: 0, text: '' }
  for (const s of lecture.slides) {
    for (const sent of s.narration.split(/[。！？]/)) {
      if (!sent.trim()) continue
      const score = overlap(qBg, bigrams(sent))
      if (score > bestS.score) bestS = { score, text: sent.trim() }
    }
  }
  if (bestS.score >= 2) {
    return `讲解中与此最相关的一段是：「${bestS.text}」。如果还有疑问，可以换个问法试试。`
  }
  // 答不上来时，给出学生可能想问的候选问题
  const cands = lecture.slides
    .flatMap(s => s.bullets.flatMap(b => b.qa.map(qa => ({
      q: qa.q,
      score: overlap(qBg, bigrams(qa.q + ' ' + b.text)) + (s.id === ctx.slide.id ? 0.5 : 0),
    }))))
    .sort((x, y) => y.score - x.score)
    .slice(0, 3)
    .map(x => x.q)
  if (cands.length === 0) return '这个问题超出了本节课答疑库的范围。'
  return '这个问题我暂时没能直接解答。你是不是想问：\n' + cands.map(q => `· ${q}`).join('\n')
}

// Search only the selected lesson. An exact hotspot always wins over a
// keyword match. For typed questions require distinctive overlapping terms.
export function lessonAnswer(question: string, ctx: AskContext, lecture: Lecture,
    tutorial: (QA & { page: number })[] = []): { text: string; page?: number } {
  const normalized = (s: string) => s.replace(/为什么|怎么|如何|怎样|是不是|一定|请问|讲解|这个|这句话|计算|一下|什么|就是|是否|还是|可以|不能|因为|题目|理解|[，。？！\s]/g, '')
    .replaceAll('1/6','六分之一').replaceAll('1/4','四分之一').toLowerCase()
  const direct = ctx.qa.find(v => v.q === question)
  if (direct) return { text: direct.a, page: ctx.slide.id }
  if (question.startsWith('请讲解这个知识点') && ctx.qa.length) return { text: ctx.qa[0].a, page: ctx.slide.id }
  if (question.startsWith('请讲解这句话')) {
    const match = ctx.slide.bullets.flatMap(b => b.qa).find(v => v.a.includes(ctx.contextText))
    if (match) return { text: match.a, page: ctx.slide.id }
    const sub = lecture.subtitles.find(t => t.slide === ctx.slide.id && t.text === ctx.contextText)
    const index = lecture.subtitles.filter(t => t.slide === ctx.slide.id).findIndex(t => t === sub)
    const bullet = ctx.slide.bullets[Math.max(0, Math.min(index-1,ctx.slide.bullets.length-1))]
    if (bullet?.qa.length) return { text: bullet.qa[0].a, page: ctx.slide.id }
    return { text: '本页从这个问题出发。'+(lecture.slides[1]?.narration ?? ctx.slide.narration), page: lecture.slides[1]?.id ?? 1 }
  }
  const query = normalized(question)
  const terms = bigrams(query)
  const rows = [...tutorial, ...lecture.slides.flatMap(s => s.bullets.flatMap(b => b.qa.map(q => ({...q,page:s.id}))))]
  const ranked = rows.map(row => {
    const page = lecture.slides[row.page-1]
    const tokens = bigrams(normalized(row.q))
    const exact = row.q === question
    const matched = overlap(terms,tokens)
    const inAnswer = overlap(terms,bigrams(normalized(row.a)))
    const inTitle = overlap(terms,bigrams(normalized(page?.heading ?? '')))
    const count = Math.max(matched,inAnswer,inTitle)
    const weight = matched*3 + inAnswer + inTitle + (ctx.slide.id===row.page ? .45 : 0)
    return { ...row, score: exact ? Number.MAX_VALUE : weight, count, exact }
  }).sort((a,b) => b.score-a.score)
  const best = ranked[0]
  if (best && (best.exact || best.count >= Math.max(1, Math.min(4,Math.ceil(terms.size*.45))))) {
    return { text: best.a, page: best.page }
  }
  return { text: '本讲中没有找到足够相关的依据。请点选对应的公式或字幕，也可以输入要比较的物理量。' }
}

/** 在线 AI 答疑（/api/ask 代理由 vite.config.ts 提供），失败时退回离线答疑库 */
export async function aiAnswer(question: string, ctx: AskContext, lecture: Lecture): Promise<{ text: string; online: boolean }> {
  if (window.__WEBLEC__) return { text: offlineAnswer(question, ctx, lecture), online: false }
  try {
    const resp = await fetch('/api/ask', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        question,
        context: {
          lecture: lecture.title,
          slide: ctx.slide.heading,
          bullet: stripMath(ctx.contextText),
          narration: ctx.slide.narration,
          qa: ctx.qaAll.map(x => `Q:${x.q} A:${x.a}`).join('；'),
        },
      }),
      signal: AbortSignal.timeout(35000),
    })
    if (!resp.ok) throw new Error(String(resp.status))
    const data = await resp.json()
    if (!data.answer) throw new Error('empty')
    return { text: data.answer, online: true }
  } catch {
    return { text: offlineAnswer(question, ctx, lecture), online: false }
  }
}
