# 生成 data/figure-audit-ch06.json（格式对齐 ch14/ch15 台账）
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CH = json.load(open(ROOT / 'data' / 'chapters' / 'ch06.json'))

REDRAW_NOTE = {
    'fig6_11c_redraw.png': '原图 +/− 竖排而 E、r₀ 水平，方向不一致；重绘单分子位移极化（− 左 + 右，r₀/E/p 同向）',
    'fig6_11d_redraw.png': '原图偶极子水平而极化电荷画在上、下面，方位矛盾；重绘介质块左右竖直端面 ±σ′',
    'fig6_12b_redraw.png': '原图只有电场箭头、分子偶极子缺失；重绘力矩作用下偏转的偶极子',
    'fig6_12c_redraw.png': '原图同上（无分子）；重绘大体沿外场排列的偶极子',
    'fig6_12d_redraw.png': '原图缺负极化电荷、电场方向未标；重绘端面 ±σ′ 与 E 方向',
    'fig6_14_redraw.png': '原图 E′（极化电荷场）与 E₀ 同向，物理错误；重绘 E = E₀ − E′（E′ 反向）',
    'fig6_18_redraw.png': '原图槽为「例2」图标垃圾图；按教材重绘平行平板电容器（例 1 题图，挂例题内）',
    'fig6_28_redraw.png': '原图槽错放成平板电容器能量密度推导图；按教材重绘球形电容器（例 1 题图，挂例题内）',
    'fig6_30a_redraw.png': '原图充电 q-t 曲线过冲渐近线（手绘失误）；按 q = q₀(1−e^(−t/τ)) 重绘',
    'fig6_30b_redraw.png': '图 6-30(b) 充电 i-t 曲线 OCR 未提取；按 I = I₀e^(−t/τ) 补绘',
    'fig6_32a_redraw.png': '原图放电 q-t 曲线下穿出轴（手绘失误）；按 q = q₀e^(−t/τ) 重绘',
    'fig6_32b_redraw.png': '图 6-32(b) 放电 i-t 曲线 OCR 未提取；按指数衰减补绘',
    'fig6_33_redraw.png': '原图槽错放成静电除尘草图（与图 6-34 重复且粗糙）；按教材文字重绘范德格拉夫起电机原理图',
}

RELOCATED = [
    ('pages_200_250_b59e4b8ae377cf6c0c926ea05136871962d85c5ba8187971af3af7e7abb5f833.png',
     '图 6-16 立体图（同轴圆柱电容器）：OCR 错锚到图 6-17(b) 槽位，已移回 6-3 例 2 题首（6-4 例 2、6-5 例 2 亦引用）'),
    ('pages_200_250_5b4c335c9025b290e205479ecac37c3539a90d8dc70a52e3d1345863b441fc01.png',
     '图 6-16 截面图（柱形高斯面 S）：OCR 错锚到图 6-17(c) 槽位，已移回 6-3 例 2 题首'),
]

RECAPTION = [
    ('pages_250_300_6edb22577063fb2d263c9fc9fa1e8584bfe99eecc4e7b33361a310df5a500452.png',
     'OCR 锚定为图 6-30(a)，实为图 6-29 充电电路，已改题注归位'),
    ('pages_250_300_e2d426667059e4ce934c96030fe886c348209ad3146e8e26bc60429e654ad775.png',
     'OCR 锚定为图 6-32(a)，实为图 6-31 放电电路，已改题注归位'),
]

REMOVED = [
    ('pages_200_250_bb0938ae06938c758808a9fd1904838bfafaec613e21f87fd636785808933f03.png',
     '图 6-17(a) 槽：实为「∮D·dS = ΣQ₀ᵢ」公式照片，公式已在正文 LaTeX 中，撤下'),
    ('pages_200_250_d34eae9f7dd204e632d9aac8dbfd618e661b7fe49e6508f7f4cba114ca502d59.png',
     '图 6-17(d) 槽：实为「C = Q/V」公式照片，同上，撤下'),
    ('pages_200_250_7b0c6bc4ab2e8fb40cc559e0200f40f69f9fe7cd5f5b8593b72049249ae444d7.jpg',
     '图 6-18 槽（例题内）：实为「例 2」角标图标，与本例题无关，撤下并以重绘图替代'),
    ('pages_250_300_13de41393cc381c6a830e8b22f8f8e7cc0ea924d6a8598179222c19b9af4ee79.png',
     '图 6-28 槽（例题内）：实为平板电容器能量密度推导图，与例 1（球形电容器）不符，撤下并以重绘图替代'),
    ('pages_250_300_959e98cebc6eeacdff377cedb7c19571cb7dbac9bcc5d4e6240957f5dbe7c0b5.png',
     '图 6-29 槽：实为充电公式照片，公式已在正文 LaTeX 中，撤下（真实充电电路在下一槽位）'),
    ('pages_250_300_1c361e9ad2b1245828c3c5582877e7e0bc3a576f2e18d0b5518c3be07117892d.png',
     '图 6-31 槽：实为 e^(−t/RC) 数值表照片，与表 6-3 重复，撤下（真实放电电路在 6-32(a) 槽位）'),
]

figs = [b for b in CH['blocks'] if b['type'] == 'figure']
out = {
    'chapter': 'ch06',
    'audited': '2026-08-23',
    'scope': ('正文 figure 积木 %d 张（21 张 OCR 保留 + 13 张程序化重绘）；另有 4 张图挂在例题积木内'
              '（图 6-8/6-19/6-20/6-21/6-22/6-23 中除 6-8 外均为照片类，图 6-16 两张真实扫描图'
              '自图 6-17 错锚槽位移回例 2 题首，图 6-18/6-28 为垃圾/错放槽的重绘替代）。'
              '本章 OCR 正文共 45 图槽，目检后：整槽撤下 6 张（公式照片 3 张、表格照片 1 张、'
              '垃圾图标 1 张、错放且重复 1 张），错锚归位 4 张（图 6-16×2、图 6-29、图 6-31），'
              '物理错误/残缺替换重绘 13 张（图 6-11(c)(d)、6-12(b)(c)(d)、6-14、6-18、6-28、'
              '6-30(a)(b)、6-32(a)(b)、6-33）' % len(figs)),
    'figures': [],
}
for b in figs:
    nm = Path(b['src']).name
    if nm in REDRAW_NOTE:
        verdict, note, grade = 'redrawn', REDRAW_NOTE[nm], 'A'
    elif nm in dict(RECAPTION):
        verdict, note, grade = 'pass', '目检通过（' + dict(RECAPTION)[nm] + '）', 'A'
    else:
        verdict, note, grade = 'pass', '目检通过：内容与题注一致，无标签叠印/裁切/乱码', 'A'
    out['figures'].append({
        'fig': b.get('caption', ''),
        'src': b['src'],
        'grade': grade,
        'verdict': verdict,
        'note': note,
    })
for name, reason in RELOCATED:
    out.setdefault('relocated', []).append({'fig': name, 'note': reason})
for name, reason in REMOVED:
    out.setdefault('removed', []).append({'fig': name, 'note': reason})

p = ROOT / 'data' / 'figure-audit-ch06.json'
json.dump(out, open(p, 'w'), ensure_ascii=False, indent=1)
print('台账写入 %s：%d 条（覆盖 %d）' % (p, len(out['figures']), len(figs)))
