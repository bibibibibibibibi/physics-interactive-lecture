# 第 14 章程序化补绘图（4 张，OCR 未提取，按教材正文唯一确定的内容重绘）
#   fig14_07  图 14-7  例2 题图：棒静置于 O′x′y′ 平面内，与 x′ 轴成 45°
#   fig14_09  图 14-9  不沿 A、B 连线运动的多普勒效应（卫星 B、地面站 A、夹角 θ）
#   fig14_12  图 14-12 相对论性动量、静能量和总能量间的关系（E² = E₀² + (pc)² 直角三角形）
#   fig14_19  图 14-19 光线在引力场中的弯曲（(a) 加速实验室中光直线传播 (b) 室内观测为抛物线）
import numpy as np
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import FancyArrowPatch, Rectangle, Arc, Circle, Ellipse
from pathlib import Path
import sys

sys.path.insert(0, str(Path(sys.executable).parent.parent.parent))
try:
    from daimon_runtime import setup_plot
    setup_plot()
except Exception:
    plt.rcParams['font.sans-serif'] = ['PingFang SC', 'Hiragino Sans GB', 'Arial Unicode MS']
    plt.rcParams['axes.unicode_minus'] = False

OUT = Path(__file__).resolve().parent.parent / 'assets' / 'images' / 'ch14'
OUT.mkdir(parents=True, exist_ok=True)

BLUE, RED, GRAY = '#1D4ED8', '#DC2626', '#475569'


def arrow(ax, x1, y1, x2, y2, color='black', lw=1.4, style='-|>', ms=12, ls='-'):
    ax.add_patch(FancyArrowPatch((x1, y1), (x2, y2), arrowstyle=style,
                                 mutation_scale=ms, color=color, lw=lw, linestyle=ls))


# ---------------------------------------------------------------
# 图 14-7：例 2 题图——棒在 O′x′y′ 平面内与 x′ 轴成 45°
# ---------------------------------------------------------------
fig, ax = plt.subplots(figsize=(4.6, 3.6), dpi=100)
ax.set_xlim(-0.6, 4.6); ax.set_ylim(-0.6, 3.6); ax.axis('off')
arrow(ax, 0, 0, 4.4, 0)                      # x′ 轴
arrow(ax, 0, 0, 0, 3.4)                      # y′ 轴
ax.text(4.42, -0.12, "$x'$", fontsize=13)
ax.text(-0.16, 3.42, "$y'$", fontsize=13)
ax.text(-0.28, -0.28, "$O'$", fontsize=13)
# 棒：沿 45° 方向，长 l₀
L = 3.0
x1, y1 = 0.8, 0.6
x2, y2 = x1 + L * np.cos(np.pi / 4), y1 + L * np.sin(np.pi / 4)
ax.plot([x1, x2], [y1, y2], color=BLUE, lw=3.5, solid_capstyle='round')
ax.plot([x1, x2], [y1, y2], 'o', ms=5, color=BLUE)
ax.text((x1 + x2) / 2 + 0.12, (y1 + y2) / 2 + 0.16, '棒 $l_0$', color=BLUE, fontsize=12)
# 45° 角标注（相对 x′ 轴）
ax.plot([x1, x1 + 2.6], [y1, y1], color=GRAY, lw=0.9, ls='--')
ax.add_patch(Arc((x1, y1), 1.6, 1.6, angle=0, theta1=0, theta2=45, color=RED, lw=1.4))
ax.text(x1 + 1.0, y1 + 0.28, "$\\theta'=45°$", color=RED, fontsize=12)
ax.set_title('棒静置于 $O\'x\'y\'$ 平面内，与 $x\'$ 轴成 45°', fontsize=11)
fig.savefig(OUT / 'fig14_07_redraw.png', bbox_inches='tight'); plt.close(fig)

# ---------------------------------------------------------------
# 图 14-9：不沿 A、B 连线运动的多普勒效应
# ---------------------------------------------------------------
fig, ax = plt.subplots(figsize=(5.6, 3.6), dpi=100)
ax.set_xlim(-0.5, 8.5); ax.set_ylim(-0.8, 4.2); ax.axis('off')
# 地面
ax.plot([-0.3, 8.3], [0, 0], color=GRAY, lw=2)
for gx in np.arange(0.2, 8.3, 0.55):
    ax.plot([gx, gx - 0.3], [0, -0.28], color=GRAY, lw=0.8)
