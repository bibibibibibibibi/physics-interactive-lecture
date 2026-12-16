#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
md2blocks_ch14.py — 马文蔚《物理学》第 14 章 OCR(fixed 版) → 积木 JSON 转换器

输入：大学物理课本ocr工程/vol2/chapters_vol2/14_第十四章_相对论_fixed.md
输出：data/chapters/ch14.json
另：拷贝全部引用插图到 assets/images/ch14/

与 md2blocks_ch15.py 同管线，本章差异：
  - 全章 8 节（14-1 ~ 14-8），例题 6 道：14-4 例1/例2/例3（## 标记齐全）、
    14-5 例（## 例，且整段+例题重复两遍 → 删第二遍）、14-6 例1（裸行「例1」）/例2
  - OCR 结构病害（preprocess 行级修复）：
    ① 「## 14-3」节标题整节丢失 → 补插；「## 答 三、洛伦兹速度变换式」错字前缀；
       「## 质子的动能为」正文碎片被标题化 → 并回正文；
    ② 式(14-7) 洛伦兹变换整式丢失只余孤儿标签 → 按教材补全；
       式(14-2)(14-8)(14-9)(14-10)(14-14)(14-15)(14-21)(14-25)(14-26) 乱码 → 重写；
    ③ 14-2 节迈克耳孙-莫雷实验的定量分析与零结果结论段整段缺失 → 按教材补写两段；
    ④ 14-5 节卫星多普勒段 + 红移例题整段重复两遍 → 删第二遍；
    ⑤ 速度符号 v 大量误识为 ω/σ/ν → TEXT_FIX_PAIRS 定点修复；
       \mathbb 误识（MeV、μ 衰变式）→ 修复；14-7 节惯性约束段残缺 → 按教材补全；
    ⑥ 页边栏删除：文档：伽利略/洛伦兹/费米、爱因斯坦简介碎片、邮票/核电站/黑洞照片/
       LIGO/中子星合并题注、图 14-9/14-12/14-19 无槽题注碎片
  - 图 14-7（例2 题图）/图 14-9（卫星多普勒）/图 14-12（动量能量三角形）/
    图 14-19（光线弯曲）OCR 未提取 → 程序化补绘
