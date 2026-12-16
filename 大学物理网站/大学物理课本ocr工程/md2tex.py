#!/usr/bin/env python3
"""Convert fixed chapter markdown to LaTeX."""
import re, sys

def preprocess_math(md_text):
    """Fix math environments for LaTeX compatibility."""
    # Replace $$...\tag{...}$$ with \begin{equation}...\end{equation}
    # Need to handle multi-line display math
    def replace_display_math(match):
        content = match.group(1)
        if '\\tag{' in content:
            # Make sure tag is at the end on its own
            content = re.sub(r'\\tag\{([^}]*)\}', r'\\tag{\1}', content)
            return f'\\begin{{equation}}\n{content}\n\\end{{equation}}'
        else:
            return f'$${content}$$'

    # Find $$...$$ blocks (multi-line with DOTALL)
    text = re.sub(r'\$\$(.+?)\$\$', replace_display_math, md_text, flags=re.DOTALL)
    return text

def fix_single_dollar_displays(md_text):
    """Convert single-$ display equations to $$...$$."""
    # Only match lines that have exactly one $ on each end, NOT $$
    lines = md_text.split('\n')
    out = []
    for line in lines:
        stripped = line.strip()
        # Skip if it's already $$...$$ or has no $ delimiters
        if not (stripped.startswith('$') and stripped.endswith('$')):
            out.append(line)
            continue
        # Skip $$...$$ displays (start with $$, not just $)
        if stripped.startswith('$$'):
            out.append(line)
            continue
        # Now it's a single-$ line
        inner = stripped[1:-1]
        # 仅当整行恰好只有首尾一对 $（即单个行间公式）时才升级为 $$。
        # 否则（如一行内含多个 $...$ 内联公式）保持原样，避免生成错误的 $$...$ 。
        if stripped.count('$') == 2 and ('\\tag{' in inner or len(inner) > 40 or '\\frac' in inner):
            out.append(f'$${inner}$$')
            continue
        out.append(line)
    return '\n'.join(out)

def fix_ocr_tag_artifacts(text):
    """Remove OCR artifacts used as \tag like \tag{得}, \tag{即}, etc."""
    # These are Chinese OCR artifacts that got converted to \tag
    artifacts = ['得', '即', '有', '或', '解']
    for a in artifacts:
        # Only remove if it looks like a standalone artifact tag
        text = re.sub(r'\\\\tag\{' + a + r'\}', '', text)
    return text

def fix_circled(text):
    """修复两类落在 Latin Modern 拉丁字体里缺失的 Unicode 字符：
    1) 圆圈数字 ①–⑳ (U+2460–U+2473) → \\textcircled{N}（LaTeX 画圈）；
    2) 罗马数字 Ⅰ–Ⅹ / ⅰ–ⅹ (U+2160–U+217F) → ASCII 罗马数字 I–X / i–x。
    二者 xelatex 均报 Missing character，转换层统一替换为可渲染形式，全局修复全部章节。md 内容保持不变。"""
    # 罗马数字 → ASCII（大写 U+2160..U+216F，小写 U+2170..U+217F）
    _ROMAN_UPPER = "ⅠⅡⅢⅣⅤⅥⅦⅧⅨⅩⅪⅫⅬⅭⅮⅯ"
    _ROMAN_LOWER = "ⅰⅱⅲⅳⅴⅵⅶⅷⅸⅹⅺⅻⅼⅽⅾⅿ"
    _ROMAN_ASCII_U = ['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','L','C','D','M']
    _ROMAN_ASCII_L = ['i','ii','iii','iv','v','vi','vii','viii','ix','x','xi','xii','l','c','d','m']
    roman = {}
    for i, ch in enumerate(_ROMAN_UPPER):
        roman[ch] = _ROMAN_ASCII_U[i]
    for i, ch in enumerate(_ROMAN_LOWER):
        roman[ch] = _ROMAN_ASCII_L[i]

    out = []
    for c in text:
        o = ord(c)
        if 0x2460 <= o <= 0x2473:                       # ①..⑳
            out.append(r'\textcircled{' + str(o - 0x2460 + 1) + '}')
        elif c in roman:                                 # Ⅰ..ⅿ
            out.append(roman[c])
        else:
            out.append(c)
    return ''.join(out)

