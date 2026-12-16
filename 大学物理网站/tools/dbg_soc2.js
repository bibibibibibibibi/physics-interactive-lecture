const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1400, height: 950 } });
  await page.goto('http://localhost:7100/learn.html?id=ch13&unit=1', { waitUntil: 'networkidle' });
  const before = await page.evaluate(() => {
    const g = id => { const t = document.getElementById(id); return t ? Math.round(t.getBoundingClientRect().top + window.scrollY) : null; };
    return { socratic: g('sec-socratic'), exercises: g('sec-exercises'), homework: g('sec-homework') };
  });
  console.log('positions:', JSON.stringify(before));
  // 模拟点击目录中的讨论入口（走真实点击逻辑）
  await page.click('.chapter-toc a.toc-soc');
  await page.waitForTimeout(2600);
  const after = await page.evaluate(() => {
    const a = document.querySelector('.chapter-toc a.toc-soc');
    const cs = getComputedStyle(a);
    const act = document.querySelector('.chapter-toc a.active');
    return {
      tocSocClass: a.className, color: cs.color, bg: cs.backgroundColor,
      activeLabel: act ? act.textContent : null,
      scrollY: Math.round(window.scrollY)
    };
  });
  console.log('after click:', JSON.stringify(after));
  await page.screenshot({ path: 'tools/shots/toc-soc-active2.png', clip: { x: 0, y: 0, width: 420, height: 950 } });
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
