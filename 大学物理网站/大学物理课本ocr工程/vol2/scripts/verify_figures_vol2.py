#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
vol2 权威图片完整性核验（适配 vol2/chapters_vol2 与 ../images_vol2 引用范式）。
对某一章 _fixed.md：
  - 识别图片块：连续 ![](...) 行 + 紧随的"图X-Y ..."题注行。
  - 统计图块使用的路径前缀。
  - 收集正文所有 图X-Y 引用（限本章号）。
  - 缺失 = 被引用但无对应图块题注；孤儿 = 有图块题注但正文从未引用。
  - 悬空 = 图块引用的文件在 ../images_vol2/ 中不存在（重要：triage 已删 1146 公式/空白图）。
用法: python3 verify_figures_vol2.py 09
"""
import os, re, sys

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
VOL2 = os.path.dirname(SCRIPT_DIR)
CHAPTERS = os.path.join(VOL2, "chapters_vol2")
IMAGES_VOL2 = os.path.join(VOL2, "images_vol2")

IMG_LINE = re.compile(r'^!\[\]\((.+?)\)')
CAP_LINE = re.compile(r'^图\s*(\d+)\s*-\s*(\d+)')
REF_LINE = re.compile(r'图\s*(\d+)\s*-\s*(\d+)')
SUB_LINE = re.compile(r'^\(\s*[a-zA-Z]\s*\)')

def main():
    ch = sys.argv[1]
    cands = [f for f in os.listdir(CHAPTERS) if f.startswith(ch + '_') and f.endswith('_fixed.md')]
    if not cands:
        print("未找到", ch); sys.exit(1)
    path = os.path.join(CHAPTERS, cands[0])
    raw = open(path, encoding='utf-8', newline='').read().replace('\r\n', '\n').replace('\r', '\n')
    lines = raw.split('\n')

    present = {}
    prefix_count = {}
    i = 0
    n = len(lines)
    while i < n:
        if IMG_LINE.match(lines[i]):
            k = i
            cap = None
            blk_prefix = 'other'
            while k < n:
                lm = IMG_LINE.match(lines[k])
                if lm:
                    p = lm.group(1)
                    blk_prefix = ('../images_vol2/' if p.startswith('../images_vol2/')
                                  else ('figures/' if p.startswith('figures/')
                                        else ('images/' if p.startswith('images/') else 'other')))
                    prefix_count[blk_prefix] = prefix_count.get(blk_prefix, 0) + 1
                    k += 1
                    continue
                s = lines[k].strip()
                if s == '':
                    k += 1
                    continue
                if SUB_LINE.match(s):
                    k += 1
                    continue
                m = CAP_LINE.match(s)
                if m and cap is None:
                    cap = (int(m.group(1)), int(m.group(2)), k + 1)
                    k += 1
                    break
                else:
                    break
            if cap:
                key = f"{cap[0]}-{cap[1]}"
                present.setdefault(key, (blk_prefix, cap[2]))
            i = k if k > i else i + 1
        else:
            i += 1

    refs = {}
    for idx, l in enumerate(lines):
        for m in REF_LINE.finditer(l):
            if int(m.group(1)) == int(ch):
                key = f"{m.group(1)}-{m.group(2)}"
                refs.setdefault(key, idx + 1)

    present_keys = set(present.keys())
    ref_keys = set(refs.keys())
    missing = sorted(ref_keys - present_keys, key=lambda s: (int(s.split('-')[0]), int(s.split('-')[1])))
    orphan = sorted(present_keys - ref_keys, key=lambda s: (int(s.split('-')[0]), int(s.split('-')[1])))

    # 悬空检查：图块引用的 jpg 文件是否存在
    dangling = []
    for idx, l in enumerate(lines):
        mm = IMG_LINE.match(l)
        if mm:
            p = mm.group(1)
            if p.startswith('../images_vol2/'):
                fname = os.path.basename(p)
                if not os.path.isfile(os.path.join(IMAGES_VOL2, fname)):
                    dangling.append((idx + 1, fname))

    print(f"=== {cands[0]} ===")
    print(f"图块总数: {sum(prefix_count.values())}  (前缀: {prefix_count})")
    print(f"被引用图号数: {len(ref_keys)}  有图块图号数: {len(present_keys)}")
    print(f"\n缺图 ({len(missing)}):")
    for k in missing:
        print(f"  图{k}  首引行 {refs[k]}")
    print(f"\n孤儿图 ({len(orphan)}):")
    for k in orphan:
        print(f"  图{k}  题注行 {present[k][1]}")
    print(f"\n悬空引用(文件不存在) ({len(dangling)}):")
    for ln, fn in dangling:
        print(f"  行{ln}  {fn}")
    ex_refs = [l for l in lines if '习题' in l and '图' in l]
    if ex_refs:
        print(f"\n(提示: 含 '{ch}' 章习题图引用需人工比对，上面 missing 仅覆盖数字图号)")

if __name__ == "__main__":
    main()