# 地面站 A
Ax, Ay = 4.6, 0
ax.plot(Ax, Ay, marker='^', ms=14, color=RED)
ax.text(Ax - 0.1, -0.62, '地面站 A', fontsize=11, ha='center', color=RED)
# 卫星 B 与其速度 v（平行地面）
Bx, By = 1.6, 3.2
ax.plot(Bx, By, 'o', ms=10, color=BLUE)
ax.text(Bx - 0.25, By + 0.28, '卫星 B', fontsize=11, color=BLUE)
arrow(ax, Bx + 0.2, By, Bx + 2.6, By, color=BLUE, lw=1.8)
ax.text(Bx + 1.3, By + 0.18, '$v$', fontsize=13, color=BLUE)
# 信号传播方向 B→A
arrow(ax, Bx, By, Ax - 0.12, Ay + 0.18, color=GRAY, lw=1.4, ls='--')
ax.text((Bx + Ax) / 2 + 0.3, (By + Ay) / 2, '信号 B→A', fontsize=10, color=GRAY)
# 夹角 θ：v 方向与 B→A 方向之间
ang = np.degrees(np.arctan2(Ay - By, Ax - Bx))   # B→A 相对 +x 方向的角度（负值）
ax.add_patch(Arc((Bx, By), 2.0, 2.0, angle=0, theta1=ang, theta2=0, color=RED, lw=1.4))
mid = np.radians(ang / 2)
ax.text(Bx + 1.35 * np.cos(mid) + 0.12, By + 1.35 * np.sin(mid) - 0.06,
        '$\\theta$', fontsize=13, color=RED)
ax.set_title('卫星速度 $v$ 与信号传播方向成夹角 $\\theta$', fontsize=11)
fig.savefig(OUT / 'fig14_09_redraw.png', bbox_inches='tight'); plt.close(fig)

# ---------------------------------------------------------------
# 图 14-12：E² = E₀² + (pc)² 直角三角形
# ---------------------------------------------------------------
fig, ax = plt.subplots(figsize=(4.6, 3.6), dpi=100)
ax.set_xlim(-0.4, 5.2); ax.set_ylim(-0.5, 3.6); ax.axis('off')
A, Bp, C = (0.6, 0.2), (4.2, 0.2), (0.6, 3.0)   # 直角在 A
ax.plot([A[0], Bp[0]], [A[1], Bp[1]], color=BLUE, lw=2.4)   # 底边 pc
ax.plot([A[0], C[0]], [A[1], C[1]], color=RED, lw=2.4)      # 竖边 E₀
ax.plot([Bp[0], C[0]], [Bp[1], C[1]], color=GRAY, lw=2.4)   # 斜边 E
# 直角标记
ax.plot([A[0], A[0] + 0.3, A[0] + 0.3], [A[1] + 0.3, A[1] + 0.3, A[1]],
        color='black', lw=1.1)
ax.text((A[0] + Bp[0]) / 2, A[1] - 0.32, '$pc$', fontsize=14, color=BLUE, ha='center')
ax.text(A[0] - 0.28, (A[1] + C[1]) / 2, '$E_0=m_0c^2$', fontsize=13, color=RED,
        ha='right', va='center', rotation=90)
ax.text((Bp[0] + C[0]) / 2 + 0.14, (Bp[1] + C[1]) / 2 + 0.14, '$E$', fontsize=15,
        color=GRAY, ha='left')
ax.set_title('$E^2=E_0^2+(pc)^2$', fontsize=13)
fig.savefig(OUT / 'fig14_12_redraw.png', bbox_inches='tight'); plt.close(fig)

# ---------------------------------------------------------------
# 图 14-19：光线在引力场中的弯曲
# (a) 加速上升的实验室：光在惯性系中走直线，实验室地板上移
# (b) 实验室内观测：光线路径为向下弯曲的抛物线
# ---------------------------------------------------------------
fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(8.6, 3.6), dpi=100)
for ax in (ax1, ax2):
    ax.set_xlim(0, 10); ax.set_ylim(0, 6); ax.axis('off')

