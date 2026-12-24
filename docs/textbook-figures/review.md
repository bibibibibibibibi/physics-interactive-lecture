# 大学物理课本插图复核

[打开本机教材](http://127.0.0.1:8787/learn/textbook.html) · [逐节公式和例题复核](../textbook-science.md) · [重绘图源与编译方法](README.md)

## 如何读这份记录

沿课本顺序复核 135 节的 603 处原有插图，补入 7 处正文已引用或已列题注的缺图。现有 610 处静态插图，引用 610 个图像文件。另逐节列出 135 个开篇探究图和 26 个随文演示。第 12 章三维状态曲面的静态后备图也计入静态插图。

点击小节标题进入课本。点击表内图号可以打开该处的图像文件。课堂上可先遮住图注，让学生辨认坐标、判定方向和数量级，再用表中对应的物理关系自检。对于实验照片和原书测量点，保留观察记录，图示模型只用于解释规律。

| 章 | 小节 | 图位 | 补图 | 改图 | 改图注 | 保留 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| [0　数学基础（预备）](#fig-ch00) | 1 | 0 | 0 | 0 | 0 | 0 |
| [1　质点运动学](#fig-ch01) | 3 | 23 | 0 | 13 | 7 | 3 |
| [2　牛顿运动定律](#fig-ch02) | 5 | 17 | 0 | 8 | 0 | 9 |
| [3　动量守恒定律和能量守恒定律](#fig-ch03) | 10 | 33 | 0 | 10 | 3 | 20 |
| [4　刚体转动和流体运动](#fig-ch04) | 9 | 53 | 0 | 14 | 8 | 31 |
| [5　静电场](#fig-ch05) | 8 | 51 | 0 | 25 | 6 | 20 |
| [6　静电场中的导体与电介质](#fig-ch06) | 7 | 46 | 0 | 23 | 11 | 12 |
| [7　恒定磁场](#fig-ch07) | 9 | 34 | 0 | 21 | 6 | 7 |
| [8　电磁感应 电磁场](#fig-ch08) | 6 | 17 | 0 | 12 | 4 | 1 |
| [9　振动](#fig-ch09) | 8 | 32 | 0 | 11 | 4 | 17 |
| [10　波动](#fig-ch10) | 8 | 42 | 3 | 16 | 2 | 21 |
| [11　光学](#fig-ch11) | 14 | 87 | 2 | 38 | 14 | 33 |
| [12　气体动理论](#fig-ch12) | 10 | 25 | 0 | 14 | 1 | 10 |
| [13　热力学基础](#fig-ch13) | 11 | 33 | 2 | 14 | 2 | 15 |
| [14　相对论](#fig-ch14) | 8 | 21 | 0 | 10 | 2 | 9 |
| [15　量子物理](#fig-ch15) | 15 | 96 | 0 | 47 | 5 | 44 |
| [16　原子核与粒子物理](#fig-ch16) | 3 | 0 | 0 | 0 | 0 | 0 |
| 全书 | 135 | 610 | 7 | 276 | 75 | 252 |

“改图”计更换或修改图像的原有位置，包括重绘和局部修正。“改图注”计图像未动、图注或替代文字更新的位置。“保留”计图像与图注均沿用的位置，相邻正文仍可能有修改。补图和改图合计涉及 283 个不同文件。

## 复核取舍

- 检查方向、标尺、边界、角度起点、守恒关系与图文符号。成对示意图尽可能保持同一观察方向和尺度。示意几何和实验读数分别标明。
- 第 13 章原银样品热容图不宜据图读数，改用德拜晶格热容的计算曲线。横轴改成约化温度，未含金属电子热容。该曲线不能当作银的实测结果。
- 第 15 章的钙谱线沿用课本示例值，三线分裂对应横向观察，见[正常塞曼效应的观察方向](https://www.dmeti.dnepropetrovsk.ua/file/handbook_of_physics.pdf#page=880)。氦氖激光器标出 20.66 和 18.70 eV，参照[宾厄姆顿大学激光物理讲义](https://bingweb.binghamton.edu/~suzuki/ModernPhysics/36_Laser_physics.pdf#page=21)。
- 范围为阅读页图像、图注、随文演示和探究图。未重新标定历史照片和原始仪器记录。外部站点的两个实时实验仅核对入口和教材关系。整段视频、另开的实验程序全功能、幻灯片与作业库未作为课本插图验收。
- 修改前快照保存在项目本机 `.local-backups/textbook-figures-2026-12-21-120556/before-figure-review.zip`，SHA-256 为 `4c4c704ef679a3f569d68fb80f50dec49a693ba0f8fa624b912dd307148a20f1`。在 `interactive-lecture` 目录运行 `node --test scripts/textbook-figures.test.mjs` 可复查图位和资源摘要。每条摘要取图片文件 SHA-256 的前 16 位，文件变更时应先复核图文，再更新对应记录。

## 2026-12-21 验证结果

- 610 幅图中有 579 幅 SVG 和 31 幅位图。此次改图或补图的 283 幅均为 SVG，其中 278 幅有对应的 LaTeX 源码，已重新编译比对。另 5 幅直接修订已有 SVG。
- 在本机 8787 端口用 Chromium 逐节检查 1,280 和 390 像素两种视口，共 270 个页面状态。610 幅图逐一解码，打开大图并核对地址和说明存在。关闭 WebGL 后仍可读到图 12-A。15 个随文仿真均生成画布，未发现页面横向溢出、图像加载失败或未捕获的脚本错误。两种视口检查不等于全部手机实机测试。
- 17 章切片重建，610 处图像引用无缺失。172 个知识点与 218 条关联通过定位检查，131 项项目测试通过。另以独立积分复核德拜热容，以分段解析式复核势垒透射，以理想二极管方程复核电流曲线。第 12 章三幅速率分布图和第 14 章洛伦兹因子图合计核对 1,806 个矢量取样点，最大纵坐标舍入差小于 0.005 个图内单位。

<a id="fig-ch00"></a>

## 第 0 章　数学基础（预备）

### [0-1　矢量代数](http://127.0.0.1:8787/learn/textbook.html?ch=ch00&sec=0.1)

**探究图**　夹角从 0° 到 180° 时，10 N 拉力的有符号投影由正到负，90° 处过零。

<a id="fig-ch01"></a>

## 第 1 章　质点运动学

### [1-1　质点运动的描述](http://127.0.0.1:8787/learn/textbook.html?ch=ch01&sec=1.1)

**探究图**　核对向东 6 m 再折返的三层箭头。折返 6 m 位移为零，折返 8 m 终点在 −2 m。

**抛体运动模拟器**　核对等高抛体的射高、射程、飞行时间及等比例坐标。把射高、射程和时间移至图内固定位置，短射程与竖直上抛时数字不再越界。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 1-1](../../interactive-lecture/public/learn/assets/images/ch01/fig1-1-position-vector.svg) | 改图注 | 斜投影的三根基箭头从原点发出，虚线平行对应坐标轴。 <!-- figure 1.1@1 36c5121b8af5a071 --> |
| [图 1-2](../../interactive-lecture/public/learn/assets/images/ch01/fig1-2-space-trajectory.svg) | 改图 | 统一两幅图的空间投影，重画位矢、坐标标尺及其端点所在的曲线。 <!-- figure 1.1@2 4cc85ad253f31e84 --> |
| [图 1-3(a)](../../interactive-lecture/public/learn/assets/images/ch01/fig1-3a-arc-chord.svg) | 改图 | 重绘同一路段弧长与位移的弦，位移箭头由初位置指向末位置。 <!-- figure 1.1@3 415015cbf8f5235e --> |
| [图 1-3(b)](../../interactive-lecture/public/learn/assets/images/ch01/fig1-3b-components.svg) | 改图 | 与上幅共用同一对坐标，重绘位移的直角三角形。 <!-- figure 1.1@4 56cc8ab571b1590b --> |
| [图 1-4](../../interactive-lecture/public/learn/assets/images/ch01/fig1-4-average-velocity.svg) | 改图注 | 两位矢共尾，红色有向弦除以正时间间隔给平均速度。 <!-- figure 1.1@5 2e4872efe56f5916 --> |
| [图 1-5](../../interactive-lecture/public/learn/assets/images/ch01/fig1-5-velocity-components.svg) | 改图注 | 两个直角分速度合成红色斜向速度，标量分量带正负号。 <!-- figure 1.1@6 ab76271158fd0057 --> |
| [例题插图 7](../../interactive-lecture/public/learn/assets/images/ch01/fig1-6-parametric-trajectory.svg) | 保留 | 五点逐一满足 x=t+2、y=t²/4+2。若只取非负时刻，保留顶点及右支。 <!-- figure 1.1@7 57ae7b170ac8abf7 --> |
| [例题插图 8](../../interactive-lecture/public/learn/assets/images/ch01/fig1-7-rigid-rod.svg) | 改图 | 按 60° 重画杆与竖直轴的夹角，负水平速度箭头沿轨道向左。 <!-- figure 1.1@8 f9c765e961c20909 --> |
| [图 1-8](../../interactive-lecture/public/learn/assets/images/ch01/fig1-8-velocity-change.svg) | 改图 | 用解析抛物线的两条切线重画两速度，右图作矢量减法。 <!-- figure 1.1@9 3b2b8d1c2542eb57 --> |
| [例题插图 10](../../interactive-lecture/public/learn/assets/images/ch01/fig1-10-parabolic-flight.svg) | 改图 | 用抛物线导数作三处速度，水平分量相等，下降段竖直分量为负。 <!-- figure 1.1@10 83ecf55b8e650948 --> |
| [插图 11](../../interactive-lecture/public/learn/assets/images/ch01/galileo-sustermans-bhc2700.jpg) | 保留 | 原馆藏画作为人物小传插图，保留画面及署名，不承担测量功能。 <!-- figure 1.1@11 91ca2607a99ea823 --> |

### [1-2　圆周运动](http://127.0.0.1:8787/learn/textbook.html?ch=ch01&sec=1.2)

**探究图**　半径 20 m 的法向加速度图为开口向上的抛物线，速率从 5 到 10 m/s 时增至四倍。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 1-12](../../interactive-lecture/public/learn/assets/images/ch01/fig1-12-planar-polar.svg) | 改图 | 重画极径和正向量角弧，极径从固定原点指向曲线上的 A。 <!-- figure 1.2@1 cb3aacb2b34a49bf --> |
| [图 1-13](../../interactive-lecture/public/learn/assets/images/ch01/fig1-13-arc-length.svg) | 改图 | 重画 A、B 同半径的位置和两个角标，避免把初角读作转角。 <!-- figure 1.2@2 bd427b239d287ecc --> |
| [图 1-14](../../interactive-lecture/public/learn/assets/images/ch01/fig1-14-tangent.svg) | 改图 | 将速度与单位切向矢量共线画出，标明与半径垂直。 <!-- figure 1.2@3 1ce22f93375044ce --> |
| [图 1-15(a)](../../interactive-lecture/public/learn/assets/images/ch01/fig1-15a-tangent-turn.svg) | 改图注 | A、B 处切线各与对应半径垂直，二者转角相同。 <!-- figure 1.2@4 c7a18127d24cf2ca --> |
| [图 1-15(b)](../../interactive-lecture/public/learn/assets/images/ch01/fig1-15b-unit-chord.svg) | 改图 | 将上图的一对单位切向量同时顺时针旋转直角，保留 48° 夹角，红色弦从第一末端指向第二末端。 <!-- figure 1.2@5 2cb810b641eb9d8d --> |
| [图 1-16](../../interactive-lecture/public/learn/assets/images/ch01/fig1-16-natural-basis.svg) | 改图注 | 右角标在圆周点处，向内法线经过圆心。 <!-- figure 1.2@6 7b022b0caae3fed2 --> |
| [图 1-17](../../interactive-lecture/public/learn/assets/images/ch01/fig1-17-slowing-turn.svg) | 改图 | 沿速度的分量为 −6 m/s²，指向圆心的分量为 8 m/s²，故合加速度与速度成约 127° 的钝角。 <!-- figure 1.2@7 c966145e0e867f44 --> |

### [1-3　相对运动](http://127.0.0.1:8787/learn/textbook.html?ch=ch01&sec=1.3)

**探究图**　甲车对乙车速度随乙车速度线性下降，乙车速度 12 m/s 时过零。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 1-19](../../interactive-lecture/public/learn/assets/images/ch01/fig1-19-two-events.svg) | 改图 | 重绘同一辆车在两个时刻的位置。地面系匀速运动的位移大小等于车速乘时间间隔。 <!-- figure 1.3@1 726285c75677395b --> |
| [图 1-20(a)](../../interactive-lecture/public/learn/assets/images/ch01/fig1-20a-cart-frame.svg) | 改图注 | 车系初始水平分速度为零，升降共线。 <!-- figure 1.3@2 d2c666147dd70702 --> |
| [图 1-20(b)](../../interactive-lecture/public/learn/assets/images/ch01/fig1-20b-ground-frame.svg) | 改图注 | 地面系横向等时位移相同，最高点竖直速度为零。 <!-- figure 1.3@3 343ecc80b4a6b46e --> |
| [图 1-21](../../interactive-lecture/public/learn/assets/images/ch01/fig1-21-moving-frame.svg) | 改图 | 重新作出两时刻共同坐标和矢量三角形，分开车系原位置标记与质点末位置。 <!-- figure 1.3@4 654592ac3a5e7c58 --> |
| [图 1-22](../../interactive-lecture/public/learn/assets/images/ch01/fig1-22-velocity-sum.svg) | 保留 | 地面速度是车速和相对车速首尾相接的合矢量，方向与前式一致。 <!-- figure 1.3@5 9ff24a03bd8d79c7 --> |

<a id="fig-ch02"></a>

## 第 2 章　牛顿运动定律

### [2-1　牛顿运动定律](http://127.0.0.1:8787/learn/textbook.html?ch=ch02&sec=2.1)

**探究图**　6 N 相互作用力下加速度大小与质量成反比，质量轴从正值起。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 2-1](../../interactive-lecture/public/learn/assets/images/ch02/fig2-1-curvature-frame.svg) | 改图 | 以抛物线的解析切线与曲率中心重画两分量及其矢量和。 <!-- figure 2.1@1 05ed68633cfcb80c --> |
| [图 2-2](../../interactive-lecture/public/learn/assets/images/ch02/fig2-2-galilean-origins.svg) | 改图 | 重新标出原点间矢量及两组平行轴，避免把原点位移误作相对速度。 <!-- figure 2.1@2 c09f7d943241f243 --> |

### [2-2　物理量的单位和量纲](http://127.0.0.1:8787/learn/textbook.html?ch=ch02&sec=2.2)

**探究图**　小角度单摆周期随摆长按平方根增长，摆长增至四倍时周期加倍。

### [2-3　几种常见的力](http://127.0.0.1:8787/learn/textbook.html?ch=ch02&sec=2.3)

**探究图**　静摩擦分量与推力等大反向，端点只到 ±8 N 的静摩擦极限。

**力与运动模拟器：斜面上的滑块**　核对下滑为正、静摩擦上限及滑块从斜面中点出发的速度图。将力图与运动图分开，同一比例画重力、支持力、摩擦力和拉力，避免同向箭头互相遮盖。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [例题插图 1](../../interactive-lecture/public/learn/assets/images/ch02/fig2-3-rope-tension.svg) | 保留 | 左右两段在同一截面所受张力相反。绳元两端张力不等，正文改指含原点的分图。 <!-- figure 2.3@1 054774df529d9f04 --> |
| [例题插图 2](../../interactive-lecture/public/learn/assets/images/ch02/fig2-4a-contact-angle.svg) | 改图 | 明确 A 为紧端，重绘绳与圆柱的切点和包角，修正摩擦方向的文字依据。 <!-- figure 2.3@2 84599d1049bf546d --> |
| [例题插图 3](../../interactive-lecture/public/learn/assets/images/ch02/fig2-4b-capstan-element.svg) | 保留 | 将局部弧转到右侧，沿增张力方向取正切向，向外的支持力平衡两张力的径向分量。 <!-- figure 2.3@3 70fcdbea832c0bc8 --> |
| [例题插图 4](../../interactive-lecture/public/learn/assets/images/ch02/fig2-4c-wrapped-rope.svg) | 保留 | 补分图标记，区分装置示意与按整圈假设计算的包角。 <!-- figure 2.3@4 cc43f5f1b516f3fe --> |

### [2-4　牛顿运动定律的应用举例](http://127.0.0.1:8787/learn/textbook.html?ch=ch02&sec=2.4)

**探究图**　取右侧向下为正，右侧质量等于 2 kg 时平衡，两侧增减质量导致分量变号。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [例题插图 1](../../interactive-lecture/public/learn/assets/images/ch02/fig2-5a-atwood.svg) | 保留 | 理想定滑轮两边张力等大。重物一侧合力向下，轻物一侧合力向上。 <!-- figure 2.4@1 22799295963eaf41 --> |
| [例题插图 2](../../interactive-lecture/public/learn/assets/images/ch02/fig2-5b-lift.svg) | 保留 | 新增图注，分开电梯对地加速度与两重物相对电梯的加速度。 <!-- figure 2.4@2 c2f4ad5092144093 --> |
| [例题插图 3](../../interactive-lecture/public/learn/assets/images/ch02/fig2-6-vertical-swing.svg) | 改图 | 重绘向右的初速度及沿圆弧到达的 A 点。拉力沿绳指向 O，速度垂直绳。 <!-- figure 2.4@3 ca7ded493ac50866 --> |
| [例题插图 4](../../interactive-lecture/public/learn/assets/images/ch02/fig2-7-conical-pendulum.svg) | 保留 | 张力竖直分量与重力平衡，水平分量指向转轴，飞球装置中半径随角度改变。 <!-- figure 2.4@4 518cedb6fa7d0c2d --> |
| [例题插图 5](../../interactive-lecture/public/learn/assets/images/ch02/fig2-8-linear-drag.svg) | 改图 | 按线性阻力解析轨迹重绘。速度沿瞬时切线，阻力与其反平行，重力竖直向下。 <!-- figure 2.4@5 b03a16655ba8fb30 --> |
| [例题插图 6](../../interactive-lecture/public/learn/assets/images/ch02/fig2-9a-settling-sphere.svg) | 保留 | 下沉速度与重力同向。浮力及阻力均向上，阻力只在球相对液体运动时出现。 <!-- figure 2.4@6 b02bca87635b5186 --> |
| [例题插图 7](../../interactive-lecture/public/learn/assets/images/ch02/fig2-9bc-stokes-speed.svg) | 保留 | 趋稳图从零增到极限值，重浮力抵消时从给定初值作指数衰减。 <!-- figure 2.4@7 e20c029bd3ab4a55 --> |

### [2-5　非惯性系 惯性力](http://127.0.0.1:8787/learn/textbook.html?ch=ch02&sec=2.5)

**探究图**　约定吊线向左偏为正，车厢向右加速 9.8 m/s² 时静止偏角为 45°。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 2-10](../../interactive-lecture/public/learn/assets/images/ch02/fig2-10-accelerating-train.svg) | 改图 | 以原位置虚线和实心球分辨两个时刻，两参考系相对加速度箭头等长反向。 <!-- figure 2.5@1 107dccfa97e6475c --> |
| [例题插图 2](../../interactive-lecture/public/learn/assets/images/ch02/fig2-11-accelerated-wedge.svg) | 改图 | 校正滑块底面与斜面之间的空隙。斜面向左加速，斜面系惯性力指向右。 <!-- figure 2.5@2 e11ffd460868c91b --> |
| [例题插图 3](../../interactive-lecture/public/learn/assets/images/ch02/fig2-12-accelerating-pendulum.svg) | 保留 | 匀加速车厢的摆偏向后方，杆力沿杆，重力竖直向下，惯性力水平向后。 <!-- figure 2.5@3 72e120eae3d6937f --> |
| [图 2-13](../../interactive-lecture/public/learn/assets/images/ch02/fig2-13-rotating-frame.svg) | 改图 | 重画地面和随转系两幅俯视图。只有随转系列平衡方程才画向外的惯性力。 <!-- figure 2.5@4 393a15ad9e00636d --> |

<a id="fig-ch03"></a>

## 第 3 章　动量守恒定律和能量守恒定律

### [3-1　质点和质点系的动量定理](http://127.0.0.1:8787/learn/textbook.html?ch=ch03&sec=3.1)

**探究图**　冲量与末速度成线性关系。末速度 10 m/s 时动量不变，冲量为零。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 3-1](../../interactive-lecture/public/learn/assets/images/ch03/fig3-1-internal-forces.svg) | 保留 | 两内力共线、等大反向。蓝色外力来自所选系统之外。 <!-- figure 3.1@1 ad5620434323db32 --> |
| [图 3-2](../../interactive-lecture/public/learn/assets/images/ch03/fig3-2-inertial-boost.svg) | 改图 | 重绘两系四个速度，车厢系两箭头同时缩短相同长度，速度增量不变。 <!-- figure 3.1@2 e3786179a1b95031 --> |
| [例题插图 3](../../interactive-lecture/public/learn/assets/images/ch03/fig3-3-wall-impulse.svg) | 保留 | 入射与反射速度大小相等，与法线夹角相等，变化量仅有法向分量。 <!-- figure 3.1@3 e9c3b4a58ffd48c5 --> |
| [例题插图 4](../../interactive-lecture/public/learn/assets/images/ch03/fig3-4-falling-chain.svg) | 保留 | 原点在桌面，向下为正，运动段的质量随下垂长度 y 增至 λy。 <!-- figure 3.1@4 39c97cdd96e49323 --> |

### [3-2　动量守恒定律](http://127.0.0.1:8787/learn/textbook.html?ch=ch03&sec=3.2)

**探究图**　入射角从竖直方向量，取水平正弦投影，30° 时共同速度为 1 m/s。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [例题插图 1](../../interactive-lecture/public/learn/assets/images/ch03/fig3-5-recoil.svg) | 保留 | 两正交动量与反冲动量相加为零。角从负竖直方向量起。 <!-- figure 3.2@1 417a075638691154 --> |
| [例题插图 2](../../interactive-lecture/public/learn/assets/images/ch03/fig3-6-separation.svg) | 改图 | 以同一标度重画分离前和分离后两舱的速度。速度变化量之比与舱质量之比互为倒数。 <!-- figure 3.2@2 a80cf122817256ad --> |

### [3-3　系统内质量移动问题](http://127.0.0.1:8787/learn/textbook.html?ch=ch03&sec=3.3)

**探究图**　人向前走，船相对岸反向移动。斜率 −0.4 来自人占总质量的比例。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 3-7](../../interactive-lecture/public/learn/assets/images/ch03/fig3-7-variable-mass-system.svg) | 保留 | 喷出质量与剩余质量之和等于初值。向左的 u 特指相对箭体的喷气速率。 <!-- figure 3.3@1 e40ab46cc94dec6e --> |
| [例题插图 2](../../interactive-lecture/public/learn/assets/images/ch03/fig3-8-lifting-chain.svg) | 保留 | 向上运动的链段随高度增长，需要同时克服重力和改变新加入链环的动量。 <!-- figure 3.3@2 3b90137b28b82024 --> |

### [3-4　动能定理](http://127.0.0.1:8787/learn/textbook.html?ch=ch03&sec=3.4)

**探究图**　动能曲线在 x = 3 m 取最大值 13 J，此处合力由正转负。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 3-9](../../interactive-lecture/public/learn/assets/images/ch03/fig3-9-work-tangent.svg) | 保留 | 位移沿运动方向的切线，θ 从该切线量到力的方向。 <!-- figure 3.4@1 0bc43a9c7edeb025 --> |
| [图 3-10(a)](../../interactive-lecture/public/learn/assets/images/ch03/fig3-10a-path-partition.svg) | 改图 | 重画四段位移弦及各段取样的力，箭头沿路径从 A 指向 B。 <!-- figure 3.4@2 53af4e4acdee1ac4 --> |
| [图 3-10(b)](../../interactive-lecture/public/learn/assets/images/ch03/fig3-10b-signed-work.svg) | 改图 | 重绘跨过横轴的切向力曲线，区分正、负功与路程微元。 <!-- figure 3.4@3 d7858da300ca964b --> |
| [图 3-11](../../interactive-lecture/public/learn/assets/images/ch03/fig3-11-resultant-tangent.svg) | 改图 | 按抛物线解析切线画首末速度，在最低点画位移元及具有向上法向分量的合力。 <!-- figure 3.4@4 7d0a54e0efe5aa2c --> |
| [例题插图 5](../../interactive-lecture/public/learn/assets/images/ch03/fig3-12-pendulum-work.svg) | 保留 | 摆角从 30° 降到 10°，位移沿弧向左下，拉力始终与位移垂直。 <!-- figure 3.4@5 46e7887e8bf65195 --> |

### [3-5　保守力与非保守力 势能](http://127.0.0.1:8787/learn/textbook.html?ch=ch03&sec=3.5)

**探究图**　已将厘米换成米，两侧相反形变量对应相同势能，20 cm 时为 2 J。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 3-13](../../interactive-lecture/public/learn/assets/images/ch03/fig3-13-gravitational-work.svg) | 保留 | 径向单位矢量向外，引力反向，径向位移应取有符号投影。 <!-- figure 3.5@1 5aa7a9186c1664d0 --> |
| [图 3-14](../../interactive-lecture/public/learn/assets/images/ch03/fig3-14-spring-extension.svg) | 保留 | 弹簧原长对应 x 为零，拉伸后弹力与伸长方向相反。 <!-- figure 3.5@2 4af5e4292b0f4612 --> |
| [图 3-15](../../interactive-lecture/public/learn/assets/images/ch03/fig3-15-spring-work.svg) | 改图 | 重画弹力分量对伸长量图，补出原有文字所说的梯形阴影与负号。 <!-- figure 3.5@3 39c8a8afab9b12ea --> |
| [图 3-16(a)](../../interactive-lecture/public/learn/assets/images/ch03/fig3-16a-two-paths.svg) | 保留 | 同从 A 到 B，经过 C、D 的两条路径有相同的首末位置。 <!-- figure 3.5@4 18e42f99e47ac870 --> |
| [图 3-16(b)](../../interactive-lecture/public/learn/assets/images/ch03/fig3-16b-closed-path.svg) | 保留 | 将经 D 的路径反向后形成闭合回路，保守力前后两段的功相消。 <!-- figure 3.5@5 5281bae9b7357c06 --> |
| [图 3-17](../../interactive-lecture/public/learn/assets/images/ch03/fig3-17-gravity-potential.svg) | 改图 | 按匀强重力场重画直线，斜率三角形展示势能差与高度差的关系。 <!-- figure 3.5@6 90d57ab45bc3132c --> |
| [图 3-18](../../interactive-lecture/public/learn/assets/images/ch03/fig3-18-spring-potential.svg) | 改图 | 纠正原图 A、B 左右颠倒，切线斜率与弹力反号，原点是稳定平衡点。 <!-- figure 3.5@7 5368cd2aa6240bde --> |
| [图 3-19](../../interactive-lecture/public/learn/assets/images/ch03/fig3-19-inverse-radius.svg) | 改图 | 按负反比关系重画正半径范围内的引力势能，标出从负值趋零的极限。 <!-- figure 3.5@8 2644ab6a517d1691 --> |

### [3-6　功能原理 机械能守恒定律](http://127.0.0.1:8787/learn/textbook.html?ch=ch03&sec=3.6)

**探究图**　固定落差，倾角增大使摩擦损失减小。取值下限 15° 大于滑动模型临界角。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [例题插图 1](../../interactive-lecture/public/learn/assets/images/ch03/fig3-20-sled-path.svg) | 保留 | 沿斜面的路程与水平路程分开标出，下降高度等于前者乘斜面倾角的正弦。 <!-- figure 3.6@1 47bb4bc44acc8b2b --> |
| [例题插图 2](../../interactive-lecture/public/learn/assets/images/ch03/fig3-21-spring-hoop.svg) | 保留 | 弹簧由最高点连到 A，弦长等于半径；到最低点 B 时长度为直径。 <!-- figure 3.6@2 d8f3da4076aa9487 --> |

### [3-7　完全弹性碰撞 完全非弹性碰撞](http://127.0.0.1:8787/learn/textbook.html?ch=ch03&sec=3.7)

**探究图**　靶球接收动能百分比在质量比为 1 时达到 100%，互为倒数的两点等高。

**碰撞实验室**　按滑块边缘相接时刻判碰，修正穿透与单独卡边。共速后保持接触，追不上时不显示假想碰后结果。用有符号动量条区分正负，检查两种碰撞的能量差。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [例题插图 1](../../interactive-lecture/public/learn/assets/images/ch03/fig3-22-dust-accretion.svg) | 保留 | 圆柱正面截面积 S 与速度垂直，尘埃相对于题设惯性系静止。 <!-- figure 3.7@1 5fd407ea2c8ef420 --> |
| [例题插图 2](../../interactive-lecture/public/learn/assets/images/ch03/stardust-wild2-pia03183.jpg) | 改图注 | 明确标为采样任务示意，区别真实外形与题中用于迎尘体积计算的圆柱模型。 <!-- figure 3.7@2 0842f11c9c2366e5 --> |
| [例题插图 3](../../interactive-lecture/public/learn/assets/images/ch03/fig3-23-head-on.svg) | 保留 | 两球初速度同向，后球更快，满足发生追及碰撞的条件。 <!-- figure 3.7@3 4ccca54a075591f5 --> |

### [3-8　能量守恒定律](http://127.0.0.1:8787/learn/textbook.html?ch=ch03&sec=3.8)

**探究图**　功轴采用千焦，斜率对应每 2.1 kJ 升温 1 K。

### [3-9　质心 质心运动定理](http://127.0.0.1:8787/learn/textbook.html?ch=ch03&sec=3.9)

**探究图**　爆开不改变系统质心的抛物运动。高度由 80 m 减到 60.4 m，初始竖直速度为零。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 3-24](../../interactive-lecture/public/learn/assets/images/ch03/pages_100_150_5b47d97cbb768cd2c37020146ab994a018141a268a6bc591468eba6a4a5f09f3-trace.svg) | 改图注 | 保留各姿态，强调抛物线描述质心而非任一肢体。 <!-- figure 3.9@1 1f0289edc36dea42 --> |
| [图 3-25](../../interactive-lecture/public/learn/assets/images/ch03/fig3-25-centre-of-mass.svg) | 改图 | 用质量比 1∶2∶1 的三质点实例重画，C 位于第一、第三质点的中点与第二质点之间的正中。 <!-- figure 3.9@2 b81ac4d9897cac3b --> |
| [例题插图 3](../../interactive-lecture/public/learn/assets/images/ch03/fig3-26-water-molecule.svg) | 保留 | 两个氢原子关于横轴对称，纵坐标在质心公式中抵消。 <!-- figure 3.9@3 36c51b72e1a7372f --> |
| [例题插图 4](../../interactive-lecture/public/learn/assets/images/ch03/fig3-27-hemisphere.svg) | 保留 | 半球薄壳的纬圈半径取 R sinθ，竖直坐标取 R cosθ，质心在轴上半径一半处。 <!-- figure 3.9@4 40b18c1ea82a9112 --> |

### [3-10　对称性与守恒律](http://127.0.0.1:8787/learn/textbook.html?ch=ch03&sec=3.10)

**探究图**　横向分力的斜率为 −3 N/m，沿槽的分力为零，动量守恒只取沿槽方向。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 3-30](../../interactive-lecture/public/learn/assets/images/ch03/fig3-30-symmetry-source.png) | 改图注 | 雪晶、蝴蝶和建筑实例用于区分旋转与镜面对称。 <!-- figure 3.10@1 d15245c372011615 --> |
| [图 3-31](../../interactive-lecture/public/learn/assets/images/ch03/fig3-31-pendulum-period.svg) | 保留 | 半周期后摆到另一侧，一个完整周期后位置与速度均恢复。 <!-- figure 3.10@2 547193ddbfebacc1 --> |
| [图 3-32](../../interactive-lecture/public/learn/assets/images/ch03/fig3-32-common-translation.svg) | 保留 | 两质点同时平移相同位移，连接矢量保持不变。 <!-- figure 3.10@3 33eea6b2e28848af --> |

<a id="fig-ch04"></a>

## 第 4 章　刚体转动和流体运动

### [4-1　刚体的定轴转动](http://127.0.0.1:8787/learn/textbook.html?ch=ch04&sec=4.1)

**探究图**　同一角速度下速率随轴距线性上升，图线斜率为 4 rad/s。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 4-1](../../interactive-lecture/public/learn/assets/images/ch04/fig4-1-rigid-motion.svg) | 保留 | 平动保留两点连线的取向，转动时取向改变，图中用同一标记箭头便于对比。 <!-- figure 4.1@1 125ba582be1b1456 --> |
| [图 4-2](../../interactive-lecture/public/learn/assets/images/ch04/fig4-2-rolling.svg) | 改图注 | 核对摆线的参数取样。两尖点相距一个轮周长，半圈时标记点升至轮顶。 <!-- figure 4.1@2 975ad27b5b964541 --> |
| [图 4-3(a)](../../interactive-lecture/public/learn/assets/images/ch04/fig4-3a-axis-plane.svg) | 改图 | 微调角标，区分空间中的角度和投影角。P 在过 O 且垂直 z 轴的平面内绕轴运动。 <!-- figure 4.1@3 1342beceb07f8c6f --> |
| [图 4-3(b)](../../interactive-lecture/public/learn/assets/images/ch04/fig4-3b-angular-coordinate.svg) | 改图 | 按同一方位重绘俯视图，以正 x 方向为起点逆时针量角。 <!-- figure 4.1@4 b4e9edf0bbc08447 --> |
| [图 4-4](../../interactive-lecture/public/learn/assets/images/ch04/fig4-4-angular-increment.svg) | 保留 | 两条位矢等长，从较早位置量到较晚位置的角位移为正。 <!-- figure 4.1@5 67f6b9f3b690e3ec --> |
| [图 4-5(a)](../../interactive-lecture/public/learn/assets/images/ch04/fig4-5a-positive-rotation.svg) | 保留 | 按从 z 轴正端俯视的约定，逆时针运动的角速度分量为正。 <!-- figure 4.1@6 436c97ea2ff65597 --> |
| [图 4-5(b)](../../interactive-lecture/public/learn/assets/images/ch04/fig4-5b-negative-rotation.svg) | 保留 | 从同一观察端看，顺时针运动的角速度分量为负。 <!-- figure 4.1@7 a66c5c83eabee34b --> |
| [图 4-6](../../interactive-lecture/public/learn/assets/images/ch04/fig4-6-right-hand-rotation.svg) | 保留 | 右手拇指沿轴向上时，其余四指弯向在俯视图中为逆时针。 <!-- figure 4.1@8 b4efcd032e08266b --> |
| [图 4-7(a)](../../interactive-lecture/public/learn/assets/images/ch04/fig4-7a-positive-spinup.svg) | 保留 | 角速度均沿正轴且增大，取同一标度比较，角加速度为正。 <!-- figure 4.1@9 5772055e0622fa0c --> |
| [图 4-7(b)](../../interactive-lecture/public/learn/assets/images/ch04/fig4-7b-positive-spindown.svg) | 保留 | 正向角速度减小，负的是角加速度，转向仍为逆时针。 <!-- figure 4.1@10 e8529f2dca5a683e --> |
| [图 4-8](../../interactive-lecture/public/learn/assets/images/ch04/fig4-8-tangential-speed.svg) | 保留 | 图中角速度取正，最右端速度沿切线向上，垂直于半径。 <!-- figure 4.1@11 0275834455e67837 --> |

### [4-2　力矩 转动定律 转动惯量](http://127.0.0.1:8787/learn/textbook.html?ch=ch04&sec=4.2)

**探究图**　恒定力矩、两点质量的角加速度随轴距按负二次方变化，避开零半径奇点。

**转动实验室**　把俯视正转改为逆时针，按恒角加速度解析式更新角度，扩充角速度和角动量量程。守恒时区分轴距不变与正在收拢，改变质量重新开始实验。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 4-9](../../interactive-lecture/public/learn/assets/images/ch04/fig4-9-torque-arm.svg) | 改图注 | 力臂从 O 垂直到力的作用线。图中力有顺时针转动趋势。 <!-- figure 4.2@1 961bb77d41435b6f --> |
| [图 4-10](../../interactive-lecture/public/learn/assets/images/ch04/fig4-10-signed-torque.svg) | 保留 | 同在圆盘右缘施加切向力，向上为正轴矩，向下为负轴矩。 <!-- figure 4.2@2 7479f64d10a799d3 --> |
| [图 4-11](../../interactive-lecture/public/learn/assets/images/ch04/fig4-11-torque-direction.svg) | 保留 | 向右的位置矢量与向上的力作叉乘，结果垂直纸面向外。 <!-- figure 4.2@3 ebc3e6460e902f69 --> |
| [图 4-12](../../interactive-lecture/public/learn/assets/images/ch04/fig4-12-external-torques.svg) | 改图注 | F₁ 的力矩为负，F₂ 与 F₃ 的力矩为正，应求代数和。 <!-- figure 4.2@4 5251b1ab13d6e03a --> |
| [图 4-13](../../interactive-lecture/public/learn/assets/images/ch04/fig4-13-internal-torques.svg) | 改图 | 移开与作用线重叠的质点编号。共线内力共用同一力臂，力矩相消。 <!-- figure 4.2@5 2ceeb387fbb029da --> |
| [图 4-15](../../interactive-lecture/public/learn/assets/images/ch04/fig4-15-axial-inertia.svg) | 保留 | 俯视图中正向角加速度对应逆时针切向加速度，方向与轴距垂直。 <!-- figure 4.2@6 cc888070f4af19c0 --> |
| [图 4-16](../../interactive-lecture/public/learn/assets/images/ch04/fig4-16-parallel-axes.svg) | 保留 | 两轴平行，轴间距 d 与质量元到两根轴的距离分别标出。 <!-- figure 4.2@7 0e89a569ecaf4a1d --> |
| [例题插图 8](../../interactive-lecture/public/learn/assets/images/ch04/fig4-17-rod-element.svg) | 保留 | 均匀棒的微元到中心轴距离为 r，积分应覆盖中心两侧。 <!-- figure 4.2@8 8d6b098bf0d65bf5 --> |
| [例题插图 9](../../interactive-lecture/public/learn/assets/images/ch04/fig4-18-massive-pulley.svg) | 改图注 | 滑轮两侧张力不同，绳对轮的作用力分别沿水平和竖直切线，作用与反作用分开画。 <!-- figure 4.2@9 30ed582efd7319b0 --> |
| [例题插图 10](../../interactive-lecture/public/learn/assets/images/ch04/fig4-19-pivot-rod.svg) | 保留 | 匀质杆的重力作用于中点，摆角从竖直方向量起。 <!-- figure 4.2@10 724b8677cffcd857 --> |

### [4-3　角动量 角动量守恒定律](http://127.0.0.1:8787/learn/textbook.html?ch=ch04&sec=4.3)

**探究图**　角动量固定时配重内移使转速增大。转台自有惯量使零轴距处仍为有限值。

**3D交互实验：花滑旋转与角动量守恒**　核对花滑和转台模型、说明及自由转动的数值变化。两块等效质量内移使惯量减小，角动量保持不变，角速率与转动动能增大。角速度是光电门一周平均读数。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 4-20](../../interactive-lecture/public/learn/assets/images/ch04/fig4-20-angular-momentum.svg) | 改图注 | 图取动量垂直于位置矢量的特例，叉乘沿纸外。 <!-- figure 4.3@1 9bb128749fe37507 --> |
| [例题插图 2](../../interactive-lecture/public/learn/assets/images/ch04/fig4-21a-bead-path.svg) | 保留 | 球从右端下滑，位置角由水平向右的半径顺时针量起。 <!-- figure 4.3@2 8c30f8a756f444f8 --> |
| [例题插图 3](../../interactive-lecture/public/learn/assets/images/ch04/fig4-21b-bead-forces.svg) | 保留 | B 点速度处于左下方且与 OB 垂直，圆环约束力在该段指向圆心。 <!-- figure 4.3@3 8816cfe2ba341961 --> |
| [图 4-23](../../interactive-lecture/public/learn/assets/images/ch04/fig4-23-axial-angular-momentum.svg) | 保留 | 轴距不是任意参考点至质点的距离。各微元的角动量只取轴向分量。 <!-- figure 4.3@4 5494a48f77996dd1 --> |
| [图 4-24](../../interactive-lecture/public/learn/assets/images/ch04/pages_100_150_db4ca60224bf59677d76464a0ab0a4812b402068ad96b9f27aca78d0bb2afc08-trace.svg) | 改图注 | 图中哑铃收在胸前，修正正文动作。总角动量相同，配重轴距减小后转速增加。 <!-- figure 4.3@5 3fee75653e34215c --> |
| [图 4-25](../../interactive-lecture/public/learn/assets/images/ch04/fig4-25-isotropy.svg) | 改图注 | A 以 B 为中心发生虚转动时距离不变，中心力与弧的切线垂直。 <!-- figure 4.3@6 acc05beb2e65e9a2 --> |
| [例题插图 7](../../interactive-lecture/public/learn/assets/images/ch04/fig4-26-bug-rod.svg) | 保留 | 落点距轴为杆长四分之一，初速度竖直向下，对中心的角动量沿纸内。 <!-- figure 4.3@7 4ab4cb280e04d125 --> |
| [例题插图 8](../../interactive-lecture/public/learn/assets/images/ch04/fig4-27-seesaw.svg) | 保留 | 支点在杆中央，左右力臂相等，h 从板面量到下落初始位置。 <!-- figure 4.3@8 e97a748f3066440d --> |

### [4-4　力矩做功 刚体绕定轴转动的动能定理](http://127.0.0.1:8787/learn/textbook.html?ch=ch04&sec=4.4)

**探究图**　力矩 2 N·m 时瞬时功率对转速的斜率为 2，启动时为零。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 4-28](../../interactive-lecture/public/learn/assets/images/ch04/fig4-28-torque-work.svg) | 改图 | 将作用半径改为正文符号 r。顺时针转动趋势与角位移同向，元功为正。 <!-- figure 4.4@1 1d2b2d16ed84909e --> |

### [4-5　刚体的平面平行运动](http://127.0.0.1:8787/learn/textbook.html?ch=ch04&sec=4.5)

**探究图**　从接地点向轮顶量角，轮缘速率由零增至 6 m/s，侧面中点为 3√2 m/s。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [例题插图 1](../../interactive-lecture/public/learn/assets/images/ch04/fig4-30-unwinding-disc.svg) | 保留 | 悬绳沿左侧切线向上，重力通过圆心，正方向竖直向下。 <!-- figure 4.5@1 f3e0e8aa31a7bc91 --> |
| [例题插图 2](../../interactive-lecture/public/learn/assets/images/ch04/fig4-31-rolling-incline.svg) | 保留 | 半径垂直斜面，质心速度平行斜面。h 对应质心下降的竖直高度。 <!-- figure 4.5@2 ed13f6977ad1394c --> |
| [例题插图 3](../../interactive-lecture/public/learn/assets/images/ch04/fig4-32a-cylinder-force.svg) | 改图 | 明确静摩擦力向左仅为列式约定。r 达半径一半时静摩擦为零，更高则改向。 <!-- figure 4.5@3 ebcbedf6f859fa28 --> |
| [例题插图 4](../../interactive-lecture/public/learn/assets/images/ch04/fig4-32b-pulled-board.svg) | 保留 | 木板向右、圆柱逆时针的图示瞬间，接触点对地速度等于木板速度。 <!-- figure 4.5@4 f5c7e22fb3b03ae9 --> |
| [例题插图 5](../../interactive-lecture/public/learn/assets/images/ch04/fig4-32c-board-forces.svg) | 改图 | 分开重绘接触力，支持力与摩擦力的作用和反作用成对等长反向，地面摩擦沿左。 <!-- figure 4.5@5 1fd965305abbf8e6 --> |

### [4-6　＊刚体的进动](http://127.0.0.1:8787/learn/textbook.html?ch=ch04&sec=4.6)

**探究图**　给定重力矩下慢进动速率与自转速率成反比，200 rad/s 对应 0.5 rad/s。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 4-33](../../interactive-lecture/public/learn/assets/images/ch04/fig4-33-gyroscope-precession.svg) | 保留 | 侧视时重力矩指入纸面，对应俯视图的正 y 方向。角动量增量与原角动量垂直。 <!-- figure 4.6@1 2425811f9ea5a719 --> |
| [图 4-34](../../interactive-lecture/public/learn/assets/images/ch04/fig4-34-reaction-wheel.svg) | 保留 | 舱体和飞轮相对同一惯性系反向转动，内部力矩不能改变总角动量。 <!-- figure 4.6@2 aee1108fdbb48802 --> |

### [4-7　＊流体 伯努利方程](http://127.0.0.1:8787/learn/textbook.html?ch=ch04&sec=4.7)

**探究图**　出口与入口面积比为 1 时压差为零，缩为一半时入口比出口高 6 kPa。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 4-35](../../interactive-lecture/public/learn/assets/images/ch04/fig4-35-streamlines.svg) | 保留 | 核对速度箭头指向曲线在标记点的局部切向，不同流线不相交。 <!-- figure 4.7@1 d50735a764171e3b --> |
| [图 4-36(a)](../../interactive-lecture/public/learn/assets/images/ch04/fig4-36a-cylinder.svg) | 改图 | 按圆柱的二维无旋势流等流函数间隔生成流线。前后对称，近两侧流速较大。 <!-- figure 4.7@2 3e54a1b38994d924 --> |
| [图 4-36(b)](../../interactive-lecture/public/learn/assets/images/ch04/fig4-36b-plate.svg) | 改图 | 按垂直薄板的理想势流重绘，流线在板端弯曲、密集，提醒读者忽略了黏性分离。 <!-- figure 4.7@3 5501a43ea2c0c023 --> |
| [图 4-36(c)](../../interactive-lecture/public/learn/assets/images/ch04/fig4-36c-streamlined.svg) | 改图 | 以对称翼型的保角映射重绘等间隔流函数线，流线不穿过实体或相互交叉。 <!-- figure 4.7@4 5cfaa2316d78ee9c --> |
| [图 4-37](../../interactive-lecture/public/learn/assets/images/ch04/fig4-37-separated-wake.svg) | 改图 | 重绘尾流示意。上涡顺时针、下涡逆时针，靠近中线的速度与来流反向。 <!-- figure 4.7@5 9a016675d0fd0526 --> |
| [图 4-38](../../interactive-lecture/public/learn/assets/images/ch04/fig4-38-streamtube-continuity.svg) | 保留 | 两端截面半径比 33∶23，速度箭头长度约为相反半径比的平方。 <!-- figure 4.7@6 6cfe9bdbb6051afb --> |
| [图 4-39](../../interactive-lecture/public/learn/assets/images/ch04/fig4-39-bernoulli-pressure-work.svg) | 保留 | 两个薄层长度比与面积比相反。用半径平方乘轴向长度核查，两层体积相同。 <!-- figure 4.7@7 891f24e34b9a10b9 --> |
| [图 4-40](../../interactive-lecture/public/learn/assets/images/ch04/fig4-40-atomizer.svg) | 改图 | 把错误标在出口的 A 移回上游，在 B 处画供液支管，补出压强和提升高度。 <!-- figure 4.7@8 dfd818606e05e791 --> |
| [图 4-41(a)](../../interactive-lecture/public/learn/assets/images/ch04/fig4-41a-orifice-head.svg) | 保留 | 水面到出口中心的竖直落差是 h。大水箱内液面速度近似为零。 <!-- figure 4.7@9 2d84a422f53a8dac --> |
| [图 4-41(b)](../../interactive-lecture/public/learn/assets/images/ch04/fig4-41b-vena-contracta.svg) | 保留 | 上、下流线在过孔后仍向中线收缩，平行段的截面积小于孔口面积。 <!-- figure 4.7@10 f917a66e23363470 --> |

### [4-8　万有引力的牛顿命题](http://127.0.0.1:8787/learn/textbook.html?ch=ch04&sec=4.8)

**探究图**　球壳内引力势恒定为负，壳面处势连续、斜率跃变，壳外从负值趋零。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 4-42](../../interactive-lecture/public/learn/assets/images/ch04/fig4-42-shell-ring.svg) | 保留 | 球面带上各点对外部质点的距离相同，垂直对称轴的引力分量相消。 <!-- figure 4.8@1 7494dcb2f3b2df6a --> |
| [图 4-43](../../interactive-lecture/public/learn/assets/images/ch04/fig4-43-central-orbit.svg) | 保留 | 速度沿轨道切线，加速度沿半径向内。零横向加速度不要求零横向速度。 <!-- figure 4.8@2 17ea17bda8171ce6 --> |
| [图 4-44](../../interactive-lecture/public/learn/assets/images/ch04/fig4-44-polar-velocity.svg) | 改图 | 重绘正交基底上的位移与速度分解，删除将两个速度分量误写成比值的图注。 <!-- figure 4.8@3 7a025d0f43878324 --> |

### [4-9　经典力学的成就和局限性](http://127.0.0.1:8787/learn/textbook.html?ch=ch04&sec=4.9)

**探究图**　速度合成按光速归一化，飞船速率 0.5c 时粒子对地速率约 0.846c，全程小于光速。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 4-45](../../interactive-lecture/public/learn/assets/images/ch04/fig4-45-relative-velocity.svg) | 改图 | 两参考系共用横轴，标明粒子 P 的相对速度与运动系相对地面的速度。 <!-- figure 4.9@1 bf0f31d5672933c2 --> |
| [图 4-46](../../interactive-lecture/public/learn/assets/images/ch04/pages_150_200_faf5b6f0920754b10a09ea96f7c50e72eb48a2302c209df0fa5886262b1d7085-trace.svg) | 改图注 | 保留观测点和连线，指出折线只连接采样位置，不能逐段读成微粒的真实路径。 <!-- figure 4.9@2 9a95a9316c4e53a7 --> |
| [图 4-47](../../interactive-lecture/public/learn/assets/images/ch04/fig4-47-damped-swing.svg) | 改图 | 把原静态摆角图改成小角度线性阻尼解，标出折返点和包络，并移入能量连续性段。 <!-- figure 4.9@3 9ac12651939e752b --> |

