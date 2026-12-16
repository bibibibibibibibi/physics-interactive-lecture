// DeepSeek 真实页面三链路实测 v2（ch13）：选择器限定在打开的抽屉内
const { chromium } = require('playwright');
const path = require('path');
const OUT = path.join(__dirname, '..', 'data', 'browser-audit');
const D = '.explain-drawer.open'; // 打开的抽屉

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  const verdict = {};

  await p.goto('http://127.0.0.1:7100/chapter.html?id=ch13', { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(2000);

  const lastAI = () => p.evaluate(() => {
    const d = document.querySelector('.explain-drawer.open');
    if (!d) return null;
    const ais = d.querySelectorAll('.chat-msg.ai');
    const last = ais[ais.length - 1];
    return {
      n: ais.length,
      reply: last ? (last.querySelector('.bubble') || {}).textContent?.slice(0, 160) || '' : '',
      demoMark: last && last.querySelector('.meta') ? last.querySelector('.meta').textContent : null
    };
  });

  /* ---- 链路 1：节横幅「讨论本节」---- */
  await p.evaluate(() => { document.querySelector('.sec-discuss').scrollIntoView({ block: 'center' }); });
  await p.click('.sec-discuss');
  await p.waitForSelector(D + ' .chat-input input', { timeout: 8000 });
  // 抽屉打开会自动发一条开场白，等它的 AI 回复先到
  await p.waitForFunction(() => document.querySelectorAll('.explain-drawer.open .chat-msg.ai').length >= 1, { timeout: 60000 });
  const auto1 = await lastAI();
  // 再发学生追问
  await p.fill(D + ' .chat-input input', '既然热可以全部变功，为什么说功变热是不可逆的？');
  await p.click(D + ' .chat-send');
  await p.waitForFunction(() => document.querySelectorAll('.explain-drawer.open .chat-msg.ai').length >= 2, { timeout: 60000 });
  const r1 = await lastAI();
  verdict['1_讨论本节'] = {
    autoReply: auto1.reply, myReply: r1.reply, demoMark: r1.demoMark,
    pass: !!r1.reply && !r1.demoMark && !r1.reply.includes('演示模式') && !auto1.reply.includes('演示模式')
  };
  await p.screenshot({ path: path.join(OUT, 'ai-1-discuss.png') });
  await p.click(D + ' .ed-close');
  await p.waitForTimeout(500);

  /* ---- 链路 2：段落 ✦ 展开讲解（通俗档→严格推导档）---- */
  await p.evaluate(() => { document.querySelector('.explain-btn').scrollIntoView({ block: 'center' }); });
  await p.click('.explain-btn');
  await p.waitForFunction(() => document.querySelectorAll('.explain-drawer.open .chat-msg.ai').length >= 1, { timeout: 60000 });
  const r2a = await lastAI();
  const ctx2 = await p.evaluate(() => document.querySelector('.explain-drawer.open .ed-context').textContent.slice(0, 60));
  await p.click(D + ' .ed-modes button[data-d="strict"]');
  await p.waitForFunction(() => document.querySelectorAll('.explain-drawer.open .chat-msg.ai').length >= 2, { timeout: 60000 });
  const r2b = await lastAI();
  verdict['2_展开讲解'] = {
    ctx: ctx2, easyReply: r2a.reply, strictReply: r2b.reply, demoMark: r2b.demoMark,
    pass: !!r2a.reply && !!r2b.reply && !r2a.demoMark && !r2b.demoMark &&
          !r2a.reply.includes('演示模式') && !r2b.reply.includes('演示模式')
  };
  await p.screenshot({ path: path.join(OUT, 'ai-2-expand.png') });
  await p.click(D + ' .ed-close');
  await p.waitForTimeout(500);

  /* ---- 链路 3：作业 AI 批改（计算过程题）---- */
  // 每道题是折叠的 <details>，先展开第一道含过程框的题
  await p.evaluate(() => {
    const ta = document.querySelector('.hw-process-text');
    const det = ta.closest('details');
    if (det) det.open = true;
    ta.scrollIntoView({ block: 'center' });
  });
  await p.waitForTimeout(500);
  await p.fill('.hw-process-text', 'W = nRT ln(V2/V1) = 1 × 8.31 × 300 × ln2 ≈ 1729 J，气体对外做正功。');
  // 提交按钮也可能在折叠区内，全部展开再点
  await p.evaluate(() => {
    const btn = document.querySelector('.hw-submit');
    const det = btn.closest('details');
    if (det) det.open = true;
    btn.scrollIntoView({ block: 'center' });
  });
  await p.click('.hw-submit');
  // 等「我们填了过程的那道题」出 AI 批改结果（批内选择题未答不影响本题）
  await p.waitForFunction(() => {
    const ta = document.querySelector('.hw-process-text');
    const q = ta.closest('details') || ta.parentElement.parentElement;
    const res = q.querySelector('.hw-result.show');
    return res && res.textContent.trim().length > 10 && !res.textContent.includes('请先');
  }, { timeout: 90000 });
  const r3 = await p.evaluate(() => {
    const res = [...document.querySelectorAll('.hw-result.show')].map(x => x.textContent.replace(/\s+/g, ' ').slice(0, 220));
    return { n: res.length, first: res[0] || '', demoMark: res.some(t => t.includes('演示模式')) };
  });
  verdict['3_AI批改'] = { ...r3, pass: r3.n > 0 && !r3.demoMark };
  await p.screenshot({ path: path.join(OUT, 'ai-3-grade.png') });

  console.log(JSON.stringify(verdict, null, 2));
  await b.close();
})();
