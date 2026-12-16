#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""draw_fig4_redraws.py — 第 4 章补绘图（OCR 缺图/错图的确定性重绘）

补绘清单（依据题面与正文引用，内容为确定性几何示意，不含存疑信息）：
  fig4_16_drawn.png  图 4-16 平行轴定理（OCR 仅提取到公式位图，已撤）
  fig4_19_drawn.png  图 4-19 细杆绕下端铰链 O 由竖直位置倒下（4-2 例4，OCR 未提取）
  fig4_22_drawn.png  图 4-22 登月飞船变轨：A 点沿位矢方向喷气，椭圆转移至 B，OA⊥OB（4-3 例2，OCR 未提取）
  fig4_26_drawn.png  图 4-26 小虫爬杆：水平细杆绕中心 O 转动，小虫 v0 落在距 O 为 l/4 处（4-3 例3，OCR 错置他章悬杆图）
  fig4_27_drawn.png  图 4-27 跷板演员：板中点 C 支撑，M 自高 h 处落向 A 端，N 在 B 端（4-3 例4，OCR 错置同上）
  fig4_35_drawn.png  图 4-35 流线的画法：流线上流体微元的速度沿切线方向（OCR 未提取对应图）
"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(sys.executable).parent.parent.parent))
from daimon_runtime import setup_plot
setup_plot()

import numpy as np
import matplotlib.pyplot as plt
import matplotlib.patches as mp

ROOT = Path(__file__).resolve().parent.parent
OUTDIR = ROOT / 'assets/images/ch04'
OUTDIR.mkdir(parents=True, exist_ok=True)

C_BLUE = '#1D4ED8'
C_RED = '#DC2626'
C_GRAY = '#64748B'
C_NOTE = '#94A3B8'
C_FILL = '#DBEAFE'


def new_ax(w, h, xlim, ylim):
    fig, ax = plt.subplots(figsize=(w, h), dpi=160)
    ax.set_xlim(*xlim); ax.set_ylim(*ylim); ax.axis('off')
    return fig, ax


def arrow(ax, x0, y0, x1, y1, color=C_BLUE, lw=2.2):
    ax.annotate('', xy=(x1, y1), xytext=(x0, y0),
                arrowprops=dict(arrowstyle='-|>', lw=lw, color=color))


def note(ax, x, y, text):
    ax.text(x, y, text, ha='center', fontsize=9, color=C_NOTE)


# ---------------------------------------------------------------- 图 4-16 平行轴定理
def fig4_16():
    fig, ax = new_ax(6.0, 4.2, (0, 12), (0, 8.4))
    # 刚体截面（任意形状）
    th = np.linspace(0, 2 * np.pi, 200)
    bx, by = 6 + 3.6 * np.cos(th) * (1 + 0.25 * np.sin(2 * th)), 4.2 + 2.6 * np.sin(th)
    ax.fill(bx, by, facecolor='#F1F5F9', edgecolor=C_GRAY, lw=1.6)
    # 质心轴 z_C 与平行轴 z（均垂直纸面）
    ax.plot(5.2, 4.4, 'o', ms=7, color=C_BLUE)
    ax.text(4.75, 4.75, '$C$', fontsize=14, color=C_BLUE)
    ax.text(4.2, 3.9, '$z_C$ 轴（过质心，⊥纸面）', fontsize=10.5, color=C_BLUE)
    ax.plot(8.6, 3.4, 'o', ms=7, color=C_RED)
    ax.text(8.85, 3.6, '$O$', fontsize=14, color=C_RED)
    ax.text(9.0, 2.9, '$z$ 轴', fontsize=10.5, color=C_RED)
    # 轴距 d
    ax.plot([5.2, 8.6], [4.4, 3.4], ls='--', lw=1.6, color=C_GRAY)
    ax.text(6.7, 4.35, '$d$', fontsize=14, color='#334155')
    # 质元 Δm_i 与两位矢
    ax.plot(7.6, 6.3, 'o', ms=6, color='#B45309')
    ax.text(7.85, 6.55, '$\\Delta m_i$', fontsize=12, color='#B45309')
    ax.plot([5.2, 7.6], [4.4, 6.3], ls='-', lw=1.4, color=C_BLUE)
    ax.text(5.9, 5.6, '$r_{Ci}$', fontsize=11, color=C_BLUE)
    ax.plot([8.6, 7.6], [3.4, 6.3], ls='-', lw=1.4, color=C_RED)
    ax.text(8.35, 4.9, '$r_i$', fontsize=11, color=C_RED)
    ax.text(6, 0.5, '图 4-16  平行轴定理：$J = J_C + md^{2}$（$z$ 轴与过质心的 $z_C$ 轴平行）',
            ha='center', fontsize=11, color='#334155')
    note(ax, 6, 0.05, 'OCR 此处仅提取到公式位图，已撤；本图按正文 4-2 节平行轴定理表述补绘')
    fig.savefig(OUTDIR / 'fig4_16_drawn.png', bbox_inches='tight', facecolor='white')
    plt.close(fig)


