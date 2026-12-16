#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
md2blocks_ch08.py — 马文蔚《物理学》第 8 章 OCR(fixed 版) → 积木 JSON 转换器

输入：大学物理课本ocr工程/vol1/chapters/08_第八章_电磁感应_电磁场_fixed.md
输出：data/chapters/ch08.json
另：拷贝全部引用插图到 assets/images/ch08/

与 md2blocks_ch07.py 同管线，本章差异：
  - 全章 6 节（8-1 ~ 8-6），例题 7 道（8-1 例1 交流发电机(带题名) /
    8-2 例1 铜棒、例2 导体棒MN、例3 圆盘发电机(带题名) /
    8-3 例1 螺线管自感、例2 同轴圆筒自感、例3 互感(带题名)）
  - fixed 版问题被精简为 7 题（苏格拉底/作业问答从原始版 28 题补），
    习题 33 题完整，书末答案在原始版（选择题 8-1~8-5 无书末答案，按物理确定性核定）
  - OCR 结构病害：
    ① 「### \\*三、电子感应加速器」星号带反斜杠 → HEADING_FIX 改全角＊；
    ② 图 8-3 题注含 LaTeX 超 40 字符 → DROP_PREFIX；
    ③ 图件错锚（目检 18 槽全检，详见 FIG_* 各区注释）：
       · 图 8-4(a) 槽被「回路绕行方向图」（与图 8-3 内容重复）错占 → 撤下，
         (b) 子图 OCR 未提取 → 程序化重绘（EXTRA_FIG_AFTER）；
       · 图 8-6(a) 交流发电机原理图 OCR 未提取（仅剩 (b)(c) 两条曲线）
         → 程序化重绘（EXAMPLE_IMG_PREPEND）；
       · 例 2 图 8-11 槽有两张完全相同的题图（跨页段重复提取）→ 撤下一；
       · 图 8-29 两槽均为无关图（载流圆柱导体、同心圆环截面）→ 撤下，
         RL 电路图程序化重绘（POST_TEXT_AFTER）。
