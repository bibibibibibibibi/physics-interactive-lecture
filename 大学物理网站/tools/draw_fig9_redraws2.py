#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""第 9 章重绘图第二批：OCR 错锚/缺陷图的程序化重绘。
所有内容均为物理上完全确定的标准图形。输出到 assets/images/ch09/。
"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(sys.executable).parent.parent.parent))
import numpy as np
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import Arc, FancyArrowPatch, Rectangle, Circle
from daimon_runtime import setup_plot
setup_plot()

OUT = Path('assets/images/ch09')
OUT.mkdir(parents=True, exist_ok=True)

BLUE = '#1f4fd8'; RED = '#d81f2a'; GREEN = '#1a8f3c'; GRAY = '#666666'
PURPLE = '#8b2fd8'


def save(fig, name):
    fig.savefig(OUT / name, bbox_inches='tight', dpi=110)
    plt.close(fig)
    print('drawn', name)


def axes_off(ax):
    ax.set_xticks([]); ax.set_yticks([])
    for s in ax.spines.values():
        s.set_visible(False)


def vec_axes(ax, xl=1.4, yl=1.4):
    ax.set_xlim(-xl, xl); ax.set_ylim(-yl, yl)
    ax.set_aspect('equal'); axes_off(ax)
    ax.annotate('', xy=(xl, 0), xytext=(-xl, 0),
                arrowprops=dict(arrowstyle='->', color=GRAY, lw=1.2))
    ax.annotate('', xy=(0, yl), xytext=(0, -yl),
                arrowprops=dict(arrowstyle='->', color=GRAY, lw=1.2))
    ax.text(xl, -0.13, 'x', fontsize=12, style='italic', ha='center')
    ax.text(-0.14, yl, 'y', fontsize=12, style='italic', ha='center')
    ax.text(-0.10, -0.14, 'O', fontsize=11)


def draw_vec(ax, ang, r, color, label, lx=0.14, ly=0.10):
    ax.annotate('', xy=(r*np.cos(ang), r*np.sin(ang)), xytext=(0, 0),
                arrowprops=dict(arrowstyle='-|>', color=color, lw=2.2,
                                mutation_scale=16))
    ax.text(r*np.cos(ang)+lx*np.sign(np.cos(ang)+1e-9),
            r*np.sin(ang)+ly, label, fontsize=13, color=color)


def xt_panel(ax, phases, labels, colors, title):
    t = np.linspace(0, 2*np.pi, 300)
    for ph, lb, c in zip(phases, labels, colors):
        ax.plot(t, np.cos(t+ph), color=c, lw=1.8, label=lb)
    ax.axhline(0, color=GRAY, lw=0.8)
    axes_off(ax)
    ax.spines['bottom'].set_visible(True)
    ax.spines['bottom'].set_position('zero')
    ax.spines['bottom'].set_color(GRAY)
    ax.set_xlim(0, 2*np.pi); ax.set_ylim(-1.5, 1.5)
    ax.text(2*np.pi+0.08, -0.15, 't', fontsize=11, style='italic')
    ax.text(-0.25, 1.45, 'x', fontsize=11, style='italic')
    ax.set_xticks([0, np.pi/2, np.pi, 3*np.pi/2, 2*np.pi])
    ax.set_xticklabels(['0', 'T/4', 'T/2', '3T/4', 'T'], fontsize=8)
    ax.tick_params(length=2, color=GRAY)
    for lb, c, y0 in zip(labels, colors, [1.25, 1.0]):
        ax.text(0.15, y0, lb, fontsize=10, color=c)
    ax.set_title(title, fontsize=11)


# ---------- 图 9-6 两个同频率简谐振动的相位差 ----------
fig, axs = plt.subplots(2, 2, figsize=(7.6, 5.6))
# (a) Δφ = π/2，x2 超前
ax = axs[0][0]
th = np.linspace(0, 2*np.pi, 120)
ax.plot(np.cos(th), np.sin(th), color='#bbbbbb', lw=1)
vec_axes(ax)
draw_vec(ax, np.pi/6, 1.0, BLUE, r'$A_1$')
draw_vec(ax, np.pi/6+np.pi/2, 1.0, RED, r'$A_2$')
arc = Arc((0, 0), 1.1, 1.1, angle=0, theta1=30, theta2=120, color=PURPLE, lw=1.4)
ax.add_patch(arc)
ax.set_title(r'(a) $\Delta\varphi=\pi/2$，$x_2$ 超前 $x_1$', fontsize=11)
xt_panel(axs[0][1], [0, np.pi/2], [r'$x_1$', r'$x_2$'], [BLUE, RED],
         '(a) 对应的 x-t 图线')
