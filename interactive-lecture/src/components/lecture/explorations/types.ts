/** The axis labels include units. Both series share one physical scale. */
export interface Exploration {
  question: string
  instruction: string
  model: string
  x: string
  y: string
  min: number
  max: number
  step: number
  start: number
  fn: (x: number) => number
  compare?: (x: number) => number
  legend?: [string, string]
  colors?: [string, string]
  /** Explicit bounds for a narrow range of values far from zero. */
  yRange?: [number, number]
  /** Put the quantities used in the prediction on the horizontal scale. */
  marks?: number[]
  explain: string
  discrete?: boolean
}
