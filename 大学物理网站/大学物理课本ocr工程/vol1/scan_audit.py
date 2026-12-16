#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""综合扫描 chapters/ 下所有 _fixed.md，检测 OCR 残留、公式问题、图片引用问题。"""
import re, os, glob, sys
from collections import defaultdict

BASE = os.path.dirname(os.path.abspath(__file__))
CHAPTERS_DIR = os.path.join(BASE, 'chapters')
FIGURES_DIR = os.path.join(BASE, 'chapters', 'figures')
IMAGES_DIR = os.path.join(BASE, 'chapters', 'images')

# OCR 残留垃圾模式（来自 OCR_FIX_METHODOLOGY.md）
OCR_GARBAGE = [
    (r'\\pmb', '\\pmb (应改 \\mathbf)'),
    (r'\\mathpmb', '\\mathpmb (应改 \\mathbf)'),
    (r'\\\^\{\}', '\\^{} 残留 (应删除)'),
    (r'\\overrightharpoon', '\\overrightharpoon (应改 \\overrightarrow)'),
    (r'\\operatorname\*\{lim\}', '\\operatorname*{lim} (应改 \\lim)'),
    (r'\\mathscr', '\\mathscr (应改 \\mathcal)'),
    (r'\\mathfrak', '\\mathfrak (残留)'),
    (r'\\mathinner', '\\mathinner (残留)'),
    (r'\\scriptstyle', '\\scriptstyle (残留)'),
    (r'\\cfrac', '\\cfrac (内联应改 \\frac)'),
    (r'\\smash', '\\smash (残留)'),
    (r'\\varnothing', '\\varnothing (残留)'),
    (r'\\widehat\\{\\mathbb', '\\widehat{\\mathbb} (乱码)'),
    (r'\\mathcal\{[QFPR]\}', '\\mathcal{[QFPR]} (乱码)'),
    (r'\\dot\{\\imath\}', '\\dot{\\imath} (应改 \\mathbf{i})'),
    (r'\\dot\{\\jmath\}', '\\dot{\\jmath} (应改 \\mathbf{j})'),
    (r'\\varrho', '\\varrho (unit vector 应改 \\mathbf{e})'),
    (r'\\mathbold', '\\mathbold (残留)'),
]

# 数字空格错误: 数字间空格后跟 ^ 或下标 (如 1 0 ^ { - 1 9 })
NUM_SPACE = r'\d \d+ ?[\^_]\s*\{'

# 乱码数组: 重复求和符号
GARBLED_ARRAY = r'\\sum\s*\\sum\s*\\sum'

# 公式定界符计数
def count_delimiters(text):
    # $$ 成对
    dd = text.count('$$')
    # inline $ (粗略)
    inline = text.count('$') - dd * 2
    return dd, inline

def main():
    files = sorted(glob.glob(os.path.join(CHAPTERS_DIR, '0*_fixed.md')))
    summary = []
    for fp in files:
        name = os.path.basename(fp)
        text = open(fp, encoding='utf-8').read()
        lines = text.split('\n')
        issues = defaultdict(list)

        # 1. OCR 垃圾
        for pat, label in OCR_GARBAGE:
            for m in re.finditer(pat, text):
                ln = text[:m.start()].count('\n') + 1
                issues[label].append(ln)

        # 2. 数字空格
        for m in re.finditer(NUM_SPACE, text):
            ln = text[:m.start()].count('\n') + 1
            issues['数字空格错误'].append(ln)

        # 3. 乱码数组
        for m in re.finditer(GARBLED_ARRAY, text):
            ln = text[:m.start()].count('\n') + 1
            issues['乱码重复Σ数组'].append(ln)

        # 4. 公式定界符
        dd, inline = count_delimiters(text)
        if dd % 2 != 0:
            issues['$$ 定界符奇数'].append(0)
        if inline % 2 != 0:
            issues['$ 内联定界符奇数'].append(0)

        # 5. 图片引用失效
        img_missing = []
        for m in re.finditer(r'!\[\]\(([^)]+)\)', text):
            path = m.group(1)
            ln = text[:m.start()].count('\n') + 1
            if path.startswith('figures/') or path.startswith('images/'):
                # md 位于 chapters/ 目录下，引用相对 chapters/ 解析
                full = os.path.join(BASE, 'chapters', path)
                if not os.path.exists(full):
                    img_missing.append((ln, path))
            else:
                full = os.path.join(BASE, 'chapters', path)
                if not os.path.exists(full):
                    img_missing.append((ln, path))
        if img_missing:
            issues['图片引用缺失'].extend([f'L{l}: {p}' for l, p in img_missing])

        # 6. 空 figure 环境 (无 includegraphics)
        empty_figs = []
        for i, line in enumerate(lines):
            if '\\begin{figure}' in line:
                # 检查接下来几行
                block = '\n'.join(lines[i:i+6])
                if '\\includegraphics' not in block and '\\centering' in block:
                    empty_figs.append(i+1)
        if empty_figs:
            issues['疑似空figure环境'].extend(empty_figs)

        # 报告
        print(f"\n{'='*60}")
        print(f"📄 {name}  (总行数 {len(lines)})")
        print(f"   公式定界符: $$={dd} (奇偶{'✓' if dd%2==0 else '✗异常'}), $={inline} (奇偶{'✓' if inline%2==0 else '✗异常'})")
        if not issues:
            print("   ✅ 未发现明显问题")
        else:
            for label, locs in sorted(issues.items(), key=lambda x: -len(x[1])):
                locs_s = locs[:8]
                extra = f" …等{len(locs)}处" if len(locs) > 8 else ""
                print(f"   ⚠ {label}: {len(locs)} 处  {locs_s}{extra}")
        summary.append((name, dict(issues)))

    print(f"\n{'='*60}")
    print("扫描完成。")

if __name__ == '__main__':
    main()