# (b) Δφ = 3π/2
ax = axs[1][0]
ax.plot(np.cos(th), np.sin(th), color='#bbbbbb', lw=1)
vec_axes(ax)
draw_vec(ax, np.pi/6, 1.0, BLUE, r'$A_1$')
draw_vec(ax, np.pi/6+3*np.pi/2, 1.0, RED, r'$A_2$')
ax.set_title(r'(b) $\Delta\varphi=3\pi/2$（常说 $x_2$ 落后 $x_1$ $\pi/2$）', fontsize=11)
xt_panel(axs[1][1], [0, 3*np.pi/2], [r'$x_1$', r'$x_2$'], [BLUE, RED],
         '(b) 对应的 x-t 图线')
fig.tight_layout()
save(fig, 'fig9_6_redraw.png')

# ---------- 图 9-7 同相和反相 ----------
fig, axs = plt.subplots(2, 2, figsize=(7.6, 5.6))
ax = axs[0][0]
ax.plot(np.cos(th), np.sin(th), color='#bbbbbb', lw=1)
vec_axes(ax)
draw_vec(ax, np.pi/4, 1.0, BLUE, r'$A_1$')
draw_vec(ax, np.pi/4, 0.8, RED, r'$A_2$', lx=-0.05, ly=-0.22)
ax.set_title('(a) 同相（Δφ = 0）', fontsize=11)
xt_panel(axs[0][1], [0, 0.001], [r'$x_1$', r'$x_2$'], [BLUE, RED],
         '(a) 两振动步调一致')
ax = axs[1][0]
ax.plot(np.cos(th), np.sin(th), color='#bbbbbb', lw=1)
vec_axes(ax)
draw_vec(ax, np.pi/4, 1.0, BLUE, r'$A_1$')
draw_vec(ax, np.pi/4+np.pi, 1.0, RED, r'$A_2$')
ax.set_title('(b) 反相（Δφ = π）', fontsize=11)
xt_panel(axs[1][1], [0, np.pi], [r'$x_1$', r'$x_2$'], [BLUE, RED],
         '(b) 两振动步调相反')
fig.tight_layout()
save(fig, 'fig9_7_redraw.png')

# ---------- 图 9-10 单摆 ----------
fig, ax = plt.subplots(figsize=(3.6, 4.6))
ax.set_xlim(-1.6, 1.6); ax.set_ylim(-3.4, 0.6)
ax.set_aspect('equal'); axes_off(ax)
ax.plot([-0.7, 0.7], [0, 0], color='k', lw=2)
for i in range(9):
    ax.plot([-0.7+i*0.175-0.1, -0.7+i*0.175], [-0.12, 0], color='k', lw=0.7)
ax.text(0.16, 0.12, 'A', fontsize=13)
thp = 0.55  # 摆角
L = 2.8
bx, by = L*np.sin(thp), -L*np.cos(thp)
ax.plot([0, bx], [0, by], color='k', lw=1.5)
ax.plot([0, 0], [0, -L-0.25], color=GRAY, lw=0.9, ls='--')
arc = Arc((0, 0), 1.6, 1.6, angle=0, theta1=-90, theta2=np.degrees(np.arctan2(by, bx)), color=PURPLE, lw=1.4)
ax.add_patch(arc)
ax.text(0.30, -1.0, r'$\theta$', fontsize=13, color=PURPLE)
ax.text(0.5*bx+0.12, 0.5*by+0.15, 'l', fontsize=13, style='italic')
bob = Circle((bx, by), 0.14, fill=False, ec='k', lw=1.6)
ax.add_patch(bob)
ax.text(bx+0.22, by-0.05, 'm', fontsize=12, style='italic')
# 拉力 F_T 沿绳向外
ax.annotate('', xy=(bx-0.9*np.sin(thp), by+0.9*np.cos(thp)), xytext=(bx, by),
            arrowprops=dict(arrowstyle='-|>', color=BLUE, lw=1.8, mutation_scale=14))
ax.text(bx-1.05*np.sin(thp)-0.28, by+1.05*np.cos(thp), r'$F_{\mathrm{T}}$', fontsize=12, color=BLUE)
# 重力 P
ax.annotate('', xy=(bx, by-0.95), xytext=(bx, by),
            arrowprops=dict(arrowstyle='-|>', color=BLUE, lw=1.8, mutation_scale=14))
ax.text(bx+0.10, by-1.0, r'$P=mg$', fontsize=12, color=BLUE)
ax.text(0.10, -L-0.32, 'O（平衡位置）', fontsize=10)
save(fig, 'fig9_10_redraw.png')

# ---------- 图 9-11 复摆 ----------
fig, ax = plt.subplots(figsize=(4.0, 4.4))
ax.set_xlim(-1.8, 1.8); ax.set_ylim(-3.2, 0.6)
ax.set_aspect('equal'); axes_off(ax)
ax.plot([-0.7, 0.7], [0, 0], color='k', lw=2)
for i in range(9):
    ax.plot([-0.7+i*0.175-0.1, -0.7+i*0.175], [-0.12, 0], color='k', lw=0.7)
