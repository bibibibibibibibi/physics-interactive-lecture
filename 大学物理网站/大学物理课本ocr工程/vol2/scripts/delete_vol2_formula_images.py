#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
vol2 删除公式/空白图引用（保留 403 插图）。
规则：凡 `![](../images_vol2/<hash>.jpg)` 且 <hash> 不在 triage KEEP 集合中的纯图片行，删除。
KEEP 集合从 triage_report.txt 的"保留的插图"段提取（403 个，全部已确认存在于 images_vol2/）。
保留 CRLF 行尾。先 --dry-run 统计，再 --apply 落盘。
"""
import os, re, sys

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
VOL2 = os.path.dirname(SCRIPT_DIR)
CHAPTERS = os.path.join(VOL2, "chapters_vol2")
TRIAGE = os.path.join(VOL2, "triage_report.txt")

IMG_PURE = re.compile(r'^!\[\]\(\.\./images_vol2/(pages_[0-9a-f_]+\.jpg)\)\s*$')

def load_keep():
    keep = set()
    f = open(TRIAGE, encoding='utf-8')
    in_keep = False
    for line in f:
        if '保留的插图' in line:
            in_keep = True
            continue
        if in_keep and (line.strip().startswith('--- ') or '删除' in line):
            in_keep = False
        if in_keep:
            m = re.search(r'pages_[0-9a-f_]+\.jpg', line)
            if m:
                keep.add(m.group(0))
    f.close()
    return keep

def main():
    apply = '--apply' in sys.argv
    keep = load_keep()
    print(f"KEEP 集合大小: {len(keep)}")
    total_dropped = 0
    total_kept_img = 0
    for fn in sorted(os.listdir(CHAPTERS)):
        if not fn.endswith('_fixed.md'):
            continue
        path = os.path.join(CHAPTERS, fn)
        raw = open(path, encoding='utf-8', newline='').read()
        lines = raw.split('\n')
        out = []
        dropped = 0
        kept_img = 0
        for ln in lines:
            m = IMG_PURE.match(ln)
            if m and m.group(1) not in keep:
                dropped += 1
                continue
            if m:
                kept_img += 1
            out.append(ln)
        new_raw = '\n'.join(out)
        # CRLF 已由 split('\n')/join('\n') 原样保留（每行残留 \r），无需额外替换
        total_dropped += dropped
        total_kept_img += kept_img
        print(f"  {fn}: 删 {dropped} 行, 留插图 {kept_img} 行, 总行变化 {len(lines)-len(out)}")
        if apply:
            with open(path, 'w', encoding='utf-8', newline='') as w:
                w.write(new_raw)
    print(f"\n合计: 删除 {total_dropped} 行, 保留插图引用 {total_kept_img} 行")
    if not apply:
        print("(dry-run，未落盘。加 --apply 执行)")

if __name__ == "__main__":
    main()