<a id="fig-ch05"></a>

## 第 5 章　静电场

### [5-1　电荷的量子化 电荷守恒定律 库仑定律](http://127.0.0.1:8787/learn/textbook.html?ch=ch05&sec=5.1)

**探究图**　力随间距的平方反比变化，以厘米计 r，r=10 时为 5.4 微牛。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 5-1](../../interactive-lecture/public/learn/assets/images/ch05/fig-5-1.webp) | 改图注 | 注明原子核相对电子云放大，勿据图估算二者尺度比。 <!-- figure 5.1@1 bb147cf3e8ad89ca --> |
| [图 5-2](../../interactive-lecture/public/learn/assets/images/ch05/fig-5-2-coulomb.svg) | 保留 | 核对径矢从源电荷指向受力电荷，库仑力方向还要看两电荷乘积的符号。 <!-- figure 5.1@2 c2208f62a94475ea --> |

### [5-2　电场强度](http://127.0.0.1:8787/learn/textbook.html?ch=ch05&sec=5.2)

**探究图**　分量 Fx 与试验电荷 q 成正比，过零时变号，不能把纵轴读成力的大小。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 5-3](../../interactive-lecture/public/learn/assets/images/ch05/fig-5-3-test-force.svg) | 改图 | 重画同一正试验电荷的三处受力，按半径平方反比设置矢量长度。 <!-- figure 5.2@1 e08298e85deb85e3 --> |
| [图 5-4](../../interactive-lecture/public/learn/assets/images/ch05/fig-5-4-radial-sign.svg) | 改图 | 正负源电荷用相同的径向单位矢量，重画反号后 P 点电场的反向。 <!-- figure 5.2@2 ff575cccc1e5c258 --> |
| [图 5-5](../../interactive-lecture/public/learn/assets/images/ch05/fig-5-5-trace.svg) | 保留 | 检查等半径处场强等大，方向沿径向，体现点电荷场的球对称性。 <!-- figure 5.2@3 51208f4b3d77426a --> |
| [图 5-6(a)](../../interactive-lecture/public/learn/assets/images/ch05/fig-5-6a-trace.svg) | 保留 | 正试验电荷受正源排斥、负源吸引，各力从同一位置画出。 <!-- figure 5.2@4 599fbb9c1632e207 --> |
| [图 5-6(b)](../../interactive-lecture/public/learn/assets/images/ch05/fig-5-6b-trace.svg) | 保留 | 分场矢量的平行移动保持方向和大小，合场从起点连至终点。 <!-- figure 5.2@5 572b4888527158bb --> |
| [图 5-7](../../interactive-lecture/public/learn/assets/images/ch05/fig-5-7-element.svg) | 改图 | 重画源点、场点及单位径矢，注明电荷元变号时分场反向。 <!-- figure 5.2@6 cc4020f05965acec --> |
| [图 5-8](../../interactive-lecture/public/learn/assets/images/ch05/fig-5-8-dipole-axis.svg) | 改图 | 按两源到 A 的距离比设置反向分场箭长，另画差值指向偶极矩方向。 <!-- figure 5.2@7 2b129abd3673887c --> |
| [图 5-9](../../interactive-lecture/public/learn/assets/images/ch05/fig-5-9-dipole-bisector.svg) | 改图 | 重画中垂线上等长分场和合场，纵分量相消、横分量均为负。 <!-- figure 5.2@8 c8cabd7a3068d14f --> |
| [图 5-10](../../interactive-lecture/public/learn/assets/images/ch05/fig-5-10.svg) | 保留 | 核对圆环半径及轴距，关于轴对称的线元给出相反的横向分量。 <!-- figure 5.2@9 2bda0d0b01486d0b --> |
| [图 5-12](../../interactive-lecture/public/learn/assets/images/ch05/fig-5-12.svg) | 保留 | 圆盘划分为半径 r、宽 dr 的同心环，环上到轴点的距离一致。 <!-- figure 5.2@10 62c6b7537b709630 --> |

