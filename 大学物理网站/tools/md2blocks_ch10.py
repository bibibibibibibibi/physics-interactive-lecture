#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
md2blocks_ch10.py — 马文蔚《物理学》第 10 章 OCR(fixed 版) → 积木 JSON 转换器

输入：大学物理课本ocr工程/vol2/chapters_vol2/10_第十章_波动_fixed.md
输出：data/chapters/ch10.json
另：拷贝全部引用插图到 assets/images/ch10/（figures/ 与 images/ 两个源目录）

与 md2blocks_ch09.py 同管线，本章差异：
  - 全章 8 节（10-1 ~ 10-8），例题 9 道（10-2 例1·例2／10-3 例1·例2／10-4 例／
    10-5 例／10-6 例1·例2·例3），例标记为「## 例N」标题式（10-5 为例外行「例」，
    预处理补为 ## 例）；解标记多样：「解（1）」「解由」「解由于」「解在」「解解」「证假定」
  - OCR 结构病害（preprocess 行级修复）：
    ① 「10-1 机械波的几个概念」裸行补 heading 级；
    ② 10-1 的「三、波长 波的周期和频率 波速」整节丢失（式(10-1)(10-2) 随之缺失，
       而正文引用了这两式）→ 按教材补全整节；
    ③ 「## 水 10-8 …」错字、「## 、波源不动…」丢「一」；
    ④ 习题 10-7~10-15 整段重复两遍 → 删第二遍；
    ⑤ 10-6 例1 题面行严重串栏 → 整行重写；
    ⑥ 10-7 节两处栏间穿插段落（电偶极子改造、图10-38 说明、10-27 式标签孤儿、
       式(10-33) 混排）→ 按教材大意重写/归位；
    ⑦ 三表（表10-1/10-2/10-3）为 LaTeX tabular → 预处理转 markdown 表格；
    ⑧ 页边栏「视频：驻波…」「视频：舰船多普勒声呐…」「文档:惠更斯」→ 孤儿段删除
  - 图 10-20（两相干波源示意图）/图 10-32（10-6 例1 题图）OCR 未提取 → 程序化补绘
