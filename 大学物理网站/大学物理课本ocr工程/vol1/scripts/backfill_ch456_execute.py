#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
第4/5/6章缺图回填执行脚本（仿 ch7/8 已验证管线，修正 OCR 题注缺损/错位）。

映射规则（analyze_ocr）：
  每张图归属于「其位置之后、最近的题注」(图X-Y)。
  题注识别：行首「图」+ 图号 + (连字符/全角减号/minus) + 图号，其后须为空白或CJK
            （避免把「图4-2中的圆盘…」这类行内长句误判为题注）。
  尾部保护：章节末尾「习题」区大量无题注图片，若某图之后无任何题注且距上一题注
            > TRAILING_GAP 行，则判定为无题注习题图，排除（不归入任何图号）。

插入策略（analyze_fixed + 决策）：
  - 若 _fixed.md 存在独立的「图X-Y」题注行（行首为「图」），则在其【前】插入图片块，
    复用该题注（避免正文出现重复题注）。
  - 否则（仅存在行内引用如「如图4-X所示」或一个都无→用首次出现），在首次引用【后】
    插入图片块 + 题注行（题注文本取自 OCR 题注）。

手工归属（MANUAL_OVERRIDE）：OCR 题注缺失/错位、但源图可据相邻顺序判定者。
不可恢复（UNRECOVERABLE）：OCR 中该图号既无题注也无相邻图片者，仅标注跳过。

