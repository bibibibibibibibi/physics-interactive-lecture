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
  await page.waitForTimeout(1000);
  await page.evaluate(() => {
    const t = document.getElementById('sec-exercises');
    window.scrollTo(0, t.getBoundingClientRect().top + window.scrollY - 84);
  });
  await page.waitForTimeout(600);

  // 作答：填空题填文本、选择题点第一个选项
  const ans = await page.evaluate(() => {
    const items = Array.from(document.querySelectorAll('.hw-item'));
    return items.map((it) => {
      const radio = it.querySelector('input[type="radio"]');
      if (radio) { radio.click(); return 'choice clicked'; }
      const inp = it.querySelector('input[type="text"], input:not([type])');
      if (inp) { inp.value = '1.5'; inp.dispatchEvent(new Event('input', { bubbles: true })); return 'fill typed'; }
      return 'unhandled: ' + it.querySelector('.hw-type').textContent;
    });
  });
  console.log('answers:', JSON.stringify(ans));
  await page.waitForTimeout(300);
  await page.screenshot({ path: 'tools/shots/walk/08-homework.png' });

  // 提交
  const submitted = await page.evaluate(() => {
    const btns = Array.from(document.querySelectorAll('button')).filter(b => /提交/.test(b.textContent));
    if (btns.length) { btns[0].click(); return btns.length; }
    return 0;
  });
  console.log('submit buttons:', submitted);
  await page.waitForTimeout(1500);
  const result = await page.evaluate(() => {
    const q = s => Array.from(document.querySelectorAll(s));
    return {
      results: q('.hw-result, [class*="result"], [class*="verdict"]').map(e => e.textContent.trim().slice(0, 30)),
      scoreShown: /分|✓|✗|对|错/.test(document.querySelector('.b-homework').textContent),
      answerFolded: q('.hw-item details, .hw-answer').length
    };
  });
  console.log('after submit:', JSON.stringify(result, null, 1));
  await page.screenshot({ path: 'tools/shots/walk/10-hw-result.png' });
  console.log('pageerrors:', errs.length ? errs : 'none');
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
