/* ============================================================
 * tools/lms_admin_e2e.js — 教师工作台管理功能验证（一次性巡检脚本）
 * 覆盖：学生列表/改资料/重置密码（并用新密码真实登录）、
 *       提交管理（调分留痕/删除）、数据库快照下载、四个 tab 真实渲染。
 * 运行：node server.js --port 7200 & 然后 node tools/lms_admin_e2e.js
 * ============================================================ */
'use strict';
const { chromium } = require('playwright');

const BASE = process.env.LMS_BASE || 'http://localhost:7200';
const TEACHER_PWD = process.env.LMS_TEACHER_PASSWORD || 'phys-teacher-2026';
let failed = 0;
function check(name, ok, detail) {
  if (!ok) failed++;
  console.log((ok ? '  ✓ ' : '  ✗ ') + name + (detail ? '　—— ' + detail : ''));
}

async function api(token, path, method, payload) {
  const r = await fetch(BASE + path, {
    method: method || 'GET',
    headers: Object.assign(
      { 'Authorization': 'Bearer ' + token },
      payload ? { 'Content-Type': 'application/json' } : {}),
    body: payload ? JSON.stringify(payload) : undefined
  });
  return { status: r.status, json: await r.json().catch(() => null), raw: r };
}

(async () => {
  /* ---- API 层 ---- */
  console.log('\n■ 管理接口（API 层）');
  const login = await api(null, '/api/login', 'POST', { studentId: 'teacher', password: TEACHER_PWD });
  const T = login.json && login.json.token;
  check('教师登录', !!T);

  // 造一个学生 + 一条提交（走正式接口，不用直接写库）
  const sid = 'adm' + Date.now().toString(36);
  await api(null, '/api/register', 'POST', { studentId: sid, name: '管理测试', className: '原班级', password: 'old-pass-1' });
  const sLogin = await api(null, '/api/login', 'POST', { studentId: sid, password: 'old-pass-1' });
  const ST = sLogin.json.token;
  await api(ST, '/api/submissions', 'POST', {
    chapter: 'ch13', unit: 2, batchTitle: '第 2 次课作业', answers: { q0: 'A' }, grading: { q0: { score: 1 } }, score: 1
  });

  const students = await api(T, '/api/students');
  const stu = (students.json.students || []).find(x => x.studentId === sid);
  check('学生列表含新学生且提交数为 1', !!stu && stu.submissions === 1, JSON.stringify(stu));

  await api(T, '/api/admin/update-student', 'POST', { studentId: sid, name: '管理测试·改', className: '新班级' });
  const students2 = await api(T, '/api/students');
  const stu2 = students2.json.students.find(x => x.studentId === sid);
  check('改资料生效', stu2.name === '管理测试·改' && stu2.className === '新班级');

  await api(T, '/api/admin/reset-password', 'POST', { studentId: sid, password: 'new-pass-9' });
  const relogin = await api(null, '/api/login', 'POST', { studentId: sid, password: 'new-pass-9' });
  const oldlogin = await api(null, '/api/login', 'POST', { studentId: sid, password: 'old-pass-1' });
  check('重置密码后新密码可登录、旧密码失效', relogin.status === 200 && oldlogin.status === 401);

  const subs = await api(T, '/api/submissions?chapter=ch13&unit=2');
  const target = subs.json.submissions.find(x => x.studentId === sid);
  check('提交管理可按 学生×章×课次 定位', !!target, target && ('#' + target.id));

  await api(T, '/api/admin/adjust-score', 'POST', { id: target.id, score: 8.5, note: '过程分补偿' });
  const subs2 = await api(T, '/api/submissions?chapter=ch13&unit=2');
  const t2 = subs2.json.submissions.find(x => x.id === target.id);
  const adj = t2.grading._manualAdjusts || [];
  check('调分生效且留痕', t2.score === 8.5 && adj.length === 1 && adj[0].from === 1 && adj[0].to === 8.5,
    JSON.stringify(adj[0] || {}));

  // 学生无权调用管理接口
  const forbid = await api(ST, '/api/admin/adjust-score', 'POST', { id: target.id, score: 0 });
  check('学生调管理接口被拒（403）', forbid.status === 403);

  const del = await api(T, '/api/admin/delete-submission', 'POST', { id: target.id });
  const subs3 = await api(T, '/api/submissions?chapter=ch13&unit=2');
  check('删除提交后不再出现', del.json.ok && !subs3.json.submissions.some(x => x.id === target.id));

  const bk = await fetch(BASE + '/api/backup', { headers: { 'Authorization': 'Bearer ' + T } });
  const buf = Buffer.from(await bk.arrayBuffer());
  check('数据库快照可下载且是 SQLite', bk.status === 200 && buf.slice(0, 15).toString() === 'SQLite format 3',
    buf.length + ' bytes');

  /* ---- UI 层：四个 tab 真实渲染 ---- */
  console.log('\n■ 教师工作台（UI 层）');
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1400, height: 950 } });
  const errs = [];
  page.on('pageerror', e => errs.push(String(e).slice(0, 160)));
  await page.goto(BASE + '/index.html', { waitUntil: 'networkidle' });
  await page.click('.auth-login');
  await page.fill('#auth-l-sid', 'teacher');
  await page.fill('#auth-l-pwd', TEACHER_PWD);
  await page.click('#auth-l-go');
  await page.waitForSelector('.auth-teacher-link', { timeout: 8000 });
  await page.click('.auth-teacher-link');
  await page.waitForSelector('.tch-tabs', { timeout: 8000 });

  await page.waitForSelector('.tch-table', { timeout: 8000 });
  check('成绩册 tab 默认渲染表格', true);

  await page.click('text=👥 学生管理');
  await page.waitForSelector('.tch-table td .tch-op', { timeout: 8000 });
  const stuText = await page.textContent('#tch-root');
  check('学生管理列出学生与操作按钮', stuText.includes(sid) && stuText.includes('重置密码'));

  await page.click('text=🗂 提交管理');
  await page.waitForSelector('.tch-table .tch-op-danger', { timeout: 8000 });
  const tmText = await page.textContent('#tch-root');
  check('提交管理渲染筛选栏与记录', tmText.includes('调分') && tmText.includes('删除'));

  await page.click('text=💾 数据备份');
  await page.waitForSelector('.tch-backup', { timeout: 8000 });
  check('数据备份 tab 渲染说明与下载按钮', true);

  check('页面无 JS 运行时错误', errs.length === 0, errs.join(' | '));
  await browser.close();

  console.log('\n' + (failed ? '✗ 管理端 e2e 有 ' + failed + ' 项未通过' : '✓ 管理端 e2e 全部通过'));
  process.exit(failed ? 1 : 0);
})().catch(e => { console.error('e2e 异常：', e); process.exit(1); });
