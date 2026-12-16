#!/usr/bin/env python3
# -*- coding: utf-8 -*-
content = r"""

## 5-6 电势

### 一、电势

电势是描述静电场性质的另一个重要物理量.在式(5-24)中，如取

$$V_A = E_{\mathrm{p}A}/q_0, \quad V_B = E_{\mathrm{p}B}/q_0$$

$V_A$ 和 $V_B$ 分别称为点 $A$ 和点 $B$ 的电势，那么式(5-24)可写成

$$V_A = \int_{AB} \mathbf{E} \cdot \mathrm{d}\mathbf{l} + V_B \tag{5-26}$$

从上式可以看出，要确定点 $A$ 的电势，不仅要知道将单位正试验电荷从点 $A$ 移至点 $B$ 时电场力所做的功，而且还要知道点 $B$ 的电势.所以点 $B$ 的电势 $V_B$ 常叫做参考电势.原则上参考电势 $V_B$ 可取任意值.但是为方便起见，对电荷分布在有限空间的情况来说，点 $B$ 通常取在无限远处，并令无限远处的电势能和电势为零，即 $E_{\mathrm{p}B} = 0, V_B = 0$.于是，电场中点 $A$ 的电势为

$$V_A = \int_{A\infty} \mathbf{E} \cdot \mathrm{d}\mathbf{l} \tag{5-27}$$

上式表明，电场中某一点 $A$ 的电势 $V_A$，在数值上等于把单位正试验电荷从点 $A$ 移到无限远处时，静电场力所做的功.上式亦可写成

$$V_A = -\int_{\infty A} \mathbf{E} \cdot \mathrm{d}\mathbf{l}$$

这样，电场中某一点 $A$ 的电势，在数值上也等于把单位正试验电荷从无限远处移到点 $A$ 时，静电场力所做功的负值.

电势是标量.在国际单位制中，电势的单位名称是伏特，简称伏，符号为 $\mathrm{V}$①.电场中点 $A$ 和点 $B$ 两点间的电势差用符号 $U_{AB}$ 表示，则式(5-26)可写成

$$U_{AB} = V_A - V_B = \int_{AB} \mathbf{E} \cdot \mathrm{d}\mathbf{l} \tag{5-28}$$

这就是说，静电场中 $A$、$B$ 两点的电势差 $U_{AB}$，在数值上等于把单位正试验电荷从点 $A$ 移到点 $B$ 时，静电场力做的功.因此，如果知道了 $A$、$B$ 两点间的电势差 $U_{AB}$，就可以很方便地求得把电荷 $q$ 从点 $A$ 移到点 $B$ 时，静电场力所做的功 $W_{AB}$，即

$$W_{AB} = q\int_{AB} \mathbf{E} \cdot \mathrm{d}\mathbf{l} = qU_{AB} = q(V_A - V_B) = -q(V_B - V_A) \tag{5-29}$$

表5-1显示生物电的常见电势差只有 $10^{-3}\ \mathrm{V}$ 的量级，医学上心电图测量的基本原理就是，通过测量心脏活动引起的人体体表不同部位的微小电势差随时间的变化情况，来检查心脏功能有无异常.

表 5-1 几种常见的电势差

| 类型 | 电势差 |
|------|--------|
| 生物电 | $10^{-3}\ \mathrm{V}$ |
| 普通干电池 | $1.5\ \mathrm{V}$ |
| 汽车电源 | $12\ \mathrm{V}$ |
| 家用电源 | $110$ 或 $220\ \mathrm{V}$ |
| 特高压交流输电 | 已达 $1.0 \times 10^6\ \mathrm{V}$ |
| 特高压直流输电 | 已达 $1.1 \times 10^6\ \mathrm{V}$ |
| 闪电 | $10^8 \sim 10^9\ \mathrm{V}$ |

![](images/pages_200_250_e0d11e32f4adcde9cd33a1a1f4d582d8fc291f0c71799d84acb346c29a23242c.jpg)
心电图测量仪

顺便指出，在原子物理、核物理中，电子、质子等粒子的能量常以电子伏(符号为 $\mathrm{eV}$)为单位，$1\ \mathrm{eV}$ 表示电子通过 $1\ \mathrm{V}$ 电势差时所获得的能量. $\mathrm{eV}$ 与 $\mathrm{J}$ 间的关系为

$$1\ \mathrm{eV} = 1.602 \times 10^{-19}\ \mathrm{J}$$

在实用中，常取大地的电势为零.这样，任何导体接地后，就认为它的电势也为零.如某点相对于大地的电势差为 $380\ \mathrm{V}$，那么该点的电势就为 $380\ \mathrm{V}$.在电子仪器中，常取机壳或公共地线的电势为零，各点的电势值就等于它们与公共地线(或机壳)之间的电势差；只要测出这些电势差的数值，就可判定仪器工作是否正常.

我国于2008年投入运行的长治—荆门 $1000\ \mathrm{kV}$ 交流输电系统，仍是目前世界上电压等级最高的交流输电系统.

![](images/pages_200_250_3e70a08dfa80c4d857bbbc60b1362a5f2af1678af5adc754f9ef1b08b45dc976.jpg)
特高压交流输电

![](images/pages_200_250_b330bdac73d391d89953dd41faae9ce3b3c880cfbad4cd234088583a8dfea8ea.jpg)
特高压直流输电

2018年，我国自主设计建设的世界首个 $\pm 1100\ \mathrm{kV}$ 特高压直流输电工程淮东—皖南特高压输电工程启用送电.它是目前世界上电压等级最高、输送距离最远的直流输电系统.

### 二、点电荷电场的电势

设在点电荷 $q$ 的电场中，点 $A$ 距点电荷 $q$ 的距离为 $r$.由式(5-27)和式(5-3)可得点 $A$ 的电势为

$$V_A = \int_{A\infty} \mathbf{E} \cdot \mathrm{d}\mathbf{l} = \frac{1}{4\pi\varepsilon_0}\frac{q}{r} \tag{5-30}$$

上式表明，当 $q > 0$ 时，电场中各点的电势都是正值，随 $r$ 的增加而减小；但当 $q < 0$ 时，电场中各点的电势则都是负值，而在无限远处的电势虽为零，但电势却最高.

### 三、电势的叠加原理

如图5-27所示，真空中有一点电荷系，各电荷分别为 $q_1,q_2,\cdots,q_i,\cdots,q_n$，其中有的是正电荷，有的是负电荷.这个点电荷系所激发的电场中某点的电势如何计算呢？

从电场强度叠加原理我们知道，点电荷系的电场中某点的电场强度 $\mathbf{E}$，等于各个点电荷单独存在时在该点建立的电场强度的矢量和，即

$$\mathbf{E} = \mathbf{E}_1 + \mathbf{E}_2 + \cdots + \mathbf{E}_i + \cdots + \mathbf{E}_n$$

于是，根据电势的定义式(5-27)，可得点电荷系电场中点 $A$ 的电势为

$$V_A = \int_{A\infty} \mathbf{E} \cdot \mathrm{d}\mathbf{l}$$
$$= \int_{A\infty} \mathbf{E}_1 \cdot \mathrm{d}\mathbf{l} + \int_{A\infty} \mathbf{E}_2 \cdot \mathrm{d}\mathbf{l} + \cdots + \int_{A\infty} \mathbf{E}_n \cdot \mathrm{d}\mathbf{l}$$
$$= V_1 + V_2 + \cdots + V_n$$

式中 $V_1,V_2,\cdots,V_n$ 分别为点电荷 $q_1,q_2,\cdots,q_n$ 独立激发的电场中点 $A$ 的电势.由点电荷电势的计算式(5-30)，上式可写成

$$V_A = \frac{1}{4\pi\varepsilon_0}\sum_{i=1}^{n}\frac{q_i}{r_i} \tag{5-31}$$

上式表明，点电荷系所激发的电场中某点的电势，等于各点电荷单独存在时在该点建立的电势的代数和.这一结论叫做静电场的电势叠加原理.

若一带电体上的电荷是连续分布的，则可把它分成如图5-28所示的无限多个电荷元，电荷元 $\mathrm{d}q$ 在电场中点 $A$ 的电势为

$$\mathrm{d}V = \frac{1}{4\pi\varepsilon_0}\frac{\mathrm{d}q}{r}$$

而该点的电势则为这些电荷元电势的叠加，即

$$V = \frac{1}{4\pi\varepsilon_0}\int \frac{\mathrm{d}q}{r} \tag{5-32}$$

在真空中，当电荷系的电荷分布已知时，计算电势的方法有两种.

(1) 利用式(5-26)

$$V_A = \int_{AB} \mathbf{E} \cdot \mathrm{d}\mathbf{l} + V_B$$

计算点 $A$ 的电势.但应注意参考点 $B$ 的电势的选取，只有电荷分布在有限空间里，才能选点 $B$ 在无限远处，且其电势为零($V_{\infty} = 0$)；还应注意，在积分路径上 $\mathbf{E}$ 的函数表达式必须是知道的.

(2) 利用式(5-32)所表达的点电荷电势的叠加原理计算，即

$$V = \frac{1}{4\pi\varepsilon_0}\int \frac{\mathrm{d}q}{r}$$

下面举几个用上述两种方法计算电势的例子，供大家分析比较.

![](images/pages_200_250_6d4458281de3de92f3bcf90e0bcae68c663a688e394da825eca8e2bf304ddb9e.jpg)
图 5-27 电势叠加原理用图

![](images/pages_200_250_67cc6a773d9196bfbdda591eeb0c59ec706a39652a88bb709450bc2283f91f9e.jpg)
图 5-28 电荷连续分布带电体的电势

---

**例1** 在玻尔的氢原子模型中①，处于最低能量状态的电子位于以原子核(一个质子)为中心的半径为 $0.529 \times 10^{-10}\ \mathrm{m}$ 的圆轨道上.求质子在该轨道处产生的电势和电子在此轨道上的电势能.

**解** 电子在圆轨道上各点与核的距离 $r = 0.529 \times 10^{-10}\ \mathrm{m}$，因此，质子在该处产生的电势为

$$V = \frac{1}{4\pi\varepsilon_0}\frac{e}{r} = \frac{9.0 \times 10^9 \times 1.6 \times 10^{-19}}{0.529 \times 10^{-10}}\ \mathrm{V} = 27.2\ \mathrm{V}$$

电子在该轨道上的电势能为

$$E_{\mathrm{p}} = (-e)V = -27.2\ \mathrm{eV}$$

在讨论电子等微观粒子时，常用电子伏($\mathrm{eV}$)作为能量单位.

---

**例2** 如图5-29所示，正电荷 $q$ 均匀地分布在半径为 $R$ 的细圆环上，环心在点 $O$.试计算在环的轴线上坐标为 $x$ 处点 $P$ 的电势.

**解** 设圆环在如图5-29(a)所示的 $yz$ 平面上，坐标原点与环心 $O$ 相重合.在圆环上取一线元 $\mathrm{d}l$，其电荷线密度为 $\lambda$，故电荷元 $\mathrm{d}q = \lambda\mathrm{d}l = \frac{q}{2\pi R}\mathrm{d}l$.把它代入式(5-32)，有

$$V_P = \frac{1}{4\pi\varepsilon_0}\int_l \frac{q}{2\pi R}\frac{1}{r}\mathrm{d}l = \frac{1}{4\pi\varepsilon_0}\frac{q}{r} = \frac{1}{4\pi\varepsilon_0}\frac{q}{\sqrt{x^2 + R^2}} \tag{1}$$

图5-29(b)给出了 $x$ 轴上的电势 $V$ 随坐标 $x$ 而变化的曲线.

利用上述结果，容易计算出通过一均匀带电圆平面中心且垂直圆平面的轴线上任意点的电势.

如图5-30所示，圆平面的半径为 $R$，其中心与坐标原点 $O$ 相重合，点 $P$ 距原点为 $x$.圆平面的电荷面密度为 $\sigma = Q/\pi R^2$.把它分成许多个小圆环，图中画出了一个半径为 $r$、宽为 $\mathrm{d}r$ 的小圆环，该圆环的电荷为 $\mathrm{d}q = \sigma \cdot 2\pi r\mathrm{d}r$.

利用本例式(1)的结果，可得带电圆平面在点 $P$ 的电势为

$$V = \frac{1}{4\pi\varepsilon_0}\int_0^R \frac{\sigma 2\pi r\mathrm{d}r}{\sqrt{x^2 + r^2}} = \frac{\sigma}{2\varepsilon_0}\int_0^R \frac{r\mathrm{d}r}{\sqrt{x^2 + r^2}} = \frac{\sigma}{2\varepsilon_0}(\sqrt{x^2 + R^2} - x) \tag{2}$$

显然，当 $x \gg R$ 时，$\sqrt{x^2 + R^2} \approx x + \frac{R^2}{2x}$.由式(2)，有

$$V \approx \frac{\sigma}{2\varepsilon_0}\frac{R^2}{2x} = \frac{1}{4\pi\varepsilon_0}\frac{\sigma\pi R^2}{x} = \frac{1}{4\pi\varepsilon_0}\frac{Q}{x} \quad (x \gg R)$$

式中 $Q = \sigma\pi R^2$ 为圆平面所带的电荷.由这个结果可以看出，场点 $P$ 距场源很远时，也可以把带电圆平面视为点电荷.

![](images/pages_200_250_5b2b0da7eb9536cdf98b201df52a3b89c92ce033fe883e1d3a4ff2125bd0a2f6.jpg)
(a)

![](images/pages_200_250_ecab89f857b13795f6052a28d984654b3adc5ffa2eea990d86ae0745b30f5fb7.jpg)
图5-29 (b)

![](images/pages_200_250_46c200b6c77cad96479f1193090f7cc2ee55a58e8e1fc9278dcbea50b9a8bece.jpg)
图5-30

---

**例3** 在真空中，有一电荷为 $Q$，半径为 $R$ 的均匀带电球面.试求：(1)球面外任意两点间的电势差；(2)球面内任意两点间的电势差；(3)球面外任意点的电势；(4)球面内任意点的电势.

**解** (1)从第5-3节的例2，已知均匀带电球面外任意点的电场强度为

$$\mathbf{E} = \frac{1}{4\pi\varepsilon_0}\frac{Q}{r^2}\mathbf{e}_r \tag{1}$$

$\mathbf{e}_r$ 为沿径矢的单位矢量.若在如图5-31(a)所示的径向取 $A$、$B$ 两点，它们与球心的距离分别为 $r_A$ 和 $r_B$，那么，由式(5-28)可得 $A$、$B$ 两点之间的电势差为

$$V_A - V_B = \int_{r_A}^{r_B} \mathbf{E} \cdot \mathrm{d}\mathbf{r}$$

从图5-31(a)中可见 $\mathrm{d}\mathbf{r} = \mathrm{d}r\mathbf{e}_r$，把式(1)代入上式，积分后得

$$V_A - V_B = \frac{Q}{4\pi\varepsilon_0}\left(\frac{1}{r_A} - \frac{1}{r_B}\right) \tag{2}$$

上式表明，均匀带电球面外两点的电势差，与球面上电荷全部集中于球心时该两点的电势差是一样的.

(2)从第5-3节的例2，已知均匀带电球面内部任意点的电场强度为

$$\mathbf{E} = 0 \tag{3}$$

故由式(5-28)可得如图5-31(b)所示的球面内 $A$、$B$ 两点间的电势差为

$$V_A - V_B = \int_{r_A}^{r_B} \mathbf{E} \cdot \mathrm{d}\mathbf{r} = 0 \tag{4}$$

这表明，球面内各处的电势均相等，球面为一等势体.

(3)若取 $r_B \approx \infty$ 时 $V_B = 0$，那么由式(2)可得，均匀带电球面外任意点的电势为

$$V(r) = \frac{Q}{4\pi\varepsilon_0 r} \quad (r \geqslant R) \tag{5}$$

上式表明，均匀带电球面外任意点的电势，与球面上电荷全部集中于球心时的电势是一样的.

(4)由于带电球面为一等势体，故球面内的电势应与球面上的电势相等.球面上的电势为

$$V(R) = \frac{Q}{4\pi\varepsilon_0 R} \tag{6}$$

这也就是球面内各处的电势.由式(5)和式(6)可得均匀带电球面内、外的电势分布曲线，如图5-32所示.

![](images/pages_200_250_bcebb82743df5a1bb1db16c1706269a256ba499e85de5e95baed82c9b7c53261.jpg)
(a)

![](images/pages_200_250_c3710000ba5410f752c4c29fa87e98373218054450fab86b2e4e4a0001222b1c.jpg)
(b)

图 5-31

![](images/pages_200_250_3f69152469642e59a36b729028f7a28d5ef4802b8c8fc5f0cada49fed074f39c.jpg)
图5-32

---

**例4** "无限长"带电直导线的电势.在第5-3节的例3，我们曾用高斯定理计算了电荷线密度为 $\lambda$ 的"无限长"均匀带电直导线的电场强度.这里我们来计算该带电直导线的电势.

**解** 由第5-6节的式(5-26)

$$V_A = \int_{AB} \mathbf{E} \cdot \mathrm{d}\mathbf{l} + V_B$$

要确定电场中点 $A$ 的电势，必须要选定参考点 $B$ 的电势 $V_B$.前面在计算电荷分布在有限空间(如带电球面、电偶极子等)的电势时，曾选取"无限远"处作为电势为零的参考点，这种选取也是符合实际的.但是，对"无限长"带电直导线所建立的电场，其中任意点的电势是不能选取"无限远"处为零电势参考点的.因为，我们不能使带电直导线伸至"无限远"的同时，又把"无限远"处选定为电势为零的参考点，所以必须另选零电势的参考点.从原则上来说，除"无限远"处外，其他地方都可选.但就本题而言，可选取图5-33中点 $B$ 处的电势为零电势的参考点，即 $V_B = 0$.则点 $P$ 的电势为

$$V_P = \int_{r}^{r_B} \mathbf{E} \cdot \mathrm{d}\mathbf{r}$$

由第5-3节的例3中已知，"无限长"均匀带电直导线的电场强度为

$$\mathbf{E} = \frac{\lambda}{2\pi\varepsilon_0 r}\mathbf{e}_r$$

把它代入上式，可得选点 $B$ 为零电势的参考点时，点 $P$ 的电势为

$$V_P = \frac{\lambda}{2\pi\varepsilon_0}\int_{r}^{r_B}\frac{\mathrm{d}r}{r} = \frac{\lambda}{2\pi\varepsilon_0}\ln\frac{r_B}{r} \quad (V_B = 0)$$

![](images/pages_200_250_026f7984887d014f1bf8174b441fa99dac4574d1ca3506d04d93c3fe02deebaf.jpg)
图5-33

## 5-7 电场强度与电势梯度

### 一、等势面

前面，我们曾用电场线来形象地描绘电场中电场强度的分布.这里，我们将用等势面来形象地描绘电场中电势的分布，并指出两者的联系.

电场中电势相等的点所构成的面，叫做等势面.当电荷 $q$ 沿等势面运动时，电场力对电荷不做功，即 $q\mathbf{E} \cdot \mathrm{d}\mathbf{l} = 0$.由于 $q$、$\mathbf{E}$ 和 $\mathrm{d}\mathbf{l}$ 均不为零，故上式成立的条件是：$\mathbf{E}$ 必须与 $\mathrm{d}\mathbf{l}$ 垂直，即某点的电场强度与通过该点的等势面垂直.

前面曾用电场线的疏密程度来表示电场的强弱，这里我们也可以用等势面的疏密程度来表示电场的强弱.为此，对等势面的疏密作这样的规定：电场中任意两个相邻等势面之间的电势差都相等.根据这样的规定，图5-34示出了一些典型电场的等势面和电场线的图形.图中实线代表电场线，虚线代表等势面.从图可以看出，等势面愈密的地方，电场强度也愈大，这一点将在下面证明.

在实用中，由于电势差易于测量，因此常常是先测出电场中等电势的各点，并把这些点连起来，画出电场的等势面，再根据某点的电场强度与通过该点的等势面相垂直的特点而画出电场线，从而对电场有较全面的定性的直观了解.

![](images/pages_200_250_896a3aa392874dabc90438b79dfee237757db63bd0089832c5cea3a1f61b5c93.jpg)
(a)

![](images/pages_200_250_a22c5ecb6e4375ed82d92231ca4c4419166e34b3fe8e8e6f84be6c459756f286.jpg)
(b)

![](images/pages_200_250_3fdf8f90706ebf0034a028ae4389fd7f1aa8b2f07bf6ea4e3a9b2bda697158d0.jpg)
(c)
图 5-34 电场线与等势面
虚线为等势面，实线为电场线

### 二、电场强度与电势梯度

如图5-35所示，设想在静电场中有两个靠得很近的等势面Ⅰ和Ⅱ，它们的电势分别为 $V$ 和 $V + \Delta V$.在两等势面上分别取点 $A$ 和点 $B$，这两点非常靠近，间距为 $\Delta l$，因此，它们之间的电场强度 $\mathbf{E}$ 可以认为是不变的.设 $\Delta\mathbf{l}$ 与 $\mathbf{E}$ 之间的夹角为 $\theta$，则将单位正电荷由点 $A$ 移到点 $B$，电场力所做的功由式(5-28)得

$$-\Delta V = \mathbf{E} \cdot \Delta\mathbf{l} = E\Delta l\cos\theta \tag{5-33}$$

而电场强度 $\mathbf{E}$ 在 $\Delta\mathbf{l}$ 上的分量为 $E\cos\theta = E_l$，所以有

$$E_l = -\frac{\Delta V}{\Delta l} \tag{5-34}$$

式中 $\Delta V/\Delta l$ 为电势沿 $\Delta\mathbf{l}$ 方向的单位长度上电势的变化率.

从式(5-34)可以看出，等势面密集处的电场强度大，等势面稀疏处的电场强度小.因此从等势面的分布可以定性地看出电场强度的强弱分布情况.

若把 $\Delta l$ 取得极小，则 $\Delta V/\Delta l$ 的极限值可写作

$$\lim_{\Delta l \to 0}\frac{\Delta V}{\Delta l} = \frac{\mathrm{d}V}{\mathrm{d}l}$$

于是，式(5-34)可写为

$$E_l = -\frac{\mathrm{d}V}{\mathrm{d}l} \tag{5-35}$$

$\mathrm{d}V/\mathrm{d}l$ 是沿 $l$ 方向单位长度的电势变化率.式(5-35)表明，电场中某一点的电场强度沿任一方向的分量，等于这一点的电势沿该方向的电势变化率的负值.这就是电场强度与电势的关系.

显然，电势沿不同方向的单位长度的变化率是不同的.这里，我们只讨论电势沿两个有代表性方向的单位长度的变化率.我们知道，等势面上各点的电势是相等的.因此，电场中某一点的电势在沿等势面任一方向上的 $\mathrm{d}V/\mathrm{d}l_{\mathrm{t}} = 0$，这说明，等势面上任一点电场强度的切向分量为零，即 $E_{\mathrm{t}} = 0$.此外，如图5-36所示，由于两等势面相距很近，且两等势面法线方向的单位矢量为 $\mathbf{e}_{\mathrm{n}}$，它的方向通常规定由低电势指向高电势.于是由式(5-35)可知，电场强度沿法线方向的分量 $E_{\mathrm{n}}$ 为

$$E_{\mathrm{n}} = -\frac{\mathrm{d}V}{\mathrm{d}l_{\mathrm{n}}}$$

式中 $\mathrm{d}V/\mathrm{d}l_{\mathrm{n}}$ 是沿法线方向单位长度上电势的变化率；而且不难明白，它比任何方向上的空间变化率都大，是电势空间变化率的最大值.此外，因为等势面上任一点电场强度的切向分量为零，所以，电场中任意点 $\mathbf{E}$ 的大小就是该点 $\mathbf{E}$ 的法向分量 $E_{\mathrm{n}}$.于是，有

$$E = -\frac{\mathrm{d}V}{\mathrm{d}l_{\mathrm{n}}}$$

式中负号表示，当 $\frac{\mathrm{d}V}{\mathrm{d}l_{\mathrm{n}}} < 0$ 时，$E > 0$，即 $\mathbf{E}$ 的方向总是由高电势指向低电势，$\mathbf{E}$ 的方向与 $\mathbf{e}_{\mathrm{n}}$ 的方向相反.写成矢量式，则有

$$\mathbf{E} = -\frac{\mathrm{d}V}{\mathrm{d}l_{\mathrm{n}}}\mathbf{e}_{\mathrm{n}} \tag{5-36}$$

上式表明，在电场中任意一点的电场强度 $\mathbf{E}$，等于该点的电势沿等势面法线方向的变化率的负值.这也就是说，在电场中任一点 $\mathbf{E}$ 的大小，等于该点电势沿等势面法线方向的空间变化率，$\mathbf{E}$ 的方向与法线方向相反.式(5-36)是电场强度与电势关系的矢量表达式，较之式(5-35)更具普遍性.式(5-36)也是电场强度常用伏每米(即 $\mathrm{V \cdot m^{-1}}$)作为其单位名称的缘由.

一般说来，在直角坐标系中，电势 $V$ 是坐标 $x$、$y$ 和 $z$ 的函数.因此，如果把 $x$ 轴、$y$ 轴和 $z$ 轴正方向分别取作 $\Delta\mathbf{l}$ 的方向，则由式(5-35)可得，电场强度在这三个方向上的分量分别为

$$E_x = -\frac{\partial V}{\partial x},\ E_y = -\frac{\partial V}{\partial y},\ E_z = -\frac{\partial V}{\partial z} \tag{5-37}$$

于是电场强度与电势关系的矢量表达式可写成

$$\mathbf{E} = -\left(\frac{\partial V}{\partial x}\mathbf{i} + \frac{\partial V}{\partial y}\mathbf{j} + \frac{\partial V}{\partial z}\mathbf{k}\right) \tag{5-38}$$

应当指出，电势 $V$ 是标量，与矢量 $\mathbf{E}$ 相比，$V$ 比较容易计算，因此在实际计算时，常是先计算电势 $V$，然后再用式(5-38)来求出电场强度 $\mathbf{E}$.

在数学上，常把标量函数 $f(x,y,z)$ 的梯度 $\mathrm{grad}\,f$ 定义为

$$\mathrm{grad}\,f = \frac{\partial f}{\partial x}\mathbf{i} + \frac{\partial f}{\partial y}\mathbf{j} + \frac{\partial f}{\partial z}\mathbf{k}$$

$\mathrm{grad}\,f$ 是坐标 $x,y,z$ 的矢量函数，也可以写成 $\nabla f$.因此式(5-38)可写为

$$\mathbf{E} = -\mathrm{grad}\,V = -\nabla V$$

即电场强度 $\mathbf{E}$ 等于电势梯度的负值.

![](images/pages_200_250_658394175613dbcc8e0a9b35475c4ff6f93ce929f27516623bbf5caba19d8428.jpg)
图 5-35 $\mathbf{E}$ 和 $V$ 的关系

![](images/pages_200_250_cf9fa6028563a31b84d7ffc05cbcf0c6d2f19488803f59ff8474f23d16a6f05b.jpg)
图5-36 电场中一点的场强方向与等势面法线方向相反

---

**例1** 用电场强度与电势的关系，求均匀带电细圆环轴线上一点的电场强度.

**解** 在第5-6节的例2中，我们已求得在 $x$ 轴上点 $P$ 的电势为

$$V = \frac{1}{4\pi\varepsilon_0}\frac{q}{(x^2 + R^2)^{1/2}}$$

式中 $R$ 为圆环的半径.由式(5-37)可得点 $P$ 的电场强度为

$$E = E_x = -\frac{\partial V}{\partial x} = -\frac{\partial}{\partial x}\left[\frac{1}{4\pi\varepsilon_0}\frac{q}{(x^2 + R^2)^{1/2}}\right] = \frac{1}{4\pi\varepsilon_0}\frac{qx}{(x^2 + R^2)^{3/2}}$$

这个结果虽与第5-2节例1的结果相同，但计算要简便得多.

---

**例2** 求电偶极子电场中任意一点 $A$ 的电势和电场强度.

**解** 图5-37所示的电偶极子的电偶极矩为 $\mathbf{p} = q\mathbf{r}_0$.设点 $A$ 与 $-q$ 和 $+q$ 均在 $Oxy$ 平面内，点 $A$ 到点 $O$ 的距离为 $r$. $+q$ 及 $-q$ 在点 $A$ 的电势分别为

$$V_+ = \frac{1}{4\pi\varepsilon_0}\frac{q}{r_+}$$

和

$$V_- = -\frac{1}{4\pi\varepsilon_0}\frac{q}{r_-}$$

根据电势的叠加原理，点 $A$ 的电势为

$$V = V_+ + V_- = \frac{q}{4\pi\varepsilon_0}\left(\frac{1}{r_+} - \frac{1}{r_-}\right) = \frac{q}{4\pi\varepsilon_0}\left(\frac{r_- - r_+}{r_+ r_-}\right)$$

对电偶极子来说，$r_0 \ll r$，所以 $r_- - r_+ \approx r_0\cos\theta$，及 $r_- r_+ \approx r^2$，于是，上式可写成

$$V \approx \frac{q}{4\pi\varepsilon_0}\frac{r_0\cos\theta}{r^2} = \frac{1}{4\pi\varepsilon_0}\frac{p\cos\theta}{r^2}$$

这表明，在电偶极子的电场中，远离电偶极子一点的电势与电偶极矩 $p$ 的大小成正比，与 $p$ 和 $r$ 之间夹角的余弦成正比，而与 $r$ 的二次方成反比.

式(1)也可用点 $A$ 的坐标 $x$、$y$ 写成

$$V = \frac{p}{4\pi\varepsilon_0}\frac{x}{(x^2 + y^2)^{3/2}}$$

故由上式和式(5-37)可得点 $A$ 的电场强度 $\mathbf{E}$ 在 $x$、$y$ 轴的分量分别为

$$E_x = -\frac{\partial V}{\partial x} = -\frac{p}{4\pi\varepsilon_0}\frac{y^2 - 2x^2}{(x^2 + y^2)^{5/2}}$$

$$E_y = -\frac{\partial V}{\partial y} = \frac{p}{4\pi\varepsilon_0}\frac{3xy}{(x^2 + y^2)^{5/2}}$$

于是，点 $A$ 的电场强度 $\mathbf{E}$ 的值为

$$E = \frac{p}{4\pi\varepsilon_0}\frac{(4x^2 + y^2)^{1/2}}{(x^2 + y^2)^2} \tag{2}$$

当 $y = 0$ 时，即点 $A$ 在电偶极子的延长线上，有

$$E = \frac{2p}{4\pi\varepsilon_0 x^3} \tag{3}$$

当 $x = 0$ 时，即点 $A$ 在电偶极子的中垂线上，有

$$E = \frac{p}{4\pi\varepsilon_0}\frac{1}{y^3} \tag{4}$$

式(3)和式(4)与第5-2节所得的结果也是相同的.

![](images/pages_200_250_4f84bae863ff867d083960daeb990feb6f1a51917d52ded244f283aab2373603.jpg)
图5-37

## 5-8 静电场中的电偶极子

在研究电介质的极化机理、电场对有极分子的作用等问题时，电场对电偶极子的作用以及电偶极子对电场的影响都是十分重要的问题.

### 一、外电场对电偶极子的力矩和取向作用

如图5-38所示，在电场强度为 $\mathbf{E}$ 的均匀电场中，放置一电偶极矩为 $\mathbf{p} = q\mathbf{r}_0$ 的电偶极子.电场作用在 $+q$ 和 $-q$ 上的力分别为 $\mathbf{F}_+ = q\mathbf{E}$ 和 $\mathbf{F}_- = -q\mathbf{E}$.于是作用在电偶极子上的合力为

$$\mathbf{F} = \mathbf{F}_+ + \mathbf{F}_- = q\mathbf{E} - q\mathbf{E} = 0$$

这表明，在均匀电场中，电偶极子不受电场力的作用.但是，由于力 $\mathbf{F}_+$ 和 $\mathbf{F}_-$ 的作用线不在同一直线上，它们构成力矩.根据力矩的定义，电偶极子所受的力矩为

$$M = qr_0E\sin\theta = pE\sin\theta \tag{5-39}$$

上式的矢量形式为

$$\mathbf{M} = \mathbf{p} \times \mathbf{E} \tag{5-40}$$

在力矩作用下，电偶极子将在图示情况下作顺时针转动.当 $\theta = 0$，即电偶极子的电矩 $\mathbf{p}$ 的方向与电场强度 $\mathbf{E}$ 的方向相同时，电偶极子所受力矩为零，这个位置是电偶极子的稳定平衡位置.应当指出，当 $\theta = \pi$，即 $\mathbf{p}$ 的方向与 $\mathbf{E}$ 的方向相反时，电偶极子所受的力矩虽也为零，但这时电偶极子处于非稳定平衡位置，只要 $\theta$ 稍微偏离这个位置，电偶极子将在力矩作用下，使 $\mathbf{p}$ 的方向转至与 $\mathbf{E}$ 的方向相一致.关于这一点，下面我们还将从电势能的角度作些讨论.

如果电偶极子放在不均匀电场中，这时作用在 $+q$ 和 $-q$ 上的力为

$$\mathbf{F} = \mathbf{F}_+ + \mathbf{F}_- = q\mathbf{E}_+ - q\mathbf{E}_- \neq 0$$

所以，在非均匀电场中，电偶极子不仅要转动，而且还会在电场力作用下发生移动.

![](images/pages_200_250_de4107c3f00db75db2088ccd756cf20001e45dcb019ff96fcfa6f00ba9ec0fbd.jpg)
图5-38 在均匀电场中电偶极子所受的力矩

### 二、电偶极子在电场中的电势能和平衡位置

仍如图5-38所示，电矩为 $\mathbf{p} = q\mathbf{r}_0$ 的电偶极子处于电场强度为 $\mathbf{E}$ 的均匀电场中.设 $+q$ 和 $-q$ 所在处的电势分别为 $V_+$ 和 $V_-$，则此电偶极子的电势能为

$$E_{\mathrm{p}} = qV_+ - qV_- = -q\left(-\frac{V_+ - V_-}{r_0\cos\theta}\right)r_0\cos\theta = -qr_0E\cos\theta$$

有

$$E_{\mathrm{p}} = -\mathbf{p} \cdot \mathbf{E} \tag{5-41}$$

上式表明，在均匀电场中电偶极子的电势能与电偶极矩在电场中的方位有关.当电偶极子的电偶极矩 $\mathbf{p}$ 的方向与 $\mathbf{E}$ 一致时($\theta = 0$)，其电势能 $E_{\mathrm{p}} = -pE$，此时，电势能最低；当 $\mathbf{p}$ 与 $\mathbf{E}$ 垂直时($\theta = \pi/2$)，其电势能为零；当 $\mathbf{p}$ 的方向与 $\mathbf{E}$ 的相反时($\theta = \pi$)，其电势能 $E_{\mathrm{p}} = pE$，此时，电势能最大.从能量的观点来看，能量越低，系统的状态越稳定.由此可见，电偶极子电势能最低的位置，即为稳定平衡位置.这就是说，在电场中的电偶极子，一般情况下总具有使自己的 $\mathbf{p}$ 转向 $\theta = 0$ 的趋势.电偶极子的这个特性对理解电介质中有极分子的极化现象是非常重要的，我们将在第六章第6-2节中讲到.

"""

with open('chapters/05_第五章_静电场_fixed.md', 'a', encoding='utf-8') as f:
    f.write(content)

print("Batch 3 (5-6, 5-7, 5-8) appended successfully.")
