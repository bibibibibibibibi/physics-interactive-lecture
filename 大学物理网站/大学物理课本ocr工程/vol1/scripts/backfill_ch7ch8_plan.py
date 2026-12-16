#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""只读诊断：为 ch7/ch8 缺图回填产出执行计划。
打印每个缺失图的：_fixed.md 锚点上下文、OCR 子图块(±6行)、源jpg备份是否存在。
不改动任何文件。"""
import re, glob, os

ROOT = "vol1"
OCR = os.path.join(ROOT, "output_vol1")
BACKUP = os.path.join(ROOT, "images_deleted_backup", "images")
IMG = re.compile(r'([0-9a-f]{64})\.jpg')
CAP = re.compile(r'图\s*(\d+)-(\d+)')

files = sorted(glob.glob(os.path.join(OCR, "*", "*", "ocr", "*.md")))


def ocr_block(ch, fig, W=6):
    """返回该图在 OCR 中所有候选子图 hash（题注行±W内的图片）。"""
    caps = []
    for f in files:
        lines = open(f, encoding="utf-8").readlines()
        for i, l in enumerate(lines, 1):
            if re.search(rf'图\s*{ch}-\s*{fig}(?!\d)', l) or re.search(rf'图\s*{ch}-{fig}\b', l):
                caps.append((f, i))
    out, seen = [], set()
    for f, ci in caps:
        lines = open(f, encoding="utf-8").readlines()
        imgs = [(j, IMG.search(l).group(1)) for j, l in enumerate(lines, 1) if IMG.search(l)]
        for j, h in imgs:
            if abs(j - ci) <= W and h not in seen:
                seen.add(h)
                out.append((abs(j - ci), h, os.path.basename(f)[:16]))
    return sorted(out)


def backup_for(h):
    cand = glob.glob(os.path.join(BACKUP, f"*_{h}.jpg"))
    return cand[0] if cand else None


missing = {
    7: [2, 7, 14, 15, 16, 17, 18, 19, 20, 21, 22],
    8: [6, 9, 10, 11, 12, 13, 20, 22, 29],
}
fixed = {
    7: os.path.join(ROOT, "chapters", "07_第七章_恒定磁场_fixed.md"),
    8: os.path.join(ROOT, "chapters", "08_第八章_电磁感应_电磁场_fixed.md"),
}

for ch in (7, 8):
    print(f"\n{'='*78}\nCHAPTER {ch}\n{'='*78}")
    flines = open(fixed[ch], encoding="utf-8").readlines()
    for fig in missing[ch]:
        # first caption occurrence in _fixed.md
        anchor = None
        for i, l in enumerate(flines, 1):
            if re.search(rf'图\s*{ch}-\s*{fig}(?!\d)', l) or re.search(rf'图\s*{ch}-{fig}\b', l):
                anchor = i
                break
        ctx = ""
        if anchor:
            lo = max(1, anchor - 2)
            hi = min(len(flines), anchor + 2)
            ctx = " | ".join(f"L{k}:{flines[k-1].strip()[:60]}" for k in range(lo, hi + 1))
        blk = ocr_block(ch, fig)
        print(f"\n--- 图{ch}-{fig}  anchor=L{anchor} ---")
        print(f"    _fixed上下文: {ctx}")
        print(f"    OCR子图块({len(blk)}):")
        for d, h, src in blk:
            b = backup_for(h)
            print(f"      d{d} {h}  src={src}  backup={'OK '+os.path.basename(b) if b else 'MISSING'}")
