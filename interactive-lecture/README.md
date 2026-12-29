# 大学物理网页课堂

本目录是学生交互课堂与教师授课幻灯片共用的 React、TypeScript、Vite 应用。项目入口、环境准备和课程说明见[根目录 README](../README.md)；special 专题的制作、分工、交接与验收统一执行[专题课件制作规范](../lecture_factory/专题课件制作经验.md)。

新增或改造三维演示时，见 [3D 交互实验制作交接](../docs/3d-experiment-production.md)。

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

`/` 是「物含妙理」总主页。大学物理和分析力学各有独立目录，教学节段专题作为选讲入口。原有 `/?course=…` 课节链接和 `/#catalog` 书签仍可使用。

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
