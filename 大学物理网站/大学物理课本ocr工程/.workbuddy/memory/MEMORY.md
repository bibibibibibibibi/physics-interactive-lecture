# 项目长期记忆

## 图片引用双轨设计（重要约定）
- **md（`chapters/*_fixed.md`）引用 `figures/xxx.png`**：因为 markdown 预览应用不显示 pdf，矢量图由 TikZ 编译得到 pdf 后转成 png 供 md 预览。
- **tex（`tex_output/*.tex`）引用 `figures/xxx.pdf`**：编译用矢量 pdf。
- 因此 md=png、tex=pdf 是**设计如此**，不是不一致。两边通过 `md2tex.py` 的图片映射（png→pdf）保持同步。改 md 后必须用转换器重生 tex，不能手动改 tex 引用。
- 原扫描图（非矢量）保留为 `images/xxx.jpg`，md 与 tex 都引用 jpg。

## TeX 环境（macOS 本机）
- BasicTeX (texlive 2026basic) 装于 `/usr/local/texlive/2026basic/bin/universal-darwin`。
- 触发 xelatex 前需 `eval "$(/usr/libexec/path_helper)"`。
- ctex 用清华 tuna 镜像安装（`--repository https://mirrors.tuna.tsinghua.edu.cn/CTAN/systems/texlive/tlnet`），华中科大镜像 checksum 会失败。