# ---------------------------------------------------------------- 图 4-19 细杆绕铰链倒下
def fig4_19():
    fig, ax = new_ax(5.6, 4.8, (0, 11), (-1.6, 9))
    ox, oy = 2.2, 1.2
    L = 6.4
    th = np.deg2rad(52)  # 与竖直方向夹角
    # 初始竖直位置（虚线）
    ax.plot([ox, ox], [oy, oy + L], ls='--', lw=2, color=C_GRAY)
    ax.text(ox - 0.35, oy + L + 0.25, '初始竖直位置', fontsize=10, color=C_GRAY)
    # 转过 θ 角后的杆（实线）
    ex, ey = ox + L * np.sin(th), oy + L * np.cos(th)
    ax.plot([ox, ex], [oy, ey], lw=5, color=C_BLUE, solid_capstyle='round')
    # 质心 C 与重力
    cx, cy = ox + 0.5 * L * np.sin(th), oy + 0.5 * L * np.cos(th)
    ax.plot(cx, cy, 'o', ms=7, color=C_RED)
    ax.text(cx + 0.3, cy + 0.3, '$C$（质心）', fontsize=11.5, color=C_RED)
    arrow(ax, cx, cy, cx, cy - 1.9, C_RED, 2.4)
    ax.text(cx + 0.18, cy - 1.9, '$m\\mathbf{g}$', fontsize=13, color=C_RED)
    # 铰链 O
    ax.plot(ox, oy, 'o', ms=8, color='#334155')
    ax.text(ox - 0.55, oy - 0.35, '$O$（铰链）', fontsize=11.5, color='#334155')
    # 地面
    ax.plot([0.4, 10.4], [oy - 0.55, oy - 0.55], lw=2, color='#334155')
    for gx in np.arange(0.7, 10.3, 0.55):
        ax.plot([gx, gx - 0.3], [oy - 0.55, oy - 0.95], lw=0.9, color=C_GRAY)
    # 杆长 l
    mx, my = (ox + ex) / 2, (oy + ey) / 2
    ax.text(mx + 0.35, my + 0.9, '$l$', fontsize=14, color=C_BLUE)
    # 角 θ
    arc = mp.Arc((ox, oy), 4.6, 4.6, angle=0, theta1=90 - np.rad2deg(th), theta2=90,
                 lw=1.8, color='#B45309')
    ax.add_patch(arc)
    ax.text(ox + 1.15, oy + 2.6, '$\\theta$', fontsize=14, color='#B45309')
    ax.text(5.5, -0.75, '图 4-19  细杆绕下端铰链 $O$ 由竖直位置倒下（4-2 节 例4）',
            ha='center', fontsize=11, color='#334155')
    note(ax, 5.5, -1.25, 'OCR 未提取此图，本站按例4题面补绘')
    fig.savefig(OUTDIR / 'fig4_19_drawn.png', bbox_inches='tight', facecolor='white')
    plt.close(fig)