### [5-3　电场强度通量 高斯定理](http://127.0.0.1:8787/learn/textbook.html?ch=ch05&sec=5.3)

**探究图**　半径 2 米的高斯球内移动点源，总通量不变，局部场会变，恰在面上取奇点需单列。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 5-13(a)](../../interactive-lecture/public/learn/assets/images/ch05/fig-5-13a-positive.svg) | 改图 | 重画正点电荷的径向直线，箭头指向外侧。 <!-- figure 5.3@1 3a6410e22a76c6d9 --> |
| [图 5-13(b)](../../interactive-lecture/public/learn/assets/images/ch05/fig-5-13b-negative.svg) | 改图 | 与正源使用同一缩放，负点电荷的场线全部向心。 <!-- figure 5.3@2 ea048d15ac4dc817 --> |
| [图 5-13(c)](../../interactive-lecture/public/learn/assets/images/ch05/fig-5-13c-like.svg) | 改图 | 依两正点电荷合场积分重画，两侧对称，中点场强为零。 <!-- figure 5.3@3 55cfedc5f7a85aaa --> |
| [图 5-13(d)](../../interactive-lecture/public/learn/assets/images/ch05/fig-5-13d-dipole.svg) | 改图 | 按偶极子合场积分重画，M、N 的切向箭头与当地矢量场一致。 <!-- figure 5.3@4 15e6df0cc1b2e221 --> |
| [图 5-13(e)](../../interactive-lecture/public/learn/assets/images/ch05/fig-5-13e-unequal.svg) | 改图 | 按 +2q、−q 合场积分重画，区分终止在负电荷和伸向远处的场线。 <!-- figure 5.3@5 58dee7739ad21cfb --> |
| [图 5-13(f)](../../interactive-lecture/public/learn/assets/images/ch05/fig-5-13f-trace.svg) | 保留 | 中央场由正板指向负板，边缘弯曲体现有限平板的边缘效应。 <!-- figure 5.3@6 36a25f1f347c2258 --> |
| [图 5-14](../../interactive-lecture/public/learn/assets/images/ch05/fig-5-14-trace.svg) | 保留 | 以垂直于电场的小面比较场线密度，避免斜截面积带来投影误差。 <!-- figure 5.3@7 31e3ffb76e5b5455 --> |
| [图 5-15(a)](../../interactive-lecture/public/learn/assets/images/ch05/fig-5-15a-trace.svg) | 保留 | 正法线平行于电场，投影面积等于原面积，通量为 ES。 <!-- figure 5.3@8 4f8dc323c1a82bf7 --> |
| [图 5-15(b)](../../interactive-lecture/public/learn/assets/images/ch05/fig-5-15b-trace.svg) | 保留 | θ 取法线与场的夹角，按面积投影得到 ES cos θ。 <!-- figure 5.3@9 dc8b3a9fb59bdb1a --> |
| [图 5-15(c)](../../interactive-lecture/public/learn/assets/images/ch05/fig-5-15c-trace.svg) | 保留 | 曲面分割为有向面元，法线与场的夹角可随位置改变。 <!-- figure 5.3@10 d324aacaf640ed9e --> |
| [图 5-16](../../interactive-lecture/public/learn/assets/images/ch05/fig-5-16-flux-sign.svg) | 改图 | 重画闭合面的三个外法向，区分 A 入、B 出、C 相切对应的通量符号。 <!-- figure 5.3@11 4a9a28b4076bf59a --> |
| [例题插图 12](../../interactive-lecture/public/learn/assets/images/ch05/fig-5-17-1.svg) | 保留 | 核对棱柱斜面投影与正截面相等，匀强场在两面的通量相消。 <!-- figure 5.3@12 c4c21bd324b9a20d --> |
| [图 5-18](../../interactive-lecture/public/learn/assets/images/ch05/fig-5-18-gauss-sphere.svg) | 改图 | 重画同心球面，在球面元处并列标出电场与外法向。 <!-- figure 5.3@13 4977a0dadebfbdc3 --> |
| [图 5-19](../../interactive-lecture/public/learn/assets/images/ch05/fig-5-19-solid-angle.svg) | 改图 | 重画过源点的细锥与垂直投影面，用投影面积而非斜面面积算立体角。 <!-- figure 5.3@14 57c77f30eef2f66f --> |
| [图 5-20](../../interactive-lecture/public/learn/assets/images/ch05/fig-5-20-outside-charge.svg) | 改图 | 重画外部点源，穿过闭合面的同一细束在入射与出射处通量相反。 <!-- figure 5.3@15 47d75b614ddae615 --> |
| [例题插图 16](../../interactive-lecture/public/learn/assets/images/ch05/fig-5-21a-inside.svg) | 改图 | 重画虚线高斯球在带电球面内的情形，明确所围电荷为零。 <!-- figure 5.3@16 5fa8d6a41a05168f --> |
| [例题插图 17](../../interactive-lecture/public/learn/assets/images/ch05/fig-5-21b-outside.svg) | 改图 | 重画虚线高斯球在球面外的情形，明确所围电荷为全部 Q。 <!-- figure 5.3@17 30f8b098196ca716 --> |
| [例题插图 18](../../interactive-lecture/public/learn/assets/images/ch05/field-charged-shell.svg) | 改图注 | 检查壳内场为零、壳外按平方反比衰减，分开表面内外极限。 <!-- figure 5.3@18 27c01bae18284a17 --> |
| [例题插图 19](../../interactive-lecture/public/learn/assets/images/ch05/fig-5-22-gauss-wire.svg) | 改图 | 重画同轴高斯柱，场平行端面且垂直侧面，侧面积取 2πrh。 <!-- figure 5.3@19 462a5835c9f64a46 --> |
| [例题插图 20](../../interactive-lecture/public/learn/assets/images/ch05/fig-5-23-1.svg) | 改图注 | 区分单张带电平面和两张异号平面，板外场相消、板内相加。 <!-- figure 5.3@20 928fdc0a61edb27d --> |

### [5-4　密立根测定电子电荷的实验](http://127.0.0.1:8787/learn/textbook.html?ch=ch05&sec=5.4)

**探究图**　悬浮所需电荷量与电压成反比，U=200 伏时图示比值为 3。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 5-24](../../interactive-lecture/public/learn/assets/images/ch05/fig-5-24-trace.svg) | 保留 | 上板接正极时场向下，负油滴的电场力向上，可与重力平衡。 <!-- figure 5.4@1 227b161b7ded99b9 --> |

### [5-5　静电场的环路定理 电势能](http://127.0.0.1:8787/learn/textbook.html?ch=ch05&sec=5.5)

**探究图**　匀强场做功只随沿场位移改变，比较同终点两路径的功。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 5-25](../../interactive-lecture/public/learn/assets/images/ch05/fig-5-25-trace.svg) | 保留 | 沿曲线取元长，径向投影 dr 决定点电荷场所做的元功。 <!-- figure 5.5@1 13ef74683d6c4b4d --> |
| [图 5-26](../../interactive-lecture/public/learn/assets/images/ch05/fig-5-26-trace.svg) | 保留 | 闭合曲线的两段经相反方向返回，静电力沿整圈的功为零。 <!-- figure 5.5@2 b608c5cf4d6cb4a4 --> |

### [5-6　电势](http://127.0.0.1:8787/learn/textbook.html?ch=ch05&sec=5.6)

**探究图**　等量异号电荷的电势关于中点为奇函数，x=0.5 时为 −12 伏。

**电场实验室**　重算点电荷附近探针读数，源点显示未定义，补对称场线、探针直接拖动和纳库单位。浏览器核对偶极子中点零势、同号中点零场及单正电荷 r=0.05 米时 E=7200 伏每米。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 5-27](../../interactive-lecture/public/learn/assets/images/ch05/fig-5-27-trace.svg) | 保留 | 由每个源点分别量到 A 的距离，图中箭头为分场，电势作标量叠加。 <!-- figure 5.6@1 97248420022683e9 --> |
| [图 5-28](../../interactive-lecture/public/learn/assets/images/ch05/fig-5-28-element.svg) | 改图 | 重画电荷元与 A 的间距，附单元标量电势并保留电荷符号。 <!-- figure 5.6@2 5445f4f71f8acbe0 --> |
| [例题插图 3](../../interactive-lecture/public/learn/assets/images/ch05/fig-5-29a-axial-distance.svg) | 改图 | 重画环元、半径和轴距构成的直角三角形，环元到 P 的距离相同。 <!-- figure 5.6@3 ae675c2dae61648c --> |
| [例题插图 4](../../interactive-lecture/public/learn/assets/images/ch05/potential-ring-axis.svg) | 改图注 | 正电圆环的轴向电势为偶函数，在环心达到最大且斜率为零。 <!-- figure 5.6@4 211f78c4df49b3de --> |
| [例题插图 5](../../interactive-lecture/public/learn/assets/images/ch05/fig-5-30-annulus.svg) | 改图 | 重画高亮环带，区分盘半径 R、积分半径 r 和轴距 x。 <!-- figure 5.6@5 23a91ac743373f19 --> |
| [例题插图 6](../../interactive-lecture/public/learn/assets/images/ch05/fig-5-31a-radial-path.svg) | 改图 | 重画外部两点径向积分路径，标明两端半径和径向单位矢量。 <!-- figure 5.6@6 2384e4fa8de1228f --> |
| [例题插图 7](../../interactive-lecture/public/learn/assets/images/ch05/fig-5-31b-radial-path.svg) | 改图 | 重画内部两点位置，零场给出零势差，未把内部电势误置为零。 <!-- figure 5.6@7 0a7a079b9a4a5679 --> |
| [例题插图 8](../../interactive-lecture/public/learn/assets/images/ch05/potential-charged-shell.svg) | 改图注 | 球壳内电势恒定，外侧反比衰减，表面处连续但斜率改变。 <!-- figure 5.6@8 a9c56834e10a3a27 --> |
| [例题插图 9](../../interactive-lecture/public/learn/assets/images/ch05/fig-5-33-finite-reference.svg) | 改图 | 重画线电荷的有限参考点 B，验证正线电荷在更远的 P 处相对电势为负。 <!-- figure 5.6@9 be815efdbb5df174 --> |

### [5-7　电场强度与电势梯度](http://127.0.0.1:8787/learn/textbook.html?ch=ch05&sec=5.7)

**探究图**　以负斜率读取场分量，二次势给出 Eₓ=−6x，原点两侧方向相反。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 5-34(a)](../../interactive-lecture/public/learn/assets/images/ch05/fig-5-34a-trace.svg) | 保留 | 同心球面截线与径向场线正交，相近电荷处等势线更密。 <!-- figure 5.7@1 4db19136675c3adb --> |
| [图 5-34(b)](../../interactive-lecture/public/learn/assets/images/ch05/fig-5-34b-trace.svg) | 保留 | 水平匀强场对应等间隔平行等势面，间距与等电势差匹配。 <!-- figure 5.7@2 c654b1c92d114482 --> |
| [图 5-34(c)](../../interactive-lecture/public/learn/assets/images/ch05/fig-5-34c-contours.svg) | 改图 | 对偶极子势函数作等值求根并叠加场线，标清中垂面零势仍有场。 <!-- figure 5.7@3 d6a6b6f0bc226af1 --> |
| [图 5-35](../../interactive-lecture/public/learn/assets/images/ch05/fig-5-35-trace.svg) | 改图注 | 明确 A 到 B 的位移与电场成锐角，电势增量为负。 <!-- figure 5.7@4 f99fe124b918608b --> |
| [图 5-36](../../interactive-lecture/public/learn/assets/images/ch05/fig-5-36-trace.svg) | 保留 | 核查沿电势增加的法向与电场反向，符合负梯度定义。 <!-- figure 5.7@5 66afc58624f1a4c3 --> |
| [例题插图 6](../../interactive-lecture/public/learn/assets/images/ch05/fig-5-37-dipole-potential.svg) | 改图 | 重绘两源至 A 的斜距、中心径矢及角度，区别精确几何和远场近似。 <!-- figure 5.7@6 f60dbffefe104252 --> |

### [5-8　静电场中的电偶极子](http://127.0.0.1:8787/learn/textbook.html?ch=ch05&sec=5.8)

**探究图**　力矩随夹角正弦变化，垂直时达到 2 毫牛米，平行和反平行时为零。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 5-38](../../interactive-lecture/public/learn/assets/images/ch05/fig-5-38-trace.svg) | 保留 | 两端受力等大反向，图示力偶使电偶极矩顺时针转向场方向。 <!-- figure 5.8@1 8ff96e2857a4cacc --> |

<a id="fig-ch06"></a>

## 第 6 章　静电场中的导体与电介质

### [6-1　静电场中的导体](http://127.0.0.1:8787/learn/textbook.html?ch=ch06&sec=6.1)

**探究图**　导体球内电势保持 90 伏，半径 10 厘米处连续，外侧反比衰减。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 6-1](../../interactive-lecture/public/learn/assets/images/ch06/fig-6-1-inside-metal.svg) | 改图 | 重画实心金属截面，虚线高斯面完全处在零场区，多余电荷仅在外表面。 <!-- figure 6.1@1 a56d7ef5864d67e3 --> |
| [图 6-2](../../interactive-lecture/public/learn/assets/images/ch06/fig-6-2-empty-cavity.svg) | 改图 | 重画包住无电荷空腔的高斯面，图区分腔壁、金属和外表面。 <!-- figure 6.1@2 4128cb3705bca2e4 --> |
| [图 6-3](../../interactive-lecture/public/learn/assets/images/ch06/fig-6-3-surface-pillbox.svg) | 改图 | 重绘跨界面扁圆柱，取正面电荷为例，顶面外法线与真空侧电场同向。 <!-- figure 6.1@3 8482dcbc6a93f657 --> |
| [图 6-4](../../interactive-lecture/public/learn/assets/images/ch06/fig-6-4-conductor-normal.svg) | 改图 | 从等势边界数值追踪外部场线，补原图缺失的 A、B 两点，场线垂直表面。 <!-- figure 6.1@4 c6d18dbdc3035e56 --> |
| [图 6-5](../../interactive-lecture/public/learn/assets/images/ch06/fig-6-5.webp) | 改图注 | 保留平板与尖头电极的实验图像，图注提示比较同一装置不同位置的线条疏密。 <!-- figure 6.1@5 17310fc447b549ac --> |
| [图 6-6](../../interactive-lecture/public/learn/assets/images/ch06/fig-6-6-external-shielding.svg) | 改图 | 用匀强外场中球壳的解析势追踪场线，空腔不画场线，标明左右感应电荷。 <!-- figure 6.1@6 a922fbe317f69859 --> |
| [图 6-7](../../interactive-lecture/public/learn/assets/images/ch06/fig-6-7-grounded-shell.svg) | 改图 | 重画接地球壳，腔内场线止于负内壁，明确没有外场源时壳外场为零。 <!-- figure 6.1@7 3e3f59810722f0e3 --> |
| [例题插图 8](../../interactive-lecture/public/learn/assets/images/ch06/fig-6-8-1.svg) | 保留 | 四个高斯面的半径区间与同心导体相符，内球、内壁和外壁带电分别为 +q、−q、+2q。 <!-- figure 6.1@8 0bc679c520964ae7 --> |

### [6-2　静电场中的电介质](http://127.0.0.1:8787/learn/textbook.html?ch=ch06&sec=6.2)

**探究图**　束缚面电荷密度随法向夹角满足 4cos θ，垂直时过零，两个极端等大异号。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 6-9](../../interactive-lecture/public/learn/assets/images/ch06/methane-tetrahedron.svg) | 保留 | 检查甲烷四面体键的前后透视，四个键偶极矩的矢量和为零。 <!-- figure 6.2@1 201ff20a6aa194ae --> |
| [图 6-10](../../interactive-lecture/public/learn/assets/images/ch06/water-dipole.svg) | 保留 | 水分子 H 端偏正、O 端偏负，偶极矩沿约 104.5° 键角的角平分线指向正端。 <!-- figure 6.2@2 73e389e70bebaac8 --> |
| [图 6-11(a)](../../interactive-lecture/public/learn/assets/images/ch06/fig-6-11ab-induced-cloud.svg) | 改图 | 用电子云中心示意替代经典轨道，加场时负电中心相对正电中心向左移动。 <!-- figure 6.2@3 88a6b896d7c68d8b --> |
| [图 6-11(d)](../../interactive-lecture/public/learn/assets/images/ch06/fig-6-11d-induced-slab.svg) | 改图 | 重绘各向同性无极分子的诱导偶极矩，区分沿场位移与永久偶极子的取向统计。 <!-- figure 6.2@4 35769ed5d3964fde --> |
| [图 6-11(e)](../../interactive-lecture/public/learn/assets/images/ch06/fig-6-11e-bound-faces.svg) | 改图 | 重画均匀极化平板，左面负、右面正，极化方向从左到右。 <!-- figure 6.2@5 d27d2db25f2bcbb1 --> |
| [图 6-11(c)](../../interactive-lecture/public/learn/assets/images/ch06/fig-6-11c-induced-moment.svg) | 改图 | 重画有向偶极矩和无向距离，明确 r₀ 是正负电荷中心间距。 <!-- figure 6.2@6 806452f47ef0eac3 --> |
| [图 6-12(a)](../../interactive-lecture/public/learn/assets/images/ch06/fig-6-12a-disordered.svg) | 改图 | 重绘取向样本，使无外场各永久偶极矩的矢量和为零。 <!-- figure 6.2@7 247cae1abe10efd7 --> |
| [图 6-12(b)](../../interactive-lecture/public/learn/assets/images/ch06/fig-6-12b-torque.svg) | 改图 | 重画两端受力及转向，图示力偶顺时针而合力为零。 <!-- figure 6.2@8 219689196b589475 --> |
| [图 6-12(c)](../../interactive-lecture/public/learn/assets/images/ch06/fig-6-12c-biased.svg) | 改图 | 重绘外场下的取向样本，保留少数反向分子，展示热运动造成的离散。 <!-- figure 6.2@9 159acfb5df956b73 --> |
| [图 6-12(d)](../../interactive-lecture/public/learn/assets/images/ch06/fig-6-12d-bound-faces.svg) | 改图 | 重画宏观界面符号，取向极化和位移极化导致相同符号的端面电荷。 <!-- figure 6.2@10 d27d2db25f2bcbb1 --> |
| [图 6-13](../../interactive-lecture/public/learn/assets/images/ch06/fig-6-13-polarization-prism.svg) | 改图 | 重画小柱端面的等效电荷量及柱高，核对沿 P 的末端正、起始端负。 <!-- figure 6.2@11 cb8f18de60593471 --> |
| [图 6-14](../../interactive-lecture/public/learn/assets/images/ch06/fig-6-14.svg) | 保留 | 介质上负下正，束缚电荷产生的反向场削弱自由电荷产生的场。 <!-- figure 6.2@12 0338d4359ec44cbd --> |

### [6-3　电位移 有电介质时的高斯定理](http://127.0.0.1:8787/learn/textbook.html?ch=ch06&sec=6.3)

**探究图**　自由电荷不变时板间场与相对电容率成反比，真空基准为 3600 伏每米。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 6-15](../../interactive-lecture/public/learn/assets/images/ch06/fig-6-15.svg) | 保留 | 高斯面跨过上极板，电位移通量只计所围的自由电荷。 <!-- figure 6.3@1 f82e2df5f3a60c4b --> |
| [例题插图 2](../../interactive-lecture/public/learn/assets/images/ch06/fig-6-16-coaxial-cut.svg) | 改图 | 换成同轴电容器纵剖面，电位移从正内柱沿径向指向负外筒。 <!-- figure 6.3@2 6025afede736d586 --> |
| [例题插图 3](../../interactive-lecture/public/learn/assets/images/ch06/fig-6-16-2.svg) | 改图注 | 端视图虚线处于 R₁ 与 R₂ 之间，侧面电位移指向高斯柱外侧。 <!-- figure 6.3@3 055200d04d63083f --> |

### [6-4　电容 电容器](http://127.0.0.1:8787/learn/textbook.html?ch=ch06&sec=6.4)

**探究图**　平行板电容与板距成反比，以毫米计板距时电容读数为 177/d 皮法。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 6-17](../../interactive-lecture/public/learn/assets/images/ch06/fig-6-17-equal-opposite.svg) | 改图 | 用两等势圆柱的正交圆族重画场线，方向从正导体 A 到负导体 B。 <!-- figure 6.4@1 87f776889ecd696a --> |
| [例题插图 2](../../interactive-lecture/public/learn/assets/images/ch06/fig6_18_redraw-trace.svg) | 保留 | 核对平板介质、板距及正负极性，场在板间由上向下。 <!-- figure 6.4@2 b9c9c49c50482c4d --> |
| [例题插图 3](../../interactive-lecture/public/learn/assets/images/ch06/fig-6-19-2-trace.svg) | 改图注 | 保留示波管结构，说明偏转板所在位置及平行板近似的使用对象。 <!-- figure 6.4@3 68c9007fbe3a5bce --> |
| [例题插图 4](../../interactive-lecture/public/learn/assets/images/ch06/fig-6-16-coaxial-length.svg) | 改图 | 重绘同轴圆柱的重叠长度和内外半径，供核对对数半径比及长度因子。 <!-- figure 6.4@4 62b097f1e81afe14 --> |
| [例题插图 5](../../interactive-lecture/public/learn/assets/images/ch06/fig-6-20-1.webp) | 改图注 | 同轴电缆实物可区分中心铜芯、绝缘介质和网状外导体，注明三者作用位置。 <!-- figure 6.4@5 adc841c4e4c3a906 --> |
| [例题插图 6](../../interactive-lecture/public/learn/assets/images/ch06/fig-6-21-1.svg) | 改图注 | 真空球形电容器的内外球同心，场点在两者之间，半径从共同球心量起。 <!-- figure 6.4@6 109ef17e915629d0 --> |
| [例题插图 7](../../interactive-lecture/public/learn/assets/images/ch06/fig-6-22-2.webp) | 改图注 | 保留辉光球实物，说明放电通道不可当成理想同心球壳的定量场线。 <!-- figure 6.4@7 a94c903ed679069e --> |
| [例题插图 8](../../interactive-lecture/public/learn/assets/images/ch06/fig-6-23-parallel-wire.svg) | 改图 | 改正题图与正文左右方位不一致，重画正 A 在左、负 B 在右，明确横坐标从 A 轴起算。 <!-- figure 6.4@8 4da5f08353cb6d7d --> |
| [图 6-24](../../interactive-lecture/public/learn/assets/images/ch06/fig-6-24-capacitors-parallel.svg) | 保留 | 两支路接在同一对节点，电压相同，电荷量相加。 <!-- figure 6.4@9 a58937fcfdd61b7f --> |
| [图 6-25](../../interactive-lecture/public/learn/assets/images/ch06/fig-6-25-capacitors-series.svg) | 保留 | 两电容器串联时中间导体保持中性，各端电压相加。 <!-- figure 6.4@10 295c7e75006fbeff --> |
| [图 6-26](../../interactive-lecture/public/learn/assets/images/ch06/fig-6-26.webp) | 改图注 | 触屏实物配以电容变化的简要说明，未把各检测方式的变化方向等同。 <!-- figure 6.4@11 429fb2ea04e75b5f --> |

### [6-5　静电场的能量 能量密度](http://127.0.0.1:8787/learn/textbook.html?ch=ch06&sec=6.5)

**探究图**　孤立电容器电荷固定，板距增至 k 倍时储能同步增至 k 倍。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 6-27](../../interactive-lecture/public/learn/assets/images/ch06/fig-6-27-charging-work.svg) | 改图 | 重画外力移送正电荷的路径，从负板到正板，方向与板间电场相反。 <!-- figure 6.5@1 1b5bf751ca132a63 --> |
| [例题插图 2](../../interactive-lecture/public/learn/assets/images/ch06/fig-6-28.svg) | 保留 | 场能积分采用球壳薄层体积 4πr²dr，介质区域限于两球面之间。 <!-- figure 6.5@2 8f97e47628ad2068 --> |
| [例题插图 3](../../interactive-lecture/public/learn/assets/images/ch06/fig-6-16-coaxial-breakdown.svg) | 改图 | 以临界场曲线配同轴截面，标明空气侧 E 随半径反比衰减，内侧先达临界。 <!-- figure 6.5@3 e5e9f4b1f8bbbcca --> |

### [6-6　电容器的充放电](http://127.0.0.1:8787/learn/textbook.html?ch=ch06&sec=6.6)

**探究图**　RC 时间常量 1 秒，6 伏充电曲线在此处约为 3.79 伏。

**RC 充放电实验室**　重画闭合开关和两种电路，移除电阻、电容和电源两端的短路线。图上底边电流随充放电反向，浏览器核对 τ 时电荷比例 63.2% 和 36.8%。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 6-29](../../interactive-lecture/public/learn/assets/images/ch06/fig-6-29.svg) | 保留 | 核对充电时电源正极经电阻通往上板，约定电流顺时针。 <!-- figure 6.6@1 90404c7ffb3113cc --> |
| [图 6-30(a)](../../interactive-lecture/public/learn/assets/images/ch06/rc-charge.svg) | 改图注 | 充电量由零趋近稳态，注明一个时间常量时达到 63.2%。 <!-- figure 6.6@2 147253b724f112c4 --> |
| [图 6-30(b)](../../interactive-lecture/public/learn/assets/images/ch06/rc-charge-current.svg) | 改图注 | 充电电流由最大值指数衰减，标出 τ 时余下 36.8%。 <!-- figure 6.6@3 79f724d97965acea --> |
| [图 6-31](../../interactive-lecture/public/learn/assets/images/ch06/fig-6-31.svg) | 保留 | 放电回路已移去电源，约定电流由正上板流向负下板。 <!-- figure 6.6@4 c5d4e276b795095a --> |
| [图 6-32(a)](../../interactive-lecture/public/learn/assets/images/ch06/rc-discharge.svg) | 改图注 | 放电时电荷量从初值衰减，注明 τ 时仍余 36.8%。 <!-- figure 6.6@5 b04b9457d0018217 --> |
| [图 6-32(b)](../../interactive-lecture/public/learn/assets/images/ch06/rc-discharge-current.svg) | 改图注 | 图中以电流绝对值作纵轴，图注明确放电方向与充电相反。 <!-- figure 6.6@6 1c6b0b80ba26d0cb --> |

