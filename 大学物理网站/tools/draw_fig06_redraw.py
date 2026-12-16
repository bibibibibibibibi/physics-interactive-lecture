#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""draw_fig06_redraw.py — 第 6 章程序化重绘图件（目检登记后定稿）

重绘清单（原因见 docs/章节建设注意事项.md 与 figure-audit-ch06.json）：
  fig6_11c_redraw  图 6-11(c) 原图 +/− 竖排但 E、r₀ 水平，方向不一致
  fig6_11d_redraw  图 6-11(d) 原图偶极子水平而极化电荷画在上下面，方位矛盾
  fig6_12b_redraw  图 6-12(b) 原图只有电场箭头、分子偶极子缺失
  fig6_12c_redraw  图 6-12(c) 同上
  fig6_12d_redraw  图 6-12(d) 原图缺负极化电荷、电场方向未标
  fig6_14_redraw   图 6-14 原图 E′（极化电荷场）与 E₀ 同向，物理错误（应反向）
  fig6_18_redraw   图 6-18 原图槽为「例2」图标垃圾图，平板电容器图缺失
  fig6_28_redraw   图 6-28 原图槽错放成平板电容器能量密度推导图，例1题图缺失
  fig6_30a/b_redraw 图 6-30 原图充电 q-t 曲线过冲渐近线、i-t 曲线缺失
  fig6_32a/b_redraw 图 6-32 原图放电 q-t 曲线下穿出轴、i-t 曲线缺失
  fig6_33_redraw   图 6-33 原图槽错放成静电除尘草图，范德格拉夫起电机图缺失
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(sys.executable).parent.parent.parent))
import numpy as np
import matplotlib.pyplot as plt
from matplotlib.patches import Rectangle, Circle, FancyArrowPatch
from daimon_runtime import setup_plot

setup_plot()
OUT = Path(__file__).resolve().parent.parent / 'assets/images/ch06'
OUT.mkdir(parents=True, exist_ok=True)
BLUE, RED, GREEN, GRAY = '#1f5c99', '#b03030', '#1a7a1a', '0.35'


def dipole(ax, x, y, ang, s=0.16, color=BLUE):
    """在 (x,y) 处画一个电偶极子：− 端小圈、+ 端实心点，p 箭头由 − 指 +，指向 ang(弧度)。"""
    dx, dy = np.cos(ang) * s, np.sin(ang) * s
    ax.add_patch(Circle((x - dx, y - dy), 0.045, fill=False, ec=color, lw=1.4, zorder=5))
    ax.text(x - dx, y - dy, '−', color=color, ha='center', va='center', fontsize=9, zorder=6)
    ax.add_patch(Circle((x + dx, y + dy), 0.045, fill=False, ec=color, lw=1.4, zorder=5))
    ax.text(x + dx, y + dy, '+', color=color, ha='center', va='center', fontsize=8, zorder=6)
    ax.annotate('', xy=(x + dx * 1.6, y + dy * 1.6), xytext=(x - dx * 1.6, y - dy * 1.6),
                arrowprops=dict(arrowstyle='->', color=color, lw=1.2))


# ---------- 图 6-11(c) 无极分子：− + 水平位移 r₀，p 与 E 同向 ----------
fig, ax = plt.subplots(figsize=(3.6, 3.0), dpi=200)
ax.add_patch(Circle((0, 0), 1.0, fill=False, ec=GRAY, ls='--', lw=1.2))
ax.text(-0.28, 0, '−', fontsize=15, ha='center', va='center')
ax.text(0.30, 0, '+', fontsize=13, ha='center', va='center', color=RED)
ax.annotate('', xy=(0.24, 0.22), xytext=(-0.22, 0.22),
            arrowprops=dict(arrowstyle='->', color='k', lw=1.4))
ax.text(0.02, 0.36, '$r_0$', fontsize=12, ha='center')
ax.annotate('', xy=(1.55, -0.45), xytext=(0.55, -0.45),
            arrowprops=dict(arrowstyle='->', color=BLUE, lw=1.8))
ax.text(1.62, -0.45, '$E$', fontsize=13, color=BLUE, va='center')
ax.annotate('', xy=(0.62, -0.85), xytext=(-0.5, -0.85),
            arrowprops=dict(arrowstyle='->', color=BLUE, lw=1.8))
