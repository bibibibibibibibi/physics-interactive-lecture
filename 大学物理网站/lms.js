/* ============================================================
 * lms.js — LMS 后端模块（B+ 方案：Prisma + SQLite）
 * 挂载进 server.js；数据全部按 学生 × 章 × 课次 归档。
 * 接口：
 *   POST /api/register        {studentId, name, className?, password}
 *   POST /api/login           {studentId, password} → {token, user}
 *   POST /api/submissions     (Bearer) {chapter, unit, batchTitle, answers, processImages, grading, score}
 *   GET  /api/submissions?chapter=&unit=   学生看自己的；教师看全部
 *   GET  /api/grades.csv?chapter=          教师导出成绩表
 * 配置：LMS_JWT_SECRET（环境变量或 config.local.json.lmsJwtSecret）；
 *       教师账号首次启动自动播种（学号 teacher，密码取 LMS_TEACHER_PASSWORD
 *       或 config.local.json.lmsTeacherPassword，默认 phys-teacher-2026 并打印警告）。
 * ============================================================ */
'use strict';
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const fs = require('fs');
const path = require('path');

const DB_FILE = path.join(__dirname, 'data', 'lms.db');

const prisma = new PrismaClient();
let SECRET = '';
let ready = null;

function init(conf) {
  SECRET = process.env.LMS_JWT_SECRET || (conf && conf.lmsJwtSecret) ||
    require('crypto').randomBytes(32).toString('hex');
  if (!process.env.LMS_JWT_SECRET && !(conf && conf.lmsJwtSecret)) {
    console.warn('[LMS] 未配置 LMS_JWT_SECRET，已生成随机密钥（重启后所有登录态失效）');
  }
  ready = (async () => {
    const pwd = process.env.LMS_TEACHER_PASSWORD || (conf && conf.lmsTeacherPassword) || 'phys-teacher-2026';
    const t = await prisma.user.findUnique({ where: { studentId: 'teacher' } });
    if (!t) {
      await prisma.user.create({
        data: { studentId: 'teacher', name: '教师', role: 'teacher', passwordHash: bcrypt.hashSync(pwd, 10) }
      });
      console.log('[LMS] 已播种教师账号 studentId=teacher' +
        (pwd === 'phys-teacher-2026' ? '（默认密码 phys-teacher-2026，请尽快用 LMS_TEACHER_PASSWORD 改掉）' : ''));
    }
  })();
  return ready;
}

function send(res, code, obj, extraHeaders) {
  res.writeHead(code, Object.assign({ 'Content-Type': 'application/json; charset=utf-8' }, extraHeaders || {}));
  res.end(typeof obj === 'string' ? obj : JSON.stringify(obj));
  return true;
}

function authUser(req) {
  const h = req.headers.authorization || '';
  const m = h.match(/^Bearer\s+(.+)$/);
  if (!m) return null;
  try { return jwt.verify(m[1], SECRET); } catch (e) { return null; }
}

/* 教师守卫：返回 null 时已向客户端发送错误响应 */
function requireTeacher(req, res) {
  const me = authUser(req);
  if (!me) { send(res, 401, { error: '请先登录' }); return null; }
  if (me.role !== 'teacher') { send(res, 403, { error: '仅教师可操作' }); return null; }
  return me;
}

/* 简易限流：注册/登录每 IP 每分钟 20 次（防公网暴力尝试） */
const buckets = new Map();
function rateOk(req) {
  const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress || '?';
  const now = Date.now();
  let b = buckets.get(ip);
  if (!b || now - b.start > 60000) { b = { start: now, n: 0 }; buckets.set(ip, b); }
  return ++b.n <= 20;
}

