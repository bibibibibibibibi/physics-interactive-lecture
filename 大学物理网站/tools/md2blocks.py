#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
md2blocks.py — 马文蔚《物理学》第 13 章 OCR(fixed 版) → 积木 JSON 转换器

输入：大学物理课本ocr工程/vol2/chapters_vol2/13_第十三章_热力学基础_fixed.md
输出：data/chapters/ch13.json
另：拷贝全部引用插图到 assets/images/ch13/

结构映射：
  ## 13-N xxx      → section 积木
  ## 一、/二、…    → text 积木（<h3> 小标题）
  ## 例N           → example 积木（按「解」字拆分题目与分步详解）
  $$ … $$          → formula 积木（\tag{13-x} 提取为公式编号标签）
  ![](figures/…)   → figure 积木（图 13-x 说明文字自动吸附）
  普通段落          → text 积木（行内 $…$ 公式保留）
  「问题」「习题」  → 不自动转换；苏格拉底话题与作业题由 CURATED 区人工精选

OCR 清洗：见 clean_math()，全部规则有注释。
人工修补：见 FIXES 区（13-4 节标题缺失等 OCR 结构性问题）。
"""
import json, re, shutil, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MD = ROOT / "大学物理课本ocr工程/vol2/chapters_vol2/13_第十三章_热力学基础_fixed.md"
FIGDIR = MD.parent / "figures"
OUT = ROOT / "data/chapters/ch13.json"
ASSET = ROOT / "assets/images/ch13"

# ============================================================
# OCR 数学清洗
# ============================================================
def clean_math(m: str) -> str:
    s = m
    # —— 结构性乱码 ——
    s = s.replace('\\scriptscriptstyle', '')          # OCR 噪声命令（KaTeX 不支持）
    s = s.replace('\\setminus', ',')                  # 物态参量列举被误识为集合差
    s = s.replace('\\textnormal', '\\mathrm')
    s = s.replace('\\normalfont', '')                 # KaTeX 不支持
    s = s.replace('\\mathbf', '\\mathrm')             # 单位被加粗
    s = s.replace('\\boldsymbol', '')                 # 斜体被误加粗
    s = s.replace('\\mathbb{W}', 'W')                 # 功 W 被误识为黑板体
    s = s.replace('\\mathbb W', 'W')
    s = s.replace('\\mathbb', '')                     # 本章 \mathbb 均为 W 的误识（兜底）
    s = s.replace('{\\cal V}', 'V').replace('\\cal V', 'V')   # \cal 已淘汰
    s = s.replace('\\mathfrak{o}', '0')               # T_0 的下标 0 误识
    s = s.replace('\\mathfrak{s}', 'a')               # Δp_a（绝热）的下标 a 误识
    s = s.replace('\\mathfrak', '')
    # —— 下标误识 ——
    s = s.replace('\\imath', '1')                     # T_1 的下标 1
    s = re.sub(r'_\s*\\tau\b', '_{T}', s)             # W_T/Q_T 的 T 误识为 τ
    s = re.sub(r'_\s*\{\s*\\tau\s*\}', '_{T}', s)
    s = re.sub(r'_\s*\{\s*r\s*\}', '_{T}', s)         # Q_r → Q_T（τ 的另一种误识）
    s = re.sub(r'(C\s*_\s*\{+)\s*\\nu', r'\1V', s)    # C_V 的 V 误识为 ν
    # —— 温度单位 ——
    s = s.replace('\\textdegree', '^\\circ')          # ℃ 的 OCR 形式
    s = s.replace('‰', '^{\\circ}\\mathrm{C}')        # ℃ 的另一种误识
    # —— 空格坍塌（OCR 在数学里插入大量空格）——
    s = re.sub(r'\s*_\s*', '_', s)
    s = re.sub(r'\s*\^\s*', '^', s)
    s = re.sub(r'\{\s+', '{', s)
    s = re.sub(r'\s+\}', '}', s)
    # —— 坍塌后才能匹配的修复 ——
    s = s.replace('\\int_{\\nu', '\\int_{V')          # 积分上下限 V₁V₂ 误识为 ν
    s = s.replace('^{\\nu_{', '^{V_{')                # 积分上限的第二种形态
    s = s.replace('Q_{{\\nu}', 'Q_{{V}')              # Q_V,m 的 V 误识
    s = s.replace('C_{{\\nu}', 'C_{{V}')
    s = s.replace('Q_{\\nu}', 'Q_{V}')
    s = s.replace('C_{\\nu}', 'C_{V}')
    s = s.replace('\\rho_{\\vec{\\mu}\\vec{\\kappa}}', '\\rho_{汽}')   # 例 3：水/汽密度乱码
    s = s.replace('\\rho_{\\vec{\\jmath}}', '\\rho_{水}')
    s = s.replace('\\rho_{\\rlap/_{x}}', '\\rho_{水}')
    s = s.replace('\\rho_{\\ddagger}', '\\rho_{汽}')
    s = s.replace('\\rho_{\\ast\\ast}', '\\rho_{汽}')
    s = s.replace('\\rho_{\\#\\#}', '\\rho_{汽}')
    s = s.replace('\\rho_{\\ast}', '\\rho_{水}')
    s = s.replace('\\rho_{\\#}', '\\rho_{汽}')
    s = s.replace('P a}', 'Pa}')                      # 单位字母被拆开
    s = s.replace('m o l', 'mol')
    s = s.replace('k g', 'kg')
    for _ in range(3):                                # 数字串内空格：1 0 40 → 1040
        s = re.sub(r'(?<=[\d.])\s+(?=\d)', '', s)
    s = re.sub(r'(?<=\d)\s+(?=[.\-])', '', s)         # 1 3 - 2 → 13-2
    s = re.sub(r'(?<=\.)\s+(?=\d)', '', s)            # 1. 99 → 1.99
    s = re.sub(r'[ \t]{2,}', ' ', s)
    return s.strip()

def clean_text(t: str) -> str:
    """段落文本：清洗行内 $…$ 数学段，正文不动。"""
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

def make_formula(latex_raw):
    """展示公式积木：清洗 + 按标签/特征修补 OCR 完全损坏的公式。"""
    latex = clean_display(latex_raw)
    blk = {'type': 'formula', 'latex': latex}
    mtag = re.search(r'\\tag\{([^}]+)\}', latex)
    if mtag:
        blk['label'] = '式（%s）' % mtag.group(1).strip()
        blk['latex'] = latex = re.sub(r'\\tag\{[^}]+\}', '', latex).strip()
    blk['latex'] = fix_garbled(latex, blk.get('label', ''))
    return blk

def fix_garbled(latex, label):
    """OCR 完全损坏的公式，按原书内容修补。"""
    norm = re.sub(r'\s', '', latex)
    if label == '式（13-17a）':
        return r'pV^{\gamma} = \text{常量}'
    if label == '式（13-17b）':
        return r'TV^{\gamma-1} = \text{常量}'
    if label == '式（13-17c）':
        return r'p^{\gamma-1}T^{-\gamma} = \text{常量}'
    if label == '式（13-32）':
        # OCR 把「（可逆过程）」识别成 \overrightarrow{HJ}\dot{12}\ddot{12}… 乱码
        return r'S_{B} - S_{A} = \int_{A}^{B} \frac{\mathrm{d} Q}{T} \quad (\text{可逆过程})'
    if ('\\rlap' in latex or '\\varTheta' in latex) and '\\ln' in latex:
        return r'\gamma\ln V + \ln p = \text{常量}'
    if '\\sharp' in latex or '\\mapsto' in latex:
        if norm.startswith(r'pV^{\gamma}'):
            return r'pV^{\gamma} = \text{常量}'
        return r'pV = \text{常量}'
    return latex

def parse(md_lines):
    blocks = []
    i, n = 0, len(md_lines)
    cur_section = '13.0'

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

        # ---- 裸标题「问题」「习题」（OCR 丢失 ## 前缀）----
        if st in ('问题', '习题'):
            break                                    # 题库部分由人工精选，不自动转

        # ---- 标题 ----
        if st.startswith('## '):
            h = st[3:].strip()
            msec = re.match(r'^13-(\d)\s*(.*)$', h)
            if h.startswith('第十三章'):
                i += 1; continue
            if h in ('问题', '习题'):
                break                                # 题库部分由人工精选，不自动转
            if msec:
                cur_section = '13.' + msec.group(1)
                blocks.append({'type': 'section', 'number': cur_section,
                               'title': msec.group(2).strip()})
                i += 1; continue
            if h.startswith('水 13-9'):              # OCR：* → 水
                cur_section = '13.9'
                blocks.append({'type': 'section', 'number': '13.9',
                               'title': '信息熵简介（选读）'})
                i += 1; continue
            mex = re.match(r'^例\s*(\d+)$', h)
            if mex:                                  # 例题积木
                i = parse_example(md_lines, i + 1, blocks, cur_section, mex.group(1))
                continue
            msub = re.match(r'^[\\\*]*\s*([%s])、\s*(.*)$' % CN_NUM, h)
            if msub:
                blocks.append({'type': 'text',
                               'html': '<h3>%s、%s</h3>' % (msub.group(1), clean_text(msub.group(2)))})
                i += 1; continue
            # 兜底：无法识别的标题按小标题处理
            blocks.append({'type': 'text', 'html': '<h3>%s</h3>' % clean_text(h)})
            i += 1; continue

        # ---- 展示公式（单行 $$…$$）----
        if st.startswith('$$') and st.endswith('$$') and len(st) > 4:
            blocks.append(make_formula(st[2:-2]))
            i += 1; continue

        # ---- 多行 $$ 公式 ----
        if st.startswith('$$'):
            buf = [st[2:]]
            i += 1
            while i < n and '$$' not in md_lines[i]:
                buf.append(md_lines[i]); i += 1
            if i < n:
                buf.append(md_lines[i].split('$$')[0]); i += 1
            blocks.append(make_formula(' '.join(buf)))
            continue

        # ---- 图片（可带 (a)(b) 与图题）----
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
                if re.match(r'^\([a-z]\)$', s2) or re.match(r'^(图|表)\s*13-', s2):
                    cap_parts.append(s2); j += 1
                    if re.match(r'^(图|表)\s*13-', s2): break
                    continue
                break
            blocks.append({'type': 'figure',
                           'src': 'assets/images/ch13/%s' % name,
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

def parse_example(lines, i, blocks, cur_section, num):
    """例N：按「解」字拆分题目与详解；详解按段落/公式拆为分步。"""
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
            if p.startswith('$$') and p.endswith('$$') and len(p) > 4:
                out.append('$$' + clean_display(p[2:-2]) + '$$')
            elif p.startswith('!['):
                m = re.match(r'^!\[\]\((figures/[^)]+)\)', p)
                if m:
                    name = Path(m.group(1)).name
                    out.append('<img src="assets/images/ch13/%s" style="max-width:60%%">' % name)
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
# OCR 结构去重（13-5 节：图 13-17 段落 + 式 13-20 被重复一遍）
# ============================================================
def drop_duplicates_13(lines):
    """第二次出现的「如图13-17(a)所示…」整段（含式 13-20、蒸汽机段、(a)(b) 题注）删除；
    但保留其中被挂错位置的图 13-16（cec964dc，由插图审查归位）。另删「冷机(也叫热泵)」残句。"""
    out, seen, skip = [], False, False
    for l in lines:
        st = l.strip()
        if st.startswith('如图13-17(a)所示'):
            if seen:
                skip = True          # 第二次出现 → 进入跳过
            else:
                seen = True
        if skip:
            if 'cec964dc' in st:
                out.append(l)        # 保留挂错的图 13-16，交给插图审查归位
            if st == '(b) 蒸汽机的示意图':
                skip = False         # 重复段结束
            continue
        if st.startswith('冷机(也叫热泵)'):
            continue                 # 重复段夹带的残句
        out.append(l)
    return out

# ============================================================
# 人工修补区（OCR 结构性问题）
# ============================================================
TAG_1314 = '\\tag{13-14}'
FIX_134_BLOCKS = [
    {'type': 'section', 'number': '13.4', 'title': '理想气体的等温过程与绝热过程'},
    {'type': 'text', 'html': '<h3>一、等温过程</h3>'},
    {'type': 'text', 'html': r'<p><em>［编者补写：原书 OCR 此处缺文］</em>等温过程中气体温度保持不变，内能不变（$\Delta U = 0$）。由热力学第一定律，气体从恒温热源吸收的热量全部用于对外做功。对准静态等温过程，由 $pV=\nu RT$ 代入功的积分式 $W=\int p\,\mathrm{d}V$，即得：</p>'},
]

# ============================================================
# 人工精选区：苏格拉底话题（取自教材「问题」）与作业（取自教材「习题」）
# ============================================================
INTRO = {
    'type': 'intro',
    'summary': '本章从能量观点出发，以大量实验观测为基础，研究物质热现象的宏观基本规律及其应用：准静态过程、功、热量、内能等基本概念，热力学第一定律及其对理想气体各等值过程的应用，理想气体的摩尔热容，循环过程及其效率，卡诺循环，热力学第二定律，熵和熵增加原理，以及热力学第二定律的统计意义。',
    'prerequisites': ['第 12 章 气体动理论（理想气体物态方程、内能、能量均分定理）', '微积分基础（简单积分）'],
    'objectives': ['理解准静态过程，会用 p-V 图计算过程功', '掌握热力学第一定律并能对四种等值过程与绝热过程列方程', '理解摩尔热容与迈耶公式，会算等容/等压过程的热量', '会计算循环效率，理解卡诺定理与制冷系数', '理解热力学第二定律两种表述、熵的概念与熵增原理']
}

SOCRATIC = {
    'type': 'socratic',
    'chapter': '13 热力学基础',
    # 按授课进度：每次课一个讨论话题，与作业批次同节奏
    'sessions': [
        {'label': '第 1 次课讨论（13-1 ～ 13-4：热力学第一定律与等值过程）',
         'topics': [
            {'title': '从 p-V 图比较三种过程的功（教材问题 13-9）',
             'question': '一定量的理想气体分别经绝热、等温和等压过程膨胀相同的体积。试从 p-V 图上比较这三种过程做功的差异，并解释：为什么绝热过程的功最小？建议先在上方 P-V 模拟器里亲手画一画。'}
         ]},
        {'label': '第 2 次课讨论（13-5：循环过程与卡诺循环）',
         'topics': [
            {'title': '循环包围的面积越大，效率就越高吗？（教材问题 13-13）',
             'question': '有人说：循环过程中系统对外做的净功等于 p-V 图中封闭曲线包围的面积，所以面积越大，循环效率就越高。这个说法对吗？提示：效率 η 的定义里除了净功 W 还有什么量？两个循环面积相同，效率一定相同吗？'}
         ]},
        {'label': '第 3 次课讨论（13-6 ～ 13-9：热力学第二定律与熵）',
         'topics': [
            {'title': '热水变凉，熵减少，违反熵增原理吗？（教材问题 13-23）',
             'question': '一杯热水放在空气中，不断散热，温度降低，熵减少。这是否违反热力学第二定律？提示：熵增原理的适用前提是什么系统？热水是不是孤立系统？把空气算进来会怎样？'}
         ]},
    ]
}

HOMEWORK = {
    'type': 'homework',
    'title': '本章作业',
    'allowRetry': 2,
    'showAnswerAfter': True,
    # 第 13 章一次课讲不完，作业按小节进度分批次：每批独立提交、独立暂存、独立计重做次数
    'batches': [
        {'title': '第 1 次作业（13-1 ～ 13-4：热力学第一定律与等值/绝热过程）',
         'dueDate': '2026-09-08T23:59:59+08:00',
         'items': [
            {'type': 'choice',
             'question': '［教材习题 13-3］两个相同的刚性容器，一个盛氢气、一个盛氦气（均视为刚性分子理想气体），开始时压强和温度都相同。现将 3 J 热量传给氦气使其升高一定温度，若使氢气也升高同样温度，应向氢气传递的热量为（　）',
             'options': ['6 J', '3 J', '5 J', '10 J'],
             'answer': 2,
             'explanation': '选 C（5 J）。等容过程 Q = nC_V ΔT。同 p、V、T 故 n 相同；氦气为单原子分子 C_V=3R/2，氢气为双原子分子 C_V=5R/2，故 Q_氢/Q_氦 = 5/3，Q_氢 = 3×5/3 = 5 J。'},
            {'type': 'fill',
             'question': '［教材习题 13-11］一定量的空气吸收 1.71×10³ J 的热量，并在 1.0×10⁵ Pa 下从 1.0×10⁻² m³ 膨胀到 1.5×10⁻² m³。空气对外做功 ______ J；内能改变 ______ J。',
             'blanks': [{'answer': '500', 'tolerance': 10}, {'answer': '1210', 'tolerance': 20}],
             'explanation': 'W = pΔV = 1.0×10⁵×0.5×10⁻² = 500 J；ΔU = Q−W = 1710−500 = 1210 J。（答案册：5.0×10² J，1.21×10³ J）'},
            {'type': 'calculation',
             'question': '［教材习题 13-8］委内瑞拉的安赫尔瀑布高 979 m。若水下落过程中重力做功的 50% 转化为热量使水温升高，求水从顶部落到底部产生的温差（水的比热容 c = 4.18×10³ J/(kg·K)，g 取 9.8 m/s²）。',
             'answer': 1.15, 'unit': 'K', 'tolerance': 0.05,
             'solution': 'mgh×50% = mcΔT，ΔT = 0.5×9.8×979/4.18×10³ ≈ 1.15 K。（答案册：1.15 K）'},
         ]},
        {'title': '第 2 次作业（13-5：循环过程与卡诺循环，附等值过程计算巩固）',
         'dueDate': '2026-09-15T23:59:59+08:00',
         'items': [
            {'type': 'choice',
             'question': '［教材习题 13-5］一台工作于 327 ℃ 与 27 ℃ 两热源之间的卡诺热机，每循环吸热 2000 J，则对外做功（　）',
             'options': ['2000 J', '1000 J', '4000 J', '500 J'],
             'answer': 1,
             'explanation': '选 B（1000 J）。T₁=600 K、T₂=300 K，η = 1−T₂/T₁ = 50%，W = ηQ₁ = 1000 J。'},
            {'type': 'fill',
             'question': '［教材习题 13-14］压强 1.0×10⁵ Pa、体积 1.0×10⁻³ m³ 的氧气自 0 ℃ 加热到 100 ℃。等压过程需要热量 ______ J；等容过程需要热量 ______ J。（氧气 C_V=5R/2，C_p=7R/2，R=8.31 J/(mol·K)，T₀ 取 273 K）',
             'blanks': [{'answer': '128', 'tolerance': 2}, {'answer': '91.5', 'tolerance': 2}],
             'explanation': 'n = pV/RT₀ ≈ 0.0440 mol。等压 Q_p = nC_pΔT ≈ 128 J；等容 Q_V = nC_VΔT ≈ 91.5 J。另可算等压做功 W = nRΔT ≈ 36.6 J，等容做功为 0。（答案册：128.1 J，91.5 J；36.6 J，0）'},
            {'type': 'calculation',
             'question': '［教材习题 13-10］气缸内贮有 2.0 mol 空气，温度 27 ℃。维持压强不变使体积膨胀到原来的 3 倍，求空气膨胀时对外所做的功（取 R = 8.31 J/(mol·K)，T 取 300 K 计算）。',
             'answer': 9972, 'unit': 'J', 'tolerance': 30,
             'solution': '等压过程 V→3V 即 T→3T，ΔT=600 K，W = pΔV = nRΔT = 2.0×8.31×600 ≈ 9.97×10³ J。（答案册：9.97×10³ J）'},
         ]},
        {'title': '第 3 次作业（13-6 ～ 13-9：热力学第二定律、熵与统计意义）',
         'dueDate': '2026-09-22T23:59:59+08:00',
         'items': [
            {'type': 'choice',
             'question': '［教材习题 13-6］根据热力学第二定律（　）',
             'options': ['自然界中的一切自发过程都是不可逆的',
                         '不可逆过程就是不能向相反方向进行的过程',
                         '热量可以从高温物体传到低温物体，但不能从低温物体传到高温物体',
                         '任何过程总是沿着熵增加的方向进行'],
             'answer': 0,
             'explanation': '选 A。B 错：不可逆过程可以向相反方向进行，只是不能使外界完全复原；C 错：热量可以从低温物体传到高温物体，只是不能「自发地」进行（冰箱就是反例）；D 错：熵增原理只适用于孤立系统。'},
            {'type': 'qa',
             'question': '［教材问题 13-18］等温膨胀时，系统吸收的热量全部用来做功，这和热力学第二定律有没有矛盾？为什么？',
             'rubric': '明确指出不矛盾（2 分）；指出开尔文表述的关键限定是「不产生其他影响」（4 分）；指出等温膨胀中气体体积变大、状态改变，本身就是「其他影响」（4 分）',
             'reference': '不矛盾。开尔文表述说的是「不可能从单一热源吸取热量，使之完全变为有用的功而不产生其他影响」。等温膨胀中气体确实从单一热源吸热并全部转化为功，但气体的体积膨胀了、状态改变了，这就是「其他影响」，因此不违反热力学第二定律。',
             'maxScore': 10},
            {'type': 'qa',
             'question': '［教材问题 13-23］一杯热水放在空气中，不断散热，温度降低，熵减少。这是否违反热力学第二定律？为什么？',
             'rubric': '明确指出不违反（2 分）；指出熵增加原理只适用于孤立系统（4 分）；指出热水不是孤立系统，把热水与周围空气合起来看，总熵是增加的（4 分）',
             'reference': '不违反。熵增加原理的适用前提是孤立系统。热水向空气散热，热水自身的熵减少，但它不是孤立系统；把热水和周围空气合在一起构成孤立系统，热量从高温的水传到低温的空气，这个孤立系统的总熵是增加的。',
             'maxScore': 10},
         ]},
    ]
}

# ============================================================
# 配套视频（资源已核实：B 站 BV1eK4y1E7Cb《【大学物理】东北大学 马文蔚（高清版）》
# 全 89 集，选集顺序已逐条核对，并用 ?p=71 页面标题「13.1热力学第一定律」验证编号映射。
# 失效预案：备用镜像 BV1pB4y1c7Ev（同课程另一搬运合集，计划书已记录）。
# 依据用户决定：不嵌入任何其他 UP 主的补充视频。
# 编号说明：视频标题中的 13.x 是东北大学课程自己的讲次编号，与教材小节号
# （13-1～13-9）并不一一对应；为避免学生混淆，卡片标题不显示讲次编号，
# 一律以教材小节号标注覆盖范围。）
# ============================================================
BVID_MWW = 'BV1eK4y1E7Cb'

def video_block(page, part_title, covers, duration, session):
    link = 'https://www.bilibili.com/video/%s?p=%d' % (BVID_MWW, page)
    return {'type': 'video', 'source': 'bilibili', 'bvid': BVID_MWW, 'page': page,
            'title': '📺 视频学习：' + part_title,
            'caption': ('东北大学《大学物理》MOOC 课堂录播（马文蔚《物理学》配套课程），%s 配套；'
                        '本讲对应教材 %s，时长 %s。'
                        '注意：视频标题里的 13.x 是该课程的讲次编号，与教材小节号不同，'
                        '请以本卡片标注的教材小节为准。'
                        '<a href="%s" target="_blank" rel="noopener">在 B 站打开本讲 ↗</a>'
                        '（嵌入加载失败、或想看弹幕与讲义时点此）'
                        ) % (session, covers, duration, link)}

# 交互积木插入位置：before_section → 在该节标题积木之前插入
INSERTS = {
    '13.3': [  # 13-2 结束后：第 1 次课视频（13.1 讲覆盖 13-1、13-2）
        # P-V-T 状态曲面只放第 12 章（12-1 物态方程处），本章不重复
        video_block(71, '热力学第一定律',
                    '13-1 准静态过程·功·热量、13-2 热力学第一定律与内能', '28:14', '第 1 次课'),
    ],
    '13.4': [  # 13-3 结束后：第 1 次课视频（该课程 13.2 讲覆盖教材 13-3 等值过程）
        video_block(72, '热力学第一定律在等值过程中的应用',
                    '13-3 等容、等压过程与摩尔热容', '21:15', '第 1 次课'),
    ],
    '13.5': [  # 13-4 结束后：P-V 仿真 + 动手任务 + 第 2 次课视频（该课程 13.3 讲覆盖教材 13-4 的绝热部分）
        {'type': 'simulation', 'simId': 'pv-diagram',
         'title': 'P-V 图热力学过程模拟器',
         'hint': '拖动蓝色 A 点设定初态，选择等容/等压/等温/绝热过程，再拖动 ◇ 手柄到达末态 B，实时读出 W、ΔU、Q。'},
        {'type': 'callout', 'calloutType': 'key', 'title': '动手任务（配合教材问题 13-9）',
         'body': '把 A 点固定在 (2 L, 4 atm)，分别选「等温」和「绝热」膨胀到 4 L，比较两条曲线的斜率与做功大小。再对照图 13-11，验证「绝热线比等温线陡」。'},
        video_block(73, '绝热过程', '13-4 的绝热过程部分（等温过程见本节教材正文）', '31:47', '第 2 次课'),
    ],
    '13.6': [  # 13-5 结束后：卡诺循环动画 + 第 2 次课视频（该课程 13.4 讲覆盖教材 13-5）
        # 热机示意图与卡诺 p-V 图已前置到 13-5 正文首次提及处（MID_INSERTS），此处只留动画
        {'type': 'animation', 'animType': 'preset', 'preset': 'carnot-cycle',
         'title': '卡诺循环四冲程动画',
         'caption': '动画 13-A　p-V 图上同步演示卡诺循环四个阶段：实线＝等温、虚线＝绝热，吸热/放热标注随过程进度出现'},
        video_block(74, '循环过程', '13-5 循环过程与卡诺循环', '48:54', '第 2 次课'),
    ],
    '13.7': [  # 13-6 结束后：第 3 次课视频（该课程 13.5 讲覆盖教材 13-6）
        video_block(75, '热力学第二定律',
                    '13-6 热力学第二定律的表述与卡诺定理', '20:02', '第 3 次课'),
    ],
    '13.8': [  # 13-7 结束后：第 3 次课视频（该课程 13.6 讲覆盖教材 13-7，玻尔兹曼熵涉及 13-8）
        video_block(76, '克劳修斯熵和玻尔兹曼熵',
                    '13-7 熵与熵增加原理（熵的统计意义见 13-8）', '45:08', '第 3 次课'),
    ],
}

# 正文内嵌插图：在首次提及的段落之后插入（跟随讲解，而不是堆在节末）
MID_INSERTS = [
    ('如图13-17(a)所示',
     {'type': 'figure', 'src': 'assets/images/heat-engine.svg',
      'caption': '图 13-B　热机示意图：从高温热源 T₁ 吸热 Q₁，向低温热源 T₂ 放热 Q₂，对外做功 W（配合教材图 13-17(a)）'}),
    ('这种正循环为卡诺正循环',
     {'type': 'figure', 'src': 'assets/images/carnot-pv.svg',
      'caption': '图 13-C　p-V 图上的卡诺循环：两等温（实线）＋两绝热（虚线），净功 W 为闭合曲线包围的面积（配合教材图 13-20(a)）'}),
]

# 13-9 结束后（正文末尾）：延伸阅读媒体组
# 媒体审查规则：内容未经核实的一律不放（占位合成音频已撤下；
# B 站视频已核实并接入——BV1eK4y1E7Cb 分 P 71~76，对应本章 6 讲）
# PhET 气体性质实验只放第 12 章（分子动理论主场），本章不重复
TAIL_MEDIA = [
    {'type': 'divider'},
]

# ============================================================
# 插图审查区（规则 3：逐张目检；题注不匹配 / 内容存疑 / 残缺图一律处理）
# ============================================================
# —— 题注重写（键为图片文件名）——
FIG_CAPTIONS = {
    'pages_200_250_71477312e581aac01f5480d7864101ecbbebb047a914b6294327c6454233f850.png':
        '图 13-2(a) 准静态过程：活塞上的沙子逐粒移去，气体缓慢膨胀（archive 教材原图扫描件；第四轮复核撤下 tex 重绘）',
    'pages_200_250_195adadcf3538cee3fe200f57af947e299525dc49446b0673527ae79d12d1b5d.png':
        '图 13-2(b) 气体膨胀时所做的功（dW = pS·dl = pdV）',
    'pages_200_250_59c0e1f3e7dbafce7ce6f657f70aab754bd6deecec85216d5de7d738c478c1ac.png':
        '图 13-3(a) 系统 A 从高温物体 B 吸热（T₂ > T₁）（archive 教材原图扫描件；第四轮复核撤下 tex 重绘）',
    'pages_200_250_cd30fdbdbf9b541b0f4e74e3195b55ea5b07041e924d143881645946a6ec3834.png':
        '图 13-3(b) 系统 A 向低温物体 B 放热（T₁ > T₂）（archive 教材原图扫描件；第四轮复核撤下 tex 重绘）',
    'pages_200_250_201707d9de60e2fc1795eb7f8fb43f33a479ac11e13a1de6d917673489ec0669.png':
        '图 13-4(a) 系统内能的改变与过程无关（同始终态，路径不同 ΔE 相同）',
    'pages_200_250_3d9dfc39586a09f97f1ed07fb9625d027e1a514ff46f92d5405dc191b44c0d32.png':
        '图 13-8(b) 银的摩尔热容与温度的关系（低温下显著偏离杜隆-珀蒂定律）',
    'pages_200_250_05508db3a679cbd0931d7ff59b1432e2eba02ad52e30470a894b63dfba2a8970.png':
        '图 13-10(b) 绝热过程中气体做的功（原书 (a) 气缸绝热包围图未提取到）',
    'pages_200_250_758af759696da75d6b6f79a3eea6831bb38ceb73e67e64cccf69d3d78b597951.png':
        '图 13-15(a) 膨胀过程：气体对外做功 W_AB > 0',
    'pages_200_250_fe9549497ae796852e60b04f952be46d9b9a4fd21d0954f1e76bd4b7caddbccd.png':
        '图 13-15(b) 压缩过程：外界对气体做功 W_BA < 0',
    'pages_200_250_af4746e967ec2f7a52cd6b662b0b535852ab082631e1322b8c058fac47e3fbfb.png':
        '图 13-17(b) 蒸汽机的示意图（锅炉 → 汽轮机 → 冷凝器）（archive 教材原图扫描件；第四轮复核撤下 tex 重绘）',
    'pages_250_300_14b3909459ae91b018574f923cfffefec53e20ca3106601b314010e8b9366071.png':
        '图 13-22 热力学第二定律两种表述的等效性（archive 教材原图扫描件；第四轮复核撤下 tex 重绘）',
    'pages_250_300_7c17ee8292e7dd0d22cf52a971eccfa587daa4275e17bf782919743466f08d94.png':
        '图 13-28 分子在容器中的分布方式（archive 教材原图扫描件；第四轮复核撤下 tex 重绘）',
    'pages_250_300_cec964dcfc7c25ae87263fd1c6855e80d8d1359e63741e6c909d2bbd95c08540.png':
        '图 13-16 循环过程所做的功（净功等于 p-V 图上闭合曲线包围的面积）',
    'pages_250_300_73729dd7397513a93f3bbf10cac102ebd98f8ba938ecdf9f72defbdf1caec36c.png':
        '图 13-20(b) 卡诺正循环（热机）工作示意图：T₁ 吸热 Q₁，T₂ 放热 Q₂，对外做功 W',
    'pages_250_300_efa0a09daad05c9026aec07696e837d2cb3829ed53b88b322af158f33fda0ff6.png':
        '图 13-21(b) 卡诺逆循环（制冷机）工作示意图：外界做功 W，从 T₂ 吸热 Q₂，向 T₁ 放热 Q₁',
    'pages_250_300_d185b2682bd42348d77573f9f9267f4a253f37518b62c73fa04f90afe2bd0bf9.png':
        '图 13-23 由 4 个等温过程和 4 个绝热过程组成的可逆循环（archive 教材原图扫描件；第四轮复核撤下 tex 重绘）',
    'pages_250_300_4c346fa59af9f8c93a03023e6323100d2b2291ff72916a1878a05ef09256f7b4.png':
        '图 13-24 任意可逆循环可看作由无限多个卡诺循环组成（archive 教材原图扫描件；第四轮复核撤下错误自绘图）',
}

# —— 第三轮目检：tex 臆造/简化重绘 → 换回 archive 教材原图扫描件 ——
FIG_SRC_REPLACE = {
    'pages_200_250_195adadcf3538cee3fe200f57af947e299525dc49446b0673527ae79d12d1b5d.png':
        'fig13_2b_original.png',   # 图 13-2(b)
    'pages_200_250_75b58e5b7ff7cf8cc76448599bed76c999d07acf586da7a179ce131bfb267a00.png':
        'fig13_6_original.png',    # 图 13-6
    'pages_200_250_e105e6f9ee8a37bb8174f4dba5af1ed61751ea25285dc7b21d9fa54c07a9a8bd.png':
        'fig13_7_original.png',    # 图 13-7
    # —— 第四轮复核（用户反馈）：图 13-23 tex 重绘把循环画成星形折线，BC 段 p、V 同增违背绝热线单调性 ——
    'pages_250_300_d185b2682bd42348d77573f9f9267f4a253f37518b62c73fa04f90afe2bd0bf9.png':
        'fig13_23_original.png',   # 图 13-23
    # —— 第四轮复核：其余 tex 图与 archive 原图逐张对比后的换回（13-1/13-20(b)/13-21(b) 保留 tex，见台账） ——
    'pages_200_250_71477312e581aac01f5480d7864101ecbbebb047a914b6294327c6454233f850.png':
        'fig13_2a_original.png',   # 图 13-2(a)（真原图交叉在 1a368518 槽位）
    'pages_200_250_59c0e1f3e7dbafce7ce6f657f70aab754bd6deecec85216d5de7d738c478c1ac.png':
        'fig13_3a_original.png',   # 图 13-3(a)
    'pages_200_250_cd30fdbdbf9b541b0f4e74e3195b55ea5b07041e924d143881645946a6ec3834.png':
        'fig13_3b_original.png',   # 图 13-3(b)
    'pages_200_250_af4746e967ec2f7a52cd6b662b0b535852ab082631e1322b8c058fac47e3fbfb.png':
        'fig13_17b_original.png',  # 图 13-17(b)
    'pages_250_300_14b3909459ae91b018574f923cfffefec53e20ca3106601b314010e8b9366071.png':
        'fig13_22_original.png',   # 图 13-22
    'pages_250_300_7c17ee8292e7dd0d22cf52a971eccfa587daa4275e17bf782919743466f08d94.png':
        'fig13_28_original.png',   # 图 13-28
    # —— 第四轮复核（用户反馈）：图 13-24 自绘版结构错误（无绝热线族分割），archive 原图实际清晰完整 ——
    'pages_250_300_4c346fa59af9f8c93a03023e6323100d2b2291ff72916a1878a05ef09256f7b4.png':
        'fig13_24_original.png',   # 图 13-24
}

# —— 第四轮复核：程序重绘/补边图改为独立文件名引用（in-place 覆盖会被生成器 copy2 静默回退） ——
FIG_SRC_REDRAW = {
    'pages_200_250_201707d9de60e2fc1795eb7f8fb43f33a479ac11e13a1de6d917673489ec0669.png': 'fig13_4a_redraw.png',
    'pages_200_250_05508db3a679cbd0931d7ff59b1432e2eba02ad52e30470a894b63dfba2a8970.png': 'fig13_10_redraw.png',
    'pages_200_250_758af759696da75d6b6f79a3eea6831bb38ceb73e67e64cccf69d3d78b597951.png': 'fig13_15a_redraw.png',
    'pages_200_250_fe9549497ae796852e60b04f952be46d9b9a4fd21d0954f1e76bd4b7caddbccd.png': 'fig13_15b_redraw.png',
    'pages_250_300_cec964dcfc7c25ae87263fd1c6855e80d8d1359e63741e6c909d2bbd95c08540.png': 'fig13_16_redraw.png',
    'pages_250_300_2bce4663b1c8e0896ffe05a7be5b2a0784f19c9579ec471a515d2bfa8d9285df.png': 'fig13_31_redraw.png',
    'pages_200_250_3d9dfc39586a09f97f1ed07fb9625d027e1a514ff46f92d5405dc191b44c0d32.png': 'fig13_8_padded.png',
    'pages_250_300_a69553f08c1d72f5b640bd42f16aa7d079fca1cfe3bec945f7ccebf918cc2c04.png': 'fig13_25_padded.png',
    'pages_250_300_9ece043a0c3865b3636475a4dca5ea7c34dd5949de3c81f549561d077adc92aa.png': 'fig13_30_padded.png',
}

# —— 撤下的图：残缺小图（仅 "(a)"/"(b)" 字样的错误裁剪）或内容与所在图位不符 ——
FIG_REMOVE = {
    'pages_250_300_842d985e1edf036c81e992128fe8f73a3f480acdd4ec0efd630bc3aebc986309.png',
        # 图 13-18 处：残缺 "(a)" 裁剪，真正的制冷机示意图未提取到
    'pages_200_250_5ebcf9ecdaa2c9826b129ed4dbe1142d3957fcae5516b05119d4d53aaf99e524.png',
        # 图 13-15 处：残缺 "(a)" 裁剪
    'pages_200_250_5edd1ed2861f5c08ded53781b7eaa1496b09b8ae7716662a1cda91d037b3e7f9.png',
        # 图 13-16 处：残缺 "(b)" 裁剪（由 cec964dc 归位顶替）
    'pages_200_250_bcc0e1c26da8766fd5d312acf825eefb59fffc2f488ae8fe57767786938af3cb.png',
        # 图 13-4 处：内容为标注 1-2-3-4 的矩形循环，与课文「ACBDA 循环」描述不符，存疑撤下
}

# —— 位置交换：两张图被 OCR 挂反 ——
FIG_SWAP = (
    'pages_250_300_efa0a09daad05c9026aec07696e837d2cb3829ed53b88b322af158f33fda0ff6.png',
        # 制冷机示意图，原挂在 13-20（热机）处
    'pages_250_300_73729dd7397513a93f3bbf10cac102ebd98f8ba938ecdf9f72defbdf1caec36c.png',
        # 热机示意图，原挂在 13-21（制冷机）处
)

# —— 归位：cec964dc（闭合循环 P-V 图）原挂在 13-17 处，实为 13-16 的图 ——
FIG_MOVE_SRC = 'pages_250_300_cec964dcfc7c25ae87263fd1c6855e80d8d1359e63741e6c909d2bbd95c08540.png'
FIG_MOVE_BEFORE = 'pages_200_250_5edd1ed2861f5c08ded53781b7eaa1496b09b8ae7716662a1cda91d037b3e7f9.png'

# —— 撤图/换注后遗留的孤儿子图题注段落，整段删除 ——
TEXT_DROP_RES = [
    r'^\([a-z]\)(\s*\([a-z]\))?$',
    r'^\(a\)\s*热机的示意图$',
    r'^\(b\)\s*蒸汽机的示意图$',
    r'^\(a\)\s*p-V图$',
    r'^\(b\)\s*工作示意图\s*图?\s*13-2[01].*$',
    r'^图\s*13-18\s*制冷机的示意图$',
    r'^\(a\)\s*固体中的原子振动模型$',
    r'^\(b\)\s*银的摩尔热容与温度的关系\s*图13-8.*$',
    r'^\(a\)气体被绝热材料所包围$',
    r'^\(b\)绝热过程中气体做的功\s*图13-10.*$',
]

def audit_figures(blocks):
    """插图审查后处理：交换 → 归位 → 撤图/换注/还原文 → 清孤儿子图题注。"""
    def fname(b):
        return Path(b.get('src', '')).name

    def find(nm):
        return next(k for k, b in enumerate(blocks)
                    if b['type'] == 'figure' and fname(b) == nm)

    # 1) 交换（13-20 ↔ 13-21 工作示意图）
    ia, ib = find(FIG_SWAP[0]), find(FIG_SWAP[1])
    blocks[ia], blocks[ib] = blocks[ib], blocks[ia]

    # 2) 归位（13-16 的图从 13-17 处移到 13-16 残图之前）
    blk = blocks.pop(find(FIG_MOVE_SRC))
    blocks.insert(find(FIG_MOVE_BEFORE), blk)

    # 3) 撤图 + 换注 + 误吸附正文还原
    out = []
    for b in blocks:
        if b['type'] != 'figure':
            out.append(b); continue
        nm = fname(b)
        if nm in FIG_REMOVE:
            cap = (b.get('caption') or '')
            if len(cap) > 40:   # 误吸附的正文段落还原为 text 积木
                out.append({'type': 'text', 'html': '<p>%s</p>' % cap})
                print('  [插图审查] 撤图并还原正文：%s' % nm[:24], file=sys.stderr)
            else:
                print('  [插图审查] 撤下残缺/存疑图：%s' % nm[:24], file=sys.stderr)
            continue
        if nm in FIG_SRC_REDRAW:
            print('  [插图审查] 重绘/补边图引用独立文件：%s' % nm[:24], file=sys.stderr)
            b['src'] = 'assets/images/ch13/%s' % FIG_SRC_REDRAW[nm]
            cap = FIG_CAPTIONS.get(nm)
            if cap:
                b['caption'] = cap
            out.append(b)
            continue
        if nm in FIG_SRC_REPLACE:
            print('  [插图审查] tex 重绘换 archive 原图：%s' % nm[:24], file=sys.stderr)
            b['src'] = 'assets/images/ch13/%s' % FIG_SRC_REPLACE[nm]
            cap = FIG_CAPTIONS.get(nm)
            if cap:
                if 'archive 教材原图扫描件' not in cap:
                    cap += '（archive 教材原图扫描件；第三轮目检撤下 tex 重绘）'
                b['caption'] = cap
            out.append(b)
            continue
        if nm in FIG_CAPTIONS:
            b['caption'] = FIG_CAPTIONS[nm]
        out.append(b)

    # 4) 清孤儿子图题注段落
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
    lines = drop_duplicates_13(lines)
    blocks = parse(lines)

    # ---- 人工修补：13-4 节标题缺失，在式(13-14)前插入节标题与小节标题 ----
    for idx, b in enumerate(blocks):
        if b['type'] == 'formula' and '13-14' in b.get('label', ''):
            blocks[idx:idx] = FIX_134_BLOCKS
            break

    # ---- 人工修补：13-4 的例题在解析时归属于 13.3，改回 13.4 ----
    in_134 = False
    for b in blocks:
        if b['type'] == 'section':
            in_134 = (b['number'] == '13.4')
        elif in_134 and b['type'] == 'example' and '13.3 节' in b['title']:
            b['title'] = b['title'].replace('13.3 节', '13.4 节')

    # ---- 插图审查（规则 3：逐张目检后的交换/归位/撤图/换注）----
    blocks = audit_figures(blocks)

    # ---- 正文内嵌插图（首次提及处插入）----
    for anchor, blk in MID_INSERTS:
        for idx, b in enumerate(blocks):
            if b['type'] == 'text' and anchor in b.get('html', ''):
                blocks.insert(idx + 1, dict(blk))
                break
        else:
            print('  [内嵌插图] 未找到锚点：%s' % anchor[:20], file=sys.stderr)

    # ---- 交互积木插入 ----
    out = []
    for b in blocks:
        if b['type'] == 'section' and b['number'] in INSERTS:
            out.extend(INSERTS[b['number']])
        out.append(b)
    out.extend(TAIL_MEDIA)
    # 苏格拉底式追问归入作业区（本站特色）：作为 homework 积木的子板块一起渲染
    HOMEWORK['socratic'] = SOCRATIC
    out.append(HOMEWORK)
    out.insert(0, INTRO)

    # ---- 拷贝插图 ----
    ASSET.mkdir(parents=True, exist_ok=True)
    nfig = 0
    def collect(blk):
        nonlocal nfig
        for key in ('_srcfile',):
            if key in blk:
                src = MD.parent / blk[key]
                if src.exists():
                    shutil.copy2(src, ASSET / Path(blk[key]).name)
                    copied_figs.add(blk[key]); nfig += 1
                del blk[key]
        if blk.get('images'):
            for im in blk['images']:
                pass  # 图组用的是既有 SVG，无需拷贝
        if blk.get('problem'):
            pass
    for b in out:
        collect(b)

    # example 里 <img> 引用的图也要拷
    for b in out:
        if b['type'] == 'example':
            for fld in ('problem',):
                for m in re.finditer(r'assets/images/ch13/([a-z0-9_.]+)', b.get(fld, '')):
                    src = FIGDIR / m.group(1)
                    if src.exists():
                        shutil.copy2(src, ASSET / m.group(1)); nfig += 1
            for step in b.get('solution_steps', []):
                for m in re.finditer(r'assets/images/ch13/([a-z0-9_.]+)', step):
                    src = FIGDIR / m.group(1)
                    if src.exists():
                        shutil.copy2(src, ASSET / m.group(1)); nfig += 1

    doc = {
        'id': 'ch13',
        'title': '热力学基础',
        'subject': 'thermal',
        'chapter': 13,
        'week': 'Week 6',
        'difficulty': '★★★☆☆（概念抽象，数学要求中等）',
        'source': '马文蔚《物理学》第七版 第十三章（OCR fixed 版转换 + 人工精选作业）',
        'prev': {'id': 'ch12', 'number': 12, 'title': '气体动理论'},
        'blocks': out,
    }
    OUT.write_text(json.dumps(doc, ensure_ascii=False, indent=2), encoding='utf-8')

    # ---- 转换报告 ----
    from collections import Counter
    c = Counter(b['type'] for b in out)
    print('转换完成：%s' % OUT)
    print('积木统计：' + ', '.join('%s×%d' % (k, v) for k, v in sorted(c.items())))
    print('插图拷贝：%d 张 → %s' % (nfig, ASSET))
    sec = [b['number'] for b in out if b['type'] == 'section']
    print('小节：' + ' → '.join(sec))

if __name__ == '__main__':
    main()
