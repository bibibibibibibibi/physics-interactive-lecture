#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Build figure-number -> image-hash mapping for Chapter 3 from original OCR md.

Strategy: parse pages_50_100 and pages_100_150 OCR markdown, collect ordered
events (image hashes and '图3-X' captions). For each caption, assign the nearest
preceding image hash (caption normally follows its figure image by 0-3 lines).
Inline/example images have no following '图3-X' caption and are ignored.
"""
import re
import os

ROOT = "/Users/xm/Desktop/大学物理课本ocr工程/vol1"
OCR_FILES = [
    os.path.join(ROOT, "output_vol1/pages_50_100/物理学上册_decrypted/ocr/物理学上册_decrypted.md"),
    os.path.join(ROOT, "output_vol1/pages_100_150/物理学上册_decrypted/ocr/物理学上册_decrypted.md"),
]

IMG_RE = re.compile(r'!\[\]\(images/([0-9a-f]+)\.jpg\)')
CAP_RE = re.compile(r'图\s*3-(\d+)')


def parse(path):
    events = []
    with open(path, encoding="utf-8") as f:
        for i, line in enumerate(f, 1):
            m = IMG_RE.search(line)
            if m:
                events.append(("img", i, m.group(1)))
                continue
            c = CAP_RE.search(line)
            if c:
                events.append(("cap", i, int(c.group(1))))
    return events


def build_all():
    mapping = {}  # fig_num -> dict(hash, gap, prefix, line)
    for path in OCR_FILES:
        prefix = "pages_50_100" if "pages_50_100" in path else "pages_100_150"
        events = parse(path)
        last_img = None
        last_img_line = None
        for kind, ln, val in events:
            if kind == "img":
                last_img = val
                last_img_line = ln
            else:
                fig = int(val)
                if last_img is not None:
                    gap = ln - last_img_line
                    if gap <= 6:
                        if fig not in mapping or gap < mapping[fig]["gap"]:
                            mapping[fig] = {"hash": last_img, "gap": gap,
                                           "prefix": prefix, "line": ln}
    return mapping


if __name__ == "__main__":
    m = build_all()
    print(f"Total mapped figures: {len(m)}")
    for fig in sorted(m):
        d = m[fig]
        print(f"图3-{fig:>2}  {d['prefix']}_{d['hash'][:12]}  gap={d['gap']}  line={d['line']}")
