# 大学物理课件制作工厂

## 新建或升级一讲

遵循 [项目指令](../AGENTS.md)、[逐讲执行计划](../docs/interactive-lecture-upgrade.md) 和 [验收标准](../docs/课程质量工程.md)。**5-3 是学生交互课堂和教师授课幻灯片的质量样板。** 参照新版 9-1 做出适合本讲的内容、声音和演示。已有课节保留原 ID、入口和可恢复版本。

### 先认清输入与成品

`gauss/`、`harmonic/` 和 `teaching/` 均指[课堂组件目录](../interactive-lecture/src/components/lecture)下的样板路径。`public/` 相对于 `interactive-lecture/`。两讲示范见[图文版制作方案](../docs/大学物理交互课堂制作方案.pdf)。

| 要解决的问题 | 在哪里找 |
| --- | --- |
| 旧课说了什么，哪些资料还可用 | `courses_web/<id>/author.py`、`slides.json` 的 `pages`、原始图片、讲稿及 `page*.times.json`。和网页实际读取的 `weblec.json` 的 `slides`、音轨、补充问答及已有勘误并排核对。 |
| 5-3 怎样逐步解释公式 | [gauss](../interactive-lecture/src/components/lecture/gauss) 中的 `Board.tsx`、`cards.txt`、`timeline.json`、`timing.ts` 与第 7 页专用 `scene.html`、`scene.js`。教师版在 [gauss/teaching](../interactive-lecture/src/components/lecture/gauss/teaching)。 |
| 9-1 怎样改写成另一讲 | [harmonic](../interactive-lecture/src/components/lecture/harmonic) 中的 `cards.txt`、`discussion.txt`、`art.tsx`、`scenes.tsx` 与 [正式音轨及数据](../interactive-lecture/public/weblec/shm/live)。`links.ts` 关联 [教师课件](../interactive-lecture/src/components/lecture/teaching/lessons/09-oscillations.board)。 |
| 已有课件如何接到网页 | [网页课堂维护](../interactive-lecture/README.md#大学物理课件接入) 包含播放器分流、默认版本、进度、检查入口和回退方法。 |

1. **建立内容对照。** 按概念列出出处、原推导、必要的图、课堂任务和已有更正。以 5-2 第 3 页为例，作者稿与旧播放稿对试探电荷极限的交代不同。按原理核实后再写新讲稿。教师课件、学生课堂和习题解析都应检查。已建课节不要重跑建课脚手架。
2. **先做一个关键片段。** 为原本最难解释的地方写一个学生能作出预测的问题。按段号写口语、屏显、可编辑公式、图的起止状态、操作和反馈。完成画面与一次真实操作后再铺开其余页。参考 5-3 如何从面元得到总通量，9-1 如何把照片、轨迹、曲线和相位连起来。
3. **保存能继续修改的源文件。** 讲稿、校音、分段标识、模型、图、测量预期、题目、反馈和教师步骤都要有可追溯来源。将可共用的控制和图元与学科内容分开。修改已有课时检查是否有独立的教师板书、学生 `live/` 覆盖层及运行时补充题。只改导出的 HTML、成品 JSON 或播放器缓存会在下次生成时丢失。
4. **录音后定时。** 使用任务指定且获准的声音。保留本人可用原声，合成部分注明来源。按段留出今后本人补录的位置。每条录音关联段号、规范写法、口语读法、采用的版本和时间范围。相同文字也要核对语境和声音参数。切勿复用错配缓存。校音提示只用于合成。成品正常速度听审，确定关键词处的动画和公式时刻。口播有改动时核对所有后续时间、题卡、字幕、页长和总时长。
5. **在候选位置验证再接入。** 旧脚本可能写入正式 `public/`，也可能按旧配置发起语音请求。先读脚本确认输入、输出与服务。在隔离副本制作，保存原成品。私有参考录音、模型、密钥和试录素材留在本机。新课需要可重复执行的制作入口，不能依赖某台机器的临时目录。

本机若保留 `work/lecture-upgrade/classroom/voice/`，可参考 `script_shm.py`、`render.py`、`check_voice.py` 和 `master_shm.py` 理解 9-1 的分段、试录、校音和装配。这些文件可能绑定 `shm` 或特定输入，不能直接拿来生成另一课。缺少它们时采用本讲可用的授权制作方式，未能听审则保留待核。

## 旧工具的适用范围

[专题制作规范](专题课件制作经验.md) 用于 special 系列。文末的 PPT 网页化方法说明维护原版时如何提取、排版、构建、诊断与导出。下两节保留早期视频制作记录，当时的“简谐运动”视频模板早于新版 9-1。现行课堂直接运行网页图形、公式和交互。

## 旧视频模板中的共用元素

| 要素 | 固化位置 |
| --- | --- |
| 白底黑字幻灯片、金黄/亮蓝点缀色、浅灰页眉、字号、要点排版 | `style.json` 的 `colors`/`layout` |
| 卡通讲师形象（可切换） | 角色目录 `assets/characters/<id>/pose_*.png`，显示名在 `assets/characters/characters.json`；视频用哪个角色由 `style.json` 的 `character` 或 `script.json` 的同名字段决定；网页端点击小人即可在角色间切换并记住选择。当前：「阿强」`aqiang`（参考图 `assets/character_ref_aqiang.png`）、「博士讲师」`professor`、「中山装先生」`zhongshan`（参考图 `assets/character_ref_zhongshan.png`）。六姿态统一 1200×1500 画布、人物同高 1320px：`pose_wave`（开场挥手）、`pose_point_up`（页首强调）、`pose_explain`（讲解）、`pose_laser`（激光笔平指）加方向变体 `pose_laser_up` / `pose_laser_down`（网页端按小人与光点的相对方位自动选用，配合水平镜像共覆盖 6 个指向；视频内小人固定右下角，只用平指）、`pose_think`（收尾思考）、`pose_emphasis`（强调）；加新角色时给参考图批量生成这八张姿态即可 |
| 讲师动作编排（与交互网页同一状态机） | 第一页前 6 秒挥手 → 每页开头 2.5 秒举手 → 12%~88% 激光逐条指点 → 最后 4 秒思考，其余讲解/强调每 8 秒交替 |
| 激光笔指点动画 | 小红点（36px）由 `build.py` 按要点位置自动计算，落在该行文字下方附近、固定不晃悠；网页端红点会在要点间平滑移动 |
| 重要知识点下划红线 | 仅 `script.json` 里标了 `"important": true` 的要点（每页最多 3 条，只标最核心的）：被激光指点时文字下方出现红线，持续 10 秒；视频完整版与网页端规则一致 |
| 交互层数据 | 构建时输出 `timeline.json`（每页起止时间 + 激光时间表）和 `lecture.json`（句级字幕时间轴 + 要点问答），并自动同步到 `../interactive-lecture/public/`（网页端已有 lecture.json 时不覆盖，避免丢掉手工补充的问答） |
| 配音（逐句 TTS + 句间停顿） | `gen_audio.py`：讲稿按句拆分逐句配音，句号后停 0.4s、？！后停 0.65s，并写出 `audio/vo<n>.json` 句级真实时间轴（字幕按它精确对齐语音）。音色按角色选择：`style.json` 的 `voices` 映射（阿强=活力青年男声，博士/中山装=沉稳中年男声，`voice_id` 为兜底）；改讲稿或换音色前保留旧候选、音轨与时间文件；仅复用文字/声音/参数签名及实际字节核对通过的逐句缓存，在本课暂存目录重建并核验后再替换，不按页id或文件存在跳过前检；确需删除按项目回收站规则处理 |
| 1920×1080 / 30fps / H.264+AAC | `style.json` + `build.py` |
| 片头规则（大标题 + 副标题 + 余弦曲线 + 英文名） | `build.py` 的 title 页逻辑 |

## 旧视频工厂的操作记录

1.  scaffold 建目录：

   ```
   python new_course.py 光的干涉
   ```

2. 编辑生成的 `courses/光的干涉/script.json`：
   - 每页 `heading` / `nav_title`（网页章节短名）/ `bullets`（3~4 条）/ `narration`（讲稿，80~150 字）
   - 要点可以写成 `{text, qa, hotspot, important}` 字典：`qa`/`hotspot` 决定网页上的可点击提问热点；`important` 决定激光指点时的下划红线（每页最多 3 条，只标最核心的）
   - 可选图示 `diagram`：`spring`、`cosine`、`energy`、`spring+pendulum`、`cosine+formula`（也可省略）
   - 可选 `character`：视频出镜角色（`aqiang` / `professor` / `zhongshan`），省略用 `style.json` 默认
3. 运行：

   ```
   python build.py "courses/光的干涉"
   ```

   旧方案步骤为生成幻灯片 → 逐句配音 → 合成视频。重建应先保留旧候选，在暂存目录核对当前文字/声音/参数签名、来源与实际音频字节后复用或重配，再核验新候选；不得删除旧页文件来迫使重配，也不能仅凭mp3存在判可复用。实际旧脚本的跳过/覆盖行为须单独审计，本说明不声称代码已实现上述前检。
4. 成品在课程目录下：完整版 `<filename>.mp4`（烧录小人，可单独分发）和净版 `<filename>_clean.mp4`（网页交互层用）；`timeline.json` / `lecture.json` 自动同步到网页端。

## 交互网页层（`../interactive-lecture/`，与视频同一套状态机）

以下行为已固化在网页端，所有集共用，不需要逐集配置：

| 行为 | 规则 |
| --- | --- |
| 字幕栏 | 右栏可滚动完整字幕 + 自动跟随当前句；点击字幕句可带着上下文提问 |
| 知识点热点 | 与幻灯片行首黄点重合的隐形热区，悬停显描边，点击自动提问「请讲解这个知识点」 |
| AI 助教 | 接入 DeepSeek（`/api/ask` 代理，key 在 `.env.local`）；答不上时给出「你是不是想问」候选 |
| 激光小光点 | 网页层按 `lecture.json` 坐标渲染，要点间平滑滑行，不晃悠 |
| 下划红线 | `important` 要点被指点时起 10 秒，每页最多 3 条 |
| 小人 | 16 姿态（9 基础 + 7 激光变体）：点击切换角色（记住选择）；按住可全网页拖动；激光指点时按方位/距离自动选变体（高举/斜上/平指/远指/侧身/俯身/画圈）并镜像；反问句摊手、页末思考/点头轮换、讲解/强调/板书 8 秒轮换；全屏切换时回到默认右下角 |
| 倍速 | 1/1.5/2/2.5 浮动条，初始视频上方正中，可拖动 |
| 全屏 | 自定义按钮（在小人脚下），对整个容器全屏，小人/光点/红线/倍速都保留 |
| 章节导航 | **默认收起**；点进度条右侧页码指示器（`8/9 振动特征`）展开/收起，跳页后自动收起；一行排列，超长省略号 |

### 网页组件包（`../interactive-lecture/src/`）

上述行为已按模块拆成可复用组件，做新页面时直接组装即可：

| 文件 | 内容 |
| --- | --- |
| `lib/lecture.ts` | 全部数据类型（Timeline/Lecture/Bullet/Sub…）、`VIDEO_W/H`、`RATES`、姿态清单、公式渲染与离线匹配工具函数 |
| `lib/qa.ts` | 答疑逻辑：`aiAnswer`（`/api/ask` 代理，失败自动退回）+ `offlineAnswer`（预设问答 → 讲解原文 → 候选问题） |
| `components/lecture/VideoStage.tsx` | 视频舞台：容器级全屏、热点热区、激光点、红线、倍速浮条、全屏按钮、小人的挂载点 |
| `components/lecture/Teacher.tsx` | 卡通讲师：姿态图切换、点击换角色、全网页拖动（6px 阈值区分点击/拖动）、激光朝向自适应 |
| `components/lecture/RatePill.tsx` | 倍速浮动条 |
| `components/lecture/ChapterNav.tsx` | 章节导航 |
| `components/lecture/HotspotList.tsx` | 「本页关键知识点」列表面板 |
| `components/lecture/SubtitlePanel.tsx` | 字幕滚动列表（自动跟随当前句） |
| `components/lecture/TutorPanel.tsx` | AI 助教聊天区（上下文标签、候选问题、输入框） |
| `components/lecture/Sidebar.tsx` | 右栏容器：宽度/字幕高度拖拽、整体收起展开 |
| `pages/Home.tsx` | 组合根：拉取数据、时间轴状态机（姿态/激光/红线）、提问上下文与对话状态 |

## 建议约定

- 每集 5~7 页，总时长 3~4 分钟，节奏与第一集一致
- 讲稿口吻统一：第二人称、口语化、每页一个核心概念
- 新图示优先在 `build.py` 的 `DIAGRAMS` 里加可复用函数，而不是一次性画法
- 公式一律用 matplotlib 数学语法 `$...$`，避免特殊 Unicode 字符缺字形

## 网页版课件（PPT 直接转网页，`courses_web/`）

这一节记录旧版常规课的 HTML、SVG 和 KaTeX 生成方式。PPT 版式与点击动画可用来校对原始材料，当前课程按开头的教学标准重写。

### 建立原版课件骨架

1. 脚手架建目录（含示例页与全部创作约定注释）：

   ```
   python new_webcourse.py 光的干涉
   ```

2. **模拟分流（分析 PPT 时判断，一次性适配）**：若 PPT 出现「点击进入线上平台」
   类链接、模拟界面截图、或嵌入的演示视频（`ppt_media` 里的 .mov/.mp4）——说明本课
   有可嵌入的网页模拟，先向老师索取模拟原始 HTML 文件，然后按下面「嵌入交互模拟
   （html 元素 + msgs 指令）」一节完成三件适配：本地化（vendor/ 零 CDN）→ 按页做
   精简档（`?embed=1` / `?embed=chart`，一个模拟可服务多页）→ 需要讲稿遥控时加
   postMessage 演示接口。没有模拟线索的课跳过本步。

3. 编辑 `courses_web/光的干涉/author.py`：对照 PPT 逐页写 `elements`（辅助函数
   `text/tex/box/diagram/img/table/html/R` 来自共享库 `web_author.py`）与讲稿。
   有模拟的页用 `html()` 嵌入替代截图，讲稿按「揭示背景 → 演示步触发（msgs 锚步）
   → 描述现象 → 引导动手」的节奏写。
4. 生成 + 构建：

   以下命令说明常规构建接口。专题必须按[专题阶段流程](专题课件制作经验.md)先冻结内容、核对授权/缓存，并确认私有暂存输出与真实发送范围检查；默认写入正式public的命令不能代替中央晋级。具体脚本是否已支持这些约束须检查代码与证据，不能从文档推断。

   ```
   python courses_web/光的干涉/author.py
   python build_web.py courses_web/光的干涉
   ```

5. **体检（必须过，别等用户发现）**：

   ```
   python lecture_factory/inspect_course.py 光的干涉      # 静态，秒级，离线
   bash  lecture_factory/check_course.sh 光的干涉          # 再加 DOM 实测（需 npm run dev）
   ```

   判据与常见返工见后文「完工前的体检（通病判据）」。

### 各环节位置

| 环节 | 位置 |
| --- | --- |
| 创作共享库（元素辅助函数、配色常量、创作约定） | `web_author.py`（课程 author.py 顶部 `from web_author import *`） |
| 页面规格 + 讲稿 | `courses_web/shm/author.py`：16 页，每页 `elements`（1920×1080 设计坐标，元素带 `step` 步序对应 PPT 点击动画）+ `narration`（讲稿，用 `[[n]]` 标记第 n 步揭示时机） |
| 构建 | `build_web.py courses_web/shm`：逐句 TTS与缓存（`audio/page<n>.mp3` + `page<n>.times.json`）：改稿前保留旧候选和签名，在本课暂存输出重建，逐句文字/声音/参数、来源及实际MP3字节匹配后才复用；不得按旧句下标复用或自动清理缓存。此处是操作要求，暂存/前检/无删除是否由实际代码支持须另有diff与验证。其现有默认输出为合并 `audio.mp3` + 输出 `weblec.json`（含 `stepTimes` 步进时刻表）到 `../interactive-lecture/public/weblec/<课名>/`（课名=课程目录名）；末尾自动跑 `validate_weblec.py` 规范校验，有 ERROR 非零退出 |
| 校验 | `validate_weblec.py <课名>`：结构/步进时刻/红线规则/热点问答/激光/字幕/媒体 0-token 校验（独立可用，构建时已自动挂接） |
| 多课并存 | 课件按 `public/weblec/<课名>/` 分目录；URL 带 `?course=<课名>` 加载对应课程（`/?course=shm` 交互课堂、`/slides.html?course=shm` 静态页）；根路径无参数显示课程列表，清单在 `public/weblec/courses.json`（第九章，新课手动加一行）。专题系列（sp1…）与第九章分开，清单单列在 `public/weblec/courses_special.json`，目录入口 `/?menu=special`（第九章菜单头部有「专题系列 →」链接；总目录的入口安排后续再定） |
| 舞台引擎 | `src/components/lecture/SlideStage.tsx`：音频时钟驱动步进揭示、激光点、红线、热点；授课键盘控制（空格播放/暂停、←→ 暂停时按步进翻/播放时按页跳、B 黑屏、F 全屏，兼容翻页笔） |
| 图示库 | `src/components/lecture/diagrams.tsx`：SVG 图示；`spring_anim` 等动画由主时钟 `t` 推导相位（4.5s 一个周期），隐藏标签页/倍速/拖进度都不乱 |
| 视觉基准 | 各课源 PPT 与分析产物（逐页导出图、`ppt_structure.json` 动画步序、`ppt_geometry.json` 形状几何）已归档至 `待处理/ppt9x源文件与分析/`，需要时翻归档 |

### 原版元素的视觉与交互规则

| 标准 | 规则 |
| --- | --- |
| 步进标记位置 | `[[n]]` 放在关键词**紧前面**（不是句首）；引擎按句内字符比例插值时刻，激光/红线在知识点正好被念到时出现 |
| 讲稿断句 | 不同步的标记拆到不同句，避免同句多标记共享时刻 |
| 激光点 | 知识点元素底边往下 12px（正下方紧邻，文字/公式/图片同一规则） |
| 下划红线 | `important` 元素被指点时起 10 秒，每页最多 3 条 |
| 时间轴效果 | **一律纯派生**：由当前播放时刻直接算出（红线 = 激光时刻起 10 秒窗口、动画相位 = 主时钟推导），禁止状态累积——否则拖进度条/回跳/重放必出残留错乱 |
| 矢量符号 | 用 diagrams.tsx 的 `Vec` 组件（字母+手绘箭头）；禁止 `⃗` 组合字符（缺字体显方框） |
| 曲线图 | 曲线必须关于横轴对称，A/−A 虚线贴波峰波谷，周期标注落在一个周期正下方 |
| 图片元素 | `img` 元素充满 w×h 框（objectFit contain），w/h 直接按显示大小给；白底图片先转透明（参考 clock.gif 处理：近白像素 alpha=0） |
| 页脚/页码 | z-index 20 + 白底圆角衬，任何内容遮不住 |
| 文字颜色 | 舞台容器默认 `#111`，表格等不设色的元素不会继承深色页面的浅色字 |
| logo | `public/weblec/<课名>/logo.png`（格物图标，左上角 270×116 × `logoScale`，doc 里可选设置、默认 1，现有课 0.67~0.72）；**共享资产**：成品 `lecture_factory/assets/logo_gewu.png`（563×348 透明底），母版 `assets/logo_gewu_master.png`，`new_webcourse.py` 建课时自动复制就位 |
| 章节导航 | **默认收起**，保持播放区干净；页码指示器是可点按钮（点它展开/收起章节条，跳页后自动收起）。改动注意：质检器 `pageShown` 靠它核对翻页，文本格式 `id/总数 标题` 不能变 |
| 正文字号 | 正文 run **≥ 24**（1920 坐标≈1080p 的 13.5px）；标题 46~52，辅助说明 25~28。老课常见的 42~44 在左文右图版式下必折行 |
| 左文右图版式 | 右图从 x=1080 起时，左栏正文**可用宽只有 870**（1080−40−170）。写正文前先算：一句话的字数 × 字号 ≤ 可用宽，否则改成两句 |
| 图 viewBox | 四周至少留 8~10px 余量；矢量标签（v、B、F）常画在箭头尖端外，viewBox 贴边就会被裁成一截 |
| 元素底边 | 一律 ≤ **1015**（页脚文字顶边）。图标/公式块超一点点也会压住页脚，DOM 实测的阈值是 1019 |

讲稿断句约定：同一句里的多个 `[[n]]` 标记会共享同一个配音时刻导致步进重合，
要把不同步骤拆到不同句子里。`weblec.json` 与 `lecture.json` 结构同形
（slides/subtitles/bullets），右栏、助教、小人等组件零改动复用。

### 原版课件体检与常见缺陷

一套判据、两个工具、一条命令。判据来自逐节返工时反复踩到的坑，不是凭空设的阈值。

```
python lecture_factory/inspect_course.py <课|all> [--verbose]   # 静态，离线，秒级
bash  lecture_factory/check_course.sh <课>                       # 静态 + DOM 实测（需 npm run dev）
```

`check_course.sh` 里静态部分非零即挡，DOM 部分逐页停在最后一步实测真实墨迹。

| 判据 | 阈值 | 典型成因 | 修法 |
| --- | --- | --- | --- |
| 内容溢出（压字） | 墨迹高度 > 容器 12%+6px | 字号偏大而文本框偏窄，折行后行高固定、元素绝对定位，第二三行压住下一个元素 | 先按 `work/fix_overflow.py <课> --apply` 等比降字号；仍不够再拆句 |
| 墨迹越界 | 右 >1910 / 左 <150 / 底 >1019 | 图宽越出版心（常见 x=1080 w=760 → 1840）、页脚被压 | `work/fix_footer.py`（上移或压高）、手改 w；1910 以内属贴边设计不算错 |
| 空白面 | 3×3 网格 ≥3 格无内容；或右空 >260 且比左空大 90 | 内容全挤左栏、下半页空 | 能配图就配图（左文 740 + 右图 740），不能配就整页居中并拉满 1580 |
| 图内问题 | 文字被 viewBox 裁掉；同级文字重叠 >35% | viewBox 贴着内容边界；标注坐标手估 | 扩 viewBox 20~40px；标签用 `midOff` 按几何定位 |
| 折行风险（提示） | 估宽 > 可用宽 | 见下条经验 | 仅提示，真实是否压字以 DOM 实测为准 |

#### 五条踩出来的经验（改版式前先读）

1. **左侧有图时，加宽文字框是无效的。** 图在 x=1080 时左栏可用宽只有 870；老课件
   字号 44 的一句话自然宽 1000~1800，怎么加宽都放不下，只能降字号（44→30 上下）。
   `work/widen_text.py <课>` 可先试算「提宽能解决几条」，多数结果会是"放不下"。
2. **`align="center"` 不等于整页居中。** 它只在原框内居中；框还是 880 宽，整页看仍偏左。
   必须同时把 `w` 拉到 1580（`work/widen_center.py`）。曾有一页因此右空 616px。
3. **判"是否压字"要看真实渲染，不要只看估宽。** 估宽按 CJK 1.0em 算，偏保守；
   DOM 实测用 `墨迹高度 vs 容器高度`，才不会把正常段落报成错误。
4. **文字压字与页脚越界是两类事。** 前者要降字号，后者只要上移或压高；
   用同一个脚本乱改会把版式改坏。
5. **整轨音频的老课（damping / energy / shm / rotvec / sp1…）重建前必须切分音频。**
   `python work/split_audio.py <课>` 从 `public/weblec/<课>/audio.mp3` 按旧时间轴切出
   `audio/pageN.mp3`，否则 build 会报「音频和times必须成对」。若同时报「缓存文字与当前
   讲稿不一致」，说明源讲稿已与旧音轨脱节，只能重配（配音通道不可用时该节暂缓）。

### 随堂互动答题卡（interactions）

page 字典加可选键 `"interactions"`，用 `web_author.py` 的 `quiz()` 辅助函数写题：

```python
"interactions": [
  quiz(2, "角动量守恒的条件是什么？",               # at=讲稿里的 [[2]] 步进标记
       options=["合外力为零", "合外力矩为零", "动量守恒"],  # 可选；不给则是开放题
       answer=1,                                     # 选择题=正确项下标；开放题=参考解答文字
       explain="……可选解析……"),
]
```

行为：构建时 `at`（步进号）按与 stepTimes 相同的句内插值换算成绝对秒 `t` 写进
weblec.json（锚点找不到对应 `[[n]]` 标记时报错并指出页号与 at）；学生端播放到该时刻
自动暂停弹出答题卡，选择题点选项后标对/错并显示解析，开放题点「查看参考答案」，
作答后点「继续播放」恢复。已作答的题 seek 回退再放到同一点不重复弹；拖进度条一次
跨过多道未答题时只弹最后一道，前面的视为跳过。校验器会检查 t 在页面区间内、
选择题 answer 下标合法、q 非空。旧课件无此字段，完全不受影响。

这里的步进插值描述常规/既有接口，不是专题题卡的放行依据。special候选须按最终PCM完整问句/前提/邀请的句尾重绑quiz.t，并执行本项目当前1.2秒题后留白和1/2.5倍自然触发检查，见[专题规范](专题课件制作经验.md)。是否存在相应构建/拒绝旧缓存的实现，应以具体代码及测试证据为准。

### 嵌入交互模拟（html 元素 + msgs 指令）

适用于有配套网页交互模拟的课程（Three.js 3D、Canvas 2D 或任何自包含 HTML 应用）；
没有模拟的课不需要。历史接口示例：sp1 的 `sim_turntable.html` + p4「转台演示」页；仅参考embed/messages结构，不表示该课物理、配音或整体验收合格。

#### 第 1 步：准备模拟文件（离线自包含）

- 复制为 `public/weblec/<课名>/sim_<名字>.html`（ascii 文件名），同步存档
  `courses_web/<课名>/assets/`
- **依赖全部本地化**到 `public/weblec/<课名>/vendor/`，importmap/script 一律相对路径，
  不允许残留 CDN 引用（grep 全文确认无 `http://`/`https://` 外链）：
  - three.js：`three.module.js` + 实际用到的 addons（如 OrbitControls），核对 addons
    无二级依赖
  - KaTeX：直接复用 `interactive-lecture/node_modules/katex/` 的 `katex.min.css` /
    `katex.min.js` / `contrib/auto-render.min.js` + `fonts/` 里的 woff2（只拷 woff2 即可，
    浏览器优先命中）

#### 第 2 步（推荐）：加 embed 精简模式

模拟通常功能很多，课件页只展示本页教学需要的部分。给模拟加 `?embed=1` 参数
（`<body>` 后内联脚本检测并加 class，CSS `display:none` 隐藏）：顶部栏、与本页无关的
滑块/卡片/图表一律隐藏；只留 3D 场景 + 本页要演示的控件（如臂长滑块）+ 关键读数；
留存控件字号放大（面板 ≥16px、滑块加高）。不带参数保持完整版，别处可用。
若某页教学重点是模拟里的某张图（如 p8 的 ω–I 双曲线），可加第二档
（sp1 用 `?embed=chart`）：在 embed=1 基础上把该图放出来并放大（图表 canvas 高度、
坐标字号都要提），同页讲稿引用的界面元素必须在该档位里还在。sp1 现有三档：
`?embed=1` 极简（p4）、`?embed=chart` 加双曲线图（p8）、`?embed=record` 加实验
记录曲线——L/ω/K 随臂长**现场实时绘制**（demo 触发时先清轨迹再画，颜色与讲稿
口径一致，图例/坐标字号 ≥12px，p10 用）。

#### 第 3 步（可选）：加 postMessage 演示接口

让讲稿能「遥控」模拟自动演示：

```js
window.addEventListener('message', e => {
  if (e.data?.type === 'demo') runAutoDemo()   // 自动演示：用动画驱动参数变化
  if (e.data?.type === 'reset') reset()        // 恢复初始
})
```

要点：演示动画必须走与手动拖滑块**相同的参数更新路径**（物理/读数/3D 全部联动）；
演示要可重复触发（学生拖回进度条重看时会再收到一次 demo）；演示时长（约 6~8s）与
讲稿对应句子的时长匹配；可加 `?autodemo=1` 自测参数（加载后自动演一遍，便于脱机验证）。

#### 第 4 步：在 author.py 里嵌入

```python
html(1, 60, 185, 1800, 815, "sim_turntable.html?embed=1", msgs={2: "demo"})
```

- 第 1 个参数是揭示步（对应讲稿 `[[1]]`）；`msgs={步进号: 消息}`：该步揭示时播放器
  自动向 iframe 发 `{type: 消息}`（seek 回退后再播到该步会重发，配合模拟侧重复演示）
- 尺寸建议 ≥1200×675；要占满版面时用 1800×815 左右（让开页眉 y≤170、页脚 y≈1010）
- **不要给 html 元素加 hotspot**（热点按钮会挡住 iframe 内部交互）；iframe 内拖拽
  不会触发播放器手势
- 讲稿配合节奏：揭示步交代背景 → 演示步说「注意看，我现在……」触发演示 →
  紧接一两句描述现象 → 引导学生「暂停下来亲手拖一拖」；措辞用「模拟/演示」不用「截图」
- 改讲稿前保留对应页 `audio/page<n>.mp3`、`page<n>.times.json` 及句缓存；按精确签名判断受影响句，在暂存目录重建并重算字幕/步进/媒体锚点，通过后再由负责集成者替换。确需删除使用回收站；不得用删除迫使未授权外发。

### 嵌入短视频（video 元素）

`video(step, x, y, w, h, src)` 在页面里嵌入短视频（实拍/CG 片段）：静音、自动循环、
随 step 揭示即播（muted 无浏览器自动播放限制），画面 `objectFit: cover` 充满 w×h 框
（超宽比例如 21:9 会裁两侧，slot 太扁就按视频比例微调框）。适合引入页/演示页替代静态图
营造现场感（sp1 p3：苏翊鸣大跳台 + 空间站在轨 CG）。视频文件放 `public/weblec/<课名>/`
并存档 `courses_web/<课名>/assets/`；可以挂 hotspot（视频无内部交互，不冲突）。
校验器检查文件存在（query 会截断）。与 html 模拟的分工：要交互用 html，只要动起来用 video。

#### 第 5 步：构建与验证

- `python courses_web/<课名>/author.py` → `python build_web.py courses_web/<课名>`
  （校验器检查：src 文件存在、尺寸 ≥600×340、msgs 步号在本页 step 集合内）
- 浏览器实测三件事：embed 精简界面正确；播到演示步时模拟真的自动演示（抓两帧对比
  读数/画面）；拖回进度条重播会再演一遍
- 回归：`validate_weblec.py shm` 确认第九章不受影响

### 专题风格主题（theme）

author.py 的 doc 加 `"theme": "special"`，构建透传到 weblec.json，前端按主题切换
整页版式（`src/lib/theme.ts` 的 `THEMES` 表，`resolveTheme(weblec.theme)` 缺省/未知
一律回落 default，第九章等旧课件零变化）。校验器会拒绝未知 theme 名。

- **default**：现有白底样式——logo 左上、nav 右上（宋体蓝字 + 渐变条）、底部渐变细线、
  footer/页码带白色 pill
- **special**（专题系列，对齐专题 PPT）：淡蓝白渐变背景
  （`#EAF0F8→#F6F9FD→#FFFFFF`）；logo 移到右上；**不渲染通栏页眉字**——小节标题
  由各页元素顶格自绘（黑蓝粗体无衬线 `#16283F` 约 44px + 96×6 深蓝 accent 短条
  `#244B88` + 通栏细线 `#D8E0EA`，sp1 里封装为 `sp_header(num, title)`，step 0 常驻，
  封面/目录页不加）；footer 改小号灰蓝 `#556B8D` + 半透明淡蓝衬底；页码改小号深色
  `#273444` 无 pill；不渲染底部渐变细线

适用场景：专题系列课件与第九章正课视觉区分。`courses_web/sp1/author.py` 的 doc 只作历史主题用法示例，不作为当前内容或完整交付合格的参考。

> **special 系列规范单一入口**：[专题课件制作规范与交付流程](专题课件制作经验.md)。包含11阶段放行、五维状态、源任务/物理/媒体配音前核准、精简关键风险矩阵、容量与升级规则、变更证据复用及单课/交接/中央模板。sp1/sp2均有技术参考证据，必须完成全课人工听审、教师核准和实际入口关键操作后，由中央选定并冻结一个完整参考；目前尚无已批准的完整参考。普通修订保持旧课堂可访问，候选验收后统一替换。大学物理主课使用文首的逐讲计划。

### 大段导航（sections）

doc 加可选 `"sections": [{"title": "段名", "page": 该段第一页的页 id}, ...]`
（构建透传；校验器要求 page 存在且严格递增）。slides 带 sections 时播放器导航按段走：
进度条在段起点画刻度、右下角指示按钮显示当前段（如「02 · 角动量守恒定律」，
第一段起点之前的页回落为逐页「页/总数 短名」）、章节导航弹层按段列出、点段名跳
该段第一页。无 sections 的旧课件行为完全不变。sp1 示例：封面/目录/引入为开场，
01~04 段分别从「转台演示」「守恒定律」「核心规律」「猫翻身」页开始。

### 导出纯幻灯片单文件（无配音/小人/侧栏，双击即开）

```bash
python lecture_factory/export_slides.py --build            # 一条命令：构建 + 打包（默认 shm）
python lecture_factory/export_slides.py --build --course <课名>   # 导出其他课程
# → ../interactive-lecture/slides-export/大学物理-<标题>-幻灯片.html
```

产物是一个自包含 HTML（约 2 MB）：JS/CSS/KaTeX 字体/logo/插图全部内联，
`window.__WEBLEC__` 直接注入课件数据（不走 fetch），file:// 双击可开、可拷给学生。
操作：→ / 空格 / 单击下一步，← / 右键上一步，PgUp/PgDn 整页跳，Home/End 首尾页，F 全屏，A 批注。
动画图示（弹簧振子等）由自由时钟驱动（setInterval 20fps，比 rAF 在投屏/嵌入环境更稳），放映时持续运动。
批注：A 进入画笔模式（红/蓝/黑三色、撤销、清除本页、每页文字备注、Esc 退出），
笔迹存浏览器 localStorage（`shm-slides-annotations`），「导出批注」下载 JSON——
每笔自动标注与哪些页面元素重叠（overlaps），可直接交给 AI 指导修改 weblec.json。
静态页代码在 `src/pages/SlidesOnly.tsx`（复用 SlideStage 的 Element 渲染与页面版式，
元素 `step ≤ 当前步` 逐步揭示，与视频版的步序完全一致）。
