# 第十章正文图批量重绘（27 张）
# 原因：OCR 提取图大面积为英文网络替代图/错锚图（目检确认），
# 按教材正文/例题文字所唯一确定的内容程序化重绘，全部中文标注。
import numpy as np
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import Circle, Rectangle, FancyArrow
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
# 图 10-1 机械波的形成：(a) 横波（绳） (b) 纵波（弹簧疏密）
# ================================================================
fig, axes = plt.subplots(2, 1, figsize=(6.4, 4.6), dpi=100)
ax = axes[0]
x = np.linspace(0, 10, 400)
ax.plot(x, np.sin(2 * np.pi * x / 4), color=BLUE, lw=2)
ax.annotate('', xy=(10.6, 0), xytext=(0, 0), arrowprops=dict(arrowstyle='->', color=GRAY))
ax.annotate('', xy=(8.6, 0.75), xytext=(6.6, 0.75), arrowprops=dict(arrowstyle='->', color=RED, lw=2))
ax.text(7.6, 0.95, '传播方向 u', color=RED, fontsize=11, ha='center')
ax.annotate('', xy=(1.0, 1.25), xytext=(1.0, -1.25),
            arrowprops=dict(arrowstyle='<->', color=GREEN, lw=1.6))
ax.text(1.15, 1.15, '质元振动方向', color=GREEN, fontsize=10)
ax.text(1.0, -1.55, '波峰', fontsize=10, ha='center', color=GRAY)
ax.text(3.0, 1.2, '波谷', fontsize=10, ha='center', color=GRAY)
ax.set_title('(a) 横波：质元振动方向 ⊥ 传播方向', fontsize=12)
ax.set_xlim(-0.3, 10.8); ax.set_ylim(-1.9, 1.7); ax.axis('off')

ax = axes[1]
np.random.seed(7)
xs = []
for cx in np.arange(0.6, 10, 1.25):
    for _ in range(7):
        xs.append(cx + np.random.normal(0, 0.16 + 0.10 * abs(np.sin(cx / 2.0))))
ax.scatter(xs, [0] * len(xs), s=42, color=BLUE, zorder=3)
ax.annotate('', xy=(10.6, 0), xytext=(0, 0), arrowprops=dict(arrowstyle='->', color=GRAY))
ax.annotate('', xy=(8.6, 0.75), xytext=(6.6, 0.75), arrowprops=dict(arrowstyle='->', color=RED, lw=2))
ax.text(7.6, 0.95, '传播方向 u', color=RED, fontsize=11, ha='center')
ax.annotate('', xy=(1.9, -0.6), xytext=(0.4, -0.6),
            arrowprops=dict(arrowstyle='<->', color=GREEN, lw=1.6))
ax.text(1.15, -0.95, '质元振动方向', color=GREEN, fontsize=10, ha='center')
ax.text(1.2, 0.45, '稠密', fontsize=10, ha='center', color=GRAY)
ax.text(3.1, 0.45, '稀疏', fontsize=10, ha='center', color=GRAY)
ax.set_title('(b) 纵波：质元振动方向 ∥ 传播方向（弹簧的疏密相间）', fontsize=12)
ax.set_xlim(-0.3, 10.8); ax.set_ylim(-1.4, 1.5); ax.axis('off')
fig.tight_layout()
save(fig, 'fig10_1_redraw.png')

# ================================================================
# 图 10-2 波线、波面与波前：(a) 球面波 (b) 平面波
# ================================================================
fig, axes = plt.subplots(1, 2, figsize=(7.6, 3.6), dpi=100)
ax = axes[0]
for r in (0.7, 1.3, 1.9):
    ax.add_patch(Circle((0, 0), r, fill=False, color=BLUE, lw=1.4))
ax.add_patch(Circle((0, 0), 2.5, fill=False, color=RED, lw=2))
for ang in np.linspace(0, 2 * np.pi, 8, endpoint=False):
    ax.annotate('', xy=(2.75 * np.cos(ang), 2.75 * np.sin(ang)), xytext=(0, 0),
                arrowprops=dict(arrowstyle='->', color=GRAY, lw=1.0))
ax.add_patch(Circle((0, 0), 0.09, color=RED, zorder=5))
ax.text(0.75, 2.62, '波前', color=RED, fontsize=11)
ax.text(-0.35, 1.6, '波面', color=BLUE, fontsize=11)
ax.text(2.35, -0.55, '波线', color=GRAY, fontsize=11)
ax.text(0.14, -0.3, '波源', fontsize=10, color=RED)
ax.set_title('(a) 球面波', fontsize=12)
ax.set_xlim(-3.0, 3.0); ax.set_ylim(-3.0, 3.0); ax.set_aspect('equal'); ax.axis('off')

ax = axes[1]
for yy in (-1.4, -0.5, 0.4):
    ax.plot([-2.6, 2.6], [yy, yy], color=BLUE, lw=1.4)
ax.plot([-2.6, 2.6], [1.3, 1.3], color=RED, lw=2)
for xx in (-1.8, 0, 1.8):
    ax.annotate('', xy=(xx, 1.75), xytext=(xx, -1.7),
                arrowprops=dict(arrowstyle='->', color=GRAY, lw=1.0))
