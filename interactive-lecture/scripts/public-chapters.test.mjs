import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import { readPublicChapter } from './public-chapters.mjs'

test('public chapter data preserves textbook and formula content and omits all homework blocks', () => {
  const dir = new URL('../public/learn/data/chapters/', import.meta.url)
  const files = readdirSync(dir).filter(name => /^ch\d+\.json$/.test(name))
  let homeworkCount = 0
  for (const name of files) {
    const file = new URL(name, dir)
    const chapter = JSON.parse(readFileSync(file, 'utf8'))
    const expected = chapter.blocks.filter(block => block.type !== 'homework')
    homeworkCount += chapter.blocks.length - expected.length
    const published = JSON.parse(readPublicChapter(file))
    assert.deepEqual(published, { ...chapter, blocks: expected }, name)
    assert.doesNotMatch(JSON.stringify(published), /"type":"homework"/, name)
  }
  assert.ok(homeworkCount > 0)
})
