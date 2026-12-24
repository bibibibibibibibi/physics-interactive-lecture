import { ident, transaction } from './store.mjs'

// Lesson checks and self-ratings come from the exact class, slot and question.
// Formal work is released per lesson, including inside a multi-lesson assignment.
function releasedWork(db, classId, lessonId, at) {
  const row = db.prepare(`SELECT a.id, a.batch_number, a.items, a.lesson_id FROM assignments a
    LEFT JOIN assignment_lessons m ON m.assignment_id = a.id AND m.lesson_id = ?
    WHERE a.class_id = ? AND a.practice = 0 AND (a.release_at IS NULL OR a.release_at <= ?)
    AND (m.lesson_id IS NOT NULL OR a.lesson_id = ?) ORDER BY a.created_at DESC LIMIT 1`)
    .get(lessonId, classId, at, lessonId)
  if (!row) return null
  const items = JSON.parse(row.items).filter(item => (item.lessonId ?? row.lesson_id) === lessonId)
  const possible = items.reduce((sum, item) => sum + item.points, 0)
  const ids = new Set(items.map(item => item.id))
  const receipts = db.prepare(`SELECT json_extract(grade, '$.items') AS scores
    FROM submissions WHERE assignment_id = ?`).all(row.id)
  let graded = 0
  let points = 0
  for (const { scores } of receipts) {
    if (!scores) continue
    graded++
    for (const item of JSON.parse(scores)) if (ids.has(item.itemId)) points += item.score
  }
  return {
    batchNumber: row.batch_number, submitted: receipts.length, graded,
    averagePercent: graded && possible ? Math.round(100 * points / (graded * possible)) : null,
  }
}

// Only counts are stored. A missing check or follow-up is never interpreted as
// a wrong answer, a request for help or an independently solved problem.
function evidenceReader(db, classId, at) {
  const { studentCount } = db.prepare('SELECT count(*) AS studentCount FROM enrollments WHERE class_id = ?').get(classId)
  const counts = db.prepare(`SELECT count(*) AS participants,
    count(*) FILTER (WHERE first_answer = json_extract(question, '$.correct')) AS firstCorrect,
    count(*) FILTER (WHERE answer = json_extract(question, '$.correct')) AS correct,
    count(*) FILTER (WHERE first_answer != json_extract(question, '$.correct')
      AND answer = json_extract(question, '$.correct')) AS corrected,
    count(*) FILTER (WHERE assessment = 'independent') AS independent,
    count(*) FILTER (WHERE assessment = 'retry') AS retry,
    count(followup) AS followups,
    count(*) FILTER (WHERE json_extract(followup, '$.assessment') = 'independent') AS followupIndependent,
    count(*) FILTER (WHERE json_extract(followup, '$.assessment') = 'retry') AS followupRetry
    FROM lesson_checks WHERE class_id = ? AND lesson_id = ? AND meeting_key = ? AND question_key = ?`)
  const work = new Map()
  return row => {
    const result = counts.get(classId, row.lesson_id, row.meeting_key, row.question_key)
    if (!work.has(row.lesson_id)) work.set(row.lesson_id, releasedWork(db, classId, row.lesson_id, at))
    return { studentCount, ...result, noResponse: studentCount - result.participants, assignment: work.get(row.lesson_id) }
  }
}

function view(row, current) {
  return {
    id: row.id, lessonId: row.lesson_id, title: row.title, chapter: row.chapter,
    meetingKey: row.meeting_key || null, meetingTitle: row.meeting_title,
    misconception: row.misconception, adjustment: row.adjustment, followupPlan: row.followup_plan,
    outcome: row.outcome, advice: row.advice, before: JSON.parse(row.baseline), current,
    createdAt: row.created_at, updatedAt: row.updated_at, revision: row.revision,
  }
}

