export type Probe = { index: number; value: number; sign: number; distance?: 1 | 2 }
export interface SceneFrame {
  pageIndex: number
  time: number
  show: boolean
  teacher?: boolean
  manual?: Probe | null
  ask?: () => void
}
export function install(host: HTMLDivElement): (frame: SceneFrame) => void
