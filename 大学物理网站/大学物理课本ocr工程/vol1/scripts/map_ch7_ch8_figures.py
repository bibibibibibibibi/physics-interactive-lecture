#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Map Chapter 7/8 figure numbers -> source OCR image hash (raw jpg).

Why this script exists:
- The OCR for pages_250_300 / pages_300_350 / pages_350_400 dumps ALL figures
  at the TOP of the md and the text body (with captions) below. So a naive
  caption<->image proximity matcher finds nothing.
- BUT the text body ALSO repeats `![](images/<hash>.jpg)` immediately next to
  each `图CH-X` caption. Mapping each caption to its nearest body image recovers
  the hash reliably.
- NB: the OCR image path is a BARE 64-hex hash (`images/<hash>.jpg`), while
  _fixed.md references carry an added `pages_NNN_NNN_` prefix
  (`figures/pages_NNN_NNN_<hash>.png`). The 64-hex core is identical.

Validated: for Chapter 7 the min-distance candidate matches the actual
_fixed.md hash for every present figure (7-1,3,4,5,6,8,10,11,12,13).

Also emits, for each figure, the first line in _fixed.md that references it
("如图CH-X所示" / "图CH-X"), used as the insertion anchor.

Usage:  python3 map_ch7_ch8_figures.py 7
        python3 map_ch7_ch8_figures.py 8
        python3 map_ch7_ch8_figures.py 7 8
"""
import os
import re
import glob
import sys

ROOT = "/Users/xm/Desktop/大学物理课本ocr工程/vol1"
OCR_DIR = os.path.join(ROOT, "output_vol1")
IMG = re.compile(r'([0-9a-f]{64})\.jpg')
CAP = re.compile(r'图\s*(\d+)-(\d+)')
# 64-hex hash inside figures/...png (prefix may be present)
PNG = re.compile(r'([0-9a-f]{64})\.png')

# per-chapter widening for figures whose caption sits far from its image
WIDE = {7: {7: 40}}  # 图7-7 needs a wide window


def ocr_files():
    # TWO directory levels between output_vol1 and ocr/  (pages_NNN / <book> / ocr)
    return sorted(glob.glob(os.path.join(OCR_DIR, "*", "*", "ocr", "*.md")))


def min_map(ch, default_W=20):
    m = {}  # fig -> (dist, hash)
    for f in ocr_files():
        lines = open(f, encoding="utf-8").readlines()
        imgs = [(i, IMG.search(l).group(1)) for i, l in enumerate(lines, 1) if IMG.search(l)]
        for i, l in enumerate(lines, 1):
            for c in CAP.finditer(l):
                if int(c.group(1)) != ch:
                    continue
                fig = int(c.group(2))
                W = WIDE.get(ch, {}).get(fig, default_W)
                best = None
                bd = 999
                for j, h in imgs:
                    d = abs(j - i)
                    if d <= W and d < bd:
                        best = (d, h)
                        bd = d
                if best and (fig not in m or best[0] < m[fig][0]):
                    m[fig] = best
    return m


def present_map(ch, fixed_path):
    """fig -> set of 64-hex hashes already in _fixed.md.

    A figure is 'present' if any image line (figures/*.png OR images/*.jpg)
    sits within +/-3 lines of its caption line (handles image-first and
    image-after caption layouts).
    """
    out = {}
    lines = open(fixed_path, encoding="utf-8").readlines()
    # pre-collect image line numbers
    img_lines = [i for i, l in enumerate(lines, 1) if PNG.search(l) or re.search(r'images/[0-9a-f]{64}\.jpg', l)]
    for i, l in enumerate(lines, 1):
        s = re.search(r'图\s*(\d+)-(\d+)', l)
        if not s or int(s.group(1)) != ch:
            continue
        fig = int(s.group(2))
        if any(abs(i - k) <= 3 for k in img_lines):
            # grab the nearest image hash(es)
            for k in img_lines:
                if abs(i - k) <= 3:
                    mm = PNG.search(lines[k - 1]) or re.search(r'([0-9a-f]{64})\.jpg', lines[k - 1])
                    if mm:
                        out.setdefault(fig, set()).add(mm.group(1))
    return out


def referenced_and_anchor(ch, fixed_path):
    """fig -> first referencing line number in _fixed.md (insertion anchor)."""
    lines = open(fixed_path, encoding="utf-8").readlines()
    anchor = {}
    for i, l in enumerate(lines, 1):
        for c in CAP.finditer(l):
            if int(c.group(1)) != ch:
                continue
            fig = int(c.group(2))
            if fig not in anchor:
                anchor[fig] = i
    return anchor


def main():
    chapters = [int(x) for x in sys.argv[1:]] or [7, 8]
    for ch in chapters:
        fixed = glob.glob(os.path.join(ROOT, "chapters", "%02d_*_fixed.md" % ch))[0]
        m = min_map(ch)
        pres = present_map(ch, fixed)
        anch = referenced_and_anchor(ch, fixed)
        referenced = sorted(anch.keys())
        present = sorted(pres.keys())
        missing = sorted(set(referenced) - set(present))
        print("=" * 72)
        print(f"Chapter {ch}  fixed={os.path.basename(fixed)}")
        print(f"  referenced={len(referenced)} present={len(present)} MISSING={missing}")
        print("-" * 72)
        print(f"  {'fig':>5} {'status':>8} {'dist':>4}  hash / anchor_line")
        for fig in referenced:
            cand = m.get(fig)
            if fig in pres:
                status = "present"
                h = sorted(pres[fig])[0][:16]
            elif cand:
                status = "MISSING"
                h = cand[1][:16]
            else:
                status = "NO-MAP"
                h = "-"
            d = cand[0] if cand else "-"
            print(f"  {ch}-{fig:<3} {status:>8} {str(d):>4}  {h}  anchor=L{anch.get(fig)}")
        print()
        # dump machine-readable missing list
        print("  MISSING detail (hash for backfill):")
        for fig in missing:
            cand = m.get(fig)
            line = f"    {ch}-{fig}: " + (cand[1] if cand else "!!! NOT FOUND !!!")
            print(line)


if __name__ == "__main__":
    main()