ax.text(2.65, 1.25, '波前', color=RED, fontsize=11)
ax.text(2.65, -0.55, '波面', color=BLUE, fontsize=11)
ax.text(0.1, 1.85, '波线', color=GRAY, fontsize=11)
ax.set_title('(b) 平面波', fontsize=12)
ax.set_xlim(-3.0, 3.2); ax.set_ylim(-2.1, 2.2); ax.axis('off')
fig.tight_layout()
save(fig, 'fig10_2_redraw.png')

# ================================================================
# 图 10-5 波线上各质元简谐振动的位移-时间曲线
# x = 0, λ/4, λ/2, 3λ/4, λ 初相依次 0, -π/2, -π, -3π/2, -2π
# ================================================================
fig, axes = plt.subplots(5, 1, figsize=(6.0, 7.2), dpi=100, sharex=True)
t = np.linspace(0, 2, 300)
labels = ['x = 0', 'x = λ/4', 'x = λ/2', 'x = 3λ/4', 'x = λ']
phis = [0, -np.pi / 2, -np.pi, -3 * np.pi / 2, -2 * np.pi]
for ax, lb, ph in zip(axes, labels, phis):
    ax.plot(t, np.cos(2 * np.pi * t + ph), color=BLUE, lw=1.8)
    ax.axhline(0, color=GRAY, lw=0.7)
    ax.set_ylabel(lb, fontsize=10, rotation=0, ha='right', va='center')
    ax.set_yticks([]); ax.set_xlim(0, 2)
    ax.spines[['top', 'right', 'left']].set_visible(False)
    if ax is not axes[-1]:
        ax.set_xticks([])
axes[-1].set_xticks([0, 0.5, 1.0, 1.5, 2.0])
axes[-1].set_xticklabels(['0', 'T/2', 'T', '3T/2', '2T'], fontsize=9)
axes[-1].set_xlabel('t', fontsize=11)
axes[0].set_title('各质元的 y-t 曲线（初相依次落后 π/2）', fontsize=12)
fig.tight_layout()
save(fig, 'fig10_5_redraw.png')

# ================================================================
# 图 10-6 不同时刻的波形图（t 与 t+Δt）
# ================================================================
fig, ax = plt.subplots(figsize=(6.2, 2.8), dpi=100)
x = np.linspace(0, 10, 400)
ax.plot(x, np.sin(2 * np.pi * x / 4), color=BLUE, lw=2, label='t 时刻')
ax.plot(x, np.sin(2 * np.pi * (x - 0.8) / 4), color=RED, lw=1.6, ls='--', label='t + Δt 时刻')
ax.annotate('', xy=(3.2, 0.5), xytext=(1.6, 0.5), arrowprops=dict(arrowstyle='->', color=GRAY, lw=1.6))
ax.text(2.4, 0.68, 'uΔt', fontsize=11, ha='center', color=GRAY)
ax.annotate('', xy=(4.0, -1.35), xytext=(0.0, -1.35), arrowprops=dict(arrowstyle='<->', color=GRAY))
ax.text(2.0, -1.6, 'λ', fontsize=12, ha='center', color=GRAY)
ax.axhline(0, color='#CBD5E1', lw=0.8)
ax.legend(fontsize=10, loc='upper right')
ax.set_xlabel('x', fontsize=11); ax.set_ylabel('y', fontsize=11)
ax.set_xlim(0, 10); ax.set_ylim(-1.9, 1.6); ax.set_yticks([]); ax.set_xticks([])
save(fig, 'fig10_6_redraw.png')

# ================================================================
# 图 10-7 波形的传播（相位传播：x 处相位经 Δt 传至 x+Δx）
# ================================================================
fig, ax = plt.subplots(figsize=(6.2, 2.9), dpi=100)
y0 = np.sin(2 * np.pi * 1.5 / 4)
ax.plot(x, np.sin(2 * np.pi * x / 4), color=BLUE, lw=2, label='t 时刻')
ax.plot(x, np.sin(2 * np.pi * (x - 0.8) / 4), color=RED, lw=1.6, ls='--', label='t + Δt 时刻')
ax.plot([1.5], [y0], 'o', color=BLUE, ms=8)
ax.plot([2.3], [y0], 'o', color=RED, ms=8)
ax.annotate('', xy=(2.3, y0 + 0.35), xytext=(1.5, y0 + 0.35),
            arrowprops=dict(arrowstyle='->', color=GREEN, lw=1.8))
ax.text(1.9, y0 + 0.5, 'Δx = uΔt', fontsize=11, ha='center', color=GREEN)
ax.text(1.5, y0 - 0.42, 'x', fontsize=11, ha='center', color=BLUE)
ax.text(2.3, y0 - 0.42, 'x + Δx', fontsize=11, ha='center', color=RED)
ax.axhline(0, color='#CBD5E1', lw=0.8)
ax.legend(fontsize=10, loc='lower right')
ax.text(5.2, 1.15, '同一相位（同一振动状态）随波形向前传播', fontsize=10, color=GRAY)
ax.set_xlabel('x', fontsize=11); ax.set_ylabel('y', fontsize=11)
ax.set_xlim(0, 10); ax.set_ylim(-1.9, 1.6); ax.set_yticks([]); ax.set_xticks([])
save(fig, 'fig10_7_redraw.png')