# (a) 惯性系视角：实验室（矩形）加速上升，光水平直线
lab_x0, lab_w, lab_h = 1.0, 7.0, 3.2
for k, dy in enumerate((0.0, 0.55, 1.1)):
    ax1.add_patch(Rectangle((lab_x0, 0.5 + dy), lab_w, lab_h,
                            fill=False, ec=GRAY, lw=1.2, alpha=0.45 + 0.25 * k))
ax1.annotate('', xy=(9.3, 5.4), xytext=(9.3, 3.6),
             arrowprops=dict(arrowstyle='-|>', color=RED, lw=2))
ax1.text(9.45, 4.4, '$a$', fontsize=13, color=RED)
# 光：从左壁小孔水平射入（惯性系中为直线）
hole_y = 0.5 + 1.1 + lab_h - 0.6   # 最高位置实验室的入射孔
ax1.plot(lab_x0, hole_y, 'o', ms=5, color=BLUE)
ax1.plot([lab_x0, lab_x0 + lab_w + 0.4], [hole_y, hole_y], color=BLUE, lw=1.8)
for dy in (0.0, 0.55):
    ax1.plot(lab_x0, 0.5 + dy + lab_h - 0.6, 'o', ms=4, color=BLUE, alpha=0.6)
ax1.text(4.6, hole_y + 0.22, '光（惯性系中为直线）', fontsize=10, color=BLUE, ha='center')
ax1.text(5, -0.35, '(a) 加速实验室中，光在惯性系内沿直线传播', fontsize=11, ha='center')

# (b) 实验室内视角：水平入射、向下弯曲的抛物线
ax2.add_patch(Rectangle((lab_x0, 0.8), lab_w, lab_h, fill=False, ec=GRAY, lw=1.6))
entry = (lab_x0, 0.8 + lab_h - 0.6)
xs = np.linspace(0, lab_w - 0.6, 100)
ys = entry[1] - 0.16 * xs**2
ax2.plot(entry[0], entry[1], 'o', ms=5, color=BLUE)
ax2.plot(lab_x0 + xs, ys, color=BLUE, lw=1.8)
arrow(ax2, lab_x0 + xs[-2], ys[-2], lab_x0 + xs[-1], ys[-1], color=BLUE, lw=1.8)
ax2.text(4.9, 3.6, '室内观测：光线路径向下弯曲', fontsize=10, color=BLUE, ha='center')
ax2.text(5, -0.35, '(b) 等效于引力场中光线向引力方向偏折', fontsize=11, ha='center')

fig.savefig(OUT / 'fig14_19_redraw.png', bbox_inches='tight'); plt.close(fig)

# ---------------------------------------------------------------
# 目检后重绘：OCR 原图右缘/底缘裁切、碎片或内容存疑（一律弃用原图）
#   fig14_01  图 14-1  两惯性系 S/S′（vt 间距 + 点 P）
#   fig14_03  图 14-3  洛伦兹变换用图（P 点两套坐标）
#   fig14_06  图 14-6  长度收缩（S′ 系中静止棒 x′₁→x′₂，l₀）
#   fig14_08  图 14-8  光的多普勒效应（钟 W/W′、A、B、间距 x）
#   fig14_10  图 14-10 m = γm₀ 质量-速度曲线
#   fig14_13  图 14-13 磁场冻结（磁力线随等离子体拖曳）
#   fig14_14  图 14-14 带电粒子在磁场中的螺旋运动
#   fig14_21  图 14-21 引力红移（光由 r₁ 传至 r₂）
# ---------------------------------------------------------------

