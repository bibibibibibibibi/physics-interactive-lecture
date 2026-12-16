const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch();
  for (const [cid, u, sec] of [['ch13', 2, 'sec-6'], ['ch12', 1, 'sec-1']]) {
    const page = await browser.newPage({ viewport: { width: 1400, height: 950 } });
    const errs = [];
    page.on('pageerror', e => errs.push(String(e).slice(0, 80)));
    await page.goto(`http://localhost:7100/learn.html?id=${cid}&unit=${u}`, { waitUntil: 'networkidle' });
    await page.evaluate(async () => {
      await new Promise(res => {
        let y = 0;
        const t = setInterval(() => { y += 600; window.scrollTo(0, y);
          if (y >= document.body.scrollHeight) { clearInterval(t); res(); } }, 35);
      });
    });
    await page.waitForTimeout(800);
    // 验证节内前两块是否为媒体
    const head = await page.evaluate(() => {
      const out = [];
      document.querySelectorAll('.b-section').forEach(h => {
        const following = [];
        let n = h.nextElementSibling;
        while (n && following.length < 3 && !n.classList.contains('b-section')) {
          following.push(n.className.split(' ')[0]);
          n = n.nextElementSibling;
        }
        out.push(h.textContent.trim().slice(0, 14) + ' → ' + following.join(','));
      });
      return out;
    });
    console.log(cid, 'unit' + u, JSON.stringify(head, null, 1));
    console.log('errs:', errs.length ? errs : 'none');
    await page.screenshot({ path: `tools/shots/walk/mf-${cid}-u${u}.png` });
    await page.close();
  }
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
