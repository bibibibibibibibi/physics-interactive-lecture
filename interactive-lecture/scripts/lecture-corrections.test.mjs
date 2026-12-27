import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import ts from 'typescript'
import katex from '../public/vendor/katex/katex.mjs'

const source = path => readFileSync(new URL(path, import.meta.url), 'utf8')
const read = path => JSON.parse(source(path))
// Also run on Node 20, which cannot directly import TypeScript.
const { outputText } = ts.transpileModule(source('../src/lib/lecture-corrections.ts'), {
  compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext },
})
const { lectureCorrection } = await import('data:text/javascript;charset=utf-8,' + encodeURIComponent(outputText))
const lessons = ['kin13-2', 'kin5-3', 'kin15-7', 'kin15-8', 'kin16-3']
const lectures = Object.fromEntries(lessons.map(id => [id, read('../public/weblec/' + id + '/weblec.json')]))
const page = (id, number) => lectures[id].slides.find(slide => slide.id === number)
const strings = obj => typeof obj === 'string' ? [obj] : obj && typeof obj === 'object' ? Object.values(obj).flatMap(strings) : []
const text = (id, number) => strings(page(id, number)).join('\n')

test('published slide content, question hotspots and subtitles agree with the five authored lessons', () => {
  for (const [id, { slides, subtitles }] of Object.entries(lectures)) {
    const { pages } = read('../../lecture_factory/courses_web/' + id + '/slides.json')
    const annotations = read('../../lecture_factory/courses_web/' + id + '/annotations.json')
    assert.equal(slides.length, pages.length)
    for (const [index, slide] of slides.entries()) {
      const authored = pages[index]
      const where = id + ' p' + slide.id
      assert.equal(slide.id, authored.id, where)
      assert.equal(slide.narration, authored.narration.replace(/\[\[\d+\]\]/g, ''), where)
      assert.equal(subtitles.filter(s => s.slide === slide.id).map(s => s.text).join(''), slide.narration, where)
      assert.equal(slide.elements.length, authored.elements.length, where)
      for (const [i, element] of slide.elements.entries()) {
        for (const key of ['paras', 'tex', 'qa', 'label']) assert.deepEqual(element[key], authored.elements[i][key], where)
        if (element.qa) assert.deepEqual(element.qa, annotations[slide.id + ':' + i].qa, where)
        const formulas = strings(element).flatMap(s => Array.from(s.matchAll(/\$([^$]+)\$/g), match => match[1]))
        if (element.tex) formulas.push(element.tex)
        for (const tex of formulas) assert.doesNotThrow(() => katex.renderToString(tex, {
          output: 'mathml', throwOnError: true, strict: 'error', trust: false,
        }), where + ' ' + tex)
      }
      for (const bullet of slide.bullets) {
        if (bullet.qa) assert.deepEqual(bullet.qa, slide.elements[bullet.elIdx].qa, where)
      }
    }
  }
})

test('audio corrections cover inaccurate recordings and stay inside their sentence gaps', () => {
  for (const [id, { subtitles }] of Object.entries(lectures)) {
    let corrected = 0
    for (const [i, { start, end, text }] of subtitles.entries()) {
      const match = lectureCorrection(id, (start + end) / 2)
      if (!match) continue
      corrected++
      assert.deepEqual(match, { start, end, text })
      assert.equal(lectureCorrection(id, start - 0.1), match)
      assert.equal(lectureCorrection(id, end + 0.05), match)
      if (i) assert.ok(start - 0.15 > subtitles[i - 1].end)
      if (i + 1 < subtitles.length) assert.ok(end + 0.1 < subtitles[i + 1].start)
    }
    assert.ok(corrected > 0 && corrected < subtitles.length / 4, id)
  }
  for (const [id, at, expected] of [
    ['kin13-2', 376, /每循环一周/], ['kin5-3', 252, /径向分量/],
    ['kin15-7', 231, /0.20 微米/], ['kin15-8', 164, /整体相位/],
    ['kin16-3', 43, /静质量之和可以改变/], ['kin16-3', 86, /近似相同/],
  ]) assert.match(lectureCorrection(id, at).text, expected)
  for (const id of ['kin1-1', 'constructor', null, undefined]) assert.equal(lectureCorrection(id, 376), undefined)
  assert.equal(lectureCorrection('kin5-3', 241), undefined)
  assert.equal(lectureCorrection('kin5-3', 268), undefined)
})

