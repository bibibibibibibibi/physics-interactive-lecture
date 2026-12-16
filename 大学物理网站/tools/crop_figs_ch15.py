# 裁掉 ch15 OCR 保留图的底部空白（灰度行 min>245 判空白，裁到内容底缘+12px）
# 同时裁掉右侧空白列。重绘图（fig15_*_redraw.png）已是 tight 边界，跳过。
import json
from pathlib import Path
from PIL import Image
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
CH = json.load(open(ROOT / 'data' / 'chapters' / 'ch15.json'))
srcs = [b['src'] for b in CH['blocks'] if b['type'] == 'figure']
srcs = [s for s in srcs if 'redraw' not in s]

def crop(p):
    im = Image.open(p).convert('L')
    a = np.asarray(im)
    H, W = a.shape
    rows = a.min(axis=1)
    cols = a.min(axis=0)
    bot = H
    while bot > 0 and rows[bot - 1] > 245:
        bot -= 1
    right = W
    while right > 0 and cols[right - 1] > 245:
        right -= 1
    top = 0
    while top < H and rows[top] > 245:
        top += 1
    left = 0
    while left < W and cols[left] > 245:
        left += 1
    bot = min(H, bot + 12); right = min(W, right + 12)
    top = max(0, top - 6); left = max(0, left - 6)
    if (bot, right, top, left) != (H, W, 0, 0) and bot > top and right > left:
        Image.open(p).crop((left, top, right, bot)).save(p)
        return (W, H, right - left, bot - top)
    return None

n = 0
for s in srcs:
    p = ROOT / s
    r = crop(p)
    if r:
        n += 1
print('裁切完成：%d/%d 张有空白被裁' % (n, len(srcs)))