# ================================================================
# 图 10-11 棒中的纵波（体积元 dx 的位移与形变）
# ================================================================
fig, ax = plt.subplots(figsize=(6.6, 2.7), dpi=100)
ax.add_patch(Rectangle((0, -0.25), 10, 0.5, fill=False, ec=GRAY, lw=1.5))
ax.add_patch(Rectangle((4.0, -0.25), 1.0, 0.5, color='#DBEAFE'))
ax.annotate('', xy=(10.7, 0.55), xytext=(9.2, 0.55), arrowprops=dict(arrowstyle='->', color=RED, lw=1.8))
ax.text(10.0, 0.75, 'u', fontsize=12, color=RED, ha='center')
ax.annotate('', xy=(5.0, -0.5), xytext=(4.0, -0.5), arrowprops=dict(arrowstyle='<->', color=GRAY))
ax.text(4.5, -0.85, 'dx', fontsize=11, ha='center', color=GRAY)
ax.annotate('', xy=(4.45, 0.35), xytext=(4.0, 0.35), arrowprops=dict(arrowstyle='->', color=BLUE, lw=1.6))
ax.text(4.0, 0.5, 'y（左端位移）', fontsize=10, color=BLUE, ha='right')
ax.annotate('', xy=(5.75, 0.35), xytext=(5.0, 0.35), arrowprops=dict(arrowstyle='->', color=BLUE, lw=1.6))
ax.text(5.8, 0.5, 'y + dy（右端位移）', fontsize=10, color=BLUE, ha='left')
ax.text(4.5, 0.02, '体积元\ndm = ρSdx', fontsize=9, ha='center', va='center', color='#1E3A8A')
ax.text(0.15, 0.55, 'x', fontsize=11, color=GRAY)
ax.set_xlim(-0.3, 11.2); ax.set_ylim(-1.3, 1.3); ax.axis('off')
save(fig, 'fig10_11_redraw.png')

# ================================================================
# 图 10-12 平均能流（dt 时间内通过 S 的能量 = 体积 Su·dt 内的能量）
# ================================================================
fig, ax = plt.subplots(figsize=(5.6, 2.9), dpi=100)
ax.add_patch(Rectangle((3.2, -1.0), 0.12, 2.0, color='#93C5FD', ec=BLUE, lw=1.5))
ax.add_patch(Rectangle((1.2, -1.0), 2.0, 2.0, fill=False, ec=GRAY, lw=1.2, ls='--'))
for yy in np.linspace(-0.7, 0.7, 4):
    ax.annotate('', xy=(3.15, yy), xytext=(1.35, yy),
                arrowprops=dict(arrowstyle='->', color=GREEN, lw=1.4))
ax.annotate('', xy=(3.2, 1.3), xytext=(1.2, 1.3), arrowprops=dict(arrowstyle='<->', color=GRAY))
ax.text(2.2, 1.5, 'u·dt', fontsize=12, ha='center', color=GRAY)
ax.text(3.55, 0.0, 'S', fontsize=13, color=BLUE, va='center')
ax.text(2.2, -1.45, 'dt 时间内流过 S 的能量 = 该柱体内的波动能量', fontsize=10.5,
        ha='center', color=GRAY)
ax.set_xlim(0.6, 4.6); ax.set_ylim(-1.8, 1.9); ax.axis('off')
save(fig, 'fig10_12_redraw.png')

# ================================================================
# 图 10-14 用惠更斯原理求波前：(a) 球面波 (b) 平面波
# ================================================================
fig, axes = plt.subplots(1, 2, figsize=(7.8, 3.7), dpi=100)
ax = axes[0]
ax.add_patch(Circle((0, 0), 1.2, fill=False, color=BLUE, lw=2))
ax.add_patch(Circle((0, 0), 1.9, fill=False, color=RED, lw=2))
for ang in np.linspace(-0.5, 0.9, 4):
    px, py = 1.2 * np.cos(ang), 1.2 * np.sin(ang)
    ax.add_patch(Circle((px, py), 0.7, fill=False, color='#93C5FD', lw=1.0))
    ax.add_patch(Circle((px, py), 0.05, color=BLUE))
ax.add_patch(Circle((0, 0), 0.07, color=RED, zorder=5))
ax.text(0.12, -0.26, 'O', fontsize=12, color=RED)
ax.text(-0.9, 1.05, r'$S_1$（t 时刻波前）', fontsize=10, color=BLUE)
ax.text(-1.35, 1.75, r'$S_2$（t+Δt 时刻波前）', fontsize=10, color=RED)
ax.annotate('', xy=(1.9 * np.cos(1.5), 1.9 * np.sin(1.5)),
            xytext=(1.2 * np.cos(1.5), 1.2 * np.sin(1.5)),
            arrowprops=dict(arrowstyle='->', color=GRAY))
