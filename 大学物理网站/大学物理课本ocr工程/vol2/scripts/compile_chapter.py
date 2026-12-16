#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""编译单章/全册并提取 LaTeX 错误（用于逐章语义审查）。

用法:
  python3 compile_chapter.py 09          # 编译第9章
  python3 compile_chapter.py all         # 编译全部 8 章
  python3 compile_chapter.py 09 --quiet  # 仅打印汇总

流程:
  1) 调用 regen_single.py 重建 tex_output/chXX_中文名.tex
  2) xelatex 两遍 (nonstopmode) -> .log
  3) 解析 .log 的 "! ..." 错误，分类统计，并把每条错误(tex行号+源码行)写入
     tex_output/chXX_errors.txt，便于逐章智能体自助读取修复。

约定:
  - 章节号: 00 09 10 11 12 13 14 15
  - 编译用 xelatex: /usr/local/texlive/2026basic/bin/universal-darwin/xelatex
"""
import sys, os, re, subprocess

VOL2 = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ROOT = os.path.dirname(VOL2)
CHAPTERS = os.path.join(VOL2, 'chapters_vol2')
TEXOUT = os.path.join(VOL2, 'tex_output')
REGEN = os.path.join(VOL2, 'regen_single.py')
XELATEX = '/usr/local/texlive/2026basic/bin/universal-darwin/xelatex'
PY = '/Users/xm/.workbuddy/binaries/python/envs/default/bin/python'

CHAPTERS_LIST = ['00', '09', '10', '11', '12', '13', '14', '15']

ERROR_RE = re.compile(r'(! .+?)\n(?:.*\n)*?l\.(\d+)\s?(.*)', re.DOTALL)


def regen(ch):
    r = subprocess.run([PY, REGEN, ch], capture_output=True, text=True, cwd=VOL2)
    if r.returncode != 0:
        print(f"[regen] 失败 {ch}:\n{r.stderr[-2000:]}")
        return None
    # 找 standalone tex
    cands = [f for f in os.listdir(TEXOUT) if f.startswith(f'ch{ch}_') and f.endswith('.tex')]
    if not cands:
        print(f"[regen] 未找到 ch{ch}_*.tex")
        return None
    return os.path.join(TEXOUT, cands[0])


def compile_tex(tex_path):
    env = os.environ.copy()
    env['PATH'] = '/usr/local/texlive/2026basic/bin/universal-darwin:' + env.get('PATH', '')
    base = os.path.splitext(os.path.basename(tex_path))[0]
    cmd = [XELATEX, '-interaction=nonstopmode',
           f'-jobname={base}', tex_path]
    # 第一次
    subprocess.run(cmd, cwd=TEXOUT, env=env, stdout=subprocess.DEVNULL,
                   stderr=subprocess.DEVNULL)
    # 第二次（解决交叉引用/目录）
    subprocess.run(cmd, cwd=TEXOUT, env=env, stdout=subprocess.DEVNULL,
                   stderr=subprocess.DEVNULL)
    log_path = os.path.join(TEXOUT, base + '.log')
    return log_path


def parse_log(log_path):
    with open(log_path, encoding='utf-8', errors='replace') as f:
        log = f.read()
    errors = []
    for m in ERROR_RE.finditer(log):
        msg = m.group(1).replace('\n', ' ').strip()
        lineno = int(m.group(2))
        src = m.group(3).replace('\n', ' ').strip()
        errors.append((lineno, msg, src))
    return errors


def main():
    targets = sys.argv[1:]
    quiet = '--quiet' in targets
    targets = [t for t in targets if t != '--quiet']
    if not targets or targets == ['all']:
        chs = CHAPTERS_LIST
    else:
        chs = targets

    grand_total = 0
    summary_lines = []
    for ch in chs:
        tex = regen(ch)
        if not tex:
            continue
        base = os.path.splitext(os.path.basename(tex))[0]
        log_path = compile_tex(tex)
        errors = parse_log(log_path)
        # 分类统计
        types = {}
        for _, msg, _ in errors:
            key = msg.split(':')[0] if ':' in msg else msg
            types[key] = types.get(key, 0) + 1
        # 写错误明细文件
        err_file = os.path.join(TEXOUT, base + '_errors.txt')
        with open(err_file, 'w', encoding='utf-8') as f:
            f.write(f"# ch{ch} 编译错误明细 (来自 {os.path.basename(log_path)})\n")
            f.write(f"# tex: {os.path.basename(tex)}\n")
            f.write(f"# 共 {len(errors)} 条错误\n\n")
            for i, (ln, msg, src) in enumerate(errors, 1):
                f.write(f"### E{i}  [tex L{ln}] {msg}\n")
                f.write(f"源码: {src}\n\n")
        grand_total += len(errors)
        line = f"ch{ch}: {len(errors)} 错误 | " + " | ".join(f"{k}×{v}" for k, v in sorted(types.items(), key=lambda x: -x[1]))
        summary_lines.append(line)
        if not quiet:
            print(line)
            print(f"  明细 -> {err_file}")

    print(f"\n=== 全册合计 {grand_total} 条错误 ===")
    if quiet:
        for l in summary_lines:
            print(l)


if __name__ == '__main__':
    main()