ax.text(0.06, -1.12, '$p = q r_0$（诱导电偶极矩）', fontsize=11, ha='center', color=BLUE)
ax.set_xlim(-1.5, 2.1); ax.set_ylim(-1.45, 1.3); ax.set_aspect('equal'); ax.axis('off')
fig.savefig(OUT / 'fig6_11c_redraw.png', bbox_inches='tight'); plt.close(fig)

# ---------- 图 6-11(d) 无极分子介质：E 向右，左右端面 −σ′/+σ′ ----------
fig, ax = plt.subplots(figsize=(5.2, 2.6), dpi=200)
ax.add_patch(Rectangle((1.0, -0.8), 3.6, 1.6, facecolor='#eef4fb', ec='k', lw=1.4))
ax.text(2.8, 0.95, '电介质', fontsize=11, ha='center')
for yy in (-0.4, 0.0, 0.4):
    for xx in (1.7, 2.5, 3.3, 4.1):
        ax.annotate('', xy=(xx + 0.28, yy), xytext=(xx - 0.28, yy),
                    arrowprops=dict(arrowstyle='->', color=BLUE, lw=1.2))
for yy in np.linspace(-0.55, 0.55, 5):
    ax.text(1.16, yy, '−', fontsize=12, color=RED, ha='center', va='center')
    ax.text(4.44, yy, '+', fontsize=11, color=RED, ha='center', va='center')
ax.text(0.82, 0, "$-\\sigma'$", fontsize=12, color=RED, ha='center', va='center', rotation=90)
ax.text(4.78, 0, "$+\\sigma'$", fontsize=12, color=RED, ha='center', va='center', rotation=90)
ax.annotate('', xy=(6.0, 0), xytext=(5.0, 0), arrowprops=dict(arrowstyle='->', color=BLUE, lw=1.8))
ax.text(6.08, 0, '$E$', fontsize=13, color=BLUE, va='center')
ax.set_xlim(0.2, 6.6); ax.set_ylim(-1.3, 1.35); ax.set_aspect('equal'); ax.axis('off')
fig.savefig(OUT / 'fig6_11d_redraw.png', bbox_inches='tight'); plt.close(fig)

# ---------- 图 6-12(b) 有极分子在外电场中受力矩 ----------
fig, ax = plt.subplots(figsize=(5.0, 2.4), dpi=200)
for yy in (0.75, 0.35, -0.05):
    ax.annotate('', xy=(4.6, yy), xytext=(0.2, yy),
                arrowprops=dict(arrowstyle='->', color=GRAY, lw=1.1))
ax.text(4.7, 0.35, '$E$', fontsize=13, color='k', va='center')
np.random.seed(7)
for xx in (0.9, 2.0, 3.1, 4.0):
    dipole(ax, xx, -0.55, np.random.uniform(-1.2, 1.2))
ax.text(2.4, -1.15, '各电偶极子受外力矩 $M = pE\\sin\\theta$，转向外场方向',
        fontsize=10.5, ha='center')
ax.set_xlim(0, 5.2); ax.set_ylim(-1.45, 1.1); ax.set_aspect('equal'); ax.axis('off')
fig.savefig(OUT / 'fig6_12b_redraw.png', bbox_inches='tight'); plt.close(fig)

# ---------- 图 6-12(c) 有极分子趋于沿外场方向排列 ----------
fig, ax = plt.subplots(figsize=(5.0, 2.4), dpi=200)
for yy in (0.75, 0.35, -0.05):
    ax.annotate('', xy=(4.6, yy), xytext=(0.2, yy),
                arrowprops=dict(arrowstyle='->', color=GRAY, lw=1.1))
ax.text(4.7, 0.35, '$E$', fontsize=13, color='k', va='center')
for xx in (0.9, 1.9, 2.9, 3.9):
    dipole(ax, xx, -0.55, np.random.uniform(-0.25, 0.25))
ax.text(2.4, -1.15, '电偶极矩大体沿外场方向排列（热运动使排列不十分整齐）',
        fontsize=10.5, ha='center')
ax.set_xlim(0, 5.2); ax.set_ylim(-1.45, 1.1); ax.set_aspect('equal'); ax.axis('off')
fig.savefig(OUT / 'fig6_12c_redraw.png', bbox_inches='tight'); plt.close(fig)

