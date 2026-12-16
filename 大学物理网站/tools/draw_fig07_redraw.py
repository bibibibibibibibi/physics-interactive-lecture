#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""draw_fig07_redraw.py — 第 7 章程序化重绘图件（目检登记后定稿）

重绘清单（原因见 docs/章节建设注意事项.md 与 figure-audit-ch07.json）：
  fig7_15_redraw  图 7-15 长直密绕螺线管 + 矩形安培回路 abcda（原图槽为无关推导图）
  fig7_16_redraw  图 7-16 环形螺线管 + 圆形安培回路 l（原图槽为无关 B-x 曲线）
  fig7_17_redraw  图 7-17 质谱仪原理图（OCR 未提取）
  fig7_18_redraw  图 7-18 霍耳效应（原图槽为无关旋转带电圆盘图）
  fig7_19_redraw  图 7-19 载流直导线与 B 成 θ 角（原图槽为无关运动电荷图）
  fig7_20_redraw  图 7-20 两平行载流直导线间的安培力（原图槽为磁感线展示图）
  fig7_21_redraw  图 7-21 均匀磁场中的矩形载流线圈（原图槽为圆电流磁感线图）
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(sys.executable).parent.parent.parent))
import numpy as np
import matplotlib.pyplot as plt
from matplotlib.patches import Circle, Rectangle, FancyArrowPatch
from daimon_runtime import setup_plot

setup_plot()
OUT = Path(__file__).resolve().parent.parent / 'assets/images/ch07'
OUT.mkdir(parents=True, exist_ok=True)
BLUE, RED, GREEN, GRAY = '#1f5c99', '#b03030', '#1a7a1a', '0.35'


def arrow(ax, xy, xytext, color='k', lw=1.6, style='->'):
    ax.annotate('', xy=xy, xytext=xytext,
                arrowprops=dict(arrowstyle=style, color=color, lw=lw))


# ---------- 图 7-15 长直密绕螺线管 + 矩形安培回路 abcda ----------
fig, ax = plt.subplots(figsize=(6.4, 3.2), dpi=200)
# 上排 ⊙（电流流出纸面），下排 ⊗（流入）→ 管内 B 向右
xs = np.linspace(-2.6, 2.6, 13)
for x in xs:
    ax.add_patch(Circle((x, 0.85), 0.13, fill=False, ec='k', lw=1.2))
    ax.add_patch(Circle((x, 0.85), 0.035, fc='k'))            # ⊙
    ax.add_patch(Circle((x, -0.85), 0.13, fill=False, ec='k', lw=1.2))
    ax.plot([x - 0.09, x + 0.09], [-0.76, -0.94], color='k', lw=1.0)  # ⊗
    ax.plot([x - 0.09, x + 0.09], [-0.94, -0.76], color='k', lw=1.0)
ax.plot([-2.9, 2.9], [0, 0], color=GRAY, ls='--', lw=0.8)     # 管轴
arrow(ax, (2.0, 0.0), (0.7, 0.0), color=BLUE, lw=2.2)
ax.text(1.3, 0.14, '$B$', fontsize=14, color=BLUE)
# 矩形安培回路 abcda：ab 在管内沿轴，cd 在管外
rx, ry0, ry1 = 1.1, -0.5, 1.35
ax.add_patch(Rectangle((-rx, ry0), 2 * rx, ry1 - ry0, fill=False, ec=RED, lw=1.8))
arrow(ax, (0.35, ry0), (-0.35, ry0), color=RED, lw=1.8)       # ab 段方向 a→b? 按教材 ab 段在管内
for xy, t in [((-rx, ry0), 'a'), ((rx, ry0), 'b'), ((rx, ry1), 'c'), ((-rx, ry1), 'd')]:
    ax.text(xy[0] + (0.10 if xy[0] > 0 else -0.22), xy[1] + (0.08 if xy[1] > 0 else -0.2),
            t, fontsize=13, color=RED)
