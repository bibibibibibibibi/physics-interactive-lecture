# -*- coding: utf-8 -*-
"""向《大学物理网站建设规划书.docx》第五十章追加 50.9：讨论专页与批改对照。"""
from docx import Document

PATH = '/Users/xm/Desktop/大学物理网站/大学物理网站建设规划书.docx'
doc = Document(PATH)

marker = None
for p in doc.paragraphs:
    if p.text.strip().startswith('— 规划书结束'):
        marker = p
        break
assert marker is not None, '未找到结束标记'

def ins(text, style=None):
    return marker.insert_paragraph_before(text, style=style) if style else marker.insert_paragraph_before(text)

ins('50.9　讨论专门后台、作业批改对照与课次级联（2026-08-26）', style='Heading 2')
ins('按教师使用反馈与参考样式完成三项升级。'
    '一、苏格拉底式讨论专门后台（🦉 讨论分区）：按章+课次定位场次，左栏为话题卡'
    '（取自章节数据的正式讨论题）、参与统计（含未参与名单）与「AI 总结本场讨论」'
    '（/api/chat 新增 summarize 模式，输出整体水平/典型误区/课堂重申要点三节）；'
    '右栏为学生对话卡片墙，每人一卡、卡内滚动，完整呈现追问轨迹。'
    '二、作业批改对照：作业批改分区展开行显示题目原文＋学生作答＋判分＋AI 评语＋'
    '折叠参考答案，教师可随时人工核查 AI 批改是否正确；题目原文不入库，'
    '按 chapter→batches[unit-1]→题号下标从章节 JSON 取。'
    '三、筛选体系统一为章→课次级联下拉，成绩册/作业批改/讨论/划词问答四个分区'
    '全部精确到每一次课，CSV 导出同步支持课次参数。'
    '验证：tools/lms_workbench_e2e.js 12 项全绿；'
    '仿真数据集（tools/sim_students.js，10 名学生三档水平含重交/漏答特例）'
    '作为后台功能的长期回归数据。')

doc.save(PATH)
print('已追加 50.9，共', len(doc.paragraphs), '段')