ax.text(0.14, 0.12, 'O', fontsize=13)
thp = 0.5
l = 1.9
cx, cy = l*np.sin(thp), -l*np.cos(thp)
ax.plot([0, cx], [0, cy], color=GRAY, lw=1.0, ls='--')
ax.plot([0, 0], [0, -l-0.3], color=GRAY, lw=0.9, ls='--')
arc = Arc((0, 0), 1.1, 1.1, angle=0, theta1=-90, theta2=np.degrees(np.arctan2(cy, cx)), color=PURPLE, lw=1.4)
ax.add_patch(arc)
ax.text(0.22, -0.72, r'$\theta$', fontsize=13, color=PURPLE)
ax.text(0.5*cx+0.14, 0.5*cy, 'l', fontsize=13, style='italic')
# 刚体（不规则板）质心在 C
body = plt.Polygon([(cx-0.65, cy+0.35), (cx+0.45, cy+0.55), (cx+0.7, cy-0.35),
                    (cx-0.35, cy-0.65)], closed=True, fill=True,
                   fc='#dde4f0', ec='k', lw=1.4)
ax.add_patch(body)
ax.plot([cx], [cy], marker='o', ms=5, color=RED)
ax.text(cx+0.14, cy+0.10, 'C', fontsize=13, color=RED)
ax.annotate('', xy=(cx, cy-1.0), xytext=(cx, cy),
            arrowprops=dict(arrowstyle='-|>', color=RED, lw=1.8, mutation_scale=14))
ax.text(cx+0.10, cy-1.05, r'$P=mg$', fontsize=12, color=RED)
save(fig, 'fig9_11_redraw.png')
print('part 1 done')

# ---------- 图 9-18 两个相互垂直的同频率简谐振动的合成（六分图） ----------
def lissa(ax, A1, A2, dphi, title, arrow=None):
    t = np.linspace(0, 2*np.pi, 500)
    x = A1*np.cos(t); y = A2*np.cos(t+dphi)
    ax.plot(x, y, color=BLUE, lw=1.8)
    ax.set_xlim(-2.4, 2.4); ax.set_ylim(-2.4, 2.4)
    ax.set_aspect('equal'); axes_off(ax)
    ax.axhline(0, color=GRAY, lw=0.7); ax.axvline(0, color=GRAY, lw=0.7)
    ax.text(-2.3, 2.05, 'y', fontsize=9, style='italic', color=GRAY)
    ax.text(2.15, -0.35, 'x', fontsize=9, style='italic', color=GRAY)
    ax.set_title(title, fontsize=9.5)
    if arrow:  # 在 t=0 处画运动方向箭头
        x0, y0 = A1, A2*np.cos(dphi)
        vx, vy = 0, -A2*np.sin(dphi)
        n = np.hypot(vx, vy)
        if n > 1e-9:
            ax.annotate('', xy=(x0+0.5*vx/n, y0+0.5*vy/n), xytext=(x0, y0),
                        arrowprops=dict(arrowstyle='-|>', color=RED, lw=1.6,
                                        mutation_scale=12))

fig, axs = plt.subplots(2, 3, figsize=(8.4, 5.6))
lissa(axs[0][0], 1, 2, 0, r'(a) $\Delta\varphi=0$（直线）')
lissa(axs[0][1], 1, 2, np.pi, r'(b) $\Delta\varphi=\pi$（直线）')
lissa(axs[0][2], 1, 1, np.pi/2, r'(c) $\Delta\varphi=\pi/2,\ A_1=A_2$（圆）', arrow=True)
lissa(axs[1][0], 1, 2, np.pi/2, r'(d) $\Delta\varphi=\pi/2$（正椭圆）', arrow=True)
lissa(axs[1][1], 1, 2, np.pi/4, r'(e) $\Delta\varphi=\pi/4$（斜椭圆，右旋）', arrow=True)
lissa(axs[1][2], 1, 2, 7*np.pi/4, r'(f) $\Delta\varphi=7\pi/4$（斜椭圆，左旋）', arrow=True)
fig.tight_layout()
save(fig, 'fig9_18_redraw.png')

# ---------- 图 9-19 旋转矢量作图法描绘垂直振动合成 ----------
fig, ax = plt.subplots(figsize=(7.2, 6.4))
A1, A2 = 1.0, 2.0
p1, p2 = np.pi/4, np.pi/2
O1 = np.array([0.0, 3.4]); O2 = np.array([3.4, 0.0])
ax.set_xlim(-2.6, 6.6); ax.set_ylim(-2.9, 6.6)
ax.set_aspect('equal'); axes_off(ax)
# 坐标轴
ax.annotate('', xy=(5.6, 0), xytext=(-2.4, 0),
            arrowprops=dict(arrowstyle='->', color=GRAY, lw=1.2))
ax.annotate('', xy=(0, 5.6), xytext=(0, -2.7),
            arrowprops=dict(arrowstyle='->', color=GRAY, lw=1.2))
