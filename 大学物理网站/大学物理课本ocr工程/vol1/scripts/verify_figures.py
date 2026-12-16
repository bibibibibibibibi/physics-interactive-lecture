#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
权威图片完整性核验（替代不可靠的 scan_audit）。
对某一章 _fixed.md：
  - 识别图片块：连续 ![](...) 行 + 紧随的“图X-Y ...”题注行。
  - 统计图块使用的路径前缀（figures/ 或 images/）。
  - 收集正文所有 图X-Y 引用（限本章号）。
  - 缺失 = 被引用但无对应图块题注；孤儿 = 有图块题注但正文从未引用。
用法: python3 verify_figures.py 04
"""
import os, re, sys

VOL1 = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CHAPTERS = os.path.join(VOL1, "chapters")

IMG_LINE = re.compile(r'^!\[\]\((.+?)\)$')
CAP_LINE = re.compile(r'^图\s*(\d+)\s*-\s*(\d+)')
REF_LINE = re.compile(r'图\s*(\d+)\s*-\s*(\d+)')
SUB_LINE = re.compile(r'^\(\s*[a-zA-Z]\s*\)')  # 子图标记 (a)/(b) 等，夹在图块与主题注之间

def main():
    ch = sys.argv[1]
    cands = [f for f in os.listdir(CHAPTERS) if f.startswith(ch + '_') and f.endswith('_fixed.md')]
    if not cands:
        print("未找到", ch); sys.exit(1)
    path = os.path.join(CHAPTERS, cands[0])
    # 读取并归一化换行（CRLF -> LF），避免尾部 \r 破坏正则 $ 匹配
    raw = open(path, encoding='utf-8', newline='').read().replace('\r\n', '\n').replace('\r', '\n')
    lines = raw.split('\n')

    present = {}          # "X-Y" -> (path_prefix, line_no)
    prefix_count = {}
    i = 0
    n = len(lines)
    while i < n:
        if IMG_LINE.match(lines[i]):
            # 图片块起始：吞掉连续的 ![](...) 行，以及块内 (a)/(b) 子题注行，
            # 直到遇到主题注（以“图”开头）或不属于块的普通内容行。
            k = i
            cap = None
            blk_prefix = 'figures/'
            while k < n:
                lm = IMG_LINE.match(lines[k])
                if lm:
                    p = lm.group(1)
                    blk_prefix = 'images/' if p.startswith('images/') else ('figures/' if p.startswith('figures/') else 'other')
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

    # 全部引用（限本章号）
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

    print(f"=== {cands[0]} ===")
    print(f"图块总数: {sum(prefix_count.values())}  (前缀: {prefix_count})")
    print(f"被引用图号数: {len(ref_keys)}  有图块图号数: {len(present_keys)}")
    print(f"\n缺图 ({len(missing)}):")
    for k in missing:
        print(f"  图{k}  首引行 {refs[k]}")
    print(f"\n孤儿图 ({len(orphan)}):")
    for k in orphan:
        print(f"  图{k}  题注行 {present[k][1]}")
    # 习题图引用（图号含汉字如 习题5-12图）单独提示
    ex_refs = [l for l in lines if '习题' in l and '图' in l]
    if ex_refs:
        print(f"\n(提示: 含 '{ch}' 章习题图引用需人工比对，上面 missing 仅覆盖数字图号)")

if __name__ == "__main__":
    main()
