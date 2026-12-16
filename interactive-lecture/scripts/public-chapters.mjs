import { readFileSync } from 'node:fs'

// These authoring files combine textbook blocks with a legacy homework bank.
// Classroom examples, concept checks, and the formula index use the other blocks.
export function readPublicChapter(filename) {
  const chapter = JSON.parse(readFileSync(filename, 'utf8'))
  return Buffer.from(JSON.stringify(chapter, (_key, value) => {
    if (Array.isArray(value)) return value.filter(block => block?.type !== 'homework')
    return value?.type === 'homework' ? undefined : value
  }))
}