ax.text(-0.62, 2.02, 'uΔt', fontsize=10, color=GRAY)
ax.set_title('(a) 球面波', fontsize=12)
ax.set_xlim(-2.6, 2.6); ax.set_ylim(-2.4, 2.5); ax.set_aspect('equal'); ax.axis('off')

ax = axes[1]
ax.plot([-2.2, 2.2], [0, 0], color=BLUE, lw=2)
ax.plot([-2.2, 2.2], [1.3, 1.3], color=RED, lw=2)
for xx in (-1.5, -0.5, 0.5, 1.5):
    ax.add_patch(Circle((xx, 0), 1.3, fill=False, color='#93C5FD', lw=1.0))
    ax.add_patch(Circle((xx, 0), 0.05, color=BLUE))
ax.text(-2.25, -0.32, r'$S_1$', fontsize=11, color=BLUE)
ax.text(-2.25, 1.36, r'$S_2$（子波包络）', fontsize=10, color=RED)
ax.annotate('', xy=(-1.9, 1.3), xytext=(-1.9, 0), arrowprops=dict(arrowstyle='->', color=GRAY))
ax.text(-1.82, 0.55, 'uΔt', fontsize=10, color=GRAY)
ax.set_title('(b) 平面波', fontsize=12)
ax.set_xlim(-2.6, 2.6); ax.set_ylim(-1.7, 2.2); ax.axis('off')
fig.tight_layout()
save(fig, 'fig10_14_redraw.png')

# ================================================================
# 图 10-15 波的衍射（平面波过缝，惠更斯作图）
# ================================================================
fig, ax = plt.subplots(figsize=(5.6, 3.4), dpi=100)
for xx in (-2.0, -1.3, -0.6):
    ax.plot([xx, xx], [-1.5, 1.5], color=BLUE, lw=1.3)
ax.plot([0, 0], [0.45, 1.6], color=GRAY, lw=4)
ax.plot([0, 0], [-1.6, -0.45], color=GRAY, lw=4)
for r in np.arange(0.5, 2.4, 0.45):
    ax.add_patch(plt.matplotlib.patches.Arc((0, 0), 2 * r, 2 * r, theta1=-90, theta2=90,
                                            color=BLUE, lw=1.3))
ax.text(-1.35, 1.62, '入射平面波（波前）', fontsize=10.5, color=BLUE, ha='center')
ax.text(0.25, 0.0, '缝', fontsize=11, color=GRAY)
ax.text(1.35, 1.35, '子波包络：波前弯曲\n（波绕过障碍物）', fontsize=10, color=BLUE)
ax.annotate('', xy=(-0.15, 0.9), xytext=(-0.9, 0.9), arrowprops=dict(arrowstyle='->', color=RED, lw=1.6))
ax.text(-0.55, 1.06, 'u', fontsize=11, color=RED, ha='center')
ax.set_xlim(-2.6, 2.8); ax.set_ylim(-1.9, 2.0); ax.axis('off')
save(fig, 'fig10_15_redraw.png')

# ================================================================
# 图 10-17 同一直线上反向传播的两列波的叠加
# (a) 位移同向加强；(b) 位移反向抵消
# ================================================================
fig, axes = plt.subplots(2, 1, figsize=(6.2, 4.4), dpi=100)
xx = np.linspace(0, 10, 500)
b1 = np.exp(-((xx - 3.5) ** 2) / 0.5)
b2 = np.exp(-((xx - 6.5) ** 2) / 0.5)
for ax, sgn, ttl in ((axes[0], 1, '(a) 两波位移同向：相遇处合位移为两者之和（加强）'),
                     (axes[1], -1, '(b) 两波位移反向：相遇处合位移相互抵消')):
    ax.plot(xx, b1, color=GRAY, lw=1.4, ls='--')
    ax.plot(xx, sgn * b2, color=GRAY, lw=1.4, ls='--')
    ax.plot(xx, b1 + sgn * b2, color=BLUE, lw=2.2)
    ax.annotate('', xy=(4.6, 0.55), xytext=(3.4, 0.55), arrowprops=dict(arrowstyle='->', color=RED, lw=1.6))
    ax.annotate('', xy=(5.4, 0.75 if sgn > 0 else -0.75), xytext=(6.6, 0.75 if sgn > 0 else -0.75),
                arrowprops=dict(arrowstyle='->', color=GREEN, lw=1.6))
    ax.axhline(0, color='#CBD5E1', lw=0.8)
    ax.set_title(ttl, fontsize=11)
    ax.set_xlim(0, 10); ax.set_ylim(-2.2, 2.4); ax.axis('off')
axes[0].text(8.6, 1.5, '蓝实线 = 合位移', fontsize=10, color=BLUE)
fig.tight_layout()
save(fig, 'fig10_17_redraw.png')

