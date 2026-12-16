#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""对给定的目标图号，在 OCR 源 md 中精确定位：caption 行之前最近的图像 hash。
用法: python3 locate_specific_figs.py
相比旧 locator 的"邻近任意图即视为已覆盖"启发式，本脚本按精确图号匹配 caption，
并向前回溯最近的图像行（最多 15 行），避免把相邻图（如 1-21/1-22、4-25/4-26）误判。
"""
import os, re, glob

VOL1 = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OCR_ROOT = os.path.join(VOL1, "output_vol1")

# 目标：(章, 图号)
TARGETS = [
    (1, 22),   # ch01 图1-22
    (4, 18),   # ch04 图4-18
    (4, 19),   # ch04 图4-19
    (4, 26),   # ch04 图4-26
    (4, 30),   # ch04 图4-30
    (6, 16),   # ch06 图6-16
]

IMG = re.compile(r'!\[\]\(images/([0-9a-f]+)\.jpg\)')
# caption：行首“图”+可选空格+章-图号；也容忍“图 4 - 26”这类乱空格
CAP = re.compile(r'^图\s*(\d+)\s*[-－−]\s*(\d+)')

def find_in_file(path, targets):
    """返回 { (ch,num): (hash, line_no, gap) }，每个目标取第一个（最近向前）匹配。"""
    res = {}
    try:
        raw = open(path, encoding='utf-8', newline='').read().replace('\r\n', '\n').replace('\r', '\n')
    except Exception as e:
        return res
    lines = raw.split('\n')
    n = len(lines)
    for i, ln in enumerate(lines):
        m = CAP.match(ln.strip())
        if not m:
            continue
        ch = int(m.group(1)); num = int(m.group(2))
        key = (ch, num)
        if key not in targets or key in res:
            continue
        # 向前回溯最近图像
        h = None; gap = None
        for j in range(i - 1, max(-1, i - 16), -1):
            im = IMG.search(lines[j])
            if im:
                h = im.group(1); gap = i - j
                break
        if h:
            res[key] = (h, i + 1, gap)
    return res

def main():
    ocr_files = sorted(glob.glob(os.path.join(OCR_ROOT, "**", "ocr", "*.md"), recursive=True))
    # 从路径推断 page bucket（pages_xxx_yyy）
    allres = {}
    for f in ocr_files:
        # bucket
        m = re.search(r'(pages_\d+_\d+)', f)
        bucket = m.group(1) if m else "unknown"
        found = find_in_file(f, set(TARGETS) - set(allres.keys()))
        for k, v in found.items():
            allres[k] = (bucket, v[0], v[1], v[2])
    print("目标图号定位结果：")
    for (ch, num) in TARGETS:
        if (ch, num) in allres:
            bucket, h, ln, gap = allres[(ch, num)]
            print(f"  图{ch}-{num}: bucket={bucket}  hash={h}  ocr行={ln}  gap={gap}")
        else:
            print(f"  图{ch}-{num}: *** 未在 OCR 源中找到 caption（可能确实无源图，不可恢复）***")

if __name__ == "__main__":
    main()
