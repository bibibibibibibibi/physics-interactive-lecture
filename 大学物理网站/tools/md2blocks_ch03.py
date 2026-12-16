#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
md2blocks_ch03.py — 马文蔚《物理学》第 3 章 OCR(fixed 版) → 积木 JSON 转换器

输入：大学物理课本ocr工程/vol1/chapters/03_第三章_动量守恒定律和能量守恒定律_fixed.md
输出：data/chapters/ch03.json
另：拷贝全部引用插图到 assets/images/ch03/（figures/ 与 images/ 两个源目录）

与 md2blocks_ch02.py 同管线，本章差异：
  - 全章 10 节（3-1 ~ 3-10），节正则兼容两位节号
  - 3-3 节例题无编号（**例**），标题用「3.3 节 · 例」
  - 正文插图题注段（图3-N …）紧随 figure，通用规则：短题注段直接跟在
    figure 积木之后即删除（题注由 FIG_CAPTIONS 统一重写），(a)/(b) 孤儿段同删
  - 教材自带「视频：从火箭的发射谈动量迁移问题」页边栏 → 删除（本站自配 B 站视频）
  - 亥姆霍兹小传段 → callout
  - 上册无答案册：作业答案全部自行推导并在解析中注明
"""
import json, re, shutil, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MD = ROOT / "大学物理课本ocr工程/vol1/chapters/03_第三章_动量守恒定律和能量守恒定律_fixed.md"
FIGDIRS = [MD.parent / "figures", MD.parent / "images"]
OUT = ROOT / "data/chapters/ch03.json"
ASSET = ROOT / "assets/images/ch03"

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

# 例题内容停止标记：key = 小节号:例号（本章例题均以 # 标题或 --- 收尾，无需停止标记）
EXAMPLE_STOP = {}

# 例题内孤儿子图标记段（(a) (b) (2) 等），整段删除；图3-23 独立题注随图替换一并删除
EXAMPLE_DROP_RES = [r'^\([a-z0-9]\)$', r'^图\s*3-23$']

EXAMPLE_IMG_PREPEND = {}

# OCR 把「星尘号」飞船照片错置为例2的图 3-23：
# 例2换用本站补绘的两球对心碰撞图（tools/draw_fig3_23.py），照片迁回例1相应段落
STARDUST_IMG = 'pages_100_150_dc4068b337bb9f792c44be31f3386cd5af2aab52566689caf34660b48c70f2d4.png'
EXAMPLE_IMG_REPLACE = {
    STARDUST_IMG: [
        '<img src="assets/images/ch03/fig3_23.png" style="max-width:52%">',
        '<div class="figcap">图 3-23 两球对心碰撞（OCR 原图错置为星尘号照片，本站按题意补绘）</div>',
    ],
}

def parse_example(lines, i, blocks, cur_section, num):
    """i 指向 **例N**（或 **例**）之后的第一行；返回下一未消费行号。"""
    prob_parts, sol_parts, in_sol = [], [], False
    n = len(lines)
    stop_mark = EXAMPLE_STOP.get('%s:%s' % (cur_section, num))
    while i < n:
        st = lines[i].strip()
        if st.startswith('#') or st == '---' or re.match(r'^\*\*例\d*\*\*$', st):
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
                    if name in EXAMPLE_IMG_REPLACE:
                        print('  [插图审查] 例题图错置替换：%s → fig3_23.png（补绘）' % name[:24], file=sys.stderr)
                        out.extend(EXAMPLE_IMG_REPLACE[name])
                        copied_figs.add(name)   # 照片本体仍拷贝（迁至例1段落）
                    else:
                        out.append('<img src="assets/images/ch03/%s" style="max-width:60%%">' % name)
                        copied_figs.add(name)
            elif p.startswith('<table>'):
                out.append(p)
            else:
                t = clean_text(p)
                if any(re.match(r, t) for r in EXAMPLE_DROP_RES):
                    print('  [插图审查] 例中删除孤立子图标记：%s' % t, file=sys.stderr)
                    continue
                t = re.sub(r'\*\*([^*]+)\*\*', r'<strong>\1</strong>', t)
                out.append(t)
                # 星尘号照片迁回例1相应段落（全文仅此一处含「星尘号」）
                if '星尘号' in t:
                    print('  [插图审查] 星尘号照片迁回例1段落', file=sys.stderr)
                    out.append('<img src="assets/images/ch03/%s" style="max-width:44%%">' % STARDUST_IMG)
                    out.append('<div class="figcap">星尘号飞船搜集彗星尘埃（教材页边照片，自例2图位移回）</div>')
                    copied_figs.add(STARDUST_IMG)
        return out

    ex_no = ('例 %s' % num) if num else '例'
    blocks.append({
        'type': 'example',
        'title': '教材例题（%s 节 · %s）' % (cur_section, ex_no),
        'problem': '<br>'.join(to_html(prob_parts)) or '（题目见原书）',
        'solution_steps': to_html(sol_parts),
        'answer': None
    })
    return i

def parse(md_lines):
    blocks = []
    i, n = 0, len(md_lines)
    cur_section = '3.0'
    pending_table_caption = None

    def flush_para(buf):
        nonlocal pending_table_caption
        if not buf:
            return
        text = ' '.join(x.strip() for x in buf if x.strip())
        if not text:
            return
        mb = re.match(r'^\*\*(表\s*3-\d+[^*]*)\*\*$', text)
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
            break                                    # 题库部分由人工精选，不自动转

        # ---- 例题（**例N** / **例** 行内标记）----
        mex = re.match(r'^\*\*例(\d*)\*\*$', st)
        if mex:
            i = parse_example(md_lines, i + 1, blocks, cur_section, mex.group(1))
            continue

        # ---- 节标题：## 3-1 … ## 3-10 ----
        msec = re.match(r'^##\s+3-(\d+)\s+(\S.*)$', st)
        if msec:
            cur_section = '3.' + msec.group(1)
            blocks.append({'type': 'section', 'number': cur_section, 'title': msec.group(2).strip()})
            i += 1
            continue

        # ---- 小标题 ----
        if st.startswith('## '):
            h = st[3:].strip()
            if h.startswith('第三章'):
                i += 1; continue
            blocks.append({'type': 'text', 'html': '<h3>%s</h3>' % clean_text(h)})
            i += 1; continue
        if st.startswith('### '):
            blocks.append({'type': 'text', 'html': '<h4>%s</h4>' % clean_text(st[4:].strip())})
            i += 1; continue
        if st.startswith('#### '):
            blocks.append({'type': 'text', 'html': '<h5>%s</h5>' % clean_text(st[5:].strip())})
            i += 1; continue

        # ---- 展示公式 ----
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

        # ---- 图片 ----
        mimg = re.match(r'^!\[\]\(((?:figures|images)/[^)]+)\)', st)
        if mimg:
            name = Path(mimg.group(1)).name
            blocks.append({'type': 'figure',
                           'src': 'assets/images/ch03/%s' % name,
                           'caption': None,
                           '_srcfile': name})
            i += 1
            continue

        # ---- markdown 表格 ----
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

        # ---- 普通段落 ----
        buf = [st]
        i += 1
        while i < n:
            s2 = md_lines[i].strip()
            if (not s2 or s2 == '---' or s2.startswith('#') or s2.startswith('$$')
                    or s2.startswith('![') or s2.startswith('|')
                    or re.match(r'^\*\*例\d*\*\*$', s2)):
                break
            buf.append(s2); i += 1
        flush_para(buf)

    return blocks

# ============================================================
# 插图审查区（题注按教材内容重写）
# ============================================================
FIG_CAPTIONS = {
    'pages_50_100_fc08fedca888754277ff456c6828d1599a6e7a6962361f7f6db21e3992487ae2.png':
        '图 3-1 质点系的内力和外力',
    'pages_50_100_479a0e082de5d3c969b31bf230fcc702b03ce82e63a1ae49e4a08a19f55f4d71.png':
        '图 3-2 动量定理的不变性（两惯性系观察同一小球）',
    'pages_50_100_4580abbabb490f2c8ff80a92569b41b795de5f14a2dac868fa3b670e240ce22f.png':
        '图 3-7 火箭飞行原理',
    'pages_50_100_ea0b8c33f950aaa85cf812744bbe806b556dc7a41d6105643413f122afc6bbaf.png':
        '图 3-9 功的定义：F 与 dr 的夹角 θ',
    'pages_50_100_300d8ca34bf66fcde9989d5ccffac63b25dea1fdfe221d68b79ea7376c6a0c55.png':
        '图 3-10(a) 变力做功：沿路径 AB 分割为位移元',
    'pages_50_100_9f2a372389f21e0c9b7b4c72c923ab7b86dbaee478fa1c3f82da57a1eeffa654.png':
        '图 3-10(b) 功的图示法：Fcosθ 曲线下的面积 = 功',
    'pages_50_100_ee5a0a3c403b66d5610655b92ca65974a7ca7e7f8943bcda5b2f9c824ecf2146.png':
        '图 3-11 动能定理：合力在曲线路径上做功',
    'pages_50_100_b7b8bd84cf60472cd6849de8d804a7d47bd6df1c34579b124b2f7649117558fd.png':
        '图 3-13 万有引力做功',
    'pages_50_100_fd6864ee08e357fdebb1878ccab0c3d863cab36fa5faec1dd962039098b12bc6.png':
        '图 3-14 弹簧的伸长',
    'pages_50_100_0d082ab0cac2ff1f25700a46a342b2e0a0aac4ce3d4026ca913e6a70832a9b05.png':
        '图 3-15 弹性力做的功（梯形面积）',
    'pages_50_100_2dee4fe79a302a8465f2ee8c7152799e23e51c1e55c0f0afcdf03b3e62da04f1.png':
        '图 3-16(a) 保守力做功与路径无关',
    'pages_50_100_349dffc3488c0a6dadd5b65878fbba851d3abee64ab09f0d2083cd6d4c1cf0d5.png':
        '图 3-16(b) 沿闭合路径一周保守力做功为零',
    'pages_50_100_21c86d90b5065f991b739f97008c54ceac9151240f22e35a6df44c87a21f8b4a.png':
        '图 3-17 重力势能曲线（直线）',
    'pages_50_100_5b791ce2449da3f6887ee24b0cd53df7893b290c5223fe249b9d40fda40a6958.png':
        '图 3-18 弹性势能曲线（抛物线）',
    'pages_50_100_0e1e87b598c74301f8439c6135a98d23885b21b2056ad21329b78dc0cf7f7ad6.png':
        '图 3-19 万有引力势能曲线（双曲线）',
    'pages_100_150_5b47d97cbb768cd2c37020146ab994a018141a268a6bc591468eba6a4a5f09f3.png':
        '图 3-24 质心：抛出的三角板与跳水运动员的质心轨迹均为抛物线',
    'pages_100_150_fb3024b5e5ad0fcfee79182ed05bfb64adc056fbfa3813841cec20b21bba46d3.png':
        '图 3-25 质心位置的确定',
    'pages_100_150_2f6c667ca2d0eef1c0ad3acf825c630284a8c2a417ee31ac5266267a922fbc77.png':
        '图 3-30 几种对称性的物体',
    'pages_100_150_f2a91a7be93325a598bde7e761c275104b70aea628e893924c89d1320f29e2ca.png':
        '图 3-31 时间不变性：单摆经周期 T 恢复原状态',
    'pages_100_150_b077ec01aa5934b0fbd8696d1db0e0c3a96d3716ef653b52022bb71363eb71cf.png':
        '图 3-32 空间平移不变性',
}

FIG_REMOVE = set()   # 目检后登记残缺图

# —— 第三轮目检：tex 简化重绘（要素丢失、下标裁切）→ 换回 archive 教材原图 ——
FIG_SRC_REPLACE = {
    'pages_50_100_9f2a372389f21e0c9b7b4c72c923ab7b86dbaee478fa1c3f82da57a1eeffa654.png':
        'fig3_10b_original.png',
}

EXTRA_FIG_AFTER = {}

# 孤儿题注/资源栏段落，整段删除（正文区）
TEXT_DROP_RES = [
    r'^\([a-z]\)$',
    r'^视频：从火箭的发射谈动量迁移问题$',   # 教材 MOOC 资源栏，本站自配 B 站视频
]

TEXT_FIX_PAIRS = [
]

def audit_figures(blocks):
    out = []
    for b in blocks:
        if b['type'] == 'figure':
            nm = Path(b.get('src', '')).name
            if nm in FIG_REMOVE:
                print('  [插图审查] 撤下残缺/存疑图：%s' % nm[:24], file=sys.stderr)
                continue
            if nm in FIG_SRC_REPLACE:
                print('  [插图审查] tex 重绘换 archive 原图：%s' % nm[:24], file=sys.stderr)
                b['src'] = 'assets/images/ch03/%s' % FIG_SRC_REPLACE[nm]
                cap = FIG_CAPTIONS.get(nm)
                if cap:
                    b['caption'] = cap + '（archive 教材原图扫描件；第三轮目检撤下 tex 重绘）'
            elif nm in FIG_CAPTIONS:
                b['caption'] = FIG_CAPTIONS[nm]
        if b['type'] == 'text':
            for old, new in TEXT_FIX_PAIRS:
                if old in b.get('html', ''):
                    b['html'] = b['html'].replace(old, new)
        out.append(b)
        if b['type'] == 'figure':
            nm0 = Path(b.get('src', '')).name
            if nm0 in EXTRA_FIG_AFTER:
                out.append(EXTRA_FIG_AFTER[nm0])
                print('  [插图审查] 插入补绘图：%s' % EXTRA_FIG_AFTER[nm0]['src'], file=sys.stderr)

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
                # 兼容 OCR 连段：'(b) 图 3-10 变力的功'
                if prev_figure and re.match(r'^(\([a-z]\)\s*)?图\s*\d+-\d+', t) and len(t) < 40:
                    print('  [插图审查] 题注并入 figure 卡片：%s' % t[:30], file=sys.stderr)
                    continue
            # 亥姆霍兹小传 → callout
            if m and m.group(1).startswith('亥姆霍兹(H. von Helmholtz'):
                final.append({'type': 'callout', 'calloutType': 'info',
                              'title': '人物小传：亥姆霍兹 H. von Helmholtz（1821—1894）',
                              'body': '<p>%s</p>' % m.group(1)})
                prev_figure = False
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
    'summary': '本章把牛顿第二定律沿时间与空间两个方向展开：时间上累积得到冲量与动量定理，进而得到自然界最普遍的动量守恒定律，并讨论火箭推进等质量移动问题；空间上累积得到功与动能定理，经保守力做功特点引入势能，建立功能原理与机械能守恒定律，讨论三类宇宙速度；随后用两守恒律处理碰撞问题，最后介绍质心与质心运动定理，并初识对称性与守恒律的深刻联系。',
    'prerequisites': ['第 1 章运动学', '第 2 章牛顿运动定律（含自然坐标系分量式）', '矢量标积与定积分'],
    'objectives': ['掌握冲量与动量定理，会用分量式求平均冲力', '掌握动量守恒条件及其分量守恒的应用', '理解火箭推力与多级火箭的速度估算', '掌握功的定义与变力做功计算，会用动能定理', '理解保守力做功与路径无关，掌握三种势能', '掌握功能原理与机械能守恒定律的适用条件', '掌握完全弹性/完全非弹性碰撞的分析方法', '理解质心概念与质心运动定理']
}

SOCRATIC = {
    'type': 'socratic',
    'chapter': '3 动量守恒定律和能量守恒定律',
    'sessions': [
        {'label': '第 1 次课讨论（3-1 ～ 3-3 动量定理·动量守恒·质量移动）',
         'topics': [
            {'title': '在真空中放飞气球，它还能上升吗？（教材问题 3-5）',
             'question': '在大气中打开充气气球的塞子，空气冲出，气球上升。有人说「气球是被喷出的空气推着周围大气、靠大气的反作用力推上去的」——那么在真空中打开塞子，气球还会上升吗？追问：把气球和喷出的气体看成一个系统，系统总动量如何变化？反冲到底需不需要「有东西可推」？火箭在太空里加速，与气球有何异同？（可对照 3-3 节火箭推力公式 F = u·dm′/dt 思考）'}
         ]},
        {'label': '第 2 次课讨论（3-4 ～ 3-6 动能定理·势能·机械能守恒）',
         'topics': [
            {'title': '平抛与沿斜面滑下，谁先落地？（教材问题 3-14）',
             'question': '两个同样的物体在同一高度：一个水平抛出，一个沿光滑斜面无摩擦滑下。哪一个先到达地面？到达地面时速率是否相等？追问：用机械能守恒能直接回答「谁先落地」吗——能量方法擅长回答什么、不能回答什么？两者落地时的「速度」相同吗（注意速率与速度的区别）？竖直方向的运动分别由什么决定？'}
         ]},
        {'label': '第 3 次课讨论（3-7 ～ 3-9 碰撞·能量守恒·质心）',
         'topics': [
            {'title': '中间船向前后各抛一重物，三船如何变化？（教材问题 3-9）',
             'question': '三艘质量相同的船相距很近、以相同速度鱼贯而行。中间的船同时向前后两船分别抛去质量相同的重物。这三艘船的运动各有何变化？追问：分析「抛出」与「接住」时，系统该怎样选取才能用动量守恒？中间的船会变快、变慢还是不变？前船接到从后面抛来的重物后呢？整支船队的总动量变化了吗？（忽略水的阻力）'}
         ]},
    ]
}

HOMEWORK = {
    'type': 'homework',
    'title': '本章作业',
    'allowRetry': 2,
    'showAnswerAfter': True,
    'batches': [
        {'title': '第 1 次作业（3-1 ～ 3-3 动量定理·动量守恒·质量移动）',
         'dueDate': '2026-10-09T23:59:59+08:00',
         'items': [
            {'type': 'choice',
             'question': '［教材习题 3-1］对质点系有以下几种说法：(1) 质点系总动量的改变与内力无关；(2) 质点系总动能的改变与内力无关；(3) 质点系机械能的改变与保守内力无关。下列判断正确的是（　）',
             'options': ['只有 (1) 是正确的', '(1)、(2) 是正确的', '(1)、(3) 是正确的', '(2)、(3) 是正确的'],
             'answer': 2,
             'explanation': '选 C。(1) 对：内力成对抵消，不改变系统总动量；(2) 错：内力做功可以改变总动能（如爆炸中内力做正功）；(3) 对：由功能原理 W^ex + W^in_nc = ΔE，机械能增量只取决于外力功与非保守内力功，与保守内力无关（保守内力功已计入势能变化）。（上册无答案册，本答案按概念推定）'},
            {'type': 'fill',
             'question': '［教材习题 3-8(1)］合外力 F = 30 + 4t（F 以 N 计，t 以 s 计）作用在质量 m = 10 kg 的物体上，则在开始 2 s 内此力的冲量 I = ______ N·s。',
             'blanks': [{'answer': '68', 'tolerance': 0.5}],
             'explanation': 'I = ∫₀²(30 + 4t)dt = 30×2 + 2×2² = 60 + 8 = 68 N·s。（答案按公式推定，依据同上）'},
            {'type': 'calculation',
             'question': '［教材习题 3-10］一质量为 51.0 kg 的人从高空竖直跌落，因安全带保护最终被悬挂住。已知跌落距离为 2.0 m，安全带弹性缓冲作用时间为 0.50 s。求安全带对人的平均冲力（取 g = 9.8 m/s²，结果保留整数，单位 N）。',
             'answer': 1138, 'unit': 'N', 'tolerance': 15,
             'solution': '跌落 2.0 m 后的速率 v = √(2gh) = √(2×9.8×2.0) ≈ 6.26 m/s。缓冲过程中由动量定理（取向上为正）：(F̄ − mg)t = 0 − (−mv)，得 F̄ = mg + mv/t = 51.0×9.8 + 51.0×6.26/0.50 ≈ 500 + 639 ≈ 1138 N，约为体重的 2.3 倍——这就是高空作业必须系安全带、且安全带要有缓冲的原因。（答案按公式推定，依据同上）'},
            {'type': 'qa',
             'question': '［教材问题 3-4］一人在帆船上用电动鼓风机正对帆鼓风，试图使帆船前进，但他发觉船非但不前进，反而缓慢后退，这是为什么？',
             'rubric': '指出鼓风机—帆—船属同一系统，鼓风对帆的力是内力，不能改变系统总动量（4 分）；说明船缓慢后退的原因：鼓风机吸入前方空气向后排出，相当于向后的喷气反冲，帆无法全部拦截气流动量（4 分）；给出正确做法：撤掉帆，直接向后鼓风可获得向前的反冲（2 分）',
             'reference': '把鼓风机、帆和船视为一个系统，鼓风机吹向帆的风施加的力是系统内力，内力不改变系统总动量，所以这种装置原则上不能使船前进。而鼓风机工作时从前面吸气、向后排气，相当于一台向后喷气的装置；若帆不能完全挡下这股气流（气流动量有净向后的泄漏），船反而会缓慢后退。真要利用鼓风机前进，应当撤去帆、让鼓风机直接向后鼓风，靠反冲获得向前的动量。',
             'maxScore': 10},
         ]},
        {'title': '第 2 次作业（3-4 ～ 3-6 动能定理·势能·机械能守恒）',
         'dueDate': '2026-10-16T23:59:59+08:00',
         'items': [
            {'type': 'choice',
             'question': '［教材习题 3-3］对功的概念有以下几种说法：(1) 保守力做正功时，系统内相应的势能增加；(2) 质点运动经一闭合路径，保守力对质点做的功为零；(3) 作用力和反作用力大小相等、方向相反，所以两者所做功的代数和必为零。下列判断正确的是（　）',
             'options': ['(1)、(2) 是正确的', '(2)、(3) 是正确的', '只有 (2) 是正确的', '只有 (3) 是正确的'],
             'answer': 2,
             'explanation': '选 C。(1) 错：由 W = −ΔE_p，保守力做正功时势能减少；(2) 对：保守力沿任意闭合路径一周做功为零（式 3-16）；(3) 错：作用力与反作用力作用在不同物体上，两物体位移一般不同，功的代数和不一定为零（如子弹穿木块，一对摩擦力做功之和为负）。（上册无答案册，本答案按概念推定）'},
            {'type': 'fill',
             'question': '［教材习题 3-24 改编］一质量为 0.20 kg 的小球系在长为 2.00 m 的细绳下端，绳上端固定于天花板。把小球移至绳与竖直方向成 30° 角处由静止放开。则在最低点时小球的动能为 ______ J，细绳的张力为 ______ N（取 g = 9.8 m/s²，均保留 2 位小数）。',
             'blanks': [{'answer': '0.53', 'tolerance': 0.02}, {'answer': '2.49', 'tolerance': 0.05}],
             'explanation': '下落高度 h = l(1 − cos30°) = 2×0.134 = 0.268 m。机械能守恒：E_k = mgh = 0.20×9.8×0.268 ≈ 0.53 J；v² = 2gh ≈ 5.25 (m/s)²。最低点法向方程 F_T − mg = mv²/l，得 F_T = 0.20×9.8 + 0.20×5.25/2.00 ≈ 1.96 + 0.53 ≈ 2.49 N。（答案按公式推定，依据同上）'},
            {'type': 'calculation',
             'question': '［教材习题 3-19 改编］质量 m = 3.0 kg 的质点在外力 F 作用下沿 x 轴运动，F 随距离线性减小：x = 0 时 F = 60 N，x = 2.0 m 时 F = 0。t = 0 时质点在原点且初速为零。求质点运动到 x = 2.0 m 处时的速率（保留 2 位小数，单位 m/s）。',
             'answer': 6.32, 'unit': 'm/s', 'tolerance': 0.05,
             'solution': '变力做功等于 F-x 图线下（三角形）面积：W = ½×F₀×L = ½×60×2.0 = 60 J。由动能定理 ½mv² = W，v = √(2×60/3.0) = √40 ≈ 6.32 m/s。（答案按公式推定，依据同上）'},
            {'type': 'qa',
             'question': '［教材问题 3-12］有人认为：「质点系内各质点间相互作用的内力总是成对出现、大小相等方向相反，因而所有内力做功相互抵消，质点系的总动能增量等于外力对质点系做的功。」这与质点系动能定理不符，错误出在哪里？',
             'rubric': '明确指出「内力做功相互抵消」不成立（2 分）；指出一对内力大小相等方向相反，但分别作用在两个质点上，两质点的位移一般不同（4 分）；故一对内力的功之和一般不为零（可举爆炸、两物体间摩擦等例）（3 分）；结论：总动能增量 = 外力功 + 内力功之和（1 分）',
             'reference': '错误在于把「内力的矢量和为零」误当成「内力做功之和为零」。一对内力虽然大小相等、方向相反，但它们分别作用在两个不同的质点上，而两个质点的位移一般并不相同，所以这对内力所做的功不一定抵消。例如炸弹爆炸时，内力（火药推力）对两块弹片都做正功，系统总动能明显增加。因此质点系的动能增量应等于外力做的功与内力做的功之和，即式(3-21)。',
             'maxScore': 10},
         ]},
        {'title': '第 3 次作业（3-7 ～ 3-9 碰撞·能量守恒·质心）',
         'dueDate': '2026-10-23T23:59:59+08:00',
         'items': [
            {'type': 'choice',
             'question': '［教材习题 3-4］质量分别为 m₁ 和 m₂ 的物体 A、B 置于光滑桌面上，A、B 之间连一轻弹簧；另有质量为 m₁、m₂ 的物体 C、D 分别置于 A、B 之上，A 与 C、B 与 D 之间的摩擦因数均不为零。先用外力相向推压 A、B 使弹簧压缩，然后撤去外力，则在 A、B 弹开的过程中，对 A、B、C、D 及弹簧组成的系统有（　）',
             'options': ['动量守恒，机械能守恒', '动量不守恒，机械能守恒', '动量不守恒，机械能不守恒', '动量守恒，机械能不一定守恒'],
             'answer': 3,
             'explanation': '选 D。桌面光滑，系统在水平方向不受外力（外力仅为竖直方向的重力与支持力，互相平衡），故动量守恒。弹开过程中，若 C、D 与 A、B 之间无相对滑动，则静摩擦不做功、机械能守恒；若发生相对滑动，滑动摩擦生热、机械能不守恒。题设不能保证无相对滑动，故机械能不一定守恒。（上册无答案册，本答案按概念推定）'},
            {'type': 'fill',
             'question': '［教材习题 3-34 改编］一个电子与一个原来静止的氢原子发生对心弹性碰撞，氢原子质量约为电子质量的 1840 倍。电子动能中传递给氢原子的能量约占 ______ %（保留 2 位小数）。',
             'blanks': [{'answer': '0.22', 'tolerance': 0.03}],
             'explanation': '对心弹性碰撞中入射粒子损失能量的份额为 ΔE_k/E_k = 4m₁m₂/(m₁+m₂)² = 4×1×1840/(1841)² ≈ 2.17×10⁻³ ≈ 0.22%。可见电子与重原子弹性碰撞时几乎不损失能量。（答案按公式推定，依据同上）'},
            {'type': 'calculation',
             'question': '［教材习题 3-6］一架以 3.0×10² m/s 速率水平飞行的飞机，与一只身长 0.20 m、质量 0.50 kg 的飞鸟相撞，撞后飞鸟与飞机同速（飞鸟原有速率可忽略）。碰撞时间用飞鸟身长除以飞机速率估算。求飞鸟对飞机的冲击力（结果用科学记数法数值填写，单位 N，即填 2.25×10⁵ 的数值部分 225000）。',
             'answer': 225000, 'unit': 'N', 'tolerance': 8000,
             'solution': 'Δt = 0.20/300 ≈ 6.67×10⁻⁴ s。由动量定理 F̄·Δt = mv − 0，F̄ = 0.50×300/(6.67×10⁻⁴) ≈ 2.25×10⁵ N——相当于 23 吨重物的重力！可见高速物体与飞鸟、小石子相撞极其危险（飞机风挡、高铁前窗的设计都要考虑这一点）。（答案按公式推定，依据同上）'},
            {'type': 'qa',
             'question': '［教材问题 3-22］在宇宙空间站外，两位宇航员甲和乙漂浮在太空中。起先甲将扳手扔给乙，过后乙又将此扳手扔还给甲。试问他们的质心如何运动？',
             'rubric': '明确质心保持原有运动状态（静止或匀速直线运动）不变（4 分）；指出甲乙与扳手组成的系统不受外力，互扔扳手是系统内力作用（3 分）；说明虽然甲、乙各自因扔/接扳手而来回漂移，但质心位置的运动不变（3 分）',
             'reference': '以甲、乙和扳手为一个系统，太空中不受外力（重力在此问题中提供环绕地球的向心力，局部失重视为自由漂浮），互扔扳手纯属系统内力作用。由质心运动定理 F^ex = m′a_C，合外力为零则 a_C = 0，系统质心保持原来的静止或匀速直线运动状态不变。过程中甲扔出扳手时向后退、乙接住时向后飘，乙扔还、甲再接住时各自又反向漂移，但三者质心的运动自始至终不变。',
             'maxScore': 10},
         ]},
    ]
}

# ============================================================
# 配套视频（B 站 BV1eK4y1E7Cb 全 89 集，2026-08-21 经 ?p=8 选集列表复核：
# p=8「3.1质点和质点系的动量定理」39:27、p=9「3.2动量守恒定律 动能定理」33:00、
# p=10「3.3保守力 势能 成对力的功」50:42、p=11「3.4功能原理 机械能守恒定律」48:51、
# p=12「3.5碰撞 碰撞定律」49:15。
# 编号说明：视频标题中的 3.x 是课程讲次编号，与教材小节号含义不同；
# 卡片标题不显示讲次编号，以教材小节号标注覆盖范围。
# ============================================================
BVID_MWW = 'BV1eK4y1E7Cb'

def video_block(page, part_title, covers, duration, session, extra_note=''):
    link = 'https://www.bilibili.com/video/%s?p=%d' % (BVID_MWW, page)
    return {'type': 'video', 'source': 'bilibili', 'bvid': BVID_MWW, 'page': page,
            'title': '📺 视频学习：' + part_title,
            'caption': ('东北大学《大学物理》MOOC 课堂录播（马文蔚《物理学》配套课程），%s 配套；'
                        '本讲对应教材 %s，时长 %s。%s'
                        '注意：视频标题里的 3.x 是该课程的讲次编号，与教材小节号含义不同，'
                        '请以本卡片标注的教材小节为准。'
                        '<a href="%s" target="_blank" rel="noopener">在 B 站打开本讲 ↗</a>'
                        '（嵌入加载失败、或想看弹幕与讲义时点此）'
                        ) % (session, covers, duration, extra_note, link)}

# 交互积木插入位置：before_section → 在该节标题积木之前插入（即上一节末尾）
INSERTS = {
    '3.2': [  # 3-1 结束后
        video_block(8, '质点和质点系的动量定理', '3-1 质点和质点系的动量定理（冲量·动量定理·质点系）', '39:27', '第 1 次课'),
    ],
    '3.3': [  # 3-2 结束后
        video_block(9, '动量守恒定律（含动能定理）',
                    '3-2 动量守恒定律；本讲后半的动能定理内容对应 3-4 节，学到 3-4 时可回看本讲后半段',
                    '33:00', '第 1 次课'),
    ],
    '3.6': [  # 3-5 结束后
        video_block(10, '保守力 势能', '3-5 保守力与非保守力 势能（做功特点·三种势能·势能曲线）', '50:42', '第 2 次课'),
    ],
    '3.7': [  # 3-6 结束后
        video_block(11, '功能原理 机械能守恒定律', '3-6 功能原理 机械能守恒定律（含宇宙速度）', '48:51', '第 2 次课'),
    ],
    '3.8': [  # 3-7 结束后：碰撞实验室仿真 + 视频
        {'type': 'simulation', 'simId': 'collision-lab',
         'title': '碰撞实验室',
         'hint': '调节两滑块的质量与初速度，选择完全弹性或完全非弹性碰撞，观察碰后速度；下方实时校验动量是否守恒、动能损失多少。试试 m₁ = m₂（交换速度）、m₂ ≫ m₁（原速弹回）与 m₂ ≪ m₁（小球以近两倍速飞出）三种极限情形。'},
        video_block(12, '碰撞 碰撞定律', '3-7 完全弹性碰撞 完全非弹性碰撞', '49:15', '第 3 次课'),
    ],
}

# 3-10 结束后（正文末尾）：无新增视频（3-8/3-9/3-10 无单独讲次）
TAIL_MEDIA = []

# ============================================================
def main():
    lines = MD.read_text(encoding='utf-8').splitlines()
    blocks = parse(lines)
    blocks = audit_figures(blocks)

    # ---- 交互积木插入 ----
    out = []
    for b in blocks:
        if b['type'] == 'section' and b['number'] in INSERTS:
            out.extend(INSERTS[b['number']])
        out.append(b)
    out.extend(TAIL_MEDIA)
    HOMEWORK['socratic'] = SOCRATIC
    out.append(HOMEWORK)
    out.insert(0, INTRO)

    # ---- 拷贝插图 ----
    ASSET.mkdir(parents=True, exist_ok=True)
    nfig, missing = 0, []
    for b in out:
        if '_srcfile' in b:
            name = b['_srcfile']
            src = find_fig(name)
            if src:
                if not (ASSET / name).exists():   # 已存在则跳过（保留人工裁剪版，如图3-25）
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
        'id': 'ch03',
        'title': '动量守恒定律和能量守恒定律',
        'subject': 'mechanics',
        'chapter': 3,
        'week': 'Week 3',
        'difficulty': '★★★☆☆（守恒律的条件判断与综合应用，是期中期末的核心考点）',
        'source': '马文蔚《物理学》第七版 第三章（OCR fixed 版转换 + 人工精选作业）',
        'prev': {'id': 'ch02', 'number': 2, 'title': '牛顿运动定律'},
        'next': {'id': 'ch04', 'number': 4, 'title': '刚体转动和流体运动'},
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
