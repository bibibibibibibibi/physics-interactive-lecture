/* ============================================================
 * tools/lms_workbench_e2e.js — 教师工作台 v3 验证
 * 覆盖：课次级联筛选、作业批改对照（题目原文+作答+参考答案）、
 *       讨论专门后台（话题卡/统计/卡片墙/AI 总结）、划词问答分区。
 * 数据依赖：tools/sim_students.js 已写入的 10 名学生样本。
 * 运行：node server.js --port 7200 & 然后 node tools/lms_workbench_e2e.js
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

(async () => {
  /* API 层：grades.csv 支持课次过滤 */
  const login = await (await fetch(BASE + '/api/login', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ studentId: 'teacher', password: TEACHER_PWD })
  })).json();
  const H = { 'Authorization': 'Bearer ' + login.token };
  const csvAll = await (await fetch(BASE + '/api/grades.csv?chapter=ch07', { headers: H })).text();
  const csvU1 = await (await fetch(BASE + '/api/grades.csv?chapter=ch07&unit=1', { headers: H })).text();
  check('CSV 导出支持精确到课次', csvU1.split('\n').length <= csvAll.split('\n').length && csvU1.includes('第 1 次课'));

  /* UI 层 */
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1500, height: 950 } });
  const errs = [];
  page.on('pageerror', e => errs.push(String(e).slice(0, 160)));
  await page.goto(BASE + '/index.html', { waitUntil: 'networkidle' });
  await page.click('.auth-login');
  await page.fill('#auth-l-sid', 'teacher');
  await page.fill('#auth-l-pwd', TEACHER_PWD);
  await page.click('#auth-l-go');
  await page.waitForSelector('.auth-teacher-link', { timeout: 8000 });
  await page.goto(BASE + '/teacher.html', { waitUntil: 'networkidle' });

  /* 成绩册：课次级联 */
  console.log('\n■ 成绩册（课次级联）');
  await page.waitForSelector('.tf-ch', { timeout: 8000 });
  await page.selectOption('.tf-ch', 'ch07');
  await page.waitForTimeout(400);
  const unitOpts = await page.$$eval('.tf-un option', os => os.map(o => o.textContent));
  check('选中 ch07 后课次下拉出现「第 1 次课」', unitOpts.some(t => t.includes('第 1 次课')), unitOpts.join('/'));
  await page.selectOption('.tf-un', '1');
  await page.waitForTimeout(400);
  const gText = await page.textContent('#tch-root');
  check('按第 1 次课过滤后含仿真学生', gText.includes('20260101') && gText.includes('陈雨桐'));

  /* 作业批改：题目原文 + 作答 + 参考答案对照 */
  console.log('\n■ 作业批改对照');
  await page.click('text=🗂 作业批改');
  await page.waitForSelector('.tch-row-click', { timeout: 8000 });
  await page.locator('.tch-row-click').first().click();
  await page.waitForSelector('.tch-q-q', { timeout: 8000 });
  const detText = await page.textContent('.tch-detail');
  check('明细含题目原文', detText.includes('题目：'), detText.slice(0, 50).replace(/\n/g, ' '));
  check('明细含学生作答', detText.includes('学生作答：'));
  const hasRef = await page.locator('.tch-q-ref').count();
  check('明细含参考答案（核对 AI 批改用）', hasRef > 0, hasRef + ' 处');

  /* 讨论专门后台 */
  console.log('\n■ 🦉 讨论专门后台');
  await page.click('text=🦉 讨论');
  await page.waitForSelector('.tch-topic-card', { timeout: 8000 });
  const topicText = await page.textContent('.tch-topic-card');
  check('话题卡显示正式讨论题', topicText.includes('电子漂移'), topicText.slice(0, 40).replace(/\n/g, ' '));
  const statText = await page.textContent('.tch-stat-card');
  check('参与统计（10 人参与 + 未参与名单）', statText.includes('人参与'), statText.slice(0, 60).replace(/\n/g, ' '));
  const cardCount = await page.locator('.tch-stu-card').count();
  check('学生对话卡片墙（≥10 张卡）', cardCount >= 10, cardCount + ' 张');
  const cardText = await page.locator('.tch-stu-card').first().textContent();
  check('卡片内含 学生/助教 对话', cardText.includes('学生：') && cardText.includes('助教：'));

  /* AI 总结（真实调用） */
  await page.click('.tch-sum-btn');
  await page.waitForSelector('.ts-body', { timeout: 60000 });
  const sumText = await page.textContent('.ts-body');
  check('AI 总结本场讨论生成', sumText.length > 80, sumText.slice(0, 50).replace(/\n/g, ' '));

  /* 划词问答分区 */
  console.log('\n■ ✦ 划词问答分区');
  await page.click('text=✦ 划词问答');
  await page.waitForSelector('.tch-log', { timeout: 8000 });
  const askText = await page.textContent('#tch-root');
  check('划词记录带小节号与课次筛选项', askText.includes('§') && askText.includes('全部课次'));

  check('页面无 JS 运行时错误', errs.length === 0, errs.join(' | '));
  await browser.close();
  console.log('\n' + (failed ? '✗ 工作台 v3 e2e 有 ' + failed + ' 项未通过' : '✓ 工作台 v3 e2e 全部通过'));
  process.exit(failed ? 1 : 0);
})().catch(e => { console.error('e2e 异常：', e); process.exit(1); });
