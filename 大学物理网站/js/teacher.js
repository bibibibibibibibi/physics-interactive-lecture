/* ============================================================
 * teacher.js — 教师工作台 v3
 * 分区：📊 成绩册   （章→课次级联筛选 + CSV 导出）
 *       🗂 作业批改 （题目原文 + 学生作答 + AI 批改对照，随时人工核查；
 *                    调分留痕 / 删除误提交）
 *       🦉 讨论    （苏格拉底讨论专门后台：话题卡 + 参与统计 +
 *                    AI 总结 + 学生对话卡片墙）
 *       ✦ 划词问答（学习过程中的 AI 辅助问答记录）
 *       👥 学生管理 / 💾 数据备份
 * 仅 role=teacher 可见；所有接口带 Authorization 头。
 * ============================================================ */
(function () {
  'use strict';
  var root = document.getElementById('tch-root');

  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }
  function esc(s) { var d = document.createElement('div'); d.textContent = String(s); return d.innerHTML; }
  function fmtTime(iso) { return new Date(iso).toLocaleString('zh-CN', { hour12: false }); }

  var SESS = null;
  function api(path, opts) {
    opts = opts || {};
    opts.headers = Object.assign({ 'Authorization': 'Bearer ' + SESS.token }, opts.headers || {});
    if (opts.body) opts.headers['Content-Type'] = 'application/json';
    return fetch(path, opts).then(function (r) {
      if (r.status === 401 || r.status === 403) throw new Error('auth');
      return r.json();
    });
  }
  function post(path, payload) { return api(path, { method: 'POST', body: JSON.stringify(payload || {}) }); }

  function denied(msg) {
    root.innerHTML = '';
    var d = el('div', 'tch-denied');
    d.innerHTML = '<p>🔒 ' + esc(msg) + '</p>' +
      '<p>请用教师账号从右上角「登录 / 注册」入口登录。</p>';
    root.appendChild(d);
  }

  /* ---------- 章节 JSON 缓存（取题目原文 / 讨论话题） ---------- */
  var chCache = {};
  function loadChapter(ch) {
    if (!chCache[ch]) {
      chCache[ch] = fetch('data/chapters/' + ch + '.json').then(function (r) { return r.json(); });
    }
    return chCache[ch];
  }
  function homeworkOf(data) {
    var blocks = data.blocks || [];
    for (var i = 0; i < blocks.length; i++) if (blocks[i].type === 'homework') return blocks[i];
    return null;
  }

  /* ---------- 级联筛选：章 → 课次（可选学号输入） ---------- */
  function buildCasc(bar, rows, onChange, withSid) {
    bar.innerHTML =
      (withSid ? '<input class="tch-sel tf-sid" placeholder="学号筛选" style="width:110px">' : '') +
      '<select class="tch-sel tf-ch"><option value="">全部章节</option></select>' +
      '<select class="tch-sel tf-un"><option value="">全部课次</option></select>';
    var chSel = bar.querySelector('.tf-ch'), unSel = bar.querySelector('.tf-un');
    var chapters = {};
    rows.forEach(function (r) { chapters[r.chapter] = true; });
    Object.keys(chapters).sort().forEach(function (c) {
      chSel.appendChild(new Option('第 ' + c.replace('ch', '') + ' 章（' + c + '）', c));
    });
    function fillUnits() {
      var ch = chSel.value, us = {};
      rows.forEach(function (r) { if (!ch || r.chapter === ch) us[r.unit] = true; });
      unSel.innerHTML = '<option value="">全部课次</option>';
      Object.keys(us).sort(function (a, b) { return a - b; }).forEach(function (u) {
        unSel.appendChild(new Option('第 ' + u + ' 次课', u));
      });
    }
    fillUnits();
    chSel.addEventListener('change', function () { fillUnits(); onChange(); });
    unSel.addEventListener('change', onChange);
    if (withSid) bar.querySelector('.tf-sid').addEventListener('input', onChange);
    return {
      get: function () {
        return {
          sid: withSid ? bar.querySelector('.tf-sid').value.trim() : '',
          ch: chSel.value,
          unit: unSel.value ? Number(unSel.value) : 0
        };
      },
      set: function (ch, unit) {
        chSel.value = ch; fillUnits(); unSel.value = String(unit);
      }
    };
  }

  /* ---------- 作业明细：题目原文 + 作答 + AI 批改 + 参考答案 ---------- */
  var HW_TYPE = { choice: '单选', fill: '填空', calculation: '计算', derivation: '推导', qa: '问答' };
  function hwDetail(r, batch) {
    var items = (batch && batch.items) || [];
    var d = el('div', 'tch-detail');
    var ans = r.answers || {}, gr = r.grading || {};
    var keys = {};
    Object.keys(ans).forEach(function (k) { keys[k] = true; });
    Object.keys(gr).forEach(function (k) { if (k !== '_manualAdjusts') keys[k] = true; });
    var ks = Object.keys(keys).sort();
    if (!ks.length) { d.appendChild(el('div', 'tch-empty', '无明细数据')); return d; }
    ks.forEach(function (k) {
      var a = ans[k] || {}, g = gr[k] || {};
      var idx = Number(String(k).replace('q', ''));
      var item = items[idx] || {};
      var row = el('div', 'tch-q');
      var head = '<strong>第 ' + (idx + 1) + ' 题</strong> <span class="tch-tag">' +
        (HW_TYPE[a.type || item.type] || a.type || item.type || '—') + '</span> ';
      if (g.pending) head += '<span style="color:#c0392b">' + esc(g.pending) + '</span>';
      else if (typeof g.score === 'number') {
        head += '得分 ' + g.score + ' / ' + (g.maxScore != null ? g.maxScore : (g.max != null ? g.max : '—')) +
          (g.ok === true ? ' ✓' : g.ok === false ? ' ✗' : '') + (g.demo ? '（演示批改）' : '');
      }
      row.innerHTML = head;
      if (item.question) row.appendChild(el('div', 'tch-q-q', '题目：' + esc(item.question)));
      var ansTxt = '';
      if (a.type === 'choice') ansTxt = '选项 ' + (a.value == null ? '（未选）' : String.fromCharCode(65 + Number(a.value)));
      else if (a.type === 'fill') ansTxt = Array.isArray(a.value) ? a.value.join('；') : String(a.value || '');
      else if (a.type === 'calculation') {
        ansTxt = '数值答案：' + (a.numeric || '（未填）') +
          (a.process ? '；过程：' + a.process : '') +
          (a.images ? '（过程图 ' + a.images + ' 张）' : '');
      } else ansTxt = String(a.text != null ? a.text : (a.value != null ? a.value : ''));
      row.appendChild(el('div', 'tch-q-ans', '学生作答：' + esc(ansTxt || '（空）')));
      if (g.feedback) row.appendChild(el('div', 'tch-q-fb', 'AI 评语：' + esc(g.feedback)));
      if (g.processReview) row.appendChild(el('div', 'tch-q-fb', 'AI 过程评判：' + esc(g.processReview)));
      var ref = item.reference || item.solution || item.explanation;
      if (ref) {
        var det = el('details', 'tch-q-ref');
        det.innerHTML = '<summary>参考答案（核对 AI 批改用）</summary><div>' + esc(ref) + '</div>';
        row.appendChild(det);
      }
      d.appendChild(row);
    });
    var adj = gr._manualAdjusts || [];
    if (adj.length) {
      d.appendChild(el('div', 'tch-q-fb', '调分历史：' + esc(adj.map(function (x) {
        return String(x.at).slice(0, 19).replace('T', ' ') + ' ' + x.from + ' → ' + x.to +
          (x.note ? '（' + x.note + '）' : '');
      }).join('；'))));
    }
    var pics = (r.processImages || []).map(function (p) { return p.key + '×' + p.count; }).join('，');
    d.appendChild(el('div', 'tch-q-fb', '过程图片：' + (pics || '无')));
    return d;
  }

  /* ================= 分区一：成绩册 ================= */
  function buildGrades(box) {
    var head = el('div', 'tch-head');
    var filtHost = el('span');
    head.appendChild(filtHost);
    var exp = el('button', 'tch-export', '⬇ 导出 CSV');
    exp.type = 'button';
    head.appendChild(exp);
    box.appendChild(head);
    var body = el('div');
    box.appendChild(body);

    var all = [], filt = null;
    api('/api/submissions').then(function (j) {
      all = j.submissions || [];
      filt = buildCasc(filtHost, all, render, false);
      render();
    }).catch(function (e) {
      body.innerHTML = '<div class="tch-empty">' + (e.message === 'auth' ? '登录态失效，请重新登录。' : '无法连接服务器。') + '</div>';
    });

    function render() {
      var f = filt ? filt.get() : { ch: '', unit: 0 };
      var rows = all.filter(function (r) {
        return (!f.ch || r.chapter === f.ch) && (!f.unit || r.unit === f.unit);
      });
      body.innerHTML = '';
      if (!rows.length) { body.innerHTML = '<div class="tch-empty">暂无提交记录。</div>'; return; }
      var tree = {};
      rows.forEach(function (r) {
        tree[r.chapter] = tree[r.chapter] || {};
        tree[r.chapter][r.unit] = tree[r.chapter][r.unit] || [];
        tree[r.chapter][r.unit].push(r);
      });
      Object.keys(tree).sort().forEach(function (ch) {
        Object.keys(tree[ch]).sort(function (a, b) { return a - b; }).forEach(function (u) {
          var list = tree[ch][u];
          body.appendChild(el('div', 'tch-unit',
            '第 ' + ch.replace('ch', '') + ' 章 · 第 ' + u + ' 次课　' +
            '<small style="font-weight:400;color:var(--muted)">' + esc(list[0].batchTitle || '') +
            ' · ' + list.length + ' 条提交</small>'));
          var t = el('table', 'tch-table');
          t.innerHTML = '<thead><tr><th>学号</th><th>姓名</th><th>班级</th>' +
            '<th>得分</th><th>版本</th><th>提交时间</th></tr></thead>';
          var tb = el('tbody');
          list.forEach(function (r) {
            var tr = el('tr');
            var adj = (r.grading && r.grading._manualAdjusts && r.grading._manualAdjusts.length)
              ? ' <span class="tch-tag">调过分</span>' : '';
            tr.innerHTML = '<td>' + esc(r.studentId) + '</td><td>' + esc(r.name) + '</td>' +
              '<td>' + esc(r.className || '—') + '</td>' +
              '<td>' + (r.score == null ? '—' : r.score) + adj + '</td>' +
              '<td>v' + r.version + '</td><td>' + fmtTime(r.createdAt) + '</td>';
            tb.appendChild(tr);
          });
          t.appendChild(tb);
          body.appendChild(t);
        });
      });
    }

    exp.addEventListener('click', function () {
      var f = filt ? filt.get() : { ch: '', unit: 0 };
      var qs = (f.ch ? '?chapter=' + encodeURIComponent(f.ch) + (f.unit ? '&unit=' + f.unit : '') : '');
      download('/api/grades.csv' + qs, 'grades' + (f.ch ? '-' + f.ch : '') + (f.unit ? '-u' + f.unit : '') + '.csv');
    });
  }

  /* ================= 分区二：作业批改（题目+作答+AI批改对照） ================= */
  function buildSubmissions(box) {
    var bar = el('div', 'tch-head');
    box.appendChild(bar);
    var body = el('div');
    box.appendChild(body);

    var all = [], filt = null;
    api('/api/submissions').then(function (j) {
      all = j.submissions || [];
      filt = buildCasc(bar, all, render, true);
      render();
    }).catch(function () { body.innerHTML = '<div class="tch-empty">无法连接服务器。</div>'; });

    function reload() {
      return api('/api/submissions').then(function (j) { all = j.submissions || []; render(); });
    }

    function render() {
      var f = filt ? filt.get() : { sid: '', ch: '', unit: 0 };
      var rows = all.filter(function (r) {
        return (!f.sid || r.studentId.indexOf(f.sid) >= 0) &&
               (!f.ch || r.chapter === f.ch) &&
               (!f.unit || r.unit === f.unit);
      });
      body.innerHTML = '';
      if (!rows.length) { body.innerHTML = '<div class="tch-empty">没有匹配的提交记录。</div>'; return; }
      var t = el('table', 'tch-table');
      t.innerHTML = '<thead><tr><th>ID</th><th>学号</th><th>姓名</th><th>章/课次</th>' +
        '<th>批次</th><th>得分</th><th>版本</th><th>时间</th><th>操作</th></tr></thead>';
      var tb = el('tbody');
      rows.slice().reverse().forEach(function (r) {
        var tr = el('tr');
        var adj = (r.grading && r.grading._manualAdjusts) || [];
        tr.innerHTML = '<td>' + r.id + '</td><td>' + esc(r.studentId) + '</td><td>' + esc(r.name) + '</td>' +
          '<td>' + r.chapter + ' / 第' + r.unit + '次</td>' +
          '<td>' + esc(r.batchTitle || '—') + '</td>' +
          '<td>' + (r.score == null ? '—' : r.score) +
            (adj.length ? ' <span class="tch-tag">调' + adj.length + '</span>' : '') + '</td>' +
          '<td>v' + r.version + '</td><td>' + fmtTime(r.createdAt) + '</td>';
        var ops = el('td');
        var adjBtn = el('button', 'tch-op', '调分');
        adjBtn.type = 'button';
        adjBtn.addEventListener('click', function () {
          var v = prompt('新得分（当前：' + (r.score == null ? '无' : r.score) + '）：');
          if (v === null) return;
          var num = Number(v);
          if (isNaN(num) || num < 0) { alert('得分必须是不小于 0 的数字'); return; }
          var note = prompt('调分说明（会留痕，可留空）：') || '';
          post('/api/admin/adjust-score', { id: r.id, score: num, note: note })
            .then(reload).catch(function () { alert('调分失败'); });
        });
        var delBtn = el('button', 'tch-op tch-op-danger', '删除');
        delBtn.type = 'button';
        delBtn.addEventListener('click', function () {
          if (!confirm('确定删除 #' + r.id + '（' + r.studentId + ' · ' + r.chapter +
              ' 第' + r.unit + '次课 · v' + r.version + '）？此操作不可恢复。')) return;
          post('/api/admin/delete-submission', { id: r.id })
            .then(reload).catch(function () { alert('删除失败'); });
        });
        ops.appendChild(adjBtn); ops.appendChild(delBtn);
        ops.addEventListener('click', function (e) { e.stopPropagation(); });
        tr.appendChild(ops);
        /* 行点击展开批改对照明细（题目原文 + 作答 + AI 批改 + 参考答案） */
        tr.classList.add('tch-row-click');
        tr.title = '点击展开批改对照';
        tr.addEventListener('click', function () {
          var next = tr.nextSibling;
          if (next && next.classList && next.classList.contains('tch-detail-row')) { next.remove(); return; }
          var dr = el('tr', 'tch-detail-row');
          var td = el('td');
          td.colSpan = 9;
          td.appendChild(el('div', 'tch-empty', '载入题目…'));
          dr.appendChild(td);
          tr.parentNode.insertBefore(dr, tr.nextSibling);
          loadChapter(r.chapter).then(function (data) {
            var hw = homeworkOf(data);
            var batch = hw && hw.batches ? hw.batches[r.unit - 1] : null;
            td.innerHTML = '';
            td.appendChild(hwDetail(r, batch));
          }).catch(function () {
            td.innerHTML = '';
            td.appendChild(hwDetail(r, null));   /* 章节 JSON 取不到时仍显示作答与判分 */
          });
        });
        tb.appendChild(tr);
      });
      t.appendChild(tb);
      body.appendChild(t);
      body.appendChild(el('div', 'tch-empty', '共 ' + rows.length + ' 条（最新在前），点行展开批改对照'));
    }
  }

  /* ================= 分区三：🦉 讨论（参考样式：话题卡 + 对话卡片墙） ================= */
  function buildDiscuss(box) {
    var bar = el('div', 'tch-head');
    box.appendChild(bar);
    var layout = el('div', 'tch-disc');
    var left = el('div', 'tch-disc-left');
    var right = el('div', 'tch-disc-right');
    layout.appendChild(left); layout.appendChild(right);
    box.appendChild(layout);

    var logs = [], students = [], filt = null;
    Promise.all([api('/api/socratic-logs'), api('/api/students')]).then(function (rs) {
      logs = rs[0].logs || [];
      students = rs[1].students || [];
      if (!logs.length) {
        left.innerHTML = '<div class="tch-empty">暂无讨论记录。</div>';
        return;
      }
      filt = buildCasc(bar, logs, render, false);
      /* 默认定位到最近一场有讨论的 章+课次 */
      var latest = logs.slice().sort(function (a, b) {
        return new Date(b.updatedAt) - new Date(a.updatedAt);
      })[0];
      filt.set(latest.chapter, latest.unit);
      render();
    }).catch(function () { left.innerHTML = '<div class="tch-empty">无法连接服务器。</div>'; });

    function render() {
      var f = filt.get();
      left.innerHTML = '';
      right.innerHTML = '';
      if (!f.ch || !f.unit) {
        left.innerHTML = '<div class="tch-empty">请选择具体章节与课次，查看该场讨论。</div>';
        return;
      }
      var rows = logs.filter(function (r) { return r.chapter === f.ch && r.unit === f.unit; });

      /* 左栏：话题卡（取章节 JSON 里的正式讨论题） */
      loadChapter(f.ch).then(function (data) {
        var hw = homeworkOf(data);
        var ses = hw && hw.socratic && hw.socratic.sessions
          ? hw.socratic.sessions[f.unit - 1] : null;
        var card = el('div', 'tch-topic-card');
        card.innerHTML = '<div class="ttc-kicker">🦉 本场讨论话题 · 第 ' + f.unit + ' 次课</div>';
        if (ses && ses.topics && ses.topics.length) {
          ses.topics.forEach(function (t) {
            card.appendChild(el('div', 'ttc-topic', esc(t.title)));
            if (t.question) card.appendChild(el('div', 'ttc-q', esc(t.question)));
          });
        } else {
          var topics = {};
          rows.forEach(function (r) { if (r.topic) topics[r.topic] = true; });
          Object.keys(topics).forEach(function (t) { card.appendChild(el('div', 'ttc-topic', esc(t))); });
          if (!Object.keys(topics).length) card.appendChild(el('div', 'ttc-q', '（话题以记录为准）'));
        }
        left.appendChild(card);

        /* 参与统计 + 未参与名单 */
        var joined = {};
        rows.forEach(function (r) { joined[r.studentId] = true; });
        var absent = students.filter(function (s) { return !joined[s.studentId]; });
        var msgs = rows.reduce(function (n, r) { return n + (r.msgCount || 0); }, 0);
        var stat = el('div', 'tch-stat-card');
        stat.innerHTML = '<strong>' + rows.length + '</strong> 人参与 / 共 ' + students.length + ' 人' +
          ' · <strong>' + msgs + '</strong> 条消息' +
          (rows.length ? ' · 人均 ' + (msgs / rows.length).toFixed(1) + ' 条' : '');
        if (absent.length) {
          stat.appendChild(el('div', 'ttc-absent',
            '未参与：' + absent.map(function (s) { return esc(s.name); }).join('、')));
        }
        left.appendChild(stat);

        /* AI 总结本场讨论 */
        var sumBtn = el('button', 'tch-export tch-sum-btn', '✦ AI 总结本场讨论');
        sumBtn.type = 'button';
        var sumBox = el('div', 'tch-summary');
        sumBtn.addEventListener('click', function () {
          if (!rows.length) { sumBox.innerHTML = '<em>本场还没有讨论内容可总结。</em>'; return; }
          sumBtn.disabled = true;
          sumBox.innerHTML = '<em>AI 正在阅读 ' + rows.length + ' 场对话并总结…</em>';
          var digest = rows.map(function (r) {
            return '【学生 ' + r.name + '】\n' + (r.messages || []).map(function (m) {
              return (m.role === 'user' ? '学生：' : '助教：') + m.content;
            }).join('\n');
          }).join('\n\n');
          fetch('/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              mode: 'summarize', chapter: f.ch,
              topic: card.textContent.slice(0, 80),
              messages: [{ role: 'user', content: digest }]
            })
          }).then(function (r) {
            if (!r.ok) throw new Error('HTTP ' + r.status);
            return r.json();
          }).then(function (j) {
            sumBox.innerHTML = '<div class="ts-head">✦ 本场讨论总结（AI 生成，仅供参考）</div>' +
              '<div class="ts-body">' + esc(j.reply || '(空)') + '</div>';
          }).catch(function () {
            sumBox.innerHTML = '<em>AI 总结暂时不可用（后端未启动或密钥未配置）。</em>';
          }).then(function () { sumBtn.disabled = false; });
        });
        left.appendChild(sumBtn);
        left.appendChild(sumBox);
      });

      /* 右栏：学生对话卡片墙（每人一张卡，卡内滚动） */
      if (!rows.length) {
        right.innerHTML = '<div class="tch-empty">本场还没有学生参与讨论。</div>';
        return;
      }
      var grid = el('div', 'tch-stu-cards');
      rows.sort(function (a, b) { return new Date(a.createdAt) - new Date(b.createdAt); })
        .forEach(function (r, i) {
          var c = el('div', 'tch-stu-card');
          c.appendChild(el('div', 'tsc-head',
            '学生 ' + (i + 1) + ' · ' + esc(r.name) + '（' + esc(r.studentId) + '）' +
            '<span>' + fmtTime(r.updatedAt) + '</span>'));
          var bd = el('div', 'tsc-body');
          (r.messages || []).forEach(function (m) {
            bd.appendChild(el('div', 'dc-m ' + (m.role === 'user' ? 'u' : 'a'),
              '<strong>' + (m.role === 'user' ? '学生' : '助教') + '：</strong>' + esc(m.content)));
          });
          c.appendChild(bd);
          grid.appendChild(c);
        });
      right.appendChild(grid);
    }
  }

  /* ================= 分区四：✦ 划词问答 ================= */
  function buildAsk(box) {
    var bar = el('div', 'tch-head');
    box.appendChild(bar);
    var body = el('div');
    box.appendChild(body);

    var all = [], filt = null;
    api('/api/ask-logs').then(function (j) {
      all = j.logs || [];
      filt = buildCasc(bar, all, render, true);
      render();
    }).catch(function () { body.innerHTML = '<div class="tch-empty">无法连接服务器。</div>'; });

    function render() {
      var f = filt ? filt.get() : { sid: '', ch: '', unit: 0 };
      var rows = all.filter(function (r) {
        return (!f.sid || r.studentId.indexOf(f.sid) >= 0) &&
               (!f.ch || r.chapter === f.ch) &&
               (!f.unit || r.unit === f.unit);
      }).sort(function (a, b) { return new Date(b.updatedAt) - new Date(a.updatedAt); });
      body.innerHTML = '';
      if (!rows.length) {
        body.innerHTML = '<div class="tch-empty">暂无划词问答记录（学生登录后划词问 AI 会自动归档）。</div>';
        return;
      }
      rows.forEach(function (r) {
        var card = el('div', 'tch-log');
        var head = el('div', 'tch-log-head');
        head.innerHTML = '✦ <strong>' + esc(r.name) + '</strong>（' + esc(r.studentId) + '）' +
          ' · ' + esc(r.chapter) + ' 第 ' + r.unit + ' 次课 · § ' + esc(r.section || '—') +
          ' · ' + r.msgCount + ' 条消息 · ' + fmtTime(r.updatedAt) +
          ' <span class="tch-log-toggle">点击展开对话</span>';
        card.appendChild(head);
        if (r.selectedText) {
          card.appendChild(el('div', 'tch-log-sel',
            '选中片段：「' + esc(r.selectedText.slice(0, 120)) + (r.selectedText.length > 120 ? '…' : '') + '」'));
        }
        var thread = el('div', 'tch-thread');
        thread.style.display = 'none';
        (r.messages || []).forEach(function (m) {
          thread.appendChild(el('div', 'tch-bubble ' + (m.role === 'user' ? 'u' : 'a'),
            '<span class="tb-role">' + (m.role === 'user' ? esc(r.name) : 'AI 助教') + '</span>' +
            esc(m.content)));
        });
        card.appendChild(thread);
        head.addEventListener('click', function () {
          var hidden = thread.style.display === 'none';
          thread.style.display = hidden ? '' : 'none';
          head.querySelector('.tch-log-toggle').textContent = hidden ? '点击收起' : '点击展开对话';
        });
        body.appendChild(card);
      });
      body.appendChild(el('div', 'tch-empty', '共 ' + rows.length + ' 场划词问答（最近活跃在前）'));
    }
  }

  /* ================= 分区五：学生管理 ================= */
  function buildStudents(box) {
    var body = el('div');
    box.appendChild(body);
    function load() {
      body.innerHTML = '<div class="tch-empty">载入中…</div>';
      api('/api/students').then(function (j) {
        var list = j.students || [];
        if (!list.length) { body.innerHTML = '<div class="tch-empty">还没有学生注册。</div>'; return; }
        var t = el('table', 'tch-table');
        t.innerHTML = '<thead><tr><th>学号</th><th>姓名</th><th>班级</th>' +
          '<th>提交数</th><th>注册时间</th><th>操作</th></tr></thead>';
        var tb = el('tbody');
        list.forEach(function (u) {
          var tr = el('tr');
          tr.innerHTML = '<td>' + esc(u.studentId) + '</td><td>' + esc(u.name) + '</td>' +
            '<td>' + esc(u.className || '—') + '</td><td>' + u.submissions + '</td>' +
            '<td>' + fmtTime(u.createdAt) + '</td>';
          var ops = el('td');
          var editBtn = el('button', 'tch-op', '改资料');
          editBtn.type = 'button';
          editBtn.addEventListener('click', function () {
            var name = prompt('姓名（留空不改）', u.name);
            if (name === null) return;
            var cls = prompt('班级（留空不改）', u.className || '');
            if (cls === null) return;
            post('/api/admin/update-student', {
              studentId: u.studentId,
              name: name.trim() || undefined,
              className: cls.trim() || undefined
            }).then(load).catch(function () { alert('修改失败'); });
          });
          var pwdBtn = el('button', 'tch-op', '重置密码');
          pwdBtn.type = 'button';
          pwdBtn.addEventListener('click', function () {
            var p = prompt('为 ' + u.studentId + '（' + u.name + '）设置新密码（至少 6 位）：');
            if (p === null) return;
            if (p.length < 6) { alert('密码至少 6 位'); return; }
            post('/api/admin/reset-password', { studentId: u.studentId, password: p })
              .then(function () { alert('已重置。请当面或私下告知学生新密码。'); })
              .catch(function () { alert('重置失败'); });
          });
          ops.appendChild(editBtn); ops.appendChild(pwdBtn);
          tr.appendChild(ops);
          tb.appendChild(tr);
        });
        t.appendChild(tb);
        body.innerHTML = '';
        body.appendChild(t);
      }).catch(function () { body.innerHTML = '<div class="tch-empty">无法连接服务器。</div>'; });
    }
    load();
  }

  /* ================= 分区六：数据备份 ================= */
  function buildBackup(box) {
    var d = el('div', 'tch-backup');
    d.innerHTML =
      '<h3>💾 数据库快照</h3>' +
      '<p>下载完整的 SQLite 数据库文件（含全部学生账号、提交、批改与学习行为记录）。' +
      '建议每周至少备份一次；备份文件含学生数据，请妥善保管、不要外传。</p>' +
      '<p>恢复方式：停止服务器 → 用备份文件替换 <code>data/lms.db</code> → 重启。</p>';
    var btn = el('button', 'tch-export', '⬇ 下载数据库快照');
    btn.type = 'button';
    btn.addEventListener('click', function () {
      var day = new Date().toISOString().slice(0, 10);
      download('/api/backup', 'lms-backup-' + day + '.db');
    });
    d.appendChild(btn);
    box.appendChild(d);
  }

  function download(url, filename) {
    fetch(url, { headers: { 'Authorization': 'Bearer ' + SESS.token } })
      .then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.blob();
      })
      .then(function (blob) {
        var a = el('a');
        a.href = URL.createObjectURL(blob);
        a.download = filename;
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
      })
      .catch(function () { alert('下载失败'); });
  }

  /* ================= 骨架 ================= */
  function boot() {
    SESS = window.UphysAuth && window.UphysAuth.session();
    if (!SESS || !SESS.token) { denied('本页仅教师可见。'); return; }
    if (SESS.user.role !== 'teacher') {
      denied('当前登录的是学生账号（' + SESS.user.studentId + '），本页仅教师可见。');
      return;
    }

    var wrap = el('div', 'tch-wrap');
    var head = el('div', 'tch-head');
    head.appendChild(el('h1', null, '📊 教师工作台'));
    wrap.appendChild(head);

    var tabs = el('div', 'tch-tabs');
    var panes = el('div');
    var defs = [
      { key: 'grades', label: '📊 成绩册', build: buildGrades },
      { key: 'submissions', label: '🗂 作业批改', build: buildSubmissions },
      { key: 'discuss', label: '🦉 讨论', build: buildDiscuss },
      { key: 'ask', label: '✦ 划词问答', build: buildAsk },
      { key: 'students', label: '👥 学生管理', build: buildStudents },
      { key: 'backup', label: '💾 数据备份', build: buildBackup }
    ];
    defs.forEach(function (d, i) {
      var b = el('button', 'tch-tab' + (i === 0 ? ' on' : ''), d.label);
      b.type = 'button';
      b.addEventListener('click', function () {
        tabs.querySelectorAll('.tch-tab').forEach(function (x) { x.classList.remove('on'); });
        b.classList.add('on');
        panes.innerHTML = '';
        d.build(panes);   /* 每次切换重建，数据总是最新 */
      });
      tabs.appendChild(b);
    });
    wrap.appendChild(tabs);
    wrap.appendChild(panes);
    root.appendChild(wrap);
    defs[0].build(panes);
  }

  document.addEventListener('DOMContentLoaded', boot);
})();
