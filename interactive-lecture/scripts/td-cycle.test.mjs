import assert from 'node:assert/strict'
import test from 'node:test'
import { cycleState } from '../public/thermodynamics/cycle.js'

const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, a + ' ≠ ' + b)

test('04.07 and 05.02 benchmark and 04.08 refrigeration example', () => {
  const engine = cycleState(600, 300)
  assert.deepEqual([engine.qh, engine.qc, engine.work, engine.efficiency], [900, 450, 450, .5])
  const fridge = cycleState(600, 300, true)
  assert.equal(fridge.cooling, 1)
  assert.equal(fridge.heating, 2)
  assert.equal(cycleState(300, 270, true).cooling, 9)
  assert.equal(cycleState(600, 360).work, 360)
})

test('each stroke obeys the first law, and reversing the order reverses heat and work', () => {
  for (const hot of [190, 300, 600, 900]) for (const cold of [180, hot - 10]) {
    const a = cycleState(hot, cold), b = cycleState(hot, cold, true)
    near(a.qh / hot, a.qc / cold)
    near(a.efficiency, 1 - cold / hot)
    near(b.heating - b.cooling, 1)
    for (const s of [a, b]) {
      for (const step of s.steps) near(step.heat + step.input, step.energy)
      near(s.steps.reduce((n, leg) => n + leg.energy, 0), 0)
      near(s.steps.reduce((n, leg) => n + leg.input, 0), s.reverse ? s.work : -s.work)
      near(s.steps.reduce((n, leg) => n + leg.heat, 0), s.reverse ? -s.work : s.work)
    }
    a.steps.forEach((step, i) => {
      const other = b.steps[3 - i]
      assert.equal(other.edge, step.edge)
      for (const key of ['heat', 'input', 'energy']) near(step[key], -other[key])
    })
  }
})

test('rejects invalid absolute temperatures and a vanishing thermal gap', () => {
  for (const input of [[600, 0], [300, 300], [270, 300], [Infinity, 30], [400, NaN]]) {
    assert.throws(() => cycleState(...input), RangeError)
  }
})