# ================================================================
# 图 10-19 波的干涉（实线圆弧 = 波峰，虚线圆弧 = 波谷）
# ================================================================
fig, ax = plt.subplots(figsize=(6.0, 5.2), dpi=100)
S1, S2 = np.array([0.0, 1.2]), np.array([0.0, -1.2])
lam = 0.8
for S in (S1, S2):
    for n in range(1, 8):
        ax.add_patch(Circle(S, n * lam, fill=False, color=RED, lw=1.1))
        ax.add_patch(Circle(S, (n - 0.5) * lam, fill=False, color=BLUE, lw=1.0, ls='--'))
    ax.add_patch(Circle(S, 0.09, color='#111827', zorder=5))
ax.text(0.12, 1.25, r'$S_1$', fontsize=13, style='italic')
ax.text(0.12, -1.35, r'$S_2$', fontsize=13, style='italic')
ax.plot([0, 4.6], [0, 0], color=GREEN, lw=2.2)
ax.text(4.65, 0.05, '加强线（峰-峰 / 谷-谷相遇）', fontsize=10, color=GREEN, va='center')
ax.plot([0, 3.4], [0.0, 2.6], color='#D97706', lw=1.6, alpha=0.85)
ax.text(3.45, 2.62, '减弱线（峰-谷相遇）', fontsize=10, color='#D97706', va='center')
ax.set_xlim(-5.4, 6.2); ax.set_ylim(-5.2, 5.2); ax.set_aspect('equal'); ax.axis('off')
save(fig, 'fig10_19_redraw.png')

# ================================================================
# 图 10-22 弦线驻波实验示意图（音叉—弦线—劈尖—砝码）
# ================================================================
fig, ax = plt.subplots(figsize=(7.0, 2.9), dpi=100)
xx = np.linspace(0.5, 5.5, 300)
ax.plot(xx, 0.9 * np.abs(np.sin(2 * np.pi * (xx - 0.5) / 2.5)), color='#93C5FD', lw=1.2)
ax.plot(xx, -0.9 * np.abs(np.sin(2 * np.pi * (xx - 0.5) / 2.5)), color='#93C5FD', lw=1.2)
ax.plot([0.5, 5.5], [0, 0], color='#1F2937', lw=1.6)
ax.add_patch(Rectangle((0.05, -0.35), 0.3, 0.7, fill=False, ec='#1F2937', lw=1.5))
ax.plot([0.05, -0.15], [0.25, 0.55], color='#1F2937', lw=2)
ax.plot([0.05, -0.15], [-0.25, -0.55], color='#1F2937', lw=2)
ax.text(-0.35, 0.75, '音叉', fontsize=11, ha='center')
ax.text(0.1, -0.75, 'A', fontsize=12, ha='center', style='italic')
ax.add_patch(plt.Polygon([[5.5, -0.55], [5.2, 0], [5.8, 0]], fill=False, ec='#1F2937', lw=1.5))
ax.text(5.5, -0.85, '劈尖 B', fontsize=11, ha='center')
ax.plot([5.5, 6.3, 6.3], [0, 0, -0.7], color='#1F2937', lw=1.6)
ax.add_patch(Rectangle((6.05, -1.25), 0.5, 0.55, fill=False, ec='#1F2937', lw=1.5))
ax.text(6.75, -1.0, '砝码', fontsize=11, va='center')
ax.text(3.0, 1.25, '弦线上的驻波（波形不传播）', fontsize=11, ha='center', color=BLUE)
ax.set_xlim(-0.9, 7.6); ax.set_ylim(-1.5, 1.6); ax.axis('off')
save(fig, 'fig10_22_redraw.png')

# ================================================================
# 图 10-23 弦线驻波的四种情况（l = λ/2, λ, 3λ/2, 2λ）
# ================================================================
fig, axes = plt.subplots(4, 1, figsize=(5.8, 5.4), dpi=100)
xx = np.linspace(0, 1, 300)
for k, ax in enumerate(axes, start=1):
    ax.plot(xx, np.sin(k * np.pi * xx), color=BLUE, lw=1.8)
    ax.plot(xx, -np.sin(k * np.pi * xx), color=BLUE, lw=1.2, ls='--', alpha=0.6)
    ax.plot([0, 1], [0, 0], color=GRAY, lw=0.8)
    ax.plot([0, 0], [-1.1, 1.1], color='#1F2937', lw=3)
    ax.plot([1, 1], [-1.1, 1.1], color='#1F2937', lw=3)
    frac = {1: 'λ/2', 2: 'λ', 3: '3λ/2', 4: '2λ'}[k]
    ax.text(0.5, -1.5, 'l = %s' % frac, fontsize=10.5, ha='center')
    ax.set_xlim(-0.06, 1.06); ax.set_ylim(-1.75, 1.3); ax.axis('off')
fig.tight_layout()
save(fig, 'fig10_23_redraw.png')

