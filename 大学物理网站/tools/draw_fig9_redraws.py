# 补绘图 9-9（9-2 节例题旋转矢量图）与图 9-16（9-4 节例2 油滴-容器装置）
# 两图 OCR 均未提取；内容完全由例题题面/解答文字唯一确定，按教材惯例重绘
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

OUT = Path(__file__).resolve().parent.parent / 'assets' / 'images' / 'ch09'
OUT.mkdir(parents=True, exist_ok=True)

# ---------------------------------------------------------------
# 图 9-9：例题旋转矢量图
# 题面：A = 0.08 m，t=0 时 x₀ = 0.04 m（= A/2）、向 x 负方向运动 → φ = π/3；
# 目标位置 x = -0.04 m（= -A/2）对应矢量角 2π/3；转过角度 ωt = π/3。
# ---------------------------------------------------------------
fig, ax = plt.subplots(figsize=(4.2, 4.2), dpi=100)
ax.set_xlim(-1.45, 1.45)
ax.set_ylim(-1.45, 1.45)
ax.set_aspect('equal')
ax.axis('off')

# 参考圆
th = np.linspace(0, 2 * np.pi, 200)
ax.plot(np.cos(th), np.sin(th), color='#94A3B8', lw=1.2)
# 坐标轴
ax.annotate('', xy=(1.42, 0), xytext=(-1.42, 0),
            arrowprops=dict(arrowstyle='->', color='#334155', lw=1.2))
ax.annotate('', xy=(0, 1.42), xytext=(0, -1.42),
            arrowprops=dict(arrowstyle='->', color='#334155', lw=1.2))
ax.text(1.40, -0.09, 'x', fontsize=13, color='#334155', style='italic')
ax.text(-0.16, -0.16, 'O', fontsize=12, color='#334155')

BLUE = '#2b5fbf'
RED = '#c8102e'

# 初始矢量（φ = π/3，矢端 M₀）
a1 = np.pi / 3
ax.annotate('', xy=(np.cos(a1), np.sin(a1)), xytext=(0, 0),
            arrowprops=dict(arrowstyle='-|>', color=BLUE, lw=2.2))
ax.plot(np.cos(a1), np.sin(a1), 'o', color=BLUE, ms=6)
ax.text(np.cos(a1) + 0.07, np.sin(a1) + 0.05, '$M_0$', fontsize=12, color=BLUE)
# 初相角标注
arc1 = np.linspace(0, a1, 50)
ax.plot(0.35 * np.cos(arc1), 0.35 * np.sin(arc1), color=BLUE, lw=1.2)
ax.text(0.44, 0.14, 'φ = π/3', fontsize=11, color=BLUE)
# x₀ 投影
ax.plot([np.cos(a1), np.cos(a1)], [0, np.sin(a1)], '--', color=BLUE, lw=1.0)
ax.plot(np.cos(a1), 0, 's', color=BLUE, ms=5)
ax.text(0.52, -0.14, '$x_0$ = A/2', fontsize=10, color=BLUE)

# 目标矢量（相位 2π/3，矢端 M）
a2 = 2 * np.pi / 3
ax.annotate('', xy=(np.cos(a2), np.sin(a2)), xytext=(0, 0),
            arrowprops=dict(arrowstyle='-|>', color=RED, lw=2.2))
ax.plot(np.cos(a2), np.sin(a2), 'o', color=RED, ms=6)
ax.text(np.cos(a2) - 0.30, np.sin(a2) + 0.07, 'M', fontsize=12, color=RED)
# ωt = π/3 圆弧（两矢量之间）
arc2 = np.linspace(a1, a2, 50)
ax.plot(0.78 * np.cos(arc2), 0.78 * np.sin(arc2), color='#7c3aed', lw=1.4)
mid = (a1 + a2) / 2
ax.annotate('', xy=(0.78 * np.cos(a2) - 0.001, 0.78 * np.sin(a2) + 0.004),
            xytext=(0.78 * np.cos(a2 - 0.06), 0.78 * np.sin(a2 - 0.06)),
            arrowprops=dict(arrowstyle='-|>', color='#7c3aed', lw=1.4))
ax.text(-0.72, 0.88, 'ωt = π/3', fontsize=11, color='#7c3aed')
# x = -A/2 投影
ax.plot([np.cos(a2), np.cos(a2)], [0, np.sin(a2)], '--', color=RED, lw=1.0)
ax.plot(np.cos(a2), 0, 's', color=RED, ms=5)
ax.text(-1.28, -0.14, 'x = −A/2', fontsize=10, color=RED)

