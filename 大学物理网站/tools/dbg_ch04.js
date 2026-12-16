const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1400, height: 950 } });
  await page.goto('http://localhost:7100/learn.html?id=ch04&unit=1', { waitUntil: 'networkidle' });
  await page.evaluate(async () => {
    await new Promise(res => {
      let y = 0;
      const t = setInterval(() => { y += 600; window.scrollTo(0, y);
        if (y >= document.body.scrollHeight) { clearInterval(t); res(); } }, 40);
    });
  });
  await page.waitForTimeout(600);
  const info = await page.evaluate(() => {
    const ps = Array.from(document.querySelectorAll('.b-text')).filter(n => n.textContent.trim().length > 60);
    const p = ps[0];
    if (!p) return { err: 'no .b-text >60', total: document.querySelectorAll('.b-text').length };
    p.scrollIntoView({ block: 'center' });
    const r = p.getBoundingClientRect();
    return {
      total: ps.length,
      text: p.textContent.replace(/\s+/g, ' ').slice(0, 60),
      cls: p.className,
      display: getComputedStyle(p).display,
      visibility: getComputedStyle(p).visibility,
      opacity: getComputedStyle(p).opacity,
      rect: { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) },
      userSelect: getComputedStyle(p).userSelect
    };
  });
  console.log(JSON.stringify(info, null, 1));
  const box = { x: info.rect.x + 20, y: info.rect.y + 12, w: Math.min(info.rect.w - 40, 280) };
  await page.mouse.move(box.x, box.y);
  await page.mouse.down();
  await page.mouse.move(box.x + box.w, box.y, { steps: 12 });
  await page.mouse.up();
  await page.waitForTimeout(700);
  const after = await page.evaluate(() => {
    const sel = window.getSelection();
    const b = document.querySelector('.sel-pop');
    return { selText: sel.toString().slice(0, 30), len: sel.toString().length, pop: !!b };
  });
  console.log('after drag:', JSON.stringify(after));
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
