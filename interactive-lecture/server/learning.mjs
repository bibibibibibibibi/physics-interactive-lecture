import { ident, transaction } from './store.mjs'
import plans from './teaching-plans.json' with { type: 'json' }

const day = 86400000
const rounds = { first: 1, second: 2 }
const next = { first: 'discuss', discuss: 'second', second: 'closed' }

// The parent router has authenticated the session and checked the class membership.
export function createLearningRoutes({ db, get, run, all, clock, fail, body, field, student, teacher, lessons, lessonCards }) {
  const noteFields = `lesson_id AS lessonId, assignment_id AS assignmentId, item_id AS itemId,
    note, status, due_at AS dueAt, updated_at AS updatedAt, revision`

  function saveNote(classId, user, input) {
    student(user)
    const { lessonId, assignmentId = '', itemId = '', status } = input
    if (!lessons.has(lessonId) || !Object.hasOwn(lessonCards, lessonId)) fail(400, '请选择大学物理小节。')
    if (typeof assignmentId !== 'string' || typeof itemId !== 'string' || Boolean(assignmentId) !== Boolean(itemId)) {
      fail(400, '作业和题目须对应。')
    }
    // A correction belongs to a submitted question, never to a future assignment.
    if (assignmentId) {
      const row = get(`SELECT a.items, a.lesson_id FROM assignments a JOIN submissions s ON s.assignment_id=a.id
        WHERE a.class_id=? AND a.id=? AND s.student_id=?`, classId, assignmentId, user.id)
      const item = row && JSON.parse(row.items).find(v => v.id === itemId)
      if (!item || (item.lessonId ?? row.lesson_id) !== lessonId) fail(404, '没有找到可订正的题目。')
    }
    const key = [classId, user.id, lessonId, assignmentId, itemId]
    const where = 'class_id=? AND student_id=? AND lesson_id=? AND assignment_id=? AND item_id=?'
    const read = () => get('SELECT ' + noteFields + ' FROM learning_notes WHERE ' + where, ...key)
    const previous = read()
    if ((input.expectedRevision ?? null) !== (previous?.revision ?? null)) fail(409, '笔记已在其他页面更新，请刷新后核对。')
    const text = field(input.note ?? '', '笔记或订正理由', 2400, assignmentId ? 1 : 0)
    if (!['retry', 'review', 'independent'].includes(status)) fail(400, '请选择复习安排。')
    const at = clock()
    const due = status === 'independent' ? null : new Date(Date.parse(at) + (status === 'retry' ? 1 : 7) * day).toISOString()
    run(`INSERT INTO learning_notes VALUES (?,?,?,?,?,?,?,?,?,?)
      ON CONFLICT(class_id, student_id, lesson_id, assignment_id, item_id)
      DO UPDATE SET note=excluded.note, status=excluded.status, due_at=excluded.due_at,
      updated_at=excluded.updated_at, revision=excluded.revision`, ...key, text, status, due, at, ident())
    return { record:read() }
  }

  function viewPoll(row, user) {
    if (!row) return null
    const { prediction, options, correct, feedback } = JSON.parse(row.question)
    const result = { id:row.id, lessonId:row.lesson_id, title:lessons.get(row.lesson_id)?.title,
      meetingKey:row.meeting_key || null, phase:row.phase, startedAt:row.started_at,
      prediction, options }
    if (user.role === 'student') {
      const own = all('SELECT round, choice FROM poll_votes WHERE poll_id=? AND student_id=?', row.id, user.id)
      result.choices = Object.fromEntries(own.map(v => [v.round, v.choice]))
    }
    if (row.phase === 'closed') Object.assign(result, {correct,feedback})
    if (user.role === 'teacher') {
      const counts = [options.map(()=>0), options.map(()=>0)]
      for (const v of all('SELECT round, choice, COUNT(*) AS n FROM poll_votes WHERE poll_id=? GROUP BY round,choice', row.id)) {
        counts[v.round-1][v.choice] = v.n
      }
      result.counts = counts
      if (row.phase === 'closed') result.matched = get(`SELECT COUNT(*) AS n, COUNT(*) FILTER(WHERE a.choice=?) AS before,
        COUNT(*) FILTER(WHERE b.choice=?) AS after
        FROM poll_votes a JOIN poll_votes b ON a.student_id=b.student_id AND a.poll_id=b.poll_id
        WHERE a.poll_id=? AND a.round=1 AND b.round=2`, correct, correct, row.id)
    }
    return result
  }

  function current(classId) {
    return get('SELECT * FROM classroom_polls WHERE class_id=? ORDER BY rowid DESC LIMIT 1', classId)
  }

  function poll(classId, user, input) {
    const row = current(classId)
    const { action, lessonId, meetingKey = null } = input
    const at = clock()
    if (action === 'start') {
      teacher(user)
      if (row && row.phase !== 'closed') fail(409,'本班已有进行中的投票，请先结束。')
      if (!lessons.has(lessonId) || !Object.hasOwn(lessonCards, lessonId)) fail(400,'本节没有预测题。')
      if (meetingKey !== null) {
        if (typeof meetingKey !== 'string' || !/^(?:[1-9]|1[0-6])-[1-4]$/.test(meetingKey)) fail(400,'课次无效。')
        const [week, slot] = meetingKey.split('-').map(Number)
        const schedule = get('SELECT published FROM semester_plans WHERE class_id=?', classId)?.published
        if (!schedule || !JSON.parse(schedule).weeks[week-1].meetings[slot-1].lessonIds.includes(lessonId)) {
          fail(409,'本课次不在已发布课表中，请核对后再开始。')
        }
      }
      const {prediction,options,correct,feedback} = lessonCards[lessonId]
      run('INSERT INTO classroom_polls VALUES (?,?,?,?,?,?,?,?)',
        ident(),classId,lessonId,meetingKey ?? '',JSON.stringify({prediction,options,correct,feedback}),'first',at,at)
    } else {
      if (!row || row.id !== input.id || row.phase === 'closed' || row.phase !== input.phase) fail(409,'投票进度已变化，请刷新。')
      if (action === 'vote') {
        student(user)
        const round = rounds[row.phase]
        if (!round) fail(409,'讨论阶段暂不收票。')
        if (!Number.isInteger(input.choice) || !JSON.parse(row.question).options[input.choice]) fail(400,'请选择有效选项。')
        const added = run('INSERT OR IGNORE INTO poll_votes VALUES (?,?,?,?)',row.id,user.id,round,input.choice)
        if (!added.changes) fail(409,'本轮已投票。')
      } else {
        teacher(user)
        if (action !== 'close' && action !== 'advance') fail(400,'未识别的投票操作。')
        run('UPDATE classroom_polls SET phase=?,changed_at=? WHERE id=?',action === 'close' ? 'closed' : next[row.phase],at,row.id)
      }
    }
    return {poll:viewPoll(current(classId),user)}
  }

  return async (section, req, method, classId, user) => {
    if (section === 'teaching-plans' && method === 'GET') {
      teacher(user)
      return {plans}
    }
    if (section === 'poll-history' && method === 'GET') {
      teacher(user)
      const polls = all('SELECT * FROM classroom_polls WHERE class_id=? AND phase=? ORDER BY rowid DESC LIMIT 128',classId,'closed')
      return {polls:polls.map(r=>viewPoll(r,user))}
    }
    if (section === 'notebook') {
      student(user)
      if (method === 'GET') {
        return {now:clock(), notes:all('SELECT ' + noteFields + ' FROM learning_notes WHERE class_id=? AND student_id=? ORDER BY updated_at DESC',classId,user.id)}
      }
    }
    if (section === 'poll' && method === 'GET') return {poll:viewPoll(current(classId),user)}
    if (method !== 'POST' || !['notebook','poll'].includes(section)) fail(405,'该请求方式不可用。')
    const input = await body(req)
    if (!input || typeof input !== 'object') fail(400,'请核对提交内容。')
    if (input.actorId !== user.id) fail(409,'账号已切换，请刷新。')
    return transaction(db, () => section === 'notebook' ? saveNote(classId,user,input) : poll(classId,user,input))
  }
}
