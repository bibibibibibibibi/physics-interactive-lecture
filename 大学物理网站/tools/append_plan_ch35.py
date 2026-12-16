# -*- coding: utf-8 -*-
"""规划书回写（2026-08-23，DeepSeek 真实链路联调后）：
文末新增第三十五章 DeepSeek 真实链路联调记录。"""
from docx import Document

PATH = '/Users/xm/Desktop/大学物理网站/大学物理网站建设规划书.docx'
doc = Document(PATH)
end = [p for p in doc.paragraphs if p.text.strip().startswith('— 规划书结束')][0]

def ins(text, style='Normal'):
    end.insert_paragraph_before(text, style=style)

ins('第三十五章　DeepSeek 真实链路联调（2026-08-23 完成）', 'Heading 1')

ins('35.1　配置与模型', 'Heading 2')
ins('DeepSeek API Key 存于 config.local.json（server.js 读取优先级：环境变量 > 配置文件）。'
    '模型定为 deepseek-chat——DeepSeek 官方产品线无「v4 flash」，deepseek-chat 即现行 V3.x '
    '快速对话模型，推理模型为 deepseek-reasoner；档位 A 功能（展开讲解/讨论/批改）'
    '用对话模型即可，推理模型留作将来档位升级的选项。')

ins('35.2　联调结论：三条链路全部真实联通', 'Heading 2')
ins('后端直连：/api/chat 两模式（expand 三档深浅 / discuss 苏格拉底）、/api/grade 两模式'
    '（整卷评分 / process-review 过程评判）全部返回真实模型回复，评分 JSON 结构完整。'
    '真实页面实测（tools/ai_e2e_test.js，Playwright 驱动无头 Chromium，ch13 页面）：'
    '①「讨论本节」开场白＋学生追问两轮真实回复，紧扣热二定律语境，无演示标记；'
    '② 段落 ✦ 展开讲解：通俗档给生活类比、严格推导档输出 LaTeX 公式，切换档位即时重答；'
    '③ 作业 AI 批改：故意把等温膨胀公式填进瀑布温差题，AI 过程评判准确识别「张冠李戴」，'
    '指出列式错误并给出正确解法（mgh×50%=mcΔT，ΔT≈1.15 K），约 15 秒返回。'
    '演示模式必带「【演示模式 · 未连接后端】」标记，实测全程无此标记，证明走真实后端。')

ins('35.3　自动化测试注意事项（沉淀）', 'Heading 2')
ins('作业每道题是折叠的 <details>，自动化填答前须先 open；「提交本批批改」批改整批，'
    '未答选择题报「请先选择一个选项」不影响其他题；过程评判完成标志为「批改中…」消失'
    '并出现「过程评判：」段。页面有两个 .chat-send（讨论抽屉与作业区），'
    '选择器须限定在 .explain-drawer.open 内。')

doc.save(PATH)
print('规划书已追加第三十五章')
