#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
md2blocks_ch02.py — 马文蔚《物理学》第 2 章 OCR(fixed 版) → 积木 JSON 转换器

输入：大学物理课本ocr工程/vol1/chapters/02_第二章_牛顿运动定律_fixed.md
输出：data/chapters/ch02.json
另：拷贝全部引用插图到 assets/images/ch02/（figures/ 与 images/ 两个源目录）

与 md2blocks_ch01.py 同管线，本章差异：
  - 节标题全部为 ## 2-N 形式（无裸行问题）
  - 例题编号每节重启：例 1~2（2-3 节）、例 1~5（2-4 节）、例 1~2（2-5 节），
    标题用「2-4 节 · 例 1」格式区分
  - 例题解析以任何 # 标题为边界（2-3 节例 1 之后紧跟 ### 三、摩擦力）
  - 2-5 节例 2 之后无分隔线，用停止标记切出「惯性离心力」正文段
  - 图 2-5(a)（阿特伍德机示力图）OCR 未提取到，程序化补绘后插到 (b) 图前
  - 例题内 (a)/(b)/(c)/(2) 等孤儿子图标记段删除
  - 牛顿小传段 → callout（无画像）
  - 表 2-1 四种基本相互作用 → table 积木（**表2-1** 题注行暂存）
  - 正文段内 **重点** 标记转 <strong>
  - 上册无答案册：作业答案全部自行推导并在解析中注明
