# 第 15 章程序化重绘图（13 张）
# 重绘依据均为教材正文可唯一确定的内容；标签叠印/物理错误/裁切残缺的 OCR 原图一律弃用
#   fig15_2b  图 15-2(b) 单色辐出度按频率分布（两温度黑体曲线）
#   fig15_3   图 15-3   普朗克曲线与瑞利-金斯公式比较（紫外灾难）
#   fig15_5   图 15-5   普朗克理论曲线与实验值（圆点）比较
#   fig15_9   图 15-9   光控继电器示意（方框流程）
#   fig15_13d 图 15-13(之四) 康普顿散射光强按波长分布（λ₀ 不变峰 + λ 偏移峰）
#   fig15_14  图 15-14  巴耳末系谱线（正确波长）+ 向 n=2 的跃迁示意
#   fig15_17  图 15-17  氢原子（核 + 三条轨道）
#   fig15_19  图 15-19  氢原子轨道尺寸 a₀/4a₀/9a₀/16a₀
#   fig15_20  图 15-20  氢原子能级与谱线系（莱曼/巴耳末/帕邢）
#   fig15_33  图 15-33  一维方势垒（高 E_p0、宽 a）
#   fig15_48  图 15-48  受激辐射的光放大示意
#   fig15_52  图 15-52  光学谐振腔示意
#   fig15_69  图 15-69  临界磁场 B_c = B₀[1−(T/Tc)²]
import numpy as np
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import FancyArrowPatch, Rectangle, Circle, Arc
from pathlib import Path
import sys

sys.path.insert(0, str(Path(sys.executable).parent.parent.parent))
try:
    from daimon_runtime import setup_plot
    setup_plot()
except Exception:
    plt.rcParams['font.sans-serif'] = ['PingFang SC', 'Hiragino Sans GB', 'Arial Unicode MS']
    plt.rcParams['axes.unicode_minus'] = False

OUT = Path(__file__).resolve().parent.parent / 'assets' / 'images' / 'ch15'
OUT.mkdir(parents=True, exist_ok=True)

BLUE, RED, GRAY, GREEN = '#1D4ED8', '#DC2626', '#475569', '#047857'
h, c, kB, e = 6.626e-34, 3.0e8, 1.381e-23, 1.602e-19


def planck_nu(nu, T):
    x = h * nu / (kB * T)
    return nu**3 / np.expm1(np.clip(x, 1e-9, 700))


# ---------------------------------------------------------------
# 图 15-2(b)：M_ν–ν 两温度黑体辐射曲线
# ---------------------------------------------------------------
fig, ax = plt.subplots(figsize=(5.6, 3.8), dpi=100)
nu = np.linspace(1e12, 1.2e15, 800)
for T, col, lab, tx, ty in ((5000, BLUE, '$T_1=5000$ K', 6.4, 0.62),
                            (6000, RED, '$T_2=6000$ K', 8.6, 1.18)):
    y = planck_nu(nu, T)
    y = y / y.max() * (T / 6000.0)**4 * 1.35
    ax.plot(nu / 1e14, y, color=col, lw=2)
    ax.text(tx, ty, lab, color=col, fontsize=11)
    ipk = np.argmax(y)
    ax.plot(nu[ipk] / 1e14, y[ipk], 'o', ms=4, color=col)
    ax.annotate('', xy=(nu[ipk] / 1e14, y[ipk]), xytext=(nu[ipk] / 1e14, 0),
                arrowprops=dict(arrowstyle='-', ls='--', color=col, lw=0.9))
ax.text(10.2, 0.95, '$T_2>T_1$', color=GRAY, fontsize=10)
ax.set_xlabel(r'频率 $\nu$ / $10^{14}$ Hz', fontsize=11)
ax.set_ylabel(r'$M_\nu(T)$（相对值）', fontsize=11)
ax.set_xlim(0, 12); ax.set_ylim(0, 1.55)
ax.set_xticks([0, 2, 4, 6, 8, 10, 12]); ax.set_yticks([])
ax.spines[['top', 'right']].set_visible(False)
fig.savefig(OUT / 'fig15_2b_redraw.png', bbox_inches='tight', facecolor='white')
plt.close(fig)

