# -*- coding: utf-8 -*-
"""规划书整理（2026-08-21）：消除 11/12/13 章建设回写与原始内容的冲突。
A. 结构：15.5 移回第十五章；14.3/14.4 交换使节号与轮次一致；16.8 去重
B. 术语：全文「苏格拉底式追问」统一为「苏格拉底式讨论」
C. 过时表述回写：1.2.3 / 4.1 表 / 4.2 / 6.2 / 6.6 新增 / 8.4 / 3.4 表 / 3.6 表 / 3.7 示例
D. 状态标注：第二章进度、第五章进度、第十章废弃声明、第十一章决策闭环、12.6 执行情况、14.1 表
E. 版本号 v1.1；文末新增第二十一章整理说明
"""
from docx import Document

PATH = '/Users/xm/Desktop/大学物理网站/大学物理网站建设规划书.docx'
doc = Document(PATH)

def paras():
    return doc.paragraphs

def find(prefix):
    hits = [p for p in paras() if p.text.strip().startswith(prefix)]
    assert len(hits) == 1, f"锚点不唯一或未找到: {prefix} -> {len(hits)}"
    return hits[0]

def set_text(p, new):
    runs = p.runs
    assert runs, f"段落无 run: {p.text[:30]}"
    runs[0].text = new
    for r in runs[1:]:
        r.text = ''

def replace_in(p, old, new):
    assert old in p.text, f"未找到子串: {old[:30]}"
    set_text(p, p.text.replace(old, new))

def ins_before(anchor, text, style='Normal'):
    anchor.insert_paragraph_before(text, style=style)

# ================= A1. 移动 15.5 回第十五章 =================
h155 = find('15.5　第 12 章视频分 P 对照表')
# 收集 15.5 标题 + 紧随其后表格 + 备注段
body = doc.element.body
els = [h155._p]
node = h155._p.getnext()
while node is not None:
    tag = node.tag.split('}')[-1]
    if tag == 'p':
        from docx.text.paragraph import Paragraph
        t = Paragraph(node, doc).text.strip()
        if t.startswith('第十七章'):
            break
        if t:
            els.append(node)
    elif tag == 'tbl':
        els.append(node)
    node = node.getnext()
h16 = find('第十六章　第 13 章样板实施复盘')
for el in els:
    h16._p.addprevious(el)

# ================= A2. 交换 14.3 / 14.4 =================
h143 = find('14.3　第三轮：力学 + 电磁学')
h144 = find('14.4　第二轮：热学（已完成）+ 振动波与光学')
# 收集 14.4 整节（标题到 14.5 之前）的全部元素
sec = []
node = h144._p
while node is not None:
    tag = node.tag.split('}')[-1]
    if tag == 'p':
        from docx.text.paragraph import Paragraph
        t = Paragraph(node, doc).text.strip()
        if t.startswith('14.5　第四轮'):
            break
    sec.append(node)
    node = node.getnext()
for el in sec:
    h143._p.addprevious(el)
# 重编号
set_text(h144, '14.3　第二轮：热学（已完成）+ 振动波与光学')
set_text(h143, '14.4　第三轮：力学 + 电磁学（自第二轮顺延）')
set_text(find('14.3.1　建设内容'), '14.4.1　建设内容')
set_text(find('14.3.2　仿真复用评估'), '14.4.2　仿真复用评估')

# ================= A3. 16.8 去重 =================
h168 = find('16.8　配套视频分 P 速查')
set_text(h168, '16.8　配套视频分 P 速查（统一收入第十五章）')
p168 = find('绪论 p=1；力学（1-4 章）p=2～18')
set_text(p168,
    '各章分 P 对照表与全合集推广速查统一收入第十五章（15.2、15.4、15.5 节），本节不再重复，'
    '避免两处维护不同步。')

# ================= B. 术语统一 =================
replace_in(find('项目目标：积木式内容框架'), '苏格拉底追问', '苏格拉底式讨论')
replace_in(find('本项目以马文蔚《物理学》教材为内容蓝本'), '苏格拉底式追问', '苏格拉底式讨论')
p123 = find('苏格拉底式追问是本平台最具特色的教学功能，也是原网站中效果最好的部分')
replace_in(p123, '苏格拉底式追问', '苏格拉底式讨论')
p123b = find('苏格拉底式追问是本平台最具特色的教学功能。AI 不直接给出答案')
replace_in(p123b, '苏格拉底式追问是本平台最具特色的教学功能', '苏格拉底式讨论是本平台最具特色的教学功能')
set_text(find('第六章　苏格拉底式追问系统'), '第六章　苏格拉底式讨论系统')

