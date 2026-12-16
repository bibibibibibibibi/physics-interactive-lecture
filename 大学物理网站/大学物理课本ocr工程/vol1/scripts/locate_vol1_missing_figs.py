#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""定位上册(ch1/4/5/6)真缺图的 OCR 源 hash。

方法：扫描 output_vol1/pages_*/*/ocr/*.md，对每个「图CH-X」独立题注行，
找其前后最近(双向, gap<=WINDOW)的图片行 `![](images/<hash>.jpg)`，得到 hash。
再确认源 jpg：优先 backup(images_deleted_backup/images/pages_<range>_<hash>.jpg)，
否则 OCR 源(output_vol1/pages_<range>/*/ocr/images/<hash>.jpg)。
输出每张目标缺图的 hash/ gap/ range/ 源路径，供回填脚本复用。
"""
import os, re, glob, sys

ROOT = "/Users/xm/Desktop/大学物理课本ocr工程/vol1"
OCR_MDS = glob.glob(os.path.join(ROOT, "output_vol1", "pages_*", "*", "ocr", "*.md"))
BACKUP = os.path.join(ROOT, "images_deleted_backup", "images")

CAP = re.compile(r'^图\s*(\d+)\s*[-\uFF0D\u2212]\s*(\d+)(?:\s|$|[\u4e00-\u9fff])')
IMG = re.compile(r'^!\[\]\(images/([0-9a-f]+)\.jpg\)')
WINDOW = 25

TARGETS = {
    1: [21],
    4: [6, 11, 17, 23, 40, 45, 18, 19, 27, 30],   # 后4个为之前标不可恢复者，复核是否其实有源
    5: [4, 14],
    6: [16],
}

# 预扫描每个 ocr md：range + (caps, imgs)
def range_of(path):
    for p in path.split("/"):
        if p.startswith("pages_"):
            return p
    return "?"

def main():
    best = {}   # (ch,fig) -> (hash, gap, range, ocr_md)
    for f in OCR_MDS:
        rng = range_of(f)
        try:
            lines = open(f, encoding="utf-8").read().split("\n")
        except Exception:
            continue
        imgs = []   # (pos, hash)
        caps = []   # (pos, ch, fig)
        for i, l in enumerate(lines):
            s = l.strip()
            m = IMG.match(s)
            if m:
                imgs.append((i, m.group(1)))
            c = CAP.match(s)
            if c:
                caps.append((i, int(c.group(1)), int(c.group(2))))
        for ci, ch, fig in caps:
            b = None; bd = 999
            for ii, h in imgs:
                d = abs(ii - ci)
                if d <= WINDOW and d < bd:
                    bd = d; b = h
            if b:
                key = (ch, fig)
                if key not in best or bd < best[key][1]:
                    best[key] = (b, bd, rng, f)

    for ch, figs in TARGETS.items():
        for fig in figs:
            key = (ch, fig)
            print(f"==== 图{ch}-{fig} ====")
            if key not in best:
                print("  NO OCR CAPTION MAPPED (OCR 中无题注/无近邻图)")
                continue
            h, gap, rng, f = best[key]
            # 源 jpg
            bk = glob.glob(os.path.join(BACKUP, f"*_{h}.jpg"))
            ocr_img = os.path.join(ROOT, "output_vol1", rng, "*", "ocr", "images", f"{h}.jpg")
            ocr_cands = glob.glob(ocr_img)
            src = bk[0] if bk else (ocr_cands[0] if ocr_cands else None)
            print(f"  hash={h}")
            print(f"  gap={gap}  range={rng}  ocr_md_lines~{os.path.basename(f)}")
            print(f"  backup={'Y '+bk[0] if bk else 'N'}  ocr_src={'Y '+ocr_cands[0] if ocr_cands else 'N'}")
            print(f"  源路径: {src if src else '!!! 无源'}")

if __name__ == "__main__":
    main()
