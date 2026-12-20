const MAJOR_AXIS = 1.28;
const MINOR_AXIS = 0.78;
const SOURCE_CHARGE = -1;
const COULOMB = 8.9875517923; // V·m per nC
const DENSITY_SCALE = 0.25; // nC/m² at full display intensity
const BAND_COUNT = 36;
const TAU = 2 * Math.PI;

const GAUSS_NODES = [
  [0.1834346424956498, 0.3626837833783620],
  [0.5255324099163290, 0.3137066458778873],
  [0.7966664774136267, 0.2223810344533745],
  [0.9602898564975363, 0.1012285362903763],
];

function quadrature(start, end) {
  const middle = (start + end) / 2;
  const radius = (end - start) / 2;
  return GAUSS_NODES.flatMap(([node, weight]) => [
    [middle - node * radius, weight * radius],
    [middle + node * radius, weight * radius],
  ]);
}

function surfacePoint(theta) {
  const sine = Math.sin(theta);
  const cosine = Math.cos(theta);
  const radial = MINOR_AXIS * sine;
  const areaFactor = TAU * radial * Math.hypot(MAJOR_AXIS * sine, MINOR_AXIS * cosine);
  return { x: MAJOR_AXIS * cosine, radial, areaFactor };
}

function surfaceSample(theta, weight) {
  const { x, radial, areaFactor } = surfacePoint(theta);
  return { x, radial, weight: areaFactor * weight };
}

function makeBand(index) {
  const width = Math.PI / BAND_COUNT;
  const theta = (index + 0.5) * width;
  const center = surfacePoint(theta);
  const samples = quadrature(theta - width / 2, theta + width / 2)
    .map(([position, weight]) => surfaceSample(position, weight));
  const area = samples.reduce((total, sample) => total + sample.weight, 0);
  // Resolve the logarithmic self singularity with θ'−θ = ±(Δθ/2)u².
  const selfSamples = quadrature(0, 1).flatMap(([u, weight]) => {
    const offset = width / 2 * u * u;
    return [-1, 1].map(sign => surfaceSample(theta + sign * offset, weight * width * u));
  });
  const count = Math.max(4, Math.round(24 * Math.sin(theta)));
  const display = Array.from({ length: count }, (_, i) => {
    const phi = TAU * (i + (index % 2) * 0.5) / count;
    return { x: center.x, y: center.radial * Math.cos(phi), z: center.radial * Math.sin(phi) };
  });
  return { center, samples, selfSamples, area, display };
}

function ringKernel(observation, source) {
  // Azimuthal average of 1/r, using K(k) = π/[2 AGM(1,k')].
  const delta = observation.x - source.x;
  const farDistance = Math.hypot(delta, observation.radial + source.radial);
  let arithmetic = 1;
  let geometric = Math.hypot(delta, observation.radial - source.radial) / farDistance;
  for (let i = 0; i < 18 && Math.abs(arithmetic - geometric) > 1e-14; i++) {
    const nextArithmetic = (arithmetic + geometric) / 2;
    geometric = Math.sqrt(arithmetic * geometric);
    arithmetic = nextArithmetic;
  }
  return 1 / (farDistance * arithmetic);
}

function factorize(matrix) {
  const size = matrix.length;
  const permutation = Array.from({ length: size }, (_, i) => i);
  for (let column = 0; column < size; column++) {
    let pivot = column;
    for (let row = column + 1; row < size; row++) {
      if (Math.abs(matrix[row][column]) > Math.abs(matrix[pivot][column])) pivot = row;
    }
    if (Math.abs(matrix[pivot][column]) < 1e-12) throw new Error('导体边界影响矩阵不可逆');
    [matrix[column], matrix[pivot]] = [matrix[pivot], matrix[column]];
    [permutation[column], permutation[pivot]] = [permutation[pivot], permutation[column]];
    for (let row = column + 1; row < size; row++) {
      matrix[row][column] /= matrix[column][column];
      for (let i = column + 1; i < size; i++) {
        matrix[row][i] -= matrix[row][column] * matrix[column][i];
      }
    }
  }

  return rightHandSide => {
    const values = Float64Array.from(permutation, row => rightHandSide[row]);
    for (let row = 0; row < size; row++) {
      for (let i = 0; i < row; i++) values[row] -= matrix[row][i] * values[i];
    }
    for (let row = size - 1; row >= 0; row--) {
      for (let i = row + 1; i < size; i++) values[row] -= matrix[row][i] * values[i];
      values[row] /= matrix[row][row];
    }
    return values;
  };
}

function sum(values) {
  return values.reduce((total, value) => total + value, 0);
}

function makeBoundary() {
  const bands = Array.from({ length: BAND_COUNT }, (_, i) => makeBand(i));
  // An unknown is the total charge of a constant-density surface band, in nC.
  const influences = bands.map(({ center }, row) => Float64Array.from(bands, (band, column) => {
    const samples = row === column ? band.selfSamples : band.samples;
    const integral = samples.reduce((total, sample) => total + sample.weight * ringKernel(center, sample), 0);
    return COULOMB * integral / band.area;
  }));
  const solve = factorize(influences);
  const unitPotential = solve(new Float64Array(BAND_COUNT).fill(1));
  return { bands, solve, unitPotential, capacitance: sum(unitPotential) };
}

let boundary;

export function createInductionPhysics() {
  boundary ??= makeBoundary();
  const { bands, solve, unitPotential, capacitance } = boundary;
  let previousDistance;
  let groundedBands;
  let groundedTotal;

  function groundedCharge(distance) {
    if (!(distance > MAJOR_AXIS)) throw new RangeError('外部电荷必须位于椭球导体之外');
    if (distance !== previousDistance) {
      groundedBands = distance === Infinity ? new Float64Array(BAND_COUNT) : solve(bands.map(({ center }) => (
        -COULOMB * SOURCE_CHARGE / Math.hypot(center.x + distance, center.radial)
      )));
      groundedTotal = sum(groundedBands);
      previousDistance = distance;
    }
    return groundedTotal;
  }

  return { groundedCharge, solve({ distance, grounded = false, netCharge = 0 }) {
    if (!grounded && !Number.isFinite(netCharge)) throw new RangeError('孤立导体的净电荷必须为有限值');
    const equilibriumCharge = groundedCharge(distance);

    // Superpose the zero-potential response and the unit-potential solution.
    const potential = grounded ? 0 : (netCharge - equilibriumCharge) / capacitance;
    const charges = [];
    let positiveCharge = 0;
    let negativeCharge = 0;
    for (let i = 0; i < BAND_COUNT; i++) {
      const band = bands[i];
      const charge = groundedBands[i] + potential * unitPotential[i];
      positiveCharge += Math.max(0, charge);
      negativeCharge += Math.min(0, charge);
      const density = Math.max(-1, Math.min(1, charge / (band.area * DENSITY_SCALE)));
      for (const point of band.display) charges.push({ ...point, density });
    }
    return {
      charges, potential, positiveCharge, negativeCharge, capacitance,
      netCharge: grounded ? groundedTotal : netCharge,
    };
  } };
}
