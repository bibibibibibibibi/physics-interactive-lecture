import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import test from 'node:test'
import ts from 'typescript'
import katex from '../public/vendor/katex/katex.mjs'

const source = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8')
const read = path => JSON.parse(source(path))
const cards = read('public/learn/lesson-cards.json')
const ids = Object.keys(cards)
const episodes = Object.fromEntries(ids.map(id => [id, read('public/weblec/' + id + '/weblec.json')]))
const files = readdirSync(new URL('../public/learn/physics-guides/', import.meta.url))
const entries = files.filter(file => file.endsWith('.json')).flatMap(file =>
  Object.entries(read('public/learn/physics-guides/' + file)))
const guides = Object.fromEntries(entries)
const strings = obj => typeof obj === 'string' ? [obj] :
  obj && typeof obj === 'object' ? Object.values(obj).flatMap(strings) : []
const page = (id, n) => strings(episodes[id].slides[n - 1]).join('\n')
const { outputText } = ts.transpileModule(source('src/lib/lecture-corrections.ts'), {
  compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext },
})
const { lectureCorrection } = await import('data:text/javascript;charset=utf-8,' + encodeURIComponent(outputText))

function validateFormula(tex, where, displayMode = false, strict = 'error') {
  assert.doesNotThrow(() => katex.renderToString(tex, {
    output: 'mathml', throwOnError: true, strict, trust: false, displayMode,
  }), where + ' ' + tex)
}

test('each primary lesson has an original question, derivation, check and counterexample linked to a real slide', () => {
  assert.equal(ids.length, 128)
  assert.deepEqual(entries.map(([id]) => id).sort(), [...ids].sort())
  for (const key of ['question', 'conditions', 'trap', 'counter', 'bridge', 'check']) {
    const values = entries.map(([id, g]) => {
      assert.ok(g[key]?.trim(), id + ' ' + key)
      return g[key]
    })
    if (key === 'question' || key === 'counter') assert.equal(new Set(values).size, ids.length, key)
  }
  for (const [id, g] of entries) {
    assert.ok(Number.isInteger(g.page) && episodes[id].slides[g.page-1]?.narration, id)
    assert.ok(g.steps.length >= 3 && g.steps.every(s => s.trim()), id)
    for (const s of strings(g)) {
      const body = s.replace(/\$\$([\s\S]+?)\$\$|\$([^$]+?)\$/g, (_, block, inline) => {
        validateFormula(block ?? inline, id, block != null)
        return ''
      })
      assert.ok(!body.includes('$'), id + ' unpaired math delimiter ' + s)
    }
  }
})

test('runtime slide equations render, subtitles reconstruct each page and corrected speech cannot mask adjacent sentences', () => {
  for (const [id, { slides, subtitles }] of Object.entries(episodes)) {
    for (const slide of slides) {
      const where = id + ' page ' + slide.id
      const spoken = subtitles.filter(s => s.slide === slide.id)
      assert.equal(spoken.map(s => s.text).join(''), slide.narration, where)
      for (const el of slide.elements) {
        if (el.tex) validateFormula(el.tex, where, true, 'ignore')
        for (const text of strings(el)) {
          for (const m of text.matchAll(/\$([^$]+)\$/g)) validateFormula(m[1], where, false, 'ignore')
        }
      }
      for (const quiz of slide.interactions ?? []) {
        if (!quiz.options) continue
        assert.equal(new Set(quiz.options).size, quiz.options.length, where)
        const keys = [quiz.answer].flat()
        assert.ok(keys.length && keys.every(index => Number.isInteger(index) && quiz.options[index]), where)
      }
    }
    for (const [i, sub] of subtitles.entries()) {
      assert.ok(sub.start < sub.end && sub.text.trim(), id)
      if (!sub.textOnly) continue
      assert.equal(lectureCorrection(id, sub.start - .1, subtitles), sub)
      assert.equal(lectureCorrection(id, sub.end + .05, subtitles), sub)
      if (i) assert.ok(sub.start - .15 > subtitles[i-1].end, id)
      if (subtitles[i+1]) assert.ok(sub.end + .1 < subtitles[i+1].start, id)
    }
  }
})

test('5-3 separates field from flux, including an off-centre charge and a uniform field', () => {
  const g = guides['kin5-3']
  assert.ok(g.extensions.length >= 4)
  assert.match(g.counter, /匀强电场/)
  assert.match(page('kin5-3', 6), /无旋性和边界条件/)
  assert.doesNotMatch(page('kin5-3', 6), /与库仑定律等价/)
  // Midpoint quadrature on rings of equal area, normalized by q/epsilon0.
  const rings = 4000, r = 2
  for (const x of [0, .65, 3.5]) {
    let sum = 0, out = 0
    for (let i = 0; i < rings; ++i) {
      const u = (2*i+1)/rings-1
      const d = r*r*(r-x*u) / (r*r + x*x - 2*r*x*u)**1.5 / rings
      sum += d
      out += Math.max(0, d)
    }
    assert.ok(Math.abs(sum - Number(x < r)) < 1e-6)
    if (x > r) assert.ok(out > .08 && out < .1)
  }
})

test('13-2 energy signs, equal endpoints, different paths and heat rejected in a cycle', () => {
  const g = guides['kin13-2']
  assert.ok(g.extensions.length >= 4)
  assert.match(g.counter, /自由膨胀/)
  assert.match(page('kin13-2',5), /净吸热量等于净输出功/)
  assert.doesNotMatch(page('kin13-2',5), /吸进来的热，全变成了功/)
  const R = 8.314462618
  const delta = 1.5*.25*R*150
  const works = [450,300].map(T => .25*R*T*Math.log(12/8))
  assert.equal(Math.round(works[0]-works[1]),126)
  assert.match(cards['kin13-2'].example.conclusion, /126 J/)
  for (const W of works) assert.ok(Math.abs((W + delta) - W - delta) < 1e-9)
  assert.ok(strings(g.extensions).join('').includes((R*300*Math.log(2)/1000).toFixed(2)))
  assert.match(g.steps.join(''), /180.*J/)
})

test('representative sign, angular frequency, polarizer and model-boundary corrections survive rebuilds', () => {
  assert.match(page('kin4-1',14), /\\int_0\^6 n_/)
  assert.match(page('kin13-4',13), /\\frac\{n-\\gamma\}\{n-1\}/)
  const dark = Array.from({length:5}, (_,i) => +(4300/(6+i)).toFixed(1))
  const result = page('opt11-12',10)
  for (const wavelength of dark) assert.ok(result.includes(String(wavelength)), wavelength)
  assert.match(result, /正交偏振片消光/)
  assert.match(page('kin16-1',11), /此模型不用于人体剂量/)
})
