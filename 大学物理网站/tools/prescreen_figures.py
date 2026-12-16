#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""prescreen_figures.py — 全部台账图件的像素级预筛

对 15 章台账（figures + example_figures，含 pass/redrawn/padded/cropped）逐张做：
  ① 空白率：近白像素占比 > 88% 且内容 bbox 高度占比 < 45% → 疑「半残/大片空白」（3-2 模式）
  ② 出血率：四条边上非白像素占比 > 30% → 疑内容被边缘截断（14-5 / 11 章模式）
  ③ 尺寸过小：短边 < 100 px → 疑碎片图
  ④ 文件缺失
输出：data/prescreen-report.json + 终端汇总。命中项进入人工读图复核名单。
"""
import json, glob, sys
from pathlib import Path
from PIL import Image
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
report = {}
stats = {'total': 0, 'missing': 0, 'flag_blank': 0, 'flag_bleed': 0, 'flag_small': 0, 'clean': 0}

for f in sorted(glob.glob(str(ROOT / 'data/figure-audit-ch*.json'))):
    d = json.load(open(f))
    cid = d['chapter']
    items = []
    for x in d.get('figures', []) + d.get('example_figures', []):
        src = x['src']
        p = ROOT / src
        stats['total'] += 1
        if not p.exists():
            items.append({'src': src, 'fig': x.get('fig', ''), 'flags': ['MISSING']})
            stats['missing'] += 1
            continue
        try:
            im = Image.open(p).convert('L')
        except Exception as e:
            items.append({'src': src, 'fig': x.get('fig', ''), 'flags': ['UNREADABLE: %s' % e]})
            continue
        a = np.asarray(im)
        h, w = a.shape
        ink = a < 235                       # 非白像素
        ratio = ink.mean()
        ys, xs = np.where(ink)
        flags = []
        if len(ys) == 0:
            flags.append('ALL_BLANK')
        else:
            bbox_h = (ys.max() - ys.min() + 1) / h
            if ratio < 0.12 and bbox_h < 0.45:
                flags.append('SPARSE_TOP_ONLY(blank=%.0f%%,bbox_h=%.0f%%)' % ((1 - ratio) * 100, bbox_h * 100))
            # 四边出血检测（边缘 3px 带内非白占比）
            band = 3
            edges = {
                'top': ink[:band, :].mean(), 'bottom': ink[-band:, :].mean(),
                'left': ink[:, :band].mean(), 'right': ink[:, -band:].mean(),
            }
            hit = ['%s=%.0f%%' % (k, v * 100) for k, v in edges.items() if v > 0.30]
            if hit:
                flags.append('EDGE_BLEED(' + ','.join(hit) + ')')
        if min(h, w) < 100:
            flags.append('TINY(%dx%d)' % (w, h))
        if flags:
            items.append({'src': src, 'fig': x.get('fig', ''), 'verdict': x.get('verdict'), 'flags': flags})
            for fl in flags:
                if fl.startswith(('SPARSE', 'ALL_BLANK')): stats['flag_blank'] += 1
                if fl.startswith('EDGE_BLEED'): stats['flag_bleed'] += 1
                if fl.startswith('TINY'): stats['flag_small'] += 1
        else:
            stats['clean'] += 1
    if items:
        report[cid] = items

out = ROOT / 'data/prescreen-report.json'
out.write_text(json.dumps(report, ensure_ascii=False, indent=1), encoding='utf-8')
print('预筛完成：共 %d 张 | 干净 %d | 疑空白 %d | 疑截断 %d | 疑碎片 %d | 缺失 %d'
      % (stats['total'], stats['clean'], stats['flag_blank'], stats['flag_bleed'],
         stats['flag_small'], stats['missing']))
print('报告：%s' % out)
for cid, items in report.items():
    print('== %s（%d 张待复核）==' % (cid, len(items)))
    for it in items:
        print('   %s | %s | %s' % (it['fig'][:26], '/'.join(it['flags']), it['src'][-50:]))
