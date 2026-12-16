# -*- coding: utf-8 -*-
"""
第 11 章插图修正：重绘 6 张确认有误的图 + 题注规范化 + 生成审查台账。
重绘直接覆盖同名 PNG（ch11.json 的 src 不变）。
"""
import json, math, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(Path(sys.executable).parent.parent.parent))
from daimon_runtime import setup_plot
setup_plot()
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.patches import Circle, Polygon as MplPolygon

IMG = ROOT / 'assets/images/ch11'
DATA = ROOT / 'data/chapters/ch11.json'

doc = json.load(open(DATA, encoding='utf-8'))
fig_blocks = []
def walk(blocks):
    for b in blocks:
        if not isinstance(b, dict):
            continue
        if b.get('type') == 'figure':
            fig_blocks.append(b)
        for k in ('blocks', 'children', 'content', 'items', 'steps'):
            if isinstance(b.get(k), list):
                walk(b[k])
walk(doc.get('blocks', []))

def find(prefix):
    # 前缀后不得紧跟数字，避免 '图 11-1' 误中 '图 11-11'
    prefix = prefix.rstrip()
    pat = re.compile('^' + re.escape(prefix) + r'(?![0-9])')
    hits = [b for b in fig_blocks if pat.match(b.get('caption') or '')]
    assert len(hits) == 1, f'{prefix} 命中 {len(hits)} 个图块'
    return hits[0]

def src_of(block):
    return IMG / block['src'].split('/')[-1]

BLUE, RED, GRAY = '#1f4fd8', '#d83a1f', '#666666'

def save(fig, block):
    path = src_of(block)
    fig.savefig(path, dpi=120, bbox_inches='tight', pad_inches=0.15, facecolor='white')
    plt.close(fig)
    print('重绘 ->', path.name)

# ---------- 图 11-6 杨氏双缝干涉条纹的计算 ----------
def fig_11_6():
    b = find('图 11-6 ')
    d, D, xP = 1.0, 9.0, 1.6
    S1, S2 = np.array([0, d/2]), np.array([0, -d/2])
    P = np.array([D, xP]); O = np.array([D, 0.0]); M = np.array([0.0, 0.0])
    fig, ax = plt.subplots(figsize=(8, 4.2))
    ax.plot([S1[0], P[0]], [S1[1], P[1]], color=BLUE, lw=1.6)
    ax.plot([S2[0], P[0]], [S2[1], P[1]], color=BLUE, lw=1.6)
    ax.plot([M[0], O[0]], [M[1], O[1]], color=GRAY, ls='--', lw=1.0)
    ax.plot([D, D], [-1.2, 2.4], color='black', lw=2.5)
    ax.scatter(*zip(S1, S2), color='black', zorder=5, s=28)
    ax.scatter([P[0]], [P[1]], color=RED, zorder=5, s=28)
    ax.scatter([O[0]], [O[1]], color='black', zorder=5, s=18)
    # 光程差：从 S2 向 r1 作垂线
    dir1 = (P - S1) / np.linalg.norm(P - S1)
    T = S1 + np.dot(S2 - S1, dir1) * dir1
    ax.plot([S1[0], T[0]], [S1[1], T[1]], color=RED, lw=3.0)
    ax.plot([S2[0], T[0]], [S2[1], T[1]], color=GRAY, ls=':', lw=1.2)
    ax.annotate('', xy=S1, xytext=S2, arrowprops=dict(arrowstyle='<->', color='black', lw=1.2))
    ax.annotate('', xy=[D-0.3, -1.6], xytext=[0.3, -1.6],
                arrowprops=dict(arrowstyle='<->', color='black', lw=1.2))
    th = math.degrees(math.atan2(xP, D))
    ax.add_patch(matplotlib.patches.Arc(M, 3.2, 3.2, angle=0, theta1=0, theta2=th, color=GRAY))
    ax.text(-0.35, d/2, '$S_1$', fontsize=13, ha='right')
    ax.text(-0.35, -d/2, '$S_2$', fontsize=13, ha='right')
    ax.text(-0.55, 0, 'd', fontsize=13, ha='right', va='center')
    ax.text(D+0.15, xP, 'P', fontsize=13, va='center')
    ax.text(D+0.15, 0, "O'", fontsize=13, va='center')
    ax.text(4.5, -1.95, 'D（缝到屏的距离）', fontsize=11, ha='center')
    ax.text(2.2, 0.32, 'θ', fontsize=13)
    ax.text(4.7, 1.28, '$r_1$', fontsize=12, color=BLUE)
    ax.text(4.7, 0.55, '$r_2$', fontsize=12, color=BLUE)
    ax.text(0.75, 0.28, 'Δr', fontsize=12, color=RED, weight='bold')
    ax.text(4.5, 2.55, 'Δr = $r_2$ − $r_1$ ≈ d sin θ，  x ≈ D tan θ ≈ D sin θ',
            fontsize=13, ha='center', color='#222222')
    ax.set_xlim(-1.6, 11.2); ax.set_ylim(-2.4, 3.0)
    ax.set_aspect('equal'); ax.axis('off')
    save(fig, b)

