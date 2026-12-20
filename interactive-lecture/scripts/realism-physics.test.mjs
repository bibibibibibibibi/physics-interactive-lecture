import assert from 'node:assert/strict';
import test from 'node:test';
import { speedOfSound } from '../public/labs/doppler-physics.js';
import { helixQuantities, PARTICLE_PROPERTIES } from '../public/labs/magnetic-helix.js';
import { gyroQuantities } from '../public/labs/gyroscope-precession.js';
import { pendulumPeriod } from '../public/labs/foucault-physics.js';
import { radialCdf } from '../public/labs/hydrogen-orbitals.js';
import { fringeVisibility } from '../public/labs/michelson-detector.js';
import { settings as polarizationSettings } from '../public/labs/polarization-waveplates.js';
import { eigenmodeIntensities } from '../public/labs/birefringence.js';
import { buildMirrorOrbit, particleQuantities } from '../public/labs/geomagnetic-mirror-physics.js';
import { gaussFlux } from '../public/labs/gauss-law.js';
import { capacitorQuantities } from '../public/labs/displacement-current.js';
import { fieldAt, potentialAt } from '../public/labs/equipotential-surfaces.js';
import { gradientConsistency, tipAveragedPotential } from '../public/labs/equipotential-numerics.js';
import { createZerothState, engageContact, heatCapacityA, stepZerothState, thermometerHeatCapacity } from '../public/labs/thermodynamic-zeroth-law-physics.js';
import { createInitialState, integrateProcessWork, sampleProcess } from '../public/labs/thermodynamic-first-law-physics.js';
import { buildCarnotCycle, defaultCarnot, integrateCycleWork } from '../public/labs/carnot-heat-engine-physics.js';
import { correctedDensity, densityUncertainty } from '../public/labs/molecular-speed-physics.js';

const close = (actual, expected, tolerance = 1e-10) => {
  assert.ok(Math.abs(actual - expected) <= tolerance, `${actual} differs from ${expected} by more than ${tolerance}`);
};

test('ideal-air sound speed matches 15 °C and increases with temperature', () => {
  close(speedOfSound(15), Math.sqrt(1.4 * 287.052874 * 288.15), 1e-12);
  assert.ok(Math.abs(speedOfSound(15) - 340.3) < 0.1);
  assert.ok(speedOfSound(35) > speedOfSound(-10));
});

test('electron and proton cyclotron periods and Lorentz forces use SI particle properties', () => {
  const input = { field: 0.95, perpendicular: 1.35, parallel: 0.34 };
  const electron = helixQuantities({ ...input, charge: 'negative' });
  const proton = helixQuantities({ ...input, charge: 'positive' });
  close(electron.physicalPeriod / proton.physicalPeriod,
    PARTICLE_PROPERTIES.negative.mass / PARTICLE_PROPERTIES.positive.mass, 1e-15);
  close(proton.physicalForce, PARTICLE_PROPERTIES.positive.charge * 1350 * 0.95, 1e-28);
  close(proton.physicalRadius, PARTICLE_PROPERTIES.positive.mass * 1350 /
    (PARTICLE_PROPERTIES.positive.charge * 0.95), 1e-12);
});

test('steady gyroscope precession is the slow root of the full rigid-body equation', () => {
  const values = { spin: 70, spinDirection: 'forward', arm: 0.4, gravity: 9.8, tilt: 62 };
  const result = gyroQuantities(values);
  const angle = values.tilt * Math.PI / 180;
  const i3 = 1 * 0.34 ** 2 / 2;
  const i1 = 1 * (values.arm ** 2 + 0.34 ** 2 / 4);
  const residual = i1 * result.precession ** 2 * Math.cos(angle)
    - i3 * result.spinRate * result.precession + values.gravity * values.arm;
  close(residual, 0, 1e-12);
  assert.ok(Math.abs(result.precession) > Math.abs(result.approximate));
});

test('finite-amplitude Foucault pendulum period exceeds its small-angle limit', () => {
  const small = pendulumPeriod(11, 0);
  assert.ok(pendulumPeriod(11, 35) > small);
  close(small, 2 * Math.PI * Math.sqrt(11 / 9.80665), 1e-12);
});

test('hydrogen analytic radial CDFs are monotone and approach unit probability', () => {
  for (const orbital of ['1s', '2s', '2pz']) {
    assert.equal(radialCdf(orbital, 0), 0);
    let previous = 0;
    for (const radius of [0.5, 1, 2, 4, 8, 12, 40]) {
      const current = radialCdf(orbital, radius);
      assert.ok(current >= previous && current <= 1);
      previous = current;
    }
    assert.ok(previous > 0.999999);
  }
});

test('Michelson coherence envelope gives unit visibility at zero OPD and suppresses distant fringes', () => {
  const base = { pattern: 'stripes', arm: 'both', armOffset: 0.55, displacement: 0, tiltX: 0, tiltY: 0 };
  close(fringeVisibility({ ...base, coherence: 50 }, 0, 0), 1);
  const rings = { ...base, pattern: 'rings', armOffset: 1.2 };
  assert.ok(fringeVisibility({ ...rings, coherence: 5000 }, 0, 0) >
    fringeVisibility({ ...rings, coherence: 50 }, 0, 0));
  assert.ok(fringeVisibility({ ...rings, coherence: 50 }, 0, 0) < 1e-15);
});

