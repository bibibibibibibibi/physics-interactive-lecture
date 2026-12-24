import assert from 'node:assert/strict'
import { once } from 'node:events'
import { createHash } from 'node:crypto'
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { Readable, Writable } from 'node:stream'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { addTeacher, createApi } from './api.mjs'
import { loadExerciseBank, loadLessons } from './lessons.mjs'
import { questionResponse } from '../public/classroom/question-response.js'
import { openStore } from './store.mjs'
import library from './exercises.json' with { type: 'json' }
import courseCards from '../public/learn/lesson-cards.json' with { type: 'json' }
import studyPlan from '../public/learn/study-plan.json' with { type: 'json' }

const origin = 'https://classroom.example.test'
const teacherPassword = 'Only-a-test-teacher-password-1'
const studentPassword = 'Only-a-test-student-password-1'
const temporaryPassword = 'Only-a-test-temporary-password-1'
const scanPath = '/library/documents/scan-exercise'
const exercise = {
  id: 'park-motion', chapter: 'ch01', title: '公园里的运动',
  prompt: '说明走完一圈的路程和位移。', source: '测试教师题库', points: 10, rubric: '路程与位移各占五分。',
}
const bankExercise = {
  id: 'bank-1-1', lessonId: 'kin1-1', chapter: 'ch01', title: '教材习题 1-1', problemRef: '1-1', documentId: 'scan-exercise',
  prompt: '根据图中的条件求位移。', source: '教材习题 · 1-1', points: 10,
  media: [{ id: 'fig1_15b.png', alt: '习题 1-1 图' }],
  solutionFigure: { id: 'worked.svg', alt: '位移矢量' },
}
const topic = {
  id: 'round-trip', chapter: 'ch01', section: '1.1', title: '回到起点',
  concept: '位移与路程', prompt: '如何比较两名回到起点的同学的运动？',
  signals: [{ id: 'different-distances', label: '比较路程', suggestion: '补画两种路径。' }],
}
const lesson = {
  id: 'kin1-1', chapter: 'ch01', title: '1-1 质点运动的描述', focus: '比较轨迹、路程与位移。',
  textbookUrl: '/learn/textbook.html?ch=ch01&sec=1.1',
  items: [{
    prompt: '根据直角坐标中的两个位置求位移。', points: 10, rubric: '用末坐标减初坐标。',
    source: '教材原题 · 1-1', problemRef: '1-1', documentId: 'scan-exercise',
  }],
}
const laterLesson = { ...lesson, id: 'kin1-2', title: '1-2 圆周运动', textbookUrl: '/learn/textbook.html?ch=ch01&sec=1.2' }
const forceLesson = {
  id: 'kin2-1', chapter: 'ch02', title: '2-1 牛顿运动定律', focus: '画出受力图。',
  textbookUrl: '/learn/textbook.html?ch=ch02&sec=2.1',
  items: [{ prompt: '列出匀速运动时的物体受力。', points: 10, rubric: '合外力为零。', source: '教材原题 · 2-1', problemRef: '2-1' }],
}

const roundTripSolution = '起点与终点重合，故位移为零；路程等于沿路径走过的一整圈长度。'
const displacementSolution = '分别用末位置的各坐标减去对应的初坐标，各分量与坐标基矢的乘积之和就是位移。'
const bankSolution = '从图中读出起点和终点，把从起点指向终点的有向线段写成各轴上的分量。'
const forceSolution = '先画出各个相互作用产生的力；若沿直线匀速运动，则加速度为零，由牛顿第二定律可知合力为零。'
const bankSolutions = { 'bank-1-1': bankSolution, 'bank-1-2': bankSolution, 'bank-1-3': bankSolution, 'bank-2-1': forceSolution }
const courseworkSolutions = { [exercise.prompt]: roundTripSolution, [lesson.items[0].prompt]: displacementSolution, [forceLesson.items[0].prompt]: forceSolution }

function client(handle, initialCookie = '') {
  let cookie = initialCookie
  return {
    get cookie() { return cookie },
    async request(method, path, data, expected = 200, requestOrigin = origin, options = {}) {
      const chunks = []
      const headers = new Map()
      const wire = data instanceof FormData ? new Response(data) : null
      const payload = wire ? Buffer.from(await wire.arrayBuffer()) : data === undefined ? null : Buffer.from(JSON.stringify(data))
      const req = Readable.from(payload ? [payload] : [])
      Object.assign(req, {
        method,
        headers: {
          host: 'classroom.example.test', origin: requestOrigin, cookie,
          'content-type': wire?.headers.get('content-type') ?? 'application/json', ...options.headers,
        },
        socket: { remoteAddress: '127.0.0.1' },
      })
      const res = new Writable({
        write(chunk, _encoding, done) {
          chunks.push(Buffer.from(chunk))
          done()
        },
      })
      res.setHeader = (name, value) => headers.set(name.toLowerCase(), value)
      res.writeHead = (status, extra = {}) => {
        res.statusCode = status
        res.headersSent = true
        for (const [name, value] of Object.entries(extra)) res.setHeader(name, value)
        return res
      }
      const finished = once(res, 'finish')
      await handle(req, res, `/api/classroom${path}`)
      await finished
      const bytes = Buffer.concat(chunks)
      assert.equal(res.statusCode, expected, `${method} ${path}: ${bytes.subarray(0, 500).toString()}`)
      assert.equal(headers.get('cache-control'), 'no-store')
      const setCookie = headers.get('set-cookie')
      if (setCookie) {
        assert.match(setCookie, /; HttpOnly; SameSite=Strict;/)
        assert.match(setCookie, /; Secure$/)
        cookie = setCookie.split(';')[0]
      }
      const type = headers.get('content-type')
      const result = type?.startsWith('image/') || type === 'application/pdf' ? bytes : JSON.parse(bytes.toString())
      return options.includeHeaders ? { body: result, headers } : result
    },
  }
}

function uploadedFiles(files, answers = []) {
  const form = new FormData()
  form.append('submission', JSON.stringify({ answers }))
  for (const [key, bytes, name, type] of files) form.append(key, new Blob([bytes], { type }), name)
  return form
}

const photo = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIHWP4z8DwHwAFgAI/ScLbtAAAAABJRU5ErkJggg==', 'base64')
const scan = Buffer.from('%PDF-1.7\n% Test scan\n%%EOF\n')

async function fixture(t, { tutor = { enabled: false }, clock, lessons = [lesson], lessonCards, retiredSolutions,
  bankMediaRoot = fileURLToPath(new URL('../public/learn/assets/images/ch01/', import.meta.url)) } = {}) {
  const db = openStore(':memory:')
  t.after(() => db.close())
  await addTeacher(db, { username: 'teacher-one', password: teacherPassword })
  await addTeacher(db, { username: 'teacher-two', password: teacherPassword })
  const handle = await createApi({
    db, chapters: [
      { id: 'ch01', title: '质点运动学', sections: [
        { id: '1.1', title: '质点运动的描述' }, { id: '1.2', title: '圆周运动' },
      ] },
      { id: 'ch02', title: '牛顿运动定律', sections: [{ id: '2.1', title: '牛顿运动定律' }] },
    ], topics: [topic], tutor, bankSolutions, courseworkSolutions, retiredSolutions,
    lessons: new Map(lessons.map(item => [item.id, item])), lessonCards,
    library: {
      exercises: [exercise],
      documents: [{ id: 'scan-exercise', chapter: 'ch01', title: '测试扫描件', file: 'test-file-missing.docx' }],
      bank: [
        bankExercise,
        { ...bankExercise, id: 'bank-1-2', problemRef: '1-2', lessonId: laterLesson.id,
          media: [{ id: 'pages_0_50_fig1_21_coordinate_displacement.png', alt: '习题 1-2 图' }] },
        { ...bankExercise, id: 'bank-1-3', problemRef: '1-3', incomplete: true, reviewNotes: ['原始配图缺失'],
          media: [{ id: 'fig1_15b.svg', alt: '习题 1-3 图' }] },
        { ...bankExercise, ...forceLesson.items[0], id: 'bank-2-1', chapter: 'ch02', lessonId: forceLesson.id, title: '教材习题 2-1', media: [] },
      ],
    },
    scanRoot: fileURLToPath(new URL('.', import.meta.url)),
    bankMediaRoot,
    publicOrigin: origin, secureCookies: true, clock,
  })
  const teacher = client(handle)
  const login = await teacher.request('POST', '/login', { username: 'teacher-one', password: teacherPassword })
  assert.equal(login.user.role, 'teacher')
  const { id } = await teacher.request('POST', '/classes', { name: '测试班级一' })
  return { handle, db, teacher, classId: id, course: `/classes/${id}` }
}

test('original chapter exercises can be selected for a section and their figures follow its release', async t => {
  let at = '2031-05-07T08:00:00.000Z'
  const work = fileURLToPath(new URL('../../work/', import.meta.url))
  mkdirSync(work, { recursive: true })
  const bankMediaRoot = mkdtempSync(join(work, 'exercise-media-test-'))
  const vector = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><path d="M1 1H9V9H1Z"/></svg>')
  writeFileSync(join(bankMediaRoot, 'fig1_15b.png'), photo)
  writeFileSync(join(bankMediaRoot, 'fig1_15b.svg'), vector)
  writeFileSync(join(bankMediaRoot, 'worked.svg'), vector)
  writeFileSync(join(bankMediaRoot, 'pages_0_50_fig1_21_coordinate_displacement.png'), photo)
  const app = await fixture(t, { clock: () => at, bankMediaRoot })
  const { handle, teacher, course } = app
  const student = await enroll(app, 'bank-student')
  const guest = client(handle)
  const bank = '/library/bank'
  await guest.request('GET', bank + '/ch01', undefined, 401)
  await student.request('GET', bank + '/ch01', undefined, 403)
  assert.deepEqual((await teacher.request('GET', '/library')).exerciseChapters[0], { chapter: 'ch01', count: 3 })
  const { exercises } = await teacher.request('GET', bank + '/ch01')
  assert.deepEqual(exercises.map(entry => entry.id), ['bank-1-1', 'bank-1-2', 'bank-1-3'])
  assert.equal(exercises[0].gradingExamples[0].rubric, lesson.items[0].rubric)
  const section = course + '/lessons/' + lesson.id
  assert.deepEqual((await teacher.request('GET', section)).lesson.bankExercises.map(entry => entry.id),
    ['bank-1-1', 'bank-1-3'])
  assert.equal((await student.request('GET', section)).lesson.bankExercises, undefined)
  assert.equal((await guest.request('GET', '/lessons/' + lesson.id)).lesson.bankExercises, undefined)
  const image = exercises[0].media[0]
  const keyImage = exercises[0].solutionFigure.url.slice('/api/classroom'.length)
  assert.deepEqual(await teacher.request('GET', keyImage), vector)
  await student.request('GET', keyImage, undefined, 403)
  const imagePath = image.url.slice('/api/classroom'.length)
  const { body: imageBytes, headers } = await teacher.request('GET', imagePath, undefined, 200, origin, { includeHeaders: true })
  assert.deepEqual(imageBytes, vector)
  assert.equal(headers.get('content-type'), 'image/svg+xml')
  assert.match(headers.get('content-security-policy'), /sandbox/)
  assert.deepEqual(await teacher.request('GET', exercises[1].media[0].url.slice('/api/classroom'.length)), photo)
  const svgUrl = exercises[2].media[0].url.slice('/api/classroom'.length)
  assert.deepEqual(await teacher.request('GET', svgUrl), vector)
  await student.request('GET', svgUrl, undefined, 403)
  await student.request('GET', imagePath, undefined, 403)

  const releaseAt = '2031-05-07T09:00:00.000Z'
  const endpoint = course + '/assignments'
  const item = { bankExerciseId: bankExercise.id, prompt: bankExercise.prompt, points: 8, rubric: '核对位移方向。' }
  const draft = { lessonId: lesson.id, releaseAt, dueAt: '2031-05-07T12:00:00.000Z', items: [item] }
  for (const id of ['bank-1-2', 'bank-1-3', 'bank-2-1', 'unknown']) {
    await teacher.request('POST', endpoint, { ...draft, items: [{ ...item, bankExerciseId: id }] }, 400)
  }
  await teacher.request('POST', endpoint, { ...draft, items: [item, item] }, 400)
  const fixed = { ...item, bankExerciseId: 'bank-1-3', supplement: '？？！！' }
  await teacher.request('POST', endpoint, { ...draft, items: [fixed] }, 400)
  fixed.supplement = '取原点为起点，终点坐标为（3，4）米。'
  await teacher.request('POST', endpoint, { ...draft, items: [fixed] }, 400)
  await teacher.request('POST', endpoint, { ...draft, items: [{ ...fixed, solution: bankSolution }] }, 400)
  fixed.solution = '终点坐标减起点坐标得到位移的两个分量（3，4）米。勾股定理给出位移大小为 5 米。'
  const { id } = await teacher.request('POST', endpoint, { ...draft, items: [item, fixed] })
  const assignment = endpoint + '/' + id
  const [teacherCopy] = (await teacher.request('GET', assignment)).assignment.items
  assert.equal(teacherCopy.rubric, item.rubric)
  assert.equal(teacherCopy.solution, bankSolution)
  const assignedImage = assignment + '/media/' + image.id
  const keyPath = assignment + '/media/worked.svg'
  assert.equal(teacherCopy.solutionFigure.url, '/api/classroom' + keyPath)
  await student.request('GET', keyPath, undefined, 404)
  assert.equal(teacherCopy.media[0].url, '/api/classroom' + assignedImage)
  await student.request('GET', assignment, undefined, 404)
  await student.request('GET', assignedImage, undefined, 404)
  const directSvg = assignment + '/media/fig1_15b.svg'
  await student.request('GET', directSvg, undefined, 404)
  at = releaseAt
  const [studentCopy, fixedCopy] = (await student.request('GET', assignment)).assignment.items
  assert.ok(fixedCopy.prompt.includes(fixed.supplement))
  assert.match(fixedCopy.source, /教师调整/)
  const svg = await student.request('GET', directSvg, undefined, 200, origin, { includeHeaders: true })
  assert.deepEqual(svg.body, vector)
  assert.equal(svg.headers.get('content-type'), 'image/svg+xml')
  assert.match(svg.headers.get('content-security-policy'), /sandbox/)
  assert.equal(studentCopy.prompt, bankExercise.prompt)
  assert.equal(studentCopy.problemRef, bankExercise.problemRef)
  assert.equal(studentCopy.rubric, undefined)
  assert.equal(studentCopy.gradingExamples, undefined)
  assert.deepEqual(studentCopy.media, teacherCopy.media)
  assert.deepEqual(await student.request('GET', assignedImage), imageBytes)
  await student.request('GET', assignment + '/media/' + exercises[1].media[0].id, undefined, 404)
  assert.equal(studentCopy.solutionFigure, undefined)
  await student.request('GET', keyPath, undefined, 404)
  const other = await enroll(app, 'second-reader')
  await student.request('POST', assignment + '/submit', { answers: [studentCopy, fixedCopy]
    .map(({ id }) => ({ itemId: id, text: '已按图作答。' })) })
  const [worked, edited] = (await student.request('GET', assignment)).assignment.items
  assert.deepEqual(worked.solutionFigure, teacherCopy.solutionFigure)
  assert.equal(edited.solutionFigure, undefined)
  assert.deepEqual(await student.request('GET', keyPath), vector)
  await other.request('GET', keyPath, undefined, 404)
  await teacher.request('PATCH', assignment + '/solutions', { items: [
    { id: studentCopy.id, previousSolution: bankSolution, solution: '改用坐标法求位移。' },
  ] })
  await student.request('GET', keyPath, undefined, 404)
})

