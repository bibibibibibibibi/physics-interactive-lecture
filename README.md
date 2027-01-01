# 大学物理交互课堂

大学物理的学生课堂和教师放映可以按课节与页码相互定位。两种课堂各有自己的讲授节奏。

- **交互课堂**随配音呈现讲解、动画、公式与字幕，学生可以暂停、回看、作答和提问。
- **授课幻灯片**由教师决定何时推进推导、操作图示和打开随堂题。讲者提示和计时放在独立窗口，投影没有字幕。

[逐讲备课与检查记录](docs/teaching-slides.md)收录本机大学物理 128 讲的完整课件、45 分钟路线、演示和随堂题入口。在本机目录选择「资料 → 授课幻灯片」即可放映。全课程离线文件为 `outputs/lecture-slides.html`，按课时和问题查找可搭配同目录的 `teaching-review.html`。其他课程系列沿用各自的播放方式。

## 运行新版热学与八讲专题

从 GitHub **Code → Download ZIP** 下载并完整解压，或克隆 `main`。热学 39 讲与专题 8 讲的学生课堂、教师放映、配音和时码已随仓库提供。主站默认使用这 47 讲的新版。安装依赖后运行 **`npm start`** 即可，第一次启动会自动构建网站。

准备 Node.js 24、Python 3.9 或更新版本和现代浏览器。首次安装依赖需要联网，安装后可离线构建和播放。在解压后的项目根目录打开终端。

**macOS / Linux**

```sh
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
cd interactive-lecture
npm ci
npm start
```

**Windows PowerShell**

```powershell
py -3 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
cd interactive-lecture
npm.cmd ci
npm.cmd start
```

