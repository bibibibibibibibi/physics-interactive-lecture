import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { explicitFormulas } from '../public/classroom/assignment-math.js'
import katex from '../public/vendor/katex/katex.mjs'

function mathParts(text) {
  return explicitFormulas(text).map(({ start, finish, display }) => [text.slice(start, finish), display])
}

test('adjacent formulas in imported solutions each keep their own inline bounds', () => {
  assert.deepEqual(mathParts('由$x=2$$v=3$$a=-1$求得。'), [['x=2', false], ['v=3', false], ['a=-1', false]])
})

test('standalone display blocks, escaped dollars and currency keep their bounds', () => {
  assert.deepEqual(mathParts('$$a=b$$\n$x$。'), [['a=b', true], ['x', false]])
  assert.deepEqual(mathParts('收费 \\$5 和 \\$10。'), [])
  assert.deepEqual(mathParts('价格 $5 和 $10。'), [])
  assert.deepEqual(mathParts('价格 $5，公式 $$a=b$$。'), [['a=b', true]])
})

test('explicit formulas in both private homework collections render with the classroom settings', () => {
  for (const file of ['exercise-solutions', 'coursework-solutions']) {
    const solutions = JSON.parse(readFileSync(new URL(`../server/${file}.json`, import.meta.url), 'utf8'))
    for (const [question, solution] of Object.entries(solutions)) {
      for (const [tex, displayMode] of mathParts(solution)) {
        assert.ok(tex.length <= 1200, question)
        assert.doesNotThrow(() => katex.renderToString(tex, {
          output: 'mathml', throwOnError: true, strict: 'error', trust: false,
          maxExpand: 100, maxSize: 20, displayMode,
        }), question)
      }
    }
  }
})
