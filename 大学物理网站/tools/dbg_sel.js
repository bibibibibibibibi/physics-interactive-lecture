const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1400, height: 950 } });
  await page.goto('http://localhost:7100/learn.html?id=ch07&unit=1', { waitUntil: 'networkidle' });
  await page.evaluate(async () => {
    await new Promise(res => {
      let y = 0;
      const t = setInterval(() => { y += 500; window.scrollTo(0, y);
        if (y >= document.body.scrollHeight) { clearInterval(t); res(); } }, 40);
    });
  });
  await page.waitForTimeout(500);
  const r = await page.evaluate(() => {
    const media = document.querySelectorAll('.b-media').length;
    // 逐条件复现划词逻辑
    const p = Array.from(document.querySelectorAll('.b-section p, .b-text'))
      .find(n => n.textContent.trim().length > 40);
    if (!p) return { media, err: 'no paragraph' };
    const textNode = Array.from(p.childNodes).find(n => n.nodeType === 3 && n.textContent.trim().length > 20) || p.firstChild;
    const range = document.createRange();
    range.setStart(textNode, 0);
    range.setEnd(textNode, Math.min(30, textNode.textContent.length));
    const sel = window.getSelection();
    sel.removeAllRanges(); sel.addRange(range);
    return {
      media,
      selText: sel.toString().slice(0, 20),
      collapsed: sel.isCollapsed,
      anchorInMain: document.querySelector('main').contains(sel.anchorNode),
      rect: (() => { const r = range.getBoundingClientRect(); return { w: r.width, h: r.height }; })()
    };
  });
  console.log(JSON.stringify(r));
  // 等 2 秒（不滚动、不点鼠标），再找浮钮
  await page.waitForTimeout(2000);
  const pop1 = await page.evaluate(() => !!document.querySelector('.sel-pop'));
  console.log('pop without mouseup event:', pop1);
  // 显式 dispatch
  await page.evaluate(() => document.dispatchEvent(new MouseEvent('mouseup', { bubbles: true })));
  await page.waitForTimeout(800);
  const pop2 = await page.evaluate(() => {
    const b = document.querySelector('.sel-pop');
    return b ? { text: b.textContent, w: b.getBoundingClientRect().width } : null;
  });
  console.log('pop after explicit mouseup:', JSON.stringify(pop2));
  if (pop2) await page.screenshot({ path: 'tools/shots/walk/06-selpop.png' });
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
