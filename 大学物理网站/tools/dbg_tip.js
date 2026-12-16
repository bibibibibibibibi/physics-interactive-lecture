const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1400, height: 950 } });
  const errs = [];
  page.on('pageerror', e => errs.push(String(e)));
  await page.goto('http://localhost:7100/learn.html?id=ch13&unit=1', { waitUntil: 'networkidle' });
  await page.evaluate(async () => {
    await new Promise(res => {
      let y = 0;
      const t = setInterval(() => {
        y += 400; window.scrollTo(0, y);
        if (y >= 3000) { clearInterval(t); res(); }
      }, 50);
    });
  });
  await page.evaluate(() => {
    const el = document.querySelector('.ask-tip');
    window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 120);
  });
  await page.waitForTimeout(800);
  await page.screenshot({ path: 'tools/shots/ask-tip.png', clip: { x: 300, y: 0, width: 1100, height: 500 } });
  console.log('pageerrors:', errs.length ? errs : 'none');
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
