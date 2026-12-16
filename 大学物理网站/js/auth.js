/* ============================================================
 * auth.js — LMS 登录/注册入口
 * 自动在 .site-nav 注入登录按钮；成功后在 localStorage 存
 * 'uphys:lms' = {token, user:{studentId,name,role}}。
 * 教师账号额外显示「成绩册」入口（teacher.html）。
 * ============================================================ */
window.UphysAuth = (function () {
  'use strict';
  var LS = 'uphys:lms';

  function session() {
    try { return JSON.parse(localStorage.getItem(LS) || 'null'); } catch (e) { return null; }
  }
  function save(s) { localStorage.setItem(LS, JSON.stringify(s)); }
  function clear() { localStorage.removeItem(LS); }

  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }
  function esc(s) { var d = document.createElement('div'); d.textContent = String(s); return d.innerHTML; }

  /* ---------- 导航栏按钮 ---------- */
  function renderNav() {
    var nav = document.querySelector('.site-nav');
    if (!nav) return;
    var old = document.getElementById('auth-slot');
    if (old) old.remove();
    var slot = el('span', 'auth-slot');
    slot.id = 'auth-slot';
    var s = session();
    if (s && s.user) {
      if (s.user.role === 'teacher') {
        var gradeLink = el('a', 'auth-teacher-link', '📊 成绩册');
        gradeLink.href = 'teacher.html';
        slot.appendChild(gradeLink);
      }
      var who = el('span', 'auth-who', '👤 ' + esc(s.user.name) + '（' + esc(s.user.studentId) + '）');
      slot.appendChild(who);
      var out = el('button', 'auth-btn auth-logout', '退出');
      out.type = 'button';
      out.addEventListener('click', function () { clear(); renderNav(); });
      slot.appendChild(out);
    } else {
      var btn = el('button', 'auth-btn auth-login', '登录 / 注册');
      btn.type = 'button';
      btn.addEventListener('click', function () { openModal('login'); });
      slot.appendChild(btn);
    }
    var meta = nav.querySelector('.nav-meta');
    nav.insertBefore(slot, meta || null);
  }

  /* ---------- 弹窗 ---------- */
  var overlay = null;
  function closeModal() { if (overlay) { overlay.remove(); overlay = null; } }

  function openModal(tab) {
    closeModal();
    overlay = el('div', 'auth-overlay');
    var box = el('div', 'auth-modal');
    box.innerHTML =
      '<div class="auth-tabs">' +
      '  <button type="button" class="auth-tab" data-tab="login">登录</button>' +
      '  <button type="button" class="auth-tab" data-tab="register">注册</button>' +
      '</div>' +
      '<div class="auth-pane" data-pane="login">' +
      '  <label>学号<input type="text" id="auth-l-sid" autocomplete="username"></label>' +
      '  <label>密码<input type="password" id="auth-l-pwd" autocomplete="current-password"></label>' +
      '  <div class="auth-err" id="auth-l-err"></div>' +
      '  <button type="button" class="auth-submit" id="auth-l-go">登 录</button>' +
      '</div>' +
      '<div class="auth-pane" data-pane="register">' +
      '  <label>学号<input type="text" id="auth-r-sid" placeholder="3-20 位字母或数字"></label>' +
      '  <label>姓名<input type="text" id="auth-r-name"></label>' +
      '  <label>班级<input type="text" id="auth-r-cls" placeholder="选填，如 物理2401"></label>' +
      '  <label>密码<input type="password" id="auth-r-pwd" placeholder="至少 6 位"></label>' +
      '  <label>确认密码<input type="password" id="auth-r-pwd2"></label>' +
      '  <div class="auth-err" id="auth-r-err"></div>' +
      '  <button type="button" class="auth-submit" id="auth-r-go">注 册</button>' +
      '</div>' +
      '<div class="auth-note">登录后，每次课作业的提交与批改结果会同步归档到课程服务器，' +
      '教师可按课次查看；未登录时作答仍保存在本机浏览器。</div>' +
      '<button type="button" class="auth-close" aria-label="关闭">×</button>';
    overlay.appendChild(box);
    document.body.appendChild(overlay);
    overlay.addEventListener('click', function (e) { if (e.target === overlay) closeModal(); });
    box.querySelector('.auth-close').addEventListener('click', closeModal);

    function switchTab(t) {
      box.querySelectorAll('.auth-tab').forEach(function (b) {
        b.classList.toggle('on', b.getAttribute('data-tab') === t);
      });
      box.querySelectorAll('.auth-pane').forEach(function (p) {
        p.style.display = p.getAttribute('data-pane') === t ? '' : 'none';
      });
    }
    box.querySelectorAll('.auth-tab').forEach(function (b) {
      b.addEventListener('click', function () { switchTab(b.getAttribute('data-tab')); });
    });
    switchTab(tab || 'login');

    function post(url, payload, errEl, btnEl) {
      errEl.textContent = '';
      btnEl.disabled = true;
      fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      }).then(function (r) {
        return r.json().then(function (j) { return { ok: r.ok, j: j }; });
      }).then(function (x) {
        btnEl.disabled = false;
        if (!x.ok) { errEl.textContent = x.j.error || ('请求失败（HTTP ' + '）'); return; }
        save({ token: x.j.token, user: x.j.user });
        closeModal(); renderNav();
      }).catch(function () {
        btnEl.disabled = false;
        errEl.textContent = '无法连接服务器，请确认网站通过 npm run dev 访问。';
      });
    }

    document.getElementById('auth-l-go').addEventListener('click', function () {
      post('/api/login', {
        studentId: document.getElementById('auth-l-sid').value.trim(),
        password: document.getElementById('auth-l-pwd').value
      }, document.getElementById('auth-l-err'), this);
    });
    document.getElementById('auth-r-go').addEventListener('click', function () {
      var sid = document.getElementById('auth-r-sid').value.trim();
      var name = document.getElementById('auth-r-name').value.trim();
      var cls = document.getElementById('auth-r-cls').value.trim();
      var pwd = document.getElementById('auth-r-pwd').value;
      var pwd2 = document.getElementById('auth-r-pwd2').value;
      var errEl = document.getElementById('auth-r-err');
      if (pwd !== pwd2) { errEl.textContent = '两次输入的密码不一致'; return; }
      post('/api/register', { studentId: sid, name: name, className: cls, password: pwd }, errEl, this);
    });
  }

  document.addEventListener('DOMContentLoaded', renderNav);
  return { session: session, renderNav: renderNav };
})();
