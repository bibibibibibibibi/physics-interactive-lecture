type Correction = { start: number; end: number; text: string }

// Sentence boundaries in the currently published recordings. Remove an entry
// when its audio is re-recorded and the corrected transcript is verified.
const corrections: Record<string, Correction[]> = {
  'kin13-2': [
    { start: 258.34, end: 263.5, text: '两种符号约定都表达了能量守恒。' },
    { start: 373.81, end: 379.71, text: '每循环一周，内能复原，净吸热为零就不能输出净功。' },
    { start: 397.75, end: 405.45, text: '吸收的热量与外界对系统做的功之和，只由初末态决定。' },
  ],
  'kin5-3': [
    { start: 173.59, end: 186.65, text: '点在闭合面内，总有向立体角为 4π。点在面外，穿入与穿出相互抵消，总和为零。这里排除点恰好落在面上的情形。' },
    { start: 249.44, end: 255.87, text: '电场沿径向，正电荷向外，负电荷向内。径向分量为 kq/r²。' },
    { start: 344.63, end: 348.97, text: '如果某个闭合面内净电荷为正，净通量为正。' },
    { start: 360.59, end: 367.69, text: '后面讲磁场时你会看到，磁场的高斯定理右边是零——因为迄今尚未发现磁单极子。' },
    { start: 559.2, end: 564.19, text: '两侧的场各自匀强，方向相反。有限板边缘附近不能这样近似。' },
    { start: 621.65, end: 629.35, text: '第二步，选择高斯面，让每一部分的电场法向分量分别为常量或零。' },
  ],
  'kin15-7': [
    { start: 45.2, end: 53.98, text: '电子过缝时，横向位置被限制在宽度 a 内。位置标准差要根据缝内的概率分布计算。' },
    { start: 90.65, end: 97.15, text: '缝宽与这个半宽的乘积为 h，这两个宽度都不等同于标准差。' },
    { start: 97.55, end: 105.9, text: '若用同一量子态的位置和动量标准差，量子力学给出的严格下限是 ħ 的一半。' },
    { start: 196.44, end: 202.68, text: '代入后，位置标准差的下限约为 2.6 × 10⁻³¹ 米。' },
    { start: 203.08, end: 207.02, text: '比 10⁻¹⁵ 米的核尺度小约 16 个数量级。' },
    { start: 207.42, end: 212.82, text: '这个下限远低于日常精度要求，经典近似够用。' },
    { start: 228.25, end: 234.83, text: '位置标准差的下限约为 2 × 10⁻⁷ 米，也就是 0.20 微米。' },
    { start: 235.23, end: 240.61, text: '这个下限约为原子尺度 10⁻¹⁰ 米的两千倍。' },
  ],
  'kin15-8': [
    { start: 161.03, end: 167.44, text: '定态的波函数通常随时间改变整体相位，能量与概率密度保持不变。' },
  ],
  'kin16-3': [
    { start: 39.73, end: 47.63, text: '孤立系统的总能量、总动量、总角动量和总电荷守恒。各粒子静质量之和可以改变。' },
    { start: 78.13, end: 84.13, text: '扣除电磁效应，在相同自旋和轨道下比较质子对、中子对和质子中子对。' },
    { start: 84.53, end: 88.56, text: '在总同位旋为一的通道中，三者近似相同。' },
    { start: 100.25, end: 104.11, text: '强相互作用中，总同位旋近似守恒。' },
  ],
}

// The small margins fall within the recorded gaps between sentences.
export function lectureCorrection(courseId: string | null | undefined, t: number,
  subtitles?: readonly (Correction & { textOnly?: boolean })[]): Correction | undefined {
  // Timings belong to each recording. New recordings omit textOnly.
  const replacement = subtitles?.find(s => s.textOnly && t >= s.start - 0.15 && t < s.end + 0.1)
  if (replacement) return replacement
  if (!courseId || !Object.prototype.hasOwnProperty.call(corrections, courseId)) return
  const original = corrections[courseId].find(({ start, end }) => t >= start - 0.15 && t < end + 0.1)
  // A re-recording may put an unrelated sentence inside an old mute interval.
  // Keep the legacy fix only when its exact cue is in the active recording.
  if (!original || !subtitles) return original
  return subtitles.some(s => s.start === original.start && s.end === original.end && s.text === original.text)
    ? original : undefined
}
