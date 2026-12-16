const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch();
  const bad = [];
  for (let n = 1; n <= 15; n++) {
    const cid = 'ch' + String(n).padStart(2, '0');
    for (const u of [1, 2, 3]) {
      const page = await browser.newPage({ viewport: { width: 1400, height: 950 } });
      const res = await page.goto(`http://localhost:7100/learn.html?id=${cid}&unit=${u}`, { waitUntil: 'networkidle' }).catch(() => null);
      if (!res || !res.ok()) { await page.close(); continue; }
      await page.waitForTimeout(900);
      const r = await page.evaluate(() => {
        const is404 = document.body.textContent.includes('章节数据加载失败');
        const overs = Array.from(document.querySelectorAll('.mini-formula')).filter(m => {
          const k = m.querySelector('.katex');
          return k && k.getBoundingClientRect().width > m.clientWidth - 24;
        }).length;
        return { is404, overs };
      });
      if (!r.is404 && r.overs) bad.push(cid + '/u' + u + ': ' + r.overs + ' 溢出');
      await page.close();
    }
  }
  await browser.close();
  console.log(bad.length ? '溢出残留:\n' + bad.join('\n') : '15 章全部单元侧栏公式无溢出 ✓');
})().catch(e => { console.error(e); process.exit(1); });
