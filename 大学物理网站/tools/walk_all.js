/* 全书体感抽查：每章抽中间单元页，排版启发式 + 截图 */
const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const only = process.argv[2] ? process.argv[2].split(',') : null;
  const browser = await chromium.launch();
  const report = [];
  for (let n = 1; n <= 15; n++) {
    const cid = 'ch' + String(n).padStart(2, '0');
    if (only && !only.includes(cid)) continue;
    const units = JSON.parse(fs.readFileSync('data/chapters/' + cid + '.json', 'utf-8'))
      .blocks.find(b => b.type === 'homework').batches.length;
    const unit = units > 1 ? 2 : 1;   // 抽中间/第2次课
    const page = await browser.newPage({ viewport: { width: 1400, height: 950 } });
    const errs = [];
    page.on('pageerror', e => errs.push(String(e).slice(0, 80)));
    await page.goto(`http://localhost:7100/learn.html?id=${cid}&unit=${unit}`, { waitUntil: 'networkidle' });
    await page.evaluate(async () => {
      await new Promise(res => {
        let y = 0;
        const t = setInterval(() => { y += 600; window.scrollTo(0, y);
          if (y >= document.body.scrollHeight) { clearInterval(t); res(); } }, 30);
      });
    });
    await page.waitForTimeout(900);
    const m = await page.evaluate(() => {
      const vw = window.innerWidth;
      const imgs = Array.from(document.querySelectorAll('img'));
      return {
        hOverflow: document.documentElement.scrollWidth > vw + 2,
        wideEls: Array.from(document.querySelectorAll('main *')).filter(e => {
          const r = e.getBoundingClientRect(); return r.width > vw - 240;  // 240≈侧栏+余量
        }).length,
        brokenImgs: imgs.filter(i => i.complete && i.naturalWidth === 0).length,
        lazyPending: imgs.filter(i => !i.complete).length,
        figCount: document.querySelectorAll('.b-figure, figure').length,
        mediaCount: document.querySelectorAll('.b-media').length,
        emptyText: Array.from(document.querySelectorAll('.b-text')).filter(t => !t.textContent.trim()).length,
        formulas: document.querySelectorAll('.katex').length,
        banner: !!document.querySelector('.unit-banner'),
        card: !!document.querySelector('.preview-card')
      };
    });
    report.push({ cid, unit, ...m, jsErr: errs.length });
    // 截图：页首 + 作业区
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(400);
    await page.screenshot({ path: `tools/shots/walk/a-${cid}-top.png` });
    await page.evaluate(() => {
      const t = document.getElementById('sec-homework');
      if (t) window.scrollTo({ top: t.getBoundingClientRect().top + window.scrollY - 84, behavior: 'instant' });
    });
    await page.waitForTimeout(600);
    await page.screenshot({ path: `tools/shots/walk/b-${cid}-hw.png` });
    await page.close();
    console.log(cid, 'unit' + unit, 'done');
  }
  await browser.close();
  fs.writeFileSync('tools/shots/walk/heuristics.json', JSON.stringify(report, null, 1));
  console.log(JSON.stringify(report));
})().catch(e => { console.error(e); process.exit(1); });