ax.text(5.55, -0.30, 'x', fontsize=12, style='italic')
ax.text(-0.30, 5.5, 'y', fontsize=12, style='italic')
ax.text(-0.28, -0.34, 'O', fontsize=11)
# 两圆
c1 = Circle(O1, A1, fill=False, ec='k', lw=1.3); ax.add_patch(c1)
c2 = Circle(O2, A2, fill=False, ec='k', lw=1.3); ax.add_patch(c2)
ax.text(O1[0]-0.30, O1[1]-0.30, r'$O_1$', fontsize=11)
ax.text(O2[0]+0.06, O2[1]-0.34, r'$O_2$', fontsize=11)
labels = list('abcdefgh')
for k in range(8):
    a1 = p1 + k*np.pi/4
    pt1 = O1 + A1*np.array([np.cos(a1), np.sin(a1)])
    ax.plot([pt1[0]], [pt1[1]], marker='o', ms=3, color=BLUE)
    ax.plot([pt1[0], pt1[0]], [-2.6, pt1[1]], color='#9db4e8', lw=0.6, ls='--')
    ax.annotate(labels[k], pt1 + 0.16*np.array([np.cos(a1), np.sin(a1)]),
                fontsize=8, color=BLUE)
    # 起始矢量
    if k == 0:
        ax.annotate('', xy=tuple(pt1), xytext=tuple(O1),
                    arrowprops=dict(arrowstyle='-|>', color=BLUE, lw=1.6,
                                    mutation_scale=12))
        arc = Arc(O1, 1.5, 1.5, angle=0, theta1=0, theta2=np.degrees(p1),
                  color=BLUE, lw=1.0)
        ax.add_patch(arc)
        ax.text(O1[0]+0.85, O1[1]+0.28, r'$\varphi_1=\pi/4$', fontsize=9, color=BLUE)
    a2 = np.pi/2 - (p2 + k*np.pi/4)  # 使 y 分量 = A2 cos(p2 + kπ/4)
    pt2 = O2 + A2*np.array([np.cos(a2), np.sin(a2)])
    ax.plot([pt2[0]], [pt2[1]], marker='o', ms=3, color=RED)
    ax.plot([-2.4, pt2[0]], [pt2[1], pt2[1]], color='#e8a9ad', lw=0.6, ls='--')
    ax.annotate(labels[k]+'′', pt2 + 0.20*np.array([np.cos(a2), np.sin(a2)]),
                fontsize=8, color=RED)
    if k == 0:
        ax.annotate('', xy=tuple(pt2), xytext=tuple(O2),
                    arrowprops=dict(arrowstyle='-|>', color=RED, lw=1.6,
                                    mutation_scale=12))
        ax.text(O2[0]+0.9, O2[1]+1.35, r'$\varphi_2=\pi/2$', fontsize=9, color=RED)
# 合成轨迹
t = np.linspace(0, 2*np.pi, 400)
xs = A1*np.cos(t+p1); ys = A2*np.cos(t+p2)
ax.plot(xs, ys, color=PURPLE, lw=2.0)
for k in range(8):
    ax.plot([A1*np.cos(p1+k*np.pi/4)], [A2*np.cos(p2+k*np.pi/4)],
            marker='s', ms=3.5, color=PURPLE)
# 右旋箭头
ax.annotate('', xy=(A1+0.0, -0.75*A2+0.0), xytext=(A1, 0),
            arrowprops=dict(arrowstyle='-|>', color=PURPLE, lw=1.4,
                            mutation_scale=12,
                            connectionstyle='arc3,rad=-0.6'))
ax.text(1.25, -2.55, '合成轨迹（右旋斜椭圆）', fontsize=10, color=PURPLE)
ax.set_title('作图法：两圆 8 等分，投影线交点连成合振动轨迹', fontsize=11)
save(fig, 'fig9_19_redraw.png')

# ---------- 图 9-20 不同相位差下的合成轨迹 ----------
fig, axs = plt.subplots(1, 5, figsize=(11.5, 2.7))
dps = [0, np.pi/4, np.pi/2, 3*np.pi/4, np.pi]
tts = [r'$\Delta\varphi=0$', r'$\Delta\varphi=\pi/4$（右旋）',
       r'$\Delta\varphi=\pi/2$（右旋）', r'$\Delta\varphi=3\pi/4$（右旋）',
       r'$\Delta\varphi=\pi$']
for ax, dp, tt in zip(axs.flat, dps, tts):
    lissa(ax, 1, 1.5, dp, tt, arrow=(dp not in (0, np.pi)))
fig.tight_layout()
save(fig, 'fig9_20_redraw.png')

# ---------- 图 9-22 N 个矢量合成的两种特例 ----------
fig, axs = plt.subplots(1, 2, figsize=(8.2, 3.4))
# (a) 全部同向
ax = axs[0]
ax.set_xlim(-0.4, 7.0); ax.set_ylim(-1.2, 1.6)
ax.set_aspect('equal'); axes_off(ax)
N = 6
for k in range(N):
    ax.annotate('', xy=(k+1, 0.35), xytext=(k, 0.35),
                arrowprops=dict(arrowstyle='-|>', color=BLUE, lw=1.8,
                                mutation_scale=12))
