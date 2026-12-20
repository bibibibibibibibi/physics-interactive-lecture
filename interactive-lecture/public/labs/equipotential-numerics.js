// Passive finite-tip average: six points on a 2 cm spherical tip plus centre.
export function tipAveragedPotential(point, charges, potentialAt, radius = 0.02) {
  let total = potentialAt(...point, charges);
  for (let axis = 0; axis < 3; axis++) {
    for (const sign of [-1, 1]) {
      const sample = [...point];
      sample[axis] += sign * radius;
      total += potentialAt(...sample, charges);
    }
  }
  return total / 7;
}

export function gradientConsistency(point, charges, potentialAt, fieldAt, step = 1e-4) {
  const numerical = [0, 0, 0];
  for (let axis = 0; axis < 3; axis++) {
    const left = [...point], right = [...point];
    left[axis] -= step;
    right[axis] += step;
    numerical[axis] = -(potentialAt(...right, charges) - potentialAt(...left, charges)) / (2 * step);
  }
  const analytic = fieldAt(...point, charges);
  const error = Math.hypot(...numerical.map((value, axis) => value - analytic[axis]));
  return { numerical, analytic, error, relative: error / Math.max(1e-12, Math.hypot(...analytic)) };
}
