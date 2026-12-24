/* ============================================================
 * sims/incline-block.js — 力与运动模拟器：斜面上的滑块（第 2 章核心仿真）
 * 交互：调倾角 θ（5°~60°）、摩擦因数 μ（0~0.80）、沿斜面向上外力 F（0~15 N），
 *       释放后由坡中点出发，右侧绘制有符号的 v-t 图；
 *       常驻参考：同参数无摩擦（μ=0）v-t 虚线；
 *       画布左侧常驻受力示意图（重力 mg、N、摩擦力 f、外力 F）。
 * 模型：m = 2.0 kg 固定；沿斜面取向下为正，
 *       驱动力 D = m·g·sinθ − F；最大摩擦 ≈ μ·m·g·cosθ
 *       |D| 超过静摩擦上限时，滑动摩擦反向作用；否则保持静止。
 *       斜面全长 12 m，从中点到任一端为 6 m。
 * 规范（5.3）：v-t 坐标固定（t ∈ [0,5] s，v ∈ [-16,16] m/s），
 *       只动物理量；参数变化映射为图形可见变化；标注随进度浮现。
 * ============================================================ */
window.Sims = window.Sims || {};
window.Sims['incline-block'] = (function () {
  'use strict';

  var G = 9.8, M = 2.0, LEN = 12;        /* g、质量、斜面全长（固定） */
  var TMAX = 5, VMAX = 16;               /* v-t 固定坐标窗 */
  var W = 640, H = 400;

  function init(hosts) {
    var canvasHost = hosts.canvasHost, panel = hosts.panelHost;
    var canvas = document.createElement('canvas');
    canvas.className = 'sim-canvas';
    var scale = Math.min(3, window.devicePixelRatio || 1);
    canvas.width = Math.round(W * scale); canvas.height = Math.round(H * scale);
    canvas.style.width = '100%'; canvas.style.height = 'auto';
    canvas.setAttribute('aria-label', '斜面上滑块的运动和受力，右图为速度随时间的变化，沿斜面向下为正');
    canvasHost.appendChild(canvas);
    var g = canvas.getContext('2d');
    g.scale(canvas.width / W, canvas.height / H);

    var state = { theta: 30, mu: 0.10, fext: 0 };
    var anim = null, sliding = null;      /* sliding = {t} 释放后计时 */

    panel.innerHTML =
      '<label>倾角 θ = <span id="ib-theta-val">30</span>°</label>' +
      '<input type="range" id="ib-theta" min="5" max="60" step="1" value="30">' +
      '<label>摩擦因数 μ（静、动取相同值）= <span id="ib-mu-val">0.10</span></label>' +
      '<input type="range" id="ib-mu" min="0" max="0.8" step="0.02" value="0.10">' +
      '<label>沿斜面向上外力 F = <span id="ib-fext-val">0</span> N</label>' +
      '<input type="range" id="ib-fext" min="0" max="15" step="0.5" value="0">' +
      '<div class="sim-btnrow">' +
      '<button type="button" id="ib-release">▶ 释放滑块</button>' +
      '<button type="button" id="ib-reset">复位</button>' +
      '</div>' +
      '<div class="sim-readouts">' +
      '<div class="row"><span>沿斜面驱动力 D = mgsinθ − F</span><span class="val" id="ib-d">—</span></div>' +
      '<div class="row"><span>加速度（沿斜面向下为正）</span><span class="val" id="ib-a">—</span></div>' +
      '<div class="row"><span>到端点前的速度 v</span><span class="val" id="ib-v">—</span></div>' +
      '<div class="row"><span>到端点所需时间 T</span><span class="val" id="ib-t">—</span></div>' +
      '</div>' +
      '<label style="margin-top:10px;color:#8B95A7">2.0 kg 的滑块从坡中点由静止释放，距两端各 6 m。' +
      '当 |D| ≤ μmgcosθ 时保持静止；超过上限后沿 D 的方向滑动，摩擦力与滑动方向相反。灰色虚线表示取消摩擦后的运动。</label>';

    /* ---- 物理量 ---- */
    function drive() { return M * G * Math.sin(rad()) - state.fext; }
    function fric()  { return state.mu * M * G * Math.cos(rad()); }
    function rad()   { return state.theta * Math.PI / 180; }
    function accel() {
      return Math.sign(drive()) * Math.max(0, Math.abs(drive()) - fric()) / M;
    }

    /* ---- 布局：左侧斜面场景 330px，右侧 v-t 图 ---- */
    var vtX0 = 392, vtY0 = 30, vtW = 226, vtH = 300;
    function TX(t) { return vtX0 + vtW * t / TMAX; }
    function VY(v) { return vtY0 + vtH * (1 - v / VMAX) / 2; }

    /* 斜面几何：顶点（坡顶）固定在 (253,47)，底端沿斜面向左下 */
    var apexX = 253, apexY = 47, sLen = 170;   /* 斜面视觉长度 px */
    function slopePoint(s) {   /* s ∈ [0,1] 从顶端到底端 */
      var a = rad();
      return [apexX - s * sLen * Math.cos(a), apexY + s * sLen * Math.sin(a)];
    }

    function drawArrow(x0, y0, x1, y1, color, label, ldx, ldy) {
      var dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy);
      if (len < .1) return;
      var ux = dx / len, uy = dy / len, tip = Math.min(8, len);
      g.strokeStyle = color; g.lineWidth = 2;
      g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
      g.fillStyle = color;
      g.beginPath();
      g.moveTo(x1, y1);
      g.lineTo(x1 - tip * ux + tip / 2 * uy, y1 - tip * uy - tip / 2 * ux);
      g.lineTo(x1 - tip * ux - tip / 2 * uy, y1 - tip * uy + tip / 2 * ux);
      g.closePath(); g.fill();
      if (label) {
        g.font = '12px sans-serif'; g.textAlign = 'left';
        g.fillText(label, x1 + (ldx || 6), y1 + (ldy || 4));
      }
    }

    function drawScene() {
      var a = rad();
      /* 斜面与地面 */
      var base = slopePoint(1);
      g.strokeStyle = '#334155'; g.lineWidth = 2;
      g.beginPath();
      g.moveTo(base[0], base[1]); g.lineTo(apexX, apexY);
      g.lineTo(apexX, base[1]); g.closePath(); g.stroke();
      g.fillStyle = '#F1F5F9';
      g.beginPath();
      g.moveTo(base[0], base[1]); g.lineTo(apexX, apexY);
      g.lineTo(apexX, base[1]); g.closePath(); g.fill();
      g.strokeStyle = '#334155'; g.beginPath();
      g.moveTo(base[0], base[1]); g.lineTo(apexX, apexY);
      g.lineTo(apexX, base[1]); g.closePath(); g.stroke();
      /* 倾角标注 */
      g.strokeStyle = '#64748B'; g.lineWidth = 1.2;
      g.beginPath(); g.arc(base[0], base[1], 34, -a, 0); g.stroke();
      g.fillStyle = '#64748B'; g.font = '12px sans-serif'; g.textAlign = 'left';
      g.fillText('θ = ' + state.theta + '°', 42, 46);

      /* 滑块位置 */
      var s = sliding ? Math.max(0, Math.min(1, 0.5 + 0.5 * accel() * sliding.t * sliding.t / LEN)) : 0.5;
      var c = slopePoint(s);
      /* 滑块（贴着斜面的方块，随斜面旋转） */
      var ux = -Math.cos(a), uy = Math.sin(a);            /* 沿斜面向下单位向量 */
      var nx = -Math.sin(a), ny = -Math.cos(a);           /* 斜面法向（向外） */
      var bw = 30, bh = 22;
      var cx = c[0], cy = c[1];
      g.save();
      g.translate(cx, cy); g.rotate(-a);
      g.fillStyle = '#2563EB'; g.strokeStyle = '#1D4ED8'; g.lineWidth = 1.5;
      g.fillRect(-bw / 2, -bh, bw, bh); g.strokeRect(-bw / 2, -bh, bw, bh);
      g.restore();

      // Use a fixed, magnified force diagram: labels cannot fall off the
      // canvas as the block moves. All arrows use the same scale in px/N.
      var acc = accel();
      var normal = M * G * Math.cos(a);
      var friction = -Math.sign(drive()) * Math.min(fric(), Math.abs(drive()));
      var ox = 177, oy = 303, k = 3.05;
      g.fillStyle = '#FFFFFF'; g.fillRect(28, 205, 301, 190);
      g.fillStyle = '#475569'; g.textAlign = 'center'; g.font = '12px sans-serif';
      g.fillText('滑块受力　相同标度，平行箭头略错开', ox, 222);
      g.setLineDash([4, 4]); g.strokeStyle = '#CBD5E1';
      g.beginPath(); g.moveTo(ox - 83 * ux, oy - 83 * uy); g.lineTo(ox + 83 * ux, oy + 83 * uy); g.stroke();
      g.setLineDash([]);
      function force(f, x, y, offset, color, name) {
        var px = ox + offset * nx, py = oy + offset * ny;
        var dx = x * k * f, dy = y * k * f;
        if (Math.abs(f) < .001) return;
        drawArrow(px, py, px + dx, py + dy, color, null);
        g.fillStyle = color; g.textAlign = 'center';
        g.fillText(name, px + dx + 11 * Math.sign(f) * x, py + dy + 11 * Math.sign(f) * y + 4);
      }
      force(M * G, 0, 1, 0, '#DC2626', 'mg');
      force(normal, nx, ny, 0, '#059669', 'N');
      force(friction, ux, uy, -9, '#B45309', 'f');
      force(-state.fext, ux, uy, 9, '#7C3AED', 'F');
      g.fillStyle = '#334155'; g.beginPath(); g.arc(ox, oy, 2.8, 0, Math.PI * 2); g.fill();
      g.font = '11px sans-serif';
      g.fillText('N = ' + normal.toFixed(2) + ' N　| f | = ' + Math.abs(friction).toFixed(2) + ' N　F = ' + state.fext.toFixed(1) + ' N', ox, 395);
      g.textAlign = 'left';
      /* 加速度指示 */
      if (acc !== 0) {
        drawArrow(apexX + 44, apexY + 30, apexX + 44 + ux * Math.sign(acc) * 32, apexY + 30 + uy * Math.sign(acc) * 32, '#059669', null);
        g.fillStyle = '#059669'; g.font = '12px sans-serif'; g.textAlign = 'left';
        g.fillText('a = ' + acc.toFixed(2) + ' m/s²', apexX + 13, apexY + 75);
      } else {
        g.fillStyle = '#64748B'; g.font = '12px sans-serif'; g.textAlign = 'left';
        g.fillText('静摩擦平衡', apexX + 5, apexY + 75);
      }
    }

    function drawVt() {
      /* 固定坐标 */
      g.strokeStyle = '#E2E8F0'; g.fillStyle = '#64748B';
      g.lineWidth = 1; g.font = '11px sans-serif'; g.textAlign = 'center';
      for (var t = 0; t <= TMAX; t += 1) {
        g.beginPath(); g.moveTo(TX(t), VY(-VMAX)); g.lineTo(TX(t), VY(VMAX)); g.stroke();
        g.fillText(t + '', TX(t), VY(-VMAX) + 15);
      }
      g.textAlign = 'right';
      for (var v = -VMAX; v <= VMAX; v += 4) {
        g.beginPath(); g.moveTo(TX(0), VY(v)); g.lineTo(TX(TMAX), VY(v)); g.stroke();
        g.fillText(v + '', TX(0) - 6, VY(v) + 4);
      }
      g.fillStyle = '#475569'; g.textAlign = 'left';
      g.fillText('t / s', TX(TMAX) - 30, VY(-VMAX) + 29);
      g.save(); g.translate(vtX0 - 32, VY(0)); g.rotate(-Math.PI / 2);
      g.fillText('v / (m·s⁻¹)', 0, 0); g.restore();
      g.strokeStyle = '#334155'; g.lineWidth = 1.6;
      g.beginPath(); g.moveTo(TX(0), VY(0)); g.lineTo(TX(TMAX), VY(0)); g.stroke();
      g.beginPath(); g.moveTo(TX(0), VY(-VMAX)); g.lineTo(TX(0), VY(VMAX)); g.stroke();

      /* 常驻参考：同参数无摩擦 v-t（虚线，至到端点） */
      var a0 = drive() / M;
      if (a0 !== 0) {
        var T0 = Math.min(TMAX, Math.sqrt(LEN / Math.abs(a0)));
        g.strokeStyle = '#CBD5E1'; g.lineWidth = 1.6; g.setLineDash([5, 4]);
        g.beginPath(); g.moveTo(TX(0), VY(0));
        g.lineTo(TX(T0), VY(a0 * T0));
        g.stroke(); g.setLineDash([]);
        g.fillStyle = '#526782'; g.font = '12px sans-serif'; g.textAlign = 'left';
        g.fillText('灰虚线为无摩擦参考', TX(0), VY(VMAX) - 10);
      }

      /* 当前 v-t：v = a·t，到端点 L 为止 */
      var acc = accel();
      if (acc !== 0) {
        var Tend = Math.sqrt(LEN / Math.abs(acc));
        var tNow = Math.min(TMAX, sliding ? sliding.t : Tend);
        g.strokeStyle = '#2563EB'; g.lineWidth = sliding ? 2.5 : 1.4;
        g.beginPath();
        for (var i = 0; i <= 40; i++) {
          var ti = tNow * i / 40;
          var vi = acc * ti;
          if (i === 0) g.moveTo(TX(ti), VY(vi)); else g.lineTo(TX(ti), VY(vi));
        }
        g.stroke();
        /* 标注随进度浮现：到端点后标末速度 */
        if (sliding && sliding.t >= Tend && Tend <= TMAX) {
          var vend = acc * Tend;
          g.fillStyle = '#DC2626'; g.font = '12px sans-serif'; g.textAlign = 'left';
          g.fillText('v = ' + vend.toFixed(2) + ' m/s', TX(TMAX) - 107, VY(-VMAX) - 28);
          g.fillText('T = ' + Tend.toFixed(2) + ' s', TX(TMAX) - 107, VY(-VMAX) - 12);
        }
      }
    }

    function draw() {
      g.clearRect(0, 0, W, H);
      drawScene();
      drawVt();
      /* 读数 */
      var acc = accel();
      panel.querySelector('#ib-d').textContent = 'D = ' + drive().toFixed(2) + ' N';
      panel.querySelector('#ib-a').textContent = acc !== 0 ? 'a = ' + acc.toFixed(2) + (acc > 0 ? ' m/s²（下滑）' : ' m/s²（上滑）') : 'a = 0（静止）';
      if (acc !== 0) {
        panel.querySelector('#ib-v').textContent = 'v = ' + (Math.sign(acc) * Math.sqrt(Math.abs(acc) * LEN)).toFixed(2) + ' m/s';
        panel.querySelector('#ib-t').textContent = 'T = ' + Math.sqrt(LEN / Math.abs(acc)).toFixed(2) + ' s';
      } else {
        panel.querySelector('#ib-v').textContent = 'v = 0 m/s';
        panel.querySelector('#ib-t').textContent = 'T = —（不到达端点）';
      }
    }

    function stopAnim() { if (anim) { cancelAnimationFrame(anim); anim = null; } }

    function bindRange(id, key, fmt) {
      panel.querySelector('#' + id).addEventListener('input', function (e) {
        state[key] = Number(e.target.value);
        panel.querySelector('#' + id + '-val').textContent =
          fmt === 2 ? state[key].toFixed(2) : state[key];
        stopAnim(); sliding = null; draw();
      });
    }
    bindRange('ib-theta', 'theta');
    bindRange('ib-mu', 'mu', 2);
    bindRange('ib-fext', 'fext');

    panel.querySelector('#ib-release').addEventListener('click', function () {
      stopAnim();
      if (accel() === 0) { draw(); return; }
      var Tend = Math.sqrt(LEN / Math.abs(accel()));
      var t0 = null;
      sliding = { t: 0 };
      function step(ts) {
        if (t0 === null) t0 = ts;
        sliding.t = Math.min((ts - t0) / 1000 * (Tend / 2.4), Tend);   /* 约 2.4 s 播完 */
        draw();
        if (sliding.t < Tend) anim = requestAnimationFrame(step);
        else anim = null;
      }
      anim = requestAnimationFrame(step);
    });
    panel.querySelector('#ib-reset').addEventListener('click', function () {
      stopAnim(); sliding = null; draw();
    });

    draw();
  }

  return { init: init };
})();
