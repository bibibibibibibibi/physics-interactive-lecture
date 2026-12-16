/* 实测：目录 active 实心胶囊 + 划词问 AI 提醒条 */
const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1400, height: 950 } });
  await page.goto('http://localhost:7100/learn.html?id=ch13&unit=1', { waitUntil: 'networkidle' });
  // 渐进滚动触发懒加载/揭示动画
  await page.evaluate(async () => {
    await new Promise(res => {
      let y = 0;
      const t = setInterval(() => {
        y += 400; window.scrollTo(0, y);
        if (y >= document.body.scrollHeight) { clearInterval(t); res(); }
      }, 60);
    });
  });
  await page.waitForTimeout(600);

  // 1) 提醒条是否出现
  const tip = await page.evaluate(() => {
    const el = document.querySelector('.ask-tip');
    if (!el) return null;
    const cs = getComputedStyle(el);
    return { text: el.textContent.slice(0, 30), borderStyle: cs.borderStyle, color: cs.color };
  });
  console.log('ask-tip:', JSON.stringify(tip));

  // 2) 滚到某小节标题，看 active 胶囊样式
  await page.evaluate(() => {
    const h = document.querySelector('.b-section');
    if (h) window.scrollTo(0, h.getBoundingClientRect().top + window.scrollY - 90);
  });
  await page.waitForTimeout(2500); // 等补校完成
  const active = await page.evaluate(() => {
    const a = document.querySelector('.chapter-toc a.active');
    if (!a) return null;
    const cs = getComputedStyle(a);
    return { label: a.textContent, color: cs.color, bg: cs.backgroundColor, fw: cs.fontWeight, shadow: cs.boxShadow.slice(0, 40) };
  });
  console.log('active item:', JSON.stringify(active));
  await page.screenshot({ path: 'tools/shots/toc-active-solid.png', clip: { x: 0, y: 0, width: 420, height: 950 } });

  // 3) 滚到讨论区，看 toc-soc.active
  await page.evaluate(() => {
    const a = document.querySelector('.chapter-toc a.toc-soc');
    if (a) { const t = document.querySelector(a.getAttribute('href')); if (t) window.scrollTo(0, t.getBoundingClientRect().top + window.scrollY - 84); }
  });
  await page.waitForTimeout(2500);
  const socActive = await page.evaluate(() => {
    const a = document.querySelector('.chapter-toc a.toc-soc');
    if (!a) return null;
    const cs = getComputedStyle(a);
    return { cls: a.className, color: cs.color, bg: cs.backgroundColor };
  });
  console.log('toc-soc @discussion:', JSON.stringify(socActive));
  await page.screenshot({ path: 'tools/shots/toc-soc-active2.png', clip: { x: 0, y: 0, width: 420, height: 950 } });

  const errs = [];
  page.on('pageerror', e => errs.push(String(e)));
  await browser.close();
  console.log('done');
})().catch(e => { console.error(e); process.exit(1); });