### [6-7　静电的应用](http://127.0.0.1:8787/learn/textbook.html?ch=ch06&sec=6.7)

**探究图**　电子带负电，漂移速度分量对电场的斜率为负，两者反向。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 6-33](../../interactive-lecture/public/learn/assets/images/ch06/fig-6-33.svg) | 保留 | 起电机下针尖给上行带充正电，上针尖与球壳相连，传送方向与说明一致。 <!-- figure 6.7@1 29cbda5157be77c3 --> |
| [图 6-34](../../interactive-lecture/public/learn/assets/images/ch06/fig-6-34-precipitator.svg) | 改图 | 重画除尘器截面，内棒低电势，负尘粒所受电场力与向内的电场反向。 <!-- figure 6.7@2 8a43fd21c64c9b65 --> |
| [图 6-35](../../interactive-lecture/public/learn/assets/images/ch06/fig-6-35-separation.svg) | 改图 | 按静止释放模型重画分离轨迹，两加速度恒定，水平位移与落距同阶，两颗粒相距 2x。 <!-- figure 6.7@3 bb133fa3d9040b5e --> |

<a id="fig-ch07"></a>

## 第 7 章　恒定磁场

### [7-1　恒定电流](http://127.0.0.1:8787/learn/textbook.html?ch=ch07&sec=7.1)

**探究图**　固定 3 安电流，通流面积增大使平均电流密度按倒数降低。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 7-2](../../interactive-lecture/public/learn/assets/images/ch07/fig-7-2-ground-electrode.svg) | 保留 | 半球接地极电流向外扩散，同一电流通过越来越大的半球面，密度下降。 <!-- figure 7.1@1 6b6b9bb69701f60b --> |
| [图 7-1](../../interactive-lecture/public/learn/assets/images/ch07/fig-7-1-positive-current.svg) | 改图 | 重画正载流子穿过截面 S，漂移与约定电流均指向右方。 <!-- figure 7.1@2 a1365648760cecb3 --> |
| [图 7-3](../../interactive-lecture/public/learn/assets/images/ch07/fig-7-3-current-normal.svg) | 改图 | 重画斜面元、正法线和投影，α 以电流密度和法向为两边。 <!-- figure 7.1@3 7d5e67ffd6ff5550 --> |
| [图 7-4](../../interactive-lecture/public/learn/assets/images/ch07/fig-7-4-drift-slab.svg) | 改图 | 重画电子漂移柱体，电子向左而电流向右，柱长等于速率乘时间。 <!-- figure 7.1@4 bc99b61f70a977f5 --> |
| [图 7-5(a)](../../interactive-lecture/public/learn/assets/images/ch07/fig-7-5a-outward-current.svg) | 改图 | 重画闭合面外法线和流出电流，标出净流出时内部电荷的负变化率。 <!-- figure 7.1@5 fb8a4d1fc5b38c6c --> |
| [图 7-5(b)](../../interactive-lecture/public/learn/assets/images/ch07/fig-7-5b-steady-current.svg) | 改图 | 重画等量流入与流出，说明零净通量并不要求各处电流密度为零。 <!-- figure 7.1@6 125b2746b2bd81d3 --> |
| [图 7-6](../../interactive-lecture/public/learn/assets/images/ch07/fig-7-6-ohm-element.svg) | 改图 | 重画柱元两端电势，沿电流方向的正电压降等于负电势增量。 <!-- figure 7.1@7 1aa13627d9bf3c7e --> |
| [例题插图 8](../../interactive-lecture/public/learn/assets/images/ch07/fig-7-7-radial-resistance.svg) | 改图 | 重画横纵截面，突出径向厚度 dr、轴长 l 和串联薄层。 <!-- figure 7.1@8 8ebb2c408a285f64 --> |

### [7-2　电源 电动势](http://127.0.0.1:8787/learn/textbook.html?ch=ch07&sec=7.2)

**探究图**　电源端电压按 6R/(R+2) 变化，负载 2 欧时正好等于电动势的一半。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 7-8(a)](../../interactive-lecture/public/learn/assets/images/ch07/fig-7-8a-discharge.svg) | 改图 | 移除原放电图的电源标记，明确外电路电子与约定电流反向。 <!-- figure 7.2@1 c0a6f66a02c5c6bc --> |
| [图 7-8(b)](../../interactive-lecture/public/learn/assets/images/ch07/fig-7-8b-source.svg) | 改图 | 重画闭合供电回路及电源内部两种力，非静电力把正电荷送向高电势极板。 <!-- figure 7.2@2 b0ad012ad6b0048a --> |

### [7-3　磁场 磁感强度](http://127.0.0.1:8787/learn/textbook.html?ch=ch07&sec=7.3)

**探究图**　固定速率时磁力与最大值之比为 sin θ，垂直最大，平行反平行都为零。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 7-9(a)](../../interactive-lecture/public/learn/assets/images/ch07/fig-7-9a-trace.svg) | 改图注 | 核对电子枪和成对线圈位置，说明玻璃泡转动改变电子束入射方向。 <!-- figure 7.3@1 a8e0f19829115653 --> |
| [图 7-9(b)](../../interactive-lecture/public/learn/assets/images/ch07/fig-7-9b.webp) | 保留 | 演示仪实物图中的两组线圈与中央玻璃泡对应原理图，属于设备照片。 <!-- figure 7.3@2 47bcdf5a2f42efee --> |
| [图 7-10(a)](../../interactive-lecture/public/learn/assets/images/ch07/fig-7-10a-parallel.svg) | 改图 | 重画两个电性的平行速度，磁力均为零，补充反平行极限。 <!-- figure 7.3@3 5604e3355785baeb --> |
| [图 7-10(b)](../../interactive-lecture/public/learn/assets/images/ch07/fig-7-10b-transverse.svg) | 改图 | 重画垂直入射，以点叉符号区分正电荷向纸内、负电荷向纸外受力。 <!-- figure 7.3@4 c8494f2977907db6 --> |

### [7-4　毕奥-萨伐尔定律](http://127.0.0.1:8787/learn/textbook.html?ch=ch07&sec=7.4)

**探究图**　圆电流轴向场与中心值之比为 (1+u²)⁻³ᐟ²，中心取最大，左右对称。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 7-11](../../interactive-lecture/public/learn/assets/images/ch07/fig-7-11-current-element.svg) | 改图 | 重画电流元与场点平面，按叉积确定 P 处磁场垂直纸面向外。 <!-- figure 7.4@1 680a21c5ad958eae --> |
| [例题插图 2](../../interactive-lecture/public/learn/assets/images/ch07/fig-7-12-wire-angles.svg) | 改图 | 重画沿 z 轴电流和起止角，正 y 轴上各分场同沿负 x 方向。 <!-- figure 7.4@2 1dacf8227437a6e5 --> |
| [例题插图 3](../../interactive-lecture/public/learn/assets/images/ch07/fig-7-13-1.svg) | 改图注 | 顶部电流元沿正 z，轴向投影为正，垂直分量与对径元抵消。 <!-- figure 7.4@3 fe4790e6723431fb --> |
| [插图 4](../../interactive-lecture/public/learn/assets/images/ch07/fig-7-13-magnetic-moment.svg) | 改图 | 改为正视图，让逆时针电流与出纸面法线、磁矩一一对应。 <!-- figure 7.4@4 d9b2fdfa4d668305 --> |
| [插图 5](../../interactive-lecture/public/learn/assets/images/ch07/fig-7-13-positive-moving.svg) | 改图 | 重绘正电荷到右下方场点的径矢，磁场沿速度叉乘径矢指向纸内。 <!-- figure 7.4@5 08c59bc21ad5a109 --> |
| [插图 6](../../interactive-lecture/public/learn/assets/images/ch07/fig-7-13-negative-moving.svg) | 改图 | 保持空间构型只反转电荷，重画磁场为出纸面。 <!-- figure 7.4@6 64e28214f2ff4528 --> |

### [7-5　磁通量 磁场的高斯定理](http://127.0.0.1:8787/learn/textbook.html?ch=ch07&sec=7.5)

**探究图**　以正法线与磁场的夹角求磁通，0.5 特斯拉乘 20 平方厘米给出 1 毫韦伯峰值。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 7-14(a)](../../interactive-lecture/public/learn/assets/images/ch07/fig-7-14a-compass.svg) | 改图 | 重画沿导线的观察视角，用四处磁针 N 极验证磁场绕向。 <!-- figure 7.5@1 bb6d0edd2b7735c4 --> |
| [图 7-14(b)](../../interactive-lecture/public/learn/assets/images/ch07/fig-7-14b.webp) | 保留 | 铁屑同心环可显示磁场线的形状，方向需另凭磁针或电流判断。 <!-- figure 7.5@2 874cde75fcab0825 --> |
| [图 7-14(c)](../../interactive-lecture/public/learn/assets/images/ch07/fig-7-14c-trace.svg) | 保留 | 右手拇指沿直电流，弯曲四指给出同心磁场线的环绕方向。 <!-- figure 7.5@3 6c29f7f0608106b7 --> |
| [图 7-14(d)](../../interactive-lecture/public/learn/assets/images/ch07/fig-7-14d-single-loop.svg) | 改图 | 数值积分圆电流的毕奥–萨伐尔场再追踪场线，重画轴线方向和外侧回绕。 <!-- figure 7.5@4 f77aa84047490ae6 --> |
| [图 7-14(e)](../../interactive-lecture/public/learn/assets/images/ch07/fig-7-14e-trace.svg) | 保留 | 螺线管内部由 S 端向 N 端，外部从 N 绕回 S，右手握法匹配电流。 <!-- figure 7.5@5 4b1c9fb91a59384f --> |
| [插图 6](../../interactive-lecture/public/learn/assets/images/ch07/fig-7-14-flux-normal.svg) | 改图 | 重画平面与曲面的局部截线，法线垂直切线，夹角取自磁场与法线。 <!-- figure 7.5@6 67f71d4f0062813a --> |

### [7-6　安培环路定理](http://127.0.0.1:8787/learn/textbook.html?ch=ch07&sec=7.6)

**探究图**　均匀通流长圆柱的场在半径 1 厘米处连续，内部正比于半径，外部反比。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [例题插图 1](../../interactive-lecture/public/learn/assets/images/ch07/fig-7-15-ampere-path.svg) | 改图 | 重画安培回路，按 abcda 逆时针绕行，仅圈入出纸面电流，ab 段与内场同向。 <!-- figure 7.6@1 859747af41501aa3 --> |
| [例题插图 2](../../interactive-lecture/public/learn/assets/images/ch07/fig-7-16.svg) | 改图注 | 环形螺线管内、外绕组方向相反，管内回路只包围内侧电流。 <!-- figure 7.6@2 d9bc13e4444d12c1 --> |

### [7-7　带电粒子在磁场中的运动](http://127.0.0.1:8787/learn/textbook.html?ch=ch07&sec=7.7)

**探究图**　质子垂直入射、速率不变，轨道半径随磁场按反比变化。

**回旋运动实验室**　改正速度和磁场夹角约定，0° 直线、90° 圆周，其间螺旋。检查电子、质子、α 粒子的 0°、30°、90° 半径及轨迹投影，周期使用电荷绝对值。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 7-17](../../interactive-lecture/public/learn/assets/images/ch07/mass-spectrometer.svg) | 改图注 | 质谱仪中正离子向下弯转，补充入射点到检测点测得的是直径。 <!-- figure 7.7@1 1e9351c66bf93225 --> |
| [图 7-18](../../interactive-lecture/public/learn/assets/images/ch07/fig7_18_redraw-trace.svg) | 保留 | 正载流子向右、磁场向内，上侧积正电，霍尔电场向下。 <!-- figure 7.7@2 58798ac2b317bee9 --> |

### [7-8　载流导线在磁场中所受的力](http://127.0.0.1:8787/learn/textbook.html?ch=ch07&sec=7.8)

**探究图**　线圈法线垂直于场时力矩达到 6 毫牛米，同向或反向时力矩为零。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [例题插图 1](../../interactive-lecture/public/learn/assets/images/ch07/fig-7-19.svg) | 改图注 | 斜导线与向右磁场叉乘得到向纸内的安培力，θ 与计算一致。 <!-- figure 7.8@1 9fd26eaa3ffa99d6 --> |
| [例题插图 2](../../interactive-lecture/public/learn/assets/images/ch07/fig7_20_redraw-trace.svg) | 改图注 | 核对左线激发的磁场在右线处向里，同向电流相互吸引。 <!-- figure 7.8@2 00be538757d79d49 --> |
| [图 7-21](../../interactive-lecture/public/learn/assets/images/ch07/current-loop-torque.svg) | 保留 | ab 电流出纸面受向上力，cd 反向受向下力，法线和磁场夹角对应力矩。 <!-- figure 7.8@3 b2f300bbac030540 --> |

### [7-9　磁场中的磁介质](http://127.0.0.1:8787/learn/textbook.html?ch=ch07&sec=7.9)

**探究图**　固定 H=100 安每米，B 随相对磁导率成正比，真空时为 0.04π 毫特斯拉。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [例题插图 1](../../interactive-lecture/public/learn/assets/images/ch07/fig-7-22-magnetic-core.svg) | 改图 | 在环形螺线管图中标出平均半径 R 和磁芯，明确 H、B 同向及所取回路。 <!-- figure 7.9@1 cfe2ab4c1a70fc14 --> |

<a id="fig-ch08"></a>

## 第 8 章　电磁感应 电磁场

### [8-1　电磁感应定律](http://127.0.0.1:8787/learn/textbook.html?ch=ch08&sec=8.1)

**探究图**　按 100 匝、角速度 50 和单匝最大磁通 2 毫韦伯核得电动势峰值 10 伏。

**交流发电机实验室**　改为沿轴观察，线圈侧视线与正法向一起转动，磁链按余弦、电动势按正弦变化。浏览器在 0°、45°、90°、180°、270° 核对读数及变频峰值。

**交互实验：电磁感应与磁铁落铜管**　检查互感磁链、电动势差分符号及导棒外法线约定。铜管下落按解析模型截到首次触底时刻，浏览器核对 1.87 米时塑料和理想开缝管末速 6.05 米每秒、完整铜管 1.31 米每秒。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 8-1](../../interactive-lecture/public/learn/assets/images/ch08/fig-8-1-trace.svg) | 改图注 | 线圈 B 的开关改变磁通，A 的检流计只在过渡期偏转，接通与断开反向。 <!-- figure 8.1@1 738526d772a4ddcd --> |
| [图 8-2](../../interactive-lecture/public/learn/assets/images/ch08/fig-8-2-trace.svg) | 改图注 | 磁铁沿线圈轴向运动，说明靠近与远离导致磁通变化率符号不同。 <!-- figure 8.1@2 23cd50dc9dd3b006 --> |
| [图 8-3](../../interactive-lecture/public/learn/assets/images/ch08/fig-8-3-loop-positive.svg) | 改图 | 改为从磁铁侧正对回路，顺时针正绕向对应入纸面正法线。 <!-- figure 8.1@3 068fa0eab196cd2a --> |
| [图 8-4(a)](../../interactive-lecture/public/learn/assets/images/ch08/fig-8-4a-approach.svg) | 改图 | 并列重画侧视和轴视，N 极靠近时正磁通增加，闭合线圈感应电流逆时针。 <!-- figure 8.1@4 3c83f77b8a052c50 --> |
| [图 8-4(b)](../../interactive-lecture/public/learn/assets/images/ch08/fig-8-4b-withdraw.svg) | 改图 | 维持同一视角重画抽出过程，正磁通减小，感应电流顺时针。 <!-- figure 8.1@5 4a3c83a8afa7460d --> |
| [例题插图 6](../../interactive-lecture/public/learn/assets/images/ch08/fig-8-6a-generator-axis.svg) | 改图 | 重画沿转轴的投影，θ 取线圈正法线和磁场夹角，明确匀速转向。 <!-- figure 8.1@6 5b552ca88b416de5 --> |
| [例题插图 7](../../interactive-lecture/public/learn/assets/images/ch08/fig-8-6b-emf.svg) | 改图 | 重画两周期正弦电动势，初始为零，T/4 出现正峰，修正原图峰值乱码。 <!-- figure 8.1@7 bfd6818581471c38 --> |
| [例题插图 8](../../interactive-lecture/public/learn/assets/images/ch08/fig-8-6c-current.svg) | 改图 | 重画纯电阻回路电流，标明峰值及与电动势同步的 T/4 时刻。 <!-- figure 8.1@8 795002192a2067f1 --> |

### [8-2　动生电动势和感生电动势](http://127.0.0.1:8787/learn/textbook.html?ch=ch08&sec=8.2)

**探究图**　逆时针转动与向外磁场同向，径向动生电动势为 2r² 伏，外端电势高。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 8-9](../../interactive-lecture/public/learn/assets/images/ch08/fig-8-9-motional-emf.svg) | 改图 | 重画开路导棒电子受力和等效电源，向下磁力与向上静电力平衡，P 端为正。 <!-- figure 8.2@1 e844e4c61c302d87 --> |
| [例题插图 2](../../interactive-lecture/public/learn/assets/images/ch08/fig-8-10-1.svg) | 改图注 | 核实向内磁场与顺时针转动匹配，切向速度使正电荷受径向向外的磁力。 <!-- figure 8.2@2 0dfb99fa89f684df --> |
| [例题插图 3](../../interactive-lecture/public/learn/assets/images/ch08/fig-8-11-rail-braking.svg) | 改图 | 重画滑动导棒，电流由 M 至 N，安培力向左，与棒的速度反向。 <!-- figure 8.2@3 5ec2dee2de6fc2f0 --> |
| [例题插图 4](../../interactive-lecture/public/learn/assets/images/ch08/fig-8-12-disk-contact.svg) | 改图 | 重画圆盘俯视图，区分边缘与有半径的轴面电刷，积分下限取 R₂。 <!-- figure 8.2@4 f0d4c03cf8c0ae66 --> |
| [图 8-13](../../interactive-lecture/public/learn/assets/images/ch08/fig-8-13-betatron.svg) | 改图 | 改画环形轨道俯视图，增长的出纸面磁场使电子逆时针加速，磁力径向向内。 <!-- figure 8.2@5 9629249158c068c8 --> |

### [8-3　自感和互感](http://127.0.0.1:8787/learn/textbook.html?ch=ch08&sec=8.3)

**探究图**　互感 25 毫亨，次级电动势对初级电流变化率的斜率为 −0.025。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [例题插图 1](../../interactive-lecture/public/learn/assets/images/ch08/fig-8-20a-axial-flux.svg) | 改图 | 重绘轴向剖面及积分窄带，环向磁场垂直穿过长 l、宽 dr 的面元。 <!-- figure 8.3@1 d34673197768a9ba --> |
| [例题插图 2](../../interactive-lecture/public/learn/assets/images/ch08/fig-8-20b-azimuthal-field.svg) | 改图 | 重绘同轴筒横截面，按内筒向外、外筒向内的电流判定环向磁场为逆时针。 <!-- figure 8.3@2 7d0ac7dbd748bd27 --> |
| [例题插图 3](../../interactive-lecture/public/learn/assets/images/ch08/fig-8-22-1.svg) | 改图注 | 两同轴线圈的半径与匝数区分明确，共同磁通由小截面积决定。 <!-- figure 8.3@3 686a8af2a42f7477 --> |

### [8-4　RL电路](http://127.0.0.1:8787/learn/textbook.html?ch=ch08&sec=8.4)

**探究图**　RL 电流趋近 0.6 安，时间常量为 20 毫秒，此时达到稳态的 63.2%。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 8-29](../../interactive-lecture/public/learn/assets/images/ch08/fig-8-29.svg) | 保留 | 图示开关断开，方向箭头表示闭合后电流由电源正端经电阻流向电感。 <!-- figure 8.4@1 d3e2cb0d36a830d9 --> |

### [8-5　磁场的能量 磁场能量密度](http://127.0.0.1:8787/learn/textbook.html?ch=ch08&sec=8.5)

**探究图**　代入 0.2 亨核对磁能为 0.1I² 焦，与电流方向无关。

### [8-6　位移电流 电磁场基本方程的积分形式](http://127.0.0.1:8787/learn/textbook.html?ch=ch08&sec=8.6)

**探究图**　位移电流在板半径 5 厘米以内正比于面积，圈住整板后稳定为 2 安。

<a id="fig-ch09"></a>

## 第 9 章　振动

### [9-1　简谐振动 振幅 周期和频率 相位](http://127.0.0.1:8787/learn/textbook.html?ch=ch09&sec=9.1)

**探究图**　加速度与位移图的斜率为 −16 s⁻²，在 +0.20 m 处为 −3.2 m/s²。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 9-1](../../interactive-lecture/public/learn/assets/images/ch09/fig-9-1.svg) | 改图注 | 对照 B、C 位移，回复力均指向平衡位置 O，补写力与位移反向的读图提示。 <!-- figure 9.1@1 21f977dcd12b94a4 --> |
| [图 9-2](../../interactive-lecture/public/learn/assets/images/ch09/fig-9-2.svg) | 改图注 | 对照归一化的位移、速度、加速度，标明相位相差四分之一周期与半周期。 <!-- figure 9.1@2 420908bb20aeac1d --> |

### [9-2　旋转矢量](http://127.0.0.1:8787/learn/textbook.html?ch=ch09&sec=9.2)

**探究图**　相位 60° 和 300° 时位移相同，速度大小相等、方向相反。

**简谐振动实验室**　运行简谐振动 Canvas。修正参考圆半径随 A 改变、补逆时针箭头并移开弹簧固定壁。A=1 m、相位 3.14 时滑块仍与墙分离，x=−1.00 m，v≈0。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 9-3](../../interactive-lecture/public/learn/assets/images/ch09/fig-9-3.svg) | 保留 | 逆时针转动的矢量在横轴的有符号投影给出位移。 <!-- figure 9.2@1 6322105d933bd2c1 --> |
| [图 9-4](../../interactive-lecture/public/learn/assets/images/ch09/fig-9-4.svg) | 改图注 | M 在第一象限，投影正而速度、加速度为负，补充判号依据。 <!-- figure 9.2@2 f5587eb166cdf95e --> |
| [图 9-5](../../interactive-lecture/public/learn/assets/images/ch09/fig-9-5.svg) | 保留 | 初相 π/4，转过 T/8 到 b，投影过零且正在减小。 <!-- figure 9.2@3 42371a2beef34328 --> |
| [图 9-6](../../interactive-lecture/public/learn/assets/images/ch09/fig-9-6.svg) | 保留 | 从过零的方向辨别超前 π/2 的振动，避免只看瞬时位移。 <!-- figure 9.2@4 703faafd249746f9 --> |
| [图 9-7](../../interactive-lecture/public/learn/assets/images/ch09/fig-9-7.svg) | 保留 | 对照同相与反相的过零时刻和速度方向，振幅差不改变相位差。 <!-- figure 9.2@5 419231e02cdb9f48 --> |
| [例题插图 6](../../interactive-lecture/public/learn/assets/images/ch09/fig-9-9.svg) | 改图 | 重画例题从 A/2 到 −A/2 的短弧，初相 π/3，首次到达相位 2π/3。 <!-- figure 9.2@6 fd35a927e00cba46 --> |

### [9-3　单摆和复摆](http://127.0.0.1:8787/learn/textbook.html?ch=ch09&sec=9.3)

**探究图**　长 1.2 m 均匀杆的最短周期对应支点距质心约 0.346 m。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 9-10](../../interactive-lecture/public/learn/assets/images/ch09/fig-9-10.svg) | 改图 | 重画单摆，绳张力沿绳指向悬点，重力竖直向下，箭头示方向。 <!-- figure 9.3@1 cec035fa773c7e5f --> |
| [图 9-11](../../interactive-lecture/public/learn/assets/images/ch09/fig-9-11.svg) | 保留 | 重画复摆，重力作用于质心 C，力矩臂为悬点至质心距离乘 sinθ。 <!-- figure 9.3@2 fcf4e32a7bba7f48 --> |

### [9-4　简谐振动的能量](http://127.0.0.1:8787/learn/textbook.html?ch=ch09&sec=9.4)

**探究图**　动能占比为 1−(x/A)²，在 |x|/A=1/√2 时与势能等分。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 9-14](../../interactive-lecture/public/learn/assets/images/ch09/fig-9-14.svg) | 改图注 | 势能抛物线与总能量线相交于两端点，二者纵向差值给出动能。 <!-- figure 9.4@1 b909b134c486116c --> |
| [例题插图 2](../../interactive-lecture/public/learn/assets/images/ch09/fig-9-15.svg) | 保留 | 由端点 ±2 m 与势能 32 J 核对例题中的角频率 4 rad/s。 <!-- figure 9.4@2 046a20f1abc76a36 --> |
| [例题插图 3](../../interactive-lecture/public/learn/assets/images/ch09/fig-9-16.svg) | 改图 | 重画接油装置，标出 O 左侧相距 ℓ 的释放位置及平衡点 O。 <!-- figure 9.4@3 bbbb9d9e887e320f --> |

### [9-5　简谐振动的合成](http://127.0.0.1:8787/learn/textbook.html?ch=ch09&sec=9.5)

**探究图**　3 cm 和 4 cm 两振动相差 0、90°、180° 时合振幅为 7、5、1 cm。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 9-17](../../interactive-lecture/public/learn/assets/images/ch09/fig-9-17.svg) | 改图 | 重画矢量平行四边形，合矢量的横投影等于两个分投影的代数和。 <!-- figure 9.5@1 89ed739b03a448d5 --> |
| [图 9-18](../../interactive-lecture/public/learn/assets/images/ch09/fig-9-18.svg) | 改图 | 重算六条轨迹，在相差 π/4 与 7π/4 的同形椭圆上区分绕行方向。 <!-- figure 9.5@2 f8f9b3dcc774ef24 --> |
| [图 9-19](../../interactive-lecture/public/learn/assets/images/ch09/fig-9-19.svg) | 改图 | 重画两圆同步投影，以 T/8 为步长配对八个时刻，合轨迹从右半轴顺时针绕行。 <!-- figure 9.5@3 38493afd23e2e6fb --> |
| [图 9-20](../../interactive-lecture/public/learn/assets/images/ch09/fig-9-20.svg) | 改图 | 重画相差 0、π/4、π/2、3π/4、π 的轨迹，两端退化为异斜率直线。 <!-- figure 9.5@4 acad6afe151f9542 --> |
| [图 9-21](../../interactive-lecture/public/learn/assets/images/ch09/fig-9-21.svg) | 保留 | 核对六个等幅矢量首尾相接，每步转角 24°，首尾弦对应圆心角 144°。 <!-- figure 9.5@5 49b88fadca5f236c --> |
| [图 9-22](../../interactive-lecture/public/learn/assets/images/ch09/fig-9-22.svg) | 保留 | 核对六矢量同向时振幅加和、相邻相差 60° 时正六边形闭合。 <!-- figure 9.5@6 c5da384f61971bd6 --> |
| [图 9-23](../../interactive-lecture/public/learn/assets/images/ch09/fig-9-23.svg) | 改图 | 重画每拍内分别振动 8、9 次的两波，合振动在半拍处消失。 <!-- figure 9.5@7 55bf1a5996817575 --> |
| [图 9-24](../../interactive-lecture/public/learn/assets/images/ch09/fig-9-24.svg) | 改图 | 重画随第一矢量转动的参考系，比较相差 0、90°、180° 时的合振幅。 <!-- figure 9.5@8 1bb5cb17f06350bf --> |

