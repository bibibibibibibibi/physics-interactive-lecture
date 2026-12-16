/* 学生视角巡检 · 第 3 站：作业 + 苏格拉底讨论 */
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

  /* --- 作业区结构 --- */
  const hw = await page.evaluate(() => {
    const q = s => document.querySelector(s);
    const qa = s => Array.from(document.querySelectorAll(s));
    return {
      note: q('.hw-note') ? q('.hw-note').textContent.slice(0, 50) : null,
      batchTitles: qa('.hw-batch-title, .hw-bt, h5').map(e => e.textContent.trim().slice(0, 40)).filter(t => /作业|第/.test(t)),
      items: qa('.hw-item').length,
      types: qa('.hw-item .hw-type, .hw-item [class*="type"]').map(e => e.textContent.trim()).slice(0, 10),
      due: qa('[class*="due"]').map(e => e.textContent.trim()),
      submitBtns: qa('button').filter(b => /提交/.test(b.textContent)).length,
      uploadInputs: qa('input[type="file"]').length,
      processBoxes: qa('textarea').length
    };
  });
  console.log('homework:', JSON.stringify(hw, null, 1));

  /* --- 答一道选择题并提交 --- */
  const answered = await page.evaluate(() => {
    const item = document.querySelector('.hw-item');
    if (!item) return null;
    const opt = item.querySelector('input[type="radio"], .hw-opt, label');
    if (opt) { (opt.tagName === 'INPUT' ? opt : opt.querySelector('input') || opt).click(); return 'clicked choice'; }
    const ta = item.querySelector('textarea');
    if (ta) { ta.value = '测试作答'; ta.dispatchEvent(new Event('input')); return 'filled text'; }
    return 'no input found';
  });
  console.log('answered:', answered);
  await page.screenshot({ path: 'tools/shots/walk/08-homework.png' });

  /* --- 苏格拉底讨论 --- */
  await page.evaluate(() => {
    const t = document.getElementById('sec-socratic');
    if (t) window.scrollTo(0, t.getBoundingClientRect().top + window.scrollY - 84);
  });
  await page.waitForTimeout(1200);
  const soc = await page.evaluate(() => {
    const qa = s => Array.from(document.querySelectorAll(s));
    return {
      chips: qa('.soc-chip, [class*="soc-topic"], [class*="chip"]').map(e => e.textContent.trim().slice(0, 24)).slice(0, 8),
      msgs: qa('.soc-msg, [class*="msg"]').length,
      input: !!document.querySelector('.soc-input, [class*="socratic"] textarea, [class*="socratic"] input')
    };
  });
  console.log('socratic:', JSON.stringify(soc, null, 1));
  await page.screenshot({ path: 'tools/shots/walk/09-socratic.png' });
  console.log('pageerrors:', errs.length ? errs : 'none');
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