## 全书审查状态
- 审查任务清单：扫描(完成) + 第1~8章(各一任务) + 附录99。第1、2、3章已完成；第4、5、6章已完成；第7/8章回填已完成(✅)；附录99 句号规范化自动跳过(全在公式内)。**半角句号规范化(#21)全部 9 章已闭环✅**。**上册缺图回填已闭环✅（2026-08-01 晚）**。
- **第1章**已修复 β角不自洽(L530)：公式从 `arctan(a_n/a_t)` 改回 OCR 原书 `arctan(a_t/a_n)=12.4°`，措辞改为"a 与 a_n"（三处物理一致）；**图1-10 已回填**(✅)：从 pages_0_50 OCR 源 `114c7e14...jpg` 生成 png+pdf，插入 md，编译 PDF=35p；**图1-21/1-22 已回填**(✅)：图1-21(`90207eb4…`)、图1-22(共用同一速度三角形扫描)。注意 90207eb4 实际内容是图1-22 的图，当前放在 图1-21 下属预存错位。
- **第2章**全部待确认项已闭环(✅)：图2-4 缺失→回填 3 子图(a/b/c) `pages_50_100_{ddefce2499/1f0c3d46/3244a4a08}`；公式(6)符号修正为 $e^{-\mu\theta}$（OCR 原文确认负指数，积分式同步加 `-`）；「文档：牛顿/开普勒」侧栏残渣(L8/L134) 已删除。`\tag{即}`(L278) 已在前序修复。
- **第3章**已修复 `\tag{而}`(L802)。**缺图已回填(✅)**：用户决策"回填原始OCR扫描图"；缺失17张(3-3/4/8/12/20~32)已从 `images_deleted_backup/images/` 用 Pillow 生成 `chapters/figures/<hash>.png`+`.pdf` 并同步 `tex_output/figures/`，插入 `_fixed.md` 后 xelatex 编译58页PDF通过。回填方法：`scripts/map_ch3_figures.py`(邻近映射题注→hash) + `analyze_ch3_missing.py`(比对正文引用与`![]()`) + `backfill_ch3_figures.py`(插入)。注意 `pages_50_100` L1942/L1945 是"宇宙速度"小节插图(牛顿《原理》/神舟)，非图3-22/3-23。
- **第4/5/6章缺图回填（已闭环✅ 2026-08-01 晚）**：两轮回填共补入 13 张图（第一轮 11 张 + 第二轮 2 张遗漏）：
  - 第一轮 `backfill_vol1_missing_v2.py`（先删后插幂等模式）：ch01 图1-21、ch02 图2-9、ch04 图4-6/11/17/23/27/40/45、ch05 图5-4/5-14
  - 第二轮（旧 locator 近邻启发式误判修复）：图1-22（与图1-21 共用速度三角形扫描 90207eb4）、图4-26（与图4-27 共用杆虫转动扫描 1d002eae）
  - **确认不可恢复 4 张**（OCR 源无 caption）：图4-18、图4-19、图4-30、图6-16
  - regen_single 01/02/04/05 + xelatex 编译：全部 EXIT=0, figure-not-found=0, err=0
  - 最终 verify 全 9 章：仅剩上述 4 张不可恢复，其余 7 章 + 附录 = 0 缺图
  - 新工具：`locate_specific_figs.py`（精确 caption 匹配定位，替代旧近邻启发式）
  - 注意：图1-21 当前图像(90207eb4)实际是图1-22 的速度三角形，属预存错位，待后续修正
- **下册 vol2：准确勘察（2026-08-01）**：`vol2/chapters_vol2/` 有 8 章 `_fixed.md`(00前言/09–15章)，全部 CRLF。图片范式与 vol1 根本不同——`_fixed.md` 直接引用 `../images_vol2/pages_<range>_<hash>.jpg`（原始 OCR 扫描 jpg），`chapters_vol2/figures/` 为空，`vol2/images_vol2/` 有 421 个 jpg（路径相对解析正常）。图引用总数 **1549 = 403 保留插图 + 1146 待删除(公式图/空白图)**（`triage_report.txt` 分类）——下册 `_fixed.md` 仍处 vol1 早期态（公式未转 LaTeX）。md2tex 对 jpg 原样传 `\includegraphics`，**可不经矢量化直接编译**。工具缺口：无 `vol2/regen_single.py`、无 `tex_output/`、无 vol2 版 `verify_figures`。下册修复 = 删1146公式/空白图 + 插图策略(保留jpg or 矢量化) + 同 vol1 的 QC(半角句号/圆圈脚注/逐章公式审查) + 建 regen/verify + 编译。
- **下册 vol2 执行进度（2026-08-01 晚，已产出可编译PDF）**：
  - 阶段0：备份`/tmp/vol2_fixed_bak`(+`_bak2`)，建 `vol2/tex_output/`、`vol2/regen_single.py`、`vol2/scripts/verify_figures_vol2.py`。
  - 阶段1a：删 1146 公式/空白图引用（triage KEEP=403 全部确认存在），悬空=0 ✅。
  - 阶段1b(垃圾图清理)：triage KEEP 混入文字/公式扫描页，多特征分类器检出 **112 张 JUNK**，删 111 行（白名单 1 张真图）。
  - 阶段3a(公式定界符)：`fix_vol2_formula_delimiters.py` 整行包 `$$...$$`（纯公式行，共 1056 行）。全册 LaTeX 错误 **~1313→227（降83%）**，`Missing $`=34（全在中文+内联公式混排行，需语义修复），`\tag`错误=0。8 PDF 全有效。
  - **阶段3b（逐章公式语义审查·清零编译错误）已完成✅（2026-08-01 14:18 收尾）**：以 `count_errors_ns.py`（regen+nonstop xelatex 统计 `^!`）为裁判，定点修根腐败点——裸公式缺 `$`、空 `\mathbf{}`、`\left/\right` 失衡、`\xrightarrow`/`\overset`/`\stackrel` 单参、未定义 `\astrosun`/`\alphaO`、单井号 `#` 标题、OCR 表行被包 `$$`（`\times`/`^` 触发数学模式）。全册 8 章终态 **0 编译错误**（ch00/09/10/11/12/13/14/15 全 0），CRLF 全章 CR=LF 保全（00=150/09=1267/10=1497/11=2289/12=1003/13=1550/14=1139/15=3625）。混排行内联公式的 OCR 内容瑕疵（非阻塞编译）仍可能残留，属深度 QC 范畴。
  - **阶段2(403插图TikZ重绘)已完成✅（2026-08-02 晚收官）**：**405 个 .tex 源 = 405 个 PDF = 405 个 PNG 完全一致**（figures_src 12.6MB，figures 产物 17.3MB）。目录：`vol2/figures_src/*.tex` + `vol2/chapters_vol2/figures/*.pdf|.png`。编译脚本 `vol2/scripts/build_figures.py`（全量/单图）+ `vol2/scripts/run_missing.py`（补漏，因 cleanup 的 `os.remove` 曾被 sandbox 拦截导致脚本中断、72 产物未落盘，已加 try/except 加固）。标签纯 Latin/Greek 数学符号，中文留题注。**Task #41（双轨引用切换+全册重编译）已完成✅（2026-08-02 收官）**：`_fixed.md` 403 引用 jpg→png（护栏+hash笔误修复）、`tex_output/figures`→`chapters_vol2/figures` 符号链接单一来源、ch15 表15-7 `%` 未转义+unicode 文本模式修复、全 8 章 nonstop xelatex **0 errors**、CRLF 对齐 vol1。
  - 半角句号规范化(vol2 版)✅已完成(4006处，脚本`vol2/scripts/normalize_periods_vol2.py`，重编译全8章仍0错)。
  - **vol2 整本合并最终 PDF `book_vol2.pdf` ✅ 已完成（2026-08-02 收官）**：`vol2/scripts/build_book.py` = regen 8 章 include 版 + 生成 `book_vol2.tex`(ctexbook 主文档, `\frontmatter`目录+`\mainmatter`\include 00/09–15) + xelatex **两遍** → 整本 PDF。当前 **543 页 / 11.54MB / pypdf 校验通过 / 致命错误 0**（非致命警告 61）。要点：中文文件名 `\include` 经冒烟测试可用；`tex_output/figures`→`chapters_vol2/figures` 符号链接单一来源；`hyperref` 用 `bookmarks=false` 规避书签 outline bug。
  - **ch15 致命字体崩溃根因+修复（关键经验）**：原 book 在 ch15 末尾触发 `map_char_to_glyph`/`xdvipdfmx:fatal` → 静默截断。二分隔离定位到 ch15 md **L2371** OCR 乱码（`\mathbf` 嵌套小写希腊 `\lambda`+`\vec`，原式为 BaTiO₃ 钛酸钡）→ 已还原为 `、BaTiO$_3$`（CRLF 保持）。经验：**`\mathbf{小写希腊}`/`\mathbf{\vec{}}` 嵌套组合在 xelatex 字体映射时可能致命**，遇此类乱码必须还原或去掉 `\mathbf` 包裹。
  - 待做：① 圆圈脚注①字体回退确认(vol2)；② 18个keep未被引用图核对(潜在缺图)；③ 59 个非致命警告清零（overfull hbox + `\textcircled` math mode）；④ 混排行内联公式深度 QC。
  - **vol2 表格已转 LaTeX ✅（2026-08-03）**：`convert_tables.py` 转了 34 张 pipe→tabular；`fix_tabular_dollar.py` 修复了 `fix_vol2_formula_delimiters.py` 遗留的 **30 个 tabular 块内 `$$` 污染**（$$ 跨 & 包裹导致 256 个 ! 错误、.toc 为空、目录页空白）。修复后：0 致命错误、59 非致命警告、544 页完整内容。hyperref bookmarks 已启用（376 条书签）。
- **vol2 矢量化标准（铁律）**：vtracer 自动描摹已被否决（文字扭曲/几何碎片）。**必须遵循 vol1 标准：纯 TikZ 手工/LLM 重绘**（`figures_src/*.tex` → pdflatex → PDF+PNG）。vol1 `figures_src/` 有 236 个 TikZ（0 个 includegraphics、0 个中文），全部用 standalone/article + tikz + amsmath 编译。BasicTeX 无 standalone.cls，改用 article+geometry tight margins。编译脚本：`vol2/scripts/build_figures.py`。
- **vol1 build_figures.py 裁切铁律（2026-08-03 修复）**：PyMuPDF 的 `page.set_mediabox(bbox)` 对 xelatex 输出的 PDF 裁切后**内容渲染空白**（已验证：bbox 正确、页面尺寸正确但 nonwhite=0）。**必须用 `show_pdf_page(np.rect, doc, 0, clip=bbox)` 在新页 clip 重绘**，保留矢量质量且紧致裁切。此为 `build_figures.py` 中 `crop_to_content()` 的唯一正确实现。
- **vol2 溢出修复铁律（2026-08-03）**：vol2 的 56 张图因固定纸张尺寸(8cm×6cm)被 pdflatex 推到第 2 页且内容超出 mediabox。`show_pdf_page(doc.rect, src, ci, clip=bbox)` 的 **clip 可超出源页 mediabox** 渲染完整矢量内容（与 set_mediabox 不同）。需加极端尺寸防护(bbox>600pt 或宽高比>8:1 → 回退源页)，防止坐标越界渐近线(如 y=200)导致数千 pt 伪图。
- **第7、8章**缺图回填已完成(✅)：脚本 `vol1/scripts/backfill_ch7ch8_execute.py`，生成 28 张图(ch7:15/ch8:13)、插入 20 图块(ch7:11 ch8:9)；题注取"最长描述子图题注去末尾(a)/(b)/(c)标记"；28 pdf 同步 `tex_output/figures/`，xelatex 双遍 0 figure-not-found，PDF 46/21 页。注意脚本曾误把 CRLF 改 LF，已用 Python 恢复 ch7/ch8 `_fixed.md` 为 CRLF。
- **回填脚本前缀一致性铁律**：`make_figures` 生成的 stem 必须等于 `insert_block` 的引用前缀（统一 `pages_{range}_{hash}`）。曾因 `make_figures` 漏 `pages_` 前缀 + 误删式"孤儿清理"导致 31 张图文件丢失。**严禁对 `chapters/figures/`、`tex_output/figures/` 做任何删除式清理**。
- **系统级(跨章)：** 圆圈脚注①(U+2460) 字体回退已修复，全部 8 章编译 Missing character=0；**半角句号规范化(#21)** 已闭环(2492 处转为全角"。"，规则见 `vol1/scripts/normalize_periods.py`，安全护栏：小数/缩写/标题序号/公式点均保留)。scan_audit 仍检测不到"正文引图但无图片"缺口，须人工比对。
- 工具：`vol1/scan_audit.py`、`vol1/regen_single.py <章号>`。

## 文件组织与归档约定（2026-08-02 整理）
- 项目根经整理：过时/重复文件全部归入 `archive/`（按类别子目录，**可还原、未删除**）。保留活跃文件不动。
- **archive/ 子类**：`book_versions/vol1|vol2`（整本合并稿 11 个，已被 `chapters/*_fixed.md` 取代）、`early_scripts/`（根散落 24 .py + merge_batches.ps1 + 根 scripts/ 16 早期管道脚本）、`latex_junk/`（`.fdb_latexmk`/`.fls`/`texput.log`/`__pycache__`）、`triage_intermediates/`（CSV/txt/json/sheets 等分类中间产物）、`old_ocr_outputs/`（output_vol1/qwen_pages/output_vol2）、`image_backups/`（vol1/vol2 `images_deleted_backup`）、`raw_scan_images/`（vol1/images 23 + vol2/images_vol2 422，均**未被 _fixed.md 引用**）、`source_pdfs/`（pdf/ 源PDF 393M）、`tmp_backups/`（/tmp/vol2_fixed_bak* 三个）。4 个规划 .md → `docs/` 保留。
- **严禁移动/删除的活跃文件**：`vol1/chapters/`(含 *_fixed.md+figures+images)、`vol1/figures_src/`、`vol1/tex_output/`、`vol1/scripts/`、`vol1/regen_single.py`、`vol1/scan_audit.py`；`vol2/chapters_vol2/`、`vol2/figures_src/`、`vol2/tex_output/`(含 `figures`→`chapters_vol2/figures` 符号链接)、`vol2/scripts/`、`vol2/regen_single.py`；**根 `md2tex.py`**（被 regen 经 ROOT 路径 import，必须留根目录）；`.workbuddy/`、`.claude/`。
- 整理前已确认引用：vol1 `_fixed.md` 仅引用 `chapters/figures`+`chapters/images`；vol2 `_fixed.md` 仅引用 `figures/`；`images_vol2` 与根 `vol1/images` 均游离。

## md/tex 同步核查（2026-08-03 重要）
- **同步定义**：`regen_single.py` 每次都从 `*_fixed.md` 现跑 `md2tex.convert_md_to_tex` 重生成 `tex_output/*.tex`，故"md 与 tex 同步"= 以当前 md 重新生成的结果与磁盘存的 tex 逐行一致（md 是单一事实源，禁止手改 tex 引用）。
- **核查方法（可复用）**：对每章 `body=convert_md_to_tex(md)` 与磁盘 `stored` 做 `rstrip('\r')` 后逐行比对；任何 `首异行` 即漂移。图片映射(png↔pdf)由 md2tex 内部处理，diff 一致即映射也对得上。
- **致命坑：`md2tex.py` 在 CRLF 源 md 下不转表格（已修✅）**。vol1 md 100% CRLF，而 `line.endswith('|')` 在行尾 `|\r` 时返回 False → Markdown 管道表不被转成 LaTeX，**重新生成会丢掉整张表**（原存 tex 是 LF 且含正确 `\begin{table}`，故表现为 md/tex 漂移）。根因修复：在 `convert_md_to_tex` 入口加 `md_text = md_text.replace('\r\n','\n').replace('\r','\n')`（统一换行符）。修复后两册重新生成校验：**vol1 9/9、vol2 10/10 全部同步，0 漂移**。
- 顺带：vol1 存 tex 为 LF、vol2 存 tex 为 CRLF（历史透传差异，无害）；修复后 vol2 regen 产物变 LF，重编 book_vol2.pdf 仍 0 致命/544 页，无退化。