def convert_md_to_tex(md_text):
    # Pre-process math
    md_text = preprocess_math(md_text)
    md_text = fix_single_dollar_displays(md_text)
    md_text = fix_ocr_tag_artifacts(md_text)
    # 圆圈数字 → \textcircled（必须在 splitlines 前统一处理，覆盖正文/题注/表格单元格）
    md_text = fix_circled(md_text)

    # 统一换行符：源 md 可能是 CRLF（vol1 全部 CRLF）。若不过滤，
    # 行尾 '\r' 会使 startswith/endswith/re.match 等行判断失效——
    # 尤其表格检测 `line.endswith('|')` 在 '|\r' 时返回 False，导致
    # Markdown 管道表不被转成 LaTeX（重新生成会丢失整张表）。
    md_text = md_text.replace('\r\n', '\n').replace('\r', '\n')

    lines = md_text.split('\n')
    out = []
    in_table = False
    table_rows = []

    for line in lines:
        # --- 去除 ## 标题行首 OCR 噪点字符(水/米/答/*等)，恢复真实标题 ---
        # 例如 "## 水 15-14 扫描隧穿显微镜" → "## 15-14 扫描隧穿显微镜"（真节）
        #      "## *例2" → "## 例2"（例题）      "## *三、卡诺定理" → "## 三、卡诺定理"（小节）
        nm = re.match(r'^(##\s*)([水米答*]+)\s*(.*)$', line)
        if nm:
            line = nm.group(1) + nm.group(3)

        # --- Chapter title: ## 第X章 <title> (须带标题文本，方为真实章标题) ---
        m = re.match(r'^##\s*第([一二三四五六七八九十]+)章\s+(.+)', line)
        if m:
            num_map = {'一':'1','二':'2','三':'3','四':'4','五':'5',
                       '六':'6','七':'7','八':'8','九':'9','十':'10'}
            ch_num = num_map.get(m.group(1), m.group(1))
            title = m.group(2).strip()
            out.append(f'\\chapter{{{title}}}')
            out.append(f'\\label{{ch:{ch_num}}}')
            continue

        # --- Answer-section header: ## 第X章 (仅章号，无标题 → 习题答案小节) ---
        # 习题答案回款中的 "## 第十一章" 等，不生成 \chapter（避免幽灵章节）；
        # 用无编号 \section*，避免继承上一章(第16章)的节编号
        m = re.match(r'^##\s*第([一二三四五六七八九十]+)章\s*$', line)
        if m:
            num_map = {'一':'1','二':'2','三':'3','四':'4','五':'5',
                       '六':'6','七':'7','八':'8','九':'9','十':'10'}
            ch_num = num_map.get(m.group(1), m.group(1))
            out.append(f'\\section*{{第{ch_num}章 习题答案}}')
            continue

        # --- Section: ## N-N title (真实节，带 章-节 编号，如 15-1) ---
        m = re.match(r'^##\s*(\d+-\d+)\s*(.+)', line)
        if m:
            out.append(f'\\section{{{m.group(2).strip()}}}')
            out.append(f'\\label{{sec:{m.group(1)}}}')
            continue

        # --- Subsection: ## 一、title (中文序号小节) ---
        m = re.match(r'^##\s*([一二三四五六七八九十]+)[、,]\s*(.+)', line)
        if m:
            out.append(f'\\subsection{{{m.group(2).strip()}}}')
            continue

        # --- Subsection: ## N. title (数字序号小节，如 1. 单色辐出度) ---
        m = re.match(r'^##\s*(\*?\d+)\.\s*(.+)', line)
        if m:
            out.append(f'\\subsection{{{m.group(2).strip()}}}')
            continue

        # --- Subsubsection: ## 例N / 例 N (例题，非节) ---
        m = re.match(r'^##\s*例\s*(\d+)', line)
        if m:
            out.append(f'\\subsubsection{{例{m.group(1)}}}')
            continue

        # --- Back-matter: ## 习题答案 / 索引 / 附录 → 无编号章(入目录) ---
        # 避免回款被误归为上一章的小节
        m = re.match(r'^##\s*(习题答案|索引|附录|部分习题答案与索引)\s*$', line)
        if m:
            title = m.group(1)
            out.append(f'\\chapter*{{{title}}}')
            out.append(f'\\addcontentsline{{toc}}{{chapter}}{{{title}}}')
            continue

        # --- Catch-all: any other ## heading → unnumbered section (习题/问题/正文碎片) ---
        m = re.match(r'^##\s+(.+)', line)
        if m:
            # Remove markdown bold markers from the title
            title = m.group(1).strip().replace('**', '')
            out.append(f'\\section*{{{title}}}')
            continue

        # --- Subsection: ### N. title (digits) ---
        m = re.match(r'^###\s*(\*?\d+)\.?\s*(.+)', line)
        if m:
            out.append(f'\\subsection{{{m.group(2).strip()}}}')
            continue
        # --- Subsection: ### 一、title (Chinese numbers) ---
        m = re.match(r'^###\s*([一二三四五六七八九十]+)[、,]\s*(.+)', line)
        if m:
            out.append(f'\\subsection{{{m.group(2).strip()}}}')
            continue

        # --- Subsubsection: #### N. title ---
        m = re.match(r'^####\s*(\d+)\.?\s*(.+)', line)
        if m:
            out.append(f'\\subsubsection{{{m.group(2).strip()}}}')
            continue

        # --- Catch-all: any other ### heading → unnumbered subsection ---
        m = re.match(r'^###\s+(.+)', line)
        if m:
            title = m.group(1).strip().replace('**', '')
            out.append(f'\\subsection*{{{title}}}')
            continue

        # --- Horizontal rule ---
        if line.strip() == '---':
            continue

        # --- Table handling ---
        if line.startswith('|') and line.endswith('|'):
            if not in_table:
                in_table = True
                table_rows = []
            # Skip separator lines like |---|---|
            if re.match(r'^\|[\s\-:|]+\|$', line):
                continue
            cells = [c.strip() for c in line[1:-1].split('|')]
            table_rows.append(cells)
            continue
        else:
            if in_table:
                in_table = False
                if table_rows:
                    out.append(_render_table(table_rows))
                table_rows = []

        # --- Images ---
        m = re.match(r'^!\[\]\(([^)]+)\)(?:\s*(.*))?', line)
        if m:
            img_path = m.group(1)
            # 矢量重绘图统一引用 PDF 版本（tex_output/figures 只存 pdf）
            if img_path.startswith('figures/') and img_path.endswith('.png'):
                img_path = img_path[:-4] + '.pdf'
            caption = m.group(2) if m.group(2) else ''
            out.append('\\begin{figure}[htbp]')
            out.append('\\centering')
            out.append(f'\\includegraphics[width=0.7\\textwidth]{{{img_path}}}')
            if caption:
                out.append(f'\\caption{{{caption}}}')
            out.append('\\end{figure}')
            continue

        # --- Bold: **text** → \textbf{text} ---
        line = re.sub(r'\*\*(.+?)\*\*', r'\\textbf{\1}', line)

        # --- Fix \operatorname*{lim} → \lim ---
        line = line.replace('\\operatorname*{lim}', '\\lim')

        out.append(line)

    # Handle remaining table at EOF
    if in_table and table_rows:
        out.append(_render_table(table_rows))

    return '\n'.join(out)