/* 返回 true 表示本模块已处理该请求 */
async function handle(req, res, urlPath, body) {
  if (ready) await ready;

  if (req.method === 'POST' && urlPath === '/api/register') {
    if (!rateOk(req)) return send(res, 429, { error: '尝试过于频繁，稍后再试' });
    const { studentId, name, className, password } = body || {};
    if (!/^[\w-]{3,20}$/.test(studentId || '')) return send(res, 400, { error: '学号格式不正确（3-20 位字母数字）' });
    if (!name || String(name).trim().length < 1) return send(res, 400, { error: '请填写姓名' });
    if (!password || String(password).length < 6) return send(res, 400, { error: '密码至少 6 位' });
    const exists = await prisma.user.findUnique({ where: { studentId } });
    if (exists) return send(res, 409, { error: '该学号已注册，请直接登录' });
    const u = await prisma.user.create({
      data: { studentId, name: String(name).trim(), className: className || null,
              passwordHash: bcrypt.hashSync(String(password), 10) }
    });
    const token = jwt.sign({ uid: u.id, sid: u.studentId, role: u.role }, SECRET, { expiresIn: '30d' });
    return send(res, 200, { token, user: { studentId: u.studentId, name: u.name, role: u.role } });
  }

  if (req.method === 'POST' && urlPath === '/api/login') {
    if (!rateOk(req)) return send(res, 429, { error: '尝试过于频繁，稍后再试' });
    const { studentId, password } = body || {};
    const u = await prisma.user.findUnique({ where: { studentId: studentId || '' } });
    if (!u || !bcrypt.compareSync(String(password || ''), u.passwordHash)) {
      return send(res, 401, { error: '学号或密码错误' });
    }
    const token = jwt.sign({ uid: u.id, sid: u.studentId, role: u.role }, SECRET, { expiresIn: '30d' });
    return send(res, 200, { token, user: { studentId: u.studentId, name: u.name, role: u.role } });
  }

  if (req.method === 'POST' && urlPath === '/api/submissions') {
    const me = authUser(req);
    if (!me) return send(res, 401, { error: '请先登录再提交' });
    const { chapter, unit, batchTitle, answers, processImages, grading, score } = body || {};
    if (!/^ch\d{2}$/.test(chapter || '') || !(unit >= 1)) {
      return send(res, 400, { error: '章节或课次参数不正确' });
    }
    const last = await prisma.submission.findFirst({
      where: { userId: me.uid, chapter, unit: Number(unit) },
      orderBy: { version: 'desc' }
    });
    const s = await prisma.submission.create({
      data: {
        userId: me.uid, chapter, unit: Number(unit),
        batchTitle: String(batchTitle || '').slice(0, 120),
        answers: JSON.stringify(answers || {}),
        processImages: JSON.stringify(processImages || []),
        grading: JSON.stringify(grading || {}),
        score: typeof score === 'number' ? score : null,
        version: (last ? last.version : 0) + 1
      }
    });
    return send(res, 200, { ok: true, id: s.id, version: s.version });
  }

  if (req.method === 'GET' && urlPath === '/api/submissions') {
    const me = authUser(req);
    if (!me) return send(res, 401, { error: '请先登录' });
    const q = new URL(req.url, 'http://x').searchParams;
    const where = { chapter: q.get('chapter') || undefined,
                    unit: q.get('unit') ? Number(q.get('unit')) : undefined };
    if (me.role !== 'teacher') where.userId = me.uid;
    const rows = await prisma.submission.findMany({
      where, orderBy: [{ chapter: 'asc' }, { unit: 'asc' }, { createdAt: 'asc' }],
      include: { user: { select: { studentId: true, name: true, className: true } } }
    });
    return send(res, 200, { submissions: rows.map(r => ({
      id: r.id, studentId: r.user.studentId, name: r.user.name, className: r.user.className,
      chapter: r.chapter, unit: r.unit, batchTitle: r.batchTitle,
      score: r.score, version: r.version, createdAt: r.createdAt,
      answers: JSON.parse(r.answers || '{}'),
      processImages: JSON.parse(r.processImages || '[]'),
      grading: JSON.parse(r.grading || '{}')
    })) });
  }

  if (req.method === 'GET' && urlPath === '/api/grades.csv') {
    const me = authUser(req);
    if (!me || me.role !== 'teacher') return send(res, 403, { error: '仅教师可导出' });
    const q = new URL(req.url, 'http://x').searchParams;
    const rows = await prisma.submission.findMany({
      where: { chapter: q.get('chapter') || undefined,
               unit: q.get('unit') ? Number(q.get('unit')) : undefined },
      orderBy: [{ chapter: 'asc' }, { unit: 'asc' }, { createdAt: 'asc' }],
      include: { user: { select: { studentId: true, name: true, className: true } } }
    });
    const esc = v => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
    const csv = '﻿' + ['学号', '姓名', '班级', '章', '第几次课', '批次', '得分', '版本', '提交时间']
      .map(esc).join(',') + '\n' + rows.map(r => [
        r.user.studentId, r.user.name, r.user.className || '', r.chapter,
        '第 ' + r.unit + ' 次课', r.batchTitle, r.score == null ? '' : r.score,
        'v' + r.version, r.createdAt.toISOString()
      ].map(esc).join(',')).join('\n');
    res.writeHead(200, {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="grades.csv"'
    });
    res.end(csv);
    return true;
  }

  /* ================= 教师工作台管理接口 ================= */

  /* 学生列表（含提交数） */
  if (req.method === 'GET' && urlPath === '/api/students') {
    if (!requireTeacher(req, res)) return true;
    const users = await prisma.user.findMany({
      where: { role: 'student' },
      orderBy: { studentId: 'asc' },
      include: { _count: { select: { submissions: true } } }
    });
    return send(res, 200, {
      students: users.map(u => ({
        studentId: u.studentId, name: u.name, className: u.className,
        submissions: u._count.submissions, createdAt: u.createdAt
      }))
    });
  }

  /* 改学生姓名/班级 */
  if (req.method === 'POST' && urlPath === '/api/admin/update-student') {
    if (!requireTeacher(req, res)) return true;
    const { studentId, name, className } = body || {};
    const u = await prisma.user.findUnique({ where: { studentId: studentId || '' } });
    if (!u || u.role !== 'student') return send(res, 404, { error: '学生不存在' });
    if (name != null && String(name).trim().length < 1) return send(res, 400, { error: '姓名不能为空' });
    await prisma.user.update({
      where: { studentId },
      data: {
        name: name != null ? String(name).trim() : undefined,
        className: className != null ? String(className).trim() : undefined
      }
    });
    return send(res, 200, { ok: true });
  }

  /* 重置学生密码 */
  if (req.method === 'POST' && urlPath === '/api/admin/reset-password') {
    if (!requireTeacher(req, res)) return true;
    const { studentId, password } = body || {};
    const u = await prisma.user.findUnique({ where: { studentId: studentId || '' } });
    if (!u || u.role !== 'student') return send(res, 404, { error: '学生不存在' });
    if (!password || String(password).length < 6) return send(res, 400, { error: '新密码至少 6 位' });
    await prisma.user.update({
      where: { studentId },
      data: { passwordHash: bcrypt.hashSync(String(password), 10) }
    });
    return send(res, 200, { ok: true });
  }

  /* 手动调分（痕迹写进 grading._manualAdjusts 数组，不覆盖原判分） */
  if (req.method === 'POST' && urlPath === '/api/admin/adjust-score') {
    if (!requireTeacher(req, res)) return true;
    const { id, score, note } = body || {};
    const s = await prisma.submission.findUnique({ where: { id: Number(id) || 0 } });
    if (!s) return send(res, 404, { error: '提交记录不存在' });
    if (typeof score !== 'number' || !isFinite(score) || score < 0) {
      return send(res, 400, { error: '得分必须是不小于 0 的数字' });
    }
    let grading = {};
    try { grading = JSON.parse(s.grading || '{}'); } catch (e) {}
    (grading._manualAdjusts = grading._manualAdjusts || []).push({
      from: s.score, to: score, note: String(note || '').slice(0, 200),
      at: new Date().toISOString()
    });
    await prisma.submission.update({
      where: { id: s.id },
      data: { score, grading: JSON.stringify(grading) }
    });
    return send(res, 200, { ok: true, adjusts: grading._manualAdjusts.length });
  }

  /* 删除误提交/测试数据 */
  if (req.method === 'POST' && urlPath === '/api/admin/delete-submission') {
    if (!requireTeacher(req, res)) return true;
    const { id } = body || {};
    const s = await prisma.submission.findUnique({ where: { id: Number(id) || 0 } });
    if (!s) return send(res, 404, { error: '提交记录不存在' });
    await prisma.submission.delete({ where: { id: s.id } });
    return send(res, 200, { ok: true, deleted: { id: s.id, chapter: s.chapter, unit: s.unit } });
  }

  /* 数据库快照下载（备份） */
  if (req.method === 'GET' && urlPath === '/api/backup') {
    if (!requireTeacher(req, res)) return true;
    if (!fs.existsSync(DB_FILE)) return send(res, 500, { error: '数据库文件不存在' });
    const day = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    res.writeHead(200, {
      'Content-Type': 'application/octet-stream',
      'Content-Disposition': 'attachment; filename="lms-backup-' + day + '.db"'
    });
    fs.createReadStream(DB_FILE).pipe(res);
    return true;
  }

  /* ================= 学习行为日志（讨论 / 划词问答） ================= */

  /* 上报：sessionKey 幂等——同一会话反复上报只更新不新增 */
  async function upsertLog(model, req, res, body, extraFields) {
    const me = authUser(req);
    if (!me) return send(res, 401, { error: '请先登录' });
    const { sessionKey, chapter, unit, messages } = body || {};
    if (!sessionKey || !/^ch\d{2}$/.test(chapter || '')) {
      return send(res, 400, { error: '参数不正确' });
    }
    const msgs = Array.isArray(messages) ? messages.slice(-60).map(m => ({
      role: m.role === 'assistant' ? 'assistant' : 'user',
      content: String(m.content || '').slice(0, 2000)
    })) : [];
    const data = Object.assign({
      chapter, unit: Number(unit) || 0,
      messages: JSON.stringify(msgs), msgCount: msgs.length
    }, extraFields);
    const row = await model.upsert({
      where: { userId_sessionKey: { userId: me.uid, sessionKey: String(sessionKey).slice(0, 40) } },
      create: Object.assign({ userId: me.uid, sessionKey: String(sessionKey).slice(0, 40) }, data),
      update: data
    });
    return send(res, 200, { ok: true, id: row.id });
  }

  if (req.method === 'POST' && urlPath === '/api/socratic-logs') {
    return upsertLog(prisma.socraticLog, req, res, body, {
      topic: String((body || {}).topic || '').slice(0, 120)
    });
  }
  if (req.method === 'POST' && urlPath === '/api/ask-logs') {
    return upsertLog(prisma.askLog, req, res, body, {
      section: String((body || {}).section || '').slice(0, 40),
      selectedText: String((body || {}).selectedText || '').slice(0, 300)
    });
  }

  /* 查询：学生只看自己，教师看全部（带学生信息与会话全文） */
  async function listLogs(model, req, res) {
    const me = authUser(req);
    if (!me) return send(res, 401, { error: '请先登录' });
    const q = new URL(req.url, 'http://x').searchParams;
    const where = { chapter: q.get('chapter') || undefined,
                    unit: q.get('unit') ? Number(q.get('unit')) : undefined };
    if (me.role !== 'teacher') where.userId = me.uid;
    const rows = await model.findMany({
      where, orderBy: [{ updatedAt: 'desc' }], take: 500,
      include: { user: { select: { studentId: true, name: true, className: true } } }
    });
    return send(res, 200, {
      logs: rows.map(r => ({
        id: r.id, studentId: r.user.studentId, name: r.user.name, className: r.user.className,
        chapter: r.chapter, unit: r.unit, topic: r.topic, section: r.section,
        selectedText: r.selectedText, msgCount: r.msgCount,
        createdAt: r.createdAt, updatedAt: r.updatedAt,
        messages: JSON.parse(r.messages || '[]')
      }))
    });
  }

  if (req.method === 'GET' && urlPath === '/api/socratic-logs') {
    return listLogs(prisma.socraticLog, req, res);
  }
  if (req.method === 'GET' && urlPath === '/api/ask-logs') {
    return listLogs(prisma.askLog, req, res);
  }

  return false;
}

module.exports = { init, handle };
