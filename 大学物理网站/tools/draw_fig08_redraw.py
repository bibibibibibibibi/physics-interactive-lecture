#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""draw_fig08_redraw.py — 第 8 章程序化重绘图件（目检登记后定稿）

重绘清单（原因见 docs/章节建设注意事项.md 与 figure-audit-ch08.json）：
  fig8_4b_redraw   图 8-4(b) 磁铁从线圈中抽出（OCR 未提取 (b) 子图）
  fig8_6a_redraw   图 8-6(a) 交流发电机原理图（OCR 只提取到 (b)(c) 曲线，原理图缺失）
  fig8_29_redraw   图 8-29 RL 串联电路（原两图槽均为无关错锚图，撤下后补绘）
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(sys.executable).parent.parent.parent))
import numpy as np
import matplotlib.pyplot as plt
from matplotlib.patches import Circle, Rectangle, Polygon, FancyArrowPatch, Arc
from daimon_runtime import setup_plot

setup_plot()
OUT = Path(__file__).resolve().parent.parent / 'assets/images/ch08'
OUT.mkdir(parents=True, exist_ok=True)
BLUE, RED, GREEN, GRAY = '#1f5c99', '#b03030', '#1a7a1a', '0.35'


def arrow(ax, xy, xytext, color='k', lw=1.6, style='->'):
    ax.annotate('', xy=xy, xytext=xytext,
                arrowprops=dict(arrowstyle=style, color=color, lw=lw))


def solenoid(ax, x0, y0, n=5, w=1.7, h=0.42, dy=0.30, ec='k', lw=1.4):
    """竖直螺线管：n 个水平椭圆自上而下堆叠，返回最上椭圆中心 y。"""
    from matplotlib.patches import Ellipse
    for k in range(n):
        ax.add_patch(Ellipse((x0, y0 - k * dy), w, h, fill=False, ec=ec, lw=lw))
    return y0


# ============================================================
# 图 8-4(b) 磁铁从线圈中抽出
# Φ>0（B 向下）但 dΦ/dt<0 → ℇ_i 与回路绕行方向相同
# ============================================================
fig, ax = plt.subplots(figsize=(3.6, 5.2), dpi=200)
# 线圈（竖直螺线管）
solenoid(ax, 0, 0.2, n=5)
# 磁铁（N 极朝下，正在向上抽出）
ax.add_patch(Rectangle((-0.28, 1.35), 0.56, 0.9, fill=False, ec='k', lw=1.5))
ax.plot([-0.28, 0.28], [1.80, 1.80], color='k', lw=1.0)
ax.text(0, 1.57, 'N', fontsize=13, ha='center', va='center', fontweight='bold')
ax.text(0, 2.02, 'S', fontsize=13, ha='center', va='center', fontweight='bold')
# 抽出速度 v（向上）
arrow(ax, (0, 2.75), (0, 2.30), color=RED, lw=2.2)
ax.text(0.10, 2.62, '$v$', fontsize=14, color=RED)
# B 场（向下，磁铁 N 极发出的磁感线穿过线圈向下）
for xx in (-1.15, 1.15):
    arrow(ax, (xx, 0.05), (xx, 0.75), color=BLUE, lw=1.8)
ax.text(1.22, 0.62, '$B$', fontsize=14, color=BLUE)
# 感应电动势方向 ℇ_i（俯视顺时针：与插入时相反）
ax.add_patch(Arc((0, 0.35), 2.15, 1.0, theta1=300, theta2=40, color=GREEN, lw=1.8))
arrow(ax, (0.86, 0.03), (1.06, 0.14), color=GREEN, lw=1.8)
ax.text(1.35, -0.05, r'$\mathcal{E}_i$', fontsize=14, color=GREEN)
ax.text(0, -1.15, '(b) 磁铁抽出', fontsize=13, ha='center')
ax.set_xlim(-1.7, 1.9); ax.set_ylim(-1.5, 3.0); ax.set_aspect('equal'); ax.axis('off')
fig.savefig(OUT / 'fig8_4b_redraw.png', bbox_inches='tight'); plt.close(fig)

# ============================================================
# 图 8-6(a) 交流发电机原理图
# N 匝线圈在匀强磁场 B 中绕 OO′ 轴以角速度 ω 匀速转动，θ = ωt
# ============================================================
fig, ax = plt.subplots(figsize=(6.0, 4.6), dpi=200)
# 磁极：左 N 右 S，B 水平向右
ax.add_patch(Rectangle((-3.1, -1.5), 0.55, 3.0, fc='0.88', ec='k', lw=1.3))
ax.add_patch(Rectangle((2.55, -1.5), 0.55, 3.0, fc='0.88', ec='k', lw=1.3))
ax.text(-2.82, 0, 'N', fontsize=15, ha='center', va='center', fontweight='bold')
ax.text(2.82, 0, 'S', fontsize=15, ha='center', va='center', fontweight='bold')
for yy in (-0.9, 0.0, 0.9):
    arrow(ax, (2.45, yy), (-2.45, yy), color=BLUE, lw=1.6)
