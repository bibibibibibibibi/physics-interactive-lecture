#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
md2blocks_ch15.py — 马文蔚《物理学》第 15 章 OCR(fixed 版) → 积木 JSON 转换器

输入：大学物理课本ocr工程/vol2/chapters_vol2/15_第十五章_量子物理_fixed.md
输出：data/chapters/ch15.json
另：拷贝全部引用插图到 assets/images/ch15/

与 md2blocks_ch10.py 同管线，本章差异：
  - 全章 15 节（15-1 ~ 15-15），例题 9 道；例标记混乱：15-1 例1 裸行「例1」、
    15-2 例题完全无标记（题面以「设有一半径为…薄圆片」开头）、15-3/15-9 裸行「例」、
    15-6 例1 裸行；解标记：「解（1）」「解 从」「解由于」「解我们知道」「解 把」「解 子弹」「解电子」
  - OCR 结构病害（preprocess 行级修复）：
    ① 「## 15-1黑体辐射…」无空格、「## 15-12半导体」、「## 水 15-14 …」错字、
       「## 15-11 激 光」题内空格、多个小节标题粘连；
    ② 「## 三、pn结」整段重复两遍 → 删第一遍（结尾截断「由于纳」）；
    ③ 15-4 卢瑟福三段+图15-16 整组重复两遍 → 删第一遍（含截断「然而…相遇(图15-18).原」段）；
    ④ 式(15-11)(15-13)(15-44)(15-45) 标签孤儿（array 两行式后挂裸标签）→ 拆式归位；
       式(15-29) 归一化条件、式(15-50) L_z、式(15-55) S_z、15-9 例 p(r) 式、
       径向概率元 p(r)dr 式整式丢失 → 按教材补全；波函数标准条件缺第(2)条「ψ 有限」；
    ⑤ 「## 效应。原子核物理中的α衰变就可以看作」「## 这种方势垒模型。」标题化正文碎片 → 并回正文；
    ⑥ 氦氖激光器节 OCR 全程误作「氮氖/氦氛/氢氖」；1955/1968 行句首句尾残缺乱码、
       激光器发展 (1)~(4) 栏间混排、红宝石能级段(1930)、定态说明段(1285)、
       概率密度段(1222/1224)、880 行波数说明段 → 按教材大意重写；
    ⑦ 「$\\lambda$ l=k 2」乱码 → 正文句 + l=kλ/2 公式；
    ⑧ 六表（表15-1/15-2/15-3/15-5/15-6/15-7）LaTeX tabular → markdown（并清理全空列），
       表题行显式映射加粗；表 15-4 元素周期表为图片未提取 → 正文注明从略；
    ⑨ 页边栏/照片题注删除：视频：地球为什么足够温暖／文档:普朗克…泡利／
       爱因斯坦密立根合影题注／索尔维会议照片题注／巴丁／光伏电池阵／太阳能电话亭／海姆／诺沃肖洛夫
  - 图 15-20（氢能级跃迁与谱线系）/图 15-33（一维方势垒）/图 15-69（Bc-T 曲线）
    OCR 未提取 → 程序化补绘，POST_TEXT_AFTER 挂到对应正文段后
