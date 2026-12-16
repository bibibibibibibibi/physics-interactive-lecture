#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
fix_vol2_dollar_lines.py
1) \\mathscr -> \\mathcal  (避免缺 mathrsfs 宏包导致 Undefined)
2) 逐行统计 $ 个数: 奇数行说明有未配对 $ (缺闭合 $), 在行尾补 $ 闭合。
   (display $$ 每行均为偶数个 $, 不受影响; inline $...$ 单行闭合, 奇数即缺闭)
严格保留 CRLF。
"""
import os, sys, glob

SRC_DIR = "/Users/xm/Desktop/大学物理课本ocr工程/vol2/chapters_vol2"

def fix_file(path, dry=False):
    with open(path, 'r', encoding='utf-8', newline='') as f:
        text = f.read()
    # 按 \n 切, 行尾可能带 \r (CRLF)
    raw_lines = text.split('\n')
    newlines = []
    dl = 0
    scr = 0
    for line in raw_lines:
        if line.endswith('\r'):
            line = line[:-1]
        cnt = line.count('$')
        if cnt % 2 == 1:
            line = line + '$'
            dl += 1
        if '\\mathscr' in line:
            n = line.count('\\mathscr')
            line = line.replace('\\mathscr', '\\mathcal')
            scr += n
        newlines.append(line)
    out = '\r\n'.join(newlines)
    if not dry:
        with open(path, 'w', encoding='utf-8', newline='') as f:
            f.write(out)
    return dl, scr

if __name__ == '__main__':
    dry = '--dry' in sys.argv
    files = sorted(glob.glob(os.path.join(SRC_DIR, '*_fixed.md')))
    print(f"mode={'DRY' if dry else 'APPLY'}")
    for fp in files:
        dl, scr = fix_file(fp, dry=dry)
        print(f"  {os.path.basename(fp):40s} add_dollar_lines={dl} scr_repl={scr}")