ax.text(-2.75, 1.12, '$I$', fontsize=13)
ax.set_xlim(-3.3, 3.3); ax.set_ylim(-1.5, 1.7); ax.set_aspect('equal'); ax.axis('off')
fig.savefig(OUT / 'fig7_15_redraw.png', bbox_inches='tight'); plt.close(fig)

# ---------- 图 7-16 环形螺线管 + 圆形安培回路 l ----------
fig, ax = plt.subplots(figsize=(4.6, 4.4), dpi=200)
R_out, R_in = 1.9, 1.1
ax.add_patch(Circle((0, 0), R_out, fill=False, ec='k', lw=1.6))
ax.add_patch(Circle((0, 0), R_in, fill=False, ec='k', lw=1.6))
# 匝线圈标记：环带外侧 ⊗（流入）、内侧 ⊙（流出）→ 环内 B 沿逆时针（与回路 l 箭头一致）
for ang in np.linspace(0, 2 * np.pi, 12, endpoint=False):
    xo, yo = (R_out + 0.18) * np.cos(ang), (R_out + 0.18) * np.sin(ang)
    xi, yi = (R_in - 0.18) * np.cos(ang), (R_in - 0.18) * np.sin(ang)
    ax.add_patch(Circle((xo, yo), 0.075, fill=False, ec='k', lw=0.9))
    ax.plot([xo - 0.05, xo + 0.05], [yo - 0.05, yo + 0.05], color='k', lw=0.8)
    ax.plot([xo - 0.05, xo + 0.05], [yo + 0.05, yo - 0.05], color='k', lw=0.8)
    ax.add_patch(Circle((xi, yi), 0.075, fill=False, ec='k', lw=0.9))
    ax.add_patch(Circle((xi, yi), 0.02, fc='k'))
# 圆形安培回路 l（半径 r）
r = 1.5
ax.add_patch(Circle((0, 0), r, fill=False, ec=RED, ls='--', lw=1.6))
arrow(ax, (-r * np.cos(0.12), r * np.sin(0.12)), (-r, 0.02), color=RED, lw=1.6)
ax.text(-r - 0.32, 0.28, '$l$', fontsize=14, color=RED)
ax.plot(0, 0, 'k+', ms=8)
ax.text(0.07, -0.16, '$O$', fontsize=12)
arrow(ax, (r * np.cos(0.6), r * np.sin(0.6)), (0, 0), color='k', lw=1.2)
ax.text(0.62, 0.78, '$r$', fontsize=13)
ax.text(0.0, R_out + 0.42, '$I$', fontsize=13, ha='center')
ax.set_xlim(-2.5, 2.5); ax.set_ylim(-2.5, 2.7); ax.set_aspect('equal'); ax.axis('off')
fig.savefig(OUT / 'fig7_16_redraw.png', bbox_inches='tight'); plt.close(fig)

# ---------- 图 7-17 质谱仪原理图 ----------
fig, ax = plt.subplots(figsize=(6.0, 3.8), dpi=200)
# 离子源 + 加速电压
ax.add_patch(Rectangle((-2.9, -0.25), 0.5, 0.5, fill=False, ec='k', lw=1.4))
ax.text(-2.65, 0.55, '离子源 S', fontsize=11, ha='center')
ax.plot([-2.1, -2.1], [-0.6, 0.6], color='k', lw=2.0)
ax.plot([-1.7, -1.7], [-0.6, 0.6], color='k', lw=2.0)
ax.text(-2.1, 0.75, '+', fontsize=14, ha='center')
ax.text(-1.7, 0.75, '−', fontsize=14, ha='center')
ax.text(-1.9, -0.95, '加速电压 $U$', fontsize=11, ha='center')
arrow(ax, (-1.55, 0), (-2.35, 0), color=GRAY, lw=1.2)
# 磁场区（⊗ 向里）
ax.add_patch(Rectangle((-1.4, -1.9), 3.4, 2.5, fill=False, ec=GRAY, lw=1.2))
for gx in np.arange(-1.0, 1.9, 0.55):
    for gy in np.arange(-1.6, 0.45, 0.55):
        ax.plot([gx - 0.05, gx + 0.05], [gy - 0.05, gy + 0.05], color=GRAY, lw=0.7)
        ax.plot([gx - 0.05, gx + 0.05], [gy + 0.05, gy - 0.05], color=GRAY, lw=0.7)