"""
import json, re, shutil, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MD = ROOT / "大学物理课本ocr工程/vol2/chapters_vol2/15_第十五章_量子物理_fixed.md"
FIGDIRS = [MD.parent / "figures", MD.parent / "images"]
OUT = ROOT / "data/chapters/ch15.json"
ASSET = ROOT / "assets/images/ch15"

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
    blk['latex'] = latex = fix_latex(latex, blk.get('label', ''))
    for tok in SUSPECT_TOKENS:
        if tok in latex:
            print('  [可疑公式] %s 含 %s：%s' % (blk.get('label', '（无编号）'), tok, latex[:80]), file=sys.stderr)
    return blk

def fix_latex(latex, label):
    """OCR 损毁公式按教材修补（2026-08-24 公式速查页上线时发现的 3 条）。"""
    if label == '式（15-43）':
        # 氢原子薛定谔方程（球坐标）：OCR 在 array 第二行末尾残留 " \ }" 导致 KaTeX 无法渲染
        return (r'\begin{array}{c} \frac{1}{r^{2}}\frac{\partial}{\partial r}\left(r^{2}\frac{\partial\psi}{\partial r}\right)'
                r' + \frac{1}{r^{2}\sin\theta}\frac{\partial}{\partial\theta}\left(\sin\theta\frac{\partial\psi}{\partial\theta}\right)'
                r' + \frac{1}{r^{2}\sin^{2}\theta}\frac{\partial^{2}\psi}{\partial\varphi^{2}} + \\'
                r' \frac{8\pi^{2}m}{h^{2}}\left(E + \frac{e^{2}}{4\pi\varepsilon_{0}r}\right)\psi = 0 \end{array}')
    if '{\\cos \\}' in latex and 'nu_{0}' in latex:
        # 康普顿效应动量守恒（x 方向）：OCR 把 \cos\theta + 识别成 {\cos \} \theta^{+}
        return r'\frac{h\nu_{0}}{c} = \frac{h\nu}{c}\cos\theta + mv\cos\varphi'
    if 'm_{l}^{2}' in latex and '\\theta \\sin \\theta' in latex:
        # 分离变量角向方程：OCR 把波函数 Θ 误作 \theta、dΘ 误作 dθ
        return (r'\begin{array}{c} \frac{1}{R}\frac{\mathrm{d}}{\mathrm{d}r}\left(r^{2}\frac{\mathrm{d}R}{\mathrm{d}r}\right)'
                r' + \frac{8\pi^{2}mr^{2}}{h^{2}}\left(E + \frac{e^{2}}{4\pi\varepsilon_{0}r}\right) \\'
                r' = \frac{m_{l}^{2}}{\sin^{2}\theta} - \frac{1}{\Theta\sin\theta}\frac{\mathrm{d}}{\mathrm{d}\theta}'
                r'\left(\sin\theta\frac{\mathrm{d}\Theta}{\mathrm{d}\theta}\right) \end{array}')
    return latex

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
    '## 15-1黑体辐射普朗克能量子假设': '## 15-1 黑体辐射 普朗克能量子假设',
    '## 一、黑体黑体辐射': '## 一、黑体　黑体辐射',
    '## 二、斯特藩一玻耳兹曼定律维恩位移定律': '## 二、斯特藩-玻耳兹曼定律　维恩位移定律',
    '## 三、黑体辐射的瑞利一金斯公式经典物理的困难': '## 三、黑体辐射的瑞利-金斯公式　经典物理的困难',
    '## 四、普朗克假设普朗克黑体辐射公式': '## 四、普朗克假设　普朗克黑体辐射公式',
    '## 15-11 激 光': '## 15-11 激光',
    '## 15-12半导体': '## 15-12 半导体',
    '## 15-13超导电性': '## 15-13 超导电性',
    '## 水 15-14 扫描隧穿显微镜': '## 15-14 扫描隧穿显微镜',
    '## 一、电子自旋自旋磁量子数': '## 一、电子自旋　自旋磁量子数',
    '## 一、自发辐射受激辐射': '## 一、自发辐射　受激辐射',
    '## 2. 红宝石激光器 2. 红玉石微元命': '## 2. 红宝石激光器',
    '## 三、pn结': '## 三、pn 结',
    '## 五、简介约瑟夫森效应': '## 五、约瑟夫森效应简介',
    '## 1. 氮氖气体激光器': '## 1. 氦氖气体激光器',
}
TABLE_CAPTIONS = {
    '表15-1几种金属的逸出功': '**表 15-1 几种金属的逸出功**',
    '表15-2 氢原子光谱线系': '**表 15-2 氢原子光谱线系**',
    '表15-3原子壳层和分壳层中最多所能容纳的电子数': '**表 15-3 原子壳层和分壳层中最多所能容纳的电子数**',
    '表15-5原子序数36以前的元素的基态电子组态': '**表 15-5 原子序数 36 以前的元素的基态电子组态**',
    '表15-6 几种超导体材料的临界温度': '**表 15-6 几种超导体材料的临界温度**',
    '表15-7 纳米微粒尺寸与表面原子数的关系': '**表 15-7 纳米微粒尺寸与表面原子数的关系**',
}

def _idx(out, pred):
    return next(i for i, ln in enumerate(out) if pred(ln.strip()))

def preprocess(lines):
    out = list(lines)

    # ⓪ 全局清洗：脚注圈码 / OCR 乱码标记 / 氦氖激光器误识
    out = [ln.replace('\\textcircled{1}', '').replace('\\textcircled{2}', '')
             .replace('\\textregistered', '').replace('\\fallingdotseq', '') for ln in out]
    out = [ln.replace('氮氖', '氦氖').replace('氦氛', '氦氖').replace('氢氖', '氦氖') for ln in out]
    # 光电效应方程中逸出功被误识为黑板粗体 𝕎 → W（brace 内带空格变体一并处理）；
    # \mathbb{0}→0；\mathbb{0}_{\cdot}（实为句号残片）删除；\mathbb{I}（势垒 III 区）→III
    out = [re.sub(r'\\mathbb\s*\{\s*W\s*\}', 'W', ln) for ln in out]
    out = [re.sub(r'\\mathbb\s*\{\s*0\s*\}\s*_\s*\{\s*\\cdot\s*\}', '', ln) for ln in out]
    out = [re.sub(r'\\mathbb\s*\{\s*0\s*\}', '0', ln) for ln in out]
    out = [re.sub(r'\\mathbb\s*\{\s*I\s*\}', 'III', ln) for ln in out]

    # ① 标题/表题修复（长度不变）
    out = [HEADING_FIX.get(ln.strip(), ln) for ln in out]
    out = [TABLE_CAPTIONS.get(ln.strip(), ln) for ln in out]

    # ② LaTeX 表格 → markdown
    out = latex_tables_to_md(out)

    # ③ 整段重复删除（先于一切插入，避免索引漂移）
    # 「三、pn 结」整段两遍：删第一遍（结尾截断于「由于纳」）
    occ = [i for i, ln in enumerate(out) if ln.strip() == '## 三、pn 结']
    if len(occ) >= 2:
        del out[occ[0]:occ[1]]
        print('  [预处理] 删除重复的「三、pn 结」整段（第一遍）', file=sys.stderr)
    # 卢瑟福三段+图 15-16 第二拷贝重复：删第一遍（含截断「然而」段与错置图槽）
    occ = [i for i, ln in enumerate(out) if ln.strip().startswith('卢瑟福经深入思考')]
    if len(occ) >= 2:
        del out[occ[0]:occ[1]]
        print('  [预处理] 删除重复的卢瑟福有核模型三段及图 15-16 第二拷贝', file=sys.stderr)

    # ④ 例题标记补全
    out = [('## 例1' if ln.strip() == '例1' else
            '## 例' if ln.strip() == '例' else ln) for ln in out]
    i = _idx(out, lambda s: s.startswith('设有一半径为'))
    out.insert(i, '## 例')
    print('  [预处理] 15-2 无标记例题补「## 例」标题', file=sys.stderr)

    # ⑤ 公式级修复
    for i, ln in enumerate(out):
        st = ln.strip()
        # 式(15-11)：array 两行式拆开，第二式带标签
        if st.startswith('$$ \\begin{array} { c } { { h { \\nu }'):
            out[i] = ('$$ h \\nu _ { 0 } + m _ { 0 } c ^ { 2 } = h \\nu + m c ^ { 2 } $$\n\n'
                      '$$ m c ^ { 2 } = h ( \\nu _ { 0 } - \\nu ) + m _ { 0 } c ^ { 2 } \\tag{15-11} $$')
        # 式(15-13)：同上
        if st.startswith('$$ \\begin{array} { c } { { \\displaystyle \\left( \\ m v \\right)'):
            out[i] = ('$$ ( m v ) ^ { 2 } = \\left( \\frac { h \\nu _ { 0 } } { c } \\right) ^ { 2 } + '
                      '\\left( \\frac { h \\nu } { c } \\right) ^ { 2 } - '
                      '2 \\frac { h \\nu _ { 0 } } { c } \\frac { h \\nu } { c } \\cos \\theta $$\n\n'
                      '$$ ( m v c ) ^ { 2 } = ( h \\nu _ { 0 } ) ^ { 2 } + ( h \\nu ) ^ { 2 } - '
                      '2 h ^ { 2 } \\nu _ { 0 } \\nu \\cos \\theta \\tag{15-13} $$')
        # 式(15-44)(15-45)：array 两行式拆开各带标签
        if st.startswith('$$ \\begin{array} { c } { { \\displaystyle { \\frac { \\sin ^ { 2 } \\theta } { R }'):
            out[i] = ('$$ \\frac { \\sin ^ { 2 } \\theta } { R } \\frac { \\mathrm { d } } { \\mathrm { d } r } '
                      '\\left( r ^ { 2 } \\frac { \\mathrm { d } R } { \\mathrm { d } r } \\right) + '
                      '\\frac { 8 \\pi ^ { 2 } m } { h ^ { 2 } } r ^ { 2 } \\sin ^ { 2 } \\theta '
                      '\\left( E + \\frac { e ^ { 2 } } { 4 \\pi \\varepsilon _ { 0 } r } \\right) + '
                      '\\frac { 1 } { \\Theta } \\sin \\theta \\frac { \\mathrm { d } } { \\mathrm { d } \\theta } '
                      '\\left( \\sin \\theta \\frac { \\mathrm { d } \\Theta } { \\mathrm { d } \\theta } \\right) '
                      '= m _ { l } ^ { 2 } \\tag{15-44} $$\n\n'
                      '$$ - \\frac { 1 } { \\Phi } \\frac { \\mathrm { d } ^ { 2 } \\Phi } '
                      '{ \\mathrm { d } \\varphi ^ { 2 } } = m _ { l } ^ { 2 } \\tag{15-45} $$')
        # 概率密度定义式（\\phantom 乱码）
        if st.startswith('$$') and '\\phantom' in st:
            out[i] = '$$ \\mid \\varPsi \\mid ^ { 2 } \\mathrm { d } V = \\varPsi \\, \\varPsi ^ { * } \\mathrm { d } V $$'
        # 迈斯纳效应电磁感应式（\\nabla 乱码）
        if st.startswith('$$ \\oint { \\cal E }'):
            out[i] = ('$$ \\oint \\boldsymbol { E } \\cdot \\mathrm { d } \\boldsymbol { l } = '
                      '- \\frac { \\mathrm { d } \\varPhi } { \\mathrm { d } t } = '
                      '- \\frac { \\mathrm { d } ( \\boldsymbol { B } \\cdot \\boldsymbol { S } ) } '
                      '{ \\mathrm { d } t } $$')
        # 谐振腔驻波条件（OCR 乱码行 → 正文句 + 公式）
        if st == '$\\lambda$ l=k 2':
            out[i] = ('光在腔内往返传播时，只有那些在腔内能形成稳定驻波的光才能得到加强。'
                      '形成稳定驻波的条件是：腔长等于半波长的整数倍，即\n\n'
                      '$$ l = k \\frac { \\lambda } { 2 } $$')
        # 式(15-55) 自旋分量式：整式丢失只余孤儿标签 → 按教材补全
        if st == '(15-55)':
            out[i] = '$$ S _ { z } = m _ { s } \\frac { h } { 2 \\pi } , \\quad m _ { s } = \\pm \\frac { 1 } { 2 } \\tag{15-55} $$'
    # 孤儿标签行删除（式已归位）
    out = [ln for ln in out if ln.strip() not in ('(15-11)', '(15-13)', '(15-44)', '(15-45)')]

    # 式(15-29) 归一化条件整式丢失 → 补
    i = _idx(out, lambda s: s.startswith('由于粒子要么出现在空间的这个区域'))
    out[i + 1:i + 1] = ['', '$$ \\int _ { V } \\mid \\varPsi \\mid ^ { 2 } \\mathrm { d } V = 1 \\tag{15-29} $$', '']
    # 式(15-50) L_z 整式丢失 → 补
    i = _idx(out, lambda s: s.startswith('求解氢原子波函数的角函数部分方程'))
    out[i + 1:i + 1] = ['', '$$ L _ { z } = m _ { l } \\frac { h } { 2 \\pi } , \\quad '
                        'm _ { l } = 0 , \\pm 1 , \\pm 2 , \\cdots , \\pm l \\tag{15-50} $$', '']
    # 15-9 例：p(r) 式丢失 → 补
    i = _idx(out, lambda s: s.startswith('解 把题目所给的函数'))
    out[i + 1:i + 1] = ['', '$$ p ( r ) = \\mid R \\mid ^ { 2 } r ^ { 2 } = '
                        '\\frac { r ^ { 4 } } { 2 4 a _ { 0 } ^ { 5 } } \\mathrm { e } ^ { - r / a _ { 0 } } $$', '']
    # 径向概率元 p(r)dr 式丢失 → 补
    i = _idx(out, lambda s: s.startswith('那么，若令径向概率密度为'))
    out[i + 1:i + 1] = ['', '$$ p ( r ) \\mathrm { d } r = \\mid R \\mid ^ { 2 } r ^ { 2 } \\mathrm { d } r '
                        '\\int _ { 0 } ^ { \\pi } \\mid \\Theta \\mid ^ { 2 } \\sin \\theta \\mathrm { d } \\theta '
                        '\\int _ { 0 } ^ { 2 \\pi } \\mid \\Phi \\mid ^ { 2 } \\mathrm { d } \\varphi $$', '']
    # 波函数标准条件：缺第 (2) 条「ψ 是有限的」→ 补；(3) 条公式乱码 → 重写
    i = _idx(out, lambda s: s.startswith('(3)') and '应连续' in s)
    out[i] = ('(2) $\\psi$ 应是有限的；\n\n'
              '(3) $\\psi$ 以及 $\\frac{\\partial\\psi}{\\partial x}$、$\\frac{\\partial\\psi}{\\partial y}$、'
              '$\\frac{\\partial\\psi}{\\partial z}$ 应连续。')

    # ⑥ 正文级重写（OCR 栏间混排/乱码，按教材大意整理）
    REWRITES = [
        ('式中 式中',
         '式中 $\\sigma$ 为氢原子由高能级 $E_{i}$ 跃迁到低能级 $E_{f}$ 时，原子所辐射单色光的波数。'
         '式(15-23)中 $me^4/(8\\varepsilon_0^2 h^3 c) = 1.097373 \\times 10^7 \\mathrm{m^{-1}}$，'
         '这个数值与式(15-15)中的里德伯常量 $R$ 十分接近。于是，由式(15-23)可得出氢原子的线光谱各谱线系：'
         '$n_{f}=1, n_{i}=2,3,4,\\cdots$ 为莱曼系；$n_{f}=2, n_{i}=3,4,5,\\cdots$ 为巴耳末系；'
         '$n_{f}=3, n_{i}=4,5,6,\\cdots$ 为帕邢系……这些由氢原子玻尔理论得出的谱线系与实验得出的谱线系'
         '符合得很好。图15-20是氢原子能级跃迁与谱线系之间的关系，这与图15-14何其相似。'
         '（本段 OCR 栏间混排，按教材整理）'),
        ('怎样说明上述实验结果呢？设汞原子的基态能量为',
         '怎样说明上述实验结果呢？设汞原子的基态能量为 $E_1$，第一激发态能量为 $E_2$。'
         '当动能为 $E_k$ 的电子和汞原子相碰撞时，若电子的动能小于汞原子第一激发态能量与基态能量之差，'
         '即 $E_k < E_2 - E_1$，则电子不能使汞原子激发，电子的动能没有损失，电子与汞原子之间的碰撞为弹性碰撞，'
         '在这种情况下，板极电流 $I_p$ 将随加速电压 $U_0$ 而增加。当电子的动能等于或大于汞原子第一激发态能量'
         '与基态能量之差时，即 $E_k \\geq E_2 - E_1$ 时，汞原子可从电子那里得到 $E_2 - E_1$ 的能量，'
         '从而由基态跃迁到激发态，这时电子与原子之间的碰撞为非弹性碰撞。在这种情况下，由于电子把其动能中的'
         '全部或大部分传递给了汞原子，电子的动能急剧减少，故板极电流 $I_p$ 亦急剧降低，'
         '这就是图15-22中出现第一个波谷的原因。图中出现的第二个波谷，是因为电子连续与两个汞原子发生'
         '非弹性碰撞，使两个汞原子由基态跃迁到激发态，电子几乎把全部动能传递给汞原子，'
         '板极电流再次急剧降低，依此类推。（本段 OCR 栏间混排，按教材整理）'),
        ('式中 $\\psi ^ { * }$ 是',
         '式中 $\\varPsi^{*}$ 是 $\\varPsi$ 的共轭复数。$\\mid\\varPsi\\mid^2$ 为粒子出现在某点附近'
         '单位体积元中的概率，称为概率密度，因此，德布罗意波也叫做概率波。如果在空间某处 '
         '$\\mid\\varPsi\\mid^2$ 的值越大，那么粒子出现在该处的概率也越大；$\\mid\\varPsi\\mid^2$ '
         '的值越小，则粒子出现在该处的概率就越小。然而，无论 $\\mid\\varPsi\\mid^2$ 如何小，只要它不等于零，'
         '粒子就总有可能出现在该处。波函数的统计意义是玻恩于1926年提出来的，他与德国物理学家博特'
         '(W.Bothe,1891—1957)因为说明了波函数的统计意义，而共获1954年诺贝尔物理学奖。'
         '（本段 OCR 符号乱码，按教材整理）'),
        ('只是x的函数，而与时间无关',
         '显然，由于 $\\psi(x)$ 只是 $x$ 的函数而与时间无关，因此式(15-34)称为在势场中一维运动粒子的'
         '定态薛定谔方程。此方程之所以被称为定态，不仅是因为粒子在势场中的势能只是坐标的函数、与时间无关，'
         '而且系统的能量也是一个与时间无关的量，概率密度 $\\mid\\psi\\mid^2$ 亦不随时间而改变，'
         '这是定态所具有的特性。下面即将讲述的粒子在无限深势阱中的运动、电子在原子内的运动等，'
         '即可视为定态下的运动。（本段 OCR 栏间混排，按教材整理）'),
        ('然而，量子力学的答案却与此不同',
         '然而，量子力学的答案却与此不同。我们略去具体的求解过程，直接给出各区域内波函数于图15-34中。'
         '它表明，即使粒子在 $E < E_{p0}$ 的情况下，粒子在垒区（$0 \\leq x \\leq a$）的波函数，'
         '甚至在垒后（$x > a$）区域的波函数，也都不为零。这就是说，粒子有一定的概率处于势垒内，'
         '甚至还有一定的概率能穿透（注意，不是越过）势垒而进入 $x > a$ 的区域。粒子的能量虽不足以超越势垒，'
         '但在势垒中似乎有一个"隧道"，能使少量粒子穿过而进入 $x > a$ 的区域。'
         '所以，人们就形象地称之为隧道效应。原子核物理中的 $\\alpha$ 衰变就可以看作这种方势垒模型。'
         '（本段 OCR 栏间混排并夹有标题化碎片，按教材整理）'),
        ('红宝石是在人工制造的刚玉',
         '红宝石是在人工制造的刚玉（$\\mathrm{Al_2O_3}$）中，掺入少量的铬离子（$\\mathrm{Cr^{3+}}$）'
         '而构成的晶体。（OCR 句首乱码，按教材整理）'),
        ('石中，起发光作用的是铬离子',
         '在红宝石中，起发光作用的是铬离子。当红宝石受到强光照射时，铬离子被激励，处于基态 $E_1$ 的'
         '大量铬离子吸收光能而跃迁到激发态 $E_3$（图15-51）。被激发的铬离子在能级 $E_3$ 上停留时间很短，'
         '只有约 $10^{-8}$ s，它很快地以碰撞等无辐射跃迁的方式转移到亚稳态 $E_2$，'
         '这种跃迁放出的能量只使红宝石发热。铬离子在亚稳态 $E_2$ 上停留时间较长，约有 $10^{-3}$ s，'
         '因而不立即以自发辐射的方式返回基态；在外界强光的不断激励下，亚稳态 $E_2$ 上的粒子数不断积累，'
         '致使亚稳态 $E_2$ 上的粒子数 $N_2$ 大于基态的粒子数 $N_1$，即 $N_2 > N_1$，'
         '从而在亚稳态 $E_2$ 和基态 $E_1$ 之间形成了粒子数反转，由此可达到光放大的目的。'
         '（本段 OCR 栏间混排，按教材整理）'),
        ('根毛细管作为放电管',
         '图15-53是氦氖激光管的示意图，它用一根毛细管作为放电管。制造时先抽去管内空气，'
         '然后按（5~10）:1 的比例充入氦、氖混合气体，直至总压强为 $2.66 \\times 10^2 \\sim 3.99 \\times 10^2$ Pa。'
         '管的两端面为反射镜，组成光学谐振腔。激励是气体放电，所成的激光通过部分透光反射镜输出。'
         '这种激光器发出的激光波长为 632.8 nm。（本段 OCR 句首缺失，按教材重写）'),
        ('特的电压时',
         '当放电管两端加上足够的电压时，产生气体放电，电子在电场的作用下加速运动，与氦原子发生碰撞，'
         '使氦原子激发到两个亚稳态上。这些处于亚稳态的氦原子又与处在基态的氖原子发生碰撞，'
         '并使氖原子激发到能级 1 和 2 上。由于处于能级 3 上的氖原子数极少，这样在能级 1、2 和能级 3 之间'
         '就形成了粒子数的反转分布。当受激辐射引起氖原子在能级 1 和能级 3 之间跃迁时，'
         '即发射波长为 632.8 nm 的红色激光。能级 2、3 间和其他能级间的跃迁所产生的辐射为红外线，'
         '采取一定的措施可以把它遏止掉。（本段 OCR 句首缺失、句尾乱码，按教材整理）'),
        ('红宝石激光器发出的是脉冲激光',
         '红宝石激光器发出的是脉冲激光，它的波长为 694.3 nm。棒长 10 cm、直径 1 cm 的红宝石激光器，'
         '每次脉冲输出的能量为 10 J，脉冲持续的时间为 1 ms，平均功率为 10 kW。（OCR 句尾重复，已删）'),
        ('在以氦氖气体激光器为代表的',
         '在以氦氖气体激光器为代表的可连续输出激光的气体激光器和以红宝石激光器为代表的脉冲输出激光的'
         '固体激光器问世以后，各种类型的激光器接连不断地被发明出来。其主要方面是：'
         '（以下四条 OCR 栏间混排，按教材整理）'),
        ('(1)激光的波长范围扩展了',
         '(1) 激光的波长范围扩展了。1997年发明的自由电子激光器，使激光的波长可从远红外延伸到紫外范围。'),
        ('激光器的连续功率已达10kW',
         '(2) 激光的功率大大提高。如 $\\mathrm{CO_2}$ 激光器的连续功率已达 10 kW，'
         '脉冲的瞬时功率可达 $10^{14}$ W。'),
        ('(3) 激光脉冲持续时间可达飞秒',
         '(3) 激光脉冲持续时间可达飞秒（fs）量级（$1 \\mathrm{fs} = 10^{-15}$ s）。'
         '飞秒激光器在时间与空间上的分辨率远超其他类型的激光器，它能在原子层面上捕捉电子（空间分辨率），'
         '还能捕捉到高速运动物体的影像，比如抓拍到光的飞行踪迹（时间分辨率），'
         '这在科学研究方面具有十分重要的意义和作用。'),
        ('(4)激光器已能实现小型化',
         '(4) 激光器已能实现小型化。由于半导体激光器的发明，目前单元激光器的长度尺寸可以小到 '
         '$10^{-6}$ m 的数量级。波长覆盖范围宽、连续功率和瞬时功率大、尺寸小的激光器的出现，'
         '使激光的应用领域十分广泛。'),
        ('上式叫做归一化条件满足式',
         '上式叫做归一化条件。满足式(15-29)的波函数，叫做归一化波函数。'),
        ('（周期表见上图）',
         '（教材此处为元素周期表，系图片版未提取，从略）'),
    ]
    for i, ln in enumerate(out):
        st = ln.strip()
        for old, new in REWRITES:
            if st.startswith(old):
                out[i] = new
                break

    # ⑦ 标题化正文碎片/夹断题注/页边栏删除（行级）
    DROP_PREFIX = (
        '## 效应。原子核物理中的', '## 这种方势垒模型。',
        '视频：地球为什么足够温暖',
        '巴丁是两次获得诺贝尔物理学奖的人',
        '建筑物外墙上的光伏电池阵', '太阳能电话亭',
        '20世纪20年代末，爱因斯坦应密立根之邀',
        '1927年10月24—27日',
        '(a)散射$\\alpha$粒子相对数与散射角之间的关系',
        '(b) $\\alpha$粒子流在原子核附近散射的示意图',
        '图15-34 从左方射入的粒子',
        '图 15-38 球坐标系中体积元',
        '图 15-33 一维方势垒',
        '图15-20 氢原子的能级跃迁与谱线系',
        '图 15-69 临界磁场的磁感强度与温度的关系',
    )
    DROP_EXACT = {'海姆', '诺沃肖洛夫', '图 15-16', '(a) 电子', '(b) 光'}
    keep = []
    for ln in out:
        st = ln.strip()
        if st in DROP_EXACT or any(st.startswith(p) for p in DROP_PREFIX):
            print('  [预处理] 删除页边栏/碎片行：%s' % st[:26], file=sys.stderr)
            continue
        if re.match(r'^文档[:：]\s*(普朗克|康普顿|卢瑟福|玻尔|德布罗意|海森伯|薛定谔|泡利)\s*$', st):
            print('  [预处理] 删除页边栏：%s' % st[:20], file=sys.stderr)
            continue
        if st.startswith('波函数') and '区域的波函数)' in st:   # 图 15-34 题注后半截
            continue
        if st.startswith('“。”为空穴'):                        # 图 15-66 题注尾巴
            continue
        keep.append(ln)
    out = keep

    # 展开预处理中插入的多行字符串
    flat = []
    for ln in out:
        flat.extend(ln.split('\n'))
    return flat

# 例题内孤儿段：子图标记 + 独立题注行
EXAMPLE_DROP_RES = [r'^\([a-z0-9]\)$', r'^图\s*15-\d+']

def _ex_img(name, cap, w='60%'):
    return ['<img src="assets/images/ch15/%s" style="max-width:%s">' % (name, w),
            '<div class="figcap">%s</div>' % cap]

EXAMPLE_IMG_PREPEND = {}
EXAMPLE_IMG_CAPTION = {}
EXAMPLE_IMG_DROP = set()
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
                    out.append('<img src="assets/images/ch15/%s" style="max-width:60%%">' % name)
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
    cur_section = '15.0'
    pending_table_caption = None

    def flush_para(buf):
        nonlocal pending_table_caption
        if not buf:
            return
        text = ' '.join(x.strip() for x in buf if x.strip())
        if not text:
            return
        mb = re.match(r'^\*\*(表\s*15-\d+[^*]*)\*\*$', text)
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
        msec = re.match(r'^##\s+(\*?)15-(\d+)[\s　]*(\S.*)$', st)
        if msec:
            star, snum, stitle = msec.group(1), msec.group(2), msec.group(3).strip()
            cur_section = '15.' + snum
            blocks.append({'type': 'section', 'number': cur_section,
                           'title': ('＊' if star else '') + stitle})
            i += 1
            continue

        if st.startswith('## '):
            h = st[3:].strip()
            if h.startswith('第十五章'):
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
                           'src': 'assets/images/ch15/%s' % name,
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
    'pages_300_350_047d95e04ec8154482442cd0c7a4587d060267fe4512d0c8690bc29ee5644e1d.png':
        '图 15-1 空腔壁上的小孔可作为黑体',
    'pages_300_350_a6db26b98c219186dfc165e0e13e3b8adf196dd2421820ee20c3474194debfb2.png':
        '图 15-2(a) 单色辐出度按波长的分布曲线',
    'pages_300_350_0cdedc26696c656e1a093418ced79e69aefcab0e477a2703571bcd1240e5d383.png':
        '图 15-2(b) 单色辐出度按频率的分布曲线',
    'pages_300_350_5871c4d257f4f1ab8b5d9a1992461821c4499ac80f429cd8285da7fa60bd175a.png':
        '图 15-3 黑体辐射的辐出度分布实验曲线与瑞利-金斯公式的比较',
    'pages_300_350_a0eee0fd02a11fc0cc1a1627e2c789b6c93d88454355f0929422f2668d9c78de.png':
        '图 15-4 按照普朗克假设，一维谐振子的能量只能取分立值',
    'pages_300_350_f3931954e04b9717757d1213d92725a088a6af6cebe332157013d542c9a8fc77.png':
        '图 15-5 黑体辐射频谱分布的实验值与普朗克公式的理论曲线比较（圆点为实验值）',
    'pages_300_350_5ed7ae36766d2220ee887b4523bb4fa80a1c882db1022a5392c764d720430c03.png':
        '图 15-6 光电效应实验装置示意图',
    'pages_300_350_100237636540a8a7631f000dacc46095fb24bb414f5d88c6d77ee48309f52a77.png':
        '图 15-7 遏止电势差 U₀ 和入射光频率的关系',
    'pages_300_350_01a51cc7dc0a67db51ab7ca28074fabd743895b19c4e7a0456bb5c6b04d7c2e9.png':
        '图 15-8 密立根研究金属钠的遏止电势差和入射光频率关系的实验结果',
    'pages_300_350_e3bb7467249487fc22d522d3eb391fc65fcd7c988aca6df4da8cc7f892e83658.png':
        '图 15-9 光控继电器示意图',
    'pages_300_350_728735abf0ee692700de24837a42f9c2ba7e2672a8ee2beae976a85775c4335c.png':
        '图 15-10 光电倍增管',
    'pages_300_350_9c54b51889aac959c37259d2c2b23bbb1f5f05ed7fc67a6fb43b562f518948e5.png':
        '图 15-11 康普顿散射实验装置示意图',
    'pages_300_350_d4840adb2d45b05a7da7cd4f18886b0e6276a5a3729756e9f079b9bad6774458.png':
        '图 15-12 康普顿的 X 射线散射实验结果',
    'pages_300_350_0881d628fe4364f4628cc1e9c4956ab4d98c7c097fe0bac894cc90bf8f5f34a5.png':
        '图 15-13 光子与束缚较弱的电子的碰撞及动量变化（之一）',
    'pages_300_350_b75173c28f399c2425189b00bdb1f76deed4c65d1acead49f584b266f657ed73.png':
        '图 15-13 光子与束缚较弱的电子的碰撞及动量变化（之二）',
    'pages_300_350_8a5c1a6b0f713788221002d70400be8f145e8ab56cad097e3e79717e5386b85a.png':
        '图 15-13 光子与束缚较弱的电子的碰撞及动量变化（之三）',
    'pages_300_350_f99428ea52ceb6de7460a6b78f0e0cb0d5ac1c4d8432d618f361a9bbfdbe0e0e.png':
        '图 15-13 光子与束缚较弱的电子的碰撞及动量变化（之四）',
    'pages_300_350_51b05e518d094e686b68e95d082101a740d90677d830bffe8e0d96a40f80fcc0.png':
        '图 15-13 光子与束缚较弱的电子的碰撞及动量变化（之五）',
    'pages_300_350_0f0753aba5265d309764c09119ea61613c08e979ae0f2721dfc710caec2cf78d.png':
        '图 15-14 氢原子光谱的巴耳末系',
    'pages_300_350_0f910968b91964fc71b772c458e014b0f0691d74175fef45f048bea38ef64d34.png':
        '图 15-15 α 粒子散射实验装置示意图',
    'pages_300_350_5608a1fac3f96b2139733da7946d83899a3e13317300e473db90c71e3c6dcc03.png':
        '图 15-16(b) α 粒子流在原子核附近的散射示意图',
    'pages_350_400_4048dcf3d0fd5eda3079890cc646e5b333aefba0cffcba657630a61ab542d5c2.png':
        '图 15-17 氢原子',
    'pages_350_400_0ae370b1ef438b60262d7930358d42f0f92eb3a54fcb7ff9bd7ea212f690da65.png':
        '图 15-18 按经典理论氢原子结构是不稳定的',
    'pages_350_400_94dd0bc90376a0391910c984ab7322fd31c5730e1bce4ef873fbbf43c64dd01f.png':
        '图 15-19 氢原子电子轨道的尺寸',
    'pages_350_400_688d5a3b4544fd718f77ab473e85fafd281a474e3a9609d600a29128fee2828d.png':
        '图 15-21 弗兰克-赫兹实验装置示意图',
    'pages_350_400_ac34a585394818426e6274034eb87fbebeeed725dcb274f34a26e233c008f26b.png':
        '图 15-22 弗兰克-赫兹实验的板极电流与加速电压之间的关系',
    'pages_350_400_60980f8102ef494d82dd5d4b45da11081afbfcacf8828fa5f6c1acae9c4e73c8.png':
        '图 15-23 形成驻波的条件（之一）',
    'pages_350_400_e8f08f4286378f84948c4e66238730d2dc851f8f1ecc9416c15ae2e295894a1e.png':
        '图 15-23 形成驻波的条件（之二）',
    'pages_350_400_dd8cb2fa0e2ec6af1c140b2d35d038cf393bcec0ef9d7be9f8d31091eb2ce98d.png':
        '图 15-24 周长是波长的四倍时的驻波图样',
    'pages_350_400_b99eb7d8c6bd6dfdfef8a07d3d8b0b5e09071faeac7360a45a66b142122fe495.png':
        '图 15-25 戴维森-革末实验示意图',
    'pages_350_400_cdd10fd45cd41cca7b123039e60016471562d960ce7e72f23541e1d00d49c119.png':
        '图 15-26 在散射角 θ = 50°、加速电压 54 V 时电子流的强度分布',
    'pages_350_400_73a2b8e30a2d62203fe9fb5c267936f9283bf6f86b45311cf85ba908d9ece145.png':
        '图 15-27 两相邻晶面电子束反射射线的干涉',
    'pages_350_400_6055356c00c4733f975ee32c851a3105fdcab23c6335259e9057571837772f23.png':
        '图 15-28(a) 电子束透过多晶铝箔的衍射图样',
    'pages_350_400_9223beba00aa17ecbc9aeda32ddc7e0b30e9d7ea1b98efe0145c1d2b0f5d5545.png':
        '图 15-28(b) 电子束透过多晶铝箔的衍射图样',
    'pages_350_400_80733d69b833531a859da29e269a01a4e6b43b6708609a32b6fb78cc6604c7cb.png':
        '图 15-29 电子通过双缝衍射图样与光通过双缝衍射图样的比较',
    'pages_350_400_32da41f27a17c672a0db683b736c3e18434f0449d9e5db9687065835c5904680.png':
        '图 15-30 用电子衍射说明不确定关系',
    'pages_350_400_4d7a60138b06f91656dc518178f38950fd3f0e8aa25bedbce0266d2f6d39b87d.png':
        '图 15-31 一维无限深方势阱',
    'pages_350_400_92a5c6d4c4b21ccccaa85a053497ea48357858db647a31b220a0f6c3287a6845.png':
        '图 15-32 在一维无限深方势阱中，粒子的能级、波函数和概率密度（之一）',
    'pages_350_400_835e0040a14632128bb645a517f3bdfaaefe99b37a47bc0bd37a7baa8bdb9019.png':
        '图 15-32 在一维无限深方势阱中，粒子的能级、波函数和概率密度（之二）',
    'pages_350_400_32419152869d7af71babd2efb410b1b2c07415917365848b7d2417b9ad5ac350.png':
        '图 15-32 在一维无限深方势阱中，粒子的能级、波函数和概率密度（之三）',
    'pages_350_400_e7304a941592ba9805e93d6a1fed71e55fb905a2885b2dac730ae553974a61b4.png':
        '图 15-34 从左方射入的粒子在各区域内的波函数',
    'pages_350_400_7373e5630158ca1c9829fd1bd29834130a25c9ae54349170a8fcf8d8f5fd6ab8.png':
        '图 15-35 球坐标与直角坐标',
    'pages_350_400_f0fb78610c1132a56b28a79d2229cdefebbb3bc04d5fec844e13883e4294bff6.png':
        '图 15-36 空间量子化',
    'pages_350_400_a43fe421bf7937151080c81176b2bd9088c358671294938be07ea57167e8b830.png':
        '图 15-37 钙原子光谱线分裂的正常塞曼效应',
    'pages_350_400_50a82f1c4eb17a11abd66e0299b134e4782277111bfc1dbe8db964e51f59376d.png':
        '图 15-38 球坐标系中的体积元（之一）',
    'pages_350_400_09ba722d39459b9ca39dfc74d85e4732749ce93595a13d5a331ef543a0dc10f6.png':
        '图 15-38 球坐标系中的体积元（之二）',
    'pages_350_400_506f4070cd4adfab73db422d32930748f0b742b0c08d3972d095109aa9c4793b.png':
        '图 15-38 球坐标系中的体积元（之三）',
    'pages_350_400_365d08df9b2145527b3c488dced88c2c8d8b58cff3077baf06936e20667a655a.png':
        '图 15-39 基态氢原子内电子径向分布的概率密度（之一）',
    'pages_350_400_1ba2bbbd5926dc55c7159102dd3fd6c04038a49fab93fb7b65ba8684fd0af7bb.png':
        '图 15-39 基态氢原子内电子径向分布的概率密度（之二）',
    'pages_350_400_8244e0b6c513b3c069f434a2d4bd84246cd5c97a696e6d1ecd1e7884ceb5917b.png':
        '图 15-40 氢原子基态时电子分布与玻尔理论结果的比较',
    'pages_350_400_5733d4f5d7a48240fcfb83316c50070f9c307c363324bece53be62d20f951b09.png':
        '图 15-41 电子自旋角动量 S 及其在 z 轴上的分量都是量子化的',
    'pages_350_400_80f6945e8c063b1cca705ed261db99c4b217f31829209da5bbc65f3ed2271ee9.png':
        '图 15-42 施特恩-格拉赫实验装置简图',
    'pages_350_400_539d160a5c59928b51fa9615ed1512c3f64bfc3d31d3ed3cc251c9f82c545804.png':
        '图 15-43 多电子原子结构的示意图',
    'pages_350_400_eeafa3f1ccfb6d64f626988dc0dbdf3c7c18ba9f46afad81f76700a30c07c091.png':
        '图 15-44 原子量子态的次序图',
    'pages_350_400_441e51df24391b92f6ea97096a6c2e628d99fc62867686a9d854d1a465b48080.png':
        '图 15-45 自发辐射（之一）',
    'pages_350_400_e44db26a16c36b8e3cd9c0ffa3db6a0307e6c2d8a770767fa22677ca751de9a6.png':
        '图 15-45 自发辐射（之二）',
    'pages_350_400_12e0a5facb52b9a225d0c5ff2503807e89c929438c71a68fa8cbe2648c628561.png':
        '图 15-46 光吸收（之一）',
    'pages_350_400_d19cb4bd83f06bf2032cc243ccf0bb1f90edef648127b57f0667739896b1c964.png':
        '图 15-46 光吸收（之二）',
    'pages_350_400_dfdcdd7f5f777324cde43df2143eca416ca12535c9b763e5f3ef8c065c39ab0f.png':
        '图 15-47 受激辐射（之一）',
    'pages_350_400_7d1c3c1d91430125b8ecf200254d6f6b301778223a872d06f7ebfc7d1a084d4c.png':
        '图 15-47 受激辐射（之二）',
    'pages_350_400_a0a470988057c7d4c65d459541faca689e26873e20886a6f92bcbc6ba9e27ea4.png':
        '图 15-48 受激辐射的光放大示意图',
    'pages_350_400_b1d1ad7f9f837488a12db6ce13332ae69bcda7566511c8b6d1051a1c08923135.png':
        '图 15-49 粒子数的正常分布',
    'pages_350_400_3dfbb473be7d862622bff1ab2784b9865404f71c826ea8d92e40b2b5999b1d88.png':
        '图 15-50 粒子数的反转分布',
    'pages_350_400_d1d2aa10b1cdce2e2243f98379596af03ff369966dd4dc66f767d00f0fa50b48.png':
        '图 15-51 红宝石中铬离子能级示意图',
    'pages_350_400_1638ced991ea20d9ac8b5449cd0aa2dd749080506369b0b0e3188651cd065f4d.png':
        '图 15-52 光学谐振腔示意图',
    'pages_350_400_9b5dc805f9a64ab570659926058c4299a78eda9b20b6e73381640aaadb9d54e2.png':
        '图 15-53 氦氖激光管',
    'pages_350_400_39f08ee3717be50369c2375558c93c16a9bd3cc7f847bf7ce7131ef24d5b730c.png':
        '图 15-54 氦和氖的原子能级示意图',
    'pages_350_400_83cf686c6019d0b93b416d59bb7005c60e17a8bc3844477fbe57c93ed0192274.png':
        '图 15-55 红宝石激光器示意图',
    'pages_350_400_7bbf18da02a478e61cfb9a65b68169b39f95f7ec2538713018eda73acee907d7.png':
        '图 15-56 完全分离的两个氢原子能级',
    'pages_350_400_d0d9ee94054fe30c7afc66d8eb599155f232c3e56fcab75653e4317ff301e4e3.png':
        '图 15-57(a) 原子结合成晶体时价电子能级的分裂',
    'pages_350_400_0e4fdaaeba85421caf5f38d92eee5ea5b77b2f2a89ceddadb91532bcd5922092.png':
        '图 15-57(b) 原子结合成晶体时价电子能级的分裂',
    'pages_350_400_092bb0923822a86268852f7f92120394f7dc944a4320b212bd94c0f992bb9521.png':
        '图 15-57(c) 原子结合成晶体时价电子能级的分裂',
    'pages_350_400_68305c61749df4761fbda832769fd84767a23e3f50ac29678f70fedf7d8060db.png':
        '图 15-58 晶体能带结构的示意图',
    'pages_350_400_14ff3039f05d3ca11975a0f16efdd52718f1b8c8db7611ec12902d07f6beb29d.png':
        '图 15-59 本征半导体（之一）',
    'pages_350_400_d99632b59c5bad8038741a07fa80fa1a411511a81559e4d82c63fda46f655d71.png':
        '图 15-59 本征半导体（之二）',
    'pages_350_400_4030f516626f43a20a8f702b10d497237aef888631201bf2bac5862fa8a3ff15.png':
        '图 15-60 电子被激发，晶体中出现空穴',
    'pages_350_400_fdf2a37d2fcbf2ae1138039870a5d257e3483dc66375854da4c949a936a5005b.png':
        '图 15-61 五价原子砷掺入四价硅中',
    'pages_350_400_c1dc7f6508297e4a96976108b57aa1ad78909550cf6849e046da096a479e3866.png':
        '图 15-62 多余的价电子环绕 As 离子运动',
    'pages_350_400_196401614a55fe3645bdce420d380dc155cd172f0585ee312f0d702cae3bbd4b.png':
        '图 15-63 三价原子硼掺入四价锗中',
    'pages_350_400_062f2800bb5f9936d9923550a1c129117494a929e1aa48c4ec9b5cc069a1e6af.png':
        '图 15-64 受主能级',
    'pages_400_449_fdb242bf7b37c7f791dae9ccfd4edfb41e97fcee2ae82b832de22ec9aae37a72.png':
        '图 15-65 pn 结的伏安特性曲线',
    'pages_400_449_5f2bd478f2aadd309d05ad652c099d76ade6572c400bb516922e2203e2590d6d.png':
        '图 15-66(a) pn 结的形成：载流子扩散',
    'pages_400_449_08767b80cf65db2fced71f9dab56de1946b2dd97302393cc155dfe18e95ba861.png':
        '图 15-66(b) pn 结的形成：偶电层',
    'pages_400_449_0dce310790b459509a6361f7173d22e48e49be3489058df640db09bf4a71dac7.png':
        '图 15-66(c) pn 结的形成：电势分布',
    'pages_400_449_85a50fcff89070cf94450822918576886728cabae3a838c68bc43469cc5e0f48.png':
        '图 15-67 光生伏打效应',
    'pages_400_449_a5bcee09134546e5dbdfc081ad15d820de67544a8ca6739b73735a9ba27d02a9.png':
        '图 15-68 在 4.20 K 附近汞的电阻突降为零',
    'pages_400_449_f557f101e178dd3260d57f2c974b0eeda8fb672002fbca1f00a67f825ea91744.png':
        '图 15-70 T < Tc 时超导体内磁场为零（之一）',
    'pages_400_449_437cdf0a18b2be44b9fbd4d6236fb34260cc0eab7ba2a54f18bcbf1184309b07.png':
        '图 15-70 T < Tc 时超导体内磁场为零（之二）',
    'pages_400_449_a2c6080e38a234875420f80e6eddcf1ce82117ef844395b53c7ca8aa4a86ba4d.png':
        '图 15-70 T < Tc 时超导体内磁场为零（之三）',
    'pages_400_449_381fa717dd58a479ebd29c052aeac550f0346cfc4cb83b5392aef84b3aa4b31d.png':
        '图 15-70 T < Tc 时超导体内磁场为零（之四）',
    'pages_400_449_11e393c45817553c61da5f099a6d8b788a2532737ecc461fcd8cb6de797ef0f7.png':
        '图 15-71 超导体小球的抗磁性',
    'pages_400_449_7e578b6753174a1283f50f5921311c71c0de82fd72b9871ce3e518b5c2270219.png':
        '图 15-72 晶体局部区域的畸变',
    'pages_400_449_dea13bd7d944c0fd18bafdaa8f32e4399411594ffb43b4ae22862552241350de.png':
        '图 15-73 隧道效应',
    'pages_400_449_41a3764404162d097f39042285f433a9955682bbbe6eab1a972fbe2ce77b6b91.png':
        '图 15-74 硅表面原子的排列情况',
    'pages_400_449_318ae94f5ec36762e8f49abb6e0931e65046b0b553e031bdaccc2fdef50e61a7.png':
        '图 15-75 恒高模式',
    'pages_400_449_cc26d92186b52f78d53040e2aa52737fe57f655368b49f2d23efa79b7cc50e13.png':
        '图 15-76 恒流模式',
    'pages_400_449_cc2a10758f44a3468483c1b5ef43ae200e97677fc9489d494bdd272dcb21ed2f.png':
        '图 15-77 STM 工作系统框图',
    'pages_400_449_6a9e8fd68e69b9c3415b0301b12b77fe71fb7be784dcf5569cc10ab5a40bc8d4.png':
        '图 15-78 原子的移动',
    'pages_400_449_efc0b01ebab27b25e9d91ccf2bebbc8c15614bd9e3184c6bb8a142fe7e3a45ab.png':
        '图 15-79 量子围栏中的二维电子驻波',
    'pages_400_449_65009626ab531fa60f75668c3ea20bd8001f55a99d408d726ce201beef75905d.png':
        '图 15-80 AFM 探测部分结构示意图',
    'pages_400_449_4cf1ea92d58c7d2acc835646ce730c0a633662f26c4b1cc47ea572f82d9d6f6c.png':
        '图 15-81 探头与样品表面原子之间的作用力',
    'pages_400_449_9aa3ec2653c17c14b55b758a36bad75ed45556875432f338ffb882aec00229bf.png':
        '图 15-82 PSTM 的原理图',
    'pages_400_449_b565621764df3c5b170b34f0ebc4599b94345dc025f1b4c3d8673fcd84b60c4c.png':
        '图 15-83 晶粒结构示意图',
    'pages_400_449_d2c1c16cdf5974f8af2b13922d24df5e04b2a22522f42f1aeb047d6f59a2f7ed.png':
        '图 15-84 量子尺寸效应',
    'pages_400_449_22f04241dc7ef10d07eca04a8efef4476496efa5c41d3354f5bd2fb848f6c59f.png':
        '图 15-85 碳纳米管',
    'pages_400_449_70eae75dc128e48657d674a74721bc535f28ad385e44068ead8a23c78bd63c9e.png':
        '图 15-86 石墨烯的二维结构（之一）',
    'pages_400_449_0844334a22e3b73a3b68fbe067f9035fe8b6ef1287519bfb49f07910f362638d.png':
        '图 15-86 石墨烯的二维结构（之二）',
    'pages_400_449_832b8f1d01134e68e4b9f7652e2e58a836048252ab85e7876950de446626bdfc.png':
        '图 15-86 石墨烯的二维结构（之三）',
    'pages_400_449_bdb93f517fb8827317498728920459ced7850da7d1161ecf5e09f1f2ec0fb4cd.png':
        '图 15-86 石墨烯的二维结构（之四）',
    'pages_400_449_cd99008109ba54d1d082e312b5a25ade11b694a72a5cad9feace2d5898b1d611.png':
        '图 15-86 石墨烯的二维结构（之五）',
}

def _fig(src, cap):
    return {'type': 'figure', 'src': 'assets/images/ch15/%s' % src, 'caption': cap}

# 撤下图槽（目检登记：重复/碎片/错锚，共 11 张）
FIG_REMOVE = {
    # 图 15-13 之五：与之一重复且绿色文字乱码
    'pages_300_350_51b05e518d094e686b68e95d082101a740d90677d830bffe8e0d96a40f80fcc0.png',
    # 图 15-28(a)(b)：错锚（实为波包/正弦波，非电子衍射环；照片无法重绘，撤下不补）
    'pages_350_400_6055356c00c4733f975ee32c851a3105fdcab23c6335259e9057571837772f23.png',
    'pages_350_400_9223beba00aa17ecbc9aeda32ddc7e0b30e9d7ea1b98efe0145c1d2b0f5d5545.png',
    # 图 15-29：错锚（实为 E/B 电磁波图，非双缝图样对比，撤下不补）
    'pages_350_400_80733d69b833531a859da29e269a01a4e6b43b6708609a32b6fb78cc6604c7cb.png',
    # 图 15-32 之二：ψ 曲线粗糙且与之三重复
    'pages_350_400_835e0040a14632128bb645a517f3bdfaaefe99b37a47bc0bd37a7baa8bdb9019.png',
    # 图 15-38 之一/之二：球坐标碎片，完整图见之三
    'pages_350_400_50a82f1c4eb17a11abd66e0299b134e4782277111bfc1dbe8db964e51f59376d.png',
    'pages_350_400_09ba722d39459b9ca39dfc74d85e4732749ce93595a13d5a331ef543a0dc10f6.png',
    # 图 15-39 之一：n=2 径向概率曲线混入基态讨论且峰值位置存疑
    'pages_350_400_365d08df9b2145527b3c488dced88c2c8d8b58cff3077baf06936e20667a655a.png',
    # 图 15-45 之二：与之一重复且轴线交叉乱
    'pages_350_400_e44db26a16c36b8e3cd9c0ffa3db6a0307e6c2d8a770767fa22677ca751de9a6.png',
    # 图 15-46 之一：几乎空白的碎片
    'pages_350_400_12e0a5facb52b9a225d0c5ff2503807e89c929438c71a68fa8cbe2648c628561.png',
    # 图 15-47 之一：三能级级联，非受激辐射，错锚
    'pages_350_400_dfdcdd7f5f777324cde43df2143eca416ca12535c9b763e5f3ef8c065c39ab0f.png',
    # 图 15-70 原（之四）：实为「两电子交换声子形成库珀对」条图（BCS 内容），
    # 错锚入迈斯纳效应图组 → 撤下并经 POST_TEXT_AFTER 归位 BCS 段
    'pages_400_449_de6d958f08237718dcfa79c577a474dbea7d70c620d1c9b0dcce89c70cb4ade8.png',
    # —— 第三轮目检：教材无此内容的臆造图槽，撤下 ——
    # 图 15-70 之二/三/四：tex 臆造（B-T 相图/持续电流/混合态/磁悬浮块图，非本节教材内容）
    'pages_400_449_437cdf0a18b2be44b9fbd4d6236fb34260cc0eab7ba2a54f18bcbf1184309b07.png',
    'pages_400_449_a2c6080e38a234875420f80e6eddcf1ce82117ef844395b53c7ca8aa4a86ba4d.png',
    'pages_400_449_381fa717dd58a479ebd29c052aeac550f0346cfc4cb83b5392aef84b3aa4b31d.png',
    # 图 15-86 之一/二/三/四：tex 臆造/扫描失败空白件（教材仅一张蜂窝结构图，见 cd990081 槽）
    'pages_400_449_70eae75dc128e48657d674a74721bc535f28ad385e44068ead8a23c78bd63c9e.png',
    'pages_400_449_0844334a22e3b73a3b68fbe067f9035fe8b6ef1287519bfb49f07910f362638d.png',
    'pages_400_449_832b8f1d01134e68e4b9f7652e2e58a836048252ab85e7876950de446626bdfc.png',
    'pages_400_449_bdb93f517fb8827317498728920459ced7850da7d1161ecf5e09f1f2ec0fb4cd.png',
}

# 图槽替换（目检登记：标签叠印/物理错误/右缘裁切 → 程序化重绘）
FIG_REPLACE = {
    # —— 第三轮目检：tex 臆造/简化重绘 → 换回 archive 教材原图扫描件（50 张）——
    'pages_300_350_728735abf0ee692700de24837a42f9c2ba7e2672a8ee2beae976a85775c4335c.png':
        [_fig('fig15_10_original.png', '图 15-10 光电倍增管（archive 教材原图扫描件；第三轮目检撤下 tex 重绘）')],
    'pages_300_350_9c54b51889aac959c37259d2c2b23bbb1f5f05ed7fc67a6fb43b562f518948e5.png':
        [_fig('fig15_11_original.png', '图 15-11 康普顿散射实验装置示意图（archive 教材原图扫描件；第三轮目检撤下 tex 重绘）')],
    'pages_300_350_5608a1fac3f96b2139733da7946d83899a3e13317300e473db90c71e3c6dcc03.png':
        [_fig('fig15_16b_original.png', '图 15-16(b) α 粒子流在原子核附近的散射示意图（archive 教材原图扫描件；第三轮目检撤下 tex 重绘）')],
    'pages_300_350_047d95e04ec8154482442cd0c7a4587d060267fe4512d0c8690bc29ee5644e1d.png':
        [_fig('fig15_1_original.png', '图 15-1 空腔壁上的小孔可作为黑体（archive 教材原图扫描件；第三轮目检撤下 tex 重绘）')],
    'pages_350_400_688d5a3b4544fd718f77ab473e85fafd281a474e3a9609d600a29128fee2828d.png':
        [_fig('fig15_21_original.png', '图 15-21 弗兰克-赫兹实验装置示意图（archive 教材原图扫描件；第三轮目检撤下 tex 重绘）')],
    'pages_350_400_ac34a585394818426e6274034eb87fbebeeed725dcb274f34a26e233c008f26b.png':
        [_fig('fig15_22_original.png', '图 15-22 弗兰克-赫兹实验的板极电流与加速电压之间的关系（archive 教材原图扫描件；第三轮目检撤下 tex 重绘）')],
    'pages_350_400_cdd10fd45cd41cca7b123039e60016471562d960ce7e72f23541e1d00d49c119.png':
        [_fig('fig15_26_original.png', '图 15-26 在散射角 θ = 50°、加速电压 54 V 时电子流的强度分布（archive 教材原图扫描件；第三轮目检撤下 tex 重绘）')],
    'pages_350_400_73a2b8e30a2d62203fe9fb5c267936f9283bf6f86b45311cf85ba908d9ece145.png':
        [_fig('fig15_27_original.png', '图 15-27 两相邻晶面电子束反射射线的干涉（archive 教材原图扫描件；第三轮目检撤下 tex 重绘）')],
    'pages_350_400_32da41f27a17c672a0db683b736c3e18434f0449d9e5db9687065835c5904680.png':
        [_fig('fig15_30_original.png', '图 15-30 用电子衍射说明不确定关系（archive 教材原图扫描件；第三轮目检撤下 tex 重绘）')],
    'pages_350_400_4d7a60138b06f91656dc518178f38950fd3f0e8aa25bedbce0266d2f6d39b87d.png':
        [_fig('fig15_31_original.png', '图 15-31 一维无限深方势阱（archive 教材原图扫描件；第三轮目检撤下 tex 重绘）')],
    'pages_350_400_92a5c6d4c4b21ccccaa85a053497ea48357858db647a31b220a0f6c3287a6845.png':
        [_fig('fig15_32_original.png', '图 15-32 在一维无限深方势阱中，粒子的能级、波函数和概率密度（archive 教材原图扫描件；第三轮目检撤下 tex 重绘）')],
    'pages_350_400_e7304a941592ba9805e93d6a1fed71e55fb905a2885b2dac730ae553974a61b4.png':
        [_fig('fig15_34_original.png', '图 15-34 从左方射入的粒子在各区域内的波函数（archive 教材原图扫描件；第三轮目检撤下 tex 重绘）')],
    'pages_350_400_7373e5630158ca1c9829fd1bd29834130a25c9ae54349170a8fcf8d8f5fd6ab8.png':
        [_fig('fig15_35_original.png', '图 15-35 球坐标与直角坐标（archive 教材原图扫描件；第三轮目检撤下 tex 重绘）')],
    'pages_350_400_f0fb78610c1132a56b28a79d2229cdefebbb3bc04d5fec844e13883e4294bff6.png':
        [_fig('fig15_36_original.png', '图 15-36 空间量子化（archive 教材原图扫描件；第三轮目检撤下 tex 重绘）')],
    'pages_350_400_a43fe421bf7937151080c81176b2bd9088c358671294938be07ea57167e8b830.png':
        [_fig('fig15_37_original.png', '图 15-37 钙原子光谱线分裂的正常塞曼效应（archive 教材原图扫描件；第三轮目检撤下 tex 重绘）')],
    'pages_350_400_506f4070cd4adfab73db422d32930748f0b742b0c08d3972d095109aa9c4793b.png':
        [_fig('fig15_38_original.png', '图 15-38 球坐标系中的体积元（archive 教材原图扫描件；第三轮目检撤下 tex 重绘）')],
    'pages_350_400_1ba2bbbd5926dc55c7159102dd3fd6c04038a49fab93fb7b65ba8684fd0af7bb.png':
        [_fig('fig15_39_original.png', '图 15-39 基态氢原子内电子径向分布的概率密度（archive 教材原图扫描件；第三轮目检撤下 tex 重绘）')],
    'pages_350_400_8244e0b6c513b3c069f434a2d4bd84246cd5c97a696e6d1ecd1e7884ceb5917b.png':
        [_fig('fig15_40_original.png', '图 15-40 氢原子基态时电子分布与玻尔理论结果的比较（archive 教材原图扫描件；第三轮目检撤下 tex 重绘）')],
    'pages_350_400_80f6945e8c063b1cca705ed261db99c4b217f31829209da5bbc65f3ed2271ee9.png':
        [_fig('fig15_42_original.png', '图 15-42 施特恩-格拉赫实验装置简图（archive 教材原图扫描件；第三轮目检撤下 tex 重绘）')],
    'pages_350_400_441e51df24391b92f6ea97096a6c2e628d99fc62867686a9d854d1a465b48080.png':
        [_fig('fig15_45_original.png', '图 15-45 自发辐射（archive 教材原图扫描件；第三轮目检撤下 tex 重绘）')],
    'pages_350_400_d19cb4bd83f06bf2032cc243ccf0bb1f90edef648127b57f0667739896b1c964.png':
        [_fig('fig15_46_original.png', '图 15-46 光吸收（archive 教材原图扫描件；第三轮目检撤下 tex 重绘）')],
    'pages_350_400_7d1c3c1d91430125b8ecf200254d6f6b301778223a872d06f7ebfc7d1a084d4c.png':
        [_fig('fig15_47_original.png', '图 15-47 受激辐射（archive 教材原图扫描件；第三轮目检撤下 tex 重绘）')],
    'pages_350_400_b1d1ad7f9f837488a12db6ce13332ae69bcda7566511c8b6d1051a1c08923135.png':
        [_fig('fig15_49_original.png', '图 15-49 粒子数的正常分布（archive 教材原图扫描件；第三轮目检撤下 tex 重绘）')],
    'pages_300_350_a0eee0fd02a11fc0cc1a1627e2c789b6c93d88454355f0929422f2668d9c78de.png':
        [_fig('fig15_4_original.png', '图 15-4 按照普朗克假设，一维谐振子的能量只能取分立值（archive 教材原图扫描件；第三轮目检撤下 tex 重绘）')],
    'pages_350_400_3dfbb473be7d862622bff1ab2784b9865404f71c826ea8d92e40b2b5999b1d88.png':
        [_fig('fig15_50_original.png', '图 15-50 粒子数的反转分布（archive 教材原图扫描件；第三轮目检撤下 tex 重绘）')],
    'pages_350_400_d1d2aa10b1cdce2e2243f98379596af03ff369966dd4dc66f767d00f0fa50b48.png':
        [_fig('fig15_51_original.png', '图 15-51 红宝石中铬离子能级示意图（archive 教材原图扫描件；第三轮目检撤下 tex 重绘）')],
    'pages_350_400_9b5dc805f9a64ab570659926058c4299a78eda9b20b6e73381640aaadb9d54e2.png':
        [_fig('fig15_53_original.png', '图 15-53 氦氖激光管（archive 教材原图扫描件；第三轮目检撤下 tex 重绘）')],
    'pages_350_400_39f08ee3717be50369c2375558c93c16a9bd3cc7f847bf7ce7131ef24d5b730c.png':
        [_fig('fig15_54_original.png', '图 15-54 氦和氖的原子能级示意图（archive 教材原图扫描件；第三轮目检撤下 tex 重绘）')],
    'pages_350_400_7bbf18da02a478e61cfb9a65b68169b39f95f7ec2538713018eda73acee907d7.png':
        [_fig('fig15_56_original.png', '图 15-56 完全分离的两个氢原子能级（archive 教材原图扫描件；第三轮目检撤下 tex 重绘）')],
    'pages_350_400_d0d9ee94054fe30c7afc66d8eb599155f232c3e56fcab75653e4317ff301e4e3.png':
        [_fig('fig15_57a_original.png', '图 15-57(a) 原子结合成晶体时价电子能级的分裂（archive 教材原图扫描件；第三轮目检撤下 tex 重绘）')],
    'pages_350_400_0e4fdaaeba85421caf5f38d92eee5ea5b77b2f2a89ceddadb91532bcd5922092.png':
        [_fig('fig15_57b_original.png', '图 15-57(b) 原子结合成晶体时价电子能级的分裂（archive 教材原图扫描件；第三轮目检撤下 tex 重绘）')],
    'pages_350_400_092bb0923822a86268852f7f92120394f7dc944a4320b212bd94c0f992bb9521.png':
        [_fig('fig15_57c_original.png', '图 15-57(c) 原子结合成晶体时价电子能级的分裂（archive 教材原图扫描件；第三轮目检撤下 tex 重绘）')],
    'pages_350_400_14ff3039f05d3ca11975a0f16efdd52718f1b8c8db7611ec12902d07f6beb29d.png':
        [_fig('fig15_59_original.png', '图 15-59 本征半导体（archive 教材原图扫描件；第三轮目检撤下 tex 重绘）')],
    'pages_350_400_d99632b59c5bad8038741a07fa80fa1a411511a81559e4d82c63fda46f655d71.png':
        [_fig('fig15_59_s2_original.png', '图 15-59 本征半导体（archive 教材原图扫描件；第三轮目检撤下 tex 重绘）')],
    'pages_350_400_c1dc7f6508297e4a96976108b57aa1ad78909550cf6849e046da096a479e3866.png':
        [_fig('fig15_62_original.png', '图 15-62 多余的价电子环绕 As 离子运动（archive 教材原图扫描件；第三轮目检撤下 tex 重绘）')],
    'pages_350_400_062f2800bb5f9936d9923550a1c129117494a929e1aa48c4ec9b5cc069a1e6af.png':
        [_fig('fig15_64_original.png', '图 15-64 受主能级（archive 教材原图扫描件；第三轮目检撤下 tex 重绘）')],
    'pages_400_449_fdb242bf7b37c7f791dae9ccfd4edfb41e97fcee2ae82b832de22ec9aae37a72.png':
        [_fig('fig15_65_original.png', '图 15-65 pn 结的伏安特性曲线（archive 教材原图扫描件；第三轮目检撤下 tex 重绘）')],
    'pages_400_449_a5bcee09134546e5dbdfc081ad15d820de67544a8ca6739b73735a9ba27d02a9.png':
        [_fig('fig15_68_original.png', '图 15-68 在 4.20 K 附近汞的电阻突降为零（archive 教材原图扫描件；第三轮目检撤下 tex 重绘）')],
    'pages_300_350_5ed7ae36766d2220ee887b4523bb4fa80a1c882db1022a5392c764d720430c03.png':
        [_fig('fig15_6_original.png', '图 15-6 光电效应实验装置示意图（archive 教材原图扫描件；第三轮目检撤下 tex 重绘）')],
    'pages_400_449_dea13bd7d944c0fd18bafdaa8f32e4399411594ffb43b4ae22862552241350de.png':
        [_fig('fig15_73_original.png', '图 15-73 隧道效应（archive 教材原图扫描件；第三轮目检撤下 tex 重绘）')],
    'pages_400_449_318ae94f5ec36762e8f49abb6e0931e65046b0b553e031bdaccc2fdef50e61a7.png':
        [_fig('fig15_75_original.png', '图 15-75 恒高模式（archive 教材原图扫描件；第三轮目检撤下 tex 重绘）')],
    'pages_400_449_cc26d92186b52f78d53040e2aa52737fe57f655368b49f2d23efa79b7cc50e13.png':
        [_fig('fig15_76_original.png', '图 15-76 恒流模式（archive 教材原图扫描件；第三轮目检撤下 tex 重绘）')],
    'pages_400_449_6a9e8fd68e69b9c3415b0301b12b77fe71fb7be784dcf5569cc10ab5a40bc8d4.png':
        [_fig('fig15_78_original.png', '图 15-78 原子的移动（archive 教材原图扫描件；第三轮目检撤下 tex 重绘）')],
    'pages_400_449_efc0b01ebab27b25e9d91ccf2bebbc8c15614bd9e3184c6bb8a142fe7e3a45ab.png':
        [_fig('fig15_79_original.png', '图 15-79 量子围栏中的二维电子驻波（archive 教材原图扫描件；第三轮目检撤下 tex 重绘）')],
    'pages_300_350_100237636540a8a7631f000dacc46095fb24bb414f5d88c6d77ee48309f52a77.png':
        [_fig('fig15_7_original.png', '图 15-7 遏止电势差 U₀ 和入射光频率的关系（archive 教材原图扫描件；第三轮目检撤下 tex 重绘）')],
    'pages_400_449_65009626ab531fa60f75668c3ea20bd8001f55a99d408d726ce201beef75905d.png':
        [_fig('fig15_80_original.png', '图 15-80 AFM 探测部分结构示意图（archive 教材原图扫描件；第三轮目检撤下 tex 重绘）')],
    'pages_400_449_4cf1ea92d58c7d2acc835646ce730c0a633662f26c4b1cc47ea572f82d9d6f6c.png':
        [_fig('fig15_81_original.png', '图 15-81 探头与样品表面原子之间的作用力（archive 教材原图扫描件；第三轮目检撤下 tex 重绘）')],
    'pages_400_449_b565621764df3c5b170b34f0ebc4599b94345dc025f1b4c3d8673fcd84b60c4c.png':
        [_fig('fig15_83_original.png', '图 15-83 晶粒结构示意图（archive 教材原图扫描件；第三轮目检撤下 tex 重绘）')],
    'pages_400_449_d2c1c16cdf5974f8af2b13922d24df5e04b2a22522f42f1aeb047d6f59a2f7ed.png':
        [_fig('fig15_84_original.png', '图 15-84 量子尺寸效应（archive 教材原图扫描件；第三轮目检撤下 tex 重绘）')],
    'pages_300_350_01a51cc7dc0a67db51ab7ca28074fabd743895b19c4e7a0456bb5c6b04d7c2e9.png':
        [_fig('fig15_8_original.png', '图 15-8 密立根研究金属钠的遏止电势差和入射光频率关系的实验结果（archive 教材原图扫描件；第三轮目检撤下 tex 重绘）')],
    # —— 第三轮目检：超导/石墨烯图组正本清源 ——
    # 图 15-70 首槽：换回真身 (a) T>Tc（archive 原图 de6d958f）+ 补绘 (b) T<Tc 迈斯纳排斥
    'pages_400_449_f557f101e178dd3260d57f2c974b0eeda8fb672002fbca1f00a67f825ea91744.png':
        [_fig('fig15_70a_original.png', '图 15-70(a) T > Tc 时磁场穿过导体球（archive 教材原图扫描件；第三轮目检）'),
         _fig('fig15_70b_redraw.png', '图 15-70(b) T < Tc 时磁感线被排斥出超导体（迈斯纳效应；原图扫描失败，按教材描述补绘）')],
    'pages_400_449_11e393c45817553c61da5f099a6d8b788a2532737ecc461fcd8cb6de797ef0f7.png':
        [_fig('fig15_71_original.png', '图 15-71 超导体小球的抗磁性（磁悬浮演示；archive 教材原图扫描件；第三轮目检撤下 tex 重绘）')],
    'pages_400_449_7e578b6753174a1283f50f5921311c71c0de82fd72b9871ce3e518b5c2270219.png':
        [_fig('fig15_72_original.png', '图 15-72 晶体局部区域的畸变（archive 教材原图扫描件；第三轮目检撤下 tex 重绘）')],
    'pages_400_449_cd99008109ba54d1d082e312b5a25ade11b694a72a5cad9feace2d5898b1d611.png':
        [_fig('fig15_86_original.png', '图 15-86 石墨烯的二维结构（archive 教材原图扫描件；第三轮目检撤下 tex 重绘）')],
    # 图 15-2(b)：横轴数字叠印乱
    'pages_300_350_0cdedc26696c656e1a093418ced79e69aefcab0e477a2703571bcd1240e5d383.png':
        [_fig('fig15_2b_redraw.png', '图 15-2(b) 单色辐出度按频率的分布曲线（重绘）')],
    # 图 15-3：瑞利-金斯红虚线被截、标签叠印 → 普朗克曲线 + RJ 紫外灾难对比
    'pages_300_350_5871c4d257f4f1ab8b5d9a1992461821c4499ac80f429cd8285da7fa60bd175a.png':
        [_fig('fig15_3_redraw.png', '图 15-3 黑体辐射实验曲线与瑞利-金斯公式的比较（重绘）')],
    # 图 15-5：Planck/experiment 标签叠印
    'pages_300_350_f3931954e04b9717757d1213d92725a088a6af6cebe332157013d542c9a8fc77.png':
        [_fig('fig15_5_redraw.png', '图 15-5 普朗克公式理论曲线与实验值（圆点）的比较（重绘）')],
    # 图 15-9：relay 线圈标签乱码 → 光电管-放大器-继电器方框流程
    'pages_300_350_e3bb7467249487fc22d522d3eb391fc65fcd7c988aca6df4da8cc7f892e83658.png':
        [_fig('fig15_9_redraw.png', '图 15-9 光控继电器示意图（重绘）')],
    # 图 15-13 之四：original/scattered 标签叠印 → I-λ 双峰
    'pages_300_350_f99428ea52ceb6de7460a6b78f0e0cb0d5ac1c4d8432d618f361a9bbfdbe0e0e.png':
        [_fig('fig15_13d_redraw.png', '图 15-13（之四）散射光强度按波长的分布：λ₀ 不变峰与 λ 偏移峰（重绘）')],
    # 图 15-14：物理错误——Hβ/Hγ/Hδ 应位于 486/434/410 nm 而非全部挤在 600 nm 以上
    'pages_300_350_0f0753aba5265d309764c09119ea61613c08e979ae0f2721dfc710caec2cf78d.png':
        [_fig('fig15_14_redraw.png', '图 15-14 氢原子光谱的巴耳末系（重绘：谱线波长已按正确值标定）')],
    # 图 15-17：n=1n=2n=3 标签叠印 → 三同心圆轨道
    'pages_350_400_4048dcf3d0fd5eda3079890cc646e5b333aefba0cffcba657630a61ab542d5c2.png':
        [_fig('fig15_17_redraw.png', '图 15-17 氢原子（重绘）')],
    # 图 15-19：a₀/4a₀/9a₀ 标签被右缘裁掉
    'pages_350_400_94dd0bc90376a0391910c984ab7322fd31c5730e1bce4ef873fbbf43c64dd01f.png':
        [_fig('fig15_19_redraw.png', '图 15-19 氢原子电子轨道的尺寸（重绘）')],
    # 图 15-48：active medium 文字与箭头叠印 → 光放大示意
    'pages_350_400_a0a470988057c7d4c65d459541faca689e26873e20886a6f92bcbc6ba9e27ea4.png':
        [_fig('fig15_48_redraw.png', '图 15-48 受激辐射的光放大示意图（重绘）')],
    # 图 15-52：active medium 文字与箭头叠印 → 谐振腔示意
    'pages_350_400_1638ced991ea20d9ac8b5449cd0aa2dd749080506369b0b0e3188651cd065f4d.png':
        [_fig('fig15_52_redraw.png', '图 15-52 光学谐振腔示意图（重绘）')],
}

FIG_MOVE_AFTER = {}
EXTRA_FIG_AFTER = {}

# 缺图补绘：挂在指定正文段之后（OCR 无图槽，正文含确定性锚句）
POST_TEXT_AFTER = {
    '图15-20是氢原子能级跃迁与谱线系之间的关系':
        [_fig('fig15_20_redraw.png', '图 15-20 氢原子的能级跃迁与谱线系（OCR 未提取，按教材重绘）')],
    '上述势能分布称为一维方势垒':
        [_fig('fig15_33_redraw.png', '图 15-33 一维方势垒（OCR 未提取，按教材重绘）')],
    '临界磁场的磁感强度 $B_{\\mathrm{c}}$ 与温度 T之间的关系可用图15-69来表示':
        [_fig('fig15_69_redraw.png', '图 15-69 临界磁场的磁感强度与温度的关系（OCR 未提取，按教材重绘）')],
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
                if prev_figure and re.match(r'^(\([a-z]\)\s*)?图\s*15-\d+', t) and len(t) < 40:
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
    'summary': '本章从经典物理在热辐射问题上的失败讲起，进入量子世界。先学习黑体辐射的实验规律'
               '（斯特藩-玻耳兹曼定律、维恩位移定律）与普朗克的能量子假设；再用光子说解释光电效应'
               '（爱因斯坦方程 hν = ½mv² + W）与康普顿效应（Δλ = (h/m₀c)(1−cosθ)），建立光的波粒二象性；'
               '继而学习氢原子光谱规律、玻尔理论及其困难，以及弗兰克-赫兹实验对能级的直接证实；'
               '然后由德布罗意波 λ = h/p 引出实物粒子的波粒二象性与不确定关系 ΔxΔp ≥ h；'
               '量子力学简介部分掌握波函数的统计意义、薛定谔方程、一维无限深势阱与隧道效应；'
               '氢原子的量子理论给出四个量子数与电子云图像，进而说明多电子原子的壳层分布；'
               '最后介绍激光、半导体、超导电性、扫描隧穿显微镜与纳米材料等应用。',
    'prerequisites': ['第 12-13 章热学基础（温度、能量均分）', '第 10 章波动（波长、频率、干涉衍射）',
                      '第 11 章光的干涉衍射（光的波动性）', '第 4 章能量、动量守恒定律'],
    'objectives': ['掌握黑体辐射两条实验定律，理解普朗克能量子假设 ε = hν',
                   '掌握光电效应实验规律与爱因斯坦方程，会算截止频率与遏止电压',
                   '掌握康普顿效应的波长偏移公式，理解光子与电子的弹性碰撞图像',
                   '掌握玻尔氢原子理论三条假设，会算能级与谱线波长，了解其困难',
                   '掌握德布罗意公式 λ = h/p 与不确定关系 ΔxΔp ≥ h 的物理意义',
                   '理解波函数的统计解释与标准条件，了解薛定谔方程的建立思路',
                   '掌握一维无限深势阱的能量量子化结果，了解隧道效应',
                   '掌握四个量子数的取值规则与多电子原子壳层分布的两条原理',
                   '了解激光原理、半导体能带、超导特性、STM 与纳米材料的基本概念']
}

SOCRATIC = {
    'type': 'socratic',
    'chapter': '15 量子物理',
    'sessions': [
        {'label': '第 1 次课讨论（15-1 ～ 15-3 黑体辐射·光电效应·康普顿效应）',
         'topics': [
            {'title': '「光的强度越大，光子的能量就越大。」对吗？（教材问题 15-9）',
             'question': '有人说：「光的强度越大，光子的能量就越大。」这句话对吗？'
                         '追问：光强这个量在光子图像中由哪两个因素决定（光子数密度与每个光子的能量）？'
                         '单个光子的能量又只由什么决定（频率 ν）？'
                         '保持频率不变而增大光强，每个光子的能量变不变？变的是什么？'
                         '用光电效应检验：增大光强，光电子的最大初动能变吗？饱和光电流变吗？'
                         '换成频率更高的弱光，又会怎样？'}
         ]},
        {'label': '第 2 次课讨论（15-4 ～ 15-7 玻尔理论·德布罗意波·不确定关系）',
         'topics': [
            {'title': '从不确定关系能得出「微观粒子的运动状态是无法确定的」吗？（教材问题 15-30）',
             'question': '由 ΔxΔp ≥ h 能不能得出结论：「微观粒子的运动状态是无法确定的」？'
                         '追问：不确定关系限制的是「测量仪器的精度」，还是「粒子能否同时具有确定的位置和动量」'
                         '这件事本身？波函数给出的概率分布是「无法确定」还是「确定的统计规律」？'
                         '对比 15-7 节例 1（子弹）与例 2（电子）：为什么前者可以当作「状态完全确定」？'
                         '「无法确定单个结果」与「没有规律可言」是一回事吗？'}
         ]},
        {'label': '第 3 次课讨论（15-8 ～ 15-11 量子力学简介·氢原子量子理论·激光）',
         'topics': [
            {'title': '玻尔的氢原子基态图像与量子力学的基态图像有何异同？（教材问题 15-39）',
             'question': '比较玻尔氢原子基态图像与由薛定谔方程得出的氢原子基态图像，'
                         '它们之间有哪些相似之处？有哪些不同之处？'
                         '追问：两种图像给出的基态能量各是多少（都是 −13.6 eV）？'
                         '量子力学中电子概率密度最大处距核多远（r = a₀），这与玻尔的「轨道半径」有何关系？'
                         '基态角动量：玻尔理论给出 h/2π，量子力学给出 l = 0 即 L = 0——谁对？为什么？'
                         '「电子轨道」和「电子云」这两种语言，哪一种还能严格使用？'}
         ]},
    ]
}

HOMEWORK = {
    'type': 'homework',
    'title': '本章作业',
    'allowRetry': 2,
    'showAnswerAfter': True,
    'batches': [
        {'title': '第 1 次作业（15-1 ～ 15-3 黑体辐射·光电效应·康普顿效应）',
         'dueDate': '2027-03-06T23:59:59+08:00',
         'items': [
            {'type': 'choice',
             'question': '［教材习题 15-1］下列物体中属于绝对黑体的是（　）',
             'options': ['不辐射可见光的物体', '不辐射任何光线的物体',
                         '不能反射可见光的物体', '不能反射任何光线的物体'],
             'answer': 3,
             'explanation': '选 D。绝对黑体是在任何温度下、对任何波长的入射辐射都全部吸收'
                            '（不反射、不透射）的物体——关键在「任何光线」的反射为零；'
                            '黑体本身仍向外辐射（包括可见光，如高温下的黑体发光），A、B 错；C 只说可见光，不全。'},
            {'type': 'fill',
             'question': '［教材习题 15-11］钨的逸出功是 4.52 eV，钡的逸出功是 2.50 eV。'
                         '钨的截止频率为 ______ ×10¹⁴ Hz，钡的截止频率为 ______ ×10¹⁴ Hz'
                         '（均保留 3 位有效数字；h = 6.63×10⁻³⁴ J·s，1 eV = 1.60×10⁻¹⁹ J）。',
             'blanks': [{'answer': '10.9', 'tolerance': 0.2},
                        {'answer': '6.04', 'tolerance': 0.1}],
             'explanation': 'ν₀ = W/h。钨：ν₀ = 4.52×1.60×10⁻¹⁹/6.63×10⁻³⁴ ≈ 1.09×10¹⁵ Hz = 10.9×10¹⁴ Hz；'
                            '钡：ν₀ = 2.50×1.60×10⁻¹⁹/6.63×10⁻³⁴ ≈ 6.04×10¹⁴ Hz。'
                            '可见光频率范围约 3.9~7.5×10¹⁴ Hz，故只有钡可用作可见光光电管阴极。'},
            {'type': 'calculation',
             'question': '［教材习题 15-13］在康普顿效应中，入射光子的波长为 3.0×10⁻³ nm，'
                         '反冲电子的速度为光速的 60%。求散射光子的波长（以 10⁻³ nm 为单位填数值，保留 3 位有效数字）。',
             'answer': 4.34, 'unit': '×10⁻³ nm', 'tolerance': 0.05,
             'solution': 'v = 0.6c → γ = 1/√(1−0.6²) = 1.25，反冲电子动能 Ek = (γ−1)m₀c² = 0.25×511 keV ≈ 127.8 keV。'
                         '入射光子能量 hν₀ = hc/λ₀ ≈ 4.14×10² keV。能量守恒：hν = hν₀ − Ek ≈ 286 keV，'
                         'λ = hc/hν ≈ 4.34×10⁻³ nm。（再由 Δλ = (h/m₀c)(1−cosθ) 得散射角 θ ≈ 63.3°。）'},
            {'type': 'qa',
             'question': '［教材问题 15-12］光电效应和康普顿效应都是光子与电子间的相互作用，'
                         '你是怎样区别这两个效应的？',
             'rubric': '指出光电效应中电子被原子束缚、光子被整个吸收（非弹性过程，能量守恒表现为 '
                       'hν = ½mv² + W）（4 分）；指出康普顿效应中电子可视作自由电子、'
                       '光子与电子弹性碰撞后散射、波长变长（同时满足能量与动量守恒）（4 分）；'
                       '说明两者共同证实光的粒子性，但观测波段与现象不同（2 分）',
             'reference': '光电效应：入射光（多为可见、紫外）光子被金属中束缚电子整个吸收，'
                          '电子克服逸出功 W 后携最大初动能 ½mv² 逸出，方程 hν = ½mv² + W；'
                          '光子消失，过程不是弹性碰撞。康普顿效应：能量高得多的 X 射线光子与受束缚很弱'
                          '（可视作自由）的电子发生弹性碰撞，光子把部分能量、动量交给反冲电子后仍以'
                          '频率 ν′ < ν₀ 的光子形式散射出来，波长变长 Δλ = (h/m₀c)(1−cosθ)，'
                          '能量守恒与动量守恒同时满足。两者都是光的量子性的证据：前者显示光子能量'
                          '可被一份份吸收，后者显示光子还具有动量并遵守碰撞定律。',
             'maxScore': 10},
         ]},
        {'title': '第 2 次作业（15-4 ～ 15-7 玻尔理论·弗兰克-赫兹·德布罗意波·不确定关系）',
         'dueDate': '2027-03-13T23:59:59+08:00',
         'items': [
            {'type': 'choice',
             'question': '［教材习题 15-4］关于不确定关系 ΔxΔp ≥ h 有以下几种理解：'
                         '(1) 粒子的动量不可能确定，但坐标可以被确定；'
                         '(2) 粒子的坐标不可能确定，但动量可以被确定；'
                         '(3) 粒子的动量和坐标不可能同时确定；'
                         '(4) 不确定关系不仅适用于电子和光子，也适用于其他粒子。其中正确的是（　）',
             'options': ['(1)、(2)', '(2)、(4)', '(3)、(4)', '(4)、(1)'],
             'answer': 2,
             'explanation': '选 C。不确定关系说的是坐标与动量「不可能同时」被确定，而非其中一个完全不能确定，'
                            '故 (1)(2) 错、(3) 对；它源于波粒二象性，适用于一切微观粒子，(4) 对。'},
            {'type': 'fill',
             'question': '［教材习题 15-17］计算氢原子光谱中莱曼系的最长波长为 ______ nm，'
                         '最短波长为 ______ nm（保留 4 位有效数字；R = 1.097×10⁷ m⁻¹）。',
             'blanks': [{'answer': '121.5', 'tolerance': 0.3},
                        {'answer': '91.16', 'tolerance': 0.3}],
             'explanation': '莱曼系：1/λ = R(1/1² − 1/n²)。最长波长对应 n=2→1：λ = 1/(R×3/4) ≈ 121.5 nm；'
                            '最短波长对应 n→∞：λ = 1/R ≈ 91.16 nm。均在紫外区，不是可见光。'},
            {'type': 'calculation',
             'question': '［教材习题 15-18］在氢原子的玻尔理论中，当电子由量子数 n = 5 的轨道跃迁到 '
                         'n = 2 的轨道上时，对外辐射的光的波长为多少 nm（保留 3 位有效数字；'
                         'R = 1.097×10⁷ m⁻¹）？',
             'answer': 434, 'unit': 'nm', 'tolerance': 2,
             'solution': '1/λ = R(1/2² − 1/5²) = R×(0.25 − 0.04) = 0.21R，'
                         'λ = 1/(0.21×1.097×10⁷) ≈ 4.34×10⁻⁷ m = 434 nm（巴耳末系，可见光）。'
                         '（若再把电子从 n = 2 激发到游离态，外界需提供能量 13.6/2² = 3.40 eV。）'},
            {'type': 'qa',
             'question': '［教材问题 15-32］为什么德布罗意公式 λ = h/p 反映了微观粒子的波粒二象性？'
                         '谁反映了波动性，谁又反映了粒子性？',
             'rubric': '指出 λ 是波动性特征量、p 是粒子性特征量（4 分）；公式通过普朗克常量 h '
                       '把二者定量联系起来（3 分）；说明 h 是量子化的标志，h 把「波」与「粒子」'
                       '统一于同一客体（3 分）',
             'reference': '波长 λ 是描述波动性的物理量，动量 p 是描述粒子性的物理量。'
                          '德布罗意公式 λ = h/p 通过普朗克常量 h 把同一微观客体的这两个方面定量地'
                          '联系起来：动量越大（粒子性越强）的物质波，波长越短（波动性越不显著）。'
                          '正是 h 这个「作用量子」架起了波与粒子之间的桥梁，所以说 h 开启了微观世界的'
                          '量子之门——凡是 h 不可忽略的场合，就必须用量子理论。',
             'maxScore': 10},
         ]},
        {'title': '第 3 次作业（15-8 ～ 15-11 量子力学简介·氢原子量子理论·多电子原子·激光）',
         'dueDate': '2027-03-20T23:59:59+08:00',
         'items': [
            {'type': 'choice',
             'question': '［教材习题 15-5］已知粒子在一维无限深方势阱中运动，其波函数为 '
                         'ψ(x) = √(2/a)·sin(3πx/a)（0 ≤ x ≤ a），那么粒子在 x = a/6 处出现的概率密度为（　）',
             'options': ['√2/√a', '1/a', '2/a', '1/√a'],
             'answer': 2,
             'explanation': '选 C。概率密度 |ψ|² = (2/a)sin²(3π·(a/6)/a) = (2/a)sin²(π/2) = 2/a。'
                            '注意概率密度是波函数模的平方，不是波函数本身。'},
            {'type': 'fill',
             'question': '［教材习题 15-34(1)］设一个电子在宽为 0.20 nm 的一维无限深方势阱中。'
                         '该电子在最低能级的能量为 ______ eV（保留 3 位有效数字；'
                         'h = 6.63×10⁻³⁴ J·s，mₑ = 9.11×10⁻³¹ kg）。',
             'blanks': [{'answer': '9.41', 'tolerance': 0.15}],
             'explanation': 'E₁ = h²/(8ma²) = (6.63×10⁻³⁴)²/(8×9.11×10⁻³¹×(2.0×10⁻¹⁰)²) '
                            '≈ 1.51×10⁻¹⁸ J ≈ 9.41 eV。'},
            {'type': 'calculation',
             'question': '［教材习题 15-36(1)］一个电子被限制在宽度为 1.0×10⁻¹⁰ m 的一维无限深方势阱中'
                         '运动。欲使电子从基态跃迁到第一激发态，需给它多少能量（单位 eV，保留 4 位有效数字）？',
             'answer': 112.9, 'unit': 'eV', 'tolerance': 1.5,
             'solution': 'E_n = n²h²/(8ma²)。E₁ = h²/(8ma²) = (6.63×10⁻³⁴)²/(8×9.11×10⁻³¹×10⁻²⁰) '
                         '≈ 6.03×10⁻¹⁸ J ≈ 37.6 eV；ΔE = E₂ − E₁ = 3E₁ ≈ 112.9 eV。'},
            {'type': 'qa',
             'question': '［教材问题 15-40］为什么使粒子数反转是获得激光的一个重要前提？',
             'rubric': '指出受激辐射与受激吸收同时存在、且概率与粒子数成正比（3 分）；'
                       '正常分布下 N₂ < N₁，吸收占优，光被削弱（3 分）；只有实现 N₂ > N₁ 的'
                       '反转分布，受激辐射才占优，光才能放大（4 分）',
             'reference': '光通过工作物质时，受激辐射（发出同态光子）与受激吸收（吸收光子）同时存在。'
                          '处于正常（玻耳兹曼）分布时，高能级粒子数 N₂ 远小于低能级粒子数 N₁，'
                          '吸收占优，光强只会衰减。只有当外界激励使高能级粒子数超过低能级'
                          '（粒子数反转，N₂ > N₁）时，受激辐射才占主导地位，光在传播中被不断放大，'
                          '再经光学谐振腔的反馈维持振荡，才形成激光。因此粒子数反转是获得激光的前提。',
             'maxScore': 10},
         ]},
    ]
}

# ============================================================
# 配套视频（B 站 BV1eK4y1E7Cb 全 89 集，2026-08-23 经 ?p=81 选集列表复核：
# p=81「15.1黑体辐射 普朗克能量子假设」29:38、p=82「15.2光电效应 光的波粒二象性」35:50、
# p=83「15.4玻尔的氢原子理论」36:32、p=84「15.5德布罗意波 实物粒子的波粒二象性」27:51、
# p=85「15.6不确定关系」30:08、p=86「15.7波函数 薛定谔方程」33:38、
# p=87「15.8一维无限深势阱 隧道效应」33:43、p=88「15.9氢原子的量子理论」28:15、
# p=89「15.10电子的自旋 原子的电子壳层结构」28:04。
# 15-3 康普顿效应、15-5 弗兰克-赫兹实验、15-11~15-15 无对应讲次。
# 编号说明：视频标题中的 15.x 是课程讲次编号（比教材小节号小一号，因跳过康普顿），
# 卡片标题不显示讲次编号，以教材小节号标注覆盖范围。
# ============================================================
BVID_MWW = 'BV1eK4y1E7Cb'

def video_block(page, part_title, covers, duration, session, extra_note=''):
    link = 'https://www.bilibili.com/video/%s?p=%d' % (BVID_MWW, page)
    return {'type': 'video', 'source': 'bilibili', 'bvid': BVID_MWW, 'page': page,
            'title': '📺 视频学习：' + part_title,
            'caption': ('东北大学《大学物理》MOOC 课堂录播（马文蔚《物理学》配套课程），%s 配套；'
                        '本讲对应教材 %s，时长 %s。%s'
                        '注意：视频标题里的 15.x 是该课程的讲次编号，与教材小节号含义不同，'
                        '请以本卡片标注的教材小节为准。'
                        '<a href="%s" target="_blank" rel="noopener">在 B 站打开本讲 ↗</a>'
                        '（嵌入加载失败、或想看弹幕与讲义时点此）'
                        ) % (session, covers, duration, extra_note, link)}

# 交互积木插入位置：before_section → 在该节标题积木之前插入（即上一节末尾）
INSERTS = {
    '15.2': [video_block(81, '黑体辐射 普朗克能量子假设',
                         '15-1 黑体辐射 普朗克能量子假设', '29:38', '第 1 次课')],
    '15.3': [
        video_block(82, '光电效应 光的波粒二象性',
                    '15-2 光电效应 光的波粒二象性', '35:50', '第 1 次课'),
        {'type': 'simulation', 'simId': 'pe-lab',
         'title': '光电效应实验室',
         'hint': '调节入射光频率 ν 与金属逸出功 W（钠/锌/铂预设）：左图光电管中，只有 hν ≥ W '
                 '才有光电子逸出；右图给出遏止电压 U₀ 与频率 ν 的直线关系——斜率恒为 h/e，'
                 '横轴截距即截止频率 ν₀ = W/h。换一种金属，看直线如何平移，'
                 '由此体会为什么「光强再大，频率不够也打不出光电子」。'},
    ],
    '15.5': [video_block(83, '玻尔的氢原子理论',
                         '15-4 氢原子的玻尔理论', '36:32', '第 2 次课')],
    '15.7': [video_block(84, '德布罗意波 实物粒子的波粒二象性',
                         '15-6 德布罗意波 实物粒子的二象性', '27:51', '第 2 次课')],
    '15.8': [video_block(85, '不确定关系',
                         '15-7 不确定关系', '30:08', '第 2 次课')],
    '15.9': [
        video_block(86, '波函数 薛定谔方程',
                    '15-8 量子力学简介（波函数·薛定谔方程）', '33:38', '第 3 次课'),
        video_block(87, '一维无限深势阱 隧道效应',
                    '15-8 量子力学简介（一维势阱·隧道效应）', '33:43', '第 3 次课'),
    ],
    '15.10': [video_block(88, '氢原子的量子理论',
                          '15-9 氢原子的量子理论简介', '28:15', '第 3 次课')],
    '15.11': [video_block(89, '电子的自旋 原子的电子壳层结构',
                          '15-10 多电子原子中的电子分布', '28:04', '第 3 次课')],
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
        'id': 'ch15',
        'title': '量子物理',
        'subject': 'modern',
        'chapter': 15,
        'week': 'Week 15',
        'difficulty': '★★★★☆（概念革新密集：能量子、光子、波粒二象性、不确定关系；'
                      '计算以套公式为主，重在理解物理图像）',
        'source': '马文蔚《物理学》第七版 第十五章（OCR fixed 版转换 + 人工精选作业）',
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
