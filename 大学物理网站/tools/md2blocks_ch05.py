#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
md2blocks_ch05.py — 马文蔚《物理学》第 5 章 OCR(fixed 版) → 积木 JSON 转换器

输入：大学物理课本ocr工程/vol1/chapters/05_第五章_静电场_fixed.md
输出：data/chapters/ch05.json
另：拷贝全部引用插图到 assets/images/ch05/（figures/ 与 images/ 两个源目录）

与 md2blocks_ch04.py 同管线，本章差异：
  - 全章 8 节（5-1 ~ 5-8），无星号节；例题 13 道（5-2×2 / 5-3×5 / 5-6×4 / 5-7×2），行内例标记
  - fixed 版保留问题 5-1~5-31 与习题 5-1~5-42，作业题面从 fixed 版直接精选
  - 图 5-13(f)（平行板电场线）OCR 未提取 → 程序化补绘
  - 5-6 节页边栏（心电图/特高压照片题注）与 5-4 节（密立根照片/油滴仪题注）图片未提取 → 孤儿题注整段删除
"""
import json, re, shutil, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MD = ROOT / "大学物理课本ocr工程/vol1/chapters/05_第五章_静电场_fixed.md"
FIGDIRS = [MD.parent / "figures", MD.parent / "images"]
OUT = ROOT / "data/chapters/ch05.json"
ASSET = ROOT / "assets/images/ch05"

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

# 例题内孤儿段：子图标记 + 独立题注行（题注由 EXAMPLE_IMG_CAPTION 统一展示）
EXAMPLE_DROP_RES = [r'^\([a-z0-9]\)$', r'^图\s*5-\d+\S{0,20}$']

EXAMPLE_IMG_PREPEND = {}

# 例题图题注（独立题注行删除后统一由图注展示）
EXAMPLE_IMG_CAPTION = {
    'pages_150_200_0237236fb8cd57580b7c482782340b7e52caf34327d611e36b64fb2451b0dabf.png':
        '图 5-17 匀强电场中的三棱柱体（例1）',
    'pages_150_200_de3d15e80b4b0b81cb815d909c74dd9c9a8c8fc3cbbd6968452a88a8459c37f9.png':
        '图 5-21(a) 高斯面在带电球面内部（Σq = 0）',
    'pages_150_200_894d92ad750a0bc37a59bbdde2bdff5f704cbcabf47887186065885de95f6529.png':
        '图 5-21(b) 高斯面在带电球面外部（Σq = Q）',
    'pages_150_200_1463e39eb873f0ee4353a75342f47d44889d386da8cc365055b505aa2c18967f.png':
        '图 5-21(c) 均匀带电球面 E 随 r 的变化曲线',
    'pages_150_200_0e78513f3a12cce9644c2bacbd1424154aaa8edba7fbc2c2d1559a9ebf874746.png':
        '图 5-22 无限长均匀带电直线的圆柱形高斯面（例3）',
    'pages_200_250_6eaf24b90791bd9292c16144d53c802e60a1808eec6327a61de5b20fbb233124.jpg':
        '图 5-23 无限大均匀带电平面的高斯面（例4）',
    'pages_200_250_5b2b0da7eb9536cdf98b201df52a3b89c92ce033fe883e1d3a4ff2125bd0a2f6.png':
        '图 5-29(a) 均匀带电圆环轴线上一点的电势（例2）',
    'pages_200_250_ecab89f857b13795f6052a28d984654b3adc5ffa2eea990d86ae0745b30f5fb7.png':
        '图 5-29(b) 圆环轴线上电势 V 随 x 的变化曲线',
    'pages_200_250_46c200b6c77cad96479f1193090f7cc2ee55a58e8e1fc9278dcbea50b9a8bece.png':
        '图 5-30 均匀带电圆平面轴线上一点的电势',
    'pages_200_250_bcebb82743df5a1bb1db16c1706269a256ba499e85de5e95baed82c9b7c53261.png':
        '图 5-31(a) 球面外两点间的电势差（例3）',
    'pages_200_250_c3710000ba5410f752c4c29fa87e98373218054450fab86b2e4e4a0001222b1c.png':
        '图 5-31(b) 球面内两点间的电势差',
    'pages_200_250_3f69152469642e59a36b729028f7a28d5ef4802b8c8fc5f0cada49fed074f39c.png':
        '图 5-32 均匀带电球面内、外的电势分布曲线',
    'pages_200_250_026f7984887d014f1bf8174b441fa99dac4574d1ca3506d04d93c3fe02deebaf.png':
        '图 5-33 无限长带电直导线的电势（参考点 B 不在无限远）（例4）',
    'pages_200_250_4f84bae863ff867d083960daeb990feb6f1a51917d52ded244f283aab2373603.png':
        '图 5-37 电偶极子电场中任意点的电势与场强（例2）',
}

# 例题内全局撤下图（目检后登记）
EXAMPLE_IMG_DROP = set()

# 解答内图移到题面（目检后登记）
EXAMPLE_IMG_DROP_IN_SOL = set()

def _ex_img(name, cap, w='60%'):
    return ['<img src="assets/images/ch05/%s" style="max-width:%s">' % (name, w),
            '<div class="figcap">%s</div>' % cap]

# 缺图/错图例题：题面开头补入正确插图（key = 小节:例号；目检后登记）
EXAMPLE_PROB_PREPEND = {}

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
                    out.append('<img src="assets/images/ch05/%s" style="max-width:60%%">' % name)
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
    cur_section = '5.0'
    pending_table_caption = None

    def flush_para(buf):
        nonlocal pending_table_caption
        if not buf:
            return
        text = ' '.join(x.strip() for x in buf if x.strip())
        if not text:
            return
        mb = re.match(r'^\*\*(表\s*5-\d+[^*]*)\*\*$', text)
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

        # ---- 节标题：## 5-1 … ## 5-8 ----
        msec = re.match(r'^##\s+\\?(\*?)5-(\d+)\s+(\S.*)$', st)
        if msec:
            star, snum, stitle = msec.group(1), msec.group(2), msec.group(3).strip()
            cur_section = '5.' + snum
            blocks.append({'type': 'section', 'number': cur_section,
                           'title': ('＊' if star else '') + stitle})
            i += 1
            continue

        if st.startswith('## '):
            h = st[3:].strip()
            if h.startswith('第五章'):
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
                           'src': 'assets/images/ch05/%s' % name,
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
    # 题注按教材内容重写；目检（2026-08-22）后定稿
    'pages_150_200_05f8daaed75c382d3c0302b37789af4c47ac903462421c794b1570762ff5a044.jpg':
        '图 5-1 电子云（原子的电子云模型示意）',
    'pages_150_200_56c8b83619837ca803812526768c8e3930327d12af93a854f51ad21099c685d7.png':
        '图 5-2 库仑定律（位矢 r 与单位矢量 e_r）',
    'pages_150_200_c2b300b78931f7893c9b2066d0c5c075431dc399c7e9165f302a438b639b0492.png':
        '图 5-3 试验电荷在电场中不同位置受电场力的情况',
    'pages_150_200_0d3ca2f3a8a1ad4178a738c3534bcb3d7e0f037c0341c6d4f7f8e53066455a70.png':
        '图 5-5 点电荷的电场具有球对称性',
    'pages_150_200_41b608255cde34cec77d41fa66f24fe09f66459e8207ba78393a7e0f5230dac0.png':
        '图 5-4 点电荷的电场强度',
    'pages_150_200_2f19b2077d984b1f849d1e9ebaf52ac5162d4b1025c2a7b970e2d74a678e6569.png':
        '图 5-6(a) 点电荷系对试验电荷 q₀ 的作用力叠加',
    'pages_150_200_a022dfbd2b194b77e6781cce4cc73a19c9c5c07ffd3a1e2ec8de30eec3bc8af5.png':
        '图 5-6(b) 电场强度的叠加（矢量合成）',
    'pages_150_200_66b6dad16da102ea0c580723bb9f513e665c566807ad0e24b9083677f51cce93.png':
        '图 5-7 带电体的电场强度（电荷元 dq 的积分）',
    'pages_150_200_2ed898dff8395e24fb64046fd28d372ef09446aff90f0bde495ea95ae73742f1.png':
        '图 5-8 电偶极子轴线延长线上一点的电场强度',
    'pages_150_200_abbe8ae1df40a6ed9c454420d06b88c520886a1cecae82ab1564a689329a1ecd.png':
        '图 5-9 电偶极子轴线中垂线上一点的电场强度',
    'pages_150_200_586ce73fa10a5f194ee15aebb6c9b05bf189dc2cd2a6fe45b16fc7cb231f021f.png':
        '图 5-10 均匀带电圆环轴线上的电场（5-2 节 例1）',
    'pages_150_200_afcd1d407f63e02a97984e1994543473bd5b0d7b90c2bda0fb6d53df9bfbad1e.png':
        '图 5-12 均匀带电薄圆盘轴线上的电场（5-2 节 例2）',
    'pages_150_200_8e1a438906310394c6c184c11977e752cdb366b045b5f16397fc9872ca0ef459.png':
        '图 5-13(a) 正点电荷的电场线',
    'pages_150_200_87ae76d521c7c43125066192d8be68de2232b83cf0bb69fe62fe2b508fdf2dbb.png':
        '图 5-13(b) 负点电荷的电场线',
    'pages_150_200_3b116667ea7e6e1bcb790019146ebb925374f87c4d12eb380b95192616e94661.png':
        '图 5-13(c) 两个等量正电荷的电场线',
    'pages_150_200_0cf94b6183e72916692b06a8d4a8ad89df7d643fb2198d40e6a5f84d67c61e74.png':
        '图 5-13(d) 两个等量异号电荷（电偶极子）的电场线',
    'pages_150_200_451dcbce90f027164faa2b567828ad88bb8b60276e3cf9af87711ee7bf3b0f7d.png':
        '图 5-14 电场线密度与电场强度',
    'pages_150_200_59b0361579ad2e923952979d78636baa26a361a64118653d6eff7f7169d9fa1a.png':
        '图 5-15(a) 平面与 E 垂直：Φₑ = ES',
    'pages_150_200_2122127d71a58187a355583e28a8c15cc016ed06a797fe10229aa1f629a5baca.png':
        '图 5-15(b) 平面与 E 成 θ 角：Φₑ = E·S',
    'pages_150_200_c27280bf4aa11c66f121004e4505a213bf0e3138202c874402efaada6c65b017.png':
        '图 5-15(c) 任意曲面：Φₑ = ∫E·dS',
    'pages_150_200_b3b9394d527528ee8dbaeadefbb58fecda6545680f359a6fa4c36ecb43f58df3.png':
        '图 5-16 闭合曲面上电场强度通量正负的判别',
    'pages_150_200_d0bd651f9beea5e4779c9be03948ba84e0697fc3eb51d6704d06d256bf4e56b6.png':
        '图 5-18 推导高斯定理用图（点电荷在球面中心）',
    'pages_150_200_8506d5cb302be97b73db2281d91ee05020b5c593a9f6c3e45fd66feef1c35246.jpg':
        '图 5-19 穿过包围点电荷的任意闭合曲面的通量',
    'pages_150_200_df9a602d9637a00a8140b1e144c7317ef8ed868dad7bfb585c23a394c0cbfa45.png':
        '图 5-20 点电荷在闭合曲面之外（通量为零）',
    'pages_200_250_ba5be3a5891f6f7bd9be79d57f343f9eb292efb867d85aa5692c05d96796235a.png':
        '图 5-24 密立根油滴实验装置示意图',
    'pages_200_250_2fbab96088c41e364320ce97034e263ff487e75a31300f6366c127b9f1a54223.png':
        '图 5-25 非匀强电场中电场力所做的功',
    'pages_200_250_77a992bf580fa0630277bdf26162982df9b30eacbfbed3004ed7bbafa07574ee.png':
        '图 5-26 试验电荷沿闭合路径移动一周电场力做功为零',
    'pages_200_250_6d4458281de3de92f3bcf90e0bcae68c663a688e394da825eca8e2bf304ddb9e.png':
        '图 5-27 电势叠加原理用图',
    'pages_200_250_67cc6a773d9196bfbdda591eeb0c59ec706a39652a88bb709450bc2283f91f9e.png':
        '图 5-28 电荷连续分布带电体的电势',
    'pages_200_250_896a3aa392874dabc90438b79dfee237757db63bd0089832c5cea3a1f61b5c93.png':
        '图 5-34(a) 电场线与等势面（实线为电场线，虚线为等势面）',
    'pages_200_250_a22c5ecb6e4375ed82d92231ca4c4419166e34b3fe8e8e6f84be6c459756f286.png':
        '图 5-34(b) 电场线与等势面',
    'pages_200_250_3fdf8f90706ebf0034a028ae4389fd7f1aa8b2f07bf6ea4e3a9b2bda697158d0.png':
        '图 5-34(c) 电场线与等势面',
    'pages_200_250_658394175613dbcc8e0a9b35475c4ff6f93ce929f27516623bbf5caba19d8428.png':
        '图 5-35 电场强度与电势的关系',
    'pages_200_250_cf9fa6028563a31b84d7ffc05cbcf0c6d2f19488803f59ff8474f23d16a6f05b.png':
        '图 5-36 场强方向与等势面法线方向相反',
    'pages_200_250_de4107c3f00db75db2088ccd756cf20001e45dcb019ff96fcfa6f00ba9ec0fbd.png':
        '图 5-38 均匀电场中电偶极子所受的力矩',
}
FIG_REMOVE = {   # 目检（2026-08-22）登记的页边栏误锚：人物照/二维码/公式位图/题注条
    'pages_150_200_244c77693baf098e665f9fa9e694caa5e881f2f94708d89717615aa13ef6780f.png',  # 库仑肖像（页边栏）
    'pages_150_200_cd6674fa0fb76731cfbbc2c288cfbba3d67cee05c3ec418d9323732997bda591.png',  # 二维码
    'pages_150_200_9762fffd52a817cb452f2bc25f80b5a1d59a6b744bb9db9587ed216111bcb9d5.png',  # 库仑定律公式位图
    'pages_150_200_e05cd5956b2239dc4566a79137f156b38254137c971ffd8911e5fec57316e783.png',  # 二维码
    'pages_150_200_32e08af6c81d1ddf391004890911288239f209e97a3dfd3f218274faa9d26cbc.png',  # 高斯肖像（页边栏）
    'pages_150_200_62e8d26b94079deee6a3733fadfd9ce991a464ae08458df9a09f2d4744e64743.png',  # E=F/q0 公式位图
    'pages_150_200_79a62867f82f06c70fb3fbaf4526978a1995b8697fec9b0088c557b78e6465d8.png',  # 点电荷场强公式位图
    'pages_150_200_8c461e1e55f7bd06d4e091440f7510ebcdfc7c9aebd5caedb33a28b4929bcc76.png',  # 图5-13 题注条位图
}

# 图槽替换（目检后登记）
def _fig(src, cap):
    return {'type': 'figure', 'src': 'assets/images/ch05/%s' % src, 'caption': cap}

FIG_REPLACE = {}

# 图件后移（目检后登记）：图 5-5 的 OCR 锚位在图 5-4 之前，后移到 5-4 之后恢复顺序
FIG_MOVE_AFTER = {
    'pages_150_200_0d3ca2f3a8a1ad4178a738c3534bcb3d7e0f037c0341c6d4f7f8e53066455a70.png':
        'pages_150_200_41b608255cde34cec77d41fa66f24fe09f66459e8207ba78393a7e0f5230dac0.png',
}
# 补绘插图（OCR 未提取，数值积分重绘）：图 5-13(e)(f) 接在 (d) 之后
EXTRA_FIG_AFTER = {
    'pages_150_200_0cf94b6183e72916692b06a8d4a8ad89df7d643fb2198d40e6a5f84d67c61e74.png': [
        _fig('fig5_13e_redraw.png', '图 5-13(e) 两个不等量异号电荷的电场线（数值重绘）'),
        _fig('fig5_13f_redraw.png', '图 5-13(f) 带等值异号电荷两平行板的电场线（数值重绘）'),
    ],
}
TEXT_DROP_RES = [
    r'^\([a-z]\)$',
    # 图 5-13 子图标签段（题注已并入 figure 卡片）
    r'^\([a-f]\)\s*(正电荷|负电荷|两个等量正电荷|两个等量异号电荷|两个不等量异号电荷|带等值异号电荷的两平行板)$',
    # 页边栏照片题注（照片未提取，孤儿题注整段删除）
    r'^心电图测量仪$',
    r'^特高压交流输电$',
    r'^特高压直流输电$',
    r'^密立根$',
    r'^MOD-5B 型密立根油滴仪$',
    r'^文档：静电学的数学研究$',
]
TEXT_FIX_PAIRS = [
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
# （本章表 5-1 由 md 原生表格积木提取，无需补全）
# ============================================================
# ============================================================
# 人工精选区：导览 / 苏格拉底话题 / 作业
# ============================================================
INTRO = {
    'type': 'intro',
    'summary': '本章是电磁学的开篇：从电荷的量子化与电荷守恒定律出发，由库仑定律引入电场的概念，建立描述电场性质的第一个物理量——电场强度（叠加原理）；再借电场线引入电场强度通量，导出静电场的基本定理——高斯定理；随后从电场力做功与路径无关出发建立环路定理，引入电势能与电势，给出电势叠加原理与电势的计算方法；最后建立电场强度与电势梯度的关系，并讨论静电场中的电偶极子。密立根油滴实验（5-4 节）是电荷量子化的实验基础。',
    'prerequisites': ['第 2 章牛顿运动定律与受力分析', '第 3 章保守力做功与势能概念', '矢量的点积与面积分初步', '第 1 章圆周运动（库仑力提供向心力）'],
    'objectives': ['理解电荷量子化与电荷守恒定律，掌握库仑定律的矢量形式', '掌握电场强度的定义与叠加原理，会计算点电荷系与简单连续带电体的场强', '理解电场强度通量，掌握高斯定理及其对对称性电场的应用', '掌握静电场环路定理，理解电势能与电势的概念及零点的选取', '掌握电势叠加原理，会用两种方法计算电势', '掌握 E = −∇V 的关系，了解等势面与电场线的关系', '了解电偶极子在电场中的力矩与电势能']
}

SOCRATIC = {
    'type': 'socratic',
    'chapter': '5 静电场',
    'sessions': [
        {'label': '第 1 次课讨论（5-1 ～ 5-2 电荷·库仑定律·电场强度）',
         'topics': [
            {'title': 'r → 0 时 E 真的趋于无限大吗？（教材问题 5-7）',
             'question': '点电荷的场强公式 E = q/(4πε₀r²) 中，若 r → 0，则 E 将趋于无限大。这合理吗？追问：当 r 小于带电体本身的线度时，「点电荷」这个前提还成立吗（d ≪ r 的条件被破坏）？若把电荷看作均匀分布的球体，球内 r → 0 处按高斯定理 E 应是多少？「数学上的发散」与「物理模型的失效」是一回事吗——公式没有错，错的是在哪儿用它？'}
         ]},
        {'label': '第 2 次课讨论（5-3 ～ 5-4 高斯定理·密立根实验）',
         'topics': [
            {'title': '点电荷在球形高斯面内移动，通量变不变？（教材问题 5-15）',
             'question': '一点电荷放在球形高斯面的球心处。讨论：(1) 若此球形高斯面被一与它相切的正方体表面所代替；(2) 点电荷离开球心，但仍在球内；(3) 另一个电荷放在球面外；(4) 另一个电荷放在球面内——四种情形下电场强度通量各如何变化？追问：哪些情形改变的是「通量」、哪些情形改变的只是「面上 E 的分布」？情形 (3) 中面外电荷对面上的 E 有没有贡献？有贡献却不改变通量，这矛盾吗？（提示：穿入与穿出相互抵消）高斯定理成立的前提（平方反比）若被破坏，上述结论哪个最先垮掉？'}
         ]},
        {'label': '第 3 次课讨论（5-5 ～ 5-8 电势·电势梯度·电偶极子）',
         'topics': [
            {'title': '电势更低的地方，电势能反而更大？（教材问题 5-21）',
             'question': '电荷 q 从电场中的点 A 移到点 B，能否使点 B 的电势比点 A 低，而点 B 的电势能又比点 A 大？追问：电势 V 由谁决定（场源），电势能 E_p = qV 还与谁有关（试探电荷的正负）？对 q < 0 的电荷，V 越小意味着 E_p 越大——举负电荷在正点电荷电场中的实例验证。由此说明：沿电场线方向电势一定降低，但负电荷沿电场线自由运动时电势能如何变化、它实际上会沿电场线运动吗？'}
         ]},
    ]
}

HOMEWORK = {
    'type': 'homework',
    'title': '本章作业',
    'allowRetry': 2,
    'showAnswerAfter': True,
    'batches': [
        {'title': '第 1 次作业（5-1 ～ 5-2 电荷·库仑定律·电场强度）',
         'dueDate': '2026-11-20T23:59:59+08:00',
         'items': [
            {'type': 'choice',
             'question': '［教材习题改编·比例分析］两个点电荷相距 r 时，库仑力大小为 F。若两个点电荷的电荷量都加倍、且距离增大为 2r，则它们之间的库仑力大小变为（　）',
             'options': ['F/4', 'F/2', 'F', '4F'],
             'answer': 2,
             'explanation': '选 C。F′ = k(2q₁)(2q₂)/(2r)² = 4kq₁q₂/(4r²) = F。电荷加倍的「×4」与距离加倍的「÷4」恰好抵消。（上册无答案册，本答案按公式推定）'},
            {'type': 'fill',
             'question': '［教材习题 5-6］中子由一个带 +2e/3 的上夸克和两个带 −e/3 的下夸克构成。将夸克作为经典粒子处理，中子内两个下夸克之间相距 2.60×10⁻¹⁵ m，则它们之间的相互作用力大小为 ______ N（保留 2 位小数，e = 1.602×10⁻¹⁹ C）。',
             'blanks': [{'answer': '3.80', 'tolerance': 0.15}],
             'explanation': '两下夸克各带 −e/3，斥力 F = (1/4πε₀)·(e/3)²/r² = 9.0×10⁹×(1.602×10⁻¹⁹/3)²/(2.60×10⁻¹⁵)² ≈ 3.80 N。在核尺度上这是很大的力，说明夸克间还有更强的强相互作用约束。（答案按公式推定，依据同上）'},
            {'type': 'calculation',
             'question': '［教材习题 5-5］精密实验表明，电子与质子电荷之差不超过 ±10⁻²¹e，中子电荷与零之差也不超过 ±10⁻²¹e。从最极端情况考虑，一个由 8 个电子、8 个质子和 8 个中子构成的氧原子，将原子视作质点，则两个氧原子间的库仑力与万有引力大小之比为 ______ ×10⁻⁶（保留 1 位小数；氧原子质量 m ≈ 2.66×10⁻²⁶ kg）。',
             'answer': 2.8, 'unit': '×10⁻⁶', 'tolerance': 0.4,
             'solution': '极端情形净电荷 q_max = (8+8+8)×10⁻²¹e = 24×10⁻²¹×1.602×10⁻¹⁹ ≈ 3.84×10⁻³⁹ C。F_C/F_G = kq²/(Gm²) = 9.0×10⁹×(3.84×10⁻³⁹)²/(6.67×10⁻¹¹×(2.66×10⁻²⁶)²) ≈ 2.8×10⁻⁶。即使按最极端估计，电 neutrality 的残余电力也只有引力的约 3×10⁻⁶ 倍——这正是「大物体之间引力占主导」的原因。（答案按公式推定，依据同上）'},
            {'type': 'qa',
             'question': '［教材问题 5-5］有人说，点电荷在电场中一定是沿电场线运动的，电场线就是电荷的运动轨迹。这样说对吗？为什么？',
             'rubric': '明确「不对」（2 分）；指出电场线描述的是每点电场力（加速度）的方向，而非速度方向（4 分）；给出反例：点电荷在匀强电场中若有垂直于电场线的初速度，轨迹为抛物线（类抛体运动）（4 分）',
             'reference': '不对。电场线上每一点的切线方向是该点电场强度（即正电荷所受电场力、加速度）的方向，而不是电荷运动速度的方向。只有在电场线为直线、且电荷初速度为零或初速度沿电场线方向时，电荷才沿电场线运动。反例：在匀强电场中，若点电荷具有垂直于电场线方向的初速度，它将做类抛体运动，轨迹是抛物线而非电场线；在非匀强电场中，由于惯性，轨迹一般也不与弯曲的电场线重合。',
             'maxScore': 10},
         ]},
        {'title': '第 2 次作业（5-3 ～ 5-4 电通量·高斯定理·密立根实验）',
         'dueDate': '2026-11-27T23:59:59+08:00',
         'items': [
            {'type': 'choice',
             'question': '［教材习题 5-2］下列说法正确的是（　）',
             'options': ['闭合曲面上各点电场强度都为零时，曲面内一定没有电荷',
                         '闭合曲面上各点电场强度都为零时，曲面内电荷的代数和必定为零',
                         '闭合曲面的电场强度通量为零时，曲面上各点的电场强度必定为零',
                         '闭合曲面的电场强度通量不为零时，曲面上任意一点的电场强度都不可能为零'],
             'answer': 1,
             'explanation': '选 B。面上各点 E = 0 → 通量必为零 → 由高斯定理面内电荷代数和为零（B 对）；但面内可以没有净电荷却有等量异号电荷（A 错）。通量为零只要求穿入穿出抵消，面上 E 可以处处不为零（C 错）；通量不为零时面上个别点的 E 仍可为零（D 错）。（上册无答案册，本答案按概念推定）'},
            {'type': 'fill',
             'question': '［教材习题 5-17］晴天大气电场的平均电场强度约为 120 V/m，方向指向地面。由高斯定理（取贴地的柱形高斯面），地球表面单位面积所带电荷以每平方厘米的电子数表示约为 ______ ×10⁵ 个/cm²（保留 2 位小数，ε₀ = 8.85×10⁻¹² F/m，e = 1.602×10⁻¹⁹ C）。',
             'blanks': [{'answer': '6.63', 'tolerance': 0.3}],
             'explanation': '面电荷密度大小 σ = ε₀E = 8.85×10⁻¹²×120 ≈ 1.06×10⁻⁹ C/m² = 1.06×10⁻¹³ C/cm²；电子数 n = σ/e ≈ 1.06×10⁻¹³/1.602×10⁻¹⁹ ≈ 6.63×10⁵ 个/cm²（带负电）。（答案按公式推定，依据同上）'},
            {'type': 'calculation',
             'question': '［教材习题 5-34(2)］两根同轴圆柱面（R₁ = 3.00×10⁻² m，R₂ = 0.10 m）带等量异号电荷，两者电势差为 450 V。求 r = 0.05 m 处的电场强度（单位 V/m，取整数）。',
             'answer': 7476, 'unit': 'V/m', 'tolerance': 120,
             'solution': '两圆柱面间 E = λ/(2πε₀r)，电势差 U = ∫E dr = (λ/2πε₀)ln(R₂/R₁)，故 λ = 2πε₀U/ln(R₂/R₁) = 2π×8.85×10⁻¹²×450/ln(0.10/0.03) ≈ 2.08×10⁻⁸ C/m。于是 E(0.05) = λ/(2πε₀×0.05) ≈ 7476 V/m，方向沿径向。（答案按公式推定，依据同上）'},
            {'type': 'qa',
             'question': '［教材问题 5-13］在高斯定理 ∮E·dS = Σq/ε₀ 中，Σq 是闭合曲面内的电荷代数和。那么，闭合曲面上每一点的电场强度 E 是否仅由 Σq 所确定？',
             'rubric': '明确「不是」（2 分）；指出面上 E 由空间所有电荷（面内+面外）共同激发（4 分）；说明高斯定理只把「通量」与面内电荷联系起来，面外电荷对通量的净贡献为零、但对面上 E 有贡献（4 分）',
             'reference': '不是。闭合曲面上每一点的电场强度 E 是由空间所有电荷（包括面内和面外的电荷）共同激发的。高斯定理说的是穿过闭合曲面的「总通量」只取决于面内电荷的代数和——面外电荷的电场线穿入又会穿出闭合面，对总通量的净贡献为零，但它们确实改变了面上各点 E 的大小和方向。因此，只有当电荷分布具有高度对称性、能把 E 从积分号内提出时，才能用高斯定理直接求 E。',
             'maxScore': 10},
         ]},
        {'title': '第 3 次作业（5-5 ～ 5-8 电势·电势梯度·电偶极子）',
         'dueDate': '2026-12-04T23:59:59+08:00',
         'items': [
            {'type': 'choice',
             'question': '［教材习题 5-3］下列说法正确的是（　）',
             'options': ['电场强度为零的点，电势也一定为零',
                         '电场强度不为零的点，电势也一定不为零',
                         '电势为零的点，电场强度也一定为零',
                         '电势在某一区域内为常量，则电场强度在该区域内必定为零'],
             'answer': 3,
             'explanation': '选 D。E = −dV/dl：V 在某区域为常量 → 各方向变化率为零 → E = 0（D 对）。电势零点可任意选取：E = 0 处 V 可为任意常量（A 错）；E ≠ 0 处 V 也可以取零（如等量异号电荷中垂面上 V = 0 而 E ≠ 0，B、C 错）。（上册无答案册，本答案按概念推定）'},
            {'type': 'fill',
             'question': '［教材习题 5-27］水分子电偶极矩 p = 6.17×10⁻³⁰ C·m。在距分子 r = 5.00×10⁻⁹ m 处（远场近似 V = pcosθ/(4πε₀r²)），θ = 0° 时电势为 ______ mV，θ = 45° 时为 ______ mV，θ = 90° 时为 ______ mV（均保留 2 位小数）。',
             'blanks': [{'answer': '2.22', 'tolerance': 0.05}, {'answer': '1.57', 'tolerance': 0.05}, {'answer': '0', 'tolerance': 0.01}],
             'explanation': 'V = 9.0×10⁹×6.17×10⁻³⁰×cosθ/(5.00×10⁻⁹)² ≈ 2.22×10⁻³·cosθ V。θ = 0°：2.22 mV；θ = 45°：1.57 mV；θ = 90°：0（中垂面上电偶极子电势处处为零）。（答案按公式推定，依据同上）'},
            {'type': 'calculation',
             'question': '［教材习题 5-28］一个球形雨滴半径 0.40 mm，带电荷 1.6 pC。两个这样的雨滴相遇后合并为一个较大雨滴（总体积守恒），则合并后大雨滴表面的电势为 ______ V（保留 1 位小数）。',
             'answer': 57.1, 'unit': 'V', 'tolerance': 0.8,
             'solution': '单滴电势 V₀ = (1/4πε₀)q/R = 9.0×10⁹×1.6×10⁻¹²/(0.40×10⁻³) = 36 V。合并后 q′ = 2q，体积加倍 → R′ = 2^(1/3)R，故 V′ = (1/4πε₀)·2q/(2^(1/3)R) = 2^(2/3)·V₀ ≈ 1.587×36 ≈ 57.1 V。（答案按公式推定，依据同上）'},
            {'type': 'qa',
             'question': '［教材问题 5-25］在电场中，电场强度为零的点，电势是否一定为零？电势为零的点，电场强度是否一定为零？试举例说明。',
             'rubric': '明确两个「不一定」（2 分）；E = 0 例：均匀带电球面内部 E = 0 但 V = Q/(4πε₀R) ≠ 0（4 分）；V = 0 例：等量异号点电荷中垂面上 V = 0 但 E ≠ 0（或取无穷远为零点时两异号电荷连线中点）（4 分）',
             'reference': '都不一定。电势是相对量、零点可任选，而电场强度取决于电势的空间变化率。例一：均匀带电球面内部 E = 0，但球内电势等于球面电势 Q/(4πε₀R)，并不为零。例二：两个等量异号点电荷的中垂面上各点电势均为零（到两电荷等距、电势抵消），但中垂面上电场强度并不为零（方向垂直于中垂面）。可见 V = 0 与 E = 0 没有必然联系，只有「V 在某区域处处相等」才能推出「该区域 E = 0」。',
             'maxScore': 10},
         ]},
    ]
}

# ============================================================
# 配套视频（B 站 BV1eK4y1E7Cb 全 89 集，2026-08-22 经 ?p=19 选集列表复核：
# p=19「5.1电荷量子化 电荷守恒定律 库伦定律」36:18、p=20「5.2电场强度 场强叠加原理」49:25、
# p=21「5.3电场强度通量 高斯定理」44:01、p=22「5.4静电场环路定理 电势能」46:17、
# p=23「5.5电势叠加原理 电场强度」48:57。p=24 起为第 6 章内容，不收入本章。
# 编号说明：视频标题中的 5.x 是课程讲次编号，与教材小节号含义不同；
# 卡片标题不显示讲次编号，以教材小节号标注覆盖范围。
# ============================================================
BVID_MWW = 'BV1eK4y1E7Cb'

def video_block(page, part_title, covers, duration, session, extra_note=''):
    link = 'https://www.bilibili.com/video/%s?p=%d' % (BVID_MWW, page)
    return {'type': 'video', 'source': 'bilibili', 'bvid': BVID_MWW, 'page': page,
            'title': '📺 视频学习：' + part_title,
            'caption': ('东北大学《大学物理》MOOC 课堂录播（马文蔚《物理学》配套课程），%s 配套；'
                        '本讲对应教材 %s，时长 %s。%s'
                        '注意：视频标题里的 5.x 是该课程的讲次编号，与教材小节号含义不同，'
                        '请以本卡片标注的教材小节为准。'
                        '<a href="%s" target="_blank" rel="noopener">在 B 站打开本讲 ↗</a>'
                        '（嵌入加载失败、或想看弹幕与讲义时点此）'
                        ) % (session, covers, duration, extra_note, link)}

# 交互积木插入位置：before_section → 在该节标题积木之前插入（即上一节末尾）
INSERTS = {
    '5.2': [  # 5-1 结束后
        video_block(19, '电荷量子化 电荷守恒定律 库仑定律', '5-1 电荷的量子化 电荷守恒定律 库仑定律', '36:18', '第 1 次课'),
    ],
    '5.3': [  # 5-2 结束后
        video_block(20, '电场强度 场强叠加原理', '5-2 电场强度（定义·点电荷场强·叠加原理·电偶极子的场强）', '49:25', '第 1 次课'),
    ],
    '5.4': [  # 5-3 结束后
        video_block(21, '电场强度通量 高斯定理', '5-3 电场强度通量 高斯定理（含对称性电场应用举例）', '44:01', '第 2 次课'),
    ],
    '5.6': [  # 5-5 结束后
        video_block(22, '静电场环路定理 电势能', '5-5 静电场的环路定理 电势能', '46:17', '第 3 次课'),
    ],
    '5.7': [  # 5-6 结束后：电场实验室仿真
        {'type': 'simulation', 'simId': 'efield-lab',
         'title': '电场实验室',
         'hint': '切换五种典型电荷布局（正负点电荷、电偶极子、双正电荷、平行板），背景色表示电势高低（红正蓝负），白线为电场线；拖动探针读任意点的电势 V 与场强 E——体会「电场线垂直等势面、E 指向电势降低方向」。'},
    ],
    '5.8': [  # 5-7 结束后
        video_block(23, '电势叠加原理 电场强度与电势梯度', '5-6 电势（电势叠加原理）～ 5-7 电场强度与电势梯度', '48:57', '第 3 次课'),
    ],
}

TAIL_MEDIA = []
# ============================================================
def main():
    lines = MD.read_text(encoding='utf-8').splitlines()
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
        'id': 'ch05',
        'title': '静电场',
        'subject': 'electromagnetism',
        'chapter': 5,
        'week': 'Week 5',
        'difficulty': '★★★★☆（首个矢量场，高斯定理与电势概念抽象，是电磁学奠基章）',
        'source': '马文蔚《物理学》第七版 第五章（OCR fixed 版转换 + 人工精选作业）',
        'prev': {'id': 'ch04', 'number': 4, 'title': '刚体转动和流体运动'},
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
