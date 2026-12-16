# -*- coding: utf-8 -*-
"""媒体前置迁移：每节的 仿真/动画/3D → 视频 依次移到节标题正后方。
章首前言区的媒体（如 ch12 热学绪论视频）移到第 1 节开头（单元模式下前言不渲染）。
先 --dry 看报告，确认后正式执行。"""
import json, glob, sys

MEDIA = {'video', 'simulation', 'animation', 'interactive-3d', 'three3d'}
ORDER = {'simulation': 0, 'animation': 0, 'interactive-3d': 0, 'three3d': 0, 'video': 1}

dry = '--dry' in sys.argv
for f in sorted(glob.glob('data/chapters/ch*.json')):
    d = json.load(open(f, encoding='utf-8'))
    blocks = d['blocks']
    # 归属：按文档顺序，媒体块属于它前面最近的节（前言媒体 → 第 1 节）
    sec_media = {}   # section index in blocks -> [media blocks]
    pre_media = []
    cur = None
    for i, b in enumerate(blocks):
        if b.get('type') == 'section':
            cur = i
        elif b.get('type') in MEDIA:
            (sec_media.setdefault(cur, []) if cur is not None else pre_media).append(b)
    if not sec_media and not pre_media:
        continue
    # 重建
    first_sec = next((i for i, b in enumerate(blocks) if b.get('type') == 'section'), None)
    new = []
    cur = None
    for i, b in enumerate(blocks):
        if b.get('type') in MEDIA:
            continue
        new.append(b)
        if b.get('type') == 'section':
            ms = sec_media.get(i, [])
            if i == first_sec and pre_media:
                ms = pre_media + ms
            ms = sorted(enumerate(ms), key=lambda x: (ORDER.get(x[1].get('type'), 9), x[0]))
            new.extend(m for _, m in ms)
    moved = sum(len(v) for v in sec_media.values()) + len(pre_media)
    # 只有位置真的变了才写
    changed = json.dumps([b.get('type') for b in blocks]) != json.dumps([b.get('type') for b in new])
    print('%s: 媒体 %d 块前置%s' % (f.split('/')[-1], moved, '' if changed else '（位置未变）'))
    if not dry and changed:
        d['blocks'] = new
        json.dump(d, open(f, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('DRY-RUN' if dry else '已写入')
