import { mechanics } from './mechanics'
import { fields } from './fields'
import { waves } from './waves'
import { thermalCourse } from './thermodynamics'
import { thermal } from './thermal'
import { modern } from './modern'
import { thermodynamicsSample } from '@/lib/teaching-series'
import type { Exploration } from './types'

export const explorations: Record<string, Exploration> = {
  ...mechanics, ...fields, ...waves, ...thermal, ...modern, ...thermalCourse,
  [thermodynamicsSample.id]: {
    question: '气体膨胀时，温度开始下降的那一刻，吸热也随之结束吗？',
    instruction: '在 2 L 处记录读数，再拖到 2.5 L。内能和累计吸热量分别怎样变化？',
    model: '单原子理想气体　沿直线膨胀，p / kPa = 200 − 50 V / L',
    x: '体积 V / L', y: '从 1 L 开始累计的能量 / J',
    min: 1, max: 3, step: .01, start: 2, marks: [1, 1.5, 2, 2.5, 3],
    // ΔU = 3Δ(pV)/2, Q = ΔU + ∫p dV. One kPa·L is one joule.
    fn: v => 1.5 * ((200 - 50 * v) * v - 150),
    compare: v => (v - 1) * (400 - 100 * v),
    legend: ['内能变化 ΔU', '累计吸热 Q'],
    explain: '从 2 L 到 2.5 L，内能减少 18.75 J，累计吸热量却从 200 J 增至 225 J。气体对外做功 43.75 J，超过了吸收的热量。',
  },
}