"""
import json, re, shutil, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MD = ROOT / "大学物理课本ocr工程/vol2/chapters_vol2/10_第十章_波动_fixed.md"
FIGDIRS = [MD.parent / "figures", MD.parent / "images"]
OUT = ROOT / "data/chapters/ch10.json"
ASSET = ROOT / "assets/images/ch10"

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

SUSPECT_TOKENS = ('\\rlap', '\\sharp', '\\mapsto', '\\mathbb', '\\mathfrak', '\\nmid',
                  '\\nearrow', '\\boxtimes', '\\Join')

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
    '10.6:3': '顺便指出',   # 例3 解答到此为止，其后「冲击波/艏波」为 10-6 节正文（含图 10-34/10-35）
}

# ============================================================
# 预处理：OCR 行级结构修复（解析前执行，全部按内容确定性匹配）
# ============================================================
def latex_tables_to_md(lines):
    """把 \\begin{table}…\\end{table}（LaTeX tabular）块转成 markdown 表格行。"""
    out, i, n = [], 0, len(lines)
    while i < n:
        st = lines[i].strip()
        if st.startswith('\\begin{table}'):
            i += 1
            while i < n and not lines[i].strip().startswith('\\begin{tabular}'):
                i += 1
            i += 1
            rows = []
            while i < n and not lines[i].strip().startswith('\\end{tabular}'):
                r = lines[i].strip()
                if r and not r.startswith('\\hline') and not r.startswith('\\centering'):
                    r = r.rstrip('\\').strip()
                    cells = [c.strip() for c in r.split('&')]
                    if any(cells):
                        rows.append('| ' + ' | '.join(cells) + ' |')
                i += 1
            out.extend(rows)
            while i < n and not lines[i].strip().startswith('\\end{table}'):
                i += 1
            i += 1
            continue
        out.append(lines[i])
        i += 1
    return out

def preprocess(lines):
    out = list(lines)

    # ⓪ 三个 LaTeX 表格 → markdown；表题裸行包成加粗段（供解析器识别为题注）
    out = latex_tables_to_md(out)
    out = [('**表 %s**' % re.match(r'^表\s*(10-\d+\s*.*)$', ln.strip()).group(1).strip()
            if re.match(r'^表\s*10-\d+', ln.strip()) else ln) for ln in out]

    # ① 「10-1 机械波的几个概念」裸行 → 节标题
    out = [('## 10-1 机械波的几个概念' if ln.strip() == '10-1 机械波的几个概念' else ln) for ln in out]

    # ② 10-1「三、波长 波的周期和频率 波速」整节丢失（式(10-1)(10-2) 缺失而正文引用）→ 按教材补全
    anchor = next(i for i, ln in enumerate(out) if ln.strip().startswith('**表 10-1'))
    out.insert(anchor, '\n'.join([
        '## 三、波长　波的周期和频率　波速',
        '',
        '波长、波的周期（或频率）和波速是描述波动的三个重要物理量。在同一波线上，'
        '两个相邻的、相位差为 $2\\pi$ 的振动质元之间的距离，叫做波长，用 $\\lambda$ 表示。'
        '波前进一个波长的距离所需要的时间，叫做波的周期，用 $T$ 表示；'
        '周期的倒数叫做波的频率，用 $\\nu$ 表示，即 $\\nu = 1/T$。'
        '单位时间内振动状态（相位）在介质中传播的距离，叫做波速，用 $u$ 表示。'
        '由于在一个周期内波前进一个波长的距离，故有',
        '',
        '$$ u = \\frac { \\lambda } { T } \\tag{10-1} $$',
        '',
        '即',
        '',
        '$$ u = \\lambda \\nu \\tag{10-2} $$',
        '',
        '波速的大小取决于介质的性质（介质的弹性和惯性），与波的频率无关；'
        '表 10-1 列出了一些介质中的声速。（本节 OCR 整节丢失，按教材补全）',
        '',
    ]))

    # ③ 错字/丢字标题
    out = [('## 10-8 声波 超声波与次声波' if ln.strip() == '## 水 10-8 声波 超声波与次声波' else ln)
           for ln in out]
    out = [(re.sub(r'^## 、波源不动', '## 一、波源不动', ln.strip()) if ln.strip().startswith('## 、波源不动') else ln)
           for ln in out]

    # ④ 10-5 节例题裸行「例」→ ## 例
    out = [('## 例' if ln.strip() == '例' else ln) for ln in out]

    # ⑤ 10-6 例1 题面行严重串栏 → 整行重写（数值与解答一致：ν=500 Hz、v_sB=60、v_0=30、u=330）
    for i, ln in enumerate(out):
        if ln.strip().startswith('图10-32中A、B为两个汽笛'):
            out[i] = ('如题图10-32所示，A、B为两个汽笛，其频率均为500 Hz，A是静止的，而B以60 m/s的速率向右运动。'
                      '在两个汽笛之间，一观察者O以30 m/s的速度也向右运动。'
                      '已知空气中的声速为330 m/s，求：（OCR 题面串栏，按教材重写）')
            break

    # ⑥ 习题 10-7~10-15 整段重复：删除第二遍（起点=第二个「10-7地震波」行，终点=「习题10-15图」行）
    occ = [i for i, ln in enumerate(out) if ln.strip().startswith('10-7地震波')]
    if len(occ) >= 2:
        start = occ[1]
        endln = next(i for i in range(start, len(out)) if out[i].strip() == '习题10-15图')
        del out[start:endln + 1]

    # ⑦ 式(10-27) 标签归位：p = p₀cosωt 补 \tag，删除孤儿「(10-27)」行
    tgt27 = '$$ p = p _ { 0 } \\cos \\ \\omega t $$'
    out = [(tgt27[:-2].rstrip() + r' \tag{10-27} $$' if ln.strip() == tgt27 else ln) for ln in out]
    out = [ln for ln in out if ln.strip() != '(10-27)']

    # ⑧ 10-7 节栏间穿插段落重写（OCR 双栏混排，按教材大意整理）
    for i, ln in enumerate(out):
        st = ln.strip()
        if st.startswith('我们可以把电容器极板面积缩小'):
            out[i] = ('我们可以把电容器极板面积缩小，并把两极板间的距离拉大，同时减少线圈的匝数并把线圈逐渐拉直，'
                      '最后简化成一根直导线，如图10-36所示。这样敞开的LC振荡电路可以使电场和磁场分散到周围的空间，'
                      '同时由于L和C的减小，也提高了电路的振荡频率。因此只要在直线形的电路上引起电磁振荡，'
                      '直线形电路的两端就会交替出现等量异号电荷，这种改造后的LC振荡电路叫做振荡电偶极子。'
                      '振荡电偶极子可以作为发射电磁波的天线，其发射电路如图10-37所示。'
                      '（本段 OCR 双栏混排，按教材大意整理）')
        if st.startswith('距离拉大，同时减少线10-36所示'):
            out[i] = ''
        if st.startswith('的公共中心作简谐振动，则其电场线的变化可如图10-38'):
            out[i] = ('当振荡电偶极子中的正、负电荷绕它们的公共中心作简谐振动时，其电场线的变化如图10-38所示。'
                      '随着两电荷周期性地靠近与分离，电场线由张开到闭合；闭合电场线的形成表明，'
                      '振荡电偶极子所激发的是涡旋电场。（本段 OCR 双栏混排，按教材大意整理）')
        if st.startswith('下面直接给出其结果 出。'):
            out[i] = '振荡电偶极子所激发的电场和磁场的波函数，可由麦克斯韦方程组求解得出。下面直接给出其结果。'
    # 行 1027 前半句保留、后半串栏删除（与上一条衔接）
    for i, ln in enumerate(out):
        if ln.strip().startswith('振荡电偶极子所激发的电场和磁场的波函数，可由麦克斯韦方程组求解得出。下面直接给出其结果 出'):
            out[i] = '振荡电偶极子所激发的电场和磁场的波函数，可由麦克斯韦方程组求解得出。下面直接给出其结果。'

    # ⑨ 公式级修复（OCR 乱码，按教材内容重写）
    for i, ln in enumerate(out):
        st = ln.strip()
        # 波节间距公式（\\mathcal{O} 乱码）
        if st.startswith('$$ \\mathcal { O }'):
            out[i] = ('$$ \\left| x _ { n + 1 } - x _ { n } \\right| = '
                      '\\left[ 2 \\left( n + 1 \\right) + 1 \\right] \\frac { \\lambda } { 4 } - '
                      '\\left( 2 n + 1 \\right) \\frac { \\lambda } { 4 } = \\frac { \\lambda } { 2 } $$')
        # 波腹间距公式（\\bigcirc 乱码）
        if st.startswith('$$ \\bigcirc _ { x _ { n + 1 } }'):
            out[i] = ('$$ x _ { n + 1 } - x _ { n } = \\left( n + 1 \\right) \\frac { \\lambda } { 2 } - '
                      'n \\frac { \\lambda } { 2 } = \\frac { \\lambda } { 2 } $$')
        # 10-5 例：驻波合成式（\\nearrow / \\check{\\Sigma} 乱码 → y_入 + y_反）
        if st.startswith('$$ \\left( 2 \\right) \\ y = y _ { \\nearrow }'):
            out[i] = ('$$ ( 2 ) \\quad y = y _ { \\text { 入 } } + y _ { \\text { 反 } } = '
                      '2 \\times 10^ { - 3 } \\cos \\left( \\pi x + \\frac { \\pi } { 4 } \\right) '
                      '\\cos \\left( 2 0 0 \\pi t + \\frac { \\pi } { 4 } \\right) $$')
        # 10-5 例：入射波在 A 点激起的反射波振动（\\boxtimes 乱码 → 反）
        if st.startswith('$$ y _ { _ { \\boxtimes A } }'):
            out[i] = ('$$ y _ { \\text { 反 } A } = 10^ { - 3 } \\cos \\left[ '
                      '2 0 0 \\pi \\left( t - \\frac { L } { 2 0 0 } \\right) + \\pi \\right] \\tag{3} $$')
        # 10-5 例：反射波方程（\\perp 乱码 → 反）
        if st.startswith('$$ y _ { \\scriptscriptstyle \\perp }'):
            out[i] = ('$$ y _ { \\text { 反 } } = 10^ { - 3 } \\cos \\left[ '
                      '2 0 0 \\pi \\left( t + \\frac { x } { 2 0 0 } \\right) + \\varphi _ { 0 } \\right] \\tag{2} $$')
        if st.startswith('$$ y _ { _ { \\perp A } }'):
            out[i] = ('$$ y _ { \\text { 反 } A } = 10^ { - 3 } \\cos \\left[ '
                      '2 0 0 \\pi \\left( t + \\frac { L } { 2 0 0 } \\right) + \\varphi _ { 0 } \\right] \\tag{4} $$')
        if st.startswith('$$ y _ { \\scriptscriptstyle  { E } }'):
            out[i] = ('$$ y _ { \\text { 反 } } = 10^ { - 3 } \\cos \\left[ '
                      '2 0 0 \\pi \\left( t + \\frac { x } { 2 0 0 } \\right) + \\frac { \\pi } { 2 } \\right] $$')
        # 式(10-33)：E/H = √(μ/ε)，即 √ε E = √μ H（OCR 混排）
        if st.startswith('$$ \\frac { E } { H } = \\sqrt { \\frac { \\mu } { \\varepsilon } }'):
            out[i] = ('$$ \\frac { E } { H } = \\sqrt { \\frac { \\mu } { \\varepsilon } } , \\quad '
                      '\\text { 即 } \\quad \\sqrt { \\varepsilon } \\, E = \\sqrt { \\mu } \\, H \\tag{10-33} $$')
        # 坡印廷矢量矢量式（\\mathbb{H} 乱码 → \\boldsymbol）
        if st == '$$ S = E \\times \\mathbb { H } $$':
            out[i] = '$$ \\boldsymbol { S } = \\boldsymbol { E } \\times \\boldsymbol { H } $$'
        # 能流定义式（裸文本行 → 公式）
        if st == 'P = w u S':
            out[i] = '$$ P = w u S $$'

    # ⑩ 正文级小修
    for i, ln in enumerate(out):
        st = ln.strip()
        if '具有动能，同时介质因发生形变还具有势能， 具有动能，同时介质因发生形变还具有势能' in st:
            out[i] = st.replace('， 具有动能，同时介质因发生形变还具有势能', '')
        if st.startswith('## (2) 加工处理'):
            out[i] = '(2) 加工处理'
        # 次声波段 OCR 截断/混排 → 按教材大意整理
        if st.startswith('次声波又称亚声波'):
            out[i] = ('次声波又称亚声波，一般指频率在 $10^ { - 4 } \\sim 2 0 \\mathrm { ~ H z }$ 之间的机械波。'
                      '在火山爆发、地震、陨石落地、大气湍流、雷暴等自然现象中都会产生次声波。'
                      '次声波波长长、传播时能量损失小，可以传播很远的距离。'
                      '对次声波的研究已形成一个新的分支，这就是次声学。（本段 OCR 混排，按教材大意整理）')
        if st.startswith('原因，目前有的国家已建立了预报次声波的机构'):
            out[i] = ('由于次声波能传得很远，目前有的国家已建立了监测次声波的机构，'
                      '用于预报火山爆发、地震等自然灾害。（本句 OCR 截断，按教材大意补全）')
        if st.endswith('近年来 新报道的用超声波治疗偏'):
            out[i] = '超声波用于医学治疗已有多年的历史，应用面广泛，近年来不断有新的应用报道。（OCR 截断，句尾按大意补全）'

    # 展开预处理中插入的多行字符串
    flat = []
    for ln in out:
        flat.extend(ln.split('\n'))
    return flat

# 例题内孤儿段：子图标记 + 独立题注行（题注由 EXAMPLE_IMG_CAPTION 统一展示）
EXAMPLE_DROP_RES = [r'^\([a-z0-9]\)$', r'^图\s*10-\d+',
                    r'^传到点P时的干涉$']

def _ex_img(name, cap, w='60%'):
    return ['<img src="assets/images/ch10/%s" style="max-width:%s">' % (name, w),
            '<div class="figcap">%s</div>' % cap]

# 例题图：错锚原图全部撤下，在锚点处补入按题面重绘的图件
EXAMPLE_IMG_PREPEND = {
    'pages_50_100_5ba808f0ca540c06e8034cbee5b7aed26eced6b6c7079512f63ac887eff0d080.png':
        _ex_img('fig10_8_redraw.png', '图 10-8 例1：t = 1.0 s 时的波形图（重绘）'),
    'pages_50_100_f74a3b30799c22d4a54baf8b269deece119a147bb4444124deb48b477d5b57a2.png':
        _ex_img('fig10_9_redraw.png', '图 10-9 例1：x = 0.5 m 处质元的振动曲线（重绘）'),
    'pages_50_100_3a9b87dae88834b686176bcbd7b70e0dd4f7d4f4f4f6f7d82ce93b28571cdc67.png':
        _ex_img('fig10_10_redraw.png', '图 10-10 例2 用图：C、B 在 A 左侧，D 在 A 右侧（重绘）'),
    'pages_50_100_a3887f39fb569701a82532b5e412fc4d48bffc232f438f314a008069e77fc7ff.png':
        _ex_img('fig10_28_redraw.png', '图 10-28 例用图：波在波密介质分界面的反射（重绘）'),
    'pages_50_100_0ab4d30eb608a6c266dd3e8ad24211633452640ff7cef8f27c38f8dc243b985a.png':
        _ex_img('fig10_33_redraw.png', '图 10-33 例3 用图：飞机越过观察者上空的几何关系（重绘）'),
}

# 例题图题注（原图已全部撤下，题注随重绘图一并给出，此表停用）
EXAMPLE_IMG_CAPTION = {}

# 例题内全局撤下图：六张例题原图均为英文网络替代图/错锚图，全部撤下
EXAMPLE_IMG_DROP = {
    'pages_50_100_5ba808f0ca540c06e8034cbee5b7aed26eced6b6c7079512f63ac887eff0d080.png',
    'pages_50_100_f74a3b30799c22d4a54baf8b269deece119a147bb4444124deb48b477d5b57a2.png',
    'pages_50_100_3a9b87dae88834b686176bcbd7b70e0dd4f7d4f4f4f6f7d82ce93b28571cdc67.png',
    'pages_50_100_ee01e2ebac89ca2268c8c3d1bc86f22e8145eed79902827d9c90c9ec17d33fce.png',
    'pages_50_100_a3887f39fb569701a82532b5e412fc4d48bffc232f438f314a008069e77fc7ff.png',
    'pages_50_100_0ab4d30eb608a6c266dd3e8ad24211633452640ff7cef8f27c38f8dc243b985a.png',
}

# 解答内图移到题面（原图已全局撤下，此表停用）
EXAMPLE_IMG_DROP_IN_SOL = set()

# 缺图/错图例题：题面开头补入正确插图（key = 小节:例号；目检后登记）
EXAMPLE_PROB_PREPEND = {
    '10.4:': _ex_img('fig10_21_redraw.png',
                     '图 10-21 例：A、B 两列波传到点 P 时的干涉（重绘：AP⊥AB，AP=15 m，AB=20 m，BP=25 m）'),
    '10.6:1': _ex_img('fig10_32_redraw.png',
                      '图 10-32 例1 用图（A、O、B 共线，O 在 A、B 之间；OCR 未提取，按题面重绘）', '55%'),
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
            if not in_sol and re.match(r'^(解(?=[\s（(由在解])|证(?=假))', st):
                # 本章解答标记多样：「解（1）」「解由」「解由于」「解在」「解解」「证假定」
                in_sol = True
                if st.startswith('解解'):
                    st = st[1:]                # 「解解此问题」→「解此问题」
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
                    out.append('<img src="assets/images/ch10/%s" style="max-width:60%%">' % name)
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
    cur_section = '10.0'
    pending_table_caption = None

    def flush_para(buf):
        nonlocal pending_table_caption
        if not buf:
            return
        text = ' '.join(x.strip() for x in buf if x.strip())
        if not text:
            return
        mb = re.match(r'^\*\*(表\s*10-\d+[^*]*)\*\*$', text)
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
        mex2 = re.match(r'^###\s*例(\d*)\s*(.*)$', st)
        if mex2:
            i = parse_example(md_lines, i + 1, blocks, cur_section, mex2.group(1), mex2.group(2).strip())
            continue
        mex3 = re.match(r'^##\s*例(\d*)\s*(.*)$', st)   # 本章例标记为「## 例N」标题式
        if mex3:
            i = parse_example(md_lines, i + 1, blocks, cur_section, mex3.group(1), mex3.group(2).strip())
            continue

        # ---- 节标题：## 10-1 … ## 10-8（OCR 有无空格两种写法）----
        msec = re.match(r'^##\s+\\?(\*?)10-(\d+)[\s　]*(\S.*)$', st)
        if msec:
            star, snum, stitle = msec.group(1), msec.group(2), msec.group(3).strip()
            cur_section = '10.' + snum
            blocks.append({'type': 'section', 'number': cur_section,
                           'title': ('＊' if star else '') + stitle})
            i += 1
            continue

        if st.startswith('## '):
            h = st[3:].strip()
            if h.startswith('第十章'):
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
                           'src': 'assets/images/ch10/%s' % name,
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
    'pages_50_100_c48560ccf2360ed2adf412926be675a59691b7362bb697d1f9d5ce57fae01286.png':
        '图 10-1(a) 横波的形成',
    'pages_50_100_c0a2dd3d485d663f0bec28b673619856c48dec1e6bfebfeb4fa63d458e5a793a.png':
        '图 10-1(b) 纵波的形成',
    'pages_50_100_4dc7182939b427ee2e212be11c5b513be150c56c79990215d473a39c9349e61d.png':
        '图 10-2 波线、波面与波前（a 球面波；b 平面波）',
    'pages_50_100_b909181774ff2b705fde077ca9da494f5df73491ba40c2128c823a1899546e8e.png':
        '图 10-3 三个不同的简谐波叠加成复杂波',
    'pages_50_100_752bcfe86029e7c66bc66bd91d638bcc67fa22025c27c4d9368ccbcf20a2cd22.png':
        '图 10-4 平面简谐波',
    'pages_50_100_55a8695362c4b06a7e06bc571a7495d091c6cfaa986f24644b6f683c7b60f39f.png':
        '图 10-5 波线上各质元简谐振动的位移-时间曲线（一）',
    'pages_50_100_c901f263fa6c93c6693cb6b9229cf117804165e8e4e14bdd11b8259456f5f997.png':
        '图 10-5 波线上各质元简谐振动的位移-时间曲线（二）',
    'pages_50_100_c8db4b795a58a48582e5f3e88c7b8cb558182e9516b504cd44d1cab2c1bb551b.png':
        '图 10-5 波线上各质元简谐振动的位移-时间曲线（三）',
    'pages_50_100_19203fa8f5e14f7f6a4870c7fba0f252501f8c2b38cfc865d5a2f1fa20c0957d.png':
        '图 10-5 波线上各质元简谐振动的位移-时间曲线（四）',
    'pages_50_100_fe2bd085b82cb7b0feb5fab9aa34bb17a35a7cef7781d5c5627c0c8cdf1955f1.png':
        '图 10-5 波线上各质元简谐振动的位移-时间曲线（五）',
    'pages_50_100_d75486b1c284c670b615b093f27b2179755c50e3dc52158156be2f2426274555.png':
        '图 10-6 不同时刻波线上各质元的位移分布——波形图',
    'pages_50_100_ab29abcea78a82a9d383ada562fc5a9507c5f85d87eafbf806cf587ffc8d252f.png':
        '图 10-7 波形的传播',
    'pages_50_100_3184f3df2d40ebaeebf4e032198ed6b6552795328d97109fdce8e02a7043c34c.png':
        '图 10-11 棒中的纵波',
    'pages_50_100_753fd055a11b68c2f0e0377443c6ee82736f8555f5dd508e6f8501f62d803af2.png':
        '图 10-12 平均能流',
    'pages_50_100_9bd1df70c2fdb705473a1218855401c6489f3ca7ca5b7ffab508cffc6a0b66ba.png':
        '图 10-14(a) 球面波：用惠更斯原理求波前',
    'pages_50_100_8937599d2b19f6e1649f998f3c52687d62099629f4b7d25d478bc915702d8e92.png':
        '图 10-14(b) 平面波：用惠更斯原理求波前',
    'pages_50_100_adf6513e5c2c491b535978b6e6bc1470fd2761bced0bf241cf62784604b5931a.png':
        '图 10-15 波的衍射（惠更斯原理作图）',
    'pages_50_100_3b5d88754fda26b34d185d134348d5182fea6eb8e91c7b00dcd16e4f70de49be.png':
        '图 10-16 水波通过狭缝后的衍射现象',
    'pages_50_100_6e85c9777085eb22d5139a68f1c5f4a6571af838dcf35058a160803dd040c37a.png':
        '图 10-17(a) 同一直线上沿相反方向传播的两列波的叠加（位移同向）',
    'pages_50_100_a36de87c1449e21d6451468b1c6cff93d81269feec6c46c0e3153c80c475ea16.png':
        '图 10-17(b) 同一直线上沿相反方向传播的两列波的叠加（位移反向）',
    'pages_50_100_f3d29380c7440cc204c9ccf0f6a621b78f42ae4db48043982101173e1d98a724.png':
        '图 10-18 水波的干涉现象',
    'pages_50_100_26b596fe7316a3e8aedbcdf9910a0d14be1390cdd2e302738c13529a6648d362.png':
        '图 10-19 波的干涉（实线圆弧为波峰，虚线圆弧为波谷）',
    'pages_50_100_ce55260d608fc09d91636865991dca62aa02fe0902852aae4d27a299c09b75d8.png':
        '图 10-22 弦线驻波实验示意图',
    'pages_50_100_9998730adebe62579333d0f1a82f8d3c1f4deb04dffbe2b7f62f245ead11e4b8.png':
        '图 10-23 弦线驻波的四种情况',
    'pages_50_100_08c72770f740718fdff3214f4b886346a63acd666c9b5ed200bf505bea94c0f4.png':
        '图 10-24 驻波的形成（t = 0）',
    'pages_50_100_22c1b40f20740ded5c2f07c742c3afaf6bfce4f62081df4c748b9340b707e138.png':
        '图 10-24 驻波的形成（t = T/8）',
    'pages_50_100_7e7d2b585642484ca88ad45761c8c6d54d0942f5f87917c7f2882d7786bde1b5.png':
        '图 10-24 驻波的形成（t = T/4，合位移处处为零）',
    'pages_50_100_c7de8ce72caa5c6767c382604cd587909fe91c4d2b7ca398587bd0e63cce4167.png':
        '图 10-24 驻波的形成（t = 3T/8）',
    'pages_50_100_e286ed243a62a4c80413b56264ff78b9cf30a9854f7e7da937e3b5603a9d713a.png':
        '图 10-24 驻波的形成（t = T/2）',
    'pages_50_100_974602d6dcb380e23fd0b86e543d537c149b05da5387b9db351ab3a4793c0b0a.png':
        '图 10-25 两端固定弦振动的简正模式',
    'pages_50_100_64604693c4c880429250e42152f3e25058d6bff49572238171eed109dd9a5b53.png':
        '图 10-26 一端开口一端封闭的玻璃管内空气柱振动的简正模式',
    'pages_50_100_4770bf989494bcee40ac627c4fca6ef2e1a19fe26c3ad2a8e82156cd041fb8c0.png':
        '图 10-27 几种乐器发出某个音的频谱（一）',
    'pages_50_100_38a798a79c62bc205ec551682cbf37063e78cc3f61f344604e6b9b7bdb1e2f12.png':
        '图 10-27 几种乐器发出某个音的频谱（二）',
    'pages_50_100_cfedac99d58d26052be3b01cd631d2632f52698b4410c95ed914310af52b2de6.png':
        '图 10-27 几种乐器发出某个音的频谱（三）',
    'pages_50_100_b0eca49b86813499e58b8b202943542aab115427eee891cda1b474246c279476.png':
        '图 10-27 几种乐器发出某个音的频谱（四）',
    'pages_50_100_b25e9a8e7ab242e09c4898a4e8ec64183eeb971bab71012fa221a28c5af2ae59.png':
        '图 10-29 观察者运动时的多普勒效应',
    'pages_50_100_8333b0283ab5b50871bf82fce5511ca5c525ff8fa50c0f18f2654cf26ac20fbc.png':
        '图 10-30 波源运动时的多普勒效应（水面波照片）',
    'pages_50_100_7cb6c18212dfe19f01ecef53c837fa48832c876ded90aafb103d8222e47ac0ea.png':
        '图 10-31 波源运动的前方波长变短',
    'pages_50_100_715e8b1b6041e8b2e98bd6203f1577ab5c6b672be9ba5e22b17e1f0f9c872a15.png':
        '图 10-34 冲击波的产生',
    'pages_50_100_3175f06cec6459e6c14d9ea019e7b1d7d9e105ab41e4afa7ac224b3a1c6c07c6.png':
        '图 10-35 艏波',
    'pages_50_100_a3d764c8f428fbdfb51b8b0d18936c1e916610273c059f51485692b309e1884a.png':
        '图 10-36 LC 振荡电路敞开演变为振荡电偶极子',
    'pages_50_100_944fccff515507f0b484906a5207cfc30d5b152ec35fe03d8ce8614cf99fb62a.png':
        '图 10-37 发射无线电短波的电路示意图',
    'pages_50_100_44455d732b4db8f3518aac20411f49c9dafd67c33762fc3ec44a6102f7725452.png':
        '图 10-38 不同时刻振荡电偶极子附近的电场线',
    'pages_50_100_ada067d8faeaadf87f7694613d3d3fdd5ee8be3877a963990f940b16e3ad8dcb.png':
        '图 10-39 振荡电偶极子周围的电磁场',
    'pages_50_100_5919853f8a5f77f273cf816fa1587904bfc4b353dfd1133dc3d8ee982fe76217.png':
        '图 10-40 远离振荡电偶极子处的 E 和 H 的方向',
    'pages_50_100_a6f1bcbc04b04358594f4a44b06fcd4e2ab35c861c1a1682f6763cbb06d3b984.png':
        '图 10-41 平面电磁波',
    'pages_50_100_6b4120080fbd4f9f80366fd17d9c454ca69add5c148c4a835a7cc74debad90d2.png':
        '图 10-42 E、H 和 S 构成右手螺旋系',
    'pages_50_100_4eb4a00591c7a79fee7b4b6a7bad6ef9661a8c7bfc7b608fbc6927fa386f4a14.png':
        '图 10-43 电磁波谱（一）',
    'pages_50_100_43bff1ca74d5340b0fcc2bfe4ef77eb61b2f87b1c8f0332790bd6978f922d09b.png':
        '图 10-43 电磁波谱（二）',
    'pages_50_100_8fc07309e2102babcc2f03ab538259372e4ca515e951ae3303d53b92d09713f7.png':
        '图 10-43 电磁波谱（三）',
    'pages_50_100_9660f0c3d5c0e493f5a2c159215bdd94862abec5466f726d59128bd420267db6.png':
        '图 10-43 电磁波谱（四）',
    'pages_50_100_18155cd3af40f0dbeb809891b31c8d6ea21fec07d0ab30a24c26e6a36ec7cdd7.png':
        '图 10-43 电磁波谱（五）',
    'pages_50_100_ac0af3340f49ddc8a69cacc72cb31ba7669e6a01a3fd539fc3150af5e75fc819.png':
        '图 10-44 听觉范围',
    'pages_50_100_36dcc25109b3c402a248b93203daab5d3e74a1daeba8c8cf66c46154dcdd8a18.png':
        '图 10-45 超声波探伤仪显示的脉冲波形（T 发射脉冲，B 底面反射脉冲，F 缺陷反射脉冲）',
}
# 图槽替换辅助
def _fig(src, cap):
    return {'type': 'figure', 'src': 'assets/images/ch10/%s' % src, 'caption': cap}

# 撤下图槽（24 个）：英文网络替代图 / 错锚图 / 归属不明的照片与频谱图，一律不放
FIG_REMOVE = {
    # 图 10-1(b) 纵波形成（错锚英文图）
    'pages_50_100_c0a2dd3d485d663f0bec28b673619856c48dec1e6bfebfeb4fa63d458e5a793a.png',
    # 图 10-5 槽 2-5（重复错锚）
    'pages_50_100_c901f263fa6c93c6693cb6b9229cf117804165e8e4e14bdd11b8259456f5f997.png',
    'pages_50_100_c8db4b795a58a48582e5f3e88c7b8cb558182e9516b504cd44d1cab2c1bb551b.png',
    'pages_50_100_19203fa8f5e14f7f6a4870c7fba0f252501f8c2b38cfc865d5a2f1fa20c0957d.png',
    'pages_50_100_fe2bd085b82cb7b0feb5fab9aa34bb17a35a7cef7781d5c5627c0c8cdf1955f1.png',
    # 图 10-14(b) 平面波求波前（错锚）
    'pages_50_100_8937599d2b19f6e1649f998f3c52687d62099629f4b7d25d478bc915702d8e92.png',
    # 图 10-16 水波衍射照片（无法核实来源）
    'pages_50_100_3b5d88754fda26b34d185d134348d5182fea6eb8e91c7b00dcd16e4f70de49be.png',
    # 图 10-17(b) 位移反向叠加（错锚）
    'pages_50_100_a36de87c1449e21d6451468b1c6cff93d81269feec6c46c0e3153c80c475ea16.png',
    # 图 10-18 水波干涉照片（无法核实来源）
    'pages_50_100_f3d29380c7440cc204c9ccf0f6a621b78f42ae4db48043982101173e1d98a724.png',
    # 图 10-24 槽 2-5（驻波形成 t=T/8…T/2，错锚英文图）
    'pages_50_100_22c1b40f20740ded5c2f07c742c3afaf6bfce4f62081df4c748b9340b707e138.png',
    'pages_50_100_7e7d2b585642484ca88ad45761c8c6d54d0942f5f87917c7f2882d7786bde1b5.png',
    'pages_50_100_c7de8ce72caa5c6767c382604cd587909fe91c4d2b7ca398587bd0e63cce4167.png',
    'pages_50_100_e286ed243a62a4c80413b56264ff78b9cf30a9854f7e7da937e3b5603a9d713a.png',
    # 图 10-27 乐器频谱 ×4（错锚英文图）
    'pages_50_100_4770bf989494bcee40ac627c4fca6ef2e1a19fe26c3ad2a8e82156cd041fb8c0.png',
    'pages_50_100_38a798a79c62bc205ec551682cbf37063e78cc3f61f344604e6b9b7bdb1e2f12.png',
    'pages_50_100_cfedac99d58d26052be3b01cd631d2632f52698b4410c95ed914310af52b2de6.png',
    'pages_50_100_b0eca49b86813499e58b8b202943542aab115427eee891cda1b474246c279476.png',
    # 图 10-30 波源运动多普勒照片（无法核实来源）
    'pages_50_100_8333b0283ab5b50871bf82fce5511ca5c525ff8fa50c0f18f2654cf26ac20fbc.png',
    # 图 10-35 艏波照片（无法核实来源）
    'pages_50_100_3175f06cec6459e6c14d9ea019e7b1d7d9e105ab41e4afa7ac224b3a1c6c07c6.png',
    # 图 10-43 槽 2-5（电磁波谱，错锚英文图）
    'pages_50_100_43bff1ca74d5340b0fcc2bfe4ef77eb61b2f87b1c8f0332790bd6978f922d09b.png',
    'pages_50_100_8fc07309e2102babcc2f03ab538259372e4ca515e951ae3303d53b92d09713f7.png',
    'pages_50_100_9660f0c3d5c0e493f5a2c159215bdd94862abec5466f726d59128bd420267db6.png',
    'pages_50_100_18155cd3af40f0dbeb809891b31c8d6ea21fec07d0ab30a24c26e6a36ec7cdd7.png',
    # 图 10-44 听觉范围（错锚英文图）
    'pages_50_100_ac0af3340f49ddc8a69cacc72cb31ba7669e6a01a3fd539fc3150af5e75fc819.png',
}

# 图槽替换（27 项：错锚原图 → 按教材文字程序化重绘，题注标「重绘」）
FIG_REPLACE = {
    # —— 第三轮目检：tex 臆造/简化重绘 → 换回 archive 教材原图扫描件 ——
    'pages_50_100_752bcfe86029e7c66bc66bd91d638bcc67fa22025c27c4d9368ccbcf20a2cd22.png':
        [_fig('fig10_4_original.png', '图 10-4 平面简谐波：波形曲线、波速 u、质元位置 x₀ 与 x'
              '（archive 教材原图扫描件；第三轮目检撤下 tex 重绘）')],
    'pages_50_100_974602d6dcb380e23fd0b86e543d537c149b05da5387b9db351ab3a4793c0b0a.png':
        [_fig('fig10_25_original.png', '图 10-25 两端固定弦振动的简正模式：l = λ₁/2、2λ₂/2、3λ₃/2'
              '（archive 教材原图扫描件；第三轮目检撤下 tex 重绘）')],
    'pages_50_100_c48560ccf2360ed2adf412926be675a59691b7362bb697d1f9d5ce57fae01286.png':
        [_fig('fig10_1_redraw.png', '图 10-1 横波与纵波的形成（重绘）')],
    'pages_50_100_4dc7182939b427ee2e212be11c5b513be150c56c79990215d473a39c9349e61d.png':
        [_fig('fig10_2_redraw.png', '图 10-2 波线、波面与波前（a 球面波；b 平面波）（重绘）')],
    'pages_50_100_55a8695362c4b06a7e06bc571a7495d091c6cfaa986f24644b6f683c7b60f39f.png':
        [_fig('fig10_5_redraw.png', '图 10-5 波线上各质元简谐振动的位移-时间曲线（重绘）')],
    'pages_50_100_d75486b1c284c670b615b093f27b2179755c50e3dc52158156be2f2426274555.png':
        [_fig('fig10_6_redraw.png', '图 10-6 不同时刻波线上各质元的位移分布——波形图（重绘）')],
    'pages_50_100_ab29abcea78a82a9d383ada562fc5a9507c5f85d87eafbf806cf587ffc8d252f.png':
        [_fig('fig10_7_redraw.png', '图 10-7 波形的传播（重绘）')],
    'pages_50_100_3184f3df2d40ebaeebf4e032198ed6b6552795328d97109fdce8e02a7043c34c.png':
        [_fig('fig10_11_redraw.png', '图 10-11 棒中的纵波（重绘）')],
    'pages_50_100_753fd055a11b68c2f0e0377443c6ee82736f8555f5dd508e6f8501f62d803af2.png':
        [_fig('fig10_12_redraw.png', '图 10-12 平均能流（重绘）')],
    'pages_50_100_9bd1df70c2fdb705473a1218855401c6489f3ca7ca5b7ffab508cffc6a0b66ba.png':
        [_fig('fig10_14_redraw.png', '图 10-14 用惠更斯原理求波前（重绘）')],
    'pages_50_100_adf6513e5c2c491b535978b6e6bc1470fd2761bced0bf241cf62784604b5931a.png':
        [_fig('fig10_15_redraw.png', '图 10-15 波的衍射（惠更斯原理作图）（重绘）')],
    'pages_50_100_6e85c9777085eb22d5139a68f1c5f4a6571af838dcf35058a160803dd040c37a.png':
        [_fig('fig10_17_redraw.png', '图 10-17 沿相反方向传播的两列波的叠加（重绘）')],
    'pages_50_100_26b596fe7316a3e8aedbcdf9910a0d14be1390cdd2e302738c13529a6648d362.png':
        [_fig('fig10_19_redraw.png', '图 10-19 波的干涉（实线圆弧为波峰，虚线圆弧为波谷）（重绘）'),
         _fig('fig10_20_redraw.png', '图 10-20 两相干波源发出的平面简谐波在空间相遇（OCR 未提取，按正文重绘）')],
    'pages_50_100_ce55260d608fc09d91636865991dca62aa02fe0902852aae4d27a299c09b75d8.png':
        [_fig('fig10_22_redraw.png', '图 10-22 弦线驻波实验示意图（重绘）')],
    'pages_50_100_9998730adebe62579333d0f1a82f8d3c1f4deb04dffbe2b7f62f245ead11e4b8.png':
        [_fig('fig10_23_redraw.png', '图 10-23 弦线驻波的四种情况（重绘）')],
    'pages_50_100_08c72770f740718fdff3214f4b886346a63acd666c9b5ed200bf505bea94c0f4.png':
        [_fig('fig10_24_redraw.png', '图 10-24 驻波的形成（重绘）')],
    'pages_50_100_64604693c4c880429250e42152f3e25058d6bff49572238171eed109dd9a5b53.png':
        [_fig('fig10_26_redraw.png', '图 10-26 一端开口一端封闭管内空气柱振动的简正模式（重绘）')],
    'pages_50_100_b25e9a8e7ab242e09c4898a4e8ec64183eeb971bab71012fa221a28c5af2ae59.png':
        [_fig('fig10_29_redraw.png', '图 10-29 观察者运动时的多普勒效应（重绘）')],
    'pages_50_100_7cb6c18212dfe19f01ecef53c837fa48832c876ded90aafb103d8222e47ac0ea.png':
        [_fig('fig10_31_redraw.png', '图 10-31 波源运动的前方波长变短（重绘）')],
    'pages_50_100_715e8b1b6041e8b2e98bd6203f1577ab5c6b672be9ba5e22b17e1f0f9c872a15.png':
        [_fig('fig10_34_redraw.png', '图 10-34 冲击波的产生（重绘）')],
    'pages_50_100_a3d764c8f428fbdfb51b8b0d18936c1e916610273c059f51485692b309e1884a.png':
        [_fig('fig10_36_redraw.png', '图 10-36 LC 振荡电路敞开演变为振荡电偶极子（重绘）')],
    'pages_50_100_944fccff515507f0b484906a5207cfc30d5b152ec35fe03d8ce8614cf99fb62a.png':
        [_fig('fig10_37_redraw.png', '图 10-37 发射无线电短波的电路示意图（重绘）')],
    'pages_50_100_44455d732b4db8f3518aac20411f49c9dafd67c33762fc3ec44a6102f7725452.png':
        [_fig('fig10_38_redraw.png', '图 10-38 不同时刻振荡电偶极子附近的电场线（重绘）')],
    'pages_50_100_ada067d8faeaadf87f7694613d3d3fdd5ee8be3877a963990f940b16e3ad8dcb.png':
        [_fig('fig10_39_redraw.png', '图 10-39 振荡电偶极子周围的电磁场（重绘）')],
    'pages_50_100_5919853f8a5f77f273cf816fa1587904bfc4b353dfd1133dc3d8ee982fe76217.png':
        [_fig('fig10_40_redraw.png', '图 10-40 远离振荡电偶极子处的 E 和 H 的方向（重绘）')],
    'pages_50_100_a6f1bcbc04b04358594f4a44b06fcd4e2ab35c861c1a1682f6763cbb06d3b984.png':
        [_fig('fig10_41_redraw.png', '图 10-41 平面电磁波（重绘）')],
    'pages_50_100_6b4120080fbd4f9f80366fd17d9c454ca69add5c148c4a835a7cc74debad90d2.png':
        [_fig('fig10_42_redraw.png', '图 10-42 E、H 和 S 构成右手螺旋系（重绘）')],
    'pages_50_100_4eb4a00591c7a79fee7b4b6a7bad6ef9661a8c7bfc7b608fbc6927fa386f4a14.png':
        [_fig('fig10_43_redraw.png', '图 10-43 电磁波谱（重绘）')],
    'pages_50_100_36dcc25109b3c402a248b93203daab5d3e74a1daeba8c8cf66c46154dcdd8a18.png':
        [_fig('fig10_45_redraw.png', '图 10-45 超声波探伤仪显示的脉冲波形（T 发射、F 缺陷反射、B 底面反射）（重绘）')],
}

# 图件后移（目检后登记，只能向后移：目标必须在后出现）
FIG_MOVE_AFTER = {}
# 图 10-20 已随图 10-19 的 FIG_REPLACE 一并补入（OCR 未提取，按正文重绘）
EXTRA_FIG_AFTER = {}
TEXT_DROP_RES = [
    r'^\([a-z]\)$',
    # 页边栏资源（资源未提取，孤儿题注整段删除）
    r'^视频：驻波的形成、特点和应用$',
    r'^视频：舰船多普勒声呐的测速原理$',
    r'^文档[:：]惠更斯$',
    # 图 10-13/10-14 区域被夹断的孤儿题注
    r'^\([ab]\)\s*(球面波|平面波)',
    r'^图\s*10-13障碍物上的$',
    r'^小孔成为新的波源$',
    # 图 10-40/10-41 夹断题注
    r'^处的E和H的方向.{0,20}$',
    # 图 10-20 无图只有题注（图件由 EXTRA_FIG_AFTER 补绘）
    r'^图\s*10-20 两相干波源发出的平面简谐波在空间相遇$',
    # 图 10-45 长题注（超过紧随合并规则的 40 字上限，显式删除）
    r'^图10-45 超声波探伤仪显示的脉冲波形.*$',
]
TEXT_FIX_PAIRS = [
    ('为了表述波 动能量的这一特性', '为了表述波动能量的这一特性'),
    ('\\mathbb { W }', '\\mathrm { W }'),
    ('\\mathrm { \\overrightarrow { W } }', '\\mathrm { W }'),
    ('的条件。 C r1 P', '的条件。'),
    ('\\varphi _ { \\mathfrak { c } }', '\\varphi _ { 0 }'),
    ('u \\nearrow 4 l', '\\frac { u } { 4 l }'),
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
# 人工精选区：导览 / 苏格拉底话题 / 作业
# ============================================================
INTRO = {
    'type': 'intro',
    'summary': '本章在振动的基础上研究振动在空间的传播——波动。先建立机械波的形成、横波与纵波、'
               '波长·周期·波速等基本概念；再导出平面简谐波的波函数 y = Acos[ω(t−x/u)+φ]，'
               '理解波形曲线与振动曲线的区别；进而讨论波的能量与能流密度 I = ½ρA²ω²u'
               '（动能与势能同相变化是波动能量区别于孤立振子的关键）；'
               '然后学习惠更斯原理及波的衍射、干涉与相干条件；'
               '驻波部分掌握波节波腹、半波损失与简正模式；'
               '多普勒效应掌握三种情形的频率公式；'
               '最后介绍平面电磁波的特性、坡印廷矢量、电磁波谱以及声波、超声波与次声波。',
    'prerequisites': ['第 9 章简谐振动的运动方程与相位概念（本章全部公式的基础）',
                      '第 9 章振动的合成（干涉、驻波用）', '第 3 章机械能概念',
                      '第 9-7 节 LC 电磁振荡（10-7 平面电磁波用）'],
    'objectives': ['理解机械波的形成条件，区分横波与纵波，掌握 λ、T、ν、u 的关系 u = λν',
                   '掌握平面简谐波波函数的建立方法，会由已知点的振动方程写出波函数',
                   '理解波形曲线与振动曲线的物理意义差异，掌握相位差与波程差的关系 Δφ = 2πΔx/λ',
                   '理解波动能量的特点（动能势能同相），掌握能流密度 I = ½ρA²ω²u',
                   '掌握惠更斯原理，理解衍射与干涉现象，掌握干涉加强与减弱的条件',
                   '掌握驻波的形成、驻波方程、波节波腹位置与半波损失，了解简正模式',
                   '掌握多普勒效应三种情形的频率公式，了解冲击波',
                   '了解平面电磁波的特性、坡印廷矢量与电磁波谱，了解声波分类与声强级']
}

SOCRATIC = {
    'type': 'socratic',
    'chapter': '10 波动',
    'sessions': [
        {'label': '第 1 次课讨论（10-1 ～ 10-3 波的概念·波函数·波的能量）',
         'topics': [
            {'title': '体积元的总能量随时间变化，这违背能量守恒定律吗？（教材问题 10-9）',
             'question': '波动过程中，任一体积元的总机械能 dW = ρdV·A²ω²sin²ω(t−x/u) 随时间周期性变化，'
                         '从零变到最大又回到零——这与第 9 章孤立振子「机械能守恒」截然不同。'
                         '这是不是说波动过程中能量守恒定律失效了？'
                         '追问：体积元是孤立系统吗？它与相邻质元之间有没有力的作用、有没有功的交换？'
                         '能量从零增到最大时从哪里来，减到零时到哪里去？'
                         '「平均能量密度 w̄ 是常量」和「能量以波的形式传播」这两句话如何调和？'
                         '孤立的弹簧振子与介质中的一个体积元，本质差别在哪里？'}
         ]},
        {'label': '第 2 次课讨论（10-4 ～ 10-5 惠更斯原理·干涉·驻波）',
         'topics': [
            {'title': '某时刻合振幅等于两振幅之和，两波就一定相干吗？（教材问题 10-12）',
             'question': '两波在空间某点相遇，如果在某一时刻该点合振动的振幅等于两波振幅之和，'
                         '那么这两个波就一定是相干波吗？'
                         '追问：「某一时刻」同相与「始终」同相差别在哪？若两波频率不同，'
                         '相位差随时间变化，会出现什么现象（回想拍）？'
                         '相干条件为什么要求「频率相同、振动方向平行、相位差恒定」三条缺一不可？'
                         '一个时刻的加强能保证空间干涉图样稳定吗？'}
         ]},
        {'label': '第 3 次课讨论（10-6 ～ 10-8 多普勒效应·电磁波·声波）',
         'topics': [
            {'title': '普通 LC 电路为什么不能有效地发射电磁波？（教材问题 10-21）',
             'question': '第 9-7 节的封闭 LC 振荡电路中电场能和磁场能相互转化、振荡不息，'
                         '为什么它不能把电磁能量有效地辐射出去？要有效地发射电磁波，振荡电路必须具备什么条件？'
                         '追问：辐射功率与频率的关系是什么（式(10-38)：P̄ ∝ ω⁴）？封闭电路中电场、'
                         '磁场分别集中在哪里，这为什么不利于辐射？'
                         '把电容器极板拉开、线圈拉直之后，L 和 C 各怎么变、固有频率怎么变？'
                         '振荡电偶极子为什么是个好天线？'}
         ]},
    ]
}

HOMEWORK = {
    'type': 'homework',
    'title': '本章作业',
    'allowRetry': 2,
    'showAnswerAfter': True,
    'batches': [
        {'title': '第 1 次作业（10-1 ～ 10-2 波的概念·波函数）',
         'dueDate': '2026-12-31T23:59:59+08:00',
         'items': [
            {'type': 'choice',
             'question': '［教材习题 10-2］机械波的表达式为 y = 0.05cos(6πt + 0.06πx)，'
                         '式中 y 和 x 的单位为 m，t 的单位为 s，则（　）',
             'options': ['波长为 5 m', '波速为 10 m/s', '周期为 1/3 s', '波沿 x 轴正方向传播'],
             'answer': 2,
             'explanation': '选 C。对照 y = Acos[ω(t+x/u)+φ]：ω = 6π rad/s → T = 2π/ω = 1/3 s（C 对）；'
                            'k = 0.06π → λ = 2π/k ≈ 33.3 m（A 错）；u = ω/k = 100 m/s（B 错）；'
                            'x 前为正号，波沿 x 轴负方向传播（D 错）。'},
            {'type': 'fill',
             'question': '［教材习题 10-10(1)］波源作简谐振动，运动方程为 y = 4.0×10⁻³cos(240πt)（SI 制），'
                         '所形成的波以 30 m/s 的速度传播。波的周期为 ______ s（保留 4 位小数），'
                         '波长为 ______ m。',
             'blanks': [{'answer': '0.0083', 'tolerance': 0.0002},
                        {'answer': '0.25', 'tolerance': 0.01}],
             'explanation': 'ω = 240π rad/s，T = 2π/ω = 1/120 ≈ 0.0083 s；λ = uT = 30/120 = 0.25 m。'},
            {'type': 'calculation',
             'question': '［教材习题 10-13(2)］波源作简谐振动，周期为 0.02 s，该振动以 100 m/s 的速度'
                         '沿直线传播。求距波源分别为 16.0 m 和 17.0 m 的两质点间的相位差'
                         '（单位 rad，取 π ≈ 3.14 的倍数形式作答，保留 2 位小数）。',
             'answer': 3.14, 'unit': 'rad', 'tolerance': 0.05,
             'solution': 'λ = uT = 100×0.02 = 2 m；Δx = 17.0 − 16.0 = 1.0 m。'
                         'Δφ = 2πΔx/λ = 2π×1.0/2 = π ≈ 3.14 rad。'},
            {'type': 'qa',
             'question': '［教材问题 10-5］波形曲线与振动曲线有什么不同？试说明之。',
             'rubric': '指出波形曲线是 y-x 图（某一时刻各质元的位移分布，相当于对全体质元"照相"）（4 分）；'
                       '振动曲线是 y-t 图（某一质元的位移随时间变化，相当于对单个质元"摄像"）（4 分）；'
                       '举例或说明波形曲线随时间平移、振动曲线固定于一个质元（2 分）',
             'reference': '波形曲线：给定时刻 t 固定，以 y 为纵坐标、x 为横坐标，描绘该时刻波线上'
                          '所有质元的位移分布——是对全体质元的"瞬时照相"；不同时刻波形曲线沿传播方向平移。'
                          '振动曲线：给定质元 x 固定，以 y 为纵坐标、t 为横坐标，描绘该质元位移随时间的变化'
                          '——是对单个质元的"连续摄像"。两者都是余弦曲线，但横轴与物理对象完全不同：'
                          '波形曲线的"周期"是波长 λ（空间周期），振动曲线的周期是 T（时间周期）。',
             'maxScore': 10},
         ]},
        {'title': '第 2 次作业（10-3 ～ 10-5 波的能量·干涉·驻波）',
         'dueDate': '2027-01-08T23:59:59+08:00',
         'items': [
            {'type': 'choice',
             'question': '［教材习题 10-5］在驻波中，两个相邻波节间各质元的振动（　）',
             'options': ['振幅相同，相位相同', '振幅不同，相位相同',
                         '振幅相同，相位不同', '振幅不同，相位不同'],
             'answer': 1,
             'explanation': '选 B。驻波方程 y = 2Acos(2πx/λ)·cos(2πνt)：相邻波节之间 cos(2πx/λ) 同号，'
                            '各质元相位相同；但振幅 |2Acos(2πx/λ)| 随位置不同而不同（波腹最大、波节为零）。'},
            {'type': 'fill',
             'question': '［教材习题 10-27(1)(2)］一条弦上的驻波方程式为 y = 0.03cos(1.6πx)cos(550πt)（SI 制）。'
                         '若将此驻波看成由传播方向相反、振幅及波速均相同的两列相干波叠加而成，'
                         '则它们的振幅为 ______ m，波速为 ______ m/s；相邻波节之间的距离为 ______ m。',
             'blanks': [{'answer': '0.015', 'tolerance': 0.001},
                        {'answer': '343.75', 'tolerance': 2},
                        {'answer': '0.625', 'tolerance': 0.01}],
             'explanation': '对照 y = 2Acos(kx)cos(ωt)：2A = 0.03 → A = 0.015 m；'
                            'k = 1.6π → λ = 2π/k = 1.25 m，ω = 550π → ν = 275 Hz，'
                            'u = λν = 343.75 m/s；相邻波节间距 = λ/2 = 0.625 m。'},
            {'type': 'calculation',
             'question': '［教材习题 10-20］为了保持波源的振动不变，需要消耗 4.0 W 的功率。'
                         '若波源发出的是球面波（设介质不吸收波的能量），求距离波源 10.0 m 处的能流密度'
                         '（单位 W/m²，保留 4 位有效数字，如 3.183×10⁻³ 填 0.003183）。',
             'answer': 0.003183, 'unit': 'W/m²', 'tolerance': 0.00005,
             'solution': '球面波能流密度 I = P/(4πr²)。r = 10.0 m 处：'
                         'I = 4.0/(4π×100) = 1/(100π) ≈ 3.183×10⁻³ W/m²。'
                         '（r = 5.0 m 处 I = 4.0/(4π×25) ≈ 1.273×10⁻² W/m²。）'},
            {'type': 'qa',
             'question': '［教材问题 10-16］两列相干波形成驻波后的某一时刻，波线上各点的位移都为零，'
                         '此时波的能量是否为零？如果不为零，是什么能量形式？哪些地方能量最大，哪些地方最小？',
             'rubric': '明确能量不为零（3 分）；指出此时各质元振动速度最大、能量为动能形式（4 分）；'
                       '指出动能集中于波腹附近（波腹速度最大），波节附近最小（3 分）',
             'reference': '能量不为零。各点位移都为零的时刻，弦线形变完全消失、势能为零，'
                          '但各质元的振动速度同时达到各自最大值，能量全部以动能形式存在；'
                          '波腹处质元速度最大，动能最集中；波节处质元始终静止，动能最小（为零）。'
                          '（再过 T/4，各点到最大位移处，能量又全部转为集中于波节附近的势能——'
                          '驻波能量只在波腹与波节之间来回转移，不作定向传播。）',
             'maxScore': 10},
         ]},
        {'title': '第 3 次作业（10-6 ～ 10-8 多普勒效应·电磁波·声波）',
         'dueDate': '2027-01-15T23:59:59+08:00',
         'items': [
            {'type': 'calculation',
             'question': '［教材习题 10-29(1)］一辆警车以 25 m/s 的速度在静止的空气中行驶，'
                         '车上警笛的频率为 800 Hz。求静止站在路边的人听到警车驶近时的警笛声波频率'
                         '（单位 Hz，保留 1 位小数；空气中声速 u = 330 m/s）。',
             'answer': 865.6, 'unit': 'Hz', 'tolerance': 2,
             'solution': '波源向着静止观察者运动：ν′ = u/(u−vₛ)·ν = 330/(330−25)×800 '
                         '= 330/305×800 ≈ 865.6 Hz。（离去时 ν′ = 330/355×800 ≈ 743.7 Hz。）'},
            {'type': 'fill',
             'question': '［教材习题 10-33］面积为 1.0 m² 的窗户开向街道，街道中的噪声在窗口的声强级为 '
                         '80 dB。传入窗内的"声功率"为 ______ ×10⁻⁴ W（填系数，保留 2 位小数）。',
             'blanks': [{'answer': '1.00', 'tolerance': 0.05}],
             'explanation': 'L = 10lg(I/I₀) = 80 dB → I = I₀×10⁸ = 10⁻¹²×10⁸ = 10⁻⁴ W/m²；'
                            'P = IS = 10⁻⁴×1.0 = 1.00×10⁻⁴ W。'},
            {'type': 'calculation',
             'question': '［教材习题 10-37(1)］真空中一列平面电磁波的电场表达式为 '
                         'E_y = 0.6cos[2π×10⁸(t − x/c)]（SI 制）。求该电磁波的波长'
                         '（单位 m，保留 1 位小数；c = 3.0×10⁸ m/s）。',
             'answer': 3.0, 'unit': 'm', 'tolerance': 0.1,
             'solution': 'ω = 2π×10⁸ rad/s → ν = ω/2π = 10⁸ Hz；'
                         'λ = c/ν = 3.0×10⁸/10⁸ = 3.0 m。（波沿 x 轴正方向传播。）'},
            {'type': 'qa',
             'question': '［教材问题 10-18］波源向着观察者运动和观察者向着波源运动，都会产生频率增高的'
                         '多普勒效应，这两种情况有何区别？',
             'rubric': '指出波源运动时介质中波长改变（前方 λ_b = (u−vₛ)T 变短）、'
                       '公式 ν′ = u/(u−vₛ)·ν（4 分）；指出观察者运动时波长不变、'
                       '是单位时间接收到的波数增多、公式 ν′ = (u+v₀)/u·ν（4 分）；'
                       '比较两式：同样速率接近时频率升高值不同（分母 vs 分子变化）（2 分）',
             'reference': '物理机制不同。波源运动时：介质中的波长被压缩（λ_b = (u−vₛ)T < uT），'
                          '波的频率 ν_b = u/λ_b 升高，静止观察者接收到的就是这个频率，'
                          'ν′ = u/(u−vₛ)·ν；观察者运动时：介质中波长不变，'
                          '但观察者迎波而行，单位时间接收的完整波数增多，ν′ = (u+v₀)/u·ν。'
                          '数值上两者也不同：同样大小的接近速率，前者改变分母、后者改变分子，'
                          '波源运动引起的频率升高更显著（且 vₛ→u 时发散，出现冲击波）。',
             'maxScore': 10},
         ]},
    ]
}

# ============================================================
# 配套视频（B 站 BV1eK4y1E7Cb 全 89 集，2026-08-23 经 ?p=46 选集列表复核：
# p=46「10.1机械波的几个概念」26:40、p=47「10.2平面简谐波的波函数」32:02、
# p=48「10.3波动能量的传播」37:25、p=49「10.4惠更斯原理 波的衍射 干涉」30:59、
# p=50「10.5驻波」30:37、p=51「10.6多普勒效应」28:19、p=52「10.7平面电磁波」19:01。
# 10-8 声波 超声波与次声波 无对应讲次。
# 编号说明：视频标题中的 10.x 是课程讲次编号，与教材小节号含义不同；
# 卡片标题不显示讲次编号，以教材小节号标注覆盖范围。
# ============================================================
BVID_MWW = 'BV1eK4y1E7Cb'

def video_block(page, part_title, covers, duration, session, extra_note=''):
    link = 'https://www.bilibili.com/video/%s?p=%d' % (BVID_MWW, page)
    return {'type': 'video', 'source': 'bilibili', 'bvid': BVID_MWW, 'page': page,
            'title': '📺 视频学习：' + part_title,
            'caption': ('东北大学《大学物理》MOOC 课堂录播（马文蔚《物理学》配套课程），%s 配套；'
                        '本讲对应教材 %s，时长 %s。%s'
                        '注意：视频标题里的 10.x 是该课程的讲次编号，与教材小节号含义不同，'
                        '请以本卡片标注的教材小节为准。'
                        '<a href="%s" target="_blank" rel="noopener">在 B 站打开本讲 ↗</a>'
                        '（嵌入加载失败、或想看弹幕与讲义时点此）'
                        ) % (session, covers, duration, extra_note, link)}

# 交互积木插入位置：before_section → 在该节标题积木之前插入（即上一节末尾）
INSERTS = {
    '10.2': [video_block(46, '机械波的几个概念', '10-1 机械波的几个概念（形成·横波纵波·波长波速）', '26:40', '第 1 次课')],
    '10.3': [video_block(47, '平面简谐波的波函数', '10-2 平面简谐波的波函数', '32:02', '第 1 次课')],
    '10.4': [video_block(48, '波动能量的传播', '10-3 波的能量 能流密度', '37:25', '第 1 次课')],
    '10.5': [video_block(49, '惠更斯原理 波的衍射 干涉', '10-4 惠更斯原理 波的衍射和干涉', '30:59', '第 2 次课')],
    '10.6': [
        video_block(50, '驻波', '10-5 驻波（波节波腹·半波损失·简正模式）', '30:37', '第 2 次课'),
        {'type': 'simulation', 'simId': 'wave-lab',
         'title': '行波与驻波实验室',
         'hint': '行波模式：波形整体向右平移，任选一点观察它的振动——「波形跑、质元不动」；'
                 '驻波模式：两列反向行波叠加成驻波，波形原地起伏，波节（红）始终不动、波腹（蓝）起伏最大。'
                 '拖动 A、λ 滑块，观察波节间距恒为 λ/2；读数窗给出当前波速 u = λν。'},
    ],
    '10.7': [video_block(51, '多普勒效应', '10-6 多普勒效应（含冲击波）', '28:19', '第 3 次课')],
    '10.8': [video_block(52, '平面电磁波', '10-7 平面电磁波（特性·坡印廷矢量·电磁波谱）', '19:01', '第 3 次课')],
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
        'id': 'ch10',
        'title': '波动',
        'subject': 'oscillation',
        'chapter': 10,
        'week': 'Week 10',
        'difficulty': '★★★☆☆（波函数的相位分析是本章难点；与第 9 章衔接紧密，是光学干涉衍射的直接基础）',
        'source': '马文蔚《物理学》第七版 第十章（OCR fixed 版转换 + 人工精选作业）',
        'prev': {'id': 'ch09', 'number': 9, 'title': '振动'},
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
