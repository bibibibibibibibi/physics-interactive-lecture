#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
md2blocks_ch01.py — 马文蔚《物理学》第 1 章 OCR(fixed 版) → 积木 JSON 转换器

输入：大学物理课本ocr工程/vol1/chapters/01_第一章_质点运动学_fixed.md
输出：data/chapters/ch01.json
另：拷贝全部引用插图到 assets/images/ch01/（figures/ 与 images/ 两个源目录）

与 md2blocks_ch12.py 同管线，本章差异：
  - vol1 OCR 质量高：无字符级乱码，公式保留 \\mathbf 矢量记号
  - 节标题「1-1 质点运动的描述」为无 # 前缀的裸行；1-2、1-3 为 ## 标题
  - 小标题三级：## 一、（h3）/ ### 1. 或 ### 一、（h4）/ #### 1.（h5）
  - 例 1~例 6 为 **例N** 行内标记，以 --- 或 ## 标题为边界
  - 例 4 的「导弹射程估算」段与伽利略小传不是例题内容，用停止标记切出
  - 表格为 GitHub markdown 表（表 1-1、表 1-2、例 3 结果表），转为 table 积木
  - 上册无答案册：作业答案全部自行推导并在解析中注明
"""
import json, re, shutil, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MD = ROOT / "大学物理课本ocr工程/vol1/chapters/01_第一章_质点运动学_fixed.md"
FIGDIRS = [MD.parent / "figures", MD.parent / "images"]
OUT = ROOT / "data/chapters/ch01.json"
ASSET = ROOT / "assets/images/ch01"

# ============================================================
# OCR 数学清洗（本章很干净，只做空格坍塌与结构规整）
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
    """解析 GitHub markdown 表（行间允许空行），返回 (headers, rows, next_i)。"""
    n = len(lines)
    grid = []
    while i < n:
        st = lines[i].strip()
        if not st:                          # 空行：向后看，下一非空行仍是 | 则继续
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

EXAMPLE_STOP = {'4': '利用斜抛物体的运动方程式'}   # 例 4 之后切回正文

def parse_example(lines, i, blocks, cur_section, num):
    """i 指向 **例N** 之后的第一行；返回下一未消费行号。"""
    prob_parts, sol_parts, in_sol = [], [], False
    n = len(lines)
    stop_mark = EXAMPLE_STOP.get(num)
    while i < n:
        st = lines[i].strip()
        if st.startswith('## ') or st == '---' or re.match(r'^\*\*例\d+\*\*$', st):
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
                    if name in EXAMPLE_IMG_REMOVE:
                        continue          # OCR 错置图片（如例 4 的伽利略画像）
                    out.append('<img src="assets/images/ch01/%s" style="max-width:60%%">' % name)
                    copied_figs.add(name)
            elif p.startswith('<table>'):
                out.append(p)
            else:
                out.append(clean_text(p))
        return out

    blocks.append({
        'type': 'example',
        'title': '教材例题（%s 节 · 例 %s）' % (cur_section, num),
        'problem': '<br>'.join(to_html(prob_parts)) or '（题目见原书）',
        'solution_steps': to_html(sol_parts),
        'answer': None
    })
    return i

def parse(md_lines):
    blocks = []
    i, n = 0, len(md_lines)
    cur_section = '1.0'
    pending_table_caption = None

    def flush_para(buf):
        nonlocal pending_table_caption
        if not buf:
            return
        text = ' '.join(x.strip() for x in buf if x.strip())
        if not text:
            return
        mb = re.match(r'^\*\*(表\s*1-\d+[^*]*)\*\*$', text)
        if mb:
            pending_table_caption = clean_text(mb.group(1))
            buf.clear()
            return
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

        # ---- 例题（**例N** 行内标记）----
        mex = re.match(r'^\*\*例(\d+)\*\*$', st)
        if mex:
            i = parse_example(md_lines, i + 1, blocks, cur_section, mex.group(1))
            continue

        # ---- 节标题：## 1-2 / ## 1-3，或裸行 1-1 ----
        msec = re.match(r'^(?:##\s+)?1-(\d+)\s+(\S.*)$', st)
        if msec and (st.startswith('##') or i < 10):
            cur_section = '1.' + msec.group(1)
            blocks.append({'type': 'section', 'number': cur_section, 'title': msec.group(2).strip()})
            i += 1
            continue

        # ---- 小标题 ----
        if st.startswith('## '):
            h = st[3:].strip()
            if h.startswith('第一章'):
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
                           'src': 'assets/images/ch01/%s' % name,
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
                    or re.match(r'^\*\*例\d+\*\*$', s2)):
                break
            buf.append(s2); i += 1
        flush_para(buf)

    return blocks

# ============================================================
# 插图审查区（题注按教材内容重写；(a)(b) 孤儿段删除）
# ============================================================
FIG_CAPTIONS = {
    'pages_0_50_4a6218c96ef59b567240e03eec8af119b602a637491b679591a4da65bf865205.png':
        '图 1-1 位置矢量',
    'pages_0_50_a79763321c816691b7173d61a159bbeec463bcd680ebb492ff0b2a3a57ddf08e.png':
        '图 1-2 位矢随时间变化（运动方程的几何意义）',
    'pages_0_50_fd8f78f46d46eec56108c6f996dfca5859e4f2fcdc6e95146b5676d54d4063f2.png':
        '图 1-3(a) 位移矢量：Δr = r_B − r_A',
    'pages_0_50_92cc698ffc93467efd085aeb6a307ae740a8981541e154649d881929be28b36c.png':
        '图 1-3(b) 位移沿坐标轴的分解',
    'pages_0_50_13da3d0b39c9c6a9e76488fb385f154ef2d4c2b0e0550487fc21d7f18dbd73f2.png':
        '图 1-4 平均速度：位移 Δr 与位矢 r₁、r₂ 的关系',
    'pages_0_50_ebf793c5888632286c1b7f67b19812899d85b6952e2fadb34656a9e44e3cdba2.png':
        '图 1-5 速度、分速度及其速度分量',
    'pages_0_50_4d97a0f673caa6926c25b47cbd5d1c9abca3e3857bfed06c112e7dd5903fce34.png':
        '图 1-6 例 1 质点的运动轨迹 y = 0.25x² − x + 3.0',
    'pages_0_50_b3f082a2824e501e2f29a889d92c34cec285089b8208c8bc59e22be275923c7e.png':
        '图 1-7 例 2 刚性细杆连接的两物体',
    'pages_0_50_4933a5b9df346f758b94d4cac4947e893717173266bdddecd1e6aa1d700d2311.png':
        '图 1-8 曲线运动的加速度：加速度方向指向轨迹凹侧',
    'pages_0_50_98060b17afd6e048a189349660ef5ba73c721c22d2821bfe9f3a48b435c111cf.jpg':
        '图 1-9 例 4 抛体运动的位移合成',
    'pages_0_50_114c7e145e74527b7861f8554822720b21702a8b78ab9586bd843e143f705534.png':
        '图 1-10 例 4 斜抛运动的轨迹与射程',
    'pages_0_50_ffab2a98eecaafe03513ddce9c4c07c80e8ae26e8daed5592eb3b14e43883d7d.png':
        '图 1-11 例 4 空气阻力使实际弹道不对称、射程变短',
    'pages_0_50_18afa3cfde68b3c104610ead986304cb8e2f25d3055c813b5868e9e8de76124a.png':
        '图 1-12 平面极坐标',
    'pages_0_50_cb91e15e5a2cdb292fef2882a322dfe7fc4a2b24fe00dcfb795058208c9b96c2.png':
        '图 1-13 质点在平面上作圆周运动',
    'pages_0_50_e6dacc1305b682f38eb04b4fe68b282fc2c1e7fb8bbce1a0d1de0548b8ed89ff.png':
        '图 1-14 切向单位矢量 e_t',
    'pages_0_50_c56d47be01e9f16c34473a0d14baf2696fec879c6aff8a172463dfa79b5ebc73.png':
        '图 1-15(a) 切向单位矢量随位置的变化（A→B）',
    'pages_0_50_e5bfe0b7c7b81297915b4c7ad60f5576a26debebe8e802c11f4261698cc18970.png':
        '图 1-16 法向单位矢量 e_n 与切向单位矢量 e_t 相垂直',
    'pages_0_50_c0f597a70e08768a4ee5b7ae52c1d2e8c35181f4eb1b6d9ac739254a7989a0a5.png':
        '图 1-17 变速圆周运动的加速度',
    'pages_0_50_f7b9931131f2edfb3a32b69c71b8d7698d9ae9c1e4b9238f384c3d910f3eb29f.png':
        '图 1-18 例 5 歼击机沿圆弧俯冲',
    'pages_0_50_148e5b8d9eda6e191d24a82bef05601f5059985b7f12890705d8ea72e52ff078.jpg':
        '图 1-19 低速运动时，时间和空间的测量是绝对的',
    'pages_0_50_66280cce9b5104a55667a09ea6b1f9df739a58fc209a4a36432b3a63a26cdb80.png':
        '图 1-20(a) 车上观察者看到钢球竖直上升下落',
    'pages_0_50_c22580a85445cc19a868dc68f9352e55cbee3a369157c699155939be89f3364c.png':
        '图 1-20(b) 地面观察者看到钢球作抛物线运动',
    'pages_0_50_fig1_21_coordinate_displacement.png':
        '图 1-21 质点在相对作匀速直线运动的两个坐标系中的位移',
    'pages_0_50_90207eb45d1bca65a4743ec6f6ad6c632bb146548805aba58fa207c614326287.png':
        '图 1-22 速度的相对性：v = v′ + u',
    'pages_0_50_88fa6d3b02e477a00a9038b0d86d32f1c9caae24361fdeb6ae4fd035d577ebc3.png':
        '图 1-23 例 6 平板车上的弹射器',
}

FIG_REMOVE = set()   # 目检无残缺图；图 1-9 错位处理见 EXAMPLE_IMG_REMOVE

# OCR 把伽利略画像错置为例 4 的图 1-9——从例题中剔除，移至人物小传旁
EXAMPLE_IMG_REMOVE = {'pages_0_50_98060b17afd6e048a189349660ef5ba73c721c22d2821bfe9f3a48b435c111cf.jpg'}
PORTRAIT_FIG = {'type': 'figure',
                'src': 'assets/images/ch01/pages_0_50_98060b17afd6e048a189349660ef5ba73c721c22d2821bfe9f3a48b435c111cf.jpg',
                'caption': '伽利略画像（原书页边插图）'}

# 图 1-15(b) OCR 未提取到，已按矢量关系程序化重绘，插在 (a) 之后
EXTRA_FIG_AFTER = {
    'pages_0_50_c56d47be01e9f16c34473a0d14baf2696fec879c6aff8a172463dfa79b5ebc73.png':
        {'type': 'figure', 'src': 'assets/images/ch01/fig1_15b.png',
         'caption': '图 1-15(b) Δe_t 矢量图（本站按 e_t2−e_t1 关系重绘）：|Δe_t| = 2sin(Δθ/2) → Δθ（Δt→0）'},
}

# 孤儿题注/子图标记段落，整段删除
TEXT_DROP_RES = [
    r'^\([a-z]\)$',
    r'^\(a\)车作匀速直线运动时，车上的人观察到钢球作直线运动$',
    r'^\(b\)车作匀速直线运动时，地面上的人观察到钢球作抛物线运动$',
    r'^图\s*1-20\s*物体运动的轨迹依赖于观察者所处的参考系$',
]

TEXT_FIX_PAIRS = [
    # 图 1-20(b) 题注断行并入段落的情况在 audit 阶段处理
]

def audit_figures(blocks):
    out = []
    for b in blocks:
        if b['type'] == 'figure':
            nm = Path(b.get('src', '')).name
            if nm in FIG_REMOVE:
                print('  [插图审查] 撤下残缺/存疑图：%s' % nm[:24], file=sys.stderr)
                continue
            if nm in FIG_CAPTIONS:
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
                    print('  [插图审查] 删除孤立题注段落：%s' % t[:30], file=sys.stderr)
                    continue
                # 紧随 figure 的短题注段 → 删除（题注由 FIG_CAPTIONS 统一展示，避免重复）
                if prev_figure and re.match(r'^图\s*\d+-\d+', t) and len(t) < 40:
                    print('  [插图审查] 题注并入 figure 卡片：%s' % t[:30], file=sys.stderr)
                    continue
            # 伽利略小传 → callout，画像置于其前
            if m and m.group(1).startswith('伽利略(Galileo'):
                final.append(dict(PORTRAIT_FIG))
                final.append({'type': 'callout', 'calloutType': 'info',
                              'title': '人物小传：伽利略 Galileo Galilei（1564—1642）',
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
    'summary': '本章是经典力学的入门章：从参考系与质点模型出发，用位置矢量、运动方程、位移、速度、加速度定量描述质点的运动；掌握抛体运动等典型曲线运动的分析方法；引入圆周运动的角量描述与切向、法向加速度；最后讨论运动描述的相对性与伽利略速度变换。',
    'prerequisites': ['中学物理运动学基础', '矢量运算与微积分初步'],
    'objectives': ['理解参考系与质点模型的意义', '掌握位矢、位移、速度、加速度的矢量定义与分量计算', '会求解两类运动学问题（运动方程⇄运动状态）', '掌握抛体运动的轨迹、射高与射程分析', '掌握圆周运动的角量描述与切向/法向加速度', '理解运动的相对性，会用伽利略速度变换解题']
}

SOCRATIC = {
    'type': 'socratic',
    'chapter': '1 质点运动学',
    'sessions': [
        {'label': '第 1 次课讨论（1-1 质点运动的描述）',
         'topics': [
            {'title': 'v = dr/dt 对吗？（教材问题 1-3）',
             'question': '已知质点的运动方程为 r = x(t)i + y(t)j，有人说其速度和加速度分别为 v = dr/dt、a = d²r/dt²，其中 r = √(x²+y²)。这个说法对吗？提示：注意等式两边的量纲与方向——位矢的「模」对时间求导，和位矢「本身」对时间求导，差在哪里？试举一个 r 不变但 v ≠ 0 的运动实例。'}
         ]},
        {'label': '第 2 次课讨论（1-2 圆周运动 ～ 1-3 相对运动）',
         'topics': [
            {'title': '船过河，船头该朝哪个方向？',
             'question': '一人划船横渡水流湍急的大河，要到达正对岸，船头应该指向正对岸吗？请分别从岸上观察者和船上观察者的角度分析：两个参考系里船的轨迹分别是什么样？若要过河时间最短，船头又该指向哪里？两种目标能同时达到吗？（可对照课后习题 1-31 用伽利略速度变换定量验证）'}
         ]},
    ]
}

HOMEWORK = {
    'type': 'homework',
    'title': '本章作业',
    'allowRetry': 2,
    'showAnswerAfter': True,
    'batches': [
        {'title': '第 1 次作业（1-1 质点运动的描述）',
         'dueDate': '2026-08-28T23:59:59+08:00',
         'items': [
            {'type': 'choice',
             'question': '［教材习题 1-1(1)］质点作曲线运动，在时刻 t 位矢为 r、速度为 v、速率为 v，t 至 t+Δt 内位移为 Δr、路程为 Δs、位矢大小的变化量为 Δr。根据上述情况，则必有（　）',
             'options': ['|Δr| = Δs = Δr',
                         '|Δr| ≠ Δs ≠ Δr；当 Δt→0 时有 |dr| = ds ≠ dr',
                         '|Δr| ≠ Δr ≠ Δs；当 Δt→0 时有 |dr| = dr ≠ ds',
                         '|Δr| = Δs ≠ Δr；当 Δt→0 时有 |dr| = dr = ds'],
             'answer': 1,
             'explanation': '选 B。曲线运动中位移的大小不等于路程，也不等于位矢模的变化；只有 Δt→0 时位移元的大小 |dr| 才等于路程元 ds，而 dr（位矢模的微分）一般不等于 ds。（上册无答案册，本答案按概念推定）'},
            {'type': 'fill',
             'question': '［教材习题 1-6］已知质点沿 x 轴作直线运动，运动方程为 x = 2 + 6t² − 2t³（x 以 m 计，t 以 s 计）。运动开始后 4.0 s 内：位移大小为 ______ m，所通过的路程为 ______ m；t = 4 s 时质点的速度为 ______ m/s，加速度为 ______ m/s²。',
             'blanks': [{'answer': '32', 'tolerance': 0.5}, {'answer': '48', 'tolerance': 0.5},
                        {'answer': '-48', 'tolerance': 0.5}, {'answer': '-36', 'tolerance': 0.5}],
             'explanation': 'x(0)=2 m，x(4)=−30 m，位移 = −32 m（大小 32 m）。v=dx/dt=12t−6t²，t=2 s 时 v=0 转向，x(2)=10 m，路程 =(10−2)+|−30−10| = 8+40 = 48 m。v(4)=48−96=−48 m/s；a=dv/dt=12−12t，a(4)=−36 m/s²。（答案按公式推定，依据同上）'},
            {'type': 'calculation',
             'question': '［教材习题 1-9］质点的运动方程为 x = −10t + 30t²，y = 15t − 20t²（x、y 以 m 计，t 以 s 计）。求初速度的大小（结果以 m/s 为单位，保留 1 位小数）。',
             'answer': 18.0, 'unit': 'm/s', 'tolerance': 0.1,
             'solution': 'v₀ₓ = dx/dt|₀ = −10 m/s，v₀_y = dy/dt|₀ = 15 m/s，v₀ = √((−10)²+15²) = √325 ≈ 18.0 m/s，方向与 x 轴正向成 180°−arctan(15/10) ≈ 123.7°。加速度 aₓ=60 m/s²、a_y=−40 m/s²，a = √5200 ≈ 72.1 m/s²，方向与 x 轴成 arctan(−40/60) ≈ −33.7°。（答案按公式推定，依据同上）'},
            {'type': 'qa',
             'question': '［教材问题 1-7］一人站在地面上用枪瞄准悬挂在树上的木偶。当子弹从枪口射出时，木偶正好从树上由静止自由下落。试问为什么子弹总可以射中木偶？',
             'rubric': '指出子弹与木偶的加速度相同（均为重力加速度 g）（3 分）；用相对运动或运动叠加原理说明：在重力场中两者一同「下落」，相对加速度为零（4 分）；得出结论：子弹相对木偶沿瞄准线匀速接近，故必命中（不计空气阻力、命中前木偶未落地）（3 分）',
             'reference': '子弹出膛后与木偶一样只受重力，二者加速度完全相同，相对加速度为零。因此若以木偶（自由下落参考系）为参照，子弹不受重力影响，沿初始瞄准方向作匀速直线运动，必然命中（前提是命中前木偶尚未落地、且不计空气阻力）。从地面系看，子弹沿抛物线运动，但在同一时间内两者下落的竖直位移 ½gt² 完全相同，子弹始终在瞄准线上。',
             'maxScore': 10},
         ]},
        {'title': '第 2 次作业（1-2 圆周运动 ～ 1-3 相对运动）',
         'dueDate': '2026-09-04T23:59:59+08:00',
         'items': [
            {'type': 'choice',
             'question': '［教材习题 1-4］一个质点在作圆周运动时，则（　）',
             'options': ['切向加速度一定改变，法向加速度也改变',
                         '切向加速度可能不变，法向加速度一定改变',
                         '切向加速度可能不变，法向加速度不变',
                         '切向加速度一定改变，法向加速度不变'],
             'answer': 1,
             'explanation': '选 B。匀速率圆周运动时切向加速度恒为零（不变），故切向加速度「可能」不变；法向加速度 a_n=v²/r 的方向始终指向圆心、时刻在转，方向必然改变，变速时大小也变，故法向加速度一定改变。（上册无答案册，本答案按概念推定）'},
            {'type': 'fill',
             'question': '［教材习题 1-29］在无风的下雨天，一列火车以 v₁ = 20.0 m/s 的速度匀速前进，车内旅客看见玻璃窗外的雨滴和竖直线成 75° 角下降。设雨滴匀速下落，则雨滴相对地面的下落速度 v₂ 为 ______ m/s（保留 2 位小数）。',
             'blanks': [{'answer': '5.36', 'tolerance': 0.05}],
             'explanation': '雨滴相对车的速度为 v₂−v₁（矢量），其与竖直方向夹角满足 tan75° = v₁/v₂，故 v₂ = v₁/tan75° = 20.0/3.732 ≈ 5.36 m/s。（答案按公式推定，依据同上）'},
            {'type': 'calculation',
             'question': '［教材习题 1-26(1)］一质点在半径为 0.10 m 的圆周上运动，角位置 θ = 2 + 4t³（θ 以 rad 计，t 以 s 计）。求 t = 2.0 s 时质点的法向加速度（结果以 m/s² 为单位，保留 1 位小数）。',
             'answer': 230.4, 'unit': 'm/s²', 'tolerance': 1.0,
             'solution': 'ω = dθ/dt = 12t²，t=2 s 时 ω = 48 rad/s；a_n = Rω² = 0.10×48² = 230.4 m/s²。附：α = dω/dt = 24t，t=2 s 时 a_t = Rα = 4.8 m/s²，总加速度 a = √(230.4²+4.8²) ≈ 230.5 m/s²。（答案按公式推定，依据同上）'},
            {'type': 'qa',
             'question': '［教材问题 1-14］两个质点分别以初速度 v₁₀ 和 v₂₀ 抛出，两初速度在同一平面内且与水平面的夹角分别为 θ₁ 和 θ₂。有人说，在任意时刻，两质点的相对速度是一常量。你说对吗？',
             'rubric': '明确回答「对」（2 分）；指出两质点均只受重力、加速度同为 g（3 分）；论证相对加速度 a₁−a₂ = 0，故相对速度 v₁₀−v₂₀ 不随时间变化（4 分）；可举相对轨迹为匀速直线加以说明（1 分）',
             'reference': '对。两质点抛出后均只受重力，加速度都是 g，相对加速度 a₁−a₂ = g−g = 0，所以相对速度恒等于初始相对速度 v₁₀−v₂₀，为常量。也就是说，在一个以 g 自由下落的参考系中看，两质点各自作匀速直线运动，彼此匀速远离或接近。',
             'maxScore': 10},
         ]},
    ]
}

# ============================================================
# 配套视频（B 站 BV1eK4y1E7Cb《【大学物理】东北大学 马文蔚（高清版）》全 89 集。
# 2026-08-21 通过 ?p=2 页面完整选集列表一次性核实全部 89 讲标题与顺序：
# p=2「1.1质点运动描述」、p=3「1.2圆周运动与一般平面曲线运动」、p=4「1.3相对运动」。
# 编号说明：视频标题中的 1.x 是课程讲次编号，本章恰好与教材小节一一对应；
# 卡片标题不显示讲次编号，以教材小节号标注覆盖范围。
# ============================================================
BVID_MWW = 'BV1eK4y1E7Cb'

def video_block(page, part_title, covers, duration, session):
    link = 'https://www.bilibili.com/video/%s?p=%d' % (BVID_MWW, page)
    return {'type': 'video', 'source': 'bilibili', 'bvid': BVID_MWW, 'page': page,
            'title': '📺 视频学习：' + part_title,
            'caption': ('东北大学《大学物理》MOOC 课堂录播（马文蔚《物理学》配套课程），%s 配套；'
                        '本讲对应教材 %s，时长 %s。'
                        '注意：视频标题里的 1.x 是该课程的讲次编号，与教材小节号含义不同，'
                        '请以本卡片标注的教材小节为准。'
                        '<a href="%s" target="_blank" rel="noopener">在 B 站打开本讲 ↗</a>'
                        '（嵌入加载失败、或想看弹幕与讲义时点此）'
                        ) % (session, covers, duration, link)}

# 交互积木插入位置：before_section → 在该节标题积木之前插入（即上一节末尾）
INSERTS = {
    '1.2': [  # 1-1 结束后（例 4 抛体之后）：抛体仿真 + 第 1 次课视频
        {'type': 'simulation', 'simId': 'projectile',
         'title': '抛体运动模拟器',
         'hint': '拖动初速度箭头（或调节 v₀ 与抛射角 α）发射抛体，实时观察轨迹、射高、射程与飞行时间；可叠加多条轨迹对比不同角度，验证 45° 射程最大。'},
        video_block(2, '质点运动的描述', '1-1 质点运动的描述（参考系·位矢·速度·加速度·抛体）', '50:25', '第 1 次课'),
    ],
    '1.3': [  # 1-2 结束后
        video_block(3, '圆周运动与一般平面曲线运动', '1-2 圆周运动（角量描述·切向与法向加速度）', '44:47', '第 2 次课'),
    ],
}

# 1-3 结束后（正文末尾）
TAIL_MEDIA = [
    video_block(4, '相对运动', '1-3 相对运动（伽利略速度变换）', '31:22', '第 2 次课'),
]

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
                shutil.copy2(src, ASSET / name)
                copied_figs.add(name); nfig += 1
            else:
                missing.append(name)
            del b['_srcfile']
        elif b['type'] == 'figure':      # 人工插入图（画像/补绘图），按需从源目录拷贝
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
        'id': 'ch01',
        'title': '质点运动学',
        'subject': 'mechanics',
        'chapter': 1,
        'week': 'Week 1',
        'difficulty': '★★☆☆☆（矢量与微积分入门，概念辨析多）',
        'source': '马文蔚《物理学》第七版 第一章（OCR fixed 版转换 + 人工精选作业）',
        'next': {'id': 'ch02', 'number': 2, 'title': '牛顿运动定律'},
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
