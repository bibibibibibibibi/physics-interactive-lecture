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
  await page.waitForTimeout(600);
  const r = await page.evaluate(() => {
    const panels = Array.from(document.querySelectorAll('.guide-panel'));
    return panels.map(p => ({
      id: p.id, cls: p.className,
      childTags: Array.from(p.children).slice(0, 8).map(c => (c.className || c.tagName).split(' ')[0]),
      textHead: p.textContent.replace(/\s+/g, ' ').slice(0, 80),
      hidden: p.classList.contains('hidden')
    }));
  });
  console.log(JSON.stringify(r, null, 1));
  // 依次滚到知识结构、预习思考截图
  for (const [i, pid] of ['sec-mm', 'sec-pv', 'guide-structure', 'guide-preview'].entries()) {
    const found = await page.evaluate((id) => {
      const t = document.getElementById(id);
      if (t) { window.scrollTo(0, t.getBoundingClientRect().top + window.scrollY - 90); return true; }
      return false;
    }, pid);
    if (found) {
      await page.waitForTimeout(500);
      await page.screenshot({ path: 'tools/shots/walk/03-guide-' + pid + '.png' });
      console.log('shot:', pid);
    }
  }
  // 备选：按面板顺序截全部
  const n = r.length;
  for (let i = 0; i < n; i++) {
    await page.evaluate((idx) => {
      const p = document.querySelectorAll('.guide-panel')[idx];
      window.scrollTo(0, p.getBoundingClientRect().top + window.scrollY - 90);
    }, i);
    await page.waitForTimeout(500);
    await page.screenshot({ path: 'tools/shots/walk/04-panel-' + i + '.png' });
  }
  console.log('pageerrors:', errs.length ? errs : 'none');
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