### [9-6　阻尼振动 受迫振动 共振](http://127.0.0.1:8787/learn/textbook.html?ch=ch09&sec=9.6)

**探究图**　阻尼比 0.3 时位移峰位于 √82 rad/s，低于固有角频率。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 9-25](../../interactive-lecture/public/learn/assets/images/ch09/fig-9-25.svg) | 改图 | 重画指数衰减的余弦曲线及正负包络，初始斜率为 −δA。 <!-- figure 9.6@1 12242c26f3d7b9ba --> |
| [图 9-26](../../interactive-lecture/public/learn/assets/images/ch09/fig-9-26.svg) | 保留 | 核对相同初位移和零初速度下欠阻尼、临界阻尼和过阻尼的衰减次序。 <!-- figure 9.6@2 f9e5e519c2ca31ca --> |
| [图 9-27](../../interactive-lecture/public/learn/assets/images/ch09/fig-9-27.svg) | 保留 | 核对阻尼比 0.10、0.30 的峰向低频偏移，阻尼比 0.80 时无非零频率峰。 <!-- figure 9.6@3 adb4f9368068634c --> |

### [9-7　电磁振荡](http://127.0.0.1:8787/learn/textbook.html?ch=ch09&sec=9.7)

**探究图**　LC 时间尺度 √(LC)=1 ms，磁能随正弦平方变化，峰值为 5 mJ。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 9-28](../../interactive-lecture/public/learn/assets/images/ch09/fig-9-28.svg) | 保留 | 沿开关两条通路复核，接点 1 充电、接点 2 构成 LC 振荡回路。 <!-- figure 9.7@1 341cb257519b4edd --> |
| [图 9-29](../../interactive-lecture/public/learn/assets/images/ch09/fig-9-29.svg) | 保留 | 检查四个时刻极板电荷与电流的交替极值，电场能与磁场能交替转换。 <!-- figure 9.7@2 f19a35427e21184a --> |
| [图 9-30](../../interactive-lecture/public/learn/assets/images/ch09/fig-9-30.svg) | 保留 | 依图示电流正向 i=dq/dt，电流相位超前电荷 π/2。 <!-- figure 9.7@3 c4072087352fcbc7 --> |
| [图 9-31](../../interactive-lecture/public/learn/assets/images/ch09/fig-9-31.svg) | 改图 | 重画反馈电路，明确可变电容与自感线圈并联，另一线圈通过互感反馈。 <!-- figure 9.7@4 85dd92d820e7ee6e --> |

### [9-8　简述非线性系统](http://127.0.0.1:8787/learn/textbook.html?ch=ch09&sec=9.8)

**探究图**　以弧度计算 θ/sinθ−1，零角由极限取零，量度回复力近似的偏差。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 9-32](../../interactive-lecture/public/learn/assets/images/ch09/fig-9-32.svg) | 保留 | 区分转动与摆动，角度回卷造成的 2π 跳变不代表运动不连续。 <!-- figure 9.8@1 a33dba295710ea28 --> |
| [图 9-33](../../interactive-lecture/public/learn/assets/images/ch09/fig-9-33.svg) | 保留 | 相平面 P 点速度正、加速度负，状态沿轨道顺时针向右下方移动。 <!-- figure 9.8@2 9e626623eaa6d13c --> |
| [图 9-34](../../interactive-lecture/public/learn/assets/images/ch09/fig-9-34.svg) | 保留 | 核对单摆分界轨道在 ±π 处归零、θ=0 时归一化速率为 2。 <!-- figure 9.8@3 04a8e406f105551e --> |
| [图 9-35](../../interactive-lecture/public/learn/assets/images/ch09/fig-9-35.svg) | 保留 | 对照受迫方程与积分轨迹，注明相角回卷，仅凭有限轨迹无法证明混沌。 <!-- figure 9.8@4 c6b18934db67dde8 --> |

<a id="fig-ch10"></a>

## 第 10 章　波动

### [10-1　机械波的几个概念](http://127.0.0.1:8787/learn/textbook.html?ch=ch10&sec=10.1)

**探究图**　保持波速 12 m/s，频率增大时波长反比缩短。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 10-1](../../interactive-lecture/public/learn/assets/images/ch10/fig-10-1.svg) | 保留 | 横波振动与传播垂直，纵波密部与疏部对应点间距的局部极小和极大。 <!-- figure 10.1@1 e9433670c5536357 --> |
| [图 10-2](../../interactive-lecture/public/learn/assets/images/ch10/fig-10-2.svg) | 改图 | 重画平面波及球面波，波线垂直于波面，突出最前沿的波面。 <!-- figure 10.1@2 d651d0c5070feec4 --> |

### [10-2　平面简谐波的波函数](http://127.0.0.1:8787/learn/textbook.html?ch=ch10&sec=10.2)

**探究图**　右行波同一瞬间 x=1 m 与 3 m 处分别向上和向下运动。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 10-3](../../interactive-lecture/public/learn/assets/images/ch10/fig-10-3.svg) | 改图 | 分别按 1、2、3 倍波数重算三分量，实线逐点取带符号位移之和。 <!-- figure 10.2@1 ab7cc201080808d0 --> |
| [图 10-4](../../interactive-lecture/public/learn/assets/images/ch10/fig-10-4.svg) | 改图 | 重画初相为零的右行波，将 Q、P 的平衡位置与瞬时位移分开标记。 <!-- figure 10.2@2 664c31cc3099ef44 --> |
| [图 10-5](../../interactive-lecture/public/learn/assets/images/ch10/fig-10-5.svg) | 改图 | 重画五个位置的振动，峰到达相邻 λ/4 处晚 T/4，到 λ 处晚一个周期。 <!-- figure 10.2@3 3cfe33a52428d0b5 --> |
| [图 10-6](../../interactive-lecture/public/learn/assets/images/ch10/fig-10-6.svg) | 保留 | 对照两时刻的同一波峰与同一时刻的相邻波谷，分别读取 uΔt 与 λ。 <!-- figure 10.2@4 447161790f324e6c --> |
| [图 10-7](../../interactive-lecture/public/learn/assets/images/ch10/fig-10-7.svg) | 改图 | 重画波形平移，标记点都落在同一波峰上，区分波峰运动与质元运动。 <!-- figure 10.2@5 1b4289163146807d --> |
| [例题插图 6](../../interactive-lecture/public/learn/assets/images/ch10/fig-10-8.svg) | 保留 | 由例题波函数核对 t=1 s 时 x=0.5 m 为波峰，空间周期为 2 m。 <!-- figure 10.2@6 b4d0fe49910dd384 --> |
| [例题插图 7](../../interactive-lecture/public/learn/assets/images/ch10/fig-10-9.svg) | 保留 | 由同一波函数核对 x=0.5 m 处在 t=1 s 达正峰，时间周期为 2 s。 <!-- figure 10.2@7 98829e90e2fa060b --> |
| [例题插图 8](../../interactive-lecture/public/learn/assets/images/ch10/fig-10-10.svg) | 改图 | 按例题重画 C、B、A、D，依次相隔 8、5、9 m，传播沿正轴。 <!-- figure 10.2@8 c51a5de689305c58 --> |

### [10-3　波的能量 能流密度](http://127.0.0.1:8787/learn/textbook.html?ch=ch10&sec=10.3)

**探究图**　远离点声源时强度按距离平方反比减弱，距离加倍强度降为四分之一。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 10-11](../../interactive-lecture/public/learn/assets/images/ch10/fig-10-11.svg) | 保留 | 杆元两端分别移 y、y+dy 后，长度从 dx 变为 dx+dy。 <!-- figure 10.3@1 8ce68e9bc901b4b9 --> |
| [图 10-12](../../interactive-lecture/public/learn/assets/images/ch10/fig-10-12.svg) | 改图 | 重画能量通过截面 S 的柱体，区分瞬时能流 wSu 与其时间平均。 <!-- figure 10.3@2 dd4b1f729e9c988f --> |

### [10-4　惠更斯原理 波的衍射和干涉](http://127.0.0.1:8787/learn/textbook.html?ch=ch10&sec=10.4)

**探究图**　第二源超前 π/2，在多走 λ/4 后相位追平，两波合振幅达 2 mm。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 10-14](../../interactive-lecture/public/learn/assets/images/ch10/fig-10-14.svg) | 保留 | 检查等时子波半径 uΔt，圆弧及平面包络给出下一波面。 <!-- figure 10.4@1 108b9155476caffb --> |
| [图 10-15](../../interactive-lecture/public/learn/assets/images/ch10/fig-10-15.svg) | 保留 | 同一介质缝前后波面间距不变，缝后波面向几何阴影区域展开。 <!-- figure 10.4@2 ad4ae22f81f596b2 --> |
| [图 10-17](../../interactive-lecture/public/learn/assets/images/ch10/fig-10-17.svg) | 保留 | 复核同号脉冲重叠时峰高相加，异号完全重叠时抵消，相遇后各自传播。 <!-- figure 10.4@3 6909aba8a27f092f --> |
| [图 10-18](../../interactive-lecture/public/learn/assets/images/ch10/fig-10-18.svg) | 补图 | 补画双源干涉。按间距 3.2λ 绘制等波程差双曲线，区分同相、反相与完全抵消条件。 <!-- figure 10.4@4 b65b35f14ae1ed3a --> |
| [图 10-19](../../interactive-lecture/public/learn/assets/images/ch10/fig-10-19.svg) | 保留 | 同相双源中垂线到两源等距，同类波面相遇时加强。 <!-- figure 10.4@5 8a719842545e44d1 --> |
| [图 10-20](../../interactive-lecture/public/learn/assets/images/ch10/fig-10-20.svg) | 保留 | 对照两路长度 r₁、r₂ 与传播造成的相位延迟，合相位差还取决于初相。 <!-- figure 10.4@6 e6b1ef4e6b34107d --> |
| [例题插图 7](../../interactive-lecture/public/learn/assets/images/ch10/fig-10-21.svg) | 改图 | 按 15、20、25 m 重画直角三角形，例题波程差为 100 个波长。 <!-- figure 10.4@7 2a9d7adf5f6ac2d0 --> |

### [10-5　驻波](http://127.0.0.1:8787/learn/textbook.html?ch=ch10&sec=10.5)

**探究图**　三次谐波在 0、0.5、1.0、1.5 m 处为位移节点。

**互动实验：驻波的形成、测量与应用**　核对驻波实验中的两反向分量、包络、节点和边界模式。等幅同相反向行波满足 y=2A cos(kx)cos(ωt)，相邻热斑间隔取半波长。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 10-22](../../interactive-lecture/public/learn/assets/images/ch10/fig-10-22.svg) | 保留 | 音叉供能、砝码提供弦张力，弦上实虚线为相隔半周期的形状。 <!-- figure 10.5@1 dc3221c7a834d60b --> |
| [图 10-23](../../interactive-lecture/public/learn/assets/images/ch10/fig-10-23.svg) | 改图 | 重画两端固定弦的一至四个波腹，端点及内部节点始终不动。 <!-- figure 10.5@2 6faae37435272789 --> |
| [图 10-24](../../interactive-lecture/public/learn/assets/images/ch10/fig-10-24.svg) | 改图 | 重画相反传播的等幅波，五个时刻核对节点位于奇数倍 λ/4 处。 <!-- figure 10.5@3 61ec8f076e946b00 --> |
| [图 10-25](../../interactive-lecture/public/learn/assets/images/ch10/fig-10-25.svg) | 保留 | 固定弦有效长度容纳 n 个半波长，复核前三阶波形。 <!-- figure 10.5@4 4a6980066f57c85e --> |
| [图 10-26](../../interactive-lecture/public/learn/assets/images/ch10/fig-10-26.svg) | 保留 | 闭管封闭端为位移节点、开放端为位移腹，依次容纳 1、3、5 个四分之一波长。 <!-- figure 10.5@5 fde0584de52706da --> |
| [图 10-27](../../interactive-lecture/public/learn/assets/images/ch10/fig-10-27.svg) | 保留 | 比较同基频三组振幅谱，依次为纯基频、含偶次谐波、仅含奇次谐波。 <!-- figure 10.5@6 3618e2e8231dce1e --> |
| [例题插图 7](../../interactive-lecture/public/learn/assets/images/ch10/fig-10-28.svg) | 改图 | 重画阻抗增大的界面，位移反射反相，等幅反射还需另作假设。 <!-- figure 10.5@7 3d8fea26d1124144 --> |

### [10-6　多普勒效应](http://127.0.0.1:8787/learn/textbook.html?ch=ch10&sec=10.6)

**探究图**　接近与远离的源速均为 170 m/s 时，接收频率分别为 1360 和约 453 Hz。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 10-29](../../interactive-lecture/public/learn/assets/images/ch10/fig-10-29.svg) | 改图 | 重画静止源等距圆波面，观察者迎向源时接收波峰的频率提高。 <!-- figure 10.6@1 085b1ae09e3a9f90 --> |
| [图 10-30](../../interactive-lecture/public/learn/assets/images/ch10/fig-10-30.svg) | 补图 | 补画匀速移动声源五个等周期波峰，波前按发射时的圆心展开，前后间距分别为 0.6uT 与 1.4uT。 <!-- figure 10.6@2 ace4ee3850577e37 --> |
| [图 10-31](../../interactive-lecture/public/learn/assets/images/ch10/fig-10-31.svg) | 保留 | 对照源前进距离 vₛT 与波前传播距离 uT，前方波长为两者之差。 <!-- figure 10.6@3 44b5421482e9dfe2 --> |
| [例题插图 4](../../interactive-lecture/public/learn/assets/images/ch10/fig-10-32.svg) | 改图注 | 核对 A、观察者、B 速度为 0、30、60 m/s，声波从两侧相向传来。 <!-- figure 10.6@4 582f3ecbafc4724a --> |
| [例题插图 5](../../interactive-lecture/public/learn/assets/images/ch10/fig-10-33.svg) | 保留 | 按两次发声时的位置核对仰角，区分发声时间间隔与接收间隔。 <!-- figure 10.6@5 a894ba0aa68bd248 --> |
| [图 10-34](../../interactive-lecture/public/learn/assets/images/ch10/fig-10-34.svg) | 保留 | 波前圆半径垂直于马赫锥母线，由直角三角形得到 sinα=u/vₛ。 <!-- figure 10.6@6 1e2ff78dfed29056 --> |

### [10-7　平面电磁波](http://127.0.0.1:8787/learn/textbook.html?ch=ch10&sec=10.7)

**探究图**　同相电场与磁场的叉乘沿正 z 方向，瞬时能流与余弦平方成正比。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 10-36](../../interactive-lecture/public/learn/assets/images/ch10/fig-10-36.svg) | 保留 | 沿振荡回路到电偶极子的展开过程，检查两端带等量异号电荷。 <!-- figure 10.7@1 2cd677ebf6df212a --> |
| [图 10-37](../../interactive-lecture/public/learn/assets/images/ch10/fig-10-37.svg) | 保留 | 核对 LC 回路由线圈磁耦合驱动天线，两个回路电气隔离。 <!-- figure 10.7@2 fbe11905bccbac10 --> |
| [图 10-38](../../interactive-lecture/public/learn/assets/images/ch10/fig-10-38.svg) | 改图 | 按简谐点偶极子的推迟场重画三个时刻的电场线，电矩瞬时过零时空间中的场仍可不为零。 <!-- figure 10.7@3 133bda4a4e2cda13 --> |
| [图 10-39](../../interactive-lecture/public/learn/assets/images/ch10/fig-10-39.svg) | 改图 | 按轴对称电通量函数的等值线重画轴截面，在赤道每半个波长取样磁场，相邻符号反向，两侧方向相反。 <!-- figure 10.7@4 c78ca885f0293bf9 --> |
| [图 10-40](../../interactive-lecture/public/learn/assets/images/ch10/fig-10-40.svg) | 改图注 | 核对 Q 点 E 斜向右下、H 向纸内，叉乘径向向外，与正文负分量约定一致。 <!-- figure 10.7@5 b89322690d34e53e --> |
| [图 10-41](../../interactive-lecture/public/learn/assets/images/ch10/fig-10-41.svg) | 保留 | 沿正 x 方向采样，电场 y 分量与磁场 z 分量峰谷同位。 <!-- figure 10.7@6 f4505e52949e4f6d --> |
| [图 10-42](../../interactive-lecture/public/learn/assets/images/ch10/fig-10-42.svg) | 保留 | 电场向上、磁场朝读者，按右手定则能流向右。 <!-- figure 10.7@7 ad1901d257301e68 --> |
| [图 10-43](../../interactive-lecture/public/learn/assets/images/ch10/fig-10-43.svg) | 改图 | 检查真空波长对数轴由千米减至皮米，可见光带限于约 400 至 760 nm。 <!-- figure 10.7@8 5657deba42dede9f --> |

### [10-8　声波 超声波与次声波](http://127.0.0.1:8787/learn/textbook.html?ch=ch10&sec=10.8)

**探究图**　介质声速 1500 m/s，频率 3 MHz 对应波长 0.5 mm。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 10-44](../../interactive-lecture/public/learn/assets/images/ch10/fig-10-44.svg) | 补图 | 补画对数频率轴，标注典型可听频段 20 Hz 至 20 kHz，并区分频率范围和听觉阈值。 <!-- figure 10.8@1 5f81a4c35d6d1610 --> |
| [图 10-45](../../interactive-lecture/public/learn/assets/images/ch10/fig-10-45.svg) | 改图 | 重画超声 A 扫，发射与缺陷回波的时间差对应往返路径，求深度须除以 2。 <!-- figure 10.8@2 5e5d3feccb22f027 --> |

<a id="fig-ch11"></a>

## 第 11 章　光学

### [11-1　相干光](http://127.0.0.1:8787/learn/textbook.html?ch=ch11&sec=11.1)

**探究图**　相位在对称区间均匀分布时平均强度含 sinα/α 项，范围由零至 π 时从 4 降至 2。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 11-1](../../interactive-lecture/public/learn/assets/images/ch11/fig-11-1.svg) | 改图 | 重画两个独立光源的短波列，注明相位无规变化与长时间平均的关系。 <!-- figure 11.1@1 4c72bf16cf616d33 --> |
| [图 11-2](../../interactive-lecture/public/learn/assets/images/ch11/fig-11-2.svg) | 保留 | 核对油膜上表面一次反射和透入后反射再出射的路径，两束出射光平行。 <!-- figure 11.1@2 41e5730a0e656dd7 --> |
| [图 11-3](../../interactive-lecture/public/learn/assets/images/ch11/fig11_3_original.png) | 改图注 | 保留肥皂膜实拍，补充竖直膜上薄下厚和等厚条纹的读法。 <!-- figure 11.1@3 301cf21a7efbc5c9 --> |
| [图 11-4](../../interactive-lecture/public/learn/assets/images/ch11/fig-11-4.svg) | 改图 | 重画激光双缝，屏边强度曲线同时表现干涉细纹和有限缝宽的衍射包络。 <!-- figure 11.1@4 ea5dff05e662b77c --> |

### [11-2　杨氏双缝干涉 劳埃德镜](http://127.0.0.1:8787/learn/textbook.html?ch=ch11&sec=11.2)

**探究图**　λ=600 nm、屏距 2 m、缝距 0.3 mm 时，条纹间隔 4 mm。

**杨氏双缝干涉仿真器**　运行双缝 Canvas，补足 Δx 上边距并改用暗底波长示意条纹，提高采样密度。屏距 1 m，550 nm、0.25 mm 得 2.20 mm，400 nm、0.50 mm 得 0.80 mm。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 11-5](../../interactive-lecture/public/learn/assets/images/ch11/fig-11-5.svg) | 改图 | 重画等距照明两缝的光路，补上原文所指的屏上条纹图，明确深色代表强光。 <!-- figure 11.2@1 40aaf2a537d44353 --> |
| [图 11-6](../../interactive-lecture/public/learn/assets/images/ch11/fig-11-6.svg) | 保留 | B 靠近上缝一侧，故 r₂−r₁ 为正，θ 以中心轴为起点。 <!-- figure 11.2@2 7b809cb502974aa3 --> |
| [图 11-7](../../interactive-lecture/public/learn/assets/images/ch11/fig-11-7.svg) | 保留 | 同屏距、缝距下红光条纹较疏，两色光中央亮纹重合。 <!-- figure 11.2@3 e02e5e3fdfb51bb2 --> |
| [图 11-8](../../interactive-lecture/public/learn/assets/images/ch11/fig-11-8.svg) | 改图 | 按 4I₀cos²(πΔr/λ) 重画并加入完全不相干的 2I₀ 水平参照线。 <!-- figure 11.2@4 6c4ef28302a91b69 --> |
| [图 11-9](../../interactive-lecture/public/learn/assets/images/ch11/fig-11-9.svg) | 保留 | 检查真空和介质中波列在界面相位衔接，折射率 1.5 时介质内波长为原来的三分之二。 <!-- figure 11.2@5 166219cbe914e1dd --> |
| [例题插图 6](../../interactive-lecture/public/learn/assets/images/ch11/fig-11-10.svg) | 补图 | 为原文提到的图 11-10 补画云母片置于上缝前的光路，中央亮纹上移。 <!-- figure 11.2@6 bdbb6ec6769f570d --> |
| [图 11-11](../../interactive-lecture/public/learn/assets/images/ch11/fig-11-11.svg) | 改图 | 重画三组中央亮纹光路。等物屏距条件下，上方源点对应同等偏移的下方亮纹。 <!-- figure 11.2@7 5e8bcfedbb40dc8a --> |
| [图 11-12](../../interactive-lecture/public/learn/assets/images/ch11/fig-11-12.svg) | 改图 | 重画劳埃德镜，反射线延长线经过与实源镜面对称的虚源，另标接触点 L。 <!-- figure 11.2@8 6e990992af1d3965 --> |
| [例题插图 9](../../interactive-lecture/public/learn/assets/images/ch11/fig-11-13.svg) | 保留 | 湖面反射例题中 AB 垂直于直射波，等相位参考面使几何路程差化为 2h sinα。 <!-- figure 11.2@9 a0ac6b898cb5ea3c --> |

### [11-3　薄膜干涉](http://127.0.0.1:8787/learn/textbook.html?ch=ch11&sec=11.3)

**探究图**　一次反射反相，折射率 1.5、波长 600 nm 时膜厚 100 nm 亮、200 nm 暗。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 11-14](../../interactive-lecture/public/learn/assets/images/ch11/fig-11-14.svg) | 保留 | 核对薄膜内两段光程、表面反射和 CD 参考面，CD 垂直出射光。 <!-- figure 11.3@1 5ad7fd2035484348 --> |
| [图 11-15(b)](../../interactive-lecture/public/learn/assets/images/ch11/fig-11-15b.svg) | 保留 | 输入平行光的波面垂直于光路，倾斜方向在后焦面离轴点会聚。 <!-- figure 11.3@2 43e4c526446c75f4 --> |
| [例题插图 3](../../interactive-lecture/public/learn/assets/images/ch11/fig-11-16.svg) | 保留 | 对照空气、氟化镁、玻璃三层折射率，正入射两次反射都反相，相对相移中抵消。 <!-- figure 11.3@3 89360d53d10fa156 --> |
| [图 11-17](../../interactive-lecture/public/learn/assets/images/ch11/fig-11-17.svg) | 保留 | 核对入射角 22°、膜折射率 1.5 时膜内偏移与折射角，同倾角对应同一焦面半径。 <!-- figure 11.3@4 37a097df67cb3be0 --> |

### [11-4　劈尖 牛顿环 迈克耳孙干涉仪](http://127.0.0.1:8787/learn/textbook.html?ch=ch11&sec=11.4)

**探究图**　迈克耳孙光路往返，波长 600 nm 时镜移 150 nm 由亮变暗，300 nm 复亮。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 11-18(a)](../../interactive-lecture/public/learn/assets/images/ch11/fig-11-18.svg) | 保留 | 复核光源、准直透镜、45° 分光镜、劈尖和显微镜的光路，移除缺失子图的引用。 <!-- figure 11.4@1 647f193d80f11ff4 --> |
| [图 11-19](../../interactive-lecture/public/learn/assets/images/ch11/fig-11-19-optics.svg) | 保留 | 上下玻璃之间的空气层自接触端线性变厚，核对局部间隙 d 与末端 D。 <!-- figure 11.4@2 88efed4ae63a5575 --> |
| [图 11-21](../../interactive-lecture/public/learn/assets/images/ch11/fig-11-21.svg) | 改图 | 重画等厚线，空气层向右变厚时，待验下表面凹陷使条纹左移，凸起使之右移。 <!-- figure 11.4@3 45294c4f825869a9 --> |
| [图 11-22](../../interactive-lecture/public/learn/assets/images/ch11/fig-11-22.svg) | 改图 | 补画牛顿环截面及暗环。球心半径构成直角三角形，反射暗环半径随级次平方根增大。 <!-- figure 11.4@4 abe958e7acf42dea --> |
| [例题插图 5](../../interactive-lecture/public/learn/assets/images/ch11/fig-11-23.svg) | 补图 | 为图 11-23 补画球冠油膜截面和俯视图，按球冠几何由 250、500、750 nm 等厚线确定三条膜内亮环。 <!-- figure 11.4@5 7d3d364d2093afb4 --> |
| [图 11-24](../../interactive-lecture/public/learn/assets/images/ch11/fig-11-24.svg) | 改图 | 重画迈克耳孙光路，核对半透膜、补偿板所在臂及可动镜的移动方向。 <!-- figure 11.4@6 74e54393d4422af1 --> |
| [图 11-25](../../interactive-lecture/public/learn/assets/images/ch11/fig-11-25.svg) | 改图 | 重画等效光路，M₂′ 是 M₂ 关于分束面的镜像，往返几何路程差为两臂长度差绝对值的两倍。 <!-- figure 11.4@7 4729bc68d376ff43 --> |

### [11-5　光的衍射](http://127.0.0.1:8787/learn/textbook.html?ch=ch11&sec=11.5)

