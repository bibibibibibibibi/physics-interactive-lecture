import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createIsotherm, rawPressure, criticalTemperature, criticalVolume } from '../public/labs/andrews-physics.js';
import { maxwellConstruction, maxwellPressureRange } from '../public/labs/andrews-maxwell.js';

test('a trial line uses three roots of the EOS and the area between those roots', () => {
  for (const temperature of [5, 16.85, 30.8, 30.97]) {
    const curve = createIsotherm(temperature);
    const range = maxwellPressureRange(curve);
    const equilibrium = curve.coexistence.pressure;
    for (const p of [range.low, equilibrium, range.high]) {
      const { left, middle, right, below, above } = maxwellConstruction(curve,p);
      assert.ok(left < curve.spinodals.liquid && middle > curve.spinodals.liquid);
      assert.ok(middle < curve.spinodals.vapor && right > curve.spinodals.vapor);
      for (const v of [left, middle, right]) assert.ok(Math.abs(rawPressure(curve,v) - p) < 3e-13);
      for (const [a,b,area] of [[left,middle,below],[middle,right,above]]) {
        // Independent midpoint integration of the original, unfactored EOS.
        const n = 4096, dv = (b-a)/n;
        let sum = 0;
        for (let i = 0; i < n; i++) sum += rawPressure(curve,a+(i+.5)*dv)-p;
        const check = Math.abs(sum * dv * criticalVolume);
        assert.ok(Math.abs(check - area) < area * 4e-6 + 1e-12);
      }
      if (p === equilibrium) assert.ok(Math.abs(below - above) <= 2e-7*(below + above));
      else assert.equal(below < above,p < equilibrium);
    }
  }
});

test('the trial line is unavailable without a resolvable vdW loop', () => {
  for (const t of [criticalTemperature - 1e-10, criticalTemperature, 40]) {
    const curve = createIsotherm(t);
    assert.equal(maxwellPressureRange(curve),null);
    assert.equal(maxwellConstruction(curve,7),null);
  }
  const curve = createIsotherm(16.85);
  assert.equal(maxwellConstruction(curve,2),null);
});
