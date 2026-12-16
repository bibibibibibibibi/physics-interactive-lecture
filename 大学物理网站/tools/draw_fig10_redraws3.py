# 第十章图批量重绘（第三部分）：电磁场组图 + 例题 6 图
import numpy as np
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import Circle, Rectangle
from pathlib import Path
import sys

sys.path.insert(0, str(Path(sys.executable).parent.parent.parent))
try:
    from daimon_runtime import setup_plot
    setup_plot()
except Exception:
    plt.rcParams['font.sans-serif'] = ['PingFang SC', 'Hiragino Sans GB', 'Arial Unicode MS']
    plt.rcParams['axes.unicode_minus'] = False

OUT = Path(__file__).resolve().parent.parent / 'assets' / 'images' / 'ch10'
OUT.mkdir(parents=True, exist_ok=True)
BLUE, RED, GRAY, GREEN = '#1D4ED8', '#DC2626', '#64748B', '#059669'


def save(fig, name):
    fig.savefig(OUT / name, bbox_inches='tight', facecolor='white')
    plt.close(fig)
    print('  绘', name)


# ================================================================
# 图 10-38 不同时刻振荡电偶极子附近的电场线（四阶段示意）
# ================================================================
fig, axes = plt.subplots(1, 4, figsize=(9.2, 2.9), dpi=100)
for k, ax in enumerate(axes):
    ax.plot([0, 0], [-0.9, 0.9], color='#1F2937', lw=2)
    ax.add_patch(Circle((0, 0.55), 0.09, color=RED, zorder=5))
    ax.add_patch(Circle((0, -0.55), 0.09, color=BLUE, zorder=5))
    bulge = [0.0, 0.5, 1.0, 1.6][k]
    for sgn in (1, -1):
        yy = np.linspace(-0.5, 0.5, 100)
        xx = sgn * (0.25 + bulge * np.sin(np.pi * (yy + 0.5)) ** 1)
        xx = sgn * (0.3 + bulge * np.cos(np.pi * yy) )
        ax.plot(xx, yy, color=GRAY, lw=1.2)
    if k >= 3:
        th = np.linspace(0, 2 * np.pi, 80)
        ax.plot(1.55 + 0.42 * np.cos(th), 0.42 * np.sin(th), color=GRAY, lw=1.2)
        ax.plot(-1.55 - 0.42 * np.cos(th), 0.42 * np.sin(th), color=GRAY, lw=1.2)
    ax.set_title('(%s)' % 'abcd'[k], fontsize=11)
    ax.set_xlim(-2.3, 2.3); ax.set_ylim(-1.25, 1.25); ax.set_aspect('equal'); ax.axis('off')
fig.suptitle('电场线由开张逐渐弯曲、闭合并脱离偶极子向外传播（示意）', fontsize=11)
fig.tight_layout()
save(fig, 'fig10_38_redraw.png')

# ================================================================
# 图 10-39 振荡电偶极子周围的电磁场（E 线在图面，H 为 × / · 同心圆）
# ================================================================
fig, ax = plt.subplots(figsize=(5.2, 4.4), dpi=100)
ax.plot([0, 0], [-0.75, 0.75], color='#1F2937', lw=2.2)
ax.add_patch(Circle((0, 0.45), 0.09, color=RED, zorder=5))
ax.add_patch(Circle((0, -0.45), 0.09, color=BLUE, zorder=5))
for sgn in (1, -1):
    for wdt in (0.35, 0.75, 1.2):
        yy = np.linspace(-0.42, 0.42, 120)
        xx = sgn * (wdt + 1.5 * np.cos(np.pi * yy / 0.85) * wdt / 1.2)
        ax.plot(xx, yy * 1.9, color=BLUE, lw=1.2)
for r in (1.1, 1.75, 2.4):
    for xx in (-r, r):
        ax.text(xx, 0, '×' if xx < 0 else '·', fontsize=15, color=RED,
                ha='center', va='center')