ax.text(1.65, 0.28, '$B$', fontsize=14, ha='center')
# 入射直线 + 半圆径迹
arrow(ax, (-0.6, 0), (-1.38, 0), color=BLUE, lw=1.8)
ax.text(-1.05, 0.12, '$v$', fontsize=12, color=BLUE)
th = np.linspace(np.pi, 0, 100)  # 半圆：从 (-0.6,0) 向下绕到 (1.0,0)
cx, R = 0.2, 0.8
ax.plot(cx + R * np.cos(th), -R * np.sin(th), color=BLUE, lw=1.8)
arrow(ax, (cx - R * np.cos(0.25), -R * np.sin(0.25)),
      (cx - R * np.cos(0.02), -R * np.sin(0.02)), color=BLUE, lw=1.8)
arrow(ax, (cx, -R * 0.99), (cx, -0.05), color='k', lw=1.1)
ax.text(cx + 0.08, -0.55, '$R$', fontsize=13)
# 感光板
ax.add_patch(Rectangle((-1.2, -0.14), 0.42, 0.14, fc='0.7', ec='k', lw=1.0))
ax.add_patch(Rectangle((0.82, -0.14), 0.42, 0.14, fc='0.7', ec='k', lw=1.0))
ax.text(-1.0, -0.45, '感光板', fontsize=11, ha='center')
ax.set_xlim(-3.3, 2.3); ax.set_ylim(-2.1, 1.1); ax.set_aspect('equal'); ax.axis('off')
fig.savefig(OUT / 'fig7_17_redraw.png', bbox_inches='tight'); plt.close(fig)

# ---------- 图 7-18 霍耳效应 ----------
# 几何与教材一致：电流 I 沿薄片纵向，B 垂直于薄片宽面（⊗ 向里），
# 霍耳电压 U_H 出现在宽 h 的上下两侧之间，厚 b 为前后（垂直宽面）方向。
fig, ax = plt.subplots(figsize=(5.6, 3.6), dpi=200)
front = np.array([[-2.0, -0.7], [1.6, -0.7], [1.6, 0.7], [-2.0, 0.7]])
off = np.array([0.5, 0.42])
ax.add_patch(plt.Polygon(front, fill=False, ec='k', lw=1.5))
ax.add_patch(plt.Polygon(front + off, fill=False, ec='k', lw=1.2))
for p in front[[1, 2, 3]]:
    ax.plot([p[0], p[0] + off[0]], [p[1], p[1] + off[1]], color='k', lw=1.0)
# 磁场 B 垂直宽面向里（⊗）
for bx in np.linspace(-1.5, 1.2, 4):
    for by in (-0.35, 0.35):
        ax.plot([bx - 0.06, bx + 0.06], [by - 0.06, by + 0.06], color=GREEN, lw=1.0)
        ax.plot([bx - 0.06, bx + 0.06], [by + 0.06, by - 0.06], color=GREEN, lw=1.0)
ax.text(1.85, 1.35, '$B$（垂直宽面向里）', fontsize=11, color=GREEN)
# 电流 I 向右（正载流子漂移方向）
arrow(ax, (1.0, 0.0), (-1.3, 0.0), color=BLUE, lw=2.2)
ax.text(-0.1, 0.13, '$I$', fontsize=14, color=BLUE)
# 洛伦兹力把正载流子推向上侧：上侧面 +、下侧面 −
for fx in np.linspace(-1.5, 1.1, 4):
    ax.text(fx, 0.78, '+', fontsize=12, color=RED, ha='center')
    ax.text(fx, -0.92, '−', fontsize=13, color=RED, ha='center')