test('every reviewed bank exercise can be published and releases its key and drawing to the submitting student only', async t => {
  const app = fileURLToPath(new URL('../', import.meta.url))
  const json = file => JSON.parse(readFileSync(join(app, file), 'utf8'))
  const lessons = loadLessons(join(app, 'public'), app, library.documents)
  const bank = loadExerciseBank(app, lessons)
  const keys = json('server/exercise-solutions.json')
  const chapters = Object.entries(json('public/learn/reading/index.json')).map(([id, c]) => ({
    id, title: c.title, sections: c.sections.map(({ sec, title }) => ({ id: sec, title })),
  }))
  const db = openStore(':memory:')
  t.after(() => db.close())
  await addTeacher(db, { username: 'exercise-teacher', password: teacherPassword })
  const handle = await createApi({
    db, lessons, chapters, library: { ...library, bank }, topics: [], tutor: { enabled: false },
    bankSolutions: keys, bankMediaRoot: join(app, 'server/exercise-media'), publicOrigin: origin, secureCookies: true,
  })
  const teacher = client(handle)
  await teacher.request('POST', '/login', { username: 'exercise-teacher', password: teacherPassword })
  const course = '/classes/' + (await teacher.request('POST', '/classes', { name: '习题复核' })).id
  const first = await enroll({ handle, teacher, course }, 'review-first')
  const second = await enroll({ handle, teacher, course }, 'review-second')
  const seen = new Set()
  for (const lessonId of new Set(bank.map(q => q.lessonId))) {
    const { bankExercises } = (await teacher.request('GET', course + '/lessons/' + lessonId)).lesson
    const items = bankExercises.map(q => ({ bankExerciseId: q.id, prompt: q.prompt, points: 5 }))
    const { id } = await teacher.request('POST', course + '/assignments', { lessonId, items })
    const path = course + '/assignments/' + id
    const before = (await first.request('GET', path)).assignment.items
    assert.equal(before.length, items.length)
    const answers = []
    for (const [i, q] of before.entries()) {
      const source = bankExercises[i]
      assert.equal(q.prompt, source.prompt)
      assert.equal(source.solution, keys[source.id])
      assert.ok(!('solution' in q || 'solutionFigure' in q || 'rubric' in q))
      if (source.solutionFigure) await first.request('GET', path + '/media/' + source.solutionFigure.id, undefined, 404)
      const mode = questionResponse(q)
      const reply = mode.kind === 'choice' ? { values: mode.groups.map(g => g.options[0].key) }
        : mode.kind === 'fill' ? { values: Array(mode.blanks).fill('0') } : { text: '测试作答' }
      answers.push({ itemId: q.id, ...reply })
    }
    await first.request('POST', path + '/submit', { answers })
    const receipt = (await first.request('GET', path)).assignment.items
    const pending = (await second.request('GET', path)).assignment.items
    for (const [i, q] of receipt.entries()) {
      const source = bankExercises[i]
      assert.equal(q.solution, keys[source.id])
      assert.equal(q.solutionFigure?.id, source.solutionFigure?.id)
      assert.ok(!('solution' in pending[i] || 'solutionFigure' in pending[i]))
      if (q.solutionFigure) {
        const url = q.solutionFigure.url.slice('/api/classroom'.length)
        assert.ok((await first.request('GET', url)).length > 100)
        await second.request('GET', url, undefined, 404)
      }
      seen.add(source.id)
    }
  }
  assert.deepEqual(seen, new Set(Object.keys(keys)))
})

test('historical solutions use the exact question and figures, and class teachers can complete or correct them', async t => {
  const old = '旧题库的解析'
  const digest = createHash('sha256').update(old).digest('hex')
  const app = await fixture(t, { retiredSolutions: { [bankExercise.id]: [digest] } })
  const { handle, db, classId, course, teacher } = app
  const student = await enroll(app, 'solution-student')
  const second = await enroll(app, 'solution-second')
  const outsider = client(handle)
  await outsider.request('POST', '/login', { username: 'teacher-two', password: teacherPassword })
  const source = { prompt: bankExercise.prompt, media: bankExercise.media, problemRef: bankExercise.problemRef, points: 10 }
  const legacy = [
    { ...source, id: 'id-changed', bankExerciseId: 'retired-bank-id' },
    { ...source, id: 'missing-figure', media: [] },
    { ...source, id: 'prompt-edited', bankExerciseId: bankExercise.id, prompt: source.prompt + '两次测量的参考系不同。' },
    { ...source, id: 'known', bankExerciseId: bankExercise.id, solution: '布置时保存的教师解答。' },
    { id: 'template', points: 10, prompt: lesson.items[0].prompt },
    { ...source, id: 'unmodified', bankExerciseId: bankExercise.id, solution: old },
    { ...source, id: 'other-diagram', bankExerciseId: bankExercise.id, solution: old, media: [] },
    { ...source, id: 'other-givens', bankExerciseId: bankExercise.id, solution: old, prompt: source.prompt + '改变测量时间。' },
    { ...source, id: 'teacher-choice', bankExerciseId: bankExercise.id, solution: old, teacherSolution: true },
  ]
  db.prepare('INSERT INTO assignments (id, class_id, title, chapter, created_at, items, lesson_id) VALUES (?, ?, ?, ?, ?, ?, ?)')
    .run('historical', classId, '老作业', lesson.chapter, '2020-01-01T00:00:00.000Z', JSON.stringify(legacy), lesson.id)
  const path = course + '/assignments/historical'
  const answers = async who => (await who.request('GET', path)).assignment.items.map(item => item.solution)
  const initial = [bankSolution, '', '', legacy[3].solution, displacementSolution, bankSolution, old, old, old]
  assert.deepEqual(await answers(teacher), initial)
  assert.deepEqual(await answers(student), legacy.map(() => undefined))
  const revision = (id, solution, previousSolution = '') => ({ id, solution, previousSolution })
  const edit = (who, changes, status) => who.request('PATCH', path + '/solutions', { items: changes }, status)
  const supplement = revision('prompt-edited', '先换算到同一参考系，再用末位置矢量减去初位置矢量。')
  await edit(student, [supplement], 403)
  await edit(outsider, [supplement], 404)
  await edit(teacher, [supplement, supplement], 400)
  await edit(teacher, [supplement, revision('not-in-this-assignment', '新的解析')], 400)
  await edit(teacher, [supplement, revision('known', '覆盖旧解')], 409)
  assert.deepEqual(await answers(teacher), initial)

  await student.request('POST', path + '/submit', { answers: legacy.map(item => ({ itemId: item.id, text: '学生推理' })) })
  assert.deepEqual(await answers(student), initial)
  assert.deepEqual(await edit(teacher, [supplement]), { updated: true })
  assert.deepEqual(await edit(teacher, [supplement]), { updated: true })
  const corrected = [...initial]
  corrected[2] = supplement.solution
  assert.deepEqual(await answers(student), corrected)
  await edit(teacher, [revision('unmodified', old, bankSolution)])
  corrected[5] = old
  assert.deepEqual(await answers(student), corrected)
  assert.deepEqual(await answers(second), legacy.map(() => undefined))
  assert.ok(!(await student.request('GET', course)).assignments.some(row => 'items' in row))
})

test('lesson materials stay with the teacher until the scheduled class release', async t => {
  let time = '2031-05-07T08:00:00.000Z'
  const app = await fixture(t, { clock: () => time })
  const { handle, teacher, course } = app
  const guest = client(handle)
  const reference = '/lessons/' + lesson.id
  await guest.request('GET', '/lessons', undefined, 401)
  const { lessons } = await teacher.request('GET', '/lessons')
  assert.deepEqual(lessons, [{ id: lesson.id, chapter: lesson.chapter, title: lesson.title, itemCount: 1, bankCount: 2 }])
  const publicLesson = (await guest.request('GET', reference)).lesson
  assert.equal(publicLesson.title, lesson.title)
  assert.deepEqual(publicLesson.items, [])
  const teacherCopy = (await teacher.request('GET', course + reference)).lesson.items[0]
  assert.equal(teacherCopy.rubric, lesson.items[0].rubric)
  assert.equal(teacherCopy.templateIndex, 0)
  assert.equal(teacherCopy.solution, displacementSolution)

  const student = await enroll(app, 'lesson-one')
  await student.request('GET', '/lessons', undefined, 403)
  await student.request('POST', course + reference + '/practice', {}, 404)

  const configuredItem = { ...lesson.items[0], templateIndex: 0 }
  const releaseAt = '2031-05-07T09:00:00.000Z'
  const dueAt = '2031-05-07T12:00:00.000Z'
  const endpoint = course + '/assignments'
  const draft = {
    title: lesson.title + ' 作业', lessonId: lesson.id,
    releaseAt, dueAt, allowLate: true, lateUntil: '2031-05-07T12:30:00.000Z',
    items: [configuredItem, { ...configuredItem, prompt: '用相同时刻的两个速度求速度差。', solution: '先选同一参考系，逐分量计算两速度之差，合成相对速度矢量。' }],
  }
  await teacher.request('POST', endpoint, { ...draft, dueAt: releaseAt }, 400)
  await teacher.request('POST', endpoint, { ...draft, lateUntil: dueAt }, 400)
  await teacher.request('POST', endpoint, { ...draft, lateUntil: '2031-02-30T12:30:00Z' }, 400)
  await teacher.request('POST', endpoint, { ...draft, allowLate: 'true' }, 400)
  const { id } = await teacher.request('POST', endpoint, draft)
  const assignmentPath = `${endpoint}/${id}`

  const staff = (await teacher.request('GET', assignmentPath)).assignment
  assert.equal(staff.phase, 'scheduled')
  assert.equal(staff.releaseAt, releaseAt)
  assert.equal(staff.items[0].rubric, lesson.items[0].rubric)
  assert.equal((await teacher.request('GET', course)).assignments[0].phase, 'scheduled')
  assert.equal((await teacher.request('GET', course + reference)).assignments[0].id, id)
  time = '2031-05-07T08:59:59.999Z'
  assert.deepEqual((await student.request('GET', course)).assignments, [])
  assert.deepEqual((await student.request('GET', course + reference)).assignments, [])
  assert.deepEqual((await student.request('GET', course + reference)).lesson.items, [])
  await student.request('GET', assignmentPath, undefined, 404)
  await student.request('POST', assignmentPath + '/submit', { answers: [] }, 404)

  time = releaseAt
  const summary = (await student.request('GET', course)).assignments[0]
  assert.equal(summary.phase, 'open')
  assert.equal(summary.myStatus, 'pending')
  assert.equal(summary.id, (await student.request('GET', course + reference)).assignments[0].id)
  assert.deepEqual((await student.request('GET', course + reference)).lesson.items, [])
  const detail = (await student.request('GET', assignmentPath)).assignment
  assert.equal(detail.title, lesson.title + ' · 作业')
  assert.equal(detail.lessonTitle, lesson.title)
  assert.equal(detail.lessonId, lesson.id)
  assert.equal(detail.items[0].problemRef, '1-1')
  assert.equal(detail.items[0].rubric, undefined)
  assert.equal(detail.items[1].problemRef, undefined)
  assert.match(detail.items[1].source, /教师调整/)
  await student.request('PATCH', assignmentPath + '/timing', { allowLate: false }, 403)
  await teacher.request('PATCH', assignmentPath + '/timing', { releaseAt: '2031-05-07T10:00:00.000Z' }, 409)
  await teacher.request('PATCH', assignmentPath + '/timing', { releaseAt: '2031-05-07T08:30:00.000Z' }, 409)
  await teacher.request('PATCH', assignmentPath + '/timing', { releaseAt: null }, 409)
  const revised = await teacher.request('PATCH', assignmentPath + '/timing', { releaseAt, dueAt: '2031-05-07T12:15:00.000Z' })
  assert.equal(revised.assignment.releaseAt, releaseAt)
})

test('immediate issuance uses the actual release time on creation and when replacing a schedule', async t => {
  let time = '2031-05-07T08:00:00.000Z'
  const { teacher, course } = await fixture(t, { clock: () => time })
  const draft = { lessonId: lesson.id, items: lesson.items }
  const createClass = async name => {
    const { id } = await teacher.request('POST', '/classes', { name })
    return `/classes/${id}`
  }
  const createAssignment = async (classPath, releaseAt) => {
    const endpoint = classPath + '/assignments'
    const { id } = await teacher.request('POST', endpoint, { ...draft, releaseAt })
    return endpoint + '/' + id
  }
  const past = '2031-05-07T07:00:00.000Z'
  const initialTime = time
  const newPast = await createAssignment(course, past)
  const newNow = await createAssignment(await createClass('同步发放班'), time)
  for (const path of [newPast, newNow]) {
    const { assignment } = await teacher.request('GET', path)
    assert.equal(assignment.phase, 'open')
    assert.equal(assignment.releaseAt, null)
    assert.equal(assignment.createdAt, initialTime)
  }

  const plannedRelease = '2031-05-07T12:00:00.000Z'
  const clearSchedule = await createAssignment(await createClass('取消预约班'), plannedRelease)
  const replaceSchedule = await createAssignment(await createClass('提前发放班'), plannedRelease)
  time = '2031-05-07T10:00:00.000Z'
  for (const [path, releaseAt] of [[clearSchedule, null], [replaceSchedule, past]]) {
    const updated = (await teacher.request('PATCH', path + '/timing', { releaseAt })).assignment
    assert.equal(updated.phase, 'open')
    assert.equal(updated.releaseAt, time)
    assert.equal(updated.createdAt, initialTime)
    assert.equal((await teacher.request('GET', path)).assignment.releaseAt, time)
    await teacher.request('PATCH', path + '/timing', { releaseAt: past }, 409)
  }
})

test('late submission uses the server cutoff and remains marked after timing changes', async t => {
  let time = '2031-05-07T08:00:00.000Z'
  const app = await fixture(t, { clock: () => time })
  const { teacher, course } = app
  const first = await enroll(app, 'lesson-on-time')
  const second = await enroll(app, 'lesson-late')
  const third = await enroll(app, 'lesson-missed')
  const dueAt = '2031-05-07T12:00:00.000Z'
  const lateUntil = '2031-05-07T12:30:00.000Z'
  const { id } = await teacher.request('POST', course + '/assignments', {
    title: '定时补交测试', lessonId: lesson.id, dueAt, allowLate: true, lateUntil,
    items: lesson.items,
  })
  const endpoint = `${course}/assignments/${id}`
  const [{ id: itemId }] = (await first.request('GET', endpoint)).assignment.items
  const answer = { answers: [{ itemId, text: '由终点坐标减去起点坐标。' }] }

  time = '2031-05-07T11:59:59.999Z'
  await first.request('POST', endpoint + '/submit', answer)
  assert.equal((await first.request('GET', endpoint)).submissions[0].late, false)
  time = dueAt
  assert.equal((await second.request('GET', course)).assignments[0].phase, 'late')
  const { id: submittedLate } = await second.request('POST', endpoint + '/submit', answer)
  assert.equal((await second.request('GET', course)).assignments[0].myLate, true)
  assert.equal((await second.request('GET', endpoint)).submissions[0].late, true)
  assert.equal((await second.request('GET', endpoint)).assignment.items[0].solution, displacementSolution)
  await second.request('POST', endpoint + '/submit', answer, 409)

  time = lateUntil
  assert.equal((await third.request('GET', course)).assignments[0].phase, 'closed')
  assert.deepEqual((await third.request('GET', endpoint)).submissions, [])
  assert.equal('solution' in (await third.request('GET', endpoint)).assignment.items[0], false)
  await third.request('POST', endpoint + '/submit', answer, 409)
  await teacher.request('PATCH', endpoint + '/timing', { dueAt: '2031-05-07T13:00:00.000Z', lateUntil: null })
  const reopened = (await third.request('GET', course)).assignments[0]
  assert.equal(reopened.phase, 'open')
  assert.equal(reopened.allowLate, true)
  assert.equal(reopened.lateUntil, null)
  assert.equal((await second.request('GET', course)).assignments[0].myLate, true)
  await teacher.request('PUT', `${endpoint}/submissions/${submittedLate}/grade`, { items: [{ itemId, score: 8 }] })
  assert.equal((await second.request('GET', course)).assignments[0].myStatus, 'graded')
  assert.equal((await second.request('GET', course)).assignments[0].myLate, true)
  assert.equal((await teacher.request('GET', course)).assignments[0].lateCount, 1)

  time = '2031-05-07T15:00:00.000Z'
  assert.equal((await third.request('GET', course)).assignments[0].phase, 'late')
  await teacher.request('PATCH', endpoint + '/timing', { allowLate: false })
  await third.request('POST', endpoint + '/submit', answer, 409)
  await teacher.request('PATCH', endpoint + '/timing', { allowLate: true })
  await third.request('POST', endpoint + '/submit', answer)
  assert.equal((await third.request('GET', endpoint)).submissions[0].late, true)
  assert.equal((await first.request('GET', endpoint)).submissions[0].late, false)
})

