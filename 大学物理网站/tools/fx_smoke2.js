const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push('JS: ' + e.message));
  await page.goto('http://localhost:7100/formulas.html', { waitUntil: 'networkidle' });
  await page.waitForTimeout(2500);
  console.log('公式卡片:', await page.locator('.fx-item').count(),
              '| KaTeX 已渲染:', await page.locator('.fx-item .katex').count());
  // 节归属检查
  await page.fill('#fx-q', '13-32');
  await page.waitForTimeout(600);
  console.log('过滤 13-32 →', await page.locator('.fx-item').count(), '条 |',
              (await page.locator('.fx-item .fx-meta').first().textContent()).trim());
  await page.fill('#fx-q', '高斯');
  await page.waitForTimeout(600);
  console.log('过滤 高斯 →', await page.locator('.fx-item').count(), '条');
  await page.fill('#fx-q', '卡诺');
  await page.waitForTimeout(600);
  console.log('过滤 卡诺 →', await page.locator('.fx-item').count(), '条');
  // 找出未渲染的卡片
  await page.fill('#fx-q', '');
  await page.waitForTimeout(2500);
  const unrendered = await page.evaluate(() => {
    const out = [];
    document.querySelectorAll('.fx-item').forEach(el => {
      if (!el.querySelector('.katex')) {
        out.push((el.querySelector('.fx-meta') || {}).textContent + ' :: ' +
                 el.firstChild.textContent.slice(0, 90));
      }
    });
    return out;
  });
  console.log('未渲染卡片', unrendered.length, '张:');
  unrendered.forEach(u => console.log('  ', u.trim()));
  console.log(errors.length ? '页面错误:\n' + errors.join('\n') : '无 JS 异常');
  await browser.close();
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
