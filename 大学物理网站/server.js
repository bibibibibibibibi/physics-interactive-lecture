// 开发服务器：静态文件 + AI 后端（DeepSeek）
// 用法：npm run dev -- --port 7100 --host 127.0.0.1
//
// AI 配置（优先级：环境变量 > config.local.json）：
//   DEEPSEEK_API_KEY   DeepSeek API Key
//   DEEPSEEK_MODEL     模型名，默认 deepseek-chat（DeepSeek 官方 API 目前无 "v4 flash"，
//                      deepseek-chat 即最新的 V3.x 快速对话模型；推理模型为 deepseek-reasoner）
// 未配置 Key 时 /api/* 返回 503，前端自动进入演示模式。
const http = require('http');
const fs = require('fs');
const path = require('path');

const args = process.argv.slice(2);
function arg(name, dflt) {
  const i = args.indexOf('--' + name);
  return i >= 0 && args[i + 1] ? args[i + 1] : dflt;
}
// 兼容 --port=7100 形式
function argEq(name, dflt) {
  const hit = args.find(a => a.startsWith('--' + name + '='));
  return hit ? hit.split('=')[1] : dflt;
}
const PORT = Number(arg('port', argEq('port', 7100)));
const HOST = arg('host', argEq('host', '127.0.0.1'));
const ROOT = __dirname;

/* ---------- AI 配置 ---------- */
let localConf = {};
try { localConf = JSON.parse(fs.readFileSync(path.join(ROOT, 'config.local.json'), 'utf-8')); } catch (e) {}
const API_KEY = process.env.DEEPSEEK_API_KEY || localConf.deepseekApiKey || '';
const MODEL = process.env.DEEPSEEK_MODEL || localConf.deepseekModel || 'deepseek-chat';
const API_URL = 'https://api.deepseek.com/chat/completions';

/* ---------- LMS 后端（Prisma + SQLite，学生×章×课次归档） ---------- */
const lms = require('./lms');
lms.init(localConf);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.wav': 'audio/wav',
  '.mp3': 'audio/mpeg',
  '.yaml': 'text/yaml; charset=utf-8',
  '.yml': 'text/yaml; charset=utf-8'
};

/* ---------- DeepSeek 调用 ---------- */
async function deepseek(messages, opts) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 45000);
  try {
    const r = await fetch(API_URL, {
      method: 'POST',
      signal: ctrl.signal,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + API_KEY
      },
      body: JSON.stringify(Object.assign({
        model: MODEL,
        messages: messages,
        temperature: 0.7,
        max_tokens: 2000
      }, opts || {}))
    });
    if (!r.ok) throw new Error('DeepSeek HTTP ' + r.status + ' ' + (await r.text()).slice(0, 200));
    const data = await r.json();
    return data.choices && data.choices[0] && data.choices[0].message
      ? data.choices[0].message.content : '(空回复)';
  } finally {
    clearTimeout(timer);
  }
}

/* ---------- 路由：POST /api/chat（讨论 / 展开讲解） ---------- */
async function handleChat(body, res) {
  const ctx = body.context || {};
  let sys;
  if (body.mode === 'summarize') {
    /* 教师端：总结一场苏格拉底式讨论（输入为多名学生的对话摘要） */
    sys = '你是大学物理课程的 AI 助教，正在为教师总结一场苏格拉底式讨论。' +
      '章节：' + (body.chapter || '') + '，话题：' + (body.topic || '') + '。\n' +
      '根据多位学生与 AI 助教的对话记录，输出三节：' +
      '一、学生整体理解水平（一两句）；二、典型误区或卡壳点（列 2-3 条）；' +
      '三、建议课堂重申的要点（列 2-3 条）。中文，350 字以内，直接分节输出。';
  } else if (body.mode === 'expand') {
    const depthMap = {
      easy: '用最通俗的语言解释，多用生活类比，少用公式。',
      strict: '给出严格的物理与数学推导，公式用 LaTeX 表示（$...$ 行内，$$...$$ 独立）。',
      quiz: '围绕该知识点出一道有代表性的例题，先不要给答案，等学生作答后再点评。'
    };
    sys = '你是大学物理课程的 AI 助教，正在为学生讲解课文片段。' +
      '章节：' + (body.chapter || '') + '，小节：' + (ctx.section || '') + '。\n' +
      '学生点按的原文片段：「' + (ctx.text || '').slice(0, 800) + '」\n' +
      (depthMap[body.depth] || depthMap.easy) +
      '讲解后鼓励学生继续追问。回答用中文，控制在 300 字以内。';
  } else {
    sys = '你是大学物理课程的苏格拉底式 AI 助教。章节：' + (body.chapter || '') +
      (body.topic ? '，讨论话题：' + body.topic : '') + '。\n' +
      '规则：绝不直接给出答案或完整推导；每次只提一个引导性问题，' +
      '根据学生的回答决定下一步引导方向；学生完全卡住时可以给方向性提示。' +
      '回答用中文，简短（150 字以内）。';
  }
  const msgs = [{ role: 'system', content: sys }].concat(
    (body.messages || []).slice(-12).map(m => ({
      role: m.role === 'assistant' ? 'assistant' : 'user',
      /* 总结模式要读整场对话摘要，放宽到 15000 字 */
      content: String(m.content || '').slice(0, body.mode === 'summarize' ? 15000 : 2000)
    }))
  );
  const reply = await deepseek(msgs);
  res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify({ reply: reply, model: MODEL }));
}

