#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
规范化半角句号（vol2 适配版，对齐 vol1 任务 #21）

将中文语境下被 OCR 误写成半角 "." 的句号，规范为全角"。"（U+3002）。
规则与 vol1/scripts/normalize_periods.py 完全一致（R1 唯一生效规则）：
  "." 前为汉字/中文闭标点，后为行尾/空白/汉字/中文闭标点 → 转 "。"。
  天然排除：小数、缩写、Markdown 编号标题、图片引用、行内公式。

与 vol1 版差异：
  - CH 基于本脚本位置推导到 vol2/chapters_vol2，不依赖 cwd；
  - 章节文件名非两位编号前缀，故不使用章节过滤参数（始终处理全部 *_fixed.md）。

保留 CRLF 行尾（open/newline="" 读写）。
"""
import os, re, sys, argparse

HERE = os.path.dirname(os.path.abspath(__file__))
CH = os.path.normpath(os.path.join(HERE, "..", "chapters_vol2"))

CJK_CLOSE = r'\u4e00-\u9fff）】”』」、，：；！？'
R1 = re.compile(r'(?<=[' + CJK_CLOSE + r'])\.(?=$|[' + CJK_CLOSE + r'\s])')

def normalize_text(txt: str) -> str:
    return R1.sub('。', txt)

def count_matches(txt: str) -> int:
    return len(R1.findall(txt))

def collect_samples(txt: str, k: int = 6):
    out = []
    for i, ln in enumerate(txt.split('\n')):
        s = ln.rstrip('\r')
        for m in R1.finditer(s):
            if len(out) >= k:
                return out
            start = m.start()
            seg = s[max(0, start - 16):start + 8].replace('\r', '')
            out.append((i + 1, seg + '  <<<'))
    return out

def main():
    ap = argparse.ArgumentParser(description="vol2 规范化半角句号为全角句号（U+3002）")
    ap.add_argument("--dry-run", action="store_true", help="只统计与展示，不写入文件")
    args = ap.parse_args()

    targets = sorted(f for f in os.listdir(CH) if f.endswith("_fixed.md"))

    total = 0
    print(f"{'文件':<46} {'将转换':>6}")
    print("-" * 70)
    for f in targets:
        path = os.path.join(CH, f)
        raw = open(path, encoding="utf-8", newline="").read()
        n = count_matches(raw)
        total += n
        print(f"{f:<46} {n:>6}")
        if args.dry_run:
            for ln, seg in collect_samples(raw, 4):
                print(f"        L{ln}: …{seg}")
    print("-" * 70)
    print(f"合计将转换半角'.'→'。' = {total} 处  模式={'dry-run(不改写)' if args.dry_run else '实际改写'}")

    if args.dry_run:
        return

    for f in targets:
        path = os.path.join(CH, f)
        raw = open(path, encoding="utf-8", newline="").read()
        new = normalize_text(raw)
        if new != raw:
            open(path, "w", encoding="utf-8", newline="").write(new)
            print(f"[write] {f} 已规范化")
        else:
            print(f"[skip]  {f} 无变化")

if __name__ == "__main__":
    main()