# 振幅标注（半径）
ax.plot([0, np.cos(-np.pi / 4)], [0, np.sin(-np.pi / 4)], color='#64748b', lw=1.0)
ax.text(0.62, -0.62, 'A', fontsize=12, color='#64748b', style='italic')

fig.savefig(OUT / 'fig9_9_redraw.png', bbox_inches='tight', pad_inches=0.06, facecolor='white')
plt.close(fig)
print('已生成 fig9_9_redraw.png')

# ---------------------------------------------------------------
# 图 9-16：油滴-容器-弹簧装置（9-4 节 例2）
# 题面：轻弹簧 k 一端固定于墙、另一端连质量 m′ 的容器，容器在光滑水平面上运动；
# 弹簧原长时容器位于 O；容器自 O 左端 l 处静止释放；O 正上方有滴管滴入油滴。
# ---------------------------------------------------------------
fig, ax = plt.subplots(figsize=(5.2, 2.6), dpi=100)
ax.set_xlim(-0.4, 6.4)
ax.set_ylim(-0.6, 2.6)
ax.set_aspect('equal')
ax.axis('off')

# 地面（光滑水平面）
ax.plot([0, 6.3], [0, 0], color='#334155', lw=1.6)
for gx in np.arange(0.15, 6.3, 0.3):
    ax.plot([gx, gx - 0.12], [0, -0.14], color='#94A3B8', lw=0.8)

# 墙（左端竖直）
ax.plot([0, 0], [0, 1.9], color='#334155', lw=3)
for gy in np.arange(0.1, 1.9, 0.22):
    ax.plot([0, -0.16], [gy, gy + 0.12], color='#94A3B8', lw=0.8)

# 弹簧（锯齿，墙 → 容器左侧面）
def spring(x0, x1, y, n=10, amp=0.13):
    xs = np.linspace(x0, x1, 2 * n + 1)
    ys = np.where(np.arange(2 * n + 1) % 2 == 0, y, y + amp)
    ys[0] = y; ys[-1] = y
    return xs, ys

cx0, cx1, cy = 2.9, 4.1, 0.55   # 容器左右沿
sx, sy = spring(0.0, cx0, cy)
ax.plot(sx, sy, color='#2b5fbf', lw=1.6)
ax.text(1.35, 0.95, 'k', fontsize=13, color='#2b5fbf', style='italic')

# 容器（开口向上的盒形容器）
ax.add_patch(plt.Rectangle((cx0, 0.06), cx1 - cx0, 0.78, fill=False,
                           ec='#334155', lw=1.8))
ax.plot([cx0, cx0], [0.84, 1.06], color='#334155', lw=1.8)
ax.plot([cx1, cx1], [0.84, 1.06], color='#334155', lw=1.8)
ax.text((cx0 + cx1) / 2, 0.38, "m′", fontsize=13, ha='center', color='#334155', style='italic')

# 平衡位置 O（弹簧原长时容器位置参考线，取容器中心）
ox = (cx0 + cx1) / 2
ax.plot([ox, ox], [-0.30, 2.15], '--', color='#94A3B8', lw=1.0)
ax.text(ox - 0.06, -0.52, 'O', fontsize=12, color='#334155')

# 滴管（O 正上方）：小漏斗 + 一滴下落的油滴
ax.add_patch(plt.Polygon([[ox - 0.16, 2.42], [ox + 0.16, 2.42], [ox + 0.03, 2.12], [ox - 0.03, 2.12]],
                         closed=True, fill=False, ec='#7c3aed', lw=1.6))
ax.plot([ox - 0.20, ox + 0.20], [2.42, 2.42], color='#7c3aed', lw=2)
ax.add_patch(plt.Circle((ox, 1.72), 0.05, color='#7c3aed'))
ax.annotate('', xy=(ox, 1.30), xytext=(ox, 1.62),
            arrowprops=dict(arrowstyle='->', color='#7c3aed', lw=1.2))
ax.text(ox + 0.28, 1.68, '油滴 m', fontsize=11, color='#7c3aed')

# 初始释放位置标注（O 左端 l 处）：容器初始位置虚影
ax.add_patch(plt.Rectangle((cx0 - 1.5, 0.06), cx1 - cx0, 0.78, fill=False,
                           ec='#94A3B8', lw=1.1, ls=':'))
ax.annotate('', xy=(ox, 1.32), xytext=(ox - 1.5, 1.32),
            arrowprops=dict(arrowstyle='<->', color='#c8102e', lw=1.3))
ax.text(ox - 0.75, 1.42, 'l', fontsize=13, color='#c8102e', style='italic', ha='center')

fig.savefig(OUT / 'fig9_16_redraw.png', bbox_inches='tight', pad_inches=0.06, facecolor='white')
plt.close(fig)
print('已生成 fig9_16_redraw.png')
