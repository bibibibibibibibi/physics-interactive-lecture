import assert from 'node:assert/strict'
import test from 'node:test'
import { pressure, trial, coexistence, equilibrium } from '../public/thermodynamics/coexistence.js'

const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, a + ' differs from ' + b)

test('the 06.04 reduced-temperature example', () => {
  const s = coexistence(.9)
  near(s.p, .646998351872251)
  near(s.left, .603401903178003)
  near(s.right, 2.34884237620223)
  assert.ok(trial(.9, .60).difference > 0)
  assert.ok(trial(.9, .70).difference < 0)
})

test('phase fractions, coexistence pressure and areas on every temperature step', () => {
  let width = Infinity, previous = 0
  for (let i = 172; i < 200; i++) {
    const t = i / 200, s = coexistence(t)
    assert.ok(s.right - s.left < width && s.p > previous)
    width = s.right - s.left
    previous = s.p
    near(pressure(t, s.left), s.p)
    near(pressure(t, s.right), s.p)
    const a = trial(t, s.p)
    near(a.above, a.below)
    assert.ok(a.above > 0)
    assert.ok(trial(t, s.low).difference > 0)
    assert.ok(trial(t, s.high).difference < 0)
    for (const gas of [0, .25, .5, 1]) {
      const u = (1 - gas) * s.left + gas * s.right
      const state = equilibrium(t, u, s)
      near(state.liquid + state.gas, 1)
      near(state.gas, gas)
      near(state.p, s.p)
    }
    assert.equal(equilibrium(t, .5, s).liquid, null)
    assert.equal(equilibrium(t, 4.5, s).gas, null)
  }
})

test('critical and supercritical isotherms cannot produce a spurious plateau', () => {
  near(pressure(1, 1), 1)
  for (const t of [1, 1.005, 1.1]) {
    assert.equal(coexistence(t), null)
    assert.equal(trial(t, 1), null)
    for (const u of [.5, 1, 1.5, 4.5]) {
      const s = equilibrium(t, u)
      near(s.p, pressure(t, u))
      assert.equal(s.gas, null)
      assert.equal(s.liquid, null)
    }
  }
})
