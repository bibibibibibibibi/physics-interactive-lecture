import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { loadExerciseBank, loadLessons } from './lessons.mjs'

const app = fileURLToPath(new URL('../', import.meta.url))
const read = path => JSON.parse(readFileSync(resolve(app, path), 'utf8'))

test('course menus and textbook links resolve to distinct classroom homework sheets', () => {
  const { documents } = read('server/exercises.json')
  const index = read('public/learn/reading/index.json')
  const catalog = loadLessons(resolve(app, 'public'), app, documents)
  assert.equal(new Set([...catalog.values()].map(lesson => lesson.chapter)).size, Object.keys(index).length + 2)
  assert.deepEqual(catalog.get('kin1-1').items.map(item => item.problemRef), ['1-6', '1-11', '1-15'])
  assert.notDeepEqual(catalog.get('kin1-1').items, catalog.get('kin1-2').items)
  assert.ok(catalog.get('sp1').items.some(item => item.source === '课堂原定作业'))
  assert.equal(catalog.get('analytical-mechanics').chapter, 'analytical')
  for (const lesson of catalog.values()) {
    assert.ok(lesson.items.every(item => item.rubric && item.source))
    if (!lesson.textbookUrl) continue
    const url = new URL(lesson.textbookUrl, 'https://course.example.test')
    const chapter = index[url.searchParams.get('ch')]
    const section = url.searchParams.get('sec')
    assert.ok(section === 'intro' || chapter.sections.some(row => row.sec === section), lesson.id)
  }
})

test('every textbook exercise belongs to a single selectable section with a working reading link', () => {
  const lessons = loadLessons(resolve(app, 'public'), app, read('server/exercises.json').documents)
  const bank = loadExerciseBank(app, lessons)
  const byId = new Map(bank.map(item => [item.id, item]))
  assert.deepEqual([...byId.keys()].sort(), read('server/exercise-bank.json').map(item => item.id).sort())
  for (const question of bank) {
    const lesson = lessons.get(question.lessonId)
    assert.equal(question.chapter, lesson.chapter)
    const section = new URL(lesson.textbookUrl, 'http://localhost').searchParams.get('sec')
    const reading = read(`public/learn/reading/${lesson.chapter}/${section.replace('.', '-')}.json`)
    assert.ok([reading.courseId, ...(reading.courseIds ?? []), reading.homeworkLessonId].includes(lesson.id))
  }
  assert.equal(byId.get('ch01-29').lessonId, 'kin1-3')
  assert.equal(byId.get('ch07-7').lessonId, 'reading-ch07-1')
  assert.equal(byId.get('ch08-26').lessonId, 'reading-ch08-4')
  assert.equal(byId.get('ch10-36').lessonId, 'reading-ch10-7')
  assert.equal(byId.get('ch10-33').lessonId, 'reading-ch10-8')
  assert.equal(byId.get('ch13-37').lessonId, 'kin13-7')
})

test('each bank question and each exact section or supplementary prompt has a private solution', () => {
  const library = read('server/exercises.json')
  const lessons = loadLessons(resolve(app, 'public'), app, library.documents)
  const bank = loadExerciseBank(app, lessons)
  const bankSolutions = read('server/exercise-solutions.json')
  const coursework = read('server/coursework-solutions.json')
  assert.deepEqual(Object.keys(bankSolutions).sort(), bank.map(item => item.id).sort())
  const prompts = [...lessons.values()].flatMap(lesson => lesson.items).concat(library.exercises)
  for (const [key, value] of [
    ...bank.map(item => [item.id, bankSolutions[item.id]]),
    ...prompts.map(item => [item.prompt, coursework[item.prompt]]),
  ]) {
    assert.ok(typeof value === 'string' && value.trim().length > 0 && value.length <= 24000, key)
  }
})
