# -*- coding: utf-8 -*-
"""规划书回写（2026-08-24，OCR 插图物理正确性逐张目检完成后）：
文末新增第三十七章 插图目检与 tex 臆造图大清查。
（第三十六章为此前第二轮收官小结，本章承接其 36.3 留下的最后一项。）"""
from docx import Document

PATH = '/Users/xm/Desktop/大学物理网站/大学物理网站建设规划书.docx'
doc = Document(PATH)
end = [p for p in doc.paragraphs if p.text.strip().startswith('— 规划书结束')][0]

def ins(text, style='Normal'):
    end.insert_paragraph_before(text, style=style)

ins('第三十七章　OCR 插图物理正确性逐张目检（2026-08-24 完成）', 'Heading 1')

ins('37.1　背景与方法', 'Heading 2')
ins('第二轮巡检（第三十四章）已核对图号归属与题注，但「图的内容本身物理上对不对」'
    '仍依赖早先的分章目检。本章对台账 verdict=pass 的 329 张 OCR 原图做内容级复核：'
    '按空白率与色彩数筛出图表/线图 209 张（data/figure-content-review-subset.json），'
    '逐张目检坐标轴、箭头方向、曲线形态与题注一致性，结论逐章存 '
    'data/figure-content-review.json。关键识别手段：'
    '大学物理课本ocr工程/volX/figures_src/ 下存在同名 .tex 即说明站内该图是 fixed 版 '
    'tex 重绘而非扫描原图，一律视为存疑，必须调 archive 原图对比。')

ins('37.2　重大发现：tex 重绘的家族性造假', 'Heading 2')
ins('① 臆造内容：ch04 流体组图以圆圈+波浪线冒充圆柱绕流/喷雾器；ch07 图 7-8(a)(b) '
    '以十字电路冒充极板-电源图；ch15 图 15-70 之二~四混入 B-T 相图、持续电流、混合态等'
    '教材根本没有的内容。② 物理错误：ch07 图 7-10(b) 旧件洛伦兹力 F⊥ 与 B 同向。'
    '③ 要素丢失：ch08 图 8-1 绕组丢失且电流计/电源左右颠倒；ch09 图 9-1 丢 x 轴、'
    '9-3 角度标注自相矛盾；ch03 图 3-10(b) 丢 Fcosθ/ds 且下标裁切。'
    '④ 错判归位：ch15 hash de6d958f 真身是图 15-70(a) T>Tc 迈斯纳图，'
    '此前被误判为库珀对补绘图归位 BCS 段，本轮已正本清源——'
    '一切归位/存废判断均以 archive 原图为准。')

ins('37.3　处置结果（209 张目检，113 张处置）', 'Heading 2')
ins('换回 archive 教材原图 103 张：ch03×1、ch04×9、ch07×7、ch08×1、ch09×6、ch10×2、'
    'ch11×27、ch12×12、ch13×3、ch14×3、ch15×54；补绘 1 张（ch15 图 15-70(b) T<Tc '
    '迈斯纳排斥，原图扫描失败，按教材描述与同组 (a) 图同风格补绘）；'
    '保留并经物理核验 3 张（ch15 图 15-13 康普顿碰撞/动量三角/入射谱线，'
    'archive 原图为扫描失败空白件不可用）；撤下臆造 8 张（ch15 图 15-70 之二~四、'
    '15-86 之一~四、伪归位库珀对）。ch01/02/05/06 共 45 张全部原图通过，零改动。'
    '各章生成器按各自机制打补丁（FIG_REPLACE 或新增 FIG_SRC_REPLACE），'
    '台账逐一同步（src/verdict/note＋removed 区登记弃用件），'
    '15 章 check 全绿后 npm run check:all 全量复验通过。')

ins('37.4　沉淀规则（后续章节与年检适用）', 'Heading 2')
ins('一、figures_src 里有 .tex 的图一律先当嫌疑犯；二、同一张图在 FIG_REPLACE/'
    'POST_TEXT_AFTER 可能出现多次，dict 后写键覆盖先写键，改前先 grep 全引用点；'
    '三、撤换图的 64 位哈希必须从 JSON 积木取全，不得凭截断前缀手写；'
    '四、archive 原图 = 内容基准，tex 图内容不得作为归位/存废依据；'
    '五、改动后必须重新生成＋台账同步＋check 全绿，缺一不可。')

doc.save(PATH)
print('规划书已追加第三十七章')
