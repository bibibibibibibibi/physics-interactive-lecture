import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildCarnotCycle, defaultCarnot, sampleCarnotStroke,
} from '../public/labs/carnot-heat-engine-physics.js';

const close = (actual, expected, tolerance = 1e-8) =>
  assert.ok(Math.abs(actual - expected) < tolerance, `${actual} differs from ${expected}`);

test('the four reversible processes join and the working gas returns to its original state', () => {
  const cycle = buildCarnotCycle(defaultCarnot);
  for (const stroke of [0, 1, 2, 3]) {
    const end = sampleCarnotStroke(cycle, stroke, 1);
    const next = cycle.corners[(stroke + 1) % 4];
    for (const key of ['volume', 'temperature', 'pressure', 'internalEnergy']) close(end[key], next[key]);
  }
  close(sampleCarnotStroke(cycle, 3, 1).deltaU, 0);
});

test('heat enters on the hot isotherm, leaves on the cold isotherm, and vanishes on adiabats', () => {
  const cycle = buildCarnotCycle(defaultCarnot);
  for (const stroke of [0, 1, 2, 3]) {
    const start = sampleCarnotStroke(cycle, stroke, 0);
    for (let i = 0; i <= 10; i++) {
      const state = sampleCarnotStroke(cycle, stroke, i / 10);
      close(state.deltaU, state.heatIn - state.heatOut - state.work);
      if (stroke !== 0) close(state.heatIn, start.heatIn);
      if (stroke !== 2) close(state.heatOut, start.heatOut);
      if (stroke % 2 === 0) close(state.temperature, start.temperature);
      else close(state.temperature * state.volume ** (2 / 3),
        start.temperature * start.volume ** (2 / 3));
    }
  }
  assert.ok(cycle.heatIn > cycle.heatOut && cycle.heatOut > 0);
});

test('net work equals the signed p–V area and Carnot efficiency depends on reservoir temperatures', () => {
  const cycles = [
    buildCarnotCycle(defaultCarnot),
    buildCarnotCycle({ ...defaultCarnot, volumeRatio: 2.1 }),
    buildCarnotCycle({ hotTemperature: 590, coldTemperature: 270, volumeRatio: 1.3 }),
    buildCarnotCycle({ hotTemperature: 390, coldTemperature: 360, volumeRatio: 2.2 }),
  ];
  for (const cycle of cycles) {
    const area = cycle.paths.reduce((sum, curve) => sum + curve.slice(1).reduce((leg, point, i) =>
      leg + (point.pressure + curve[i].pressure) * (point.volume - curve[i].volume) / 2, 0), 0);
    close(area, cycle.work, cycle.work * 0.003);
    close(cycle.work, cycle.heatIn - cycle.heatOut);
    close(cycle.work / cycle.heatIn, 1 - cycle.coldTemperature / cycle.hotTemperature);
  }
  assert.equal(cycles[0].efficiency, cycles[1].efficiency);
  assert.ok(cycles[1].work > cycles[0].work);
});
