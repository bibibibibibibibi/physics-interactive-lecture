import assert from 'node:assert/strict';
import test from 'node:test';
import {
  criticalTemperature, criticalPressure, criticalVolume, createIsotherm, rawPressure, stateAt, referenceSaturation,
} from '../public/labs/andrews-physics.js';
import { createStroke, firstDropsFraction, maxV, minV, pistonPosition } from '../public/labs/andrews-stroke.js';

test('the CO₂ vapour pressure reference remains separate from the teaching EOS', () => {
  assert.ok(Math.abs(referenceSaturation(-56.558) - 0.51795) < 0.001);
  assert.ok(Math.abs(referenceSaturation(25) - 6.4343) < 0.0001);
  assert.equal(referenceSaturation(criticalTemperature), criticalPressure);
  assert.equal(referenceSaturation(40), null);
  assert.equal(referenceSaturation(-60), null);
  assert.ok(Math.abs(createIsotherm(16.85).coexistence.pressure - referenceSaturation(16.85)) > 0.7);
});

function near(value, expected, tolerance = 1e-10) {
  assert.ok(Math.abs(value - expected) <= tolerance, `${value} differs from ${expected}`);
}

test('Maxwell endpoints have equal pressure and satisfy the integrated reduced EOS', () => {
  for (const temp of [-56.55, 5, 13.1, 20, 29, 30.9, criticalTemperature - 1e-6]) {
    const curve = createIsotherm(temp);
    const { liquid, vapor, pressure } = curve.coexistence;
    assert.ok(liquid > 1 / 3 && liquid < 1 && vapor > 1);
    near(rawPressure(curve, liquid), pressure);
    near(rawPressure(curve, vapor), pressure);
    const width = vapor - liquid;
    const average = 8 / 3 * curve.tr * Math.log1p(width / (liquid - 1 / 3)) / width - 3 / (liquid * vapor);
    near(average, pressure / criticalPressure);
  }
});

test('the two extrema bound only the unstable part of the raw curve', () => {
  const curve = createIsotherm(13.1);
  const { liquid, vapor } = curve.spinodals;
  const gasDerivative = v => 6 / v ** 3 - 24 * curve.tr / (3 * v - 1) ** 2;
  assert.ok(curve.coexistence.liquid < liquid && liquid < 1);
  assert.ok(curve.coexistence.vapor > vapor && vapor > 1);
  near(gasDerivative(liquid), 0);
  near(gasDerivative(vapor), 0);
  assert.ok(gasDerivative(1) > 0 && gasDerivative(curve.coexistence.liquid) < 0 && gasDerivative(curve.coexistence.vapor) < 0);
  assert.equal(stateAt(curve, liquid).pressure, stateAt(curve, vapor).pressure);
  assert.ok(rawPressure(curve, liquid) < curve.coexistence.pressure && rawPressure(curve, vapor) > curve.coexistence.pressure);
});

test('the equilibrium stroke condenses and evaporates continuously with separate mole and volume fractions', () => {
  const curve = createIsotherm(20);
  const { liquid, vapor, pressure } = curve.coexistence;
  const volumes = [vapor + 0.1, vapor, (vapor + liquid) / 2, liquid, liquid - 0.1];
  const expansion = [...volumes].reverse().map(v => stateAt(curve, v));
  const states = volumes.map(v => stateAt(curve, v));
  assert.deepEqual(states, expansion.reverse());
  assert.deepEqual(states.map(s => s.phase), ['vapor', 'dew', 'mixture', 'bubble', 'liquid']);
  for (const [i, expected] of [0, 0, 0.5, 1, 1].entries()) near(states[i].liquidMoleFraction, expected);
  for (const s of states.slice(1, 4)) {
    near(s.pressure, pressure);
    near(s.liquidVolumeFraction, s.liquidMoleFraction * liquid / s.v);
    near(s.v, s.liquidMoleFraction * liquid + (1 - s.liquidMoleFraction) * vapor);
  }
  assert.ok(states[2].liquidVolumeFraction < 0.5);
  assert.ok(states[0].pressure < pressure && states.at(-1).pressure > pressure);
});

