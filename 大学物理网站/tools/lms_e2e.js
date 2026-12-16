/* ============================================================
 * tools/lms_e2e.js — LMS 全链路真实浏览器验证（一次性巡检脚本）
 * 流程：学生注册(UI) → 登录态显示 → ch07 第1次课真实提交作业 →
 *       后端按 学生×章×课次 查到记录 → 教师登录 → 成绩册页面渲染出该行
 * 运行：node server.js --port 7200 & 然后 node tools/lms_e2e.js
 * ============================================================ */
'use strict';
const { chromium } = require('playwright');

const BASE = process.env.LMS_BASE || 'http://localhost:7200';
let failed = 0;
function check(name, ok, detail) {
  if (!ok) failed++;
  console.log((ok ? '  ✓ ' : '  ✗ ') + name + (detail ? '　—— ' + detail : ''));
}

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1400, height: 950 } });
  const errs = [];
  page.on('pageerror', e => errs.push(String(e).slice(0, 160)));

  /* ---- 1. 学生注册（走真实 UI 弹窗） ---- */
  console.log('\n■ 学生注册 / 登录态');
  const sid = 'e2e' + Date.now().toString(36);
  await page.goto(BASE + '/learn.html?id=ch07&unit=1', { waitUntil: 'networkidle' });
  await page.click('.auth-login');
  await page.click('.auth-tab[data-tab="register"]');
  await page.fill('#auth-r-sid', sid);
  await page.fill('#auth-r-name', '端到端测试');
  await page.fill('#auth-r-cls', '物理2401');
  await page.fill('#auth-r-pwd', 'e2e-pass-1');
  await page.fill('#auth-r-pwd2', 'e2e-pass-1');
  await page.click('#auth-r-go');
  await page.waitForSelector('.auth-who', { timeout: 8000 });
  const who = await page.textContent('.auth-who');
  check('注册后导航栏显示学生身份', who.includes('端到端测试') && who.includes(sid), who.trim());

  /* ---- 2. 真实提交一次作业 ---- */
  console.log('\n■ 作业提交 → 后端归档');
  // 展开第一道题并作答：选择题点第一个选项；填空填 1；计算填数值（不交过程，避免 AI 等待）
  const firstItem = page.locator('.hw-item').first();
  await firstItem.locator('summary').click();
  const qtype = await firstItem.locator('.qtype').textContent();
  if (qtype.includes('单选')) {
    await firstItem.locator('.hw-opt input').first().check();
  } else if (qtype.includes('填空')) {
    await firstItem.locator('.hw-fill-input').first().fill('1');
  } else if (qtype.includes('计算')) {
    await firstItem.locator('.hw-calc-input').first().fill('0');
  } else {
    await firstItem.locator('.hw-process-text').first().fill('e2e 测试作答：由性质可得结论。');
  }
  await page.click('.hw-submit');
  // 等提交按钮恢复可用（全部批改完成，含可能的 AI 异步）
  await page.waitForFunction(() => {
    const b = document.querySelector('.hw-submit');
    return b && !b.disabled;
  }, { timeout: 90000 });
  const resShown = await page.locator('.hw-result.show').count();
  check('作业批改结果已显示', resShown > 0, resShown + ' 条结果');

  /* ---- 3. 后端按 学生×章×课次 验证归档 ---- */
  const rec = await page.evaluate(async () => {
    const s = JSON.parse(localStorage.getItem('uphys:lms'));
    const r = await fetch('/api/submissions?chapter=ch07&unit=1', {
      headers: { 'Authorization': 'Bearer ' + s.token }
    });
    return r.json();
  });
  const mine = (rec.submissions || []).filter(x => x.studentId === sid);
  check('后端按 学生×章(ch07)×课次(1) 查到提交', mine.length >= 1,
    mine.length ? 'v' + mine[mine.length - 1].version + ' / score=' + mine[mine.length - 1].score : '无记录');

  /* ---- 4. 教师登录 → 成绩册 ---- */
  console.log('\n■ 教师成绩册');
  await page.click('.auth-logout');
  await page.click('.auth-login');
  await page.fill('#auth-l-sid', 'teacher');
  await page.fill('#auth-l-pwd', process.env.LMS_TEACHER_PASSWORD || 'phys-teacher-2026');
  await page.click('#auth-l-go');
  await page.waitForSelector('.auth-teacher-link', { timeout: 8000 });
  check('教师登录后出现「成绩册」入口', true);
  await page.click('.auth-teacher-link');
  await page.waitForSelector('.tch-table', { timeout: 10000 });
  const tableText = await page.textContent('#tch-root');
  check('成绩册列出该学生的 ch07 第 1 次课提交', tableText.includes(sid) && tableText.includes('第 1 次课'));

  check('页面无 JS 运行时错误', errs.length === 0, errs.join(' | '));

  await browser.close();
  console.log('\n' + (failed ? '✗ LMS e2e 有 ' + failed + ' 项未通过' : '✓ LMS e2e 全部通过'));
  process.exit(failed ? 1 : 0);
})().catch(e => { console.error('e2e 异常：', e); process.exit(1); });
