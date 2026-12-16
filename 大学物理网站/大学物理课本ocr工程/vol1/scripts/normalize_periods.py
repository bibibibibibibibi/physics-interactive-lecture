#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
规范化半角句号（任务 #21）

将中文语境下被 OCR 误写成半角 "." 的句号，规范为全角"。"（U+3002）。

安全规则（R1，唯一生效规则）：
  匹配一个 "."，当且仅当：
    (1) 它前面是「汉字 或 中文闭括号 )】”』」 ，或中文句读 、，：；！？」；
    (2) 它后面是「行尾 / 空白 / 汉字 / 中文闭括号」。
  由于要求"前为汉字/中文标点"，以下情况天然被排除，不会误伤：
    - 小数 3.14        （"." 前是数字）
    - 缩写 J.J.汤姆孙   （内部 "." 前是字母）
    - Markdown 编号标题 #### 1. 质点  （"." 前是空格/数字）
    - 图片引用 ![](figures/x.png)  （"." 前是十六进制字母/数字，且后是 ")"）
    - 行内公式 $a=b.$ （"." 前是字母）

保留 CRLF 行尾（open/newline="" 读写，R1 仅替换 "." 为 "。"，\r\n 不动）。

用法：
  python normalize_periods.py --dry-run            # 全部章节，仅统计不改写
  python normalize_periods.py --dry-run 04 05 06   # 指定章节
  python normalize_periods.py                       # 全部章节，实际改写
  python normalize_periods.py 04 05 06              # 指定章节，实际改写
"""
import os, re, sys, argparse

CH = "chapters"
# 仅字符类内部内容（不含外层 []），拼接进 (?<=[...]) 时由外层提供方括号
CJK_CLOSE = r'\u4e00-\u9fff）】”』」、，：；！？'

# R1: lookbehind 要求前为汉字/中文闭标点；lookahead 要求后为行尾/空白/汉字/中文闭标点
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
    ap = argparse.ArgumentParser(description="规范化半角句号为全角句号（U+3002）")
    ap.add_argument("chapters", nargs="*", help="章节两位编号，如 04 05 06；省略则处理全部")
    ap.add_argument("--dry-run", action="store_true", help="只统计与展示，不写入文件")
    args = ap.parse_args()

    all_fixed = sorted(f for f in os.listdir(CH) if f.endswith("_fixed.md"))
    if args.chapters:
        want = set(args.chapters)
        targets = [f for f in all_fixed if f[:2] in want]
        missing = want - {f[:2] for f in all_fixed}
        if missing:
            print(f"[warn] 未找到章节: {sorted(missing)}", file=sys.stderr)
    else:
        targets = all_fixed

    total = 0
    print(f"{'章节':<6} {'文件':<46} {'将转换':>6}")
    print("-" * 70)
    for f in targets:
        path = os.path.join(CH, f)
        raw = open(path, encoding="utf-8", newline="").read()
        n = count_matches(raw)
        total += n
        tag = f[:2]
        print(f"{tag:<6} {f:<46} {n:>6}")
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
        # 仅当有变化才写回
        if new != raw:
            open(path, "w", encoding="utf-8", newline="").write(new)
            print(f"[write] {f} 已规范化")
        else:
            print(f"[skip]  {f} 无变化")

if __name__ == "__main__":
    main()
