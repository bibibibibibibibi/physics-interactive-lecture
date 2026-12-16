#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""上册(ch1/4/5/6) 真缺图回填 v2 —— 纠正旧 backfill_ch456 漏填。

映射表来自 locate_vol1_missing_figs.py 实跑结果（题注→最近 OCR 图片 hash，gap 均<=8）。
插入策略：
  - 若 _fixed.md 已有独立「图CH-X」题注行 → 在题注行【前】插入图片块（复用题注）。
  - 若 _fixed.md 无题注行（仅行内引用，如 4-27）→ 在首次引用【后】插入图片块 + 题注(取自 OCR)。
图片生成：Pillow 由源 jpg 生成 chapters/figures/pages_<range>_<hash>.png + .pdf；pdf 同步 tex_output/figures。
CRLF 铁律：读用 newline=''；落盘行尾与原文一致（检测到 \r 则 \r\n）。
前缀铁律：stem 必须 pages_<range>_<hash>，严禁删除式清理 figures。

用法: python3 backfill_vol1_missing_v2.py [--apply]
"""
import os, re, glob, shutil, sys
from PIL import Image

ROOT = "/Users/xm/Desktop/大学物理课本ocr工程/vol1"
CHAPTERS = os.path.join(ROOT, "chapters")
FIGURES = os.path.join(CHAPTERS, "figures")
TEX_FIGS = os.path.join(ROOT, "tex_output", "figures")
BACKUP = os.path.join(ROOT, "images_deleted_backup", "images")
OCR_MDS = glob.glob(os.path.join(ROOT, "output_vol1", "pages_*", "*", "ocr", "*.md"))

APPLY = "--apply" in sys.argv

# (ch,fig) -> (hash, range)  # 来自 locate_vol1_missing_figs.py
MAP = {
    (1, 21): ("90207eb45d1bca65a4743ec6f6ad6c632bb146548805aba58fa207c614326287", "pages_0_50"),
    (4, 6):  ("fa10d3e0f6ebcc02b9789194e4bc9678f1bb78ccd4f5882cf9a39ee9d6463257", "pages_100_150"),
    (4, 11): ("71b9e2daac3e68ceb2548bca497b9e9db1a3c32afdbcb5bb3d8a4e62c6379b49", "pages_100_150"),
    (4, 17): ("036e5e9bdfcc90284a71331bd9800b97e3c9a0e6729c705360c3b33ea5739765", "pages_100_150"),
    (4, 23): ("0434c0419bd0260e814022a5c8d542b097d157720ddf8af0cbfedc13ad3c00b8", "pages_100_150"),
    (4, 27): ("1d002eae71801a7a7b3e331ebf829ca63a32cd62794a5a683ba332472092d87c", "pages_100_150"),
    (4, 40): ("4846faf5427158033c2b2adfc0fbe32f00c8d642b359de25ed5168a600235aa4", "pages_150_200"),
    (4, 45): ("c7be8d48c1e6da147e52298b57c8209afa45061ff016a418bd85638f20092f7c", "pages_150_200"),
    (5, 4):  ("41b608255cde34cec77d41fa66f24fe09f66459e8207ba78393a7e0f5230dac0", "pages_150_200"),
    (5, 14): ("451dcbce90f027164faa2b567828ad88bb8b60276e3cf9af87711ee7bf3b0f7d", "pages_150_200"),
    (2, 9):  ("a3380ea14ef00a1cf9bc0b7899645d47ff64b7f2bd9a14b6110cd3c805f5343a", "pages_50_100"),
}
FIXED = {
    1: "01_第一章_质点运动学_fixed.md",
    2: "02_第二章_牛顿运动定律_fixed.md",
    4: "04_第四章_刚体转动和流体运动_fixed.md",
    5: "05_第五章_静电场_fixed.md",
    6: "06_第六章_静电场中的导体与电介质_fixed.md",
}
CAP = re.compile(r'^图\s*(\d+)\s*[-\uFF0D\u2212]\s*(\d+)(?:\s|$|[\u4e00-\u9fff])')
REF = re.compile(r'图\s*(\d+)\s*[-\uFF0D\u2212]\s*(\d+)')

def src_for(hash64, rng):
    bk = glob.glob(os.path.join(BACKUP, f"*_{hash64}.jpg"))
    if bk:
        return bk[0]
    oc = glob.glob(os.path.join(ROOT, "output_vol1", rng, "*", "ocr", "images", f"{hash64}.jpg"))
    return oc[0] if oc else None

def find_caption_text(ch, fig):
    """从 OCR md 取 ‘图CH-X ...’ 题注原文（用于 after 模式的新题注）。"""
    for f in OCR_MDS:
        for l in open(f, encoding="utf-8"):
            s = l.strip()
            m = CAP.match(s)
            if m and int(m.group(1)) == ch and int(m.group(2)) == fig:
                return s
    return f"图{ch}-{fig}"

def locate_anchor(lines, ch, fig):
    """返回 (mode, anchor_idx, caption_text_or_None)。
    mode='before' 若已有独立题注行；否则 'after' 用首次引用行，caption 需新建。"""
    for i, l in enumerate(lines):
        s = l.strip()
        m = CAP.match(s)
        if m and int(m.group(1)) == ch and int(m.group(2)) == fig:
            return ("before", i, None)
    # 无独立题注：找首次行内引用
    for i, l in enumerate(lines):
        if REF.search(l) and int(REF.search(l).group(1)) == ch and int(REF.search(l).group(2)) == fig:
            return ("after", i, find_caption_text(ch, fig))
    return (None, None, None)

def report_near_images(ch, fig, hash64):
    """在 OCR md 打印该图题注行 ±12 行内的图片清单，供核对是否错位。"""
    for f in OCR_MDS:
        lines = open(f, encoding="utf-8").read().split("\n")
        for i, l in enumerate(lines):
            s = l.strip()
            m = CAP.match(s)
            if m and int(m.group(1)) == ch and int(m.group(2)) == fig:
                print(f"      [OCR核对] 题注@{f.split('/')[-1]}:{i+1}: {s[:40]}")
                for j in range(max(0, i-12), min(len(lines), i+13)):
                    im = re.match(r'^!\[\]\(images/([0-9a-f]+)\.jpg\)', lines[j].strip())
                    if im:
                        d = j - i
                        mark = " <==选定" if im.group(1) == hash64 else ""
                        print(f"        行{j+1:>5} (Δ{d:>+3}): {im.group(1)[:16]}{mark}")
                return

def main():
    total = 0
    for (ch, fig), (h, rng) in MAP.items():
        fpath = os.path.join(CHAPTERS, FIXED[ch])
        raw = open(fpath, encoding="utf-8", newline="").read()
        has_crlf = "\r" in raw
        E = "\r\n" if has_crlf else "\n"
        lines = [l.rstrip("\r") for l in raw.split("\n")]
        mode, anchor, newcap = locate_anchor(lines, ch, fig)
        src = src_for(h, rng)
        print(f"\n==== 图{ch}-{fig} | mode={mode} | crlf={has_crlf} | src={'Y' if src else 'N'} ====")
        if mode is None:
            print("  !! 未找到插入锚点，跳过")
            continue
        if not src:
            print("  !! 无源 jpg，跳过")
            continue
        if mode == "before":
            print(f"      题注行 L{anchor+1}: {lines[anchor].strip()[:40]}")
            anchor_line = anchor + 1
        else:
            print(f"      首次引用行 L{anchor+1}: {lines[anchor].strip()[:40]}")
            print(f"      新建题注: {newcap[:40]}")
            anchor_line = anchor + 1
        report_near_images(ch, fig, h)
        if not APPLY:
            continue
        # 生成 png/pdf
        stem = f"{rng}_{h}"  # rng 已是 pages_<range>，勿再加 pages_
        png = os.path.join(FIGURES, f"{stem}.png")
        pdf = os.path.join(FIGURES, f"{stem}.pdf")
        img = Image.open(src)
        img.save(png); img.save(pdf, "PDF", resolution=150.0)
        shutil.copy2(pdf, os.path.join(TEX_FIGS, os.path.basename(pdf)))
        print(f"      GEN {os.path.basename(png)} ({img.size})")
        # 清理：删除该图所有已有引用行（纠正错位/重复），再重插到正确位置
        lines = [l for l in lines if stem not in l]
        if mode == "before":
            anchor = None
            for i, l in enumerate(lines):
                s = l.strip()
                m = CAP.match(s)
                if m and int(m.group(1)) == ch and int(m.group(2)) == fig:
                    anchor = i; break
            if anchor is None:
                print("      !! before 无题注行，跳过"); continue
            block = [f"![](figures/{stem}.png)", ""]
            new_lines = lines[:anchor] + [""] + block + lines[anchor:]
            ins_at = anchor + 1
        else:
            anchor = None
            for i, l in enumerate(lines):
                r = REF.search(l)
                if r and int(r.group(1)) == ch and int(r.group(2)) == fig:
                    anchor = i; break
            if anchor is None:
                print("      !! after 无引用，跳过"); continue
            block = [f"![](figures/{stem}.png)", "", newcap]
            new_lines = lines[: anchor + 1] + block + lines[anchor + 1:]
            ins_at = anchor + 2
        out = "".join(c + E for c in new_lines)
        with open(fpath, "w", encoding="utf-8", newline="") as fh:
            fh.write(out)
        print(f"      INSERTED(重插) @L{ins_at} (crlf={has_crlf})")
        total += 1
    print(f"\n{'='*60}\n{'APPLY 模式: ' if APPLY else 'DRY-RUN: '}插入图块={total}")
    if APPLY:
        print("下一步: regen_single.py 01/04/05/06 && xelatex 验证")

if __name__ == "__main__":
    main()
