#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
md2blocks_ch06.py — 马文蔚《物理学》第 6 章 OCR(fixed 版) → 积木 JSON 转换器

输入：大学物理课本ocr工程/vol1/chapters/06_第六章_静电场中的导体与电介质_fixed.md
输出：data/chapters/ch06.json
另：拷贝全部引用插图到 assets/images/ch06/

与 md2blocks_ch15.py 同管线，本章差异（fixed 版结构干净）：
  - 全章 7 节（6-1 ~ 6-7），例题 8 道（6-1 例 / 6-3 例1 例2 / 6-4 例1~例4 / 6-5 例1 例2），
    例标记规范（**例** / **例1 平行平板电容器.**），解标记规范（**解**）
  - OCR 结构病害（很少）：
    ① 「## 6-7 静电的应用①」脚注圈码 → 去尾；
    ② 页边栏题注碎片两行：「检修人员身穿屏蔽服在 800 kV…」「双手抚摸范德格拉夫…」→ 删；
    ③ 「高斯面S」孤儿题注（图 6-16 图槽缺失的残迹）→ 删；
    ④ 图 6-11/6-12 题注跨行（题注行 + (a)(b)…说明行）→ 题注由 FIG_CAPTIONS 统一展示，
       OCR 原题注行整组删除；图 6-14/6-24/6-25/6-27 题注超 40 字符，audit 短题注规则
       拦不住 → preprocess 行级删除；
    ⑤ 表 6-1/6-2/6-3 已是 markdown 表，表题行为裸文本 → TABLE_CAPTIONS 加粗显式映射；
    ⑥ 四级标题 #### → h5（与 ch01~ch05 惯例一致）
  - 图 6-16（同轴圆柱导体 + 电介质 + 柱形高斯面）OCR 未提取，但 6-3 例2、6-4 例2、
    6-5 例2 三处引用 → 程序化补绘，EXAMPLE_PROB_PREPEND 挂入 6-3 例2 题首
