import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  instruments, readGateTime, readRadius, periodUncertainty, reduceMeasurement,
} from '../public/labs/angular-momentum-physics.js';

test('photogate reading is quantised to the timer least count', () => {
  for (const exact of [1.23456789, 0.49999999, 12.00003]) {
    const reading = readGateTime(exact);
    assert.ok(Math.abs(reading / instruments.gateResolution - Math.round(reading / instruments.gateResolution)) < 1e-6);
    assert.ok(Math.abs(reading - exact) <= instruments.gateResolution / 2 + instruments.gateJitter + 1e-12);
  }
});

test('zero jitter reproduces pure quantisation', () => {
  assert.ok(Math.abs(readGateTime(1.23456, () => 0.5) - 1.2346) < 1e-12);
});

test('rail scale is read to the nearest millimetre', () => {
  assert.equal(readRadius(0.2674), 0.267);
  assert.equal(readRadius(0.2676), 0.268);
  assert.equal(readRadius(0.11), 0.11);
});

test('measurement reduction matches hand calculation', () => {
  // I = 0.018 + 2*0.32*0.27^2 = 0.064656 kg m^2; spin at exactly 2.8 rad/s.
  const period = 2 * Math.PI / 2.8;
  const m = reduceMeasurement({ radius: 0.27, period, sign: 1, mass: 0.32, baseInertia: 0.018 });
  assert.ok(Math.abs(m.omega - 2.8) < 1e-12);
  assert.ok(Math.abs(m.inertia - 0.064656) < 1e-12);
  assert.ok(Math.abs(m.L - 0.064656 * 2.8) < 1e-12);
  // uT combines least count and jitter; uOmega scales with omega/T.
  assert.ok(Math.abs(m.uT - periodUncertainty()) < 1e-15);
  assert.ok(Math.abs(m.uOmega - m.omega * m.uT / period) < 1e-12);
  // Propagated relative uncertainties add in quadrature.
  const expected = Math.abs(m.L) * Math.hypot(m.uInertia / m.inertia, m.uOmega / Math.abs(m.omega));
  assert.ok(Math.abs(m.uL - expected) < 1e-12);
  assert.ok(m.uL > 0 && m.uL < 0.01 * Math.abs(m.L));
});

test('a clockwise pass gives a signed negative omega and L', () => {
  const m = reduceMeasurement({ radius: 0.11, period: 0.8, sign: -1, mass: 0.32, baseInertia: 0.018 });
  assert.ok(m.omega < 0 && m.L < 0);
  assert.ok(m.uL > 0 && m.uOmega > 0);
});

test('conservation check: equal model L stays consistent after reduction', () => {
  const mass = 0.32, baseInertia = 0.018, L = 0.18;
  const rows = [0.27, 0.11].map(radius => {
    const I = baseInertia + 2 * mass * radius * radius;
    return reduceMeasurement({ radius, period: 2 * Math.PI * I / L, sign: 1, mass, baseInertia });
  });
  // Radii read on the scale change I slightly, so compare within 2u.
  const delta = rows[1].L - rows[0].L;
  const combined = Math.hypot(rows[0].uL, rows[1].uL);
  assert.ok(Math.abs(delta) <= 2 * combined,
    `delta=${delta} should be within 2u=${2 * combined}`);
});
