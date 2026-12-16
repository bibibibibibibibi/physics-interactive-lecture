# 第三方软件与素材说明

更新日期：2026-11-04。项目原创成果声明见 [copyright.md](copyright.md)。

本文件区分本项目的原创成果与第三方权利。第三方组件和素材依各自许可或授权处理，不因本项目保留原创成果权利而改变；来源记录也不代表取得新的传播许可。

## 已识别的运行软件

| 组件 | 本次核对版本 | 使用范围 | 许可文本 |
| --- | --- | --- | --- |
| React、React DOM、Scheduler | 19.2.3、19.2.3、0.27.0 | 当前应用生产构建 | [MIT](licenses/react-mit.txt)；三个包的许可文本字节相同，统一保留。 |
| React Router | 7.18.4 | 当前应用生产构建 | [MIT](licenses/react-router-mit.txt)。 |
| KaTeX JavaScript、CSS 与自动渲染组件 | 0.18.9 | 当前应用与 sp1/sp5 本地 vendor | [MIT](licenses/katex-mit.txt)。 |
| KaTeX 公式字体 | 随上述组件分发的字体 | 公式排版；字体内的许可元数据保持原样 | [SIL OFL 1.1](licenses/katex-fonts-ofl.txt)，另保留版权与 Reserved Font Names。 |
| Three.js、OrbitControls、RoomEnvironment、GLTFLoader、BufferGeometryUtils | r164 | sp1/sp5 本地 vendor | [MIT](licenses/three-mit.txt)。 |
| meshoptimizer GLB decoder | 1.3.0 | 角动量守恒的花滑角色 | [MIT](licenses/meshoptimizer-mit.txt)。 |

应用版本及实际纳入构建的包已按锁定依赖和生产 bundle 的模块清单核对；本地 vendor 的版本按文件内容核对。React 系列、React Router 与 KaTeX 的全文复制自已安装包；Three.js 文本取自 [r164 官方 LICENSE](https://github.com/mrdoob/three.js/blob/r164/LICENSE)。后续升级或增加组件时应同步更新版本和适用许可，不能仅修改包版本号。

公式字体的单独许可按随附 TTF 文件的 name 表核对，版权人为 Design Science, Inc. 与 Khan Academy；OFL 全文取自 [SIL 官方文本](https://openfontlicense.org/open-font-license-official-text/)。KaTeX 软件的 MIT 许可不用于覆盖字体的单独许可。

开发工具及未纳入生产包的依赖仍适用各自随附的许可。上述表格是本次已识别的运行软件清单，不是全部源码、素材和服务条款已完成法律审查的声明。

## 图片、视频、源课件与合成语音

课程首页的明湖照片取自[操宣敏个人主页](https://phys.caoxuanmin.chatgpt.site/)展示的增强图。原图来自[暨南大学官网](https://www.jnu.edu.cn/36429/list.htm)，个人主页注明经过 AI 清晰度增强，课程首页保留了该来源说明与链接。

课程页眉的[“格物”标识](../interactive-lecture/src/assets/gewu-header.svg)保留了[原课件标识](../lecture_factory/assets/logo_gewu_master.png)的手写字形，并为小尺寸显示重新绘制了下方波线与圆点。

课本阅读第 1.1 节的伽利略肖像使用格林尼治国家海事博物馆藏品 BHC2700 的 72 dpi 教学副本，保留整幅原文件。署名 © National Maritime Museum, Greenwich, London。许可为 CC BY-NC-ND。[藏品记录](https://www.rmg.co.uk/collections/objects/rmgc-object-14174) · [馆方图像使用说明](https://images.rmg.co.uk/wp-content/uploads/2024/09/Images-Price-List-2024-25-WEB-ACCESSIBLE.pdf)

课本阅读第 3.7 节例 1 的星尘号飞越维尔特 2 号彗星配图采用同一艺术构想图的官方原件 PIA03183，署名 NASA/JPL。[原图与署名](https://science.nasa.gov/photojournal/stardust-comet-wild-2-encounter-artists-concept/) · [JPL 图像使用说明](https://www.jpl.nasa.gov/jpl-image-use-policy/)

地磁磁镜实验的[地球贴图](../interactive-lecture/public/labs/geomagnetic-earth.webp)由 Natural Earth 1:110m 陆地多边形按经纬度绘制，包含主要岛屿。底图数据为公有领域。[陆地数据](https://www.naturalearthdata.com/downloads/110m-physical-vectors/) · [使用条款](https://www.naturalearthdata.com/about/terms-of-use/)

各课来源、文件哈希、修改方式与已知署名继续保留在课程来源文档中。例如，sp3 的 [来源说明](https://github.com/bibibibibibibibi/physics-interactive-lecture/blob/main/lecture_factory/courses_web/sp3/README.md) 和 [素材记录](https://github.com/bibibibibibibibi/physics-interactive-lecture/blob/main/lecture_factory/courses_web/sp3/assets/source-media.json) 已记录：

- 部分现场、桥梁及实验视频没有查明具体开放许可，不能仅凭来自源 PPT 或用于教学而认定允许公开再分发。
- MRI 源页注明 NIBIB/NIH 的 CC BY 3.0，以及 Biomedizinische NMR Forschungs GmbH 的 CC BY-SA 3.0；须结合原始来源核对适用片段，并保留署名、许可链接、修改说明及适用的相同方式共享要求。
- Higgs 图片保留 ATLAS Experiment © CERN 署名；该署名本身不替代具体使用条件。

源课件、人物形象、其他图片及合成语音的权属和使用条件，按实际创作、原许可、授权及适用服务条款分别判断。AI 或 TTS 服务生成的结果不因被纳入本仓库而自动成为本人独占的原创成果。

需要再分发素材时，应核实对应许可和授权范围；许可未明的内容应取得授权、以具有明确许可的材料替换，或排除公开分发。项目的构建、打包和技术核验不替代这项判断。

## 随包保留

发布 ZIP 必须包含根目录 LICENSE、本项目版权说明、本文件和上表中的完整许可文本。打包工具在运行依赖之外显式保留这些文件，缺失时停止打包；不以许可文本没有被网页引用为由排除。

安德鲁斯等温压缩实验与角动量守恒转台的金属反射和实验室远景采用 Oliksiy Yakovlyev 拍摄的 *Vintage Measuring Lab*。Poly Haven 以 CC0 提供该 HDR 全景。网站使用经过线性降采样的 RGBE 环境光和柔焦、降低饱和度的远景图。[摄影作品与授权](https://polyhaven.com/a/vintage_measuring_lab)

角动量守恒的花滑演示采用 pixiv 的 VRoid Studio 样例人物 `AvatarSample_A`。本站将模型转换为适用的网页格式，保留原人物的脸型、发型和开衫，调整鞋面配色并装上冰刀，为骨骼制作收臂、展臂和单足旋转动作。发行模型遵守 pixiv 样例专用条件，保留原权属并按免费方式分发样例文件。[人物来源](https://hub.vroid.com/en/characters/2843975675147313744/models/5644550979324015604) · [pixiv 使用条件](https://vroid.pixiv.help/hc/en-us/articles/4402394424089-VRoidPreset-A-Z)
