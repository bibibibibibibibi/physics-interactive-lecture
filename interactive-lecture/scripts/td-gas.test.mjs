import assert from 'node:assert/strict';
import test from 'node:test';
import beam, { beamReadings, speedDensities } from '../public/labs/td-beam.js';
import wall, { wallPressure } from '../public/labs/td-wall-pressure.js';

const initial = lab => Object.fromEntries(lab.controls.map(({ key, value }) => [key, value]));
const gas = initial(wall), cell = initial(beam);
const near = (actual, expected, tolerance = 1e-10) =>
  assert.ok(Math.abs(actual - expected) <= tolerance * Math.abs(expected), actual + ' ≠ ' + expected);

test('01.05 equal speed: changing direction changes count and impulse but not pressure', () => {
  const six = wallPressure(gas, 30e-6);
  const isotropic = wallPressure({ ...gas, direction: 'isotropic' }, 30e-6);
  near(six.flux, 2.25e27);
  near(isotropic.flux, 3.375e27);
  near(six.count, 6.75e18);
  near(isotropic.count, 1.5 * six.count);
  near(isotropic.meanImpulse, 2 * six.meanImpulse / 3);
  near(six.pressure, 2.7e25 * (.028 / 6.02214076e23) * 500 ** 2 / 3);
  near(isotropic.pressure, six.pressure);
  near(isotropic.impulse, six.pressure * 1e-4 * 30e-6);
});

test('an individual glancing collision changes the example impulse but not ensemble readings', () => {
  const glancing = wallPressure({ ...gas, direction: 'isotropic', angle: 60 });
  const normal = wallPressure({ ...gas, direction: 'isotropic', angle: 0 });
  near(glancing.singleImpulse, normal.singleImpulse / 2);
  near(glancing.meanImpulse, normal.meanImpulse);
  near(wallPressure({ ...gas, angle: 60 }).singleImpulse, normal.singleImpulse);
  near(wallPressure({ ...gas, speed: 250 }).pressure, normal.pressure / 4);
  near(wallPressure({ ...gas, density: .9 }).pressure, normal.pressure / 3);
});

test('02.05 the curves integrate to one, and the gas mean is the positive crossing', () => {
  for (const temperature of [200, 300, 600]) {
    const s = beamReadings({ ...cell, temperature });
    const crossing = speedDensities(s.gasMean, s.peak);
    near(crossing.gas, crossing.beam);
    near(s.beamMean / s.gasMean, 3 * Math.PI / 8);
    const dv = s.peak / 1000;
    let p = 0, q = 0, v = 0, w = 0;
    for (let i = 0; i < 8000; i++) {
      const speed = dv * (i + .5);
      const f = speedDensities(speed, s.peak);
      p += dv * f.gas;
      q += dv * f.beam;
      v += dv * f.gas * speed;
      w += dv * f.beam * speed;
    }
    near(p, 1); near(q, 1); near(v, s.gasMean); near(w, s.beamMean);
  }
});

test('the finite interval, not a single speed sample, determines beam and gas fractions', () => {
  const s = beamReadings(cell);
  near(s.gasMean, 476.287036774831);
  near(s.beamMean, 561.1124458994477);
  const tail = speed => {
    const u2 = (speed / s.peak) ** 2;
    return (1 + u2) * Math.exp(-u2);
  };
  near(s.beamBand, tail(s.low) - tail(s.high), 1e-8);
  near(s.fractionError ** 2, s.gasBand * (1 - s.gasBand) / 1200);
  const slow = beamReadings({ ...cell, center: 300 });
  const fast = beamReadings({ ...cell, center: 700 });
  assert.ok(slow.beamBand < slow.gasBand);
  assert.ok(fast.beamBand > fast.gasBand);
});

test('screen acceptance, Poisson error and inverse axial time mapping', () => {
  const s = beamReadings(cell);
  near(s.early, .65 / 500);
  near(s.late, .65 / 300);
  const shifted = beamReadings({ ...cell, center: 500 });
  near(shifted.early, .65 / 600);
  near(shifted.late, .65 / 400);
  near(s.acceptance, .12 ** 2 / (.65 ** 2 + .12 ** 2));
  near(s.count, 1e19 * s.gasMean / 4 * Math.PI * (5e-6) ** 2 * s.beamBand * s.acceptance * .001);
  near(s.noise ** 2, s.count);
  const narrow = beamReadings({ ...cell, diameter: 5 });
  near(narrow.count, s.count / 4);
  near(narrow.noise, s.noise / 2);
  const further = beamReadings({ ...cell, distance: 80 });
  assert.ok(further.count < s.count);
  near(further.early, s.early * 80 / 65);
  near(further.late, s.late * 80 / 65);
  near(further.beamMean, s.beamMean);
});

test('all allowed extreme settings yield finite predictions and fit the gauge', () => {
  for (const direction of ['six', 'isotropic']) for (const speed of [200, 800]) {
    for (const density of [.5, 4.5]) {
      const s = wallPressure({ ...gas, direction, speed, density }, 1e-3);
      assert.ok(s.pressure > 0 && s.pressure < 5e5);
      assert.ok(Object.values(s).every(Number.isFinite));
    }
  }
  for (const center of [200, 850]) for (const width of [40, 300]) for (const temperature of [200, 600]) {
    const s = beamReadings({ ...cell, center, width, temperature });
    assert.ok(Object.values(s).every(Number.isFinite));
    assert.ok(s.low > 0 && s.early < s.late);
    assert.ok(s.gasBand > 0 && s.gasBand < 1 && s.beamBand > 0 && s.beamBand < 1);
  }
});