ax.text(2.65, 0.25, '· 磁感线穿出纸面', fontsize=9.5, color=RED)
ax.text(-2.65, 0.25, '× 磁感线穿入纸面', fontsize=9.5, color=RED, ha='right')
ax.text(0.25, 1.95, '电场线（图面内）', fontsize=10, color=BLUE)
ax.text(0.13, 0.5, '+', fontsize=13, color=RED)
ax.text(0.13, -0.52, '−', fontsize=13, color=BLUE)
ax.set_xlim(-3.1, 3.1); ax.set_ylim(-2.4, 2.5); ax.set_aspect('equal'); ax.axis('off')
save(fig, 'fig10_39_redraw.png')

# ================================================================
# 图 10-40 远离振荡电偶极子处的 E 和 H 的方向（极坐标）
# ================================================================
fig, ax = plt.subplots(figsize=(4.8, 4.6), dpi=100)
ax.annotate('', xy=(0, 2.9), xytext=(0, -0.4), arrowprops=dict(arrowstyle='->', color=GRAY, lw=1.3))
ax.text(0.08, 2.85, r'极轴（$p_0$ 方向）', fontsize=10, color=GRAY)
ax.add_patch(Circle((0, 0), 0.1, color='#1F2937', zorder=5))
ax.text(-0.3, -0.25, 'O', fontsize=13, style='italic')
Q = np.array([1.55, 1.8])
r = np.linalg.norm(Q)
ax.plot([0, Q[0]], [0, Q[1]], color=GRAY, lw=1.4, ls='--')
ax.text(0.9, 0.75, 'r', fontsize=13, style='italic', color=GRAY)
th = np.linspace(np.pi / 2, np.arctan2(Q[1], Q[0]), 40)
ax.plot(0.55 * np.cos(th), 0.55 * np.sin(th), color=GREEN, lw=1.2)
ax.text(0.42, 0.72, r'$\theta$', fontsize=12, color=GREEN, style='italic')
ax.add_patch(Circle(Q, 0.08, color=RED, zorder=5))
ax.text(Q[0] + 0.12, Q[1] + 0.05, 'Q', fontsize=13, style='italic', color=RED)
# E：沿纬度线切向（θ 增加方向）；H：垂直图面向外
uvec = np.array([np.sin(np.arctan2(Q[1], Q[0])), -np.cos(np.arctan2(Q[1], Q[0]))])
ax.annotate('', xy=Q + 0.85 * uvec, xytext=Q, arrowprops=dict(arrowstyle='->', color=BLUE, lw=2))
ax.text(*(Q + 1.0 * uvec), 'E', fontsize=14, color=BLUE, style='italic')
ax.add_patch(Circle(Q + np.array([-0.55, 0.45]), 0.13, fill=False, ec=RED, lw=1.4))
ax.text(*(Q + np.array([-0.55, 0.45])), '·', fontsize=16, color=RED, ha='center', va='center')
ax.text(*(Q + np.array([-0.55, 0.75])), 'H（垂直图面向外）', fontsize=10, color=RED, ha='center')
ax.text(0, -1.15, 'E、H、r 三者互相垂直，构成右手螺旋系', fontsize=10.5, ha='center', color=GRAY)
ax.set_xlim(-1.5, 3.0); ax.set_ylim(-1.5, 3.2); ax.axis('off')
save(fig, 'fig10_40_redraw.png')

# ================================================================
# 图 10-41 平面电磁波（E 在竖直面内、H 在水平面内的正弦波）
# ================================================================
fig, ax = plt.subplots(figsize=(6.6, 3.8), dpi=100)
xx = np.linspace(0, 10, 300)
pz = 0.45  # 透视系数
# 轴
ax.annotate('', xy=(10.8, 0), xytext=(0, 0), arrowprops=dict(arrowstyle='->', color='#1F2937', lw=1.4))
ax.text(10.9, -0.12, 'x（传播方向 u）', fontsize=10.5)
ax.annotate('', xy=(0, 2.2), xytext=(0, 0), arrowprops=dict(arrowstyle='->', color='#1F2937', lw=1.4))
ax.text(-0.35, 2.15, 'y', fontsize=11)
ax.annotate('', xy=(1.6 * pz, 1.6 * pz), xytext=(0, 0),
            arrowprops=dict(arrowstyle='->', color='#1F2937', lw=1.4))
