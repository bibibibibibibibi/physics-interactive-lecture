# -*- coding: utf-8 -*-
"""向《大学物理网站建设规划书.docx》追加：
  15.5　第 12 章视频分 P 对照表
  第十七章　第 12 章气体动理论建设记录（2026-08-20 完成）
在「— 规划书结束 —」标记段之前插入，保持原包其余内容不动（python-docx 原地编辑）。"""
from docx import Document

PATH = '/Users/xm/Desktop/大学物理网站/大学物理网站建设规划书.docx'
doc = Document(PATH)

marker = None
for p in doc.paragraphs:
    if p.text.strip().startswith('— 规划书结束'):
        marker = p
        break
assert marker is not None, '未找到「— 规划书结束 —」标记段'

def ins(text, style=None):
    if style:
        return marker.insert_paragraph_before(text, style=style)
    return marker.insert_paragraph_before(text)

ins('15.5　第 12 章视频分 P 对照表（同一合集 BV1eK4y1E7Cb）', style='Heading 2')
rows = [
    ('分 P', '视频标题', '时长', '对应教材小节', '所属课次'),
    ('p=66', '12.1 热学 绪论', '8:01', '全章入门概览（章首）', '第 1 次课'),
    ('p=65', '12.1 平衡态 理想气体物态方程', '31:05', '12-1 平衡态·物态方程·热力学第零定律', '第 1 次课'),
    ('p=67', '12.2 微观模型及统计规律', '10:46', '12-2 物质的微观模型·统计规律性', '第 1 次课'),
    ('p=68', '12.3 压强公式和温度公式', '19:38', '12-3 压强公式；12-4 温度的微观意义', '第 1 次课'),
    ('p=69', '12.4 能量均分定理 内能', '27:30', '12-5 能量均分定理·理想气体的内能', '第 2 次课'),
    ('p=70', '12.5 MAXWELL 气体分子速率分布率', '39:34', '12-6 麦克斯韦速率分布律', '第 2 次课'),
]
tbl = doc.add_table(rows=len(rows), cols=5)
try:
    tbl.style = 'Table Grid'
except Exception:
    pass
for i, row in enumerate(rows):
    for j, val in enumerate(row):
        tbl.cell(i, j).text = val
marker._p.addprevious(tbl._tbl)
ins('核实状态：p=65、p=66、p=70 已用 ?p=N 页面标题逐条验证；p=67～69 由选集顺序推定（课程未讲授 '
    '12-7～12-10，故该四节不嵌视频）。卡片标题一律不带课程讲次编号，说明锚定教材小节号并附编号差异提示。')

ins('')
ins('第十七章　第 12 章气体动理论建设记录（2026-08-20 完成）', style='Heading 1')

ins('17.1　建设范围', style='Heading 2')
ins('源料：大学物理课本ocr工程/vol2/chapters_vol2/12_第十二章_气体动理论_fixed.md（1078 行，24 图，'
    '44 个编号公式）；转换脚本 tools/md2blocks_ch12.py；产物 data/chapters/ch12.json。'
    '全章 10 节（12-1～12-10）+ 教材例题 2 道（归 12-8）+ 作业 3 批 9 题 + 苏格拉底 3 话题 + '
    '视频 6 讲 + Maxwell 速率分布仿真器 + P-V-T 曲面（复用）+ PhET 气体性质实验。')

ins('17.2　本章 OCR 的特殊缺陷与处理', style='Heading 2')
ins('① 12-3 节压强公式推导被 OCR 重复了一遍（碰撞段落 + 式 12-2 等约 23 行）：'
    '解析前按哨兵行「子与面」去重，式 12-2 与各向同性公式保留首次出现。')
ins('② 12-4 节「相比较，可得」之后公式整段缺失（式 12-5、12-6）：按原书补写 ε̄=½mv̄²=3kT/2 '
    '与 v_rms=√(3kT/m)=√(3RT/M)，并在正文标注「编者补写」。')
ins('③ 字符级误识比第 13 章更多：σ→v̄、Z→Z̄、λ→λ̄、ν→v、δ→ε̄、ℰ→ε、\\nmid→「或」、'
    'e 指数双重负号、竖排分数被识成 array 等，全部以 TEXT_FIX_PAIRS / clean_math 定点修复，'
    '修复后乱码 token 扫描命中 0。')
ins('④ 题注断行（图 12-12、12-16~12-19）：孤儿段落用 TEXT_DROP_RES 清除，'
    '嵌入段落中的残句（图 12-18「热导…率的单位」）用 TEXT_FIX_PAIRS 修复。')
ins('⑤ 表 12-2～12-7 为 LaTeX 表格环境：与第 13 章一致跳过并记录，待后续人工补录。')

ins('17.3　插图目检结论', style='Heading 2')
ins('24 张全部逐张目检通过，无撤图（FIG_REMOVE 为空）。图 12-7、12-2、12-20 的 (a)(b) 子图各自独立成图，'
    '题注按内容分别重写；其余题注按 OCR 题注规范化。')

ins('17.4　作业与苏格拉底', style='Heading 2')
ins('作业 3 批：第 1 次（12-1～12-4）习题 12-1 选择 / 12-6 填空 / 12-7 计算；'
    '第 2 次（12-5～12-6）习题 12-2 选择 / 12-15 三速率填空 / 问题 12-8 问答；'
    '第 3 次（12-7～12-10）习题 12-4 选择 / 12-29 计算 / 12-35 计算。'
    '选择填空计算问答四型齐备。注意：答案册未收录 12-1～12-5 选择题答案，三道选择题答案均为按公式推定，'
    '解析中已注明。苏格拉底 3 话题：问题 12-1（三条实验定律）、问题 12-7（3kT/2 的统计意义）、'
    '克劳修斯质疑（碰撞与自由程），每课次一个。')

ins('17.5　新增基础设施', style='Heading 2')
ins('① Maxwell 速率分布仿真器 js/sims/maxwell-dist.js（T/M 双滑块 + v_p/v̄/v_rms 三标记读数）；'
    '② 章节互链：JSON 声明 prev/next，main.js 渲染 .ch-nav 胶囊链接，首页热学入口改为 ch12；'
    '③ tools/check.js 参数化（node tools/check.js chNN），视频分 P/落位、仿真器检查按章配置，'
    'package.json 新增 check:all。双章回归：ch12 49/49、ch13 50/50 全部通过。')
ins('')

doc.save(PATH)
print('已追加 15.5 与第十七章，保存：', PATH)
