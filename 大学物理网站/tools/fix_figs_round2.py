#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""fix_figs_round2.py — 第二轮巡检修复（2026-08-23）

① 图 4-41(b) 重绘：fixed 版重绘丢了流线（正文明确「实际流线分布大致如图4-41(b)所示」）
   → 重绘带收缩流线的版本，FIG_REPLACE 进 md2blocks_ch04.py
② 图 7-6 重绘：原图仅 136×91 px 过小 → 放大重绘柱体元（dS、dl、E、j）
③ 图 11-52(d) 裁边：画布 98% 空白 → 裁到内容 bbox + 边距（verdict: cropped）
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(sys.executable).parent.parent.parent))
import numpy as np
import matplotlib.pyplot as plt
from matplotlib.patches import Rectangle, Circle, FancyArrowPatch
from PIL import Image
from daimon_runtime import setup_plot

setup_plot()
ROOT = Path(__file__).resolve().parent.parent
BLUE, RED, GRAY = '#1f5c99', '#b03030', '0.35'


def arrow(ax, xy, xytext, color='k', lw=1.6):
    ax.annotate('', xy=xy, xytext=xytext,
                arrowprops=dict(arrowstyle='->', color=color, lw=lw))


# ============================================================
# ① 图 4-41(b) 小孔附近的流线分布（重绘）
#    流线自容器深处向小孔汇聚，出射后收缩，至 S₂′ 处流线平行
# ============================================================
fig, ax = plt.subplots(figsize=(5.4, 4.4), dpi=200)
# 容器（左侧器壁 + 上下边），水面
ax.add_patch(Rectangle((0, 0), 3.0, 4.0, fill=False, ec='k', lw=1.6))
ax.add_patch(Rectangle((0.04, 0.04), 2.92, 3.5, fc='#dbe7f5', ec='none'))
ax.plot([0, 3.0], [3.54, 3.54], color='k', lw=1.2)
# 右侧器壁开小孔（y = 0.7~1.3 处断开）
ax.plot([3.0, 3.0], [0, 0.7], color='k', lw=2.2)
ax.plot([3.0, 3.0], [1.3, 4.0], color='k', lw=2.2)
# 流线：4 条，自左向右朝小孔 (3.0, 1.0) 汇聚，出射后收缩至 S₂′ 处平行
# （出射段目标偏移按孔轴对称分布，收缩比约 0.62 示意）
t = np.linspace(0, 1, 100)
targets = {3.2: 0.45, 2.2: 0.15, 1.2: -0.15, 0.45: -0.45}
for y0, yf_off in targets.items():
    yh = 1.0 + (y0 - 1.0) * 0.12            # 过孔点：四条线都落在孔口开度 0.7~1.3 内
    # 汇聚段：贝塞尔自 (0.5, y0) 到过孔点 (3.0, yh)
    cx = 2.2
    x_in = (1 - t) ** 2 * 0.5 + 2 * (1 - t) * t * cx + t ** 2 * 3.0
    y_in = (1 - t) ** 2 * y0 + 2 * (1 - t) * t * ((y0 + yh) / 2) + t ** 2 * yh
    # 出射收缩段：过孔点平滑过渡到目标偏移（S₂′ 处平行）
    x_out = 3.0 + t * 0.9
    y_out = yh * (1 - t) ** 2 + (1.0 + yf_off) * (1 - (1 - t) ** 2)
    ax.plot(x_in, y_in, color=BLUE, lw=1.5)
    ax.plot(x_out, y_out, color=BLUE, lw=1.5)
    # S₂′ 之后平行段
    ax.plot([3.9, 4.6], [1.0 + yf_off, 1.0 + yf_off], color=BLUE, lw=1.5)
    # 流线箭头
    arrow(ax, (x_in[62], y_in[62]), (x_in[58], y_in[58]), color=BLUE, lw=1.3)
# 小孔标记与 S₂′ 标注
ax.add_patch(Circle((3.0, 1.0), 0.07, fill=False, ec='k', lw=1.4))
ax.plot([3.9, 3.9], [0.48, 1.52], color=RED, ls='--', lw=1.2)
ax.text(3.97, 1.58, "$S_2'$", fontsize=13, color=RED)
ax.text(0.25, 3.2, '$S_1$', fontsize=13)
ax.set_xlim(-0.2, 5.0); ax.set_ylim(-0.2, 4.3); ax.set_aspect('equal'); ax.axis('off')
out41 = ROOT / 'assets/images/ch04/fig4_41b_redraw.png'
fig.savefig(out41, bbox_inches='tight'); plt.close(fig)
print('重绘 →', out41)

# ============================================================
# ② 图 7-6 推导欧姆定律微分形式的柱体元（放大重绘）
# ============================================================
fig, ax = plt.subplots(figsize=(4.6, 2.2), dpi=200)
# 柱体元（侧视矩形 + 右端椭圆暗示截面）
ax.add_patch(Rectangle((0, 0), 2.6, 0.9, fill=False, ec='k', lw=1.6))
from matplotlib.patches import Ellipse
ax.add_patch(Ellipse((2.6, 0.45), 0.22, 0.9, fill=False, ec='k', lw=1.4))
# 左端截面 dS
ax.text(-0.14, 0.45, '$\\mathrm{d}S$', fontsize=13, ha='right', va='center')
# E、j 同向（向右）
arrow(ax, (2.1, 1.28), (0.6, 1.28), color=BLUE, lw=1.8)
ax.text(1.0, 1.38, '$E$', fontsize=13, color=BLUE)
arrow(ax, (2.1, 1.62), (0.6, 1.62), color=RED, lw=1.8)
ax.text(1.0, 1.72, '$j$', fontsize=13, color=RED)
# 长度 dl 标注（下方尺寸线）
arrow(ax, (0, -0.28), (2.6, -0.28), color=GRAY, lw=1.1)
arrow(ax, (2.6, -0.28), (0, -0.28), color=GRAY, lw=1.1)
ax.text(1.3, -0.52, '$\\mathrm{d}l$', fontsize=13, ha='center')
ax.set_xlim(-0.9, 3.2); ax.set_ylim(-0.8, 2.0); ax.set_aspect('equal'); ax.axis('off')
out76 = ROOT / 'assets/images/ch07/fig7_6_redraw.png'
fig.savefig(out76, bbox_inches='tight'); plt.close(fig)
print('重绘 →', out76)

# ============================================================
# ③ 图 11-52(d) 裁掉空白（保留内容 bbox + 8px 边距）
# ============================================================
p11 = ROOT / 'assets/images/ch11/pages_150_200_73867919d5d715d4c2a7c7bc0268f77cf0097d2d9f8f674b8c5d23ed694c5503.png'
im = Image.open(p11).convert('RGB')
a = np.asarray(im.convert('L'))
ink = a < 235
ys, xs = np.where(ink)
m = 8
box = (max(0, xs.min() - m), max(0, ys.min() - m),
       min(im.width, xs.max() + m), min(im.height, ys.max() + m))
im.crop(box).save(p11)
print('裁边 → %s  %sx%s → %s' % (p11.name, im.width, im.height,
                                 (box[2] - box[0], box[3] - box[1])))