test('previously received assignments and a student’s completed self-practice remain readable', async t => {
  const app = await fixture(t, { clock: () => '2031-05-07T08:00:00.000Z' })
  const { db, teacher, course } = app
  const first = await enroll(app, 'legacy-first')
  const second = await enroll(app, 'legacy-second')
  const classId = course.split('/').at(-1)
  const createdAt = '2031-05-06T08:00:00.000Z'
  const exerciseItems = JSON.stringify([{ ...lesson.items[0], id: 'legacy-item' }])
  const addLegacy = db.prepare(`INSERT INTO assignments
    (id, class_id, title, chapter, created_at, items, lesson_id, practice) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`)
  addLegacy.run('legacy-received', classId, '旧版作业', lesson.chapter, createdAt, exerciseItems, lesson.id, 0)
  addLegacy.run('legacy-practice', classId, '旧版自选练习', lesson.chapter, createdAt, exerciseItems, lesson.id, 1)
  db.prepare(`INSERT INTO submissions (id, assignment_id, student_id, answers, submitted_at)
    VALUES (?, ?, ?, ?, ?)`).run('old-receipt', 'legacy-practice', first.id,
    JSON.stringify([{ itemId: 'legacy-item', text: '已经提交的作答。' }]), createdAt)

  const own = (await first.request('GET', course)).assignments
  assert.deepEqual(own.map(item => item.id).sort(), ['legacy-practice', 'legacy-received'])
  const received = own.find(item => !item.practice)
  assert.equal(received.releaseAt, null)
  assert.equal(received.phase, 'open')
  const practice = (await first.request('GET', course + '/assignments/legacy-practice')).submissions[0]
  assert.equal(practice.answers[0].text, '已经提交的作答。')
  assert.equal(practice.late, false)
  assert.deepEqual((await second.request('GET', course)).assignments.map(item => item.id), ['legacy-received'])
  await second.request('GET', course + '/assignments/legacy-practice', undefined, 404)
  await second.request('POST', course + '/assignments/legacy-practice/submit',
    { answers: [{ itemId: 'legacy-item', text: '旧练习没有发放给我。' }] }, 404)
  assert.equal((await teacher.request('GET', course + '/assignments/legacy-practice')).submissions.length, 1)
})

test('new assignments consistently carry a lesson title and store older chapter assignments in an archive', async t => {
  const app = await fixture(t, { clock: () => '2031-05-07T08:00:00.000Z' })
  const { db, teacher, course } = app
  const first = await enroll(app, 'archive-first')
  const second = await enroll(app, 'archive-second')
  const endpoint = course + '/assignments'
  const draft = { items: lesson.items, chapter: 'ch99' }
  await teacher.request('POST', endpoint, draft, 400)
  await teacher.request('POST', endpoint, { ...draft, lessonId: 'old-unknown-lesson' }, 404)

  const { id: defaultId } = await teacher.request('POST', endpoint, { ...draft, lessonId: lesson.id })
  const defaultAssignment = (await first.request('GET', endpoint + '/' + defaultId)).assignment
  assert.equal(defaultAssignment.title, lesson.title + ' · 课后作业')
  assert.equal(defaultAssignment.chapter, lesson.chapter)
  assert.equal(defaultAssignment.lessonId, lesson.id)
  assert.equal(defaultAssignment.archived, false)

  const classId = course.split('/').at(-1)
  const createdAt = '2031-05-06T08:00:00.000Z'
  const items = JSON.stringify([{ ...lesson.items[0], id: 'archive-item' }])
  const insertOld = db.prepare(`INSERT INTO assignments
    (id, class_id, title, chapter, created_at, items, lesson_id) VALUES (?, ?, ?, ?, ?, ?, ?)`)
  const customId = 'legacy-course-assignment'
  insertOld.run(customId, classId, lesson.title + ' · 单元练习', lesson.chapter, createdAt, items, lesson.id)
  assert.equal((await first.request('GET', endpoint + '/' + customId)).assignment.title, lesson.title + ' · 单元练习')
  insertOld.run('archive-chapter', classId, '第 1 章作业', lesson.chapter, createdAt, items, null)
  insertOld.run('archive-stale', classId, '历史课节作业', lesson.chapter, createdAt, items, 'retired-lesson')
  db.prepare("UPDATE assignments SET batch_number = 3 WHERE id = 'archive-stale'").run()
  const historicalAnswers = [{ itemId: 'archive-item', text: '保留这份已提交的答案。' }]
  db.prepare(`INSERT INTO submissions (id, assignment_id, student_id, answers, submitted_at)
    VALUES (?, ?, ?, ?, ?)`).run('archive-receipt', 'archive-chapter', first.id, JSON.stringify(historicalAnswers), createdAt)

  const firstList = await first.request('GET', course)
  assert.deepEqual(new Set(firstList.assignments.map(row => row.id)), new Set([defaultId, customId]))
  assert.deepEqual(firstList.archivedAssignments.map(row => row.id), ['archive-chapter'])
  const receipt = await first.request('GET', endpoint + '/archive-chapter')
  assert.equal(receipt.assignment.archived, true)
  assert.equal(receipt.assignment.batchNumber, null)
  assert.equal(receipt.assignment.phase, 'closed')
  assert.deepEqual(receipt.submissions[0].answers, historicalAnswers)
  assert.equal(receipt.assignment.items[0].solution, displacementSolution)
  assert.deepEqual((await second.request('GET', course)).archivedAssignments, [])
  await second.request('GET', endpoint + '/archive-chapter', undefined, 404)
  await first.request('GET', endpoint + '/archive-stale', undefined, 404)
  await first.request('POST', endpoint + '/archive-chapter/submit', { answers: historicalAnswers }, 409)
  await teacher.request('PATCH', endpoint + '/archive-chapter/timing', { allowLate: true }, 409)
  const secondTeacher = client(app.handle)
  await secondTeacher.request('POST', '/login', { username: 'teacher-two', password: teacherPassword })
  await secondTeacher.request('GET', endpoint + '/archive-chapter', undefined, 404)

  const teacherList = await teacher.request('GET', course)
  assert.deepEqual(teacherList.archivedAssignments.map(row => row.id).sort(), ['archive-chapter', 'archive-stale'])
  const retired = (await teacher.request('GET', endpoint + '/archive-stale')).assignment
  assert.equal(retired.lessonId, null)
  assert.equal(retired.title, '历史课节作业')
  assert.equal(retired.batchNumber, 3)
  assert.equal(retired.batchTitle, '第 3 次作业 · 历史课节作业')
  await teacher.request('PUT', endpoint + '/archive-chapter/submissions/archive-receipt/grade', {
    items: [{ itemId: 'archive-item', score: 9 }],
  })
  assert.equal((await first.request('GET', endpoint + '/archive-chapter')).submissions[0].grade.total, 9)
  const stats = await teacher.request('GET', course + '/analytics')
  assert.deepEqual(new Set(stats.assignments.map(row => row.id)), new Set([defaultId, customId]))
  assert.deepEqual(stats.archivedAssignments.map(row => row.id).sort(), ['archive-chapter', 'archive-stale'])
  assert.equal(stats.archivedAssignments.find(row => row.id === 'archive-chapter').graded, 1)
})

test('formal assignment creation is limited to one per class and lesson while preserving older submissions', async t => {
  let time = '2031-05-07T08:00:00.000Z'
  const app = await fixture(t, { clock: () => time, lessons: [lesson, laterLesson] })
  const { db, teacher, course, classId } = app
  const student = await enroll(app, 'formal-assignment-student')
  const secondTab = client(app.handle, teacher.cookie)
  const endpoint = course + '/assignments'
  const lessonEndpoint = course + '/lessons/' + lesson.id
  const releaseAt = '2031-05-07T09:00:00.000Z'
  const dueAt = '2031-05-07T12:00:00.000Z'
  const items = JSON.stringify([{ ...lesson.items[0], id: 'old-lesson-item' }])
  const insertLegacy = db.prepare(`INSERT INTO assignments
    (id, class_id, title, chapter, created_at, items, lesson_id, practice, release_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`)
  insertLegacy.run('old-practice', classId, '旧课后练习', lesson.chapter, time, items, lesson.id, 1, null)
  const draft = { lessonId: lesson.id, items: lesson.items, releaseAt, dueAt }
  const competition = await Promise.allSettled([
    teacher.request('POST', endpoint, draft),
    secondTab.request('POST', endpoint, draft),
  ])
  const winner = competition.find(result => result.status === 'fulfilled')
  const loser = competition.find(result => result.status === 'rejected')
  assert.ok(winner)
  assert.equal(loser?.reason.actual, 409)
  assert.match(loser.reason.message, /请打开已有作业/)
  const { id } = winner.value
  const assignmentPath = endpoint + '/' + id
  assert.deepEqual((await teacher.request('GET', lessonEndpoint)).assignments.map(assignment => assignment.id), [id])
  assert.deepEqual((await student.request('GET', lessonEndpoint)).assignments, [])
  await student.request('GET', assignmentPath, undefined, 404)

  const { id: anotherClass } = await teacher.request('POST', '/classes', { name: '作业隔离班' })
  const { id: otherClassAssignment } = await teacher.request('POST', `/classes/${anotherClass}/assignments`, {
    ...draft, title: '  ' + lesson.title + ' · 单元练习  ',
  })
  const otherClassPath = `/classes/${anotherClass}/assignments/${otherClassAssignment}`
  assert.equal((await teacher.request('GET', otherClassPath)).assignment.title, lesson.title + ' · 单元练习')
  await student.request('GET', otherClassPath, undefined, 404)
  const { id: otherLessonAssignment } = await teacher.request('POST', endpoint, { ...draft, lessonId: laterLesson.id })
  assert.notEqual(otherLessonAssignment, id)

  // A legacy formal duplicate can be newer and still scheduled for later.
  const olderCreationTimestamp = (await teacher.request('GET', assignmentPath)).assignment.createdAt
  const legacyRelease = '2031-05-07T14:00:00.000Z'
  const latestRelease = '2031-05-07T16:00:00.000Z'
  insertLegacy.run('old-duplicate', classId, '旧重复作业', lesson.chapter, olderCreationTimestamp, items, lesson.id, 0, legacyRelease)
  insertLegacy.run('old-latest-release', classId, '另一份旧重复作业', lesson.chapter, '2031-05-07T06:00:00.000Z', items, lesson.id, 0, latestRelease)
  assert.deepEqual((await teacher.request('GET', lessonEndpoint)).assignments.map(assignment => assignment.id), ['old-duplicate', id, 'old-latest-release'])

  time = releaseAt
  const available = (await student.request('GET', lessonEndpoint)).assignments
  assert.deepEqual(available.map(assignment => assignment.id), [id])
  const [{ id: itemId }] = (await student.request('GET', assignmentPath)).assignment.items
  const answers = [{ itemId, text: '位移由两个位置的坐标差得到。' }]
  await student.request('POST', assignmentPath + '/submit', { answers })
  time = legacyRelease
  const released = (await student.request('GET', lessonEndpoint)).assignments
  assert.deepEqual(released.map(assignment => [assignment.id, assignment.myStatus]), [['old-duplicate', 'pending'], [id, 'submitted']])
  time = latestRelease
  assert.deepEqual((await student.request('GET', lessonEndpoint)).assignments.map(assignment => assignment.id), ['old-latest-release', 'old-duplicate', id])
  assert.deepEqual((await student.request('GET', assignmentPath)).submissions[0].answers, answers)
  await teacher.request('POST', endpoint, { lessonId: lesson.id, items: lesson.items }, 409)
})

test('a cross-chapter batch releases, collects and grades one assignment across all selected sections', async t => {
  let time = '2031-05-07T08:00:00.000Z'
  const app = await fixture(t, { clock: () => time, lessons: [lesson, laterLesson, forceLesson] })
  const { teacher, course } = app
  const student = await enroll(app, 'cross-chapter-student')
  const endpoint = `${course}/assignments`
  const lessonsPath = `${course}/lessons/`
  const releaseAt = '2031-05-07T09:00:00.000Z'
  const dueAt = '2031-05-07T12:00:00.000Z'
  const bank = { ...forceLesson.items[0], lessonId: forceLesson.id, bankExerciseId: 'bank-2-1' }
  const template = { ...lesson.items[0], lessonId: lesson.id, templateIndex: 0 }
  const draft = { title: '综合练习', lessonIds: [forceLesson.id, lesson.id], items: [bank, template], releaseAt, dueAt }
  await teacher.request('POST', endpoint, { ...draft, lessonIds: [forceLesson.id, forceLesson.id] }, 400)
  await teacher.request('POST', endpoint, { ...draft, lessonId: lesson.id }, 400)
  await teacher.request('POST', endpoint, { ...draft, items: [bank, { ...template, lessonId: null }] }, 400)
  await teacher.request('POST', endpoint, { ...draft, items: [bank, { ...template, lessonId: laterLesson.id }] }, 400)
  await teacher.request('POST', endpoint, { ...draft, items: [bank] }, 400)
  await teacher.request('POST', endpoint, { ...draft, items: [{ ...bank, bankExerciseId: 'bank-1-1' }, template] }, 400)
  await teacher.request('POST', endpoint, { ...draft, items: [{ ...bank, bankExerciseId: null, exerciseId: exercise.id }, template] }, 400)
  await teacher.request('POST', endpoint, { ...draft, items: [bank, { ...template, templateIndex: 1 }] }, 400)

  const { id, batchNumber } = await teacher.request('POST', endpoint, draft)
  assert.equal(batchNumber, 1)
  const detailPath = `${endpoint}/${id}`
  const sections = [forceLesson, lesson].map(({ id, title, chapter }) => ({ id, title, chapter }))
  const staffDetail = (await teacher.request('GET', detailPath)).assignment
  assert.equal(staffDetail.batchNumber, 1)
  assert.equal(staffDetail.batchTitle, '第 1 次作业 · 综合练习')
  assert.equal(staffDetail.title, forceLesson.title + ' · 综合练习')
  assert.equal(staffDetail.lessonId, forceLesson.id)
  assert.equal(staffDetail.chapter, forceLesson.chapter)
  assert.deepEqual(staffDetail.sections, sections)
  assert.deepEqual(staffDetail.items.map(item => item.lessonId), [forceLesson.id, lesson.id])
  for (const section of sections) {
    assert.equal((await teacher.request('GET', lessonsPath + section.id)).assignments[0].id, id)
    assert.deepEqual((await student.request('GET', lessonsPath + section.id)).assignments, [])
  }
  assert.deepEqual((await student.request('GET', course)).assignments, [])
  await student.request('GET', detailPath, undefined, 404)

  // An occupied secondary section must reject the entire batch, including its free first section.
  await teacher.request('POST', endpoint, {
    lessonIds: [laterLesson.id, lesson.id],
    items: [{ ...laterLesson.items[0], lessonId: laterLesson.id }, template],
  }, 409)
  assert.deepEqual((await teacher.request('GET', lessonsPath + laterLesson.id)).assignments, [])
  const next = await teacher.request('POST', endpoint, { lessonId: laterLesson.id, items: laterLesson.items })
  assert.equal(next.batchNumber, 2)
  assert.equal((await teacher.request('GET', `${endpoint}/${next.id}`)).assignment.batchTitle, '第 2 次作业')

  time = releaseAt
  for (const section of sections) {
    const [available] = (await student.request('GET', lessonsPath + section.id)).assignments
    assert.equal(available.id, id)
    assert.equal(available.phase, 'open')
    assert.equal(available.dueAt, dueAt)
    assert.deepEqual(available.sections, sections)
  }
  const detail = (await student.request('GET', detailPath)).assignment
  assert.deepEqual(detail.items.map(item => item.lessonId), [forceLesson.id, lesson.id])
  assert.deepEqual(detail.items.map(item => item.problemRef), ['2-1', '1-1'])
  assert.ok(detail.items.every(item => !Object.hasOwn(item, 'rubric')))
  const answers = detail.items.map(item => ({ itemId: item.id, text: '本批次的作答。' }))
  const { id: receiptId } = await student.request('POST', detailPath + '/submit', { answers })
  const [fromOtherSection] = (await student.request('GET', lessonsPath + lesson.id)).assignments
  assert.equal(fromOtherSection.id, id)
  assert.equal(fromOtherSection.myStatus, 'submitted')
  await student.request('POST', detailPath + '/submit', { answers }, 409)
  const grades = detail.items.map((item, index) => ({ itemId: item.id, score: 8 + index }))
  await teacher.request('PUT', `${detailPath}/submissions/${receiptId}/grade`, { items: grades })
  const { submissions } = await student.request('GET', detailPath)
  assert.equal(submissions.length, 1)
  assert.equal(submissions[0].grade.total, 17)
  const report = (await teacher.request('GET', course + '/analytics')).assignments.find(entry => entry.id === id)
  assert.equal(report.submitted, 1)
  assert.equal(report.graded, 1)
  assert.deepEqual(report.sections, sections)
  assert.deepEqual(report.items.map(item => [item.lessonId, item.average]), [[forceLesson.id, 8], [lesson.id, 9]])
  assert.equal((await student.request('GET', course)).assignments.filter(entry => entry.id === id).length, 1)
})

