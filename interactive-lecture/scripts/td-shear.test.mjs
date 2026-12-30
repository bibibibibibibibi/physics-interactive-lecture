import assert from 'node:assert/strict'
import test from 'node:test'
import lab, { sample } from '../public/labs/td-shear.js'

const initial = Object.fromEntries(lab.controls.map(c => [c.key, c.value]))
const near = (actual, expected) => assert.ok(Math.abs(actual - expected) <= 1e-10,
  `${actual} differs from ${expected}`)

test('the 03.01 example converts mm and mPa·s to SI consistently', () => {
  assert.equal(lab.id, 'td-shear')
  const s = sample(initial)
  near(s.height, 1)
  near(s.velocity, .1)
  near(s.gradient, 100)
  near(s.stress, .1)
  near(s.flux, -.1)
  near(sample({ gap: 3, viscosity: 2, speed: .3, layer: 20 }).stress, .2)
})

test('doubling the separation halves stress, doubling viscosity restores it', () => {
  const a = sample(initial)
  const b = sample({ ...initial, gap: 4 })
  const c = sample({ ...initial, gap: 4, viscosity: 2 })
  near(b.height, 2 * a.height)
  near(b.velocity, a.velocity)
  near(b.gradient, a.gradient / 2)
  near(b.stress, .05)
  near(c.stress, a.stress)
  near(c.velocity, b.velocity)
})

test('no slip, constant shear and momentum transport down the velocity gradient', () => {
  for (const speed of [-.4, -.16, 0, .22, .4]) {
    for (const gap of [1, 1.7, 2, 4]) for (const viscosity of [.5, 1, 4]) {
      const at = layer => sample({ speed, gap, viscosity, layer })
      near(at(0).velocity, 0)
      near(at(100).velocity, speed)
      for (let i = 5; i <= 100; i += 5) {
        const a = at(i - 5), b = at(i)
        const derivative = (b.velocity - a.velocity) / ((b.height - a.height) * .001)
        near(derivative, b.gradient)
        near(b.flux, -.001 * viscosity * derivative)
        near(Math.abs(b.flux), b.stress)
        near(a.stress, b.stress)
        near(sample({ speed: -speed, gap, viscosity, layer: i }).flux, -b.flux)
      }
    }
  }
})

test('singular gaps, invalid heights and viscosities are rejected', () => {
  for (const change of [{ gap: 0 }, { viscosity: -1 }, { speed: NaN }, { layer: -1 }, { layer: 101 }]) {
    assert.throws(() => sample({ ...initial, ...change }), RangeError)
  }
})
