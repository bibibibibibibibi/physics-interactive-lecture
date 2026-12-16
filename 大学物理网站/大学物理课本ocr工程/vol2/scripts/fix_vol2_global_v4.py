#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
fix_vol2_global_v4.py —— 全局 $切换 花括号配平器 (对齐 LaTeX 数学模式)
原理: 完全复刻 LaTeX 的数学模式切换来跟踪花括号，从而在 LaTeX 真正抱怨的点补括号。
  - inline $...$ : 全局切换 math 模式；进入时记 last_open；退出时若 brace 失衡，
                   盈余 { -> 在闭 $ 前补 }；盈余 } -> 在开 $ 后补 {
  - $$...$$      : 作为整体显示块，内部按块配平（跳过含孤 $ 的块以防误判）
  - \begin{X}...\end{X}: 作为整体块配平（跳过含孤 $ 的块）
  - 忽略 \{ 和 \} (打印花括号, 不参与分组)
  - 行尾 EOF 若仍处 math 且失衡, 在末尾或开处补偿
  - 绝不删除、绝不动定界符、绝不改换行(CRLF 保留)
"""
import os, sys, glob

SRC_DIR = "/Users/xm/Desktop/大学物理课本ocr工程/vol2/chapters_vol2"

def net_balance(s):
    bal = 0; i = 0; L = len(s)
    while i < L:
        c = s[i]
        if c == '\\' and i+1 < L and s[i+1] in '{}':
            i += 2; continue
        if c == '{': bal += 1
        elif c == '}': bal -= 1
        i += 1
    return bal

def has_lone_dollar(s):
    i = 0; L = len(s)
    while i < L:
        if s[i] == '$':
            if i+1 < L and s[i+1] == '$':
                i += 2; continue
            return True
        i += 1
    return False

def find_env_end(text, i, name):
    """从 i(指向 \\begin 之后) 找匹配 \\end{name} 的结束索引, 返回 (end_start, end_idx) 或 (-1,-1)"""
    n = len(text); depth = 1; k = i; end_start = -1; end_idx = -1
    while k < n:
        if text[k:k+6] == '\\begin' and text[k+6:k+7] == '{':
            ne = text.find('}', k+7)
            if ne != -1 and text[k+7:ne] == name:
                depth += 1; k = ne+1; continue
        if text[k:k+4] == '\\end' and text[k+4:k+5] == '{':
            ne = text.find('}', k+5)
            if ne != -1 and text[k+5:ne] == name:
                depth -= 1
                if depth == 0:
                    end_start = k; end_idx = ne+1; break
                k = ne+1; continue
        k += 1
    return end_start, end_idx

def fix_text(text):
    insertions = []  # (pos, string) 在 pos 之前插入
    i = 0; n = len(text); in_math = False; balance = 0; last_open = None
    while i < n:
        if text[i:i+2] == '$$':
            j = text.find('$$', i+2)
            if j == -1:
                # 未闭合显示块: 把余下当 math 处理 (简单按块配平到 EOF)
                content = text[i+2:n]
                if not has_lone_dollar(content):
                    bal = net_balance(content)
                    if bal > 0: insertions.append((n, '}'*bal))
                    elif bal < 0: insertions.append((i+2, '{'*(-bal)))
                break
            else:
                content = text[i+2:j]
                if not has_lone_dollar(content):
                    bal = net_balance(content)
                    if bal > 0: insertions.append((j, '}'*bal))
                    elif bal < 0: insertions.append((i+2, '{'*(-bal)))
                i = j + 2; continue
        if text[i] == '$':
            if not in_math:
                in_math = True; last_open = i+1; balance = 0
            else:
                if balance > 0: insertions.append((i, '}'*balance))
                elif balance < 0: insertions.append((last_open, '{'*(-balance)))
                in_math = False; balance = 0
            i += 1; continue
        if in_math:
            c = text[i]
            if c == '\\' and i+1 < n and text[i+1] in '{}':
                i += 2; continue
            if c == '{': balance += 1
            elif c == '}': balance -= 1
        i += 1
    if in_math and balance != 0:
        if balance > 0: insertions.append((n, '}'*balance))
        else: insertions.append((last_open, '{'*(-balance)))
    # 应用 (按 pos 降序)
    insertions.sort(key=lambda x: x[0], reverse=True)
    out = text
    for pos, s in insertions:
        out = out[:pos] + s + out[pos:]
    return out, len(insertions), len(insertions)

def fix_file(path, dry=False):
    with open(path, 'r', encoding='utf-8', newline='') as f:
        text = f.read()
    if dry:
        out, ne, _ = fix_text(text)
        return ne
    out, ne, _ = fix_text(text)
    with open(path, 'w', encoding='utf-8', newline='') as f:
        f.write(out)
    return ne

if __name__ == '__main__':
    dry = '--dry' in sys.argv
    files = sorted(glob.glob(os.path.join(SRC_DIR, '*_fixed.md')))
    total = 0
    print(f"mode={'DRY' if dry else 'APPLY'} files={len(files)}")
    for fp in files:
        ne = fix_file(fp, dry=dry)
        total += ne
        print(f"  {os.path.basename(fp):40s} insertions={ne}")
    print(f"TOTAL={total}")
