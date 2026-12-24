# 课本插图 LaTeX 源码

从[135 节插图复核记录](review.md)可进入教材和当前使用的每幅插图。旧的扫描与描摹清单保留来源记录。核对现行版本时按复核表中的链接查找，以免把旧图当成在用图。检查图位、文件摘要和部分定量曲线可运行 `node --test interactive-lecture/scripts/textbook-figures.test.mjs`。

每幅图是一个独立的 LaTeX 文档。装置、受力图和能级图用 TikZ 描述几何、符号和方向。共振、等温与绝热压缩、斯托克斯阻力等曲线由 PGFPlots 采样物理公式。示意图的长度、能级间距或投影角度没有刻度时，只表达相对关系。

课本重绘图源按章放在 `chNN/`，题库重绘图源放在 `exercises/`，共用 `figure-style.tex`。两类 SVG 分别输出到 `interactive-lecture/public/learn/assets/images/chNN/` 和 `interactive-lecture/server/exercise-media/`，与对应 `.tex` 同名。需要调整参数、文字或线型时，编辑 `.tex` 并重新导出。

## 编译

习题的解题图文件名以 `-solution` 结尾。将编译后的文件登记到题库的 `solutionFigure` 字段，配上能单独读懂的中文说明。解题图只在教师预览和学生提交后的解析中显示。请勿把它并入题面配图或放到公开静态目录。

使用包含 XeLaTeX、dvisvgm、standalone、TikZ、PGFPlots、xeCJK、Fandol 和 TeX Gyre 字体的 TeX 发行版。进入项目根目录后可以导出全部图或指定图。

```sh
node interactive-lecture/scripts/build-textbook-figures.mjs
node interactive-lecture/scripts/build-textbook-figures.mjs ch15/helium-neon-transfer
node interactive-lecture/scripts/build-textbook-figures.mjs exercises/ch01-21-1
node interactive-lecture/scripts/build-textbook-figures.mjs --check
```

导出脚本使用 XeLaTeX 的 XDV 输出和 PGF 的 dvisvgm 驱动，图线和字形都写成矢量路径。编译日志和中间文件在 `work/textbook-figures/`。`--check` 重新编译并比较现有 SVG，适合在提交前确认源码和图像一致。常规网站构建使用已经导出的 SVG。

## 扫描线图矢量化

已复核的扫描线图可以从保存的裁图重新生成 TikZ/PGF 路径和 SVG。[生成清单](scan-traces.json)记录每张图的裁图、描摹参数和网站资产路径。路径描摹保留扫描中的线条和字形位置，适用于按图阅读和放大。独立重绘的图在章节目录和 `exercises/` 下提供可直接编辑的几何、标签及公式。[保留位图清单](scan-retained.json)记录需要保留连续灰度、测量纹理或实物细节的图。

在项目根目录使用已安装 Pillow 和 NumPy 的 Python 环境。脚本调用 XeLaTeX 和 dvisvgm，在 `tex/` 下生成独立 LaTeX 文档，在 `svg/` 下生成无栅格嵌入的插图。题库通过原题图地址返回对应的 SVG，教师题库和已发布作业各自使用现有的访问规则。

```sh
.venv/bin/python interactive-lecture/scripts/vectorize-scanned-figures.py \
  --manifest docs/textbook-figures/scan-traces.json --out work/textbook-figures/scans --workers 4
```

## 图源索引

| 章节 | 源码与内容 |
| --- | --- |
| 第 1–4 章 | [位矢、速度和自然基底](ch01/)、[张力、阻力和惯性力](ch02/)、[功和动量](ch03/)、[转动、引力和流体](ch04/)。 |
| 第 5–8 章 | [电场与电通量](ch05/)、[极化、电容与 RC 电路](ch06/)、[安培环路和安培力](ch07/)、[感应与 RL 电路](ch08/)。 |
| 第 9–11 章 | [旋转矢量、相图和电磁振荡](ch09/)、[行波、驻波和电磁波](ch10/)、[干涉、衍射与偏振](ch11/)。 |
| 第 12–14 章 | [理想气体、分子碰撞与输运](ch12/)、[热力学路径、热容与对流](ch13/)、[同时性、速度与引力红移](ch14/)。 |
| 第 15 章 | [散射、能级、激光器、半导体与显微探针](ch15/)。 |