test('the binodal and spinodal converge from both sides up to the model critical point', () => {
  let lastLiquid = 0, lastVapor = Infinity, lastPressure = 0;
  for (const offset of [20, 2, 0.01, 1e-4, 1e-8, 1e-12]) {
    const curve = createIsotherm(criticalTemperature - offset);
    const { liquid, vapor, pressure } = curve.coexistence;
    assert.ok(lastLiquid < liquid && lastVapor > vapor && lastPressure <= pressure);
    assert.ok(liquid < curve.spinodals.liquid && curve.spinodals.liquid < 1);
    assert.ok(1 < curve.spinodals.vapor && curve.spinodals.vapor < vapor);
    if (offset < 1e-3) near((1 / liquid - 1 / vapor) / (4 * Math.sqrt(offset / 304.1282)), 1, 0.002);
    lastLiquid = liquid;
    lastVapor = vapor;
    lastPressure = pressure;
  }
});

test('the critical isotherm has a single horizontal inflection and no finite plateau', () => {
  const curve = createIsotherm(criticalTemperature);
  assert.equal(curve.tr, 1);
  assert.equal(curve.coexistence, null);
  assert.equal(curve.spinodals, null);
  near(criticalVolume, 128.53597606981376);
  assert.equal(stateAt(curve, 1).phase, 'critical');
  assert.equal(stateAt(curve, 1).pressure, criticalPressure);
  const criticalSlope = v => 6 / v ** 3 - 24 / (3 * v - 1) ** 2;
  const criticalCurvature = v => -18 / v ** 4 + 144 / (3 * v - 1) ** 3;
  near(criticalSlope(1), 0);
  near(criticalCurvature(1), 0);
  assert.ok(criticalCurvature(0.99) > 0 && criticalCurvature(1.01) < 0);
  for (const v of [0.99, 1.01]) assert.equal(stateAt(curve, v).phase, 'fluid');
  assert.ok(rawPressure(curve, 0.999) > criticalPressure && rawPressure(curve, 1.001) < criticalPressure);
});

test('above Tc compression increases pressure without producing a meniscus or defined phase fractions', () => {
  for (const temp of [criticalTemperature + 0.00001, 35, 50]) {
    const curve = createIsotherm(temp);
    const states = [3.2, 2, 1.3, 1, 0.8, 0.6].map(v => stateAt(curve, v));
    assert.equal(states[0].phase, 'fluid');
    assert.equal(states.at(-1).phase, 'supercritical');
    for (const [index, s] of states.entries()) {
      assert.equal(s.liquidMoleFraction, null);
      assert.equal(s.liquidVolumeFraction, null);
      assert.equal(s.pressure, s.rawPressure);
      if (index) assert.ok(s.pressure > states[index - 1].pressure);
    }
  }
  assert.throws(() => createIsotherm(-60), RangeError);
  assert.throws(() => rawPressure(createIsotherm(20), 1 / 3), RangeError);
});

test('both ends of the plateau hold in order even when one frame spans the stroke', () => {
  for (const temp of [5, 16.85, 30.8, criticalTemperature - 1e-8]) {
    const curve = createIsotherm(temp);
    const stroke = createStroke(curve.coexistence);
    const { liquid, vapor } = curve.coexistence;
    const dew = pistonPosition(vapor), bubble = pistonPosition(liquid);
    assert.deepEqual(stroke.advance(0, 1, 90), { position: dew, stop: 'dew' });
    assert.deepEqual(stroke.advance(dew, 1, 90), { position: bubble, stop: 'bubble' });
    assert.deepEqual(stroke.advance(bubble, 1, 90), { position: 1 });
    assert.deepEqual(stroke.advance(1, -1, 90), { position: bubble, stop: 'bubble' });
    assert.deepEqual(stroke.advance(bubble, -1, 90), { position: dew, stop: 'dew' });
    assert.deepEqual(stroke.advance(dew, -1, 90), { position: 0 });
    const firstDrops = stroke.advance(dew, 1, 2);
    assert.ok(!firstDrops.stop);
    const state = stateAt(curve, maxV * (minV / maxV) ** firstDrops.position);
    near(state.liquidMoleFraction, firstDropsFraction, 1e-8);
  }
});

test('the critical and hot isotherms traverse the full volume range without a plateau stop', () => {
  for (const temp of [criticalTemperature, 31, 40, 50]) {
    const stroke = createStroke(createIsotherm(temp).coexistence);
    assert.deepEqual(stroke.advance(0, 1, 12), { position: 1 });
    assert.deepEqual(stroke.advance(1, -1, 12), { position: 0 });
  }
});