def frames(ax, dx=2.4, p=None, vx=3.1, vy=2.6):
    """画 S/S′ 两惯性系（2D 简化）：O 在左，O′ 右移 dx。"""
    arrow(ax, -0.2, 0, 5.6, 0)                       # 公共 x 轴
    ax.text(5.62, -0.1, '$x,\\,x\'$', fontsize=12)
    arrow(ax, 0, 0, 0, 3.2); ax.text(-0.3, 2.9, '$y$', fontsize=12)
    ax.text(0.14, 2.55, 'S', fontsize=13)
    ax.text(-0.28, -0.32, '$O$', fontsize=12)
    arrow(ax, dx, 0, dx, 3.2); ax.text(dx - 0.32, 2.9, "$y'$", fontsize=12)
    ax.text(dx + 0.14, 2.55, "S′", fontsize=13)
    ax.text(dx - 0.3, -0.34, "$O'$", fontsize=12)
    arrow(ax, dx + 0.15, 3.0, dx + 1.35, 3.0, color=BLUE, lw=1.8)
    ax.text(dx + 0.72, 3.12, '$v$', fontsize=13, color=BLUE)
    ax.add_patch(FancyArrowPatch((0.15, 0.28), (dx - 0.15, 0.28),
                                 arrowstyle='<|-|>', mutation_scale=11, color=GRAY, lw=1.1))
    ax.text(dx / 2, 0.42, '$vt$', fontsize=11, color=GRAY, ha='center')
    if p:
        ax.plot(*p, 'o', ms=5, color='black')
        ax.plot([p[0], p[0]], [0, p[1]], ls='--', color=GRAY, lw=0.9)
        ax.plot([0, p[0]], [p[1], p[1]], ls='--', color=GRAY, lw=0.9)


# 图 14-1：两惯性系 + 点 P
fig, ax = plt.subplots(figsize=(5.2, 3.4), dpi=100)
ax.set_xlim(-0.7, 6.1); ax.set_ylim(-0.7, 3.7); ax.axis('off')
frames(ax, dx=2.4, p=(4.2, 2.2))
ax.text(4.34, 2.26, '$P$', fontsize=13)
fig.savefig(OUT / 'fig14_01_redraw.png', bbox_inches='tight'); plt.close(fig)

# 图 14-3：洛伦兹变换用图（P 点两套坐标）
fig, ax = plt.subplots(figsize=(5.2, 3.4), dpi=100)
ax.set_xlim(-0.7, 6.1); ax.set_ylim(-0.7, 3.7); ax.axis('off')
frames(ax, dx=2.4, p=(4.2, 2.2))
ax.text(4.34, 2.26, '$P(x,y,z)$', fontsize=12)
ax.text(3.0, 1.7, "$(x',y',z')$", fontsize=12, color=GRAY)
fig.savefig(OUT / 'fig14_03_redraw.png', bbox_inches='tight'); plt.close(fig)

# 图 14-6：长度收缩——棒静止于 S′ 系
fig, ax = plt.subplots(figsize=(5.2, 3.4), dpi=100)
ax.set_xlim(-0.7, 6.1); ax.set_ylim(-0.7, 3.7); ax.axis('off')
frames(ax, dx=2.0)
x1, x2 = 2.7, 4.9
ax.plot([x1, x2], [0.62, 0.62], color=BLUE, lw=4, solid_capstyle='round')
for xx, lab in ((x1, "$x'_1$"), (x2, "$x'_2$")):
    ax.plot(xx, 0.62, 'o', ms=4.5, color=BLUE)
    ax.text(xx - 0.06, 0.86, lab, fontsize=11, color=BLUE)
ax.add_patch(FancyArrowPatch((x1, 0.3), (x2, 0.3), arrowstyle='<|-|>',
                             mutation_scale=11, color=GRAY, lw=1.1))
ax.text((x1 + x2) / 2, 0.06, '$l_0$（固有长度）', fontsize=11, color=GRAY, ha='center')
ax.text((x1 + x2) / 2, 1.15, '棒静止于 S′ 系', fontsize=10.5, ha='center', color=BLUE)
fig.savefig(OUT / 'fig14_06_redraw.png', bbox_inches='tight'); plt.close(fig)

# 图 14-8：光的多普勒效应——钟 W（S 系 A 处）与钟 W′、光源 B（S′ 系）
fig, ax = plt.subplots(figsize=(5.2, 3.4), dpi=100)
ax.set_xlim(-0.7, 6.1); ax.set_ylim(-0.7, 3.7); ax.axis('off')
frames(ax, dx=2.0)
def clock(ax, cx, cy, r=0.3, lab=''):
    ax.add_patch(Circle((cx, cy), r, fill=False, ec='black', lw=1.5))
    ax.plot([cx, cx], [cy, cy + r * 0.66], color='black', lw=1.2)
    ax.plot([cx, cx + r * 0.5], [cy, cy], color='black', lw=1.2)
    ax.text(cx, cy - r - 0.3, lab, fontsize=11, ha='center')
