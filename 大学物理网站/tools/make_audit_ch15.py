# 生成 data/figure-audit-ch15.json（格式对齐 ch10 台账）
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CH = json.load(open(ROOT / 'data' / 'chapters' / 'ch15.json'))

REDRAW_NOTE = {
    'fig15_2b_redraw.png': '原图横轴数字叠印乱；按维恩位移律重绘两温度 M_ν–ν 曲线',
    'fig15_3_redraw.png': '原图瑞利-金斯虚线被截、标签叠印；重绘普朗克曲线与 RJ 紫外灾难对比',
    'fig15_5_redraw.png': '原图 Planck/experiment 标签叠印；重绘理论曲线+实验圆点',
    'fig15_9_redraw.png': '原图 relay 线圈标签乱码；重绘为光电管-放大器-电磁铁衔铁方框流程',
    'fig15_13d_redraw.png': '原图 original/scattered 标签叠印；重绘 I–λ 双峰（λ₀ 不变峰 + λ 偏移峰）',
    'fig15_14_redraw.png': '原图物理错误（Hβ/Hγ/Hδ 全画在 600 nm 以上）；按 656.3/486.1/434.0/410.2 nm 正确波长重绘并配 n→2 跃迁示意',
    'fig15_17_redraw.png': '原图 n=1n=2n=3 标签叠印；重绘核+三同心圆轨道',
    'fig15_19_redraw.png': '原图 a₀/4a₀/9a₀ 标签被右缘裁掉；重绘 r_n=n²a₀ 四同心圆',
    'fig15_20_redraw.png': 'OCR 未提取；按教材正文补绘氢原子能级与莱曼/巴耳末/帕邢系跃迁',
    'fig15_33_redraw.png': 'OCR 未提取；按教材正文补绘一维方势垒（高 E_p0、宽 a）',
    'fig15_48_redraw.png': '原图 active medium 文字与箭头叠印；重绘 1→2→4→8 光子雪崩光放大树',
    'fig15_52_redraw.png': '原图 active medium 文字与箭头叠印；重绘 M1 全反/M2 部分反射镜谐振腔',
    'fig15_69_redraw.png': 'OCR 未提取；按 B_c=B₀[1−(T/Tc)²] 公式补绘临界磁场-温度抛物线',
}

REMOVED = [
    ('图 15-13 之五', '与之一重复且绿色文字乱码'),
    ('图 15-28(a)', '错锚：实为波包/正弦波，非电子衍射环；照片无法程序化补绘，整槽撤下'),
    ('图 15-28(b)', '同上，错锚撤下'),
    ('图 15-29', '错锚：实为 E/B 电磁波图，非双缝图样对比，撤下不补'),
    ('图 15-32 之二', 'ψ 曲线粗糙且与之三重复'),
    ('图 15-38 之一', '球坐标碎片；完整图见之三'),
    ('图 15-38 之二', '球坐标碎片；完整图见之三'),
    ('图 15-39 之一', 'n=2 径向概率曲线混入基态讨论且峰值位置存疑'),
    ('图 15-45 之二', '与之一重复且轴线交叉乱'),
    ('图 15-46 之一', '几乎空白的碎片'),
    ('图 15-47 之一', '三能级级联图，非受激辐射，错锚'),
]

figs = [b for b in CH['blocks'] if b['type'] == 'figure']
out = {
    'chapter': 'ch15',
    'audited': '2026-08-23',
    'scope': ('正文 figure 积木 %d 张（87 张 OCR 保留 + 13 张程序化重绘，其中图 15-20/15-33/15-69 系 '
              'OCR 未提取按教材正文补绘）。本章 OCR 共提取 108 图槽，目检后撤下 11 张（重复/碎片/错锚，'
              '其中图 15-28 电子衍射照片、图 15-29 双缝图样对比系错锚且无法程序化补绘，整槽撤下不放图）、'
              '替换重绘 10 张（标签叠印 8 张、物理错误 1 张：图 15-14 巴耳末谱线波长全错、右缘裁切 1 张）。'
              '全部保留图经底部/右侧空白裁切。题注修正 1 处：图 15-16 仅保留 (b) 散射示意图。'
              '公式级修复：\\mathbb{W}→W（逸出功）、\\mathbb{0}→0、\\mathbb{I}→III（势垒分区）' % len(figs)),
    'figures': [],
}
for b in figs:
    nm = Path(b['src']).name
    if nm in REDRAW_NOTE:
        verdict, note, grade = 'redrawn', REDRAW_NOTE[nm], 'A'
    else:
        verdict, note, grade = 'pass', '目检通过：内容与题注一致，无标签叠印/裁切/乱码', 'A'
    out['figures'].append({
        'fig': b.get('caption', ''),
        'src': b['src'],
        'grade': grade,
        'verdict': verdict,
        'note': note,
    })
for name, reason in REMOVED:
    out.setdefault('removed', []).append({'fig': name, 'note': reason})

p = ROOT / 'data' / 'figure-audit-ch15.json'
json.dump(out, open(p, 'w'), ensure_ascii=False, indent=1)
print('台账写入 %s：%d 条（覆盖 %d，撤下 %d 另列 removed 字段）' % (p, len(out['figures']), len(figs), len(REMOVED)))
