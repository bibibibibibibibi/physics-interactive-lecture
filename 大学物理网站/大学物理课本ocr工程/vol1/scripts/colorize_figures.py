#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
为 vol1 的 figures_src/*.tex 注入统一配色（figpalette.tex）并按语义上色。
用法:
  python3 colorize_figures.py                 # 处理全部 figures_src/*.tex
  python3 colorize_figures.py stem1 stem2 ... # 仅处理指定 stem（不含扩展名）
规则（仅在未注入过时才执行，可重入）:
  1. 在 \\begin{document} 前插入 \\input{figpalette}
  2. tikzpicture 默认 color=ink（柔和近黑，替代纯黑）
  3. \\draw[dashed...]  -> cons 样式（浅灰虚线）
  4. \\draw[->...]      -> vec（蓝，矢量）或 axis（灰蓝，坐标轴，按标签判定）
  5. \\fill (...) circle -> pt 样式（玫红质点）
坐标轴判定：同一行尾随 node{$标签$} 的标签归一化后仅含 x/y/z/o 及撇号 -> 视为坐标轴。
"""
import os, re, sys, glob

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FIG_SRC = os.path.join(BASE, "figures_src")
INPUT_LINE = r"\input{figpalette}"
NODE_RE = re.compile(r'node\s*\[[^\]]*\]\s*\{([^}]*)\}')

def norm_label(s):
    s = s.replace('$', '').replace(';', '').replace('\\', '')
    s = s.replace(' ', '').replace("'", '').lower()
    return s

def is_axis_label(lbl):
    n = norm_label(lbl)
    return len(n) >= 1 and all(c in 'xyz' for c in n) or n in ('o',)

def colorize(text):
    # 先全删 \input{figpalette}，稍后在 \begin{document} 前精确插一处（去重稳健）
    text = text.replace(INPUT_LINE + '\n', '').replace(INPUT_LINE, '')
    has_standalone = bool(re.search(
        r'\\documentclass(\[[^\]]*\])?\{standalone\}', text))
    # 已完成判定：已注入等价物(无 standalone 类)且 tikz/ctex 已就绪 —— 仅语义上色需保留可重入
    # 注意：本次改为"先删后插"，故不再依赖 cnt 判定，直接走转换+上色流程（幂等）。
    lines = text.split('\n')
    out, inserted = [], False
    has_ctex = bool(re.search(r'\\usepackage\{ctex\}', text))
    has_tikz = bool(re.search(r'\\usepackage\{tikz\}', text))
    needs_cjk = bool(re.search(r'[\u4e00-\u9fff]', text))
    uses_tikz = has_tikz or ('\\begin{tikzpicture}' in text) or ('\\usetikzlibrary' in text)
    for line in lines:
        # standalone -> article+geometry (BasicTeX 无 standalone.cls)
        # 若原 standalone 带 [tikz] 选项，则补 \usepackage{tikz}（否则 \usetikzlibrary 未定义）
        m = re.match(r'\\documentclass(\[[^\]]*\])?\{standalone\}', line.strip())
        if m:
            opts = m.group(1) or ''
            line = (r'\documentclass{article}' + '\n'
                    + r'\usepackage[margin=0pt]{geometry}' + '\n'
                    + r'\thispagestyle{empty}')
            if ('tikz' in opts) and not has_tikz:
                line += '\n' + r'\usepackage{tikz}'
                has_tikz = True
        if not inserted and line.strip().startswith(r'\begin{document}'):
            if uses_tikz and not has_tikz:
                out.append(r'\usepackage{tikz}')
                has_tikz = True
            if needs_cjk and not has_ctex:
                out.append(r'\usepackage{ctex}')
                has_ctex = True
            out.append(INPUT_LINE)
            inserted = True
        # tikzpicture 默认墨色
        m = re.match(r'(\s*)\\begin\{tikzpicture\}\[([^\]]*)\]', line)
        if m and 'color=' not in m.group(2):
            line = f"{m.group(1)}\\begin{{tikzpicture}}[{m.group(2)}, color=ink]"
        # 虚线 -> cons
        line = re.sub(r'\\draw\[dashed(,[^\]]*)?\]',
                      lambda mm: f"\\draw[cons{mm.group(1) or ''}]", line)
        # 箭头 -> vec / axis
        def repl_arrow(mm):
            arg = mm.group(1) or ''
            nm = NODE_RE.search(line)
            style = 'axis' if (nm and is_axis_label(nm.group(1))) else 'vec'
            return f"\\draw[{style}{arg}]"
        line = re.sub(r'\\draw\[->(,[^\]]*)?\]', repl_arrow, line)
        # 质点填充 -> pt
        line = re.sub(r'(\\fill)\s*(\([^)]*\)\s*circle)',
                      r'\1[pt] \2', line)
        out.append(line)
    if not inserted:
        for i, l in enumerate(out):
            if l.strip().startswith(r'\begin{tikzpicture}'):
                if uses_tikz and not has_tikz:
                    out.insert(i, r'\usepackage{tikz}'); has_tikz = True
                if needs_cjk and not has_ctex:
                    out.insert(i, r'\usepackage{ctex}'); has_ctex = True
                out.insert(i, INPUT_LINE); inserted = True; break
    return '\n'.join(out), True

def main():
    if len(sys.argv) > 1:
        stems = []
        for a in sys.argv[1:]:
            if a.startswith('@'):
                with open(a[1:], encoding='utf-8') as fh:
                    stems += [l.strip() for l in fh if l.strip()]
            else:
                stems.append(a if not a.endswith('.tex') else a[:-4])
    else:
        stems = [os.path.splitext(os.path.basename(x))[0]
                 for x in glob.glob(os.path.join(FIG_SRC, '*.tex'))]
    done = skip = 0
    for s in stems:
        p = os.path.join(FIG_SRC, s + '.tex')
        if not os.path.exists(p):
            print(f"SKIP {s} (不存在)"); continue
        txt = open(p, encoding='utf-8').read()
        new, changed = colorize(txt)
        if changed:
            open(p, 'w', encoding='utf-8').write(new)
            done += 1
        else:
            skip += 1
    print(f"完成: 已上色 {done}, 跳过(已处理) {skip}, 共 {done+skip}")

if __name__ == "__main__":
    main()
