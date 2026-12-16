import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const menus = {
  foundation: 'ch00', mechanics: 'ch01', newton: 'ch02', momentum: 'ch03',
  rotation: 'ch04', electric: 'ch05', conductor: 'ch06', magnetic: 'ch07',
  induction: 'ch08', '': 'ch09', wave: 'ch10', optics: 'ch11', thermal: 'ch12',
  thermo: 'ch13', relativity: 'ch14', quantum: 'ch15', nuclear: 'ch16',
  analytical: 'analytical', special: 'special',
}
const manuals = ['mechanics', 'em-waves', 'thermal-optics']
const json = path => JSON.parse(readFileSync(path, 'utf8'))
export const additionalAssignmentGroups = [
  { id: 'analytical', title: '分析力学' },
  { id: 'special', title: '教学节段专题' },
]

export function loadLessons(site, sourceRoot, documents) {
  const textbookMap = json(resolve(sourceRoot, 'src/lib/textbook-map.json'))
  const readingIndex = json(resolve(site, 'learn/reading/index.json'))
  const exerciseSections = json(resolve(sourceRoot, 'server/exercise-sections.json'))
  const bank = new Map()
  for (const name of manuals) {
    for (const [id, sheet] of Object.entries(json(resolve(sourceRoot, 'server/lesson-homework', name + '.json')))) {
      if (bank.has(id)) throw new Error('作业单课节重复：' + id)
      bank.set(id, sheet)
    }
  }
  const scanned = new Map(documents.map(document => [document.id, document.chapter]))
  const lessons = new Map()
  for (const [menu, chapter] of Object.entries(menus)) {
    const chapterLessons = []
    const filename = menu ? 'courses_' + menu + '.json' : 'courses.json'
    for (const row of json(resolve(site, 'weblec', filename))) {
      const set = bank.get(row.id)
      if (!set || typeof set.focus !== 'string' || !set.focus.trim() || !Array.isArray(set.items) || set.items.length < 3 || set.items.length > 6) {
        throw new Error(`课节作业未配齐：${row.id} · ${row.title}`)
      }
      const prompts = new Set()
      for (const item of set.items) {
        if (!item.prompt?.trim() || item.prompt.length > 3000 || !item.rubric?.trim() || item.rubric.length > 3000 ||
            !Number.isInteger(item.points) || item.points < 1 || item.points > 100 ||
            !item.source?.trim() || prompts.has(item.prompt)) {
          throw new Error('课节作业题干、来源、分值或评分依据无效：' + row.id)
        }
        if ((item.documentId && (!scanned.has(item.documentId) || !item.problemRef ||
              Number(scanned.get(item.documentId).slice(2)) !== parseInt(item.problemRef, 10))) ||
            (item.problemRef && !/^\d{1,2}[-–－]\d{1,3}(?:[a-z])?$/i.test(item.problemRef))) {
          throw new Error('课节作业引用无效：' + row.id + ' / ' + item.problemRef)
        }
        prompts.add(item.prompt)
      }
      chapterLessons.push({
        id: row.id, title: row.title, chapter, focus: set.focus,
        textbookUrl: textbookMap[row.id] ?? null,
        items: set.items,
      })
    }
    // Some textbook sections have exercises and a reading page but no lecture slides.
    for (const section of readingIndex[chapter]?.sections ?? []) {
      const id = 'reading-' + chapter + '-' + String(section.sec).split('.')[1]
      if (!Object.hasOwn(exerciseSections, id)) continue
      chapterLessons.push({
        id, chapter, title: `教材 §${section.sec} ${section.title}`,
        focus: section.title, textbookUrl: `/learn/textbook.html?ch=${chapter}&sec=${section.sec}`, items: [],
      })
    }
    if (chapterLessons.some(lesson => lesson.id.startsWith('reading-'))) {
      const pageOrder = new Map(readingIndex[chapter].sections.map((section, i) => [String(section.sec), i]))
      const order = lesson => {
        const query = lesson.textbookUrl?.split('?')[1]
        return pageOrder.get(new URLSearchParams(query).get('sec')) ?? Infinity
      }
      chapterLessons.sort((a, b) => order(a) - order(b))
    }
    for (const lesson of chapterLessons) {
      if (lessons.has(lesson.id)) throw new Error('课节重复：' + lesson.id)
      lessons.set(lesson.id, lesson)
    }
  }
  for (const id of bank.keys()) if (!lessons.has(id)) throw new Error('作业引用了课表中不存在的课节：' + id)
  return lessons
}

export function loadExerciseBank(sourceRoot, lessons) {
  const bank = json(resolve(sourceRoot, 'server/exercise-bank.json'))
  const sections = json(resolve(sourceRoot, 'server/exercise-sections.json'))
  const questions = new Map(bank.map(question => [question.id, question]))
  if (questions.size !== bank.length) throw new Error('教材题库包含重复的题号')
  const owners = new Map()
  for (const [lessonId, numbers] of Object.entries(sections)) {
    const lesson = lessons.get(lessonId)
    if (!lesson || !Array.isArray(numbers) || !numbers.length) throw new Error('教材习题的小节无效：' + lessonId)
    for (const number of numbers) {
      const id = lesson.chapter + '-' + number
      if (!Number.isInteger(number) || number < 1 || !questions.has(id)) throw new Error('小节引用了不存在的教材题号：' + id)
      if (owners.has(id)) throw new Error('教材题目重复归属：' + id)
      owners.set(id, lessonId)
    }
  }
  return bank.map(question => {
    const lessonId = owners.get(question.id)
    if (!lessonId) throw new Error('教材习题尚未归入小节：' + question.problemRef)
    return { ...question, lessonId }
  })
}