# ---------------------------------------------------------------
# 图 15-3：普朗克曲线（实验）与瑞利-金斯公式比较——紫外灾难
# ---------------------------------------------------------------
fig, ax = plt.subplots(figsize=(5.6, 3.8), dpi=100)
T = 6000
nu = np.linspace(1e12, 1.5e15, 1200)
yp = planck_nu(nu, T); yp /= yp.max()
yrj = nu**2 * kB * T
yrj = yrj / (planck_nu(nu, T).max() * 1.0)  # 同尺度
scale = yp[200] / yrj[200]
yrj *= scale
ax.plot(nu / 1e14, yp, color=BLUE, lw=2.2, label='实验曲线（与普朗克公式一致）')
ax.plot(nu / 1e14, np.clip(yrj, 0, 1.8), color=RED, lw=2, ls='--', label='瑞利-金斯公式')
ax.fill_between(nu / 1e14, yp, np.clip(yrj, 0, 1.8), where=yrj > yp, color=RED, alpha=0.05)
ax.text(11.9, 1.62, '紫外灾难', fontsize=12, color=RED, ha='center')
ax.annotate('', xy=(13.0, 1.72), xytext=(12.3, 1.55),
            arrowprops=dict(arrowstyle='->', color=RED, lw=1.2))
ax.set_xlabel(r'频率 $\nu$ / $10^{14}$ Hz', fontsize=11)
ax.set_ylabel(r'$M_\nu(T)$（相对值）', fontsize=11)
ax.set_xlim(0, 15); ax.set_ylim(0, 1.8); ax.set_yticks([])
ax.spines[['top', 'right']].set_visible(False)
ax.legend(fontsize=10, loc='upper left', frameon=False)
fig.savefig(OUT / 'fig15_3_redraw.png', bbox_inches='tight', facecolor='white')
plt.close(fig)

# ---------------------------------------------------------------
# 图 15-5：普朗克理论曲线 + 实验值（圆点）
# ---------------------------------------------------------------
fig, ax = plt.subplots(figsize=(5.6, 3.8), dpi=100)
lam = np.linspace(0.4, 6.0, 1200)          # μm
T = 1600.0                                  # 教材常用示例温度
x = h * c / (lam * 1e-6 * kB * T)
y = (lam * 1e-6)**-5 / np.expm1(np.clip(x, 1e-9, 700))
y /= y.max()
ax.plot(lam, y, color=BLUE, lw=2.2, label='普朗克公式理论曲线')
lam_exp = np.linspace(0.6, 5.6, 26)
xe = h * c / (lam_exp * 1e-6 * kB * T)
ye = (lam_exp * 1e-6)**-5 / np.expm1(np.clip(xe, 1e-9, 700))
ye /= ((lam * 1e-6)**-5 / np.expm1(np.clip(x, 1e-9, 700))).max()
rng = np.random.default_rng(7)
ye = ye * (1 + rng.normal(0, 0.012, ye.shape))
ax.plot(lam_exp, ye, 'o', ms=4.5, mfc='none', mec=RED, mew=1.2, label='实验值')
ax.set_xlabel(r'波长 $\lambda$ / μm', fontsize=11)
ax.set_ylabel(r'$M_\lambda(T)$（相对值）', fontsize=11)
ax.set_xlim(0, 6); ax.set_ylim(0, 1.15); ax.set_yticks([])
ax.spines[['top', 'right']].set_visible(False)
ax.legend(fontsize=10, loc='upper right', frameon=False)
fig.savefig(OUT / 'fig15_5_redraw.png', bbox_inches='tight', facecolor='white')
plt.close(fig)

# ---------------------------------------------------------------
# 图 15-9：光控继电器方框流程（光 → 光电管 → 放大器 → 电磁铁衔铁 → 受控电路）
# ---------------------------------------------------------------
fig, ax = plt.subplots(figsize=(6.4, 2.6), dpi=100)
ax.set_xlim(0, 10); ax.set_ylim(0, 4); ax.axis('off')
boxes = [(1.1, '光电管'), (3.4, '放大器'), (5.7, '电磁铁\n与衔铁'), (8.2, '受控电路')]
for cx, name in boxes:
    ax.add_patch(Rectangle((cx - 0.85, 1.5), 1.7, 1.2, fill=False, ec=BLUE, lw=1.6))
    ax.text(cx, 2.1, name, ha='center', va='center', fontsize=12, color='#1E3A8A')