ax.text(2.2, 0.55, r'$A_1\ A_2\ \cdots\ A_N$（方向全同）', fontsize=10, color=BLUE)
ax.annotate('', xy=(N, -0.45), xytext=(0, -0.45),
            arrowprops=dict(arrowstyle='-|>', color=RED, lw=2.4,
                            mutation_scale=15))
ax.text(2.4, -0.85, r'合振幅 $A=NA_0$（最大）', fontsize=11, color=RED)
ax.set_title(r'(a) $\Delta\varphi=2k\pi$：加强', fontsize=11)
# (b) 闭合多边形
ax = axs[1]
ax.set_xlim(-1.8, 1.8); ax.set_ylim(-1.6, 1.9)
ax.set_aspect('equal'); axes_off(ax)
N = 6
pos = np.array([0.0, 0.0])
pts = [pos.copy()]
for k in range(N):
    ang = k*2*np.pi/N
    nxt = pos + np.array([np.cos(ang), np.sin(ang)])
    ax.annotate('', xy=tuple(nxt), xytext=tuple(pos),
                arrowprops=dict(arrowstyle='-|>', color=BLUE, lw=1.8,
                                mutation_scale=12))
    pos = nxt
    pts.append(pos.copy())
ax.plot([pts[0][0]], [pts[0][1]], marker='o', ms=5, color=RED)
ax.text(0.08, -0.25, 'O', fontsize=11)
ax.text(-1.5, 1.55, r'$N\Delta\varphi=2\pi$：首尾相接闭合', fontsize=10, color=BLUE)
ax.text(-1.5, -1.35, r'合振幅 $A=0$', fontsize=11, color=RED)
ax.set_title(r'(b) $N\Delta\varphi=2k′\pi$：闭合为零', fontsize=11)
fig.tight_layout()
save(fig, 'fig9_22_redraw.png')
print('part 2 done')

# ---------- 图 9-23 拍（分振动与合振动） ----------
w1, w2 = 8.0, 9.0  # 简单整数比 ω2>ω1
t = np.linspace(0, 8*np.pi, 2000)
x1 = np.cos(w1*t/4); x2 = np.cos(w2*t/4)
xs = x1 + x2
env = 2*np.abs(np.cos((w2-w1)*t/8))
fig, axs = plt.subplots(3, 1, figsize=(7.6, 5.8), sharex=True)
axs[0].plot(t, x1, color=BLUE, lw=1.4)
axs[0].set_ylabel(r'$x_1$', fontsize=11)
axs[0].set_title(r'(a) 分振动 $x_1$（角频率 $\omega_1$）', fontsize=10, loc='left')
axs[1].plot(t, x2, color=RED, lw=1.4)
axs[1].set_ylabel(r'$x_2$', fontsize=11)
axs[1].set_title(r'(b) 分振动 $x_2$（角频率 $\omega_2>\omega_1$）', fontsize=10, loc='left')
axs[2].plot(t, xs, color=PURPLE, lw=1.4)
axs[2].plot(t, env, color=GRAY, lw=1.2, ls='--')
axs[2].plot(t, -env, color=GRAY, lw=1.2, ls='--')
axs[2].set_ylabel(r'$x_1+x_2$', fontsize=11)
axs[2].set_title('(c) 合振动：振幅被虚线包络缓慢调制（拍）', fontsize=10, loc='left')
axs[2].set_xlabel('t', fontsize=11)
for ax in axs:
    ax.set_yticks([]); ax.set_xticks([])
    ax.spines['top'].set_visible(False); ax.spines['right'].set_visible(False)
    ax.spines['left'].set_color(GRAY); ax.spines['bottom'].set_color(GRAY)
    ax.axhline(0, color='#cccccc', lw=0.6)
fig.tight_layout()
save(fig, 'fig9_23_redraw.png')

# ---------- 图 9-24 用旋转矢量解释拍 ----------
fig, ax = plt.subplots(figsize=(4.2, 4.2))
ax.plot(np.cos(th), np.sin(th), color='#bbbbbb', lw=1)
vec_axes(ax)
a1, a2 = np.radians(35), np.radians(80)
draw_vec(ax, a1, 1.0, BLUE, r'$A_1$')
draw_vec(ax, a2, 1.0, RED, r'$A_2$')
# 角速度标注
arc = Arc((0, 0), 0.62, 0.62, angle=0, theta1=10, theta2=35, color=BLUE, lw=1.2)
ax.add_patch(arc)
ax.annotate('', xy=(0.62*np.cos(a1), 0.62*np.sin(a1)),
            xytext=(0.62*np.cos(a1-0.12), 0.62*np.sin(a1-0.12)),
            arrowprops=dict(arrowstyle='-|>', color=BLUE, lw=1.2, mutation_scale=10))
ax.text(0.72, 0.18, r'$\omega_1$', fontsize=11, color=BLUE)
arc2 = Arc((0, 0), 0.45, 0.45, angle=0, theta1=45, theta2=80, color=RED, lw=1.2)
ax.add_patch(arc2)
ax.annotate('', xy=(0.45*np.cos(a2), 0.45*np.sin(a2)),
            xytext=(0.45*np.cos(a2-0.12), 0.45*np.sin(a2-0.12)),
            arrowprops=dict(arrowstyle='-|>', color=RED, lw=1.2, mutation_scale=10))
