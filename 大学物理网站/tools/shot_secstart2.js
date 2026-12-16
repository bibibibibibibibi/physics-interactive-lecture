const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1400, height: 950 } });
  await page.goto('http://localhost:7100/learn.html?id=ch12&unit=1', { waitUntil: 'networkidle' });
  await page.evaluate(async () => {
    await new Promise(res => {
      let y = 0;
      const t = setInterval(() => { y += 600; window.scrollTo(0, y);
        if (y >= document.body.scrollHeight) { clearInterval(t); res(); } }, 35);
    });
  });
  await page.waitForTimeout(800);
  const go = () => page.evaluate(() => {
    const h = Array.from(document.querySelectorAll('.b-section')).find(x => x.textContent.includes('12.1'));
    window.scrollTo({ top: h.getBoundingClientRect().top + window.scrollY - 80, behavior: 'instant' });
  });
  await go(); await page.waitForTimeout(1200); await go(); await page.waitForTimeout(600);
  await page.screenshot({ path: 'tools/shots/walk/secstart-ch12-121b.png' });
  await browser.close();
  console.log('done');
})().catch(e => { console.error(e); process.exit(1); });
