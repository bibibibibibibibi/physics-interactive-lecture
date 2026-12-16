/* ============================================================
 * tools/check.js — 页面级自检（无头 DOM 环境，数据驱动）
 * 用 jsdom 真实加载 chapter.html，执行全部框架脚本；
 * 断言内容直接读取 data/chapters/<id>.json，换章节内容无需改本脚本。
 * 运行：npm run check（默认 ch13） 或  node tools/check.js ch12
 * ============================================================ */
'use strict';
const fs = require('fs');
const path = require('path');
const { JSDOM, VirtualConsole, ResourceLoader } = require('jsdom');

const ROOT = path.resolve(__dirname, '..');
const CH_ID = process.argv[2] || 'ch13';
const CH = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/chapters/' + CH_ID + '.json'), 'utf-8'));
const SUBJ_COLORS = {};
JSON.parse(fs.readFileSync(path.join(ROOT, 'data/subjects.json'), 'utf-8'))
  .subjects.forEach(s => { SUBJ_COLORS[s.id] = s.color; });
const results = [];
let failed = 0;

function check(name, ok, detail) {
  results.push({ name, ok, detail: detail || '' });
  if (!ok) failed++;
  console.log((ok ? '  ✓ ' : '  ✗ ') + name + (detail ? '　—— ' + detail : ''));
}

/* 资源加载策略：
 * - 同源资源（localhost）直接从本地文件系统读取，自检不依赖 dev 服务器
 * - jsdelivr CDN（KaTeX/Three.js 可信静态库）走网络真实加载
 * - 其余跨域子资源（B 站/PhET iframe 等）一律拦截，保证自检确定性。 */
class LocalLoader extends ResourceLoader {
  fetch(url, options) {
    if (url.includes('cdn.jsdelivr.net')) return super.fetch(url, options);
    let u;
    try { u = new URL(url); } catch (e) { return Promise.reject(e); }
    if (u.hostname === 'localhost' || u.hostname === '127.0.0.1') {
      return fs.promises.readFile(path.join(ROOT, decodeURIComponent(u.pathname)));
    }
    return Promise.reject(new Error('blocked external: ' + url));
  }
}

/* jsdom 没有 canvas/WebGL/IntersectionObserver/网络 fetch，打桩补齐。
 * 必须通过 beforeParse 在页面脚本执行前注入，否则存在竞态。 */
function stubEnvironment(win) {
  win.HTMLCanvasElement.prototype.getContext = function (type) {
    if (type !== '2d') return null;
    return new Proxy({}, {
      get: (t, prop) => (typeof prop === 'string' ? function () {} : undefined),
      set: () => true
    });
  };
  win.fetch = function (url) {
    if (String(url).startsWith('/api/')) {
      return Promise.reject(new Error('backend offline (test stub)'));
    }
    if (String(url).startsWith('http')) {
      return Promise.reject(new Error('external network disabled (test stub)'));
    }
    return new Promise((resolve, reject) => {
      const file = path.join(ROOT, decodeURIComponent(String(url).split('?')[0]));
      fs.readFile(file, (err, buf) => {
        if (err) reject(err);
        else resolve({
          ok: true, status: 200,
          json: () => Promise.resolve(JSON.parse(buf.toString('utf-8'))),
          text: () => Promise.resolve(buf.toString('utf-8')),
          arrayBuffer: () => Promise.resolve(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength))
        });
      });
    });
  };
}

