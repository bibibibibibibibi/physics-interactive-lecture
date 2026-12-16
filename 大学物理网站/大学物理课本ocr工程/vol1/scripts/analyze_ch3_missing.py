#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Definitively determine which Chapter 3 figures are missing (![]() absent)
in _fixed.md, and supply OCR-derived hashes for backfill.

Steps:
1. Parse OCR mapping (fig -> hash/prefix) via proximity (reuse logic).
2. Parse _fixed.md:
   - For each '![]()' image, find the nearest following caption '图3-X' (within 3 lines) -> present figure.
   - Collect all '图3-X' mentions (caption or bare text reference).
   - A figure is 'missing' if it is referenced in text but has no '![]()'.
"""
import re
import os

ROOT = "/Users/xm/Desktop/大学物理课本ocr工程/vol1"
FIXED = os.path.join(ROOT, "chapters/03_第三章_动量守恒定律和能量守恒定律_fixed.md")
OCR_FILES = [
    os.path.join(ROOT, "output_vol1/pages_50_100/物理学上册_decrypted/ocr/物理学上册_decrypted.md"),
    os.path.join(ROOT, "output_vol1/pages_100_150/物理学上册_decrypted/ocr/物理学上册_decrypted.md"),
]
IMG_RE = re.compile(r'!\[\]\(([^)]+)\)')
CAP_RE = re.compile(r'图\s*3-(\d+)')


def basename_hash(path):
    base = os.path.basename(path)
    if base.lower().endswith(('.png', '.jpg', '.jpeg', '.pdf')):
        base = base.rsplit('.', 1)[0]
    return base

# ---- OCR mapping ----
def ocr_map():
    m = {}
    for path in OCR_FILES:
        prefix = "pages_50_100" if "pages_50_100" in path else "pages_100_150"
        with open(path, encoding="utf-8") as f:
            lines = f.readlines()
        last_img = None
        last_line = None
        for i, line in enumerate(lines, 1):
            im = IMG_RE.search(line)
            if im:
                last_img = basename_hash(im.group(1))
                last_line = i
                continue
            c = CAP_RE.search(line)
            if c:
                fig = int(c.group(1))
                if last_img is not None and (i - last_line) <= 6:
                    if fig not in m or (i - last_line) < m[fig]["gap"]:
                        m[fig] = {"hash": last_img, "gap": i - last_line, "prefix": prefix}
    return m

# ---- fixed.md parse ----
def parse_fixed():
    with open(FIXED, encoding="utf-8") as f:
        lines = f.readlines()
    # record image line numbers and hashes
    img_lines = {}
    caption_near_img = {}  # fig -> img_line
    bare_refs = set()
    all_fig_mentions = {}
    for i, line in enumerate(lines, 1):
        im = IMG_RE.search(line)
        if im:
            img_lines[i] = basename_hash(im.group(1))
            # look ahead up to 3 lines for a caption
            for j in range(i, min(i + 4, len(lines) + 1)):
                c = CAP_RE.search(lines[j - 1])
                if c:
                    caption_near_img[int(c.group(1))] = i
                    break
        # record ALL figure mentions with their line
        for c in CAP_RE.finditer(line):
            fig = int(c.group(1))
            all_fig_mentions.setdefault(fig, []).append(i)
    # figures that have an image
    present = set(caption_near_img.keys())
    # figures mentioned in text (anywhere) -> referenced
    referenced = set(all_fig_mentions.keys())
    missing = sorted(referenced - present)
    return img_lines, caption_near_img, present, referenced, missing, all_fig_mentions

if __name__ == "__main__":
    om = ocr_map()
    img_lines, caption_near_img, present, referenced, missing, mentions = parse_fixed()
    print(f"Present figures (have ![]()+caption): {sorted(present)}")
    print(f"Total referenced in text: {sorted(referenced)}")
    print(f"MISSING (referenced but no image): {missing}")
    print()
    print("=== OCR hashes for missing figures ===")
    for fig in missing:
        if fig in om:
            d = om[fig]
            print(f"图3-{fig:>2}: {d['prefix']}_{d['hash']}  (gap={d['gap']})")
        else:
            print(f"图3-{fig:>2}: *** NO OCR CAPTION MAPPED ***")
    print()
    # also report figures present but whose hash mismatches OCR (sanity)
    print("=== present figures -> hash (sanity) ===")
    for fig in sorted(present):
        ln = caption_near_img[fig]
        h = img_lines[ln]
        ocr = om.get(fig, {}).get("hash", "?")
        flag = "" if ocr == h else "  <-- hash differs from OCR"
        print(f"图3-{fig:>2}: {h[:14]}... (ocr={ocr[:14] if ocr!='?' else '?'}){flag}")
