import assert from 'node:assert/strict'
import test from 'node:test'
import { transportState } from '../public/thermodynamics/transport.js'

const start = { density: 2.5, temperature: 300, diameter: .35, gap: 20, time: 2 }
const at = changes => transportState({ ...start, ...changes })
const near = (a, b, tolerance = 1e-10) => assert.ok(Math.abs(a - b) < tolerance, `${a} versus ${b}`)

test('03.04 hard-sphere free path and SI conversion to micrometres', () => {
  const s = at()
  near(s.lambda * 1000, 73.5, .05)
  near(s.speed, 476.287, .001)
  near(s.diffusion, 11.67, .02)
  near(at({ density: 5 }).lambda, s.lambda / 2)
  near(at({ diameter: .4 }).lambda, at({ diameter: .2 }).lambda / 4)
  near(at({ temperature: 600 }).lambda, s.lambda)
})

test('one Cartesian component gives 2D, and fixed density gives a square-root temperature law', () => {
  const a = at({ time: .2 }), b = at({ time: 5 })
  near(at({ time: 0 }).msd, 0)
  near((b.msd - a.msd) / (b.time - a.time), 2 * a.diffusion)
  near(b.slope, 2 * b.diffusion)
  near(at({ density: 5 }).msd, at().msd / 2)
  near(at({ temperature: 600 }).diffusion, at().diffusion * Math.SQRT2)
})

test('narrowing the gap preserves the bulk path but suspends the diffusion model', () => {
  const rare = at({ density: .1, gap: .1 })
  assert.ok(rare.kn > 10)
  near(rare.lambda, at().lambda * 25)
  near(at({ gap: .1 }).lambda, at().lambda)
  near(at({ gap: 1 }).slope, at().slope)
  for (const s of [rare, at({ gap: .1 })]) {
    for (const k of ['diffusion', 'slope', 'msd']) assert.equal(s[k], null)
  }
  for (const k of Object.keys(start)) assert.throws(() => at({ [k]: -1 }), RangeError)
})
