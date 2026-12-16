#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
md2blocks_ch07.py — 马文蔚《物理学》第 7 章 OCR(fixed 版) → 积木 JSON 转换器

输入：大学物理课本ocr工程/vol1/chapters/07_第七章_恒定磁场_fixed.md
输出：data/chapters/ch07.json
另：拷贝全部引用插图到 assets/images/ch07/

与 md2blocks_ch06.py 同管线，本章差异：
  - 全章 9 节（7-1 ~ 7-9），例题 11 道（7-1 例1 例2 / 7-4 例1 例2(带题名) /
    7-6 例1~例3(带题名) / 7-8 例1 例2 / 7-9 例）
  - OCR 结构病害：
    ① 「### 简介磁单极子问题」词序 → HEADING_FIX 改为「磁单极子问题简介」；
    ② 页边栏「文档：奥斯特/毕奥/萨伐尔」→ DROP_PREFIX；
    ③ 表 7-1 已是 markdown 表，表题行裸文本 → TABLE_CAPTIONS 加粗；
    ④ 图 7-10 子图长题注两行 + 图 7-14/7-17 错锚题注行 → DROP_PREFIX；
    ⑤ 图件大面积错锚（目检 30 槽全检，详见 FIG_* 各区注释）：
       · 图 7-14 槽位被「磁矩图」占据，真正的 5 张磁感线图错锚到 7-8 节 → 归位；
       · 图 7-15/7-16/7-18/7-19/7-20/7-21/7-22 槽位均为无关图 → 撤下并程序化重绘；
       · 图 7-17（质谱仪）原图缺失 → 程序化重绘（POST_TEXT_AFTER 落位）；
       · 运动电荷磁场方向 (a)(b) 一对图错锚在图 7-17 槽 → 归位 7-4「运动电荷的磁场」；
       · 磁通量定义图错锚在图 7-22 槽 → 归位 7-5「磁通量」。
