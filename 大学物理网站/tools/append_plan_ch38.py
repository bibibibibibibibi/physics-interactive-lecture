# -*- coding: utf-8 -*-
"""规划书回写（2026-08-24，重绘图专项复核完成后）：
文末新增第三十八章 重绘图专项复核与台账脱节修复。
（承接第三十七章：第三轮只核了 verdict=pass 的原图，本章核 redrawn 图。）"""
from docx import Document

PATH = '/Users/xm/Desktop/大学物理网站/大学物理网站建设规划书.docx'
doc = Document(PATH)
end = [p for p in doc.paragraphs if p.text.strip().startswith('— 规划书结束')][0]

def ins(text, style='Normal'):
    end.insert_paragraph_before(text, style=style)

ins('第三十八章　重绘图专项复核与台账脱节修复（2026-08-24 完成）', 'Heading 1')

ins('38.1　背景与发现', 'Heading 2')
ins('第三轮（第三十七章）逐张目检了台账 verdict=pass 的 OCR 原图，但对 verdict=redrawn '
    '的 117 张图默认台账记录属实。本轮对 data/redrawn-subset.json 全部 117 张重绘图做'
    '内容级复核：ch01/ch04~ch10/ch14/ch15 共 94 张以独立文件名（fig*_redraw.png）存放的'
    '重绘图逐一目检，物理全部正确；但 ch11/12/13 共 23 张台账记 redrawn、'
    '实际文件却仍是 8 月 3 日的原始缺陷图——例如 13-4(a) 末态仍误标为 I、'
    '11-22 牛顿环仍是等间距英文 tex 图、11-19 条纹间距公式仍混用局部厚度 d 与端厚 D。'
    '根因：这三章的重绘采用 in-place 覆盖同名 hash PNG，后续恢复原图的流程把覆盖静默回退'
    '（或脚本未真正执行），台账却沿用 redrawn 结论，自检无法拦截此类「台账与文件脱节」。')

ins('38.2　处置过程', 'Heading 2')
ins('① 备份现行三份台账与 26 个目标文件（data/redraw-backup-20260824/）；'
    '② 旧脚本 fix_figs_ch11.py / fix_figs_ch1213.py 的末尾会整写台账，'
    '直接运行将冲掉第三轮新增的 removed 区与换回记录，故剥离其台账覆写段、'
    '仅执行绘图段，补齐 23 张重绘与 3 张补边（图 13-8/13-25/13-30）；'
    '③ 新图逐张目检，发现图 13-15(b) 重绘脚本把压缩过程箭头画反（指向膨胀侧），'
    '修正源码后重绘，台账 note 补注；'
    '④ 触边自检：23 张新图全部通过；另有 17 张 archive 扫描件触发阈值，'
    '抽查确认是扫描件固有贴边、内容完整，不改 authoritative 扫描件；'
    '⑤ node tools/check.js 三章全绿（54/54、54/54、52/52），'
    '结论存 data/figure-content-review.json 的 _redrawn_round 键。')

ins('38.3　两轮插图复核总收官', 'Heading 2')
ins('第三轮（209 张 pass 原图目检，换回 103、补绘 1、保留 3、撤下 8）与第四轮'
    '（117 张 redrawn 图复核，补齐 23、修方向 1）合并后，全站 15 章插图完成'
    '「原图内容目检＋重绘图文件核验」双覆盖：每一张图要么以 archive 教材原图为准、'
    '要么是经目检的程序重绘件，台账 verdict 与文件实际内容一致。'
    '遗留可选项：17 张 archive 扫描件贴边属固有特性，如后续有高清重扫可整体替换。')

ins('38.4　新增铁规', 'Heading 2')
ins('一、重绘产物优先用独立新文件名并改 src，禁止 in-place 覆盖同名文件——'
    '覆盖式重绘会被任何「恢复原图」流程静默回退；'
    '二、台账 verdict=redrawn 必须有文件证据：复核先查文件 mtime 与内容，'
    'mtime 早于重绘脚本日期即判脱节；'
    '三、两轮图检合并为年检流程：pass 原图抽样＋redrawn 全量核文件。')

doc.save(PATH)
print('规划书已追加第三十八章')
