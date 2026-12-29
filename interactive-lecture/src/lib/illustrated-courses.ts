// Student chapters with an independent manual projector and a passage map.
// A new lesson joins only when its audio, visuals, captions and plan ship together.
const recorded = new Set(['shm', 'kin1-1', 'kin1-2', 'kin1-3',
  'kin2-1', 'kin2-2', 'kin2-3', 'kin2-4', 'kin2-5',
  'kin3-1', 'kin3-2', 'kin3-4', 'kin3-5', 'kin3-6', 'kin3-7', 'kin3-9', 'kin3-10',
  'kin5-1', 'kin5-2', 'kin5-4', 'kin5-5', 'kin5-6', 'kin5-7', 'kin5-8'])
export const hasRecordedScenes = (course?: string | null) => !!course && recorded.has(course)
