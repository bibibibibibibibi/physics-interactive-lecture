/* ============================================================
 * tools/sim_students.js — 仿真 10 名学生完成 ch07 第 1 次课完整学习
 * 走真实接口：注册 → 作业提交（含 1 人二次重交、1 人漏答）→
 * 苏格拉底讨论（真实 /api/chat 多轮对话）→ 划词问 AI（expand 模式）。
 * 数据写入共享的 data/lms.db，教师工作台立即可见。
 * 运行：node server.js --port 7200 & 然后 node tools/sim_students.js
 * ============================================================ */
'use strict';
const fs = require('fs');
const path = require('path');

const BASE = process.env.SIM_BASE || 'http://localhost:7200';
const CH = 'ch07', UNIT = 1;

const STUDENTS = [
  { sid: '20260101', name: '陈雨桐', cls: '物理2401', lvl: 'strong' },
  { sid: '20260102', name: '刘子墨', cls: '物理2401', lvl: 'strong' },
  { sid: '20260103', name: '王梓涵', cls: '物理2401', lvl: 'mid' },
  { sid: '20260104', name: '李思远', cls: '物理2401', lvl: 'mid' },
  { sid: '20260105', name: '赵欣怡', cls: '物理2401', lvl: 'weak' },
  { sid: '20260201', name: '孙浩然', cls: '物理2402', lvl: 'strong' },
  { sid: '20260202', name: '周梦琪', cls: '物理2402', lvl: 'mid' },
  { sid: '20260203', name: '吴俊杰', cls: '物理2402', lvl: 'mid' },
  { sid: '20260204', name: '郑晓婷', cls: '物理2402', lvl: 'weak' },
  { sid: '20260205', name: '黄志豪', cls: '物理2402', lvl: 'weak' }
];
/* 特殊行为：刘子墨 交两次（v2 改对）；赵欣怡 q2 漏答；黄志豪 不做划词问答 */

async function api(token, url, method, payload) {
  const r = await fetch(BASE + url, {
    method: method || 'GET',
    headers: Object.assign(
      token ? { 'Authorization': 'Bearer ' + token } : {},
      payload ? { 'Content-Type': 'application/json' } : {}),
    body: payload ? JSON.stringify(payload) : undefined
  });
  const j = await r.json().catch(() => null);
  if (!r.ok) throw new Error(url + ' HTTP ' + r.status + ' ' + JSON.stringify(j));
  return j;
}
const sleep = ms => new Promise(r => setTimeout(r, ms));

/* 从章节数据取一段真实课文做划词片段（blocks 扁平结构，字段为 html） */
function pickText() {
  const d = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'chapters', CH + '.json'), 'utf-8'));
  const texts = [];
  let sec = '7.1';
  (d.blocks || []).forEach(b => {
    if (b.type === 'section') sec = b.number || sec;
    if (b.type === 'text' && b.html) {
      const plain = b.html.replace(/<[^>]+>/g, '').replace(/\$+/g, '').trim();
      if (plain.length > 80 && plain.length < 600) texts.push({ sec, content: plain });
    }
  });
  return texts;
}

/* 按水平生成作业作答与本地判分（镜像 homework.js 的判分结构） */
function buildHomework(stu) {
  const strong = stu.lvl === 'strong', mid = stu.lvl === 'mid';
  const answers = {}, grading = {};
  let score = 0;

  // q0 fill：教材习题 7-6，正确 4.0
  const q0ok = strong ? true : mid ? Math.random() < 0.7 : Math.random() < 0.35;
  answers.q0 = { type: 'fill', value: [q0ok ? '4.0' : (Math.random() < 0.5 ? '2.0' : '240')] };
  grading.q0 = q0ok ? { ok: true, score: 1, maxScore: 1 } : { ok: false, score: 0, maxScore: 1, wrongBlank: 1 };
  score += grading.q0.score;

  // q1 choice：电动势概念，正确选项 B（index 1）
  const q1ok = strong ? true : mid ? Math.random() < 0.8 : Math.random() < 0.4;
  const q1v = q1ok ? 1 : [0, 2, 3][Math.floor(Math.random() * 3)];
  answers.q1 = { type: 'choice', value: String(q1v) };
  grading.q1 = q1v === 1 ? { ok: true, score: 1, maxScore: 1 } : { ok: false, score: 0, maxScore: 1 };
  score += grading.q1.score;

  // q2 fill：电子漂移速率，正确 1.5（赵欣怡漏答）
  if (stu.name === '赵欣怡') {
    answers.q2 = { type: 'fill', value: [''] };
    grading.q2 = { pending: '请填写第 1 空' };
  } else {
    const q2ok = strong ? true : mid ? Math.random() < 0.6 : Math.random() < 0.3;
    answers.q2 = { type: 'fill', value: [q2ok ? '1.5' : (Math.random() < 0.5 ? '3.0' : '0.75')] };
    grading.q2 = q2ok ? { ok: true, score: 1, maxScore: 1 } : { ok: false, score: 0, maxScore: 1, wrongBlank: 1 };
    score += grading.q2.score;
  }
  return { answers, grading, score };
}

