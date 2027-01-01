# 仓库资源与发布包

更新日期：2026-10-09。

此次整理取消跟踪 1,855 个重复产品与本地制作文件。原提交文件总量约 1,324 MiB；本次加入已完成的分析力学 demo 后，当前版本文件总量约 517 MiB，减少约 61%。这是当前版本的文件字节总量，不是 Git 历史压缩体积。

源码仓库保留应用代码、课程源稿、正式 `public/` 资源、必要的可编辑素材，以及音频时间轴和来源元数据。课堂运行需要的合并音频继续随 `public/weblec/` 入库。

## 本地保留、退出 Git 的内容

| 路径 | 处理 |
| --- | --- |
| `interactive-lecture/dist/` | 本地部署产品，由源码构建，ZIP 通过 GitHub Releases 分发。 |
| `interactive-lecture/slides-export/` | 本地静态导出，可随发布包分发，不重复提交内联图片和字体。 |
| `lecture_factory/courses_web/*/audio/*.mp3` | 本地逐页配音与缓存；时间轴和生成元数据继续入库。 |
| `lecture_factory/courses_web/*/source/` 中的二进制 | 原 PPT、提取的图片／视频／模型等本地制作输入；JSON 来源记录、HTML 与 SVG 源码保留入库。 |
| `public/weblec/sp1-correction-review/`、`sp3-static-review/` | 历史素材可本地恢复，正式仓库只保留兼容跳转 `slides-preview.html`。旧 course 参数映射到 sp1/sp3。 |
| `public/weblec/sp1/` 中五个旧视频 | 正式课已使用 `snowboard-native.mp4` 和 `station-flight-native.mp4`。旧剪辑保留本地，不入库，不进入检查后的发布 ZIP。 |

五个旧视频为 `snowboard.mp4`、`BV16Z4y1F7Gm_merged.mp4`、`station_flight_30s.mp4`、`BV1VF411E7h7_merged.mp4`、`BV11c411S7a2_merged.mp4`。原始创作素材仍保留在课程 `assets/`。

`.gitignore` 不会自动取消已跟踪文件。此次整理已将明确列入范围的文件从 Git 索引移除，原文件仍在本地。取消跟踪记录随本次提交同步到 GitHub 当前目录。没有改写历史；历史中的大对象不会因下一次删除提交立即消失。

## 用课与开发

