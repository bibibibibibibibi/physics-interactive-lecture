#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
md2blocks_ch09.py — 马文蔚《物理学》第 9 章 OCR(fixed 版) → 积木 JSON 转换器

输入：大学物理课本ocr工程/vol2/chapters_vol2/09_第九章_振动_fixed.md
输出：data/chapters/ch09.json
另：拷贝全部引用插图到 assets/images/ch09/（figures/ 与 images/ 两个源目录）

与 md2blocks_ch05.py 同管线，本章差异：
  - 全章 8 节（9-1 ~ 9-8），无星号节；例题 5 道（9-2 例／9-4 例1·例2／9-6 例／9-7 例），
    例标记为「### 例」标题式或裸「例」行（预处理统一为 ### 例），解标记为「解 …」非加粗
  - fixed 版保留问题 9-1~9-18 与习题 9-1~9-43，作业题面从 fixed 版直接精选
  - OCR 结构病害（preprocess 行级修复）：① 9-4 节标题错位到节后（其势能曲线·例1·能量讨论
    被排进 9-3 尾部）→ 标题前移；② 习题 9-19~9-25 整段重复两遍 → 去重；
    ③ 式(9-19) 复摆角频率/周期公式丢失、式(9-18)/(9-25) 标签成孤儿 → 按教材补全/归位；
    ④ 裸行「9-3 单摆和复摆」「四、…合成拍」补 heading 级
  - 图 9-9（例题旋转矢量图）/图 9-16（油滴容器装置）OCR 未提取 → 程序化补绘
  - 页边栏：「视频：从双簧管的吹奏看拍现象」、Tacoma 大桥照片题注 → 孤儿段删除
