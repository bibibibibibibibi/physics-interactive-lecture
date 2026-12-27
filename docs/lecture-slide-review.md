# 大学物理幻灯片逐页审阅记录

> 本页保留 2026-12-22 版的画面与操作记录。现行 128 讲的授课顺序、图示、快捷键和逐讲检查结果见[授课幻灯片与逐讲检查记录](teaching-slides.md)。下文的本机链接会打开现行课件，相同页码下的内容可能已有变化。

按[逐讲备课索引](lecture-guide.md)的顺序，收录 128 讲、1,545 页。表格第一列是全课程连续页码，第二列是讲内页码。点击讲内页码可在本机 8787 端口打开该页。讲次沿用放映页的编号，合讲的内容按课堂次序查找。

## 课前怎样用

选几页先试讲。把学生需要看的图和对应的式子一起指出来，再逐步展示推导。可以先试 [1-1 的速度方向](http://127.0.0.1:8787/slides.html?course=kin1-1&page=13&mode=step)、[5-3 的均匀带电球体](http://127.0.0.1:8787/slides.html?course=kin5-3&page=11&mode=step)、[9-5 的拍](http://127.0.0.1:8787/slides.html?course=compose&page=13&mode=full)和 [13-2 的内能](http://127.0.0.1:8787/slides.html?course=kin13-2&page=6&mode=step)。

本地交付目录 outputs 中的 lecture-slides.html 可以单独拷到教室电脑，双击后按课名、讲次或知识点查找。选择「分步讲解」或「整页浏览」，按左右方向键推进，PgUp 和 PgDn 翻页，F 切换全屏。全屏时把鼠标移到屏幕上沿可放大、批注，移到下沿可翻页、拖动动画。触屏轻点空白处即可调出工具栏。这个文件保留图形操作和例题，不含录音。

在离线目录搜索「回旋加速器」，点击 7-5 就能直接打开第 6 页。返回目录时保留搜索词。放映中刷新页面，仍停在原来的讲次、页码和讲解步骤。连续播放动画超过 24 秒后，进度条的量程会自动延长。

随堂选择题可以点选，或按选项字母、数字键作答。单选题可改选，多选题选好后点「提交选择」。题卡底部的操作栏始终可见。交互课堂中点「继续课堂」恢复播放，静态幻灯片中点「返回幻灯片」回到原页。

需要对照旧版时，把 lecture-slide-review.zip 完整解压，打开其中的 lecture-slide-review.html。对照图取自整页放映，两版可能处于不同动画时刻。动画页另附「定格」链接，适合先让学生指出速度方向、相位关系等，再按 P 继续播放。链接里的秒数是放映时钟，物理时间以图上读数为准。

## 审阅范围

逐张查看浏览器渲染的画面，检查板书顺序、留白、公式与图的对应、题目条件和单位。1,354 页设有单独的版面或内容调整，另有共用的文字、开场探究和图形调整。新增 112 幅图、31 个页标题。每条记录写出该页的主要调整或保留理由。

- 在 1,920 × 1,080 画布上，正文、公式和表格文字元素的字号中位数由 36 提到 39，最低 33。内嵌 SVG 的文本标签按图形缩放后的中位数由 28 提到 35，低于 20 的标签从 487 处降到 0。统计不含页眉、按钮和公式内部的上下标。
- 浏览器逐次推进 7,169 个显示步骤，检查 12,353 个内容元素的边界与位置。矢量代数第 14、16、18、19 页有 17 处文字或标记在底图上，逐处核对后保留。检查了 55 组应对齐的图文、公式和标签。另在 41 张动画页上从 0 至 24 秒每隔 0.25 秒检查一次，共 3,977 个画面。6,611 段公式均通过 KaTeX 严格解析。
- 对 686 处 SVG 插图和上述动画采样，分别渲染文字与图形，检查线条是否穿过字形。复查了磁极、柱形图等实色底上的 53 个标签。窗口检查使用 1,440 × 960 与 1,024 × 768。另在 1,366 × 768 和 1,024 × 768 的全屏视图中逐页调出上下工具栏，再将鼠标移回页面中央，检查页眉、正文和图表能否完整显示。
- 第 2-5 讲的三处嵌入演示另行检查。对照车厢系与地面系，检查了 305 组小车状态、302 组稳定摆角以及 3,342 组转台角速度和方位组合。力箭头、数值、单位和操作栏以实际演示为准。
- 讲稿中的图、式和文字有调整，原录音和播放时间点保持不变。逐页记录来自屏幕审阅，尚未在实体教室后排验看，也没有逐句试听。自动检查不能验证物理推导或代替教师试讲。第 16-1 讲第 10 页的剂量概念参照 [ICRP 的定义](https://www.icrpaedia.org/Effective_dose)。

## 章节索引

| 章节 | 讲数 | 连续页码 |
| --- | ---: | ---: |
| [课前数学基础　矢量代数](#chapter-0) | 1 | 1–19 |
| [第一章　质点运动学](#chapter-1) | 3 | 20–80 |
| [第二章　牛顿定律](#chapter-2) | 5 | 81–165 |
| [第三章　动量守恒定律和能量守恒定律](#chapter-3) | 8 | 166–287 |
| [第四章　刚体转动和流体运动](#chapter-4) | 9 | 288–428 |
| [第五章　静电场](#chapter-5) | 8 | 429–520 |
| [第六章　静电场中的导体与电介质](#chapter-6) | 7 | 521–579 |
| [第七章　恒定磁场](#chapter-7) | 9 | 580–666 |
| [第八章　电磁感应](#chapter-8) | 5 | 667–717 |
| [第九章　振动](#chapter-9) | 8 | 718–811 |
| [第十章　波动](#chapter-10) | 6 | 812–879 |
| [第十一章　光学](#chapter-11) | 14 | 880–1078 |
| [第十二章　气体动理论](#chapter-12) | 10 | 1079–1187 |
| [第十三章　热力学基础](#chapter-13) | 9 | 1188–1297 |
| [第十四章　相对论](#chapter-14) | 8 | 1298–1378 |
| [第十五章　量子物理](#chapter-15) | 15 | 1379–1516 |
| [第十六章　原子核与粒子物理](#chapter-16) | 3 | 1517–1545 |

<a id="chapter-0"></a>

## 课前数学基础　矢量代数

### 0-1 矢量代数

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 1 | [1](http://127.0.0.1:8787/slides.html?course=pre_vector&page=1&mode=full) | 矢量代数 | 矢量和的绿色箭头与公式并排。简化重复页眉，左栏从同一起点读。 |
| 2 | [2](http://127.0.0.1:8787/slides.html?course=pre_vector&page=2&mode=full) | 本节路线：四把工具 | 四块路线图成对出现，保留两行两列，收敛边框颜色。 |
| 3 | [3](http://127.0.0.1:8787/slides.html?course=pre_vector&page=3&mode=full) | 标量与矢量：差一个方向 | 3 m 与向东 3 m 的对比直观，保留图左的定义和下方单位矢量。 |
| 4 | [4](http://127.0.0.1:8787/slides.html?course=pre_vector&page=4&mode=full) | 辨认矢量 | 七项判断题的四加三排法能让全班逐个指认，答案留在最后一组。 |
| 5 | [5](http://127.0.0.1:8787/slides.html?course=pre_vector&page=5&mode=full) | 矢量的加法与减法 | 和与差同屏可比，右侧嵌入图的矢量标记和操作文字偏小，增强投影可读性。 |
| 6 | [6](http://127.0.0.1:8787/slides.html?course=pre_vector&page=6&mode=full) | 矢量分解 | 分量只占网格右上小块，适当扩大有效作图区。分解读数成对保留。 |
| 7 | [7](http://127.0.0.1:8787/slides.html?course=pre_vector&page=7&mode=full) | 三维正交分解 | 三根轴和三条投影可辨，方向余弦行逼近栏边，整理公式左缘和角标。 |
| 8 | [8](http://127.0.0.1:8787/slides.html?course=pre_vector&page=8&mode=full) | 分量法求和与差 | 例题上下两行公式偏左，结论也向左漂。让求和与求模在同一中线。 |
| 9 | [9](http://127.0.0.1:8787/slides.html?course=pre_vector&page=9&mode=full) | 判断差矢量方向 | 首尾差向量图示清楚，保留由 B 端指向 A 端的绿色箭头。 |
| 10 | [10](http://127.0.0.1:8787/slides.html?course=pre_vector&page=10&mode=full) | 标量乘矢量 | 负倍数例子的结果贴近右图，压缩箭头两侧空隙，留出图文间距。 |
| 11 | [11](http://127.0.0.1:8787/slides.html?course=pre_vector&page=11&mode=full) | 标积：得到一个数 | 点积解释依靠夹角，增强小图中的 θ 与箭头可见度。 |
| 12 | [12](http://127.0.0.1:8787/slides.html?course=pre_vector&page=12&mode=full) | 矢积：得到垂直矢量 | 叉积的平行四边形需更醒目。让出纸面的符号从色块中清楚跳出。 |
| 13 | [13](http://127.0.0.1:8787/slides.html?course=pre_vector&page=13&mode=full) | 检验叉积运算 | 点积交换与叉积交换两图并排有助于判断，保留正反方向的两个符号。 |
| 14 | [14](http://127.0.0.1:8787/slides.html?course=pre_vector&page=14&mode=full) | 矢量函数 | 轨迹曲线穿过 r(t₂)，把标注放在第二根矢量旁的空白区。 |
| 15 | [15](http://127.0.0.1:8787/slides.html?course=pre_vector&page=15&mode=full) | 矢量函数的导数 | 割线向切线逼近的图意明确，Q 标签离轨迹过近，向上让位。 |
| 16 | [16](http://127.0.0.1:8787/slides.html?course=pre_vector&page=16&mode=full) | 逐分量求导 | 乘法求导的左例子在等号处折断，改为已知量与结果各占一行。注明基底固定。 |
| 17 | [17](http://127.0.0.1:8787/slides.html?course=pre_vector&page=17&mode=full) | 矢量函数的积分 | 积分常矢量单独成框很好，保留首尾相接图和定积分式。 |
| 18 | [18](http://127.0.0.1:8787/slides.html?course=pre_vector&page=18&mode=full) | 逐分量积分 | 分量积分式在两组对照框之间靠左。居中并明确下排 C 是常矢量。 |
| 19 | [19](http://127.0.0.1:8787/slides.html?course=pre_vector&page=19&mode=full) | 检查导数方向 | 模长增加与纯转动两例可并读，保留垂直符号并说清各自不变量。 |


<a id="chapter-1"></a>

## 第一章　质点运动学

### 1-1 质点运动的描述

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 20 | [1](http://127.0.0.1:8787/slides.html?course=kin1-1&page=1&mode=full) | 开场探究　质点折返后，位移和路程怎样变化？ | 抛物线、斜率和两读数构成完整问题，保留曲线与问题左右对照。 |
| 21 | [2](http://127.0.0.1:8787/slides.html?course=kin1-1&page=2&mode=full) | 运动学（Kinematics） | 开场概念全是散句，缩小定义与问题间的断层，强调怎样测出运动状态。 |
| 22 | [3](http://127.0.0.1:8787/slides.html?course=kin1-1&page=3&mode=full) | 选哪个参考系？能否看成质点？ | 参考系与质点的文字缩进太深。把两个研究选择并列，给一例说明质点条件。 |
| 23 | [4](http://127.0.0.1:8787/slides.html?course=kin1-1&page=4&mode=full) | 地球什么时候可以看成质点？ | 地日尺寸的对照适合做判断，底部例外条件框与双栏对齐。 |
| 24 | [5](http://127.0.0.1:8787/slides.html?course=kin1-1&page=5&mode=full) | 问题　如何描述一个质点的运动？ | 三维坐标与原点 O 相碰，表格下的提示重复标题。调整投影和提示。 |
| 25 | [6](http://127.0.0.1:8787/slides.html?course=kin1-1&page=6&mode=full) | 位置矢量　运动方程　位移 | 三角与 x、y、z 轴顺序一致，保留方向余弦与下方读法。 |
| 26 | [7](http://127.0.0.1:8787/slides.html?course=kin1-1&page=7&mode=full) · [定格](http://127.0.0.1:8787/slides.html?course=kin1-1&page=7&mode=full&frame=3.8) | 运动方程 | 分量式紧接左栏的小标题。右图分开原点、位矢和投影盒，让 P 随质点移动而不碰虚线。 |
| 27 | [8](http://127.0.0.1:8787/slides.html?course=kin1-1&page=8&mode=full) · [定格](http://127.0.0.1:8787/slides.html?course=kin1-1&page=8&mode=full&frame=6.2) | 位移矢量 Δr | 平面运动四字拆行。拉齐平面和三维小标题，留出位移箭头位置。 |
| 28 | [9](http://127.0.0.1:8787/slides.html?course=kin1-1&page=9&mode=full) · [定格](http://127.0.0.1:8787/slides.html?course=kin1-1&page=9&mode=full&frame=3.6) | 路程 Δs | 两段弧长和弦挤在一起，位矢下标散开。将两条路径与位移标注分离。 |
| 29 | [10](http://127.0.0.1:8787/slides.html?course=kin1-1&page=10&mode=full) | 位移、位移的大小与径向距离的变化 | 图中径长变化覆盖第二根位矢。用外置尺寸线区别弦长和径长变化。 |
| 30 | [11](http://127.0.0.1:8787/slides.html?course=kin1-1&page=11&mode=full) · [定格](http://127.0.0.1:8787/slides.html?course=kin1-1&page=11&mode=full&frame=6.2) | 速度 | 用引线把位移记号连到由 A 指向运动点的箭头，避免纵坐标辅助线穿过 Δr。到 B 时再比较两根位矢。 |
| 31 | [12](http://127.0.0.1:8787/slides.html?course=kin1-1&page=12&mode=full) | 瞬时速度（简称速度） | 「或」与分量公式相隔半页。移回同列，让切向速度与水平分量名分开。 |
| 32 | [13](http://127.0.0.1:8787/slides.html?course=kin1-1&page=13&mode=full) · [定格](http://127.0.0.1:8787/slides.html?course=kin1-1&page=13&mode=full&frame=5.2) | 速度的方向与大小 | 给趋近 A 的 B 点单独加引线。切向单位矢量标在位矢之外，便于对照弦和切线。 |
| 33 | [14](http://127.0.0.1:8787/slides.html?course=kin1-1&page=14&mode=full) | 讨论　怎样从位置求速率？ | 四个选项和反例结构清楚，保留右图与选项并列，答案用单行强调。 |
| 34 | [15](http://127.0.0.1:8787/slides.html?course=kin1-1&page=15&mode=full) | 例 1　从运动方程求速度和轨迹 | 整页逐行居中像题面清单。已知条件和两个求解任务分组，补主题标题。 |
| 35 | [16](http://127.0.0.1:8787/slides.html?course=kin1-1&page=16&mode=full) | 例 1（1）：求 t = 3 s 时的速度 | 求导、代值和定方向挤成一列。把分量推导和代值结果分到左右。 |
| 36 | [17](http://127.0.0.1:8787/slides.html?course=kin1-1&page=17&mode=full) · [定格](http://127.0.0.1:8787/slides.html?course=kin1-1&page=17&mode=full&frame=5.6) | 例 1（2）：轨迹方程与轨迹图 | 时刻的短线划过 t 标签，原点与 0 重复。清理抛物线图注和坐标。 |
| 37 | [18](http://127.0.0.1:8787/slides.html?course=kin1-1&page=18&mode=full) · [定格](http://127.0.0.1:8787/slides.html?course=kin1-1&page=18&mode=full&frame=2) | 例 2　细杆两端的速度 | 杆题文字挤在上部，条件与所求分开。速度字母从杆上移开。 |
| 38 | [19](http://127.0.0.1:8787/slides.html?course=kin1-1&page=19&mode=full) · [定格](http://127.0.0.1:8787/slides.html?course=kin1-1&page=19&mode=full&frame=2) | 例 2 解：约束方程 | 速度投影和约束求导的先后关系明确，图中地面速度名应避开杆端。 |
| 39 | [20](http://127.0.0.1:8787/slides.html?course=kin1-1&page=20&mode=full) | 例 2 解：B 的速率 | 保留 60° 结果快照，分离红色速度与斜杆，并用精确比值收尾。 |
| 40 | [21](http://127.0.0.1:8787/slides.html?course=kin1-1&page=21&mode=full) · [定格](http://127.0.0.1:8787/slides.html?course=kin1-1&page=21&mode=full&frame=9.3) | 加速度 | 两速度从同一起点比较，运动到 B 时标明末速度。说明速度增量由第一个箭头的末端指向第二个箭头的末端。 |
| 41 | [22](http://127.0.0.1:8787/slides.html?course=kin1-1&page=22&mode=full) · [定格](http://127.0.0.1:8787/slides.html?course=kin1-1&page=22&mode=full&frame=3.5) | （瞬时）加速度 | 加速度分量过短，图例远离分量。放大向量并用线型区分法向和切向。 |
| 42 | [23](http://127.0.0.1:8787/slides.html?course=kin1-1&page=23&mode=full) · [定格](http://127.0.0.1:8787/slides.html?course=kin1-1&page=23&mode=full&frame=3.5) | 加速度的大小与方向 | 上边大面积空白，图与结论框只隔窄缝。上提图并明确直线运动的方向关系。 |
| 43 | [24](http://127.0.0.1:8787/slides.html?course=kin1-1&page=24&mode=full) · [定格](http://127.0.0.1:8787/slides.html?course=kin1-1&page=24&mode=full&frame=1.2) | 例 3　速率按指数衰减 | 向下坐标标签跨容器边线。扩大题设栏，标明近似停止判据。 |
| 44 | [25](http://127.0.0.1:8787/slides.html?course=kin1-1&page=25&mode=full) · [定格](http://127.0.0.1:8787/slides.html?course=kin1-1&page=25&mode=full&frame=1.2) | 例 3 解：分离变量积分 | 将两次积分、两次求解各自与提示语排成一行，给积分上下限留出间隔。 |
| 45 | [26](http://127.0.0.1:8787/slides.html?course=kin1-1&page=26&mode=full) · [定格](http://127.0.0.1:8787/slides.html?course=kin1-1&page=26&mode=full&frame=3.6) | 阻力与速度成正比时的速度、位移和时间 | 两张小图挤在中央，横轴数字靠拢。放大成对曲线，时间表小数位对齐。 |
| 46 | [27](http://127.0.0.1:8787/slides.html?course=kin1-1&page=27&mode=full) · [定格](http://127.0.0.1:8787/slides.html?course=kin1-1&page=27&mode=full&frame=2) | 例 4　斜抛运动的射程 | 将等高和忽略阻力写进题设。用同一发射角贯穿本题，先指认抛射角，再追踪质点 P。 |
| 47 | [28](http://127.0.0.1:8787/slides.html?course=kin1-1&page=28&mode=full) · [定格](http://127.0.0.1:8787/slides.html?course=kin1-1&page=28&mode=full&frame=2) | 例 4 解：运动方程 | 紫色初速位移与绿色重力位移首尾相接。两段的标记分开，合位移的终点始终落在抛物线上。 |
| 48 | [29](http://127.0.0.1:8787/slides.html?course=kin1-1&page=29&mode=full) · [定格](http://127.0.0.1:8787/slides.html?course=kin1-1&page=29&mode=full&frame=2.6) | 例 4 解：轨迹方程 | 实线终点直接取质点位置，速度箭头沿切线。最高点的速度标记放在箭头右面，射程标在水平轴下。 |
| 49 | [30](http://127.0.0.1:8787/slides.html?course=kin1-1&page=30&mode=full) · [定格](http://127.0.0.1:8787/slides.html?course=kin1-1&page=30&mode=full&frame=3.2) | 求最大射程 | 最大射程应突出无阻力且等高，实线只标成有阻力示意，避免当成实测。 |
| 50 | [31](http://127.0.0.1:8787/slides.html?course=kin1-1&page=31&mode=full) | 说明　质点运动学两类基本问题 | 双向箭头与结点间断开，红绿难辨。改为求导与带初值积分的双向流程。 |

### 1-2 圆周运动

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 51 | [1](http://127.0.0.1:8787/slides.html?course=kin1-2&page=1&mode=full) | 开场探究　滑车沿圆轨加速，何时加速度与速度恰成 45°？ | 曲线交点是本节的入口，速率和两个加速度的数字就在图下。保留拖动。 |
| 52 | [2](http://127.0.0.1:8787/slides.html?course=kin1-2&page=2&mode=full) | 平面极坐标 | 极坐标角弧、横纵投影与分量式一一对应，保留左式右图。 |
| 53 | [3](http://127.0.0.1:8787/slides.html?course=kin1-2&page=3&mode=full) | 圆周运动的角速度 | 角度变化和小弧箭头相背，统一转向，注明角速度带符号。 |
| 54 | [4](http://127.0.0.1:8787/slides.html?course=kin1-2&page=4&mode=full) · [定格](http://127.0.0.1:8787/slides.html?course=kin1-2&page=4&mode=full&frame=2.4) | 切向加速度与角加速度 | 标题把三种量并在一起，聚焦切向分量。把两个速率的比较放在轨道旁。 |
| 55 | [5](http://127.0.0.1:8787/slides.html?course=kin1-2&page=5&mode=full) · [定格](http://127.0.0.1:8787/slides.html?course=kin1-2&page=5&mode=full&frame=1) | 切向单位矢量的时间变化率 | 把 B 移到切线扫过的区域以外，用引线指认法向单位矢量。右侧独立展示两根切向量之差。 |
| 56 | [6](http://127.0.0.1:8787/slides.html?course=kin1-2&page=6&mode=full) | 切向加速度与法向加速度 | 增量图的标注挤到边缘，图上方留出余量，说明有限变化的投影与瞬时加速度的关系。 |
| 57 | [7](http://127.0.0.1:8787/slides.html?course=kin1-2&page=7&mode=full) | 一般圆周运动的加速度 | 方向的图示条件挤成两行。单列角度和适用范围，图中 θ 远离蓝箭头。 |
| 58 | [8](http://127.0.0.1:8787/slides.html?course=kin1-2&page=8&mode=full) | 讨论　加速度的方向 | 选项长度适宜。放大右图，给法向分量留足辨认空间。 |
| 59 | [9](http://127.0.0.1:8787/slides.html?course=kin1-2&page=9&mode=full) | 线量与角量　有向弧长 s 与路程 ℓ | 两种弧长记号只有公式，补出有向与无向的区别，图上角增量与负弧长一致。 |
| 60 | [10](http://127.0.0.1:8787/slides.html?course=kin1-2&page=10&mode=full) · [定格](http://127.0.0.1:8787/slides.html?course=kin1-2&page=10&mode=full&frame=5.6) | 补充　曲率圆和曲率半径 ρ | 曲率圆的切点清楚，保留局部与整条曲线同图。 |
| 61 | [11](http://127.0.0.1:8787/slides.html?course=kin1-2&page=11&mode=full) | 讨论　曲率半径的比较 | 第二幅的大圆被图框截断，缩放为两圆同屏，并对齐两幅图的 A、B。 |
| 62 | [12](http://127.0.0.1:8787/slides.html?course=kin1-2&page=12&mode=full) · [定格](http://127.0.0.1:8787/slides.html?course=kin1-2&page=12&mode=full&frame=1.3) | 自然坐标系 | 切向单位矢量用短虚线箭头，速度用长实线箭头。标记随箭头转到圆外，避免与圆周重合。 |
| 63 | [13](http://127.0.0.1:8787/slides.html?course=kin1-2&page=13&mode=full) · [定格](http://127.0.0.1:8787/slides.html?course=kin1-2&page=13&mode=full&frame=1.5) | 匀速率圆周运动 | 小圆弧易被误认成第二轨道，靠近主圆标出转向。标题只写本页的匀速率情况。 |
| 64 | [14](http://127.0.0.1:8787/slides.html?course=kin1-2&page=14&mode=full) | 角加速度恒定的圆周运动 | 三条运动公式紧堆在页底。初值与积分思路靠左，右边对齐结果。 |
| 65 | [15](http://127.0.0.1:8787/slides.html?course=kin1-2&page=15&mode=full) | 恒定角加速度与恒定线加速度 | 左右标题与公式列错开。按角量、直线运动两列等宽对比，去掉重复的长标题。 |
| 66 | [16](http://127.0.0.1:8787/slides.html?course=kin1-2&page=16&mode=full) · [定格](http://127.0.0.1:8787/slides.html?course=kin1-2&page=16&mode=full&frame=3) | 例　飞机俯冲 | 飞机的速度标在运动箭头前上方，避免与终点 B 处的红色箭头混淆。题设按单位分组。 |
| 67 | [17](http://127.0.0.1:8787/slides.html?course=kin1-2&page=17&mode=full) | 例 解（1）　B 点的加速度 | β 夹在两个箭头中不易辨认，用引线指示角度，保留与法向的关系。 |
| 68 | [18](http://127.0.0.1:8787/slides.html?course=kin1-2&page=18&mode=full) · [定格](http://127.0.0.1:8787/slides.html?course=kin1-2&page=18&mode=full&frame=3) | 例解（2）　用平均速率求路程与圆心角 | 无说明的三条大式子之间跳跃，标明先算平均速率，再换算圆心角。 |

### 1-3 相对运动

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 69 | [1](http://127.0.0.1:8787/slides.html?course=kin1-3&page=1&mode=full) | 开场探究　船相对水的速率为 4 m/s，水流越快，船对岸的速率一定越大吗？ | 横向和逆流的图形相交于零流速，保留曲线下的两组对照读数。 |
| 70 | [2](http://127.0.0.1:8787/slides.html?course=kin1-3&page=2&mode=full) · [定格](http://127.0.0.1:8787/slides.html?course=kin1-3&page=2&mode=full&frame=3.5) | 经典力学怎样比较时间和长度？ | 同时测两端的条件藏在行末。拆开时长与长度，明确同一把尺。 |
| 71 | [3](http://127.0.0.1:8787/slides.html?course=kin1-3&page=3&mode=full) · [定格](http://127.0.0.1:8787/slides.html?course=kin1-3&page=3&mode=full&frame=3.3) | 相对运动 | 车上与地面两图清楚，合并页尾两句重复的参考系判断。 |
| 72 | [4](http://127.0.0.1:8787/slides.html?course=kin1-3&page=4&mode=full) · [定格](http://127.0.0.1:8787/slides.html?course=kin1-3&page=4&mode=full&frame=0.15) | 位矢与位移关系 | 上下图起点纵向对齐。把 P 和 P′ 移到平移坐标轴右边，保留每一时刻闭合的位移三角形。 |
| 73 | [5](http://127.0.0.1:8787/slides.html?course=kin1-3&page=5&mode=full) | 速度变换 | 速度三角形能看出首尾相接，收短下方关于平均与瞬时量的比较。 |
| 74 | [6](http://127.0.0.1:8787/slides.html?course=kin1-3&page=6&mode=full) | 伽利略速度变换 | 速度定义重复出现图例。保留颜色对应，末句不要在基本系一词中断行。 |
| 75 | [7](http://127.0.0.1:8787/slides.html?course=kin1-3&page=7&mode=full) | 加速度关系 | 式子到结论的浅绿框偏左，移回同一中线，把牵连加速度写成分式。 |
| 76 | [8](http://127.0.0.1:8787/slides.html?course=kin1-3&page=8&mode=full) | 多选讨论 | 四个选项和右侧速度合成图并列，保留先作答后揭示判据的顺序。 |
| 77 | [9](http://127.0.0.1:8787/slides.html?course=kin1-3&page=9&mode=full) | 例　从平板车上抛出小球 | 初速数值和符号跨两行，重排题设，让两个参考系的已知条件各占一组。 |
| 78 | [10](http://127.0.0.1:8787/slides.html?course=kin1-3&page=10&mode=full) | 例 解（1）　相对速度的水平分量 | 两条物理解释在底部紧连。同一竖直位移条件另起小框。 |
| 79 | [11](http://127.0.0.1:8787/slides.html?course=kin1-3&page=11&mode=full) | 例 解（2）　小球上升的高度 | 取正方向、求初速度和求上升高度衔接清楚，保留两段红色结果。 |
| 80 | [12](http://127.0.0.1:8787/slides.html?course=kin1-3&page=12&mode=full) | 本节公式小结 | 位移、速度、加速度标记与公式已对齐，补首行对应的位置关系所需条件，收齐右边说明。 |


<a id="chapter-2"></a>

## 第二章　牛顿定律

### 2-1 牛顿定律

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 81 | [1](http://127.0.0.1:8787/slides.html?course=kin2-1&page=1&mode=full) | 开场探究　两名滑冰者互推，质量大的一方受到的推力会更小吗？ | 两质量标在同一力与加速度图上方，保留斜率差和同一推力下的读数。 |
| 82 | [2](http://127.0.0.1:8787/slides.html?course=kin2-1&page=2&mode=full) | 牛顿 Isaac Newton（1643—1727） | 书名与生平混排，突出著作怎样联系本节三条运动定律，压缩长说明条。 |
| 83 | [3](http://127.0.0.1:8787/slides.html?course=kin2-1&page=3&mode=full) | 牛顿第一定律 | 定律分成两行太散，合拢条件，把 F 明确写为合外力。 |
| 84 | [4](http://127.0.0.1:8787/slides.html?course=kin2-1&page=4&mode=full) | 惯性参考系 | 最后一句重述定义，提供加速车厢作为判断惯性系的反例。 |
| 85 | [5](http://127.0.0.1:8787/slides.html?course=kin2-1&page=5&mode=full) | 牛顿第二定律 | 左右各有一次 F=ma，合并为相邻的条件和结果。先说明讨论固定质量的低速物体。 |
| 86 | [6](http://127.0.0.1:8787/slides.html?course=kin2-1&page=6&mode=full) | 在直角坐标系中 | 三个投影方程的大括号完整，保留先矢量展开再逐轴写出的顺序。 |
| 87 | [7](http://127.0.0.1:8787/slides.html?course=kin2-1&page=7&mode=full) | 在自然坐标系中 | 图中切向箭头与轨迹几乎重合，强调切线、法线与投影，ρ 和 v 含义并列解释。 |
| 88 | [8](http://127.0.0.1:8787/slides.html?course=kin2-1&page=8&mode=full) | 使用第二定律前，先检查条件 | “只适用于质点”过于绝对。将惯性系条件和质心推广区别开，叠加式与条件相邻。 |
| 89 | [9](http://127.0.0.1:8787/slides.html?course=kin2-1&page=9&mode=full) | 牛顿第三定律 | 底图两箭头头部几乎粘连。拉开，并标清各自的受力物体。 |
| 90 | [10](http://127.0.0.1:8787/slides.html?course=kin2-1&page=10&mode=full) | 例　分析物体间的相互作用力 | 拉力箭头悬在绳子旁，移至相应作用点，区分重物和地球受的力。 |
| 91 | [11](http://127.0.0.1:8787/slides.html?course=kin2-1&page=11&mode=full) | 怎样辨认一对作用力和反作用力？ | 两条特性之间空档过大。改成不同受力对象的检验，回扣上一幅图。 |
| 92 | [12](http://127.0.0.1:8787/slides.html?course=kin2-1&page=12&mode=full) | 力学相对性原理 | 右图的 x 只画到另一原点，实际标成了 ut 的长度。更正投影并收齐等价结论。 |
| 93 | [13](http://127.0.0.1:8787/slides.html?course=kin2-1&page=13&mode=full) | 惯性系与伽利略相对性原理 | 三行全居中且中间断层，区分惯性系判据与物理定律相同的结论。 |
| 94 | [14](http://127.0.0.1:8787/slides.html?course=kin2-1&page=14&mode=full) | 本节小结 | 四行总结像一段长句。按三条定律、计算形式、惯性系条件分组。 |

### 2-2 物理量的单位和量纲

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 95 | [1](http://127.0.0.1:8787/slides.html?course=kin2-2&page=1&mode=full) | 开场探究　量纲正确，单摆周期的预测就一定准确吗？ | 两个常数给出不同周期，保留图例和摆长滑杆的共同比较。 |
| 96 | [2](http://127.0.0.1:8787/slides.html?course=kin2-2&page=2&mode=full) | 单位制 | 时间史料长句抢了主位。把 SI 与力学三项基本量放在表格前。 |
| 97 | [3](http://127.0.0.1:8787/slides.html?course=kin2-2&page=3&mode=full) | 三个基本单位的定义 | 常量名称和长串数字拆开。显式写出分组数字和指数，各单位独立成行。 |
| 98 | [4](http://127.0.0.1:8787/slides.html?course=kin2-2&page=4&mode=full) | 导出量与平面角 | 三条定义之间很空，在弧度后补弧长与半径的比值，作为具体例子。 |
| 99 | [5](http://127.0.0.1:8787/slides.html?course=kin2-2&page=5&mode=full) | 导出量举例 | 把量名、定义式与单位逐行对齐，沿着每一行读出基本单位的组合。 |
| 100 | [6](http://127.0.0.1:8787/slides.html?course=kin2-2&page=6&mode=full) | 时间尺度　从宇宙到粒子 | 四个蓝条的数值起点不齐。按时间尺度配对，统一科学计数法和年秒换算。 |
| 101 | [7](http://127.0.0.1:8787/slides.html?course=kin2-2&page=7&mode=full) | 实际长度与实际质量 | 表头两格空白，数字和对象分不清。分别标明对象和数量级，说明光子静质量。 |
| 102 | [8](http://127.0.0.1:8787/slides.html?course=kin2-2&page=8&mode=full) | 量纲 | 公式框偏左，置于定义与 L、M、T 解释的正中。 |
| 103 | [9](http://127.0.0.1:8787/slides.html?course=kin2-2&page=9&mode=full) | 常见物理量的量纲 | 把速度、角速度、力对准各自的量纲式，在角速度一行注明平面角的量纲为一。 |
| 104 | [10](http://127.0.0.1:8787/slides.html?course=kin2-2&page=10&mode=full) | 量纲分析能告诉我们什么？ | 换算系数并不能都从量纲推出。用万有引力式作递进例，强调只能初检。 |
| 105 | [11](http://127.0.0.1:8787/slides.html?course=kin2-2&page=11&mode=full) | 多选练习　哪些单位等价？ | 两个正确单位等价，应标作多选。把答案框的三步骤改成代入与化简。 |
| 106 | [12](http://127.0.0.1:8787/slides.html?course=kin2-2&page=12&mode=full) | 本节小结 | 总结第一行信息太多。区分单位、量纲和检验条件，回到单摆引例。 |

### 2-3 几种常见的力

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 107 | [1](http://127.0.0.1:8787/slides.html?course=kin2-3&page=1&mode=full) | 开场探究　斜面变陡时，所需静摩擦力与它的上限怎样变？ | 所需摩擦与静摩擦上限颜色、趋势均清晰，保留交点任务。 |
| 108 | [2](http://127.0.0.1:8787/slides.html?course=kin2-3&page=2&mode=full) | 两个质点间的万有引力 | 质量和间距被画成矢量，改为标量。提醒公式适用于质点，日常引力也可测。 |
| 109 | [3](http://127.0.0.1:8787/slides.html?course=kin2-3&page=3&mode=full) | 重力与重力加速度 | 重力箭头旁的等号断开，半径戴矢量帽。注明忽略地球自转的近似。 |
| 110 | [4](http://127.0.0.1:8787/slides.html?course=kin2-3&page=4&mode=full) | 四种相互作用的比较 | 强作用一栏混淆对象和力程，弱作用缩写 am 难懂，用米的幂写出尺度。 |
| 111 | [5](http://127.0.0.1:8787/slides.html?course=kin2-3&page=5&mode=full) | 相互作用的统一 | 姓名叠进绿色框，括号像划掉了人名。改画已建立理论与待验证假说两行。 |
| 112 | [6](http://127.0.0.1:8787/slides.html?course=kin2-3&page=6&mode=full) | 弹性力 | 三行定义分散，把绳、支持面与弹簧分开，说明绳只能拉。 |
| 113 | [7](http://127.0.0.1:8787/slides.html?course=kin2-3&page=7&mode=full) | 弹簧在线性弹性范围内的力 | 弹簧力字母挂在远端，下方只强调平衡位置。标出原长，说明 x 与线性范围。 |
| 114 | [8](http://127.0.0.1:8787/slides.html?course=kin2-3&page=8&mode=full) | 例　柔软细绳的张力 | 质量 m 和 m′ 带箭头，细绳像链条。统一质量符号和绳长标注。 |
| 115 | [9](http://127.0.0.1:8787/slides.html?course=kin2-3&page=9&mode=full) | 例 解（1）　绳对物体的力 | 两物体上的反作用力箭头紧贴，两个加速度箭头还不等长。按不可伸长条件重画。 |
| 116 | [10](http://127.0.0.1:8787/slides.html?course=kin2-3&page=10&mode=full) | 例 解（2）　微元法 | 微元图中 dx 与放大圈相交，右端张力贴着圈。分开全绳与放大图。 |
| 117 | [11](http://127.0.0.1:8787/slides.html?course=kin2-3&page=11&mode=full) | 例 解（2）　绳上任意点的张力 | 张力随 x 的式子与两个端点检验分开，保留居中递进。 |
| 118 | [12](http://127.0.0.1:8787/slides.html?course=kin2-3&page=12&mode=full) | 摩擦力 | 支持力和重力偏到不同竖线，图示力矩不平衡。对齐力线，并强调静摩擦的上限。 |
| 119 | [13](http://127.0.0.1:8787/slides.html?course=kin2-3&page=13&mode=full) | 例　绳索绕圆柱 | 题干被切成四段，说明 A 端将下滑再求张力比，θ 移离外圈。 |
| 120 | [14](http://127.0.0.1:8787/slides.html?course=kin2-3&page=14&mode=full) | 例 解（1）　微元受力分析 | 以小弧中点为准画切向力和法向力，两个端点的切线与水平线分别成半角。坐标轴单列在右上。 |
| 121 | [15](http://127.0.0.1:8787/slides.html?course=kin2-3&page=15&mode=full) | 例 解（2）　列出方程 | 把前页同一弧段放在平衡方程旁，区分两端张力。将一阶近似和两式相除的结果分开。 |
| 122 | [16](http://127.0.0.1:8787/slides.html?course=kin2-3&page=16&mode=full) | 例 解（3）　积分求张力关系 | 表格有原始下划线且缺 μ 取值。用公式表头、标出系数，绕线图中的质量改为标量。 |
| 123 | [17](http://127.0.0.1:8787/slides.html?course=kin2-3&page=17&mode=full) | 课堂练习　静摩擦力 | 条件散成三段且 C 项断开。把保持静止写入题面，区分实际摩擦力和上限。 |
| 124 | [18](http://127.0.0.1:8787/slides.html?course=kin2-3&page=18&mode=full) | 课堂练习　汽车转弯 | 四个选项占左下，右边空。改为成对选项，写清水平弯道与静摩擦条件。 |
| 125 | [19](http://127.0.0.1:8787/slides.html?course=kin2-3&page=19&mode=full) | 本节小结 | 重力、弹力和摩擦力按行查找很快，保留名称与式子紧邻。 |

### 2-4 牛顿定律的应用举例

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 126 | [1](http://127.0.0.1:8787/slides.html?course=kin2-4&page=1&mode=full) | 开场探究　定滑轮两端的重物质量不同，松手后哪一侧下降？ | 可拖动甲质量，曲线过零点支撑课堂预测。保留默认取正约定。 |
| 127 | [2](http://127.0.0.1:8787/slides.html?course=kin2-4&page=2&mode=full) | 两类常见问题 | 已知力求运动的流程省去了初值。把这条条件放在两条路径下面。 |
| 128 | [3](http://127.0.0.1:8787/slides.html?course=kin2-4&page=3&mode=full) | 解题步骤 | 按顺时针沿箭头从隔离物体读到结果讨论很清楚。保留六步。 |
| 129 | [4](http://127.0.0.1:8787/slides.html?course=kin2-4&page=4&mode=full) | 例1　阿特伍德机 | 忽略摩擦条件被硬拆成两行。按装置假设、质量关系和问题重排。 |
| 130 | [5](http://127.0.0.1:8787/slides.html?course=kin2-4&page=5&mode=full) | 例1　解（1）受力分析与坐标 | 重力和坐标轴箭头重合。把正向标在两幅受力图外边，区分坐标与力。 |
| 131 | [6](http://127.0.0.1:8787/slides.html?course=kin2-4&page=6&mode=full) | 例1　解（1）列方程与结果 | 左边方程与右边空白不平衡。缩小方程组行间隔，结果并列放大。 |
| 132 | [7](http://127.0.0.1:8787/slides.html?course=kin2-4&page=7&mode=full) | 例1　（2）电梯中的阿特伍德机 | 电梯例题三段文字隔太远，题设、所求、参考系分别成组。 |
| 133 | [8](http://127.0.0.1:8787/slides.html?course=kin2-4&page=8&mode=full) | 例1　解（2）以地面为参考系 | 电梯中的绝对加速度未必按正向。两侧改为标选定的正向，压缩长括号组。 |
| 134 | [9](http://127.0.0.1:8787/slides.html?course=kin2-4&page=9&mode=full) | 例2　竖直圆周运动 | 悬球的 m 和 g 附在矢量两侧。标明质量、重力、初速和绳的方向。 |
| 135 | [10](http://127.0.0.1:8787/slides.html?course=kin2-4&page=10&mode=full) | 例2　解（1）自然坐标列方程 | 左式清楚，图中切向和法向与外力共线。拉开下标，突出换元依据。 |
| 136 | [11](http://127.0.0.1:8787/slides.html?course=kin2-4&page=11&mode=full) | 例2　解（2）积分得结果 | 积分上下限与角度关系清晰，保留张力非负的末行检验。 |
| 137 | [12](http://127.0.0.1:8787/slides.html?course=kin2-4&page=12&mode=full) | 例3　圆锥摆 | 圆锥摆题干被切成不同长度的碎句。按悬点、轨道、所求依次陈列。 |
| 138 | [13](http://127.0.0.1:8787/slides.html?course=kin2-4&page=13&mode=full) | 例3　圆锥摆的张角与转速 | 解出余弦后必须检查有解的条件。把转速范围直接放在结果下。 |
| 139 | [14](http://127.0.0.1:8787/slides.html?course=kin2-4&page=14&mode=full) | 例3　应用·离心调速器 | 图中 θ 画成两杆夹角，公式使用的是半角。改为单杆与轴，区分理想摆和调速器。 |
| 140 | [15](http://127.0.0.1:8787/slides.html?course=kin2-4&page=15&mode=full) | 例4　有阻力的抛体运动 | 初速度字母碰到纵轴，题面将线性阻力写成假设。给无阻力虚线加图例。 |
| 141 | [16](http://127.0.0.1:8787/slides.html?course=kin2-4&page=16&mode=full) | 例4　解（1）分量方程 | 图中阻力旁的下标太小，放大图示。强调重力项只出现在竖直方向。 |
| 142 | [17](http://127.0.0.1:8787/slides.html?course=kin2-4&page=17&mode=full) | 例4　解（2）分离变量 | 初始速度在等号处换行，拆成两行分量，分别和微分式对应。 |
| 143 | [18](http://127.0.0.1:8787/slides.html?course=kin2-4&page=18&mode=full) | 例4　解（3）积分得速度 | 两条速度式上下对齐，让极限行同时收束水平和竖直两个分量，避免末尾独字断行。 |
| 144 | [19](http://127.0.0.1:8787/slides.html?course=kin2-4&page=19&mode=full) | 例4　解（4）积分得坐标 | y 式的时间项被挤到下一行且左括号像折线。把坐标式等号对齐，缩小大括号空隙。 |
| 145 | [20](http://127.0.0.1:8787/slides.html?course=kin2-4&page=20&mode=full) | 例4　解（5）消去 t 得轨迹 | 轨迹中的对数项独占一行，调整框与图的分配，补对数自变量范围。 |
| 146 | [21](http://127.0.0.1:8787/slides.html?course=kin2-4&page=21&mode=full) | 例5　水中沉球 | 浮力和阻力共用一条线，y 标签落到水槽底线上。分开受力箭头，限定低速黏性阻力。 |
| 147 | [22](http://127.0.0.1:8787/slides.html?course=kin2-4&page=22&mode=full) | 例5　解　分离变量积分 | 式子全部靠左、右半页空。将分离变量和初值积分分组，结果与极限检查放在右栏。 |
| 148 | [23](http://127.0.0.1:8787/slides.html?course=kin2-4&page=23&mode=full) | 例5　讨论·极限速度 | 极限速度标记压在纵轴。移动标记，把 95% 改为近似，并列出指数因子。 |
| 149 | [24](http://127.0.0.1:8787/slides.html?course=kin2-4&page=24&mode=full) | 例5　重力和浮力恰好平衡时 | 重力和浮力平衡时合力等于阻力。题设别在介词处折断，明确和前例的区别。 |
| 150 | [25](http://127.0.0.1:8787/slides.html?course=kin2-4&page=25&mode=full) | 本节小结 | 表格出现 v_L 等源代码。统一用数学排版、角标与分式表示六个结果。 |

### 2-5 非惯性系 惯性力

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 151 | [1](http://127.0.0.1:8787/slides.html?course=kin2-5&page=1&mode=full) | 开场探究　车一直向右行驶，悬线一定往左偏吗？ | 悬线偏角由正转负，保留符号提示和滑块。 |
| 152 | [2](http://127.0.0.1:8787/slides.html?course=kin2-5&page=2&mode=full) | 惯性系与非惯性系的区别 | 支持力和重力长度不一致，重力贴下边界。静止示例中画成等长反向。 |
| 153 | [3](http://127.0.0.1:8787/slides.html?course=kin2-5&page=3&mode=full) | 换到匀速直线行驶的车中 | 车速与物体速度属于不同参考系，在图内区分，明确匀速直线平移。 |
| 154 | [4](http://127.0.0.1:8787/slides.html?course=kin2-5&page=4&mode=full) | 换到向右加速的车中 | 简化题设，放大地面系和车厢系对照。把丙画在车内，车轮落在路面，两行使用同一比例尺。 |
| 155 | [5](http://127.0.0.1:8787/slides.html?course=kin2-5&page=5&mode=full) | 引入非惯性系的意义 | 自转、公转、银河系三项标签要跟表格读序一致。把科里奥利力放在同一行。 |
| 156 | [6](http://127.0.0.1:8787/slides.html?course=kin2-5&page=6&mode=full) | 平动参考系的惯性力（1）加速度的合成 | 重力箭头蓝色压在蓝斜面上。减淡底色并抬高下标，写明只讨论平动。 |
| 157 | [7](http://127.0.0.1:8787/slides.html?course=kin2-5&page=7&mode=full) | 平动参考系的惯性力（2）惯性力的引入 | 与上一页共用受力图，移项和定义要成组，突出非惯性系方程。 |
| 158 | [8](http://127.0.0.1:8787/slides.html?course=kin2-5&page=8&mode=full) | 平动参考系中，惯性力有什么性质？ | 两块卡片重复解释惯性。改为来源、方向和反作用三个问题，保留转动情形例外。 |
| 159 | [9](http://127.0.0.1:8787/slides.html?course=kin2-5&page=9&mode=full) | 例1　三棱柱与斜面上的物体 | 图中加速度的小下标贴箭头。把向左和光滑写在一句，明确相对静止。 |
| 160 | [10](http://127.0.0.1:8787/slides.html?course=kin2-5&page=10&mode=full) | 例1　解（1）以地面为参考系 | 合力箭头在物块内不清楚，拉开合力标签，支持力和重力的投影要对齐。 |
| 161 | [11](http://127.0.0.1:8787/slides.html?course=kin2-5&page=11&mode=full) | 例1　解（2）以三棱柱为参考系 | 非惯性系一词被拆行，静止式改为相对加速度，辨认三力组成的三角形。 |
| 162 | [12](http://127.0.0.1:8787/slides.html?course=kin2-5&page=12&mode=full) | 例2　动力摆 | 题设断成五截，车厢受力图在车底线处压住重力，调整吊点和箭头。 |
| 163 | [13](http://127.0.0.1:8787/slides.html?course=kin2-5&page=13&mode=full) | 例2　由稳定偏角测加速度 | 用相对平衡描述稳定偏角，并排展示偏角和加速度。拉力标注随摆杆移动，避免大偏角时被车顶穿过。 |
| 164 | [14](http://127.0.0.1:8787/slides.html?course=kin2-5&page=14&mode=full) | 转动参考系　惯性离心力 | 弹簧随转台投影，力箭头只示方向，大小读数单列。把半径标记与物块错开，讲清匀速共转时的两套方程。 |
| 165 | [15](http://127.0.0.1:8787/slides.html?course=kin2-5&page=15&mode=full) | 本节小结 | 表格出现 F_i，转动系特例写成了一般式。重新排版矢量式并注明匀速共转。 |


<a id="chapter-3"></a>

## 第三章　动量守恒定律和能量守恒定律

### 3-1 质点和质点系的动量定理

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 166 | [1](http://127.0.0.1:8787/slides.html?course=kin3-1&page=1&mode=full) | 开场探究　球碰网前后的速度给定，接触越久，平均力的大小越小吗？ | 平均力曲线对应恒冲量，保留比较功能。避免数字与 m/s 分行。 |
| 167 | [2](http://127.0.0.1:8787/slides.html?course=kin3-1&page=2&mode=full) | 力的累积效应 | 冲量和功两支箭头穿过文字，左支注释被框挡住。按两条路径重画。 |
| 168 | [3](http://127.0.0.1:8787/slides.html?course=kin3-1&page=3&mode=full) | 冲量　质点的动量定理 | 阴影只表达力的分量，纵轴不宜用矢量。把单位配成一行。 |
| 169 | [4](http://127.0.0.1:8787/slides.html?course=kin3-1&page=4&mode=full) | 动量定理 | 初速度下标压在小球上，右侧矢量差缩在一角。分离两幅图，标起点和终点。 |
| 170 | [5](http://127.0.0.1:8787/slides.html?course=kin3-1&page=5&mode=full) | 在每个方向上写出动量定理 | 原图 Δv_x 与 I_x 留有下划线。用分量式与首尾图并排，标出负的纵向分量。 |
| 171 | [6](http://127.0.0.1:8787/slides.html?course=kin3-1&page=6&mode=full) | 质点系的动量定理 | 内外力图太窄，注释几乎读不出。将内力对和边界置于较高图框内。 |
| 172 | [7](http://127.0.0.1:8787/slides.html?course=kin3-1&page=7&mode=full) | 内力相消　两式相加 | 相加后的积分式清楚。末行改为各物体之间可以交换动量。 |
| 173 | [8](http://127.0.0.1:8787/slides.html?course=kin3-1&page=8&mode=full) | 质点系动量定理 | 从求和式到总动量简记，保留矢量和提示与中轴排列。 |
| 174 | [9](http://127.0.0.1:8787/slides.html?course=kin3-1&page=9&mode=full) | 注意　外力和内力 | 内力图复用，缩成缝。突出系统边界，底行提醒换边界会改力的归属。 |
| 175 | [10](http://127.0.0.1:8787/slides.html?course=kin3-1&page=10&mode=full) | 力与时间图上的有向面积 | 恒力变力两图标注贴纵轴，面积不对应下方平均力。给变力图加等面积平均力线。 |
| 176 | [11](http://127.0.0.1:8787/slides.html?course=kin3-1&page=11&mode=full) | 碰撞时间怎样影响平均冲力？ | 两柱面积本来相同，但纵轴穿过地面。分开示意和坐标，保留等冲量的矩形面积。 |
| 177 | [12](http://127.0.0.1:8787/slides.html?course=kin3-1&page=12&mode=full) | 例1　钢球撞钢板 | 冲量一词跨行，条件与所求混在一起。把碰撞时间、正方向和要求的平均冲力分行，对照右图。 |
| 178 | [13](http://127.0.0.1:8787/slides.html?course=kin3-1&page=13&mode=full) | 例1　解 | 冲量图中下标挤，底部数量关系碰边。保持板给球和球给板的冲量正负相反。 |
| 179 | [14](http://127.0.0.1:8787/slides.html?course=kin3-1&page=14&mode=full) | 例2　链条从小孔下落 | 链条示意歧义在初始下垂长度，明确极短初段极限。图用更大标注。 |
| 180 | [15](http://127.0.0.1:8787/slides.html?course=kin3-1&page=15&mode=full) | 例2　解（1）建系统，列方程 | 首句把系统拆开，先交代桌面对堆积段的支持，外力式与动量式同轴。 |
| 181 | [16](http://127.0.0.1:8787/slides.html?course=kin3-1&page=16&mode=full) | 例 2　从静止初态积分到当前状态 | 积分常数省略。在图下补入释放条件与一般解，说明平方根的来源。 |
| 182 | [17](http://127.0.0.1:8787/slides.html?course=kin3-1&page=17&mode=full) | 本节小结 | 表中冲力、下落速率改用公式，保留冲量面积有正负的约定。 |

### 3-2 动量守恒定律

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 183 | [1](http://127.0.0.1:8787/slides.html?course=kin3-2&page=1&mode=full) | 开场探究　两名静止滑冰者互推后，质量大的会滑得更快吗？ | 两条速度线反向延伸，共同过原点，保留零总动量的图例。 |
| 184 | [2](http://127.0.0.1:8787/slides.html?course=kin3-2&page=2&mode=full) | 动量守恒定律的得出 | 零合外力和总动量不变的蕴含关系居中，保留。 |
| 185 | [3](http://127.0.0.1:8787/slides.html?course=kin3-2&page=3&mode=full) | 讨论　关于动量守恒的两点提醒 | 碰撞图下部字号过小，动量箭头的首尾序列读不出。重画速度与动量对照。 |
| 186 | [4](http://127.0.0.1:8787/slides.html?course=kin3-2&page=4&mode=full) | 讨论　分方向守恒 | 炮弹在最高点炸裂，速度与文字叠在一起。把矢量单列于顶端，注明只考察水平分量。 |
| 187 | [5](http://127.0.0.1:8787/slides.html?course=kin3-2&page=5&mode=full) | 讨论　地位与适用范围 | 碰撞时间短不自动推出内力大。强调比较外力冲量和动量变化的量级。 |
| 188 | [6](http://127.0.0.1:8787/slides.html?course=kin3-2&page=6&mode=full) | 例1　原子核的衰变 | 衰变例题的“且”落在句尾，先明确两出射方向垂直，再给大小和单位。 |
| 189 | [7](http://127.0.0.1:8787/slides.html?course=kin3-2&page=7&mode=full) | 例1　用动量矢量图找反冲方向 | 矢量图和“p_e”下划线均难读。标核反冲方向，交代 118° 从何而来。 |
| 190 | [8](http://127.0.0.1:8787/slides.html?course=kin3-2&page=8&mode=full) | 例2　火箭的分离 | 分离前后箭体画成无指向的方块，给出相对速度的方向和质量，下标贴紧符号。 |
| 191 | [9](http://127.0.0.1:8787/slides.html?course=kin3-2&page=9&mode=full) | 例2　解 | 相对速度约束和动量式层次保留，等号改为近似，避免过早舍入。 |
| 192 | [10](http://127.0.0.1:8787/slides.html?course=kin3-2&page=10&mode=full) | 讨论　生活与工程中的动量守恒 | 补齐跳船对照的共同条件，避免把喷气飞机说成无需空气。 |
| 193 | [11](http://127.0.0.1:8787/slides.html?course=kin3-2&page=11&mode=full) | 随堂练习 | 乙与作用力标注重合。把人、施力和观察问题分层居中，保留先猜后判。 |
| 194 | [12](http://127.0.0.1:8787/slides.html?course=kin3-2&page=12&mode=full) | 本节小结 | 表格有一字换行和行高差，压缩四行说明，统一矢量符号。 |

### 3-4 动能定理

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 195 | [1](http://127.0.0.1:8787/slides.html?course=kin3-4&page=1&mode=full) | 开场探究　合力逐渐减小，滑块的动能也会减小吗？ | 合力过零时动能最大，保留可拖拽极值检验。 |
| 196 | [2](http://127.0.0.1:8787/slides.html?course=kin3-4&page=2&mode=full) | 导入　从积分说起 | 极限不能用把求和符号换成积分号代替。说明切向分量和有向面积。 |
| 197 | [3](http://127.0.0.1:8787/slides.html?course=kin3-4&page=3&mode=full) | 恒力做功 | 右图的力分解挤在一角，移除重复推导，标出力与位移的夹角。 |
| 198 | [4](http://127.0.0.1:8787/slides.html?course=kin3-4&page=4&mode=full) | 变力做功 | 面积图纵轴应为切向力，图内箭头旁的角度不清，沿切向显示微段。 |
| 199 | [5](http://127.0.0.1:8787/slides.html?course=kin3-4&page=5&mode=full) | 讨论　功的正负与几个要点 | 编号跳序。先说功的正负和代数和，再说明垂直及路径条件。 |
| 200 | [6](http://127.0.0.1:8787/slides.html?course=kin3-4&page=6&mode=full) | 功的单位与功率 | 功率单位中的马力种类有歧义，去掉无关换算，改用千瓦时检查量纲。 |
| 201 | [7](http://127.0.0.1:8787/slides.html?course=kin3-4&page=7&mode=full) | 例1　小球落入水中 | 图内提前给出运算和答案，重画浸没后受力图，分开浮力与阻力。 |
| 202 | [8](http://127.0.0.1:8787/slides.html?course=kin3-4&page=8&mode=full) | 例1　解 | 保留阻力功的负号，浮力和重力的功应说彼此抵消。核对式改为公式。 |
| 203 | [9](http://127.0.0.1:8787/slides.html?course=kin3-4&page=9&mode=full) | 质点的动能定理 | 切向力和速度箭头叠合。单独排速度，补齐定积分上下限。 |
| 204 | [10](http://127.0.0.1:8787/slides.html?course=kin3-4&page=10&mode=full) | 说明　关于功与动能的三点 | 各惯性系的动能并非必然不同，改为一般会变，保留内力功问题。 |
| 205 | [11](http://127.0.0.1:8787/slides.html?course=kin3-4&page=11&mode=full) | 例2　用动能定理求单摆的速率 | 单摆图字小且泄露速率数值。重画两角和高度差，区分初末位置。 |
| 206 | [12](http://127.0.0.1:8787/slides.html?course=kin3-4&page=12&mode=full) | 例2　解 | 统一两角的初末记号，末式保留近似号和单位。 |
| 207 | [13](http://127.0.0.1:8787/slides.html?course=kin3-4&page=13&mode=full) | 随堂练习 | 内力成对相消和功不一定相消的差别明确，保留先问后答。 |
| 208 | [14](http://127.0.0.1:8787/slides.html?course=kin3-4&page=14&mode=full) | 本节小结 | 首框缺切向分量与矢量点积，表中需限定法向支持力不做功的条件。 |

### 3-5 保守力与非保守力 势能

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 209 | [1](http://127.0.0.1:8787/slides.html?course=kin3-5&page=1&mode=full) | 开场探究　同一弹簧压缩和伸长相同距离，势能差多少？ | 压缩和拉伸在对称位置势能相同。将 20 和单位放在一起。 |
| 210 | [2](http://127.0.0.1:8787/slides.html?course=kin3-5&page=2&mode=full) | 万有引力做功 | 小图中径向和位移关系不明，质点质量与单位矢量分开标。 |
| 211 | [3](http://127.0.0.1:8787/slides.html?course=kin3-5&page=3&mode=full) | 引力做功的积分 | 省去重复的无上下限积分，把径向投影与端点积分对齐。 |
| 212 | [4](http://127.0.0.1:8787/slides.html?course=kin3-5&page=4&mode=full) | 弹性力做功 | 弹簧悬在物块上方，回复力的箭尾并不在物块。重画锚点、自然长和拉伸量。 |
| 213 | [5](http://127.0.0.1:8787/slides.html?course=kin3-5&page=5&mode=full) | 弹性力做功的积分 | 微元矩形里的字挤在一起，重复两行小注。移到斜线旁，保留带符号面积。 |
| 214 | [6](http://127.0.0.1:8787/slides.html?course=kin3-5&page=6&mode=full) | 保守力与非保守力 | 引力、弹力的始末项可以并排比较。统一减号和下标。 |
| 215 | [7](http://127.0.0.1:8787/slides.html?course=kin3-5&page=7&mode=full) | 保守力的判据 | 图上两箭头同向，但第二行写反向闭合。指出回程要把下路径反向走。 |
| 216 | [8](http://127.0.0.1:8787/slides.html?course=kin3-5&page=8&mode=full) | 势能 | 表中势能全是 E_p，下行断字。用三列分别放势能、表达式、零点。 |
| 217 | [9](http://127.0.0.1:8787/slides.html?course=kin3-5&page=9&mode=full) | 保守力的功与势能的关系 | 零点无关的原因是常数相减而消去，改为一行算式验证。 |
| 218 | [10](http://127.0.0.1:8787/slides.html?course=kin3-5&page=10&mode=full) | 势能曲线 | 弹性势能最小点没有落在原点，引力图在小半径处出现平台。按公式重画，三图统一坐标。 |
| 219 | [11](http://127.0.0.1:8787/slides.html?course=kin3-5&page=11&mode=full) | 随堂练习（多选） | 多选题的路径依赖说法太绝对。明确一般情形，选项按行排开。 |
| 220 | [12](http://127.0.0.1:8787/slides.html?course=kin3-5&page=12&mode=full) | 本节小结 | 表格的 E_p 和闭合路径积分换数学排版，保留最后功等于势能减小量。 |

### 3-6 功能原理 机械能守恒定律

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 221 | [1](http://127.0.0.1:8787/slides.html?course=kin3-6&page=1&mode=full) | 开场探究　同一高度出发，摩擦增大，底端的动能去了哪里？ | 动能与内能曲线此消彼长，保留滑动摩擦力调节。 |
| 222 | [2](http://127.0.0.1:8787/slides.html?course=kin3-6&page=2&mode=full) | 质点系的动能定理 | 标作成对的内力跨出系统边界却没有指向另一质点。改画同一直线上的内力对。 |
| 223 | [3](http://127.0.0.1:8787/slides.html?course=kin3-6&page=3&mode=full) | 质点系的功能原理 | 整理三类功的记号，避免把相互作用势能按粒子重复相加。 |
| 224 | [4](http://127.0.0.1:8787/slides.html?course=kin3-6&page=4&mode=full) | 质点系的功能原理 | 机械能定义里动能、势能下标切换到数学排版，结论框减字。 |
| 225 | [5](http://127.0.0.1:8787/slides.html?course=kin3-6&page=5&mode=full) | 机械能守恒定律 | 明确只有保守内力做功是充分条件。强调功的代数和。 |
| 226 | [6](http://127.0.0.1:8787/slides.html?course=kin3-6&page=6&mode=full) | 机械能守恒的意义 | 小球位置和能量柱分散。并列三个位置并用同一零点，速度长度按下落距离的平方根取。 |
| 227 | [7](http://127.0.0.1:8787/slides.html?course=kin3-6&page=7&mode=full) | 随堂练习（单选） | 把压缩时的外力用虚线标在物块外，明确撤力前后的区别。选项单列，摩擦耗能的理由留在最后。 |
| 228 | [8](http://127.0.0.1:8787/slides.html?course=kin3-6&page=8&mode=full) | 例 1　雪橇沿冰道下滑 | 两幅雪橇都悬空。令滑板与冰面相切，坡度只作示意。 |
| 229 | [9](http://127.0.0.1:8787/slides.html?course=kin3-6&page=9&mode=full) | 例1　用摩擦功计算滑行距离 | 斜面朝向与题图不一致且支持力方向错误。转成同向下坡，区分近似与精确路程。 |
| 230 | [10](http://127.0.0.1:8787/slides.html?course=kin3-6&page=10&mode=full) | 例 2　轻弹簧与铅直圆环 | 图中 ∠OPA 标 30°，但三边都是 R，应为 60°。明确等边三角形和高度差。 |
| 231 | [11](http://127.0.0.1:8787/slides.html?course=kin3-6&page=11&mode=full) | 例 2　解 | 左右列缺少来由，标出能量式与 B 点径向式，联立消去速度。 |
| 232 | [12](http://127.0.0.1:8787/slides.html?course=kin3-6&page=12&mode=full) | 能量守恒定律 | 人物小传和定律卡片拥挤。人物贡献一栏，孤立系统条件一栏，摩擦例置底部。 |
| 233 | [13](http://127.0.0.1:8787/slides.html?course=kin3-6&page=13&mode=full) | 能量守恒定律是物理学的基本规律 | 总能量不变需要孤立条件，明确热传递也可改变系统能量。 |
| 234 | [14](http://127.0.0.1:8787/slides.html?course=kin3-6&page=14&mode=full) | 随堂练习（单选） | 红色选项泄露答案，子弹的位移与相对位移图字太小。加清楚的位移参照。 |
| 235 | [15](http://127.0.0.1:8787/slides.html?course=kin3-6&page=15&mode=full) | 随堂练习（多选） | 答案加粗过早。统一选项字重，在理由段才给结论，明确伽利略变换。 |
| 236 | [16](http://127.0.0.1:8787/slides.html?course=kin3-6&page=16&mode=full) | 例3　弯管中相同体积的流体 | 弯管两端压力都指向流体。圆管半径比为 9 比 7，液柱长度和速度箭头都按 49 比 81 绘制，表示同一时间进出体积相等。 |
| 237 | [17](http://127.0.0.1:8787/slides.html?course=kin3-6&page=17&mode=full) | 例 3　解（功能原理在流体上的应用） | 保留压力功、重力功、动能差三步，末式红蓝区分。 |
| 238 | [18](http://127.0.0.1:8787/slides.html?course=kin3-6&page=18&mode=full) | 例3　沿同一流线的伯努利方程 | 水平圆管直径减半，出口速度箭头是入口的四倍。先用流量守恒比速度，再沿同一流线用伯努利方程比压强。 |
| 239 | [19](http://127.0.0.1:8787/slides.html?course=kin3-6&page=19&mode=full) | 宇宙速度（选讲）　近地圆轨道 | 近地圆周运动和实际发射混淆。用近地圆轨道定义速度，保留切向箭头并补半径。 |
| 240 | [20](http://127.0.0.1:8787/slides.html?course=kin3-6&page=20&mode=full) | 第一宇宙速度 | 末式把有限高度的能量等效速度直接等同近地速度。整理近地极限。 |
| 241 | [21](http://127.0.0.1:8787/slides.html?course=kin3-6&page=21&mode=full) | 第二宇宙速度 | “脱离引力作用的范围”不准确，改成二体模型的临界逃逸条件。 |
| 242 | [22](http://127.0.0.1:8787/slides.html?course=kin3-6&page=22&mode=full) | 第三宇宙速度与发射方向 | 不同参考系速度下标难读，地球公转速度方向与半径不垂直。明确相对地球的剩余速度。 |
| 243 | [23](http://127.0.0.1:8787/slides.html?course=kin3-6&page=23&mode=full) | 估算第三宇宙速度 | 四行式子过长。把日心逃逸速度、公转速度和地面速率按求解次序缩短。 |
| 244 | [24](http://127.0.0.1:8787/slides.html?course=kin3-6&page=24&mode=full) | 本节小结 | 表格内残留 W ex 等代码，守恒条件应写功的代数和为零。 |

### 3-7 完全弹性碰撞 完全非弹性碰撞

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 245 | [1](http://127.0.0.1:8787/slides.html?course=kin3-7&page=1&mode=full) | 开场探究　完全非弹性碰撞会耗尽系统的全部动能吗？ | 恢复系数的可拖动读数与能量问句并列。 |
| 246 | [2](http://127.0.0.1:8787/slides.html?course=kin3-7&page=2&mode=full) | 碰撞的一般特征 | 区分典型碰撞力和系统内力之和，用冲量直接解释动量变化。 |
| 247 | [3](http://127.0.0.1:8787/slides.html?course=kin3-7&page=3&mode=full) | 三类碰撞 | 标清等质量、靶球静止的比较条件和部分非弹性一行。 |
| 248 | [4](http://127.0.0.1:8787/slides.html?course=kin3-7&page=4&mode=full) | 例 1　飞船穿过宇宙尘埃 | 放大飞船，标清截面与扫过的距离，题干拆成已知和所求。 |
| 249 | [5](http://127.0.0.1:8787/slides.html?course=kin3-7&page=5&mode=full) | 例 1　解 | 质量微增关系单独成行，积分下限与末行初速对应。 |
| 250 | [6](http://127.0.0.1:8787/slides.html?course=kin3-7&page=6&mode=full) | 例 2　两球对心碰撞 | 更正追赶方向，明确 A 在后，速度下标统一。 |
| 251 | [7](http://127.0.0.1:8787/slides.html?course=kin3-7&page=7&mode=full) | 例 2　解 | 动量和机械能两条路线平行，保留红色编号等式。 |
| 252 | [8](http://127.0.0.1:8787/slides.html?course=kin3-7&page=8&mode=full) | 例 2　解（续） | 说明约去非零冲量这一步的条件。 |
| 253 | [9](http://127.0.0.1:8787/slides.html?course=kin3-7&page=9&mode=full) | 讨论 | 给反弹球的速度箭头留空间，移开分栏线附近的标记。 |
| 254 | [10](http://127.0.0.1:8787/slides.html?course=kin3-7&page=10&mode=full) | 二维完全弹性碰撞 | 放大速度三角形，点积和非零条件分行。 |
| 255 | [11](http://127.0.0.1:8787/slides.html?course=kin3-7&page=11&mode=full) | 本节小结 | 整理表内三种类型，统一脚注与相对速率公式的下标。 |

### 3-9 质心 质心运动定理

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 256 | [1](http://127.0.0.1:8787/slides.html?course=kin3-9&page=1&mode=full) | 开场探究　人沿船板向右走 3 m，对岸也移动 3 m 吗？ | 位移双线过原点，先问相对谁运动再拖动。 |
| 257 | [2](http://127.0.0.1:8787/slides.html?course=kin3-9&page=2&mode=full) | 运动的分解 | 补足均匀重力场和无阻力条件，避免把抛物线说成普遍轨迹。 |
| 258 | [3](http://127.0.0.1:8787/slides.html?course=kin3-9&page=3&mode=full) | 质心　　1　质心的概念 | 绿线表示构造两姿态的分步路径，不应当作真实运动轨迹。 |
| 259 | [4](http://127.0.0.1:8787/slides.html?course=kin3-9&page=4&mode=full) | 质心的位置 | 首次交代总质量的记号，放大质点和位矢标号。 |
| 260 | [5](http://127.0.0.1:8787/slides.html?course=kin3-9&page=5&mode=full) | 质心的位置　分量式 | 求和与积分上下对应，三坐标横向对齐。 |
| 261 | [6](http://127.0.0.1:8787/slides.html?course=kin3-9&page=6&mode=full) | 随堂练习 | 四个矢量选项成对排开，留时间让学生口算中点。 |
| 262 | [7](http://127.0.0.1:8787/slides.html?course=kin3-9&page=7&mode=full) | 说明　质心在几何中心 | 统一四个物体图名的基线。L 板按面积加权。 |
| 263 | [8](http://127.0.0.1:8787/slides.html?course=kin3-9&page=8&mode=full) | 例 2　均匀薄半球壳的质心 | 纠正“半薄球壳”的语序，把极角标注挪离圆弧。 |
| 264 | [9](http://127.0.0.1:8787/slides.html?course=kin3-9&page=9&mode=full) | 例 2　环带的面积和质量 | 消除裸露的下划线，定义面密度，说明只算纵坐标。 |
| 265 | [10](http://127.0.0.1:8787/slides.html?course=kin3-9&page=10&mode=full) | 例2　结果 | 用数学字体表示总质量，与上页环带相联系。 |
| 266 | [11](http://127.0.0.1:8787/slides.html?course=kin3-9&page=11&mode=full) | 质心运动定理 | 标明质量不变，质心位矢图与定义页同尺度。 |
| 267 | [12](http://127.0.0.1:8787/slides.html?course=kin3-9&page=12&mode=full) | 质心运动定理　加速度 | 把内力抵消写成真正的矢量求和。 |
| 268 | [13](http://127.0.0.1:8787/slides.html?course=kin3-9&page=13&mode=full) | 质心运动定理 | 三支外力箭头重新相加，合力和加速度同向，避免图式矛盾。 |
| 269 | [14](http://127.0.0.1:8787/slides.html?course=kin3-9&page=14&mode=full) | 例3　弹丸在最高点炸裂 | 题页只示意第二块出发方向，不先给出落点。 |
| 270 | [15](http://127.0.0.1:8787/slides.html?course=kin3-9&page=15&mode=full) | 例3　解 | 解页给出完整轨迹和射程，区分从第一块与发射点量起的距离。 |
| 271 | [16](http://127.0.0.1:8787/slides.html?course=kin3-9&page=16&mode=full) | 总结　运动的分解 | 将无对应关系的三列改成平动、转动和合成的三个问题。 |
| 272 | [17](http://127.0.0.1:8787/slides.html?course=kin3-9&page=17&mode=full) | 例4　匀速提链条 | 标清线密度、匀速和链节刚离地的条件，放大链条。 |
| 273 | [18](http://127.0.0.1:8787/slides.html?course=kin3-9&page=18&mode=full) | 例4　解 | 把提起段的质心高度写成一整行，图中整条链的质心改用与公式一致的大写 C。 |
| 274 | [19](http://127.0.0.1:8787/slides.html?course=kin3-9&page=19&mode=full) | 例4　结果 | 用数学式标注匀速条件，并说明额外拉力项的来历。 |
| 275 | [20](http://127.0.0.1:8787/slides.html?course=kin3-9&page=20&mode=full) | 本节小结 | 按质心定位、动力学、内力作用和两个算例收束。 |

### 3-10 对称性与守恒律

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 276 | [1](http://127.0.0.1:8787/slides.html?course=kin3-10&page=1&mode=full) | 开场探究　离原点同样远，绕原点转动会改变势能吗？ | 等半径转动，实线和虚线分别呈现各向同性与各向异性。 |
| 277 | [2](http://127.0.0.1:8787/slides.html?course=kin3-10&page=2&mode=full) | 对称性 | 雪花、圆和蝴蝶三图同列，分别指认离散转动、连续转动和反射。 |
| 278 | [3](http://127.0.0.1:8787/slides.html?course=kin3-10&page=3&mode=full) | 变换与对称性 | 分三组解释变换、对称和旋转例子，避免把旋转对称叫作轴对称。 |
| 279 | [4](http://127.0.0.1:8787/slides.html?course=kin3-10&page=4&mode=full) | 对称性与守恒律 | 表中用具体操作取代重复的术语，强调连续性。 |
| 280 | [5](http://127.0.0.1:8787/slides.html?course=kin3-10&page=5&mode=full) | 空间平移不变性与动量守恒 | 将 A 移离绿色箭杆，势能增量按微小位移书写。 |
| 281 | [6](http://127.0.0.1:8787/slides.html?course=kin3-10&page=6&mode=full) | 空间平移不变性　两种移法 | 与上一页对齐，第二次移动明确负号来自位移方向。 |
| 282 | [7](http://127.0.0.1:8787/slides.html?course=kin3-10&page=7&mode=full) | 由对称性到动量守恒 | 点积推出向量相反需位移任意，补出这一句。 |
| 283 | [8](http://127.0.0.1:8787/slides.html?course=kin3-10&page=8&mode=full) | 推广到多粒子系统 | 保留分方向守恒，限定两两相互作用模型。 |
| 284 | [9](http://127.0.0.1:8787/slides.html?course=kin3-10&page=9&mode=full) | 时间平移不变性与能量守恒 | 标出简谐振子的示例条件，能量图例加上下标。 |
| 285 | [10](http://127.0.0.1:8787/slides.html?course=kin3-10&page=10&mode=full) | 思想实验　如果重力随时间变化 | 分开水库高度与昼夜条件，避免上下库的重力加速度各不相同的误读。 |
| 286 | [11](http://127.0.0.1:8787/slides.html?course=kin3-10&page=11&mode=full) | 随堂练习 | 题干与后出现的提示分两区，四项在两列中按列阅读。 |
| 287 | [12](http://127.0.0.1:8787/slides.html?course=kin3-10&page=12&mode=full) | 本节小结 | 把笼统口诀换成辨别连续对称性的具体问题。 |


<a id="chapter-4"></a>

## 第四章　刚体转动和流体运动

### 4-1 刚体的定轴转动

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 288 | [1](http://127.0.0.1:8787/slides.html?course=kin4-1&page=1&mode=full) | 开场探究　同一轮子转过相同角度，轮缘和半径中点谁走得远？ | 两曲线代表轮缘和半径中点，先比较相同时刻再改变时间。 |
| 289 | [2](http://127.0.0.1:8787/slides.html?course=kin4-1&page=2&mode=full) | 刚体模型 | 把刚体理想化条件和不变距离写成短句，避免割裂的行尾。 |
| 290 | [3](http://127.0.0.1:8787/slides.html?course=kin4-1&page=3&mode=full) | 平动 | 平动用线段方向不变来界定，三条轨迹是平移关系。 |
| 291 | [4](http://127.0.0.1:8787/slides.html?course=kin4-1&page=4&mode=full) | 转动 | 用垂直纸面转轴标记，原图的竖轴和面内圆弧冲突。 |
| 292 | [5](http://127.0.0.1:8787/slides.html?course=kin4-1&page=5&mode=full) | 定轴转动的特点 | 排除轴上静止点，分清角量和线量大小。 |
| 293 | [6](http://127.0.0.1:8787/slides.html?course=kin4-1&page=6&mode=full) | 角坐标 | 图中顺时针的是角位移。把角坐标、带符号角位移、路程分清。 |
| 294 | [7](http://127.0.0.1:8787/slides.html?course=kin4-1&page=7&mode=full) | 角速度 | 两式之间强调方向和转速大小的区别。 |
| 295 | [8](http://127.0.0.1:8787/slides.html?course=kin4-1&page=8&mode=full) | 角速度的方向 | 原图把角速度画在圆面内。改成正、反转的俯视图和立体图配对。 |
| 296 | [9](http://127.0.0.1:8787/slides.html?course=kin4-1&page=9&mode=full) | 角加速度 | 加速、减速与两个角量同反向对照，保留正转加速示意。 |
| 297 | [10](http://127.0.0.1:8787/slides.html?course=kin4-1&page=10&mode=full) | 随堂练习 | 题目选项与提示分步，右下框区分自由刚体和定轴。 |
| 298 | [11](http://127.0.0.1:8787/slides.html?course=kin4-1&page=11&mode=full) | 匀变速转动公式 | 直线与转动的对应表全部使用数学字体。 |
| 299 | [12](http://127.0.0.1:8787/slides.html?course=kin4-1&page=12&mode=full) | 角量与线量的关系 | 重画相切的速度及向内、切向的加速度。分量相加须落在合矢量端点。 |
| 300 | [13](http://127.0.0.1:8787/slides.html?course=kin4-1&page=13&mode=full) | 例1　电动机转子的起动 | 将电机参数与三个所求量排成左右两列。 |
| 301 | [14](http://127.0.0.1:8787/slides.html?course=kin4-1&page=14&mode=full) | 例1　解（1）（2） | 把近似值写成约等，补积分结果再取数值。 |
| 302 | [15](http://127.0.0.1:8787/slides.html?course=kin4-1&page=15&mode=full) | 例1　解（3） | 指数内保留无量纲比值，解释起动时斜率最大。 |
| 303 | [16](http://127.0.0.1:8787/slides.html?course=kin4-1&page=16&mode=full) | 例2　角加速度与时间成正比 | 转每分先换转每秒，再乘以二倍圆周率，保留逐行推导。 |
| 304 | [17](http://127.0.0.1:8787/slides.html?course=kin4-1&page=17&mode=full) | 例2　解 | 常数、角速度、转角、圈数四步自上而下，末式突出三万转。 |
| 305 | [18](http://127.0.0.1:8787/slides.html?course=kin4-1&page=18&mode=full) | 随堂练习　飞轮上的两点 | 清除下划线，半径关系并入放大的飞轮图，给出三类量的比较依据。 |
| 306 | [19](http://127.0.0.1:8787/slides.html?course=kin4-1&page=19&mode=full) | 本节小结 | 总结用数学下标和导数，转速与角速度分量不混用。 |

### 4-2 力矩 转动定律 转动惯量

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 307 | [1](http://127.0.0.1:8787/slides.html?course=kin4-2&page=1&mode=full) | 开场探究　两个砝码都外移后，同样的力矩会产生多大角加速度？ | 半径滑杆与角加速度曲线并列，先让学生判断半径加倍的结果。 |
| 308 | [2](http://127.0.0.1:8787/slides.html?course=kin4-2&page=2&mode=full) | 想一想　静止的条件 | 将判断选项并排，让学生先作答。揭晓时补一幅力偶图，两个力的作用线相隔 d，转动效果同向。 |
| 309 | [3](http://127.0.0.1:8787/slides.html?course=kin4-2&page=3&mode=full) | 力矩 | 重画力臂的垂足，角标紧贴力与位矢延长线的夹角。 |
| 310 | [4](http://127.0.0.1:8787/slides.html?course=kin4-2&page=4&mode=full) | 力矩　不在转动平面内的力 | 让轴向和平面分量闭合成平行四边形，力的作用点回到圆盘上。 |
| 311 | [5](http://127.0.0.1:8787/slides.html?course=kin4-2&page=5&mode=full) | 力矩　合力矩 | 定轴计算相加的是轴向分量，不能把所有力矩都画成沿轴。 |
| 312 | [6](http://127.0.0.1:8787/slides.html?course=kin4-2&page=6&mode=full) | 力矩　内力矩 | 分开共线内力的两个箭头，保留等大反向的关系。 |
| 313 | [7](http://127.0.0.1:8787/slides.html?course=kin4-2&page=7&mode=full) | 转动定律　推导 | 显示完整圆盘，把质量元放回盘面并明确切向投影。 |
| 314 | [8](http://127.0.0.1:8787/slides.html?course=kin4-2&page=8&mode=full) | 转动定律　推导（续） | 用求和公式写出内力矩抵消，接上转动惯量定义。 |
| 315 | [9](http://127.0.0.1:8787/slides.html?course=kin4-2&page=9&mode=full) | 转动定律 | 区分轴向标量关系与一般矢量关系。 |
| 316 | [10](http://127.0.0.1:8787/slides.html?course=kin4-2&page=10&mode=full) | 转动惯量 | 定义放左、影响因素放右，换轴提醒置于底部。 |
| 317 | [11](http://127.0.0.1:8787/slides.html?course=kin4-2&page=11&mode=full) | 转动惯量　计算方法 | 离散求和与连续积分上下对应，留出解释体元的空间。 |
| 318 | [12](http://127.0.0.1:8787/slides.html?course=kin4-2&page=12&mode=full) | 转动惯量与哪些因素有关 | 影响因素改为总质量、分布、轴的位置和方向。 |
| 319 | [13](http://127.0.0.1:8787/slides.html?course=kin4-2&page=13&mode=full) | 例2　细棒绕中心轴 | 用有向坐标取质量元，标清中心、全长与积分范围。 |
| 320 | [14](http://127.0.0.1:8787/slides.html?course=kin4-2&page=14&mode=full) | 平行轴定理 | 同一组平行轴内比较，图中两轴与公式下标一致。 |
| 321 | [15](http://127.0.0.1:8787/slides.html?course=kin4-2&page=15&mode=full) | 例2　续　细棒绕端点轴 | 同一根棒用同一比例，端点值是中心值的四倍。 |
| 322 | [16](http://127.0.0.1:8787/slides.html?course=kin4-2&page=16&mode=full) | 例3　滑轮与两物块 | 修复悬空的绳端和偏心的吊块，滑轮与绳相切。 |
| 323 | [17](http://127.0.0.1:8787/slides.html?course=kin4-2&page=17&mode=full) | 例3　解　隔离法 | 标明转动正方向和两边张力，按物体排方程。 |
| 324 | [18](http://127.0.0.1:8787/slides.html?course=kin4-2&page=18&mode=full) | 例3　解　结果 | 等效质量及两段张力使用真正的数学下标。 |
| 325 | [19](http://127.0.0.1:8787/slides.html?course=kin4-2&page=19&mode=full) | 例3　解（2） | 区分水平面上的滑块与两端都悬挂的装置，保留轻滑轮极限。 |
| 326 | [20](http://127.0.0.1:8787/slides.html?course=kin4-2&page=20&mode=full) | 例4　细杆绕铰链倒下 | 移动铰链标记，说明微扰后朝哪个方向转。 |
| 327 | [21](http://127.0.0.1:8787/slides.html?course=kin4-2&page=21&mode=full) | 例4　解　角加速度 | 注明角加速度递增的角度范围，补足定轴转动惯量。 |
| 328 | [22](http://127.0.0.1:8787/slides.html?course=kin4-2&page=22&mode=full) | 例4　解　角速度 | 从小角度静止释放取极限，避免严格竖直静止自行倒下。 |
| 329 | [23](http://127.0.0.1:8787/slides.html?course=kin4-2&page=23&mode=full) | 随堂练习　两种拉法 | 选项出现时不提前显示答案，用两次操作中的张力来引导。 |
| 330 | [24](http://127.0.0.1:8787/slides.html?course=kin4-2&page=24&mode=full) | 本节小结 | 统一力矩、转动定律、平行轴公式的点乘叉乘与下标。 |

### 4-3 角动量 角动量守恒定律

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 331 | [1](http://127.0.0.1:8787/slides.html?course=kin4-3&page=1&mode=full) | 开场探究　收臂时角动量守恒，转动动能也守恒吗？ | 收臂时转动动能的反比例曲线直接引出守恒量的辨别。 |
| 332 | [2](http://127.0.0.1:8787/slides.html?course=kin4-3&page=2&mode=full) | 两条平行的线索 | 补上冲量、冲量矩和变化量的矢量符号。 |
| 333 | [3](http://127.0.0.1:8787/slides.html?course=kin4-3&page=3&mode=full) | 质点的角动量 | 强调相对参考点定义，换点后未必改变数值。 |
| 334 | [4](http://127.0.0.1:8787/slides.html?course=kin4-3&page=4&mode=full) | 角动量　大小与方向 | 角动量大小用角速率，代数分量可带符号。 |
| 335 | [5](http://127.0.0.1:8787/slides.html?course=kin4-3&page=5&mode=full) | 为什么需要角动量 | 重画对径的两个质量元。动量相消，绕轴角动量同向。 |
| 336 | [6](http://127.0.0.1:8787/slides.html?course=kin4-3&page=6&mode=full) | 质点的角动量定理（相对惯性系中固定点 O） | 给乘积求导的消项写明固定参考点与平行矢量。 |
| 337 | [7](http://127.0.0.1:8787/slides.html?course=kin4-3&page=7&mode=full) | 角动量定理　表述 | 用匹配的积分式和增量表示时间累积。 |
| 338 | [8](http://127.0.0.1:8787/slides.html?course=kin4-3&page=8&mode=full) | 质点的角动量守恒定律 | 注明合力矩为零时，非零角动量才有方向。 |
| 339 | [9](http://127.0.0.1:8787/slides.html?course=kin4-3&page=9&mode=full) | 例1　圆环上的小球 | 分开半径和角度标记，画清位置 B 的切线。 |
| 340 | [10](http://127.0.0.1:8787/slides.html?course=kin4-3&page=10&mode=full) | 例1　解（一） | 取顺时针为正，明确角度从水平线量起。 |
| 341 | [11](http://127.0.0.1:8787/slides.html?course=kin4-3&page=11&mode=full) | 例1　解（二） | 把换元写在积分上方，角速率与角动量结果分列两行。 |
| 342 | [12](http://127.0.0.1:8787/slides.html?course=kin4-3&page=12&mode=full) | 刚体定轴转动的角动量 | 在圆柱上底面标出质量元、轴到质量元的距离和切向速度。左栏从角动量的轴向分量推到转动惯量。 |
| 343 | [13](http://127.0.0.1:8787/slides.html?course=kin4-3&page=13&mode=full) | 刚体定轴转动的角动量定理 | 可变转动惯量对应的求导要同时包含两项。 |
| 344 | [14](http://127.0.0.1:8787/slides.html?course=kin4-3&page=14&mode=full) | 积分形式 | 区分刚体和各部分以同一角速度绕轴运动的系统。 |
| 345 | [15](http://127.0.0.1:8787/slides.html?course=kin4-3&page=15&mode=full) | 定轴转动的角动量守恒 | 把守恒条件和转动惯量变化的范围限定在同一固定轴。 |
| 346 | [16](http://127.0.0.1:8787/slides.html?course=kin4-3&page=16&mode=full) | 讨论 | 冲击近似守恒看合外力矩的时间积分，删去不当的内外力矩比较。 |
| 347 | [17](http://127.0.0.1:8787/slides.html?course=kin4-3&page=17&mode=full) | 应用：收臂加速 | 修复左端裁切和旋转箭头压标题，半径减半与惯量变成四分之一一致。 |
| 348 | [18](http://127.0.0.1:8787/slides.html?course=kin4-3&page=18&mode=full) | 例3　小虫在细杆上爬行 | 标明虫、杆等质量与垂直纸面的轴，消除原先的质量矛盾。 |
| 349 | [19](http://127.0.0.1:8787/slides.html?course=kin4-3&page=19&mode=full) | 例3　解（一）碰撞瞬间 | 冲量矩忽略的条件与碰撞后的共同转速依次显示。 |
| 350 | [20](http://127.0.0.1:8787/slides.html?course=kin4-3&page=20&mode=full) | 例3　解（二）维持恒定 ω | 说明恒角速度爬行公式适用到何时，径向速度不能一直取正。 |
| 351 | [21](http://127.0.0.1:8787/slides.html?course=kin4-3&page=21&mode=full) | 例4　跳板弹人 | 跳板一端的人应接触板，标高从落脚点量起。 |
| 352 | [22](http://127.0.0.1:8787/slides.html?course=kin4-3&page=22&mode=full) | 例4　解 | 先用碰撞后的共同端点速率，再计算离板后的上升高度。 |
| 353 | [23](http://127.0.0.1:8787/slides.html?course=kin4-3&page=23&mode=full) | 随堂练习　收臂之后 | 解释收臂后转动动能的增加来自做功，回应封面。 |
| 354 | [24](http://127.0.0.1:8787/slides.html?course=kin4-3&page=24&mode=full) | 本节小结 | 矢量定理和轴向投影分区，列明守恒的前提。 |

### 4-4 力矩做功 刚体绕定轴转动的动能定理

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 355 | [1](http://127.0.0.1:8787/slides.html?course=kin4-4&page=1&mode=full) | 开场探究　力矩做功 | 避免在“转动”一词中间换行，力矩做功与动能定理分行。 |
| 356 | [2](http://127.0.0.1:8787/slides.html?course=kin4-4&page=2&mode=full) | 两条平行的线索 | 把功的两种积分写成点积和轴向力矩乘角位移，左右对照。 |
| 357 | [3](http://127.0.0.1:8787/slides.html?course=kin4-4&page=3&mode=full) | 力矩做功 | 以固定点为圆心重画微小位移，分离切向力箭头和路径。 |
| 358 | [4](http://127.0.0.1:8787/slides.html?course=kin4-4&page=4&mode=full) | 力矩的功 | 显式写出恒力矩下的角位移差，说明正负功。 |
| 359 | [5](http://127.0.0.1:8787/slides.html?course=kin4-4&page=5&mode=full) | 力矩的功率 | 补上点积和非零角速度条件，区分转速与角速度。 |
| 360 | [6](http://127.0.0.1:8787/slides.html?course=kin4-4&page=6&mode=full) | 转动动能 | 质量元速率与转动动能分步写全下标。 |
| 361 | [7](http://127.0.0.1:8787/slides.html?course=kin4-4&page=7&mode=full) | 刚体定轴转动的动能定理 | 解释角变量换元过程，保留功和动能增量的逐项对照。 |
| 362 | [8](http://127.0.0.1:8787/slides.html?course=kin4-4&page=8&mode=full) | 讨论　三个系统的守恒情况 | 圆锥摆关于悬点的角动量矢量一般不守恒，改为竖直分量并注明碰撞阶段。 |
| 363 | [9](http://127.0.0.1:8787/slides.html?course=kin4-4&page=9&mode=full) | 例　子弹射入悬挂杆 | 补画嵌入杆的质量随杆上升的位置，避开角标和杆。 |
| 364 | [10](http://127.0.0.1:8787/slides.html?course=kin4-4&page=10&mode=full) | 例　解（一）碰撞段 | 两部分转动惯量使用相同下标格式，碰后角速度单独成行。 |
| 365 | [11](http://127.0.0.1:8787/slides.html?course=kin4-4&page=11&mode=full) | 例　解（二）摆动段 | 把碰撞和摆动的连接量写清楚，用量纲及角度极限核对。 |
| 366 | [12](http://127.0.0.1:8787/slides.html?course=kin4-4&page=12&mode=full) | 随堂练习　两发子弹射入圆盘 | 说明圆盘已有初始转速，否则不能推出角速率减小。 |
| 367 | [13](http://127.0.0.1:8787/slides.html?course=kin4-4&page=13&mode=full) | 本节小结 | 将功、功率、动能及三种定律按求什么量重新组织。 |

### 4-5 刚体的平面平行运动

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 368 | [1](http://127.0.0.1:8787/slides.html?course=kin4-5&page=1&mode=full) | 开场探究　车轮向右纯滚动时，轮缘各点对地速率相同吗？ | 轮缘速率曲线在接地点和最高点给出可比较的读数。 |
| 369 | [2](http://127.0.0.1:8787/slides.html?course=kin4-5&page=2&mode=full) | 平面平行运动 | 强调质心平动与绕质心转动是同时发生的分解。 |
| 370 | [3](http://127.0.0.1:8787/slides.html?course=kin4-5&page=3&mode=full) | 绕质心轴的转动 | 逐行对齐绕质心的力矩、转动惯量与角加速度下标。 |
| 371 | [4](http://127.0.0.1:8787/slides.html?course=kin4-5&page=4&mode=full) | 平面平行运动的动能 | 消除重复的纯文本公式，展示交叉项为零的原因。 |
| 372 | [5](http://127.0.0.1:8787/slides.html?course=kin4-5&page=5&mode=full) | 纯滚动 | 说明纯滚动速率关系的正号约定，比较同质量、同速率圆环和圆盘。 |
| 373 | [6](http://127.0.0.1:8787/slides.html?course=kin4-5&page=6&mode=full) | 势能与四个基本式子 | 去除表格空格子，把四个方程各配适用条件。 |
| 374 | [7](http://127.0.0.1:8787/slides.html?course=kin4-5&page=7&mode=full) | 例1　绳绕圆盘下落 | 使张力箭尾落在接触点，半径标号移离圆周。 |
| 375 | [8](http://127.0.0.1:8787/slides.html?course=kin4-5&page=8&mode=full) | 例1　解 | 选好向下和顺时针正向，绳速约束只写一次。 |
| 376 | [9](http://127.0.0.1:8787/slides.html?course=kin4-5&page=9&mode=full) | 例1　结果 | 把平动与转动式串起来，修复张力公式裸下划线。 |
| 377 | [10](http://127.0.0.1:8787/slides.html?course=kin4-5&page=10&mode=full) | 例2　圆盘沿斜面纯滚动 | 重画错误地嵌在斜面内的圆盘。两位置相切，速度平行斜面。 |
| 378 | [11](http://127.0.0.1:8787/slides.html?course=kin4-5&page=11&mode=full) | 例2　解 | 注明两位置质心降低量，区分末速与到达时间。 |
| 379 | [12](http://127.0.0.1:8787/slides.html?course=kin4-5&page=12&mode=full) | 例3　圆柱在木板上滚动 | 给摩擦力规定有向正号，图中力臂与假定方向一致。 |
| 380 | [13](http://127.0.0.1:8787/slides.html?course=kin4-5&page=13&mode=full) | 例3　解（2）木板可动 | 将木板受力、圆柱转动及无滑动约束分组，列明该问撤去作用在圆柱上的力。 |
| 381 | [14](http://127.0.0.1:8787/slides.html?course=kin4-5&page=14&mode=full) | 本节小结 | 小结容易误读成两部分能量平分。用接触点的相对速度把平动、转动两组方程连接起来。 |

### 4-6 刚体的进动

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 382 | [1](http://127.0.0.1:8787/slides.html?course=kin4-6&page=1&mode=full) | 开场探究　同一陀螺自转变快，它的进动也会变快吗？ | 改变自转角动量，直接比较同一力矩下的慢进动角速度。 |
| 383 | [2](http://127.0.0.1:8787/slides.html?course=kin4-6&page=2&mode=full) | 进动的描述 | 补全被裁掉的进动圆，进动角速度放回竖轴，自转沿斜轴。 |
| 384 | [3](http://127.0.0.1:8787/slides.html?course=kin4-6&page=3&mode=full) | 进动的力学分析 | 标出高速、慢进动条件，角动量近似式用约等号。 |
| 385 | [4](http://127.0.0.1:8787/slides.html?course=kin4-6&page=4&mode=full) | 为什么只改方向 | 角动量两端点在同一进动椭圆上，说明垂直的是微分极限。 |
| 386 | [5](http://127.0.0.1:8787/slides.html?course=kin4-6&page=5&mode=full) | 进动角速度 | 区分角动量矢量的变化率与大小的变化率。 |
| 387 | [6](http://127.0.0.1:8787/slides.html?course=kin4-6&page=6&mode=full) | 讨论 | 抵消非零倾角因子后保留慢进动近似号。 |
| 388 | [7](http://127.0.0.1:8787/slides.html?course=kin4-6&page=7&mode=full) | 判断进动方向 | 从叉积与角动量方向判断进动，不能只看支点高低。 |
| 389 | [8](http://127.0.0.1:8787/slides.html?course=kin4-6&page=8&mode=full) | 结论与类比 | 对比表明确区分改变速度方向和改变角动量方向的条件。 |
| 390 | [9](http://127.0.0.1:8787/slides.html?course=kin4-6&page=9&mode=full) | 进动现象的应用 | 区分无外力矩时的定向与有外力矩的进动。 |
| 391 | [10](http://127.0.0.1:8787/slides.html?course=kin4-6&page=10&mode=full) | 地球的岁差（进动） | 地轴倾角画在地轴与黄道法线之间，赤道随地轴倾斜。 |
| 392 | [11](http://127.0.0.1:8787/slides.html?course=kin4-6&page=11&mode=full) | 随堂练习 | 把条件相同、角速度加倍的比例关系写清，答案在选项之后。 |
| 393 | [12](http://127.0.0.1:8787/slides.html?course=kin4-6&page=12&mode=full) | 本节小结 | 按稳定慢进动的前提归纳角动量、力矩和方向。 |

### 4-7 流体 伯努利方程

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 394 | [1](http://127.0.0.1:8787/slides.html?course=kin4-7&page=1&mode=full) | 开场探究　水平水管变细，稳流时狭窄处的静压为什么会降低？ | 按面积比调节管径，压差曲线在等截面处过零。 |
| 395 | [2](http://127.0.0.1:8787/slides.html?course=kin4-7&page=2&mode=full) | 理想流体与流线 | 纠正图中疏密标签颠倒，把箭头逐一对准流线。 |
| 396 | [3](http://127.0.0.1:8787/slides.html?course=kin4-7&page=3&mode=full) | 流体的连续性方程 | 等深二维流管的截面积减半，速度箭头长度加倍。 |
| 397 | [4](http://127.0.0.1:8787/slides.html?course=kin4-7&page=4&mode=full) | 连续性方程的表述 | 用定流量条件说明缩口增速，避免忽略供水改变。 |
| 398 | [5](http://127.0.0.1:8787/slides.html?course=kin4-7&page=5&mode=full) | 伯努利方程　选取研究对象 | 同色标出两段等体积液柱，分开压强与速度的标记。两处高度和长度都能在图上找到对应刻度。 |
| 399 | [6](http://127.0.0.1:8787/slides.html?course=kin4-7&page=6&mode=full) | 压强差做的功 | 两段位移沿用上图的 Δℓ 记号。先读入口与出口做功的符号，再用等体积关系合并两项。 |
| 400 | [7](http://127.0.0.1:8787/slides.html?course=kin4-7&page=7&mode=full) | 由功能关系得到伯努利方程 | 显示体积与质量的换算，写明沿同一流线的适用条件。 |
| 401 | [8](http://127.0.0.1:8787/slides.html?course=kin4-7&page=8&mode=full) | 水平流管的情形 | 把压强解释为压强做功项，标明每单位体积的量纲。 |
| 402 | [9](http://127.0.0.1:8787/slides.html?course=kin4-7&page=9&mode=full) | 应用 | 喷雾器吸管伸入液面以下，开口水箱高度标到孔心，两例文字各对准图。 |
| 403 | [10](http://127.0.0.1:8787/slides.html?course=kin4-7&page=10&mode=full) | 随堂练习　水管的粗细 | 细处速度在提示后揭示，限制比较压强的条件。 |
| 404 | [11](http://127.0.0.1:8787/slides.html?course=kin4-7&page=11&mode=full) | 本节小结 | 方程用分式、上下标，下一课指向实际相邻讲次。 |

### 4-8 万有引力的牛顿命题

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 405 | [1](http://127.0.0.1:8787/slides.html?course=kin4-8&page=1&mode=full) | 开场探究　均匀薄球壳内部的引力场为零，引力势也为零吗？ | 从壳内恒势和壳外递增的图线引导学生区分场强与势。 |
| 406 | [2](http://127.0.0.1:8787/slides.html?course=kin4-8&page=2&mode=full) | 两个命题 | 把命题一说准，球壳定理由平方反比定律推出。 |
| 407 | [3](http://127.0.0.1:8787/slides.html?course=kin4-8&page=3&mode=full) | 引力与引力势能 | 给径向单位矢量规定起点，避免裸露的下划线。 |
| 408 | [4](http://127.0.0.1:8787/slides.html?course=kin4-8&page=4&mode=full) | 球壳与质点间的引力 | 原细环平面平行于 OP，环上各点并不等距。重画为垂直 OP 的纬圈。 |
| 409 | [5](http://127.0.0.1:8787/slides.html?course=kin4-8&page=5&mode=full) | 细环的面积与质量 | 积分元沿环带宽度取，面积、质量和势能按行排列。 |
| 410 | [6](http://127.0.0.1:8787/slides.html?course=kin4-8&page=6&mode=full) | 积分（换成对 s 积分） | 标清换元导数和两个积分限对应的最近、最远距离。 |
| 411 | [7](http://127.0.0.1:8787/slides.html?course=kin4-8&page=7&mode=full) | 球壳定理 | 外部等效质点之外，回答开场的壳内零场和恒势问题。 |
| 412 | [8](http://127.0.0.1:8787/slides.html?course=kin4-8&page=8&mode=full) | 匀质球体之间的引力 | 注明两球不相交，去掉公式中多余撇号。 |
| 413 | [9](http://127.0.0.1:8787/slides.html?course=kin4-8&page=9&mode=full) | 椭圆轨道的论证 | 重画极坐标速度图，让正角方向垂直于径向，两分量首尾闭合。 |
| 414 | [10](http://127.0.0.1:8787/slides.html?course=kin4-8&page=10&mode=full) | 两条守恒律 | 注明固定力心近似和非零角动量，补出面积速度表达式。 |
| 415 | [11](http://127.0.0.1:8787/slides.html?course=kin4-8&page=11&mode=full) | 圆锥曲线轨道（以近心点方向为极轴） | 轨道分类缺少直观比较。将能量和偏心率按开闭分栏列清，补一张同力心、同近心距的四种轨道图。 |
| 416 | [12](http://127.0.0.1:8787/slides.html?course=kin4-8&page=12&mode=full) | 本节小结 | 区分平方反比假设、球对称叠加和轨道类型。 |

### 4-9 经典力学的成就和局限性

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 417 | [1](http://127.0.0.1:8787/slides.html?course=kin4-9&page=1&mode=full) | 开场探究　若要求动量的相对误差小于 1%，速度达到 0.2c 时还能用 m₀v 吗？ | 以相对误差作为低速近似尺度，保留一百分之一判断问题。 |
| 418 | [2](http://127.0.0.1:8787/slides.html?course=kin4-9&page=2&mode=full) | 三次革命性的挑战 | 区分相对论、量子化与经典体系本身可能出现的混沌。 |
| 419 | [3](http://127.0.0.1:8787/slides.html?course=kin4-9&page=3&mode=full) | 经典力学的时空观 | 用同时事件和间距表述绝对时空，避免所有读数不变的误导。 |
| 420 | [4](http://127.0.0.1:8787/slides.html?course=kin4-9&page=4&mode=full) | 狭义相对论的时空观 | 用具体事件的空间、时间间隔解释惯性系差异。 |
| 421 | [5](http://127.0.0.1:8787/slides.html?course=kin4-9&page=5&mode=full) | 高速运动时速度的相对性 | 统一上下标与撇号，低速极限用近似号。 |
| 422 | [6](http://127.0.0.1:8787/slides.html?course=kin4-9&page=6&mode=full) | 高速运动时的动量与质量 | 以不变质量和洛伦兹因子为主式，交代旧质量记法。 |
| 423 | [7](http://127.0.0.1:8787/slides.html?course=kin4-9&page=7&mode=full) | 高速运动时的动能 | 缩短嵌套分式，区分精确式、低速展开、保留首项。 |
| 424 | [8](http://127.0.0.1:8787/slides.html?course=kin4-9&page=8&mode=full) | 质量与能量的关系 | 区分静能和总能，用相同质量物体的运动作对照。 |
| 425 | [9](http://127.0.0.1:8787/slides.html?course=kin4-9&page=9&mode=full) | 确定性与随机性 | 用同一确定映射的两条近初值轨迹取代布朗折线。 |
| 426 | [10](http://127.0.0.1:8787/slides.html?course=kin4-9&page=10&mode=full) | 能量的连续性与量子化 | 去掉图中未排版的公式，量子谐振子基态高于势阱最低点半个能量间隔。 |
| 427 | [11](http://127.0.0.1:8787/slides.html?course=kin4-9&page=11&mode=full) | 量子力学的建立 | 跃迁和不确定关系写成可读数学式，标清发射条件。 |
| 428 | [12](http://127.0.0.1:8787/slides.html?course=kin4-9&page=12&mode=full) | 本节小结 | 把笼统评价换成速度尺度、束缚态和初值精度三个判断。 |


<a id="chapter-5"></a>

## 第五章　静电场

### 5-1 电荷 库仑定律

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 429 | [1](http://127.0.0.1:8787/slides.html?course=kin5-1&page=1&mode=full) | 开场探究　两正电荷相距 3 cm，第三个电荷放在哪里才能受力平衡？ | 两个带正电的源以力曲线交点预告第三电荷的平衡位置。 |
| 430 | [2](http://127.0.0.1:8787/slides.html?course=kin5-1&page=2&mode=full) | 本章路线 | 补入缺少的 5-4 油滴实验，路线按问题而非重复的标题展开。 |
| 431 | [3](http://127.0.0.1:8787/slides.html?course=kin5-1&page=3&mode=full) | 电荷的量子化 | 将净电荷取值与图中零电荷一致，元电荷取三位有效数字。 |
| 432 | [4](http://127.0.0.1:8787/slides.html?course=kin5-1&page=4&mode=full) | 量子化的两点说明 | 台阶图说明观测尺度的影响，上下图保持相同方向。 |
| 433 | [5](http://127.0.0.1:8787/slides.html?course=kin5-1&page=5&mode=full) | 电荷守恒定律 | 电荷守恒例子明确电子从玻璃棒移到丝绸。 |
| 434 | [6](http://127.0.0.1:8787/slides.html?course=kin5-1&page=6&mode=full) | 点电荷模型 | 距离从电荷中心量到观察点，图中物体尺寸要明显小于观察距离。 |
| 435 | [7](http://127.0.0.1:8787/slides.html?course=kin5-1&page=7&mode=full) | 库仑定律 | 标量力大小加绝对值，右栏明确介电常数的位置。 |
| 436 | [8](http://127.0.0.1:8787/slides.html?course=kin5-1&page=8&mode=full) | 库仑力的方向 | 修复斥力箭头裁切，说明力和单位向量的双下标约定。 |
| 437 | [9](http://127.0.0.1:8787/slides.html?course=kin5-1&page=9&mode=full) | 静电力的叠加原理 | 两支分力严格沿源电荷与试探电荷连线，增大下标字号。 |
| 438 | [10](http://127.0.0.1:8787/slides.html?course=kin5-1&page=10&mode=full) | 例1　氢原子中的两个力 | 原稿把引力计算结果放在公式之前。按静电力和引力两列分别列式、代值，再比大小。 |
| 439 | [11](http://127.0.0.1:8787/slides.html?course=kin5-1&page=11&mode=full) | 例2　第三个电荷的平衡位置 | 图中不提前给两段距离的解，箭头下标与正试探电荷一致。 |
| 440 | [12](http://127.0.0.1:8787/slides.html?course=kin5-1&page=12&mode=full) | 本节小结 | 总结把力的大小和含符号的矢量式分开写。 |

### 5-2 电场强度

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 441 | [1](http://127.0.0.1:8787/slides.html?course=kin5-2&page=1&mode=full) | 开场探究　在均匀带正电的圆环轴线上，哪里场最强？ | 开场曲线用有符号轴向场强，便于找出对称的两个极值。 |
| 442 | [2](http://127.0.0.1:8787/slides.html?course=kin5-2&page=2&mode=full) | 静电场 | 用正试探电荷讲清受力方向，图区分力和场的作用。 |
| 443 | [3](http://127.0.0.1:8787/slides.html?course=kin5-2&page=3&mode=full) | 电场强度的定义 | 定义、场源与试探电荷分区，强调同一场点上正负电荷受力相反。 |
| 444 | [4](http://127.0.0.1:8787/slides.html?course=kin5-2&page=4&mode=full) | 为什么场强与试探电荷无关？ | 原右缘截去力的下标和等号，移动箭头并对齐两种矢量。 |
| 445 | [5](http://127.0.0.1:8787/slides.html?course=kin5-2&page=5&mode=full) | 点电荷的场强 | 正负场源的箭头改用同样的半径，说明单位向量的方向。 |
| 446 | [6](http://127.0.0.1:8787/slides.html?course=kin5-2&page=6&mode=full) | 场强叠加原理 | 叠加式保留矢量符号，连续情形的微元用公式排版。 |
| 447 | [7](http://127.0.0.1:8787/slides.html?course=kin5-2&page=7&mode=full) | 例1　电偶极子 | 定义页标出两电荷中点，说明远场距离从哪里量。 |
| 448 | [8](http://127.0.0.1:8787/slides.html?course=kin5-2&page=8&mode=full) | 例1　电偶极子的远场 | 两种方位用同高度双栏，给出近似条件，避免对照结果挤入讲解。 |
| 449 | [9](http://127.0.0.1:8787/slides.html?course=kin5-2&page=9&mode=full) | 例2　均匀带电直线 | 图中把两段电荷元间距标为 dx，改画等长小段和垂距 a。 |
| 450 | [10](http://127.0.0.1:8787/slides.html?course=kin5-2&page=10&mode=full) | 例2　无限长直线的场强 | 量距线从场线中移开，说明 1/a 的适用范围。 |
| 451 | [11](http://127.0.0.1:8787/slides.html?course=kin5-2&page=11&mode=full) | 例3　圆环轴线上的场强 | 轴向侧视图标出半径、斜距与夹角，轴分量用带下标的公式。 |
| 452 | [12](http://127.0.0.1:8787/slides.html?course=kin5-2&page=12&mode=full) | 例4　圆盘轴线上的场强 | 画出环带宽度、半径和法向距离，明确取轴线正半轴。 |
| 453 | [13](http://127.0.0.1:8787/slides.html?course=kin5-2&page=13&mode=full) | 电场线 | 三类场线等高展示，图例对齐便于比较方向。 |
| 454 | [14](http://127.0.0.1:8787/slides.html?course=kin5-2&page=14&mode=full) | 电场线的性质 | 四条性质的条件补全，导体表面一项注明静电平衡。 |
| 455 | [15](http://127.0.0.1:8787/slides.html?course=kin5-2&page=15&mode=full) | 本节小结 | 总结中区分偶极远场和点电荷，给典型场配上距离标度。 |

### 5-3 电场强度通量 高斯定理

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 456 | [1](http://127.0.0.1:8787/slides.html?course=kin5-3&page=1&mode=full) | 开场探究　把正电荷移到球外，净通量和球面各点的场强会怎样变化？ | 题名分两行很清楚，球外移电荷的提问与滑杆同屏。保留双栏。 |
| 457 | [2](http://127.0.0.1:8787/slides.html?course=kin5-3&page=2&mode=full) | 电场线（复习） | 电场线第③项和密度条件折行松散，收短表述，拉开主图与提示的层次。 |
| 458 | [3](http://127.0.0.1:8787/slides.html?course=kin5-3&page=3&mode=full) | 电场强度通量 | 法线和场线的夹角应从同一面元读出。把贴顶的 E 移回箭头旁。 |
| 459 | [4](http://127.0.0.1:8787/slides.html?course=kin5-3&page=4&mode=full) | 通量的正负与闭合面 | 法线 n 容易被看作蓝箭头的标记。分开法线与穿入、穿出方向。 |
| 460 | [5](http://127.0.0.1:8787/slides.html?course=kin5-3&page=5&mode=full) | 有向立体角 | 左栏到底，右下留白大。把点的位置判断放在立体角图下。 |
| 461 | [6](http://127.0.0.1:8787/slides.html?course=kin5-3&page=6&mode=full) | 高斯定理 | 高斯面图和总通量公式相称，保留同心构图，统一三点的行首间隔。 |
| 462 | [7](http://127.0.0.1:8787/slides.html?course=kin5-3&page=7&mode=full) | 证明（球面情形） | 半径消去是论证落点，末句压成一行，留出停顿。 |
| 463 | [8](http://127.0.0.1:8787/slides.html?course=kin5-3&page=8&mode=full) | 证明（任意闭合面） | 内外电荷分图清楚。缩短末段，引出求和式时不把公式挤到孤行。 |
| 464 | [9](http://127.0.0.1:8787/slides.html?course=kin5-3&page=9&mode=full) | 高斯定理说明什么 | 右边两框重复讲有源和无源。分别展示两条高斯定律，让学生直接比较。 |
| 465 | [10](http://127.0.0.1:8787/slides.html?course=kin5-3&page=10&mode=full) | 应用①　均匀带电球壳 | 用单层带电球面表示薄壳，内外虚线标出高斯面。先说明球对称性，再从零通量推出壳内场强为零。 |
| 466 | [11](http://127.0.0.1:8787/slides.html?course=kin5-3&page=11&mode=full) | 应用①　均匀带电球体 | 与上页保持相同的球心和半径。按体积比求包围电荷，分别标出场强在球内增长、球外衰减的规律。 |
| 467 | [12](http://127.0.0.1:8787/slides.html?course=kin5-3&page=12&mode=full) | 应用②　无限长均匀带电柱壳 | 薄柱壳与选取的同轴高斯面可辨。保留侧面、底面分别列式。 |
| 468 | [13](http://127.0.0.1:8787/slides.html?course=kin5-3&page=13&mode=full) | 应用③　无限大带电平面 | 场强符号盖在箭头尖上，面积 S 写在带电面。移至药盒底面。 |
| 469 | [14](http://127.0.0.1:8787/slides.html?course=kin5-3&page=14&mode=full) | 两平行带电板 | 板外抵消箭头对比度不足，图下放电容应用并补足忽略边缘的条件。 |
| 470 | [15](http://127.0.0.1:8787/slides.html?course=kin5-3&page=15&mode=full) | 用高斯定理的四步 | 四步卡片上下边线不齐，第一行对齐，换掉末框泛泛的鼓励语。 |
| 471 | [16](http://127.0.0.1:8787/slides.html?course=kin5-3&page=16&mode=full) | 例　无限长带电圆柱体 | 内外圆柱图中的 r 与投影线相交，分别标出实际半径和高斯面。 |
| 472 | [17](http://127.0.0.1:8787/slides.html?course=kin5-3&page=17&mode=full) | 本节小结 | 右列标题说三个结果却列四项。明确分组，半径依赖逐行对齐。 |

### 5-4 密立根油滴实验

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 473 | [1](http://127.0.0.1:8787/slides.html?course=kin5-4&page=1&mode=full) | 开场探究　同一颗带负电的油滴，怎样从匀速下降调到悬停，再调到上升？ | 封面注明负电油滴与向下为正，电压扫描能演示悬停点。 |
| 474 | [2](http://127.0.0.1:8787/slides.html?course=kin5-4&page=2&mode=full) | 为什么还要单独测量元电荷？ | 比荷图直观区分已知的比值和仍未知的电荷、质量，不预告实验数值。 |
| 475 | [3](http://127.0.0.1:8787/slides.html?course=kin5-4&page=3&mode=full) | 实验装置 | 原图把实验装置画成受力图，改为喷雾、极板小孔、光源和显微镜的观察路径。 |
| 476 | [4](http://127.0.0.1:8787/slides.html?course=kin5-4&page=4&mode=full) | 无电场时的终端速度 | 撤去无场图中的极性标志。重力和阻力等长反向，避开极板。 |
| 477 | [5](http://127.0.0.1:8787/slides.html?course=kin5-4&page=5&mode=full) | 加电场：第二个速度 | 上升图中电场力须平衡重力和阻力之和，三箭头分开标注。 |
| 478 | [6](http://127.0.0.1:8787/slides.html?course=kin5-4&page=6&mode=full) | 由两次测速求电荷量 | 原算式在左边而说明居中，按消元顺序对齐并给悬停校验。 |
| 479 | [7](http://127.0.0.1:8787/slides.html?course=kin5-4&page=7&mode=full) | 数据处理：估计共同电量单位 | 标明数据为示例，表头区分无量纲商值与带单位的电荷量。 |
| 480 | [8](http://127.0.0.1:8787/slides.html?course=kin5-4&page=8&mode=full) | 结果与意义 | 把电荷量的测量近似与国际单位制定义值用不同层次呈现。 |
| 481 | [9](http://127.0.0.1:8787/slides.html?course=kin5-4&page=9&mode=full) | 本节小结 | 两次终速与电荷量公式保留一列，右列注明检验条件和测量意义。 |

### 5-5 环路定理 电势能

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 482 | [1](http://127.0.0.1:8787/slides.html?course=kin5-5&page=1&mode=full) | 开场探究　正试探电荷靠近还是远离正点电荷时，静电力做正功？ | 两条功与能量增量曲线围绕零线对称，先读横轴再判断正负。 |
| 483 | [2](http://127.0.0.1:8787/slides.html?course=kin5-5&page=2&mode=full) | 点电荷场中静电力做的功 | 在位移元旁画出径向投影，标出场强方向。积分的出发式和只含径向距离的结果沿同一左缘读。 |
| 484 | [3](http://127.0.0.1:8787/slides.html?course=kin5-5&page=3&mode=full) | 结果只与两端位置有关 | 强调回到起点而非坐标原点，同球面与回路是两种特例。 |
| 485 | [4](http://127.0.0.1:8787/slides.html?course=kin5-5&page=4&mode=full) | 换一条路径，结果不变 | 为路径图补始末半径与行进方向，解释横向分量为何没有贡献。 |
| 486 | [5](http://127.0.0.1:8787/slides.html?course=kin5-5&page=5&mode=full) | 推广到任意带电体 | 把叠加推理的公式、结论、连续分布推广按顺序分层。 |
| 487 | [6](http://127.0.0.1:8787/slides.html?course=kin5-5&page=6&mode=full) | 静电场的环路定理 | 环流公式居中，区分闭合积分路径和不闭合的场线。 |
| 488 | [7](http://127.0.0.1:8787/slides.html?course=kin5-5&page=7&mode=full) | 环路定理的等价表述与推论 | 前三条等价与第四条推论明确分开，保留末行逆命题提醒。 |
| 489 | [8](http://127.0.0.1:8787/slides.html?course=kin5-5&page=8&mode=full) | 电势能 | 两种功的正负左右并列，势能公式作为共同依据。 |
| 490 | [9](http://127.0.0.1:8787/slides.html?course=kin5-5&page=9&mode=full) | 点电荷场的电势能 | 零点选取在前，符号判断和电势定义在后，顺序清晰。 |
| 491 | [10](http://127.0.0.1:8787/slides.html?course=kin5-5&page=10&mode=full) | 电势能属于相互作用的系统 | 用系统归属作标题，结尾直接预告用单位电荷定义电势。 |

### 5-6 电势

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 492 | [1](http://127.0.0.1:8787/slides.html?course=kin5-6&page=1&mode=full) | 开场探究　两个等量异号点电荷之间，电势为零的位置，场强也为零吗？ | 封面以零电势处的场强发问，图中可直接读出零点。 |
| 493 | [2](http://127.0.0.1:8787/slides.html?course=kin5-6&page=2&mode=full) | 电势差 | 电势差定义、单位、功和降低量的符号依次出现，留出手写方向。 |
| 494 | [3](http://127.0.0.1:8787/slides.html?course=kin5-6&page=3&mode=full) | 几种常见的电势差 | 按量级读表，配两个可以口算的倍率，删减表下重复叙述。 |
| 495 | [4](http://127.0.0.1:8787/slides.html?course=kin5-6&page=4&mode=full) | 点电荷的电势 | 同心等势球和径向箭头原本被截断，扩大图框并标清两类线。 |
| 496 | [5](http://127.0.0.1:8787/slides.html?course=kin5-6&page=5&mode=full) | 电势的叠加 | 提示叠加的是带符号的标量，补全负梯度的数学排版。 |
| 497 | [6](http://127.0.0.1:8787/slides.html?course=kin5-6&page=6&mode=full) | 求电势的两种方法 | 将两方法与零点选择分开，给出无限长直线不能以无穷远为零的原因。 |
| 498 | [7](http://127.0.0.1:8787/slides.html?course=kin5-6&page=7&mode=full) | 例1　玻尔氢原子 | 区分电势、电子势能、总能量与电离能，电荷换算改用近似号。 |
| 499 | [8](http://127.0.0.1:8787/slides.html?course=kin5-6&page=8&mode=full) | 例2　均匀带电圆环轴线上的电势 | 补圆环轴线几何图，明确各电荷元到 P 的距离相等。把环心电势最大与场强为零并排对照。 |
| 500 | [9](http://127.0.0.1:8787/slides.html?course=kin5-6&page=9&mode=full) | 例3　均匀带电圆盘轴线上的电势 | 沿用上一页的视角，突出圆盘中的细环。远场近似放在主积分下方，以点电荷结果校验。 |
| 501 | [10](http://127.0.0.1:8787/slides.html?course=kin5-6&page=10&mode=full) | 电势、电势差、电势能与功 | 表后用电荷反号检验四个量的归属，腾出底部空间。 |
| 502 | [11](http://127.0.0.1:8787/slides.html?course=kin5-6&page=11&mode=full) | 本节小结 | 把下一节梯度式换为矢量公式，结合等势方向预习。 |

### 5-7 场强与电势梯度

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 503 | [1](http://127.0.0.1:8787/slides.html?course=kin5-7&page=1&mode=full) | 开场探究　电势沿 x 方向的斜率为零，能断定该点没有电场吗？ | 封面两分量可独立读数，便于由横轴斜率为零引出偏导。 |
| 504 | [2](http://127.0.0.1:8787/slides.html?course=kin5-7&page=2&mode=full) | 等势面 | 相邻等势面电势差相等是读疏密的前提，文字顺序恰当。 |
| 505 | [3](http://127.0.0.1:8787/slides.html?course=kin5-7&page=3&mode=full) | 电场线为什么垂直于等势面？ | 同心球重画为等电势差，场强非零处分清切向和法向。 |
| 506 | [4](http://127.0.0.1:8787/slides.html?course=kin5-7&page=4&mode=full) | 沿等势面移动：不做功 | 去掉穿过场源的场强箭头，另画一点处的切向位移与正交标记。 |
| 507 | [5](http://127.0.0.1:8787/slides.html?course=kin5-7&page=5&mode=full) | 电势梯度 | 法向正方向写在微分式之前，指出负号所代表的物理方向。 |
| 508 | [6](http://127.0.0.1:8787/slides.html?course=kin5-7&page=6&mode=full) | 直角坐标下的分量式 | 三个偏导同排，替换无关的课程进度说法，注明求导时固定其余坐标。 |
| 509 | [7](http://127.0.0.1:8787/slides.html?course=kin5-7&page=7&mode=full) | 由场求势，还是由势求场？ | 积分式明确有限参考点，说明通过微分不能恢复势的加法常量。 |
| 510 | [8](http://127.0.0.1:8787/slides.html?course=kin5-7&page=8&mode=full) | 例　由电势求场强 | 原来三个分量等号左右漂移。改为左对齐，右侧补等势线及其法线上的场强箭头。 |
| 511 | [9](http://127.0.0.1:8787/slides.html?course=kin5-7&page=9&mode=full) | 例　圆环轴线：梯度法验证 | 把电势和轴向场强沿同一横坐标作图，结合环心处的斜率与左右两侧的正负检查导数。 |
| 512 | [10](http://127.0.0.1:8787/slides.html?course=kin5-7&page=10&mode=full) | 本节小结 | 下一节两个矢量积排成公式，避免字母被误读成标量。 |

### 5-8 静电场中的电偶极子

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 513 | [1](http://127.0.0.1:8787/slides.html?course=kin5-8&page=1&mode=full) | 开场探究　偶极矩与匀强电场同向和反向时力矩都为零，哪个位置更稳定？ | 图中以逆时针为正，力矩曲线与势能斜率相反，保留负角区间。 |
| 514 | [2](http://127.0.0.1:8787/slides.html?course=kin5-8&page=2&mode=full) | 匀强电场中的力矩 | 力臂和力箭头留边，文字列区分质心运动与转动。 |
| 515 | [3](http://127.0.0.1:8787/slides.html?course=kin5-8&page=3&mode=full) | 电偶极子在匀强电场中所受的力矩 | 用入纸面符号标识力矩，补足右手定则的方向信息。 |
| 516 | [4](http://127.0.0.1:8787/slides.html?course=kin5-8&page=4&mode=full) | 偶极子在电场中的电势能 | 图、式和文字统一用 W 表示电势能。曲线在 90° 处过零，左右端标出势能极值。 |
| 517 | [5](http://127.0.0.1:8787/slides.html?course=kin5-8&page=5&mode=full) | 三个特殊位置 | 表中区分力矩为零与稳定平衡，补充热运动和阻尼的条件。 |
| 518 | [6](http://127.0.0.1:8787/slides.html?course=kin5-8&page=6&mode=full) | 小电偶极子在非匀强电场中的合力 | 右图原合力比两力之差长，重画渐密场线与按比例相减的三个箭头。 |
| 519 | [7](http://127.0.0.1:8787/slides.html?course=kin5-8&page=7&mode=full) | 这些结论用在哪里 | 三类应用卡片按分子机制组织，底部替换笼统感叹。 |
| 520 | [8](http://127.0.0.1:8787/slides.html?course=kin5-8&page=8&mode=full) | 本节小结 | 两列按匀强场和非匀强场比较，明确取向条件和章节连接。 |


<a id="chapter-6"></a>

## 第六章　静电场中的导体与电介质

### 6-1 静电场中的导体

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 521 | [1](http://127.0.0.1:8787/slides.html?course=kin6-1&page=1&mode=full) | 开场探究　一个中性孤立的封闭导体壳，能把腔内电荷的影响完全挡住吗？ | 封面中性孤立壳的两个斜率相反，用接地条件引出不同结论。 |
| 522 | [2](http://127.0.0.1:8787/slides.html?course=kin6-1&page=2&mode=full) | 静电平衡 | 原中性导体只画正号且箭头越界，按球在匀强外场中的感应场重画。 |
| 523 | [3](http://127.0.0.1:8787/slides.html?course=kin6-1&page=3&mode=full) | 推论一　导体是等势体 | 内部两点与电势差积分相对应，保留等势面的虚线标识。 |
| 524 | [4](http://127.0.0.1:8787/slides.html?course=kin6-1&page=4&mode=full) | 推论二　表面外侧没有切向电场 | 切向假设与法向实际场分色，明确外侧场强表达式的介质条件。 |
| 525 | [5](http://127.0.0.1:8787/slides.html?course=kin6-1&page=5&mode=full) | 电荷分布在哪里 | 高斯面完全位于金属内，结论按可以任取小体积递进。 |
| 526 | [6](http://127.0.0.1:8787/slides.html?course=kin6-1&page=6&mode=full) | 尖端放电 | 注明场强大小与面电荷密度绝对值的关系，保持尖端和缓变区比较。 |
| 527 | [7](http://127.0.0.1:8787/slides.html?course=kin6-1&page=7&mode=full) | 空腔导体（腔内无电荷） | 用同一等势边界和无源条件推得腔内无场，避免仅由零通量推断。 |
| 528 | [8](http://127.0.0.1:8787/slides.html?course=kin6-1&page=8&mode=full) | 空腔内有电荷 +q | 正负电荷各贴在相应的球面上，符号数量相等。绿色高斯面完整地画在金属内，便于从零场推得内壁电荷。 |
| 529 | [9](http://127.0.0.1:8787/slides.html?course=kin6-1&page=9&mode=full) | 静电屏蔽 | 以有外场的球壳示意外侧场线弯曲，区分屏蔽外场和屏蔽内部电荷。 |
| 530 | [10](http://127.0.0.1:8787/slides.html?course=kin6-1&page=10&mode=full) | 本节小结 | 空腔内外总电荷和接地条件分列，避免把接地视为屏蔽外场的前提。 |

### 6-2 静电场中的电介质

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 531 | [1](http://127.0.0.1:8787/slides.html?course=kin6-2&page=1&mode=full) | 开场探究　平行板间填满介质，场强就一定变小吗？ | 定电荷和定电压两条曲线同轴，足以引出填充介质的边界条件。 |
| 532 | [2](http://127.0.0.1:8787/slides.html?course=kin6-2&page=2&mode=full) | 与导体对比 | 原结论框从介和质中间换行，改用导体、介质两行比较。 |
| 533 | [3](http://127.0.0.1:8787/slides.html?course=kin6-2&page=3&mode=full) | 两类分子 | 放大分子正负中心示意，左右配对，避免图注重复和化学式错位。 |
| 534 | [4](http://127.0.0.1:8787/slides.html?course=kin6-2&page=4&mode=full) | 位移极化（无极分子） | 配对画出加场前后的电子云与正电中心，局部场公式放在图左。撤场条件紧跟在公式之后。 |
| 535 | [5](http://127.0.0.1:8787/slides.html?course=kin6-2&page=5&mode=full) | 取向极化（有极分子） | 用两组长度相同的偶极子对比无偏取向和部分取向，保留与外场反向的分子，避免误读为整齐排列。 |
| 536 | [6](http://127.0.0.1:8787/slides.html?course=kin6-2&page=6&mode=full) | 极化的结果：束缚电荷 | 介质图被挤到右下，负极板旁场强向上有误。改为并排内容并区分外场与退极化场。 |
| 537 | [7](http://127.0.0.1:8787/slides.html?course=kin6-2&page=7&mode=full) | 极化强度 P | 定义式上下留白合适，单位、体元尺度、表面电荷关系依次阅读。 |
| 538 | [8](http://127.0.0.1:8787/slides.html?course=kin6-2&page=8&mode=full) | 介质中的场 | 以固定自由电荷和平行板完整填充为条件，回到封面比较恒压情况。 |
| 539 | [9](http://127.0.0.1:8787/slides.html?course=kin6-2&page=9&mode=full) | 常见介质的相对介电常数（静态近似） | 表头改用数学下标，注明静态近似值及材料条件影响。 |
| 540 | [10](http://127.0.0.1:8787/slides.html?course=kin6-2&page=10&mode=full) | 本节小结 | 极化强度和束缚面电荷的特殊关系注明取向，结尾引出电位移矢量。 |

### 6-3 电位移 有介质时的高斯定理

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 541 | [1](http://127.0.0.1:8787/slides.html?course=kin6-3&page=1&mode=full) | 开场探究　固定板上的自由电荷后，改变介质，电位移的两部分怎样重新分配？ | 封面让学生核算两条曲线之和，定义先于数值结论。 |
| 542 | [2](http://127.0.0.1:8787/slides.html?course=kin6-3&page=2&mode=full) | 哪些电荷贡献电通量？ | 把窄小的结论框拓宽，写清束缚电荷与极化通量的符号。 |
| 543 | [3](http://127.0.0.1:8787/slides.html?course=kin6-3&page=3&mode=full) | 电位移矢量 D | 区分电位移定义与线性各向同性介质本构关系的适用条件。 |
| 544 | [4](http://127.0.0.1:8787/slides.html?course=kin6-3&page=4&mode=full) | 有介质时的高斯定理 | 先列电位移通量定理，再强调通量和局部场的区别。 |
| 545 | [5](http://127.0.0.1:8787/slides.html?course=kin6-3&page=5&mode=full) | D、E、P 三者的关系 | 在线性关系出现处标明各向同性，保留各向异性反例。 |
| 546 | [6](http://127.0.0.1:8787/slides.html?course=kin6-3&page=6&mode=full) | 例1　介质中的点电荷 | 复用同心球面视角，把箭头明确标成电位移。先用球对称性，再引入相对介电常数求场强。 |
| 547 | [7](http://127.0.0.1:8787/slides.html?course=kin6-3&page=7&mode=full) | 例2　平行板间填满介质 | 补柱形高斯面的截面图，指出三个面的通量。电位移和场强公式在同列给出。 |
| 548 | [8](http://127.0.0.1:8787/slides.html?course=kin6-3&page=8&mode=full) | 本节小结 | 把电容的预告框展开为一整行，说明介质充满的条件。 |

### 6-4 电容 电容器

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 549 | [1](http://127.0.0.1:8787/slides.html?course=kin6-4&page=1&mode=full) | 开场探究　同样体积的介质填入平行板间，铺齐一半厚度，还是塞满一半面积，电容更大？ | 相同体积的两种填法在曲线上分开，起点相同可先做极限检验。 |
| 550 | [2](http://127.0.0.1:8787/slides.html?course=kin6-4&page=2&mode=full) | 孤立导体的电容 | 定义框加宽，解释单位电势变化对应的电荷量，避免电荷在行间拆开。 |
| 551 | [3](http://127.0.0.1:8787/slides.html?course=kin6-4&page=3&mode=full) | 电容器 | 说明两极板带电量相反，区分板间电压和单个导体的电势。 |
| 552 | [4](http://127.0.0.1:8787/slides.html?course=kin6-4&page=4&mode=full) | 平行板电容器 | 明确极板净电荷密度和忽略边缘条件，保留平行的场强箭头。 |
| 553 | [5](http://127.0.0.1:8787/slides.html?course=kin6-4&page=5&mode=full) | 圆柱形电容器（同轴） | 同轴截面重新定位内、外半径，径向场箭头不再穿过半径标签。 |
| 554 | [6](http://127.0.0.1:8787/slides.html?course=kin6-4&page=6&mode=full) | 球形电容器 | 两半径用不同方向量取，补足孤立球和窄间隙近似的介质条件。 |
| 555 | [7](http://127.0.0.1:8787/slides.html?course=kin6-4&page=7&mode=full) | 例　一半厚度填介质 | 分层图中场强在两层内不同，改用分段箭头并写出半面积的并联结果。 |
| 556 | [8](http://127.0.0.1:8787/slides.html?course=kin6-4&page=8&mode=full) | 串联 | 接通导线与极板之间的空隙，将串联的电荷与分压对应。 |
| 557 | [9](http://127.0.0.1:8787/slides.html?course=kin6-4&page=9&mode=full) | 并联 | 放大并联支路图，突出公共节点与等电压条件。 |
| 558 | [10](http://127.0.0.1:8787/slides.html?course=kin6-4&page=10&mode=full) | 本节小结 | 原右上小框字密、底部问题换行不自然，改为等高双栏和全宽问题。 |

### 6-5 静电场的能量 能量密度

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 559 | [1](http://127.0.0.1:8787/slides.html?course=kin6-5&page=1&mode=full) | 开场探究　缓慢拉开平行板，电场能一定增加吗？ | 封面固定电荷与固定电压分支标识完整，强调图中只比较电容器储能。 |
| 560 | [2](http://127.0.0.1:8787/slides.html?course=kin6-5&page=2&mode=full) | 充电要多少功 | 在积分旁补电压随电荷增加的三角形面积图，解释系数二分之一。 |
| 561 | [3](http://127.0.0.1:8787/slides.html?course=kin6-5&page=3&mode=full) | 三种等价写法 | 三种等价写法在同一轴线上，对照控制变量选公式。 |
| 562 | [4](http://127.0.0.1:8787/slides.html?course=kin6-5&page=4&mode=full) | 板间距改变，储能如何变化？ | 配对画出保持电量时板距加倍的情形。相同的场强箭头和不同的着色体积对应外力做功。 |
| 563 | [5](http://127.0.0.1:8787/slides.html?course=kin6-5&page=5&mode=full) | 能量密度 | 明确体积和电势符号，注明能量密度的线性本构条件。 |
| 564 | [6](http://127.0.0.1:8787/slides.html?course=kin6-5&page=6&mode=full) | 例　球形电容器的储能 | 高亮两同心球之间的薄球壳，标注体积元。让半径和积分上下限都能在图中定位。 |
| 565 | [7](http://127.0.0.1:8787/slides.html?course=kin6-5&page=7&mode=full) | 例　同轴电缆的储能 | 恢复前一节的同轴截面，单位长度电容和储能两式靠左。下方区分储能和损耗。 |
| 566 | [8](http://127.0.0.1:8787/slides.html?course=kin6-5&page=8&mode=full) | 本节小结 | 加回固定电荷的条件，注明下一节理想恒压源充电的能量分配。 |

### 6-6 电容器的充放电

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 567 | [1](http://127.0.0.1:8787/slides.html?course=kin6-6&page=1&mode=full) | 开场探究　电容器充到最终电压的一半时，已储存最终能量的几成？ | 开场的储能读数与电压曲线同轴，用一半电压和四分之一能量对照。 |
| 568 | [2](http://127.0.0.1:8787/slides.html?course=kin6-6&page=2&mode=full) | 充电电路 | 充电电路页缺电路图，加上闭合开关、电流方向和电源极性。 |
| 569 | [3](http://127.0.0.1:8787/slides.html?course=kin6-6&page=3&mode=full) | 充电规律 | 给两个指数表达式配同一时间轴，检查初值和终值。 |
| 570 | [4](http://127.0.0.1:8787/slides.html?course=kin6-6&page=4&mode=full) | 时间常数 τ = RC | 时间常数表格原来明显左偏，居中并讲清百分比对应电荷而非能量。 |
| 571 | [5](http://127.0.0.1:8787/slides.html?course=kin6-6&page=5&mode=full) | 放电 | 与充电图同尺度画出断开电源后的闭合放电路径，解释电流负号。 |
| 572 | [6](http://127.0.0.1:8787/slides.html?course=kin6-6&page=6&mode=full) | 这些规律用在哪里 | 应用中的滤波和延时配以可判断的实验量，避免泛称。 |
| 573 | [7](http://127.0.0.1:8787/slides.html?course=kin6-6&page=7&mode=full) | 本节小结 | 用完整条件限定一半耗散的结论，保留电阻改变时间尺度的提醒。 |

### 6-7 静电的应用

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 574 | [1](http://127.0.0.1:8787/slides.html?course=kin6-7&page=1&mode=full) | 开场探究　两颗电荷量相同、半径不同的尘粒，都进入匀强电场。哪一颗横向漂移更快？ | 封面在同电荷量和相同场强下比较两种半径的横向终速。 |
| 575 | [2](http://127.0.0.1:8787/slides.html?course=kin6-7&page=2&mode=full) | ① 静电除尘 | 补上负电颗粒在收尘极与放电极之间的偏移方向，区分气流与电场力。 |
| 576 | [3](http://127.0.0.1:8787/slides.html?course=kin6-7&page=3&mode=full) | ② 静电喷涂 | 用喷雾路径示意边缘覆盖，文字说明背面覆盖并非必然。 |
| 577 | [4](http://127.0.0.1:8787/slides.html?course=kin6-7&page=4&mode=full) | ③ 静电复印 | 按一套固定极性的方案，画曝光后留下的电荷图像及墨粉位置。 |
| 578 | [5](http://127.0.0.1:8787/slides.html?course=kin6-7&page=5&mode=full) | ④ 静电的危害与防护 | 放电现象与防护目的分组，减少散列短句。 |
| 579 | [6](http://127.0.0.1:8787/slides.html?course=kin6-7&page=6&mode=full) | 本节小结 | 把本章知识脉络与磁场预习分开排，避免小结和预告重复。 |


<a id="chapter-7"></a>

## 第七章　恒定磁场

### 7-1 磁场 磁感应强度

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 580 | [1](http://127.0.0.1:8787/slides.html?course=kin7-1&page=1&mode=full) | 开场探究　粒子速率不变，只转动入射方向，用测得的磁力怎样确定磁感应强度？ | 比较同速电子和质子的磁力，图线只表示大小，方向需另外判断。 |
| 581 | [2](http://127.0.0.1:8787/slides.html?course=kin7-1&page=2&mode=full) | 本章路线 | 路线图覆盖到第 7-9 节铁磁质，按场源与作用两条主线整理。 |
| 582 | [3](http://127.0.0.1:8787/slides.html?course=kin7-1&page=3&mode=full) | 基本磁现象 | 原吸斥箭头覆盖磁极字母，图中分开异名、同名和通电偏转。 |
| 583 | [4](http://127.0.0.1:8787/slides.html?course=kin7-1&page=4&mode=full) | 磁场 | 磁铁内部方向原画在磁铁外，重画有明确内外回路的磁感线。 |
| 584 | [5](http://127.0.0.1:8787/slides.html?course=kin7-1&page=5&mode=full) | 磁感线的性质 | 把直导线右手定则画为端视图，标明出纸面电流及环绕方向。 |
| 585 | [6](http://127.0.0.1:8787/slides.html?course=kin7-1&page=6&mode=full) | 磁感应强度 | 原图中向上的速度叉乘向右的磁场应入纸面，明确正负电荷两种方向。 |
| 586 | [7](http://127.0.0.1:8787/slides.html?course=kin7-1&page=7&mode=full) | 洛伦兹力 | 给磁场叉号布满轨道周围，标明电子受力、半径、圆心和速度。 |
| 587 | [8](http://127.0.0.1:8787/slides.html?course=kin7-1&page=8&mode=full) | 带电粒子在匀强磁场中的三种运动 | 三种运动条件和轨道依次上下对齐，在同一顺序中对比。 |
| 588 | [9](http://127.0.0.1:8787/slides.html?course=kin7-1&page=9&mode=full) | 磁通量 | 夹角应从正法向量量到磁场，重画有向面元与角弧。 |
| 589 | [10](http://127.0.0.1:8787/slides.html?course=kin7-1&page=10&mode=full) | 磁场的高斯定理 | 电通量与磁通量均采用矢量点积，闭合面图移开 S 与场线。 |
| 590 | [11](http://127.0.0.1:8787/slides.html?course=kin7-1&page=11&mode=full) | 例　电子在匀强磁场中的回旋 | 沿用同一电子图，代入值和结果用标准科学计数，统一回旋周期的单位。 |
| 591 | [12](http://127.0.0.1:8787/slides.html?course=kin7-1&page=12&mode=full) | 本节小结 | 公式行保留运动条件，预告毕奥定律时用电流元矢量。 |

### 7-2 毕奥-萨伐尔定律

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 592 | [1](http://127.0.0.1:8787/slides.html?course=kin7-2&page=1&mode=full) | 开场探究　把单环换成一对同轴圆环，中心附近的磁场会更均匀吗？ | 单环、双环先按中心场归一化，中心平坦程度可直接比较。 |
| 593 | [2](http://127.0.0.1:8787/slides.html?course=kin7-2&page=2&mode=full) | 本节路线 | 路线右栏把三个标量式改为数学排版，并注明条件。 |
| 594 | [3](http://127.0.0.1:8787/slides.html?course=kin7-2&page=3&mode=full) | 电流元 | 电流元图的位矢从微元中点量起，明确垂直纸面向外的读法。 |
| 595 | [4](http://127.0.0.1:8787/slides.html?course=kin7-2&page=4&mode=full) | 毕奥-萨伐尔定律 | 先给叉乘方向和标量大小，再以真空常数关系配单位。 |
| 596 | [5](http://127.0.0.1:8787/slides.html?course=kin7-2&page=5&mode=full) | 方向与右手定则 | 用同一电流元图复习右手定则，结尾从三个垂直改为垂直于两个矢量。 |
| 597 | [6](http://127.0.0.1:8787/slides.html?course=kin7-2&page=6&mode=full) | 例1　载流长直导线 | 修正直导线处夹角取向，端点和垂距用不同标注，避免角弧与电流元混在一起。 |
| 598 | [7](http://127.0.0.1:8787/slides.html?course=kin7-2&page=7&mode=full) | 例1　有限长与无限长直导线 | 明确两端角度定义和半无限情况，结果区与比较框分开。 |
| 599 | [8](http://127.0.0.1:8787/slides.html?course=kin7-2&page=8&mode=full) | 例2　圆环轴线上的磁场 | 圆环画成立于轴线法向的视图，电流方向按右手定则匹配轴向场。 |
| 600 | [9](http://127.0.0.1:8787/slides.html?course=kin7-2&page=9&mode=full) | 例3　载流螺线管 | 原图磁感线不连贯且文字压线，重画管内与返回路径。 |
| 601 | [10](http://127.0.0.1:8787/slides.html?course=kin7-2&page=10&mode=full) | 低速匀速点电荷的磁场 | 正电荷向右运动、场点在右上方的磁场应向外，补充匀速低速的参考系条件。 |
| 602 | [11](http://127.0.0.1:8787/slides.html?course=kin7-2&page=11&mode=full) | 例题　两平行长直导线 | 首步只给单根导线在中点的场强大小。判断方向后再并列画出两种电流方向和中点的入纸、出纸符号。 |
| 603 | [12](http://127.0.0.1:8787/slides.html?course=kin7-2&page=12&mode=full) | 本节小结 | 路线总结注明长直线、圆心与长螺线管的取点条件。 |

### 7-3 磁通量 磁场的高斯定理

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 604 | [1](http://127.0.0.1:8787/slides.html?course=kin7-3&page=1&mode=full) | 开场探究　匀强磁场中，把闭合薄盒翻转，两个大面各自的通量如何变化？ | 旋转薄盒时顶底两曲线互为相反数，符合外法向约定。 |
| 605 | [2](http://127.0.0.1:8787/slides.html?course=kin7-3&page=2&mode=full) | 本节路线 | 用闭合面的净通量概括主线，把磁场的无散性与场源概念区分。 |
| 606 | [3](http://127.0.0.1:8787/slides.html?course=kin7-3&page=3&mode=full) | 磁通量 | 标明面元取向，明确只和法向分量有关，角弧与公式相邻。 |
| 607 | [4](http://127.0.0.1:8787/slides.html?course=kin7-3&page=4&mode=full) | 正负与曲面取向 | 区分开口面与闭合面，补上零通量的第三种常见原因。 |
| 608 | [5](http://127.0.0.1:8787/slides.html?course=kin7-3&page=5&mode=full) | 磁场的高斯定理 | 更正全称条件的说明，避免要求二字被拆开，电场高斯公式统一排版。 |
| 609 | [6](http://127.0.0.1:8787/slides.html?course=kin7-3&page=6&mode=full) | 磁通管两截面的通量 | 原磁通管标注与平行线重叠，改画两个截面和零侧通量的依据。 |
| 610 | [7](http://127.0.0.1:8787/slides.html?course=kin7-3&page=7&mode=full) | 与电场高斯定理对照 | 静电场线端点可在无穷远，电流产生磁场与磁荷为零分开说明。 |
| 611 | [8](http://127.0.0.1:8787/slides.html?course=kin7-3&page=8&mode=full) | 磁单极子存在吗 | 修复对照图文字越界，假设单磁荷和普通磁铁两幅图分别标出方向。 |
| 612 | [9](http://127.0.0.1:8787/slides.html?course=kin7-3&page=9&mode=full) | 例题　线圈的磁通量 | 说明转动平面及增角方向后再给 150 度，确保题目条件充分。 |
| 613 | [10](http://127.0.0.1:8787/slides.html?course=kin7-3&page=10&mode=full) | 本节小结 | 移除电势章节遗留的含混代称，末框对照曲面积分与环路积分。 |

### 7-4 安培环路定理

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 614 | [1](http://127.0.0.1:8787/slides.html?course=kin7-4&page=1&mode=full) | 开场探究　均匀载流的无限长圆柱内外，磁场最强的位置在哪里？ | 柱内外两段曲线连接在表面，磁场峰值与包围电流达到总量相呼应。 |
| 615 | [2](http://127.0.0.1:8787/slides.html?course=kin7-4&page=2&mode=full) | 本节路线 | 区分环流定理和借对称性求场，列清适用条件。 |
| 616 | [3](http://127.0.0.1:8787/slides.html?course=kin7-4&page=3&mode=full) | 安培环路定理 | 强调穿过的是环路所围曲面，不能误读成导线穿过积分路径本身。 |
| 617 | [4](http://127.0.0.1:8787/slides.html?course=kin7-4&page=4&mode=full) | 符号规则 | 原环路没有绕行箭头，补顺时针标记，区分入纸面、出纸面与环外三股电流。 |
| 618 | [5](http://127.0.0.1:8787/slides.html?course=kin7-4&page=5&mode=full) | 验证：无限长直导线 | 电流向里时，右侧场点磁场应向下，修正与绕行方向不一致的箭头。 |
| 619 | [6](http://127.0.0.1:8787/slides.html?course=kin7-4&page=6&mode=full) | 应用一：长直螺线管 | 补真正用于积分的矩形回路和有向长边，标清密绕、长管和忽略端部条件。 |
| 620 | [7](http://127.0.0.1:8787/slides.html?course=kin7-4&page=7&mode=full) | 应用二：螺绕环 | 保留环形绕组内外电流标记，整理细环极限单位长度匝数的公式。 |
| 621 | [8](http://127.0.0.1:8787/slides.html?course=kin7-4&page=8&mode=full) | 两条定理的分工 | 散度与旋度改用矢量算符，注明真空恒定电流条件。 |
| 622 | [9](http://127.0.0.1:8787/slides.html?course=kin7-4&page=9&mode=full) | 例题　无限长载流圆柱 | 用柱面半径检验内外场表达式连续，补出轴心值。 |
| 623 | [10](http://127.0.0.1:8787/slides.html?course=kin7-4&page=10&mode=full) | 本节小结 | 通量、环量与局部场分两栏，扩展下一节预告。 |

### 7-5 带电粒子在电场和磁场中的运动

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 624 | [1](http://127.0.0.1:8787/slides.html?course=kin7-5&page=1&mode=full) | 开场探究　质谱仪中离子先经过同一速度选择器。如果电荷量不同，半径还能单独给出质量吗？ | 两种电荷态的直线斜率不同，正好检验质谱测得的是质量还是质荷比。 |
| 625 | [2](http://127.0.0.1:8787/slides.html?course=kin7-5&page=2&mode=full) | 本节路线 | 路线页把速度筛选、质荷比和载流子符号分清，注明非相对论条件。 |
| 626 | [3](http://127.0.0.1:8787/slides.html?course=kin7-5&page=3&mode=full) | 洛伦兹力 | 洛伦兹力分电场和磁场两项，说明静止及平行运动两种零磁力情形。 |
| 627 | [4](http://127.0.0.1:8787/slides.html?course=kin7-5&page=4&mode=full) | 磁场中的圆周运动 | 负电荷、入纸面磁场与顺时针轨迹逐项对照，回旋公式补非相对论限制。 |
| 628 | [5](http://127.0.0.1:8787/slides.html?course=kin7-5&page=5&mode=full) | 初速度方向与轨道形状 | 右侧三图原被压成细条，改为三列轨迹和对应运动分量，螺距取正值。 |
| 629 | [6](http://127.0.0.1:8787/slides.html?course=kin7-5&page=6&mode=full) | 回旋加速器 | 补全缺失的第二个 D 形盒，半圆按每次过缝等量增能逐次扩大。 |
| 630 | [7](http://127.0.0.1:8787/slides.html?course=kin7-5&page=7&mode=full) | 质谱仪 | 画出速度筛选的交叉场与离子半圆落点，分开两磁场符号。 |
| 631 | [8](http://127.0.0.1:8787/slides.html?course=kin7-5&page=8&mode=full) | 霍尔效应（单一载流子模型） | 霍尔极性示意固定为正载流子，电流、磁场、宽度和厚度分置。 |
| 632 | [9](http://127.0.0.1:8787/slides.html?course=kin7-5&page=9&mode=full) | 本节小结 | 把三个应用放在回旋公式对面，质谱仪结论注明已知电荷量。 |

### 7-6 磁场对载流导线的作用

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 633 | [1](http://127.0.0.1:8787/slides.html?course=kin7-6&page=1&mode=full) | 开场探究　垂直于匀强磁场的导线弯成圆弧，沿圆周多绕一些，合力会一直增大吗？ | 曲线将力的大小之和与合力大小分色，整圆时两者差异最明显。 |
| 634 | [2](http://127.0.0.1:8787/slides.html?course=kin7-6&page=2&mode=full) | 本节路线 | 把等效直线限定在匀强场，安培的旧定义明确为历史背景。 |
| 635 | [3](http://127.0.0.1:8787/slides.html?course=kin7-6&page=3&mode=full) | 电流元的受力 | 原三个垂直的措辞不清，改为电流元受力分别垂直于电流和磁场。 |
| 636 | [4](http://127.0.0.1:8787/slides.html?course=kin7-6&page=4&mode=full) | 均匀磁场中的直导线 | 用实际夹角图而非上一页垂直特例，补上中间角度的第三个例子。 |
| 637 | [5](http://127.0.0.1:8787/slides.html?course=kin7-6&page=5&mode=full) | 弯曲导线 | 直线与弯线受力图放大，强调只求合力时可等效。 |
| 638 | [6](http://127.0.0.1:8787/slides.html?course=kin7-6&page=6&mode=full) | 两平行长直导线 | 两根导线标出不同电流下标，吸引与排斥作等比例对照。 |
| 639 | [7](http://127.0.0.1:8787/slides.html?course=kin7-6&page=7&mode=full) | 例题　半圆导线的安培力 | 半圆图上显示弦与半径。补成垂直于场的整圆时，合力与力矩同时为零。 |
| 640 | [8](http://127.0.0.1:8787/slides.html?course=kin7-6&page=8&mode=full) | 本节小结 | 小结把新旧安培定义时间分界与两导线受力公式独立分栏。 |

### 7-7 磁场对载流线圈的作用

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 641 | [1](http://127.0.0.1:8787/slides.html?course=kin7-7&page=1&mode=full) | 开场探究　电动机的线圈要连续向同一方向转动，为什么每半圈就要改变一次电流方向？ | 保留换向前后实虚两线与下方读数，先比较力矩的正负。 |
| 642 | [2](http://127.0.0.1:8787/slides.html?course=kin7-7&page=2&mode=full) | 本节路线 | 右列对照式暴露下划线，改排为电、磁两行矢量式。 |
| 643 | [3](http://127.0.0.1:8787/slides.html?course=kin7-7&page=3&mode=full) | 磁矩 | 法线和磁矩箭头互相覆盖，重画电流环与同向标记。 |
| 644 | [4](http://127.0.0.1:8787/slides.html?course=kin7-7&page=4&mode=full) | 合力为零 | 右下留白用来演示一对力的作用线，积分推导保留电流因子。 |
| 645 | [5](http://127.0.0.1:8787/slides.html?course=kin7-7&page=5&mode=full) | 力矩 | 原图中场没有箭头，重画侧视图，用同一视角判断力偶和转向。 |
| 646 | [6](http://127.0.0.1:8787/slides.html?course=kin7-7&page=6&mode=full) | 磁矩的势能 | 稳定平衡与最终静止要区别，注明阻尼条件并连接势能与力矩。 |
| 647 | [7](http://127.0.0.1:8787/slides.html?course=kin7-7&page=7&mode=full) | 三个应用 | 电流环与电子磁矩分行比较，明确磁共振涉及量子跃迁。 |
| 648 | [8](http://127.0.0.1:8787/slides.html?course=kin7-7&page=8&mode=full) | 本节小结 | 归纳合力为零的条件，末行电磁对应量使用矢量排版。 |

### 7-8 磁介质 磁场强度

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 649 | [1](http://127.0.0.1:8787/slides.html?course=kin7-8&page=1&mode=full) | 开场探究　理想螺绕环中，自由电流不变时，内侧和外侧的 H 相等吗？ | 保留内外侧两问和读数探头，曲线与平均半径虚线共用坐标。 |
| 650 | [2](http://127.0.0.1:8787/slides.html?course=kin7-8&page=2&mode=full) | 本节路线 | 把磁化强度写成矢量，交代侧面电流的模型条件。 |
| 651 | [3](http://127.0.0.1:8787/slides.html?course=kin7-8&page=3&mode=full) | 磁介质的磁化 | 顺磁取向不应全都竖直，图中保留热运动造成的倾斜。 |
| 652 | [4](http://127.0.0.1:8787/slides.html?course=kin7-8&page=4&mode=full) | 三类磁介质 | 三类材料图按方向与强弱示意，避免密集脚注和固定铁磁磁导率。 |
| 653 | [5](http://127.0.0.1:8787/slides.html?course=kin7-8&page=5&mode=full) | 磁化强度与磁化面电流 | 把侧面箭头改画在圆柱表面，区分面电流与体电流。 |
| 654 | [6](http://127.0.0.1:8787/slides.html?course=kin7-8&page=6&mode=full) | 磁场强度 H | 公式靠左、文字居中，改成左侧场量定义与右侧材料关系。 |
| 655 | [7](http://127.0.0.1:8787/slides.html?course=kin7-8&page=7&mode=full) | 有介质时的安培环路定理 | 螺线管旁的环路方向与自由电流要能一起读。 |
| 656 | [8](http://127.0.0.1:8787/slides.html?course=kin7-8&page=8&mode=full) | 例　充满介质的螺绕环 | 环形线圈区分一般半径与平均半径，圆周积分和近似分开。 |
| 657 | [9](http://127.0.0.1:8787/slides.html?course=kin7-8&page=9&mode=full) | 本节小结 | 收束时区分磁场强度定义和需要介质条件的本构关系。 |

### 7-9 铁磁质

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 658 | [1](http://127.0.0.1:8787/slides.html?course=kin7-9&page=1&mode=full) | 开场探究　把 H 调回零，铁磁体的磁化强度会自动回到零吗？ | 增场、减场两支在零场读数明显不同，保留双读数演示。 |
| 659 | [2](http://127.0.0.1:8787/slides.html?course=kin7-9&page=2&mode=full) | 本节路线 | 删除磁畴尺度的重复数值，用第二行说明畴内的协同取向。 |
| 660 | [3](http://127.0.0.1:8787/slides.html?course=kin7-9&page=3&mode=full) | 磁畴 | 图下原子数没有指定材料，换成辨读磁矩方向的说明。 |
| 661 | [4](http://127.0.0.1:8787/slides.html?course=kin7-9&page=4&mode=full) | 磁化曲线 | 讲起始、膝部、饱和却没有曲线，补初始磁化图，分区文字与图中编号对应。 |
| 662 | [5](http://127.0.0.1:8787/slides.html?course=kin7-9&page=5&mode=full) | 磁滞回线 | 回线上标出走向，解释面积与单位体积每周期损耗的联系。 |
| 663 | [6](http://127.0.0.1:8787/slides.html?course=kin7-9&page=6&mode=full) | 软磁与硬磁 | 统一软硬磁两栏的对比基准，避免口语化的胖瘦说法。 |
| 664 | [7](http://127.0.0.1:8787/slides.html?course=kin7-9&page=7&mode=full) | 居里温度 | 把居里点处的变化写为自发磁化消失，区分热退磁和交变场退磁。 |
| 665 | [8](http://127.0.0.1:8787/slides.html?course=kin7-9&page=8&mode=full) | 四类典型应用 | 磁屏蔽卡片交代高磁导材料的作用，结尾按电流、场、响应梳理。 |
| 666 | [9](http://127.0.0.1:8787/slides.html?course=kin7-9&page=9&mode=full) | 本节小结 | 统一磁导率下标，居里点表述与上文一致，收束到电磁感应。 |


<a id="chapter-8"></a>

## 第八章　电磁感应

### 8-1 电磁感应定律

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 667 | [1](http://127.0.0.1:8787/slides.html?course=kin8-1&page=1&mode=full) | 开场探究　交流发电机匀速旋转时，为什么穿过线圈的磁通量最大，电动势却恰好为零？ | 用两条错相四分之一周期的曲线提出问题，保留转角读数。 |
| 668 | [2](http://127.0.0.1:8787/slides.html?course=kin8-1&page=2&mode=full) | 本章路线 | 章路线分左右两列，先列定律和电动势，再引入能量和位移电流。 |
| 669 | [3](http://127.0.0.1:8787/slides.html?course=kin8-1&page=3&mode=full) | 电磁感应现象 | 插拔图磁铁原为上下极，改为沿线圈轴线放置，放大指针偏转。 |
| 670 | [4](http://127.0.0.1:8787/slides.html?course=kin8-1&page=4&mode=full) | 楞次定律 | 按磁铁靠近和远离并列，给出从上方观察的电流方向。 |
| 671 | [5](http://127.0.0.1:8787/slides.html?course=kin8-1&page=5&mode=full) | 法拉第电磁感应定律 | 用上下对齐的磁通量和电动势图比较斜率，两段反号且标清折点。 |
| 672 | [6](http://127.0.0.1:8787/slides.html?course=kin8-1&page=6&mode=full) | 改变磁通量的三条途径 | 三种途径图中的线圈、磁场和运动箭头加大，补匀强场条件。 |
| 673 | [7](http://127.0.0.1:8787/slides.html?course=kin8-1&page=7&mode=full) | 例　变化磁场中的圆线圈 | 原推导把带符号的电动势与大小混用，明确法线并在图上画出电流。 |
| 674 | [8](http://127.0.0.1:8787/slides.html?course=kin8-1&page=8&mode=full) | 感应电荷 | 先写变化总量再求绝对值，区分净电荷量与单向通过的电荷量。 |
| 675 | [9](http://127.0.0.1:8787/slides.html?course=kin8-1&page=9&mode=full) | 本节小结 | 小结中为电荷公式补齐恒阻条件，发电机写出每周的周期关系。 |

### 8-2 动生电动势与感生电动势

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 676 | [1](http://127.0.0.1:8787/slides.html?course=kin8-2&page=1&mode=full) | 开场探究　一根金属棒绕一端转动。用最外端的速度代入 Blv，为什么会高估电动势？ | 保留误用端速和积分结果的实虚线对照，读出二倍差。 |
| 677 | [2](http://127.0.0.1:8787/slides.html?course=kin8-2&page=2&mode=full) | 本节路线 | 提纲两列清楚，保留运动导体和固定回路的两个典型条件。 |
| 678 | [3](http://127.0.0.1:8787/slides.html?course=kin8-2&page=3&mode=full) | 动生电动势与电荷分离 | 原图有闭合电流，文字却讨论开路。改为断路电荷分离示意，标明正电荷受力。 |
| 679 | [4](http://127.0.0.1:8787/slides.html?course=kin8-2&page=4&mode=full) | 动生电动势的一般式 | 用点积解释有效长度，标明使用磁通法验算的闭合回路条件。 |
| 680 | [5](http://127.0.0.1:8787/slides.html?course=kin8-2&page=5&mode=full) | 例：绕一端转动的金属棒 | 转棒速度箭头与半径垂直，重画取样位置和积分元，避免公式和背景叉号相叠。 |
| 681 | [6](http://127.0.0.1:8787/slides.html?course=kin8-2&page=6&mode=full) | 感生电动势与涡旋电场 | 磁场向里增强时涡旋电场应为逆时针，改正三圈箭头。 |
| 682 | [7](http://127.0.0.1:8787/slides.html?course=kin8-2&page=7&mode=full) | 涡旋电场与静电场的区别 | 两个场并排，分别说明场线、环流与电势，避免绝对化。 |
| 683 | [8](http://127.0.0.1:8787/slides.html?course=kin8-2&page=8&mode=full) | 涡电流 | 将叠片减小涡流的条件写在图旁，给出环路面积与损耗的联系。 |
| 684 | [9](http://127.0.0.1:8787/slides.html?course=kin8-2&page=9&mode=full) | 两类电动势的统一 | 底部验算框靠近左列末行，重新分配行距，用一条带电场和速度项的总式统领。 |
| 685 | [10](http://127.0.0.1:8787/slides.html?course=kin8-2&page=10&mode=full) | 本节小结 | 小结从左到右按列编号，动生与感生两项并存时应取总电动势。 |

### 8-3 自感与互感

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 686 | [1](http://127.0.0.1:8787/slides.html?course=kin8-3&page=1&mode=full) | 开场探究　原线圈中的电流变化时，互感电动势一定小于自感电动势吗？ | 保留副线圈曲线与原线圈水平线交点，能直接比较耦合强弱。 |
| 687 | [2](http://127.0.0.1:8787/slides.html?course=kin8-3&page=2&mode=full) | 本节路线 | 用本线圈与另一线圈的电流替换拟人化措辞，统一磁通链符号。 |
| 688 | [3](http://127.0.0.1:8787/slides.html?course=kin8-3&page=3&mode=full) | 自感现象 | 开关断开却标明通电电流，改为闭合示意并明确断开后的续流路径。 |
| 689 | [4](http://127.0.0.1:8787/slides.html?course=kin8-3&page=4&mode=full) | 自感系数与自感电动势 | 自感电动势两图固定同一个电流参考方向，分别画出增大和减小时的电动势。 |
| 690 | [5](http://127.0.0.1:8787/slides.html?course=kin8-3&page=5&mode=full) | 例：长直螺线管的自感 | 扩大螺线管示意，轴向场与横截面积分开标注，明确单位长度匝数。 |
| 691 | [6](http://127.0.0.1:8787/slides.html?course=kin8-3&page=6&mode=full) | 例：同轴电缆的外自感 | 在同轴截面标明内外电流方向，积分半径和场方向分开。 |
| 692 | [7](http://127.0.0.1:8787/slides.html?course=kin8-3&page=7&mode=full) | 自感的利与弊 | 左右栏按利用与防护成对设置，收束到磁场储能。 |
| 693 | [8](http://127.0.0.1:8787/slides.html?course=kin8-3&page=8&mode=full) | 互感现象 | 线圈下方磁通与磁通链符号混淆，保留一处规范的磁通链关系。 |
| 694 | [9](http://127.0.0.1:8787/slides.html?course=kin8-3&page=9&mode=full) | 互感系数与互感电动势 | 保留互易条件和参考方向框，两个结果式各占一行便于推导。 |
| 695 | [10](http://127.0.0.1:8787/slides.html?course=kin8-3&page=10&mode=full) | 例：同轴螺线管组的互感 | 原图用短外管却直接验算完全耦合，区分重叠体积与完全耦合的附加条件。 |
| 696 | [11](http://127.0.0.1:8787/slides.html?course=kin8-3&page=11&mode=full) | 耦合系数 | 窄表与右侧三行比例失衡，改为横向对照表，区分示意值与普遍范围。 |
| 697 | [12](http://127.0.0.1:8787/slides.html?course=kin8-3&page=12&mode=full) | 互感的应用与避免 | 四个案例等宽对齐，变压器用总匝数比，充电线圈交代位置影响。 |
| 698 | [13](http://127.0.0.1:8787/slides.html?course=kin8-3&page=13&mode=full) | 本节小结 | 把总结按列归组，让自、互感电动势对应，耦合量放到下层。 |

### 8-4 磁场的能量

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 699 | [1](http://127.0.0.1:8787/slides.html?course=kin8-4&page=1&mode=full) | 开场探究　同轴电缆中，紧靠内导体的一半径向间隙会储存恰好一半的磁能吗？ | 保留累计能量曲线与半径读数，方便读出几何平均半径。 |
| 700 | [2](http://127.0.0.1:8787/slides.html?course=kin8-4&page=2&mode=full) | 本节路线 | 能量密度提纲写出真空条件，把结论移至讲解过程。 |
| 701 | [3](http://127.0.0.1:8787/slides.html?course=kin8-4&page=3&mode=full) | 建立磁场要克服自感电动势做功 | 原图的面积代表电荷量，改图突出时间常数和电流建立，另列电源功分配。 |
| 702 | [4](http://127.0.0.1:8787/slides.html?course=kin8-4&page=4&mode=full) | 自感磁能 | 功率积分放中间，末框保留磁能与损耗的区别。 |
| 703 | [5](http://127.0.0.1:8787/slides.html?course=kin8-4&page=5&mode=full) | 磁能密度 | 把体积元画在螺线管内部，明确真空公式和线性无损介质的区别。 |
| 704 | [6](http://127.0.0.1:8787/slides.html?course=kin8-4&page=6&mode=full) | 例：螺线管的磁能（两种算法） | 原两种算法都从电感量出发，右列改从磁能密度体积分出发。 |
| 705 | [7](http://127.0.0.1:8787/slides.html?course=kin8-4&page=7&mode=full) | 例：同轴电缆的磁能 | 磁能密度正比于半径负二次方，更新曲线并消除公式中露出的下划线。 |
| 706 | [8](http://127.0.0.1:8787/slides.html?course=kin8-4&page=8&mode=full) | 与电场能量的类比 | 对照表改用规范分式和上下标，分清集中元件和真空场的储能。 |
| 707 | [9](http://127.0.0.1:8787/slides.html?course=kin8-4&page=9&mode=full) | 本节小结 | 两种视角公式平行呈现，添加恒定电感和真空前提。 |

### 8-5 位移电流与麦克斯韦方程组

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 708 | [1](http://127.0.0.1:8787/slides.html?course=kin8-5&page=1&mode=full) | 开场探究　位移电流与 | 标题在麦克斯韦姓名中断开，改为按词组换行。 |
| 709 | [2](http://127.0.0.1:8787/slides.html?course=kin8-5&page=2&mode=full) | 本节路线 | 提纲磁通量符号、位移电流和方程名称并排，用电容问题引入。 |
| 710 | [3](http://127.0.0.1:8787/slides.html?course=kin8-5&page=3&mode=full) | 安培环路定理遇到的困难 | 两张跨接曲面重绘为共边界，分清传导电流和漏算的那一项。 |
| 711 | [4](http://127.0.0.1:8787/slides.html?course=kin8-5&page=4&mode=full) | 位移电流 | 两极板之间只标位移电流，区分电荷输运与电位移的时间导数。 |
| 712 | [5](http://127.0.0.1:8787/slides.html?course=kin8-5&page=5&mode=full) | 全电流定律 | 积分式与微分式对应，明确自由电流和固定曲面。 |
| 713 | [6](http://127.0.0.1:8787/slides.html?course=kin8-5&page=6&mode=full) | 麦克斯韦方程组（积分形式） | 验看四条积分式的边界，明确输运回路固定和介质关系的条件。 |
| 714 | [7](http://127.0.0.1:8787/slides.html?course=kin8-5&page=7&mode=full) | 四个方程的物理意义 | 与前页保持同一编号和位置，将无源区的电磁波结论独立出来。 |
| 715 | [8](http://127.0.0.1:8787/slides.html?course=kin8-5&page=8&mode=full) | 电磁波 | 原波形的两场方向难辨，增加同一点的成对场矢量、传播方向和图例。 |
| 716 | [9](http://127.0.0.1:8787/slides.html?course=kin8-5&page=9&mode=full) | 电磁波谱与场的物质性 | 光谱表统一长度单位，标明波段边界是约数并指出两端可交叠。 |
| 717 | [10](http://127.0.0.1:8787/slides.html?course=kin8-5&page=10&mode=full) | 本节小结 | 位移电流公式原样露出下划线，改为数学排版，纠正变电生磁的省略。 |


<a id="chapter-9"></a>

## 第九章　振动

### 9-1 简谐振动

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 718 | [1](http://127.0.0.1:8787/slides.html?course=shm&page=1&mode=full) | 简谐振动 | 开页钟摆分辨率低，定义断句空白大，换成带平衡线的摆钟示意。 |
| 719 | [2](http://127.0.0.1:8787/slides.html?course=shm&page=2&mode=full) | 简谐振动与复杂振动 | 绿色方框缺少箭头含义，重新配对合成和分解方向。 |
| 720 | [3](http://127.0.0.1:8787/slides.html?course=shm&page=3&mode=full) | 弹簧振子　以平衡位置为原点 | 平衡图虚线穿过质量标记，统一弹簧、端点、原长的画法。 |
| 721 | [4](http://127.0.0.1:8787/slides.html?course=shm&page=4&mode=full) · [定格](http://127.0.0.1:8787/slides.html?course=shm&page=4&mode=full&frame=2) | 弹簧振子为什么会往复运动？ | 回复力箭头与弹簧交叉，力画在弹簧上方并注明惯性作用。 |
| 722 | [5](http://127.0.0.1:8787/slides.html?course=shm&page=5&mode=full) | 由回复力写出运动方程 | 将孤立的令、得、即与所指方程分组，按运动方程和结论排布。 |
| 723 | [6](http://127.0.0.1:8787/slides.html?course=shm&page=6&mode=full) | 从运动方程到振动方程 | 解与初始条件分隔过远，去掉装饰箭头，补初值代入的两个关系。 |
| 724 | [7](http://127.0.0.1:8787/slides.html?course=shm&page=7&mode=full) | 从位移求速度与加速度 | 求导过程与振幅初相分开，解释确定象限所需信息。 |
| 725 | [8](http://127.0.0.1:8787/slides.html?course=shm&page=8&mode=full) | 把位移、速度和加速度放在同一时间轴上 | 位移、速度、加速度图共用时间刻度，对齐四分之一周期。 |
| 726 | [9](http://127.0.0.1:8787/slides.html?course=shm&page=9&mode=full) | 振幅 | 以平衡位置为参照标正负振幅，并写明振幅的非负性。 |
| 727 | [10](http://127.0.0.1:8787/slides.html?course=shm&page=10&mode=full) | 周期和频率 | 替代星形注意贴纸，说明为什么周期要比较运动状态。 |
| 728 | [11](http://127.0.0.1:8787/slides.html?course=shm&page=11&mode=full) | 频率与角频率 | 区分频率和角频率的单位，把周期不依赖振幅限定到理想线性系统。 |
| 729 | [12](http://127.0.0.1:8787/slides.html?course=shm&page=12&mode=full) | 例　每分钟心跳 80 次，周期和频率各是多少？ | 心跳换算先列一分钟秒数，动物数据列明成对单位并提示为参考。 |
| 730 | [13](http://127.0.0.1:8787/slides.html?course=shm&page=13&mode=full) | 昆虫频率 | 昆虫频率表第一行误作表头，专设表头和周期换算栏。 |
| 731 | [14](http://127.0.0.1:8787/slides.html?course=shm&page=14&mode=full) | 相位 | 把相位写进振动方程，图中用相反的斜率比较两次过零时的速度方向。 |
| 732 | [15](http://127.0.0.1:8787/slides.html?course=shm&page=15&mode=full) | 由初值确定振幅和初相 | 正切式漏掉零位移初值，改为利用正余弦同时选象限。 |
| 733 | [16](http://127.0.0.1:8787/slides.html?course=shm&page=16&mode=full) | 讨论题 | 初速度方向、相位选择和曲线起始斜率使用同样的图色。 |

### 9-2 旋转矢量

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 734 | [1](http://127.0.0.1:8787/slides.html?course=rotvec&page=1&mode=full) | 用旋转矢量表示简谐振动 | 磁贴式大段文字改为三步作图说明，把初始投影公式移出图面。 |
| 735 | [2](http://127.0.0.1:8787/slides.html?course=rotvec&page=2&mode=full) | 旋转矢量在水平轴上的投影 | 保留一处投影公式，分开初相与转角的弧线和标签。 |
| 736 | [3](http://127.0.0.1:8787/slides.html?course=rotvec&page=3&mode=full) · [定格](http://127.0.0.1:8787/slides.html?course=rotvec&page=3&mode=full&frame=1.3) | 跟踪端点的投影 | 在圆与横轴的交点标出 ±A。把文字移到圆外，旋转时可一直跟踪绿点的横坐标。 |
| 737 | [4](http://127.0.0.1:8787/slides.html?course=rotvec&page=4&mode=full) · [定格](http://127.0.0.1:8787/slides.html?course=rotvec&page=4&mode=full&frame=1.2) | 速度和加速度怎样投影？ | 速度和加速度的水平分量分别用两条刻度表示，向右为正。用不同的端点值 Aω 与 Aω² 对照右列公式。 |
| 738 | [5](http://127.0.0.1:8787/slides.html?course=rotvec&page=5&mode=full) · [定格](http://127.0.0.1:8787/slides.html?course=rotvec&page=5&mode=full&frame=4) | 画x-t图 | 图中投影虚线压字，纵向位移刻度与时间轴分隔。 |
| 739 | [6](http://127.0.0.1:8787/slides.html?course=rotvec&page=6&mode=full) | 相位差一 | 由相位差换算时间，区分累计相位和周期内的相位。 |
| 740 | [7](http://127.0.0.1:8787/slides.html?course=rotvec&page=7&mode=full) | 从最大位移到一半振幅需要多久？ | 相位图与时间曲线贴在一起，分面后用相同颜色圈出两状态。 |
| 741 | [8](http://127.0.0.1:8787/slides.html?course=rotvec&page=8&mode=full) | 两个同频振动的相位差 | 并排比较两个同频振动的方程与旋转矢量，标出求相位差时的减法顺序。 |
| 742 | [9](http://127.0.0.1:8787/slides.html?course=rotvec&page=9&mode=full) | 用峰值和过零时刻比较两个振动 | 同相曲线完全重合看不到第二条，增加线型与图例。 |
| 743 | [10](http://127.0.0.1:8787/slides.html?course=rotvec&page=10&mode=full) | 例　已知初始位置和运动方向 | 把质量、振幅、周期和初始位置分行，速度箭头起点对准正半振幅。 |
| 744 | [11](http://127.0.0.1:8787/slides.html?course=rotvec&page=11&mode=full) | 先用初始位置和速度方向确定初相 | 初相小图面积太小，移到推导右侧，注明初速度选取第一象限。 |
| 745 | [12](http://127.0.0.1:8787/slides.html?course=rotvec&page=12&mode=full) | （1）经过 1 秒，物体在哪里？ | 力用未取整的位置计算，结果图改为该时刻位置与力的方向。 |
| 746 | [13](http://127.0.0.1:8787/slides.html?course=rotvec&page=13&mode=full) | （2）首次到达指定位置需要多长时间？ | 把起点和终点都标在轴上，突出首次到达。 |
| 747 | [14](http://127.0.0.1:8787/slides.html?course=rotvec&page=14&mode=full) | （2）选择沿转动方向首次到达的相位 | 补明余弦有多解时如何选最小正时间，替换重复的起点图。 |
| 748 | [15](http://127.0.0.1:8787/slides.html?course=rotvec&page=15&mode=full) | 方法二　比较起点和终点的相位 | 对照两根矢量的初末相位，用转角标明为什么只转了六分之一周。 |

### 9-3 单摆和复摆

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 749 | [1](http://127.0.0.1:8787/slides.html?course=pendulum&page=1&mode=full) · [定格](http://127.0.0.1:8787/slides.html?course=pendulum&page=1&mode=full&frame=2.2) | 单摆的小角振动 | 用短引线指向摆长和张力，质量标在摆球下方。明确标出摆角已放大，代入小角近似时用实际弧度。 |
| 750 | [2](http://127.0.0.1:8787/slides.html?course=pendulum&page=2&mode=full) · [定格](http://127.0.0.1:8787/slides.html?course=pendulum&page=2&mode=full&frame=2.2) | 单摆的小角振动周期 | 角频率、解与周期依次对齐。只保留一条平衡位置虚线，摆球经过最低点时仍能读出质量和摆长。 |
| 751 | [3](http://127.0.0.1:8787/slides.html?course=pendulum&page=3&mode=full) | 复摆的小角振动 | 复摆的正向箭头与角度约定相反，改为从竖直向下逆时针为正，重排力矩方程。 |
| 752 | [4](http://127.0.0.1:8787/slides.html?course=pendulum&page=4&mode=full) | 复摆的周期由哪些量决定？ | 说明转动惯量的参考轴及摆长含义，给出退化为单摆的检验。 |
| 753 | [5](http://127.0.0.1:8787/slides.html?course=pendulum&page=5&mode=full) | 例　小球在球壳内做纯滚动 | 小球沿内壁滚动时静摩擦箭头方向应沿切线上坡，重绘接触点与力。 |
| 754 | [6](http://127.0.0.1:8787/slides.html?course=pendulum&page=6&mode=full) | 取逆时针为角位移正向 | 联立式依次标注平动、转动、质心几何和纯滚动约束，保持符号一致。 |
| 755 | [7](http://127.0.0.1:8787/slides.html?course=pendulum&page=7&mode=full) | 球心在最低点附近的小振动 | 把小角条件放在近似式旁，以质心的轨迹半径求周期。 |
| 756 | [8](http://127.0.0.1:8787/slides.html?course=pendulum&page=8&mode=full) | 简谐振动的方程和特征 | 平衡位置夹在多块公式之间，按四条物理关系分行对齐。 |
| 757 | [9](http://127.0.0.1:8787/slides.html?course=pendulum&page=9&mode=full) | 三种振子的固有角频率 | 三种角频率公式空白偏大，加入各自条件并统一公式左边界。 |

### 9-4 简谐振动的能量

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 758 | [1](http://127.0.0.1:8787/slides.html?course=energy&page=1&mode=full) · [定格](http://127.0.0.1:8787/slides.html?course=energy&page=1&mode=full&frame=2) | 弹簧振子的动能 | 把动能的两步推导对齐，配合与前课相同的弹簧振子。 |
| 759 | [2](http://127.0.0.1:8787/slides.html?course=energy&page=2&mode=full) | 势能与机械能 | 势能式与总能量式按同一左边界排布，标出平衡处为零势能参考。 |
| 760 | [3](http://127.0.0.1:8787/slides.html?course=energy&page=3&mode=full) | 振动一个周期，动能和势能怎样变化？ | 位移、速度量纲不同，改为归一化图并对齐能量图的时间刻度。 |
| 761 | [4](http://127.0.0.1:8787/slides.html?course=energy&page=4&mode=full) | 势能曲线 | 抛物线中动能和势能的竖直距离都从同一位置读出。 |
| 762 | [5](http://127.0.0.1:8787/slides.html?course=energy&page=5&mode=full) | 例 1　由动能曲线求角频率 | 动能曲线需要直接标出峰值和两个截距，推导写在图左侧。 |
| 763 | [6](http://127.0.0.1:8787/slides.html?course=energy&page=6&mode=full) | 从机械能守恒导出振动方程 | 能量式求导后直接消去速度会遗漏转折点，补连续性说明。 |
| 764 | [7](http://127.0.0.1:8787/slides.html?course=energy&page=7&mode=full) | 例 2　每次经过平衡位置时落入一滴油 | 题干过窄，改为初始位置、滴入条件与问题三段，注明油滴无水平初速。 |
| 765 | [8](http://127.0.0.1:8787/slides.html?course=energy&page=8&mode=full) | 例 2　落入瞬间与两滴之间分别守恒什么？ | 区分碰撞瞬间动量守恒和两滴之间能量守恒，用速率大小避免反向问题。 |
| 766 | [9](http://127.0.0.1:8787/slides.html?course=energy&page=9&mode=full) | 例 3　用振幅和最大加速度求能量 | 四问的题干和公式逐行对齐，结果统一用 SI 单位或标明厘米。 |

### 9-5 简谐振动的合成

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 767 | [1](http://127.0.0.1:8787/slides.html?course=compose&page=1&mode=full) | 同方向、同频率的两个简谐振动 | 统一两个分振动方程左端，标清两箭头相位差。 |
| 768 | [2](http://127.0.0.1:8787/slides.html?course=compose&page=2&mode=full) | 同方向、同频率的振动怎样合成？ | 正切式不能唯一选象限，改用合矢量两个分量，注明完全抵消时合相位无定义。 |
| 769 | [3](http://127.0.0.1:8787/slides.html?course=compose&page=3&mode=full) | 同相叠加与振幅相加 | 矢量和波形没有以同一时间对齐，按相同初相绘制并标出和振幅。 |
| 770 | [4](http://127.0.0.1:8787/slides.html?course=compose&page=4&mode=full) | 反相叠加与振幅相减 | 反相时合相位由大振幅项决定。把图和公式统一到同一组振幅大小关系。 |
| 771 | [5](http://127.0.0.1:8787/slides.html?course=compose&page=5&mode=full) | 相位差怎样决定合振幅？ | 按同相、反相、其余三行比较，保留等幅完全抵消。 |
| 772 | [6](http://127.0.0.1:8787/slides.html?course=compose&page=6&mode=full) | 相互垂直、同频率的两个简谐振动 | 轨迹方程写明正振幅及消去时间的步骤，提醒可能退化为线段。 |
| 773 | [7](http://127.0.0.1:8787/slides.html?course=compose&page=7&mode=full) | 两个正交振动何时合成直线运动？ | 两条直线各与本行相位条件对应，补端点范围。 |
| 774 | [8](http://127.0.0.1:8787/slides.html?course=compose&page=8&mode=full) | 椭圆情形 | 图中椭圆近似为圆，调整轴比，给出转向和圆的条件。 |
| 775 | [9](http://127.0.0.1:8787/slides.html?course=compose&page=9&mode=full) · [定格](http://127.0.0.1:8787/slides.html?course=compose&page=9&mode=full&frame=3) | 描绘轨迹 | 水平和竖直方向的方程分别用红、蓝标记，与参考圆和投影线配对。两根虚线的交点描出椭圆。 |
| 776 | [10](http://127.0.0.1:8787/slides.html?course=compose&page=10&mode=full) | 同频等幅的李萨如图形　箭头表示运动方向 | 八幅同频图没有说明振幅相等，补统一条件与方向说明。 |
| 777 | [11](http://127.0.0.1:8787/slides.html?course=compose&page=11&mode=full) | 多个同方向、同频率的简谐振动 | 合矢量可能为零，补首尾相接和闭合判据。 |
| 778 | [12](http://127.0.0.1:8787/slides.html?course=compose&page=12&mode=full) | 同频等幅振动的合成　相邻振动的相位差相同 | 相位差下标过小，重绘同向和闭合多边形，用图示数目说明 N 的含义。 |
| 779 | [13](http://127.0.0.1:8787/slides.html?course=compose&page=13&mode=full) | 同方向、频率接近的两个简谐振动 | 三条振动曲线统一位移标度和初相，逐点相加得到合振动，用两条竖线标出一个拍周期。 |
| 780 | [14](http://127.0.0.1:8787/slides.html?course=compose&page=14&mode=full) | 拍的定义 | 把描述性长句收紧，列出频率接近与等幅推导的条件。 |
| 781 | [15](http://127.0.0.1:8787/slides.html?course=compose&page=15&mode=full) | 方法一　用和差化积区分快慢变化 | 把慢因子与快因子的含义放到对应列，区分有符号慢因子与振幅。 |
| 782 | [16](http://127.0.0.1:8787/slides.html?course=compose&page=16&mode=full) · [定格](http://127.0.0.1:8787/slides.html?course=compose&page=16&mode=full&frame=3.5) | 方法二　两个旋转矢量多久再同向？ | 拍频与平均角频率不能混作同一量，扩大相对转动和振幅读数区。 |

### 9-6 阻尼振动 受迫振动 共振

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 783 | [1](http://127.0.0.1:8787/slides.html?course=damping&page=1&mode=full) | 阻尼振动 | 力和现象分散在页心，增加阻尼弹簧示意并统一力的正方向。 |
| 784 | [2](http://127.0.0.1:8787/slides.html?course=damping&page=2&mode=full) | 欠阻尼振动的振幅和周期 | 在衰减余弦解旁明确欠阻尼条件，分开角频率和周期两式。 |
| 785 | [3](http://127.0.0.1:8787/slides.html?course=damping&page=3&mode=full) | 从包络线读出振幅的衰减 | 区分一般相位和图示初相，周期标记对准相隔一个周期的两点。 |
| 786 | [4](http://127.0.0.1:8787/slides.html?course=damping&page=4&mode=full) | 三种阻尼的比较 | 曲线缩在右下角，改为同初值的三条曲线，直接标明各自阻尼类型。 |
| 787 | [5](http://127.0.0.1:8787/slides.html?course=damping&page=5&mode=full) | 例　空气中的单摆 | 空气中的单摆例题分开参数与提问。图中只标空气阻力和速度，便于判断阻力做功的正负。 |
| 788 | [6](http://127.0.0.1:8787/slides.html?course=damping&page=6&mode=full) | （1）空气阻力会明显改变周期吗？ | 解题过程偏右，阻尼近似挤在分式下。将量纲和近似单列。 |
| 789 | [7](http://127.0.0.1:8787/slides.html?course=damping&page=7&mode=full) | （2）振幅减小 10% | 把振幅衰减和周期平均能量衰减两组按同一线索对齐，保留秒数。 |
| 790 | [8](http://127.0.0.1:8787/slides.html?course=damping&page=8&mode=full) | 受迫振动 | 驱动力标签游离在公式外，标清是力幅值还是单位质量的驱动项。 |
| 791 | [9](http://127.0.0.1:8787/slides.html?course=damping&page=9&mode=full) | 欠阻尼时的受迫振动 | 区分欠阻尼暂态与稳态，相位滞后不能只靠正切值判象限。 |
| 792 | [10](http://127.0.0.1:8787/slides.html?course=damping&page=10&mode=full) | 位移共振 | 峰频标注和固有角频率混淆。将横轴写作驱动角频率并区分两者。 |

### 9-7 电磁振荡

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 793 | [1](http://127.0.0.1:8787/slides.html?course=emosc&page=1&mode=full) | 理想 LC 回路的自由振荡 | 左侧电路的电池与开关可能误读为短路，明确先充电后自由振荡。右侧四相按时间排列，标明场和电流方向。 |
| 794 | [2](http://127.0.0.1:8787/slides.html?course=emosc&page=2&mode=full) | 极板的电荷与电流正向 | 电路未标出方程中的 A、B 和电流参考方向，补极板及箭头。周期和微分方程对齐。 |
| 795 | [3](http://127.0.0.1:8787/slides.html?course=emosc&page=3&mode=full) | 电流的相位比电荷超前 π/2 | 两种量不能共用同一数值刻度，画归一化曲线，标注电流超前四分之一周期。 |
| 796 | [4](http://127.0.0.1:8787/slides.html?course=emosc&page=4&mode=full) | 电场能与磁场能的转换 | 两条能量式靠右且底部“磁场能”断行，统一起笔并精简总能量结论。 |
| 797 | [5](http://127.0.0.1:8787/slides.html?course=emosc&page=5&mode=full) | 例　已充电的电容器接入理想电感线圈 | 五问挤在中间，把初值、所求物理量分行，保留数值和单位。 |
| 798 | [6](http://127.0.0.1:8787/slides.html?course=emosc&page=6&mode=full) | 由初始条件求频率和电流峰值 | 初相依据依赖正向极板，写清电荷取正和初始电流为零的作用。 |
| 799 | [7](http://127.0.0.1:8787/slides.html?course=emosc&page=7&mode=full) | 电容器与线圈的能量怎样交换？ | 两段参数和前页重复。标出能量尺度，电场和磁场上下对照。 |
| 800 | [8](http://127.0.0.1:8787/slides.html?course=emosc&page=8&mode=full) | 例解五 | 章末总结过早预告下一章，改为机械振动与 LC 振荡的对应。 |

### 9-8 简述非线性系统

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 801 | [1](http://127.0.0.1:8787/slides.html?course=nonlinear&page=1&mode=full) | 线性系统　两个解可以怎样组合？ | 初值决定运动并非线性特有，加入小角摆的两条解及它们的和，示范线性叠加。 |
| 802 | [2](http://127.0.0.1:8787/slides.html?course=nonlinear&page=2&mode=full) | 小角度单摆　从近似得到线性方程 | 小角度要限定角度的绝对值，明确两式代表同一方程的两个解。 |
| 803 | [3](http://127.0.0.1:8787/slides.html?course=nonlinear&page=3&mode=full) | 把两条方程相加 | 推导和叠加结论散落左右，补出线性算符对和的作用。 |
| 804 | [4](http://127.0.0.1:8787/slides.html?course=nonlinear&page=4&mode=full) | 摆角增大后，为什么不能直接叠加？ | 近似等式和原方程分层，标明只保留三次项的适用条件。 |
| 805 | [5](http://127.0.0.1:8787/slides.html?course=nonlinear&page=5&mode=full) | 弱非线性怎样改变波形和频率？ | 级数适用范围和 A 的含义缺失。把波形与频率两种效应分行。 |
| 806 | [6](http://127.0.0.1:8787/slides.html?course=nonlinear&page=6&mode=full) | 初始能量决定摆的运动形式 | 三图对应关系不明且转动不能按软绳处理，改为轻杆，联系能量阈值。 |
| 807 | [7](http://127.0.0.1:8787/slides.html?course=nonlinear&page=7&mode=full) | 相平面　用一个点同时表示位置和速度 | 相图没有显示时间推进方向，改画一条带方向的相轨迹，突出相点。 |
| 808 | [8](http://127.0.0.1:8787/slides.html?course=nonlinear&page=8&mode=full) | 无阻尼单摆的相轨迹 | 标号顺序与运动类型混杂。把振动、分界和转动按能量顺序并列，直接标注。 |
| 809 | [9](http://127.0.0.1:8787/slides.html?course=nonlinear&page=9&mode=full) | 确定的运动方程也可能产生混沌 | 混沌容易被理解为随机力，区分确定性、敏感性和有限预测时间。 |
| 810 | [10](http://127.0.0.1:8787/slides.html?course=nonlinear&page=10&mode=full) | 初始角度只相差 0.1%，后来会怎样？ | 初值相差千分之一的曲线没有计算条件。用本节模型算出示例，标明仅展示分离。 |
| 811 | [11](http://127.0.0.1:8787/slides.html?course=nonlinear&page=11&mode=full) | 从小角度单摆到非线性系统 | 将口号式结语换为判断单摆是否可用线性近似的提问。 |


<a id="chapter-10"></a>

## 第十章　波动

### 10-1 机械波的产生和传播

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 812 | [1](http://127.0.0.1:8787/slides.html?course=kin10-1&page=1&mode=full) | 开场探究　两种波在同一条理想弦上传播，频率加倍时波长如何变化？ | 封面左题右图对应清楚，保留频率滑块和波长读数。 |
| 813 | [2](http://127.0.0.1:8787/slides.html?course=kin10-1&page=2&mode=full) | 本节路线 | 路线图的记忆框连用否定句，改为具体观察任务。 |
| 814 | [3](http://127.0.0.1:8787/slides.html?course=kin10-1&page=3&mode=full) · [定格](http://127.0.0.1:8787/slides.html?course=kin10-1&page=3&mode=full&frame=3.7) | 机械波的产生 | 原图振幅括号跨越峰谷，改从平衡位置量到峰值。波速和同一波峰的位移写在一起。 |
| 815 | [4](http://127.0.0.1:8787/slides.html?course=kin10-1&page=4&mode=full) | 波传出去的是什么 | 底部两组提示行数过多。明确延迟量、相位落后量与质点速度的不同含义。 |
| 816 | [5](http://127.0.0.1:8787/slides.html?course=kin10-1&page=5&mode=full) | 横波与纵波 | 定义和介质例子过密，右图的传播与振动方向标注太小。 |
| 817 | [6](http://127.0.0.1:8787/slides.html?course=kin10-1&page=6&mode=full) | 横波与纵波的对比 | 横波表把光和机械横波混排，另讲光。简化地震波提示，给底线留白。 |
| 818 | [7](http://127.0.0.1:8787/slides.html?course=kin10-1&page=7&mode=full) | 波长　周期　频率　波速 | 波形图和振动图的小红字压住曲线，按两条横轴区分空间与时间周期。 |
| 819 | [8](http://127.0.0.1:8787/slides.html?course=kin10-1&page=8&mode=full) | 三个量各由谁决定 | 表内根号是文本，改用数学分式，明确静止界面的频率条件。 |
| 820 | [9](http://127.0.0.1:8787/slides.html?course=kin10-1&page=9&mode=full) | 波面与波线 | 点波源要求均匀各向同性，图中的球面与射线标注扩大。 |
| 821 | [10](http://127.0.0.1:8787/slides.html?course=kin10-1&page=10&mode=full) | 四分之一周期后，质点在哪里？ | 题干没有给质点初始位置和方向却求四分之一周期后的位置，补条件，避免重复解法。 |
| 822 | [11](http://127.0.0.1:8787/slides.html?course=kin10-1&page=11&mode=full) | 波传播的两个特点 | 反相两点在极值处速度都为零，避免断言速度总是相反的方向。 |
| 823 | [12](http://127.0.0.1:8787/slides.html?course=kin10-1&page=12&mode=full) | 本节小结 | 页末两个框过低，缩短公式旁的解释并标明延迟量。 |

### 10-2 平面简谐波的波函数

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 824 | [1](http://127.0.0.1:8787/slides.html?course=kin10-2&page=1&mode=full) | 开场探究　向右传播的余弦波，波峰从原点到达 1 m 处需要多久？ | 原点和另一位置用实线、虚线区分，保留拖动时相同时间的两个读数。 |
| 825 | [2](http://127.0.0.1:8787/slides.html?course=kin10-2&page=2&mode=full) | 本节路线 | 右下角对照清楚，保留从时间延迟到方向判断的两栏路线。 |
| 826 | [3](http://127.0.0.1:8787/slides.html?course=kin10-2&page=3&mode=full) | 从振动到波：一个延迟 | 两条曲线的图例和解释挤在图上方。放大延迟箭头，用相邻的对应峰读时间。 |
| 827 | [4](http://127.0.0.1:8787/slides.html?course=kin10-2&page=4&mode=full) | 波函数的三步推导 | 第二步重复延迟公式，第三步挤占左栏。用延迟、代入、含义组织版面。 |
| 828 | [5](http://127.0.0.1:8787/slides.html?course=kin10-2&page=5&mode=full) | 三种等价写法 | 三种写法在左栏排得太紧，页尾比喻改为换算检验。 |
| 829 | [6](http://127.0.0.1:8787/slides.html?course=kin10-2&page=6&mode=full) · [定格](http://127.0.0.1:8787/slides.html?course=kin10-2&page=6&mode=full&frame=2) | 沿正方向传播的波在 Δt 内右移 uΔt | 波形移动和质点运动同时出现，补固定横坐标参考线，区别两种速度。 |
| 830 | [7](http://127.0.0.1:8787/slides.html?course=kin10-2&page=7&mode=full) | 沿负 x 方向传播 | 表内相位写法应与上方数学字形一致，用等相位条件检验正负号。 |
| 831 | [8](http://127.0.0.1:8787/slides.html?course=kin10-2&page=8&mode=full) | 一个式子能读出什么 | “六条”与四个框数目不合。按振幅、初相、时间和空间周期组成等宽四格，再读方向和速度。 |
| 832 | [9](http://127.0.0.1:8787/slides.html?course=kin10-2&page=9&mode=full) | 例题一：从一个式子读全部信息 | 例题读数按纲目对齐，给角频率和波数明确单位。 |
| 833 | [10](http://127.0.0.1:8787/slides.html?course=kin10-2&page=10&mode=full) | 由已知参数和初始状态写出波函数 | 两条计算结果缺单位，换初值说明靠近底边。把验证代回的步骤和变式分开。 |
| 834 | [11](http://127.0.0.1:8787/slides.html?course=kin10-2&page=11&mode=full) | 本节小结 | 下一节提示短，左栏有多余口号。将方向和延迟分别作复习问题。 |

### 10-3 波的能量 能流密度

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 835 | [1](http://127.0.0.1:8787/slides.html?course=kin10-3&page=1&mode=full) | 开场探究　弦上简谐行波的波峰处，局部能量密度是最大还是最小？ | 题目与弦上的归一化读数匹配，保留正弦平方与位移的不同周期。 |
| 836 | [2](http://127.0.0.1:8787/slides.html?course=kin10-3&page=2&mode=full) | 本节路线 | 把路线右下的“强度”定义改为通过垂直截面的平均功率密度。 |
| 837 | [3](http://127.0.0.1:8787/slides.html?course=kin10-3&page=3&mode=full) | 平面行波中，动能与形变势能同相 | 图中红绿点一上一下难读，明确介质质元的速率和形变大小，避开颜色单一编码。 |
| 838 | [4](http://127.0.0.1:8787/slides.html?course=kin10-3&page=4&mode=full) | 与弹簧振子的对照 | 表格写成总能量不守恒容易误导，明确是局部能量流入、流出。 |
| 839 | [5](http://127.0.0.1:8787/slides.html?course=kin10-3&page=5&mode=full) | 能量密度 | 左栏有孤立编号，右栏长解释缩小公式。把动能与势能等量的条件移入主线。 |
| 840 | [6](http://127.0.0.1:8787/slides.html?course=kin10-3&page=6&mode=full) | 平均能量密度 | 周期平均和平方关系分别标上适用量，限定固定介质和频率等条件。 |
| 841 | [7](http://127.0.0.1:8787/slides.html?course=kin10-3&page=7&mode=full) | 能流密度（波的强度） | 截面 S 与柱体标注太小，把底角提示改为平均功率和 SI 单位的换算。 |
| 842 | [8](http://127.0.0.1:8787/slides.html?course=kin10-3&page=8&mode=full) | 球面波的衰减 | 半径图中 r 的下标太细，移除图里重复的整段公式，显示两个球面和各自的能流。 |
| 843 | [9](http://127.0.0.1:8787/slides.html?course=kin10-3&page=9&mode=full) | 例题：声波的能量与强度 | 公式左端和数值分离过远，统一有效位数，对数写成常用对数。 |
| 844 | [10](http://127.0.0.1:8787/slides.html?course=kin10-3&page=10&mode=full) | 几条常用推论 | 四格大小不一致，区分相干叠加、几何扩散、吸收和能量分布的适用条件。 |
| 845 | [11](http://127.0.0.1:8787/slides.html?course=kin10-3&page=11&mode=full) | 本节小结 | 去掉重复的页末口号，以两个相邻位置的声强比较检验反平方律。 |

### 10-4 惠更斯原理 波的衍射和干涉

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 846 | [1](http://127.0.0.1:8787/slides.html?course=kin10-4&page=1&mode=full) | 开场探究　给一个波源额外加上半个周期的延迟，原来的加强点会怎样？ | 双行题名与曲线分栏清楚。保留同相源和反相源的峰谷对照。 |
| 847 | [2](http://127.0.0.1:8787/slides.html?course=kin10-4&page=2&mode=full) | 本节路线 | 页内条件限定为本节同向振动模型，注明本页加强减弱公式适用于同相源。 |
| 848 | [3](http://127.0.0.1:8787/slides.html?course=kin10-4&page=3&mode=full) | 惠更斯原理 | 子波过细、文字小，按同一传播时间重画子波、原波面和前向包络。 |
| 849 | [4](http://127.0.0.1:8787/slides.html?course=kin10-4&page=4&mode=full) | 波的衍射 | 原窄缝图像缺少与宽缝的共同波长参照。统一入射波面间隔和屏障比例。 |
| 850 | [5](http://127.0.0.1:8787/slides.html?course=kin10-4&page=5&mode=full) | 衍射明显的条件 | 不能说只有小孔才看得到衍射。区分明显展宽与几何近似。 |
| 851 | [6](http://127.0.0.1:8787/slides.html?course=kin10-4&page=6&mode=full) | 波的叠加原理 | 四个卡片各自宽度不一，按独立传播、矢量叠加、强度和适用范围对齐。 |
| 852 | [7](http://127.0.0.1:8787/slides.html?course=kin10-4&page=7&mode=full) | 相干条件 | 相干条件不是要求方向严格平行，强调有共同的振动分量才能见到稳定干涉项。 |
| 853 | [8](http://127.0.0.1:8787/slides.html?course=kin10-4&page=8&mode=full) | 相位差与波程差 | 画面圆弧压住标注且缺初相差说明，保留一般的相位差及同相特例。 |
| 854 | [9](http://127.0.0.1:8787/slides.html?course=kin10-4&page=9&mode=full) | 合振幅：加强与减弱 | 图上箭头与文字的夹角参考边不同。标出平移后的平行方向与合矢量。 |
| 855 | [10](http://127.0.0.1:8787/slides.html?course=kin10-4&page=10&mode=full) | 用波程差表示 | 表内 A1、A2 的下标和波长倍数改为数学排版，注明整数范围。 |
| 856 | [11](http://127.0.0.1:8787/slides.html?course=kin10-4&page=11&mode=full) | 例题：判断加强与减弱 | 未开题就把波长重复写在右栏，换为波程差与波长的比较过程。 |
| 857 | [12](http://127.0.0.1:8787/slides.html?course=kin10-4&page=12&mode=full) | 本节小结 | 总结底部缺条件且贴边，将路程判据和同相源条件放在同一栏。 |

### 10-5 驻波

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 858 | [1](http://127.0.0.1:8787/slides.html?course=kin10-5&page=1&mode=full) | 开场探究　哪些点始终不动？两个相邻波节之间有几个波腹？ | 同一根弦半周期前后的形状与共同节点清楚，保留交互比较。 |
| 859 | [2](http://127.0.0.1:8787/slides.html?course=kin10-5&page=2&mode=full) | 本节路线 | 把能量“关在原地”的绝对说法换为平均净能流为零，并说明波节、波腹位置固定。 |
| 860 | [3](http://127.0.0.1:8787/slides.html?course=kin10-5&page=3&mode=full) · [定格](http://127.0.0.1:8787/slides.html?course=kin10-5&page=3&mode=full&frame=1.5) | 驻波的形成 | 初图从波节开始，后式以波腹为原点。补原点、包络与相邻节点距离，保留原动画周期。 |
| 861 | [4](http://127.0.0.1:8787/slides.html?course=kin10-5&page=4&mode=full) | 驻波的表达式 | 把两个因子按公式顺序对应到位置和时间，波节始终静止。 |
| 862 | [5](http://127.0.0.1:8787/slides.html?course=kin10-5&page=5&mode=full) | 波腹与波节 | 公式注明所选原点，表中节距和腹距排为分式并区分相邻条件。 |
| 863 | [6](http://127.0.0.1:8787/slides.html?course=kin10-5&page=6&mode=full) | 各点的相位 | 三条振动曲线图例太小，波节处不定义相位，按同段与邻段对照。 |
| 864 | [7](http://127.0.0.1:8787/slides.html?course=kin10-5&page=7&mode=full) | 时间平均净能流为零 | 平均能流为零不等于瞬时处处无能流，用表格区分波节处和段内。 |
| 865 | [8](http://127.0.0.1:8787/slides.html?course=kin10-5&page=8&mode=full) | 半波损失 | 原图两端都是刚性边界且图注拥挤。自由端改成可沿光滑杆滑动的环，画出两个极值时刻。 |
| 866 | [9](http://127.0.0.1:8787/slides.html?course=kin10-5&page=9&mode=full) | 弦的简正模式 | 简正模式图标注贴到上沿和右边缘，加大简正阶数与波长，区分空气柱的位移边界。 |
| 867 | [10](http://127.0.0.1:8787/slides.html?course=kin10-5&page=10&mode=full) | 例题：弦的基频 | 用中点按弦变式比较有效弦长，说明张力、线密度不变。 |
| 868 | [11](http://127.0.0.1:8787/slides.html?course=kin10-5&page=11&mode=full) | 本节小结 | 统一 A 与 2A 的定义，说明固定端和自由端对应位移波。 |

### 10-6 多普勒效应

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 869 | [1](http://127.0.0.1:8787/slides.html?course=kin10-6&page=1&mode=full) | 开场探究　以相同速度相向靠近，移动声源和移动听者产生的音调一样吗？ | 两个频率在零速处重合，曲线和读数对照清楚。保留相同速度的比较。 |
| 870 | [2](http://127.0.0.1:8787/slides.html?course=kin10-6&page=2&mode=full) | 本节路线 | 统一靠近为正的符号说明，避免在路线页孤立放两组正负号。 |
| 871 | [3](http://127.0.0.1:8787/slides.html?course=kin10-6&page=3&mode=full) | 为什么同一辆救护车驶过时会变调？ | 把救护车前后两位听者放在同一幅图中，按等时间隔绘制波前，区分音调与响度。 |
| 872 | [4](http://127.0.0.1:8787/slides.html?course=kin10-6&page=4&mode=full) | 观察者运动，波源静止 | 波前间距标记在斜交线附近，改用直径方向相邻波峰。明确观察者改变遇波速率。 |
| 873 | [5](http://127.0.0.1:8787/slides.html?course=kin10-6&page=5&mode=full) | 波源运动，观察者静止 | 前后波长用小上标难辨，放大等间隔发出的圆波，标明运动方向和观察者。 |
| 874 | [6](http://127.0.0.1:8787/slides.html?course=kin10-6&page=6&mode=full) | 为什么两种情况不对称 | 公式表仍显示原始下划线，统一为下标。收紧参考系说明，避免推广到横向光效应。 |
| 875 | [7](http://127.0.0.1:8787/slides.html?course=kin10-6&page=7&mode=full) | 声源与观察者都在运动 | 两个正负号易被误作同号，给速度约定再写一条公式。 |
| 876 | [8](http://127.0.0.1:8787/slides.html?course=kin10-6&page=8&mode=full) | 例题：两种情形差多少 | 去掉与上页重复的比较口号，用同速度等量条件下的远离结果反查符号。 |
| 877 | [9](http://127.0.0.1:8787/slides.html?course=kin10-6&page=9&mode=full) | 光的纵向多普勒效应 | 光学公式缺少正负约定和纵向限制，分开运动红移与宇宙学红移。 |
| 878 | [10](http://127.0.0.1:8787/slides.html?course=kin10-6&page=10&mode=full) | 多普勒效应的应用 | 四个应用框大小不一，区分雷达往返、超声频移和谱线视向速度。 |
| 879 | [11](http://127.0.0.1:8787/slides.html?course=kin10-6&page=11&mode=full) | 本节小结 | 移除章节结束套语，用频率和波速分别依赖什么作收束。 |


<a id="chapter-11"></a>

## 第十一章　光学

### 11-1 相干光

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 880 | [1](http://127.0.0.1:8787/slides.html?course=opt11-1&page=1&mode=full) | 开场探究　保持两束光的强度不变，转动一束的偏振方向能使条纹消失吗？ | 保持了相同强度、不同偏振的两种曲线。保留滑块观察交叉项。 |
| 881 | [2](http://127.0.0.1:8787/slides.html?course=opt11-1&page=2&mode=full) | 光是一种电磁波 | 上栏波段次序与放大光谱波长方向相反。统一短波到长波方向，改用科学计数法。 |
| 882 | [3](http://127.0.0.1:8787/slides.html?course=opt11-1&page=3&mode=full) | 平面电磁波的两个场分量 | 两行传播公式的分数拥挤，电磁波图的分量像两个平行方向。分行排式并补正交方向。 |
| 883 | [4](http://127.0.0.1:8787/slides.html?course=opt11-1&page=4&mode=full) | 为什么用电场描述光的偏振？ | “哪个是光”误导且对电场作用重复三次。用偏振片例子说明为何采用电场描述。 |
| 884 | [5](http://127.0.0.1:8787/slides.html?course=opt11-1&page=5&mode=full) | 光从真空进入透明介质 | 光速和折射率分栏条件不清，明确静止界面上频率不变及常见透明介质范围。 |
| 885 | [6](http://127.0.0.1:8787/slides.html?course=opt11-1&page=6&mode=full) | 相干性与可见的干涉条纹 | “三条件缺一不可”混淆相干性与直接可见的干涉。重排为定义和实验条件两组。 |
| 886 | [7](http://127.0.0.1:8787/slides.html?course=opt11-1&page=7&mode=full) | 从干涉项判断明暗 | 光强公式补同偏振条件，强弱极值与判据同行，区分相位稳定与强度比对可见度的影响。 |
| 887 | [8](http://127.0.0.1:8787/slides.html?course=opt11-1&page=8&mode=full) | 普通光源中的自发辐射 | 能级图中的光子和吸收字小，强调一次能级差和统计发光，而非一律相同寿命。 |
| 888 | [9](http://127.0.0.1:8787/slides.html?course=opt11-1&page=9&mode=full) | 一次发光形成多长的波列？ | 原波列初相有差异，但两行波包在相同时刻整齐分段。错开独立发射事件，标明长度仅作估算。 |
| 889 | [10](http://127.0.0.1:8787/slides.html?course=opt11-1&page=10&mode=full) | 为什么两盏普通灯照不到稳定的干涉条纹？ | 不能将所有普通光源的相干时间都定为固定数值，时间平均公式换成数学排版。 |
| 890 | [11](http://127.0.0.1:8787/slides.html?course=opt11-1&page=11&mode=full) | 怎样从同一光源得到两束相干光？ | 分光后的相位还受光程及反射影响，说明光程差要落在相干范围内。 |
| 891 | [12](http://127.0.0.1:8787/slides.html?course=opt11-1&page=12&mode=full) | 波阵面分割法　杨氏双缝 | 双缝图的入射圆波没有到达两缝，重画同一波面和明暗条纹示意。 |
| 892 | [13](http://127.0.0.1:8787/slides.html?course=opt11-1&page=13&mode=full) | 振幅分割法　薄膜反射 | 上表面反射线与入射角不等且折射方向欠清晰。按同一法线重画两束平行出射光。 |
| 893 | [14](http://127.0.0.1:8787/slides.html?course=opt11-1&page=14&mode=full) | 本节小结 | 干涉公式用纯文本下标，改为数学式并注明同偏振、相干条件。 |

### 11-2 杨氏双缝干涉 劳埃德镜

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 894 | [1](http://127.0.0.1:8787/slides.html?course=opt11-2&page=1&mode=full) | 开场探究　在同一块屏上，红光和蓝光哪一种的明纹间距更大？ | 比较红蓝两色时封面曲线仍是蓝绿，改用对应波长的颜色和线型。 |
| 895 | [2](http://127.0.0.1:8787/slides.html?course=opt11-2&page=2&mode=full) | 杨氏双缝实验装置 | 以 P 为圆心、r₁ 为半径画虚线弧，在较长光路上截出准确的路程差。下一页再作远场近似。 |
| 896 | [3](http://127.0.0.1:8787/slides.html?course=opt11-2&page=3&mode=full) | 求两条光路的几何路程差 | “远场”与“小角”是两步不同近似，按推导次序排布，补右侧几何图。 |
| 897 | [4](http://127.0.0.1:8787/slides.html?course=opt11-2&page=4&mode=full) | 屏上哪些位置是亮纹？ | 把干涉极大和极小对称排布，说明整数级次，去掉冗余正负号。 |
| 898 | [5](http://127.0.0.1:8787/slides.html?course=opt11-2&page=5&mode=full) | 从波程差求条纹位置和间距 | 明纹、暗纹公式仅靠颜色区分，补明暗标签，放大级次与条纹间距标记。 |
| 899 | [6](http://127.0.0.1:8787/slides.html?course=opt11-2&page=6&mode=full) | 用白光照射双缝 | 白光示意图挤成小条。以同一组波长叠加显示中央白纹、色散和外侧低对比度。 |
| 900 | [7](http://127.0.0.1:8787/slides.html?course=opt11-2&page=7&mode=full) | 改变哪个量能拉开条纹？ | 红绿紫条纹的零级未对齐，波长字样压在黑底上。按同一中心画等比例间距。 |
| 901 | [8](http://127.0.0.1:8787/slides.html?course=opt11-2&page=8&mode=full) | 例 1　改变缝距，计算条纹间距 | 题干与已知卡重复，整理单位换算与两次试验的列距。 |
| 902 | [9](http://127.0.0.1:8787/slides.html?course=opt11-2&page=9&mode=full) | 例 1　用同一公式比较两次实验 | 两次计算改为相同格式，提前出现的答案框改放已知量，统一末式的有效数字。 |
| 903 | [10](http://127.0.0.1:8787/slides.html?course=opt11-2&page=10&mode=full) | 例 2　从同侧两条亮纹的距离反求波长 | 在屏上标出同侧第一至第四级亮纹的测量区间，引导先数间隔，再反求波长。 |
| 904 | [11](http://127.0.0.1:8787/slides.html?course=opt11-2&page=11&mode=full) | 例 2　数清条纹间隔 | 上方答案框与下栏末式太靠边，突出同侧三级间距及最近暗纹半间距。 |
| 905 | [12](http://127.0.0.1:8787/slides.html?course=opt11-2&page=12&mode=full) | 杨氏双缝干涉的光强分布 | 数式末尾有纯文本根号，统一相位符号并补稳定相干的限制。 |
| 906 | [13](http://127.0.0.1:8787/slides.html?course=opt11-2&page=13&mode=full) | 等强双缝的光强分布 | 光强峰值标注压线，图中零级和相邻零点需要标记。 |
| 907 | [14](http://127.0.0.1:8787/slides.html?course=opt11-2&page=14&mode=full) | 光进入介质后，波长怎样改变？ | 介质与真空的量按两栏对齐，说明波长转换和统一参考波长。 |
| 908 | [15](http://127.0.0.1:8787/slides.html?course=opt11-2&page=15&mode=full) | 光程与光程差 | 光程图中的两条光路所处介质标号不一致，标清折射率以及采用真空波长。 |
| 909 | [16](http://127.0.0.1:8787/slides.html?course=opt11-2&page=16&mode=full) | 用光程差判断干涉明暗 | 判据中波长应为真空波长。加入初相及反射相移的适用前提。 |
| 910 | [17](http://127.0.0.1:8787/slides.html?course=opt11-2&page=17&mode=full) | 例 3　给双缝的上缝加一片云母 | 云母片厚度和折射率标记很小，重画上缝插片与几何中心。 |
| 911 | [18](http://127.0.0.1:8787/slides.html?course=opt11-2&page=18&mode=full) | 例 3　光程改变与条纹移动 | 6.96 不是整数级，取绝对波程差解释近亮纹，明确中央亮纹实际移动方向。 |
| 912 | [19](http://127.0.0.1:8787/slides.html?course=opt11-2&page=19&mode=full) | 源缝宽度与空间相干性 | 旧图用整体变暗代替对比度变化。用等平均亮度展示扩展源导致可见度降低。 |
| 913 | [20](http://127.0.0.1:8787/slides.html?course=opt11-2&page=20&mode=full) | 劳埃德镜 | 镜面延长至屏上接触点，画出虚光源以及反射相位变化的适用条件。 |
| 914 | [21](http://127.0.0.1:8787/slides.html?course=opt11-2&page=21&mode=full) | 例 4　用湖面反射测量射电星仰角 | 远处射电星的入射线本应平行，重画反射点 A、同相点 B、接收器 C 和仰角。 |
| 915 | [22](http://127.0.0.1:8787/slides.html?course=opt11-2&page=22&mode=full) | 例 4　从同一波面比较两条光路 | 推导从几何投影直接得到两路之差，标明反射相变和首个极大的级次。 |
| 916 | [23](http://127.0.0.1:8787/slides.html?course=opt11-2&page=23&mode=full) | 本节小结 | 统一下标和屏距、波长、光程差记号，给屏上单点判断的步骤。 |

### 11-3 薄膜干涉

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 917 | [1](http://127.0.0.1:8787/slides.html?course=opt11-3&page=1&mode=full) | 开场探究　空气中的透明薄膜越来越厚，反射光会一直变亮吗？ | 封面的反射率曲线与膜厚刻度清楚。保留拖动到第一个极值的任务。 |
| 918 | [2](http://127.0.0.1:8787/slides.html?course=opt11-3&page=2&mode=full) | 理想透镜的等光程性 | 斜入射的焦点还画在光轴上。重排两种平行光，分别画波面和焦平面。 |
| 919 | [3](http://127.0.0.1:8787/slides.html?course=opt11-3&page=3&mode=full) | 比较薄膜两侧反射的光 | 光线编号细小且离线远，投影 D 不清楚，重画反射、折射和垂足。 |
| 920 | [4](http://127.0.0.1:8787/slides.html?course=opt11-3&page=4&mode=full) | 反射光的有效光程差 | 推导提到四个点，原页没有图。右栏同步给出光路，左栏分步读几何关系。 |
| 921 | [5](http://127.0.0.1:8787/slides.html?course=opt11-3&page=5&mode=full) | 用折射定律消去入射角 | 跳过化简容易丢掉余弦因子。突出折射定律与化简中间式，明暗两栏统一波长。 |
| 922 | [6](http://127.0.0.1:8787/slides.html?course=opt11-3&page=6&mode=full) | 透射光为什么与反射光互补？ | 未给出 4、5 两条透射光的路线。用图演示多出的往返，注明反射相移的条件。 |
| 923 | [7](http://127.0.0.1:8787/slides.html?course=opt11-3&page=7&mode=full) | 垂直入射时怎样数半波损失？ | 垂直入射图的字小，箭头悬在膜外。用上下两行配对图与公式，分清相移次数。 |
| 924 | [8](http://127.0.0.1:8787/slides.html?course=opt11-3&page=8&mode=full) | 例 1　从两个方向看海面油膜 | 油、水的折射率编号与通式错位。使用介质名作下标，分开反射和透射观察位置。 |
| 925 | [9](http://127.0.0.1:8787/slides.html?course=opt11-3&page=9&mode=full) | 例 1　从上方观察反射光 | 可见波段夹在两种不可见波长之间。按级次依次排列并标出绿光反射峰。 |
| 926 | [10](http://127.0.0.1:8787/slides.html?course=opt11-3&page=10&mode=full) | 例 1　从水下观察透射光 | 对透射峰为何有半波附加需要解释。列出波长，并说明颜色还取决于光谱等因素。 |
| 927 | [11](http://127.0.0.1:8787/slides.html?course=opt11-3&page=11&mode=full) | 增透膜和增反膜 | 箭头没有连到下表面。按真实反射界面画光路，区分相位抵消与振幅完全相消。 |
| 928 | [12](http://127.0.0.1:8787/slides.html?course=opt11-3&page=12&mode=full) | 例 2　给镜头镀氟化镁薄膜 | 三处重复给定条件或公式。用已知框存参数，把下方留给判断最小厚度的引导。 |
| 929 | [13](http://127.0.0.1:8787/slides.html?course=opt11-3&page=13&mode=full) | 例 2　求最薄的增透膜 | 答案在计算前显露且下标未排。给定框保留波长和折射率，末式再给数值。 |
| 930 | [14](http://127.0.0.1:8787/slides.html?course=opt11-3&page=14&mode=full) | 例 3　用反射光测酒精挥发速率 | 重复的提示提前给出全部解法。突出相邻极大的时间差与均匀挥发假设。 |
| 931 | [15](http://127.0.0.1:8787/slides.html?course=opt11-3&page=15&mode=full) | 例 3　从厚度变化算挥发速率 | 答案框提前出现，挥发体积与剩余液体的变化符号易混。分清厚度减量、液体变化和挥发速率。 |
| 932 | [16](http://127.0.0.1:8787/slides.html?course=opt11-3&page=16&mode=full) | 本节小结 | 下标和半波长公式混排，分栏对照反射、透射条件，补上下表面折射率的次序。 |

### 11-4 劈尖 牛顿环 迈克尔孙干涉仪

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 933 | [1](http://127.0.0.1:8787/slides.html?course=opt11-4&page=1&mode=full) | 开场探究　劈尖与牛顿环 | 封面“劈尖牛顿环”连成一个词，分清劈尖、牛顿环与干涉仪三个主题。 |
| 934 | [2](http://127.0.0.1:8787/slides.html?course=opt11-4&page=2&mode=full) | 空气劈尖中的反射光 | 劈尖的垫片悬空，入射箭头在同一面戛然而止。画出接触点与厚端，放大空气层。 |
| 935 | [3](http://127.0.0.1:8787/slides.html?course=opt11-4&page=3&mode=full) | 明纹与暗纹分别对应多厚的膜？ | 左右级次起点不一致，明确明纹从第一级、暗纹从零级开始。 |
| 936 | [4](http://127.0.0.1:8787/slides.html?course=opt11-4&page=4&mode=full) | 劈尖条纹的间距 | 俯视图和侧视图挤到右下角，按同一水平坐标画条纹与厚度，区分正切和小角近似。 |
| 937 | [5](http://127.0.0.1:8787/slides.html?course=opt11-4&page=5&mode=full) | 劈尖角增大时，暗纹向哪边移动？ | 插图缺失使条纹移动方向难懂。上下对齐同一级暗纹，指出固定观察点的计数。 |
| 938 | [6](http://127.0.0.1:8787/slides.html?course=opt11-4&page=6&mode=full) | 例 1　空气劈尖中有几条暗纹？ | 底栏纯文本下标且先给结论，改成判断棱边是否计数的问题。 |
| 939 | [7](http://127.0.0.1:8787/slides.html?course=opt11-4&page=7&mode=full) | 例 1　级次从零开始计数 | 非整数 141.2 不是级次，改写成不等式和取整，用数值核查下一条暗纹。 |
| 940 | [8](http://127.0.0.1:8787/slides.html?course=opt11-4&page=8&mode=full) | 怎样用等厚条纹测量微小长度？ | 右栏三条长度失衡，明确公式中长度、细丝直径和条纹间距的关系。 |
| 941 | [9](http://127.0.0.1:8787/slides.html?course=opt11-4&page=9&mode=full) | 牛顿环的空气层 | 原平凸透镜漂在板上，半径与厚度没有共用端点。重画球冠、接触点和半径。 |
| 942 | [10](http://127.0.0.1:8787/slides.html?course=opt11-4&page=10&mode=full) | 由球面几何求环纹半径 | 牛顿环图片过小、色环粘成一团。按半径平方比例重画，公式与图分栏。 |
| 943 | [11](http://127.0.0.1:8787/slides.html?course=opt11-4&page=11&mode=full) | 用暗环半径测曲率半径 | 半径符号有纯文本下标，补液体折射率条件，区分半径增大与间距减小。 |
| 944 | [12](http://127.0.0.1:8787/slides.html?course=opt11-4&page=12&mode=full) | 例 2　玻璃板上油滴的反射条纹 | 将厚度变化、介质顺序和观察方向分开，用问题引导判断附加相移。 |
| 945 | [13](http://127.0.0.1:8787/slides.html?course=opt11-4&page=13&mode=full) | 例 2　从边界往中心数亮环 | 画出油膜从边界向内的零至三级亮纹，区分包含边界的总数和油膜内部的环数。 |
| 946 | [14](http://127.0.0.1:8787/slides.html?course=opt11-4&page=14&mode=full) | 迈克尔孙干涉仪 | 干涉仪的 45 度镜面与反射方向不符。重画分束、补偿、两臂、观察端和虚像。 |
| 947 | [15](http://127.0.0.1:8787/slides.html?course=opt11-4&page=15&mode=full) | 用虚像把两条光臂放到一起 | 补虚像光路与往返示意，说明正入射和相位常量对条纹计数的影响。 |
| 948 | [16](http://127.0.0.1:8787/slides.html?course=opt11-4&page=16&mode=full) | 移动反射镜时怎样读条纹？ | 明确等倾圆环的观察条件，画出镜距增大前后的同级亮环。把方向判断和计数公式分开。 |
| 949 | [17](http://127.0.0.1:8787/slides.html?course=opt11-4&page=17&mode=full) | 只在一条光臂中插入介质 | 介质厚度的 l 像数字 1。统一弯体长度记号，画往返两次穿片。 |
| 950 | [18](http://127.0.0.1:8787/slides.html?course=opt11-4&page=18&mode=full) | 例 3　用干涉仪测空气的折射率 | 给定框有重复，突出抽空的管和充气的管、条纹移动与单程管长。 |
| 951 | [19](http://127.0.0.1:8787/slides.html?course=opt11-4&page=19&mode=full) | 例 3　先算折射率比 1 大多少 | 空气折射率贴着长式，拆出相对 1 的增量及无量纲检验。 |
| 952 | [20](http://127.0.0.1:8787/slides.html?course=opt11-4&page=20&mode=full) | 本节小结 | 把三种装置分栏归纳。去掉对所有装置通用的半波附加式。 |

### 11-5 光的衍射

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 953 | [1](http://127.0.0.1:8787/slides.html?course=opt11-5&page=1&mode=full) | 开场探究　同一束光通过两个不同大小的孔，何时可以忽略二次相位？ | 封面同屏比较两个孔径，横轴传播距离、纵轴菲涅耳数的层次明确，保留滑动比较。 |
| 954 | [2](http://127.0.0.1:8787/slides.html?course=opt11-5&page=2&mode=full) | 光的衍射现象 | 波阵面与屏的距离过大，条纹像等强色块。放大缝口与屏的明暗分布，标出中央和侧纹。 |
| 955 | [3](http://127.0.0.1:8787/slides.html?course=opt11-5&page=3&mode=full) | 何时容易观察到衍射？ | “看不到衍射”过于绝对。用尺度比和具体观察条件区分衍射弱与不存在。 |
| 956 | [4](http://127.0.0.1:8787/slides.html?course=opt11-5&page=4&mode=full) | 惠更斯–菲涅耳原理 | 面元悬在波面之外。让面元、法线和观察方向共点，突出倾角。 |
| 957 | [5](http://127.0.0.1:8787/slides.html?course=opt11-5&page=5&mode=full) | 一个面元对观察点的贡献 | 微分贡献和有限面元混用，分开单个面元的场和整张波面的合成。 |
| 958 | [6](http://127.0.0.1:8787/slides.html?course=opt11-5&page=6&mode=full) | 菲涅耳衍射与夫琅禾费衍射 | 两类衍射图内的字太小，按保留的二次相位或远场近似来区分两种情况。 |
| 959 | [7](http://127.0.0.1:8787/slides.html?course=opt11-5&page=7&mode=full) | 用透镜在实验台上观察远场衍射 | 平行衍射光经第二块透镜会聚到后焦平面上的 P。观察点高度随入射方向和焦距确定，过光心的光线不偏折。 |
| 960 | [8](http://127.0.0.1:8787/slides.html?course=opt11-5&page=8&mode=full) | 用同一条叠加原理理解干涉与衍射 | 右栏“求和或积分”容易被当成硬性区分。改为从振幅相加理解，并说明双缝包络条件。 |
| 961 | [9](http://127.0.0.1:8787/slides.html?course=opt11-5&page=9&mode=full) | 本节小结 | 把倾斜因子与相位、近场与远场分成两组，整合暗纹公式所用的缝宽记号。 |

### 11-6 夫琅禾费单缝衍射

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 962 | [1](http://127.0.0.1:8787/slides.html?course=opt11-6&page=1&mode=full) | 开场探究　单缝加宽一倍，中央亮纹的宽度会怎样变？ | 两条不同线型曲线共用坐标，第一暗点易于比较。保留“各自峰值”归一化说明。 |
| 963 | [2](http://127.0.0.1:8787/slides.html?course=opt11-6&page=2&mode=full) | 单缝衍射装置 | 同向光线画成不同角度，缝宽和焦平面标记过小。按相同衍射角作会聚光路。 |
| 964 | [3](http://127.0.0.1:8787/slides.html?course=opt11-6&page=3&mode=full) | 用半波带判断相消 | 半波带的分界太细，光程差没有对应关系，重画为可配对的子带和独立余带。 |
| 965 | [4](http://127.0.0.1:8787/slides.html?course=opt11-6&page=4&mode=full) | 零点可以精确判断，侧峰位置需要估计 | 区分精确暗纹和侧峰估计式，突出第一侧峰两个数值的差别。 |
| 966 | [5](http://127.0.0.1:8787/slides.html?course=opt11-6&page=5&mode=full) | 单缝衍射的光强分布 | 强度曲线的轴与零点难读，条纹与曲线按同一横坐标重画，突出第一对暗纹。 |
| 967 | [6](http://127.0.0.1:8787/slides.html?course=opt11-6&page=6&mode=full) | 把衍射角换成屏上距离 | 小角条件重复三次，改以焦距和屏上距离的几何关系串起公式。 |
| 968 | [7](http://127.0.0.1:8787/slides.html?course=opt11-6&page=7&mode=full) | 第一暗纹决定中央亮纹的边界 | 上方框先给出宽度且 2x1 未排。框内先标两侧边界，末尾再给宽度。 |
| 969 | [8](http://127.0.0.1:8787/slides.html?course=opt11-6&page=8&mode=full) | 缝宽和波长怎样影响中央亮纹？ | 简单箭头堆叠。用相同显示尺度对比原缝、宽缝和长波长的衍射条纹。 |
| 970 | [9](http://127.0.0.1:8787/slides.html?course=opt11-6&page=9&mode=full) | 从两条暗纹求中央亮纹宽度 | 原图太小且光线不平行。用屏上条纹直接对照边界、坐标范围和中央宽度。 |
| 971 | [10](http://127.0.0.1:8787/slides.html?course=opt11-6&page=10&mode=full) | 侧面亮纹与中央亮纹的宽度比 | 相邻暗纹的宽度关系与推论重复。把中央区和侧区直接标在同一条纹带上。 |
| 972 | [11](http://127.0.0.1:8787/slides.html?course=opt11-6&page=11&mode=full) | 移动狭缝和倾斜入射光有什么不同？ | 平移狭缝和斜入射时的主峰画在同一横轴尺度上，区分共同相位和相对相位。 |
| 973 | [12](http://127.0.0.1:8787/slides.html?course=opt11-6&page=12&mode=full) | 例 1　在焦平面上量亮纹 | 题干和提示重复报数，改为给定框统一单位，先问如何确定两边界。 |
| 974 | [13](http://127.0.0.1:8787/slides.html?course=opt11-6&page=13&mode=full) | 例 1　由角度换算两个宽度 | 解题框在第一步泄露答案。只给测量参数，算出第一暗纹后再比较两个宽度。 |
| 975 | [14](http://127.0.0.1:8787/slides.html?course=opt11-6&page=14&mode=full) | 例 2　雷达主波束覆盖多长的路段？ | 雷达、路边和射束关系没有示意图，补标垂距、方向角与波束两侧。 |
| 976 | [15](http://127.0.0.1:8787/slides.html?course=opt11-6&page=15&mode=full) | 例 2　先求波束角，再求远近两端的间距 | 上方先给答案，长度下取整不当。保留三角关系，示意近远两个交点再取距离之差。 |
| 977 | [16](http://127.0.0.1:8787/slides.html?course=opt11-6&page=16&mode=full) | 本节小结 | 正文用纯文本上下标，按相消、侧峰、边界和宽度四个问题重排。 |

### 11-7 圆孔衍射 光学仪器的分辨率

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 978 | [1](http://127.0.0.1:8787/slides.html?course=opt11-7&page=1&mode=full) | 开场探究　两星的角距只有 1 角秒，理想圆孔望远镜需要多大口径？ | 角秒与孔径的换算直接对应封面问题，保留图线和拖动读数。 |
| 979 | [2](http://127.0.0.1:8787/slides.html?course=opt11-7&page=2&mode=full) | 圆孔衍射 | 光屏与艾里斑正面图重叠。分开光路剖面和焦斑，画出第一暗环的方向。 |
| 980 | [3](http://127.0.0.1:8787/slides.html?course=opt11-7&page=3&mode=full) | 艾里斑的角半径和直径 | 右下角艾里斑缩成邮票。放大到右半屏，标明从中心量到第一暗环的半径。 |
| 981 | [4](http://127.0.0.1:8787/slides.html?course=opt11-7&page=4&mode=full) | 瑞利判据 | 不可分辨时的合成曲线冲出边框。按圆孔衍射的光强相加重绘三组，统一纵轴范围。 |
| 982 | [5](http://127.0.0.1:8787/slides.html?course=opt11-7&page=5&mode=full) | 多大的角距离才算恰能分辨？ | 按圆孔衍射积分计算两斑恰能分辨时的光强剖面，标出中点合光强与单峰值之比。 |
| 983 | [6](http://127.0.0.1:8787/slides.html?course=opt11-7&page=6&mode=full) | 最小分辨角与分辨本领 | 把残留的 θ_R 等改成数学下标，最小分辨角与其倒数分开讲。 |
| 984 | [7](http://127.0.0.1:8787/slides.html?course=opt11-7&page=7&mode=full) | 用哈勃望远镜的口径估算衍射极限 | 参数卡过早给结果且把估算距离混成设备参数。区分题设距离与衍射极限。 |
| 985 | [8](http://127.0.0.1:8787/slides.html?course=opt11-7&page=8&mode=full) | 例 1　人眼能分开多近的两点？ | 在眼与物点示意图上分别画出视角、观察距离和物方间距，区分物方与像方。 |
| 986 | [9](http://127.0.0.1:8787/slides.html?course=opt11-7&page=9&mode=full) | 例 1　先求角度，再求物方距离 | 物间距与视网膜像间距需区分，补弧度换角秒的关系和小角近似号。 |
| 987 | [10](http://127.0.0.1:8787/slides.html?course=opt11-7&page=10&mode=full) | 例 2　大口径望远镜的分辨本领 | 理论口径旁加入同一波长时两种口径的归一化角分布，说明峰宽与分辨本领的关系。 |
| 988 | [11](http://127.0.0.1:8787/slides.html?course=opt11-7&page=11&mode=full) | 例 2　从最小分辨角到分辨本领 | 去掉首步答案。先由口径算分辨角，再取倒数，按口径比核对。 |
| 989 | [12](http://127.0.0.1:8787/slides.html?course=opt11-7&page=12&mode=full) | 例 3　比较两部雷达的主波束 | 两台雷达的直径放在同一个框，易配错数据。并排区分给定波长与给定频率。 |
| 990 | [13](http://127.0.0.1:8787/slides.html?course=opt11-7&page=13&mode=full) | 例 3　用波长与口径之比比较方向性 | 一开始先报两个角度。改为给定光速，说明这两个半角都按第一零点定义。 |
| 991 | [14](http://127.0.0.1:8787/slides.html?course=opt11-7&page=14&mode=full) | 本节小结 | 角半径、直径和最小分辨角要分清。分组列关键公式，补理想衍射条件。 |

### 11-8 衍射光栅

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 992 | [1](http://127.0.0.1:8787/slides.html?course=opt11-8&page=1&mode=full) | 开场探究　满足光栅方程的每一级都看得到吗？ | 封面光栅常量中的 a 在正文改为 b，统一缝宽符号。 |
| 993 | [2](http://127.0.0.1:8787/slides.html?course=opt11-8&page=2&mode=full) | 光栅的周期 | 刻线密度与照亮的缝数都记作 N，易混。以单位长度换算周期并配剖面图。 |
| 994 | [3](http://127.0.0.1:8787/slides.html?course=opt11-8&page=3&mode=full) | 光栅条纹怎样形成？ | 原图各级光在透镜前后发散和会聚关系有误。只跟踪一束平行衍射光，区分间距与缝宽。 |
| 995 | [4](http://127.0.0.1:8787/slides.html?course=opt11-8&page=4&mode=full) | 正入射时的光栅方程 | 将正负级次合并到整数 k，补出法线起算和单缝包络的限制。 |
| 996 | [5](http://127.0.0.1:8787/slides.html?course=opt11-8&page=5&mode=full) | 为什么可见的级次有上限？ | 掠射极限与屏上可见级次混淆。明确等号只给出平行光栅的方向。 |
| 997 | [6](http://127.0.0.1:8787/slides.html?course=opt11-8&page=6&mode=full) | 照亮的缝越多，主峰怎样变化？ | 不同缝数共用峰高却标“更亮”，原曲线还有竖向断线。按各自峰值归一，分述峰宽、峰高的条件。 |
| 998 | [7](http://127.0.0.1:8787/slides.html?course=opt11-8&page=7&mode=full) | 缺级　主极大与单缝暗纹重合 | 包络峰与零级错位，竖线高度与单缝因子无关。按真实强度计算缺级位置。 |
| 999 | [8](http://127.0.0.1:8787/slides.html?course=opt11-8&page=8&mode=full) | 白光的光栅光谱 | 白光光谱只有文字箭头，新画左右对称的色散带并标出零级与色序。 |
| 1000 | [9](http://127.0.0.1:8787/slides.html?course=opt11-8&page=9&mode=full) | 光谱重叠与常见谱形 | 连续谱、线谱和带谱只有名称。配带状示意，给出不同级重合的简单数值例子。 |
| 1001 | [10](http://127.0.0.1:8787/slides.html?course=opt11-8&page=10&mode=full) | 例 1　白光第三级光谱的张角 | 给定框中数字与题干重复。分清光栅常量和波长，先问长波端能否到达第三级。 |
| 1002 | [11](http://127.0.0.1:8787/slides.html?course=opt11-8&page=11&mode=full) | 例 1　确定第三级的长波截止 | 把紫端、长波截止和张角分步列式，区分掠射理论边界与实际屏接收角度。 |
| 1003 | [12](http://127.0.0.1:8787/slides.html?course=opt11-8&page=12&mode=full) | 例 2　由已知级次与缺级求光栅参数 | 厘清第二级已知定出周期，第三级缺级只限制缝宽，求最小透光宽度。 |
| 1004 | [13](http://127.0.0.1:8787/slides.html?course=opt11-8&page=13&mode=full) | 例 2　先排除掠射，再排除缺级 | 补不同单缝暗纹级次与最小缝宽的关系，分开缺级和掠射两种剔除理由。 |
| 1005 | [14](http://127.0.0.1:8787/slides.html?course=opt11-8&page=14&mode=full) | 为什么用晶体研究 X 射线？ | 文字说明过散。对比光栅和晶体的空间尺度，说明晶面反射的实际含义。 |
| 1006 | [15](http://127.0.0.1:8787/slides.html?course=opt11-8&page=15&mode=full) | 布拉格条件　相邻晶面多出两段路程 | 单条折线不能说明为何往返多出两段。重画两平行晶面、垂足与掠射角。 |
| 1007 | [16](http://127.0.0.1:8787/slides.html?course=opt11-8&page=16&mode=full) | 布拉格条件可以反求哪些量？ | 按求波长与求面间距分列。晶体结构还依赖强度与建模，避免把照片当成原子排布。 |
| 1008 | [17](http://127.0.0.1:8787/slides.html?course=opt11-8&page=17&mode=full) | 例 3　用同一组晶面比较两种 X 射线 | 题干中角分、十进制度与级次混排，补角度换算和两次同一晶面条件。 |
| 1009 | [18](http://127.0.0.1:8787/slides.html?course=opt11-8&page=18&mode=full) | 例 3　先标定面间距，再测未知波长 | 取消提前出现的结果卡，按固定间距先后代入两个角。说明高阶对应更短波长。 |
| 1010 | [19](http://127.0.0.1:8787/slides.html?course=opt11-8&page=19&mode=full) | 本节小结 | 统一光栅缝宽、周期和晶面间距符号，用不同测角基准区别两式。 |

### 11-9 光的偏振性 马吕斯定律

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 1011 | [1](http://127.0.0.1:8787/slides.html?course=opt11-9&page=1&mode=full) | 开场探究　在两片正交的偏振片中间插入第三片，为什么反而能透光？ | 封面给中间片的转角和总透射率，图线与角度滑杆一致。保留两个端点和峰值。 |
| 1012 | [2](http://127.0.0.1:8787/slides.html?course=opt11-9&page=2&mode=full) | 从偏振看光的横波性 | 旧图没有把传播、振动两方向画清。用同一传播方向并排比较横波与纵波。 |
| 1013 | [3](http://127.0.0.1:8787/slides.html?course=opt11-9&page=3&mode=full) | 自然光怎样分解？ | 自然光的 I₀/2 重复，改为说明正交分量等强且不相关，任一透振轴如何取分量。 |
| 1014 | [4](http://127.0.0.1:8787/slides.html?course=opt11-9&page=4&mode=full) | 迎着光束看偏振态 | “三种”标题与四种图例不符，符号说明过小。统一从迎光方向看振动，区别统计分布与端点轨迹。 |
| 1015 | [5](http://127.0.0.1:8787/slides.html?course=opt11-9&page=5&mode=full) | 偏振片选择哪个方向？ | 重复定义偏振片。把二向色性、透振轴和理想透射条件按因果顺序放置。 |
| 1016 | [6](http://127.0.0.1:8787/slides.html?course=opt11-9&page=6&mode=full) | 起偏与检偏　把电场投影到透振轴 | 把片倾斜画成转动透振轴会误导。正视两个轴，画出场在第二轴上的投影与直角。 |
| 1017 | [7](http://127.0.0.1:8787/slides.html?course=opt11-9&page=7&mode=full) | 马吕斯定律 | 曲线刻度太小，放大零点和峰值，明确 I₀ 是入射到检偏器上的线偏振光强。 |
| 1018 | [8](http://127.0.0.1:8787/slides.html?course=opt11-9&page=8&mode=full) | 自然光通过一片理想偏振片 | 一半结论出现三次，补给自然光正交分量的解释及圆偏振光的判别限制。 |
| 1019 | [9](http://127.0.0.1:8787/slides.html?course=opt11-9&page=9&mode=full) | 例　分别测两片偏振片的透射光强 | 原文似乎让两片串联测量。明确每次只放一片，给出两次单片读数。 |
| 1020 | [10](http://127.0.0.1:8787/slides.html?course=opt11-9&page=10&mode=full) | 例　分别反求透振轴与入射偏振方向的夹角 | 分别反解两次余弦平方，说明取轴的锐角，第二次补代入步骤。 |
| 1021 | [11](http://127.0.0.1:8787/slides.html?course=opt11-9&page=11&mode=full) | 例　为什么有两个可能的夹角？ | 两个角度难凭文字区分，画同侧与异侧两组轴线，注明参照轴。 |
| 1022 | [12](http://127.0.0.1:8787/slides.html?course=opt11-9&page=12&mode=full) | 在两片正交偏振片之间插入第三片 | 沿传播方向依次画出三片透振轴。标明中间片相对于第一片的转角。 |
| 1023 | [13](http://127.0.0.1:8787/slides.html?course=opt11-9&page=13&mode=full) | 本节小结 | 自然光通过第一片与线偏振光检偏的条件不同。并列展示，数字和下标统一数学排版。 |

### 11-10 反射光和折射光的偏振

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 1024 | [1](http://127.0.0.1:8787/slides.html?course=opt11-10&page=1&mode=full) | 开场探究　自然光照到玻璃表面，在哪个角度反射光只剩 s 偏振？ | 封面同图展示两种反射率，滑动过 56.3° 时可看到 p 曲线接近零，保留。 |
| 1025 | [2](http://127.0.0.1:8787/slides.html?course=opt11-10&page=2&mode=full) | 反射光与折射光的偏振 | 折射光及平行分量两标签相压，折射率又在同侧。按斯涅尔关系重画并移开说明。 |
| 1026 | [3](http://127.0.0.1:8787/slides.html?course=opt11-10&page=3&mode=full) | 何时反射光只剩一个偏振分量？ | 将封面同一模型的两条反射率曲线并入讲解，标明入射角增大时 p 分量归零再增大的过程。 |
| 1027 | [4](http://127.0.0.1:8787/slides.html?course=opt11-10&page=4&mode=full) | 布儒斯特定律 | 直角标志贴在角弧上，重新按布儒斯特角和折射角画两束相互垂直的光。 |
| 1028 | [5](http://127.0.0.1:8787/slides.html?course=opt11-10&page=5&mode=full) | 为什么此时反射光和折射光垂直？ | 结论与底栏重复，补经折射定律到余角关系的一步，保留同图便于指示。 |
| 1029 | [6](http://127.0.0.1:8787/slides.html?course=opt11-10&page=6&mode=full) | 把光路反过来，布儒斯特角怎样变？ | 反向时要交换入射与出射介质。并列正反两式，补空气和玻璃的角度对照。 |
| 1030 | [7](http://127.0.0.1:8787/slides.html?course=opt11-10&page=7&mode=full) | 玻璃片堆怎样提高透射光的偏振度？ | 连续透射光被画成锯齿，且偏振度与强度混淆。改为平行板逐次折射，描述剩余 s 分量。 |
| 1031 | [8](http://127.0.0.1:8787/slides.html?course=opt11-10&page=8&mode=full) | 例 1　水面与水下玻璃板的反射 | 原题没有图，无法确定倾斜方向。标明水面、板面和各自的法线，给出约定构型。 |
| 1032 | [9](http://127.0.0.1:8787/slides.html?course=opt11-10&page=9&mode=full) | 例 1　比较水中光线与两条法线的夹角 | 原文三角形未标。改用法线夹角求两角之差，补回对应图并统一取值精度。 |
| 1033 | [10](http://127.0.0.1:8787/slides.html?course=opt11-10&page=10&mode=full) | 例 2　平板玻璃的两个反射面 | 平行板两面法线平行，需用反向布儒斯特角说明第二面。补双界面光路图。 |
| 1034 | [11](http://127.0.0.1:8787/slides.html?course=opt11-10&page=11&mode=full) | 本节小结 | 改用 s、p 与明确的方位说明，正反入射和余角公式对齐。 |

### 11-11 双折射

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 1035 | [1](http://127.0.0.1:8787/slides.html?course=opt11-11&page=1&mode=full) | 开场探究　沿哪个方向，方解石中两种本征波的相速度相等？ | 相折射率曲线被压在坐标顶部。为本例设置有刻度的纵轴范围，放大细微差别。 |
| 1036 | [2](http://127.0.0.1:8787/slides.html?course=opt11-11&page=2&mode=full) | 双折射现象 | 平行平板中 e 光在出射后仍持续偏折。画晶内走离、晶外平行的两束以及屏上光点。 |
| 1037 | [3](http://127.0.0.1:8787/slides.html?course=opt11-11&page=3&mode=full) | 怎样描述两种本征波？ | “各向速度”易与能流混淆。把相速度、有效折射率与界面相位匹配分开，清理 n_o 等记号。 |
| 1038 | [4](http://127.0.0.1:8787/slides.html?course=opt11-11&page=4&mode=full) | o 光和 e 光的偏振方向 | 两行重复同一结论。给出共同主平面的条件，画两条互相垂直的偏振轴。 |
| 1039 | [5](http://127.0.0.1:8787/slides.html?course=opt11-11&page=5&mode=full) | 观察点光源发出的两种子波面 | 旧图把半径方向直接当相速度方向。重画球、椭球子波面及沿光轴相切，突出两条特例。 |
| 1040 | [6](http://127.0.0.1:8787/slides.html?course=opt11-11&page=6&mode=full) | 从相速度到有效折射率 | 明确 θ 是波矢与光轴夹角，补主折射率和有效折射率的对应以及极限。 |
| 1041 | [7](http://127.0.0.1:8787/slides.html?course=opt11-11&page=7&mode=full) | 光轴指的是一个方向 | 扭曲的空间示意看不清波矢和光轴。分开画沿光轴与垂直光轴传播的区别。 |
| 1042 | [8](http://127.0.0.1:8787/slides.html?course=opt11-11&page=8&mode=full) | 确定晶体的主截面 | 原页要求先画主截面，却没有配图。画出表面、法线和光轴，标出适用构型。 |
| 1043 | [9](http://127.0.0.1:8787/slides.html?course=opt11-11&page=9&mode=full) | 如何区分正、负单轴晶体？ | “正负”缺少可视的判断。按主折射率大小和速度关系对照，清除纯文本下标。 |
| 1044 | [10](http://127.0.0.1:8787/slides.html?course=opt11-11&page=10&mode=full) | 本节小结 | 小结把 e 波的方向变化和主折射率混在一起。按相位、偏振、波面和光轴分组。 |

### 11-12 偏振光的干涉

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 1045 | [1](http://127.0.0.1:8787/slides.html?course=opt11-12&page=1&mode=full) | 开场探究　在正交偏振片间放一块波片，延迟多少时出射最亮？ | 正交和平行曲线互补，四分之一波位置正好交叉。保留共用量程和滑动比较。 |
| 1046 | [2](http://127.0.0.1:8787/slides.html?course=opt11-12&page=2&mode=full) | 波片怎样产生相位延迟？ | 旧图把电场分量画成沿传播方向。拆开波片侧视图与迎光投影，标出厚度和光轴。 |
| 1047 | [3](http://127.0.0.1:8787/slides.html?course=opt11-12&page=3&mode=full) | 四分之一波片　相差四分之一周期 | 用三个电场端点轨迹对照分量振幅和偏振态。给出四分之一波片的设计波长条件。 |
| 1048 | [4](http://127.0.0.1:8787/slides.html?course=opt11-12&page=4&mode=full) | 二分之一波片　改变线偏振方向 | 用两条对称轴线代替纯文字转角，明确单色光下快轴和两倍夹角的关系。 |
| 1049 | [5](http://127.0.0.1:8787/slides.html?course=opt11-12&page=5&mode=full) | 用检偏器观察偏振光的干涉 | 检偏器画成横放的平板。统一为迎光方向的三个透射元件，说明两分量先产生相差再投影。 |
| 1050 | [6](http://127.0.0.1:8787/slides.html?course=opt11-12&page=6&mode=full) | 两片正交　何时消光？ | 正交消光相位式易混，直接给出强度关于延迟的曲线和整波消光条件。 |
| 1051 | [7](http://127.0.0.1:8787/slides.html?course=opt11-12&page=7&mode=full) | 两片平行　消光位置怎样变？ | 平行情形缺完全消光要求等幅的前提。与正交页采用同样的图轴和条文顺序。 |
| 1052 | [8](http://127.0.0.1:8787/slides.html?course=opt11-12&page=8&mode=full) | 从色偏振到光弹效应 | 颜色随转动变化的描述需条件。说明等厚波片与受力材料的区别，注明条纹的定量限制。 |
| 1053 | [9](http://127.0.0.1:8787/slides.html?course=opt11-12&page=9&mode=full) | 例　方解石波片使哪些波长消光？ | 题面下划线与公式混排。分清厚度、两主折射率与消光所需级次范围。 |
| 1054 | [10](http://127.0.0.1:8787/slides.html?course=opt11-12&page=10&mode=full) | 例　从波长范围确定整数级次 | 波长只有一串数字，补求整数级次的界限，把 k 与消光波长按顺序配对。 |
| 1055 | [11](http://127.0.0.1:8787/slides.html?course=opt11-12&page=11&mode=full) | 本节小结 | 四分之一波片和半波片各自作用与使用条件并列，消光条件统一用绝对光程差。 |

### 11-13 液晶

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 1056 | [1](http://127.0.0.1:8787/slides.html?course=opt11-13&page=1&mode=full) | 开场探究　液晶盒把偏振方向转过 90°，像素一定变暗吗？ | 封面直接比较正交和平行时的透射率，两种端点读数与后文一致，保留。 |
| 1057 | [2](http://127.0.0.1:8787/slides.html?course=opt11-13&page=2&mode=full) | 液晶为什么既能流动，又有方向性？ | 重复介绍流动性，改从两次相变的现象引出向列相分子取向，避免把所有液晶都说成无分层。 |
| 1058 | [3](http://127.0.0.1:8787/slides.html?course=opt11-13&page=3&mode=full) | 从两个角度认识液晶 | 热致和溶致的定义过简，按形成条件与微观排列分栏并说明两者并行。 |
| 1059 | [4](http://127.0.0.1:8787/slides.html?course=opt11-13&page=4&mode=full) | 三种液晶相的有序方式 | 向列相被画成等距网格，近晶层与长轴方向关系欠清。画层状、无层取向和螺旋的差异。 |
| 1060 | [5](http://127.0.0.1:8787/slides.html?course=opt11-13&page=5&mode=full) | 扭曲向列液晶如何改变偏振方向？ | 用“扭转层”代替抽象的电开关口号，补跟随条件以及通电后体内取向的变化。 |
| 1061 | [6](http://127.0.0.1:8787/slides.html?course=opt11-13&page=6&mode=full) | 两片透振轴平行时，何时亮、何时暗？ | 原图无场和有场的分子排列相对于光束方向混乱。用俯视切片画取向，标明平行检偏的暗亮结果。 |
| 1062 | [7](http://127.0.0.1:8787/slides.html?course=opt11-13&page=7&mode=full) | 电控双折射　用相位延迟调亮度 | 缺垂直取向和偏振轴条件，把加电后相位延迟怎样产生透射分两步说明。 |
| 1063 | [8](http://127.0.0.1:8787/slides.html?course=opt11-13&page=8&mode=full) | 沿光路读透射式液晶像素 | 省略号代替多个实物层。画一条从背光到眼睛的完整透射式像素光路。 |
| 1064 | [9](http://127.0.0.1:8787/slides.html?course=opt11-13&page=9&mode=full) | 液晶显示的性能取决于哪些环节？ | 把绝对功耗和响应速度的判断改为有条件的性能比较，区分驱动和背光。 |
| 1065 | [10](http://127.0.0.1:8787/slides.html?course=opt11-13&page=10&mode=full) | 本节小结 | 平行与正交偏振片会改变亮暗顺序。小结给出无场、加压和切换检偏器的对应关系。 |

### 11-14 几何光学

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 1066 | [1](http://127.0.0.1:8787/slides.html?course=opt11-14&page=1&mode=full) | 开场探究　照相机拍摄越来越近的物体，镜头到感光面的距离怎样变？ | 封面的交点与两倍焦距对应，物距改变对像距的影响明确。保留。 |
| 1067 | [2](http://127.0.0.1:8787/slides.html?course=opt11-14&page=2&mode=full) | 反射与折射定律 | 角弧和折射角方向不符，重画有法线和三条光线的界面，直接对比介质折射率。 |
| 1068 | [3](http://127.0.0.1:8787/slides.html?course=opt11-14&page=3&mode=full) | 全反射的临界角 | “临界角”重复三次。加三种入射角对照图，区分沿界面出射和全反射。 |
| 1069 | [4](http://127.0.0.1:8787/slides.html?course=opt11-14&page=4&mode=full) | 全反射怎样把光引向远处？ | 导光应用只有名词。以光纤截面说明高折射率纤芯与低折射率包层的作用。 |
| 1070 | [5](http://127.0.0.1:8787/slides.html?course=opt11-14&page=5&mode=full) | 平面成像与水下物体的视深 | 视深公式没有定义两个折射率，补近轴光路及反向延长线与像点。 |
| 1071 | [6](http://127.0.0.1:8787/slides.html?course=opt11-14&page=6&mode=full) | 球面镜的近轴成像 | 在凹面镜的近轴光路上标出球心、焦点和顶点，焦距与曲率半径共用同一长度比例。 |
| 1072 | [7](http://127.0.0.1:8787/slides.html?course=opt11-14&page=7&mode=full) | 球面折射与横向放大率 | 为球面折射公式加入倒立实像的侧视图，统一物距、像距和两支高度箭头的符号。 |
| 1073 | [8](http://127.0.0.1:8787/slides.html?course=opt11-14&page=8&mode=full) | 薄透镜的近轴成像 | 旧图光线不同交且尺寸标注小，按薄透镜公式确定物点、焦点与像点。 |
| 1074 | [9](http://127.0.0.1:8787/slides.html?course=opt11-14&page=9&mode=full) | 透镜材料和曲率怎样决定焦距？ | 分别标出双凸透镜两个球面的球心，用左右位置解释同一透镜上两个半径符号为何不同。 |
| 1075 | [10](http://127.0.0.1:8787/slides.html?course=opt11-14&page=10&mode=full) | 用三条特殊光线作图 | 成像作图页未配图。三条特殊光线逐一对应前页同图，选择会聚透镜实像。 |
| 1076 | [11](http://127.0.0.1:8787/slides.html?course=opt11-14&page=11&mode=full) | 显微镜的两次成像 | 显微镜只有一根折线，不显示中间实像怎样产生。补两条相交光线、目镜前焦面和出射平行光。 |
| 1077 | [12](http://127.0.0.1:8787/slides.html?course=opt11-14&page=12&mode=full) | 望远镜和照相机分别放大什么？ | 望远镜倍率加绝对值和观测条件，区别照相机感光面上的实像及对焦。 |
| 1078 | [13](http://127.0.0.1:8787/slides.html?course=opt11-14&page=13&mode=full) | 本节小结 | 统一像距、临界角、横向放大率与角放大率的数学记号，组织为四个检查步骤。 |


<a id="chapter-12"></a>

## 第十二章　气体动理论

### 12-1 平衡态 理想气体物态方程

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 1079 | [1](http://127.0.0.1:8787/slides.html?course=kin12-1&page=1&mode=full) | 开场探究　同一缸稀薄气体，体积缩小一半，压强一定加倍吗？ | 两条等温线已有温度与读数，保留双行题名和体积减半的设问。 |
| 1080 | [2](http://127.0.0.1:8787/slides.html?course=kin12-1&page=2&mode=full) | 本节路线 | 路线页混用 vs 与数量级。用“从哪些量描述”串起左右两列。 |
| 1081 | [3](http://127.0.0.1:8787/slides.html?course=kin12-1&page=3&mode=full) | 宏观与微观 | 宏观量未必都是简单平均。以压强为例，把微观图中的两支交叉箭头分开。 |
| 1082 | [4](http://127.0.0.1:8787/slides.html?course=kin12-1&page=4&mode=full) | 平衡态 | 扩散图两侧微粒总数不符，末态也过于整齐。按同样的粒子数重排，强调平均密度。 |
| 1083 | [5](http://127.0.0.1:8787/slides.html?course=kin12-1&page=5&mode=full) | 状态参量 | 分栏说明压强、体积和温度。在气缸图上对应标出活塞受压、气体体积和温度计读数。 |
| 1084 | [6](http://127.0.0.1:8787/slides.html?course=kin12-1&page=6&mode=full) | 三条实验定律 | 表与三行公式重复。曲线以图中坐标原点为准，让三条线通过同一状态点。 |
| 1085 | [7](http://127.0.0.1:8787/slides.html?course=kin12-1&page=7&mode=full) | 理想气体物态方程 | 右栏质量与密度式缺过渡。明示物质的量、摩尔质量和密度代换。 |
| 1086 | [8](http://127.0.0.1:8787/slides.html?course=kin12-1&page=8&mode=full) | 压强的微观形式 | 保留左侧分解常量、右侧读出压强的次序，缩短下方比较。 |
| 1087 | [9](http://127.0.0.1:8787/slides.html?course=kin12-1&page=9&mode=full) | 分子数与分子间距 | 把平均间距与分子直径分开标注，写出球形近似下体积分数的计算，解释“一格”的含义。 |
| 1088 | [10](http://127.0.0.1:8787/slides.html?course=kin12-1&page=10&mode=full) | 钢瓶里的氧气（理想气体估算） | 质量式缺少摩尔质量。补上氧气数据，将单位核对和带量纲的结果放在同栏。 |
| 1089 | [11](http://127.0.0.1:8787/slides.html?course=kin12-1&page=11&mode=full) | 本节小结 | 底部两框参差。以宏观与微观的连接收束，统一两框高度。 |

### 12-2 物质的微观模型 统计规律性

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 1090 | [1](http://127.0.0.1:8787/slides.html?course=kin12-2&page=1&mode=full) | 开场探究　左半边的分子总占一半吗？ | 左右分配的概率点阵能看出峰值和稀有事件，保留学生读数环节。 |
| 1091 | [2](http://127.0.0.1:8787/slides.html?course=kin12-2&page=2&mode=full) | 本节路线 | 把含混的“必然”换成可观察的频率趋稳，统一 N 的数学字形。 |
| 1092 | [3](http://127.0.0.1:8787/slides.html?course=kin12-2&page=3&mode=full) | 分子的线度 | 直径与排队分子数的估计需用同一尺度。缩短图下数字标签，标清对数坐标。 |
| 1093 | [4](http://127.0.0.1:8787/slides.html?course=kin12-2&page=4&mode=full) | 分子力 | 分子力曲线的红点与零点错开，横轴原点也错了。按真实无量纲力函数重画。 |
| 1094 | [5](http://127.0.0.1:8787/slides.html?course=kin12-2&page=5&mode=full) | 分子热运动的无序性 | 布朗运动折线是采样连线。分开起点和终点，突出等时间隔记录。 |
| 1095 | [6](http://127.0.0.1:8787/slides.html?course=kin12-2&page=6&mode=full) | 从现象到原因 | 现象与解释逐行对齐，避免把可见微粒的路径当作分子的轨迹。 |
| 1096 | [7](http://127.0.0.1:8787/slides.html?course=kin12-2&page=7&mode=full) · [定格](http://127.0.0.1:8787/slides.html?course=kin12-2&page=7&mode=full&frame=8) | 伽尔顿板 | 保留小球下落动画。把八排钉与九个槽的对应关系写清，区分示意小球和理论分布。 |
| 1097 | [8](http://127.0.0.1:8787/slides.html?course=kin12-2&page=8&mode=full) | 统计规律与涨落 | 小样本的柱高原来不对应整数个球。以模拟计数重画，虚线和柱子共用频率标度。 |
| 1098 | [9](http://127.0.0.1:8787/slides.html?course=kin12-2&page=9&mode=full) | 统计规律的三个特征 | 表格里的必然性过强。改用频率、样本数和相对涨落三个可提问的量。 |
| 1099 | [10](http://127.0.0.1:8787/slides.html?course=kin12-2&page=10&mode=full) | 为什么要用统计方法 | 数量级表中的幂次和单位过小，统一数学排版，将单分子与整团气体的碰撞次数分开。 |
| 1100 | [11](http://127.0.0.1:8787/slides.html?course=kin12-2&page=11&mode=full) | 本节小结 | 左右散落的总结框移到同一基线，用均值、涨落自然过渡到碰壁压强。 |

### 12-3 理想气体的压强公式

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 1101 | [1](http://127.0.0.1:8787/slides.html?course=kin12-3&page=1&mode=full) | 开场探究　速率加倍，压强为何变成四倍？ | 提问把“壁面”拆开。改用一句短问，突出速率加倍与压强四倍。 |
| 1102 | [2](http://127.0.0.1:8787/slides.html?course=kin12-3&page=2&mode=full) | 本节路线 | 模型不应写成“碰撞不作用”。把假设与推导路线分清，统一物理量字形。 |
| 1103 | [3](http://127.0.0.1:8787/slides.html?course=kin12-3&page=3&mode=full) | 理想气体的微观模型 | 左下孤行和箱体箭头太接近微粒。整理碰撞前提，并把适用范围压成一句。 |
| 1104 | [4](http://127.0.0.1:8787/slides.html?course=kin12-3&page=4&mode=full) | 压强的微观本质 | 单位面积冲量率缺“法向”。引入量纲检查，分开单次冲量和碰撞频次。 |
| 1105 | [5](http://127.0.0.1:8787/slides.html?course=kin12-3&page=5&mode=full) | 一个分子对器壁的平均力 | 位移图的零点浮在时间轴上方，间隔缺连线。标出同一面壁和两个相邻峰。 |
| 1106 | [6](http://127.0.0.1:8787/slides.html?course=kin12-3&page=6&mode=full) | 求 N 个分子对压强的总贡献 | 分子数密度没有和边长联系。补上体积代换，用右栏集中说明三分之一。 |
| 1107 | [7](http://127.0.0.1:8787/slides.html?course=kin12-3&page=7&mode=full) | 压强公式的两种写法 | 两种写法应当同屏可比。保留能量定义，换成由速率式直接得到能量式。 |
| 1108 | [8](http://127.0.0.1:8787/slides.html?course=kin12-3&page=8&mode=full) | 压强公式的统计意义 | 比较两条压强曲线需控制平均值。说明同数密度、同温度，区分绝对和相对涨落。 |
| 1109 | [9](http://127.0.0.1:8787/slides.html?course=kin12-3&page=9&mode=full) | 本节小结 | 复习页的“撞得多猛”含混。换成可直接回答的速率加倍检验，回到开场问题。 |

### 12-4 平均平动动能与温度的关系

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 1110 | [1](http://127.0.0.1:8787/slides.html?course=kin12-4&page=1&mode=full) | 开场探究　相同温度下，氦原子和氧分子谁跑得更快？ | 封面说明把 K 落在次行，收成比较两个温度下速率比的短句。 |
| 1111 | [2](http://127.0.0.1:8787/slides.html?course=kin12-4&page=2&mode=full) | 本节路线 | 把“三件事”改为明确的量，开头提问同温下相等的是动能还是速率。 |
| 1112 | [3](http://127.0.0.1:8787/slides.html?course=kin12-4&page=3&mode=full) | 从压强求出平均平动动能 | 推导左边从两式到右边略有跳跃。右侧展示两式相等并约去数密度。 |
| 1113 | [4](http://127.0.0.1:8787/slides.html?course=kin12-4&page=4&mode=full) | 同温时比较动能与速率 | 同温图中 N₂ 与温度标题挤在一起。按方均根速率比例画箭头，平均平动动能只列一次。 |
| 1114 | [5](http://127.0.0.1:8787/slides.html?course=kin12-4&page=5&mode=full) | 温度的微观本质 | 温度换算与适用条件各为一栏。用一杯水和一浴缸水分清温度和传热量。 |
| 1115 | [6](http://127.0.0.1:8787/slides.html?course=kin12-4&page=6&mode=full) | 温度是统计概念 | 单分子的例子改问一次测量能否确定气温。涨落量改为样本估计的不确定度。 |
| 1116 | [7](http://127.0.0.1:8787/slides.html?course=kin12-4&page=7&mode=full) | 热运动与整体运动 | 车厢一页罗列信息太多。用速度分解式把整体平移和相对运动分开。 |
| 1117 | [8](http://127.0.0.1:8787/slides.html?course=kin12-4&page=8&mode=full) | 方均根速率 | 水分子下标和摩尔质量叠字，氢气柱顶太挤。重排两行标签与单位。 |
| 1118 | [9](http://127.0.0.1:8787/slides.html?course=kin12-4&page=9&mode=full) | 例题（一）：氧气的方均根速率 | 同温比较的结论框重复前面数值。补足开根号与质量比的联系。 |
| 1119 | [10](http://127.0.0.1:8787/slides.html?course=kin12-4&page=10&mode=full) | 例题（二）：激光冷却钠原子 | 冷却速率的数值落在右栏顶端只有约等号。明确量名，把两次测温结果对齐。 |
| 1120 | [11](http://127.0.0.1:8787/slides.html?course=kin12-4&page=11&mode=full) | 练习（一）：氦气与氮气 | 保留先选项再提示的四步，缩短解答到“同温、同密度、压强比”。 |
| 1121 | [12](http://127.0.0.1:8787/slides.html?course=kin12-4&page=12&mode=full) | 练习（二）：分子数 | 选项竖向一致。明确 D 给出物质的量，用常量关系检查粒子数。 |
| 1122 | [13](http://127.0.0.1:8787/slides.html?course=kin12-4&page=13&mode=full) | 本节小结 | 总结两框异高，改成用速度分解和方均根速率回看三个问题。 |

### 12-5 能量均分定理 理想气体的内能

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 1123 | [1](http://127.0.0.1:8787/slides.html?course=kin12-5&page=1&mode=full) | 开场探究　各取一摩尔，升温相同，内能增量也相同吗？ | “同样多”不清楚等质量还是等物质的量。限定相同摩尔数和温升。 |
| 1124 | [2](http://127.0.0.1:8787/slides.html?course=kin12-5&page=2&mode=full) | 本节路线 | 限定刚性模型，第三类改为非线性分子，避免把所有多原子分子都算为六个自由度。 |
| 1125 | [3](http://127.0.0.1:8787/slides.html?course=kin12-5&page=3&mode=full) | 自由度 | 图例过小，右图和左栏要使用同一分类。以平动和取向解释独立坐标数。 |
| 1126 | [4](http://127.0.0.1:8787/slides.html?course=kin12-5&page=4&mode=full) | 刚性分子的能量自由度 | 表头“转动”被拆行。扩表、收短标题，讲清同一振动含两个能量项。 |
| 1127 | [5](http://127.0.0.1:8787/slides.html?course=kin12-5&page=5&mode=full) | 能量均分定理 | 五个等面积色块和五份能量应在同栏。放大、加深转动色块，公式置于图下。 |
| 1128 | [6](http://127.0.0.1:8787/slides.html?course=kin12-5&page=6&mode=full) | 分子的平均总动能 | 用同温下 3、5、6 的比值作主线，区分平动动能与平均总动能。 |
| 1129 | [7](http://127.0.0.1:8787/slides.html?course=kin12-5&page=7&mode=full) | 理想气体的内能 | 明确一摩尔与任意物质的量。右栏列物态方程替换的过程，避免孤式。 |
| 1130 | [8](http://127.0.0.1:8787/slides.html?course=kin12-5&page=8&mode=full) | 内能只是温度的函数 | 三条直线需相同物质的量与能量零点。增大图中斜率和等温标记。 |
| 1131 | [9](http://127.0.0.1:8787/slides.html?course=kin12-5&page=9&mode=full) | 例题：氧气升温 | 比较氧气与氦气的条件应写全，最后一框直接算两者的内能增量比。 |
| 1132 | [10](http://127.0.0.1:8787/slides.html?course=kin12-5&page=10&mode=full) | 三点辨析 | 内能与热量的单位说明原本错放在左下。改为左右并列，下方说明量子冻结。 |
| 1133 | [11](http://127.0.0.1:8787/slides.html?course=kin12-5&page=11&mode=full) | 本节小结 | 小结给出固定气体量和有效自由度的条件，末段改为解释同温过程。 |

### 12-6 麦克斯韦气体分子速率分布律

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 1134 | [1](http://127.0.0.1:8787/slides.html?course=kin12-6&page=1&mode=full) | 开场探究　麦克斯韦气体分子 | 封面分子二字断开。按气体分子、速率分布律分行。 |
| 1135 | [2](http://127.0.0.1:8787/slides.html?course=kin12-6&page=2&mode=full) | 本节路线 | 区分函数高度与区间概率，路线页改问如何读出高速分子的比例。 |
| 1136 | [3](http://127.0.0.1:8787/slides.html?course=kin12-6&page=3&mode=full) | 速率分布的概念 | 窄条只有阴影，没有两个端点。把区间和对应面积画到曲线上。 |
| 1137 | [4](http://127.0.0.1:8787/slides.html?course=kin12-6&page=4&mode=full) | 分布函数与归一化 | 归一化的说明和积分原来分在两栏。左右按定义与应用重新配对。 |
| 1138 | [5](http://127.0.0.1:8787/slides.html?course=kin12-6&page=5&mode=full) | 麦克斯韦分布函数 | 写清平衡条件与速率的取值范围，突出球壳面积和指数权重的来源。 |
| 1139 | [6](http://127.0.0.1:8787/slides.html?course=kin12-6&page=6&mode=full) | 温度对分布的影响 | 两条曲线需要可比的峰位、峰高。补虚线辅助读数，保留高速尾部。 |
| 1140 | [7](http://127.0.0.1:8787/slides.html?course=kin12-6&page=7&mode=full) | 三种统计速率 | 三条竖线图例和公式颜色不一致。用实际比值画曲线，分别引到不重叠的图签。 |
| 1141 | [8](http://127.0.0.1:8787/slides.html?course=kin12-6&page=8&mode=full) | 三种速率的用途 | 用途表和下方提示重复。把“如何算”与“何时用”分成两层，统一速率记号。 |
| 1142 | [9](http://127.0.0.1:8787/slides.html?course=kin12-6&page=9&mode=full) | 例题：氮气的三种速率 | 氮气的摩尔质量先换算，再代入。解释室温到四倍温度时的比例。 |
| 1143 | [10](http://127.0.0.1:8787/slides.html?course=kin12-6&page=10&mode=full) | 曲线为什么是这个形状 | 用斜率由正变负确定峰值。把“竞争”落实为可算的导数判据。 |
| 1144 | [11](http://127.0.0.1:8787/slides.html?course=kin12-6&page=11&mode=full) | 本节小结 | 速率比缺物理量名称。将三种统计量和读图问题放在同一视线顺序。 |

### 12-7 玻耳兹曼能量分布律 等温气压公式

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 1145 | [1](http://127.0.0.1:8787/slides.html?course=kin12-7&page=1&mode=full) | 开场探究　山顶气压降到山脚的一半，要爬多高？ | 保留两条下降曲线与山脚压强降至一半的设问，图上可直接读出温度的影响。 |
| 1146 | [2](http://127.0.0.1:8787/slides.html?course=kin12-7&page=2&mode=full) | 本节路线 | 避免把速率分布描述成有缺陷，说明从速度到空间位置的转换条件。 |
| 1147 | [3](http://127.0.0.1:8787/slides.html?course=kin12-7&page=3&mode=full) | 从速度分布到空间分布 | 速率密度和速度矢量密度容易混淆。补球壳因子，右边说明势能怎样引入位置。 |
| 1148 | [4](http://127.0.0.1:8787/slides.html?course=kin12-7&page=4&mode=full) | 玻耳兹曼能量分布律 | 单个状态的权重与空间数密度分开。加上速度积分时温度不变的前提。 |
| 1149 | [5](http://127.0.0.1:8787/slides.html?course=kin12-7&page=5&mode=full) | 能量越高，单个微观态的权重越小 | 纵轴原标粒子数比会造成误读。改为单态相对权重，分离温度标记和参考线。 |
| 1150 | [6](http://127.0.0.1:8787/slides.html?course=kin12-7&page=6&mode=full) | 重力场中的数密度 | 氢气与氧气的尺度高度和空气混在一起。标清扩散平衡模型，提出轻重分子比较。 |
| 1151 | [7](http://127.0.0.1:8787/slides.html?course=kin12-7&page=7&mode=full) | 等温气压公式 | 等温公式的假设与用途并排，去掉从气压直接推舱压的说法。 |
| 1152 | [8](http://127.0.0.1:8787/slides.html?course=kin12-7&page=8&mode=full) | 特征高度 | 5 km 数值压在线上，两个高处读数拥挤。按 5、8、8.85 km 三处单独引线。 |
| 1153 | [9](http://127.0.0.1:8787/slides.html?course=kin12-7&page=9&mode=full) | 例题：珠峰顶上的气压 | 代入表达式跨栏悬空，右侧补气压符号和对数检验。说明等温估算的局限。 |
| 1154 | [10](http://127.0.0.1:8787/slides.html?course=kin12-7&page=10&mode=full) | 边界与意义 | 将近似失效原因与玻耳兹曼因子的其他用途分开，避免把它当作反应速率本身。 |
| 1155 | [11](http://127.0.0.1:8787/slides.html?course=kin12-7&page=11&mode=full) | 本节小结 | 右下框接近底边。缩短末段，重列两条指数关系和适用条件。 |

### 12-8 分子平均碰撞频率和平均自由程

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 1156 | [1](http://127.0.0.1:8787/slides.html?course=kin12-8&page=1&mode=full) | 开场探究　分子平均碰撞频率 | “频率”被拆成两行。“抽走九成”改为给定压强比，题名沿两个物理量分行。 |
| 1157 | [2](http://127.0.0.1:8787/slides.html?course=kin12-8&page=2&mode=full) | 本节路线 | 自由程并非第三个平均量。路线按截面、相对速度、自由程推进。 |
| 1158 | [3](http://127.0.0.1:8787/slides.html?course=kin12-8&page=3&mode=full) | 平均自由程与平均碰撞频率 | 沿同一分子的路径标出碰撞点，区分单次自由程、长时平均长度和单位时间碰撞次数。 |
| 1159 | [4](http://127.0.0.1:8787/slides.html?course=kin12-8&page=4&mode=full) | 碰撞截面 | 碰撞圆柱上方空白太大。加两等球相切示意，把球心距离和等效半径标在同一图。 |
| 1160 | [5](http://127.0.0.1:8787/slides.html?course=kin12-8&page=5&mode=full) | 先让一个分子动 | 静止靶估算缺直观比较。加相向与同向两组速度，清楚表示须对相对速率求平均。 |
| 1161 | [6](http://127.0.0.1:8787/slides.html?course=kin12-8&page=6&mode=full) | 平均相对速率中的 √2 | 根号二来历原来只说严格算出。用独立分量方差相加解释尺度变换。 |
| 1162 | [7](http://127.0.0.1:8787/slides.html?course=kin12-8&page=7&mode=full) | 平均自由程的公式 | 把保持数密度与保持压强两种情形分开。保留等温抽气的反比判断。 |
| 1163 | [8](http://127.0.0.1:8787/slides.html?course=kin12-8&page=8&mode=full) | 平均自由程的数量级 | 对数图原刻度太小，补温度和两轴说明，明确何时由器壁限制飞行距离。 |
| 1164 | [9](http://127.0.0.1:8787/slides.html?course=kin12-8&page=9&mode=full) | 例题（一）：空气分子的自由程 | 等温比值应在相同直径下比较。用两种压强之比直接核验毫米与纳米。 |
| 1165 | [10](http://127.0.0.1:8787/slides.html?course=kin12-8&page=10&mode=full) | 例题（二）：暗星云中的氢原子 | 暗星云数量级与碰撞反应率混用。注明硬球估算，用碰撞间隔解释答案。 |
| 1166 | [11](http://127.0.0.1:8787/slides.html?course=kin12-8&page=11&mode=full) | 本节小结 | 并齐最后两个提示框，写全数量级对应压强和气体条件。 |

### 12-9 气体的迁移现象

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 1167 | [1](http://127.0.0.1:8787/slides.html?course=kin12-9&page=1&mode=full) | 开场探究　温差固定，气层厚度加倍，热流密度怎样变？ | “加厚”从中间断开。改成气层厚度加倍时热流密度的定量提问。 |
| 1168 | [2](http://127.0.0.1:8787/slides.html?course=kin12-9&page=2&mode=full) | 本节路线 | 把“搬什么”换成传递的物理量，三种梯度依次对上动量、能量与质量。 |
| 1169 | [3](http://127.0.0.1:8787/slides.html?course=kin12-9&page=3&mode=full) | 什么是迁移现象 | 由平衡态到非平衡态，强调界面两侧分子可往返，区分净输运与运动本身。 |
| 1170 | [4](http://127.0.0.1:8787/slides.html?course=kin12-9&page=4&mode=full) | 黏性：宏观规律 | 剪切力仅有公式。补两平板间的线性速度分布，用箭头展示梯度对应的方向。 |
| 1171 | [5](http://127.0.0.1:8787/slides.html?course=kin12-9&page=5&mode=full) | 黏性的微观本质 | 原图把群体平均动量写成单分子的确定值。改为平均意义，放大界面和层速度标记。 |
| 1172 | [6](http://127.0.0.1:8787/slides.html?course=kin12-9&page=6&mode=full) | 热传导 | 沿用前页竖直坐标画温度梯度和热流，使傅里叶定律的负号可读。 |
| 1173 | [7](http://127.0.0.1:8787/slides.html?course=kin12-9&page=7&mode=full) | 扩散 | 扩散与导热采用同一构图，标明扩散组分，避免误读为气体总密度差。 |
| 1174 | [8](http://127.0.0.1:8787/slides.html?course=kin12-9&page=8&mode=full) | 三种迁移的统一 | 表格右侧空缺，三个近似式挤在左边。整宽排表，按三栏对齐公式并注明比热容。 |
| 1175 | [9](http://127.0.0.1:8787/slides.html?course=kin12-9&page=9&mode=full) | 与压强的关系 | 说明压力相消的稀薄气体条件，用容器尺度限制“越空越快”的推断。 |
| 1176 | [10](http://127.0.0.1:8787/slides.html?course=kin12-9&page=10&mode=full) | 输运系数的数量级与应用 | 热导率单位把表头撑出一行。将单位数量级单列，数据用整幅表格。 |
| 1177 | [11](http://127.0.0.1:8787/slides.html?course=kin12-9&page=11&mode=full) | 本节小结 | 结语移至同一行，以三个输运过程对同一微观组合的依赖收束。 |

### 12-10 实际气体的范德瓦耳斯方程

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 1178 | [1](http://127.0.0.1:8787/slides.html?course=kin12-10&page=1&mode=full) | 开场探究　实际气体的 | 范德瓦耳斯的姓名被截断。分开题名的研究对象与方程，保留临界等温线。 |
| 1179 | [2](http://127.0.0.1:8787/slides.html?course=kin12-10&page=2&mode=full) | 本节路线 | 全节先约定摩尔体积，路线页明确引力与排除体积分别改变什么。 |
| 1180 | [3](http://127.0.0.1:8787/slides.html?course=kin12-10&page=3&mode=full) | 理想模型的边界 | 突出两条理想化假设，避免用“常温常压”替代低密度、远离凝结的条件。 |
| 1181 | [4](http://127.0.0.1:8787/slides.html?course=kin12-10&page=4&mode=full) | 体积修正 | 图中的 4v 与摩尔参数 b 量纲不同。放大相切硬球，分开单个分子与每摩尔。 |
| 1182 | [5](http://127.0.0.1:8787/slides.html?course=kin12-10&page=5&mode=full) | 压强修正 | 图下扣减项误写成全部修正。标清引力贡献，分出指向内部的力与朝器壁的速度。 |
| 1183 | [6](http://127.0.0.1:8787/slides.html?course=kin12-10&page=6&mode=full) | 范德瓦耳斯方程 | 左栏按摩尔体积写，右栏为整团气体。加零密度极限作量纲和符号检查。 |
| 1184 | [7](http://127.0.0.1:8787/slides.html?course=kin12-10&page=7&mode=full) | 参数 a、b 的物理意义 | 常数表偏左。加宽表格，让参数列、解释和气体比较同序排列。 |
| 1185 | [8](http://127.0.0.1:8787/slides.html?course=kin12-10&page=8&mode=full) | 比较两种模型 | 按表中氮气参数复算偏差。加一幅临界以下的回环图，区分均匀分支与两相平台。 |
| 1186 | [9](http://127.0.0.1:8787/slides.html?course=kin12-10&page=9&mode=full) | 成就与局限 | 对应状态律限定在范德瓦耳斯模型内。把临界温度的判断留作课堂提问。 |
| 1187 | [10](http://127.0.0.1:8787/slides.html?course=kin12-10&page=10&mode=full) | 本节小结 | 小结并列两种修正，保留下一章提示，删去无助于判断模型范围的比喻。 |


<a id="chapter-13"></a>

## 第十三章　热力学基础

### 13-1 准静态过程 功 热量

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 1188 | [1](http://127.0.0.1:8787/slides.html?course=kin13-1&page=1&mode=full) | 开场探究　准静态过程、功与热量 | 题名三个概念连读，增加顿号和连接词。开场先问只知体积变化能否算功。 |
| 1189 | [2](http://127.0.0.1:8787/slides.html?course=kin13-1&page=2&mode=full) | 本节路线 | 把体积功的方向和条件写入路线页，避免将 δW 写成状态函数微分。 |
| 1190 | [3](http://127.0.0.1:8787/slides.html?course=kin13-1&page=3&mode=full) | 准静态过程 | 沙粒实验中“每一步都在新平衡态”过强。用弛豫时间解释相邻近似平衡态。 |
| 1191 | [4](http://127.0.0.1:8787/slides.html?course=kin13-1&page=4&mode=full) | 状态图上的准静态过程 | 图内的端点、体积和温度字小。统一状态图与后面面积图的轴向、路径和端点。 |
| 1192 | [5](http://127.0.0.1:8787/slides.html?course=kin13-1&page=5&mode=full) | 功 | 过程量定义在两边重复，改成左侧讲施力、右侧讲传热和单位。 |
| 1193 | [6](http://127.0.0.1:8787/slides.html?course=kin13-1&page=6&mode=full) | 准静态过程功的计算 | 活塞位移标成了前后活塞之间的空隙。以同一侧面量位移，沿左栏写出微元功。 |
| 1194 | [7](http://127.0.0.1:8787/slides.html?course=kin13-1&page=7&mode=full) | 功的几何意义 | 微元条和被积函数连接不清。加大纵轴、明确有向面积，正负号另列。 |
| 1195 | [8](http://127.0.0.1:8787/slides.html?course=kin13-1&page=8&mode=full) | 功与过程有关 | 旧图的等温曲线与两矩形面积不成比例，且一步就报答案。按同一坐标画三条路径，数值在计算时出现。 |
| 1196 | [9](http://127.0.0.1:8787/slides.html?course=kin13-1&page=9&mode=full) | 热量 | 冷热物体与系统边界要能一眼认出，放大温度下标与向内传热箭头。 |
| 1197 | [10](http://127.0.0.1:8787/slides.html?course=kin13-1&page=10&mode=full) | 功与热量的异同 | 焦耳实验的能量守恒须限定边界。对齐做功、传热的定义和单位。 |
| 1198 | [11](http://127.0.0.1:8787/slides.html?course=kin13-1&page=11&mode=full) | 本节小结 | 把功、热的正负约定放在一处，预告第一定律的记号。 |

### 13-2 热力学第一定律 内能

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 1199 | [1](http://127.0.0.1:8787/slides.html?course=kin13-2&page=1&mode=full) | 开场探究　同样膨胀到原体积的两倍，气体做功的能量从哪里来？ | 活塞与热、功、内能读数便于对照。保持过程选择在装置上方。 |
| 1200 | [2](http://127.0.0.1:8787/slides.html?course=kin13-2&page=2&mode=full) | 本节路线 | 六段路线和上面的一行重复。换成引导问题，两列按概念成组，底部留下守恒式。 |
| 1201 | [3](http://127.0.0.1:8787/slides.html?course=kin13-2&page=3&mode=full) | 焦耳实验 | 两种功的装置偏小、文字不够清楚。放大操作部件，明确比较的系统。 |
| 1202 | [4](http://127.0.0.1:8787/slides.html?course=kin13-2&page=4&mode=full) | 内能是状态量 | 图中两条路径方向难看清。标出共同起终点，把 W 外的约定写清。 |
| 1203 | [5](http://127.0.0.1:8787/slides.html?course=kin13-2&page=5&mode=full) | 绕一圈：内能增量为零 | 这次是循环，回程箭头要明显反向，并让净功面积有别于上页。 |
| 1204 | [6](http://127.0.0.1:8787/slides.html?course=kin13-2&page=6&mode=full) | 理想气体的内能 | 把物质的量与有效自由度的定义放在能量式旁。在温度图下说明等温时热量与功的关系。 |
| 1205 | [7](http://127.0.0.1:8787/slides.html?course=kin13-2&page=7&mode=full) | 热力学第一定律 | 能量框图仅占图板中央一小块，放大系统边界和箭头，注明功正负的视角。 |
| 1206 | [8](http://127.0.0.1:8787/slides.html?course=kin13-2&page=8&mode=full) | 准静态过程与微变过程 | 两栏按有限量与微元对照，保留公式对齐，增加等式与说明间距。 |
| 1207 | [9](http://127.0.0.1:8787/slides.html?course=kin13-2&page=9&mode=full) | 第一定律的符号规定 | 符号表字号小，顶角空白。补列名，压缩重复口诀并给出压缩实例。 |
| 1208 | [10](http://127.0.0.1:8787/slides.html?course=kin13-2&page=10&mode=full) | 物理意义 | 循环输出与一次绝热做功的框对照有效。统一右边两框宽度和行距。 |
| 1209 | [11](http://127.0.0.1:8787/slides.html?course=kin13-2&page=11&mode=full) | 本节小结 | 左右提示不等高，最后一句占掉一整行却重复。改作数值验算。 |

### 13-3 等容过程和等压过程 摩尔热容

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 1210 | [1](http://127.0.0.1:8787/slides.html?course=kin13-3&page=1&mode=full) | 开场探究　氩气吸热 300 J，等容和等压哪种升温更多？ | 开场的 J 与 300 分行。收短提问，保留氩气、相同吸热和不同温升的比较。 |
| 1211 | [2](http://127.0.0.1:8787/slides.html?course=kin13-3&page=2&mode=full) | 本节路线 | 调整路线顺序，先问“多出的热量去了哪里”，再引出迈耶关系。 |
| 1212 | [3](http://127.0.0.1:8787/slides.html?course=kin13-3&page=3&mode=full) | 状态方程与能量收支 | 两块横框重复四项基础，改成先算状态变化再分配能量的步骤。 |
| 1213 | [4](http://127.0.0.1:8787/slides.html?course=kin13-3&page=4&mode=full) | 等容过程 | 等容图中的状态点与下标太小。增大坐标，强调竖线没有横向宽度。 |
| 1214 | [5](http://127.0.0.1:8787/slides.html?course=kin13-3&page=5&mode=full) | 摩尔定容热容 | 定容热容的定义与积分分栏，注明热容视作常数和适用的分子模型。 |
| 1215 | [6](http://127.0.0.1:8787/slides.html?course=kin13-3&page=6&mode=full) | 等压过程 | 与等容页共用轴样式。补充相同温升是比较吸热的前提。 |
| 1216 | [7](http://127.0.0.1:8787/slides.html?course=kin13-3&page=7&mode=full) | 摩尔定压热容与迈耶公式 | R 不能单独当作功。给出一摩尔升高一开尔文时对外做功的数值与单位。 |
| 1217 | [8](http://127.0.0.1:8787/slides.html?course=kin13-3&page=8&mode=full) | 等压过程的三个量 | 柱形图原用 R 表示能量。改为实际吸热量，标清焦耳和等压条件。 |
| 1218 | [9](http://127.0.0.1:8787/slides.html?course=kin13-3&page=9&mode=full) | 摩尔热容比与典型数值 | 表头和非线性分子被拆散，最后一行溢出。加宽表格并以 R 为单位，保留实测对照。 |
| 1219 | [10](http://127.0.0.1:8787/slides.html?course=kin13-3&page=10&mode=full) | 比热容 | 区分系统热容、摩尔热容和比热容，三个定义和单位须逐行对应。 |
| 1220 | [11](http://127.0.0.1:8787/slides.html?course=kin13-3&page=11&mode=full) | 本节小结 | 回到封面氩气算例，两种温升同时列出。对齐结论与下一讲。 |

### 13-4 等温过程和绝热过程 多方过程

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 1221 | [1](http://127.0.0.1:8787/slides.html?course=kin13-4&page=1&mode=full) | 开场探究　从同一点出发，哪条曲线更陡？ | 绝热线被问句切开。保留起点和归一化曲线，收短同一状态下的斜率比较。 |
| 1222 | [2](http://127.0.0.1:8787/slides.html?course=kin13-4&page=2&mode=full) | 本节路线 | 可逆绝热方程有额外适用条件。先区分热量和温度的约束，再列多方过程。 |
| 1223 | [3](http://127.0.0.1:8787/slides.html?course=kin13-4&page=3&mode=full) | 等温过程 | 等温图的功、热量混在小块面积中。统一端点和填色，注明积分上下限。 |
| 1224 | [4](http://127.0.0.1:8787/slides.html?course=kin13-4&page=4&mode=full) | 绝热过程 | 分清绝热和等温。将压缩与膨胀的温度判断限定在理想气体做功情形。 |
| 1225 | [5](http://127.0.0.1:8787/slides.html?course=kin13-4&page=5&mode=full) | 绝热过程的功 | 面积标签横跨绝热线，移到单独的说明区。标出用内能计算与积分计算的不同条件。 |
| 1226 | [6](http://127.0.0.1:8787/slides.html?course=kin13-4&page=6&mode=full) | 可逆绝热过程方程（热容恒定） | 由温差转入体积和压强缺中间一步。补全微分关系，不同常量分别标号。 |
| 1227 | [7](http://127.0.0.1:8787/slides.html?course=kin13-4&page=7&mode=full) | 绝热线与等温线 | 端点字母紧贴曲线。等温与绝热共用体积终点，将压强读数与线条分开。 |
| 1228 | [8](http://127.0.0.1:8787/slides.html?course=kin13-4&page=8&mode=full) | 例 1　把氢气压缩到原体积的 1/10 | 氢气算例的热容和 γ 有舍入差。按同一参数重算两条路径，区分压缩功与气体做功。 |
| 1229 | [9](http://127.0.0.1:8787/slides.html?course=kin13-4&page=9&mode=full) | 例 2　氮气的可逆绝热膨胀 | 氮气膨胀的终温与常压沸点按同一单位对照。给出制冷模型的限制。 |
| 1230 | [10](http://127.0.0.1:8787/slides.html?course=kin13-4&page=10&mode=full) | 例 3　把 1 kg 水汽化 | 原来“只占 7%”贴在内能下面。移到膨胀功一侧，标出两份能量及汽化起点。 |
| 1231 | [11](http://127.0.0.1:8787/slides.html?course=kin13-4&page=11&mode=full) | 例 4　开啤酒瓶为什么冒白雾？ | 开瓶放气属于快速过程。画出气体膨胀和液滴，分清透明水蒸气与白雾。 |
| 1232 | [12](http://127.0.0.1:8787/slides.html?course=kin13-4&page=12&mode=full) | 多方过程 | “指数越大”压住两条曲线。改图外标签，分清等压线、等容极限与可逆绝热。 |
| 1233 | [13](http://127.0.0.1:8787/slides.html?course=kin13-4&page=13&mode=full) | 多方过程的功与热容 | 多方热容的 n=1 奇点和负值容易混淆。先列条件，再由第一定律解释符号。 |
| 1234 | [14](http://127.0.0.1:8787/slides.html?course=kin13-4&page=14&mode=full) | 本节小结 | 小结的两块提示框错位。统一方向和符号，强调可逆与定热容条件。 |

### 13-5 循环过程 卡诺循环

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 1235 | [1](http://127.0.0.1:8787/slides.html?course=kin13-5&page=1&mode=full) | 开场探究　热源升高同样的温度，卡诺热机的效率增量相同吗？ | 两段同温升的效率比较与交互曲线直接对应。保留热力学温标和冷源温度。 |
| 1236 | [2](http://127.0.0.1:8787/slides.html?course=kin13-5&page=2&mode=full) | 本节路线 | “汽油机的真实循环”与理想奥托模型不符。明确区分理想模型、可逆极限与实际装置。 |
| 1237 | [3](http://127.0.0.1:8787/slides.html?course=kin13-5&page=3&mode=full) | 热机与它的效率 | 不同机器的百分比口径不一。用相同吸热量的算例画出功和排热的分配。 |
| 1238 | [4](http://127.0.0.1:8787/slides.html?course=kin13-5&page=4&mode=full) | 循环过程 | 净功文字盖在闭合曲线上。移到图下，按膨胀与压缩顺序读方向。 |
| 1239 | [5](http://127.0.0.1:8787/slides.html?course=kin13-5&page=5&mode=full) | 热机和制冷机 | 制冷机仍把负功写成正值，且箭头左右错位。重排热源，分别标出输入与输出功。 |
| 1240 | [6](http://127.0.0.1:8787/slides.html?course=kin13-5&page=6&mode=full) | 热机效率 | 把热机效率表达式与第二定律的限制并列，在下方用热量收支检验效率。 |
| 1241 | [7](http://127.0.0.1:8787/slides.html?course=kin13-5&page=7&mode=full) | 制冷系数 | 用输入功的大小定义制冷系数，以具体数字解释大于 1 的情形。 |
| 1242 | [8](http://127.0.0.1:8787/slides.html?course=kin13-5&page=8&mode=full) | 例 1　汽油机的理想奥托循环 | 奥托图把绝热段画成直线。按绝热方程重画曲线，分清压缩比的大小体积与步骤。 |
| 1243 | [9](http://127.0.0.1:8787/slides.html?course=kin13-5&page=9&mode=full) | 卡诺循环 | 按两条等温线和两条绝热线确定循环方向。冷源温度与放热说明上下分开，引线落在 C 到 D 的等温段。 |
| 1244 | [10](http://127.0.0.1:8787/slides.html?course=kin13-5&page=10&mode=full) | 卡诺热机的效率 | 两条绝热线的体积比结论缺由来。加上温比，热量约定和吸放热方向保持一致。 |
| 1245 | [11](http://127.0.0.1:8787/slides.html?course=kin13-5&page=11&mode=full) | 卡诺效率说明了什么 | 三个框内容相似，改为可逆条件、温度比和封面数值检验。 |
| 1246 | [12](http://127.0.0.1:8787/slides.html?course=kin13-5&page=12&mode=full) | 卡诺制冷机 | 制冷系数与热机效率要分清分子和分母。用温差检验趋势，避免只凭天气断言功率。 |
| 1247 | [13](http://127.0.0.1:8787/slides.html?course=kin13-5&page=13&mode=full) | 例 2　冰箱每天需要多少输入功 | 按两行排出理想与实际制冷系数、每天输入功与全天平均输入功率。单位换算单列在下方。 |
| 1248 | [14](http://127.0.0.1:8787/slides.html?course=kin13-5&page=14&mode=full) | 本节小结 | 汇总页统一热量大小、净功符号和卡诺效率的温度顺序。 |

### 13-6 第二定律的表述 卡诺定理

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 1249 | [1](http://127.0.0.1:8787/slides.html?course=kin13-6&page=1&mode=full) | 开场探究　热机从 600 K 热源吸热 600 J，向 300 K 冷源至少放热多少？ | 保留熵变零点探索，初始读数落在负值，标明不可行区域。 |
| 1250 | [2](http://127.0.0.1:8787/slides.html?course=kin13-6&page=2&mode=full) | 本节路线 | 路线改用两类限制与可逆条件分组，压缩底栏的抽象口号。 |
| 1251 | [3](http://127.0.0.1:8787/slides.html?course=kin13-6&page=3&mode=full) | 能量守恒能决定过程的方向吗 | 把三组问题与守恒、方向分开，消除右侧含混的能量损耗说法。 |
| 1252 | [4](http://127.0.0.1:8787/slides.html?course=kin13-6&page=4&mode=full) | 开尔文表述 | 左边拆开循环条件和等温膨胀反例，右图画清假定装置的唯一效果。 |
| 1253 | [5](http://127.0.0.1:8787/slides.html?course=kin13-6&page=5&mode=full) | 克劳修斯表述 | 并排比较假想逆传热和真实制冷，输入功指向制冷机。 |
| 1254 | [6](http://127.0.0.1:8787/slides.html?course=kin13-6&page=6&mode=full) | 两种表述是等价的 | 让两个反证各占一栏，补全原来略去的反向构造。 |
| 1255 | [7](http://127.0.0.1:8787/slides.html?course=kin13-6&page=7&mode=full) | 可逆过程 | 替换叉掉返回箭头的图解，让两栏显出外界能否同时复原。 |
| 1256 | [8](http://127.0.0.1:8787/slides.html?course=kin13-6&page=8&mode=full) | 不可逆过程与可逆的条件 | 准静态和无耗散分别落到活塞和传热实例，减轻同义重复。 |
| 1257 | [9](http://127.0.0.1:8787/slides.html?course=kin13-6&page=9&mode=full) | 第二定律的实质 | 以热传导与摩擦生热两行图对比，避免把熵直接等同无序。 |
| 1258 | [10](http://127.0.0.1:8787/slides.html?course=kin13-6&page=10&mode=full) | 卡诺定理 | 两条定理同高并置，限定工作在同一对热源之间。 |
| 1259 | [11](http://127.0.0.1:8787/slides.html?course=kin13-6&page=11&mode=full) | 卡诺定理的推论 | 公式明确高低温标号和等号条件，以实例承接封面放热量问题。 |
| 1260 | [12](http://127.0.0.1:8787/slides.html?course=kin13-6&page=12&mode=full) | 能量品质 | 右栏用同一环境下的定量对照，替换抽象的能量好坏标签。 |
| 1261 | [13](http://127.0.0.1:8787/slides.html?course=kin13-6&page=13&mode=full) | 本节小结 | 末页给两种表述的辨别要点，下一节预告改为状态量问题。 |

### 13-7 熵 熵增加原理

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 1262 | [1](http://127.0.0.1:8787/slides.html?course=kin13-7&page=1&mode=full) | 开场探究　理想气体向真空自由膨胀，没有吸热，熵为何增加？ | 封面曲线与体积比 2 的数据点匹配，保留自由膨胀设问。 |
| 1263 | [2](http://127.0.0.1:8787/slides.html?course=kin13-7&page=2&mode=full) | 本节路线 | 把路线的可逆热量微元和熵变积分统一，区分四个具体过程与通式。 |
| 1264 | [3](http://127.0.0.1:8787/slides.html?course=kin13-7&page=3&mode=full) | 热温比 | 卡诺矩形补齐第四条方向箭头，增大冷热端文字并解释纵边。 |
| 1265 | [4](http://127.0.0.1:8787/slides.html?course=kin13-7&page=4&mode=full) | 任意可逆循环 | 用相邻小循环共边的反向箭头说明抵消，避免预先假定熵已定义。 |
| 1266 | [5](http://127.0.0.1:8787/slides.html?course=kin13-7&page=5&mode=full) | 熵是态函数 | 两条可逆路径在图上分别编号，去掉图注易误读的 dQ。 |
| 1267 | [6](http://127.0.0.1:8787/slides.html?course=kin13-7&page=6&mode=full) | 熵变的计算 | 四个框分清换可逆路径和各部分求和的角色。 |
| 1268 | [7](http://127.0.0.1:8787/slides.html?course=kin13-7&page=7&mode=full) | 例 1　不同温度的水混合 | 水混合数据改成跨栏题干，给出比热容及两份水熵变的求和。 |
| 1269 | [8](http://127.0.0.1:8787/slides.html?course=kin13-7&page=8&mode=full) | 例 2　热传导中的熵变 | 温差传热按热量大小统一符号，突出合并后温度倒数之差的符号。 |
| 1270 | [9](http://127.0.0.1:8787/slides.html?course=kin13-7&page=9&mode=full) | 熵增加原理 | 孤立条件留在不等式旁，放大趋于平衡曲线并精简图注。 |
| 1271 | [10](http://127.0.0.1:8787/slides.html?course=kin13-7&page=10&mode=full) | 熵增加原理与第二定律 | 平衡的限制条件与三个实例对齐，去掉“一潭死水”。 |
| 1272 | [11](http://127.0.0.1:8787/slides.html?course=kin13-7&page=11&mode=full) | 例 3　水与热源接触升温 | 左边分两步算水和热源的熵变，右边给出总熵变。保留足够有效数字再相加，说明忽略汽化。 |
| 1273 | [12](http://127.0.0.1:8787/slides.html?course=kin13-7&page=12&mode=full) | 例 4　理想气体自由膨胀 | 比较撤去隔板前后的可用体积，保持粒子数不变。将实际自由膨胀与计算熵变的可逆路径分栏。 |
| 1274 | [13](http://127.0.0.1:8787/slides.html?course=kin13-7&page=13&mode=full) | 例 5　理想气体的一般熵变 | 把热容不变和物质的量固定放在通式之前，三个特例按约束排列。 |
| 1275 | [14](http://127.0.0.1:8787/slides.html?course=kin13-7&page=14&mode=full) | 本节小结 | 总结页区分系统局部和孤立整体的熵变，明确零值的含义。 |

### 13-8 第二定律的统计意义

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 1276 | [1](http://127.0.0.1:8787/slides.html?course=kin13-8&page=1&mode=full) | 开场探究　20 个粒子怎样分配，对应的微观状态最多？ | 封面宏观系统断词，改用 20 个粒子的计数问题。 |
| 1277 | [2](http://127.0.0.1:8787/slides.html?course=kin13-8&page=2&mode=full) | 本节路线 | 路线拆开多重度和概率，区分精确均分与接近均分。 |
| 1278 | [3](http://127.0.0.1:8787/slides.html?course=kin13-8&page=3&mode=full) | 能从外观看出熵变吗 | 复用两组能量箭头说明不可逆性，正面强调不能通过外观判断熵。 |
| 1279 | [4](http://127.0.0.1:8787/slides.html?course=kin13-8&page=4&mode=full) | 微观状态数与宏观概率 | 以明确的等概率前提连接微观计数和宏观概率，替换单向大箭头。 |
| 1280 | [5](http://127.0.0.1:8787/slides.html?course=kin13-8&page=5&mode=full) | 数一数微观状态 | 重画四粒子图，列出全部 16 种左右配置，均分的 6 种可逐一核对。 |
| 1281 | [6](http://127.0.0.1:8787/slides.html?course=kin13-8&page=6&mode=full) | 粒子数增大时，分布怎样变化 | 直方图补数量刻度，区分正好均分的概率和相对涨落随粒子数的变化。 |
| 1282 | [7](http://127.0.0.1:8787/slides.html?course=kin13-8&page=7&mode=full) | 玻耳兹曼关系 | 把等概率前提放在玻耳兹曼关系前，并排解释独立系统的乘法和熵的加法。 |
| 1283 | [8](http://127.0.0.1:8787/slides.html?course=kin13-8&page=8&mode=full) | 熵的统计意义 | 用精确均分和趋近均分对照，去掉用外观无序度解释熵的重复段落。 |
| 1284 | [9](http://127.0.0.1:8787/slides.html?course=kin13-8&page=9&mode=full) | 读懂玻耳兹曼墓碑上的公式 | 墓碑公式与课堂记号并排，给出增大一倍对应的熵差。 |
| 1285 | [10](http://127.0.0.1:8787/slides.html?course=kin13-8&page=10&mode=full) | 自组织现象 | 用冷热边界间的对流替代过于分散的例子，新图示出循环方向与热流。 |
| 1286 | [11](http://127.0.0.1:8787/slides.html?course=kin13-8&page=11&mode=full) | 开放系统的熵变 | 放大熵流图，内产生与跨边界输入输出分开标示，给出稳态条件。 |
| 1287 | [12](http://127.0.0.1:8787/slides.html?course=kin13-8&page=12&mode=full) | 本节小结 | 收束为微观计数、宏观概率、熵和边界四项，回扣 20 粒子模型。 |

### 13-9 信息熵简介

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 1288 | [1](http://127.0.0.1:8787/slides.html?course=kin13-9&page=1&mode=full) | 开场探究　硬币总是正面朝上，还能带来新信息吗？ | 缩短封面设问，避免“每次”断开，保留对称曲线。 |
| 1289 | [2](http://127.0.0.1:8787/slides.html?course=kin13-9&page=2&mode=full) | 本节路线 | 路线从每次信息量过渡到平均值，明确两种熵仅在指定条件下比较。 |
| 1290 | [3](http://127.0.0.1:8787/slides.html?course=kin13-9&page=3&mode=full) | 信息与熵 | 两栏用相同符号和各自单位，避免把热力学熵定义为混乱程度。 |
| 1291 | [4](http://127.0.0.1:8787/slides.html?course=kin13-9&page=4&mode=full) | 麦克斯韦妖 | 麦克斯韦妖图将分子散开，速度箭头朝不同方向，分清挑选规则和结果。 |
| 1292 | [5](http://127.0.0.1:8787/slides.html?course=kin13-9&page=5&mode=full) | 信息量的单位 | 将矩形堆叠图换成 1 至 3 位的完整二进制码，列底对齐。 |
| 1293 | [6](http://127.0.0.1:8787/slides.html?course=kin13-9&page=6&mode=full) | 例 1　一个字符带来多少信息 | 明确 32 种字符是算例假设，区分平均信息量和个别稀有符号。 |
| 1294 | [7](http://127.0.0.1:8787/slides.html?course=kin13-9&page=7&mode=full) | 信息熵 | 二元熵曲线补齐端点，两个降雨概率点使用引线避开坐标轴。 |
| 1295 | [8](http://127.0.0.1:8787/slides.html?course=kin13-9&page=8&mode=full) | 例 2　天气预报的信息熵 | 两个预报用相同版式列算式与答案，底栏提醒用观测校验。 |
| 1296 | [9](http://127.0.0.1:8787/slides.html?course=kin13-9&page=9&mode=full) | 等概率微观态下的两种熵 | 显式写出等概率代入与对数换底，区分比特和 J/K。 |
| 1297 | [10](http://127.0.0.1:8787/slides.html?course=kin13-9&page=10&mode=full) | 本节小结 | 小结并列一次信息量与平均信息量，回到恒定结果与公平硬币。 |


<a id="chapter-14"></a>

## 第十四章　相对论

### 14-1 伽利略变换式 经典力学的绝对时空观

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 1298 | [1](http://127.0.0.1:8787/slides.html?course=kin14-1&page=1&mode=full) | 开场探究　球向右滚，坐在车里能看见它向左运动吗？ | 缩短车与球的相对速度问题，保留读出斜率与零点的滑块。 |
| 1299 | [2](http://127.0.0.1:8787/slides.html?course=kin14-1&page=2&mode=full) | 本节路线 | 路线把两次观察改为检验光速假设，补上速度的方向性。 |
| 1300 | [3](http://127.0.0.1:8787/slides.html?course=kin14-1&page=3&mode=full) | 伽利略变换 | 重画共线水平轴，两原点只沿 x 相隔 ut，同一事件的 y 与 y′ 必须相等。 |
| 1301 | [4](http://127.0.0.1:8787/slides.html?course=kin14-1&page=4&mode=full) | 速度变换与加速度变换 | 重画船与人的速度三角形，箭头首尾相接并指明每一条相对谁。 |
| 1302 | [5](http://127.0.0.1:8787/slides.html?course=kin14-1&page=5&mode=full) | 经典力学的相对性原理 | 船舱思想实验与牛顿定律分栏，补足力学规律形式不变的条件。 |
| 1303 | [6](http://127.0.0.1:8787/slides.html?course=kin14-1&page=6&mode=full) | 经典力学的绝对时空观 | 绝对时空的两栏改为同时测长与测时条件，避免把概述标成牛顿直接引文。 |
| 1304 | [7](http://127.0.0.1:8787/slides.html?course=kin14-1&page=7&mode=full) | 经典速度变换的适用范围 | 用两个速度比的量级取代勾叉，说明精度也影响近似的使用。 |
| 1305 | [8](http://127.0.0.1:8787/slides.html?course=kin14-1&page=8&mode=full) | 电磁现象不服从伽利略变换 | 把同一束光在两种推论下的速率并排，突出矛盾所在。 |
| 1306 | [9](http://127.0.0.1:8787/slides.html?course=kin14-1&page=9&mode=full) | 例　投球前后的两次闪光 | 用两条独立时间线代替人物文字叠压，区分发射间隔与传播时长差。 |
| 1307 | [10](http://127.0.0.1:8787/slides.html?course=kin14-1&page=10&mode=full) | 例　蟹状星云与光信号的传播 | 把图中持续 25 年的误读改成两条假设传播时间之差，明确是估算参数。 |
| 1308 | [11](http://127.0.0.1:8787/slides.html?course=kin14-1&page=11&mode=full) | 本节小结 | 把小结速度式写成分量式，以下节实验承接以太问题。 |

### 14-2 迈克耳孙-莫雷实验

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 1309 | [1](http://127.0.0.1:8787/slides.html?course=kin14-2&page=1&mode=full) | 开场探究　若有静止以太，仪器转过 90° 应有多少条纹移过视野？ | 封面两种预言同轴，保留 11 m、550 nm 与 30 km/s 的读数。 |
| 1310 | [2](http://127.0.0.1:8787/slides.html?course=kin14-2&page=2&mode=full) | 本节路线 | 路线中的零结果改为未见预期幅度，避免“什么也没测到”。 |
| 1311 | [3](http://127.0.0.1:8787/slides.html?course=kin14-2&page=3&mode=full) | 以太假说 | 水波类比置于假说语境，区分以太系光速与经典相对速率。 |
| 1312 | [4](http://127.0.0.1:8787/slides.html?course=kin14-2&page=4&mode=full) | 实验装置 | 重绘等长正交两臂，去程回程加箭头并标示光源与观测口。 |
| 1313 | [5](http://127.0.0.1:8787/slides.html?course=kin14-2&page=5&mode=full) | 沿运动方向的那一束 | 把追镜和返回分光镜分别标清，明确两种闭合速率的含义。 |
| 1314 | [6](http://127.0.0.1:8787/slides.html?course=kin14-2&page=6&mode=full) | 垂直方向的那一束 | 画出三个时刻的分光镜位置，单程 t 与往返时间分开。 |
| 1315 | [7](http://127.0.0.1:8787/slides.html?course=kin14-2&page=7&mode=full) | 应该看到多少条纹移动 | 统一封面与例题的臂长波长，用近似号并说明旋转为何多一个 2。 |
| 1316 | [8](http://127.0.0.1:8787/slides.html?course=kin14-2&page=8&mode=full) | 实验结果与结论 | 零结果突出测量不确定度与被检验的假设组合。 |
| 1317 | [9](http://127.0.0.1:8787/slides.html?course=kin14-2&page=9&mode=full) | 本节小结 | 小结删除严格等于零的绝对结论，回到实验分辨能力。 |

### 14-3 狭义相对论的基本原理 洛伦兹变换式

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 1318 | [1](http://127.0.0.1:8787/slides.html?course=kin14-3&page=1&mode=full) | 开场探究　同向的两段 0.8c，能合成 1.6c 吗？ | 改短封面问题，以同向两段 0.8c 引出分母，避免“两个”断词。 |
| 1319 | [2](http://127.0.0.1:8787/slides.html?course=kin14-3&page=2&mode=full) | 本节路线 | 路线统一 γ 与坐标变换的记法，分开公设和自洽检查。 |
| 1320 | [3](http://127.0.0.1:8787/slides.html?course=kin14-3&page=3&mode=full) | 爱因斯坦面对的问题 | 人物页从松散年表改为并排的经典变换与真空光速矛盾。 |
| 1321 | [4](http://127.0.0.1:8787/slides.html?course=kin14-3&page=4&mode=full) | 相对性原理 | 让舱内实验对应具体仪器，突出规律相同与测量值相同的区别。 |
| 1322 | [5](http://127.0.0.1:8787/slides.html?course=kin14-3&page=5&mode=full) | 光速不变原理 | 真空光速用准确值，区分观察者自身测量与同系距离变化率。 |
| 1323 | [6](http://127.0.0.1:8787/slides.html?course=kin14-3&page=6&mode=full) | 洛伦兹坐标变换 | 用同尺度时空图取代错位双空间轴，标出运动系原点和同时线。 |
| 1324 | [7](http://127.0.0.1:8787/slides.html?course=kin14-3&page=7&mode=full) | 逆变换与低速极限 | 按解析式重绘 γ 曲线，移开与基线冲突的数值并标明渐近线。 |
| 1325 | [8](http://127.0.0.1:8787/slides.html?course=kin14-3&page=8&mode=full) | 洛伦兹速度变换 | 速度分母补上微分来源，示例换成封面同一组 0.8c。 |
| 1326 | [9](http://127.0.0.1:8787/slides.html?course=kin14-3&page=9&mode=full) | 用光信号检查速度变换 | 分栏检验正向、反向光线，区分自洽检验和实验证据。 |
| 1327 | [10](http://127.0.0.1:8787/slides.html?course=kin14-3&page=10&mode=full) | 本节小结 | 归纳坐标变换、因子和同向合成，补入数值自检。 |

### 14-4 狭义相对论的时空观

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 1328 | [1](http://127.0.0.1:8787/slides.html?course=kin14-4&page=1&mode=full) | 开场探究　船上同一只钟走过 1 秒，地面记录了多久？ | 缩短船钟设问，明示同一只钟计时，图中分别对照长度和时间比。 |
| 1329 | [2](http://127.0.0.1:8787/slides.html?course=kin14-4&page=2&mode=full) | 本节路线 | 路线从选事件、测两端、读同一只钟三个操作进入。 |
| 1330 | [3](http://127.0.0.1:8787/slides.html?course=kin14-4&page=3&mode=full) | 同时的相对性 | 重画两系的收光时间线，区分后壁和前壁这两个事件。 |
| 1331 | [4](http://127.0.0.1:8787/slides.html?course=kin14-4&page=4&mode=full) | 同时性的判据 | 给出 Δt′ 为零的条件，补足相对速度非零和沿运动方向分离的限制。 |
| 1332 | [5](http://127.0.0.1:8787/slides.html?course=kin14-4&page=5&mode=full) | 长度的收缩 | 让棒的静止长度与运动长度共起点，配合同时测两端的坐标差。 |
| 1333 | [6](http://127.0.0.1:8787/slides.html?course=kin14-4&page=6&mode=full) | 例 1　光子火箭有多长 | 火箭算例把 4.68 m 标为近似，统一 γ 和两位长度读数。 |
| 1334 | [7](http://127.0.0.1:8787/slides.html?course=kin14-4&page=7&mode=full) | 例 2　斜放的棒 | 补画同一斜棒的两个投影三角形，直观看出竖直分量不变。 |
| 1335 | [8](http://127.0.0.1:8787/slides.html?course=kin14-4&page=8&mode=full) | 时间的延缓 | 光钟图按半程三角形标出镜距与水平移动量，修正漏画的回程。 |
| 1336 | [9](http://127.0.0.1:8787/slides.html?course=kin14-4&page=9&mode=full) | 关于时间延缓的三点说明 | 给低速修正明确的数值量级，分开钟的读数与收到的信号。 |
| 1337 | [10](http://127.0.0.1:8787/slides.html?course=kin14-4&page=10&mode=full) | 例 3　宇航员计时 10 分钟 | 分辨固有时与地面同步钟的读数差，统一近似号。 |
| 1338 | [11](http://127.0.0.1:8787/slides.html?course=kin14-4&page=11&mode=full) | 狭义相对论的时空观 | 右侧补入具体事件的时空图，左侧给出可检验的不变量。 |
| 1339 | [12](http://127.0.0.1:8787/slides.html?course=kin14-4&page=12&mode=full) | 本节小结 | 总结页为同时性公式列出条件，引导以同一速度核算两个比值。 |

### 14-5 光的多普勒效应

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 1340 | [1](http://127.0.0.1:8787/slides.html?course=kin14-5&page=1&mode=full) | 开场探究　光源以相同速率接近和远离，两个频率偏移量相等吗？ | 封面频率比随带符号速度单调变化，保留正负 0.6 的比较任务。 |
| 1341 | [2](http://127.0.0.1:8787/slides.html?course=kin14-5&page=2&mode=full) | 本节路线 | 路线按发射、传播、接收排序，移除单一谱线推出膨胀的跳步。 |
| 1342 | [3](http://127.0.0.1:8787/slides.html?course=kin14-5&page=3&mode=full) | 用两条原理比较发射和接收 | 上排两原理并置，下排引出同一组波的三个时间间隔。 |
| 1343 | [4](http://127.0.0.1:8787/slides.html?course=kin14-5&page=4&mode=full) | 实验安排 | 波列连接成连续的整周期示例，画出光向左、源向右两种方向。 |
| 1344 | [5](http://127.0.0.1:8787/slides.html?course=kin14-5&page=5&mode=full) | 光源发信号用了多久 | 在光源系和探测器系分别定义同一对发射事件的时差。 |
| 1345 | [6](http://127.0.0.1:8787/slides.html?course=kin14-5&page=6&mode=full) | 探测器收信号用了多久 | 首末到达时刻补入发射时差，推导出右栏的频率比。 |
| 1346 | [7](http://127.0.0.1:8787/slides.html?course=kin14-5&page=7&mode=full) | 红移与蓝移 | 三组谱线按波长比例移动，避免整组刚性平移，给定速率大小约定。 |
| 1347 | [8](http://127.0.0.1:8787/slides.html?course=kin14-5&page=8&mode=full) | 不沿连线运动的情形 | 补绘速度与发射光线夹角图，标明角度所属的参考系。 |
| 1348 | [9](http://127.0.0.1:8787/slides.html?course=kin14-5&page=9&mode=full) | 例　仅按纵向多普勒估计等效速度 | 按同一精度处理波长比和速度，限定纯径向模型。 |
| 1349 | [10](http://127.0.0.1:8787/slides.html?course=kin14-5&page=10&mode=full) | 本节小结 | 小结以正负 0.6 对应的两个频率比回扣封面。 |

### 14-6 相对论性动量和能量

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 1350 | [1](http://127.0.0.1:8787/slides.html?course=kin14-6&page=1&mode=full) | 开场探究　加速有质量的粒子时，经典动能公式从何时开始明显低估动能？ | 封面动能归一化因子统一为静质量记号，方便跟踪两条曲线。 |
| 1351 | [2](http://127.0.0.1:8787/slides.html?course=kin14-6&page=2&mode=full) | 本节路线 | 路线同时给出动量和总能量，避免不区分静能与总能量。 |
| 1352 | [3](http://127.0.0.1:8787/slides.html?course=kin14-6&page=3&mode=full) | 静质量与相对论质量的记号 | 质量曲线改画无量纲比值，明确静质量不随速度改变。 |
| 1353 | [4](http://127.0.0.1:8787/slides.html?course=kin14-6&page=4&mode=full) | 相对论动力学方程 | 并列相对论动量和低速极限，乘法求导保留洛伦兹因子变化项。 |
| 1354 | [5](http://127.0.0.1:8787/slides.html?course=kin14-6&page=5&mode=full) | 相对论动能 | 补出一维积分的关键微分，把封面的两条读数放在低速展开下。 |
| 1355 | [6](http://127.0.0.1:8787/slides.html?course=kin14-6&page=6&mode=full) | 质能关系 | 把静能与总能量并列，改用明确的能量单位做数量级检查。 |
| 1356 | [7](http://127.0.0.1:8787/slides.html?course=kin14-6&page=7&mode=full) | 用核反应检验质能关系 | 锂核反应的 Q 值用近似号，右栏说明测量需扣除入射动能。 |
| 1357 | [8](http://127.0.0.1:8787/slides.html?course=kin14-6&page=8&mode=full) | 核裂变 | 分开单次裂变与宏观样品的放热量，保留能量变化与守恒的区别。 |
| 1358 | [9](http://127.0.0.1:8787/slides.html?course=kin14-6&page=9&mode=full) | 核聚变 | 比结合能图标清趋势示意，聚变、裂变箭头均指向结合更紧区域。 |
| 1359 | [10](http://127.0.0.1:8787/slides.html?course=kin14-6&page=10&mode=full) | 动量与能量的关系 | 消去速度得能量动量关系，给光子单独列出条件与单位。 |
| 1360 | [11](http://127.0.0.1:8787/slides.html?course=kin14-6&page=11&mode=full) | 例 1　质子的能量与动量 | 质子算例以 pc 中转，补足从 MeV 到国际单位制的过程。 |
| 1361 | [12](http://127.0.0.1:8787/slides.html?course=kin14-6&page=12&mode=full) | 例 2　氘氚聚变放出多少能量 | 氘氚算例用未过早舍入的质量差，补上使用原子质量的理由。 |
| 1362 | [13](http://127.0.0.1:8787/slides.html?course=kin14-6&page=13&mode=full) | 本节小结 | 小结并列动量、能量、核反应与不变量，统一静质量记号。 |

### 14-7 等离子体与受控核聚变

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 1363 | [1](http://127.0.0.1:8787/slides.html?course=kin14-7&page=1&mode=full) | 开场探究　磁场变为原来的两倍，氘核回旋半径怎样变？ | 明确磁场变为原来的两倍，注明回旋模型只考虑均匀磁场。 |
| 1364 | [2](http://127.0.0.1:8787/slides.html?course=kin14-7&page=2&mode=full) | 本节路线 | 路线把电离、准中性、集体行为和约束对应到操作问题。 |
| 1365 | [3](http://127.0.0.1:8787/slides.html?course=kin14-7&page=3&mode=full) | 什么是等离子体 | 用等量正负电荷与中性成分示意部分电离，避免误读为整体带电。 |
| 1366 | [4](http://127.0.0.1:8787/slides.html?course=kin14-7&page=4&mode=full) | 与普通气体的异同 | 把共同性质、响应差异与温度条件分层，取代拟人化比喻。 |
| 1367 | [5](http://127.0.0.1:8787/slides.html?course=kin14-7&page=5&mode=full) | 等离子体的基本性质 | 在振荡角频率旁定义电子数密度，分别呈现屏蔽和集体振荡。 |
| 1368 | [6](http://127.0.0.1:8787/slides.html?course=kin14-7&page=6&mode=full) | 等离子体在磁场中的行为 | 左右对比磁通冻结与单粒子回旋，补画磁镜与反射点，回扣封面半径。 |
| 1369 | [7](http://127.0.0.1:8787/slides.html?course=kin14-7&page=7&mode=full) | 受控核聚变 | 以空间环面上的螺旋线替代不连贯的椭圆，标清两个方向的作用。 |
| 1370 | [8](http://127.0.0.1:8787/slides.html?course=kin14-7&page=8&mode=full) | 本节小结 | 总结合并回旋半径与逃逸条件，补全明示约束局限的过渡。 |

### 14-8 广义相对论简介

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 1371 | [1](http://127.0.0.1:8787/slides.html?course=kin14-8&page=1&mode=full) | 开场探究　两只钟离天体远近不同，远处看谁走得快？ | 简化引力钟速封面句子，保留静止钟与远方钟的比较。 |
| 1372 | [2](http://127.0.0.1:8787/slides.html?course=kin14-8&page=2&mode=full) | 本节路线 | 路线突出等效原理的局部性与光线、时钟、引力波三种观测。 |
| 1373 | [3](http://127.0.0.1:8787/slides.html?course=kin14-8&page=3&mode=full) | 等效原理 | 重绘电梯对照，向上的加速度箭头放到舱外，消除与结论的碰撞。 |
| 1374 | [4](http://127.0.0.1:8787/slides.html?course=kin14-8&page=4&mode=full) | 光线在引力场中弯曲 | 把背离天体的曲线改为向天体偏折的入射与出射路径，角度示意放大。 |
| 1375 | [5](http://127.0.0.1:8787/slides.html?course=kin14-8&page=5&mode=full) | 引力红移 | 用频差和势差的定义固定红移的符号，写清弱场近似。 |
| 1376 | [6](http://127.0.0.1:8787/slides.html?course=kin14-8&page=6&mode=full) | 黑洞 | 把牛顿类比和非旋转无电荷黑洞的视界条件分开，回到封面时钟比。 |
| 1377 | [7](http://127.0.0.1:8787/slides.html?course=kin14-8&page=7&mode=full) | 引力波 | 用两个正交方向交替伸缩的粒子环表示引力波，说明夸张比例。 |
| 1378 | [8](http://127.0.0.1:8787/slides.html?course=kin14-8&page=8&mode=full) | 本节小结 | 小结以局部条件、弱场与干涉测量收束，去除无条件的概括。 |


<a id="chapter-15"></a>

## 第十五章　量子物理

### 15-1 黑体辐射 普朗克能量子假设

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 1379 | [1](http://127.0.0.1:8787/slides.html?course=kin15-1&page=1&mode=full) | 开场探究　温度加倍，黑体波长谱的峰移向哪里？ | 缩短封面提问，保留按波长作谱与升温至两倍的限定。 |
| 1380 | [2](http://127.0.0.1:8787/slides.html?course=kin15-1&page=2&mode=full) | 本节路线 | 路线以谱峰、总面积和短波极限组织，统一能量子记号。 |
| 1381 | [3](http://127.0.0.1:8787/slides.html?course=kin15-1&page=3&mode=full) | 热辐射与两个物理量 | 按波长定义单色辐出度，和总辐出度等高对照，补上积分与单位。 |
| 1382 | [4](http://127.0.0.1:8787/slides.html?course=kin15-1&page=4&mode=full) | 黑体 | 右栏补小孔空腔的多次反射图，区分吸收能力与外观颜色。 |
| 1383 | [5](http://127.0.0.1:8787/slides.html?course=kin15-1&page=5&mode=full) | 黑体辐射的实验规律 | 三条温度曲线共用辐出度的纵轴，按普朗克公式计算，增大坐标标签并标出谱峰和可见光区。 |
| 1384 | [6](http://127.0.0.1:8787/slides.html?course=kin15-1&page=6&mode=full) | 例 1　黑体温度与峰值波长 | 由峰值估算温度，保留中间精度算总辐出度比，删去未经论证的进化推断。 |
| 1385 | [7](http://127.0.0.1:8787/slides.html?course=kin15-1&page=7&mode=full) | 瑞利-金斯公式与紫外灾难 | 改用双对数坐标比较两条谱线的短波极限，去掉模拟实验点，放大纵轴的波长下标与单位。 |
| 1386 | [8](http://127.0.0.1:8787/slides.html?course=kin15-1&page=8&mode=full) | 普朗克黑体辐射公式 | 主公式和图统一采用波长变量，附频率谱形式与换元条件。 |
| 1387 | [9](http://127.0.0.1:8787/slides.html?course=kin15-1&page=9&mode=full) | 普朗克的能量子假设 | 用等间隔能级图讲清相邻能量差，不把能量子说成普遍最小能量。 |
| 1388 | [10](http://127.0.0.1:8787/slides.html?course=kin15-1&page=10&mode=full) | 例 2　音叉的量子数有多大 | 音叉题在右栏算出相邻能级差，左栏把振幅先换为米。 |
| 1389 | [11](http://127.0.0.1:8787/slides.html?course=kin15-1&page=11&mode=full) | 本节小结 | 末页区分波长谱峰与总面积，再用两个温度的实数值检验。 |

### 15-2 光电效应 光的波粒二象性

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 1390 | [1](http://127.0.0.1:8787/slides.html?course=kin15-2&page=1&mode=full) | 开场探究　从遏止电压与频率的图线，如何求普朗克常量和逸出功？ | 把封面设问缩成两项测量目标，补直线对应的自变量。 |
| 1391 | [2](http://127.0.0.1:8787/slides.html?course=kin15-2&page=2&mode=full) | 本节路线 | 路线将强度效应、频率效应与能量守恒对应起来。 |
| 1392 | [3](http://127.0.0.1:8787/slides.html?course=kin15-2&page=3&mode=full) | 实验装置与现象 | 修复原图短路、缺少电源与电压表接法，明确反向电压的符号。 |
| 1393 | [4](http://127.0.0.1:8787/slides.html?course=kin15-2&page=4&mode=full) | 四条实验规律 | 各强度曲线用同一截止点，标注离开平台，写清光强比较的控制量。 |
| 1394 | [5](http://127.0.0.1:8787/slides.html?course=kin15-2&page=5&mode=full) | 经典理论遇到的两个困难 | 两种实验困难分别对应阈频和发射延迟，避免夸大瞬时性。 |
| 1395 | [6](http://127.0.0.1:8787/slides.html?course=kin15-2&page=6&mode=full) | 光子假设与爱因斯坦方程 | 以封面的逸出功作例，右栏区分动能上限与每个电子的动能。 |
| 1396 | [7](http://127.0.0.1:8787/slides.html?course=kin15-2&page=7&mode=full) | 用方程解释四条规律 | 整理四个推论的编号，将光强与逸出电子数的关系完整放在同一行。 |
| 1397 | [8](http://127.0.0.1:8787/slides.html?course=kin15-2&page=8&mode=full) | 普朗克常量的测定 | 按封面数值重画两条有阈频的平行线，斜率换算回 Hz。 |
| 1398 | [9](http://127.0.0.1:8787/slides.html?course=kin15-2&page=9&mode=full) | 例　一秒有多少个光子落在圆片上 | 补点光源、球面与圆片的几何示意，标出放大的半径和距离。分步换算光子数率，单列光电子的产生条件。 |
| 1399 | [10](http://127.0.0.1:8787/slides.html?course=kin15-2&page=10&mode=full) | 应用与波粒二象性 | 将光电倍增管的过程和波粒二象性的实验证据并排展示。 |
| 1400 | [11](http://127.0.0.1:8787/slides.html?course=kin15-2&page=11&mode=full) | 本节小结 | 总结页对比增大光强与提高频率，取消过度简化的获奖说法。 |

### 15-3 康普顿效应

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 1401 | [1](http://127.0.0.1:8787/slides.html?course=kin15-3&page=1&mode=full) | 开场探究　正向与反向散射，哪一种使光子波长变化更大？ | 压缩设问，保留正向、反向两个角度与读数任务，避免“散射”拆行。 |
| 1402 | [2](http://127.0.0.1:8787/slides.html?course=kin15-3&page=2&mode=full) | 本节路线 | 从实验双峰引出两项守恒，替换口号式页尾。 |
| 1403 | [3](http://127.0.0.1:8787/slides.html?course=kin15-3&page=3&mode=full) | 实验装置与结果 | 保留同一角度的装置和谱线并排，先定位原峰再读波长差。 |
| 1404 | [4](http://127.0.0.1:8787/slides.html?course=kin15-3&page=4&mode=full) | 经典理论的困难 | 合并重复的结论，注明小振幅近似和对照的观测量。 |
| 1405 | [5](http://127.0.0.1:8787/slides.html?course=kin15-3&page=5&mode=full) | 量子解释：光子撞电子 | 重画入射方向、散射角弧和电子反冲箭头，使图能直接用于矢量分析。 |
| 1406 | [6](http://127.0.0.1:8787/slides.html?course=kin15-3&page=6&mode=full) | 由守恒定律求波长变化 | 左栏列守恒式，右栏用电子能动量关系消元，页脚给出化简。 |
| 1407 | [7](http://127.0.0.1:8787/slides.html?course=kin15-3&page=7&mode=full) | 康普顿公式 | 统一角度记号，区分电子质量与材料，解释两端极限。 |
| 1408 | [8](http://127.0.0.1:8787/slides.html?course=kin15-3&page=8&mode=full) | 讨论与物理意义 | 分开相对位移、所需分辨率与实验意义，补充自由电子近似。 |
| 1409 | [9](http://127.0.0.1:8787/slides.html?course=kin15-3&page=9&mode=full) | 例　康普顿散射的计算 | 给定波长精度与结果匹配，右栏对照能量差，避免“弹性”歧义。 |
| 1410 | [10](http://127.0.0.1:8787/slides.html?course=kin15-3&page=10&mode=full) | 本节小结 | 用两个峰和角度关系回扣开篇，页尾换成极限自查。 |

### 15-4 氢原子的玻尔理论

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 1411 | [1](http://127.0.0.1:8787/slides.html?course=kin15-4&page=1&mode=full) | 开场探究　氢原子的相邻高能级为什么越来越难分辨？ | 保留离散取样点，起始量子数和能级差在不同轴上读。 |
| 1412 | [2](http://127.0.0.1:8787/slides.html?course=kin15-4&page=2&mode=full) | 本节路线 | 给能量加单位，改用相邻谱线提问，去掉叠加的“重要性”说明。 |
| 1413 | [3](http://127.0.0.1:8787/slides.html?course=kin15-4&page=3&mode=full) | 氢原子光谱的规律性 | 用深底发射亮线代替连续彩带，分离 410.2 和 434.1 的数值与引线。 |
| 1414 | [4](http://127.0.0.1:8787/slides.html?course=kin15-4&page=4&mode=full) | 卢瑟福的有核模型及其困难 | 拆分能量损失的两项后果，解决“最后掉进去”的断行，明确模型预言与实验。 |
| 1415 | [5](http://127.0.0.1:8787/slides.html?course=kin15-4&page=5&mode=full) | 玻尔的三条假设 | 三条假设等高并列，突出定态与跃迁的区别，页底解释模型边界。 |
| 1416 | [6](http://127.0.0.1:8787/slides.html?course=kin15-4&page=6&mode=full) | 轨道半径的计算 | 方程同组，补入消去速度的结果，右图按 1∶4∶9 画出半径。 |
| 1417 | [7](http://127.0.0.1:8787/slides.html?course=kin15-4&page=7&mode=full) | 能量公式 | 在空白右栏用能量条区分动能、势能、总能，说明电离的能量零点。 |
| 1418 | [8](http://127.0.0.1:8787/slides.html?course=kin15-4&page=8&mode=full) | 能级图与谱线系 | 等距能级与文字相反。按氢能级数值绘制并添加三条向下跃迁及错位标注。 |
| 1419 | [9](http://127.0.0.1:8787/slides.html?course=kin15-4&page=9&mode=full) | 成功与局限 | 拆开“适用范围”“局限”，用离散吸能实验承接下节。 |
| 1420 | [10](http://127.0.0.1:8787/slides.html?course=kin15-4&page=10&mode=full) | 本节小结 | 补全量纲，将指数能级与回到第二能级的光谱联系，保留预告。 |

### 15-5 弗兰克-赫兹实验

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 1421 | [1](http://127.0.0.1:8787/slides.html?course=kin15-5&page=1&mode=full) | 开场探究　若所有谷都向右平移，测得的激发能会变吗？ | 缩短实验名重复部分，保留同间距不同偏移的两列读数。 |
| 1422 | [2](http://127.0.0.1:8787/slides.html?course=kin15-5&page=2&mode=full) | 本节路线 | 第二列用单一测量问题，不重复“结论”。 |
| 1423 | [3](http://127.0.0.1:8787/slides.html?course=kin15-5&page=3&mode=full) | 实验装置 | 在右栏补画汞蒸气管、栅极和反向电压区，注明电势高低。 |
| 1424 | [4](http://127.0.0.1:8787/slides.html?course=kin15-5&page=4&mode=full) | 实验结果 | 原 I–U 曲线有断崖且第三个周期缺失。画出完整三谷，与封面用同一读数方法。 |
| 1425 | [5](http://127.0.0.1:8787/slides.html?course=kin15-5&page=5&mode=full) | 电流为什么会下降 | 将阈值定义为电子碰撞前动能，并排对照碰撞前后，避免用外加电压代替动能。 |
| 1426 | [6](http://127.0.0.1:8787/slides.html?course=kin15-5&page=6&mode=full) | 谷间距为什么近似相等 | 用相邻谷的电压差抵消常量偏移，给出一次估算。 |
| 1427 | [7](http://127.0.0.1:8787/slides.html?course=kin15-5&page=7&mode=full) | 结论与意义 | 分开电学与光学两种测量，用具体波长对照激发能，减少横跨两列的长句。 |
| 1428 | [8](http://127.0.0.1:8787/slides.html?course=kin15-5&page=8&mode=full) | 本节小结 | 用两个谷的位置设置自查，以能级差和电压间隔对应收尾。 |

### 15-6 德布罗意波 实物粒子的二象性

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 1429 | [1](http://127.0.0.1:8787/slides.html?course=kin15-6&page=1&mode=full) | 开场探究　加速电子的电压加倍，波长能减半吗？ | 保留电压滑杆和非线性曲线，用 100 V 的初始读数衔接例题。 |
| 1430 | [2](http://127.0.0.1:8787/slides.html?course=kin15-6&page=2&mode=full) | 本节路线 | 用电子束衍射提出检验方式，去掉两条功能相同的赞叹句。 |
| 1431 | [3](http://127.0.0.1:8787/slides.html?course=kin15-6&page=3&mode=full) | 德布罗意假设 | 能量频率与动量波长分为两组，去掉相邻公式和右框的高低冲突。 |
| 1432 | [4](http://127.0.0.1:8787/slides.html?course=kin15-6&page=4&mode=full) | 两条推论 | 低速和相对论公式统一质量符号，宏观量级换算并列。 |
| 1433 | [5](http://127.0.0.1:8787/slides.html?course=kin15-6&page=5&mode=full) | 例 1　电子的德布罗意波长 | 把 100 eV 与加速电压、适用条件相连，右栏列晶体间距的量级。 |
| 1434 | [6](http://127.0.0.1:8787/slides.html?course=kin15-6&page=6&mode=full) | 例 2　玻尔量子条件的由来 | 将圆周上的驻波示意放大，标出一周的波数，区分振幅与轨迹。 |
| 1435 | [7](http://127.0.0.1:8787/slides.html?course=kin15-6&page=7&mode=full) | 实验证明 | 原电子枪方向与晶体不相交，改正散射路径和探测器，曲线坐标与图示分开。 |
| 1436 | [8](http://127.0.0.1:8787/slides.html?course=kin15-6&page=8&mode=full) | 应用　两种显微成像方法 | 对照电镜与扫描隧道显微镜的原理，避免把两者都归因于波长短。 |
| 1437 | [9](http://127.0.0.1:8787/slides.html?course=kin15-6&page=9&mode=full) | 波粒二象性的统计解释 | 加单次落点与大量落点的并列示意，用概率密度解释，去掉含混口号。 |
| 1438 | [10](http://127.0.0.1:8787/slides.html?course=kin15-6&page=10&mode=full) | 本节小结 | 用 100 V 与 400 V 两个读数作自查，限定低速适用范围。 |

### 15-7 不确定关系

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 1439 | [1](http://127.0.0.1:8787/slides.html?course=kin15-7&page=1&mode=full) | 开场探究　位置标准差减半，动量标准差的下限怎样变？ | 缩短封面问题，把动量标准差的下限作为明确读数目标。 |
| 1440 | [2](http://127.0.0.1:8787/slides.html?course=kin15-7&page=2&mode=full) | 本节路线 | 统一“标准差”措辞，改掉“子弹 vs 电子”的混排。 |
| 1441 | [3](http://127.0.0.1:8787/slides.html?course=kin15-7&page=3&mode=full) | 用单缝衍射说明 | 电子束和缝宽字样重叠。重画缝、第一暗纹、角度与强度曲线并标出横向。 |
| 1442 | [4](http://127.0.0.1:8787/slides.html?course=kin15-7&page=4&mode=full) | 从衍射宽度到不确定关系 | 左列给中央峰半宽，右列给标准差的定义，分开两种宽度。 |
| 1443 | [5](http://127.0.0.1:8787/slides.html?course=kin15-7&page=5&mode=full) | 三条物理意义 | 等宽三栏依次说明同方向、同一态、仪器误差，给出宏观近似条件。 |
| 1444 | [6](http://127.0.0.1:8787/slides.html?course=kin15-7&page=6&mode=full) | 从不确定关系到量子力学 | 用分别重复测量位置和动量的程序代替抽象口号。 |
| 1445 | [7](http://127.0.0.1:8787/slides.html?course=kin15-7&page=7&mode=full) | 例 1　子弹的不确定度 | 明确给定的是相对动量展宽，保持两道例题单位和等式位置相同。 |
| 1446 | [8](http://127.0.0.1:8787/slides.html?course=kin15-7&page=8&mode=full) | 例 2　电子的不确定度 | 把“精度”换为态的相对展宽，写明下限采用的近似有效位。 |
| 1447 | [9](http://127.0.0.1:8787/slides.html?course=kin15-7&page=9&mode=full) | 本节小结 | 用两个数量级回扣例题，引导区分下限和实际值。 |

### 15-8 量子力学简介

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 1448 | [1](http://127.0.0.1:8787/slides.html?course=kin15-8&page=1&mode=full) | 开场探究　在一维无限深势阱中，粒子总是最可能出现在中心吗？ | 保留井中心两个不同读数，后页统一以 L 表示阱宽。 |
| 1449 | [2](http://127.0.0.1:8787/slides.html?course=kin15-8&page=2&mode=full) | 本节路线 | 把目录右框换成从边界求能级的任务，消除“假设”与“方程”的误导对比。 |
| 1450 | [3](http://127.0.0.1:8787/slides.html?course=kin15-8&page=3&mode=full) | 波函数 | 以两列对照物理位移和概率幅，单独强调相对相位。 |
| 1451 | [4](http://127.0.0.1:8787/slides.html?course=kin15-8&page=4&mode=full) | 概率密度与归一化 | 并列体积元概率与全空间归一化。下方在一维曲线中标出积分端点和面积，区分概率与概率密度。 |
| 1452 | [5](http://127.0.0.1:8787/slides.html?course=kin15-8&page=5&mode=full) | 薛定谔方程 | 用平面波关系连接自由方程，加入有势场的方程替换生平插叙。 |
| 1453 | [6](http://127.0.0.1:8787/slides.html?course=kin15-8&page=6&mode=full) | 定态薛定谔方程 | 分开定态的空间本征方程与时间相位，突出概率密度不随时间变化。 |
| 1454 | [7](http://127.0.0.1:8787/slides.html?course=kin15-8&page=7&mode=full) | 波函数的标准条件 | 区分有限势阶跃与无穷高阱壁，避免把连续性等同能量离散的充分条件。 |
| 1455 | [8](http://127.0.0.1:8787/slides.html?course=kin15-8&page=8&mode=full) | 一维无限深方势阱 | 原图三条波共轴且只标 n=1。改为三行独立零线、统一阱宽和壁的位置。 |
| 1456 | [9](http://127.0.0.1:8787/slides.html?course=kin15-8&page=9&mode=full) | 势阱的结果 | 填补右栏空白，按 1∶4∶9 绘制前三个能级，解释零点能。 |
| 1457 | [10](http://127.0.0.1:8787/slides.html?course=kin15-8&page=10&mode=full) | 概率密度的分布 | 与第 8 页采用同一色序和横轴，标出内节点，不把两个边界算入。 |
| 1458 | [11](http://127.0.0.1:8787/slides.html?course=kin15-8&page=11&mode=full) | 本节小结 | 小结用阱中心节点问题呼应封面，区分波函数与概率密度。 |

### 15-9 氢原子的量子理论简介

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 1459 | [1](http://127.0.0.1:8787/slides.html?course=kin15-9&page=1&mode=full) | 开场探究　氢原子的 1s 态，最可能半径为何是 a₀？ | 保留两条各自归一的曲线，缩短问题以免把“最高”拆开。 |
| 1460 | [2](http://127.0.0.1:8787/slides.html?course=kin15-9&page=2&mode=full) | 本节路线 | 用量子数到可观测量的关系组织路线，明确自旋需另外引入。 |
| 1461 | [3](http://127.0.0.1:8787/slides.html?course=kin15-9&page=3&mode=full) | 氢原子的薛定谔方程 | 写出原先只在标题中出现的氢原子方程，解释径向和角向边界。 |
| 1462 | [4](http://127.0.0.1:8787/slides.html?course=kin15-9&page=4&mode=full) | 主量子数与能量 | 消除重复两遍的判断，用具体能级差区分能量结果和轨道图像。 |
| 1463 | [5](http://127.0.0.1:8787/slides.html?course=kin15-9&page=5&mode=full) | 角量子数与角动量 | 统一角量子数的字形，给出 2s、2p 角动量的实际对照。 |
| 1464 | [6](http://127.0.0.1:8787/slides.html?course=kin15-9&page=6&mode=full) | 磁量子数与空间量子化 | 四个都向上的箭头无法表示投影。改画五个可测分量，交代所选量子数。 |
| 1465 | [7](http://127.0.0.1:8787/slides.html?course=kin15-9&page=7&mode=full) | 自旋 | 区分自旋与自旋投影，配合两种投影值示意图。 |
| 1466 | [8](http://127.0.0.1:8787/slides.html?course=kin15-9&page=8&mode=full) | 四个量子数小结 | 四框同高，用 2p 态示例衔接不相容原理。 |
| 1467 | [9](http://127.0.0.1:8787/slides.html?course=kin15-9&page=9&mode=full) | 基态波函数与概率分布 | 以一张双曲线图替代仅有径向曲线的示意，加上相对尺度和峰值半径。 |
| 1468 | [10](http://127.0.0.1:8787/slides.html?course=kin15-9&page=10&mode=full) | 本节小结 | 从四个量子数分别回到能量、投影和电子云，以峰的位置自查。 |

### 15-10 多电子原子中的电子分布

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 1469 | [1](http://127.0.0.1:8787/slides.html?course=kin15-10&page=1&mode=full) | 开场探究　同一主量子数的电子最多有多少个？ | 保留主量子数、空间轨道数和电子容量的同步变化，两组点易比较。 |
| 1470 | [2](http://127.0.0.1:8787/slides.html?course=kin15-10&page=2&mode=full) | 本节路线 | 把目录概括缩减为“能容纳”和“如何填充”两个问题。 |
| 1471 | [3](http://127.0.0.1:8787/slides.html?course=kin15-10&page=3&mode=full) | 电子壳层 | 将 K、L、M 层的命名与亚层放入同一示例框，消除重复。 |
| 1472 | [4](http://127.0.0.1:8787/slides.html?course=kin15-10&page=4&mode=full) | 泡利不相容原理 | 用同一空间轨道的两个允许自旋态，替换旁栏的夸张说法。 |
| 1473 | [5](http://127.0.0.1:8787/slides.html?course=kin15-10&page=5&mode=full) | 每个壳层能装多少电子 | 求和式与第三层的三个亚层容量并列，提前区分周期长度。 |
| 1474 | [6](http://127.0.0.1:8787/slides.html?course=kin15-10&page=6&mode=full) | 能量最小原理与填充顺序 | 原虚线方向不便读出填充顺序。按 n 加角量子数分行，横向箭头排序，并标注近似。 |
| 1475 | [7](http://127.0.0.1:8787/slides.html?course=kin15-10&page=7&mode=full) | 几个例子 | 以等距组态列表对照锂和钠，分开“电子总数”和“最外层电子数”。 |
| 1476 | [8](http://127.0.0.1:8787/slides.html?course=kin15-10&page=8&mode=full) | 本节小结 | 对齐两个小结框，用 n=4 对照空间轨道与容量。 |

### 15-11 激光

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 1477 | [1](http://127.0.0.1:8787/slides.html?course=kin15-11&page=1&mode=full) | 开场探究　上能级有粒子就能放大光束吗？ | 缩短提问，指出两个能级简并度相同，保留净增益过零点。 |
| 1478 | [2](http://127.0.0.1:8787/slides.html?course=kin15-11&page=2&mode=full) | 本节路线 | 把目录的教学问题集中到“有辐射是否等于有增益”。 |
| 1479 | [3](http://127.0.0.1:8787/slides.html?course=kin15-11&page=3&mode=full) | 三种基本过程 | 原图吸收箭头向下。重排每一过程的初态、终态和光子数，吸收向上。 |
| 1480 | [4](http://127.0.0.1:8787/slides.html?course=kin15-11&page=4&mode=full) | 光放大与相干光 | 比较相位关联与受激放大，避免把放大画成光子每步必翻倍。 |
| 1481 | [5](http://127.0.0.1:8787/slides.html?course=kin15-11&page=5&mode=full) | 粒子数反转 | 热平衡、反转并列对照，两列下方对应吸收和净增益。 |
| 1482 | [6](http://127.0.0.1:8787/slides.html?course=kin15-11&page=6&mode=full) | 光学谐振腔 | 谐振腔重画泵浦、腔镜和输出，拆开腔内反馈与振荡阈值。 |
| 1483 | [7](http://127.0.0.1:8787/slides.html?course=kin15-11&page=7&mode=full) | 激光器 | 用矩形脉冲的宽度和周期标出两种平均时间，注明脉宽已放大，让 10 kW 与 10 W 各自对应一个时间尺度。 |
| 1484 | [8](http://127.0.0.1:8787/slides.html?course=kin15-11&page=8&mode=full) | 激光的常见特性与应用 | 四项特性排成等大矩阵，对应一种应用并注明限制。 |
| 1485 | [9](http://127.0.0.1:8787/slides.html?course=kin15-11&page=9&mode=full) | 本节小结 | 用增益、损耗检验起振，呼应封面而不重复目录。 |

### 15-12 半导体

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 1486 | [1](http://127.0.0.1:8787/slides.html?course=kin15-12&page=1&mode=full) | 开场探究　本征半导体升温 30 K，载流子浓度怎样变？ | 用 30 K 代替跨行单位，明确比较本征载流子浓度。 |
| 1487 | [2](http://127.0.0.1:8787/slides.html?course=kin15-12&page=2&mode=full) | 本节路线 | 以能带填充与载流子来源引出问题，删去口号式页尾。 |
| 1488 | [3](http://127.0.0.1:8787/slides.html?course=kin15-12&page=3&mode=full) | 固体的能带 | 原能级线与底部标签相碰。拉开单原子、四原子和大量原子之间的间距。 |
| 1489 | [4](http://127.0.0.1:8787/slides.html?course=kin15-12&page=4&mode=full) | 价带、导带与带隙 | 补画价带、导带和带隙，标明电子和空穴，避免重新定义导带为“能导电的带”。 |
| 1490 | [5](http://127.0.0.1:8787/slides.html?course=kin15-12&page=5&mode=full) | 三类材料 | 三栏并排对照填充情况和热激发，给定硅、锗带隙的温度背景。 |
| 1491 | [6](http://127.0.0.1:8787/slides.html?course=kin15-12&page=6&mode=full) | 掺杂：让导电性可控 | 突出多数载流子与固定离子，n 型和 p 型采用对称行数。 |
| 1492 | [7](http://127.0.0.1:8787/slides.html?course=kin15-12&page=7&mode=full) | PN 结 | 补耗尽区示意，标明固定离子及内建电场，分开热平衡和外接偏压。 |
| 1493 | [8](http://127.0.0.1:8787/slides.html?course=kin15-12&page=8&mode=full) | 本节小结 | 以反向漏电说明整流的范围，以浓度比呼应封面。 |

### 15-13 超导电性

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 1494 | [1](http://127.0.0.1:8787/slides.html?course=kin15-13&page=1&mode=full) | 开场探究　低于临界温度就一定能保持超导吗？ | 保留临界磁场曲线与恒定外场交点，明确适用的 I 型长圆柱条件。 |
| 1495 | [2](http://127.0.0.1:8787/slides.html?course=kin15-13&page=2&mode=full) | 本节路线 | 把“零”限定在超导态直流响应，回到温度、磁场与电流条件。 |
| 1496 | [3](http://127.0.0.1:8787/slides.html?course=kin15-13&page=3&mode=full) | 超导体的转变温度 | 正常态电阻率原图也贴着零轴。放大临界区，标明纵轴只作示意。 |
| 1497 | [4](http://127.0.0.1:8787/slides.html?course=kin15-13&page=4&mode=full) | 超导体的三个特性 | 平齐三栏高度，补相同外场下的排磁对照图，区分迈斯纳效应与钉扎。 |
| 1498 | [5](http://127.0.0.1:8787/slides.html?course=kin15-13&page=5&mode=full) | 常规超导的 BCS 理论 | 配对与能隙分列，明确无流状态和传统 BCS 模型的范围。 |
| 1499 | [6](http://127.0.0.1:8787/slides.html?course=kin15-13&page=6&mode=full) | 超导技术的应用条件 | 删除重复设备列表，右栏以运行条件解释低温代价。 |
| 1500 | [7](http://127.0.0.1:8787/slides.html?course=kin15-13&page=7&mode=full) | 本节小结 | 用封面交点作算例，并列区分临界温度和外场条件。 |

### 15-14 扫描隧穿显微镜

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 1501 | [1](http://127.0.0.1:8787/slides.html?course=kin15-14&page=1&mode=full) | 开场探究　扫描隧穿显微镜为什么能感知极小的高度差？ | 保留指数曲线和 0.1 nm 读数，检查电流比与后续页相符。 |
| 1502 | [2](http://127.0.0.1:8787/slides.html?course=kin15-14&page=2&mode=full) | 本节路线 | 改正“差几个数量级”，用封面给定衰减常量计算剩余比例。 |
| 1503 | [3](http://127.0.0.1:8787/slides.html?course=kin15-14&page=3&mode=full) | 怎样分辨表面的原子排列 | 去掉重叠人物时间线，先交代 STM 从哪种信号成像。 |
| 1504 | [4](http://127.0.0.1:8787/slides.html?course=kin15-14&page=4&mode=full) | 隧道效应 | 原势垒内电子点位像经典运动。改画势能曲线和入射能量线，标明间距。 |
| 1505 | [5](http://127.0.0.1:8787/slides.html?course=kin15-14&page=5&mode=full) | STM 的原理 | 用针尖与样品的间隔示意替代重复结构框，把压电扫描方向与距离分开标出。 |
| 1506 | [6](http://127.0.0.1:8787/slides.html?course=kin15-14&page=6&mode=full) | 两种工作模式 | 在同一凸起上画出恒高和恒流模式的针尖轨迹，左右分别对应电流和高度读数。先请学生预测，再同时看图。 |
| 1507 | [7](http://127.0.0.1:8787/slides.html?course=kin15-14&page=7&mode=full) | 应用 | 增加同一区域移动前后的位置示意，限定图像解释。 |
| 1508 | [8](http://127.0.0.1:8787/slides.html?course=kin15-14&page=8&mode=full) | 本节小结 | 将获奖年份栏改为图像判读要点，设置“暗处是否较低”的自查。 |

### 15-15 纳米材料简介

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 1509 | [1](http://127.0.0.1:8787/slides.html?course=kin15-15&page=1&mode=full) | 开场探究　材料总体积不变，球数增加会怎样改变总表面积？ | 缩短跨行的“球”，保持比较总体积相同的两组样品。 |
| 1510 | [2](http://127.0.0.1:8787/slides.html?course=kin15-15&page=2&mode=full) | 什么是纳米材料 | 定义以特征尺度为中心，分开几何表面和量子限域两条主线。 |
| 1511 | [3](http://127.0.0.1:8787/slides.html?course=kin15-15&page=3&mode=full) | 小尺寸效应 | 用金溶胶说明选择性吸收与散射，不把单一颜色固定对应粒径。 |
| 1512 | [4](http://127.0.0.1:8787/slides.html?course=kin15-15&page=4&mode=full) | 表面与界面效应 | 去掉无厚度依据的 99% 等比例，计算同体积球的总表面积并画量化比较。 |
| 1513 | [5](http://127.0.0.1:8787/slides.html?course=kin15-15&page=5&mode=full) | 量子尺寸效应 | 以同一势阱模型比较两种宽度，去掉不相干的物性断言。 |
| 1514 | [6](http://127.0.0.1:8787/slides.html?course=kin15-15&page=6&mode=full) | 石墨烯与碳纳米管 | 补画平面蜂窝与卷曲管壁，文字分别对应结构和电子性质。 |
| 1515 | [7](http://127.0.0.1:8787/slides.html?course=kin15-15&page=7&mode=full) | 应用简介 | 区分表面吸附、电子限域和磁性颗粒，突出每例的控制条件。 |
| 1516 | [8](http://127.0.0.1:8787/slides.html?course=kin15-15&page=8&mode=full) | 本节小结 | 用总体积守恒的算例收尾，明确量子物理到原子核的衔接。 |


<a id="chapter-16"></a>

## 第十六章　原子核与粒子物理

### 16-1 原子核的基本性质和规律

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 1517 | [1](http://127.0.0.1:8787/slides.html?course=kin16-1&page=1&mode=full) | 开场探究　经过两个半衰期，母核还剩几成？ | 将设问聚焦母核比例，保留两个半衰期与 25% 的交点。 |
| 1518 | [2](http://127.0.0.1:8787/slides.html?course=kin16-1&page=2&mode=full) | 本节路线 | 控制概述字量，用质量差和指数衰减统领全节。 |
| 1519 | [3](http://127.0.0.1:8787/slides.html?course=kin16-1&page=3&mode=full) | 原子核的组成 | 右栏增加碳的核素符号示意，照应后面的碳测年。 |
| 1520 | [4](http://127.0.0.1:8787/slides.html?course=kin16-1&page=4&mode=full) | 原子核的大小与核力 | 补球形体积和密度计算，删去无单位的跨天体数字。 |
| 1521 | [5](http://127.0.0.1:8787/slides.html?course=kin16-1&page=5&mode=full) | 核力的四个特点 | 四项等高排列，区分相同通道的比较和核力饱和。 |
| 1522 | [6](http://127.0.0.1:8787/slides.html?course=kin16-1&page=6&mode=full) | 结合能与平均结合能 | 放大已有的比结合能趋势图，区分总结合能与比结合能，注明横轴和铁镍区。 |
| 1523 | [7](http://127.0.0.1:8787/slides.html?course=kin16-1&page=7&mode=full) | 放射性衰变 | 等宽列出三种衰变后的核素变化，统计公式独立呈现。 |
| 1524 | [8](http://127.0.0.1:8787/slides.html?course=kin16-1&page=8&mode=full) | 半衰期与平均寿命 | 半衰期曲线标上 1、1/2、1/4、1/8 和时间单位，区分活度与质量数。 |
| 1525 | [9](http://127.0.0.1:8787/slides.html?course=kin16-1&page=9&mode=full) | 裂变与聚变 | 裂变与聚变并列，改用反应前后总静质量对照，避免过度外推。 |
| 1526 | [10](http://127.0.0.1:8787/slides.html?course=kin16-1&page=10&mode=full) | 辐射吸收剂量与防护 | 把吸收剂量与加权剂量分开，单位紧随定义，分清辐射和组织权重。 |
| 1527 | [11](http://127.0.0.1:8787/slides.html?course=kin16-1&page=11&mode=full) | 例　理想量热器的平均吸收剂量 | 左侧给假设与量值，按先求沉积能量再除质量的顺序显示，补入换算过程。 |
| 1528 | [12](http://127.0.0.1:8787/slides.html?course=kin16-1&page=12&mode=full) | 本节小结 | 去除课堂编号式句尾，用 25% 的统计含义收束。 |

### 16-2 粒子的相互作用及粒子的分类

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 1529 | [1](http://127.0.0.1:8787/slides.html?course=kin16-2&page=1&mode=full) | 开场探究　为什么有质量的交换粒子对应一个特征作用距离？ | 保留静能倍增时力程减半的交互，核对纵轴单位 fm。 |
| 1530 | [2](http://127.0.0.1:8787/slides.html?course=kin16-2&page=2&mode=full) | 本节路线 | 用微观和长程相互作用的对照组织目录，避免把所有力都按交换模型处理。 |
| 1531 | [3](http://127.0.0.1:8787/slides.html?course=kin16-2&page=3&mode=full) | 电磁力是怎么传递的 | 左列保留库仑公式，右列补电子散射的一项交换图，标明时间方向与内部线，区分计算图和实测轨迹。 |
| 1532 | [4](http://127.0.0.1:8787/slides.html?course=kin16-2&page=4&mode=full) | 力程从哪来 | 右侧增画两种静能对应的指数因子，纵轴与势本身分开。 |
| 1533 | [5](http://127.0.0.1:8787/slides.html?course=kin16-2&page=5&mode=full) | 四种基本相互作用 | 原比例条与跨数量级的相对强度不符。换为带刻度的对数位置图，并注明只作量级示意。 |
| 1534 | [6](http://127.0.0.1:8787/slides.html?course=kin16-2&page=6&mode=full) | 从电磁统一到电弱统一 | 区分已确立的电弱理论和待检验的统一设想。 |
| 1535 | [7](http://127.0.0.1:8787/slides.html?course=kin16-2&page=7&mode=full) | 粒子的分类 | 三栏等高，明确下层夸克与组合态强子的关系，分清玻色子与费米子。 |
| 1536 | [8](http://127.0.0.1:8787/slides.html?course=kin16-2&page=8&mode=full) | 粒子的观测 | 分开电离、闪烁和径迹的信号，把中性粒子观测改为通过次级粒子说明。 |
| 1537 | [9](http://127.0.0.1:8787/slides.html?course=kin16-2&page=9&mode=full) | 本节小结 | 总结回到静能与力程的关系，去掉“强度差固定”的误读。 |

### 16-3 守恒量、对称性和标准模型

| 总页 | 讲内页 | 主题 | 课堂审阅与处理 |
| ---: | ---: | --- | --- |
| 1538 | [1](http://127.0.0.1:8787/slides.html?course=kin16-3&page=1&mode=full) | 开场探究　守恒量、对称性 | 封面标题将“对称性”拆成两行，改为按术语断行，保留 60°、120° 对照。 |
| 1539 | [2](http://127.0.0.1:8787/slides.html?course=kin16-3&page=2&mode=full) | 本节路线 | 把对称与守恒写作有适用条件的对应，留出实验检验问题。 |
| 1540 | [3](http://127.0.0.1:8787/slides.html?course=kin16-3&page=3&mode=full) | 守恒量 | 用中子衰变逐项核对守恒量，避免将某一反应的规则写成绝对结论。 |
| 1541 | [4](http://127.0.0.1:8787/slides.html?course=kin16-3&page=4&mode=full) | 同位旋 | 质子与中子状态并列，分清单核子和双核子同位旋。 |
| 1542 | [5](http://127.0.0.1:8787/slides.html?course=kin16-3&page=5&mode=full) | 宇称 | 补反演前后的自旋和动量方向图，对应封面角度，标明弱过程可破坏宇称。 |
| 1543 | [6](http://127.0.0.1:8787/slides.html?course=kin16-3&page=6&mode=full) | 连续对称性与守恒量 | 按三种连续对称和对应守恒量顺排，区分宇称这种离散操作。 |
| 1544 | [7](http://127.0.0.1:8787/slides.html?course=kin16-3&page=7&mode=full) | 标准模型 | 增加三代费米子对照表，规范玻色子与希格斯机制另列。 |
| 1545 | [8](http://127.0.0.1:8787/slides.html?course=kin16-3&page=8&mode=full) | 本节小结 | 取消重复的全书收口口号，用封面角分布的两次读数作为最后检验。 |

## 维护与复查

各讲内容调整在 interactive-lecture/src/components/lecture/layouts 下，交互课堂与静态幻灯片共用。保留原始课件的数据顺序，新增元素放在本页现有元素之后，沿用当前显示步骤。修改课件数据或重做插图后，需要重新检查它和原有激光笔、交互题、分步出现时间的对应。

从仓库根目录运行以下命令可生成整学期的离线放映文件。默认文件是 interactive-lecture/slides-export/大学物理-全课程-幻灯片.html。

~~~sh
python3 lecture_factory/export_slides.py --build --collection
~~~

要核对当前页面，先在 interactive-lecture 目录完成站点构建，再运行下列命令。浏览器检查使用 Playwright 的 Chromium，也可通过 CHROMIUM_PATH 指定本机浏览器。构建目录可用 LECTURE_BUILD 指定。

~~~sh
node --test scripts/lecture-presentation.test.mjs
node scripts/verify-lecture-layout.mjs --motion --ink
node scripts/verify-lecture-layout.mjs --projector
node scripts/verify-lecture-layout.mjs --fullscreen
node scripts/verify-lecture-layout.mjs --fullscreen --projector
~~~

本机 8787 端口运行课堂网站时，在 interactive-lecture 中运行 `node scripts/verify-lecture-quiz.mjs` 可复查 1-1 第 30 页的随堂互动。测试使用屏幕坐标点击各选项和「继续课堂」，同时检查全屏、触摸、键盘选择与恢复播放。
