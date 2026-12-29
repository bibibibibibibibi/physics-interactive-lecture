# 大学物理授课幻灯片与逐讲检查记录

2026-12-29　物含妙理 · 暨南大学物理学系

**128 讲，1,545 页，4,838 个讲授步骤。** 保留 5-3《电场强度通量与高斯定理》，其余 127 讲各有独立的授课顺序、演示、板书和讲者提示。投影不播放录音，也不显示字幕。每讲均可选择完整课件或 45 分钟路线。学生配音单独登记在[交互课堂配音清单](lecture-narration-task.md)。

## 以后改一张授课幻灯片

对照 [5-3 第 5 页](http://127.0.0.1:8787/slides.html?course=kin5-3&page=5&mode=step) 的可控演示和 [新版 9-1 第 8 页](http://127.0.0.1:8787/slides.html?course=shm&page=8&mode=step) 的读图顺序。先确定全班要判断什么，停在哪里让学生说出理由，下一步显示哪条证据。用单独的讲者提示写清预期回答、常见错误和可用的追问。

按 [逐讲计划](interactive-lecture-upgrade.md) 核对学生课相应的物理状态和记号。投影由教师手动推进，图示按需可动，课件不含学生字幕或自动讲解。依次实看初始、每次揭示、图形极值和全部展开状态。现场投影和电脑预览分别记录。

全课程统计对应教师制作机。仓库中已接入[第一章授课步骤](../interactive-lecture/src/components/lecture/teaching/lessons/01-kinematics.board)、[第二章授课步骤](../interactive-lecture/src/components/lecture/teaching/lessons/02-dynamics.board)、[第三章授课步骤](../interactive-lecture/src/components/lecture/teaching/lessons/03-momentum.board)、[第五章授课步骤](../interactive-lecture/src/components/lecture/teaching/lessons/05-electrostatics.board)、[第六章授课步骤](../interactive-lecture/src/components/lecture/teaching/lessons/06-dielectrics.board)、[第七章授课步骤](../interactive-lecture/src/components/lecture/teaching/lessons/07-magnetism.board)、[第八章授课步骤](../interactive-lecture/src/components/lecture/teaching/lessons/08-induction.board)、[5-3 授课步骤](../interactive-lecture/src/components/lecture/gauss/teaching/lesson.ts) 和 [第九章授课步骤](../interactive-lecture/src/components/lecture/teaching/lessons/09-oscillations.board)。其余课节仍按当前检出版本放映。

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

- 127 讲新课件共 1,528 页、4,782 步，含 1,941 条独立陈列的公式、1,046 个可调图示、1,890 次分步演示、2,914 组思考提示和 299 道随堂题。逐讲核对课号、时间安排、讲者提问、图示范围、停点和数学排版。
- 在网站和离线文件中分别走完新课件的讲授步骤。打开讲者视图，核对提示与投影，累计记录 1,093 种作答路径（含多选组合），检查返回和继续。原有课件与本轮修订分别校验演示起点、途经点、终点和停止状态。另复测 5-3 的 17 页、56 步和 19 次动画。
- 全课程在 1,366 × 768 与 1,024 × 768 全屏下检查内容边界、公式、图形和工具栏。新课件还测了 844 × 390、390 × 844、360 × 640。浏览器版式及操作检查不等同于实体教室后排验看或同行试讲。
- **一项待处理的学生材料勘误**　[10-3 第 3 页](http://127.0.0.1:8787/slides.html?course=kin10-3&page=3&mode=step)教师版已区分质元速率与速度梯度。对小振幅简谐行波，质元经过平衡位置时，速率和位移对位置的偏导数的绝对值同时最大，振动速度对位置的偏导数此时为零。旧学生版同题选项的正确结论成立，解析里的「速度梯度」需要改为「质元速率」。本次保留原学生课件与录音。

本次修订第七、八章和 9-2 至 9-8 的 216 页。7-9 第 4 页从退磁点增场，第 7 页区分局部磁矩和长程有序。8-3 第 10 页可改变内外管重叠长度。9-6 第 3 页标出连续三个正峰，演示限于欠阻尼。9-1 继续使用原来的讲授步骤。\n\n## 逐讲查找


[预备](#unit-0)　·　[1 章](#unit-1)　·　[2 章](#unit-2)　·　[3 章](#unit-3)　·　[4 章](#unit-4)　·　[5 章](#unit-5)　·　[6 章](#unit-6)　·　[7 章](#unit-7)　·　[8 章](#unit-8)　·　[9 章](#unit-9)　·　[10 章](#unit-10)　·　[11 章](#unit-11)　·　[12 章](#unit-12)　·　[13 章](#unit-13)　·　[14 章](#unit-14)　·　[15 章](#unit-15)　·　[16 章](#unit-16)

<a id="unit-0"></a>

### 课前数学基础　矢量代数

| 课节 | 页 / 步 | 45 分钟 | 可调 / 演示 | 试讲片段 | 随堂题所在页 |
| --- | ---: | ---: | ---: | --- | --- |
| [0-1 矢量代数](http://127.0.0.1:8787/slides.html?course=pre_vector&page=1&mode=step) | 19 / 56 | [12 页](http://127.0.0.1:8787/slides.html?course=pre_vector&page=1&mode=step&route=45) | 13 / 13 | [15 · 模长恒定，导数会是零吗？](http://127.0.0.1:8787/slides.html?course=pre_vector&page=15&mode=step) | [4](http://127.0.0.1:8787/slides.html?course=pre_vector&page=4&mode=step)、[9](http://127.0.0.1:8787/slides.html?course=pre_vector&page=9&mode=step)、[13](http://127.0.0.1:8787/slides.html?course=pre_vector&page=13&mode=step)、[19](http://127.0.0.1:8787/slides.html?course=pre_vector&page=19&mode=step) |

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

| 课节 | 页 / 步 | 45 分钟 | 可调 / 演示 | 试讲片段 | 随堂题所在页 |
| --- | ---: | ---: | ---: | --- | --- |
| [4-1 刚体的定轴转动](http://127.0.0.1:8787/slides.html?course=kin4-1&page=1&mode=step) | 19 / 59 | [13 页](http://127.0.0.1:8787/slides.html?course=kin4-1&page=1&mode=step&route=45) | 7 / 9 | [13 · 电机启动时，转速怎样接近上限？](http://127.0.0.1:8787/slides.html?course=kin4-1&page=13&mode=step) | [10](http://127.0.0.1:8787/slides.html?course=kin4-1&page=10&mode=step)、[18](http://127.0.0.1:8787/slides.html?course=kin4-1&page=18&mode=step) |
| [4-2 力矩、转动定律与转动惯量](http://127.0.0.1:8787/slides.html?course=kin4-2&page=1&mode=step) | 24 / 77 | [14 页](http://127.0.0.1:8787/slides.html?course=kin4-2&page=1&mode=step&route=45) | 10 / 17 | [10 · 转动惯量属于哪条轴？](http://127.0.0.1:8787/slides.html?course=kin4-2&page=10&mode=step) | [2](http://127.0.0.1:8787/slides.html?course=kin4-2&page=2&mode=step)、[23](http://127.0.0.1:8787/slides.html?course=kin4-2&page=23&mode=step) |
| [4-3 角动量与角动量守恒定律](http://127.0.0.1:8787/slides.html?course=kin4-3&page=1&mode=step) | 24 / 76 | [13 页](http://127.0.0.1:8787/slides.html?course=kin4-3&page=1&mode=step&route=45) | 8 / 15 | [23 · 收臂时增加的能量来自哪里？](http://127.0.0.1:8787/slides.html?course=kin4-3&page=23&mode=step) | [23](http://127.0.0.1:8787/slides.html?course=kin4-3&page=23&mode=step) |
| [4-4 力矩做功与定轴转动的动能定理](http://127.0.0.1:8787/slides.html?course=kin4-4&page=1&mode=step) | 13 / 43 | [12 页](http://127.0.0.1:8787/slides.html?course=kin4-4&page=1&mode=step&route=45) | 4 / 7 | [4 · 负力矩一定做负功吗？](http://127.0.0.1:8787/slides.html?course=kin4-4&page=4&mode=step) | [12](http://127.0.0.1:8787/slides.html?course=kin4-4&page=12&mode=step) |
| [4-5 刚体的平面平行运动](http://127.0.0.1:8787/slides.html?course=kin4-5&page=1&mode=step) | 14 / 47 | [12 页](http://127.0.0.1:8787/slides.html?course=kin4-5&page=1&mode=step&route=45) | 7 / 15 | [12 · 改变推力高度，摩擦力会反向吗？](http://127.0.0.1:8787/slides.html?course=kin4-5&page=12&mode=step) | [5](http://127.0.0.1:8787/slides.html?course=kin4-5&page=5&mode=step) |
| [4-6 刚体的进动](http://127.0.0.1:8787/slides.html?course=kin4-6&page=1&mode=step) | 12 / 36 | [10 页](http://127.0.0.1:8787/slides.html?course=kin4-6&page=1&mode=step&route=45) | 5 / 7 | [5 · 箭头末端画的圆有多大？](http://127.0.0.1:8787/slides.html?course=kin4-6&page=5&mode=step) | [11](http://127.0.0.1:8787/slides.html?course=kin4-6&page=11&mode=step) |
| [4-7 流体与伯努利方程](http://127.0.0.1:8787/slides.html?course=kin4-7&page=1&mode=step) | 11 / 34 | [10 页](http://127.0.0.1:8787/slides.html?course=kin4-7&page=1&mode=step&route=45) | 6 / 11 | [8 · 水平管里，压强差去了哪里？](http://127.0.0.1:8787/slides.html?course=kin4-7&page=8&mode=step) | [8](http://127.0.0.1:8787/slides.html?course=kin4-7&page=8&mode=step)、[10](http://127.0.0.1:8787/slides.html?course=kin4-7&page=10&mode=step) |
| [4-8 万有引力的牛顿命题](http://127.0.0.1:8787/slides.html?course=kin4-8&page=1&mode=step) | 12 / 37 | [11 页](http://127.0.0.1:8787/slides.html?course=kin4-8&page=1&mode=step&route=45) | 6 / 12 | [11 · 改变偏心率，轨道在哪里打开？](http://127.0.0.1:8787/slides.html?course=kin4-8&page=11&mode=step) | [7](http://127.0.0.1:8787/slides.html?course=kin4-8&page=7&mode=step) |
| [4-9 经典力学的成就与局限性](http://127.0.0.1:8787/slides.html?course=kin4-9&page=1&mode=step) | 12 / 36 | [10 页](http://127.0.0.1:8787/slides.html?course=kin4-9&page=1&mode=step&route=45) | 5 / 10 | [9 · 方程确定，预测能维持多久？](http://127.0.0.1:8787/slides.html?course=kin4-9&page=9&mode=step) | [5](http://127.0.0.1:8787/slides.html?course=kin4-9&page=5&mode=step) |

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

| 课节 | 页 / 步 | 45 分钟 | 可调 / 演示 | 试讲片段 | 随堂题所在页 |
| --- | ---: | ---: | ---: | --- | --- |
| [10-1 机械波的产生和传播](http://127.0.0.1:8787/slides.html?course=kin10-1&page=1&mode=step) | 12 / 35 | [10 页](http://127.0.0.1:8787/slides.html?course=kin10-1&page=1&mode=step&route=45) | 7 / 13 | [2 · 跟着红点看，还是跟着波峰看？](http://127.0.0.1:8787/slides.html?course=kin10-1&page=2&mode=step) | [4](http://127.0.0.1:8787/slides.html?course=kin10-1&page=4&mode=step)、[10](http://127.0.0.1:8787/slides.html?course=kin10-1&page=10&mode=step) |
| [10-2 平面简谐波的波函数](http://127.0.0.1:8787/slides.html?course=kin10-2&page=1&mode=step) | 11 / 38 | [9 页](http://127.0.0.1:8787/slides.html?course=kin10-2&page=1&mode=step&route=45) | 5 / 11 | [7 · 怎样判断向左还是向右？](http://127.0.0.1:8787/slides.html?course=kin10-2&page=7&mode=step) | [7](http://127.0.0.1:8787/slides.html?course=kin10-2&page=7&mode=step)、[10](http://127.0.0.1:8787/slides.html?course=kin10-2&page=10&mode=step) |
| [10-3 波的能量与能流密度](http://127.0.0.1:8787/slides.html?course=kin10-3&page=1&mode=step) | 11 / 36 | [9 页](http://127.0.0.1:8787/slides.html?course=kin10-3&page=1&mode=step&route=45) | 5 / 11 | [3 · 弦的两种能量为什么同增同减？](http://127.0.0.1:8787/slides.html?course=kin10-3&page=3&mode=step) | [3](http://127.0.0.1:8787/slides.html?course=kin10-3&page=3&mode=step)、[10](http://127.0.0.1:8787/slides.html?course=kin10-3&page=10&mode=step) |
| [10-4 惠更斯原理、衍射与干涉](http://127.0.0.1:8787/slides.html?course=kin10-4&page=1&mode=step) | 12 / 40 | [10 页](http://127.0.0.1:8787/slides.html?course=kin10-4&page=1&mode=step&route=45) | 4 / 8 | [3 · 用子波包络面预测下一时刻](http://127.0.0.1:8787/slides.html?course=kin10-4&page=3&mode=step) | [8](http://127.0.0.1:8787/slides.html?course=kin10-4&page=8&mode=step)、[11](http://127.0.0.1:8787/slides.html?course=kin10-4&page=11&mode=step) |
| [10-5 驻波](http://127.0.0.1:8787/slides.html?course=kin10-5&page=1&mode=step) | 11 / 35 | [10 页](http://127.0.0.1:8787/slides.html?course=kin10-5&page=1&mode=step&route=45) | 7 / 13 | [6 · 经过平衡位置的那一刻，整根弦都静止吗？](http://127.0.0.1:8787/slides.html?course=kin10-5&page=6&mode=step) | [5](http://127.0.0.1:8787/slides.html?course=kin10-5&page=5&mode=step)、[10](http://127.0.0.1:8787/slides.html?course=kin10-5&page=10&mode=step) |
| [10-6 多普勒效应](http://127.0.0.1:8787/slides.html?course=kin10-6&page=1&mode=step) | 11 / 37 | [10 页](http://127.0.0.1:8787/slides.html?course=kin10-6&page=1&mode=step&route=45) | 5 / 10 | [10 · 为什么反射测速常有因子 2？](http://127.0.0.1:8787/slides.html?course=kin10-6&page=10&mode=step&step=2) | [7](http://127.0.0.1:8787/slides.html?course=kin10-6&page=7&mode=step)、[8](http://127.0.0.1:8787/slides.html?course=kin10-6&page=8&mode=step) |

<a id="unit-11"></a>

### 第十一章　光学

| 课节 | 页 / 步 | 45 分钟 | 可调 / 演示 | 试讲片段 | 随堂题所在页 |
| --- | ---: | ---: | ---: | --- | --- |
| [11-1 相干光](http://127.0.0.1:8787/slides.html?course=opt11-1&page=1&mode=step) | 14 / 45 | [11 页](http://127.0.0.1:8787/slides.html?course=opt11-1&page=1&mode=step&route=45) | 6 / 12 | [6 · 相干性与条纹可见度有何区别？](http://127.0.0.1:8787/slides.html?course=opt11-1&page=6&mode=step) | [10](http://127.0.0.1:8787/slides.html?course=opt11-1&page=10&mode=step)、[13](http://127.0.0.1:8787/slides.html?course=opt11-1&page=13&mode=step) |
| [11-2 杨氏双缝干涉与劳埃德镜](http://127.0.0.1:8787/slides.html?course=opt11-2&page=1&mode=step) | 23 / 73 | [13 页](http://127.0.0.1:8787/slides.html?course=opt11-2&page=1&mode=step&route=45) | 8 / 11 | [18 · 跟踪原来的零级亮纹](http://127.0.0.1:8787/slides.html?course=opt11-2&page=18&mode=step) | [7](http://127.0.0.1:8787/slides.html?course=opt11-2&page=7&mode=step)、[20](http://127.0.0.1:8787/slides.html?course=opt11-2&page=20&mode=step) |
| [11-3 薄膜干涉](http://127.0.0.1:8787/slides.html?course=opt11-3&page=1&mode=step) | 16 / 51 | [12 页](http://127.0.0.1:8787/slides.html?course=opt11-3&page=1&mode=step&route=45) | 5 / 9 | [16 · 同样的四分之一波膜，为何反而增反？](http://127.0.0.1:8787/slides.html?course=opt11-3&page=16&mode=step) | [3](http://127.0.0.1:8787/slides.html?course=opt11-3&page=3&mode=step) |
| [11-4 劈尖、牛顿环与迈克耳孙干涉仪](http://127.0.0.1:8787/slides.html?course=opt11-4&page=1&mode=step) | 20 / 67 | [15 页](http://127.0.0.1:8787/slides.html?course=opt11-4&page=1&mode=step&route=45) | 7 / 15 | [10 · 从球面几何得到半径平方](http://127.0.0.1:8787/slides.html?course=opt11-4&page=10&mode=step) | [14](http://127.0.0.1:8787/slides.html?course=opt11-4&page=14&mode=step) |
| [11-5 光的衍射](http://127.0.0.1:8787/slides.html?course=opt11-5&page=1&mode=step) | 9 / 29 | [9 页](http://127.0.0.1:8787/slides.html?course=opt11-5&page=1&mode=step&route=45) | 4 / 7 | [6 · 远场近似究竟忽略什么？](http://127.0.0.1:8787/slides.html?course=opt11-5&page=6&mode=step) | [3](http://127.0.0.1:8787/slides.html?course=opt11-5&page=3&mode=step) |
| [11-6 夫琅禾费单缝衍射](http://127.0.0.1:8787/slides.html?course=opt11-6&page=1&mode=step) | 16 / 48 | [11 页](http://127.0.0.1:8787/slides.html?course=opt11-6&page=1&mode=step&route=45) | 7 / 10 | [3 · 为什么边缘相差一个波长时反而全暗？](http://127.0.0.1:8787/slides.html?course=opt11-6&page=3&mode=step) | [3](http://127.0.0.1:8787/slides.html?course=opt11-6&page=3&mode=step) |
| [11-7 圆孔衍射与光学仪器的分辨率](http://127.0.0.1:8787/slides.html?course=opt11-7&page=1&mode=step) | 14 / 44 | [11 页](http://127.0.0.1:8787/slides.html?course=opt11-7&page=1&mode=step&route=45) | 4 / 7 | [5 · 主峰之间的凹陷从哪里来？](http://127.0.0.1:8787/slides.html?course=opt11-7&page=5&mode=step) | [3](http://127.0.0.1:8787/slides.html?course=opt11-7&page=3&mode=step) |
| [11-8 衍射光栅](http://127.0.0.1:8787/slides.html?course=opt11-8&page=1&mode=step) | 19 / 58 | [14 页](http://127.0.0.1:8787/slides.html?course=opt11-8&page=1&mode=step&route=45) | 8 / 13 | [7 · 谁把主极大消掉了？](http://127.0.0.1:8787/slides.html?course=opt11-8&page=7&mode=step) | [4](http://127.0.0.1:8787/slides.html?course=opt11-8&page=4&mode=step) |
| [11-9 光的偏振性与马吕斯定律](http://127.0.0.1:8787/slides.html?course=opt11-9&page=1&mode=step) | 13 / 42 | [12 页](http://127.0.0.1:8787/slides.html?course=opt11-9&page=1&mode=step&route=45) | 6 / 10 | [12 · 在正交片之间加入可旋转的第三片](http://127.0.0.1:8787/slides.html?course=opt11-9&page=12&mode=step) | [6](http://127.0.0.1:8787/slides.html?course=opt11-9&page=6&mode=step) |
| [11-10 反射光和折射光的偏振](http://127.0.0.1:8787/slides.html?course=opt11-10&page=1&mode=step) | 11 / 33 | [10 页](http://127.0.0.1:8787/slides.html?course=opt11-10&page=1&mode=step&route=45) | 5 / 7 | [3 · 找出反射率曲线的零点](http://127.0.0.1:8787/slides.html?course=opt11-10&page=3&mode=step) | [3](http://127.0.0.1:8787/slides.html?course=opt11-10&page=3&mode=step) |
| [11-11 双折射](http://127.0.0.1:8787/slides.html?course=opt11-11&page=1&mode=step) | 10 / 30 | [9 页](http://127.0.0.1:8787/slides.html?course=opt11-11&page=1&mode=step&route=45) | 4 / 6 | [3 · 波面法线与能量传播方向](http://127.0.0.1:8787/slides.html?course=opt11-11&page=3&mode=step) | [5](http://127.0.0.1:8787/slides.html?course=opt11-11&page=5&mode=step) |
| [11-12 偏振光的干涉](http://127.0.0.1:8787/slides.html?course=opt11-12&page=1&mode=step) | 11 / 36 | [10 页](http://127.0.0.1:8787/slides.html?course=opt11-12&page=1&mode=step&route=45) | 5 / 8 | [3 · 四分之一波片就一定产生圆偏振吗？](http://127.0.0.1:8787/slides.html?course=opt11-12&page=3&mode=step) | [2](http://127.0.0.1:8787/slides.html?course=opt11-12&page=2&mode=step) |
| [11-13 液晶与显示](http://127.0.0.1:8787/slides.html?course=opt11-13&page=1&mode=step) | 10 / 30 | [9 页](http://127.0.0.1:8787/slides.html?course=opt11-13&page=1&mode=step&route=45) | 5 / 7 | [5 · 扭曲向列液晶怎样“带着”偏振方向转动？](http://127.0.0.1:8787/slides.html?course=opt11-13&page=5&mode=step&step=2) | [5](http://127.0.0.1:8787/slides.html?course=opt11-13&page=5&mode=step) |
| [11-14 几何光学](http://127.0.0.1:8787/slides.html?course=opt11-14&page=1&mode=step) | 13 / 42 | [10 页](http://127.0.0.1:8787/slides.html?course=opt11-14&page=1&mode=step&route=45) | 4 / 7 | [13 · 物体从远处移向焦点](http://127.0.0.1:8787/slides.html?course=opt11-14&page=13&mode=step) | [3](http://127.0.0.1:8787/slides.html?course=opt11-14&page=3&mode=step) |

<a id="unit-12"></a>

### 第十二章　气体动理论

| 课节 | 页 / 步 | 45 分钟 | 可调 / 演示 | 试讲片段 | 随堂题所在页 |
| --- | ---: | ---: | ---: | --- | --- |
| [12-1 平衡态与理想气体物态方程](http://127.0.0.1:8787/slides.html?course=kin12-1&page=1&mode=step) | 11 / 35 | [9 页](http://127.0.0.1:8787/slides.html?course=kin12-1&page=1&mode=step&route=45) | 2 / 3 | [11 · 体积减半，压强变成原来的几倍？](http://127.0.0.1:8787/slides.html?course=kin12-1&page=11&mode=step) | [5](http://127.0.0.1:8787/slides.html?course=kin12-1&page=5&mode=step) |
| [12-2 物质的微观模型与统计规律](http://127.0.0.1:8787/slides.html?course=kin12-2&page=1&mode=step) | 11 / 31 | [10 页](http://127.0.0.1:8787/slides.html?course=kin12-2&page=1&mode=step&route=45) | 5 / 5 | [9 · 单次随机，频率如何稳定？](http://127.0.0.1:8787/slides.html?course=kin12-2&page=9&mode=step) | [7](http://127.0.0.1:8787/slides.html?course=kin12-2&page=7&mode=step) |
| [12-3 理想气体的压强公式](http://127.0.0.1:8787/slides.html?course=kin12-3&page=1&mode=step) | 9 / 29 | [9 页](http://127.0.0.1:8787/slides.html?course=kin12-3&page=1&mode=step&route=45) | 4 / 7 | [8 · 把压力传感器做得更小会看到什么？](http://127.0.0.1:8787/slides.html?course=kin12-3&page=8&mode=step) | [4](http://127.0.0.1:8787/slides.html?course=kin12-3&page=4&mode=step) |
| [12-4 平均平动动能与温度](http://127.0.0.1:8787/slides.html?course=kin12-4&page=1&mode=step) | 13 / 43 | [10 页](http://127.0.0.1:8787/slides.html?course=kin12-4&page=1&mode=step&route=45) | 3 / 5 | [7 · 车厢匀速运动会让空气变热吗？](http://127.0.0.1:8787/slides.html?course=kin12-4&page=7&mode=step) | [11](http://127.0.0.1:8787/slides.html?course=kin12-4&page=11&mode=step)、[12](http://127.0.0.1:8787/slides.html?course=kin12-4&page=12&mode=step) |
| [12-5 能量均分定理与理想气体内能](http://127.0.0.1:8787/slides.html?course=kin12-5&page=1&mode=step) | 11 / 33 | [9 页](http://127.0.0.1:8787/slides.html?course=kin12-5&page=1&mode=step&route=45) | 3 / 5 | [11 · 读出斜率，辨认分子运动方式](http://127.0.0.1:8787/slides.html?course=kin12-5&page=11&mode=step) | [4](http://127.0.0.1:8787/slides.html?course=kin12-5&page=4&mode=step) |
| [12-6 麦克斯韦气体分子速率分布律](http://127.0.0.1:8787/slides.html?course=kin12-6&page=1&mode=step) | 11 / 35 | [10 页](http://127.0.0.1:8787/slides.html?course=kin12-6&page=1&mode=step&route=45) | 6 / 11 | [6 · 温度升至原来的四倍](http://127.0.0.1:8787/slides.html?course=kin12-6&page=6&mode=step) | [4](http://127.0.0.1:8787/slides.html?course=kin12-6&page=4&mode=step) |
| [12-7 玻耳兹曼分布与等温气压公式](http://127.0.0.1:8787/slides.html?course=kin12-7&page=1&mode=step) | 11 / 34 | [10 页](http://127.0.0.1:8787/slides.html?course=kin12-7&page=1&mode=step&route=45) | 6 / 10 | [6 · 重力场中的分子数密度](http://127.0.0.1:8787/slides.html?course=kin12-7&page=6&mode=step) | [4](http://127.0.0.1:8787/slides.html?course=kin12-7&page=4&mode=step) |
| [12-8 分子平均碰撞频率与平均自由程](http://127.0.0.1:8787/slides.html?course=kin12-8&page=1&mode=step) | 11 / 36 | [11 页](http://127.0.0.1:8787/slides.html?course=kin12-8&page=1&mode=step&route=45) | 5 / 7 | [4 · 碰撞截面为什么用直径作半径？](http://127.0.0.1:8787/slides.html?course=kin12-8&page=4&mode=step) | [4](http://127.0.0.1:8787/slides.html?course=kin12-8&page=4&mode=step) |
| [12-9 气体的迁移现象](http://127.0.0.1:8787/slides.html?course=kin12-9&page=1&mode=step) | 11 / 34 | [10 页](http://127.0.0.1:8787/slides.html?course=kin12-9&page=1&mode=step&route=45) | 5 / 8 | [4 · 黏性力与速度梯度](http://127.0.0.1:8787/slides.html?course=kin12-9&page=4&mode=step) | [3](http://127.0.0.1:8787/slides.html?course=kin12-9&page=3&mode=step) |
| [12-10 实际气体的范德瓦耳斯方程](http://127.0.0.1:8787/slides.html?course=kin12-10&page=1&mode=step) | 10 / 30 | [10 页](http://127.0.0.1:8787/slides.html?course=kin12-10&page=1&mode=step&route=45) | 4 / 6 | [8 · 亚临界等温压缩时会怎样？](http://127.0.0.1:8787/slides.html?course=kin12-10&page=8&mode=step) | [4](http://127.0.0.1:8787/slides.html?course=kin12-10&page=4&mode=step) |

<a id="unit-13"></a>

### 第十三章　热力学基础

| 课节 | 页 / 步 | 45 分钟 | 可调 / 演示 | 试讲片段 | 随堂题所在页 |
| --- | ---: | ---: | ---: | --- | --- |
| [13-1 准静态过程、功与热量](http://127.0.0.1:8787/slides.html?course=kin13-1&page=1&mode=step) | 11 / 34 | [10 页](http://127.0.0.1:8787/slides.html?course=kin13-1&page=1&mode=step&route=45) | 7 / 11 | [7 · 累加每一条窄带](http://127.0.0.1:8787/slides.html?course=kin13-1&page=7&mode=step) | [5](http://127.0.0.1:8787/slides.html?course=kin13-1&page=5&mode=step) |
| [13-2 热力学第一定律与内能](http://127.0.0.1:8787/slides.html?course=kin13-2&page=1&mode=step) | 11 / 33 | [11 页](http://127.0.0.1:8787/slides.html?course=kin13-2&page=1&mode=step&route=45) | 9 / 13 | [2 · 换一条路径，什么不变？](http://127.0.0.1:8787/slides.html?course=kin13-2&page=2&mode=step&step=2) | [9](http://127.0.0.1:8787/slides.html?course=kin13-2&page=9&mode=step) |
| [13-3 等容过程、等压过程与摩尔热容](http://127.0.0.1:8787/slides.html?course=kin13-3&page=1&mode=step) | 11 / 34 | [10 页](http://127.0.0.1:8787/slides.html?course=kin13-3&page=1&mode=step&route=45) | 5 / 8 | [8 · 吸收的热量去了哪里？](http://127.0.0.1:8787/slides.html?course=kin13-3&page=8&mode=step) | [4](http://127.0.0.1:8787/slides.html?course=kin13-3&page=4&mode=step) |
| [13-4 等温、绝热与多方过程](http://127.0.0.1:8787/slides.html?course=kin13-4&page=1&mode=step) | 14 / 45 | [11 页](http://127.0.0.1:8787/slides.html?course=kin13-4&page=1&mode=step&route=45) | 5 / 8 | [7 · 比较同一状态处的斜率](http://127.0.0.1:8787/slides.html?course=kin13-4&page=7&mode=step) | [4](http://127.0.0.1:8787/slides.html?course=kin13-4&page=4&mode=step) |
| [13-5 循环过程与卡诺循环](http://127.0.0.1:8787/slides.html?course=kin13-5&page=1&mode=step) | 14 / 46 | [12 页](http://127.0.0.1:8787/slides.html?course=kin13-5&page=1&mode=step&route=45) | 9 / 14 | [9 · 卡诺循环怎样闭合？](http://127.0.0.1:8787/slides.html?course=kin13-5&page=9&mode=step) | [4](http://127.0.0.1:8787/slides.html?course=kin13-5&page=4&mode=step)、[6](http://127.0.0.1:8787/slides.html?course=kin13-5&page=6&mode=step) |
| [13-6 热力学第二定律与卡诺定理](http://127.0.0.1:8787/slides.html?course=kin13-6&page=1&mode=step) | 13 / 41 | [11 页](http://127.0.0.1:8787/slides.html?course=kin13-6&page=1&mode=step&route=45) | 6 / 10 | [8 · 把活塞推得很慢，就一定可逆吗？](http://127.0.0.1:8787/slides.html?course=kin13-6&page=8&mode=step) | [3](http://127.0.0.1:8787/slides.html?course=kin13-6&page=3&mode=step)、[8](http://127.0.0.1:8787/slides.html?course=kin13-6&page=8&mode=step) |
| [13-7 熵与熵增加原理](http://127.0.0.1:8787/slides.html?course=kin13-7&page=1&mode=step) | 14 / 46 | [12 页](http://127.0.0.1:8787/slides.html?course=kin13-7&page=1&mode=step&route=45) | 5 / 10 | [12 · 回到自由膨胀](http://127.0.0.1:8787/slides.html?course=kin13-7&page=12&mode=step) | [8](http://127.0.0.1:8787/slides.html?course=kin13-7&page=8&mode=step) |
| [13-8 第二定律的统计意义](http://127.0.0.1:8787/slides.html?course=kin13-8&page=1&mode=step) | 12 / 35 | [11 页](http://127.0.0.1:8787/slides.html?course=kin13-8&page=1&mode=step&route=45) | 6 / 11 | [6 · 粒子数增大，涨落如何变化？](http://127.0.0.1:8787/slides.html?course=kin13-8&page=6&mode=step) | [5](http://127.0.0.1:8787/slides.html?course=kin13-8&page=5&mode=step) |
| [13-9 信息熵简介](http://127.0.0.1:8787/slides.html?course=kin13-9&page=1&mode=step) | 10 / 31 | [10 页](http://127.0.0.1:8787/slides.html?course=kin13-9&page=1&mode=step&route=45) | 4 / 7 | [7 · 二元信息熵的峰在哪里？](http://127.0.0.1:8787/slides.html?course=kin13-9&page=7&mode=step) | [5](http://127.0.0.1:8787/slides.html?course=kin13-9&page=5&mode=step) |

<a id="unit-14"></a>

### 第十四章　相对论

| 课节 | 页 / 步 | 45 分钟 | 可调 / 演示 | 试讲片段 | 随堂题所在页 |
| --- | ---: | ---: | ---: | --- | --- |
| [14-1 伽利略变换与绝对时空观](http://127.0.0.1:8787/slides.html?course=kin14-1&page=1&mode=step) | 11 / 32 | [10 页](http://127.0.0.1:8787/slides.html?course=kin14-1&page=1&mode=step&route=45) | 5 / 9 | [5 · 水滴能不能揭穿船的运动？](http://127.0.0.1:8787/slides.html?course=kin14-1&page=5&mode=step) | [3](http://127.0.0.1:8787/slides.html?course=kin14-1&page=3&mode=step) |
| [14-2 迈克耳孙–莫雷实验](http://127.0.0.1:8787/slides.html?course=kin14-2&page=1&mode=step) | 9 / 26 | [9 页](http://127.0.0.1:8787/slides.html?course=kin14-2&page=1&mode=step&route=45) | 5 / 9 | [7 · 转过直角后的条纹移动量](http://127.0.0.1:8787/slides.html?course=kin14-2&page=7&mode=step) | [4](http://127.0.0.1:8787/slides.html?course=kin14-2&page=4&mode=step) |
| [14-3 狭义相对论的基本原理与洛伦兹变换](http://127.0.0.1:8787/slides.html?course=kin14-3&page=1&mode=step) | 10 / 30 | [10 页](http://127.0.0.1:8787/slides.html?course=kin14-3&page=1&mode=step&route=45) | 6 / 12 | [6 · 时间坐标里为何出现位置？](http://127.0.0.1:8787/slides.html?course=kin14-3&page=6&mode=step) | [5](http://127.0.0.1:8787/slides.html?course=kin14-3&page=5&mode=step) |
| [14-4 狭义相对论的时空观](http://127.0.0.1:8787/slides.html?course=kin14-4&page=1&mode=step) | 12 / 35 | [11 页](http://127.0.0.1:8787/slides.html?course=kin14-4&page=1&mode=step&route=45) | 6 / 11 | [3 · 在列车上同时发生，地面也同时吗？](http://127.0.0.1:8787/slides.html?course=kin14-4&page=3&mode=step) | [3](http://127.0.0.1:8787/slides.html?course=kin14-4&page=3&mode=step) |
| [14-5 光的多普勒效应](http://127.0.0.1:8787/slides.html?course=kin14-5&page=1&mode=step) | 10 / 29 | [10 页](http://127.0.0.1:8787/slides.html?course=kin14-5&page=1&mode=step&route=45) | 5 / 9 | [8 · 横向运动也能改变频率吗？](http://127.0.0.1:8787/slides.html?course=kin14-5&page=8&mode=step) | [4](http://127.0.0.1:8787/slides.html?course=kin14-5&page=4&mode=step) |
| [14-6 相对论性动量和能量](http://127.0.0.1:8787/slides.html?course=kin14-6&page=1&mode=step) | 13 / 38 | [12 页](http://127.0.0.1:8787/slides.html?course=kin14-6&page=1&mode=step&route=45) | 6 / 11 | [4 · 力和加速度还成正比吗？](http://127.0.0.1:8787/slides.html?course=kin14-6&page=4&mode=step) | [5](http://127.0.0.1:8787/slides.html?course=kin14-6&page=5&mode=step) |
| [14-7 等离子体与受控核聚变](http://127.0.0.1:8787/slides.html?course=kin14-7&page=1&mode=step) | 8 / 23 | [8 页](http://127.0.0.1:8787/slides.html?course=kin14-7&page=1&mode=step&route=45) | 5 / 9 | [6 · 怎样限制粒子沿磁场运动？](http://127.0.0.1:8787/slides.html?course=kin14-7&page=6&mode=step) | [6](http://127.0.0.1:8787/slides.html?course=kin14-7&page=6&mode=step) |
| [14-8 广义相对论简介](http://127.0.0.1:8787/slides.html?course=kin14-8&page=1&mode=step) | 8 / 23 | [8 页](http://127.0.0.1:8787/slides.html?course=kin14-8&page=1&mode=step&route=45) | 5 / 9 | [7 · 怎样测量引力波经过？](http://127.0.0.1:8787/slides.html?course=kin14-8&page=7&mode=step) | [3](http://127.0.0.1:8787/slides.html?course=kin14-8&page=3&mode=step) |

<a id="unit-15"></a>

### 第十五章　量子物理

| 课节 | 页 / 步 | 45 分钟 | 可调 / 演示 | 试讲片段 | 随堂题所在页 |
| --- | ---: | ---: | ---: | --- | --- |
| [15-1 黑体辐射与普朗克能量子假设](http://127.0.0.1:8787/slides.html?course=kin15-1&page=1&mode=step) | 11 / 33 | [10 页](http://127.0.0.1:8787/slides.html?course=kin15-1&page=1&mode=step&route=45) | 4 / 7 | [5 · 峰的位置和曲线的面积怎样变？](http://127.0.0.1:8787/slides.html?course=kin15-1&page=5&mode=step) | [5](http://127.0.0.1:8787/slides.html?course=kin15-1&page=5&mode=step) |
| [15-2 光电效应与光的波粒二象性](http://127.0.0.1:8787/slides.html?course=kin15-2&page=1&mode=step) | 11 / 33 | [10 页](http://127.0.0.1:8787/slides.html?course=kin15-2&page=1&mode=step&route=45) | 7 / 13 | [4 · 从伏安曲线读两个量](http://127.0.0.1:8787/slides.html?course=kin15-2&page=4&mode=step) | [3](http://127.0.0.1:8787/slides.html?course=kin15-2&page=3&mode=step) |
| [15-3 康普顿效应](http://127.0.0.1:8787/slides.html?course=kin15-3&page=1&mode=step) | 10 / 30 | [10 页](http://127.0.0.1:8787/slides.html?course=kin15-3&page=1&mode=step&route=45) | 6 / 11 | [7 · 为什么波长增量只剩散射角？](http://127.0.0.1:8787/slides.html?course=kin15-3&page=7&mode=step) | [5](http://127.0.0.1:8787/slides.html?course=kin15-3&page=5&mode=step) |
| [15-4 氢原子的玻尔理论](http://127.0.0.1:8787/slides.html?course=kin15-4&page=1&mode=step) | 10 / 29 | [9 页](http://127.0.0.1:8787/slides.html?course=kin15-4&page=1&mode=step&route=45) | 6 / 11 | [8 · 一条红线对应哪两个定态？](http://127.0.0.1:8787/slides.html?course=kin15-4&page=8&mode=step) | [5](http://127.0.0.1:8787/slides.html?course=kin15-4&page=5&mode=step) |
| [15-5 弗兰克–赫兹实验](http://127.0.0.1:8787/slides.html?course=kin15-5&page=1&mode=step) | 8 / 23 | [8 页](http://127.0.0.1:8787/slides.html?course=kin15-5&page=1&mode=step&route=45) | 4 / 7 | [3 · 跟着一个电子走完全程](http://127.0.0.1:8787/slides.html?course=kin15-5&page=3&mode=step) | [4](http://127.0.0.1:8787/slides.html?course=kin15-5&page=4&mode=step) |
| [15-6 德布罗意波与实物粒子的二象性](http://127.0.0.1:8787/slides.html?course=kin15-6&page=1&mode=step) | 10 / 29 | [9 页](http://127.0.0.1:8787/slides.html?course=kin15-6&page=1&mode=step&route=45) | 5 / 9 | [9 · 一次一次到达，为什么能形成图样？](http://127.0.0.1:8787/slides.html?course=kin15-6&page=9&mode=step) | [3](http://127.0.0.1:8787/slides.html?course=kin15-6&page=3&mode=step) |
| [15-7 不确定关系](http://127.0.0.1:8787/slides.html?course=kin15-7&page=1&mode=step) | 9 / 26 | [9 页](http://127.0.0.1:8787/slides.html?course=kin15-7&page=1&mode=step&route=45) | 5 / 9 | [3 · 单缝变窄，中央亮带怎样变？](http://127.0.0.1:8787/slides.html?course=kin15-7&page=3&mode=step) | [3](http://127.0.0.1:8787/slides.html?course=kin15-7&page=3&mode=step) |
| [15-8 量子力学简介](http://127.0.0.1:8787/slides.html?course=kin15-8&page=1&mode=step) | 11 / 32 | [10 页](http://127.0.0.1:8787/slides.html?course=kin15-8&page=1&mode=step&route=45) | 6 / 11 | [10 · 把探针从中心移到四分之一处](http://127.0.0.1:8787/slides.html?course=kin15-8&page=10&mode=step) | [4](http://127.0.0.1:8787/slides.html?course=kin15-8&page=4&mode=step) |
| [15-9 氢原子的量子理论简介](http://127.0.0.1:8787/slides.html?course=kin15-9&page=1&mode=step) | 10 / 30 | [10 页](http://127.0.0.1:8787/slides.html?course=kin15-9&page=1&mode=step&route=45) | 4 / 8 | [9 · 两种密度的峰在哪里？](http://127.0.0.1:8787/slides.html?course=kin15-9&page=9&mode=step) | [5](http://127.0.0.1:8787/slides.html?course=kin15-9&page=5&mode=step) |
| [15-10 多电子原子中的电子分布](http://127.0.0.1:8787/slides.html?course=kin15-10&page=1&mode=step) | 8 / 23 | [8 页](http://127.0.0.1:8787/slides.html?course=kin15-10&page=1&mode=step&route=45) | 6 / 11 | [7 · 碳的两个 2p 电子怎样放入三个格子？](http://127.0.0.1:8787/slides.html?course=kin15-10&page=7&mode=step) | [4](http://127.0.0.1:8787/slides.html?course=kin15-10&page=4&mode=step) |
| [15-11 激光](http://127.0.0.1:8787/slides.html?course=kin15-11&page=1&mode=step) | 9 / 26 | [9 页](http://127.0.0.1:8787/slides.html?course=kin15-11&page=1&mode=step&route=45) | 5 / 9 | [6 · 从单程放大到持续振荡](http://127.0.0.1:8787/slides.html?course=kin15-11&page=6&mode=step) | [3](http://127.0.0.1:8787/slides.html?course=kin15-11&page=3&mode=step) |
| [15-12 半导体](http://127.0.0.1:8787/slides.html?course=kin15-12&page=1&mode=step) | 8 / 23 | [8 页](http://127.0.0.1:8787/slides.html?course=kin15-12&page=1&mode=step&route=45) | 5 / 9 | [7 · 接触处为何能阻碍继续扩散？](http://127.0.0.1:8787/slides.html?course=kin15-12&page=7&mode=step) | [6](http://127.0.0.1:8787/slides.html?course=kin15-12&page=6&mode=step) |
| [15-13 超导电性](http://127.0.0.1:8787/slides.html?course=kin15-13&page=1&mode=step) | 7 / 20 | [7 页](http://127.0.0.1:8787/slides.html?course=kin15-13&page=1&mode=step&route=45) | 4 / 7 | [4 · 哪条曲线划出了相界？](http://127.0.0.1:8787/slides.html?course=kin15-13&page=4&mode=step) | [4](http://127.0.0.1:8787/slides.html?course=kin15-13&page=4&mode=step) |
| [15-14 扫描隧穿显微镜](http://127.0.0.1:8787/slides.html?course=kin15-14&page=1&mode=step) | 8 / 23 | [8 页](http://127.0.0.1:8787/slides.html?course=kin15-14&page=1&mode=step&route=45) | 4 / 7 | [6 · 让针尖扫过同一个台阶](http://127.0.0.1:8787/slides.html?course=kin15-14&page=6&mode=step) | [5](http://127.0.0.1:8787/slides.html?course=kin15-14&page=5&mode=step) |
| [15-15 纳米材料简介](http://127.0.0.1:8787/slides.html?course=kin15-15&page=1&mode=step) | 8 / 23 | [8 页](http://127.0.0.1:8787/slides.html?course=kin15-15&page=1&mode=step&route=45) | 5 / 9 | [5 · 缩小尺寸为什么还能改变能级？](http://127.0.0.1:8787/slides.html?course=kin15-15&page=5&mode=step) | [3](http://127.0.0.1:8787/slides.html?course=kin15-15&page=3&mode=step) |

<a id="unit-16"></a>

### 第十六章　原子核与粒子物理

| 课节 | 页 / 步 | 45 分钟 | 可调 / 演示 | 试讲片段 | 随堂题所在页 |
| --- | ---: | ---: | ---: | --- | --- |
| [16-1 原子核的基本性质和规律](http://127.0.0.1:8787/slides.html?course=kin16-1&page=1&mode=step) | 12 / 35 | [10 页](http://127.0.0.1:8787/slides.html?course=kin16-1&page=1&mode=step&route=45) | 4 / 7 | [12 · 模拟和期望值不一样，规律失效了吗？](http://127.0.0.1:8787/slides.html?course=kin16-1&page=12&mode=step) | [6](http://127.0.0.1:8787/slides.html?course=kin16-1&page=6&mode=step) |
| [16-2 粒子的相互作用与分类](http://127.0.0.1:8787/slides.html?course=kin16-2&page=1&mode=step) | 9 / 26 | [9 页](http://127.0.0.1:8787/slides.html?course=kin16-2&page=1&mode=step&route=45) | 4 / 7 | [8 · 没有带电径迹，怎样知道粒子来过？](http://127.0.0.1:8787/slides.html?course=kin16-2&page=8&mode=step) | [5](http://127.0.0.1:8787/slides.html?course=kin16-2&page=5&mode=step) |
| [16-3 守恒量、对称性与标准模型](http://127.0.0.1:8787/slides.html?course=kin16-3&page=1&mode=step) | 8 / 24 | [8 页](http://127.0.0.1:8787/slides.html?course=kin16-3&page=1&mode=step&route=45) | 4 / 8 | [5 · 空间反演时，哪个方向会翻转？](http://127.0.0.1:8787/slides.html?course=kin16-3&page=5&mode=step) | [3](http://127.0.0.1:8787/slides.html?course=kin16-3&page=3&mode=step) |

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