test('1000:1 analyzer transmits 0.1% crossed light and 99.9% parallel light', () => {
  const base = { inputAngle: 0, plateAxis: 0, plate: 'none', extinction: '1000' };
  close(polarizationSettings({ ...base, analyzerAngle: 90 }).intensity, 0.001, 1e-15);
  close(polarizationSettings({ ...base, analyzerAngle: 0 }).intensity, 0.999, 1e-15);
});

test('ordinary and extraordinary birefringent projections conserve input intensity', () => {
  for (const [input, axis] of [[45, 29], [0, 90], [137, 42]]) {
    const result = eigenmodeIntensities(input, axis);
    close(result.ordinary + result.extraordinary, 1, 1e-14);
  }
});

test('geomagnetic particle speed is subluminal and bounce time uses physical Earth radii', () => {
  for (const particle of ['electron', 'proton']) {
    const result = particleQuantities({ shell: 2.4, pitch: 35, particle, energy: 20 });
    assert.ok(result.speed > 0 && result.speed < 299792458);
    assert.ok(result.magneticMoment > 0);
    assert.ok(result.secondsPerOrbitUnit > 0);
    const orbit = buildMirrorOrbit({ shell: 2.4, pitch: 35 });
    assert.ok(orbit.trapped && orbit.duration > 0);
    assert.ok(orbit.duration * result.secondsPerOrbitUnit > 0);
  }
});

test('triangular Gauss surfaces close for enclosed and external charges', () => {
  for (const shape of ['sphere', 'ellipsoid']) {
    const inside = gaussFlux({ radius: 2, offset: 0.65, charge: 4, shape });
    close(inside.total, inside.expected, Math.abs(inside.expected) * 1e-12);
    const outside = gaussFlux({ radius: 2, offset: 3.2, charge: 4, shape });
    assert.equal(outside.expected, 0);
    close(outside.total, 0, 1e-11);
  }
});

test('displacement current, magnetic field and Ampère circulation are consistent', () => {
  const result = capacitorQuantities({ rate: 40, distance: 2.5, probeRadius: 3.25 });
  close(result.displacementDensity, 8.8541878128e-12 * 40000 / 0.0025, 1e-18);
  close(result.fraction, 0.25, 1e-15);
  close(result.enclosed, result.fullCurrent * 0.25, 1e-18);
  close(result.circulation, 2 * Math.PI * 0.0325 * result.magneticField, 1e-21);
  close(result.magneticField, 2e-7 * result.enclosed / 0.0325, 1e-21);
});

test('finite equipotential probe averages passively and numerical gradient matches E', () => {
  const point = [1, 0.3, 0.2];
  const charges = [{ q: 1, x: 0, y: 0, z: 0 }];
  const average = tipAveragedPotential(point, charges, potentialAt);
  const expected = [[0, 0, 0], [0.02, 0, 0], [-0.02, 0, 0], [0, 0.02, 0], [0, -0.02, 0], [0, 0, 0.02], [0, 0, -0.02]]
    .reduce((sum, offset) => sum + potentialAt(...point.map((value, axis) => value + offset[axis]), charges), 0) / 7;
  close(average, expected, 1e-12);
  const gradient = gradientConsistency(point, charges, potentialAt, fieldAt);
  assert.ok(gradient.relative < 1e-8);
});

test('finite thermometer conserves total energy and cools the hot sample on contact', () => {
  const state = createZerothState(50, 26, thermometerHeatCapacity);
  engageContact(state, 'a');
  const initialEnergy = heatCapacityA * 50 + thermometerHeatCapacity * 22;
  stepZerothState(state, 1);
  close(heatCapacityA * state.temperatureA + thermometerHeatCapacity * state.probeTemperature, initialEnergy, 1e-10);
  assert.ok(state.temperatureA < 50);
  assert.ok(state.probeTemperature > 22);
});

test('numerical process work converges to the analytical isothermal work', () => {
  const start = createInitialState();
  const exact = sampleProcess(start, 'isothermal', 12, 1).work;
  const coarse = Math.abs(integrateProcessWork(start, 'isothermal', 12, 50) - exact);
  const fine = Math.abs(integrateProcessWork(start, 'isothermal', 12, 200) - exact);
  assert.ok(fine < coarse / 12);
  assert.ok(fine < Math.abs(exact) * 1e-5);
});

test('Carnot p–V trapezoidal loop area converges to analytical net work', () => {
  const cycle = buildCarnotCycle(defaultCarnot);
  close(cycle.loopWork, cycle.work, Math.abs(cycle.work) * 0.002);
  const refined = integrateCycleWork(cycle.paths, 320);
  assert.ok(Math.abs(refined - cycle.work) < Math.abs(cycle.loopResidual) / 20);
});

test('molecular density 1σ is the corrected density of the Poisson count error', () => {
  assert.equal(densityUncertainty(144, 8, 1800, 420), correctedDensity(12, 8, 1800, 420));
});