"""
import json, re, shutil, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MD = ROOT / "大学物理课本ocr工程/vol2/chapters_vol2/14_第十四章_相对论_fixed.md"
FIGDIRS = [MD.parent / "figures", MD.parent / "images"]
OUT = ROOT / "data/chapters/ch14.json"
ASSET = ROOT / "assets/images/ch14"

# ============================================================
# OCR 数学清洗
# ============================================================
def clean_math(m: str) -> str:
    s = m
    s = s.replace('\\textcircled{1}', '').replace('\\textcircled{2}', '')
    s = re.sub(r'\{\s*<\s*\}\s*(?:\{\s*<\s*\}|<)', r'\\ll', s)
    s = re.sub(r'\s*_\s*', '_', s)
    s = re.sub(r'\s*\^\s*', '^', s)
    s = re.sub(r'\{\s+', '{', s)
    s = re.sub(r'\s+\}', '}', s)
    s = re.sub(r'\\mathrm\s+\{', lambda mo: '\\mathrm{', s)
    s = re.sub(r'\\scriptscriptstyle\s*', '', s)
    s = s.replace('\\mathrm{c o s}', '\\cos').replace('\\mathrm{s i n}', '\\sin')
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
def latex_tables_to_md(lines):
    """把 \\begin{table}…\\end{table}（LaTeX tabular）块转成 markdown 表格行（清理全空列）。"""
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
                        rows.append(cells)
                i += 1
            if rows:
                ncol = max(len(r) for r in rows)
                rows = [r + [''] * (ncol - len(r)) for r in rows]
                keep = [j for j in range(ncol) if any(r[j] for r in rows)]
                rows = [[r[j] for j in keep] for r in rows]
                out.extend('| ' + ' | '.join(r) + ' |' for r in rows)
            while i < n and not lines[i].strip().startswith('\\end{table}'):
                i += 1
            i += 1
            continue
        out.append(lines[i])
        i += 1
    return out

# 小节标题/表题修复（strip 后精确匹配）
HEADING_FIX = {
    '## 答 三、洛伦兹速度变换式': '## 三、洛伦兹速度变换式',
    '## 质子的动能为': '质子的动能为',
}

TABLE_CAPTIONS = {
    '表14-1一些微观粒子和轻核的静能量': '**表 14-1　一些微观粒子和轻核的静能量**',
}

def _idx(out, pred):
    return next(i for i, ln in enumerate(out) if pred(ln.strip()))

def preprocess(lines):
    out = list(lines)

    # ⓪ 全局清洗：脚注圈码 / OCR 乱码标记
    out = [re.sub(r'\\textcircled\s*\{\s*\d\s*\}', '',
                  ln.replace('\\textregistered', '').replace('\\fallingdotseq', ''))
           for ln in out]

    # ① 标题/表题修复（长度不变）
    out = [HEADING_FIX.get(ln.strip(), ln) for ln in out]
    out = [TABLE_CAPTIONS.get(ln.strip(), ln) for ln in out]

    # ② LaTeX 表格 → markdown
    out = latex_tables_to_md(out)

    # ③ 整段重复删除（先于一切插入，避免索引漂移）
    # 14-5 节卫星多普勒段（自「线电信号；地面上有座…」起）+ 红移例题整段重复两遍 → 删第二遍
    occ = [i for i, ln in enumerate(out) if ln.strip().startswith('线电信号;地面上有座一卫星地面站')]
    if occ:
        a = occ[0]
        b = _idx(out, lambda s: s.startswith('## 14-6'))
        del out[a:b]
        print('  [预处理] 删除重复的卫星多普勒段与红移例题（第二遍）', file=sys.stderr)

    # ④ 节标题/例题标记补全
    i = _idx(out, lambda s: s.strip() == '## 一、狭义相对论的基本原理')
    # 14-2 节实验分析与零结果结论段 OCR 整段缺失 → 按教材补写（插在 14-3 标题之前）
    out[i:i] = [
        '若以太参考系存在，设地球（仪器）相对以太以速度 v 运动，则光沿「平行于 v」与「垂直于 v」'
        '两臂往返传播的时间并不相同，两臂之间将产生附加的光程差。可以证明，这一时间差约为 '
        '$\\Delta t \\approx l\\beta^2/c$（$\\beta = v/c$，l 为臂长）。',
        '若把整个仪器绕竖直轴转过 90°，两臂的角色互换，望远镜中的干涉条纹就应发生移动，'
        '预期的条纹移动数约为 $\\Delta N = 2l\\beta^2/\\lambda$。按地球公转速度 '
        '$v \\approx 3\\times10^4\\ \\mathrm{m/s}$ 估计，$\\beta^2 \\approx 10^{-8}$，'
        '在迈克耳孙-莫雷实验的等效臂长与波长下，预期条纹移动约 0.4 条，'
        '远在仪器可探测的精度之内。',
        '然而，实验的结果是否定的：无论在白天还是夜晚、在一年中的任何季节进行观测，'
        '都观察不到预期的条纹移动。这一「零结果」表明，不可能通过光学（电磁学）实验测出地球'
        '相对以太的绝对运动——以太这一绝对参考系是不存在的。'
        '迈克耳孙-莫雷实验的否定结果，为狭义相对论的建立提供了重要的实验基础。'
        '（本两段 OCR 缺失，按教材整理补全）',
        '## 14-3 狭义相对论的基本原理 洛伦兹变换式',
    ]
    print('  [预处理] 补 14-3 节标题 + 迈克耳孙-莫雷实验分析段（OCR 缺失）', file=sys.stderr)
    out = [('## 例1' if ln.strip() == '例1' else ln) for ln in out]

    # ⑤ 公式级修复（按行首锚定整行替换）
    for i, ln in enumerate(out):
        st = ln.strip()
        if st.startswith('$$ { \\left\\{ \\begin{array} { l l } { x ^ { \\prime } = x - v t }'):
            out[i] = ('$$ \\left\\{ \\begin{array}{ll} '
                      'x^{\\prime}=x-vt \\\\ y^{\\prime}=y \\\\ z^{\\prime}=z \\\\ t^{\\prime}=t '
                      '\\end{array} \\right. \\qquad \\left\\{ \\begin{array}{ll} '
                      'x=x^{\\prime}+vt^{\\prime} \\\\ y=y^{\\prime} \\\\ z=z^{\\prime} \\\\ '
                      't=t^{\\prime} \\end{array} \\right. \\tag{14-2} $$')
        elif st == '(14-7)':
            out[i] = ('$$ \\left\\{ \\begin{array}{l} '
                      'x^{\\prime}=\\dfrac{x-vt}{\\sqrt{1-\\beta^{2}}}=\\gamma\\,(x-vt) \\\\ '
                      'y^{\\prime}=y \\\\ z^{\\prime}=z \\\\ '
                      't^{\\prime}=\\dfrac{t-\\dfrac{vx}{c^{2}}}{\\sqrt{1-\\beta^{2}}}'
                      '=\\gamma\\left(t-\\dfrac{vx}{c^{2}}\\right) '
                      '\\end{array} \\right. \\tag{14-7} $$')
        elif st.startswith('$$ \\left\\{ \\begin{array} { l } { { \\displaystyle x = '
                           '\\frac { x ^ { \\prime } + u ^ { \\prime \\prime } }'):
            out[i] = ('$$ \\left\\{ \\begin{array}{l} '
                      'x=\\dfrac{x^{\\prime}+vt^{\\prime}}{\\sqrt{1-\\beta^{2}}}'
                      '=\\gamma\\,(x^{\\prime}+vt^{\\prime}) \\\\ '
                      'y=y^{\\prime} \\\\ z=z^{\\prime} \\\\ '
                      't=\\dfrac{t^{\\prime}+\\dfrac{vx^{\\prime}}{c^{2}}}{\\sqrt{1-\\beta^{2}}}'
                      '=\\gamma\\left(t^{\\prime}+\\dfrac{vx^{\\prime}}{c^{2}}\\right) '
                      '\\end{array} \\right. \\tag{14-8} $$')
        elif st.startswith('$$ \\left\\{ \\begin{array} { l l } { u _ { \\star }'):
            out[i] = ('$$ \\left\\{ \\begin{array}{l} '
                      'u_{x}^{\\prime}=\\dfrac{u_{x}-v}{1-\\dfrac{v}{c^{2}}u_{x}} \\\\ '
                      'u_{y}^{\\prime}=\\dfrac{u_{y}}{\\gamma\\left(1-\\dfrac{v}{c^{2}}u_{x}\\right)} \\\\ '
                      'u_{z}^{\\prime}=\\dfrac{u_{z}}{\\gamma\\left(1-\\dfrac{v}{c^{2}}u_{x}\\right)} '
                      '\\end{array} \\right. \\tag{14-9} $$')
        elif st.startswith('$$ \\left\\{ \\begin{array} { l } { u _ { * }'):
            out[i] = ('$$ \\left\\{ \\begin{array}{l} '
                      'u_{x}=\\dfrac{u_{x}^{\\prime}+v}{1+\\dfrac{v}{c^{2}}u_{x}^{\\prime}} \\\\ '
                      'u_{y}=\\dfrac{u_{y}^{\\prime}}{\\gamma\\left(1+\\dfrac{v}{c^{2}}u_{x}^{\\prime}\\right)} \\\\ '
                      'u_{z}=\\dfrac{u_{z}^{\\prime}}{\\gamma\\left(1+\\dfrac{v}{c^{2}}u_{x}^{\\prime}\\right)} '
                      '\\end{array} \\right. \\tag{14-10} $$')
        elif '\\tag{14-14}' in st:
            out[i] = ('$$ \\nu _ { \\mathrm { A } } = \\left( \\frac { 1 - \\beta } { 1 + \\beta } '
                      '\\right) ^ { 1 / 2 } \\nu _ { \\mathrm { B } } \\tag{14-14} $$')
        elif '\\tag{14-15}' in st:
            out[i] = ('$$ \\nu _ { \\mathrm { A } } = \\left( \\frac { 1 + \\beta } { 1 - \\beta } '
                      '\\right) ^ { 1 / 2 } \\nu _ { \\mathrm { B } } \\tag{14-15} $$')
        elif '\\tag{14-21}' in st:
            out[i] = ('$$ \\sum _ { i } \\boldsymbol { p } _ { i } = \\sum _ { i } m _ { i } '
                      '\\boldsymbol { v } _ { i } = \\sum _ { i } \\frac { m _ { 0 i } } '
                      '{ \\sqrt { 1 - \\beta ^ { 2 } } } \\boldsymbol { v } _ { i } '
                      '= \\mathrm { 常量 } \\tag{14-21} $$')
        elif st.startswith('$$ \\begin{array} { r } { \\sum \\mathbf{ p } _ { i }'):
            out[i] = ('$$ \\sum _ { i } \\boldsymbol { p } _ { i } = \\sum _ { i } m _ { i } '
                      '\\boldsymbol { v } _ { i } \\approx \\sum _ { i } m _ { 0 i } '
                      '\\boldsymbol { v } _ { i } $$')
        elif st.startswith('$$ ^ { 7 } _ { 3 } \\mathrm { L i }'):
            out[i] = ('$$ { } _ { 3 } ^ { 7 } \\mathrm { L i } + { } _ { 1 } ^ { 1 } \\mathrm { H } '
                      '\\longrightarrow { } _ { 4 } ^ { 8 } \\mathrm { B e } \\longrightarrow '
                      '{ } _ { 2 } ^ { 4 } \\mathrm { H e } + { } _ { 2 } ^ { 4 } \\mathrm { H e } '
                      '\\tag{14-25} $$')
        elif st.startswith('$$ ^ { 235 } _ { 92 }'):
            out[i] = ('$$ { } _ { 92 } ^ { 235 } \\mathrm { U } + { } _ { 0 } ^ { 1 } \\mathrm { n } '
                      '\\longrightarrow { } _ { 54 } ^ { 139 } \\mathrm { X e } + '
                      '{ } _ { 38 } ^ { 95 } \\mathrm { S r } + 2 { } _ { 0 } ^ { 1 } \\mathrm { n } $$')
        elif '\\tag{14-26}' in st:
            out[i] = '$$ E ^ { 2 } = E _ { 0 } ^ { 2 } + p ^ { 2 } c ^ { 2 } \\tag{14-26} $$'
        elif st.startswith('$$ \\gamma = v \\tau ='):
            out[i] = ('$$ y = v \\tau = ( 2.994 \\times 10^ { 8 } \\mathrm {~m/s} ) \\times '
                      '( 3.40 \\times 10^ { -5 } \\mathrm {~s} ) = 1.02 \\times 10^ { 4 } \\mathrm {~m} $$')
        elif st.startswith('$$ \\nu = \\frac { \\omega } { 2 \\pi }'):
            out[i] = ('$$ \\nu = \\frac { \\omega } { 2 \\pi } = \\frac { 1 } { 2 \\pi } '
                      '\\sqrt { \\frac { n e ^ { 2 } } { \\varepsilon _ { 0 } m _ { \\mathrm { e } } } } $$')

    # ⑥ 正文级重写（OCR 栏间混排/乱码，按教材整理）
    REWRITES = [
        ('迈克耳孙-莫雷实验装置就是第11-4节中提到的迈克耳孙干涉仪',
         '迈克耳孙-莫雷实验装置就是第 11-4 节中提到的迈克耳孙干涉仪，其测量原理如图 14-2(a) 所示。'
         '由光源 S 发出波长为 $\\lambda$ 的光，入射到半透半反镜 G 后，一部分反射到平面镜 '
         '$M_2$ 上，再由 $M_2$ 反射回来透过 G 到达望远镜 T；另一部分则透过 G 到达 $M_1$，'
         '再由 $M_1$ 和 G 反射也到达 T。假定 G 到 $M_1$ 和 $M_2$ 的距离均为 l，'
         '且 $M_1$ 和 $M_2$ 间不严格垂直，那么，在望远镜的目镜中将看到等厚干涉条纹。'),
        ('图14-3 设有惯性参考系',
         '设有惯性参考系 $\\mathrm{S}^{\\prime}$ 和 S，且 $\\mathrm{S}^{\\prime}$ 以速度 v '
         '相对于 S 沿 $xx^{\\prime}$ 轴运动（图 14-3）。考虑一点 P 在空间运动。从 S 系来看，'
         '点 P 的速度为 $\\boldsymbol{u}(u_x, u_y, u_z)$；从 $\\mathrm{S}^{\\prime}$ 系来看，'
         '其速度为 $\\boldsymbol{u}^{\\prime}(u_x^{\\prime}, u_y^{\\prime}, u_z^{\\prime})$。'),
        ('如图14-8所示.B为一光源',
         '如图 14-8 所示，B 为一光源，A 为一接收光信号的探测器，B 放在 $\\mathrm{S}^{\\prime}$ '
         '系的原点 $O^{\\prime}$，A 放在 S 系的原点 O。在某一瞬时两者相距为 x 时，B 发出光信号，'
         '且 B 以速度 v 沿 $xx^{\\prime}$ 轴正方向相对 A 运动。设想有两个相同的钟 W 和 '
         '$\\mathrm{W}^{\\prime}$ 分别放在 S 系和 $\\mathrm{S}^{\\prime}$ 系中，'
         '并设在 B 与 A 重合时，两钟开始计时。$\\mathrm{S}^{\\prime}$ 系中的光源 B 在 '
         '$\\Delta t_{\\mathrm{B}}$ 时间内发出频率为 $\\nu_{\\mathrm{B}}$ 的光信号。'
         '在此时间内，光源从发射第一个波前开始到发射第 $N_{\\mathrm{B}}$ 个波前为止，'
         '一共发射了 $N_{\\mathrm{B}}$ 个波面，这些波前都以光速 c 传播。'
         '考虑到两相邻波前之间的距离为波长 $\\lambda_{\\mathrm{B}}$，于是可得 '
         '$N_{\\mathrm{B}} = c\\Delta t_{\\mathrm{B}}/\\lambda_{\\mathrm{B}} '
         '= \\nu_{\\mathrm{B}}\\Delta t_{\\mathrm{B}}$。'),
        ('此外，由 此外，由',
         '此外，由 $\\mathrm{S}^{\\prime}$ 系中的钟 $\\mathrm{W}^{\\prime}$ 测得此信号持续的'
         '时间为 $\\Delta t_{\\mathrm{B}}\\,(= t_2^{\\prime} - t_1^{\\prime})$。'
         '根据式(14-12)可知，S 系中的钟 W 测量此信号持续的时间则应为 '
         '$\\Delta t_{\\mathrm{A}}\\,(= t_2 - t_1) = \\gamma\\,\\Delta t_{\\mathrm{B}}$，'
         '其中 $\\gamma = 1/(1-\\beta^2)^{1/2}$。'),
        ('同上面一样',
         '同上面一样，$\\mathrm{S}^{\\prime}$ 系中的 $\\mu$ 子以速率 $v = 0.998c$ 竖直向下'
         '朝着地球参考系 S 运动。在 $\\mu$ 子衰变过程中，从 $\\mathrm{S}^{\\prime}$ 系看来，'
         '地球在 $\\tau_0$ 时间内以速率 v 朝着 $\\mu$ 子运动的距离 '
         '$y_0 = v\\tau_0 = 643.7\\ \\mathrm{m}$。根据长度收缩效应，这 $y_0$ 是从 S 系测得的'
         '该路程 y 的 $\\sqrt{1-\\beta^2}$ 倍。换句话说，按照式(14-11)，y 与 $y_0$ 的关系为'),
        ('如图14-17所示，假设一空间实验室',
         '如图 14-17 所示，假设一空间实验室在引力可略去不计的宇宙空间飞行，并设此实验室的加速度 '
         'a 与地球表面的重力加速度 g 之间的关系为 $\\boldsymbol{a} = -\\boldsymbol{g}$：'
         '实验室内一位站在体重计上的工作者发现，体重计的读数与他在地面时的读数相同。这表明，'
         '在引力可略去的情况下，实验室以加速度 $\\boldsymbol{a} = -\\boldsymbol{g}$ 运动时，'
         '实验室内物体的动力学效应与地面实验室在引力作用下的动力学效应'),
        ('利用了等离子体自身的惯性，所以称为惯性约束。',
         '约束等离子体的另一种方法是惯性约束：利用多路强激光从四面八方同时照射氘-氚靶丸，'
         '靶丸表层在极短时间内汽化并向外喷射，其反冲力把靶丸核心压缩到高温、高密度而发生聚变。'
         '由于整个过程极短，等离子体来不及飞散——这正是利用了等离子体自身的惯性，'
         '所以称为惯性约束。（本段 OCR 残缺，按教材整理补全）'),
        ('总起来看，狭义相对论和广义相对论',
         '总起来看，狭义相对论和广义相对论对物理学的不同领域所起的作用各不相同。在宏观、低速的'
         '情况下，两者的效应均可略去；在微观、高能物理中，狭义相对论取得了辉煌的成就，它是人们'
         '认识微观世界和高能物理的基础，它和弱相互作用、电磁相互作用和强相互作用有着密切的联系。'
         '而广义相对论则适用于大尺度的时空，即大于 $10^8\\ \\mathrm{l.y.}$（光年）范围的'
         '所谓宇观世界，广义相对论的成果要在宇观世界里才能显示出来。'),
    ]
    for i, ln in enumerate(out):
        st = ln.strip()
        for pre, new in REWRITES:
            if st.startswith(pre):
                out[i] = new
                print('  [预处理] 重写段：%s…' % pre[:18], file=sys.stderr)
                break

    # ⑦ 页边栏/碎片行删除
    DROP_EXACT = {'洛伦兹', '费米', 'a=-g', '地面'}
    DROP_PREFIX = (
        '文档：伽利略', '文档：洛伦兹', '文档：费米',
        '文档：光的多普勒效应公式的另一种推导方法',
        '固体热容与温度的关系；1912年用光量子概念',
        '大亚湾核电站', '2007年开始投入运行的田湾核电站',
        '1979年(爱因斯坦诞生100周年)', '人类拍摄的第一张黑洞照片',
        '激光干涉引力波天文台', '中子星的合并',
        '大规模核聚变反应的超导托卡马克',
        '图 14-9 不沿 A、B 连线运动的多普勒效应',
        '图14-12 相对论性动量、静能量和总能量间的关系',
        '图14-19光线在引力场中的弯曲',
        '变过程中，从S',
    )
    out = [ln for ln in out
           if not (ln.strip() in DROP_EXACT or any(ln.strip().startswith(p) for p in DROP_PREFIX))]

    # ⑧ 文中定点修复（OCR 误识对）
    PAIRS = [
        ('（灯$P$ 发出的光，而不是P）', '（灯 P 发出的光）'),
        ('$c - v$ 当两者的方向相反时', '$c - v$；当两者的方向相反时'),
        ('$c + v .$ 但这与实际观测是相矛盾的', '$c + v$。但这与实际观测相矛盾'),
        ('从上式可以 $\\boldsymbol { \\mathfrak { c } }, c ^ { \\prime }$ 看出', '从上式可以看出'),
        ('速度ω相对于', '速度 v 相对于'), ('速度ω的方向', '速度 v 的方向'),
        ('速率为ω沿', '速率为 v 沿'), ('ω就是第一章', 'v 就是第一章'),
        ('以速度σ迎向光', '以速度 v 迎向光'), ('以速度σ背离光', '以速度 v 背离光'),
        ('以速度σ运动', '以速度 v 运动'), ('以速度σ相对地面', '以速度 v 相对地面'),
        ('${ \\beta = v / c < 1 }$ 洛伦兹变换式就转换为',
         '（即 $\\beta = v/c \\ll 1$）时，洛伦兹变换式就转换为'),
        ('$x _ { \\cdot } y _ { \\cdot } z$', '$x、y、z$'),
        ('$x ^ { \\prime } \\cdot y ^ { \\prime } \\cdot z ^ { \\prime }$',
         '$x^{\\prime}、y^{\\prime}、z^{\\prime}$'),
        ('式(10-21)', '式(14-21)'),
        ('101°J', '$10^{10}\\ \\mathrm{J}$'),
        ('$\\mu ^ { \\pm } \\rightarrow \\mu ^ { \\pm }',
         '$\\mu ^ { \\pm } \\rightarrow \\mathrm { e } ^ { \\pm }'),
        ('$ 子的衰变规律', '$ 。$\\mu$ 子的衰变规律'),
        ('17.3 $\\mathbb { M } \\mathrm { e V } \\left( \\mathrm { \\textrm { 1 } '
         '\\mathbb { M } \\mathrm { e V } = 1.60 \\times 10^ { - 13 } \\mathrm { ~ J } } \\right)$',
         '17.3 MeV（1 MeV = 1.60×10⁻¹³ J）'),
        ('两个氮原子核(即α粒子)', '两个氦原子核（即 $\\alpha$ 粒子）'),
        ('$\\mathbf { u } ^ { }$ 表示', '$\\mathrm{u}$ 表示'),
        ('$0 ~ \\%$ 被加热到 $100 ~ \\mathrm { { ^ {circ } C }}$',
         '$0\\,°\\mathrm{C}$ 被加热到 $100\\,°\\mathrm{C}$'),
        ('$\\big ( \\varepsilon _ { 0 } k T / n e ^ { 2 } \\big )$ 2，是一个具有长度量纲',
         '$\\left( \\varepsilon _ { 0 } k T / n e ^ { 2 } \\right) ^ { 1/2 }$，是一个具有长度量纲'),
        ('红移 $$ .与', '红移。与'),
        ('速度σ运动', '速度 v 运动'),
        ('速度ν远小于光速', '速度 v 远小于光速'),
        ('$v / c < < 1$', '$v/c \\ll 1$'),
        ('$\\nu _ { \\mathrm { A } } \\cdot v _ { \\setminus } \\theta$',
         '$\\nu_{\\mathrm{A}}$、$v$、$\\theta$'),
        ('$x _ { 1 } ^ { \\prime } \\setminus x _ { 2 } ^ { \\prime }$ 和 $x _ { 1 } \\ldots x _ { 2 }$',
         '$x_1^{\\prime}、x_2^{\\prime}$ 和 $x_1、x_2$'),
        ('$\\begin{array} { r l r } { u _ { \\mathrm { ~ x ~ } } ^ { \\prime } } & {  \\cdot u _ { \\mathrm { ~ y ~ } } ^ { \\prime } \\setminus u _ { \\mathrm { ~ z ~ } } ^ { \\prime } } &  \\end{array}$',
         '$u_x^{\\prime}、u_y^{\\prime}、u_z^{\\prime}$'),
        ('$x _ { \\cdot \\mathcal { Y } \\setminus z }$ 和 t,即逆变换式为',
         '$x、y、z$ 和 t，即逆变换式为'),
        ('式中 $m _ { 0 }$ 为质点静止时的质量，为质点相对某惯性系运动时的速度。',
         '式中 $m_0$ 为质点静止时的质量（静质量），v 为质点相对某惯性系运动时的速度。'),
        ('即v<<c时，有 $\\gamma \\approx 1 \\ , p \\approx m _ { 0 }$ ω,',
         '即 $v \\ll c$ 时，有 $\\gamma \\approx 1$，$p \\approx m_0 v$，'),
        ('相距为 $r _ { \\setminus }$ 质量分别为', '相距为 $r$、质量分别为'),
        ('系以速度υ相对S系沿', '系以速度 v 相对 S 系沿'),
        ('系是以速度υ沿', '系是以速度 v 沿'),
        ('以速率υ朝地球运动的路程为 $\\mu$', '以速率 v 朝地球运动的路程为'),
        ('速度为υ、质量为m的质点的动量表达式为', '速度为 v、质量为 m 的质点的动量表达式为'),
        ('元功仍定义为 $\\mathrm { d } W = F \\ \\cdot \\ \\mathrm { d } \\bar { \\nu } .$',
         '元功仍定义为 $\\mathrm{d}W = F\\,\\mathrm{d}x$。'),
        ('当质点的速率为υ时', '当质点的速率为 v 时'),
        ('在 $v { < } { < } c$ 的极限情况下', '在 $v \\ll c$ 的极限情况下'),
        ('故称为静质量式(14-19)是', '故称为静质量。式(14-19)是'),
        ('此外，从S系来 $\\overline { { \\widehat { \\mathcal { H }}}}$ ，光信号持续的时间为',
         '此外，从 S 系来看，光信号持续的时间为'),
        ('但在v<<c的情况下', '但在 $v \\ll c$ 的情况下'),
        ('$$ p = m \\vartheta\\tag{14-17} $$', '$$ p = m v\\tag{14-17} $$'),
        ('$$ \\sum _ { i } \\ m _ { _ i } \\ v _ { i } = \\sum _ { \\Pi } ^ { \\arg } { \\mathcal { F } } { \\frac {  } { \\varXi } } $$',
         '$$ \\sum_i m_i v_i = \\text{常矢量} $$'),
        ('$$ F = { \\cfrac { \\operatorname { d } { \\big ( } m _ { 0 } \\vartheta { \\big ) } } { \\operatorname { d } t } } = m _ { 0 } { \\cfrac { \\operatorname { d } \\vartheta } { \\operatorname { d } t } } = m _ { 0 } a $$',
         '$$ F = \\frac{\\mathrm{d}(m_0 v)}{\\mathrm{d}t} = m_0 \\frac{\\mathrm{d}v}{\\mathrm{d}t} = m_0 a $$'),
        ('$$ \\begin{array} { r } { \\sum \\mathbf{ p } _ { i } = \\sum m _ { i } \\mathbf{ v } _ { i } = \\sum \\frac { m _ { 0 i } } { \\big ( 1 - \\mathbf{ \\beta } ^ { 2 } \\big ) ^ { 1 / 2 } } \\mathbf{ v } _ { i } = \\sum m _ { 0 i } \\mathbf{ v } _ { i } = \\frac { \\mathbf{ v } _ { i } } { \\mathbf{ \\mathcal { H } } } \\mathbf{ \\mathcal { J } } \\mathbf{ \\mathcal { E } } \\frac { \\mathbf{ \\varXi } } { \\mathbf{ \\mathcal { L } } } } \\end{array} $$',
         '$$ \\sum_i \\boldsymbol{p}_i = \\sum_i m_i \\boldsymbol{v}_i '
         '= \\sum_i \\frac{m_{0i}}{\\sqrt{1-\\beta^2}}\\, \\boldsymbol{v}_i = \\text{常矢量} $$'),
    ]
    # 逐对替换
    for a, b in PAIRS:
        out = [ln.replace(a, b) for ln in out]

    return out

# 例题内孤儿段：子图标记 + 独立题注行
EXAMPLE_DROP_RES = [r'^\([a-z0-9]\)$', r'^图\s*14-\d+']

def _ex_img(name, cap, w='60%'):
    return ['<img src="assets/images/ch14/%s" style="max-width:%s">' % (name, w),
            '<div class="figcap">%s</div>' % cap]

EXAMPLE_IMG_PREPEND = {}
EXAMPLE_IMG_CAPTION = {}
EXAMPLE_IMG_DROP = set()
EXAMPLE_IMG_DROP_IN_SOL = set()
EXAMPLE_PROB_PREPEND = {
    # 14-4 例2（棒的长度收缩与取向）题图 OCR 未提取 → 程序化补绘
    '14.4:2': [
        '<img src="assets/images/ch14/fig14_07_redraw.png" style="max-width:60%">',
        '<div class="figcap">图 14-7 例 2 题图：棒静置于 O′x′y′ 平面内，与 x′ 轴成 45° 角'
        '（OCR 未提取，按教材重绘）</div>',
    ],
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
                    out.append('<img src="assets/images/ch14/%s" style="max-width:60%%">' % name)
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
    cur_section = '14.0'
    pending_table_caption = None

    def flush_para(buf):
        nonlocal pending_table_caption
        if not buf:
            return
        text = ' '.join(x.strip() for x in buf if x.strip())
        if not text:
            return
        mb = re.match(r'^\*\*(表\s*14-\d+[^*]*)\*\*$', text)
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
        mex3 = re.match(r'^##\s*例(\d*)\s*(.*)$', st)
        if mex3:
            i = parse_example(md_lines, i + 1, blocks, cur_section, mex3.group(1), mex3.group(2).strip())
            continue

        # ---- 节标题：## 15-1 … ## 15-15 ----
        msec = re.match(r'^##\s+(\*?)14-(\d+)[\s　]*(\S.*)$', st)
        if msec:
            star, snum, stitle = msec.group(1), msec.group(2), msec.group(3).strip()
            cur_section = '14.' + snum
            blocks.append({'type': 'section', 'number': cur_section,
                           'title': ('＊' if star else '') + stitle})
            i += 1
            continue

        if st.startswith('## '):
            h = st[3:].strip()
            if h.startswith('第十四章'):
                i += 1; continue
            blocks.append({'type': 'text', 'html': '<h3>%s</h3>' % clean_text(h)})
            i += 1; continue
        if st.startswith('### '):
            blocks.append({'type': 'text', 'html': '<h4>%s</h4>' % clean_text(st[4:].strip())})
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
                           'src': 'assets/images/ch14/%s' % name,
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
    'pages_250_300_825ce1f98360f41930fd7f0b0ef7a3b203989da9e55f9c9d965db0fe11c0f947.png':
        '图 14-1 S′ 系相对 S 系沿 xx′ 轴运动',
    'pages_250_300_16c1a35bab169af5b79cf33c3268c274a10d3b40125c70dbb72e26cad4b1b681.png':
        '图 14-2(a) 迈克耳孙-莫雷实验原理图',
    'pages_250_300_c35acce935cc362a5f4cb9e4f021a6e9a6307281976e8771eb69818664c6525c.png':
        '图 14-3 洛伦兹速度变换用图',
    'pages_250_300_a450f773d126f8e9e46875b56add3572882b95988ec86ac219504e340bf2cd0d.png':
        '图 14-4 同时的相对性思想实验（之一）',
    'pages_250_300_19d16b3b565cae161194465155119cf5641ac08556e5d1fad1c1af0bf44d7713.png':
        '图 14-5 同时的相对性思想实验（之二）',
    'pages_250_300_f921eabf4e0c5f30cca032436b92a73131bd9cbbc0c1c8155786ae1f7a06c969.png':
        '图 14-6 长度收缩效应',
    'pages_250_300_036d8e94b3eab07418b0e61e829b790a1335b2e223a3fca9f6fd259a6f7bf501.png':
        '图 14-8 光的多普勒效应',
    'pages_300_350_6cb1186e4106c299a275337442394b9aa87120f61ba77097d53a8fb88dfeba73.png':
        '图 14-10 质量随速度的变化（质量的相对性）',
    'pages_300_350_985932f5e1d63029a2cf3e6290cb867ba07ee5f5715a2bd5d3f340a65ef01947.png':
        '图 14-11 锂核受质子轰击的核反应',
    'pages_300_350_b70bae7a864798a6e7f5d526db9bedf41ebf42802c32df09f80f435813a0afc7.png':
        '图 14-13 等离子体的磁场冻结效应',
    'pages_300_350_45e5a12dd9b7966718edec08c34e1b1f656e798efde2bd56616e3b72308970cf.png':
        '图 14-14 带电粒子在磁场中的螺旋运动',
    'pages_300_350_1284e03318eebbab394485a527b248df17d8e7d7aa220792b47dd85f0b533c0c.png':
        '图 14-15 磁镜',
    'pages_300_350_c20ecd9dd7de81c0aa5081c5f1d3ed2166da84bd6c971be77c642114cb2cf1d9.png':
        '图 14-16(b) 托卡马克装置外貌',
    'pages_300_350_c5ee79d0ae8783e07acb2208024417d686462db938a5e34ef093f385f87c61bf.png':
        '图 14-17 等效原理（之一）',
    'pages_300_350_f2a1ac374f5851b4e60668d5f4ea179d517078b5361bbbf090c4bc36e9cc4840.png':
        '图 14-18 等效原理（之二）',
    'pages_300_350_240d9b55d302fdf327e9d1cddb84b5131bb0b0ac668227f24b8d8764d6e2e4d5.png':
        '图 14-20 光线在引力场中的偏折',
    'pages_300_350_e169b65179c081512b0d25e66bc25c64b0e1c11bcc7b0f3114d8414e4cd11f7d.png':
        '图 14-21 引力红移',
}

def _fig(src, cap):
    return {'type': 'figure', 'src': 'assets/images/ch14/%s' % src, 'caption': cap}

# 撤下图槽（目检登记后填写）
FIG_REMOVE = set()

# 图槽替换（2026-08-23 目检登记：右缘/底缘裁切、空白碎片、内容存疑 → 程序化重绘）
FIG_REPLACE = {
    # —— 第三轮目检：tex 臆造/简化重绘 → 换回 archive 教材原图扫描件 ——
    'pages_300_350_985932f5e1d63029a2cf3e6290cb867ba07ee5f5715a2bd5d3f340a65ef01947.png':
        [_fig('fig14_11_original.png', '图 14-11 锂核受质子轰击的核反应（archive 教材原图扫描件；第三轮目检撤下 tex 重绘）')],
    'pages_300_350_c5ee79d0ae8783e07acb2208024417d686462db938a5e34ef093f385f87c61bf.png':
        [_fig('fig14_17_original.png', '图 14-17 等效原理（之一）：加速参考系中的惯性力（archive 教材原图扫描件；第三轮目检撤下 tex 重绘）')],
    'pages_300_350_f2a1ac374f5851b4e60668d5f4ea179d517078b5361bbbf090c4bc36e9cc4840.png':
        [_fig('fig14_18_original.png', '图 14-18 等效原理（之二）：引力场与加速参考系等效（archive 教材原图扫描件；第三轮目检撤下 tex 重绘）')],
    # 图 14-1：右缘 x 轴标签裁切
    'pages_250_300_825ce1f98360f41930fd7f0b0ef7a3b203989da9e55f9c9d965db0fe11c0f947.png':
        [_fig('fig14_01_redraw.png', '图 14-1 S′ 系相对 S 系沿 xx′ 轴运动（重绘：原图右缘裁切）')],
    # 图 14-3：P 点坐标标注与 x 轴右缘裁切
    'pages_250_300_c35acce935cc362a5f4cb9e4f021a6e9a6307281976e8771eb69818664c6525c.png':
        [_fig('fig14_03_redraw.png', '图 14-3 洛伦兹变换用图（重绘：原图右缘裁切）')],
    # 图 14-5：(b) 图右半（B′ 端与 v 箭头）被裁
    'pages_250_300_19d16b3b565cae161194465155119cf5641ac08556e5d1fad1c1af0bf44d7713.png':
        [_fig('fig14_05_redraw.png', '图 14-5 同时的相对性思想实验（之二）（重绘：原图 (b) 右半裁切）')],
    # 图 14-6：棒右端点 x′₂ 裁切
    'pages_250_300_f921eabf4e0c5f30cca032436b92a73131bd9cbbc0c1c8155786ae1f7a06c969.png':
        [_fig('fig14_06_redraw.png', '图 14-6 长度收缩（重绘：原图右缘裁切）')],
    # 图 14-8：底缘 z/z′ 轴裁切
    'pages_250_300_036d8e94b3eab07418b0e61e829b790a1335b2e223a3fca9f6fd259a6f7bf501.png':
        [_fig('fig14_08_redraw.png', '图 14-8 光的多普勒效应（重绘：原图底缘裁切）')],
    # 图 14-10：几乎空白的碎片（m-v 曲线丢失）
    'pages_300_350_6cb1186e4106c299a275337442394b9aa87120f61ba77097d53a8fb88dfeba73.png':
        [_fig('fig14_10_redraw.png', '图 14-10 质量随速度的变化（重绘：原图为空白碎片）')],
    # 图 14-13：稀疏圆点无法确认为磁场冻结图景
    'pages_300_350_b70bae7a864798a6e7f5d526db9bedf41ebf42802c32df09f80f435813a0afc7.png':
        [_fig('fig14_13_redraw.png', '图 14-13 等离子体的磁场冻结效应（重绘：原图内容存疑）')],
    # 图 14-14：仅为会聚磁力线，未见螺旋运动
    'pages_300_350_45e5a12dd9b7966718edec08c34e1b1f656e798efde2bd56616e3b72308970cf.png':
        [_fig('fig14_14_redraw.png', '图 14-14 带电粒子在磁场中的螺旋运动（重绘：原图未见螺旋线）')],
    # 图 14-21：双向箭头含糊，不能确认物理图景
    'pages_300_350_e169b65179c081512b0d25e66bc25c64b0e1c11bcc7b0f3114d8414e4cd11f7d.png':
        [_fig('fig14_21_redraw.png', '图 14-21 引力红移（重绘：原图箭头方向含糊）')],
}

FIG_MOVE_AFTER = {}
EXTRA_FIG_AFTER = {}

# 缺图补绘：挂在指定正文段之后（OCR 无图槽，正文含确定性锚句）
POST_TEXT_AFTER = {
    '一颗人造地球卫星B以与地面平行的速度':
        [_fig('fig14_09_redraw.png',
              '图 14-9 不沿 A、B 连线运动的多普勒效应（OCR 未提取，按教材重绘）')],
    '可用图14-12中的三角形表示出来':
        [_fig('fig14_12_redraw.png',
              '图 14-12 相对论性动量、静能量和总能量间的关系（OCR 未提取，按教材重绘）')],
    '设想一光束穿过空间实验室的小孔':
        [_fig('fig14_19_redraw.png',
              '图 14-19 光线在引力场中的弯曲（OCR 未提取，按教材重绘）')],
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
                if prev_figure and re.match(r'^(\([a-z]\)\s*)?图\s*14-\d+', t) and len(t) < 40:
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
    'summary': '本章从经典时空观讲起：先回顾伽利略变换与牛顿的绝对时空观，以及迈克耳孙-莫雷实验'
               '的零结果对「以太」假说的否定；再学习狭义相对论的两条基本原理与洛伦兹变换，'
               '由此导出同时的相对性、长度收缩 l = l₀/γ 与时间延缓 Δt = γΔt₀，并用 μ 子寿命实验'
               '加以验证；随后讨论光的多普勒效应（红移与蓝移）；相对论动力学部分掌握 p = γm₀v、'
               '质能关系 E = mc² 与 E² = E₀² + p²c²，并了解核裂变与核聚变的质能来源；'
               '最后介绍等离子体与受控热核聚变，以及广义相对论的等效原理、光线引力偏折与引力红移。',
    'prerequisites': ['第 1 章 质点运动学（相对运动、伽利略速度变换）',
                      '第 3 章 动量守恒定律与能量守恒定律',
                      '第 4 章 经典力学的适用范围',
                      '第 10-6 节 多普勒效应（声波）',
                      '第 11-4 节 迈克耳孙干涉仪'],
    'objectives': ['理解伽利略变换与绝对时空观，了解迈克耳孙-莫雷实验零结果的意义',
                   '掌握狭义相对论两条基本原理与洛伦兹变换，会作低速极限（β≪1）检验',
                   '掌握同时的相对性、长度收缩与时间延缓，会解 μ 子寿命类问题',
                   '掌握相对论光的多普勒效应，会判断红移与蓝移',
                   '掌握 p = γm₀v、质能关系 E = mc² 与 E² = E₀² + p²c²，会算核反应释放的能量',
                   '了解等离子体特性与受控热核聚变的两条约束途径（磁约束、惯性约束）',
                   '了解广义相对论的等效原理及其实验验证（光线偏折、引力红移）']
}

SOCRATIC = {
    'type': 'socratic',
    'chapter': '14 相对论',
    'sessions': [
        {'label': '第 1 次课讨论（14-1 ～ 14-3 伽利略变换·相对论基本原理·洛伦兹变换）',
         'topics': [
            {'title': '能用洛伦兹速度变换式说明迈克耳孙-莫雷实验吗？（教材问题 14-3）',
             'question': '迈克耳孙-莫雷实验在「以太」假说下预期看到什么现象（干涉条纹的移动）？'
                         '按伽利略速度变换，沿地球运动方向和垂直方向的光速各是多少？'
                         '实验实际观测到的结果是什么（零结果）？'
                         '追问：用洛伦兹速度变换式算一算——光在 S 系中沿任意方向速率为 c，'
                         '变换到 S′ 系中速率是多少（仍是 c）？'
                         '这说明「光速不变原理」与洛伦兹变换是否自洽？'
                         '零结果究竟否定了什么（以太绝对参考系），又保住了什么（相对性原理）？'}
         ]},
        {'label': '第 2 次课讨论（14-4 ～ 14-5 相对论时空观·光的多普勒效应）',
         'topics': [
            {'title': '两人互看对方的米尺都变短，矛盾吗？（教材问题 14-7）',
             'question': '两个观察者分别处于惯性系 S 和 S′ 内，两系中各有一根相对本系静止的米尺，'
                         '均沿 xx′ 轴放置。两人测量中都发现：对方惯性系中的米尺比自己系中的短些。'
                         '你怎样看待这个问题？'
                         '追问：长度收缩是棒「真的被压扁了」，还是同时性差异带来的测量结果？'
                         '「相对」二字体现在哪里（各自测量对方运动中的尺）？'
                         '两人结论相反却都正确，前提条件是什么（没有绝对优越的惯性系）？'
                         '固有长度 l₀ 在哪个系中测量？什么条件下收缩效应才显著（v 接近 c）？'}
         ]},
        {'label': '第 3 次课讨论（14-6 相对论动力学）',
         'topics': [
            {'title': '相对论中粒子的动能还能写成 ½mv² 吗？（教材问题 14-17）',
             'question': '在狭义相对论中，能不能认为粒子的动能就等于 ½mv²？'
                         '追问：相对论动能的表达式是什么（Ek = mc² − m₀c² = (γ−1)m₀c²）？'
                         '把 γ = 1/√(1−β²) 在 β≪1 时展开到二阶，会得到什么（≈ ½m₀v²）？'
                         '当 v→c 时，½m₀v² 和 (γ−1)m₀c² 各自趋向什么（前者有限、后者发散）？'
                         '由此说明：为什么有静质量的粒子不能被加速到光速？'}
         ]},
    ]
}

HOMEWORK = {
    'type': 'homework',
    'title': '本章作业',
    'allowRetry': 2,
    'showAnswerAfter': True,
    'batches': [
        {'title': '第 1 次作业（14-1 ～ 14-3 伽利略变换·相对论基本原理·洛伦兹变换）',
         'dueDate': '2027-03-27T23:59:59+08:00',
         'items': [
            {'type': 'choice',
             'question': '［教材习题 14-2］按照相对论的时空观，下列叙述中正确的是（　）',
             'options': ['在一个惯性系中，两个同时的事件，在另一个惯性系中一定是同时事件',
                         '在一个惯性系中，两个同时的事件，在另一个惯性系中一定是不同时事件',
                         '在一个惯性系中，两个同时又同地的事件，在另一个惯性系中一定是同时同地事件',
                         '在一个惯性系中，两个同时不同地的事件，在另一个惯性系中只可能同时不同地'],
             'answer': 2,
             'explanation': '选 C。由洛伦兹变换 Δt′ = γ(Δt − vΔx/c²)：Δt = 0 且 Δx = 0 时 '
                            'Δt′ = 0、Δx′ = 0 恒成立——同时同地事件在任何惯性系中都同时同地；'
                            '而同时不同地（Δt = 0、Δx ≠ 0）的事件在另一惯性系中 Δt′ ≠ 0，'
                            '不再是同时事件，A、B、D 均错。'},
            {'type': 'fill',
             'question': '［教材习题 14-5(1)］设 S′ 系以速率 v = 0.60c 相对 S 系沿 xx′ 轴运动，'
                         '且在 t = t′ = 0 时 x = x′ = 0。若有一事件在 S 系中发生于 '
                         't = 2.0×10⁻⁷ s、x = 50 m 处，则该事件在 S′ 系中发生于 t′ = ______ ×10⁻⁷ s'
                         '（保留 2 位有效数字）。',
             'blanks': [{'answer': '1.25', 'tolerance': 0.05}],
             'explanation': '洛伦兹变换 t′ = γ(t − vx/c²)，γ = 1/√(1−0.6²) = 1.25；'
                            'vx/c² = 0.60×50/(3.0×10⁸) = 1.0×10⁻⁷ s，'
                            '故 t′ = 1.25×(2.0−1.0)×10⁻⁷ = 1.25×10⁻⁷ s。'},
            {'type': 'calculation',
             'question': '［教材习题 14-9］设在正负电子对撞机中，电子和正电子以速度 0.90c '
                         '相向飞行，它们之间的相对速度为多少（以 c 为单位填数值，保留 3 位有效数字）？',
             'answer': 0.994, 'unit': 'c', 'tolerance': 0.002,
             'solution': '取实验室为 S 系、电子为 S′ 系（v = 0.90c），正电子在 S 系中速度 '
                         'uₓ = −0.90c。洛伦兹速度变换：u′ₓ = (uₓ − v)/(1 − uₓv/c²) '
                         '= (−0.90−0.90)c/(1+0.81) = −1.80c/1.81 ≈ −0.994c。'
                         '相对速度大小为 0.994c——仍小于 c，体现了光速是极限速率；'
                         '若用伽利略变换会错误地得到 1.80c。'},
            {'type': 'qa',
             'question': '［教材问题 14-3］你能用狭义相对论的洛伦兹速度变换式来说明'
                         '迈克耳孙-莫雷实验吗？',
             'rubric': '写出洛伦兹速度变换式并代入光速 c（3 分）；得出变换后光速仍为 c、'
                       '与参考系无关（3 分）；指出两束光无附加光程差、条纹不移动，与零结果一致'
                       '（2 分）；点明实验否定了以太绝对参考系（2 分）',
             'reference': '迈克耳孙-莫雷实验按以太假说预期：沿地球运动方向与垂直方向的光速不同，'
                          '转动装置时干涉条纹应移动，但实验给出零结果。狭义相对论中，光在 S 系中'
                          '沿任意方向速率为 c，由洛伦兹速度变换式 u′ = (u−v)/(1−uv/c²) 代入 u = c '
                          '得 u′ = c——光速在所有惯性系中相同。因此两束光往返的时间差与装置取向无关，'
                          '旋转干涉仪不会有条纹移动，零结果正是光速不变原理的必然推论，'
                          '它否定了作为绝对参考系的以太。',
             'maxScore': 10},
         ]},
        {'title': '第 2 次作业（14-4 ～ 14-5 相对论时空观·光的多普勒效应）',
         'dueDate': '2027-04-03T23:59:59+08:00',
         'items': [
            {'type': 'choice',
             'question': '［教材习题 14-4］一艘飞船的固有长度为 L，相对地面以速度 v₁ 作匀速直线运动，'
                         '从飞船中的后端向飞船前端的一个靶子发射一颗相对飞船速度为 v₂ 的子弹。'
                         '在飞船上测得子弹从射出到击中靶的时间间隔是（　）（c 表示真空中的光速）',
             'options': ['L/(v₁+v₂)', 'L/(v₂−v₁)', 'L/v₂',
                         'L/(v₁√(1−(v₁/c)²))'],
             'answer': 2,
             'explanation': '选 C。在飞船参考系中，飞船静止、固有长度为 L，子弹相对飞船的速度'
                            '就是 v₂，故 Δt = L/v₂，无需任何相对论修正——相对论效应只出现在'
                            '地面观察者（涉及 v₁）的测量中。'},
            {'type': 'fill',
             'question': '［教材习题 14-18］若从一个惯性系中测得宇宙飞船的长度为其固有长度的一半，'
                         '则宇宙飞船相对此惯性系的速度为 ______ c（保留 3 位有效数字）。',
             'blanks': [{'answer': '0.866', 'tolerance': 0.005}],
             'explanation': 'l = l₀/γ = l₀/2 → γ = 2，即 1/√(1−β²) = 2，'
                            'β = √(1−1/4) = √3/2 ≈ 0.866，v = 0.866c。'},
            {'type': 'calculation',
             'question': '［教材习题 14-7］一列火车长 0.30 km（火车上观察者测得），以 100 km/h '
                         '的速度行驶。地面上的观察者发现有两个闪电同时击中火车前后两端。'
                         '火车上的观察者测得两闪电击中火车前后两端的时间间隔为多少'
                         '（以 10⁻¹⁴ s 为单位填数值，保留 3 位有效数字）？',
             'answer': 9.26, 'unit': '×10⁻¹⁴ s', 'tolerance': 0.15,
             'solution': 'v = 100 km/h = 27.8 m/s，β ≈ 9.26×10⁻⁸，γ ≈ 1。'
                         '地面系 S 中两事件同时（Δt = 0），空间间隔 Δx ≈ 0.30 km = 300 m（收缩可略）。'
                         '由洛伦兹变换 Δt′ = γ(Δt − vΔx/c²)，|Δt′| = vΔx/c² '
                         '= 27.8×300/(3.0×10⁸)² ≈ 9.26×10⁻¹⁴ s。'
                         '车头（前端）先被击中——这正是同时的相对性。'},
            {'type': 'qa',
             'question': '［教材问题 14-10］一架民航客机以 200 m/s 的平均速度相对地面飞行。'
                         '机上的乘客下机后，是否需要因时间延缓而对手表进行校正？',
             'rubric': '算出 β = v/c ≈ 6.7×10⁻⁷（2 分）；指出 Δt = γΔt₀ 中 γ−1 ≈ ½β² '
                       '≈ 2.2×10⁻¹³（4 分）；按飞行数小时估算累积时差仅约 10⁻⁹ s 量级，'
                       '远小于手表误差，无需校正（4 分）',
             'reference': '不需要。β = 200/(3.0×10⁸) ≈ 6.7×10⁻⁷，'
                          'γ − 1 ≈ ½β² ≈ 2.2×10⁻¹³。即使连续飞行 10 小时（3.6×10⁴ s），'
                          '累积时差也只有约 8×10⁻⁹ s，远远小于机械表与石英表的走时误差，'
                          '完全无需校正。时间延缓效应只有在速率接近光速时才显著。',
             'maxScore': 10},
         ]},
        {'title': '第 3 次作业（14-6 狭义相对论动力学）',
         'dueDate': '2027-04-10T23:59:59+08:00',
         'items': [
            {'type': 'choice',
             'question': '［教材习题 14-1］有下列几种说法：(1) 两个相互作用的粒子系统对某一惯性系'
                         '满足动量守恒，对另一个惯性系来说，其动量不一定守恒；(2) 在真空中，'
                         '光的速度与光的频率、光源的运动状态无关；(3) 在任何惯性系中，'
                         '光在真空中沿任何方向的传播速率都相同。上述说法中正确的是（　）',
             'options': ['只有 (1)、(2) 是正确的', '只有 (2)、(3) 是正确的',
                         '只有 (1)、(3) 是正确的', '三种说法都是正确的'],
             'answer': 1,
             'explanation': '(1) 错：狭义相对论的相对性原理要求物理规律在所有惯性系中形式相同，'
                            '动量守恒对一切惯性系都成立；(2)(3) 正确，它们正是光速不变原理的内容'
                            '（速率与频率、光源运动状态无关，各方向同性）。'},
            {'type': 'fill',
             'question': '［教材习题 14-24(1)］一个被加速器加速的电子，其能量为 3.00×10⁹ eV。'
                         '这个电子的质量是其静质量的 ______ ×10³ 倍（保留 3 位有效数字；'
                         '电子静能 m₀c² = 0.511 MeV）。',
             'blanks': [{'answer': '5.87', 'tolerance': 0.05}],
             'explanation': 'm/m₀ = E/(m₀c²) = 3.00×10⁹ eV/(0.511×10⁶ eV) ≈ 5.87×10³。'
                            '（由此得 γ ≈ 5.87×10³，电子速率 v ≈ 0.999 999 985c，几乎等于 c 但仍小于 c。）'},
            {'type': 'calculation',
             'question': '［教材习题 14-28］如果将电子的速率由 0.80c 加速到 0.90c，需对它做多少功'
                         '（单位 keV，保留 4 位有效数字；电子静能 m₀c² = 511 keV）？',
             'answer': 320.7, 'unit': 'keV', 'tolerance': 3,
             'solution': 'W = ΔEk = (γ₂−γ₁)m₀c²。γ(0.80) = 1/√(1−0.64) = 1.6667，'
                         'γ(0.90) = 1/√(1−0.81) = 2.2942，Δγ = 0.6275，'
                         'W = 0.6275×511 keV ≈ 320.7 keV。'
                         '（对比：由静止加速到 0.10c 只需 (γ−1)m₀c² ≈ 0.00504×511 ≈ 2.57 keV。'
                         '速率越接近 c，同样的速率增量所需的功越大。）'},
            {'type': 'qa',
             'question': '［教材问题 14-15］在什么条件下，E = cp 的关系才成立？',
             'rubric': '写出 E² = E₀² + p²c²（3 分）；指出 E₀ = 0（静质量为零的粒子，如光子）'
                       '时严格成立（4 分）；指出 E ≫ E₀ 的极端相对论情形下近似成立（3 分）',
             'reference': '由相对论性能量-动量关系 E² = E₀² + p²c²（E₀ = m₀c² 为静能量）：'
                          '当粒子的静质量为零（E₀ = 0，如光子）时，E = cp 严格成立；'
                          '当粒子的总能量远大于静能量（E ≫ E₀，极端相对论情形，'
                          '如高能加速器中的电子）时，E ≈ cp 近似成立。'
                          '一般情况下 E > cp，必须保留静能量项。',
             'maxScore': 10},
         ]},
    ]
}

# ============================================================
# 配套视频（B 站 BV1eK4y1E7Cb 全 89 集，2026-08-22 经 ?p=77 选集列表复核：
# p=77「14.1伽利略变换式 牛顿的绝对时空观」25:46、p=78「14.2狭义相对论」28:53、
# p=79「14.3相对论的时空观」47:41、p=80「14.4狭义相对论的动力学」43:41。
# 14-5 光的多普勒效应、14-7 等离子体、14-8 广义相对论简介无对应讲次，不硬凑。
# 编号说明：视频标题中的 14.x 是该课程的讲次编号，与教材小节号并不一一对应
# （如 p78「14.2狭义相对论」覆盖教材 14-2 与 14-3 两节），
# 卡片标题不显示讲次编号，以教材小节号标注覆盖范围。
# ============================================================
BVID_MWW = 'BV1eK4y1E7Cb'

def video_block(page, part_title, covers, duration, session, extra_note=''):
    link = 'https://www.bilibili.com/video/%s?p=%d' % (BVID_MWW, page)
    return {'type': 'video', 'source': 'bilibili', 'bvid': BVID_MWW, 'page': page,
            'title': '📺 视频学习：' + part_title,
            'caption': ('东北大学《大学物理》MOOC 课堂录播（马文蔚《物理学》配套课程），%s 配套；'
                        '本讲对应教材 %s，时长 %s。%s'
                        '注意：视频标题里的 14.x 是该课程的讲次编号，与教材小节号含义不同，'
                        '请以本卡片标注的教材小节为准。'
                        '<a href="%s" target="_blank" rel="noopener">在 B 站打开本讲 ↗</a>'
                        '（嵌入加载失败、或想看弹幕与讲义时点此）'
                        ) % (session, covers, duration, extra_note, link)}

# 交互积木插入位置：before_section → 在该节标题积木之前插入（即上一节末尾）
INSERTS = {
    '14.2': [video_block(77, '伽利略变换式 牛顿的绝对时空观',
                         '14-1 伽利略变换式 牛顿的绝对时空观', '25:46', '第 1 次课')],
    '14.4': [video_block(78, '狭义相对论',
                         '14-2 迈克耳孙-莫雷实验、14-3 狭义相对论的基本原理 洛伦兹变换式',
                         '28:53', '第 1 次课')],
    '14.5': [
        video_block(79, '相对论的时空观',
                    '14-4 狭义相对论的时空观', '47:41', '第 2 次课'),
        {'type': 'simulation', 'simId': 'relat-lab',
         'title': '相对论时空效应实验室',
         'hint': '拖动滑块改变 β = v/c：上图给出洛伦兹因子 γ(β) 与收缩因子 1/γ 两条曲线，'
                 '竖直虚线标记当前 β 的取值点。观察 β 超过 0.9 后 γ 如何急剧攀升——'
                 '这正是「长度收缩、时间延缓只在接近光速时才显著」的定量图像，'
                 '也解释了民航客机（β≈10⁻⁶）上完全感觉不到相对论效应。'},
    ],
    '14.7': [video_block(80, '狭义相对论的动力学',
                         '14-6 狭义相对论的动力学', '43:41', '第 3 次课')],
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
        'id': 'ch14',
        'title': '相对论',
        'subject': 'modern',
        'chapter': 14,
        'week': 'Week 14',
        'difficulty': '★★★★☆（时空观革新：同时的相对性、长度收缩、时间延缓；'
                      '计算核心是洛伦兹因子 γ 的熟练运用）',
        'source': '马文蔚《物理学》第七版 第十四章（OCR fixed 版转换 + 人工精选作业）',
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
