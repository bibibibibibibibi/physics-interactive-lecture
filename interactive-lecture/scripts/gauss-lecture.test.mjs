import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import katex from 'katex'
import ts from 'typescript'
import { solidAngleGeometry } from '../src/components/lecture/gauss/solid-angle.js'
import { projectLecture } from './lecture-layouts.mjs'

const file = name => new URL('../' + name, import.meta.url)
const text = name => readFileSync(file(name), 'utf8')
const scene = 'src/components/lecture/gauss/'
const recording = 'public/weblec/kin5-3/live/'
const pages = JSON.parse(text(scene + 'timeline.json'))
const lecture = JSON.parse(text(recording + 'weblec.json'))
const near = (a, b, key) => assert.ok(Math.abs(a - b) < 0.00001, key + ' · ' + a + ' / ' + b)

test('5-3 solid-angle rays meet the rim, its normal stays perpendicular and the spherical footprint follows the same rays', () => {
  for (const distance of [1, 1.5, 2]) {
    for (const degrees of [0, 12, 33, 45, 60, 89, 90]) {
      const { r, c, s, alpha, beta, reference, radius, rim, view, onSphere } = solidAngleGeometry(degrees, distance)
      for (const u of [alpha, beta, 0, Math.PI / 2, Math.PI, 3 * Math.PI / 2]) {
        const point = rim(u)
        const [x, y, z] = point
        near((x - r) * c + y * s, 0, 'rim lies in the tangent plane')
        near(Math.hypot(x - r, y, z), radius, 'unchanged element radius')
        const sphere = onSphere(point)
        near(Math.hypot(...sphere), reference, 'sphere radius')
        const [a, b] = view(point)
        const [u1, v1] = view(sphere)
        near(a * v1 - b * u1, 0, 'same projected ray')
        if (u === alpha || u === beta) {
          const [l, m] = view(rim(u - 0.0001))
          const [h, k] = view(rim(u + 0.0001))
          near(a * (k - m) - b * (h - l), 0, 'cone generator is tangent to the apparent rim')
        }
      }
    }
  }
  for (const [degrees, distance, ratio] of [[0, 1, 1], [0, 2, 1/4], [60, 1, 1/2], [60, 2, 1/8], [90, 1, 0]]) {
    near(solidAngleGeometry(degrees, distance).relative, ratio, 'differential solid angle')
  }
})

test('5-3 page 9 distinguishes field-line direction from net flux in both classroom views and tutoring', () => {
  const page = pages.find(p => p.id === 9)
  const pair = page.blocks.find(b => b.key === '09-02')
  const cues = page.cues.slice(pair.first, pair.first + pair.count)
  assert.match(cues.map(c => c[2]).join(''), /等量异号.*电场线从正电荷出发，终止于负电荷。/)
  const projected = projectLecture('kin5-3', lecture).slides[8]
  const card = text(scene + 'cards.txt').split('\n').find(line => line.startsWith('09-02 '))
  assert.doesNotMatch(JSON.stringify([lecture.slides[8], projected, page, card]), /负(?:点)?电荷(?:是|为)汇|负汇/)
  assert.match(projected.elements[3].paras[0][0].t, /净电通量为零，面内仍可有电荷/)
  const question = projected.bullets.find(b => b.elIdx === 3)
  assert.deepEqual(question.qa, projected.elements[3].qa)
  assert.match(question.qa[0].a, /净电通量就等于零.*中点.*都指向负电荷/)
  assert.match(question.qa[1].a, /正试探电荷.*正电荷排斥.*负电荷吸引/)
  for (const [, tex] of question.qa[0].a.matchAll(/\$([^$]+)\$/g)) {
    katex.renderToString(tex, { strict: 'error', throwOnError: true })
  }
})

test('5-3 plays the corresponding narration without silences left over from the old recording', async () => {
  const audio = readFileSync(file(recording + 'audio.mp3'))
  assert.equal(createHash('sha256').update(audio).digest('hex'), lecture.narrationTrack.sha256)
  const { outputText } = ts.transpileModule(text('src/lib/lecture-corrections.ts'), {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext },
  })
  const { lectureCorrection } = await import('data:text/javascript;charset=utf-8,' + encodeURIComponent(outputText))
  const previous = JSON.parse(text('public/weblec/kin5-3/weblec.json'))
  for (const cue of [...previous.subtitles, ...lecture.subtitles]) {
    assert.equal(lectureCorrection('kin5-3', (cue.start + cue.end) / 2, lecture.subtitles), undefined)
  }
  const original = lecture.subtitles.filter(s => s.voice === 'teacher')
  assert.ok(original.length && original.every(s => s.slide === 7))
  assert.ok(lecture.subtitles.some(s => s.slide === 7 && s.voice === 'ai-pickup'))
})

test('5-3 narration, captions and teaching steps share one clock without gaps between steps', () => {
  assert.equal(pages.length, 17)
  assert.equal(lecture.slides.length, pages.length)
  assert.equal(lecture.subtitles.length, 385)
  assert.equal(pages.flatMap(p => p.blocks).length, 108)
  let cueIndex = 0
  for (const [i, p] of pages.entries()) {
    const slide = lecture.slides[i]
    assert.equal(p.id, i + 1)
    assert.equal(slide.id, p.id)
    near(p.start, pages[i - 1]?.end ?? 0, p.title)
    near(p.start, slide.t_start, p.title)
    near(p.end, slide.t_end, p.title)
    near(p.end - p.start, p.duration, p.title)
    near(p.duration, slide.duration, p.title)
    assert.equal(slide.narration, p.cues.map(c => c[2]).join(''))
    let first = 0
    for (const [j, b] of p.blocks.entries()) {
      near(b.start, p.blocks[j - 1]?.end ?? 0, b.key)
      assert.ok(b.end > b.start && b.count > 0, b.key)
      assert.equal(b.first, first, b.key)
      for (const [start, end, line] of p.cues.slice(first, first + b.count)) {
        const sub = lecture.subtitles[cueIndex]
        assert.ok(start >= b.start && start < b.end && end > start, b.key)
        assert.ok(sub.start >= (lecture.subtitles[cueIndex - 1]?.end ?? 0), b.key)
        near(sub.start, p.start + start, b.key)
        near(sub.end, p.start + end, b.key)
        assert.equal(sub.slide, p.id)
        assert.equal(sub.text, line)
        cueIndex++
      }
      first += b.count
    }
    assert.equal(first, p.cues.length)
    near(p.blocks.at(-1).end, p.duration, p.title)
  }
  assert.equal(cueIndex, lecture.subtitles.length)
  near(pages.at(-1).end, lecture.duration, 'end of audio')
})

test('5-3 includes one card per teaching step, the custom sphere board and parseable equations', () => {
  const cards = text(scene + 'cards.txt')
  const sphere = text(scene + 'scene.html')
  const expected = pages.filter(p => p.id !== 7).flatMap(p => p.blocks.map(b => b.key))
  assert.deepEqual(cards.trim().split('\n').filter(Boolean).map(line => line.slice(0, 5)), expected)
  assert.match(sphere, /id="original"/)
  for (const [, tex] of (cards + sphere).matchAll(/«([^»]+)»/g)) {
    katex.renderToString(tex, { strict: 'error', trust: false, throwOnError: true })
  }
})
