/* ============================================================
 * homework.js — 作业提交与批改引擎
 * 四种题型：choice / fill 本地即时判分；calculation 先本地判数值、
 * 填了计算过程或上传图片则连同过程一起送 /api/grade 由 AI 评判；
 * derivation 走 /api/grade。参考答案一律折叠，提交后才可展开。
 * 答案暂存 localStorage（图片仅存内存）；后端不可达时演示模式回退，
 * 演示模式不伪造过程分数，如实标注「待后端接入」。
 * ============================================================ */
window.Homework = (function () {
  'use strict';

  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }
  function esc(s) { var d = document.createElement('div'); d.textContent = String(s); return d.innerHTML; }

  var TYPE_NAME = { choice: '单选题', fill: '填空题', calculation: '计算题', derivation: '推导题', qa: '问答题' };

  /* ---------- AI 批改：POST /api/grade，失败回退演示 ---------- */
  function gradeWithAI(payload, demoFn, cb) {
    fetch('/api/grade', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    }).then(cb).catch(function () { demoFn(cb); });
  }

  /* 推导题演示回退：按评分点关键词做示意批改（明确标注演示） */
  function demoDerivation(item, studentAnswer, cb) {
    setTimeout(function () {
      var points = String(item.rubric || '').split(/[；;]/).filter(Boolean);
      var breakdown = points.map(function (p) {
        var m = p.match(/(.+?)[（(](\d+)\s*分[)）]/);
        var name = m ? m[1].trim() : p.trim();
        var max = m ? Number(m[2]) : 2;
        var hit = studentAnswer.length > 30 && Math.random() < 0.7; // 示意判定
        return { item: name, score: hit ? max : Math.floor(max / 2), max: max, passed: hit };
      });
      var score = breakdown.reduce(function (s, x) { return s + x.score; }, 0);
      cb({
        demo: true,
        score: score,
        maxScore: item.maxScore || 10,
        feedback: '【演示模式 · 未连接 /api/grade 后端】这是本地示意批改。接入后端后，AI 会按评分点逐条核对' +
          '你的推导过程并给出针对性反馈。你的作答共 ' + studentAnswer.length + ' 字。',
        rubricBreakdown: breakdown
      });
    }, 1200);
  }

  /* 计算题过程演示回退：不伪造过程分数，如实说明已收到、待后端评判 */
  function demoProcess(item, processText, images, cb) {
    setTimeout(function () {
      cb({
        demo: true,
        processReview: '【演示模式 · 未连接 /api/grade 后端】你的计算过程（文字 ' +
          processText.length + ' 字' + (images.length ? '，图片 ' + images.length + ' 张' : '') +
          '）已随提交保存。接入后端后，AI 会逐步检查你的列式、单位换算与中间结果，' +
          '并指出出错步骤；当前仅核对最终数值答案。'
      });
    }, 900);
  }

  /* ---------- 客观判分 ---------- */
  function grade(item, getVal) {
    if (item.type === 'choice') {
      var v = getVal();
      if (v == null) return { pending: '请先选择一个选项' };
      var ok = Number(v) === Number(item.answer);
      return { ok: ok, score: ok ? 1 : 0, max: 1, explanation: item.explanation };
    }
    if (item.type === 'fill') {
      var vals = getVal();
      var blanks = item.blanks || [];
      for (var i = 0; i < blanks.length; i++) {
        var ans = String(blanks[i].answer).trim();
        var got = String(vals[i] == null ? '' : vals[i]).trim();
        var tol = blanks[i].tolerance;
        var pass;
        if (tol != null && !isNaN(Number(ans)) && !isNaN(Number(got))) {
          pass = Math.abs(Number(got) - Number(ans)) <= Number(tol);
        } else {
          pass = got.toLowerCase() === ans.toLowerCase();
        }
        if (!pass) return { ok: false, score: 0, max: 1, explanation: item.explanation, wrongBlank: i + 1 };
      }
      return { ok: true, score: 1, max: 1, explanation: item.explanation };
    }
    if (item.type === 'calculation') {
      var cv = Number(getVal());
      if (isNaN(cv)) return { pending: '请输入数值答案' };
      var tol2 = item.tolerance != null ? Number(item.tolerance) : 0;
      var ok2 = Math.abs(cv - Number(item.answer)) <= tol2;
      return { ok: ok2, score: ok2 ? 1 : 0, max: 1, explanation: item.solution, unit: item.unit };
    }
    return null; // derivation 走异步
  }

  /* ---------- 过程输入区（计算题/推导题共用）：过程文字 + 图片上传 ---------- */
  function buildProcessArea(key, item, saved, save, procImages) {
    var wrap = el('div', 'hw-process');

    var ta = el('textarea', 'hw-process-text');
    ta.placeholder = item.type === 'calculation'
      ? '在此写出你的计算过程（列式、代入、单位换算）…'
      : (item.type === 'derivation'
        ? '在此书写完整推导过程…'
        : '在此书写你的回答（观点 + 依据 + 推理过程）…');
    ta.value = (saved[key] && saved[key].text) || '';
    ta.addEventListener('input', function () {
      var cur = saved[key] || {};
      cur.text = ta.value; save(key, cur);
    });
    wrap.appendChild(ta);

    /* 图片上传：截图/照片作为计算过程，存内存（避免 localStorage 配额） */
    procImages[key] = procImages[key] || [];
    var upRow = el('div', 'hw-upload-row');
    var fileBtn = el('label', 'hw-upload-btn', '📎 上传过程图片（截图/手写照片）');
    var fi = el('input', 'hw-upload-input');
    fi.type = 'file'; fi.accept = 'image/*'; fi.multiple = true;
    fi.style.display = 'none';
    fileBtn.appendChild(fi);
    upRow.appendChild(fileBtn);
    var thumbs = el('div', 'hw-thumbs');
    upRow.appendChild(thumbs);
    wrap.appendChild(upRow);

    function renderThumbs() {
      thumbs.innerHTML = '';
      procImages[key].forEach(function (url, ii) {
        var t = el('span', 'hw-thumb');
        var img = el('img'); img.src = url; img.alt = '过程图片 ' + (ii + 1);
        var rm = el('button', 'hw-thumb-rm', '×');
        rm.type = 'button';
        rm.title = '移除这张图片';
        rm.addEventListener('click', function () {
          procImages[key].splice(ii, 1); renderThumbs();
        });
        t.appendChild(img); t.appendChild(rm);
        thumbs.appendChild(t);
      });
    }
    fi.addEventListener('change', function () {
      Array.prototype.slice.call(fi.files || []).forEach(function (f) {
        if (!/^image\//.test(f.type)) return;
        if (f.size > 5 * 1024 * 1024) { alert('图片「' + f.name + '」超过 5 MB，请压缩后再上传。'); return; }
        var rd = new FileReader();
        rd.onload = function () { procImages[key].push(String(rd.result)); renderThumbs(); };
        rd.readAsDataURL(f);
      });
      fi.value = '';
    });

    return { wrap: wrap, getText: function () { return ta.value; } };
  }

  /* ---------- 渲染 ---------- */
  function mount(host, b, chapterId) {
    var root = el('div', 'b-homework');
    var head = el('div', 'hw-head');
    head.appendChild(el('h4', null, '📝 ' + (b.title || '本章作业')));
    if (b.allowRetry != null) head.appendChild(el('span', 'hw-retry', '每批允许重做 ' + b.allowRetry + ' 次'));
    root.appendChild(head);

    var batches = (b.batches && b.batches.length)
      ? b.batches
      : [{ title: '', dueDate: b.dueDate, items: b.items || [] }];
    var hasProcess = batches.some(function (bt) {
      return (bt.items || []).some(function (it) {
        return it.type === 'calculation' || it.type === 'derivation' || it.type === 'qa';
      });
    });
    var notePrefix = b.notePrefix || ('本章作业按授课进度分 ' + batches.length + ' 次，每批独立提交。');
    root.appendChild(el('div', 'hw-note', notePrefix + (hasProcess
      ? '选择与填空提交后立即判分；' +
        '计算题与问答/推导题请写出过程，也可以直接上传草稿截图或手写照片：AI 会检查你的过程而不只是最终答案。' +
        '参考答案在提交批改后才可展开查看。'
      : '提交后立即出分。')));

    batches.forEach(function (batch, bi) {
      mountBatch(root, b, batch, chapterId + '-b' + bi, bi);
    });
    host.appendChild(root);
  }

  /* 单批次作业：独立提交按钮、独立 localStorage 暂存、独立重做计数 */
  function mountBatch(root, b, batch, storageId, bi) {
    var LS_KEY = 'hw-' + storageId;
    var saved = {};
    try { saved = JSON.parse(localStorage.getItem(LS_KEY) || '{}'); } catch (e) {}
    var retries = saved.__retries || 0;
    var procImages = {};   // key → [dataURL,…]（仅存内存）

    var batchBox = el('div', 'hw-batch');
    var bhead = el('div', 'hw-batch-head');
    bhead.appendChild(el('h5', null, batch.title || ('第 ' + (bi + 1) + ' 次作业')));
    if (batch.dueDate) {
      var due = el('span', 'hw-due');
      due.textContent = '截止 ' + new Date(batch.dueDate).toLocaleString('zh-CN', { month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' });
      bhead.appendChild(due);
    }
    batchBox.appendChild(bhead);

    var getters = [];
    var resultHosts = [];

    (batch.items || []).forEach(function (item, idx) {
      var d = el('details', 'hw-item');
      d.appendChild(el('summary', null,
        '<span class="qtype">' + (TYPE_NAME[item.type] || item.type) + '</span>' +
        '<span>第 ' + (idx + 1) + ' 题　' + esc(item.question).slice(0, 42) + '…</span>'));
      var body = el('div', 'hw-body');
      body.appendChild(el('div', null, item.question));
      var key = 'q' + idx;
      var radioName = storageId + '-' + key;   /* 跨批次的单选组名必须唯一 */

      if (item.type === 'choice') {
        (item.options || []).forEach(function (opt, oi) {
          var lb = el('label', 'hw-opt');
          var r = el('input');
          r.type = 'radio'; r.name = radioName; r.value = oi;
          if (saved[key] === String(oi)) r.checked = true;
          r.addEventListener('change', function () { save(key, String(oi)); });
          lb.appendChild(r);
          lb.appendChild(document.createTextNode(opt));
          body.appendChild(lb);
        });
        getters.push(function () {
          var c = body.querySelector('input:checked');
          return c ? c.value : null;
        });
      } else if (item.type === 'fill') {
        (item.blanks || []).forEach(function (blank, bi) {
          var row = el('div', null, '空 ' + (bi + 1) + '：');
          var inp = el('input', 'hw-fill-input');
          inp.type = 'text';
          inp.value = (saved[key] && saved[key][bi]) || '';
          inp.addEventListener('input', function () {
            var arr = saved[key] || [];
            arr[bi] = inp.value; save(key, arr);
          });
          row.appendChild(inp);
          body.appendChild(row);
        });
        getters.push(function () {
          return Array.prototype.map.call(body.querySelectorAll('.hw-fill-input'), function (x) { return x.value; });
        });
      } else if (item.type === 'calculation') {
        var row2 = el('div');
        row2.appendChild(document.createTextNode('数值答案：'));
        var inp2 = el('input', 'hw-calc-input');
        inp2.type = 'text';
        inp2.value = saved[key] || '';
        inp2.addEventListener('input', function () { save(key, inp2.value); });
        row2.appendChild(inp2);
        if (item.unit) row2.appendChild(document.createTextNode(' ' + item.unit));
        body.appendChild(row2);
        var pa1 = buildProcessArea(key + '_proc', item, saved, save, procImages);
        body.appendChild(pa1.wrap);
        getters.push(function () { return inp2.value; });
        resultHosts.push({ item: item, idx: idx, key: key, get: getters[getters.length - 1], proc: pa1 });
      } else if (item.type === 'derivation' || item.type === 'qa') {
        var pa2 = buildProcessArea(key, item, saved, save, procImages);
        pa2.wrap.querySelector('.hw-process-text').classList.add('hw-deriv');
        body.appendChild(pa2.wrap);
        getters.push(function () { return pa2.getText(); });
        resultHosts.push({ item: item, idx: idx, key: key, get: getters[getters.length - 1], proc: pa2 });
      }

      if (item.type === 'choice' || item.type === 'fill') {
        resultHosts.push({ item: item, idx: idx, key: key, get: getters[getters.length - 1], proc: null });
      }

      body.appendChild(el('div', 'hw-saved', '作答自动暂存于本地，刷新不丢失（图片除外，请提交前确认已上传）。'));
      d.appendChild(body);
      batchBox.appendChild(d);
    });

    /* 结果宿主统一放在各题 body 末尾 */
    resultHosts.forEach(function (h) {
      var body = batchBox.querySelectorAll('.hw-item')[h.idx].querySelector('.hw-body');
      h.res = el('div', 'hw-result');
      body.appendChild(h.res);
    });

    var submit = el('button', 'hw-submit', '提交本批批改');
    submit.type = 'button';
    submit.addEventListener('click', function () {
      if (b.allowRetry != null && retries > b.allowRetry) {
        alert('已超过允许的重做次数（' + b.allowRetry + ' 次）。');
        return;
      }
      retries++; save('__retries', retries);
      submit.disabled = true;
      var pendingAsync = 0;

      /* ---- LMS 归档：登录态下把本次提交按 学生×章×课次 同步到后端。
             失败静默——localStorage 仍是底线，不因网络问题影响学生。 ---- */
      var lmsAnswers = {};
      var lmsGrading = {};
      function lmsDone() {
        var sess = null;
        try { sess = JSON.parse(localStorage.getItem('uphys:lms') || 'null'); } catch (e) {}
        if (!sess || !sess.token) return;
        var total = 0, hasScore = false;
        Object.keys(lmsGrading).forEach(function (k) {
          var g = lmsGrading[k];
          if (typeof g.score === 'number') { total += g.score; hasScore = true; }
        });
        var uc = window.UphysUnit || {};
        fetch('/api/submissions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + sess.token },
          body: JSON.stringify({
            chapter: uc.id || storageId.replace(/-b\d+$/, ''),
            unit: uc.unit || (bi + 1),
            batchTitle: batch.title || ('第 ' + (bi + 1) + ' 次作业'),
            answers: lmsAnswers,
            /* 图片 dataURL 体积大，只归档张数元数据，不传图本身 */
            processImages: Object.keys(procImages).map(function (k) {
              return { key: k, count: (procImages[k] || []).length };
            }).filter(function (x) { return x.count > 0; }),
            grading: lmsGrading,
            score: hasScore ? total : null
          })
        }).catch(function () {});
      }
      function maybeDone() { if (pendingAsync === 0) { submit.disabled = false; lmsDone(); } }

      resultHosts.forEach(function (h) {
        h.res.className = 'hw-result show';

        /* ---- 推导题/问答题：过程（文字+图片）送 AI 批改 ---- */
        if (h.item.type === 'derivation' || h.item.type === 'qa') {
          pendingAsync++;
          h.res.innerHTML = '<em>AI 批改中…</em>';
          var images1 = (procImages[h.key] || []).slice();
          lmsAnswers[h.key] = { type: h.item.type, text: h.get() || '', images: images1.length };
          gradeWithAI({
            questionId: h.item.id || '',
            question: h.item.question,
            studentAnswer: h.get() || '',
            processImages: images1,
            rubric: h.item.rubric,
            reference: h.item.reference,
            maxScore: h.item.maxScore || 10
          }, function (cb) { demoDerivation(h.item, h.get() || '', cb); }, function (r) {
            pendingAsync--;
            lmsGrading[h.key] = { score: r.score, maxScore: r.maxScore || 10, demo: !!r.demo,
              feedback: String(r.feedback || '').slice(0, 500) };
            var pass = r.score >= (r.maxScore || 10) * 0.6;
            h.res.classList.add(pass ? 'pass' : 'fail');
            var html = '<div class="score-line">得分：' + r.score + ' / ' + (r.maxScore || 10) +
              (r.demo ? '（演示批改）' : '') + '</div>' +
              '<div>' + esc(r.feedback || '') + '</div>';
            if (r.rubricBreakdown) {
              html += '<div style="margin-top:8px">';
              r.rubricBreakdown.forEach(function (rb) {
                html += '<div class="rubric-row"><span class="' + (rb.passed ? 'ok' : 'no') + '">' +
                  (rb.passed ? '✓' : '✗') + '</span><span>' + esc(rb.item) +
                  '　' + rb.score + '/' + rb.max + '</span></div>';
              });
              html += '</div>';
            }
            if (b.showAnswerAfter !== false && h.item.reference) {
              html += '<details class="hw-ref"><summary>查看参考答案</summary><div class="ref">' +
                esc(h.item.reference) + '</div></details>';
            }
            h.res.innerHTML = html;
            maybeDone();
            renderMathIn(h.res);
          });
          return;
        }

        /* ---- 计算题：先本地判数值，填了过程/传了图再送 AI 评过程 ---- */
        if (h.item.type === 'calculation') {
          var r2 = grade(h.item, h.get);
          if (r2 && r2.pending) {
            lmsAnswers[h.key] = { type: 'calculation', numeric: h.get() };
            lmsGrading[h.key] = { pending: r2.pending };
            h.res.classList.add('fail');
            h.res.innerHTML = esc(r2.pending);
            return;
          }
          h.res.classList.add(r2.ok ? 'pass' : 'fail');
          var pText = (h.proc.getText() || '').trim();
          var pImgs = (procImages[h.key + '_proc'] || []).slice();
          lmsAnswers[h.key] = { type: 'calculation', numeric: h.get(), process: pText, images: pImgs.length };
          lmsGrading[h.key] = { ok: r2.ok, score: r2.score, maxScore: r2.max };
          var h2 = '<div class="score-line">数值答案：' + (r2.ok ? '✓ 正确' : '✗ 有误') + '</div>';
          if (pText || pImgs.length) {
            h2 += '<div class="proc-review"><em>AI 过程批改中…</em></div>';
          } else {
            h2 += '<div class="proc-review muted">未填写计算过程，本次仅核对最终数值。' +
              '写出过程或上传草稿图片，AI 才能帮你检查错在哪一步。</div>';
          }
          if (r2.explanation) {
            h2 += '<details class="hw-ref"><summary>查看参考答案与解析</summary><div class="ref">' +
              esc(r2.explanation) + '</div></details>';
          }
          h.res.innerHTML = h2;
          renderMathIn(h.res);
          if (pText || pImgs.length) {
            pendingAsync++;
            gradeWithAI({
              questionId: h.item.id || '',
              question: h.item.question,
              numericAnswer: h.get(),
              processText: pText,
              processImages: pImgs,
              reference: h.item.solution,
              mode: 'process-review'
            }, function (cb) { demoProcess(h.item, pText, pImgs, cb); }, function (r) {
              pendingAsync--;
              lmsGrading[h.key].processReview = String(r.processReview || r.feedback || '').slice(0, 800);
              lmsGrading[h.key].demo = !!r.demo;
              var slot = h.res.querySelector('.proc-review');
              if (slot) {
                slot.classList.remove('muted');
                slot.innerHTML = '<strong>过程评判：</strong>' + esc(r.processReview || r.feedback || '');
              }
              maybeDone();
              renderMathIn(h.res);
            });
          }
          return;
        }

        /* ---- 选择 / 填空：本地判分，解析折叠 ---- */
        var r3 = grade(h.item, h.get);
        lmsAnswers[h.key] = { type: h.item.type, value: h.get() };
        if (r3 && r3.pending) {
          lmsGrading[h.key] = { pending: r3.pending };
          h.res.classList.add('fail');
          h.res.innerHTML = esc(r3.pending);
          return;
        }
        lmsGrading[h.key] = { ok: r3.ok, score: r3.score, maxScore: r3.max };
        h.res.classList.add(r3.ok ? 'pass' : 'fail');
        var h3 = '<div class="score-line">' + (r3.ok ? '✓ 回答正确' : '✗ 回答错误') +
          (r3.wrongBlank ? '（第 ' + r3.wrongBlank + ' 空有误）' : '') + '</div>';
        if (r3.explanation) {
          h3 += '<details class="hw-ref"><summary>查看参考答案与解析</summary><div class="ref">' +
            esc(r3.explanation) + '</div></details>';
        }
        h.res.innerHTML = h3;
        renderMathIn(h.res);
      });
      maybeDone();
    });
    batchBox.appendChild(submit);
    root.appendChild(batchBox);

    function save(k, v) {
      saved[k] = v;
      try { localStorage.setItem(LS_KEY, JSON.stringify(saved)); } catch (e) {}
    }
  }

  function renderMathIn(node) {
    if (window.renderMathInElement) {
      try {
        window.renderMathInElement(node, {
          delimiters: [
            { left: '$$', right: '$$', display: true },
            { left: '$', right: '$', display: false }
          ]
        });
      } catch (e) {}
    }
  }

  return { mount: mount };
})();