等终端显示地址后打开[主站首页](http://127.0.0.1:8787/)，选择[热学](http://127.0.0.1:8787/?menu=thermodynamics&chapter=1)或[教学节段专题](http://127.0.0.1:8787/?menu=special)。保持终端打开，按 Ctrl+C 停止。下次在 `interactive-lecture/` 运行 `npm start`。主站默认把班级数据保存在本机 `work/classroom/classroom.sqlite`。

更新源码后请先运行 `npm run build`，再启动主站。`npm run classroom`、开发站 `npm run dev` 和构建后 `dist/` 内的 Mac、Windows 启动器使用同版课程。只有需要独立回听与临时班级数据库时才用 `npm run series`（端口 8793）。

## 制作大学物理教学材料

本仓库已接入课前矢量代数和第一至十六章共 128 讲。进入「大学物理」，点「交互课堂」听课，或从「资料 → 授课幻灯片」放映。表内课堂链接在 [启动本机教学站](interactive-lecture/README.md#班级教学) 后可用。

| 课节 | 学生交互课堂 | 教师放映 | 录音与时间表 |
| --- | --- | --- | --- |
| 0-1 矢量代数 | [19 页 · 11 分 24 秒](http://127.0.0.1:8787/?course=pre_vector) | [56 步](http://127.0.0.1:8787/slides.html?course=pre_vector) | [pre_vector/live](interactive-lecture/public/weblec/pre_vector/live) |
| 1-1 质点运动的描述 | [31 页 · 19 分 43 秒](http://127.0.0.1:8787/?course=kin1-1) | [93 步](http://127.0.0.1:8787/slides.html?course=kin1-1) | [kin1-1/live](interactive-lecture/public/weblec/kin1-1/live) |
| 1-2 圆周运动 | [18 页 · 11 分 11 秒](http://127.0.0.1:8787/?course=kin1-2) | [55 步](http://127.0.0.1:8787/slides.html?course=kin1-2) | [kin1-2/live](interactive-lecture/public/weblec/kin1-2/live) |
| 1-3 相对运动 | [12 页 · 8 分 07 秒](http://127.0.0.1:8787/?course=kin1-3) | [37 步](http://127.0.0.1:8787/slides.html?course=kin1-3) | [kin1-3/live](interactive-lecture/public/weblec/kin1-3/live) |
| 2-1 牛顿定律 | [14 页 · 9 分 01 秒](http://127.0.0.1:8787/?course=kin2-1) | [41 步](http://127.0.0.1:8787/slides.html?course=kin2-1) | [kin2-1/live](interactive-lecture/public/weblec/kin2-1/live) |
| 2-2 物理量的单位和量纲 | [12 页 · 8 分 00 秒](http://127.0.0.1:8787/?course=kin2-2) | [39 步](http://127.0.0.1:8787/slides.html?course=kin2-2) | [kin2-2/live](interactive-lecture/public/weblec/kin2-2/live) |
| 2-3 几种常见的力 | [19 页 · 12 分 27 秒](http://127.0.0.1:8787/?course=kin2-3) | [59 步](http://127.0.0.1:8787/slides.html?course=kin2-3) | [kin2-3/live](interactive-lecture/public/weblec/kin2-3/live) |
| 2-4 牛顿定律的应用举例 | [25 页 · 16 分 50 秒](http://127.0.0.1:8787/?course=kin2-4) | [78 步](http://127.0.0.1:8787/slides.html?course=kin2-4) | [kin2-4/live](interactive-lecture/public/weblec/kin2-4/live) |
| 2-5 非惯性系 惯性力 | [15 页 · 10 分 30 秒](http://127.0.0.1:8787/?course=kin2-5) | [48 步](http://127.0.0.1:8787/slides.html?course=kin2-5) | [kin2-5/live](interactive-lecture/public/weblec/kin2-5/live) |
| 3-1 质点和质点系的动量定理 | [17 页 · 11 分 28 秒](http://127.0.0.1:8787/?course=kin3-1) | [51 步](http://127.0.0.1:8787/slides.html?course=kin3-1) | [kin3-1/live](interactive-lecture/public/weblec/kin3-1/live) |
| 3-2 动量守恒定律 | [12 页 · 8 分 23 秒](http://127.0.0.1:8787/?course=kin3-2) | [38 步](http://127.0.0.1:8787/slides.html?course=kin3-2) | [kin3-2/live](interactive-lecture/public/weblec/kin3-2/live) |
| 3-4 动能定理 | [14 页 · 8 分 50 秒](http://127.0.0.1:8787/?course=kin3-4) | [42 步](http://127.0.0.1:8787/slides.html?course=kin3-4) | [kin3-4/live](interactive-lecture/public/weblec/kin3-4/live) |
| 3-5 保守力与非保守力 势能 | [12 页 · 7 分 48 秒](http://127.0.0.1:8787/?course=kin3-5) | [36 步](http://127.0.0.1:8787/slides.html?course=kin3-5) | [kin3-5/live](interactive-lecture/public/weblec/kin3-5/live) |
| 3-6 功能原理 机械能守恒定律 | [24 页 · 16 分 11 秒](http://127.0.0.1:8787/?course=kin3-6) | [75 步](http://127.0.0.1:8787/slides.html?course=kin3-6) | [kin3-6/live](interactive-lecture/public/weblec/kin3-6/live) |
| 3-7 完全弹性碰撞 完全非弹性碰撞 | [11 页 · 8 分 46 秒](http://127.0.0.1:8787/?course=kin3-7) | [36 步](http://127.0.0.1:8787/slides.html?course=kin3-7) | [kin3-7/live](interactive-lecture/public/weblec/kin3-7/live) |
| 3-9 质心 质心运动定理 | [20 页 · 14 分 07 秒](http://127.0.0.1:8787/?course=kin3-9) | [61 步](http://127.0.0.1:8787/slides.html?course=kin3-9) | [kin3-9/live](interactive-lecture/public/weblec/kin3-9/live) |
| 3-10 对称性与守恒律 | [12 页 · 8 分 22 秒](http://127.0.0.1:8787/?course=kin3-10) | [37 步](http://127.0.0.1:8787/slides.html?course=kin3-10) | [kin3-10/live](interactive-lecture/public/weblec/kin3-10/live) |
| 4-1 刚体的定轴转动 | [19 页 · 11 分 30 秒](http://127.0.0.1:8787/?course=kin4-1) | [59 步](http://127.0.0.1:8787/slides.html?course=kin4-1) | [kin4-1/live](interactive-lecture/public/weblec/kin4-1/live) |
| 4-2 力矩、转动定律与转动惯量 | [24 页 · 14 分 38 秒](http://127.0.0.1:8787/?course=kin4-2) | [77 步](http://127.0.0.1:8787/slides.html?course=kin4-2) | [kin4-2/live](interactive-lecture/public/weblec/kin4-2/live) |
| 4-3 角动量与角动量守恒定律 | [24 页 · 11 分 10 秒](http://127.0.0.1:8787/?course=kin4-3) | [76 步](http://127.0.0.1:8787/slides.html?course=kin4-3) | [kin4-3/live](interactive-lecture/public/weblec/kin4-3/live) |
| 4-4 力矩做功与定轴转动的动能定理 | [13 页 · 6 分 36 秒](http://127.0.0.1:8787/?course=kin4-4) | [43 步](http://127.0.0.1:8787/slides.html?course=kin4-4) | [kin4-4/live](interactive-lecture/public/weblec/kin4-4/live) |
| 4-5 刚体的平面平行运动 | [14 页 · 7 分 42 秒](http://127.0.0.1:8787/?course=kin4-5) | [47 步](http://127.0.0.1:8787/slides.html?course=kin4-5) | [kin4-5/live](interactive-lecture/public/weblec/kin4-5/live) |
| 4-6 刚体的进动 | [12 页 · 5 分 57 秒](http://127.0.0.1:8787/?course=kin4-6) | [36 步](http://127.0.0.1:8787/slides.html?course=kin4-6) | [kin4-6/live](interactive-lecture/public/weblec/kin4-6/live) |
| 4-7 流体与伯努利方程 | [11 页 · 5 分 37 秒](http://127.0.0.1:8787/?course=kin4-7) | [34 步](http://127.0.0.1:8787/slides.html?course=kin4-7) | [kin4-7/live](interactive-lecture/public/weblec/kin4-7/live) |
| 4-8 万有引力的牛顿命题 | [12 页 · 5 分 55 秒](http://127.0.0.1:8787/?course=kin4-8) | [37 步](http://127.0.0.1:8787/slides.html?course=kin4-8) | [kin4-8/live](interactive-lecture/public/weblec/kin4-8/live) |
| 4-9 经典力学的成就与局限性 | [12 页 · 6 分 06 秒](http://127.0.0.1:8787/?course=kin4-9) | [36 步](http://127.0.0.1:8787/slides.html?course=kin4-9) | [kin4-9/live](interactive-lecture/public/weblec/kin4-9/live) |
| 5-1 电荷 库仑定律 | [12 页 · 8 分 29 秒](http://127.0.0.1:8787/?course=kin5-1) | [38 步](http://127.0.0.1:8787/slides.html?course=kin5-1) | [kin5-1/live](interactive-lecture/public/weblec/kin5-1/live) |
| 5-2 电场强度 | [15 页 · 11 分 00 秒](http://127.0.0.1:8787/?course=kin5-2) | [51 步](http://127.0.0.1:8787/slides.html?course=kin5-2) | [kin5-2/live](interactive-lecture/public/weblec/kin5-2/live) |
| 5-3 电场强度通量与高斯定理 | [17 页 · 19 分 06 秒](http://127.0.0.1:8787/?course=kin5-3) | [56 步](http://127.0.0.1:8787/slides.html?course=kin5-3) | [kin5-3/live](interactive-lecture/public/weblec/kin5-3/live) |
| 5-4 密立根油滴实验 | [9 页 · 6 分 15 秒](http://127.0.0.1:8787/?course=kin5-4) | [28 步](http://127.0.0.1:8787/slides.html?course=kin5-4) | [kin5-4/live](interactive-lecture/public/weblec/kin5-4/live) |
| 5-5 环路定理 电势能 | [10 页 · 6 分 26 秒](http://127.0.0.1:8787/?course=kin5-5) | [29 步](http://127.0.0.1:8787/slides.html?course=kin5-5) | [kin5-5/live](interactive-lecture/public/weblec/kin5-5/live) |
| 5-6 电势 | [11 页 · 7 分 53 秒](http://127.0.0.1:8787/?course=kin5-6) | [37 步](http://127.0.0.1:8787/slides.html?course=kin5-6) | [kin5-6/live](interactive-lecture/public/weblec/kin5-6/live) |
| 5-7 场强与电势梯度 | [10 页 · 6 分 48 秒](http://127.0.0.1:8787/?course=kin5-7) | [32 步](http://127.0.0.1:8787/slides.html?course=kin5-7) | [kin5-7/live](interactive-lecture/public/weblec/kin5-7/live) |
| 5-8 静电场中的电偶极子 | [8 页 · 5 分 49 秒](http://127.0.0.1:8787/?course=kin5-8) | [26 步](http://127.0.0.1:8787/slides.html?course=kin5-8) | [kin5-8/live](interactive-lecture/public/weblec/kin5-8/live) |
| 6-1 静电场中的导体 | [10 页 · 7 分 07 秒](http://127.0.0.1:8787/?course=kin6-1) | [31 步](http://127.0.0.1:8787/slides.html?course=kin6-1) | [kin6-1/live](interactive-lecture/public/weblec/kin6-1/live) |
| 6-2 静电场中的电介质 | [10 页 · 5 分 07 秒](http://127.0.0.1:8787/?course=kin6-2) | [31 步](http://127.0.0.1:8787/slides.html?course=kin6-2) | [kin6-2/live](interactive-lecture/public/weblec/kin6-2/live) |
| 6-3 电位移 有介质时的高斯定理 | [8 页 · 4 分 26 秒](http://127.0.0.1:8787/?course=kin6-3) | [27 步](http://127.0.0.1:8787/slides.html?course=kin6-3) | [kin6-3/live](interactive-lecture/public/weblec/kin6-3/live) |
| 6-4 电容 电容器 | [10 页 · 5 分 44 秒](http://127.0.0.1:8787/?course=kin6-4) | [35 步](http://127.0.0.1:8787/slides.html?course=kin6-4) | [kin6-4/live](interactive-lecture/public/weblec/kin6-4/live) |
| 6-5 静电场的能量 能量密度 | [8 页 · 4 分 27 秒](http://127.0.0.1:8787/?course=kin6-5) | [27 步](http://127.0.0.1:8787/slides.html?course=kin6-5) | [kin6-5/live](interactive-lecture/public/weblec/kin6-5/live) |
| 6-6 电容器的充放电 | [7 页 · 3 分 53 秒](http://127.0.0.1:8787/?course=kin6-6) | [25 步](http://127.0.0.1:8787/slides.html?course=kin6-6) | [kin6-6/live](interactive-lecture/public/weblec/kin6-6/live) |
| 6-7 静电的应用 | [6 页 · 3 分 20 秒](http://127.0.0.1:8787/?course=kin6-7) | [21 步](http://127.0.0.1:8787/slides.html?course=kin6-7) | [kin6-7/live](interactive-lecture/public/weblec/kin6-7/live) |
| 7-1 磁场与磁感应强度 | [12 页 · 7 分 16 秒](http://127.0.0.1:8787/?course=kin7-1) | [41 步](http://127.0.0.1:8787/slides.html?course=kin7-1) | [kin7-1/live](interactive-lecture/public/weblec/kin7-1/live) |
| 7-2 毕奥–萨伐尔定律 | [12 页 · 7 分 03 秒](http://127.0.0.1:8787/?course=kin7-2) | [39 步](http://127.0.0.1:8787/slides.html?course=kin7-2) | [kin7-2/live](interactive-lecture/public/weblec/kin7-2/live) |
| 7-3 磁通量与磁场的高斯定理 | [10 页 · 5 分 29 秒](http://127.0.0.1:8787/?course=kin7-3) | [32 步](http://127.0.0.1:8787/slides.html?course=kin7-3) | [kin7-3/live](interactive-lecture/public/weblec/kin7-3/live) |
| 7-4 安培环路定理 | [10 页 · 5 分 41 秒](http://127.0.0.1:8787/?course=kin7-4) | [33 步](http://127.0.0.1:8787/slides.html?course=kin7-4) | [kin7-4/live](interactive-lecture/public/weblec/kin7-4/live) |
| 7-5 带电粒子在电磁场中的运动 | [9 页 · 5 分 17 秒](http://127.0.0.1:8787/?course=kin7-5) | [30 步](http://127.0.0.1:8787/slides.html?course=kin7-5) | [kin7-5/live](interactive-lecture/public/weblec/kin7-5/live) |
| 7-6 磁场对载流导线的作用 | [8 页 · 4 分 29 秒](http://127.0.0.1:8787/?course=kin7-6) | [28 步](http://127.0.0.1:8787/slides.html?course=kin7-6) | [kin7-6/live](interactive-lecture/public/weblec/kin7-6/live) |
| 7-7 磁场对载流线圈的作用 | [8 页 · 4 分 36 秒](http://127.0.0.1:8787/?course=kin7-7) | [26 步](http://127.0.0.1:8787/slides.html?course=kin7-7) | [kin7-7/live](interactive-lecture/public/weblec/kin7-7/live) |
| 7-8 磁介质与磁场强度 | [9 页 · 4 分 56 秒](http://127.0.0.1:8787/?course=kin7-8) | [30 步](http://127.0.0.1:8787/slides.html?course=kin7-8) | [kin7-8/live](interactive-lecture/public/weblec/kin7-8/live) |
| 7-9 铁磁质 | [9 页 · 4 分 58 秒](http://127.0.0.1:8787/?course=kin7-9) | [27 步](http://127.0.0.1:8787/slides.html?course=kin7-9) | [kin7-9/live](interactive-lecture/public/weblec/kin7-9/live) |
| 8-1 电磁感应定律 | [9 页 · 5 分 41 秒](http://127.0.0.1:8787/?course=kin8-1) | [31 步](http://127.0.0.1:8787/slides.html?course=kin8-1) | [kin8-1/live](interactive-lecture/public/weblec/kin8-1/live) |
| 8-2 动生电动势与感生电动势 | [10 页 · 6 分 06 秒](http://127.0.0.1:8787/?course=kin8-2) | [34 步](http://127.0.0.1:8787/slides.html?course=kin8-2) | [kin8-2/live](interactive-lecture/public/weblec/kin8-2/live) |
| 8-3 自感与互感 | [13 页 · 7 分 16 秒](http://127.0.0.1:8787/?course=kin8-3) | [43 步](http://127.0.0.1:8787/slides.html?course=kin8-3) | [kin8-3/live](interactive-lecture/public/weblec/kin8-3/live) |
| 8-4 磁场的能量 | [9 页 · 5 分 26 秒](http://127.0.0.1:8787/?course=kin8-4) | [31 步](http://127.0.0.1:8787/slides.html?course=kin8-4) | [kin8-4/live](interactive-lecture/public/weblec/kin8-4/live) |
| 8-5 位移电流与麦克斯韦方程组 | [10 页 · 6 分 18 秒](http://127.0.0.1:8787/?course=kin8-5) | [34 步](http://127.0.0.1:8787/slides.html?course=kin8-5) | [kin8-5/live](interactive-lecture/public/weblec/kin8-5/live) |
| 9-1 简谐振动 | [16 页 · 15 分 43 秒](http://127.0.0.1:8787/?course=shm) | [51 步](http://127.0.0.1:8787/slides.html?course=shm) | [shm/live](interactive-lecture/public/weblec/shm/live) |
| 9-2 旋转矢量 | [15 页 · 7 分 32 秒](http://127.0.0.1:8787/?course=rotvec) | [44 步](http://127.0.0.1:8787/slides.html?course=rotvec) | [rotvec/live](interactive-lecture/public/weblec/rotvec/live) |
| 9-3 单摆和复摆 | [9 页 · 5 分 12 秒](http://127.0.0.1:8787/?course=pendulum) | [29 步](http://127.0.0.1:8787/slides.html?course=pendulum) | [pendulum/live](interactive-lecture/public/weblec/pendulum/live) |
| 9-4 简谐振动的能量 | [9 页 · 5 分 41 秒](http://127.0.0.1:8787/?course=energy) | [31 步](http://127.0.0.1:8787/slides.html?course=energy) | [energy/live](interactive-lecture/public/weblec/energy/live) |
| 9-5 简谐振动的合成 | [16 页 · 8 分 54 秒](http://127.0.0.1:8787/?course=compose) | [49 步](http://127.0.0.1:8787/slides.html?course=compose) | [compose/live](interactive-lecture/public/weblec/compose/live) |
| 9-6 阻尼振动、受迫振动与共振 | [10 页 · 6 分 13 秒](http://127.0.0.1:8787/?course=damping) | [33 步](http://127.0.0.1:8787/slides.html?course=damping) | [damping/live](interactive-lecture/public/weblec/damping/live) |
| 9-7 电磁振荡 | [8 页 · 5 分 01 秒](http://127.0.0.1:8787/?course=emosc) | [27 步](http://127.0.0.1:8787/slides.html?course=emosc) | [emosc/live](interactive-lecture/public/weblec/emosc/live) |
| 9-8 非线性系统初步 | [11 页 · 6 分 36 秒](http://127.0.0.1:8787/?course=nonlinear) | [36 步](http://127.0.0.1:8787/slides.html?course=nonlinear) | [nonlinear/live](interactive-lecture/public/weblec/nonlinear/live) |
| 10-1 机械波的产生和传播 | [12 页 · 5 分 58 秒](http://127.0.0.1:8787/?course=kin10-1) | [35 步](http://127.0.0.1:8787/slides.html?course=kin10-1) | [kin10-1/live](interactive-lecture/public/weblec/kin10-1/live) |
| 10-2 平面简谐波的波函数 | [11 页 · 6 分 33 秒](http://127.0.0.1:8787/?course=kin10-2) | [38 步](http://127.0.0.1:8787/slides.html?course=kin10-2) | [kin10-2/live](interactive-lecture/public/weblec/kin10-2/live) |
| 10-3 波的能量与能流密度 | [11 页 · 6 分 56 秒](http://127.0.0.1:8787/?course=kin10-3) | [36 步](http://127.0.0.1:8787/slides.html?course=kin10-3) | [kin10-3/live](interactive-lecture/public/weblec/kin10-3/live) |
| 10-4 惠更斯原理、衍射与干涉 | [12 页 · 7 分 21 秒](http://127.0.0.1:8787/?course=kin10-4) | [40 步](http://127.0.0.1:8787/slides.html?course=kin10-4) | [kin10-4/live](interactive-lecture/public/weblec/kin10-4/live) |
| 10-5 驻波 | [11 页 · 6 分 03 秒](http://127.0.0.1:8787/?course=kin10-5) | [35 步](http://127.0.0.1:8787/slides.html?course=kin10-5) | [kin10-5/live](interactive-lecture/public/weblec/kin10-5/live) |
| 10-6 多普勒效应 | [11 页 · 6 分 38 秒](http://127.0.0.1:8787/?course=kin10-6) | [37 步](http://127.0.0.1:8787/slides.html?course=kin10-6) | [kin10-6/live](interactive-lecture/public/weblec/kin10-6/live) |
| 11-1 相干光 | [14 页 · 8 分 28 秒](http://127.0.0.1:8787/?course=opt11-1) | [45 步](http://127.0.0.1:8787/slides.html?course=opt11-1) | [opt11-1/live](interactive-lecture/public/weblec/opt11-1/live) |
| 11-2 杨氏双缝干涉与劳埃德镜 | [23 页 · 12 分 56 秒](http://127.0.0.1:8787/?course=opt11-2) | [73 步](http://127.0.0.1:8787/slides.html?course=opt11-2) | [opt11-2/live](interactive-lecture/public/weblec/opt11-2/live) |
| 11-3 薄膜干涉 | [16 页 · 9 分 20 秒](http://127.0.0.1:8787/?course=opt11-3) | [51 步](http://127.0.0.1:8787/slides.html?course=opt11-3) | [opt11-3/live](interactive-lecture/public/weblec/opt11-3/live) |
| 11-4 劈尖、牛顿环与迈克耳孙干涉仪 | [20 页 · 12 分 04 秒](http://127.0.0.1:8787/?course=opt11-4) | [67 步](http://127.0.0.1:8787/slides.html?course=opt11-4) | [opt11-4/live](interactive-lecture/public/weblec/opt11-4/live) |
| 11-5 光的衍射 | [9 页 · 5 分 33 秒](http://127.0.0.1:8787/?course=opt11-5) | [29 步](http://127.0.0.1:8787/slides.html?course=opt11-5) | [opt11-5/live](interactive-lecture/public/weblec/opt11-5/live) |
| 11-6 夫琅禾费单缝衍射 | [16 页 · 9 分 02 秒](http://127.0.0.1:8787/?course=opt11-6) | [48 步](http://127.0.0.1:8787/slides.html?course=opt11-6) | [opt11-6/live](interactive-lecture/public/weblec/opt11-6/live) |
| 11-7 圆孔衍射与光学仪器的分辨率 | [14 页 · 7 分 58 秒](http://127.0.0.1:8787/?course=opt11-7) | [44 步](http://127.0.0.1:8787/slides.html?course=opt11-7) | [opt11-7/live](interactive-lecture/public/weblec/opt11-7/live) |
| 11-8 衍射光栅 | [19 页 · 8 分 33 秒](http://127.0.0.1:8787/?course=opt11-8) | [58 步](http://127.0.0.1:8787/slides.html?course=opt11-8) | [opt11-8/live](interactive-lecture/public/weblec/opt11-8/live) |
| 11-9 光的偏振性与马吕斯定律 | [13 页 · 6 分 44 秒](http://127.0.0.1:8787/?course=opt11-9) | [42 步](http://127.0.0.1:8787/slides.html?course=opt11-9) | [opt11-9/live](interactive-lecture/public/weblec/opt11-9/live) |
| 11-10 反射光和折射光的偏振 | [11 页 · 5 分 20 秒](http://127.0.0.1:8787/?course=opt11-10) | [33 步](http://127.0.0.1:8787/slides.html?course=opt11-10) | [opt11-10/live](interactive-lecture/public/weblec/opt11-10/live) |
| 11-11 双折射 | [10 页 · 5 分 05 秒](http://127.0.0.1:8787/?course=opt11-11) | [30 步](http://127.0.0.1:8787/slides.html?course=opt11-11) | [opt11-11/live](interactive-lecture/public/weblec/opt11-11/live) |
| 11-12 偏振光的干涉 | [11 页 · 5 分 46 秒](http://127.0.0.1:8787/?course=opt11-12) | [36 步](http://127.0.0.1:8787/slides.html?course=opt11-12) | [opt11-12/live](interactive-lecture/public/weblec/opt11-12/live) |
| 11-13 液晶与显示 | [10 页 · 5 分 18 秒](http://127.0.0.1:8787/?course=opt11-13) | [30 步](http://127.0.0.1:8787/slides.html?course=opt11-13) | [opt11-13/live](interactive-lecture/public/weblec/opt11-13/live) |
| 11-14 几何光学 | [13 页 · 6 分 51 秒](http://127.0.0.1:8787/?course=opt11-14) | [42 步](http://127.0.0.1:8787/slides.html?course=opt11-14) | [opt11-14/live](interactive-lecture/public/weblec/opt11-14/live) |
| 12-1 平衡态与理想气体物态方程 | [11 页 · 5 分 45 秒](http://127.0.0.1:8787/?course=kin12-1) | [35 步](http://127.0.0.1:8787/slides.html?course=kin12-1) | [kin12-1/live](interactive-lecture/public/weblec/kin12-1/live) |
| 12-2 物质的微观模型与统计规律 | [11 页 · 5 分 28 秒](http://127.0.0.1:8787/?course=kin12-2) | [31 步](http://127.0.0.1:8787/slides.html?course=kin12-2) | [kin12-2/live](interactive-lecture/public/weblec/kin12-2/live) |
| 12-3 理想气体的压强公式 | [9 页 · 4 分 56 秒](http://127.0.0.1:8787/?course=kin12-3) | [29 步](http://127.0.0.1:8787/slides.html?course=kin12-3) | [kin12-3/live](interactive-lecture/public/weblec/kin12-3/live) |
| 12-4 平均平动动能与温度 | [13 页 · 7 分 06 秒](http://127.0.0.1:8787/?course=kin12-4) | [43 步](http://127.0.0.1:8787/slides.html?course=kin12-4) | [kin12-4/live](interactive-lecture/public/weblec/kin12-4/live) |
| 12-5 能量均分定理与理想气体内能 | [11 页 · 5 分 33 秒](http://127.0.0.1:8787/?course=kin12-5) | [33 步](http://127.0.0.1:8787/slides.html?course=kin12-5) | [kin12-5/live](interactive-lecture/public/weblec/kin12-5/live) |
| 12-6 麦克斯韦气体分子速率分布律 | [11 页 · 5 分 41 秒](http://127.0.0.1:8787/?course=kin12-6) | [35 步](http://127.0.0.1:8787/slides.html?course=kin12-6) | [kin12-6/live](interactive-lecture/public/weblec/kin12-6/live) |
| 12-7 玻耳兹曼分布与等温气压公式 | [11 页 · 5 分 38 秒](http://127.0.0.1:8787/?course=kin12-7) | [34 步](http://127.0.0.1:8787/slides.html?course=kin12-7) | [kin12-7/live](interactive-lecture/public/weblec/kin12-7/live) |
| 12-8 分子平均碰撞频率与平均自由程 | [11 页 · 6 分 06 秒](http://127.0.0.1:8787/?course=kin12-8) | [36 步](http://127.0.0.1:8787/slides.html?course=kin12-8) | [kin12-8/live](interactive-lecture/public/weblec/kin12-8/live) |
| 12-9 气体的迁移现象 | [11 页 · 5 分 49 秒](http://127.0.0.1:8787/?course=kin12-9) | [34 步](http://127.0.0.1:8787/slides.html?course=kin12-9) | [kin12-9/live](interactive-lecture/public/weblec/kin12-9/live) |
| 12-10 实际气体的范德瓦耳斯方程 | [10 页 · 5 分 29 秒](http://127.0.0.1:8787/?course=kin12-10) | [30 步](http://127.0.0.1:8787/slides.html?course=kin12-10) | [kin12-10/live](interactive-lecture/public/weblec/kin12-10/live) |
| 13-1 准静态过程、功与热量 | [11 页 · 6 分 13 秒](http://127.0.0.1:8787/?course=kin13-1) | [34 步](http://127.0.0.1:8787/slides.html?course=kin13-1) | [kin13-1/live](interactive-lecture/public/weblec/kin13-1/live) |
| 13-2 热力学第一定律与内能 | [11 页 · 6 分 22 秒](http://127.0.0.1:8787/?course=kin13-2) | [33 步](http://127.0.0.1:8787/slides.html?course=kin13-2) | [kin13-2/live](interactive-lecture/public/weblec/kin13-2/live) |
| 13-3 等容过程、等压过程与摩尔热容 | [11 页 · 5 分 36 秒](http://127.0.0.1:8787/?course=kin13-3) | [34 步](http://127.0.0.1:8787/slides.html?course=kin13-3) | [kin13-3/live](interactive-lecture/public/weblec/kin13-3/live) |
| 13-4 等温、绝热与多方过程 | [14 页 · 7 分 58 秒](http://127.0.0.1:8787/?course=kin13-4) | [45 步](http://127.0.0.1:8787/slides.html?course=kin13-4) | [kin13-4/live](interactive-lecture/public/weblec/kin13-4/live) |
| 13-5 循环过程与卡诺循环 | [14 页 · 7 分 59 秒](http://127.0.0.1:8787/?course=kin13-5) | [46 步](http://127.0.0.1:8787/slides.html?course=kin13-5) | [kin13-5/live](interactive-lecture/public/weblec/kin13-5/live) |
| 13-6 热力学第二定律与卡诺定理 | [13 页 · 7 分 02 秒](http://127.0.0.1:8787/?course=kin13-6) | [41 步](http://127.0.0.1:8787/slides.html?course=kin13-6) | [kin13-6/live](interactive-lecture/public/weblec/kin13-6/live) |
| 13-7 熵与熵增加原理 | [14 页 · 8 分 27 秒](http://127.0.0.1:8787/?course=kin13-7) | [46 步](http://127.0.0.1:8787/slides.html?course=kin13-7) | [kin13-7/live](interactive-lecture/public/weblec/kin13-7/live) |
| 13-8 第二定律的统计意义 | [12 页 · 6 分 22 秒](http://127.0.0.1:8787/?course=kin13-8) | [35 步](http://127.0.0.1:8787/slides.html?course=kin13-8) | [kin13-8/live](interactive-lecture/public/weblec/kin13-8/live) |
| 13-9 信息熵简介 | [10 页 · 5 分 24 秒](http://127.0.0.1:8787/?course=kin13-9) | [31 步](http://127.0.0.1:8787/slides.html?course=kin13-9) | [kin13-9/live](interactive-lecture/public/weblec/kin13-9/live) |
| 14-1 伽利略变换与绝对时空观 | [11 页 · 5 分 49 秒](http://127.0.0.1:8787/?course=kin14-1) | [32 步](http://127.0.0.1:8787/slides.html?course=kin14-1) | [kin14-1/live](interactive-lecture/public/weblec/kin14-1/live) |
| 14-2 迈克耳孙–莫雷实验 | [9 页 · 4 分 46 秒](http://127.0.0.1:8787/?course=kin14-2) | [26 步](http://127.0.0.1:8787/slides.html?course=kin14-2) | [kin14-2/live](interactive-lecture/public/weblec/kin14-2/live) |
| 14-3 狭义相对论的基本原理与洛伦兹变换 | [10 页 · 5 分 17 秒](http://127.0.0.1:8787/?course=kin14-3) | [30 步](http://127.0.0.1:8787/slides.html?course=kin14-3) | [kin14-3/live](interactive-lecture/public/weblec/kin14-3/live) |
| 14-4 狭义相对论的时空观 | [12 页 · 6 分 09 秒](http://127.0.0.1:8787/?course=kin14-4) | [35 步](http://127.0.0.1:8787/slides.html?course=kin14-4) | [kin14-4/live](interactive-lecture/public/weblec/kin14-4/live) |
| 14-5 光的多普勒效应 | [10 页 · 5 分 15 秒](http://127.0.0.1:8787/?course=kin14-5) | [29 步](http://127.0.0.1:8787/slides.html?course=kin14-5) | [kin14-5/live](interactive-lecture/public/weblec/kin14-5/live) |
| 14-6 相对论性动量和能量 | [13 页 · 6 分 58 秒](http://127.0.0.1:8787/?course=kin14-6) | [38 步](http://127.0.0.1:8787/slides.html?course=kin14-6) | [kin14-6/live](interactive-lecture/public/weblec/kin14-6/live) |
| 14-7 等离子体与受控核聚变 | [8 页 · 4 分 21 秒](http://127.0.0.1:8787/?course=kin14-7) | [23 步](http://127.0.0.1:8787/slides.html?course=kin14-7) | [kin14-7/live](interactive-lecture/public/weblec/kin14-7/live) |
| 14-8 广义相对论简介 | [8 页 · 4 分 13 秒](http://127.0.0.1:8787/?course=kin14-8) | [23 步](http://127.0.0.1:8787/slides.html?course=kin14-8) | [kin14-8/live](interactive-lecture/public/weblec/kin14-8/live) |
| 15-1 黑体辐射与普朗克能量子假设 | [11 页 · 5 分 50 秒](http://127.0.0.1:8787/?course=kin15-1) | [33 步](http://127.0.0.1:8787/slides.html?course=kin15-1) | [kin15-1/live](interactive-lecture/public/weblec/kin15-1/live) |
| 15-2 光电效应与光的波粒二象性 | [11 页 · 6 分 14 秒](http://127.0.0.1:8787/?course=kin15-2) | [33 步](http://127.0.0.1:8787/slides.html?course=kin15-2) | [kin15-2/live](interactive-lecture/public/weblec/kin15-2/live) |
| 15-3 康普顿效应 | [10 页 · 5 分 54 秒](http://127.0.0.1:8787/?course=kin15-3) | [30 步](http://127.0.0.1:8787/slides.html?course=kin15-3) | [kin15-3/live](interactive-lecture/public/weblec/kin15-3/live) |
| 15-4 氢原子的玻尔理论 | [10 页 · 5 分 09 秒](http://127.0.0.1:8787/?course=kin15-4) | [29 步](http://127.0.0.1:8787/slides.html?course=kin15-4) | [kin15-4/live](interactive-lecture/public/weblec/kin15-4/live) |
| 15-5 弗兰克–赫兹实验 | [8 页 · 4 分 18 秒](http://127.0.0.1:8787/?course=kin15-5) | [23 步](http://127.0.0.1:8787/slides.html?course=kin15-5) | [kin15-5/live](interactive-lecture/public/weblec/kin15-5/live) |
| 15-6 德布罗意波与实物粒子的二象性 | [10 页 · 5 分 17 秒](http://127.0.0.1:8787/?course=kin15-6) | [29 步](http://127.0.0.1:8787/slides.html?course=kin15-6) | [kin15-6/live](interactive-lecture/public/weblec/kin15-6/live) |
| 15-7 不确定关系 | [9 页 · 4 分 32 秒](http://127.0.0.1:8787/?course=kin15-7) | [26 步](http://127.0.0.1:8787/slides.html?course=kin15-7) | [kin15-7/live](interactive-lecture/public/weblec/kin15-7/live) |
| 15-8 量子力学简介 | [11 页 · 5 分 59 秒](http://127.0.0.1:8787/?course=kin15-8) | [32 步](http://127.0.0.1:8787/slides.html?course=kin15-8) | [kin15-8/live](interactive-lecture/public/weblec/kin15-8/live) |
| 15-9 氢原子的量子理论简介 | [10 页 · 5 分 18 秒](http://127.0.0.1:8787/?course=kin15-9) | [30 步](http://127.0.0.1:8787/slides.html?course=kin15-9) | [kin15-9/live](interactive-lecture/public/weblec/kin15-9/live) |
| 15-10 多电子原子中的电子分布 | [8 页 · 4 分 06 秒](http://127.0.0.1:8787/?course=kin15-10) | [23 步](http://127.0.0.1:8787/slides.html?course=kin15-10) | [kin15-10/live](interactive-lecture/public/weblec/kin15-10/live) |
| 15-11 激光 | [9 页 · 4 分 54 秒](http://127.0.0.1:8787/?course=kin15-11) | [26 步](http://127.0.0.1:8787/slides.html?course=kin15-11) | [kin15-11/live](interactive-lecture/public/weblec/kin15-11/live) |
| 15-12 半导体 | [8 页 · 4 分 22 秒](http://127.0.0.1:8787/?course=kin15-12) | [23 步](http://127.0.0.1:8787/slides.html?course=kin15-12) | [kin15-12/live](interactive-lecture/public/weblec/kin15-12/live) |
| 15-13 超导电性 | [7 页 · 3 分 51 秒](http://127.0.0.1:8787/?course=kin15-13) | [20 步](http://127.0.0.1:8787/slides.html?course=kin15-13) | [kin15-13/live](interactive-lecture/public/weblec/kin15-13/live) |
| 15-14 扫描隧穿显微镜 | [8 页 · 4 分 03 秒](http://127.0.0.1:8787/?course=kin15-14) | [23 步](http://127.0.0.1:8787/slides.html?course=kin15-14) | [kin15-14/live](interactive-lecture/public/weblec/kin15-14/live) |
| 15-15 纳米材料简介 | [8 页 · 4 分 21 秒](http://127.0.0.1:8787/?course=kin15-15) | [23 步](http://127.0.0.1:8787/slides.html?course=kin15-15) | [kin15-15/live](interactive-lecture/public/weblec/kin15-15/live) |
| 16-1 原子核的基本性质和规律 | [12 页 · 6 分 29 秒](http://127.0.0.1:8787/?course=kin16-1) | [35 步](http://127.0.0.1:8787/slides.html?course=kin16-1) | [kin16-1/live](interactive-lecture/public/weblec/kin16-1/live) |
| 16-2 粒子的相互作用与分类 | [9 页 · 5 分 05 秒](http://127.0.0.1:8787/?course=kin16-2) | [26 步](http://127.0.0.1:8787/slides.html?course=kin16-2) | [kin16-2/live](interactive-lecture/public/weblec/kin16-2/live) |
| 16-3 守恒量、对称性与标准模型 | [8 页 · 4 分 47 秒](http://127.0.0.1:8787/?course=kin16-3) | [24 步](http://127.0.0.1:8787/slides.html?course=kin16-3) | [kin16-3/live](interactive-lecture/public/weblec/kin16-3/live) |

其余课节沿用仓库已有的入口。上文的全课程放映记录和离线文件对应教师制作环境。

**交互课堂与授课幻灯片以 5-3 为质量样板。** 新版 9-1 展示如何将同样的讲解深度、分步推导、可操作图示和配音质量用于另一个主题。课本、实验、习题与教案共同服务于学生能独立解决的新问题。

| 要做的事 | 从这里开始 |
| --- | --- |
| 给 Codex 一个新任务或接续制作 | [项目指令](AGENTS.md) · [逐讲执行计划与可复制指令](docs/interactive-lecture-upgrade.md) |
| 看一讲的教学结构和验收条件 | [制作方案 PDF](docs/大学物理交互课堂制作方案.pdf) · [可编辑源稿](docs/大学物理交互课堂制作方案.tex) · [验收标准](docs/课程质量工程.md) |
| 找旧稿、重做声音与图示、接入默认入口 | [课程制作工厂](lecture_factory/README.md) · [学生课堂逐讲进度](docs/lecture-narration-task.md) · [网页课堂维护](interactive-lecture/README.md) |
| 备课、布置作业、复盘下一次课 | [逐讲备课](docs/lecture-guide.md) · [课本与习题](docs/textbook-review.md) · [班级与学期](docs/classroom.md) · [3D 实验](docs/3d-experiment-production.md) |

例如，在学生版 9-1 中，先问两张照片能否区分小球的运动状态。教师版可以停在同一位置，请全班判断速度方向，再放出位移曲线。两端的物理事实一致，讲授节奏分别设计。

**热学与教学节段专题**　打开[热学 §4.6](http://8.134.180.157:8080/?course=td-c04-s06&derive=16)，用活塞判断气体降温时能否吸热。再试[专题 5](http://8.134.180.157:8080/?course=sp5)，调节孔径，看两颗星何时能分开。教师可查[热学逐讲备课](docs/series-thermal.md)、[八讲专题与复测](docs/series-special.md)和[放映操作](docs/series-projection.md)。

[公开站](http://8.134.180.157:8080/)可直接使用新版 47 讲。下载后可用 `npm start` 启动同版主站，详见[重建与验证](docs/series-upgrade.md#复查与恢复)。

**热学本机课堂**　[启动与授课说明](interactive-lecture/README.md#热学本机课堂)包含六章入口、第三章分组自学、逐步推导、3D 实验、按周备课、手动放映、学生讲义和教师手册。[第六章物态及其相变](interactive-lecture/README.md#第六章--物态及其相变)按教学日历第 15、16 周授课。[全课核对记录](docs/thermodynamics-review.md)列出原日历与课件的对应关系、各章可复算的实验和本机检查方法。

**版权与使用：** Copyright © 2026 操宣敏（GitHub：[bibibibibibibibi](https://github.com/bibibibibibibibi)）。保留依法享有的权利；授权联系：[caoxuanmin@qq.com](mailto:caoxuanmin@qq.com)。原创成果的使用范围见 [LICENSE](LICENSE) 和 [版权说明](docs/copyright.md)；第三方内容按各自适用许可或授权处理，见 [第三方说明](docs/third-party-notices.md)。

---

## 在线 Demo

**2027-01-01 公开课网站**　大学物理 128 讲、分析力学 1 讲，另有热学 39 讲和教学节段专题 8 讲供预览。

| 入口 | 在线地址 |
| --- | --- |
| 全部课程 | [打开课程列表](http://8.134.180.157:8080/) |
| 大学物理 | [128 讲交互课堂与授课幻灯片](http://8.134.180.157:8080/?menu=physics) |
| 热学预览 | [六章 39 讲](http://8.134.180.157:8080/?menu=thermodynamics&chapter=1) · [按周学习计划](http://8.134.180.157:8080/thermodynamics/index.html?mode=plan) |
| 教学节段专题预览 | [8 讲专题目录](http://8.134.180.157:8080/?menu=special) |
| 分析力学课程目录 | [第二章 拉格朗日方程](http://8.134.180.157:8080/?menu=analytical) |
| 分析力学交互课堂 | [有声课堂与互动活动](http://8.134.180.157:8080/?course=analytical-mechanics) |
| 分析力学教师幻灯片 | [网页版放映与批注](http://8.134.180.157:8080/slides.html?course=analytical-mechanics) |

大学物理可从小节进入导学与交互课堂，在「资料」中打开教师放映。分析力学 Demo 含 33 页主课和 3 次暂停活动，实测音轨 42:17.6，加活动预算 8 分钟，标准流程约 **50:17.6**。

在线 Demo 使用内置离线答疑库，未启用在线大模型服务；教师幻灯片供手动放映，不带配音。当前入口使用 HTTP，服务器部署仅包含正式运行资源和必要许可文件，已关闭开发检查与版式质检入口。发布范围与技术核验见[在线发布说明](docs/repository-storage.md)。

---

## 产物说明（源码与发布包）

| 入口或目录 | 是什么 | 怎么用 |
| --- | --- | --- |
| [在线 Demo](http://8.134.180.157:8080/) | **服务器使用版**，含 129 讲和 47 讲预览 | 浏览器直接访问，无需本地启动，答疑使用内置离线库 |
| `interactive-lecture/dist/` | **本地课堂部署版**，由源码构建，在 Release ZIP 中分发，不再重复提交 | 下载发布 ZIP 后，Windows 双击 `启动交互课堂-win.bat`、Mac 双击 `启动交互课堂-mac.command`；开发者也可用 `npm run build` 生成。不能双击 index.html |
| `interactive-lecture/slides-export/` | **本地静态导出**，不再重复提交内联媒体与字体 | 可随发布 ZIP 分发；第九章单文件可双击，专题媒体版通过本地 HTTP 服务使用 |
| `src/`、`public/`、课程源稿、配置与工具 | GitHub 源码及必要运行资源 | 克隆后在 `interactive-lecture/` 执行 `npm ci`，可开发或构建，不必重新配音 |

**已有发布版本可下载 Release ZIP；开发或尚无发布附件时克隆源码构建。** 页音频、原 PPT 提取材料与历史审阅素材本地保留，退出 Git 跟踪；来源和时间轴元数据仍入库。具体范围、发布与恢复方式见 [仓库资源与发布包](docs/repository-storage.md)。

---

## 目录

- [制作大学物理教学材料](#制作大学物理教学材料)
- [在线 Demo](#在线-demo)
- [产物说明](#产物说明源码与发布包)
- [快速开始](#快速开始)
- [目录结构](#目录结构)
- [做一门新课的完整流程](#做一门新课的完整流程)
- [日常使用命令](#日常使用命令)
- [课件数据规范](#课件数据规范)
- [已固化的视觉/交互标准](#已固化的视觉交互标准)
- [规范校验器](#规范校验器)
- [多课并存与课程参数化](#多课并存与课程参数化)
- [批注闭环](#批注闭环)
- [环境准备与迁移](#环境准备与迁移)
- [Windows 与 Mac 共用项目](#windows-与-mac-共用项目)
- [版本控制约定](#版本控制约定)
- [故障排查](#故障排查)

---

## 快速开始

查看全部 128 讲，请从本机 [大学物理目录](http://127.0.0.1:8787/?menu=physics) 进入。教师通过“资料 → 授课幻灯片”放映。学生选择“交互课堂”。线上 Demo 与本机安装的内容可能不同。

- 已有本机课堂时，按 [启动说明](docs/classroom.md#启动带后台的网站) 使用已有数据库和网站目录。班级、作业与讨论需要课程服务。
- 仅开发网页时，在 `interactive-lecture/` 执行 `npm run dev`，以终端输出的地址为准。新环境先按锁文件安装依赖。开发站、教师放映单文件和带班级后台的默认站需分别检查。
- 制作与验收从 [逐讲计划](docs/interactive-lecture-upgrade.md) 开始。新版放映、离线文件和检查命令见 [网页课堂说明](interactive-lecture/README.md#大学物理授课幻灯片)。

第九章的课程标识包括 **shm**（9-1 简谐振动）、**rotvec**（9-2 旋转矢量）、**pendulum**（9-3 单摆和复摆）、
**energy**（9-4 简谐振动的能量）、**compose**（9-5 简谐振动的合成）、
**damping**（9-6 阻尼振动 受迫振动 共振）、**emosc**（9-7 电磁振荡）、
**nonlinear**（9-8 简述非线性系统，11 页，约 6 分钟）。第九章完结。
专题系列入口为 `/?menu=special`，清单在 `public/weblec/courses_special.json`，包含 **sp1–sp8** 八个学时，**8个交互课堂入口均已开放**。各课已有真实配音及范围明确的统一技术复核；全课人工完整听感和最终教师教学核准仍待确认。**sp1修订版**为17页、170句Yunxi配音，真实音轨19分15.108秒；原PPT内容/任务、物理与媒体已独立复核，字幕、5题、3模拟、2视频、热点、全屏和两静态入口已验；用户原有浏览器已刷新，从目录进入并真实播放/暂停。**sp3**为25页、20分43.436秒，原用户环境的局部播放记录仍保留其原范围。不能把菜单可见、技术通过或局部播放等同于完整人工教学交付。逐课事实、根因和下一批方案见 [专题系列复盘](docs/special-series-review.md)；执行规则、单课清单与子任务/中央模板统一见 [专题制作规范](lecture_factory/专题课件制作经验.md)。各课静态入口由 `slidesUrl` 指定，含模拟/视频使用本地HTTP服务；sp1旧纠错静态书签也已接到当前修订稿，原文件保留。
sp2 修订版为 21 页、实测 21 分 03 秒，包含 4 道随堂选择题、源课件实验视频和开关／铜管两个可操作模拟；交互入口 `/?course=sp2`，教师放映入口 `slides.html?course=sp2`。导出文件 `slides-export/大学物理-电磁感应定律-幻灯片-HTTP.html` 内联公式、字体和图片，视频及模拟通过 `/weblec/sp2/` 加载，须走 HTTP。创作与重建说明见 `lecture_factory/courses_web/sp2/README.md`。
课前数学基础另有 **pre_vector**《0-1 矢量代数》（19 页），入口 `/?menu=foundation`；第 5、6、11、12 页带可拖动矢量实验，第 4、9、13、19 页有课堂互动题。目前交互课堂使用 `zh-CN-YunxiNeural` 配音。嵌入实验依赖 HTTP 服务，静态放映请打开 `slides.html?course=pre_vector`。

修改讲稿后，先运行 `lecture_factory/courses_web/pre_vector/author.py`，再从项目根目录运行 `.venv/bin/python lecture_factory/courses_web/pre_vector/make_audio_neural.py --pages 1`（把 `1` 换成改动页；省略 `--pages` 则生成全部 19 页）。需先在 `interactive-lecture/` 运行 `npm ci`，并保持联网。脚本把 24 kHz／96 kbps 单声道 MP3、逐句时间轴暂存到 `.local-backups/pre-vector-neural-stage/`，不会直接覆盖当前课堂；可用 `--volume '+30%'` 和 `--output-dir` 调整。试听后，备份并将暂存目录内对应页的 `audio/page<n>.mp3` 和 `page<n>.times.json` **一起**复制到 `lecture_factory/courses_web/pre_vector/`，再运行 `.venv/bin/python lecture_factory/build_web.py lecture_factory/courses_web/pre_vector`，最后在 `interactive-lecture/` 运行 `npm run build`。原 Mac 系统语音脚本 `make_audio_mac.py` 可用于离线配音，但音色不同。

分析力学课程《第二章 拉格朗日方程》依据 2026-10-09 新版 PPT 重制，入口 `/?menu=analytical`，有声课堂 `/?course=analytical-mechanics`。主课 33 页、3 个必要活动，完整推导拉格朗日方程，并完整求解有质量滑轮 Atwood 机。实测音轨 42:17.6，其中正文语音片段 39:43.7、正常过渡 2:33.9；活动独立暂停 8:00，标准流程合计 50:17.6。学生页面与配音直接讲解物理，来源对应仅保留在教师审阅材料；新增约束坐标和虚位移专用图、彩色动能推导，活动题卡已按投影调整字号，33 页终态呈现及三次活动阅读流程已检查。课后拓展另列文档，无配音、不计主课时长。教师手动放映入口 `slides.html?course=analytical-mechanics`；`slides-export/分析力学-拉格朗日方程-交互放映.html` 内联公式、图示与交互，供教师手动讲授，不含配音，尚未完成双击运行验证。完整教师听审、最终版本连续播放与人工完整试讲尚未完成；浏览器播放/暂停、跳页、活动和教师放映流程已检查，具体范围见本课核验记录。讲稿、安排、物理核验、运行核验、纠错、源页对应和重建方法见 [本课说明](lecture_factory/courses_web/analytical-mechanics/README.md)。

## 目录结构

```
.
├── interactive-lecture/          # 网页应用（React + Vite + Tailwind）
│   ├── public/
│   │   ├── weblec/<课名>/        # 课件产物：weblec.json / audio.mp3 / logo.png / 插图
│   │   ├── weblec/courses.json   # 课程清单（课程列表页数据源）
│   │   └── poses/<角色>/         # 卡通讲师姿态图（全部课程共用）
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Home.tsx          # 交互课堂主页（无 ?course= 时显示课程列表）
│   │   │   ├── CourseMenu.tsx    # 课程列表页
│   │   │   └── SlidesOnly.tsx    # 授课幻灯片页（含批注系统）
│   │   ├── components/lecture/   # 渲染组件库（两个产品共用）
│   │   │   ├── SlideStage.tsx    # 舞台引擎 + Element 渲染器
│   │   │   ├── diagrams.tsx      # SVG 图示库（弹簧振子、三曲线等）
│   │   │   ├── Teacher.tsx       # 卡通讲师（可切换/可拖动/姿态机）
│   │   │   └── Sidebar.tsx 等    # 右栏字幕 + AI 答疑
│   │   └── lib/
│   │       ├── course.ts         # 课程参数化（?course=<课名>）
│   │       ├── weblec.ts         # 课件数据类型定义
│   │       └── qa.ts             # 答疑（在线 AI + 离线预设库）
│   ├── slides.html               # 授课幻灯片入口
│   ├── dist/                     # 本地部署产品，Release ZIP 分发，不入 Git
│   ├── slides-export/            # 本地静态导出，不入 Git
│   ├── scripts/copy-launchers.mjs # 两个平台共用的启动器复制脚本
│   └── vite.slides.config.ts     # 单文件构建配置（单 chunk + 字体内联）
│
├── lecture_factory/              # 课程工厂（全部脚本，0 token）
│   ├── new_webcourse.py          # 新课骨架脚手架
│   ├── web_author.py             # 创作共享库（元素函数/配色/约定）
│   ├── build_web.py              # 构建：TTS + 音频合并 + weblec.json + 自动校验
│   ├── validate_weblec.py        # 规范校验器（构建后自动跑，也可独立用）
│   ├── export_slides.py          # 单文件幻灯片导出（--build 一条命令）
│   ├── gen_audio.py              # 逐句 TTS + 句级时间轴
│   ├── style.json                # 音色/角色配置
│   ├── courses_web/<课名>/       # 源稿、素材、时间/来源元数据；页 MP3 与原始提取材料本地保留
│   └── README.md                 # 工厂细粒度约定
│
├── AGENTS.md                     # 课程制作与验收的项目级指令
├── docs/                         # 逐讲执行计划、制作方案、验收标准和备课记录
├── .github/workflows/             # Windows/macOS自动验证配置
├── work/                         # 候选、构建缓存、QA证据、整理保留记录和服务PID（不入Git）
├── tools/                        # 可放本机 Tectonic：Windows .exe、Mac 无后缀
├── export_ppt_win.ps1            # Windows PowerPoint COM 导出原 PPT 的图片/备注/PPTX
├── export_pdf_mac.py             # Mac 流程：PowerPoint 导出 PDF 后转逐页 PNG
├── parse_pptx.py / extract_geometry.py  # 两个平台共用的 PPTX 动画与形状解析
└── 待处理/                       # 归档区（.gitignore 排除）：旧视频方案、中间产物、
                                #   调试图、9-1~9-4 源 PPT 与分析产物、logo 源图
```

## 做一门新课的完整流程

新建与升级均执行 [逐讲计划](docs/interactive-lecture-upgrade.md) 的九步。先查现用版和资料，核实物理，组织学生的推理，设计画面，分别编排自学与授课，制作同步音频，接通学期任务，验收后按要求切换，最后用复测改进讲法。按 [验收标准](docs/课程质量工程.md) 判断是否达标。

**以下保留以 9-2 旋转矢量为例的早期九环命令，供维护原 PPT 课件时查阅。** 这些工具能恢复原素材、步序和旧导出。新版 5-3 与 9-1 有独立的学生画面、配套音轨和教师步骤。直接运行旧构建命令可能写入正式目录，旧语音配置也可能调用外部服务。先检查目标和输入，隔离制作。涉及外发、提交或推送时遵守本次任务的授权范围。

专题系列的专用流程见 [专题规范](lecture_factory/专题课件制作经验.md)。`qa=1` 只用于诊断，正式播放测试不带 `qa` 参数。

| 当前任务 | 沿用哪些原材料 | 怎样达到 5-3 的标准 |
| --- | --- | --- |
| 备课 | 教材、原图、讲稿、批注和历次勘误 | 先复算，再确立一个让学生动手或读图才能回答的问题。 |
| 学生课堂 | 可编辑公式、网页图形、原交互和题目 | 同步讲解、动画与字幕，作答前停顿，错答有可继续的反馈。 |
| 教师放映 | 学科模型、符号和授课记录 | 单独安排可调演示、板书和追问，投影无录音、无字幕。 |
| 课后与下一学期 | 班级教案、选题、作业和复测 | 用学生的解释找出薄弱的一步，换条件复测并记录改进。 |

<details>
<summary>维护原版课件时展开九环命令与 9-2 示例</summary>

### 第 1 环　PPT 解析

```powershell
# Windows：原 PPT 逐页导出 PNG（调本机 PowerPoint）
powershell -File export_ppt_win.ps1 <PPT路径>
```

Mac：先在 PowerPoint 中把源文件导出为 **PDF，布局选择幻灯片（非讲义或备注页）**，
再运行以下命令。需要 Poppler 的 `pdftoppm`；若使用 Homebrew，可通过
`brew install poppler` 安装，也可用 `--pdftoppm /完整路径/pdftoppm` 指定已有工具。

```bash
python export_pdf_mac.py "课程.pdf" "课程图片"
# → 课程图片/slide_01.png、slide_02.png …；宽 1920，保持原比例
```

默认拒绝覆盖已有图片；确认需要重导出时加 `--overwrite`，若旧目录有多余页请改用新目录。
PDF 只提供静态视觉基准，不包含动画步序和备注。若原文件是 `.ppt`，请先在 PowerPoint
另存为 `.pptx`，再在两种系统上运行相同的解析命令：

```bash
python parse_pptx.py <PPT路径>        # 点击动画步序 → ppt_structure.json
python extract_geometry.py <PPT路径>  # 形状坐标尺寸 → ppt_geometry.json
```

保留原稿画面、媒体和出现顺序，逐项核查内容有无遗漏。新版按学生的推理需要重排。

### 第 2 环　脚手架建课

```bash
python lecture_factory/new_webcourse.py 旋转矢量
# → courses_web/旋转矢量/author.py（带示例页与约定注释）+ assets/
```

### 第 3 环　原版内容创作

编辑 `courses_web/旋转矢量/author.py`，每页写两块：

- **elements**：用 `web_author.py` 的函数摆元素（`text/tex/box/table/img/diagram`），
  坐标参考第 1 环的 PPT 几何，每个元素定 `step`（对应 PPT 点击动画的第几步）；
- **narration**：口语讲稿，`[[n]]` 标记放在关键词**紧前面**；**不同步骤拆到不同句子**
  （同句多标记会共享配音时刻导致步进重合）。

三个教学决策：每页挑 2–4 个核心知识点设 `hotspot` + 预设问答（学生点击提问）；
每页至多 3 个最重要概念标 `important`（激光红线）；复制 `logo.png` 到
`interactive-lecture/public/weblec/旋转矢量/`。

新物理场景的图示（如旋转矢量）在 `diagrams.tsx` 加 SVG 组件——一次性投入，进库复用。

```bash
python courses_web/旋转矢量/author.py   # 生成 slides.json
```

### 第 4 环　原版构建与语音合成

```bash
python lecture_factory/build_web.py courses_web/旋转矢量
```

自动完成：逐句 TTS（音色按 `style.json` 角色配置；缓存到 `课程/audio/`，**改稿只重配改动页**）
→ `[[n]]` 按句内字符比例换算成 `stepTimes` 绝对时刻 → ffmpeg 合并 `audio.mp3`
→ 输出 `weblec.json` 到 `public/weblec/旋转矢量/` → **末尾自动跑规范校验**。

### 第 5 环　登记课程

`interactive-lecture/public/weblec/courses.json` 加一行：

```json
{ "id": "旋转矢量", "title": "9-2 旋转矢量", "desc": "第九章 振动 · 约 X 分钟" }
```

### 第 6 环　原版双入口检查

1. **版式质检（0 token，必做）**：交互课堂地址栏加 `&qa=1` 自动巡检全部页面
   （重叠/出界/文字进图区/框体松紧），**修到 0 个问题才算过**；
   「文本框过宽(参考)」不影响显示（已自适应），可选收；
2. 交互课堂 `/?course=<课名>`：逐页核对版式、公式、步进节奏、激光点位置、
   红线条数、字幕、小人姿态；点热点试 AI 答疑；
3. 静态页 `/slides.html?course=<课名>`：步进、动画图示在动、批注可用；
4. 发现问题回 `author.py` 改 → 重跑第 4 环（TTS 缓存保证只重配改动页）→
   再跑 qa=1 确认清零。

### 第 7 环　单文件导出

```bash
python lecture_factory/export_slides.py --build --course 旋转矢量
# → interactive-lecture/slides-export/大学物理-<标题>-幻灯片.html
```

### 第 8 环　源码同步与产品打包

每次课程定稿后，同步课程源稿、必要的正式 public 资源、应用代码及文档。
部署目录和静态导出由源码重建，保持在本地或作为 Release 附件分发，不重复提交到 Git。不得以重建或提交代替课程教学验收：

```bash
cd interactive-lecture && npm run build && cd ..   # 重建 dist/（交互课堂部署版）
python lecture_factory/export_slides.py --build --course <课名>  # 仅重导出本次课程
python -B interactive-lecture/scripts/check-release.py --no-git-check
# 核对改动清单后只暂存本次正式范围
git add <核准的路径>
python -B interactive-lecture/scripts/check-release.py --check-index
git commit -m "课程: …"
git push origin main
```

- `interactive-lecture/dist/`：交互课堂部署版，拷到任意静态服务器即跑；
- `interactive-lecture/slides-export/`：本地单文件幻灯片，可随 Release ZIP 分发；
- `dist/` 与 `slides-export/` 由 `.gitignore` 排除。不要强制添加生成产品；用 `python -B interactive-lecture/scripts/package-release.py --build` 在 `work/releases/` 中打包；
- 本地启动器母版在 `lecture_factory/assets/launcher/`：Windows 使用 `启动交互课堂-win.bat` + `serve-win.ps1`，
  Mac 使用 `启动交互课堂-mac.command` + `serve-mac.py`。`npm run build` 后由 Node `postbuild` 脚本统一拷入 dist，
  无需 Windows 的 `xcopy`；发布时保留全部启动器文件。Vite设置 `emptyOutDir:false`，启动器复制保留旧名称，避免构建永久删除旧资源；这不等于整课多文件事务或统一发布锁，专题仍须隔离候选、串行集成和失败回滚。

### 第 9 环　交付与课后闭环

交付课堂链接 + 单文件。课上用静态页批注（A 键）→ 课后「导出批注」得到 JSON
（每笔自动标注圈住了哪个元素）→ 回改数据源 → 重跑第 4、7 环。

</details>

## 日常使用命令

先确认制作目标和写入路径。表中的工厂命令维护旧课件，新版学生课堂请查 [接入与复验](interactive-lecture/README.md#大学物理课件接入)。制作候选期间保留可用的原入口。

| 目的 | 命令 |
| --- | --- |
| 启动开发服务 | `cd interactive-lecture && npm run dev` |
| 构建原版课件 | `python lecture_factory/build_web.py courses_web/<课名>` |
| 校验原版课件 | `python lecture_factory/validate_weblec.py <课名>` |
| 导出原版单文件幻灯片 | `python lecture_factory/export_slides.py --build --course <课名>` |
| 类型检查 | `cd interactive-lecture && npx tsc --noEmit -p tsconfig.app.json` |
| 生产构建（应用） | `cd interactive-lecture && npm run build` |
| 编译方案文档 | `cd docs && ../tools/tectonic.exe -X compile 大学物理交互课堂制作方案.tex` |

**原版工厂改稿**　先保留当前候选及其版本绑定，再改 `author.py` 并生成 `slides.json`。
逐句核对讲稿、声音参数、MP3 与 times 的签名；在本课暂存目录重配确有变化的句子，
同步重建受影响页、整轨、字幕、步进和题卡时刻。缓存不成对、文字不符或实际留白不足时应拒绝复用，
不能按旧页码或句下标强行套用，也不能以删除缓存代替版本检查。
网页课程的 times 通常位于 `courses_web/<课>/page<n>.times.json`，以本课实际管线为准。
暂存候选验收后由集成负责人增量替换正式成果；确需删除文件时使用系统回收站。
专题课按 [专题制作规则与交接清单](lecture_factory/专题课件制作经验.md) 执行，外发配音先核对已有授权范围。

**讲稿写作的语义词约定**（小人姿态由讲稿文本驱动，见「课件数据规范」小人姿态行）：
设问句结尾写「？」、结论句写「所以/得到/也就是说」、引导句写「想一想/不妨」、推演句写「推导/代入/写成」。
校验器对四类语义词设下限（提问≥2、结论≥3、思考≥2、推演≥1，按整课字幕统计），
这些警告只提示旧版角色的动作触发情况。新讲稿按讲解需要措辞，不为达到词频指标补词。

## 课件数据规范

下文列出旧课件的公共字段。使用新版学生课堂时，先查 [音轨、画面和教师步骤的对应关系](interactive-lecture/README.md#大学物理课件接入)。

`weblec.json` 保存播放数据。新版还依赖讲解段、场景、教师课件及相互定位的映射。常见字段如下。

| 字段 | 说明 |
| --- | --- |
| `title/nav/footer` | 课程标题、页眉导航、页脚 |
| `character/characters` | 默认卡通讲师与可切换角色表 |
| `logoScale` | 可选：logo 缩放（默认 1；9-1/9-2 均用 0.67），author.py 的 doc 里设置、构建时透传 |
| `duration` | 整课时长（秒），由合并音频实测 |
| `slides[]` | 页面数组：`elements`（元素 + `step` 步序）、`bullets`（要点 + 热点/问答）、`stepTimes`、`t_start/t_end`、`laser` |
| `subtitles[]` | 句级字幕（起止时刻 + 文本） |

页面为 1920×1080 设计坐标，元素类型：`text`（富文本，行内公式 `$...$`）、
`tex`（KaTeX 整行公式）、`box`（色块容器）、`table`（网格表格）、
`diagram`（SVG 图示组件，动画由时钟推导相位）、`img`（图片）。
原版按元素的 `step` 揭示。新版放映独立编排教师步骤，与学生讲解段建立对应关系。

## 已固化的视觉/交互标准

新版以 [5-3 与 9-1 的对照要求](docs/interactive-lecture-upgrade.md) 为准。下表说明旧版播放器的元素定位、角色、激光和计时规则。保留旧版功能时查阅 [工厂技术说明](lecture_factory/README.md)。

| 标准 | 规则 |
| --- | --- |
| 步进标记 | `[[n]]` 放关键词紧前面；不同步拆不同句 |
| 激光点 | 知识点元素底边往下 12px（正下方紧邻） |
| 下划红线 | `important` 元素被指点时起 10 秒，每页最多 3 条 |
| 时间轴效果 | **一律纯派生**：由当前播放时刻直接算出（如红线 = 激光时刻起 10 秒窗口），禁止状态累积——否则拖进度条/回跳/重放必出残留错乱 |
| 矢量符号 | 用 `diagrams.tsx` 的 `Vec` 组件；禁止组合字符（缺字体显方框） |
| 曲线图 | 关于横轴对称，A/−A 虚线贴波峰波谷，周期标注落在一个周期正下方 |
| 图片元素 | 充满 w×h 框（contain）；白底图先转透明 |
| 页脚/页码 | z-index 20 + 白底圆角衬，任何内容遮不住 |
| 文字颜色 | 舞台容器默认 `#111` |
| logo | 每课 `logo.png`，左上角 270×116 乘以 `logoScale`（默认 1，现有课程 0.67） |
| 图上叠加标注 | 故意的图内文字/公式标注（如图角公式牌）加 `overlay=True`，质检器跳过它与图的重叠检查 |
| SVG 图示坐标 | 所有绘制内容必须收在 viewBox 内（质检按未裁剪几何量测，越界即报「文字进图区」）；`OmegaArrow`/`ArcLine` 用**负角度**画上方（屏幕坐标 y 向下） |
| 章节导航 | 默认收起；页码指示器是可点按钮（点它展开/收起，跳页后自动收起）。其文本格式 `id/总数 标题` 被质检器 `pageShown` 依赖，不能改格式 |
| 小人姿态 | 9 基础 + 7 激光变体，立绘在 `public/poses/<角色>/pose_<名>.png`（1200×1500 透明底，三角色同名同义）。**入库前必须归一大小**：新姿态图用 `tools/normalize_poses.py` 的缩放表统一（脚底对齐角色基线 aqiang/zhongshan=1410、professor=1499，比例用 `tools/pose_compare.py` 的红绿叠图人工核定）——不同批次的立绘原始比例不同，不归一会换姿态忽大忽小。激光变体按方位/距离确定性选择（`Teacher.tsx`：高低位按 dy 五档、远指 dx>舞台宽一半、同点指 4 秒画圈——**全部纯派生，禁止组件内定时器**）；新角色按同名 16 张补齐即可即插即用。**姿态语义驱动，不做强制轮换**：没有语义触发时保持讲解姿态，非语义动作只有激光指点、页尾收束（思考/点头）。**语义映射**（`Home.tsx`）：语义词按句内字符位置比例插值出「被说出的时刻」（与构建器步进时刻同算法），说到才换动作不抢拍，句尾剩余 >1.5s 才触发。摊手=提出问题（句尾问号整句触发，或含 为什么/怎么办/如何 等）、指天=得出结论（含 所以/因此/得到/可见/也就是说/结论 等，优先级高于板书）、思考=引导思考（含 想一想/不妨/考虑 等）、板书=推导演算（含 推导/公式/代入/展开/写成 等）；讲稿写作时让语气词落在对应句子里，小人动作自然贴合内容。**emphasis（双手举过头）不进常规轮换**，只在特殊节点出现：整课收尾最后 6 秒，或 important 难点激光刚收笔的 1.8 秒内。激光光点与画圈姿态联动：同一 `elapsed>4` 信号下光点绕目标点转小圈（CSS rotate，半径 34 设计坐标、1.6s 周期），姿态画圈时光点必在画圈 |
| 框体宽度 | `box` 容器内边距 20px/边（共 40）：**声明宽 = 文字净宽 + 40 + 视觉余量（≥30）**。文字净宽估算：汉字/全角标点按 **1.0em**（44 号 ≈44px/字，曾按 34px 估导致 9-1 P5 溢出返工两次），ASCII ≈0.5em、空格 ≈0.3em、行内公式按字符 0.6em；拿不准就浏览器实测。校验器已按「估宽→换行→估高 > 声明 h」自动拦截（ERROR）；播放器 box 高度自适应（`minHeight`）兜底，估窄了也只是框微增高，不再露底 |
| 框体高度 | display 公式（`tex_f`/`tex`）的 `.katex-display` 外边距已全局收紧为 **0.25em**（原 1em 会把框撑高撞下一元素，9-1 P8/P9/P15 教训），**声明 h 按公式真实高度写**（分式 ≈3em、根号套分式 ≈3.5em，或浏览器实测）；box 高度自适应以声明 h 为下限，写小了框会微增并可能与下方元素相撞——质检器按边框盒抓 box 重叠 |
| 质检可见性 | `?qa=1` 必须在**用户正看着的（可见）标签页**里跑：隐藏标签页布局为 0，量出来的全是空盒/假重叠；跑的时候确认「正在检查第 N 页」进度稳定推进，卡住即说明页被切到后台了 |

## 规范校验器

`validate_weblec.py` 把创作约定变成程序约束（构建后自动跑，有 ERROR 即非零退出）：

- 结构：顶层字段、页 id 连续、页面时刻不倒置；
- 步进：`stepTimes` 键集 == 元素 step 集（除基底 0）、时刻在页面区间内、
  相邻间隔 <0.8s 警告（抓同句多 `[[n]]`）；
- 红线：每页 `important` >3 警告；
- 框体：text/box 文字自然宽度估算（CJK 1.0em / ASCII 0.5em / 行内公式 0.6em）——
  box 换行后估高超过声明 h 报 **ERROR**（防 9-1 P5 式溢出），text 估宽超声明宽报 WARN；
- 热点：`elIdx` 有效、热点要点缺预设问答警告；
- 激光/字幕：下标有效、时刻合法、字幕覆盖整课；
- 媒体：img 图片存在、`logo.png`、`audio.mp3` 实测时长与 `duration` 匹配。

## 版式质检器（?qa=1）

数据校验管「字段对不对」，版式质检管「画面好不好看」。交互课堂地址栏加
`&qa=1` 即自动翻完所有页并停在最终步，**在真实浏览器里实测每个元素的渲染框**
（不是声明框），全程本地零 token：

- 出界 / 文-文重叠 / 文字进图区（文-图相交；`overlay=True` 的标注除外）——
  **box 按边框盒、text/tex/diagram 按墨迹盒**判定（box 的背景边框本身就是视觉边界，
  不量边框盒就抓不到 box 撞 box，9-1 P15 教训）；
- 墨迹盒 = 逐文本节点 Range ∪ 无文本视觉 span（KaTeX 分式线/根号线）∪ 内嵌 SVG，
  剔除 `.strut/.pstrut` 撑行杆与 `.katex-mathml` 隐藏源文本——只看「叶子 span」会把
  混排 run 里的裸文本节点丢掉导致虚窄，只取 `.katex-display` 边框盒又带 1em 外边距导致虚撞；
- 每页测量前 `await document.fonts.ready`（KaTeX 字体异步加载，未就绪量公式必偏窄）；
- 框过紧（内容贴边，**纵横双向**：上下余量 <3 或左右余量 <8 即报；左右余量为负
  说明公式已溢出框外——KaTeX 宽度服务端估不准，声明 w 必须靠本检查兜底，9-4 教训）/
  框过松（余量 >70×160，建议收框到余量 20~40×10~25）；
- 「文本框过宽(参考)」只是提示 author 声明宽度比实测大很多——显示端已按
  真实内容宽度自适应（热区/红线/激光都按实测画），不属问题；
- 跳页等 `seeked` 事件并核对页码指示器，音频未缓冲不会拿错页面元数据
  （命中失败会记「质检未命中」警告，该页结果作废）；
- 它能量出 SVG 图示被裁剪的越界绘制（曾抓到 ω 箭头画出 viewBox 导致整段不可见）。

面板「复制报告」可整份贴回给 AI 逐条修。

## 多课并存与课程参数化

- 课件按 `public/weblec/<课名>/` 分目录；URL 带 `?course=<课名>` 加载对应课程；
- 主页进入大学物理目录。按所属学科核对 `public/weblec/courses*.json`、导学、课本和教师放映的关联。
- 批注的浏览器本地存储按课程隔离（`slides-annotations-<课名>`）；
- 单文件导出不依赖 URL 参数（数据内联注入）。

## 批注闭环

1. 课上：静态页按 **A** 进入画笔模式（三色笔、撤销、清除本页、每页文字备注、Esc 退出）；
2. 课后：「导出批注」下载 JSON——每笔自动标注与哪些页面元素重叠（页码 + 元素编号 + 包围盒）；
3. 回改：按 JSON 定位元素，修改 `author.py` 或 `weblec.json`，重跑构建与导出。

批注持久化在浏览器 localStorage，刷新不丢；导出前建议先下载备份。

## 环境准备与迁移

仅播放已有课件无需安装 Node 或配音工具。Mac 的 `.command` 启动器需要 Python 3.8+，
从 8080 开始寻找可用端口（最多到 8090），服务启动后打开浏览器，只监听本机。
ZIP 解压后若丢失执行权限，在 `interactive-lecture/dist/` 下执行
`chmod +x 启动交互课堂-mac.command`。Windows 双击 `启动交互课堂-win.bat`，固定调用 Windows 自带 PowerShell 5.1，无需 Python、Node 或管理员权限。启动器仅监听本机，支持媒体分段读取、拖动和并行加载；从8080寻找可用端口至8090。启动器与完整dist保持在一起，路径可含中文和空格。

开发环境：Node.js `^20.19.0 || >=22.12.0`、Python 3.9+。
Windows 和 Mac 分别安装本机依赖，**不要互相复制 `node_modules/` 或 `.venv/`**。

```bash
# Mac：在仓库根目录建立独立 Python 环境
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
```

```powershell
# Windows PowerShell：在仓库根目录执行
py -3 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
# 后续 python 命令可替换为 .\.venv\Scripts\python.exe，无需修改执行策略
```

```bash
# 两种系统的前端命令一致
cd interactive-lecture
npm ci
npm run dev          # http://localhost:3000
# 发布前运行 npm run build（TypeScript 检查 + Vite + 双平台启动器）
```

配音继续使用 Kimi 的 `audio_generation_tool.py`，通过环境变量指定，项目不再绑定某位
Windows 用户的目录。Mac 在运行构建的同一个终端设置：

```bash
export KIMI_AUDIO_TOOL="/实际安装路径/audio_generation_tool.py"
# 可选：插件需要独立运行环境时，指定该环境的 Python
export KIMI_AUDIO_PYTHON="/实际安装路径/python3"
```

Windows PowerShell 对应设置 `$env:KIMI_AUDIO_TOOL = 'C:\实际路径\audio_generation_tool.py'`；
`KIMI_AUDIO_PYTHON` 同理。未配置路径时，Windows 会尝试当前用户 `%APPDATA%` 下原有 Kimi
插件目录。默认用运行工厂脚本的 Python。工具及其依赖、认证需在本机可用；**设置路径本身
不等于已安装配音服务**。完整页面音频缓存可直接复用，无需配置 TTS；需要重配时会先检查
配置，再处理句音频缓存。以上环境变量由终端提供，不会自动读取 `.env.local`。

AI 答疑：新建 `interactive-lecture/.env.local`（**不入库**）：

```dotenv
AI_API_KEY=sk-...
AI_BASE_URL=https://api.moonshot.cn/v1   # 可选
AI_MODEL=moonshot-v1-8k                  # 可选
```

不配 key 时答疑自动退回离线预设库，不影响放映。

编译方案文档时使用对应系统的 Tectonic：Windows 可用 `tools/tectonic.exe`，Mac 使用
已安装的 `tectonic` 或 `tools/tectonic`，在 `docs/` 下执行
`tectonic -X compile 大学物理交互课堂制作方案.tex`。该工具不参与课件播放或网页构建。

字体：课件含宋体（SimSun）设置；Mac 若缺该字体会使用回退字体，可能改变换行。
导入 PPT、换机器制作或换字体后应在 `?course=<课名>&qa=1` 下检查版式，勿仅凭构建成功验收排版。

**源码仓库保留**：应用代码、课程源稿、必要的 `public/weblec/<课名>/`（含合并音频）、
姿态图、制作工具及音频时间轴／来源元数据。`dist/` 与 `slides-export/` 转由 Release ZIP 分发；
逐页 MP3 与原始提取的二进制材料保留本地，可另行制作输入存档，不重复提交。
**未入库**：`node_modules/`、`.venv/`、`.local-backups/`、`work/`、`dist-slides/`（幻灯片中间构建产物）、
`待处理/`（旧方案与各课源 PPT 归档）、`.env.local`、Tectonic 本机可执行文件，以及上述部署产品和本地制作输入。

## Windows 与 Mac 共用项目

`main` 是两种系统共用的项目分支。课程源文件、课件数据、音频、React 页面与构建命令
保持一份；新增课程时改一次并提交到 `main`，两台电脑各自拉取更新与安装本机依赖。
仅启动课件和从 PowerPoint 提取图片需要选择系统入口：

| 操作 | Windows | Mac |
| --- | --- | --- |
| 播放 `dist/` | `启动交互课堂-win.bat`（始终调用 `serve-win.ps1`） | `启动交互课堂-mac.command`（调用 `serve-mac.py`） |
| 从 PPT 得到逐页 PNG | `export_ppt_win.ps1`，直接调用 Windows PowerPoint | 先在 PowerPoint 导出 PDF，再运行 `export_pdf_mac.py`；需要 `pdftoppm` |
| 前端构建 | `npm ci && npm run build` | `npm ci && npm run build` |
| 生成新配音 | Kimi 插件默认从当前用户 `APPDATA` 查找，或设置 `KIMI_AUDIO_TOOL` | 设置 `KIMI_AUDIO_TOOL` 指向 Mac 上可运行的插件 |

两台电脑不要互相复制 `node_modules/` 或 `.venv/`。`export_pdf_mac.py` 的 PDF 转 PNG
功能本身也能在 Windows 运行；文件名标明它在本项目中的 Mac PPT 工作流程。若需跨平台
运行该工具，仍可以使用同一个文件，不需要复制实现。

适配检查命令（Python 使用上述虚拟环境；PDF 渲染测试需 Poppler）：

```bash
python -B -m unittest discover -s tests -v
python -B interactive-lecture/scripts/test-launchers.py
cd interactive-lecture
npm run test:launchers
npm run build
npm run build:slides
```

此前在Mac完成的检查保留原有范围。当前跨平台验收入口如下；Windows测试在Mac会明确跳过，不能计为Windows通过。CI结果以对应提交的GitHub Actions记录为准。

**2026-10-08实测通过**：[提交283c7d2的Windows/macOS验证](https://github.com/bibibibibibibibi/physics-interactive-lecture/actions/runs/37721897581)。Windows使用PowerShell5.1和Edge153：中文/空格路径启动、端口回退、媒体Range传输、八课目录/音轨元数据、special及普通入口首次持续播放、迟载/读取失败重试、第1学时首题2.5倍暂停与继续、原生视频和WebGL回拖通过。首次播放换源竞态已定位并最小修复，原失败保留于既有复盘。用课只需双击`dist/启动交互课堂-win.bat`，无需Python、Node或管理员权限；开发和测试才需要安装上述依赖。此范围不代替八课全套用户操作、完整听审及教师核准。

```powershell
# 真实Windows：PowerShell5.1、中文/空格路径、端口回退、206/HEAD/416和并发
py -3 -B interactive-lecture/scripts/test-windows-launcher.py
# 两系统均可：正式资源、数据/音频一致性与Git跟踪完整性
py -3 -B interactive-lecture/scripts/check-release.py
# Windows Edge课堂冒烟；先在interactive-lecture执行npm ci
node interactive-lecture/scripts/test-windows-browser.mjs
```

浏览器测试只证明指定提交的目录、课堂播放/暂停和媒体加载/seek技术行为，不能代替完整人工听审、教师核准或全部真实操作。PowerPoint COM、外发TTS和完整重新制作仍需本机工具、素材和有效授权。部分special重建依赖被忽略的work脚本/缓存，sp2历史素材脚本仍有Mac来源路径；正式播放产物与公共开发工具随Git提供，八课一键完整重建尚未实现。

## 版本控制约定

- **提交粒度**：一门新课 / 一次视觉标准调整 / 一个脚手架改动，各一次提交；
- **提交信息**：`课程: <课名> <改动>` 或 `工厂: <改动>` / `应用: <改动>`；
- **author.py 与 weblec.json 一起提交**（数据源与产物同步，便于回溯）；
- **大返工前先打标签**：如 `git tag shm-v1`（某课定稿）；
- `.gitignore` 排除依赖、密钥、work、部署产品、静态导出与本地制作输入；Release ZIP 分发产品，不强行 `git add -f`。
- 整理前保存Git差异及待移文件的可恢复记录。FFmpeg清单归入work，不提交陈旧本机绝对路径；页音频、句缓存、times和来源元数据按制作需要保留。
- 提交前核对真实入口、public/部署包、导出及旧书签依赖；旧书签由轻量兼容入口维护。打包按依赖图选文件，不凭文件名或mtime删除原件。前置检查失败即停止后续动作，避免全量候选误入库。
- `.github/workflows/portability.yml` 在Windows/macOS检查正式资源、构建和启动器；Windows使用PowerShell5.1及真实Edge。技术结果与人工听审、教师核准分开记录。

## 故障排查

| 症状 | 排查 |
| --- | --- |
| 页面空白/一直加载 | 终端确认 dev server 在跑；浏览器控制台看 `weblec.json` 是否 404（多为 `?course=` 与目录名不一致） |
| 步进重合/一跳多步 | 讲稿同句有多个 `[[n]]`；拆句后保留旧候选，在本课暂存目录重配并同步重建音频、逐句时间和步进 |
| 公式显示方框/源码 | 用了组合字符矢量符号（改用 `Vec`）；或 KaTeX 语法错误（控制台有告警） |
| 配音没更新 | 检查当前讲稿与 times 的逐句全文和声音参数；保留旧缓存，在本课暂存目录重配。`build_web.py` 会拒绝复用文字不符或不成对的页缓存 |
| 构建末尾报错退出 | 读 `validate_weblec.py` 的 ERROR 列表逐条修（WARN 不阻塞） |
| 单文件里图片裂了 | 图片没放进 `public/weblec/<课名>/` 或文件名与元素 `src` 不一致 |
| 答疑 503 | `.env.local` 未配 `AI_API_KEY`（已自动退回离线答疑库，属正常降级） |
