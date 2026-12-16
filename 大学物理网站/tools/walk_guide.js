/* 学生视角全流程巡检 · 第 1 站：导学页 */
const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1400, height: 950 } });
  const errs = [];
  page.on('pageerror', e => errs.push(String(e).slice(0, 120)));
  await page.goto('http://localhost:7100/learn.html?id=ch07&unit=0', { waitUntil: 'networkidle' });
  await page.evaluate(async () => {
    await new Promise(res => {
      let y = 0;
      const t = setInterval(() => {
        y += 500; window.scrollTo(0, y);
        if (y >= document.body.scrollHeight) { clearInterval(t); res(); }
      }, 50);
    });
  });
  await page.waitForTimeout(800);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(400);

  const r = await page.evaluate(() => {
    const out = {};
    const q = s => document.querySelector(s);
    out.title = document.title;
    out.askTipInHead = !!q('#chapter-head .ask-tip');
    // 左栏导学态是否有内容
    const toc = q('#toc-list');
    out.tocItems = toc ? Array.from(toc.children).map(a => a.textContent.trim().slice(0, 18)) : null;
    // 导学三模块
    out.guideSections = Array.from(document.querySelectorAll('.guide-panel, .mindmap, .guide-full, [class*="guide"], [class*="mind"]'))
      .slice(0, 12).map(e => e.className).filter((v, i, a) => a.indexOf(v) === i);
    // 思维导图内容量
    const mm = q('.mindmap, svg');
    out.hasMindmap = !!document.querySelector('.mindmap');
    // 页面主体结构
    out.blocks = Array.from(q('main').children).map(e => (e.className || e.tagName).split(' ')[0]).slice(0, 15);
    out.unitRail = Array.from(document.querySelectorAll('#unit-rail a, #unit-rail .ur-item, #unit-rail > *')).map(a => a.textContent.trim().replace(/\s+/g, ' ').slice(0, 22));
    return out;
  });
  console.log(JSON.stringify(r, null, 1));
  console.log('pageerrors:', errs.length ? errs : 'none');
  await page.screenshot({ path: 'tools/shots/walk/01-guide-top.png' });
  // 思维导图区域
  await page.evaluate(() => {
    const mm = document.querySelector('.mindmap');
    if (mm) window.scrollTo(0, mm.getBoundingClientRect().top + window.scrollY - 100);
  });
  await page.waitForTimeout(600);
  await page.screenshot({ path: 'tools/shots/walk/02-guide-mindmap.png' });
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
