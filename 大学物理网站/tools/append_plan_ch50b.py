# -*- coding: utf-8 -*-
"""向《大学物理网站建设规划书.docx》第五十章追加 50.7：教师工作台（管理口）。"""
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

ins('50.7　教师工作台：成绩册升级为管理口（2026-08-25 深夜补）', style='Heading 2')
ins('应「后台数据要有管理口」的要求，teacher.html 由只读成绩册升级为四分区教师工作台：'
    '① 成绩册（原有：章→课次分组、筛选、CSV 导出，调过分的记录带标签）；'
    '② 学生管理（注册学生列表含提交数，可改姓名/班级、重置密码——重置后旧密码立即失效）；'
    '③ 提交管理（学号+章+课次三条件定位，可删除误提交/测试数据，可手动调分）；'
    '④ 数据备份（一键下载 lms.db 快照，页面注明恢复方式与保密要求）。')
ins('后端对应新增 6 个教师专属接口（统一 requireTeacher 守卫，学生调用一律 403）。'
    '关键设计：手动调分不覆盖原判分，调分痕迹（原分→新分、说明、时间）追加进 '
    'grading._manualAdjusts 数组永久留痕，教师端悬停可见完整历史。'
    '验收：tools/lms_admin_e2e.js 14 项全绿，含硬断言（重置后新旧密码互斥、'
    '快照文件头为 SQLite format 3、学生越权 403）。')

doc.save(PATH)
print('已追加 50.7，共', len(doc.paragraphs), '段')
