const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1400, height: 950 } });
  await page.goto('http://localhost:7100/learn.html?id=ch02&unit=2', { waitUntil: 'networkidle' });
  await page.evaluate(async () => {
    await new Promise(res => {
      let y = 0;
      const t = setInterval(() => { y += 700; window.scrollTo(0, y);
        if (y >= document.body.scrollHeight) { clearInterval(t); res(); } }, 35);
    });
  });
  await page.waitForTimeout(1200);
  const r = await page.evaluate(() => {
    const bubbles = Array.from(document.querySelectorAll('.b-socratic .bubble'));
    return {
      total: bubbles.length,
      rawAsterisk: bubbles.filter(b => b.textContent.includes('**')).length,
      strongs: document.querySelectorAll('.b-socratic .bubble strong').length
    };
  });
  console.log(JSON.stringify(r));
  await page.evaluate(() => {
    const t = document.getElementById('sec-socratic');
    window.scrollTo({ top: t.getBoundingClientRect().top + window.scrollY - 84, behavior: 'instant' });
  });
  await page.waitForTimeout(500);
  await page.screenshot({ path: 'tools/shots/walk/13-md-fixed.png', clip: { x: 300, y: 100, width: 800, height: 600 } });
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
