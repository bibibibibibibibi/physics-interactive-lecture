import assert from 'node:assert/strict'
import test from 'node:test'
import lab, { expansionState } from '../public/labs/td-expansion.js'

const initial = Object.fromEntries(lab.controls.map(c => [c.key, c.value]))
const near = (x, y) => assert.ok(Math.abs(x - y) < 1e-9, x + ' differs from ' + y)

test('same end state with and without a reservoir', () => {
  assert.equal(lab.id, 'td-expansion')
  const a = expansionState(initial, 0)
  const b = expansionState(initial, 1)
  const c = expansionState({ ...initial, path: 'reversible' }, 1)
  near(a.volume, 12)
  near(a.pressure, 207.861565453831)
  near(b.volume, 2 * a.volume)
  near(b.pressure, a.pressure / 2)
  near(b.heat, 0)
  near(b.work, 0)
  near(b.total, 5.763146321643979)
  near(c.volume, b.volume)
  near(c.pressure, b.pressure)
  near(c.gas, b.gas)
  near(c.environment, -b.gas)
  near(c.total, 0)
  near(c.heat, 1728.9438964931937)
  near(c.work, -c.heat)
})

test('free expansion does not assign transient uniform states', () => {
  for (const t of [.04, .25, .5, .999]) {
    const s = expansionState(initial, t)
    for (const key of ['gas', 'total', 'pressure', 'volume', 'temperature']) assert.equal(s[key], null)
    for (const key of ['heat', 'work', 'environment']) near(s[key], 0)
  }
})

test('reversible intermediates and endpoints use work on the gas', () => {
  for (const ratio of [1.2, 2, 2.4, 3]) for (const temperature of [250, 300, 400]) {
    const config = { path: 'reversible', ratio, temperature }
    for (const t of [-.01, 0, .5, 1, 1.1]) {
      const s = expansionState(config, t)
      near(s.pressure * s.volume, 8.31446261815324 * temperature)
      near(s.gas, 8.31446261815324 * Math.log(s.volume / 12))
      near(s.heat, temperature * s.gas)
      near(s.heat + s.work, 0)
      near(s.gas + s.environment, 0)
      assert.ok(s.work <= 0)
      if (t < 0) near(s.volume, 12)
      if (t > 1) near(s.volume, 12 * ratio)
    }
  }
})
