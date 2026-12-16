/* ============================================================
 * tools/lms_logs_e2e.js — 学习行为归档 + 作业明细查看 验证
 * 覆盖：学生真实页面上发起 苏格拉底讨论 / 划词问答（含 AI 真实回复）→
 *       后端按 sessionKey 幂等归档（同会话重复上报不新增）→
 *       教师端「学习行为」tab 渲染两场对话、提交管理行点击展开作业明细。
 * 运行：node server.js --port 7200 & 然后 node tools/lms_logs_e2e.js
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
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1400, height: 950 } });
  const errs = [];
  page.on('pageerror', e => errs.push(String(e).slice(0, 160)));

  /* ---- 学生登录并进入 ch07 第 1 次课 ---- */
  console.log('\n■ 学生侧：讨论与划词问答自动归档');
  const sid = 'log' + Date.now().toString(36);
  await page.goto(BASE + '/learn.html?id=ch07&unit=1', { waitUntil: 'networkidle' });
  await page.click('.auth-login');
  await page.click('.auth-tab[data-tab="register"]');
  await page.fill('#auth-r-sid', sid);
  await page.fill('#auth-r-name', '日志测试');
  await page.fill('#auth-r-pwd', 'log-pass-1');
  await page.fill('#auth-r-pwd2', 'log-pass-1');
  await page.click('#auth-r-go');
  await page.waitForSelector('.auth-who', { timeout: 8000 });

  /* 苏格拉底：滚到讨论区点第一个话题芯片，等 AI 真实回复 */
  await page.locator('.b-socratic').scrollIntoViewIfNeeded();
  await page.locator('.b-socratic .topic-chip').first().click();
  await page.waitForFunction(() =>
    document.querySelectorAll('.b-socratic .chat-msg').length >= 2, { timeout: 60000 });
  await page.waitForTimeout(1200); // 等 report() 完成

  /* 幂等性：同一 chat 再发一句 → 同一会话应更新而不是新增 */
  await page.fill('.b-socratic .chat-input input', '我再追问一句：这个过程为什么可逆？');
  await page.click('.b-socratic .chat-send');
  await page.waitForFunction(() =>
    document.querySelectorAll('.b-socratic .chat-msg').length >= 4, { timeout: 60000 });
  await page.waitForTimeout(1200);

  /* 划词问答：直接调用 ExplainPanel（与真实划词同一条 mountChat 链路） */
  await page.evaluate(() => {
    window.ExplainPanel.open({ chapter: 'ch07', section: '7.1 热力学系统', text: '外界对系统做功可以改变系统的内能，这是热力学第一定律的核心内容之一。' });
  });
  await page.waitForFunction(() =>
    document.querySelectorAll('.explain-drawer .chat-msg').length >= 2, { timeout: 60000 });
  await page.waitForTimeout(1200);
  await page.click('.ed-close');   /* 抽屉开着会拦截导航栏点击 */

  /* 后端验证：学生视角只能看自己的 */
  const mine = await page.evaluate(async () => {
    const s = JSON.parse(localStorage.getItem('uphys:lms'));
    const h = { 'Authorization': 'Bearer ' + s.token };
    const soc = await (await fetch('/api/socratic-logs', { headers: h })).json();
    const ask = await (await fetch('/api/ask-logs', { headers: h })).json();
    return { soc: soc.logs || [], ask: ask.logs || [] };
  });
  const mySoc = mine.soc.filter(x => x.studentId === sid && x.chapter === 'ch07' && x.unit === 1);
  const myAsk = mine.ask.filter(x => x.studentId === sid);
  check('讨论归档：同一会话追问后仍只有 1 条（幂等更新）', mySoc.length === 1, '共 ' + mySoc.length + ' 条');
  check('讨论归档：消息数随追问增长（≥4 条消息）', mySoc.length === 1 && mySoc[0].msgCount >= 4,
    mySoc[0] && ('msgCount=' + mySoc[0].msgCount + ' topic=' + mySoc[0].topic));
  check('划词问答归档：带小节与选中片段', myAsk.length >= 1 && !!myAsk[0].section && !!myAsk[0].selectedText,
    myAsk[0] && myAsk[0].section);

  /* ---- 教师侧 ---- */
  console.log('\n■ 教师侧：学习行为分区 + 作业明细');
  await page.click('.auth-logout');
  await page.click('.auth-login');
  await page.fill('#auth-l-sid', 'teacher');
  await page.fill('#auth-l-pwd', TEACHER_PWD);
  await page.click('#auth-l-go');
  await page.waitForSelector('.auth-teacher-link', { timeout: 8000 });
  await page.goto(BASE + '/teacher.html', { waitUntil: 'networkidle' });

  await page.click('text=💬 学习行为');
  await page.waitForSelector('.tch-log', { timeout: 10000 });
  const bhText = await page.textContent('#tch-root');
  check('学习行为列表含该学生的讨论与划词问答',
    bhText.includes(sid) && bhText.includes('🦉') && bhText.includes('✦'));

  /* 展开对话流 */
  await page.locator('.tch-log-head').first().click();
  await page.waitForSelector('.tch-thread .tch-bubble', { timeout: 5000 });
  const bubbles = await page.locator('.tch-log').first().locator('.tch-bubble').count();
  check('对话线程可展开且有气泡', bubbles >= 2, bubbles + ' 个气泡');

  /* 作业明细：提交管理里点第一行展开 */
  await page.click('text=🗂 提交管理');
  await page.waitForSelector('.tch-row-click', { timeout: 10000 });
  await page.locator('.tch-row-click').first().click();
  await page.waitForSelector('.tch-detail', { timeout: 5000 });
  const detText = await page.textContent('.tch-detail');
  check('作业明细展开（含作答/判分信息）', detText.length > 10, detText.slice(0, 60).replace(/\n/g, ' '));

  check('页面无 JS 运行时错误', errs.length === 0, errs.join(' | '));
  await browser.close();
  console.log('\n' + (failed ? '✗ 学习行为 e2e 有 ' + failed + ' 项未通过' : '✓ 学习行为 e2e 全部通过'));
  process.exit(failed ? 1 : 0);
})().catch(e => { console.error('e2e 异常：', e); process.exit(1); });
