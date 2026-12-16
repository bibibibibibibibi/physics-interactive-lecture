// 移动端（390×844）15 章补全巡检：横向溢出 + JS 错误 + 截图
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const OUT = path.join(__dirname, '..', 'data', 'browser-audit');
(async () => {
  const b = await chromium.launch();
  const report = {};
  for (let i = 1; i <= 15; i++) {
    const ch = 'ch' + String(i).padStart(2, '0');
    const p = await b.newPage({ viewport: { width: 390, height: 844 } });
    const errors = [];
    p.on('pageerror', e => errors.push(String(e).slice(0, 150)));
    await p.goto('http://127.0.0.1:7100/chapter.html?id=' + ch, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await p.waitForTimeout(2500);
    // 慢速全程滚动触发懒加载
    await p.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 60)); }
      window.scrollTo(0, 0);
      document.querySelectorAll('img[loading="lazy"]').forEach(x => x.loading = 'eager');
    });
    await p.waitForLoadState('networkidle', { timeout: 6000 }).catch(() => {});
    await p.waitForTimeout(1500);
    const r = await p.evaluate(() => {
      const vw = window.innerWidth;
      // 找出导致横向溢出的具体元素
      const wide = [...document.querySelectorAll('body *')]
        .filter(el => el.getBoundingClientRect().width > vw + 2)
        .slice(0, 4).map(el => el.tagName + '.' + String(el.className).split(' ')[0] + '(' + Math.round(el.getBoundingClientRect().width) + 'px)');
      return {
        overflowX: document.documentElement.scrollWidth > vw + 2,
        wide,
        broken: [...document.images].filter(x => !x.complete || x.naturalWidth === 0).length,
        iframes: document.querySelectorAll('iframe').length
      };
    });
    await p.screenshot({ path: path.join(OUT, ch + '-mobile.png') });
    report[ch] = { ...r, errors };
    console.log(ch, '| 溢出', r.overflowX ? '✗ ' + JSON.stringify(r.wide) : '无', '| 坏图', r.broken, '| iframe', r.iframes, '| JS错', errors.length);
    await p.close();
  }
  fs.writeFileSync(path.join(OUT, 'mobile-report.json'), JSON.stringify(report, null, 2));
  console.log('DONE');
  await b.close();
})();