用法: python3 backfill_ch456_execute.py [--dry-run] [--ch 4]
"""
import os, re, glob, shutil, sys
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VOL1 = ROOT
CHAPTERS = os.path.join(VOL1, "chapters")
FIGURES = os.path.join(CHAPTERS, "figures")
TEX_FIGS = os.path.join(VOL1, "tex_output", "figures")
BACKUP = os.path.join(VOL1, "images_deleted_backup", "images")

DRY_RUN = "--dry-run" in sys.argv
CH_FILTER = None
for a in sys.argv[1:]:
    if a.startswith("--ch="):
        CH_FILTER = int(a.split("=")[1])

TRAILING_GAP = 40  # 行：末尾无题注图片距上一题注超过此值则排除

# 缺图清单（来自 verify_figures 权威核验）
MISSING = {
    4: [4, 6, 11, 17, 18, 19, 22, 23, 27, 30, 31, 40, 45, 47],
    5: [2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 14],
    6: [9, 16, 17],
}

RAW_FILES = {
    4: "04_第四章_刚体转动和流体运动.md",
    5: "05_第五章_静电场.md",
    6: "06_第六章_静电场中的导体与电介质.md",
}
FIXED_FILES = {
    4: "04_第四章_刚体转动和流体运动_fixed.md",
    5: "05_第五章_静电场_fixed.md",
    6: "06_第六章_静电场中的导体与电介质_fixed.md",
}

# 手工归属: ch -> fig -> [(hash, prefix), ...]
# 依据：相邻图片顺序 + 排除已存在图号，判定 OCR 题注缺失/错位图的归属。
MANUAL_OVERRIDE = {
    # 5-12 仅有行内引用(如图5-12所示@L286)，其图位于 L286 与 图5-13(L320) 之间
    5: {12: [("afcd1d407f63e02a97984e1994543473bd5b0d7b90c2bda0fb6d53df9bfbad1e", "150_200")]},
    # 6-9 题注@L159 后首图 L160（OCR 把 6-10 题注错置其后，L162 属 6-10）
    6: {9: [("1c102cceb9be0fddca96331efc9ba54391f5d82e16317ce83be097477a3dc2d2", "200_250")]},
}
# 真正无法恢复（OCR md 无对应图片 / 源图未被备份）
UNRECOVERABLE = {
    4: [18, 19, 27, 30],
    6: [16],
}

# 题注：支持 连字符/全角减号/minus；其后须为空白或行尾或CJK（排除「图4-2中的…」）
CAP = re.compile(r'^图\s*(\d+)\s*[-\uFF0D\u2212]\s*(\d+)(?:\s|$|[\u4e00-\u9fff])')
# 行内引用搜索（ anywhere ）
REF = re.compile(r'图\s*(\d+)\s*[-\uFF0D\u2212]\s*(\d+)')
IMG = re.compile(r'^!\[\]\((?:images|figures)/pages_(\d+_\d+)_([0-9a-f]+)\.(?:jpg|png)\)')


def read_text(p):
    return open(p, encoding="utf-8", newline="").read().replace("\r\n", "\n").replace("\r", "\n")


def find_backup(hash64):
    cand = glob.glob(os.path.join(BACKUP, f"*_{hash64}.jpg"))
    return cand[0] if cand else None


def analyze_ocr(ch):
    raw = read_text(os.path.join(CHAPTERS, RAW_FILES[ch]))
    lines = raw.split("\n")
    imgs = []   # (pos, prefix, hash)
    caps = []   # (pos, fig)  -- 仅独立题注行
    for i, l in enumerate(lines, 1):
        s = l.strip()
        m = IMG.match(s)
        if m:
            imgs.append((i, m.group(1), m.group(2)))
            continue
        c = CAP.match(s)
        if c and int(c.group(1)) == ch:
            caps.append((i, int(c.group(2))))
    caps.sort()

    groups = {}
    captext = {}
    for pos, prefix, h in imgs:
        nxt = None
        for cp, cf in caps:
            if cp >= pos:
                nxt = (cp, cf)
                break
        if nxt is None:
            # 末尾无后续题注：距上一题注超阈值则排除
            if caps and (pos - caps[-1][0]) <= TRAILING_GAP:
                groups.setdefault(caps[-1][1], []).append((h, prefix))
            continue
        groups.setdefault(nxt[1], []).append((h, prefix))
        # 记录题注文本（取该 fig 在 OCR 中的独立题注行原文）
        if nxt[1] not in captext:
            cap_line = lines[nxt[0] - 1].strip()
            captext[nxt[1]] = cap_line
    return groups, captext, caps


def analyze_fixed(ch):
    fixed = read_text(os.path.join(CHAPTERS, FIXED_FILES[ch]))
    lines = fixed.split("\n")
    present = {}
    standalone = {}
    first_ref = {}
    i = 0
    n = len(lines)
    while i < n:
        s = lines[i].strip()
        m = IMG.match(s)
        if m:
            hashes = []
            j = i
            while j < n and IMG.match(lines[j].strip()):
                mj = IMG.match(lines[j].strip())
                hashes.append(mj.group(2))
                j += 1
            k = j
            while k < n and lines[k].strip() == "":
                k += 1
            cap = CAP.match(lines[k].strip()) if k < n else None
            if cap and int(cap.group(1)) == ch:
                present.setdefault(int(cap.group(2)), set()).update(hashes)
            i = j
        else:
            r = REF.search(s)
            if r and int(r.group(1)) == ch:
                fig = int(r.group(2))
                if fig not in first_ref:
                    first_ref[fig] = i + 1
                if s.startswith("图") and fig not in standalone:
                    standalone[fig] = i + 1
            i += 1
    return present, standalone, first_ref


def validate(ch, groups, present):
    ok = bad = 0
    details = []
    for f in sorted(present):
        actual = present[f]
        pred = set(h for h, p in groups.get(f, []))
        if actual <= pred:
            ok += 1
        else:
            bad += 1
            details.append((f, actual, pred))
    return ok, bad, details


def make_figures(src_jpg, hash64, prefix):
    stem = f"pages_{prefix}_{hash64}"  # 必须与 insert_block 的 pages_ 引用前缀一致
    png = os.path.join(FIGURES, f"{stem}.png")
    pdf = os.path.join(FIGURES, f"{stem}.pdf")
    img = Image.open(src_jpg)
    if DRY_RUN:
        print(f"      [DRY] -> {os.path.basename(png)} ({img.size}) + .pdf")
        return png, pdf
    os.makedirs(FIGURES, exist_ok=True)
    img.save(png)
    img.save(pdf, "PDF", resolution=150.0)
    print(f"      OK {os.path.basename(png)} ({img.size})")
    return png, pdf


def sync_to_texout(pdf):
    dest = os.path.join(TEX_FIGS, os.path.basename(pdf))
    if DRY_RUN:
        print(f"      [DRY] copy -> tex_output/figures/{os.path.basename(pdf)}")
        return
    os.makedirs(TEX_FIGS, exist_ok=True)
    shutil.copy2(pdf, dest)


def insert_block(fixed_path, ch, fig, hashes_prefixes, caption_for_new, anchor_mode, anchor_line):
    with open(fixed_path, encoding="utf-8", newline="") as fh:
        raw = fh.read()
    has_crlf = "\r" in raw
    E = "\r\n" if has_crlf else "\n"
    lines = [l.rstrip("\r") for l in raw.split("\n")]

    block = []
    nh = len(hashes_prefixes)
    for k, (h, p) in enumerate(hashes_prefixes):
        backup = find_backup(h)
        if not backup:
            print(f"      WARNING: no backup for hash {h[:14]} — SKIP panel")
            continue
        block.append(f"![](figures/pages_{p}_{h}.png)")
        if nh > 1:
            block.append("(%s)" % chr(ord("a") + k))
    if anchor_mode == "after":
        block.append(caption_for_new)

    if not block:
        print(f"      ERROR: empty block for 图{ch}-{fig}")
        return

    idx = anchor_line - 1
    if anchor_mode == "before":
        new_lines = lines[:idx] + [""] + block + [""] + lines[idx:]
    else:
        new_lines = lines[: idx + 1] + [""] + block + [""] + lines[idx + 1 :]

    if DRY_RUN:
        print(f"      [DRY] insert {len(block)} line(s) ({anchor_mode}) around L{anchor_line}")
        for b in block:
            print(f"           | {b[:70]}")
        return

    out = "".join(c + E for c in new_lines)
    with open(fixed_path, "w", encoding="utf-8", newline="") as f:
        f.write(out)
    print(f"      inserted {len(hashes_prefixes)} panel(s) ({anchor_mode}) @L{anchor_line}")


def main():
    stats = {"gen": 0, "ins": 0, "err": [], "unrec": []}
    chs = [CH_FILTER] if CH_FILTER else [4, 5, 6]
    for ch in chs:
        groups, captext, _ = analyze_ocr(ch)
        present, standalone, first_ref = analyze_fixed(ch)
        ok, bad, details = validate(ch, groups, present)
        print(f"\n{'='*64}\nChapter {ch}: {FIXED_FILES[ch]}")
        print(f"  现存图校验: 通过 {ok} / 异常 {bad}")
        for f, actual, pred in details:
            print(f"    MISMATCH 图{ch}-{f}: actual={actual} pred={pred}")

        # 应用手工归属：先从自动分组移除这些 hash，再写入 override 目标组
        ov = MANUAL_OVERRIDE.get(ch, {})
        ov_hashes = set(h for h, p in sum(ov.values(), []))
        for fig in list(groups):
            groups[fig] = [(h, p) for (h, p) in groups[fig] if h not in ov_hashes]
        for fig, hps in ov.items():
            groups[fig] = list(hps)

        miss = MISSING[ch]
        unrec = set(UNRECOVERABLE.get(ch, []))
        print(f"  缺图 {len(miss)} 张: {miss}")
        for fig in sorted(miss):
            if fig in unrec:
                stats["unrec"].append(f"ch{ch}-{fig}: OCR 无对应图片，无法恢复")
                print(f"\n  图{ch}-{fig}: !! 不可恢复（OCR 中无对应图片），跳过")
                continue
            hp = groups.get(fig)
            if not hp:
                stats["err"].append(f"ch{ch}-{fig}: 无映射")
                print(f"\n  图{ch}-{fig}: !! 未在 OCR md 找到映射")
                continue
            missing_backup = [h for h, p in hp if not find_backup(h)]
            cap = captext.get(fig, f"图{ch}-{fig}")
            if fig in standalone:
                mode = "before"
                anchor = standalone[fig]
            else:
                mode = "after"
                anchor = first_ref.get(fig)
            print(f"\n  图{ch}-{fig}: {len(hp)} 面板, 策略={mode}@L{anchor}")
            print(f"     题注候选: {cap[:50]}")
            for h, p in hp:
                bk = find_backup(h)
                print(f"     {p}_{h[:16]}... 备份={'Y' if bk else 'N'}")
            if missing_backup:
                stats["err"].append(f"ch{ch}-{fig}: 缺备份 {missing_backup}")
                print(f"      !! 缺备份，跳过")
                continue
            if anchor is None:
                stats["err"].append(f"ch{ch}-{fig}: 无锚点")
                print(f"      !! 无锚点，跳过")
                continue

            for h, p in hp:
                backup = find_backup(h)
                png, pdf = make_figures(backup, h, p)
                sync_to_texout(pdf)
                stats["gen"] += 1
            insert_block(
                os.path.join(CHAPTERS, FIXED_FILES[ch]),
                ch, fig, hp, cap, mode, anchor,
            )
            stats["ins"] += 1

    print(f"\n{'='*64}")
    print(f"DONE: 生成图片={stats['gen']} 插入图块={stats['ins']}")
    if stats["unrec"]:
        print(f"不可恢复({len(stats['unrec'])}):")
        for e in stats["unrec"]:
            print(f"  - {e}")
    if stats["err"]:
        print(f"ERRORS({len(stats['err'])}):")
        for e in stats["err"]:
            print(f"  - {e}")
    if not DRY_RUN:
        print("\n下一步: regen_single.py 04/05/06 && xelatex 验证")


if __name__ == "__main__":
    main()