ax.text(-0.05, 0.55, r'$\omega_2$', fontsize=11, color=RED)
ax.text(-1.35, -1.28, r'$A_2$ 相对 $A_1$ 以 $\omega_2-\omega_1$ 转动，'
        '\n两矢量方向周期性趋于一致 / 相反', fontsize=9.5)
ax.set_title('两矢量角速度不同：方向时而一致（加强）时而相反（减弱）', fontsize=9.5)
save(fig, 'fig9_24_redraw.png')

# ---------- 图 9-25 阻尼振动 x-t（φ=0） ----------
fig, ax = plt.subplots(figsize=(5.6, 3.2))
dl = 0.35; w = 2*np.pi
t = np.linspace(0, 3, 800)
x = np.exp(-dl*t)*np.cos(w*t)
ax.plot(t, x, color=BLUE, lw=1.8, label=r'$x=Ae^{-\delta t}\cos\omega t$')
ax.plot(t, np.exp(-dl*t), color=RED, lw=1.3, ls='--')
ax.plot(t, -np.exp(-dl*t), color=RED, lw=1.3, ls='--')
ax.text(2.02, 0.62, r'$Ae^{-\delta t}$', fontsize=11, color=RED)
ax.axhline(0, color=GRAY, lw=0.9)
ax.set_xlabel('t', fontsize=11); ax.set_ylabel('x', fontsize=11)
ax.set_yticks([]); ax.set_xticks([])
ax.spines['top'].set_visible(False); ax.spines['right'].set_visible(False)
ax.spines['left'].set_color(GRAY); ax.spines['bottom'].set_color(GRAY)
ax.set_title('欠阻尼振动：振幅按指数衰减（φ = 0）', fontsize=10.5)
save(fig, 'fig9_25_redraw.png')

# ---------- 图 9-26 三种阻尼的比较 ----------
fig, ax = plt.subplots(figsize=(5.8, 3.4))
t = np.linspace(0, 4, 1200)
w0 = 4.0
# a 欠阻尼 δ<ω0
dl = 0.22*w0
wd = np.sqrt(w0**2-dl**2)
xa = np.exp(-dl*t)*np.cos(wd*t)
# b 过阻尼 δ>ω0
dl2 = 2.2*w0
bt = np.sqrt(dl2**2-w0**2)
xb = np.exp(-dl2*t)*(np.cosh(bt*t)+dl2/bt*np.sinh(bt*t))
# c 临界阻尼 δ=ω0
dl3 = w0
xc = (1+dl3*t)*np.exp(-dl3*t)
ax.plot(t, xa, color=BLUE, lw=1.8)
ax.plot(t, xb, color=RED, lw=1.8)
ax.plot(t, xc, color=GREEN, lw=1.8)
ax.text(1.35, 0.55, 'a 欠阻尼', fontsize=10, color=BLUE)
ax.text(0.55, 0.30, 'b 过阻尼', fontsize=10, color=RED)
ax.text(0.95, 0.13, 'c 临界阻尼', fontsize=10, color=GREEN)
ax.axhline(0, color=GRAY, lw=0.9)
ax.set_xlabel('t', fontsize=11); ax.set_ylabel('x', fontsize=11)
ax.set_yticks([]); ax.set_xticks([])
ax.spines['top'].set_visible(False); ax.spines['right'].set_visible(False)
ax.spines['left'].set_color(GRAY); ax.spines['bottom'].set_color(GRAY)
ax.set_ylim(-0.45, 1.1)
ax.set_title('三种阻尼的比较（从同一最大位移静止释放）', fontsize=10.5)
save(fig, 'fig9_26_redraw.png')

# ---------- 图 9-27 不同阻尼下的共振曲线 ----------
fig, ax = plt.subplots(figsize=(5.8, 3.6))
w0 = 1.0
wp = np.linspace(0.02, 2.6, 1500)
for dl, c, lb in [(0.08, RED, r'$\delta$ 较小'),
                  (0.22, BLUE, r'中阻尼'),
                  (0.55, GREEN, r'$\delta$ 较大')]:
    A = 1.0/np.sqrt((w0**2-wp**2)**2+4*dl**2*wp**2)
    ax.plot(wp, A, color=c, lw=1.8, label=lb)
ax.axvline(w0, color=GRAY, lw=0.9, ls='--')
ax.text(w0+0.03, 4.6, r'$\omega_0$', fontsize=11, color=GRAY)
ax.set_xlabel(r'驱动力角频率 $\omega_p$', fontsize=11)
ax.set_ylabel('振幅 A', fontsize=11)
ax.set_ylim(0, 5.2)
ax.legend(fontsize=9, frameon=False, loc='upper right')
ax.spines['top'].set_visible(False); ax.spines['right'].set_visible(False)
ax.spines['left'].set_color(GRAY); ax.spines['bottom'].set_color(GRAY)
ax.set_title('受迫振动的共振曲线：阻尼越小，共振峰越高越锐', fontsize=10.5)
save(fig, 'fig9_27_redraw.png')
print('part 3 done')

