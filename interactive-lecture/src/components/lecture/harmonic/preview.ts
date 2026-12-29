import type { StudyPrompt, WebLec, WebPage } from '@/lib/weblec'
import { hasRecordedScenes } from '@/lib/illustrated-courses'
import { COURSE_BASE, COURSE_ID } from '@/lib/course'
import { loadGaussBoard, playbackBase as regularMedia, type GaussBoard as Gauss } from '../gauss/load'
import type { SceneFrame, Probe } from '../gauss/scene'

// The regular website serves the synchronized recording from the live folder.
// Keep the isolated review server and self-contained file on their own media.
const studio = COURSE_ID === 'shm' && document.documentElement.hasAttribute('data-spring-preview')
export const isSpringFile = studio && !!window.__WEBLEC__ && window.__WEBLEC_LESSON__?.id === 'shm'
  && document.documentElement.hasAttribute('data-native-offline')
export const isSpringPreview = isSpringFile ||
  (studio && !window.__WEBLEC__ && new URLSearchParams(location.search).get('studio') === '1')
export const hasIllustratedBoard = isSpringPreview || (hasRecordedScenes(COURSE_ID) && !window.__WEBLEC__)
export const playbackBase = hasIllustratedBoard
  ? COURSE_BASE + (isSpringPreview ? 'studio/' : 'live/')
  : regularMedia
export type GaussBoard = Pick<Gauss,
  'LectureHeader' | 'Sections' | 'sheetHeight' | 'stopsFor' | 'stepStart' | 'outlineTitle'> & {
    studyPrompts?: StudyPrompt[][]
    LiveBoard: (props: SceneFrame & { projecting?: boolean; adjust?: (p: Probe) => void }) => React.JSX.Element
  }
export type { Probe }

export function promptIndex(page: WebPage, t: number) {
  const items=page.studyPrompts
  if (!items?.length) return 0
  let i=items.length-1
  while(i>0 && (items[i].start ?? 0)>t+.00001) i--
  return i
}

export function passageHelp(page: WebPage | undefined, t: number) {
  if (!page?.studyPrompts?.length) return
  const n=promptIndex(page,t)
  return page.studyPrompts.slice(0,n+1).reverse().map(p=>({q:p.question,a:p.answer}))
}

export function loadLectureBoard(source: Promise<WebLec>): Promise<GaussBoard> | undefined {
  if (hasIllustratedBoard && COURSE_ID?.startsWith('kin1-')) {
    const id = COURSE_ID
    return Promise.all([import('../kinematics'), source]).then(([module, data]) => module.kinematicsBoard(id, data))
  }
  if (hasIllustratedBoard && COURSE_ID?.startsWith('kin2-')) {
    const id = COURSE_ID
    return Promise.all([import('../dynamics'), source]).then(([module, data]) => module.dynamicsBoard(id, data))
  }
  if (hasIllustratedBoard && COURSE_ID?.startsWith('kin3-')) {
    const id = COURSE_ID
    return Promise.all([import('../conservation'), source]).then(([module, data]) => module.conservationBoard(id, data))
  }
  if (hasIllustratedBoard && COURSE_ID?.startsWith('kin5-')) {
    const id = COURSE_ID
    return Promise.all([import('../electric'), source]).then(([module, data]) => module.electricBoard(id, data))
  }
  if (hasIllustratedBoard && COURSE_ID?.startsWith('kin6-')) {
    const id = COURSE_ID
    return Promise.all([import('../matter'), source]).then(([module, data]) => module.matterBoard(id, data))
  }
  if (hasIllustratedBoard && COURSE_ID && ['kin7-1', 'kin7-2', 'kin7-3', 'kin7-4', 'kin7-5', 'kin7-6', 'kin7-7', 'kin7-8', 'kin7-9', 'kin8-1', 'kin8-2', 'kin8-3', 'kin8-4', 'kin8-5', 'rotvec', 'pendulum', 'energy', 'compose', 'damping', 'emosc', 'nonlinear'].includes(COURSE_ID)) {
    const id = COURSE_ID
    return Promise.all([import('../fieldwaves'), source]).then(([module, data]) => module.fieldwavesBoard(id, data))
  }
  if (hasIllustratedBoard && COURSE_ID && ['kin10-1', 'kin10-2', 'kin10-3', 'kin10-4', 'kin10-5', 'kin10-6', 'opt11-1', 'opt11-2', 'opt11-3', 'opt11-4', 'opt11-5', 'opt11-6', 'opt11-7', 'opt11-8', 'opt11-9', 'opt11-10', 'opt11-11', 'opt11-12', 'opt11-13', 'opt11-14', 'kin12-1', 'kin12-2', 'kin12-3', 'kin12-4', 'kin12-5', 'kin12-6', 'kin12-7', 'kin12-8', 'kin12-9', 'kin12-10'].includes(COURSE_ID)) {
    const id = COURSE_ID
    return Promise.all([import('../waveoptics'), source]).then(([module, data]) => module.waveopticsBoard(id, data))
  }
  if (hasIllustratedBoard) return Promise.all([import('./index'), source])
    .then(([module, data]) => module.harmonicBoard(data))
  return loadGaussBoard()
}
