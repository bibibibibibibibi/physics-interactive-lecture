# -*- coding: utf-8 -*-
"""
第 12、13 章插图修正：重绘确认有误/被裁的 10 张图，为 3 张内容完整但贴边的图补白边，
并为两章各建一份插图审查台账（data/figure-audit-ch12.json / -ch13.json）。
重绘直接覆盖同名 PNG（json 的 src 不变）。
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
from matplotlib.patches import Circle, Rectangle
from PIL import Image

BLUE, RED, GRAY, ORANGE = '#1f4fd8', '#d83a1f', '#666666', '#e09000'

DOCS = {}
def blocks_of(ch):
    if ch not in DOCS:
        DOCS[ch] = json.load(open(ROOT / f'data/chapters/{ch}.json', encoding='utf-8'))
    figs = []
    def walk(bs):
        for b in bs:
            if isinstance(b, dict):
                if b.get('type') == 'figure':
                    figs.append(b)
                for k in ('blocks', 'children', 'content', 'items', 'steps'):
                    if isinstance(b.get(k), list):
                        walk(b[k])
    walk(DOCS[ch]['blocks'])
    return figs

def find(ch, prefix):
    p = re.escape(prefix.rstrip()).replace('图\\ ', '图\\s*')   # 容忍「图13-31」无空格写法
    pat = re.compile('^' + p + r'(?![0-9])')
    hits = [b for b in blocks_of(ch) if pat.match(b.get('caption') or '')]
    assert len(hits) == 1, f'{ch} {prefix} 命中 {len(hits)} 个图块'
    return hits[0]

def save(fig, block):
    path = ROOT / block['src']
    fig.savefig(path, dpi=120, bbox_inches='tight', pad_inches=0.15, facecolor='white')
    plt.close(fig)
    print('重绘 ->', path.name)

def pad(block, px=16):
    path = ROOT / block['src']
    im = Image.open(path).convert('RGB')
    a = np.array(im.convert('L'), dtype=np.uint8)
    h, w = a.shape
    edges = ((a[:2, :] < 235).sum(), (a[-2:, :] < 235).sum(),
             (a[:, :2] < 235).sum(), (a[:, -2:] < 235).sum())
    if max(edges[0], edges[1]) <= 0.02 * w and max(edges[2], edges[3]) <= 0.02 * h:
        print('跳过（已不触边）->', path.name)
        return
    out = Image.new('RGB', (im.width + 2*px, im.height + 2*px), 'white')
    out.paste(im, (px, px))
    out.save(path)
    print('补边 ->', path.name)

def pv_axes(ax, xmax=10, ymax=7):
    ax.annotate('', xy=(xmax, 0), xytext=(0, 0),
                arrowprops=dict(arrowstyle='->', color=BLUE, lw=1.8))
    ax.annotate('', xy=(0, ymax), xytext=(0, 0),
                arrowprops=dict(arrowstyle='->', color=BLUE, lw=1.8))
    ax.text(-0.45, ymax - 0.1, 'p', fontsize=14, style='italic')
    ax.text(xmax + 0.15, -0.1, 'V', fontsize=14, style='italic', va='center')
    ax.text(-0.4, -0.55, 'O', fontsize=12)

# ---------- 图 12-1 p-V 图上的平衡态 ----------
def fig_12_1():
    b = find('ch12', '图 12-1')
    fig, ax = plt.subplots(figsize=(6.8, 4.6))
    pv_axes(ax)
    x = np.linspace(1.8, 8.2, 200)
    y = 5.4 * (1.8 / x) ** 0.55
    ax.plot(x, y, color='#333333', lw=1.6)
    A = (1.8, 5.4); B = (8.2, 5.4 * (1.8 / 8.2) ** 0.55)
    ax.scatter(*A, color='black', s=30, zorder=5)
    ax.scatter(*B, color='black', s=30, zorder=5)
    ax.text(A[0] - 0.3, A[1] + 0.35, 'A($p_1, V_1, T_1$)', fontsize=12, ha='left')
    ax.text(B[0] - 0.2, B[1] + 0.45, 'B($p_2, V_2, T_2$)', fontsize=12, ha='right')
    ax.text(5.0, 6.3, 'p-V 图上一点代表一个平衡态，一条曲线代表一个准静态过程',
            fontsize=11.5, ha='center')
    ax.set_xlim(-1.3, 11.3); ax.set_ylim(-1.2, 7.6)
    ax.axis('off')
    save(fig, b)

# ---------- 图 12-4 布朗运动 ----------
def fig_12_4():
    b = find('ch12', '图 12-4')
    rng = np.random.default_rng(20260821)
    fig, ax = plt.subplots(figsize=(6.6, 5.2))
    ax.set_xticks(np.arange(0, 11, 1)); ax.set_yticks(np.arange(0, 11, 1))
    ax.grid(True, color='#cccccc', lw=0.5)
    pts = [(1.0, 8.5)]
    while len(pts) < 15:
        nx = np.clip(pts[-1][0] + rng.normal(0, 1.7), 0.3, 9.7)
        ny = np.clip(pts[-1][1] + rng.normal(0, 1.7), 0.3, 9.7)
        pts.append((nx, ny))
    xs, ys = zip(*pts)
    ax.plot(xs, ys, color='#333333', lw=1.1, zorder=4)
    ax.scatter(xs, ys, color='black', s=22, zorder=5)
    ax.scatter([xs[0]], [ys[0]], color=RED, s=34, zorder=6)
    ax.text(xs[0] - 0.25, ys[0] + 0.42, '起点', fontsize=10.5, color=RED)
    ax.text(5, -1.15, '每隔 Δt 记录一次微粒位置，连线呈无规折线（布朗运动）',
            fontsize=11.5, ha='center')
    ax.set_xlim(-0.6, 10.6); ax.set_ylim(-1.7, 10.6)
    ax.set_xticklabels([]); ax.set_yticklabels([])
    for s in ax.spines.values():
        s.set_visible(False)
    save(fig, b)

# ---------- 图 12-10 分子速率分布实验结果 ----------
def fig_12_10():
    b = find('ch12', '图 12-10')
    fig, ax = plt.subplots(figsize=(7.2, 4.4))
    v = np.linspace(0, 10, 400)
    f = v**2 * np.exp(-(v / 3.1) ** 2)      # 麦克斯韦形
    f /= f.max()
    bins = np.linspace(0.3, 9.7, 34)
    heights = (bins**2 * np.exp(-(bins / 3.1) ** 2))
    heights /= heights.max()
    ax.bar(bins, heights, width=0.24, fill=False, edgecolor='#333333', lw=1.0)
    ax.plot(v, f * 1.02, color='#333333', lw=1.6)
    ax.fill_between([4.8, 5.1], 0, [np.interp(4.8, v, f), np.interp(5.1, v, f)],
                    color='#999999', alpha=0.5)
    ax.annotate('', xy=(10.9, 0), xytext=(0, 0),
                arrowprops=dict(arrowstyle='->', color=BLUE, lw=1.8))
    ax.annotate('', xy=(0, 1.35), xytext=(0, 0),
                arrowprops=dict(arrowstyle='->', color=BLUE, lw=1.8))
    ax.text(0.15, 1.28, 'ΔN/(NΔv)', fontsize=12)
    ax.text(10.95, -0.06, 'v', fontsize=13, style='italic', va='center')
    ax.text(-0.35, -0.09, 'O', fontsize=12)
    ax.text(4.95, 0.92, 'v ~ v+Δv', fontsize=10.5, ha='center')
    ax.annotate('', xy=(4.95, 0.78), xytext=(4.95, 0.88),
                arrowprops=dict(arrowstyle='->', color=GRAY, lw=1.0))
    ax.text(5.5, 1.42, '实验结果与麦克斯韦分布曲线吻合', fontsize=11.5, ha='center')
    ax.set_xlim(-1.0, 12.0); ax.set_ylim(-0.22, 1.62)
    ax.axis('off')
    save(fig, b)

# ---------- 图 13-4(a) 内能改变与过程无关 ----------
def fig_13_4():
    b = find('ch13', '图 13-4')
    fig, ax = plt.subplots(figsize=(6.0, 4.4))
    A, B = np.array([1.2, 4.6]), np.array([6.8, 1.0])
    t = np.linspace(0, 1, 100)
    c1 = np.outer((1 - t), A) + np.outer(t, B); c1[:, 1] += 1.15 * np.sin(np.pi * t)
    c2 = np.outer((1 - t), A) + np.outer(t, B); c2[:, 1] -= 1.05 * np.sin(np.pi * t)
    ax.plot(c1[:, 0], c1[:, 1], color='#333333', lw=1.6)
    ax.plot(c2[:, 0], c2[:, 1], color='#333333', lw=1.6)
    ax.scatter(*A, color='black', s=32, zorder=5)
    ax.scatter(*B, color='black', s=32, zorder=5)
    ax.text(A[0] - 0.35, A[1] + 0.12, 'A（始态）', fontsize=12, ha='right')
    ax.text(B[0] + 0.3, B[1] - 0.05, 'B（末态）', fontsize=12)
    ax.text(4.3, 4.6, '路径 C', fontsize=12)
    ax.text(3.4, 1.15, '路径 D', fontsize=12)
    ax.text(4.0, 5.6, '路径不同，ΔE 相同（内能是状态量）', fontsize=11.5, ha='center')
    ax.set_xlim(-0.9, 8.6); ax.set_ylim(-0.3, 6.1)
    ax.axis('off')
    save(fig, b)

# ---------- 图 13-10(b) 绝热过程中气体做的功 ----------
def fig_13_10():
    b = find('ch13', '图 13-10')
    fig, ax = plt.subplots(figsize=(7.0, 4.8))
    pv_axes(ax)
    x = np.linspace(1.5, 8.6, 300)
    y = 6.0 * (1.5 / x) ** 1.4            # 绝热线
    ax.plot(x, y, color='#333333', lw=1.7)
    ax.fill_between(x, 0, y, color='#bbbbbb', alpha=0.35)
    A = (1.5, 6.0); Bv = (8.6, 6.0 * (1.5 / 8.6) ** 1.4)
    ax.scatter(*A, color='black', s=30, zorder=5)
    ax.scatter(*Bv, color='black', s=30, zorder=5)
    ax.text(A[0] + 0.15, A[1] + 0.25, 'A($p_1, V_1, T_1$)', fontsize=11.5)
    ax.text(Bv[0] - 0.1, Bv[1] + 0.3, 'B($p_2, V_2, T_2$)', fontsize=11.5, ha='right')
    for xx, lab in ((1.5, '$V_1$'), (8.6, '$V_2$')):
        ax.plot([xx, xx], [0, np.interp(xx, x, y)], color=GRAY, ls='--', lw=1.0)
        ax.text(xx, -0.5, lab, fontsize=11, ha='center')
    ax.plot([A[0], A[0]], [0, 0], lw=0)
    ax.plot([0, 1.5], [6.0, 6.0], color=GRAY, ls='--', lw=1.0)
    ax.text(-0.35, 6.0, '$p_1$', fontsize=11, ha='right', va='center')
    ax.plot([0, 8.6], [Bv[1], Bv[1]], color=GRAY, ls='--', lw=1.0)
    ax.text(-0.35, Bv[1], '$p_2$', fontsize=11, ha='right', va='center')
    # 窄条 pdV
    x0 = 5.2
    ax.fill_between([x0, x0 + 0.35], 0, np.interp([x0, x0 + 0.35], x, y),
                    facecolor='white', edgecolor='black', lw=1.2)
    ax.text(x0 + 0.6, np.interp(x0, x, y) + 0.5, 'dW = pdV', fontsize=11.5)
    ax.text(4.0, 2.1, 'W（绝热膨胀对外做功）', fontsize=11.5, ha='center')
    ax.set_xlim(-1.9, 10.6); ax.set_ylim(-1.3, 7.6)
    ax.axis('off')
    save(fig, b)

# ---------- 图 13-15(a)/(b)、13-16 ----------
def _pv_process(ax, y0=5.2, k=0.9):
    x = np.linspace(1.6, 8.4, 300)
    y = y0 * (1.6 / x) ** k
    ax.plot(x, y, color='#333333', lw=1.7)
    ax.fill_between(x, 0, y, color='#bbbbbb', alpha=0.35)
    A = (1.6, y0); Bv = (8.4, y0 * (1.6 / 8.4) ** k)
    for xx in (1.6, 8.4):
        ax.plot([xx, xx], [0, np.interp(xx, x, y)], color=GRAY, ls='--', lw=1.0)
    ax.scatter(*A, color='black', s=30, zorder=5)
    ax.scatter(*Bv, color='black', s=30, zorder=5)
    ax.text(A[0] - 0.1, A[1] + 0.3, 'A', fontsize=13)
    ax.text(Bv[0] + 0.15, Bv[1] + 0.2, 'B', fontsize=13)
    return A, Bv

def fig_13_15a():
    b = find('ch13', '图 13-15(a)')
    fig, ax = plt.subplots(figsize=(6.6, 4.6))
    pv_axes(ax)
    A, Bv = _pv_process(ax)
    ax.annotate('', xy=(A[0] + 2.6, 5.2 * (1.6 / (A[0] + 2.6)) ** 0.9 + 0.12),
                xytext=(A[0] + 1.6, 5.2 * (1.6 / (A[0] + 1.6)) ** 0.9 + 0.12),
                arrowprops=dict(arrowstyle='->', color=RED, lw=1.6))
    ax.text(4.6, 2.6, '$W_{AB}$ > 0（气体对外做功）', fontsize=12, ha='center')
    ax.set_xlim(-1.3, 10.6); ax.set_ylim(-1.3, 7.4)
    ax.axis('off')
    save(fig, b)

def fig_13_15b():
    b = find('ch13', '图 13-15(b)')
    fig, ax = plt.subplots(figsize=(6.6, 4.6))
    pv_axes(ax)
    A, Bv = _pv_process(ax)
    ax.annotate('', xy=(Bv[0] - 2.6, 5.2 * (1.6 / (Bv[0] - 2.6)) ** 0.9 + 0.12),
                xytext=(Bv[0] - 1.6, 5.2 * (1.6 / (Bv[0] - 1.6)) ** 0.9 + 0.12),
                arrowprops=dict(arrowstyle='->', color=RED, lw=1.6))
    ax.text(4.6, 2.6, '$W_{BA}$ < 0（外界对气体做功）', fontsize=12, ha='center')
    ax.set_xlim(-1.3, 10.6); ax.set_ylim(-1.3, 7.4)
    ax.axis('off')
    save(fig, b)

def fig_13_16():
    b = find('ch13', '图 13-16')
    fig, ax = plt.subplots(figsize=(6.6, 4.6))
    pv_axes(ax)
    th = np.linspace(0, 2 * np.pi, 200)
    cx, cy, rx, ry = 5.0, 2.9, 3.0, 1.9
    x = cx + rx * np.cos(th); y = cy + ry * np.sin(th)
    ax.plot(x, y, color='#333333', lw=1.7)
    ax.fill_between(x, y, cy, where=(y > cy), color='#bbbbbb', alpha=0.4)
    ax.fill_between(x, y, cy, where=(y < cy), color='#bbbbbb', alpha=0.4)
    ax.text(cx, cy, 'W', fontsize=15)
    # 顺时针箭头
    for a0 in (-0.5, 2.4):
        x0, yy0 = cx + rx * np.cos(a0), cy + ry * np.sin(a0)
        x1, yy1 = cx + rx * np.cos(a0 - 0.35), cy + ry * np.sin(a0 - 0.35)
        ax.annotate('', xy=(x1, yy1), xytext=(x0, yy0),
                    arrowprops=dict(arrowstyle='->', color=RED, lw=1.6))
    # A、B 为闭合曲线上的点
    thA, thB = math.radians(150), math.radians(-32)
    pA = (cx + rx * math.cos(thA), cy + ry * math.sin(thA))
    pB = (cx + rx * math.cos(thB), cy + ry * math.sin(thB))
    ax.scatter(*pA, color='black', s=30, zorder=5)
    ax.scatter(*pB, color='black', s=30, zorder=5)
    ax.text(pA[0] - 0.35, pA[1] + 0.25, 'A', fontsize=13, ha='right')
    ax.text(pB[0] + 0.3, pB[1] - 0.15, 'B', fontsize=13)
    ax.text(5.0, 5.6, '正循环净功 W = 闭合曲线包围的面积', fontsize=11.5, ha='center')
    ax.set_xlim(-1.3, 10.6); ax.set_ylim(-1.3, 7.4)
    ax.axis('off')
    save(fig, b)

# ---------- 图 13-24 任意可逆循环 ≈ 许多小卡诺循环 ----------
def fig_13_24():
    b = find('ch13', '图 13-24')
    fig, ax = plt.subplots(figsize=(7.0, 4.8))
    pv_axes(ax)
    th = np.linspace(0, 2 * np.pi, 300)
    cx, cy, rx, ry = 5.0, 3.0, 3.1, 1.9
    x = cx + rx * np.cos(th); y = cy + ry * np.sin(th)
    ax.plot(x, y, color='#999999', lw=2.2)
    # 锯齿逼近：沿循环左弧取样，相邻取样点之间用一缓（等温）一陡（绝热）两段直线替代弧线
    arc = np.linspace(math.radians(55), math.radians(290), 9)
    P = [np.array([cx + rx * math.cos(a), cy + ry * math.sin(a)]) for a in arc]
    zig = [P[0]]
    for i in range(len(P) - 1):
        mid = (P[i] + P[i + 1]) / 2
        inward = (mid - np.array([cx, cy]))
        mid_in = mid - inward * 0.16          # 折点略偏内侧
        zig.append(mid_in)
        zig.append(P[i + 1])
    zx, zy = zip(*zig)
    ax.plot(zx, zy, color='#333333', lw=1.3)
    # 标注一缓一陡两段
    s_iso = (zig[1] + zig[2]) / 2
    s_adi = (zig[2] + zig[3]) / 2
    ax.annotate('等温段（较缓）', xy=s_iso, xytext=(7.3, 5.3), fontsize=10.5,
                arrowprops=dict(arrowstyle='->', color=GRAY, lw=1.0))
    ax.annotate('绝热段（较陡）', xy=s_adi, xytext=(7.6, 4.4), fontsize=10.5,
                arrowprops=dict(arrowstyle='->', color=GRAY, lw=1.0))
    ax.text(5.0, 5.6, '任意可逆循环可分割为许多微小的卡诺循环', fontsize=11.5, ha='center')
    ax.text(7.6, 3.7, '— 光滑循环', fontsize=10.5, color='#999999')
    ax.text(7.6, 3.3, '— 折线逼近', fontsize=10.5, color='#333333')
    ax.set_xlim(-1.3, 10.9); ax.set_ylim(-1.3, 7.4)
    ax.axis('off')
    save(fig, b)

# ---------- 图 13-31 麦克斯韦妖 ----------
def fig_13_31():
    b = find('ch13', '图 13-31')
    rng = np.random.default_rng(7)
    fig, ax = plt.subplots(figsize=(7.0, 4.6))
    ax.add_patch(Rectangle((1, 0.8), 8, 4.4, fill=False, lw=2.0))
    ax.plot([5, 5], [0.8, 2.6], color='black', lw=2.0)
    ax.plot([5, 5], [3.4, 5.2], color='black', lw=2.0)
    ax.add_patch(Rectangle((4.85, 2.6), 0.3, 0.8, fill=False, lw=1.4, ls='--'))
    ax.text(4.5, 2.15, '小门', fontsize=10.5, ha='center')
    # 妖（火柴人）
    ax.add_patch(Circle((5.65, 3.3), 0.22, fill=False, lw=1.6))
    ax.plot([5.65, 5.65], [3.08, 2.5], color='black', lw=1.6)
    ax.plot([5.65, 5.35], [2.5, 2.1], color='black', lw=1.6)
    ax.plot([5.65, 5.95], [2.5, 2.1], color='black', lw=1.6)
    ax.plot([5.65, 5.2], [2.9, 2.7], color='black', lw=1.6)
    ax.plot([5.65, 6.1], [2.9, 2.75], color='black', lw=1.6)
    ax.text(6.35, 3.35, '麦克斯韦妖', fontsize=11)
    # 左室慢分子（蓝，少）右室快分子（红，多）—— 全部在容器内
    for _ in range(9):
        ax.scatter(rng.uniform(1.35, 4.55), rng.uniform(1.1, 4.9),
                   color=BLUE, s=22, zorder=5)
    for _ in range(15):
        ax.scatter(rng.uniform(5.35, 8.7), rng.uniform(1.1, 4.9),
                   color=RED, s=22, zorder=5)
    ax.text(2.9, 5.45, '慢分子', fontsize=11, color=BLUE, ha='center')
    ax.text(7.0, 5.45, '快分子', fontsize=11, color=RED, ha='center')
    ax.text(5.0, 0.25, '妖控制小门：只让快分子向右、慢分子向左通过', fontsize=11.5, ha='center')
    ax.set_xlim(-0.4, 10.4); ax.set_ylim(-0.3, 6.1)
    ax.set_aspect('equal'); ax.axis('off')
    save(fig, b)

fig_12_1(); fig_12_4(); fig_12_10()
fig_13_4(); fig_13_10(); fig_13_15a(); fig_13_15b(); fig_13_16(); fig_13_24(); fig_13_31()
pad(find('ch13', '图 13-8'))
pad(find('ch13', '图 13-25'))
pad(find('ch13', '图 13-30'))

# ---------- 台账 ----------
AUDIT12 = [
    ('图 12-1',  'A', 'redrawn', '重绘：B 点参数标注在右缘被裁，补 V 轴标签与说明'),
    ('图 12-2(a)', 'B', 'pass',  '测温计检验热平衡（48°C）'),
    ('图 12-2(b)', 'B', 'pass',  '热力学第零定律，接触后无能量传递'),
    ('图 12-3',  'A', 'pass',    '分子力曲线：短程斥力、r₀ 处为零、长程引力，正确'),
    ('图 12-4',  'B', 'redrawn', '重绘：原图只有散点无轨迹折线，补无规行走连线'),
    ('图 12-5',  'B', 'pass',    '伽尔顿板分布'),
    ('图 12-6',  'A', 'pass',    '压强公式推导用图（中部标注略挤）'),
    ('图 12-7(a)', 'B', 'pass',  '刚性双原子分子哑铃模型'),
    ('图 12-7(b)', 'B', 'pass',  '双原子分子转动'),
    ('图 12-8',  'B', 'pass',    '双原子分子振动'),
    ('图 12-9',  'B', 'pass',    '速率分布实验装置（英文标注）'),
    ('图 12-10', 'A', 'redrawn', '重绘：x 轴 v 与区间标注叠字并在右缘被裁'),
    ('图 12-11', 'A', 'pass',    '三种速率 v_p < v̄ < v_rms 顺序正确（标注略挤）'),
    ('图 12-12', 'A', 'pass',    '温度升高曲线右移变平坦，正确'),
    ('图 12-13', 'A', 'pass',    '数密度随高度递减，高温衰减更慢，正确'),
    ('图 12-14', 'B', 'pass',    '碰撞曲折路径'),
    ('图 12-15', 'A', 'pass',    '碰撞次数计算（σ=πd² 示意）'),
    ('图 12-16', 'B', 'pass',    '气层流速不同（速度梯度）'),
    ('图 12-17', 'A', 'pass',    '黏性力公式推导用图'),
    ('图 12-18', 'A', 'pass',    '热传导公式推导用图，ΔQ 方向与 T₂>T₁ 一致'),
    ('图 12-19', 'A', 'pass',    '扩散公式推导用图，ΔN 方向与 n₂>n₁ 一致'),
    ('图 12-20(a)', 'A', 'pass', '分子中心最小间距 d'),
    ('图 12-20(b)', 'B', 'pass', '1 mol 分子占有体积估算'),
    ('图 12-21', 'A', 'pass',    '内压强 pᵢ：近壁分子受力不对称，正确'),
]
AUDIT13 = [
    ('图 13-1',  'A', 'pass',    '准静态过程的阶梯逼近'),
    ('图 13-2(a)', 'B', 'pass',  '活塞沙盘缓慢膨胀（英文标注）'),
    ('图 13-2(b)', 'A', 'pass',  'dW = pS·dl = pdV 几何关系'),
    ('图 13-3(a)', 'A', 'pass',  'T₂>T₁ 时热量流入系统，方向正确'),
    ('图 13-3(b)', 'A', 'pass',  'T₁>T₂ 时热量流出系统，方向正确'),
    ('图 13-4(a)', 'A', 'redrawn', '重绘：末态误标为 I，改为 B 并补说明'),
    ('图 13-6',  'A', 'pass',    '等压过程功 W_p 阴影'),
    ('图 13-7',  'A', 'pass',    '氢气 C_V,m 平台 3R/2→5R/2→7R/2，正确'),
    ('图 13-8',  'A', 'padded',  '补白边：x 轴贴底边（内容完整未缺）'),
    ('图 13-10', 'A', 'redrawn', '重绘：p₁/p₂ 标注叠字、B 点参数右缘被裁、ΔV 标注混乱'),
    ('图 13-15(a)', 'A', 'redrawn', '重绘：V 轴标签在右缘被裁'),
    ('图 13-15(b)', 'A', 'redrawn', '重绘：V 轴标签在右缘被裁'),
    ('图 13-16', 'A', 'redrawn', '重绘：V 轴标签在右缘被裁'),
    ('图 13-B',  'A', 'pass',    '程序生成 SVG 热机示意图（前轮已按反馈修正吸/放热箭头）'),
    ('图 13-17', 'B', 'pass',    '蒸汽机示意（英文标注）'),
    ('图 13-C',  'A', 'pass',    '程序生成 SVG 卡诺循环 p-V 图（前轮已修正等温/绝热曲线）'),
    ('图 13-20', 'A', 'pass',    '卡诺热机能流方向正确'),
    ('图 13-21', 'A', 'pass',    '卡诺制冷机能流方向正确'),
    ('图 13-22', 'A', 'pass',    '第二定律两种表述的等效性'),
    ('图 13-23', 'A', 'pass',    '4 等温 + 4 绝热可逆循环（标注略挤）'),
    ('图 13-24', 'A', 'redrawn', '重绘：原图残缺（线条过淡、结构不可辨），改为小卡诺循环分割示意'),
    ('图 13-25', 'A', 'padded',  '补白边：底/右缘贴边（内容完整未缺；c₁ 去 c₂ 回构成循环）'),
    ('图 13-28', 'B', 'pass',    '容器中分子的分布方式'),
    ('图 13-30', 'B', 'padded',  '补白边：左缘贴边（内容完整未缺）'),
    ('图 13-31', 'B', 'redrawn', '重绘：原图分子散到容器外（物理错误），改为分子限于容器内并快慢分侧'),
]
POLICY = ('级别 A=原理图（可从公式计算验证） B=装置/场景示意 C=图样/照片型；'
          '结论 pass=目检通过 redrawn=存在错误已程序化重绘 padded=内容完整但贴边，已补白边。'
          '全部插图为程序生成（无 OCR 扫描件），修改覆盖同名文件。')
for ch, table in (('ch12', AUDIT12), ('ch13', AUDIT13)):
    figs = blocks_of(ch)
    ledger = {'chapter': ch, 'auditedAt': '2026-08-21', 'policy': POLICY, 'figures': []}
    used = set()
    for prefix, level, verdict, note in table:
        b = find(ch, prefix)
        assert b['src'] not in used, f'{ch} {prefix} 重复匹配'
        used.add(b['src'])
        ledger['figures'].append({'fig': prefix.replace('图 ', ''), 'src': b['src'],
                                  'caption': b.get('caption'), 'level': level,
                                  'verdict': verdict, 'note': note})
    missing = [b.get('caption') for b in figs if b['src'] not in used]
    assert not missing, f'{ch} 台账漏记: {missing}'
    out = ROOT / f'data/figure-audit-{ch}.json'
    json.dump(ledger, open(out, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
    print(f'台账写入 {out.name}，共 {len(ledger["figures"])} 条')

# ---------- 触边自检（两章全部位图） ----------
bad = []
for ch in ('ch12', 'ch13'):
    for b in blocks_of(ch):
        src = b['src']
        if not src.lower().endswith(('.png', '.jpg', '.jpeg')):
            continue
        im = np.array(Image.open(ROOT / src).convert('L'), dtype=np.uint8)
        h, w = im.shape
        edges = {'上': (im[:2, :], w), '下': (im[-2:, :], w), '左': (im[:, :2], h), '右': (im[:, -2:], h)}
        sus = [k for k, (v, L) in edges.items() if int((v < 235).sum()) > 0.02 * L]
        if sus:
            bad.append((ch, (b.get('caption') or '')[:20], sus))
print('触边自检:', '两章全部通过' if not bad else bad)
assert not bad, f'仍有触边图: {bad}'