/* 苏格拉底讨论：真实 /api/chat 多轮 */
async function doSocratic(stu, token, topic) {
  const sessionKey = 'sim-' + stu.sid + '-soc';
  const open1 = {
    strong: '我想的是：虽然每个电子移动很慢，但电场是以接近光速建立的，所以灯立刻亮。这个理解对吗？',
    mid: '是不是因为电路里到处都有自由电子，电场一来大家一起动，所以不用等某个电子从开关跑到灯那里？',
    weak: '我还是不太明白，电子那么慢，电流怎么能算快呢？是不是电流速度和电子速度不是一回事？'
  }[stu.lvl];
  const follow = {
    strong: '那如果电路特别长，比如几千公里的输电线，合上开关后远处的负载也是立刻有电流吗？这里的"立刻"精确说是什么量级？',
    mid: '那漂移速率这么慢，为什么又说电流可以很大？电流大小到底由什么决定？',
    weak: '那我能不能这样理解：像水管里本来就有水，一开龙头水就出来，而不是等源头的水流到龙头？'
  }[stu.lvl];
  const messages = [];
  async function turn(content) {
    messages.push({ role: 'user', content });
    const j = await api(null, '/api/chat', 'POST', {
      mode: 'socratic', chapter: 'ch07 恒定电流与磁场', topic,
      messages: messages.slice(-12)
    });
    messages.push({ role: 'assistant', content: j.reply });
  }
  await turn(topic + '——' + open1);
  await turn(follow);
  if (stu.lvl === 'strong') await turn('明白了，所以区分"电场的传播速度"和"载流子的漂移速率"是关键。那漂移速率和电流密度的定量关系是不是 j = nqv？');
  await api(token, '/api/socratic-logs', 'POST', {
    sessionKey, chapter: CH, unit: UNIT, topic, messages
  });
  return messages.length;
}

/* 划词问 AI：expand 模式真实调用 */
async function doAsk(stu, token, snippet) {
  const sessionKey = 'sim-' + stu.sid + '-ask';
  const messages = [{ role: 'user', content: '请围绕这段内容展开讲解：「' + snippet.content.slice(0, 120) + '」' }];
  const j = await api(null, '/api/chat', 'POST', {
    mode: 'expand', chapter: 'ch07', depth: stu.lvl === 'strong' ? 'strict' : 'easy',
    context: { section: snippet.sec, text: snippet.content.slice(0, 800) },
    messages
  });
  messages.push({ role: 'assistant', content: j.reply });
  if (stu.lvl !== 'weak') {
    messages.push({ role: 'user', content: stu.lvl === 'strong' ? '这里推导里 n 的取值是怎么确定的？' : '能再举个生活里的例子吗？' });
    const j2 = await api(null, '/api/chat', 'POST', {
      mode: 'expand', chapter: 'ch07', depth: 'easy',
      context: { section: snippet.sec, text: snippet.content.slice(0, 800) },
      messages: messages.slice(-12)
    });
    messages.push({ role: 'assistant', content: j2.reply });
  }
  await api(token, '/api/ask-logs', 'POST', {
    sessionKey, chapter: CH, unit: UNIT,
    section: snippet.sec, selectedText: snippet.content.slice(0, 300),
    messages
  });
  return messages.length;
}

