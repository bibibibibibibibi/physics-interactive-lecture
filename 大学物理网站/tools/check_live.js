/* ============================================================
 * tools/check_live.js — 真实浏览器行为自检（Playwright）
 * 覆盖 jsdom 验不了的学生真实交互，防静默失效：
 *   1. 学前思考卡在单元页真实出现（2026-08-25 曾因节号格式 14 章静默消失）
 *   2. 划词问 AI：真实鼠标拖拽 → 浮钮 → 点击 → 讲解面板带上下文
 *      （合成 Selection 在无头环境会静默 collapse，必须用真实拖拽）
 *   3. 目录三级分层：active 实心胶囊 / toc-soc 静止镂空、点击后实心琥珀
 *   4. 划词提醒条常驻 #chapter-head
 * 运行：先起 dev 服务器（Kimi Work 托管 7100），再 npm run check:live
 * ============================================================ */
'use strict';
const { chromium } = require('playwright');

const BASE = 'http://localhost:7100';
const CHAPTERS = process.argv[2] ? [process.argv[2]] : ['ch07', 'ch13'];
let failed = 0;
function check(name, ok, detail) {
  if (!ok) failed++;
  console.log((ok ? '  ✓ ' : '  ✗ ') + name + (detail ? '　—— ' + detail : ''));
}

async function progressiveScroll(page) {
  await page.evaluate(async () => {
    await new Promise(res => {
      let y = 0;
      const t = setInterval(() => {
        y += 600; window.scrollTo(0, y);
        if (y >= document.body.scrollHeight) { clearInterval(t); res(); }
      }, 40);
    });
  });
  await page.waitForTimeout(800);
}

async function testChapter(browser, cid) {
  console.log('\n■ ' + cid + ' 真实浏览器行为自检');
  const page = await browser.newPage({ viewport: { width: 1400, height: 950 } });
  const errs = [];
  page.on('pageerror', e => errs.push(String(e).slice(0, 120)));
  await page.goto(BASE + '/learn.html?id=' + cid + '&unit=1', { waitUntil: 'networkidle' });
  await progressiveScroll(page);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(500);

  /* 1. 学前思考卡真实出现 */
  const card = await page.evaluate(() => {
    const c = document.querySelector('.preview-card');
    return c ? c.textContent.replace(/\s+/g, ' ').slice(0, 40) : null;
  });
  check('学前思考卡在单元页出现', !!card, card || '未出现！');

  /* 2. 提醒条常驻章标题下 */
  check('划词提醒条在章标题区块内', await page.evaluate(() => !!document.querySelector('#chapter-head .ask-tip')));

  /* 3. 目录三级分层 */
  const toc = await page.evaluate(() => {
    const a = document.querySelector('.chapter-toc a.active');
    const soc = document.querySelector('.chapter-toc a.toc-soc');
    const cs = a && getComputedStyle(a);
    const ss = soc && getComputedStyle(soc);
    return {
      activeBg: cs && cs.backgroundColor, activeColor: cs && cs.color,
      socBg: ss && ss.backgroundColor, socColor: ss && ss.color
    };
  });
  check('当前节 = 实心胶囊（白字深底）',
    toc.activeColor === 'rgb(255, 255, 255)' && !/rgba?\(0, 0, 0, 0\)/.test(toc.activeBg) && toc.activeBg !== 'rgba(0, 0, 0, 0)',
    'bg=' + toc.activeBg);
  check('苏格拉底入口静止 = 镂空琥珀（非实心）',
    /245, 158, 11/.test(toc.socBg) && toc.socColor === 'rgb(180, 83, 9)', 'bg=' + toc.socBg);

  /* 4. 划词问 AI：真实鼠标拖拽
     （scrollIntoView 受 html 平滑滚动影响会异步动画，必须 instant + 等稳定后再量坐标） */
  await page.evaluate(() => {
    const p = Array.from(document.querySelectorAll('.b-text'))
      .find(n => n.textContent.trim().length > 60);
    if (p) p.scrollIntoView({ block: 'center', behavior: 'instant' });
  });
  await page.waitForTimeout(400);
  const box = await page.evaluate(() => {
    const p = Array.from(document.querySelectorAll('.b-text'))
      .find(n => n.textContent.trim().length > 60);
    if (!p) return null;
    const r = p.getBoundingClientRect();
    if (r.top < 0 || r.bottom > window.innerHeight) return { offscreen: true };
    return { x: r.left + 20, y: r.top + 12, w: Math.min(r.width - 40, 280) };
  });
  check('找到可拖拽的正文段落', !!(box && !box.offscreen),
    box && box.offscreen ? '段落不在视口内' : '');
  if (box) {
    await page.mouse.move(box.x, box.y);
    await page.mouse.down();
    await page.mouse.move(box.x + box.w, box.y, { steps: 12 });
    await page.mouse.up();
    await page.waitForTimeout(700);
    const pop = await page.evaluate(() => {
      const b = document.querySelector('.sel-pop');
      return b && b.getBoundingClientRect().width > 0 ? b.textContent : null;
    });
    check('拖拽选中浮出「问 AI」按钮', !!pop, pop || '未浮出！');
    if (pop) {
      await page.click('.sel-pop');
      await page.waitForTimeout(1000);
      const panel = await page.evaluate(() => {
        const el = Array.from(document.querySelectorAll('body *'))
          .filter(n => n.children.length === 0 && /选中片段/.test(n.textContent))[0];
        return el ? el.textContent.slice(0, 30) : null;
      });
      check('讲解面板打开且带选中上下文', !!panel, panel || '未打开！');
      /* 关闭讲解面板：点遮罩或 ✕（Escape 不一定被面板监听） */
      await page.evaluate(() => {
        const mask = document.querySelector('.explain-drawer-mask.open, .explain-drawer-mask');
        if (mask) mask.click();
        const closeBtn = Array.from(document.querySelectorAll('button, [role="button"]'))
          .find(b => b.textContent.trim() === '✕');
        if (closeBtn) closeBtn.click();
      });
      await page.waitForTimeout(500);
    }
  }

  /* 5. 讨论入口点击后实心琥珀 */
  await page.click('.chapter-toc a.toc-soc');
  await page.waitForTimeout(2600);
  const socActive = await page.evaluate(() => {
    const a = document.querySelector('.chapter-toc a.toc-soc');
    const cs = getComputedStyle(a);
    return { cls: a.className, bg: cs.backgroundColor, color: cs.color };
  });
  check('滚到讨论区后入口 = 实心琥珀',
    socActive.cls.includes('active') && socActive.bg === 'rgb(217, 119, 6)' && socActive.color === 'rgb(255, 255, 255)',
    'bg=' + socActive.bg);

  check('无 JS 异常', errs.length === 0, errs.slice(0, 2).join(' | ') || '干净');
  await page.close();
}

(async () => {
  const browser = await chromium.launch();
  for (const cid of CHAPTERS) await testChapter(browser, cid);
  await browser.close();
  console.log('\n■ 行为自检汇总：' + (failed ? failed + ' 项未通过 ✗' : '全部通过 ✓') + '\n');
  process.exit(failed ? 1 : 0);
})().catch(e => { console.error('行为自检异常：', e); process.exit(1); });
