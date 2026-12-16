# 补绘图 10-20（两相干波源 S₁、S₂ 到点 P 的波程 r₁、r₂ 示意）
# 与图 10-32（10-6 节例1 题图：A、O、B 共线，速度箭头）
# 两图 OCR 均未提取；内容完全由正文/题面文字唯一确定，按教材惯例重绘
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

OUT = Path(__file__).resolve().parent.parent / 'assets' / 'images' / 'ch10'
OUT.mkdir(parents=True, exist_ok=True)

# ---------------------------------------------------------------
# 图 10-20：两相干波源发出的平面简谐波在空间相遇
# 正文：两相干波源 S₁、S₂，初相 φ₁、φ₂；两列波分别经过距离 r₁、r₂ 后在点 P 相遇
# ---------------------------------------------------------------
fig, ax = plt.subplots(figsize=(5.2, 3.6), dpi=100)
ax.set_xlim(-0.4, 6.4)
ax.set_ylim(-0.6, 4.0)
ax.set_aspect('equal')
ax.axis('off')

S1 = np.array([0.4, 0.4])
S2 = np.array([0.4, 3.2])
P = np.array([5.4, 1.9])

# 波源符号（带同心圆表示发出球面波）
for S, name in ((S1, 'S$_1$'), (S2, 'S$_2$')):
    ax.add_patch(plt.Circle(S, 0.16, color='#1D4ED8', zorder=5))
    for rr in (0.5, 0.9, 1.3):
        ax.add_patch(plt.Circle(S, rr, fill=False, color='#93C5FD', lw=0.9, zorder=1))
    ax.text(S[0] - 0.28, S[1] - 0.08, name, fontsize=14, color='#1E3A8A',
            ha='right', va='center', style='italic')

# 波程线 r1、r2
ax.annotate('', xy=P, xytext=S1, arrowprops=dict(arrowstyle='->', color='#334155', lw=1.6))
ax.annotate('', xy=P, xytext=S2, arrowprops=dict(arrowstyle='->', color='#334155', lw=1.6))
m1 = (S1 + P) / 2 + np.array([-0.05, -0.28])
m2 = (S2 + P) / 2 + np.array([-0.05, 0.30])
ax.text(*m1, '$r_1$', fontsize=14, color='#334155', style='italic', ha='center')
ax.text(*m2, '$r_2$', fontsize=14, color='#334155', style='italic', ha='center')

# 点 P
ax.add_patch(plt.Circle(P, 0.09, color='#DC2626', zorder=6))
ax.text(P[0] + 0.22, P[1] + 0.05, 'P', fontsize=14, color='#B91C1C', style='italic')

# 初相标注
ax.text(1.55, 0.15, r'$y_1 = A_{10}\cos(\omega t+\varphi_1)$', fontsize=10.5, color='#475569')
ax.text(1.55, 3.55, r'$y_2 = A_{20}\cos(\omega t+\varphi_2)$', fontsize=10.5, color='#475569')

fig.savefig(OUT / 'fig10_20_redraw.png', bbox_inches='tight', facecolor='white')
plt.close(fig)

# ---------------------------------------------------------------
# 图 10-32：10-6 节例1 题图
# 题面：A、B 为两个汽笛，ν = 500 Hz；A 静止，B 以 60 m/s 向右运动；
# 观察者 O 在 A、B 之间，以 30 m/s 向右运动；声速 u = 330 m/s
# ---------------------------------------------------------------
fig, ax = plt.subplots(figsize=(6.4, 2.2), dpi=100)
ax.set_xlim(-0.6, 10.6)
ax.set_ylim(-1.1, 1.6)
ax.axis('off')

# 共线基准线
ax.plot([0, 10], [0, 0], color='#CBD5E1', lw=1.0, ls='--', zorder=1)

def whistle(x, label, sub):
    ax.add_patch(plt.Circle((x, 0), 0.16, color='#1D4ED8', zorder=5))
    for rr in (0.45, 0.8):
        ax.add_patch(plt.Circle((x, 0), rr, fill=False, color='#93C5FD', lw=0.9))
    ax.text(x, -0.62, label, fontsize=15, ha='center', style='italic', color='#1E3A8A')
    ax.text(x, -1.02, sub, fontsize=10, ha='center', color='#64748B')

whistle(1.2, 'A', r'汽笛 $\nu$ = 500 Hz，静止')
whistle(8.8, 'B', r'汽笛 $\nu$ = 500 Hz')

# 观察者 O
ax.add_patch(plt.Circle((5.0, 0), 0.13, color='#DC2626', zorder=5))
ax.text(5.0, -0.62, 'O', fontsize=15, ha='center', style='italic', color='#B91C1C')
ax.text(5.0, -1.02, '观察者', fontsize=10, ha='center', color='#64748B')

# 速度箭头
ax.annotate('', xy=(7.4, 0.55), xytext=(5.0, 0.55),
            arrowprops=dict(arrowstyle='->', color='#DC2626', lw=1.8))
ax.text(6.2, 0.72, r'$v_0$ = 30 m/s', fontsize=11.5, ha='center', color='#DC2626')
ax.annotate('', xy=(10.4, 0.55), xytext=(8.8, 0.55),
            arrowprops=dict(arrowstyle='->', color='#1D4ED8', lw=1.8))
ax.text(9.6, 0.72, r'$v_{sB}$ = 60 m/s', fontsize=11.5, ha='center', color='#1D4ED8')

ax.text(5.0, 1.35, r'声速 $u$ = 330 m/s', fontsize=10.5, ha='center', color='#475569')

fig.savefig(OUT / 'fig10_32_redraw.png', bbox_inches='tight', facecolor='white')
plt.close(fig)

print('补绘完成：fig10_20_redraw.png, fig10_32_redraw.png →', OUT)
