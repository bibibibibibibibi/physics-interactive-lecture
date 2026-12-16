#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""vol2 数学公式花括号配平（精准版）。

只处理真正的分组花括号 `{` `}`（忽略转义的 `\{` `\}` 与转义美元 `\$`），
对 open>close 的 math span 在其末尾补 `}`；对 open<close 的在其开头补 `{`。
不改动已平衡的 span，不动图片引用与 CRLF 行尾。

用法:
  python3 fix_vol2_braces_v2.py --dry-run
  python3 fix_vol2_braces_v2.py --apply
"""
import os, re, sys

VOL2 = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CHAPTERS = os.path.join(VOL2, 'chapters_vol2')
FILES = sorted(f for f in os.listdir(CHAPTERS) if f.endswith('_fixed.md'))

# display math $$...$$ (可跨行)；inline $...$ (单行)
DISPLAY = re.compile(r'(?<!\$)\$\$(?P<d>[\s\S]*?)\$\$(?!\$)')
INLINE = re.compile(r'(?<!\\)\$(?!\$)(?P<i>(?:\\.|[^\n$\\])*?)(?<!\\)\$')


def brace_diff(s):
    """仅统计真实分组花括号，跳过转义 \\{ \\} 及其后的转义字符。"""
    opens = closes = 0
    i = 0
    n = len(s)
    while i < n:
        c = s[i]
        if c == '\\' and i + 1 < n:
            i += 2
            continue
        if c == '{':
            opens += 1
        elif c == '}':
            closes += 1
        i += 1
    return opens - closes


def fix_span(m, which):
    inner = m.group(which)
    diff = brace_diff(inner)
    if diff > 0:                       # 仅处理缺右括号 -> 末尾补 }(安全)
        return m.group(0)[:-2] + '}' * diff + m.group(0)[-2:]
    return m.group(0)


def fix_text(text):
    # 先处理 display（长），再处理 inline；用占位避免二次匹配
    placeholders = []

    def stash(m):
        inner = m.group('d')
        diff = brace_diff(inner)
        if diff > 0:
            fixed = '$$' + inner + '}' * diff + '$$'
        else:
            fixed = m.group(0)
        ph = f"\x00{len(placeholders)}\x00"
        placeholders.append(fixed)
        return ph

    text = DISPLAY.sub(stash, text)

    def stash2(m):
        inner = m.group('i')
        diff = brace_diff(inner)
        if diff > 0:
            fixed = '$' + inner + '}' * diff + '$'
        else:
            fixed = m.group(0)
        ph = f"\x00{len(placeholders)}\x00"
        placeholders.append(fixed)
        return ph

    text = INLINE.sub(stash2, text)

    for i, fixed in enumerate(placeholders):
        text = text.replace(f"\x00{i}\x00", fixed)
    return text


def main():
    mode = 'apply' if '--apply' in sys.argv else 'dry-run'
    total = 0
    for fn in FILES:
        path = os.path.join(CHAPTERS, fn)
        with open(path, 'r', encoding='utf-8', newline='') as f:
            text = f.read()
        new = fix_text(text)
        if new != text:
            # 统计改动数（用 diff 行数近似）
            added = sum(1 for a, b in zip(text.split('\n'), new.split('\n')) if a != b)
            total += 1
            print(f"### {fn}: {added} 行含配平改动")
            if mode == 'dry-run':
                # 仅打印前若干改动片段
                for a, b in zip(text.split('\n'), new.split('\n')):
                    if a != b:
                        print(f"  - {a[:90]}")
                        print(f"  + {b[:90]}")
            else:
                with open(path, 'w', encoding='utf-8', newline='') as f:
                    f.write(new)
                print(f"    已写回")
        else:
            print(f"### {fn}: 无需改动")
    print(f"\n共 {total} 个文件被改动（{mode}）")


if __name__ == '__main__':
    main()
