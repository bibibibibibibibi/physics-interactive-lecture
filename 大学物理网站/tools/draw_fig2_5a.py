#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""draw_fig2_5a.py — 补绘图 2-5(a)：阿特伍德机示力图（OCR 未提取到原图）
输出 assets/images/ch02/fig2_5a.png。内容按教材题面确定性绘制：
定滑轮跨轻绳，两侧悬挂 m1、m2（m1 > m2），标注张力 F_T、重力 m1g/m2g、加速度 a 方向。"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(sys.executable).parent.parent.parent))
from daimon_runtime import setup_plot
setup_plot()

import matplotlib.pyplot as plt
import matplotlib.patches as mp

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'assets/images/ch02/fig2_5a.png'
OUT.parent.mkdir(parents=True, exist_ok=True)

fig, ax = plt.subplots(figsize=(4.2, 4.6), dpi=160)
ax.set_xlim(0, 10); ax.set_ylim(0, 11); ax.axis('off')

# 天花板与滑轮轴
ax.plot([3.4, 6.6], [9.9, 9.9], lw=3, color='#334155')
for x in [3.7, 4.3, 4.9, 5.5, 6.1]:
    ax.plot([x, x - 0.35], [9.9, 10.35], lw=1, color='#334155')
pulley = mp.Circle((5, 8.6), 0.55, fill=False, lw=2, color='#334155')
ax.add_patch(pulley)
ax.plot(5, 8.6, 'o', ms=3, color='#334155')
ax.plot([5, 5], [9.9, 9.15], lw=2, color='#334155')

# 绳：左挂点 — 滑轮 — 右挂点
ax.plot([4.45, 4.45], [8.6, 6.4], lw=1.6, color='#334155')
ax.plot([5.55, 5.55], [8.6, 7.6], lw=1.6, color='#334155')
arc = mp.Arc((5, 8.6), 1.1, 1.1, theta1=0, theta2=180, lw=1.6, color='#334155')
ax.add_patch(arc)

# 两物体（m1 较重，挂得更低）
b1 = mp.Rectangle((3.95, 5.2), 1.0, 1.2, fill=False, lw=2, color='#1D4ED8')
b2 = mp.Rectangle((5.05, 6.4), 1.0, 1.2, fill=False, lw=2, color='#1D4ED8')
ax.add_patch(b1); ax.add_patch(b2)
ax.text(4.45, 5.8, '$m_1$', ha='center', va='center', fontsize=13, color='#1D4ED8')
ax.text(5.55, 7.0, '$m_2$', ha='center', va='center', fontsize=13, color='#1D4ED8')

def arrow(x, y0, y1, color, label, lx, ly=None):
    ax.annotate('', xy=(x, y1), xytext=(x, y0),
                arrowprops=dict(arrowstyle='-|>', lw=2, color=color))
    ax.text(lx, (y0 + y1) / 2 if ly is None else ly, label, fontsize=12, color=color,
            ha='left', va='center')

# m1 受力：F_T 向上、m1 g 向下（长）、a 向下
arrow(3.6, 5.8, 7.9, '#DC2626', '$F_T$', 3.15)
arrow(3.0, 5.8, 3.6, '#DC2626', '$m_1g$', 2.35)
arrow(2.2, 5.6, 4.2, '#059669', '$a$', 1.78)
# m2 受力：F_T 向上（长）、m2 g 向下、a 向上
arrow(6.2, 7.0, 9.3, '#DC2626', '$F_T$', 6.35)
arrow(6.8, 7.0, 5.0, '#DC2626', '$m_2g$', 6.95)
arrow(7.6, 6.2, 7.8, '#059669', '$a$', 7.75)

ax.text(5, 1.6, '图 2-5(a)  阿特伍德机示力图（$m_1 > m_2$）',
        ha='center', fontsize=11.5, color='#334155')
ax.text(5, 0.9, 'OCR 缺图，本站按教材题面补绘', ha='center', fontsize=9, color='#94A3B8')

fig.savefig(OUT, bbox_inches='tight', facecolor='white')
print('saved:', OUT)