export function createReflections({ db, clock, lessons, samplePlan, questionKey, field, required, fail }) {
  function list(classId, teacherId) {
    const evidence = evidenceReader(db, classId, clock())
    const rows = db.prepare(`SELECT * FROM lesson_reflections WHERE class_id = ? AND teacher_id = ?
      ORDER BY updated_at DESC, rowid DESC`).all(classId, teacherId)
    // Cross-class reuse is limited to the teacher's deliberately written advice.
    // Never include observations, class statistics, or student submissions.
    const reusable = db.prepare(`SELECT c.id AS classId, c.name AS className,
      r.lesson_id AS lessonId, r.title, r.chapter, r.advice
      FROM lesson_reflections r JOIN classrooms c ON c.id = r.class_id
      WHERE c.teacher_id = ? AND r.teacher_id = ? AND c.id != ? AND r.outcome != '' AND r.advice != ''
      ORDER BY r.updated_at DESC, r.rowid DESC`).all(teacherId, teacherId, classId)
    const sources = db.prepare(`SELECT c.id AS classId, c.name AS className, p.revision,
      p.published IS NOT NULL AS hasPublished FROM classrooms c JOIN semester_plans p ON p.class_id = c.id
      WHERE c.teacher_id = ? AND c.id != ? ORDER BY c.name`).all(teacherId, classId)
      .map(row => ({ ...row, hasPublished: Boolean(row.hasPublished) }))
    return { reflections: rows.map(row => view(row, evidence(row))), reusable, sources }
  }

  function context(classId, input) {
    const lesson = required(lessons.get(input.lessonId), '没有找到这个课节。')
    const meetingKey = input.meetingKey ?? ''
    // Analytics may refer to a previous question or a slot that was later moved.
    if (input.questionKey !== undefined) {
      const record = typeof input.questionKey==='string' && typeof meetingKey==='string' && db.prepare(
        `SELECT meeting_title FROM lesson_checks WHERE class_id=? AND lesson_id=? AND meeting_key=? AND question_key=? LIMIT 1`
      ).get(classId,lesson.id,meetingKey,input.questionKey)
      if (!record) fail(409,'本班未找到这次导学的题目版本，请刷新后核对。')
      return {lesson_id:lesson.id,title:lesson.title,chapter:lesson.chapter,meeting_key:meetingKey,
        meeting_title:record.meeting_title,question_key:input.questionKey}
    }
    let title = null
    if (input.meetingKey != null) {
      if (typeof meetingKey !== 'string' || !/^(?:[1-9]|1[0-6])-[1-4]$/.test(meetingKey)) fail(400, '课时编号无效。')
      const [week, slot] = meetingKey.split('-').map(Number)
      const saved = db.prepare('SELECT published, draft FROM semester_plans WHERE class_id = ?').get(classId)
      const plan = saved ? JSON.parse(saved.published ?? saved.draft) : samplePlan
      const meeting = plan.weeks[week - 1].meetings[slot - 1]
      if (!meeting.lessonIds.includes(lesson.id)) fail(409, '该课节与课表不符，请刷新后核对课次。')
      title = meeting.title
    }
    return { lesson_id: lesson.id, title: lesson.title, chapter: lesson.chapter,
      meeting_key: meetingKey, meeting_title: title, question_key: questionKey(lesson.id) }
  }

  function save(classId, teacherId, input, recordId) {
    return transaction(db, () => {
      const id = recordId ?? ident()
      const read = () => required(db.prepare(`SELECT * FROM lesson_reflections
        WHERE id = ? AND class_id = ? AND teacher_id = ?`).get(id, classId, teacherId), '没有找到该教学记录。')
      const previous = recordId ? read() : null
      if (previous) {
        if (input.expectedRevision !== previous.revision) fail(409, '教学记录已更新，请刷新后核对。')
        if ((Object.hasOwn(input, 'lessonId') && input.lessonId !== previous.lesson_id) ||
            (Object.hasOwn(input, 'meetingKey') && input.meetingKey !== (previous.meeting_key || null))) {
          fail(409, '已有教学记录不能更换课节或课次。')
        }
      }
      const link = previous ?? context(classId, input)
      const text = (key, label, column = key, min = 1) =>
        field(Object.hasOwn(input, key) ? input[key] : (previous?.[column] ?? ''), label, 1200, min)
      const fields = [
        text('misconception', '学生的困惑'), text('adjustment', '教学调整'),
        text('followupPlan', '复测计划', 'followup_plan'), text('outcome', '复测结果', 'outcome', 0),
        text('advice', '下次教学建议', 'advice', 0),
      ]
      const at = clock()
      const current = evidenceReader(db, classId, at)(link)
      if (previous) {
        db.prepare(`UPDATE lesson_reflections SET misconception = ?, adjustment = ?, followup_plan = ?,
          outcome = ?, advice = ?, updated_at = ?, revision = ? WHERE id = ? AND class_id = ? AND teacher_id = ?`)
          .run(...fields, at, ident(), id, classId, teacherId)
      } else {
        db.prepare(`INSERT INTO lesson_reflections (id, class_id, teacher_id, lesson_id, title, chapter, meeting_key,
          meeting_title, question_key, misconception, adjustment, followup_plan, outcome, advice, baseline,
          created_at, updated_at, revision) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
          .run(id, classId, teacherId, link.lesson_id, link.title, link.chapter, link.meeting_key,
            link.meeting_title, link.question_key, ...fields, JSON.stringify(current), at, at, ident())
      }
      return { reflection: view(read(), current) }
    })
  }

  return { list, save }
}