async function simStudent(stu, topic, snippet) {
  /* 注册（已存在则直接登录） */
  let token;
  try {
    const r = await api(null, '/api/register', 'POST',
      { studentId: stu.sid, name: stu.name, className: stu.cls, password: 'sim-' + stu.sid });
    token = r.token;
  } catch (e) {
    const r = await api(null, '/api/login', 'POST', { studentId: stu.sid, password: 'sim-' + stu.sid });
    token = r.token;
  }

  /* 作业 */
  const hw = buildHomework(stu);
  await api(token, '/api/submissions', 'POST', {
    chapter: CH, unit: UNIT, batchTitle: '第 1 次作业（7-1 ～ 7-3：恒定电流·电动势·磁场与磁感强度）',
    answers: hw.answers, processImages: [], grading: hw.grading, score: hw.score
  });
  if (stu.name === '刘子墨') {   // 二次重交：改对全部
    await sleep(300);
    await api(token, '/api/submissions', 'POST', {
      chapter: CH, unit: UNIT, batchTitle: '第 1 次作业（7-1 ～ 7-3：恒定电流·电动势·磁场与磁感强度）',
      answers: { q0: { type: 'fill', value: ['4.0'] }, q1: { type: 'choice', value: '1' }, q2: { type: 'fill', value: ['1.5'] } },
      processImages: [],
      grading: { q0: { ok: true, score: 1, maxScore: 1 }, q1: { ok: true, score: 1, maxScore: 1 }, q2: { ok: true, score: 1, maxScore: 1 } },
      score: 3
    });
  }

  /* 讨论 + 划词（黄志豪不划词） */
  const nSoc = await doSocratic(stu, token, topic);
  const nAsk = stu.name === '黄志豪' ? 0 : await doAsk(stu, token, snippet);
  console.log('  ✓', stu.name, stu.sid, '｜作业 ' + hw.score + '/3' +
    (stu.name === '刘子墨' ? '（含 v2 重交 3/3）' : '') +
    '｜讨论 ' + nSoc + ' 条消息' + (nAsk ? '｜划词 ' + nAsk + ' 条' : '｜未划词'));
}

(async () => {
  console.log('■ 仿真 10 名学生：' + CH + ' 第 ' + UNIT + ' 次课完整学习流程\n');
  const d = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'chapters', CH + '.json'), 'utf-8'));
  let topic = '电子漂移速率只有每秒零点几毫米，电灯为什么一按就亮？';
  for (const b of d.blocks) {
    if (b.type === 'homework' && b.socratic && b.socratic.sessions && b.socratic.sessions[0]) {
      topic = b.socratic.sessions[0].topics[0].title; break;
    }
  }
  const texts = pickText();
  const snippet = texts.find(t => t.sec === '7.1') || texts[0];
  if (!snippet) throw new Error('未能从章节数据取到课文片段');
  console.log('讨论话题：' + topic);
  console.log('划词片段：§ ' + snippet.sec + '「' + snippet.content.slice(0, 40) + '…」\n');

  /* 并发 3 路，控制 AI 调用节奏 */
  for (let i = 0; i < STUDENTS.length; i += 3) {
    await Promise.all(STUDENTS.slice(i, i + 3).map(s =>
      simStudent(s, topic, snippet).catch(e => console.log('  ✗', s.name, String(e).slice(0, 200)))));
  }

  /* 汇总核验 */
  const t = (await api(null, '/api/login', 'POST',
    { studentId: 'teacher', password: process.env.LMS_TEACHER_PASSWORD || 'phys-teacher-2026' })).token;
  const subs = await api(t, '/api/submissions?chapter=' + CH + '&unit=' + UNIT);
  const soc = await api(t, '/api/socratic-logs?chapter=' + CH + '&unit=' + UNIT);
  const ask = await api(t, '/api/ask-logs?chapter=' + CH + '&unit=' + UNIT);
  const simSubs = subs.submissions.filter(x => /^20260/.test(x.studentId));
  console.log('\n■ 后台核验（教师视角）');
  console.log('  作业提交：' + simSubs.length + ' 条（10 人 + 1 条重交）');
  console.log('  讨论记录：' + soc.logs.filter(x => /^20260/.test(x.studentId)).length + ' 场');
  console.log('  划词问答：' + ask.logs.filter(x => /^20260/.test(x.studentId)).length + ' 场');
  console.log('\n✓ 仿真完成');
})().catch(e => { console.error('仿真异常：', e); process.exit(1); });
