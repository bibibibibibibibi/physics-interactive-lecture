#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""为 vol2/chapters_vol2/*_fixed.md 中花括号失衡的数学公式补 '}'。

策略（保守、可重入）：
  - 逐行处理，保留 CRLF（按 \n 切分，行尾 \r 不动）。
  - 用正则匹配每个数学 span：$...$ 或 $$...$$。
  - 仅当 span 内 '{' 个数 > '}' 个数时，在 span 末尾（闭合定界符前）补 '}'×差值。
  - 已平衡 span 完全不动；不影响非数学文本。
  - 这专治 OCR 吞掉下标/根式/分式外层 '}' 导致的 "Missing } inserted" 错误。

用法:
  python3 fix_vol2_braces.py --dry-run     # 仅报告，不写文件
  python3 fix_vol2_braces.py --apply       # 实际修改
"""
import sys, os, re

VOL2 = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CHAPTERS = os.path.join(VOL2, 'chapters_vol2')
MATH_RE = re.compile(r'(?<!\\)\$\$(?P<d>[\s\S]*?)(?<!\\)\$\$|(?<!\\)\$(?P<i>[\s\S]*?)(?<!\\)\$')


def count_diff(inner):
    """'{}' 计数差值（open - close）。先剔除字面花括号 \{ \}（非分组）。"""
    s = inner.replace('\\{', '').replace('\\}', '')
    return s.count('{') - s.count('}')


def fix_span(m):
    if m.group('d') is not None:        # display $$...$$
        inner = m.group('d')
        diff = count_diff(inner)
        if diff > 0:
            return '$$' + inner + '}' * diff + '$$'
        return m.group(0)
    else:                               # inline $...$
        inner = m.group('i')
        diff = count_diff(inner)
        if diff > 0:
            return '$' + inner + '}' * diff + '$'
        return m.group(0)


def fix_line(line):
    return MATH_RE.sub(fix_span, line)


def main():
    mode = sys.argv[1] if len(sys.argv) > 1 else '--dry-run'
    apply = (mode == '--apply')
    md_files = sorted(f for f in os.listdir(CHAPTERS) if f.endswith('_fixed.md'))
    total_fixed = 0
    for fn in md_files:
        path = os.path.join(CHAPTERS, fn)
        with open(path, encoding='utf-8', newline='') as f:
            raw = f.read()
        lines = raw.split('\n')
        new_lines = []
        file_changed = 0
        for ln in lines:
            fixed = fix_line(ln)
            if fixed != ln:
                file_changed += 1
                total_fixed += 1
                if not apply:
                    # 显示改动（去掉行尾 \r 便于阅读）
                    print(f"[{fn}:{len(new_lines)+1}]")
                    print(f"  - {ln.rstrip(chr(13))}")
                    print(f"  + {fixed.rstrip(chr(13))}")
            new_lines.append(fixed)
        if apply and file_changed:
            with open(path, 'w', encoding='utf-8', newline='') as f:
                f.write('\n'.join(new_lines))
        if file_changed:
            print(f"### {fn}: {file_changed} 行需补 '}}' {' [已写回]' if apply else '[dry-run]'}")
    print(f"\n共 {total_fixed} 处花括号需补 '}}'。")


if __name__ == '__main__':
    main()