ax.text(0.62, 0.72, 'z', fontsize=11)
# E 波（xy 面，红）
ax.plot(xx, 1.5 * np.sin(2 * np.pi * xx / 3.3), color=RED, lw=2)
for xs in np.arange(0.5, 10, 1.1):
    ax.plot([xs, xs], [0, 1.5 * np.sin(2 * np.pi * xs / 3.3)], color=RED, lw=0.7, alpha=0.5)
ax.text(9.6, 1.75, 'E', fontsize=14, color=RED, style='italic')
# H 波（xz 面，蓝，透视偏移）
hz = 1.2 * np.sin(2 * np.pi * xx / 3.3)
ax.plot(xx + hz * pz, hz * pz * 0.9 - 0.4, color=BLUE, lw=2)
ax.text(9.0, -1.15, 'H', fontsize=14, color=BLUE, style='italic')
ax.set_xlim(-0.6, 11.6); ax.set_ylim(-1.7, 2.5); ax.axis('off')
save(fig, 'fig10_41_redraw.png')

# ================================================================
# 图 10-42 E、H、S 构成右手螺旋系
# ================================================================
fig, ax = plt.subplots(figsize=(4.4, 3.4), dpi=100)
o = np.array([1.8, 1.2])
ax.annotate('', xy=o + np.array([0, 1.5]), xytext=o, arrowprops=dict(arrowstyle='->', color=RED, lw=2.2))
ax.text(*(o + np.array([0.1, 1.55])), 'E', fontsize=15, color=RED, style='italic')
ax.annotate('', xy=o + np.array([2.1, 0]), xytext=o, arrowprops=dict(arrowstyle='->', color=BLUE, lw=2.2))
ax.text(*(o + np.array([2.15, -0.28])), 'S = E × H（传播方向）', fontsize=11.5, color=BLUE, va='center')
ax.add_patch(Circle(o, 0.16, fill=False, ec=GREEN, lw=1.8))
ax.text(*o, '·', fontsize=20, color=GREEN, ha='center', va='center')
ax.text(*(o + np.array([-0.15, 0.35])), 'H（垂直纸面向外）', fontsize=10.5, color=GREEN, ha='right')
ax.text(1.8, 0.15, '右手螺旋：四指由 E 转向 H，拇指即 S', fontsize=10, color=GRAY, ha='center')
ax.set_xlim(-0.6, 4.6); ax.set_ylim(-0.2, 3.1); ax.axis('off')
save(fig, 'fig10_42_redraw.png')

# ================================================================
# 图 10-43 电磁波谱（波长由长到短）
# ================================================================
fig, ax = plt.subplots(figsize=(7.4, 2.6), dpi=100)
bands = ['无线电波', '红外线', '可见光', '紫外线', 'X 射线', 'γ 射线']
colors = ['#DBEAFE', '#FEE2E2', '#FEF9C3', '#EDE9FE', '#D1FAE5', '#F3F4F6']
edges = np.linspace(0, 10, 7)
for i, (b, c) in enumerate(zip(bands, colors)):
    ax.add_patch(Rectangle((edges[i], 0.4), edges[i + 1] - edges[i], 0.9, color=c, ec=GRAY, lw=0.8))
    ax.text((edges[i] + edges[i + 1]) / 2, 0.85, b, fontsize=10.5, ha='center', va='center')
ticks = [r'$10^4$', r'$10^2$', '1', r'$10^{-2}$', r'$10^{-6}$', r'$10^{-10}$', r'$10^{-14}$']
for e, tk in zip(edges, ticks):
    ax.text(e, 0.12, tk + r'$\,$m', fontsize=9.5, ha='center', color=GRAY)
ax.annotate('', xy=(10.3, -0.25), xytext=(-0.3, -0.25),
            arrowprops=dict(arrowstyle='->', color=GRAY, lw=1.2))
ax.text(5.0, -0.62, '波长减小（频率增大）方向 →', fontsize=10.5, ha='center', color=GRAY)
ax.set_xlim(-0.5, 10.6); ax.set_ylim(-0.9, 1.7); ax.axis('off')
save(fig, 'fig10_43_redraw.png')