# ---------- 图 9-29 无阻尼自由电磁振荡（四相位能量转化） ----------
def draw_LC(ax, qsign, idir, title):
    ax.set_xlim(-0.3, 3.3); ax.set_ylim(-0.5, 2.9)
    ax.set_aspect('equal'); axes_off(ax)
    x0, x1, y0, y1 = 0.4, 2.6, 0.4, 2.2
    # 四条边（左侧留出电容缺口）
    ax.plot([x0+0.35, x1], [y0, y0], color='k', lw=1.4)      # 底边
    ax.plot([x1, x1], [y0, y1], color='k', lw=1.4)           # 右边
    ax.plot([x0, x0], [y0+0.35, y1], color='k', lw=1.4)      # 左边上段
    ax.plot([x0, x0], [y0, y0+0.35], color='k', lw=1.4)      # 左边下段
    # 顶边电感 L（三个半圆）
    xm = (x0+x1)/2
    for k in range(3):
        arc = Arc((xm-0.45+0.3*(k+1), y1), 0.3, 0.3, angle=0,
                  theta1=180, theta2=360, color='k', lw=1.4)
        ax.add_patch(arc)
    ax.plot([x0, xm-0.45], [y1, y1], color='k', lw=1.4)
    ax.plot([xm+0.45, x1], [y1, y1], color='k', lw=1.4)
    ax.text(xm+0.52, y1+0.08, 'L', fontsize=12, style='italic')
    # 左侧电容 C（上下极板间 E）
    ax.plot([x0-0.25, x0+0.25], [y0+0.62, y0+0.62], color='k', lw=2.2)
    ax.plot([x0-0.25, x0+0.25], [y0+0.38, y0+0.38], color='k', lw=2.2)
    ax.text(x0-0.45, y0+0.44, 'C', fontsize=12, style='italic')
    if qsign != 0:
        up = '$+Q_0$' if qsign > 0 else '$-Q_0$'
        dn = '$-Q_0$' if qsign > 0 else '$+Q_0$'
        ax.text(x0+0.30, y0+0.60, up, fontsize=9.5, color=RED)
        ax.text(x0+0.30, y0+0.28, dn, fontsize=9.5, color=BLUE)
        ax.annotate('', xy=(x0, y0+0.40), xytext=(x0, y0+0.60),
                    arrowprops=dict(arrowstyle='-|>', color=RED if qsign > 0 else BLUE,
                                    lw=1.2, mutation_scale=9))
        ax.text(x0+0.06, y0+0.46, 'E', fontsize=10, color=GRAY)
    if idir != 0:  # 电流箭头画在底边
        d = idir
        ax.annotate('', xy=(xm+0.5*d, y0), xytext=(xm-0.1*d, y0),
                    arrowprops=dict(arrowstyle='-|>', color=GREEN, lw=2.0,
                                    mutation_scale=13))
        ax.text(xm+0.62*d, y0-0.30, 'i', fontsize=12, color=GREEN,
                style='italic', ha='center')
    ax.set_title(title, fontsize=9.5)

fig, axs = plt.subplots(2, 2, figsize=(7.4, 5.4))
draw_LC(axs[0][0], +1, 0, '(a) t = 0：电场能最大，i = 0')
draw_LC(axs[0][1], 0, +1, '(b) t = T/4：磁场能最大，q = 0')
draw_LC(axs[1][0], -1, 0, '(c) t = T/2：电场能最大（极性反）')
draw_LC(axs[1][1], 0, -1, '(d) t = 3T/4：磁场能最大（电流反向）')
fig.tight_layout()
save(fig, 'fig9_29_redraw.png')


# ---------- 图 9-32 大角度摆的三种运动（数值积分 θ̈ = −sinθ） ----------
def rk4_pend(th0, om0, T=24.0, dt=0.004):
    n = int(T/dt)
    out = np.empty(n); tt = np.empty(n)
    thx, om = th0, om0
    for i in range(n):
        out[i] = thx; tt[i] = i*dt
        def f(th, om):  # (dθ, dω)
            return om, -np.sin(th)
        k1 = f(thx, om)
        k2 = f(thx+0.5*dt*k1[0], om+0.5*dt*k1[1])
        k3 = f(thx+0.5*dt*k2[0], om+0.5*dt*k2[1])
        k4 = f(thx+dt*k3[0], om+dt*k3[1])
        thx += dt*(k1[0]+2*k2[0]+2*k3[0]+k4[0])/6
        om += dt*(k1[1]+2*k2[1]+2*k3[1]+k4[1])/6
    return tt, out

fig, axs = plt.subplots(3, 1, figsize=(7.2, 6.2), sharex=True)
cases = [(0.6, 0.0, '(a) 起始能量较小：往复摆动（振动）', BLUE),
         (0.0, 1.995, '(b) 起始能量较大：振动与转动的临界', RED),
         (0.0, 2.35, '(c) 起始能量更大：竖直面内圆周运动（θ 持续增大）', GREEN)]