# ================================================================
# 图 10-24 驻波的形成（t = 0, T/8, T/4, 3T/8, T/2）
# 虚线=右行入射波，灰细线=左行反射波，蓝实线=合成驻波
# ================================================================
fig, axes = plt.subplots(5, 1, figsize=(6.2, 7.6), dpi=100, sharex=True)
xx = np.linspace(0, 2, 400)
times = [0, 1 / 8, 1 / 4, 3 / 8, 1 / 2]
tnames = ['t = 0', 't = T/8', 't = T/4', 't = 3T/8', 't = T/2']
for ax, tt, tn in zip(axes, times, tnames):
    y1 = np.cos(2 * np.pi * (tt - xx))          # 右行
    y2 = np.cos(2 * np.pi * (tt + xx))          # 左行
    ax.plot(xx, y1, color=GRAY, lw=1.0, ls='--')
    ax.plot(xx, y2, color='#94A3B8', lw=1.0)
    ax.plot(xx, y1 + y2, color=BLUE, lw=2.2)
    ax.axhline(0, color='#CBD5E1', lw=0.7)
    ax.set_ylabel(tn, fontsize=10, rotation=0, ha='right', va='center')
    ax.set_xlim(0, 2); ax.set_ylim(-2.5, 2.5); ax.set_yticks([])
    ax.set_xticks([0, 0.5, 1.0, 1.5, 2.0])
    if ax is not axes[-1]:
        ax.set_xticklabels([])
axes[-1].set_xticklabels(['0', 'λ/2', 'λ', '3λ/2', '2λ'], fontsize=9)
axes[-1].set_xlabel('x', fontsize=11)
axes[0].set_title('虚线：入射波　灰线：反射波　蓝实线：合成驻波', fontsize=11)
fig.tight_layout()
save(fig, 'fig10_24_redraw.png')

# ================================================================
# 图 10-26 一端开口一端封闭管内空气柱的简正模式（ν₁, 3ν₁, 5ν₁）
# ================================================================
fig, axes = plt.subplots(3, 1, figsize=(5.8, 4.6), dpi=100)
xx = np.linspace(0, 1, 300)
modes = [(1, r'$\nu_1 = u/4l$（基频）'), (3, r'$\nu_3 = 3u/4l$'), (5, r'$\nu_5 = 5u/4l$')]
for ax, (m, lb) in zip(axes, modes):
    ax.plot(xx, np.sin(m * np.pi * xx / 2), color=BLUE, lw=1.8)
    ax.plot(xx, -np.sin(m * np.pi * xx / 2), color=BLUE, lw=1.1, ls='--', alpha=0.55)
    ax.plot([0, 0], [-1.15, 1.15], color='#1F2937', lw=3)
    ax.plot([0, 1], [1.15, 1.15], color=GRAY, lw=1.0)
    ax.plot([0, 1], [-1.15, -1.15], color=GRAY, lw=1.0)
    ax.text(-0.09, 0, '封闭端\n（波节）', fontsize=9, ha='center', va='center')
    ax.text(1.09, 0, '开口端\n（波腹）', fontsize=9, ha='center', va='center')
    ax.text(0.5, -1.62, lb, fontsize=10.5, ha='center')
    ax.set_xlim(-0.28, 1.28); ax.set_ylim(-1.85, 1.35); ax.axis('off')
fig.tight_layout()
save(fig, 'fig10_26_redraw.png')

# ================================================================
# 图 10-29 观察者运动时的多普勒效应（波源 S 静止，P 以 v₀ 向 S 运动）
# ================================================================
fig, ax = plt.subplots(figsize=(5.8, 3.4), dpi=100)
for r in np.arange(0.6, 3.4, 0.55):
    ax.add_patch(Circle((0, 0), r, fill=False, color=BLUE, lw=1.1))
ax.add_patch(Circle((0, 0), 0.1, color=RED, zorder=5))
ax.text(-0.16, -0.38, 'S（波源静止）', fontsize=10.5, color=RED)
ax.add_patch(Circle((4.3, 0), 0.12, color=GREEN, zorder=5))
ax.text(4.3, -0.4, 'P（观察者）', fontsize=10.5, color=GREEN, ha='center')
ax.annotate('', xy=(3.3, 0), xytext=(4.15, 0), arrowprops=dict(arrowstyle='->', color=GREEN, lw=2))
ax.text(3.75, 0.22, r'$v_0$', fontsize=13, color=GREEN, ha='center', style='italic')
ax.annotate('', xy=(1.9, 1.9), xytext=(1.2, 1.2), arrowprops=dict(arrowstyle='->', color=GRAY, lw=1.4))
ax.text(1.85, 2.05, 'u', fontsize=12, color=GRAY, style='italic')
ax.text(0, -3.3, '波面间距不变；观察者迎波而行，单位时间接收的波数增多',
        fontsize=10.5, ha='center', color=GRAY)
ax.set_xlim(-3.9, 5.2); ax.set_ylim(-3.7, 3.4); ax.set_aspect('equal'); ax.axis('off')
save(fig, 'fig10_29_redraw.png')

# ================================================================
# 图 10-31 波源运动的前方波长变短
# S₁ 发出的某相位经 T 传到 A 时，波源已到 S₂（S₁S₂ = vₛT）
# ================================================================
fig, ax = plt.subplots(figsize=(6.6, 3.8), dpi=100)
S1x, S2x, Ax = 0.0, 1.6, 5.6
ax.add_patch(Circle((S1x, 0), Ax - S1x, fill=False, color=BLUE, lw=1.6))
for r in np.arange(0.8, Ax - S2x + 0.01, 0.8):
    ax.add_patch(Circle((S2x, 0), r, fill=False, color='#93C5FD', lw=1.1))