# ================================================================
# 图 10-45 超声波探伤仪显示的脉冲波形
# ================================================================
fig, ax = plt.subplots(figsize=(5.8, 2.7), dpi=100)
ax.annotate('', xy=(10.4, 0), xytext=(0, 0), arrowprops=dict(arrowstyle='->', color='#1F2937', lw=1.3))
ax.annotate('', xy=(0, 1.8), xytext=(0, 0), arrowprops=dict(arrowstyle='->', color='#1F2937', lw=1.3))
ax.text(-0.5, 1.7, '幅度', fontsize=10.5)
ax.text(10.45, -0.3, '时间', fontsize=10.5)
for xp, h, lb, c in ((1.4, 1.5, 'T（发射脉冲）', BLUE),
                     (5.2, 0.8, 'F（缺陷反射脉冲）', RED),
                     (8.8, 1.3, 'B（底面反射脉冲）', BLUE)):
    ax.plot([xp - 0.22, xp, xp + 0.22], [0, h, 0], color=c, lw=2)
    ax.text(xp, -0.42, lb, fontsize=10, ha='center', color=c)
ax.text(5.0, 1.72, '由 F 与 T 的时间间隔估计缺陷位置', fontsize=10, color=GRAY, ha='center')
ax.set_xlim(-1.0, 11.2); ax.set_ylim(-0.8, 2.0); ax.axis('off')
save(fig, 'fig10_45_redraw.png')

# ================================================================
# 例题图
# ================================================================
# 图 10-8（例1）：t = 1.0 s 时波形 y = 1.0 sin(πx)（解答式(2)）
fig, ax = plt.subplots(figsize=(6.0, 2.6), dpi=100)
xx = np.linspace(0, 3, 300)
ax.plot(xx, np.sin(np.pi * xx), color=BLUE, lw=2)
ax.axhline(0, color=GRAY, lw=0.8)
ax.annotate('', xy=(3.25, 0), xytext=(0, 0), arrowprops=dict(arrowstyle='->', color='#1F2937', lw=1.2))
ax.annotate('', xy=(0, 1.4), xytext=(0, -1.4), arrowprops=dict(arrowstyle='->', color='#1F2937', lw=1.2))
ax.text(3.3, -0.15, 'x / m', fontsize=10.5)
ax.text(-0.28, 1.35, 'y / m', fontsize=10.5)
ax.text(0.5, 1.12, '1.0', fontsize=9, ha='center', color=GRAY)
ax.annotate('', xy=(2.0, -1.25), xytext=(0.0, -1.25), arrowprops=dict(arrowstyle='<->', color=GRAY))
ax.text(1.0, -1.52, r'$\lambda$ = 2 m', fontsize=10, ha='center', color=GRAY)
ax.set_title('t = 1.0 s 时刻的波形　y = 1.0·sin(πx)', fontsize=11)
ax.set_xlim(-0.4, 3.5); ax.set_ylim(-1.8, 1.7); ax.axis('off')
save(fig, 'fig10_8_redraw.png')

# 图 10-9（例1）：x = 0.5 m 处质元振动曲线 y = cos(πt − π) = −cos(πt)
fig, ax = plt.subplots(figsize=(6.0, 2.6), dpi=100)
tt = np.linspace(0, 4, 300)
ax.plot(tt, -np.cos(np.pi * tt), color=BLUE, lw=2)
ax.axhline(0, color=GRAY, lw=0.8)
ax.annotate('', xy=(4.3, 0), xytext=(0, 0), arrowprops=dict(arrowstyle='->', color='#1F2937', lw=1.2))
ax.annotate('', xy=(0, 1.4), xytext=(0, -1.4), arrowprops=dict(arrowstyle='->', color='#1F2937', lw=1.2))
ax.text(4.35, -0.15, 't / s', fontsize=10.5)
ax.text(-0.28, 1.35, 'y / m', fontsize=10.5)
ax.text(0.02, -1.2, '−1.0', fontsize=9, color=GRAY)
ax.annotate('', xy=(2.0, -1.3), xytext=(0.0, -1.3), arrowprops=dict(arrowstyle='<->', color=GRAY))
ax.text(1.0, -1.58, 'T = 2 s', fontsize=10, ha='center', color=GRAY)
ax.set_title('x = 0.5 m 处质元的 y-t 曲线（初相 −π）', fontsize=11)
ax.set_xlim(-0.4, 4.6); ax.set_ylim(-1.85, 1.7); ax.axis('off')
save(fig, 'fig10_9_redraw.png')

