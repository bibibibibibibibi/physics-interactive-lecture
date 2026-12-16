#!/usr/bin/env python3
# -*- coding: utf-8 -*-
content = r"""

## 5-4 密立根测定电子电荷的实验

在历史上，电子的电荷最早是美国物理学家密立根(R.A.Millikan,1868—1953)领导的小组于1907—1913年从实验中测得的.为此，他于1923年获诺贝尔物理学奖.这个实验要观察均匀电场中带电油滴的运动，实验装置如图5-24所示.油滴从喷雾器喷出，并通过平板顶上的一个小孔落到两个水平放置的平行平板之间的空间.由于喷嘴处的摩擦作用，或由于油滴受到X射线、$\gamma$ 射线等的作用，都会使得一些油滴带电.设一油滴带的电荷为 $-q$，如果两板间没有电场，则油滴将在重力作用下下落.在下落过程中，油滴速度逐渐增加，此时它除受到向下的重力作用外，还要受到两板间的流体(即空气)对它的黏性力作用，黏性力方向是竖直向上的，因此油滴将很快地达到以恒定的速度(即终极速度) $v_1$ 下落.终极速度 $v_1$ 依赖于油滴的尺寸、油质和流体的性质等因素.如以 $\mathbf{P}$ 代表油滴所受的重力，$\mathbf{F}_{\mathrm{f}}$ 代表油滴在空气中所受的黏性力，当没有外电场作用，且油滴达到终极速度时，有

$$\mathbf{P} + \mathbf{F}_{\mathrm{f}} = 0$$

式中 $\mathbf{F}_{\mathrm{f}} = 6\pi\eta r\mathbf{v}_1$，$r$ 为油滴的半径，$\eta$ 为气体的黏度.如以 $m$ 代表油滴的质量，于是有

$$v_1 = \frac{mg}{6\pi\eta r} \tag{5-17}$$

油滴的质量 $m$ 很小，不能从实验直接测得，但是油滴的终极速度 $v_1$ 和半径 $r$ 可由显微镜观察测得，$\eta$ 是已知的，所以由式(5-17)可算出油滴的质量.

当两板加以如图所示的给定电压时，两板间就存在电场强度大小为 $E$、方向竖直向下的静电场，这时带电的油滴又要受到 $\mathbf{F}_{\mathrm{e}} = -q\mathbf{E}$ 的电场力作用.在这种情况下，油滴将受到重力 $\mathbf{P}$、黏性力 $\mathbf{F}_{\mathrm{f}}$ 和电场力 $\mathbf{F}_{\mathrm{e}}$ 三个力的作用.改变两板间的电压，即改变两板间的 $E$，可使油滴达到新的终极速度 $v_2$.此时，作用在油滴上的合力又为零了，有

$$\mathbf{P} + \mathbf{F}_{\mathrm{f}} + \mathbf{F}_{\mathrm{e}} = 0$$

即

$$mg - 6\pi\eta r v_2 - qE = 0$$

于是有

$$v_2 = \frac{-qE + mg}{6\pi\eta r} \tag{5-18}$$

从式(5-17)和式(5-18)中消去 $mg$，可求得油滴所带的电荷为

$$q = \frac{6\pi\eta r(v_1 - v_2)}{E} \tag{5-19}$$

由于 $r$、$v_1$、$v_2$ 和 $E$ 均可由实验测定，而 $\eta$ 是已知的，故可由上式求出油滴所带的电荷.

应当指出，各个油滴所带电荷的符号和多少是很不相同的，所以，在实验过程中，必须改变加在两平行板间的电压，才能选出某个欲测的油滴来.量度具有不同电荷的油滴的终极速度 $v_1$ 和 $v_2$ 以及相应的电场强度，就可以算出油滴可能具有的电荷了.在1907年到1913年期间，密立根及其合作者经过长时期的实验研究，得出了所测电荷 $q$ 是电子电荷的绝对值 $e = 1.602 \times 10^{-19}\ \mathrm{C}$ 的整数倍的结论，即

$$q = ne, \quad n = 1,2,3,\cdots$$

在这以后，人们还做了很多其他实验，都得出了与密立根实验相同的结果.因此，可以认为在自然界中所观察到的电荷均为电子电荷的绝对值 $e$ 的整数倍.这也是自然界中一条基本的定律，它表明电荷是量子化的.直到现在，还没有找到足够的实验证据来否定这条定律.①

最后讲述一些有关油滴实验的事.密立根在实验早期是用水滴进行测量的，因水滴易于蒸发，实验结果很不稳定.1913年密立根的博士生哈维·弗雷彻(Harvey Fletcher)用油滴替代水滴，并改进了实验设备.他们一起进行实验得出较水滴要稳定得多的结果.论文以密立根署名发表，后来弗雷彻以博士论文单独具名发表.

中国学者李耀邦(1884—1940)在芝加哥大学跟随密立根从事电荷的测定工作.1914年，他用紫胶替代油滴，测得的 $e$ 平均值较之油滴实验结果要精确得多.他并于1914年以《以密立根方法利用固体球测定 $e$ 值》为题发表了他的博士论文，刊登在《物理评论》上.

![](images/pages_200_250_bd81eb2db538b829a96b53946dd3152718bf64babdf54be124a7f3a06e0d78d3.jpg)
密立根

![](images/pages_200_250_c3082b1012e9893c2873e7c551dbcbdefcbced15528ba0a1c12fd65c784bf247.jpg)
MOD-5B 型密立根油滴仪

![](images/pages_200_250_ba5be3a5891f6f7bd9be79d57f343f9eb292efb867d85aa5692c05d96796235a.jpg)
图5-24 测定电子电荷的密立根油滴实验装置示意图

## 5-5 静电场的环路定理 电势能

在牛顿力学中，我们曾论证了保守力——万有引力和弹性力对质点做功只与起始和终了位置有关，而与路径无关这一重要特性，并由此而引入相应的势能概念.那么静电场力——库仑力的情况怎样呢？是否也具有保守力做功的特性而可引入电势能的概念？

### 一、静电场力所做的功

如图5-25所示，一正点电荷 $q$ 固定于原点 $O$，试验电荷 $q_0$ 在 $q$ 的电场中由点 $A$ 沿任意路径 $ACB$ 到达点 $B$.在路径上的点 $C$ 处取位移元 $\mathrm{d}\mathbf{l}$，从原点 $O$ 到点 $C$ 的位矢为 $\mathbf{r}$.电场力对 $q_0$ 做的元功为

$$\mathrm{d}W = q_0\mathbf{E} \cdot \mathrm{d}\mathbf{l}$$

已知点电荷的电场强度为

$$\mathbf{E} = \frac{1}{4\pi\varepsilon_0}\frac{q}{r^2}\mathbf{e}_r$$

式中 $\mathbf{e}_r$ 为沿位矢的单位矢量，于是元功可写为

$$\mathrm{d}W = \frac{1}{4\pi\varepsilon_0}\frac{qq_0}{r^2}\mathbf{e}_r \cdot \mathrm{d}\mathbf{l}$$

从图5-25可以看出 $\mathbf{e}_r \cdot \mathrm{d}\mathbf{l} = \mathrm{d}l\cos\theta = \mathrm{d}r$，式中 $\theta$ 是 $\mathbf{E}$ 与 $\mathrm{d}\mathbf{l}$ 之间的夹角.所以上式可写成

$$\mathrm{d}W = \frac{1}{4\pi\varepsilon_0}\frac{qq_0}{r^2}\mathrm{d}r$$

于是，在试验电荷 $q_0$ 从点 $A$ 移至点 $B$ 的过程中，电场力所做的功为

$$W = \int \mathrm{d}W = \frac{qq_0}{4\pi\varepsilon_0}\int_{r_A}^{r_B}\frac{\mathrm{d}r}{r^2} = \frac{qq_0}{4\pi\varepsilon_0}\left(\frac{1}{r_A} - \frac{1}{r_B}\right) \tag{5-20}$$

式中 $r_A$ 和 $r_B$ 分别为试验电荷移动时的起点和终点距点电荷 $q$ 的距离.上式表明，在点电荷 $q$ 的非匀强电场中，电场力对试验电荷 $q_0$ 所做的功，只与其移动时的起始和终了位置有关，而与所经历的路径无关.

任意带电体都可看成由许多点电荷组成的点电荷系.由电场强度叠加原理已知，点电荷系的电场强度 $\mathbf{E}$ 为各点电荷电场强度的叠加，即 $\mathbf{E} = \mathbf{E}_1 + \mathbf{E}_2 + \cdots$，因此任意点电荷系的电场力对试验电荷 $q_0$ 所做的功，等于组成此点电荷系的各点电荷的电场力所做功的代数和，即

$$W = q_0\int_l \mathbf{E} \cdot \mathrm{d}\mathbf{l} = q_0\int_l \mathbf{E}_1 \cdot \mathrm{d}\mathbf{l} + q_0\int_l \mathbf{E}_2 \cdot \mathrm{d}\mathbf{l} + \cdots$$

上式中每一项都与路径无关，所以它们的代数和也必然与路径无关.由此得出如下结论：一试验电荷 $q_0$ 在静电场中从一点沿任意路径运动到另一点时，静电场力对它所做的功，仅与试验电荷 $q_0$ 及路径的起点和终点位置有关，而与该路径的形状无关.

![](images/pages_200_250_2fbab96088c41e364320ce97034e263ff487e75a31300f6366c127b9f1a54223.jpg)
图 5-25 非匀强电场中电场力所做的功

### 二、静电场的环路定理

在静电场中，若将试验电荷 $q_0$ 沿闭合路径移动一周，电场力做的功可表示为

$$W = \oint_l q_0\mathbf{E} \cdot \mathrm{d}\mathbf{l} = q_0\oint_l \mathbf{E} \cdot \mathrm{d}\mathbf{l}$$

由电场力做功与路径无关，只与起始和终了位置有关这一性质出发，下面即将证明：将试验电荷沿闭合路径移动一周，电场力的功为零，即

$$q_0\oint_l \mathbf{E} \cdot \mathrm{d}\mathbf{l} = 0 \tag{5-21}$$

如图5-26所示，设试验电荷 $q_0$ 在静电场中运动，经历的闭合路径为 $ABCDA$，电场力的功为

$$W = q_0\oint_l \mathbf{E} \cdot \mathrm{d}\mathbf{l} = q_0\int_{ABC} \mathbf{E} \cdot \mathrm{d}\mathbf{l} + q_0\int_{CDA} \mathbf{E} \cdot \mathrm{d}\mathbf{l}$$

由于

$$\int_{CDA} \mathbf{E} \cdot \mathrm{d}\mathbf{l} = -\int_{ADC} \mathbf{E} \cdot \mathrm{d}\mathbf{l}$$

而且电场力做功与路径无关，即

$$q_0\int_{ADC} \mathbf{E} \cdot \mathrm{d}\mathbf{l} = q_0\int_{ABC} \mathbf{E} \cdot \mathrm{d}\mathbf{l}$$

这样，把它们代入式(5-22)得

$$q_0\oint_l \mathbf{E} \cdot \mathrm{d}\mathbf{l} = q_0\int_{ABC} \mathbf{E} \cdot \mathrm{d}\mathbf{l} - q_0\int_{ADC} \mathbf{E} \cdot \mathrm{d}\mathbf{l} = 0$$

此结果即式(5-21).

在式(5-21)中，由于试验电荷 $q_0$ 不为零，故式(5-21)成立的条件必须为

$$\oint_l \mathbf{E} \cdot \mathrm{d}\mathbf{l} = 0 \tag{5-23}$$

上式表明，在静电场中，电场强度 $\mathbf{E}$ 沿任意闭合路径的线积分为零. $\mathbf{E}$ 沿任意闭合路径的线积分又叫做 $\mathbf{E}$ 的环流，故上式也表明，在静电场中电场强度 $\mathbf{E}$ 的环流为零，这叫做静电场的环路定理.它与高斯定理一样，也是表述静电场性质的一个重要定理.

至此，我们明白了静电场力与万有引力、弹性力一样，也都是保守力；静电场也是保守场.

![](images/pages_200_250_77a992bf580fa0630277bdf26162982df9b30eacbfbed3004ed7bbafa07574ee.jpg)
图5-26 $q_0$ 沿闭合路径移动一周电场力做功为零

### 三、电势能

在力学中，由于重力、弹性力这一类保守力做功具有与路径无关的特点，我们曾引进重力势能和弹性势能.从上面的讨论中我们知道，静电场力也是保守力，它对试验电荷所做的功也具有与路径无关的特性，因此电荷在静电场中的一定位置上具有一定的电势能，这个电势能是属于电荷-电场系统的.这样静电场力对电荷所做的功就等于电荷电势能的改变量.如果以 $E_{\mathrm{p}A}$ 和 $E_{\mathrm{p}B}$ 分别表示试验电荷 $q_0$ 在电场中点 $A$ 和点 $B$ 处的电势能，则试验电荷从 $A$ 移动到 $B$，静电场力对它做的功为

$$W_{AB} = E_{\mathrm{p}A} - E_{\mathrm{p}B} = -(E_{\mathrm{p}B} - E_{\mathrm{p}A})$$

或

$$q_0\int_{AB} \mathbf{E} \cdot \mathrm{d}\mathbf{l} = E_{\mathrm{p}A} - E_{\mathrm{p}B} = -(E_{\mathrm{p}B} - E_{\mathrm{p}A}) \tag{5-24}$$

电势能也和重力势能一样，是一个相对的量.因此，要决定电荷在电场中某一点电势能的值，也必须先选择一个电势能参考点，并设电荷在该点的电势能为零.这个参考点的选择是任意的，处理问题时怎样方便就怎样选取.在式(5-24)中，若选 $q_0$ 在点 $B$ 处的电势能为零，即 $E_{\mathrm{p}B} = 0$，则有

$$E_{\mathrm{p}A} = q_0\int_{AB} \mathbf{E} \cdot \mathrm{d}\mathbf{l} \quad (E_{\mathrm{p}B} = 0) \tag{5-25}$$

这表明，试验电荷 $q_0$ 在电场中某点处的电势能，就等于把它从该点移到零电势能处静电场力所做的功.

在国际单位制中，电势能的单位名称是焦耳，符号为 $\mathrm{J}$.

"""

with open('chapters/05_第五章_静电场_fixed.md', 'a', encoding='utf-8') as f:
    f.write(content)

print("Batch 2 (5-4 and 5-5) appended successfully.")