async function main() {
  const html = fs.readFileSync(path.join(ROOT, 'chapter.html'), 'utf-8');
  const vc = new VirtualConsole();
  const consoleErrors = [];
  vc.on('jsdomError', e => consoleErrors.push(String((e.detail && (e.detail.stack || e.detail.message)) || e.message || e)));
  vc.on('error', m => consoleErrors.push(m));

  const dom = new JSDOM(html, {
    url: 'http://localhost:8123/chapter.html?id=' + CH.id,
    runScripts: 'dangerously',
    resources: new LocalLoader(),
    pretendToBeVisual: true,
    virtualConsole: vc,
    beforeParse: stubEnvironment
  });
  const win = dom.window;
  const doc = win.document;

  /* 等待：章节渲染 + 苏格拉底演示回复(900ms) + AI 批改演示(1200ms) */
  await new Promise(r => setTimeout(r, 3500));

  console.log('\n■ 第 ' + CH.chapter + ' 章《' + CH.title + '》样板页自检（jsdom 无头环境，数据驱动）\n');

  /* --- 由 JSON 推导的期望值 --- */
  const sectionCount = CH.blocks.filter(b => b.type === 'section').length;
  const hwBlock = CH.blocks.find(b => b.type === 'homework');
  const socraticBlock = hwBlock.socratic || {};   /* 苏格拉底已归入作业积木 */
  const socSessions = socraticBlock.sessions || [{ topics: socraticBlock.topics || [] }];
  const topicCount = socSessions.reduce((n, s) => n + s.topics.length, 0);
  const hwBatches = hwBlock.batches || [{ items: hwBlock.items || [] }];
  const itemDefs = hwBatches.flatMap(b => b.items);
  const galleryBlock = CH.blocks.find(b => b.type === 'gallery');
  const formulaCount = CH.blocks.filter(b => b.type === 'formula').length;

  /* --- 1. 章节基础 --- */
  check('章节标题渲染', doc.querySelector('.chapter-head h1') &&
    doc.querySelector('.chapter-head h1').textContent.includes(CH.title),
    doc.querySelector('.chapter-head h1') && doc.querySelector('.chapter-head h1').textContent.trim());
  check('学科色变量注入', doc.documentElement.style.getPropertyValue('--subject') === SUBJ_COLORS[CH.subject],
    '--subject=' + doc.documentElement.style.getPropertyValue('--subject'));
  if (CH.prev || CH.next) {   /* 章节互链（声明了 prev/next 才检查） */
    const navLinks = doc.querySelectorAll('.chapter-head .ch-nav .ch-nav-link');
    check('章节互链渲染（上一章/下一章）',
      navLinks.length === (CH.prev ? 1 : 0) + (CH.next ? 1 : 0),
      Array.from(navLinks).map(a => a.textContent.trim()).join(' | '));
  }

  /* --- 2. 18 种积木 --- */
  const classOf = {
    intro: '.b-intro', section: '.b-section', text: '.b-text', formula: '.b-formula',
    callout: '.b-callout', table: '.b-table table', figure: '.b-figure img',
    simulation: '.b-sim', socratic: '.b-socratic',
    video: '.b-media iframe, .b-media video, .b-media .media-fallback',
    animation: '.anim-host canvas', audio: '.b-media audio',
    embed: '.b-media iframe, .b-media .media-fallback',
    gallery: '.gallery-2col figure', 'interactive-3d': '.d3-host', example: '.b-example',
    homework: '.b-homework', divider: '.b-divider'
  };
  const jsonTypes = new Set(CH.blocks.map(b => b.type));
  let coverOk = true, coverDetail = [];
  for (const [type, sel] of Object.entries(classOf)) {
    if (!jsonTypes.has(type)) continue;          /* 本章未使用的类型跳过 */
    const n = doc.querySelectorAll(sel).length;
    if (n === 0) coverOk = false;
    coverDetail.push(type + '×' + n);
  }
  check('JSON 声明的积木类型全部渲染出 DOM', coverOk, coverDetail.join(' '));
  check('无「未知积木类型」降级', !doc.body.textContent.includes('未知积木类型'));
  check('无「未注册的仿真模块」', !doc.body.textContent.includes('未注册的仿真模块'));
  check('无图像加载失败（教材插图齐全）', !doc.body.textContent.includes('图像加载失败'),
    'figure 数=' + doc.querySelectorAll('.b-figure img').length);

  /* --- 2b. 插图审查台账（data/figure-audit-<id>.json 存在时强制生效） ---
   * 台账记录每张图的分级（A 原理/B 装置/C 图样）与审查结论（pass/redrawn）；
   * 有未审图、非法结论或登记文件缺失即判失败。 */
  const auditPath = path.join(ROOT, 'data/figure-audit-' + CH_ID + '.json');
  if (fs.existsSync(auditPath)) {
    const audit = JSON.parse(fs.readFileSync(auditPath, 'utf-8'));
    const figBlocks = [];
    (function collect(blocks) {
      for (const b of blocks || []) {
        if (b && b.type === 'figure') figBlocks.push(b);
        for (const k of ['blocks', 'children', 'content', 'items', 'steps'])
          if (Array.isArray(b && b[k])) collect(b[k]);
      }
    })(CH.blocks);
    const bySrc = new Map(audit.figures.map(f => [f.src, f]));
    const uncovered = figBlocks.filter(b => !bySrc.has(b.src));
    check('插图审查台账覆盖全部 figure 积木',
      uncovered.length === 0 && audit.figures.length === figBlocks.length,
      '台账 ' + audit.figures.length + ' / 积木 ' + figBlocks.length +
      (uncovered.length ? ' 缺: ' + uncovered.map(b => (b.caption || b.src).slice(0, 18)).join(', ') : ''));
    const badVerdict = audit.figures.filter(f => !['pass', 'redrawn', 'padded', 'cropped'].includes(f.verdict));
    check('台账结论全部有效（pass/redrawn/padded/cropped），无未决图', badVerdict.length === 0,
      badVerdict.map(f => f.fig).join(', '));
    const noNote = audit.figures.filter(f => f.verdict !== 'pass' && !f.note);
    check('重绘/补边/裁边图均记录修改说明', noNote.length === 0,
      noNote.map(f => f.fig).join(', '));
    const missingFile = audit.figures.filter(f =>
      !fs.existsSync(path.join(ROOT, decodeURIComponent(f.src))));
    check('台账登记的插图文件全部存在', missingFile.length === 0,
      missingFile.map(f => f.fig).join(', '));
  }

  /* --- 3. KaTeX 公式 --- */
  const katexCount = doc.querySelectorAll('.katex').length;
  check('KaTeX 公式渲染（独立+行内）', katexCount >= formulaCount,
    '渲染 ' + katexCount + ' 个（独立公式 ' + formulaCount + ' 条 + 行内）');

  /* --- 4. 目录与侧栏 --- */
  /* 目录 = 各节横幅 + 作业横幅 + 苏格拉底子入口 + 课后练习子入口 */
  check('左侧目录与 section 积木一致（含作业段 + 两个子入口）',
    doc.querySelectorAll('#toc-list a').length === sectionCount + 3,
    '目录项=' + doc.querySelectorAll('#toc-list a').length + ' / 期望 ' + (sectionCount + 3));
  check('节标题横幅化（chip + 标题结构）',
    doc.querySelectorAll('.b-section .sec-chip').length === sectionCount + 1 &&
    doc.querySelectorAll('.b-section .sec-title').length === sectionCount + 1,
    '横幅数=' + doc.querySelectorAll('.b-section').length);
  check('作业独立成段（同款横幅 + 进目录）', !!doc.querySelector('.b-homework-wrap .b-section-hw'));
  check('苏格拉底追问并入作业区', !!doc.querySelector('.b-homework-wrap .b-socratic'));
  check('苏格拉底子横幅带猫头鹰徽章', (function () {
    var h = doc.getElementById('sec-socratic');
    var av = h && h.querySelector('.soc-avatar');
    return !!h && h.classList.contains('b-section-soc') && !!av && av.textContent.includes('🦉');
  })());
  check('目录中苏格拉底入口醒目（toc-soc 高亮样式）', (function () {
    var a = doc.querySelector('#toc-list a.toc-soc');
    return !!a && a.getAttribute('href') === '#sec-socratic';
  })());
  check('目录中课后练习子入口（缩进 toc-sub）', (function () {
    var a = doc.querySelector('#toc-list a.toc-sub[href="#sec-exercises"]');
    return !!a && !!doc.getElementById('sec-exercises');
  })());
  check('右侧公式速查生成', doc.querySelectorAll('#side-formulas .mini-formula').length >= 3,
    '收录 ' + doc.querySelectorAll('#side-formulas .mini-formula').length + ' 条');

  /* --- 5. 仿真器（按本章声明的每个 simId 分别检查） --- */
  const SIM_CHECKS = {
    'pv-diagram':       { name: 'P-V',       controls: ['#pv-proc'],               readout: ['#pv-q', /J$/] },
    'maxwell-dist':     { name: 'Maxwell',   controls: ['#mw-t', '#mw-m'],         readout: ['#mw-vp', /m\/s$/] },
    'young-double-slit':{ name: '双缝干涉',  controls: ['#ys-lambda', '#ys-d'],    readout: ['#ys-dx', /^Δx = [\d.]+ mm$/] },
    'single-slit':      { name: '单缝衍射',  controls: ['#ss-b', '#ss-lambda'],    readout: ['#ss-w0', /^Δx₀ = [\d.]+ mm$/] },
    'projectile':       { name: '抛体',      controls: ['#pj-v0', '#pj-angle'],    readout: ['#pj-range', /^d₀ = [\d.]+ m$/] },
    'incline-block':    { name: '斜面滑块',  controls: ['#ib-theta', '#ib-mu', '#ib-fext'], readout: ['#ib-a', /^a = [\d.]+ m\/s²$/] },
    'collision-lab':    { name: '碰撞实验室', controls: ['#cl-m1', '#cl-m2', '#cl-v10', '#cl-v20'], readout: ['#cl-v1', /^v₁ = -?[\d.]+ m\/s$/] },
    'rotation-lab':     { name: '转动实验室', controls: ['#rt-m', '#rt-r', '#rt-t'], readout: ['#rt-j', /^J = [\d.]+ kg·m²$/] },
    'efield-lab':       { name: '电场实验室', controls: ['#ef-preset', '#ef-px', '#ef-py'], readout: ['#ef-v', /^V = -?[\d.]+ V$/] },
    'shm-lab':          { name: '简谐振动',   controls: ['#sh-a', '#sh-w', '#sh-f'], readout: ['#sh-x', /^x = -?[\d.]+ m$/] },
    'wave-lab':         { name: '行波驻波',   controls: ['#wv-a', '#wv-l'],        readout: ['#wv-u', /^u = [\d.]+ m\/s$/] },
    'pe-lab':           { name: '光电效应',   controls: ['#pe-nu'],                 readout: ['#pe-u0', /^U₀ = [\d.]+ V$/] },
    'relat-lab':        { name: '相对论时空',  controls: ['#rl-beta'],               readout: ['#rl-gamma', /^γ = [\d.]+$/] },
    'rc-lab':           { name: 'RC 充放电',   controls: ['#rc-r', '#rc-c'],         readout: ['#rc-tau', /^τ = [\d.]+ s$/] },
    'cyclotron-lab':    { name: '回旋运动',     controls: ['#cy-preset', '#cy-v', '#cy-b'], readout: ['#cy-r', /^R = [\d.]+ (m|mm)$/] },
    'emf-lab':          { name: '交流发电机',   controls: ['#em-n', '#em-b', '#em-f'], readout: ['#em-emax', /^ℇₘ = [\d.]+ V$/] }
  };
  const simBlocks = CH.blocks.filter(b => b.type === 'simulation');
  for (const sb of simBlocks) {
    const cfg = SIM_CHECKS[sb.simId];
    if (!cfg) { check('仿真器 ' + sb.simId + ' 已登记检查规则', false, 'SIM_CHECKS 缺少该 simId'); continue; }
    check(cfg.name + ' 仿真画布与控制面板',
      !!doc.querySelector('.b-sim canvas') && cfg.controls.every(s => !!doc.querySelector(s)));
    const el = doc.querySelector(cfg.readout[0]);
    check(cfg.name + ' 仿真读数实时计算', !!(el && cfg.readout[1].test(el.textContent.trim())),
      '读数 = ' + (el && el.textContent.trim()));
  }

  /* --- 6. 苏格拉底组件 --- */
  check('苏格拉底按课次分组', doc.querySelectorAll('.soc-session').length === socSessions.filter(s => s.label).length,
    '课次组=' + doc.querySelectorAll('.soc-session').length + ' / 期望 ' + socSessions.filter(s => s.label).length);
  check('苏格拉底话题芯片与 JSON 一致', doc.querySelectorAll('.topic-chip').length === topicCount,
    '芯片=' + doc.querySelectorAll('.topic-chip').length + ' / 期望 ' + topicCount);
  const socMsgs = doc.querySelectorAll('.b-socratic .chat-msg');
  check('首话题自动发起对话', socMsgs.length >= 2, '消息数=' + socMsgs.length);
  check('后端不可达→演示模式兜底', doc.body.textContent.includes('演示模式'),
    '（/api/chat 失败回退本地引导回复）');

  /* --- 7. 作业系统：按批次分次提交，按 JSON 答案逐题作答 --- */
  check('作业批次数与 JSON 一致', doc.querySelectorAll('.hw-batch').length === hwBatches.length,
    '批次=' + doc.querySelectorAll('.hw-batch').length + ' / 期望 ' + hwBatches.length);

  /* --- 7.0 导学数据健康：节号归一化后必须命中本章节号（防思考卡静默消失） --- */
  {
    const normSec = x => String(x).replace(/[-–—]/g, '.');
    const secNums = new Set(CH.blocks.filter(b => b.type === 'section').map(b => normSec(b.number)));
    const GUIDES = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/guides.json'), 'utf-8'));
    const gd = GUIDES[CH_ID];
    if (gd && gd.preview && gd.preview.length) {
      const unmatched = gd.preview.filter(p => !secNums.has(normSec(p.section)));
      check('导学预习思考题节号全部命中本章节号（归一化匹配）', unmatched.length === 0,
        unmatched.length ? '未命中: ' + unmatched.map(p => p.section).join(', ')
                         : '命中 ' + gd.preview.length + ' 节 / 共 ' + gd.preview.length + ' 节');
      /* 每个作业批次若能解析出节号区间，预习题归属的节必须被某一批次认领（否则单元页永不出现）；
         区间写法兼容两种：（1-2 ～ 1-3：主题）与单节（1-1 质点运动的描述） */
      const ranges = hwBatches.map(bt => {
        const m = (bt.title || '').match(/（(\d+[-.])(\d+)(?:\s*～\s*(\d+[-.])(\d+))?/);
        return m ? [Number(m[2]), m[4] ? Number(m[4]) : Number(m[2])] : null;   /* 特殊批次（习题课/选读）无区间 */
      });
      const orphans = gd.preview.filter(p => {
        const sn = Number(normSec(p.section).split('.')[1]);
        return !ranges.some(r => r && sn >= r[0] && sn <= r[1]);
      });
      check('预习题归属节均被作业批次区间认领（单元页可见）', orphans.length === 0,
        orphans.length ? '未被认领: §' + orphans.map(p => p.section).join(', §') : '全部认领');
    } else {
      check('导学预习思考题节号全部命中本章节号（归一化匹配）', false, 'guides.json 缺 ' + CH_ID + ' 的 preview');
    }
  }
  check('每批有独立提交按钮', doc.querySelectorAll('.hw-submit').length === hwBatches.length,
    '提交按钮=' + doc.querySelectorAll('.hw-submit').length);
  check('每批有独立截止时间', doc.querySelectorAll('.hw-batch .hw-due').length === hwBatches.length);
  check('作业题数与 JSON 一致', doc.querySelectorAll('.hw-item').length === itemDefs.length,
    '题目数=' + doc.querySelectorAll('.hw-item').length + ' / 期望 ' + itemDefs.length);

  const items = doc.querySelectorAll('.hw-item');
  itemDefs.forEach((def, idx) => {
    const item = items[idx];
    if (!item) return;
    if (def.type === 'choice') {
      const r = item.querySelectorAll('input[type=radio]')[def.answer];
      if (r) { r.checked = true; r.dispatchEvent(new win.Event('change', { bubbles: true })); }
    } else if (def.type === 'fill') {
      item.querySelectorAll('.hw-fill-input').forEach((inp, bi) => {
        inp.value = def.blanks[bi].answer;
        inp.dispatchEvent(new win.Event('input', { bubbles: true }));
      });
    } else if (def.type === 'calculation') {
      const inp = item.querySelector('.hw-calc-input');
      if (inp) { inp.value = String(def.answer); inp.dispatchEvent(new win.Event('input', { bubbles: true })); }
    } else if (def.type === 'derivation' || def.type === 'qa') {
      const ta = item.querySelector('.hw-deriv');
      if (ta) {
        ta.value = '自由膨胀 Q=0、W=0，故 ΔU=0、温度不变。设计可逆等温过程连接初末态，ΔS=∫δQ/T=νR ln(V₂/V₁)=8.31×ln4≈11.5 J/K。';
        ta.dispatchEvent(new win.Event('input', { bubbles: true }));
      }
    }
  });

  doc.querySelectorAll('.hw-submit').forEach(btn => btn.click());   /* 逐批提交 */
  await new Promise(r => setTimeout(r, 2500));

  const resEls = doc.querySelectorAll('.hw-result.show');
  check('提交后全部题目出结果', resEls.length === itemDefs.length, '结果数=' + resEls.length);
  let objPass = true, objDetail = [];
  itemDefs.forEach((def, idx) => {
    if (def.type === 'derivation' || def.type === 'qa') return;
    const ok = items[idx] && items[idx].querySelector('.hw-result').classList.contains('pass');
    if (!ok) objPass = false;
    objDetail.push((def.type === 'choice' ? '选择' : def.type === 'fill' ? '填空' : '计算') + (idx + 1) + (ok ? '✓' : '✗'));
  });
  check('客观题按教材答案全部判对', objPass, objDetail.join(' '));
  let derivOk = true, derivDetail = [];
  itemDefs.forEach((def, idx) => {
    if (def.type !== 'derivation' && def.type !== 'qa') return;
    const m = items[idx] && items[idx].querySelector('.hw-result').textContent.match(/得分：(\d+) \/ (\d+)/);
    if (!m) derivOk = false;
    derivDetail.push((def.type === 'qa' ? '问答' : '推导') + (idx + 1) + '=' + (m ? m[1] + '/' + m[2] : '无'));
  });
  check('主观题（问答/推导）AI 批改（演示回退）出分', derivOk, derivDetail.join(' '));
  check('localStorage 作答暂存（分批键）', !!win.localStorage.getItem('hw-' + CH.id + '-b0'));

  /* --- 7b. 过程评判与答案折叠 --- */
  const procCount = itemDefs.filter(d => d.type === 'calculation' || d.type === 'derivation' || d.type === 'qa').length;
  if (procCount > 0) {   /* 本章作业为全选择题时无过程题，跳过 */
    check('计算/推导题均有过程输入框', doc.querySelectorAll('.hw-process-text').length === procCount,
      '过程框=' + doc.querySelectorAll('.hw-process-text').length + ' / 期望 ' + procCount);
    check('计算/推导题均可上传过程图片', doc.querySelectorAll('.hw-upload-input').length === procCount,
      '上传控件=' + doc.querySelectorAll('.hw-upload-input').length + ' / 期望 ' + procCount);
  }
  const refDetails = doc.querySelectorAll('.hw-result details.hw-ref');
  check('参考答案全部折叠（提交后才可展开）', refDetails.length > 0 &&
    !Array.from(refDetails).some(d => d.open),
    '折叠答案数=' + refDetails.length);

  /* --- 8. 段落级 AI 展开讲解（档位 A） --- */
  const exBtn = doc.querySelector('.block-with-explain .explain-btn');
  check('文本积木挂有展开讲解入口', !!exBtn && doc.querySelectorAll('.explain-btn').length >= 10,
    '入口按钮数=' + doc.querySelectorAll('.explain-btn').length);
  exBtn.click();
  await new Promise(r => setTimeout(r, 2000));
  check('讲解抽屉打开并带上下文', doc.querySelector('.explain-drawer.open') &&
    doc.querySelector('.ed-context').textContent.length > 10,
    doc.querySelector('.ed-context') && doc.querySelector('.ed-context').textContent.slice(0, 40));
  check('讲解模式分级按钮（3 档）', doc.querySelectorAll('.ed-modes button').length === 3);
  check('AI 展开讲解回复（演示回退）', doc.querySelector('.explain-drawer .chat-msg.ai') !== null);

  /* --- 8b. 节级讨论入口 + 选中即问 AI --- */
  check('节横幅带「讨论本节」AI 入口', doc.querySelectorAll('.sec-discuss').length === sectionCount,
    '按钮数=' + doc.querySelectorAll('.sec-discuss').length + ' / 期望 ' + sectionCount);
  doc.querySelector('.b-section .sec-discuss').click();
  await new Promise(r => setTimeout(r, 300));
  check('点按节横幅调出 AI 讨论（带本节上下文）',
    !!(doc.querySelector('.explain-drawer.open') &&
       doc.querySelector('.ed-context').textContent.includes('整节讨论')),
    doc.querySelector('.ed-context') && doc.querySelector('.ed-context').textContent.slice(0, 40));
  doc.querySelector('.explain-drawer .ed-close').click();

  const paras = Array.from(doc.querySelectorAll('.b-text p')).filter(p => p.textContent.trim().length > 30);
  const para = paras[0];
  const range = doc.createRange(); range.selectNodeContents(para);
  const sel = win.getSelection(); sel.removeAllRanges(); sel.addRange(range);
  para.dispatchEvent(new win.MouseEvent('mouseup', { bubbles: true }));
  await new Promise(r => setTimeout(r, 100));
  const selPop = doc.querySelector('.sel-pop');
  check('选中正文浮出「就选中内容问 AI」按钮', !!selPop);
  if (selPop) {
    selPop.click();
    await new Promise(r => setTimeout(r, 300));
    check('选中片段进入 AI 讨论上下文',
      !!(doc.querySelector('.explain-drawer.open') &&
         doc.querySelector('.ed-context').textContent.includes('选中片段')));
    doc.querySelector('.explain-drawer .ed-close').click();
  }

  /* --- 8c. 目录 scroll-spy 联动 --- */
  win.dispatchEvent(new win.Event('scroll'));
  await new Promise(r => setTimeout(r, 150));
  const activeLinks = doc.querySelectorAll('#toc-list a.active');
  check('目录 scroll-spy 高亮当前节（唯一）', activeLinks.length === 1,
    '高亮项=' + (activeLinks[0] ? activeLinks[0].textContent : '无'));

  /* --- 9. 媒体组 --- */
  const iframes = Array.from(doc.querySelectorAll('.b-media iframe')).map(f => f.src);
  const bodyText = doc.body.textContent;
  if (jsonTypes.has('video')) {   /* JSON 中声明了视频积木才检查 */
    check('B 站视频嵌入（或网络受限→自动降级）',
      iframes.some(s => s.includes('bilibili.com')) || bodyText.includes('B 站视频嵌入失败'));
  }
  if (jsonTypes.has('embed')) {   /* JSON 中声明了外部嵌入才检查 */
    check('PhET 外部实验嵌入（或网络受限→自动降级）',
      iframes.some(s => s.includes('phet.colorado.edu')) || bodyText.includes('外部内容加载失败：https://phet.colorado.edu'));
  }
  if (jsonTypes.has('audio')) {   /* JSON 中声明了音频积木才检查 */
    check('音频播放器 + 波形画布', !!doc.querySelector('.b-media audio'));
  }
  /* 配套视频：已核实的 B 站资源 BV1eK4y1E7Cb，按章配置分 P 序列与落位 */
  const VIDEO_CFG = {
    ch14: { pages: [77, 78, 79, 80],
            expectAfter: { 77: '14.1', 78: '14.3', 79: '14.4', 80: '14.6' } },
    ch13: { pages: [71, 72, 73, 74, 75, 76],
            expectAfter: { 71: '13.2', 72: '13.3', 73: '13.4', 74: '13.5', 75: '13.6', 76: '13.7' } },
    ch12: { pages: [66, 65, 67, 68, 69, 70],
            expectAfter: { 66: '12.1', 65: '12.1', 67: '12.2', 68: '12.4', 69: '12.5', 70: '12.6' } },
    ch11: { pages: [53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63, 64],
            expectAfter: { 53: '11.1', 54: '11.2', 55: '11.3', 56: '11.4', 57: '11.4', 58: '11.6',
                           59: '11.7', 60: '11.8', 61: '11.8', 62: '11.9', 63: '11.11', 64: '11.14' } },
    ch01: { pages: [2, 3, 4],
            expectAfter: { 2: '1.1', 3: '1.2', 4: '1.3' } },
    ch02: { pages: [5, 6, 7],
            expectAfter: { 5: '2.1', 6: '2.3', 7: '2.4' } },
    ch03: { pages: [8, 9, 10, 11, 12],
            expectAfter: { 8: '3.1', 9: '3.2', 10: '3.5', 11: '3.6', 12: '3.7' } },
    ch04: { pages: [13, 14, 15, 16, 17, 18],
            expectAfter: { 13: '4.1', 14: '4.2', 15: '4.3', 16: '4.4', 17: '4.9', 18: '4.9' } },
    ch05: { pages: [19, 20, 21, 22, 23],
            expectAfter: { 19: '5.1', 20: '5.2', 21: '5.3', 22: '5.5', 23: '5.7' } },
    ch09: { pages: [43, 44, 45],
            expectAfter: { 43: '9.2', 44: '9.4', 45: '9.5' } },
    ch10: { pages: [46, 47, 48, 49, 50, 51, 52],
            expectAfter: { 46: '10.1', 47: '10.2', 48: '10.3', 49: '10.4', 50: '10.5', 51: '10.6', 52: '10.7' } },
    ch15: { pages: [81, 82, 83, 84, 85, 86, 87, 88, 89],
            expectAfter: { 81: '15.1', 82: '15.2', 83: '15.4', 84: '15.6', 85: '15.7',
                           86: '15.8', 87: '15.8', 88: '15.9', 89: '15.10' } },
    ch06: { pages: [24, 25, 26, 27, 28, 29, 30],
            expectAfter: { 24: '6.1', 25: '6.2', 26: '6.3', 27: '6.4', 28: '6.5',
                           29: '6.7', 30: '6.7' } },
    ch07: { pages: [31, 32, 33, 34, 35, 36],
            expectAfter: { 31: '7.3', 32: '7.4', 33: '7.6', 34: '7.7', 35: '7.8', 36: '7.9' } },
    ch08: { pages: [37, 38, 39, 40, 41, 42],
            expectAfter: { 37: '8.1', 38: '8.2', 39: '8.3', 40: '8.5', 41: '8.6', 42: '8.6' } }
  };
  const vcfg = VIDEO_CFG[CH.id];
  const videoBlocks = CH.blocks.filter(b => b.type === 'video' && b.source === 'bilibili');
  check('配套视频 ' + vcfg.pages.length + ' 讲声明完整（BVID 正确 + 分 P 顺序）',
    videoBlocks.length === vcfg.pages.length && videoBlocks.every(b => b.bvid === 'BV1eK4y1E7Cb') &&
    videoBlocks.map(b => b.page).join(',') === vcfg.pages.join(','),
    videoBlocks.map(b => 'p' + b.page).join(',') || '无视频积木');
  check('每讲视频附 B 站原链（嵌入失效时的兜底）',
    videoBlocks.length > 0 &&
    videoBlocks.every(b => (b.caption || '').includes('bilibili.com/video/BV1eK4y1E7Cb?p=' + b.page)));
  /* 视频落位：每张卡片必须落在其对应教材小节内（媒体前置后 = 小节开头；
     按文档顺序归属到前面最近的节，节内位置不限） */
  let lastSec = '';
  const placement = [];
  for (const b of CH.blocks) {
    if (b.type === 'section') lastSec = b.number;
    if (b.type === 'video' && b.source === 'bilibili') placement.push('p' + b.page + '@' + (lastSec || '章首'));
  }
  check('视频卡片落位与教材小节对应（页码@所在小节）',
    placement.length === vcfg.pages.length &&
    placement.every(s => vcfg.expectAfter[Number(s.split('@')[0].slice(1))] ===
      (s.split('@')[1] === '章首' ? '' : s.split('@')[1])),
    placement.join(' '));
  check('无占位音频积木', !jsonTypes.has('audio'));
  if (jsonTypes.has('gallery')) {
    check('图组对比图片数与 JSON 一致',
      doc.querySelectorAll('.gallery-2col img').length === galleryBlock.images.length,
      doc.querySelectorAll('.gallery-2col img').length + '/' + galleryBlock.images.length);
  }
  if (jsonTypes.has('interactive-3d')) {
    check('3D 场景（WebGL 缺失→降级图）',
      !!doc.querySelector('.d3-host img') || !!doc.querySelector('.d3-host canvas'));
  }

  /* --- 10. 控制台健康 --- */
  /* 已知环境性噪音（真实浏览器不出现）：
     - jsdom 无 WebGL → THREE 报 Error creating WebGL context（降级图路径已单独验证 ✓）
     - jsdom 缺字体子系统 → katex.min.js 内部异步报 split/connect（公式渲染已实测 ✓） */
  const KNOWN_NOISE = [/Could not load/i, /fetch/i, /network/i, /css/i, /blocked external/i,
                       /WebGLRenderer/, /reading 'split'/, /reading 'connect'/];
  const fatal = consoleErrors.filter(e => !KNOWN_NOISE.some(re => re.test(e)));
  check('无未捕获 JS 异常（已排除 jsdom 环境噪音）', fatal.length === 0,
    fatal.slice(0, 2).join(' | ') || '干净');

  /* --- 汇总 --- */
  const pass = results.length - failed;
  console.log('\n■ 自检汇总：' + pass + '/' + results.length + ' 项通过' +
    (failed ? '，' + failed + ' 项未通过 ✗' : '，全部通过 ✓') + '\n');
  process.exit(failed ? 1 : 0);
}

main().catch(e => { console.error('自检脚本异常：', e); process.exit(1); });