# ---------------------------------------------------------------- 图 4-22 登月飞船变轨
def fig4_22():
    fig, ax = new_ax(6.2, 5.0, (-6.2, 6.6), (-5.6, 6.2))
    # 月球
    ax.add_patch(mp.Circle((0, 0), 1.5, facecolor='#E2E8F0', edgecolor=C_GRAY, lw=1.6))
    ax.text(0, 0, '月球', ha='center', va='center', fontsize=11, color='#334155')
    ax.plot(0, 0, 'o', ms=3, color='#334155')
    ax.text(0.15, -0.55, '$O$', fontsize=12, color='#334155')
    # 原圆轨道（半径 R+h，取 3.4）
    r0 = 3.4
    th = np.linspace(0, 2 * np.pi, 300)
    ax.plot(r0 * np.cos(th), r0 * np.sin(th), ls='--', lw=1.6, color=C_GRAY)
    ax.text(-3.75, 2.2, '原圆轨道\n（高 $h$）', fontsize=10, color=C_GRAY)
    # 转移椭圆：A(r0,0) → B(0,-? )，OA⊥OB；取 B 在 (0,-r0) 方向、椭圆过 A、B
    A = np.array([r0, 0.0]); B = np.array([0.0, -2.6])
    # 椭圆：中心在 AB 中点方向简化处理——用参数椭圆 c + a cos t·e1 + b sin t·e2
    cen = (A + B) / 2
    e1 = (A - B) / np.linalg.norm(A - B)
    e2 = np.array([-e1[1], e1[0]])
    a = np.linalg.norm(A - B) / 2
    b = 2.1
    t = np.linspace(0, 2 * np.pi, 400)
    pts = cen[:, None] + a * np.cos(t) * e1[:, None] + b * np.sin(t) * e2[:, None]
    # 只画远离月球一侧的半弧（经过外侧）
    ax.plot(pts[0], pts[1], lw=2.2, color=C_BLUE)
    ax.text(4.35, -2.9, '转移椭圆轨道', fontsize=10.5, color=C_BLUE)
    # A、B 点
    ax.plot(*A, 'o', ms=7, color=C_RED); ax.text(A[0] + 0.28, A[1] + 0.28, '$A$', fontsize=14, color=C_RED)
    ax.plot(*B, 'o', ms=7, color=C_RED); ax.text(B[0] + 0.28, B[1] - 0.05, '$B$', fontsize=14, color=C_RED)
    # OA、OB
    ax.plot([0, A[0]], [0, A[1]], lw=1.2, color=C_GRAY)
    ax.plot([0, B[0]], [0, B[1]], lw=1.2, color=C_GRAY)
    ax.text(1.7, 0.22, '$R+h$', fontsize=10.5, color=C_GRAY)
    ax.text(0.14, -1.4, '$R$', fontsize=10.5, color=C_GRAY)
    # A 点切向速度（向上）与向外喷气
    arrow(ax, A[0], A[1], A[0], A[1] + 1.5, C_BLUE, 2.2)
    ax.text(A[0] + 0.18, A[1] + 1.35, '$\\mathbf{v}$', fontsize=12.5, color=C_BLUE)
    arrow(ax, A[0], A[1], A[0] + 1.5, A[1], '#B45309', 2.2)
    ax.text(A[0] + 1.05, A[1] + 0.3, '喷出粒子流\n（相对速度 $u$）', fontsize=9.5, color='#B45309')
    ax.text(0.2, -5.1, '图 4-22  登月飞船变轨：在 $A$ 点沿位矢向外喷气，与月球相切地到达 $B$ 点，$OA \\perp OB$（4-3 节 例2）',
            ha='center', fontsize=10.5, color='#334155')
    note(ax, 0.2, -5.55, 'OCR 未提取此图，本站按例2题面补绘')
    fig.savefig(OUTDIR / 'fig4_22_drawn.png', bbox_inches='tight', facecolor='white')
    plt.close(fig)


