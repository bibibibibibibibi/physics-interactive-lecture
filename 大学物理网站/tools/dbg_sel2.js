const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1400, height: 950 } });
  await page.goto('http://localhost:7100/learn.html?id=ch07&unit=1', { waitUntil: 'networkidle' });
  // 找一个正文段落，滚到视口中部
  const box = await page.evaluate(() => {
    const p = Array.from(document.querySelectorAll('.b-text'))
      .find(n => n.textContent.trim().length > 60);
    p.scrollIntoView({ block: 'center' });
    const r = p.getBoundingClientRect();
    return { x: r.left + 20, y: r.top + 12, w: Math.min(r.width - 40, 300) };
  });
  await page.waitForTimeout(400);
  // 真实鼠标拖拽选中
  await page.mouse.move(box.x, box.y);
  await page.mouse.down();
  await page.mouse.move(box.x + box.w, box.y, { steps: 12 });
  await page.mouse.up();
  await page.waitForTimeout(700);
  const r = await page.evaluate(() => {
    const sel = window.getSelection();
    const b = document.querySelector('.sel-pop');
    return {
      selText: sel.toString().slice(0, 24),
      pop: b ? { text: b.textContent, visible: b.getBoundingClientRect().width > 0 } : null
    };
  });
  console.log(JSON.stringify(r));
  if (r.pop) {
    await page.screenshot({ path: 'tools/shots/walk/06-selpop.png' });
    // 点击浮钮 → 讲解面板
    await page.click('.sel-pop');
    await page.waitForTimeout(1200);
    const panel = await page.evaluate(() => {
      const ps = Array.from(document.querySelectorAll('aside, .ep-panel, [class*="explain"], [class*="drawer"]'))
        .filter(n => n.getBoundingClientRect().width > 100 && /选中|讲解|AI|片段/.test(n.textContent));
      return ps.length ? ps[0].textContent.replace(/\s+/g, ' ').slice(0, 120) : null;
    });
    console.log('panel:', JSON.stringify(panel));
    await page.screenshot({ path: 'tools/shots/walk/07-explain.png' });
  }
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
