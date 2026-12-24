import { createHash, randomBytes } from 'node:crypto'
import { createLearningRoutes } from './learning.mjs'
import { createReadStream, realpathSync, statSync } from 'node:fs'
import { basename, resolve, dirname, extname } from 'node:path'
import { questionResponse } from '../public/classroom/question-response.js'
import { checkPassword, ident, now, passwordHash, transaction } from './store.mjs'
import { createReflections } from './reflections.mjs'
import semesterTemplate from './semester-template.json' with { type: 'json' }
import previousSolutions from './exercise-previous-solutions.json' with { type: 'json' }
import courseCards from '../public/learn/lesson-cards.json' with { type: 'json' }
import studyPlan from '../public/learn/study-plan.json' with { type: 'json' }

const cookieName = 'physics_classroom'
const sessionSeconds = 8 * 3600
const maxMessages = 48
const maxJsonBytes = 384_000
const maxSolutionLength = 24_000
// A batch can contain 20 edited solutions and their previous values for revision checks.
const maxAssignmentBytes = maxJsonBytes + 20 * 2 * maxSolutionLength * 4
const maxGradeDraftBytes = 8 * 1024 * 1024
const maxAttachmentCount = 5
const maxAttachmentBytes = 8 * 1024 * 1024
const maxAttachmentTotalBytes = 20 * 1024 * 1024
const maxMultipartBytes = maxAttachmentTotalBytes + maxJsonBytes + 32_768
const pngSignature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
const attachmentExtensions = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'application/pdf': 'pdf' }
const participated = "c.version > 0 AND json_extract(c.messages, '$[0].role') = 'student'"
const semesterWeeks = 16
const meetingsPerWeek = 4
const millisecondsPerWeek = 7 * 24 * 60 * 60 * 1000
const semesterCalendar = new Intl.DateTimeFormat('en', {
  timeZone: 'Asia/Shanghai', year: 'numeric', month: '2-digit', day: '2-digit',
})
const exerciseImageTypes = {
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.gif': 'image/gif', '.webp': 'image/webp', '.svg': 'image/svg+xml',
}
const hashToken = token => createHash('sha256').update(token).digest('hex')
function sameFigures(a, b) {
  const left = a.media ?? [], right = b.media ?? []
  return left.length === right.length && left.every(({ id }, i) => id === right[i].id)
}
const publicUser = row => row && ({
  id: row.id, username: row.username, name: row.name, role: row.role,
  mustChangePassword: Boolean(row.temporary),
})
const publicTopic = ({ id, chapter, title, prompt, concept, section, custom = false }) => ({
  id, chapter, title, prompt, concept, section, custom,
})

class ApiError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

function fail(status, message) {
  throw new ApiError(status, message)
}

function required(row, message = '没有找到该记录。') {
  if (!row) fail(404, message)
  return row
}

function teacher(user) {
  if (user.role !== 'teacher') fail(403, '此功能仅对教师开放。')
}

function student(user) {
  if (user.role !== 'student') fail(403, '请使用学生账号操作。')
}

function field(value, label, max, min = 1) {
  if (typeof value !== 'string') fail(400, `请填写${label}。`)
  const result = value.trim()
  if (result.length < min || result.length > max) fail(400, `${label}须为 ${min}–${max} 个字符。`)
  return result
}

function optional(value, label, max) {
  return field(value ?? '', label, max, 0)
}

function readSemesterPlan(input, lessons, publish) {
  const startDate = optional(input?.startDate, '开学日期', 10)
  if (publish && !startDate) fail(400, '发布前请填写第一教学周的周一日期。')
  if (startDate) {
    const date = new Date(startDate + 'T00:00:00Z')
    if (!/^\d{4}-\d{2}-\d{2}$/.test(startDate) || !Number.isFinite(+date) ||
        date.toISOString().slice(0, 10) !== startDate || date.getUTCDay() !== 1) {
      fail(400, '开学日期须为有效的周一日期。')
    }
  }
  if (!Array.isArray(input?.weeks) || input.weeks.length !== semesterWeeks) fail(400, '学期须包含连续的 16 个教学周。')
  const weeks = input.weeks.map((week, index) => {
    const number = index + 1
    if (week?.number !== number || !Array.isArray(week.meetings) || week.meetings.length !== meetingsPerWeek) {
      fail(400, `第 ${number} 周须包含 4 个课时。`)
    }
    const meetings = week.meetings.map((meeting, position) => {
      const label = `第 ${number} 周第 ${position + 1} 课时`
      const title = field(meeting?.title, label + '标题', 120)
      const activity = optional(meeting?.activity, label + '安排', 1000)
      const lessonIds = meeting?.lessonIds
      if (!Array.isArray(lessonIds) || lessonIds.length > 4 ||
          new Set(lessonIds).size !== lessonIds.length || lessonIds.some(id => !lessons.has(id))) {
        fail(400, `请为${label}选择有效且不重复的课节，每个课时最多 4 节。`)
      }
      return { title, activity, lessonIds }
    })
    return { number, meetings }
  })
  return { startDate, weeks }
}

function semesterDate(at) {
  const { year, month, day } = Object.fromEntries(semesterCalendar.formatToParts(new Date(at))
    .map(({ type, value }) => [type, value]))
  return `${year.padStart(4, '0')}-${month}-${day}`
}

// A prediction is ungraded. Keep its original wording and answer key for the teacher
// even when the next revision of the course changes the options or their order.
function checkQuestion(card) {
  const { prediction, options, correct } = card
  return JSON.stringify({ prediction, options, correct })
}

function studentCheck(row) {
  const { correct } = JSON.parse(row.question)
  return {
    lessonId: row.lesson_id, meetingKey: row.meeting_key || null,
    firstAnswer: row.first_answer, answer: row.answer,
    firstCorrect: row.first_answer === correct, correct: row.answer === correct,
    assessment: row.assessment, evidence: row.evidence,
    ...(row.followup && { followup: JSON.parse(row.followup) }),
    createdAt: row.created_at, updatedAt: row.updated_at, revision: row.revision,
  }
}

function summarizeChecks(rows, lessons) {
  const groups = new Map()
  for (const row of rows) {
    const key = JSON.stringify([row.lesson_id, row.meeting_key, row.question_key])
    if (!groups.has(key)) {
      const { prediction, options } = JSON.parse(row.question)
      const lesson = lessons.get(row.lesson_id)
      groups.set(key, {
        lessonId: row.lesson_id, title: lesson?.title ?? row.lesson_id, chapter: lesson?.chapter ?? null,
        meetingKey: row.meeting_key || null, meetingTitle: row.meeting_title, prediction, questionKey:row.question_key,
        participants: 0, firstCorrect: 0, correct: 0, corrected: 0, independent: 0, retry: 0,
        wrongOptions: options.map((text, index) => ({ text, index, count: 0 })), evidence: [],
      })
    }
    const group = groups.get(key)
    const { firstCorrect, correct, assessment, evidence, updatedAt } = studentCheck(row)
    group.participants++
    group[assessment]++
    if (firstCorrect) group.firstCorrect++
    else group.wrongOptions[row.first_answer].count++
    if (correct) group.correct++
    if (!firstCorrect && correct) group.corrected++
    if (evidence) group.evidence.push({ text: evidence, assessment, firstCorrect, correct, updatedAt })
    if (row.followup) (group.followups ??= []).push(JSON.parse(row.followup))
  }
  for (const group of groups.values()) {
    group.wrongOptions = group.wrongOptions.filter(option => option.count).sort((a, b) => b.count - a.count)
  }
  return [...groups.values()]
}

function openQuestion(value, label) {
  const text = field(value, label, 500)
  if (!/[？?]$/u.test(text)) fail(400, `${label}须以问号结尾。`)
  return text
}

function username(value) {
  const name = field(value, '账号', 64, 2).toLowerCase()
  if (!/^[a-z0-9][a-z0-9._-]+$/.test(name)) fail(400, '账号只可使用英文字母、数字、点、下划线和短横线。')
  return name
}

function password(value, min = 10) {
  if (typeof value !== 'string' || value.length < min || value.length > 128 || !value.trim()) {
    fail(400, `密码须为 ${min}–128 个字符。`)
  }
  return value
}

function numeric(value, max, min = 0) {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < min || value > max || Math.abs(value * 100 - Math.round(value * 100)) > 1e-7) {
    fail(400, `分值须在 ${min} 至 ${max} 之间，最多两位小数。`)
  }
  return value
}

function gradeRevision(encoded) {
  const grade = encoded && JSON.parse(encoded)
  return grade?.revision ?? grade?.gradedAt ?? null
}