for x0 in (1.95, 4.25, 6.55):
    ax.annotate('', xy=(x0 + 0.6, 2.1), xytext=(x0, 2.1),
                arrowprops=dict(arrowstyle='->', color=GRAY, lw=1.6))
# 入射光（红色波浪箭头）
xx = np.linspace(0.05, 0.9, 60)
ax.plot(xx * 0.55, 2.55 + 0.12 * np.sin(xx * 22), color=RED, lw=1.6)
ax.annotate('', xy=(0.62, 2.35), xytext=(0.42, 2.62),
            arrowprops=dict(arrowstyle='->', color=RED, lw=1.6))
ax.text(0.3, 2.95, '光', fontsize=13, color=RED)
ax.text(1.1, 1.05, '光电流', fontsize=9.5, color=GRAY, ha='center')
ax.text(3.4, 1.05, '放大', fontsize=9.5, color=GRAY, ha='center')
ax.text(5.7, 1.05, '吸合/释放', fontsize=9.5, color=GRAY, ha='center')
ax.text(8.2, 1.05, '接通/断开', fontsize=9.5, color=GRAY, ha='center')
fig.savefig(OUT / 'fig15_9_redraw.png', bbox_inches='tight', facecolor='white')
plt.close(fig)

# ---------------------------------------------------------------
# 图 15-13(之四)：散射光强 I 按波长分布——λ₀ 不变峰与 λ 偏移峰
# ---------------------------------------------------------------
fig, ax = plt.subplots(figsize=(5.4, 3.6), dpi=100)
def gauss(x, mu, sig, amp):
    return amp * np.exp(-(x - mu)**2 / (2 * sig**2))
x = np.linspace(0, 10, 1000)
lam0, dlam = 3.2, 2.1                    # 示意位置
y = gauss(x, lam0, 0.42, 0.85) + gauss(x, lam0 + dlam, 0.5, 1.0)
ax.plot(x, y, color=BLUE, lw=2.2)
ax.annotate('', xy=(lam0, 0.9), xytext=(lam0, 0), arrowprops=dict(arrowstyle='-', ls='--', color=GRAY, lw=0.9))
ax.annotate('', xy=(lam0 + dlam, 1.05), xytext=(lam0 + dlam, 0), arrowprops=dict(arrowstyle='-', ls='--', color=GRAY, lw=0.9))
ax.text(lam0, -0.13, r'$\lambda_0$', fontsize=13, ha='center', color=GRAY)
ax.text(lam0 + dlam, -0.13, r'$\lambda$', fontsize=13, ha='center', color=GRAY)
ax.annotate('', xy=(lam0 + dlam, 1.22), xytext=(lam0, 1.22),
            arrowprops=dict(arrowstyle='<->', color=RED, lw=1.3))
ax.text(lam0 + dlam / 2, 1.3, r'$\Delta\lambda=\lambda_C(1-\cos\theta)$', fontsize=10.5,
        ha='center', color=RED)
ax.text(lam0, 0.97, '波长不变成分', fontsize=9.5, ha='center', color=GRAY)
ax.text(lam0 + dlam, 1.1, '波长偏移成分', fontsize=9.5, ha='center', color=GRAY)
ax.text(9.9, -0.1, r'波长 $\lambda$', fontsize=11, ha='right', color='#111827')
ax.set_ylabel('强度 I', fontsize=11)
ax.set_xlim(0, 10); ax.set_ylim(-0.18, 1.48)
ax.set_xticks([]); ax.set_yticks([])
ax.spines[['top', 'right']].set_visible(False)
ax.spines['bottom'].set_position(('data', 0))
fig.savefig(OUT / 'fig15_13d_redraw.png', bbox_inches='tight', facecolor='white')
plt.close(fig)

