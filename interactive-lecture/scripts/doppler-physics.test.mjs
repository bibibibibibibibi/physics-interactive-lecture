import assert from 'node:assert/strict';
import test from 'node:test';
import { engineFrequency, receptionAt, wavePassage } from '../public/labs/doppler-physics.js';

const near = (value, expected, tolerance = 1e-6) =>
  assert.ok(Math.abs(value - expected) < tolerance, `expected ${value} to be within ${tolerance} of ${expected}`);
const flight = mach => wavePassage({ mach, observer: 0.6, offset: -0.5, altitude: 1.25 });

test('a stationary engine is heard only after the travel time, at its source frequency', () => {
  const pass = flight(0);
  assert.deepEqual(receptionAt(pass, 0), []);
  const distance = Math.hypot(0.6, 0.5, 1.25);
  near(pass.arrival(0), distance);
  const [sound] = receptionAt(pass, distance + 1);
  near(sound.emission, 1);
  near(sound.frequency, engineFrequency);
  assert.deepEqual(receptionAt(pass, pass.cycle), []);
});

test('approach and recession are heard at the retarded emission position', () => {
  const pass = flight(0.65);
  const overhead = (pass.observer - pass.start) / pass.mach;
  const pitches = [overhead - 1.5, overhead, overhead + 1.5].map(emission => {
    const arrival = pass.arrival(emission);
    const [sound] = receptionAt(pass, arrival);
    near(sound.emission, emission);
    const delta = 0.00001;
    const timeStretch = (pass.arrival(emission + delta) - pass.arrival(emission - delta)) / (2 * delta);
    near(sound.frequency, engineFrequency / timeStretch);
    return sound.frequency;
  });
  assert.ok(pitches[0] > engineFrequency && pitches[2] < engineFrequency);
  near(pitches[1], engineFrequency);
  near(pass.arrival(overhead) - overhead, Math.hypot(0.5, 1.25));
});

test('the shock reaches the observer after the flypast and joins two emission branches', () => {
  const pass = flight(1.4);
  const overhead = (pass.observer - pass.start) / pass.mach;
  near(pass.boomTime - overhead, pass.transverse * Math.sqrt(pass.mach ** 2 - 1) / pass.mach);
  assert.deepEqual(receptionAt(pass, overhead), []);
  assert.equal(receptionAt(pass, pass.boomTime).length, 1);
  const receiverTime = pass.boomTime + 0.035;
  const arrivals = receptionAt(pass, receiverTime);
  assert.equal(arrivals.length, 2);
  for (const sound of arrivals) near(pass.arrival(sound.emission), receiverTime);
  assert.ok(arrivals[0].radialVelocity > 1 && arrivals[1].radialVelocity < 1);
  assert.deepEqual(receptionAt(pass, pass.cycle), []);
});

test('sonic and near-sonic flight remain invertible for an observer off the flight path', () => {
  for (const mach of [0.99999, 1, 1.00001]) {
    const pass = flight(mach);
    assert.equal(pass.boomTime, null);
    for (const emission of [0.2, 1, pass.duration - 0.2]) {
      const [sound] = receptionAt(pass, pass.arrival(emission));
      near(sound.emission, emission);
      assert.ok(Number.isFinite(sound.frequency));
    }
  }
});

test('finite flight can end before any Mach cone reaches the listener', () => {
  const pass = wavePassage({ mach: 1.4, observer: 2.5, offset: 0, altitude: 0.65 });
  const farther = wavePassage({ mach: 1.4, observer: 2.5, offset: 2, altitude: 2.45 });
  assert.ok(farther.boomTime > pass.boomTime);
  const beforeFlight = wavePassage({ mach: 1.1, observer: -2.5, offset: 2, altitude: 2.45 });
  assert.equal(beforeFlight.boomTime, null);
  assert.deepEqual(receptionAt(beforeFlight, beforeFlight.arrival(0) - 0.001), []);
  assert.equal(receptionAt(beforeFlight, beforeFlight.arrival(0) + 0.001).length, 1);
});