test('concurrent batches serialize shared-section checks and per-class numbering', async t => {
  const { handle, teacher, course } = await fixture(t, { lessons: [lesson, laterLesson, forceLesson] })
  const secondTab = client(handle, teacher.cookie)
  function draft(...sections) {
    return { lessonIds: sections.map(section => section.id), items: sections.map(section => ({ ...section.items[0], lessonId: section.id })) }
  }
  const endpoint = course + '/assignments'
  const attempts = await Promise.allSettled([
    teacher.request('POST', endpoint, draft(lesson, forceLesson)),
    secondTab.request('POST', endpoint, draft(laterLesson, forceLesson)),
  ])
  const winnerIndex = attempts.findIndex(result => result.status === 'fulfilled')
  assert.notEqual(winnerIndex, -1)
  assert.equal(attempts[1 - winnerIndex].reason.actual, 409)
  const first = attempts[winnerIndex].value
  assert.equal(first.batchNumber, 1)
  const free = winnerIndex === 0 ? laterLesson : lesson
  const second = await teacher.request('POST', endpoint, draft(free))
  assert.equal(second.batchNumber, 2)
  const common = (await teacher.request('GET', course + '/lessons/' + forceLesson.id)).assignments
  assert.deepEqual(common.map(entry => entry.id), [first.id])

  const { id: otherClass } = await teacher.request('POST', '/classes', { name: '批次编号隔离班' })
  const otherEndpoint = `/classes/${otherClass}/assignments`
  const nonconflicting = await Promise.all([
    teacher.request('POST', otherEndpoint, draft(lesson, forceLesson)),
    secondTab.request('POST', otherEndpoint, draft(laterLesson)),
  ])
  assert.deepEqual(nonconflicting.map(entry => entry.batchNumber).sort(), [1, 2])
})

test('batch migration numbers stored formal assignments and preserves legacy text, numbers and receipts', () => {
  const work = fileURLToPath(new URL('../../work/', import.meta.url))
  mkdirSync(work, { recursive: true })
  const path = join(mkdtempSync(join(work, 'classroom-batch-migration-')), 'legacy.sqlite')
  const legacy = new DatabaseSync(path)
  legacy.exec(`
    CREATE TABLE assignments (
      id TEXT PRIMARY KEY, class_id TEXT NOT NULL, title TEXT NOT NULL, chapter TEXT NOT NULL,
      due_at TEXT, created_at TEXT NOT NULL, items TEXT NOT NULL, lesson_id TEXT, practice INTEGER NOT NULL DEFAULT 0
    ) STRICT;
    CREATE TABLE submissions (
      id TEXT PRIMARY KEY, assignment_id TEXT NOT NULL REFERENCES assignments(id), student_id TEXT NOT NULL,
      answers TEXT NOT NULL, submitted_at TEXT NOT NULL, grade TEXT, UNIQUE(assignment_id, student_id)
    ) STRICT;
  `)
  const itemText = JSON.stringify([{ ...lesson.items[0], id: 'legacy-item' }])
  const old = legacy.prepare('INSERT INTO assignments VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)')
  const created = '2031-05-07T08:00:00.000Z'
  const late = '2031-05-07T09:00:00.000Z'
  old.run('later-created', 'class-one', '先写入数据库', lesson.chapter, null, late, itemText, lesson.id, 0)
  old.run('first-issued', 'class-one', '旧任务标题', lesson.chapter, null, created, itemText, lesson.id, 0)
  old.run('same-time-issued', 'class-one', '同一时刻的旧重复任务', lesson.chapter, null, created, itemText, lesson.id, 0)
  old.run('legacy-practice', 'class-one', '旧练习', lesson.chapter, null, created, itemText, forceLesson.id, 1)
  old.run('archived', 'class-one', '旧章节作业', lesson.chapter, null, created, itemText, null, 0)
  old.run('retired', 'class-one', '旧课节已停用', lesson.chapter, null, late, itemText, 'retired-lesson', 0)
  old.run('class-two-assignment', 'class-two', '第二班作业', lesson.chapter, null, created, itemText, lesson.id, 0)
  const answers = JSON.stringify([{ itemId: 'legacy-item', text: '原答卷。' }])
  const grade = JSON.stringify({ items: [{ itemId: 'legacy-item', score: 9 }], total: 9 })
  legacy.prepare('INSERT INTO submissions VALUES (?, ?, ?, ?, ?, ?)').run('retained', 'first-issued', 'student', answers, late, grade)
  legacy.close()

  const check = db => {
    const migrated = db.prepare('SELECT id, batch_number FROM assignments ORDER BY rowid').all().map(row => [row.id, row.batch_number])
    assert.deepEqual(migrated, [
      ['later-created', 3], ['first-issued', 1], ['same-time-issued', 2], ['legacy-practice', null], ['archived', null], ['retired', 4], ['class-two-assignment', 1],
    ])
    const original = db.prepare("SELECT title, items FROM assignments WHERE id = 'first-issued'").get()
    assert.equal(original.title, '旧任务标题')
    assert.equal(original.items, itemText)
    const receipt = db.prepare("SELECT answers, grade FROM submissions WHERE id = 'retained'").get()
    assert.equal(receipt.answers, answers)
    assert.equal(receipt.grade, grade)
    const members = db.prepare('SELECT assignment_id, lesson_id, position FROM assignment_lessons ORDER BY assignment_id').all()
    assert.equal(members.length, 6)
    assert.equal(members.find(row => row.assignment_id === 'legacy-practice').lesson_id, forceLesson.id)
    assert.ok(members.every(row => row.position === 0))
  }
  for (let attempt = 0; attempt < 2; attempt++) {
    const migrated = openStore(path)
    try { check(migrated) } finally { migrated.close() }
  }
})

test('class polls protect independent voting, compare matched responses and keep lessons separate', async t => {
  const app = await fixture(t)
  const { teacher, course, handle } = app
  const teacherId = (await teacher.request('GET','/session')).user.id
  const a = await enroll(app,'first-voter')
  const b = await enroll(app,'second-voter')
  const stranger = client(handle)
  await stranger.request('POST', '/login', {username:'teacher-two', password:teacherPassword})
  const endpoint = course + '/poll'
  const start = { actorId:teacherId, action:'start',lessonId:'kin1-1' }
  await stranger.request('GET',endpoint,undefined,404)
  await a.request('GET',course+'/teaching-plans',undefined,403)
  await a.request('POST',endpoint,{...start,actorId:a.id},403)
  await teacher.request('POST',endpoint,{...start,meetingKey:'1-2'},409)
  const first = (await teacher.request('POST',endpoint,start)).poll
  await teacher.request('POST',endpoint,start,409)
  const vote = {actorId:a.id,id:first.id,phase:'first',action:'vote',choice:0}
  const res = (await a.request('POST',endpoint,vote)).poll
  assert.equal(res.choices[1],0)
  assert.equal(res.counts,undefined)
  assert.equal(res.correct,undefined)
  await a.request('POST',endpoint,vote,409)
  await b.request('POST',endpoint,vote,409)
  await b.request('POST',endpoint,{...vote,actorId:b.id,choice:1})
  const advance = phase => teacher.request('POST',endpoint,{actorId:teacherId,id:first.id,phase,action:'advance'})
  assert.deepEqual((await advance('first')).poll.counts[0], [1,1,0])
  await a.request('POST',endpoint,{...vote,phase:'discuss'},409)
  await advance('discuss')
  await b.request('POST',endpoint,{...vote,actorId:b.id,phase:'second',choice:courseCards['kin1-1'].correct})
  const closed = (await advance('second')).poll
  assert.equal(closed.phase,'closed')
  assert.equal(closed.matched.n,1)
  assert.equal(closed.matched.after,1)
  const personal = (await b.request('GET',endpoint)).poll
  assert.equal(personal.correct,closed.correct)
  assert.equal(personal.counts,undefined)
  assert.equal(personal.matched,undefined)
  assert.equal(personal.choices[2],closed.correct)
  const history = await teacher.request('GET',course+'/poll-history')
  assert.equal(history.polls[0].id,first.id)
  assert.ok(!JSON.stringify(history).includes(b.id))
  await b.request('GET',course+'/poll-history',undefined,403)
  const fresh = await teacher.request('POST',endpoint,start)
  assert.notEqual(fresh.poll.id,first.id)
  await a.request('POST',endpoint,vote,409)
})

test('personal revision notes are private, versioned, scheduled and cannot invent homework', async t => {
  const app = await fixture(t,{clock:()=> '2031-05-01T00:00:00.000Z'})
  const a = await enroll(app, 'note-owner')
  const b = await enroll(app, 'another-learner')
  const endpoint = app.course + '/notebook'
  await app.teacher.request('GET',endpoint,undefined,403)
  const draft = {actorId:a.id, lessonId:'kin1-1',note:'位移要保留方向',status:'retry'}
  const {record} = await a.request('POST',endpoint,draft)
  assert.equal(record.dueAt, '2031-05-02T00:00:00.000Z')
  assert.deepEqual((await b.request('GET',endpoint)).notes,[])
  await a.request('POST',endpoint,draft,409)
  await a.request('POST',endpoint,{...draft,assignmentId:'missing',itemId:'missing'},404)
  const update = await a.request('POST',endpoint,{...draft,status:'review',expectedRevision:record.revision})
  assert.equal(update.record.dueAt,'2031-05-08T00:00:00.000Z')
  assert.equal((await a.request('GET',endpoint)).notes.length,1)
  const done = await a.request('POST',endpoint,{...draft,status:'independent',expectedRevision:update.record.revision})
  assert.equal(done.record.dueAt,null)
})

async function enroll({ handle, teacher, course }, username) {
  const name = `测试学生 ${username}`
  const { id } = await teacher.request('POST', `${course}/students`, { name, username, password: temporaryPassword })
  const student = client(handle)
  const login = await student.request('POST', '/login', { username, password: temporaryPassword })
  assert.equal(login.user.role, 'student')
  assert.equal(login.user.mustChangePassword, true)
  await student.request('GET', course, undefined, 403)
  const changed = await student.request('POST', '/password', { currentPassword: temporaryPassword, newPassword: studentPassword })
  assert.equal(changed.user.mustChangePassword, false)
  return Object.assign(student, { id, name })
}

const prediction = {
  prediction: '匀速绕场一圈，位移多大？', options: ['一圈周长', '零', '半圈周长'], correct: 1,
}
const predictionAttempt = {
  lessonId: lesson.id, meetingKey: null, firstAnswer: 0, answer: 0, assessment: 'retry', evidence: '把路程当成了位移。',
}

test('lesson checks retain the first prediction, count each student once and stay separate from homework', async t => {
  const createdAt = '2031-05-07T08:00:00.000Z'
  let at = createdAt
  const app = await fixture(t, { clock: () => at, lessonCards: { [lesson.id]: prediction } })
  const { teacher, course, handle } = app
  const endpoint = course + '/checks'
  const first = await enroll(app, 'check-first')
  const second = await enroll(app, 'check-second')
  const third = await enroll(app, 'check-third')
  const outsider = client(handle)
  await outsider.request('GET', endpoint, undefined, 401)
  await outsider.request('POST', endpoint, predictionAttempt, 401)
  await outsider.request('POST', '/login', { username: 'teacher-two', password: teacherPassword })
  await outsider.request('GET', endpoint, undefined, 404)
  await teacher.request('POST', endpoint, predictionAttempt, 403)
  const { id } = await teacher.request('POST', '/classes', { name: '另一个测试班' })
  const otherCourse = '/classes/' + id
  await first.request('POST', otherCourse + '/checks', predictionAttempt, 404)
  await teacher.request('POST', otherCourse + '/students', { username: 'check-first' })
  for (const invalid of [{ answer: 3 }, { firstAnswer: -1 }, { answer: '1' }, { answer: 0.5 },
    { assessment: 'pass' }, { evidence: '字'.repeat(1201) }, { meetingKey: '1-0' }, { meetingKey: ['1-1'] }]) {
    await first.request('POST', endpoint, { ...predictionAttempt, ...invalid }, 400)
  }
  await first.request('POST', endpoint, { ...predictionAttempt, lessonId: 'missing' }, 404)
  await first.request('POST', endpoint, { ...predictionAttempt, prediction: '旧版预测题' }, 409)
  await first.request('POST', endpoint, { ...predictionAttempt, options: [...prediction.options].reverse() }, 409)
  assert.deepEqual(await teacher.request('GET', endpoint), { studentCount: 3, lessons: [] })
  const { check } = await first.request('POST', endpoint, {
    ...predictionAttempt, expectedRevision: null, firstCorrect: true, correct: true, studentId: second.id,
  })
  assert.ok(check.revision)
  assert.deepEqual(check, {
    ...predictionAttempt, revision: check.revision, firstCorrect: false, correct: false, createdAt, updatedAt: at,
  })
  assert.deepEqual(await second.request('GET', endpoint), { checks: [] })
  assert.deepEqual(await first.request('GET', otherCourse + '/checks'), { checks: [] })
  assert.deepEqual(await teacher.request('GET', otherCourse + '/checks'), { studentCount: 1, lessons: [] })
  const retry = {
    ...predictionAttempt, firstAnswer: 1, answer: 1, assessment: 'independent', evidence: '起点和终点重合。',
    expectedRevision: check.revision,
  }
  at = '2031-05-07T08:10:00.000Z'
  const { check: updated } = await first.request('POST', endpoint, retry)
  assert.notEqual(updated.revision, check.revision)
  assert.deepEqual(updated, {
    ...check, revision: updated.revision, assessment: 'independent', answer: 1, evidence: retry.evidence,
    correct: true, updatedAt: at,
  })
  await first.request('POST', endpoint, retry, 409)
  await first.request('POST', endpoint, { ...predictionAttempt, expectedRevision: null }, 409)
  await second.request('POST', endpoint, { ...predictionAttempt, answer: 2, evidence: '' })
  await third.request('POST', endpoint, { ...predictionAttempt, firstAnswer: 1, answer: 1, evidence: '' })
  assert.deepEqual(await first.request('GET', endpoint), { checks: [updated] })
  const report = await teacher.request('GET', endpoint)
  const {questionKey}=report.lessons[0]
  assert.match(questionKey,/^[a-f0-9]{64}$/)
  assert.deepEqual(report, { studentCount: 3, lessons: [{
    questionKey,
    lessonId: lesson.id, chapter: lesson.chapter, title: lesson.title, meetingKey: null, meetingTitle: null,
    prediction: prediction.prediction, participants: 3, firstCorrect: 1, correct: 2, corrected: 1, independent: 1, retry: 2,
    wrongOptions: [{ index: 0, text: prediction.options[0], count: 2 }],
    evidence: [{ text: retry.evidence, assessment: 'independent', firstCorrect: false, correct: true, updatedAt: at }],
  }] })
  const view = await first.request('GET', course)
  assert.deepEqual(view.assignments, [])
  assert.deepEqual(view.topics, [])
  assert.ok(!JSON.stringify(view).includes(retry.evidence))
})

