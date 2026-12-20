export const SIDEREAL_HOURS = 23.93447;
const DEGREES = Math.PI / 180;

export function precessionRate(latitude) {
  return -360 * Math.sin(latitude * DEGREES) / SIDEREAL_HOURS;
}

// Complete elliptic integral K(k), evaluated by the arithmetic-geometric mean.
export function ellipticK(k) {
  if (!(Number.isFinite(k) && Math.abs(k) < 1)) throw new RangeError('Elliptic modulus must satisfy |k| < 1');
  let a = 1, b = Math.sqrt(1 - k * k);
  for (let i = 0; i < 24 && Math.abs(a - b) > 1e-15; i++) [a, b] = [(a + b) / 2, Math.sqrt(a * b)];
  return Math.PI / (2 * a);
}

// Exact finite-amplitude period of an ideal rigid pendulum released from rest.
export function pendulumPeriod(length, amplitudeDegrees, gravity = 9.80665) {
  if (!(length > 0 && gravity > 0)) throw new RangeError('Pendulum length and gravity must be positive');
  const angle = amplitudeDegrees * DEGREES;
  if (!(angle >= 0 && angle < Math.PI)) throw new RangeError('Amplitude must be between 0 and 180 degrees');
  return 4 * Math.sqrt(length / gravity) * ellipticK(Math.sin(angle / 2));
}