# ---------- 图 11-19 劈尖干涉条纹的形成 ----------
def fig_11_19():
    b = find('图 11-19 ')
    L, Dend, y0 = 10.0, 1.4, 0.6
    fig, ax = plt.subplots(figsize=(8, 4.0))
    # 下板、上板（接触于左端 O）
    ax.add_patch(plt.Rectangle((0, y0-0.45), L, 0.45, facecolor='#e8e8e8', edgecolor='black', lw=1.2))
    ax.plot([0, L], [y0, y0], color='black', lw=1.2)
    ax.add_patch(MplPolygon([(0, y0), (L, y0+Dend), (L, y0+Dend+0.45), (0, y0+0.45)],
                            closed=True, facecolor='#e8e8e8', edgecolor='black', lw=1.2, alpha=0.96))
    ax.scatter([0], [y0], color='black', zorder=6, s=24)
    ax.annotate('O：接触处为暗纹（半波损失）', xy=(0.05, y0+0.02), xytext=(-2.0, y0+1.7),
                fontsize=10.5, color=RED, ha='left',
                arrowprops=dict(arrowstyle='->', color=RED, lw=1.0))
    # 端厚 D、长度 L、局部厚度 d
    ax.annotate('', xy=(L+0.45, y0), xytext=(L+0.45, y0+Dend),
                arrowprops=dict(arrowstyle='<->', color='black', lw=1.2))
    ax.text(L+0.65, y0+Dend/2, 'D', fontsize=13, va='center')
    ax.annotate('', xy=(L, y0-0.75), xytext=(0, y0-0.75),
                arrowprops=dict(arrowstyle='<->', color='black', lw=1.2))
    ax.text(L/2, y0-1.05, 'L（劈尖长度）', fontsize=11, ha='center')
    xx = 5.6
    dy = y0 + Dend*xx/L
    ax.annotate('', xy=(xx, y0), xytext=(xx, dy),
                arrowprops=dict(arrowstyle='<->', color=BLUE, lw=1.4))
    ax.text(xx+0.18, (y0+dy)/2, 'd', fontsize=13, color=BLUE, va='center')
    # 入射/反射光（移到 d 标注右侧，避免拥挤）
    xr = 7.6
    dr_ = y0 + Dend*xr/L
    ax.annotate('', xy=(xr-0.55, dr_+0.14), xytext=(xr-0.55, dr_+1.35),
                arrowprops=dict(arrowstyle='->', color=RED, lw=1.6))
    ax.annotate('', xy=(xr-0.2, dr_+1.35), xytext=(xr-0.2, dr_+0.16),
                arrowprops=dict(arrowstyle='->', color=RED, lw=1.6))
    ax.annotate('', xy=(xr+0.25, dr_+1.35), xytext=(xr+0.25, y0+0.08),
                arrowprops=dict(arrowstyle='->', color='#e09000', lw=1.6))
    ax.text(xr-0.55, dr_+1.5, '入射光（近垂直）', fontsize=10.5, ha='center')
    ax.text(xr-0.48, dr_+0.55, '1', fontsize=12, color=RED)
    ax.text(xr+0.42, dr_+0.55, '2', fontsize=12, color='#e09000')
    ax.text(5.0, y0-1.75,
            '条纹间距 b = λL / (2nD)    （n 为劈内介质折射率，空气劈 n = 1）',
            fontsize=12.5, ha='center', color='#222222')
    ax.set_xlim(-4.2, 11.6); ax.set_ylim(y0-2.1, y0+Dend+2.2)
    ax.set_aspect('equal'); ax.axis('off')
    save(fig, b)

