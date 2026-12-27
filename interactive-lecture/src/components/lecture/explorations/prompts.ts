import type { WebPage } from '@/lib/weblec'
import models from '../lesson-prompts.json'
import mechanics from './mechanics.json'
import fields from './fields.json'
import waves from './waves.json'
import thermal from './thermal.json'
import modern from './modern.json'
import mechanicsHints from './mechanics-hints.json'
import fieldsHints from './fields-hints.json'
import wavesHints from './waves-hints.json'
import thermalHints from './thermal-hints.json'
import modernHints from './modern-hints.json'

interface Prompt { question: string; hint?: string; answer: string }
const examples: Record<string, Record<string, Prompt>> = models
const checks: Record<string, Record<string, string[]>> = { ...mechanics, ...fields, ...waves, ...thermal, ...modern }
const hints: Record<string, Record<string, string>> = {
  ...mechanicsHints, ...fieldsHints, ...wavesHints, ...thermalHints, ...modernHints,
}

export function questions(id: string, page: WebPage): Prompt[] {
  if (page.studyPrompts?.length) return page.studyPrompts
  const authored = examples[id]?.[page.id]
  if (authored) return [authored]
  if (page.heading === '封面') return []
  const entry = checks[id]?.[page.id]
  if (entry) {
    const [question,hint,answer] = entry
    return [{ question, hint, answer }]
  }
  // Keep the hotspot wording and worked answers in their original source.
  // The first question is the guided one. Subsequent items are optional.
  const seen = new Set<string>()
  return page.bullets.flatMap(b => b.qa ?? []).flatMap(({ q, a }) => {
    if (!q || !a || seen.has(q)) return []
    seen.add(q)
    return [{ question: q, answer: a, hint: seen.size === 1 ? hints[id]?.[page.id] : undefined }]
  })
}