def _render_table(rows):
    if not rows:
        return ''
    ncols = max(len(r) for r in rows)
    colspec = '|' + 'c|' * ncols
    lines = ['\\begin{table}[htbp]', '\\centering',
             f'\\begin{{tabular}}{{{colspec}}}', '\\hline']
    for i, row in enumerate(rows):
        while len(row) < ncols:
            row.append('')
        lines.append(' & '.join(row) + ' \\\\')
        if i == 0:
            lines.append('\\hline')
    lines.append('\\hline')
    lines.append('\\end{tabular}')
    lines.append('\\end{table}')
    return '\n'.join(lines)

if __name__ == '__main__':
    md_path = sys.argv[1] if len(sys.argv) > 1 else 'chapters/01_第一章_质点运动学_fixed.md'
    tex_path = md_path.replace('_fixed.md', '.tex')

    with open(md_path, 'r', encoding='utf-8') as f:
        md_text = f.read()

    tex_text = convert_md_to_tex(md_text)

    preamble = r"""\documentclass[12pt,a4paper]{ctexbook}
\usepackage{amsmath,amssymb}
\usepackage{graphicx}
\usepackage{hyperref}
\usepackage{geometry}
\geometry{margin=2.5cm}
\title{物理学（第五版）}
\author{}
\date{}

\begin{document}

\maketitle
\tableofcontents

"""
    postamble = r"""
\end{document}
"""

    with open(tex_path, 'w', encoding='utf-8') as f:
        f.write(preamble + tex_text + postamble)

    print(f"Converted {md_path} → {tex_path}")
    # Count lines
    body_lines = tex_text.count('\n')
    print(f"Output: {body_lines} lines (body)")
