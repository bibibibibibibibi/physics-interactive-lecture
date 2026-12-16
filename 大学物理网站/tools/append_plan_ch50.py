# -*- coding: utf-8 -*-
"""向《大学物理网站建设规划书.docx》追加第五十章：LMS 后端 B+ 最小竖片落地。
记录学生账号体系、作业按课次归档、教师成绩册的实现与运维口径。"""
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

ins('')
ins('第五十章　LMS 后端落地：B+ 方案最小竖片（2026-08-25 已上线）', style='Heading 1')
ins('第四十九章确定了「学生账号体系 + 作业、苏格拉底讨论、选中问答三类数据全部按'
    '学生 × 章 × 课次归档」的目标。本章记录最小竖片的实际落地：'
    '学生注册登录 → 作业按课次提交入库 → 教师查看/导出成绩。'
    '技术选型按 B+ 方案：Prisma + SQLite 起步，将来切 PostgreSQL 只改 datasource 即完成迁移。'
    '本轮刻意只做作业链路，讨论与问答日志留下一轮扩表（迁移成本低，不提前建）。')

ins('50.1　架构与接口', style='Heading 2')
ins('后端 lms.js 挂载进 server.js（Node 原生 http，无框架）。接口四个：'
    'POST /api/register（学号 3-20 位唯一 + 姓名 + 选填班级 + 密码≥6 位，bcrypt 加密入库）；'
    'POST /api/login（发 30 天 JWT）；POST /api/submissions（Bearer 鉴权，'
    'chapter 须 chNN 格式、unit≥1，同人同章同课次 version 自增保留每次重交）；'
    'GET /api/submissions（学生只看自己，教师看全部，支持 chapter/unit 过滤）与 '
    'GET /api/grades.csv（仅教师，带 BOM 的成绩表）。注册登录有每 IP 每分钟 20 次限流。')

ins('50.2　数据模型', style='Heading 2')
ins('User：studentId 唯一、name、className、role（student/teacher）、passwordHash。'
    'Submission：userId、chapter、unit（第几次课）、batchTitle、answers/processImages/grading'
    '三个 JSON 字段、score、version、createdAt，双索引（userId+chapter+unit）。'
    '作业过程图只归档张数元数据不传图本身（dataURL 单张可达 5MB，readBody 上限 8MB）。')

ins('50.3　前端接入', style='Heading 2')
ins('js/auth.js 自动向四页导航栏注入「登录 / 注册」入口与弹窗，登录态存 localStorage '
    'uphys:lms；js/homework.js 在判分全部完成后把 answers/grading/score 连同 '
    'chapter+unit（learn.js 渲染时写入 window.UphysUnit）fire-and-forget 同步到 /api/submissions，'
    '未登录或断网静默跳过——localStorage 始终是学生作答的底线，后端是增量归档。'
    'teacher.html + js/teacher.js 为教师成绩册：按 章 → 课次 分组列表、按章筛选、'
    'CSV 导出（带 Authorization 头走 fetch 转 blob 下载）。')

ins('50.4　配置与运维口径', style='Heading 2')
ins('JWT 密钥取 LMS_JWT_SECRET 环境变量或 config.local.json.lmsJwtSecret，'
    '未配置则随机生成并警告（重启后所有登录态失效）。教师账号首次启动自动播种'
    '（studentId=teacher），密码取 LMS_TEACHER_PASSWORD / config.lmsTeacherPassword / '
    '默认 phys-teacher-2026——默认密码仅用于本地开发，部署前必须改掉。'
    '数据库文件 prisma/data/lms.db 含学生数据，与 config.local.json 同级敏感，不得外传。'
    'Kimi Work 托管的 7100 预览实例需重启（重开预览卡片）才加载新 server.js。')

ins('50.5　实施踩坑记录（详情见 docs/章节建设注意事项.md）', style='Heading 2')
ins('① prisma 与 @prisma/client 版本必须严格配对 6.19.3，且用 npm 官方源安装'
    '（镜像源缺 @distilled.cloud/aws 的 rc 版本会 ETARGET）；'
    '② lms.handle 的 send() 必须 return true，否则 server.js 判断落空走 404 分支，'
    '对已发送响应二次 writeHead 直接崩进程；'
    '③ 后台临时测试实例要杀干净（lsof 验证端口），旧实例代码是启动时快照，会污染测试结果。'
    '验收：tools/lms_e2e.js 在临时实例 7200 上全绿（注册→提交→归档→成绩册），'
    'check.js / check:live 回归无影响。')

ins('50.6　下一轮', style='Heading 2')
ins('按同一「学生 × 章 × 课次」口径扩展 schema：socratic_logs（每场追问对话）与 '
    'ask_logs（划词问 AI 记录）入库，教师端相应增加两个查看维度；'
    '届时再评估图片过程的实际审阅需求（对象存储或放宽 body 限）。')

doc.save(PATH)
print('已追加第五十章 LMS 后端落地，共', len(doc.paragraphs), '段')