# ---------- 图 6-12(d) 有极分子介质表面出现极化电荷 ----------
fig, ax = plt.subplots(figsize=(5.2, 2.6), dpi=200)
ax.add_patch(Rectangle((1.0, -0.8), 3.6, 1.6, facecolor='#eef4fb', ec='k', lw=1.4))
ax.text(2.8, 0.95, '电介质', fontsize=11, ha='center')
for yy in (-0.4, 0.4):
    for xx in (1.7, 2.6, 3.5):
        dipole(ax, xx, yy, 0.0, s=0.13)
for yy in np.linspace(-0.55, 0.55, 5):
    ax.text(1.16, yy, '−', fontsize=12, color=RED, ha='center', va='center')
    ax.text(4.44, yy, '+', fontsize=11, color=RED, ha='center', va='center')
ax.text(0.82, 0, "$-\\sigma'$", fontsize=12, color=RED, ha='center', va='center', rotation=90)
ax.text(4.78, 0, "$+\\sigma'$", fontsize=12, color=RED, ha='center', va='center', rotation=90)
ax.annotate('', xy=(6.0, 0), xytext=(5.0, 0), arrowprops=dict(arrowstyle='->', color=BLUE, lw=1.8))
ax.text(6.08, 0, '$E$', fontsize=13, color=BLUE, va='center')
ax.set_xlim(0.2, 6.6); ax.set_ylim(-1.3, 1.35); ax.set_aspect('equal'); ax.axis('off')
fig.savefig(OUT / 'fig6_12d_redraw.png', bbox_inches='tight'); plt.close(fig)

# ---------- 图 6-14 介质中场叠加：E₀↓，E′↑（反向），E = E₀ + E′ ↓（较小）----------
fig, ax = plt.subplots(figsize=(5.4, 3.4), dpi=200)
ax.plot([0.3, 5.3], [1.5, 1.5], 'k', lw=2.2)          # 上极板
ax.plot([0.3, 5.3], [-1.5, -1.5], 'k', lw=2.2)        # 下极板
ax.text(0.1, 1.62, '$+\\sigma_0$', fontsize=12, ha='left')
ax.text(0.1, -1.78, '$-\\sigma_0$', fontsize=12, ha='left')
ax.add_patch(Rectangle((0.6, -1.15), 4.4, 2.3, facecolor='#eef4fb', ec='none'))
ax.text(4.65, 0, '$\\varepsilon_r$', fontsize=12, va='center')
xs = np.linspace(1.2, 4.2, 7)
ax.plot([0.6, 5.0], [1.15, 1.15], 'k--', lw=1.0)      # 介质上表面
ax.plot([0.6, 5.0], [-1.15, -1.15], 'k--', lw=1.0)    # 介质下表面
for x in xs:
    ax.text(x, 1.30, '−', fontsize=11, color=RED, ha='center', va='center')
    ax.text(x, -1.30, '+', fontsize=10, color=RED, ha='center', va='center')
ax.text(5.1, 1.28, "$-\\sigma'$", fontsize=12, color=RED, ha='left')
ax.text(5.1, -1.32, "$+\\sigma'$", fontsize=12, color=RED, ha='left')
# E0 向下（长）、E′ 向上（短）、E 向下（中）
ax.annotate('', xy=(2.0, -0.9), xytext=(2.0, 0.9),
            arrowprops=dict(arrowstyle='->', color=BLUE, lw=1.8))
ax.text(1.88, 0, '$E_0$', fontsize=13, color=BLUE, ha='right', va='center')
ax.annotate('', xy=(3.0, 0.55), xytext=(3.0, -0.55),
            arrowprops=dict(arrowstyle='->', color=RED, lw=1.8))
ax.text(3.12, 0, "$E'$", fontsize=13, color=RED, ha='left', va='center')
ax.annotate('', xy=(4.0, -0.7), xytext=(4.0, 0.7),
            arrowprops=dict(arrowstyle='->', color=GREEN, lw=1.8))
ax.text(4.12, 0, '$E$', fontsize=13, color=GREEN, ha='left', va='center')
ax.text(2.8, -2.05, '$E = E_0 - E\' = E_0/\\varepsilon_r$', fontsize=12, ha='center')
ax.set_xlim(0, 6.4); ax.set_ylim(-2.3, 2.0); ax.set_aspect('equal'); ax.axis('off')
fig.savefig(OUT / 'fig6_14_redraw.png', bbox_inches='tight'); plt.close(fig)