ax.text(-1.9, 1.06, '$B$', fontsize=14, color=BLUE)
# 转轴 OO′（竖直虚线）
ax.plot([0, 0], [-1.85, 1.85], color=GRAY, ls='--', lw=1.0)
ax.text(0.09, 1.92, "$O'$", fontsize=13)
ax.text(0.09, -2.12, '$O$', fontsize=13)
# 线圈（绕竖直轴转过 θ 的矩形：两竖边平行于转轴，法线 e_n 与 B 成锐角 θ）
ux, uy = 0.95, -0.33          # 线圈水平半宽矢量（透视投影）
vx, vy = 0.0, 0.95            # 线圈竖直半高矢量（平行于转轴）
coil = Polygon([(-ux - vx, -uy - vy), (ux - vx, uy - vy),
                (ux + vx, uy + vy), (-ux + vx, -uy + vy)],
               closed=True, fill=False, ec='k', lw=2.0)
ax.add_patch(coil)
# 线圈中电流方向标记（右竖边向上）
arrow(ax, (ux, uy + 0.45 * vy), (ux, uy - 0.45 * vy), color='k', lw=1.3)
# 法线 e_n：垂直于线圈水平边（投影中与 u 垂直），与 B 成锐角 θ
import math
phi = math.atan2(uy, ux)                      # 水平边投影角
en = (math.cos(phi + math.pi / 2), math.sin(phi + math.pi / 2))
arrow(ax, (1.25 * en[0], 1.25 * en[1]), (0, 0), color=RED, lw=2.0)
ax.text(1.38 * en[0] + 0.06, 1.38 * en[1] + 0.08,
        r'$\mathbf{e}_{\mathrm{n}}$', fontsize=14, color=RED)
# θ：e_n 与 B（水平向右）的夹角，弧画在第一象限
theta_deg = math.degrees(phi + math.pi / 2)
ax.add_patch(Arc((0, 0), 1.6, 1.6, theta1=0, theta2=theta_deg, color=GRAY, lw=1.2))
mid = math.radians(theta_deg / 2)
ax.text(0.98 * math.cos(mid) + 0.04, 0.98 * math.sin(mid), r'$\theta$',
        fontsize=13, color=GRAY)
# ω：绕轴转动的弧形箭头
ax.add_patch(Arc((0, 1.62), 0.9, 0.5, theta1=200, theta2=30, color=GREEN, lw=1.8))
arrow(ax, (0.42, 1.78), (0.24, 1.92), color=GREEN, lw=1.8)
ax.text(0.55, 1.98, r'$\omega$', fontsize=14, color=GREEN)
ax.set_xlim(-3.4, 3.4); ax.set_ylim(-2.3, 2.3); ax.set_aspect('equal'); ax.axis('off')
fig.savefig(OUT / 'fig8_6a_redraw.png', bbox_inches='tight'); plt.close(fig)

# ============================================================
# 图 8-29 RL 串联电路（开关 S 闭合后 I = I₀(1−e^{−t/τ})，τ = L/R）
# ============================================================
fig, ax = plt.subplots(figsize=(5.6, 3.6), dpi=200)
# 回路走线（左：电源+开关；上：电阻 R；下：自感线圈 L）
ax.plot([0, 0], [0, 3], color='k', lw=1.6)          # 左边
ax.plot([0, 1.6], [3, 3], color='k', lw=1.6)        # 上左段
ax.plot([2.8, 4.4], [3, 3], color='k', lw=1.6)      # 上右段
ax.plot([4.4, 4.4], [0, 3], color='k', lw=1.6)      # 右边
ax.plot([0, 1.4], [0, 0], color='k', lw=1.6)        # 下左段
ax.plot([3.0, 4.4], [0, 0], color='k', lw=1.6)      # 下右段
# 电源 ℇ（左支路：长短线对）
ax.plot([-0.28, 0.28], [1.05, 1.05], color='k', lw=3.2)   # 长（正极，上）
ax.plot([-0.14, 0.14], [0.72, 0.72], color='k', lw=1.4)   # 短（负极，下）
ax.text(-0.62, 0.88, r'$\mathcal{E}$', fontsize=14)
# 开关 S（左支路上部）
ax.plot([0, 0], [1.05, 1.55], color='k', lw=1.6)
ax.plot(0, 1.55, 'ko', ms=3)
ax.plot(0, 2.30, 'ko', ms=3)
ax.plot([0, 0.42], [1.55, 2.12], color='k', lw=1.6)       # 刀片（断开位置）
ax.plot([0, 0], [2.30, 3.0], color='k', lw=1.6)
ax.text(-0.55, 2.05, '$S$', fontsize=13)
# 电阻 R（上支路矩形）
ax.add_patch(Rectangle((1.6, 2.82), 1.2, 0.36, fill=False, ec='k', lw=1.5))
ax.text(2.2, 3.42, '$R$', fontsize=13, ha='center')
# 自感线圈 L（下支路 4 个半圆）
for k in range(4):
    ax.add_patch(Arc((1.4 + 0.4 * (k + 0.5), 0), 0.4, 0.5, theta1=0, theta2=180,
                     ec='k', lw=1.5))
ax.text(2.2, -0.62, '$L$', fontsize=13, ha='center')
# 电流方向（顺时针）
arrow(ax, (3.9, 3.0), (3.0, 3.0), color=RED, lw=1.8)
ax.text(3.45, 3.18, '$I$', fontsize=13, color=RED, ha='center')
ax.set_xlim(-1.0, 5.0); ax.set_ylim(-1.0, 3.9); ax.set_aspect('equal'); ax.axis('off')
fig.savefig(OUT / 'fig8_29_redraw.png', bbox_inches='tight'); plt.close(fig)

print('重绘完成 →', OUT)
for f in sorted(OUT.glob('fig8_*_redraw.png')):
    print('  ', f.name)
