import { sampleProcess } from './thermodynamic-first-law-physics.js';

export const defaultCarnot = { hotTemperature: 480, coldTemperature: 300, volumeRatio: 1.65 };
export const carnotStrokes = [
  { label: '等温膨胀', mode: 'isothermal', reservoir: 'hot' },
  { label: '绝热膨胀', mode: 'adiabatic', reservoir: 'none' },
  { label: '等温压缩', mode: 'isothermal', reservoir: 'cold' },
  { label: '绝热压缩', mode: 'adiabatic', reservoir: 'none' },
];

export function buildCarnotCycle({ hotTemperature, coldTemperature, volumeRatio }) {
  if (![hotTemperature, coldTemperature, volumeRatio].every(Number.isFinite) ||
      coldTemperature <= 0 || hotTemperature <= coldTemperature || volumeRatio <= 1) {
    throw new RangeError('A Carnot engine requires T_hot > T_cold > 0 and an expansion ratio above one.');
  }
  // For the same monatomic ideal gas as the first-law experiment, TV^(2/3)
  // is invariant on both adiabats. Their volume ratios must therefore match.
  const initialVolume = 4;
  const adiabaticRatio = (hotTemperature / coldTemperature) ** 1.5;
  const volumes = [
    initialVolume, initialVolume * volumeRatio,
    initialVolume * volumeRatio * adiabaticRatio, initialVolume * adiabaticRatio,
  ];
  const corners = volumes.map((volume, index) =>
    sampleProcess({ volume, temperature: index < 2 ? hotTemperature : coldTemperature }, 'isothermal', volume, 0));
  let heatIn = 0, heatOut = 0, work = 0;
  const strokes = carnotStrokes.map((stroke, index) => {
    const start = corners[index];
    const target = volumes[(index + 1) % volumes.length];
    const result = { ...stroke, start, target, heatIn, heatOut, work };
    const end = sampleProcess(start, stroke.mode, target, 1);
    heatIn += Math.max(0, end.heat);
    heatOut += Math.max(0, -end.heat);
    work += end.work;
    return result;
  });
  const paths = strokes.map(({ start, mode, target }) =>
    Array.from({ length: 41 }, (_, index) => sampleProcess(start, mode, target, index / 40)));
  const loopWork = integrateCycleWork(paths);
  return {
    hotTemperature, coldTemperature, efficiency: 1 - coldTemperature / hotTemperature,
    heatIn, heatOut, work, loopWork, loopResidual: loopWork - work, corners, paths, strokes,
  };
}

export function integrateCycleWork(paths, subdivisions = 40) {
  let work = 0;
  for (const leg of cycleLegs(paths, subdivisions)) {
    let previous = leg[0];
    for (let i = 1; i < leg.length; i++) {
      const next = leg[i];
      work += (previous.pressure + next.pressure) * (next.volume - previous.volume) / 2;
      previous = next;
    }
  }
  return work;
}

function cycleLegs(paths, subdivisions) {
  // A cycle built at lower display resolution can be resampled exactly from
  // its thermodynamic strokes by passing the same four path arrays.
  if (subdivisions === 40) return paths;
  return paths.map(path => {
    const start = path[0], end = path.at(-1);
    const mode = Math.abs(end.temperature - start.temperature) < 1e-8 ? 'isothermal' : 'adiabatic';
    return Array.from({ length: subdivisions + 1 }, (_, i) => sampleProcess(start, mode, end.volume, i / subdivisions));
  });
}

export function sampleCarnotStroke(cycle, stroke, fraction) {
  const leg = cycle.strokes[stroke];
  const progress = Math.min(1, Math.max(0, fraction));
  const gas = sampleProcess(leg.start, leg.mode, leg.target, progress);
  const minVolume = cycle.corners[0].volume;
  const maxVolume = cycle.corners[2].volume;
  return {
    ...gas,
    stroke, progress, cycleProgress: (stroke + progress) / 4, reservoir: leg.reservoir,
    pistonFraction: (gas.volume - minVolume) / (maxVolume - minVolume),
    expanding: stroke < 2,
    heatIn: leg.heatIn + Math.max(0, gas.heat),
    heatOut: leg.heatOut + Math.max(0, -gas.heat),
    work: leg.work + gas.work,
    deltaU: gas.internalEnergy - cycle.corners[0].internalEnergy,
    hotTemperature: cycle.hotTemperature, coldTemperature: cycle.coldTemperature,
    completed: stroke === 3 && progress === 1,
  };
}
