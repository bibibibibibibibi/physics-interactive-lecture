#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
vol2 公式花括号独立配平器 (fix_vol2_formulas.py)
- 扫描每个 _fixed.md 中的数学区 ($...$, $$...$$, \begin{X}...\end{X})
- 计算每段数学内容的「净花括号余额」(忽略 \{ 和 \})
- 净余额 > 0 (OCR 吞了 })  -> 在区尾补 } *余额
- 净余额 < 0 (OCR 吞了 {)  -> 在区首补 { *|余额|
- 绝不删除、绝不动定界符、绝不改换行(CRLF 保留)
- 逐区独立，临时负平衡不触发(这是上一版炸 ch09 的根因)
"""
import os, sys, glob

SRC_DIR = "/Users/xm/Desktop/大学物理课本ocr工程/vol2/chapters_vol2"

def find_regions(text):
    """返回 [(content_start, content_end, insert_after_open, insert_before_close, kind)]"""
    regions = []
    i = 0
    n = len(text)
    while i < n:
        # $$ 优先
        if text[i:i+2] == '$$':
            j = text.find('$$', i+2)
            if j == -1:
                break
            regions.append((i+2, j, i+2, j, '$$'))
            i = j + 2
            continue
        if text[i] == '$':
            j = text.find('$', i+1)
            if j == -1:
                break
            regions.append((i+1, j, i+1, j, '$'))
            i = j + 1
            continue
        if text[i:i+6] == '\\begin' and text[i+6:i+7] == '{':
            name_end = text.find('}', i+7)
            if name_end != -1:
                name = text[i+7:name_end]
                depth = 1
                k = name_end + 1
                end_start = -1
                end_idx = -1
                while k < n:
                    if text[k:k+6] == '\\begin' and text[k+6:k+7] == '{':
                        ne = text.find('}', k+7)
                        if ne != -1 and text[k+7:ne] == name:
                            depth += 1
                            k = ne + 1
                            continue
                    if text[k:k+4] == '\\end' and text[k+4:k+5] == '{':
                        ne = text.find('}', k+5)
                        if ne != -1 and text[k+5:ne] == name:
                            depth -= 1
                            if depth == 0:
                                end_start = k
                                end_idx = ne + 1
                                break
                            k = ne + 1
                            continue
                    k += 1
                if end_idx != -1:
                    regions.append((name_end+1, end_start, name_end+1, end_start, 'env'))
                    i = end_idx
                    continue
        i += 1
    return regions

def net_balance(s):
    bal = 0
    i = 0
    L = len(s)
    while i < L:
        c = s[i]
        if c == '\\' and i+1 < L and s[i+1] in '{}':
            i += 2
            continue
        if c == '{':
            bal += 1
        elif c == '}':
            bal -= 1
        i += 1
    return bal

def fix_file(path, dry=False):
    with open(path, 'r', encoding='utf-8', newline='') as f:
        text = f.read()
    regions = find_regions(text)
    edits = []  # (pos, insert_str)
    counts = {'gt0': 0, 'lt0': 0, 'zero': 0}
    for (cs, ce, iao, ibc, kind) in regions:
        bal = net_balance(text[cs:ce])
        if bal > 0:
            edits.append((ibc, '}' * bal))
            counts['gt0'] += 1
        elif bal < 0:
            edits.append((iao, '{' * (-bal)))
            counts['lt0'] += 1
        else:
            counts['zero'] += 1
    if not dry and edits:
        edits.sort(key=lambda x: x[0], reverse=True)
        out = text
        for pos, s in edits:
            out = out[:pos] + s + out[pos:]
        with open(path, 'w', encoding='utf-8', newline='') as f:
            f.write(out)
    return counts, len(edits)

if __name__ == '__main__':
    dry = '--dry' in sys.argv
    files = sorted(glob.glob(os.path.join(SRC_DIR, '*_fixed.md')))
    total = 0
    print(f"mode={'DRY' if dry else 'APPLY'}  files={len(files)}")
    for fp in files:
        c, ne = fix_file(fp, dry=dry)
        total += ne
        print(f"  {os.path.basename(fp):40s} regions_ok={c['zero']:4d}  +}}= {c['gt0']:3d}  +{{= {c['lt0']:3d}  edits={ne}")
    print(f"TOTAL EDITS = {total}")
