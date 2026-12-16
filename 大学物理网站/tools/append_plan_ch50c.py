# -*- coding: utf-8 -*-
"""向《大学物理网站建设规划书.docx》第五十章追加 50.8：学习行为入库与作业明细。"""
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

ins('50.8　学习行为入库与作业明细（2026-08-25 深夜第二轮）', style='Heading 2')
ins('应「管理口不能只看最终成绩，要看到每个人的作业情况、讨论情况」的要求，'
    '第四十九章预定的 socratic_logs / ask_logs 两表正式落地（SocraticLog / AskLog），'
    '三类学习数据（作业、讨论、划词问答）全部按 学生 × 章 × 课次 归档的口径至此完整。')
ins('技术要点：① 幂等设计——前端为每场对话生成 sessionKey，每次 AI 回复后全量上报，'
    '服务端按 (userId, sessionKey) upsert，同一会话追问只更新不新增；'
    '② 教师工作台新增「💬 学习行为」分区：讨论与划词问答统一列表、四维筛选、'
    '点击展开完整对话气泡（含选中片段原文）；「🗂 提交管理」行点击展开逐题明细'
    '（作答内容、得分、AI 评语、过程评判、调分历史）。')
ins('本轮顺带修复一个存量 bug：socratic.js 的 mountChat 重复挂载会叠加事件监听，'
    '导致讨论区每发一句实际触发两次 AI 调用（费用翻倍）。修复为挂载时克隆替换输入区'
    '摘掉旧监听。教训：上报类功能上线会让这类"静默翻倍"以数据重复的形式显形，'
    '组件重挂载必须处理监听器叠加。验收：tools/lms_logs_e2e.js 7 项全绿，'
    'check.js / check:live 回归无损。')

doc.save(PATH)
print('已追加 50.8，共', len(doc.paragraphs), '段')
