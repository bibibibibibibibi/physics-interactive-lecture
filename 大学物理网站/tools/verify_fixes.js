const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch();
  const errs = [];
  // 验证 ch07 unit1：思考卡出现 + 作业说明为单元文案
  let page = await browser.newPage({ viewport: { width: 1400, height: 950 } });
  page.on('pageerror', e => errs.push('ch07: ' + String(e).slice(0, 100)));
  await page.goto('http://localhost:7100/learn.html?id=ch07&unit=1', { waitUntil: 'networkidle' });
  await page.evaluate(async () => {
    await new Promise(res => {
      let y = 0;
      const t = setInterval(() => { y += 600; window.scrollTo(0, y);
        if (y >= document.body.scrollHeight) { clearInterval(t); res(); } }, 40);
    });
  });
  await page.waitForTimeout(800);
  const r1 = await page.evaluate(() => {
    const card = document.querySelector('.preview-card');
    const note = document.querySelector('.hw-note');
    return {
      previewCard: card ? card.textContent.replace(/\s+/g, ' ').slice(0, 80) : null,
      note: note ? note.textContent : null
    };
  });
  console.log('ch07 unit1:', JSON.stringify(r1, null, 1));
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(400);
  await page.screenshot({ path: 'tools/shots/walk/11-fixed-preview.png' });
  await page.close();

  // 抽查另一章 ch03 unit2（原来也静默失效）
  page = await browser.newPage({ viewport: { width: 1400, height: 950 } });
  page.on('pageerror', e => errs.push('ch03: ' + String(e).slice(0, 100)));
  await page.goto('http://localhost:7100/learn.html?id=ch03&unit=2', { waitUntil: 'networkidle' });
  const r2 = await page.evaluate(() => {
    const card = document.querySelector('.preview-card');
    return { previewCard: card ? card.textContent.replace(/\s+/g, ' ').slice(0, 70) : null };
  });
  console.log('ch03 unit2:', JSON.stringify(r2));
  await page.close();

  // ch13 回归（原本正常的章）
  page = await browser.newPage({ viewport: { width: 1400, height: 950 } });
  page.on('pageerror', e => errs.push('ch13: ' + String(e).slice(0, 100)));
  await page.goto('http://localhost:7100/learn.html?id=ch13&unit=1', { waitUntil: 'networkidle' });
  await page.waitForTimeout(800);
  const r3 = await page.evaluate(() => {
    const card = document.querySelector('.preview-card');
    const note = document.querySelector('.hw-note');
    return { previewCard: !!card, note: note ? note.textContent.slice(0, 40) : null };
  });
  console.log('ch13 unit1:', JSON.stringify(r3));
  await page.close();
  await browser.close();
  console.log('pageerrors:', errs.length ? errs : 'none');
})().catch(e => { console.error(e); process.exit(1); });
