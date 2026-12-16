export const minV = 0.49, maxV = 3.8;
export const firstDropsFraction = 0.02;

export function pistonPosition(volume) {
  const bounded = Math.max(minV, Math.min(maxV, volume));
  return Math.log(bounded / maxV) / Math.log(minV / maxV);
}

// Time is paced for observation. Only the model's saturation volumes stop the piston.
export function createStroke(coexistence) {
  const points = [{ at: 0 }];
  if (coexistence) {
    const { vapor, liquid } = coexistence;
    const firstDrops = vapor - firstDropsFraction * (vapor - liquid);
    for (const [volume, stop, minimumSeconds] of [
      [vapor, 'dew', 0], [firstDrops, null, 2], [liquid, 'bubble', 3.5],
    ]) {
      if (volume > minV && volume < maxV) points.push({ at: pistonPosition(volume), stop, minimumSeconds });
    }
  }
  points.push({ at: 1 });
  const legs = points.slice(1).map((end, i) => {
    const start = points[i];
    const width = end.at - start.at;
    return { start, end, speed: width / Math.max(12 * width, end.minimumSeconds || 0) };
  });
  const backwards = [...legs].reverse();
  return {
    advance(position, direction, seconds) {
      for (const leg of direction > 0 ? legs : backwards) {
        const target = direction > 0 ? leg.end : leg.start;
        const distance = direction * (target.at - position);
        if (distance <= 0) continue;
        const travel = distance / leg.speed;
        if (seconds < travel) {
          const next = position + direction * seconds * leg.speed;
          if (direction * (target.at - next) > 0) return { position: next };
        }
        position = target.at;
        if (target.stop) return { position, stop: target.stop };
        seconds = Math.max(0, seconds - travel);
      }
      return { position };
    },
  };
}