**探究图**　λ/b=0.1 时单缝第一暗纹半角约 5.74°。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 11-26](../../interactive-lecture/public/learn/assets/images/ch11/fig-11-26.svg) | 改图 | 重画单缝几何阴影及远场条纹，用平方根灰度显示弱旁瓣并在图注明示。 <!-- figure 11.5@1 a19d71b38c9a96f4 --> |
| [图 11-27(b)](../../interactive-lecture/public/learn/assets/images/ch11/fig-11-27.svg) | 保留 | 核对正五边形孔远场衍射图具有反演对称及五重旋转对称，注明对数强度。 <!-- figure 11.5@2 ccfe0a815c14204e --> |
| [图 11-28](../../interactive-lecture/public/learn/assets/images/ch11/fig-11-28.svg) | 改图 | 重画惠更斯面元的局部截面，θ 在法线与连接面元和 P 的射线之间量取。 <!-- figure 11.5@3 1974eba90bdf4ff9 --> |
| [图 11-29　(a)](../../interactive-lecture/public/learn/assets/images/ch11/fig-11-29-optics.svg) | 保留 | 对照有限距离的菲涅耳传播与透镜后焦面观察的夫琅禾费光路。 <!-- figure 11.5@4 bc60d30f5006bf7d --> |

### [11-6　夫琅禾费单缝衍射](http://127.0.0.1:8787/learn/textbook.html?ch=ch11&sec=11.6)

**探究图**　单缝归一化强度在无量纲位置约 1.43 处的第一次峰约占 4.72%。

**单缝夫琅禾费衍射仿真器**　运行单缝 Canvas，使用暗底条纹并增强弱旁瓣，强度曲线仍为线性刻度。核对两组中央宽度 5.50、14.00 mm 与一级零点 2.75、7.00 mm。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 11-30(a)](../../interactive-lecture/public/learn/assets/images/ch11/fig-11-30a.svg) | 改图 | 重画单缝实验，准直透镜与会聚透镜各司其职，轴上和离轴光分别到 O、Q。 <!-- figure 11.6@1 119b5d9a45d138b1 --> |
| [图 11-30(b)](../../interactive-lecture/public/learn/assets/images/ch11/fig-11-30b.svg) | 保留 | 核对归一化单缝曲线的整数零点与第一次峰 4.72%。 <!-- figure 11.6@2 14d58930e9aa206d --> |
| [图 11-31](../../interactive-lecture/public/learn/assets/images/ch11/fig-11-31.svg) | 改图 | 重画单缝上、下端到 Q 的光路，BC 垂直于倾斜光束，AC 就是 b sinθ。 <!-- figure 11.6@3 de55b28bd685cd34 --> |
| [图 11-32(a)](../../interactive-lecture/public/learn/assets/images/ch11/fig-11-32a.svg) | 改图 | 重画四个等宽半波带，分界点投影到 AC 将其四等分，相邻带对应点路程差为 λ/2。 <!-- figure 11.6@4 d5ba9b1c0bd9dd0e --> |
| [图 11-32(b)](../../interactive-lecture/public/learn/assets/images/ch11/fig-11-32b.svg) | 改图 | 重画三个半波带，两带相消后有剩余，强调不能据此确定精确的次极大。 <!-- figure 11.6@5 dde4343cc0f00749 --> |
| [例题插图 6](../../interactive-lecture/public/learn/assets/images/ch11/fig-11-33.svg) | 改图 | 按公路与波束轴夹角 15°、主瓣半角约 10.37° 重画，两个截距相差约 153.6 m。 <!-- figure 11.6@6 ce32b46291ace5c0 --> |

### [11-7　夫琅禾费圆孔衍射 光学仪器的分辨本领](http://127.0.0.1:8787/learn/textbook.html?ch=ch11&sec=11.7)

**探究图**　100 mm 孔径、550 nm 波长给出瑞利极限约 6.71 μrad。

**交互推导：圆孔衍射与爱里图样**　核对圆孔推导的贝塞尔强度与零点。首零点 3.8317 除以 π 给出 1.22，图样显示对弱环作增强。

**3D交互模拟：圆孔衍射与爱里图样**　核对圆孔三维实验使用的小角度第一暗环半径 1.22λf/D，双点源模式取两个横向错开的艾里强度之和。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 11-34(c)](../../interactive-lecture/public/learn/assets/images/ch11/fig-11-34c.svg) | 改图 | 重画圆孔后焦面，区分孔径 D、第一暗环直径 d 及半角 θ，正文改指在页的装置图和交互环系。 <!-- figure 11.7@1 d9e1ca872ebdc510 --> |
| [图 11-35](../../interactive-lecture/public/learn/assets/images/ch11/fig-11-35.svg) | 保留 | 两个互不相干的点源取强度和，间距等于一倍暗环半径时仍有浅谷。 <!-- figure 11.7@2 2a959a2d43a80029 --> |
| [例题插图 3](../../interactive-lecture/public/learn/assets/images/ch11/fig-11-36-print.webp) | 保留 | 保留望远镜观测站照片，按主镜口径 10.4 m 核对例题的理想角分辨率。 <!-- figure 11.7@3 50d2808d11c80e65 --> |

### [11-8　衍射光栅](http://127.0.0.1:8787/learn/textbook.html?ch=ch11&sec=11.8)

**探究图**　光栅周期 1 μm，波长 500 nm 的一级主极大位于 30°。

**交互实验：衍射光栅的主极强、缺级与分辨本领**　核对光栅实验按单缝包络乘多缝因子取强度。补充实验缝宽 a 与正文 b 对应，并注明观察第三级缺失还需让 d 大于 3λ。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 11-37(a)](../../interactive-lecture/public/learn/assets/images/ch11/fig-11-37.svg) | 保留 | 检查光栅图标尺，透明缝宽 b 与不透明宽度 b′ 相加等于相邻同名边缘间距 d。 <!-- figure 11.8@1 fa605de69066eac3 --> |
| [图 11-38](../../interactive-lecture/public/learn/assets/images/ch11/fig-11-38.svg) | 保留 | 核对光栅轴上和倾斜的平行衍射光分别聚焦于后焦面的 O、Q。 <!-- figure 11.8@2 5d62a2e8e520b936 --> |
| [图 11-39](../../interactive-lecture/public/learn/assets/images/ch11/fig-11-39-print.webp) | 保留 | 保留多缝实拍，核对 1、2、3 及 5、6、20 缝位置和主峰随缝数增加而变窄的趋势。 <!-- figure 11.8@3 96e04269ce0b4e48 --> |
| [图 11-40](../../interactive-lecture/public/learn/assets/images/ch11/fig-11-40.svg) | 改图 | 重画相邻光栅缝到后焦面 Q 的光路，标明应投影中心距 d 而非单缝宽 b。 <!-- figure 11.8@4 a45e4dfe7e3cfc3c --> |
| [图 11-41](../../interactive-lecture/public/learn/assets/images/ch11/fig-11-41.svg) | 保留 | 四缝干涉因子的三个零点位于 1/4、1/2、3/4，正文补充首个零点的正方形矢量闭合解释。 <!-- figure 11.8@5 905c0f50c89ec8f7 --> |
| [图 11-43](../../interactive-lecture/public/learn/assets/images/ch11/fig-11-43.svg) | 保留 | 核对五缝、d=3b 的图样，±3 级主极大与单缝一级暗纹重合而缺失。 <!-- figure 11.8@6 54df090e319f9082 --> |
| [图 11-44](../../interactive-lecture/public/learn/assets/images/ch11/fig-11-44.svg) | 改图 | 按 400 至 700 nm 波段重画三级谱带，二、三级重叠区对应光程差 1200 至 1400 nm。 <!-- figure 11.8@7 0efb76016960df1e --> |
| [图 11-45](../../interactive-lecture/public/learn/assets/images/ch11/fig-11-45.svg) | 保留 | 检查电子由阴极射向正阳极靶，X 射线从靶面出射。 <!-- figure 11.8@8 134c26c058157b08 --> |
| [图 11-46　(a)](../../interactive-lecture/public/learn/assets/images/ch11/fig-11-46-print.webp) | 保留 | 保留劳厄实验原图，检查准直束透过单晶，斑点记录在后方底片。 <!-- figure 11.8@9 0093cd840b0d4352 --> |
| [图 11-47](../../interactive-lecture/public/learn/assets/images/ch11/fig-11-47.svg) | 保留 | 掠射角从晶面量起，散射光额外路径 AE、EB 各长 d sinθ。 <!-- figure 11.8@10 883a0d9f015447b3 --> |
| [图 11-48](../../interactive-lecture/public/learn/assets/images/ch11/fig-11-48.svg) | 改图 | 重画 X 射线衍射仪，晶面转 θ、探测器对直通方向转 2θ，标明准直孔及探测位置。 <!-- figure 11.8@11 c0203c3675d676af --> |
| [图 11-49(a)](../../interactive-lecture/public/learn/assets/images/ch11/fig-11-49-print.webp) | 保留 | 保留 DNA 纤维衍射图，核对正文将亮斑解释为衍射证据，避免当作分子形状照片。 <!-- figure 11.8@12 499312864aa6f753 --> |

### [11-9　光的偏振性 马吕斯定律](http://127.0.0.1:8787/learn/textbook.html?ch=ch11&sec=11.9)

**探究图**　100 W/m² 自然光先经起偏器再经 45° 检偏器，出射为 25 W/m²。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 11-50(c)](../../interactive-lecture/public/learn/assets/images/ch11/fig-11-50c.svg) | 改图 | 重画纵波质点与导向槽，质点位移方向平行传播方向，旋转导向槽不能筛选偏振。 <!-- figure 11.9@1 83ee22a3239491b7 --> |
| [图 11-51](../../interactive-lecture/public/learn/assets/images/ch11/fig-11-51.svg) | 保留 | 检查自然光的两个正交分量，图中等强指统计平均，并无固定相位差。 <!-- figure 11.9@2 640891e54335479a --> |
| [图 11-52(d)](../../interactive-lecture/public/learn/assets/images/ch11/fig-11-52d.svg) | 改图 | 重画符号密度，突出垂直纸面的分量较强，注明符号不表示瞬时电场取值。 <!-- figure 11.9@3 00ec3dff097f9510 --> |
| [图 11-53](../../interactive-lecture/public/learn/assets/images/ch11/fig-11-53.svg) | 改图 | 重画理想起偏器，只有沿透振轴的分量通过，自然光平均强度减半。 <!-- figure 11.9@4 1b6ae1be08adb028 --> |
| [图 11-54](../../interactive-lecture/public/learn/assets/images/ch11/fig-11-54.svg) | 改图 | 重画两偏振片转角 0°、45°、90° 三种状态，强度比为 1、1/2、0。 <!-- figure 11.9@5 d8c456185820d5a4 --> |
| [图 11-55](../../interactive-lecture/public/learn/assets/images/ch11/fig-11-55.svg) | 改图 | 重画 OM 在 ON 上的正交投影，明确振幅乘余弦、强度乘余弦平方。 <!-- figure 11.9@6 fbc8a0007da200de --> |
| [图 11-56](../../interactive-lecture/public/learn/assets/images/ch11/fig-11-56.svg) | 改图 | 重画左右视图的线偏振分离，补充保偏银幕及该装置的适用类型。 <!-- figure 11.9@7 0f1ec2a991d86783 --> |

### [11-10　反射光和折射光的偏振](http://127.0.0.1:8787/learn/textbook.html?ch=ch11&sec=11.10)

**探究图**　空气与水中入射到同一玻璃，布儒斯特角分别约 56.3° 与 48.4°。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 11-57(b)](../../interactive-lecture/public/learn/assets/images/ch11/fig-11-57b.svg) | 改图 | 按折射率比 1.5 重画布儒斯特角入射，反射光仅含 s 分量且垂直于折射光。 <!-- figure 11.10@1 2f2eddfe68e67e6c --> |
| [图 11-58](../../interactive-lecture/public/learn/assets/images/ch11/fig-11-58.svg) | 保留 | 对照平行片堆，透射主光路逐片恢复原方向，界面反射逐步削弱透射束的 s 分量。 <!-- figure 11.10@2 df58ed867ba9c450 --> |
| [例题插图 3](../../interactive-lecture/public/learn/assets/images/ch11/fig-11-59.svg) | 改图 | 依两界面折射率重画水面与玻璃板。B 处法线偏转使板面倾角等于 i₂−r，约 11.82°。 <!-- figure 11.10@3 9e93046887ce53a5 --> |

### [11-11　双折射](http://127.0.0.1:8787/learn/textbook.html?ch=ch11&sec=11.11)

**探究图**　非常光有效折射率在波矢平行光轴时为 1.66，垂直时为 1.49。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 11-60(b)](../../interactive-lecture/public/learn/assets/images/ch11/fig-11-60b.svg) | 改图 | 重画单轴晶体截面与磨制端面，两切面垂直光轴，正入射时两波相速度相同。 <!-- figure 11.11@1 702257a44fe0b205 --> |
| [图 11-61(b)](../../interactive-lecture/public/learn/assets/images/ch11/fig-11-61b.svg) | 保留 | 核对负晶体内非常光能流偏向远离光轴一侧，平行端面出射后两束平行且振动正交。 <!-- figure 11.11@2 adfdaf35cc7ad6f1 --> |
| [图 11-62](../../interactive-lecture/public/learn/assets/images/ch11/fig-11-62.svg) | 改图 | 补画正、负单轴晶体对比。两子波面在光轴上相切，e 波面沿垂轴方向分别内缩、外扩。 <!-- figure 11.11@3 c586ebc5f9b3c226 --> |
| [图 11-63](../../interactive-lecture/public/learn/assets/images/ch11/fig-11-63.svg) | 改图 | 重画光轴正交、倾斜、平行界面三种惠更斯构图，椭圆切点到子波源连线仅在倾斜时偏离法线。 <!-- figure 11.11@4 30fc8e84998b9944 --> |
| [图 11-64](../../interactive-lecture/public/learn/assets/images/ch11/fig-11-64.svg) | 改图 | 重画克尔盒，沿光路标长度、沿场方向标间距，正交两轴各与电场成 45°。 <!-- figure 11.11@5 f74771d02396c929 --> |
| [图 11-65](../../interactive-lecture/public/learn/assets/images/ch11/fig11_65_original.png) | 保留 | 保留透明环光弹条纹，核对对称载荷位置与应力双折射说明，疏密不能直接换算为应力。 <!-- figure 11.11@6 9b5bc08f2db52c95 --> |

### [11-12　偏振光的干涉](http://127.0.0.1:8787/learn/textbook.html?ch=ch11&sec=11.12)

**探究图**　晶片光轴与起偏方向成 45° 时，正交检偏器后四分之一波片透过一半，半波片全透。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 11-66](../../interactive-lecture/public/learn/assets/images/ch11/fig-11-66.svg) | 改图 | 重画晶片的正、侧视图。α 从光轴起量，分解投影和纵向厚度 d 分开表示。 <!-- figure 11.12@1 50999d118e24958b --> |
| [图 11-67](../../interactive-lecture/public/learn/assets/images/ch11/fig-11-67.svg) | 改图 | 重画两偏振片及晶片位置。正视透振轴互相垂直，晶片光轴斜置。 <!-- figure 11.12@2 4fc917097a8c555f --> |
| [图 11-68](../../interactive-lecture/public/learn/assets/images/ch11/fig-11-68.svg) | 改图注 | 水平检偏时两投影等长反向，图注解释没有相移时相消。 <!-- figure 11.12@3 7d2f6341dcedff3b --> |
| [图 11-69](../../interactive-lecture/public/learn/assets/images/ch11/fig-11-69.svg) | 改图注 | 平行检偏时两投影同向，幅值分别为 A cos²θ 和 A sin²θ。 <!-- figure 11.12@4 ad3ad2d1b48f382a --> |
| [例题插图 5](../../interactive-lecture/public/learn/assets/images/ch11/fig-11-70.svg) | 保留 | 例题方解石光轴与两片正交透振轴各成 45°，两主轴分量等幅。 <!-- figure 11.12@5 075ee89ea56825b9 --> |

### [11-13　液晶](http://127.0.0.1:8787/learn/textbook.html?ch=ch11&sec=11.13)

**探究图**　理想扭曲向列盒在正交偏振片之间，转向 90° 全透、45° 透过一半。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 11-71(c)](../../interactive-lecture/public/learn/assets/images/ch11/fig-11-71c.svg) | 保留 | 相邻取向层的指向矢转过 60°，一整螺距对应 360°，双箭头符合无头尾性质。 <!-- figure 11.13@1 61e67400f28f6384 --> |
| [图 11-73](../../interactive-lecture/public/learn/assets/images/ch11/fig-11-73.svg) | 改图注 | 区分正交偏振片间的电控双折射和前文的扭曲向列盒，强调倾斜后透射量还受相移制约。 <!-- figure 11.13@2 91b38d00d9e1e9b1 --> |
| [图 11-74](../../interactive-lecture/public/learn/assets/images/ch11/fig-11-74.svg) | 改图注 | 红绿蓝各子像素独立控制通过量，图注区分液晶层调光与滤色层选色的作用。 <!-- figure 11.13@3 590ee087fd12ce58 --> |

### [11-14　几何光学](http://127.0.0.1:8787/learn/textbook.html?ch=ch11&sec=11.14)

**探究图**　薄透镜物距 −20 与 −15 对应像距 +20 与 +30，符号符合沿光传播方向为正的约定。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 11-76](../../interactive-lecture/public/learn/assets/images/ch11/fig-11-76.svg) | 改图 | 重画光纤传像束、等腰直角棱镜两次全反射及光纤内反射，入射角从法线量取。 <!-- figure 11.14@1 4c1a953404a63bc1 --> |
| [图 11-80](../../interactive-lecture/public/learn/assets/images/ch11/fig-11-80-mirror.svg) | 改图 | 重画凹面镜两例，f=−10 cm，p 为 −30 与 −5 cm 时，p′ 分别为 −15 和 +10 cm。 <!-- figure 11.14@2 bcd6fa27a6e75835 --> |
| [图 11-81](../../interactive-lecture/public/learn/assets/images/ch11/fig-11-81.svg) | 改图注 | 凸面镜反射光发散，图注指出反向延长线交于镜后虚焦点。 <!-- figure 11.14@3 fb819e04fd5bac66 --> |
| [图 11-82](../../interactive-lecture/public/learn/assets/images/ch11/fig-11-82.svg) | 改图注 | 核对凸面镜实物成正立缩小虚像，像点在镜后顶点和焦点之间。 <!-- figure 11.14@4 7c4a3b6f48f067f3 --> |
| [图 11-83](../../interactive-lecture/public/learn/assets/images/ch11/fig-11-83.svg) | 改图注 | 球面法线经过球心，折射率增大时出射光向法线靠拢。 <!-- figure 11.14@5 cff6274d95158582 --> |
| [图 11-84](../../interactive-lecture/public/learn/assets/images/ch11/fig-11-84.svg) | 改图注 | 物点在轴上方，像点在轴下方，结合顶点光线判断放大率为负。 <!-- figure 11.14@6 a1cb09b372e983f2 --> |
| [图 11-85](../../interactive-lecture/public/learn/assets/images/ch11/fig-11-85.svg) | 改图注 | 核对球面折射两条特殊光线，一条出射过 F′，另一条入射过 F 后平行出射。 <!-- figure 11.14@7 95afde8f1d59b6fe --> |
| [图 11-86](../../interactive-lecture/public/learn/assets/images/ch11/fig-11-86.svg) | 改图注 | 补充 Q₁ 是第二面的虚物，虚线只延长第一面折射光，实际光路交于 Q₂。 <!-- figure 11.14@8 51800dea37cee95b --> |
| [图 11-87(a)](../../interactive-lecture/public/learn/assets/images/ch11/fig-11-87a.svg) | 保留 | 会聚透镜物在焦点外，过光心与平行主轴的两条光线出射后交于倒立实像顶端。 <!-- figure 11.14@9 56aacfd8111d06af --> |
| [图 11-87(b)](../../interactive-lecture/public/learn/assets/images/ch11/fig-11-87b.svg) | 保留 | 发散透镜出射光发散，反向延长线在物侧交于正立缩小的虚像。 <!-- figure 11.14@10 83f28c7a0b0f92b0 --> |
| [图 11-88](../../interactive-lecture/public/learn/assets/images/ch11/fig-11-88.svg) | 改图注 | 有向坐标下核对点 (−2,2) 与会聚透镜的竖直渐近线 p/\|f′\|=−1，发散透镜实物分支均为虚像。 <!-- figure 11.14@11 419f5b6e68f77d00 --> |
| [图 11-89](../../interactive-lecture/public/learn/assets/images/ch11/fig-11-89.svg) | 改图注 | 核对中间实像在目镜焦内、最终虚像在有限距离，提醒与下文放松观察的条件不同。 <!-- figure 11.14@12 5762ac919e6ebee2 --> |
| [图 11-90](../../interactive-lecture/public/learn/assets/images/ch11/fig-11-90.svg) | 改图 | 重画开普勒望远镜。物镜像方焦面与目镜物方焦面重合，焦距比 4 时，出射平行光倾角反向且约放大四倍。 <!-- figure 11.14@13 d7cd5b3cf15a245d --> |
| [图 11-91](../../interactive-lecture/public/learn/assets/images/ch11/fig-11-91.svg) | 改图注 | 同一物点的两条光线在感光面会聚，箭头与倒立实像相符。 <!-- figure 11.14@14 d5b52aca88e4369d --> |

<a id="fig-ch12"></a>

## 第 12 章　气体动理论

### [12-1　平衡态 理想气体物态方程 热力学第零定律](http://127.0.0.1:8787/learn/textbook.html?ch=ch12&sec=12.1)

**探究图**　恒容下摄氏温标先平移，27 °C 到 57 °C 读数为 100 到 110 kPa。

**P-V-T 状态曲面（Three.js）**　以 L、atm、K 标注一摩尔气体，三维状态方程与静态投影一致。静态图也列于下方图表。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 12-A](../../interactive-lecture/public/learn/assets/images/ch12/ideal-gas-isotherms.svg) | 改图 | 核对三维场景 p=0.08206T/V，静态图在 1 L 处三条曲线分别约为 24.6、32.8、41.0 atm。 <!-- figure 12.1@1 97d36682f7782f83 --> |
| [图 12-1](../../interactive-lecture/public/learn/assets/images/ch12/figure-12-1.svg) | 保留 | A、B 的水平投影对应体积。曲线上的点均为平衡态，没有暗示过程必为等温。 <!-- figure 12.1@2 6501bc24e3af7ee0 --> |
| [图 12-2(a)](../../interactive-lecture/public/learn/assets/images/ch12/figure-12-2-a.svg) | 保留 | 同一测温计依次接触 A、B，示意的是两次达到热平衡后的读数。 <!-- figure 12.1@3 dd61f598536e8bee --> |
| [图 12-2(b)](../../interactive-lecture/public/learn/assets/images/ch12/figure-12-2-b.svg) | 保留 | A、B 跨导热面温度相同，净热流为零，微观能量交换仍可存在。 <!-- figure 12.1@4 c402e914d97aa6fe --> |

### [12-2　物质的微观模型 统计规律性](http://127.0.0.1:8787/learn/textbook.html?ch=ch12&sec=12.2)

**探究图**　粒子数指数增加 2 时，相对涨落缩小到原来的十分之一。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 12-3](../../interactive-lecture/public/learn/assets/images/ch12/figure-12-3.svg) | 保留 | 平衡间距处合力过零，左侧排斥、右侧吸引，远处从负侧趋零。 <!-- figure 12.2@1 7268ac6887c9f263 --> |
| [图 12-4](../../interactive-lecture/public/learn/assets/images/ch12/figure-12-4-restored.webp) | 改图注 | 保留观测图。黑点为等时记录，点间折线不代表悬浮粒子的连续路径。 <!-- figure 12.2@2 9e0ae9818c2ae133 --> |
| [图 12-5](../../interactive-lecture/public/learn/assets/images/ch12/galton-board.svg) | 改图 | 按六次等概率二选一计数，七槽路径数之和为 64，中间一槽有 20 条路径。 <!-- figure 12.2@3 fa0c977b5afab479 --> |

### [12-3　理想气体的压强公式](http://127.0.0.1:8787/learn/textbook.html?ch=ch12&sec=12.3)

**探究图**　保持密度不变，速率加倍使压强变为四倍。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 12-6](../../interactive-lecture/public/learn/assets/images/ch12/wall-impulse.svg) | 改图 | 右壁面积 yz，碰撞前后法向动量相反，壁得冲量为正的两倍法向动量大小。 <!-- figure 12.3@1 2863e18d5665a105 --> |

### [12-4　理想气体分子的平均平动动能与温度的关系](http://127.0.0.1:8787/learn/textbook.html?ch=ch12&sec=12.4)

**探究图**　核对摩尔质量 g/mol 与 kg/mol 的换算，曲线按负二分之一次幂下降。

### [12-5　能量均分定理 理想气体的内能](http://127.0.0.1:8787/learn/textbook.html?ch=ch12&sec=12.5)

**探究图**　按五个有效自由度检验升温 40 K 得 831.4 J，降温时取负。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 12-7(a)](../../interactive-lecture/public/learn/assets/images/ch12/rigid-diatomic.svg) | 改图 | 质心到重核距离为轻核的一半，满足质量乘距离相等。 <!-- figure 12.5@1 0d5550e0950579d1 --> |
| [图 12-7(b)](../../interactive-lecture/public/learn/assets/images/ch12/fig-12-7b.svg) | 保留 | 绕分子轴转动不改变两点质量的位置，另两转轴均通过 C。 <!-- figure 12.5@2 50f8ff88a3c65064 --> |
| [图 12-8](../../interactive-lecture/public/learn/assets/images/ch12/stretch-mode.svg) | 改图 | 两等质量核相对固定质心对称伸缩，弹簧的回复力在压缩与伸长时反向。 <!-- figure 12.5@3 ecd1d3bc20e0aac8 --> |

### [12-6　麦克斯韦气体分子速率分布律](http://127.0.0.1:8787/learn/textbook.html?ch=ch12&sec=12.6)

**探究图**　以最概然速率归一，峰在 u=1，面积是概率。

**麦克斯韦速率分布仿真器**　按麦克斯韦分布三种特征速率的顺序核对标记。增加固定温度和摩尔质量的虚线对照，便于在同一组坐标下比宽度。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 12-9](../../interactive-lecture/public/learn/assets/images/ch12/molecular-speed-selector.svg) | 改图 | 标出盘间距和第二缝的转角，飞行时间 ℓ/v 与第一次对准的时间 θ/ω 相同。 <!-- figure 12.6@1 bb89f70c99ffbe2d --> |
| [图 12-10](../../interactive-lecture/public/learn/assets/images/ch12/velocity-histogram.svg) | 改图 | 柱高除去组距的影响，只有柱面积代表样本在该速率区间的占比。 <!-- figure 12.6@2 9b29d914b4d4410e --> |
| [图 12-11](../../interactive-lecture/public/learn/assets/images/ch12/figure-12-11.svg) | 保留 | 归一化速率下三个特征点为 1、2/√π、√(3/2)，峰在最左。 <!-- figure 12.6@3 4da76bc4692e1732 --> |
| [图 12-12](../../interactive-lecture/public/learn/assets/images/ch12/figure-12-12.svg) | 保留 | 氮气温度由 300 K 到 1200 K 时峰速加倍，峰高减半。 <!-- figure 12.6@4 a9cbf8e695cf8c17 --> |

