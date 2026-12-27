import { COURSE_BASE, COURSE_ID } from '@/lib/course'

// A website-only edition. The original track is paired with its own intact
// transcript in the parent folder, including for earlier offline exports.
export const hasGaussBoard = COURSE_ID === 'kin5-3' && !window.__WEBLEC__
export const playbackBase = hasGaussBoard ? COURSE_BASE + 'live/' : COURSE_BASE
export type GaussBoard = typeof import('./index')
export type { Probe } from './scene'

// Import the equations, geometry and teaching timeline for this lesson only.
export function loadGaussBoard(): Promise<GaussBoard> | undefined {
  if (hasGaussBoard) return import('./index')
}
