# -*- coding: utf-8 -*-
"""规划书回写（2026-08-24，主页二轮改版后）：
第四十章追加 40.5 全页星座背景与徽章气泡。"""
from docx import Document

PATH = '/Users/xm/Desktop/大学物理网站/大学物理网站建设规划书.docx'
doc = Document(PATH)
end = [p for p in doc.paragraphs if p.text.strip().startswith('— 规划书结束')][0]

def ins(text, style='Normal'):
    end.insert_paragraph_before(text, style=style)

ins('40.5　二轮迭代：全页星座背景、鼠标节点与徽章气泡（2026-08-24）', 'Heading 2')
ins('用户对初版改版再提三点：统计带数据（15 章 / 491 图等）对访客无意义，整段删除；'
    '四枚特性徽章增加悬停说明气泡（纯 CSS data-tip 实现，无 JS 依赖）；'
    '星座粒子背景从 Hero 局部扩展为全页固定画布，鼠标作为一个移动节点'
    '向邻近粒子拉线。实现要点：canvas 改 position:fixed 铺底，'
    '粒子运动改自由漂移加边界回绕；以 Hero 下缘为界做明暗分区着色'
    '（深区六学科色、浅区统一灰蓝、跨区不连线），保证内容区可读性；'
    '.hero 的 position:relative 会盖住画布须移除，内容区以 z-index:1 '
    '叠于画布之上、透明处透出粒子。鼠标连线阈值 150px，'
    '深区琥珀色浅区深琥珀，附节点光点。冒烟六项全过、无 JS 异常。')

doc.save(PATH)
print('规划书已追加 40.5')
