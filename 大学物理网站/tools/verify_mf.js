const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1400, height: 950 } });
  await page.goto('http://localhost:7100/learn.html?id=ch11&unit=2', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1200);
  const mf = await page.evaluate(() =>
    Array.from(document.querySelectorAll('.mini-formula')).map(m => {
      const k = m.querySelector('.katex');
      return { tight: m.classList.contains('mf-tight'),
               over: k ? k.getBoundingClientRect().width > m.clientWidth - 24 : false };
    }));
  console.log(JSON.stringify(mf));
  console.log('仍有溢出:', mf.some(x => x.over));
  // 截图确认 11-12 完整显示
  await page.evaluate(() => {
    const t = Array.from(document.querySelectorAll('.mini-formula'))
      .find(m => m.textContent.includes('11-12'));
    if (t) t.scrollIntoView({ block: 'center', behavior: 'instant' });
  });
  await page.waitForTimeout(400);
  await page.screenshot({ path: 'tools/shots/walk/12-mf-fixed.png', clip: { x: 1060, y: 200, width: 340, height: 500 } });
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