### [12-7　玻耳兹曼能量分布律 等温气压公式](http://127.0.0.1:8787/learn/textbook.html?ch=ch12&sec=12.7)

**探究图**　高度每增加 8 km，压强衰减为之前的 1/e。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 12-13](../../interactive-lecture/public/learn/assets/images/ch12/figure-12-13.svg) | 保留 | 在两种温度下取相同地面密度，温度加倍时密度降至 1/e 的高度加倍。 <!-- figure 12.7@1 af216de545ea0bc1 --> |

### [12-8　分子的平均碰撞频率和平均自由程](http://127.0.0.1:8787/learn/textbook.html?ch=ch12&sec=12.8)

**探究图**　定温时压强翻倍，平均自由程减半。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 12-14](../../interactive-lecture/public/learn/assets/images/ch12/free-path.svg) | 改图 | 用相邻碰撞位置区分自由程、折线路程和端点位移。 <!-- figure 12.8@1 88985c69e76ba5cc --> |
| [图 12-15](../../interactive-lecture/public/learn/assets/images/ch12/collision-cross-section.svg) | 改图 | 两等大硬球擦边时球心距 d。侧视与端视都以 d 为碰撞半径。 <!-- figure 12.8@2 83206fc253e7a8ad --> |

### [12-9　气体的迁移现象](http://127.0.0.1:8787/learn/textbook.html?ch=ch12&sec=12.9)

**探究图**　右端由冷转热时热流由正转负，在 300 K 过零。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 12-16](../../interactive-lecture/public/learn/assets/images/ch12/shear-profile.svg) | 改图 | 流速沿 y，梯度沿 x。箭头端点共线表示速度梯度恒定。 <!-- figure 12.9@1 ebbae0b7c4c3d6d5 --> |
| [图 12-17](../../interactive-lecture/public/learn/assets/images/ch12/shear-transfer.svg) | 改图 | 左慢右快，右侧受力向下，左侧向上。受力箭头与流速箭头分色。 <!-- figure 12.9@2 5c7cf360399a67ee --> |
| [图 12-18](../../interactive-lecture/public/learn/assets/images/ch12/heat-flow.svg) | 改图 | 高温区在右侧，传热方向与正温度梯度相反。 <!-- figure 12.9@3 dd5e11e3b48d9e7a --> |
| [图 12-19](../../interactive-lecture/public/learn/assets/images/ch12/diffusion-flow.svg) | 改图 | 无外力、等温条件下，粒子从右侧高浓度区向左侧净扩散。 <!-- figure 12.9@4 c83c13f48d2d7bfa --> |

### [12-10　实际气体的范德瓦耳斯方程](http://127.0.0.1:8787/learn/textbook.html?ch=ch12&sec=12.10)

**探究图**　对压缩因子求导，最小值在 x=2+√2，低密度侧趋近 1。

**PhET 气体性质虚拟实验（科罗拉多大学官方仿真）**　外部 PhET 气体实验。核对实验主题和本节的联系，远程程序未纳入本地校验。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 12-20(a)](../../interactive-lecture/public/learn/assets/images/ch12/figure-12-20-a-hard-sphere.svg) | 保留 | 两球相切时球心距等于直径，虚线圈出另一球心不能进入的区域。 <!-- figure 12.10@1 f4c75c1515234c4f --> |
| [图 12-20(b)](../../interactive-lecture/public/learn/assets/images/ch12/hard-sphere-cell.svg) | 改图 | 立方格体积 d³ 只用于估计量级，区分几何占位和两体排除体积。 <!-- figure 12.10@2 5f4d7cea33f61b24 --> |
| [图 12-21](../../interactive-lecture/public/learn/assets/images/ch12/figure-12-21.svg) | 保留 | 内部各向吸引抵消，近壁缺少外侧邻居，合力指向内部。 <!-- figure 12.10@3 62368670faf112c3 --> |

<a id="fig-ch13"></a>

## 第 13 章　热力学基础

### [13-1　准静态过程功 热量](http://127.0.0.1:8787/learn/textbook.html?ch=ch13&sec=13.1)

**探究图**　体积从 10 L 增大，累计等温功按自然对数上升。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 13-1](../../interactive-lecture/public/learn/assets/images/ch13/piston-sand-load.svg) | 改图 | 从左至右移去一份砂，外压降低，重新平衡时活塞升高。 <!-- figure 13.1@1 4dd67e097b18e61c --> |
| [图 13-2(a)](../../interactive-lecture/public/learn/assets/images/ch13/figure-13-2-a-piston.svg) | 改图 | 按同一端面测活塞位移，消除原图将活塞厚度漏算在位移之外的问题。 <!-- figure 13.1@2 20649ae78e2852ee --> |
| [图 13-2(b)](../../interactive-lecture/public/learn/assets/images/ch13/expansion-work.svg) | 改图 | 小条位于 V₁ 到 V₂ 之间，膨胀方向向右，浅色面积从曲线一直延伸到横轴。 <!-- figure 13.1@3 09665b53eb5db818 --> |
| [图 13-3(a)](../../interactive-lecture/public/learn/assets/images/ch13/figure-13-3-a.svg) | 保留 | 环境温度高于系统，热量由环境传入系统 A。 <!-- figure 13.1@4 6127ed882e92bca2 --> |
| [图 13-3(b)](../../interactive-lecture/public/learn/assets/images/ch13/figure-13-3-b.svg) | 保留 | 系统温度高于环境，热量由 A 传向环境。 <!-- figure 13.1@5 c3ad7c8104c7e786 --> |

### [13-2　热力学第一定律 内能](http://127.0.0.1:8787/learn/textbook.html?ch=ch13&sec=13.2)

**探究图**　比较 8 至 12 L 的两条等温膨胀路线。纵坐标为 kPa，图中面积差单位为 J。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 13-4(a)](../../interactive-lecture/public/learn/assets/images/ch13/figure-13-4-a-state-paths.svg) | 改图 | 同两端点的两条膨胀路径，较高压强路径的功较大，两者的内能增量相同。 <!-- figure 13.2@1 129573f72e1b6875 --> |

### [13-3　理想气体的等容过程和等压过程摩尔热容](http://127.0.0.1:8787/learn/textbook.html?ch=ch13&sec=13.3)

**探究图**　两种定摩尔热容之差为 R，零温升无额外吸热。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 13-6](../../interactive-lecture/public/learn/assets/images/ch13/figure-13-6.svg) | 保留 | 等压路径为水平直线，阴影面积为 p(V₂−V₁)。 <!-- figure 13.3@1 dcf1e6f5e05ddbb7 --> |
| [图 13-7](../../interactive-lecture/public/learn/assets/images/ch13/molecular-heat-capacity.svg) | 改图 | 热容按平动、转动和振动逐级增加，三条平台高度之比为 3∶5∶7，避免用示意图断言氢气的激发温度。 <!-- figure 13.3@2 6f24e7fe3e069185 --> |
| [图 13-8(b)](../../interactive-lecture/public/learn/assets/images/ch13/lattice-heat-capacity.svg) | 改图 | 原银热容线难辨且高温参考线弯曲，改用德拜模型积分并写明量纲和假设。 <!-- figure 13.3@3 f1b037344a948376 --> |

### [13-4　理想气体的等温过程与绝热过程](http://127.0.0.1:8787/learn/textbook.html?ch=ch13&sec=13.4)

**探究图**　绝热膨胀降温，体积比等于 1 时回到 300 K。

**P-V 图热力学过程模拟器**　改正 bar 与 atm 的换算，面积从零压开始，压缩时沿实际路径闭合。限制端点始终在图幅内。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 13-10(b)](../../interactive-lecture/public/learn/assets/images/ch13/adiabatic-work.svg) | 改图 | 取 γ=1.4，按 pV^γ 恒定生成下降的绝热线，阴影表示膨胀功。 <!-- figure 13.4@1 2c7b6934a290aa9e --> |
| [图 13-11](../../interactive-lecture/public/learn/assets/images/ch13/compare-paths.svg) | 补图 | 按同一初态的幂律画等温和绝热过程，V=4 L 时分别为 2 和 1.26 bar。 <!-- figure 13.4@2 a632da4569ed0cce --> |
| [例题插图 3](../../interactive-lecture/public/learn/assets/images/ch13/figure-13-12.svg) | 改图注 | 体积压至十分之一，等温与绝热的压强比分别为 10 与 10^1.41。 <!-- figure 13.4@3 93cb7b091bcd200d --> |

### [13-5　循环过程 卡诺循环](http://127.0.0.1:8787/learn/textbook.html?ch=ch13&sec=13.5)

**探究图**　热源固定在 600 K，冷源 300 K 时输出 500 J，升至 450 K 输出减半。

**卡诺循环四冲程动画**　两条等温线和两条绝热线按同一组端点衔接，循环顺时针，冷热源温度比 1/2。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 13-15(a)](../../interactive-lecture/public/learn/assets/images/ch13/figure-13-15-a.svg) | 保留 | A 到 B 体积增加，面积取正号。 <!-- figure 13.5@1 977badeca6856c7b --> |
| [图 13-15(b)](../../interactive-lecture/public/learn/assets/images/ch13/figure-13-15-b.svg) | 保留 | 同一曲线反向走，体积减小，功的绝对值相同、符号相反。 <!-- figure 13.5@2 8e331e3295ca6ff8 --> |
| [图 13-16](../../interactive-lecture/public/learn/assets/images/ch13/figure-13-16.svg) | 保留 | 上支向右、下支向左，顺时针包围的面积为正的净输出功。 <!-- figure 13.5@3 8b58a9b0d96b774e --> |
| [图 13-B](../../interactive-lecture/public/learn/assets/images/heat-engine.svg) | 保留 | 热机从热源一吸热，向热源二排热，输入与排出之差为功。 <!-- figure 13.5@4 90905390b91047dc --> |
| [图 13-17(b)](../../interactive-lecture/public/learn/assets/images/ch13/steam-cycle.svg) | 改图 | 补出给水泵和冷凝器的能量去向，闭合工质回路。净功须扣泵功。 <!-- figure 13.5@5 6e4fc27889f7b218 --> |
| [例题插图 6](../../interactive-lecture/public/learn/assets/images/ch13/figure-13-otto-cycle.svg) | 保留 | 奥托循环中 B→C 与 D→A 等容，两条绝热线的压缩比一致。 <!-- figure 13.5@6 f2bd5d91a32eed18 --> |
| [图 13-C](../../interactive-lecture/public/learn/assets/images/ch13/fig-13-carnot.svg) | 保留 | 核对两条等温线与两条绝热线的端点，V_D/V_A=V_C/V_B=2^(3/2)。 <!-- figure 13.5@7 794dab6bc038a81b --> |
| [图 13-20(b)](../../interactive-lecture/public/learn/assets/images/ch13/figure-13-20-b.svg) | 保留 | 高温吸热与低温排热都按大小标注，功箭头指向外界。 <!-- figure 13.5@8 28054f1d862c02fc --> |
| [图 13-21(b)](../../interactive-lecture/public/learn/assets/images/ch13/figure-13-21-b.svg) | 保留 | 反向循环中功箭头指向制冷机，高温端排热量大于低温端吸热量。 <!-- figure 13.5@9 d56f5a04a0dd3e83 --> |

### [13-6　热力学第二定律的表述卡诺定理](http://127.0.0.1:8787/learn/textbook.html?ch=ch13&sec=13.6)

**探究图**　热源升温时效率上限增大且始终小于 100%。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 13-22](../../interactive-lecture/public/learn/assets/images/ch13/clausius-kelvin.svg) | 改图 | 两台装置中低温热源的两笔 Q₂ 等量反向，无功回送是假设的反例。 <!-- figure 13.6@1 c5f0932c9fa652b8 --> |

### [13-7　相与相变　安德鲁斯实验](http://127.0.0.1:8787/learn/textbook.html?ch=ch13&sec=13.7)

**探究图**　平台两端蒸气分数为 0 和 1，中点为 1/2。

**交互实验：CO₂ 等温压缩**　外部 CO₂ 实验。核对图注中的平台、临界点和压缩方向，远程程序未纳入本地校验。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 13-T1](../../interactive-lecture/public/learn/assets/images/ch13/fig-13-t1.svg) | 保留 | 六条有向边逐一核对相态变化、吸热和放热。 <!-- figure 13.7@1 ed74c3aab918cba0 --> |
| [图 13-T2](../../interactive-lecture/public/learn/assets/images/ch13/figure-13-t2.svg) | 保留 | 平衡等温线在 290 K 出现共存平台，较小的约化体积对应液端。 <!-- figure 13.7@2 99d3eedd4547176a --> |

### [13-8　范德瓦耳斯等温线　临界点](http://127.0.0.1:8787/learn/textbook.html?ch=ch13&sec=13.8)

**探究图**　约化体积为 1 时，压强比为 1，斜率和二阶导数均为零。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 13-T3](../../interactive-lecture/public/learn/assets/images/ch13/figure-13-t3.svg) | 保留 | 265 K 等温线的三个交点中外侧两点才是共存端点。等面积由压强减平台压强的有符号积分给出。 <!-- figure 13.8@1 79d5b113b4cda8ee --> |

### [13-9　熵 熵增加原理](http://127.0.0.1:8787/learn/textbook.html?ch=ch13&sec=13.9)

**探究图**　正向传热总熵变非负，两热库同温时归零。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 13-23](../../interactive-lecture/public/learn/assets/images/ch13/carnot-partition.svg) | 改图 | 用绝热线作分隔，B–G′、C′–F 两条公共边相消，外边界恰有四段等温过程。 <!-- figure 13.9@1 70fb37b272300e90 --> |
| [图 13-24](../../interactive-lecture/public/learn/assets/images/ch13/carnot-staircase.svg) | 改图 | 把平滑闭合路径分解成窄条，每条的横边等温、竖边绝热，避免将示意面积当功。 <!-- figure 13.9@2 5781a820e2e10ad5 --> |
| [图 13-25](../../interactive-lecture/public/learn/assets/images/ch13/entropy-paths.svg) | 改图 | c₁ 从 A 到 B，c₂ 从 B 回 A。两段的积分相加为零，反向比较才得到相同熵差。 <!-- figure 13.9@3 996db801bbde93c7 --> |
| [例题插图 4](../../interactive-lecture/public/learn/assets/images/ch13/figure-13-26.svg) | 改图注 | 系统整体绝热，内部热从高温 A 流向低温 B，验证总熵增符号。 <!-- figure 13.9@4 d380767eacb74c4e --> |

### [13-10　热力学第二定律的统计意义](http://127.0.0.1:8787/learn/textbook.html?ch=ch13&sec=13.10)

**探究图**　计数比等于 1 时熵差为零，小于 1 时为负。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 13-28](../../interactive-lecture/public/learn/assets/images/ch13/microstate-count.svg) | 改图 | 图区分四个有标号的小球，左三右一的四种微观排列之一与表 13-5 对应。 <!-- figure 13.10@1 3df477cadc1f79cf --> |
| [图 13-29](../../interactive-lecture/public/learn/assets/images/ch13/convection-threshold.svg) | 补图 | 补出原文只有图号的低温差状态。箭头表示热流，便于与下幅液体的流动比较。 <!-- figure 13.10@2 56ad543fd249933f --> |
| [图 13-30](../../interactive-lecture/public/learn/assets/images/ch13/convection-rolls.svg) | 改图 | 上下表面热冷关系和交替涡旋方向一致，热处上升与冷处下沉分别标出。 <!-- figure 13.10@3 7a88b9d28f5d2491 --> |

### [13-11　信息熵简介（选读）](http://127.0.0.1:8787/learn/textbook.html?ch=ch13&sec=13.11)

**探究图**　p 与 1−p 对称，两端零，中心最大值 1 bit。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 13-31](../../interactive-lecture/public/learn/assets/images/ch13/fig-13-31.svg) | 保留 | 闸门选择快分子向左、慢分子向右，与假想实验中的选择规则一致。 <!-- figure 13.11@1 3432127fbe9b8308 --> |

<a id="fig-ch14"></a>

## 第 14 章　相对论

### [14-1　伽利略变换式 经典力学的绝对时空观](http://127.0.0.1:8787/learn/textbook.html?ch=ch14&sec=14.1)

**探究图**　伽利略变换的相对速度在同速时为零，超过时变号。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 14-1](../../interactive-lecture/public/learn/assets/images/ch14/galilean-shift.svg) | 改图 | 把两套坐标投到同一个截面，原点间距 vt 与剩余横坐标 x′ 相加。 <!-- figure 14.1@1 a07843dfdd16bed4 --> |

### [14-2　迈克耳孙–莫雷实验：没有测到预期的以太风](http://127.0.0.1:8787/learn/textbook.html?ch=ch14&sec=14.2)

**探究图**　核对假设以太风模型的二次曲线。30 km/s 对应预计移动 0.4 条。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 14-2(a)](../../interactive-lecture/public/learn/assets/images/ch14/figure-14-2-a.svg) | 保留 | 分束镜前后两臂的往返方向正确，两束返回光在同一观察端相遇。 <!-- figure 14.2@1 7cd9136dc8a492f8 --> |

### [14-3　狭义相对论的基本原理 洛伦兹变换式](http://127.0.0.1:8787/learn/textbook.html?ch=ch14&sec=14.3)

**探究图**　同向速度合成在 β=0 时为 0.8c，增加后始终低于 c。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 14-3](../../interactive-lecture/public/learn/assets/images/ch14/fig-14-3.svg) | 保留 | 按 β=0.5 核对两斜轴与事件 P 的平行投影，光线斜率为 1。 <!-- figure 14.3@1 c37883f8fcb02f6e --> |

### [14-4　狭义相对论的时空观](http://127.0.0.1:8787/learn/textbook.html?ch=ch14&sec=14.4)

**探究图**　1 s 固有时在 β=0.6 时读作 1.25 s。

**相对论时空效应实验室**　两条曲线互为倒数。纵轴扩充到 8 以完整容纳 β=0.99 的读数，去除容易误读的质量措辞。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 14-4](../../interactive-lecture/public/learn/assets/images/ch14/train-light.svg) | 改图 | 取 v=c/2，在后端第一次接收的时刻核对车移 L/6 和两路光程 L/3。 <!-- figure 14.4@1 5a5bce8ccd031736 --> |
| [图 14-5](../../interactive-lecture/public/learn/assets/images/ch14/train-lightning.svg) | 改图 | 与上一幅区别在于两端发射。让两束光等距传播，标出 O′ 接收 B 而 O 尚未接收的时刻。 <!-- figure 14.4@2 193eea06981b6010 --> |
| [图 14-6](../../interactive-lecture/public/learn/assets/images/ch14/length-simultaneous.svg) | 改图 | 同一比例尺，原长和同测长度之比 64∶48，突出同时测两端的条件。 <!-- figure 14.4@3 25375dc3cc20073e --> |
| [例题插图 4](../../interactive-lecture/public/learn/assets/images/ch14/tilted-rod.svg) | 改图 | 检验 45° 斜棒的纵分量不变，横分量减半，故正切变为 2。 <!-- figure 14.4@4 2fb1d6ee8d94ac19 --> |

### [14-5　光的多普勒效应](http://127.0.0.1:8787/learn/textbook.html?ch=ch14&sec=14.5)

**探究图**　远离时红移，接近时蓝移，静止时 500 THz。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 14-8](../../interactive-lecture/public/learn/assets/images/ch14/doppler-emissions.svg) | 改图 | 在探测器系分别标明两次发射时的传播距离，落在同一条距离轴上。 <!-- figure 14.5@1 601827ab943d4f5c --> |
| [图 14-9](../../interactive-lecture/public/learn/assets/images/ch14/fig14_09_redraw-trace.svg) | 改图注 | 夹角取发射时光从卫星到地面站的方向，避免把余弦符号取反。 <!-- figure 14.5@2 a8619c206e123f55 --> |

### [14-6　相对论性动量和能量](http://127.0.0.1:8787/learn/textbook.html?ch=ch14&sec=14.6)

**探究图**　扣除静能后从零起步，低动量展开为二次。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 14-10](../../interactive-lecture/public/learn/assets/images/ch14/figure-14-10.svg) | 保留 | 核对零速时 γ=1、0.9c 时 γ≈2.294 及接近光速的发散趋势。 <!-- figure 14.6@1 871999f394b32121 --> |
| [图 14-11](../../interactive-lecture/public/learn/assets/images/ch14/lithium-reaction.svg) | 改图 | 核对电荷数 4 和核子数 8，两个产物只在质心系中必然等大反向。 <!-- figure 14.6@2 8d592e243610e7d2 --> |
| [图 14-12](../../interactive-lecture/public/learn/assets/images/ch14/figure-14-12.svg) | 保留 | 三条边量纲都是能量，斜边为总能量，静止时动量边归零。 <!-- figure 14.6@3 6a1b2defbe66882d --> |

### [14-7　等离子体与受控核聚变](http://127.0.0.1:8787/learn/textbook.html?ch=ch14&sec=14.7)

**探究图**　仅垂直分量决定半径，2 T 对应约 5.22 mm。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 14-13](../../interactive-lecture/public/learn/assets/images/ch14/figure-14-13.svg) | 保留 | 相同磁通点数占据较小的随体截面，理想导电条件已说明。 <!-- figure 14.7@1 2efb034decc54ce9 --> |
| [图 14-14](../../interactive-lecture/public/learn/assets/images/ch14/figure-14-14.svg) | 改图注 | 螺旋的轴向速度有正负两向，注明轨迹是斜投影。 <!-- figure 14.7@2 fe0eee8cb2788622 --> |
| [图 14-15](../../interactive-lecture/public/learn/assets/images/ch14/magnetic-bottle.svg) | 改图 | 两端磁通管收窄，标注导引中心往返，提示反射条件与逃逸粒子。 <!-- figure 14.7@3 ab599a3a7f493099 --> |
| [图 14-16(b)](../../interactive-lecture/public/learn/assets/images/ch14/figure-14-16-b-scan.webp) | 保留 | 保留真实装置外观，外壳照片只用于识别设备。 <!-- figure 14.7@4 a0e2b23c0bf3ca70 --> |

### [14-8　广义相对论简介](http://127.0.0.1:8787/learn/textbook.html?ch=ch14&sec=14.8)

**探究图**　接收点升高给出负频移，下降给出正频移，弱场下近似线性。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 14-17](../../interactive-lecture/public/learn/assets/images/ch14/cabin-scale.svg) | 改图 | 惯性系的支持力向上，使人与体重计一起加速。 <!-- figure 14.8@1 13b851207db2aa29 --> |
| [图 14-18](../../interactive-lecture/public/learn/assets/images/ch14/cabin-ball.svg) | 改图 | 用等时取样比较两舱内的下落，位移比 1∶4∶9，注明局域条件。 <!-- figure 14.8@2 66bc713418115369 --> |
| [图 14-19](../../interactive-lecture/public/learn/assets/images/ch14/fig-14-19.svg) | 保留 | 把相同事件在惯性系的直线与加速系内下弯的轨迹对应起来。 <!-- figure 14.8@3 2e181281dcafc380 --> |
| [图 14-20](../../interactive-lecture/public/learn/assets/images/ch14/figure-14-20.svg) | 保留 | 实线向太阳偏折，虚线由观察方向反向延长到视位置。 <!-- figure 14.8@4 e4ee589fcaae6b0a --> |
| [图 14-21](../../interactive-lecture/public/learn/assets/images/ch14/fig-14-21.svg) | 保留 | 核对接收点半径较大、频率较低及传播方向。 <!-- figure 14.8@5 09d5aa77cf40dc6b --> |

<a id="fig-ch15"></a>

## 第 15 章　量子物理

### [15-1　黑体辐射 普朗克能量子假设](http://127.0.0.1:8787/learn/textbook.html?ch=ch15&sec=15.1)

**探究图**　核对维恩常数由 m·K 到 nm·K 的换算，6000 K 时约 483 nm。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 15-1](../../interactive-lecture/public/learn/assets/images/ch15/cavity-absorption.svg) | 改图 | 入射线沿孔口进入，逐次反射减弱，区分入射光的去向和腔壁热辐射。 <!-- figure 15.1@1 949ba70989ccf56a --> |
| [图 15-2(a)](../../interactive-lecture/public/learn/assets/images/ch15/figure-15-2-a.svg) | 保留 | 两种温度下按波长的谱峰约在 0.483 和 0.966 μm，标清单位。 <!-- figure 15.1@2 c6365cea07decf3a --> |
| [图 15-2(b)](../../interactive-lecture/public/learn/assets/images/ch15/figure-15-2-b.svg) | 保留 | 按频率的谱峰随 T 正比平移，与波长谱的极大值不直接互换。 <!-- figure 15.1@3 09d02f66d6f9bf16 --> |
| [图 15-3](../../interactive-lecture/public/learn/assets/images/ch15/ultraviolet-limit.svg) | 改图 | 用同一纵轴画 x² 和 x³/(exp x−1)，两式在低频渐近相同。 <!-- figure 15.1@4 eb08a964988afab8 --> |
| [图 15-4](../../interactive-lecture/public/learn/assets/images/ch15/quantized-energy.svg) | 改图 | 补齐各条等距水平能级，零能量在基态，间距 hν。 <!-- figure 15.1@5 a6e23bfd48405914 --> |
| [图 15-5](../../interactive-lecture/public/learn/assets/images/ch15/figure-15-5-scan.webp) | 保留 | 保留原书实验点与拟合曲线，读图时比较峰两侧趋势，不用于反推精密数据。 <!-- figure 15.1@6 f977f65d78f3d26a --> |

### [15-2　光电效应 光的波粒二象性](http://127.0.0.1:8787/learn/textbook.html?ch=ch15&sec=15.2)

**探究图**　横轴单位为 eV，每增加 1 eV 遏止电压增大 1 V。

**光电效应实验室**　扩展频率范围以覆盖铂的阈频。没有光电子时不再报零遏止电压，移去不完整的外电路。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 15-6](../../interactive-lecture/public/learn/assets/images/ch15/photoelectric-test.svg) | 改图 | 反偏时 A 电势低于 K，电子从受光的 K 出发，电压表并联。 <!-- figure 15.2@1 95c207636e0718e6 --> |
| [图 15-7](../../interactive-lecture/public/learn/assets/images/ch15/stopping-voltage.svg) | 改图 | 三条线均从各自的正阈频出发，斜率 h/e 相同，低频部分不延长。 <!-- figure 15.2@2 eabf2ac13a5274b9 --> |
| [图 15-8](../../interactive-lecture/public/learn/assets/images/ch15/figure-15-8-scan.webp) | 保留 | 保留钠的原始读数，按标示的 A、C 作差而非去拟合两个任意散点。 <!-- figure 15.2@3 04710ee1a30108a7 --> |
| [图 15-9](../../interactive-lecture/public/learn/assets/images/ch15/light-relay.svg) | 改图 | 标出光电流、驱动电流及衔铁受吸引的方向。 <!-- figure 15.2@4 b27e73a344fb8a3d --> |
| [图 15-10](../../interactive-lecture/public/learn/assets/images/ch15/figure-15-10.svg) | 保留 | 从 K 到五级打拿极再到 A，箭头表示电子倍增路线。 <!-- figure 15.2@5 fd1ba6136e5ba309 --> |