# ---------- 图 11-22(b) 牛顿环干涉图样 ----------
def fig_11_22():
    b = find('图 11-22(b)')
    fig, ax = plt.subplots(figsize=(5.6, 5.2))
    for k in range(1, 15):
        ax.add_patch(Circle((0, 0), math.sqrt(k), fill=False,
                            edgecolor=BLUE, lw=1.6))
    ax.add_patch(Circle((0, 0), 0.22, facecolor='#222222', edgecolor='none'))
    ax.text(0, -4.45, '中心暗斑（半波损失）', fontsize=11, ha='center')
    ax.text(0, 4.35, '环半径 r_k ∝ √k，条纹向外变密', fontsize=12, ha='center', color='#222222')
    ax.set_xlim(-4.4, 4.4); ax.set_ylim(-4.9, 4.8)
    ax.set_aspect('equal'); ax.axis('off')
    save(fig, b)

# ---------- 图 11-27(b) 多边形孔衍射图样 ----------
def fig_11_27():
    b = find('图 11-27(b)')
    fig, (a1, a2) = plt.subplots(1, 2, figsize=(8.4, 4.4))
    ang = np.linspace(0, 2*np.pi, 6)[:-1] + np.pi/2
    pts = np.c_[np.cos(ang), np.sin(ang)]
    a1.add_patch(MplPolygon(pts, closed=True, fill=False, edgecolor='black', lw=2))
    a1.add_patch(MplPolygon(pts*0.999, closed=True, facecolor='white', edgecolor='none'))
    a1.text(0, -1.55, '多边形孔（五边形）', fontsize=12, ha='center')
    a1.set_xlim(-1.8, 1.8); a1.set_ylim(-1.9, 1.6)
    a1.set_aspect('equal'); a1.axis('off')
    # 衍射图样：过中心、垂直于各边的芒线（五边形 5 个边方向 → 10 条芒）
    a2.set_facecolor('#101018')
    for i in range(5):
        e = pts[(i+1) % 5] - pts[i]
        n = np.array([-e[1], e[0]]) / np.linalg.norm(e)
        for half, a_ in ((2.6, 0.16), (1.9, 0.30), (1.3, 0.55), (0.8, 0.85)):
            a2.plot([-half*n[0], half*n[0]], [-half*n[1], half*n[1]],
                    color='#dfe6ff', lw=7*half/2.6, alpha=a_, solid_capstyle='round')
    a2.add_patch(Circle((0, 0), 0.14, facecolor='white', edgecolor='none'))
    a2.text(0, -3.15, '衍射图样：芒线过中心且垂直于各边', fontsize=11.5,
            ha='center', color='white')
    a2.set_xlim(-3.0, 3.0); a2.set_ylim(-3.4, 3.0)
    a2.set_aspect('equal'); a2.axis('off')
    fig.subplots_adjust(wspace=0.15)
    save(fig, b)

