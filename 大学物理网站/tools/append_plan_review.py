# -*- coding: utf-8 -*-
"""向《大学物理网站建设规划书.docx》追加「第十六章 样板章实施复盘与注意事项」。
记录第 13 章建设过程中确认的规则，供其他章节复用。python-docx 原地编辑。"""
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
ins('第十六章　第 13 章样板实施复盘（其他章节必须沿用）', style='Heading 1')
ins('本章记录 2026-08-19～20 第 13 章样板建设全过程确认下来的规则。'
    '这些规则都来自实际踩坑后的修正，后续每一章（第 12 章起）开工前应先对照本章检查一遍。')

ins('16.1　内容生产管线：单向生成，勿手改产物', style='Heading 2')
ins('章节内容一律走「OCR fixed.md → tools/md2blocks.py → data/chapters/chNN.json」单向管线。'
    '任何内容修改都改源文件或转换脚本，然后重新生成 + npm run check 回归；'
    '禁止直接手改生成的 JSON（下次生成会被覆盖）。')

ins('16.2　媒体资源核实规则（不确定就不放）', style='Heading 2')
ins('插图：逐张目检（ReadMediaFile），残缺、存疑、题注不匹配的一律撤下或重写题注；'
    '机制固定在 md2blocks.py 的 FIG_CAPTIONS / FIG_REMOVE / FIG_SWAP / audit_figures，新章节沿用同一模式。')
ins('视频：只用已核实的资源。B 站合集必须验证 BVID 与分 P 编号（用 ?p=N 页面标题核对选集顺序）；'
    '备用镜像登记在案（BV1pB4y1c7Ev）；嵌入卡片必须附「在 B 站打开」原链作为降级兜底。'
    '占位音频、猜测的 BVID 曾被撤下——不确定的内容宁可空缺。')
ins('动画与 3D：几何必须精确（卡诺循环动画的坐标需严格闭合）；'
    '坐标刻度、标签字号、图例位置要按实际渲染效果反复调整，确认有用信息可读才放行。')

ins('16.3　编号对齐：视频讲次号 ≠ 教材小节号', style='Heading 3')
ins('东北大学课程按第六版结构讲授，其 13.1～13.6 讲次编号与教材（第七版）13-1～13-9 小节号'
    '并不一一对应（例：课程 13.1 讲覆盖教材 13-1 与 13-2）。规则：')
ins('① 一切以 OCR 正文里的实际小节标题为准（可用 chNN.json 的 section 积木核对）；'
    '② 视频卡片标题不显示课程讲次编号，说明文字一律锚定教材小节号并附编号差异提示；'
    '③ 作业批次、苏格拉底课次标签里的小节区间同样按真实分节填写'
    '（曾误写「热二律 13-7」「熵 13-9」，实为 13-6、13-7）。')

ins('16.4　教学节奏与作业设计', style='Heading 2')
ins('一节一停顿：每个小节用横幅化标题（sec-chip + sec-title）明确分割，目录 scroll-spy 联动高亮当前节。')
ins('一章分几次课讲完：作业按课次分批，每批独立提交、独立暂存键、独立计重做次数；'
    '苏格拉底追问每次课一个话题，与作业批次同节奏。')
ins('题型搭配：选择、填空、计算、问答混合；客观题按教材答案自动判分；'
    '问答/计算走 AI 批改（DeepSeek 不能读图，提示词中如实声明）；'
    '参考答案折叠、提交后才可展开；计算与问答题允许上传过程图片。')

ins('16.5　特色组件与视觉标识', style='Heading 2')
ins('苏格拉底式追问归入作业区（作为 homework 积木的子板块渲染），不再独立成块。')
ins('统一标识为 🦉 猫头鹰（智慧之鸮）：作业区子横幅的圆形徽章与左侧目录入口保持一致；'
    '不用人物头像，不写「本站特色」之类自夸字样。')
ins('目录醒目入口：toc-soc 渐变胶囊 + 呼吸光晕，并在渲染器 ctx.toc 中用 cls 字段挂载样式。')

ins('16.6　自检与回归纪律', style='Heading 2')
ins('npm run check 为数据驱动断言（期望值从 JSON 推导），每次改动后必须回归。'
    '新增功能必须配对应断言（如视频落位断言 p75@13.6、猫头鹰徽章断言），防同类问题复发。'
    'jsdom 环境噪音（WebGL、字体子系统等）走 KNOWN_NOISE 白名单，不得放过真实异常。')

ins('16.7　安全与配置', style='Heading 2')
ins('API 密钥只存 config.local.json（已入 .gitignore）；已在对话中明文暴露过的密钥应尽快轮换。'
    '后端（server.js /api/chat、/api/grade）不可达时前端必须有演示模式兜底。')

ins('16.8　配套视频分 P 速查（BV1eK4y1E7Cb，推广时逐章用 ?p=N 标题复核）', style='Heading 2')
ins('绪论 p=1；力学（1-4 章）p=2～18；电磁学（5-8 章）p=19～42；振动与波（9-10 章）p=43～52；'
    '波动光学（11 章）p=53～64；热学（12-13 章）p=65～76；近代物理（14-15 章）p=77～89。')
ins('')

doc.save(PATH)
print('已追加第十六章，保存：', PATH)
