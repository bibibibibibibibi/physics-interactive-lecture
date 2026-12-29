// Student chapters with an independent manual projector and a passage map.
// A new lesson joins only when its audio, visuals, captions and plan ship together.
const recorded = new Set(['shm', 'kin1-1', 'kin1-2', 'kin1-3',
  'kin2-1', 'kin2-2', 'kin2-3', 'kin2-4', 'kin2-5',
  'kin3-1', 'kin3-2', 'kin3-4', 'kin3-5', 'kin3-6', 'kin3-7', 'kin3-9', 'kin3-10',
  'kin5-1', 'kin5-2', 'kin5-4', 'kin5-5', 'kin5-6', 'kin5-7', 'kin5-8',
  'kin6-1', 'kin6-2', 'kin6-3', 'kin6-4', 'kin6-5', 'kin6-6', 'kin6-7',
  'pre_vector', 'kin4-1', 'kin4-2', 'kin4-3', 'kin4-4', 'kin4-5', 'kin4-6', 'kin4-7', 'kin4-8', 'kin4-9', 'kin16-1', 'kin16-2', 'kin16-3',
  'kin13-1', 'kin13-2', 'kin13-3', 'kin13-4', 'kin13-5', 'kin13-6', 'kin13-7', 'kin13-8', 'kin13-9', 'kin14-1', 'kin14-2', 'kin14-3', 'kin14-4', 'kin14-5', 'kin14-6', 'kin14-7', 'kin14-8', 'kin15-1', 'kin15-2', 'kin15-3', 'kin15-4', 'kin15-5', 'kin15-6', 'kin15-7', 'kin15-8', 'kin15-9', 'kin15-10', 'kin15-11', 'kin15-12', 'kin15-13', 'kin15-14', 'kin15-15',
  'kin10-1', 'kin10-2', 'kin10-3', 'kin10-4', 'kin10-5', 'kin10-6', 'opt11-1', 'opt11-2', 'opt11-3', 'opt11-4', 'opt11-5', 'opt11-6', 'opt11-7', 'opt11-8', 'opt11-9', 'opt11-10', 'opt11-11', 'opt11-12', 'opt11-13', 'opt11-14', 'kin12-1', 'kin12-2', 'kin12-3', 'kin12-4', 'kin12-5', 'kin12-6', 'kin12-7', 'kin12-8', 'kin12-9', 'kin12-10',
  'kin7-1', 'kin7-2', 'kin7-3', 'kin7-4', 'kin7-5', 'kin7-6', 'kin7-7', 'kin7-8', 'kin7-9', 'kin8-1', 'kin8-2', 'kin8-3', 'kin8-4', 'kin8-5', 'rotvec', 'pendulum', 'energy', 'compose', 'damping', 'emosc', 'nonlinear'])
export const hasRecordedScenes = (course?: string | null) => !!course && recorded.has(course)
