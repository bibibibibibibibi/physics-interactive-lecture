import assert from 'node:assert/strict';
import test from 'node:test';
import { poissonUncertainty, quantize, rectangularUncertainty, sampleStatistics, withUncertainty } from '../public/labs/measurement.js';

test('instrument quantisation is deterministic and signed values round symmetrically', () => {
  assert.equal(quantize(1.234, 0.01), 1.23);
  assert.equal(quantize(-1.236, 0.01), -1.24);
  assert.equal(quantize(2, 0.1), 2);
  assert.throws(() => quantize(1, 0), RangeError);
});

test('rectangular least-count uncertainty and sample standard error', () => {
  assert.ok(Math.abs(rectangularUncertainty(0.1) - 0.1 / Math.sqrt(12)) < 1e-14);
  const result = sampleStatistics(3, 9, 35); // samples 1, 3, 5
  assert.equal(result.mean, 3);
  assert.ok(Math.abs(result.variance - 4) < 1e-12);
  assert.ok(Math.abs(result.standardError - Math.sqrt(4 / 3)) < 1e-12);
  assert.equal(sampleStatistics(0, 0, 0).standardError, null);
});

test('uncertainty formatting and Poisson counting error', () => {
  assert.equal(withUncertainty(2.3456, 0.02), '2.35 ± 0.02');
  assert.equal(withUncertainty(2, 0), '2');
  assert.equal(poissonUncertainty(100), 10);
  assert.equal(poissonUncertainty(0), 0);
});
