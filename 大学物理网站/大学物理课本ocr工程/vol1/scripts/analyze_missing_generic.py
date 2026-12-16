#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Generic missing-figure analyzer for any chapter.

For a given chapter number CH:
1. Scan ALL original OCR md files for '图CH-X' captions and their nearest
   preceding image -> OCR hash map (handles figures split across page ranges).
2. Parse chapters/0CH_..._fixed.md: figures present (caption-near-image) and
   figures referenced in text.
3. missing = referenced - present.
4. For each missing figure report OCR hash, source jpg availability, and
   whether chapters/figures + tex_output/figures already have png/pdf.
"""
import os
import re
import glob

ROOT = "/Users/xm/Desktop/大学物理课本ocr工程/vol1"
OCR_DIR = os.path.join(ROOT, "output_vol1")
IMG_RE = re.compile(r'!\[\]\(images/([0-9a-f]+)\.jpg\)')
CAP_RE = re.compile(r'图\s*(\d+)-(\d+)')


def ocr_map(ch):
    m = {}
    for f in sorted(glob.glob(os.path.join(OCR_DIR, "*", "ocr", "*.md"))):
        with open(f, encoding="utf-8") as fh:
            lines = fh.readlines()
        # collect image positions and caption positions for this chapter
        imgs = []  # (line, hash)
        caps = []  # (line, fig)
        for i, line in enumerate(lines, 1):
            im = IMG_RE.search(line)
            if im:
                imgs.append((i, im.group(1)))
            for c in CAP_RE.finditer(line):
                if int(c.group(1)) == ch:
                    caps.append((i, int(c.group(2))))
        # for each caption, find nearest image (preceding or following) within window
        for cli, fig in caps:
            best = None
            best_d = 999
            for ili, h in imgs:
                d = abs(ili - cli)
                if d <= 10 and d < best_d:
                    best = (h, d)
                    best_d = d
            if best is not None:
                if fig not in m or best_d < m[fig]["gap"]:
                    m[fig] = {"hash": best[0], "gap": best_d}
    return m


def basename_hash(path):
    base = os.path.basename(path)
    for ext in (".png", ".jpg", ".jpeg", ".pdf"):
        if base.lower().endswith(ext):
            base = base.rsplit(".", 1)[0]
    return base


def parse_fixed(ch, fixed_path):
    IMG = re.compile(r'!\[\]\(([^)]+)\)')
    with open(fixed_path, encoding="utf-8") as fh:
        lines = fh.readlines()
    img_lines = {}
    caption_near_img = {}
    referenced = set()
    for i, line in enumerate(lines, 1):
        im = IMG.search(line)
        if im:
            img_lines[i] = basename_hash(im.group(1))
            for j in range(i, min(i + 4, len(lines) + 1)):
                c = CAP_RE.search(lines[j - 1])
                if c and int(c.group(1)) == ch:
                    caption_near_img[int(c.group(2))] = i
                    break
        for c in CAP_RE.finditer(line):
            if int(c.group(1)) == ch:
                referenced.add(int(c.group(2)))
    return img_lines, caption_near_img, referenced


def main(ch):
    fixed_files = glob.glob(os.path.join(ROOT, "chapters", "%02d_*_fixed.md" % ch))
    if not fixed_files:
        print("No _fixed.md for chapter", ch)
        return
    fixed_path = fixed_files[0]
    print(f"Chapter {ch} fixed md: {os.path.basename(fixed_path)}")
    om = ocr_map(ch)
    img_lines, present_dict, referenced = parse_fixed(ch, fixed_path)
    present = set(present_dict.keys())
    missing = sorted(referenced - present)
    print(f"  present figures : {len(present)} -> {sorted(present)}")
    print(f"  referenced      : {len(referenced)} -> {sorted(referenced)}")
    print(f"  MISSING         : {len(missing)} -> {missing}")
    print()
    src_root = os.path.join(ROOT, "images_deleted_backup/images")
    ch_fig = os.path.join(ROOT, "chapters/figures")
    tx_fig = os.path.join(ROOT, "tex_output/figures")
    need_gen = []
    print("  missing -> OCR hash / source jpg / figures png+pdf")
    for fig in missing:
        d = om.get(fig)
        if not d:
            print(f"    图{ch}-{fig:>2}: NO OCR CAPTION MAPPED")
            need_gen.append((fig, None))
            continue
        h = d["hash"]
        src = os.path.exists(os.path.join(src_root, h + ".jpg"))
        cf = os.path.exists(os.path.join(ch_fig, h + ".png")) and os.path.exists(os.path.join(ch_fig, h + ".pdf"))
        tf = os.path.exists(os.path.join(tx_fig, h + ".pdf"))
        flag = "src=Y" if src else "src=N"
        flag += " chFig=Y" if cf else " chFig=N"
        flag += " txFig=Y" if tf else " txFig=N"
        print(f"    图{ch}-{fig:>2}: {h[:14]}... ({flag})")
        if not cf:
            need_gen.append((fig, h))
    print()
    print(f"  figures needing png+pdf generation: {len(need_gen)}")
    return missing, om


if __name__ == "__main__":
    import sys
    for ch in (7, 8):
        main(ch)
        print("=" * 60)
