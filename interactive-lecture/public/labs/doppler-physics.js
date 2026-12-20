// Geometry is dimensionless: one model length is 100 m. The duration of one
// model time unit is fixed by the actual speed of sound at the chosen temperature.
export const emissionPeriod = 0.65;
export const engineFrequency = 150;
export const MODEL_LENGTH_METRES = 100;

export function speedOfSound(celsius) {
  if (!(Number.isFinite(celsius) && celsius > -273.15)) throw new RangeError('Temperature must be above absolute zero');
  return Math.sqrt(1.4 * 287.052874 * (celsius + 273.15));
}

export function acousticScale(celsius) {
  const soundSpeed = speedOfSound(celsius);
  return { soundSpeed, metresPerUnit: MODEL_LENGTH_METRES, secondsPerUnit: MODEL_LENGTH_METRES / soundSpeed };
}

export function waveArrival(emission, sourceX, observerX, transverseDistance) {
  return emission + Math.hypot(sourceX - observerX, transverseDistance);
}

export function wavePassage({ mach, observer, offset, altitude = 0 }) {
  const duration = mach > 0 ? Math.min(12, 7.4 / mach) : 12;
  const start = -mach * duration / 2;
  const transverse = Math.hypot(offset, altitude);
  const arrival = emission => waveArrival(emission, start + mach * emission, observer, transverse);
  // Arrival is convex. Its interior minimum is the first contact with the Mach envelope.
  const tangent = mach > 1 ? (observer - start - transverse / Math.sqrt(mach * mach - 1)) / mach : null;
  const hasConeArrival = tangent !== null && tangent > 0 && tangent < duration;
  const intervals = hasConeArrival ? [[0, tangent], [tangent, duration]] : [[0, duration]];
  const pulses = Array.from({ length: Math.floor(duration / emissionPeriod) + 1 }, (_, id) => {
    const emission = id * emissionPeriod;
    return { id, x: start + mach * emission, emission, arrival: arrival(emission) };
  });
  const received = [...pulses].sort((a, b) => a.arrival - b.arrival);
  return { start, duration, pulses, received, mach, observer, transverse, arrival, intervals,
    boomTime: hasConeArrival ? arrival(tangent) : null,
    cycle: Math.max(arrival(0), arrival(duration), duration) + 0.65 };
}

export function receptionAt(pass, reception) {
  const branches = [];
  for (const [first, last] of pass.intervals) {
    const leftTime = pass.arrival(first), rightTime = pass.arrival(last);
    if (reception < Math.min(leftTime, rightTime) || reception > Math.max(leftTime, rightTime)) continue;
    const increasing = leftTime <= rightTime;
    let low = first, high = last;
    // Invert each monotone branch separately. Works at M=1 and near first contact.
    for (let i = 0; i < 34; i++) {
      const mid = (low + high) / 2;
      if ((pass.arrival(mid) < reception) === increasing) low = mid;
      else high = mid;
    }
    const emission = (low + high) / 2;
    if (branches.some(branch => Math.abs(branch.emission - emission) < 1e-6)) continue;
    const dx = pass.observer - pass.start - pass.mach * emission;
    const distance = Math.hypot(dx, pass.transverse);
    const radialVelocity = distance > 0 ? pass.mach * dx / distance : 0; // approaching is positive
    const slope = Math.abs(1 - radialVelocity);
    branches.push({ emission, distance, radialVelocity,
      frequency: slope > 1e-7 ? engineFrequency / slope : Infinity });
  }
  return branches;
}