/* ---------- 路由：POST /api/grade（作业 AI 批改） ---------- */
async function handleGrade(body, res) {
  const hasImages = Array.isArray(body.processImages) && body.processImages.length > 0;
  const isProcessReview = body.mode === 'process-review';
  const sys = '你是大学物理课程的 AI 助教，负责批改学生作业。' +
    '只输出 JSON，不要输出任何其他文字。';
  const user =
    '【题目】' + (body.question || '') + '\n' +
    (isProcessReview
      ? '【学生最终数值答案】' + (body.numericAnswer || '（未填）') + '\n'
      : '') +
    '【学生作答/过程】\n' + (body.processText || body.studentAnswer || '（未填写文字过程）') + '\n' +
    (hasImages
      ? '【说明】学生另上传了 ' + body.processImages.length + ' 张过程图片；当前模型无法读取图片，' +
        '请仅依据文字过程批改，并在反馈中提醒学生：图片未被审阅。\n'
      : '') +
    '【评分点（rubric）】' + (body.rubric || '（无，按参考答案整体评判）') + '\n' +
    '【参考答案】' + (body.reference || '（无）') + '\n' +
    '【满分】' + (body.maxScore || 10) + '\n' +
    '请输出 JSON：' +
    (isProcessReview
      ? '{"processReview": "对计算过程的逐步点评：列式是否正确、单位换算、中间结果，指出出错步骤（若无错误则说明）。200 字以内。"}'
      : '{"score": 得分(数字), "maxScore": ' + (body.maxScore || 10) +
        ', "feedback": "总体评语（150 字以内）", "rubricBreakdown": [{"item": "评分点描述", "score": 得分, "max": 该点满分, "passed": true/false}]}');
  const raw = await deepseek([
    { role: 'system', content: sys },
    { role: 'user', content: user }
  ], { temperature: 0.2, response_format: { type: 'json_object' } });
  /* 尽力解析模型输出为 JSON */
  let out;
  try {
    out = JSON.parse(raw.replace(/^```(?:json)?|```$/gm, '').trim());
  } catch (e) {
    out = isProcessReview ? { processReview: raw } : { score: 0, maxScore: body.maxScore || 10, feedback: raw };
  }
  res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(out));
}

/* ---------- 请求处理 ---------- */
function readBody(req) {
  return new Promise((resolve, reject) => {
    let buf = '';
    req.on('data', c => {
      buf += c;
      if (buf.length > 8 * 1024 * 1024) { reject(new Error('body too large')); req.destroy(); }
    });
    req.on('end', () => {
      try { resolve(buf ? JSON.parse(buf) : {}); } catch (e) { reject(e); }
    });
    req.on('error', reject);
  });
}

http.createServer(async (req, res) => {
  const urlPath = decodeURIComponent(req.url.split('?')[0]);

  /* API 接口（LMS 先行，AI 接口保持原逻辑；body 只读一次） */
  if (urlPath.startsWith('/api/')) {
    let body = {};
    if (req.method === 'POST') {
      try { body = await readBody(req); } catch (e) {
        res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ error: 'bad json' }));
        return;
      }
    }
    if (await lms.handle(req, res, urlPath, body)) return;

    if (req.method === 'POST' && (urlPath === '/api/chat' || urlPath === '/api/grade')) {
      if (!API_KEY) {
        res.writeHead(503, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ error: 'DEEPSEEK_API_KEY 未配置，前端将使用演示模式' }));
        return;
      }
      try {
        if (urlPath === '/api/chat') await handleChat(body, res);
        else await handleGrade(body, res);
      } catch (e) {
        res.writeHead(502, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ error: String(e.message || e) }));
      }
      return;
    }
    res.writeHead(404, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ error: 'unknown api: ' + urlPath }));
    return;
  }

  /* 静态文件 */
  let p = urlPath === '/' ? '/index.html' : urlPath;
  const file = path.normalize(path.join(ROOT, p));
  if (!file.startsWith(ROOT)) { res.writeHead(403); res.end('Forbidden'); return; }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); res.end('Not Found: ' + p); return; }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream' });
    res.end(data);
  });
}).listen(PORT, HOST, () => {
  console.log(`大学物理网站 dev server → http://${HOST}:${PORT}/`);
  console.log('LMS 后端已挂载（/api/register /api/login /api/submissions /api/grades.csv）');
  console.log(API_KEY
    ? `AI 后端已启用：DeepSeek ${MODEL}`
    : 'AI 后端未配置（DEEPSEEK_API_KEY 缺失），前端将以演示模式运行');
});