test('new narration does not inherit timed silences from an older recording', () => {
  for (const [id, { subtitles }] of Object.entries(lectures)) {
    for (const cue of subtitles) {
      const t = (cue.start + cue.end) / 2
      const old = lectureCorrection(id, t)
      if (!old) continue
      assert.equal(lectureCorrection(id, t, subtitles)?.text, old.text)
      assert.equal(lectureCorrection(id, t, []), undefined)
      assert.equal(lectureCorrection(id, t, [{ ...old, text: '新讲解' }]), undefined)
      assert.equal(lectureCorrection(id, t, [{ ...old, start: old.start + 0.2 }]), undefined)
      const explicit = { ...old, text: '本录音的文字勘误', textOnly: true }
      assert.equal(lectureCorrection(id, t, [explicit]), explicit)
    }
  }
})

test('the course distinguishes cycle from expansion, radial field from magnitude and quantum limits from estimates', () => {
  const cycle = text('kin13-2', 10)
  assert.ok(cycle.includes(String.raw`W_{\text{净}}=Q_{\text{净}}`))
  assert.ok(cycle.includes(String.raw`\Delta E=-W<0`))
  assert.doesNotMatch(cycle, /直接违反第一定律|直接违反热力学第一定律/)
  assert.ok(text('kin5-3', 7).includes(String.raw`\vec E\parallel\mathrm d\vec S`))
  assert.ok(text('kin5-3', 7).includes(String.raw`E_r=q/(4\pi\varepsilon_0r^{2})`))
  assert.match(text('kin5-3', 17), /5-4 密立根油滴实验/)
  const half = 6.62607015e-34 / (4 * Math.PI)
  assert.equal(half.toPrecision(3), '5.27e-35')
  assert.ok(text('kin15-7', 4).includes(String.raw`\hbar/2\approx5.27\times10^{-35}`))
  assert.equal((half / 2e-4).toPrecision(2), '2.6e-31')
  assert.ok(text('kin15-7', 7).includes(String.raw`2.6\times10^{-31}`))
  assert.equal((half / 2.7e-28).toPrecision(2), '2.0e-7')
  assert.ok(text('kin15-7', 8).includes(String.raw`2.0\times10^{-7}`))
  assert.doesNotMatch(strings(lectures['kin15-7']).join('\n'), /0\.2\s*(毫米|mm)|十几万倍|考虑次级衍射/)
  assert.match(text('kin15-8', 6), /相位因子的模为 1/)
  assert.match(text('kin16-3', 3), /不变质量/)
  assert.match(text('kin16-3', 4), /总同位旋近似守恒/)
})

test('private solutions use the printed charge density and work done by the gas', () => {
  const solutions = read('../server/exercise-solutions.json')
  const prompt = read('../server/exercise-bank.json').find(({ id }) => id === 'ch06-26').prompt
  assert.match(prompt, /5\.2 ×10⁻⁸ C\/m²/)
  const field = 5.2e-8 / (6 * 8.85e-12)
  assert.equal(field.toExponential(1), '9.8e+2')
  assert.equal((field * 5.2e-9).toExponential(1), '5.1e-6')
  const cell = solutions['ch06-26']
  assert.ok(cell.includes(String.raw`9.8\times10^2`))
  assert.ok(cell.includes(String.raw`5.1\times10^{-6}`))
  assert.match(cell, /勘误/)
  const cycle = solutions['ch13-16']
  assert.match(cycle, /气体对外做的净功/)
  assert.match(cycle, /净放热/)
  assert.ok(cycle.includes(String.raw`-500\,\mathrm J`))
})
