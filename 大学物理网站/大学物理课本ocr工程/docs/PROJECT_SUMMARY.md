# 大学物理课本 OCR 工程 — 项目总结

## 项目概述

将《物理学（第五版）》上下册（共8章）从扫描版 PDF 经由 OCR、修正、插图矢量化，最终生成可印刷的 LaTeX PDF。

**规模**：8章 × ~40–60页/章，最终 PDF 353页，含313张插图（其中237张矢量重绘）。

---

## 项目阶段

### 阶段一：PDF 解密与 OCR

- **输入**：加密扫描版 PDF（上下册）
- **解密**：`scripts/decrypt_pdf.py` → `pdf/` 目录
- **OCR引擎**：MinerU / Qwen-VL
- **批次处理**：`scripts/batch_mineru.ps1`, `scripts/batch_qwen.py`
- **合并**：`scripts/merge_batches.py`, `scripts/merge_chapters.py`
- **输出**：`chapters/XX_第X章_XXX.md`（原始 OCR markdown）

### 阶段二：OCR 文本修正

- **问题**：OCR 产生大量错误：`\pmb`、`\mathpmb`、空格数字（`1 0 ^ { - 1 9 }`）、乱码数组等
- **方法论**：见 `OCR_FIX_METHODOLOGY.md` 和 `.claude/skills/ocr-physics-fix/`
- **修复流程**：
  1. `grep` 定位所有 OCR 垃圾模式
  2. Python 脚本批量替换（`scripts/clean_formulas.py` 系列）
  3. 手动逐段比对原文修正
- **输出**：`chapters/XX_第X章_XXX_fixed.md`
- **黄金标准参考**：ch01–ch03

### 阶段三：Markdown → LaTeX 转换

- **转换脚本**：`scripts/md2tex.py`（单章），`scripts/batch_convert.py`（全量）
- **关键转换**：
  - `![](images/xxx.jpg)` → `\includegraphics{images/xxx.jpg}`
  - `$$...$$` → `\begin{equation*}...\end{equation*}`
  - 表格、章节标题、中文排版
- **主文档**：`tex_output/physics_vol1.tex`，用 `\include` 聚合8章
- **编译**：XeLaTeX × 2（`xelatex physics_vol1.tex`）
- **常见错误**：`$` 未闭合导致编译失败 → `grep` 逐行扫描奇偶 `$` 数

### 阶段四：插图矢量化

#### 4.1 图片分类

从8章 md 中提取出313张图片引用，逐张目测分为三类：

| 分类 | 数量 | 说明 |
|------|------|------|
| V（矢量化） | 237 | 线稿图，TikZ 重绘 |
| M（待定） | 25 | 3D阴影/人物/复杂装置 |
| S（跳过） | 51 | 照片/公式截图/文字截图 |

> 原含12张二维码图片（S类），已删除。

#### 4.2 矢量化工作流

每张 V 类图的标准流程：

```
1. 查看原 JPG + md 上下文，理解物理内容
2. 编写 standalone TikZ 源文件 → figures_src/pages_XXX_XXX_<hash>.tex
3. xelatex 编译 → 目视检查 PDF → 不满意则迭代
4. 满意后拷贝 PDF 到 chapters/figures/ 和 tex_output/figures/
5. Python 脚本批量更新 md 引用: images/xxx.jpg → figures/xxx.pdf
6. 同步更新 tex_output/ 中 tex 文件的引用
7. 翻转 IMAGES_REDRAW_PLAN.md 状态标记
```

#### 4.3 技术要点

- **TikZ standalone**：`\documentclass[border=5pt]{standalone}` + `\usepackage{tikz}`
- **PDF 输出**：矢量图，可无损缩放
- **文件命名**：与原 JPG 同哈希名，仅扩展名 `.jpg` → `.pdf`
- **宽度调整**：`\includegraphics[width=0.5\textwidth]{...}`（书中插图标准大小）
- **批次操作**：Python 脚本遍历计划表，按哈希前缀匹配，批量更新

#### 4.4 常见 TikZ 错误

| 错误 | 原因 | 修复 |
|------|------|------|
| No pages of output | 嵌套 `\foreach` 变量作用域错误 | 外层 `\y`，内层 `\x`，坐标用 `{...}` 包裹 |
| pattern 未定义 | 缺少 `\usetikzlibrary{patterns}` | 添加 patterns 库 |
| 图片编译通过但内容错 | 坐标表达式未正确解析 | 坐标变量用 `{...}` 包裹 |

#### 4.5 分章统计