"""
import json, re, shutil, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MD = ROOT / "大学物理课本ocr工程/vol2/chapters_vol2/09_第九章_振动_fixed.md"
FIGDIRS = [MD.parent / "figures", MD.parent / "images"]
OUT = ROOT / "data/chapters/ch09.json"
ASSET = ROOT / "assets/images/ch09"

# ============================================================
# OCR 数学清洗
# ============================================================
def clean_math(m: str) -> str:
    s = m
    s = re.sub(r'\s*_\s*', '_', s)
    s = re.sub(r'\s*\^\s*', '^', s)
    s = re.sub(r'\{\s+', '{', s)
    s = re.sub(r'\s+\}', '}', s)
    s = re.sub(r'\\mathrm\s+\{', lambda mo: '\\mathrm{', s)
    for _ in range(3):
        s = re.sub(r'(?<=[\d.])\s+(?=\d)', '', s)
    s = re.sub(r'(?<=\d)\s+(?=[.\-])', '', s)
    s = re.sub(r'(?<=\.)\s+(?=\d)', '', s)
    s = re.sub(r'[ \t]{2,}', ' ', s)
    return s.strip()

SUSPECT_TOKENS = ('\\rlap', '\\sharp', '\\mapsto', '\\mathbb', '\\mathfrak', '\\nmid')

def clean_text(t: str) -> str:
    def _sub(mo):
        return '$' + clean_math(mo.group(1)) + '$'
    t = re.sub(r'\$([^$]+)\$', _sub, t)
    return t.strip()

def clean_display(m: str) -> str:
    return clean_math(m)

# ============================================================
# 解析器
# ============================================================
def make_formula(latex_raw):
    latex = clean_display(latex_raw)
    blk = {'type': 'formula', 'latex': latex}
    mtag = re.search(r'\\tag\{([^}]+)\}', latex)
    if mtag:
        blk['label'] = '式（%s）' % mtag.group(1).strip()
        blk['latex'] = latex = re.sub(r'\\tag\{[^}]+\}', '', latex).strip()
    for tok in SUSPECT_TOKENS:
        if tok in latex:
            print('  [可疑公式] %s 含 %s：%s' % (blk.get('label', '（无编号）'), tok, latex[:80]), file=sys.stderr)
    return blk

def find_fig(name):
    for d in FIGDIRS:
        p = d / name
        if p.exists():
            return p
    return None

def md_table_to_rows(lines, i):
    n = len(lines)
    grid = []
    while i < n:
        st = lines[i].strip()
        if not st:
            j = i
            while j < n and not lines[j].strip():
                j += 1
            if j < n and lines[j].strip().startswith('|'):
                i = j
                continue
            break
        if not st.startswith('|'):
            break
        cells = [c.strip() for c in st.strip('|').split('|')]
        grid.append(cells)
        i += 1
    grid = [g for g in grid if not all(re.match(r'^:?-{2,}:?$', c) for c in g)]
    if not grid:
        return None, None, i
    return grid[0], grid[1:], i

def cells_html(cells):
    return [clean_text(re.sub(r'\*\*([^*]+)\*\*', r'<strong>\1</strong>', c)) for c in cells]

def table_block_html(headers, rows):
    h = '<table><thead><tr>' + ''.join('<th>%s</th>' % c for c in headers) + '</tr></thead><tbody>'
    for r in rows:
        h += '<tr>' + ''.join('<td>%s</td>' % c for c in r) + '</tr>'
    return h + '</tbody></table>'

EXAMPLE_STOP = {
    '9.4:1': '对一定的弹簧振子系统来说',   # 例1 解答到此为止，其后为 9-4 节正文（能量讨论）
}

# ============================================================
# 预处理：OCR 行级结构修复（解析前执行，全部按内容确定性匹配）
# ============================================================
def preprocess(lines):
    out = list(lines)

    # ① 删除裸行「9-3 单摆和复摆」（真正的 ## 9-3 标题紧随其后）
    out = [ln for ln in out if ln.strip() != '9-3 单摆和复摆']

    # ② 9-4 节标题前移：OCR 把「## 9-4 简谐振动的能量」排到了本节内容（势能曲线/例1/能量讨论）之后
    hdr = next(i for i, ln in enumerate(out) if ln.strip() == '## 9-4 简谐振动的能量')
    anchor = next(i for i, ln in enumerate(out)
                  if ln.strip().startswith('在近代物理中采用弹簧振子模型'))
    line = out.pop(hdr)
    out.insert(anchor if anchor < hdr else anchor, line)

    # ③ 复摆公式补全：最后一处 d²θ/dt² = -(mgl/J)θ 补 \tag{9-18}；
    #    孤儿「(9-18)」行替换为式(9-19)（OCR 丢失，按教材补全）
    tgt = r'$$ { \frac { \operatorname { d } ^ { 2 } \theta } { \operatorname { d } t ^ { 2 } } } = - { \frac { m g l } { J } } \theta $$'
    idxs = [i for i, ln in enumerate(out) if ln.strip() == tgt]
    if idxs:
        i = idxs[-1]
        out[i] = out[i].replace('$$', '', 1).rstrip()
        out[i] = out[i][: -2].rstrip() + r'\tag{9-18}' + ' $$' if out[i].endswith('$$') else out[i]
        # 上面保险写法若失手则直接重写整行
        out[i] = tgt[:-2].rstrip() + r' \tag{9-18} $$'
    for i, ln in enumerate(out):
        if ln.strip() == '(9-18)':
            out[i] = ('复摆的角频率和周期为（式(9-19) OCR 丢失，按教材补全）：\n'
                      '$$ \\omega = \\sqrt { \\frac { m g l } { J } } , \\quad '
                      'T = 2 \\pi \\sqrt { \\frac { J } { m g l } } \\tag{9-19} $$')
            break

    # ④ 式(9-25) 标签归位：A = A₁+A₂ 公式补 \tag，删除孤儿「(9-25)」行
    tgt25 = '$$ A = \\sqrt { A _ { 1 } ^ { 2 } + A _ { 2 } ^ { 2 } + 2 A _ { 1 } A _ { 2 } } = A _ { 1 } + A _ { 2 } $$'
    out = [ln if ln.strip() != tgt25 else tgt25[:-2].rstrip() + r' \tag{9-25} $$' for ln in out]
    out = [ln for ln in out if ln.strip() != '(9-25)']

    # ⑤ 裸「例」行（9-2 节例题，无标题级）→ 统一为 ### 例
    out = [('### 例' if ln.strip() == '例' else ln) for ln in out]

    # ⑥ 丢失标题级的「四、两个同方向不同频率…合成　拍」→ ### 标题
    out = [('### 四、两个同方向不同频率简谐振动的合成　拍'
            if ln.strip() == '四、两个同方向不同频率简谐振动的合成拍' else ln) for ln in out]

    # ⑦ 习题 9-19~9-25 整段重复：删除第二遍（含其图注行）
    occ = [i for i, ln in enumerate(out) if ln.strip().startswith('9-19 两质点作同频率同振幅')]
    if len(occ) >= 2:
        start = occ[1]
        endln = next(i for i in range(start, len(out)) if out[i].strip() == '习题9-25图')
        del out[start:endln + 1]
    # 重复行「摩擦因数 μs 的值。」（9-18 题尾的重复拷贝）→ 删第二次出现
    fric = [i for i, ln in enumerate(out) if '摩擦因数' in ln and '的值' in ln]
    if len(fric) >= 2:
        del out[fric[1]]

    # 展开预处理中插入的多行字符串
    flat = []
    for ln in out:
        flat.extend(ln.split('\n'))
    return flat

# 例题内孤儿段：子图标记 + 独立题注行（题注由 EXAMPLE_IMG_CAPTION 统一展示）
EXAMPLE_DROP_RES = [r'^\([a-z0-9]\)$', r'^图\s*9-\d+\S{0,20}$']

EXAMPLE_IMG_PREPEND = {}

# 例题图题注（独立题注行删除后统一由图注展示）
EXAMPLE_IMG_CAPTION = {
    'pages_0_50_73d1556273fb4910bd0987a3c7f6ec6111caccaf41fbbef75d741b4ce5852373.png':
        '图 9-8 例题用图（t = 0 时物体在 x = 0.04 m 处，向 x 轴负方向运动）',
    'pages_0_50_a7f66390565bc4ccdae89573f1e5eec2fb0d1eedd7d2b3a896cf3c08eed0479f.png':
        '图 9-15 弹簧振子动能 E_k 随位移 x 的变化（例1）',
}

# 例题内全局撤下图（目检后登记）
EXAMPLE_IMG_DROP = set()

# 解答内图移到题面（目检后登记）：图 9-15 题面引用但 OCR 锚在解答内
EXAMPLE_IMG_DROP_IN_SOL = {
    'pages_0_50_a7f66390565bc4ccdae89573f1e5eec2fb0d1eedd7d2b3a896cf3c08eed0479f.png',
}

def _ex_img(name, cap, w='60%'):
    return ['<img src="assets/images/ch09/%s" style="max-width:%s">' % (name, w),
            '<div class="figcap">%s</div>' % cap]

# 缺图/错图例题：题面开头补入正确插图（key = 小节:例号；目检后登记）
EXAMPLE_PROB_PREPEND = {
    '9.4:1': _ex_img('pages_0_50_a7f66390565bc4ccdae89573f1e5eec2fb0d1eedd7d2b3a896cf3c08eed0479f.png',
                     '图 9-15 弹簧振子动能 E_k 随位移 x 的变化（例1）'),
    '9.2:': _ex_img('fig9_9_redraw.png', '图 9-9 例题的旋转矢量图（φ = π/3，OCR 未提取，数值重绘）', '50%'),
    '9.4:2': _ex_img('fig9_16_redraw.png', '图 9-16 油滴-容器-弹簧装置（OCR 未提取，按题面重绘）', '60%'),
}

def parse_example(lines, i, blocks, cur_section, num, first_line=''):
    prob_parts, sol_parts, in_sol = [], [], False
    if first_line:
        prob_parts.append(first_line)          # 「**例N** 题目…」同行残留
    n = len(lines)
    stop_mark = EXAMPLE_STOP.get('%s:%s' % (cur_section, num))
    while i < n:
        st = lines[i].strip()
        if st.startswith('#') or st == '---' or re.match(r'^\*\*例\d*\*\*', st):
            break
        if stop_mark and st.startswith(stop_mark):
            break
        if st:
            if not in_sol and re.match(r'^\*\*解\*\*', st):
                in_sol = True
                st = re.sub(r'^\*\*解\*\*\s*', '', st)
                if not st:
                    i += 1
                    continue
            if not in_sol and re.match(r'^解(?=[\s（(由])', st):
                # 本章解答标记为「解 …」「解（1）…」「解由图…」（非加粗）
                in_sol = True
            if st.startswith('|'):
                headers, rows, i = md_table_to_rows(lines, i)
                if headers:
                    (sol_parts if in_sol else prob_parts).append(
                        table_block_html(cells_html(headers), [cells_html(r) for r in rows]))
                continue
            (sol_parts if in_sol else prob_parts).append(st)
        i += 1

    def to_html(parts):
        out = []
        for p in parts:
            if p.startswith('$$') and p.endswith('$$') and len(p) > 4:
                out.append('$$' + clean_display(p[2:-2]) + '$$')
            elif p.startswith('!['):
                m = re.match(r'^!\[\]\((?:figures|images)/([^)]+)\)', p)
                if m:
                    name = m.group(1)
                    for pre in EXAMPLE_IMG_PREPEND.get(name, []):
                        out.append(pre)
                    if name in EXAMPLE_IMG_DROP:
                        print('  [插图审查] 例中撤下错置/重复图：%s' % name[:24], file=sys.stderr)
                        continue
                    if in_sol and name in EXAMPLE_IMG_DROP_IN_SOL:
                        print('  [插图审查] 例中图由解答移至题面：%s' % name[:24], file=sys.stderr)
                        copied_figs.add(name)
                        continue
                    out.append('<img src="assets/images/ch09/%s" style="max-width:60%%">' % name)
                    cap = EXAMPLE_IMG_CAPTION.get(name)
                    if cap:
                        out.append('<div class="figcap">%s</div>' % cap)
                    copied_figs.add(name)
            elif p.startswith('<table>'):
                out.append(p)
            else:
                t = clean_text(p)
                if any(re.match(r, t) for r in EXAMPLE_DROP_RES):
                    print('  [插图审查] 例中删除孤立子图标记/题注：%s' % t[:30], file=sys.stderr)
                    continue
                out.append(re.sub(r'\*\*([^*]+)\*\*', r'<strong>\1</strong>', t))
        return out

    prepend = EXAMPLE_PROB_PREPEND.get('%s:%s' % (cur_section, num), [])
    ex_no = ('例 %s' % num) if num else '例'
    blocks.append({
        'type': 'example',
        'title': '教材例题（%s 节 · %s）' % (cur_section, ex_no),
        'problem': '<br>'.join(prepend + to_html(prob_parts)) or '（题目见原书）',
        'solution_steps': to_html(sol_parts),
        'answer': None
    })
    return i

def parse(md_lines):
    blocks = []
    i, n = 0, len(md_lines)
    cur_section = '9.0'
    pending_table_caption = None

    def flush_para(buf):
        nonlocal pending_table_caption
        if not buf:
            return
        text = ' '.join(x.strip() for x in buf if x.strip())
        if not text:
            return
        mb = re.match(r'^\*\*(表\s*9-\d+[^*]*)\*\*$', text)
        if mb:
            pending_table_caption = clean_text(mb.group(1))
            buf.clear()
            return
        text = re.sub(r'\*\*([^*]+)\*\*', r'<strong>\1</strong>', text)
        blocks.append({'type': 'text', 'html': '<p>%s</p>' % clean_text(text)})
        buf.clear()

    while i < n:
        line = md_lines[i].rstrip()
        st = line.strip()

        if not st:
            i += 1
            continue

        if st == '---':
            i += 1
            continue

        if st in ('问题', '习题') or st.startswith('## 问题') or st.startswith('## 习题'):
            break

        mex = re.match(r'^\*\*例(\d*)\*\*\s*(.*)$', st)
        if mex:
            i = parse_example(md_lines, i + 1, blocks, cur_section, mex.group(1), mex.group(2).strip())
            continue
        mex2 = re.match(r'^###\s*例(\d*)\s*(.*)$', st)   # 本章例标记为「### 例」标题式
        if mex2:
            i = parse_example(md_lines, i + 1, blocks, cur_section, mex2.group(1), mex2.group(2).strip())
            continue

        # ---- 节标题：## 9-1 … ## 9-8（OCR 有无空格两种写法）----
        msec = re.match(r'^##\s+\\?(\*?)9-(\d+)[\s　]*(\S.*)$', st)
        if msec:
            star, snum, stitle = msec.group(1), msec.group(2), msec.group(3).strip()
            cur_section = '9.' + snum
            blocks.append({'type': 'section', 'number': cur_section,
                           'title': ('＊' if star else '') + stitle})
            i += 1
            continue

        if st.startswith('## '):
            h = st[3:].strip()
            if h.startswith('第九章'):
                i += 1; continue
            blocks.append({'type': 'text', 'html': '<h3>%s</h3>' % clean_text(h)})
            i += 1; continue
        if st.startswith('### '):
            blocks.append({'type': 'text', 'html': '<h4>%s</h4>' % clean_text(st[4:].strip())})
            i += 1; continue
        if st.startswith('#### '):
            blocks.append({'type': 'text', 'html': '<h5>%s</h5>' % clean_text(st[5:].strip())})
            i += 1; continue

        if st.startswith('$$'):
            if st.endswith('$$') and len(st) > 4:
                blocks.append(make_formula(st[2:-2]))
                i += 1; continue
            buf = [st[2:]]
            i += 1
            while i < n and '$$' not in md_lines[i]:
                buf.append(md_lines[i]); i += 1
            if i < n:
                buf.append(md_lines[i].split('$$')[0]); i += 1
            blocks.append(make_formula(' '.join(buf)))
            continue

        mimg = re.match(r'^!\[\]\(((?:figures|images)/[^)]+)\)', st)
        if mimg:
            name = Path(mimg.group(1)).name
            blocks.append({'type': 'figure',
                           'src': 'assets/images/ch09/%s' % name,
                           'caption': None,
                           '_srcfile': name})
            i += 1
            continue

        if st.startswith('|'):
            headers, rows, ni = md_table_to_rows(md_lines, i)
            if headers:
                blocks.append({'type': 'table',
                               'headers': cells_html(headers),
                               'rows': [cells_html(r) for r in rows],
                               'caption': pending_table_caption})
                pending_table_caption = None
                i = ni
                continue

        buf = [st]
        i += 1
        while i < n:
            s2 = md_lines[i].strip()
            if (not s2 or s2 == '---' or s2.startswith('#') or s2.startswith('$$')
                    or s2.startswith('![') or s2.startswith('|')
                    or re.match(r'^\*\*例\d*\*\*', s2)):
                break
            buf.append(s2); i += 1
        flush_para(buf)

    return blocks

# ============================================================
# 插图审查区（题注按教材内容重写；目检后定稿）
# ============================================================
FIG_CAPTIONS = {
    # 题注按教材内容重写（初稿，目检后定稿）
    'pages_0_50_185fd2fda74bfb71cece7660868500fa6b3870ee5ccfdb0c475a4c42c613f8ea.png':
        '图 9-1 弹簧振子的振动',
    'pages_0_50_9c0dd64e07be0d83b9d377effe6a7ad1906180b05cc4cddf104dc92f63c9bfe5.png':
        '图 9-2 简谐振动的 x-t、v-t、a-t 图线（φ = 0）',
    'pages_0_50_763d13dd31b9df367febce70e6dc89bc54795b471bd76de793aa4fbf7666e1cd.png':
        '图 9-3 旋转矢量图',
    'pages_0_50_7a57f0bda3d0613506df53e8211222a8415cc8499af043fd28fd7b27ebe7848a.png':
        '图 9-4 旋转矢量图中的速度和加速度',
    'pages_0_50_197c2f4bd9002d5351b80b9ac9c33062573114fe37c8ad99991310bea5dea881.png':
        '图 9-5 旋转矢量图与简谐振动的 x-t 图线（φ = π/4）',
    'pages_0_50_317007bbb1aa8da9b78dd2f1596a47bbae96e38dc2830823a116924d28709df5.png':
        '图 9-6(a) 两个同频率简谐振动的相位差（Δφ > 0，x₂ 超前）',
    'pages_0_50_22e5814c5b6232097103569481d78da3d28594e5d2a563973b64f54a224b072a.png':
        '图 9-6(a) 对应的 x-t 图线',
    'pages_0_50_5e8bfd8e3c421da58995f202d63d9c53514ee360c712fc8d8f52f786ccd97b07.png':
        '图 9-6(b) Δφ = 3π/2 的情形（常说 x₂ 落后 π/2）',
    'pages_0_50_6c1ded9841c9748f6ee52644958aca5ea0a102f249a374a4672643525bc32715.png':
        '图 9-6(b) 对应的 x-t 图线',
    'pages_0_50_41aceb70c4b573275bb11f709b0718be91f5961bcadfd21e295a6d00d26a36d1.png':
        '图 9-7(a) 同相（Δφ = 0）的旋转矢量与 x-t 曲线',
    'pages_0_50_5a8b15ac35be6b8069f6827000d08cf1bbc64953cdd2993cfe424639e3698c56.png':
        '图 9-7(b) 反相（Δφ = π）的旋转矢量与 x-t 曲线',
    'pages_0_50_8a6a5fffd5849117317576d3b7814bf28566658890c51c4511a512cbe98b3b56.png':
        '图 9-10 单摆',
    'pages_0_50_cdf69a0914d7290916708467eb32771df90f4dd4923d31664fe9b3bba44d4fb5.png':
        '图 9-11 复摆',
    'pages_0_50_ecb47107b3bfa1c306e18ae07ced0b965213851ac8a25ebefd9faa48685d07ac.png':
        '图 9-14 简谐振动的势能曲线',
    'pages_0_50_7d6010dfcc8b402d0e1ab905234665e7bc9001e99d5d66b0f8dac2db448c1619.png':
        '图 9-17 用旋转矢量法求振动的合成',
    'pages_0_50_8e74f065a34b5a42c038da3aa2803df9241733a8630d2ca5b8ae162e0d598f10.png':
        '图 9-18 两个相互垂直的同频率简谐振动的合成（一）',
    'pages_0_50_cae2e34409323746caae99f33ea86a2cfe609a981da107ef2bab16e4dbdaf195.png':
        '图 9-18 两个相互垂直的同频率简谐振动的合成（二）',
    'pages_0_50_a91d906cc6f691537db35cfc89f7b7041b1dd5b3acc6e3c82809f15c2100c099.png':
        '图 9-18 两个相互垂直的同频率简谐振动的合成（三）',
    'pages_0_50_311a62088073339db1c2391b9fad89a86a8a2c092488cf55e207525375fc830a.png':
        '图 9-18 两个相互垂直的同频率简谐振动的合成（四）',
    'pages_0_50_f3ea0ab9d47c6aa01b81cabbde9c39e64dd8766dd538188d9b078bf3a87e9ee1.png':
        '图 9-18 两个相互垂直的同频率简谐振动的合成（五）',
    'pages_0_50_b5867799a134da6416f83d14c7cc4b7d8a8c56580d76c85b6f52cc6b87cc8475.png':
        '图 9-19 借助旋转矢量描绘两个相互垂直同频率简谐振动合成的轨迹',
    'pages_0_50_af2e0eec0927b2cb3c5915fdc82666f2803ee7a9d29c39bdcbb8a42314dd74f4.png':
        '图 9-20 不同相位差下垂直同频率简谐振动的合成轨迹（一）',
    'pages_0_50_c76ac80303bcc20949563dd4cad7989656db717f8a251a7a5fdcfe025b7ae1be.png':
        '图 9-20 不同相位差下垂直同频率简谐振动的合成轨迹（二）',
    'pages_0_50_12755ac2e49ba5bb5dc41ded8cc3d2cc23ddfaf4f5d284b0b8f485a4b46af0e8.png':
        '图 9-20 不同相位差下垂直同频率简谐振动的合成轨迹（三）',
    'pages_0_50_6ddbb50bad415bce1370425cf98959c03ffad9d4470c97ef9cce2444607580ba.png':
        '图 9-20 不同相位差下垂直同频率简谐振动的合成轨迹（四）',
    'pages_0_50_e0494a17f76d95090483c31d1f3720d7f8f5b287f49ba17963c8c6c0c9579049.png':
        '图 9-20 不同相位差下垂直同频率简谐振动的合成轨迹（五）',
    'pages_0_50_57c811abd844004f62cc5b288c94fefb38a87dd6745c193d9508a0dd69cfcb4c.png':
        '图 9-21 N 个等幅、依次相位差 Δφ 的简谐振动的矢量合成',
    'pages_0_50_7115319bd6b35ca94262f5f64f2e309eda70ea78f06bd1d91a06ecc68d506f25.png':
        '图 9-22 N 个矢量合成的两种特例（a）Δφ = 2kπ 加强；（b）NΔφ = 2k′π 闭合为零',
    'pages_0_50_4962daa05c10d0fa68a5ad1326ea9126534c1fa0bd13f1847852edf8abd0c938.png':
        '图 9-23(a) 分振动 x₁ 的位移-时间曲线',
    'pages_0_50_c7a7886bfce7cd29cf4fc0d726d0d30fc70550717cc5bf8a08483db09cbdaceb.png':
        '图 9-23(b) 分振动 x₂ 的位移-时间曲线',
    'pages_0_50_1ca12470e6f2c449c0e91893ca8592163fc04412d215fcb582817bd9eba02053.png':
        '图 9-23(c) 合振动的位移-时间曲线（拍）',
    'pages_0_50_40d1f7995f027bfec49492f279a25c0d03b8e1ad666fe4b0b372aef25e534ff5.png':
        '图 9-23 拍（分振动与合振动对照，四）',
    'pages_0_50_b8f20a927bdc6f7c0a43f709bc3fa505d668702429258bf45e3e95016f5668a0.png':
        '图 9-23 拍（分振动与合振动对照，五）',
    'pages_0_50_020a2726e969355351cc2d60dab48133f721dcaff3f34556afc6db615e97dc66.png':
        '图 9-24 用旋转矢量法解释拍（两矢量角速度不同）',
    'pages_0_50_03a4d885d27bff07b80b05b5f4586f82fb9ea1eabadd957080dcf6a452669781.png':
        '图 9-25 阻尼振动的位移-时间曲线（φ = 0）',
    'pages_0_50_929c7a102882353f8bbeac70cd696982ae2b38407a088bbbbf5a8709862123ff.png':
        '图 9-26 三种阻尼的比较（a 欠阻尼；b 过阻尼；c 临界阻尼）',
    'pages_0_50_f3924cd9bc936d5d9b376348da906948a5cdf8db67db533275e5e04426179ce2.png':
        '图 9-27 不同阻尼下的共振曲线（A 随驱动力角频率 ω_p 的变化）',
    'pages_0_50_0c28ef13e768e0fbb47c8197f7070ba7058eb855d3facacc488dcab22afb79c3.png':
        '图 9-28 LC 电磁振荡电路',
    'pages_0_50_eadb48fae58785cd36bb49a311b4b61473bcffd2ab3de8d15fd82350a9c6f3b3.png':
        '图 9-29 无阻尼自由电磁振荡（电场能与磁场能的相互转化）',
    'pages_0_50_23e4ad9fc96e5f328578482e3437f022569e02bc9ddfc3065839d5d54b2437fb.png':
        '图 9-30 无阻尼电磁振荡中电荷和电流随时间的变化',
    'pages_0_50_65f3ad78aac405ea11f8486cabe85744384fb1fdee4dda58ac432c3e7e5332f2.png':
        '图 9-31 半导体收音机的调谐电路',
    'pages_0_50_6c4d6e0a6496ac8b9f6b1518be534c77273901e585fe879e4c9b3979a5f13765.png':
        '图 9-32(a) 起始能量较小：往复摆动',
    'pages_0_50_14fd75e97c60aa674a77ab40d9ef4bf9866583bc1d44b0b94006585eee0385e4.png':
        '图 9-32(b) 起始能量较大：振动与转动的临界',
    'pages_0_50_050288fcd1a2f8a523cd9e8919cab504592b43d869ef5f8c8b0a6c96d359f6c9.png':
        '图 9-32(c) 起始能量更大：竖直平面内圆周运动',
    'pages_0_50_2f135cb15e91a2bede0b3dd050f4850c51c469cbe38d2859134752bf247fd653.png':
        '图 9-33 相图（以 x、v 描述运动状态）',
    'pages_0_50_dd531ea6e05a50303413c4762f24a9172c596af4be0b5a02d1bbd0d7ca5991d4.png':
        '图 9-34 不同初始条件的相轨迹',
    'pages_0_50_c9d3d1160c01bafbbfbe290aff4e300457d9d4e988fcc3d5e8e2afe7820cebd3.png':
        '图 9-35 相平面上的混沌轨道（一小段）',
}
FIG_REMOVE = set('''pages_0_50_22e5814c5b6232097103569481d78da3d28594e5d2a563973b64f54a224b072a.png
pages_0_50_5e8bfd8e3c421da58995f202d63d9c53514ee360c712fc8d8f52f786ccd97b07.png
pages_0_50_6c1ded9841c9748f6ee52644958aca5ea0a102f249a374a4672643525bc32715.png
pages_0_50_5a8b15ac35be6b8069f6827000d08cf1bbc64953cdd2993cfe424639e3698c56.png
pages_0_50_cae2e34409323746caae99f33ea86a2cfe609a981da107ef2bab16e4dbdaf195.png
pages_0_50_a91d906cc6f691537db35cfc89f7b7041b1dd5b3acc6e3c82809f15c2100c099.png
pages_0_50_311a62088073339db1c2391b9fad89a86a8a2c092488cf55e207525375fc830a.png
pages_0_50_f3ea0ab9d47c6aa01b81cabbde9c39e64dd8766dd538188d9b078bf3a87e9ee1.png
pages_0_50_c76ac80303bcc20949563dd4cad7989656db717f8a251a7a5fdcfe025b7ae1be.png
pages_0_50_12755ac2e49ba5bb5dc41ded8cc3d2cc23ddfaf4f5d284b0b8f485a4b46af0e8.png
pages_0_50_6ddbb50bad415bce1370425cf98959c03ffad9d4470c97ef9cce2444607580ba.png
pages_0_50_e0494a17f76d95090483c31d1f3720d7f8f5b287f49ba17963c8c6c0c9579049.png
pages_0_50_c7a7886bfce7cd29cf4fc0d726d0d30fc70550717cc5bf8a08483db09cbdaceb.png
pages_0_50_1ca12470e6f2c449c0e91893ca8592163fc04412d215fcb582817bd9eba02053.png
pages_0_50_40d1f7995f027bfec49492f279a25c0d03b8e1ad666fe4b0b372aef25e534ff5.png
pages_0_50_b8f20a927bdc6f7c0a43f709bc3fa505d668702429258bf45e3e95016f5668a0.png
pages_0_50_14fd75e97c60aa674a77ab40d9ef4bf9866583bc1d44b0b94006585eee0385e4.png
pages_0_50_050288fcd1a2f8a523cd9e8919cab504592b43d869ef5f8c8b0a6c96d359f6c9.png'''.split())   # 目检后登记残缺/错置图

# 图槽替换（目检后登记）
def _fig(src, cap):
    return {'type': 'figure', 'src': 'assets/images/ch09/%s' % src, 'caption': cap}

FIG_REPLACE = {
    # —— 第三轮目检：以下 6 槽原为 tex 臆造/简化重绘，统一撤下换回 archive 教材原图扫描件 ——
    'pages_0_50_185fd2fda74bfb71cece7660868500fa6b3870ee5ccfdb0c475a4c42c613f8ea.png':
        [_fig('fig9_1_original.png', '图 9-1 弹簧振子的振动：(a) 平衡位置 O；(b) 拉伸至 B；(c) 压缩至 C'
              '（archive 教材原图扫描件；第三轮目检撤下 tex 重绘，旧件缺 x 轴）')],
    'pages_0_50_763d13dd31b9df367febce70e6dc89bc54795b471bd76de793aa4fbf7666e1cd.png':
        [_fig('fig9_3_original.png', '图 9-3 旋转矢量图：A 以角速度 ω 逆时针旋转，x = Acos(ωt+φ)'
              '（archive 教材原图扫描件；第三轮目检撤下 tex 重绘，旧件角度标注逻辑混乱）')],
    'pages_0_50_7a57f0bda3d0613506df53e8211222a8415cc8499af043fd28fd7b27ebe7848a.png':
        [_fig('fig9_4_original.png', '图 9-4 旋转矢量图中的速度 v_m 和加速度 a_n 及其投影'
              '（archive 教材原图扫描件；第三轮目检撤下 tex 重绘）')],
    'pages_0_50_7d6010dfcc8b402d0e1ab905234665e7bc9001e99d5d66b0f8dac2db448c1619.png':
        [_fig('fig9_17_original.png', '图 9-17 用旋转矢量法求振动的合成：A = A₁ + A₂'
              '（archive 教材原图扫描件；第三轮目检撤下 tex 重绘）')],
    # 注：eadb48fa（图 9-29 槽）维持 9-29 能量转化重绘；图 9-28 由 0c28ef13 槽换 archive 原图
    'pages_0_50_23e4ad9fc96e5f328578482e3437f022569e02bc9ddfc3065839d5d54b2437fb.png':
        [_fig('fig9_30_original.png', '图 9-30 无阻尼电磁振荡中电荷 q 和电流 i 随时间的变化（相位差 π/2）'
              '（archive 教材原图扫描件；第三轮目检撤下 tex 重绘）')],
    # 图 9-6 四槽全为问题 9-2 配图错锚 → 首槽换重绘，余三槽撤下
    'pages_0_50_317007bbb1aa8da9b78dd2f1596a47bbae96e38dc2830823a116924d28709df5.png':
        [_fig('fig9_6_redraw.png', '图 9-6 两个同频率简谐振动的相位差：(a) Δφ = π/2，x₂ 超前；(b) Δφ = 3π/2（常说 x₂ 落后 π/2）')],
    # 图 9-7 两槽为错锚弹簧图/英文插图 → 重绘同相反相
    'pages_0_50_41aceb70c4b573275bb11f709b0718be91f5961bcadfd21e295a6d00d26a36d1.png':
        [_fig('fig9_7_redraw.png', '图 9-7 同相和反相的旋转矢量及 x-t 曲线')],
    # 图 9-10 / 9-11 原图角度符号 θ 被渲染成 38/32 → 重绘
    'pages_0_50_8a6a5fffd5849117317576d3b7814bf28566658890c51c4511a512cbe98b3b56.png':
        [_fig('fig9_10_redraw.png', '图 9-10 单摆')],
    'pages_0_50_cdf69a0914d7290916708467eb32771df90f4dd4923d31664fe9b3bba44d4fb5.png':
        [_fig('fig9_11_redraw.png', '图 9-11 复摆')],
    # 图 9-18 五槽均为错锚 → 首槽换六分图重绘（正文引用 a~f）
    'pages_0_50_8e74f065a34b5a42c038da3aa2803df9241733a8630d2ca5b8ae162e0d598f10.png':
        [_fig('fig9_18_redraw.png', '图 9-18 两个相互垂直的同频率简谐振动的合成（各相位差下的轨迹）')],
    # 图 9-19 原提取图非教材双圆作图法 → 重绘
    'pages_0_50_b5867799a134da6416f83d14c7cc4b7d8a8c56580d76c85b6f52cc6b87cc8475.png':
        [_fig('fig9_19_redraw.png', '图 9-19 借助旋转矢量描绘两个相互垂直同频率简谐振动合成的轨迹')],
    # 图 9-20 五槽全错锚 → 首槽换重绘网格
    'pages_0_50_af2e0eec0927b2cb3c5915fdc82666f2803ee7a9d29c39bdcbb8a42314dd74f4.png':
        [_fig('fig9_20_redraw.png', '图 9-20 两个相互垂直的同频率而不同相位差的简谐振动的合成轨迹')],
    # 图 9-22 槽为余弦曲线错锚 → 重绘两种特例
    'pages_0_50_7115319bd6b35ca94262f5f64f2e309eda70ea78f06bd1d91a06ecc68d506f25.png':
        [_fig('fig9_22_redraw.png', '图 9-22 N 个矢量合成的两种特例：(a) Δφ = 2kπ 加强；(b) NΔφ = 2k′π 闭合为零')],
    # 图 9-23 五槽全错锚 → 首槽换重绘拍三分图
    'pages_0_50_4962daa05c10d0fa68a5ad1326ea9126534c1fa0bd13f1847852edf8abd0c938.png':
        [_fig('fig9_23_redraw.png', '图 9-23 拍：(a)(b) 两个分振动的 x-t 曲线；(c) 合振动及其包络')],
    # 图 9-24 槽为拍曲线错锚 → 重绘旋转矢量解释
    'pages_0_50_020a2726e969355351cc2d60dab48133f721dcaff3f34556afc6db615e97dc66.png':
        [_fig('fig9_24_redraw.png', '图 9-24 两个同方向不同频率简谐振动的旋转矢量合成')],
    # 图 9-25/9-26/9-27 原图含英文标注或内容不符 → 重绘
    'pages_0_50_03a4d885d27bff07b80b05b5f4586f82fb9ea1eabadd957080dcf6a452669781.png':
        [_fig('fig9_25_redraw.png', '图 9-25 阻尼振动的位移-时间曲线（φ = 0）')],
    'pages_0_50_929c7a102882353f8bbeac70cd696982ae2b38407a088bbbbf5a8709862123ff.png':
        [_fig('fig9_26_redraw.png', '图 9-26 三种阻尼的比较（a 欠阻尼；b 过阻尼；c 临界阻尼）')],
    'pages_0_50_f3924cd9bc936d5d9b376348da906948a5cdf8db67db533275e5e04426179ce2.png':
        [_fig('fig9_27_redraw.png', '图 9-27 不同阻尼下的共振曲线（A 随驱动力角频率 ω_p 的变化）')],
    # 图 9-28 原槽为带英文题注的 LC 图 → 第三轮目检改换 archive 教材原图（四阶段 LC 振荡）
    'pages_0_50_0c28ef13e768e0fbb47c8197f7070ba7058eb855d3facacc488dcab22afb79c3.png':
        [_fig('fig9_28_original.png', '图 9-28 LC 电磁振荡电路：(a)~(d) 电荷、电场、磁场、电流的周期性转换'
              '（archive 教材原图扫描件；第三轮目检撤下 tex 重绘）')],
    # 图 9-29 槽（干净 LC 图已挪去 9-28）→ 重绘四相位能量转化
    'pages_0_50_eadb48fae58785cd36bb49a311b4b61473bcffd2ab3de8d15fd82350a9c6f3b3.png':
        [_fig('fig9_29_redraw.png', '图 9-29 无阻尼自由电磁振荡：电场能与磁场能的相互转化')],
    # 图 9-32 三槽为无法对应的简易曲线 → 首槽换数值积分重绘
    'pages_0_50_6c4d6e0a6496ac8b9f6b1518be534c77273901e585fe879e4c9b3979a5f13765.png':
        [_fig('fig9_32_redraw.png', '图 9-32 起始能量不同导致大角度摆的三种不同运动')],
    # 图 9-34 原图为三个嵌套椭圆、无分界线，与正文 (a)(b)(c) 描述不符 → 重绘摆相图
    'pages_0_50_dd531ea6e05a50303413c4762f24a9172c596af4be0b5a02d1bbd0d7ca5991d4.png':
        [_fig('fig9_34_redraw.png', '图 9-34 不同初始条件的相轨迹（a 振动；b 分界线；c 转动）')],
    # 图 9-35 原图带英文题注且内容存疑 → 用受迫阻尼摆数值积分重绘混沌轨道
    'pages_0_50_c9d3d1160c01bafbbfbe290aff4e300457d9d4e988fcc3d5e8e2afe7820cebd3.png':
        [_fig('fig9_35_redraw.png', '图 9-35 相平面上的混沌轨道（受迫阻尼摆数值解的一小段）')],
}

# 图件后移（目检后登记，只能向后移：目标必须在后出现）
FIG_MOVE_AFTER = {}
EXTRA_FIG_AFTER = {}
TEXT_DROP_RES = [
    r'^\([a-z]\)$',
    # 页边栏资源/照片题注（资源未提取，孤儿题注整段删除）
    r'^视频：从双簧管的吹奏看拍现象$',
    r'^1940年11月7日美国Tacoma海峡大桥因共振而坍塌$',
    # 图 9-25 题注被两图夹断的后半截
    r'^位移-时间曲线\(φ=0\)$',
    # 图 9-22 区域的孤儿文字
    r'^图9-22$',
]
TEXT_FIX_PAIRS = [
]

def audit_figures(blocks):
    out = []
    moved = {}
    for b in blocks:
        if b['type'] == 'figure':
            nm = Path(b.get('src', '')).name
            if nm in FIG_REMOVE:
                print('  [插图审查] 撤下残缺/存疑图：%s' % nm[:24], file=sys.stderr)
                continue
            if nm in FIG_CAPTIONS:
                b['caption'] = FIG_CAPTIONS[nm]
            if nm in FIG_MOVE_AFTER:
                moved[nm] = b
                print('  [插图审查] 图件后移：%s' % nm[:24], file=sys.stderr)
                continue
            if nm in FIG_REPLACE:
                print('  [插图审查] 图槽替换：%s → 正确图件' % nm[:24], file=sys.stderr)
                out.extend(FIG_REPLACE[nm])
                continue
        if b['type'] == 'text':
            for old, new in TEXT_FIX_PAIRS:
                if old in b.get('html', ''):
                    b['html'] = b['html'].replace(old, new)
        out.append(b)
        if b['type'] == 'figure':
            nm0 = Path(b.get('src', '')).name
            for mnm, target in FIG_MOVE_AFTER.items():
                if nm0 == target and mnm in moved:
                    out.append(moved.pop(mnm))
                    print('  [插图审查] 图件落位：%s 移至 %s 之后' % (mnm[:24], target[:24]), file=sys.stderr)
            if nm0 in EXTRA_FIG_AFTER:
                extra = EXTRA_FIG_AFTER[nm0]
                if not isinstance(extra, list):
                    extra = [extra]
                out.extend(extra)
                for eb in extra:
                    print('  [插图审查] 插入补绘图：%s' % eb['src'], file=sys.stderr)
    for mnm in moved:
        out.append(moved[mnm])
        print('  [插图审查] 警告：后移图件未找到目标，追加到末尾 %s' % mnm[:24], file=sys.stderr)

    final = []
    prev_figure = False
    for b in out:
        if b['type'] == 'text':
            m = re.match(r'^<p>(.*)</p>$', b.get('html', ''), re.S)
            if m:
                t = m.group(1).strip()
                if any(re.match(r, t) for r in TEXT_DROP_RES):
                    print('  [插图审查] 删除孤立题注/资源栏段落：%s' % t[:30], file=sys.stderr)
                    continue
                # 紧随 figure 的短题注段 → 删除（题注由 FIG_CAPTIONS 统一展示）
                if prev_figure and re.match(r'^(\([a-z]\)\s*)?图\s*\d+-\d+', t) and len(t) < 40:
                    print('  [插图审查] 题注并入 figure 卡片：%s' % t[:30], file=sys.stderr)
                    continue
        final.append(b)
        prev_figure = (b['type'] == 'figure')
    return final

copied_figs = set()

# ============================================================
# （本章表 5-1 由 md 原生表格积木提取，无需补全）
# ============================================================
# ============================================================
# 人工精选区：导览 / 苏格拉底话题 / 作业
# ============================================================
INTRO = {
    'type': 'intro',
    'summary': '本章是振动与波动全篇的基座：从弹簧振子出发建立简谐振动的判据 a = −ω²x 与运动方程 '
               'x = Acos(ωt+φ)，弄清振幅、周期（频率）与相位三个特征量，其中相位概念尤为重要；'
               '随后引入旋转矢量这一形象工具；再讨论单摆与复摆、简谐振动的能量；'
               '进而研究简谐振动的合成（同方向同频率、相互垂直、不同频率的拍）；'
               '最后讨论阻尼振动、受迫振动与共振，并介绍 LC 电磁振荡与非线性系统初步。'
               '相位与旋转矢量是本章也是后续波动、光学（光程差、干涉）的关键工具。',
    'prerequisites': ['第 1 章圆周运动（角速度、向心加速度）', '第 2 章牛顿第二定律与受力分析',
                      '第 3 章机械能守恒', '第 4 章转动定律 M = Jα（复摆用）', '三角函数求导与二阶微分方程常识'],
    'objectives': ['掌握简谐振动的特征方程与运动方程，会由初始条件定 A 和 φ',
                   '理解相位的物理意义，熟练使用旋转矢量法', '掌握单摆、复摆的周期公式及其适用条件',
                   '掌握简谐振动的能量特征（E = ½kA²，动能势能相互转化）',
                   '掌握同方向同频率振动的合成，了解垂直合成与拍现象、会算拍频',
                   '理解阻尼振动、受迫振动与共振，掌握共振条件 ω_r = √(ω₀²−2δ²)',
                   '了解 LC 电磁振荡与机械振动的类比、非线性系统与混沌的初步概念']
}

SOCRATIC = {
    'type': 'socratic',
    'chapter': '9 振动',
    'sessions': [
        {'label': '第 1 次课讨论（9-1 ～ 9-2 简谐振动·旋转矢量）',
         'topics': [
            {'title': '把单摆拉开的角度 φ，就是振动的「初相」吗？（教材问题 9-8）',
             'question': '把单摆从平衡位置拉开，使悬线与竖直方向成一小角度 φ，放手任其摆动。'
                         '若从放手时计时，这个 φ 是振动的初相吗？单摆摆动的角速度是振动的角频率吗？'
                         '追问：初相的定义是什么（t=0 时的相位）？放手时摆球在最大角位移处、角速度为零，'
                         '对应的运动方程 θ = θ₀cos(ωt+φ₀) 中 φ₀ 应取多少？'
                         '摆球来回摆动的角速度 dθ/dt 随时间变化，而 ω 是常量——两个「角速度」差在哪？'
                         '符号撞车（同一个 φ 既是几何角度又是相位符号）是不是你混淆的根源？'}
         ]},
        {'label': '第 2 次课讨论（9-3 ～ 9-5 单摆复摆·能量·振动的合成）',
         'topics': [
            {'title': '弹簧剪成两半，每半根的 k 还是 k 吗？（教材问题 9-4）',
             'question': '弹簧的弹性系数 k 是只由材料决定的「材料常量」吗？若把一根弹簧均分为两段，'
                         '每段的弹性系数还是 k 吗？把同一物体分别挂在分割前、后的弹簧下，两个振子的频率一样吗？'
                         '追问：同样拉力 F 下，半根弹簧的伸长量是整根的几分之几（每匝的变形不变、匝数减半）？'
                         '由此 k′ = F/x′ 是 k 的几倍？再由 ν = (1/2π)√(k/m) 推频率关系。'
                         '这说明 k 与哪些因素有关——材料、匝数、粗细，还是「整根弹簧」这个整体？'}
         ]},
        {'label': '第 3 次课讨论（9-6 ～ 9-8 阻尼·受迫振动·共振·电磁振荡）',
         'topics': [
            {'title': '两种「简谐振动」真的一样吗？（教材问题 9-16）',
             'question': '弹簧振子的无阻尼自由振动是简谐振动；同一弹簧在简谐驱动力作用下的稳态受迫振动'
                         '也是简谐振动。这两种简谐振动有什么不同？'
                         '追问：两者的角频率各由谁决定（√(k/m) 还是驱动力 ω_p）？'
                         '振幅各由谁决定（初始条件还是式(9-36)）？能量从何而来、是否守恒？'
                         '暂态项消失后，系统还「记得」自己的固有频率吗——共振峰为什么偏偏出现在 ω₀ 附近？'}
         ]},
    ]
}

HOMEWORK = {
    'type': 'homework',
    'title': '本章作业',
    'allowRetry': 2,
    'showAnswerAfter': True,
    'batches': [
        {'title': '第 1 次作业（9-1 ～ 9-2 简谐振动·旋转矢量）',
         'dueDate': '2026-12-11T23:59:59+08:00',
         'items': [
            {'type': 'choice',
             'question': '［教材习题 9-4］一质点作简谐振动，周期为 T。质点由平衡位置向 x 轴正方向运动，'
                         '从 1/2 最大位移处运动到最大位移处这段路程所需要的时间为（　）',
             'options': ['T/12', 'T/8', 'T/6', 'T/4'],
             'answer': 2,
             'explanation': '选 C。用旋转矢量：平衡位置（向 +x）对应相位 −π/2；x = A/2 处相位 −π/3；'
                            '最大位移处相位 0。从 A/2 到 A，相位变化 π/3，时间 t = (π/3)/(2π)·T = T/6。'
                            '（下册有习题答案，本题为教材原题）'},
            {'type': 'fill',
             'question': '［教材习题 9-8(1)］简谐振动方程为 x = 0.10cos(20πt + π/4)（x 以 m 计，t 以 s 计）。'
                         '其振幅为 ______ m，频率为 ______ Hz，初相为 ______ π（填系数，如 0.25）。',
             'blanks': [{'answer': '0.10', 'tolerance': 0.005},
                        {'answer': '10', 'tolerance': 0.2},
                        {'answer': '0.25', 'tolerance': 0.01}],
             'explanation': '对照标准式 x = Acos(ωt+φ)：A = 0.10 m，ω = 20π rad/s → ν = ω/2π = 10 Hz '
                            '（T = 0.10 s），φ = π/4。'},
            {'type': 'calculation',
             'question': '［教材习题 9-22］为测月球表面重力加速度，宇航员把地球上的「秒摆」（周期 2.00 s）'
                         '拿到月球，测得周期为 4.90 s。求月球表面的重力加速度（单位 m/s²，保留 2 位小数；'
                         '地球 g = 9.80 m/s²）。',
             'answer': 1.63, 'unit': 'm/s²', 'tolerance': 0.03,
             'solution': '单摆 T = 2π√(l/g)，同一摆 l 不变，故 g ∝ 1/T²。'
                         'g_月 = g·(T_地/T_月)² = 9.80×(2.00/4.90)² = 9.80×0.1665 ≈ 1.63 m/s²。'},
            {'type': 'qa',
             'question': '［教材问题 9-3］一质量未知的物体挂在一弹性系数未知的弹簧上，只要测得此物体所引起'
                         '弹簧的静平衡伸长量，就可以知道此振动系统的周期。试讨论其原因，并阐述其中科学方法的意义。',
             'rubric': '写出静平衡条件 mg = kl（3 分）；代入 T = 2π√(m/k) 得 T = 2π√(l/g)，'
                       'm、k 同时消去（4 分）；指出方法意义：用静力学测量替代动力学测量、'
                       '未知参量整体消去的化归思想（3 分）',
             'reference': '静平衡时 mg = kl，即 m/k = l/g。代入弹簧振子周期公式得 '
                          'T = 2π√(m/k) = 2π√(l/g)：只需测出静伸长 l，周期即定，m 与 k 两个未知量同时消去。'
                          '方法意义：① 把「测周期」转化为「测长度」——静态测量比动态计时简便精确；'
                          '② 体现化归思想与参量整体消去：不必分别知道 m 和 k，只需其比值对应的可测静量。'
                          '这一思想在传感器设计（如用静变形标定动态特性）中广泛应用。',
             'maxScore': 10},
         ]},
        {'title': '第 2 次作业（9-3 ～ 9-5 单摆复摆·能量·振动的合成）',
         'dueDate': '2026-12-18T23:59:59+08:00',
         'items': [
            {'type': 'choice',
             'question': '［教材习题 9-5］当质点以频率 ν 作简谐振动时，它的动能的变化频率为（　）',
             'options': ['ν/2', 'ν', '2ν', '4ν'],
             'answer': 2,
             'explanation': '选 C。E_k = ½mω²A²sin²(ωt+φ) = ¼mω²A²[1−cos2(ωt+φ)]，'
                            '含 2ω 项，故动能变化频率为 2ν（一个振动周期内动能两次达到最大）。'},
            {'type': 'fill',
             'question': '［教材习题 9-30(1)］质量 m = 10 g 的小球与轻弹簧组成振动系统，'
                         '按 x = 0.5cos(8πt + π/3)（x 以 cm 计，t 以 s 计）作自由振动。'
                         '其角频率为 ______ π rad/s，周期为 ______ s，振幅为 ______ cm。',
             'blanks': [{'answer': '8', 'tolerance': 0.1},
                        {'answer': '0.25', 'tolerance': 0.01},
                        {'answer': '0.5', 'tolerance': 0.02}],
             'explanation': '对照标准式：ω = 8π rad/s，T = 2π/ω = 0.25 s，A = 0.5 cm，初相 φ = π/3。'},
            {'type': 'calculation',
             'question': '［教材习题 9-31(1)］两个同方向同频率简谐振动 x₁ = 0.05cos(10t + 0.75π)、'
                         'x₂ = 0.06cos(10t + 0.25π)（SI 制）。求合振动的振幅（单位 m，保留 3 位小数）。',
             'answer': 0.078, 'unit': 'm', 'tolerance': 0.002,
             'solution': '相位差 Δφ = 0.75π − 0.25π = 0.5π，cosΔφ = 0。'
                         'A = √(A₁²+A₂²) = √(0.05²+0.06²) = √0.0061 ≈ 0.0781 m。'
                         '（初相 tanφ = (A₁sinφ₁+A₂sinφ₂)/(A₁cosφ₁+A₂cosφ₂) = 11.0，φ ≈ 84.8°。）'},
            {'type': 'qa',
             'question': '［教材问题 9-14］怎样利用拍音来测定一音叉的频率？',
             'rubric': '说明用已知频率 ν₀ 的标准音叉与待测音叉同时发声（3 分）；'
                       '数出拍频 ν_拍 = |ν − ν₀|（3 分）；判断高低的方法：在待测音叉上加小质量，'
                       '拍频减小则 ν > ν₀，反之 ν < ν₀（4 分）',
             'reference': '将待测音叉与频率已知（ν₀）的标准音叉同时敲响，耳朵听（或示波器测）拍音，'
                          '数出每秒强弱变化的次数即拍频 ν_拍 = |ν − ν₀|，于是 ν = ν₀ ± ν_拍。'
                          '为确定正负号：在待测音叉一端粘一小块橡皮泥（等效质量增大、频率降低），'
                          '若拍频变小，说明原来 ν > ν₀，取 ν = ν₀ + ν_拍；若拍频变大，则取 ν = ν₀ − ν_拍。',
             'maxScore': 10},
         ]},
        {'title': '第 3 次作业（9-6 ～ 9-8 阻尼·受迫振动·共振·电磁振荡）',
         'dueDate': '2026-12-25T23:59:59+08:00',
         'items': [
            {'type': 'choice',
             'question': '［概念辨析］关于受迫振动稳定后的状态，下列说法正确的是（　）',
             'options': ['振动频率等于系统的固有频率',
                         '振动频率等于驱动力的频率，与系统固有性质无关',
                         '振幅只由驱动力的力幅决定，与频率无关',
                         '驱动力频率越接近固有频率，振幅一定越小'],
             'answer': 1,
             'explanation': '选 B。稳态受迫振动 x = Acos(ω_p t + ψ)，频率即驱动力频率 ω_p（A 错、B 对）；'
                            '振幅 A = f/√((ω₀²−ω_p²)²+4δ²ω_p²) 与 ω_p 强相关（C 错）；'
                            'ω_p 接近共振频率 ω_r ≈ ω₀ 时振幅反而极大（D 错）。'},
            {'type': 'fill',
             'question': '［教材习题 9-32］频率 348 Hz 的标准音叉与一待测音叉合成，测得拍频为 3.0 Hz。'
                         '在待测音叉一端加上一小块物体后拍频减小，则待测音叉的固有频率为 ______ Hz（取整数）。',
             'blanks': [{'answer': '351', 'tolerance': 0.5}],
             'explanation': 'ν_x = 348±3。加小物体后 ν_x 降低：若 ν_x = 345 Hz，拍频将变为 >3 Hz（增大），'
                            '不合题意；故 ν_x = 348+3 = 351 Hz（降低后拍频 348→ν_x 差减小，符合）。'},
            {'type': 'calculation',
             'question': '［教材习题 9-37(2)］弹簧振子 m = 1.0 kg、k = 900 N/m，阻尼系数 δ = 10.0 s⁻¹，'
                         '加周期性外力 F = 100cos(30t)（SI 制）。若外力角频率可调，其值为多少时系统共振？'
                         '共振角频率为 ______ rad/s（保留 1 位小数）。',
             'answer': 26.5, 'unit': 'rad/s', 'tolerance': 0.3,
             'solution': 'ω₀ = √(k/m) = √900 = 30 rad/s。共振角频率 ω_r = √(ω₀²−2δ²) = √(900−200) '
                         '= √700 ≈ 26.5 rad/s。（共振振幅 A_r = f/(2δ√(ω₀²−δ²)) = 100/(20×√800) ≈ 0.177 m。）'},
            {'type': 'qa',
             'question': '［教材问题 9-18］无阻尼自由电磁振荡过程中，哪些量随时间作正弦（余弦）变化？'
                         '哪些量是常量？与弹簧振子简谐振动的对应关系是怎样的？',
             'rubric': '正弦变化量：q、i、W_e、W_m（4 分）；常量：Q₀、I₀、ω、总能量 W（3 分）；'
                       '对应关系 q↔x、i↔v、L↔m、1/C↔k、W_e↔E_p、W_m↔E_k（3 分）',
             'reference': '随时间正弦（余弦）变化的量：电荷 q = Q₀cos(ωt+φ)、电流 i = −I₀sin(ωt+φ)、'
                          '电场能 W_e = (Q₀²/2C)cos²(ωt+φ)、磁场能 W_m = (Q₀²/2C)sin²(ωt+φ)；'
                          '保持不变的量：电荷振幅 Q₀、电流振幅 I₀、角频率 ω = 1/√(LC)、总能量 W = Q₀²/2C。'
                          '与弹簧振子的对应：q↔x，i↔v，L↔m（惯性），1/C↔k（弹性），'
                          'W_e↔E_p，W_m↔E_k；电流相位超前电荷 π/2，正如速度超前位移 π/2。',
             'maxScore': 10},
         ]},
    ]
}

# ============================================================
# 配套视频（B 站 BV1eK4y1E7Cb 全 89 集，2026-08-22 经 ?p=40 选集列表复核：
# p=43「9.1 简谐振动 旋转矢量」45:54（覆盖 9-1～9-2）、
# p=44「9.2单摆和复摆 简谐运动」36:20（覆盖 9-3～9-4）、
# p=45「9.3简谐运动的合成」32:53（覆盖 9-5）。
# 该课程 9-6～9-8 无对应讲次（p46 起为第 10 章波动），故本章仅 3 讲。
# 编号说明：视频标题中的 9.x 是课程讲次编号，与教材小节号含义不同；
# 卡片标题不显示讲次编号，以教材小节号标注覆盖范围。
# ============================================================
BVID_MWW = 'BV1eK4y1E7Cb'

def video_block(page, part_title, covers, duration, session, extra_note=''):
    link = 'https://www.bilibili.com/video/%s?p=%d' % (BVID_MWW, page)
    return {'type': 'video', 'source': 'bilibili', 'bvid': BVID_MWW, 'page': page,
            'title': '📺 视频学习：' + part_title,
            'caption': ('东北大学《大学物理》MOOC 课堂录播（马文蔚《物理学》配套课程），%s 配套；'
                        '本讲对应教材 %s，时长 %s。%s'
                        '注意：视频标题里的 9.x 是该课程的讲次编号，与教材小节号含义不同，'
                        '请以本卡片标注的教材小节为准。'
                        '<a href="%s" target="_blank" rel="noopener">在 B 站打开本讲 ↗</a>'
                        '（嵌入加载失败、或想看弹幕与讲义时点此）'
                        ) % (session, covers, duration, extra_note, link)}

# 交互积木插入位置：before_section → 在该节标题积木之前插入（即上一节末尾）
INSERTS = {
    '9.3': [  # 9-2 结束后：视频 + 简谐振动实验室
        video_block(43, '简谐振动 旋转矢量', '9-1 简谐振动（振幅·周期·相位）～ 9-2 旋转矢量', '45:54', '第 1 次课'),
        {'type': 'simulation', 'simId': 'shm-lab',
         'title': '简谐振动实验室',
         'hint': '左侧旋转矢量与弹簧振子联动、右侧实时描出 x-t 图线。拖动 A、ω、φ 三个滑块，'
                 '体会「振幅定大小、角频率定快慢、初相定起点」；读数窗给出当前相位、位移、速度——'
                 '注意速度最大时位移为零、位移最大时速度为零（相位差 π/2）。'},
    ],
    '9.5': [  # 9-4 结束后
        video_block(44, '单摆和复摆 简谐运动', '9-3 单摆和复摆 ～ 9-4 简谐振动的能量', '36:20', '第 2 次课'),
    ],
    '9.6': [  # 9-5 结束后
        video_block(45, '简谐运动的合成', '9-5 简谐振动的合成（同方向·垂直·拍）', '32:53', '第 2 次课'),
    ],
}

TAIL_MEDIA = []
# ============================================================

def main():
    lines = preprocess(MD.read_text(encoding='utf-8').splitlines())
    blocks = parse(lines)
    blocks = audit_figures(blocks)

    out = []
    for b in blocks:
        if b['type'] == 'section' and b['number'] in INSERTS:
            out.extend(INSERTS[b['number']])
        out.append(b)
    out.extend(TAIL_MEDIA)
    HOMEWORK['socratic'] = SOCRATIC
    out.append(HOMEWORK)
    out.insert(0, INTRO)

    ASSET.mkdir(parents=True, exist_ok=True)
    nfig, missing = 0, []
    for b in out:
        if '_srcfile' in b:
            name = b['_srcfile']
            src = find_fig(name)
            if src:
                if not (ASSET / name).exists():
                    shutil.copy2(src, ASSET / name); nfig += 1
                copied_figs.add(name)
            else:
                missing.append(name)
            del b['_srcfile']
        elif b['type'] == 'figure':
            name = Path(b['src']).name
            src = find_fig(name)
            if src and not (ASSET / name).exists():
                shutil.copy2(src, ASSET / name); nfig += 1
    for name in sorted(copied_figs):
        src = find_fig(name)
        dst = ASSET / name
        if src and not dst.exists():
            shutil.copy2(src, dst); nfig += 1
    if missing:
        print('  [缺图] %s' % ', '.join(missing), file=sys.stderr)

    doc = {
        'id': 'ch09',
        'title': '振动',
        'subject': 'oscillation',
        'chapter': 9,
        'week': 'Week 9',
        'difficulty': '★★★☆☆（相位与旋转矢量是全新工具，但规律性强；是振动、波动与光学的公共基座）',
        'source': '马文蔚《物理学》第七版 第九章（OCR fixed 版转换 + 人工精选作业）',
        'blocks': out,
    }
    OUT.write_text(json.dumps(doc, ensure_ascii=False, indent=2), encoding='utf-8')

    from collections import Counter
    c = Counter(b['type'] for b in out)
    print('转换完成：%s' % OUT)
    print('积木统计：' + ', '.join('%s×%d' % (k, v) for k, v in sorted(c.items())))
    print('插图拷贝：%d 张 → %s' % (nfig, ASSET))
    sec = [b['number'] for b in out if b['type'] == 'section']
    print('小节：' + ' → '.join(sec))

if __name__ == '__main__':
    main()
