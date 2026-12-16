#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""单遍 nonstop 编译逐章统计真实错误数（比两遍快一倍，够用于计数）。"""
import sys, os, subprocess

VOL2 = "/Users/xm/Desktop/大学物理课本ocr工程/vol2"
CHAPTERS = os.path.join(VOL2, 'chapters_vol2')
TEXOUT = os.path.join(VOL2, 'tex_output')
REGEN = os.path.join(VOL2, 'regen_single.py')
XELATEX = '/usr/local/texlive/2026basic/bin/universal-darwin/xelatex'
PY = '/Users/xm/.workbuddy/binaries/python/envs/default/bin/python'
LIST = ['00','09','10','11','12','13','14','15']

def regen(ch):
    r = subprocess.run([PY, REGEN, ch], capture_output=True, text=True, cwd=VOL2,
                       timeout=300)
    cands = [f for f in os.listdir(TEXOUT) if f.startswith(f'ch{ch}_') and f.endswith('.tex')]
    return os.path.join(TEXOUT, cands[0]) if cands else None

def compile_once(tex):
    env = os.environ.copy()
    env['PATH'] = '/usr/local/texlive/2026basic/bin/universal-darwin:' + env.get('PATH','')
    base = os.path.splitext(os.path.basename(tex))[0]
    cmd = [XELATEX, '-interaction=nonstopmode', f'-jobname={base}_ns2', tex]
    subprocess.run(cmd, cwd=TEXOUT, env=env, stdout=subprocess.DEVNULL,
                   stderr=subprocess.DEVNULL, timeout=400)
    return os.path.join(TEXOUT, base + '_ns2.log')

def count(log):
    if not os.path.exists(log): return -1
    with open(log, encoding='utf-8', errors='replace') as f:
        return sum(1 for line in f if line.startswith('!'))

if __name__ == '__main__':
    targets = sys.argv[1:] or LIST
    for ch in targets:
        try:
            tex = regen(ch)
            if not tex:
                print(f"ch{ch}: REGEN FAIL", flush=True); continue
            log = compile_once(tex)
            n = count(log)
            print(f"ch{ch}: {n} errors", flush=True)
        except Exception as e:
            print(f"ch{ch}: EXC {e}", flush=True)
    print("ALL DONE", flush=True)
