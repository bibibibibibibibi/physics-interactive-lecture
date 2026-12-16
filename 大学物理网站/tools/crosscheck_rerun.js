// 重验被误判的填空题（refOf 已修复读取 blanks/explanation），并原地更新报告
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const RPT = path.join(ROOT, 'data', 'browser-audit', 'answer-crosscheck.json');
const KEY = JSON.parse(fs.readFileSync(path.join(ROOT, 'config.local.json'), 'utf-8')).deepseekApiKey;
const FLAGGED = [
  ['ch01', 0, 1], ['ch02', 0, 1], ['ch03', 1, 1], ['ch06', 0, 1],
  ['ch10', 0, 1], ['ch10', 1, 1], ['ch11', 2, 1], ['ch13', 1, 1], ['ch14', 0, 1], ['ch15', 0, 1]
];
async function checkOne(ch, it, tag) {
  const ref = '站内参考答案（各空依次为）：' + it.blanks.map(b => b.answer).join('；') + '；解析：' + (it.explanation || '无');
  const prompt = '你是一位大学物理教师。请独立求解下面这道题（不要采信附带的站内答案），然后判定站内参考答案是否正确。\n【题目】' + it.question + '\n【' + ref + '】\n' +
    '只输出 JSON：{"myAnswer":"你独立求得的答案","verdict":"correct|wrong|uncertain","reason":"判定理由，60字以内"}';
  const r = await fetch('https://api.deepseek.com/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + KEY },
    body: JSON.stringify({ model: 'deepseek-chat', temperature: 0.1,
      response_format: { type: 'json_object' }, messages: [{ role: 'user', content: prompt }] })
  });
  const d = await r.json();
  return JSON.parse(d.choices[0].message.content.replace(/^```(?:json)?|```$/gm, '').trim());
}
(async () => {
  const results = JSON.parse(fs.readFileSync(RPT, 'utf-8'));
  for (const [ch, bi, ii] of FLAGGED) {
    const c = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'chapters', ch + '.json'), 'utf-8'));
    const it = c.blocks.find(b => b.type === 'homework').batches[bi].items[ii];
    const tag = ch + ' 批' + (bi + 1) + ' 题' + (ii + 1);
    const out = await checkOne(ch, it, tag);
    const entry = results[ch].find(r => r.tag === tag);
    if (entry) Object.assign(entry, out);
    console.log(tag, '→', out.verdict, '|', (out.reason || '').slice(0, 60));
  }
  fs.writeFileSync(RPT, JSON.stringify(results, null, 2));
  console.log('报告已更新');
})();
