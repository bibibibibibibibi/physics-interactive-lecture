const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch();
  for (const u of ['0', '1', '3']) {
    const page = await browser.newPage({ viewport: { width: 1400, height: 950 } });
    const errs = [];
    page.on('pageerror', e => errs.push(String(e)));
    await page.goto('http://localhost:7100/learn.html?id=ch13&unit=' + u, { waitUntil: 'networkidle' });
    const info = await page.evaluate(() => {
      const tip = document.querySelector('#chapter-head .ask-tip');
      const head = document.getElementById('chapter-head');
      return {
        inHead: !!tip,
        prev: tip && tip.previousElementSibling ? tip.previousElementSibling.textContent.slice(0, 20) : null,
        dupInBody: document.querySelectorAll('.ask-tip').length
      };
    });
    console.log('unit=' + u, JSON.stringify(info), 'errs:', errs.length ? errs : 'none');
    if (u === '1') await page.screenshot({ path: 'tools/shots/ask-tip-head.png', clip: { x: 300, y: 60, width: 1100, height: 420 } });
    await page.close();
  }
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
