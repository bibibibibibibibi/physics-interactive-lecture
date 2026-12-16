import assert from 'node:assert/strict';
import test from 'node:test';
import { createInitialState, sampleProcess } from '../public/labs/thermodynamic-first-law-physics.js';

const nR = 0.25 * 8.31446261815324;
const cv = 1.5 * nR;
const initial = createInitialState();
const near = (actual, expected, tolerance = 1e-9) =>
  assert.ok(Math.abs(actual - expected) <= tolerance, `expected ${actual} to be within ${tolerance} of ${expected}`);

test('a quarter mole at 300 K in 8 L has the expected pressure in kPa and internal energy in J', () => {
  assert.equal(initial.volume, 8);
  assert.equal(initial.temperature, 300);
  near(initial.pressure, nR * 300 / 8);
  near(initial.internalEnergy, cv * 300);
});

test('the constraints and the first law hold throughout both directions of every process', () => {
  for (const mode of ['isochoric', 'isobaric', 'isothermal', 'adiabatic']) {
    for (const target of mode === 'isochoric' ? [200, 450] : [4, 12]) {
      for (const fraction of [0, 0.05, 0.5, 0.9, 1]) {
        const s = sampleProcess(initial, mode, target, fraction);
        near(s.pressure * s.volume, nR * s.temperature);
        near(s.internalEnergy - initial.internalEnergy, s.deltaU);
        near(s.heat - s.work, s.deltaU);
        near(s.volume, mode === 'isochoric' ? 8 : 8 + fraction * (target - 8));
        if (mode === 'isochoric') {
          near(s.temperature, 300 + fraction * (target - 300));
          near(s.work, 0);
          near(s.heat, cv * (s.temperature - 300));
        } else if (mode === 'isobaric') {
          near(s.pressure, initial.pressure);
          near(s.heat, (cv + nR) * (s.temperature - 300));
        } else if (mode === 'isothermal') {
          near(s.temperature, 300);
          near(s.heat, nR * 300 * Math.log(s.volume / 8));
        } else {
          near(s.pressure * s.volume ** (5 / 3), initial.pressure * 8 ** (5 / 3));
          near(s.heat, 0);
          assert.ok((s.temperature - 300) * (s.volume - 8) <= 0);
        }
      }
    }
  }
});

test('work matches the signed area under each sampled p–V curve', () => {
  for (const mode of ['isobaric', 'isothermal', 'adiabatic']) {
    for (const target of [4, 12]) {
      let estimate = 0;
      let previous = initial;
      for (let i = 1; i <= 1000; i++) {
        const next = sampleProcess(initial, mode, target, i / 1000);
        estimate += 0.5 * (previous.pressure + next.pressure) * (next.volume - previous.volume);
        previous = next;
      }
      near(previous.work, estimate, 0.0002);
      assert.equal(Math.sign(previous.work), Math.sign(target - initial.volume));
    }
  }
});

test('heating before or after isothermal expansion reaches the same end state with different heat and work', () => {
  const hot = sampleProcess(initial, 'isochoric', 450, 1);
  const expandedHot = sampleProcess(hot, 'isothermal', 12, 1);
  const expanded = sampleProcess(initial, 'isothermal', 12, 1);
  const heatedExpanded = sampleProcess(expanded, 'isochoric', 450, 1);
  for (const field of ['volume', 'temperature', 'pressure', 'internalEnergy']) near(expandedHot[field], heatedExpanded[field]);
  const deltaU = cv * (450 - 300);
  const hotWork = nR * 450 * Math.log(1.5);
  const coldWork = nR * 300 * Math.log(1.5);
  near(hot.deltaU + expandedHot.deltaU, deltaU);
  near(expanded.deltaU + heatedExpanded.deltaU, deltaU);
  near(hot.work + expandedHot.work, hotWork);
  near(expanded.work + heatedExpanded.work, coldWork);
  near(hot.heat + expandedHot.heat, deltaU + hotWork);
  near(expanded.heat + heatedExpanded.heat, deltaU + coldWork);
  assert.ok(hotWork > coldWork);
});

test('a reversed stroke returns to the initial state and cancels heat and work', () => {
  for (const mode of ['isochoric', 'isobaric', 'isothermal', 'adiabatic']) {
    const outward = sampleProcess(initial, mode, mode === 'isochoric' ? 475 : 5, 1);
    const returned = sampleProcess(outward, mode, mode === 'isochoric' ? initial.temperature : initial.volume, 1);
    near(returned.volume, initial.volume);
    near(returned.temperature, initial.temperature);
    near(outward.heat + returned.heat, 0);
    near(outward.work + returned.work, 0);
  }
});

test('unchanged targets and partial frames outside the playback interval are handled', () => {
  for (const mode of ['isochoric', 'isobaric', 'isothermal', 'adiabatic']) {
    for (const fraction of [0, 0.5, 1]) {
      const s = sampleProcess(initial, mode, mode === 'isochoric' ? 300 : 8, fraction);
      for (const field of ['heat', 'work', 'deltaU']) near(s[field], 0);
    }
  }
  assert.deepEqual(sampleProcess(initial, 'isochoric', 450, -1), sampleProcess(initial, 'isochoric', 450, 0));
  assert.deepEqual(sampleProcess(initial, 'isochoric', 450, 2), sampleProcess(initial, 'isochoric', 450, 1));
  assert.throws(() => sampleProcess(initial, 'isochoric', 0, 0.5), RangeError);
  assert.throws(() => sampleProcess(initial, 'mistyped', 10, 0), RangeError);
});
