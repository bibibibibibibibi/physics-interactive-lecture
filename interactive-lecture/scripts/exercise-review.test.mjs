import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { explicitFormulas } from '../public/classroom/assignment-math.js'
import { questionResponse } from '../public/classroom/question-response.js'
import katex from '../public/vendor/katex/katex.mjs'
import { loadExerciseBank, loadLessons } from '../server/lessons.mjs'
import { fileURLToPath } from 'node:url'

const app = fileURLToPath(new URL('../', import.meta.url))
const read = path => readFileSync(new URL(path, import.meta.url), 'utf8')
const keys = JSON.parse(read('../server/exercise-solutions.json'))
const lessons = loadLessons(app + 'public', app, JSON.parse(read('../server/exercises.json')).documents)
const bank = loadExerciseBank(app, lessons)
const tex = String.raw

test('the exercise review index covers the Word numbering and each actual reading section', () => {
  const rows = read('../../docs/exercise-review.md').split('\n').filter(line => /^\| \d+-\d+ \|/.test(line))
  const refs = []
  for (const [chapter, last] of [[1,32],[2,27],[5,38],[6,40],[7,41],[8,31],[9,37],[10,37],[11,48],[12,33],[13,39]]) {
    for (let i = 1; i <= last; i++) if (chapter !== 2 || i !== 26) refs.push(chapter + '-' + i)
  }
  assert.deepEqual(bank.map(q => q.problemRef), refs)
  assert.equal(rows.length, refs.length)
  for (const [i,q] of bank.entries()) {
    const reading = lessons.get(q.lessonId).textbookUrl
    assert.ok(rows[i].startsWith('| ' + q.problemRef + ' | [') && rows[i].includes(reading + ')'), q.id)
    assert.ok(!q.incomplete && keys[q.id]?.trim() && !q.reviewNotes?.length, q.id)
    assert.doesNotMatch(q.prompt, /分析与解|参考答案与解析|请对照纸质教材/)
  }
})

test('all explicit formulas in prompts and worked answers compile within the classroom rendering limits', () => {
  for (const q of bank) {
    for (const text of [q.prompt, keys[q.id]]) {
      let cursor = 0
      for (const f of explicitFormulas(text)) {
        assert.doesNotMatch(text.slice(cursor, f.offset), /(?<!\\)\$/, q.id)
        const math = text.slice(f.start, f.finish)
        assert.ok(math.length <= 1200 && math.trim(), q.id)
        assert.doesNotThrow(() => katex.renderToString(math, {
          strict: 'error', throwOnError: true, output: 'mathml', trust: false,
          maxSize: 20, maxExpand: 100, displayMode: f.display,
        }), q.id + ' ' + math)
        cursor = f.end
      }
      assert.doesNotMatch(text.slice(cursor), /(?<!\\)\$/, q.id)
    }
  }
})

test('answer modes and diagram roles survive editing and reimport', () => {
  const modes = { choice: 0, written: 0, fill: 0 }
  const diagrams = []
  const publicFigures = new Set(bank.flatMap(q => q.media.map(f => f.id.replace(/\.[^.]+$/, ''))))
  for (const q of bank) {
    const reply = questionResponse(q)
    modes[reply.kind]++
    if (q.id === 'ch13-25') assert.equal(reply.blanks, 9)
    if (['ch05-1', 'ch12-3', 'ch13-7'].includes(q.id)) assert.equal(reply.groups[0].options.length, 4)
    if (q.id === 'ch12-26') assert.deepEqual(q.media, [])
    if (!q.solutionFigure) continue
    const { id, alt } = q.solutionFigure
    assert.equal(id, q.id + '-solution.svg')
    assert.ok(alt.trim() && !publicFigures.has(id.slice(0, -4)))
    const svg = read('../server/exercise-media/' + id)
    assert.match(svg, /<svg\b[^>]*viewBox=/)
    assert.doesNotMatch(svg, /<script\b|<image\b|NaN|Infinity/)
    diagrams.push(q.problemRef)
  }
  assert.deepEqual(modes, { choice: 61, written: 340, fill: 1 })
  assert.deepEqual(diagrams, ['1-7','1-15','5-23','5-29','5-30','5-31','7-17','9-6','9-30','10-9','10-12','11-44','12-26'])
})

test('recalculate corrected numerical scales and thermodynamic signs', () => {
  const has = (id, result) => assert.ok(keys[id].includes(result), id + ' ' + result)
  const C = 8.854e-12 * 50e-6 / 0.0006
  has('ch06-20', (0.6 * 0.25e-12 / (C + 0.25e-12)).toFixed(3) + tex`\,\mathrm{mm}`)
  for (const B of [4e-7, 2e-5]) has('ch07-34', (9.11e-31 * 8e6 / (1.602e-19 * B)).toPrecision(3) + tex`\,\mathrm m`)
  assert.ok(4e-7 / Math.sin(Math.PI / 6) ** 2 < 2e-5)
  has('ch10-7', (12 / (1 / 3.5 - 1 / 5.5)).toFixed(1))
  const h = 8.314 * 300.15 / (0.0289 * 9.8) * Math.log(101 / 81.1)
  has('ch12-27', (h / 1000).toFixed(2) + tex`\,\mathrm{km}`)
  has('ch13-16', (700 - 4e5 * 0.003) + tex`\,\mathrm J`)
  has('ch13-18', (760 * Math.log(152 / 101) - 255).toFixed(1))
  // Choose nRT = 1200, 1200, 900, 600 J for A, B, C, D.
  // C→D is isobaric. D→A adiabatically compresses by 2^(3/2).
  const Wab = Math.round(1200 * Math.log(1.5 * 2 ** 1.5))
  const Wcd = 600 - 900, Wda = -1.5 * (1200 - 600)
  has('ch13-25', [0, Wab, 0, -450, -450 + Wcd, -Wda, Wda, 0].join(','))
  has('ch13-25', (100 * (Wab + Wcd + Wda) / Wab).toFixed(1) + '\\%')
  has('ch13-38', (8.314 * Math.log(4)).toFixed(2))
})