# ---------- 图 6-18 平行平板电容器（例 1 题图）----------
fig, ax = plt.subplots(figsize=(4.6, 3.0), dpi=200)
ax.plot([0.4, 3.4], [1.1, 1.1], 'k', lw=2.6)
ax.plot([0.4, 3.4], [-1.1, -1.1], 'k', lw=2.6)
ax.text(0.25, 1.25, 'A（$+Q$）', fontsize=12, ha='left')
ax.text(0.25, -1.45, 'B（$-Q$）', fontsize=12, ha='left')
ax.add_patch(Rectangle((0.4, -1.1), 3.0, 2.2, facecolor='#eef4fb', ec='none'))
ax.text(1.0, 0, '$\\varepsilon_r$', fontsize=12, va='center')
for xx in (1.8, 2.4, 3.0):
    ax.annotate('', xy=(xx, -0.75), xytext=(xx, 0.75),
                arrowprops=dict(arrowstyle='->', color=BLUE, lw=1.4))
ax.text(3.15, 0, '$E$', fontsize=13, color=BLUE, va='center')
ax.annotate('', xy=(3.75, -1.1), xytext=(3.75, 1.1),
            arrowprops=dict(arrowstyle='<->', color='k', lw=1.2))
ax.text(3.88, 0, '$d$', fontsize=13, va='center')
ax.text(1.9, -1.62, '极板面积 $S$', fontsize=11, ha='center')
ax.set_xlim(0, 4.5); ax.set_ylim(-1.9, 1.7); ax.set_aspect('equal'); ax.axis('off')
fig.savefig(OUT / 'fig6_18_redraw.png', bbox_inches='tight'); plt.close(fig)

# ---------- 图 6-28 球形电容器储能（例 1 题图）----------
fig, ax = plt.subplots(figsize=(3.6, 3.4), dpi=200)
ax.add_patch(Circle((0, 0), 1.5, fill=False, ec='k', lw=1.8))
ax.add_patch(Circle((0, 0), 0.75, fill=False, ec='k', lw=1.8))
ax.add_patch(Circle((0, 0), 1.12, facecolor='#eef4fb', ec='none', zorder=0))
ax.add_patch(Circle((0, 0), 0.75, facecolor='white', ec='none', zorder=1))
ax.add_patch(Circle((0, 0), 0.75, fill=False, ec='k', lw=1.8, zorder=2))
ax.add_patch(Circle((0, 0), 1.5, fill=False, ec='k', lw=1.8, zorder=2))
ax.plot(0, 0, '.', color=RED, ms=6)
ax.text(0.08, -0.1, 'O', fontsize=12, color=RED)
ax.annotate('', xy=(0.53, 0.53), xytext=(0, 0),
            arrowprops=dict(arrowstyle='->', color='k', lw=1.2))
ax.text(0.16, 0.33, '$R_1$', fontsize=12)
ax.annotate('', xy=(1.06, 1.06), xytext=(0, 0),
            arrowprops=dict(arrowstyle='->', color='k', lw=1.2))
ax.text(0.62, 0.88, '$R_2$', fontsize=12)
ax.text(-1.12, 0.05, '$\\varepsilon$', fontsize=13, ha='center')
ax.text(0, 1.72, '$+Q$（内球壳）', fontsize=11, ha='center')
ax.text(0, -1.85, '$-Q$（外球壳）', fontsize=11, ha='center')
for ang in np.linspace(0, 2 * np.pi, 8, endpoint=False):
    ax.annotate('', xy=(1.32 * np.cos(ang), 1.32 * np.sin(ang)),
                xytext=(0.92 * np.cos(ang), 0.92 * np.sin(ang)),
                arrowprops=dict(arrowstyle='->', color=BLUE, lw=1.1), zorder=3)
ax.set_xlim(-1.9, 1.9); ax.set_ylim(-2.05, 1.95); ax.set_aspect('equal'); ax.axis('off')
fig.savefig(OUT / 'fig6_28_redraw.png', bbox_inches='tight'); plt.close(fig)

# ---------- 图 6-30 / 6-32 RC 充放电曲线 ----------
tau = 1.0
t = np.linspace(0, 5, 400)