# ---------- 图 11-39 多缝干涉光强分布 ----------
def fig_11_39():
    b = find('图 11-39 ')
    Ns = [1, 2, 3, 5, 6, 20]
    phi = np.linspace(-3.6*np.pi, 3.6*np.pi, 40001)  # φ = π d sinθ/λ
    beta = phi / 4.0                                  # d = 4b → β = (b/d)φ
    env = np.sinc(beta/np.pi)**2
    fig, axes = plt.subplots(6, 1, figsize=(7.6, 8.6), sharex=True)
    for ax, N in zip(axes, Ns):
        with np.errstate(divide='ignore', invalid='ignore'):
            interf = (np.sin(N*phi/2) / (N*np.sin(phi/2)))**2
        interf = np.nan_to_num(interf, nan=1.0)
        I = env * interf
        I /= I.max()
        ax.plot(phi/np.pi, I, color=BLUE, lw=1.0)
        ax.fill_between(phi/np.pi, 0, I, color=BLUE, alpha=0.18)
        ax.set_ylim(0, 1.15); ax.set_yticks([])
        ax.text(0.012, 0.62, f'N = {N}', transform=ax.transAxes, fontsize=12)
        ax.spines[['top', 'right', 'left']].set_visible(False)
    axes[-1].set_xlabel('φ / π  =  d sinθ / λ（以波长为单位的程差）', fontsize=11.5)
    axes[0].set_title('多缝干涉光强分布（含单缝衍射包络，d = 4b；各图各自归一）', fontsize=12)
    fig.subplots_adjust(hspace=0.12)
    save(fig, b)

# ---------- 图 11-61(b) 自然光通过方解石时 o 光、e 光的偏振 ----------
def fig_11_61():
    b = find('图 11-61(b)')
    fig, ax = plt.subplots(figsize=(8.2, 4.2))
    # 方解石晶体（平行四边形）
    ax.add_patch(MplPolygon([(0, 0), (6.4, 0), (7.6, 3.0), (1.2, 3.0)], closed=True,
                            facecolor='#f2f2f2', edgecolor='black', lw=1.4))
    # 光轴方向
    ax.annotate('', xy=(5.6, 2.55), xytext=(2.2, 0.55),
                arrowprops=dict(arrowstyle='->', color=GRAY, ls='--', lw=1.3))
    ax.text(5.7, 2.6, '光轴', fontsize=12, color=GRAY)
    # 入射自然光
    ax.annotate('', xy=(1.7, 1.85), xytext=(-1.4, 1.85),
                arrowprops=dict(arrowstyle='->', color=BLUE, lw=1.8))
    ax.text(-1.5, 2.15, '自然光', fontsize=12)
    # o 光：直射，振动 ⊥ 主截面（用 ⊙ 点表示）
    ax.plot([1.7, 7.0], [1.85, 1.85], color=BLUE, lw=1.8)
    for xx in np.arange(2.4, 7.0, 0.55):
        ax.text(xx, 1.85, '⊙', fontsize=10, ha='center', va='center', color=RED)
    ax.annotate('', xy=(9.3, 1.85), xytext=(7.0, 1.85),
                arrowprops=dict(arrowstyle='->', color=BLUE, lw=1.8))
    ax.text(9.4, 1.85, 'o 光（振动 ⊥ 主截面）', fontsize=11.5, va='center')
    # e 光：在晶体内偏折，出射后与 o 光平行，振动在主截面内（↔）
    ax.plot([1.7, 4.1], [1.85, 2.75], color='#e09000', lw=1.8)
    ax.plot([4.1, 7.15], [2.75, 2.75], color='#e09000', lw=1.8)
    for xx in np.arange(4.5, 7.1, 0.55):
        ax.text(xx, 2.75, '↔', fontsize=10, ha='center', va='center', color=RED)
    ax.annotate('', xy=(9.3, 2.75), xytext=(7.15, 2.75),
                arrowprops=dict(arrowstyle='->', color='#e09000', lw=1.8))
    ax.text(9.4, 2.75, 'e 光（振动在主截面内）', fontsize=11.5, va='center')
    ax.text(3.2, 0.35, '方解石', fontsize=12, ha='center')
    ax.set_xlim(-2.2, 13.6); ax.set_ylim(-0.5, 3.6)
    ax.set_aspect('equal'); ax.axis('off')
    save(fig, b)

fig_11_6(); fig_11_19(); fig_11_22(); fig_11_27(); fig_11_39(); fig_11_61()

# ============================================================
# 第二轮：修复画布边距不足导致的右/上/下缘裁切（并中文化）
# ============================================================

