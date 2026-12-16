/* ============================================================
 * main.js — 导航、KaTeX 渲染、滚动动画、页面引导
 * ============================================================ */
(function () {
  'use strict';

  /* ---------- KaTeX 行内公式渲染 ---------- */
  window.renderMath = function (root) {
    if (!window.renderMathInElement) return;
    try {
      window.renderMathInElement(root || document.body, {
        delimiters: [
          { left: '$$', right: '$$', display: true },
          { left: '$', right: '$', display: false }
        ],
        throwOnError: false
      });
    } catch (e) { /* 忽略个别公式错误 */ }
  };

  /* ---------- 滚动进入动画 ---------- */
  function setupReveal() {
    if (!('IntersectionObserver' in window)) {
      document.querySelectorAll('.reveal').forEach(function (n) { n.classList.add('visible'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -40px' });
    document.querySelectorAll('.reveal').forEach(function (n) { io.observe(n); });
  }

  /* ---------- 首页：学科卡片 + Hero 粒子轨道动画 ---------- */
  function bootHome() {
    var grid = document.getElementById('subjects');
    if (grid) {
      fetch('data/subjects.json').then(function (r) { return r.json(); }).then(function (data) {
        data.subjects.forEach(function (s) {
          var card = document.createElement(s.ready ? 'div' : 'a');
          card.className = 'subject-card' + (s.ready ? '' : ' locked');
          card.style.setProperty('--sc', s.color);
          if (!s.ready) card.href = 'javascript:void(0)';
          var main =
            '<div class="card-top"><h3>' + s.name + '</h3>' +
            '<span class="ch-count">' + s.chapters.length + ' 章</span></div>' +
            '<div class="chapters">第 ' + s.chapters[0] + '-' + s.chapters[s.chapters.length - 1] + ' 章</div>' +
            '<p>' + s.desc + '</p>' +
            (s.ready ? '' : '<span class="lock-tag">🔒 待建设</span>');
          if (s.ready && s.links && s.links.length) {
            /* 已建成的章：卡片主体进首章，下方列出各章直达链接 */
            card.innerHTML = '<a class="card-main" href="' + s.entry + '">' + main + '</a>' +
              '<div class="ch-links">' +
              s.links.map(function (l) {
                /* 全部章节默认进入单元化学习模式（导学页起步） */
                return '<a href="learn.html?id=' + l.id + '&unit=0">' + l.label + '</a>';
              }).join('') + '</div>';
          } else {
            card.innerHTML = main;
          }
          grid.appendChild(card);
        });
        /* 带 #subjects 锚点进入时，等卡片渲染完再滚动到位（浏览器原生锚点跳转早于异步渲染，会落空） */
        if (location.hash === '#subjects') {
          setTimeout(function () {
            var t = document.getElementById('subjects');
            if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }, 100);
        }
      });
    }
    var canvas = document.getElementById('hero-canvas');
    if (canvas) startHeroCanvas(canvas);

    /* 继续学习入口：有学习记录时在 CTA 区首位插入 */
    try {
      var last = JSON.parse(localStorage.getItem('uphys:last') || 'null');
      var cta = document.querySelector('.hero .cta-row');
      if (last && last.id && cta) {
        var rb = document.createElement('a');
        rb.className = 'btn-resume';
        if (last.page === 'learn') {
          rb.href = 'learn.html?id=' + encodeURIComponent(last.id) +
            '&unit=' + (last.unit || 0) + '&resume=1';
          rb.textContent = '▶ 继续学习 · 第 ' + last.chapter + ' 章　' + (last.unitLabel || last.title);
        } else {
          rb.href = 'chapter.html?id=' + encodeURIComponent(last.id) + '&resume=1';
          rb.textContent = '▶ 继续学习 · 第 ' + last.chapter + ' 章　' + last.title;
        }
        cta.insertBefore(rb, cta.firstChild);
      }
    } catch (e) { /* localStorage 不可用时静默 */ }
  }

  /* 全页星座背景：粒子自由漂移 + 近邻连线；鼠标相当于一个移动节点 */
  function startHeroCanvas(canvas) {
    var ctx = canvas.getContext('2d');
    var dpr = window.devicePixelRatio || 1;
    var W, H, parts = [];
    var heroEl = document.querySelector('.hero');
    var mouse = { x: -99999, y: -99999 };
    function resize() {
      dpr = window.devicePixelRatio || 1;
      W = canvas.width = window.innerWidth * dpr;
      H = canvas.height = window.innerHeight * dpr;
    }
    window.addEventListener('resize', resize);
    resize();
    /* 粒子数随视口面积自适应 */
    var N = Math.max(90, Math.min(170, Math.round(window.innerWidth * window.innerHeight / 11000)));
    for (var i = 0; i < N; i++) {
      var sp = (0.12 + Math.random() * 0.25) * dpr; /* 漂移速度 */
      var dir = Math.random() * Math.PI * 2;
      parts.push({
        x: Math.random() * W,
        y: Math.random() * H,
        vx: Math.cos(dir) * sp,
        vy: Math.sin(dir) * sp,
        size: (1.7 + Math.random() * 2.3) * dpr,
        hue: Math.random()
      });
    }
    window.addEventListener('mousemove', function (e) {
      mouse.x = e.clientX * dpr;
      mouse.y = e.clientY * dpr;
    });
    window.addEventListener('mouseleave', function () { mouse.x = mouse.y = -99999; });
    function hexRgb(h) {
      return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
    }
    var COLORS = ['#F59E0B', '#06B6D4', '#3B82F6', '#7C3AED', '#EF4444', '#10B981'].map(hexRgb);
    var GRAY = hexRgb('#7C8BA3');        /* 浅色区粒子 */
    var LINE_DARK = hexRgb('#8FA3C8');   /* 深色区连线 */
    var MOUSE_DARK = hexRgb('#F59E0B');  /* 深色区鼠标节点 */
    var MOUSE_LIGHT = hexRgb('#B45309'); /* 浅色区鼠标节点 */
    function lerpColor(a, b, t) {
      return 'rgb(' + Math.round(a[0] + (b[0] - a[0]) * t) + ',' +
        Math.round(a[1] + (b[1] - a[1]) * t) + ',' +
        Math.round(a[2] + (b[2] - a[2]) * t) + ')';
    }
    var LINK = 110 * dpr;        /* 粒子间连线阈值 */
    var MLINK = 150 * dpr;       /* 鼠标节点连线阈值 */
    (function tick() {
      ctx.clearRect(0, 0, W, H);
      /* Hero 下缘（视口坐标）：以此定位明暗渐变带 */
      var heroBottom = heroEl ? heroEl.getBoundingClientRect().bottom * dpr : 0;
      /* 平滑明暗因子：hero 上半为 1（深色），渐变带内线性过渡到 0（浅色） */
      var fadeTop = heroBottom * 0.45, fadeBot = heroBottom + 30 * dpr;
      function darkAt(y) {
        var t = (fadeBot - y) / (fadeBot - fadeTop);
        return Math.max(0, Math.min(1, t));
      }
      parts.forEach(function (p) {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0) p.x += W; else if (p.x > W) p.x -= W;
        if (p.y < 0) p.y += H; else if (p.y > H) p.y -= H;
        if (!p.rgb) p.rgb = COLORS[Math.floor(p.hue * COLORS.length)];
        p.dk = darkAt(p.y);
      });
      /* 近邻粒子连线：颜色随两端明暗因子均值平滑过渡 */
      ctx.lineWidth = dpr * 0.7;
      for (var i = 0; i < N; i++) {
        var ai = parts[i];
        for (var j = i + 1; j < N; j++) {
          var aj = parts[j];
          var dx = ai.x - aj.x, dy = ai.y - aj.y;
          var d = Math.sqrt(dx * dx + dy * dy);
          if (d < LINK) {
            var dk = (ai.dk + aj.dk) / 2;
            ctx.globalAlpha = (0.10 + 0.07 * dk) * (1 - d / LINK);
            ctx.strokeStyle = lerpColor(GRAY, LINE_DARK, dk);
            ctx.beginPath();
            ctx.moveTo(ai.x, ai.y);
            ctx.lineTo(aj.x, aj.y);
            ctx.stroke();
          }
        }
      }
      /* 鼠标节点：与邻近粒子连线 + 节点光点 */
      var mDk = darkAt(mouse.y);
      ctx.lineWidth = dpr * 0.8;
      parts.forEach(function (p) {
        var dx = p.x - mouse.x, dy = p.y - mouse.y;
        var d = Math.sqrt(dx * dx + dy * dy);
        if (d < MLINK) {
          ctx.globalAlpha = 0.45 * (1 - d / MLINK);
          ctx.strokeStyle = lerpColor(MOUSE_LIGHT, MOUSE_DARK, mDk);
          ctx.beginPath();
          ctx.moveTo(mouse.x, mouse.y);
          ctx.lineTo(p.x, p.y);
          ctx.stroke();
        }
      });
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = lerpColor(MOUSE_LIGHT, MOUSE_DARK, mDk);
      ctx.beginPath();
      ctx.arc(mouse.x, mouse.y, 3.2 * dpr, 0, Math.PI * 2);
      ctx.fill();
      /* 粒子本体：学科色随明暗因子向灰蓝平滑过渡 */
      parts.forEach(function (p) {
        ctx.globalAlpha = 0.4 + 0.25 * p.dk;
        ctx.fillStyle = lerpColor(GRAY, p.rgb, p.dk);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;
      requestAnimationFrame(tick);
    })();
  }

  /* ---------- 章节页引导 ---------- */
  function bootChapter() {
    var rootEl = document.getElementById('chapter-root');
    if (!rootEl) return;
    var id = new URLSearchParams(location.search).get('id') || 'ch13';

    /* 章节数据 + 学科目录并行加载：互链（上一章/下一章）改由 subjects.json 运行时推导，
       单一数据源，章节 JSON 被生成器重建也不会丢链 */
    Promise.all([
      fetch('data/chapters/' + encodeURIComponent(id) + '.json').then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      }),
      fetch('data/subjects.json').then(function (r) { return r.ok ? r.json() : null; })
        .catch(function () { return null; })
    ])
      .then(function (res) {
        var data = res[0], subs = res[1];
        if (subs && subs.subjects) {
          var links = [];
          subs.subjects.forEach(function (s) {
            (s.links || []).forEach(function (l) { links.push(l); });
          });
          var idx = -1;
          for (var k = 0; k < links.length; k++) { if (links[k].id === id) { idx = k; break; } }
          function navOf(l) {
            var m = l.label.match(/第\s*(\d+)\s*章\s*　?\s*(.*)/);
            return m ? { id: l.id, number: m[1], title: m[2] } : { id: l.id, number: '', title: l.label };
          }
          if (idx > 0) { data.prev = navOf(links[idx - 1]); } else { delete data.prev; }
          if (idx >= 0 && idx < links.length - 1) { data.next = navOf(links[idx + 1]); } else { delete data.next; }
        }
        document.title = data.title + ' · 大学物理';
        var head = document.getElementById('chapter-head');
        head.innerHTML =
          '<div class="week">' + (data.week || '') + ' · ' + subjectName(data.subject) + '</div>' +
          '<h1>第 ' + data.chapter + ' 章　' + data.title + '</h1>' +
          '<div class="sub">配套教材：马文蔚《物理学》（高等教育出版社，第七版）</div>' +
          chapterNav(data);

        var ctx = window.Renderer.render(data, rootEl);
        window.renderMath(rootEl);
        buildToc(ctx);
        buildSide(ctx, data);
        setupReveal();
        setupTocSpy();
        setupSelectionAsk(rootEl, data.id);

        /* 继续学习：记录最近学习章节；resume=1 时恢复上次阅读位置 */
        try {
          var prev = JSON.parse(localStorage.getItem('uphys:last') || 'null');
          localStorage.setItem('uphys:last', JSON.stringify({
            id: id, chapter: data.chapter, title: data.title,
            scrollY: (prev && prev.id === id) ? prev.scrollY : 0,
            ts: Date.now()
          }));
          var st;
          window.addEventListener('scroll', function () {
            clearTimeout(st);
            st = setTimeout(function () {
              try {
                var rec = JSON.parse(localStorage.getItem('uphys:last') || 'null');
                if (rec && rec.id === id) {
                  rec.scrollY = window.scrollY; rec.ts = Date.now();
                  localStorage.setItem('uphys:last', JSON.stringify(rec));
                }
              } catch (e) { /* 隐私模式等场景静默放弃 */ }
            }, 400);
          });
          if (new URLSearchParams(location.search).get('resume') === '1') {
            var rec2 = JSON.parse(localStorage.getItem('uphys:last') || 'null');
            if (rec2 && rec2.id === id && rec2.scrollY > 200) {
              /* 两次延时跳转：等 KaTeX 与图片加载引起的布局位移稳定 */
              setTimeout(function () { window.scrollTo({ top: rec2.scrollY, behavior: 'instant' }); }, 500);
              setTimeout(function () { window.scrollTo({ top: rec2.scrollY, behavior: 'instant' }); }, 1500);
            }
          }
        } catch (e) { /* localStorage 不可用时不影响正文 */ }

        /* 本章导学（导学 / 知识结构 / 预习思考）：独立数据，无数据不显示 */
        fetch('data/guides.json')
          .then(function (r) { return r.ok ? r.json() : null; })
          .then(function (guides) {
            if (guides && guides[id]) renderGuide(guides[id], head);
          })
          .catch(function () { /* 导学缺失不影响正文 */ });
      })
      .catch(function (e) {
        rootEl.innerHTML = '<div class="b-callout co-danger"><div class="co-title">章节数据加载失败</div>' +
          '<div class="co-body">无法读取 data/chapters/' + id + '.json（' + e.message + '）。</div></div>';
      });
  }

  function subjectName(id) {
    return { mechanics: '力学', electromagnetism: '电磁学', oscillation: '振动与波',
             optics: '光学', thermal: '热学', modern: '近代物理' }[id] || '';
  }

  /* 章节互链：data.prev / data.next 存在时渲染上一章/下一章入口 */
  function chapterNav(data) {
    var html = '<div class="ch-nav">';
    if (data.prev) {
      html += '<a class="ch-nav-link prev" href="chapter.html?id=' + data.prev.id + '">' +
              '← 第 ' + data.prev.number + ' 章　' + data.prev.title + '</a>';
    }
    if (data.next) {
      html += '<a class="ch-nav-link next" href="chapter.html?id=' + data.next.id + '">' +
              '第 ' + data.next.number + ' 章　' + data.next.title + ' →</a>';
    }
    return html + '</div>';
  }

  function buildToc(ctx) {
    var toc = document.getElementById('toc-list');
    if (!toc) return;
    ctx.toc.forEach(function (t) {
      var a = document.createElement('a');
      a.href = '#' + t.id;
      a.textContent = t.label;
      if (t.cls) a.className = t.cls;   /* 特色入口（如苏格拉底追问）挂高亮样式 */
      toc.appendChild(a);
    });
  }

  /* 知识结构逻辑树：递归渲染（概念为节点，节号为标注，rel 为逻辑纽带） */
  function mmNodes(list) {
    return '<ul class="mm-tree">' + list.map(function (n) {
      return '<li><div class="mmt-row">' +
        (n.rel ? '<span class="mmt-rel">' + n.rel + '</span>' : '') +
        '<span class="mmt-name">' + n.node + '</span>' +
        (n.sec ? '<span class="mmt-sec">§' + n.sec + '</span>' : '') +
        (n.mark ? '<i class="mm-mark ' + (n.mark === '难点' ? 'hard' : 'key') + '">' + n.mark + '</i>' : '') +
        (n.keys || []).map(function (k) { return '<span class="mm-kw">' + k + '</span>'; }).join('') +
        (n.hard || []).map(function (k) { return '<span class="mm-kw hard">⚠ ' + k + '</span>'; }).join('') +
        '</div>' +
        (n.children ? mmNodes(n.children) : '') +
        '</li>';
    }).join('') + '</ul>';
  }

  /* ---------- 本章导学模块：导学 / 知识结构思维导图 / 预习思考 ---------- */
  function renderGuide(g, headEl) {
    var box = document.createElement('div');
    box.className = 'guide';
    var tabs = '<div class="guide-tabs">' +
      '<button type="button" class="on" data-p="howto">📌 本章导学</button>' +
      (g.mindmap ? '<button type="button" data-p="map">🗺 知识结构</button>' : '') +
      (g.preview ? '<button type="button" data-p="preview">❓ 预习思考</button>' : '') +
      '</div>';
    var h = g.howto || {};
    var prereqText = Array.isArray(h.prereq) ? h.prereq.join('；') : h.prereq;
    var panels = '<div class="guide-panel" data-p="howto">' +
      (prereqText ? '<div class="g-row"><span class="g-label">先修</span><span>' + prereqText + '</span></div>' : '') +
      (h.steps ? '<div class="g-row"><span class="g-label">建议学法</span><ol class="g-steps">' +
        h.steps.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ol></div>' : '') +
      (h.objectives ? '<div class="g-row"><span class="g-label">学完你将能</span><ul class="g-hard">' +
        h.objectives.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ul></div>' : '') +
      (h.hours ? '<div class="g-row"><span class="g-label">预计用时</span><span>' + h.hours + '</span></div>' : '') +
      (h.hardpoints ? '<div class="g-row"><span class="g-label">硬骨头</span><ul class="g-hard">' +
        h.hardpoints.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ul></div>' : '') +
      '</div>';
    if (g.mindmap) {
      panels += '<div class="guide-panel hidden" data-p="map">' +
        '<div class="mm-legend">' +
        '<span><i class="mm-mark key">重点</i> 主干考点</span>' +
        '<span><i class="mm-mark hard">难点</i> 需要多花时间</span>' +
        '<span><i class="mm-kw hard">⚠</i> 具体易卡点</span>' +
        '<span><i class="mmt-rel">关系</i> 概念间的逻辑纽带</span>' +
        '</div>' +
        '<div class="mmt-root">' + g.mindmap.root + '</div>' +
        mmNodes(g.mindmap.tree || g.mindmap.branches || []) +
        '</div>';
    }
    if (g.preview) {
      panels += '<div class="guide-panel hidden" data-p="preview">' +
        '<div class="g-tip">课前花五分钟过一遍，带着问题听课、读精讲</div>' +
        g.preview.map(function (s) {
          return '<div class="g-sec"><div class="g-sec-label">§ ' + s.section + '</div><ol>' +
            s.questions.map(function (q) { return '<li>' + q + '</li>'; }).join('') +
            '</ol></div>';
        }).join('') + '</div>';
    }
    box.innerHTML = tabs + panels;
    box.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-p]');
      if (!b) return;
      box.querySelectorAll('.guide-tabs button').forEach(function (x) {
        x.classList.toggle('on', x === b);
      });
      box.querySelectorAll('.guide-panel').forEach(function (p) {
        p.classList.toggle('hidden', p.getAttribute('data-p') !== b.getAttribute('data-p'));
      });
    });
    headEl.parentNode.insertBefore(box, headEl.nextSibling);
  }

  /* ---------- 目录联动：滚动到哪节，左侧目录高亮哪节 ---------- */
  function setupTocSpy() {
    var toc = document.getElementById('toc-list');
    if (!toc) return;
    var links = Array.prototype.slice.call(toc.querySelectorAll('a'));
    var targets = links.map(function (a) {
      return document.getElementById(a.getAttribute('href').slice(1));
    });
    var ticking = false;
    function update() {
      ticking = false;
      var sy = window.scrollY || 0;
      var pos = sy + 140;                 /* 视口顶部下沿 140px 作为判定线 */
      var active = 0;
      targets.forEach(function (t, i) {
        if (!t) return;
        var top = t.getBoundingClientRect().top + sy;
        if (top <= pos) active = i;       /* 最后一个越过判定线的节为当前节 */
      });
      links.forEach(function (a, i) { a.classList.toggle('active', i === active); });
      var link = links[active];
      if (link && typeof link.scrollIntoView === 'function') {
        try { link.scrollIntoView({ block: 'nearest' }); } catch (e) {}
      }
    }
    window.addEventListener('scroll', function () {
      if (!ticking && window.requestAnimationFrame) { ticking = true; requestAnimationFrame(update); }
      else if (!window.requestAnimationFrame) update();
    }, { passive: true });
    links.forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        links.forEach(function (x) { x.classList.remove('active'); });
        a.classList.add('active');
        var t = document.getElementById(a.getAttribute('href').slice(1));
        if (!t) return;
        /* 程序控制滚动：首跳平滑跟手，三次瞬时补校——图片/视频/公式异步加载
           引起布局位移后仍能对准标题（长页媒体多，位移可持续到 2s 后） */
        var go = function (smooth) {
          window.scrollTo({
            top: t.getBoundingClientRect().top + (window.scrollY || 0) - 84,
            behavior: smooth ? 'smooth' : 'instant'
          });
        };
        go(true);
        setTimeout(function () { go(false); }, 400);
        setTimeout(function () { go(false); }, 1000);
        setTimeout(function () { go(false); }, 2000);
      });
    });
    update();
  }

  /* ---------- 选中即问 AI：选中正文任意文字，浮出「问 AI」按钮 ---------- */
  function setupSelectionAsk(rootEl, chapterId) {
    var pop = null;
    function hidePop() { if (pop) { pop.remove(); pop = null; } }
    function sectionOf(node) {
      var secs = rootEl.querySelectorAll('.b-section');
      var label = '（章首）';
      for (var i = 0; i < secs.length; i++) {
        /* 选区节点位于该节标题之后 → 候选当前节 */
        if (secs[i].compareDocumentPosition(node) & 4) {
          var chip = secs[i].querySelector('.sec-chip');
          var ttl = secs[i].querySelector('.sec-title');
          label = (chip && ttl ? chip.textContent + ' ' : '') + (ttl ? ttl.textContent : secs[i].textContent);
        }
      }
      return label;
    }
    function show() {
      hidePop();
      var sel = window.getSelection();
      if (!sel || sel.isCollapsed) return;
      var text = sel.toString().trim();
      if (text.length < 8) return;                       /* 太短不打扰 */
      if (!rootEl.contains(sel.anchorNode)) return;      /* 仅限正文区域 */
      var rect;
      try { rect = sel.getRangeAt(0).getBoundingClientRect(); } catch (e) { rect = null; }
      if (!rect) {   /* 环境不支持 Range 矩形时，退用锚点元素的矩形 */
        var an = sel.anchorNode && (sel.anchorNode.nodeType === 1
          ? sel.anchorNode : sel.anchorNode.parentElement);
        if (an && an.getBoundingClientRect) {
          try { rect = an.getBoundingClientRect(); } catch (e2) { rect = null; }
        }
      }
      if (!rect) rect = { left: 0, width: 0, bottom: 0 };
      pop = document.createElement('button');
      pop.className = 'sel-pop';
      pop.type = 'button';
      pop.textContent = '✦ 就选中内容问 AI';
      pop.style.left = (rect.left + rect.width / 2 + (window.scrollX || 0)) + 'px';
      pop.style.top = (rect.bottom + (window.scrollY || 0) + 8) + 'px';
      document.body.appendChild(pop);
      pop.addEventListener('click', function () {
        var node = sel.anchorNode && sel.anchorNode.nodeType === 1
          ? sel.anchorNode : sel.anchorNode && sel.anchorNode.parentElement;
        var secLabel = node ? sectionOf(node) : '（章首）';
        if (window.ExplainPanel) {
          window.ExplainPanel.open({
            chapter: chapterId,
            section: secLabel + ' · 选中片段',
            text: '【学生选中的原文】' + text
          });
        }
        hidePop();
        try { sel.removeAllRanges(); } catch (e) {}
      });
    }
    document.addEventListener('mouseup', function () { setTimeout(show, 0); });
    document.addEventListener('mousedown', function (e) {
      if (pop && !pop.contains(e.target)) hidePop();
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') hidePop(); });
    window.addEventListener('scroll', hidePop, { passive: true });
  }

  function buildSide(ctx, data) {
    var side = document.getElementById('side-formulas');
    if (!side) return;
    var mfCards = [];
    ctx.formulas.slice(0, 8).forEach(function (f) {
      var n = document.createElement('div');
      n.className = 'mini-formula';
      var body = document.createElement('div');
      if (window.katex) {
        try { window.katex.render(f.latex, body, { displayMode: false, throwOnError: false }); }
        catch (e) { body.textContent = f.latex; }
      } else body.textContent = f.latex;
      n.appendChild(body);
      if (f.label) {
        var lb = document.createElement('div');
        lb.className = 'mf-label';
        lb.textContent = f.label;
        n.appendChild(lb);
      }
      side.appendChild(n);
      mfCards.push(n);
    });
    /* 超宽公式自动缩号（与 learn.js 同款；先入 DOM 再量，字体就绪后复测） */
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
    var badge = document.getElementById('side-difficulty');
    if (badge && data.difficulty) badge.textContent = '难度：' + data.difficulty;
  }

  /* ---------- 启动 ---------- */
  /* 供 learn.js 等页面复用的内部工具 */
  window.UPhysUtils = {
    setupTocSpy: setupTocSpy,
    setupSelectionAsk: setupSelectionAsk,
    setupReveal: setupReveal,
    subjectName: subjectName,
    chapterNav: chapterNav,
    mmNodes: mmNodes
  };

  document.addEventListener('DOMContentLoaded', function () {
    bootHome();
    bootChapter();
    setupReveal();
    var y = document.getElementById('year');
    if (y) y.textContent = new Date().getFullYear();
  });
})();