clock(ax, 0.9, 2.1, lab='W（A 处）')
clock(ax, 4.3, 2.1, lab="W′（B 处）")
ax.add_patch(FancyArrowPatch((1.15, 0.98), (4.05, 0.98), arrowstyle='<|-|>',
                             mutation_scale=11, color=GRAY, lw=1.1))
ax.text(2.6, 0.76, '$x$', fontsize=12, color=GRAY, ha='center')
fig.savefig(OUT / 'fig14_08_redraw.png', bbox_inches='tight'); plt.close(fig)

# 图 14-10：m = γm₀ 质量-速度曲线
fig, ax = plt.subplots(figsize=(5.0, 3.6), dpi=100)
b = np.linspace(0, 0.995, 400)
g = 1 / np.sqrt(1 - b**2)
ax.plot(b, g, color=BLUE, lw=2.2)
ax.axvline(1.0, color=GRAY, ls='--', lw=1.0)
ax.set_xlim(0, 1.05); ax.set_ylim(0, 8)
ax.set_xlabel('$v/c$', fontsize=12); ax.set_ylabel('$m/m_0$', fontsize=12)
for b0 in (0.6, 0.9):
    g0 = 1 / np.sqrt(1 - b0**2)
    ax.plot([b0], [g0], 'o', ms=4.5, color=RED)
    ax.plot([b0, b0], [0, g0], ls=':', color=RED, lw=0.9)
    ax.plot([0, b0], [g0, g0], ls=':', color=RED, lw=0.9)
    ax.text(b0 + 0.015, g0 + 0.15, '$v=%.1fc:\\ m=%.2fm_0$' % (b0, g0), fontsize=9.5, color=RED)
ax.text(0.42, 6.4, '$m=\\dfrac{m_0}{\\sqrt{1-v^2/c^2}}$', fontsize=13, color=BLUE)
fig.savefig(OUT / 'fig14_10_redraw.png', bbox_inches='tight'); plt.close(fig)

# 图 14-13：磁场冻结——磁力线随等离子体拖曳
fig, ax = plt.subplots(figsize=(5.4, 3.4), dpi=100)
ax.set_xlim(0, 10); ax.set_ylim(0, 6); ax.axis('off')
cx, cy, rx, ry = 5.0, 3.0, 2.1, 1.5
ax.add_patch(Ellipse((cx, cy), 2 * rx, 2 * ry, fill=True, fc='#EFF6FF',
                         ec=BLUE, lw=1.6))
ax.text(cx, cy - 0.25, '等离子体', fontsize=11, ha='center', color=BLUE)
for y0 in (1.2, 2.2, 3.0, 3.8, 4.8):
    xs = np.linspace(0.4, 9.6, 200)
    # 磁力线在等离子体内沿运动方向被拖曳（前凸）
    ys = np.full_like(xs, y0)
    xs_d = xs + 0.7 * np.exp(-((xs - cx) / 1.3)**2) * max(0.0, 1 - abs(y0 - cy) / ry)
    ax.plot(xs_d, ys, color=GRAY, lw=1.3)
    arrow(ax, xs_d[-8], ys[-8], xs_d[-1], ys[-1], color=GRAY, lw=1.3, ms=10)
ax.text(9.7, 4.8, '$B$', fontsize=13, color=GRAY)
arrow(ax, cx - 0.4, cy + ry + 0.55, cx + 1.3, cy + ry + 0.55, color=BLUE, lw=1.8)
ax.text(cx + 0.45, cy + ry + 0.68, '等离子体运动方向', fontsize=9.5, color=BLUE, ha='center')
fig.savefig(OUT / 'fig14_13_redraw.png', bbox_inches='tight'); plt.close(fig)

# 图 14-14：带电粒子在均匀磁场中的螺旋运动
fig, ax = plt.subplots(figsize=(6.0, 3.0), dpi=100)
ax.set_xlim(-0.4, 11); ax.set_ylim(-2.4, 2.4); ax.axis('off')
arrow(ax, -0.2, 0, 10.6, 0, color=GRAY, lw=1.5, ls='--')
ax.text(10.65, -0.12, '$B$', fontsize=13, color=GRAY)
xs = np.linspace(0, 9.6, 600)
ax.plot(xs, 1.1 * np.sin(2.2 * xs), color=BLUE, lw=2.0)
for xe in (1.42, 4.28, 7.14):   # 螺旋横截面示意（竖直小椭圆）
    ax.add_patch(Ellipse((xe, 0), 0.16, 2.2, fill=False, ec=BLUE, lw=0.9, alpha=0.55))
