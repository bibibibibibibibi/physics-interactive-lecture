const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1400, height: 950 } });
  await page.goto('http://localhost:7100/learn.html?id=ch13&unit=1', { waitUntil: 'networkidle' });
  const info = await page.evaluate(() => {
    const a = document.querySelector('.chapter-toc a.toc-soc');
    const href = a && a.getAttribute('href');
    const t = href && document.querySelector(href);
    return {
      href: href,
      targetExists: !!t,
      targetTop: t ? t.getBoundingClientRect().top + window.scrollY : null,
      docH: document.body.scrollHeight,
      allToc: Array.from(document.querySelectorAll('.chapter-toc a')).map(x => ({ c: x.className, h: x.getAttribute('href') }))
    };
  });
  console.log(JSON.stringify(info, null, 1));
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