"""
import json, re, shutil, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MD = ROOT / "大学物理课本ocr工程/vol1/chapters/08_第八章_电磁感应_电磁场_fixed.md"
FIGDIRS = [MD.parent / "figures", MD.parent / "images"]
OUT = ROOT / "data/chapters/ch08.json"
ASSET = ROOT / "assets/images/ch08"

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
    '### \\*三、电子感应加速器': '### ＊三、电子感应加速器',
}
TABLE_CAPTIONS = {}

def preprocess(lines):
    out = list(lines)

    # ① 标题修复（长度不变）
    out = [HEADING_FIX.get(ln.strip(), ln) for ln in out]
    out = [TABLE_CAPTIONS.get(ln.strip(), ln) for ln in out]

    # ② 含 LaTeX 的长题注行删除（题注由 FIG_CAPTIONS 统一展示）
    DROP_PREFIX = (
        '图 8-3 回路正法线',      # 含 $\\mathbf{e}_{\\mathrm{n}}$，超 40 字符不会自动删
    )
    keep = []
    for ln in out:
        st = ln.strip()
        if any(st.startswith(p) for p in DROP_PREFIX):
            print('  [预处理] 删除长题注行：%s' % st[:26], file=sys.stderr)
            continue
        keep.append(ln)
    out = keep

    flat = []
    for ln in out:
        flat.extend(ln.split('\n'))
    return flat

# 例题内孤儿段：子图标记 + 独立题注行
EXAMPLE_DROP_RES = [r'^\([a-z0-9]\)$', r'^图\s*8-\d+']

def _ex_img(name, cap, w='60%'):
    return ['<img src="assets/images/ch08/%s" style="max-width:%s">' % (name, w),
            '<div class="figcap">%s</div>' % cap]

EXAMPLE_IMG_PREPEND = {
    # 图 8-6(a) 交流发电机原理图 OCR 未提取（例 1 题面引用「如图 8-6 所示」）→ 重绘补挂
    'pages_300_350_3cc6a73f7c8c5f3d4ad1b3731105ea469e24c28006d482bf3de724d285395d2d.png':
        _ex_img('fig8_6a_redraw.png',
                '图 8-6(a) 交流发电机原理图（N 匝线圈在匀强磁场 B 中绕 OO′ 轴'
                '以角速度 ω 匀速转动，e_n 与 B 的夹角 θ = ωt；OCR 未提取，按教材重绘）', '55%'),
}
EXAMPLE_IMG_CAPTION = {
    'pages_300_350_3cc6a73f7c8c5f3d4ad1b3731105ea469e24c28006d482bf3de724d285395d2d.png':
        '图 8-6(b) 线圈中感应电动势 ℇ_i = ℇ_m sin ωt 随时间的变化曲线',
    'pages_300_350_ac7876772f3b0f74880ea1988d6eaf5d8a1317b58181c99b6ce5617cba1989c9.png':
        '图 8-6(c) 感应电流 i = i_m sin ωt 随时间的变化曲线',
    'pages_300_350_011e8539a6a16f1aab859755d4f01bd023e37675d66489f5443ddfe76dc3906c.png':
        '图 8-10 例 1 题图（铜棒绕端点 O 在垂直于 B 的平面内以角速度 ω 转动）',
    'pages_300_350_3ada0e63b281422b79d6fad12c2c646e1743a1b6ca88b4bad8800dbc25167a8e.png':
        '图 8-11 例 2 题图（矩形线框上可动导体棒 MN，回路接电阻 R）',
    'pages_350_400_308c2831213f3093611c55f8982537683aa29ecc2bf2420cc2b55a3115c339ba.png':
        '图 8-12 例 3 题图（圆盘发电机：集电刷 a、b 分别接圆盘边缘与转轴）',
    'pages_350_400_82adbca6d3cdb4df904db363f57539a110814fe4003b12daab3943dc9e23a448.png':
        '图 8-20(a) 例 2 题图（两同轴圆筒导体通反向电流 I，筒间充满磁导率 μ 的磁介质）',
    'pages_350_400_1737c6af708255fe374a9fcadd3661bb3f9642995c8cff0e7a5783a068e97029.png':
        '图 8-20(b) 同轴圆筒横截面（两筒间 B 沿环向，取长 l、宽 dr 的面积元求磁通）',
    'pages_350_400_19837436ec33035038689ff5195f8baa16398791556f93c05615c8de2f182402.png':
        '图 8-22 例 3 题图（两同轴长直密绕螺线管：长度 l，半径 r₁<r₂，匝数 N₁、N₂）',
}
# 撤下例内错置/重复图槽
EXAMPLE_IMG_DROP = {
    # 例 2 题图被跨页段重复提取：pages_350_400 段此件与 pages_300_350_3ada0e… 完全相同 → 撤下一
    'pages_350_400_75a225cfe6fcf8344039cafdb051234c51370418617697c7bd7decd9ef485b78.png',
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
                    out.append('<img src="assets/images/ch08/%s" style="max-width:60%%">' % name)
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
    cur_section = '8.0'
    pending_table_caption = None

    def flush_para(buf):
        nonlocal pending_table_caption
        if not buf:
            return
        text = ' '.join(x.strip() for x in buf if x.strip())
        if not text:
            return
        mb = re.match(r'^\*\*(表\s*8-\d+[^*]*)\*\*$', text)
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
        # 「**例1 交流发电机的原理.** 在真空中…」带题名变体：题名加粗保留在题首
        mex2 = re.match(r'^\*\*例(\d+)\s*([^*]+?)\.\*\*\s*(.*)$', st)
        if mex2:
            fl = ('**%s**　%s' % (mex2.group(2).strip(), mex2.group(3).strip())).strip()
            i = parse_example(md_lines, i + 1, blocks, cur_section, mex2.group(1), fl)
            continue
        mex3 = re.match(r'^##\s*例(\d*)\s*(.*)$', st)
        if mex3:
            i = parse_example(md_lines, i + 1, blocks, cur_section, mex3.group(1), mex3.group(2).strip())
            continue

        # ---- 节标题：## 8-1 … ## 8-6 ----
        msec = re.match(r'^##\s+(\*?)8-(\d+)[\s　]*(\S.*)$', st)
        if msec:
            star, snum, stitle = msec.group(1), msec.group(2), msec.group(3).strip()
            cur_section = '8.' + snum
            blocks.append({'type': 'section', 'number': cur_section,
                           'title': ('＊' if star else '') + stitle})
            i += 1
            continue

        if st.startswith('## '):
            h = st[3:].strip()
            if h.startswith('第八章'):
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
                           'src': 'assets/images/ch08/%s' % name,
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
# 插图审查区（18 个图槽已全部目检；题注按教材内容重写）
# ============================================================
FIG_CAPTIONS = {
    'pages_300_350_4b8402242400948d55d032d2a1d22ee5a4a3818d11e2b38e93bff7c9fb7ee63c.png':
        '图 8-1 电磁感应实验（一）：线圈 A、B 绕在同一环形铁芯上，'
        '开关 S 闭合和打开的瞬间，与线圈 A 相连的电流计 G 指针发生偏转',
    'pages_300_350_fbea3e66068dffd409f6229ef75e74cb7f383281e1f78c2734dddb7849a3f951.png':
        '图 8-2 电磁感应实验（二）：磁铁与线圈 A 发生相对运动时，电流计指针发生偏转',
    'pages_300_350_4f3046a176b2a254a53eb629a0579b1a7b89474e340e6409380772762bcec6d6.jpg':
        '图 8-3 回路正法线 e_n 方向的确定（回路绕行方向与 e_n 满足右手螺旋定则）',
    'pages_300_350_1b888384665b0af9ba341a8b2656125ca3267013ea97b3684578bf097c531e24.png':
        '图 8-4(a) 磁铁插入线圈：Φ>0 且 dΦ/dt>0，ℇ_i 的方向与回路绕行方向相反',
    'pages_300_350_bc68e6f8ed02a85ed4f8b2de05316602697f7d77fa820ea09ba5c66cec9696fd.png':
        '图 8-9 动生电动势：导线 OP 在匀强磁场 B 中以速度 v 右移，'
        '电子受洛伦兹力 F_m 与电场力 F_e 平衡（右为等效电源）',
    'pages_350_400_cfecfb7a5890e7c1322fc28ee9faf21949978d65e65f6fbd45d697bbb5eaa87b.png':
        '图 8-13 电子感应加速器结构原理图（电磁铁 S、N 两极间放置环形真空室）',
}

def _fig(src, cap):
    return {'type': 'figure', 'src': 'assets/images/ch08/%s' % src, 'caption': cap}

# 撤下图槽（目检登记：错锚重复 / 与本节无关，共 3 张）
FIG_REMOVE = {
    # 图 8-4(a) 槽：实为「回路绕行方向与 e_n 右手螺旋图」（与图 8-3 内容重复）→ 撤下弃用
    'pages_300_350_7f23879a9ac36049aa3e014ce8589a73ff9d470071ec5ccea7d4a946f2eca87c.png',
    # 图 8-29 槽 1：实为「载流圆柱导体」（与 RL 电路无关，疑习题 8-28 配图错锚）→ 撤下弃用
    'pages_350_400_57e213091b507aa75452dec824d9d27221f982bc3319b922ffc9e9e0697dffd6.png',
    # 图 8-29 槽 2：实为「同心圆环截面」（与 RL 电路无关，归属不确定）→ 撤下弃用
    'pages_350_400_5eb4860a1941a59ca3be92f2a6317f1448c69cd76e46fae844bdcfcc4b13fa92.png',
}

FIG_REPLACE = {
    # 第三轮目检：图 8-1 原为 tex 臆造重绘（绕组丢失、G 与电源开关左右颠倒）→ 换回 archive 原图
    'pages_300_350_4b8402242400948d55d032d2a1d22ee5a4a3818d11e2b38e93bff7c9fb7ee63c.png':
        [_fig('fig8_1_original.png',
              '图 8-1 电磁感应实验（一）：环形铁芯上线圈 B 接电源与开关 S，'
              '线圈 A 接电流计 G；S 闭合/打开瞬间 G 指针偏转'
              '（archive 教材原图扫描件；第三轮目检撤下 tex 臆造重绘）')],
}
FIG_MOVE_AFTER = {}

# 缺图重绘落位：图 8-4(b) 跟在图 8-4(a) 之后
EXTRA_FIG_AFTER = {
    'pages_300_350_1b888384665b0af9ba341a8b2656125ca3267013ea97b3684578bf097c531e24.png':
        [_fig('fig8_4b_redraw.png',
              '图 8-4(b) 磁铁从线圈中抽出：Φ>0 但 dΦ/dt<0，'
              'ℇ_i 的方向与回路绕行方向相同（OCR 未提取 (b) 子图，按教材重绘）')],
}

# 缺图重绘落位：挂在指定正文段之后（正文含确定性锚句）
POST_TEXT_AFTER = {
    # 图 8-29 RL 电路：OCR 两图槽均为无关错锚图 → 撤下后按教材重绘，落位 8-4 首段之后
    '考虑一个由电阻':
        [_fig('fig8_29_redraw.png',
              '图 8-29 RL 串联电路（开关 S 闭合后电流按 I = I₀(1−e^(−t/τ)) 增长，'
              'τ = L/R；原图槽为无关错锚图，按教材重绘）')],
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
                print('  [插图审查] 撤下错锚/无关图：%s' % nm[:24], file=sys.stderr)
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
                if prev_figure and re.match(r'^(\([a-z]\)\s*)?图\s*8-\d+', t) and len(t) < 40:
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
    'summary': '本章研究电磁感应的规律与电磁场的基本方程。先由电磁感应现象建立电磁感应定律 '
               'ℇ_i = −dΦ/dt（磁链 NΦ）与楞次定律（感应电流的效果总是反抗引起感应的原因，'
               '负号是能量守恒的体现）；然后把感应电动势分为动生电动势（ℇ = ∫(v×B)·dl，'
               '非静电力是洛伦兹力）与感生电动势（麦克斯韦假设：变化的磁场激发有旋电场 '
               'E_k，∮E_k·dl = −dΦ/dt，对真空也成立），并介绍电子感应加速器与涡电流；'
               '接着讨论自感（Φ = LI，L = μn²V）与互感（Φ₂₁ = MI₁，M₁₂ = M₂₁）；'
               '由 RL 电路的暂态过程（I = I₀(1−e^(−t/τ))，τ = L/R）引出磁场的能量 '
               'W_m = ½LI² 与磁场能量密度 w_m = B²/2μ；最后引入位移电流 I_d = dΨ/dt '
               '（变化的电场也能激发磁场），把安培环路定理推广为全电流定理，'
               '并给出麦克斯韦电磁场方程组的积分形式——电磁场的四个基本方程。',
    'prerequisites': ['第 7 章 恒定磁场（B 的定义、毕奥-萨伐尔定律、安培环路定理、洛伦兹力）',
                      '第 6 章 静电场中的导体与电介质（电位移 D、电容器的电场能量）',
                      '微积分基础（变化率、线积分与面积分）'],
    'objectives': ['掌握电磁感应定律 ℇ_i = −d(NΦ)/dt，会用楞次定律判断感应电流方向',
                   '掌握动生电动势的计算 ℇ = ∫(v×B)·dl，理解其非静电力是洛伦兹力',
                   '理解麦克斯韦有旋电场假设，掌握感生电动势 ∮E_k·dl = −dΦ/dt',
                   '掌握自感与互感的定义，会计算螺线管、同轴圆筒等简单回路的 L 与 M',
                   '理解 RL 电路的暂态过程与时间常量 τ = L/R 的物理意义',
                   '掌握磁场能量 W_m = ½LI² 与磁能密度 w_m = B²/2μ',
                   '理解位移电流假说与全电流的连续性，了解麦克斯韦方程组的积分形式']
}

SOCRATIC = {
    'type': 'socratic',
    'chapter': '8 电磁感应 电磁场',
    'sessions': [
        {'label': '第 1 次课讨论（8-1 ～ 8-2 电磁感应定律·动生与感生电动势）',
         'topics': [
            {'title': '塑料环里没有感应电流，那它「身上」还有电磁感应吗？（教材问题 8-3、8-11）',
             'question': '把条形磁铁沿铜质圆环的轴线插入铜环，环中当然有感应电流；'
                         '换成形状完全相同的塑料圆环，环中就没有电流了——'
                         '那么塑料环所在的位置，还有没有「电磁感应」在发生？'
                         '追问：感应电流和感应电场，哪一个更根本？没有导体的地方，'
                         '变化的磁场激发的有旋电场 E_k 还存在吗（教材问题 8-11）？'
                         '「电动势」一定要有一个实在的导体回路才谈得上吗？'
                         '再追问：既然 E_k 与导体无关，为什么在铜环里能测到电流、'
                         '在塑料环里测不到？被测量的到底是场，还是场在导体中引起的效果？'
                         '深一层：动生电动势的非静电力是洛伦兹力，感生电动势的非静电力是 '
                         'E_k——同一个 ℇ = −dΦ/dt，两种机制，边界真的那么清楚吗？'
                         '（想想：磁铁不动、线圈动，和线圈不动、磁铁动，观测者看到的'
                         '「机制」一样吗？）'}
         ]},
        {'label': '第 2 次课讨论（8-3 ～ 8-4 自感与互感·RL 电路）',
         'topics': [
            {'title': '由 L = Φ/I，能不能说电流越小自感越大？（教材问题 8-19）',
             'question': '自感的定义式是 L = Φ/I。有人据此说：同一个线圈，'
                         '通过的电流 I 越小，算出的 L 不就越大吗？这个说法错在哪里？'
                         '追问：Φ 是由谁产生的？I 减小时 Φ 怎么变？Φ/I 这个比值变吗？'
                         'L 到底由什么决定（形状、匝数、磁介质）？'
                         '再追问：什么时候这个比值真的会变——充了铁磁质的线圈，'
                         'L 还是常量吗（想想磁滞回线）？那时 L = Φ/I 还好用吗？'
                         '联系追问：RL 电路里 τ = L/R 的物理意义是什么？'
                         '电流增长到 0.63I₀ 所需的时间——为什么自感越大的电路'
                         '「越难改变」它的电流？这和力学里的哪个量类似？'}
         ]},
        {'label': '第 3 次课讨论（8-5 ～ 8-6 磁场能量·位移电流与麦克斯韦方程组）',
         'topics': [
            {'title': '电容器极板间没有电荷流动，磁场凭什么能「穿过去」？（教材问题 8-24、8-26）',
             'question': '给电容器充电时，导线里有传导电流 I，但两极板之间是真空（或介质），'
                         '没有电荷越过极板间隙。然而实验上极板间确实存在磁场——'
                         '安培环路定理在这里是不是失效了？'
                         '追问：麦克斯韦是怎么补救的？位移电流 I_d = dΨ/dt 是「电流」吗，'
                         '它和传导电流有什么相同、什么不同（产生原因、热效应、化学效应）？'
                         '再追问：加上位移电流之后，「全电流连续」是什么意思？'
                         '为什么说这是和「变化磁场激发电场」对称的一条假设？'
                         '深一层：静电场与有旋电场从产生原因、电场线分布、'
                         '对导体中电荷的作用三方面怎么比较（教材问题 8-26）？'
                         '这两条假设放在一起，为什么就能预言电磁波的存在？'}
         ]},
    ]
}

HOMEWORK = {
    'type': 'homework',
    'title': '本章作业',
    'allowRetry': 2,
    'showAnswerAfter': True,
    'batches': [
        {'title': '第 1 次作业（8-1 ～ 8-2 电磁感应定律·动生电动势和感生电动势）',
         'dueDate': '2026-11-20T23:59:59+08:00',
         'items': [
            {'type': 'choice',
             'question': '［教材习题 8-2］将形状完全相同的铜环和木环静止放置在交变磁场中，'
                         '并假设通过两环面的磁通量随时间的变化率相等，不计自感时则（　）',
             'options': ['铜环中有感应电流，木环中无感应电流',
                         '铜环中有感应电流，木环中有感应电流',
                         '铜环中感应电场强度大，木环中感应电场强度小',
                         '铜环中感应电场强度小，木环中感应电场强度大'],
             'answer': 0,
             'explanation': '选 A。感应（有旋）电场由变化的磁场激发，与有无导体无关，'
                            '两环处 dΦ/dt 相同，感应电场一样大（C、D 错）；'
                            '但感应电流需要可移动的自由电荷，木环是绝缘体，'
                            '只有感应电场而无感应电流（B 错）。'},
            {'type': 'fill',
             'question': '［教材习题 8-8］一个测量磁感强度的线圈，截面积 S = 4.0 cm²，'
                         '匝数 N = 160 匝，电阻 R = 50 Ω，与内阻 R_i = 30 Ω 的冲击电流计'
                         '相连。开始时线圈平面与均匀磁场 B 垂直，然后很快地转到与 B 平行，'
                         '测得流过的电荷 q = 4.0×10⁻⁵ C。则磁感强度 B = '
                         '______ ×10⁻² T（保留 2 位有效数字）。',
             'blanks': [{'answer': '5.0', 'tolerance': 0.15}],
             'explanation': '由式(8-3)，q = N(Φ₁ − Φ₂)/R_总，Φ₁ = BS、Φ₂ = 0，'
                            'R_总 = R + R_i = 80 Ω。'
                            'B = qR_总/(NS) = 4.0×10⁻⁵×80/(160×4.0×10⁻⁴) '
                            '= 0.050 T。这就是冲击电流计测磁场的原理：q 只取决于磁通量的'
                            '变化量，与转动快慢无关。'},
            {'type': 'calculation',
             'question': '［教材习题 8-9］动圈式高斯计的探头线圈面积为 1.40 cm²，'
                         '匝数为 400 匝，转速为 180 r/min。若所测磁场 B = 0.1 T，'
                         '求线圈中能产生的感应电动势的最大值（单位 V，保留 3 位有效数字）。',
             'answer': 0.106, 'unit': 'V', 'tolerance': 0.003,
             'solution': '线圈在均匀磁场中匀速转动，ℇ = NBSω·sin ωt，最大值 ℇ_m = NBSω。'
                         'ω = 180×2π/60 = 6π rad/s ≈ 18.85 rad/s，'
                         'ℇ_m = 400×0.1×1.40×10⁻⁴×18.85 ≈ 0.106 V。'
                         '（对照教材 8-1 节例 1 交流发电机原理。）'},
            {'type': 'qa',
             'question': '［教材问题 8-3］当我们把条形磁铁沿铜质圆环的轴线插入铜环中时，'
                         '铜环中有感应电流和感应电场吗？如用塑料圆环替代铜质圆环，'
                         '环中仍有感应电流和感应电场吗？',
             'rubric': '铜环：两者都有（2 分）；塑料环：有感应电场、无感应电流（4 分）；'
                       '指出感应电场由变化的磁场激发、与导体无关，感应电流还需可移动电荷'
                       '（4 分）',
             'reference': '铜环中有感应电流，也有感应电场。换成塑料圆环后，'
                          '环中没有感应电流，但仍有感应电场。因为变化的磁场在其周围空间'
                          '激发有旋电场 E_k，这只取决于磁场的变化，与空间是否存在导体无关；'
                          '而感应电流是感应电场驱使自由电荷定向移动形成的，'
                          '塑料是绝缘体，没有可自由移动的电荷，所以只有电场而无电流。',
             'maxScore': 10},
         ]},
        {'title': '第 2 次作业（8-3 ～ 8-4 自感和互感·RL 电路）',
         'dueDate': '2026-11-27T23:59:59+08:00',
         'items': [
            {'type': 'choice',
             'question': '［教材习题 8-3］有两个线圈，线圈 1 对线圈 2 的互感为 M₂₁，'
                         '线圈 2 对线圈 1 的互感为 M₁₂。若它们分别流过 i₁ 和 i₂ 的变化'
                         '电流且 |di₁/dt| < |di₂/dt|，由 i₂ 变化在线圈 1 中产生的互感'
                         '电动势为 ℇ₁₂，由 i₁ 变化在线圈 2 中产生的为 ℇ₂₁，'
                         '则论断正确的是（　）',
             'options': ['M₁₂ = M₂₁，ℇ₂₁ = ℇ₁₂',
                         'M₁₂ ≠ M₂₁，ℇ₂₁ ≠ ℇ₁₂',
                         'M₁₂ = M₂₁，ℇ₂₁ > ℇ₁₂',
                         'M₁₂ = M₂₁，ℇ₂₁ < ℇ₁₂'],
             'answer': 3,
             'explanation': '选 D。理论和实验都证明 M₁₂ = M₂₁ = M。'
                            'ℇ₂₁ = M|di₁/dt|，ℇ₁₂ = M|di₂/dt|，'
                            '因 |di₁/dt| < |di₂/dt|，故 ℇ₂₁ < ℇ₁₂。'
                            '互感相等，但互感电动势还取决于对方电流的变化率。'},
            {'type': 'fill',
             'question': '［教材习题 8-24(1)］一个面积为 4.0 cm²、共 50 匝的小圆形线圈 A，'
                         '放在半径为 20 cm、共 100 匝的大圆形线圈 B 的正中央，两线圈同心'
                         '且同平面。设线圈 A 内各点的磁感强度可看作相同。'
                         '则两线圈的互感 M = ______ ×10⁻⁶ H（保留 3 位有效数字；'
                         'μ₀ = 4π×10⁻⁷ N·A⁻²）。',
             'blanks': [{'answer': '6.28', 'tolerance': 0.1}],
             'explanation': '设线圈 B 通电流 I_B，其中心处 B = μ₀N_BI_B/(2R_B) '
                            '= 4π×10⁻⁷×100×I_B/0.40 = π×10⁻⁴·I_B。'
                            '穿过线圈 A 的磁链 N_AΦ_A = N_A·B·S_A，'
                            'M = N_AΦ_A/I_B = 50×π×10⁻⁴×4.0×10⁻⁴ ≈ 6.28×10⁻⁶ H。'},
            {'type': 'calculation',
             'question': '［教材习题 8-27(1)］一个直径 0.01 m、长 0.10 m 的长直密绕螺线管，'
                         '共 1000 匝线圈，总电阻 7.76 Ω。把它接到电动势 ℇ = 2.0 V 的电池上，'
                         '求电流稳定后线圈中贮存的磁能（以 10⁻⁵ J 为单位填数值，'
                         '保留 3 位有效数字；μ₀ = 4π×10⁻⁷ N·A⁻²）。',
             'answer': 3.28, 'unit': '×10⁻⁵ J', 'tolerance': 0.06,
             'solution': 'L = μ₀n²V，n = 1000/0.10 = 1.0×10⁴ m⁻¹，'
                         'V = π(0.005)²×0.10 ≈ 7.85×10⁻⁶ m³，'
                         'L = 4π×10⁻⁷×10⁸×7.85×10⁻⁶ ≈ 9.87×10⁻⁴ H。'
                         '稳定电流 I₀ = ℇ/R = 2.0/7.76 ≈ 0.258 A。'
                         'W_m = ½LI₀² = 0.5×9.87×10⁻⁴×0.258² ≈ 3.28×10⁻⁵ J。'
                         '（磁能密度 w = W_m/V ≈ 4.17 J/m³，与 w = B²/2μ₀ 一致。）'},
            {'type': 'qa',
             'question': '［教材问题 8-19］自感是由 L = Φ/I 定义的，能否由此式说明，'
                         '通过线圈中的电流越小，自感 L 就越大？',
             'rubric': '明确不能（2 分）；说明 Φ 与 I 成正比、比值不变（4 分）；'
                       '指出 L 只取决于回路形状、大小、匝数与磁介质磁导率（4 分）',
             'reference': '不能。磁通量 Φ 本身就是回路电流 I 激发的磁场产生的，'
                          'Φ 与 I 成正比（毕奥-萨伐尔定律），I 减小时 Φ 同比例减小，'
                          '比值 L = Φ/I 保持不变。实验表明，L 只与回路的形状、大小、'
                          '匝数以及周围介质的磁导率有关（如长直螺线管 L = μn²V），'
                          '与电流大小无关——正如电容 C = q/U 与带电量无关一样。'
                          '（注意：充铁磁质时 μ 随 I 变化，L 不再是常量，那时定义式'
                          '仍成立但 L 是 I 的函数。）',
             'maxScore': 10},
         ]},
        {'title': '第 3 次作业（8-5 ～ 8-6 磁场的能量·位移电流与电磁场基本方程，含全章综合）',
         'dueDate': '2026-12-04T23:59:59+08:00',
         'items': [
            {'type': 'choice',
             'question': '［教材习题 8-4］对位移电流，下述说法正确的是（　）',
             'options': ['位移电流的实质是变化的电场',
                         '位移电流和传导电流一样是定向运动的电荷',
                         '位移电流服从传导电流遵循的所有定律',
                         '位移电流的磁效应不服从安培环路定理'],
             'answer': 0,
             'explanation': '选 A。位移电流 I_d = dΨ/dt 的实质是变化的电场，'
                            '并非电荷的定向运动（B 错）；它不产生焦耳热、'
                            '不服从传导电流的全部定律（C 错）；但在激发磁场这一点上'
                            '与传导电流等效，服从（推广后的）安培环路定理（D 错）。'},
            {'type': 'fill',
             'question': '［教材习题 8-33］半径 R = 0.20 m 的平行平板电容器，两极板间为真空。'
                         '现以恒定电流 I = 2.0 A 对电容器充电，忽略边缘效应，'
                         '则两极板间的位移电流密度 j_d = ______ A/m²'
                         '（保留 3 位有效数字）。',
             'blanks': [{'answer': '15.9', 'tolerance': 0.3}],
             'explanation': '全电流连续：极板间位移电流 I_d = I = 2.0 A，均匀分布，'
                            'j_d = I_d/(πR²) = 2.0/(π×0.20²) ≈ 15.9 A/m²。'},
            {'type': 'calculation',
             'question': '［教材习题 8-30］未来可能利用超导线圈中持续大电流建立的磁场来'
                         '贮存能量。若要贮存 1 kW·h 的能量，利用 1.0 T 的磁场，'
                         '需要多大的体积（单位 m³，保留 2 位有效数字；'
                         'μ₀ = 4π×10⁻⁷ N·A⁻²）？',
             'answer': 9.0, 'unit': 'm³', 'tolerance': 0.3,
             'solution': 'W = 1 kW·h = 3.6×10⁶ J。磁能密度 w_m = B²/(2μ₀) '
                         '= 1.0²/(2×4π×10⁻⁷) ≈ 3.98×10⁵ J/m³。'
                         'V = W/w_m = 3.6×10⁶/3.98×10⁵ ≈ 9.0 m³。'
                         '（若用 500 A 电流贮存这些能量，由 W = ½LI² 得 L ≈ 29 H。）'},
            {'type': 'qa',
             'question': '［教材问题 8-24］什么叫做位移电流？位移电流与传导电流有什么'
                         '异同？',
             'rubric': '写出定义 I_d = dΨ/dt（2 分）；相同点：激发磁场方面等效（3 分）；'
                       '不同点：实质是变化电场而非电荷定向移动、无焦耳热与化学效应、'
                       '可在真空介质中存在（5 分）',
             'reference': '位移电流是电位移通量随时间的变化率：I_d = dΨ/dt '
                          '= d(DS)/dt。相同点：位移电流与传导电流在激发磁场方面完全等效，'
                          '都服从安培环路定理。不同点：① 实质不同——传导电流是电荷的'
                          '定向移动，位移电流是变化的电场；② 位移电流通过电阻时不产生'
                          '焦耳热，也没有化学效应；③ 传导电流只存在于导体中，'
                          '位移电流可以存在于真空、介质和导体中。'
                          '引入位移电流后，全电流 I + I_d 在任何电路中都是连续的。',
             'maxScore': 10},
         ]},
    ]
}

# ============================================================
# 配套视频（B 站 BV1eK4y1E7Cb 全 89 集，2026-08-23 经 ?p=37 选集列表复核：
# p=37「8.1电磁感应定律」29:41、p=38「8.2动生电动势和感生电动势」01:00:12、
# p=39「8.3自感和互感」37:03、p=40「8.4磁场的能量 磁场能量密度」23:57、
# p=41「8.5位移电流 电磁场基本方程的积分形式」31:53、p=42「8.6习题讨论课」46:05。
# 注意：视频讲次编号与教材小节编号不一致（课程无 RL 电路单独讲次，
# 「8.4 磁场能量」对应教材 8-5），本站一律按教材小节归位，视频标题不写讲次号。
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
# 全站惯例：视频落在它所讲小节的【末尾】（学完正文再看视频），故覆盖 8-x 的视频
# 挂在 8-(x+1) 键上；覆盖 8-6 的 p41 与习题课 p42 走 TAIL_MEDIA 落章末。
INSERTS = {
    '8.2': [
        # 仿真落在 8-1 节末尾（本节标题之前）：交流发电机（对照 8-1 例 1）
        {'type': 'simulation', 'simId': 'emf-lab',
         'title': '交流发电机实验室',
         'hint': '调节匝数 N、磁感强度 B 与转动频率 f：ℇ_m = NBSω 随三者线性增大；'
                 '观察左侧线圈的法线 e_n 与 B 的夹角 θ = ωt 变化时，右侧 ℇ–t 曲线上的'
                 '红点如何移动——线圈平面与磁场垂直的瞬间磁通最大、电动势却为零。'
                 '（对照教材 8-1 节例 1 交流发电机的原理）'},
        video_block(37, '电磁感应定律',
                    '8-1 电磁感应定律（电磁感应现象、楞次定律）', '29:41', '第 1 次课'),
    ],
    '8.3': [video_block(38, '动生电动势和感生电动势',
                        '8-2 动生电动势和感生电动势（含电子感应加速器、涡电流）',
                        '01:00:12', '第 1 次课')],
    '8.4': [video_block(39, '自感和互感',
                        '8-3 自感和互感（教材 8-4 RL 电路一节课程未单列讲次）',
                        '37:03', '第 2 次课')],
    '8.6': [video_block(40, '磁场的能量 磁场能量密度',
                        '8-5 磁场的能量 磁场能量密度（W_m = ½LI²，w_m = B²/2μ）',
                        '23:57', '第 3 次课')],
}

TAIL_MEDIA = [
    video_block(41, '位移电流 电磁场基本方程的积分形式',
                '8-6 位移电流 电磁场基本方程的积分形式（麦克斯韦方程组）',
                '31:53', '第 3 次课'),
    video_block(42, '电磁感应习题讨论课',
                '第 8 章典型习题（电磁感应定律、动生/感生电动势、自感互感综合）',
                '46:05', '章末复习'),
]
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
        'id': 'ch08',
        'title': '电磁感应 电磁场',
        'subject': 'electromagnetism',
        'chapter': 8,
        'week': 'Week 8',
        'difficulty': '★★★★☆（楞次定律的方向判断与两类电动势的机制区分是难点；'
                      '计算以磁通量变化率、动生电动势积分、自感互感为主）',
        'source': '马文蔚《物理学》第七版 第八章（OCR fixed 版转换 + 人工精选作业）',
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