# ================= C. 过时表述回写 =================
# 1.2.3 话题数量
replace_in(p123b, '每个章节预设 2-4 个讨论话题', '每个章节按授课课次预设讨论话题（每课次一个，通常 3-4 个）')
# 6.2 话题数量
replace_in(find('每章预设 2-4 个讨论话题。每个话题是一段'), '每章预设 2-4 个讨论话题。',
           '每章按授课课次预设讨论话题，每课次一个（通常 3-4 个，与作业批次同节奏）。')
# 新增 6.6 呈现位置（插在第七章标题前）
h7 = find('第七章　公式速查库')
ins_before(h7, '6.6　呈现位置与视觉标识（2026-08-20 回写）', 'Heading 2')
ins_before(h7,
    '苏格拉底式讨论归入作业区，作为 homework 积木的内嵌子板块（socratic 字段）渲染，'
    '不再以独立积木出现在正文流；左侧目录挂渐变胶囊醒目入口（toc-soc），'
    '统一使用 🦉 猫头鹰标识（智慧之鸮），不用人物头像、不写自夸字样。'
    '目录中作业区为双子入口：「🦉 苏格拉底式讨论」与「✏️ 课后练习」。')
# 4.2 答题流程第 4、5 条
set_text(find('客观题（choice / fill / calculation）由本地即时判分。'),
         '客观题（choice / fill）由本地即时判分；计算题先本地校验数值。')
set_text(find('主观题（derivation）发送至 AI 批改后端处理。'),
         '计算过程（文字/上传图片）与问答（qa）、推导（derivation）题发送至 /api/grade 由 AI 评判。')
# 8.4 主内容区布局
set_text(find('主内容区：导览 → 精讲 → 交互实验'),
         '主内容区：导览 → 精讲（小节横幅化分割，左侧目录 scroll-spy 联动高亮当前节）→ 交互实验 → '
         '作业区（🦉 苏格拉底式讨论 + ✏️ 课后练习双子入口）→ 延伸阅读。')
# 3.7 示例 JSON：socratic 并入 homework
p37 = [p for p in paras() if '"id": "ch13"' in p.text]
assert len(p37) == 1, f"3.7 示例段不唯一: {len(p37)}"
p37 = p37[0]
new37 = '''{
  "id": "ch13",
  "title": "热力学基础",
  "subject": "thermal",
  "chapter": 13,
  "week": "Week 6",
  "blocks": [
    { "type": "intro",
      "summary": "从热力学第一定律出发...",
      "objectives": ["理解准静态过程", ...] },
    { "type": "section", "number": "13.1", "title": "准静态过程" },
    { "type": "formula",
      "latex": "\\\\delta Q = dU + \\\\delta W",
      "label": "热力学第一定律" },
    { "type": "simulation",
      "simId": "pv-diagram",
      "title": "P-V 图热力学过程模拟器" },
    { "type": "homework",
      "title": "本章作业",
      "allowRetry": 2,
      "showAnswerAfter": "submit",
      "socratic": { "chapter": "13 热力学基础",
        "topics": [{ "title": "绝热线为何比等温线陡",
                     "question": "请从物理机制而非数学推导解释..." }] },
      "batches": [
        { "label": "第 1 次课后", "sections": "13-1～13-4",
          "items": [ ... ] }
      ] }
  ]
}'''
set_text(p37, new37)

# ---- 表格更新 ----
from docx.table import Table
from docx.text.paragraph import Paragraph

def tables_after(heading_prefix):
    """返回紧跟指定标题段之后的所有表格（到下一个标题为止）"""
    h = find(heading_prefix)
    out = []
    node = h._p.getnext()
    while node is not None:
        tag = node.tag.split('}')[-1]
        if tag == 'p':
            t = Paragraph(node, doc).text.strip()
            if t and (Paragraph(node, doc).style.name.startswith('Heading')):
                break
        elif tag == 'tbl':
            out.append(Table(node, doc))
        node = node.getnext()
    return out

def cell_set(cell, text):
    cell.paragraphs[0].runs[0].text = text if cell.paragraphs[0].runs else None
    if not cell.paragraphs[0].runs:
        cell.paragraphs[0].text = text

# 4.1 题型表补 qa 行
t41 = tables_after('4.1　题型支持')[0]
row = t41.add_row()
vals = ['问答题', 'qa', 'question, rubric（评分点）, reference（参考答案）', 'AI 批改']
for c, v in zip(row.cells, vals):
    c.text = v
# 3.4 交互组：socratic 行注明内嵌
t34 = tables_after('3.4　交互组积木详解')[0]
for r in t34.rows:
    if r.cells[0].text.strip() == 'socratic':
        r.cells[3].text = '话题芯片 + 聊天界面（2026-08-20 起内嵌于 homework 积木，不独立使用）'
# 3.6 homework 行更新字段
t36 = tables_after('3.6　练习组积木详解')[0]
for r in t36.rows:
    if r.cells[0].text.strip() == 'homework':
        r.cells[2].text = 'title, allowRetry, showAnswerAfter, socratic（内嵌讨论）, batches[]（按课次分批，每批含 items[]）'
        r.cells[3].text = '苏格拉底讨论 + 分批作业题 + 提交批改（AI 批改、过程图片上传、答案折叠）'