def fig_11_5():
    """杨氏双缝干涉实验装置：光源 → 单缝 → 双缝 → 观察屏。"""
    b = find('图 11-5')
    fig, ax = plt.subplots(figsize=(8.4, 3.8))
    ax.add_patch(Circle((0.6, 0), 0.32, fill=False, lw=1.5))
    ax.text(0.6, 0, 'L', fontsize=13, ha='center', va='center')
    ax.text(0.6, -0.66, '光源', fontsize=11, ha='center')
    ax.plot([2.4, 2.4], [-1.4, -0.12], color='black', lw=2.5)
    ax.plot([2.4, 2.4], [0.12, 1.4], color='black', lw=2.5)
    ax.text(2.4, -1.75, '单缝 S', fontsize=11, ha='center')
    ax.annotate('', xy=(2.25, 0), xytext=(1.05, 0),
                arrowprops=dict(arrowstyle='->', color=BLUE, lw=1.6))
    ax.plot([4.6, 4.6], [-1.4, -0.68], color='black', lw=2.5)
    ax.plot([4.6, 4.6], [-0.32, 0.32], color='black', lw=2.5)
    ax.plot([4.6, 4.6], [0.68, 1.4], color='black', lw=2.5)
    ax.text(4.38, 0.5, '$S_1$', fontsize=12, ha='right')
    ax.text(4.38, -0.5, '$S_2$', fontsize=12, ha='right')
    ax.text(4.6, -1.75, '双缝', fontsize=11, ha='center')
    for sy in (0.5, -0.5):
        ax.annotate('', xy=(4.5, sy), xytext=(2.5, 0),
                    arrowprops=dict(arrowstyle='->', color=BLUE, lw=1.0, alpha=0.75))
    ax.plot([7.6, 7.6], [-1.5, 1.5], color='black', lw=2.5)
    ax.text(7.6, -1.83, '观察屏', fontsize=11, ha='center')
    for sy in (0.5, -0.5):
        for yy in (1.1, 0.35, -0.35, -1.1):
            ax.annotate('', xy=(7.45, yy), xytext=(4.75, sy),
                        arrowprops=dict(arrowstyle='->', color=RED, lw=0.9, alpha=0.8))
    ax.add_patch(plt.Rectangle((7.42, -1.1), 0.16, 2.2, facecolor=RED, alpha=0.10))
    ax.text(6.05, 1.68, '两束相干光在屏上叠加', fontsize=10.5, ha='center', color=RED)
    ax.set_xlim(-0.5, 8.7); ax.set_ylim(-2.2, 2.1)
    ax.set_aspect('equal'); ax.axis('off')
    save(fig, b)

def fig_11_8():
    """双缝干涉光强分布 I = 4I₀cos²(πΔr/λ)，完整收入 ±4.5 级。"""
    b = find('图 11-8')
    x = np.linspace(-4.5, 4.5, 4001)
    fig, ax = plt.subplots(figsize=(8.0, 3.9))
    ax.plot(x, 4 * np.cos(np.pi * x) ** 2, color=BLUE, lw=1.8)
    ax.annotate('', xy=(5.2, 0), xytext=(-5.2, 0),
                arrowprops=dict(arrowstyle='->', color='black', lw=1.2))
    ax.annotate('', xy=(0, 4.75), xytext=(0, 0),
                arrowprops=dict(arrowstyle='->', color='black', lw=1.2))
    for k in range(-4, 5):
        ax.plot([k, k], [0, 0.09], color='black', lw=1.0)
        ax.text(k, -0.45, str(k), fontsize=10.5, ha='center')
    ax.text(0.16, 4.5, 'I', fontsize=13)
    ax.text(0.16, 3.8, '$4I_0$', fontsize=11)
    ax.text(5.25, -0.12, 'Δr/λ', fontsize=11.5, va='center')
    ax.set_title('I = $4I_0$ cos²(πΔr/λ)', fontsize=14)
    ax.set_xlim(-5.6, 6.6); ax.set_ylim(-1.0, 5.1)
    ax.axis('off')
    save(fig, b)

