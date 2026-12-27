import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import { build } from 'vite'

const recording = new URL('../public/weblec/shm/live/', import.meta.url)
const scene = new URL('../src/components/lecture/harmonic/', import.meta.url)
const lesson = JSON.parse(readFileSync(new URL('weblec.json', recording), 'utf8'))
const cards = readFileSync(new URL('cards.txt', scene), 'utf8').trim().split(/\r?\n/)

test('9-1 plays the recorded passages in order, with the correct animation and caption ranges', () => {
  const audio = readFileSync(new URL('audio.mp3', recording))
  const hash = createHash('sha256').update(audio).digest('hex')
  assert.equal(lesson.build_ts, parseInt(hash.slice(0, 9), 16))
  assert.equal(lesson.slides.length, 16)
  assert.equal(lesson.studio.length, lesson.slides.length)
  let cue = 0, card = 0, time = 0
  for (const [i, page] of lesson.studio.entries()) {
    const slide = lesson.slides[i]
    assert.equal(page.id, i + 1)
    assert.equal(page.title, slide.heading)
    assert.equal(slide.t_start, time)
    const first = cue
    for (const [j, block] of page.blocks.entries()) {
      assert.equal(block.key, cards[card++].slice(0, 5))
      assert.equal(block.start, time)
      assert.equal(block.start, slide.stepTimes[j + 1])
      assert.equal(block.first, cue)
      assert.ok(block.count > 0)
      let previous = block.start
      for (let n = 0; n < block.count; n++) {
        const line = lesson.subtitles[cue++]
        assert.equal(line.slide, page.id)
        assert.ok(line.start >= previous && line.end > line.start && line.end <= block.end, block.key)
        previous = line.end
      }
      time = block.end
    }
    assert.equal(slide.t_end, time)
    assert.equal(slide.narration, lesson.subtitles.slice(first, cue).map(line => line.text).join(''))
  }
  assert.equal(time, lesson.duration)
  assert.equal(card, cards.length)
  assert.equal(cue, lesson.subtitles.length)
  assert.deepEqual([card, cue], [86, 294])
})

test('9-1 student questions and recorded passages match the teacher deck', async () => {
  const [bundle] = await build({
    configFile: false, publicDir: false, logLevel: 'error',
    build: { write: false, lib: { entry: fileURLToPath(new URL('discussion.ts', scene)), formats: ['es'] } },
  })
  const { springPrompts, springChecks } = await import(
    'data:text/javascript;charset=utf-8,' + encodeURIComponent(bundle.output[0].code)
  )
  assert.deepEqual(Object.keys(springChecks), ['4', '12', '16'])
  for (const [i, slide] of lesson.slides.entries()) {
    const blocks = lesson.studio[i].blocks
    assert.equal(springPrompts[i].length, blocks.length)
    const checks = slide.interactions ?? []
    assert.equal(checks.length, springChecks[slide.id] ? 1 : 0)
    for (const quiz of checks) {
      assert.ok(quiz.t >= slide.t_start && quiz.t < slide.t_end)
      assert.deepEqual({ ...quiz, t: 0 }, springChecks[slide.id])
    }
  }
})