test('public lesson predictions resolve to actual course IDs and use the server-side answer keys', async t => {
  const root = fileURLToPath(new URL('../', import.meta.url))
  const lessons = loadLessons(join(root, 'public'), root, library.documents)
  const app = await fixture(t, { lessons: [...lessons.values()] })
  const pupil = await enroll(app, 'check-catalog')
  const endpoint = app.course + '/checks'
  assert.ok(courseCards['kin5-3'] && courseCards['kin13-2'])
  for (const [lessonId, { prediction, options, correct }] of Object.entries(courseCards)) {
    assert.ok(lessons.has(lessonId), lessonId)
    const { check } = await pupil.request('POST', endpoint, {
      lessonId, prediction, options, firstAnswer: (correct + 1) % options.length, answer: correct,
      assessment: 'independent', expectedRevision: null,
    })
    assert.equal(check.firstCorrect, false, lessonId)
    assert.equal(check.correct, true, lessonId)
  }
  const report = await app.teacher.request('GET', endpoint)
  assert.equal(report.lessons.length, Object.keys(courseCards).length)
  assert.ok(report.lessons.every(entry => entry.corrected === 1 && !entry.evidence.length))
})

test('an optional transfer answer belongs to its original student and published lesson, without changing the prediction', async t => {
  const app = await fixture(t, { lessonCards: { [lesson.id]: prediction } })
  const pupil = await enroll(app, 'transfer-one')
  const other = await enroll(app, 'transfer-two')
  const endpoint = app.course + '/checks'
  const semester = app.course + '/semester'
  const { draft: plan } = await app.teacher.request('GET', semester)
  plan.startDate = '2031-05-05'
  plan.weeks[0].meetings[1] = { title: '位置与速度', activity: '', lessonIds: [lesson.id] }
  await app.teacher.request('PUT', semester, {plan,expectedRevision:null,publish:true})
  const { check } = await pupil.request('POST', endpoint, {...predictionAttempt, meetingKey:'1-2'})
  const answer = {lessonId:lesson.id,meetingKey:'1-2',expectedRevision:check.revision,followup:true,
    assessment:'independent',question:studyPlan.meetings[1].recall.question,evidence:'转向前后的位移要按方向合成。'}
  await other.request('POST',endpoint,answer,409)
  await pupil.request('POST',endpoint,{...answer,question:'已过期的题目'},409)
  const { check: updated } = await pupil.request('POST', endpoint, answer)
  assert.equal(updated.followup.evidence,answer.evidence)
  assert.equal(updated.assessment,check.assessment)
  assert.equal(updated.evidence,check.evidence)
  assert.equal(updated.answer,check.answer)
  assert.deepEqual(await other.request('GET',endpoint),{checks:[]})
  await pupil.request('POST',endpoint,answer,409)
  const report = await app.teacher.request('GET',endpoint)
  assert.equal(report.lessons[0].participants,1)
  assert.deepEqual(report.lessons[0].followups,[updated.followup])
})

test('meeting checks follow published custom slots, never drafts, and repeated lessons remain independent', async t => {
  const app = await fixture(t, { lessonCards: { [lesson.id]: prediction } })
  const { teacher, course } = app
  const pupil = await enroll(app, 'check-plan')
  const semester = course + '/semester'
  const endpoint = course + '/checks'
  const attempt = { ...predictionAttempt, meetingKey: '16-4' }
  await pupil.request('POST', endpoint, attempt, 409)
  const { draft: plan } = await teacher.request('GET', semester)
  plan.startDate = '2031-05-05'
  plan.weeks[15].meetings[3] = { title: '期末再测', activity: '', lessonIds: [lesson.id] }
  plan.weeks[0].meetings[1] = { title: '开学预测', activity: '', lessonIds: [lesson.id] }
  const save = (expectedRevision, publish) => teacher.request('PUT', semester, { plan, expectedRevision, publish })
  const draft = await save(null, false)
  await pupil.request('POST', endpoint, attempt, 409)
  const published = await save(draft.revision, true)
  const { check } = await pupil.request('POST', endpoint, attempt)
  assert.equal(check.meetingKey, '16-4')
  await pupil.request('POST', endpoint, { ...attempt, meetingKey: '1-2', firstAnswer: 1, answer: 1 })
  await pupil.request('POST', endpoint, predictionAttempt)
  plan.weeks[15].meetings[3].lessonIds = []
  const changed = await save(published.revision, false)
  await pupil.request('POST', endpoint, { ...attempt, answer: 1 })
  await save(changed.revision, true)
  await pupil.request('POST', endpoint, attempt, 409)
  const { lessons } = await teacher.request('GET', endpoint)
  assert.equal(lessons.length, 3)
  assert.equal(lessons.find(row => row.meetingKey === '1-2').firstCorrect, 1)
  const last = lessons.find(row => row.meetingKey === '16-4')
  assert.equal(last.meetingTitle, '期末再测')
  assert.equal(last.corrected, 1)
  assert.equal(lessons.find(row => !row.meetingKey).correct, 0)
})

test('lesson reflections freeze anonymous checks and released section scores and reuse only finished advice', async t => {
  let at = '2031-05-07T08:00:00.000Z'
  const app = await fixture(t, { clock: () => at, lessons: [lesson, forceLesson], lessonCards: { [lesson.id]: prediction } })
  const { teacher, course, handle } = app
  const pupil = await enroll(app, 'reflection-one')
  const second = await enroll(app, 'reflection-two')
  const colleague = client(handle)
  await colleague.request('POST', '/login', { username: 'teacher-two', password: teacherPassword })
  const { id: otherId } = await teacher.request('POST', '/classes', { name: '后续班' })
  const { id: externalId } = await colleague.request('POST', '/classes', { name: '同事的班级' })
  const path = course + '/reflections'
  const other = '/classes/' + otherId + '/reflections'
  const data = { lessonId: lesson.id, meetingKey: '1-2', misconception: '把路程当作位移',
    adjustment: '先画首尾位置', followupPlan: '改用不闭合路线', advice: '先标出起点和终点。' }
  await client(handle).request('GET', path, undefined, 401)
  await pupil.request('GET', path, undefined, 403)
  await pupil.request('POST', path, data, 403)
  await colleague.request('GET', path, undefined, 404)
  await colleague.request('POST', path, data, 404)
  const { draft: plan } = await teacher.request('GET', course + '/semester')
  plan.startDate = '2031-05-05'
  plan.weeks[0].meetings[1] = { title: '首测课', activity: '', lessonIds: [lesson.id] }
  plan.weeks[0].meetings[2] = { title: '另一课次', activity: '', lessonIds: [lesson.id] }
  await teacher.request('PUT', course + '/semester', { plan, publish: true, expectedRevision: null })
  await teacher.request('POST', path, { ...data, lessonId: 'missing' }, 404)
  await teacher.request('POST', path, { ...data, lessonId: forceLesson.id }, 409)
  await teacher.request('POST', path, { ...data, meetingKey: '0-2' }, 400)
  await teacher.request('POST', path, { ...data, adjustment: '' }, 400)
  await teacher.request('POST', path, { ...data, advice: '字'.repeat(1201) }, 400)
  const releaseAt = '2031-05-07T09:00:00.000Z'
  const { id: assignment } = await teacher.request('POST', course + '/assignments', {
    lessonIds: [forceLesson.id, lesson.id], releaseAt,
    items: [forceLesson, lesson].map(entry => ({ ...entry.items[0], lessonId: entry.id })),
  })
  const checks = course + '/checks'
  const { check } = await pupil.request('POST', checks, { ...predictionAttempt, meetingKey: '1-2', evidence: '学生的私密原文' })
  await second.request('POST', checks, { ...predictionAttempt, meetingKey: '1-3' })
  await second.request('POST', checks, predictionAttempt)
  const {questionKey} = (await teacher.request('GET', checks)).lessons.find(row=>row.meetingKey==='1-2')
  await teacher.request('POST', path, {...data,questionKey:'no-such-version'},409)
  await teacher.request('POST', other, {...data,questionKey},409)
  const { reflection } = await teacher.request('POST', path, { ...data, questionKey, before: { participants: 999 } })
  assert.equal(reflection.title, lesson.title)
  assert.equal(reflection.meetingTitle, '首测课')
  assert.deepEqual(reflection.before, {
    studentCount: 2, participants: 1, firstCorrect: 0, correct: 0, corrected: 0,
    independent: 0, retry: 1, noResponse: 1, followups: 0, followupIndependent: 0, followupRetry: 0, assignment: null,
  })
  assert.deepEqual(reflection.current, reflection.before)
  assert.deepEqual((await teacher.request('GET', other)).reusable, [])
  at = releaseAt
  await pupil.request('POST', checks, { lessonId: lesson.id, meetingKey: '1-2', followup: true,
    question: studyPlan.meetings[1].recall.question, assessment: 'independent', evidence: '复测原文', expectedRevision: check.revision })
  await pupil.request('POST', checks, { ...predictionAttempt, meetingKey: '1-2', answer: 1 })
  const batch = course + '/assignments/' + assignment
  const { assignment: detail } = await pupil.request('GET', batch)
  const answers = detail.items.map(({ id }) => ({ itemId: id, text: '作业原文' }))
  const { id: submission } = await pupil.request('POST', batch + '/submit', { answers })
  assert.deepEqual((await teacher.request('GET', path)).reflections[0].current.assignment,
    { batchNumber: 1, submitted: 1, graded: 0, averagePercent: null })
  await teacher.request('PUT', batch + '/submissions/' + submission + '/grade', {
    items: detail.items.map(({ id, lessonId }) => ({ itemId: id, score: lessonId === lesson.id ? 9 : 1 })),
  })
  const route = path + '/' + reflection.id
  const update = { expectedRevision: reflection.revision, outcome: '变式中能说明方向。' }
  await pupil.request('PUT', route, update, 403)
  await colleague.request('PUT', route, update, 404)
  await teacher.request('PUT', other + '/' + reflection.id, update, 404)
  await teacher.request('PUT', route, { ...update, meetingKey: '1-3' }, 409)
  const { reflection: reviewed } = await teacher.request('PUT', route, update)
  await teacher.request('PUT', route, update, 409)
  assert.equal(reviewed.outcome, update.outcome)
  assert.equal(reviewed.advice, data.advice)
  assert.notEqual(reviewed.revision, reflection.revision)
  assert.deepEqual(reviewed.before, reflection.before)
  assert.deepEqual(reviewed.current, { ...reflection.before, correct: 1, corrected: 1, followups: 1,
    followupIndependent: 1, assignment: { batchNumber: 1, submitted: 1, graded: 1, averagePercent: 90 } })
  const report = await teacher.request('GET', path)
  assert.deepEqual(report.reflections, [reviewed])
  assert.doesNotMatch(JSON.stringify(report), /原文|reflection-one|reflection-two/)
  assert.deepEqual((await teacher.request('GET', other)).reusable, [
    { classId: app.classId, className: '测试班级一', lessonId: lesson.id, chapter: lesson.chapter, title: lesson.title, advice: data.advice },
  ])
  assert.deepEqual(await colleague.request('GET', '/classes/' + externalId + '/reflections'),
    { reflections: [], reusable: [], sources: [] })
  assert.ok(!JSON.stringify(await pupil.request('GET', course)).includes(data.misconception))
})

test('copying a semester only changes the destination draft, with ownership and both revisions checked', async t => {
  const app = await fixture(t)
  const { teacher, course, handle } = app
  const pupil = await enroll(app, 'copy-student')
  const colleague = client(handle)
  await colleague.request('POST', '/login', { username: 'teacher-two', password: teacherPassword })
  const { id: foreignId } = await colleague.request('POST', '/classes', { name: '他人的班' })
  const { id: sourceId } = await teacher.request('POST', '/classes', { name: '上学期' })
  const source = '/classes/' + sourceId
  const endpoint = course + '/semester'
  const copy = endpoint + '/copy'
  const { draft: plan } = await teacher.request('GET', endpoint)
  plan.startDate = '2031-05-05'
  const original = await teacher.request('PUT', endpoint, { plan, publish: true, expectedRevision: null })
  plan.startDate = '2031-02-03'
  plan.weeks[0].meetings[0] = { title: '旧班的第一课', activity: '先预测再讨论', lessonIds: [lesson.id] }
  const save = (expectedRevision, publish) => teacher.request('PUT', source + '/semester', { plan, publish, expectedRevision })
  const draft = await save(null, false)
  const request = { sourceClassId: sourceId, source: 'published', sourceRevision: draft.revision, expectedRevision: original.revision }
  await teacher.request('POST', copy, request, 409)
  const published = await save(draft.revision, true)
  plan.weeks[0].meetings[0].title = '仅教师可见的改进'
  const later = await save(published.revision, false)
  await teacher.request('POST', source + '/assignments', { lessonId: lesson.id, items: lesson.items })
  await teacher.request('POST', source + '/students', { name: '旧班学生', username: 'copy-old', password: temporaryPassword })
  const { sources } = await teacher.request('GET', course + '/reflections')
  assert.deepEqual(sources, [{ classId: sourceId, className: '上学期', revision: later.revision, hasPublished: true }])
  await teacher.request('POST', copy, { ...request, sourceRevision: published.revision }, 409)
  const valid = { ...request, sourceRevision: later.revision }
  await teacher.request('POST', copy, { ...valid, sourceClassId: app.classId }, 400)
  await teacher.request('POST', copy, { ...valid, sourceClassId: foreignId }, 404)
  await teacher.request('POST', copy, { ...valid, source: 'revision' }, 400)
  await pupil.request('POST', copy, valid, 403)
  await colleague.request('POST', copy, valid, 404)
  const copied = await teacher.request('POST', copy, { ...valid, publish: true })
  assert.notEqual(copied.revision, original.revision)
  assert.deepEqual(copied.published, original.published)
  assert.deepEqual(copied.draft.weeks, published.published.weeks)
  assert.equal(copied.draft.startDate, original.draft.startDate)
  await teacher.request('POST', copy, valid, 409)
  const current = await teacher.request('POST', copy, { ...valid, source: 'draft', expectedRevision: copied.revision })
  assert.deepEqual(current.draft.weeks, later.draft.weeks)
  assert.deepEqual((await pupil.request('GET', endpoint)).published, original.published)
  const destination = await teacher.request('GET', course)
  assert.deepEqual(destination.assignments, [])
  assert.deepEqual(destination.students.map(row => row.id), [pupil.id])
  assert.deepEqual(await teacher.request('GET', source + '/semester'), later)
  const { id: fresh } = await teacher.request('POST', '/classes', { name: '新学期' })
  const freshPlan = await teacher.request('POST', '/classes/' + fresh + '/semester/copy', { ...valid, expectedRevision: null })
  assert.equal(freshPlan.published, null)
  assert.equal(freshPlan.draft.startDate, '')
})

