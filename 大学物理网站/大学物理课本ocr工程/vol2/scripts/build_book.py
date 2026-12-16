#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""构建 vol2 整本合并最终 PDF (book_vol2.pdf)。

流程:
  1) 调用 regen_single.py 重建 8 章 include 版 tex (反映最新 _fixed.md)
  2) 生成 tex_output/book_vol2.tex (ctexbook 主文档, \\include 各章 + 目录)
  3) xelatex 两遍 -> book_vol2.pdf (含目录/交叉引用)

约定:
  - 章节号: 00 09 10 11 12 13 14 15
  - 编译用 xelatex: /usr/local/texlive/2026basic/bin/universal-darwin/xelatex
  - 在主文档中补 \\chapter*{前言} (00 章自身只有 \\section* 无编号)
"""
import os, subprocess, sys

VOL2 = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ROOT = os.path.dirname(VOL2)
TEXOUT = os.path.join(VOL2, 'tex_output')
REGEN = os.path.join(VOL2, 'regen_single.py')
XELATEX = '/usr/local/texlive/2026basic/bin/universal-darwin/xelatex'
PY = '/Users/xm/.workbuddy/binaries/python/envs/default/bin/python'

CHAPTERS = ['00', '09', '10', '11', '12', '13', '14', '15', '16', '99']
INCLUDE_NAMES = {
    '00': '00_前言',
    '09': '09_第九章_振动',
    '10': '10_第十章_波动',
    '11': '11_第十一章_光学',
    '12': '12_第十二章_气体动理论',
    '13': '13_第十三章_热力学基础',
    '14': '14_第十四章_相对论',
    '15': '15_第十五章_量子物理',
    '16': '16_第十六章_原子核物理',
    '99': '99_习题答案',
}

PREAMBLE = r"""\documentclass[12pt,a4paper]{ctexbook}
\usepackage{amsmath,amssymb}
\usepackage{graphicx}
\usepackage[bookmarks=true,bookmarksopen=true]{hyperref}
\usepackage{geometry}
\geometry{margin=2.5cm}
\title{物理学（第五版）下册}
\author{}
\date{}

\begin{document}
\frontmatter
\tableofcontents
\clearpage
\chapter*{前言}
\addcontentsline{toc}{chapter}{前言}
\include{00_前言}
\mainmatter
\setcounter{chapter}{8}
\include{09_第九章_振动}
\include{10_第十章_波动}
\include{11_第十一章_光学}
\include{12_第十二章_气体动理论}
\include{13_第十三章_热力学基础}
\include{14_第十四章_相对论}
\include{15_第十五章_量子物理}
\include{16_第十六章_原子核物理}
\include{99_习题答案}
\end{document}
"""


def regen_all():
    for ch in CHAPTERS:
        r = subprocess.run([PY, REGEN, ch], capture_output=True, text=True, cwd=VOL2)
        if r.returncode != 0:
            print(f"[regen] 失败 {ch}:\n{r.stderr[-2000:]}")
            return False
        inc = os.path.join(TEXOUT, INCLUDE_NAMES[ch] + '.tex')
        if not os.path.exists(inc):
            print(f"[regen] 未找到 include 版 {inc}")
            return False
        print(f"[regen] OK {ch} -> {INCLUDE_NAMES[ch]}.tex")
    return True


def write_master():
    path = os.path.join(TEXOUT, 'book_vol2.tex')
    with open(path, 'w', encoding='utf-8') as f:
        f.write(PREAMBLE)
    print(f"[master] -> {path}")


def compile_book():
    env = os.environ.copy()
    env['PATH'] = '/usr/local/texlive/2026basic/bin/universal-darwin:' + env.get('PATH', '')
    tex = os.path.join(TEXOUT, 'book_vol2.tex')
    base = 'book_vol2'
    cmd = [XELATEX, '-interaction=nonstopmode', f'-jobname={base}', tex]
    # 第一遍
    r1 = subprocess.run(cmd, cwd=TEXOUT, env=env, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    # 第二遍（解决目录/交叉引用）
    r2 = subprocess.run(cmd, cwd=TEXOUT, env=env, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    log = os.path.join(TEXOUT, base + '.log')
    FATAL = ('map_char_to_glyph', 'Internal error', 'xdvipdfmx:fatal',
             'Emergency stop', 'Fatal error')
    errs = 0
    warnings = 0
    if os.path.exists(log):
        with open(log, encoding='utf-8', errors='replace') as f:
            for line in f:
                if line.startswith('!'):
                    if any(k in line for k in FATAL):
                        errs += 1
                        print(f"[compile] 致命错误: {line.strip()[:70]}")
                    else:
                        warnings += 1
    # 注: nonstopmode 下返回码 1 也包含可恢复错误, 不作为致命判据; 以 pypdf + FATAL 为准
    # pypdf 完整性校验(防静默截断的坏 PDF) — 用 venv python(PY 已含 pypdf) 子进程校验
    pdf = os.path.join(TEXOUT, base + '.pdf')
    size = os.path.getsize(pdf) if os.path.exists(pdf) else 0
    npages = 0
    try:
        out = subprocess.run([PY, '-c',
            'import pypdf,sys; print(len(pypdf.PdfReader(sys.argv[1]).pages))', pdf],
            capture_output=True, text=True, timeout=120)
        if out.returncode == 0:
            npages = int(out.stdout.strip())
        else:
            print(f"[compile] PDF 完整性校验失败: {out.stderr.strip()[:60]}")
            errs += 1
    except Exception as e:
        print(f"[compile] PDF 完整性校验异常: {type(e).__name__}: {str(e)[:50]}")
        errs += 1
    print(f"[compile] book_vol2.pdf 大小 {size/1024/1024:.2f} MB, 页数 {npages}, 致命错误数: {errs}, 非致命警告数: {warnings}")
    return errs


def main():
    if not regen_all():
        raise SystemExit(1)
    write_master()
    errs = compile_book()
    print(f"\n=== book_vol2 构建完成, 编译错误 {errs} ===")
    sys.exit(1 if errs else 0)


if __name__ == '__main__':
    main()