for X, lb in ((S1x, r'$S_1$'), (S2x, r'$S_2$')):
    ax.add_patch(Circle((X, 0), 0.09, color=RED, zorder=5))
    ax.text(X, -0.42, lb, fontsize=13, ha='center', style='italic', color=RED)
ax.add_patch(Circle((Ax, 0), 0.09, color=GREEN, zorder=5))
ax.text(Ax, -0.42, 'A', fontsize=13, ha='center', style='italic', color=GREEN)
# uT 径向箭头（S1 指向大圆 60° 方向）
ux, uy = (Ax - S1x) * np.cos(np.pi / 3), (Ax - S1x) * np.sin(np.pi / 3)
ax.annotate('', xy=(ux, uy), xytext=(S1x, 0), arrowprops=dict(arrowstyle='->', color=GRAY, lw=1.4))
ax.text(ux / 2 + 0.18, uy / 2 + 0.12, 'uT', fontsize=11.5, color=GRAY, style='italic')
# v_sT 箭头（S1→S2），标注在箭头正下方
ax.annotate('', xy=(S2x, -0.95), xytext=(S1x, -0.95), arrowprops=dict(arrowstyle='->', color=GRAY, lw=1.5))
ax.text((S1x + S2x) / 2, -1.32, r'$v_sT$', fontsize=11, ha='center', color=GRAY)
# λ_b 箭头（S2↔A），再下一行，避免与 v_sT 标注相撞
ax.annotate('', xy=(Ax, -1.85), xytext=(S2x, -1.85), arrowprops=dict(arrowstyle='<->', color=BLUE, lw=1.5))
ax.text((S2x + Ax) / 2, -2.22, r'$\lambda_b = (u - v_s)T$（前方波长变短）', fontsize=11, ha='center', color=BLUE)
ax.text(S1x - 0.2, 6.05, r'$S_1$ 在 T 前发出的波前（半径 uT）', fontsize=10, color=BLUE, ha='left')
ax.set_xlim(-3.4, 6.6); ax.set_ylim(-2.7, 6.5); ax.set_aspect('equal'); ax.axis('off')
save(fig, 'fig10_31_redraw.png')

# ================================================================
# 图 10-34 冲击波的产生（马赫锥，sinα = u/vₛ）
# ================================================================
fig, ax = plt.subplots(figsize=(6.6, 3.6), dpi=100)
vs, u = 1.0, 0.5
positions = np.array([-4.0, -3.0, -2.0, -1.0, 0.0]) * vs
times = np.array([4.0, 3.0, 2.0, 1.0, 0.0])
for X, tt in zip(positions, times):
    if tt > 0:
        ax.add_patch(Circle((X, 0), u * tt, fill=False, color=BLUE, lw=1.1))
    ax.add_patch(Circle((X, 0), 0.06, color=RED, zorder=5))
alpha = np.arcsin(u / vs)
x0 = positions[-1]
for sgn in (1, -1):
    ax.plot([x0, x0 - 4.6], [0, sgn * 4.6 * np.tan(alpha)], color=RED, lw=2)
ax.text(x0 + 0.15, 0.12, '波源', fontsize=11, color=RED)
ax.annotate('', xy=(x0 + 1.1, 0), xytext=(x0 + 0.25, 0), arrowprops=dict(arrowstyle='->', color=RED, lw=1.8))
ax.text(x0 + 0.7, 0.2, r'$v_s > u$', fontsize=11, color=RED)
ax.text(-2.2, 2.35, '马赫锥（冲击波面）', fontsize=11, color=RED)
ax.text(-4.4, -2.9, r'$\sin\alpha = u/v_s$', fontsize=12, color=GRAY)
ax.text(-1.2, 0.18, r'$\alpha$', fontsize=12, color=GRAY)
ax.set_xlim(-6.0, 2.4); ax.set_ylim(-3.3, 3.3); ax.set_aspect('equal'); ax.axis('off')
save(fig, 'fig10_34_redraw.png')

# ================================================================
# 图 10-36 LC 振荡电路敞开演变为振荡电偶极子
# ================================================================
fig, axes = plt.subplots(1, 3, figsize=(8.4, 2.9), dpi=100)
ax = axes[0]
ax.plot([0.8, 0.8], [0.3, 1.1], color='#1F2937', lw=1.6)
ax.plot([0.95, 0.95], [0.3, 1.1], color='#1F2937', lw=1.6)
ax.plot([0.88, 0.88], [1.1, 1.5], color='#1F2937', lw=1.6)
th = np.linspace(0, 2 * np.pi, 60)
ax.plot(0.88 + 0.22 * np.cos(th), 1.72 + 0.22 * np.sin(th), color='#1F2937', lw=1.4)
ax.plot([0.88, 0.88], [1.94, 2.3], color='#1F2937', lw=1.6)
ax.plot([0.8, 0.95], [0.3, 0.3], color='#1F2937', lw=1.6)
ax.plot([0.875, 0.875], [0.3, 0.05], color='#1F2937', lw=1.6)
ax.plot([0.875, 0.875], [2.3, 2.55], color='#1F2937', lw=1.6)
ax.plot([0.875, 0.875], [0.05, 0.05], marker='o', color='#1F2937')
ax.text(0.55, 0.7, 'C', fontsize=13, style='italic')
ax.text(1.18, 1.72, 'L', fontsize=13, style='italic')
ax.set_title('封闭 LC 电路\n（场能局限于 L、C 内）', fontsize=10.5)
ax.set_xlim(0, 1.9); ax.set_ylim(-0.1, 2.7); ax.axis('off')

