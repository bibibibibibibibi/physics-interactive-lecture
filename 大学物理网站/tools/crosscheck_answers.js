// 作业答案 AI 交叉验算：node tools/crosscheck_answers.js <起始章> <章数>
// 对选择/填空/计算题，让 DeepSeek 独立求解并判定站内参考答案是否正确
// 结果增量写入 data/browser-audit/answer-crosscheck.json
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const RPT = path.join(ROOT, 'data', 'browser-audit', 'answer-crosscheck.json');
const KEY = JSON.parse(fs.readFileSync(path.join(ROOT, 'config.local.json'), 'utf-8')).deepseekApiKey;

const start = parseInt(process.argv[2] || '1', 10);
const count = parseInt(process.argv[3] || '5', 10);

function refOf(it) {
  if (it.type === 'choice') {
    const opts = (it.options || []).map((o, i) => String.fromCharCode(65 + i) + '. ' + o).join('；');
    return '选项：' + opts + '｜站内答案：' + String.fromCharCode(65 + (it.answer ?? it.correct ?? 0));
  }
  if (it.type === 'fill' && it.blanks) {
    return '站内参考答案（各空依次为）：' + it.blanks.map(b => b.answer).join('；') +
      '；解析：' + (it.explanation || '无');
  }
  return '站内参考答案：' + (it.answer !== undefined ? it.answer + (it.unit ? ' ' + it.unit : '') : '（见解析）') +
    '；解析：' + (it.solution || it.explanation || '无');
}

async function checkOne(ch, it, tag) {
  const prompt =
    '你是一位大学物理教师。请独立求解下面这道题（不要采信附带的站内答案），然后判定站内参考答案是否正确。\n' +
    '【题目】' + it.question + '\n【' + refOf(it) + '】\n' +
    '只输出 JSON：{"myAnswer":"你独立求得的答案（数值带单位/选项字母）","verdict":"correct|wrong|uncertain","reason":"判定理由，60字以内"}';
  const r = await fetch('https://api.deepseek.com/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + KEY },
    body: JSON.stringify({
      model: 'deepseek-chat', temperature: 0.1,
      response_format: { type: 'json_object' },
      messages: [{ role: 'user', content: prompt }]
    })
  });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  const d = await r.json();
  const raw = d.choices[0].message.content.replace(/^```(?:json)?|```$/gm, '').trim();
  const out = JSON.parse(raw);
  return { tag, chapter: ch, type: it.type, q: it.question.slice(0, 60), ...out };
}

(async () => {
  const results = fs.existsSync(RPT) ? JSON.parse(fs.readFileSync(RPT, 'utf-8')) : {};
  const tasks = [];
  for (let i = start; i < start + count && i <= 15; i++) {
    const ch = 'ch' + String(i).padStart(2, '0');
    if (results[ch]) { console.log(ch, '已有结果，跳过'); continue; }
    const c = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'chapters', ch + '.json'), 'utf-8'));
    c.blocks.filter(b => b.type === 'homework').forEach(h => (h.batches || []).forEach((bt, bi) =>
      (bt.items || []).forEach((it, ii) => {
        if (['choice', 'fill', 'calculation'].includes(it.type))
          tasks.push({ ch, it, tag: ch + ' 批' + (bi + 1) + ' 题' + (ii + 1) });
      })));
  }
  console.log('待验算', tasks.length, '题');
  const out = [];
  const CONC = 3;
  for (let i = 0; i < tasks.length; i += CONC) {
    const batch = await Promise.all(tasks.slice(i, i + CONC).map(t =>
      checkOne(t.ch, t.it, t.tag).catch(e => ({ tag: t.tag, chapter: t.ch, type: t.it.type, q: t.it.question.slice(0, 60), verdict: 'error', reason: String(e.message).slice(0, 80) }))));
    out.push(...batch);
    batch.forEach(r => console.log(r.tag, r.verdict, '|', (r.reason || '').slice(0, 50)));
  }
  // 按章合并
  out.forEach(r => {
    const ch = r.chapter;
    results[ch] = results[ch] || [];
    results[ch].push(r);
  });
  fs.writeFileSync(RPT, JSON.stringify(results, null, 2));
  const bad = out.filter(r => r.verdict !== 'correct');
  console.log('== 本批非 correct:', bad.length, bad.map(r => r.tag + ':' + r.verdict).join(' '));
})();
