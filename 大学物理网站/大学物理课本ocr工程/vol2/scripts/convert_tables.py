#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
将 vol2 _fixed.md 中的裸 | 文本表格转为 LaTeX tabular 环境。
检测规则：连续 ≥2 行，每行含 ≥2 个 '|' 且非图片引用。
输出：原地修改 _fixed.md，将 | 表格块替换为 \\begin{tabular}...\\end{tabular}。
用法: python3 convert_tables.py              # 处理全部章节
      python3 convert_tables.py ch09 ...     # 仅处理指定章
"""
import re, glob, os, sys

VOL2 = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CHAPTERS_DIR = os.path.join(VOL2, "chapters_vol2")

def is_table_line(line):
    s = line.strip()
    if not s or s.startswith('#') or s.startswith('!['):
        return False
    # Must have at least 2 pipes and not be an image ref
    if '| ' not in s and s.count('|') < 2:
        return False
    return True


def is_separator(line):
    """|------|------| style separator line."""
    return bool(re.match(r'^\s*\|[\s\-:|]+\|\s*$', line))


def parse_table_block(lines):
    """Parse raw lines into list of rows (each row = list of cell strings)."""
    rows = []
    for line in lines:
        s = line.strip()
        if s.startswith('|'): s = s[1:]
        if s.endswith('|'): s = s[:-1]
        cells = [c.strip() for c in s.split('|')]
        rows.append(cells)
    return rows


def block_to_latex(rows):
    """Convert parsed rows to LaTeX tabular string."""
    if not rows:
        return ""
    ncols = max(len(r) for r in rows)
    col_spec = "|" + "c|" * ncols + "|"
    out = []
    out.append(r"\begin{table}[htbp]")
    out.append(r"\centering")
    out.append(r"\begin{tabular}{" + col_spec + "}")
    out.append(r"\hline")
    for i, row in enumerate(rows):
        # Skip pure separator lines (only dashes/spaces/colons)
        if is_separator(' '.join(row)):
            continue
        # Pad row to ncols
        while len(row) < ncols:
            row.append("")
        latex_row = " & ".join(row) + r" \\"
        out.append(latex_row)
        out.append(r"\hline")
    out.append(r"\end{tabular}")
    out.append(r"\end{table}")
    return "\n".join(out)


def convert_file(filepath):
    with open(filepath, encoding='utf-8') as f:
        lines = f.readlines()

    new_lines = []
    i = 0
    tables_found = 0
    while i < len(lines):
        # Start of potential table?
        if is_table_line(lines[i]):
            # Collect consecutive table lines
            block_start = i
            block = []
            while i < len(lines) and is_table_line(lines[i]):
                block.append(lines[i])
                i += 1
            # Need at least 2 rows to qualify as table
            if len(block) >= 2:
                rows = parse_table_block(block)
                latex = block_to_latex(rows)
                new_lines.append(latex + "\n\n")
                tables_found += 1
                continue
        new_lines.append(lines[i])
        i += 1

    if tables_found > 0:
        with open(filepath, 'w', encoding='utf-8') as f:
            f.writelines(new_lines)
    return tables_found


def main():
    targets = sys.argv[1:] if len(sys.argv) > 1 else None
    files = []
    if targets:
        for t in targets:
            found = glob.glob(os.path.join(CHAPTERS_DIR, "*" + t + "*_fixed.md"))
            files.extend(found)
    else:
        files = sorted(glob.glob(os.path.join(CHAPTERS_DIR, "*_fixed.md")))

    total = 0
    for fp in files:
        n = convert_file(fp)
        if n:
            print(f"  {os.path.basename(fp)}: {n} table(s) converted")
            total += n
    print(f"\nTotal: {total} tables converted across {len(files)} files")


if __name__ == "__main__":
    main()