| 章节 | V图数 | 说明 |
|------|-------|------|
| ch01 质点运动学 | 31 | 基础运动学图 |
| ch02 牛顿运动定律 | 25 | 力学图 |
| ch03 动量守恒/能量守恒 | 18 | 碰撞/势能图 |
| ch04 刚体转动/流体 | 43 | 转动/流体图 |
| ch05 静电场 | 53 | 电场线/等势面（最多） |
| ch06 静电场导体/电介质 | 49 | 电路/电场复杂图 |
| ch07 恒定磁场 | 13 | 电流/磁场交互 |
| ch08 电磁感应 | 4 | 电磁感应（最少） |

---

## 目录结构

```
大学物理课本ocr工程/
├── chapters/                    # Markdown 章节
│   ├── XX_第X章_XXX.md          #   OCR 原始文件
│   ├── XX_第X章_XXX_fixed.md    #   修正后文件（权威源）
│   ├── images/                  #   原始 JPG 插图（1908张，保留不动）
│   └── figures/                 #   矢量 PDF 插图（241张）
├── tex_output/                  # LaTeX 输出
│   ├── physics_vol1.tex          #   主文档（\include 各章）
│   ├── 0X_第X章_XXX.tex         #   各章 tex（被 include）
│   ├── ch0X_中文名.tex          #   独立可编译单章 tex
│   ├── ch0X_中文名.pdf          #   独立单章 PDF
│   └── figures/                 #   矢量 PDF 副本（241张）
├── figures_src/                 # TikZ 源文件（942个 .tex）
├── scripts/                     # 工具脚本
│   ├── batch_convert.py          #   md → tex 批量转换
│   ├── md2tex.py                 #   单章 md → tex
│   ├── clean_formulas.py         #   公式清理
│   ├── merge_chapters.py         #   章节合并
│   └── ...
├── IMAGES_REDRAW_PLAN.md        # 插图矢量化计划与追踪表
├── OCR_FIX_METHODOLOGY.md       # OCR 修正方法论
└── PROJECT_SUMMARY.md           # 本文件
```

---

## 关键工作流速查

### 修改单章内容后重编译

```bash
cd tex_output
# 编辑 0X_第X章_XXX.tex，然后：
xelatex ch0X_中文名.tex      # 只编译该章
# 或：
xelatex physics_vol1.tex     # 编译全书
```

### 修改单张插图后更新

```bash
cd figures_src
# 编辑 pages_XXX_XXX_<hash>.tex
xelatex pages_XXX_XXX_<hash>.tex
cp pages_XXX_XXX_<hash>.pdf ../chapters/figures/
cp pages_XXX_XXX_<hash>.pdf ../tex_output/figures/
```

### 批量查询

```bash
# 查找某章所有 V 类图
grep "ch0X" IMAGES_REDRAW_PLAN.md | grep "\[~\]"

# 查找 md 中仍引用 images/ 的 V 类图
grep -c "images/" chapters/0X_*_fixed.md

# 统计 figures/ 目录
ls chapters/figures/ | wc -l
```

---

## 当前状态

- **插图矢量化**：237张 V 类图全部完成，状态 `[~]`（草稿待核查）
- **25张 M 类图**：待后续决定（3D阴影/人物/复杂装置）
- **51张 S 类图**：永久跳过（照片/公式截图/文字截图）
- **LaTeX 文档**：全书和各章均可独立编译
- **待做**：237张 V 图逐张核查（对比原图，修正错误）→ 详见 `IMAGES_REDRAW_PLAN.md` 末尾审查计划

---

## 给下次类似项目的建议

1. **先建分类表再动手**：花时间逐张目测分类（V/M/S）能防止返工，比边做边分类效率高
2. **用 standalone 类**：TikZ 插图用 `standalone` 文档类，编译出的 PDF 可直接 `\includegraphics`
3. **哈希命名不重名**：跨章图片用哈希前缀唯一标识，避免文件名冲突
4. **Python 批量 > 手动逐个**：更新引用、翻转状态标记等操作写 Python 脚本，一次性处理
5. **计划表是唯一真相源**：`IMAGES_REDRAW_PLAN.md` 同时追踪分类、状态、所属章节，所有批量脚本以此为输入
6. **12张二维码直接跳过**：课本中的二维码对印刷无意义，OCR 阶段就可排除
7. **M 类图（3D/人物/手部照片）延迟决策**：这些图难以矢量化，建议留到最后统一判断
8. **两次 XeLaTeX 编译**：交叉引用和目录需要两次编译才能正确解析
9. **`width=0.5\textwidth`** 是中文教材插图的中等合理尺寸
10. **TikZ 嵌套循环**注意变量作用域——外层循环变量必须在外层 `\foreach` 定义