def fig_11_11():
    """空间相干性：扩展光源上各点经双缝产生的条纹彼此错开。"""
    b = find('图 11-11')
    fig, ax = plt.subplots(figsize=(8.4, 4.0))
    ax.plot([0.5, 0.5], [-1.35, 1.35], color='black', lw=3)
    ax.text(0.12, 0, '扩展\n光源', fontsize=11, ha='right', va='center')
    ax.plot([3.9, 3.9], [-1.5, -0.68], color='black', lw=2.5)
    ax.plot([3.9, 3.9], [-0.32, 0.32], color='black', lw=2.5)
    ax.plot([3.9, 3.9], [0.68, 1.5], color='black', lw=2.5)
    ax.text(3.66, 0.5, '$S_1$', fontsize=12, ha='right')
    ax.text(3.66, -0.5, '$S_2$', fontsize=12, ha='right')
    ax.text(3.9, -1.85, '双缝', fontsize=11, ha='center')
    ax.plot([7.3, 7.3], [-1.5, 1.5], color='black', lw=2.5)
    ax.text(7.3, -1.85, '屏', fontsize=11, ha='center')
    # 源点在上 → 其零级条纹在下（各套条纹错开）
    srcs = [(1.0, "$S''$", '#1f4fd8', -0.85, "$P''$"),
            (0.0, 'S', '#222222', 0.0, 'P'),
            (-1.0, "$S'$", '#0f8a3d', 0.85, "$P'$")]
    for sy, sname, c, ty, tname in srcs:
        ax.scatter([0.5], [sy], color=c, zorder=5, s=26)
        ax.text(0.68, sy, sname, fontsize=12, va='center', color=c)
        for slit in (0.5, -0.5):
            ax.plot([0.5, 3.9], [sy, slit], color=c, lw=0.9, alpha=0.6)
            ax.plot([3.9, 7.3], [slit, ty], color=c, lw=0.9, alpha=0.6)
        ax.scatter([7.3], [ty], color=c, zorder=5, s=26)
        ax.text(7.48, ty, tname, fontsize=12, va='center', color=c)
    ax.text(4.3, 1.78, '各套干涉条纹彼此错开（空间相干性）', fontsize=11, ha='center')
    ax.set_xlim(-0.6, 8.4); ax.set_ylim(-2.3, 2.2)
    ax.set_aspect('equal'); ax.axis('off')
    save(fig, b)

def fig_11_15():
    """平行光斜入射过透镜：同一波面上各点到焦点 F 光程相等。"""
    b = find('图 11-15')
    fig, ax = plt.subplots(figsize=(8.2, 4.0))
    ang = math.radians(22)
    u = np.array([math.cos(ang), -math.sin(ang)])     # 入射方向
    n = np.array([math.sin(ang), math.cos(ang)])      # 波面方向
    L, F = 4.4, np.array([7.7, -0.95])
    base = np.array([1.7, 1.35])
    pts = {'A': base - 1.05 * n, 'B': base, 'C': base + 1.05 * n}
    for name in ('C', 'B', 'A'):
        p = pts[name]
        hit = np.array([L, p[1] + (L - p[0]) * u[1] / u[0]])
        ax.annotate('', xy=hit, xytext=p,
                    arrowprops=dict(arrowstyle='->', color=RED, lw=1.3))
        ax.plot([hit[0], F[0]], [hit[1], F[1]], color=RED, lw=1.3)
        ax.scatter(*p, color='black', s=20, zorder=5)
        ax.text(*(p - 0.3 * n), name, fontsize=12, ha='center', va='center')
    p1, p2 = base - 1.5 * n, base + 1.5 * n
    ax.plot([p1[0], p2[0]], [p1[1], p2[1]], color=GRAY, ls='--', lw=1.2)
    ax.text(*(p2 + np.array([0.1, 0.12])), '波面', fontsize=10.5, color=GRAY)
    from matplotlib.patches import Ellipse
    ax.add_patch(Ellipse((L, 0.2), 0.22, 3.1, fill=False, lw=1.6))
    ax.text(L, -1.5, '透镜 L', fontsize=11, ha='center')
    ax.plot([F[0], F[0]], [-1.6, 2.0], color=GRAY, ls='--', lw=1.1)
    ax.scatter(*F, color='black', s=26, zorder=5)
    ax.text(F[0] + 0.14, F[1], 'F', fontsize=13, va='center')
    ax.text(F[0], 2.14, '焦平面', fontsize=11, ha='center', color=GRAY)
    ax.text(4.2, -2.0, '从同一波面（ABC）到 F 的各光线光程相等（透镜不附加光程差）',
            fontsize=11.5, ha='center')
    ax.set_xlim(-0.3, 9.0); ax.set_ylim(-2.4, 2.7)
    ax.set_aspect('equal'); ax.axis('off')
    save(fig, b)