# ---------------------------------------------------------------- 图 4-26 小虫爬杆
def fig4_26():
    fig, ax = new_ax(6.4, 3.2, (0, 13), (0, 6.4))
    y0 = 2.2
    x0, x1 = 1.6, 11.4  # 杆两端
    ox = (x0 + x1) / 2
    # 细杆（水平位置）
    ax.plot([x0, x1], [y0, y0], lw=5, color=C_BLUE, solid_capstyle='round')
    ax.text(x1 + 0.25, y0 - 0.1, '$A$（端点）', fontsize=11.5, color=C_BLUE)
    ax.text(2.9, y0 + 0.42, '细杆（质量 $m$，长 $l$）', ha='center', fontsize=10.5, color=C_BLUE)
    # 转轴 O（中心，垂直纸面）
    ax.plot(ox, y0, 'o', ms=7, color='#334155')
    ax.text(ox - 0.1, y0 - 0.75, '$O$（转轴 ⊥ 纸面）', ha='center', fontsize=10.5, color='#334155')
    # 小虫落点：距 O 为 l/4（杆右半段中点）
    px = ox + (x1 - x0) / 4
    ax.plot(px, y0, 'o', ms=9, color=C_RED)
    ax.text(px + 0.15, y0 + 0.35, '小虫 $m$', fontsize=11.5, color=C_RED)
    arrow(ax, px, y0 + 2.6, px, y0 + 0.55, C_RED, 2.4)
    ax.text(px + 0.35, y0 + 2.1, '$\\mathbf{v}_0$（竖直落下）', fontsize=11.5, color=C_RED)
    # l/4 标注
    ax.plot([ox, ox], [y0 - 1.15, y0 - 1.15], lw=0.1)
    ax.annotate('', xy=(px, y0 - 1.05), xytext=(ox, y0 - 1.05),
                arrowprops=dict(arrowstyle='<->', lw=1.4, color='#B45309'))
    ax.text((ox + px) / 2, y0 - 1.55, '$l/4$', ha='center', fontsize=11.5, color='#B45309')
    ax.text(6.5, 0.35, '图 4-26  细杆静止于水平位置，小虫以 $v_0$ 落在距 $O$ 点 $l/4$ 处（4-3 节 例3）',
            ha='center', fontsize=10.5, color='#334155')
    note(ax, 6.5, -0.1, 'OCR 原图错置（悬杆击球图，与本例无关），本站按例3题面补绘')
    fig.savefig(OUTDIR / 'fig4_26_drawn.png', bbox_inches='tight', facecolor='white')
    plt.close(fig)


# ---------------------------------------------------------------- 图 4-27 跷板演员
def fig4_27():
    fig, ax = new_ax(6.4, 3.8, (0, 13), (0, 7.6))
    y0 = 2.4
    xa, xb = 1.8, 11.2
    xc = (xa + xb) / 2
    # 跷板
    ax.plot([xa, xb], [y0, y0], lw=6, color=C_BLUE, solid_capstyle='round')
    ax.text(xa - 0.35, y0 + 0.25, '$A$', fontsize=13, color=C_BLUE)
    ax.text(xb + 0.25, y0 + 0.25, '$B$', fontsize=13, color=C_BLUE)
    ax.text(6.5, y0 + 0.32, '跷板（匀质，质量 $m\'$，长 $l$）', ha='center', fontsize=10, color=C_BLUE)
    # 支点 C（三角支座）
    ax.add_patch(mp.Polygon([(xc - 0.55, 0.9), (xc + 0.55, 0.9), (xc, y0)],
                            closed=True, facecolor='#E2E8F0', edgecolor='#334155', lw=1.6))
    ax.text(xc + 0.75, 1.35, '$C$（支点，板中部）', fontsize=10.5, color='#334155')
    # 地面
    ax.plot([0.6, 12.4], [0.9, 0.9], lw=1.8, color='#334155')
    # 演员 N 站在 B 端
    ax.plot(xb - 0.35, y0 + 0.55, 'o', ms=10, color='#B45309')
    ax.text(xb - 0.35, y0 + 1.0, '演员 $N$（质量 $m$）', ha='center', fontsize=10.5, color='#B45309')
    # 演员 M 自高 h 处落向 A 端
    ax.plot(xa + 0.35, y0 + 3.6, 'o', ms=10, color=C_RED)
    ax.text(xa + 0.35, y0 + 4.05, '演员 $M$（质量 $m$）', ha='center', fontsize=10.5, color=C_RED)
    arrow(ax, xa + 0.35, y0 + 3.1, xa + 0.35, y0 + 0.5, C_RED, 2.4)
    ax.annotate('', xy=(xa - 0.7, y0), xytext=(xa - 0.7, y0 + 3.6),
                arrowprops=dict(arrowstyle='<->', lw=1.4, color=C_GRAY))
    ax.text(xa - 1.05, y0 + 1.8, '$h$', fontsize=13, color=C_GRAY)
    ax.text(6.5, 0.25, '图 4-27  演员 $M$ 自高 $h$ 处自由下落到跷板 $A$ 端，$B$ 端演员 $N$ 被弹起（4-3 节 例4）',
            ha='center', fontsize=10.5, color='#334155')
    note(ax, 6.5, -0.2, 'OCR 原图错置（悬杆击球图，与本例无关），本站按例4题面补绘')
    fig.savefig(OUTDIR / 'fig4_27_drawn.png', bbox_inches='tight', facecolor='white')
    plt.close(fig)


