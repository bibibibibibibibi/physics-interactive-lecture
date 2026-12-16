const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch();
  for (const [cid, u, needle, name] of [
    ['ch13', 2, '13.5', 'secstart-ch13-135'],
    ['ch12', 1, '12.1', 'secstart-ch12-121']
  ]) {
    const page = await browser.newPage({ viewport: { width: 1400, height: 950 } });
    await page.goto(`http://localhost:7100/learn.html?id=${cid}&unit=${u}`, { waitUntil: 'networkidle' });
    await page.evaluate(async () => {
      await new Promise(res => {
        let y = 0;
        const t = setInterval(() => { y += 600; window.scrollTo(0, y);
          if (y >= document.body.scrollHeight) { clearInterval(t); res(); } }, 35);
      });
    });
    await page.waitForTimeout(700);
    await page.evaluate((nd) => {
      const h = Array.from(document.querySelectorAll('.b-section')).find(x => x.textContent.includes(nd));
      window.scrollTo({ top: h.getBoundingClientRect().top + window.scrollY - 80, behavior: 'instant' });
    }, needle);
    await page.waitForTimeout(800);
    await page.screenshot({ path: `tools/shots/walk/${name}.png` });
    await page.close();
  }
  await browser.close();
  console.log('done');
})().catch(e => { console.error(e); process.exit(1); });
