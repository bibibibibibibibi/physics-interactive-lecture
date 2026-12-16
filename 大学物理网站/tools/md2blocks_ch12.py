#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
md2blocks_ch12.py — 马文蔚《物理学》第 12 章 OCR(fixed 版) → 积木 JSON 转换器

输入：大学物理课本ocr工程/vol2/chapters_vol2/12_第十二章_气体动理论_fixed.md
输出：data/chapters/ch12.json
另：拷贝全部引用插图到 assets/images/ch12/

与 md2blocks.py（第 13 章）同管线，差异：
  - 小节正则允许两位数（12-10）
  - 12-4 节「温度与平均平动动能」推导公式（式 12-5、12-6）OCR 整段缺失，按原书补写
  - OCR 把 12-3 节压强公式推导重复了一遍（碰撞段落 + 式 12-2 等），解析前去重
  - 12-8 节含教材例 1、例 2（自动归 12.8）
  - 表 12-2～12-7 为 LaTeX 表格环境，与本站第 13 章一致：跳过并记录
"""
import json, re, shutil, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MD = ROOT / "大学物理课本ocr工程/vol2/chapters_vol2/12_第十二章_气体动理论_fixed.md"
FIGDIR = MD.parent / "figures"
OUT = ROOT / "data/chapters/ch12.json"
ASSET = ROOT / "assets/images/ch12"

# ============================================================
# OCR 数学清洗
# ============================================================
def clean_math(m: str) -> str:
    s = m
    # —— 原始串级修复（在空格坍塌之前做）——
    s = s.replace('\\varlimsup _ { \\mathbf { k } }', ' \\text{或} ')  # 摄氏/热力学温标换算式中的「或」
    s = s.replace('\\textcircled{1}', '').replace('\\textcircled{2}', '')  # 公式里的脚注圈码
    # —— 结构性乱码 ——
    s = s.replace('\\scriptscriptstyle', '')
    s = s.replace('\\setminus', ',')
    s = s.replace('\\textnormal', '\\mathrm')
    s = s.replace('\\normalfont', '')
    s = s.replace('\\mathbf', '\\mathrm')
    s = s.replace('\\boldsymbol', '')
    s = s.replace('^{\\mathbb{1}}', '')                 # 式(12-19) d v 后的乱码上标
    s = s.replace('\\mathbb', '')                       # 本章 \mathbb 均为误识
    s = s.replace('{\\cal N}', 'N').replace('\\cal N', 'N')
    s = s.replace('{\\cal V}', 'V').replace('\\cal V', 'V')
    s = s.replace('\\mathcal{E}', '\\varepsilon')       # 平均能量 ℰ → ε
    s = s.replace('\\mathcal{Y}', 'y')
    s = s.replace('\\mathrm { e } ^ { - \\frac { - m v', '\\mathrm { e } ^ { \\frac { - m v')  # 高斯积分 e 指数双重负号
    s = s.replace('\\mathfrak{o}', '0')
    s = s.replace('\\mathfrak', '')
    s = s.replace('\\lrcorner', '，')                   # 例 1：K 与 Pa 之间的顿号误识
    s = s.replace('\\bf', '')                           # 单位被误加粗
    s = s.replace('\\Sigma', '')                        # 例 1 解中的 HΣ 乱码（本章无合法 Σ）
    s = s.replace('\\textbar', '')                      # 例 2 解中的 |4 乱码
    # —— 下标/符号误识 ——
    s = s.replace('\\imath', '1')
    s = s.replace('\\textdegree', '^\\circ')
    s = s.replace('‰', '^{\\circ}\\mathrm{C}')
    # —— 空格坍塌 ——
    s = re.sub(r'\s*_\s*', '_', s)
    s = re.sub(r'\s*\^\s*', '^', s)
    s = re.sub(r'\{\s+', '{', s)
    s = re.sub(r'\s+\}', '}', s)
    # —— 坍塌后才能匹配的修复 ——
    s = s.replace('\\omega_{\\omega}', '\\omega')       # 速率选择器公式 ω 的重复下标
    s = s.replace('\\Delta v 0', '\\Delta v\\to 0')     # 极限符号 → 丢失（式 12-13 处）
    s = s.replace('\\overline {{\\nmid}}', '\\text{或}') # vy²/vz² 公式之间的「或」误识
    s = s.replace('\\overline{{\\nmid}}', '\\text{或}')
    s = s.replace('\\overline{\\nmid}', '\\text{或}')
    s = s.replace('\\mathcal {E}', '\\varepsilon')      # 平均能量 ℰ → ε（坍塌后形态）
    s = s.replace('\\mathcal {Y}', 'y')                 # 坐标 y 误识
    s = s.replace('_{\\mathrm {\\ell} ,}', '')          # x_ℓ, y_ℓ, z 的页码噪声
    s = s.replace('\\mathcal {H}', '')                  # 迁移现象段落末尾的乱码
    s = s.replace('\\stackrel {-} {v^{2}}', '\\overline{v^{2}}')   # 式(12-4) 方均速率上划线
    s = s.replace('\\stackrel {-} {\\lambda}', '\\bar{\\lambda}')  # 式(12-30) 平均自由程上划线
    s = s.replace('\\stackrel {\\_} {\\varepsilon}', '\\bar{\\varepsilon}')  # 平均能量上划线
    s = s.replace('\\stackrel {-} {\\varepsilon}', '\\bar{\\varepsilon}')
    s = s.replace('\\mathrm{\\Delta}_{\\mathrm{k}}', '\\mathrm{k}')  # ε_k 下标乱码
    s = s.replace('{H}\\mathrm{~}', '')                 # 例 1 残留的 H 乱码
    # OCR 把竖排分数识成 array：\left(\begin{array}…{a}\\{b}…\end{array}\right) → (a/b)
    s = re.sub(r'\\left\(\\begin\{array\}\{[rc]\}\{(.*?)\}\\\\\{(.*?)\}\\end\{array\}\\right\)',
               r'\\left(\\frac{\1}{\2}\\right)', s)
    s = s.replace('P a}', 'Pa}')
    s = s.replace('m o l', 'mol')
    s = s.replace('k g', 'kg')
    for _ in range(3):
        s = re.sub(r'(?<=[\d.])\s+(?=\d)', '', s)
    s = re.sub(r'(?<=\d)\s+(?=[.\-])', '', s)
    s = re.sub(r'(?<=\.)\s+(?=\d)', '', s)
    s = re.sub(r'[ \t]{2,}', ' ', s)
    return s.strip()

SUSPECT_TOKENS = ('\\rlap', '\\sharp', '\\mapsto', '\\varTheta', '\\nmid', '\\vartheta')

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
CN_NUM = '一二三四五六七八九十'

SECTION_TITLE_FIX = {
    '12.2': '物质的微观模型 统计规律性',
    '12.5': '能量均分定理 理想气体的内能',
}

def make_formula(latex_raw):
    latex = clean_display(latex_raw)
    blk = {'type': 'formula', 'latex': latex}
    mtag = re.search(r'\\tag\{([^}]+)\}', latex)
    if mtag:
        blk['label'] = '式（%s）' % mtag.group(1).strip()
        blk['latex'] = latex = re.sub(r'\\tag\{[^}]+\}', '', latex).strip()
    blk['latex'] = fix_garbled(latex, blk.get('label', ''))
    for tok in SUSPECT_TOKENS:
        if tok in blk['latex']:
            print('  [可疑公式] %s 含 %s：%s' % (blk.get('label', '（无编号）'), tok, blk['latex'][:80]), file=sys.stderr)
    return blk

def fix_garbled(latex, label):
    """OCR 损坏的公式，按原书内容修补（逐条与教材核对）。"""
    if label == '式（12-3a）':
        return r'p = \frac{1}{3}nm\overline{v^{2}}'
    if label == '式（12-8）':
        return (r'\bar{\varepsilon} = \bar{\varepsilon}_{\mathrm{kt}} + \bar{\varepsilon}_{\mathrm{kr}}'
                r' = \frac{1}{2}m\overline{v_{Cx}^{2}} + \frac{1}{2}m\overline{v_{Cy}^{2}} + \frac{1}{2}m\overline{v_{Cz}^{2}}'
                r' + \frac{1}{2}J_{y}\overline{\omega_{y}^{2}} + \frac{1}{2}J_{z}\overline{\omega_{z}^{2}}')
    if label == '式（12-10）':
        return (r'\bar{\varepsilon} = \bar{\varepsilon}_{\mathrm{kt}} + \bar{\varepsilon}_{\mathrm{kr}} + \bar{\varepsilon}_{\mathrm{v}}'
                r' = \frac{1}{2}m\overline{v_{Cx}^{2}} + \frac{1}{2}m\overline{v_{Cy}^{2}} + \frac{1}{2}m\overline{v_{Cz}^{2}}'
                r' + \frac{1}{2}J_{y}\overline{\omega_{y}^{2}} + \frac{1}{2}J_{z}\overline{\omega_{z}^{2}}'
                r' + \frac{1}{2}\mu\overline{v_{\mathrm{r}x}^{2}} + \frac{1}{2}k\overline{x^{2}}')
    if label == '式（12-11a）':
        return r'E_{\mathrm{m}} = \frac{i}{2}RT'
    if label == '式（12-18）':
        return r'v_{\mathrm{rms}} = \sqrt{\overline{v^{2}}} = \sqrt{\frac{3kT}{m}} = \sqrt{\frac{3RT}{M}}'
    if label == '式（12-25a）':
        return r'z = \frac{kT}{mg}\ln\frac{p_{0}}{p}'
    if label == '式（12-29）':
        return r'\overline{\lambda} = \frac{1}{\sqrt{2}\pi d^{2}n}'
    if label == '式（12-35）':
        return (r'\begin{gathered}'
                r'\eta = \frac{1}{3}\rho\bar{v}\bar{\lambda} \\'
                r'\kappa = \frac{1}{3}\rho\bar{v}\bar{\lambda}\,\frac{C_{V,\mathrm{m}}}{M} \\'
                r'D = \frac{1}{3}\bar{v}\bar{\lambda}'
                r'\end{gathered}')
    return latex

def parse(md_lines):
    blocks = []
    i, n = 0, len(md_lines)
    cur_section = '12.0'

    def flush_para(buf):
        if not buf:
            return
        text = ' '.join(x.strip() for x in buf if x.strip())
        if text:
            blocks.append({'type': 'text', 'html': '<p>%s</p>' % clean_text(text)})
        buf.clear()

    while i < n:
        line = md_lines[i].rstrip()
        st = line.strip()

        if not st:
            i += 1
            continue

        if st in ('问题', '习题'):
            break                                    # 题库部分由人工精选，不自动转

        # ---- 标题 ----
        if st.startswith('## '):
            h = st[3:].strip()
            msec = re.match(r'^12-(\d+)\s*(.*)$', h)
            if h.startswith('第十二章'):
                i += 1; continue
            if h in ('问题', '习题'):
                break
            if msec:
                cur_section = '12.' + msec.group(1)
                title = SECTION_TITLE_FIX.get(cur_section, msec.group(2).strip())
                blocks.append({'type': 'section', 'number': cur_section, 'title': title})
                i += 1; continue
            mex = re.match(r'^例\s*(\d+)$', h)
            if mex:
                i = parse_example(md_lines, i + 1, blocks, cur_section, mex.group(1))
                continue
            msub = re.match(r'^[\\\*]*\s*([%s])、\s*(.*)$' % CN_NUM, h)
            if msub:
                blocks.append({'type': 'text',
                               'html': '<h3>%s、%s</h3>' % (msub.group(1), clean_text(msub.group(2)))})
                i += 1; continue
            blocks.append({'type': 'text', 'html': '<h3>%s</h3>' % clean_text(h)})
            i += 1; continue

        # ---- 展示公式 ----
        if st.startswith('$$') and st.endswith('$$') and len(st) > 4:
            blocks.append(make_formula(st[2:-2]))
            i += 1; continue

        if st.startswith('$$'):
            buf = [st[2:]]
            i += 1
            while i < n and '$$' not in md_lines[i]:
                buf.append(md_lines[i]); i += 1
            if i < n:
                buf.append(md_lines[i].split('$$')[0]); i += 1
            blocks.append(make_formula(' '.join(buf)))
            continue

        # ---- 图片 ----
        mimg = re.match(r'^!\[\]\((figures/[^)]+)\)', st)
        if mimg:
            src = mimg.group(1)
            name = Path(src).name
            cap_parts = []
            j = i + 1
            while j < n:
                s2 = md_lines[j].strip()
                if not s2:
                    j += 1
                    if cap_parts: break
                    continue
                if re.match(r'^\([a-z]\)$', s2) or re.match(r'^(图|表)\s*12-', s2):
                    cap_parts.append(s2); j += 1
                    if re.match(r'^(图|表)\s*12-', s2): break
                    continue
                break
            blocks.append({'type': 'figure',
                           'src': 'assets/images/ch12/%s' % name,
                           'caption': clean_text(' '.join(cap_parts)) if cap_parts else None,
                           '_srcfile': src})
            i = j; continue

        # ---- 表格（LaTeX 环境，丢弃并记录）----
        if '\\begin{table}' in st or '\\begin{tabular}' in st:
            while i < n and '\\end{table}' not in md_lines[i] and '\\end{tabular}' not in md_lines[i]:
                i += 1
            i += 1
            print('  [跳过] LaTeX 表格环境（原书表格，建议后续人工补录）', file=sys.stderr)
            continue

        # ---- 普通段落 ----
        buf = [st]
        i += 1
        while i < n:
            s2 = md_lines[i].strip()
            if (not s2 or s2.startswith('## ') or s2.startswith('$$')
                    or s2.startswith('![') or '\\begin{table}' in s2):
                break
            buf.append(s2); i += 1
        flush_para(buf)

    return blocks

EXAMPLE_DROP_PARTS = {'暗星云'}   # 例题中的页边照片题注（照片未提取到）

def parse_example(lines, i, blocks, cur_section, num):
    prob_parts, sol_parts, in_sol = [], [], False
    n = len(lines)
    while i < n:
        st = lines[i].strip()
        if st.startswith('## '):
            break
        if st:
            if not in_sol and re.match(r'^解[（(\s]', st):
                in_sol = True
            (sol_parts if in_sol else prob_parts).append(st)
        i += 1

    def to_html(parts):
        out = []
        for p in parts:
            if p in EXAMPLE_DROP_PARTS:
                continue
            if p.startswith('$$') and p.endswith('$$') and len(p) > 4:
                out.append('$$' + clean_display(p[2:-2]) + '$$')
            elif p.startswith('!['):
                m = re.match(r'^!\[\]\((figures/[^)]+)\)', p)
                if m:
                    name = Path(m.group(1)).name
                    out.append('<img src="assets/images/ch12/%s" style="max-width:60%%">' % name)
                    copied_figs.add('figures/' + name)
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

# ============================================================
# 人工修补区（OCR 结构性问题）
# ============================================================
# 12-4 节：OCR 在「……相比较，可得」之后整段丢失（式 12-5、12-6 及方均根速率推导），按原书补写
FIX_124_BLOCKS = [
    {'type': 'formula', 'latex': r'\overline{\varepsilon}_{\mathrm{kt}} = \frac{1}{2}m\overline{v^{2}} = \frac{3}{2}kT',
     'label': '式（12-5）'},
    {'type': 'text', 'html': '<p>［编者补写：原书 OCR 此处公式缺失，按原书内容补上］上式表明，理想气体分子的平均平动动能只与温度有关，并与热力学温度成正比——这就是温度的微观本质。由式（12-5）还可得到气体分子的方均根速率</p>'},
    {'type': 'formula', 'latex': r'v_{\mathrm{rms}} = \sqrt{\overline{v^{2}}} = \sqrt{\frac{3kT}{m}} = \sqrt{\frac{3RT}{M}}',
     'label': '式（12-6）'},
]

# 12-3 节：OCR 把「相继两次碰撞……各向同性」整段重复了一遍，解析前去重
def drop_duplicate(lines):
    out, skip = [], False
    for l in lines:
        if not skip and l.strip().startswith('子与面'):
            skip = True
        if skip:
            if 'frac { 1 } { 3 }' in l and 'overline' in l:
                skip = False          # 重复段结束于第二个各向同性公式（含本行）
            continue
        out.append(l)
    return out

# ============================================================
# 人工精选区：苏格拉底话题（取自教材「问题」）与作业（取自教材「习题」）
# ============================================================
INTRO = {
    'type': 'intro',
    'summary': '本章从物质的微观结构出发，运用统计方法研究大量气体分子的热运动规律：平衡态与理想气体物态方程、热力学第零定律，理想气体的压强公式与温度的微观本质，能量均分定理与理想气体的内能，麦克斯韦速率分布律与三种统计速率，玻耳兹曼能量分布律与等温气压公式，分子的平均碰撞频率与平均自由程，气体的迁移现象，以及实际气体的范德瓦耳斯方程。',
    'prerequisites': ['牛顿力学（动量定理、弹性碰撞）', '概率与统计的初步概念'],
    'objectives': ['会用理想气体物态方程的几种形式进行计算', '理解压强与温度的微观本质，掌握压强公式', '掌握能量均分定理，会算理想气体的内能', '理解麦克斯韦速率分布律，会算三种统计速率', '理解平均碰撞频率与平均自由程，了解三种迁移现象与范德瓦耳斯修正']
}

SOCRATIC = {
    'type': 'socratic',
    'chapter': '12 气体动理论',
    'sessions': [
        {'label': '第 1 次课讨论（12-1 ～ 12-4：物态方程与压强的微观意义）',
         'topics': [
            {'title': '从物态方程推出三条实验定律（教材问题 12-1）',
             'question': '你能从理想气体物态方程 pV=νRT 出发，分别推出玻意耳定律、查理定律和盖吕萨克定律吗？提示：每条实验定律各自锁定了三个参量中的哪一个？试在上方的 P-V-T 曲面上找出对应的几何意义。'}
         ]},
        {'label': '第 2 次课讨论（12-5 ～ 12-6：能量均分与速率分布）',
         'topics': [
            {'title': '3kT/2 是分子的平动动能吗？（教材问题 12-7）',
             'question': '有人说「3kT/2 就是分子的平动动能」。这个说法严谨吗？提示：它是某一个分子的动能，还是大量分子的什么量？单个分子的平动动能可以取任意值吗？结合麦克斯韦速率分布仿真器想一想。'}
         ]},
        {'label': '第 3 次课讨论（12-7 ～ 12-10：分布律应用·碰撞·迁移·实际气体）',
         'topics': [
            {'title': '回应克劳修斯受到的质疑（教材 12-6 节「四」）',
             'question': '27 ℃ 时空气分子的平均速率有数百米每秒，可是在几米外打开一瓶酒精，为什么要过好几秒才能闻到酒香？这是否说明分子无规热运动的观点是错的？试用碰撞频率与平均自由程的概念回应这个质疑。'}
         ]},
    ]
}

HOMEWORK = {
    'type': 'homework',
    'title': '本章作业',
    'allowRetry': 2,
    'showAnswerAfter': True,
    'batches': [
        {'title': '第 1 次作业（12-1 ～ 12-4：物态方程·压强与温度的微观意义）',
         'dueDate': '2026-08-25T23:59:59+08:00',
         'items': [
            {'type': 'choice',
             'question': '［教材习题 12-1］处于平衡状态的一瓶氦气和一瓶氮气，分子数密度相同，分子的平均平动动能也相同，则它们（　）（原书题面两处「氮气」其一为 OCR 误识，按「氦气、氮气」理解）',
             'options': ['温度、压强都不相同', '温度相同，但氦气压强大于氮气的压强',
                         '温度、压强都相同', '温度相同，但氦气压强小于氮气的压强'],
             'answer': 2,
             'explanation': '选 C。分子平均平动动能 ε̄=3kT/2 相同 ⇒ 温度相同；再由 p=nkT，n 与 T 都相同 ⇒ 压强相同。（答案册未收录 12-1～12-5 选择题答案，本答案按公式推定）'},
            {'type': 'fill',
             'question': '［教材习题 12-6］一打足气的自行车内胎，7.0 ℃ 时胎内空气压强为 4.0×10⁵ Pa，温度变为 37.0 ℃ 时胎内空气压强为多少？（设内胎容积不变，结果取 Pa 作单位）______ Pa',
             'blanks': [{'answer': '443000', 'tolerance': 3000}],
             'explanation': '等容过程 p/T 为常量：p₂ = p₁T₂/T₁ = 4.0×10⁵×310.15/280.15 ≈ 4.43×10⁵ Pa。（答案册：4.43×10⁵ Pa）'},
            {'type': 'calculation',
             'question': '［教材习题 12-7］湖面下 50.0 m 深处（温度 4.0 ℃）有一个体积 1.0×10⁻⁵ m³ 的空气泡升到湖面，湖面温度 17.0 ℃，求气泡到达湖面时的体积。（大气压 p₀=1.013×10⁵ Pa，水密度取 1.0×10³ kg/m³，g 取 9.8 m/s²）',
             'answer': 6.11e-5, 'unit': 'm³', 'tolerance': 5e-7,
             'solution': '湖底压强 p₁ = p₀+ρgh = 1.013×10⁵+1.0×10³×9.8×50.0 ≈ 5.91×10⁵ Pa。由 p₁V₁/T₁ = p₀V₂/T₂：V₂ = p₁V₁T₂/(p₀T₁) = 5.91×10⁵×1.0×10⁻⁵×290.15/(1.013×10⁵×277.15) ≈ 6.11×10⁻⁵ m³。（答案册：6.11×10⁻⁵ m³）'},
         ]},
        {'title': '第 2 次作业（12-5 ～ 12-6：能量均分·内能与麦克斯韦速率分布）',
         'dueDate': '2026-09-01T23:59:59+08:00',
         'items': [
            {'type': 'choice',
             'question': '［教材习题 12-2］1 mol 氦气和 1 mol 氧气（视为刚性双原子分子理想气体），温度为 T 时，其内能分别为（　）',
             'options': ['3RT/2，5kT/2', '3kT/2，5kT/2', '3RT/2，3RT/2', '3RT/2，5RT/2'],
             'answer': 3,
             'explanation': '选 D。1 mol 理想气体内能 E = iRT/2，用摩尔气体常量 R 而非 k；氦为单原子分子 i=3，氧为刚性双原子分子 i=5。（答案按公式推定，依据同上）'},
            {'type': 'fill',
             'question': '［教材习题 12-15］温度为 300.0 K 时，氢气分子的平均速率为 ______ m/s、方均根速率为 ______ m/s、最概然速率为 ______ m/s。（氢气摩尔质量取 2.0×10⁻³ kg/mol）',
             'blanks': [{'answer': '1780', 'tolerance': 20}, {'answer': '1930', 'tolerance': 20}, {'answer': '1580', 'tolerance': 20}],
             'explanation': 'v̄=√(8RT/πM)≈1780 m/s；v_rms=√(3RT/M)≈1930 m/s；v_p=√(2RT/M)≈1580 m/s。附：2.7 K 时约为 169、183、150 m/s。（答案册：1780、1930、1580 m/s）'},
            {'type': 'qa',
             'question': '［教材问题 12-8］在平衡状态时，有人说气体分子沿某一方向速度的平均值 v̄ₓ=0，也有人说 v̄ₓ≠0；v̄_y 和 v̄_z 也有同样的问题。你认为如何？',
             'rubric': '明确给出 v̄ₓ=v̄_y=v̄_z=0（2 分）；用平衡态下分子热运动各向同性（速度正负方向对称）加以论证（4 分）；区分「速度分量的平均值」与「方均速率/平均速率」，指出 √(v̄ₓ²)≠0（4 分）',
             'reference': 'v̄ₓ=v̄_y=v̄_z=0。平衡态下分子热运动各向同性，速度沿正、负方向出现的概率相等，矢量相加后平均值为零；但速度分量平方的平均值不为零，v̄ₓ²=v̄²/3，方均根速率也不为零。要区分「速度的平均」与「速率的统计值」。',
             'maxScore': 10},
         ]},
        {'title': '第 3 次作业（12-7 ～ 12-10：玻耳兹曼分布·碰撞自由程·迁移·范德瓦耳斯方程）',
         'dueDate': '2026-09-08T23:59:59+08:00',
         'items': [
            {'type': 'choice',
             'question': '［教材习题 12-4］体积不变的容器中贮有一定量理想气体，温度 T₀ 时分子的平均速率为 v̄₀、平均碰撞频率为 Z̄₀、平均自由程为 λ̄₀。当温度升高为 4T₀ 时，三者分别变为（　）',
             'options': ['v̄=4v̄₀，Z̄=4Z̄₀，λ̄=4λ̄₀', 'v̄=2v̄₀，Z̄=2Z̄₀，λ̄=λ̄₀',
                         'v̄=2v̄₀，Z̄=2Z̄₀，λ̄=4λ̄₀', 'v̄=4v̄₀，Z̄=2Z̄₀，λ̄=λ̄₀'],
             'answer': 1,
             'explanation': '选 B。v̄∝√T，T→4T 故 v̄→2v̄₀；体积不变则 n 不变，Z̄=√2πd²v̄n→2Z̄₀；λ̄=1/(√2πd²n) 与温度无关，保持不变。（答案按公式推定，依据同上）'},
            {'type': 'calculation',
             'question': '［教材习题 12-29］飞机在地面时机舱压力计指示 1.01×10⁵ Pa，到高空后降为 8.11×10⁴ Pa。设大气温度均为 27.0 ℃，求此时飞机距地面的高度。（空气摩尔质量取 2.89×10⁻² kg/mol，g 取 9.8 m/s²）',
             'answer': 1930, 'unit': 'm', 'tolerance': 20,
             'solution': '由等温气压公式 z = (RT/Mg)·ln(p₀/p) = (8.31×300.15/(2.89×10⁻²×9.8))×ln(1.01×10⁵/8.11×10⁴) ≈ 8.81×10³×0.219 ≈ 1.93×10³ m。（答案册：1.93×10³ m）'},
            {'type': 'calculation',
             'question': '［教材习题 12-35］一台普通冰箱等效于厚 90 mm、内表面积 5.6 m² 的软木盒子。关门后内部温度比外界低 22.2 K，若冰箱马达运行时间占比为 15%，求马达运行时冰箱内热量的迁移率（单位时间从冰箱内迁出的热量）。（软木热导率 κ=0.05 W/(m·K)）',
             'answer': 460, 'unit': 'W', 'tolerance': 5,
             'solution': '外界经软木传入的热流 ΔQ/Δt = κSΔT/Δx = 0.05×5.6×22.2/0.090 ≈ 69.1 W。马达只在 15% 的时间内运行，须把全天传入的热量在运行时段内迁出：P = 69.1/0.15 ≈ 460 W。（答案册：460 W）'},
         ]},
    ]
}

# ============================================================
# 配套视频（资源已核实：B 站 BV1eK4y1E7Cb《【大学物理】东北大学 马文蔚（高清版）》
# 全 89 集。?p=65/66/70 页面标题已逐条验证，p=67～69 由选集顺序推定。
# 编号说明：视频标题中的 12.x 是东北大学课程自己的讲次编号，与教材小节号
# （12-1～12-10）并不一一对应；卡片标题不显示讲次编号，以教材小节号标注覆盖范围。
# ============================================================
BVID_MWW = 'BV1eK4y1E7Cb'

def video_block(page, part_title, covers, duration, session):
    link = 'https://www.bilibili.com/video/%s?p=%d' % (BVID_MWW, page)
    return {'type': 'video', 'source': 'bilibili', 'bvid': BVID_MWW, 'page': page,
            'title': '📺 视频学习：' + part_title,
            'caption': ('东北大学《大学物理》MOOC 课堂录播（马文蔚《物理学》配套课程），%s 配套；'
                        '本讲对应教材 %s，时长 %s。'
                        '注意：视频标题里的 12.x 是该课程的讲次编号，与教材小节号不同，'
                        '请以本卡片标注的教材小节为准。'
                        '<a href="%s" target="_blank" rel="noopener">在 B 站打开本讲 ↗</a>'
                        '（嵌入加载失败、或想看弹幕与讲义时点此）'
                        ) % (session, covers, duration, link)}

# 交互积木插入位置：before_section → 在该节标题积木之前插入
INSERTS = {
    '12.1': [  # 章首：热学绪论（课程第 12.1 讲第一段，入门概览）
        video_block(66, '热学绪论', '全章入门概览（研究对象与方法）', '8:01', '第 1 次课'),
    ],
    '12.2': [  # 12-1 结束后：物态方程 3D 曲面 + 第 1 次课视频（课程 12.1 讲覆盖教材 12-1）
        {'type': 'interactive-3d', 'sceneId': 'pvt-surface',
         'title': 'P-V-T 状态曲面（Three.js）',
         'caption': '图 12-A　理想气体物态方程 pV=νRT 的三维曲面：拖拽旋转，等温线是曲面上的双曲线',
         'fallback': 'assets/images/pvt-fallback.svg', 'params': {}},
        video_block(65, '平衡态 理想气体物态方程',
                    '12-1 平衡态·理想气体物态方程·热力学第零定律', '31:05', '第 1 次课'),
    ],
    '12.3': [  # 12-2 结束后（课程 12.2 讲覆盖教材 12-2）
        video_block(67, '物质的微观模型及统计规律性', '12-2 物质的微观模型·统计规律性', '10:46', '第 1 次课'),
    ],
    '12.5': [  # 12-4 结束后（课程 12.3 讲覆盖教材 12-3、12-4）
        video_block(68, '压强公式和温度公式',
                    '12-3 理想气体的压强公式、12-4 温度的微观意义', '19:38', '第 1 次课'),
    ],
    '12.6': [  # 12-5 结束后（课程 12.4 讲覆盖教材 12-5）
        video_block(69, '能量均分定理 内能', '12-5 能量均分定理·理想气体的内能', '27:30', '第 2 次课'),
    ],
    '12.7': [  # 12-6 结束后：麦克斯韦分布仿真器 + 第 2 次课视频（课程 12.5 讲覆盖教材 12-6）
        {'type': 'simulation', 'simId': 'maxwell-dist',
         'title': '麦克斯韦速率分布仿真器',
         'hint': '拖动温度 T 与摩尔质量 M 滑块，观察分布曲线与三种特征速率（v_p、v̄、v_rms）的变化，验证「温度升高，曲线变平坦、峰值右移」，并比较三种速率的大小关系。'},
        video_block(70, '麦克斯韦气体分子速率分布律', '12-6 麦克斯韦速率分布律', '39:34', '第 2 次课'),
    ],
    # 12-7～12-10：该课程未讲授，不嵌视频（避免引入未经核实的资源）
}

# 12-10 结束后（正文末尾）：延伸阅读媒体组
TAIL_MEDIA = [
    {'type': 'divider'},
    {'type': 'embed',
     'src': 'https://phet.colorado.edu/sims/html/gas-properties/latest/gas-properties_zh_CN.html',
     'ratio': '16/10', 'title': 'PhET 气体性质虚拟实验（科罗拉多大学官方仿真）',
     'caption': '在 PhET 中压缩、加热气体，观察分子运动、压强与温度变化，直观验证本章的统计结论'},
]

# ============================================================
# 插图审查区（规则 3：24 张全部逐张目检；无残图需撤下）
# ============================================================
FIG_CAPTIONS = {
    'pages_150_200_3ea5aaa08b7d72120f914379207c2fe9ce552a2975f1a009264a0d5c0c2e70b7.png':
        '图 12-1 p-V 图上一点代表气体的一个平衡态',
    'pages_150_200_4bbf166f8db8563ab3c6bfe798424d9017d0b17719734b5347633349a4ceb31b.png':
        '图 12-2(a) 用测温计 C 分别与 A、B 接触检验热平衡',
    'pages_150_200_f3bf5baca431a5179f0aa028e241354c613ec2498a508528e8bf71c2e140d34c.png':
        '图 12-2(b) A、B 直接接触后无能量传递（热力学第零定律）',
    'pages_150_200_73f3508a396efbacb35dc2fb4fd2f1b159b43aa4411c58258adaf6c299a77617.png':
        '图 12-3 分子力 F 与分子间距 r 的关系曲线',
    'pages_150_200_44ee60d0ba809a9ba46296068276c998ff6dba3f92620e65ab164bdcac0b9917.png':
        '图 12-4 布朗运动：悬浮微粒的无规运动轨迹',
    'pages_150_200_e231678e41e2c1fc474cd7808bd3047f7bdec4ee87f8f698d21665fe61ab5531.png':
        '图 12-5 小球在伽尔顿板中的分布',
    'pages_150_200_8d55639d58ca3f6d2aedac520f557f07a4d173e6a745de1e3c1af685eafb4ceb.png':
        '图 12-6 理想气体压强公式的推导',
    'pages_200_250_596f3d93c6b99dd482ce67b248231d49b970f49ba0f6b2c2ba22ff302861c2a8.png':
        '图 12-7(a) 哑铃式（刚性）双原子分子模型',
    'pages_200_250_b0b0689462456d54922bbda40c29994eab41e02f825564f2a380eaf01c07cc31.png':
        '图 12-7(b) 哑铃式双原子分子的转动',
    'pages_200_250_7952d1d4cfffffc92aa20960b34522d7a1257dadc9426365c10085838e44574f.png':
        '图 12-8 非哑铃式双原子分子的振动',
    'pages_200_250_0906981958ea023d168eda92b88785bc1e043af3b1b5ead06fe05181db21368b.png':
        '图 12-9 测定气体分子速率分布的实验装置',
    'pages_200_250_c72ac5675ef4efdc1ddd9da418aa0a5f77f6d6f6df3ee6614e279a90adad282c.png':
        '图 12-10 分子速率分布的实验结果',
    'pages_200_250_7c424229debaf1320a543d87eeeef6b2f456785fb04af81d14a09ad2ef34647d.png':
        '图 12-11 f(v) 与 v 的关系和三种速率',
    'pages_200_250_1a45e9e58d3a8a7b727910c8ae63ac131865e136d03fa67a56343575744129c3.png':
        '图 12-12 氮气分子在两种温度下的速率分布',
    'pages_200_250_02bd03fe36037229a1266f94b3b8d239a8826e63a97f54d077b744aab678afa4.png':
        '图 12-13 分子数密度随高度递减与温度的关系',
    'pages_200_250_edb772b87e763411c505b4c67f16dc3231ed21ced52948cf429c95b66df21267.png':
        '图 12-14 分子碰撞的曲折路径',
    'pages_200_250_683b2a98bf7e2eea21a8a011eebe01c5753996305ddb53e114d8830282d705e4.png':
        '图 12-15 分子碰撞次数的计算',
    'pages_200_250_060c66f049ab9c9a76ecf638db329930115197010bb3b52fe28c3e157e74990f.png':
        '图 12-16 气体中各气层的流动速度不同',
    'pages_200_250_8f87b8d8b6538ec09e9ad643f90fc6a5816910d4769c0c6ef51e8a0407c90b52.png':
        '图 12-17 导出气体黏性力公式用图',
    'pages_200_250_eaedcf8d5b043c63c05984d024110692bc475bcab4eb3beb53b314f5ce4f5e1b.png':
        '图 12-18 导出气体热传导公式用图',
    'pages_200_250_f2cb3104031248b207dfbb54387d2aa44c62622e6f693d114d7a7cbe4fb0ad3a.png':
        '图 12-19 导出气体扩散公式用图',
    'pages_200_250_1e2f3d40d29fc7411679c7a0e31930ccff171e389a1985004c4476fce34bf9a6.png':
        '图 12-20(a) 分子中心的最小间距为 d',
    'pages_200_250_d0829b507155d0a5b3c9bcc3107743a47007028ce41dedf148e8cac5384987eb.png':
        '图 12-20(b) 估算 1 mol 气体分子占有的体积 b = N_A·d³',
    'pages_200_250_0033ed7adef4b386729ff5ebbbaf88a4ce1006e5b232a110feabe52284d2a2b8.png':
        '图 12-21 分子间因引力而产生的内压强 p_i',
}

# —— 第三轮目检：tex 臆造/简化重绘 → 换回 archive 教材原图扫描件 ——
FIG_SRC_REPLACE = {
    'pages_200_250_7c424229debaf1320a543d87eeeef6b2f456785fb04af81d14a09ad2ef34647d.png': 'fig12_11_original.png',   # 12-11
    'pages_200_250_1a45e9e58d3a8a7b727910c8ae63ac131865e136d03fa67a56343575744129c3.png': 'fig12_12_original.png',   # 12-12
    'pages_200_250_02bd03fe36037229a1266f94b3b8d239a8826e63a97f54d077b744aab678afa4.png': 'fig12_13_original.png',   # 12-13
    'pages_200_250_683b2a98bf7e2eea21a8a011eebe01c5753996305ddb53e114d8830282d705e4.png': 'fig12_15_original.png',   # 12-15
    'pages_200_250_060c66f049ab9c9a76ecf638db329930115197010bb3b52fe28c3e157e74990f.png': 'fig12_16_original.png',   # 12-16
    'pages_200_250_8f87b8d8b6538ec09e9ad643f90fc6a5816910d4769c0c6ef51e8a0407c90b52.png': 'fig12_17_original.png',   # 12-17
    'pages_200_250_0033ed7adef4b386729ff5ebbbaf88a4ce1006e5b232a110feabe52284d2a2b8.png': 'fig12_21_original.png',   # 12-21
    'pages_150_200_f3bf5baca431a5179f0aa028e241354c613ec2498a508528e8bf71c2e140d34c.png': 'fig12_2b_original.png',   # 12-2(b)
    'pages_150_200_73f3508a396efbacb35dc2fb4fd2f1b159b43aa4411c58258adaf6c299a77617.png': 'fig12_3_original.png',   # 12-3
    'pages_150_200_e231678e41e2c1fc474cd7808bd3047f7bdec4ee87f8f698d21665fe61ab5531.png': 'fig12_5_original.png',   # 12-5
    'pages_200_250_b0b0689462456d54922bbda40c29994eab41e02f825564f2a380eaf01c07cc31.png': 'fig12_7b_original.png',   # 12-7(b)
    'pages_200_250_0906981958ea023d168eda92b88785bc1e043af3b1b5ead06fe05181db21368b.png': 'fig12_9_original.png',   # 12-9
}

# —— 第四轮复核：程序重绘图改为独立文件名引用（in-place 覆盖会被生成器 copy2 静默回退） ——
FIG_SRC_REDRAW = {
    'pages_150_200_3ea5aaa08b7d72120f914379207c2fe9ce552a2975f1a009264a0d5c0c2e70b7.png': 'fig12_1_redraw.png',
    'pages_150_200_44ee60d0ba809a9ba46296068276c998ff6dba3f92620e65ab164bdcac0b9917.png': 'fig12_4_redraw.png',
    'pages_200_250_c72ac5675ef4efdc1ddd9da418aa0a5f77f6d6f6df3ee6614e279a90adad282c.png': 'fig12_10_redraw.png',
}

FIG_REMOVE = set()   # 24 张目检全部通过，无撤图

# —— 断行题注遗留的孤儿段落 / 页边图题注，整段删除 ——
TEXT_DROP_RES = [
    r'^\([a-z]\)$',                          # 图 12-7、12-20 处游离的子图标记
    r'^温度下的速率分布$',                    # 图 12-12 题注第二行
    r'^流动速度不同$',                        # 图 12-16 题注第二行
    r'^公式用图$',                            # 图 12-17 题注第二行
    r'^扩散公式用图$',                        # 图 12-19 题注第二行
    r'^户外运动手表上的海拔高度显示$',         # 12-7 节页边照片题注（照片未提取到）
]

# —— 断行题注嵌进段落的修复（图 12-18：「热导 / 热传导公式用图 / 率的单位」）——
# —— 以及 OCR 字符级误识的定点修复（σ→v̄、Z→Z̄、λ→λ̄、ν→v、δ→ε̄ 等，均与教材原文核对）——
TEXT_FIX_PAIRS = [
    ('热导 热传导公式用图 率的单位', '热导率的单位'),
    ('$\\begin{array} {r} {\\left( \\mathrm {\\nabla}_{t + r + v} \\right) = {i} .} \\end{array}$', '$(t+r+v)=i$'),
    ('速度为ω，', '速度为 $\\vec{v}$，'),
    ('平均能量δ为3kT/2', '平均能量 $\\bar{\\varepsilon}$ 为 3kT/2'),
    ('平均速率σ', '平均速率 $\\bar{v}$'),
    ('平均碰撞频率Z与分子数密度', '平均碰撞频率 $\\bar{Z}$ 与分子数密度'),
    ('分子 $\\stackrel {\\sim} {Z}\\overline {{v}}$ 直径', '分子直径'),
    ('平均碰撞频率，用Z表示。分子在连续两次碰撞间所经过的路程的平均值叫做平均自由程， $\\overline {{Z}}$ 用λ表示。',
     '平均碰撞频率，用 $\\bar{Z}$ 表示。分子在连续两次碰撞间所经过的路程的平均值叫做平均自由程，用 $\\bar{\\lambda}$ 表示。'),
    ('平均碰撞频率Z的数量级为 $\\bar {Z}10^{9} \\ \\mathrm {s}^{- 1}$',
     '平均碰撞频率 $\\bar{Z}$ 的数量级为 $10^{9}\\ \\mathrm{s}^{-1}$'),
    ('只有分子速率ν满足', '只有分子速率 $v$ 满足'),
    ('从f(v)与ν的关系曲线', '从 $f(v)$ 与 $v$ 的关系曲线'),
    ('分布函数f(v)与 ν的关系', '分布函数 $f(v)$ 与 $v$ 的关系'),
    ('式中J为双原子分子绕过点C的γ轴或z轴的转动惯量，ω,和ω₂分别为双 $\\omega_{y}\\omega_{z}$ 原子分子绕过点C的y轴和z轴的角速度',
     '式中 $J_{y}$、$J_{z}$ 为双原子分子绕过点 C 的 y 轴或 z 轴的转动惯量，$\\omega_{y}$ 和 $\\omega_{z}$ 分别为绕 y 轴和 z 轴的角速度'),
    ('$x_{\\cdot \\mathcal {Y} , z}$ 轴上的分量', '$x$、$y$、$z$ 轴上的分量'),
    ('$\\frac {1} {2} \\mu \\overline {{v_{\\mathrm {r} x}^{2}}}$ 是平均振动动能①,其中μ是双 $\\mu$ 式中v是两原子沿x轴的相对速度，所以 $v_{{\\mathrm {r}} x}$ 原子分子的约化质量(又称折合质量)；x是两原子振动的相对位移，kx $\\frac {1} {2} k \\overline {{x^{2}}}$ 是平均振动势能。',
     '$\\frac{1}{2}\\mu\\overline{v_{\\mathrm{r}x}^{2}}$ 是平均振动动能，式中 $v_{\\mathrm{r}x}$ 是两原子沿 x 轴的相对速度，μ 是双原子分子的约化质量（又称折合质量）；x 是两原子振动的相对位移，$\\frac{1}{2}k\\overline{x^{2}}$ 是平均振动势能。'),
    ('相对应的速率叫做最概然速率，并用v表示(图12-11).v的物理意义是：如把气 ${v}_{\\textup {p}}\\cdot {v}_{\\mathrm {p}}$ 体分子的速率分成许多相等速率间隔，则气体在一定温度下分布在最概然速率$v_{\\mathrm {{p}}}$ 附近单位速率区间内的相对分子数最多。也就是说，分子分布在v附近的概率 $v_{\\mathrm {{p}}}$ 最大。',
     '相对应的速率叫做最概然速率，并用 $v_{\\mathrm{p}}$ 表示（图 12-11）。$v_{\\mathrm{p}}$ 的物理意义是：如把气体分子的速率分成许多相等速率间隔，则气体在一定温度下分布在最概然速率 $v_{\\mathrm{p}}$ 附近单位速率区间内的相对分子数最多；也就是说，分子分布在 $v_{\\mathrm{p}}$ 附近的概率最大。'),
]

def audit_figures(blocks):
    """插图审查后处理：换注 → 清孤儿子图题注 → 段落内嵌题注修复。"""
    out = []
    for b in blocks:
        if b['type'] == 'figure':
            nm = Path(b.get('src', '')).name
            if nm in FIG_REMOVE:
                print('  [插图审查] 撤下残缺/存疑图：%s' % nm[:24], file=sys.stderr)
                continue
            if nm in FIG_SRC_REDRAW:
                print('  [插图审查] 重绘图引用独立文件：%s' % nm[:24], file=sys.stderr)
                b['src'] = 'assets/images/ch12/%s' % FIG_SRC_REDRAW[nm]
            if nm in FIG_SRC_REPLACE:
                print('  [插图审查] tex 重绘换 archive 原图：%s' % nm[:24], file=sys.stderr)
                b['src'] = 'assets/images/ch12/%s' % FIG_SRC_REPLACE[nm]
                cap = FIG_CAPTIONS.get(nm)
                if cap:
                    b['caption'] = cap + '（archive 教材原图扫描件；第三轮目检撤下 tex 重绘）'
            elif nm in FIG_CAPTIONS:
                b['caption'] = FIG_CAPTIONS[nm]
        if b['type'] == 'text':
            for old, new in TEXT_FIX_PAIRS:
                if old in b.get('html', ''):
                    b['html'] = b['html'].replace(old, new)
                    print('  [插图审查] 修复段落内嵌题注：%s' % old[:16], file=sys.stderr)
        out.append(b)

    final = []
    for b in out:
        if b['type'] == 'text':
            m = re.match(r'^<p>(.*)</p>$', b.get('html', ''), re.S)
            if m and any(re.match(r, m.group(1).strip()) for r in TEXT_DROP_RES):
                print('  [插图审查] 删除孤立题注段落：%s' % m.group(1)[:30], file=sys.stderr)
                continue
        final.append(b)
    return final

copied_figs = set()

def main():
    lines = MD.read_text(encoding='utf-8').splitlines()
    lines = drop_duplicate(lines)
    blocks = parse(lines)

    # ---- 人工修补：12-4 节公式缺失，在 12.5 节标题前补式(12-5)、式(12-6) ----
    for idx, b in enumerate(blocks):
        if b['type'] == 'section' and b['number'] == '12.5':
            blocks[idx:idx] = FIX_124_BLOCKS
            break

    # ---- 插图审查 ----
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
    nfig = 0
    for b in out:
        if '_srcfile' in b:
            src = MD.parent / b['_srcfile']
            if src.exists():
                shutil.copy2(src, ASSET / Path(b['_srcfile']).name)
                copied_figs.add(b['_srcfile']); nfig += 1
            del b['_srcfile']
    for b in out:
        if b['type'] == 'example':
            for fld in ('problem',):
                for m in re.finditer(r'assets/images/ch12/([a-z0-9_.]+)', b.get(fld, '')):
                    src = FIGDIR / m.group(1)
                    if src.exists():
                        shutil.copy2(src, ASSET / m.group(1)); nfig += 1
            for step in b.get('solution_steps', []):
                for m in re.finditer(r'assets/images/ch12/([a-z0-9_.]+)', step):
                    src = FIGDIR / m.group(1)
                    if src.exists():
                        shutil.copy2(src, ASSET / m.group(1)); nfig += 1

    doc = {
        'id': 'ch12',
        'title': '气体动理论',
        'subject': 'thermal',
        'chapter': 12,
        'week': 'Week 5',
        'difficulty': '★★★☆☆（统计观念抽象，数学要求低）',
        'source': '马文蔚《物理学》第七版 第十二章（OCR fixed 版转换 + 人工精选作业）',
        'prev': {'id': 'ch11', 'number': 11, 'title': '光学'},
        'next': {'id': 'ch13', 'number': 13, 'title': '热力学基础'},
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
