# 大学物理网页课堂

本目录是学生交互课堂与教师授课幻灯片共用的 React、TypeScript、Vite 应用。项目入口、环境准备和课程说明见[根目录 README](../README.md)；special 专题的制作、分工、交接与验收统一执行[专题课件制作规范](../lecture_factory/专题课件制作经验.md)。

新增或改造三维演示时，见 [3D 交互实验制作交接](../docs/3d-experiment-production.md)。

## 新版热学与八讲专题

按[根目录启动说明](../README.md#运行新版热学与八讲专题)安装 Python 和 Node 依赖，在本目录运行 `npm start`，进入[主站](http://127.0.0.1:8787/)。首次启动自动构建 `dist/`。更新后用 `npm run build` 重建，开发时用 `npm run dev`。三个入口默认使用相同的 39 讲热学与 8 讲专题。

成品配音和时码在 `series-media/` 与 `public/weblec/`。需要独立备课时可用 `npm run series` 生成 `work/lecture-upgrade/series/site/` 和教师回听页。该服务在 8793 端口运行，使用临时班级数据库。

## 大学物理课件接入

新建和升级以 **5-3** 为教学与视觉样板，按 [新版 9-1 的逐讲做法](../docs/interactive-lecture-upgrade.md) 制作。先确认哪些入口和材料受影响，再按 [课程质量标准](../docs/课程质量工程.md) 验收。应用的登录、导航和播放控件应保持一致，学生视图只给学生可使用的入口。

### 找到当前实际加载的版本

全部 128 讲已从正常课程入口加载新版。`gauss/`、`harmonic/`、`teaching/` 均位于 [课堂组件目录](src/components/lecture)。5-3 与 9-1 的图示、推导和段落时刻见 [制作方案](../docs/大学物理交互课堂制作方案.pdf)。

- [5-3 分流](src/components/lecture/gauss/load.ts) 与 [分段讲解的加载逻辑](src/components/lecture/harmonic/preview.ts) 决定普通网站用哪套音轨和画面。新版学生数据在 `public/weblec/<id>/live/`。上级目录的历史资料仍可能被教师课件和导出使用。只放入一个新目录不会让播放器自动切换。
- [5-3 时间换算](src/components/lecture/gauss/timing.ts) 把页内偏移加上该页起点。除 5-3 外，其他 127 讲的 `studio[].blocks` 已经是整轨秒数。入口只转换一次，图中演示的物理时间另算。回拖和重播应由当前时刻重建画面，不可依赖上一次播放的残留状态。
- [预备课、第四章和第十六章](src/components/lecture/foundations)、[第一章](src/components/lecture/kinematics)、[第二章](src/components/lecture/dynamics)、[第三章](src/components/lecture/conservation)、[第五章其余七讲](src/components/lecture/electric)、[第六章](src/components/lecture/matter)、[第七、八章和 9-2 至 9-8](src/components/lecture/fieldwaves)、[第十至十二章](src/components/lecture/waveoptics)与[第十三至十五章](src/components/lecture/heatmodern)各有逐段讲解和可调图。这些课堂共用[段落读取与时间插值](src/components/lecture/story.ts)。讲解段号对应音轨中的 `key` 和授课版中的揭示步骤。学生播放、暂停后操作和教师投影应分别验证，尤其要看临界条件、调参后的数值和重新播放能否回到同一个状态。
- [学生入口](src/pages/Home.tsx)、[教师入口](src/pages/SlidesOnly.tsx) 和 [讲授步骤](src/components/lecture/teaching/plan.ts) 需要成对核查。一个教师步骤可对应多个讲解段。9-1 的 [映射表](src/components/lecture/harmonic/links.ts) 使第 1 页前三段都指向第 1 步。教师未换步时从 `fromBlock` 和 `at` 返回原位置，换步后返回新步骤对应的讲解。检查 `derive`、`resume=1`、课次参数及 [学习进度](src/lib/lecture-progress.ts)。
- 新增课节时按稳定 ID 登记实际的画面、数据、教师步骤和加载方式。优先复用已有公共组件。核对 `public/weblec/courses*.json`、`public/learn/study-plan.json`、`public/learn/lesson-cards.json`、`src/lib/textbook-map.json` 的课名、版本、时长、重点页和返回路径。大纲、教案或作业映射变化时再核对 `server/` 的相应来源。

### 候选检查和实际入口复验

在 `interactive-lecture/` 内按改动范围执行。以下检查覆盖两讲样板、导学与课次关联。新课另加本讲的物理数值、题卡、段号与进度检查。

```sh
node --test scripts/gauss-lecture.test.mjs scripts/gauss-teaching.test.mjs scripts/harmonic-lecture.test.mjs scripts/study-plan.test.mjs scripts/semester-tools.test.mjs
node --test scripts/illustrated-lecture.test.mjs
node scripts/check-teaching-slides.mjs
# 另开终端启动教学站，再检查逐段前进、错答、回拖与续播
node scripts/verify-illustrated-lectures.mjs
node scripts/verify-lecture-quiz.mjs
```

[学习计划测试](scripts/study-plan.test.mjs) 对使用 `live` 的 ID 集合和需要运行时补题的数量有明确断言。迁移一讲时核实差异、更新相应预期，保留对缺题、漏讲、错误页码和时长的检测。测试通过后还需实际查看每个状态和完整听审。

从目录、导学和旧书签打开生产候选。再次核对实际加载的音轨、时间表、动态导入脚本、公式字体、图片及音频范围请求。特别检查 5-3 第 7 页动画、9-1 第 4 页错答后继续和第 8 页切换放映后返回。测试移动端、全屏、回拖、切页、重载和最后一题。验收时使用无 `qa`、无预览参数的普通入口。

只在本次任务包含替换时安装。核对启动器实际服务的目录，保留可恢复版本，确认安装文件与已验候选一致。清空测试实例的缓存或使用新的浏览器环境复测，再测保有旧进度的环境。入口异常即恢复原版。不得把本机替换、离线导出或 Git 提交记作线上部署。

## 使用已构建课堂

- 在线使用版：[打开 Demo 课程列表](http://8.134.180.157:8080/)，无需下载或启动本地服务。在线答疑使用内置离线库，发布范围见[在线发布说明](../docs/repository-storage.md)。
- 已有发布附件时，从 GitHub Releases 下载并解压课堂 ZIP；源码克隆可用 `npm ci`、`npm run build` 生成本机部署版。
- Windows：双击 `dist/启动交互课堂-win.bat`。
- Mac：双击 `dist/启动交互课堂-mac.command`；首次运行的系统许可处理见根目录 README。
- 启动器提供本地 HTTP 服务。交互课堂需要通过服务访问，不能用 `file://` 或双击 `dist/index.html`。
- special 八个学时的静态课件含媒体或模拟，统一通过 HTTP 放映；菜单里的 `slidesUrl` 指向对应入口。旧书签和静态审阅入口保留其兼容用途。

技术入口可用与范围明确的技术验收，不能代替完整人工听审和最终教师教学核准。逐课完成情况及证据边界见[专题系列复盘](../docs/special-series-review.md)。

## 班级教学

在已备有 `work/classroom/demo.sqlite` 和 `work/classroom/lesson-site/` 的 Mac 上，双击 [open-classroom.command](scripts/open-classroom.command) 可用原有演示账号和数据打开[本机教学站](http://127.0.0.1:8787/)。保留启动服务的终端窗口即可持续访问，可以最小化。按 Control+C 停止服务。下次双击同一文件即可重开。

带后台的网站使用 `npm run classroom` 启动。从大学物理目录打开「学习计划」或点小节标题进入导学。试用 [5-3 高斯定理](http://127.0.0.1:8787/learn/study.html?lesson=kin5-3&week=5&meeting=2) 和 [13-2 第一定律](http://127.0.0.1:8787/learn/study.html?lesson=kin13-2&week=14&meeting=1) 可查看预测、实验、推理示例与独立自测。教师登录后另有课堂安排和复测建议。初始化教师账号、配置 AI 和部署数据库的方式见[班级教学运行说明](../docs/classroom.md)。

### 第一章 质点运动学

从 [1-1 雷达测速](http://127.0.0.1:8787/?course=kin1-1&derive=14)、[1-2 刹车转弯](http://127.0.0.1:8787/?course=kin1-2&derive=8)、[1-3 加速车内抛球](http://127.0.0.1:8787/?course=kin1-3&derive=8) 试用。点击图上方的探究按钮可暂停讲解，直接拖动图或调节滑块。点「回到讲解」可继续。

[运动学源稿](src/components/lecture/kinematics)将每段文字、追问、关键时刻的物理量与教师步号写在同一行。`motion`、`circular`、`relative` 分别对应三讲。`.tsx` 按物理量画图，[教师稿](src/components/lecture/teaching/lessons/01-kinematics.board)单独决定各步显示的板书、参数停点和讲者提示。改动音轨时一起更新 `live/weblec.json` 的字幕和分段索引，按页码与段号复核。真实演示时间与录音进度分开计算。

### 9-1 简谐振动

从目录打开[交互课堂](http://127.0.0.1:8787/?course=shm)即可听到 15 分 43 秒的新版讲解。点「幻灯片」可切换到当前步骤的无字幕投影。网页播放器读取 `public/weblec/shm/live/` 的配套音频和时间表。上一级目录保留旧版资料，供旧导出文件与教师课件使用。更新配音时一并核对[接入记录](../docs/lecture-narration-task.md)，运行 `node --test scripts/harmonic-lecture.test.mjs scripts/study-plan.test.mjs`。

### 大学物理授课幻灯片

从[大学物理目录](http://127.0.0.1:8787/?menu=physics)的「资料 → 授课幻灯片」进入。全部 128 讲可以在完整课件和 45 分钟路线之间切换。[逐讲备课与检查记录](../docs/teaching-slides.md)列出每讲的页数、步骤、演示和随堂题入口。可先试 [9-1 弹簧振子的三条曲线](http://127.0.0.1:8787/slides.html?course=shm&page=8&mode=step)，按 → 分步观察，再按 P 放大演示。

教师制作机上的 `outputs/lecture-slides.html` 包含全部 128 讲。需要逐页查找讲授提示时，在同目录打开 `teaching-review.html`。运行 `npm run check:teaching` 检查当前检出版本中的 `.board` 课件，其中包括除 5-3 外的 127 讲。完整离线文件可用时，用 `node scripts/verify-gauss-slides.mjs --collection` 检查全课程离线文件中的 5-3。

### 5-3 教师授课幻灯片

从大学物理目录的「5-3 → 资料 → 授课幻灯片」进入[完整 17 页](http://127.0.0.1:8787/slides.html?course=kin5-3)，或直接打开[45 分钟课堂](http://127.0.0.1:8787/slides.html?course=kin5-3&route=45)。底栏可在两种顺序间切换。投影只呈现题设、图示与推导。讲授提示、下一步内容和计时在「讲者视图」的独立窗口中。使用扩展显示，将课件窗口放到投影屏，讲者窗口留在电脑。镜像显示时请先打印提纲，关闭讲者窗口后再投影。

- 方向键和翻页笔 Page Up / Page Down 逐步翻动，配合 Shift 和翻页键整页跳转。F 全屏，A 批注，Z 放大。在配有扩展演示的 11 页上按 P，可从当前参数开始放大操作。关闭后回到原来的读数和推导步骤。
- 17 页均可直接拖图或使用图下的滑杆。讲者视图也能同步调参，两个窗口都可以按 M 播放或暂停，按 R 恢复本步的图。逐步展示时，部分推导会带动图形演变一次。整页浏览、回退、直接跳转和系统开启减少动态效果时由教师手动播放。第 5 页可切换距离，第 7 页可切换电荷正负。第 10、11、12、16 页的末步可沿曲线拖动读数点，同步观察高斯面和对应的场强表达式。
- 本机离线文件 `outputs/gauss-teaching.html` 内嵌课程图、公式字体与课堂活动。复制这一个文件即可离线讲课。在本目录执行 `node scripts/export-gauss-slides.mjs` 可重新导出。
- 教学顺序和教师提纲在 `src/components/lecture/gauss/teaching/lesson.ts`。每一步对应一个或多个学生录音段落的序号，用于网页间跳转。学生版沿用自己的配音、字幕与时间线。用 `node --test scripts/gauss-lecture.test.mjs scripts/gauss-teaching.test.mjs` 验证两套内容。
- 本机网站启动后，在本目录运行 `node scripts/verify-gauss-slides.mjs`，即可按授课顺序检查 56 个步骤和 19 段动画。导出单文件后用 `node scripts/verify-gauss-slides.mjs --offline` 检查离线版。脚本使用 Playwright 的 Chromium，也可用 `LECTURE_BROWSER_EXECUTABLE` 指定可执行文件。

### 教学站和课程系列

`/` 是「物含妙理」总主页。大学物理、分析力学和热学各有独立目录，教学节段专题作为选讲入口。原有 `/?course=…` 课节链接和 `/#catalog` 书签仍可使用。

<a id="热力学本机课堂"></a>

### 热学本机课堂

双击 Mac 启动器 [open-thermodynamics.command](scripts/open-thermodynamics.command)，从[第一章目录](http://127.0.0.1:8788/?menu=thermodynamics&chapter=1)开始。保留终端窗口，按 Control+C 可停止服务。教学站仅监听本机。进度、自测与复习本保存在当前浏览器，换设备前可导出笔记。这个入口使用临时班级数据库，不会启用新班级、正式作业、成绩或截止日期。

热学沿用大学物理的课程菜单、交互课堂、授课幻灯片、实验台、公式速查与知识图谱。六章共 39 讲、1078 页，有 207 项逐步推导、847 个计算或论证步骤，39 套 3D 装置可按课件切换到 68 项操作。见[全课核对记录](../docs/thermodynamics-review.md)。普通话合成讲解约 13 小时 5 分钟。第一章 6 讲、127 页，讲解约 87 分钟。第二章 7 讲、177 页，讲解约 127 分钟。第三章 7 讲、193 页，讲解约 148 分钟。第四章 8 讲、230 页，讲解约 165 分钟。第五章 6 讲、179 页，讲解约 124 分钟。第六章 5 讲、172 页，讲解约 133 分钟。音轨时长只计算讲解部分，另有板演、实验、讨论和独立练习。课件仍需教师听审和教学核准。

- **上第一节课**　从[第 1 周课堂讲义](http://127.0.0.1:8788/thermodynamics/index.html?mode=meeting&week=1&route=week)进入。第 7 节讲测量与模型（1–8 页），第 8 节讲边界、平均和约束（9–21 页），第 9 节讲稳态与平衡（22–33 页）。按周播放会在分节处停下，按章学习可连续播放。
- **演示推导**　打开[首讲](http://127.0.0.1:8788/?course=td-c01-s01&derive=1)或[教师放映](http://127.0.0.1:8788/slides.html?course=td-c01-s01&page=1)。按方向键逐步推演，Page Up 或 Page Down 翻页，F 切换全屏。每讲一次自动预测，其他题目由师生按需展开。点讲稿或公式可在「本课答疑」查本讲内容，沿返回链接核对推导。
- **对照读数**　[第 25 页导热实验](http://127.0.0.1:8788/slides.html?course=td-c01-s01&page=25&mode=full)的探头和公式可以同屏操作。先读 0.25 m 和 0.75 m 处的温度，再交换热源。「放大实验」沿用原来的装置、视角和参数。另从「3D 实验」可打开[完整实验台](http://127.0.0.1:8788/labs/index.html?menu=thermodynamics)，返回时保留放映步骤或音轨位置。
- **按周备课**　[学习计划](http://127.0.0.1:8788/thermodynamics/index.html?mode=plan)依照 2024 年春季参考日历。15 次课分为 45 节，保留 5 次汇报，第 10 周放假，第三章自学。每节的 45 分钟分配是备课建议。第 4 周按 2-7 → 4-1 上课，第 14 周再回到 2-7 第 20 页补统计证明。按章学习则从 2-7 接 3-1。五次汇报均可从当周讲义直接进入对应实验。参考日历的标称学时与周表不同，网站未推定其余学时的安排。
- **实验与复测**　[第一章 6 项实验](http://127.0.0.1:8788/labs/index.html?menu=thermodynamics&chapter=1)分别涉及导热、温标、响应系数、布朗运动、碰壁和分子势，导学可查看同一标签页最近 6 条记录。选定一对读数后可跨次保留数值，截图只在本次会话可用。第 3 周可保留测压读数和等温线供后续回访。每讲另有 3 道独立自测，[我的复习本](http://127.0.0.1:8788/thermodynamics/index.html?mode=notebook)保留错题、个人订正和课堂笔记。
- **第 6 周综合课**　[4-6](http://127.0.0.1:8788/?course=td-c04-s06&derive=16)共 30 页，第 12–30 页为本次课主线，前 11 页可复习。全课第一定律约定 W 为外界对系统做功，ΔU = Q + W。

- **按需打印**　[推导讲义](http://127.0.0.1:8788/thermodynamics/index.html?mode=worksheets&view=derivations)可按章节、讲次或公式符号筛选。用 `2.7` 检索整讲，输入 `熵 自由膨胀` 比较两种气体模型。选择打印可仅保留当前结果。

设备无法启用 WebGL 2 时，六章的 39 套装置自动切换到读图实验。可使用原模型调参、读数、保存对照。读图方式不生成三维截图。

#### 第一章 · 导论

[第一章目录](http://127.0.0.1:8788/?menu=thermodynamics&chapter=1)按第 1–3 周编为 6 讲。[30 项逐步推导](http://127.0.0.1:8788/thermodynamics/index.html?mode=worksheets&chapter=1&view=derivations)共 120 步。每项都可以从讲义回到课本的对应行或直接放映。

| 周次 | 第 7、8、9 节 | 课堂对照 |
| --- | --- | --- |
| [第 1 周](http://127.0.0.1:8788/thermodynamics/index.html?mode=meeting&week=1&route=week) | 1.1 第 1–8、9–21、22–33 页 | 两根棒的中点温度相同。移动探头，用第二个读数区分平衡与稳态导热。 |
| [第 2 周](http://127.0.0.1:8788/thermodynamics/index.html?mode=meeting&week=2&route=week) | 1.2、1.3、1.4 | 从固定点校准到定压、定容与等温响应，再比较布朗粒子的平均位移和均方位移。 |
| [第 3 周](http://127.0.0.1:8788/thermodynamics/index.html?mode=meeting&week=3&route=week) | 1.5 第 1–14、15–23 页，1.6 | 保留两个角分布的测压盒读数，第 13 周再用。改变吸引和排除体积两项，准备第 4 周的等温线汇报。 |

[课件 PDF](../outputs/thermodynamics-chapter-01-slides.pdf)收录 127 页。[课堂讲义](../outputs/thermodynamics-chapter-01-worksheets.pdf)共 9 张 A4，[推导讲义](../outputs/thermodynamics-chapter-01-derivations.pdf)共 30 张。

#### 第二章 · 分子动理学的平衡态理论

[按章学习](http://127.0.0.1:8788/?menu=thermodynamics&chapter=2)依次讲 §2.1 至 §2.7。按周讲课沿用 2024 年春季《热学》教学日历，先用能量均分估算热容，学习玻尔兹曼分布后补统计证明。[本章讲义](http://127.0.0.1:8788/thermodynamics/index.html?mode=worksheets&chapter=2)按周次排好 12 张 A4，保留原课节编号，也可直接使用[第二章讲义 PDF](../outputs/thermodynamics-chapter-02-worksheets.pdf)。每节内的时间分配和实验参数供备课参考。

| 周次与课节 | 课件页码 | 课堂操作 |
| --- | --- | --- |
| [第 4 周](http://127.0.0.1:8788/thermodynamics/index.html?mode=meeting&week=4&route=week#period-7) §2.7 | 1–19 | 一摩尔气体定容升温 10 K，扣除空容器热容的贡献。分别记录氦气和刚性双原子气体，点「保留这组量热数据到第 14 周」。 |
| [第 11 周](http://127.0.0.1:8788/thermodynamics/index.html?mode=meeting&week=11&route=week) §2.1、§2.2 | 1–20、1–22 | 第 7 节先做第三次汇报，比较自由膨胀和可逆等温膨胀。再用 64 张气箱快照看关联与涨落。高尔顿板由 64 颗改成 1024 颗，对照槽号标准差与频率标准误。接续棋盘与熵的讨论。 |
| [第 12 周](http://127.0.0.1:8788/thermodynamics/index.html?mode=meeting&week=12&route=week) §2.3 | 1–13、14–22、23–34 | [双盘实验](http://127.0.0.1:8788/slides.html?course=td-c02-s03&page=4&mode=full)先测 350、400、460 m/s。推导三种速率，再比较固定速率窗和随峰位缩放的速率窗。 |
| [第 13 周](http://127.0.0.1:8788/thermodynamics/index.html?mode=meeting&week=13&route=week) §2.4、§2.5 | 1–23、1–13、14–24 | 在同一批速度点上切换薄片与球壳。调出第 3 周的测压盒读数，对照小孔射束与体内气体的速率分布。 |
| [第 14 周](http://127.0.0.1:8788/thermodynamics/index.html?mode=meeting&week=14&route=week) §2.6，回看 §2.7 | 1–12、13–21、22–29，回看 20–25 | 气柱测三个高度，转筒比较半径与半径平方。调出量热记录，[从统计权重推导均分](http://127.0.0.1:8788/slides.html?course=td-c02-s07&page=20&route=week)，再做射束汇报。 |

[第二章 3D 实验](http://127.0.0.1:8788/labs/index.html?menu=thermodynamics&chapter=2)包括 7 套装置、9 项操作。每套实验都可以调参、记录和比较。[45 项逐步推导](http://127.0.0.1:8788/thermodynamics/index.html?mode=worksheets&chapter=2&view=derivations)共 180 步，可用[推导讲义](../outputs/thermodynamics-chapter-02-derivations.pdf)和[课件 PDF](../outputs/thermodynamics-chapter-02-slides.pdf)离线备课。各讲只在开头自动提问一次。课中可点公式或在「本课答疑」提问，答案附对应推导链接。更换浏览器或本机端口会切换到独立的学习记录。

#### 第三章 · 非平衡态与输运

[第三章目录](http://127.0.0.1:8788/?menu=thermodynamics&chapter=3)按原课件第 1–55 页展开。2024 年春季教学日历未给第三章排课。学完[第 13 周 §2.5 过面通量](http://127.0.0.1:8788/thermodynamics/index.html?mode=meeting&week=13&route=week#period-9)后可进入[分组自学](http://127.0.0.1:8788/thermodynamics/index.html?mode=study)。七个单元的核对进度与 45 节周课时分开记录，不计出勤和成绩。

| 自学组 | 推导与读图 | 放映时可直接操作的实验 |
| --- | --- | --- |
| [宏观输运](http://127.0.0.1:8788/thermodynamics/index.html?mode=study&group=1) | 从动量、粒子和能量守恒推到管流、扩散与热传导。比较稳态流、瞬态展宽和界面温度跳跃。 | [双板剪切](http://127.0.0.1:8788/slides.html?course=td-c03-s01&page=8&mode=full)、[漂移与扩散](http://127.0.0.1:8788/slides.html?course=td-c03-s02&page=23&mode=full)、[双层板导热](http://127.0.0.1:8788/slides.html?course=td-c03-s03&page=17&mode=full) |
| [碰撞与自由程](http://127.0.0.1:8788/thermodynamics/index.html?mode=study&group=2) | 由硬球运动求截面和碰撞率。用存活率反演平均自由程，检验截断观测的影响。 | [硬球碰撞](http://127.0.0.1:8788/slides.html?course=td-c03-s04&page=24&mode=full)、[分子束透过率](http://127.0.0.1:8788/slides.html?course=td-c03-s05&page=15&mode=full) |
| [输运系数与稀薄极限](http://127.0.0.1:8788/thermodynamics/index.html?mode=study&group=3) | 比较六方向估计和连续角度平均。推导扩散系数、黏度和热导率的密度标度，确定体相近似的适用范围。 | [跨层交换](http://127.0.0.1:8788/slides.html?course=td-c03-s06&page=24&mode=full)、[杜瓦瓶两种夹层](http://127.0.0.1:8788/slides.html?course=td-c03-s07&page=6&mode=full)、[同一装置从 10 Pa 测热漏](http://127.0.0.1:8788/slides.html?course=td-c03-s07&page=20&mode=full) |

- **推导细节**　[第 1 讲第 24 页](http://127.0.0.1:8788/slides.html?course=td-c03-s01&page=24&mode=full)点「思考」→「逐步推导」可逐行消去压强、确定球外流场。全章 22 处共 107 步，交互课堂、放映和离线文件使用相同的步骤。也可从分组自学的推导目录进入[课本展开页](http://127.0.0.1:8788/thermodynamics/index.html?mode=read&id=td-c03-s01&page=24#proof-24)一次看完整个计算。
- **推导讲义**　从[全章推导](http://127.0.0.1:8788/thermodynamics/index.html?mode=worksheets&chapter=3&view=derivations)选择整章或单讲。也可以从课本「逐步推导」下方的「打印推导」直接跳到当前计算。每张 A4 含物理条件、演算过程、结论和独立核对，页末留有复算区。[全章 PDF 共 22 页](../outputs/thermodynamics-chapter-03-derivations.pdf)。
- **实验记录**　从自学讲义进入[实验台](http://127.0.0.1:8788/labs/index.html?menu=thermodynamics&chapter=3)。调参并记录两次，选「保存这两次读数到第三章自学」。返回后可将读数写入笔记，导出本组笔记或打印含对照表的讲义。保存新的对照会更新该实验留存的两次读数，已经写入笔记的内容保留。
- **备课**　[空白讲义](http://127.0.0.1:8788/thermodynamics/index.html?mode=worksheets&chapter=3)每讲一页，也可用[七页 A4 PDF](../outputs/thermodynamics-chapter-03-worksheets.pdf)。教师手册末尾按组列出预测、参考读数、每讲两道板演和独立练习解答。原课件第 37 页的异种碰撞截面按两球半径和计算。已经用平均相对速率计算频率时不再乘根号二。核对依据见手册自学指导。
- **教学模型**　扩散实验同组轨迹复用相同的随机增量，换组再作独立比较。输运系数实验在 Kn 达到 0.1 时停止体相估算。杜瓦瓶仅在 Kn 不小于 10 时采用给定的低压标定。各项数值来自模型与模拟抽样。

#### 第四章 · 热力学第一定律

[第四章目录](http://127.0.0.1:8788/?menu=thermodynamics&chapter=4)的 8 讲对应原课件第 1–61 页。按章可连续阅读，按周使用下列 11 节课的建议安排。每节 45 分钟含讲解、板演、实验与核对。第 4 周第 7 节保留 §2.7 能量均分定理。

| 周次 | 授课范围 | 课堂操作 |
| --- | --- | --- |
| [第 4 周 3/20](http://127.0.0.1:8788/thermodynamics/index.html?mode=meeting&week=4&route=week#period-8) | 第 8、9 节 §4.1，第 9 节含第一次小组汇报 | [分级卸载](http://127.0.0.1:8788/slides.html?course=td-c04-s01&page=15&mode=full)时把阶跃数从 1 增至 10。再测往返摩擦回线，区分有限压差损失与干摩擦损失。 |
| [第 5 周 3/27](http://127.0.0.1:8788/thermodynamics/index.html?mode=meeting&week=5&route=week) | 第 7、8 节 §4.2，第 9 节 §4.3 | 沿[两条折线](http://127.0.0.1:8788/slides.html?course=td-c04-s02&page=22&mode=full)走完一圈。定压加热时让电功逐步替代热量，比较吸热量与焓变。 |
| [第 6 周 4/3](http://127.0.0.1:8788/thermodynamics/index.html?mode=meeting&week=6&route=week) | 第 7、8、9 节分别讲 §4.4、§4.5、§4.6 | 先在双室实验判断守恒量，再用双缸比较五种过程。进入[直线膨胀](http://127.0.0.1:8788/?course=td-c04-s06&derive=14)先预测最高温与吸热结束是否同时发生。选 h 为起点，移到 e，核对吸热 25 J、外界功 −43.75 J、内能减少 18.75 J。 |
| [第 7 周 4/10](http://127.0.0.1:8788/thermodynamics/index.html?mode=meeting&week=7&route=week) | 第 7、8 节 §4.7，第 9 节 §4.8 | 用矩形循环分清总吸热和净功。用[卡诺飞轮](http://127.0.0.1:8788/slides.html?course=td-c04-s07&page=21&mode=full)验证等温体积比、效率和逆循环输入功。再沿等焓线检查降压过程中的温度极小值。 |

- **板书推导**　[全章 34 项推导](http://127.0.0.1:8788/thermodynamics/index.html?mode=worksheets&chapter=4&view=derivations)共 136 步。点击「思考」中的「逐步推导」可从条件逐行演算到独立验算。第 6 周综合课保留原 18 页页码，追加的 12 页逐一展开带截距直线、指数路径与热量变号的计算。§4.3 的反应焓、§4.5 的声速等应用和 §4.7 的奥托与狄塞尔循环供选读，周课时分开计算。
- **实验记录**　[8 套装置](http://127.0.0.1:8788/labs/index.html?menu=thermodynamics&chapter=4)共 16 项操作。也可从各周课堂讲义按页进入。点两次「记录读数与画面」后，选「保存这两次读数到第四章讲义」，返回对应课节选「抄录已存对照」。同一装置的不同实验分别留存最近选定的两条读数。截图只在本次会话可用。数据来自教学模型。
- **备课与离线**　[课件 PDF](../outputs/thermodynamics-chapter-04-slides.pdf)按 8 讲设置书签，收录实验静态画面。[实验记录](../outputs/thermodynamics-chapter-04-worksheets.pdf)共 11 张 A4，[逐步推导](../outputs/thermodynamics-chapter-04-derivations.pdf)共 34 张 A4。另备[第 6 周有声示范](../outputs/thermodynamics-week06.html)和[该讲课件 PDF](../outputs/thermodynamics-week06.pdf)。课堂实验用下方全课离线放映或本机站点。

#### 第五章 · 热力学第二定律

[第五章目录](http://127.0.0.1:8788/?menu=thermodynamics&chapter=5)按原课件第 1–50 页分为 6 讲。按周授课时，前 5 讲在第 8、9 周完成。第 10 周五一放假。第 11 周先做第三次汇报，再讲 §2.1、§2.2，第 9 节回到本章讨论统计解释。下表把这些内容分配到 7 节课，每节 45 分钟。

| 周次 | 授课范围 | 课堂操作 |
| --- | --- | --- |
| [第 8 周 4/17](http://127.0.0.1:8788/thermodynamics/index.html?mode=meeting&week=8&route=week) | 第 7 节 §5.1，第 8 节 §5.2 第 1–22 页，第 9 节第 23–29 页含 12 分钟小组汇报 | [联动两台机器](http://127.0.0.1:8788/slides.html?course=td-c05-s01&page=17&mode=full)分别抵消轴功和冷源热量。用 [600 K 与 300 K 的两台热机](http://127.0.0.1:8788/slides.html?course=td-c05-s02&page=7&mode=full)检验效率上限，再用串联热机确定中间温标。 |
| [第 9 周 4/24](http://127.0.0.1:8788/thermodynamics/index.html?mode=meeting&week=9&route=week) | 第 7、8、9 节分别讲 §5.3、§5.4、§5.5 | 在[温熵图和压强体积图](http://127.0.0.1:8788/slides.html?course=td-c05-s03&page=25&mode=full)之间切换，保持活塞状态不变。用自由膨胀、两块金属和电阻分别计算系统与环境熵变，再比较制动损失和三热库循环。课末留下四枚棋子的两项猜想。 |
| [第 11 周 5/8](http://127.0.0.1:8788/thermodynamics/index.html?mode=meeting&week=11&route=week#period-9) | 第 9 节 §5.6 概率应用与熵的统计解释 | 调出第 9 周的猜想，用[四枚编号棋子](http://127.0.0.1:8788/slides.html?course=td-c05-s06&page=5&mode=full)比较枚举和抽样。再把十六枚相同棋子放入 19 × 19 个交点，分别数内区空位与外区落点，推导玻尔兹曼关系。 |

- **第二次汇报**　[两室热泵](http://127.0.0.1:8788/slides.html?course=td-c05-s02&page=29&mode=full)在 270 K 与 300 K 之间向暖房供热 3 kW。先用 0.6 kW 的电表读数求两种性能系数，再求可逆下限。上一页用 6 kW 的供暖需求单独示范计算。第 30 页的辐射能密度推导供选读。
- **板书与实验**　[36 项逐步推导](http://127.0.0.1:8788/thermodynamics/index.html?mode=worksheets&chapter=5&view=derivations)共 144 步，每项含条件、结论和验算。[6 套实验装置](http://127.0.0.1:8788/labs/index.html?menu=thermodynamics&chapter=5)共 14 项操作。记录两次后选「保存这两次读数到第五章讲义」。在课本末尾可按实验查看，在周讲义中选「抄录已存对照」即可加入笔记。猜想与读数保存在当前浏览器，实验采用教学模型。
- **同端点的熵变**　§5.3–5.6 共用[路径与边界对照表](http://127.0.0.1:8788/thermodynamics/index.html?mode=activity&id=td-c05-s04&page=3&from=page)。取 300 K，体积加倍。圈住气体、环境或整体，看三条路径中的熵传递和熵产生。选择「全部制动」后比较负载得功和气体吸热。
- **备课材料**　[全章课件 PDF](../outputs/thermodynamics-chapter-05-slides.pdf)含分讲书签和实验静态画面。[课堂讲义](../outputs/thermodynamics-chapter-05-worksheets.pdf)共 7 张 A4，[逐步推导](../outputs/thermodynamics-chapter-05-derivations.pdf)共 36 张 A4。

#### 第六章 · 物态及其相变

[第六章目录](http://127.0.0.1:8788/?menu=thermodynamics&chapter=6)按原课件第 1–26 页编为 5 讲、172 页。按周上课共 6 节，每节 45 分钟。第 15 周用两节课讲液体表面现象。第 16 周在相图之后留出第五次小组汇报。每讲开头只自动停一次，推导、答疑和自测可按需展开。

| 日历与节次 | 课堂页码 | 实验与板演 |
| --- | --- | --- |
| [6 月 5 日第 7 节](http://127.0.0.1:8788/thermodynamics/index.html?mode=meeting&week=15&route=week#period-7) | 6.1 从有序性看物态，1–31 页 | [逐层找近邻](http://127.0.0.1:8788/slides.html?course=td-c06-s01&page=13&mode=full)，区分长程有序和短程有序。按 0.1 s 单步推进留存时钟，由换位等待时间推到扩散。 |
| [6 月 5 日第 8 节](http://127.0.0.1:8788/thermodynamics/index.html?mode=meeting&week=15&route=week#period-8) | 6.2 液体表面，1–21 页 | [拉开双面薄膜](http://127.0.0.1:8788/slides.html?course=td-c06-s02&page=9&mode=full)，用力与位移核对自由能。分别用虚功和半球受力求压差，再推广到两个主曲率。 |
| [6 月 5 日第 9 节](http://127.0.0.1:8788/thermodynamics/index.html?mode=meeting&week=15&route=week#period-9) | 6.2 第 22–40 页 | 从接触角推到毛细高度。用[两端开口水柱](http://127.0.0.1:8788/slides.html?course=td-c06-s02&page=38&mode=full)比较 2 cm、4 cm 和下端为平面时的表压。 |
| [6 月 12 日第 7 节](http://127.0.0.1:8788/thermodynamics/index.html?mode=meeting&week=16&route=week#period-7) | 6.3 气液平衡与成核，1–32 页 | [交换两块板的温度](http://127.0.0.1:8788/slides.html?course=td-c06-s03&page=10&mode=full)，讨论露点读数的不确定度。从开尔文方程与成核功两条路径求临界半径，测汽泡长大的条件。 |
| [6 月 12 日第 8 节](http://127.0.0.1:8788/thermodynamics/index.html?mode=meeting&week=16&route=week#period-8) | 6.4 共存平台和临界点，1–29 页 | 在气缸中比较摩尔分数和体积分数。[调等面积线](http://127.0.0.1:8788/slides.html?course=td-c06-s04&page=25&mode=full)，回访第 3 周的均匀曲线，再跟踪平台端点的合并。 |
| [6 月 12 日第 9 节](http://127.0.0.1:8788/thermodynamics/index.html?mode=meeting&week=16&route=week#period-9) | 6.5 相变分类与相图，1–21 页，含 12 分钟汇报 | 将共存平台投到压强温度图。从[微小卡诺循环](http://127.0.0.1:8788/slides.html?course=td-c06-s05&page=19&mode=full)推克拉珀龙方程，判断冰的熔点随压强变化的方向。 |

- **第五次小组汇报**　[回南天的水从哪里来](http://127.0.0.1:8788/slides.html?course=td-c06-s05&page=21&mode=full)用露点 19 ℃ 和板温 17 ℃、21 ℃ 作示例。每段 4 分钟，依次展示温差与误差范围、交换温度的对照、观察到的水膜及其他水源的排查。从[第 16 周第 9 节的双板凝露对照](http://127.0.0.1:8788/thermodynamics/index.html?mode=meeting&week=16&route=week#dew-report)进入，可把第 7 节保存的两次板温、露点和温差抄入笔记，按示例的 0.8 K 误差上界检查判断。实测和模拟分别标明。
- **课后延伸**　[6.4 第 30–36 页](http://127.0.0.1:8788/?course=td-c06-s04&derive=30)给出临界常数、约化方程与临界系数的代数推导。[6.5 第 22–33 页](http://127.0.0.1:8788/?course=td-c06-s05&derive=22)由摩尔吉布斯自由能复证相界斜率，再用饱和压、沸点和熔点数据检验近似。按周播放会在延伸内容前暂停，按章可连续学习。
- **实验与讲义**　[5 套仪器](http://127.0.0.1:8788/labs/index.html?menu=thermodynamics&chapter=6)共 15 项操作。记录两次后选「保存这两次读数到第六章讲义」，回到周讲义抄录。导学和课本也可查看对照。选择[逐步推导](http://127.0.0.1:8788/thermodynamics/index.html?mode=worksheets&chapter=6&view=derivations)，可逐项查看条件、四步推理、结论和验算。
- **备课材料**　[172 页课件](../outputs/thermodynamics-chapter-06-slides.pdf)含分讲书签与实验静态画面。[课堂讲义](../outputs/thermodynamics-chapter-06-worksheets.pdf)每节一张，共 6 页。[推导讲义](../outputs/thermodynamics-chapter-06-derivations.pdf)每题一张，共 40 页。

#### 离线材料

- [全课离线放映](../outputs/thermodynamics-slides.html)可直接双击，也可以从「学习计划」下载。单个 HTML 含分步放映、批注、按知识点搜索、按周跳转、交互图和 39 套 3D 装置，无需服务器。手动放映不含讲解音轨，完整有声课堂请使用本机站点。
- [全课课件 PDF](../outputs/thermodynamics-slides.pdf)按章、讲、推导和实验设置书签，实验页保留静态画面。[全课推导讲义 PDF](../outputs/thermodynamics-derivations.pdf)共 207 页，每页一项推导。[第 6 周有声单讲](../outputs/thermodynamics-week06.html)可以离线单独演示直线膨胀。
- [学生讲义 PDF](../outputs/thermodynamics-worksheets.pdf)每节一张 A4，共 45 页。按周进入可打印带个人笔记的版本。[教师手册 HTML](../outputs/thermodynamics-teaching-handbook.html)和[教师手册 PDF](../outputs/thermodynamics-teaching-handbook.pdf)含板书步骤、讨论提示和参考答案，仅供备课，留在网站目录外。HTML 手册的课堂链接使用本机 8788 端口。

<a id="热力学本地制作"></a>

### 热学本地制作

按[热学课程建设方案](../docs/thermodynamics-course-plan.md)、[网页课件制作流程](../README.md#做一门新课的完整流程)、[3D 实验制作交接](../docs/3d-experiment-production.md)与[课程质量工程](../docs/课程质量工程.md)制作。原课件、日历、教材扫描件不随网站分发。现有网页与音轨可直接构建。以下命令在 `interactive-lecture/` 执行。

1. 修改 [六章源稿](../lecture_factory/courses_web/td-course/) 中的讲稿、推导、选择题和读图函数。源课件范围与周序由 `scripts/thermodynamics-source.mjs` 校验。插图入口为 `scripts/thermodynamics-figures.mjs`。第三至六章分别使用 `scripts/thermodynamics-transport-figures.mjs`、`scripts/thermodynamics-first-law-figures.mjs`、`scripts/thermodynamics-second-law-figures.mjs` 和 `scripts/thermodynamics-phase-figures.mjs`。第 6 周综合课的板图由 `public/thermodynamics/td-c04-s06/graphs.js` 生成。可展开的推导步骤见源稿中的 `derivations.mjs`。第三章分组与实验任务见 `public/thermodynamics/transport-study.js`。源稿每页的第五项可选，用于在固定高度的结论栏显示简短表述，完整结论仍用于课本与语音。
2. 改动讲稿后，在安装了 Yue (Premium) 的 macOS 和带 imageio_ffmpeg 的 Python 环境执行 `../.venv/bin/python scripts/narrate-thermodynamics.py`。可在末尾加章节号，只生成所选章。逐句录音和计时缓存位于 `../work/thermodynamics-preview/`。
3. 第 6 周综合课沿用 `public/thermodynamics/td-c04-s06/` 的独立源稿。只有修改该课时才需执行 `../.venv/bin/python scripts/build-thermodynamics-audio.py` 和 `node scripts/build-thermodynamics-lesson.mjs`。
4. 运行 `npm run build:thermodynamics` 同步两种放映、课本、题卡、实验模型和目录，生成本机网站、全课离线放映与教师手册 HTML。有原日历与课件时，用 `python3 scripts/check-thermodynamics-sources.py` 核对周次、主题、汇报和课件页码。再执行 `node --test scripts/*.test.mjs server/*.test.mjs`。单讲格式检查示例为 `python3 ../lecture_factory/validate_weblec.py td-c01-s01`。
5. 独立更新放映文件可执行 `node scripts/export-thermodynamics-slides.mjs --install`，该命令把放映文件写入 `outputs/` 并向已有本地构建加入下载入口。普通 `npm run build` 不生成此下载入口。`node scripts/export-thermodynamics-demo.mjs` 单独导出[第 6 周有声单讲](../outputs/thermodynamics-week06.html)。
6. 可用浏览器将[按周讲义](http://127.0.0.1:8788/thermodynamics/index.html?mode=worksheets)、[第一章推导](http://127.0.0.1:8788/thermodynamics/index.html?mode=worksheets&chapter=1&view=derivations)、[第二章推导](http://127.0.0.1:8788/thermodynamics/index.html?mode=worksheets&chapter=2&view=derivations)、[第三章实验记录](http://127.0.0.1:8788/thermodynamics/index.html?mode=worksheets&chapter=3)、[第三章推导](http://127.0.0.1:8788/thermodynamics/index.html?mode=worksheets&chapter=3&view=derivations)、[第四章实验记录](http://127.0.0.1:8788/thermodynamics/index.html?mode=worksheets&chapter=4)、[第四章推导](http://127.0.0.1:8788/thermodynamics/index.html?mode=worksheets&chapter=4&view=derivations)、[第五章课堂讲义](http://127.0.0.1:8788/thermodynamics/index.html?mode=worksheets&chapter=5)、[第五章推导](http://127.0.0.1:8788/thermodynamics/index.html?mode=worksheets&chapter=5&view=derivations)、[第六章课堂讲义](http://127.0.0.1:8788/thermodynamics/index.html?mode=worksheets&chapter=6)、[第六章推导](http://127.0.0.1:8788/thermodynamics/index.html?mode=worksheets&chapter=6&view=derivations)及教师手册 HTML 分别打印为 PDF。选用 A4、原尺寸、开启背景图形、关闭页眉页脚，复核各节分页。`lecture_factory/courses_web/td-course/` 内的 `meetings.mjs`、`boards.mjs`、`review.mjs` 和 `tutorial.mjs` 分别维护周课堂活动、板书例题、错因反馈与补充答疑。装置对应关系及实验页码在 `public/labs/lab-experiments.js` 登记。

试讲前可启动本机课堂并执行 `npm run check:thermodynamics`。此命令需要 Playwright 的 Chromium，可用 `CHROMIUM_PATH` 指向已有可执行文件。它在独立浏览器环境检查各周入口、五次汇报和实验往返、分节停顿与第 14 周的均分证明、音轨与放映步进同步、手机实验区、六章的错题定位、棋盘猜想的跨周回访、第三章独立进度与笔记导出、推导步骤和讲义分页、放映中的仪器、离线操作、跨周读数及无 WebGL 时的读图实验。若更换端口，请为服务及检查命令指定相同的 `THERMODYNAMICS_PORT`。

要加入新系列，在 `src/lib/teaching-series.ts` 登记系列名称、简介和课程清单。总首页、导航和系列目录从同一处读取数据。要让后台也能按新增课节布置作业，在 `server/lessons.mjs` 接入对应的班级作业单。

## 文件归属

“课本内容”和“公式速查”共用 `public/learn/data/chapters/` 中的章节源文件。修订正文、图注或例题后，在本目录执行 `node scripts/build-textbook.mjs`，更新阅读页、章节索引和课堂入口映射。章节与课堂的节号有差异时，在该脚本中按课堂 ID 指定实际对应的小节。

各节物理修订、例题复算和网页核查见[课本逐节校订记录](../docs/textbook-review.md)。

“知识图谱”从 `public/learn/data/knowledge/` 读取概念及其关系。每个概念的 `ch` 和 `sec` 指向阅读小节，`match` 引用该节定义或推导中的一小段原文，用于定位正文。更新图谱或重新生成阅读页后，可在本目录运行 `node scripts/check-knowledge-map.mjs`，检查小节覆盖、关系有效性和正文定位。

部分课本配图由 [TikZ 和 PGFPlots 的 LaTeX 源码](../docs/textbook-figures/README.md)生成。编辑源码后，在本目录运行 `node scripts/build-textbook-figures.mjs`，即可重新导出网页使用的 SVG。

| 路径 | 用途与保留要求 |
| --- | --- |
| `src/` | 正式应用代码，共用播放器及目录页面。 |
| `public/` | 应用构建输入，含正式课件数据、媒体和讲师素材；与单课创作源码的职责不同。 |
| `server/` | 班级教学服务、教师题库、章节讨论及服务端测试。 |
| `dist/` | 本地部署产品，退出 Git，通过 Release ZIP 分发。 |
| `slides-export/` | 本地静态导出，退出 Git，可随发布包分发；专题 HTTP 版本依赖同源课件媒体。 |
| `dist-slides/` | 静态导出的中间构建目录，由 `.gitignore` 排除。 |
| `scripts/` | 启动器复制与检查等应用工具。 |
| `../lecture_factory/` | 课程创作源码、素材及制作工具。 |
| `../work/` | 本机候选、授权记录、缓存、历史证据与临时构建，默认不随 Git 同步。 |

默认构建配置仍使用 `emptyOutDir: false`，原有本地文件可恢复；发布 ZIP 只选取检查过的运行依赖，不整目录携带旧 chunks 和闲置媒体。默认只含课堂部署版与共享教师放映页；独立 HTML 导出必须用 `--include-export <文件路径>` 明确指定。旧审阅书签映射到正式课程。special 的候选晋级和中央发布须按专题规范执行，当前仓库存储规则见[仓库资源与发布包](../docs/repository-storage.md)。

在仓库根目录运行 `python -B interactive-lecture/scripts/package-release.py --build`，可在 `work/releases/` 中构建和打包，不覆盖当前 `dist/`，不自动上传。正式模式同时检查 Git 源码输入；开发候选需显式添加 `--no-git-check`，ZIP 会标记为 development。

## 分析力学 demo

《第二章 拉格朗日方程》：33 页主课，3 次暂停活动；实测音轨 42:17.6，加 8 分钟活动，标准流程约 50:17.6。

- 在线交互课堂：[直接打开](http://8.134.180.157:8080/?course=analytical-mechanics)。
- 在线教师放映：[网页版幻灯片](http://8.134.180.157:8080/slides.html?course=analytical-mechanics)，供手动放映，不带配音。
- 课程目录：`/?menu=analytical`。
- 有声课堂：`/?course=analytical-mechanics`。
- 教师放映：`/slides.html?course=analytical-mechanics`。
- 完整讲稿、安排、来源审查、物理核验与重建说明：[本课文档](../lecture_factory/courses_web/analytical-mechanics/README.md)。

运行与逐页呈现检查已经完成，完整人工听审、连续播放和教师试讲尚未完成。离线 HTML 的双击执行尚未验证。

## 本机开发

在本机安装符合 `package.json` 要求的 Node.js 后，在本目录执行：

```bash
npm ci
npm run dev
```

开发地址以终端实际输出为准。`node_modules/` 与项目根目录 `.venv/` 是本机依赖环境，不复制到其他电脑，也不提交 Git；Python 制作环境按根目录 README 安装。

部分 special 的重建仍依赖本机 `work/` 中的管线、有效配音授权及精确缓存。正式产物可直接运行，不表示所有课程已能在新克隆中完整重建；缺失输入时应停止并由中央补齐，不能上传整个临时目录或重复发送配音来替代交接。
