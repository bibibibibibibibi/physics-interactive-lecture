#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""从 chapters/XX_fixed.md 重建 tex_output 的 include 版与 standalone 版 tex。
用法: python3 regen_single.py 01
依赖根目录的 md2tex.py (convert_md_to_tex)。"""
import sys, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
from md2tex import convert_md_to_tex

VOL1 = os.path.dirname(os.path.abspath(__file__))
CHAPTERS = os.path.join(VOL1, 'chapters')
TEXOUT = os.path.join(VOL1, 'tex_output')

ch = sys.argv[1] if len(sys.argv) > 1 else '01'

# 找 fixed.md
md_files = [f for f in os.listdir(CHAPTERS) if f.startswith(ch + '_') and f.endswith('_fixed.md')]
if not md_files:
    print(f"未找到 {ch}_*_fixed.md"); sys.exit(1)
md_path = os.path.join(CHAPTERS, md_files[0])

with open(md_path, encoding='utf-8') as f:
    md_text = f.read()
body = convert_md_to_tex(md_text)

# include 版 (无 preamble，被 physics_vol1.tex \include)
include_name = md_files[0].replace('_fixed.md', '.tex')
include_path = os.path.join(TEXOUT, include_name)
with open(include_path, 'w', encoding='utf-8') as f:
    f.write(body)
print(f"include 版 -> {include_path} ({body.count(chr(10))} 行)")

# standalone 版 (带 preamble) — 文件名用 chXX_中文名.tex
# 从 include 文件名推导：01_第一章_质点运动学.tex -> ch01_质点运动学.tex
import re
m = re.match(r'^\d+_(.+)\.tex$', include_name)
if m:
    zh = re.sub(r'^第[一二三四五六七八九十]+章_', '', m.group(1))
    stand_name = f"ch{ch}_{zh}.tex"
    stand_path = os.path.join(TEXOUT, stand_name)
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

"""
    postamble = r"""
\end{document}
"""
    with open(stand_path, 'w', encoding='utf-8') as f:
        f.write(preamble + body + postamble)
    print(f"standalone 版 -> {stand_path}")
else:
    print("未能推导 standalone 文件名")
