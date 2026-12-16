import test from 'node:test';
import assert from 'node:assert/strict';
import { createIsotherm, criticalTemperature, stateAt } from '../public/labs/andrews-physics.js';
import { createStrokeTrace } from '../public/labs/andrews-trace.js';

const cold = createIsotherm(16.85), hot = createIsotherm(40);

test('a seek never inks the skipped interval; real travel closes gaps', () => {
  const trace = createStrokeTrace();
  const limits = () => trace.sample().segments.map(line => [line[0][0], line.at(-1)[0]]);
  trace.reset(cold, 3.8);
  assert.deepEqual(limits(), []);
  trace.travel(cold, 3.8, 3);
  const first = trace.sample();
  trace.travel(cold, 3, 3.2);
  trace.seek(cold, 1);
  assert.equal(trace.sample(), first);
  trace.travel(cold, 1, 1.5);
  assert.deepEqual(limits(), [[3, 3.8], [1, 1.5]]);
  trace.travel(cold, 1.5, 3);
  assert.deepEqual(limits(), [[1, 3.8]]);
  trace.seek(hot, 1);
  assert.equal(trace.sample().celsius, 40);
  assert.deepEqual(limits(), []);
  trace.travel(hot, 1, 2);
  trace.reset(hot, 2);
  assert.deepEqual(limits(), []);
});

test('equilibrium curves are smooth with exact saturation corners', () => {
  for (const temp of [5, 16.85, 30.8, criticalTemperature, 40, 50]) {
    const curve = createIsotherm(temp), trace = createStrokeTrace();
    trace.travel(curve, 3.8, .49);
    const [line] = trace.sample().segments;
    assert.ok(line.length < 256);
    for (let i=1; i<line.length; i++) {
      const [v0,p0] = line[i-1], [v1,p1] = line[i];
      assert.ok(v1 > v0);
      for (const t of [.25, .50, .75]) {
        const actual = stateAt(curve, v0 + t * (v1 - v0)).pressure;
        assert.ok(Math.abs(actual - (p0 + t * (p1 - p0))) < .006);
      }
    }
    if (curve.coexistence) {
      const {liquid, vapor, pressure} = curve.coexistence;
      const k = line.findIndex(([v]) => v === liquid);
      assert.deepEqual(line.slice(k, k+2), [[liquid, pressure], [vapor, pressure]]);
    }
  }
});

test('disjoint traces keep bounded storage without bridging holes', () => {
  const trace = createStrokeTrace();
  for (let i=0; i<1000; i++) {
    const v=1+i/1000;
    trace.seek(hot, v);
    trace.travel(hot, v, v+.00025);
  }
  const {segments} = trace.sample();
  assert.ok(segments.length > 0 && segments.length < 1000);
  assert.ok(segments.every(line => line.at(-1)[0] - line[0][0] < .00026));
  assert.equal(segments.at(-1)[0][0], 1.999);
});
