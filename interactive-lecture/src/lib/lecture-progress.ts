import { hasRecordedScenes } from '@/lib/illustrated-courses'
import { inquiryCourse } from '@/lib/inquiry'
import thermal from './thermodynamics-units.json'

export function thermalPosition(id: string) {
  return thermal.menu.find(lesson => lesson.id === id)
}

const prefix = 'physics-lecture-position:'

export interface LecturePosition {
  page: number
  total: number
  updatedAt: number
  cursor?: { at:number; duration:number }
}

export function readLecturePosition(lessonId: string): LecturePosition | null {
  try {
    const position = JSON.parse(localStorage.getItem(prefix + lessonId) ?? 'null')
    // The first Week 6 demo stored a zero-based page without a timestamp.
    // Keep its place until the shared player writes the first new bookmark.
    if (!position && lessonId === 'td-c04-s06') {
      const index = Number(localStorage.getItem('thermodynamics:td-c04-s06:page'))
      const total = thermalPosition(lessonId)?.count ?? 18
      if (Number.isSafeInteger(index) && index > 0 && index < total)
        return { page: index + 1, total, updatedAt: 0 }
    }
    if (position && Number.isSafeInteger(position.page) && position.page > 0 &&
      Number.isSafeInteger(position.total) && position.total >= position.page &&
      Number.isFinite(position.updatedAt) && position.updatedAt > 0) {
      const item = thermalPosition(lessonId)
      // The Week 6 example kept all its first 18 pages in place.
      if (lessonId === 'td-c04-s06' && item && position.total === 18)
        return { ...position, total:item.count }
      const mapping = [item?.expanded, item?.previous].find(p => p && p.length === position.total)
      if (mapping) return { ...position, page:mapping[position.page - 1], total:item?.count ?? position.total }
      return position
    }
  } catch { /* A course can be used with browser storage unavailable. */ }
  return null
}

export function saveLecturePosition(lessonId: string, page: number, total: number, cursor?: LecturePosition['cursor']) {
  try {
    localStorage.setItem(prefix + lessonId, JSON.stringify({ page, total, updatedAt: Date.now(), cursor }))
  } catch { /* Browser storage is optional for playback. */ }
}

// Browser Back and a reload should restore this entry's page, independently of
// the most recent visit saved in another tab. Use the existing page deep link.
export function bookmarkLecturePage(page: number) {
  const url = new URL(location.href)
  if (url.searchParams.get('derive') === String(page)) return
  const id = url.searchParams.get('course')
  if (id === 'kin5-3' || inquiryCourse(id) || hasRecordedScenes(id) || url.searchParams.get('studio') === '1' || (id && thermalPosition(id))) {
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
