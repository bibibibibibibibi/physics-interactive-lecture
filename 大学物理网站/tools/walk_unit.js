/* 学生视角巡检 · 第 2 站：第 1 次课 + 划词问 AI */
const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1400, height: 950 } });
  const errs = [];
  page.on('pageerror', e => errs.push(String(e).slice(0, 120)));
  await page.goto('http://localhost:7100/learn.html?id=ch07&unit=1', { waitUntil: 'networkidle' });
  // 渐进滚动触发懒加载
  await page.evaluate(async () => {
    await new Promise(res => {
      let y = 0;
      const t = setInterval(() => {
        y += 500; window.scrollTo(0, y);
        if (y >= document.body.scrollHeight) { clearInterval(t); res(); }
      }, 50);
    });
  });
  await page.waitForTimeout(700);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(500);

  const r = await page.evaluate(() => {
    const q = s => document.querySelector(s);
    const qa = s => Array.from(document.querySelectorAll(s));
    return {
      title: document.title,
      banner: q('.unit-banner') ? q('.unit-banner').textContent.replace(/\s+/g, ' ').slice(0, 60) : null,
      previewCard: !!q('.preview-card'),
      sections: qa('.b-section .sec-chip').map(c => c.textContent.trim()),
      videos: qa('.b-video, [class*="video"]').length,
      sims: qa('canvas, [class*="sim"]').length,
      toc: qa('#toc-list a').map(a => a.className + '|' + a.textContent.trim().slice(0, 16)),
      homeworkNote: q('.hw-note') ? q('.hw-note').textContent.slice(0, 60) : null,
      dueDate: q('.hw-due, [class*="due"]') ? q('.hw-due, [class*="due"]').textContent.trim() : null
    };
  });
  console.log(JSON.stringify(r, null, 1));
  await page.screenshot({ path: 'tools/shots/walk/05-unit1-top.png' });

  /* ---- 划词问 AI：程序化选中一段正文 ---- */
  await page.evaluate(() => {
    const p = Array.from(document.querySelectorAll('.b-section p, .b-text'))
      .find(n => n.textContent.trim().length > 40);
    const textNode = Array.from(p.childNodes).find(n => n.nodeType === 3 && n.textContent.trim().length > 20) || p.firstChild;
    const range = document.createRange();
    const len = Math.min(30, textNode.textContent.length);
    range.setStart(textNode, 0);
    range.setEnd(textNode, len);
    const sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
    const rect = range.getBoundingClientRect();
    // 模拟 mouseup 触发浮钮
    document.dispatchEvent(new MouseEvent('mouseup', { bubbles: true, clientX: rect.left + 10, clientY: rect.top + 5 }));
  });
  await page.waitForTimeout(600);
  const pop = await page.evaluate(() => {
    const b = document.querySelector('.sel-pop');
    return b ? { text: b.textContent, visible: b.getBoundingClientRect().width > 0 } : null;
  });
  console.log('sel-pop:', JSON.stringify(pop));
  if (pop) {
    await page.screenshot({ path: 'tools/shots/walk/06-selpop.png' });
    await page.click('.sel-pop');
    await page.waitForTimeout(900);
    const panel = await page.evaluate(() => {
      const p = document.querySelector('.explain-panel, [class*="explain"], [class*="ai-panel"]');
      if (!p) return null;
      return { cls: p.className, text: p.textContent.replace(/\s+/g, ' ').slice(0, 100) };
    });
    console.log('explain panel:', JSON.stringify(panel));
    await page.screenshot({ path: 'tools/shots/walk/07-explain.png' });
  }
  console.log('pageerrors:', errs.length ? errs : 'none');
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