def fig_11_17():
    """观察等倾干涉装置：扩展光源 + 薄膜 + 透镜，焦平面上得等倾圆环。"""
    b = find('图 11-17')
    fig, ax = plt.subplots(figsize=(8.6, 4.2))
    # 扩展光源
    ax.plot([0.5, 0.5], [-1.5, 0.3], color='black', lw=3)
    ax.text(0.5, -1.85, '扩展光源 S', fontsize=11, ha='center')
    # 薄膜（水平）
    ax.add_patch(plt.Rectangle((2.2, -0.18), 3.2, 0.36, facecolor='#e8e8e8',
                               edgecolor='black', lw=1.2))
    ax.text(3.0, -0.62, '薄膜', fontsize=11)
    # 同倾角入射的两条平行光 → 各自分成上表面反射光 1 与下表面反射光 2
    for x0 in (2.9, 3.9):
        A = np.array([x0, 0.18])                       # 上表面入射点
        din = np.array([0.62, 0.5])                    # 入射方向（右上→左下入射改为左上向右下）
        start = A - din * 2.2
        ax.annotate('', xy=A, xytext=start,
                    arrowprops=dict(arrowstyle='->', color=BLUE, lw=1.2))
        # 反射光 1（上表面）
        ax.plot([A[0], A[0] + din[0] * 0 + 1.15], [A[1], A[1] + 1.05], color=RED, lw=1.3)
        # 折射-下表面反射-出射光 2
        Bp = np.array([x0 + 0.22, -0.18])
        Ap = np.array([x0 + 0.44, 0.18])
        ax.plot([A[0], Bp[0]], [A[1], Bp[1]], color='#e09000', lw=1.2)
        ax.plot([Bp[0], Ap[0]], [Bp[1], Ap[1]], color='#e09000', lw=1.2)
        ax.plot([Ap[0], Ap[0] + 1.15], [Ap[1], Ap[1] + 1.05], color='#e09000', lw=1.3)
    ax.text(3.55, 1.32, '1', fontsize=12, color=RED)
    ax.text(4.62, 1.32, '2', fontsize=12, color='#e09000')
    ax.annotate('光源发出的同倾角平行光（倾角 i）', xy=(1.95, -0.42), xytext=(1.15, -1.7),
                fontsize=10.5, ha='left', color=BLUE,
                arrowprops=dict(arrowstyle='->', color=BLUE, lw=1.0))
    # 透镜与焦平面
    from matplotlib.patches import Ellipse
    ax.add_patch(Ellipse((6.3, 1.15), 0.22, 2.6, fill=False, lw=1.6))
    ax.text(6.3, 2.72, '透镜 L', fontsize=11, ha='center')
    ax.plot([8.0, 8.0], [-0.2, 2.5], color=GRAY, ls='--', lw=1.1)
    ax.text(8.0, -0.52, '焦平面', fontsize=11, ha='center', color=GRAY)
    for x0 in (2.9, 3.9):
        top = np.array([x0 + 1.15, 0.18 + 1.05])
        lp = np.array([6.3, top[1] + (6.3 - top[0]) * (1.05 / 1.15) * 0 + 0])
        # 光线到透镜后折向焦点 P
        hitL = np.array([6.3, top[1]])
        ax.plot([top[0], hitL[0]], [top[1], hitL[1]], color=RED if x0 < 3 else '#e09000', lw=1.2)
        ax.plot([hitL[0], 8.0], [hitL[1], 1.15], color=RED if x0 < 3 else '#e09000', lw=1.2)
    ax.scatter([8.0], [1.15], color='black', s=26, zorder=5)
    ax.text(8.18, 1.15, 'P', fontsize=12, va='center')
    # 等倾圆环示意（焦平面图样插页）
    for r in (0.16, 0.30, 0.42):
        ax.add_patch(Circle((8.85, 1.95), r, fill=False, edgecolor=BLUE, lw=1.1))
    ax.text(8.85, 1.32, '等倾圆环', fontsize=10, ha='center', color=BLUE)
    ax.text(3.3, 2.72, '相同倾角的光线会聚于焦平面上同一点', fontsize=11.5, ha='center')
    ax.set_xlim(-0.4, 9.7); ax.set_ylim(-2.25, 3.0)
    ax.set_aspect('equal'); ax.axis('off')
    save(fig, b)

