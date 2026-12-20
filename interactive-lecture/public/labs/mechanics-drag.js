// Lock an axis in world space when the hand takes hold. Project the pointer
// onto its image line, then undo perspective so an oblique rail still tracks
// the hand. The axis length is the distance travelled per unit of the setting.
export function railDrag({ camera, canvas }, origin, axis, initial, fallback = [1, 0]) {
  const point = origin.clone().applyMatrix4(camera.matrixWorldInverse);
  const next = origin.clone().add(axis).applyMatrix4(camera.matrixWorldInverse);
  const depthSlope = (next.z - point.z) / point.z;
  point.applyMatrix4(camera.projectionMatrix);
  next.applyMatrix4(camera.projectionMatrix);
  const x = (next.x - point.x) * canvas.clientWidth * 0.5 * (1 + depthSlope);
  const y = (point.y - next.y) * canvas.clientHeight * 0.5 * (1 + depthSlope);
  const norm = Math.hypot(x, y);
  return (dx, dy) => {
    // Edge-on projections lose a degree of freedom. Keep a deliberate,
    // slower adjustment instead of letting one pixel cross the entire rail.
    if (norm < 10) return initial + (fallback[0] * dx + fallback[1] * dy) / 180;
    const distance = (x * dx + y * dy) / (norm * Math.max(60, norm));
    return initial + distance / Math.max(0.05, 1 - distance * depthSlope);
  };
}
