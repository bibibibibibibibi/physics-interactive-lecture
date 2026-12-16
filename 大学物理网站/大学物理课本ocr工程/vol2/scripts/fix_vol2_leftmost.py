#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
fix_vol2_leftmost.py —— 每次只修"最左一个结构性问题"，由调用方迭代调用。
检测顺序(在发生位置最左者优先):
  1) 真实 { (非 \{) 累积到 EOF 仍未闭合 -> 在该 { 所在 $...$ 区的闭 $ 前补 }
  2) 真实 } 使余额变负(首个 surplus }) -> 删除该 }  (保守: 仅当其后到下一个 $/换行前无其他 { 才删)
  3) $ 个数为奇数(数学区未闭合) -> 在最后一个 $ 之后补 $  (粗略)
忽略 \{ 和 \}。
返回 (fixed_bool, kind, pos)
"""
import os, sys, glob

SRC_DIR = "/Users/xm/Desktop/大学物理课本ocr工程/vol2/chapters_vol2"

def is_real_brace(s, i):
    # 返回 True 表示这是参与分组的真实花括号
    if s[i] == '\\' and i+1 < len(s) and s[i+1] in '{}':
        return False
    return s[i] in '{}'

def find_leftmost_unclosed(text):
    """返回第一个未闭合 { 的索引, 或 -1"""
    bal = 0
    n = len(text)
    for i in range(n):
        if not is_real_brace(text, i):
            continue
        if text[i] == '{':
            bal += 1
        else:
            bal -= 1
        if bal < 0:
            # 出现 surplus }, 不算未闭合 {
            pass
    # 重新扫描找首个使得"从它起余额再未归零"的 {
    bal = 0
    open_stack = []
    for i in range(n):
        if not is_real_brace(text, i):
            continue
        if text[i] == '{':
            bal += 1
            open_stack.append(i)
        else:
            bal -= 1
            if open_stack:
                open_stack.pop()
    if bal > 0 and open_stack:
        return open_stack[0]  # 最左未闭合 {
    return -1

def enclosing_dollar_close(text, pos):
    """pos 所在的 $...$ 区的闭 $ 索引; 若 pos 不在 $ 区内(或到 EOF 无闭$), 返回距 pos 最近的 $ 之后或 EOF"""
    # 找 pos 之前最近的未配对 $ (开)
    i = pos
    depth = 0
    opens = []
    # 简单: 从 0 扫描 $ 配对, 记录开 $ 位置
    dollars = []
    j = 0
    while j < len(text):
        if text[j] == '$':
            if j+1 < len(text) and text[j+1] == '$':
                # $$ 视为一对
                dollars.append((j, 'dd'))
                j += 2
                continue
            dollars.append((j, 's'))
            j += 1
            continue
        j += 1
    # 找包含 pos 的 inline $ 区
    k = 0
    while k < len(dollars):
        if dollars[k][1] == 's':
            # 找下一个 s
            m = k+1
            while m < len(dollars) and dollars[m][1] != 's':
                m += 1
            if m < len(dollars):
                o, c = dollars[k][0], dollars[m][0]
                if o < pos <= c:
                    return c  # 闭 $ 位置
                k = m+1
                continue
            else:
                # 无闭 $, 返回 EOF
                return len(text)
        k += 1
    return len(text)

def fix_one(path):
    with open(path, 'r', encoding='utf-8', newline='') as f:
        text = f.read()
    orig = text
    # 1) 最左未闭合 {
    p = find_leftmost_unclosed(text)
    if p != -1:
        cpos = enclosing_dollar_close(text, p)
        text = text[:cpos] + '}' + text[cpos:]
        with open(path, 'w', encoding='utf-8', newline='') as f:
            f.write(text)
        return True, 'unclosed_open_brace', p
    # 2) 最左 surplus } (首个使余额变负)
    bal = 0; n = len(text); surf = -1
    for i in range(n):
        if not is_real_brace(text, i):
            continue
        if text[i] == '{': bal += 1
        else:
            bal -= 1
            if bal < 0:
                surf = i; break
    if surf != -1:
        # 删除该 surplus }
        text = text[:surf] + text[surf+1:]
        with open(path, 'w', encoding='utf-8', newline='') as f:
            f.write(text)
        return True, 'surplus_close_brace', surf
    # 3) $ 奇数 (粗略: 整个文件 $ 个数奇数则补一个在 EOF)
    cnt = text.count('$')
    if cnt % 2 == 1:
        text = text + '$'
        with open(path, 'w', encoding='utf-8', newline='') as f:
            f.write(text)
        return True, 'odd_dollar', -1
    return False, 'none', -1

if __name__ == '__main__':
    ch = sys.argv[1] if len(sys.argv) > 1 else '15'
    files = [f for f in glob.glob(os.path.join(SRC_DIR, f'{ch}_*_fixed.md'))]
    if not files:
        print("no file"); sys.exit(1)
    ok, kind, pos = fix_one(files[0])
    print(f"{os.path.basename(files[0])}: fixed={ok} kind={kind} pos={pos}")
