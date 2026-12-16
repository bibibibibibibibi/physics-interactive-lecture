# -*- coding: utf-8 -*-
"""vol2 公式定界符补全器。

问题：vol2 的 _fixed.md 中，大量公式以裸 LaTeX 写在独立行（无 $...$ 定界符），
导致 xelatex 报 Missing $ inserted / \tag not allowed here。

策略（经实地勘察确认安全）：
- 全部公式独立成行（mixed=0），不存在"中文+内联公式"混排行。
- 对「无 $ 定界符 + 含反斜杠数学标记 + 无中文」的行，整行包裹 $$ ... $$。
  * 带 \\tag 的展示方程 → md2tex 会转成 \\begin{equation}...\\end{equation}（带编号）。
  * \begin{array} 等 → 在 $$ 内获得数学模式。
- 已有 $...$ / $$...$$ 的行跳过（含跨行块的状态跟踪，防御性）。
- 中文行、标题行、空行跳过。
- 保留 CRLF 行尾。
"""
import os, re, glob, sys

MD_DIR = 'chapters_vol2'

CJK = re.compile(r'[一-鿿]')
HAS_BACKSLASH = re.compile(r'\\')
# 数学标记：至少一个即认为是公式
MATH_TOKEN = re.compile(r'(\\{[a-zA-Z]|[\^_=]|\\begin|\\left|\\right|\\tag|\\frac|\\cfrac|\\sqrt|\\sum|\\int|\\prod|\\partial|\\vec|\\mathbf|\\mathrm|\\mathbb|\\mathit|\\operatorname|\\boldsymbol|\\langle|\\rangle|\\overrightarrow|\\overline|\\tilde|\\hat|\\bar|\\quad|\\qquad)')

def is_formula_line(stripped):
    if not stripped:
        return False
    if stripped.startswith('#'):
        return False
    if CJK.search(stripped):
        return False
    if not HAS_BACKSLASH.search(stripped):
        return False
    if len(stripped) < 3:
        return False
    return bool(MATH_TOKEN.search(stripped))

def process(raw):
    lines = raw.split('\n')
    out = []
    wrapped = 0
    in_block = False  # 防御性：跨行 $$ 块跟踪
    for line in lines:
        content = line.rstrip('\r\n')
        ending = line[len(content):]
        # 切换显示块状态
        if content.strip().count('$$') >= 1:
            # 含 $$ 的行已自定界
            if content.strip().startswith('$$') and not content.strip().endswith('$$'):
                in_block = not in_block
            out.append(line)
            continue
        if in_block:
            out.append(line)
            continue
        if is_formula_line(content.strip()):
            # 已正确包 $$ 的行跳过（幂等，避免重复处理）
            if content.strip().startswith('$$ ') or content.strip().startswith('$$'):
                out.append(line)
                continue
            # 纯公式行：$ 在数学内容里从不是合法字符，剥离所有 $ 后统一包 $$
            cleaned = content.replace('$', '')
            out.append('$$ ' + cleaned + ' $$' + ending)
            wrapped += 1
        else:
            out.append(line)
    new_raw = '\n'.join(out)
    return new_raw, wrapped

def main(mode='dry-run'):
    files = sorted(glob.glob(os.path.join(MD_DIR, '*_fixed.md')))
    total = 0
    for md in files:
        ch = os.path.basename(md).split('_')[0]
        raw = open(md, encoding='utf-8', newline='').read()
        new_raw, wrapped = process(raw)
        total += wrapped
        if mode == 'apply':
            # 保留原始终止符：若原文件以 \r\n 结尾则补回
            if raw.endswith('\r\n') and not new_raw.endswith('\r\n'):
                new_raw = new_raw.replace('\n', '\r\n')
                if not new_raw.endswith('\r\n'):
                    new_raw += '\r\n'
            elif raw.endswith('\n') and not new_raw.endswith('\n'):
                new_raw += '\n'
            open(md, 'w', encoding='utf-8', newline='').write(new_raw)
            print(f"  {ch}: 包裹 {wrapped} 行 [APPLIED]")
        else:
            print(f"  {ch}: 将包裹 {wrapped} 行")
            if wrapped and mode == 'dry-run' and ch in ('11',):
                # 打印前 8 行样本
                sample = [l for l in new_raw.split('\n') if l.strip().startswith('$$ ')][:8]
                for s in sample:
                    print("    >>", s[:90])
    print(f"\n总计: {'已包裹' if mode=='apply' else '将包裹'} {total} 行")

if __name__ == '__main__':
    m = sys.argv[1] if len(sys.argv) > 1 else 'dry-run'
    main(m)
