// 巡检后半程：ch11-ch15 + 移动端抽查 + 错误明细（接续 browser_audit.js 超时部分）
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const BASE = 'http://127.0.0.1:7100';
const OUT = path.join(__dirname, '..', 'data', 'browser-audit');
fs.mkdirSync(OUT, { recursive: true });

(async () => {
  const browser = await chromium.launch();
  const results = {};
  try { Object.assign(results, JSON.parse(fs.readFileSync(path.join(OUT, 'report2.json'), 'utf-8'))); } catch (e) {}

  async function auditPage(url, name, viewport) {
    const page = await browser.newPage({ viewport });
    const errors = [];
    page.on('pageerror', e => errors.push('JS: ' + String(e).slice(0, 200)));
    page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text().slice(0, 200)); });
    const failedReqs = [];
    page.on('requestfailed', r => failedReqs.push(r.url().slice(0, 120)));
    page.on('response', r => { if (r.status() >= 400) failedReqs.push(r.status() + ' ' + r.url().slice(0, 110)); });
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 }).catch(e => errors.push('goto: ' + e.message));
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 500) {
        window.scrollTo(0, y); await new Promise(r => setTimeout(r, 100));
      }
      window.scrollTo(0, 0);
      document.querySelectorAll('img[loading="lazy"]').forEach(i => { i.loading = 'eager'; });
    });
    await page.waitForLoadState('networkidle', { timeout: 8000 }).catch(() => {});
    await page.waitForTimeout(2000);
    const info = JSON.parse(await page.evaluate(() => {
      const imgs = [...document.images];
      return JSON.stringify({
        title: document.title,
        imgTotal: imgs.length,
        broken: imgs.filter(i => !i.complete || i.naturalWidth === 0)
          .map(i => (i.getAttribute('src') || '').split('/').slice(-2).join('/')),
        tiny: imgs.filter(i => i.complete && i.naturalWidth > 0 && i.naturalWidth < 100)
          .map(i => (i.getAttribute('src') || '').split('/').pop() + ' ' + i.naturalWidth + 'x' + i.naturalHeight),
        iframes: [...document.querySelectorAll('iframe')].map(f => ({
          src: (f.src || '').replace(/.*bvid=(\w+).*/i, 'bili:$1').slice(0, 50), w: f.offsetWidth, h: f.offsetHeight
        })),
        canvases: [...document.querySelectorAll('canvas')].map(c => ({ id: c.id || c.className, w: c.offsetWidth, h: c.offsetHeight })),
        overflowX: document.documentElement.scrollWidth > window.innerWidth + 2,
        bodyH: document.body.scrollHeight
      });
    }));
    const shotPath = path.join(OUT, name + (viewport.width < 800 ? '-mobile' : '') + '.png');
    await page.screenshot({ path: shotPath });
    await page.close();
    return { errors, failedReqs, info, shot: shotPath };
  }

  for (const ch of ['ch11', 'ch12', 'ch13', 'ch14', 'ch15']) {
    results[ch] = await auditPage(BASE + '/chapter.html?id=' + ch, ch, { width: 1440, height: 900 });
    const r = results[ch];
    console.log(ch, '| img', r.info.imgTotal, 'broken', r.info.broken.length,
      '| iframe', r.info.iframes.length, '| canvas', r.info.canvases.length,
      '| err', r.errors.length, '| reqFail', r.failedReqs.length);
    if (r.errors.length) console.log('  错误明细:', JSON.stringify(r.errors.slice(0, 3)));
    if (r.info.broken.length) console.log('  坏图:', JSON.stringify(r.info.broken.slice(0, 5)));
  }
  for (const [ch, name] of [['index.html', 'index-mobile'], ['chapter.html?id=ch08', 'ch08-mobile'],
    ['chapter.html?id=ch12', 'ch12-mobile'], ['chapter.html?id=ch13', 'ch13-mobile']]) {
    results[name] = await auditPage(BASE + '/' + ch, name.replace('-mobile', ''), { width: 390, height: 844 });
    console.log(name, '| overflowX', results[name].info.overflowX, '| broken', results[name].info.broken.length,
      '| err', results[name].errors.length);
  }
  // 首页桌面截图补拍（前半程已存）
  fs.writeFileSync(path.join(OUT, 'report2.json'), JSON.stringify(results, null, 2));
  console.log('DONE');
  await browser.close();
})();