# 图 10-10（例2）：波沿 +x 传播；C、B 在 A 左侧（AC=13 m、AB=5 m），D 在 A 右侧（AD=9 m）
fig, ax = plt.subplots(figsize=(7.0, 1.9), dpi=100)
pts = {'C': 0.0, 'B': 8.0, 'A': 13.0, 'D': 22.0}
ax.plot([-1, 24], [0, 0], color='#1F2937', lw=1.4)
for name, xp in pts.items():
    ax.add_patch(Circle((xp, 0), 0.16, color=RED if name == 'A' else BLUE, zorder=5))
    ax.text(xp, -0.75, name, fontsize=14, ha='center', style='italic')
ax.annotate('', xy=(24.8, 0.45), xytext=(22.8, 0.45), arrowprops=dict(arrowstyle='->', color=RED, lw=1.8))
ax.text(23.8, 0.72, 'u', fontsize=12, color=RED, ha='center')
for x1, x2, lb in ((0, 8, '8 m'), (8, 13, '5 m'), (13, 22, '9 m')):
    ax.annotate('', xy=(x2, -1.25), xytext=(x1, -1.25),
                arrowprops=dict(arrowstyle='<->', color=GRAY, lw=1.2))
    ax.text((x1 + x2) / 2, -1.62, lb, fontsize=10, ha='center', color=GRAY)
ax.text(13.0, 0.55, r'A 处 $y = 3\times10^{-2}\cos 4\pi t$', fontsize=10, ha='center', color=GRAY)
ax.set_xlim(-1.6, 25.6); ax.set_ylim(-1.9, 1.2); ax.axis('off')
save(fig, 'fig10_10_redraw.png')

# 图 10-21（10-4 例）：AP⊥AB，AP=15 m，AB=20 m，BP=25 m
fig, ax = plt.subplots(figsize=(4.6, 3.4), dpi=100)
A, B, P = np.array([0.0, 0.0]), np.array([4.0, 0.0]), np.array([0.0, 3.0])
ax.plot([A[0], B[0]], [A[1], B[1]], color='#1F2937', lw=1.5)
ax.plot([A[0], P[0]], [A[1], P[1]], color='#1F2937', lw=1.5)
ax.plot([B[0], P[0]], [B[1], P[1]], color=GRAY, lw=1.3, ls='--')
for X, lb, dx, dy in ((A, 'A（波源）', -0.15, -0.35), (B, 'B（波源）', 0.0, -0.35), (P, 'P', -0.15, 0.22)):
    ax.add_patch(Circle(X, 0.07, color=RED if '波源' in lb else GREEN, zorder=5))
    ax.text(X[0] + dx, X[1] + dy, lb, fontsize=11,
            ha='center', color=RED if '波源' in lb else GREEN)
ax.text(2.0, -0.3, '20 m', fontsize=10.5, ha='center', color=GRAY)
ax.text(-0.42, 1.5, '15 m', fontsize=10.5, va='center', color=GRAY)
ax.text(2.35, 1.75, 'BP = 25 m', fontsize=10.5, color=GRAY)
ax.annotate('', xy=P + np.array([0.0, 0.0]), xytext=A, arrowprops=dict(arrowstyle='->', color='#93C5FD', lw=1.6))
ax.annotate('', xy=P, xytext=B, arrowprops=dict(arrowstyle='->', color='#93C5FD', lw=1.6))
ax.set_xlim(-1.0, 4.6); ax.set_ylim(-0.8, 3.6); ax.set_aspect('equal'); ax.axis('off')
save(fig, 'fig10_21_redraw.png')