test('semester plans preserve the published snapshot and show only the class’s visible resources', async t => {
  let at = '2031-05-04T15:59:59.999Z'
  const app = await fixture(t, { clock: () => at, lessons: [lesson, laterLesson, forceLesson] })
  const { handle, db, teacher, course } = app
  const endpoint = course + '/semester'
  const pupil = await enroll(app, 'semester-pupil')
  await client(handle).request('GET', endpoint, undefined, 401)
  await pupil.request('PUT', endpoint, {}, 403)

  const colleague = client(handle)
  await colleague.request('POST', '/login', { username: 'teacher-two', password: teacherPassword })
  await colleague.request('GET', endpoint, undefined, 404)
  await colleague.request('PUT', endpoint, {}, 404)
  const { id: otherClass } = await colleague.request('POST', '/classes', { name: '独立课班' })
  await pupil.request('GET', `/classes/${otherClass}/semester`, undefined, 404)

  const first = await teacher.request('GET', endpoint)
  assert.equal(first.draft.startDate, '')
  assert.deepEqual(first.draft.weeks.map(week => [week.number, week.meetings.length]), Array.from({ length: 16 }, (_, index) => [index + 1, 4]))
  assert.equal(db.prepare('SELECT count(*) AS total FROM semester_plans').get().total, 0)
  const unseen = {
    draft: null, published: null, revision: null, currentWeek: null, serverDate: '2031-05-04', period: 'no-plan', resources: [],
  }
  assert.deepEqual(await pupil.request('GET', endpoint), unseen)
  assert.equal((await pupil.request('GET', course)).hasPublishedSemester, false)

  const plan = {
    startDate: '', weeks: first.draft.weeks.map(({ number, meetings }) => ({
      number, meetings: meetings.map(({ title, activity }) => ({ title, activity, lessonIds: [] })),
    })),
  }
  plan.weeks[0].meetings[0] = { title: ' 课程导学 ', activity: ' 看本节教材并画出运动轨迹。 ', lessonIds: [lesson.id] }
  const draft = await teacher.request('PUT', endpoint, { plan, expectedRevision: null, publish: false })
  assert.equal(typeof draft.revision, 'string')
  assert.equal(draft.published, null)
  assert.equal(draft.draft.weeks[0].meetings[0].title, '课程导学')
  assert.deepEqual(await pupil.request('GET', endpoint), unseen)
  assert.equal((await pupil.request('GET', course)).hasPublishedSemester, false)
  await teacher.request('PUT', endpoint, { plan, expectedRevision: draft.revision, publish: true }, 400)
  for (const startDate of ['2031-04-31', '2031-05-06', '2031-5-5', '2031-05-05T00:00:00Z']) {
    await teacher.request('PUT', endpoint, { plan: { ...plan, startDate }, expectedRevision: draft.revision, publish: false }, 400)
  }
  for (const breakPlan of [
    changed => { changed.weeks.pop() },
    changed => { changed.weeks[1].number = 1 },
    changed => { changed.weeks[0].meetings.pop() },
    changed => { changed.weeks[0].meetings[0].title = '' },
    changed => { changed.weeks[0].meetings[0].lessonIds = ['unknown-resource'] },
    changed => { changed.weeks[0].meetings[0].lessonIds = [lesson.id, lesson.id] },
  ]) {
    const invalid = structuredClone(plan)
    breakPlan(invalid)
    await teacher.request('PUT', endpoint, { plan: invalid, expectedRevision: draft.revision, publish: false }, 400)
  }

  const publish = await teacher.request('PUT', endpoint, { plan: { ...plan, startDate: '2031-05-05' }, expectedRevision: draft.revision, publish: true })
  assert.notEqual(publish.revision, draft.revision)
  assert.deepEqual(publish.draft, publish.published)
  assert.equal(publish.period, 'upcoming')
  assert.equal(publish.currentWeek, null)
  const released = await pupil.request('GET', endpoint)
  assert.equal(released.draft, null)
  assert.equal(released.revision, null)
  assert.deepEqual(released.published, publish.published)
  assert.deepEqual(released.resources, [{ id: lesson.id, title: lesson.title, chapter: lesson.chapter, textbookUrl: lesson.textbookUrl }])
  assert.equal((await pupil.request('GET', course)).hasPublishedSemester, true)

  const edited = structuredClone(publish.draft)
  edited.weeks[0].meetings[0].lessonIds = [forceLesson.id]
  edited.weeks[0].meetings[0].title = '尚未发布的安排'
  const saved = await teacher.request('PUT', endpoint, { plan: edited, expectedRevision: publish.revision, publish: false })
  assert.deepEqual(saved.draft, edited)
  assert.deepEqual(saved.resources.map(resource => resource.id), [forceLesson.id, lesson.id])
  assert.deepEqual(await pupil.request('GET', endpoint), released)
  await teacher.request('PUT', endpoint, { plan, expectedRevision: publish.revision, publish: false }, 409)

  for (const [time, period, currentWeek, serverDate] of [
    ['2031-05-04T16:00:00.000Z', 'active', 1, '2031-05-05'],
    ['2031-05-11T15:59:59.999Z', 'active', 1, '2031-05-11'],
    ['2031-05-11T16:00:00.000Z', 'active', 2, '2031-05-12'],
    ['2031-08-24T15:59:59.999Z', 'active', 16, '2031-08-24'],
    ['2031-08-24T16:00:00.000Z', 'ended', null, '2031-08-25'],
  ]) {
    at = time
    const result = await pupil.request('GET', endpoint)
    assert.deepEqual([result.period, result.currentWeek, result.serverDate], [period, currentWeek, serverDate])
  }

  const competingTab = client(handle, teacher.cookie)
  const writes = await Promise.allSettled([teacher, competingTab].map(client => client.request('PUT', endpoint, {
    plan: edited, expectedRevision: saved.revision, publish: true,
  })))
  assert.deepEqual(writes.map(write => write.status).sort(), ['fulfilled', 'rejected'])
  assert.equal(writes.find(write => write.status === 'rejected').reason.actual, 409)
  assert.deepEqual((await pupil.request('GET', endpoint)).published, edited)
  assert.deepEqual((await pupil.request('GET', endpoint)).resources.map(resource => resource.id), [forceLesson.id])
  const emptyClass = await colleague.request('GET', `/classes/${otherClass}/semester`)
  assert.equal(emptyClass.published, null)
  assert.equal(emptyClass.revision, null)
})

test('accounts and class data respect teacher ownership and student membership', async t => {
  const app = await fixture(t)
  const { handle, teacher, course } = app
  const visitor = client(handle)
  assert.equal((await visitor.request('GET', '/session')).user, null)
  await visitor.request('GET', '/classes', undefined, 401)
  await visitor.request('GET', '/library', undefined, 401)
  await visitor.request('GET', scanPath, undefined, 401)
  await visitor.request('POST', '/login', { username: 'teacher-one', password: 'wrong-password' }, 401)
  await visitor.request('POST', '/login', { username: 'teacher-one', password: teacherPassword }, 403, 'https://different.example.test')

  const library = await teacher.request('GET', '/library')
  assert.deepEqual(library.exercises, [{ ...exercise, solution: roundTripSolution }])
  assert.deepEqual(library.documents, [{ id: 'scan-exercise', chapter: 'ch01', title: '测试扫描件', url: `/api/classroom${scanPath}` }])
  await teacher.request('GET', scanPath, undefined, 404)

  const student = await enroll(app, 'student-one')
  const ownClass = await student.request('GET', course)
  assert.deepEqual(ownClass.students, [])
  await student.request('GET', '/library', undefined, 403)
  await student.request('GET', scanPath, undefined, 403)
  await student.request('GET', `${course}/analytics`, undefined, 403)
  await student.request('POST', `${course}/assignments`, {}, 403)

  const otherTeacher = client(handle)
  await otherTeacher.request('POST', '/login', { username: 'teacher-two', password: teacherPassword })
  await otherTeacher.request('GET', course, undefined, 404)
  const { id: otherClass } = await otherTeacher.request('POST', '/classes', { name: '测试班级二' })
  await student.request('GET', `/classes/${otherClass}`, undefined, 404)
  await teacher.request('PATCH', `${course}/students/${student.id}`, { password: temporaryPassword })
  await student.request('GET', course, undefined, 401)
  await student.request('POST', '/login', { username: 'student-one', password: studentPassword }, 401)
  assert.equal((await student.request('POST', '/login', { username: 'student-one', password: temporaryPassword })).user.mustChangePassword, true)
  const oldSession = client(handle, teacher.cookie)
  await teacher.request('POST', '/logout', {})
  await oldSession.request('GET', course, undefined, 401)
})

test('assignment submission requires a valid open assignment and keeps grades student-specific', async t => {
  const app = await fixture(t)
  const { db, teacher, course } = app
  const first = await enroll(app, 'student-first')
  const second = await enroll(app, 'student-second')
  const assignments = `${course}/assignments`
  const draft = {
    title: '路程和位移', lessonId: lesson.id,
    dueAt: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
    items: [{ exerciseId: exercise.id, prompt: exercise.prompt, points: exercise.points, rubric: exercise.rubric }],
  }
  await teacher.request('POST', assignments, { ...draft, lessonId: 'unknown-course' }, 404)
  await teacher.request('POST', assignments, { ...draft, dueAt: '2001-01-01T00:00:00Z' }, 400)
  const { id } = await teacher.request('POST', assignments, draft)
  const assignment = `${assignments}/${id}`
  const before = await first.request('GET', course)
  assert.equal(before.assignments[0].myStatus, 'pending')
  const { assignment: published } = await first.request('GET', assignment)
  const [{ id: itemId }] = published.items
  assert.equal(published.items[0].source, exercise.source)
  assert.equal('rubric' in published.items[0], false)
  assert.equal('solution' in published.items[0], false)
  assert.equal((await teacher.request('GET', assignment)).assignment.items[0].solution, roundTripSolution)
  assert.equal((await teacher.request('GET', assignment)).assignment.items[0].rubric, exercise.rubric)

  const answers = { answers: [{ itemId, text: '回到起点，所以位移为零。' }] }
  await first.request('POST', `${assignment}/submit`, { answers: [{ itemId, text: '' }] }, 400)
  await first.request('POST', `${assignment}/submit`, { answers: [{ itemId: 'wrong', text: '测试作答' }] }, 400)
  assert.equal('solution' in (await first.request('GET', assignment)).assignment.items[0], false)
  const { id: submissionId } = await first.request('POST', `${assignment}/submit`, answers)
  assert.equal((await first.request('GET', assignment)).assignment.items[0].solution, roundTripSolution)
  assert.equal('solution' in (await second.request('GET', assignment)).assignment.items[0], false)
  await first.request('POST', `${assignment}/submit`, answers, 409)
  assert.equal((await first.request('GET', course)).assignments[0].myStatus, 'submitted')
  assert.deepEqual((await second.request('GET', assignment)).submissions, [])

  const endpoint = `${assignment}/submissions/${submissionId}/grade`
  const grade = { items: [{ itemId, score: 8.5, feedback: '说明路程如何确定。' }], feedback: '继续完善说明。' }
  await first.request('PUT', endpoint, grade, 403)
  await teacher.request('PUT', endpoint, { items: [{ itemId, score: 10.1 }] }, 400)
  await teacher.request('PUT', endpoint, { items: [{ itemId, score: 8.555 }] }, 400)
  await teacher.request('PUT', endpoint, { items: [{ itemId: 'wrong', score: 8 }] }, 400)
  await teacher.request('PUT', endpoint, grade)
  const { submissions } = await first.request('GET', assignment)
  assert.equal(submissions.length, 1)
  assert.equal(submissions[0].grade.total, 8.5)
  assert.equal((await first.request('GET', assignment)).assignment.items[0].solution, roundTripSolution)
  assert.equal(submissions[0].grade.items[0].feedback, grade.items[0].feedback)
  assert.equal((await first.request('GET', course)).assignments[0].myStatus, 'graded')
  assert.deepEqual((await second.request('GET', assignment)).submissions, [])

  // Move the stored deadline into the past without making the test depend on wall-clock delays.
  db.prepare('UPDATE assignments SET due_at = ? WHERE id = ?').run('2001-01-01T00:00:00.000Z', id)
  await second.request('POST', `${assignment}/submit`, answers, 409)
  const stats = await teacher.request('GET', `${course}/analytics`)
  assert.equal(stats.studentCount, 2)
  const [result] = stats.assignments
  assert.deepEqual([result.submitted, result.graded, result.average, result.items[0].average], [1, 1, 8.5, 8.5])
})

