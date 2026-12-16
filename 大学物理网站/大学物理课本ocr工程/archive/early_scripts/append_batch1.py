#!/usr/bin/env python3
# -*- coding: utf-8 -*-
content = r"""

## 5-3 电场强度通量 高斯定理

上一节我们研究了描述电场性质的一个重要物理量——电场强度，并从叠加原理出发讨论了点电荷系和带电体的电场强度.为了更形象地描述电场，这一节将在介绍电场线①的基础上，引进电场强度通量的概念；并导出静电场的重要定理——高斯定理.

### 一、电场线

图5-13是几种带电系统的电场线.在电场线上每一点处电场强度 $\mathbf{E}$ 的方向沿着该点的切线，并以电场线箭头的指向表示电场强度的方向.例如，在图5-13(a)、(b)所示的点电荷附近，电场线呈径向分布，电场线是从正电荷出发会聚于负电荷；图5-13(d)是电偶极子的电场线，图中M、N两点处 $\mathbf{E}$ 的方向都与该点电场线的切线方向相同.

![](images/pages_150_200_8c461e1e55f7bd06d4e091440f7510ebcdfc7c9aebd5caedb33a28b4929bcc76.jpg)
(a) 正电荷

![](images/pages_150_200_8e1a438906310394c6c184c11977e752cdb366b045b5f16397fc9872ca0ef459.jpg)
(b) 负电荷

![](images/pages_150_200_87ae76d521c7c43125066192d8be68de2232b83cf0bb69fe62fe2b508fdf2dbb.jpg)
(c) 两个等量正电荷

![](images/pages_150_200_3b116667ea7e6e1bcb790019146ebb925374f87c4d12eb380b95192616e94661.jpg)
(d) 两个等量异号电荷

![](images/pages_150_200_0cf94b6183e72916692b06a8d4a8ad89df7d643fb2198d40e6a5f84d67c61e74.jpg)
(e) 两个不等量异号电荷

![](images/pages_150_200_faba043cd725d3447fbae654a827b2485a6c89388c8fac258bb65780645f2cd4.jpg)
(f) 带等值异号电荷的两平行板
图 5-13 几种典型电场的电场线分布图

静电场的电场线有如下特点：①电场线总是始于正电荷，终止于负电荷，不形成闭合曲线；②任何两条电场线都不能相交，这是因为电场中每一点处的电场强度只能有一个确定的方向.

电场线不仅能表示电场强度的方向，而且电场线在空间的密度分布还能表示电场强度的大小.在某区域内，电场线的密度较大，则该处 $\mathbf{E}$ 较强；电场线的密度较小，则该处 $\mathbf{E}$ 较弱.

为了给出电场线密度和电场强度间的数量关系，我们对电场线的密度作如下规定：在电场中任一点，想象地作一个面积元 $\mathrm{d}S$，并使它与该点的 $\mathbf{E}$ 垂直(图5-14)，$\mathrm{d}S$ 面上各点的 $\mathbf{E}$ 可认为是相同的，则通过面积元 $\mathrm{d}S$ 的电场线数 $\mathrm{d}N$ 与该点的 $\mathbf{E}$ 的大小有如下关系：

$$\frac{\mathrm{d}N}{\mathrm{d}S} = E \tag{5-9}$$

这就是说，通过电场中某点垂直于 $\mathbf{E}$ 的单位面积的电场线数等于该点处电场强度 $\mathbf{E}$ 的大小. $\mathrm{d}N/\mathrm{d}S$ 也叫做电场线密度.

![](images/pages_150_200_451dcbce90f027164faa2b567828ad88bb8b60276e3cf9af87711ee7bf3b0f7d.jpg)

虽然电场中并不存在电场线，但引入电场线概念可以形象地描绘出电场的总体情况，对于分析某些实际问题很有帮助.在研究某些复杂的电场时，常用模拟的方法把它们的电场线画出来，这对诸如研究电子管内部的电场、高压电器设备附近的电场分布是非常直观有用的.

图5-14 电场线密度与电场强度

### 二、电场强度通量

我们把通过电场中某一个面的电场线数目，叫做通过这个面的电场强度通量，用符号 $\Phi_{\mathrm{e}}$ 表示.下面先讨论匀强电场中的电场强度通量 $\Phi_{\mathrm{e}}$.设在匀强电场中取一个平面 $S$，并使它和电场强度方向垂直[图5-15(a)].由于匀强电场的电场强度处处相等，所以电场线密度也应处处相等.这样，通过面 $S$ 的电场强度通量为

$$\Phi_{\mathrm{e}} = ES \tag{5-10}$$

![](images/pages_150_200_59b0361579ad2e923952979d78636baa26a361a64118653d6eff7f7169d9fa1a.jpg)
(a) $\Phi_{\mathrm{e}} = ES$

![](images/pages_150_200_2122127d71a58187a355583e28a8c15cc016ed06a797fe10229aa1f629a5baca.jpg)
(b) $\Phi_{\mathrm{e}} = \mathbf{E} \cdot \mathbf{S}$

![](images/pages_150_200_c27280bf4aa11c66f121004e4505a213bf0e3138202c874402efaada6c65b017.jpg)
(c) $\Phi_{\mathrm{e}} = \int_S \mathbf{E} \cdot \mathrm{d}\mathbf{S}$
图 5-15 电场强度通量的计算

如果平面 $S$ 与匀强电场的 $\mathbf{E}$ 不垂直，那么面 $S$ 在电场空间可取许多方位.为了把面 $S$ 在电场中的大小和方位同时表示出来，我们引入面积矢量 $\mathbf{S}$，其大小为 $S$，其方向用单位法线矢量 $\mathbf{e}_{\mathrm{n}}$ 来表示，则有 $\mathbf{S} = S\mathbf{e}_{\mathrm{n}}$.在图5-15(b)中，$\mathbf{e}_{\mathrm{n}}$ 与 $\mathbf{E}$ 之间的夹角为 $\theta$.因此，这时通过面 $S$ 的电场强度通量为

$$\Phi_{\mathrm{e}} = ES\cos\theta \tag{5-11a}$$

由矢量标积的定义可知，$ES\cos\theta$ 为矢量 $\mathbf{E}$ 和 $\mathbf{S}$ 的标积，故上式可用矢量表示为

$$\Phi_{\mathrm{e}} = \mathbf{E} \cdot \mathbf{S} = \mathbf{E} \cdot \mathbf{e}_{\mathrm{n}} S \tag{5-11b}$$

如果电场是非匀强电场，并且面 $S$ 是任意曲面[图5-15(c)]，则可以把曲面分成无限多个面积元 $\mathrm{d}S$，每个面积元 $\mathrm{d}S$ 都可看成是一个小平面，在面积元 $\mathrm{d}S$ 上，$\mathbf{E}$ 也处处相等.仿照上面的办法，若 $\mathbf{e}_{\mathrm{n}}$ 为面积元 $\mathrm{d}S$ 的单位法线矢量，则 $\mathbf{e}_{\mathrm{n}}\mathrm{d}S = \mathrm{d}\mathbf{S}$.如果 $\mathbf{e}_{\mathrm{n}}$ 与 $\mathbf{E}$ 成 $\theta$ 角，则通过面积元 $\mathrm{d}S$ 的电场强度通量为

$$\mathrm{d}\Phi_{\mathrm{e}} = E\mathrm{d}S\cos\theta = \mathbf{E} \cdot \mathrm{d}\mathbf{S} \tag{5-12}$$

所以通过曲面 $S$ 的电场强度通量 $\Phi_{\mathrm{e}}$，就等于通过面 $S$ 上所有面积元 $\mathrm{d}S$ 的电场强度通量 $\mathrm{d}\Phi_{\mathrm{e}}$ 的总和，即

$$\Phi_{\mathrm{e}} = \int_S \mathrm{d}\Phi_{\mathrm{e}} = \int_S E\cos\theta \mathrm{d}S = \int_S \mathbf{E} \cdot \mathrm{d}\mathbf{S} \tag{5-13}$$

如果曲面是闭合曲面，式(5-13)中的曲面积分应换成对闭合曲面积分，闭合曲面积分用"$\oint_S$"表示，故通过闭合曲面的电场强度通量为

$$\Phi_{\mathrm{e}} = \oint_S E\cos\theta \mathrm{d}S = \oint_S \mathbf{E} \cdot \mathrm{d}\mathbf{S} \tag{5-14}$$

一般来说，通过闭合曲面的电场线，有些是"穿进"的，有些是"穿出"的.这也就是说，通过曲面上各个面积元的电场强度通量 $\mathrm{d}\Phi_{\mathrm{e}}$ 有正、有负.为此规定：曲面上某点的法线矢量的方向是垂直指向曲面外侧的①.依照这个规定，如图5-16所示，在曲面的A处，电场线从外穿进曲面里，$\theta > \pi/2$，所以 $\mathrm{d}\Phi_{\mathrm{e}}$ 为负；在B处，电场线从曲面里向外穿出，$\theta < \pi/2$，所以 $\mathrm{d}\Phi_{\mathrm{e}}$ 为正；而在C处，电场线与曲面相切，$\theta = \pi/2$，所以 $\mathrm{d}\Phi_{\mathrm{e}}$ 为零.

![](images/pages_150_200_b3b9394d527528ee8dbaeadefbb58fecda6545680f359a6fa4c36ecb43f58df3.jpg)
图5-16 通过闭合曲面上不同地方面积元的电场强度通量正负的判别

---

**例1** 三棱柱体放在如图5-17所示的匀强电场中.求通过此三棱柱体的电场强度通量.

**解** 三棱柱体的表面为一闭合曲面，由5个平面构成.其中MNPOM所围的面积为 $S_1$，MNQM和OPRO所围的面积为 $S_2$ 和 $S_3$，MORQM和NPRQN所围的面积为 $S_4$ 和 $S_5$.那么，在此匀强电场中通过 $S_1$、$S_2$、$S_3$、$S_4$ 和 $S_5$ 的电场强度通量分别为 $\Phi_{\mathrm{e}1}$、$\Phi_{\mathrm{e}2}$、$\Phi_{\mathrm{e}3}$、$\Phi_{\mathrm{e}4}$ 和 $\Phi_{\mathrm{e}5}$.故通过闭合曲面的电场强度通量为

$$\Phi_{\mathrm{e}} = \Phi_{\mathrm{e}1} + \Phi_{\mathrm{e}2} + \Phi_{\mathrm{e}3} + \Phi_{\mathrm{e}4} + \Phi_{\mathrm{e}5}$$

由式(5-13)可求得通过 $S_1$ 的电场强度通量为

$$\Phi_{\mathrm{e}1} = \int_{S_1} \mathbf{E} \cdot \mathrm{d}\mathbf{S}$$

从图中可见，面 $S_1$ 的正法线矢量 $\mathbf{e}_{\mathrm{n}}$ 的方向与 $\mathbf{E}$ 的方向之间夹角为 $\pi$，故

$$\Phi_{\mathrm{e}1} = ES_1\cos\pi = -ES_1$$

而面 $S_2$、$S_3$ 和 $S_4$ 的正法线矢量 $\mathbf{e}_{\mathrm{n}}$ 均与 $\mathbf{E}$ 垂直，故

$$\Phi_{\mathrm{e}2} = \Phi_{\mathrm{e}3} = \Phi_{\mathrm{e}4} = \int_S \mathbf{E} \cdot \mathrm{d}\mathbf{S} = 0$$

对于面 $S_5$，其正法线矢量 $\mathbf{e}_{\mathrm{n}}$ 与 $\mathbf{E}$ 的夹角 $0 < \theta < \pi/2$，故

$$\Phi_{\mathrm{e}5} = \int_{S_5} \mathbf{E} \cdot \mathrm{d}\mathbf{S} = E\cos\theta S_5$$

而 $S_5\cos\theta = S_1$，所以

$$\Phi_{\mathrm{e}5} = ES_1$$

把它们代入有

$$\Phi_{\mathrm{e}} = \Phi_{\mathrm{e}1} + \Phi_{\mathrm{e}2} + \Phi_{\mathrm{e}3} + \Phi_{\mathrm{e}4} + \Phi_{\mathrm{e}5} = -ES_1 + ES_1 = 0$$

上述结果表明，在匀强电场中穿入三棱柱体的电场线与穿出三棱柱体的电场线相等，即穿过闭合曲面(三棱柱体表面)的电场强度通量为零.

![](images/pages_150_200_0237236fb8cd57580b7c482782340b7e52caf34327d611e36b64fb2451b0dabf.jpg)
图5-17

### 三、高斯定理

既然静电场是由电荷所激发的，那么，通过电场空间某一给定闭合曲面的电场强度通量与激发电场的场源电荷必有确定的关系.这就是著名的高斯定理.我们先从简单情况开始，逐步导出这个定理.

设真空中有一个正点电荷 $q$，被置于半径为 $R$ 的球面中心处(图5-18).由点电荷电场强度公式(5-3)可知，球面上各点电场强度 $\mathbf{E}$ 的大小均等于

$$E = \frac{1}{4\pi\varepsilon_0}\frac{q}{R^2}$$

$\mathbf{E}$ 的方向则沿径矢方向向外.在球面上任取一面积元 $\mathrm{d}S$，其正单位法线矢量 $\mathbf{e}_{\mathrm{n}}$ 与场强 $\mathbf{E}$ 的方向相同，即 $\mathbf{E}$ 与面积元垂直.根据式(5-12)，通过 $\mathrm{d}S$ 的电场强度通量为

$$\mathrm{d}\Phi_{\mathrm{e}} = \mathbf{E} \cdot \mathrm{d}\mathbf{S} = E\mathrm{d}S = \frac{1}{4\pi\varepsilon_0}\frac{q}{R^2}\mathrm{d}S$$

于是通过整个球面的电场强度通量为

$$\Phi_{\mathrm{e}} = \oint_S \mathrm{d}\Phi_{\mathrm{e}} = \oint_S \mathbf{E} \cdot \mathrm{d}\mathbf{S} = \frac{1}{4\pi\varepsilon_0}\frac{q}{R^2}\oint_S \mathrm{d}S = \frac{1}{4\pi\varepsilon_0}\frac{q}{R^2} \cdot 4\pi R^2$$

得

$$\Phi_{\mathrm{e}} = \oint_S \mathbf{E} \cdot \mathrm{d}\mathbf{S} = \frac{q}{\varepsilon_0} \tag{5-15}$$

即通过球面的电场强度通量等于球面所包围的电荷 $q$ 除以真空电容率.于是，从电场线的观点看来，若 $q$ 为正电荷，从 $q$ 穿出球面的电场线数为 $q/\varepsilon_0$；若 $q$ 为负电荷，则穿入球面并会聚于 $q$ 的电场线数为 $q/\varepsilon_0$.

![](images/pages_150_200_d0bd651f9beea5e4779c9be03948ba84e0697fc3eb51d6704d06d256bf4e56b6.jpg)
图 5-18 推导高斯定理用图

![](images/pages_150_200_4b0271aca8a09815b7c8994e6c85ec06bd26524cd8fa2c16978e99de72b25b5a.jpg)
C. F. 高斯(Carl Friedrich Gauss,1777—1855)，德国数学家、天文学家和物理学家.高斯在数学上建树颇丰，有"数学王子"美称.他与另一位德国物理学家 W.E.韦伯(Wilhelm Eduard Weber,1804—1891)制成第一台有线电报机和建立了地磁观测台.高斯还创立了电磁学量的绝对单位制.

![](images/pages_150_200_946ca0b3b14c01cf9823588b5787fecbdf04f1f3de8541c26bd034f54edf75cc.jpg)
文档：静电学的数学研究

上面讨论的是一种很特殊的情况，包围点电荷的闭合曲面是以点电荷为球心的球面.如果包围点电荷的闭合曲面形状是任意的，式(5-15)仍能成立.下面小号字内容将予以证明.

如图5-19所示，点电荷 $q$ 放在点 $O$ 处，它被任意形状的闭合曲面所包围.我们将此闭合曲面分成许多面积元.设点电荷 $q$ 至某一面积元 $\mathrm{d}S$ 的矢量为 $\mathbf{r}$，此面积元的正法线矢量 $\mathbf{e}_{\mathrm{n}}$ 与面积元所在处电场强度 $\mathbf{E}$ 之间的夹角为 $\theta$.由式(5-12)可知，穿过面积元 $\mathrm{d}S$ 的电场强度通量为

$$\mathrm{d}\Phi_{\mathrm{e}} = \mathbf{E} \cdot \mathrm{d}\mathbf{S} = E\mathrm{d}S\cos\theta$$

将点电荷的电场强度公式(5-3)代入上式，有

$$\mathrm{d}\Phi_{\mathrm{e}} = \frac{q}{4\pi\varepsilon_0}\frac{\mathrm{d}S\cos\theta}{r^2} = \frac{q}{4\pi\varepsilon_0}\frac{\mathrm{d}S'}{r^2}$$

从数学上可知，$\mathrm{d}S\cos\theta/r^2$ 为面积元 $\mathrm{d}S$ 对点 $O$ 所张开的立体角 $\mathrm{d}\Omega$，即 $\mathrm{d}\Omega = \mathrm{d}S\cos\theta/r^2$，故上式为

$$\mathrm{d}\Phi_{\mathrm{e}} = \frac{q}{4\pi\varepsilon_0}\mathrm{d}\Omega$$

由上式可以看出，在点电荷的电场中，通过任意面积元 $\mathrm{d}S$ 的电场强度通量，只与点电荷 $q$ 以及面积元 $\mathrm{d}S$ 对 $O$ 所在点张开的立体角的大小有关.于是包围 $q$ 的任意闭合曲面的电场强度通量为

$$\Phi_{\mathrm{e}} = \oint_S \mathrm{d}\Phi_{\mathrm{e}} = \oint_S \mathbf{E} \cdot \mathrm{d}\mathbf{S} = \frac{q}{4\pi\varepsilon_0}\oint_S \mathrm{d}\Omega$$

式中立体角对闭合曲面的积分 $\oint_S \mathrm{d}\Omega = 4\pi$，于是上式为

$$\Phi_{\mathrm{e}} = \oint_S \mathbf{E} \cdot \mathrm{d}\mathbf{S} = \frac{q}{\varepsilon_0}$$

这与式(5-15)是相同的.

从以上讨论中可以看出，在点电荷 $q$ 的电场中，通过包围 $q$ 的闭合曲面的电场强度通量与闭合曲面的形状无关，其值都等于 $q/\varepsilon_0$.当 $q > 0$ 时，$\Phi_{\mathrm{e}} > 0$，这表示电场线从闭合曲面内向外穿出，或者说电场线从正电荷发出；当 $q < 0$ 时，$\Phi_{\mathrm{e}} < 0$，这表示电场线从外面穿进闭合曲面，或者说电场线会聚于负电荷.

如果点电荷位于闭合曲面之外(图5-20)，那么通过此闭合曲面的电场强度通量又将为多少呢？从图中可以看出，进入闭合曲面的电场线数与穿出闭合曲面的电场线数相等，故穿过闭合曲面的电场强度通量为零.由此不难推断，若在电场中所取的闭合曲面内不含有电荷，或者所含电荷的代数和为零时，穿过此闭合曲面的电场强度通量必为零，即

$$\Phi_{\mathrm{e}} = \oint_S \mathbf{E} \cdot \mathrm{d}\mathbf{S} = 0$$

![](images/pages_150_200_8506d5cb302be97b73db2281d91ee05020b5c593a9f6c3e45fd66feef1c35246.jpg)
图5-19 穿过包围点电荷的任意闭合曲面的电场强度通量

![](images/pages_150_200_df9a602d9637a00a8140b1e144c7317ef8ed868dad7bfb585c23a394c0cbfa45.jpg)
图 5-20 点电荷在闭合曲面之外

下面我们进一步讨论在闭合曲面内含有任意电荷系时，穿过闭合曲面的电场强度通量.

我们已知任意电荷系可看作诸点电荷的集合体，而由电场强度的叠加原理知道，诸点电荷在电场空间某点激发的电场强度应是各点电荷在该点激发的电场强度的矢量和，因此，穿过电场中任意闭合曲面的电场强度通量应为

$$\oint_S \mathbf{E} \cdot \mathrm{d}\mathbf{S} = \oint_S \mathbf{E}_1 \cdot \mathrm{d}\mathbf{S} + \oint_S \mathbf{E}_2 \cdot \mathrm{d}\mathbf{S} + \cdots + \oint_S \mathbf{E}_n \cdot \mathrm{d}\mathbf{S}$$
$$= \Phi_{\mathrm{e}1} + \Phi_{\mathrm{e}2} + \cdots + \Phi_{\mathrm{e}n}$$

式中 $\Phi_{\mathrm{e}1},\Phi_{\mathrm{e}2},\cdots,\Phi_{\mathrm{e}n}$ 是电荷 $q_1,q_2,\cdots,q_n$ 各自激发的电场穿过闭合曲面的电场强度通量.由上面的讨论已知，当电荷 $q_i$ 在闭合曲面内时，电场强度通量 $\Phi_{\mathrm{e}i} = q_i/\varepsilon_0$；当电荷 $q_i$ 在闭合曲面外时，电场强度通量 $\Phi_{\mathrm{e}i} = 0$.所以，穿过闭合曲面的电场强度通量仅与此闭合曲面内的电荷有关.于是，有

$$\oint_S \mathbf{E} \cdot \mathrm{d}\mathbf{S} = \frac{1}{\varepsilon_0}\sum_{i=1}^{n} q_i^{\mathrm{in}} \tag{5-16}$$

式中 $\sum_{i=1}^{n} q_i^{\mathrm{in}}$ 是闭合曲面内所含电荷的代数和.式(5-16)表明：在真空静电场中，穿过任意闭合曲面的电场强度通量等于该闭合曲面所包围的所有电荷的代数和除以 $\varepsilon_0$.这就是真空中静电场的高斯定理.在高斯定理中，我们常把所选取的闭合曲面称为高斯面，所以，穿过任意高斯面的电场强度通量只与高斯面所包围的电荷系有关，而与高斯面的形状无关，也与电荷系的电荷分布情况无关.

应当指出，虽然高斯定理是在库仑定律的基础上得出的，但库仑定律是从电荷间的作用反映静电场的性质，而高斯定理则是从场和场源电荷间的关系反映静电场的性质.从场的研究方面来看，高斯定理比库仑定律更基本，应用范围更广泛.库仑定律只适用于静电场，而高斯定理不但适用于静电场，而且对变化的电场也是适用的，它是电磁场理论的基本方程之一，关于这一点，我们将在第八章电磁感应与电磁场中论述.

### 四、高斯定理应用举例

高斯定理的一个应用就是计算带电体周围电场的电场强度①.当所论及的电场是均匀的电场，或者电场的分布是对称的时，这就为我们选取合适的闭合曲面(即高斯面)提供了条件，从而使面积分变得简单易算.所以分析电场的对称性是取高斯面求电场强度的一个重要的问题.下面举几个例子，说明如何应用高斯定理来计算对称分布的电场的电场强度或电荷分布.

---

**例2** 设有一半径为 $R$，均匀带电荷量为 $Q$ 的球面.求球面内部和外部任意点的电场强度.

**解** 电荷 $Q$ 可近似认为均匀分布在半径为 $R$ 的球面上.由于电荷分布是球对称的，所以 $\mathbf{E}$ 的分布也是球对称的.因此，如以半径 $r$ 作一球面，则在同一球面上各点 $\mathbf{E}$ 的大小相等，且 $\mathbf{E}$ 与球面上各处的面积元相垂直.

取点 $P$ 在如图5-21(a)所示的球面内部，以球心到点 $P$ 的距离为 $r(<R)$，以 $r$ 为半径作的球面——高斯面内没有电荷，即 $\sum q = 0$.由高斯定理式(5-16)可得

$$\oint_S \mathbf{E} \cdot \mathrm{d}\mathbf{S} = E \cdot 4\pi r^2 = 0$$

$$E = 0 \quad (r < R) \tag{1}$$

上式表明，均匀带电球面内部的电场强度为零.

如图5-21(b)所示，因为电荷 $Q$ 均匀分布在半径为 $R$ 的球面上，所以，以球心到球面外部点 $P$ 的距离 $r(>R)$ 为半径作一球面.此球面上的电场强度 $\mathbf{E}$ 的分布是对称分布，故可取此球面为高斯面，它所包围的电荷为 $Q$.由高斯定理可得

$$\oint_S \mathbf{E} \cdot \mathrm{d}\mathbf{S} = E \cdot 4\pi r^2 = \frac{Q}{\varepsilon_0}$$

于是点 $P$ 的电场强度为

$$\mathbf{E} = \frac{1}{4\pi\varepsilon_0}\frac{Q}{r^2}\mathbf{e}_r \quad (r > R) \tag{2}$$

上式表明，均匀带电球面在其外部的电场强度，与等量电荷全部集中在球心时的电场强度相同.

由式(1)和式(2)可作图5-21(c)所示的 $E\!-\!r$ 曲线.从曲线上可以看出，球面内($r<R$)的 $E$ 为零，球面外($r>R$)的 $E$ 与 $r^2$ 成反比，球面处($r=R$)的电场强度有跃变.

![](images/pages_150_200_de3d15e80b4b0b81cb815d909c74dd9c9a8c8fc3cbbd6968452a88a8459c37f9.jpg)
(a) 高斯面在带电球面内部，$\sum q = 0$

![](images/pages_150_200_894d92ad750a0bc37a59bbdde2bdff5f704cbcabf47887186065885de95f6529.jpg)
(b) 高斯面在带电球面外部，$\sum q = Q$
图5-21

![](images/pages_150_200_1463e39eb873f0ee4353a75342f47d44889d386da8cc365055b505aa2c18967f.jpg)
(c) 均匀带电球面 $E$ 随 $r$ 的变化曲线

---

**例3** 设有一无限长①均匀带电直线，单位长度上的电荷(即电荷线密度)为 $\lambda$.求距离该直线为 $r$ 处某点的电场强度.

**解** 由于带电直线无限长，且电荷分布是均匀的，所以其电场的 $\mathbf{E}$ 沿垂直于该直线的径矢方向，而且在距直线等距离处各点的 $\mathbf{E}$ 的大小相等.这就是说，无限长均匀带电直线的电场是轴对称的.如图5-22所示，直线沿 $z$ 轴放置；点 $P$ 在 $xy$ 平面上距 $z$ 轴为 $r$.我们取以 $z$ 轴为轴线的正圆柱面为高斯面，它的高度为 $h$，底面半径为 $r$.由于 $\mathbf{E}$ 与上、下底面的法线垂直，所以通过圆柱两个底面的电场强度通量为零，而通过圆柱侧面的电场强度通量为 $E \cdot 2\pi rh$.又，此高斯面所包围的电荷为 $\lambda h$.所以，根据高斯定理有

$$E \cdot 2\pi rh = \frac{\lambda h}{\varepsilon_0}$$

由此可得

$$E = \frac{\lambda}{2\pi\varepsilon_0 r}$$

即无限长均匀带电直线外一点的电场强度，与该点到带电直线的垂直距离成反比，与电荷线密度 $\lambda$ 成正比.

![](images/pages_150_200_0e78513f3a12cce9644c2bacbd1424154aaa8edba7fbc2c2d1559a9ebf874746.jpg)
图5-22

---

**例4** 设有一无限大的均匀带电平面，单位面积上所带的电荷(即电荷面密度)为 $\sigma$.求距离该平面为 $r$ 处某点的电场强度.

**解** 本题曾在第5-2节例2中，用电场强度叠加原理进行过计算.现在用高斯定理再计算此题，就能体会到对具有对称性的电场，用高斯定理计算电场强度要方便多了.由于均匀带电平面是无限大的，带电平面两侧附近的电场具有对称性，所以平面两侧的电场强度垂直于该平面(图5-23).取如图所示的高斯面，此高斯面是个圆柱面，它穿过带电平面，且对带电平面是对称的.其侧面的法线与电场强度垂直，所以，通过侧面的电场强度通量为零.而底面的法线与电场强度平行，且底面上电场强度大小相等，所以通过两底面的电场强度通量各为 $ES$，此处 $S$ 是底面的面积.已知带电平面的电荷面密度为 $\sigma$，根据高斯定理可有

$$2ES = \frac{\sigma S}{\varepsilon_0}$$

得

$$E = \frac{\sigma}{2\varepsilon_0} \tag{1}$$

上式表明，无限大均匀带电平面的 $\mathbf{E}$ 与场点到平面的距离无关，而且 $\mathbf{E}$ 的方向与带电平面垂直.无限大带电平面两侧的电场为均匀电场.

利用上述结果，可求得两带等量异号电荷的无限大平行平面之间的电场强度.设两无限大平行平面 $A$ 和 $B$ 的电荷面密度分别为 $+\sigma$ 和 $-\sigma$.它们所建立的电场强度分别为 $\mathbf{E}_A$ 和 $\mathbf{E}_B$，大小均为 $\sigma/2\varepsilon_0$；而它们的方向，在两个平面之间是相同的，在两平面之外则相反，如图5-23(b)所示.由电场强度叠加原理可得两无限大均匀带电平面之外的电场强度 $E = 0$；而两带电平面之间的电场强度 $E$ 的大小为

$$E = \frac{\sigma}{\varepsilon_0} \tag{2}$$

$\mathbf{E}$ 的方向由带正电的平面指向带负电的平面.由上述结果可以看出，两无限大均匀带电平面之间的电场是均匀电场.

![](images/pages_200_250_6eaf24b90791bd9292c16144d53c802e60a1808eec6327a61de5b20fbb233124.jpg)
图5-23

---

**例5** 地球大气中电场强度的大小随高度的增加而减小.若在地面上方 $h_1 = 200\ \mathrm{m}$ 处，$E_1 = 100\ \mathrm{N \cdot C^{-1}}$；$h_2 = 300\ \mathrm{m}$ 处，$E_2 = 50\ \mathrm{N \cdot C^{-1}}$；$\mathbf{E}$ 的方向均垂直指向地面.试估算在此范围内地球大气中的平均电荷体密度.

**解** 设地球半径为 $R$，分别取半径为 $R+h_1$ 和 $R+h_2$ 的球形高斯面.若两高斯面包围的总电荷分别为 $Q_1$ 和 $Q_2$，则对两高斯面分别运用高斯定理，有

$$-E_1 \cdot 4\pi(R+h_1)^2 = \frac{Q_1}{\varepsilon_0} \tag{1}$$

$$-E_2 \cdot 4\pi(R+h_2)^2 = \frac{Q_2}{\varepsilon_0} \tag{2}$$

(1)、(2)两式相减，考虑到 $R \gg h_1, R \gg h_2$，有

$$-4\pi R^2(E_2 - E_1) = \frac{Q_2 - Q_1}{\varepsilon_0} = \frac{\rho \cdot \frac{4}{3}\pi[(R+h_2)^3 - (R+h_1)^3]}{\varepsilon_0} \approx \frac{\rho \cdot 4\pi R^2(h_2 - h_1)}{\varepsilon_0}$$

所以

$$\rho = -\frac{\varepsilon_0(E_2 - E_1)}{h_2 - h_1} > 0$$

$\rho > 0$，表明大气带正电荷.

从上面所举的几个例子以及其他类似的问题可以看出，在应用高斯定理求电场强度时，高斯面上的电场分布必须具有对称性.只有在这种情况下，才能用式(5-16)形式的高斯定理较简便地求得电场强度.

"""

with open('chapters/05_第五章_静电场_fixed.md', 'a', encoding='utf-8') as f:
    f.write(content)

print("Batch 1 (5-3) appended successfully.")