# U_H 跨宽 h（上下两侧之间）
arrow(ax, (2.0, 0.7), (2.0, -0.7), color=RED, lw=1.4, style='<->')
ax.text(2.15, 0.0, '$U_H$', fontsize=13, color=RED, va='center')
ax.text(-2.35, -0.85, '宽 $h$', fontsize=11, ha='center')
ax.text(2.3, 1.05, '厚 $b$', fontsize=11, ha='center')
ax.set_xlim(-2.9, 3.4); ax.set_ylim(-1.35, 1.75); ax.set_aspect('equal'); ax.axis('off')
fig.savefig(OUT / 'fig7_18_redraw.png', bbox_inches='tight'); plt.close(fig)

# ---------- 图 7-19 载流直导线与 B 成 θ 角（例 1 题图） ----------
fig, ax = plt.subplots(figsize=(5.2, 3.2), dpi=200)
for by in np.linspace(-1.2, 1.4, 5):
    arrow(ax, (2.6, by), (-2.6, by), color=GREEN, lw=1.2)
ax.text(2.72, 1.4, '$B$', fontsize=14, color=GREEN)
ang = np.deg2rad(50)
p0, p1 = np.array([-1.5, -0.9]), np.array([1.5, -0.9 + 3.0 * np.tan(ang)])
ax.plot([p0[0], p1[0]], [p0[1], p1[1]], color='k', lw=2.6)
arrow(ax, (0.45, p0[1] + 1.95 * np.tan(ang)), (-0.45, p0[1] + 1.05 * np.tan(ang)),
      color=BLUE, lw=2.0)
ax.text(-0.78, 0.45, '$I$', fontsize=14, color=BLUE)
ax.text(-0.35, -1.25, '$l$', fontsize=13)
# θ 角标
arc = np.linspace(0, ang, 40)
ax.plot(p0[0] + 0.85 * np.cos(arc), p0[1] + 0.85 * np.sin(arc), color=RED, lw=1.4)
ax.text(p0[0] + 1.05, p0[1] + 0.28, '$\\theta$', fontsize=13, color=RED)
ax.plot([p0[0], p0[0] + 1.6], [p0[1], p0[1]], color=GRAY, ls=':', lw=1.0)
# F 方向 ⊗（dl × B 向里）
ax.add_patch(Circle((1.9, -0.55), 0.16, fill=False, ec=RED, lw=1.4))
ax.plot([1.78, 2.02], [-0.67, -0.43], color=RED, lw=1.2)
ax.plot([1.78, 2.02], [-0.43, -0.67], color=RED, lw=1.2)
ax.text(2.16, -0.62, '$F$', fontsize=14, color=RED)
ax.set_xlim(-2.8, 3.0); ax.set_ylim(-1.55, 1.7); ax.set_aspect('equal'); ax.axis('off')
fig.savefig(OUT / 'fig7_19_redraw.png', bbox_inches='tight'); plt.close(fig)

# ---------- 图 7-20 两平行载流直导线间的安培力（例 2 题图） ----------
fig, ax = plt.subplots(figsize=(4.8, 3.6), dpi=200)
x1, x2 = -1.2, 1.2
for x, lab in [(x1, '$I_1$'), (x2, '$I_2$')]:
    ax.plot([x, x], [-1.5, 1.5], color='k', lw=2.4)
    arrow(ax, (x, 1.1), (x, 0.35), color=BLUE, lw=2.0)
    ax.text(x + 0.14, 0.7, lab, fontsize=14, color=BLUE)
# 间距 d
arrow(ax, (x2, -1.75), (x1, -1.75), color='k', lw=1.2, style='<->')
ax.text(0, -2.0, '$d$', fontsize=13, ha='center')
# B1 在导线 2 处 ⊗（I1 向上，右侧 B 向里）
ax.add_patch(Circle((x2, -0.5), 0.16, fill=False, ec=GREEN, lw=1.4))
ax.plot([x2 - 0.11, x2 + 0.11], [-0.61, -0.39], color=GREEN, lw=1.2)
ax.plot([x2 - 0.11, x2 + 0.11], [-0.39, -0.61], color=GREEN, lw=1.2)
ax.text(x2 + 0.28, -0.58, '$B_1$', fontsize=13, color=GREEN)
# 力：相互吸引
arrow(ax, (x1 + 0.55, -1.1), (x1, -1.1), color=RED, lw=2.0)
ax.text(x1 + 0.62, -1.2, '$F_1$', fontsize=13, color=RED)
arrow(ax, (x2 - 0.55, -1.1), (x2, -1.1), color=RED, lw=2.0)
ax.text(x2 - 1.0, -1.2, '$F_2$', fontsize=13, color=RED)
ax.text(0, 1.75, '同向电流相互吸引', fontsize=12, ha='center', color=GRAY)
ax.set_xlim(-2.4, 2.4); ax.set_ylim(-2.2, 2.0); ax.set_aspect('equal'); ax.axis('off')
fig.savefig(OUT / 'fig7_20_redraw.png', bbox_inches='tight'); plt.close(fig)

