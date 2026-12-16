#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
md2blocks_ch04.py — 马文蔚《物理学》第 4 章 OCR(fixed 版) → 积木 JSON 转换器

输入：大学物理课本ocr工程/vol1/chapters/04_第四章_刚体转动和流体运动_fixed.md
输出：data/chapters/ch04.json
另：拷贝全部引用插图到 assets/images/ch04/（figures/ 与 images/ 两个源目录）

与 md2blocks_ch03.py 同管线，本章差异：
  - 全章 9 节（4-1 ~ 4-9），其中 4-6、4-7 为星号节选学：节正则兼容星号前缀
  - 例题 14 道（4-1×2 / 4-2×5 / 4-3×4 / 4-5×3），编号每节重启 → 标题带小节号
  - fixed 版缺失：表 4-2 转动惯量表（OCR 未提取 → 按教材标准表述补全表格积木）、
    图 4-19（4-2 例4 细杆倒下）与图 4-30（4-5 例1 圆盘垂绳）两图无提取 → 程序化补绘
  - 图 4-27（4-3 例4 跷板）OCR 错用了图 4-26 的同一张图 → 程序化补绘替换
  - 习题区只在未 fixed 版中保留，作业题面从原始 md 人工精选
"""
import json, re, shutil, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MD = ROOT / "大学物理课本ocr工程/vol1/chapters/04_第四章_刚体转动和流体运动_fixed.md"
FIGDIRS = [MD.parent / "figures", MD.parent / "images"]
OUT = ROOT / "data/chapters/ch04.json"
ASSET = ROOT / "assets/images/ch04"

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

EXAMPLE_STOP = {}

# 例题内孤儿段：子图标记 + 独立题注行（题注由 EXAMPLE_IMG_CAPTION 统一展示）
EXAMPLE_DROP_RES = [r'^\([a-z0-9]\)$', r'^图\s*4-\d+\S{0,20}$']

EXAMPLE_IMG_PREPEND = {}

# 例题图题注（独立题注行删除后统一由图注展示）
EXAMPLE_IMG_CAPTION = {
    'pages_100_150_036e5e9bdfcc90284a71331bd9800b97e3c9a0e6729c705360c3b33ea5739765.png':
        '图 4-17 均匀细棒的转动惯量',
    'pages_100_150_1d0bde498d98236a0d8d9670bb58908c6bd45518ad37e4e14972eefa69d84820.png':
        '图 4-18 计及滑轮质量的连接体',
    'pages_100_150_83266b38ee34a6c183d10a0d6a1064b907aa3f973b8a6690ca5440b9ffc1a518.png':
        '图 4-21(a) 穿在光滑圆环上的小球',
    'pages_100_150_8066b96e0e33c2a90d3bce9caecd4f0cda430129198d024ff149cbebd42798d2.png':
        '图 4-21(b)',
    'pages_150_200_5ed5e9442a4115debeb6a5ed898ba7859fa45376ab70357140101fac02455cbb.png':
        '图 4-32(a) 木板固定，圆柱体受水平力 F 作纯滚动',
    'pages_150_200_1901bc7e80bf3f3cf622c9f1cb8757e2b8300c68490d0ec3a339999230fbd36b.png':
        '图 4-32(b) 木板在水平恒力 F′ 作用下运动',
    'pages_150_200_975f36996601f580b06b3cdc30a05a9ce85297b43a68fbfa95f26316f8a80078.png':
        '图 4-32(c) 圆柱体与木板的隔离体受力分析',
}

# 例题内全局撤下图（目检 2026-08-21 确认错置/重复，两处出现均错误）：
#   804302a4 — 「质点运动 vs 刚体定轴转动」对照表位图，与原生表 4-3 重复
#   4986b84f — OCR 题注标「图 4-22 登月飞船」但内容是杆转动示意，内容与题注不符、归属不明（铁规矩：不确定不放）
#   1d002eae — 悬杆击球图，OCR 同时错锚到 4-3 例3（应为图 4-26 小虫爬杆）与例4（应为图 4-27 跷板）
EXAMPLE_IMG_DROP = {
    'pages_150_200_804302a4cf59b6e1a118d40aae67324072e509af117d780d80b36ddb3d4763e4.png',
    'pages_100_150_4986b84f8f10d38d59a25f19a8f13a30365995c83e5fe97b9d0598c8e98a7bb4.png',
    'pages_100_150_1d002eae71801a7a7b3e331ebf829ca63a32cd62794a5a683ba332472092d87c.png',
}

# 解答内图移到题面（题面引用该图；由 EXAMPLE_PROB_PREPEND 补入题面开头）
EXAMPLE_IMG_DROP_IN_SOL = {
    'pages_100_150_e932adf0bdf3849a2421d69fd369a5934534035903035518670c1d55e07bb7ff.jpg',   # 图 4-14 → 4.2 例1 题面
    'pages_150_200_e63471a4242aac54cc69578c75bed89b29bd043d9d46725eccffc6da79e519a9.png',   # 图 4-30 → 4.5 例1 题面
    'pages_150_200_53f8f692c1c1caffaa0c97561a1365e352a9ae11eab6e3b35938ed7c7dbebeee.png',   # 图 4-31 → 4.5 例2 题面
}

def _ex_img(name, cap, w='60%'):
    return ['<img src="assets/images/ch04/%s" style="max-width:%s">' % (name, w),
            '<div class="figcap">%s</div>' % cap]

# 缺图/错图例题：题面开头补入正确插图（key = 小节:例号）
EXAMPLE_PROB_PREPEND = {
    '4.2:1': _ex_img('pages_100_150_e932adf0bdf3849a2421d69fd369a5934534035903035518670c1d55e07bb7ff.jpg',
                     '图 4-14 三峡大坝受力分析', '80%'),
    '4.2:4': _ex_img('fig4_19_drawn.png',
                     '图 4-19 细杆绕铰链 O 由竖直位置倒下（OCR 未提取，本站按题面补绘）', '45%'),
    '4.3:2': _ex_img('fig4_22_drawn.png',
                     '图 4-22 登月飞船变轨：A 点沿位矢向外喷气，椭圆轨道转移至 B 点，OA⊥OB（OCR 未提取，本站按题面补绘）', '55%'),
    '4.3:3': _ex_img('fig4_26_drawn.png',
                     '图 4-26 小虫爬杆：细杆静止于水平位置，小虫以 v₀ 落在距 O 点 l/4 处（OCR 原图错置，本站按题面补绘）', '60%'),
    '4.3:4': _ex_img('fig4_27_drawn.png',
                     '图 4-27 跷板演员：M 自高 h 处自由下落到 A 端，B 端演员 N 被弹起（OCR 原图错置，本站按题面补绘）', '55%'),
    '4.5:1': _ex_img('pages_150_200_e63471a4242aac54cc69578c75bed89b29bd043d9d46725eccffc6da79e519a9.png',
                     '图 4-30 绳索绕圆盘垂挂下落（溜溜球）', '40%'),
    '4.5:2': _ex_img('pages_150_200_53f8f692c1c1caffaa0c97561a1365e352a9ae11eab6e3b35938ed7c7dbebeee.png',
                     '图 4-31 圆盘沿斜面纯滚动', '55%'),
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
                    out.append('<img src="assets/images/ch04/%s" style="max-width:60%%">' % name)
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
    cur_section = '4.0'
    pending_table_caption = None

    def flush_para(buf):
        nonlocal pending_table_caption
        if not buf:
            return
        text = ' '.join(x.strip() for x in buf if x.strip())
        if not text:
            return
        mb = re.match(r'^\*\*(表\s*4-\d+[^*]*)\*\*$', text)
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

        # ---- 节标题：## 4-1 … ## 4-9（兼容星号节 ## \*4-6）----
        msec = re.match(r'^##\s+\\?(\*?)4-(\d+)\s+(\S.*)$', st)
        if msec:
            star, snum, stitle = msec.group(1), msec.group(2), msec.group(3).strip()
            cur_section = '4.' + snum
            blocks.append({'type': 'section', 'number': cur_section,
                           'title': ('＊' if star else '') + stitle})
            i += 1
            continue

        if st.startswith('## '):
            h = st[3:].strip()
            if h.startswith('第四章'):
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
                           'src': 'assets/images/ch04/%s' % name,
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
    'pages_100_150_49682115a27d46ee0bd65d6f2ea2019a74f8fde60178c85a709336adb0296bff.png':
        '图 4-1 刚体的平动与转动',
    'pages_100_150_0791b849031375f4a0c2851ed3a62586f6031356c10c9724bd3c89e9b29a2096.jpg':
        '图 4-2 刚体的运动可看成平动与转动的合成（圆盘纯滚动）',
    'pages_100_150_52faece759346c0d8e34156f38acd3124a4e26e6dfd9bd082ede732d61041390.png':
        '图 4-3(a) 刚体绕定轴转动',
    'pages_100_150_3f12b452c46e7bb1fb9d81021bcf97a7808d5653b48bb55dcafe484ab65a0cc1.png':
        '图 4-3(b) 参考平面与角坐标 θ',
    'pages_100_150_e1530349b7b5226ecff2f41844e13e7a70760275b3ccf0d5dc07a7ad9113e74d.png':
        '图 4-4 角速度：角位移 dθ',
    'pages_100_150_7a539eeefd78353e02ec756ef89b0d1712410dda282915c551a10cf5e7de1e46.png':
        '图 4-5(a) 逆时针转动（ω > 0）',
    'pages_100_150_1223824daecd77c73b5d7f76950fed79c25035a7a55c4c83836d7e58dcc7df0c.png':
        '图 4-5(b) 顺时针转动（ω < 0）',
    'pages_100_150_477b16d464b538bd329e73777e05b14e5debf7004c6b0a66e2492d42baf1b8d9.png':
        '图 4-6 角速度矢量的方向（右手螺旋定则）',
    'pages_100_150_fa10d3e0f6ebcc02b9789194e4bc9678f1bb78ccd4f5882cf9a39ee9d6463257.png':
        '图 4-7(a) 加速转动（ω₂ > ω₁，α > 0）',
    'pages_100_150_342e1f13a893cfee17c8097c0b9e086a8dbcf9900decdc900347bf07bba2e77e.png':
        '图 4-7(b) 减速转动（ω₂ < ω₁，α < 0）',
    'pages_100_150_18bbd168e58b2f47642773a115e0b7ec9a5cb8f3dd69d90ca62b8103814ff553.png':
        '图 4-8 角量和线量的关系',
    'pages_100_150_0333b56e06ae10a47b32b8c411f7c0addcbc20472d30ccdc81247cd48035b496.png':
        '图 4-9 力矩（力臂 d = rsinθ）',
    'pages_100_150_9ce1e7390d8f4558ed22c71ec38af1d8f874e431382c0daad427aa0a91965e71.png':
        '图 4-10 绕定轴转动时力矩的正负（图示 M < 0 情形）',
    'pages_100_150_71b9e2daac3e68ceb2548bca497b9e9db1a3c32afdbcb5bb3d8a4e62c6379b49.png':
        '图 4-11 确定力矩方向的右手螺旋定则',
    'pages_100_150_ce08160ef4b75c054ecf7ebf4215077cf69ad358217b1613e814839733e222a0.png':
        '图 4-12 几个力作用在绕定轴转动刚体上的合力矩',
    'pages_100_150_57466ad53f85d0bd3e09358cf84ec2ea1d17727f1ccea13627a0b5b1669a4d8b.png':
        '图 4-13 内力对转轴的力矩（合内力矩为零）',
    'pages_100_150_217e46cf2f31e63c87b94a00d34e6b638edf7442facc78f4b0a6ed8136aa2bd8.png':
        '图 4-15 转动定律的推导',
    'pages_100_150_57e275133155beb69047a72c0246a80f9a66935cb8dcfe0d782f899f6582e85d.png':
        '图 4-20 质点的角动量',
    'pages_100_150_0434c0419bd0260e814022a5c8d542b097d157720ddf8af0cbfedc13ad3c00b8.png':
        '图 4-23 刚体的角动量',
    'pages_100_150_db4ca60224bf59677d76464a0ab0a4812b402068ad96b9f27aca78d0bb2afc08.jpg':
        '图 4-24 角动量守恒定律的演示（转台哑铃）',
    'pages_100_150_69abb980cbde9a7e76ca22d93da774b2e0bbd989a0da5a335fd9e49f1043b55e.png':
        '图 4-25 空间各向同性',
    'pages_100_150_d722fae60f156d5961d21a7ac959ef9be744efa1102814fb0b11e6f535d73d66.png':
        '图 4-28 力矩做功',
    'pages_150_200_e6f6482ab07e411c2916095d4af7cdb75ed28f144ca70cd85689c19495370a9b.jpg':
        '图 4-33 陀螺进动示意图',
    'pages_150_200_b01bf7c5956bb88fcde95e3fa012162f1eb20b6b4f9ab6705e2a6a3319f9ffb4.jpg':
        '图 4-34 利用陀螺进动实现航天器调姿',
    'pages_150_200_b30c1b5b99e3a9e7c307f096c6ddc44de89e8ed98240d72aec8dda431bb5b858.png':
        '图 4-36(c) 流体绕过流线型物体的流线',
    'pages_150_200_40da24ad2413e3285680e1dc46ca10f8bb5ffc1a7dec18ebb26c5a52328c7d86.png':
        '图 4-37 紊流',
    'pages_150_200_cc2f2d78009cfe62ea9d6aaaaf87bb304f04d05ebbc1fea97f850b43f01f764c.png':
        '图 4-39 推导伯努利方程用图',
    'pages_150_200_4846faf5427158033c2b2adfc0fbe32f00c8d642b359de25ed5168a600235aa4.png':
        '图 4-40 喷雾器',
    'pages_150_200_b98ccbd605b934c44e1ffead905f5b7767e5aeab13152df289c7237d29f4b91a.png':
        '图 4-41(a) 小孔流速',
    'pages_150_200_27962503eb541cdb6e65e894f63977132b002b0890b2ae67188b370a3fa3bddb.png':
        '图 4-41(b) 小孔附近的流线分布',
    'pages_150_200_b85e1c944dd0b385030afb5bcc29e06faf2fb9686690d129f8c4dc24d338f1b8.png':
        '图 4-42 匀质球壳与球外质点间的引力',
    'pages_150_200_c541645836ed1777359af8d50bb0caaf069e9dd9a6af6a3be1e4888fa2da3459.png':
        '图 4-43 行星的运动',
    'pages_150_200_5263d2f593e283e9a83a32e333d02639939eee20ea3e7c82293a5171a0fa22c5.png':
        '图 4-44 行星的径向速度与横向速度',
    'pages_150_200_c7be8d48c1e6da147e52298b57c8209afa45061ff016a418bd85638f20092f7c.png':
        '图 4-45 速度的相对性',
    'pages_150_200_faf5b6f0920754b10a09ea96f7c50e72eb48a2302c209df0fa5886262b1d7085.jpg':
        '图 4-46 藤黄粒子在水中运动的随机性（布朗运动）',
    'pages_150_200_6c65e206c0b099b0013c07e1b32fada9244751ef2e199fb67e03299e67ae9b9a.png':
        '图 4-47 经典力学的能量连续性（单摆摆角连续减小）',
}

FIG_REMOVE = {
    # 目检 2026-08-21：式(4-2) 角加速度定义的公式渲染位图（公式积木已存在）
    'pages_100_150_5fe472bd0ef504895a1a0d55abb926908b4fe99333f24e0db74fa15cd0751c6d.png',
    # 二维码（扫码资源），非教学插图
    'pages_150_200_5b6d4bdf2cf8e163792ae39bf9a10877cface582777d3f02e22d56ef7768f8bf.png',
}

# 图槽替换：OCR 锚点处的位图与正文图号不符，按目检结论换为正确图（含本站补绘）
_F435 = 'pages_150_200_f1dcf31ff2092037332c94b750c09db0f119536cac12a391726d6d00ee2088c7.png'   # 流线绕圆柱 → 实为图 4-36(a)
_F38 = 'pages_150_200_e9c94bc5b280a3c51a03c8f7aa2a32d216935dbaefd2b595302392c7e1691b5c.png'    # 流管 → 实为图 4-38
_F39D = 'pages_150_200_4ca2fd024335a5eac53cce26bbc49248477e247cb003ee218fded22332c19791.png'   # 图 4-39 局部细节（冗余，槽位移交图 4-36(b)）
_F36B = 'pages_150_200_9f5a163c4b150a28459d99bd31753b3474bfdc285bae94464afda65afd6c41c9.png'   # 障碍物绕流 → 实为图 4-36(b)
_F416 = 'pages_100_150_c9b1cc0782e57b31304184a81bf1b8348136abfc63e569a4493f26c0520ed7fe.jpg'   # 平行轴定理公式位图

def _fig(src, cap):
    return {'type': 'figure', 'src': 'assets/images/ch04/%s' % src, 'caption': cap}

FIG_REPLACE = {
    _F416: [_fig('fig4_16_drawn.png',
                 '图 4-16 平行轴定理：z 轴与过质心的 z_C 轴平行、间距 d（OCR 仅提取到公式位图，本站补绘示意图）')],
    _F435: [_fig('fig4_35_drawn.png',
                 '图 4-35 流线的画法：流线上每一点的切线方向即该点处流体微元的速度方向（OCR 未提取，本站按正文表述补绘）')],
    _F38: [_fig('fig4_36a_original.png',
                '图 4-36(a) 流体绕过圆柱体的流线（archive 教材原图扫描件；第二轮复检撤下 tex 臆造重绘）')],
    _F39D: [_fig('fig4_36b_original.png',
                 '图 4-36(b) 流体绕过垂直于流体的平板的流线（archive 教材原图扫描件；第二轮复检撤下 tex 臆造重绘）')],
    _F36B: [_fig('fig4_38_original.png',
                 '图 4-38 流管：ΔS₁v₁ = ΔS₂v₂（archive 教材原图扫描件；第二轮复检撤下 tex 臆造重绘）')],
    # 图 4-36(c)/4-37：fixed 版 tex 重绘均为波浪线臆造，撤下换 archive 原图扫描件
    'pages_150_200_b30c1b5b99e3a9e7c307f096c6ddc44de89e8ed98240d72aec8dda431bb5b858.png':
        [_fig('fig4_36c_original.png',
              '图 4-36(c) 流体绕过流线型物体的流线（archive 教材原图扫描件；第二轮复检撤下 tex 臆造重绘）')],
    'pages_150_200_40da24ad2413e3285680e1dc46ca10f8bb5ffc1a7dec18ebb26c5a52328c7d86.png':
        [_fig('fig4_37_original.png',
              '图 4-37 紊流：平板后缘流线断裂、回旋（archive 教材原图扫描件；第二轮复检撤下 tex 臆造重绘）')],
    # 第二轮内容目检再增 4 张：tex 重绘丢失关键物理要素（h₁h₂/速度分解/喉部压强/轨道与 v）→ 换 archive 原图
    'pages_150_200_cc2f2d78009cfe62ea9d6aaaaf87bb304f04d05ebbc1fea97f850b43f01f764c.png':
        [_fig('fig4_39_original.png',
              '图 4-39 推导伯努利方程用图：倾斜流管两截面的 ΔS、v、p、h、Δl（archive 教材原图扫描件）')],
    'pages_150_200_4846faf5427158033c2b2adfc0fbe32f00c8d642b359de25ed5168a600235aa4.png':
        [_fig('fig4_40_original.png',
              '图 4-40 喷雾器：喉部 B 处流速大压强小，液体自 C 被吸上（archive 教材原图扫描件）')],
    'pages_150_200_c541645836ed1777359af8d50bb0caaf069e9dd9a6af6a3be1e4888fa2da3459.png':
        [_fig('fig4_43_original.png',
              '图 4-43 行星的运动：太阳 m′ 位于原点，行星 m 的位矢 r、速度 v 与 e_r/e_θ（archive 教材原图扫描件）')],
    'pages_150_200_5263d2f593e283e9a83a32e333d02639939eee20ea3e7c82293a5171a0fa22c5.png':
        [_fig('fig4_44_original.png',
              '图 4-44 行星的径向速度与横向速度：dr e_r 与 r dθ e_θ，v 分解为 v_r/v_θ（archive 教材原图扫描件）')],
    # 图 4-41(b)：fixed 版自带重绘丢失流线（正文明确「实际流线分布大致如图4-41(b)所示」）
    # → 撤下重绘：四条流线过孔收缩、S₂′ 处平行
    'pages_150_200_27962503eb541cdb6e65e894f63977132b002b0890b2ae67188b370a3fa3bddb.png':
        [_fig('fig4_41b_redraw.png',
              '图 4-41(b) 小孔附近的流线分布：流线自容器深处向小孔汇聚，'
              '出射流束收缩，至截面 S₂′ 处流线平行（fixed 版重绘丢失流线，按教材重绘）')],
}

# 图 4-47（单摆）OCR 锚在 4-9 节「高速动能」讨论中间，实际讨论在图 4-46（布朗运动）之后 → 后移
FIG_MOVE_AFTER = {
    'pages_150_200_6c65e206c0b099b0013c07e1b32fada9244751ef2e199fb67e03299e67ae9b9a.png':
        'pages_150_200_faf5b6f0920754b10a09ea96f7c50e72eb48a2302c209df0fa5886262b1d7085.jpg',
}

EXTRA_FIG_AFTER = {}

TEXT_DROP_RES = [
    r'^\([a-z]\)$',
    r'^图\s*4-47\s*经典力学的$',   # 图 4-47 后移后残留的半截孤儿题注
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
                out.append(EXTRA_FIG_AFTER[nm0])
                print('  [插图审查] 插入补绘图：%s' % EXTRA_FIG_AFTER[nm0]['src'], file=sys.stderr)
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
# 表 4-2 补全（OCR 未提取表格内容；按教材标准表述重建）
# ============================================================
TABLE_4_2 = {
    'type': 'table',
    'caption': '表 4-2 几种刚体的转动惯量（OCR 未提取表格内容，本站按教材标准表述补全）',
    'headers': ['刚体（质量 m）', '转轴', '转动惯量 J'],
    'rows': [
        ['细棒（长 l）', '通过中心与棒垂直', '$\\frac{1}{12}ml^2$'],
        ['细棒（长 l）', '通过端点与棒垂直', '$\\frac{1}{3}ml^2$'],
        ['细圆环（半径 R）', '通过中心与环面垂直', '$mR^2$'],
        ['均匀圆盘／圆柱（半径 R）', '通过中心与盘面垂直', '$\\frac{1}{2}mR^2$'],
        ['均匀球体（半径 R）', '沿直径', '$\\frac{2}{5}mR^2$'],
        ['薄球壳（半径 R）', '沿直径', '$\\frac{2}{3}mR^2$'],
    ],
}

def insert_table_4_2(blocks):
    out = []
    for b in blocks:
        out.append(b)
        if b['type'] == 'text' and re.match(r'^<p>表\s*4-2\s*几种刚体的转动惯量\s*</p>$', b.get('html', '')):
            out.append(TABLE_4_2)
            print('  [表格补全] 表 4-2 转动惯量表已重建', file=sys.stderr)
    return out

# ============================================================
# 人工精选区：导览 / 苏格拉底话题 / 作业
# ============================================================
INTRO = {
    'type': 'intro',
    'summary': '本章把质点力学推广到刚体：先建立定轴转动的运动学（角坐标、角速度、角加速度及角量与线量的关系），再引入力矩与转动惯量、建立转动定律；随后沿时间累积得到角动量定理与角动量守恒定律，沿空间累积得到力矩做功与转动动能定理；进而讨论刚体的平面平行运动（纯滚动）、进动现象、理想流体与伯努利方程、万有引力的牛顿命题，最后回顾经典力学的成就与适用范围。',
    'prerequisites': ['第 1 章圆周运动的角量描述', '第 2 章牛顿运动定律', '第 3 章动量守恒与机械能守恒、质心运动定理', '矢量的矢积'],
    'objectives': ['掌握角坐标、角速度、角加速度及角量与线量的关系', '掌握力矩的计算与转动定律 M = Jα', '会计算常见刚体的转动惯量并会用平行轴定理', '掌握角动量定理与角动量守恒的条件及应用', '掌握力矩做功、转动动能与刚体动能定理', '会用能量方法处理纯滚动等平面平行运动', '了解进动、伯努利方程与经典力学的适用范围']
}

SOCRATIC = {
    'type': 'socratic',
    'chapter': '4 刚体转动和流体运动',
    'sessions': [
        {'label': '第 1 次课讨论（4-1 ～ 4-2 转动运动学·力矩·转动定律）',
         'topics': [
            {'title': '用棒打岩石，怎样才能不震手？（教材问题 4-9）',
             'question': '一人手持长为 l 的棒的一端打击岩石，若打击点选得不好，手会受到剧烈冲击。应当用棒的哪一点去击石？追问：打击瞬间棒绕手（转轴）转动，角动量定理给出什么？岩石对棒的冲力会使棒的质心获得速度，手若「无感」，说明手处受到的附加冲击力为零——这要求打击点、质心、转轴三者满足什么关系？（提示：设打击点距手为 x，联立角动量定理与质心运动定理，令手处冲量为零，可推出 x = 2l/3——这就是「打击中心」）'}
         ]},
        {'label': '第 2 次课讨论（4-3 ～ 4-4 角动量·转动动能）',
         'topics': [
            {'title': '猫从高处落下总能四脚着地，违反角动量守恒吗？',
             'question': '猫由静止下落时总角动量为零，它却能在空中翻身四脚着地——这似乎违反角动量守恒定律。猫是怎么做到的？追问：猫能把自己当作一个刚体吗（刚体的角动量 Jω 不变时 ω 才能变）？猫先弯腰把身体分成前后两段、让两段绕不同轴反向旋转，这招「绕开」了哪个前提？尾巴和前肢收展改变了什么、从而放大了什么？全程外力矩（重力对质心的力矩）为零吗？'}
         ]},
        {'label': '第 3 次课讨论（4-5 ～ 4-9 平面平行运动·流体·综合）',
         'topics': [
            {'title': '卫星窗口背着地球，宇航员怎样让窗口转向地球？（教材问题 4-14）',
             'question': '卫星绕地球运动，卫星上有一窗口背离地球。宇航员想靠自己的能力（不借助外部推力）让窗口朝向地球，该怎么办？追问：人—卫星系统外力矩为零，总角动量守恒意味着什么？宇航员在舱内走动或挥臂，卫星本体会怎样反向转动？为什么动作停下来后卫星也不再转？这与体操运动员空中调整姿态、与 4-6 节陀螺调姿有何异同？'}
         ]},
    ]
}

HOMEWORK = {
    'type': 'homework',
    'title': '本章作业',
    'allowRetry': 2,
    'showAnswerAfter': True,
    'batches': [
        {'title': '第 1 次作业（4-1 ～ 4-2 转动运动学·力矩·转动定律）',
         'dueDate': '2026-10-30T23:59:59+08:00',
         'items': [
            {'type': 'choice',
             'question': '［教材习题 4-1］两个力作用在一个有固定转轴的刚体上：(1) 这两个力都平行于轴作用时，它们对轴的合力矩一定是零；(2) 这两个力都垂直于轴作用时，它们对轴的合力矩可能是零；(3) 当这两个力的合力为零时，它们对轴的合力矩也一定是零；(4) 当这两个力对轴的合力矩为零时，它们的合力也一定是零。下列判断正确的是（　）',
             'options': ['只有 (1) 是正确的', '(1)、(2) 正确，(3)、(4) 错误', '(1)、(2)、(3) 都正确，(4) 错误', '(1)、(2)、(3)、(4) 都正确'],
             'answer': 1,
             'explanation': '选 B。(1) 对：力平行于轴时力臂为零，力矩必为零；(2) 对：垂直于轴且等大、反向、共线的两力力矩互相抵消，「可能」为零；(3) 错：合力为零的两力若组成力偶（等大反向不共线），合力矩不为零；(4) 错：合力矩为零的两力可以是任意一对同线反向力以外的组合，合力不一定为零。（上册无答案册，本答案按概念推定）'},
            {'type': 'fill',
             'question': '［教材习题 4-6］一汽车发动机曲轴的转速在 12 s 内由 1.2×10³ r/min 均匀增加到 2.7×10³ r/min。则曲轴转动的角加速度 α = ______ rad/s²（保留 2 位小数），在此时间内曲轴转了 ______ 圈（取整数）。',
             'blanks': [{'answer': '13.09', 'tolerance': 0.2}, {'answer': '390', 'tolerance': 2}],
             'explanation': 'ω₀ = 1200×2π/60 = 40π rad/s，ω = 2700×2π/60 = 90π rad/s。匀角加速：α = (ω − ω₀)/t = 50π/12 ≈ 13.09 rad/s²；θ = ω₀t + ½αt² = 480π + 300π = 780π rad，N = θ/2π = 390 圈。（答案按公式推定，依据同上）'},
            {'type': 'calculation',
             'question': '［教材习题 4-13］质量 m₁ = 16 kg 的实心圆柱体 A（半径 r = 15 cm）可绕固定水平轴转动，阻力忽略不计。一条轻绳绕在圆柱体上，另一端系质量 m₂ = 8.0 kg 的物体 B。求物体 B 由静止开始下降 1.0 s 后的距离（取 g = 9.8 m/s²，保留 2 位小数，单位 m）。',
             'answer': 2.45, 'unit': 'm', 'tolerance': 0.05,
             'solution': '对 B：m₂g − F_T = m₂a；对圆柱体（J = ½m₁r²）：F_T·r = Jα = ½m₁r²·(a/r)，即 F_T = ½m₁a。联立得 a = m₂g/(m₂ + m₁/2) = 8×9.8/(8+8) = 4.9 m/s²。下降距离 h = ½at² = ½×4.9×1² = 2.45 m（绳张力 F_T = 39.2 N）。（答案按公式推定，依据同上）'},
            {'type': 'qa',
             'question': '［教材问题 4-2］如果一个刚体所受合外力为零，其合外力矩是否也一定为零？如果一个刚体所受合外力矩为零，其合外力是否也一定为零？',
             'rubric': '明确两个「不一定」（2 分）；说明合外力为零时若两力不共线（力偶），合力矩不为零（4 分）；说明合外力矩为零时两力可以等大反向且不共线以外的情形，合力不一定为零，或举合力不为零但各力均过轴/力臂为零之例（4 分）',
             'reference': '都不一定。合外力为零时，两个力可以组成力偶（大小相等、方向相反但不共线），力偶矩不为零，刚体会转动加速；反之，合外力矩为零时合外力也不一定为零——例如两力大小不等、方向相反且作用线到轴的距离使两力矩恰好抵消，或各力均通过转轴（力臂为零）而合力不为零。力与力矩是两个独立的判据：力取决于矢量合成，力矩还取决于作用点的位置。',
             'maxScore': 10},
         ]},
        {'title': '第 2 次作业（4-3 ～ 4-4 角动量·转动动能）',
         'dueDate': '2026-11-06T23:59:59+08:00',
         'items': [
            {'type': 'choice',
             'question': '［教材习题 4-4］一圆盘绕通过盘心且垂直盘面的水平轴转动，轴承摩擦不计。射来两个质量相同、速度大小相同、方向相反并在一条直线上的子弹，它们同时射入圆盘并留在盘内。在子弹射入后的瞬间，对于圆盘和子弹系统的角动量 L 以及圆盘的角速度 ω，有（　）',
             'options': ['L 不变，ω 增大', '两者均不变', 'L 不变，ω 减小', '两者均不确定'],
             'answer': 2,
             'explanation': '选 C。两子弹质量、速率相同，方向相反且在同一直线上，它们对盘心轴的角动量大小相等、符号相反，总贡献为零，故射入前后系统角动量 L 不变；但子弹留在盘内使系统转动惯量 J 增大，由 L = Jω 不变可知 ω 减小。（上册无答案册，本答案按概念推定）'},
            {'type': 'fill',
             'question': '［教材习题 4-27］一位滑冰者伸开双臂以 1.0 r/s 绕身体中心轴转动，此时她的转动惯量为 1.44 kg·m²。她收起双臂后转动惯量变为 0.48 kg·m²，则收臂后的转速为 ______ r/s（保留 1 位小数）。',
             'blanks': [{'answer': '3.0', 'tolerance': 0.05}],
             'explanation': '角动量守恒：J₀ω₀ = Jω，ω = 1.44×1.0/0.48 = 3.0 r/s。（动能由 ½J₀ω₀² ≈ 28.4 J 增至 85.3 J，增加的动能来自收臂时肌肉做的功。）（答案按公式推定，依据同上）'},
            {'type': 'calculation',
             'question': '［教材习题 4-29(1)］一质量为 1.12 kg、长为 1.0 m 的均匀细棒，支点在棒的上端点，开始时棒自由悬挂静止。当以 100 N 的力打击它的下端点，打击时间为 0.02 s。求打击时棒角动量的变化（保留 2 位小数，单位 kg·m²/s）。',
             'answer': 2.00, 'unit': 'kg·m²/s', 'tolerance': 0.05,
             'solution': '打击力对支点（上端）的力矩 M = F·l，由角动量定理 ΔL = M·Δt = F·l·Δt = 100×1.0×0.02 = 2.00 kg·m²/s。（进而 ω = ΔL/J = 2.00/(⅓×1.12×1²) ≈ 5.36 rad/s，可由能量守恒求最大偏转角 ≈ 88.6°。）（答案按公式推定，依据同上）'},
            {'type': 'qa',
             'question': '［教材问题 4-10］开普勒第二定律指出：行星在椭圆轨道上运动时，相等时间内太阳到行星的位矢扫过的面积相等。请用质点的角动量守恒定律予以证明。',
             'rubric': '指出太阳引力为有心力，对太阳的力矩为零，故行星角动量 L = mr²·dθ/dt 守恒（4 分）；写出 dt 时间内位矢扫过的面积元 dS = ½r²dθ（3 分）；得掠面速度 dS/dt = L/(2m) = 常量，即相等时间扫过相等面积（3 分）',
             'reference': '行星受太阳的引力始终指向太阳（有心力），对太阳的力矩为零，故行星对太阳的角动量守恒：L = mr²ω = mr²·dθ/dt = 常量。在 dt 时间内位矢 r 转过角度 dθ，扫过的面积元 dS = ½r²dθ，故掠面速度 dS/dt = ½r²·dθ/dt = L/(2m) = 常量。相等时间扫过相等面积，这就是开普勒第二定律。',
             'maxScore': 10},
         ]},
        {'title': '第 3 次作业（4-5 ～ 4-9 平面平行运动·流体·引力·综合）',
         'dueDate': '2026-11-13T23:59:59+08:00',
         'items': [
            {'type': 'choice',
             'question': '［教材习题 4-5］假设卫星环绕地球中心作椭圆运动，则在运动过程中，卫星对地球中心的（　）',
             'options': ['角动量守恒，动能守恒', '角动量守恒，机械能守恒', '角动量不守恒，机械能守恒', '角动量不守恒，动量也不守恒', '角动量守恒，动量也守恒'],
             'answer': 1,
             'explanation': '选 B。地球引力为指向地心的有心力，对地心力矩为零 → 角动量守恒；引力是保守力 → 机械能守恒。但卫星速率随轨道变化，动能不守恒；速度方向时刻在变，动量（矢量）也不守恒。（上册无答案册，本答案按概念推定）'},
            {'type': 'fill',
             'question': '［教材习题 4-43］匀速地将水注入一容器，流量 Q = 150 cm³/s。容器底部有面积 S = 0.5 cm² 的小孔，水不断流出。当容器中的水达到稳定状态后，水的深度 h = ______ m（取 g = 9.8 m/s²，保留 2 位小数）。',
             'blanks': [{'answer': '0.46', 'tolerance': 0.02}],
             'explanation': '稳定时注入流量 = 流出流量：Q = S·v，v = Q/S = 150/0.5 = 300 cm/s = 3.0 m/s。由小孔流速公式 v = √(2gh)，h = v²/(2g) = 9.0/19.6 ≈ 0.46 m。（答案按公式推定，依据同上）'},
            {'type': 'calculation',
             'question': '［教材习题 4-30］我国 1970 年发射的第一颗人造地球卫星，近地点高度 4.39×10⁵ m，远地点高度 2.38×10⁶ m。设地球半径 R = 6.38×10⁶ m、地表重力加速度 g = 9.8 m/s²（即 GM = gR²）。求卫星在近地点的速率（单位 m/s，取整数）。',
             'answer': 8110, 'unit': 'm/s', 'tolerance': 150,
             'solution': '近、远地点位矢与速度垂直。角动量守恒：v近·r近 = v远·r远；机械能守恒：½v近² − GM/r近 = ½v远² − GM/r远，其中 r近 = 6.819×10⁶ m，r远 = 8.76×10⁶ m，GM = 9.8×(6.38×10⁶)² ≈ 3.99×10¹⁴ m³/s²。联立消去 v远，解得 v近 ≈ 8.11×10³ m/s（v远 ≈ 6.31×10³ m/s）。（答案按公式推定，依据同上）'},
            {'type': 'qa',
             'question': '［教材问题 4-6］在倾角 θ 的斜面上分别放置一个薄圆盘和一个细圆环，它们质量均为 m、半径均为 R，从斜面上同一点自由向下作无滑动滚动。它们滚到斜面底部时的角加速度、角速度是否相同？边缘上一点的线加速度和线速度是否相同？为什么？',
             'rubric': '指出两者转动惯量不同（圆盘 ½mR²、圆环 mR²）（2 分）；由纯滚动 + 能量/动力学分析，角加速度、角速度不同（圆环小）（3 分）；质心线加速度、线速度也不同（圆盘 v_C = √(4gh/3)，圆环 v_C = √(gh)）（3 分）；边缘点的线量 = 质心线量与转动线量合成，随之不同（2 分）',
             'reference': '都不相同。纯滚动时由能量守恒 mgh = ½mv_C² + ½Jω² 且 ω = v_C/R：圆盘 J = ½mR²，得 v_C = √(4gh/3)；圆环 J = mR²，得 v_C = √(gh)。圆盘质心速度、角速度都更大，由 v_C² = 2a_C·s 知质心加速度与角加速度也是圆盘更大。根本原因是质量分布不同导致转动惯量不同：同样分到的重力势能，圆环要把更大份额转入转动动能。边缘上一点的速度是质心平动速度与绕质心转动速度的矢量合成，也随之不同。',
             'maxScore': 10},
         ]},
    ]
}

# ============================================================
# 配套视频（B 站 BV1eK4y1E7Cb 全 89 集，2026-08-21 经 ?p=13 选集列表复核：
# p=13「4.1刚体的定轴转动」44:44、p=14「4.2转动惯量 转动定律」48:35、
# p=15「4.3角动量 角动量守恒定律」42:02、p=16「4.4力矩做功 刚体定轴转动」44:06、
# p=17「4.5经典力学部分归纳总结」50:05、p=18「4.6经典力学部分典型题分析」47:11。
# 编号说明：视频标题中的 4.x 是课程讲次编号，与教材小节号含义不同；
# 卡片标题不显示讲次编号，以教材小节号标注覆盖范围。
# ============================================================
BVID_MWW = 'BV1eK4y1E7Cb'

def video_block(page, part_title, covers, duration, session, extra_note=''):
    link = 'https://www.bilibili.com/video/%s?p=%d' % (BVID_MWW, page)
    return {'type': 'video', 'source': 'bilibili', 'bvid': BVID_MWW, 'page': page,
            'title': '📺 视频学习：' + part_title,
            'caption': ('东北大学《大学物理》MOOC 课堂录播（马文蔚《物理学》配套课程），%s 配套；'
                        '本讲对应教材 %s，时长 %s。%s'
                        '注意：视频标题里的 4.x 是该课程的讲次编号，与教材小节号含义不同，'
                        '请以本卡片标注的教材小节为准。'
                        '<a href="%s" target="_blank" rel="noopener">在 B 站打开本讲 ↗</a>'
                        '（嵌入加载失败、或想看弹幕与讲义时点此）'
                        ) % (session, covers, duration, extra_note, link)}

# 交互积木插入位置：before_section → 在该节标题积木之前插入（即上一节末尾）
INSERTS = {
    '4.2': [  # 4-1 结束后
        video_block(13, '刚体的定轴转动', '4-1 刚体的定轴转动（角速度·角加速度·匀变速转动·角量与线量）', '44:44', '第 1 次课'),
    ],
    '4.3': [  # 4-2 结束后：转动实验室仿真 + 视频
        {'type': 'simulation', 'simId': 'rotation-lab',
         'title': '转动实验室',
         'hint': '转动定律模式：调滑块质量、位置与外力矩，看角加速度 α = M/J 如何随转动惯量变化；角动量守恒模式：转盘以 ω₀ 旋转，把滑块向轴心收拢，看角速度自动增大而 L = Jω 保持不变——这就是花样滑冰收臂加速的原理。'},
        video_block(14, '转动惯量 转动定律', '4-2 力矩 转动定律 转动惯量（含平行轴定理）', '48:35', '第 1 次课'),
    ],
    '4.4': [  # 4-3 结束后
        video_block(15, '角动量 角动量守恒定律', '4-3 角动量 角动量守恒定律', '42:02', '第 2 次课'),
    ],
    '4.5': [  # 4-4 结束后
        video_block(16, '力矩做功 刚体定轴转动的动能定理', '4-4 力矩做功 刚体绕定轴转动的动能定理', '44:06', '第 2 次课'),
    ],
}

# 章末（4-9 结束后、作业前）：力学部分归纳总结 + 典型题分析
TAIL_MEDIA = [
    video_block(17, '经典力学部分归纳总结',
                '质点力学与刚体力学全篇（第 1～4 章）的串讲总结，学完整章后观看最佳', '50:05', '复习'),
    video_block(18, '经典力学部分典型题分析',
                '质点力学与刚体力学（第 1～4 章）典型题讲解，做作业前可对照观看', '47:11', '复习'),
]

# ============================================================
def main():
    lines = MD.read_text(encoding='utf-8').splitlines()
    blocks = parse(lines)
    blocks = audit_figures(blocks)
    blocks = insert_table_4_2(blocks)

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
        'id': 'ch04',
        'title': '刚体转动和流体运动',
        'subject': 'mechanics',
        'chapter': 4,
        'week': 'Week 4',
        'difficulty': '★★★★☆（转动惯量与角动量是全新概念，综合题常与第 3 章守恒律联合考查）',
        'source': '马文蔚《物理学》第七版 第四章（OCR fixed 版转换 + 人工精选作业；习题题面取自原始 OCR）',
        'prev': {'id': 'ch03', 'number': 3, 'title': '动量守恒定律和能量守恒定律'},
        'next': {'id': 'ch05', 'number': 5, 'title': '静电场'},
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