ax = axes[1]
ax.plot([0.55, 0.55], [0.2, 1.0], color='#1F2937', lw=1.6)
ax.plot([0.7, 0.7], [0.2, 1.0], color='#1F2937', lw=1.6)
ax.plot([0.625, 0.625], [1.0, 1.45], color='#1F2937', lw=1.6)
ax.plot(0.625 + 0.14 * np.cos(th), 1.59 + 0.14 * np.sin(th), color='#1F2937', lw=1.3)
ax.plot([0.625, 0.625], [1.73, 2.05], color='#1F2937', lw=1.6)
ax.plot([0.625, 1.3], [2.05, 2.3], color='#1F2937', lw=1.6)
ax.plot([0.625, 1.3], [0.2, 0.05], color='#1F2937', lw=1.6)
ax.set_title('极板拉开、线圈拉直\n（L、C 减小，频率提高）', fontsize=10.5)
ax.set_xlim(0, 1.9); ax.set_ylim(-0.1, 2.7); ax.axis('off')

ax = axes[2]
ax.plot([0.95, 0.95], [0.15, 2.45], color='#1F2937', lw=2.2)
ax.add_patch(Circle((0.95, 2.1), 0.12, color=RED, zorder=5))
ax.add_patch(Circle((0.95, 0.5), 0.12, color=BLUE, zorder=5))
ax.text(1.18, 2.08, '+q', fontsize=12, color=RED)
ax.text(1.18, 0.48, '−q', fontsize=12, color=BLUE)
ax.annotate('', xy=(0.72, 1.7), xytext=(0.72, 0.9), arrowprops=dict(arrowstyle='<->', color=GREEN, lw=1.5))
ax.text(0.35, 1.3, '振荡', fontsize=10, color=GREEN)
ax.set_title('振荡电偶极子\n（场分散到空间，作天线）', fontsize=10.5)
ax.set_xlim(0, 1.9); ax.set_ylim(-0.1, 2.7); ax.axis('off')
for xpos in (0.345, 0.678):
    fig.text(xpos, 0.5, '→', fontsize=22, color=GRAY, ha='center', va='center')
fig.tight_layout()
save(fig, 'fig10_36_redraw.png')

# ================================================================
# 图 10-37 发射无线电短波的电路示意图（振荡电偶极子天线）
# ================================================================
fig, ax = plt.subplots(figsize=(5.2, 3.4), dpi=100)
ax.plot([2.6, 2.6], [1.2, 3.2], color='#1F2937', lw=2.4)
ax.add_patch(Circle((2.6, 2.9), 0.1, color=RED, zorder=5))
ax.add_patch(Circle((2.6, 1.5), 0.1, color=BLUE, zorder=5))
ax.plot([2.6, 2.6], [1.2, 0.75], color='#1F2937', lw=1.6)
th = np.linspace(-np.pi / 2, 3 * np.pi / 2, 80)
ax.plot(2.6 + 0.3 * np.cos(th), 0.45 + 0.3 * np.sin(th), color='#1F2937', lw=1.4)
ax.plot(1.5 + 0.3 * np.cos(th), 0.45 + 0.3 * np.sin(th), color='#1F2937', lw=1.4)
ax.plot([1.5, 1.5], [0.75, 1.15], color='#1F2937', lw=1.6)
ax.plot([1.35, 1.65], [1.15, 1.15], color='#1F2937', lw=2.2)
ax.plot([1.4, 1.6], [1.32, 1.32], color='#1F2937', lw=1.6)
ax.plot([1.5, 1.5], [1.32, 1.7], color='#1F2937', lw=1.6)
ax.plot(1.5 + 0.22 * np.cos(th), 1.92 + 0.22 * np.sin(th), color='#1F2937', lw=1.4)
ax.plot([1.5, 2.6], [2.14, 2.14], color='#1F2937', lw=1.6)
ax.plot([2.6, 2.6], [2.14, 2.35], color='#1F2937', lw=1.6)
ax.text(2.9, 2.2, '天线（振荡电偶极子）', fontsize=10.5)
ax.text(0.95, 1.9, 'L', fontsize=12, style='italic')
ax.text(1.72, 1.12, 'C', fontsize=12, style='italic')
ax.text(2.05, -0.05, 'LC 振荡源（耦合馈电）', fontsize=10, ha='center', color=GRAY)
ax.set_xlim(0.3, 4.6); ax.set_ylim(-0.5, 3.5); ax.axis('off')
save(fig, 'fig10_37_redraw.png')

print('第二批补绘（正文 16 张）完成')