"""
import json, re, shutil, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MD = ROOT / "大学物理课本ocr工程/vol1/chapters/07_第七章_恒定磁场_fixed.md"
FIGDIRS = [MD.parent / "figures", MD.parent / "images"]
OUT = ROOT / "data/chapters/ch07.json"
ASSET = ROOT / "assets/images/ch07"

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
    '### 简介磁单极子问题': '### 磁单极子问题简介',
}
TABLE_CAPTIONS = {
    '表7-1 自然界中的一些磁场(近似值)': '**表 7-1 自然界中的一些磁场（近似值）**',
}

def preprocess(lines):
    out = list(lines)

    # ① 标题/表题修复（长度不变）
    out = [HEADING_FIX.get(ln.strip(), ln) for ln in out]
    out = [TABLE_CAPTIONS.get(ln.strip(), ln) for ln in out]

    # ② 页边栏碎片 / 错锚题注行删除（行级，题注由 FIG_CAPTIONS 统一展示）
    DROP_PREFIX = (
        '文档：奥斯特',                             # 页边栏
        '文档：毕奥',
        '文档：萨伐尔',
        '(a) 电荷的运动方向与磁场方向一致时',       # 图 7-10(a) 长题注
        '(b)电荷的运动方向与磁场方向垂直时',        # 图 7-10(b) 长题注
        '图7-10 运动电荷在磁场中所受的磁场力与电荷的符号及运动方向有关',  # 超 40 字符
        '图7-14 几种典型磁场的磁感线分布图',        # 该题注跟随的图槽被磁矩图错占，统一改由 POST_TEXT_AFTER 展示
        '图7-17 (b) 运动电荷的磁场方向',            # 错锚题注（图 7-17 实为质谱仪，原图缺失重绘）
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
EXAMPLE_DROP_RES = [r'^\([a-z0-9]\)$', r'^图\s*7-\d+']

def _ex_img(name, cap, w='60%'):
    return ['<img src="assets/images/ch07/%s" style="max-width:%s">' % (name, w),
            '<div class="figcap">%s</div>' % cap]

EXAMPLE_IMG_PREPEND = {
    # 图 7-15 槽：实为螺线管轴线磁场推导图（正文无此例题）→ 撤下，补挂重绘的长直密绕螺线管
    'pages_250_300_13586b02a00bc542e98d99fd732fa7909f0beab26090be328c24f5fa88a144d5.png':
        _ex_img('fig7_15_redraw.png',
                '图 7-15 例 1 题图（长直密绕螺线管与矩形安培回路 abcda；'
                '原图槽内容与本例题无关，按教材重绘）', '55%'),
    # 图 7-16 槽：实为螺线管轴线 B-x 分布曲线（正文无此内容）→ 撤下，补挂重绘的环形螺线管
    'pages_250_300_95ec686105f1cfa27227448818c61e7957e308ee51cfa5bbd929fa227e46b11f.png':
        _ex_img('fig7_16_redraw.png',
                '图 7-16 例 2 题图（环形螺线管与圆形安培回路 l；'
                '原图槽内容与本例题无关，按教材重绘）', '50%'),
    # 图 7-19 槽：实为运动电荷磁场分布图（与本例题无关）→ 撤下，补挂重绘的安培力题图
    'pages_250_300_a3ccaf1240093946b5e180e346b6645fdc081856998f33cb91d096f7ec4e9dd9.png':
        _ex_img('fig7_19_redraw.png',
                '图 7-19 例 1 题图（载流直导线与匀强磁场 B 成 θ 角；'
                '原图槽内容与本例题无关，按教材重绘）', '45%'),
    # 图 7-20 三槽：实为图 7-14 长直导线磁感线展示图 → 撤下（归位 7-5 节），
    # 补挂重绘的平行导线安培力题图
    'pages_250_300_998245e256054d92179701184378a9eb0305f2066e6a7402666159b81b638541.png':
        _ex_img('fig7_20_redraw.png',
                '图 7-20 例 2 题图（两平行载流直导线间的安培力；'
                '原图槽内容与本例题无关，按教材重绘）', '45%'),
    # 图 7-22 槽：实为磁通量定义图（归位 7-5 节）→ 撤下，补挂重绘的充介质环形螺线管
    'pages_250_300_3d620d29f040d888cfb5d12eb89d43396dc2bfd9dee9badb02c9befed7add617.png':
        _ex_img('fig7_16_redraw.png',
                '图 7-22 例题图（环内充满相对磁导率 μ_r 磁介质的环形螺线管；'
                '原图槽内容与本例题无关，按教材重绘，结构同图 7-16）', '50%'),
}
EXAMPLE_IMG_CAPTION = {
    'pages_250_300_28fee5b359c6192bb5efff29c43fb36e0c8e78969628de9cb2e96e19e5ebc470.png':
        '图 7-7 例 2 题图（金属圆柱筒的径向电流）',
    'pages_250_300_4b1f537960283d3817ebb4a8761c178ea594b4d3009425d6ff018b338259dc4c.png':
        '图 7-12 例 1 题图（载流长直导线 CD 附近点 P 的磁场）',
    'pages_250_300_2a00fcf4b39d5e9cc1d6d9e5daa94012dcdb4eca3a6a50c0e1158e2792f12f48.png':
        '图 7-13 例 2 题图（圆电流轴线上点 P 的磁场）',
}
# 撤下例内错置图槽（原图内容与本例题无关）
EXAMPLE_IMG_DROP = {
    'pages_250_300_13586b02a00bc542e98d99fd732fa7909f0beab26090be328c24f5fa88a144d5.png',
    'pages_250_300_95ec686105f1cfa27227448818c61e7957e308ee51cfa5bbd929fa227e46b11f.png',
    'pages_250_300_a3ccaf1240093946b5e180e346b6645fdc081856998f33cb91d096f7ec4e9dd9.png',
    'pages_250_300_998245e256054d92179701184378a9eb0305f2066e6a7402666159b81b638541.png',
    'pages_250_300_4a30068b735f629f5a95a1a60e9254669f17c20ddf9b6b7ecef086a6f88ba63a.png',
    'pages_250_300_790efb1f8b4d544cd6a2dedf0dc547d800fd2ddb26a7a4061694a2e7a325f6b8.png',
    'pages_250_300_3d620d29f040d888cfb5d12eb89d43396dc2bfd9dee9badb02c9befed7add617.png',
}
EXAMPLE_IMG_DROP_IN_SOL = set()
EXAMPLE_PROB_PREPEND = {}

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
                    out.append('<img src="assets/images/ch07/%s" style="max-width:60%%">' % name)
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
    cur_section = '7.0'
    pending_table_caption = None

    def flush_para(buf):
        nonlocal pending_table_caption
        if not buf:
            return
        text = ' '.join(x.strip() for x in buf if x.strip())
        if not text:
            return
        mb = re.match(r'^\*\*(表\s*7-\d+[^*]*)\*\*$', text)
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
        # 「**例1 载流长直导线的磁场.** 在真空中…」带题名变体：题名加粗保留在题首
        mex2 = re.match(r'^\*\*例(\d+)\s*([^*]+?)\.\*\*\s*(.*)$', st)
        if mex2:
            fl = ('**%s**　%s' % (mex2.group(2).strip(), mex2.group(3).strip())).strip()
            i = parse_example(md_lines, i + 1, blocks, cur_section, mex2.group(1), fl)
            continue
        mex3 = re.match(r'^##\s*例(\d*)\s*(.*)$', st)
        if mex3:
            i = parse_example(md_lines, i + 1, blocks, cur_section, mex3.group(1), mex3.group(2).strip())
            continue

        # ---- 节标题：## 7-1 … ## 7-9 ----
        msec = re.match(r'^##\s+(\*?)7-(\d+)[\s　]*(\S.*)$', st)
        if msec:
            star, snum, stitle = msec.group(1), msec.group(2), msec.group(3).strip()
            cur_section = '7.' + snum
            blocks.append({'type': 'section', 'number': cur_section,
                           'title': ('＊' if star else '') + stitle})
            i += 1
            continue

        if st.startswith('## '):
            h = st[3:].strip()
            if h.startswith('第七章'):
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
                           'src': 'assets/images/ch07/%s' % name,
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
# 插图审查区（30 个图槽已全部目检；题注按教材内容重写）
# ============================================================
FIG_CAPTIONS = {
    'pages_250_300_b41c2a01f8fc79f79f84a44db8cf54217e2d05346a6b0880d9be517783e32141.png':
        '图 7-2 半球形接地电极的电流线分布',
    'pages_250_300_35bd467bdbea61b0d45f07c58c1a1d72fd0c218798f3c83b54de35c40c4c4071.png':
        '图 7-1 导体中的电流（正电荷定向移动通过截面 S）',
    'pages_250_300_92f43b495e9760380c0b3a652bb65458e550282448d2bc9ee3619524220ea15b.png':
        '图 7-3 电流密度矢量 j 的定义（法线 e_n 与 j 成 α 角）',
    'pages_250_300_3119106bee7ca81072027c9b8ec6f14611994a696fedda6db90dc9005602596f.png':
        '图 7-4 电流与电子漂移速度的关系（Δt 内柱体 v_d·Δt 中的电子全部通过 ΔS）',
    'pages_250_300_169099066097e685e92e0bd5147c927b08d037d445dd2fb3054696944d77a9cb.png':
        '图 7-5(a) 电流的连续性方程（流出闭合曲面的电流等于内部电荷的减少率）',
    'pages_250_300_0a4caff419e00843f50ec85b34fa6b634a6d3aeba79937c03f2f32420ab1f7cc.png':
        '图 7-5(b) 恒定电流条件（闭合曲面内无电荷积累，流入 = 流出）',
    'pages_250_300_636dd6e73a06b9cd16c995a7a759f0cac4760d84f1631e99ecffc8ae94847581.png':
        '图 7-6 推导欧姆定律微分形式的柱体元（j 与 E 同方向）',
    'pages_250_300_5b612ee844e84c5a6af7c0f2b1054c1660b13d2b8c1ad9a1b64b780df76d8c7c.png':
        '图 7-8(a) 导电回路：极板 A、B 的电荷在导线电场作用下逐渐中和',
    'pages_250_300_9d37d28c43e491345e2fc580ba85696b95ed51c31b59c515f83f4f9329a40ee3.png':
        '图 7-8(b) 电源内非静电力 F′ 克服静电力 F，把正电荷从负极板 B 移至正极板 A',
    'pages_250_300_2079b9c2647680de556ad16a27c340b3d7372edc9491bcf4b147ae6518511319.jpg':
        '图 7-9(a) 观察电子束在磁场中偏转的实验装置示意图（1、2 为平行线圈，M 为电子枪）',
    'pages_250_300_1d45ca5d66d17cdd66a564b83bb4b4ae23ca4c1717a8542b5221bc7a727045a1.jpg':
        '图 7-9(b) 实验装置实物（洛伦兹力演示仪）',
    'pages_250_300_22547cce4c4e3d17066a3fb34d7558f999f17440b9aaa5c38239de1265e9b175.png':
        '图 7-10(a) v 与 B 平行时电荷不受磁场力（F = 0 时的速度方向规定为 B 的方向）',
    'pages_250_300_cfa628c256f3e17fdeeb7a6e94e9a96edc15a421c3fbc851032d2d7d5d79e18d.png':
        '图 7-10(b) v 与 B 垂直时磁场力最大，B = F⊥/(qv)',
    'pages_250_300_906c9e00afdd9999c75793368ee34d39fd8db99cebb5d221f7a0507d6aa0eebb.png':
        '图 7-11 电流元 I dl 的磁感强度 dB 的方向（沿 dl × r 的右螺旋前进方向）',
}

def _fig(src, cap):
    return {'type': 'figure', 'src': 'assets/images/ch07/%s' % src, 'caption': cap}

# 撤下图槽（目检登记：错锚→归位别处 / 与本节无关，共 4 张）
FIG_REMOVE = {
    # 图 7-14 槽：实为「圆电流的磁矩 m = IS·e_n」→ 归位 7-4「三、磁矩」（POST_TEXT_AFTER）
    'pages_250_300_8a1d678042413cab072718f0f0cec16e2634d62479560a4eb4992aa5cc67717c.png',
    # 图 7-17 两槽：实为「运动电荷的磁场方向 (a)(b)」→ 归位 7-4「四、运动电荷的磁场」
    'pages_250_300_2720ac1ad8fed7ee7444400b0e0a09cc20e20bf6d2140412115043defe9fc452.png',
    'pages_250_300_bd46b14c3b91fbe53561d2ed30d59a4e404dd3fc52dc023b60a4ed4958251958.png',
    # 图 7-21 第二槽：实为「载流长直螺线管的磁感线」→ 归位图 7-14(e)
    'pages_250_300_7887b9b81c0aac9346a7967585993625a8e2f8e4e4be1fae88745875041c0f72.png',
}

# 图槽替换（目检登记：原图与本节内容无关 → 程序化重绘）
FIG_REPLACE = {
    # 图 7-6 原图仅 136×91 px 过小 → 放大重绘柱体元（dS、dl、E、j 同向）
    'pages_250_300_636dd6e73a06b9cd16c995a7a759f0cac4760d84f1631e99ecffc8ae94847581.png':
        [_fig('fig7_6_redraw.png',
              '图 7-6 推导欧姆定律微分形式的柱体元（j 与 E 同方向；原图过小，按教材放大重绘）')],
    # 图 7-18 槽：实为「旋转带电圆盘」（属习题 7-24/7-26 配图，正文无引用）→ 重绘霍耳效应
    'pages_250_300_ae8ac145a7d7423e2cbcfe93c031e4ae2cbf13d06f9cb5135f6a404100537b8e.png':
        [_fig('fig7_18_redraw.png',
              '图 7-18 霍耳效应：薄片通纵向电流 I、加垂直磁场 B，'
              '横向两侧产生霍耳电压 U_H（原图槽内容与本节无关，按教材重绘）')],
    # 图 7-21 第一槽：实为「圆电流的磁感线」（归位图 7-14(d)）→ 重绘磁力矩题图
    'pages_250_300_3c666b9dc723d8fdfbc806497b7bf1f18071d6a337effc7be32754b2c2a1694c.png':
        [_fig('fig7_21_redraw.png',
              '图 7-21 均匀磁场中的矩形载流线圈：法线 e_n 与 B 成 θ 角，'
              'F_ab 与 F_cd 大小相等方向相反形成力偶（原图槽内容与本节无关，按教材重绘）')],
    # —— 第三轮目检：以下 7 槽原为 tex 臆造重绘，统一撤下换回 archive 教材原图扫描件 ——
    'pages_250_300_35bd467bdbea61b0d45f07c58c1a1d72fd0c218798f3c83b54de35c40c4c4071.png':
        [_fig('fig7_1_original.png',
              '图 7-1 导体中的电流：正电荷定向移动通过截面 S 形成电流 I'
              '（archive 教材原图扫描件；第三轮目检撤下 tex 臆造重绘）')],
    'pages_250_300_3119106bee7ca81072027c9b8ec6f14611994a696fedda6db90dc9005602596f.png':
        [_fig('fig7_4_original.png',
              '图 7-4 电流与电子漂移速度的关系：ΔS、j、v_d、v_dΔt'
              '（archive 教材原图扫描件；第三轮目检撤下 tex 臆造重绘）')],
    'pages_250_300_5b612ee844e84c5a6af7c0f2b1054c1660b13d2b8c1ad9a1b64b780df76d8c7c.png':
        [_fig('fig7_8a_original.png',
              '图 7-8(a) 导电回路：极板 A(+) 电荷经导线移至 B(−) 中和'
              '（archive 教材原图扫描件；第三轮目检撤下 tex 臆造重绘）')],
    'pages_250_300_9d37d28c43e491345e2fc580ba85696b95ed51c31b59c515f83f4f9329a40ee3.png':
        [_fig('fig7_8b_original.png',
              '图 7-8(b) 电源内非静电力 F′ 克服静电力 F 把正电荷从负极板 B 移至正极板 A'
              '（archive 教材原图扫描件；第三轮目检撤下 tex 臆造重绘）')],
    'pages_250_300_22547cce4c4e3d17066a3fb34d7558f999f17440b9aaa5c38239de1265e9b175.png':
        [_fig('fig7_10a_original.png',
              '图 7-10(a) v∥B 时 F=0：正、负电荷沿磁场方向运动均不受力'
              '（archive 教材原图扫描件；第三轮目检撤下 tex 臆造重绘）')],
    'pages_250_300_cfa628c256f3e17fdeeb7a6e94e9a96edc15a421c3fbc851032d2d7d5d79e18d.png':
        [_fig('fig7_10b_original.png',
              '图 7-10(b) v⊥B 时 F=F⊥：正、负电荷受力方向相反'
              '（archive 教材原图扫描件；第三轮目检撤下 tex 臆造重绘，旧件 F 与 B 同向有误）')],
    'pages_250_300_906c9e00afdd9999c75793368ee34d39fd8db99cebb5d221f7a0507d6aa0eebb.png':
        [_fig('fig7_11_original.png',
              '图 7-11 电流元的磁感强度方向：Idl 与 e_r 夹角 θ，dB 垂直于 Idl 与 r 构成的平面'
              '（archive 教材原图扫描件；第三轮目检撤下 tex 臆造重绘）')],
}

FIG_MOVE_AFTER = {}
EXTRA_FIG_AFTER = {}

# 错锚图归位 + 缺图重绘落位：挂在指定正文段之后（正文含确定性锚句）
POST_TEXT_AFTER = {
    # 磁矩图（原错占图 7-14 槽）→ 归位 7-4「三、磁矩」末段
    '这与电偶极子轴线上电场强度的表达式':
        [_fig('pages_250_300_8a1d678042413cab072718f0f0cec16e2634d62479560a4eb4992aa5cc67717c.png',
              '圆电流的磁矩 m = IS·e_n：e_n 与电流流向满足右手螺旋关系'
              '（原被错锚至图 7-14 图槽，已归位本节）')],
    # 运动电荷磁场方向 (a)(b)（原错占图 7-17 槽）→ 归位 7-4「四、运动电荷的磁场」末段
    '这就是运动电荷的磁场公式': [
        _fig('pages_250_300_2720ac1ad8fed7ee7444400b0e0a09cc20e20bf6d2140412115043defe9fc452.png',
             '运动电荷的磁场方向（a）：正电荷 q 以 v 运动，B 沿 v × r 的方向'
             '（图中 ⊗ 表示 B 垂直纸面向里；原被错锚至图 7-17 图槽，已归位本节）'),
        _fig('pages_250_300_bd46b14c3b91fbe53561d2ed30d59a4e404dd3fc52dc023b60a4ed4958251958.png',
             '运动电荷的磁场方向（b）：负电荷的 B 与 v × r 方向相反'
             '（⊙ 表示 B 垂直纸面向外；原被错锚至图 7-17 图槽，已归位本节）'),
    ],
    # 图 7-14 五种典型磁场的磁感线（原错锚至 7-8 节图 7-20/7-21 槽）→ 归位 7-5「一、磁感线」
    '任意两条磁感线不会相交': [
        _fig('pages_250_300_998245e256054d92179701184378a9eb0305f2066e6a7402666159b81b638541.png',
             '图 7-14(a) 长直载流导线周围磁针的取向（磁针 N 极指向即该处 B 的方向；'
             '原被错锚至 7-8 节，已归位）'),
        _fig('pages_250_300_4a30068b735f629f5a95a1a60e9254669f17c20ddf9b6b7ecef086a6f88ba63a.png',
             '图 7-14(b) 铁屑显示的长直载流导线的磁感线（同心圆；原被错锚至 7-8 节，已归位）'),
        _fig('pages_250_300_790efb1f8b4d544cd6a2dedf0dc547d800fd2ddb26a7a4061694a2e7a325f6b8.png',
             '图 7-14(c) 长直载流导线磁感线的环绕方向与电流流向服从右手螺旋定则'
             '（原被错锚至 7-8 节，已归位）'),
        _fig('pages_250_300_3c666b9dc723d8fdfbc806497b7bf1f18071d6a337effc7be32754b2c2a1694c.png',
             '图 7-14(d) 圆电流的磁感线分布（原被错锚至 7-8 节，已归位）'),
        _fig('pages_250_300_7887b9b81c0aac9346a7967585993625a8e2f8e4e4be1fae88745875041c0f72.png',
             '图 7-14(e) 载流长直螺线管的磁感线分布（与条形磁铁相似；原被错锚至 7-8 节，已归位）'),
    ],
    # 磁通量定义图（原错占图 7-22 槽）→ 归位 7-5「二、磁通量」
    '磁通量的单位为韦伯':
        [_fig('pages_250_300_3d620d29f040d888cfb5d12eb89d43396dc2bfd9dee9badb02c9befed7add617.png',
              '磁通量的定义：(a) 平面 S 的法线 e_n 与 B 成 θ 角时 Φ = BS·cosθ；'
              '(b) 任意曲面上面积元 dS 的磁通 dΦ = B·dS'
              '（原被错锚至图 7-22 图槽，已归位本节）')],
    # 图 7-17 质谱仪原理图：OCR 未提取 → 程序化重绘落位
    '质谱仪是利用电场和磁场来分析同位素':
        [_fig('fig7_17_redraw.png',
              '图 7-17 质谱仪原理图：离子经电压 U 加速后进入匀强磁场作半圆周运动，'
              '半径 R 与 √m 成正比（OCR 未提取，按教材重绘）')],
}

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
                print('  [插图审查] 撤下错锚/无关图（归位或弃用）：%s' % nm[:24], file=sys.stderr)
                continue
            if nm in FIG_CAPTIONS:
                b['caption'] = FIG_CAPTIONS[nm]
            if nm in FIG_MOVE_AFTER:
                moved[nm] = b
                print('  [插图审查] 图件后移：%s' % nm[:24], file=sys.stderr)
                continue
            if nm in FIG_REPLACE:
                print('  [插图审查] 图槽替换：%s → 重绘图件' % nm[:24], file=sys.stderr)
                out.extend(FIG_REPLACE[nm])
                continue
        out.append(b)
        if b['type'] == 'text':
            for anchor, extra in POST_TEXT_AFTER.items():
                if anchor.replace('\\', '') in b.get('html', '').replace('\\', ''):
                    out.extend(extra)
                    for eb in extra:
                        print('  [插图审查] 归位/补绘落位：%s' % eb['src'][-40:], file=sys.stderr)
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
                if prev_figure and re.match(r'^(\([a-z]\)\s*)?图\s*7-\d+', t) and len(t) < 40:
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
    'summary': '本章研究恒定电流（恒定磁场）的规律。先建立恒定电流的描述：电流密度 j、'
               '电流的连续性方程与恒定电流条件、欧姆定律的微分形式 j = γE、电源与电动势；'
               '然后从磁场对运动电荷的作用力定义磁感强度 B（洛伦兹力 F = qv × B）；'
               '核心规律是毕奥-萨伐尔定律，用它计算长直导线、圆电流轴线上的磁场并引入磁矩 '
               'm = IS·e_n 与运动电荷的磁场；接着讨论反映磁场性质的两大定理——磁场的高斯定理'
               '（∮B·dS = 0，磁场是无源场）与安培环路定理（∮B·dl = μ₀ΣI，磁场是涡旋场），'
               '并用后者求解螺线管、环形螺线管、圆柱导体的磁场；然后研究带电粒子在磁场中的'
               '运动（回旋半径 R = mv/qB、磁聚焦、磁镜、质谱仪、回旋加速器、霍耳效应）；'
               '再研究磁场对载流导线的作用（安培力 dF = Idl × B、载流线圈的磁力矩 M = m × B）；'
               '最后介绍磁介质：顺磁质/抗磁质/铁磁质、磁化强度 M、磁场强度 H 与磁介质中的'
               '安培环路定理、磁滞回线与磁屏蔽。',
    'prerequisites': ['第 5 章 静电场（电场强度、高斯定理、环路定理的对照）',
                      '第 6 章 静电场中的导体与电介质（极化与电位移的引入方式）',
                      '矢量运算（矢积/右手螺旋定则）与微积分基础'],
    'objectives': ['掌握电流密度 j 与漂移速度的关系 j = env_d，理解恒定电流条件',
                   '理解电动势的定义：单位正电荷绕回路一周非静电力所做的功',
                   '掌握磁感强度 B 的定义与洛伦兹力公式 F = qv × B',
                   '掌握毕奥-萨伐尔定律，会计算长直导线与圆电流轴线上的磁场',
                   '掌握磁场的高斯定理与安培环路定理，会用后者求解对称性磁场',
                   '掌握回旋半径与回旋频率公式，理解质谱仪、回旋加速器、霍耳效应的原理',
                   '掌握安培力公式与载流线圈磁力矩 M = m × B',
                   '理解三类磁介质的磁化机制，掌握 H 的引入与磁介质中的安培环路定理',
                   '了解磁畴、磁滞回线、软硬磁材料与磁屏蔽']
}

SOCRATIC = {
    'type': 'socratic',
    'chapter': '7 恒定磁场',
    'sessions': [
        {'label': '第 1 次课讨论（7-1 ～ 7-4 恒定电流·磁场·毕奥-萨伐尔定律）',
         'topics': [
            {'title': '电流元激发的 dB 为什么不像电荷元激发的 dE 那样沿径向？（教材问题 7-4、7-5）',
             'question': '电荷元 dq 激发的电场 dE 总是沿径矢 r 的方向；而电流元 Idl 激发的磁场 '
                         'dB 却垂直于 dl 与 r 组成的平面。同样是一个「元」激发的场，'
                         '为什么方向规则差别这么大？'
                         '追问：电流元和电荷元的本质区别是什么——Idl 是标量还是矢量？'
                         '既然场源本身有方向（电流流向），dB 还可能像 dE 那样球对称吗？'
                         '再追问：把电流元放在原点、电流沿 z 轴，它在 z 轴上各点激发的 dB 是多大'
                         '（sinθ = ?）？在 x 轴上呢？dB 在 x 方向的分量又是什么'
                         '（教材问题 7-5 的三个选项你怎么排除）？'
                         '深一层：毕奥-萨伐尔定律不能由实验直接验证，那我们凭什么相信它？'}
         ]},
        {'label': '第 2 次课讨论（7-5 ～ 7-7 高斯定理·安培环路定理·带电粒子的运动）',
         'topics': [
            {'title': '回路不包围电流时 ∮B·dl = 0，能不能说回路上各点的 B 为零？（教材问题 7-12）',
             'question': '在圆电流的平面内取一个与它同轴、同心但不包含电流的圆形回路，'
                         '由安培环路定理 ∮B·dl = 0。能否由此说回路上各点的磁感强度为零？'
                         '追问：∮B·dl 是一个积分，积分值为零意味着被积函数处处为零吗？'
                         '圆电流在这个回路上各点的 B 方向是怎样的（垂直于回路平面还是沿回路切线）？'
                         'B·dl 逐点等于什么？'
                         '再追问：静电场的 ∮E·dl = 0 对任意回路成立，磁场的 ∮B·dl 只对'
                         '「不包围电流的回路」为零——这两个「零」的物理含义一样吗？'
                         '（保守场与涡旋场的区别在哪里？）'
                         '类比追问：磁场高斯定理 ∮B·dS = 0 对任意闭曲面成立，'
                         '它说的「无源」和这里的「有旋」矛盾吗？'}
         ]},
        {'label': '第 3 次课讨论（7-8 ～ 7-9 安培力·磁介质）',
         'topics': [
            {'title': '洛伦兹力永不做功，安培力却能推动电动机对外做功——矛盾吗？（教材问题 7-22 延伸）',
             'question': '洛伦兹力 F = qv × B 始终垂直于电荷速度，对运动电荷永不做功；'
                         '但载流导线在磁场中受的安培力（本质上就是导线中各载流子所受洛伦兹力的'
                         '宏观表现）却能推动导线运动、让电动机对外做功。功是从哪里来的？'
                         '追问：导线不动时，载流子的速度只有沿导线的漂移速度，洛伦兹力把它推向侧面'
                         '（这正是霍耳效应）。导线一旦被推动而横向运动，载流子的合速度还是'
                         '沿导线方向吗？洛伦兹力相对合速度仍垂直，但它沿导线方向的分量呢？'
                         '再追问：这个沿导线的分量阻碍漂移运动，要维持电流不变，'
                         '电源必须多做功——电动机的能量说到底是谁提供的？'
                         '（「磁力做功」的账应该怎样记？）'}
         ]},
    ]
}

HOMEWORK = {
    'type': 'homework',
    'title': '本章作业',
    'allowRetry': 2,
    'showAnswerAfter': True,
    'batches': [
        {'title': '第 1 次作业（7-1 ～ 7-4 恒定电流·磁场 磁感强度·毕奥-萨伐尔定律）',
         'dueDate': '2026-10-30T23:59:59+08:00',
         'items': [
            {'type': 'choice',
             'question': '［教材习题 7-1］两根长度相同的细导线分别密绕在半径为 R 和 r 的两个'
                         '长直圆筒上，形成两个螺线管。两个螺线管的长度相同，且 R = 2r，'
                         '螺线管中通过的电流均为 I，则两螺线管中的磁感强度大小 B_R、B_r '
                         '满足（　）',
             'options': ['B_R = 2B_r', 'B_R = B_r', '2B_R = B_r', 'B_R = 4B_r'],
             'answer': 2,
             'explanation': '选 C。导线总长度相同，匝数 N = L_线/(2πR_筒)，故半径加倍匝数减半：'
                            'N_r = 2N_R。螺线管长度相同，单位长度匝数 n = N/l，'
                            'B = μ₀nI，所以 B_r = μ₀(N_r/l)I = 2μ₀(N_R/l)I = 2B_R，即 2B_R = B_r。'
                            '注意：B 只取决于单位长度匝数与电流，与螺线管粗细无直接关系。'},
            {'type': 'fill',
             'question': '［教材习题 7-6］北京正负电子对撞机的贮存环是周长为 240 m 的近似'
                         '圆形轨道。当环中电子移动产生的电流为 8 mA 时，整个环中运行的'
                         '电子数为 ______ ×10¹⁰ 个（保留 2 位有效数字；电子速率接近光速 '
                         'c = 3.0×10⁸ m/s，e = 1.6×10⁻¹⁹ C）。',
             'blanks': [{'answer': '4.0', 'tolerance': 0.1}],
             'explanation': '电子绕环一周的时间 T = L/c，电流 I = Ne/T = Nec/L，'
                            '故 N = IL/(ec) = 8×10⁻³×240/(1.6×10⁻¹⁹×3.0×10⁸) '
                            '≈ 4.0×10¹⁰ 个。'},
            {'type': 'calculation',
             'question': '［教材习题 7-9］已知地球北极地磁场磁感强度 B = 6.0×10⁻⁵ T。'
                         '假设此地磁场是由地球赤道上一个圆电流所激发的，估算此电流的大小'
                         '（以 10⁹ A 为单位填数值，保留 3 位有效数字；地球半径 '
                         'R = 6.37×10⁶ m，μ₀ = 4π×10⁻⁷ N·A⁻²）。',
             'answer': 1.72, 'unit': '×10⁹ A', 'tolerance': 0.03,
             'solution': '北极在赤道圆电流的轴线上，x = R，由圆电流轴线磁场公式 '
                         'B = μ₀IR²/[2(R² + x²)^(3/2)] = μ₀I/(4√2·R)，'
                         '解得 I = 4√2·R·B/μ₀ = 4×1.414×6.37×10⁶×6.0×10⁻⁵/(4π×10⁻⁷) '
                         '≈ 1.72×10⁹ A。'
                         '（流向：从北极上空俯视沿顺时针方向，即自东向西——'
                         '这样才能在北极处产生指向地面的磁场。）'},
            {'type': 'qa',
             'question': '［教材问题 7-4］你能说出一些有关电流元 Idl 激发磁场 dB 与'
                         '电荷元 dq 激发电场 dE 的异同吗？',
             'rubric': '相同点：都与场源「元」的量成正比、与距离平方成反比、都满足叠加原理，'
                       '都可用于积分求任意分布场源的场（4 分）；不同点：dE 方向沿径矢 r '
                       '（点电荷球对称），dB 方向由 dl × r 决定、垂直于 dl 与 r 组成的平面，'
                       '大小还含 sinθ 因子，场源 Idl 本身是矢量（4 分）；比例系数与场性质不同'
                       '（1/4πε₀ 对应有源场，μ₀/4π 对应无源涡旋场）（2 分）',
             'reference': '相同点：① 都与场源「元」的大小成正比（dq 或 Idl）；'
                          '② 都与场点到场源的距离平方成反比；③ 都满足叠加原理，'
                          '任意带电体/载流导线的场都可用积分求得。'
                          '不同点：① 方向规则不同：dE 沿径矢 r 的方向（点电荷的场球对称），'
                          '而 dB 垂直于 dl 与 r 组成的平面，沿 dl × r 的右螺旋方向；'
                          '② 大小因子不同：dB 含 sinθ（θ 为 dl 与 r 的夹角），'
                          '在电流元延长线上 dB = 0，dE 没有这种角度依赖；'
                          '③ 场源性质不同：dq 是标量，Idl 是矢量，'
                          '这正反映了电场是有源场、磁场是无源（涡旋）场的本质区别。',
             'maxScore': 10},
         ]},
        {'title': '第 2 次作业（7-5 ～ 7-7 磁场的高斯定理·安培环路定理·带电粒子在磁场中的运动）',
         'dueDate': '2026-11-06T23:59:59+08:00',
         'items': [
            {'type': 'choice',
             'question': '［教材习题 7-3］下列说法正确的是（　）',
             'options': ['闭合回路上各点磁感强度都为零时，回路内一定没有电流穿过',
                         '闭合回路上各点磁感强度都为零时，回路内穿过电流的代数和必定为零',
                         '磁感强度沿闭合回路的积分为零时，回路上各点的磁感强度必定为零',
                         '磁感强度沿闭合回路的积分不为零时，回路上任意一点的磁感强度都不可能为零'],
             'answer': 1,
             'explanation': '选 B。由安培环路定理 ∮B·dl = μ₀ΣI：回路上 B 处处为零，'
                            '则环流必为零，故 ΣI = 0（可以有无电流或等值反向电流穿过）。'
                            'A 错：等值反向的两电流穿过时 ΣI = 0 且可使回路上 B = 0，'
                            '但回路内「有」电流穿过；C 错：环流为零只要求积分为零，'
                            '不要求 B 逐点为零（如问题 7-12 的情形）；D 错：环流不为零时，'
                            '回路上个别点的 B 仍可为零。'},
            {'type': 'fill',
             'question': '［教材习题 7-16(2)］已知 10 mm² 裸铜线允许通过 50 A 电流而不致'
                         '过热，电流在横截面上均匀分布。则导线表面处的磁感强度为 '
                         '______ ×10⁻³ T（保留 2 位有效数字；μ₀ = 4π×10⁻⁷ N·A⁻²）。',
             'blanks': [{'answer': '5.6', 'tolerance': 0.15}],
             'explanation': '导线半径 R = √(S/π) = √(10/π) ≈ 1.78 mm。'
                            '由安培环路定理，表面处 B = μ₀I/(2πR) '
                            '= 2×10⁻⁷×50/(1.78×10⁻³) ≈ 5.6×10⁻³ T。'
                            '（导线内部 B = μ₀Ir/(2πR²) 随 r 线性增大，外部按 1/r 衰减，'
                            '表面处最大。）'},
            {'type': 'calculation',
             'question': '［教材习题 7-29］在 B = 0.01 T 的均匀磁场中，电子以 '
                         'v = 10⁴ m/s 的速度运动，速度方向与 B 的夹角为 30°。'
                         '求电子螺旋轨道的半径（单位 μm，保留 3 位有效数字；'
                         'e = 1.60×10⁻¹⁹ C，mₑ = 9.11×10⁻³¹ kg）。',
             'answer': 2.84, 'unit': 'μm', 'tolerance': 0.05,
             'solution': '只有垂直于 B 的速度分量决定回旋半径：v⊥ = v·sin30° = 5.0×10³ m/s。'
                         'R = mₑv⊥/(eB) = 9.11×10⁻³¹×5.0×10³/(1.60×10⁻¹⁹×0.01) '
                         '≈ 2.84×10⁻⁶ m = 2.84 μm。'
                         '（旋转频率 f = eB/(2πmₑ) ≈ 2.80×10⁸ Hz，与速率无关；'
                         '平行分量 v∥ 使轨迹成为螺旋线。）'},
            {'type': 'qa',
             'question': '［教材问题 7-11］在下面三种情况下，能否用安培环路定理来求磁感'
                         '强度？为什么？(1) 有限长载流直导线产生的磁场；(2) 圆电流产生的'
                         '磁场；(3) 两个无限长同轴载流圆柱面之间的磁场。',
             'rubric': '明确安培环路定理求 B 的前提：磁场分布具有足够对称性，使 B 能从'
                       '积分号内提出（4 分）；(1)(2) 不能并说明对称性不足（3 分）；'
                       '(3) 能，轴对称使同心圆回路上 B 大小相等且沿切线（3 分）',
             'reference': '(1) 不能。有限长直导线的磁场没有足够对称性：与导线等距的各点 '
                          'B 大小虽相同，但不存在一条闭合回路使 B 处处沿回路方向且大小不变，'
                          'B 无法从积分号内提出，只能由毕奥-萨伐尔定律积分求解。'
                          '(2) 不能。圆电流的磁场沿轴线逐点变化，空间无合适的对称回路，'
                          '同样只能用毕奥-萨伐尔定律。(3) 能。两无限长同轴圆柱面之间的磁场'
                          '具有轴对称性：在垂直于轴的平面内取以轴为中心的圆形回路，'
                          '回路上 B 大小相等、方向沿切线，∮B·dl = B·2πr = μ₀ΣI，'
                          '即可求出 B。',
             'maxScore': 10},
         ]},
        {'title': '第 3 次作业（7-8 ～ 7-9 安培力与磁力矩·磁场中的磁介质，含全章综合）',
         'dueDate': '2026-11-13T23:59:59+08:00',
         'items': [
            {'type': 'choice',
             'question': '［教材习题 7-5］半径为 R 的圆柱形无限长载流直导线置于均匀无限大'
                         '磁介质之中，导线中电流为 I，磁介质相对磁导率 μ_r（μ_r < 1）。'
                         '则与导线接触的磁介质表面上的磁化电流面密度为（　）',
             'options': ['−(μ_r − 1)I/(2πR)',
                         '(μ_r − 1)I/(2πR)',
                         'μ_r·I/(2πR)',
                         'I/(2πμ_rR)'],
             'answer': 1,
             'explanation': '选 B。导线表面处 H = I/(2πR)，磁化强度 M = (μ_r − 1)H '
                            '= (μ_r − 1)I/(2πR)，磁化电流面密度 j′ = M。'
                            'μ_r < 1（抗磁质）时 j′ < 0，即磁化电流与传导电流方向相反，'
                            '部分抵消传导电流的磁场，故 B < B₀。'},
            {'type': 'fill',
             'question': '［教材习题 7-43］为测某磁性材料的相对磁导率，将其做成截面为矩形'
                         '的圆环样品并绕成螺绕环：圆环平均周长 0.10 m，横截面积 '
                         '0.50×10⁻⁴ m²，线圈 200 匝。通 0.10 A 电流时测得穿过横截面的'
                         '磁通量为 6.0×10⁻⁵ Wb。则该材料的相对磁导率 μ_r ≈ '
                         '______ ×10³（保留 3 位有效数字；μ₀ = 4π×10⁻⁷ N·A⁻²）。',
             'blanks': [{'answer': '4.78', 'tolerance': 0.1}],
             'explanation': 'B = Φ/S = 6.0×10⁻⁵/(0.50×10⁻⁴) = 1.2 T；'
                            '由磁介质中的安培环路定理 H = NI/L = 200×0.10/0.10 = 200 A/m；'
                            'μ_r = B/(μ₀H) = 1.2/(4π×10⁻⁷×200) ≈ 4.78×10³。'},
            {'type': 'calculation',
             'question': '［教材习题 7-37］一根长直导线载有电流 I₁ = 30 A，旁边共面放置'
                         '载流矩形回路，I₂ = 20 A；回路靠近导线的边距导线 d = 1.0 cm，'
                         '该边长 l = 0.12 m，回路宽 b = 8.0 cm（两长边均与直导线平行）。'
                         '求作用在回路上的合力大小（以 10⁻³ N 为单位填数值，保留 3 位'
                         '有效数字；μ₀ = 4π×10⁻⁷ N·A⁻²）。',
             'answer': 1.28, 'unit': '×10⁻³ N', 'tolerance': 0.02,
             'solution': '两短边上的安培力相互抵消。近边（r = d）：'
                         'F₁ = I₂l·μ₀I₁/(2πd) = 20×0.12×2×10⁻⁷×30/0.01 = 1.44×10⁻³ N，'
                         '指向直导线（同向电流相吸）；远边（r = d + b = 9.0 cm）：'
                         'F₂ = 20×0.12×2×10⁻⁷×30/0.09 = 1.6×10⁻⁴ N，背离直导线。'
                         '合力 F = F₁ − F₂ = 1.28×10⁻³ N，方向指向长直导线。'},
            {'type': 'qa',
             'question': '［教材问题 7-22］一根有限长的载流直导线在均匀磁场中沿着磁感线'
                         '移动，磁力对它是否总是做功？什么情况下磁力做功？'
                         '什么情况下磁力不做功？',
             'rubric': '写出安培力方向：F = Il × B，垂直于导线与 B 组成的平面（3 分）；'
                       '沿磁感线方向移动时 F 与位移垂直，不做功（3 分）；导线在 F 方向上有'
                       '位移分量（横向移动）时磁力才做功（2 分）；指出磁力做功的能量最终来自'
                       '维持电流的电源（洛伦兹力本身不做功）（2 分）',
             'reference': '不总是做功。载流直导线受的安培力 F = Il × B，方向垂直于导线与 '
                          'B 组成的平面，大小方向都不随导线位置改变。当导线沿磁感线（即沿 B '
                          '方向）平移时，位移与 F 垂直，磁力不做功。只有当导线的位移在 F 的'
                          '方向上有分量时（例如横向移向或远离磁场边界、沿 F 方向运动），'
                          '磁力才做功。深层看：洛伦兹力对电荷永不做功，安培力做功的能量'
                          '实际上来自维持电流恒定的电源——导线移动时载流子合速度改变，'
                          '洛伦兹力沿导线方向的分量阻碍漂移运动，电源为克服它（反电动势）'
                          '而多消耗的电能，正好等于安培力对外所做的功。',
             'maxScore': 10},
         ]},
    ]
}

# ============================================================
# 配套视频（B 站 BV1eK4y1E7Cb 全 89 集，2026-08-23 经 ?p=31 选集列表复核：
# p=31「7.1恒定电流 磁场」35:28、p=32「7.2毕奥-萨伐尔定律」54:51、
# p=33「7.3磁场的高斯定理 安倍环路定律」49:10、
# p=34「7.4带电粒子在电场和磁场中的运动」39:19、
# p=35「7.5载流导线在磁场中所受的力」34:04、
# p=36「7.7介质中的安培环路定理」24:38。
# 注意：视频讲次编号与教材小节编号不一致（课程无「7.6」讲次），
# 本站一律按教材小节归位，视频标题不写讲次号。
# ============================================================
BVID_MWW = 'BV1eK4y1E7Cb'
NUM_NOTE = '视频课程讲次编号与教材小节编号不完全一致，本站按内容对应教材小节归位；'

def video_block(page, part_title, covers, duration, session, extra_note=''):
    link = 'https://www.bilibili.com/video/%s?p=%d' % (BVID_MWW, page)
    return {'type': 'video', 'source': 'bilibili', 'bvid': BVID_MWW, 'page': page,
            'title': '📺 视频学习：' + part_title,
            'caption': ('东北大学《大学物理》MOOC 课堂录播（马文蔚《物理学》配套课程），%s 配套；'
                        '本讲对应教材 %s，时长 %s。%s%s'
                        '<a href="%s" target="_blank" rel="noopener">在 B 站打开本讲 ↗</a>'
                        '（嵌入加载失败、或想看弹幕与讲义时点此）'
                        ) % (session, covers, duration, NUM_NOTE, extra_note, link)}

# 交互积木插入位置：before_section → 在该节标题积木之前插入（即上一节末尾）。
# 全站惯例：视频落在它所讲小节的【末尾】（学完正文再看视频），故覆盖 7-x 的视频
# 挂在 7-(x+1) 键上；章末最后一讲的覆盖节没有下一节 → 走 TAIL_MEDIA。
INSERTS = {
    '7.4': [video_block(31, '恒定电流 磁场',
                        '7-1 恒定电流、7-2 电源 电动势、7-3 磁场 磁感强度', '35:28', '第 1 次课')],
    '7.5': [video_block(32, '毕奥-萨伐尔定律',
                        '7-4 毕奥-萨伐尔定律（含磁矩、运动电荷的磁场）', '54:51', '第 1 次课')],
    '7.7': [video_block(33, '磁场的高斯定理 安培环路定理',
                        '7-5 磁通量 磁场的高斯定理、7-6 安培环路定理', '49:10', '第 2 次课')],
    '7.8': [
        video_block(34, '带电粒子在电场和磁场中的运动',
                    '7-7 带电粒子在磁场中的运动（质谱仪、回旋加速器、霍耳效应）', '39:19', '第 2 次课'),
        # 仿真落在 7-7 节末尾（本节标题之前）：带电粒子的圆周/螺旋运动
        {'type': 'simulation', 'simId': 'cyclotron-lab',
         'title': '回旋运动实验室',
         'hint': '调节粒子速率 v、磁感强度 B 与比荷 q/m：回旋半径 R = mv/(qB) 随 v 增大、'
                 '随 B 增大而减小；回旋周期 T = 2πm/(qB) 与速率无关——这正是回旋加速器的'
                 '设计依据。给 v 加上平行于 B 的分量，轨迹变成螺旋线（对照磁聚焦）。'},
    ],
    '7.9': [video_block(35, '载流导线在磁场中所受的力',
                        '7-8 载流导线在磁场中所受的力（安培力、磁力矩）', '34:04', '第 3 次课')],
}

TAIL_MEDIA = [video_block(36, '磁场中的磁介质',
                          '7-9 磁场中的磁介质（介质中的安培环路定理）', '24:38', '第 3 次课')]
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
        'id': 'ch07',
        'title': '恒定磁场',
        'subject': 'electromagnetism',
        'chapter': 7,
        'week': 'Week 7',
        'difficulty': '★★★★☆（矢量关系多：毕奥-萨伐尔定律与安培力的方向判断；'
                      '计算以对称性磁场 + 洛伦兹力圆周运动为主）',
        'source': '马文蔚《物理学》第七版 第七章（OCR fixed 版转换 + 人工精选作业）',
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
