# -*- coding: utf-8 -*-
"""规划书回写（2026-08-24，图 13-23 修复与 ch13 tex 图清仓后）：
文末新增第三十九章 图 13-23 物理错误修复与重绘回退机制根治。"""
from docx import Document

PATH = '/Users/xm/Desktop/大学物理网站/大学物理网站建设规划书.docx'
doc = Document(PATH)
end = [p for p in doc.paragraphs if p.text.strip().startswith('— 规划书结束')][0]

def ins(text, style='Normal'):
    end.insert_paragraph_before(text, style=style)

ins('第三十九章　图 13-23 物理错误修复与重绘回退机制根治（2026-08-24 完成）', 'Heading 1')

ins('39.1　导火索：图 13-23 的致命拓扑错误', 'Heading 2')
ins('用户指出图 13-23（由 4 个等温过程和 4 个绝热过程组成的可逆循环）物理上有问题。'
    '核查确认：站内图为 tex 重绘，把循环画成星形折线——其中 BC 段（绝热过程）'
    '压强与体积同时增大，违背 pV^γ=const 绝热线在 p-V 图上必须单调递减的基本事实；'
    '且 C′、G′ 绝热延长线与 Q₁′/Q₁″/Q₄′/Q₄″ 标注全部错位。'
    '已按教材原文（AB/CD/EF/GH 等温、BC/DE/FG/HA 绝热、BG′ 与 C′F 延长线分割出'
    '三个子卡诺循环）换回 archive 教材原图扫描件。')

ins('39.2　重大机制发现：生成器 copy2 静默回退', 'Heading 2')
ins('第三十八章遗留之谜——ch11/12/13 的 in-place 重绘为何消失——本章破获：'
    '三个章生成器（md2blocks.py、md2blocks_ch11.py、md2blocks_ch12.py）每次运行都用 '
    'shutil.copy2 从 OCR 源目录重新拷贝插图，而 copy2 保留源文件 mtime，'
    '被回退的文件时间戳仍是 8 月 3 日，任何基于时间的排查都会被误导。'
    '根治方案：三章生成器新增 FIG_SRC_REDRAW 字典，26 张重绘/补边图全部改为'
    '独立文件名（fig*_redraw.png、fig*_padded.png）引用，更名映射存 '
    'data/redraw-rename-map.json；此后任意次重新生成都不会再覆盖重绘成果。')

ins('39.3　ch13 剩余 tex 图清仓对比', 'Heading 2')
ins('对 ch13 仅剩的 9 张 tex 渲染图逐张与 archive 原图对比：换回 6 张'
    '（13-2(a)、13-3(a)、13-3(b)、13-17(b)、13-22、13-28，全部为更清晰的中文教材扫描件）；'
    '保留 tex 3 张并在台账注明原因——13-1 的 archive 槽位扫描件实为 13-2(a) 内容'
    '（砂堆活塞），13-20(b)/13-21(b) 的两张 archive 扫描件互相交叉'
    '（热机/制冷机方向对调），这三处 tex 重绘内容反而正确。'
    '重要新认知：archive 扫描件自身也会交叉归位，「换回 archive」前必须'
    '先确认扫描件内容与图号匹配，不能无脑换。')

ins('39.4　收尾状态', 'Heading 2')
ins('md2blocks.py 新增 FIG_SRC_REPLACE 7 条（13-23 及 6 张清仓换回）；'
    '三章重新生成后台账逐一同步（7 换回、3 保留注记、removed 区登记弃用件）；'
    'node tools/check.js 全绿：ch11 54/54、ch12 54/54、ch13 52/52。'
    '至此 ch13 插图全部达到「archive 原图或经目检的程序重绘件」标准，'
    'ch11/ch12 的同类 tex 图清仓可作为下一轮专项。')

doc.save(PATH)
print('规划书已追加第三十九章')
