# -*- coding: utf-8 -*-
"""向《大学物理网站建设规划书.docx》追加「第十五章 配套视频资源」。
在「— 规划书结束 —」标记段之前插入，保持原包其余内容不动（python-docx 原地编辑）。"""
from docx import Document

PATH = '/Users/xm/Desktop/大学物理网站/大学物理网站建设规划书.docx'
doc = Document(PATH)

marker = None
for p in doc.paragraphs:
    if p.text.strip().startswith('— 规划书结束'):
        marker = p
        break
assert marker is not None, '未找到「— 规划书结束 —」标记段'

def ins(text, style=None):
    if style:
        return marker.insert_paragraph_before(text, style=style)
    return marker.insert_paragraph_before(text)

ins('')
ins('第十五章　配套视频资源（2026-08-20 已确认接入）', style='Heading 1')

ins('15.1　资源确认结论', style='Heading 2')
ins('经与项目方确认：配套课程视频采用 B 站合集《【大学物理】东北大学 马文蔚（高清版）》，'
    'BV 号 BV1eK4y1E7Cb，全 89 集，为东北大学《大学物理》MOOC 课堂录播的搬运合集，'
    '全程按马文蔚《物理学》讲授，章节结构与教材一一对应。')
ins('分 P 编号映射已验证：合集页选集共 89 条，第 13 章各讲为 p=71～76，'
    '并以 ?p=71 页面标题「13.1热力学第一定律」实际核对无误。')
ins('项目方决定：不嵌入任何其他 UP 主的补充视频，保持页面资源单一、可控。')

ins('15.2　第 13 章视频分 P 对照表', style='Heading 2')

rows = [
    ('分 P', '视频标题', '时长', '对应教材小节', '所属课次'),
    ('p=71', '13.1 热力学第一定律', '28:14', '13-1 准静态过程·功·热量；13-2 内能与热一律', '第 1 次课'),
    ('p=72', '13.2 热力学第一定律在等值过程中的应用', '21:15', '13-3 等体·等压·等温过程', '第 1 次课'),
    ('p=73', '13.3 绝热过程', '31:47', '13-4 绝热过程', '第 2 次课'),
    ('p=74', '13.4 循环过程', '48:54', '13-5 循环过程与卡诺循环', '第 2 次课'),
    ('p=75', '13.5 热力学第二定律', '20:02', '13-6 热力学第二定律；13-7 可逆与不可逆', '第 3 次课'),
    ('p=76', '13.6 克劳修斯熵和玻尔兹曼熵', '45:08', '13-8 熵；13-9 熵增加原理与统计意义', '第 3 次课'),
]
tbl = doc.add_table(rows=len(rows), cols=5)
try:
    tbl.style = 'Table Grid'
except Exception:
    pass
for i, row in enumerate(rows):
    for j, val in enumerate(row):
        tbl.cell(i, j).text = val
# 表格移动（插到标记段之前；add_table 默认落在文末）
marker._p.addprevious(tbl._tbl)

ins('15.3　嵌入方式', style='Heading 2')
ins('每讲以「📺 视频学习」卡片嵌入对应小节末尾：B 站 iframe 播放器（player.bilibili.com，'
    'bvid + page 指定分 P），进视口懒加载，加载失败自动降级提示；卡片说明注明课程来源、'
    '对应教材小节、时长，并附「在 B 站打开本讲」原链作为嵌入失效时的兜底。')
ins('实现位置：tools/md2blocks.py 的 video_block()（BVID_MWW 常量 + INSERTS/TAIL_MEDIA 挂载点），'
    '重新生成 data/chapters/ch13.json 即生效；npm run check 含 3 项配套视频断言'
    '（6 讲 BVID 与分 P 顺序、原链兜底、无占位音频），当前 45/45 通过。')

ins('15.4　失效预案与其他章推广', style='Heading 2')
ins('搬运合集存在被下架的风险。备用镜像：BV1pB4y1c7Ev'
    '《【大学物理】东北大学 马文蔚版｜精讲视频｜高清合集》（同一门课的另一搬运合集）。'
    '若主合集失效，替换 md2blocks.py 中的 BVID_MWW 常量，并用 ?p=N 页面标题复核分 P 顺序后重新生成即可。')
ins('其他章节推广时沿用同一合集，分 P 范围（按选集顺序推定，接入时需逐章用 ?p=N 标题复核）：'
    '绪论 p=1；力学（1-4 章）p=2～18；电磁学（5-8 章）p=19～42；振动与波（9-10 章）p=43～52；'
    '波动光学（11 章）p=53～64；热学（12-13 章）p=65～76；近代物理（14-15 章）p=77～89。')
ins('')

doc.save(PATH)
print('已追加第十五章，保存：', PATH)
