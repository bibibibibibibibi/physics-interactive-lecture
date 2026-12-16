const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch();
  for (const [cid, u] of [['ch13', 2], ['ch12', 1]]) {
    const page = await browser.newPage({ viewport: { width: 1400, height: 950 } });
    await page.goto(`http://localhost:7100/learn.html?id=${cid}&unit=${u}`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(600);
    const r = await page.evaluate(() => {
      const heads = Array.from(document.querySelectorAll('.b-section'));
      return Array.from(document.querySelectorAll('.b-media, .b-anim, [class*="anim"], canvas'))
        .filter(m => m.closest('main')).map(m => {
          /* 找它前面最近的节标题，以及中间隔了几个内容块 */
          let between = 0, sec = '（章首）';
          const all = Array.from(document.querySelectorAll('main .b-section, main .b-text, main .b-media, main figure, main .b-formula, main .b-example, main .b-anim-wrap, main [class*="b-"]'));
          // 简化：用 compareDocumentPosition 数中间块
          for (const h of heads) {
            if (h.compareDocumentPosition(m) & 4) sec = h.textContent.trim().slice(0, 12);
          }
          return (m.className.split(' ')[0]) + ' ∈ ' + sec;
        });
    });
    console.log(cid, 'unit' + u, JSON.stringify(r, null, 1));
    await page.close();
  }
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