# 图 10-28（10-5 例）：介质 1 | 介质 2 分界面，A 距 O 为 L = 2.25 m
fig, ax = plt.subplots(figsize=(6.4, 2.3), dpi=100)
ax.plot([0, 10], [0, 0], color='#1F2937', lw=1.5)
ax.plot([7.5, 7.5], [-0.9, 0.9], color=GRAY, lw=2.5)
ax.add_patch(Circle((0, 0), 0.09, color=RED, zorder=5))
ax.text(0, -0.4, 'O', fontsize=13, ha='center', style='italic')
ax.add_patch(Circle((7.5, 0), 0.09, color=BLUE, zorder=5))
ax.text(7.5, -0.45, 'A（分界面）', fontsize=11, ha='center', color=BLUE)
ax.annotate('', xy=(7.5, -0.95), xytext=(0, -0.95), arrowprops=dict(arrowstyle='<->', color=GRAY, lw=1.2))
ax.text(3.75, -1.28, 'L = 2.25 m', fontsize=11, ha='center', color=GRAY)
ax.annotate('', xy=(6.4, 0.45), xytext=(2.4, 0.45), arrowprops=dict(arrowstyle='->', color=GREEN, lw=1.8))
ax.text(4.4, 0.66, '入射波', fontsize=11, color=GREEN, ha='center')
ax.annotate('', xy=(1.2, 0.45), xytext=(5.2, 0.45), arrowprops=dict(arrowstyle='->', color=RED, lw=1.4, ls='--'))
ax.text(3.2, 1.02, '反射波（波密介质反射，相位跃变 π）', fontsize=10, color=RED, ha='center')
ax.text(2.2, -0.28, '介质 1（波阻小）', fontsize=10.5, color=GRAY)
ax.text(8.8, -0.28, '介质 2（波阻大）', fontsize=10.5, color=GRAY)
ax.set_xlim(-0.5, 10.5); ax.set_ylim(-1.6, 1.45); ax.axis('off')
save(fig, 'fig10_28_redraw.png')

# 图 10-33（10-6 例3）：飞机由 A 经 C（观察者 O 正上方）到 B，高度 h
fig, ax = plt.subplots(figsize=(6.6, 3.2), dpi=100)
O = np.array([3.4, 0.0]); C = np.array([3.4, 2.2]); A = np.array([0.6, 2.2]); Bx = np.array([6.4, 2.2])
ax.plot([-0.2, 7.2], [0, 0], color='#1F2937', lw=1.6)
ax.plot([0.6, 6.4], [2.2, 2.2], color=GRAY, lw=1.2, ls='--')
ax.plot([C[0], C[0]], [0, 2.2], color=GRAY, lw=1.2, ls=':')
ax.plot([O[0], A[0]], [O[1], A[1]], color=BLUE, lw=1.3)
ax.plot([O[0], Bx[0]], [O[1], Bx[1]], color=BLUE, lw=1.3)
for X, lb, dy in ((A, 'A', 0.28), (C, 'C', 0.28), (Bx, 'B', 0.28), (O, 'O（观察者）', -0.42)):
    ax.add_patch(Circle(X, 0.07, color=RED, zorder=5))
    ax.text(X[0], X[1] + dy, lb, fontsize=11.5, ha='center', color=RED)
ax.text(3.62, 1.1, 'h', fontsize=13, style='italic', color=GRAY)
th = np.linspace(np.arctan2(2.2, 0.6 - 3.4), np.pi / 2, 30)
ax.plot(O[0] + 0.7 * np.cos(th), O[1] + 0.7 * np.sin(th), color=GREEN, lw=1.2)
ax.text(2.55, 0.62, r'$\alpha$', fontsize=12, color=GREEN, style='italic')
th = np.linspace(np.pi / 2, np.arctan2(2.2, 6.4 - 3.4), 30)
ax.plot(O[0] + 0.9 * np.cos(th), O[1] + 0.9 * np.sin(th), color=GREEN, lw=1.2)
ax.text(4.05, 0.72, r'$\beta$', fontsize=12, color=GREEN, style='italic')
ax.annotate('', xy=(6.9, 2.2), xytext=(6.4, 2.2), arrowprops=dict(arrowstyle='->', color=RED, lw=1.8))
ax.text(6.62, 2.45, r'$v_s$', fontsize=12, color=RED, ha='center')
ax.text(3.5, 2.62, r'飞机在 4 s 内由 A 经 C 上空飞到 B：$AB = v_s t = h(\cot\alpha + \cot\beta)$',
        fontsize=10.5, ha='center', color=GRAY)
ax.set_xlim(-0.5, 7.6); ax.set_ylim(-0.7, 3.1); ax.axis('off')
save(fig, 'fig10_33_redraw.png')

print('第三批补绘（电磁 7 张 + 例题 6 张）完成')