"""
import json, re, shutil, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MD = ROOT / "大学物理课本ocr工程/vol1/chapters/06_第六章_静电场中的导体与电介质_fixed.md"
FIGDIRS = [MD.parent / "figures", MD.parent / "images"]
OUT = ROOT / "data/chapters/ch06.json"
ASSET = ROOT / "assets/images/ch06"

# ============================================================
# OCR 数学清洗
# ============================================================
def clean_math(m: str) -> str:
    s = m
    s = s.replace('\\textcircled{1}', '').replace('\\textcircled{2}', '')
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

SUSPECT_TOKENS = ('\\rlap', '\\sharp', '\\mapsto', '\\mathbb', '\\mathfrak', '\\nmid',
                  '\\nearrow', '\\boxtimes', '\\Join', '\\phantom')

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

EXAMPLE_STOP = {}

# ============================================================
# 预处理：OCR 行级结构修复（解析前执行，全部按内容确定性匹配）
# ============================================================
HEADING_FIX = {
    '## 6-7 静电的应用①': '## 6-7 静电的应用',
}
TABLE_CAPTIONS = {
    '表6-1 几种分子的电偶极矩': '**表 6-1 几种分子的电偶极矩**',
    '表6-2 一些常见电介质的相对电容率和击穿场强(室温)': '**表 6-2 一些常见电介质的相对电容率和击穿场强（室温）**',
    '表6-3': '**表 6-3 RC 电路充电时 q/q₀ 与 I/I₀ 的几个数值**',
}

def preprocess(lines):
    out = list(lines)

    # ① 标题/表题修复（长度不变）
    out = [HEADING_FIX.get(ln.strip(), ln) for ln in out]
    out = [TABLE_CAPTIONS.get(ln.strip(), ln) for ln in out]

    # ③ 6-3 例2 题面以「图6-16所示…」开头，会被例题内题注清理正则误删 → 改写开头
    out = [('**例2** 如教材图 6-16 所示，由半径为' + ln.split('图6-16所示由半径为', 1)[1]
            if ln.strip().startswith('**例2** 图6-16所示由半径为') else ln) for ln in out]

    # ② 页边栏碎片 / 孤儿题注 / 超长题注行删除（行级，题注由 FIG_CAPTIONS 统一展示）
    DROP_PREFIX = (
        '检修人员身穿屏蔽服',                       # 页边栏照片题注（无图槽）
        '双手抚摸范德格拉夫',                       # 页边栏照片题注（无图槽）
        '高斯面S',                                  # 图 6-16 孤儿题注（图槽缺失）
        '图6-11 无极分子介质的极化',                # 跨行题注第一行
        '(a)$E=0$时，正负电荷中心重合',             # 图 6-11 题注续行
        '图6-12 有极分子介质的极化',
        '(a)$E=0$时，有极分子的无序排列',
        '(c)在外电场中，有极分子趋于沿外电场方向排列',
        '图6-14 电介质中的电场强度',                # 题注超 40 字符，audit 短题注规则拦不住
        '图 6-24 $C_1$ 和 $C_2$ 两个电容器并联',
        '图 6-25 两个电容器 $C_1$ 和 $C_2$ 串联',
        '图 6-27 把 $+\\mathrm{d}q$ 电荷从带负电极板',
    )
    keep = []
    for ln in out:
        st = ln.strip()
        if any(st.startswith(p) for p in DROP_PREFIX):
            print('  [预处理] 删除页边栏/碎片行：%s' % st[:26], file=sys.stderr)
            continue
        keep.append(ln)
    out = keep

    flat = []
    for ln in out:
        flat.extend(ln.split('\n'))
    return flat

# 例题内孤儿段：子图标记 + 独立题注行
EXAMPLE_DROP_RES = [r'^\([a-z0-9]\)$', r'^图\s*6-\d+']

def _ex_img(name, cap, w='60%'):
    return ['<img src="assets/images/ch06/%s" style="max-width:%s">' % (name, w),
            '<div class="figcap">%s</div>' % cap]

EXAMPLE_IMG_PREPEND = {
    # 图 6-18 图槽为「例2」图标垃圾图：撤下原图，题首补挂重绘的平板电容器
    'pages_200_250_7b0c6bc4ab2e8fb40cc559e0200f40f69f9fe7cd5f5b8593b72049249ae444d7.jpg':
        _ex_img('fig6_18_redraw.png',
                '图 6-18 平行平板电容器：极板 A、B 面积 S、间距 d，间充 ε_r 电介质'
                '（原图槽为无关图标，按教材重绘）', '50%'),
    # 图 6-28 图槽错放成平板电容器能量密度推导图：撤下原图，补挂重绘的球形电容器
    'pages_250_300_13de41393cc381c6a830e8b22f8f8e7cc0ea924d6a8598179222c19b9af4ee79.png':
        _ex_img('fig6_28_redraw.png',
                '图 6-28 球形电容器：内、外半径 R₁、R₂，带电 ±Q，球壳间充电介质 ε'
                '（原图槽内容与本例题不符，按教材重绘）', '45%'),
}
EXAMPLE_IMG_CAPTION = {
    'pages_200_250_e1c4394751143e3006c82f46715d597501a0eb9116f2c039d8850c8a6d470c6a.png':
        '图 6-8 例 1 题图（同心金属球与金属球壳）',
    'pages_200_250_29a34fd100ecc86d06632070e60da0d67eb99bb4c250f072ee6132cb1781e856.jpg':
        '图 6-19 示波管（偏转电极可视为平行平板空气电容器）',
    'pages_200_250_e6397a63cc6102b4618e8d71942782982cacaf5e0e2e28ad9c39e9d906515b65.jpg':
        '图 6-20 同轴电缆',
    'pages_200_250_b761bb1f1d0f34eb20c462d8fe9b9328c280dfc91dc4d3305be6eda5ca33069e.png':
        '图 6-21 球形电容器',
    'pages_200_250_1d40b245d81a3b76c118603a4c62ec14d3c7ca769dc49f5c615c5022214cba2b.jpg':
        '图 6-22 辉光球',
    'pages_250_300_062eafdd9502c39ce78bedf182c6d8b177c257d5aeaf8de297371c41661fc891.png':
        '图 6-23 例 4 题图（两平行长直导线）',
}
# 撤下例内垃圾图槽（原图内容与本例题无关）
EXAMPLE_IMG_DROP = {
    'pages_200_250_7b0c6bc4ab2e8fb40cc559e0200f40f69f9fe7cd5f5b8593b72049249ae444d7.jpg',
    'pages_250_300_13de41393cc381c6a830e8b22f8f8e7cc0ea924d6a8598179222c19b9af4ee79.png',
}
EXAMPLE_IMG_DROP_IN_SOL = set()
# 图 6-16（同轴圆柱导体 + 电介质 + 柱形高斯面）OCR 正文图槽缺失，真实扫描图被错锚到
# 图 6-17(b)(c) 槽位 → 移回 6-3 例2 题首（6-4 例2、6-5 例2 亦引用此图）
EXAMPLE_PROB_PREPEND = {
    '6.3:2': _ex_img('pages_200_250_b59e4b8ae377cf6c0c926ea05136871962d85c5ba8187971af3af7e7abb5f833.png',
                     '图 6-16 同轴圆柱形电容器：内圆柱 R₁、外圆筒 R₂，间充 ε_r 电介质'
                     '（原被错锚至图 6-17 图槽，已归位）', '40%')
           + _ex_img('pages_200_250_5b4c335c9025b290e205479ecac37c3539a90d8dc70a52e3d1345863b441fc01.png',
                     '图 6-16 截面图：柱形高斯面 S（半径 r、长 l）'
                     '（原被错锚至图 6-17 图槽，已归位）', '40%'),
}

def parse_example(lines, i, blocks, cur_section, num, first_line=''):
    prob_parts, sol_parts, in_sol = [], [], False
    if first_line:
        prob_parts.append(first_line)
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
            if not in_sol and re.match(r'^解(?=[\s（(由在我把电从证])', st):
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
                    out.append('<img src="assets/images/ch06/%s" style="max-width:60%%">' % name)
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
    cur_section = '6.0'
    pending_table_caption = None

    def flush_para(buf):
        nonlocal pending_table_caption
        if not buf:
            return
        text = ' '.join(x.strip() for x in buf if x.strip())
        if not text:
            return
        mb = re.match(r'^\*\*(表\s*6-\d+[^*]*)\*\*$', text)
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
        # 「**例1 平行平板电容器.** 如图…」带题名变体：题名加粗保留在题首
        mex2 = re.match(r'^\*\*例(\d+)\s*([^*]+?)\.\*\*\s*(.*)$', st)
        if mex2:
            fl = ('**%s**　%s' % (mex2.group(2).strip(), mex2.group(3).strip())).strip()
            i = parse_example(md_lines, i + 1, blocks, cur_section, mex2.group(1), fl)
            continue
        mex3 = re.match(r'^##\s*例(\d*)\s*(.*)$', st)
        if mex3:
            i = parse_example(md_lines, i + 1, blocks, cur_section, mex3.group(1), mex3.group(2).strip())
            continue

        # ---- 节标题：## 6-1 … ## 6-7 ----
        msec = re.match(r'^##\s+(\*?)6-(\d+)[\s　]*(\S.*)$', st)
        if msec:
            star, snum, stitle = msec.group(1), msec.group(2), msec.group(3).strip()
            cur_section = '6.' + snum
            blocks.append({'type': 'section', 'number': cur_section,
                           'title': ('＊' if star else '') + stitle})
            i += 1
            continue

        if st.startswith('## '):
            h = st[3:].strip()
            if h.startswith('第六章'):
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
                           'src': 'assets/images/ch06/%s' % name,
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
    'pages_200_250_563ad1291615128125cb3d3e1d968ce4e0cc49c5d433069f2a2b1ff37071e212.png':
        '图 6-1 带电导体的电荷分布在导体表面上',
    'pages_200_250_8d6200a8a8003e426bbbcae586734a716c1390030b5ba92c11a9c801bb2c9b2b.png':
        '图 6-2 带电空腔导体的电荷只分布在导体的外表面上',
    'pages_200_250_c96f4b69e12ecd090545fbb5b18a80329e16de696b9e0779c9dc2506e2f3fcf5.png':
        '图 6-3 带电导体表面外的电场（扁圆柱形高斯面）',
    'pages_200_250_6a13cbd8a74f68c515821c4389f253a8022355687b61b8bb933e7f3312f6f12b.png':
        '图 6-4 带电导体表面曲率半径较小处附近的电场要强些',
    'pages_200_250_3f2bde5dd8ae02539ab31c31f4a9db38bb5d68fdc9d25c86372ffb223136f27d.jpg':
        '图 6-5 带电导体尖端附近的电场最强',
    'pages_200_250_b6a6c8aba6937b13c74d9ddc2b34a895f4764637ead468aafaeec58c76c47a86.png':
        '图 6-6 用空腔导体屏蔽外电场',
    'pages_200_250_9e688da4fb216cbe11708389ce2e815cdc32d4e2ffbdbc1a3eadac676b7e9376.png':
        '图 6-7 接地空腔导体屏蔽内电场',
    'pages_200_250_e1c4394751143e3006c82f46715d597501a0eb9116f2c039d8850c8a6d470c6a.png':
        '图 6-8 例 1 题图（同心金属球与球壳）',
    'pages_200_250_1c102cceb9be0fddca96331efc9ba54391f5d82e16317ce83be097477a3dc2d2.png':
        '图 6-9 甲烷分子正、负电荷中心重合（无极分子）',
    'pages_200_250_26dd23175fefcc44f76b2d7f13fec9c2a847de84dc1137ecede722fde3a040bd.png':
        '图 6-10 水分子正、负电荷中心不重合，相当于一个电偶极子（有极分子）',
    'pages_200_250_858342f535908a6b12687ae6b4c0714ce378bb2164f693b8926e0e99531107fc.png':
        '图 6-11(b)(c) 无外场时分子电偶极矩无序（Σp = 0）；外场中无极分子产生诱导电偶极矩（Σp ≠ 0）',
    'pages_200_250_f8644c073a5bc13beea411fc5910688aef9cc434307b8e0d12f767850c4bd0cd.png':
        '图 6-11(d) 无极分子介质表面出现极化电荷',
    'pages_200_250_d62bb58499618582beb7df207cef5b03cdca1438785757f06ee3f5eebb7e69f2.png':
        '图 6-11(e) 电介质垂直于电场的两个表面上分别出现 ∓σ′ 极化电荷（E 自上而下）',
    'pages_200_250_9ce2a0590a1b93264bb5c92e67a193b21a05506acc722dd1ff07040e58cf9ca1.png':
        '图 6-11(c) 正、负电荷中心相对位移 r₀，分子成为电偶极子',
    'pages_200_250_737ab7ebe00177236be38348bf80e8f2cc557fbefa405cd0c76098c8f1a8fc31.png':
        '图 6-12(a) E = 0 时，有极分子的电偶极矩无序排列',
    'pages_200_250_d3b6915cd1d9f6a8cdf32108148ddfb27123bd3eba6c31625b7977f0258db03f.png':
        '图 6-12(b) 在外电场中，有极分子受到力矩作用',
    'pages_200_250_962b56c7a8087bdb6e7cb96449fda18601f209d1e22eea276ffbfdf99b232eba.png':
        '图 6-12(c) 在外电场中，有极分子趋于沿外电场方向排列',
    'pages_200_250_13d28b995b8dd23d03316886e79237a4e4d3b973756f800b85ee2820892eb09d.png':
        '图 6-12(d) 电介质表面出现极化电荷',
    'pages_200_250_502bc2acbf9051743be040c5686d4f9788b9a35d26431bb7e9d826619ad0e2ba.png':
        '图 6-13 电极化强度与极化电荷面密度的关系',
    'pages_200_250_ce5dd97b12c4944ae6dcb5b3601c52e761fdbceb0fcae3f06fcf7d4bf88955e0.png':
        '图 6-14 电介质中的电场强度 E 是自由电荷电场 E₀ 与极化电荷电场 E′ 的叠加',
    'pages_200_250_b0442456bf980fab1e7f100a8024c098676baea14e6c67fdaaed025994ed4990.png':
        '图 6-15 有电介质时的高斯定理',
    'pages_200_250_bb0938ae06938c758808a9fd1904838bfafaec613e21f87fd636785808933f03.png':
        '图 6-17(a) 两个带有等值异号电荷的导体',
    'pages_200_250_b59e4b8ae377cf6c0c926ea05136871962d85c5ba8187971af3af7e7abb5f833.png':
        '图 6-17(b) 两个带有等值异号电荷的导体',
    'pages_200_250_5b4c335c9025b290e205479ecac37c3539a90d8dc70a52e3d1345863b441fc01.png':
        '图 6-17(c) 两个带有等值异号电荷的导体',
    'pages_200_250_d34eae9f7dd204e632d9aac8dbfd618e661b7fe49e6508f7f4cba114ca502d59.png':
        '图 6-17(d) 两个带有等值异号电荷的导体',
    'pages_200_250_40a199942894a930133a4f52ea465f6aba633d1033ee1471f1a01dde7772561f.png':
        '图 6-17 两个带有等值异号电荷的导体',
    'pages_200_250_7b0c6bc4ab2e8fb40cc559e0200f40f69f9fe7cd5f5b8593b72049249ae444d7.jpg':
        '图 6-18 平行平板电容器（例 1 题图）',
    'pages_200_250_29a34fd100ecc86d06632070e60da0d67eb99bb4c250f072ee6132cb1781e856.jpg':
        '图 6-19 示波管（偏转电极可视为平行平板空气电容器）',
    'pages_200_250_e6397a63cc6102b4618e8d71942782982cacaf5e0e2e28ad9c39e9d906515b65.jpg':
        '图 6-20 同轴电缆',
    'pages_200_250_b761bb1f1d0f34eb20c462d8fe9b9328c280dfc91dc4d3305be6eda5ca33069e.png':
        '图 6-21 球形电容器',
    'pages_200_250_1d40b245d81a3b76c118603a4c62ec14d3c7ca769dc49f5c615c5022214cba2b.jpg':
        '图 6-22 辉光球',
    'pages_250_300_062eafdd9502c39ce78bedf182c6d8b177c257d5aeaf8de297371c41661fc891.png':
        '图 6-23 例 4 题图（两平行长直导线）',
    'pages_250_300_86dc85981b9e51aa1dd1044c857b65aa5295f19dfd91e2d2c018278735b18857.png':
        '图 6-24 C₁ 和 C₂ 两个电容器并联，C 为它们的等效电容',
    'pages_250_300_26eb33808fb997df5c1ee882d45545e1c3f7450573ce07aee47c2edf25601ea4.png':
        '图 6-25 两个电容器 C₁ 和 C₂ 串联，C 为它们的等效电容',
    'pages_250_300_41fa42d1e82122ccd204f1442e3ec4ee7725401c4c81931025c1b40aea06e5af.jpg':
        '图 6-26 平板电脑触摸屏',
    'pages_250_300_55b90b422701bb58416d6c6ec952838eae34d07fe250e5da318a9ceb5aa0edd5.png':
        '图 6-27 把 +dq 电荷从带负电极板移到带正电极板，外力做的功为 dW = u·dq',
    'pages_250_300_13de41393cc381c6a830e8b22f8f8e7cc0ea924d6a8598179222c19b9af4ee79.png':
        '图 6-28 例 1 题图（球形电容器贮存能量）',
    'pages_250_300_959e98cebc6eeacdff377cedb7c19571cb7dbac9bcc5d4e6240957f5dbe7c0b5.png':
        '图 6-29 电容器的充电',
    'pages_250_300_6edb22577063fb2d263c9fc9fa1e8584bfe99eecc4e7b33361a310df5a500452.png':
        '图 6-29 电容器的充电（原 OCR 锚定在 6-30(a) 槽位，实为充电电路图）',
    'pages_250_300_38bf44b091400cab48265bc147f797eaf45240b5954a2d8a93618b3e2ce62d42.png':
        '图 6-30(a) 充电时电容器上的电荷随时间的变化',
    'pages_250_300_1c361e9ad2b1245828c3c5582877e7e0bc3a576f2e18d0b5518c3be07117892d.png':
        '图 6-31 电容器的放电',
    'pages_250_300_e2d426667059e4ce934c96030fe886c348209ad3146e8e26bc60429e654ad775.png':
        '图 6-31 电容器的放电（原 OCR 锚定在 6-32(a) 槽位，实为放电电路图）',
    'pages_250_300_c5cf676f7ba681f3411259fa8d81c7e77752881e6955ccad76b92b81158934b5.png':
        '图 6-32(b) 放电时电路中的电流随时间的变化',
    'pages_250_300_1bb726a6e971582283081771debe7d66ab924e09892e54678f853d5bb730ef6a.png':
        '图 6-33 范德格拉夫静电起电机原理图',
    'pages_250_300_0f6cef4755f005df3234cf3240b8cfef9a7e0d669c41d73e988adfb09d8938e5.jpg':
        '图 6-34 静电除尘装置示意图',
    'pages_250_300_054b5a5923dd30ba29318af334d2c97265d14c5a2c9b527620b9353fbe721316.jpg':
        '图 6-35 依赖静电力作用使矿石分离',
}

def _fig(src, cap):
    return {'type': 'figure', 'src': 'assets/images/ch06/%s' % src, 'caption': cap}

# 撤下图槽（目检登记：错锚/垃圾/重复，共 6 张）
FIG_REMOVE = {
    # 图 6-17(a) 槽：实为「∮D·dS = ΣQ₀ᵢ」公式照片（公式已在正文 LaTeX 中）
    'pages_200_250_bb0938ae06938c758808a9fd1904838bfafaec613e21f87fd636785808933f03.png',
    # 图 6-17(b)(c) 槽：实为图 6-16 同轴圆柱电容器立体图/截面图 → 已移回 6-3 例2 题首
    'pages_200_250_b59e4b8ae377cf6c0c926ea05136871962d85c5ba8187971af3af7e7abb5f833.png',
    'pages_200_250_5b4c335c9025b290e205479ecac37c3539a90d8dc70a52e3d1345863b441fc01.png',
    # 图 6-17(d) 槽：实为「C = Q/V」公式照片（公式已在正文 LaTeX 中）
    'pages_200_250_d34eae9f7dd204e632d9aac8dbfd618e661b7fe49e6508f7f4cba114ca502d59.png',
    # 图 6-29 槽：实为充电公式照片（公式已在正文 LaTeX 中）；真实充电电路见下一槽位
    'pages_250_300_959e98cebc6eeacdff377cedb7c19571cb7dbac9bcc5d4e6240957f5dbe7c0b5.png',
    # 图 6-31 槽：实为 e^(−t/RC) 数值表照片（与表 6-3 重复）；真实放电电路见 6-32(a) 槽位
    'pages_250_300_1c361e9ad2b1245828c3c5582877e7e0bc3a576f2e18d0b5518c3be07117892d.png',
}

# 图槽替换（目检登记：物理错误/残缺 → 程序化重绘）
FIG_REPLACE = {
    # 图 6-11(d)：偶极子水平而极化电荷画在上、下面，方位矛盾
    'pages_200_250_f8644c073a5bc13beea411fc5910688aef9cc434307b8e0d12f767850c4bd0cd.png':
        [_fig('fig6_11d_redraw.png', '图 6-11(d) 无极分子介质表面出现极化电荷 ±σ′（重绘）')],
    # 图 6-11(c)：+/− 竖排而 E、r₀ 水平，方向不一致
    'pages_200_250_9ce2a0590a1b93264bb5c92e67a193b21a05506acc722dd1ff07040e58cf9ca1.png':
        [_fig('fig6_11c_redraw.png', '图 6-11(c) 正、负电荷中心相对位移 r₀，诱导电偶极矩 p = qr₀（重绘）')],
    # 图 6-12(b)(c)：只有电场箭头，分子偶极子缺失
    'pages_200_250_d3b6915cd1d9f6a8cdf32108148ddfb27123bd3eba6c31625b7977f0258db03f.png':
        [_fig('fig6_12b_redraw.png', '图 6-12(b) 在外电场中，有极分子受到力矩 M = p×E 的作用（重绘）')],
    'pages_200_250_962b56c7a8087bdb6e7cb96449fda18601f209d1e22eea276ffbfdf99b232eba.png':
        [_fig('fig6_12c_redraw.png', '图 6-12(c) 有极分子趋于沿外电场方向排列（重绘）')],
    # 图 6-12(d)：负极化电荷缺失、电场方向未标
    'pages_200_250_13d28b995b8dd23d03316886e79237a4e4d3b973756f800b85ee2820892eb09d.png':
        [_fig('fig6_12d_redraw.png', '图 6-12(d) 电介质表面出现极化电荷 ±σ′（重绘）')],
    # 图 6-14：E′（极化电荷的电场）与 E₀ 同向，物理错误（应反向削弱）
    'pages_200_250_ce5dd97b12c4944ae6dcb5b3601c52e761fdbceb0fcae3f06fcf7d4bf88955e0.png':
        [_fig('fig6_14_redraw.png', '图 6-14 介质中的电场 E = E₀ − E′：E′ 与 E₀ 反向（重绘）')],
    # 图 6-30(b) 槽：实为 6-30(a) 充电 q-t 曲线且过冲渐近线；i-t 曲线缺失 → 两张重绘
    'pages_250_300_38bf44b091400cab48265bc147f797eaf45240b5954a2d8a93618b3e2ce62d42.png':
        [_fig('fig6_30a_redraw.png', '图 6-30(a) 充电时 q = q₀(1−e^(−t/τ))，t = τ 时 q ≈ 0.63q₀（重绘）'),
         _fig('fig6_30b_redraw.png', '图 6-30(b) 充电时 I = I₀e^(−t/τ)，按指数衰减（OCR 未提取，按教材重绘）')],
    # 图 6-32(b) 槽：实为 6-32(a) 放电 q-t 曲线且下穿出轴；i-t 曲线缺失 → 两张重绘
    'pages_250_300_c5cf676f7ba681f3411259fa8d81c7e77752881e6955ccad76b92b81158934b5.png':
        [_fig('fig6_32a_redraw.png', '图 6-32(a) 放电时 q = q₀e^(−t/τ)，t = τ 时 q ≈ 0.37q₀（重绘）'),
         _fig('fig6_32b_redraw.png', '图 6-32(b) 放电时电流按指数衰减，方向与充电相反（OCR 未提取，按教材重绘）')],
    # 图 6-33 槽：错放成静电除尘草图（与图 6-34 重复且粗糙）→ 重绘起电机原理图
    'pages_250_300_1bb726a6e971582283081771debe7d66ab924e09892e54678f853d5bb730ef6a.png':
        [_fig('fig6_33_redraw.png', '图 6-33 范德格拉夫静电起电机原理图（重绘：A 球壳 / B 输电带 / C 支柱 / D、D′ 转轴 / E 喷电针尖 / F 刮电针尖）')],
}

FIG_MOVE_AFTER = {}
EXTRA_FIG_AFTER = {}

# 缺图补绘：挂在指定正文段之后（OCR 无图槽，正文含确定性锚句）
POST_TEXT_AFTER = {}

TEXT_DROP_RES = [
    r'^\([a-z]\)$',
]
TEXT_FIX_PAIRS = []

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
        out.append(b)
        if b['type'] == 'text':
            for anchor, extra in POST_TEXT_AFTER.items():
                if anchor.replace('\\', '') in b.get('html', '').replace('\\', ''):
                    out.extend(extra)
                    for eb in extra:
                        print('  [插图审查] 缺图补绘落位：%s' % eb['src'], file=sys.stderr)
        if b['type'] == 'figure':
            nm0 = Path(b.get('src', '')).name
            for mnm, target in FIG_MOVE_AFTER.items():
                if nm0 == target and mnm in moved:
                    out.append(moved.pop(mnm))
            if nm0 in EXTRA_FIG_AFTER:
                extra = EXTRA_FIG_AFTER[nm0]
                if not isinstance(extra, list):
                    extra = [extra]
                out.extend(extra)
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
                    continue
                # 紧随 figure 的短题注段 → 删除（题注由 FIG_CAPTIONS 统一展示）
                if prev_figure and re.match(r'^(\([a-z]\)\s*)?图\s*6-\d+', t) and len(t) < 40:
                    continue
        final.append(b)
        prev_figure = (b['type'] == 'figure')
    return final

copied_figs = set()


# ============================================================
# 人工精选区：导览 / 苏格拉底话题 / 作业
# ============================================================
INTRO = {
    'type': 'intro',
    'summary': '本章研究静电场与物质（导体、电介质）的相互作用。先讨论静电场中的导体：'
               '静电平衡条件（导体内 E = 0、导体是等势体）、电荷分布规律（净电荷只分布在表面，'
               '表面附近 E = σ/ε₀）、尖端效应与静电屏蔽；再讨论电介质：有极分子与无极分子的'
               '极化机制、电极化强度 P、极化电荷与自由电荷的关系；在此基础上引入电位移矢量 D，'
               '建立有电介质时的高斯定理 ∮D·dS = Σq₀；然后学习电容与电容器（孤立导体电容、'
               '平板/圆柱/球形电容器的电容、电容器的串并联）；进而学习静电场的能量 '
               'W = ½QU = ½CU² 与能量密度 w = ½εE²；最后介绍电容器的充放电规律（RC 时间常量）'
               '以及范德格拉夫静电起电机、静电除尘、静电分离等静电应用。',
    'prerequisites': ['第 5 章 静电场（电场强度、电通量、高斯定理、电势）',
                      '第 4 章 能量守恒定律（功能关系）',
                      '微积分基础（简单积分）'],
    'objectives': ['掌握静电平衡条件，会分析导体上的电荷分布与表面附近的电场',
                   '理解尖端效应与电晕现象，掌握静电屏蔽的两种情形及其应用',
                   '理解有极分子与无极分子的极化机制，掌握 P、σ′、E 之间的关系',
                   '掌握电位移矢量 D 与有介质时的高斯定理，会用其求解对称性电场',
                   '掌握电容的定义，会计算平板、圆柱、球形电容器的电容及串并联等效电容',
                   '掌握静电场能量公式 W = ½QU 与能量密度 w = ½εE²，会计算电场储能',
                   '掌握 RC 电路充放电的指数规律与时间常量 τ = RC 的物理意义',
                   '了解范德格拉夫起电机、静电除尘、静电分离等静电应用的原理']
}

SOCRATIC = {
    'type': 'socratic',
    'chapter': '6 静电场中的导体与电介质',
    'sessions': [
        {'label': '第 1 次课讨论（6-1 ～ 6-3 导体·电介质·电位移）',
         'topics': [
            {'title': '导体表面附近 E = σ/ε₀，无限大带电平面两侧却是 E = σ/2ε₀，为什么差一半？（教材问题 6-6）',
             'question': '导体静电平衡时，表面某处电荷面密度为 σ，表面附近场强 E = σ/ε₀；'
                         '而均匀无限大带电平面两侧的场强是 E = σ/2ε₀。同样面密度的电荷，'
                         '为什么导体表面的场强反而大一倍？'
                         '追问：用扁圆柱高斯面推导体表面场强时，通量为什么只从上底面穿出'
                         '（导体内 E = 0、侧面无贡献）？而无限大平面两侧的通量为什么分成两路？'
                         '换个角度：导体表面某处的电场，是「该处面元 σΔS 的电荷」单独产生的吗？'
                         '把面元电荷产生的场（两侧各 σ/2ε₀）与导体上其他所有电荷产生的场叠加，'
                         '导体内、外两侧分别得到什么结果？'
                         '再追问：如果把同样的面密度 σ 涂在无限大介质平板上，结果又该是多少？'}
         ]},
        {'label': '第 2 次课讨论（6-4 ～ 6-5 电容·静电场的能量）',
         'topics': [
            {'title': '电势是「单位电荷具有的电势能」，为什么电容器的能量是 ½QU 而不是 QU？（教材问题 6-16）',
             'question': '电势的定义是单位电荷具有的电势能。那么把电荷 Q 放到电势为 U 的地方，'
                         '能量似乎是 QU——为什么带电电容器储存的能量却是 ½QU？'
                         '追问：电容器两极板的电势差 U 是一开始就有的吗？充电过程中，'
                         '把第 1 个 dq 从负极板搬到正极板需要做多少功？搬到一半（极板已带 q）'
                         '时再做功 u·dq，此时的 u 还是最终的 U 吗？'
                         '把充电全过程的功 ∫u·dq 积出来（u = q/C），系数 ½ 从哪里来的？'
                         '类比：向水库注水，水面是逐渐升高的——把水全部按「最终水位」计算重力势能'
                         '会犯什么错误？'}
         ]},
        {'label': '第 3 次课讨论（6-6 ～ 6-7 充放电·静电的应用）',
         'topics': [
            {'title': '「500 kV 高压线不可接触」对吗？带电作业的工人为什么安然无恙？（教材问题 6-1）',
             'question': '有人说：「某一高压输电线的电压有 500 kV，因此你不可与之接触。」'
                         '这句话是对还是不对？维修工人在高压输电线上是如何工作的？'
                         '追问：触电危险取决于「电压高」还是「流过人体的电流」？电流由什么决定'
                         '（人体两端是否形成电势差、是否构成回路）？小鸟停在单根高压线上为什么没事？'
                         '工人穿屏蔽服登上铁塔、接近导线直至接触导线的过程中，'
                         '屏蔽服把人体变成了什么（空腔导体内部）？接触瞬间放电发生在哪里？'
                         '人体最终与导线等电势后，人体内还有没有电场？'
                         '再追问：若是交流输电，交变电磁场在屏蔽服上产生的感应电流会流经人体吗？'}
         ]},
    ]
}

HOMEWORK = {
    'type': 'homework',
    'title': '本章作业',
    'allowRetry': 2,
    'showAnswerAfter': True,
    'batches': [
        {'title': '第 1 次作业（6-1 ～ 6-3 导体·电介质·有介质时的高斯定理）',
         'dueDate': '2026-10-09T23:59:59+08:00',
         'items': [
            {'type': 'choice',
             'question': '［教材习题 6-3］将电荷量为 q 的点电荷放在半径为 R 的不带电导体球附近，'
                         '点电荷距球心为 d。设无限远处为零电势，则导体球球心 O 处有（　）',
             'options': ['E = 0，V = q/(4πε₀d)',
                         'E = q/(4πε₀d²)，V = q/(4πε₀d)',
                         'E = 0，V = 0',
                         'E = q/(4πε₀d²)，V = q/(4πε₀R)'],
             'answer': 0,
             'explanation': '选 A。静电平衡时导体内部（含球心）合场强为零——点电荷 q 的场与球面上'
                            '感应电荷的场在球心恰好抵消，故 E = 0。但电势是标量叠加：球面上感应电荷'
                            '总量为零、且球面上任一点到球心距离都是 R，感应电荷在球心的电势为零，'
                            '故球心电势仅由点电荷贡献，V = q/(4πε₀d)。注意「E = 0」不能推出「V = 0」。'},
            {'type': 'fill',
             'question': '［教材习题 6-10(1)］半径 R₁ = 6.0 cm 的金属球 A 外面套同心金属球壳 B'
                         '（内半径 R₂ = 8.0 cm，外半径 R₃ = 10.0 cm）。A 带电 Q_A = 3.0×10⁻⁸ C，'
                         'B 带电 Q_B = 2.0×10⁻⁸ C。则球壳 B 外表面所带电荷为 ______ ×10⁻⁸ C，'
                         '金属球 A 的电势为 ______ ×10³ V（保留 3 位有效数字；'
                         '1/(4πε₀) = 9.0×10⁹ N·m²·C⁻²）。',
             'blanks': [{'answer': '5.0', 'tolerance': 0.05},
                        {'answer': '5.63', 'tolerance': 0.05}],
             'explanation': '静电平衡 + 高斯定理：B 内表面感应电荷为 −Q_A = −3.0×10⁻⁸ C，'
                            '由电荷守恒，B 外表面为 Q_A + Q_B = 5.0×10⁻⁸ C。'
                            'A 的电势由三层电荷叠加：V_A = (1/4πε₀)(Q_A/R₁ − Q_A/R₂ + (Q_A+Q_B)/R₃) '
                            '= 9.0×10⁹×(3.0/6.0 − 3.0/8.0 + 5.0/10.0)×10⁻⁸/10⁻¹ '
                            '= 9.0×10⁹×6.25×10⁻⁷ ≈ 5.63×10³ V。'},
            {'type': 'calculation',
             'question': '［教材习题 6-7(1)］真空二极管中，阳极电势比阴极高 300 V，电子从阴极'
                         '射出时初速度为零。求电子到达阳极时的速率（以 10⁷ m/s 为单位填数值，'
                         '保留 3 位有效数字；e = 1.60×10⁻¹⁹ C，mₑ = 9.11×10⁻³¹ kg）。',
             'answer': 1.03, 'unit': '×10⁷ m/s', 'tolerance': 0.02,
             'solution': '电场力做功全部转为动能：eU = ½mₑv²，'
                         'v = √(2eU/mₑ) = √(2×1.60×10⁻¹⁹×300/9.11×10⁻³¹) '
                         '= √(1.054×10¹⁴) ≈ 1.03×10⁷ m/s。'
                         '（动能 Ek = eU = 4.80×10⁻¹⁷ J = 300 eV，约为光速的 3.4%，无需相对论修正。）'},
            {'type': 'qa',
             'question': '［教材问题 6-13］电介质的极化现象和导体的静电感应现象有些什么区别？',
             'rubric': '指出微观机制不同：极化是分子束缚电荷的微小位移或取向排列，'
                       '感应是自由电子的宏观迁移（4 分）；指出结果不同：极化电荷不能用接地等'
                       '导电方法移走（束缚电荷），感应电荷可以（自由电荷）（3 分）；'
                       '指出平衡态不同：导体内部 E = 0，电介质内部 E ≠ 0 只是被削弱为 '
                       'E₀/ε_r（3 分）',
             'reference': '① 微观机制不同：电介质中电子被原子核束缚，外电场只能使无极分子的正、'
                          '负电荷中心发生微小相对位移（位移极化），或使有极分子的固有电偶极矩'
                          '转向外场方向（取向极化）；导体中的自由电子则在外电场驱动下发生宏观'
                          '定向迁移，直到导体内电场为零为止。② 电荷性质不同：极化电荷被束缚在'
                          '分子尺度上，不能用接地等导电方法使其脱离电介质，故又称束缚电荷；'
                          '感应电荷是自由电荷，可以经接地线移走。③ 平衡状态不同：静电平衡时'
                          '导体内部 E = 0、为等势体；电介质内部电场不为零，只是被极化电荷的'
                          '反向电场削弱为 E = E₀/ε_r。',
             'maxScore': 10},
         ]},
        {'title': '第 2 次作业（6-4 ～ 6-5 电容 电容器·静电场的能量）',
         'dueDate': '2026-10-16T23:59:59+08:00',
         'items': [
            {'type': 'choice',
             'question': '［教材习题 6-5］下列概念正确的是（　）',
             'options': ['电介质充满整个电场并且自由电荷的分布不发生变化时，介质中的电场强度'
                         '一定等于没有电介质时该点电场强度的 1/ε_r',
                         '电介质中的电场强度一定等于没有介质时该点电场强度的 1/ε_r',
                         '在电介质充满整个电场时，电介质中的电场强度一定等于没有电介质时'
                         '该点电场强度的 1/ε_r',
                         '电介质中的电场强度一定等于没有介质时该点电场强度的 ε_r 倍'],
             'answer': 0,
             'explanation': '选 A。E = E₀/ε_r 的成立需要两个条件缺一不可：电介质均匀充满整个'
                            '电场分布的区域，且自由电荷分布不变（否则自由电荷重新分布会改变 E₀ '
                            '本身，如导体板的感应电荷重排）。B 漏掉两个前提，C 漏掉「自由电荷分布'
                            '不变」，D 方向颠倒。'},
            {'type': 'fill',
             'question': '［教材习题 6-19］两根输电导线的半径均为 3.26 mm，两导线中心相距 '
                         '0.50 m，位于高空（大地影响可忽略）。输电线单位长度的电容为 '
                         '______ pF/m（保留 3 位有效数字；ε₀ = 8.85×10⁻¹² F/m）。',
             'blanks': [{'answer': '5.52', 'tolerance': 0.08}],
             'explanation': '两平行长直导线单位长度电容 C/l = πε₀/ln(d/R)（d ≫ R，见本节例 4）。'
                            'ln(0.50/3.26×10⁻³) = ln 153.4 ≈ 5.03，'
                            'C/l = π×8.85×10⁻¹²/5.03 ≈ 5.52×10⁻¹² F/m = 5.52 pF/m。'},
            {'type': 'calculation',
             'question': '［教材习题 6-21(1)］球形细胞膜内、外表面分别带有面密度为 '
                         '5.0×10⁻⁴ C/m² 的异号电荷，膜厚 5.0 nm，相对电容率 5.4。'
                         '求细胞膜内、外表面之间的电势差（单位 mV，保留 3 位有效数字；'
                         'ε₀ = 8.85×10⁻¹² F/m）。',
             'answer': 52.3, 'unit': 'mV', 'tolerance': 1.5,
             'solution': '膜很薄，可视作平板电容器：E = σ/(ε₀ε_r)，'
                         'ΔV = σd/(ε₀ε_r) = 5.0×10⁻⁴×5.0×10⁻⁹/(8.85×10⁻¹²×5.4) '
                         '≈ 5.23×10⁻² V = 52.3 mV。'
                         '（这正是静息状态下细胞膜电位的量级；膜电容 C = 4πε₀ε_rR²/d ≈ 1.2×10⁻¹¹ F。）'},
            {'type': 'qa',
             'question': '［教材问题 6-11］如果圆柱形电容器的内半径增大，使两柱面之间的距离'
                         '减小为原来的一半，那么此电容器的电容是否增大为原来的两倍？为什么？',
             'rubric': '写出圆柱形电容器电容公式 C = 2πε₀ε_rl/ln(R₂/R₁)（4 分）；'
                       '指出电容取决于半径之比的对数而非间距本身（4 分）；结论：不是两倍，'
                       '且倍数与 R₁、R₂ 的具体值有关（2 分）',
             'reference': '不是。圆柱形电容器的电容 C = 2πε₀ε_rl/ln(R₂/R₁)，它取决于内、外半径'
                          '之比 R₂/R₁ 的对数，而不是两柱面间的距离 d = R₂ − R₁。'
                          '例如 R₁ = 1 cm、R₂ = 3 cm 时，间距减半（R₁ 增至 2 cm）使电容从 '
                          '2πε₀ε_rl/ln3 变为 2πε₀ε_rl/ln1.5，约增大 2.7 倍而非 2 倍；'
                          '仅当 R₂/R₁ → 1（间距远小于半径）时，ln(R₂/R₁) ≈ d/R₁，'
                          '电容才近似与间距成反比（过渡到平板电容器情形），此时间距减半电容'
                          '才近似加倍。',
             'maxScore': 10},
         ]},
        {'title': '第 3 次作业（6-6 ～ 6-7 充放电·静电的应用，含全章综合）',
         'dueDate': '2026-10-23T23:59:59+08:00',
         'items': [
            {'type': 'choice',
             'question': '［教材问题 6-8 改编］有人说：「因为 C = Q/U，所以电容器的电容与其所带'
                         '电荷成正比。」这句话对吗？若电容器两极板的电势差增加一倍，'
                         'Q/U 将如何变化？（　）',
             'options': ['增大一倍', '减小一半', '保持不变', '无法确定'],
             'answer': 2,
             'explanation': '选 C。电容 C 由电容器的几何结构（形状、尺寸、间距）与介质决定，'
                            '与是否带电、带多少电无关——C = Q/U 是定义式而非比例关系。'
                            'U 加倍则 Q 同倍增长，比值 Q/U = C 不变。'},
            {'type': 'fill',
             'question': '［教材习题 6-35］一个 0.50 μF 的平行平板电容器，两极板间用厚度为 '
                         '0.01 mm 的聚四氟乙烯薄膜隔开。查表 6-2，聚四氟乙烯的击穿场强为 '
                         '60×10³ V/mm。该电容器的额定电压为 ______ V，'
                         '所能贮存的最大能量为 ______ J（保留 2 位有效数字）。',
             'blanks': [{'answer': '600', 'tolerance': 10},
                        {'answer': '0.09', 'tolerance': 0.005}],
             'explanation': '额定电压 U = E_b·d = 60×10³×0.01 = 600 V；'
                            '最大储能 W = ½CU² = ½×0.50×10⁻⁶×600² = 9.0×10⁻² J。'
                            '额定电压由介质击穿场强与膜厚决定，与电容值无关。'},
            {'type': 'calculation',
             'question': '［教材习题 6-37］某介质相对电容率 ε_r = 2.8，击穿场强 '
                         '18×10⁶ V/m。用它制作电容为 0.047 μF、耐压 4.0 kV 的平板电容器，'
                         '极板面积至少为多少 m²（保留 2 位有效数字；ε₀ = 8.85×10⁻¹² F/m）？',
             'answer': 0.42, 'unit': 'm²', 'tolerance': 0.02,
             'solution': '耐压要求膜厚 d ≥ U/E_b = 4.0×10³/(18×10⁶) ≈ 2.22×10⁻⁴ m。'
                         '再由 C = ε₀ε_rA/d 得 A = Cd/(ε₀ε_r) '
                         '= 0.047×10⁻⁶×2.22×10⁻⁴/(8.85×10⁻¹²×2.8) ≈ 0.42 m²。'},
            {'type': 'qa',
             'question': '［教材问题 6-18］把电容分别为 C₁、C₂ 的两个电容器串联后充电，'
                         '然后断开电源，把它们改成并联（同极性极板相接），'
                         '它们的电场能是增加还是减少？为什么？',
             'rubric': '明确串联充电后各极板带电 ±Q（3 分）；写出改并联后总电荷 2Q 在 '
                       'C₁+C₂ 上重新分配，比较 W′ = 2Q²/(C₁+C₂) 与 '
                       'W = ½Q²(1/C₁+1/C₂)（4 分）；结论 W′/W = 4C₁C₂/(C₁+C₂)² ≤ 1，'
                       '能量减少，差额在电荷重新分配过程中以焦耳热/电磁辐射形式耗散（3 分）',
             'reference': '减少。串联充电时每个电容器极板带电 ±Q，总能量 '
                          'W = ½Q²/C₁ + ½Q²/C₂ = ½Q²(C₁+C₂)/(C₁C₂)。断开电源后改成并联'
                          '（同极性相接），总电荷 2Q 在等效电容 C₁+C₂ 上重新分配，'
                          'W′ = ½(2Q)²/(C₁+C₂) = 2Q²/(C₁+C₂)。'
                          '比值 W′/W = 4C₁C₂/(C₁+C₂)² ≤ 1（仅当 C₁ = C₂ 时取等号）。'
                          '电荷流经导线重新分配的过程中，导线电阻上产生焦耳热（并伴随少量'
                          '电磁辐射），能量差额即由此耗散。这与「两容器水位连通后重力势能'
                          '减少」同理。',
             'maxScore': 10},
         ]},
    ]
}

# ============================================================
# 配套视频（B 站 BV1eK4y1E7Cb 全 89 集，2026-08-19 经 ?p=24 选集列表复核：
# p=24「6.1静电场中的导体」45:41、p=25「6.2静电场中的电介质」32:40、
# p=26「6.3电位移 有介质的高斯定理」40:36、p=27「6.4电容 电容器」38:34、
# p=28「6.5电场的能量 能量密度」43:07、p=29「6.6静电场部分归纳总结」40:35、
# p=30「6.7静电场部分典型题分析」34:45。本章讲次编号与教材小节号一致。
# ============================================================
BVID_MWW = 'BV1eK4y1E7Cb'

def video_block(page, part_title, covers, duration, session, extra_note=''):
    link = 'https://www.bilibili.com/video/%s?p=%d' % (BVID_MWW, page)
    return {'type': 'video', 'source': 'bilibili', 'bvid': BVID_MWW, 'page': page,
            'title': '📺 视频学习：' + part_title,
            'caption': ('东北大学《大学物理》MOOC 课堂录播（马文蔚《物理学》配套课程），%s 配套；'
                        '本讲对应教材 %s，时长 %s。%s'
                        '<a href="%s" target="_blank" rel="noopener">在 B 站打开本讲 ↗</a>'
                        '（嵌入加载失败、或想看弹幕与讲义时点此）'
                        ) % (session, covers, duration, extra_note, link)}

# 交互积木插入位置：before_section → 在该节标题积木之前插入（即上一节末尾）
INSERTS = {
    '6.2': [video_block(24, '静电场中的导体',
                        '6-1 静电场中的导体', '45:41', '第 1 次课')],
    '6.3': [video_block(25, '静电场中的电介质',
                        '6-2 静电场中的电介质', '32:40', '第 1 次课')],
    '6.4': [video_block(26, '电位移 有介质的高斯定理',
                        '6-3 电位移 有电介质时的高斯定理', '40:36', '第 1 次课')],
    '6.5': [video_block(27, '电容 电容器',
                        '6-4 电容 电容器', '38:34', '第 2 次课')],
    '6.6': [video_block(28, '电场的能量 能量密度',
                        '6-5 静电场的能量 能量密度', '43:07', '第 2 次课')],
    '6.7': [
        {'type': 'simulation', 'simId': 'rc-lab',
         'title': 'RC 充放电实验室',
         'hint': '调节电阻 R 与电容 C（τ = RC 随之改变）：充电曲线 q = q₀(1−e^(−t/τ)) '
                 '从 0 渐近 q₀ = Cℇ，t = τ 时达到 63%；放电曲线 q = q₀e^(−t/τ) 按指数衰减，'
                 't = τ 时降至 37%。切换充/放电，拖动时间滑块逐点观察，'
                 '体会「t = (3~5)τ 即认为过程完成」的含义（对照表 6-3）。'},
    ],
}

TAIL_MEDIA = [
    video_block(29, '静电场部分归纳总结',
                '第 6 章全章（6-1 ～ 6-5 知识梳理）', '40:35', '第 3 次课'),
    video_block(30, '静电场部分典型题分析',
                '第 6 章全章（典型例题精讲）', '34:45', '第 3 次课'),
]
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
        'id': 'ch06',
        'title': '静电场中的导体与电介质',
        'subject': 'electromagnetism',
        'chapter': 6,
        'week': 'Week 6',
        'difficulty': '★★★★☆（概念抽象：电位移 D 与极化电荷的引入；'
                      '计算以高斯定理 + 电容 + 能量综合为主）',
        'source': '马文蔚《物理学》第七版 第六章（OCR fixed 版转换 + 人工精选作业）',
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
    figs = [Path(b['src']).name for b in out if b['type'] == 'figure']
    print('图件清单（%d 张）：' % len(figs))
    for f in figs:
        print('   ' + f)

if __name__ == '__main__':
    main()