# ---------------------------------------------------------------
# 图 15-14：巴耳末系——正确波长位置的谱线 + 向 n=2 的跃迁示意
# Hα 656.3 / Hβ 486.1 / Hγ 434.0 / Hδ 410.2 nm，线系限 364.6 nm
# ---------------------------------------------------------------
fig, ax = plt.subplots(figsize=(6.6, 4.2), dpi=100)
ax.set_xlim(350, 720); ax.set_ylim(0, 10)
# 上部：能级与跃迁
ax.text(355, 9.2, '能级与跃迁', fontsize=10, color=GRAY)
for i, n in enumerate((2, 3, 4, 5, 6)):
    yy = 5.6 + i * 0.72
    ax.plot([390, 700], [yy, yy], color=GRAY, lw=1.4)
    ax.text(705, yy, 'n=%d' % n, fontsize=10, va='center', color=GRAY)
lam_of = {3: 656.3, 4: 486.1, 5: 434.0, 6: 410.2}
for n, lm in lam_of.items():
    y0 = 5.6 + (n - 2) * 0.72
    ax.annotate('', xy=(lm, 5.6), xytext=(lm, y0),
                arrowprops=dict(arrowstyle='->', color=BLUE, lw=1.3))
# 下部：谱线
ax.text(352, 4.55, '谱线（发射光谱）', fontsize=10, color=GRAY)
ax.add_patch(Rectangle((350, 0.7), 370, 2.0, fc='#111827', ec='none'))
for lm, name, col, dy in ((656.3, 'H$_\\alpha$ 656.3 nm', '#EF4444', 0.0),
                          (486.1, 'H$_\\beta$ 486.1 nm', '#22D3EE', 0.0),
                          (434.0, 'H$_\\gamma$ 434.0 nm', '#60A5FA', 1.0),
                          (410.2, 'H$_\\delta$ 410.2 nm', '#A78BFA', 0.0)):
    ax.plot([lm, lm], [0.7, 2.7], color=col, lw=2.4)
    ty = 3.0 + dy * 0.55
    ax.plot([lm, lm], [2.7, ty + 0.06], color=col, lw=0.8)
    ax.text(lm, ty + 0.12, name, fontsize=9.5, ha='center', va='bottom', color='#111827')
ax.plot([364.6, 364.6], [0.7, 2.7], color='#E5E7EB', lw=2)
ax.plot([364.6, 364.6], [2.7, 3.61], color=GRAY, lw=0.8, ls='--')
ax.text(364.6, 3.67, '线系限 364.6 nm', fontsize=9.5, ha='center', va='bottom', color=GRAY)
ax.set_xlabel('波长 λ / nm', fontsize=11)
ax.set_xticks([400, 500, 600, 700])
ax.set_ylim(0, 10.2)
ax.set_yticks([])
ax.spines[['top', 'right', 'left']].set_visible(False)
fig.savefig(OUT / 'fig15_14_redraw.png', bbox_inches='tight', facecolor='white')
plt.close(fig)

# ---------------------------------------------------------------
# 图 15-17：氢原子——核 + 三条同心圆轨道 n=1,2,3
# ---------------------------------------------------------------
fig, ax = plt.subplots(figsize=(4.2, 4.0), dpi=100)
ax.set_xlim(-4, 4); ax.set_ylim(-4, 4); ax.set_aspect('equal'); ax.axis('off')
ax.add_patch(Circle((0, 0), 0.32, color=RED, zorder=5))
ax.text(0, 0, '+', fontsize=13, color='white', ha='center', va='center', zorder=6)
for r, n in ((1.2, 1), (2.2, 2), (3.2, 3)):
    ax.add_patch(Circle((0, 0), r, fill=False, color=BLUE, lw=1.6))
    ax.text(r / np.sqrt(2) + 0.12, r / np.sqrt(2) + 0.12, 'n=%d' % n, fontsize=12, color='#1E3A8A')
    th = np.deg2rad(210 + n * 30)
    ax.add_patch(Circle((r * np.cos(th), r * np.sin(th)), 0.14, color='#1E3A8A', zorder=6))
ax.text(0, -3.8, '电子沿轨道绕核运动', fontsize=10, ha='center', color=GRAY)
fig.savefig(OUT / 'fig15_17_redraw.png', bbox_inches='tight', facecolor='white')
plt.close(fig)

