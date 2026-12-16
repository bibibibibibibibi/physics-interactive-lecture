#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""单遍 nonstop 编译，统计每章的错误类型分布 + 每类最早出现行号。
用于快速摸清全册错误 landscape，辅助定点修复。"""
import sys, os, re, subprocess

VOL2 = "/Users/xm/Desktop/大学物理课本ocr工程/vol2"
CHAPTERS = os.path.join(VOL2, 'chapters_vol2')
TEXOUT = os.path.join(VOL2, 'tex_output')
REGEN = os.path.join(VOL2, 'regen_single.py')
XELATEX = '/usr/local/texlive/2026basic/bin/universal-darwin/xelatex'
PY = '/Users/xm/.workbuddy/binaries/python/envs/default/bin/python'
LIST = ['00', '09', '10', '11', '12', '13', '14', '15']


def regen(ch):
    subprocess.run([PY, REGEN, ch], capture_output=True, text=True, cwd=VOL2, timeout=300)
    cands = [f for f in os.listdir(TEXOUT) if f.startswith(f'ch{ch}_') and f.endswith('.tex')]
    return os.path.join(TEXOUT, cands[0]) if cands else None


def compile_once(tex):
    env = os.environ.copy()
    env['PATH'] = '/usr/local/texlive/2026basic/bin/universal-darwin:' + env.get('PATH', '')
    base = os.path.splitext(os.path.basename(tex))[0]
    cmd = [XELATEX, '-interaction=nonstopmode', f'-jobname={base}_an', tex]
    subprocess.run(cmd, cwd=TEXOUT, env=env, stdout=subprocess.DEVNULL,
                   stderr=subprocess.DEVNULL, timeout=400)
    return os.path.join(TEXOUT, base + '_an.log')


def main():
    targets = sys.argv[1:] or LIST
    for ch in targets:
        tex = regen(ch)
        if not tex:
            print(f"ch{ch}: REGEN FAIL"); continue
        log = compile_once(tex)
        if not os.path.exists(log):
            print(f"ch{ch}: NO LOG"); continue
        with open(log, encoding='utf-8', errors='replace') as f:
            txt = f.read()
        # 匹配 "! msg" 行，并试图拿到紧邻的 l.NNN
        lines = txt.split('\n')
        types = {}  # type_key -> (count, first_lineno)
        # 先收集所有 l.NNN 出现位置
        for i, ln in enumerate(lines):
            if ln.startswith('! '):
                msg = ln[2:].strip()
                # 分类 key：取首词/特征
                key = classify(msg)
                # 找该行之后最近的 l.NNN
                lnno = None
                for j in range(i, min(i + 6, len(lines))):
                    m = re.search(r'l\.(\d+)', lines[j])
                    if m:
                        lnno = int(m.group(1)); break
                if key not in types:
                    types[key] = [0, lnno]
                types[key][0] += 1
        total = sum(v[0] for v in types.values())
        print(f"\n===== ch{ch}: {total} 错误 =====")
        for key, (cnt, fl) in sorted(types.items(), key=lambda x: -x[1][0]):
            print(f"  {key:42s} ×{cnt:3d}  首现 tex L{fl}")


def classify(msg):
    m = re.search(r"You can't use .(.). in", msg)
    if m:
        return f"illegal char {m.group(1)!r}"
    if 'Undefined control sequence' in msg:
        # 尝试取控制序列名
        mm = re.search(r'\\\\([A-Za-z]+)', msg)
        return 'Undefined \\\\' + (mm.group(1) if mm else '?')
    if 'Missing $' in msg:
        return 'Missing $ (cascade)'
    if 'Extra }, or forgotten' in msg:
        return 'Extra }/forgotten'
    if 'Missing }' in msg:
        return 'Missing }'
    if 'Missing {' in msg:
        return 'Missing {'
    if 'Extra }' in msg and 'forgotten' not in msg:
        return 'Extra }'
    if 'Extra {' in msg:
        return 'Extra {'
    if 'Too many }' in msg:
        return 'Too many }'
    if 'Paragraph ended' in msg:
        return 'Paragraph ended'
    if 'Argument of' in msg:
        return 'Argument of'
    if 'Lim' in msg and 'must' in msg:
        return 'Limit controls'
    if 'Missing \\right' in msg:
        return 'Missing \\right'
    if 'File ended' in msg:
        return 'File ended (FATAL)'
    if 'Emergency stop' in msg:
        return 'Emergency stop'
    return msg[:40]


if __name__ == '__main__':
    main()