for ax, (t0, o0, tt, c) in zip(axs, cases):
    t, tha = rk4_pend(t0, o0)
    ax.plot(t, tha, color=c, lw=1.3)
    ax.axhline(np.pi, color=GRAY, lw=0.8, ls='--')
    ax.axhline(-np.pi, color=GRAY, lw=0.8, ls='--')
    ax.axhline(0, color='#cccccc', lw=0.6)
    ax.text(24.2, np.pi-0.2, 'π', fontsize=10, color=GRAY)
    ax.set_title(tt, fontsize=10, loc='left')
    ax.set_ylabel(r'$\theta$', fontsize=11)
    ax.spines['top'].set_visible(False); ax.spines['right'].set_visible(False)
axs[2].set_xlabel('t', fontsize=11)
fig.tight_layout()
save(fig, 'fig9_32_redraw.png')

# ---------- 图 9-34 不同初始条件的相轨迹（摆的相图） ----------
fig, ax = plt.subplots(figsize=(6.4, 4.2))
xx = np.linspace(-3.6, 3.6, 700)
vv = np.linspace(-3.0, 3.0, 500)
X, V = np.meshgrid(xx, vv)
H = 0.5*V**2 - np.cos(X)
cs1 = ax.contour(X, V, H, levels=[0.2], colors=[BLUE], linewidths=[1.8])
cs2 = ax.contour(X, V, H, levels=[1.0], colors=[RED], linewidths=[1.8])
cs3 = ax.contour(X, V, H, levels=[2.6], colors=[GREEN], linewidths=[1.8])
ax.axhline(0, color=GRAY, lw=0.8)
ax.text(1.15, 0.55, '(a) 振动', fontsize=11, color=BLUE)
ax.text(1.6, 2.15, '(b) 分界线', fontsize=11, color=RED)
ax.text(-2.9, 2.45, '(c) 转动', fontsize=11, color=GREEN)
ax.text(np.pi+0.06, -0.28, 'π', fontsize=10, color=GRAY)
ax.text(-np.pi+0.06, -0.28, '−π', fontsize=10, color=GRAY)
ax.set_xlabel('x（角位置）', fontsize=11)
ax.set_ylabel('v（角速度）', fontsize=11)
ax.set_xticks([]); ax.set_yticks([])
ax.spines['top'].set_visible(False); ax.spines['right'].set_visible(False)
ax.spines['left'].set_color(GRAY); ax.spines['bottom'].set_color(GRAY)
ax.set_title('大角度摆的相轨迹：闭合=振动，开放=转动，中间为分界线', fontsize=10.5)
save(fig, 'fig9_34_redraw.png')

# ---------- 图 9-35 受迫阻尼摆的混沌轨道（一小段） ----------
gm, Ad, wd = 0.5, 1.2, 2/3
dt = 0.01
nskip = int(200/dt)      # 丢瞬态
nseg = int(90/dt)        # 取一小段
thx, om, tcur = 0.2, 0.0, 0.0
def fdr(th, om, t):
    return om, -gm*om - np.sin(th) + Ad*np.cos(wd*t)
for i in range(nskip+nseg):
    k1 = fdr(thx, om, tcur)
    k2 = fdr(thx+0.5*dt*k1[0], om+0.5*dt*k1[1], tcur+0.5*dt)
    k3 = fdr(thx+0.5*dt*k2[0], om+0.5*dt*k2[1], tcur+0.5*dt)
    k4 = fdr(thx+dt*k3[0], om+dt*k3[1], tcur+dt)
    thx += dt*(k1[0]+2*k2[0]+2*k3[0]+k4[0])/6
    om += dt*(k1[1]+2*k2[1]+2*k3[1]+k4[1])/6
    tcur += dt
    if i >= nskip:
        j = i-nskip
        if j == 0:
            seg_th = np.empty(nseg); seg_om = np.empty(nseg)
        seg_th[j] = (thx+np.pi) % (2*np.pi) - np.pi
        seg_om[j] = om
fig, ax = plt.subplots(figsize=(5.6, 4.2))
ax.plot(seg_th, seg_om, color=BLUE, lw=0.5, alpha=0.85)
ax.set_xlim(-np.pi, np.pi); ax.set_ylim(-2.6, 2.6)
ax.set_xlabel('x（角位置，折回 [−π, π]）', fontsize=10.5)
ax.set_ylabel('v（角速度）', fontsize=11)
ax.axhline(0, color='#cccccc', lw=0.6)
ax.set_xticks([]); ax.set_yticks([])
ax.spines['top'].set_visible(False); ax.spines['right'].set_visible(False)
ax.spines['left'].set_color(GRAY); ax.spines['bottom'].set_color(GRAY)
ax.set_title('受迫阻尼摆相平面上的混沌轨道（一小段，永不重复）', fontsize=10.5)
save(fig, 'fig9_35_redraw.png')
print('all done')