def rc_axes(ylabel, formula):
    fig, ax = plt.subplots(figsize=(4.4, 3.0), dpi=200)
    ax.set_xlabel('$t$', fontsize=12)
    ax.set_ylabel(ylabel, fontsize=12, rotation=0, labelpad=14)
    ax.set_xlim(0, 5.2); ax.set_ylim(0, 1.15)
    ax.set_xticks([tau]); ax.set_xticklabels(['$\\tau$'], fontsize=12)
    ax.set_yticks([])
    for s in ('top', 'right'):
        ax.spines[s].set_visible(False)
    ax.text(3.2, 0.52, formula, fontsize=12)
    return fig, ax

# 6-30(a) 充电 q-t
fig, ax = rc_axes('$q$', '$q = q_0(1 - \\mathrm{e}^{-t/\\tau})$')
q = 1 - np.exp(-t / tau)
ax.plot(t, q, color=BLUE, lw=2)
ax.axhline(1, color=GRAY, ls='--', lw=1)
ax.text(4.95, 1.04, '$q_0 = C\\mathcal{E}$', fontsize=11, ha='right')
ax.plot([tau], [1 - np.exp(-1)], 'o', color=RED, ms=5)
ax.plot([tau, tau], [0, 1 - np.exp(-1)], color=RED, ls=':', lw=1)
ax.plot([0, tau], [1 - np.exp(-1), 1 - np.exp(-1)], color=RED, ls=':', lw=1)
ax.text(1.08, 0.60, '$0.63\\,q_0$', fontsize=10.5, color=RED)
fig.savefig(OUT / 'fig6_30a_redraw.png', bbox_inches='tight'); plt.close(fig)

# 6-30(b) 充电 i-t
fig, ax = rc_axes('$I$', '$I = I_0\\,\\mathrm{e}^{-t/\\tau}$')
i = np.exp(-t / tau)
ax.plot(t, i, color=BLUE, lw=2)
ax.plot([0], [1], 'o', color=RED, ms=5)
ax.text(0.12, 1.02, '$I_0 = \\mathcal{E}/R$', fontsize=11)
ax.plot([tau], [np.exp(-1)], 'o', color=RED, ms=5)
ax.plot([tau, tau], [0, np.exp(-1)], color=RED, ls=':', lw=1)
ax.plot([0, tau], [np.exp(-1), np.exp(-1)], color=RED, ls=':', lw=1)
ax.text(1.08, 0.34, '$0.37\\,I_0$', fontsize=10.5, color=RED)
fig.savefig(OUT / 'fig6_30b_redraw.png', bbox_inches='tight'); plt.close(fig)

# 6-32(a) 放电 q-t
fig, ax = rc_axes('$q$', '$q = q_0\\,\\mathrm{e}^{-t/\\tau}$')
ax.plot(t, np.exp(-t / tau), color=BLUE, lw=2)
ax.plot([0], [1], 'o', color=RED, ms=5)
ax.text(0.12, 1.02, '$q_0$', fontsize=11)
ax.plot([tau], [np.exp(-1)], 'o', color=RED, ms=5)
ax.plot([tau, tau], [0, np.exp(-1)], color=RED, ls=':', lw=1)
ax.plot([0, tau], [np.exp(-1), np.exp(-1)], color=RED, ls=':', lw=1)
ax.text(1.08, 0.34, '$q_0/\\mathrm{e} \\approx 0.37\\,q_0$', fontsize=10.5, color=RED)
fig.savefig(OUT / 'fig6_32a_redraw.png', bbox_inches='tight'); plt.close(fig)

# 6-32(b) 放电 i-t（电流反向，取大小）
fig, ax = rc_axes('$|I|$', '$|I| = I_0\\,\\mathrm{e}^{-t/\\tau}$（方向与充电相反）')
ax.plot(t, np.exp(-t / tau), color=BLUE, lw=2)
ax.plot([0], [1], 'o', color=RED, ms=5)
ax.text(0.12, 1.02, '$I_0 = U_0/R$', fontsize=11)
ax.plot([tau], [np.exp(-1)], 'o', color=RED, ms=5)
ax.plot([tau, tau], [0, np.exp(-1)], color=RED, ls=':', lw=1)
fig.savefig(OUT / 'fig6_32b_redraw.png', bbox_inches='tight'); plt.close(fig)