function draftFields(values, keys) {
  if (!values || typeof values !== 'object' || Array.isArray(values)) fail(400, '批改草稿格式不正确。')
  const fields = {}
  // Sort to keep the same revision when a form sends identical values in another order.
  for (const key of Object.keys(values).sort()) {
    const value = values[key]
    if (!keys.has(key) || typeof value !== 'string') fail(400, '草稿须与本次作业的评分栏对应。')
    const max = keys.get(key)
    if (max == null) {
      if (value.length > 3000) fail(400, '每条评语最多 3000 个字符。')
    } else if (value !== '') {
      if (value.length > 40 || !/^(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(value)) {
        fail(400, '请填写有效分数或留空。')
      }
      numeric(Number(value), max)
    }
    fields[key] = value
  }
  return JSON.stringify(fields)
}

function contentType(req) {
  return req.headers['content-type']?.split(';')[0].trim().toLowerCase()
}

async function readBody(req, limit, tooLong) {
  if (Number(req.headers['content-length']) > limit) {
    req.resume()
    fail(413, tooLong)
  }
  const chunks = []
  let size = 0
  for await (const chunk of req.iterator({ destroyOnReturn: false })) {
    size += chunk.length
    if (size > limit) {
      req.resume()
      fail(413, tooLong)
    }
    chunks.push(chunk)
  }
  return Buffer.concat(chunks, size)
}

function jsonObject(text) {
  try {
    const parsed = JSON.parse(text)
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error()
    return parsed
  } catch {
    fail(400, '请求格式无效。')
  }
}

async function body(req, limit = maxJsonBytes) {
  if (contentType(req) !== 'application/json') fail(415, '请以 JSON 提交。')
  const bytes = await readBody(req, limit, '提交内容过长。')
  return jsonObject(bytes.toString())
}

function attachmentType(bytes) {
  if (bytes.length >= 4 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'image/jpeg'
  if (bytes.length >= 24 && bytes.subarray(0, 8).equals(pngSignature) && bytes.toString('latin1', 12, 16) === 'IHDR') return 'image/png'
  if (bytes.length >= 20 && bytes.toString('latin1', 0, 4) === 'RIFF' && bytes.toString('latin1', 8, 12) === 'WEBP' &&
      ['VP8 ', 'VP8L', 'VP8X'].includes(bytes.toString('latin1', 12, 16))) return 'image/webp'
  if (/^%PDF-(?:1\.[0-7]|2\.0)$/.test(bytes.toString('latin1', 0, 8))) return 'application/pdf'
  fail(415, '附件须为实际的 JPG、PNG、WebP 图片或 PDF 扫描件。')
}

function attachmentName(filename, type) {
  const name = filename.split(/[\\/]/u).at(-1).normalize('NFC')
    .replace(/[\p{Cc}\p{Cf}<>:"|?*]/gu, '_').trim()
  const stem = name.replace(/\.[^.]*$/u, '').replace(/^\.+|[.\s]+$/gu, '')
  return (Array.from(stem).slice(0, 100).join('') || '作业附件') + '.' + attachmentExtensions[type]
}

async function readSubmission(req, items) {
  if (contentType(req) !== 'multipart/form-data') return { input: await body(req), attachments: [] }
  const bytes = await readBody(req, maxMultipartBytes, '附件总大小不能超过 20 MiB。')
  let form
  try {
    form = await new Response(bytes, { headers: { 'Content-Type': req.headers['content-type'] } }).formData()
  } catch {
    fail(400, '无法读取附件表单。')
  }
  const payloads = form.getAll('submission')
  if (payloads.length !== 1 || typeof payloads[0] !== 'string') fail(400, '缺少作答数据。')
  if (Buffer.byteLength(payloads[0]) > maxJsonBytes) fail(413, '作答内容过长。')
  const input = jsonObject(payloads[0])
  const files = [...form].filter(([key]) => key !== 'submission')
  if (files.length > maxAttachmentCount) fail(400, '一份作业最多附带 5 个文件。')
  const questionIds = new Set(items.map(item => item.id))
  const attachments = []
  let total = 0
  for (const [key, file] of files) {
    const itemId = key === 'attachment' ? null : key.startsWith('attachment:') ? key.slice('attachment:'.length) : ''
    if (!(file instanceof File) || (itemId !== null && !questionIds.has(itemId))) fail(400, '附件或关联题号无效。')
    if (!file.size) fail(400, '无法提交空附件。')
    if (file.size > maxAttachmentBytes) fail(413, '单个附件不能超过 8 MiB。')
    total += file.size
    if (total > maxAttachmentTotalBytes) fail(413, '附件总大小不能超过 20 MiB。')
    const content = Buffer.from(await file.arrayBuffer())
    const type = attachmentType(content)
    attachments.push({ itemId, type, name: attachmentName(file.name, type), content })
  }
  return { input, attachments }
}

function sessionToken(req) {
  return req.headers.cookie?.match(new RegExp(`(?:^|;\\s*)${cookieName}=([a-f0-9]{64})(?:;|$)`))?.[1]
}

function sendJson(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' })
  res.end(JSON.stringify(data))
}

function points(items, key = 'points') {
  return Math.round(items.reduce((sum, item) => sum + item[key], 0) * 100) / 100
}

function average(values) {
  return values.length ? Math.round(values.reduce((sum, value) => sum + value, 0) / values.length * 100) / 100 : null
}

function sectionAssignmentSuffix(lesson, title) {
  return title.startsWith(lesson.title)
    ? title.slice(lesson.title.length).replace(/^[\s·:：–—-]+/u, '')
    : title
}

function sectionAssignmentTitle(lesson, title) {
  return lesson.title + ' · ' + (sectionAssignmentSuffix(lesson, title) || '课后作业')
}

function scheduledDate(value, label) {
  if (value == null || value === '') return null
  const invalid = '请填写有效的' + label + '。'
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3})?Z$/.test(value)) fail(400, invalid)
  const ms = Date.parse(value)
  if (!Number.isFinite(ms)) fail(400, invalid)
  const time = new Date(ms).toISOString()
  if (time !== (value.includes('.') ? value : value.slice(0, -1) + '.000Z')) fail(400, invalid)
  return time
}

function assignmentPhase(row, at) {
  if (row.release_at && row.release_at > at) return 'scheduled'
  if (!row.due_at || row.due_at > at) return 'open'
  return row.allow_late && (!row.late_until || row.late_until > at) ? 'late' : 'closed'
}

function assignmentTiming(input, at, existing = null) {
  const requestedRelease = Object.hasOwn(input, 'releaseAt') ? scheduledDate(input.releaseAt, '发放时间') : existing?.release_at ?? null
  const dueAt = Object.hasOwn(input, 'dueAt') ? scheduledDate(input.dueAt, '正式截止时间') : existing?.due_at ?? null
  const allowLate = Object.hasOwn(input, 'allowLate') ? input.allowLate : Boolean(existing?.allow_late)
  if (typeof allowLate !== 'boolean') fail(400, '请选择是否允许补交。')
  const lateUntil = Object.hasOwn(input, 'lateUntil') ? scheduledDate(input.lateUntil, '补交截止时间')
    : allowLate && dueAt ? existing?.late_until ?? null : null
  const released = existing && assignmentPhase(existing, at) !== 'scheduled'
  if (released && requestedRelease !== existing.release_at) {
    fail(409, '学生已收到这份作业，可以调整截止和补交时间。')
  }
  const releaseNow = !requestedRelease || requestedRelease <= at
  const releaseAt = !released && releaseNow ? (existing ? at : null) : requestedRelease
  const effectiveRelease = releaseAt ?? (released ? existing.created_at : at)
  if (dueAt && dueAt <= effectiveRelease) fail(400, '正式截止时间须晚于发放时间。')
  if (lateUntil && (!allowLate || !dueAt || lateUntil <= dueAt)) {
    fail(400, '补交截止时间须晚于正式截止时间，并开启补交。')
  }
  return { releaseAt, dueAt, allowLate, lateUntil }
}

function byItem(values, items, transform) {
  if (!Array.isArray(values) || values.length !== items.length) fail(400, '请逐题填写。')
  const entries = new Map(values.map(value => [value?.itemId, value]))
  return items.map(item => {
    const value = entries.get(item.id)
    if (!value) fail(400, '提交的题目与作业不匹配。')
    return transform(item, value)
  })
}

const responseModes = new Set(['choice', 'fill', 'written'])

function responseModeOverride(responseMode, question) {
  if (responseMode === undefined) return undefined
  if (!responseModes.has(responseMode)) fail(400, '请选择有效的题目作答形式。')
  if (responseMode === 'choice') {
    const response = questionResponse({ ...question, responseMode })
    if (response.kind !== 'choice' || !response.groups.length ||
        response.groups.some(group => group.options.length < 2 || new Set(group.options.map(option => option.key)).size !== group.options.length)) {
      fail(400, '设为选择题时，每一小题须有至少两个可识别、不同编号的选项。')
    }
  }
  return responseMode
}

function choiceAnswer(group, value) {
  const selectedText = field(value, '选项', 200, 0).normalize('NFKC').toUpperCase()
  if (!selectedText) return ''
  const keys = selectedText.split(',').map(key => key.trim())
  const selected = new Set(keys)
  const options = group.options.map(option => option.key).filter(key => selected.has(key))
  if ((!group.multiple && keys.length !== 1) || selected.size !== keys.length || options.length !== selected.size) fail(400, '提交的选项无效。')
  return options.join(',')
}

function assignmentAnswer(item, value) {
  if (!Object.hasOwn(value, 'values')) return { itemId: item.id, text: optional(value.text, '作答', 5000) }
  const response = questionResponse(item)
  if (response.kind === 'written') fail(400, '书面作答须以文本提交。')
  const count = response.kind === 'choice' ? response.groups.length : response.blanks
  if (!count || !Array.isArray(value.values) || value.values.length !== count) fail(400, '作答数量与题目不匹配。')
  const values = response.kind === 'choice'
    ? value.values.map((entry, index) => choiceAnswer(response.groups[index], entry))
    : value.values.map(entry => field(entry, '填空答案', 300, 0))
  const text = values.length === 1 ? values[0]
    : values.flatMap((entry, index) => entry ? [`（${index + 1}）${entry}`] : []).join('\n')
  return { itemId: item.id, text, values }
}

export async function addTeacher(db, details) {
  const login = username(details.username)
  const name = field(details.name ?? '课程教师', '姓名', 80)
  const encoded = await passwordHash(password(details.password))
  db.prepare(`INSERT INTO users (id, username, name, role, password)
    VALUES (?, ?, ?, 'teacher', ?) ON CONFLICT(username) DO NOTHING`).run(ident(), login, name, encoded)
  const row = db.prepare('SELECT role FROM users WHERE username = ?').get(login)
  if (row.role !== 'teacher') throw new Error('教师启动账号与已有学生账号重名。')
}

export async function createApi({
  db, chapters, topics, library, tutor, scanRoot, bankMediaRoot, secureCookies, publicOrigin,
  lessons = new Map(), lessonCards = courseCards, additionalAssignmentGroups = [], bankSolutions = {}, courseworkSolutions = {}, clock = now,
  retiredSolutions = previousSolutions,
}) {
  const get = (sql, ...args) => db.prepare(sql).get(...args)
  const all = (sql, ...args) => db.prepare(sql).all(...args)
  const run = (sql, ...args) => db.prepare(sql).run(...args)
  const learning = createLearningRoutes({ db, get, run, all, clock, fail, body, field, student, teacher, lessons, lessonCards })
  const topicIndex = new Map(topics.map(topic => [topic.id, topic]))
  const checkQuestions = new Map(Object.entries(lessonCards).filter(([id]) => lessons.has(id))
    .map(([id, card]) => [id, checkQuestion(card)]))
  const sourceIndex = new Map(library.exercises.map(exercise => [exercise.id, exercise]))
  const bankIndex = new Map((library.bank ?? []).map(exercise => [exercise.id, exercise]))
  const answersByBankId = new Map(Object.entries(bankSolutions))
  const answersByPrompt = new Map(Object.entries(courseworkSolutions).map(([prompt, solution]) => [prompt.trim(), solution]))
  const bankByChapter = new Map()
  const bankByLesson = new Map()
  const originalsByReference = new Map()
  const originalsByPrompt = new Map()
  const gradingExamples = new Map()
  const bankImages = new Set()
  for (const exercise of bankIndex.values()) {
    if (!bankByChapter.has(exercise.chapter)) bankByChapter.set(exercise.chapter, [])
    bankByChapter.get(exercise.chapter).push(exercise)
    if (!bankByLesson.has(exercise.lessonId)) bankByLesson.set(exercise.lessonId, [])
    bankByLesson.get(exercise.lessonId).push(exercise)
    const prompt = exercise.prompt.trim()
    if (!originalsByPrompt.has(prompt)) originalsByPrompt.set(prompt, [])
    originalsByPrompt.get(prompt).push(exercise)
    originalsByReference.set(exercise.documentId + '/' + exercise.problemRef, exercise)
    for (const image of exercise.media ?? []) bankImages.add(image.id)
    if (exercise.solutionFigure) bankImages.add(exercise.solutionFigure.id)
  }
  for (const lesson of lessons.values()) {
    for (const item of lesson.items) {
      const original = originalsByReference.get(item.documentId + '/' + item.problemRef)
      if (!original || !item.rubric) continue
      if (!gradingExamples.has(original.id)) gradingExamples.set(original.id, [])
      const { prompt, rubric, points } = item
      const examples = gradingExamples.get(original.id)
      if (!examples.some(example => example.prompt === prompt && example.rubric === rubric && example.points === points)) {
        examples.push({ prompt, rubric, points })
      }
    }
  }
  const documents = new Map(library.documents.map(doc => [doc.id, doc]))
  const chapterIndex = new Map(chapters.map(chapter => [chapter.id, chapter]))
  const authFallback = await passwordHash(ident())
  const attempts = new Map()
  const inProgress = new Set()

  function chapterId(value) {
    if (!chapterIndex.has(value)) fail(400, '请选择有效章节。')
    return value
  }

  function setCookie(res, token = '') {
    res.setHeader('Set-Cookie', `${cookieName}=${token}; Path=/api/classroom; HttpOnly; SameSite=Strict; Max-Age=${token ? sessionSeconds : 0}${secureCookies ? '; Secure' : ''}`)
  }

  function openSession(res, userId) {
    const token = randomBytes(32).toString('hex')
    run('DELETE FROM sessions WHERE expires_at <= ?', now())
    run('INSERT INTO sessions VALUES (?, ?, ?)', hashToken(token), userId, new Date(Date.now() + sessionSeconds * 1000).toISOString())
    setCookie(res, token)
  }

  function checkLoginLimit(key, limit) {
    const time = Date.now()
    if (attempts.size >= 5000) {
      for (const [id, attempt] of attempts) if (attempt.until <= time) attempts.delete(id)
    }
    if (attempts.size >= 5000 && !attempts.has(key)) fail(429, '登录请求过多，请稍后再试。')
    let attempt = attempts.get(key)
    if (!attempt || attempt.until <= time) {
      attempt = { count: 0, until: time + 10 * 60_000 }
      attempts.set(key, attempt)
    }
    if (++attempt.count > limit) fail(429, '尝试次数过多，请十分钟后再试。')
    return key
  }

  function authorizeClass(user, id) {
    const row = user.role === 'teacher'
      ? get('SELECT id, name FROM classrooms WHERE id = ? AND teacher_id = ?', id, user.id)
      : get('SELECT c.id, c.name FROM classrooms c JOIN enrollments e ON e.class_id = c.id WHERE c.id = ? AND e.user_id = ?', id, user.id)
    return required(row, '没有找到该班级。')
  }

  const samplePlan = {
    ...semesterTemplate,
    weeks: semesterTemplate.weeks.map(week => ({
      ...week, meetings: week.meetings.map(meeting => ({ ...meeting, lessonIds: meeting.lessonIds.filter(id => lessons.has(id)) })),
    })),
  }

  function semesterView(row, isTeacher) {
    const draft = isTeacher ? row ? JSON.parse(row.draft) : samplePlan : null
    const published = row?.published ? JSON.parse(row.published) : null
    const serverDate = semesterDate(clock())
    const weekOffset = published
      ? Math.floor((Date.parse(serverDate) - Date.parse(published.startDate)) / millisecondsPerWeek)
      : null
    const period = weekOffset === null ? 'no-plan'
      : weekOffset < 0 ? 'upcoming' : weekOffset < semesterWeeks ? 'active' : 'ended'
    const currentWeek = period === 'active' ? weekOffset + 1 : null
    const ids = new Set([draft, published].filter(Boolean)
      .flatMap(plan => plan.weeks.flatMap(week => week.meetings.flatMap(meeting => meeting.lessonIds))))
    const resources = [...ids].map(id => lessons.get(id)).filter(Boolean)
      .map(({ id, title, chapter, textbookUrl }) => ({ id, title, chapter, textbookUrl: textbookUrl ?? null }))
    return { draft, published, revision: isTeacher ? row?.revision ?? null : null, currentWeek, serverDate, period, resources }
  }

  const reflections = createReflections({
    db, clock, lessons, samplePlan, field, required, fail,
    questionKey: id => checkQuestions.has(id) ? hashToken(checkQuestions.get(id)) : '',
  })

  async function semesterRoute(req, method, classId, user, copy = false) {
    const read = (id = classId) => get('SELECT draft, published, revision FROM semester_plans WHERE class_id = ?', id)
    if (!copy && method === 'GET') return semesterView(read(), user.role === 'teacher')
    if (method !== (copy ? 'POST' : 'PUT')) fail(405, '该请求方式不可用。')
    teacher(user)
    const data = await body(req)
    const { expectedRevision } = data
    const publish = copy ? false : data.publish
    if (typeof publish !== 'boolean' || (expectedRevision !== null && typeof expectedRevision !== 'string')) {
      fail(400, '请选择保存草稿或发布，并提供当前版本。')
    }
    return transaction(db, () => {
      const previous = read()
      if (expectedRevision !== (previous?.revision ?? null)) fail(409, '教学计划已更新，请刷新核对后重新保存。')
      let input = data.plan
      if (copy) {
        const { sourceClassId, sourceRevision, source } = data
        if (typeof sourceClassId !== 'string' || sourceClassId === classId ||
            typeof sourceRevision !== 'string' || !['draft', 'published'].includes(source)) {
          fail(400, '请选择其他班级已保存的课表版本。')
        }
        authorizeClass(user, sourceClassId)
        const original = read(sourceClassId)
        if (!original?.[source] || original.revision !== sourceRevision) fail(409, '来源课表已更新或不存在，请刷新后重新选择。')
        input = {
          startDate: previous ? JSON.parse(previous.draft).startDate : '',
          weeks: JSON.parse(original[source]).weeks,
        }
      }
      const plan = JSON.stringify(readSemesterPlan(input, lessons, publish))
      run(`INSERT INTO semester_plans (class_id, draft, published, revision) VALUES (?, ?, ?, ?)
        ON CONFLICT(class_id) DO UPDATE SET draft = excluded.draft,
        published = coalesce(excluded.published, semester_plans.published), revision = excluded.revision`,
      classId, plan, publish ? plan : null, ident())
      return semesterView(read(), true)
    })
  }

  async function checkRoute(req, method, classId, user) {
    if (method === 'GET') {
      if (user.role === 'teacher') {
        const rows = all('SELECT * FROM lesson_checks WHERE class_id = ? ORDER BY updated_at DESC, rowid DESC', classId)
        return { studentCount: roster(classId).length, lessons: summarizeChecks(rows, lessons) }
      }
      const rows = all(`SELECT * FROM lesson_checks WHERE class_id = ? AND student_id = ?
        ORDER BY updated_at DESC, rowid DESC`, classId, user.id)
      return { checks: rows.filter(row => row.question === checkQuestions.get(row.lesson_id)).map(studentCheck) }
    }
    if (method !== 'POST') fail(405, '该请求方式不可用。')
    student(user)
    const input = await body(req)
    const { lessonId, answer, firstAnswer = answer, assessment, expectedRevision } = input
    const question = required(checkQuestions.get(lessonId), '此小节暂无随堂自测。')
    const { prediction, options } = JSON.parse(question)
    if ((input.prediction !== undefined && input.prediction !== prediction) ||
        (input.options !== undefined && JSON.stringify(input.options) !== JSON.stringify(options))) {
      fail(409, '本节预测题已更新，请刷新后重新作答。')
    }
    const followup = input.followup === true
    if (!followup && ![firstAnswer, answer].every(index => Number.isInteger(index) && index >= 0 && index < options.length)) {
      fail(400, '请选择有效的预测选项。')
    }
    if (!['independent', 'retry'].includes(assessment)) fail(400, '请选择本节的自评结果。')
    const evidence = optional(input.evidence, '解释或实验观察', 1200)
    const meetingKey = input.meetingKey ?? ''
    if (input.meetingKey != null && (typeof meetingKey !== 'string' || !/^(?:[1-9]|1[0-6])-[1-4]$/.test(meetingKey))) {
      fail(400, '课时编号无效。')
    }
    return transaction(db, () => {
      let meetingTitle = null
      let recall
      if (meetingKey) {
        const [week, slot] = meetingKey.split('-').map(Number)
        const published = get('SELECT published FROM semester_plans WHERE class_id = ?', classId)?.published
        const meeting = published && JSON.parse(published).weeks[week - 1].meetings[slot - 1]
        if (!meeting?.lessonIds.includes(lessonId)) fail(409, '该课节不在当前发布的课时中，请刷新教学计划。')
        meetingTitle = meeting.title
        const same = slot => slot.lessonIds.join('|') === meeting.lessonIds.join('|')
        recall = (studyPlan.meetings.find(m => m.week === week && m.number === slot && same(m))
          ?? studyPlan.meetings.find(same))?.recall
      }
      const key = [classId, user.id, lessonId, meetingKey, hashToken(question)]
      const read = () => get(`SELECT * FROM lesson_checks WHERE class_id = ? AND student_id = ?
        AND lesson_id = ? AND meeting_key = ? AND question_key = ?`, ...key)
      const previous = read()
      if (expectedRevision !== undefined && expectedRevision !== (previous?.revision ?? null)) {
        fail(409, '这次自测已在别处更新，请刷新后核对。')
      }
      const at = clock()
      if (followup) {
        if (!previous || previous.revision !== expectedRevision || !recall || recall.question !== input.question) {
          fail(409, '本次复测未匹配到已分享的导学或课表已更新，请刷新后核对。')
        }
        const result = {question: recall.question, evidence, assessment, updatedAt:at}
        run(`UPDATE lesson_checks SET followup = ?, updated_at = ?, revision = ?
          WHERE class_id = ? AND student_id = ? AND lesson_id = ? AND meeting_key = ? AND question_key = ?`,
        JSON.stringify(result), at, ident(), ...key)
        return {check:studentCheck(read())}
      }
      run(`INSERT INTO lesson_checks (class_id, student_id, lesson_id, meeting_key, question_key,
        meeting_title, question, first_answer, answer, assessment, evidence, created_at, updated_at, revision)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(class_id, student_id, lesson_id, meeting_key, question_key) DO UPDATE SET
        answer = excluded.answer, assessment = excluded.assessment, evidence = excluded.evidence,
        updated_at = excluded.updated_at, revision = excluded.revision`,
      ...key, meetingTitle, question, firstAnswer, answer, assessment, evidence, at, at, ident())
      return { check: studentCheck(read()) }
    })
  }

  function roster(classId) {
    return all(`SELECT u.id, u.username, u.name FROM enrollments e JOIN users u ON u.id = e.user_id
      WHERE e.class_id = ? ORDER BY u.username`, classId)
  }

  function assignments(classId) {
    return all('SELECT * FROM assignments WHERE class_id = ? ORDER BY created_at DESC, rowid DESC', classId)
  }

  const includesLesson = `(a.lesson_id = ? OR EXISTS (
    SELECT 1 FROM assignment_lessons m WHERE m.assignment_id = a.id AND m.lesson_id = ?
  ))`

  function assignmentSections(row) {
    const members = all('SELECT lesson_id FROM assignment_lessons WHERE assignment_id = ? ORDER BY position', row.id)
    const ids = members.length ? members.map(member => member.lesson_id) : [row.lesson_id]
    return ids.map(id => lessons.get(id)).filter(Boolean).map(({ id, title, chapter }) => ({ id, title, chapter }))
  }

  function assignmentSummary(row, at = clock(), sections = assignmentSections(row)) {
    const items = JSON.parse(row.items)
    const lesson = sections[0]
    const suffix = lesson ? sectionAssignmentSuffix(lesson, row.title) : row.title
    const batchNumber = row.practice ? null : row.batch_number
    const batchLabel = batchNumber == null ? null : `第 ${batchNumber} 次作业`
    const batchTitle = batchLabel && suffix && suffix !== '课后作业' && suffix !== '作业' ? batchLabel + ' · ' + suffix : batchLabel
    return {
      id: row.id, title: lesson ? sectionAssignmentTitle(lesson, row.title) : row.title,
      chapter: row.chapter, dueAt: row.due_at, createdAt: row.created_at,
      totalPoints: points(items), itemCount: items.length,
      lessonId: lesson?.id ?? null, lessonTitle: lesson?.title ?? null, practice: Boolean(row.practice), archived: !lesson,
      batchNumber, batchTitle, sections,
      releaseAt: row.release_at, allowLate: Boolean(row.allow_late), lateUntil: row.late_until, phase: lesson ? assignmentPhase(row, at) : 'closed',
    }
  }

  function assignmentStatus(row, user, at, sections) {
    const summary = assignmentSummary(row, at, sections)
    if (user.role === 'teacher') {
      const counts = get(`SELECT count(*) AS submitted, count(grade) AS graded, coalesce(sum(late), 0) AS late_count
        FROM submissions WHERE assignment_id = ?`, row.id)
      return { ...summary, submissionCount: counts.submitted, gradedCount: counts.graded, lateCount: counts.late_count }
    }
    const submission = get('SELECT grade, late FROM submissions WHERE assignment_id = ? AND student_id = ?', row.id, user.id)
    return { ...summary, myStatus: submission?.grade ? 'graded' : submission ? 'submitted' : 'pending', myLate: Boolean(submission?.late) }
  }

  function assignmentList(rows, user, at) {
    const isTeacher = user.role === 'teacher'
    return rows.flatMap(row => {
      const sections = assignmentSections(row)
      if (!isTeacher && sections.length && assignmentPhase(row, at) === 'scheduled') return []
      const assignment = assignmentStatus(row, user, at, sections)
      if (assignment.archived && !isTeacher && assignment.myStatus === 'pending') return []
      if (!assignment.archived && assignment.practice &&
          (isTeacher ? assignment.submissionCount === 0 : assignment.myStatus === 'pending')) return []
      return [assignment]
    })
  }

  function visibleItem(item) {
    const { id, prompt, points, source, problemRef, lessonId } = item
    return { id, prompt, points, source, responseMode: questionResponse(item).kind,
      ...(problemRef && { problemRef }), ...(lessonId && { lessonId }) }
  }

  function mediaView(media, path) {
    return media.map(({ id, alt }) => ({ id, alt, url: `${path}/${encodeURIComponent(id)}` }))
  }

  function solutionView(solution, figure, path) {
    return { solution, ...(figure && { solutionFigure: mediaView([figure], path)[0] }) }
  }

  // Keep the worked diagram out of question media. Edits to either the
  // question or its key can change what the drawing is meant to show.
  function assignedFigure(item, solution) {
    const original = bankIndex.get(item.bankExerciseId)
    if (original?.solutionFigure && solution && solution === answersByBankId.get(original.id) &&
        original.prompt.trim() === item.prompt.trim() && sameFigures(original, item)) return original.solutionFigure
  }

  function findLesson(value) {
    return required(lessons.get(value), '没有找到这个课节的作业。')
  }

  // Older assignments contain the question snapshot, sometimes without the original ID.
  // Respect that snapshot: a changed prompt may have different givens or different subquestions.
  function assignedSolution(item) {
    const prompt = item.prompt.trim()
    const source = bankIndex.get(item.bankExerciseId)
    if (item.solution) {
      // Only refresh a known bank answer for the exact same question. Never
      // mutate a released assignment, a teacher correction or a student receipt.
      const previous = retiredSolutions[item.bankExerciseId]
      if (source && !source.incomplete && !item.teacherSolution && source.prompt.trim() === prompt &&
          sameFigures(source, item) && Array.isArray(previous) && previous.includes(hashToken(item.solution.trim()))) {
        return answersByBankId.get(item.bankExerciseId) || item.solution
      }
      return item.solution
    }
    if (source && source.prompt.trim() !== prompt) return ''
    if (!source && answersByPrompt.has(prompt)) return answersByPrompt.get(prompt)
    const candidates = source ? [source] : (originalsByPrompt.get(prompt) ?? []).filter(candidate =>
      (!item.problemRef || candidate.problemRef === item.problemRef) &&
      (!item.documentId || candidate.documentId === item.documentId))
    if (candidates.length !== 1) return ''
    const [bank] = candidates
    if (bank.incomplete || !sameFigures(bank, item)) return ''
    return answersByBankId.get(bank.id) ?? ''
  }

  function lessonView(lesson, includeTemplate = false) {
    if (!includeTemplate) return { ...lesson, items: [] }
    return { ...lesson, bankExercises: (bankByLesson.get(lesson.id) ?? []).map(bankView), items: lesson.items.map((item, index) => ({
      ...visibleItem(item), solution: answersByPrompt.get(item.prompt.trim()) ?? '',
      templateIndex: index, rubric: item.rubric, documentId: item.documentId, responseMode: item.responseMode,
      originalId: originalsByReference.get(item.documentId + '/' + item.problemRef)?.id,
    })) }
  }

  function bankView(exercise) {
    const path = '/api/classroom/library/bank/media'
    return { ...exercise, ...solutionView(answersByBankId.get(exercise.id) ?? '', exercise.solutionFigure, path),
      lessonTitle: lessons.get(exercise.lessonId)?.title,
      gradingExamples: gradingExamples.get(exercise.id),
      media: mediaView(exercise.media ?? [], path) }
  }

  function insertAssignment({ classId, title, sections, items, timing, at }) {
    const id = ident()
    const [primary] = sections
    const batchNumber = get('SELECT coalesce(max(batch_number), 0) + 1 AS next FROM assignments WHERE class_id = ?', classId).next
    run(`INSERT INTO assignments (id, class_id, title, chapter, due_at, created_at, items, lesson_id, release_at, allow_late, late_until, batch_number)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, id, classId, title, primary.chapter, timing.dueAt, at, JSON.stringify(items),
    primary.id, timing.releaseAt, Number(timing.allowLate), timing.lateUntil, batchNumber)
    const link = db.prepare('INSERT INTO assignment_lessons (assignment_id, lesson_id, position) VALUES (?, ?, ?)')
    sections.forEach(({ id: lessonId }, position) => link.run(id, lessonId, position))
    return { id, batchNumber }
  }

  function submissions(classId, assignmentId, user = null) {
    const params = user ? [assignmentId, user.id] : [assignmentId]
    const condition = user ? 'AND s.student_id = ?' : ''
    const files = all(`SELECT a.id, a.submission_id, a.item_id, a.name, a.mime, length(a.content) AS size
      FROM submission_attachments a JOIN submissions s ON s.id = a.submission_id
      WHERE s.assignment_id = ? ${condition} ORDER BY a.rowid`, ...params)
    const bySubmission = Map.groupBy(files, file => file.submission_id)
    return all(`SELECT s.*, u.name AS student_name, u.username FROM submissions s JOIN users u ON u.id = s.student_id
      WHERE s.assignment_id = ? ${condition} ORDER BY u.username`, ...params).map(row => ({
      id: row.id, studentId: row.student_id, studentName: row.student_name, username: row.username,
      submittedAt: row.submitted_at, answers: JSON.parse(row.answers), grade: row.grade ? JSON.parse(row.grade) : null, late: Boolean(row.late),
      attachments: (bySubmission.get(row.id) ?? []).map(file => ({
        id: file.id, itemId: file.item_id, name: file.name, type: file.mime, size: file.size,
        url: `/api/classroom/classes/${classId}/assignments/${assignmentId}/submissions/${row.id}/attachments/${file.id}`,
      })),
    }))
  }

  function serveSubmissionAttachment(res, assignmentId, submissionId, attachmentId, user) {
    const params = [assignmentId, submissionId, attachmentId]
    const condition = user.role === 'teacher' ? '' : 'AND s.student_id = ?'
    if (condition) params.push(user.id)
    const file = required(get(`SELECT a.name, a.mime, a.content
      FROM submission_attachments a JOIN submissions s ON s.id = a.submission_id
      WHERE s.assignment_id = ? AND s.id = ? AND a.id = ? ${condition}`, ...params), '没有找到该作业附件。')
    const name = encodeURIComponent(file.name).replace(/['()*]/g, c => '%' + c.charCodeAt(0).toString(16).toUpperCase())
    const disposition = file.mime === 'application/pdf' ? 'attachment' : 'inline'
    const extension = attachmentExtensions[file.mime]
    res.writeHead(200, {
      'Content-Type': file.mime,
      'Content-Length': file.content.byteLength,
      'Content-Disposition': `${disposition}; filename="homework-attachment.${extension}"; filename*=UTF-8''${name}`,
      'X-Content-Type-Options': 'nosniff',
      'Cross-Origin-Resource-Policy': 'same-origin',
    })
    res.end(file.content)
    return null
  }

  function getConversation(classId, topicId, studentId) {
    return get('SELECT * FROM conversations WHERE class_id = ? AND topic_id = ? AND student_id = ?', classId, topicId, studentId)
  }

  function publicConversation(row) {
    return row ? { messages: JSON.parse(row.messages), reflection: row.reflection, updatedAt: row.updated_at } : null
  }

  function lookupTopic(classId, id) {
    const row = topicIndex.has(id) ? null : get('SELECT definition FROM custom_topics WHERE id = ? AND class_id = ?', id, classId)
    return required(topicIndex.get(id) ?? (row && JSON.parse(row.definition)), '没有找到该讨论。')
  }

  function classroomTopics(classId) {
    return [...topics, ...all('SELECT definition FROM custom_topics WHERE class_id = ? ORDER BY created_at', classId)
      .map(row => JSON.parse(row.definition))]
  }

  function classTopicList(classId, user) {
    const available = classroomTopics(classId)
    if (user.role === 'teacher') return { topics: available.map(publicTopic), startableSections: [] }
    const byId = new Map(available.map(topic => [topic.id, topic]))
    const history = all(`SELECT c.topic_id FROM conversations c
      WHERE c.class_id = ? AND c.student_id = ? AND ${participated}
      ORDER BY c.updated_at DESC, c.topic_id`, classId, user.id)
    const started = new Set(history.map(row => row.topic_id))
    const sections = new Map()
    for (const { id, chapter, section } of available) {
      if (!started.has(id)) sections.set(chapter + '/' + (section || ''), { chapter, section: section || '' })
    }
    return {
      topics: history.map(row => byId.get(row.topic_id)).filter(Boolean).map(publicTopic),
      startableSections: [...sections.values()],
    }
  }

  async function startTopic(req, classId, user) {
    const input = await body(req)
    const chapter = optional(input.chapter, '章节', 20)
    const section = optional(input.section, '小节', 20)
    if (chapter) chapterId(chapter)
    if (section && !chapterIndex.get(chapter)?.sections?.some(entry => entry.id === section)) fail(400, '请选择有效小节。')
    return transaction(db, () => {
      const available = classroomTopics(classId)
        .filter(topic => (!chapter || topic.chapter === chapter) && (!section || topic.section === section))
      const records = all(`SELECT c.topic_id, ${participated} AS started FROM conversations c
        WHERE c.class_id = ? AND c.student_id = ?`, classId, user.id)
      const byId = new Map(records.map(row => [row.topic_id, row]))
      const topic = required(
        available.find(candidate => byId.has(candidate.id) && !byId.get(candidate.id).started) ??
        available.find(candidate => !byId.has(candidate.id)),
        '此处暂无可开始的新讨论。',
      )
      if (!byId.has(topic.id)) {
        run(`INSERT INTO conversations (class_id, topic_id, student_id, messages, signals, updated_at, version)
          VALUES (?, ?, ?, '[]', '[]', ?, 0)`, classId, topic.id, user.id, now())
      }
      return { topic: publicTopic(topic), conversation: publicConversation(getConversation(classId, topic.id, user.id)) }
    })
  }

  async function publishTopic(req, classId) {
    const input = await body(req)
    const chapter = chapterId(input.chapter)
    const section = optional(input.section, '小节', 20)
    if (section && !chapterIndex.get(chapter).sections?.some(entry => entry.id === section)) fail(400, '请选择有效小节。')
    if (!Array.isArray(input.scaffold) || input.scaffold.length !== 3) fail(400, '请填写三条引导追问。')
    const scaffold = input.scaffold.map((text, index) => openQuestion(text, `追问 ${index + 1}`))
    if (new Set(scaffold).size !== 3) fail(400, '请填写三条不同的引导追问。')
    const id = ident()
    const signals = input.signal == null ? [] : [{
      id: id + '-review',
      label: field(input.signal.label, '待复核的推理线索', 120),
      question: openQuestion(input.signal.question, '针对该线索的追问'),
      suggestion: field(input.signal.suggestion, '教学调整建议', 600),
      patterns: [],
    }]
    const topic = {
      id, chapter, section: section || 'intro', custom: true, scaffold, signals,
      title: field(input.title, '标题', 150), concept: field(input.concept, '知识点', 150),
      prompt: field(input.prompt, '开放题', 3000), goal: field(input.goal, '教学目标', 1000),
    }
    run('INSERT INTO custom_topics VALUES (?, ?, ?, ?)', id, classId, JSON.stringify(topic), now())
    return { id }
  }

  function conversationSummary(row, { title, chapter }) {
    return {
      topicId: row.topic_id, studentId: row.student_id, studentName: row.student_name,
      username: row.username, title, chapter, updatedAt: row.updated_at,
      hasReflection: Boolean(row.has_reflection), studentTurnCount: row.student_turn_count,
    }
  }

  function conversationDetail(classId, topicId, studentId) {
    const topic = lookupTopic(classId, topicId)
    const row = required(get(`SELECT c.*, u.name AS student_name, u.username,
      c.reflection IS NOT NULL AS has_reflection, json_array_length(c.messages) / 2 AS student_turn_count
      FROM conversations c JOIN users u ON u.id = c.student_id
      WHERE c.class_id = ? AND c.topic_id = ? AND c.student_id = ? AND ${participated}`, classId, topicId, studentId), '没有找到该对话。')
    const matched = new Set(JSON.parse(row.signals))
    return { ...conversationSummary(row, topic), ...publicConversation(row), signals: topic.signals.filter(signal => matched.has(signal.id)).map(signal => signal.label) }
  }

  function analytics(classId) {
    const at = clock()
    const list = all(`SELECT c.topic_id, c.student_id, c.updated_at, c.signals, u.name AS student_name, u.username,
      c.reflection IS NOT NULL AS has_reflection, json_array_length(c.messages) / 2 AS student_turn_count
      FROM conversations c JOIN users u ON u.id = c.student_id
      WHERE c.class_id = ? AND ${participated} ORDER BY c.updated_at DESC`, classId)
    const byTopic = Map.groupBy(list, row => row.topic_id)
    const availableTopics = classroomTopics(classId)
    const availableTopicsById = new Map(availableTopics.map(topic => [topic.id, topic]))
    const assignmentReports = assignments(classId).map(row => {
      const graded = all('SELECT grade FROM submissions WHERE assignment_id = ? AND grade IS NOT NULL', row.id)
        .map(match => JSON.parse(match.grade))
      const summary = assignmentSummary(row, at)
      return {
        ...summary,
        ...get('SELECT count(*) AS submitted, coalesce(sum(late), 0) AS lateCount FROM submissions WHERE assignment_id = ?', row.id),
        graded: graded.length, average: average(graded.map(grade => grade.total)),
        items: JSON.parse(row.items).map(item => ({
          id: item.id, prompt: item.prompt, points: item.points, lessonId: item.lessonId ?? summary.lessonId,
          responseMode: questionResponse(item).kind,
          average: average(graded.map(grade => grade.items.find(g => g.itemId === item.id).score)),
        })),
      }
    }).filter(assignment => !assignment.practice || assignment.submitted > 0)
    return {
      studentCount: roster(classId).length, serverTime: at,
      assignments: assignmentReports.filter(assignment => !assignment.archived),
      archivedAssignments: assignmentReports.filter(assignment => assignment.archived),
      topics: availableTopics.map(topic => {
        const entries = byTopic.get(topic.id) ?? []
        const signals = topic.signals.map(signal => ({
          label: signal.label, suggestion: signal.suggestion,
          count: entries.filter(row => JSON.parse(row.signals).includes(signal.id)).length,
        }))
        return {
          ...publicTopic(topic), participants: entries.length, reflections: entries.filter(row => row.has_reflection).length,
          turns: entries.reduce((total, row) => total + row.student_turn_count, 0),
          signals,
        }
      }),
      conversations: list.filter(row => availableTopicsById.has(row.topic_id)).map(row => conversationSummary(row, availableTopicsById.get(row.topic_id))),
    }
  }

  async function serveDocument(res, id) {
    const doc = required(documents.get(id))
    const file = basename(doc.file)
    if (doc.file !== file || !file.endsWith('.docx')) fail(404, '没有找到该扫描资料。')
    let path
    let stat
    try {
      const root = realpathSync(scanRoot)
      path = realpathSync(resolve(root, file))
      stat = statSync(path)
      if (dirname(path) !== root || !stat.isFile()) throw new Error()
    } catch {
      fail(404, '服务器上没有找到原始扫描资料。')
    }
    res.writeHead(200, {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'Content-Disposition': "attachment; filename*=UTF-8''" + encodeURIComponent(file),
      'Content-Length': stat.size,
    })
    createReadStream(path).on('error', error => res.destroy(error)).pipe(res)
  }

  function serveExerciseImage(res, id) {
    const extension = extname(id)
    let type = exerciseImageTypes[extension.toLowerCase()]
    if (!type || !/^[a-z0-9][a-z0-9._-]*$/i.test(id)) fail(404, '没有找到该题图。')
    let path, stat
    try {
      const root = realpathSync(bankMediaRoot)
      // Saved assignments keep their original image IDs. Prefer the generated drawing at the same URL.
      const drawing = resolve(root, id.slice(0, -extension.length) + '.svg')
      const hasDrawing = statSync(drawing, { throwIfNoEntry: false })?.isFile()
      path = realpathSync(hasDrawing ? drawing : resolve(root, id))
      stat = statSync(path)
      if (dirname(path) !== root || !stat.isFile()) throw new Error()
      if (hasDrawing) type = 'image/svg+xml'
    } catch {
      fail(404, '服务器上没有找到该题图。')
    }
    res.writeHead(200, { 'Content-Type': type, 'Content-Length': stat.size,
      ...(type === 'image/svg+xml' && { 'Content-Security-Policy': "default-src 'none'; sandbox" }) })
    createReadStream(path).on('error', error => res.destroy(error)).pipe(res)
    return null
  }

  async function route(req, res, method, parts) {
    const token = sessionToken(req)
    const tokenHash = token && hashToken(token)
    const user = tokenHash && get(`SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id
      WHERE s.token_hash = ? AND s.expires_at > ?`, tokenHash, now())

    if (parts.length === 1 && parts[0] === 'session' && method === 'GET') {
      return { user: publicUser(user) || null, aiEnabled: tutor.enabled }
    }
    if (parts.length === 2 && parts[0] === 'lessons' && method === 'GET') {
      return { lesson: lessonView(findLesson(parts[1])) }
    }
    if (parts.length === 1 && parts[0] === 'login' && method === 'POST') {
      const input = await body(req)
      const login = username(input.username)
      const secret = password(input.password, 1)
      const limiterKey = checkLoginLimit('account:' + login, 12)
      checkLoginLimit('address:' + req.socket.remoteAddress, 500)
      const row = get('SELECT * FROM users WHERE username = ?', login)
      if (!(await checkPassword(secret, row?.password ?? authFallback)) || !row) fail(401, '账号或密码有误。')
      attempts.delete(limiterKey)
      transaction(db, () => {
        if (get('SELECT password FROM users WHERE id = ?', row.id)?.password !== row.password) fail(401, '账号或密码有误。')
        if (tokenHash) run('DELETE FROM sessions WHERE token_hash = ?', tokenHash)
        openSession(res, row.id)
      })
      return { user: publicUser(row), aiEnabled: tutor.enabled }
    }
    if (parts.length === 1 && parts[0] === 'logout' && method === 'POST') {
      if (tokenHash) run('DELETE FROM sessions WHERE token_hash = ?', tokenHash)
      setCookie(res)
      return {}
    }
    if (!user) fail(401, '请先登录。')
    if (parts.length === 1 && parts[0] === 'password' && method === 'POST') {
      const input = await body(req)
      const current = password(input.currentPassword, 1)
      const next = password(input.newPassword)
      if (current === next) fail(400, '请选择不同的新密码。')
      if (!(await checkPassword(current, user.password))) fail(400, '当前密码有误。')
      const encoded = await passwordHash(next)
      transaction(db, () => {
        if (!run('UPDATE users SET password = ?, temporary = 0 WHERE id = ? AND password = ?', encoded, user.id, user.password).changes) {
          fail(409, '账号密码已经变化，请重新登录。')
        }
        run('DELETE FROM sessions WHERE user_id = ?', user.id)
        openSession(res, user.id)
      })
      return { user: publicUser({ ...user, temporary: 0 }), aiEnabled: tutor.enabled }
    }
    if (user.temporary) fail(403, '请先修改临时密码。')
    if (parts.length === 1 && parts[0] === 'lessons' && method === 'GET') {
      teacher(user)
      return { lessons: [...lessons.values()].map(({ id, title, chapter, items }) => ({
        id, title, chapter, itemCount: items.length, bankCount: bankByLesson.get(id)?.length ?? 0,
      })) }
    }
    if (parts.length === 1 && parts[0] === 'chapters' && method === 'GET') return { chapters, additionalAssignmentGroups }
    if (parts[0] === 'library' && method === 'GET') {
      teacher(user)
      if (parts.length === 1) {
        return {
          exercises: library.exercises.map(item => ({ ...item, solution: answersByPrompt.get(item.prompt.trim()) ?? '' })),
          documents: library.documents.map(({ id, chapter, title }) => ({ id, chapter, title, url: `/api/classroom/library/documents/${id}` })),
          exerciseChapters: [...bankByChapter].map(([chapter, exercises]) => ({ chapter, count: exercises.length })),
        }
      }
      if (parts.length === 3 && parts[1] === 'bank') {
        const chapter = chapterId(parts[2])
        return { exercises: (bankByChapter.get(chapter) ?? []).map(bankView) }
      }
      if (parts.length === 4 && parts[1] === 'bank' && parts[2] === 'media') {
        if (!bankImages.has(parts[3])) fail(404, '没有找到该题图。')
        return serveExerciseImage(res, parts[3])
      }
      if (parts.length === 3 && parts[1] === 'documents') {
        await serveDocument(res, parts[2])
        return null
      }
    }
    if (parts[0] !== 'classes') fail(404, '该功能地址不存在。')
    if (parts.length === 1 && method === 'GET') {
      const owned = user.role === 'teacher'
        ? all('SELECT id, name FROM classrooms WHERE teacher_id = ? ORDER BY name', user.id)
        : all('SELECT c.id, c.name FROM classrooms c JOIN enrollments e ON e.class_id = c.id WHERE e.user_id = ? ORDER BY c.name', user.id)
      return { classes: owned.map(row => ({ ...row, ...(user.role === 'teacher' && { studentCount: roster(row.id).length }) })) }
    }
    if (parts.length === 1 && method === 'POST') {
      teacher(user)
      const name = field((await body(req)).name, '班级名称', 100)
      const id = ident()
      run('INSERT INTO classrooms VALUES (?, ?, ?)', id, user.id, name)
      return { id }
    }
    const classId = parts[1]
    const classroom = authorizeClass(user, classId)
    const isTeacher = user.role === 'teacher'
    if (parts.length === 2 && method === 'GET') {
      const at = clock()
      const records = assignmentList(assignments(classId), user, at)
      return {
        classroom, students: isTeacher ? roster(classId) : [], ...classTopicList(classId, user),
        hasPublishedSemester: Boolean(get('SELECT 1 FROM semester_plans WHERE class_id = ? AND published IS NOT NULL', classId)),
        assignments: records.filter(assignment => !assignment.archived),
        archivedAssignments: records.filter(assignment => assignment.archived), serverTime: at,
        notes: isTeacher ? all(`SELECT id, chapter, text, created_at AS createdAt FROM notes
          WHERE class_id = ? ORDER BY created_at DESC`, classId) : [],
      }
    }
    const section = parts[2]
    if (section === 'semester' && parts.length === 3) return semesterRoute(req, method, classId, user)
    if (section === 'semester' && parts.length === 4 && parts[3] === 'copy') return semesterRoute(req, method, classId, user, true)
    if (section === 'reflections') {
      teacher(user)
      if (parts.length === 3 && method === 'GET') return reflections.list(classId, user.id)
      if (parts.length === 3 && method === 'POST') return reflections.save(classId, user.id, await body(req))
      if (parts.length === 4 && method === 'PUT') return reflections.save(classId, user.id, await body(req), parts[3])
      fail(405, '该请求方式不可用。')
    }
    if (section === 'checks' && parts.length === 3) return checkRoute(req, method, classId, user)
    if (['notebook', 'poll', 'poll-history', 'teaching-plans'].includes(section) && parts.length === 3) {
      return learning(section, req, method, classId, user)
    }
    if (section === 'students') {
      teacher(user)
      if (parts.length === 3 && method === 'POST') {
        const input = await body(req)
        const login = username(input.username)
        if (!input.password && !input.name) {
          const account = required(get("SELECT id FROM users WHERE username = ? AND created_by = ? AND role = 'student'", login, user.id), '没有找到你创建的学生账号。')
          run('INSERT OR IGNORE INTO enrollments VALUES (?, ?)', classId, account.id)
          return { id: account.id }
        }
        const id = ident()
        const name = field(input.name, '学生姓名', 80)
        const encoded = await passwordHash(password(input.password))
        transaction(db, () => {
          if (get('SELECT id FROM users WHERE username = ?', login)) fail(409, '该账号已存在。')
          run("INSERT INTO users VALUES (?, ?, ?, 'student', ?, ?, 1)", id, login, name, encoded, user.id)
          run('INSERT INTO enrollments VALUES (?, ?)', classId, id)
        })
        return { id }
      }
      if (parts.length === 4 && method === 'PATCH') {
        const studentId = parts[3]
        const account = required(get('SELECT u.id FROM users u JOIN enrollments e ON e.user_id = u.id WHERE e.class_id = ? AND u.id = ? AND u.created_by = ?', classId, studentId, user.id))
        const encoded = await passwordHash(password((await body(req)).password))
        transaction(db, () => {
          run('UPDATE users SET password = ?, temporary = 1 WHERE id = ?', encoded, account.id)
          run('DELETE FROM sessions WHERE user_id = ?', account.id)
        })
        return {}
      }
    }
    if (section === 'analytics' && method === 'GET') {
      teacher(user)
      if (parts.length === 3) return analytics(classId)
      if (parts.length === 6 && parts[3] === 'conversations') {
        return { conversation: conversationDetail(classId, parts[4], parts[5]) }
      }
    }
    if (section === 'notes' && parts.length === 3 && method === 'POST') {
      teacher(user)
      const input = await body(req)
      const id = ident()
      run('INSERT INTO notes VALUES (?, ?, ?, ?, ?)', id, classId, chapterId(input.chapter), field(input.text, '教学调整记录', 3000), now())
      return { id }
    }
    if (section === 'assignments') return assignmentRoute(req, res, method, parts, classId, user)
    if (section === 'lessons') return lessonRoute(method, parts, classId, user)
    if (section === 'topics') {
      if (parts.length === 3 && method === 'GET') return { topics: classTopicList(classId, user).topics }
      if (parts.length === 3 && method === 'POST') {
        teacher(user)
        return publishTopic(req, classId)
      }
      if (parts.length === 4 && parts[3] === 'start' && method === 'POST') {
        student(user)
        return startTopic(req, classId, user)
      }
      return topicRoute(req, method, parts, classId, user)
    }
    fail(404, '该功能地址不存在。')
  }

  function lessonRoute(method, parts, classId, user) {
    const lesson = findLesson(parts[3])
    if (parts.length === 4 && method === 'GET') {
      const at = clock()
      const releaseOrder = user.role === 'student' ? 'coalesce(a.release_at, a.created_at) DESC, ' : ''
      const rows = all(`SELECT a.* FROM assignments a WHERE a.class_id = ? AND ${includesLesson}
        ORDER BY a.practice ASC, ${releaseOrder}a.created_at DESC, a.rowid DESC`, classId, lesson.id, lesson.id)
      return { lesson: lessonView(lesson, user.role === 'teacher'), assignments: assignmentList(rows, user, at), serverTime: at }
    }
    fail(404, '该功能地址不存在。')
  }

  async function gradeDraftRoute(req, method, assignmentId, items, user) {
    teacher(user)
    if (method === 'GET') {
      const drafts = all(`SELECT d.submission_id AS submissionId, d.revision, d.grade_revision AS gradeRevision, d.fields
        FROM grade_drafts d JOIN submissions s ON s.id = d.submission_id
        WHERE s.assignment_id = ? AND d.teacher_id = ? ORDER BY s.submitted_at, s.id`, assignmentId, user.id)
      return { drafts: drafts.map(({ fields, ...draft }) => ({ ...draft, values: JSON.parse(fields) })) }
    }
    if (method !== 'PUT') fail(405, '该请求方式不可用。')
    const { actorId, drafts } = await body(req, maxGradeDraftBytes)
    if (actorId !== user.id) fail(409, '账号已切换，请刷新后再保存草稿。')
    if (!Array.isArray(drafts)) fail(400, '请提供要保存的批改草稿。')
    const keys = new Map([['feedback', null]])
    for (const item of items) {
      keys.set('score-' + item.id, item.points)
      keys.set('feedback-' + item.id, null)
    }
    const seen = new Set()
    const changes = drafts.map(draft => {
      const { submissionId, expectedRevision, gradeRevision, values } = draft ?? {}
      if (typeof submissionId !== 'string' || !submissionId || seen.has(submissionId)) fail(400, '请选择有效且不重复的答卷。')
      if (![expectedRevision, gradeRevision].every(v => v === null || typeof v === 'string')) fail(400, '请提供草稿和已发布批改的版本。')
      seen.add(submissionId)
      return { submissionId, expectedRevision, gradeRevision, fields: draftFields(values, keys) }
    })
    // A collision on any paper must leave every draft in this request unchanged.
    return transaction(db, () => {
      const read = db.prepare(`SELECT s.grade, d.revision, d.fields FROM submissions s
        LEFT JOIN grade_drafts d ON d.submission_id = s.id AND d.teacher_id = ?
        WHERE s.id = ? AND s.assignment_id = ?`)
      const save = db.prepare(`INSERT INTO grade_drafts (teacher_id, submission_id, revision, grade_revision, fields)
        VALUES (?, ?, ?, ?, ?) ON CONFLICT(teacher_id, submission_id) DO UPDATE SET
        revision = excluded.revision, grade_revision = excluded.grade_revision, fields = excluded.fields`)
      return { drafts: changes.map(change => {
        const { submissionId, fields } = change
        const row = required(read.get(user.id, submissionId, assignmentId), '没有找到该答卷。')
        const published = gradeRevision(row.grade)
        if (change.gradeRevision !== published || change.expectedRevision !== row.revision) {
          fail(409, '部分答卷的草稿或已发布批改已更新，本次草稿均未保存。请刷新核对。')
        }
        const revision = fields === row.fields ? row.revision : ident()
        if (revision !== row.revision) save.run(user.id, submissionId, revision, published, fields)
        return { submissionId, revision, gradeRevision: published, values: JSON.parse(fields) }
      }) }
    })
  }

  async function assignmentRoute(req, res, method, parts, classId, user) {
    if (parts.length === 3 && method === 'POST') {
      teacher(user)
      const input = await body(req, maxAssignmentBytes)
      const ids = Object.hasOwn(input, 'lessonIds') ? input.lessonIds : [input.lessonId]
      if (!Array.isArray(ids) || !ids.length || ids.length > 20 || ids.some(id => typeof id !== 'string' || !id) ||
          new Set(ids).size !== ids.length) fail(400, '请选择至少一个课节，每个课节只可选择一次。')
      if (input.lessonId && input.lessonId !== ids[0]) fail(400, '首个课节与所选课节不一致。')
      const sections = ids.map(findLesson)
      const [primary] = sections
      const sectionById = new Map(sections.map(lesson => [lesson.id, lesson]))
      if (!Array.isArray(input.items) || !input.items.length || input.items.length > 20) fail(400, '每份作业须包含 1–20 道题。')
      const selectedBankIds = new Set()
      const coveredSections = new Set()
      const items = input.items.map(item => {
        const lessonId = item?.lessonId ?? (sections.length === 1 ? primary.id : null)
        const lesson = sectionById.get(lessonId)
        if (!lesson) fail(400, '每道题须归入本次作业选择的一个课节。')
        coveredSections.add(lessonId)
        const template = item?.templateIndex == null ? null : lesson.items[item.templateIndex]
        const exercise = item?.exerciseId ? sourceIndex.get(item.exerciseId) : null
        const bank = item?.bankExerciseId ? bankIndex.get(item.bankExerciseId) : null
        if (item?.exerciseId && (!exercise || exercise.chapter !== lesson.chapter)) fail(400, '请选择与本节同章的题库题目。')
        if (item?.bankExerciseId) {
          if (!bank || bank.lessonId !== lesson.id || item.exerciseId || item.templateIndex != null) fail(400, '请选择归入本小节的教材习题。')
          if (selectedBankIds.has(bank.id)) fail(400, '一份作业不能重复选择同一道原始习题。')
          selectedBankIds.add(bank.id)
        }
        if (item?.templateIndex != null && (!Number.isInteger(item.templateIndex) || !template || exercise)) fail(400, '该课节题目已不可用。')
        const original = bank ?? template ?? exercise
        let prompt = field(item?.prompt, '题目', 3000)
        if (bank?.incomplete) {
          const supplement = field(item.supplement, '补充条件', 800)
          const words = supplement.match(/[\p{L}\p{N}]/gu)?.join('') ?? ''
          if (words.length < 4 || new Set(words).size < 3 || bank.prompt.includes(supplement)) {
            fail(400, '请写明新增条件或用文字补充图中的信息。')
          }
          prompt = field('补充条件：' + supplement + '\n\n' + prompt, '完整题目', 3000)
        }
        const identical = original?.prompt.trim() === prompt
        // Older teacher clients send the unchanged section template without a source index.
        const sourcePrompt = original?.prompt ?? lesson.items.find(candidate => candidate.prompt.trim() === prompt)?.prompt
        const referenceSolution = bank ? answersByBankId.get(bank.id) : answersByPrompt.get(sourcePrompt?.trim())
        const suppliedSolution = optional(item.solution, '参考答案与解析', maxSolutionLength)
        const adjusted = original && !identical
        if (adjusted && suppliedSolution && suppliedSolution === referenceSolution) {
          fail(400, '题目条件已调整，请更新对应的参考答案与解析。')
        }
        const solution = suppliedSolution || (!adjusted && referenceSolution)
        if (!solution) fail(400, '请为每道题填写与当前题干对应的参考答案与解析。')
        const problemRef = bank?.problemRef ?? (identical ? template?.problemRef : null)
        const responseMode = responseModeOverride(item.responseMode, { prompt, problemRef, media: bank?.media })
        return {
          id: ident(), lessonId, prompt, solution, points: numeric(item?.points, 100, 0.01),
          rubric: optional(item?.rubric, '评分参考', 3000),
          source: original ? original.source + (identical ? '' : '（教师调整）') : null,
          ...(responseMode && { responseMode }),
          ...(bank && suppliedSolution && { teacherSolution: true }),
          ...(problemRef && { problemRef }),
          ...(bank && { bankExerciseId: bank.id, media: bank.media ?? [] }),
        }
      })
      if (coveredSections.size !== sections.length) fail(400, '每个所选课节至少保留一道题。')
      const title = optional(input.title, '作业名称', 150)
      return transaction(db, () => {
        for (const lesson of sections) {
          if (get(`SELECT a.id FROM assignments a WHERE a.class_id = ? AND a.practice = 0 AND ${includesLesson} LIMIT 1`,
            classId, lesson.id, lesson.id)) {
            fail(409, sections.length === 1 ? '本班本节已经布置过作业，请打开已有作业。'
              : `本班的「${lesson.title}」已经布置过作业，请打开已有作业。`)
          }
        }
        const at = clock()
        return insertAssignment({ classId, title: sectionAssignmentTitle(primary, title), sections,
          items, timing: assignmentTiming(input, at), at })
      })
    }
    const readAssignment = () => required(get('SELECT * FROM assignments WHERE id = ? AND class_id = ?', parts[3], classId), '没有找到该作业。')
    const row = readAssignment()
    const at = clock()
    const isTeacher = user.role === 'teacher'
    const sections = assignmentSections(row)
    const archived = !sections.length
    const needsReceipt = archived || row.practice
    if (!isTeacher && (needsReceipt
      ? !get('SELECT 1 FROM submissions WHERE assignment_id = ? AND student_id = ?', row.id, user.id)
      : assignmentPhase(row, at) === 'scheduled')) {
      fail(404, '没有找到该作业。')
    }
    if (parts.length === 5 && parts[4] === 'timing' && method === 'PATCH') {
      teacher(user)
      const input = await body(req)
      return transaction(db, () => {
        const current = readAssignment()
        if (needsReceipt) fail(409, '历史归档的作业时间不可修改。')
        const updatedAt = clock()
        const timing = assignmentTiming(input, updatedAt, current)
        run('UPDATE assignments SET release_at = ?, due_at = ?, allow_late = ?, late_until = ? WHERE id = ?',
          timing.releaseAt, timing.dueAt, Number(timing.allowLate), timing.lateUntil, current.id)
        return { assignment: assignmentSummary(readAssignment(), updatedAt), serverTime: updatedAt }
      })
    }
    const items = JSON.parse(row.items).map(item => item.lessonId || archived ? item : { ...item, lessonId: sections[0].id })
    if (parts.length === 5 && parts[4] === 'grade-drafts') return gradeDraftRoute(req, method, row.id, items, user)
    if (parts.length === 5 && parts[4] === 'solutions' && method === 'PATCH') {
      teacher(user)
      const input = await body(req, maxAssignmentBytes)
      if (!Array.isArray(input.items) || !input.items.length || input.items.length > items.length) fail(400, '请选择要更新解析的题目。')
      return transaction(db, () => {
        const saved = JSON.parse(readAssignment().items)
        const changes = new Map()
        for (const change of input.items) {
          const item = saved.find(candidate => candidate.id === change?.id)
          if (!item || changes.has(item.id)) fail(400, '解析须与本次作业中的一道题对应。')
          if (typeof change.previousSolution !== 'string') fail(400, '请提供原解析以核对更新。')
          const solution = field(change.solution, '参考答案与解析', maxSolutionLength)
          const previous = assignedSolution(item)
          if (previous !== change.previousSolution && previous !== solution) fail(409, '解析已更新，请刷新核对后再保存。')
          changes.set(item.id, solution)
        }
        for (const item of saved) if (changes.has(item.id)) {
          item.solution = changes.get(item.id)
          item.teacherSolution = true
        }
        run('UPDATE assignments SET items = ? WHERE id = ? AND class_id = ?', JSON.stringify(saved), row.id, classId)
        return { updated: true }
      })
    }
    if (parts.length === 6 && parts[4] === 'media' && method === 'GET') {
      if (!items.some(item => item.media?.some(image => image.id === parts[5]))) {
        const mayRead = isTeacher || get('SELECT 1 FROM submissions WHERE assignment_id = ? AND student_id = ?', row.id, user.id)
        if (!mayRead || !items.some(item => assignedFigure(item, assignedSolution(item))?.id === parts[5])) {
          fail(404, '没有找到该题图。')
        }
      }
      return serveExerciseImage(res, parts[5])
    }
    if (parts.length === 8 && parts[4] === 'submissions' && parts[6] === 'attachments' && method === 'GET') {
      return serveSubmissionAttachment(res, row.id, parts[5], parts[7], user)
    }
    if (parts.length === 4 && method === 'GET') {
      const mediaPath = `/api/classroom/classes/${classId}/assignments/${row.id}/media`
      const summary = assignmentStatus(row, user, at, sections)
      const showSolutions = isTeacher || summary.myStatus === 'submitted' || summary.myStatus === 'graded'
      const reference = item => {
        const solution = assignedSolution(item)
        return solutionView(solution, assignedFigure(item, solution), mediaPath)
      }
      return {
        assignment: { ...summary, items: items.map(item => ({
          ...(isTeacher ? { ...item, responseMode: questionResponse(item).kind } : visibleItem(item)),
          ...(showSolutions && reference(item)),
          ...(item.media?.length && { media: mediaView(item.media, mediaPath) }),
        })) },
        submissions: submissions(classId, row.id, isTeacher ? null : user), serverTime: at,
      }
    }
    if (parts.length === 5 && parts[4] === 'submit' && method === 'POST') {
      student(user)
      const { input, attachments } = await readSubmission(req, items)
      const answers = attachments.length && (input.answers == null || (Array.isArray(input.answers) && !input.answers.length))
        ? items.map(item => ({ itemId: item.id, text: '' }))
        : byItem(input.answers, items, assignmentAnswer)
      if (!attachments.length && !answers.some(answer => answer.text)) fail(400, '至少填写一道题或添加一个附件再提交。')
      return transaction(db, () => {
        const current = readAssignment()
        const timestamp = clock()
        const phase = assignmentPhase(current, timestamp)
        if (phase === 'scheduled') fail(404, '没有找到该作业。')
        if (phase === 'closed' || needsReceipt) fail(409, '该作业已停止收集。')
        const id = ident()
        const late = phase === 'late'
        if (!run(`INSERT INTO submissions (id, assignment_id, student_id, answers, submitted_at, late)
          VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT (assignment_id, student_id) DO NOTHING`,
        id, row.id, user.id, JSON.stringify(answers), timestamp, Number(late)).changes) fail(409, '该作业已经提交。')
        for (const file of attachments) {
          run('INSERT INTO submission_attachments (id, submission_id, item_id, name, mime, content) VALUES (?, ?, ?, ?, ?, ?)',
            ident(), id, file.itemId, file.name, file.type, file.content)
        }
        return { id, late }
      })
    }
    if (parts.length === 7 && parts[4] === 'submissions' && parts[6] === 'grade' && method === 'PUT') {
      teacher(user)
      const input = await body(req)
      const expectedRevision = input.expectedRevision ?? null
      if (expectedRevision !== null && typeof expectedRevision !== 'string') fail(400, '批改版本格式不正确。')
      const grades = byItem(input.items, items, (item, value) => ({
        itemId: item.id, score: numeric(value.score, item.points), feedback: optional(value.feedback, '逐题评语', 3000),
      }))
      const feedback = optional(input.feedback, '总评', 3000)
      return transaction(db, () => {
        const submission = required(get('SELECT grade FROM submissions WHERE id = ? AND assignment_id = ?', parts[5], row.id), '没有找到该提交。')
        if (expectedRevision !== gradeRevision(submission.grade)) fail(409, '这份批改已更新，请刷新后核对最新评分与评语，再保存。')
        const draft = get('SELECT revision FROM grade_drafts WHERE teacher_id = ? AND submission_id = ?', user.id, parts[5])
        if ((input.expectedDraftRevision ?? null) !== (draft?.revision ?? null)) {
          fail(409, '批改草稿已在其他页面更新，请先核对最新草稿再发布。')
        }
        const grade = { items: grades, feedback, total: points(grades, 'score'), gradedAt: now(), revision: ident() }
        run('UPDATE submissions SET grade = ? WHERE id = ? AND assignment_id = ?', JSON.stringify(grade), parts[5], row.id)
        if (draft) run('DELETE FROM grade_drafts WHERE teacher_id = ? AND submission_id = ?', user.id, parts[5])
        return { grade }
      })
    }
    fail(404, '该功能地址不存在。')
  }

  async function topicRoute(req, method, parts, classId, user) {
    student(user)
    const row = required(getConversation(classId, parts[3] ?? '', user.id), '没有找到该讨论。')
    const topic = lookupTopic(classId, parts[3])
    if (parts.length === 4 && method === 'GET') return { topic: publicTopic(topic), conversation: publicConversation(row) }
    if (parts.length !== 5 || method !== 'POST') fail(404, '该功能地址不存在。')
    const input = await body(req)
    const text = field(input.text, parts[4] === 'reflection' ? '我的结论' : '发言', 3000)
    const key = [classId, topic.id, user.id].join(':')
    if (inProgress.has(key)) fail(409, '上一轮追问正在生成。')
    if (parts[4] === 'reflection') {
      if (!row.version || JSON.parse(row.messages)[0]?.role !== 'student') fail(409, '请先参与讨论，再提交你的结论。')
      if (!run(`UPDATE conversations SET reflection = ?, updated_at = ?, version = version + 1
        WHERE class_id = ? AND topic_id = ? AND student_id = ? AND version = ?`,
      text, now(), classId, topic.id, user.id, row.version).changes) fail(409, '讨论已更新，请刷新后重试。')
      return { conversation: publicConversation(getConversation(classId, topic.id, user.id)) }
    }
    if (parts[4] !== 'messages') fail(404, '该功能地址不存在。')
    const messages = JSON.parse(row.messages)
    if (input.turnCount !== messages.length) fail(409, '讨论已更新，请刷新后重试。')
    if (messages.length >= maxMessages) fail(409, '本讨论已达到追问上限，你仍可提交或修订个人结论。')
    inProgress.add(key)
    try {
      messages.push({ role: 'student', text, createdAt: now() })
      const reply = await tutor.reply(topic, messages)
      messages.push({ role: 'tutor', text: reply.text, source: reply.source, createdAt: now() })
      const signals = new Set(JSON.parse(row.signals))
      for (const signal of reply.signals) if (topic.signals.some(candidate => candidate.id === signal)) signals.add(signal)
      const updated = now()
      const result = run(`UPDATE conversations SET messages = ?, signals = ?, updated_at = ?, version = version + 1
        WHERE class_id = ? AND topic_id = ? AND student_id = ? AND version = ?`,
      JSON.stringify(messages), JSON.stringify([...signals]), updated, classId, topic.id, user.id, row.version)
      if (!result.changes) fail(409, '讨论已更新，请刷新后重试。')
      return { conversation: publicConversation(getConversation(classId, topic.id, user.id)) }
    } finally {
      inProgress.delete(key)
    }
  }

  return async function handleApi(req, res, pathname) {
    res.setHeader('Cache-Control', 'no-store')
    try {
      const method = req.method
      if (!['GET', 'POST', 'PUT', 'PATCH'].includes(method)) fail(405, '该请求方式不可用。')
      if (method !== 'GET' && req.headers.origin) {
        const expected = publicOrigin ?? `${secureCookies ? 'https' : 'http'}://${req.headers.host}`
        if (req.headers.origin !== expected) fail(403, '请从课程网站发起请求。')
      }
      const parts = pathname.slice('/api/classroom'.length).split('/').filter(Boolean)
      const result = await route(req, res, method, parts)
      if (result !== null) sendJson(res, 200, result)
    } catch (error) {
      if (!(error instanceof ApiError)) console.error('Classroom request failed', error.code ?? error.name)
      if (res.headersSent) {
        res.destroy()
      } else {
        sendJson(res, error.status ?? 500, { error: error.status ? error.message : '服务暂时不可用，请稍后重试。' })
      }
    }
  }
}