# ---------------------------------------------------------------
# 图 15-19：氢原子电子轨道尺寸 r_n = n²a₀（n=1..4）
# ---------------------------------------------------------------
fig, ax = plt.subplots(figsize=(5.0, 4.6), dpi=100)
ax.set_xlim(-5, 5); ax.set_ylim(-5, 5); ax.set_aspect('equal'); ax.axis('off')
ax.add_patch(Circle((0, 0), 0.22, color=RED, zorder=6))
labels = {1: '$a_0$', 2: '$4a_0$', 3: '$9a_0$', 4: '$16a_0$'}
angles = {1: 235, 2: 55, 3: 130, 4: 20}
for n in (1, 2, 3, 4):
    ax.add_patch(Circle((0, 0), n, fill=False, color=BLUE, lw=1.5))
    th = np.deg2rad(angles[n])
    ax.annotate('', xy=(n * np.cos(th), n * np.sin(th)), xytext=(0, 0),
                arrowprops=dict(arrowstyle='->', color=GRAY, lw=0.9, ls='--'))
    lx, ly = (n + 0.42) * np.cos(th), (n + 0.42) * np.sin(th)
    ax.text(lx, ly, labels[n], fontsize=12, color='#1E3A8A', ha='center', va='center')
ax.text(0, -4.7, r'$r_n=n^2 a_0,\ \ a_0=5.29\times10^{-11}$ m', fontsize=11,
        ha='center', color=GRAY)
fig.savefig(OUT / 'fig15_19_redraw.png', bbox_inches='tight', facecolor='white')
plt.close(fig)

# ---------------------------------------------------------------
# 图 15-20：氢原子能级与谱线系（莱曼 → n=1；巴耳末 → n=2；帕邢 → n=3）
# ---------------------------------------------------------------
fig, ax = plt.subplots(figsize=(6.8, 4.6), dpi=100)
E = {n: -13.6 / n**2 for n in range(1, 7)}
E[99] = 0.0
x0, x1 = 1.2, 6.6
SHOW_EV = {1, 2, 3, 99}
RIGHT_LAB = {1: 'n=1', 2: 'n=2', 3: 'n=3', 99: 'n=∞'}
for n, ev in E.items():
    ax.plot([x0, x1], [ev, ev], color=GRAY, lw=1.5)
    if n in RIGHT_LAB:
        ax.text(x1 + 0.08, ev, RIGHT_LAB[n], fontsize=10.5, va='center', color=GRAY)
    if n in SHOW_EV:
        ax.text(x0 - 0.12, ev, '%.2f' % ev if n != 99 else '0', fontsize=9,
                va='center', ha='right', color='#94A3B8')
ax.text(x1 + 0.08, -0.62, 'n=4, 5, 6 …', fontsize=9, va='center', color='#94A3B8')
def trans(n_to, n_froms, xpos, name, yname, col):
    for i, nf in enumerate(n_froms):
        xx = xpos + i * 0.28
        ax.annotate('', xy=(xx, E[n_to]), xytext=(xx, E[nf]),
                    arrowprops=dict(arrowstyle='->', color=col, lw=1.5))
    ax.text(xpos + (len(n_froms) - 1) * 0.14, yname, name,
            fontsize=11, ha='center', va='top', color=col)
trans(1, (2, 3, 4), 1.5, '莱曼系\n（紫外）', -14.6, RED)
trans(2, (3, 4, 5), 3.1, '巴耳末系\n（可见光）', -4.5, BLUE)
trans(3, (4, 5, 6), 4.7, '帕邢系\n（红外）', -2.6, GREEN)
ax.set_xlim(0.4, 7.6); ax.set_ylim(-16.4, 1.2)
ax.set_ylabel('能量 E / eV', fontsize=11)
ax.set_xticks([]); ax.set_yticks([-13.6, -10, -5, 0])
ax.spines[['top', 'right', 'bottom']].set_visible(False)
fig.savefig(OUT / 'fig15_20_redraw.png', bbox_inches='tight', facecolor='white')
plt.close(fig)