test('objective answers validate each group and preserve structured and legacy receipts', async t => {
  const app = await fixture(t)
  const { db, teacher, course } = app
  const student = await enroll(app, 'objective-student')
  const legacyStudent = await enroll(app, 'objective-legacy')
  const attachmentStudent = await enroll(app, 'objective-photo')
  const assignments = `${course}/assignments`
  const base = { points: 10, lessonId: lesson.id }
  const items = [
    { ...base, solution: '以地面为参考系，若位置随时间向东增加，则运动方向向东。', prompt: '根据材料选择正确的说法。\n（1）如何描述运动？\n(A) 静止\n(B) 向东\n(C) 向西\n（2）选择参考系。\n(A) 地面\n(B) 小车' },
    { ...base, responseMode: 'choice', solution: '用时间标记事件，以坐标表示事件的位置。', prompt: '本题为多选题，请选择正确项目。\nA. 时间\nB. 位置\nC. 坐标' },
    { ...base, responseMode: 'fill', solution: '速度、位移都需要用大小和方向描述，因此都是矢量。', prompt: '速度是 [[blank]]，位移是 [[blank]]。' },
    { ...base, responseMode: 'written', solution: '先列出两个说法的假设，利用定义逐一论证。', prompt: '论证以下哪种说法成立。\nA. 第一个说法\nB. 第二个说法' },
  ]
  for (const invalid of [
    { responseMode: 'other' },
    { responseMode: 'choice', prompt: '说明理由。' },
    { responseMode: 'choice', prompt: '选择。\nA. 位置' },
    { responseMode: 'choice', prompt: '选择。\nA. 位置\nA. 方向' },
  ]) {
    await teacher.request('POST', assignments, { lessonId: lesson.id, items: [{ ...base, ...invalid, solution: items[0].solution, prompt: invalid.prompt ?? items[0].prompt }] }, 400)
  }
  assert.equal(db.prepare('SELECT count(*) AS n FROM assignments').get().n, 0)

  const { id } = await teacher.request('POST', assignments, { lessonId: lesson.id, items })
  const path = `${assignments}/${id}`
  const stored = JSON.parse(db.prepare('SELECT items FROM assignments WHERE id = ?').get(id).items)
  assert.deepEqual(stored.map(item => item.responseMode), [undefined, 'choice', 'fill', 'written'])
  const detail = await student.request('GET', path)
  const [compoundChoice, multipleChoice, fill, written] = detail.assignment.items.map(item => item.id)
  const expectedModes = ['choice', 'choice', 'fill', 'written']
  assert.deepEqual(detail.assignment.items.map(item => item.responseMode), expectedModes)
  assert.deepEqual((await teacher.request('GET', path)).assignment.items.map(item => item.responseMode), expectedModes)
  assert.deepEqual((await teacher.request('GET', `${course}/analytics`)).assignments[0].items.map(item => item.responseMode), expectedModes)

  const blank = [
    { itemId: compoundChoice, values: ['', ''] },
    { itemId: multipleChoice, values: [''] },
    { itemId: fill, values: ['', ''] },
    { itemId: written, text: '' },
  ]
  const submit = (who, answers, expected) => who.request('POST', `${path}/submit`, { answers }, expected)
  await submit(student, blank, 400)
  for (const [index, values] of [
    [0, ['A']],
    [0, ['D', '']],
    [0, ['A,B', '']],
    [1, ['A,A']],
    [1, null],
    [2, ['1', 2]],
    [2, ['甲'.repeat(301), '2']],
    [3, ['书面说明']],
  ]) {
    await submit(student, blank.map((answer, i) => i === index ? { ...answer, values } : answer), 400)
  }
  assert.deepEqual((await teacher.request('GET', path)).submissions, [])

  const latex = '\\(x^2\\)'
  const { id: structuredId } = await submit(student, [
    { itemId: compoundChoice, values: ['Ｂ', ''] },
    { itemId: multipleChoice, values: [' c, a '] },
    { itemId: fill, values: ['', latex] },
    { itemId: written, text: '说明坐标系。' },
  ])
  const structured = [
    { itemId: compoundChoice, text: '（1）B', values: ['B', ''] },
    { itemId: multipleChoice, text: 'A,C', values: ['A,C'] },
    { itemId: fill, text: `（2）${latex}`, values: ['', latex] },
    { itemId: written, text: '说明坐标系。' },
  ]
  const [receipt] = (await student.request('GET', path)).submissions
  assert.equal(receipt.id, structuredId)
  assert.deepEqual(receipt.answers, structured)
  assert.equal(receipt.grade, null)

  const legacy = [
    { itemId: compoundChoice, text: '第（1）题选 B' },
    { itemId: multipleChoice, text: 'A 和 C' },
    { itemId: fill, text: '速度连续' },
    { itemId: written, text: '' },
  ]
  const { id: legacyId } = await submit(legacyStudent, legacy)
  const { id: attachmentId } = await attachmentStudent.request('POST', `${path}/submit`,
    uploadedFiles([['attachment', photo, '答案.png', 'image/png']], blank))
  const roster = (await teacher.request('GET', path)).submissions
  assert.deepEqual(roster.find(record => record.id === structuredId).answers, structured)
  assert.deepEqual(roster.find(record => record.id === legacyId).answers, legacy)
  const attachmentReceipt = roster.find(record => record.id === attachmentId)
  assert.equal(attachmentReceipt.attachments.length, 1)
  assert.ok(attachmentReceipt.answers.every(answer => answer.text === ''))
  assert.deepEqual(attachmentReceipt.answers[0].values, ['', ''])
  assert.deepEqual((await attachmentStudent.request('GET', path)).assignment.items.map(item => item.solution),
    items.map(item => item.solution))
})

test('photos and scans are kept with the receipt and readable only by its owner and class teacher', async t => {
  let time = '2031-05-07T08:00:00.000Z'
  const app = await fixture(t, { clock: () => time, lessons: [lesson, laterLesson] })
  const { handle, db, teacher, course } = app
  const student = await enroll(app, 'attachment-owner')
  const classmate = await enroll(app, 'attachment-classmate')
  const outsideTeacher = client(handle)
  await outsideTeacher.request('POST', '/login', { username: 'teacher-two', password: teacherPassword })
  const { id: outsideClassId } = await outsideTeacher.request('POST', '/classes', { name: '附件隔离班' })
  const releaseAt = '2031-05-07T09:00:00.000Z'
  const endpoint = course + '/assignments'
  const { id } = await teacher.request('POST', endpoint, { lessonId: lesson.id, items: lesson.items, releaseAt })
  const path = `${endpoint}/${id}`
  const [{ id: itemId }] = (await teacher.request('GET', path)).assignment.items
  const upload = () => uploadedFiles([
    ['attachment', photo, '../照片.html', 'text/html'],
    [`attachment:${itemId}`, scan, '扫描件.pdf', 'application/octet-stream'],
  ])
  await student.request('POST', path + '/submit', upload(), 404)
  time = releaseAt
  const { id: receiptId } = await student.request('POST', path + '/submit', upload())
  await student.request('POST', path + '/submit', upload(), 409)
  const { submissions } = await student.request('GET', path)
  const [receipt] = submissions
  assert.equal(receipt.id, receiptId)
  assert.deepEqual(receipt.answers, [{ itemId, text: '' }])
  const [image, pdf] = receipt.attachments
  assert.deepEqual(receipt.attachments.map(({ name, type, itemId, size }) => [name, type, itemId, size]),
    [['照片.png', 'image/png', null, photo.length], ['扫描件.pdf', 'application/pdf', itemId, scan.length]])
  assert.equal(db.prepare('SELECT count(*) AS n FROM submission_attachments').get().n, 2)
  assert.deepEqual((await teacher.request('GET', path)).submissions[0].attachments, receipt.attachments)
  assert.deepEqual((await classmate.request('GET', path)).submissions, [])

  const local = attachment => attachment.url.replace(/^\/api\/classroom/u, '')
  const imagePath = local(image)
  const pdfPath = local(pdf)
  for (const authorized of [student, teacher]) {
    const receivedImage = await authorized.request('GET', imagePath, undefined, 200, origin, { includeHeaders: true })
    assert.deepEqual(receivedImage.body, photo)
    assert.equal(receivedImage.headers.get('content-type'), 'image/png')
    assert.equal(receivedImage.headers.get('content-length'), photo.length)
    assert.equal(receivedImage.headers.get('x-content-type-options'), 'nosniff')
    assert.equal(receivedImage.headers.get('cross-origin-resource-policy'), 'same-origin')
    assert.match(receivedImage.headers.get('content-disposition'), /^inline;.*filename\*=UTF-8''%E7%85%A7%E7%89%87\.png$/u)
    const receivedPdf = await authorized.request('GET', pdfPath, undefined, 200, origin, { includeHeaders: true })
    assert.deepEqual(receivedPdf.body, scan)
    assert.equal(receivedPdf.headers.get('content-type'), 'application/pdf')
    assert.match(receivedPdf.headers.get('content-disposition'), /^attachment; /u)
  }
  await classmate.request('GET', imagePath, undefined, 404)
  await classmate.request('GET', pdfPath, undefined, 404)
  await outsideTeacher.request('GET', imagePath, undefined, 404)
  await outsideTeacher.request('GET', imagePath.replace(course, '/classes/' + outsideClassId), undefined, 404)
  await client(handle).request('GET', imagePath, undefined, 401)
  const dueAt = '2031-05-07T10:00:00.000Z'
  const lateUntil = '2031-05-07T11:00:00.000Z'
  const { id: otherId } = await teacher.request('POST', endpoint, { lessonId: laterLesson.id, items: laterLesson.items, dueAt, allowLate: true, lateUntil })
  const otherPath = `${endpoint}/${otherId}`
  await student.request('GET', imagePath.replace(path, otherPath), undefined, 404)
  time = dueAt
  const { late } = await student.request('POST', otherPath + '/submit', uploadedFiles([['attachment', photo, '迟交手写答案.png', 'image/png']]))
  assert.equal(late, true)
  assert.equal((await teacher.request('GET', otherPath)).submissions[0].attachments[0].name, '迟交手写答案.png')
  time = lateUntil
  await classmate.request('POST', otherPath + '/submit', uploadedFiles([['attachment', scan, '已过补交期限.pdf', 'application/pdf']]), 409)
  assert.equal((await teacher.request('GET', otherPath)).submissions.length, 1)
})

test('attachment size and type checks and rollbacks prevent partial receipts', async t => {
  const app = await fixture(t)
  const { db, teacher, course } = app
  const student = await enroll(app, 'attachment-retry')
  const { id } = await teacher.request('POST', course + '/assignments', { lessonId: lesson.id, items: lesson.items })
  const submitPath = `${course}/assignments/${id}/submit`
  const pngUpload = ['attachment', photo, '照片.png', 'image/png']
  await student.request('POST', submitPath, uploadedFiles([['attachment', '<html>Wrong type</html>', '照片.jpg', 'image/jpeg']]), 415)
  await student.request('POST', submitPath, uploadedFiles([['attachment:unknown', photo, '照片.png', 'image/png']]), 400)
  await student.request('POST', submitPath, uploadedFiles([['attachment', '', '空文件.png', 'image/png']]), 400)
  await student.request('POST', submitPath, uploadedFiles(Array(6).fill(pngUpload)), 400)
  await student.request('POST', submitPath, uploadedFiles([['attachment', Buffer.alloc(8 * 1024 * 1024 + 1), '太大.png', 'image/png']]), 413)
  await student.request('POST', submitPath, uploadedFiles([pngUpload]), 413, origin, { headers: { 'content-length': String(21 * 1024 * 1024) } })
  const sizedScan = mebibytes => ['attachment', Buffer.concat([scan, Buffer.alloc(mebibytes * 1024 * 1024 - scan.length + 1)]), '多页扫描.pdf', 'application/pdf']
  await student.request('POST', submitPath, uploadedFiles([sizedScan(7), sizedScan(7), sizedScan(6)]), 413)

  const multipart = uploadedFiles([pngUpload, ['attachment', photo, '触发回滚.png', 'image/png']])
  db.exec(`
    CREATE TRIGGER reject_attachment_fixture BEFORE INSERT ON submission_attachments
      WHEN NEW.name = '触发回滚.png' BEGIN SELECT RAISE(ABORT, 'attachment fixture rollback'); END
  `)
  await student.request('POST', submitPath, multipart, 500)
  assert.equal('solution' in (await student.request('GET', `${course}/assignments/${id}`)).assignment.items[0], false)
  assert.equal(db.prepare('SELECT count(*) AS n FROM submissions').get().n, 0)
  assert.equal(db.prepare('SELECT count(*) AS n FROM submission_attachments').get().n, 0)
  await student.request('POST', submitPath, uploadedFiles([pngUpload]))
  assert.equal(db.prepare('SELECT count(*) AS n FROM submissions').get().n, 1)
  assert.equal(db.prepare('SELECT count(*) AS n FROM submission_attachments').get().n, 1)
})

test('partial grading drafts are teacher-only, atomic across papers and revision checked through publication', async t => {
  const app = await fixture(t, { lessons: [lesson, laterLesson] })
  const { teacher, course, handle } = app
  const teacherId = (await teacher.request('GET', '/session')).user.id
  const secondTab = client(handle, teacher.cookie)
  const colleague = client(handle)
  await colleague.request('POST', '/login', { username: 'teacher-two', password: teacherPassword })
  const pupil = await enroll(app, 'draft-pupil')
  const other = await enroll(app, 'draft-other')
  const first = await teacher.request('POST', course + '/assignments', { lessonId: lesson.id, items: lesson.items })
  const second = await teacher.request('POST', course + '/assignments', { lessonId: laterLesson.id, items: laterLesson.items })
  const path = course + '/assignments/' + first.id
  const otherPath = course + '/assignments/' + second.id
  const submit = async (student, route) => {
    const [{ id: itemId }] = (await student.request('GET', route)).assignment.items
    const { id: submissionId } = await student.request('POST', route + '/submit', { answers: [{ itemId, text: '位移为零。' }] })
    return { submissionId, itemId }
  }
  const { submissionId, itemId } = await submit(pupil, path)
  const { submissionId: secondId } = await submit(other, path)
  const { submissionId: foreignId } = await submit(pupil, otherPath)
  const endpoint = path + '/grade-drafts'
  const gradePath = path + '/submissions/' + submissionId + '/grade'
  const payload = drafts => ({ actorId: teacherId, drafts })
  const mark = 'score-' + itemId
  const comment = 'feedback-' + itemId
  const a = { submissionId, expectedRevision: null, gradeRevision: null, values: { [mark]: '', [comment]: '  未公开的评语  ' } }
  const b = { ...a, submissionId: secondId, values: { [mark]: '0' } }
  await client(handle).request('GET', endpoint, undefined, 401)
  await pupil.request('GET', endpoint, undefined, 403)
  await pupil.request('PUT', endpoint, payload([a]), 403)
  await colleague.request('GET', endpoint, undefined, 404)
  await colleague.request('PUT', endpoint, payload([a]), 404)
  await teacher.request('PUT', endpoint, { actorId: pupil.id, drafts: [a] }, 409)
  await teacher.request('PUT', endpoint, payload([a, a]), 400)
  await teacher.request('PUT', endpoint, payload([a, { ...b, submissionId: foreignId }]), 404)
  for (const values of [null, [], { grade: '10' }, { 'feedback-missing': '错题' },
    { [mark]: 2 }, { [mark]: '-1' }, { [mark]: 'NaN' }, { [mark]: '11' },
    { [mark]: '1.111' }, { feedback: '字'.repeat(3001) }, { [comment]: false }]) {
    await teacher.request('PUT', endpoint, payload([{ ...a, values }]), 400)
  }
  await teacher.request('PUT', endpoint, payload([{ ...a, gradeRevision: undefined }]), 400)
  await teacher.request('PUT', endpoint, payload([{ ...a, expectedRevision: 123 }]), 400)
  assert.deepEqual(await teacher.request('GET', endpoint), { drafts: [] })
  const { drafts: [saved, untouched] } = await teacher.request('PUT', endpoint, payload([a, b]))
  assert.ok(saved.revision)
  assert.deepEqual(saved, { submissionId, gradeRevision: null, revision: saved.revision, values: a.values })
  const load = async () => new Map((await secondTab.request('GET', endpoint)).drafts.map(v => [v.submissionId, v]))
  assert.deepEqual((await load()).get(secondId), untouched)
  assert.deepEqual((await load()).get(submissionId), saved)
  const repeated = { ...a, expectedRevision: saved.revision, values: { [comment]: a.values[comment], [mark]: '' } }
  assert.deepEqual(await teacher.request('PUT', endpoint, payload([repeated])), { drafts: [saved] })
  assert.deepEqual(await teacher.request('GET', otherPath + '/grade-drafts'), { drafts: [] })
  const original = await pupil.request('GET', path)
  assert.equal(original.assignment.myStatus, 'submitted')
  assert.ok(!JSON.stringify(original).includes('未公开'))
  assert.equal((await teacher.request('GET', path)).assignment.gradedCount, 0)
  const changed = { ...a, expectedRevision: saved.revision, values: { [mark]: '8.50', feedback: '未定稿' } }
  const { drafts: [latest] } = await teacher.request('PUT', endpoint, payload([changed]))
  assert.notEqual(latest.revision, saved.revision)
  const otherChange = { ...b, expectedRevision: untouched.revision, values: { [mark]: '3' } }
  await secondTab.request('PUT', endpoint, payload([otherChange, repeated]), 409)
  assert.deepEqual((await load()).get(secondId), untouched)
  const finalGrade = { items: [{ itemId, score: 8.5 }], expectedRevision: null }
  await secondTab.request('PUT', gradePath, finalGrade, 409)
  await secondTab.request('PUT', gradePath, { ...finalGrade, expectedDraftRevision: saved.revision }, 409)
  await teacher.request('PUT', gradePath, { items: [], expectedDraftRevision: latest.revision }, 400)
  assert.deepEqual((await load()).get(submissionId), latest)
  const { grade } = await teacher.request('PUT', gradePath, { ...finalGrade, expectedDraftRevision: latest.revision })
  assert.deepEqual(await teacher.request('GET', endpoint), { drafts: [untouched] })
  assert.equal((await pupil.request('GET', path)).submissions[0].grade.total, 8.5)
  await secondTab.request('PUT', endpoint, payload([a]), 409)
  const { drafts: [regrade] } = await teacher.request('PUT', endpoint, payload([{ ...a, gradeRevision: grade.revision }]))
  assert.equal(regrade.gradeRevision, grade.revision)
  assert.deepEqual((await pupil.request('GET', path)).submissions[0].grade, grade)
  await teacher.request('PUT', gradePath, { ...finalGrade, expectedDraftRevision: regrade.revision }, 409)
  const version = { ...finalGrade, expectedRevision: grade.revision, expectedDraftRevision: regrade.revision }
  await teacher.request('PUT', gradePath, version)
  assert.deepEqual(await teacher.request('GET', endpoint), { drafts: [untouched] })
})

