// 全站浏览器自动巡检：15 章 + 首页
// 检查项：JS 错误 / 图片加载失败 / 视频 iframe / 画布与动画 / 目录 scroll-spy / 移动端排版
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const BASE = 'http://127.0.0.1:7100';
const OUT = path.join(__dirname, '..', 'data', 'browser-audit');
fs.mkdirSync(OUT, { recursive: true });

const CHAPTERS = Array.from({ length: 15 }, (_, i) => 'ch' + String(i + 1).padStart(2, '0'));

(async () => {
  const browser = await chromium.launch();
  const results = {};

  async function auditPage(url, name, viewport) {
    const page = await browser.newPage({ viewport });
    const errors = [];
    page.on('pageerror', e => errors.push('JS: ' + String(e).slice(0, 200)));
    page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text().slice(0, 200)); });
    const failedReqs = [];
    page.on('requestfailed', r => failedReqs.push(r.url().slice(0, 120)));
    page.on('response', r => { if (r.status() >= 400) failedReqs.push(r.status() + ' ' + r.url().slice(0, 110)); });

    await page.goto(url, { waitUntil: 'networkidle', timeout: 45000 }).catch(e => errors.push('goto: ' + e.message));
    // 全程慢速滚动触发懒加载，再强制所有图片立即加载，等加载稳定后统计
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 500) {
        window.scrollTo(0, y); await new Promise(r => setTimeout(r, 120));
      }
      window.scrollTo(0, 0);
      document.querySelectorAll('img[loading="lazy"]').forEach(i => { i.loading = 'eager'; });
    });
    await page.waitForLoadState('networkidle', { timeout: 8000 }).catch(() => {});
    await page.waitForTimeout(2500);

    const info = await page.evaluate(() => {
      const imgs = [...document.images];
      const broken = imgs.filter(i => !i.complete || i.naturalWidth === 0)
        .map(i => (i.getAttribute('src') || '').split('/').slice(-2).join('/'));
      const tiny = imgs.filter(i => i.complete && i.naturalWidth > 0 && i.naturalWidth < 100)
        .map(i => (i.getAttribute('src') || '').split('/').pop() + ' ' + i.naturalWidth + 'x' + i.naturalHeight);
      const iframes = [...document.querySelectorAll('iframe')].map(f => ({
        src: (f.src || '').replace(/https?:\/\/player\.bilibili\.com\S*?bvid=(\w+)\S*/i, 'bili:$1').slice(0, 60),
        w: f.offsetWidth, h: f.offsetHeight
      }));
      const canvases = [...document.querySelectorAll('canvas')].map(c => ({
        id: c.id || c.className, w: c.offsetWidth, h: c.offsetHeight
      }));
      // 横向溢出检查（移动端排版关键）
      const overflowX = document.documentElement.scrollWidth > window.innerWidth + 2;
      const overflowEls = [...document.querySelectorAll('body *')]
        .filter(el => el.scrollWidth > window.innerWidth + 4 && el.offsetWidth >= window.innerWidth - 2)
        .slice(0, 5).map(el => el.tagName + '.' + String(el.className).split(' ')[0]);
      // 目录 scroll-spy 联动
      const navLinks = [...document.querySelectorAll('.toc a, nav a, .sidebar a')].length;
      return JSON.stringify({
        title: document.title,
        imgTotal: imgs.length, broken, tiny,
        iframes, canvases,
        overflowX, overflowEls, navLinks,
        bodyH: document.body.scrollHeight
      });
    });

    // 动画活性：对有 canvas 的页面，截取同一画布区域两次比较像素
    let animCheck = null;
    const parsed = JSON.parse(info);
    if (parsed.canvases.length > 0) {
      const shots = [];
      for (let k = 0; k < 2; k++) {
        const buf = await page.screenshot({ fullPage: false });
        shots.push(buf);
        await page.waitForTimeout(1200);
      }
      animCheck = Buffer.compare(shots[0], shots[1]) !== 0 ? 'viewport-pixels-change' : 'static';
    }

    // 截屏（首屏）
    const shotPath = path.join(OUT, name + (viewport.width < 800 ? '-mobile' : '') + '.png');
    await page.screenshot({ path: shotPath });

    await page.close();
    return { errors, failedReqs, info: parsed, animCheck, shot: shotPath };
  }

  // 首页
  results['index'] = await auditPage(BASE + '/index.html', 'index', { width: 1440, height: 900 });

  // 各章节：桌面端
  for (const ch of CHAPTERS) {
    results[ch] = await auditPage(BASE + '/chapter.html?id=' + ch, ch, { width: 1440, height: 900 });
    const r = results[ch];
    console.log(ch, '| img', r.info.imgTotal, 'broken', r.info.broken.length,
      '| iframe', r.info.iframes.length, '| canvas', r.info.canvases.length,
      '| err', r.errors.length, '| reqFail', r.failedReqs.length, '| anim', r.animCheck);
  }

  // 移动端抽查：首页 + 3 章（含仿真多的 ch12/ch13 与最新 ch08）
  results['index-mobile'] = await auditPage(BASE + '/index.html', 'index', { width: 390, height: 844 });
  for (const ch of ['ch08', 'ch12', 'ch13']) {
    results[ch + '-mobile'] = await auditPage(BASE + '/chapter.html?id=' + ch, ch, { width: 390, height: 844 });
    console.log(ch + '-mobile', '| overflowX', results[ch + '-mobile'].info.overflowX,
      '| err', results[ch + '-mobile'].errors.length);
  }

  fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(results, null, 2));
  console.log('DONE →', path.join(OUT, 'report.json'));
  await browser.close();
})();
