#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
为 ch4/5/6 建立 OCR md 的 hash→图号 映射，并用 _fixed.md 中【已存在】图块做校验：
若对“已存在图”的预测 hash 与 _fixed.md 实际 hash 一致，则映射规则可信，可用于推断缺图 hash。

用法: python3 map_ch456_figures.py 04
"""
import os, re, sys

VOL1 = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CHAPTERS = os.path.join(VOL1, "chapters")
BACKUP = os.path.join(VOL1, "images_deleted_backup", "images")

IMG = re.compile(r'^!\[\]\((?:images|figures)/pages_(\d+_\d+)_([0-9a-f]+)\.(?:jpg|png)\)')
CAP = re.compile(r'^图\s*(\d+)\s*-\s*(\d+)')

def load(path):
    return open(path, encoding='utf-8', newline='').read().replace('\r\n', '\n').replace('\r', '\n')

def main():
    ch = sys.argv[1]
    raw_files = [f for f in os.listdir(CHAPTERS) if f.startswith(ch + '_') and not f.endswith('_fixed.md') and f.endswith('.md')]
    fixed_files = [f for f in os.listdir(CHAPTERS) if f.startswith(ch + '_') and f.endswith('_fixed.md')]
    if not raw_files or not fixed_files:
        print("缺少文件", ch); sys.exit(1)
    raw = load(os.path.join(CHAPTERS, raw_files[0]))
    fixed = load(os.path.join(CHAPTERS, fixed_files[0]))

    # --- OCR md: 图片(位置,hash) 与 题注(位置,图号) ---
    raw_lines = raw.split('\n')
    ocr_imgs = []   # (pos, hash, pages)
    ocr_caps = []   # (pos, fig)
    for i, l in enumerate(raw_lines, 1):
        m = IMG.match(l.strip())
        if m:
            ocr_imgs.append((i, m.group(2), m.group(1)))
            continue
        c = CAP.match(l.strip())
        if c and int(c.group(1)) == int(ch):
            ocr_caps.append((i, int(c.group(2))))
    ocr_caps.sort()

    # 映射规则：每张图归属于“位置 >= 该图、且最小的题注”（即紧随其后的题注）
    def fig_of(pos):
        best = None
        for cp, cf in ocr_caps:
            if cp >= pos:
                return cf
        return ocr_caps[-1][1] if ocr_caps else None

    predicted = {}  # fig -> set(hashes)
    for pos, h, pages in ocr_imgs:
        f = fig_of(pos)
        if f is None:
            continue
        predicted.setdefault(f, []).append((h, pages))

    # --- _fixed.md: 已存在图块的实际 hash（按图号） ---
    fixed_lines = fixed.split('\n')
    present = {}  # fig -> set(hash)
    i = 0
    n = len(fixed_lines)
    while i < n:
        m = IMG.match(fixed_lines[i].strip())
        if m:
            j = i
            hashes = []
            while j < n and IMG.match(fixed_lines[j].strip()):
                hashes.append(m2_group(m))
                j += 1
            # 题注
            k = j
            while k < n and fixed_lines[k].strip() == '':
                k += 1
            cap = CAP.match(fixed_lines[k].strip()) if k < n else None
            if cap and int(cap.group(1)) == int(ch):
                present.setdefault(int(cap.group(2)), set()).update(hashes)
            i = j
        else:
            i += 1

    def m2_group(m):
        return m.group(2)

    # --- 校验：已存在图，预测 vs 实际 ---
    print(f"=== {fixed_files[0]} ===")
    print(f"OCR md 图片数={len(ocr_imgs)}  题注数={len(ocr_caps)}")
    print(f"\n[校验] 已存在图块的预测准确率:")
    ok = 0; bad = 0
    for f in sorted(present):
        actual = present[f]
        pred = set(h for h, p in predicted.get(f, []))
        # 预测与实际的“交集”应非空；若预测集合==实际集合最佳
        inter = actual & pred
        status = "OK" if actual <= pred else "MISMATCH"
        if actual <= pred:
            ok += 1
        else:
            bad += 1
        print(f"  图{ch}-{f}: 实际={len(actual)} 预测={len(pred)} 交集={len(inter)} [{status}]")
    print(f"  -> 已存在图校验: 通过 {ok} / 异常 {bad}")

    # --- 缺图候选（用 verify_figures 的缺图清单，这里直接列出 predicted 中未被 present 覆盖且正文引用的）---
    # 简单列出：所有被预测、但实际 present 中缺失的图号
    all_refs = set(present.keys()) | set(predicted.keys())
    missing = sorted(all_refs - set(present.keys()))
    print(f"\n[缺图候选] (预测存在但 _fixed.md 无图块):")
    for f in missing:
        pred = predicted.get(f, [])
        backs = []
        for h, p in pred:
            found = bool(glob_backup(h))
            backs.append(("OK" if found else "NOBACKUP"))
        print(f"  图{ch}-{f}: hash数={len(pred)} 备份={'/'.join(backs)}")
        for h, p in pred:
            print(f"      {p}_{h[:16]}... 备份={'Y' if glob_backup(h) else 'N'}")

def glob_backup(hash64):
    import glob
    return glob.glob(os.path.join(BACKUP, f"*_{hash64}.jpg"))

if __name__ == "__main__":
    main()
