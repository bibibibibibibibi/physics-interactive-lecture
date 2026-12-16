import assert from 'node:assert/strict';
import test from 'node:test';
import {
  createZerothState, engageContact, heatCapacityA, heatCapacityB, stepZerothState,
} from '../public/labs/thermodynamic-zeroth-law-physics.js';

function finishContact(state) {
  for (let i = 0; i < 180 && !state.settled; i++) stepZerothState(state, 0.1);
  assert.ok(state.settled);
}

test('a stable reading requires contact and the probe does not alter sample temperatures', () => {
  const state = createZerothState(50, 26);
  engageContact(state, 'a');
  stepZerothState(state, 0.5);
  assert.equal(state.readingA, null);
  assert.ok(state.probeTemperature > 22 && state.probeTemperature < 50);
  engageContact(state, 'none');
  const reading = state.probeTemperature;
  assert.equal(stepZerothState(state, 1), false);
  assert.equal(state.probeTemperature, reading);
  engageContact(state, 'a');
  finishContact(state);
  engageContact(state, 'b');
  finishContact(state);
  assert.deepEqual([state.readingA, state.readingB, state.temperatureA, state.temperatureB], [50, 26, 50, 26]);
});

test('equal stable readings predict zero net heat exchange on A/B contact', () => {
  const state = createZerothState(36, 36);
  engageContact(state, 'a');
  finishContact(state);
  engageContact(state, 'b');
  assert.equal(state.readingB, state.readingA);
  engageContact(state, 'ab');
  assert.equal(stepZerothState(state, 1), false);
  assert.deepEqual([state.temperatureA, state.temperatureB, state.heatFlow, state.transfer], [36, 36, 0, 0]);
});

test('both directions conserve energy and finish at a heat-capacity-weighted temperature', () => {
  for (const [a, b] of [[50, 26], [26, 50]]) {
    const state = createZerothState(a, b);
    const energy = heatCapacityA * a + heatCapacityB * b;
    const expected = energy / (heatCapacityA + heatCapacityB);
    engageContact(state, 'ab');
    assert.equal(Math.sign(state.heatFlow), Math.sign(a - b));
    stepZerothState(state, 1.23);
    assert.equal(Math.sign(state.transfer), Math.sign(a - b));
    assert.ok(Math.abs(heatCapacityA * state.temperatureA + heatCapacityB * state.temperatureB - energy) < 1e-9);
    finishContact(state);
    assert.ok(Math.abs(state.temperatureA - expected) < 1e-9);
    assert.equal(state.temperatureA, state.temperatureB);
    assert.equal(state.heatFlow, 0);
    assert.ok(Math.abs(state.transfer - heatCapacityA * (a - expected)) < 1e-9);
  }
});
