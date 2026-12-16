const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1400, height: 950 } });
  const errs = [];
  page.on('pageerror', e => errs.push(String(e).slice(0, 120)));
  await page.goto('http://localhost:7100/learn.html?id=ch07&unit=1', { waitUntil: 'networkidle' });
  await page.evaluate(async () => {
    await new Promise(res => {
      let y = 0;
      const t = setInterval(() => { y += 600; window.scrollTo(0, y);
        if (y >= document.body.scrollHeight) { clearInterval(t); res(); } }, 40);
    });
  });
  await page.evaluate(() => {
    const t = document.getElementById('sec-socratic');
    window.scrollTo(0, t.getBoundingClientRect().top + window.scrollY - 84);
  });
  await page.waitForTimeout(1500);
  // 发一条学生回复
  const before = await page.evaluate(() => document.querySelectorAll('[class*="soc"] [class*="msg"], .soc-msg').length);
  const sent = await page.evaluate(() => {
    const box = document.querySelector('#sec-socratic ~ div textarea, .socratic textarea, [class*="socratic"] textarea, .soc-input textarea, .soc-input');
    if (!box) return 'no input';
    box.value = '我觉得是因为电场建立的速度很快';
    box.dispatchEvent(new Event('input', { bubbles: true }));
    const btn = Array.from(document.querySelectorAll('button')).filter(b => /发送|追问|回复/.test(b.textContent))[0];
    if (btn) { btn.click(); return 'sent via ' + btn.textContent.trim(); }
    // 回车兜底
    box.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    return 'enter sent';
  });
  console.log('msgs before:', before, '| sent:', sent);
  await page.waitForTimeout(2500);
  const after = await page.evaluate(() => {
    const msgs = Array.from(document.querySelectorAll('.soc-msg, [class*="soc"] [class*="msg"]'));
    return msgs.map(m => m.textContent.replace(/\s+/g, ' ').slice(0, 50)).slice(-4);
  });
  console.log('msgs after:', JSON.stringify(after, null, 1));
  await page.screenshot({ path: 'tools/shots/walk/09-socratic.png' });
  console.log('pageerrors:', errs.length ? errs : 'none');
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
