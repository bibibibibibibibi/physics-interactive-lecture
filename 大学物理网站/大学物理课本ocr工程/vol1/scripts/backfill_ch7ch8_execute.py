#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
第7、8章缺图回填执行脚本。
基于 OCR 题注上下文验证后的权威 hash 分配表。
对每个缺失图：从源 jpg 备份生成 chapters/figures/<prefix>_<hash>.png+.pdf，
插入 _fixed.md（锚点后，CRLF），复制 pdf 到 tex_output/figures/。

用法: python3 backfill_ch7ch8_execute.py [--dry-run]
"""
import os, sys, re, glob, shutil
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VOL1 = ROOT  # vol1/
CHAPTERS = os.path.join(VOL1, "chapters")
FIGURES = os.path.join(CHAPTERS, "figures")
TEX_FIGS = os.path.join(VOL1, "tex_output", "figures")
BACKUP = os.path.join(VOL1, "images_deleted_backup", "images")

DRY_RUN = "--dry-run" in sys.argv

# ── 权威 hash 分配表（经 OCR 题注上下文 + 肉眼核对确认）─────────
# 每项: fig_num -> [(hash64, caption_text), ...]
# caption 来自 OCR 正文紧随图后的独立题注行。
PLAN = {
    7: {
        2:  [("b41c2a01f8fc79f79f84a44db8cf54217e2d05346a6b0880d9be517783e32141",
             "图7-2 半球形接地电极的电流线分布")],
        7:  [("28fee5b359c6192bb5efff29c43fb36e0c8e78969628de9cb2e96e19e5ebc470",
             "图7-7")],
        14: [("8a1d678042413cab072718f0f0cec16e2634d62479560a4eb4992aa5cc67717c",
              "图7-14 几种典型磁场的磁感线分布图")],
        15: [("13586b02a00bc542e98d99fd732fa7909f0beab26090be328c24f5fa88a144d5",
              "图7-15 长直密绕螺线管")],
        16: [("95ec686105f1cfa27227448818c61e7957e308ee51cfa5bbd929fa227e46b11f",
              "图7-16 环形螺线管")],
        17: [("2720ac1ad8fed7ee7444400b0e0a09cc20e20bf6d2140412115043defe9fc452",
              "图7-17 (a)"),
             ("bd46b14c3b91fbe53561d2ed30d59a4e404dd3fc52dc023b60a4ed4958251958",
              "图7-17 (b) 运动电荷的磁场方向")],
        18: [("ae8ac145a7d7423e2cbcfe93c031e4ae2cbf13d06f9cb5135f6a404100537b8e",
              "图7-18 霍耳效应")],
        19: [("a3ccaf1240093946b5e180e346b6645fdc081856998f33cb91d096f7ec4e9dd9",
              "图7-19 运动电荷的磁场")],
        20: [("998245e256054d92179701184378a9eb0305f2066e6a7402666159b81b638541",
              "图7-20 (a)"),
             ("4a30068b735f629f5a95a1a60e9254669f17c20ddf9b6b7ecef086a6f88ba63a",
              "图7-20 (b)"),
             ("790efb1f8b4d544cd6a2dedf0dc547d800fd2ddb26a7a4061694a2e7a325f6b8",
              "图7-20 (c) 载流长直导线的磁感线")],
        21: [("3c666b9dc723d8fdfbc806497b7bf1f18071d6a337effc7be32754b2c2a1694c",
              "图7-21 (a)"),
             ("7887b9b81c0aac9346a7967585993625a8e2f8e4e4be1fae88745875041c0f72",
              "图7-21 (b) 圆电流和载流长直螺线管的磁感线")],
        22: [("3d620d29f040d888cfb5d12eb89d43396dc2bfd9dee9badb02c9befed7add617",
              "图7-22 磁通量")],
    },
    8: {
        6:  [("3cc6a73f7c8c5f3d4ad1b3731105ea469e24c28006d482bf3de724d285395d2d",
              "图8-6 (a) 交流发电机的感应电动势"),
             ("ac7876772f3b0f74880ea1988d6eaf5d8a1317b58181c99b6ce5617cba1989c9",
              "图8-6 (b)")],
        9:  [("bc68e6f8ed02a85ed4f8b2de05316602697f7d77fa820ea09ba5c66cec9696fd",
              "图8-9 动生电动势")],
        10: [("011e8539a6a16f1aab859755d4f01bd023e37675d66489f5443ddfe76dc3906c",
              "图8-10")],
        11: [("75a225cfe6fcf8344039cafdb051234c51370418617697c7bd7decd9ef485b78",
              "图8-11 (a)"),
             ("3ada0e63b281422b79d6fad12c2c646e1743a1b6ca88b4bad8800dbc25167a8e",
              "图8-11 (b)")],
        12: [("308c2831213f3093611c55f8982537683aa29ecc2bf2420cc2b55a3115c339ba",
              "图8-12 圆盘发电机")],
        13: [("cfecfb7a5890e7c1322fc28ee9faf21949978d65e65f6fbd45d697bbb5eaa87b",
              "图8-13 电子感应加速器结构原理图")],
        20: [("82adbca6d3cdb4df904db363f57539a110814fe4003b12daab3943dc9e23a448",
               "图8-20 (a)"),
              ("1737c6af708255fe374a9fcadd3661bb3f9642995c8cff0e7a5783a068e97029",
               "图8-20 (b) 同轴圆筒导体")],
        22: [("19837436ec33035038689ff5195f8baa16398791556f93c05615c8de2f182402",
              "图8-22")],
        29: [("57e213091b507aa75452dec824d9d27221f982bc3319b922ffc9e9e0697dffd6",
              "图8-29 (a)"),
             ("5eb4860a1941a59ca3be92f2a6317f1448c69cd76e46fae844bdcfcc4b13fa92",
              "图8-29 (b) RL电路")],
    },
}

FIXED_FILES = {
    7: os.path.join(CHAPTERS, "07_第七章_恒定磁场_fixed.md"),
    8: os.path.join(CHAPTERS, "08_第八章_电磁感应_电磁场_fixed.md"),
}


def find_backup(hash64):
    """在备份目录中查找 pages_*_<hash>.jpg，返回完整路径或 None。"""
    cand = glob.glob(os.path.join(BACKUP, f"*_{hash64}.jpg"))
    return cand[0] if cand else None


def make_figures(src_jpg_path, hash64):
    """从源 jpg 生成 chapters/figures/<prefix>_<hash>.png 和 .pdf。返回 (png_path, pdf_path)。"""
    basename = os.path.basename(src_jpg_path)          # pages_250_300_<hash>.jpg
    prefix_hash = basename.rsplit(".", 1)[0]              # pages_250_300_<hash>
    stem = prefix_hash                                   # pages_250_300_<hash>

    png_path = os.path.join(FIGURES, f"{stem}.png")
    pdf_path = os.path.join(FIGURES, f"{stem}.pdf")

    img = Image.open(src_jpg_path)
    if DRY_RUN:
        print(f"      [DRY] would create {os.path.basename(png_path)} ({img.size})")
        print(f"      [DRY] would create {os.path.basename(pdf_path)}")
        return png_path, pdf_path

    os.makedirs(FIGURES, exist_ok=True)
    img.save(png_path)
    img.save(pdf_path, "PDF", resolution=150.0)
    print(f"      OK {os.path.basename(png_path)} ({img.size})")
    return png_path, pdf_path


def sync_to_texout(pdf_path):
    """复制 pdf 到 tex_output/figures/。"""
    dest = os.path.join(TEX_FIGS, os.path.basename(pdf_path))
    if DRY_RUN:
        print(f"      [DRY] would copy -> tex_output/figures/{os.path.basename(pdf_path)}")
        return
    os.makedirs(TEX_FIGS, exist_ok=True)
    shutil.copy2(pdf_path, dest)


def insert_figure(fixed_path, ch, fig_num, entries, anchor_line):
    """
    在 fixed_path 的 anchor_line 之后插入图块。
    entries: [(hash64, caption), ...]
    格式（匹配现有约定）：
      <空行>
      ![](figures/<prefix>_<hash>.png)
      ![](figures/<prefix>_<hash>.png)   # 多子图时多行
      图CH-X <caption>
      <空行>
    使用 CRLF 换行。
    """
    # 用 newline='' 关闭通用换行翻译，保留原始 \r，才能正确判断 CRLF 约定
    with open(fixed_path, encoding="utf-8", newline="") as fh:
        lines = fh.readlines()
    has_crlf = any("\r" in l for l in lines)
    newline = "\r\n" if has_crlf else "\n"

    # build insertion block
    block_lines = []
    for h, cap in entries:
        backup = find_backup(h)
        if not backup:
            print(f"      WARNING: no backup for hash {h[:14]} — SKIP")
            continue
        prefix_hash = os.path.basename(backup).rsplit(".", 1)[0]
        block_lines.append(f"![](figures/{prefix_hash}.png)")
    # 选取描述最丰富的子图题注（最长者），并去掉末尾冗余的 (a)/(b)/(c) 面板标记，
    # 得到规范整图题注；避免整图被误标为 (b)/(c) 或丢失描述（如 图8-6 末项无描述）。
    if entries:
        best_cap = max((c for _, c in entries), key=len)
        best_cap = re.sub(r"\s*\([a-zA-Z]\)$", "", best_cap).strip()
        block_lines.append(best_cap)

    idx = anchor_line - 1  # 0-based
    insert_before = idx + 1  # insert AFTER anchor line

    new_lines = (
        lines[:insert_before]
        + [newline]                          # blank line before
        + [l + newline for l in block_lines]  # figure block
        + [newline]                          # blank line after
        + lines[insert_before:]
    )

    if DRY_RUN:
        print(f"      [DRY] would insert {len(block_lines)} lines after L{anchor_line}")
        print(f"           block: {[l.strip()[:50] for l in block_lines]}")
        return

    with open(fixed_path, "w", encoding="utf-8", newline=newline) as f:
        f.writelines(new_lines)
    print(f"      inserted {len(entries)} image(s) after L{anchor_line}")


def find_anchor(ch, fig_num, fixed_path):
    """返回 _fixed.md 中首次出现 '图CH-fig' 的行号（1-based）。"""
    pat = re.compile(rf'图\s*{ch}-\s*{fig_num}(?!\d)|图\s*{ch}-{fig_num}\b')
    for i, l in enumerate(open(fixed_path, encoding="utf-8"), 1):
        if pat.search(l):
            return i
    return None


def main():
    total_images = sum(len(v) for p in PLAN.values() for v in p.values())
    print(f"=== ch7/ch8 backfill: {total_images} images across "
          f"{sum(len(v) for v in PLAN[7].values())} ch7 + "
          f"{sum(len(v) for v in PLAN[8].values())} ch8 figures ===")
    if DRY_RUN:
        print("*** DRY RUN — no files modified ***")

    stats = {"generated": 0, "inserted": 0, "errors": []}

    for ch in (7, 8):
        fixed = FIXED_FILES[ch]
        plan = PLAN[ch]
        print(f"\n{'='*60}\nChapter {ch}: {fixed}\n{'='*60}")

        for fig_num in sorted(plan.keys()):
            entries = plan[fig_num]
            anchor = find_anchor(ch, fig_num, fixed)
            print(f"\n  图{ch}-{fig_num}  anchor=L{anchor}  panels={len(entries)}")

            if anchor is None:
                stats["errors"].append(f"ch{ch}-{fig_num}: NO ANCHOR FOUND")
                print(f"      ERROR: no anchor in _fixed.md!")
                continue

            # 生成图片
            generated_paths = []
            for h, cap in entries:
                backup = find_backup(h)
                if not backup:
                    stats["errors"].append(f"ch{ch}-{fig_num} hash {h[:14]}: NO BACKUP")
                    print(f"      ERROR: backup missing for {h[:14]}")
                    continue
                png_p, pdf_p = make_figures(backup, h)
                generated_paths.append((h, png_p, pdf_p))
                sync_to_texout(pdf_p)
                stats["generated"] += 1

            if generated_paths:
                # 插入 md
                insert_figure(fixed, ch, fig_num, entries, anchor)
                stats["inserted"] += 1

    # summary
    print(f"\n{'='*60}")
    print(f"DONE: generated={stats['generated']} images, "
          f"inserted={stats['inserted']} figure blocks")
    if stats["errors"]:
        print(f"ERRORS ({len(stats['errors'])}):")
        for e in stats["errors"]:
            print(f"  - {e}")
    if not DRY_RUN:
        print("\nNext step: regen_single.py 07 && regen_single.py 08 && xelatex")


if __name__ == "__main__":
    main()
