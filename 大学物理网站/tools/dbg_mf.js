const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1400, height: 950 } });
  await page.goto('http://localhost:7100/learn.html?id=ch11&unit=2', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1200);
  const r = await page.evaluate(() => {
    return Array.from(document.querySelectorAll('.mini-formula')).map(mf => {
      const k = mf.querySelector('.katex');
      return {
        cardW: Math.round(mf.clientWidth - 24),
        katexW: k ? Math.round(k.getBoundingClientRect().width) : 0,
        label: (mf.querySelector('.mf-label') || {}).textContent || ''
      };
    });
  });
  console.log(JSON.stringify(r, null, 1));
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
