# 大学物理授课幻灯片与逐讲检查记录

2026-12-29　物含妙理 · 暨南大学物理学系

**128 讲，1,545 页，4,838 个讲授步骤。** 保留 5-3《电场强度通量与高斯定理》，其余 127 讲各有独立的授课顺序、演示、板书和讲者提示。投影不播放录音，也不显示字幕。每讲均可选择完整课件或 45 分钟路线。学生配音单独登记在[交互课堂配音清单](lecture-narration-task.md)。

## 以后改一张授课幻灯片

对照 [5-3 第 5 页](http://127.0.0.1:8787/slides.html?course=kin5-3&page=5&mode=step) 的可控演示和 [新版 9-1 第 8 页](http://127.0.0.1:8787/slides.html?course=shm&page=8&mode=step) 的读图顺序。先确定全班要判断什么，停在哪里让学生说出理由，下一步显示哪条证据。用单独的讲者提示写清预期回答、常见错误和可用的追问。

按 [逐讲计划](interactive-lecture-upgrade.md) 核对学生课相应的物理状态和记号。投影由教师手动推进，图示按需可动，课件不含学生字幕或自动讲解。依次实看初始、每次揭示、图形极值和全部展开状态。现场投影和电脑预览分别记录。

全课程统计对应教师制作机。仓库中已接入[第一章授课步骤](../interactive-lecture/src/components/lecture/teaching/lessons/01-kinematics.board)、[第二章授课步骤](../interactive-lecture/src/components/lecture/teaching/lessons/02-dynamics.board)、[第三章授课步骤](../interactive-lecture/src/components/lecture/teaching/lessons/03-momentum.board)、[第五章授课步骤](../interactive-lecture/src/components/lecture/teaching/lessons/05-electrostatics.board)、[第六章授课步骤](../interactive-lecture/src/components/lecture/teaching/lessons/06-dielectrics.board)、[第七章授课步骤](../interactive-lecture/src/components/lecture/teaching/lessons/07-magnetism.board)、[第八章授课步骤](../interactive-lecture/src/components/lecture/teaching/lessons/08-induction.board)、[第十章授课步骤](../interactive-lecture/src/components/lecture/teaching/lessons/10-waves.board)、[第十一章授课步骤](../interactive-lecture/src/components/lecture/teaching/lessons/11-optics.board)、[第十二章授课步骤](../interactive-lecture/src/components/lecture/teaching/lessons/12-kinetic.board)、[第十三章授课步骤](../interactive-lecture/src/components/lecture/teaching/lessons/13-thermodynamics.board)、[第十四章授课步骤](../interactive-lecture/src/components/lecture/teaching/lessons/14-relativity.board)、[第十五章授课步骤](../interactive-lecture/src/components/lecture/teaching/lessons/15-quantum.board)、[矢量代数](../interactive-lecture/src/components/lecture/teaching/lessons/00-vectors.board)、[第四章](../interactive-lecture/src/components/lecture/teaching/lessons/04-rotation.board)、[第十六章](../interactive-lecture/src/components/lecture/teaching/lessons/16-particles.board)、[5-3 授课步骤](../interactive-lecture/src/components/lecture/gauss/teaching/lesson.ts) 和 [第九章授课步骤](../interactive-lecture/src/components/lecture/teaching/lessons/09-oscillations.board)。其余课节仍按当前检出版本放映。

## 上课前

1. 从[大学物理目录](http://127.0.0.1:8787/?menu=physics)找到课节，打开「资料 → 授课幻灯片」。下表课名直达完整课件，课时列打开 45 分钟路线。课时列中的页数是精选页数，讲授时长由教师掌握。
2. 先看学生能观察到的量，再让他们作出预测。点击表中的演示链接，按一次右方向键看图示变化。学生解释后，再向前展示方程或判据。若系统开启了减少动态效果，图会直接定位到终点，可用 M 手动播放。
3. 选择「讲者视图」，把新窗口放到自己的扩展屏，投影只显示幻灯片。可在讲者窗口调节图示、查看下一问、计时、核对答案和打印当前路线的讲课提纲。只有一块屏幕时，可在上课前先打印提纲。
4. 不联网授课时，直接打开本机的 `outputs/lecture-slides.html`。需要按演示、随堂题或课时逐页备课，可把 `outputs/teaching-review.html` 放在同一文件夹。单独放映只需第一个文件。

| 操作 | 键盘与鼠标 |
| --- | --- |
| 推进或退回一步 | → / ←、PgDn / PgUp，也可以单击或右击板书空白处 |
| 整页前后跳转 | Shift + PgDn / PgUp。下方的「整页」直接展开各页所有步骤 |
| 操作图示 | 在可调图上拖动，或使用滑块。M 播放或暂停，R 恢复该步的起始设置。光标停在滑块上时，方向键微调参数 |
| 查看细节 | P 打开本页演示，Esc 返回。Z 放大整页，移动指针看局部，再按 Z 或 Esc 还原 |
| 随堂题 | 在有互动题的页面按 Q，单选可改选，多选需要提交。返回原页后由教师决定何时翻页 |
| 批注与全屏 | A 进入或退出批注，F 切换全屏。将指针移到屏幕上沿或下沿，可调出工具栏 |

## 先试讲三个片段

- [9-1，第 5 页](http://127.0.0.1:8787/slides.html?course=shm&page=5&mode=step)　先把小球移到原点两侧，问力的方向怎样变化。再从力与位移图的斜率读出劲度系数，用牛顿第二定律得到加速度。最后问仅有指向平衡位置的力是否足以判定简谐振动。
- [5-3，第 5 页](http://127.0.0.1:8787/slides.html?course=kin5-3&page=5&mode=step)　让学生预言转动面元会怎样改变投影面积。把法线转到与径向垂直，对照沿径向观察的图，再谈有向立体角。
- [13-2，第 2 页](http://127.0.0.1:8787/slides.html?course=kin13-2&page=2&mode=step)　让学生先看初末态，再切换路径。分别比较功、热量和内能的变化。把系统对外做功规定为正，检查沿途的符号。

## 如何读这份记录

每行对应目录中的一讲。页数和步数按完整课件统计。「可调」记录可以独立调节的图示数，「演示」记录分步讲授时设定的动态变化次数。同一幅图可以在不同步骤反复演示，离散状态之间的切换也计一次。「随堂题」列可点进各题所在的完整课件页。5-3 沿用原有的提问、演示和课末检验，未额外加入选择题。

- 127 讲新课件共 1,528 页、4,782 步，含 1,953 条独立陈列的公式、1,528 个可调图示、2,378 次分步演示、4,854 组思考提示和 380 道随堂题。逐讲核对课号、时间安排、讲者提问、图示范围、停点和数学排版。
- 在网站和离线文件中分别走完新课件的讲授步骤。打开讲者视图，核对提示与投影，累计记录 1,336 种作答路径（含多选组合），检查返回和继续。原有课件与本轮修订分别校验演示起点、途经点、终点和停止状态。另复测 5-3 的 17 页、56 步和 19 次动画。
- 全课程在 1,366 × 768 与 1,024 × 768 全屏下检查内容边界、公式、图形和工具栏。新课件还测了 844 × 390、390 × 844、360 × 640。浏览器版式及操作检查不等同于实体教室后排验看或同行试讲。
- **10-3 第 3 页**　[投影](http://127.0.0.1:8787/slides.html?course=kin10-3&page=3&mode=step)与[学生演示](http://127.0.0.1:8787/?course=kin10-3&derive=3)现用同一根弦。红箭头表示横向速度，绿线表示弦的切线。质元过平衡位置时，速率与位移的空间导数绝对值同时最大，横向速度的空间导数为零。两种能量各占总能量峰值的一半。

本次修订第七、八章和 9-2 至 9-8 的 216 页。7-9 第 4 页从退磁点增场，第 7 页区分局部磁矩和长程有序。8-3 第 10 页可改变内外管重叠长度。9-6 第 3 页标出连续三个正峰，演示限于欠阻尼。9-1 继续使用原来的讲授步骤。

第十至十二章的 376 页共用学生课堂的物理模型，投影端按键揭示。检查时重点对照 10-3 第 3 页质元过平衡位置、11-2 第 3 页波程差投影、11-10 第 9 页水下玻璃板的两条法线、12-3 第 8 页压力取样窗和 12-8 第 3 页相邻碰撞。

第十三至十五章的 329 页在学生课堂与教师投影中共用物理模型。首次备课可试 13-2 第 3 页的能量边界、14-3 第 9 页的反向光与 15-8 第 4 页的区间概率。

预备课、第四章与第十六章共 189 页。可从 0-1 第 15 页的矢量增量、4-1 第 11 页的角速度图像和 16-3 第 5 页的反演方向开始试讲。学生端与投影端共用模型和刻度，放映时通过下一步或滑块控制演示。

## 逐讲查找


[预备](#unit-0)　·　[1 章](#unit-1)　·　[2 章](#unit-2)　·　[3 章](#unit-3)　·　[4 章](#unit-4)　·　[5 章](#unit-5)　·　[6 章](#unit-6)　·　[7 章](#unit-7)　·　[8 章](#unit-8)　·　[9 章](#unit-9)　·　[10 章](#unit-10)　·　[11 章](#unit-11)　·　[12 章](#unit-12)　·　[13 章](#unit-13)　·　[14 章](#unit-14)　·　[15 章](#unit-15)　·　[16 章](#unit-16)

<a id="unit-0"></a>

### 课前数学基础　矢量代数

**第 1 周第 1 课时。** 用一根绳子拉小车。先做 5 分钟入门测，要求每个人把正轴画在纸上。接着用 25 分钟分解同一个力，旋转拉绳，再反转正轴。最后 15 分钟交换答案，按 2-2 的方法核对单位。把说出“拉力变成负值”的同学请回图前，让他用手指分别描出拉力和水平投影。

**复测。** 下次上课给出两支等长、方向不同的速度箭头。请学生画出速度增量，说明为什么速率没变也可以有加速度。

**先预测，再演示。** 下表供备课用。先用第一页收集预测，随后可跳到表末列的变式，检查学生能否把理由用到新条件。

| 课节 | 先问 | 观察与判据 | 变式 |
| --- | --- | --- | --- |
| 0-1 | 力的投影 | 拉力一直是 10 N，水平分量能否为负？取向右为正，60°、90°、120° 时水平分量依次为 5 N、0、−5 N。 | [第 15 页 · 模长恒定，导数会是零吗？](http://127.0.0.1:8787/slides.html?course=pre_vector&page=15&mode=step) |

| 课节 | 页 / 步 | 45 分钟 | 可调 / 演示 | 试讲片段 | 随堂题所在页 |
| --- | ---: | ---: | ---: | --- | --- |
| [0-1 矢量代数](http://127.0.0.1:8787/slides.html?course=pre_vector&page=1&mode=step) | 19 / 56 | [12 页](http://127.0.0.1:8787/slides.html?course=pre_vector&page=1&mode=step&route=45) | 19 / 20 | [15 · 模长恒定，导数会是零吗？](http://127.0.0.1:8787/slides.html?course=pre_vector&page=15&mode=step) | [4](http://127.0.0.1:8787/slides.html?course=pre_vector&page=4&mode=step)、[9](http://127.0.0.1:8787/slides.html?course=pre_vector&page=9&mode=step)、[11](http://127.0.0.1:8787/slides.html?course=pre_vector&page=11&mode=step)、[13](http://127.0.0.1:8787/slides.html?course=pre_vector&page=13&mode=step)、[19](http://127.0.0.1:8787/slides.html?course=pre_vector&page=19&mode=step) |

<a id="unit-1"></a>

### 第一章　质点运动学

第一章共 61 页、185 步，所有页面均配有可调图。授课时可按以下顺序试讲，演示前先收集预测。

- **1-1，第 14 页**　在第 24 分钟把目标放在雷达正东。让学生只根据距离变化率判断速率，再把向北的速度从每秒 4 米调到零，最后反向。请学生解释为什么雷达读数不变，哪一次读数恰好等于速率。
- **1-2，第 8 页**　在第 20 分钟请学生画出刹车转弯时的加速度。保持瞬时速率和半径，单独改变切向分量。用向后的分量是否消失来检验他们能否区分向心加速度和合加速度。
- **1-3，第 8 页**　在第 23 分钟把车从匀速改为向前加速。请学生先在车厢里标出落点，再改为刹车。收束时让学生分别说出速度叠加和两系加速度相等的条件。

| 课节 | 页 / 步 | 45 分钟 | 可调 / 演示 | 试讲片段 | 随堂题所在页 |
| --- | ---: | ---: | ---: | --- | --- |
| [1-1 质点运动的描述](http://127.0.0.1:8787/slides.html?course=kin1-1&page=1&mode=step) | 31 / 93 | [19 页](http://127.0.0.1:8787/slides.html?course=kin1-1&page=1&mode=step&route=45) | 31 / 56 | [14 · 雷达读数等于速率吗？](http://127.0.0.1:8787/slides.html?course=kin1-1&page=14&mode=step) | [10](http://127.0.0.1:8787/slides.html?course=kin1-1&page=10&mode=step)、[14](http://127.0.0.1:8787/slides.html?course=kin1-1&page=14&mode=step)、[26](http://127.0.0.1:8787/slides.html?course=kin1-1&page=26&mode=step)、[30](http://127.0.0.1:8787/slides.html?course=kin1-1&page=30&mode=step) |
| [1-2 圆周运动](http://127.0.0.1:8787/slides.html?course=kin1-2&page=1&mode=step) | 18 / 55 | [14 页](http://127.0.0.1:8787/slides.html?course=kin1-2&page=1&mode=step&route=45) | 18 / 37 | [8 · 减速转弯时，合加速度朝哪边？](http://127.0.0.1:8787/slides.html?course=kin1-2&page=8&mode=step) | [3](http://127.0.0.1:8787/slides.html?course=kin1-2&page=3&mode=step)、[8](http://127.0.0.1:8787/slides.html?course=kin1-2&page=8&mode=step)、[10](http://127.0.0.1:8787/slides.html?course=kin1-2&page=10&mode=step)、[11](http://127.0.0.1:8787/slides.html?course=kin1-2&page=11&mode=step) |
| [1-3 相对运动](http://127.0.0.1:8787/slides.html?course=kin1-3&page=1&mode=step) | 12 / 37 | [12 页](http://127.0.0.1:8787/slides.html?course=kin1-3&page=1&mode=step&route=45) | 12 / 25 | [8 · 车在加速时，速度还能相加吗？](http://127.0.0.1:8787/slides.html?course=kin1-3&page=8&mode=step) | [6](http://127.0.0.1:8787/slides.html?course=kin1-3&page=6&mode=step)、[7](http://127.0.0.1:8787/slides.html?course=kin1-3&page=7&mode=step)、[8](http://127.0.0.1:8787/slides.html?course=kin1-3&page=8&mode=step) |

<a id="unit-2"></a>

### 第二章　牛顿定律

第二章共 85 页、265 步，含 172 次可控演示和 23 处随堂互动。先请学生报出预测和依据，再放演示。课堂时间有限时可按每讲的 45 分钟路线取舍。2-5 在默认学期安排中供学生自学，教师可选取其中的悬球实验串讲。

- **2-1，第 14 页**　回到开场的冰面互推。先比较手之间的力，再比较加速度。问学生，推力降到零时，还能用三比二描述加速度吗？请他们分别圈出甲、乙和两人，用系统边界解释答案。
- **2-2，第 11 页**　让学生在两种写法中选出所有可能的动力黏度单位。先写剪切应力，再写速度梯度，用相除得到的结果核对。改变上板速率，追问哪一个物理量保持不变。
- **2-3，第 17 页**　墙上物块重 20 牛。把水平推力从 50 牛增至 80 牛，先收集关于摩擦力的判断。再降至 40 牛，让学生指出哪条线是上限，哪条线由竖直平衡决定。
- **2-4，第 11 页**　让学生先算到顶需要克服的高度差，再讨论最高点的向心加速度。将 $v_0^2/(g\ell)$ 依次取 4、5、6，辨认提前松绳、临界通过与仍有张力三种情形。若取 2，小球在水平位置瞬时停下，沿原弧折返。完整课件另有圆锥摆等拓展，45 分钟路线保留过顶问题。
- **2-5，第 13 页**　向左偏约 26.6° 时，列车一定向右开吗？先问偏角给出的是哪个量的方向。再让悬球摆过竖直位置，讨论为什么一张照片往往不够。第 15 页换成刹车，要求学生分别从地面和车厢说明偏向。

| 课节 | 页 / 步 | 45 分钟 | 可调 / 演示 | 试讲片段 | 随堂题所在页 |
| --- | ---: | ---: | ---: | --- | --- |
| [2-1 牛顿定律](http://127.0.0.1:8787/slides.html?course=kin2-1&page=1&mode=step) | 14 / 41 | [10 页](http://127.0.0.1:8787/slides.html?course=kin2-1&page=1&mode=step&route=45) | 14 / 26 | [14 · 再投一次票](http://127.0.0.1:8787/slides.html?course=kin2-1&page=14&mode=step) | [3](http://127.0.0.1:8787/slides.html?course=kin2-1&page=3&mode=step)、[9](http://127.0.0.1:8787/slides.html?course=kin2-1&page=9&mode=step)、[11](http://127.0.0.1:8787/slides.html?course=kin2-1&page=11&mode=step)、[14](http://127.0.0.1:8787/slides.html?course=kin2-1&page=14&mode=step) |
| [2-2 物理量的单位和量纲](http://127.0.0.1:8787/slides.html?course=kin2-2&page=1&mode=step) | 12 / 39 | [9 页](http://127.0.0.1:8787/slides.html?course=kin2-2&page=1&mode=step&route=45) | 12 / 27 | [11 · 同一种黏度，两种写法](http://127.0.0.1:8787/slides.html?course=kin2-2&page=11&mode=step) | [4](http://127.0.0.1:8787/slides.html?course=kin2-2&page=4&mode=step)、[8](http://127.0.0.1:8787/slides.html?course=kin2-2&page=8&mode=step)、[11](http://127.0.0.1:8787/slides.html?course=kin2-2&page=11&mode=step)、[12](http://127.0.0.1:8787/slides.html?course=kin2-2&page=12&mode=step) |
| [2-3 几种常见的力](http://127.0.0.1:8787/slides.html?course=kin2-3&page=1&mode=step) | 19 / 59 | [13 页](http://127.0.0.1:8787/slides.html?course=kin2-3&page=1&mode=step&route=45) | 19 / 39 | [17 · 手越用力，摩擦越大吗？](http://127.0.0.1:8787/slides.html?course=kin2-3&page=17&mode=step) | [3](http://127.0.0.1:8787/slides.html?course=kin2-3&page=3&mode=step)、[7](http://127.0.0.1:8787/slides.html?course=kin2-3&page=7&mode=step)、[9](http://127.0.0.1:8787/slides.html?course=kin2-3&page=9&mode=step)、[17](http://127.0.0.1:8787/slides.html?course=kin2-3&page=17&mode=step)、[18](http://127.0.0.1:8787/slides.html?course=kin2-3&page=18&mode=step) |
| [2-4 牛顿定律的应用举例](http://127.0.0.1:8787/slides.html?course=kin2-4&page=1&mode=step) | 25 / 78 | [16 页](http://127.0.0.1:8787/slides.html?course=kin2-4&page=1&mode=step&route=45) | 25 / 50 | [11 · 最高点的绳刚好不松](http://127.0.0.1:8787/slides.html?course=kin2-4&page=11&mode=step) | [5](http://127.0.0.1:8787/slides.html?course=kin2-4&page=5&mode=step)、[11](http://127.0.0.1:8787/slides.html?course=kin2-4&page=11&mode=step)、[13](http://127.0.0.1:8787/slides.html?course=kin2-4&page=13&mode=step)、[18](http://127.0.0.1:8787/slides.html?course=kin2-4&page=18&mode=step)、[23](http://127.0.0.1:8787/slides.html?course=kin2-4&page=23&mode=step)、[25](http://127.0.0.1:8787/slides.html?course=kin2-4&page=25&mode=step) |
| [2-5 非惯性系 惯性力](http://127.0.0.1:8787/slides.html?course=kin2-5&page=1&mode=step) | 15 / 48 | [12 页](http://127.0.0.1:8787/slides.html?course=kin2-5&page=1&mode=step&route=45) | 15 / 30 | [13 · 用悬线做加速度计](http://127.0.0.1:8787/slides.html?course=kin2-5&page=13&mode=step) | [7](http://127.0.0.1:8787/slides.html?course=kin2-5&page=7&mode=step)、[9](http://127.0.0.1:8787/slides.html?course=kin2-5&page=9&mode=step)、[13](http://127.0.0.1:8787/slides.html?course=kin2-5&page=13&mode=step)、[15](http://127.0.0.1:8787/slides.html?course=kin2-5&page=15&mode=step) |

<a id="unit-3"></a>

### 第三章　动量守恒定律和能量守恒定律

第三章的 8 讲共 122 页、376 步，安排了 252 次分步演示和 56 道随堂题。建议第一讲就让学生在纸上写下研究对象、参考系和时间区间。后面每次更换系统或坐标，把改动圈出来。这样讲到碰撞，学生能自己判断哪些量可用来列方程。

- **3-1，第 17 页**　同一个球撞上两张不同的网，两次入射速度相同，反弹速度也相同。第二次接触时间加倍。让学生分别预测平均力和峰值。比较两块有向面积后，再显示又深又窄的一段力峰。
- **3-2，第 8 页**　把分离速度从零调到每秒一千米。请两名学生各给出一对满足速度差的对地速度。哪一对满足分离前的总动量？
- **3-4，第 14 页**　合力逐渐下降，动能何时最大？把指针停在三米和六米，依次读出合力、功和动能，检查是否把图上的高度和面积混淆。
- **3-5，第 10 页**　把同一根弹簧从压缩十厘米调到伸长十厘米。两端势能相同，切线的斜率却相反。让学生画出力的方向，再说明中点为何是稳定平衡位置。
- **3-6，第 9 页**　保留小数算出雪橇在平地滑行约 502.5 米。若有同学得到 500 米，先让他在斜坡上画出支持力，再找近似出现在哪一步。完整路线还包括流体、环绕与逃逸。
- **3-7，第 10 页**　光滑等质量小球弹性斜碰，靶球原先静止。逐渐减小靶球出射方向与入射方向的夹角，直到正碰。请学生解释为什么此时不能再说两球的末速度互相垂直。
- **3-9，第 10 页**　先猜均匀薄半球壳最上面一带的质量。逐带比较竖直高度、沿球面的宽度和面积。最后换成实心半球，追问哪一行推导必须改写。
- **3-10，第 11 页**　读出两个势场在同一圆周上的势能变化。先用斜率判断力矩方向，再把点停在极值处。某一点的力矩为零，能否推出整个势场有连续转动对称性？图上角度用度表示，求角导数时用弧度。

| 课节 | 页 / 步 | 45 分钟 | 可调 / 演示 | 试讲片段 | 随堂题所在页 |
| --- | ---: | ---: | ---: | --- | --- |
| [3-1 质点和质点系的动量定理](http://127.0.0.1:8787/slides.html?course=kin3-1&page=1&mode=step) | 17 / 51 | [15 页](http://127.0.0.1:8787/slides.html?course=kin3-1&page=1&mode=step&route=45) | 17 / 34 | [17 · 峰值也能从冲量读出吗？](http://127.0.0.1:8787/slides.html?course=kin3-1&page=17&mode=step) | [3](http://127.0.0.1:8787/slides.html?course=kin3-1&page=3&mode=step)、[7](http://127.0.0.1:8787/slides.html?course=kin3-1&page=7&mode=step)、[9](http://127.0.0.1:8787/slides.html?course=kin3-1&page=9&mode=step)、[12](http://127.0.0.1:8787/slides.html?course=kin3-1&page=12&mode=step)、[15](http://127.0.0.1:8787/slides.html?course=kin3-1&page=15&mode=step)、[17](http://127.0.0.1:8787/slides.html?course=kin3-1&page=17&mode=step) |
| [3-2 动量守恒定律](http://127.0.0.1:8787/slides.html?course=kin3-2&page=1&mode=step) | 12 / 38 | [10 页](http://127.0.0.1:8787/slides.html?course=kin3-2&page=1&mode=step&route=45) | 12 / 26 | [8 · 速度是相对谁测的？](http://127.0.0.1:8787/slides.html?course=kin3-2&page=8&mode=step) | [3](http://127.0.0.1:8787/slides.html?course=kin3-2&page=3&mode=step)、[4](http://127.0.0.1:8787/slides.html?course=kin3-2&page=4&mode=step)、[6](http://127.0.0.1:8787/slides.html?course=kin3-2&page=6&mode=step)、[8](http://127.0.0.1:8787/slides.html?course=kin3-2&page=8&mode=step)、[11](http://127.0.0.1:8787/slides.html?course=kin3-2&page=11&mode=step) |
| [3-4 动能定理](http://127.0.0.1:8787/slides.html?course=kin3-4&page=1&mode=step) | 14 / 42 | [10 页](http://127.0.0.1:8787/slides.html?course=kin3-4&page=1&mode=step&route=45) | 14 / 28 | [14 · 斜率、面积与最大动能](http://127.0.0.1:8787/slides.html?course=kin3-4&page=14&mode=step) | [3](http://127.0.0.1:8787/slides.html?course=kin3-4&page=3&mode=step)、[4](http://127.0.0.1:8787/slides.html?course=kin3-4&page=4&mode=step)、[6](http://127.0.0.1:8787/slides.html?course=kin3-4&page=6&mode=step)、[10](http://127.0.0.1:8787/slides.html?course=kin3-4&page=10&mode=step)、[12](http://127.0.0.1:8787/slides.html?course=kin3-4&page=12&mode=step)、[13](http://127.0.0.1:8787/slides.html?course=kin3-4&page=13&mode=step) |
| [3-5 保守力与非保守力 势能](http://127.0.0.1:8787/slides.html?course=kin3-5&page=1&mode=step) | 12 / 36 | [11 页](http://127.0.0.1:8787/slides.html?course=kin3-5&page=1&mode=step&route=45) | 12 / 23 | [10 · 看高度还是看斜率？](http://127.0.0.1:8787/slides.html?course=kin3-5&page=10&mode=step) | [3](http://127.0.0.1:8787/slides.html?course=kin3-5&page=3&mode=step)、[5](http://127.0.0.1:8787/slides.html?course=kin3-5&page=5&mode=step)、[7](http://127.0.0.1:8787/slides.html?course=kin3-5&page=7&mode=step)、[8](http://127.0.0.1:8787/slides.html?course=kin3-5&page=8&mode=step)、[11](http://127.0.0.1:8787/slides.html?course=kin3-5&page=11&mode=step)、[12](http://127.0.0.1:8787/slides.html?course=kin3-5&page=12&mode=step) |
| [3-6 功能原理 机械能守恒定律](http://127.0.0.1:8787/slides.html?course=kin3-6&page=1&mode=step) | 24 / 75 | [13 页](http://127.0.0.1:8787/slides.html?course=kin3-6&page=1&mode=step&route=45) | 24 / 51 | [9 · 五百米是怎样得到的？](http://127.0.0.1:8787/slides.html?course=kin3-6&page=9&mode=step) | [5](http://127.0.0.1:8787/slides.html?course=kin3-6&page=5&mode=step)、[6](http://127.0.0.1:8787/slides.html?course=kin3-6&page=6&mode=step)、[7](http://127.0.0.1:8787/slides.html?course=kin3-6&page=7&mode=step)、[9](http://127.0.0.1:8787/slides.html?course=kin3-6&page=9&mode=step)、[11](http://127.0.0.1:8787/slides.html?course=kin3-6&page=11&mode=step)、[14](http://127.0.0.1:8787/slides.html?course=kin3-6&page=14&mode=step)、[15](http://127.0.0.1:8787/slides.html?course=kin3-6&page=15&mode=step)、[18](http://127.0.0.1:8787/slides.html?course=kin3-6&page=18&mode=step)、[20](http://127.0.0.1:8787/slides.html?course=kin3-6&page=20&mode=step)、[24](http://127.0.0.1:8787/slides.html?course=kin3-6&page=24&mode=step) |
| [3-7 完全弹性碰撞 完全非弹性碰撞](http://127.0.0.1:8787/slides.html?course=kin3-7&page=1&mode=step) | 11 / 36 | [9 页](http://127.0.0.1:8787/slides.html?course=kin3-7&page=1&mode=step&route=45) | 11 / 25 | [10 · 斜碰后的两条轨迹](http://127.0.0.1:8787/slides.html?course=kin3-7&page=10&mode=step) | [2](http://127.0.0.1:8787/slides.html?course=kin3-7&page=2&mode=step)、[3](http://127.0.0.1:8787/slides.html?course=kin3-7&page=3&mode=step)、[4](http://127.0.0.1:8787/slides.html?course=kin3-7&page=4&mode=step)、[7](http://127.0.0.1:8787/slides.html?course=kin3-7&page=7&mode=step)、[9](http://127.0.0.1:8787/slides.html?course=kin3-7&page=9&mode=step)、[10](http://127.0.0.1:8787/slides.html?course=kin3-7&page=10&mode=step)、[11](http://127.0.0.1:8787/slides.html?course=kin3-7&page=11&mode=step) |
| [3-9 质心 质心运动定理](http://127.0.0.1:8787/slides.html?course=kin3-9&page=1&mode=step) | 20 / 61 | [14 页](http://127.0.0.1:8787/slides.html?course=kin3-9&page=1&mode=step&route=45) | 20 / 40 | [10 · 周长不一样，质量也不一样吗？](http://127.0.0.1:8787/slides.html?course=kin3-9&page=10&mode=step) | [3](http://127.0.0.1:8787/slides.html?course=kin3-9&page=3&mode=step)、[6](http://127.0.0.1:8787/slides.html?course=kin3-9&page=6&mode=step)、[9](http://127.0.0.1:8787/slides.html?course=kin3-9&page=9&mode=step)、[10](http://127.0.0.1:8787/slides.html?course=kin3-9&page=10&mode=step)、[11](http://127.0.0.1:8787/slides.html?course=kin3-9&page=11&mode=step)、[13](http://127.0.0.1:8787/slides.html?course=kin3-9&page=13&mode=step)、[14](http://127.0.0.1:8787/slides.html?course=kin3-9&page=14&mode=step)、[17](http://127.0.0.1:8787/slides.html?course=kin3-9&page=17&mode=step)、[19](http://127.0.0.1:8787/slides.html?course=kin3-9&page=19&mode=step)、[20](http://127.0.0.1:8787/slides.html?course=kin3-9&page=20&mode=step) |
| [3-10 对称性与守恒律](http://127.0.0.1:8787/slides.html?course=kin3-10&page=1&mode=step) | 12 / 37 | [11 页](http://127.0.0.1:8787/slides.html?course=kin3-10&page=1&mode=step&route=45) | 12 / 25 | [11 · 从势能的角导数读力矩](http://127.0.0.1:8787/slides.html?course=kin3-10&page=11&mode=step) | [3](http://127.0.0.1:8787/slides.html?course=kin3-10&page=3&mode=step)、[5](http://127.0.0.1:8787/slides.html?course=kin3-10&page=5&mode=step)、[7](http://127.0.0.1:8787/slides.html?course=kin3-10&page=7&mode=step)、[9](http://127.0.0.1:8787/slides.html?course=kin3-10&page=9&mode=step)、[11](http://127.0.0.1:8787/slides.html?course=kin3-10&page=11&mode=step)、[12](http://127.0.0.1:8787/slides.html?course=kin3-10&page=12&mode=step) |

<a id="unit-4"></a>

### 第四章　刚体转动和流体运动

**第 4 周，四课时。** 第一课时用轮缘和半径中点的两滴油漆区分角量与线量，再用两只砝码检验转动惯量中的平方。第二课时先让学生预测收臂前后角动量与动能各怎样变，再用飞轮制动曲线分辨力矩对时间与对转角的积分。第三课时让学生分别画车轮接地点、最右点和最高点的对地速度，最后把地面换成移动的木板。第四课时从等体积水柱出发推导连续性方程，给出两处压强读数，检查学生会不会用流速直接代替动压。

**每课时 45 分钟。** 可用 5 分钟收集预测，10 分钟操作，20 分钟推导和例题，最后 10 分钟独立作答与复测。4-6、4-8、4-9 作为拓展，分别联系角动量方向、场与势、经典近似的误差。若学生把无滑动理解成接触点对地静止，回到 4-5 第 13 页，先问相对哪个表面，再列约束。

**先预测，再演示。** 下表供备课用。先用第一页收集预测，随后可跳到表末列的变式，检查学生能否把理由用到新条件。

| 课节 | 先问 | 观察与判据 | 变式 |
| --- | --- | --- | --- |
| 4-1 | 同一车轮，两个路程 | 在第 2 秒、第 4 秒，分别比较两点的转角和路程。刚体共用一个转角。这里转向不变，轮缘点的路程始终是内侧点的两倍。 | [第 11 页 · 角加速度恒定时可以直接积分](http://127.0.0.1:8787/slides.html?course=kin4-1&page=11&mode=step) |
| 4-2 | 质量没变，为什么更难转动？ | 固定两只砝码，再施加同一个力矩。离轴距离加倍会怎样？两只砝码对惯量的贡献都增至四倍，角加速度变为四分之一。 | [第 17 页 · 把两次平动与一次转动联起来](http://127.0.0.1:8787/slides.html?course=kin4-2&page=17&mode=step) |
| 4-3 | 收臂加速，动能从哪里来？ | 把转动惯量从 6 调到 2，比较角动量与动能。角动量不变。收臂时内力做正功，动能从 12 J 增到 36 J。 | [第 15 页 · 零力矩约束的是乘积](http://127.0.0.1:8787/slides.html?course=kin4-3&page=15&mode=step) |
| 4-4 | 制动的飞轮要转过多大角度才停？ | 每转过 4 rad，比较一次剩余动能。每段都减少 12 J，最后一段耗时最长。转过 12 rad 时停下。 | [第 11 页 · 摆动段，两部分质心各升高多少？](http://127.0.0.1:8787/slides.html?course=kin4-4&page=11&mode=step) |
| 4-5 | 同一只轮子，哪一点运动最快？ | 在接地点、最右点和最高点，先画箭头再比较速率。接地点瞬时静止，最右点速率约 4.24 m/s，最高点为 6 m/s。 | [第 8 页 · 一个接触条件联立两个方程](http://127.0.0.1:8787/slides.html?course=kin4-5&page=8&mode=step) |
| 4-6 | 陀螺转得更快，轴也转得更快吗？ | 保持重力矩不变，比较 5 s 内的进动角。在水平轴、稳定慢进动近似下，角动量加倍，转过的角度由 0.25 rad 减至 0.125 rad。 | [第 7 页 · 反转自转，进动方向怎样变？](http://127.0.0.1:8787/slides.html?course=kin4-6&page=7&mode=step) |
| 4-7 | 缩口处的压强更大，还是更小？ | 出口面积减半，比较流速和静压。水平管内理想水流的速度由 2 m/s 增至 4 m/s，静压降低 6 kPa。 | [第 9 页 · 喷雾与小孔出流](http://127.0.0.1:8787/slides.html?course=kin4-7&page=9&mode=step) |
| 4-8 | 走进空心球壳，势和场会一同变成零吗？ | 先在球壳内外各取一点，再移向球心。势连续，斜率发生突变。壳内场为零，势等于壳面上的负值。 | [第 11 页 · 改变偏心率，轨道在哪里打开？](http://127.0.0.1:8787/slides.html?course=kin4-8&page=11&mode=step) |
| 4-9 | 速度多大才算高速？ | 从 0.1 倍光速改为 0.2 倍光速，误差能否保持在 1% 以内？以相对论动量为基准，经典结果依次低估约 0.50% 和 2.02%。 | [第 9 页 · 方程确定，预测能维持多久？](http://127.0.0.1:8787/slides.html?course=kin4-9&page=9&mode=step) |

| 课节 | 页 / 步 | 45 分钟 | 可调 / 演示 | 试讲片段 | 随堂题所在页 |
| --- | ---: | ---: | ---: | --- | --- |
| [4-1 刚体的定轴转动](http://127.0.0.1:8787/slides.html?course=kin4-1&page=1&mode=step) | 19 / 59 | [13 页](http://127.0.0.1:8787/slides.html?course=kin4-1&page=1&mode=step&route=45) | 19 / 21 | [11 · 角加速度恒定时可以直接积分](http://127.0.0.1:8787/slides.html?course=kin4-1&page=11&mode=step) | [7](http://127.0.0.1:8787/slides.html?course=kin4-1&page=7&mode=step)、[10](http://127.0.0.1:8787/slides.html?course=kin4-1&page=10&mode=step)、[18](http://127.0.0.1:8787/slides.html?course=kin4-1&page=18&mode=step)、[19](http://127.0.0.1:8787/slides.html?course=kin4-1&page=19&mode=step) |
| [4-2 力矩、转动定律与转动惯量](http://127.0.0.1:8787/slides.html?course=kin4-2&page=1&mode=step) | 24 / 77 | [14 页](http://127.0.0.1:8787/slides.html?course=kin4-2&page=1&mode=step&route=45) | 24 / 31 | [17 · 把两次平动与一次转动联起来](http://127.0.0.1:8787/slides.html?course=kin4-2&page=17&mode=step) | [2](http://127.0.0.1:8787/slides.html?course=kin4-2&page=2&mode=step)、[10](http://127.0.0.1:8787/slides.html?course=kin4-2&page=10&mode=step)、[23](http://127.0.0.1:8787/slides.html?course=kin4-2&page=23&mode=step)、[24](http://127.0.0.1:8787/slides.html?course=kin4-2&page=24&mode=step) |
| [4-3 角动量与角动量守恒定律](http://127.0.0.1:8787/slides.html?course=kin4-3&page=1&mode=step) | 24 / 76 | [13 页](http://127.0.0.1:8787/slides.html?course=kin4-3&page=1&mode=step&route=45) | 24 / 33 | [15 · 零力矩约束的是乘积](http://127.0.0.1:8787/slides.html?course=kin4-3&page=15&mode=step) | [15](http://127.0.0.1:8787/slides.html?course=kin4-3&page=15&mode=step)、[23](http://127.0.0.1:8787/slides.html?course=kin4-3&page=23&mode=step)、[24](http://127.0.0.1:8787/slides.html?course=kin4-3&page=24&mode=step) |
| [4-4 力矩做功与定轴转动的动能定理](http://127.0.0.1:8787/slides.html?course=kin4-4&page=1&mode=step) | 13 / 43 | [12 页](http://127.0.0.1:8787/slides.html?course=kin4-4&page=1&mode=step&route=45) | 13 / 17 | [11 · 摆动段，两部分质心各升高多少？](http://127.0.0.1:8787/slides.html?course=kin4-4&page=11&mode=step) | [5](http://127.0.0.1:8787/slides.html?course=kin4-4&page=5&mode=step)、[12](http://127.0.0.1:8787/slides.html?course=kin4-4&page=12&mode=step)、[13](http://127.0.0.1:8787/slides.html?course=kin4-4&page=13&mode=step) |
| [4-5 刚体的平面平行运动](http://127.0.0.1:8787/slides.html?course=kin4-5&page=1&mode=step) | 14 / 47 | [12 页](http://127.0.0.1:8787/slides.html?course=kin4-5&page=1&mode=step&route=45) | 14 / 22 | [8 · 一个接触条件联立两个方程](http://127.0.0.1:8787/slides.html?course=kin4-5&page=8&mode=step) | [5](http://127.0.0.1:8787/slides.html?course=kin4-5&page=5&mode=step)、[14](http://127.0.0.1:8787/slides.html?course=kin4-5&page=14&mode=step) |
| [4-6 刚体的进动](http://127.0.0.1:8787/slides.html?course=kin4-6&page=1&mode=step) | 12 / 36 | [10 页](http://127.0.0.1:8787/slides.html?course=kin4-6&page=1&mode=step&route=45) | 12 / 14 | [7 · 反转自转，进动方向怎样变？](http://127.0.0.1:8787/slides.html?course=kin4-6&page=7&mode=step) | [4](http://127.0.0.1:8787/slides.html?course=kin4-6&page=4&mode=step)、[11](http://127.0.0.1:8787/slides.html?course=kin4-6&page=11&mode=step)、[12](http://127.0.0.1:8787/slides.html?course=kin4-6&page=12&mode=step) |
| [4-7 流体与伯努利方程](http://127.0.0.1:8787/slides.html?course=kin4-7&page=1&mode=step) | 11 / 34 | [10 页](http://127.0.0.1:8787/slides.html?course=kin4-7&page=1&mode=step&route=45) | 11 / 16 | [9 · 喷雾与小孔出流](http://127.0.0.1:8787/slides.html?course=kin4-7&page=9&mode=step) | [7](http://127.0.0.1:8787/slides.html?course=kin4-7&page=7&mode=step)、[8](http://127.0.0.1:8787/slides.html?course=kin4-7&page=8&mode=step)、[10](http://127.0.0.1:8787/slides.html?course=kin4-7&page=10&mode=step)、[11](http://127.0.0.1:8787/slides.html?course=kin4-7&page=11&mode=step) |
| [4-8 万有引力的牛顿命题](http://127.0.0.1:8787/slides.html?course=kin4-8&page=1&mode=step) | 12 / 37 | [11 页](http://127.0.0.1:8787/slides.html?course=kin4-8&page=1&mode=step&route=45) | 12 / 18 | [11 · 改变偏心率，轨道在哪里打开？](http://127.0.0.1:8787/slides.html?course=kin4-8&page=11&mode=step) | [7](http://127.0.0.1:8787/slides.html?course=kin4-8&page=7&mode=step)、[12](http://127.0.0.1:8787/slides.html?course=kin4-8&page=12&mode=step) |
| [4-9 经典力学的成就与局限性](http://127.0.0.1:8787/slides.html?course=kin4-9&page=1&mode=step) | 12 / 36 | [10 页](http://127.0.0.1:8787/slides.html?course=kin4-9&page=1&mode=step&route=45) | 12 / 17 | [9 · 方程确定，预测能维持多久？](http://127.0.0.1:8787/slides.html?course=kin4-9&page=9&mode=step) | [5](http://127.0.0.1:8787/slides.html?course=kin4-9&page=5&mode=step)、[12](http://127.0.0.1:8787/slides.html?course=kin4-9&page=12&mode=step) |

<a id="unit-5"></a>

### 第五章　静电场

全章 8 讲共 92 页、297 步。把“某点的场强为零”“电势为零”“穿过闭合面的净通量为零”写在黑板上。每次有学生把其中两项等同，请他选一个图作反例，并说清参考零点或闭合面。以下演示均可在表中的链接直接打开。

- **5-1，第 12 页**　把试探电荷停在距左端 2 厘米处。两条曲线相交，先画力的方向，再把右端电荷换号。追问交点没动，为什么平衡位置却移到了右侧？请学生用两段距离之比核对新位置。
- **5-2，第 15 页**　让一组同学找轴向分量的最大值，另一组找场强大小的最大值。把两组标记叠在一起，追问负半轴上的极小值为什么也要选。用圆心和远处的极限复核。
- **5-3，第 11 页**　把高斯球从均匀带电实心球内部拖到外部。要求学生先写包围的电荷量，再写通量。若有人认为球内处处场强为零，请他指出哪一步用了导体条件。
- **5-4，第 5 页**　规定竖直向下为正。把电压从悬停值的一半逐渐调到两倍。先让学生画阻力，再揭示终速的正负。区分速度恰好为零与持续悬停。
- **5-5，第 10 页**　起点固定在 1 米。把终点分别移至 0.5 米和 2 米，请学生写出两次静电力功与势能变化。追问两次功的绝对值为何不同，核对用的是距离还是距离的倒数。
- **5-6，第 8 页**　从圆环正轴移动到环心，依次读曲线的高度和切线斜率。请学生分别用标量叠加和矢量叠加复述结果，再移到负轴检验对称性。取无穷远为零势。
- **5-7，第 8 页**　在等势线上先画切线，再在两条法向中选一条。若只说“垂直”，请学生比较两侧的电势。最后回到原点，检查切线水平能否推出场为零。
- **5-8，第 8 页**　从直角位置静止释放固定中心的偶极子。先投票预测角速度最大的位置，推进到四分之一周期和半周期，分别比较力矩、角速度和动能。若有人认为到达平衡位置就会停下，请他指出机械能去了哪里。

| 课节 | 页 / 步 | 45 分钟 | 可调 / 演示 | 试讲片段 | 随堂题所在页 |
| --- | ---: | ---: | ---: | --- | --- |
| [5-1 电荷 库仑定律](http://127.0.0.1:8787/slides.html?course=kin5-1&page=1&mode=step) | 12 / 38 | [11 页](http://127.0.0.1:8787/slides.html?course=kin5-1&page=1&mode=step&route=45) | 12 / 26 | [12 · 从交点出发，换掉右端电荷](http://127.0.0.1:8787/slides.html?course=kin5-1&page=12&mode=step) | [1](http://127.0.0.1:8787/slides.html?course=kin5-1&page=1&mode=step)、[3](http://127.0.0.1:8787/slides.html?course=kin5-1&page=3&mode=step)、[7](http://127.0.0.1:8787/slides.html?course=kin5-1&page=7&mode=step)、[9](http://127.0.0.1:8787/slides.html?course=kin5-1&page=9&mode=step)、[12](http://127.0.0.1:8787/slides.html?course=kin5-1&page=12&mode=step) |
| [5-2 电场强度](http://127.0.0.1:8787/slides.html?course=kin5-2&page=1&mode=step) | 15 / 51 | [13 页](http://127.0.0.1:8787/slides.html?course=kin5-2&page=1&mode=step&route=45) | 15 / 35 | [15 · 圆环轴线上场最强的两个位置](http://127.0.0.1:8787/slides.html?course=kin5-2&page=15&mode=step) | [1](http://127.0.0.1:8787/slides.html?course=kin5-2&page=1&mode=step)、[3](http://127.0.0.1:8787/slides.html?course=kin5-2&page=3&mode=step)、[7](http://127.0.0.1:8787/slides.html?course=kin5-2&page=7&mode=step)、[9](http://127.0.0.1:8787/slides.html?course=kin5-2&page=9&mode=step)、[13](http://127.0.0.1:8787/slides.html?course=kin5-2&page=13&mode=step)、[15](http://127.0.0.1:8787/slides.html?course=kin5-2&page=15&mode=step) |
| [5-3 电场强度通量与高斯定理](http://127.0.0.1:8787/slides.html?course=kin5-3&page=1&mode=step) | 17 / 56 | [9 页](http://127.0.0.1:8787/slides.html?course=kin5-3&page=1&mode=step&route=45) | 17 / 19 | [11 · 均匀带电实心球](http://127.0.0.1:8787/slides.html?course=kin5-3&page=11&mode=step&step=4) | [课末检验](http://127.0.0.1:8787/slides.html?course=kin5-3&page=17&mode=step) |
| [5-4 密立根油滴实验](http://127.0.0.1:8787/slides.html?course=kin5-4&page=1&mode=step) | 9 / 28 | [8 页](http://127.0.0.1:8787/slides.html?course=kin5-4&page=1&mode=step&route=45) | 9 / 19 | [5 · 加电场，终速为什么可以为负？](http://127.0.0.1:8787/slides.html?course=kin5-4&page=5&mode=step) | [1](http://127.0.0.1:8787/slides.html?course=kin5-4&page=1&mode=step)、[5](http://127.0.0.1:8787/slides.html?course=kin5-4&page=5&mode=step)、[6](http://127.0.0.1:8787/slides.html?course=kin5-4&page=6&mode=step)、[9](http://127.0.0.1:8787/slides.html?course=kin5-4&page=9&mode=step) |
| [5-5 环路定理 电势能](http://127.0.0.1:8787/slides.html?course=kin5-5&page=1&mode=step) | 10 / 29 | [10 页](http://127.0.0.1:8787/slides.html?course=kin5-5&page=1&mode=step&route=45) | 10 / 19 | [10 · 把功与势能变化放在同一张图上](http://127.0.0.1:8787/slides.html?course=kin5-5&page=10&mode=step) | [1](http://127.0.0.1:8787/slides.html?course=kin5-5&page=1&mode=step)、[2](http://127.0.0.1:8787/slides.html?course=kin5-5&page=2&mode=step)、[6](http://127.0.0.1:8787/slides.html?course=kin5-5&page=6&mode=step)、[7](http://127.0.0.1:8787/slides.html?course=kin5-5&page=7&mode=step)、[8](http://127.0.0.1:8787/slides.html?course=kin5-5&page=8&mode=step)、[10](http://127.0.0.1:8787/slides.html?course=kin5-5&page=10&mode=step) |
| [5-6 电势](http://127.0.0.1:8787/slides.html?course=kin5-6&page=1&mode=step) | 11 / 37 | [10 页](http://127.0.0.1:8787/slides.html?course=kin5-6&page=1&mode=step&route=45) | 11 / 26 | [8 · 正电圆环的环心，场与势哪个为零？](http://127.0.0.1:8787/slides.html?course=kin5-6&page=8&mode=step) | [1](http://127.0.0.1:8787/slides.html?course=kin5-6&page=1&mode=step)、[2](http://127.0.0.1:8787/slides.html?course=kin5-6&page=2&mode=step)、[7](http://127.0.0.1:8787/slides.html?course=kin5-6&page=7&mode=step)、[8](http://127.0.0.1:8787/slides.html?course=kin5-6&page=8&mode=step)、[11](http://127.0.0.1:8787/slides.html?course=kin5-6&page=11&mode=step) |
| [5-7 场强与电势梯度](http://127.0.0.1:8787/slides.html?course=kin5-7&page=1&mode=step) | 10 / 32 | [9 页](http://127.0.0.1:8787/slides.html?course=kin5-7&page=1&mode=step&route=45) | 10 / 21 | [8 · 从抛物线形等势线读出方向](http://127.0.0.1:8787/slides.html?course=kin5-7&page=8&mode=step) | [1](http://127.0.0.1:8787/slides.html?course=kin5-7&page=1&mode=step)、[4](http://127.0.0.1:8787/slides.html?course=kin5-7&page=4&mode=step)、[5](http://127.0.0.1:8787/slides.html?course=kin5-7&page=5&mode=step)、[7](http://127.0.0.1:8787/slides.html?course=kin5-7&page=7&mode=step)、[10](http://127.0.0.1:8787/slides.html?course=kin5-7&page=10&mode=step) |
| [5-8 静电场中的电偶极子](http://127.0.0.1:8787/slides.html?course=kin5-8&page=1&mode=step) | 8 / 26 | [8 页](http://127.0.0.1:8787/slides.html?course=kin5-8&page=1&mode=step&route=45) | 8 / 18 | [8 · 从静止释放，在哪里转得最快？](http://127.0.0.1:8787/slides.html?course=kin5-8&page=8&mode=step) | [1](http://127.0.0.1:8787/slides.html?course=kin5-8&page=1&mode=step)、[3](http://127.0.0.1:8787/slides.html?course=kin5-8&page=3&mode=step)、[5](http://127.0.0.1:8787/slides.html?course=kin5-8&page=5&mode=step)、[8](http://127.0.0.1:8787/slides.html?course=kin5-8&page=8&mode=step) |

<a id="unit-6"></a>

### 第六章　静电场中的导体与电介质

全章 7 讲，共 59 页、197 步。每次改变装置前，请学生先说清哪一个量由外界固定，把预测写在黑板上，再调节图示。若预测与读数不符，先回到边界条件，再查代数。

**按现有课表串讲**　以下组合共用一课时，表中的各讲完整路线留作选讲。沿用[教学日历](../interactive-lecture/public/learn/study-plan.json)的课堂检测，先收学生的独立判断，再开投影验证。

| 课时 | 连贯的讲授顺序 | 本次课要听到的理由 |
| --- | --- | --- |
| 第 5 周第 4 次 | 用 5-7 的等势线引入 6-1 第 3、4 页，再比较第 8、9 页 | 金属内场为零只能说明等势，电势值还取决于参考点和接地条件。 |
| 第 6 周第 1 次 | 先看 6-2 第 6 页的正负端，接 6-3 第 2、7 页，回到 6-2 第 10 页判别接线 | 板面自由电荷固定时，电位移不变。介质表面出现的束缚电荷改变电场。 |
| 第 6 周第 2 次 | 6-4 第 4 页确定电容，6-5 第 3、4 页选不变量，最后改做插入介质 | 拉开极板和插入介质对电容的影响相反。每次重画电源与极板之间的电荷通路。 |
| 第 6 周第 3 次 | 用 6-6 第 2、3 页推导，第 5 页验放电，第 7 页比半值 | 放电一个时间常数后，6 V 还剩约 2.21 V。若答 3 V，请学生从曲线读出真正的半衰时间。 |
| 第 6 周第 4 次 | 接续 5-3、5-6，从球对称场求势，回到 6-5 第 6 页用球层积分验算 | 单点的能量密度和整层的能量有不同的半径依赖。 |

6-7 沿用自主学习安排。让学生提交一句能区分“偏向极板”和“到达极板”的判据。复测时把板长减半，观察学生是否会重新计算停留时间。6-6 可用[导学](http://127.0.0.1:8787/learn/study.html?lesson=kin6-6&week=6&meeting=3)里的非零初压问题复测，注意减半的是与终值的差额。

**逐讲演示**

- **6-1，第 8 页**　先让学生在金属层内画一个高斯面。球心由正二变到负二纳库仑，分别报出两壁的电量。进入第 9 页接地，请学生划去原推导中失效的那条守恒关系。
- **6-2，第 8 页**　同一块介质填满两只电容器。要求两组同学分别扮演断开和接通电源的实验者，读出电压比和电荷量比。第 10 页根据读数反推接法。
- **6-3，第 6 页**　把高斯球的半径从半米增加到一米，再增至一点五米。分别记录通量与法向电位移。追问在旁边加一块不同材料后，还能否用同一个数代表整个球面。
- **6-4，第 8 页**　先问中间导体能不能与外界交换电荷。把总电压调到十二伏，学生各算一支的电压，互相检查两者之和。再对照前后两页的填充方向，识别等电荷和等电压条件。
- **6-5，第 4 页**　请学生分别画两个系统的能量流向。板距加倍后，恒压组的电源收到一份初始场能。用第 8 页的曲线核对其中两部分各由谁提供。
- **6-6，第 7 页**　先遮住储能曲线，停在 0.693 个时间常数，让学生给出绿色读数。再调到 1.228，追问电压到了几成。用第 5 页放电图解释为什么先后次序颠倒。
- **6-7，第 2 页**　先算出尘粒横移四厘米需要多久，再求一米通道允许的最大气流速率。试每秒一点五米和两米，要求学生指出前者恰好到达出口处的收尘极，后者还差一厘米。

| 课节 | 页 / 步 | 45 分钟 | 可调 / 演示 | 试讲片段 | 随堂题所在页 |
| --- | ---: | ---: | ---: | --- | --- |
| [6-1 静电场中的导体](http://127.0.0.1:8787/slides.html?course=kin6-1&page=1&mode=step) | 10 / 31 | [9 页](http://127.0.0.1:8787/slides.html?course=kin6-1&page=1&mode=step&route=45) | 10 / 21 | [8 · 腔内放入电荷后，分两步记账](http://127.0.0.1:8787/slides.html?course=kin6-1&page=8&mode=step) | [1](http://127.0.0.1:8787/slides.html?course=kin6-1&page=1&mode=step)、[4](http://127.0.0.1:8787/slides.html?course=kin6-1&page=4&mode=step)、[5](http://127.0.0.1:8787/slides.html?course=kin6-1&page=5&mode=step)、[8](http://127.0.0.1:8787/slides.html?course=kin6-1&page=8&mode=step)、[9](http://127.0.0.1:8787/slides.html?course=kin6-1&page=9&mode=step) |
| [6-2 静电场中的电介质](http://127.0.0.1:8787/slides.html?course=kin6-2&page=1&mode=step) | 10 / 31 | [10 页](http://127.0.0.1:8787/slides.html?course=kin6-2&page=1&mode=step&route=45) | 10 / 21 | [8 · 填满介质后，哪一个量保持不变？](http://127.0.0.1:8787/slides.html?course=kin6-2&page=8&mode=step) | [5](http://127.0.0.1:8787/slides.html?course=kin6-2&page=5&mode=step)、[6](http://127.0.0.1:8787/slides.html?course=kin6-2&page=6&mode=step)、[8](http://127.0.0.1:8787/slides.html?course=kin6-2&page=8&mode=step) |
| [6-3 电位移 有介质时的高斯定理](http://127.0.0.1:8787/slides.html?course=kin6-3&page=1&mode=step) | 8 / 27 | [8 页](http://127.0.0.1:8787/slides.html?course=kin6-3&page=1&mode=step&route=45) | 8 / 19 | [6 · 均匀介质中的自由点电荷](http://127.0.0.1:8787/slides.html?course=kin6-3&page=6&mode=step) | [2](http://127.0.0.1:8787/slides.html?course=kin6-3&page=2&mode=step)、[4](http://127.0.0.1:8787/slides.html?course=kin6-3&page=4&mode=step)、[7](http://127.0.0.1:8787/slides.html?course=kin6-3&page=7&mode=step) |
| [6-4 电容 电容器](http://127.0.0.1:8787/slides.html?course=kin6-4&page=1&mode=step) | 10 / 35 | [10 页](http://127.0.0.1:8787/slides.html?course=kin6-4&page=1&mode=step&route=45) | 10 / 25 | [8 · 串联中的等电荷条件](http://127.0.0.1:8787/slides.html?course=kin6-4&page=8&mode=step) | [4](http://127.0.0.1:8787/slides.html?course=kin6-4&page=4&mode=step)、[8](http://127.0.0.1:8787/slides.html?course=kin6-4&page=8&mode=step) |
| [6-5 静电场的能量 能量密度](http://127.0.0.1:8787/slides.html?course=kin6-5&page=1&mode=step) | 8 / 27 | [8 页](http://127.0.0.1:8787/slides.html?course=kin6-5&page=1&mode=step&route=45) | 8 / 19 | [4 · 让板距增为原来的两倍](http://127.0.0.1:8787/slides.html?course=kin6-5&page=4&mode=step) | [1](http://127.0.0.1:8787/slides.html?course=kin6-5&page=1&mode=step)、[3](http://127.0.0.1:8787/slides.html?course=kin6-5&page=3&mode=step)、[6](http://127.0.0.1:8787/slides.html?course=kin6-5&page=6&mode=step) |
| [6-6 电容器的充放电](http://127.0.0.1:8787/slides.html?course=kin6-6&page=1&mode=step) | 7 / 25 | [7 页](http://127.0.0.1:8787/slides.html?course=kin6-6&page=1&mode=step&route=45) | 7 / 18 | [7 · 半电压和半储能，哪个先到？](http://127.0.0.1:8787/slides.html?course=kin6-6&page=7&mode=step) | [1](http://127.0.0.1:8787/slides.html?course=kin6-6&page=1&mode=step)、[4](http://127.0.0.1:8787/slides.html?course=kin6-6&page=4&mode=step)、[5](http://127.0.0.1:8787/slides.html?course=kin6-6&page=5&mode=step) |
| [6-7 静电的应用](http://127.0.0.1:8787/slides.html?course=kin6-7&page=1&mode=step) | 6 / 21 | [6 页](http://127.0.0.1:8787/slides.html?course=kin6-7&page=1&mode=step&route=45) | 6 / 15 | [2 · 电除尘，颗粒能否到达收尘极？](http://127.0.0.1:8787/slides.html?course=kin6-7&page=2&mode=step) | [1](http://127.0.0.1:8787/slides.html?course=kin6-7&page=1&mode=step)、[2](http://127.0.0.1:8787/slides.html?course=kin6-7&page=2&mode=step)、[4](http://127.0.0.1:8787/slides.html?course=kin6-7&page=4&mode=step)、[6](http://127.0.0.1:8787/slides.html?course=kin6-7&page=6&mode=step) |

<a id="unit-7"></a>

### 第七章　恒定磁场

**第 7 周，四课时。** 第一课时用 7-1 的零读数引出方向测量，再在 7-2 比较不同线圈。第二课时先给薄盒各面标外法线，再给安培环路标绕行方向。第三课时用 7-5 比较荷质比相同的粒子，最后换一种载流子读霍尔电压。第四课时把一段导线弯成闭合线圈，让学生分别判断合力和力矩。7-8、7-9 课后自学，下次交一张标有剩磁和矫顽力的回线图。

**下课前。** 在匀强磁场中把通电线圈转过四分之一圈。请学生在同一幅图上画出两条对边受力和磁矩的方向。若用合力为零推出力矩为零，先标两条力的作用线，再算力臂。

**先预测，再演示。** 下表供备课用。先用第一页收集预测，随后可跳到表末列的变式，检查学生能否把理由用到新条件。

| 课节 | 先问 | 观察与判据 | 变式 |
| --- | --- | --- | --- |
| 7-1 | 一次零读数能排除磁场吗？ | 比较顺场、逆场和横向入射。平行或反平行入射时，即使有场也不受磁力。固定速率，垂直入射时读数最大。 | [第 6 页 · 让磁力达到最大](http://127.0.0.1:8787/slides.html?course=kin7-1&page=6&mode=step) |
| 7-2 | 双环比单环更均匀吗？ | 分别用各自的中心场作单位，比较离中心半个半径处的读数。单环保留约 71.6%，双环保留约 94.6%。衡量均匀性要比较相对变化。 | [第 7 页 · 把线段两端推向无穷远](http://127.0.0.1:8787/slides.html?course=kin7-2&page=7&mode=step) |
| 7-3 | 转动薄盒，通量和会变吗？ | 顶面与底面取外法线。比较 60° 和 120° 时的读数。匀强场中，两个等面积的相对面外法线相反，通量相反。这里每个面的通量可以单独变号。 | [第 9 页 · 圆线圈的正法线与磁场成 60°](http://127.0.0.1:8787/slides.html?course=kin7-3&page=9&mode=step) |
| 7-4 | 轴心的场最强吗？ | 从柱外移向中心。进入导体后，环路围住的电流也随半径减小。里面的磁场正比于半径，外面反比于半径。最大值在柱面上，轴心为零。 | [第 9 页 · 圆柱以内，环路只包围部分电流](http://127.0.0.1:8787/slides.html?course=kin7-4&page=9&mode=step) |
| 7-5 | 落在同一位置的离子质量相同吗？ | 同速、垂直入射。比较单电荷离子和双电荷离子的轨道。只能确定质量与电荷量绝对值之比。质量和电荷量同时加倍，半径不变。 | [第 8 页 · 霍尔电压为何含有电荷的符号？](http://127.0.0.1:8787/slides.html?course=kin7-5&page=8&mode=step) |
| 7-6 | 导线越长，合力越大吗？ | 弧长继续增加时，观察两端的距离怎样变。匀强场里合力由有向弦决定。半圆时最大，到整圆时首尾重合，合力为零。 | [第 7 页 · 半圆上的力为什么不按弧长计算？](http://127.0.0.1:8787/slides.html?course=kin7-6&page=7&mode=step) |
| 7-7 | 线圈为什么要换向？ | 沿转动方向越过半圈，比较换向前后的力矩符号。不换向时越过半圈力矩变号。每半圈反转电流能维持同向驱动，仍有零力矩位置。 | [第 6 页 · 同向和反向都能稳定吗？](http://127.0.0.1:8787/slides.html?course=kin7-7&page=6&mode=step) |
| 7-8 | 磁芯里面处处一样强吗？ | 同样的自由电流，比较不同半径的圆周长。理想密绕螺绕环内，环路越小，磁场强度越大。近似取平均半径要求截面相对较小。 | [第 8 页 · 螺绕环内侧和外侧各算一次](http://127.0.0.1:8787/slides.html?course=kin7-8&page=8&mode=step) |
| 7-9 | 外场回到零，磁化也归零吗？ | 分别从正、负饱和回到原点所在的竖线。相同外场可以对应不同的剩余磁化，须知道磁化历史。 | [第 5 页 · 读一圈磁滞回线](http://127.0.0.1:8787/slides.html?course=kin7-9&page=5&mode=step) |

| 课节 | 页 / 步 | 45 分钟 | 可调 / 演示 | 试讲片段 | 随堂题所在页 |
| --- | ---: | ---: | ---: | --- | --- |
| [7-1 磁场与磁感应强度](http://127.0.0.1:8787/slides.html?course=kin7-1&page=1&mode=step) | 12 / 41 | [10 页](http://127.0.0.1:8787/slides.html?course=kin7-1&page=1&mode=step&route=45) | 12 / 19 | [6 · 让磁力达到最大](http://127.0.0.1:8787/slides.html?course=kin7-1&page=6&mode=step) | [5](http://127.0.0.1:8787/slides.html?course=kin7-1&page=5&mode=step)、[6](http://127.0.0.1:8787/slides.html?course=kin7-1&page=6&mode=step)、[7](http://127.0.0.1:8787/slides.html?course=kin7-1&page=7&mode=step) |
| [7-2 毕奥–萨伐尔定律](http://127.0.0.1:8787/slides.html?course=kin7-2&page=1&mode=step) | 12 / 39 | [10 页](http://127.0.0.1:8787/slides.html?course=kin7-2&page=1&mode=step&route=45) | 12 / 16 | [7 · 把线段两端推向无穷远](http://127.0.0.1:8787/slides.html?course=kin7-2&page=7&mode=step) | [4](http://127.0.0.1:8787/slides.html?course=kin7-2&page=4&mode=step)、[5](http://127.0.0.1:8787/slides.html?course=kin7-2&page=5&mode=step)、[11](http://127.0.0.1:8787/slides.html?course=kin7-2&page=11&mode=step) |
| [7-3 磁通量与磁场的高斯定理](http://127.0.0.1:8787/slides.html?course=kin7-3&page=1&mode=step) | 10 / 32 | [8 页](http://127.0.0.1:8787/slides.html?course=kin7-3&page=1&mode=step&route=45) | 10 / 15 | [9 · 圆线圈的正法线与磁场成 60°](http://127.0.0.1:8787/slides.html?course=kin7-3&page=9&mode=step) | [4](http://127.0.0.1:8787/slides.html?course=kin7-3&page=4&mode=step)、[5](http://127.0.0.1:8787/slides.html?course=kin7-3&page=5&mode=step)、[9](http://127.0.0.1:8787/slides.html?course=kin7-3&page=9&mode=step) |
| [7-4 安培环路定理](http://127.0.0.1:8787/slides.html?course=kin7-4&page=1&mode=step) | 10 / 33 | [9 页](http://127.0.0.1:8787/slides.html?course=kin7-4&page=1&mode=step&route=45) | 10 / 16 | [9 · 圆柱以内，环路只包围部分电流](http://127.0.0.1:8787/slides.html?course=kin7-4&page=9&mode=step) | [3](http://127.0.0.1:8787/slides.html?course=kin7-4&page=3&mode=step)、[4](http://127.0.0.1:8787/slides.html?course=kin7-4&page=4&mode=step)、[9](http://127.0.0.1:8787/slides.html?course=kin7-4&page=9&mode=step) |
| [7-5 带电粒子在电磁场中的运动](http://127.0.0.1:8787/slides.html?course=kin7-5&page=1&mode=step) | 9 / 30 | [8 页](http://127.0.0.1:8787/slides.html?course=kin7-5&page=1&mode=step&route=45) | 9 / 12 | [8 · 霍尔电压为何含有电荷的符号？](http://127.0.0.1:8787/slides.html?course=kin7-5&page=8&mode=step) | [4](http://127.0.0.1:8787/slides.html?course=kin7-5&page=4&mode=step)、[7](http://127.0.0.1:8787/slides.html?course=kin7-5&page=7&mode=step)、[8](http://127.0.0.1:8787/slides.html?course=kin7-5&page=8&mode=step) |
| [7-6 磁场对载流导线的作用](http://127.0.0.1:8787/slides.html?course=kin7-6&page=1&mode=step) | 8 / 28 | [8 页](http://127.0.0.1:8787/slides.html?course=kin7-6&page=1&mode=step&route=45) | 8 / 10 | [7 · 半圆上的力为什么不按弧长计算？](http://127.0.0.1:8787/slides.html?course=kin7-6&page=7&mode=step) | [4](http://127.0.0.1:8787/slides.html?course=kin7-6&page=4&mode=step)、[5](http://127.0.0.1:8787/slides.html?course=kin7-6&page=5&mode=step)、[6](http://127.0.0.1:8787/slides.html?course=kin7-6&page=6&mode=step) |
| [7-7 磁场对载流线圈的作用](http://127.0.0.1:8787/slides.html?course=kin7-7&page=1&mode=step) | 8 / 26 | [8 页](http://127.0.0.1:8787/slides.html?course=kin7-7&page=1&mode=step&route=45) | 8 / 13 | [6 · 同向和反向都能稳定吗？](http://127.0.0.1:8787/slides.html?course=kin7-7&page=6&mode=step) | [4](http://127.0.0.1:8787/slides.html?course=kin7-7&page=4&mode=step)、[5](http://127.0.0.1:8787/slides.html?course=kin7-7&page=5&mode=step)、[6](http://127.0.0.1:8787/slides.html?course=kin7-7&page=6&mode=step) |
| [7-8 磁介质与磁场强度](http://127.0.0.1:8787/slides.html?course=kin7-8&page=1&mode=step) | 9 / 30 | [8 页](http://127.0.0.1:8787/slides.html?course=kin7-8&page=1&mode=step&route=45) | 9 / 12 | [8 · 螺绕环内侧和外侧各算一次](http://127.0.0.1:8787/slides.html?course=kin7-8&page=8&mode=step) | [5](http://127.0.0.1:8787/slides.html?course=kin7-8&page=5&mode=step)、[6](http://127.0.0.1:8787/slides.html?course=kin7-8&page=6&mode=step)、[7](http://127.0.0.1:8787/slides.html?course=kin7-8&page=7&mode=step) |
| [7-9 铁磁质](http://127.0.0.1:8787/slides.html?course=kin7-9&page=1&mode=step) | 9 / 27 | [8 页](http://127.0.0.1:8787/slides.html?course=kin7-9&page=1&mode=step&route=45) | 9 / 11 | [5 · 读一圈磁滞回线](http://127.0.0.1:8787/slides.html?course=kin7-9&page=5&mode=step) | [4](http://127.0.0.1:8787/slides.html?course=kin7-9&page=4&mode=step)、[5](http://127.0.0.1:8787/slides.html?course=kin7-9&page=5&mode=step)、[6](http://127.0.0.1:8787/slides.html?course=kin7-9&page=6&mode=step) |

<a id="unit-8"></a>

### 第八章　电磁感应

**第 8 周，四课时。** 第一课时固定绕向和法向，让学生在同一张纸上画磁通量与电动势。第二课时先分段算转动棒的贡献，再比较静止线圈内的感生电场。第三课时用 8-3、8-4 把磁通链、互感和储能连起来。第四课时回看 5-3 的电通量和 7-4 的环路，最后在 8-5 为同一条边界换一张曲面。

**下课前。** 电阻不变且忽略自感时，磁体沿相同路径反向移回。要求学生分别预测峰值、净通过电荷与焦耳热。先问是否知道运动快慢。仅凭起终点能确定带符号的电荷积分，不能确定峰值和发热量。

**先预测，再演示。** 下表供备课用。先用第一页收集预测，随后可跳到表末列的变式，检查学生能否把理由用到新条件。

| 课节 | 先问 | 观察与判据 | 变式 |
| --- | --- | --- | --- |
| 8-1 | 磁通最大，电动势也最大吗？ | 先看曲线的高度，再看切线的斜率。磁通取极值时变化率为零。转过四分之一圈，磁通过零，电动势绝对值最大。 | [第 8 页 · 快抽与慢抽，流过截面的净电荷一样吗？](http://127.0.0.1:8787/slides.html?course=kin8-1&page=8&mode=step) |
| 8-2 | 棒端速率能代表整根棒吗？ | 从转轴到棒端，每一小段的速度随位置改变。沿棒的平均速率是端点速率的一半。用端点速度计算，所得电动势是实际值的两倍。 | [第 5 页 · 转动棒的速度从零线性增加](http://127.0.0.1:8787/slides.html?course=kin8-2&page=5&mode=step) |
| 8-3 | 开路的副线圈也有电压吗？ | 原线圈电流改变时，比较两个线圈的磁通链变化率。开路只表示没有负载电流。此例副线圈电动势大小为 4k 伏，耦合系数大于 0.5 时超过原线圈的 2 伏。 | [第 11 页 · 耦合系数决定互感上限](http://127.0.0.1:8787/slides.html?course=kin8-3&page=11&mode=step) |
| 8-4 | 一半宽度能分到一半能量吗？ | 把分界放在半径为内半径 2.5 倍处，比较两侧。靠内的半段约占 66.1%。两侧半径比相等才平分磁能，分界半径应为内半径的两倍。 | [第 7 页 · 同轴电缆，等宽圆柱壳贡献相等吗？](http://127.0.0.1:8787/slides.html?course=kin8-4&page=7&mode=step) |
| 8-5 | 板间的电流从哪里来？ | 半径减半后，比较圆面覆盖的面积和整个板面面积。板间的电位移在变化。均匀充电时，半径减半只覆盖四分之一面积，读数为 0.50 A。 | [第 2 页 · 同一条回路可以张开两张不同的面](http://127.0.0.1:8787/slides.html?course=kin8-5&page=2&mode=step) |

| 课节 | 页 / 步 | 45 分钟 | 可调 / 演示 | 试讲片段 | 随堂题所在页 |
| --- | ---: | ---: | ---: | --- | --- |
| [8-1 电磁感应定律](http://127.0.0.1:8787/slides.html?course=kin8-1&page=1&mode=step) | 9 / 31 | [8 页](http://127.0.0.1:8787/slides.html?course=kin8-1&page=1&mode=step&route=45) | 9 / 14 | [8 · 快抽与慢抽，流过截面的净电荷一样吗？](http://127.0.0.1:8787/slides.html?course=kin8-1&page=8&mode=step) | [3](http://127.0.0.1:8787/slides.html?course=kin8-1&page=3&mode=step)、[6](http://127.0.0.1:8787/slides.html?course=kin8-1&page=6&mode=step)、[8](http://127.0.0.1:8787/slides.html?course=kin8-1&page=8&mode=step) |
| [8-2 动生电动势与感生电动势](http://127.0.0.1:8787/slides.html?course=kin8-2&page=1&mode=step) | 10 / 34 | [9 页](http://127.0.0.1:8787/slides.html?course=kin8-2&page=1&mode=step&route=45) | 10 / 17 | [5 · 转动棒的速度从零线性增加](http://127.0.0.1:8787/slides.html?course=kin8-2&page=5&mode=step) | [3](http://127.0.0.1:8787/slides.html?course=kin8-2&page=3&mode=step)、[5](http://127.0.0.1:8787/slides.html?course=kin8-2&page=5&mode=step)、[7](http://127.0.0.1:8787/slides.html?course=kin8-2&page=7&mode=step) |
| [8-3 自感与互感](http://127.0.0.1:8787/slides.html?course=kin8-3&page=1&mode=step) | 13 / 43 | [10 页](http://127.0.0.1:8787/slides.html?course=kin8-3&page=1&mode=step&route=45) | 13 / 19 | [11 · 耦合系数决定互感上限](http://127.0.0.1:8787/slides.html?course=kin8-3&page=11&mode=step) | [3](http://127.0.0.1:8787/slides.html?course=kin8-3&page=3&mode=step)、[4](http://127.0.0.1:8787/slides.html?course=kin8-3&page=4&mode=step)、[11](http://127.0.0.1:8787/slides.html?course=kin8-3&page=11&mode=step) |
| [8-4 磁场的能量](http://127.0.0.1:8787/slides.html?course=kin8-4&page=1&mode=step) | 9 / 31 | [8 页](http://127.0.0.1:8787/slides.html?course=kin8-4&page=1&mode=step&route=45) | 9 / 12 | [7 · 同轴电缆，等宽圆柱壳贡献相等吗？](http://127.0.0.1:8787/slides.html?course=kin8-4&page=7&mode=step) | [3](http://127.0.0.1:8787/slides.html?course=kin8-4&page=3&mode=step)、[5](http://127.0.0.1:8787/slides.html?course=kin8-4&page=5&mode=step)、[7](http://127.0.0.1:8787/slides.html?course=kin8-4&page=7&mode=step) |
| [8-5 位移电流与麦克斯韦方程组](http://127.0.0.1:8787/slides.html?course=kin8-5&page=1&mode=step) | 10 / 34 | [9 页](http://127.0.0.1:8787/slides.html?course=kin8-5&page=1&mode=step&route=45) | 10 / 15 | [2 · 同一条回路可以张开两张不同的面](http://127.0.0.1:8787/slides.html?course=kin8-5&page=2&mode=step) | [3](http://127.0.0.1:8787/slides.html?course=kin8-5&page=3&mode=step)、[4](http://127.0.0.1:8787/slides.html?course=kin8-5&page=4&mode=step)、[9](http://127.0.0.1:8787/slides.html?course=kin8-5&page=9&mode=step) |

<a id="unit-9"></a>

### 第九章　振动

**第 9 周，四课时。** 第一课时从 9-1 的同位置、反速度出发，用 9-2 的旋转矢量分辨相位。第二课时比较 9-3 的平衡位置与 9-4 的能量曲线。第三课时先让学生用两根箭头预测合成振幅，再让相角连续变化。第四课时从受迫振动的位移峰转到理想 LC 回路，强调有驱动与自由振荡的区别。9-8 留作课后检验，让学生给单摆计时提出一个带误差要求的振幅上限。

**下课前。** 给出同一位移的两个时刻，要求画出两根相位矢量并说明哪一次正向通过。若只凭位移选相位，让学生在两根矢量末端沿转向各画一小段切线，再投影到位移轴上。

**先预测，再演示。** 下表供备课用。先用第一页收集预测，随后可跳到表末列的变式，检查学生能否把理由用到新条件。

| 课节 | 先问 | 观察与判据 | 变式 |
| --- | --- | --- | --- |
| 9-2 | 影子过原点时会停住吗？ | 比较转角 90° 和 270°。投影相同，端点的切向速度呢？两次位移都为零，速度分别向左和向右，速率都最大。 | [第 15 页 · 用所占圆周的比例核对](http://127.0.0.1:8787/slides.html?course=rotvec&page=15&mode=step) |
| 9-3 | 把摆线放长，周期怎样变？ | 保持初始摆角很小，先把摆长从 0.5 m 调到 1 m。摆长加倍，周期增至原来的根号二倍。要让周期加倍须把摆长变为四倍。 | [第 7 页 · 在最低点附近作小角近似](http://127.0.0.1:8787/slides.html?course=pendulum&page=7&mode=step) |
| 9-4 | 走了一半，势能也剩一半吗？ | 从右端释放。比较端点和半幅处的两条能量条。势能与位移平方成正比，所以半幅处势能占四分之一，动能占四分之三。 | [第 8 页 · 油滴越来越多，振幅与间隔怎样变化？](http://127.0.0.1:8787/slides.html?course=energy&page=8&mode=step) |
| 9-5 | 反相就一定完全抵消吗？ | 比较两支等长箭头和两支不等长箭头的矢量和。反相时合振幅是两振幅之差的绝对值。等幅才能完全抵消。 | [第 12 页 · 等幅矢量能否首尾闭合？](http://127.0.0.1:8787/slides.html?course=compose&page=12&mode=step) |
| 9-6 | 峰值只会变矮吗？ | 固定驱动力振幅，缓慢提高频率，观察两组稳态位移。较强的阻尼使位移峰降低并向低频移动。阻尼比达到根号二的倒数时，非零频率峰消失。 | [第 10 页 · 位移峰在哪里？](http://127.0.0.1:8787/slides.html?course=damping&page=10&mode=step) |
| 9-7 | 电容器放完电，振荡就结束了吗？ | 从电荷最大开始，观察四分之一周期后的电流和能量。电荷过零时电流绝对值最大，能量都在磁场里，电流使电容器反向充电。 | [第 6 页 · 用电荷振幅求电流振幅](http://127.0.0.1:8787/slides.html?course=emosc&page=6&mode=step) |
| 9-8 | 摆到正上方，重力矩多大？ | 画出重力作用线。偏角从竖直向下量起。摆球位于正上方时力臂为零，力矩为零。把小角度近似用到这里会得到错误的非零力矩。 | [第 11 页 · 用单摆计时，近似应该精确到哪一步？](http://127.0.0.1:8787/slides.html?course=nonlinear&page=11&mode=step) |

| 课节 | 页 / 步 | 45 分钟 | 可调 / 演示 | 试讲片段 | 随堂题所在页 |
| --- | ---: | ---: | ---: | --- | --- |
| [9-1 简谐振动](http://127.0.0.1:8787/slides.html?course=shm&page=1&mode=step) | 16 / 51 | [12 页](http://127.0.0.1:8787/slides.html?course=shm&page=1&mode=step&route=45) | 16 / 23 | [8 · 同一时刻读三条曲线](http://127.0.0.1:8787/slides.html?course=shm&page=8&mode=step) | [4](http://127.0.0.1:8787/slides.html?course=shm&page=4&mode=step)、[12](http://127.0.0.1:8787/slides.html?course=shm&page=12&mode=step)、[16](http://127.0.0.1:8787/slides.html?course=shm&page=16&mode=step) |
| [9-2 旋转矢量](http://127.0.0.1:8787/slides.html?course=rotvec&page=1&mode=step) | 15 / 44 | [14 页](http://127.0.0.1:8787/slides.html?course=rotvec&page=1&mode=step&route=45) | 15 / 24 | [15 · 用所占圆周的比例核对](http://127.0.0.1:8787/slides.html?course=rotvec&page=15&mode=step) | [3](http://127.0.0.1:8787/slides.html?course=rotvec&page=3&mode=step)、[15](http://127.0.0.1:8787/slides.html?course=rotvec&page=15&mode=step) |
| [9-3 单摆和复摆](http://127.0.0.1:8787/slides.html?course=pendulum&page=1&mode=step) | 9 / 29 | [9 页](http://127.0.0.1:8787/slides.html?course=pendulum&page=1&mode=step&route=45) | 9 / 13 | [7 · 在最低点附近作小角近似](http://127.0.0.1:8787/slides.html?course=pendulum&page=7&mode=step) | [2](http://127.0.0.1:8787/slides.html?course=pendulum&page=2&mode=step)、[9](http://127.0.0.1:8787/slides.html?course=pendulum&page=9&mode=step) |
| [9-4 简谐振动的能量](http://127.0.0.1:8787/slides.html?course=energy&page=1&mode=step) | 9 / 31 | [9 页](http://127.0.0.1:8787/slides.html?course=energy&page=1&mode=step&route=45) | 9 / 13 | [8 · 油滴越来越多，振幅与间隔怎样变化？](http://127.0.0.1:8787/slides.html?course=energy&page=8&mode=step) | [2](http://127.0.0.1:8787/slides.html?course=energy&page=2&mode=step)、[9](http://127.0.0.1:8787/slides.html?course=energy&page=9&mode=step) |
| [9-5 简谐振动的合成](http://127.0.0.1:8787/slides.html?course=compose&page=1&mode=step) | 16 / 49 | [11 页](http://127.0.0.1:8787/slides.html?course=compose&page=1&mode=step&route=45) | 16 / 22 | [12 · 等幅矢量能否首尾闭合？](http://127.0.0.1:8787/slides.html?course=compose&page=12&mode=step) | [2](http://127.0.0.1:8787/slides.html?course=compose&page=2&mode=step)、[16](http://127.0.0.1:8787/slides.html?course=compose&page=16&mode=step) |
| [9-6 阻尼振动、受迫振动与共振](http://127.0.0.1:8787/slides.html?course=damping&page=1&mode=step) | 10 / 33 | [10 页](http://127.0.0.1:8787/slides.html?course=damping&page=1&mode=step&route=45) | 10 / 13 | [10 · 位移峰在哪里？](http://127.0.0.1:8787/slides.html?course=damping&page=10&mode=step) | [8](http://127.0.0.1:8787/slides.html?course=damping&page=8&mode=step)、[10](http://127.0.0.1:8787/slides.html?course=damping&page=10&mode=step) |
| [9-7 电磁振荡](http://127.0.0.1:8787/slides.html?course=emosc&page=1&mode=step) | 8 / 27 | [8 页](http://127.0.0.1:8787/slides.html?course=emosc&page=1&mode=step&route=45) | 8 / 12 | [6 · 用电荷振幅求电流振幅](http://127.0.0.1:8787/slides.html?course=emosc&page=6&mode=step) | [2](http://127.0.0.1:8787/slides.html?course=emosc&page=2&mode=step)、[8](http://127.0.0.1:8787/slides.html?course=emosc&page=8&mode=step) |
| [9-8 非线性系统初步](http://127.0.0.1:8787/slides.html?course=nonlinear&page=1&mode=step) | 11 / 36 | [10 页](http://127.0.0.1:8787/slides.html?course=nonlinear&page=1&mode=step&route=45) | 11 / 16 | [11 · 用单摆计时，近似应该精确到哪一步？](http://127.0.0.1:8787/slides.html?course=nonlinear&page=11&mode=step) | [3](http://127.0.0.1:8787/slides.html?course=nonlinear&page=3&mode=step)、[11](http://127.0.0.1:8787/slides.html?course=nonlinear&page=11&mode=step) |

<a id="unit-10"></a>

### 第十章　波动

**第 10 周，四课时。** 第一课时给绳上一个质元做记号，一组记录质元，一组记录波峰。用两张表写出传播时延，最后判断波函数中的符号。第二课时让学生先画出速率和斜率，在同一时刻比较动能与势能，再转到两列波的叠加。第三课时从一端固定的绳子出发，先猜反射脉冲方向，再找波节。第四课时分别移动声源和听者，让学生从波面间距推导两个不同的频率比。

**下课前。** 给出向右传播的波形图，在曲线上选一个斜率为正的点，让学生画出横向速度。若画成向上，用手遮住该点右边，问下一瞬间到达的是左边哪一段。请学生把图翻成反向传播，重新作答。

**先预测，再演示。** 下表供备课用。先用第一页收集预测，随后可跳到表末列的变式，检查学生能否把理由用到新条件。

| 课节 | 先问 | 观察与判据 | 变式 |
| --- | --- | --- | --- |
| 10-1 | 提高振动频率，波峰会跑得更快吗？ | 数一数八米长的弦上有几个波长。张力和线密度不变，波速仍是每秒 40 米。频率加倍，波长从 4 米减到 2 米。 | [第 8 页 · 进入另一种介质，什么保持不变？](http://127.0.0.1:8787/slides.html?course=kin10-1&page=8&mode=step) |
| 10-2 | 两个质元先后经过波峰，相隔多久？ | 从蓝点在波峰时起计时，看绿点何时第一次到达波峰。波速每秒 2 米。两点相距 1 米，后一个质元晚半秒到达波峰。 | [第 7 页 · 怎样判断向左还是向右？](http://127.0.0.1:8787/slides.html?course=kin10-2&page=7&mode=step) |
| 10-3 | 波峰处的能量最大吗？ | 从波峰开始，比较红色速度箭头和绿色切线。小振幅简谐行波中，波峰处横向速度和弦的斜率都为零，经过平衡位置时二者的大小同时达到最大。 | [第 3 页 · 弦的两种能量为什么同增同减？](http://127.0.0.1:8787/slides.html?course=kin10-3&page=3&mode=step) |
| 10-4 | 只改一个波源的相位，加强点会消失吗？ | 保持路径不变，给一路振动增加半个周期的延迟。原来同相的点变成反相。只有两路振幅也相等时才完全抵消。图中按等效波程差调节。 | [第 8 页 · 在同一时刻相减，时间项消去](http://127.0.0.1:8787/slides.html?course=kin10-4&page=8&mode=step) |
| 10-5 | 为什么波腹的位置保持不变？ | 沿着弦移动标记，比较不同位置的振幅。反向传播的等幅同频波叠加，振幅只随位置改变。相邻波节之间正中是波腹。 | [第 7 页 · 时间平均能流为零，能量还会变吗？](http://127.0.0.1:8787/slides.html?course=kin10-5&page=7&mode=step) |
| 10-6 | 只要接近速度相同，听到的音调就一样吗？ | 比较声源靠近和听者靠近，哪一种改变了空气中的波长？相对空气的靠近分量取正。声源运动改变波长，听者运动改变遇到波面的频率。相同接近速度下，两者效果有别。 | [第 5 页 · 声源移动，相邻波面在哪里发出？](http://127.0.0.1:8787/slides.html?course=kin10-6&page=5&mode=step) |

| 课节 | 页 / 步 | 45 分钟 | 可调 / 演示 | 试讲片段 | 随堂题所在页 |
| --- | ---: | ---: | ---: | --- | --- |
| [10-1 机械波的产生和传播](http://127.0.0.1:8787/slides.html?course=kin10-1&page=1&mode=step) | 12 / 35 | [10 页](http://127.0.0.1:8787/slides.html?course=kin10-1&page=1&mode=step&route=45) | 12 / 17 | [8 · 进入另一种介质，什么保持不变？](http://127.0.0.1:8787/slides.html?course=kin10-1&page=8&mode=step) | [4](http://127.0.0.1:8787/slides.html?course=kin10-1&page=4&mode=step)、[7](http://127.0.0.1:8787/slides.html?course=kin10-1&page=7&mode=step)、[10](http://127.0.0.1:8787/slides.html?course=kin10-1&page=10&mode=step) |
| [10-2 平面简谐波的波函数](http://127.0.0.1:8787/slides.html?course=kin10-2&page=1&mode=step) | 11 / 38 | [9 页](http://127.0.0.1:8787/slides.html?course=kin10-2&page=1&mode=step&route=45) | 11 / 16 | [7 · 怎样判断向左还是向右？](http://127.0.0.1:8787/slides.html?course=kin10-2&page=7&mode=step) | [3](http://127.0.0.1:8787/slides.html?course=kin10-2&page=3&mode=step)、[7](http://127.0.0.1:8787/slides.html?course=kin10-2&page=7&mode=step)、[10](http://127.0.0.1:8787/slides.html?course=kin10-2&page=10&mode=step) |
| [10-3 波的能量与能流密度](http://127.0.0.1:8787/slides.html?course=kin10-3&page=1&mode=step) | 11 / 36 | [9 页](http://127.0.0.1:8787/slides.html?course=kin10-3&page=1&mode=step&route=45) | 11 / 17 | [3 · 弦的两种能量为什么同增同减？](http://127.0.0.1:8787/slides.html?course=kin10-3&page=3&mode=step) | [3](http://127.0.0.1:8787/slides.html?course=kin10-3&page=3&mode=step)、[7](http://127.0.0.1:8787/slides.html?course=kin10-3&page=7&mode=step)、[10](http://127.0.0.1:8787/slides.html?course=kin10-3&page=10&mode=step) |
| [10-4 惠更斯原理、衍射与干涉](http://127.0.0.1:8787/slides.html?course=kin10-4&page=1&mode=step) | 12 / 40 | [10 页](http://127.0.0.1:8787/slides.html?course=kin10-4&page=1&mode=step&route=45) | 12 / 16 | [8 · 在同一时刻相减，时间项消去](http://127.0.0.1:8787/slides.html?course=kin10-4&page=8&mode=step) | [7](http://127.0.0.1:8787/slides.html?course=kin10-4&page=7&mode=step)、[8](http://127.0.0.1:8787/slides.html?course=kin10-4&page=8&mode=step)、[11](http://127.0.0.1:8787/slides.html?course=kin10-4&page=11&mode=step) |
| [10-5 驻波](http://127.0.0.1:8787/slides.html?course=kin10-5&page=1&mode=step) | 11 / 35 | [10 页](http://127.0.0.1:8787/slides.html?course=kin10-5&page=1&mode=step&route=45) | 11 / 17 | [7 · 时间平均能流为零，能量还会变吗？](http://127.0.0.1:8787/slides.html?course=kin10-5&page=7&mode=step) | [4](http://127.0.0.1:8787/slides.html?course=kin10-5&page=4&mode=step)、[5](http://127.0.0.1:8787/slides.html?course=kin10-5&page=5&mode=step)、[10](http://127.0.0.1:8787/slides.html?course=kin10-5&page=10&mode=step) |
| [10-6 多普勒效应](http://127.0.0.1:8787/slides.html?course=kin10-6&page=1&mode=step) | 11 / 37 | [10 页](http://127.0.0.1:8787/slides.html?course=kin10-6&page=1&mode=step&route=45) | 11 / 16 | [5 · 声源移动，相邻波面在哪里发出？](http://127.0.0.1:8787/slides.html?course=kin10-6&page=5&mode=step) | [3](http://127.0.0.1:8787/slides.html?course=kin10-6&page=3&mode=step)、[7](http://127.0.0.1:8787/slides.html?course=kin10-6&page=7&mode=step)、[8](http://127.0.0.1:8787/slides.html?course=kin10-6&page=8&mode=step) |

<a id="unit-11"></a>

### 第十一章　光学

**第 11 周，四课时。** 第一课时连接相干条件与双缝几何，板书缝距和屏距，先数间隔再算波长。第二课时沿同一出射波面对齐两束反射光，另列反射相移。第三课时对照劈尖与牛顿环，最后让学生把干涉仪的条纹数换成镜面位移。第四课时从孔径和传播距离判断近似条件，用单缝第一暗纹确定中央亮区边界。

**第 12 周，四课时。** 第一课时从两颗星能否分开讲圆孔衍射，第二课时把光栅主极大和单缝包络画在同一角度轴上。第三课时用三片偏振片检验投影法则，转到玻璃反光。第四课时做混合习题，请学生按能否叠加振幅、孔径与偏振方向选模型。双折射、波片、液晶和几何光学可分组预习，汇报时各画一条光路，先说明角度的起点。

**下课前。** 提问“空气中的薄膜放到玻璃上，原来最暗的厚度还最暗吗？”让学生逐个界面比较折射率。若仍沿用空气膜公式，要求把两个反射相移分别标在光路旁，再作判断。

**先预测，再演示。** 下表供备课用。先用第一页收集预测，随后可跳到表末列的变式，检查学生能否把理由用到新条件。

| 课节 | 先问 | 观察与判据 | 变式 |
| --- | --- | --- | --- |
| 11-1 | 两束光都开着，为什么可以没有条纹？ | 相位差从零调到半周，分别看两种偏振配置的光强。同向偏振时明暗随相位差变化。正交偏振时交叉项为零，探测器读到两束光的光强之和。 | [第 6 页 · 相干性与条纹可见度有何区别？](http://127.0.0.1:8787/slides.html?course=opt11-1&page=6&mode=step) |
| 11-2 | 红光与蓝光，谁的第一级亮纹更远？ | 从中央亮纹出发，量到两色各自第一级亮纹的距离。同样的双缝和屏距，红光波长较长。红光第一级距中心 1.30 毫米，蓝光为 0.90 毫米。 | [第 3 页 · 为什么波程差正比于屏上位置？](http://127.0.0.1:8787/slides.html?course=opt11-2&page=3&mode=step) |
| 11-3 | 透明膜越厚，反射越强吗？ | 从零开始增加膜厚。找到第一次最亮和再次最暗的位置。空气包围薄膜，两束反射光间有一次相对半波损失。100 纳米处反射最强，200 纳米处又相消。 | [第 4 页 · 斜入射为什么要减去一段外部光程？](http://127.0.0.1:8787/slides.html?course=opt11-3&page=4&mode=step) |
| 11-4 | 等厚条纹为什么有时等距，有时越来越密？ | 按第 1、4、9 级选取暗环，比较半径及其平方。理想接触的空气膜中，三个半径之比为 1 比 2 比 3。相同级次差在外圈对应更小的半径差。 | [第 18 页 · 例题　怎样测量接近 1 的折射率？](http://127.0.0.1:8787/slides.html?course=opt11-4&page=18&mode=step) |
| 11-5 | 屏已经很远了，能否当作远场？ | 在同一屏距下比较两个孔的菲涅耳数。孔边与中心的近轴传播相位差约为 πF。孔半径加倍，达到相同近似精度所需的距离变为四倍。 | [第 6 页 · 远场近似究竟忽略什么？](http://127.0.0.1:8787/slides.html?course=opt11-5&page=6&mode=step) |
| 11-6 | 缝加宽，中央亮纹会变宽吗？ | 从峰顶向两侧找第一暗纹，比较两图的宽度。焦距和波长不变，近轴范围内缝宽加倍，中央亮纹宽度减半。归一化的峰值不能用来比较绝对亮度。 | [第 9 页 · 中央亮纹要量两侧](http://127.0.0.1:8787/slides.html?course=opt11-6&page=9&mode=step) |
| 11-7 | 两颗星相距一角秒，多大的镜头才能分开？ | 保持两星夹角不变，增大口径，观察两峰间的凹陷。一角秒约为 4.85 微弧度。波长 550 纳米时，按瑞利判据需要约 13.8 厘米口径。 | [第 5 页 · 主峰之间的凹陷从哪里来？](http://127.0.0.1:8787/slides.html?course=opt11-7&page=5&mode=step) |
| 11-8 | 有些级次满足光栅方程，为何没有亮纹？ | 检查第 3 级的方向是否落在单缝衍射暗纹上。光栅常数为缝宽的三倍。非零的三的倍数级恰好落在包络零点，零级仍在。 | [第 7 页 · 谁把主极大消掉了？](http://127.0.0.1:8787/slides.html?course=opt11-8&page=7&mode=step) |
| 11-9 | 多插一片偏振片，反而有光透过？ | 缓缓转动中间一片，比较两端和中间的亮度。自然光先损失一半强度，再经过两次投影。中间片转到 45 度时透射最强，等于原来强度的八分之一。 | [第 6 页 · 从电场投影到强度](http://127.0.0.1:8787/slides.html?course=opt11-9&page=6&mode=step) |
| 11-10 | 玻璃反光能被一片检偏器完全消掉吗？ | 改变入射角，寻找反射光中平行于入射面的分量为零的位置。对空气到玻璃的单一无吸收界面，约 56.3 度入射时只剩 s 偏振反射光，合适的检偏器能将它消去。 | [第 9 页 · 由两条法线的夹角求板的倾角](http://127.0.0.1:8787/slides.html?course=opt11-10&page=9&mode=step) |
| 11-11 | 两种光什么时候有相同的相速度？ | 让波矢逐渐转向光轴，比较两个相速度。波矢平行光轴时，两种偏振的相速度相同。这与一般方向上的光线是否偏离波矢是不同的问题。 | [第 6 页 · 非普通波的有效折射率](http://127.0.0.1:8787/slides.html?course=opt11-11&page=6&mode=step) |
| 11-12 | 在正交偏振片之间加波片，什么时候最亮？ | 入射偏振与快轴成 45 度。将光程差从零调到半个波长。此时半波片使线偏振方向转过直角，正交检偏器透射最强。四分之一波片后的圆偏振光只透过一半。 | [第 6 页 · 正交检偏时两个投影相减](http://127.0.0.1:8787/slides.html?course=opt11-12&page=6&mode=step) |
| 11-13 | 把偏振方向转过直角，像素一定变暗吗？ | 固定起偏器，比较平行和正交两种检偏方向。理想旋光模型中，偏振方向转过直角，平行配置变暗，正交配置变亮。实际液晶还要考虑相位延迟。 | [第 7 页 · 电控双折射是另一种调光方式](http://127.0.0.1:8787/slides.html?course=opt11-13&page=7&mode=step) |
| 11-14 | 拍摄近处的物体，镜头要离感光面更远吗？ | 把物体从远处向焦点外侧移动，追踪实像。物体在焦点以外靠近凸透镜时，像距增大，倒立实像变大。要重新合焦，就要增加镜头与感光面的间距。 | [第 9 页 · 把透镜浸入液体，焦距为何会变？](http://127.0.0.1:8787/slides.html?course=opt11-14&page=9&mode=step) |

| 课节 | 页 / 步 | 45 分钟 | 可调 / 演示 | 试讲片段 | 随堂题所在页 |
| --- | ---: | ---: | ---: | --- | --- |
| [11-1 相干光](http://127.0.0.1:8787/slides.html?course=opt11-1&page=1&mode=step) | 14 / 45 | [11 页](http://127.0.0.1:8787/slides.html?course=opt11-1&page=1&mode=step&route=45) | 14 / 20 | [6 · 相干性与条纹可见度有何区别？](http://127.0.0.1:8787/slides.html?course=opt11-1&page=6&mode=step) | [6](http://127.0.0.1:8787/slides.html?course=opt11-1&page=6&mode=step)、[10](http://127.0.0.1:8787/slides.html?course=opt11-1&page=10&mode=step)、[13](http://127.0.0.1:8787/slides.html?course=opt11-1&page=13&mode=step) |
| [11-2 杨氏双缝干涉与劳埃德镜](http://127.0.0.1:8787/slides.html?course=opt11-2&page=1&mode=step) | 23 / 73 | [13 页](http://127.0.0.1:8787/slides.html?course=opt11-2&page=1&mode=step&route=45) | 23 / 26 | [3 · 为什么波程差正比于屏上位置？](http://127.0.0.1:8787/slides.html?course=opt11-2&page=3&mode=step) | [3](http://127.0.0.1:8787/slides.html?course=opt11-2&page=3&mode=step)、[7](http://127.0.0.1:8787/slides.html?course=opt11-2&page=7&mode=step)、[20](http://127.0.0.1:8787/slides.html?course=opt11-2&page=20&mode=step) |
| [11-3 薄膜干涉](http://127.0.0.1:8787/slides.html?course=opt11-3&page=1&mode=step) | 16 / 51 | [12 页](http://127.0.0.1:8787/slides.html?course=opt11-3&page=1&mode=step&route=45) | 16 / 20 | [4 · 斜入射为什么要减去一段外部光程？](http://127.0.0.1:8787/slides.html?course=opt11-3&page=4&mode=step) | [3](http://127.0.0.1:8787/slides.html?course=opt11-3&page=3&mode=step)、[16](http://127.0.0.1:8787/slides.html?course=opt11-3&page=16&mode=step) |
| [11-4 劈尖、牛顿环与迈克耳孙干涉仪](http://127.0.0.1:8787/slides.html?course=opt11-4&page=1&mode=step) | 20 / 67 | [15 页](http://127.0.0.1:8787/slides.html?course=opt11-4&page=1&mode=step&route=45) | 20 / 28 | [18 · 例题　怎样测量接近 1 的折射率？](http://127.0.0.1:8787/slides.html?course=opt11-4&page=18&mode=step) | [14](http://127.0.0.1:8787/slides.html?course=opt11-4&page=14&mode=step)、[20](http://127.0.0.1:8787/slides.html?course=opt11-4&page=20&mode=step) |
| [11-5 光的衍射](http://127.0.0.1:8787/slides.html?course=opt11-5&page=1&mode=step) | 9 / 29 | [9 页](http://127.0.0.1:8787/slides.html?course=opt11-5&page=1&mode=step&route=45) | 9 / 12 | [6 · 远场近似究竟忽略什么？](http://127.0.0.1:8787/slides.html?course=opt11-5&page=6&mode=step) | [3](http://127.0.0.1:8787/slides.html?course=opt11-5&page=3&mode=step)、[9](http://127.0.0.1:8787/slides.html?course=opt11-5&page=9&mode=step) |
| [11-6 夫琅禾费单缝衍射](http://127.0.0.1:8787/slides.html?course=opt11-6&page=1&mode=step) | 16 / 48 | [11 页](http://127.0.0.1:8787/slides.html?course=opt11-6&page=1&mode=step&route=45) | 16 / 19 | [9 · 中央亮纹要量两侧](http://127.0.0.1:8787/slides.html?course=opt11-6&page=9&mode=step) | [3](http://127.0.0.1:8787/slides.html?course=opt11-6&page=3&mode=step)、[16](http://127.0.0.1:8787/slides.html?course=opt11-6&page=16&mode=step) |
| [11-7 圆孔衍射与光学仪器的分辨率](http://127.0.0.1:8787/slides.html?course=opt11-7&page=1&mode=step) | 14 / 44 | [11 页](http://127.0.0.1:8787/slides.html?course=opt11-7&page=1&mode=step&route=45) | 14 / 17 | [5 · 主峰之间的凹陷从哪里来？](http://127.0.0.1:8787/slides.html?course=opt11-7&page=5&mode=step) | [3](http://127.0.0.1:8787/slides.html?course=opt11-7&page=3&mode=step)、[14](http://127.0.0.1:8787/slides.html?course=opt11-7&page=14&mode=step) |
| [11-8 衍射光栅](http://127.0.0.1:8787/slides.html?course=opt11-8&page=1&mode=step) | 19 / 58 | [14 页](http://127.0.0.1:8787/slides.html?course=opt11-8&page=1&mode=step&route=45) | 19 / 24 | [7 · 谁把主极大消掉了？](http://127.0.0.1:8787/slides.html?course=opt11-8&page=7&mode=step) | [4](http://127.0.0.1:8787/slides.html?course=opt11-8&page=4&mode=step)、[19](http://127.0.0.1:8787/slides.html?course=opt11-8&page=19&mode=step) |
| [11-9 光的偏振性与马吕斯定律](http://127.0.0.1:8787/slides.html?course=opt11-9&page=1&mode=step) | 13 / 42 | [12 页](http://127.0.0.1:8787/slides.html?course=opt11-9&page=1&mode=step&route=45) | 13 / 17 | [6 · 从电场投影到强度](http://127.0.0.1:8787/slides.html?course=opt11-9&page=6&mode=step) | [6](http://127.0.0.1:8787/slides.html?course=opt11-9&page=6&mode=step)、[13](http://127.0.0.1:8787/slides.html?course=opt11-9&page=13&mode=step) |
| [11-10 反射光和折射光的偏振](http://127.0.0.1:8787/slides.html?course=opt11-10&page=1&mode=step) | 11 / 33 | [10 页](http://127.0.0.1:8787/slides.html?course=opt11-10&page=1&mode=step&route=45) | 11 / 13 | [9 · 由两条法线的夹角求板的倾角](http://127.0.0.1:8787/slides.html?course=opt11-10&page=9&mode=step) | [3](http://127.0.0.1:8787/slides.html?course=opt11-10&page=3&mode=step)、[11](http://127.0.0.1:8787/slides.html?course=opt11-10&page=11&mode=step) |
| [11-11 双折射](http://127.0.0.1:8787/slides.html?course=opt11-11&page=1&mode=step) | 10 / 30 | [9 页](http://127.0.0.1:8787/slides.html?course=opt11-11&page=1&mode=step&route=45) | 10 / 12 | [6 · 非普通波的有效折射率](http://127.0.0.1:8787/slides.html?course=opt11-11&page=6&mode=step) | [5](http://127.0.0.1:8787/slides.html?course=opt11-11&page=5&mode=step)、[10](http://127.0.0.1:8787/slides.html?course=opt11-11&page=10&mode=step) |
| [11-12 偏振光的干涉](http://127.0.0.1:8787/slides.html?course=opt11-12&page=1&mode=step) | 11 / 36 | [10 页](http://127.0.0.1:8787/slides.html?course=opt11-12&page=1&mode=step&route=45) | 11 / 14 | [6 · 正交检偏时两个投影相减](http://127.0.0.1:8787/slides.html?course=opt11-12&page=6&mode=step) | [2](http://127.0.0.1:8787/slides.html?course=opt11-12&page=2&mode=step)、[11](http://127.0.0.1:8787/slides.html?course=opt11-12&page=11&mode=step) |
| [11-13 液晶与显示](http://127.0.0.1:8787/slides.html?course=opt11-13&page=1&mode=step) | 10 / 30 | [9 页](http://127.0.0.1:8787/slides.html?course=opt11-13&page=1&mode=step&route=45) | 10 / 12 | [7 · 电控双折射是另一种调光方式](http://127.0.0.1:8787/slides.html?course=opt11-13&page=7&mode=step) | [5](http://127.0.0.1:8787/slides.html?course=opt11-13&page=5&mode=step)、[10](http://127.0.0.1:8787/slides.html?course=opt11-13&page=10&mode=step) |
| [11-14 几何光学](http://127.0.0.1:8787/slides.html?course=opt11-14&page=1&mode=step) | 13 / 42 | [10 页](http://127.0.0.1:8787/slides.html?course=opt11-14&page=1&mode=step&route=45) | 13 / 16 | [9 · 把透镜浸入液体，焦距为何会变？](http://127.0.0.1:8787/slides.html?course=opt11-14&page=9&mode=step) | [3](http://127.0.0.1:8787/slides.html?course=opt11-14&page=3&mode=step)、[13](http://127.0.0.1:8787/slides.html?course=opt11-14&page=13&mode=step) |

<a id="unit-12"></a>

### 第十二章　气体动理论

**第 13 周，四课时。** 第一课时从压强计读数引入统计，做一次与重复许多次分开记录。第二课时从一次碰壁的冲量出发，经时间平均与各向同性推导压强，再按自由度解释内能。第三课时先画速率区间，再读分布面积，最后用等温气柱讨论势能对分布的影响。第四课时追踪分子的自由飞行，比较自由程和容器尺度，转到输运和实际气体。

**下课前。** 给两种同温气体，请学生排序平均平动动能、方均根速率和压强。合格回答要先指出压强还需要数密度。若把平均速度和平均速率混用，请学生取两束等速反向运动的分子，分别求平均速度和平均速率。

**先预测，再演示。** 下表供备课用。先用第一页收集预测，随后可跳到表末列的变式，检查学生能否把理由用到新条件。

| 课节 | 先问 | 观察与判据 | 变式 |
| --- | --- | --- | --- |
| 12-1 | 气体体积减半，压强一定翻倍吗？ | 先比较同一气缸压缩前后，再在相同体积处比较两缸。物质的量相同，等温压缩到一半体积，压强加倍。在相同体积下，绝对温度较高的一缸压强较大。 | [第 4 页 · 宏观读数稳定就一定是平衡态吗？](http://127.0.0.1:8787/slides.html?course=kin12-1&page=4&mode=step) |
| 12-2 | 左半边一定恰好有一半分子吗？ | 先找最高的柱，再和所有柱的总面积比较。五五分配的概率约为 24.6%。它是单个最可能的结果，其他结果合起来仍占多数。 | [第 5 页 · 显微镜下真正看见的是什么？](http://127.0.0.1:8787/slides.html?course=kin12-2&page=5&mode=step) |
| 12-3 | 分子速率加倍，压强为何不是两倍？ | 把方均根速率加倍，保持气体质量密度不变。各向同性气体的压强与方均根速率的平方成正比。速率从每秒 200 米增到 400 米，压强从 16 千帕增到 64 千帕。 | [第 8 页 · 把压力传感器做得更小会看到什么？](http://127.0.0.1:8787/slides.html?course=kin12-3&page=8&mode=step) |
| 12-4 | 同一温度下，氦原子和氧分子谁更快？ | 在同一温度读出两种分子的方均根速率。热平衡时两种分子的平均平动动能相同。质量较小的分子有较大的方均根速率。 | [第 7 页 · 车厢匀速运动会让空气变热吗？](http://127.0.0.1:8787/slides.html?course=kin12-4&page=7&mode=step) |
| 12-5 | 同样升温 50 开尔文，哪种气体储能更多？ | 两缸升高相同温度，比较平动与转动各分得多少能量。在振动未激发的刚性模型中，单原子气体有三个平动自由度，线性分子还可通过两个转动自由度储能。 | [第 5 页 · 每一个二次项平均分到多少能量？](http://127.0.0.1:8787/slides.html?course=kin12-5&page=5&mode=step) |
| 12-6 | 曲线变矮，快分子也变少了吗？ | 固定同一物理速率门槛，比较曲线右侧尾部的面积。温度变为四倍，最概然速率加倍。相同速率门槛右边的面积增大，即使分布峰变低，快速分子也更多。 | [第 7 页 · 三种统计速率](http://127.0.0.1:8787/slides.html?course=kin12-6&page=7&mode=step) |
| 12-7 | 气压降到地面的一半，要升多高？ | 沿高度一起上移，比较压强降到地面一半时的高度。较冷的气柱压强下降得更快。250 开时约 5.1 千米处减半，300 开时约 6.1 千米处减半。 | [第 8 页 · 每上升一个标高，气压变成多少？](http://127.0.0.1:8787/slides.html?course=kin12-7&page=8&mode=step) |
| 12-8 | 压强降低，分子能走多远？ | 保持温度和分子直径，逐步把压强降到十分之一。硬球气体等温减压，数密度降为十分之一，平均自由程变为十倍。 | [第 3 页 · 从同一组记录求两个平均量](http://127.0.0.1:8787/slides.html?course=kin12-8&page=3&mode=step) |
| 12-9 | 空气层加厚，传热有何变化？ | 保持两壁温差不变，将气层厚度加倍。连续介质的稳态导热中，温度梯度的大小减半，热流密度大小也减半。 | [第 4 页 · 黏性力与速度梯度](http://127.0.0.1:8787/slides.html?course=kin12-9&page=4&mode=step) |
| 12-10 | 哪一条等温线有水平拐点？ | 把切线移到临界体积处，再比较切线两侧的曲率。临界等温线在临界点有水平拐点，一阶和二阶导数都为零。高于临界温度时不再有这个水平拐点。 | [第 8 页 · 亚临界等温压缩时会怎样？](http://127.0.0.1:8787/slides.html?course=kin12-10&page=8&mode=step) |

| 课节 | 页 / 步 | 45 分钟 | 可调 / 演示 | 试讲片段 | 随堂题所在页 |
| --- | ---: | ---: | ---: | --- | --- |
| [12-1 平衡态与理想气体物态方程](http://127.0.0.1:8787/slides.html?course=kin12-1&page=1&mode=step) | 11 / 35 | [9 页](http://127.0.0.1:8787/slides.html?course=kin12-1&page=1&mode=step&route=45) | 11 / 12 | [4 · 宏观读数稳定就一定是平衡态吗？](http://127.0.0.1:8787/slides.html?course=kin12-1&page=4&mode=step) | [5](http://127.0.0.1:8787/slides.html?course=kin12-1&page=5&mode=step)、[11](http://127.0.0.1:8787/slides.html?course=kin12-1&page=11&mode=step) |
| [12-2 物质的微观模型与统计规律](http://127.0.0.1:8787/slides.html?course=kin12-2&page=1&mode=step) | 11 / 31 | [10 页](http://127.0.0.1:8787/slides.html?course=kin12-2&page=1&mode=step&route=45) | 11 / 12 | [5 · 显微镜下真正看见的是什么？](http://127.0.0.1:8787/slides.html?course=kin12-2&page=5&mode=step) | [7](http://127.0.0.1:8787/slides.html?course=kin12-2&page=7&mode=step)、[11](http://127.0.0.1:8787/slides.html?course=kin12-2&page=11&mode=step) |
| [12-3 理想气体的压强公式](http://127.0.0.1:8787/slides.html?course=kin12-3&page=1&mode=step) | 9 / 29 | [9 页](http://127.0.0.1:8787/slides.html?course=kin12-3&page=1&mode=step&route=45) | 9 / 12 | [8 · 把压力传感器做得更小会看到什么？](http://127.0.0.1:8787/slides.html?course=kin12-3&page=8&mode=step) | [4](http://127.0.0.1:8787/slides.html?course=kin12-3&page=4&mode=step)、[9](http://127.0.0.1:8787/slides.html?course=kin12-3&page=9&mode=step) |
| [12-4 平均平动动能与温度](http://127.0.0.1:8787/slides.html?course=kin12-4&page=1&mode=step) | 13 / 43 | [10 页](http://127.0.0.1:8787/slides.html?course=kin12-4&page=1&mode=step&route=45) | 13 / 15 | [7 · 车厢匀速运动会让空气变热吗？](http://127.0.0.1:8787/slides.html?course=kin12-4&page=7&mode=step) | [3](http://127.0.0.1:8787/slides.html?course=kin12-4&page=3&mode=step)、[11](http://127.0.0.1:8787/slides.html?course=kin12-4&page=11&mode=step)、[12](http://127.0.0.1:8787/slides.html?course=kin12-4&page=12&mode=step) |
| [12-5 能量均分定理与理想气体内能](http://127.0.0.1:8787/slides.html?course=kin12-5&page=1&mode=step) | 11 / 33 | [9 页](http://127.0.0.1:8787/slides.html?course=kin12-5&page=1&mode=step&route=45) | 11 / 13 | [5 · 每一个二次项平均分到多少能量？](http://127.0.0.1:8787/slides.html?course=kin12-5&page=5&mode=step) | [4](http://127.0.0.1:8787/slides.html?course=kin12-5&page=4&mode=step)、[11](http://127.0.0.1:8787/slides.html?course=kin12-5&page=11&mode=step) |
| [12-6 麦克斯韦气体分子速率分布律](http://127.0.0.1:8787/slides.html?course=kin12-6&page=1&mode=step) | 11 / 35 | [10 页](http://127.0.0.1:8787/slides.html?course=kin12-6&page=1&mode=step&route=45) | 11 / 17 | [7 · 三种统计速率](http://127.0.0.1:8787/slides.html?course=kin12-6&page=7&mode=step) | [4](http://127.0.0.1:8787/slides.html?course=kin12-6&page=4&mode=step)、[11](http://127.0.0.1:8787/slides.html?course=kin12-6&page=11&mode=step) |
| [12-7 玻耳兹曼分布与等温气压公式](http://127.0.0.1:8787/slides.html?course=kin12-7&page=1&mode=step) | 11 / 34 | [10 页](http://127.0.0.1:8787/slides.html?course=kin12-7&page=1&mode=step&route=45) | 11 / 15 | [8 · 每上升一个标高，气压变成多少？](http://127.0.0.1:8787/slides.html?course=kin12-7&page=8&mode=step) | [4](http://127.0.0.1:8787/slides.html?course=kin12-7&page=4&mode=step)、[11](http://127.0.0.1:8787/slides.html?course=kin12-7&page=11&mode=step) |
| [12-8 分子平均碰撞频率与平均自由程](http://127.0.0.1:8787/slides.html?course=kin12-8&page=1&mode=step) | 11 / 36 | [11 页](http://127.0.0.1:8787/slides.html?course=kin12-8&page=1&mode=step&route=45) | 11 / 13 | [3 · 从同一组记录求两个平均量](http://127.0.0.1:8787/slides.html?course=kin12-8&page=3&mode=step) | [4](http://127.0.0.1:8787/slides.html?course=kin12-8&page=4&mode=step)、[11](http://127.0.0.1:8787/slides.html?course=kin12-8&page=11&mode=step) |
| [12-9 气体的迁移现象](http://127.0.0.1:8787/slides.html?course=kin12-9&page=1&mode=step) | 11 / 34 | [10 页](http://127.0.0.1:8787/slides.html?course=kin12-9&page=1&mode=step&route=45) | 11 / 14 | [4 · 黏性力与速度梯度](http://127.0.0.1:8787/slides.html?course=kin12-9&page=4&mode=step) | [3](http://127.0.0.1:8787/slides.html?course=kin12-9&page=3&mode=step)、[11](http://127.0.0.1:8787/slides.html?course=kin12-9&page=11&mode=step) |
| [12-10 实际气体的范德瓦耳斯方程](http://127.0.0.1:8787/slides.html?course=kin12-10&page=1&mode=step) | 10 / 30 | [10 页](http://127.0.0.1:8787/slides.html?course=kin12-10&page=1&mode=step&route=45) | 10 / 12 | [8 · 亚临界等温压缩时会怎样？](http://127.0.0.1:8787/slides.html?course=kin12-10&page=8&mode=step) | [4](http://127.0.0.1:8787/slides.html?course=kin12-10&page=4&mode=step)、[10](http://127.0.0.1:8787/slides.html?course=kin12-10&page=10&mode=step) |

<a id="unit-13"></a>

### 第十三章　热力学基础

**第 14 周，四课时。** 第一课时拿有锁扣的注射器，请两组分别写出研究对象和功的正方向。对照 13-1 的两条路径，转到 13-2，用相同吸热量、不同输出功检验学生能否独立列出第一定律。第二课时用同样的热量加热两缸气体，比较温升，再换成绝热边界，要求学生先写出可以保留的条件，再选过程方程。第三课时把热机每循环吸热固定为 600 J，先看收支，再比较效率上限。第四课时用撤去隔板的实验区分真实路径和计算熵变的可逆路径，最后统计四个粒子的所有分配。

**下课前。** 给出两个等温端态，问能否只凭端态确定热量和熵变。请学生分别标出路径量与状态量，并写出一条计算熵变的辅助路径。若学生把最概然理解为必然，请比较四粒子均分和其余情况的总数。13-9 留给课后，以不公平硬币检验信息熵的对称性。

**先预测，再演示。** 下表供备课用。先用第一页收集预测，随后可跳到表末列的变式，检查学生能否把理由用到新条件。

| 课节 | 先问 | 观察与判据 | 变式 |
| --- | --- | --- | --- |
| 13-1 | 相同的体积变化，所做的功相同吗？ | 从 1 L 推到 3 L，对比等压和等温曲线下的面积。初压 100 kPa，等压做功 200 J，等温做功约 110 J。末压也不同。 | [第 8 页 · 同一对初末态能确定功吗？](http://127.0.0.1:8787/slides.html?course=kin13-1&page=8&mode=step) |
| 13-2 | 同样吸热，温度一定升高吗？ | 吸热固定在 90 J，把对外做功从 40 J 调到 120 J。做功超过吸热量时，内能下降。对一定量的理想气体，这时温度降低。 | [第 4 页 · 内能差由初末态确定](http://127.0.0.1:8787/slides.html?course=kin13-2&page=4&mode=step) |
| 13-3 | 怎样给氩气加热，温度升得更多？ | 同样吸热 300 J，先比较对外做功，再比温升。同样多的单原子理想气体等压时要分出一部分热量做功，所以温升只有等容时的五分之三。 | [第 7 页 · 迈耶公式中的一个气体常量](http://127.0.0.1:8787/slides.html?course=kin13-3&page=7&mode=step) |
| 13-4 | 等温线与绝热线，哪条更陡？ | 在两条曲线上读取体积加倍处的压强。可逆绝热膨胀中理想气体温度降低，压强比等温膨胀时更低。 | [第 8 页 · 氢气压缩至原体积的十分之一](http://127.0.0.1:8787/slides.html?course=kin13-4&page=8&mode=step) |
| 13-5 | 热源温度提高 100 K，效率提高多少？ | 比较从 400 K 升到 500 K 和从 800 K 升到 900 K 的输出功增量。温度按开尔文取值。前一次多做功 90 J，后一次只多做功 25 J。 | [第 9 页 · 卡诺循环怎样闭合？](http://127.0.0.1:8787/slides.html?course=kin13-5&page=9&mode=step) |
| 13-6 | 这台热机能实现吗？ | 先算输出功，再与同温限下的可逆机比较。放热 200 J 时效率约为 67%，超出上限。放热 450 J 时效率为 25%，符合这两项约束。 | [第 11 页 · 冷端至少要接收多少热量？](http://127.0.0.1:8787/slides.html?course=kin13-6&page=11&mode=step) |
| 13-7 | 没有吸热，熵还能增加吗？ | 体积加倍，分别记录真实过程的热量与熵变。真空不接收功。理想气体温度不变，经相同端态的可逆等温路径可算出正的熵变。 | [第 8 页 · 热量相同，为什么熵变不能抵消？](http://127.0.0.1:8787/slides.html?course=kin13-7&page=8&mode=step) |
| 13-8 | 正好各半有多常见？ | 读最高一根柱子，再和所有柱子的总和比较。均分出现的概率约为 17.6%，它是单项中最大的，却没有超过一半。 | [第 6 页 · 粒子数增大，涨落如何变化？](http://127.0.0.1:8787/slides.html?course=kin13-8&page=6&mode=step) |
| 13-9 | 硬币总是正面朝上，还能告诉我们什么？ | 比较确定事件和两种结果等可能的情形。公平硬币每次结果揭晓前的不确定性最大。必然出现的结果没有新信息。 | [第 8 页 · 两份降雨预报](http://127.0.0.1:8787/slides.html?course=kin13-9&page=8&mode=step) |

| 课节 | 页 / 步 | 45 分钟 | 可调 / 演示 | 试讲片段 | 随堂题所在页 |
| --- | ---: | ---: | ---: | --- | --- |
| [13-1 准静态过程、功与热量](http://127.0.0.1:8787/slides.html?course=kin13-1&page=1&mode=step) | 11 / 34 | [10 页](http://127.0.0.1:8787/slides.html?course=kin13-1&page=1&mode=step&route=45) | 11 / 15 | [8 · 同一对初末态能确定功吗？](http://127.0.0.1:8787/slides.html?course=kin13-1&page=8&mode=step) | [5](http://127.0.0.1:8787/slides.html?course=kin13-1&page=5&mode=step)、[11](http://127.0.0.1:8787/slides.html?course=kin13-1&page=11&mode=step) |
| [13-2 热力学第一定律与内能](http://127.0.0.1:8787/slides.html?course=kin13-2&page=1&mode=step) | 11 / 33 | [11 页](http://127.0.0.1:8787/slides.html?course=kin13-2&page=1&mode=step&route=45) | 11 / 15 | [4 · 内能差由初末态确定](http://127.0.0.1:8787/slides.html?course=kin13-2&page=4&mode=step) | [9](http://127.0.0.1:8787/slides.html?course=kin13-2&page=9&mode=step)、[11](http://127.0.0.1:8787/slides.html?course=kin13-2&page=11&mode=step) |
| [13-3 等容过程、等压过程与摩尔热容](http://127.0.0.1:8787/slides.html?course=kin13-3&page=1&mode=step) | 11 / 34 | [10 页](http://127.0.0.1:8787/slides.html?course=kin13-3&page=1&mode=step&route=45) | 11 / 14 | [7 · 迈耶公式中的一个气体常量](http://127.0.0.1:8787/slides.html?course=kin13-3&page=7&mode=step) | [4](http://127.0.0.1:8787/slides.html?course=kin13-3&page=4&mode=step)、[11](http://127.0.0.1:8787/slides.html?course=kin13-3&page=11&mode=step) |
| [13-4 等温、绝热与多方过程](http://127.0.0.1:8787/slides.html?course=kin13-4&page=1&mode=step) | 14 / 45 | [11 页](http://127.0.0.1:8787/slides.html?course=kin13-4&page=1&mode=step&route=45) | 14 / 17 | [8 · 氢气压缩至原体积的十分之一](http://127.0.0.1:8787/slides.html?course=kin13-4&page=8&mode=step) | [4](http://127.0.0.1:8787/slides.html?course=kin13-4&page=4&mode=step)、[14](http://127.0.0.1:8787/slides.html?course=kin13-4&page=14&mode=step) |
| [13-5 循环过程与卡诺循环](http://127.0.0.1:8787/slides.html?course=kin13-5&page=1&mode=step) | 14 / 46 | [12 页](http://127.0.0.1:8787/slides.html?course=kin13-5&page=1&mode=step&route=45) | 14 / 19 | [9 · 卡诺循环怎样闭合？](http://127.0.0.1:8787/slides.html?course=kin13-5&page=9&mode=step) | [4](http://127.0.0.1:8787/slides.html?course=kin13-5&page=4&mode=step)、[6](http://127.0.0.1:8787/slides.html?course=kin13-5&page=6&mode=step)、[14](http://127.0.0.1:8787/slides.html?course=kin13-5&page=14&mode=step) |
| [13-6 热力学第二定律与卡诺定理](http://127.0.0.1:8787/slides.html?course=kin13-6&page=1&mode=step) | 13 / 41 | [11 页](http://127.0.0.1:8787/slides.html?course=kin13-6&page=1&mode=step&route=45) | 13 / 17 | [11 · 冷端至少要接收多少热量？](http://127.0.0.1:8787/slides.html?course=kin13-6&page=11&mode=step) | [3](http://127.0.0.1:8787/slides.html?course=kin13-6&page=3&mode=step)、[8](http://127.0.0.1:8787/slides.html?course=kin13-6&page=8&mode=step)、[13](http://127.0.0.1:8787/slides.html?course=kin13-6&page=13&mode=step) |
| [13-7 熵与熵增加原理](http://127.0.0.1:8787/slides.html?course=kin13-7&page=1&mode=step) | 14 / 46 | [12 页](http://127.0.0.1:8787/slides.html?course=kin13-7&page=1&mode=step&route=45) | 14 / 19 | [8 · 热量相同，为什么熵变不能抵消？](http://127.0.0.1:8787/slides.html?course=kin13-7&page=8&mode=step) | [8](http://127.0.0.1:8787/slides.html?course=kin13-7&page=8&mode=step)、[14](http://127.0.0.1:8787/slides.html?course=kin13-7&page=14&mode=step) |
| [13-8 第二定律的统计意义](http://127.0.0.1:8787/slides.html?course=kin13-8&page=1&mode=step) | 12 / 35 | [11 页](http://127.0.0.1:8787/slides.html?course=kin13-8&page=1&mode=step&route=45) | 12 / 17 | [6 · 粒子数增大，涨落如何变化？](http://127.0.0.1:8787/slides.html?course=kin13-8&page=6&mode=step) | [5](http://127.0.0.1:8787/slides.html?course=kin13-8&page=5&mode=step)、[12](http://127.0.0.1:8787/slides.html?course=kin13-8&page=12&mode=step) |
| [13-9 信息熵简介](http://127.0.0.1:8787/slides.html?course=kin13-9&page=1&mode=step) | 10 / 31 | [10 页](http://127.0.0.1:8787/slides.html?course=kin13-9&page=1&mode=step&route=45) | 10 / 13 | [8 · 两份降雨预报](http://127.0.0.1:8787/slides.html?course=kin13-9&page=8&mode=step) | [5](http://127.0.0.1:8787/slides.html?course=kin13-9&page=5&mode=step)、[10](http://127.0.0.1:8787/slides.html?course=kin13-9&page=10&mode=step) |

<a id="unit-14"></a>

### 第十四章　相对论

**第 15 周，前三课时。** 第一课时从车窗外静止的小球引出速度相减，先算以太假说预言的条纹移动，再联系实验结果，推导共线速度的变换。第二课时在黑板两列各记一件事，逐列注明坐标、读钟地点和同步条件。把列车发光的两个事件换成杆两端的测量，区分同地与同时。第三课时以 0.8 倍光速的质子为例，用能量和动量关系核验加速器需要做的功，并回到低速极限。

**下课前。** 让学生在两次发射和两次收到信号中任选一对，说明能否直接用时间膨胀公式。若忽略传播时间，转到 14-5 分别改变径向速度的正负。14-7 可用作磁场章节的复习，14-8 作为延伸，特别注明静止钟所在区域。

**先预测，再演示。** 下表供备课用。先用第一页收集预测，随后可跳到表末列的变式，检查学生能否把理由用到新条件。

| 课节 | 先问 | 观察与判据 | 变式 |
| --- | --- | --- | --- |
| 14-1 | 球向右滚，车里的人会看见它向左走吗？ | 让车窗和球之间的距离保持不变。低速下车速等于球的地面速度时，相对速度为零。超过这个速度，球看起来后退。 | [第 5 页 · 水滴能不能揭穿船的运动？](http://127.0.0.1:8787/slides.html?course=kin14-1&page=5&mode=step) |
| 14-2 | 转动仪器，亮纹会移到哪里？ | 转过直角后，跟踪同一条亮纹，按间距计数。静止以太的经典假说预期移动约 0.40 个间距。实验未发现预期大小的位移。 | [第 6 页 · 垂直臂上，为什么光走斜线？](http://127.0.0.1:8787/slides.html?course=kin14-2&page=6&mode=step) |
| 14-3 | 两个同向的零点八倍光速相加会怎样？ | 固定船速为 0.8c，改变探测器在船上的速度。同向且 w 为 0.8 时，地面测得约 0.976c。时间间隔也要变换。 | [第 8 页 · 速度相加时，分母从哪里来？](http://127.0.0.1:8787/slides.html?course=kin14-3&page=8&mode=step) |
| 14-4 | 船上的一秒，在地面上有多长？ | 比较两次发射地点，选择在哪个系里用同一只钟。船上两次发射同地，地面用两只同步钟。速率为 0.6c 时地面间隔是船上的 1.25 倍。 | [第 3 页 · 在列车上同时发生，地面也同时吗？](http://127.0.0.1:8787/slides.html?course=kin14-4&page=3&mode=step) |
| 14-5 | 靠近时多出的频率和远离时少的一样吗？ | 约定远离为正，比较相同距离内的波峰数。远离时接收频率为原来的一半，接近时为两倍。两种比值互为倒数。 | [第 8 页 · 横向运动也能改变频率吗？](http://127.0.0.1:8787/slides.html?course=kin14-5&page=8&mode=step) |
| 14-6 | 同一速度，两种动能相差多少？ | 在 0.1c 和 0.8c 两处读取两条曲线之差。在 0.8c 处相对论动能约为静能的 0.667 倍，经典值只有 0.32 倍。 | [第 4 页 · 力和加速度还成正比吗？](http://127.0.0.1:8787/slides.html?course=kin14-6&page=4&mode=step) |
| 14-7 | 磁场加倍，氘核能被关住吗？ | 固定入射速率，换用两倍强的均匀静磁场。非相对论条件下半径减半。磁场力与速度垂直，两个实验的动能相同。 | [第 6 页 · 怎样限制粒子沿磁场运动？](http://127.0.0.1:8787/slides.html?course=kin14-7&page=6&mode=step) |
| 14-8 | 同样的一秒，远处和近处的钟怎样比较？ | 在两个固定半径处分别与远方的钟比较。局部时钟正常走动。若远方时间间隔相同，较低处静止钟累积的固有时较少。 | [第 5 页 · 光从较低处传到较高处](http://127.0.0.1:8787/slides.html?course=kin14-8&page=5&mode=step) |

| 课节 | 页 / 步 | 45 分钟 | 可调 / 演示 | 试讲片段 | 随堂题所在页 |
| --- | ---: | ---: | ---: | --- | --- |
| [14-1 伽利略变换与绝对时空观](http://127.0.0.1:8787/slides.html?course=kin14-1&page=1&mode=step) | 11 / 32 | [10 页](http://127.0.0.1:8787/slides.html?course=kin14-1&page=1&mode=step&route=45) | 11 / 15 | [5 · 水滴能不能揭穿船的运动？](http://127.0.0.1:8787/slides.html?course=kin14-1&page=5&mode=step) | [3](http://127.0.0.1:8787/slides.html?course=kin14-1&page=3&mode=step)、[11](http://127.0.0.1:8787/slides.html?course=kin14-1&page=11&mode=step) |
| [14-2 迈克耳孙–莫雷实验](http://127.0.0.1:8787/slides.html?course=kin14-2&page=1&mode=step) | 9 / 26 | [9 页](http://127.0.0.1:8787/slides.html?course=kin14-2&page=1&mode=step&route=45) | 9 / 13 | [6 · 垂直臂上，为什么光走斜线？](http://127.0.0.1:8787/slides.html?course=kin14-2&page=6&mode=step) | [4](http://127.0.0.1:8787/slides.html?course=kin14-2&page=4&mode=step)、[9](http://127.0.0.1:8787/slides.html?course=kin14-2&page=9&mode=step) |
| [14-3 狭义相对论的基本原理与洛伦兹变换](http://127.0.0.1:8787/slides.html?course=kin14-3&page=1&mode=step) | 10 / 30 | [10 页](http://127.0.0.1:8787/slides.html?course=kin14-3&page=1&mode=step&route=45) | 10 / 16 | [8 · 速度相加时，分母从哪里来？](http://127.0.0.1:8787/slides.html?course=kin14-3&page=8&mode=step) | [5](http://127.0.0.1:8787/slides.html?course=kin14-3&page=5&mode=step)、[10](http://127.0.0.1:8787/slides.html?course=kin14-3&page=10&mode=step) |
| [14-4 狭义相对论的时空观](http://127.0.0.1:8787/slides.html?course=kin14-4&page=1&mode=step) | 12 / 35 | [11 页](http://127.0.0.1:8787/slides.html?course=kin14-4&page=1&mode=step&route=45) | 12 / 17 | [3 · 在列车上同时发生，地面也同时吗？](http://127.0.0.1:8787/slides.html?course=kin14-4&page=3&mode=step) | [3](http://127.0.0.1:8787/slides.html?course=kin14-4&page=3&mode=step)、[12](http://127.0.0.1:8787/slides.html?course=kin14-4&page=12&mode=step) |
| [14-5 光的多普勒效应](http://127.0.0.1:8787/slides.html?course=kin14-5&page=1&mode=step) | 10 / 29 | [10 页](http://127.0.0.1:8787/slides.html?course=kin14-5&page=1&mode=step&route=45) | 10 / 14 | [8 · 横向运动也能改变频率吗？](http://127.0.0.1:8787/slides.html?course=kin14-5&page=8&mode=step) | [4](http://127.0.0.1:8787/slides.html?course=kin14-5&page=4&mode=step)、[10](http://127.0.0.1:8787/slides.html?course=kin14-5&page=10&mode=step) |
| [14-6 相对论性动量和能量](http://127.0.0.1:8787/slides.html?course=kin14-6&page=1&mode=step) | 13 / 38 | [12 页](http://127.0.0.1:8787/slides.html?course=kin14-6&page=1&mode=step&route=45) | 13 / 18 | [4 · 力和加速度还成正比吗？](http://127.0.0.1:8787/slides.html?course=kin14-6&page=4&mode=step) | [5](http://127.0.0.1:8787/slides.html?course=kin14-6&page=5&mode=step)、[13](http://127.0.0.1:8787/slides.html?course=kin14-6&page=13&mode=step) |
| [14-7 等离子体与受控核聚变](http://127.0.0.1:8787/slides.html?course=kin14-7&page=1&mode=step) | 8 / 23 | [8 页](http://127.0.0.1:8787/slides.html?course=kin14-7&page=1&mode=step&route=45) | 8 / 12 | [6 · 怎样限制粒子沿磁场运动？](http://127.0.0.1:8787/slides.html?course=kin14-7&page=6&mode=step) | [6](http://127.0.0.1:8787/slides.html?course=kin14-7&page=6&mode=step)、[8](http://127.0.0.1:8787/slides.html?course=kin14-7&page=8&mode=step) |
| [14-8 广义相对论简介](http://127.0.0.1:8787/slides.html?course=kin14-8&page=1&mode=step) | 8 / 23 | [8 页](http://127.0.0.1:8787/slides.html?course=kin14-8&page=1&mode=step&route=45) | 8 / 12 | [5 · 光从较低处传到较高处](http://127.0.0.1:8787/slides.html?course=kin14-8&page=5&mode=step) | [3](http://127.0.0.1:8787/slides.html?course=kin14-8&page=3&mode=step)、[8](http://127.0.0.1:8787/slides.html?course=kin14-8&page=8&mode=step) |

<a id="unit-15"></a>

### 第十五章　量子物理

**第 15 周末至第 16 周第二课时。** 第一课时先比较两条归一化黑体谱线，问能从图上读出峰位还是总辐出度。再将光电管的光强和频率分开调，分别记录饱和电流与遏止电压。第二课时画出散射前后的光子和反冲电子动量，比较改变波长与改变散射角的结果。用镍晶体散射峰检验电子波长。第三课时将氢原子能级差同谱线联系起来，再用单缝和势阱对照几何宽度、标准差与概率密度。

**下课前。** 让学生只用曲线下面积说明在势阱中央附近找到电子的概率。若直接读曲线高度，就将区间减半再比较。15-5 可选作能级的独立证据，15-9 至 15-10 用于原子结构自学，15-11 至 15-15 供学生选择一个器件，标出控制量、读数和模型失效条件。

**先预测，再演示。** 下表供备课用。先用第一页收集预测，随后可跳到表末列的变式，检查学生能否把理由用到新条件。

| 课节 | 先问 | 观察与判据 | 变式 |
| --- | --- | --- | --- |
| 15-1 | 加热到两倍温度，谱峰去了哪里？ | 温度加倍，读取两次谱峰的波长。按波长表示，谱峰由约 966 nm 移至约 483 nm。归一化以后不能凭峰高比较辐射功率。 | [第 5 页 · 峰的位置和曲线的面积怎样变？](http://127.0.0.1:8787/slides.html?course=kin15-1&page=5&mode=step) |
| 15-2 | 怎样让飞出的电子跑得更快？ | 固定金属，比较两次刚好挡住光电子的电压。超过阈频后，增大频率能增加最大初动能。同频率增强光照主要增加光电子数率。 | [第 4 页 · 从伏安曲线读两个量](http://127.0.0.1:8787/slides.html?course=kin15-2&page=4&mode=step) |
| 15-3 | 光子撞上电子后，怎样改变方向和波长？ | 让探测器从正向转到反向，记录位移。正向不移，直角处增加约 2.43 pm，反向约 4.85 pm。 | [第 5 页 · 哪个对象接受反冲？](http://127.0.0.1:8787/slides.html?course=kin15-3&page=5&mode=step) |
| 15-4 | 氢原子的高能级为什么越来越挤？ | 比较相邻两级的数值间隔，留意右图的放大倍数。能级越高越密。三种情况中，从第五级到第六级吸收的能量最少。 | [第 3 页 · 巴耳末系中的两个整数](http://127.0.0.1:8787/slides.html?course=kin15-4&page=3&mode=step) |
| 15-5 | 所有电流谷向右平移，激发能改变吗？ | 在同一条曲线上读两个相邻谷，再换另一条曲线。共同偏移在相减时消失。两条曲线都给出约 4.9 eV 的激发能。 | [第 3 页 · 跟着一个电子走完全程](http://127.0.0.1:8787/slides.html?course=kin15-5&page=3&mode=step) |
| 15-6 | 加速电压加倍，电子波长能减半吗？ | 只改变下方电子束的加速电压。非相对论近似下波长减半要把电压提高到四倍，即 400 V。 | [第 5 页 · 从一百伏的电子枪出发](http://127.0.0.1:8787/slides.html?course=kin15-6&page=5&mode=step) |
| 15-7 | 把电子定位得更准，会牺牲什么？ | 将位置标准差减半，区分下限与实际测量值。动量标准差下限加倍。图中选取达到下限的高斯态，实际宽度也加倍。 | [第 3 页 · 单缝变窄，中央亮带怎样变？](http://127.0.0.1:8787/slides.html?course=kin15-7&page=3&mode=step) |
| 15-8 | 势阱中央一定最容易找到粒子吗？ | 把探针放在阱中央，比较两条线的高度。基态在中央密度最大，第一激发态在中央有节点。区间概率还要积分。 | [第 4 页 · 概率为什么要看曲线下面积？](http://127.0.0.1:8787/slides.html?course=kin15-8&page=4&mode=step) |
| 15-9 | 密度在原点最大，最可能半径为什么不为零？ | 比较相同小体积，再比较等厚薄球壳。单位体积的概率密度在原点最大，单位半径的概率密度在玻尔半径处最大。 | [第 6 页 · 哪一个分量可以同时确定？](http://127.0.0.1:8787/slides.html?course=kin15-9&page=6&mode=step) |
| 15-10 | 第三壳层究竟能放几个电子？ | 先数空间轨道，再分配两种自旋态。第三壳层有九个空间轨道。每个最多容纳两个自旋投影相反的电子。 | [第 7 页 · 碳的两个 2p 电子怎样放入三个格子？](http://127.0.0.1:8787/slides.html?course=kin15-10&page=7&mode=step) |
| 15-11 | 上能级有粒子，光就会被放大吗？ | 在上下能级粒子数相等处观察净变化的符号。在等简并且忽略损耗时，上能级占比超过一半才有净受激增益。 | [第 6 页 · 从单程放大到持续振荡](http://127.0.0.1:8787/slides.html?course=kin15-11&page=6&mode=step) |
| 15-12 | 升温 30 K，载流子浓度增加多少？ | 用 300 K 时的浓度为基准，计算两者的比值。带隙固定为 1.12 eV 时，330 K 的浓度约为 300 K 的 8.27 倍，温度还进入指数。 | [第 7 页 · 接触处为何能阻碍继续扩散？](http://127.0.0.1:8787/slides.html?course=kin15-12&page=7&mode=step) |
| 15-13 | 温度低于临界温度，一定超导吗？ | 沿外场为零温临界场一半的水平线移动。温度比超过约 0.707 时，外场超过临界场。温度比为 0.8 时已处在正常态。 | [第 4 页 · 哪条曲线划出了相界？](http://127.0.0.1:8787/slides.html?course=kin15-13&page=4&mode=step) |
| 15-14 | 针尖后退零点一纳米，电流还剩多少？ | 记录针尖后退前后电流的比值。按图中势垒参数，后退 0.1 nm 后的电流约为原来的 13.5%。改变偏压也会改变电流。 | [第 6 页 · 让针尖扫过同一个台阶](http://127.0.0.1:8787/slides.html?course=kin15-14&page=6&mode=step) |
| 15-15 | 同样多的材料能暴露多少表面？ | 分别比较单颗体积、颗粒数和总表面积。固定材料总体积，半径变为五分之一，颗粒数变为 125 倍，总表面积变为 5 倍。 | [第 5 页 · 缩小尺寸为什么还能改变能级？](http://127.0.0.1:8787/slides.html?course=kin15-15&page=5&mode=step) |

| 课节 | 页 / 步 | 45 分钟 | 可调 / 演示 | 试讲片段 | 随堂题所在页 |
| --- | ---: | ---: | ---: | --- | --- |
| [15-1 黑体辐射与普朗克能量子假设](http://127.0.0.1:8787/slides.html?course=kin15-1&page=1&mode=step) | 11 / 33 | [10 页](http://127.0.0.1:8787/slides.html?course=kin15-1&page=1&mode=step&route=45) | 11 / 14 | [5 · 峰的位置和曲线的面积怎样变？](http://127.0.0.1:8787/slides.html?course=kin15-1&page=5&mode=step) | [5](http://127.0.0.1:8787/slides.html?course=kin15-1&page=5&mode=step)、[11](http://127.0.0.1:8787/slides.html?course=kin15-1&page=11&mode=step) |
| [15-2 光电效应与光的波粒二象性](http://127.0.0.1:8787/slides.html?course=kin15-2&page=1&mode=step) | 11 / 33 | [10 页](http://127.0.0.1:8787/slides.html?course=kin15-2&page=1&mode=step&route=45) | 11 / 17 | [4 · 从伏安曲线读两个量](http://127.0.0.1:8787/slides.html?course=kin15-2&page=4&mode=step) | [3](http://127.0.0.1:8787/slides.html?course=kin15-2&page=3&mode=step)、[11](http://127.0.0.1:8787/slides.html?course=kin15-2&page=11&mode=step) |
| [15-3 康普顿效应](http://127.0.0.1:8787/slides.html?course=kin15-3&page=1&mode=step) | 10 / 30 | [10 页](http://127.0.0.1:8787/slides.html?course=kin15-3&page=1&mode=step&route=45) | 10 / 15 | [5 · 哪个对象接受反冲？](http://127.0.0.1:8787/slides.html?course=kin15-3&page=5&mode=step) | [5](http://127.0.0.1:8787/slides.html?course=kin15-3&page=5&mode=step)、[10](http://127.0.0.1:8787/slides.html?course=kin15-3&page=10&mode=step) |
| [15-4 氢原子的玻尔理论](http://127.0.0.1:8787/slides.html?course=kin15-4&page=1&mode=step) | 10 / 29 | [9 页](http://127.0.0.1:8787/slides.html?course=kin15-4&page=1&mode=step&route=45) | 10 / 15 | [3 · 巴耳末系中的两个整数](http://127.0.0.1:8787/slides.html?course=kin15-4&page=3&mode=step) | [5](http://127.0.0.1:8787/slides.html?course=kin15-4&page=5&mode=step)、[10](http://127.0.0.1:8787/slides.html?course=kin15-4&page=10&mode=step) |
| [15-5 弗兰克–赫兹实验](http://127.0.0.1:8787/slides.html?course=kin15-5&page=1&mode=step) | 8 / 23 | [8 页](http://127.0.0.1:8787/slides.html?course=kin15-5&page=1&mode=step&route=45) | 8 / 11 | [3 · 跟着一个电子走完全程](http://127.0.0.1:8787/slides.html?course=kin15-5&page=3&mode=step) | [4](http://127.0.0.1:8787/slides.html?course=kin15-5&page=4&mode=step)、[8](http://127.0.0.1:8787/slides.html?course=kin15-5&page=8&mode=step) |
| [15-6 德布罗意波与实物粒子的二象性](http://127.0.0.1:8787/slides.html?course=kin15-6&page=1&mode=step) | 10 / 29 | [9 页](http://127.0.0.1:8787/slides.html?course=kin15-6&page=1&mode=step&route=45) | 10 / 14 | [5 · 从一百伏的电子枪出发](http://127.0.0.1:8787/slides.html?course=kin15-6&page=5&mode=step) | [3](http://127.0.0.1:8787/slides.html?course=kin15-6&page=3&mode=step)、[10](http://127.0.0.1:8787/slides.html?course=kin15-6&page=10&mode=step) |
| [15-7 不确定关系](http://127.0.0.1:8787/slides.html?course=kin15-7&page=1&mode=step) | 9 / 26 | [9 页](http://127.0.0.1:8787/slides.html?course=kin15-7&page=1&mode=step&route=45) | 9 / 13 | [3 · 单缝变窄，中央亮带怎样变？](http://127.0.0.1:8787/slides.html?course=kin15-7&page=3&mode=step) | [3](http://127.0.0.1:8787/slides.html?course=kin15-7&page=3&mode=step)、[9](http://127.0.0.1:8787/slides.html?course=kin15-7&page=9&mode=step) |
| [15-8 量子力学简介](http://127.0.0.1:8787/slides.html?course=kin15-8&page=1&mode=step) | 11 / 32 | [10 页](http://127.0.0.1:8787/slides.html?course=kin15-8&page=1&mode=step&route=45) | 11 / 16 | [4 · 概率为什么要看曲线下面积？](http://127.0.0.1:8787/slides.html?course=kin15-8&page=4&mode=step) | [4](http://127.0.0.1:8787/slides.html?course=kin15-8&page=4&mode=step)、[11](http://127.0.0.1:8787/slides.html?course=kin15-8&page=11&mode=step) |
| [15-9 氢原子的量子理论简介](http://127.0.0.1:8787/slides.html?course=kin15-9&page=1&mode=step) | 10 / 30 | [10 页](http://127.0.0.1:8787/slides.html?course=kin15-9&page=1&mode=step&route=45) | 10 / 14 | [6 · 哪一个分量可以同时确定？](http://127.0.0.1:8787/slides.html?course=kin15-9&page=6&mode=step) | [5](http://127.0.0.1:8787/slides.html?course=kin15-9&page=5&mode=step)、[10](http://127.0.0.1:8787/slides.html?course=kin15-9&page=10&mode=step) |
| [15-10 多电子原子中的电子分布](http://127.0.0.1:8787/slides.html?course=kin15-10&page=1&mode=step) | 8 / 23 | [8 页](http://127.0.0.1:8787/slides.html?course=kin15-10&page=1&mode=step&route=45) | 8 / 13 | [7 · 碳的两个 2p 电子怎样放入三个格子？](http://127.0.0.1:8787/slides.html?course=kin15-10&page=7&mode=step) | [4](http://127.0.0.1:8787/slides.html?course=kin15-10&page=4&mode=step)、[8](http://127.0.0.1:8787/slides.html?course=kin15-10&page=8&mode=step) |
| [15-11 激光](http://127.0.0.1:8787/slides.html?course=kin15-11&page=1&mode=step) | 9 / 26 | [9 页](http://127.0.0.1:8787/slides.html?course=kin15-11&page=1&mode=step&route=45) | 9 / 13 | [6 · 从单程放大到持续振荡](http://127.0.0.1:8787/slides.html?course=kin15-11&page=6&mode=step) | [3](http://127.0.0.1:8787/slides.html?course=kin15-11&page=3&mode=step)、[9](http://127.0.0.1:8787/slides.html?course=kin15-11&page=9&mode=step) |
| [15-12 半导体](http://127.0.0.1:8787/slides.html?course=kin15-12&page=1&mode=step) | 8 / 23 | [8 页](http://127.0.0.1:8787/slides.html?course=kin15-12&page=1&mode=step&route=45) | 8 / 12 | [7 · 接触处为何能阻碍继续扩散？](http://127.0.0.1:8787/slides.html?course=kin15-12&page=7&mode=step) | [6](http://127.0.0.1:8787/slides.html?course=kin15-12&page=6&mode=step)、[8](http://127.0.0.1:8787/slides.html?course=kin15-12&page=8&mode=step) |
| [15-13 超导电性](http://127.0.0.1:8787/slides.html?course=kin15-13&page=1&mode=step) | 7 / 20 | [7 页](http://127.0.0.1:8787/slides.html?course=kin15-13&page=1&mode=step&route=45) | 7 / 10 | [4 · 哪条曲线划出了相界？](http://127.0.0.1:8787/slides.html?course=kin15-13&page=4&mode=step) | [4](http://127.0.0.1:8787/slides.html?course=kin15-13&page=4&mode=step)、[7](http://127.0.0.1:8787/slides.html?course=kin15-13&page=7&mode=step) |
| [15-14 扫描隧穿显微镜](http://127.0.0.1:8787/slides.html?course=kin15-14&page=1&mode=step) | 8 / 23 | [8 页](http://127.0.0.1:8787/slides.html?course=kin15-14&page=1&mode=step&route=45) | 8 / 11 | [6 · 让针尖扫过同一个台阶](http://127.0.0.1:8787/slides.html?course=kin15-14&page=6&mode=step) | [5](http://127.0.0.1:8787/slides.html?course=kin15-14&page=5&mode=step)、[8](http://127.0.0.1:8787/slides.html?course=kin15-14&page=8&mode=step) |
| [15-15 纳米材料简介](http://127.0.0.1:8787/slides.html?course=kin15-15&page=1&mode=step) | 8 / 23 | [8 页](http://127.0.0.1:8787/slides.html?course=kin15-15&page=1&mode=step&route=45) | 8 / 12 | [5 · 缩小尺寸为什么还能改变能级？](http://127.0.0.1:8787/slides.html?course=kin15-15&page=5&mode=step) | [3](http://127.0.0.1:8787/slides.html?course=kin15-15&page=3&mode=step)、[8](http://127.0.0.1:8787/slides.html?course=kin15-15&page=8&mode=step) |

<a id="unit-16"></a>

### 第十六章　原子核与粒子物理

**第 16 周第 3 课时。** 前 12 分钟让各组预测两个半衰期以后的母核数，比较单次模拟与期望。接着用 10 分钟在相同衰减比例下比较交换粒子静能加倍前后的距离。再用 15 分钟给出一个缺粒子的衰变，先核对电荷、重子数与轻子数，再比较一对反演方向。最后 8 分钟请每个人写下“允许发生”和“等概率发生”各自需要的证据。

**复测。** 若有人用九十度处的计数率判断宇称，分别取系数 0 和 −0.6，要求他找一对能区分两种模型的方向。保留学生给出的角度和理由，作为期末回顾的起点。

**先预测，再演示。** 下表供备课用。先用第一页收集预测，随后可跳到表末列的变式，检查学生能否把理由用到新条件。

| 课节 | 先问 | 观察与判据 | 变式 |
| --- | --- | --- | --- |
| 16-1 | 两个半衰期后，一定剩下四分之一吗？ | 两次减半后，一次抽样一定恰好剩下 64 个母核吗？两个半衰期后的期望数是 64，单次计数会涨落。回放采用同一组衰变时刻。 | [第 12 页 · 模拟和期望值不一样，规律失效了吗？](http://127.0.0.1:8787/slides.html?course=kin16-1&page=12&mode=step) |
| 16-2 | 交换粒子的质量怎样影响作用距离？ | 比较两条曲线降至初值约 37% 时的横坐标。静能加倍，指数衰减长度从约 1.41 fm 降至约 0.705 fm。它并非作用的硬边界。 | [第 8 页 · 没有带电径迹，怎样知道粒子来过？](http://127.0.0.1:8787/slides.html?course=kin16-2&page=8&mode=step) |
| 16-3 | 怎样比较一对反演方向？ | 比较互补角下单位立体角内的相对计数率。取 A = −0.6，两个方向分别得到 0.7 和 1.3。若 A = 0，两者都等于 1。 | [第 5 页 · 空间反演时，哪个方向会翻转？](http://127.0.0.1:8787/slides.html?course=kin16-3&page=5&mode=step) |

| 课节 | 页 / 步 | 45 分钟 | 可调 / 演示 | 试讲片段 | 随堂题所在页 |
| --- | ---: | ---: | ---: | --- | --- |
| [16-1 原子核的基本性质和规律](http://127.0.0.1:8787/slides.html?course=kin16-1&page=1&mode=step) | 12 / 35 | [10 页](http://127.0.0.1:8787/slides.html?course=kin16-1&page=1&mode=step&route=45) | 12 / 16 | [12 · 模拟和期望值不一样，规律失效了吗？](http://127.0.0.1:8787/slides.html?course=kin16-1&page=12&mode=step) | [6](http://127.0.0.1:8787/slides.html?course=kin16-1&page=6&mode=step)、[12](http://127.0.0.1:8787/slides.html?course=kin16-1&page=12&mode=step) |
| [16-2 粒子的相互作用与分类](http://127.0.0.1:8787/slides.html?course=kin16-2&page=1&mode=step) | 9 / 26 | [9 页](http://127.0.0.1:8787/slides.html?course=kin16-2&page=1&mode=step&route=45) | 9 / 13 | [8 · 没有带电径迹，怎样知道粒子来过？](http://127.0.0.1:8787/slides.html?course=kin16-2&page=8&mode=step) | [5](http://127.0.0.1:8787/slides.html?course=kin16-2&page=5&mode=step)、[9](http://127.0.0.1:8787/slides.html?course=kin16-2&page=9&mode=step) |
| [16-3 守恒量、对称性与标准模型](http://127.0.0.1:8787/slides.html?course=kin16-3&page=1&mode=step) | 8 / 24 | [8 页](http://127.0.0.1:8787/slides.html?course=kin16-3&page=1&mode=step&route=45) | 8 / 12 | [5 · 空间反演时，哪个方向会翻转？](http://127.0.0.1:8787/slides.html?course=kin16-3&page=5&mode=step) | [3](http://127.0.0.1:8787/slides.html?course=kin16-3&page=3&mode=step)、[8](http://127.0.0.1:8787/slides.html?course=kin16-3&page=8&mode=step) |

## 修改与复查

新授课页的源码在 `interactive-lecture/src/components/lecture/teaching/`。按章节编辑 `lessons/*.board`，从同章的一个完整页面开始修改。每页的步骤、提问和时刻由作者指定。导入的公式或图按该页的原始元素编号引用。5-3 仍使用 `gauss/teaching/` 中的独立课件。

- 首行给出课程 ID、课号和标题。每页开头的 `5/14` 表示完整课件第 5 页，并在 45 分钟路线中讲到第 14 分钟。省略斜杠和时间即可只在完整课件中出现。时间标记必须依次增加，包含开头和结尾。
- 标题后的 `@` 选择图，`|` 分隔讲课步骤。每步可用分号分行，`=` 开始独立公式，`!` 标出本步结论。双冒号后留给教师记录学生可能的反应和追问方法。
- 每一步对应一行 `?`，依次写出提问、讲授要点和可选提示，以 `~~` 分隔。用 `>>` 添加演示的参数停点。用 `+` 添加带逐项反馈的随堂题。图的变量、单位、取值和读数写在 `figures/` 中。修改后检查图的正负方向、量纲、极限和停点，尤其注意展示到一半时图和公式能否相互解释。
- 下列命令在 `interactive-lecture/` 中执行。版式检查读取构建后的站点，要先确认构建与源码一致。传入课件 ID 可以只检查一讲。讲者视图、手机操作、批注和打印仍应在目标设备上试用。

```sh
node scripts/check-teaching-slides.mjs
node scripts/check-teaching-slides.mjs --guide shm
node scripts/verify-lecture-layout.mjs --fullscreen --motion --ink
node scripts/verify-lecture-layout.mjs --fullscreen --motion --ink --projector
node scripts/verify-gauss-slides.mjs
node scripts/verify-gauss-slides.mjs --collection
```

每次更新后，先把新离线文件导出到工作区另一个路径，校验目录与课号，试开演示、打印、批注和随堂题，再替换交付文件。全课程导出使用 `lecture_factory/export_slides.py` 的 `--build --collection` 选项。教师课件不应包含配音素材。原版幻灯片的审阅历史保留在[旧版逐页记录](lecture-slide-review.md)。