# ---------------------------------------------------------------- 图 4-35 流线的画法
def fig4_35():
    fig, ax = new_ax(6.2, 3.4, (0, 12.4), (0, 6.8))
    xs = np.linspace(0.4, 12.0, 300)
    for k, (base, amp, ph) in enumerate([(5.0, 0.55, 0.0), (3.4, 0.7, 0.8), (1.8, 0.5, 1.6)]):
        ys = base + amp * np.sin(xs * 0.7 + ph)
        ax.plot(xs, ys, lw=1.8, color=C_BLUE)
        ax.annotate('', xy=(xs[-40], ys[-40]), xytext=(xs[-60], ys[-60]),
                    arrowprops=dict(arrowstyle='-|>', lw=1.8, color=C_BLUE))
    ax.text(11.7, 5.9, '流线', fontsize=12, color=C_BLUE)
    # 中间流线上取一微元，画切向速度
    xm = 5.2
    ym = 3.4 + 0.7 * np.sin(xm * 0.7 + 0.8)
    slope = 0.7 * 0.7 * np.cos(xm * 0.7 + 0.8)
    norm = np.hypot(1, slope)
    tx, ty = 1 / norm, slope / norm
    # 流体微元（小方块，沿切向放置）
    ax.add_patch(mp.Rectangle((xm - 0.45, ym - 0.3), 0.9, 0.6,
                              angle=np.rad2deg(np.arctan(slope)),
                              facecolor='#FEF3C7', edgecolor='#B45309', lw=1.5))
    ax.text(xm - 0.9, ym + 0.75, '流体微元', fontsize=10.5, color='#B45309')
    arrow(ax, xm, ym, xm + 2.1 * tx, ym + 2.1 * ty, C_RED, 2.4)
    ax.text(xm + 1.75 * tx + 0.2, ym + 1.75 * ty + 0.28, '$\\mathbf{v}$（沿切线）',
            fontsize=12, color=C_RED)
    ax.text(6.2, 0.55, '图 4-35  流线的画法：流线上每一点的切线方向即该点处流体微元的速度方向',
            ha='center', fontsize=10.5, color='#334155')
    note(ax, 6.2, 0.1, 'OCR 未提取此图（原锚点图实为绕流图，已归位图 4-36），本站按正文表述补绘')
    fig.savefig(OUTDIR / 'fig4_35_drawn.png', bbox_inches='tight', facecolor='white')
    plt.close(fig)


if __name__ == '__main__':
    fig4_16(); fig4_19(); fig4_22(); fig4_26(); fig4_27(); fig4_35()
    print('saved 6 redrawn figures →', OUTDIR)
