// Student chapters with an independent manual projector and a passage map.
// A new lesson joins only when its audio, visuals, captions and plan ship together.
const recorded = new Set(['shm', 'kin1-1', 'kin1-2', 'kin1-3',
  'kin2-1', 'kin2-2', 'kin2-3', 'kin2-4', 'kin2-5',
  'kin3-1', 'kin3-2', 'kin3-4', 'kin3-5', 'kin3-6', 'kin3-7', 'kin3-9', 'kin3-10',
  'kin5-1', 'kin5-2', 'kin5-4', 'kin5-5', 'kin5-6', 'kin5-7', 'kin5-8',
  'kin6-1', 'kin6-2', 'kin6-3', 'kin6-4', 'kin6-5', 'kin6-6', 'kin6-7',
  'kin7-1', 'kin7-2', 'kin7-3', 'kin7-4', 'kin7-5', 'kin7-6', 'kin7-7', 'kin7-8', 'kin7-9', 'kin8-1', 'kin8-2', 'kin8-3', 'kin8-4', 'kin8-5', 'rotvec', 'pendulum', 'energy', 'compose', 'damping', 'emosc', 'nonlinear'])
export const hasRecordedScenes = (course?: string | null) => !!course && recorded.has(course)
