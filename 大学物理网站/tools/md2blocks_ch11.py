#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
md2blocks_ch11.py — 马文蔚《物理学》第 11 章 OCR(fixed 版) → 积木 JSON 转换器

输入：大学物理课本ocr工程/vol2/chapters_vol2/11_第十一章_光学_fixed.md
输出：data/chapters/ch11.json
另：拷贝全部引用插图到 assets/images/ch11/

与 md2blocks_ch12.py 同管线，本章特有问题：
  - 11-8 节「四、X射线的衍射」单晶片衍射段整段重复，解析前去重
  - 大量小节标题 OCR 损坏（缺空格、米/水偏旁混入、裸行缺 ##），逐条修复
  - 11-14 节「二、球面镜上的反射成像」开头 OCR 缺失，补标题 + 编者说明
  - 多处公式整行乱码（式 11-12/13/18/21/22/41/44/56/57 等），按原书重建
  - 例题起始行两种形态（## 例N 标题 / 正文裸行），均需识别
  - 插图 101 张全部目检：79 张保留并重写题注，16 张撤下，6 张为例题内嵌图
"""
import json, re, shutil, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MD = ROOT / "大学物理课本ocr工程/vol2/chapters_vol2/11_第十一章_光学_fixed.md"
FIGDIR = MD.parent / "figures"
OUT = ROOT / "data/chapters/ch11.json"
ASSET = ROOT / "assets/images/ch11"

# ============================================================
# OCR 数学清洗
# ============================================================
def clean_math(m: str) -> str:
    s = m
    # —— 结构性乱码（空格坍塌之前做）——
    s = s.replace('\\cfrac', '\\frac')
    s = s.replace('\\textregistered', '')
    s = s.replace('\\textcircled{1}', '').replace('\\textcircled{2}', '')
    s = s.replace('\\diagdown', '/')
    s = s.replace('\\nonumber', '')
    s = re.sub(r'\\hphantom\{[^}]*\}', '', s)
    s = s.replace('\\textit', '')
    s = s.replace('\\scriptscriptstyle', '')
    s = s.replace('\\setminus', ',')
    s = s.replace('\\textnormal', '\\mathrm')
    s = s.replace('\\normalfont', '')
    s = s.replace('\\mathbf', '\\mathrm')
    s = s.replace('\\boldsymbol', '')
    s = s.replace('\\mathbb', '')                       # 本章 \mathbb 均为误识
    s = s.replace('\\mathfrak{o}', '\\mathrm{o}')       # o 光误识
    s = s.replace('\\mathfrak', '')
    s = re.sub(r'\\mathcal\s*\{\s*Z\s*\}', '', s)       # 增透膜段乱入的花体 Z
    s = s.replace('\\imath', '1')                       # 下标 1 误识
    s = s.replace('\\mathrm{tan}', '\\tan')
    s = s.replace('{ > }', '\\gg ').replace('{>}', '\\gg ')
    # —— 空格坍塌 ——
    s = re.sub(r'\s*_\s*', '_', s)
    s = re.sub(r'\s*\^\s*', '^', s)
    s = re.sub(r'\{\s+', '{', s)
    s = re.sub(r'\s+\}', '}', s)
    # —— 坍塌后才能匹配的修复 ——
    s = re.sub(r'\\mathrm\{~+([^}]*?)~*\}', r'\\mathrm{\1}', s)  # \mathrm{~P~} 等（56 处）
    s = s.replace('\\mathrm{~}', '')
    s = s.replace('\\mathrm{}', '')
    s = s.replace('_{\\circ}', '_{\\mathrm{o}}')        # I_∘ → I_o（光强/振幅下标）
    s = s.replace('{_', '{').replace('{^', '{')         # 嵌套下标/上标残壳
    s = s.replace('r_{\\mathrm{l}}', 'r_{1}')
    s = s.replace('n_{o}', 'n_{\\mathrm{o}}').replace('n_{e}', 'n_{\\mathrm{e}}')
    s = s.replace('A_{o}', 'A_{\\mathrm{o}}').replace('A_{2{o}}', 'A_{2\\mathrm{o}}')
    s = s.replace('A_{e}', 'A_{\\mathrm{e}}').replace('A_{2{e}}', 'A_{2\\mathrm{e}}')
    # OCR 把竖排分数识成 array：\left(\begin{array}…{a}\\{b}…\end{array}\right) → (a/b)
    s = re.sub(r'\\left\(\\begin\{array\}\{[rcl]\}\{(.*?)\}\\\\\{(.*?)\}\\end\{array\}\\right\)',
               r'\\left(\\frac{\1}{\2}\\right)', s)
    # 单行 array 退化：\left(\begin{array}{l}…\end{array}\right) → (…)
    s = re.sub(r'\\left\(\s*\\begin\{array\}\{[a-z]\}\{(.*?)\}\\end\{array\}\s*\\right\)',
               r'(\1)', s)
    for _ in range(3):
        s = re.sub(r'(?<=[\d.])\s+(?=\d)', '', s)
    s = re.sub(r'(?<=\d)\s+(?=[.\-])', '', s)
    s = re.sub(r'(?<=\.)\s+(?=\d)', '', s)
    s = re.sub(r'[ \t]{2,}', ' ', s)
    return s.strip()

SUSPECT_TOKENS = ('\\rlap', '\\sharp', '\\mapsto', '\\varTheta', '\\nmid', '\\vartheta',
                  '\\boxplus', '\\iint', '\\textregistered', '\\diagdown', '\\hphantom',
                  '\\widetilde', '\\sqcup', '\\cfrac', '\\mathbb', '\\mathfrak',
                  '\\varrho', '\\imath', '\\mathcal', '\\underset', '\\overset')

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
    if label == '式（11-12）':
        return (r'\Delta_{\mathrm{r}} = 2d\sqrt{n_{2}^{2}-n_{1}^{2}\sin^{2} i}+\frac{\lambda}{2}'
                r'=\left\{\begin{array}{ll} k\lambda, & k=1,2,\cdots\ \text{（加强）} \\'
                r' (2k+1)\dfrac{\lambda}{2}, & k=0,1,2,\cdots\ \text{（减弱）} \end{array}\right.')
    if label == '式（11-13）':
        return (r'2n_{2}d+\frac{\lambda}{2}'
                r'=\left\{\begin{array}{ll} k\lambda, & k=1,2,\cdots\ \text{（加强）} \\'
                r' (2k+1)\dfrac{\lambda}{2}, & k=0,1,2,\cdots\ \text{（减弱）} \end{array}\right.')
    if label == '式（11-18）':
        return r'r = \sqrt{\left(k-\frac{1}{2}\right)\frac{R\lambda}{n}}, \quad k=1,2,\cdots'
    if label == '式（11-21）':
        return (r'E = C\int\frac{K(\theta)}{r}'
                r'\cos\left[2\pi\left(\frac{t}{T}-\frac{r}{\lambda}\right)\right]\mathrm{d}S')
    if label == '式（11-22）':
        return r'b\sin\theta = \pm k\frac{\lambda}{2}, \quad k=1,2,3,\cdots'
    if label == '式（11-41）':
        return r'n_{\mathrm{o}}-n_{\mathrm{e}} = kE^{2}'
    if label == '式（11-56）':
        return (r'\left.\begin{array}{c}'
                r' f^{\prime} = \dfrac{n_{\mathrm{i}}}{\dfrac{n_{\mathrm{L}}-n_{\mathrm{o}}}{r_{1}} + \dfrac{n_{\mathrm{i}}-n_{\mathrm{L}}}{r_{2}}} \\'
                r' f = -\dfrac{n_{\mathrm{o}}}{\dfrac{n_{\mathrm{L}}-n_{\mathrm{o}}}{r_{1}} + \dfrac{n_{\mathrm{i}}-n_{\mathrm{L}}}{r_{2}}}'
                r' \end{array}\right\}')
    if label == '式（11-57）':
        return (r"f^{\prime} = -f = \frac{1}{(n_{\mathrm{L}}-1)"
                r"\left(\dfrac{1}{r_{1}} - \dfrac{1}{r_{2}}\right)}")
    return latex

BARE_EXAMPLE_RE = re.compile(r'^[\\\*]*\s*例\s*\d*\s*$')

def parse(md_lines):
    blocks = []
    i, n = 0, len(md_lines)
    cur_section = '11.0'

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
            msec = re.match(r'^11-(\d+)\s*(.*)$', h)
            if h.startswith('第十一章'):
                i += 1; continue
            if h in ('问题', '习题'):
                break
            if msec:
                cur_section = '11.' + msec.group(1)
                blocks.append({'type': 'section', 'number': cur_section,
                               'title': msec.group(2).strip()})
                i += 1; continue
            mex = re.match(r'^([\\\*]*)\s*例\s*(\d*)\s*$', h)
            if mex:
                i = parse_example(md_lines, i + 1, blocks, cur_section,
                                  mex.group(2), star=bool(mex.group(1)))
                continue
            msub = re.match(r'^[\\\*]*\s*([%s])、\s*(.*)$' % CN_NUM, h)
            if msub:
                blocks.append({'type': 'text',
                               'html': '<h3>%s、%s</h3>' % (msub.group(1), clean_text(msub.group(2)))})
                i += 1; continue
            blocks.append({'type': 'text', 'html': '<h3>%s</h3>' % clean_text(h)})
            i += 1; continue

        # ---- 正文裸例题行（例1 / 例2 / \*例2 / 例）----
        if BARE_EXAMPLE_RE.match(st):
            mex = re.match(r'^([\\\*]*)\s*例\s*(\d*)\s*$', st)
            i = parse_example(md_lines, i + 1, blocks, cur_section,
                              mex.group(2), star=bool(mex.group(1)))
            continue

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
                if re.match(r'^\([a-z]\)$', s2) or re.match(r'^(图|表)\s*11-', s2):
                    cap_parts.append(s2); j += 1
                    if re.match(r'^(图|表)\s*11-', s2): break
                    continue
                break
            blocks.append({'type': 'figure',
                           'src': 'assets/images/ch11/%s' % name,
                           'caption': clean_text(' '.join(cap_parts)) if cap_parts else None,
                           '_srcfile': src})
            i = j; continue

        # ---- 表格（LaTeX 环境，丢弃并记录；表 11-1/11-2 已手工建积木）----
        if '\\begin{table}' in st or '\\begin{tabular}' in st:
            while i < n and '\\end{table}' not in md_lines[i] and '\\end{tabular}' not in md_lines[i]:
                i += 1
            i += 1
            print('  [跳过] LaTeX 表格环境（表 11-1/11-2 已手工建积木，表 11-3 从略）', file=sys.stderr)
            continue

        # ---- 普通段落 ----
        buf = [st]
        i += 1
        while i < n:
            s2 = md_lines[i].strip()
            if (not s2 or s2.startswith('## ') or s2.startswith('$$')
                    or s2.startswith('![') or '\\begin{table}' in s2
                    or BARE_EXAMPLE_RE.match(s2)):
                break
            buf.append(s2); i += 1
        flush_para(buf)

    return blocks

EXAMPLE_DROP_PARTS = {'图11-10', '图 11-23', '(a) 照相机镜头', '(b) 镜头增透膜示意图', '图11-16'}
EXAMPLE_STOP_PREFIXES = ('X射线衍射还可用于', '利用薄膜干涉不仅可以测定波长', '偏振片在生活中有很多的应用')

copied_figs = set()

def parse_example(lines, i, blocks, cur_section, num, star=False):
    prob_parts, sol_parts, in_sol = [], [], False
    n = len(lines)
    while i < n:
        st = lines[i].strip()
        if st.startswith('## '):
            break
        if any(st.startswith(p) for p in EXAMPLE_STOP_PREFIXES):
            break                                   # 例题结尾 OCR 与正文粘连处
        if BARE_EXAMPLE_RE.match(st):
            break                                   # 下一个例题开始
        if st:
            if not in_sol and st.startswith('解'):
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
                    out.append('<img src="assets/images/ch11/%s" style="max-width:60%%">' % name)
                    copied_figs.add('figures/' + name)
            else:
                out.append(clean_text(p))
        return out

    if num:
        title = '教材例题（%s 节 · 例 %s）' % (cur_section, num)
    else:
        title = '教材例题（%s 节）' % cur_section
    if star:
        title += '（原书标 * 为选学）'
    blocks.append({
        'type': 'example',
        'title': title,
        'problem': '<br>'.join(to_html(prob_parts)) or '（题目见原书）',
        'solution_steps': to_html(sol_parts),
        'answer': None
    })
    return i

# ============================================================
# 人工修补区 A：原始行级预处理（解析前，old 均与 OCR 原文逐字核对）
# ============================================================

# —— 11-8 节「四、X射线的衍射」单晶片衍射段整段重复：从第 2 个 (a) 删到第 2 个布拉格段末（含）——
def drop_duplicate(lines):
    seen_first, skip = False, False
    out = []
    for l in lines:
        st = l.strip()
        if st == '(a) 单晶片的衍射':
            if not seen_first:
                seen_first = True
            else:
                skip = True
                continue
        if skip:
            if st.startswith('从各平行层上散射的X射线') and '晶格平面的间隔' in st:
                skip = False                      # 重复段结束（含本行）
            continue
        out.append(l)
    return out

# —— 标题修复（精确整行替换）——
HEADING_FIXES = [
    ('## 11-1 相 干 光', '## 11-1 相干光'),
    ('## 11-3薄膜干涉', '## 11-3 薄膜干涉'),
    ('## 11-5光的衍射', '## 11-5 光的衍射'),
    ('## 11-7 夫琅禾费圆孔衍射光学仪器的分辨本领', '## 11-7 夫琅禾费圆孔衍射 光学仪器的分辨本领'),
    ('## 11-8衍射光栅', '## 11-8 衍射光栅'),
    ('## 11-11双折射', '## 11-11 双折射'),
    ('## 11-14几何光学', '## 11-14 几何光学'),
    ('## 11-9 光的偏振性马吕斯定律', '## 11-9 光的偏振性 马吕斯定律'),
    ('11-10 反射光和折射光的偏振', '## 11-10 反射光和折射光的偏振'),          # 裸行补 ##
    ('## 米 11-12 偏振光的干涉', '## 11-12 偏振光的干涉'),
    ('## 11-13 液 晶', '## 11-13 液晶'),
    ('## 水 二、等倾干涉', '## 二、等倾干涉'),
    ('## 米 三、1/4波片和半波片', '## 三、1/4 波片和半波片'),
    ('## 这样厚度的晶片，称为半波片。', '这样厚度的晶片，称为半波片。'),         # 误升为标题，降为正文
    ('## (2)此题中透射光的光程差为', '(2) 此题中透射光的光程差为'),              # 11-3 例1 解答续段，降为正文
    ('## 四、缝宽对干涉条纹的影响空间相干性', '## 四、缝宽对干涉条纹的影响 空间相干性'),
    ('## 1.1/4 波片', '## 1. 1/4 波片'),
    ('## （1) 成像公式', '## （1）成像公式'),
    ('## (2) 横向放大率', '## （2）横向放大率'),
    ('## (3) 近轴光线的作图法 (3)近轴元线口1r函', '## （3）近轴光线的作图法'),
    ('## (2)凸面镜的反射成像', '## （2）凸面镜的反射成像'),
    ('## 2. 球面上的折射成像', '## 三、球面上的折射成像'),
    ('## 1. 溥透镜的成家么 1. 薄透镜的成像公式', '## 1. 薄透镜的成像公式'),
    ('## (2) 显微镜的放大率', '## （2）显微镜的放大率'),
    ('## (2) 望远镜的放大率', '## （2）望远镜的放大率'),
    ('1. 近晶型液晶(层状液晶)', '## 1. 近晶型液晶（层状液晶）'),                 # 裸行补 ##
]

# —— 整行重写（前缀匹配行首，替换整行；均按原书内容重写）——
REWRITE_LINES = [
    ('对于光波来说，振动的物理量是电场强度E',
     '对于光波来说，振动的物理量是电场强度 $E$ 和磁场强度 $H$，其中能引起人眼视觉或底片感光的是 $E$，故通常把 $E$ 矢量称为光矢量。若两束光的光矢量满足相干条件，则它们是相干光，相应的光源称为相干光源。'),
    ('如图11-5所示，由光源L发出的光照射在单缝S上',
     '如图 11-5 所示，由光源 L 发出的光照射在单缝 S 上，使 S 成为本实验的缝光源。在 S 前面放置两个相距很近的狭缝 $S_1$ 和 $S_2$，且 $S_1$、$S_2$ 与 S 之间的距离均相等。$S_1$、$S_2$ 是由同一光源 S 形成的，满足振动方向相同、频率相同、相位差恒定（图 11-5(a) 中相位差为零）的相干条件，故 $S_1$、$S_2$ 为相干光源。这样，由 $S_1$ 和 $S_2$ 发出的光在空间相遇，将产生干涉现象。若在 $S_1$ 和 $S_2$ 的前面放一屏幕 P，则屏幕上将出现明、暗交替的干涉条纹［图 11-5(b)］。'),
    ('下面定量分析屏幕上形成干涉明',
     '下面定量分析屏幕上形成干涉明、暗条纹所应满足的条件。如图 11-6 所示，设 $S_1$ 和 $S_2$ 间的距离为 $d$，双缝所在平面与屏幕 P 平行，两者之间的垂直距离为 $d\'$。今在屏幕上任取一点 B，它与 $S_1$ 和 $S_2$ 的距离分别为 $r_1$ 和 $r_2$。若 $O_1$ 为 $S_1$ 和 $S_2$ 的中点，O 与 $O_1$ 正对，点 B 与点 O 的距离为 $x$。为能获得明显的干涉条纹，在通常情况下 $d$ 很小，而双缝到屏幕间的垂直距离远大于双缝间的距离，即 $d\' \\gg d$。这时，由 $S_1$、$S_2$ 发出的光到达屏上点 B 的波程差 $\\Delta r$ 为'),
    ('劳埃德镜实验是与杨氏双缝干涉相类似',
     '劳埃德镜实验是与杨氏双缝干涉相类似的一种干涉实验，它不但显示了光的干涉现象，而且还显示了当光由光速较大（折射率较小）的介质射向光速较小（折射率较大）的介质时，反射光的相位发生了跃变。在图 11-12 中，M 为一反射镜。从狭缝 $S_1$ 射出的光，一部分（以①表示的光）直接射到屏幕 P 上，另一部分掠射到反射镜 M 上，反射后（以②表示的光）到达屏幕上。反射光可看成是由虚光源 $S_2$ 发出的。$S_1$、$S_2$ 构成一对相干光源。图中的阴影区域表示叠加的区域，这时，在屏幕上可以观察到明、暗相间的干涉条纹。'),
    ('迈克耳孙干涉仪的基本结构及光路如图11-24所示',
     '迈克耳孙干涉仪的基本结构及光路如图 11-24 所示。图中 $M_1$ 和 $M_2$ 是两块平面反射镜，分别置于相互垂直的两平台顶部；$G_1$ 和 $G_2$ 是两块平板玻璃，在 $G_1$ 朝着 E 的一面上镀有一层薄薄的半透明膜，使照在 $G_1$ 上的光一半反射、一半透射。$G_1$、$G_2$ 与 $M_1$、$M_2$ 成 $45^{\\circ}$ 角。$M_2$ 是固定的，它的方位可由螺钉 $V_2$ 调节；$M_1$ 由螺旋测微器 $V_1$ 控制，可作微小的水平移动。'),
    ('来自面光源S的光，经过透镜L后',
     '来自面光源 S 的光，经过透镜 L 后，平行射向 $G_1$，一部分被 $G_1$ 反射后向 $M_1$ 传播，经 $M_1$ 反射后再穿过 $G_1$ 向 E 处传播（图中的光 1）；另一部分则穿过 $G_1$ 及 $G_2$，向 $M_2$ 传播，经 $M_2$ 反射后再穿过 $G_2$，经 $G_1$ 反射后也向 E 处传播（图中的光 2）。显然，到达 E 处的光 1 和光 2 是相干光。$G_2$ 的作用是使光 1、光 2 都能三次穿过厚度相同的平玻璃，从而避免 1、2 间出现额外的光程差，因此 $G_2$ 也叫做补偿玻璃。'),
    ('考虑了补偿玻璃的作用',
     '考虑了补偿玻璃的作用，可以画出如图 11-25 所示的迈克耳孙干涉仪的原理图。$M_2\'$ 是 $M_2$ 经由 $G_1$ 所形成的虚像，所以从 $M_2$ 上反射的光可看成是从虚像 $M_2\'$ 处发出来的。这样，相干光 1、2 的光程差主要由 $G_1$ 到 $M_1$ 和 $M_2\'$ 的距离 $d_1$ 和 $d_2$ 的差所决定。通常 $M_1$ 与 $M_2$ 并不严格垂直，那么 $M_2\'$ 与 $M_1$ 也不严格平行，它们之间的空气薄层就形成一个空气劈尖。这时观察到的干涉条纹是等间距的等厚条纹。若入射单色光波长为 $\\lambda$，则每当 $M_1$ 向前或向后移动距离 $\\lambda/2$ 时，就可看到干涉条'),
    ('在图11-25中，若M₁和M₂严格垂直',
     '在图 11-25 中，若 $M_1$ 和 $M_2$ 严格垂直，则 $M_2\'$ 与 $M_1$ 也严格平行，它们之间的空气薄层厚度一样，这时观察到的干涉条纹是圆环形的等倾条纹。移动 $M_1$（即改变薄层厚度）时，环形条纹也跟着变动。'),
    ('两个偏振片 $\\mathrm { P } _ { 1 }',
     '两个偏振片 $P_1$、$P_2$ 叠在一起，一束强度为 $I_0$ 的光垂直入射到偏振片上。已知该入射光由强度相同的自然光和线偏振光混合而成，且入射光穿过第一个偏振片 $P_1$ 后的光强为 $0.716I_0$；当将 $P_1$ 抽出去后，入射光穿过 $P_2$ 后的光强为 $0.375I_0$。求 $P_1$、$P_2$ 的偏振化方向之间的夹角。'),
    ('解 设入射光中线偏振光的光矢量振动方向与P1',
     '解　设入射光中线偏振光的光矢量振动方向与 $P_1$ 的偏振化方向之间的夹角为 $\\theta_1$。已知透过 $P_1$ 后的光强 $I_1 = 0.716I_0$，则由'),
    ('设θ₂为入射光中线偏振光',
     '设 $\\theta_2$ 为入射光中线偏振光的光矢量振动方向与 $P_2$ 的偏振化方向之间的夹角。已知入射光单独穿过 $P_2$ 后的光强 $I_2 = 0.375I_0$，则由'),
    ('如图11-66所示，自然光通过起偏器后产生的偏振光',
     '如图 11-66 所示，自然光通过起偏器后产生的偏振光（振幅用 $A$ 表示）的偏振方向与晶片光轴的方向成 $\\alpha$ 角。偏振光进入晶片后就分解为 $A_{\\mathrm{e}} = A\\cos\\alpha$（沿光轴方向）的 e 光和 $A_{\\mathrm{o}} = A\\sin\\alpha$（垂直光轴）的 o 光。这两束光是同频率、有恒定相位差及相互垂直的相干光。它们射出晶体后具有相位差 $\\Delta\\varphi = \\frac{2\\pi}{\\lambda}(n_{\\mathrm{o}} - n_{\\mathrm{e}})d$。由于相位差 $\\Delta\\varphi$ 和夹角 $\\alpha$ 的不同，它们合成后光矢量端点的轨迹可能是直线、圆或椭圆②，对应的光分别为线偏振光、圆偏振光或椭圆偏振光。当 $\\Delta\\varphi = 0, \\pi, 2\\pi$ 时合成为线偏振光；若两束光振幅相等（即 $A_{\\mathrm{o}} = A_{\\mathrm{e}}$，或 $\\alpha = 45^{\\circ}$）且 $\\Delta\\varphi = \\frac{\\pi}{2}$，即 $(n_{\\mathrm{o}} - n_{\\mathrm{e}})d = \\frac{\\lambda}{4}$，则合成为圆偏振光；若振幅不相等或 $\\Delta\\varphi$ 为其他角度，则合成为椭圆偏振光。'),
    ('在图11-68中，直线N和',
     '在图 11-68 中，直线 N 和 $N\'$ 代表两正交偏振片 $P_1$ 和 $P_2$ 的偏振化方向，$ZZ\'$ 代表薄晶板 C 的光轴，$A$ 为入射到晶面上的光振幅，在晶面上可分解成振幅分别为 $A_{\\mathrm{e}}$ 和 $A_{\\mathrm{o}}$ 的 e 光和 o 光。它们在射出 $P_2$ 后的振幅分别为 $A_{2\\mathrm{o}}$ 和 $A_{2\\mathrm{e}}$。由图可以看出'),
    ('如图11-83所示，主光轴上的物点Q',
     '如图 11-83 所示，主光轴上的物点 Q 在折射率为 $n$ 的介质中发出一条入射光，照射在折射率为 $n\'$、半径为 $r$ 的球体表面的点 M，折射光线交于轴上的点 $Q\'$。一般来说，由点 Q 发出的不同倾角的光线折射后不再与主光轴交于同一点，即不存在唯一对应的成像关系。但若考虑近轴光线，则可以证明物与像有唯一对应的关系，且物距和像距遵从下述成像公式：'),
    ('发射出一条入射光，照射在的点', None),          # 内容已并入上一行重写，整行删除
    ('仿效反射成像的情形',
     '仿效反射成像的情形，若式中 $p = \\infty$，即入射光线平行于主光轴，其像点 $F\'$ 称为像方焦点，相应像距称为像方焦距，记为 $f\'$；而当折射光线平行于主光轴，即 $p\' = \\infty$，其物点 F 称为物方焦点，相应的物距称为物方焦距，记为 $f$。于是由式(11-52)可知'),
    ('$h _ { \\mathbf { \\theta _ { 0 } } }',
     '物高 $h_{\\mathrm{o}}$、像高 $h_{\\mathrm{i}}$ 在轴上方为正、下方为负。定义 $V = h_{\\mathrm{i}}/h_{\\mathrm{o}}$ 为横向放大率，如图 11-84 所示。可以证明，$V$ 与物距、像距及折射率的关系为'),
    ('$\\mid V \\mid > 1$ 表示放大',
     '$|V| > 1$ 表示放大，$|V| < 1$ 表示缩小。式(11-54)中 $V>0$ 表示像是正立的，$V<0$ 表示像是倒立的；$V$ 与物高 $h_{\\mathrm{o}}$ 无关，这是只限于近轴光线的缘故；否则像与物的相似性不能保证，物体的像会变形。'),
    ('可以指出，对凹面的折射',
     '可以指出，对凹面的折射，上述各公式依然成立。'),
    ('在大多数的折射情况下',
     '在大多数的折射情况下，折射表面都不止一个。就连眼镜的镜面也有两个折射面，光从空气进入玻璃，然后又由玻璃进入空气。在显微镜、望远镜以及照相机等光学器件中，折射面的数目通常在两个以上。'),
    ('在图11-86中，Q₁是Q对r球面的像',
     '在图 11-86 中，$Q_1$ 是 Q 对 $r_1$ 球面的像，$Q_2$ 是 Q 的最终像。利用单球面成像公式(11-52)两次，即可求出 Q 与 $Q_2$ 之间的成像关系。我们省略具体的运算过程，直接给出相应的结果如下：'),
    ('由式(11-58)可以绘出空气中的凸、凹透镜',
     '由式(11-58)可以绘出空气中的凸、凹透镜 $p$–$p\'$ 曲线（图 11-88），以此了解成像的特性。由图 11-88 可以清楚地看到物像距离关系和像的特性。比如在凸透镜中，当物距 $p = -2a = -2f\'$ 时，像距 $p\' = 2a = 2f\'$，物像等高；当 $p < -a$ 时所成像为实像，当 $-a < p < 0$ 时所成像为虚像。从图上还可看出，横向放大率由式(11-60)决定像的大小和正倒关系。'),
    ('显微镜、望远镜等的作用是通过透镜放大物体对人眼的视角',
     '显微镜、望远镜等的作用是通过透镜放大物体对人眼的视角，从而获得放大的像。因此定义显微镜的视角放大率为 $M = \\omega\'/\\omega$，其中 $\\omega$ 为无显微镜时物体在明视距离 $s_0$ 处对眼睛所张的视角，即 $\\omega = h_{\\mathrm{o}}/s_0$；而 $\\omega\'$ 为通过显微镜最后所成虚像对眼睛所张的视角，近似为前述实像对目镜的视角，即 $\\omega\' = h_{\\mathrm{i}}/f\'_{\\mathrm{e}}$。由于此时物镜的横向放大率 $h_{\\mathrm{i}}/h_{\\mathrm{o}} \\approx -\\Delta/f\'_{\\mathrm{o}}$（$\\Delta$ 为光学筒长，即物镜像方焦点 $F\'_{\\mathrm{o}}$ 到目镜物方焦点 $F_{\\mathrm{e}}$ 的距离，近似等于筒长），因此显微镜的视角放大率为'),
    ('通常物镜的像方焦点F和目镜的物方焦点F',
     '通常物镜的像方焦点 $F\'_{\\mathrm{o}}$ 和目镜的物方焦点 $F_{\\mathrm{e}}$ 几乎重合。这就使望远镜所成之像对人眼的视角比人眼直接观察远物时的视角大许多，远处的物体似乎被移近了，所以望远镜的放大作用与显微镜不同。当然，远物不可能被移近，实际望远镜物镜所成的像比远物小许多，而显微镜的物镜是真的把微小物体放大了。'),
    ('由于物距非常大',
     '由于物距非常大，物对眼睛所张的视角实际上与物对物镜所张的视角 $\\omega$ 一样，即 $\\omega = -h_{\\mathrm{i}}/f\'_{\\mathrm{o}}$（因为 $h_{\\mathrm{i}} < 0$，$f\'_{\\mathrm{o}} > 0$），而像对目镜所张的视角 $\\omega\' = h_{\\mathrm{i}}/f\'_{\\mathrm{e}}$，故望远镜的放大率为'),
]

# —— 整行替换公式（按行内容子串匹配，替换整行；均与教材核对）——
FORMULA_LINE_FIXES = [
    ('frac { 2 n _ { 1 } d } { 2 } = 736',
     '$$ k=2,\\quad \\lambda_{2} = \\frac{2n_{1}d}{2-\\frac{1}{2}} = 736\\ \\mathrm{nm} $$'),
    ('0\\sharp d',
     '$$ d = \\frac{(k+\\frac{1}{2})\\lambda}{2n_{2}}, \\quad k=0,1,2,\\cdots $$'),
    ('\\Delta V } { \\Delta t',
     '$$ \\frac{\\Delta V}{\\Delta t} = \\pi r^{2}\\frac{\\Delta L}{\\Delta t} = -\\frac{\\lambda}{2}\\pi r^{2}/\\Delta t = -\\frac{632.8\\ \\mathrm{nm}}{2}\\times 3.14\\times 5.0^{2}\\ \\mathrm{cm}^{2}/1.0\\ \\mathrm{min} \\approx -2.5\\times 10^{-3}\\ \\mathrm{cm}^{3}/\\mathrm{min} $$'),
    ('d _ { 0 } = 0',
     '$$ \\begin{array}{ll} k=0, & d_{0}=0 \\\\ k=1, & d_{1}=2.5\\times 10^{2}\\ \\mathrm{nm} \\\\ k=2, & d_{2}=5.0\\times 10^{2}\\ \\mathrm{nm} \\\\ k=3, & d_{3}=7.5\\times 10^{2}\\ \\mathrm{nm} \\\\ k=4, & d_{4}=1.0\\times 10^{3}\\ \\mathrm{nm} \\end{array} $$'),
    ('N \\Delta \\varphi = \\pm 2 k',
     "$$ N\\Delta\\varphi = \\pm 2k^{\\prime}\\pi, \\quad k^{\\prime}=1,2,3,\\cdots\\ (k^{\\prime} \\neq N,\\ 2N,\\ \\cdots)\\tag{11-31} $$"),
    ('0.375 I _ { \\circ }',
     '$$ 0.375 I_{0} = \\frac{1}{2}\\left(\\frac{1}{2} I_{0}\\right) + \\left(\\frac{1}{2} I_{0}\\right)\\cos^{2}\\theta_{2} \\qquad \\theta_{2} = 60^{\\circ} $$'),
    ('\\theta ^ { + }',
     '$$ \\theta + (\\pi/2 + r) + (\\pi/2 - i_{2}) = \\pi $$'),
    ('\\underset { P } { \\ast }',
     '$$ \\frac{\\sin i}{\\sin r} = n_{21} = \\frac{v_{1}}{v_{2}} $$'),
    ('( n _ { \\mathrm { o } } - n _ { \\mathrm { e } } ) d / k',
     '$$ \\lambda = \\frac{(n_{\\mathrm{o}}-n_{\\mathrm{e}})d}{k} = \\frac{(1.658-1.486)\\times 0.025\\times 10^{6}\\ \\mathrm{nm}}{k} = \\frac{4.3\\times 10^{3}\\ \\mathrm{nm}}{k} $$'),
    ('i _ { 1 } = i _ { 1 } ^ { \\prime }',
     "$$ i_{1} = i^{\\prime}_{1} \\tag{11-46} $$"),
    ('\\frac { n ^ { \\prime } } { p ^ { \\prime } } - \\frac { n } { p }',
     "$$ \\frac{n^{\\prime}}{p^{\\prime}} - \\frac{n}{p} = \\frac{n^{\\prime}-n}{r} \\tag{11-52} $$"),
]

# —— 段落级定点修复（raw 行 replace；特定的在前，全局字符对在最后）——
TEXT_FIX_PAIRS = [
    # —— 全局字符对之前必须执行的例外 ——
    ('上的子波到达点0处时没有被抵消', '上的子波到达点 Q 处时没有被抵消'),
    # —— 11-1 / 11-2 ——
    ('光矢量若两束光', '光矢量。若两束光'),
    ('两束反射光 $I _ { 1 }$ 和 $I _ { \\imath }$ 是相干光', '两束反射光 $I_1$ 和 $I_2$ 是相干光'),
    ('恰 $\\mathrm { \\Delta }  ^ { \\prime }\\mathbf { S } ^ { \\prime }$ 在点B形成', '恰在点 B 形成'),
    ('式 $\\mathrm { S } _ { 1 }\\mathrm { S } _ { 2 }$ (11-2)', '式(11-2)'),
    ('若S1和S₂在点B', '若 $S_1$ 和 $S_2$ 在点 B'),
    ('又测出∆x，则由上式可以算出 $d , d ^ { \\prime }\\Delta x$ 单色光的波长λ.', '又测出 $\\Delta x$，则由上式可以算出单色光的波长 $\\lambda$。'),
    ('相邻条纹间的距离 $dd ^ { \\prime }\\Delta x$ 与入射光的波长λ成正比', '相邻条纹间的距离 $\\Delta x$ 与入射光的波长 $\\lambda$ 成正比'),
    ('设图11-6中狭缝 $ _ { 1 } \\setminus  _ { 2 }$ 发出的光波', '设图 11-6 中狭缝 $S_1$、$S_2$ 发出的光波'),
    ('振幅分别为 $A _ { 1 } \\setminus A _ { 2 }$ ,光强分别为 $I _ { 1 } \\setminus I _ { 2 }$', '振幅分别为 $A_1$、$A_2$，光强分别为 $I_1$、$I_2$'),
    ('光源 $\\mathrm { S } _ { 1 } \\setminus \\mathrm { S } _ { 2 }$ 相干', '光源 $S_1$、$S_2$ 相干'),
    ('光强I呈现如图11-8所 $\\Delta \\varphi$ 示的分布', '光强 I 呈现如图 11-8 所示的分布'),
    ('倘若 $\\mathrm { S } _ { 1 } \\setminus \\mathrm { S } _ { 2 }$ 不相干', '倘若 $S_1$、$S_2$ 不相干'),
    ('则各点的∆φ随时间变化， $\\Delta \\varphi\\cos \\Delta \\varphi$ 的时间平均值为零', '则各点的 $\\Delta\\varphi$ 随时间变化，$\\cos\\Delta\\varphi$ 的时间平均值为零'),
    ('波程差∆r，就可根 $\\Delta r$ 据', '波程差 $\\Delta r$，就可根据'),
    ('相位差∆φ.但当两束光 $\\Delta \\varphi .$ 分别通过不同介质时', '相位差 $\\Delta\\varphi$。但当两束光分别通过不同介质时'),
    ('=\\lambda / n !$ (图11-9)', '=\\lambda/n$（图 11-9）'),
    ('若光波在该介质中传 $1 / n2 \\pi$ 播的几何路程为L', '若光波在该介质中传播的几何路程为 $L$'),
    ('叫做光程。 $n L$', '叫做光程。'),
    ('对于点 $O _ { , \\theta = 0 , \\Delta r } = 0 , k = 0$ ;因此，点0处也为一明条纹的中心', '对于点 O，$\\theta=0$，$\\Delta r=0$，$k=0$；因此，点 O 处也为一明条纹的中心'),
    ('此时从 $ _ { 1 } \\setminus  _ { 2 }$ 发出的光', '此时从 $S_1$、$S_2$ 发出的光'),
    ('反射光的相位较之入射光的相位跃变 $\\overline { { \\int } } \\pi ^ { \\textcircled { 1 } } ,$ 由于这一相位跃变', '反射光的相位较之入射光的相位跃变了 $\\pi$。由于这一相位跃变'),
    # —— 11-3 / 11-4 ——
    ('常在透镜表 $\\mathcal { Z }$ 面上镀一层薄膜', '常在透镜表面上镀一层薄膜'),
    ('$\\left( \\begin{array} { l } { n - 1 } \\end{array} \\right) ~ e = k \\lambda$ ,得', '$(n-1)e = k\\lambda$，得'),
    ('走过的 $\\textstyle \\iint _ { \\mathbf { \\Sigma }}$ 何路程是e,所以附加的光程近似为 $\\left( n - 1 \\right) e \\left( \\begin{array} { r l } \\end{array} \\right.$ 参见图11-10).', '走过的几何路程是 e，所以附加的光程近似为 $(n-1)e$（参见图 11-10）。'),
    ('k = 1 , \\quad \\lambda _ { 1 } = 2 n _ { 1 } d = 1.104\\mathrm { n m }', 'k=1,\\quad \\lambda_{1} = 2n_{1}d = 1104\\ \\mathrm{nm}'),
    ('$\\Delta _ { \\imath } = 2 n _ { \\imath } d + { \\frac { \\lambda } { 2 } }$ ， $\\varDelta _ { \\mathrm { t } } = k \\lambda , k = 1 , 2 , \\cdots$ ，得', '$\\Delta_{\\mathrm{t}} = 2n_{1}d + \\frac{\\lambda}{2}$，令 $\\Delta_{\\mathrm{t}} = k\\lambda$，$k=1,2,\\cdots$，得'),
    ('凡劈尖内厚度d相同的地方均满足 ${ \\mathrm { \\mathrm { ~ ~ { \\mathcal { X } }}}}$ 相同的干涉条件', '凡劈尖内厚度 $d$ 相同的地方均满足相同的干涉条件'),
    ('设第λ级明纹处', '设第 $k$ 级明纹处'),
    ('式中 $\\lambda _ { n } ( \\mathbf { \\lambda } = \\lambda / n )$ 为', '式中 $\\lambda_{n}$（$\\lambda_{n}=\\lambda/n$）为'),
    ('暗条纹？瓜，ノ', '暗条纹？'),
    ('之间的 $\\sqcup$ 关系', '之间的关系'),
    ('小于玻璃的折射率n1，光垂直入射 $n _ { 1 }\\mathit { \\Omega } ( \\mathit { i } = 0 )$', '小于玻璃的折射率 $n_1$，光垂直入射（$i=0$）'),
    ('纹平移过一条。所以，测出视场中移过的条纹数目∆n，就可以算出M₁移动的 $\\Delta n\\mathbb { M } _ { 1 }$ 距离：', '纹平移过一条。所以，测出视场中移过的条纹数目 $\\Delta n$，就可以算出 $M_1$ 移动的距离：'),
    ('试求空气的折射率 $n _ { \\ast }$', '试求空气的折射率 $n$。'),
    ('充入空气后两相干光的光程差为 $\\Delta _ { \\imath }\\Delta _ { 2 }$ ,根据题意有', '充入空气后两相干光的光程差为 $\\Delta_{2}$，根据题意有'),
    ('补偿玻璃G，的作用是使两束相干光相遇干涉时不 $\\mathrm { G } _ { 2 }$ 致具有额外的光程差', '补偿玻璃 $G_2$ 的作用是使两束相干光相遇干涉时不致具有额外的光程差'),
    ('如果没有补偿玻璃G2，或者 $\\mathbf { G } _ { 2 }\\mathbf { M } _ { 1 } \\setminus \\mathbf { M } _ { 2 } ^ { \\prime }$ 之间的距离过大', '如果没有补偿玻璃 $G_2$，或者 $M_1$ 与 $M_2\'$ 之间的距离过大'),
    # —— 11-5 ～ 11-8 ——
    ('与r和 dS的法线方向 $\\varrho _ { \\mathrm { n }}$ 之间的夹角θ有关', '与 $r$ 和 $dS$ 的法线方向 $\\boldsymbol{e}_{\\mathrm{n}}$ 之间的夹角 $\\theta$ 有关'),
    ('屏P.与衍射孔', '屏 P 与衍射孔'),
    ('透镜$\\mathrm { L } _ { 1 }$ 的焦点上', '透镜 $L_1$ 的焦点上'),
    ('透镜 ${ \\mathbb L } _ { 2 }$ 的焦面', '透镜 $L_2$ 的焦面'),
    ('艾里斑对透镜光心的张角 ${ 2 \\theta [ }$ 图11-34(c)]与圆孔直径D', '艾里斑对透镜光心的张角 $2\\theta$［图 11-34(c)］与圆孔直径 $D$'),
    ('两点光源 $ _ { 1 }$ 与 $ _ { 2 }$ 相距较远', '两点光源 $S_1$ 与 $S_2$ 相距较远'),
    ('两点光源 $\\mathrm { S } _ { 1 }$ 和 $ _ { 2 }$ 相距很近', '两点光源 $S_1$ 和 $S_2$ 相距很近'),
    ('即 $ _ { 1 }$ 的艾里斑的中心正好和 $ _ { 2 }$ 的艾里斑的边缘相重叠， $ _ { 2 }$ 的艾里斑的中心也正好和 $\\mathrm { S } _ { 1 }$ 的艾里斑的边缘相重叠', '即 $S_1$ 的艾里斑的中心正好和 $S_2$ 的艾里斑的边缘相重叠，$S_2$ 的也正好和 $S_1$ 的边缘相重叠'),
    ('时。每一狭缝', '时，每一狭缝'),
    ('最大波长为 $\\lambda ^ { \\prime } \\iota$ (其对应的衍射角 $\\theta ^ { \\prime } = 90^ { \\circ } )$ ,则', '最大波长为 $\\lambda\'$（其对应的衍射角 $\\theta\'=90^{\\circ}$），则'),
    # —— 11-9 ～ 11-13 ——
    ('「图11-50(c)、(d)」', '［图 11-50(c)、(d)］'),
    ('简称偏振光图11-52(a)、(b)1，偏振光的振动方向', '简称偏振光［图 11-52(a)、(b)］。偏振光的振动方向'),
    ('叫做振动面若振动面不止一个', '叫做振动面。若振动面不止一个'),
    ('零之间。 $\\alpha$', '零之间。'),
    ('(或。光）', '（或 o 光）'),
    ('(或e光)', '（或 e 光）'),
    ('晶体.o光和e光只在', '晶体。o 光和 e 光只在'),
    ('检测到。光、e光都是线偏振光', '检测到 o 光、e 光都是线偏振光'),
    ('传播速度 $v _ { \\circ }$ 之比，叫做e光的主折射率', '传播速度 $v_{\\mathrm{e}}$ 之比，叫做 e 光的主折射率'),
    ('其 $n _ { \\mathrm { ~ e ~ } } \\times n _ { \\mathrm { ~ o ~ }}$ 的值非常接近', '其 $n_{\\mathrm{e}}$ 与 $n_{\\mathrm{o}}$ 的值非常接近'),
    ('因。光沿各向传播的速度是相同的，故。光的波面是球面', '因 o 光沿各向传播的速度是相同的，故 o 光的波面是球面'),
    ('而。光和e光在垂直光轴方向上的速度差别最大', '而 o 光和 e 光在垂直光轴方向上的速度差别最大'),
    ('因e光和。光沿光轴传播的速度相等', '因 e 光和 o 光沿光轴传播的速度相等'),
    ('此时e光和。光的波线重合', '此时 e 光和 o 光的波线重合'),
    ('此时e光和。光因波面不重合', '此时 e 光和 o 光因波面不重合'),
    ('从晶体射出的e光和。光虽然没有分开', '从晶体射出的 e 光和 o 光虽然没有分开'),
    ('制成能使。光和e光产生各种相位差', '制成能使 o 光和 e 光产生各种相位差'),
    ('在晶体内的e光和。光(它们的振动方向互相垂直)', '在晶体内的 e 光和 o 光（它们的振动方向互相垂直）'),
    ('e光和。光在 $N ^ { \\prime }$ 方向上振幅相等', 'e 光和 o 光在 $N\'$ 方向上振幅相等'),
    ('e光和。光叠加后一般形成椭圆偏振光', 'e 光和 o 光叠加后一般形成椭圆偏振光'),
    ('实验表明 $, 0$ 光和e光的折射率差正比于电场强度E的二次方', '实验表明，o 光和 e 光的折射率差正比于电场强度 $E$ 的二次方'),
    ('折射率分别为 $n _ { e }$ 和 $n _ { \\mathrm { \\ell _ { 9 }}}$', '折射率分别为 $n_{\\mathrm{e}}$ 和 $n_{\\mathrm{o}}$'),
    ('若晶片的厚度d使o光和e光产生的相位差，即 $\\frac { \\pi } { 2 }\\Delta \\varphi = \\frac { 2 \\pi } { \\lambda } ( n _ { _{o} } - n _ { _{e} } ) d = \\frac { \\pi } { 2 }$ ,这时', '若晶片的厚度 $d$ 使 o 光和 e 光产生的相位差 $\\Delta\\varphi = \\frac{2\\pi}{\\lambda}(n_{\\mathrm{o}} - n_{\\mathrm{e}})d = \\frac{\\pi}{2}$，这时'),
    ('将使进入其中的线偏振光 $\\vec { J } ^ { \\mathrm { z }}$ 生双折射', '将使进入其中的线偏振光产生双折射'),
    ('$( \\mathrm { K H } _ { 2 } \\mathrm { P } 0 _ { 4 } )$', '$(\\mathrm{KH_2PO_4})$'),
    ('这就是光弹效应在存在应力', '这就是光弹效应。在存在应力'),
    ('我们可以通过1/4波片满足 $\\Delta \\varphi = \\frac { \\pi } { 2 } \\Bigg )$ 把线偏振光变成圆偏振光', '我们可以通过 1/4 波片（满足 $\\Delta\\varphi = \\frac{\\pi}{2}$）把线偏振光变成圆偏振光'),
    ('对于半波片(满足 $\\Delta \\varphi = \\pi )$', '对于半波片（满足 $\\Delta\\varphi = \\pi$）'),
    ('设 $n _ { \\mathrm { o } } > n _ { \\mathrm { f }}$ ，则两偏振光', '设 $n_{\\mathrm{o}} > n_{\\mathrm{e}}$，则两偏振光'),
    ('因此，两相干光通过P₂后干涉加强或减弱的条件分别为 $\\mathrm { ~ P ~ } _ { 2 }$', '因此，两相干光通过 $P_2$ 后干涉加强或减弱的条件分别为'),
    ('解由于 $\\mathrm { P } _ { 1 } \\setminus \\mathrm { P } _ { 2 }$ 的偏振化方向互相垂直', '解　由于 $P_1$、$P_2$ 的偏振化方向互相垂直'),
    ('以 $\\alpha$ 表示 $\\mathrm { P } _ { 1 } \\setminus \\mathrm { P } _ { 2 }$ 的偏振化方向间的夹角', '以 $\\alpha$ 表示 $P_1$、$P_2$ 的偏振化方向间的夹角'),
    ('当外加电压超过一定阈值U后，除了电极表面附近的液晶分子仍保持 $U _ { \\mathrm { t h }}$ 原样附着于电极外', '当外加电压超过一定阈值 $U_{\\mathrm{th}}$ 后，除了电极表面附近的液晶分子仍保持原样附着于电极外'),
    ('当正好等于90°时，透射光的 $90 °$ 强度最大', '当 $\\varphi$ 正好等于 $90^{\\circ}$ 时，透射光的强度最大'),
    ('扭角约为15".分子长轴排列方向转过360°时', '扭角约为 15′，分子长轴排列方向转过 $360^{\\circ}$ 时'),
    # —— 11-14 ——
    ('称为折射光(图11-75). 法线', '称为折射光（图 11-75）。'),
    ('图11-75中的 $i _ { 1 } \\setminus i _ { 1 } ^ { \\prime }i _ { 2 }$ 分别是入射角、反射角和折射角', '图 11-75 中的 $i_1$、$i_1\'$、$i_2$ 分别是入射角、反射角和折射角'),
    ('简称折射率，记作n1（或 $n _ { 1 } (n _ { 2 } )$ .实验表明，任一介质中的光速与真空中的光速的关系为 $v _ { 1 } = c \\diagdown n _ { 1 }$ (或 $v _ { 2 } = c / n _ { 2 } )$', '简称折射率，记作 $n_1$（或 $n_2$）。实验表明，任一介质中的光速与真空中的光速的关系为 $v_1 = c/n_1$（或 $v_2 = c/n_2$）'),
    ('的折 射率', '的折射率'),
    ('光线2通过焦点(或其反 $F ;$ 向延长线通过焦点）', '光线2通过焦点（或其反向延长线通过焦点）'),
    ('若顶点0到物点的距离(物距)为p，顶点0到像点的距离(像距)为 $p ^ { \\prime }$', '若顶点 O 到物点的距离（物距）为 $p$，顶点 O 到像点的距离（像距）为 $p\'$'),
    ('比如，图11-80(a)中： $, p < 0 , f < 0 , p ^ { \\prime } > 0$ ;图11-80(b)中； $p < 0 , f < 0 , p ^ { \\prime } < 0 .$', '比如，图 11-80(a) 中：$p<0$，$f<0$，$p\'>0$；图 11-80(b) 中：$p<0$，$f<0$，$p\'<0$。'),
    ('其反向延长线会于一点F', '其反向延长线会聚于一点 F'),
    ('焦点在镜后：', '焦点在镜后。'),
    ('于 $F ^ { \\prime }$ 是两折射光(或其延长线)相交的点，即为物点所成的像', '于是两折射光（或其延长线）相交的点，即为物点所成的像'),
    ('径分别为r1、2的球面组成', '径分别为 $r_1$、$r_2$ 的球面组成'),
    ('记作n.透镜前后的介质 $n _ { \\mathrm { L } } .r _ { 1 } \\setminus r _ { 2 }$', '记作 $n_{\\mathrm{L}}$。透镜前后的介质'),
    ('折射率分别记作n。和n.当透镜的厚度d远小于两折射面曲率半径时，该透镜称为薄透镜.$n _ { \\mathbf { \\rho _ { 0 } } }n _ { \\mathrm { i }}$', '折射率分别记作 $n_{\\mathrm{o}}$ 和 $n_{\\mathrm{i}}$。当透镜的厚度 $d$ 远小于两折射面曲率半径时，该透镜称为薄透镜。'),
    ('其中 $, p ^ { \\prime } = p _ { 2 } ^ { \\prime }$', '其中 $p\' = p\'_2$（最终像的像距），'),
    ('也叫会聚透镜)的像方焦距 $f ^ { \\prime } > 0$ 凹透镜', '也叫会聚透镜）的像方焦距 $f\' > 0$；凹透镜'),
    ('通过透镜后过像方焦点：', '通过透镜后过像方焦点；'),
    ('虚像于人眼的明视距离 $s _ { \\scriptscriptstyle 0 } ( $ 约 25 cm)附近', '虚像于人眼的明视距离 $s_0$（约 25 cm）附近'),
    ('现代显微镜的Δ已约定为17\\~19cm', '现代显微镜的 $\\Delta$ 已约定为 17~19 cm'),
    ('就能获得不同的放 $\\Delta$ 大率', '就能获得不同的放大率'),
    ('附带影响到底片接收的光通量：', '附带影响到底片接收的光通量；'),
    ('但景深短：', '但景深短；'),
    ('感光底片 $\\textcircled{1}$ 上', '感光底片上'),
    # —— 全局字符对（必须放在最后）——
    ('相于', '相干'),
    ('十涉', '干涉'),
    ('由干', '由于'),
    ('人射', '入射'),
    ('引人光程', '引入光程'),
    ('分辨分领', '分辨本领'),
    ('点0', '点O'),
]

# —— 行插入（锚点子串 → 在该行之前插入若干行）——
LINE_INSERTS = [
    ('以铜作为阳极靶材料', ['## 例3']),              # 11-8 节无标题例题补题号
    ('在图11-80(a)、(b)中', [                          # 11-14 节凹面镜小节开头 OCR 缺失
        '## 二、球面镜上的反射成像',
        '## （1）凹面镜的反射成像',
        '［编者补写：本小节开头（凹面镜焦点、焦距 f=r/2 的推导及图 11-77～11-79）OCR 缺失；要点：平行于主光轴的近轴光线经凹面镜反射后会聚于焦点 F，焦距 f=r/2（r 为球面曲率半径）。以下为保留的原文。］',
    ]),
]

def preprocess(lines):
    """raw 行级预处理：去重 → 标题修复 → 整行重写 → 公式整行替换 → 定点修复 → 行插入。"""
    lines = drop_duplicate(lines)
    out = []
    for l in lines:
        st = l.strip()
        replaced = False
        for old, new in HEADING_FIXES:
            if st == old:
                out.append(new); replaced = True; break
        if replaced:
            continue
        for prefix, new in REWRITE_LINES:
            if st.startswith(prefix):
                if new is not None:
                    out.append(new)
                else:
                    print('  [预处理] 删除冗余行：%s…' % prefix[:20], file=sys.stderr)
                replaced = True; break
        if replaced:
            continue
        for key, new in FORMULA_LINE_FIXES:
            if key in st and st.startswith('$$'):
                out.append(new); replaced = True; break
        if replaced:
            continue
        out.append(l)
    # 定点修复（行内子串替换）
    miss = []
    for old, new in TEXT_FIX_PAIRS:
        cnt = sum(1 for l in out if old in l)
        if cnt == 0:
            miss.append(old[:24])
        out = [l.replace(old, new) if old in l else l for l in out]
    for m in miss:
        print('  [预处理][警告] 定点修复未命中：%s…' % m, file=sys.stderr)
    # 行插入
    final = []
    for l in out:
        for anchor, newlines in LINE_INSERTS:
            if anchor in l:
                final.extend(newlines)
                print('  [预处理] 锚点插入 %d 行：%s…' % (len(newlines), anchor[:16]), file=sys.stderr)
                break
        final.append(l)
    return final

# ============================================================
# 人工修补区 B：解析后处理（公式补写、手工表格、插图审查）
# ============================================================

# —— 式（11-44）及 N∥N′ 情形干涉条件：OCR 整式丢失，按原书补写 ——
POST_FORMULA_INSERTS = [
    ('干涉加强和减弱的条件分别为', [          # 第一处（N⊥N′），式（11-44）
        {'type': 'formula',
         'latex': (r"(n_{\mathrm{o}}-n_{\mathrm{e}})d+\frac{\lambda}{2}"
                   r"=\left\{\begin{array}{ll} k\lambda, & k=1,2,\cdots\ \text{（加强）} \\"
                   r" (2k+1)\dfrac{\lambda}{2}, & k=1,2,\cdots\ \text{（减弱）} \end{array}\right."),
         'label': '式（11-44）'},
        {'type': 'text', 'html': '<p>［编者补写：式（11-44）在原书 OCR 中整式缺失，按原书内容补上］</p>'},
    ]),
    ('干涉加强或减弱的条件分别为', [          # 第二处（N∥N′），原书未编号
        {'type': 'formula',
         'latex': (r"(n_{\mathrm{o}}-n_{\mathrm{e}})d"
                   r"=\left\{\begin{array}{ll} k\lambda, & k=1,2,\cdots\ \text{（加强）} \\"
                   r" (2k+1)\dfrac{\lambda}{2}, & k=0,1,2,\cdots\ \text{（减弱）} \end{array}\right.")},
        {'type': 'text', 'html': '<p>［编者补写：此式（N 与 N′ 平行情形）在原书 OCR 中整式缺失，按原书内容补上］</p>'},
    ]),
]

# —— 手工表格积木（LaTeX 表格环境 OCR 不可靠，按原书数据重建）——
TABLE_INSERTS = [
    ('表11-1列出了', {'type': 'table',
        'headers': ['晶体', '$n_{\\mathrm{o}}$', '$n_{\\mathrm{e}}$'],
        'rows': [['方解石', '1.658', '1.486'], ['电气石', '1.640', '1.620'],
                 ['硝酸钠', '1.585', '1.332'], ['石英', '1.543', '1.552'], ['冰', '1.309', '1.310']],
        'caption': '表 11-1 一些双折射晶体的折射率'}),
    ('表11-2是几种常用介质', {'type': 'table',
        'headers': ['介质', '折射率'],
        'rows': [['空气', '1.00029'], ['水', '1.333'], ['普通玻璃', '1.468'],
                 ['冕牌玻璃', '1.516'], ['火石玻璃', '1.603'], ['重火石玻璃', '1.755']],
        'caption': '表 11-2 几种常用介质的折射率（对钠黄光 λ=589.3 nm）'}),
]
TABLE_11_3_NOTE = ('可归纳成表11-3',
    '（原书表 11-3「各种形状的透镜」为图片式表格且 OCR 损坏，此处从略，请对照原书。）')

# ============================================================
# 插图审查区（规则 3：101 张全部逐张目检）
# 79 张保留并重写题注；16 张撤下（残缺/身份不明/与保留图重复）；
# 6 张为例题内嵌图（eb268b64、10411317、fe744e48、58550d9e、ce7875de、c38ca5a1）
# ============================================================
FIG_CAPTIONS = {
    '029acb83ca2886de03cd974c01a50b8997bcdf635dc086abb7389323d67e1260.png':
        '图 11-1(b) 波列的叠加（(a) 分图未提取到）',
    '8c07a8ce8d455bac264368fe48bcb4a3b21cf815b6bb43912de5b2a8c8afc0bc.png':
        '图 11-2 一个波列被分成两个相干波列',
    '7443fcc7432631c7d3065550a6422b48f15f7ddc4c4e67e1568ff9c5107defb6.png':
        '图 11-3 竖直肥皂膜上的干涉条纹',
    'fd6117716bdffb7b6ca17469856795dcdfbd0c63009bfa8a0edb037f8fc92e95.png':
        '图 11-4 激光束干涉实验',
    '3fc9a0db2e4134ac2096f18370ed23603426bb8063f1f8f9dd01a59898f2362f.png':
        '图 11-5(a) 杨氏双缝干涉实验装置（(b) 条纹照片未提取到）',
    '8111229985bbbf97139cd0264090da298a9dbdbea4e3fb7961e6ede6959f93de.png':
        '图 11-6 杨氏双缝干涉条纹的计算',
    '59c311e5929c0061e3d9b06aea3ad78630763444dd86062fcc1ae4a5d9aa1abe.png':
        '图 11-7 两种不同颜色光的干涉条纹位置错开',
    '85b8ba22de1ebfe199df5bb257f3724739779aeaaa461c393bd6034ac3393215.png':
        '图 11-8 杨氏双缝干涉的光强分布',
    'a168baba0b3c2dd18ef1cd53ae8d96807c5ecfce25e54af1cd2678dbde765550.png':
        '图 11-9 光在真空中和介质中的波长',
    'afe193d09f8732b6cc40d64f3bae10d5ce67b3ff158bb074dc3257b2b2eef24e.png':
        '图 11-11 双缝干涉的空间相干性',
    'c229fb37d845b894ea1219e9b70644e860dd08ba2a5dc519fa68492525b7faf7.png':
        '图 11-12 劳埃德镜实验示意图',
    '82beb5523f4fa1899b088ab5586ba04d4552f9de45111025062051d8f38d1245.png':
        '图 11-14 薄膜干涉',
    'f56426070d47be50a170d61b05d9f3259680687981736a4aea82527c3cd7d7ad.png':
        '图 11-15(b) 平行光斜入射（光通过透镜的光程；(a) 分图未提取到）',
    'dd6675a6feff124794afd00e418ee986add506b09bb8a24cc342027ff72450c6.png':
        '图 11-17 观察等倾干涉装置的原理图',
    'dad1f5760069d3a3ee23623e822c9e620f2c64c32bf9a370dd78af728cb8d26c.png':
        '图 11-18(a) 观察劈尖干涉的装置（(b) 条纹照片未提取到）',
    '85fc38d7eaa5a8dd79be10e255af618aea6cd4a634b0aa2acb906c130b19298f.png':
        '图 11-19 劈尖干涉条纹的形成',
    '94b93977166dcaca43a22771331b45f7e0493c1802b474d01ec8614475313f41.png':
        '图 11-21(c) 待验平板凹凸不平（光学元件表面的检验；(a)(b) 分图未提取到）',
    '1226288ed6bbe13a3481aa13a6b3a5ae75a74cae254c915cb39be1ea55e25115.png':
        '图 11-22(b) 牛顿环干涉图样（(a) 装置图未提取到）',
    'eceaf26c703a3c89d379668eb38f5f06e6dc81cdba9f700e334c9d811285da84.png':
        '图 11-24 迈克耳孙干涉仪的基本结构及光路图',
    'f62fd8ce9cf0b162fb634842b715557348d196a42f3955db408603eb3a0bffed.png':
        '图 11-25 迈克耳孙干涉仪的原理图',
    '9e32b3ff292a2be6e9626121ab363ecc3f478cc6e4ad70a82544faaf5080045c.png':
        '图 11-26(b) 缝宽可与波长相比拟时出现衍射条纹（光通过狭缝；(a) 分图未提取到）',
    '408856cd3dabd58c8411d919924ab9ef6b97056f521411f8bb12330a89d55f9f.png':
        '图 11-27(b) 多边形孔衍射图样（(a)(c) 分图未提取到）',
    '4e8ab815fad8346ee3dcee15e4e0ec088b798a563d08d743fd6faebf7bf35d91.png':
        '图 11-28 子波相干叠加',
    '3542099e3124685d5640895733164732e24c7e2fe04c2a4f6a5d864eaddf8860.png':
        '图 11-29 两类衍射（(a) 菲涅耳衍射、(b) 夫琅禾费衍射）',
    '9dd796bb02f9955b4cc6e630bb6a79427af6e999c4e54ff5abe3598f72e2d296.png':
        '图 11-30(a) 单缝衍射实验装置示意图',
    'b37cf2ca8f0c1451885bc02159293970f30ee3e625eb209e9b1c6286e2a364fd.png':
        '图 11-30(b) 单缝衍射条纹的强度分布',
    '7aa9b157c1c586341f07604d7e221f07f6f5e56fba6d6ee70be83cd9409ab93c.png':
        '图 11-31 单缝衍射原理图',
    '08a5e5e74ed9156e70e4a0697967db6bac38deb5b56430f14a6b0a383975e72d.png':
        '图 11-32(a) k=4 时的四个半波带',
    'cec1cc289575f31ddc4501b9bbc17556c9eb347377ead6353279bd8ced29dd0b.png':
        '图 11-32(b) k=3 时的三个半波带（单缝的菲涅耳半波带）',
    'a87fbb7b485b35f1751db46d4066edecf7d6012cefa425f8d9a5d4eb50e233a5.png':
        '图 11-34(c) 艾里斑张角与圆孔直径、波长的关系（(a)(b) 分图未提取到）',
    '3be5db0e3132c004bf11584126fa8a6cdf382e467c4ccc0e2e6b9ee3a81adf37.png':
        '图 11-35(c) 不能分辨（光学仪器的分辨本领；(a)(b) 分图未提取到）',
    '539bbf34c86a6be0156d5892ee890b23fb3cd0264bd6dae7528f4311ba4aa100.png':
        '图 11-37(a) 透射光栅（(b) 反射光栅图未提取到）',
    'ae0da6f69ee9cee1e7e1f8a771b52d264aec07bd5395caeea72bdfaf37026004.png':
        '图 11-38 透射式平面衍射光栅衍射示意图（实际装置中 f 比 (b+b′) 大得多）',
    '001031d27d0909547bb9b64904927088b8976406d41cae3c1da1c129e51b2eed.png':
        '图 11-39 多缝衍射条纹（1、2、3、5、6、20 条缝）',
    'ebbaeb3758f7349638adcc838122d7c4651e2ae73a42d304c53a0c518ff3993d.png':
        '图 11-40 光栅衍射明纹的形成',
    'd7d86cf44a2d035d3ca6f9dda88cc805834099b7ee933dfa33b09a0045240f4a.png':
        '图 11-41 光栅衍射条纹的光强分布示意图（N=4，两明纹之间几乎为一片暗区）',
    'a4804c0df858521af4fb329ea4896ab14c2c5cdf1d77871801c40eb9e8b23d50.png':
        '图 11-43 光栅的缺级现象',
    '8ac2e8726a772acc8b0ee1fd0d01758e6f4dad8b3b0509e1124f1d124e143eb4.png':
        '图 11-44 衍射光谱',
    '6bae6c49b93811689d30133fa8daf0918b3d8e820889450dd73e443e32e4cacd.png':
        '图 11-45 X 射线管的结构原理图',
    '4cf12563822a55130f4ae4c41b063cc10834214699fee73ad1cc03736a0b0e3c.png':
        '图 11-46(b) 劳厄斑点（(a) 单晶片衍射装置图未提取到）',
    'f09250c0115779981f797636868882bbdaa021e06f01c9f8f5f6cd7456fd1830.png':
        '图 11-47 布拉格反射',
    'd32b240d50bb229798dc88e4747577bfbf0db0ad72bb6d6e5499e8ceb0fb08b6.png':
        '图 11-48 X 射线衍射仪',
    '76a0dac91967a29681d48bfaedb5f0e5aa091a27313983f9e565d912fb616ab2.png':
        '图 11-49(a) DNA 的 X 射线衍射图样（(b) 冠状病毒形貌图未提取到）',
    'c96166c8e83fe94d39420b21dc6e5e5f9ce3b066d6f75dd001a6669e7091315e.png':
        '图 11-50(c) 纵波穿过狭缝（机械横波与纵波的区别；其余分图未提取到）',
    '7972a9bda7d75c3f4ee8e7ec0760478110e5c2976e4880f10cf0128b02ab9f7c.png':
        '图 11-51(b)(c) 自然光的分解与表示（(a) 分图未提取到）',
    '73867919d5d715d4c2a7c7bc0268f77cf0097d2d9f8f674b8c5d23ed694c5503.png':
        '图 11-52(d) 垂直纸面振动较强的部分偏振光（(a)~(c) 分图未提取到）',
    '51f4f523a2b404383f478fe212e9e1aa6ae1460027190be0f6df9198291ed7f2.png':
        '图 11-53 偏振片作为起偏器',
    '4b14778a6500335353b9cb0dc7694d2738a0dba9714392d990103c203694b2da.png':
        '图 11-54(c) A、B 偏振化方向互相垂直（偏振片作为检偏器；(a)(b) 分图未提取到）',
    '2f8bcb14544b742031508d47d20deb5f23ef2d3d8019c4190e558129c3dd1c04.png':
        '图 11-55 马吕斯定律',
    '08534178180bcd2d091c271ccf43183db41cd1d6504a23079682114cafd05db2.png':
        '图 11-56 观看 3D 电影',
    '2517163cd2812ca0b0fe6c315f5991888605d657afc6e3a9f23cdd8117b92acf.png':
        '图 11-57(b) 布儒斯特角入射时反射光为偏振光（(a) 分图未提取到）',
    '815ee7c2dd9a39df4df43dcb0a734695a887b7d31fd9015efdbffedf8b713917.png':
        '图 11-58 光通过玻璃片堆，折射光近似为偏振光',
    '4b0d36af8ed55f6c5bb3d7e318f8f3c7d66f07324b97802edc67135dacdaa2e9.png':
        '图 11-60(b) 沿光轴方向传播的光不发生双折射（(a) 分图未提取到）',
    '3aa46a99a59e2fb222d1d96bce8e8d915a8e4fc10017477eff18bf60354dfff3.png':
        '图 11-61(b) 自然光通过方解石时 o 光、e 光的偏振情形（(a) 分图未提取到）',
    '879a18fff8cad03961b2e4c2284b4f50ac6c979988ab378af56551d70b2bfee2.png':
        '图 11-62(b) 负晶体（o 光和 e 光的波阵面；(a) 正晶体分图未提取到）',
    '358a1f2bd6b3d4642e55a2028430cfbaa60786465670d3a42a103267bb4acbf8.png':
        '图 11-63(c) 光轴平行晶体表面（惠更斯原理解释双折射；(a)(b) 分图未提取到）',
    '00de97c5fe1fdbfba7289dc010d1bbc1d2c34ea462125f8a0bf13f2588b1b208.png':
        '图 11-64 克尔效应',
    'f78a1d77fef3858859672df7d22bb83ced27676fd4831c2bbf32eab958c4056f.png':
        '图 11-65 光弹效应',
    'ac2015c52b64f3f7172b440b5a75c49c8259117621d513cd38f16b125ec3e87b.png':
        '图 11-66 偏振光通过晶片',
    '78a1585935ac2a31112d841cf1dab01eb8e69390e1248d39ff74fc575a2b94fb.png':
        '图 11-67 偏振光的干涉',
    '6e32eb625fb63cbfe2c6c1d5fb389a358ecb53e6e210370cd8d61f64b5c54a40.png':
        '图 11-68 两相干偏振光振幅的确定（N⊥N′）',
    '28c6c28717ddbc011fe9dc99e867e590baafb9b98e396b0762d22bd8a50ac7f3.png':
        '图 11-69 两相干偏振光振幅的确定（N∥N′）',
    '5be2fdd0692f2a891f3c59530dc9a98c9cd34fa6859cb1fee0b82e3005d35ca4.png':
        '图 11-71(c) 胆甾型液晶（热致液晶的分类；(a)(b) 分图未提取到）',
    '4efee829bf08ca48ed8704dcfd9b6455c62ce6be4dfa245341993413f2f1e12b.png':
        '图 11-73 电控双折射型效应原理图',
    '2b6b9ace415eb9428ef13088e146bc0d4e1fb4c31bc72684400e875ec7af3b41.png':
        '图 11-74(b) 4K 大屏幕液晶彩电（(a) 显示屏结构示意图未提取到）',
    '3aee09a6788536332b6e4b2716145a2e8928cd09d304b3a378df07df590314b5.png':
        '图 11-76(c) 光学纤维（内窥镜和望远镜；(a)(b) 分图未提取到）',
    '959b5feba517bf32fbc5526174608843096d4d506938aaf9af1a2ee469451465.png':
        '图 11-80(b) 焦点外侧成像（凹面镜成像；(a) 分图未提取到）',
    '2812a3dab2d0fd61b4a864b9f4fb1a4a6d3a981f4567a6c55b0a3bc7535ddf18.png':
        '图 11-81 凸面镜的焦点',
    'f238902869f7595161290846c757bda6c246cbb2ecea34f04d93dd2469056660.png':
        '图 11-82 凸面镜成像',
    '2364b670f0c41946201c5e418006dc823fcb1705db4cdcd77d5b8973df334039.png':
        '图 11-83 球面折射光路图',
    '3ab330400559c14f01375ab5f4cc80871b34ab560796448cea4e07140fd7e96c.png':
        '图 11-84 球面折射成像及其横向放大率',
    'd513e4605305b7a8e164d95f284ee33f3b6b4505c0dcd835dcce492a6c776f13.png':
        '图 11-85 球面特殊光线作图法',
    'f97747270d5fc6c8ffbfcbde09ca7ec4fe3713951543c2b96e2f9f19fa280805.png':
        '图 11-86 薄透镜成像',
    'c62e47a708f4d0fdbe68342c4952740f86db22dd1ef23edb39cf618b163dde64.png':
        '图 11-87(a) 凸透镜成像',
    '0f76a6ecf542e3fb6a39b5c13abaabb3d7c9a2c3de2825ee3f7d3aca772646fe.png':
        '图 11-87(b) 凹透镜成像',
    'f055032474f29de6ece9feca63867d14871d374230fae285314ddf11a587b26e.png':
        '图 11-88(b) 凹透镜 f′=−a（薄透镜成像性质图；(a) 凸透镜分图未提取到）',
    '7efcc805ee8ce7f4fa700da35a3341c1b6ad0468aa295863edfcc4d69e50ebb5.png':
        '图 11-89 显微镜',
    '9c8438231ac2baf3e6dd9153ec42763e608bea3a87eaed2e9d24b0f84ee58893.png':
        '图 11-90 望远镜',
    '4f550f27c56dff51bf93fa36c9fd142d6c7def81160f97089f07635605ffaccf.png':
        '图 11-91 照相机',
}

# 第三轮目检：tex 臆造/简化重绘 → 换回 archive 教材原图扫描件（哈希键）
FIG_SRC_REPLACE = {
    '029acb83ca2886de03cd974c01a50b8997bcdf635dc086abb7389323d67e1260.png': 'fig11_1_original.png',  # 11-1
    '2517163cd2812ca0b0fe6c315f5991888605d657afc6e3a9f23cdd8117b92acf.png': 'fig11_57_original.png',  # 11-57
    '28c6c28717ddbc011fe9dc99e867e590baafb9b98e396b0762d22bd8a50ac7f3.png': 'fig11_69_original.png',  # 11-69
    '3542099e3124685d5640895733164732e24c7e2fe04c2a4f6a5d864eaddf8860.png': 'fig11_29_original.png',  # 11-29
    '3be5db0e3132c004bf11584126fa8a6cdf382e467c4ccc0e2e6b9ee3a81adf37.png': 'fig11_35_original.png',  # 11-35
    '4b0d36af8ed55f6c5bb3d7e318f8f3c7d66f07324b97802edc67135dacdaa2e9.png': 'fig11_60_original.png',  # 11-60
    '4efee829bf08ca48ed8704dcfd9b6455c62ce6be4dfa245341993413f2f1e12b.png': 'fig11_73_original.png',  # 11-73
    '539bbf34c86a6be0156d5892ee890b23fb3cd0264bd6dae7528f4311ba4aa100.png': 'fig11_37_original.png',  # 11-37
    '59c311e5929c0061e3d9b06aea3ad78630763444dd86062fcc1ae4a5d9aa1abe.png': 'fig11_7_original.png',  # 11-7
    '6e32eb625fb63cbfe2c6c1d5fb389a358ecb53e6e210370cd8d61f64b5c54a40.png': 'fig11_68_original.png',  # 11-68
    '7443fcc7432631c7d3065550a6422b48f15f7ddc4c4e67e1568ff9c5107defb6.png': 'fig11_3_original.png',  # 11-3
    '879a18fff8cad03961b2e4c2284b4f50ac6c979988ab378af56551d70b2bfee2.png': 'fig11_62_original.png',  # 11-62
    '94b93977166dcaca43a22771331b45f7e0493c1802b474d01ec8614475313f41.png': 'fig11_21_original.png',  # 11-21
    '9c8438231ac2baf3e6dd9153ec42763e608bea3a87eaed2e9d24b0f84ee58893.png': 'fig11_90_original.png',  # 11-90
    '9dd796bb02f9955b4cc6e630bb6a79427af6e999c4e54ff5abe3598f72e2d296.png': 'fig11_30a_original.png',  # 11-30(a)
    '9e32b3ff292a2be6e9626121ab363ecc3f478cc6e4ad70a82544faaf5080045c.png': 'fig11_26_original.png',  # 11-26
    'a168baba0b3c2dd18ef1cd53ae8d96807c5ecfce25e54af1cd2678dbde765550.png': 'fig11_9_original.png',  # 11-9
    'a4804c0df858521af4fb329ea4896ab14c2c5cdf1d77871801c40eb9e8b23d50.png': 'fig11_43_original.png',  # 11-43
    'a87fbb7b485b35f1751db46d4066edecf7d6012cefa425f8d9a5d4eb50e233a5.png': 'fig11_34_original.png',  # 11-34
    'ae0da6f69ee9cee1e7e1f8a771b52d264aec07bd5395caeea72bdfaf37026004.png': 'fig11_38_original.png',  # 11-38
    'b37cf2ca8f0c1451885bc02159293970f30ee3e625eb209e9b1c6286e2a364fd.png': 'fig11_30b_original.png',  # 11-30(b)
    'c229fb37d845b894ea1219e9b70644e860dd08ba2a5dc519fa68492525b7faf7.png': 'fig11_12_original.png',  # 11-12
    'cec1cc289575f31ddc4501b9bbc17556c9eb347377ead6353279bd8ced29dd0b.png': 'fig11_32b_original.png',  # 11-32(b)
    'eceaf26c703a3c89d379668eb38f5f06e6dc81cdba9f700e334c9d811285da84.png': 'fig11_24_original.png',  # 11-24
    'f62fd8ce9cf0b162fb634842b715557348d196a42f3955db408603eb3a0bffed.png': 'fig11_25_original.png',  # 11-25
    'f78a1d77fef3858859672df7d22bb83ced27676fd4831c2bbf32eab958c4056f.png': 'fig11_65_original.png',  # 11-65
    'fd6117716bdffb7b6ca17469856795dcdfbd0c63009bfa8a0edb037f8fc92e95.png': 'fig11_4_original.png',  # 11-4
}

# —— 第四轮复核：程序重绘图改为独立文件名引用（in-place 覆盖会被生成器 copy2 静默回退） ——
FIG_SRC_REDRAW = {
    '3fc9a0db2e4134ac2096f18370ed23603426bb8063f1f8f9dd01a59898f2362f.png': 'fig11_5_redraw.png',
    '8111229985bbbf97139cd0264090da298a9dbdbea4e3fb7961e6ede6959f93de.png': 'fig11_6_redraw.png',
    '85b8ba22de1ebfe199df5bb257f3724739779aeaaa461c393bd6034ac3393215.png': 'fig11_8_redraw.png',
    'afe193d09f8732b6cc40d64f3bae10d5ce67b3ff158bb074dc3257b2b2eef24e.png': 'fig11_11_redraw.png',
    'f56426070d47be50a170d61b05d9f3259680687981736a4aea82527c3cd7d7ad.png': 'fig11_15_redraw.png',
    'dd6675a6feff124794afd00e418ee986add506b09bb8a24cc342027ff72450c6.png': 'fig11_17_redraw.png',
    '85fc38d7eaa5a8dd79be10e255af618aea6cd4a634b0aa2acb906c130b19298f.png': 'fig11_19_redraw.png',
    '1226288ed6bbe13a3481aa13a6b3a5ae75a74cae254c915cb39be1ea55e25115.png': 'fig11_22_redraw.png',
    '408856cd3dabd58c8411d919924ab9ef6b97056f521411f8bb12330a89d55f9f.png': 'fig11_27_redraw.png',
    '001031d27d0909547bb9b64904927088b8976406d41cae3c1da1c129e51b2eed.png': 'fig11_39_redraw.png',
    '7972a9bda7d75c3f4ee8e7ec0760478110e5c2976e4880f10cf0128b02ab9f7c.png': 'fig11_51_redraw.png',
    '51f4f523a2b404383f478fe212e9e1aa6ae1460027190be0f6df9198291ed7f2.png': 'fig11_53_redraw.png',
    '3aa46a99a59e2fb222d1d96bce8e8d915a8e4fc10017477eff18bf60354dfff3.png': 'fig11_61_redraw.png',
}

FIG_REMOVE = {
    '35102ed84c77f36b38fd02121e29e2f8d4ec9d60b5952de35d6d514fbfae964c.png',  # 图 11-14 区域重复/残
    '5b19a2d92351c713d4ad80d1b8fdaf7c8e11815130cb0113f020d5d2480b0aac.png',
    '3c0b3078ccd8af889bfd4447f8686b35826c208740f831db9216687d21e37a02.png',
    'ebe65a8e8e29c1e3398c85e6e8abad159f8eacc4f0ffd921f8c3e87e8f5c794e.png',  # 图 11-17 区域重复/残
    '01289ea7a1914ea8d903669c4b4b006bb4c1c7d2ae90c36253dd5d486323e348.png',
    'b52ecc0a898f10836dce0e7d9e86a5a63806af97936a7291397f30f9e2a14958.png',
    '8b446ebc26fdd6cb064bf781a5bf6ec9675f872ce359ae3119d5033f3328110a.png',
    'f6e4bce6a0763398ffff8f3da8628c82957797cd5770f0858a48db83be40cdcb.png',
    'a13ad063894d29bac3b7a13dbab6425587dc78a4714af2ce0b5c608f220e4f33.png',  # 身份不确定
    'c8b56f10fae06f2ef2d73d4ec5a49f7546f89655463c9f9fdbba5c06984c9329.png',  # 2.8KB 残缺
    '2f53c41c3be0410b49db1e78ec0502417f39840d7d675abfc7079819a579bbf2.png',  # 图 11-50(d) 冗余
    '4802035fe070bfedbfee9400583b417ad75016f757794f85f014ebb43138f734.png',  # 重复段内嵌图
    'd6f1e932e11c6ef016111fee68fcbde16969d406f89f2620214db7a4b8217936.png',  # 图 11-89 空白裁剪
    '9a2907c5934fb342831e7a8736a90899164b2d6aed4cd21d71ce79d3cea1b9d2.png',
    '35bb47eda6825d3be49274569a02bb0088a53568cd974b36f4165a86d7dbe3b5.png',
    'aa757d1d9f9e3fa30d035be9f7e3bac18e05738c8a5920734a653ac4f0d48e6d.png',
}

# —— 断行题注遗留的孤儿段落 / 页边图题注，整段删除 ——
TEXT_DROP_RES = [
    r'^文档：',
    r'^迈克耳孙$',
    r'^托马斯·杨$',
    r'^布拉格父子$',
    r'^偏光太阳镜$',
    r'^振幅矢量叠加$',
    r'^图 11-42 N个光',
    r'^图11-10$',
    r'^图 11-23$',
    r'^图11-20干涉膨胀仪结构示意图$',
    r'^\(11-31\)$',
    r'^\(11-52\)$',
    r'^图 11-75 光的反射和折射定律$',
    r'^图11-72 扭曲向列型效应',
    r'^1—液晶',
    r'^劈尖干涉条纹的形成$',
    r'^这里只画出两片玻璃',
    r'^平面衍射光栅$',
    r'^实际装置中,f比',
    r'^图 11-37$',
    r'^图 11-15 光通过透镜的光程$',
    r'^图 11-30 单缝衍射',
    r'^在两明纹之间几乎为一片暗区$',
    r'^图 11-46 X 射线的衍射实验',
    r'^图 11-49$',
    r'^图 11-51 自然光$',
    r'^图11-52 线偏振光和部分偏振光$',
    r'^图11-54 偏振片作为检偏器$',
    r'^图11-57 反射和折射偏振$',
    r'^图 11-60 双折射$',
    r'^图11-61方解石的双折射$',
    r'^图 11-62 o 光和 e 光的波阵面$',
    r'^图11-63用惠更斯原理解释双折射现象$',
    r'^图11-71.热致液晶的分类$',
    r'^图 11-74 液晶显示$',
    r'^图11-76 内窥镜和望远镜$',
    r'^图11-80凹面镜成像$',
    r'^图11-88 薄透镜成像性质图$',
    r'^表 11-1 一些双折射',
    r'^晶体的折射率$',
    r'^表11-2 几种常用介质的折射率$',
    r'^表11-3 各种形状的透镜',
    r'^\([a-z][)）]',                          # 所有 (a)/(b)… 子图题注孤行
]

def fig_key(name):
    """剥离 OCR 文件名的 pages_X_Y_ 前缀，取 64 位哈希名作为查找键。"""
    return re.sub(r'^pages_\d+_\d+_', '', name)

def audit_figures(blocks):
    """插图审查后处理：撤图 → 换注 → 删孤立题注段落。"""
    out = []
    for b in blocks:
        if b['type'] == 'figure':
            nm = fig_key(Path(b.get('src', '')).name)
            if nm in FIG_REMOVE:
                print('  [插图审查] 撤下残缺/存疑图：%s' % nm[:24], file=sys.stderr)
                continue
            if nm in FIG_SRC_REDRAW:
                print('  [插图审查] 重绘图引用独立文件：%s' % nm[:24], file=sys.stderr)
                b['src'] = 'assets/images/ch11/%s' % FIG_SRC_REDRAW[nm]
            if nm in FIG_SRC_REPLACE:
                print('  [插图审查] tex 重绘换 archive 原图：%s' % nm[:24], file=sys.stderr)
                b['src'] = 'assets/images/ch11/%s' % FIG_SRC_REPLACE[nm]
                cap = FIG_CAPTIONS.get(nm, '')
                if cap and 'archive' not in cap:
                    b['caption'] = cap + '（archive 教材原图扫描件；第三轮目检撤下 tex 重绘）'
            if 'archive' in (b.get('caption') or ''):
                pass
            elif nm in FIG_CAPTIONS:
                b['caption'] = FIG_CAPTIONS[nm]
            else:
                print('  [插图审查][警告] 保留图缺少人工题注：%s' % nm[:24], file=sys.stderr)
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

# ============================================================
# 人工精选区：苏格拉底话题（取自教材「问题」）与作业（取自教材「习题」）
# ============================================================
INTRO = {
    'type': 'intro',
    'summary': '本章进入波动光学与几何光学：光的相干性（波列分割、相干条件）、光程与光程差，杨氏双缝干涉与劳埃德镜，薄膜干涉（等倾、等厚）、劈尖与牛顿环、迈克耳孙干涉仪；惠更斯-菲涅耳原理，夫琅禾费单缝衍射与圆孔衍射、光学仪器的分辨本领，衍射光栅与 X 射线衍射；光的偏振性、马吕斯定律、反射折射偏振与布儒斯特角，双折射、偏振光的干涉、液晶；以及几何光学基本定律与球面镜、薄透镜、显微镜、望远镜、照相机的成像。',
    'prerequisites': ['机械振动与机械波（第九章、第十章：波的叠加原理与相干条件）', '三角函数与小角近似（sinθ≈tanθ≈θ）'],
    'objectives': ['理解相干条件与光程差的概念，会分析双缝干涉的条纹分布', '掌握薄膜干涉（等倾/等厚）的光程差条件，会算劈尖、牛顿环与迈克耳孙干涉仪问题', '理解惠更斯-菲涅耳原理与半波带法，掌握单缝衍射与光栅方程', '掌握瑞利判据与布拉格公式，会算分辨本领与晶面间距', '掌握马吕斯定律与布儒斯特角，理解双折射与偏振光的干涉', '会用几何光学成像公式（球面镜、薄透镜）并了解显微镜、望远镜的放大率']
}

SOCRATIC = {
    'type': 'socratic',
    'chapter': '11 光学',
    'sessions': [
        {'label': '第 1 次课讨论（11-1 ～ 11-2：相干光与双缝干涉）',
         'topics': [
            {'title': '两盏钠光灯能干涉吗？（教材问题 11-1）',
             'question': '两盏钠光灯发出波长相同的光，照射到点 P，能否产生干涉？如果只用一盏钠光灯，并用黑纸盖住它的中部，使 A、B 两部分的光同时照射到点 P，又能否产生干涉？提示：相干条件要求「频率相同、振动方向相同、相位差恒定」——两个独立光源（甚至同一光源的两个独立发光部分）发出的波列，相位差能恒定吗？「来自同一波列的分割」和「两个独立波列」有何本质区别？'}
         ]},
        {'label': '第 2 次课讨论（11-3 ～ 11-4：薄膜干涉·劈尖·牛顿环）',
         'topics': [
            {'title': '劈尖平移时条纹往哪跑？（教材问题 11-10）',
             'question': '若劈尖的上表面向上平移，干涉条纹会发生怎样的变化？若上表面向右平移呢？若劈尖角增大呢？提示：等厚干涉的每一条条纹都对应一个确定的膜厚——试着盯住「某一级条纹必须待在厚度等于某值的地方」，当厚度场整体平移或压缩时，条纹只能跟着它跑。条纹总数变不变？间距变不变？'}
         ]},
        {'label': '第 3 次课讨论（11-5 ～ 11-8：衍射·圆孔·光栅）',
         'topics': [
            {'title': '为什么声波的衍射比光波显著？（教材问题 11-15）',
             'question': '日常生活中，人可以隔着墙壁听到声音，却很难隔着墙壁看到物体——为什么声波的衍射比光波显著得多？提示：衍射现象的明显程度取决于波长与障碍物（或孔径）线度的比值。可闻声波的波长量级是多少？可见光呢？打开单缝衍射仿真器，把缝宽 b 调大、波长 λ 调小，图样会怎样变化？'}
         ]},
        {'label': '第 4 次课讨论（11-9 ～ 11-14：偏振·双折射·几何光学）',
         'topics': [
            {'title': '双缝后放偏振片，条纹还在吗？（教材问题 11-26）',
             'question': '在杨氏双缝干涉实验的双缝后面各放置一片偏振片。若两偏振片的偏振化方向互相平行，屏上干涉条纹的极大值有何变化？若互相垂直，干涉条纹又有何变化？提示：回到相干条件——它对两束光的「振动方向」提出了什么要求？振动方向互相垂直的两束光叠加时，合光强中还有交叉项吗？'}
         ]},
    ]
}

HOMEWORK = {
    'type': 'homework',
    'title': '本章作业',
    'allowRetry': 2,
    'showAnswerAfter': True,
    'batches': [
        {'title': '第 1 次作业（11-1 ～ 11-2：相干光·光程·双缝干涉）',
         'dueDate': '2026-08-23T23:59:59+08:00',
         'items': [
            {'type': 'choice',
             'question': '［教材习题 11-1］在双缝干涉实验中，若单色光源 S 到两缝 S₁、S₂ 距离相等，则观察屏上中央明纹位于图中 O 处。现将光源 S 向下移动到示意图中的 S′ 位置，则（　）',
             'options': ['中央明纹向上移动，且条纹间距增大', '中央明纹向上移动，且条纹间距不变',
                         '中央明纹向下移动，且条纹间距增大', '中央明纹向下移动，且条纹间距不变'],
             'answer': 1,
             'explanation': '选 B。光源 S 下移后，S 到两缝的光程不再相等，为使 S→S₁→P 与 S→S₂→P 的总光程相等，中央明纹须向上移动；条纹间距 Δx=d′λ/d 只由 d′、λ、d 决定，不受光源位置影响，故间距不变。（答案册未收录 11-1～11-9 选择题答案，本答案按公式推定）'},
            {'type': 'fill',
             'question': '［教材习题 11-11］在双缝干涉实验中，用波长 λ=546.1 nm 的单色光照射，双缝与屏的距离 d′=300 mm。现测得中央明纹两侧的两个第五级明纹的间距为 12.2 mm，则双缝间的距离为 ______ mm。',
             'blanks': [{'answer': '0.134', 'tolerance': 0.002}],
             'explanation': '第五级明纹位置 x₅=5d′λ/d，两侧间距 2x₅=10d′λ/d，故 d=10d′λ/Δx=10×300×546.1×10⁻⁶/12.2≈0.134 mm。（答案册：0.134 mm）'},
            {'type': 'calculation',
             'question': '［教材习题 11-10］在双缝干涉实验中，两缝间距为 0.30 mm，用单色光垂直照射双缝，在离缝 1.20 m 的屏上测得中央明纹一侧第 5 条暗纹与另一侧第 5 条暗纹间的距离为 22.78 mm。问所用光的波长为多少？是什么颜色的光？',
             'answer': 632.8, 'unit': 'nm', 'tolerance': 1,
             'solution': '第 5 条暗纹满足 x=(2k−1)d′λ/(2d)，k=5，即 x₅=9d′λ/(2d)，两侧间距 2x₅=9d′λ/d。故 λ=22.78×10⁻³×0.30×10⁻³/(9×1.20)=6.328×10⁻⁷ m=632.8 nm，为红光。（答案册：632.8 nm，红光）'},
            {'type': 'qa',
             'question': '［教材问题 11-2］由相干光源 S₁ 和 S₂ 发出的波长为 λ 的单色光，分别通过两种介质（折射率分别为 n₁ 和 n₂，且 n₁>n₂）射到这两种介质分界面上的一点 P。已知两光源到点 P 的距离均为 r。问这两条光的几何路程是否相等？光程是否相等？光程差是多少？',
             'rubric': '明确回答几何路程相等（均为 r）（2 分）；明确回答光程不相等（2 分）；写出光程差 Δ=(n₁−n₂)r（4 分）；能解释「光程=折射率×几何路程」的物理意义（2 分）',
             'reference': '几何路程相等，都是 r。光程不相等：两条光的光程分别为 n₁r 和 n₂r，光程差 Δ=n₁r−n₂r=(n₁−n₂)r。正因光程不同，两束光在 P 点存在相位差，相遇时会发生干涉。',
             'maxScore': 10},
         ]},
        {'title': '第 2 次作业（11-3 ～ 11-4：薄膜干涉·劈尖·牛顿环·迈克耳孙干涉仪）',
         'dueDate': '2026-08-27T23:59:59+08:00',
         'items': [
            {'type': 'choice',
             'question': '［教材习题 11-3］两个直径有微小差别的彼此平行的滚柱之间的距离为 L，夹在两块平面晶体的中间，形成空气劈尖。当单色光垂直入射时，产生等厚干涉条纹。如果滚柱之间的距离 L 变小，那么在 L 范围内干涉条纹的（　）',
             'options': ['数目减小，间距变大', '数目减小，间距不变', '数目不变，间距变小', '数目增加，间距变小'],
             'answer': 2,
             'explanation': '选 C。两滚柱直径差不变 ⇒ 劈尖两端厚度差不变 ⇒ 条纹总数 N=2Δd/λ 不变；L 变小使同样多的条纹挤在更短距离内，间距变小。（答案册未收录 11-1～11-9 选择题答案，本答案按公式推定）'},
            {'type': 'calculation',
             'question': '［教材习题 11-18］利用空气劈尖测细丝直径。已知 λ=589.3 nm，L=2.888×10⁻² m，测得 30 条条纹的总宽度为 4.295×10⁻³ m，求细丝直径 d。',
             'answer': 5.75e-5, 'unit': 'm', 'tolerance': 5e-7,
             'solution': '30 条条纹之间为 29 个间隔，条纹间距 Δx=4.295×10⁻³/29=1.481×10⁻⁴ m。由 d=Lλ/(2Δx)=2.888×10⁻²×589.3×10⁻⁹/(2×1.481×10⁻⁴)≈5.75×10⁻⁵ m。（答案册：5.75×10⁻⁵ m）'},
            {'type': 'fill',
             'question': '［教材习题 11-23］在利用牛顿环测未知单色光波长的实验中，当用波长为 589.3 nm 的钠黄光垂直照射时，测得第 1 和第 4 个暗环的距离为 Δr=4.00×10⁻³ m；当用波长未知的单色光垂直照射时，测得第 1 和第 4 个暗环的距离为 Δr′=3.85×10⁻³ m。则该单色光的波长为 ______ nm。',
             'blanks': [{'answer': '546', 'tolerance': 2}],
             'explanation': '暗环半径 rₖ=√(kRλ)，第 4 与第 1 暗环间距 Δr=√(Rλ)(√4−√1)=√(Rλ)，故 λ′=λ(Δr′/Δr)²=589.3×(3.85/4.00)²≈546 nm。（答案册：546 nm）'},
            {'type': 'qa',
             'question': '［教材问题 11-12］劈尖干涉中两相邻条纹间的距离相等，为什么牛顿环干涉中两相邻条纹间的距离不相等？如果要相等，对透镜应作怎样的处理？',
             'rubric': '指出劈尖膜厚随距离线性变化（2 分）；指出牛顿环空气膜厚 d∝r²（非线性），故条纹内疏外密（4 分）；给出使条纹等间距的合理处理（如改用使膜厚随 r 线性变化的曲面透镜）（4 分）',
             'reference': '劈尖的空气膜厚度随位置线性增加（d=xθ），故等厚条纹等间距；牛顿环的空气膜厚度 d≈r²/(2R) 随半径的平方增加，越向外厚度增长越快，条纹内疏外密、间距不等。若要等间距，应使膜厚随 r 线性变化，例如把平凸透镜的球面改为适当的旋转曲面（使 d∝r）。',
             'maxScore': 10},
         ]},
        {'title': '第 3 次作业（11-5 ～ 11-8：单缝衍射·圆孔·光栅·X 射线衍射）',
         'dueDate': '2026-08-31T23:59:59+08:00',
         'items': [
            {'type': 'choice',
             'question': '［教材习题 11-5］在单缝夫琅禾费衍射实验中，波长为 λ 的单色光垂直入射在宽度为 3λ 的单缝上，对应于衍射角为 30° 的方向，单缝处波阵面可分成的半波带数目为（　）',
             'options': ['2 个', '3 个', '4 个', '6 个'],
             'answer': 1,
             'explanation': '选 B。半波带数 N=b·sinθ/(λ/2)=3λ×sin30°/(λ/2)=3λ×0.5×2/λ=3。（答案册未收录 11-1～11-9 选择题答案，本答案按公式推定）'},
            {'type': 'fill',
             'question': '［教材习题 11-30（单缝部分）］已知单缝宽度 b=1.0×10⁻⁴ m，透镜焦距 f=0.50 m，用 λ₁=400 nm 和 λ₂=760 nm 的单色平行光分别垂直照射。则这两种光的第一级明纹离屏中心的距离分别为 ______ mm、______ mm，这两条明纹之间的距离为 ______ mm。',
             'blanks': [{'answer': '3.0', 'tolerance': 0.05}, {'answer': '5.7', 'tolerance': 0.05}, {'answer': '2.7', 'tolerance': 0.05}],
             'explanation': '第一级明纹近似位于 x=1.5λf/b：x₁=1.5×400×10⁻⁹×0.50/1.0×10⁻⁴=3.0 mm，x₂=5.7 mm，相距 2.7 mm。（答案册：3.0 mm、5.7 mm、2.7 mm）'},
            {'type': 'calculation',
             'question': '［教材习题 11-33］一束平行光垂直入射到某个光栅上，该光束有两种波长的光，λ₁=440 nm 和 λ₂=660 nm。实验发现，两种波长的谱线（不计中央明纹）第二次重合于衍射角 φ=60° 的方向上，求此光栅的光栅常量。',
             'answer': 3.05e-6, 'unit': 'm', 'tolerance': 3e-8,
             'solution': '重合条件 k₁λ₁=k₂λ₂，λ₂/λ₁=3/2，故第一次重合 k₁=3、k₂=2，第二次重合 k₁=6、k₂=4。由 d·sinφ=k₁λ₁：d=6×440×10⁻⁹/sin60°≈3.05×10⁻⁶ m。（答案册：3.05 μm）'},
            {'type': 'qa',
             'question': '［教材问题 11-17］光栅衍射和单缝衍射有何区别？为何光栅衍射的明纹特别明亮？',
             'rubric': '指出光栅衍射是单缝衍射与多缝干涉的共同结果（3 分）；指出单缝衍射图样是光栅条纹的调制包络（2 分）；用振幅叠加说明主极大光强 I∝N²（3 分）；提及缝数多使明纹又细又亮、暗区宽广（2 分）',
             'reference': '单缝衍射是一条缝上各子波源的干涉；光栅衍射则是每条缝的衍射光之间再做多缝干涉，总图样=单缝衍射因子×多缝干涉因子。主极大处 N 条缝的振动同相叠加，振幅为单缝的 N 倍，光强为 N² 倍；而相邻主极大之间有 N−1 个暗纹和 N−2 个次极大，所以缝数越多，明纹越细越亮、背景越暗。',
             'maxScore': 10},
         ]},
        {'title': '第 4 次作业（11-9 ～ 11-14：偏振·双折射·液晶·几何光学）',
         'dueDate': '2026-09-04T23:59:59+08:00',
         'items': [
            {'type': 'choice',
             'question': '［教材习题 11-7］三个偏振片 P₁、P₂ 与 P₃ 堆叠在一起，P₁ 与 P₃ 的偏振化方向相互垂直，P₂ 与 P₁ 的偏振化方向间的夹角为 45°。强度为 I₀ 的自然光入射于偏振片 P₁，并依次透过偏振片 P₂ 与 P₃，则通过三个偏振片后的光强为（　）',
             'options': ['I₀/16', '3I₀/8', 'I₀/8', 'I₀/4'],
             'answer': 2,
             'explanation': '选 C。自然光过 P₁ 后为 I₀/2；由马吕斯定律，过 P₂ 后为 (I₀/2)cos²45°=I₀/4；再过 P₃（与 P₂ 夹角 45°）为 (I₀/4)cos²45°=I₀/8。（答案册未收录 11-1～11-9 选择题答案，本答案按公式推定）'},
            {'type': 'fill',
             'question': '［教材习题 11-40］试计算用方解石晶体制成的对波长分别为 λ₁=589.3 nm 的钠黄光和 λ₂=546.1 nm 的汞灯绿光的 1/4 波片的最小厚度（方解石的双折射率 nₒ−nₑ=0.172）。分别为 ______ nm、______ nm。',
             'blanks': [{'answer': '857', 'tolerance': 3}, {'answer': '794', 'tolerance': 3}],
             'explanation': '1/4 波片最小厚度 d=λ/[4(nₒ−nₑ)]：d₁=589.3/(4×0.172)≈857 nm，d₂=546.1/(4×0.172)≈794 nm。（答案册：857 nm、794 nm）'},
            {'type': 'calculation',
             'question': '［教材习题 11-38］使自然光通过两个偏振化方向相交 60° 的偏振片，透射光强为 I₁。今在这两个偏振片之间插入另一偏振片，它的偏振化方向与前两个偏振片均成 30° 角，则透射光强为多少（以 I₁ 的倍数作答）？',
             'answer': 2.25, 'unit': 'I₁', 'tolerance': 0.02,
             'solution': '插入前：I₁=(I₀/2)cos²60°=I₀/8。插入后：I=(I₀/2)cos²30°·cos²30°=(I₀/2)(3/4)(3/4)=9I₀/32。故 I/I₁=(9/32)/(1/8)=9/4=2.25。（答案册：2.25 I₁）'},
            {'type': 'qa',
             'question': '［教材问题 11-24］当汽车在马路上奔驰时，司机经常会因前方汽车后窗玻璃或地面等的反射光而感到眩目。如果司机戴上用二向色性材料制作的偏振太阳镜，就可以减少眩目的光线。试解释这一现象的物理原理，并说明镜片的偏振化方向应如何取向。',
             'rubric': '指出玻璃/地面的反射光是部分偏振光，且水平方向振动占优势（4 分）；指出偏振镜片利用二向色性，只让某一方向振动的光通过（3 分）；说明镜片的偏振化方向应取竖直方向以阻挡水平振动的反射眩光（3 分）',
             'reference': '太阳光经玻璃、路面（近似水平面）反射后成为部分偏振光，其中以垂直于入射面、即平行于地面的水平振动占优势——这就是眩光的主要成分。偏振太阳镜利用二向色性，只让沿镜片偏振化方向振动的光通过。把镜片的偏振化方向取为竖直方向，水平振动的反射眩光即被大幅削弱，而景物光的竖直分量仍能进入眼睛。',
             'maxScore': 10},
         ]},
    ]
}

# ============================================================
# 配套视频（资源已核实：B 站 BV1eK4y1E7Cb《【大学物理】东北大学 马文蔚（高清版）》
# 全 89 集，?p=53～64 页面标题已逐条验证。
# 编号说明：视频标题中的 11.x 是东北大学课程自己的讲次编号，与教材小节号
# （11-1～11-14）并不一一对应；卡片标题不显示讲次编号，以教材小节号标注覆盖范围。
# ============================================================
BVID_MWW = 'BV1eK4y1E7Cb'

def video_block(page, part_title, covers, duration, session):
    link = 'https://www.bilibili.com/video/%s?p=%d' % (BVID_MWW, page)
    return {'type': 'video', 'source': 'bilibili', 'bvid': BVID_MWW, 'page': page,
            'title': '📺 视频学习：' + part_title,
            'caption': ('东北大学《大学物理》MOOC 课堂录播（马文蔚《物理学》配套课程），%s 配套；'
                        '本讲对应教材 %s，时长 %s。'
                        '注意：视频标题里的 11.x 是该课程的讲次编号，与教材小节号不同，'
                        '请以本卡片标注的教材小节为准。'
                        '<a href="%s" target="_blank" rel="noopener">在 B 站打开本讲 ↗</a>'
                        '（嵌入加载失败、或想看弹幕与讲义时点此）'
                        ) % (session, covers, duration, link)}

SIM_DOUBLE_SLIT = {'type': 'simulation', 'simId': 'young-double-slit',
    'title': '杨氏双缝干涉仿真器',
    'hint': '拖动波长 λ 与双缝间距 d 滑块，观察条纹带与光强曲线变化；坐标刻度固定，验证 Δx=d′λ/d：λ 越大、d 越小，条纹越疏。'}
SIM_SINGLE_SLIT = {'type': 'simulation', 'simId': 'single-slit',
    'title': '单缝夫琅禾费衍射仿真器',
    'hint': '拖动缝宽 b 与波长 λ 滑块，观察 I=I₀(sinβ/β)² 光强曲线与条纹带；坐标刻度固定，读出中央明纹宽度 Δx₀=2λf/b 与第一级暗纹位置。'}

# 交互积木插入位置：before_section → 在该节标题积木之前插入（即上一节内容的末尾）
INSERTS = {
    '11.2': [  # 11-1 结束后（课程 11.1 讲覆盖教材 11-1 及光程差概念）
        video_block(53, '光源 相干光 光程差', '11-1 相干光、11-2 中「光程和光程差」', '36:32', '第 1 次课'),
    ],
    '11.3': [  # 11-2 结束后：双缝仿真器 + 第 1 次课视频（课程 11.2 讲覆盖教材 11-2）
        SIM_DOUBLE_SLIT,
        video_block(54, '杨氏双缝干涉 劳埃德镜', '11-2 杨氏双缝干涉·劳埃德镜', '1:00:36', '第 1 次课'),
    ],
    '11.4': [  # 11-3 结束后（课程 11.3 讲覆盖教材 11-3）
        video_block(55, '薄膜干涉 等倾干涉', '11-3 薄膜干涉', '1:03:21', '第 2 次课'),
    ],
    '11.7': [  # 11-6 结束后：单缝仿真器 + 第 3 次课视频（课程 11.4 讲覆盖教材 11-5、11-6）
        SIM_SINGLE_SLIT,
        video_block(58, '夫琅禾费单缝衍射', '11-5 光的衍射、11-6 夫琅禾费单缝衍射', '52:07', '第 3 次课'),
    ],
    '11.8': [  # 11-7 结束后（课程 11.5 讲覆盖教材 11-7）
        video_block(59, '夫琅禾费圆孔衍射 光学仪器的分辨本领', '11-7 圆孔衍射·分辨本领', '36:47', '第 3 次课'),
    ],
    '11.9': [  # 11-8 结束后（课程 11.7 讲覆盖教材 11-8 中「X 射线的衍射」）
        video_block(61, 'X 射线的衍射', '11-8 中「X 射线的衍射」', '36:56', '第 3 次课'),
    ],
    '11.10': [  # 11-9 结束后（课程 11.8 讲覆盖教材 11-9）
        video_block(62, '光的偏振 马吕斯定律', '11-9 光的偏振性·马吕斯定律', '53:37', '第 4 次课'),
    ],
    '11.12': [  # 11-11 结束后（课程 11.9 讲覆盖教材 11-11；11-10、11-12～11-14 该课程未授，不嵌）
        video_block(63, '双折射', '11-11 双折射', '38:46', '第 4 次课'),
    ],
}

# 节内插入：锚定小节内 h3 标题，在其前插入
MID_INSERTS = {
    '<h3>二、牛顿环</h3>': [
        video_block(56, '等厚干涉 劈尖', '11-4 中「劈尖」', '50:35', '第 2 次课'),
    ],
    '<h3>三、迈克耳孙干涉仪</h3>': [
        video_block(57, '牛顿环 迈克耳孙干涉仪', '11-4 中「牛顿环」「迈克耳孙干涉仪」', '1:22:34', '第 2 次课'),
    ],
    '<h3>四、X射线的衍射</h3>': [
        video_block(60, '衍射光栅', '11-8 中「光栅」「衍射光谱」', '1:11:44', '第 3 次课'),
    ],
}

# 11-14 结束后（正文末尾）：章末习题课
TAIL_MEDIA = [
    {'type': 'divider'},
    video_block(64, '光学习题课', '全章习题讲评（第 11 章综合）', '44:22', '章末复习'),
]

# ============================================================
# 主流程
# ============================================================
def main():
    lines = MD.read_text(encoding='utf-8').splitlines()
    lines = preprocess(lines)
    blocks = parse(lines)

    # ---- 解析后处理：插图审查 ----
    blocks = audit_figures(blocks)

    # ---- 解析后处理：式（11-44）与 N∥N′ 情形公式补写（锚定最终文本）----
    for anchor, insert_blks in POST_FORMULA_INSERTS:
        for idx, b in enumerate(blocks):
            if b['type'] == 'text' and anchor in b.get('html', ''):
                blocks[idx+1:idx+1] = insert_blks
                print('  [公式补写] %s 后插入 %d 块' % (anchor[:14], len(insert_blks)), file=sys.stderr)
                break
        else:
            print('  [公式补写][警告] 锚点未找到：%s' % anchor, file=sys.stderr)

    # ---- 解析后处理：手工表格与表 11-3 说明 ----
    for anchor, tbl in TABLE_INSERTS:
        for idx, b in enumerate(blocks):
            if b['type'] == 'text' and anchor in b.get('html', ''):
                blocks.insert(idx + 1, dict(tbl))
                print('  [表格] %s 后插入表格积木' % anchor[:12], file=sys.stderr)
                break
        else:
            print('  [表格][警告] 锚点未找到：%s' % anchor, file=sys.stderr)
    anchor3, note3 = TABLE_11_3_NOTE
    for idx, b in enumerate(blocks):
        if b['type'] == 'text' and anchor3 in b.get('html', ''):
            blocks.insert(idx + 1, {'type': 'text', 'html': '<p>%s</p>' % note3})
            print('  [表格] 表 11-3 从略说明已插入', file=sys.stderr)
            break
    else:
        print('  [表格][警告] 锚点未找到：%s' % anchor3, file=sys.stderr)

    # ---- 交互积木插入（节首 before_section + 节内 MID）----
    out = []
    for b in blocks:
        if b['type'] == 'section' and b['number'] in INSERTS:
            out.extend(INSERTS[b['number']])
        if b['type'] == 'text' and b.get('html', '').strip() in MID_INSERTS:
            out.extend(MID_INSERTS[b['html'].strip()])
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
            else:
                print('  [插图][警告] 源文件缺失：%s' % b['_srcfile'], file=sys.stderr)
            del b['_srcfile']
    for b in out:
        if b['type'] == 'example':
            for fld in ('problem',):
                for m in re.finditer(r'assets/images/ch11/([a-z0-9_.]+)', b.get(fld, '')):
                    src = FIGDIR / m.group(1)
                    if src.exists():
                        shutil.copy2(src, ASSET / m.group(1)); nfig += 1
            for step in b.get('solution_steps', []):
                for m in re.finditer(r'assets/images/ch11/([a-z0-9_.]+)', step):
                    src = FIGDIR / m.group(1)
                    if src.exists():
                        shutil.copy2(src, ASSET / m.group(1)); nfig += 1

    doc = {
        'id': 'ch11',
        'title': '光学',
        'subject': 'optics',
        'chapter': 11,
        'week': 'Week 4',
        'difficulty': '★★★★☆（光程差分析抽象，符号与几何关系多）',
        'source': '马文蔚《物理学》第七版 第十一章（OCR fixed 版转换 + 人工精选作业）',
        'next': {'id': 'ch12', 'number': 12, 'title': '气体动理论'},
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