arrow(ax, 0.9, 1.06, 1.9, 0.86, color=RED, lw=1.5)
ax.text(1.15, 1.35, '$v$', fontsize=12, color=RED)
ax.text(5.0, -2.1, '带电粒子沿磁力线作螺旋线运动', fontsize=10.5, ha='center', color=BLUE)
fig.savefig(OUT / 'fig14_14_redraw.png', bbox_inches='tight'); plt.close(fig)

# 图 14-21：引力红移——光由星体表面 r₁ 处传至远处 r₂
fig, ax = plt.subplots(figsize=(5.6, 3.0), dpi=100)
ax.set_xlim(-0.5, 9.5); ax.set_ylim(-2.6, 2.6); ax.axis('off')
ax.add_patch(Circle((1.6, 0), 1.5, fill=True, fc='#FEF3C7', ec=GRAY, lw=1.5))
ax.text(1.6, -0.12, '$O$', fontsize=13, ha='center')
# r₁：中心到表面发光点
sx = 1.6 + 1.5
ax.plot(sx, 0, 'o', ms=5, color=RED)
ax.plot([1.6, sx], [-0.7, -0.7], color=GRAY, lw=1.2)
ax.plot([1.6, 1.6], [0, -0.7], color=GRAY, lw=0.9)
ax.plot([sx, sx], [0, -0.7], color=GRAY, lw=0.9)
ax.text(2.35, -1.05, '$r_1$', fontsize=12, ha='center', color=GRAY)
# 光线：表面 → 远处 A
arrow(ax, sx + 0.05, 0, 8.3, 0, color=BLUE, lw=1.8)
ax.text(5.4, 0.22, '光（频率 $\\nu$ 逐渐降低）', fontsize=10.5, color=BLUE, ha='center')
ax.plot(8.3, 0, marker='^', ms=11, color=BLUE)
ax.text(8.3, -0.55, '观测者 A', fontsize=10.5, ha='center', color=BLUE)
ax.plot([1.6, 8.3], [-1.5, -1.5], color=GRAY, lw=1.2)
ax.plot([8.3, 8.3], [0, -1.5], color=GRAY, lw=0.9)
ax.text(4.9, -1.85, '$r_2$', fontsize=12, ha='center', color=GRAY)
fig.savefig(OUT / 'fig14_21_redraw.png', bbox_inches='tight'); plt.close(fig)

# ---------------------------------------------------------------
# 图 14-5：同时的相对性思想实验之二（目检补登记：原图 (b) 右半被裁）
# (a) 两闪电同时击中车厢两端，地面痕迹 A、B 与车厢痕迹 A′、B′ 对齐，O/O′ 均为中点
# (b) 光信号传播：地面观察者 O 同时收到两信号；车厢观察者 O′ 先收到 B′ 端信号
# ---------------------------------------------------------------
def ground(ax, x0=0.2, x1=9.0, y=0.0):
    ax.plot([x0, x1], [y, y], color=GRAY, lw=2)
    for gx in np.arange(x0 + 0.3, x1, 0.5):
        ax.plot([gx, gx - 0.25], [y, y - 0.25], color=GRAY, lw=0.7)

def train(ax, x0, y0=0.55, w=5.0, h=1.7):
    ax.add_patch(Rectangle((x0, y0), w, h, fill=True, fc='#F8FAFC', ec='black', lw=1.6))
    for wx in (x0 + 0.7, x0 + w - 0.7):
        ax.add_patch(Circle((wx, y0 - 0.12), 0.22, fill=True, fc='#CBD5E1', ec='black', lw=1.2))

def lightning(ax, x, ytop, ybot, color='#D97706'):
    xs = [x, x - 0.18, x + 0.10, x - 0.14, x + 0.02]
    ys = np.linspace(ytop, ybot, 5)
    ax.plot(xs, ys, color=color, lw=1.8)
    ax.plot([x + 0.02, x - 0.10], [ybot + 0.22, ybot], color=color, lw=1.8)
    ax.plot([x + 0.02, x + 0.16], [ybot + 0.16, ybot], color=color, lw=1.8)

