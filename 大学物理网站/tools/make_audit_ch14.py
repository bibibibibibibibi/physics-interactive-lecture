# 生成 data/figure-audit-ch14.json（格式对齐 ch15 台账）
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CH = json.load(open(ROOT / 'data' / 'chapters' / 'ch14.json'))

REDRAW_NOTE = {
    'fig14_01_redraw.png': '原图右缘 x 轴标签裁切；按教材重绘两惯性系 S/S′（vt 间距 + 点 P）',
    'fig14_03_redraw.png': '原图 P 点两套坐标标注与右缘裁切；重绘两惯性系 + P(x,y,z)/(x′,y′,z′)',
    'fig14_05_redraw.png': '原图 (b) 右半（B′ 端与 v 箭头）裁切；按教材重绘两联图：(a) 闪电同时击中两端 (b) O 同时收到、O′ 先收到 B′ 端信号',
    'fig14_06_redraw.png': '原图棒右端点 x′₂ 裁切；重绘 S′ 系中静止棒 x′₁→x′₂ 与固有长度 l₀',
    'fig14_07_redraw.png': 'OCR 未提取；按教材补绘例 2 题图（棒在 O′x′y′ 平面内与 x′ 轴成 45°）',
    'fig14_08_redraw.png': '原图底缘 z/z′ 轴裁切；重绘钟 W/W′、A、B 与间距 x',
    'fig14_09_redraw.png': 'OCR 未提取；按教材补绘卫星 B、地面站 A 与夹角 θ',
    'fig14_10_redraw.png': '原图为几乎空白的碎片；按 m=m₀/√(1−β²) 重绘质量-速度曲线',
    'fig14_12_redraw.png': 'OCR 未提取；按 E²=E₀²+(pc)² 补绘直角三角形',
    'fig14_13_redraw.png': '原图稀疏圆点无法确认为磁场冻结图景；重绘磁力线随等离子体拖曳示意',
    'fig14_14_redraw.png': '原图仅为会聚磁力线、未见螺旋运动；重绘带电粒子螺旋线运动',
    'fig14_19_redraw.png': 'OCR 未提取；按教材补绘 (a) 加速实验室中光直线传播 (b) 室内观测抛物线',
    'fig14_21_redraw.png': '原图双向箭头方向含糊；重绘光由星体表面 r₁ 传至远处 r₂ 的红移图景',
}

REMOVED = []  # 本章无整槽撤下：8 张问题图均可按教材程序化重绘

figs = [b for b in CH['blocks'] if b['type'] == 'figure']
out = {
    'chapter': 'ch14',
    'audited': '2026-08-23',
    'scope': ('正文 figure 积木 %d 张（8 张 OCR 保留 + 12 张程序化重绘，其中图 14-7/14-9/14-12/14-19 系 '
              'OCR 未提取按教材正文补绘）。本章 OCR 共提取 17 图槽，目检后替换重绘 9 张'
              '（右缘/底缘裁切 5 张：图 14-1/14-3/14-5/14-6/14-8；空白碎片 1 张：图 14-10；'
              '内容存疑 3 张：图 14-13 磁场冻结、图 14-14 未见螺旋线、图 14-21 箭头含糊），'
              '无整槽撤下。全部 OCR 保留图经底部/右侧空白裁切。'
              '公式级修复：v 误识为 ω/σ/υ/ν 系列、\\mathbb{M}eV、μ 衰变式、'
              '式(14-7) 洛伦兹变换整式按教材补全、14-5 节重复段删除、14-3 节标题与'
              '迈克耳孙-莫雷实验分析段补插' % len(figs)),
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

p = ROOT / 'data' / 'figure-audit-ch14.json'
json.dump(out, open(p, 'w'), ensure_ascii=False, indent=1)
print('台账写入 %s：%d 条（覆盖 %d）' % (p, len(out['figures']), len(figs)))
