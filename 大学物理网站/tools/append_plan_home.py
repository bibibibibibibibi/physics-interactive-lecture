# -*- coding: utf-8 -*-
"""规划书回写（2026-08-24，主页改版后）：
文末新增第四十章 主页排版美工改版与全站导航统一。"""
from docx import Document

PATH = '/Users/xm/Desktop/大学物理网站/大学物理网站建设规划书.docx'
doc = Document(PATH)
end = [p for p in doc.paragraphs if p.text.strip().startswith('— 规划书结束')][0]

def ins(text, style='Normal'):
    end.insert_paragraph_before(text, style=style)

ins('第四十章　主页排版美工改版与全站导航统一（2026-08-24 完成）', 'Heading 1')

ins('40.1　起因与诊断', 'Heading 2')
ins('主页两轮功能修复（章节学习死链、公式速查页）后，用户对排版美工仍不满意。'
    '截图诊断六问题：深色导航沉在 Hero 底缘、视觉上像页脚；Hero 高达 72vh 但'
    '信息量低、粒子动画稀疏难见；学科卡片 5+1 断裂布局、高度靠内容撑不齐；'
    '章节链接无 hover 反馈；页脚仍写「第一阶段样板」（十五章早已全部建成）。')

ins('40.2　改版内容', 'Heading 2')
ins('① 导航：改白色毛玻璃 sticky 顶栏（60px），brand 加 🦉 猫头鹰标识，'
    'index / chapter / formulas 三页统一；② Hero：收紧至 54vh，'
    '新增四枚特性徽章（教材精讲 / 交互仿真 / 苏格拉底式追问 / 作业 AI 批改）'
    '与双 CTA 按钮，粒子由 60 加密至 120 并加近邻连线（星座效果）；'
    '③ 新增统计带：15 章 / 491 幅插图 / 1228 条公式 / 19 组交互仿真 / 88 段视频'
    '（数据来自 blocks 类型统计），白色浮卡叠压 Hero 下缘；'
    '④ 学科卡：改 3×2 等高网格（1020px / 660px 两档响应式），卡头加「N 章」徽章，'
    '章链接两列紧凑排布带 hover 位移；⑤ 页脚去除「第一阶段样板」，'
    '改白底双边式并注明十五章已全部建成。')

ins('40.3　机制注意点', 'Heading 2')
ins('.site-nav 为三页共用样式，导航任何改动必须同时回归 chapter.html 与 '
    'formulas.html；formulas.html 的 .fx-tools sticky 偏移需跟随导航高度调整'
    '（52px→64px）。main.js 本次仅改 bootHome / startHeroCanvas，'
    'bootChapter 及后续函数为章节页运行所依赖，主页改版不得触碰。')

ins('40.4　验证与收尾', 'Heading 2')
ins('playwright 截图三页目检通过；主页冒烟：6 张学科卡、15 条章链接、'
    '5 项统计、CTA 锚点滚动正常、首章链接 HTTP 200、无 JS 异常；'
    'fx_smoke2 公式速查页回归全绿。改版记录已归档 docs/章节建设注意事项.md。')

doc.save(PATH)
print('规划书已追加第四十章')