# ---------- 图 6-33 范德格拉夫静电起电机原理图 ----------
fig, ax = plt.subplots(figsize=(4.2, 5.4), dpi=200)
# 金属球壳 A
ax.add_patch(Circle((2.1, 4.3), 1.25, fill=False, ec='k', lw=2.2))
ax.text(2.1, 5.75, 'A（金属球壳，高压电极）', fontsize=11, ha='center')
for ang in np.linspace(0, 2 * np.pi, 14, endpoint=False):
    ax.text(2.1 + 1.38 * np.cos(ang), 4.3 + 1.38 * np.sin(ang), '+',
            fontsize=8, color=RED, ha='center', va='center')
# 绝缘支柱 C
ax.add_patch(Rectangle((1.5, 0.6), 1.2, 2.55, fill=False, ec='k', lw=1.8))
ax.text(0.95, 1.9, 'C', fontsize=12, ha='center')
ax.text(0.35, 1.9, '（绝缘支柱）', fontsize=10, ha='left', va='center')
# 输电带 B（两条竖线 + 上转轴 D 下转轴 D'）
ax.plot([1.95, 1.95], [0.95, 3.55], 'k', lw=2.2)
ax.plot([2.25, 2.25], [0.95, 3.55], 'k', lw=2.2)
ax.add_patch(Circle((2.1, 3.65), 0.16, fill=False, ec='k', lw=1.6))
ax.text(2.42, 3.65, 'D', fontsize=12, va='center')
ax.add_patch(Circle((2.1, 0.85), 0.16, fill=False, ec='k', lw=1.6))
ax.text(2.42, 0.85, "D'", fontsize=12, va='center')
ax.text(1.6, 2.3, 'B', fontsize=12, ha='center')
for yy in (1.4, 2.0, 2.6, 3.2):
    ax.text(1.83, yy, '+', fontsize=9, color=RED, ha='center')
    ax.annotate('', xy=(1.72, yy + 0.18), xytext=(1.72, yy - 0.12),
                arrowprops=dict(arrowstyle='->', color=RED, lw=0.9))
# 喷电针尖 E（底部左侧，接高压电源正极）
ax.plot([1.15, 1.75], [1.3, 1.3], 'k', lw=1.4)
for xx in (1.2, 1.35, 1.5, 1.65):
    ax.plot([xx, xx + 0.05], [1.3, 1.44], 'k', lw=1.2)
ax.text(0.55, 1.42, 'E（喷电针尖）', fontsize=10, ha='left')
ax.plot([0.95, 1.15], [1.3, 1.3], 'k', lw=1.4)
ax.add_patch(Circle((0.8, 1.3), 0.14, fill=False, ec='k', lw=1.4))
ax.text(0.8, 1.3, '+', fontsize=9, ha='center', va='center')
ax.text(0.45, 1.02, '直流高压电源', fontsize=9, ha='left')
ax.plot([0.8, 0.8], [0.55, 1.16], 'k', lw=1.2)
ax.plot([0.62, 0.98], [0.55, 0.55], 'k', lw=1.6)
# 刮电针尖 F（球壳内上方右侧）
ax.plot([2.45, 3.05], [3.5, 3.5], 'k', lw=1.4)
for xx in (2.5, 2.65, 2.8, 2.95):
    ax.plot([xx, xx - 0.05], [3.5, 3.64], 'k', lw=1.2)
ax.text(3.15, 3.55, 'F（刮电针尖）', fontsize=10, ha='left')
ax.plot([3.05, 3.05], [3.5, 4.15], 'k', lw=1.2)
ax.text(3.12, 4.0, '接球壳', fontsize=9, ha='left')
ax.set_xlim(0.2, 4.6); ax.set_ylim(0.3, 6.1); ax.set_aspect('equal'); ax.axis('off')
fig.savefig(OUT / 'fig6_33_redraw.png', bbox_inches='tight'); plt.close(fig)

# 清理弃用的 fig6_16 重绘（已改用 OCR 中的真实扫描图）
p16 = OUT / 'fig6_16_redraw.png'
if p16.exists():
    p16.unlink()
    print('已删除弃用的 fig6_16_redraw.png')
print('第 6 章重绘图件全部生成完毕 →', OUT)
