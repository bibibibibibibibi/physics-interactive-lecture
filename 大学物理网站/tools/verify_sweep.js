const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch();
  // 1) ch11 侧栏公式不再裁切
  let page = await browser.newPage({ viewport: { width: 1400, height: 950 } });
  await page.goto('http://localhost:7100/learn.html?id=ch11&unit=2', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1200);
  const mf = await page.evaluate(() =>
    Array.from(document.querySelectorAll('.mini-formula')).map(m => {
      const k = m.querySelector('.katex');
      return { tight: m.classList.contains('mf-tight'),
               over: k ? k.getBoundingClientRect().width > m.clientWidth - 24 : false };
    }));
  console.log('ch11 mini-formula:', JSON.stringify(mf));
  console.log('ch11 仍有溢出:', mf.some(x => x.over));
  await page.close();
  // 2) 主页「开始学习」与公式速查章链接
  page = await browser.newPage({ viewport: { width: 1400, height: 950 } });
  await page.goto('http://localhost:7100/index.html', { waitUntil: 'networkidle' });
  const home = await page.evaluate(() => document.querySelector('.cta-row .btn-primary').href);
  console.log('主页开始学习 →', home);
  await page.close();
  page = await browser.newPage({ viewport: { width: 1400, height: 950 } });
  await page.goto('http://localhost:7100/formulas.html', { waitUntil: 'networkidle' });
  await page.waitForTimeout(800);
  const fx = await page.evaluate(() =>
    Array.from(document.querySelectorAll('.fx-chapter h3 a')).slice(0, 3).map(a => a.getAttribute('href')));
  console.log('公式速查章链接 →', JSON.stringify(fx));
  await page.close();
  // 3) 单元末「本章完成·下一章」链接（ch15 无下一章，用 ch14 最后一单元验证）
  page = await browser.newPage({ viewport: { width: 1400, height: 950 } });
  await page.goto('http://localhost:7100/learn.html?id=ch14&unit=3', { waitUntil: 'networkidle' });
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(600);
  const next = await page.evaluate(() => {
    const a = document.querySelector('.unit-nav .ch-nav-link.next');
    return a ? a.getAttribute('href') : null;
  });
  console.log('ch14 末单元下一章 →', next);
  await page.close();
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