# 14.1 概览表：二三轮更新为实际执行
t141 = tables_after('14.1　各轮概览')[0]
for r in t141.rows:
    c0 = r.cells[0].text.strip()
    if c0 == '第二轮':
        r.cells[1].text = '热学 2 章（12-13）+ 光学 1 章（11）——已完成'
        r.cells[2].text = '3 章完整内容 + 仿真 + 视频 + 插图台账'
    elif c0 == '第三轮':
        r.cells[1].text = '力学 4 章 + 电磁学 4 章（自第二轮顺延）'

# ================= D. 状态标注 =================
# 第二章进度
ins_before(find('2.1　板块一：力学（第 1-4 章）'),
    '建设进度（2026-08-21）：板块四（第 11 章）与板块五（第 12、13 章）已建成并全量通过自检回归，'
    '建设记录见第十六、十七、二十章；其余板块待建，下一轮为力学 + 电磁学。')
# 第五章进度
ins_before(find('5.1　第一批仿真（核心，优先建设）'),
    '建设进度（2026-08-21）：第一批中第 11 章两项（杨氏双缝干涉、单缝衍射）与热学配套仿真'
    '（P-V 过程模拟器、Maxwell 速率分布、卡诺循环动画、P-V-T 曲面 3D）已建成，'
    '均遵循 5.3 设计规范；力学、电磁学各仿真随第三轮建设。')
# 第十章废弃声明
ins_before(find('10.1　阶段零：框架引擎（最先做，一次性做透）'),
    '说明（2026-08-21）：本章为 2026-07-21 原始阶段划分，实施顺序已在第十四章按实际执行重排'
    '（热学与光学提前建成）。本章保留作原始构想记录，执行以第十四章为准。')
# 第十一章决策闭环
ins_before(find('第十二章　GitHub 开源框架调研与改进意见'),
    '决策状态（2026-08-21 回写）：上表六项均已闭环——'
    '1. /api/grade 已实现（DeepSeek，见 4.3）；2. 第一版 localStorage 无登录，LMS 后端列第五轮（第十三章方案）；'
    '3. 近代物理已纳入（第四轮）；4. 内容实际采用教材 OCR 管线（fixed.md → md2blocks → JSON，见 16.1）；'
    '5. 导航按教材章序；6. 手写 JSON + 转换脚本，未做可视化编辑器。')
# 12.6 执行情况
h13 = find('第十三章　LMS 后端系统方案')
ins_before(h13,
    '执行情况（2026-08-21 回写）：全局搜索、课程日历、公告系统、暗色模式、tabs、Admonition 多类型'
    '实际统一推迟至第四轮全站打磨（见 14.5），第一至三轮聚焦章节内容建设管线。')

# ================= E. 版本号 + 第二十一章 =================
replace_in(find('文档版本：v1.0'), 'v1.0 — 2026 年 7 月 21 日',
           'v1.1 — 2026 年 8 月 21 日整理版（原始版 v1.0 / 2026-07-21；历次修订见第十六~二十一章）')

end = find('— 规划书结束 —')
ins_before(end, '第二十一章　文档整理说明（2026-08-21）', 'Heading 1')
ins_before(end,
    '第 11、12、13 章建设回写后，对全文做了一次一致性整理，消除原始规划与验收修订之间的冲突。'
    '整理原则：正文永远反映当前真实状态，历史决策过程保留在修订记录章节（第十六~二十章），不删改。')
for t in [
    '结构修正：15.5（第 12 章视频对照表）由第十六章之后移回第十五章；14.3/14.4 两节交换，'
    '节号与轮次顺序一致；16.8 与 15.4 重复的视频速查表去重，统一收入第十五章。',
    '术语统一：全站功能名「苏格拉底式追问」统一为「苏格拉底式讨论」（18.2 已更名，本次落实到第一、六、八章及文档头）。',
    '过时表述回写：4.1 补 qa 问答题行、4.2 批改路径改为实际行为（choice/fill 本地、calculation 数值本地+过程 AI、derivation/qa 走 /api/grade）；'
    '6.2 话题数量改为按课次；新增 6.6 呈现位置与标识；8.4 布局更新为实际渲染顺序；'
    '3.4/3.6 表格与 3.7 示例更新为 socratic 内嵌 homework + batches 分批结构。',
    '状态标注：第二章、第五章补建设进度；第十章标注「以第十四章为准」；'
    '第十一章六项待确认事项标注已闭环；12.6 增项标注实际推迟至第四轮；14.1 概览表更新为实际轮次。',
]:
    ins_before(end, t, 'List Bullet')
ins_before(end, '')

doc.save(PATH)
print('saved OK:', PATH)
