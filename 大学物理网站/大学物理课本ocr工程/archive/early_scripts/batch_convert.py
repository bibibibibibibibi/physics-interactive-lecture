#!/usr/bin/env python3
"""Batch convert all fixed chapters to LaTeX in tex_output/"""
import re, sys, os, shutil, glob

# Import the converter
sys.path.insert(0, '.')
from md2tex import convert_md_to_tex

SRC_DIR = 'chapters'
OUT_DIR = 'tex_output'

os.makedirs(OUT_DIR, exist_ok=True)
os.makedirs(f'{OUT_DIR}/images', exist_ok=True)

# Find all fixed chapter files
fixed_files = sorted(glob.glob(f'{SRC_DIR}/0*_fixed.md'))
print(f"Found {len(fixed_files)} fixed chapter files")

chapter_tex_files = []

for md_path in fixed_files:
    basename = os.path.basename(md_path)
    # Extract chapter number and name
    tex_name = basename.replace('_fixed.md', '.tex')
    tex_path = os.path.join(OUT_DIR, tex_name)

    with open(md_path, 'r', encoding='utf-8') as f:
        md_text = f.read()

    tex_body = convert_md_to_tex(md_text)

    # Each chapter file is a standalone compilable fragment
    # We strip the chapter heading (already \chapter) and use it as-is
    with open(tex_path, 'w', encoding='utf-8') as f:
        f.write(tex_body)

    chapter_tex_files.append(tex_name)
    lines = tex_body.count('\n')
    print(f"  {basename} → {tex_name} ({lines} lines)")

# Copy images (preserve directory structure)
img_src = 'images'
img_dst = f'{OUT_DIR}/images'
if os.path.exists(img_src):
    for root, dirs, files in os.walk(img_src):
        for fname in files:
            src_path = os.path.join(root, fname)
            # Preserve subdirectory structure relative to images/
            rel_path = os.path.relpath(src_path, img_src)
            dst_path = os.path.join(img_dst, rel_path)
            os.makedirs(os.path.dirname(dst_path), exist_ok=True)
            shutil.copy2(src_path, dst_path)
    print(f"\nCopied images to {img_dst}/")
else:
    print(f"\nWarning: {img_src}/ not found — images won't be available")

# Build master document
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

master_content = preamble
for tex_name in chapter_tex_files:
    # Use \include to insert each chapter (strips .tex extension)
    chap_name = tex_name.replace('.tex', '')
    # Extract chapter number for ordering
    master_content += f'\\include{{{chap_name}}}\n'

master_content += postamble

master_path = os.path.join(OUT_DIR, 'physics_vol1.tex')
with open(master_path, 'w', encoding='utf-8') as f:
    f.write(master_content)

print(f"\nMaster document: {master_path}")
print(f"Total chapters: {len(chapter_tex_files)}")
print("\nTo compile:")
print(f"  cd {OUT_DIR}")
print("  xelatex physics_vol1.tex")
print("  xelatex physics_vol1.tex  # second pass for cross-refs")
