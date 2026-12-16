const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1400, height: 950 } });
  await page.goto('http://localhost:7100/learn.html?id=ch12&unit=1', { waitUntil: 'networkidle' });
  await page.waitForTimeout(800);
  const r = await page.evaluate(() => {
    const h = Array.from(document.querySelectorAll('.b-section')).find(x => x.textContent.includes('12.1'));
    // 打印 h 的父容器子节点序列 + h 之后 8 个兄弟
    const parent = h.parentElement;
    return {
      hParentCls: parent.className,
      hIndex: Array.from(parent.children).indexOf(h),
      siblings: Array.from(parent.children).slice(0, 10).map(c => c.className.split(' ')[0] + '|' + c.textContent.replace(/\s+/g,'').slice(0, 14))
    };
  });
  console.log(JSON.stringify(r, null, 1));
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