def fig_11_51():
    """自然光的表示：两个互相垂直、等振幅的独立振动。"""
    b = find('图 11-51')
    fig, ax = plt.subplots(figsize=(8.0, 2.4))
    ax.annotate('', xy=(8.7, 0), xytext=(0.1, 0),
                arrowprops=dict(arrowstyle='->', color=BLUE, lw=1.5))
    ax.text(8.78, 0, 'v', fontsize=13, va='center')
    for i, x in enumerate(np.arange(0.9, 8.1, 0.9)):
        if i % 2 == 0:
            ax.annotate('', xy=(x, 0.42), xytext=(x, -0.42),
                        arrowprops=dict(arrowstyle='<->', color=RED, lw=1.4))
        else:
            ax.text(x, 0, '⊙', fontsize=13, ha='center', va='center', color=RED)
    ax.text(4.2, -0.98, '自然光 ⇔ 两个互相垂直、等振幅的独立振动', fontsize=11.5, ha='center')
    ax.set_xlim(-0.4, 9.5); ax.set_ylim(-1.4, 0.95)
    ax.axis('off')
    save(fig, b)

def fig_11_53():
    """偏振片作为起偏器：自然光 → 线偏振光。"""
    b = find('图 11-53')
    fig, ax = plt.subplots(figsize=(8.2, 2.8))
    ax.annotate('', xy=(2.95, 0), xytext=(0.2, 0),
                arrowprops=dict(arrowstyle='->', color=BLUE, lw=1.5))
    for i, x in enumerate(np.arange(0.75, 2.65, 0.62)):
        if i % 2 == 0:
            ax.annotate('', xy=(x, 0.38), xytext=(x, -0.38),
                        arrowprops=dict(arrowstyle='<->', color=RED, lw=1.3))
        else:
            ax.text(x, 0, '⊙', fontsize=12, ha='center', va='center', color=RED)
    ax.text(1.5, 0.75, '自然光', fontsize=11.5, ha='center')
    ax.add_patch(plt.Rectangle((3.15, -1.0), 0.9, 2.0, facecolor='#eeeeee',
                               edgecolor='black', lw=1.4))
    ax.annotate('', xy=(3.6, 0.7), xytext=(3.6, -0.7),
                arrowprops=dict(arrowstyle='<->', color='black', lw=1.5))
    ax.text(3.6, 1.28, '偏振片（起偏器）', fontsize=11.5, ha='center')
    ax.text(3.6, -1.34, '偏振化方向', fontsize=10, ha='center')
    ax.annotate('', xy=(8.0, 0), xytext=(4.35, 0),
                arrowprops=dict(arrowstyle='->', color=BLUE, lw=1.5))
    for x in np.arange(4.9, 7.7, 0.7):
        ax.annotate('', xy=(x, 0.38), xytext=(x, -0.38),
                    arrowprops=dict(arrowstyle='<->', color=RED, lw=1.3))
    ax.text(6.2, 0.75, '线偏振光', fontsize=11.5, ha='center')
    ax.set_xlim(-0.4, 8.7); ax.set_ylim(-1.7, 1.75)
    ax.axis('off')
    save(fig, b)

fig_11_5(); fig_11_8(); fig_11_11(); fig_11_15(); fig_11_17(); fig_11_51(); fig_11_53()