# ---------- 图 7-21 均匀磁场中的矩形载流线圈 ----------
fig, ax = plt.subplots(figsize=(5.8, 3.8), dpi=200)
for by in np.linspace(-1.5, 1.5, 5):
    arrow(ax, (3.0, by), (-3.0, by), color=GREEN, lw=1.0)
ax.text(3.1, 1.5, '$B$', fontsize=14, color=GREEN)
# 矩形线圈（斜置，法线 e_n 与 B 成 θ）
a, b = np.array([-1.7, -1.0]), np.array([-0.55, 0.75])
c, d = np.array([1.7, 1.0]), np.array([0.55, -0.75])
ax.add_patch(plt.Polygon([a, b, c, d], fill=False, ec='k', lw=1.8))
for p, t, dx, dy in [(a, 'a', -0.3, -0.05), (b, 'b', -0.3, 0.1), (c, 'c', 0.1, 0.1), (d, 'd', 0.12, -0.15)]:
    ax.text(p[0] + dx, p[1] + dy, t, fontsize=13)
arrow(ax, tuple((a + b) / 2 + [-0.02, 0.25]), tuple((a + b) / 2 + [-0.02, -0.25]),
      color=BLUE, lw=1.6)
ax.text(-1.45, 0.05, '$I$', fontsize=13, color=BLUE)
# 法线 e_n 与 θ
cen = (a + c) / 2
en = np.array([0.55, 1.55])
arrow(ax, cen + en, cen, color='k', lw=1.6)
ax.text(cen[0] + 0.65, cen[1] + 1.55, '$e_n$', fontsize=13)
ax.plot([cen[0], cen[0] + 1.5], [cen[1], cen[1] + 0.0], color=GRAY, ls=':', lw=1.0)
arc = np.linspace(0, np.arctan2(en[1], en[0]), 40)
ax.plot(cen[0] + 0.7 * np.cos(arc), cen[1] + 0.7 * np.sin(arc), color=RED, lw=1.3)
ax.text(cen[0] + 0.85, cen[1] + 0.42, '$\\theta$', fontsize=13, color=RED)
# 力偶 F_ab 向上、F_cd 向下
arrow(ax, (b[0] - 0.02, b[1] + 0.75), (b[0] - 0.02, b[1] + 0.05), color=RED, lw=1.8)
ax.text(b[0] - 0.75, b[1] + 0.5, '$F_{ab}$', fontsize=13, color=RED)
arrow(ax, (d[0] + 0.02, d[1] - 0.75), (d[0] + 0.02, d[1] - 0.05), color=RED, lw=1.8)
ax.text(d[0] + 0.25, d[1] - 0.65, '$F_{cd}$', fontsize=13, color=RED)
ax.text(-2.85, -1.85, '$ab = cd = l_1$，$bc = da = l_2$', fontsize=11, color=GRAY)
ax.set_xlim(-3.2, 3.3); ax.set_ylim(-2.1, 2.0); ax.set_aspect('equal'); ax.axis('off')
fig.savefig(OUT / 'fig7_21_redraw.png', bbox_inches='tight'); plt.close(fig)

print('重绘完成：7 张 → %s' % OUT)
for p in sorted(OUT.glob('fig7_*_redraw.png')):
    print('  ', p.name, p.stat().st_size)