test('grade revisions protect approved marks from concurrent or outdated saves', async t => {
  const app = await fixture(t)
  const { db, teacher, course } = app
  const student = await enroll(app, 'graded-student')
  const secondTab = client(app.handle, teacher.cookie)
  const { id } = await teacher.request('POST', course + '/assignments', { lessonId: lesson.id, items: lesson.items })
  const path = `${course}/assignments/${id}`
  const [{ id: itemId }] = (await student.request('GET', path)).assignment.items
  const { id: receiptId } = await student.request('POST', path + '/submit', {
    answers: [{ itemId, text: '末位置减去初位置。' }],
  })
  const gradePath = `${path}/submissions/${receiptId}/grade`
  const feedback = '写明坐标轴方向。'
  const alternatives = [
    { items: [{ itemId, score: 7 }], feedback },
    { items: [{ itemId, score: 9 }], feedback, expectedRevision: null },
  ]
  const attempts = await Promise.allSettled([
    teacher.request('PUT', gradePath, alternatives[0]),
    secondTab.request('PUT', gradePath, alternatives[1]),
  ])
  const approvedIndex = attempts.findIndex(result => result.status === 'fulfilled')
  const blocked = attempts.find(result => result.status === 'rejected')
  assert.notEqual(approvedIndex, -1)
  assert.equal(blocked?.reason.actual, 409)

  const grade = async () => (await student.request('GET', path)).submissions[0].grade
  const initial = await grade()
  assert.equal(initial.total, alternatives[approvedIndex].items[0].score)
  assert.match(initial.revision, /^[a-f0-9]{24}$/)
  const revise = { items: [{ itemId, score: 8 }], feedback: '补充位移的单位。', expectedRevision: initial.revision }
  const { grade: saved } = await teacher.request('PUT', gradePath, revise)
  const revised = await grade()
  assert.deepEqual(saved, revised)
  assert.equal(revised.total, 8)
  assert.equal(revised.feedback, revise.feedback)
  assert.notEqual(revised.revision, initial.revision)
  await secondTab.request('PUT', gradePath, { ...alternatives[0], expectedRevision: initial.revision }, 409)
  await secondTab.request('PUT', gradePath, alternatives[0], 409)
  await secondTab.request('PUT', gradePath, { ...alternatives[0], expectedRevision: 1 }, 400)
  assert.deepEqual(await grade(), revised)

  const { revision, ...legacy } = revised
  db.prepare('UPDATE submissions SET grade = ? WHERE id = ?').run(JSON.stringify(legacy), receiptId)
  assert.equal((await grade()).revision, undefined)
  await teacher.request('PUT', gradePath, { ...alternatives[0], expectedRevision: legacy.gradedAt })
  const upgraded = await grade()
  assert.equal(upgraded.total, 7)
  assert.match(upgraded.revision, /^[a-f0-9]{24}$/)
  assert.notEqual(upgraded.revision, revision)
})

test('discussion records one tutor reply per turn and reports a student-authored conclusion', async t => {
  const entered = Promise.withResolvers()
  const release = Promise.withResolvers()
  const tutor = {
    enabled: true,
    async reply(receivedTopic, messages) {
      assert.equal(receivedTopic.id, topic.id)
      if (messages.length === 1) {
        entered.resolve()
        await release.promise
      }
      return { text: '怎样用两条不同路径检验你的说法？', source: 'ai', signals: ['different-distances', 'outside-topic'] }
    },
  }
  const app = await fixture(t, { tutor })
  const { teacher, course } = app
  const first = await enroll(app, 'student-first')
  const second = await enroll(app, 'student-second')
  const discussion = `${course}/topics/${topic.id}`
  const firstTurn = { turnCount: 0, text: '两人走过的路程可能不同。' }
  assert.deepEqual((await first.request('GET', course)).topics, [])
  assert.deepEqual(await first.request('GET', `${course}/topics`), { topics: [] })
  assert.equal((await teacher.request('GET', course)).topics[0].id, topic.id)
  await first.request('GET', discussion, undefined, 404)
  await first.request('POST', `${discussion}/messages`, firstTurn, 404)
  await first.request('POST', `${course}/topics/start`, { section: topic.section }, 400)
  await first.request('POST', `${course}/topics/start`, { chapter: topic.chapter, section: '1.2' }, 404)
  await teacher.request('POST', `${course}/topics/start`, { chapter: topic.chapter }, 403)
  const scope = { chapter: topic.chapter, section: topic.section }
  assert.deepEqual((await first.request('GET', course)).startableSections, [scope])
  const [started, repeat] = await Promise.all([
    first.request('POST', `${course}/topics/start`, scope),
    first.request('POST', `${course}/topics/start`, scope),
  ])
  assert.equal(started.topic.id, topic.id)
  assert.deepEqual(started.conversation.messages, [])
  assert.deepEqual(repeat, started)
  assert.deepEqual(await first.request('GET', discussion), started)
  assert.deepEqual((await first.request('GET', course)).topics, [])
  assert.deepEqual((await first.request('GET', course)).startableSections, [scope])
  await first.request('POST', `${discussion}/reflection`, { text: '测试结论' }, 409)
  const pendingStats = await teacher.request('GET', `${course}/analytics`)
  assert.equal(pendingStats.topics[0].participants, 0)
  assert.deepEqual(pendingStats.conversations, [])
  await teacher.request('GET', `${course}/analytics/conversations/${topic.id}/${first.id}`, undefined, 404)
  const pending = first.request('POST', `${discussion}/messages`, firstTurn)
  try {
    await entered.promise
    await first.request('POST', `${discussion}/messages`, firstTurn, 409)
  } finally {
    release.resolve()
  }
  const opened = await pending
  assert.deepEqual(opened.conversation.messages.map(row => row.role), ['student', 'tutor'])
  assert.equal(opened.conversation.messages[1].source, 'ai')
  await first.request('POST', `${discussion}/messages`, firstTurn, 409)
  await first.request('POST', `${discussion}/messages`, { turnCount: 2, text: '选择两条周长不同的闭合路径。' })
  const conclusion = '都回到出发点，位移均为零。路程则由所走路径的长度决定。'
  await first.request('POST', `${discussion}/reflection`, { text: conclusion })
  assert.deepEqual((await first.request('GET', course)).topics, [started.topic])
  assert.deepEqual((await first.request('GET', course)).startableSections, [])
  assert.deepEqual((await second.request('GET', course)).startableSections, [scope])
  assert.deepEqual(await first.request('GET', `${course}/topics`), { topics: [started.topic] })
  await first.request('POST', `${course}/topics/start`, scope, 404)
  assert.deepEqual((await second.request('GET', course)).topics, [])
  await second.request('GET', discussion, undefined, 404)
  await second.request('POST', `${discussion}/messages`, firstTurn, 404)
  assert.deepEqual((await second.request('POST', `${course}/topics/start`, scope)).conversation.messages, [])
  const resumed = await first.request('GET', discussion)
  assert.equal(resumed.conversation.messages.length, 4)
  assert.equal(resumed.conversation.reflection, conclusion)

  const stats = await teacher.request('GET', `${course}/analytics`)
  const [result] = stats.topics
  assert.deepEqual([result.participants, result.turns, result.reflections], [1, 2, 1])
  assert.deepEqual(result.signals, [{ label: '比较路程', suggestion: '补画两种路径。', count: 1 }])
  const [summary] = stats.conversations
  assert.equal(summary.username, 'student-first')
  assert.equal(summary.studentName, first.name)
  assert.equal(summary.studentId, first.id)
  assert.equal(summary.topicId, topic.id)
  assert.equal(summary.studentTurnCount, 2)
  assert.equal(summary.hasReflection, true)
  assert.equal('messages' in summary, false)
  assert.equal('reflection' in summary, false)
  const detail = `${course}/analytics/conversations/${topic.id}/${first.id}`
  await first.request('GET', detail, undefined, 403)
  await second.request('GET', detail, undefined, 403)
  const otherTeacher = client(app.handle)
  await otherTeacher.request('POST', '/login', { username: 'teacher-two', password: teacherPassword })
  await otherTeacher.request('GET', detail, undefined, 404)
  const { conversation } = await teacher.request('GET', detail)
  assert.equal(conversation.reflection, conclusion)
  assert.equal(conversation.messages.length, 4)
  await teacher.request('GET', `${course}/analytics/conversations/${topic.id}/${second.id}`, undefined, 404)
  const note = { chapter: topic.chapter, text: '下节课让学生测量两条闭合路径。' }
  await teacher.request('POST', `${course}/notes`, note)
  assert.equal((await teacher.request('GET', course)).notes[0].text, note.text)
  assert.deepEqual((await first.request('GET', course)).notes, [])
})

test('a legacy empty discussion can be opened but never counts as participation', async t => {
  const app = await fixture(t)
  const { db, teacher, classId, course } = app
  const pupil = await enroll(app, 'empty-discussion')
  db.prepare('INSERT INTO conversations VALUES (?, ?, ?, ?, ?, ?, ?, ?)').run(
    classId, topic.id, pupil.id, '[]', '[]', null, '2031-05-07T08:00:00.000Z', 1,
  )
  const scope = { chapter: topic.chapter, section: topic.section }
  const before = await pupil.request('GET', course)
  assert.deepEqual(before.topics, [])
  assert.deepEqual(before.startableSections, [scope])
  const current = await pupil.request('POST', course + '/topics/start', scope)
  assert.equal(current.topic.id, topic.id)
  assert.deepEqual(current.conversation.messages, [])
  await pupil.request('POST', course + '/topics/' + topic.id + '/reflection', { text: '尚未发言' }, 409)
  assert.deepEqual((await teacher.request('GET', course + '/analytics')).conversations, [])
})

test('Socratic history and direct access preserve conversations created before explicit start', async t => {
  const app = await fixture(t)
  const { db, teacher, classId, course } = app
  const student = await enroll(app, 'student-existing-discussion')
  const messages = [{ role: 'student', text: '看起点、终点和实际路径。' }, { role: 'tutor', text: '你会怎样画出这些量？' }]
  db.prepare('INSERT INTO conversations VALUES (?, ?, ?, ?, ?, ?, ?, ?)').run(
    classId, topic.id, student.id, JSON.stringify(messages), '[]', null, '2031-05-07T08:00:00.000Z', 1,
  )
  assert.deepEqual((await student.request('GET', course)).topics.map(row => row.id), [topic.id])
  const record = await student.request('GET', `${course}/topics/${topic.id}`)
  assert.deepEqual(record.conversation.messages, messages)
  const stats = await teacher.request('GET', `${course}/analytics`)
  assert.equal(stats.conversations[0].studentTurnCount, 1)
})

test('teacher-defined discussion opens only in its class and contributes to teaching analytics', async t => {
  let tutorTopic
  const tutor = {
    enabled: true,
    async reply(receivedTopic) {
      tutorTopic = receivedTopic
      return { text: receivedTopic.scaffold[0], source: 'ai', signals: [receivedTopic.signals[0].id] }
    },
  }
  const app = await fixture(t, { tutor })
  const { teacher, course } = app
  const student = await enroll(app, 'student-kinematics')
  const { id: otherClassId } = await teacher.request('POST', '/classes', { name: '同一教师的另一个班' })
  const otherCourse = `/classes/${otherClassId}`
  await teacher.request('POST', `${otherCourse}/students`, { username: 'student-kinematics' })

  const draft = {
    chapter: 'ch01', section: '1.2', title: '看懂手环的速度记录', concept: '平均速度与平均速率',
    prompt: '两人回到同一处，但手环给出的平均速率不同。这两组记录怎样才说得通？',
    goal: '用位置图和时间记录解释平均速度和平均速率。',
    scaffold: ['你需要记录哪两个位置？', '怎样用时间与路线检查手环数据？', '换一条路线时你预测什么会变？'],
    signal: { label: '混淆路程与位移', question: '起点和终点重合时应该分别看哪些量？', suggestion: '用操场绕圈与直线往返做对照。' },
  }
  await student.request('POST', `${course}/topics`, draft, 403)
  await teacher.request('POST', `${course}/topics`, { ...draft, chapter: 'ch99' }, 400)
  await teacher.request('POST', `${course}/topics`, { ...draft, section: '1.9' }, 400)
  await teacher.request('POST', `${course}/topics`, { ...draft, scaffold: draft.scaffold.slice(0, 2) }, 400)
  const { id } = await teacher.request('POST', `${course}/topics`, draft)
  const discussion = `${course}/topics/${id}`
  const publicTopic = {
    id, chapter: draft.chapter, section: draft.section, title: draft.title, concept: draft.concept,
    prompt: draft.prompt, custom: true,
  }
  assert.deepEqual((await teacher.request('GET', course)).topics.find(row => row.id === id), publicTopic)
  assert.deepEqual((await student.request('GET', course)).topics, [])
  await student.request('GET', discussion, undefined, 404)
  assert.equal((await student.request('GET', otherCourse)).topics.some(row => row.id === id), false)
  await student.request('GET', `${otherCourse}/topics/${id}`, undefined, 404)
  const scope = { chapter: draft.chapter, section: draft.section }
  assert.deepEqual((await student.request('GET', course)).startableSections, [
    { chapter: topic.chapter, section: topic.section }, scope,
  ])
  assert.deepEqual((await student.request('GET', otherCourse)).startableSections, [
    { chapter: topic.chapter, section: topic.section },
  ])
  await student.request('POST', `${otherCourse}/topics/start`, scope, 404)
  const started = await student.request('POST', `${course}/topics/start`, scope)
  assert.deepEqual(started.topic, publicTopic)
  assert.deepEqual(started.conversation.messages, [])
  assert.deepEqual((await student.request('GET', course)).topics, [])

  const opening = { turnCount: 0, text: '我想根据用时和轨迹长度比较平均速率。' }
  const { conversation: opened } = await student.request('POST', `${discussion}/messages`, opening)
  assert.equal(opened.messages[1].text, draft.scaffold[0])
  assert.deepEqual((await student.request('GET', course)).topics, [publicTopic])
  await student.request('GET', `${otherCourse}/topics/${id}`, undefined, 404)
  assert.equal(tutorTopic.goal, draft.goal)
  assert.deepEqual(tutorTopic.scaffold, draft.scaffold)
  const conclusion = '同样时间里，两人走过的路程可以不同。回到起点时，两人的平均速度均为零。'
  await student.request('POST', `${discussion}/reflection`, { text: conclusion })

  const analytics = await teacher.request('GET', `${course}/analytics`)
  const entry = analytics.topics.find(row => row.id === id)
  assert.deepEqual([entry.participants, entry.turns, entry.reflections], [1, 1, 1])
  assert.deepEqual(entry.signals, [{ label: draft.signal.label, suggestion: draft.signal.suggestion, count: 1 }])
  assert.equal(analytics.conversations.find(row => row.topicId === id).hasReflection, true)
  const { conversation } = await teacher.request('GET', `${course}/analytics/conversations/${id}/${student.id}`)
  assert.equal(conversation.reflection, conclusion)
  const otherAnalytics = await teacher.request('GET', `${otherCourse}/analytics`)
  assert.equal(otherAnalytics.topics.some(row => row.id === id), false)
  assert.deepEqual(otherAnalytics.conversations, [])
})
