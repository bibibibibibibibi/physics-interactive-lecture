import { hasRecordedScenes } from '@/lib/illustrated-courses'
const prefix = 'physics-lecture-position:'

export interface LecturePosition {
  page: number
  total: number
  updatedAt: number
}

export function readLecturePosition(lessonId: string): LecturePosition | null {
  try {
    const position = JSON.parse(localStorage.getItem(prefix + lessonId) ?? 'null')
    if (position && Number.isSafeInteger(position.page) && position.page > 0 &&
      Number.isSafeInteger(position.total) && position.total >= position.page &&
      Number.isFinite(position.updatedAt) && position.updatedAt > 0) return position
  } catch { /* A course can be used with browser storage unavailable. */ }
  return null
}

export function saveLecturePosition(lessonId: string, page: number, total: number) {
  try {
    localStorage.setItem(prefix + lessonId, JSON.stringify({ page, total, updatedAt: Date.now() }))
  } catch { /* Browser storage is optional for playback. */ }
}

// Browser Back and a reload should restore this entry's page, independently of
// the most recent visit saved in another tab. Use the existing page deep link.
export function bookmarkLecturePage(page: number) {
  const url = new URL(location.href)
  if (url.searchParams.get('derive') === String(page)) return
  const id = url.searchParams.get('course')
  if (id === 'kin5-3' || hasRecordedScenes(id) || url.searchParams.get('studio') === '1') {
    url.searchParams.delete('at')
    url.searchParams.delete('step')
  }
  url.searchParams.set('derive', String(page))
  try { history.replaceState(history.state, '', url) }
  catch { /* Some embedded browsers disallow changing the address. */ }
}

export function readRecentLecture() {
  let latest: ({ lessonId: string } & LecturePosition) | null = null
  try {
    for (let index = 0; index < localStorage.length; index++) {
      const key = localStorage.key(index)
      if (!key?.startsWith(prefix)) continue
      const lessonId = key.slice(prefix.length)
      const position = readLecturePosition(lessonId)
      if (position && (!latest || position.updatedAt > latest.updatedAt)) latest = { lessonId, ...position }
    }
  } catch { /* The portal can be used when browser storage is unavailable. */ }
  return latest
}

export function lectureHref(lessonId: string, resume = false) {
  return `/?course=${encodeURIComponent(lessonId)}${resume ? '&resume=1' : ''}`
}
