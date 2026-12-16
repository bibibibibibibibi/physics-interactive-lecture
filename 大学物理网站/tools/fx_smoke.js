const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push('JS: ' + e.message));
  await page.goto('http://localhost:7100/formulas.html', { waitUntil: 'networkidle' });
  await page.waitForTimeout(2500);
  const items = await page.locator('.fx-item').count();
  const rendered = await page.locator('.fx-item .katex').count();
  const count = await page.locator('#fx-count').textContent();
  const chips = await page.locator('.fx-chip').count();
  const subjects = await page.locator('.fx-subject').count();
  const chapters = await page.locator('.fx-chapter').count();
  console.log('公式卡片:', items, '| KaTeX 已渲染:', rendered);
  console.log('计数器:', count);
  console.log('学科 chips:', chips, '| 学科组:', subjects, '| 章组:', chapters);
  // 过滤测试
  await page.fill('#fx-q', '13-32');
  await page.waitForTimeout(600);
  const f1 = await page.locator('.fx-item').count();
  const meta = await page.locator('.fx-item .fx-meta').first().textContent();
  console.log('过滤 13-32 →', f1, '条 |', meta.trim());
  await page.fill('#fx-q', '高斯');
  await page.waitForTimeout(600);
  console.log('过滤 高斯 →', await page.locator('.fx-item').count(), '条');
  // 学科筛选测试
  await page.fill('#fx-q', '');
  await page.waitForTimeout(400);
  await page.locator('.fx-chip', { hasText: '热学' }).click();
  await page.waitForTimeout(600);
  console.log('筛选 热学 →', await page.locator('.fx-item').count(), '条 |', await page.locator('#fx-count').textContent());
  // 主页导航测试
  await page.goto('http://localhost:7100/', { waitUntil: 'networkidle' });
  const nav = await page.locator('.site-nav a.nav-link').evaluateAll(els => els.map(e => e.getAttribute('href')));
  console.log('主页导航链接:', JSON.stringify(nav));
  const cards = await page.locator('.subject-card').count();
  const chLinks = await page.locator('.ch-links a').count();
  console.log('学科卡片:', cards, '| 章节直达链接:', chLinks);
  console.log(errors.length ? '页面错误:\n' + errors.join('\n') : '无 JS 异常');
  await browser.close();
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
