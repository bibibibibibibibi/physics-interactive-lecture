// Student chapters with an independent manual projector and a passage map.
// A new lesson joins only when its audio, visuals, captions and plan ship together.
const recorded = new Set(['shm', 'kin1-1', 'kin1-2', 'kin1-3',
  'kin2-1', 'kin2-2', 'kin2-3', 'kin2-4', 'kin2-5'])
export const hasRecordedScenes = (course?: string | null) => !!course && recorded.has(course)
