#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""draw_fig3_23.py — 补绘图 3-23：两球对心碰撞示意图
（OCR 原图错置为「星尘号」飞船照片，照片已迁回例1，本图按例2题面确定性重绘）
内容：两个弹性小球 m1、m2 沿连心线同向运动，v10 > v20，标注速度箭头。"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(sys.executable).parent.parent.parent))
from daimon_runtime import setup_plot
setup_plot()

import matplotlib.pyplot as plt
import matplotlib.patches as mp

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'assets/images/ch03/fig3_23.png'
OUT.parent.mkdir(parents=True, exist_ok=True)

fig, ax = plt.subplots(figsize=(6.4, 2.6), dpi=160)
ax.set_xlim(0, 16); ax.set_ylim(0, 6.4); ax.axis('off')

# 连心线（点划线）
ax.plot([0.6, 15.4], [2.6, 2.6], ls='-.', lw=1, color='#94A3B8')

# 两球：m1 在左（较大），m2 在右
b1 = mp.Circle((4.4, 2.6), 1.15, facecolor='#DBEAFE', edgecolor='#1D4ED8', lw=2)
b2 = mp.Circle((11.2, 2.6), 0.85, facecolor='#FEF3C7', edgecolor='#B45309', lw=2)
ax.add_patch(b1); ax.add_patch(b2)
ax.text(4.4, 2.6, '$m_1$', ha='center', va='center', fontsize=14, color='#1D4ED8')
ax.text(11.2, 2.6, '$m_2$', ha='center', va='center', fontsize=13, color='#B45309')

def varrow(x0, x1, y, label, color):
    ax.annotate('', xy=(x1, y), xytext=(x0, y),
                arrowprops=dict(arrowstyle='-|>', lw=2.4, color=color))
    ax.text((x0 + x1) / 2, y + 0.42, label, ha='center', fontsize=13, color=color)

# 速度箭头：v10 较长（v10 > v20，同向）
varrow(2.2, 6.6, 4.6, '$v_{10}$', '#DC2626')
varrow(9.6, 12.4, 4.6, '$v_{20}$', '#DC2626')

ax.text(8, 0.7, '图 3-23  两球对心碰撞（$v_{10} > v_{20}$，速度方向相同）',
        ha='center', fontsize=11.5, color='#334155')
ax.text(8, 0.15, 'OCR 原图错置为星尘号照片，本站按例2题意补绘',
        ha='center', fontsize=9, color='#94A3B8')

fig.savefig(OUT, bbox_inches='tight', facecolor='white')
print('saved:', OUT)
