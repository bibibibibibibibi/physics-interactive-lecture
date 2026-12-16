# -*- coding: utf-8 -*-
"""向《大学物理网站建设规划书.docx》追加「第十八章 修订记录（2026-08-20 晚）」。
记录第 12 章建成后、验收过程中对原计划的四处调整，保持规划书与实现同步。"""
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

ins('')
ins('第十八章　修订记录（2026-08-20 晚，第 12 章验收后）', style='Heading 1')
ins('第 12 章建成后的验收中，项目方提出并确认了以下对原计划的调整，均已实现并通过回归。')

ins('18.1　首页学科卡：各章直达链接', style='Heading 2')
ins('问题：学科卡整卡单链接，热学两章只能先进第 12 章再跳转第 13 章。'
    '修订：subjects.json 增加 links 数组，卡片主体进本学科首章，卡内新增各章直达子链接列表。'
    '后续章节建成时只需在 links 中追加一行。')

ins('18.2　交互组件跨章唯一性', style='Heading 2')
ins('问题：P-V-T 状态曲面与 PhET 气体性质实验在 12、13 两章重复出现。'
    '修订：两者均归第 12 章（物态方程与分子动理论为其主场），第 13 章撤除；'
    '第 13 章保留独家组件（P-V 过程模拟器、卡诺循环动画、结构图组）。'
    '规则沉淀进《章节建设注意事项》：同一交互组件只放最贴合的一章。'
    'check.js 的 3D / 外部嵌入检查相应改为按 JSON 声明门控。')

ins('18.3　作业区目录改为双子入口', style='Heading 2')
ins('问题：「本章作业」在目录中是单一条目，苏格拉底讨论与课后练习混在一起。'
    '修订：作业区在左侧目录下挂两个缩进子入口——🦉 苏格拉底式讨论（保留渐变胶囊高亮）、'
    '✏️ 课后练习；正文对应两个子横幅锚点，scroll-spy 联动对子入口同样生效。'
    '「苏格拉底式追问」统一更名为「苏格拉底式讨论」。')

ins('18.4　文案精简', style='Heading 2')
ins('作业横幅标题删去「（选自教材习题，按授课进度分 3 次）」括号说明，只保留「本章作业」。')

ins('18.5　当前回归基线', style='Heading 2')
ins('npm run check:all：第 12 章 50/50、第 13 章 49/49 全部通过。'
    '15.3 节中「45/45」等早期断言计数已被后续新增检查取代，以本节为准。')
ins('')

doc.save(PATH)
print('已追加第十八章，保存：', PATH)
