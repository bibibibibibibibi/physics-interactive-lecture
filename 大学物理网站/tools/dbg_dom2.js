const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1400, height: 950 } });
  await page.goto('http://localhost:7100/learn.html?id=ch12&unit=1', { waitUntil: 'networkidle' });
  await page.waitForTimeout(800);
  const r = await page.evaluate(() => {
    const h = Array.from(document.querySelectorAll('.b-section')).find(x => x.textContent.includes('12.1'));
    const wrap = h.closest('.block');
    const top = wrap.parentElement;
    const kids = Array.from(top.children);
    const i0 = kids.indexOf(wrap);
    return {
      topCls: top.className || top.id,
      around: kids.slice(i0, i0 + 8).map(c => {
        const inner = c.firstElementChild;
        return (inner ? inner.className.split(' ')[0] : c.className) + '|' +
          c.textContent.replace(/\s+/g, '').slice(0, 18);
      })
    };
  });
  console.log(JSON.stringify(r, null, 1));
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
