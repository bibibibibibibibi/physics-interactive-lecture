// DeepSeek 三链路批量实测：node tools/ai_e2e_all.js <起始章号> <章数>
// 结果增量写入 data/browser-audit/ai-e2e-all.json，可分批续跑
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const OUT = path.join(__dirname, '..', 'data', 'browser-audit');
const RPT = path.join(OUT, 'ai-e2e-all.json');

const start = parseInt(process.argv[2] || '1', 10);
const count = parseInt(process.argv[3] || '4', 10);
const chapters = Array.from({ length: count }, (_, i) => 'ch' + String(start + i).padStart(2, '0'))
  .filter(c => parseInt(c.slice(2), 10) <= 15);

const D = '.explain-drawer.open';

(async () => {
  const results = fs.existsSync(RPT) ? JSON.parse(fs.readFileSync(RPT, 'utf-8')) : {};
  const b = await chromium.launch();

  for (const ch of chapters) {
    const v = { chapter: ch, ts: new Date().toISOString() };
    const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
    try {
      await p.goto('http://127.0.0.1:7100/chapter.html?id=' + ch, { waitUntil: 'domcontentloaded', timeout: 30000 });
      await p.waitForTimeout(1800);

      const lastAI = () => p.evaluate(() => {
        const d = document.querySelector('.explain-drawer.open');
        if (!d) return null;
        const ais = d.querySelectorAll('.chat-msg.ai');
        const last = ais[ais.length - 1];
        return {
          n: ais.length,
          reply: last && last.querySelector('.bubble') ? last.querySelector('.bubble').textContent.slice(0, 120) : '',
          demo: !!(last && last.querySelector('.meta')) ||
                (last ? (last.textContent.includes('演示模式')) : false)
        };
      });

      /* 1 讨论本节 */
      await p.evaluate(() => { document.querySelector('.sec-discuss').scrollIntoView({ block: 'center' }); });
      await p.click('.sec-discuss');
      await p.waitForSelector(D + ' .chat-input input', { timeout: 8000 });
      await p.waitForFunction(() => document.querySelectorAll('.explain-drawer.open .chat-msg.ai').length >= 1, undefined, { timeout: 60000 });
      await p.fill(D + ' .chat-input input', '这一节最核心的物理思想是什么？我还是没抓住。');
      await p.click(D + ' .chat-send');
      await p.waitForFunction(() => document.querySelectorAll('.explain-drawer.open .chat-msg.ai').length >= 2, undefined, { timeout: 60000 });
      const r1 = await lastAI();
      v.discuss = { pass: !!r1.reply && !r1.demo, reply: r1.reply };

      /* 2 展开讲解（通俗→严格两档） */
      await p.click(D + ' .ed-close');
      await p.waitForTimeout(400);
      await p.evaluate(() => { document.querySelector('.explain-btn').scrollIntoView({ block: 'center' }); });
      await p.click('.explain-btn');
      await p.waitForFunction(() => document.querySelectorAll('.explain-drawer.open .chat-msg.ai').length >= 1, undefined, { timeout: 60000 });
      const r2a = await lastAI();
      await p.click(D + ' .ed-modes button[data-d="strict"]');
      await p.waitForFunction(() => document.querySelectorAll('.explain-drawer.open .chat-msg.ai').length >= 2, undefined, { timeout: 60000 });
      const r2b = await lastAI();
      v.expand = { pass: !!r2a.reply && !!r2b.reply && !r2a.demo && !r2b.demo,
                   easy: r2a.reply.slice(0, 60), strict: r2b.reply.slice(0, 60) };
      await p.click(D + ' .ed-close');
      await p.waitForTimeout(400);

      /* 3 AI 批改（张冠李戴法：填一段与本章无关的正确公式过程，看 AI 是否识别） */
      await p.evaluate(() => {
        const ta = document.querySelector('.hw-process-text');
        const det = ta.closest('details'); if (det) det.open = true;
        ta.scrollIntoView({ block: 'center' });
      });
      await p.waitForTimeout(400);
      await p.fill('.hw-process-text', 'W = nRT ln(V2/V1) = 1×8.31×300×ln2 ≈ 1729 J');
      await p.evaluate(() => {
        const btn = document.querySelector('.hw-submit');
        const det = btn.closest('details'); if (det) det.open = true;
        btn.scrollIntoView({ block: 'center' });
      });
      await p.click('.hw-submit');
      await p.waitForFunction(() => {
        const ta = document.querySelector('.hw-process-text');
        if (!ta) return false;
        const q = ta.closest('details') || ta.parentElement;
        const t = q.textContent;
        return !t.includes('批改中') && (t.includes('过程评判') || t.includes('演示模式'));
      }, undefined, { timeout: 120000 });
      const r3 = await p.evaluate(() => {
        const ta = document.querySelector('.hw-process-text');
        const q = ta.closest('details') || ta.parentElement;
        const m = q.textContent.replace(/\s+/g, ' ').match(/过程评判[：:](.{20,220})/);
        return { review: m ? m[1].slice(0, 120) : q.textContent.slice(0, 120),
                 demo: q.textContent.includes('演示模式') };
      });
      v.grade = { pass: !r3.demo && r3.review.length > 15, review: r3.review };
    } catch (e) {
      v.error = String(e.message || e).slice(0, 200);
    }
    results[ch] = v;
    fs.writeFileSync(RPT, JSON.stringify(results, null, 2));
    console.log(ch, '| 讨论', v.discuss ? (v.discuss.pass ? '✓' : '✗') : '-',
      '| 讲解', v.expand ? (v.expand.pass ? '✓' : '✗') : '-',
      '| 批改', v.grade ? (v.grade.pass ? '✓' : '✗') : '-',
      v.error ? '| ERR ' + v.error : '');
    await p.close();
  }
  await b.close();
  console.log('DONE →', RPT);
})();
