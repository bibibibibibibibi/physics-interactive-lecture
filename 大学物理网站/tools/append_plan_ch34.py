# -*- coding: utf-8 -*-
"""规划书回写（2026-08-23，第二轮优化 3+1 完成后）：
文末新增第三十四章 第二轮优化：图件复检与全站巡检。"""
from docx import Document

PATH = '/Users/xm/Desktop/大学物理网站/大学物理网站建设规划书.docx'
doc = Document(PATH)
end = [p for p in doc.paragraphs if p.text.strip().startswith('— 规划书结束')][0]

def ins(text, style='Normal'):
    end.insert_paragraph_before(text, style=style)

ins('第三十四章　第二轮优化：图件复检与全站巡检（2026-08-23 完成）', 'Heading 1')

ins('34.1　范围与方法', 'Heading 2')
ins('第一轮 15 章全部建成后，用户批准执行「3+1」第二轮优化：3＝浏览器自动巡检全部页面，'
    '1＝保留图件批量复检，合并产出问题清单。两条线均已闭环。')

ins('34.2　图件批量复检：像素预筛＋读图复核', 'Heading 2')
ins('工具：tools/prescreen_figures.py 对台账登记的 515 张图做像素级预筛'
    '（空白率／四边出血／碎片尺寸／缺失），报告存 data/prescreen-report.json。'
    '17 张嫌疑全部读图复核：12 张误报（深色照片满幅出血属正常；自建 SVG 矢量图 PIL 不可读），'
    '5 处真问题全部修复——① ch15 库珀对条图错锚进图 15-70 迈斯纳效应组图，已归位 BCS 段、'
    '组图重编号；② ch04 图 4-41(b) fixed 版重绘丢失流线（正文明确引用），已程序化补绘'
    ' fig4_41b_redraw.png；③ ch07 图 7-6 仅 136×91 过小，已重绘放大版；'
    '④ ch11 图 11-52(d) 画布 98% 空白，已就地裁边；⑤ 台账四本同步（src/verdict/removed 区）'
    '并重新生成对应 JSON。教训沉淀：fixed 版的重绘本身可能丢内容，正文引用句是核对清单；'
    '预筛需区分「满幅深色照片」与「图表被裁切」。')

ins('34.3　浏览器自动巡检：Playwright 无头内核', 'Heading 2')
ins('环境：本机无 Chrome 系浏览器、WebBridge 扩展未连接、in-app browser 控制不可用，'
    '改为工作区安装 playwright＋国内镜像下载 chromium-headless-shell'
    '（直连 CDN 超时，PLAYWRIGHT_DOWNLOAD_HOST=https://cdn.npmmirror.com/binaries/playwright 可用）。'
    '脚本 tools/browser_audit.js／browser_audit2.js，报告与截图存 data/browser-audit/。'
    '关键坑：全站图片与视频 iframe 均为懒加载，巡检必须先全程滚动＋强制 eager＋等 networkidle，'
    '否则把未入视口的图误报为坏图（ch15 一度误报 99/103）。', 'Normal')
ins('巡检结论（15 章＋首页，桌面 1440px＋移动 390px 抽查）：真实坏图 0、失败请求 0、'
    '本站 JS 错误 0；console 唯一错误来自 B 站播放器指纹 SDK（跨域噪音，与本站无关，'
    '以后巡检直接过滤）；视频 iframe 全部真实加载；canvas 仿真动画全部在动（双截图像素对比）；'
    '目录 scroll-spy 高亮正确；移动端无横向溢出。巡检后 check:all 十五章全绿'
    '（52/52×8、51/51×5、54/54×2），与基线一致。')

ins('34.4　问题清单汇总', 'Heading 2')
ins('已修复（本轮闭环）：图件复检 5 处（见 34.2）。浏览器巡检未发现新的功能性问题。'
    '待人工观感确认项：无新增（预筛误报的 12 张深色照片已逐张读图确认正常）。'
    '后续建议项：AI 链路 DeepSeek 真实联调（Key 已配置，尚未在真实页面全流程验证讨论、'
    '展开讲解、AI 批改三条链路）；B 站播放器指纹 SDK 报错为第三方噪音，无需处理。')

doc.save(PATH)
print('规划书已追加第三十四章')
