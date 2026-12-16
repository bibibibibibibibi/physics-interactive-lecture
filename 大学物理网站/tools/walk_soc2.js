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
  const input = page.locator('.chat-input input').first();
  await input.fill('我觉得是因为电场建立的速度接近光速');
  await page.locator('.chat-input button, .chat-input + button').first().click().catch(async () => {
    await input.press('Enter');
  });
  await page.waitForTimeout(3000);
  const msgs = await page.evaluate(() =>
    Array.from(document.querySelectorAll('.chat-msg, [class*="chat"] [class*="msg"]'))
      .map(m => m.className.split(' ')[0] + '|' + m.textContent.replace(/\s+/g, ' ').slice(0, 46)).slice(-3));
  console.log('last msgs:', JSON.stringify(msgs, null, 1));
  await page.screenshot({ path: 'tools/shots/walk/09-socratic.png' });
  console.log('pageerrors:', errs.length ? errs : 'none');
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
