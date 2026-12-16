# 补绘图 5-13(e)(f)：OCR 未提取，按电磁学严格数值积分重绘
# 风格对齐教材 5-13 系列（蓝色电场线 + 红色电荷点 + 白底）
import numpy as np
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from pathlib import Path
import sys

sys.path.insert(0, str(Path(sys.executable).parent.parent.parent))
try:
    from daimon_runtime import setup_plot
    setup_plot()
except Exception:
    plt.rcParams['font.sans-serif'] = ['PingFang SC', 'Hiragino Sans GB', 'Arial Unicode MS']
    plt.rcParams['axes.unicode_minus'] = False

OUT = Path(__file__).resolve().parent.parent / 'assets' / 'images' / 'ch05'
OUT.mkdir(parents=True, exist_ok=True)

BLUE = '#2b5fbf'
RED = '#c8102e'


def E_field(x, y, charges):
    """charges: list of (q, x0, y0)，k=1 相对单位"""
    Ex, Ey = 0.0, 0.0
    for q, x0, y0 in charges:
        dx, dy = x - x0, y - y0
        r2 = dx * dx + dy * dy
        r = np.sqrt(r2)
        if r < 1e-6:
            continue
        Ex += q * dx / (r2 * r)
        Ey += q * dy / (r2 * r)
    return Ex, Ey


def trace_line(x, y, charges, sign=1.0, nmax=4000, ds=0.02, xlim=(-3, 3), ylim=(-2.6, 2.6)):
    """从 (x,y) 沿(sign=1)/逆(sign=-1) E 方向积分电场线，遇负电荷或出界停止"""
    xs, ys = [x], [y]
    for _ in range(nmax):
        Ex, Ey = E_field(xs[-1], ys[-1], charges)
        m = np.hypot(Ex, Ey)
        if m < 1e-9:
            break
        xn = xs[-1] + sign * Ex / m * ds
        yn = ys[-1] + sign * Ey / m * ds
        # 到达某个电荷附近即停
        hit = False
        for q, x0, y0 in charges:
            if (xn - x0) ** 2 + (yn - y0) ** 2 < 0.05 ** 2:
                hit = True
                break
        if hit:
            break
        if not (xlim[0] < xn < xlim[1] and ylim[0] < yn < ylim[1]):
            break
        xs.append(xn)
        ys.append(yn)
    return np.array(xs), np.array(ys)


def draw_charges(ax, charges, r=0.09):
    for q, x0, y0 in charges:
        ax.add_patch(plt.Circle((x0, y0), r * 0.55, color=RED, zorder=5))
        mark = '+' if q > 0 else '−'
        ax.text(x0, y0 - r * 1.9, mark, ha='center', va='top',
                fontsize=15, color=RED, fontweight='bold', zorder=6)


def add_arrow(ax, xs, ys, frac=0.55):
    """在电场线 frac 处加箭头"""
    i = int(len(xs) * frac)
    if i < 2 or i >= len(xs) - 1:
        return
    ax.annotate('', xy=(xs[i + 1], ys[i + 1]), xytext=(xs[i - 1], ys[i - 1]),
                arrowprops=dict(arrowstyle='-|>', color=BLUE, lw=1.4), zorder=4)


# ---------------------------------------------------------------
# 图 5-13(e) 两个不等量异号电荷（+2q 与 -q）的电场线
# ---------------------------------------------------------------
charges_e = [(2.0, -1.1, 0.0), (-1.0, 1.1, 0.0)]
fig, ax = plt.subplots(figsize=(4.6, 3.9), dpi=100)
ax.set_xlim(-3, 3)
ax.set_ylim(-2.6, 2.6)
ax.set_aspect('equal')
ax.axis('off')

qx, qy = charges_e[0][1], charges_e[0][2]
nlines = 14  # 与电量比例：+2q 发出 14 条，其中 7 条终止于 -q，其余伸向无穷远
for k in range(nlines):
    th = 2 * np.pi * k / nlines
    x0 = qx + 0.09 * np.cos(th)
    y0 = qy + 0.09 * np.sin(th)
    xs, ys = trace_line(x0, y0, charges_e, sign=1.0)
    if len(xs) > 3:
        ax.plot(xs, ys, color=BLUE, lw=1.3, zorder=3)
        add_arrow(ax, xs, ys, 0.55)
draw_charges(ax, charges_e)
fig.savefig(OUT / 'fig5_13e_redraw.png', bbox_inches='tight',
            pad_inches=0.05, facecolor='white')
plt.close(fig)
print('已生成 fig5_13e_redraw.png')

# ---------------------------------------------------------------
# 图 5-13(f) 带等值异号电荷的两平行板（中部匀强，边缘微弯）
# ---------------------------------------------------------------
fig, ax = plt.subplots(figsize=(4.6, 3.9), dpi=100)
ax.set_xlim(-3, 3)
ax.set_ylim(-2.6, 2.6)
ax.set_aspect('equal')
ax.axis('off')

# 两排电荷模拟平行板：左板 +，右板 −
nrows = 9
yp = np.linspace(-2.0, 2.0, nrows)
charges_f = [(1.0, -1.6, y) for y in yp] + [(-1.0, 1.6, y) for y in yp]

# 极板（竖直粗线）
ax.plot([-1.6, -1.6], [-2.35, 2.35], color='#333333', lw=7, solid_capstyle='butt', zorder=4)
ax.plot([1.6, 1.6], [-2.35, 2.35], color='#333333', lw=7, solid_capstyle='butt', zorder=4)
for y in np.linspace(-2.1, 2.1, 7):
    ax.text(-1.72, y, '+', ha='right', va='center', fontsize=12, color=RED, fontweight='bold', zorder=6)
    ax.text(1.72, y, '−', ha='left', va='center', fontsize=12, color=RED, fontweight='bold', zorder=6)

# 电场线：从左板每个电荷出发
for j, y in enumerate(yp):
    x0 = -1.6 + 0.10
    xs, ys = trace_line(x0, y, charges_f, sign=1.0, ds=0.02)
    if len(xs) > 3:
        ax.plot(xs, ys, color=BLUE, lw=1.3, zorder=3)
        add_arrow(ax, xs, ys, 0.5)
fig.savefig(OUT / 'fig5_13f_redraw.png', bbox_inches='tight',
            pad_inches=0.05, facecolor='white')
plt.close(fig)
print('已生成 fig5_13f_redraw.png')