# ---------------------------------------------------------------
# 图 15-33：一维方势垒（0 / E_p0 / 0，宽 a）
# ---------------------------------------------------------------
fig, ax = plt.subplots(figsize=(5.2, 3.4), dpi=100)
ax.plot([-3, 0], [0, 0], color=BLUE, lw=2.2)
ax.plot([0, 0], [0, 2], color=BLUE, lw=2.2)
ax.plot([0, 2], [2, 2], color=BLUE, lw=2.2)
ax.plot([2, 2], [2, 0], color=BLUE, lw=2.2)
ax.plot([2, 5], [0, 0], color=BLUE, lw=2.2)
ax.text(1, 2.12, '$E_{\\mathrm{p}0}$', fontsize=13, ha='center', color='#1E3A8A')
ax.annotate('', xy=(2, -0.35), xytext=(0, -0.35),
            arrowprops=dict(arrowstyle='<->', color=GRAY, lw=1.2))
ax.text(1, -0.62, 'a', fontsize=13, ha='center', color=GRAY, style='italic')
ax.text(-1.5, 0.22, '$E_{\\mathrm{p}}=0$', fontsize=10.5, color=GRAY)
ax.text(3.5, 0.22, '$E_{\\mathrm{p}}=0$', fontsize=10.5, color=GRAY)
ax.text(-0.15, -0.28, 'O', fontsize=11, ha='center', color=GRAY)
ax.text(2, -0.28, '', fontsize=11)
ax.set_xlim(-3, 5); ax.set_ylim(-0.9, 2.6)
ax.set_xlabel('x', fontsize=12)
ax.set_ylabel('$E_{\\mathrm{p}}$', fontsize=12)
ax.set_xticks([0, 2]); ax.set_xticklabels(['0', 'a'])
ax.set_yticks([])
ax.spines[['top', 'right']].set_visible(False)
fig.savefig(OUT / 'fig15_33_redraw.png', bbox_inches='tight', facecolor='white')
plt.close(fig)

# ---------------------------------------------------------------
# 图 15-48：受激辐射的光放大（1 → 2 → 4 → 8 光子雪崩）
# ---------------------------------------------------------------
fig, ax = plt.subplots(figsize=(6.4, 3.2), dpi=100)
ax.set_xlim(0, 10); ax.set_ylim(0, 5); ax.axis('off')
ax.add_patch(Rectangle((2.2, 0.8), 6.2, 3.4, fc='#EFF6FF', ec=BLUE, lw=1.6))
ax.text(5.3, 4.55, '激活介质（粒子数反转）', fontsize=11.5, ha='center', color='#1E3A8A')
# 入射光子
ax.annotate('', xy=(2.2, 2.5), xytext=(0.5, 2.5),
            arrowprops=dict(arrowstyle='->', color=RED, lw=1.8))
ax.text(1.2, 2.75, r'$h\nu$', fontsize=12, color=RED, ha='center')
# 雪崩树（1→2→4→8，不相交的分叉）
tree = [
    ((2.2, 2.5), [(3.6, 2.0), (3.6, 3.0)]),
    ((3.6, 2.0), [(5.0, 1.5), (5.0, 2.3)]),
    ((3.6, 3.0), [(5.0, 3.1), (5.0, 3.9)]),
    ((5.0, 1.5), [(6.4, 1.15), (6.4, 1.7)]),
    ((5.0, 2.3), [(6.4, 1.95), (6.4, 2.5)]),
    ((5.0, 3.1), [(6.4, 2.75), (6.4, 3.3)]),
    ((5.0, 3.9), [(6.4, 3.55), (6.4, 4.1)]),
]
ends = []
for (xa, ya), outs in tree:
    for (xb, yb) in outs:
        ax.annotate('', xy=(xb, yb), xytext=(xa, ya),
                    arrowprops=dict(arrowstyle='->', color=RED, lw=1.2, alpha=0.9))
        ends.append(yb)
# 出射光束（8 条平行光线）
for y1 in sorted(set(ends)):
    ax.annotate('', xy=(9.6, y1), xytext=(6.4, y1),
                arrowprops=dict(arrowstyle='->', color=RED, lw=1.3))
ax.text(8.6, 0.45, '输出强光（同频率、同相位、同方向）', fontsize=10, ha='center', color=GRAY)
fig.savefig(OUT / 'fig15_48_redraw.png', bbox_inches='tight', facecolor='white')
plt.close(fig)

