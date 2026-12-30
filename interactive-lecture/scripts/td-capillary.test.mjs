import assert from 'node:assert/strict'
import test from 'node:test'
import lab, { capillaryState } from '../public/labs/td-capillary.js'

const initial = Object.fromEntries(lab.controls.map(c => [c.key, c.value]))
const near = (x, y) => assert.ok(Math.abs(x - y) < 1e-9, x + ' differs from ' + y)

test('half-millimetre and one-millimetre tubes share one liquid', () => {
  assert.equal(lab.id, 'td-capillary')
  const s = capillaryState(initial)
  near(s.height, 14.89795918367347)
  near(s.pressure, 146)
  near(s.reference, s.height / 2)
  near(capillaryState({ ...initial, angle: 0 }).height, 2 * s.height)
  near(capillaryState({ ...initial, angle: 120 }).height, -s.height)
})

test('90 degrees cancels the vertical tension at every radius', () => {
  for (const radius of [.5, .95, 1.5]) {
    const s = capillaryState({ ...initial, radius, angle: 90 })
    assert.equal(s.height, 0)
    assert.equal(s.pressure, 0)
    assert.equal(s.vertical, 0)
  }
})

test('static force and pressure balance at all slider extremes', () => {
  for (const angle of [0, 40, 90, 120, 180]) for (const tension of [25, 73, 75]) {
    for (const radius of [.5, 1, 1.5]) {
      const s = capillaryState({ ...initial, tension, angle, radius })
      near(s.height * radius, s.reference)
      near(s.pressure, 1000 * 9.8 * (s.height / 1000))
      near(s.vertical, Math.PI * radius ** 2 * s.pressure)
      assert.ok(Math.abs(s.height) < 32)
    }
  }
})

test('thin soap film has two spherical interfaces', () => {
  for (const drop of [.5, 1, 2]) {
    const s = capillaryState({ ...initial, tension: 30, drop })
    near(s.single, 60 / drop)
    near(s.film, 120 / drop)
  }
})