"""
import json, re, shutil, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MD = ROOT / "大学物理课本ocr工程/vol1/chapters/02_第二章_牛顿运动定律_fixed.md"
FIGDIRS = [MD.parent / "figures", MD.parent / "images"]
OUT = ROOT / "data/chapters/ch02.json"
ASSET = ROOT / "assets/images/ch02"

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

# 例题内容停止标记：key = 小节号:例号（例题后无 --- 分隔、紧跟正文时切出）
EXAMPLE_STOP = {
    '2.5:2': '下面我们来介绍惯性离心力',
}

# 例题内孤儿子图标记/编号段（(a) (b) (c) (2) 等），整段删除
EXAMPLE_DROP_RES = [r'^\([a-z0-9]\)$']

# 图 2-5(a) OCR 未提取到 → 程序化补绘（tools/draw_fig2_5a.py 生成），插到 (b) 图之前
EXAMPLE_IMG_PREPEND = {
    'pages_50_100_4fdd669076f0560f610a1913633873543cc04bd864d8ebcc7b8c9f8129bd951e.png':
        ['<img src="assets/images/ch02/fig2_5a.png" style="max-width:52%">',
         '<div class="figcap">图 2-5(a) 阿特伍德机示力图（OCR 缺图，本站按题意补绘）</div>'],
}

def parse_example(lines, i, blocks, cur_section, num):
    """i 指向 **例N** 之后的第一行；返回下一未消费行号。"""
    prob_parts, sol_parts, in_sol = [], [], False
    n = len(lines)
    stop_mark = EXAMPLE_STOP.get('%s:%s' % (cur_section, num))
    while i < n:
        st = lines[i].strip()
        if st.startswith('#') or st == '---' or re.match(r'^\*\*例\d+\*\*$', st):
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
                        print('  [插图审查] 例中补插缺图：fig2_5a.png', file=sys.stderr)
                    out.append('<img src="assets/images/ch02/%s" style="max-width:60%%">' % name)
                    copied_figs.add(name)
            elif p.startswith('<table>'):
                out.append(p)
            else:
                t = clean_text(p)
                if any(re.match(r, t) for r in EXAMPLE_DROP_RES):
                    print('  [插图审查] 例中删除孤立子图标记：%s' % t, file=sys.stderr)
                    continue
                out.append(re.sub(r'\*\*([^*]+)\*\*', r'<strong>\1</strong>', t))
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
    cur_section = '2.0'
    pending_table_caption = None

    def flush_para(buf):
        nonlocal pending_table_caption
        if not buf:
            return
        text = ' '.join(x.strip() for x in buf if x.strip())
        if not text:
            return
        mb = re.match(r'^\*\*(表\s*2-\d+[^*]*)\*\*$', text)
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

        # ---- 例题（**例N** 行内标记）----
        mex = re.match(r'^\*\*例(\d+)\*\*$', st)
        if mex:
            i = parse_example(md_lines, i + 1, blocks, cur_section, mex.group(1))
            continue

        # ---- 节标题：## 2-1 … ## 2-5 ----
        msec = re.match(r'^##\s+2-(\d+)\s+(\S.*)$', st)
        if msec:
            cur_section = '2.' + msec.group(1)
            blocks.append({'type': 'section', 'number': cur_section, 'title': msec.group(2).strip()})
            i += 1
            continue

        # ---- 小标题 ----
        if st.startswith('## '):
            h = st[3:].strip()
            if h.startswith('第二章'):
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
                           'src': 'assets/images/ch02/%s' % name,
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
# 插图审查区（题注按教材内容重写）
# ============================================================
FIG_CAPTIONS = {
    'pages_0_50_13d38910cc400b84e3c3c1ada1f8aa07374f964d7c5b19e2f75562b431e2ac86.png':
        '图 2-1 自然坐标系中的加速度：切向分量 a_t 与法向分量 a_n',
    'pages_0_50_83c0a6a4522ade4035a1ad9b4ddfe4d56aba3919e0a552994d34f307f453cc48.png':
        '图 2-2 相互作匀速直线运动的两个参考系 S 与 S′',
    'pages_50_100_e6831ae31c169c550991f58d2540c0eed9222debe585d212873438951ac40767.png':
        '图 2-10 惯性力：加速车厢光滑桌面上的小球',
    'pages_50_100_9a88fdd77af74d3a8afa6626021ece2bb9d9f04f73c2a7c704865040800b5766.png':
        '图 2-13 惯性离心力：转台上弹簧牵引的小球',
}

FIG_REMOVE = set()   # 目检后登记残缺图

EXTRA_FIG_AFTER = {}

# 孤儿题注/子图标记段落，整段删除（正文区）
TEXT_DROP_RES = [
    r'^\([a-z]\)$',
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
            # 牛顿小传 → callout
            if m and m.group(1).startswith('牛顿(Isaac Newton'):
                final.append({'type': 'callout', 'calloutType': 'info',
                              'title': '人物小传：牛顿 Isaac Newton（1643—1727）',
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
    'summary': '本章由「运动如何描述」进入「运动为何改变」：系统阐述牛顿三定律的内容与适用条件（惯性系），介绍物理量的单位与量纲检查法，分析万有引力、弹性力、摩擦力三种常见力，通过阿特伍德机、竖直圆周、圆锥摆、阻力抛体、黏性下沉等例题掌握隔离体法解题的两类动力学问题，最后引入非惯性系与惯性力（含惯性离心力）。',
    'prerequisites': ['第 1 章质点运动学（位矢、速度、加速度、圆周运动）', '矢量分解与微积分初步'],
    'objectives': ['理解牛顿三定律的内容与适用条件，能判断惯性系', '会用量纲检查法初步校验结果', '掌握万有引力、弹性力、摩擦力的规律与受力分析', '熟练使用隔离体法列牛顿方程求解两类动力学问题', '掌握自然坐标系中切向/法向分量的应用（圆周运动动力学）', '理解非惯性系与惯性力，会在加速参考系中列平衡/运动方程']
}

SOCRATIC = {
    'type': 'socratic',
    'chapter': '2 牛顿运动定律',
    'sessions': [
        {'label': '第 1 次课讨论（2-1 牛顿运动定律 ～ 2-2 单位和量纲）',
         'topics': [
            {'title': '桌面上的钢球为什么「无故」后退？（教材问题 2-9）',
             'question': '火车车厢的光滑桌面上放一个钢制小球。当火车速率增加时，车厢里的观察者看到小球向后加速滚去，却找不到任何水平方向的力——小球「无故」运动了。铁轨旁的观察者又会看到什么？火车减速时呢？追问：同一个小球、同一时刻，为什么两个观察者给出截然不同的描述？牛顿第一定律在哪个参考系里「失效」了？这与 2-5 节要引入的「惯性力」有什么联系？'}
         ]},
        {'label': '第 2 次课讨论（2-3 几种常见的力 ～ 2-4 应用举例）',
         'topics': [
            {'title': '猴子怎样才能看不到镜中的自己？（教材问题 2-3）',
             'question': '轻绳跨过光滑定滑轮，一端是猴子，另一端挂着与猴子等质量、等高度的镜子，开始时二者静止在同一水平面上。猴子不想看到镜中的像，试了三种办法：(1) 向上爬；(2) 向下爬；(3) 松手自由下落。追问：猴子向上爬时，绳子两边受力对称吗？镜子会怎么动？三种尝试中，猴子与镜子的「相对位置」各自如何变化？有没有任何一种办法能让它看不到像？（先定性分析，再用牛顿第二定律验证你的结论）'}
         ]},
        {'label': '第 3 次课讨论（2-5 非惯性系 惯性力）',
         'topics': [
            {'title': '电梯里的海龟为什么会「飘浮」起来？（教材问题 2-7）',
             'question': '升降机中放着一只海龟。在什么情况下，海龟会离开地板「飘浮」在空中？追问：此时电梯的加速度是多少、朝哪个方向？从地面惯性系看，海龟受力为零了吗？再从电梯参考系看，如何用「惯性力」解释飘浮？进一步：若电梯加速度向下且大于 g，又会发生什么？这与宇航员在空间站中的「失重」是不是同一回事？'}
         ]},
    ]
}

HOMEWORK = {
    'type': 'homework',
    'title': '本章作业',
    'allowRetry': 2,
    'showAnswerAfter': True,
    'batches': [
        {'title': '第 1 次作业（2-1 牛顿运动定律 ～ 2-2 单位和量纲）',
         'dueDate': '2026-09-11T23:59:59+08:00',
         'items': [
            {'type': 'choice',
             'question': '［教材习题 2-4］一物体沿固定圆弧形光滑轨道由静止下滑，在下滑过程中（　）',
             'options': ['它的加速度方向永远指向圆心，其速率保持不变',
                         '它受到的轨道的作用力的大小不断增加',
                         '它受到的合外力大小变化，方向永远指向圆心',
                         '它受到的合外力大小不变，其速率不断增加'],
             'answer': 1,
             'explanation': '选 B。物体沿圆弧下滑时速率增大，法向加速度 a_n = v²/R 随之增大；支持力需满足 F_N − mg cosθ = mv²/R，下滑中 v 增大且重力法向分量也增大，故 F_N 不断增加。加速度有切向分量，方向不指向圆心；合外力大小、方向都在变。（上册无答案册，本答案按概念推定）'},
            {'type': 'fill',
             'question': '［教材习题 2-16 改编］一质量为 10 kg 的质点在力 F 的作用下沿 x 轴作直线运动，已知 F = 120t + 40（F 以 N 计，t 以 s 计）。t = 0 时质点位于 x₀ = 5.0 m 处，速度 v₀ = 6.0 m/s。则 t = 2.0 s 时质点的速度为 ______ m/s，位置坐标为 ______ m。',
             'blanks': [{'answer': '38', 'tolerance': 0.1}, {'answer': '41', 'tolerance': 0.1}],
             'explanation': 'a = F/m = 12t + 4，积分得 v = 6 + 4t + 6t²，v(2) = 6 + 8 + 24 = 38 m/s；再积分得 x = 5 + 6t + 2t² + 2t³，x(2) = 5 + 12 + 8 + 16 = 41 m。（答案按公式推定，依据同上）'},
            {'type': 'calculation',
             'question': '［教材习题 2-7］一个食品袋最大能承受 230 N 的力而不破裂。要以 7.0 m/s² 的加速度把一只装有 15 kg 食品的袋子竖直提起，所需拉力为多少牛（取 g = 9.8 m/s²，结果保留整数）？并判断袋子是否会破裂。',
             'answer': 252, 'unit': 'N', 'tolerance': 2,
             'solution': '由牛顿第二定律 F − mg = ma，得 F = m(g + a) = 15 × (9.8 + 7.0) = 252 N。252 N > 230 N，袋子会破裂，故不能以该加速度提起——这就是要缓慢提袋的道理（缓慢时 a ≈ 0，F ≈ mg = 147 N）。（答案按公式推定，依据同上）'},
            {'type': 'qa',
             'question': '［教材问题 2-10］一物体相对于某参考系处于静止状态，是否可说此物体所受的合力一定为零呢？',
             'rubric': '明确回答「不一定」（2 分）；指出结论依赖于参考系是否为惯性系（3 分）；惯性系中静止 ⇒ 合力为零（牛顿第一定律）（2 分）；非惯性系中物体静止时，从惯性系看它正随参考系加速，合力不为零，需引入惯性力才能用平衡方程（3 分）',
             'reference': '不一定。若该参考系是惯性系，物体静止（加速度为零），由牛顿第二定律可知合力为零。但若参考系相对惯性系作加速运动（非惯性系），物体相对它静止时，从地面惯性系看物体正与该参考系一起加速，所受真实力的合力不为零；只有在非惯性系中引入惯性力 −ma₀ 之后，才能形式上写「合力（含惯性力）为零」。所以「静止 ⇒ 合力为零」这一说法只在惯性系中成立。',
             'maxScore': 10},
         ]},
        {'title': '第 2 次作业（2-3 几种常见的力 ～ 2-4 应用举例）',
         'dueDate': '2026-09-18T23:59:59+08:00',
         'items': [
            {'type': 'choice',
             'question': '［教材习题 2-2］用水平力 F_N 把一个物体压着靠在粗糙的竖直墙面上保持静止。当 F_N 逐渐增大时，物体所受的静摩擦力 F_f 的大小（　）',
             'options': ['不为零，但保持不变',
                         '随 F_N 成正比地增大',
                         '开始随 F_N 增大，达到某一最大值后，就保持不变',
                         '无法确定'],
             'answer': 0,
             'explanation': '选 A。物体静止，竖直方向静摩擦力与重力平衡：F_f = mg，与 F_N 无关。F_N 增大只是提高了最大静摩擦力 F_f0m = μ₀F_N（静摩擦的「上限」），实际静摩擦力仍等于 mg，不为零且保持不变。（上册无答案册，本答案按概念推定）'},
            {'type': 'fill',
             'question': '［教材 2-4 节例 3 改编］圆锥摆摆长 l = 0.50 m，小球在水平面内以角速率 ω = 5.0 rad/s 作匀速率圆周运动。则绳与竖直方向所成夹角 θ = ______ °（取 g = 9.8 m/s²，保留 1 位小数）。',
             'blanks': [{'answer': '38.4', 'tolerance': 0.5}],
             'explanation': '圆锥摆：F_T sinθ = mω²l sinθ、F_T cosθ = mg，两式相除并消元得 cosθ = g/(ω²l) = 9.8/(25 × 0.50) = 0.784，θ = arccos(0.784) ≈ 38.4°。（答案按公式推定，依据同上）'},
            {'type': 'calculation',
             'question': '［教材习题 2-11 改编］一汽车以 100 km/h 的速度在水平公路上行驶时，刹车长度为 20 m。若该车在坡度为 12° 的平直公路上以同样速率行驶，问上坡时刹车长度为多少米（结果保留 1 位小数，取 g = 9.8 m/s²）？',
             'answer': 18.5, 'unit': 'm', 'tolerance': 0.2,
             'solution': 'v = 100/3.6 = 27.78 m/s。水平路面刹车：μmg = ma → μ = v²/(2gs) = 27.78²/(2 × 9.8 × 20) ≈ 1.97。上坡刹车时摩擦力与重力分力同向（均沿斜面向下）：a = g(μ cos12° + sin12°) = 9.8 × (1.97 × 0.978 + 0.208) ≈ 20.9 m/s²，s = v²/(2a) = 771.6/41.8 ≈ 18.5 m。（下坡时 a = g(μ cosθ − sinθ) ≈ 16.8 m/s²，s ≈ 22.9 m。）（答案按公式推定，依据同上）'},
            {'type': 'qa',
             'question': '［教材问题 2-1］一探险者欲往山涧对面，他把拴有绳子的锚钩掷到对面大树上固定，将绳的另一端拴在腰上拉直，然后荡过山涧。绳的张力在什么位置最大？为什么？',
             'rubric': '明确指出最低点张力最大（3 分）；用法向动力学方程 F_T = mg cosθ + mv²/l 说明张力由「重力法向分量 + 向心力」两部分组成（4 分）；指出最低点 cosθ = 1 且由能量守恒速率最大，两项同时取最大（3 分）',
             'reference': '张力在最低点（摆到绳竖直的位置）最大。摆角为 θ 时法向方程为 F_T − mg cosθ = mv²/l，即 F_T = mg cosθ + mv²/l。从释放点到最低点，θ 减小使 cosθ 增大到 1；同时由机械能守恒，高度下降最多处速率 v 最大。两项在最低点同时取最大值，故张力最大——荡秋千、荡绳过涧在最低点最容易断绳，就是这个道理。',
             'maxScore': 10},
         ]},
        {'title': '第 3 次作业（2-5 非惯性系 惯性力）',
         'dueDate': '2026-09-25T23:59:59+08:00',
         'items': [
            {'type': 'choice',
             'question': '［教材习题 2-1］质量为 m 的物体用平行于斜面的细线连接并置于光滑的斜面上，若斜面向左方作加速运动，当物体刚脱离斜面时，它的加速度的大小为（　）',
             'options': ['g sinθ', 'g cosθ', 'g tanθ', 'g cotθ'],
             'answer': 3,
             'explanation': '选 D。刚脱离斜面时支持力 F_N = 0，物体只受重力 mg（竖直向下）与绳张力 F_T（沿斜面向上）作用，并随斜面一起以加速度 a 水平运动。竖直方向 F_T sinθ = mg，水平方向 F_T cosθ = ma，两式相除得 a = g cotθ。（上册无答案册，本答案按公式推定）'},
            {'type': 'choice',
             'question': '［教材习题 2-5］图示系统置于以 a = g/4 的加速度上升的升降机内，A、B 两物体质量均为 m，A 所在的桌面水平，绳子和定滑轮质量均不计，忽略一切摩擦与空气阻力，则绳中张力为（　）',
             'options': ['(5/8)mg', '(1/2)mg', 'mg', '2mg'],
             'answer': 0,
             'explanation': '选 A。在升降机（非惯性系）中，有效重力加速度 g′ = g + a = 5g/4。设相对升降机的加速度为 a′：对 B（悬挂）有 mg′ − F_T = ma′，对 A（水平桌面）有 F_T = ma′，解得 a′ = g′/2，F_T = mg′/2 = (5/8)mg。（上册无答案册，本答案按公式推定）'},
            {'type': 'fill',
             'question': '［教材 2-5 节例 2 改编］动力摆可测车辆加速度：车厢内细棒一端固定于顶部，另一端系小球。列车加速行驶时细棒偏离竖直线 α = 15°，则列车加速度 a = ______ m/s²（取 g = 9.8 m/s²，保留 2 位小数）。',
             'blanks': [{'answer': '2.63', 'tolerance': 0.05}],
             'explanation': '以车厢（非惯性系）为参考系，小球受重力、拉力与惯性力 −ma 而平衡：F_T cosα = mg，F_T sinα = ma，相除得 a = g tanα = 9.8 × tan15° ≈ 2.63 m/s²。（答案按公式推定，依据同上）'},
            {'type': 'calculation',
             'question': '［教材习题 2-27］卡车车厢底板上放一木箱，距车厢前沿挡板 L = 2.0 m。刹车时卡车加速度 a = 7.0 m/s²，木箱与底板间动摩擦因数 μ = 0.50，设刹车一开始木箱就开始滑动。求木箱撞上挡板时相对卡车的速率（取 g = 9.8 m/s²，保留 2 位小数）。',
             'answer': 2.90, 'unit': 'm/s', 'tolerance': 0.1,
             'solution': '地面系中：卡车减速 a = 7.0 m/s²，木箱仅受摩擦力减速 μg = 4.9 m/s²，故木箱相对卡车向前加速 a_rel = 7.0 − 4.9 = 2.1 m/s²。由 v² = 2 a_rel L = 2 × 2.1 × 2.0 = 8.4，得 v ≈ 2.90 m/s。（答案按公式推定，依据同上）'},
            {'type': 'qa',
             'question': '［教材问题 2-8］在空间站中的宇航员「没有重量」，你怎么判断地球引力对它的影响呢？',
             'rubric': '指出地球引力仍然存在（约地面值的 90%，由 g = GM/r² 估算）（3 分）；说明「失重」是引力全部用于提供绕地圆周运动的向心力，支持力为零（4 分）；给出判断方法：测空间站/宇航员的轨道运动（周期、向心加速度），或比较不同高度 g 值（3 分）',
             'reference': '空间站轨道高度仅几百千米，地球引力仍有地面附近的约 90%。宇航员与空间站一起绕地球作圆周运动，地球引力全部充当向心力，空间站地板对宇航员的支持力为零，所以表现为「失重」而非「无引力」。判断引力影响的办法：测量轨道周期与半径，验证向心加速度 a = ω²r 恰等于该处的 g(r) = GM_E/r²；若地球引力消失，空间站将沿切线飞离而不是继续圆轨道运行。',
             'maxScore': 10},
         ]},
    ]
}

# ============================================================
# 配套视频（B 站 BV1eK4y1E7Cb《【大学物理】东北大学 马文蔚（高清版）》全 89 集。
# 已核实分 P：p=5「2.1牛顿运动」35:10、p=6「2.2常见力 非惯性力 惯性力」54:29、
# p=7「2.3牛顿定律的应用举例」47:39。
# 编号说明：视频标题中的 2.x 是课程讲次编号，与教材小节号含义不同；
# 卡片标题不显示讲次编号，以教材小节号标注覆盖范围。
# ============================================================
BVID_MWW = 'BV1eK4y1E7Cb'

def video_block(page, part_title, covers, duration, session, extra_note=''):
    link = 'https://www.bilibili.com/video/%s?p=%d' % (BVID_MWW, page)
    return {'type': 'video', 'source': 'bilibili', 'bvid': BVID_MWW, 'page': page,
            'title': '📺 视频学习：' + part_title,
            'caption': ('东北大学《大学物理》MOOC 课堂录播（马文蔚《物理学》配套课程），%s 配套；'
                        '本讲对应教材 %s，时长 %s。%s'
                        '注意：视频标题里的 2.x 是该课程的讲次编号，与教材小节号含义不同，'
                        '请以本卡片标注的教材小节为准。'
                        '<a href="%s" target="_blank" rel="noopener">在 B 站打开本讲 ↗</a>'
                        '（嵌入加载失败、或想看弹幕与讲义时点此）'
                        ) % (session, covers, duration, extra_note, link)}

# 交互积木插入位置：before_section → 在该节标题积木之前插入（即上一节末尾）
INSERTS = {
    '2.2': [  # 2-1 结束后：第 1 次课视频
        video_block(5, '牛顿运动定律', '2-1 牛顿运动定律（三定律·惯性系·力学相对性原理）', '35:10', '第 1 次课'),
    ],
    '2.4': [  # 2-3 结束后：斜面滑块仿真 + 第 2 次课视频
        {'type': 'simulation', 'simId': 'incline-block',
         'title': '力与运动模拟器：斜面上的滑块',
         'hint': '调节斜面倾角 θ、动摩擦因数 μ 与沿斜面向上的外力 F，释放滑块后实时观察受力变化与 v-t 图线；灰色虚线为同参数无摩擦参考。验证：μ = tanθ 时滑块恰好匀速（临界角），外力足够大时滑块保持静止。'},
        video_block(6, '几种常见的力（含非惯性力·惯性力）',
                    '2-3 几种常见的力（万有引力·弹性力·摩擦力）；本讲后半的非惯性力、惯性力对应 2-5 节，学到 2-5 时可回看本讲后半段',
                    '54:29', '第 2 次课'),
    ],
    '2.5': [  # 2-4 结束后：第 3 次课视频
        video_block(7, '牛顿定律的应用举例', '2-4 牛顿运动定律的应用举例（隔离体法·两类动力学问题）', '47:39', '第 2 次课'),
    ],
}

# 2-5 结束后（正文末尾）：无新增视频（2-5 内容已含于上方 p=6 一讲）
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
                shutil.copy2(src, ASSET / name)
                copied_figs.add(name); nfig += 1
            else:
                missing.append(name)
            del b['_srcfile']
        elif b['type'] == 'figure':      # 人工插入图，按需从源目录拷贝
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
        'id': 'ch02',
        'title': '牛顿运动定律',
        'subject': 'mechanics',
        'chapter': 2,
        'week': 'Week 2',
        'difficulty': '★★★☆☆（受力分析与牛顿方程求解，计算量明显上升）',
        'source': '马文蔚《物理学》第七版 第二章（OCR fixed 版转换 + 人工精选作业）',
        'prev': {'id': 'ch01', 'number': 1, 'title': '质点运动学'},
        'next': {'id': 'ch03', 'number': 3, 'title': '动量守恒定律和能量守恒定律'},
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
