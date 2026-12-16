/* ============================================================
 * learn.js — 单元化学习模式（试点：第 13 章）
 * 单元 = 一次课 = 作业批次 = 苏格拉底追问场次 = 节号区间，
 * 数据里四条线本已对齐，本文件只做路由与切片，不重写内容。
 * 路由：learn.html?id=ch13&unit=0（导学）/ 1..N（第 N 次课）
 * ============================================================ */
(function () {
  'use strict';

  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }
  function esc(s) {
    var d = document.createElement('div');
    d.textContent = String(s == null ? '' : s);
    return d.innerHTML;
  }

  /* ---------- 节号解析：'13.4' / '13-4' → [13, 4] ---------- */
  function secTuple(s) {
    var m = String(s || '').match(/(\d+)[-.](\d+)/);
    return m ? [Number(m[1]), Number(m[2])] : null;
  }
  function inRange(t, from, to) {
    return t && from && to && t[0] === from[0] && t[1] >= from[1] && t[1] <= to[1];
  }

  /* 从批次标题解析节号区间与主题：
     「第 1 次作业（13-1 ～ 13-4：热力学第一定律与等值/绝热过程）」 */
  function parseBatch(title) {
    var t = String(title || '');
    var mOrder = t.match(/第\s*(\d+)\s*次作业/);
    var mInner = t.match(/（([^）]*)）/);
    var inner = mInner ? mInner[1] : t;
    var secs = inner.match(/\d+[-.]\d+/g) || [];
    var from = secs.length ? secTuple(secs[0]) : null;
    var to = secs.length ? secTuple(secs[secs.length - 1]) : null;
    var topic = inner;
    if (secs.length) {
      var last = secs[secs.length - 1];
      topic = inner.slice(inner.lastIndexOf(last) + last.length)
        .replace(/^[～~\-—：:·，,\s]+/, '').trim();
    }
    return { order: mOrder ? Number(mOrder[1]) : 0, from: from, to: to || from,
             topic: topic, raw: t,
             special: mOrder ? null : (t.split('（')[0].trim() || null) };
  }

  /* 把 blocks 切成：章前导言 / 各小节分组 / 作业块 */
  function segment(blocks) {
    var preamble = [], secs = [], cur = null, hw = null;
    (blocks || []).forEach(function (b) {
      if (b.type === 'homework') { hw = b; return; }
      if (b.type === 'section') {
        cur = { number: b.number, title: b.title, blocks: [b] };
        secs.push(cur);
        return;
      }
      if (cur) cur.blocks.push(b); else preamble.push(b);
    });
    return { preamble: preamble, sections: secs, homework: hw };
  }

  /* ---------- 学习记录 / 单元完成标记 ---------- */
  function lsGet(k, dft) {
    try { return JSON.parse(localStorage.getItem(k) || 'null') || dft; } catch (e) { return dft; }
  }
  function lsSet(k, v) {
    try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {}
  }

  /* ============================================================
   * 主引导
   * ============================================================ */
  function bootLearn() {
    var rootEl = document.getElementById('learn-root');
    if (!rootEl) return;
    var q = new URLSearchParams(location.search);
    var id = q.get('id') || 'ch13';

    Promise.all([
      fetch('data/chapters/' + encodeURIComponent(id) + '.json').then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      }),
      fetch('data/guides.json').then(function (r) { return r.ok ? r.json() : null; })
        .catch(function () { return null; }),
      fetch('data/subjects.json').then(function (r) { return r.ok ? r.json() : null; })
        .catch(function () { return null; })
    ]).then(function (res) {
      var data = res[0], guide = res[1] && res[1][id], subs = res[2];
      /* 由 subjects.json 推导下一章（单一数据源，章节重建不丢链） */
      var nextCh = null;
      if (subs && subs.subjects) {
        var links = [];
        subs.subjects.forEach(function (s) { (s.links || []).forEach(function (l) { links.push(l); }); });
        for (var k = 0; k < links.length; k++) {
          if (links[k].id === id && k < links.length - 1) {
            var m = links[k + 1].label.match(/第\s*(\d+)\s*章\s*　?(.*)/);
            nextCh = { id: links[k + 1].id, label: m ? ('第 ' + m[1] + ' 章 ' + m[2]) : links[k + 1].label };
            break;
          }
        }
      }
      var seg = segment(data.blocks);
      var hw = seg.homework || { type: 'homework', batches: [] };
      var batches = (hw.batches && hw.batches.length) ? hw.batches : [{ title: '', items: hw.items || [] }];
      var sessions = (hw.socratic && hw.socratic.sessions) ? hw.socratic.sessions : [];

      /* 单元 = 作业批次；节号区间从批次标题解析，缺失时按顺序认领剩余小节 */
      var units = batches.map(function (bt, i) {
        var u = parseBatch(bt.title);
        u.batch = bt;
        u.session = sessions[i] || null;
        return u;
      });
      var claimed = {};
      units.forEach(function (u) {
        if (!u.from) return;
        seg.sections.forEach(function (s) {
          var t = secTuple(s.number);
          if (inRange(t, u.from, u.to)) claimed[s.number] = true;
        });
      });
      var rest = seg.sections.filter(function (s) { return !claimed[s.number]; });
      units.forEach(function (u) {
        if (u.from) return;
        var per = Math.max(1, Math.ceil(rest.length / units.filter(function (x) { return !x.from; }).length));
        u.own = rest.splice(0, per);
      });
      units.forEach(function (u) {
        u.sections = u.own || seg.sections.filter(function (s) {
          return inRange(secTuple(s.number), u.from, u.to);
        });
      });

      var unit = q.has('unit') ? Number(q.get('unit')) : 0;
      if (!(unit >= 0 && unit <= units.length)) unit = 0;

      /* 当前课次上下文：homework.js 提交归档时读取（学生×章×课次） */
      window.UphysUnit = { id: id, unit: unit };

      document.title = '第 ' + data.chapter + ' 章 ' + data.title +
        (unit ? ' · 第 ' + unit + ' 次课' : ' · 导学') + ' · 大学物理';

      var head = document.getElementById('chapter-head');
      head.innerHTML =
        '<div class="week">' + (data.week || '') + ' · ' + window.UPhysUtils.subjectName(data.subject) + '</div>' +
        '<h1>第 ' + data.chapter + ' 章　' + data.title + '</h1>' +
        '<div class="sub">配套教材：马文蔚《物理学》（高等教育出版社，第七版）</div>';

      /* 划词问 AI 提醒：紧跟章标题/教材说明，导学与每次课都常驻可见 */
      var askTip = el('div', 'ask-tip');
      askTip.innerHTML = '💡 <b>划词问 AI</b>：阅读中遇到不懂的段落，直接用鼠标选中它，' +
        '点弹出的「✦ 就选中内容问 AI」，AI 会结合上下文为你展开讲解。';
      head.appendChild(askTip);

      buildUnitList(id, units, unit, data);

      if (unit === 0) {
        renderGuidePage(rootEl, data, guide, seg, units.length);
      } else {
        renderUnit(rootEl, data, guide, units[unit - 1], unit, units.length, id, nextCh);
      }

      window.renderMath(rootEl);
      window.UPhysUtils.setupReveal();
      /* 首屏内容立即可见：不等 IntersectionObserver 首帧回调（某些环境会推迟） */
      requestAnimationFrame(function () {
        rootEl.querySelectorAll('.reveal').forEach(function (n) {
          var r = n.getBoundingClientRect();
          if (r.top < window.innerHeight && r.bottom > 0) n.classList.add('visible');
        });
      });
      window.UPhysUtils.setupSelectionAsk(rootEl, id);

      var badge = document.getElementById('side-difficulty');
      if (badge && data.difficulty) badge.textContent = '难度：' + data.difficulty;

      recordProgress(id, data, unit, units);
    }).catch(function (e) {
      rootEl.innerHTML = '<div class="b-callout co-danger"><div class="co-title">章节数据加载失败</div>' +
        '<div class="co-body">无法读取 data/chapters/' + id + '.json（' + e.message + '）。</div></div>';
    });
  }

  /* ---------- 正文顶部：学习路径横向进度条 ---------- */
  function buildUnitList(id, units, curUnit, data) {
    var box = document.getElementById('unit-rail');
    if (!box) return;
    var done = lsGet('uphys:units:' + id, {});
    function item(u, icon, label, sub) {
      var a = el('a', u === curUnit ? 'on' : '');
      a.href = 'learn.html?id=' + id + '&unit=' + u;
      a.innerHTML = '<span class="u-label">' + icon + ' ' + esc(label) +
        (done[u] ? '<span class="u-done">✓</span>' : '') + '</span>' +
        (sub ? '<span class="u-sub">' + esc(sub) + '</span>' : '');
      return a;
    }
    box.appendChild(item(0, '📌', '导学', '知识地图'));
    units.forEach(function (u, i) {
      var icon = u.special ? (/习题课/.test(u.special) ? '⚙' : '📗') : '📖';
      box.appendChild(item(i + 1, icon, u.special || ('第 ' + (i + 1) + ' 次课'), u.topic ||
        (u.sections[0] ? u.sections[0].number + ' 起' : '')));
    });
  }

  /* ---------- unit=0：导学独立页 ---------- */
  function renderGuidePage(rootEl, data, guide, seg, unitCount) {
    var tocHead = document.getElementById('toc-head');
    var tocList = document.getElementById('toc-list');
    var fHead = document.getElementById('side-f-head');
    if (fHead) fHead.style.display = 'none';

    if (guide) {
      var box = el('div', 'guide guide-full');
      var h = guide.howto || {};
      var prereqText = Array.isArray(h.prereq) ? h.prereq.join('；') : h.prereq;
      /* 章前导言（承上启下 + 内容总览）收进导学面板顶部，不再单独挂页尾 */
      var introParas = seg.preamble
        .filter(function (b) { return b.type === 'text'; })
        .map(function (b) {
          var h2 = String(b.html || '').trim();
          return /^<p[\s>]/i.test(h2) ? h2 : '<p>' + h2 + '</p>';
        }).join('');
      var html = '<div class="guide-panel" id="gp-howto">' +
        '<h3 class="g-h">📌 本章导学</h3>' +
        (introParas ? '<div class="g-intro">' + introParas + '</div>' : '') +
        (prereqText ? '<div class="g-row"><span class="g-label">先修</span><span>' + prereqText + '</span></div>' : '') +
        (h.steps ? '<div class="g-row"><span class="g-label">建议学法</span><ol class="g-steps">' +
          h.steps.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ol></div>' : '') +
        (h.objectives ? '<div class="g-row"><span class="g-label">学完你将能</span><ul class="g-hard">' +
          h.objectives.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ul></div>' : '') +
        (h.hours ? '<div class="g-row"><span class="g-label">预计用时</span><span>' + h.hours + '</span></div>' : '') +
        (h.hardpoints ? '<div class="g-row"><span class="g-label">硬骨头</span><ul class="g-hard">' +
          h.hardpoints.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ul></div>' : '') +
        '</div>';
      if (guide.mindmap) {
        html += '<div class="guide-panel" id="gp-map">' +
          '<h3 class="g-h">🗺 知识结构</h3>' +
          '<div class="mm-legend">' +
          '<span><i class="mm-mark key">重点</i> 主干考点</span>' +
          '<span><i class="mm-mark hard">难点</i> 需要多花时间</span>' +
          '<span><i class="mm-kw hard">⚠</i> 具体易卡点</span>' +
          '<span><i class="mmt-rel">关系</i> 概念间的逻辑纽带</span>' +
          '</div>' +
          '<div class="mmt-root">' + guide.mindmap.root + '</div>' +
          window.UPhysUtils.mmNodes(guide.mindmap.tree || guide.mindmap.branches || []) +
          '</div>';
      }
      if (guide.preview) {
        html += '<div class="guide-panel" id="gp-preview">' +
          '<h3 class="g-h">❓ 预习思考</h3>' +
          '<div class="g-tip">每次课开场还会再次遇到对应小节的思考题；这里先混个脸熟</div>' +
          guide.preview.map(function (s) {
            return '<div class="g-sec"><div class="g-sec-label">§ ' + s.section + '</div><ol>' +
              s.questions.map(function (qq) { return '<li>' + qq + '</li>'; }).join('') +
              '</ol></div>';
          }).join('') + '</div>';
      }
      box.innerHTML = html;
      rootEl.appendChild(box);

      /* 左栏不再留白：导学三板块的锚点目录 + 滚动联动 */
      if (tocHead) tocHead.textContent = '导学内容';
      if (tocList) {
        [['gp-howto', '📌　本章导学'], ['gp-map', '🗺　知识结构'], ['gp-preview', '❓　预习思考']]
          .forEach(function (x) {
            if (!document.getElementById(x[0])) return;
            var a = el('a');
            a.href = '#' + x[0];
            a.textContent = x[1];
            tocList.appendChild(a);
          });
        window.UPhysUtils.setupTocSpy();
      }
    }

    /* 章前导言中非文本积木（极少见）仍在导学卡下方渲染 */
    var pre = seg.preamble.filter(function (b) { return b.type !== 'intro' && b.type !== 'text'; });
    if (pre.length) {
      var preHost = el('div');
      rootEl.appendChild(preHost);
      window.Renderer.render(Object.assign({}, data, { blocks: pre }), preHost);
    }

    /* 开始学习 CTA */
    var cta = el('div', 'unit-nav');
    cta.innerHTML = '<span></span><a class="ch-nav-link next" href="learn.html?id=' + data.id +
      '&unit=1">开始学习 · 第 1 次课 →</a>';
    rootEl.appendChild(cta);
  }

  /* ---------- unit=1..N：单元学习页 ---------- */
  function renderUnit(rootEl, data, guide, u, unit, unitCount, id, nextCh) {
    /* 单元横幅 */
    var rangeText = u.sections.length
      ? u.sections[0].number + (u.sections.length > 1 ? ' ～ ' + u.sections[u.sections.length - 1].number : '')
      : '';
    var banner = el('div', 'unit-banner');
    banner.innerHTML =
      '<div class="ub-kicker">' + (u.special ? esc(u.special) : '第 ' + unit + ' 次课 / 共 ' + unitCount + ' 次') + '</div>' +
      '<h2>' + esc(u.topic || u.special || '本次课') + '</h2>' +
      (rangeText ? '<div class="ub-range">覆盖小节 § ' + rangeText + '</div>' : '');
    rootEl.appendChild(banner);

    /* 学前思考卡：本单元小节对应的预习题
       （节号归一化：导学数据用教材写法 7-3，章节数据用 7.3，统一按点号比较） */
    if (guide && guide.preview) {
      var normSec = function (x) { return String(x).replace(/[-–—]/g, '.'); };
      var secsInUnit = {};
      u.sections.forEach(function (s) { secsInUnit[normSec(s.number)] = true; });
      var hits = guide.preview.filter(function (p) { return secsInUnit[normSec(p.section)]; });
      if (hits.length) {
        var card = el('details', 'preview-card');
        card.open = true;
        var qs = '';
        hits.forEach(function (p) {
          qs += '<div class="g-sec"><div class="g-sec-label">§ ' + p.section + '</div><ol>' +
            p.questions.map(function (qq) { return '<li>' + qq + '</li>'; }).join('') +
            '</ol></div>';
        });
        card.innerHTML = '<summary>🎯 学前思考 · 带着这 ' +
          hits.reduce(function (n, p) { return n + p.questions.length; }, 0) +
          ' 个问题进入本次课</summary><div class="pc-body">' + qs + '</div>';
        rootEl.appendChild(card);
      }
    }

    /* 内容切片：本单元小节 + 本次课作业（含对应追问场次） */
    var blocks = [];
    u.sections.forEach(function (s) { blocks = blocks.concat(s.blocks); });
    var hw = segment(data.blocks).homework;
    var hwSlice = {
      type: 'homework',
      title: u.special || '本次课作业',
      allowRetry: hw.allowRetry,
      showAnswerAfter: hw.showAnswerAfter,
      /* 单元模式说明语在数据层传递（作业 DOM 是 rAF 异步挂载的，
         渲染后同步改 .hw-note 永远找不到节点——2026-08-25 巡检发现的哑炮） */
      notePrefix: '本次课作业独立提交。',
      batches: [u.batch]
    };
    if (u.session && hw.socratic) {
      hwSlice.socratic = { type: 'socratic', chapter: hw.socratic.chapter, sessions: [u.session] };
    }
    blocks.push(hwSlice);

    var host = el('div');
    rootEl.appendChild(host);
    var ctx = window.Renderer.render(Object.assign({}, data, { blocks: blocks }), host);

    /* 页内目录 + 滚动联动 */
    var tocList = document.getElementById('toc-list');
    if (tocList) {
      ctx.toc.forEach(function (t) {
        var a = el('a', t.cls || '');
        a.href = '#' + t.id;
        a.textContent = t.label;
        tocList.appendChild(a);
      });
      window.UPhysUtils.setupTocSpy();
    }

    /* 右栏：本单元公式 */
    var side = document.getElementById('side-formulas');
    if (side) {
      var mfCards = [];
      ctx.formulas.slice(0, 8).forEach(function (f) {
        var n = el('div', 'mini-formula');
        var body = el('div');
        if (window.katex) {
          try { window.katex.render(f.latex, body, { displayMode: false, throwOnError: false }); }
          catch (e) { body.textContent = f.latex; }
        } else body.textContent = f.latex;
        n.appendChild(body);
        if (f.label) n.appendChild(el('div', 'mf-label', f.label));
        side.appendChild(n);
        mfCards.push(n);
      });
      /* 超宽公式自动缩号：分段函数等 KaTeX 不会换行，overflow 裁切会丢内容。
         先入 DOM 再量；KaTeX 字体异步加载会改宽度，fonts.ready 后必须复测 */
      var shrinkMf = function (n) {
        var kk = n.querySelector('.katex');
        if (!kk) return;
        kk.style.fontSize = '';
        var avail = n.clientWidth - 24, w = kk.getBoundingClientRect().width;
        if (w > avail) {
          n.classList.add('mf-tight');
          kk.style.fontSize = Math.max(0.62, avail / w * 0.97).toFixed(3) + 'em';
        }
      };
      mfCards.forEach(shrinkMf);
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(function () { mfCards.forEach(shrinkMf); });
      }
    }

    /* 底部：完成标记 + 上/下一单元 */
    var done = lsGet('uphys:units:' + id, {});
    var nav = el('div', 'unit-nav');
    var prevHtml = unit > 1
      ? '<a class="ch-nav-link" href="learn.html?id=' + id + '&unit=' + (unit - 1) + '">← 第 ' + (unit - 1) + ' 次课</a>'
      : '<a class="ch-nav-link" href="learn.html?id=' + id + '&unit=0">← 导学</a>';
    var nextHtml = unit < unitCount
      ? '<a class="ch-nav-link next" href="learn.html?id=' + id + '&unit=' + (unit + 1) + '">第 ' + (unit + 1) + ' 次课 →</a>'
      : (nextCh
        ? '<a class="ch-nav-link next" href="learn.html?id=' + nextCh.id + '&unit=0">本章完成 · ' + esc(nextCh.label) + ' →</a>'
        : '<a class="ch-nav-link next" href="index.html#subjects">本章完成 · 回目录选章 →</a>');
    nav.innerHTML = prevHtml +
      '<button type="button" class="btn-done' + (done[unit] ? ' on' : '') + '">' +
      (done[unit] ? '✓ 本单元已完成' : '标记本单元已学完') + '</button>' + nextHtml;
    nav.querySelector('.btn-done').addEventListener('click', function () {
      var d2 = lsGet('uphys:units:' + id, {});
      d2[unit] = !d2[unit];
      if (!d2[unit]) delete d2[unit];
      lsSet('uphys:units:' + id, d2);
      var btn = nav.querySelector('.btn-done');
      btn.classList.toggle('on', !!d2[unit]);
      btn.textContent = d2[unit] ? '✓ 本单元已完成' : '标记本单元已学完';
      /* 同步顶部进度条的完成勾 */
      document.getElementById('unit-rail').innerHTML = '';
      buildUnitList(id, unitsOf(data), unit, data);
    });
    rootEl.appendChild(nav);
  }

  /* buildUnitList 需要 units——从 data 重建一份（与 bootLearn 同逻辑） */
  function unitsOf(data) {
    var seg = segment(data.blocks);
    var hw = seg.homework || { batches: [] };
    var batches = (hw.batches && hw.batches.length) ? hw.batches : [{ title: '', items: hw.items || [] }];
    return batches.map(function (bt) {
      var u = parseBatch(bt.title);
      u.batch = bt;
      u.sections = seg.sections.filter(function (s) {
        return inRange(secTuple(s.number), u.from, u.to);
      });
      return u;
    });
  }

  /* ---------- 继续学习记录（含单元号） ---------- */
  function recordProgress(id, data, unit, units) {
    var unitLabel = unit === 0 ? '导学'
      : '第 ' + unit + ' 次课' + (units[unit - 1] && units[unit - 1].topic ? '　' + units[unit - 1].topic : '');
    var prev = lsGet('uphys:last', null);
    lsSet('uphys:last', {
      id: id, chapter: data.chapter, title: data.title,
      page: 'learn', unit: unit, unitLabel: unitLabel,
      scrollY: (prev && prev.id === id && prev.unit === unit) ? prev.scrollY : 0,
      ts: Date.now()
    });
    var st;
    window.addEventListener('scroll', function () {
      clearTimeout(st);
      st = setTimeout(function () {
        var rec = lsGet('uphys:last', null);
        if (rec && rec.id === id && rec.page === 'learn' && rec.unit === unit) {
          rec.scrollY = window.scrollY; rec.ts = Date.now();
          lsSet('uphys:last', rec);
        }
      }, 400);
    }, { passive: true });
    if (new URLSearchParams(location.search).get('resume') === '1') {
      var rec2 = lsGet('uphys:last', null);
      if (rec2 && rec2.id === id && rec2.unit === unit && rec2.scrollY > 200) {
        setTimeout(function () { window.scrollTo({ top: rec2.scrollY, behavior: 'instant' }); }, 500);
        setTimeout(function () { window.scrollTo({ top: rec2.scrollY, behavior: 'instant' }); }, 1500);
      }
    }
  }

  document.addEventListener('DOMContentLoaded', bootLearn);
})();
