#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""修复 vol2 _fixed.md 中 tabular 行内的 $$ 污染。

根因：fix_vol2_formula_delimiters.py 把整行表格数据行包成 $$...$$，
convert_tables.py 又把 | 换成 & 转成 tabular，导致 $$ 跨 & 包围、
数学模式失衡，产生大量 Missing $ 错误，进而破坏 .toc 写入使目录为空。

修复：在 \\begin{tabular}..\\end{tabular} 块内，凡含 $$ 的数据行，
剥离所有 $$，按 & 拆分单元格，非空单元格用 $...$ 重新包裹；
并把 ---------- 分隔行清理为空单元格。幂等。
"""
import os, glob, re, sys

CHAPTERS_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),
                            'chapters_vol2')


def fix_cell(c):
    c = c.strip()
    if c == '':
        return ''
    # 已是 $...$ 或 $$...$$ 包裹则保留
    if c.startswith('$') and c.endswith('$'):
        return c
    # 去掉残留的单个 $
    c = c.replace('$', '')
    return '$' + c + '$'


def fix_row_content(content):
    """content 为去掉 \\hline 前缀和 \\\\ 后缀后的单元格部分。"""
    # 剥离所有 $$ 与残留 $
    s = content.replace('$$', '').replace('$', '')
    cells = s.split('&')
    return ' & '.join(fix_cell(c) for c in cells)


def process_block(block):
    """处理一个 tabular 环境内部文本（不含 \\begin/\\end 行）。"""
    lines = block.split('\n')
    out = []
    for line in lines:
        stripped = line.strip()
        # 跳过分隔/横线行（仅 \\hline 或空）
        if stripped == '' or stripped == r'\hline':
            out.append(line)
            continue
        # 检测是否含 &（数据行）以及是否含 $$（污染行）
        has_amp = '&' in line
        has_dollar = '$$' in line or (line.count('$') % 2 == 1)
        if not has_amp:
            out.append(line)
            continue
        # 处理行尾 \\\\
        end = ''
        body = line
        if body.rstrip().endswith(r'\\'):
            end = r'\\'
            body = body.rstrip()[:-2].rstrip()
        # 处理行首 \\hline
        prefix = ''
        m = re.match(r'^(\s*\\hline\s*)', body)
        if m:
            prefix = m.group(1)
            body = body[m.end():]
        # ---------- 分隔行清理：单元格全为 - 或空
        cells_raw = [c.strip() for c in body.split('&')]
        if all((c == '' or set(c) <= set('-')) for c in cells_raw):
            new_body = ' & '.join('' for _ in cells_raw)
            out.append(prefix + new_body + ((' ' + end) if end else ''))
            continue
        if has_dollar:
            new_body = fix_row_content(body)
            out.append(prefix + new_body + ((' ' + end) if end else ''))
        else:
            out.append(line)
    return '\n'.join(out)


def process_md(path):
    with open(path, encoding='utf-8') as f:
        txt = f.read()
    # 找到所有 \begin{tabular}...\end{tabular} 块
    pat = re.compile(r'(\\begin\{tabular\}.*?\\end\{tabular\})', re.DOTALL)
    blocks = pat.findall(txt)
    fixed = 0
    if not blocks:
        return 0
    def repl(m):
        nonlocal fixed
        blk = m.group(1)
        # 拆出 begin/end 行
        lines = blk.split('\n')
        begin_line = lines[0]
        end_line = lines[-1]
        inner = '\n'.join(lines[1:-1])
        new_inner = process_block(inner)
        if new_inner != inner:
            fixed += 1
        return begin_line + '\n' + new_inner + '\n' + end_line
    new_txt = pat.sub(repl, txt)
    if new_txt != txt:
        with open(path, 'w', encoding='utf-8') as f:
            f.write(new_txt)
    return fixed


def main():
    targets = sys.argv[1:] if len(sys.argv) > 1 else None
    files = []
    if targets:
        for t in targets:
            files.extend(glob.glob(os.path.join(CHAPTERS_DIR, f'*{t}*_fixed.md')))
    else:
        files = sorted(glob.glob(os.path.join(CHAPTERS_DIR, '*_fixed.md')))
    total = 0
    for f in files:
        n = process_md(f)
        total += n
        if n:
            print(f"  fixed {os.path.basename(f)}: {n} tabular blocks")
    print(f"=== 共修复 {total} 个 tabular 块 ===")


if __name__ == '__main__':
    main()