def wavy(ax, x0, x1, y, color, amp=0.09, arrived=True):
    xs = np.linspace(min(x0, x1), max(x0, x1), 160)
    ax.plot(xs, y + amp * np.sin(xs * 9), color=color, lw=1.6)
    if arrived:
        ax.annotate('', xy=(x1, y), xytext=(x1 + (0.35 if x1 < x0 else -0.35), y),
                    arrowprops=dict(arrowstyle='-|>', color=color, lw=1.6))

fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(10.6, 3.6), dpi=100)
for ax in (ax1, ax2):
    ax.set_xlim(0, 9.6); ax.set_ylim(-1.6, 4.4); ax.axis('off')

# ---- (a) 闪电同时击中两端 ----
ground(ax1)
train(ax1, 2.2)
A, B = 2.7, 7.2 - 0.5   # 地面痕迹
O = (A + B) / 2
for x, lab, dy in ((A, 'A', -0.55), (O, 'O', -0.55), (B, 'B', -0.55)):
    ax1.plot(x, 0.12, 'o', ms=5, color='black')
    ax1.text(x, dy - 0.35, lab, fontsize=12, ha='center')
for x, lab in ((A, "A′"), (O, "O′"), (B, "B′")):
    ax1.plot(x, 0.67, 'o', ms=5, color=BLUE)
    ax1.text(x, 0.98, lab, fontsize=12, ha='center', color=BLUE)
    ax1.plot([x, x], [0.12, 0.67], ls=':', color=GRAY, lw=0.9)
for x in (A, B):
    lightning(ax1, x, 4.1, 2.28)
ax1.text(A - 0.28, 3.5, '闪电', fontsize=9.5, color='#D97706', ha='right')
ax1.text(B + 0.28, 3.5, '闪电', fontsize=9.5, color='#D97706')
arrow(ax1, 4.0, 2.9, 5.6, 2.9, color=BLUE, lw=1.8)
ax1.text(4.8, 3.05, '$v$', fontsize=13, color=BLUE)
ax1.text(4.8, -1.4, '(a) 两闪电同时击中车厢两端', fontsize=11, ha='center')

# ---- (b) 光信号传播 ----
ground(ax2)
train(ax2, 3.4, y0=1.05)             # 车厢已右移且抬高，留出地面信号带
Ap, Op, Bp = A + 1.2, O + 1.2, B + 1.2
for x, lab in ((A, 'A'), (O, 'O'), (B, 'B')):
    ax2.plot(x, 0.12, 'o', ms=5, color='black')
    ax2.text(x, -0.9, lab, fontsize=12, ha='center')
for x, lab in ((Ap, "A′"), (Op, "O′"), (Bp, "B′")):
    ax2.plot(x, 1.17, 'o', ms=5, color=BLUE)
    ax2.text(x, 1.48, lab, fontsize=12, ha='center', color=BLUE)
arrow(ax2, 5.2, 3.5, 6.8, 3.5, color=BLUE, lw=1.8)
ax2.text(6.0, 3.65, '$v$', fontsize=13, color=BLUE)
# 地面：A、B 的信号同时到达 O（地面与车厢之间的信号带）
wavy(ax2, A, O - 0.15, 0.42, GRAY); wavy(ax2, B, O + 0.15, 0.72, GRAY)
ax2.text(O + 0.1, -0.5, '两信号同时到达 O', fontsize=9.5, ha='center', color=GRAY)
# 车厢：B′ 信号先到 O′，A′ 信号尚在途中（车顶上方）
wavy(ax2, Bp, Op + 0.15, 3.95, RED)
ax2.text((Bp + Op) / 2 + 0.2, 4.12, "B′ 端信号先到达 O′", fontsize=9.5, ha='center', color=RED)
wavy(ax2, Ap + 1.5, Op - 0.5, 2.98, '#94A3B8', arrived=False)
ax2.text(Ap + 0.55, 3.12, "A′ 端信号尚在途中", fontsize=9.5, ha='center', color='#64748B')
ax2.text(4.8, -1.4, '(b) O 同时收到；O′ 先收到 B′ 端信号', fontsize=11, ha='center')

fig.savefig(OUT / 'fig14_05_redraw.png', bbox_inches='tight'); plt.close(fig)

print('已绘制 13 张重绘图 →', OUT)