### [15-3　康普顿效应](http://127.0.0.1:8787/learn/textbook.html?ch=ch15&sec=15.3)

**探究图**　前向零移位，90° 增量 2.426 pm，背散射翻倍。

**交互演示：康普顿散射中的光子—电子碰撞**　核对入射波长单位、康普顿增量、反冲角的方向与零角时无反冲的条件。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 15-11](../../interactive-lecture/public/learn/assets/images/ch15/compton-setup.svg) | 改图 | 将测角圆弧中心固定在靶 C，零角为原入射方向。 <!-- figure 15.3@1 1cfdfd0ae5b10506 --> |
| [图 15-12](../../interactive-lecture/public/learn/assets/images/ch15/figure-15-12-restored.webp) | 保留 | 对照四组谱峰，移位峰向长波移动，保留原实验记录。 <!-- figure 15.3@2 85ab4ec85711b564 --> |
| [图 15-13(a)](../../interactive-lecture/public/learn/assets/images/ch15/compton-directions.svg) | 改图 | 设入射光子能量等于电子静能，按散射 60° 计算反冲角约 40.89°。 <!-- figure 15.3@3 d0ecad22ff0bcabf --> |
| [图 15-13(b)](../../interactive-lecture/public/learn/assets/images/ch15/compton-addition.svg) | 改图 | 采用同一组动量，反冲与光子动量的横向分量严格相消。 <!-- figure 15.3@4 ba9bd5d06b940d6f --> |
| [图 15-13(c)](../../interactive-lecture/public/learn/assets/images/ch15/figure-15-13-c.svg) | 保留 | 入射峰位于 λ₀，与下幅保留峰同一横轴位置。 <!-- figure 15.3@5 5a1a25cf2971bf54 --> |
| [图 15-13(d)](../../interactive-lecture/public/learn/assets/images/ch15/figure-15-13-d.svg) | 保留 | 移位峰在长波一侧，峰宽和强度只作示意。 <!-- figure 15.3@6 717312a182f46794 --> |

### [15-4　氢原子的玻尔理论](http://127.0.0.1:8787/learn/textbook.html?ch=ch15&sec=15.4)

**探究图**　从 n=2 电离需 3.4 eV，曲线只画到仍能电离的 360 nm。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 15-14](../../interactive-lecture/public/learn/assets/images/ch15/figure-15-14.svg) | 保留 | 核对 410.2、434、486.1、656.3 nm 四条线的排列和间距。 <!-- figure 15.4@1 58e684542ddaab8d --> |
| [图 15-15](../../interactive-lecture/public/learn/assets/images/ch15/gold-foil.svg) | 改图 | α 粒子在薄箔处散射，探测器绕靶转动，角度从入射正向计算。 <!-- figure 15.4@2 533d91fe2e107b7d --> |
| [图 15-16　(a)](../../interactive-lecture/public/learn/assets/images/ch15/rutherford-deflection.svg) | 改图 | 以单位立体角计数检验四次方反比角分布，按排斥双曲线画不同瞄准距离。 <!-- figure 15.4@3 746998cc039fe5fb --> |
| [图 15-17](../../interactive-lecture/public/learn/assets/images/ch15/classical-orbit.svg) | 改图 | 速度沿切线，电场力指向核，明确为经典假说。 <!-- figure 15.4@4 0302136a18507b25 --> |
| [图 15-18](../../interactive-lecture/public/learn/assets/images/ch15/classical-collapse.svg) | 改图 | 轨道沿箭头向内，辐射带走能量，螺距不作定量解释。 <!-- figure 15.4@5 3c10305b4f668c71 --> |
| [图 15-19](../../interactive-lecture/public/learn/assets/images/ch15/figure-15-19.svg) | 保留 | 玻尔半径取 1、4、9、16 倍，横轴同比例。 <!-- figure 15.4@6 592493f30a4d3909 --> |
| [图 15-20](../../interactive-lecture/public/learn/assets/images/ch15/hydrogen-series.svg) | 改图 | 按能量负值与电离限定位各级，箭头由高到低并按末态归系。 <!-- figure 15.4@7 c28b15945769fb1d --> |

### [15-5　弗兰克-赫兹实验](http://127.0.0.1:8787/learn/textbook.html?ch=ch15&sec=15.5)

**探究图**　匀强场中首次达到 4.9 eV 的距离占比随电压反比变化。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 15-21](../../interactive-lecture/public/learn/assets/images/ch15/fig-15-21.svg) | 保留 | 核对两组电源极性。电子由 F 经 G 至 P，外电路板极电流方向与电子相反。 <!-- figure 15.5@1 7517c8048cf95413 --> |
| [图 15-22](../../interactive-lecture/public/learn/assets/images/ch15/figure-15-22-restored.webp) | 改图注 | 相邻电流峰的横坐标差约 4.9 V，用差值消除接触电势的共同平移。 <!-- figure 15.5@2 a2f70fc9a19d8029 --> |

### [15-6　德布罗意波 实物粒子的二象性](http://127.0.0.1:8787/learn/textbook.html?ch=ch15&sec=15.6)

**探究图**　非相对论加速电压变为四倍，物质波长减半。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [例题插图 1](../../interactive-lecture/public/learn/assets/images/ch15/figure-15-23-24.svg) | 保留 | 虚线为闭合路径，起伏表示波的实部，分别计一个和四个完整周期。 <!-- figure 15.6@1 5df0e28a41ae3a7d --> |
| [图 15-25](../../interactive-lecture/public/learn/assets/images/ch15/figure-15-25.svg) | 保留 | θ 从靶指向电子枪的方向量起，保持与衍射公式一致。 <!-- figure 15.6@2 b5dc855bc2eea6ef --> |
| [图 15-26](../../interactive-lecture/public/learn/assets/images/ch15/figure-15-26-scan.webp) | 改图注 | 沿 50° 定向测电流，峰值对应约 54 V。 <!-- figure 15.6@3 b0b749861a38f08b --> |
| [图 15-27](../../interactive-lecture/public/learn/assets/images/ch15/davisson-planes.svg) | 改图 | 在同一图上区分表面周期 d 和法向面间距 D，角平分线为法线。 <!-- figure 15.6@4 83c9722f4c1da825 --> |
| [图 15-28](../../interactive-lecture/public/learn/assets/images/ch15/figure-15-28-scan.webp) | 保留 | 保留实际多晶衍射环，按束流方向辨认薄箔与底片的位置。 <!-- figure 15.6@5 d22effe024938f24 --> |
| [图 15-29](../../interactive-lecture/public/learn/assets/images/ch15/figure-15-29-scan.webp) | 保留 | 保留两种粒子的双缝记录，只比较条纹现象，不据此直接比较波长。 <!-- figure 15.6@6 76ce0bad1ef0e7ab --> |

### [15-7　不确定关系](http://127.0.0.1:8787/learn/textbook.html?ch=ch15&sec=15.7)

**探究图**　量纲换算后 1 nm 的位置标准差对应下限 0.5275×10⁻²⁵ kg·m/s。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 15-30](../../interactive-lecture/public/learn/assets/images/ch15/slit-uncertainty.svg) | 改图 | 图示第一暗纹与中央方向夹角，横向动量估计使用半宽。 <!-- figure 15.7@1 dcbefc65837f340c --> |

### [15-8　量子力学简介](http://127.0.0.1:8787/learn/textbook.html?ch=ch15&sec=15.8)

**探究图**　二阶定态在两壁和中央为零，两个等高峰，面积为 1。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 15-31](../../interactive-lecture/public/learn/assets/images/ch15/infinite-well.svg) | 改图 | 标明阱内外势能及两个端点的零边界条件。 <!-- figure 15.8@1 18e3df872a399074 --> |
| [图 15-32(a)](../../interactive-lecture/public/learn/assets/images/ch15/square-well-levels.svg) | 改图 | 原图缺线，按 1、4、9、16、25 的比例绘制能级，最低一级高于零点。 <!-- figure 15.8@2 743a8220b04fae9b --> |
| [图 15-32(b)](../../interactive-lecture/public/learn/assets/images/ch15/figure-15-32-c.svg) | 改图注 | 左右两列以每行独立零点对齐，波函数节点与密度零点一一对应。 <!-- figure 15.8@3 c9791ec010444fdd --> |
| [图 15-33](../../interactive-lecture/public/learn/assets/images/ch15/tunnel-barrier.svg) | 改图 | 标出同一能量贯穿三区，势垒内能量低于势能。 <!-- figure 15.8@4 64750d81aad81ecd --> |
| [图 15-34](../../interactive-lecture/public/learn/assets/images/ch15/matched-transmission.svg) | 改图 | 取 k=κ，按波函数及一阶导数连续拼接，透射区波长不变。 <!-- figure 15.8@5 8105d403a9952ed2 --> |

### [15-9　氢原子的量子理论简介](http://127.0.0.1:8787/learn/textbook.html?ch=ch15&sec=15.9)

**探究图**　球壳权重给出 u=1 的峰，补充无量纲轴标 a₀P(r)。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 15-35](../../interactive-lecture/public/learn/assets/images/ch15/spherical-angles.svg) | 改图 | 标清从 z 轴起算的极角和在水平面自正 x 轴起算的方位角。 <!-- figure 15.9@1 eae64b9293e02385 --> |
| [图 15-36](../../interactive-lecture/public/learn/assets/images/ch15/fig-15-36.svg) | 保留 | 核对 l=1、2 的矢量长度和允许投影数 3、5。 <!-- figure 15.9@2 6682fe794a53853b --> |
| [图 15-37](../../interactive-lecture/public/learn/assets/images/ch15/zeeman-triplet.svg) | 改图 | 按正文三条钙谱线补齐分裂图，区分横向和纵向观察及频率和波长间隔。 <!-- figure 15.9@3 a6f99bc71e490b77 --> |
| [图 15-38](../../interactive-lecture/public/learn/assets/images/ch15/spherical-element.svg) | 改图 | 分解成子午截面与俯视图，方位弧的半径为 r sinθ。 <!-- figure 15.9@4 a8fb2f4df48076d4 --> |
| [图 15-39](../../interactive-lecture/public/learn/assets/images/ch15/figure-15-39.svg) | 保留 | 径向密度的峰在 a₀，核处为零，峰高 4/e²。 <!-- figure 15.9@5 7d1839c9fd5608c6 --> |
| [图 15-40](../../interactive-lecture/public/learn/assets/images/ch15/hydrogen-density.svg) | 改图 | 用同一尺度画经典半径和按指数衰减的单位体积概率密度截面。 <!-- figure 15.9@6 cea63257b869a416 --> |

### [15-10　多电子原子中的电子分布](http://127.0.0.1:8787/learn/textbook.html?ch=ch15&sec=15.10)

**探究图**　两个同轨道电子的平均计数从 0 增至 2，可取非整数。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 15-41](../../interactive-lecture/public/learn/assets/images/ch15/figure-15-41.svg) | 保留 | 两项投影为 ±ℏ/2，不能把读数解释成自旋总大小。 <!-- figure 15.10@1 40b54351a60fffce --> |
| [图 15-42](../../interactive-lecture/public/learn/assets/images/ch15/stern-gerlach.svg) | 改图 | 非均匀场使银原子束分开，在场外沿末速度方向飞到屏上。 <!-- figure 15.10@2 71d127d502519bec --> |
| [图 15-43](../../interactive-lecture/public/learn/assets/images/ch15/shell-counts.svg) | 改图 | 原壳层线条缺失，以各层占据数比较氦、锂、氧、氖、钠和氯。 <!-- figure 15.10@3 78d28395df6bcd09 --> |
| [图 15-44](../../interactive-lecture/public/learn/assets/images/ch15/filling-order.svg) | 改图 | 以有序箭头连接填充次序，避开定量能级图的误解并提示例外。 <!-- figure 15.10@4 2e5c38a92fbdbda2 --> |

### [15-11　激光](http://127.0.0.1:8787/learn/textbook.html?ch=ch15&sec=15.11)

**探究图**　增益与损耗系数相等时强度比为 1。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 15-45](../../interactive-lecture/public/learn/assets/images/ch15/figure-15-45.svg) | 保留 | 高能级粒子自发跃迁到低能级，发射方向只取一种。 <!-- figure 15.11@1 26544c2706fc9f8b --> |
| [图 15-46](../../interactive-lecture/public/learn/assets/images/ch15/figure-15-46.svg) | 保留 | 入射光子被吸收，粒子由低能级跃迁至高能级。 <!-- figure 15.11@2 5938c95078dd1a19 --> |
| [图 15-47](../../interactive-lecture/public/learn/assets/images/ch15/figure-15-47.svg) | 保留 | 入射一光子，离开两同模光子，同时原子能量降低。 <!-- figure 15.11@3 17c693cd658d600d --> |
| [图 15-48](../../interactive-lecture/public/learn/assets/images/ch15/fig-15-48.svg) | 保留 | 出射示意线加粗，仅比较经反转介质后的强度。 <!-- figure 15.11@4 419a9f20dbadbd11 --> |
| [图 15-49](../../interactive-lecture/public/learn/assets/images/ch15/figure-15-49.svg) | 保留 | 相同简并度下热平衡上能级较少，两级总点数 13。 <!-- figure 15.11@5 e5745fd6750cb3b3 --> |
| [图 15-50](../../interactive-lecture/public/learn/assets/images/ch15/figure-15-50.svg) | 保留 | 粒子数反转后上能级较多，与前一图总点数相同。 <!-- figure 15.11@6 eff07785704a0a85 --> |
| [图 15-51](../../interactive-lecture/public/learn/assets/images/ch15/figure-15-51.svg) | 保留 | 泵浦、无辐射弛豫和受激发射三条路径分别对照能级顺序。 <!-- figure 15.11@7 57c315a77c7e2f56 --> |
| [图 15-52](../../interactive-lecture/public/learn/assets/images/ch15/figure-15-52.svg) | 保留 | 部分透射镜提供输出，斜向光逸出，腔长标在两镜之间。 <!-- figure 15.11@8 0fb1efe9b87a6c6d --> |
| [图 15-53](../../interactive-lecture/public/learn/assets/images/ch15/figure-15-53.svg) | 保留 | 区分电极和端镜，左侧部分透光镜为输出侧。 <!-- figure 15.11@9 29f024915e5c3993 --> |
| [图 15-54](../../interactive-lecture/public/learn/assets/images/ch15/helium-neon-transfer.svg) | 改图 | 按氖上下能级能量差约 1.96 eV 画红光通道，明确省略基态以上的大段刻度。 <!-- figure 15.11@10 03648e2498ecbbbc --> |
| [图 15-55](../../interactive-lecture/public/learn/assets/images/ch15/figure-15-55.svg) | 保留 | 氙灯的泵浦方向指向红宝石棒，输出方向沿腔轴。 <!-- figure 15.11@11 c8c428502324dda7 --> |

### [15-12　半导体](http://127.0.0.1:8787/learn/textbook.html?ch=ch15&sec=15.12)

**探究图**　热平衡下随施主浓度升高，少数载流子浓度下降，本征端点为 1。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 15-56](../../interactive-lecture/public/learn/assets/images/ch15/fig-15-56.svg) | 保留 | 基态 −13.6 eV、第一激发态 −3.4 eV，电离阈值为零。 <!-- figure 15.12@1 b7e023c314ef6477 --> |
| [图 15-57(a)](../../interactive-lecture/public/learn/assets/images/ch15/figure-15-57-a.svg) | 保留 | 每个孤立 s 轨道向小间距方向分裂成两支。 <!-- figure 15.12@2 42d3d7cdaf9452f7 --> |
| [图 15-57(b)](../../interactive-lecture/public/learn/assets/images/ch15/figure-15-57-b.svg) | 保留 | 五原子模型每组五支，省略自旋简并。 <!-- figure 15.12@3 4e80adcfd3c0aba2 --> |
| [图 15-57(c)](../../interactive-lecture/public/learn/assets/images/ch15/figure-15-57-c.svg) | 保留 | 原子数很大时画出密集分支所在区间，不暗示禁带也有态。 <!-- figure 15.12@4 66248fea326c1655 --> |
| [图 15-58　(a)](../../interactive-lecture/public/learn/assets/images/ch15/fig-15-58.svg) | 保留 | 分清部分填充的能带与零温本征半导体的满带和空带。 <!-- figure 15.12@5 e3e8dd7b27c76f9f --> |
| [图 15-59](../../interactive-lecture/public/learn/assets/images/ch15/pair-creation.svg) | 改图 | 导带电子与价带空穴成对出现，带隙在两带边之间量取。 <!-- figure 15.12@6 90b506ad60c265d7 --> |
| [图 15-60(a)](../../interactive-lecture/public/learn/assets/images/ch15/ge-bonds.svg) | 改图 | 中心原子与四个相邻原子成键，强调投影图与实际四面体结构的差别。 <!-- figure 15.12@7 45bfe746bd293eee --> |
| [图 15-60(b)](../../interactive-lecture/public/learn/assets/images/ch15/ge-vacancy.svg) | 改图 | 对照成对电子，标出脱离的电子和原位的空穴。 <!-- figure 15.12@8 a020295064c04575 --> |
| [图 15-61](../../interactive-lecture/public/learn/assets/images/ch15/silicon-donor.svg) | 改图 | 砷取代硅后四键仍在，标出正施主离子与第五个电子。 <!-- figure 15.12@9 b4e0a9412a2257f3 --> |
| [图 15-62](../../interactive-lecture/public/learn/assets/images/ch15/donor-level.svg) | 改图 | 补出导带底稍下方的施主能级及热激发方向。 <!-- figure 15.12@10 c33e5612f6a21f37 --> |
| [图 15-63](../../interactive-lecture/public/learn/assets/images/ch15/germanium-acceptor.svg) | 改图 | 硼受主俘获电子后带负电，示意可移动的空穴在邻近键中。 <!-- figure 15.12@11 4aa12af24c429aa1 --> |
| [图 15-64](../../interactive-lecture/public/learn/assets/images/ch15/acceptor-level.svg) | 改图 | 补出价带顶略上方的受主能级及从价带来的电子。 <!-- figure 15.12@12 18d8994ce7a36cbc --> |
| [图 15-65](../../interactive-lecture/public/learn/assets/images/ch15/diode-rectification.svg) | 改图 | 原图只剩坐标格，用无量纲理想二极管方程画过原点、反偏趋于负饱和的曲线。 <!-- figure 15.12@13 91d21c5eadf744dc --> |
| [图 15-66(a)](../../interactive-lecture/public/learn/assets/images/ch15/pn-diffusion.svg) | 改图 | 空穴由 p 侧向右扩散，电子反向扩散。 <!-- figure 15.12@14 d62e1a5003c68735 --> |
| [图 15-66(b)](../../interactive-lecture/public/learn/assets/images/ch15/pn-fixed-charges.svg) | 改图 | 区分固定离子与载流子，内建场自 n 指向 p。 <!-- figure 15.12@15 ba4ef33d8ac3a93f --> |
| [图 15-66(c)](../../interactive-lecture/public/learn/assets/images/ch15/pn-potential.svg) | 改图 | 按对称突变结分段抛物线画电势，结外斜率为零，结内电势向右升高。 <!-- figure 15.12@16 6716f838b6b28003 --> |
| [图 15-67](../../interactive-lecture/public/learn/assets/images/ch15/figure-15-67.svg) | 保留 | 光生电子移向 n，空穴移向 p，开路极性与外端标记一致。 <!-- figure 15.12@17 84663bbe0aa053b0 --> |

### [15-13　超导电性](http://127.0.0.1:8787/learn/textbook.html?ch=ch15&sec=15.13)

**探究图**　零温截距 80 mT，在 4 K 为 60 mT，8 K 为零。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 15-68](../../interactive-lecture/public/learn/assets/images/ch15/figure-15-68-scan.webp) | 保留 | 保留汞的低温测量图，转变温度约 4.2 K。 <!-- figure 15.13@1 ed35190719e02d50 --> |
| [图 15-69](../../interactive-lecture/public/learn/assets/images/ch15/critical-field.svg) | 改图 | 核对零温截距、临界温度截距、半温时的 3/4 倍临界场。 <!-- figure 15.13@2 3703af6019149eeb --> |
| [图 15-70(a)](../../interactive-lecture/public/learn/assets/images/ch15/figure-15-70-a-normal-state.svg) | 保留 | 正常态同一外场穿过球体，线的方向与下一幅相同。 <!-- figure 15.13@3 98f7ec0a43306c1e --> |
| [图 15-70(b)](../../interactive-lecture/public/learn/assets/images/ch15/figure-15-70-b-meissner-state.svg) | 保留 | 迈斯纳态在弱场下的体内近似无磁通，外部磁感线绕过球面。 <!-- figure 15.13@4 5fd62951b18cf6e6 --> |
| [图 15-71](../../interactive-lecture/public/learn/assets/images/ch15/figure-15-71-diamagnetism.svg) | 改图注 | 感应磁矩方向反向，悬浮另需场梯度提供非零合力。 <!-- figure 15.13@5 f1e51ce994fce1f0 --> |
| [图 15-72](../../interactive-lecture/public/learn/assets/images/ch15/lattice-distortion.svg) | 改图 | 正离子实偏向负电子，虚线参照强调形变量的方向。 <!-- figure 15.13@6 4a1178356fcdf7e2 --> |

### [15-14　扫描隧穿显微镜](http://127.0.0.1:8787/learn/textbook.html?ch=ch15&sec=15.14)

**探究图**　增加 0.1 nm 后电流约剩 13.5%，区分剩余量与减少量。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 15-73](../../interactive-lecture/public/learn/assets/images/ch15/fig-15-73.svg) | 保留 | 隧穿箭头保持能量不变，末态在对面电子电化学势之上。 <!-- figure 15.14@1 3c49d828789ec7f4 --> |
| [图 15-74](../../interactive-lecture/public/learn/assets/images/ch15/figure-15-74-scan.webp) | 保留 | 保留 STM 实际记录，用于辨认表面周期。 <!-- figure 15.14@2 0c11b9c85defed8d --> |
| [图 15-75](../../interactive-lecture/public/learn/assets/images/ch15/stm-height.svg) | 改图 | 同一表面上探针高度固定，红色间距长短随位置变化。 <!-- figure 15.14@3 ee2ff67d81d027d4 --> |
| [图 15-76](../../interactive-lecture/public/learn/assets/images/ch15/stm-current.svg) | 改图 | 相同表面与采样点，限定电子态等条件后画近似等间距轮廓。 <!-- figure 15.14@4 aadae59eb33cd787 --> |
| [图 15-77](../../interactive-lecture/public/learn/assets/images/ch15/fig-15-77.svg) | 保留 | 核对前置放大器到控制器、纵向压电驱动再到间距的反馈路径。 <!-- figure 15.14@5 eab32d9a4745d4df --> |
| [图 15-78](../../interactive-lecture/public/learn/assets/images/ch15/figure-15-78-scan.webp) | 保留 | 保留逐原子操控图，用亮点辨认排列。 <!-- figure 15.14@6 77e737b5a1dbf777 --> |
| [图 15-79](../../interactive-lecture/public/learn/assets/images/ch15/figure-15-79-scan.webp) | 保留 | 保留量子围栏记录，区分外围原子与内部电子态干涉纹。 <!-- figure 15.14@7 083b0ac5f7382d3a --> |
| [图 15-80](../../interactive-lecture/public/learn/assets/images/ch15/afm-readout.svg) | 改图 | 激光在悬臂背面反射到分区探测器，示出微小偏转引起的光斑移动。 <!-- figure 15.14@8 80022a3c4e4b4dca --> |
| [图 15-81](../../interactive-lecture/public/learn/assets/images/ch15/afm-force.svg) | 改图 | 按两原子作用模型取力，短程为正、r₀ 处为零、远处从负侧趋零。 <!-- figure 15.14@9 3b16857675176f30 --> |
| [图 15-82](../../interactive-lecture/public/learn/assets/images/ch15/figure-15-82.svg) | 保留 | 全反射光路留在棱镜，光纤探针在样品上方耦合倏逝场。 <!-- figure 15.14@10 6b6393402fea72e5 --> |

### [15-15　纳米材料简介](http://127.0.0.1:8787/learn/textbook.html?ch=ch15&sec=15.15)

**探究图**　用内球与外球之差计算表层占比，半径越大占比越小。

| 图像 | 处理 | 核对要点 |
| --- | --- | --- |
| [图 15-83](../../interactive-lecture/public/learn/assets/images/ch15/surface-coordination.svg) | 改图 | 在截取的二维点阵中直接比较内部和边缘最近邻个数。 <!-- figure 15.15@1 08e5bc224e30c174 --> |
| [图 15-84](../../interactive-lecture/public/learn/assets/images/ch15/size-gap.svg) | 改图 | 同一尺度比较阱宽 L 和 L/2，能隙由 3 增至 12 个单位。 <!-- figure 15.15@2 4a8f62c8d45c211d --> |
| [图 15-85](../../interactive-lecture/public/learn/assets/images/ch15/figure-15-85-scan.webp) | 保留 | 保留管壁结构图，核对周向闭合与六角网络。 <!-- figure 15.15@3 830ed532ec3a4123 --> |
| [图 15-86](../../interactive-lecture/public/learn/assets/images/ch15/figure-15-86-scan.webp) | 改图注 | 平面蜂窝状网络内部每个格点有三个最近邻。 <!-- figure 15.15@4 e5c0c9c0eacda68a --> |

<a id="fig-ch16"></a>

## 第 16 章　原子核与粒子物理

### [16-1　原子核的基本性质和规律](http://127.0.0.1:8787/learn/textbook.html?ch=ch16&sec=16.1)

**探究图**　母核数每一个半衰期减半，纵轴为剩余百分比。

### [16-2　粒子的相互作用及粒子的分类](http://127.0.0.1:8787/learn/textbook.html?ch=ch16&sec=16.2)

**探究图**　衰减长度按 ħc/(Mc²) 换算，质量参数加倍则长度减半。

### [16-3　守恒量、对称性和标准模型](http://127.0.0.1:8787/learn/textbook.html?ch=ch16&sec=16.3)

**探究图**　纵轴为质子反冲动能与反中微子能量之和，与电子动能相加为 782 keV。
