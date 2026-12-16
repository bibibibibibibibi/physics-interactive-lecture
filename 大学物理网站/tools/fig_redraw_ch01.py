#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""fig_redraw_ch01.py — 第 1 章插图修正（可重复执行、幂等）
1. 重绘 图 1-15(b)：切向单位矢量增量 Δe_t 的矢量图（OCR 只提取到 (a)）
   几何：e_t1 与 e_t2 均为单位矢量，夹角 Δθ，Δe_t = e_t2 − e_t1，|Δe_t| = 2 sin(Δθ/2) ≈ Δθ
2. 补边 图 1-20(a)：左边缘速度线触边，加白边 24px
"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(sys.executable).parent.parent.parent))

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'assets/images/ch01'

# ---------- 1. 重绘图 1-15(b) ----------
from daimon_runtime import setup_plot
setup_plot()
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt

DT = np.deg2rad(40)          # 取 Δθ = 40°，便于看清
e1 = np.array([1.0, 0.0])                      # e_t1 水平
e2 = np.array([np.cos(DT), np.sin(DT)])        # e_t2 转过 Δθ
de = e2 - e1

fig, ax = plt.subplots(figsize=(3.6, 3.2), dpi=150)
ax.set_aspect('equal')
arrow = dict(arrowstyle='-|>', mutation_scale=14, lw=1.6)
ax.annotate('', xy=e1, xytext=(0, 0), arrowprops=dict(color='#2563eb', **arrow))
ax.annotate('', xy=e2, xytext=(0, 0), arrowprops=dict(color='#2563eb', **arrow))
ax.annotate('', xy=e2, xytext=e1, arrowprops=dict(color='#dc2626', **arrow))
# 夹角弧线
arc = matplotlib.patches.Arc((0, 0), 0.9, 0.9, theta1=0, theta2=np.rad2deg(DT), color='#374151', lw=1.1)
ax.add_patch(arc)
ax.text(0.62, 0.16, r'$\Delta\theta$', fontsize=13, color='#374151')
ax.text(1.06, -0.06, r'$\mathbf{e}_{\mathrm{t}1}$', fontsize=13, color='#2563eb')
ax.text(np.cos(DT) + 0.03, np.sin(DT) + 0.05, r'$\mathbf{e}_{\mathrm{t}2}$', fontsize=13, color='#2563eb')
ax.text(*(e1 + de / 2 + np.array([0.04, 0.06])), r'$\Delta\mathbf{e}_{\mathrm{t}}$', fontsize=13, color='#dc2626')
# 单位圆提示弧（虚线）
th = np.linspace(0, DT, 60)
ax.plot(np.cos(th), np.sin(th), ls='--', lw=0.9, color='#9ca3af')
ax.set_xlim(-0.15, 1.35); ax.set_ylim(-0.2, 1.15)
ax.axis('off')
fig.savefig(OUT / 'fig1_15b.png', bbox_inches='tight', facecolor='white')
plt.close(fig)
print('重绘完成: fig1_15b.png')

# ---------- 2. 补边图 1-20(a)（幂等：已补过则跳过） ----------
p = OUT / 'pages_0_50_66280cce9b5104a55667a09ea6b1f9df739a58fc209a4a36432b3a63a26cdb80.png'
im = Image.open(p).convert('RGB')
a = np.array(im)
if a.shape[0] > 335 + 40:    # 已补边（高度变大）则跳过
    print('补边跳过（已处理）: 图 1-20(a)')
else:
    pad = 24
    canvas = np.full((a.shape[0] + 2 * pad, a.shape[1] + 2 * pad, 3), 255, dtype=np.uint8)
    canvas[pad:-pad, pad:-pad] = a
    Image.fromarray(canvas).save(p)
    print('补边完成: 图 1-20(a) +24px')