在线用课：[打开 Demo](http://8.134.180.157:8080/)，直接使用浏览器，无需本机安装或启动开发工具。分析力学有声课堂与教师幻灯片的直达链接见[项目首页](../README.md#在线-demo)。

用课：已有 Release 附件时下载课堂 ZIP，解压后双击 `dist/` 中对应系统的启动器；教师放映使用 `/slides.html?course=<id>`。发布包不需要 Node.js。

开发：克隆源码，在 `interactive-lecture/` 中执行 `npm ci`、`npm run dev`。执行 `npm run build` 可生成本机 `dist/`，不需要重新制作音频。

源稿重新配音与原 PPT 提取另需本地制作输入、工具及有效授权。新克隆不包含逐页 MP3 与原始提取材料；需要继续制作时先恢复对应输入，不能因为缓存未随 Git 下载就自动调用在线 TTS。

## 在线 Demo 发布

### 2027-01-01 热学与教学节段专题更新

[热学 39 讲](http://8.134.180.157:8080/?menu=thermodynamics&chapter=1)与[专题 8 讲](http://8.134.180.157:8080/?menu=special)已更新。热学第三章有九处课本练习可带着题设进入实验，返回后继续原步骤。专题 2 和 7 可放大录像、逐秒定位。八个旧放映书签会转到新版并保留页码。详见[课程使用与验证记录](series-upgrade.md)。

公开站本次更新了 109 个文件。服务器核对了 9,365 个运行文件的大小与 SHA-256。公网 639 项请求检查通过，其中 184 项为音频分段。浏览器逐讲检查了 47 讲的起播、暂停、跳转和教师手动翻页，另核对 27 条导航路径。完整播放的时序检查在本机进行。教师试讲、真实手机操作和学生试用仍需单独确认。

### 2026-12-30 热学与教学节段专题预览

从[热学目录](http://8.134.180.157:8080/?menu=thermodynamics&chapter=1)选择六章中的任一讲，或按[教学周历](http://8.134.180.157:8080/thermodynamics/index.html?mode=plan)学习。[教学节段专题](http://8.134.180.157:8080/?menu=special)沿用原有 8 个课节编号。两套预览均提供学生交互课堂与教师手动放映，仍待教师试讲和学生试用。

[主站](../README.md#运行新版热学与八讲专题)、开发站和独立备课站通过同一脚本生成新版 47 讲。主站输出到 `interactive-lecture/dist/`，开发站资源生成在 `work/series-dev/site/`，校验记录在 `work/series-build/`。专题 2–6 的校音成品以无损 FLAC 和 JSON 时码保存在 [series-media](../interactive-lecture/series-media/)，其余课节使用仓库内的录音和校音表。原始教材、课件、班级数据库及录音工作目录不随源码分发。

### 2026-12-30 大学物理发布记录（预览上线前）

[物含妙理](http://8.134.180.157:8080/) 已上线[大学物理 128 讲](http://8.134.180.157:8080/?menu=physics)、原有 8 讲专题与 1 讲分析力学。以 `0755d946` 为源码基线，叠加本机已安装的录音、字幕和板书修订。具体课节见[逐讲清单](lecture-narration-task.md)。热学与专题探究预览留在本机。公开版提供静态自学和教师放映，班级账号、作业和数据库仍由本机课堂服务管理。

服务器已核对全部 3,462 个文件的大小和 SHA-256，切换至 `2026-12-30-9ee159462f32`，保留 `2026-11-16-14f5508` 可回退。公网 367 项请求检查通过，另核对 128 讲新版时间表和音频分段读取。在 Chrome 实测 1-1、5-3、9-1、14-8、15-15、16-1 至 16-3 的播放、暂停、跳转与教师手动推进。核验范围与报告见本机 `work/server-deployment/2026-12-30-narration/series/deployment-notes.md`。

### 历史发布

发布日期：2026-11-12。公开入口：[http://8.134.180.157:8080/](http://8.134.180.157:8080/)。

本次在线内容依据源码提交 `f9b1217` 构建，包含 137 门课程的交互课堂与网页版教师放映页、课本阅读页（131 小节切片 + 划词提问）、公式速查、知识图谱与交互实验入口。大学物理全部章节课程补齐「本页关键知识点」面板与 AI 助教预设问题（共 4350 条知识点标记），交互课堂支持章节内「上一节/下一节」导航与换页交叉淡化过渡。

服务器通过 Nginx 提供静态运行资源，不运行 Vite 开发服务。当前使用 HTTP；答疑使用内置离线库，未启用在线大模型后端。教师幻灯片供手动放映和批注，不带配音。

发布包约 1002 MiB，共 1819 个文件，逐文件核对大小与 SHA-256（缺失 0 / 不符 0 / 多余 0）。只包含正式运行依赖、版权和第三方许可文件；排除开发依赖、源码、构建工具、本地启动器、质检入口、过时预览、创作原材料和密钥。运行包与详细机器日志保留在本机忽略的 `work/server-deployment/`，不提交到 GitHub。服务器沿用 `releases/<日期>-<提交>/site` 目录与 `current` 软链切换，旧版本保留可回滚。

2026-11-12 技术检查范围：

- 公网验证首页、课本阅读页、交互实验入口、`kin15-1` 课件数据均正常返回。
- 公网浏览器实测交互课堂：上一节/下一节导航、本页关键知识点面板、AI 助教预设问题、字幕提问均可用。
- 线上 bundle 确认包含本次界面改进代码。

历史发布：2026-10-09 依据提交 [`296a643`](https://github.com/bibibibibibibibi/physics-interactive-lecture/commit/296a643664d197c811222bc6eb904cb5652d7e70) 构建，包含 18 节课程的交互课堂和网页版教师放映页；发布包约 291 MiB、432 个文件。分析力学主课为 33 页、3 次暂停活动，标准流程约 50:17.6；这是音轨与活动预算之和，学生额外操作会增加实际学习时间。

2026-10-09 技术检查范围：

- 18 节课堂音频和 18 个教师幻灯片入口可加载；内置离线答疑可用。
- 从公网验证分析力学音频实际播放、全部 33 页教师幻灯片翻页，以及虚位移和滑轮实验的参数操作。
- 课程目录、JS/CSS/字体类型、音视频 206 范围请求正常；开发路径与过时预览返回 404。
- Safari 通过公网正常显示分析力学菜单和课堂；服务器重启后的实际访问尚未复验，Nginx 已配置开机启动。

以上为部署与交互技术核验，不改变各课完整人工听审及最终教师教学核准的既有状态。分析力学的具体教学核验仍见[本课核验记录](../lecture_factory/courses_web/analytical-mechanics/verification.md)。本次 GitHub 更新同步发布信息，不附加部署压缩包，也不新建 GitHub Release 附件。

## 发布检查与打包

```bash
# 已有本地部署包：核对运行文件与其源码来源
python -B interactive-lecture/scripts/check-release.py

# 新建独立构建并打包；不覆盖当前 dist，不上传
python -B interactive-lecture/scripts/package-release.py --build

# 开发中的未提交课程：明确标记为本地 development ZIP
python -B interactive-lecture/scripts/package-release.py --build --no-git-check

# 可选：只附加明确选定的本课独立放映 HTML
python -B interactive-lecture/scripts/package-release.py --build --include-export interactive-lecture/slides-export/分析力学-拉格朗日方程-交互放映.html

# 同时单独存档本地制作输入
python -B interactive-lecture/scripts/package-release.py --build --authoring-inputs
```

ZIP 默认放在忽略的 `work/releases/`。默认仅收录发布检查遍历到的部署运行依赖（含共享教师放映页），不自动加入本地历史静态导出。需要独立 HTML 时逐个用 `--include-export` 指定，并检查其依赖；不把旧 chunks、闲置媒体、本地制作输入或密钥整目录压入产品。每份 ZIP 包含字节数和 SHA-256 清单。制作输入存档为单独 ZIP，不混入用课产品，也不自动上传。

正式打包要求必要的源码输入已跟踪并与 Git 索引一致；部署包及静态导出无需被 Git 跟踪。CI 先构建再检查，跨平台检查结果作为 Actions artifact 保存。

根目录 `LICENSE`、[版权说明](copyright.md)、[第三方说明](third-party-notices.md) 及 `docs/licenses/` 中列明的运行组件许可文本是必要分发文件，即使不被网页引用也会显式纳入 ZIP 并校验 Git 索引与字节；缺失时停止打包。此项保留不代表许可未明的课程素材已经取得传播授权。

GitHub 的 “Package classroom release” 工作流仅在人工触发、指定已有标签后运行，创建草稿 Release。此次整理没有触发该工作流，没有创建远程标签或发布 Release。

## 分析力学本次同步范围

入库：统一课程内容与生成脚本、课堂安排与完整讲稿、来源和物理核验、计时及音频签名元数据、33 页正式运行数据、单份合并 MP3、必要的 SVG 与交互模型，以及播放器改动和模型测试。

不入库：逐页 MP3、PCM/WAV、旧版候选、截图与巡检日志、原 PPT 提取材料、本地独立导出、ZIP 和依赖环境。旧版本仍可在本地工作记录中恢复；教学听审和试讲状态见课程核验文档，不因 GitHub 同步而改变。

## 回收与恢复

整理前备份、差异、索引、文件 SHA-256 和操作记录在 `work/repository-cleanup/`。恢复时先核对记录，不能用旧索引快照覆盖后续新工作。系统回收站不可用时保留原件；不使用永久删除。历史瘦身需要另行确定保留范围与协作迁移方案，本次不执行。

本次系统回收站接口曾在移动第一个目录后异常退出，macOS 又拒绝枚举回收站，无法确认实际回收位置。已从整理前备份按 SHA-256 完整恢复该目录，其他待清理原件保留在本地；Git 与发布包通过排除规则减重。操作与恢复记录均保留在上述工作目录。
