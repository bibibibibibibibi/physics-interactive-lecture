/* ============================================================
 * socratic.js — 苏格拉底追问组件 + 段落级 AI 展开讲解（档位 A）
 * 后端契约：POST /api/chat { messages[], sessionId, chapter, topic, mode, context }
 * 后端不可达时进入「演示模式」，用本地规则回复以验证 UI 流程。
 * ============================================================ */
window.Socratic = (function () {
  'use strict';

  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }
  function uid() { return 's' + Math.random().toString(36).slice(2, 10); }
  function esc(s) { var d = document.createElement('div'); d.textContent = s; return d.innerHTML; }
  /* 轻量 Markdown：先转义防注入，再把 **重点** 变粗体（AI 回复常带 ** 标记） */
  function mdLite(s) { return esc(s).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>'); }

  /* ---------- 对话引擎：/api/chat，失败回退演示模式 ---------- */
  var ChatEngine = {
    demo: false,
    send: function (payload, onReply, onError) {
      fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      }).then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      }).then(function (data) {
        onReply(data.reply || data.message || '(空回复)');
      }).catch(function () {
        ChatEngine.demo = true;
        setTimeout(function () { onReply(demoReply(payload)); }, 900);
      });
    }
  };

  /* 演示模式本地回复：模拟苏格拉底式引导，并明确标注未连接后端 */
  function demoReply(payload) {
    var last = payload.messages[payload.messages.length - 1].content;
    var head = '【演示模式 · 未连接 /api/chat 后端】\n';
    if (payload.mode === 'expand') {
      var depth = { easy: '通俗解释', strict: '严格推导', quiz: '出例题' }[payload.depth] || '通俗解释';
      return head + '我以「' + depth + '」的方式围绕你点按的段落展开。\n\n' +
        '这段内容出自「' + (payload.context.section || '') + '」，核心信息是：' +
        (payload.context.text || '').slice(0, 80) + '…\n\n' +
        '接入后端后，这里会由 AI 基于本节精讲原文、相关公式与上下文逐层展开，并支持继续追问。' +
        '你可以先想一想：这段话里哪个物理量是因、哪个是果？';
    }
    return head + '我不直接给你答案——先反问你一句：' +
      '你刚才提到「' + last.slice(0, 30) + '」，那么你觉得这里起决定作用的物理定律是哪一条？' +
      '试着写出它的表达式，我们再往下推。';
  }

  /* ---------- 通用聊天面板 ---------- */
  function mountChat(box, opts) {
    var msgsEl = box.querySelector('.chat-msgs');
    var input = box.querySelector('input');
    var sendBtn = box.querySelector('.chat-send');
    var hintBtn = box.querySelector('.chat-hint');
    var copyBtn = box.querySelector('.chat-copy');
    /* 同一容器重复挂载时必须摘掉旧监听器，否则发一条消息触发多次 ask
       （讨论区换话题、讲解抽屉二次打开都会重挂——2026-08-25 日志上线时抓到
       这个存量 bug：学生每发一句实际产生两次 AI 调用、费用翻倍）。
       克隆替换是最干净的摘 listener 方式。 */
    function fresh(node) {
      if (!node) return node;
      var c = node.cloneNode(true);
      node.parentNode.replaceChild(c, node);
      return c;
    }
    input = fresh(input); sendBtn = fresh(sendBtn);
    hintBtn = fresh(hintBtn); copyBtn = fresh(copyBtn);
    var history = [];
    var sessionId = uid();

    /* 学习行为归档：登录态下把对话按 sessionKey 幂等上报（失败静默）。
       logType: 'socratic'（讨论）/ 'ask'（划词问答）；未设置则不上报。 */
    function report() {
      if (!opts.logType) return;
      var sess = null;
      try { sess = JSON.parse(localStorage.getItem('uphys:lms') || 'null'); } catch (e) {}
      if (!sess || !sess.token) return;
      var uc = window.UphysUnit || {};
      if (!uc.id) return;   /* 拿不到章号就不上报（服务端按 chNN 校验） */
      var isAsk = opts.logType === 'ask';
      fetch(isAsk ? '/api/ask-logs' : '/api/socratic-logs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + sess.token },
        body: JSON.stringify({
          sessionKey: sessionId,
          chapter: uc.id,
          unit: uc.unit || 0,
          topic: opts.topic || '',
          section: (opts.context && opts.context.section) || '',
          selectedText: (opts.context && opts.context.text)
            ? String(opts.context.text).slice(0, 300) : '',
          messages: history
        })
      }).catch(function () {});
    }

    function addMsg(role, text) {
      var m = el('div', 'chat-msg ' + role);
      m.appendChild(el('div', 'bubble', mdLite(text)));
      if (role === 'ai' && ChatEngine.demo) m.appendChild(el('div', 'meta', '演示回复（未连接后端）'));
      msgsEl.appendChild(m);
      msgsEl.scrollTop = msgsEl.scrollHeight;
    }
    function typing(on) {
      var t = box.querySelector('.typing');
      if (on && !t) msgsEl.appendChild(el('div', 'typing', '助教正在思考…'));
      if (!on && t) t.remove();
      msgsEl.scrollTop = msgsEl.scrollHeight;
    }
    function ask(content) {
      if (!content.trim()) return;
      addMsg('user', content);
      history.push({ role: 'user', content: content });
      input.value = '';
      typing(true);
      ChatEngine.send({
        messages: history,
        sessionId: sessionId,
        chapter: opts.chapter,
        topic: opts.topic || '',
        mode: opts.mode || 'socratic',
        depth: opts.getDepth ? opts.getDepth() : undefined,
        context: opts.context || {}
      }, function (reply) {
        typing(false);
        addMsg('ai', reply);
        history.push({ role: 'assistant', content: reply });
        report();
      }, function () { typing(false); });
    }
    sendBtn.addEventListener('click', function () { ask(input.value); });
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') ask(input.value); });
    if (hintBtn) hintBtn.addEventListener('click', function () { ask('【追问建议】我卡住了，请给我一个方向性提示，不要直接给答案。'); });
    if (copyBtn) copyBtn.addEventListener('click', function () {
      var text = history.map(function (m) { return (m.role === 'user' ? '我：' : '助教：') + m.content; }).join('\n\n');
      navigator.clipboard && navigator.clipboard.writeText(text);
      copyBtn.textContent = '已复制 ✓';
      setTimeout(function () { copyBtn.textContent = '复制对话'; }, 1500);
    });
    return { ask: ask };
  }

  function chatBoxHtml() {
    return '<div class="chat-box">' +
      '<div class="chat-msgs"></div>' +
      '<div class="chat-tools">' +
      '<button type="button" class="chat-hint">💡 给我提示</button>' +
      '<button type="button" class="chat-copy">复制对话</button>' +
      '</div>' +
      '<div class="chat-input"><input type="text" placeholder="输入你的想法，与助教讨论…" />' +
      '<button type="button" class="chat-send">发送</button></div>' +
      '</div>';
  }

  /* ---------- 苏格拉底讨论积木 ---------- */
  function mount(host, b) {
    var root = el('div', 'b-socratic');
    /* 板块标题由所属容器提供（作业区内的特色子横幅），组件自身不再重复渲染 h4 */
    /* 按课次分组：每次课一个讨论话题；兼容旧的扁平 topics 结构 */
    var sessions = (b.sessions && b.sessions.length)
      ? b.sessions
      : [{ label: '', topics: b.topics || [] }];
    root.appendChild(el('div', 'soc-sub',
      'AI 助教不会直接给答案，而是通过反问与引导，帮你自己推导出推理链。' +
      '按授课进度每次课一个话题，讲完哪次课就讨论哪一个。（' + b.chapter + '）'));
    var box = el('div');
    box.innerHTML = chatBoxHtml();
    var chat = null;
    var firstChip = null;
    sessions.forEach(function (s) {
      if (s.label) root.appendChild(el('div', 'soc-session', esc(s.label)));
      var chips = el('div', 'topic-chips');
      (s.topics || []).forEach(function (t) {
        var c = el('button', 'topic-chip', esc(t.title));
        c.type = 'button';
        c.addEventListener('click', function () {
          root.querySelectorAll('.topic-chip').forEach(function (x) { x.classList.remove('active'); });
          c.classList.add('active');
          box.querySelector('.chat-msgs').innerHTML = '';
          chat = mountChat(box, { chapter: b.chapter, topic: t.title, logType: 'socratic' });
          chat.ask(t.question);
        });
        chips.appendChild(c);
        if (!firstChip) firstChip = c;
      });
      root.appendChild(chips);
    });
    root.appendChild(box);
    host.appendChild(root);
    mountChat(box, { chapter: b.chapter, logType: 'socratic' });
    if (firstChip) firstChip.click();
  }

  /* ---------- 段落级 AI 展开讲解（档位 A） ---------- */
  var ExplainPanel = (function () {
    var mask, drawer, chat = null, ctxCache = null, depth = 'easy';

    function build() {
      mask = el('div', 'explain-drawer-mask');
      drawer = el('div', 'explain-drawer');
      drawer.innerHTML =
        '<div class="ed-head"><h4>✦ AI 展开讲解</h4><button type="button" class="ed-close">✕</button></div>' +
        '<div class="ed-context"></div>' +
        '<div class="ed-modes">' +
        '<button type="button" data-d="easy" class="active">通俗解释</button>' +
        '<button type="button" data-d="strict">严格推导</button>' +
        '<button type="button" data-d="quiz">出一道例题</button>' +
        '</div>' + chatBoxHtml();
      document.body.appendChild(mask);
      document.body.appendChild(drawer);
      mask.addEventListener('click', close);
      drawer.querySelector('.ed-close').addEventListener('click', close);
      drawer.querySelectorAll('.ed-modes button').forEach(function (btn) {
        btn.addEventListener('click', function () {
          drawer.querySelectorAll('.ed-modes button').forEach(function (x) { x.classList.remove('active'); });
          btn.classList.add('active');
          depth = btn.dataset.d;
          if (chat && ctxCache) {
            chat.ask({ easy: '请用通俗的方式再讲一遍这段内容。',
                       strict: '请给出这段内容背后严格的数学推导。',
                       quiz: '请围绕这段知识点给我出一道例题，先不要给答案。' }[depth]);
          }
        });
      });
    }
    function open(ctx) {
      if (!drawer) build();
      ctxCache = ctx;
      drawer.querySelector('.ed-context').innerHTML =
        '<strong>' + esc(ctx.section) + '</strong><br>' + esc(ctx.text.slice(0, 200)) + (ctx.text.length > 200 ? '…' : '');
      drawer.querySelector('.chat-msgs').innerHTML = '';
      chat = mountChat(drawer, {
        chapter: ctx.chapter,
        mode: 'expand',
        context: ctx,
        logType: 'ask',
        getDepth: function () { return depth; }
      });
      mask.classList.add('open');
      drawer.classList.add('open');
      chat.ask('请围绕这段内容展开讲解：「' + ctx.text.slice(0, 120) + '」');
    }
    function close() {
      mask.classList.remove('open');
      drawer.classList.remove('open');
    }
    return { open: open };
  })();

  window.ExplainPanel = ExplainPanel;
  return { mount: mount, ChatEngine: ChatEngine };
})();