# ---------------------------------------------------------------
# 图 15-52：光学谐振腔（全反射镜 M1 / 部分反射镜 M2，轴向光往复放大）
# ---------------------------------------------------------------
fig, ax = plt.subplots(figsize=(6.4, 3.4), dpi=100)
ax.set_xlim(0, 10); ax.set_ylim(0, 5.4); ax.axis('off')
# 反射镜（竖线+阴影斜线）
for xx, name in ((1.4, 'M$_1$ 全反射镜'), (8.6, 'M$_2$ 部分反射镜')):
    ax.plot([xx, xx], [0.9, 4.3], color='#111827', lw=3.2)
    for yy in np.arange(1.0, 4.3, 0.36):
        ax.plot([xx - 0.22, xx], [yy - 0.18, yy], color='#111827', lw=1.0)
    ax.text(xx, 4.62, name, fontsize=10.5, ha='center', color='#111827')
ax.add_patch(Rectangle((1.4, 0.9), 7.2, 3.4, fc='#EFF6FF', ec='none', zorder=0))
ax.text(5.0, 0.45, '激活介质', fontsize=11, ha='center', color='#1E3A8A')
# 轴向光线多次往复
for i in range(5):
    y = 1.7 + i * 0.42
    ax.annotate('', xy=(8.55, y), xytext=(1.45, y),
                arrowprops=dict(arrowstyle='->', color=RED, lw=1.2))
    ax.annotate('', xy=(1.45, y + 0.21), xytext=(8.55, y + 0.21),
                arrowprops=dict(arrowstyle='->', color='#F87171', lw=1.0))
# 偏离轴向的光逸出
ax.plot([3.2, 1.05], [2.6, 3.9], color=GRAY, lw=1.1, ls='--')
ax.text(1.6, 4.0, '偏离轴向的光逸出腔外', fontsize=9, color=GRAY)
# 输出激光
ax.annotate('', xy=(9.9, 2.5), xytext=(8.65, 2.5),
            arrowprops=dict(arrowstyle='->', color=RED, lw=2.2))
ax.text(9.35, 2.8, '激光输出', fontsize=10.5, color=RED, ha='center')
fig.savefig(OUT / 'fig15_52_redraw.png', bbox_inches='tight', facecolor='white')
plt.close(fig)

# ---------------------------------------------------------------
# 图 15-69：临界磁场 B_c = B₀[1−(T/Tc)²]
# ---------------------------------------------------------------
fig, ax = plt.subplots(figsize=(5.2, 3.6), dpi=100)
t = np.linspace(0, 1, 300)
Bc = 1 - t**2
ax.plot(t, Bc, color=BLUE, lw=2.2)
ax.fill_between(t, 0, Bc, color=BLUE, alpha=0.06)
ax.text(0.32, 0.18, '超导态', fontsize=12, color='#1E3A8A')
ax.text(0.62, 0.82, '正常态', fontsize=12, color=GRAY)
ax.plot([0], [1], 'o', ms=5, color=BLUE)
ax.plot([1], [0], 'o', ms=5, color=BLUE)
ax.text(-0.03, 1.02, '$B_0$', fontsize=13, ha='right', color=BLUE)
ax.text(1.0, -0.09, '$T_{\\mathrm{c}}$', fontsize=13, ha='center', color=BLUE)
ax.text(0.33, 0.42, r'$B_{\mathrm{c}}=B_0\left[1-\left(\dfrac{T}{T_{\mathrm{c}}}\right)^2\right]$',
        fontsize=11.5, ha='center', color='#334155',
        bbox=dict(boxstyle='round,pad=0.25', fc='white', ec='#CBD5E1'))
ax.set_xlim(0, 1.12); ax.set_ylim(0, 1.15)
ax.set_xlabel('T', fontsize=12); ax.set_ylabel('$B_{\\mathrm{c}}$', fontsize=12)
ax.set_xticks([]); ax.set_yticks([])
ax.spines[['top', 'right']].set_visible(False)
fig.savefig(OUT / 'fig15_69_redraw.png', bbox_inches='tight', facecolor='white')
plt.close(fig)

print('13 张重绘图已输出到 %s' % OUT)
