## 第九章 振动

## 9-1 简谐振动 振幅 周期和频率 相位

### 一、简谐振动

![](../images_vol2/pages_0_50_d0a72ee3f14cc06b8f719e6510d5a420c567438fde8eea10df9feb73f92dfad7.jpg)

![](../images_vol2/pages_0_50_2c67510f447570ee7bd67136bea4e81003d893ec65f86327827c533358a90752.jpg)

外力为零，位置O叫做平衡位置。取平衡位置0为坐标原点，水平向右为 $O x$ 轴的正方向.现将物体向右移到位置B[图9-1(b)].此时，由于弹簧被拉长而使物体受到一个指向平衡位置的弹性力.撤去外力后，物体将会在弹性力的作用下向

左加速运动，当抵达平衡位置时，物体所受的弹性力减小到零.但物体的惯性会使它继续向左运动，致使弹簧被压缩，因弹簧被压缩而出现的弹性力将阻碍物体的运动，使物体的运动速度减小，到达点C时，速度减小到零[图9-1(c)].此时物体又将在弹性力的作用下，从C点返回，向右运动.这样，在弹性力作用下，物体将在平衡位置附近作往复运动，这一包含轻质弹簧和物体的振动系统

![](../images_vol2/pages_0_50_185fd2fda74bfb71cece7660868500fa6b3870ee5ccfdb0c475a4c42c613f8ea.jpg)  
图 9-1 弹簧振子的振动

由胡克定律可知，物体所受到的弹性力F与物体相对于平衡位置的位移x成正比，其方向与位移的方向相反，始终指向平衡位置，故此力常称为恢复力.于是有

\boxed { F = - k x }

式中比例常量为弹簧的弹性系数，它由弹簧本身的性质(材料、形状、大小等)所决定，负号表示力与位移的方向相反.根据牛顿第二定律，物体的加速度为

a = { \cfrac { F } { m } } = - { \cfrac { k } { m } } x\tag{9-1}

对于一个给定的弹簧振子，k与m都是常量，而且都是正值，其比值可用另一个常量 $\omega$ 的二次方表示，即

{ \frac { k } { m } } = { \omega } ^ { 2 }\tag{9-2}

这样式(9-1)可写成

a = - { \omega } ^ { 2 } x\tag{9-3}

上式说明，弹簧振子的加速度 $a$ 与位移的大小x成正比，而且方向相反.人们把具有这种特征的振动叫做简谐振动.

式(9-3)也可写成

{ \frac { \operatorname { d } ^ { 2 } { \boldsymbol { x } } } { \operatorname { d } t ^ { 2 } } } = - \omega ^ { 2 } { \boldsymbol { x } }\tag{9-4}

这就是简谐振动的运动微分方程，其解为

x = A \cos ( \omega t + \varphi )\tag{9-5}

它是简谐振动的运动方程，简称简谐振动方程.式中A和φ是积分常量，它们的物理意义将在下面讨论：由上式可知，当物体作简谐振动时，其位移是时间的余弦函数①.这也就是为什么把运动方程具有式(9-3)一式(9-5)形式的振动叫做简谐振动的原因.

将式(9-5)对时间求一阶、二阶导数，可分别得到简谐振动物体的速度v和加速度a：

v = { \frac { \mathrm { d } x } { \mathrm { d } t } } = - \omega A \sin \left( \omega t + \varphi \right)\tag{9-6}

a = { \frac { \mathrm { d } ^ { 2 } x } { \mathrm { d } t ^ { 2 } } } = - \omega ^ { 2 } A \cos \left( \omega t + \varphi \right)\tag{9-7}

由式(9-5)、式(9-6)和式(9-7),可作出图9-2所示的 $x - t , v - t$ 和 a-t 图.由图可以看出，物体作简谐振动时，它的位移、速度和加速度都是作相同周期性变化的.

现在我们来讨论式(9-5)中描述简谐振动特征的物理量 $A \setminus \omega \setminus \left( \omega t + \varphi \right)$ 及其相关概念：振

![](../images_vol2/pages_0_50_9c0dd64e07be0d83b9d377effe6a7ad1906180b05cc4cddf104dc92f63c9bfe5.jpg)  
图9-2简谐振动图解(φ=0)

幅、周期(频率、角频率)和相位(初相位），其中相位的概念尤为重要.

### 二、振幅

在简谐振动方程 $x = A \cos \left( \omega t + \varphi \right)$ 中，因为 $\cos { \left( \omega t + \varphi \right) }$ 的值在+1和-1之间，所以物体的位移亦在+A和-A之间.我们把简谐振动物体离开平衡位置最大位移的绝对值A，称为振幅.

### 三、周期和频率

物体作一次完全振动所经历的时间叫做振动的周期，用T表示，周期的单位名称是秒，符号为s.例如在图9-1中，物体自位置B经0到达C，然后再回到B.所经历的时间就是一个周期.所以物体在任意时刻t的位移和速度，应与物体在时刻t+T的位移和速度完全相同，于是有

x = A \cos \left( \omega t + \varphi \right) = A \cos \left[ \omega \left( t + T \right) + \varphi \right] = A \cos \left( \omega t + \varphi + \omega T \right)

![](../images_vol2/pages_0_50_ba16e1dfef3e840ca4b26a4c343b4b711f1025dafb1e812afdfe6f7f1db6845c.jpg)

![](../images_vol2/pages_0_50_28ca7d6a9cd03113f189623595726b025760115871dbd4a381b249408ae16e39.jpg)

由于余弦函数的周期性，物体作一次完全振动后应有 $\omega T = 2 \pi .$ 于是，可得

T { = } \frac { 2 \pi } { \omega }\tag{9-8}

由于弹簧振子的 $\omega = \sqrt { k / m }$ ，所以弹簧振子的周期为

T = 2 \pi { \sqrt { \frac { m } { k } } }\tag{9-9}

单位时间内物体所作的完全振动的次数叫做频率，用ν表示，它的单位名称是赫兹，符号为Hz.显然，频率与周期的关系为

\nu = { \frac { 1 } { T } } = { \frac { \omega } { 2 \pi } }\tag{9-10}

由此还可知

\omega = 2 \pi \nu\tag{9-11}

即 $\omega$ 等于物体在单位时间内所作的完全振动次数的2π倍， $\omega$ 叫做角频率(又称圆频率），单位是 $\mathrm { { r a d } } \cdot \mathrm { { s } } ^ { - 1 } ,$ (弧度每秒).至于弹簧振子的频率，不难得知为

\nu = \frac { 1 } { 2 \pi } \ \sqrt { \frac { k } { m } }\tag{9-12}

由于弹簧振子的角频率 $\omega = \sqrt { k / m }$ 是由弹簧振子的质量m和弹性系数k所决定的，所以周期和频率只和振动系统本身的物理性质有关.这种只由振动系统本身的固有属性所决定的周期和频率，叫做振动的固有周期和固有频率.

### 四、相位

在力学中，物体在某一时刻的运动状态可用位矢和速度来描述，下面可以看到，对振幅和角频率都已给定的简谐振动，它的运动状态可用“相位”这一物理量来决定.由式(9-5)和式(9-6)可看出，当振幅A和角频率 $\omega$ 一定时，振动物体在任一时刻相对平衡位置的位移和速度都取决于物理量 $\left( \omega t + \varphi \right)$ .也就是说，$( \omega t + \varphi )$ 既决定了振动物体在任意时刻相对平衡位置的位移，也决定了它在该时刻的速度. $( \omega t { + } \varphi )$ 叫做振动的相位，它是决定简谐振动物体运动状态的物理量.例如图9-1中的弹簧振子，当相位 $\left( \omega t _ { 1 } + \varphi \right) = \pi / 2$ 时， $x = 0 , v = - \omega A$ ,即在 $t _ { 1 }$ 时刻物体在平衡位置，并以速率ωA向左运动；而当相位 $\left( \omega t _ { 2 } + \varphi \right) = 3 \pi / 2$ 时， $x = 0v = \omega A$ ,即在 $t _ { 2 }$ 时刻物体也在平衡位置，但以速率ωA向右运动.可见，在 $t _ { 1 }$ 和 $t _ { 2 }$ 两时刻，由于振动的相位不同，物体的运动状态也不相同.此外，当振动物体的相位经历了 $2 \pi$ 的变化，亦即相位由 $\left( \omega t + \varphi \right)$ 变为 $\left( \omega t + \varphi + 2 \pi \right) = \left[ \omega \left( { { t + T } } \right) + \varphi \right]$ ,振动经历了一个周期时，物体恢复到原来的运动状态。由此可见，用相位描述物体的运动状态，还能充分体现出简谐振动的周期性.

当 $t = 0$ 时，相位 $( \omega t + \varphi ) = \varphi$ 故 $\nsupseteq$ 叫做初相位，简称初相.它是决定初始时刻(即开始计时的起点)振动物体运动状态的物理量.例如，若 $\varphi = 0$ ,则在 $t = 0$ 时，由式(9-5)和式(9-6)可分别得出 $x _ { 0 } = A$ 及 $v _ { 0 } = 0$ ，这表示我们所选的计时起点，是物体位于正最大位移处且速率为零的这一时刻

### 五、常量A和 $\varphi$ 的确定

如前所述，简谐振动方程 $x = A \cos \left( \omega t + \varphi \right)$ 中的角频率 $\omega$ 是由振动系统本身的性质所决定的.那么，现在来说明在角频率已经确定的条件下，如果已经知道了 $t = 0$ 时物体相对平衡位置的位移 $x _ { 0 }$ 和速度 $v _ { 0 }$ ，就可确定出振动的振幅A和初相 $\varphi .$ 由式(9-5)和(9-6)可得

\begin{array} { c } { { x _ { 0 } = A \cos \varphi } } \\ { {  } } \\ { { { v _ { 0 } = - \omega A \sin \varphi } } } \end{array}

其中 $\omega A$ 即为简谐振动的最大速率.当速率最大时振子的位移为零.而由此两式可得A、φ的解为

A = \sqrt { x _ { 0 } ^ { 2 } + \frac { v _ { 0 } ^ { 2 } } { \omega ^ { 2 } } }\tag{9-13}

\tan \ \varphi = { \frac { - v _ { 0 } } { \omega x _ { 0 } } }\tag{9-14}

式中 $\varphi$ 所在象限可由 $x _ { 0 }$ 及 $v _ { 0 }$ 的正负号确定。

一般约定：当 $x _ { 0 } { > } 0 \ 、 v _ { 0 } { < } 0$ 时的 $\varphi$ 取在第一象限的值： $\mathrm { \Delta } x _ { 0 } < 0 \mathrm { \Delta } , v _ { 0 } < 0$ 时的 $\varphi$ 取在第二象限的值 $\circ _ { \ast } x _ { 0 } < 0 \dots v _ { 0 } > 0$ 时的 $\varphi$ 取在第三象限的值 $\mathrm { ; } x _ { 0 } \mathrm { > } 0 \mathrm { ~ . } v _ { 0 } \mathrm { > } 0$ 时的 $\varphi$ 取在第四象限的值.

物体在 $t = 0$ 时的位移 $x _ { 0 }$ 和速度 $v _ { \mathrm { 0 }$ 叫做初始条件.上述结果说明，对一定的弹簧振子(即ω为已知量），它的振幅A和初相 $\varphi$ 是由初始条件决定的.

总之，对干给定的振动系统。周期(或频率)由振动系统本身的性质决定，而 振幅和初相则由初始条件决定。

![](../images_vol2/pages_0_50_0760766ff8073b1faa5f12524e9d9a1ea962bcdbdb451674c4b5311071b0e07e.jpg)

![](../images_vol2/pages_0_50_2b2f66ef0b9577d54394bbbd9119765056dab4f8ebb19066a5f70ceb83a811b7.jpg)

![](../images_vol2/pages_0_50_9dd3f00d9085c72e733166d142f6ec012c84484c88850e62c257e839eaa8e285.jpg)

![](../images_vol2/pages_0_50_15fb3ceac827cddddfda5cc965c11486feff312581d964230a07c2d0c4faec8d.jpg)

![](../images_vol2/pages_0_50_719a0370130e633eba56f60492d81530906a156e2071d817eb4516135d226212.jpg)

## 9-2旋转矢量

本节介绍简谐振动的旋转矢量表示法.如图9-3所示，自 $O x$ 轴的原点0作一矢量A,它的模等于振动的振幅A,使矢量A在Oxy平面内绕点0作逆时针方向的匀角速转动，其角速度与振动的角频率ω相等，这个矢量就叫做旋转矢量设在 $t = 0$ 时，矢量A的矢端在位置 $M _ { 0 }$ ,它与 Ox轴的夹角为 φ;在时刻 t,矢量 A的矢端在位置M.在这过程中，矢量A沿逆时针方向转过了角度ωt，它与$O x$ 轴间的夹角为 $\omega t ^ { + } \varphi .$ 由图可见，矢量A在Ox轴上的投影为 $x = \boldsymbol { A } \cos \ \left( \omega \boldsymbol { t } + \varphi \right) \mathbb { 0 }$ 与式(9-5)比较，它恰是沿Ox轴作简谐振动的物体在t时刻相对于原点 0的位移.因此，旋转矢量A的矢端M在 $O x$ 轴上的投影点P的运动，可表示物体在 $O x$ 轴上的简谐振动.矢量A以角速度 $\omega$ 旋转一周，相当于物体在x轴上作一次完全振动.

在旋转矢量图上，不仅可以确定作简谐振动的物体的位移x，而且也能确定它的速度v和加速度a.由于作匀速圆周运动的物体的速度是 $v _ { \mathrm { m } } = \omega A$ ,在时刻t，它在 $O x$ 轴上的投影是 $v = v _ { \mathrm { m } } \cos ( \omega t { + } \varphi { + } \pi / 2 ) = { - } \omega A \sin \left( \omega t { + } \varphi \right)$ ，这正是式(9-6)给出的物体作简谐振动的速度公式.作匀速圆周运动的物体的向心加速度是$a _ { \mathrm { n } } = { \omega } ^ { 2 } A$ ,在时刻t,它在Ox轴上的投影是 $a = a _ { \mathrm { n } } \cos \left( \omega t + \varphi + \pi \right) = \left. - \omega ^ { 2 } A \cos \left( \omega t + \varphi \right) \right.$ 这正是式(9-7)给出的物体作简谐振动的加速度公式(见图9-4).

![](../images_vol2/pages_0_50_763d13dd31b9df367febce70e6dc89bc54795b471bd76de793aa4fbf7666e1cd.jpg)  
图9-3 旋转矢量图

![](../images_vol2/pages_0_50_7a57f0bda3d0613506df53e8211222a8415cc8499af043fd28fd7b27ebe7848a.jpg)  
图 9-4 旋转矢量图中的速度和加速度

必须强调指出，旋转矢量本身并不作简谐振动，我们是利用旋转矢量端点在Ox轴上的投影点的运动，来形象地展示简谐振动的规律的.下面我们就用这个方法来描绘某一简谐振动 $x = A \cos ( \omega t + \pi / 4 )$ 的位移-时间(x-t)图线，并以此来帮助大家领会这层意思.如图9-5所示，若把旋转矢量图的 $O x$ 轴正方向画成竖直向上，则可在其右侧作出简谐振动的x-t图线，这只需平行地画出Ox轴，并使t轴水平向右就行了.在 $t = 0$ 时，矢量A与 $O x$ 轴的夹角为初相 $\varphi = \pi / 4$ ,矢端位于$a$ 点，而a点在 $O x$ 轴上的投影便是x-t图中的 $\boldsymbol { a ^ { \prime }$ 点，此时物体位于 $x = A / { \sqrt { 2 }$ 处，并开始朝 $O x$ 轴的负方向运动.经过T/8时间 $, A$ 转过 $\pi / 4$ 角度，使相位 $\left( \omega t + \varphi \right) =\pi / 2$ ,则其矢端位于b点，而b点在Ox轴上的投影点即是x-t图中的 $b ^ { \prime }$ 点，此时物体位于平衡位置，并继续朝 $O x$ 轴的负方向运动……这样经过一个周期的时间，相位变化了 $2 \pi$ ，一切又将重复进行下去.大家已经看到，旋转矢量图不仅为我们提供了一幅直观而清晰的简谐振动图像，而且借此我们能一目了然地弄清相位的概念和作用，对进一步研究振动问题十分有益.

![](../images_vol2/pages_0_50_197c2f4bd9002d5351b80b9ac9c33062573114fe37c8ad99991310bea5dea881.jpg)  
图9-5 旋转矢量图及简谐振动的 x-t 图线

利用旋转矢量还可以比较两个同频率简谐振动的“步调”如何.设有下列两个简谐振动：

\begin{array} { l } { x _ { 1 } = A _ { _ { 1 } } \cos \left( \omega t { + } \varphi _ { { 1 } } \right) } \\ { x _ { { 2 } } = A _ { _ { 2 } } \cos \left( \omega t { + } \varphi _ { { 2 } } \right) } \end{array}

它们的相位之差叫相位差，用 $\Delta \varphi$ 表示：

\Delta \varphi = \left( \omega t + \varphi _ { _ 2 } \right) - \left( \omega t + \varphi _ { _ 1 } \right) = \varphi _ { _ 2 } - \varphi _ { 1 }\tag{9-15}

即两个同频率的简谐振动在任意时刻的相位差，都等于其初相差如果 $\Delta \varphi =\varphi _ { 2 } - \varphi _ { 1 } > 0 \vert$ 图 $9 - 6 ( a ) \mathrm { ~ } ]$ ,我们就说 $x _ { 2 }$ 振动超前 $x _ { 1 }$ 振动 $\Delta \varphi$ ,或者说 $x _ { 1 }$ 振动落后 $x _ { 2 }$ 振动 $\Delta \varphi . \overleftrightarrow { \mathcal { H }$ 一方面，由于简谐振动具有连续性，所以为简便计，常把 $\Delta \varphi \mid$ 的值限定为 $\leqslant \pi$ 的值.例如当 $\Delta \varphi = 3 \pi / 2$ 时[图9-6(b)]，我们通常不说 $x _ { 2 }$ 振动超前 $x _ { 1 }$ 振动 $3 \pi / 2$ ，而说成 $x _ { 2 }$ 振动落后 $x _ { 1 }$ 振动 $\pi / 2$ ,或说 $x _ { 1 }$ 振动超前 $x _ { 2 }$ 振动 $\pi / 2$

![](../images_vol2/pages_0_50_624ac1ef04cb05a1f1c4cc99f4d9253734688e7878d7fffc8249c1daa6a54403.jpg)

![](../images_vol2/pages_0_50_da46eddd02eb52150951e501d5f45e936fe17155c499d246cd31ff321a7cc812.jpg)

![](../images_vol2/pages_0_50_22e8458aa7ab175ac8d907bec5cfeca6ec2b30dde7f25fbdf896d3f17e660043.jpg)

![](../images_vol2/pages_0_50_317007bbb1aa8da9b78dd2f1596a47bbae96e38dc2830823a116924d28709df5.jpg)

![](../images_vol2/pages_0_50_22e5814c5b6232097103569481d78da3d28594e5d2a563973b64f54a224b072a.jpg)

(a)  
![](../images_vol2/pages_0_50_5e8bfd8e3c421da58995f202d63d9c53514ee360c712fc8d8f52f786ccd97b07.jpg)  
(a)

![](../images_vol2/pages_0_50_6c1ded9841c9748f6ee52644958aca5ea0a102f249a374a4672643525bc32715.jpg)  
(b)  
图9-6 两个简谐振动的相位差

如果 $\Delta \varphi = 0$ (或者 $2 \pi$ 的整数倍），我们就说两个振动是同相的，即它们将同时到达正最大位移处，同时到达平衡位置，又同时到达负最大位移处，两个振动的“步调”完全一致.如果 $\Delta \varphi = \pi \cdot$ （或者π的奇数倍），就说两个振动是反相的，即当它们中的一个到达正最大位移处时，另一个却到达负最大位移处，两个振动的“步调”完全相反.同相和反相的旋转矢量及x-t曲线如图9-7所示.

![](../images_vol2/pages_0_50_41aceb70c4b573275bb11f709b0718be91f5961bcadfd21e295a6d00d26a36d1.jpg)

![](../images_vol2/pages_0_50_5a8b15ac35be6b8069f6827000d08cf1bbc64953cdd2993cfe424639e3698c56.jpg)  
图 9-7 同相和反相的旋转矢量及 x-t 曲线

仿此，我们不难从相位上来比较简谐振动的位移、速度和加速度相互间的“步调”如何.事实上，这只需将简谐振动的速度式(9-6)改写成

v = - \omega A \sin \left( \omega t + \varphi \right) = \omega A \cos \left( \omega t + \varphi + \frac { \pi } { 2 } \right)

并将加速度式(9-7)改写成

a = - \omega ^ { 2 } A \cos \left( \omega t + \varphi \right) = \omega ^ { 2 } A \cos \left( \omega t + \varphi + \pi \right)

从而可以看出：加速度与位移反相，速度比位移超前 $\pi / 2$ ，而比加速度落后 $\pi / 2$

例

一质量为0.01 kg的物体作简谐振动，其振幅为0.08m，周期为4 s,起始时刻物体在$x = 0 . 0 4 \mathrm { ~ m ~ }$ 处，向0x轴负方向运动（图9-8).试求：

(1) $\mathit { t } = 1 . 0 \mathrm { ~ s ~ }$ 时，物体所处的位置和所受的力；

(2) 由起始位置运动到 $x = - 0 . 0 4 \textrm { m }$ 处所需要的最短时间.

![](../images_vol2/pages_0_50_73d1556273fb4910bd0987a3c7f6ec6111caccaf41fbbef75d741b4ce5852373.jpg)  
图9-8

解 先求简谐振动方程.设

x = A \cos \left( \omega t + \varphi \right)

按题意 $\lrcorner A = 0 . 0 8 \mathrm { ~ m ~ }$ 因为 $T = 4 \mathrm { ~ s ~ }$ ,由式(9-8)有

\omega = { \frac { 2 \pi } { T } } { = } { \frac { \pi } { 2 } } \ \mathrm { r a d } \ { \cdot } \ \mathbf { s } ^ { - 1 }

以 $t = 0$ 时， $x = 0 . 0 4 \mathrm { ~ m ~ }$ ,代人简谐振动方程得

0 . 0 4 = 0 . 0 8 \mathrm { c o s } \ \varphi

所以

\varphi = \pm \frac { \pi } { 3 }

作旋转矢量图9-9，从图中可知，应取

得

\varphi = \frac { \pi } { 3 }

x = 0 . 0 8 \cos ( \frac { \pi } { 2 } t + \frac { \pi } { 3 } )

![](../images_vol2/pages_0_50_c4fd5783f5f519fa67c0ffa8693902570a5e218d7816970e92172ba8d8fc7b47.jpg)

（1）将t=1.0s 代入上式，得

x = - 0 . 0 6 9 \textrm { m }

图9-9

负号说明物体在平衡位置0的左方.受力为

\begin{array} { l } { { \displaystyle F = - k x = - m \omega ^ { 2 } x } } \\ { ~ } \\ { { \displaystyle ~ = - 0 . 0 1 \times \left( \frac { \pi } { 2 } \right) ^ { 2 } \times ( - 0 . 0 6 9 ) \mathrm { N } } } \\ { { ~ } } \\ { { \displaystyle ~ = 1 . 7 0 \times 10^ { - 3 } \mathrm { N } } } \end{array}

力的方向沿 $O x$ 轴的正方向，指向平衡位置.

(2) 设物体由起始位置运动到 $x = - 0 . 0 4 \textrm { m }$ 处所需的最短时间为t. 把 $x = - 0 . 0 4 \textrm { m }$ 代人运动方程，得

- 0 . 0 4 = 0 . 0 8 \mathrm { c o s } \Bigg ( \frac { \pi } { 2 } t + \frac { \pi } { 3 } \Bigg )

![](../images_vol2/pages_0_50_beb9a866da047b381d2032050b73cabbcd29673189180b9da5fb2d50d638a9a2.jpg)

![](../images_vol2/pages_0_50_2515427bdd25eeafa95aa001ac654ca5442f2ade8924570ecc0545427c43c150.jpg)

![](../images_vol2/pages_0_50_651a65a598067d9ca415b9641b1a58401ea3ccac5e468a83e991d35e740b0e03.jpg)

![](../images_vol2/pages_0_50_803fabf4d4af0e1989f16cf4509275976431eb127edd412b399b7208d50bac15.jpg)

![](../images_vol2/pages_0_50_9efcfa12439c106410ba5826d5ef2621053127b8679b26f4f2d0d5b97b2a8c70.jpg)

所以

t = { \frac { \operatorname { a r c c o s } { \Bigl ( } { \begin{array} { c } { 1 } \\ { 2 } \end{array} } { \Bigr ) } - { \frac { \pi } { 3 } } } { \pi } } \operatorname { s } = { \frac { 2 } { 3 } } \operatorname { s } = 0 . 6 6 7 \ { \mathrm { s } }

求t的另一个更简便的方法是，直接从矢量图9-9中即可看出

\omega t = \frac { \pi } { 3 }

故

t = { \frac { \pi / 3 } { \pi / 2 } } ~ \mathrm { s } = { \frac { 2 } { 3 } } ~ \mathrm { s } = 0 . 6 6 7 ~ \mathrm { s }

9-3 单摆和复摆

## 9-3 单摆和复摆

### 一、单摆

如图9-10所示，细线的一端固定在点A，另一端悬挂一体积很小、质量为m的重物，细线的质量和伸长可忽略不计.细线静止地处于竖直位置时，重物在位置0.此时，作用在重物上的合外力为零，位置0即为平衡位置.若把重物从平衡

位置略微移开后放手，重物就在平衡位置附近往复地运动.这一振动系统叫做单摆.通常把重物叫做摆锤，把细线叫做摆线.

设在某一时刻，单摆的摆线偏离竖直线的角位移为θ(图9-10),并规定摆锤在平衡位置的右方时θ为正，在左方时θ为负.若悬线长为l,则重力P对点A的力矩为 $M = - m g l { \sin \theta }$ ,负号表示力矩方向与角位移θ的方向相反.拉力$\mathbf{ F } _ { \mathrm { T }$ 对该点的力矩为零.当角位移θ很小时(小于 $5 ^ { \circ } )\sin \ \theta \approx \theta ^ { \mathrm { { ( 1 ) }$ ，则摆锤所受的力矩为

![](../images_vol2/pages_0_50_8a6a5fffd5849117317576d3b7814bf28566658890c51c4511a512cbe98b3b56.jpg)  
图 9-10 单摆

M = - m g l \theta

![](../images_vol2/pages_0_50_49018190b93538c76feafa75121afb48786d5f02a4e2412f7aedb253adb78dc6.jpg)

式中M与θ的关系，恰似弹性力F与位移x的关系①.根据转动定律 $M = J { \cfrac { \mathrm { d } ^ { 2 } \theta } { \mathrm { d } t ^ { 2 }$ ,单摆的角加速度为

{ \frac { \operatorname { d } ^ { 2 } \theta } { \operatorname { d } t ^ { 2 } } } = - { \frac { m g l } { J } } \theta

式中J是摆锤对悬挂点A的转动惯量 $( J = m l ^ { 2 } )$ .因此，上式可写成

{ \frac { \operatorname { d } ^ { 2 } \theta } { \operatorname { d } t ^ { 2 } } } = - { \frac { g } { l } } \theta\tag{9-16}

上式表明，在θ很小时，单摆的角加速度与角位移成正比但方向相反，这与式(9-4)的形式完全一样.可见单摆的运动具有简谐振动的特征，因而也是简谐振动.

把上式与式(9-4)比较，可得单摆的角频率和周期分别为

\omega = \sqrt { \frac { g } { l } } , \quad T = 2 \pi \sqrt { \frac { l } { g } }\tag{9-17}

可见，单摆的周期取决于摆长和该处的重力加速度.利用上式，可通过测量单摆的周期以确定该地点的重力加速度.

### 二、复摆

如图9-11所示，质量为m的任意形状的物体，被支持在无摩擦的水平轴0上.将它拉开一个微小角位移θ后释放，物体将绕轴0作微小的自由摆动.这样的装置叫做复摆复摆对轴0的转动惯量为J,复摆的质心 C到O的距离OC=l.

复摆在某一时刻受到的重力矩为 $M = - m g l { \sin \theta } .$ 当摆角很小时， $\sin \ \theta \approx \theta$ ,有 ${ M = - m g l \theta }$ ,若不计空气阻力，则由转动定律得

{ \frac { \operatorname { d } ^ { 2 } \theta } { \operatorname { d } t ^ { 2 } } } = - { \frac { m g l } { J } } \theta

![](../images_vol2/pages_0_50_cdf69a0914d7290916708467eb32771df90f4dd4923d31664fe9b3bba44d4fb5.jpg)  
图9-11复摆

(9-18)

![](../images_vol2/pages_0_50_1328630c7d3208d86c3d6d53b45001dfbccbf12b2788b0405393973ac56266b5.jpg)

在近代物理中采用弹簧振子模型研究微观粒子运动时，常采用如图9-14所示的弹簧振子的势能曲线.图中横轴表示位移，纵轴表示势能，曲线BOC是势能 $E _ { \mathrm { p }$ 随位移 x的变化关系，而对应于任意位移x，总能量与势能之差就表示动能，见例1.

![](../images_vol2/pages_0_50_ecb47107b3bfa1c306e18ae07ced0b965213851ac8a25ebefd9faa48685d07ac.jpg)  
图9-14简谐振动的势能曲线

### 例1

弹簧振子的动能 $E _ { \mathrm { k }$ 与位移x的关系如图9-15所示，如果其最大动能为 $E _ { \mathrm { k , m a x } } = 3 2 \mathrm { ~ J ~ }$

弹簧振子质量为 $m = 1 \ \mathrm { k g }$ ,则弹簧振子的角频率ω是多少？

解由图可知，弹簧振子的振幅 $A = 2 { \mathrm { ~ m ~ }$ ,而弹簧振子的最大速度为 $\omega A$ ,所以有

\frac { 1 } { 2 } m \left( \omega A \right) ^ { 2 } = E _ { \mathrm { k , m a x } }

![](../images_vol2/pages_0_50_a7f66390565bc4ccdae89573f1e5eec2fb0d1eedd7d2b3a896cf3c08eed0479f.jpg)  
图9-15

则得

\omega = { \sqrt { \frac { 2 E _ { \mathrm { \ k , \ m a x } } } { m A ^ { 2 } } } } = 4 { \mathrm { \ r a d \ } } \cdot { \mathrm { \ s } } ^ { - 1 }

对一定的弹簧振子系统来说，振动的总能量与振幅的二次方成正比，这个结论不仅对弹簧振子，而且对非弹簧振子系统也是适用的.简谐振动的总能量保持恒定，体现在振动过程中就是振幅保持不变，换句话说，简谐振动是一种等幅振动.在第9-1节，我们曾讲过振幅A的值由初始条件决定，这个初始条件实际上就是起始时刻的总能量.假设起始时刻的动能 $E _ { \mathrm { k 0 } } = { \frac { 1 } { 2 } } m v _ { \mathrm { 0 } } ^ { 2 }$ ,势能 $E _ { _ { \mathrm { p 0 } } } = \frac { 1 } { 2 } k x _ { _ { 0 } } ^ { 2 }$ ,那么总能量为

E = E _ { \mathrm { k 0 } } + E _ { \mathrm { p 0 } } = { \frac { 1 } { 2 } } m v _ { 0 } ^ { 2 } + { \frac { 1 } { 2 } } k x _ { 0 } ^ { 2 } = { \frac { 1 } { 2 } } k A ^ { 2 }

利用 $\omega ^ { 2 } = k / m$ ，从而即得

A = \sqrt { x _ { 0 } ^ { 2 } + \frac { v _ { 0 } ^ { 2 } } { \omega ^ { 2 } } }

这与式(9-13)给出的振幅相同.

我们还可以根据能量守恒来推导出简谐振动的微分方程.已知系统能量为

E = { \frac { 1 } { 2 } } m v ^ { 2 } + { \frac { 1 } { 2 } } k x ^ { 2 } = { \stackrel { \wedge } { \Pi } } ^ { * } \varXi

将上式对时间求导，有

{ \frac { \mathrm { d } } { \mathrm { d } t } } \left( { \frac { 1 } { 2 } } m v ^ { 2 } + { \frac { 1 } { 2 } } k x ^ { 2 } \right) = 0

即

m v { \frac { \mathrm { d } v } { \mathrm { d } t } } { + } k x { \frac { \mathrm { d } x } { \mathrm { d } t } } { = } 0

由于

v = { \frac { \mathrm { d } { \boldsymbol { x } } } { \mathrm { d } t } } , \quad { \frac { \mathrm { d } v } { \mathrm { d } t } } = { \frac { \mathrm { d } ^ { 2 } { \boldsymbol { x } } } { \mathrm { d } t ^ { 2 } } }

故得

{ \frac { \mathrm { d } ^ { 2 } x } { \mathrm { d } t ^ { 2 } } } + { \frac { k } { m } } x = 0

这与式(9-4)给出的简谐振动的微分方程是一样的.这种从能量守恒导出简谐振动方程的思路，对于研究其他形式的振动十分有利，只不过那时已不采用受力分析的方法了，如第9-7节中的无阻尼电磁振荡方程.

## 9-4 简谐振动的能量

### 例2

如图9-16所示，轻质弹簧的弹性系数为k，一端固定在墙上，另一端连接质量为 $m ^ { \prime }$ 的

容器.容器可在光滑水平面上运动，当弹簧处于原长时容器位于点0.现使容器自点0左端l处从静止开始运动，每经过点 $O$ 一次时，从上方滴管中滴入一滴质量为m的油滴.当容器被滴入n滴油滴后，问：

(1)容器运动到离点0的最远距离A是多少？

![](../images_vol2/pages_0_50_5d0a0a48523dc984f6cc2254d2b5a57d9d01fa85943b5cdcf32e6ee8b443f9cb.jpg)

(2) 容器运动到被滴入 $n + 1$ 滴油滴的时间t是多少？

图9-16

解（1）因容器、弹簧与油滴系统在运动方向不受外力，所以水平方向动量始终守恒，则在第n滴油滴滴入容器后的动量一定与容器初始运动到点0时的动量相等，有

m ^ { \prime } v _ { 0 } = \left( m ^ { \prime } + n m \right) v _ { n }

此外，容器初始运动到点0时的动能与容器初始势能相等，则有

{ \frac { 1 } { 2 } } m ^ { \prime } v _ { 0 } ^ { 2 } = { \frac { 1 } { 2 } } k l ^ { 2 }

最后，因第n滴油滴滴入后，其系统的动能等于系统的最大势能，则有

\frac { 1 } { 2 } k A ^ { 2 } = \frac { 1 } { 2 } \big ( m ^ { \prime } + n m \big ) v _ { n } ^ { 2 }

由上述三式可得离点O的最远距离A为

A = l \sqrt { \frac { m ^ { \prime } } { m ^ { \prime } + n m } }

![](../images_vol2/pages_0_50_1099f4f1a79f97b9a6a37772ef84f0f381ae66da86cb3c34b3391316710452c1.jpg)

![](../images_vol2/pages_0_50_3433a12d0245838013efc674fdd8d9f13533390aca1365f4e470f76d230088c3.jpg)

![](../images_vol2/pages_0_50_3a4dcefd74c28adb86967747fdd5861b80eff00973b44c71cb3554a63063a1ae.jpg)

![](../images_vol2/pages_0_50_8f36e9ea7b27d5dfc0822a720832d8b2bc211a1e0026ae33800236137549f55e.jpg)

![](../images_vol2/pages_0_50_f4e0389c521ce678a37c5922e778ef792171222d848561e2c64cf1bd770be916.jpg)

(2)从第n滴油滴滴入容器到第n+1滴油滴滴入容器，所经历的时间为质量为 $( m ^ { \prime } +$ nm)的弹簧系统振动周期的1/2,所以有

t = { \frac { 1 } { 2 } } T = \pi { \sqrt { \frac { m ^ { \prime } + n m } { k } } }

## 9-5 简谐振动的合成

振动的合成有实际意义.例如，轮船中悬挂的钟摆在船体破浪行驶时，摆的运动就是多种振动合成的运动.一般的振动合成是比较复杂的，下面讨论儿种简单的但属基本的简谐振动的合成，往往更为复杂的振动都可看作是由若十个或无限多个简谐振动合成而得.

### 一、两个同方向同频率简谐振动的合成

若两个同方向的简谐振动的角频率都是 $\omega$ ，振幅分别为 $A _ { 1 }$ 和 $A _ { 2 }$ ，初相分别为 $\varphi _ { 1 }$ 和 $\varphi _ { 2 }$ ，则它们的振动方程分别为

\begin{array} { l } { x _ { 1 } = A _ { _ { 1 } } \cos \left( { \omega t { + } { \varphi _ { 1 } } } \right) } \\ { x _ { 2 } = A _ { _ { 2 } } \cos \left( { \omega t { + } { \varphi _ { 2 } } } \right) } \end{array}

因振动是同方向的，所以这两个简谐振动在任一时刻的合位移x仍应在同一直线上，而且等于这两个分振动位移的代数和，即

{ \boldsymbol { x } } = { \boldsymbol { x } } _ { 1 } + { \boldsymbol { x } } _ { 2 }

合位移x也可以用旋转矢量法求出.如图9-17所示，两分振动的旋转矢量分别为 $A _ { 1 }$ 和 $A _ { 2 }$ ,开始时 $( \ t = 0 )$ ，它们与 $O x$ 轴的夹角分别为φ₁和 $\varphi _ { 1 }\varphi _ { 2 }$ ,在 $O x$ 轴上的投影分别为 $x _ { 1 }$ 及x₂.由平行四边形法则，可得合矢量 $x _ { 2 } .\mathbf{ A } = \mathbf{ A } _ { 1 } + \mathbf{ A } _ { 2 }$ 由于 $A _ { 1 } \setminus A _ { 2 }$ 以相同的ω绕点0作逆时针旋转，它们的夹角 $\left( \varphi _ { 2 } - \varphi _ { 1 } \right)$ 在旋转过程中保持不变，所以矢量A的大小也保持不变，并以相同的角速度 $\omega$ 绕点0作逆时针旋转.从

图9-17中可以看出，任一时刻合矢量A在 Ox轴上的投影 ${ \boldsymbol { x } } = { \boldsymbol { x } } _ { 1 } + { \boldsymbol { x } } _ { 2 }$ ，因此合矢量A即为合振动所对应的旋转矢量，而开始时矢量A与 $O x$ 轴的夹角即为合振动的初相$\varphi .$ 由图可得合位移为

x { = } A \cos \left( \omega t { + } \varphi \right)

这就表明合振动仍是简谐振动，它的角频

![](../images_vol2/pages_0_50_7d6010dfcc8b402d0e1ab905234665e7bc9001e99d5d66b0f8dac2db448c1619.jpg)  
图9-17 用旋转矢量法求振动的合成

率与分振动的角频率相同，而其合振幅由平行四边形对角线求得：

A = \sqrt { A _ { 1 } ^ { 2 } + A _ { 2 } ^ { 2 } + 2 A _ { 1 } A _ { 2 } \cos \left( \varphi _ { 2 } - \varphi _ { 1 } \right) }\tag{9-23}

合振动的初相为

\tan \varphi = \frac { A _ { 1 } \sin \varphi _ { 1 } + A _ { 2 } \sin \varphi _ { 2 } } { A _ { 1 } \cos \varphi _ { 1 } + A _ { 2 } \cos \varphi _ { 2 } }\tag{9-24}

从式(9-23)可以看出，合振幅与两分振动的振幅以及它们的相位差$\left( \varphi _ { 2 } - \varphi _ { 1 } \right)$ 有关.下面我们讨论两个特例：

(1）若相位差 $\left( \varphi _ { 2 } \mathrm { - } \varphi _ { 1 } \right) = 2 k \pi \left( k = 0 , \pm 1 , \pm 2 , \cdots \right)$ ,则

A = \sqrt { A _ { 1 } ^ { 2 } + A _ { 2 } ^ { 2 } + 2 A _ { 1 } A _ { 2 } } = A _ { 1 } + A _ { 2 }

![](../images_vol2/pages_0_50_00b5300411d5b8e7bc03606aca7a329eb3cb55373b399aa2eba07a4da17298c4.jpg)

(9-25)

即当两分振动的相位相同或相位差为2π的整数倍时，合振幅等于两分振动的振幅之和，合成结果为相互加强。

(2) 若相位差 $\left( \varphi _ { 2 } \mathrm { - } \varphi _ { 1 } \right) = \left( 2 k \mathrm { + } 1 \right) \pi \left( k = 0 , \pm 1 , \pm 2 , \cdots \right)$ ,则

A = \sqrt { A _ { 1 } ^ { 2 } + A _ { 2 } ^ { 2 } - 2 A _ { 1 } A _ { 2 } } = \left| \begin{array} { l } { A _ { 1 } - A _ { 2 } } \end{array} \right|\tag{9-26}

即当两分振动的相位相反或相位差为 $\pi$ 的奇数倍时，合振幅等于两分振动振幅之差的绝对值，合成结果为相互减弱。

在一般情形 $\top$ ，相位差 $\left( \varphi _ { 2 } - \varphi _ { 1 } \right)$ 可取任意值，而合振幅值则在 $A _ { 1 } + A _ { 2 }$ 和$\mid A _ { 1 } - A _ { 2 } \mid$ 之间.

### 二、两个相互垂直同频率简谐振动的合成

设有两个相互垂直的同频率的简谐振动，它们分别在x、y轴上运动，其简谐振动方程为

\begin{array} { r } { x = A _ { 1 } \cos \left( \omega t + \varphi _ { 1 } \right) } \\ { y = A _ { 2 } \cos \left( \omega t + \varphi _ { 2 } \right) } \end{array}

将上两式中的t消去，可得到合振动的轨迹方程：

{ \frac { x ^ { 2 } } { A _ { 1 } ^ { 2 } } } + { \frac { y ^ { 2 } } { A _ { 2 } ^ { 2 } } } - { \frac { 2 x y } { A _ { 1 } A _ { 2 } } } \cos { ( \varphi _ { 2 } - \varphi _ { 1 } ) } = \sin ^ { 2 } ( \varphi _ { 2 } - \varphi _ { 1 } )\tag{9-27}

这是一个椭圆方程，它的形状由两分振动的振幅及相位差 $\varphi _ { 2 } - \varphi _ { 1 }$ 的值决定.下面讨论几种特殊情况.

若相位差 $\Delta \varphi = { \varphi _ { 2 } } - { \varphi _ { 1 } } = 0$ ,则式(9-27)写为

y = { \frac { A _ { 2 } } { A _ { 1 } } } x

![](../images_vol2/pages_0_50_5193879322af87d5895210eb2441ed6a17025c0137c56802bad95df492d32914.jpg)

![](../images_vol2/pages_0_50_8e74f065a34b5a42c038da3aa2803df9241733a8630d2ca5b8ae162e0d598f10.jpg)

![](../images_vol2/pages_0_50_cae2e34409323746caae99f33ea86a2cfe609a981da107ef2bab16e4dbdaf195.jpg)

![](../images_vol2/pages_0_50_a91d906cc6f691537db35cfc89f7b7041b1dd5b3acc6e3c82809f15c2100c099.jpg)

![](../images_vol2/pages_0_50_311a62088073339db1c2391b9fad89a86a8a2c092488cf55e207525375fc830a.jpg)

![](../images_vol2/pages_0_50_f3ea0ab9d47c6aa01b81cabbde9c39e64dd8766dd538188d9b078bf3a87e9ee1.jpg)  
图9-18 两个相互垂直的同频率的简谐振动的合成

此时合振动的轨迹是一条通过坐标原点的直线，其斜率等于两个分振动振幅之比[图9-18(a)、(b)].

若 $\Delta \varphi = \varphi _ { 2 } - \varphi _ { 1 } = \pi / 2$ ,则式(9-27)写为

\frac { x ^ { 2 } } { A _ { 1 } ^ { 2 } } + \frac { y ^ { 2 } } { A _ { 2 } ^ { 2 } } = 1

合振动的轨迹为一正椭圆[图9-18(d)].当 $A _ { 1 } = A _ { 2 }$ 时，上式变为圆方程，合振动的轨迹为一圆[图9-18(c)].

两个分振动的相位差为 $\pi / 4$ 时，合振动的轨迹为斜椭圆[图9-18(e)、(f) ].

现在我们借助旋转矢量，用作图法来描绘 $\Delta \varphi = \pi / 4 \left( \varphi _ { _ 1 } = \pi / 4 , \varphi _ { _ 2 } = \pi / 2 \right)A _ { 2 } / A _ { 1 } = 2$ 时合振动的轨迹.如图9-19所示，取原点为 $O$ ，画出 $O x , O y$ 坐标轴，在$O y$ 轴的延长线上取一点 $O _ { 1 }$ ，以 $O _ { 1 }$ 为圆 $\therefore \dot { \operatorname { L } } \setminus A _ { 1 }$ 为半径画一圆.作起始时刻振幅矢量 $\overrightarrow { O _ { 1 } a }$ ,使它与 $O x$ 轴正向成 $\varphi _ { 1 } = \pi / 4$ 角.从 $a$ 开始将圆周分成若干等份(图中分成8等份），各分点沿逆时针方向依次标以 $a , b , c , \cdots , h$ ，而后过各分点画一组平行于 $O y$ 轴的直线，这组平行直线与 $O x$ 轴的交点，表示矢量 $\mathbb { A } _ { 1 }$ 的端点每隔 T/8(T为周期)在 $O x$ 轴上的投影，即各时刻x方向分振动的坐标.再在 $O x$ 轴的延长线上取一点 $O _ { 2 }$ ，以 $O _ { 2 }$ 为圆 $\therefore A _ { 2 } ( { \bf \alpha } = 2 A _ { 1 } )$ 为半径画一圆.作起始时刻振幅矢量$\overrightarrow { O _ { 2 } a ^ { \prime }$ ,使它与 $O y$ 轴正向成 $\varphi _ { 2 } = \pi / 2$ 角.从 $\boldsymbol { a ^ { \prime }$ 开始沿逆时针方向也将圆周分成8等份，并将各分点依次标以 $a ^ { \prime } , b ^ { \prime } , c ^ { \prime } , \cdots , h ^ { \prime }$ .而后过各分点画一组平行于 $O x$ 轴的直线，这些直线与 $O y$ 轴的交点，即为每隔 $T / 8$ 矢量 $A _ { 2 }$ 的端点在 $O y$ 轴上的投影，亦即各时刻 $\mathcal { Y }$ 方向分振动的坐标.上述两组互相垂直的直线的交点 $a a ^ { \prime } , b b ^ { \prime }c c ^ { \prime } , \cdots , h h ^ { \prime }$ ，即为 $t = 0 , T / 8 , 2 T / 8 , \cdots , 7 T / 8$ 等时刻合振动的位置，把它们用曲线连起来，就得到合振动的轨迹，这就是图9-18(f)所给出的斜椭圆.从图上还可以看出该椭圆是按顺时针方向旋转的，称为右旋椭圆运动.

![](../images_vol2/pages_0_50_b5867799a134da6416f83d14c7cc4b7d8a8c56580d76c85b6f52cc6b87cc8475.jpg)  
图9-19 借助旋转矢量描绘两个相互  
垂直的同频率的简谐振动合成的轨迹

图9-20为两个相互垂直的同频率的简谐振动在不同相位差下的合成轨迹在 $\pi < \Delta \varphi < 2 \pi$ 的情形下，椭圆作逆时针方向旋转，称为左旋椭圆运动。

![](../images_vol2/pages_0_50_65992f76df811a866acc76b66df6d5fd838d70db2eb8bfd66c01bad470966e28.jpg)

![](../images_vol2/pages_0_50_af2e0eec0927b2cb3c5915fdc82666f2803ee7a9d29c39bdcbb8a42314dd74f4.jpg)

![](../images_vol2/pages_0_50_c76ac80303bcc20949563dd4cad7989656db717f8a251a7a5fdcfe025b7ae1be.jpg)

![](../images_vol2/pages_0_50_12755ac2e49ba5bb5dc41ded8cc3d2cc23ddfaf4f5d284b0b8f485a4b46af0e8.jpg)

![](../images_vol2/pages_0_50_6ddbb50bad415bce1370425cf98959c03ffad9d4470c97ef9cce2444607580ba.jpg)

![](../images_vol2/pages_0_50_e0494a17f76d95090483c31d1f3720d7f8f5b287f49ba17963c8c6c0c9579049.jpg)  
图9-20 两个相互垂直的同频率而不同相位差的简谐振动的合成

### 三、多个同方向同频率简谐振动的合成

上面所讲的用旋转矢量求简谐振动合成的方法，可以推广到N个简谐振动的合成.这里我们只讨论一种有用的特殊情况(在第十一章讨论光的衍射时将用到），即这N个简谐振动不仅振动方向相同、频率相同、振幅相同，而且依次间的相位差恒为 $\Delta \varphi .$ 如果适当选择计时起点，使某个简谐振动的初相为零，则可写出这N个简谐振动分别为

\begin{array} { r l } & { x _ { 1 } = A _ { 1 } \cos { \omega t } } \\ & { x _ { 2 } = A _ { 2 } \cos { \left( \omega t + \Delta \varphi \right) } } \\ & { x _ { 3 } = A _ { 3 } \cos { \left( \omega t + 2 \Delta \varphi \right) } } \\ & { \dots \dots \dots \dots } \\ & { x _ { N } = A _ { N } \cos { \left[ \omega t + \left( N - 1 \right) \Delta \varphi \right] } } \end{array}

式中 $A _ { 1 } = A _ { 2 } = \cdots = A _ { _ { N } } = A _ { _ { 0 } } .$ 由前面的讨论可以推知，这N个简谐振动的合振动仍为简谐振动，设其表达式为n

x = A \cos \left( \omega t + \varphi \right)

现在的任务是求出合振动的振幅A和初相 $\varphi .$

如图9-21所示，N个旋转矢量 $A _ { 1 } , A _ { 2 } , \cdots , A _ { N }$ 依次相接， $\angle O P B = \Delta \varphi , P O = P B = \cdots = P Q = R .$ 现在过点P作 $A _ { 1 }$ 和 $A _ { 2 }$ 的垂线，则两条垂线对P所张的角就等于 $\Delta \varphi .$ 根据多个矢量合成的法则，由点0指向点Q的矢量A就是合矢量.显然，合矢量A对P所张的角 $\angle O P Q = N \Delta \varphi .$ 于是由几何关系，有

A = 2 R \mathrm { s i n } \Bigg ( \frac { N \Delta \varphi } { 2 } \Bigg )

A _ { \ L _ { 0 } } = 2 R \mathrm { s i n } \Bigg ( \frac { \Delta \varphi } { 2 } \Bigg )

两式相比，得合振动的振幅

![](../images_vol2/pages_0_50_57c811abd844004f62cc5b288c94fefb38a87dd6745c193d9508a0dd69cfcb4c.jpg)  
图9-21 用矢量法求 N 个同方向同频率且依次间相位差为 $\Delta \varphi$ 的等幅简谐振动之合振动的A和 $\varphi$
A = A _ { 0 } \frac { \sin \left( \frac { N \Delta \varphi } { 2 } \right) } { \sin \left( \frac { \Delta \varphi } { 2 } \right) }\tag{9-28}

又从等腰三角形 POQ 及 POB 可得

\begin{array} { c } { { 2 \angle P O Q = \pi - N \Delta \varphi } } \\ { { 2 \angle P O B = \pi - \Delta \varphi } } \end{array}

从而得合振动的初相

\varphi = \angle P O B - \angle P O Q = \frac { N - 1 } { 2 } \Delta \varphi

下面讨论两种特殊情况：

(1) 若 $\Delta \varphi = 2 k \pi ( \mathrm { \Delta } k = 0 , \pm 1 , \pm 2 , \cdots )$ ，即N个同相位简谐振动的合成，由式(9-28)给出

A = \operatorname* { l i m } _ { \Delta \varphi  0 } A _ { 0 } \frac { \sin ( \displaystyle \frac { N \Delta \varphi } { 2 } ) } { \sin ( \displaystyle \frac { \Delta \varphi } { 2 } ) } = N A _ { 0 }

这种情况在矢量图中就是N个矢量 $A _ { 1 } , A _ { 2 } , \cdots , A _ { N }$ 的方向都相同[图9-22(a)]，因而合振动的振幅最大， $A = N A _ { 0 }$

(2) 若 $N \Delta \varphi = 2 k ^ { \prime } \pi ( k ^ { \prime } = \pm 1 , \pm 2 , \cdots$ ，但不含N的整数倍），这时，在矢量图中N个矢量依次相接而构成了一个闭合的图形图9-22(b），显然合振幅应为零.

![](../images_vol2/pages_0_50_7115319bd6b35ca94262f5f64f2e309eda70ea78f06bd1d91a06ecc68d506f25.jpg)  
(a)  
图9-22

![](../images_vol2/pages_0_50_2c761d89614e85eacfadd54f34b9e1444367d56ae7e57f31e66f55898e96d2c2.jpg)  
(b)  
四、两个同方向不同频率简谐振动的合成拍

当两个同方向、不同频率的简谐振动合成时，由于这两个分振动的频率不同，因此它们的相位差随时间改变，合振动一般不再是简谐振动，情况比较复杂。

这里只讨论两个简谐振动的频率 $\nu _ { 1 } \nu _ { 2 }$ 都比较大，而两频率之差却很小，即 $\mid \nu _ { 2 } ^  { - } \nu _ { 1 } ^  \mid \ll \left( \nu _ { 2 } ^  { + } \nu _ { 1 } ^  \right)$ 的情况.

如果两个频率相差很小的音叉同时振动，就会听到时而加强和时而减弱的声音，这叫做“拍音”.在吹奏双簧管时，簧管两个簧片的频率略有差别，因此人们就能听到时强时弱的悦耳的拍音.

![](../images_vol2/pages_0_50_0c1009f24bb0817cc59bb51eb00184c7e6e42e7324db370f33e934ce624cfe0e.jpg)  
视频：从双簧管的吹奏看拍现象

上述现象可用位移-时间曲线来说明.为简明计，设两简谐振动的振幅分别为 $A _ { 1 }$ 和 $A _ { 2 } ( \mathbf { \Phi } = A _ { 1 } \mathbf { \Phi } )$ ,初相分别为 $\varphi _ { 1 }$ 和 $\varphi _ { 2 }$ ,角频率分别为 $\omega _ { 1 }$ 和 $\omega _ { 2 }$ ,并设 $\omega _ { 2 } > \omega _ { 1 }$ ，且呈简单的两整数比(图9-23).图(a)和图(b)分别表示两个分振动的位移-时间曲线，图(c)表示合振动的位移-时间曲线.由图可知，在 $t _ { 1 }$ 时刻，两分振动的相位相同，合振幅最大；在 $t _ { 2 }$ 时刻，两分振动的相位相反，合振幅最小；在 $t _ { 3 }$ 时刻，两分振动的相位相同，合振幅又最大.图(c)中的虚线表示合振动的振幅随时间作周期性缓慢变化.这种频率较大而频率之差很小的两个同方向简谐振动合成时，其合振动的振幅时而加强时而减弱的现象叫做拍.下面从合振动方程出发对拍现象作定量讨论.

![](../images_vol2/pages_0_50_14ea53e2ea427473c38a526cdaf78a495540c288f9f5e41d5b932b482e63890a.jpg)

![](../images_vol2/pages_0_50_4962daa05c10d0fa68a5ad1326ea9126534c1fa0bd13f1847852edf8abd0c938.jpg)

![](../images_vol2/pages_0_50_c7a7886bfce7cd29cf4fc0d726d0d30fc70550717cc5bf8a08483db09cbdaceb.jpg)

![](../images_vol2/pages_0_50_1ca12470e6f2c449c0e91893ca8592163fc04412d215fcb582817bd9eba02053.jpg)

![](../images_vol2/pages_0_50_40d1f7995f027bfec49492f279a25c0d03b8e1ad666fe4b0b372aef25e534ff5.jpg)

![](../images_vol2/pages_0_50_b8f20a927bdc6f7c0a43f709bc3fa505d668702429258bf45e3e95016f5668a0.jpg)  
图 9-23 拍

设两简谐振动不仅振幅相同 $\left( \boldsymbol { A } _ { 1 } = \boldsymbol { A } _ { 2 } \right)$ ，而且初相都为零，它们的振动方程分别为

\begin{array} { r } { \boldsymbol { x } _ { 1 } = \boldsymbol { A } _ { 1 } \cos \ \omega _ { 1 } t = \boldsymbol { A } _ { 1 } \cos \ 2 \pi \nu _ { 1 } t } \\  \\ { \boldsymbol { x } _ { 2 } = \boldsymbol { A } _ { 2 } \cos \ \omega _ { 2 } t = \boldsymbol { A } _ { 2 } \cos \ 2 \pi \nu _ { 2 } t } \end{array}

合振动的位移为

x = x _ { 1 } + x _ { 2 } = A _ { 1 } \cos 2 \pi \nu _ { 1 } t + A _ { 2 } \cos 2 \pi \nu _ { 2 } t

已知 $A _ { 1 } = A _ { 2 }$ ，故合振动的振动方程为

x = \left( 2 A _ { 1 } \cos { 2 \pi } \frac { \nu _ { 2 } - \nu _ { 1 } } { 2 } t \right) \cos { 2 \pi } \frac { \nu _ { 2 } + \nu _ { 1 } } { 2 } t\tag{9-29}

由于 $\left| \begin{array} { l } { \nu _ { 2 } - \nu _ { 1 } } \end{array} \right| < < \left( \begin{array} { l } { \nu _ { 2 } + \nu _ { 1 } } \end{array} \right)$ ，因此可将式中 $\frac { \nu _ { 2 } + \nu _ { 1 } } { 2 }$ 看成是合振动的频率，$\left| 2 { { A } _ { 1 } } \cos 2 \pi \frac { { { \nu } _ { 2 } } - { { \nu } _ { 1 } } } { 2 } t \right|$ 看成是合振动的振幅.这样，合振动的振幅随时间作缓慢的周

期性变化，从而出现振幅时大时小的现象，合振幅在 $0 \sim 2 A _ { 1 }$ 范围内.因为余弦函 数的绝对值以 $\pi$ 为周期，所以有

\begin{array} { r l } {  { | 2 A _ { \mathrm { 1 } } \cos 2 \pi \frac { \nu _ { 2 } - \nu _ { 1 } } { 2 } t | = | ~ 2 A _ { \mathrm { 1 } } \cos \Biggl ( 2 \pi \frac { \nu _ { 2 } - \nu _ { 1 } } { 2 } t + \pi \Biggr ) ~ | } } \\ & { = | ~ 2 A _ { \mathrm { 1 } } \cos ~ 2 \pi \frac { \nu _ { 2 } - \nu _ { 1 } } { 2 } \Biggl ( t + \frac { 1 } { \nu _ { 2 } - \nu _ { 1 } } \Biggr ) ~ | } \end{array}

可见，合振幅变化的周期 $T { = } 1 / ( \nu _ { 2 } { - } \nu _ { 1 } )$ .因此合振幅变化的频率，即拍频为

\nu = \nu _ { 2 } - \nu _ { 1 }

拍频为两个分振动的频率之差.

上述结果也可用旋转矢量合成法求得.在图9-24中，因为 $A _ { 1 }$ 和 $A _ { 2 }$ 的角速度不同，所以在旋转过程中， $\mathbb { A } _ { 1 }$ 和 $\mathbb { A } _ { 2 }$ 的方向有时一致，合振幅最大；有时相反，合振幅最小.设 $\omega _ { 2 } > \omega _ { 1 }$ ，则 $\mathbb { A } _ { 2 }$ 相对于 $\mathbb { A } _ { 1 }$ 的旋转角速度为 $\omega _ { 2 } - \omega _ { 1 }$ ,那么 $, A _ { 2 }$ 前后相邻两次与 $\textrm {  { A _ { 1 }$ 方向一致时所需的时间 $T = \frac { 2 \pi } { \omega _ { 2 } - \omega _ { 1 } } =\frac { 1 } { \nu _ { 2 } - \nu _ { 1 }$ ,T为相邻两次振动最强之间的时间(图9-23)，亦即拍的周期.因此，拍频 ,T为相邻两次振动最强之间的时间(图9-$\nu = \frac { 1 } { T } = \nu _ { \scriptscriptstyle 2 } - \nu _ { \scriptscriptstyle 1 }$

![](../images_vol2/pages_0_50_020a2726e969355351cc2d60dab48133f721dcaff3f34556afc6db615e97dc66.jpg)  
图9-24 两个同方向不同频率简谐振动的合成

对于两个频率相近的振动，若其中一个振动频率已知，那么通过拍频的测量就可以知道另一个待测振动的频率.例如，乐队里的“定音”就是根据此法.此法在声学、速度测量、无线电技术和卫星跟踪等领域也得到了应用.

## 9-6 阻尼振动 受迫振动 共振

### 一、阻尼振动

前面所讨论的简谐振动，在振动过程中系统的机械能是守恒的，是一种无阻尼的自由振动.然而实际的振动总要受到阻力的影响，由于克服阻力做功，振动系统的能量不断地减少.同时，由于振动系统与其周围弹性介质的相互作用向外传播形成波(参阅第十章),随着波的传播，振动系统的能量也不断地减少.由于能量与振幅的二次方成正比,因此振幅将逐渐地减小.这种振幅随时间而减小的振动叫做阻尼振动.

![](../images_vol2/pages_0_50_7ac39cf9b0c16fc5250402e4d703041348438bc46a33f101b7285ec1f2e8e35e.jpg)

![](../images_vol2/pages_0_50_b9681762699d65799bd9c8eb11c7d139c5c8648ccc3450cbdae87ca2f0037e1c.jpg)

![](../images_vol2/pages_0_50_0deb506e22fc768d3f3f2debd84fb5dc328c3b1663e08a119e544c087be11ad7.jpg)

![](../images_vol2/pages_0_50_09ab83dcae10102559466fbb09977d13753c7f43e36be247c5015531ffad2728.jpg)

实验指出，当物体以不太大的速率在黏性介质中运动时，物体受到的阻力与其运动的速率成正比，即

\boldsymbol { F } _ { \mathrm { r } } = - C \boldsymbol { v }

式中比例系数C叫做阻力系数，它与物体的形状、大小及介质的性质有关，负号表示阻力与速度方向相反.对弹簧振子，在弹性力 $F = - k x$ 及阻力 $\boldsymbol { F _ { \mathrm { r } } } = - C \boldsymbol { v }$ 的作用下，根据牛顿第二定律有

- k x - C v = m a

或

m { \frac { \mathrm { d } ^ { 2 } x } { \mathrm { d } t ^ { 2 } } } + C { \frac { \mathrm { d } x } { \mathrm { d } t } } + k x = 0

对一给定的振动系统，m、k、C均为常量.若令 $k / m = \omega _ { 0 } ^ { 2 } , C / m = 2 \delta$ ，则上式可写成

\frac { \mathrm { d } ^ { 2 } x } { \mathrm { d } t ^ { 2 } } { + } 2 \delta \frac { \mathrm { d } x } { \mathrm { d } t } { + } \omega _ { 0 } ^ { 2 } x = 0\tag{9-31}

式中 $\omega _ { 0 } = \sqrt { k / m }$ 是振动系统的固有角频率，它由系统本身的性质决定； $\delta = C / 2 m$ 叫做阻尼系数，对一给定的振动系统，它由阻力系数决定.显然，δ值越大，阻力影响就越大.理论与实验研究都表明，当阻尼系数较小即 $\delta ^ { 2 } < \omega _ { 0 } ^ { 2 }$ 时，系统的振幅是逐渐减小的，因而方程(9-31)的解可写为

x = A \mathrm { e } ^ { - \delta t } \cos \left( \omega t + \varphi \right)\tag{9-32}

将式(9-32)代入式(9-31)即可确定出式中 $\omega = \sqrt { \omega _ { 0 } ^ { 2 } - \delta ^ { 2 } } ^ { \textcircled { 1 }$ ，而A、φ是积分常量，由初始条件决定.以x为纵坐标、t为横坐标作阻尼振动的位移-时间曲线，如图9-25和图9-26曲线a所示.它可以看成是振幅为Ae−、角频率为ω的振动. $A \mathrm { e } ^ { - \delta t }\omega$

![](../images_vol2/pages_0_50_03a4d885d27bff07b80b05b5f4586f82fb9ea1eabadd957080dcf6a452669781.jpg)  
图9-25 阻尼振动的

![](../images_vol2/pages_0_50_929c7a102882353f8bbeac70cd696982ae2b38407a088bbbbf5a8709862123ff.jpg)  
位移-时间曲线(φ=0)  
图9-26 三种阻尼的比较  
a—欠阻尼;b—过阻尼；c—临界阻尼

可以看出，阻尼振动的振幅 $A \mathrm { e } ^ { - \delta t }$ 是随时间t作指数衰减的，阻尼越大，振幅衰减得越快因此，阻尼振动不是简谐振动，但在阻尼不大时，可近似地看作一种振幅逐渐减小的简谐振动，它的周期 $T = 2 \pi / \omega = 2 \pi / \sqrt { \omega _ { 0 } ^ { 2 } - \delta ^ { 2 }$ 即有阴尼时的振动周期T大于无阻尼时的自由振动周期 $T _ { \phantom  _ { 0 } } ( \phantom  = 2 \pi / \omega _ { 0 } )$

若阻尼很大，当 $\delta ^ { 2 } \geqslant \omega _ { 0 } ^ { 2 }$ 时，则式(9-32)就不再是式(9-31)的解了.若 $\delta ^ { 2 } > \omega _ { 0 } ^ { 2 }$ ，物体从开始的最大位移处缓慢地逼近平衡位置，完全不可能再作往复运动了.这种情况称为过阻尼，见图9-26 中曲线 b.

若 $\delta ^ { 2 } = { \omega } _ { 0 } ^ { 2 }$ ,则 $\omega = 0$ 0,这是物体不能作往复运动的临界情况，这时物体将从最大位移处逐渐回到平衡位置并静止下来.这种情况称为临界阻尼，见图9-26中曲线c.

在生产和技术上，人们可以根据实际需要用不同的办法改变阻尼的大小，以控制系统的振动情况.如在灵敏电流计内，表头中的指针是和通电线圈相连的，当它在磁场中运动时，会受到电磁阻尼的作用；若电磁阻尼过小或过大，会使指针摆动不停或到达平衡点的时间过长，而不便于测量读数，因此必须调整电路电阻，使电表在 $\delta ^ { 2 } = { \omega } _ { 0 } ^ { 2 }$ 的临界阻尼状态下工作.类似的情况在使用精密天平时也会遇到，故在精密天平中一般都加有阻尼气垫，以防止其长时间摆动，因而可节约时间，便于测量.再如各类机器的避震器①，大都采用一系列的阻尼装置，目的是使频繁的撞击变为缓慢的振动，并迅速衰减，从而达到保护机器的目的.

### 例

一单摆在空气（室温为20℃）中来回摆动，其摆线长l=1.0m，摆锤是一个半径$r = 5 . 0 \times 10^ { - 3 } \mathrm { ~ m ~ }$ 的铅球.求：

（1) 摆动周期；

（2)振幅减小10%所需的时间；

（3)能量减小10%所需的时间；

（4）从以上所得结果说明空气的黏性对单摆周期、振幅和能量的影响.

(已知铅球密度为 $\rho = 2 . 6 5 \times 10^ { 3 } \mathrm { k g } \cdot \mathrm { m } ^ { - 3 }$ ,20℃时空气黏度为 $\eta = 1 . 7 8 \times 10^ { - 5 } \ \mathrm { P a } \cdot \ \mathrm { s . } \ )$

解（1）单摆的固有角频率为

\omega _ { 0 } = \sqrt { \frac { g } { l } } = \sqrt { \frac { 9 . 8 \mathrm { ~ m ~ } ^ { \ast } \mathrm { ~ s } ^ { - 2 } } { 1 . 0 \mathrm { ~ m ~ } } } = 3 . 1 3 \mathrm { ~ s } ^ { - 1 }

空气作用在铅球上的黏性阻力为

\boldsymbol { F } _ { \mathrm { r } } = - \boldsymbol { C } \boldsymbol { v }

此处

阻尼系数为

C = 6 \pi r \eta

![](../images_vol2/pages_0_50_9ec32c1285c144b9134db2070dc55307f1d92f9b0d9b4655327c058d1e7139c6.jpg)

![](../images_vol2/pages_0_50_02b214ce98eacb8964c74853a465ba1cd71318fd6ee3d380b7c67585c0901577.jpg)

![](../images_vol2/pages_0_50_4b8c7ffc782e2f3a647b83931dfe1b1d8d77c41bb1a46f9dd4ed8d2c75fd301b.jpg)

![](../images_vol2/pages_0_50_6c1d3b83840491e97f7b3e6b49adb1380712e0dd8ec7f7c0162babd964597f8a.jpg)

\begin{array} { l l l } { \displaystyle \delta = \frac { C } { 2 m } = \frac { 6 \pi r \eta } { 2 \left( \frac { 4 } { 3 } \pi r ^ { 3 } \right) \rho } { \left( \frac { 4 } { 3 } \pi r ^ { 3 } \right) \rho } = \frac { 9 \eta } { 4 r ^ { 2 } \rho } } \\ { \displaystyle } \\ { \displaystyle } \\ { \displaystyle } \\ { = \frac { 1 6 \pi ^ { 5 } \left( 5 \times 1 . 7 8 \times 10^ { - 5 } { \mathrm { ~ P a } } \cdot { \mathrm { ~ s } } \right) ^ { - 1 } } { 4 \times { \left( 5 \times 10^ { - 3 } { \mathrm { ~ m } } \right) } ^ { 2 } \left( 2 . 6 5 \times 10^ { 3 } { \mathrm { ~ k g } } \cdot { \mathrm { ~ m } } ^ { - 3 } \right) } = 6 . 0 4 \times 10^ { - 4 } { \mathrm { ~ s } } ^ { - 1 } } \end{array}

可见 $\delta { \ll } \omega _ { 0 } ,$ 于是 $\omega = \sqrt { \omega _ { 0 } ^ { 2 } - \delta ^ { 2 } } \approx \omega _ { 0 }$ ,因而有阻尼时摆的周期为

T { = } \frac { 2 \pi } { \omega } { \approx } \frac { 2 \pi } { \omega _ { 0 } } { = } \frac { 2 \pi } { 3 . 1 3 \mathrm { ~ s } ^ { - 1 } } { \approx } 2 \mathrm { ~ s }

(2)在有阻尼的情况下，单摆的振幅为

A ^ { \prime } { = } A \mathbf { e } ^ { - \delta t }

设振幅减小10%所需的时间为 $t _ { 1 }$ ,则有

0 . 9 A = A \mathrm { e } ^ { - \delta t _ { 1 } }

t _ { 1 } = \frac { \ln { \cfrac { 1 } { 0 . 9 } } } { \delta } = \frac { \ln { \cfrac { 1 } { 0 . 9 } } } { 6 . 0 4 \times 10^ { - 4 } ~ \mathrm { s } ^ { - 1 } } = 1 7 4 ~ \mathrm { s } \approx 3 ~ \mathrm { m i n }

(3)因为能量与振幅的二次方成正比 $\textcircled{1}$ ,所以有

{ \frac { E ^ { \prime } } { E } } = \left( { \frac { A ^ { \prime } } { A } } \right) ^ { 2 } = \mathrm { e } ^ { - 2 \delta t }

设能量减小10%所需的时间为 $t _ { 2 }$ ,则有

0 . 9 = \mathbf { e } ^ { - 2 \delta t _ { 2 } }

t _ { 2 } = { \cfrac { \ln { \cfrac { 1 } { 0 . 9 } } } { 2 \delta } } = 8 7 ~ { \mathrm { s } } \approx 1 . 5 ~ { \mathrm { m i n } }

(4)从以上所求结果可见，空气的黏性对单摆的周期几乎没有影响，而对振幅和能量有显著的影响 ${ \bf \nabla } , t _ { 2 } < t _ { 1 }$ 表明能量比振幅减小得快 $t _ { 2 } \approx 4 4 T$ ，即单摆振动大约44次，其能量就减小了10%，因此要维持等幅振动，就需要设法补充能量.下面将介绍的受迫振动就是在有阻尼的情况下，靠外界补充能量以维持等幅振动.

### 二、受迫振动

在实际的振动系统中，阻尼总是客观存在的.要使振动持续不断地进行，须对系统施加一周期性的外力.系统在周期性外力作用下所进行的振动，叫做受迫振动.如停泊在水面上的渔船被水浪反复冲撞而引起的左右摆动、机器运转时引起的基座的振动，都是受迫振动.

设一系统在弹性力 $- k x$ ,阻力 $- C v$ 和周期性外力 $F _  \cos \omega _ { \mathrm { p } } t$ 的作用下作受迫振动.周期性外力也叫驱动力，F是驱动力的最大值，叫做力幅，ω,是驱动力的角频率.根据牛顿第二定律，有 $F\omega _ { \mathrm { { p }$

![](../images_vol2/pages_0_50_46b10cb922012b531e04f3f78e2a86806eb1edd8704ae8b6cfbb0e13180c7cbc.jpg)

- k x - C { \boldsymbol { v } } + F \cos \omega _ { \mathrm { p } } t = m a

或

m { \frac { \mathrm { d } ^ { 2 } x } { \mathrm { d } t ^ { 2 } } } + C { \frac { \mathrm { d } x } { \mathrm { d } t } } + k x = F { \cos \omega _ { \mathrm { p } } } t

对一定的振动系统、一定的环境介质、一定的驱动力，m、k、C、F、ω分别为常量.令 $\omega _ { \mathrm { { p } } }k / m = { \omega } _ { 0 } ^ { 2 }$ 2$C / m = 2 \delta$ 和 $F / m = f ,$ 则上式可写成

\frac { \mathrm { d } ^ { 2 } x } { \mathrm { d } t ^ { 2 } } + 2 \delta \frac { \mathrm { d } x } { \mathrm { d } t } + \omega _ { 0 } ^ { 2 } x = f \mathrm { c o s } \omega _ { \mathrm { p } } t\tag{9-33}

上述微分方程的解为

x = A _ { \mathrm { 0 } } \mathrm { e } ^ { - \delta t } \cos \left( \omega t + \varphi \right) + A \cos \left( \omega _ { \mathrm { p } } t + \psi \right)\tag{9-34}

即受迫振动是由阻尼振动 $A _ { 0 } \mathrm { e } ^ { - \delta t } \cos \left( \omega t + \varphi \right)$ 和简谐振动 $A \cos { \big ( } \omega _ { \mathrm { p } } t + \psi { \big ) }$ 合成的.

实际上，在驱动力刚开始作用时，受迫振动的情况是相当复杂的，经过不太长的时间，阻尼振动就衰减到可以忽略不计，即式(9-34)右方第一项趋于零，受迫振动达到稳定状态.这时，振动的周期即是驱动力的周期，振动的振幅保持稳定不变.于是受迫振动变为简谐振动，有

x = \boldsymbol { A } \cos \left( \omega _ { \mathrm { p } } t + \psi \right)\tag{9-35}

式中振动的角频率就是驱动力的角频率ω。，而振幅A、初相ψ既和振动系统的性质及阻尼情 $\omega _ { \mathrm { { p } } }\psi$ 况有关，也和驱动力的频率及力幅有关.把式(9-35)代入式(9-33)中可定出A和ψ：

A = \frac { f } { \sqrt { \big ( \omega _ { \mathrm { 0 } } ^ { 2 } - \omega _ { \mathrm { p } } ^ { 2 } \big ) ^ { 2 } + 4 \delta ^ { 2 } \omega _ { \mathrm { p } } ^ { 2 } } }\tag{9-36}

\tan \psi = \frac { - 2 \delta \omega _ { \mathrm { p } } } { \omega _ { \mathrm { 0 } } ^ { 2 } - \omega _ { \mathrm { p } } ^ { 2 } }\tag{9-37}

从能量的角度看，当受迫振动达到稳定后，周期性外力在一个周期内对振动系统做功而提供的能量，恰好用来补偿系统在一个周期内克服阻力做功所消耗的能量，因而受迫振动的振幅保持稳定不变.

### 三、共振

由式(9-36)可知，稳定状态下受迫振动的一个重要特点是：振幅A的大小与驱动力的角频率ω。有很大 $\omega _ { \mathrm { { p }$ 的关系.图9-27是对应于不同δ值的A-ω曲线，即在不 $A { - } \omega _ { \mathrm { p }$ 同阻尼时，振幅A随外力的角频率ω变化的关系曲线， $\omega _ { \mathrm { { p }$ 图中ω。是振动系统的固有角频率.当驱动力的角频率 $\omega _ { 0 }\omega _ { \mathrm { { p }$ 与固有角频率ω。相差较大时，受迫振动的振幅A比 $\omega _ { 0 }$ 较小；而当ω接近ω0时,振幅A将随之增大；在ω。为某 $\omega _ { \mathfrak { p } }\omega _ { 0 }\omega _ { \mathrm { { p }$ 一定值时，振幅A达到最大值.我们把驱动力的角频率为某一定值时，受迫振动的振幅达到极大的现象叫做共振.共振时的角频率叫做共振角频率，以ω,表示.将式 $\omega _ { \mathrm { r }$ (9-36)对 $\omega _ { \mathrm { { p }$ 求导数，并令其为零，即

![](../images_vol2/pages_0_50_f3924cd9bc936d5d9b376348da906948a5cdf8db67db533275e5e04426179ce2.jpg)  
图9-27 共振频率

![](../images_vol2/pages_0_50_d8364d221ae1c0bafd1a6ad2ece0441a3e81bb085f6f163b9d025ea174b92766.jpg)

![](../images_vol2/pages_0_50_0f855622b201119e8d7591b5679a0e164b3359dce894bf51b8262a56e4eeaba7.jpg)

![](../images_vol2/pages_0_50_e1bd8ce24fb046d72424a2e9e2965d64201234a30b45ae2b0f8d1c8d2188b2cd.jpg)

![](../images_vol2/pages_0_50_d16b5dfec776dabff00b13bbede5304cb1aff59b29fb5bd1aca727e530b97b98.jpg)

![](../images_vol2/pages_0_50_89c52eae111fede2f4bbb7042b65d9ed145673fd0b3765f201b5573a5f83158d.jpg)

\begin{array} { l } { \displaystyle \frac { \mathrm { d } A } { \mathrm { d } \omega _ { \mathrm { p } } } { = } \frac { \mathrm { d } } { \mathrm { d } \omega _ { \mathrm { p } } } \Bigg [ \frac { f } { \sqrt { \big ( \omega _ { \mathrm { 0 } } ^ { 2 } - \omega _ { \mathrm { p } } ^ { 2 } \big ) ^ { 2 } + 4 \delta ^ { 2 } \omega _ { \mathrm { p } } ^ { 2 } } } \Bigg ] } \\ { \displaystyle { = } \frac { 2 \omega _ { \mathrm { p } } f } { \big [ \big ( \omega _ { \mathrm { 0 } } ^ { 2 } - \omega _ { \mathrm { p } } ^ { 2 } \big ) ^ { 2 } + 4 \delta ^ { 2 } \omega _ { \mathrm { p } } ^ { 2 } \big ] ^ { 3 / 2 } } \big ( \omega _ { \mathrm { 0 } } ^ { 2 } { - } 2 \delta ^ { 2 } { - } \omega _ { \mathrm { p } } ^ { 2 } \big ) = 0 }  \end{array}

可见当 $\big ( \omega _ { \scriptscriptstyle 0 } ^ { 2 } - 2 \delta ^ { 2 } - \omega _ { \scriptscriptstyle \mathrm { p } } ^ { 2 } \big ) = 0$ 时，振幅A有最大值.这时驱动力的角频率ω等于共振角频率ω，即 $\omega _ { \mathrm { { p } } }\omega _ { \mathrm { { r }$
\omega _ { \mathrm { r } } = \sqrt { \omega _ { \mathrm { 0 } } ^ { 2 } - 2 \delta ^ { 2 } }\tag{9-38}

因此，系统的共振频率是由固有角频率ω。和阻尼系数δ决定的，将式(9-38)代入式(9-36) $\omega _ { 0 }$ 可得共振时的振幅

A _ { \mathrm { r } } = \frac { f } { 2 \delta \sqrt { \omega _ { 0 } ^ { 2 } - \delta ^ { 2 } } }\tag{9-39}

由上两式可知，阻尼系数越小，共振角频率ω，越接近于系统的固有角频率ω。，同时共振的振 $\omega _ { ; }\omega _ { 0 }$ 幅A也越大;若阻尼系数趋近于零，则ω趋近于ω。，A将趋于无限大(图9-27). $\omega _ { \mathrm { { r } } }\omega _ { 0 }$

共振现象在实际中有着广泛的应用，例如钢琴、小提琴等乐器的木质琴身，就是利用了共振现象使其成为一共鸣盒，将优美悦耳的音乐发送出去，以提高音响效果.收音机的调谐装置也是利用了共振现象，以接收某一频率的电台广播.再如用超声波发生器测量金属的厚度，则是利用超声波发生器的频率可均匀地改变，当该发生器与金属壁接触时，若发生器的振荡频率正好等于金属壁的固有频率，金属壁所产生的振动就特别强烈，根据金属壁的振动强度可测出其厚度.但是共振现象也有其危害性，例如共振时振动系统的振幅过大，建筑物、机器设备等就会受到严重的破坏；又如汽车行驶时，若发动机运转的频率接近车身的固有频率，车身也会产生强烈的共振而受到损坏.因此，为了不产生共振现象或减小共振的影响，可采取一些办法，如破坏外力的周期性，改变物体的固有频率，改变外力的频率，增大系统的阻尼等来达到目的①.

![](../images_vol2/pages_0_50_539c8a6a7c26afe54f48e7edce888148e0156c0c6a0c4e261fe2ab8b2fc47f0f.jpg)

![](../images_vol2/pages_0_50_0e1b6ed77d3bbb4df376bb95116968b53a683c34fc825b97749b0fc73d05ede4.jpg)  
1940年11月7日美国Tacoma海峡大桥因共振而坍塌

## 9-7电磁振荡

电磁振荡的物理原理是谐振器、电磁波以及许多电子技术的基础，对今后学习相关课程会有帮助.同时，它也是理解物理学中振荡偶极子这一理想模型的基础

### 一、振荡电路无阻尼自由电磁振荡

在电路中，电流和电荷以及与之相伴随的电场和磁场的振动，就是电磁振荡.本节介绍最简单最基本的无阻尼自由电磁振荡，它由LC电路(即电容C和自感L组成的电路)产生.如图9-28所示，先由电源对电容器充电，使两极板间

的电势差 $U _ { 0 }$ 等于电源的电动势，这时电容器两极板A、B上分别带有等量异号的电荷+ $Q _ { 0 }$ 和 $- Q _ { 0 }$ 然后用转换开关S使电容器和自感线圈相连接，在电容器放电之前瞬间，电路中没有电流。电场的能量全部集中在电容器的两极板间[图9-29(a)].

![](../images_vol2/pages_0_50_0c28ef13e768e0fbb47c8197f7070ba7058eb855d3facacc488dcab22afb79c3.jpg)  
图 9-28 LC 电磁振荡电路

当电容器放电时，电流就在自感线圈中激起磁场，由电磁感应定律可知，在自感线圈中将激起感应电动势，以反抗电流的增大.因此在放电过程中，电路中

的电流将逐渐增大到最大值，两极板上的电荷也相应地逐渐减少到零.在放电终了时，电容器两极板间的电场能量全部转化成了线圈中的磁场能量[图9-29(b)」.

在电容器放电完毕时，电路中的电流达到最大值，这时，由于线圈的自感作用，就要对电容器作反方向的充电.结果，使B板带正电，A板带负电.随着电流的逐渐减弱到零，电容器两极板上的电荷也相应地逐渐增加到最大值.这时，磁场能量又全部转化成电场能量[图9-29(c)].

然后，电容器又通过线圈放电，电路中的电流逐渐增大，不过这时电流的方向与图9-29(b)中的相反，电场能量又转化成了磁场能量[图 9-29(d)].

![](../images_vol2/pages_0_50_eadb48fae58785cd36bb49a311b4b61473bcffd2ab3de8d15fd82350a9c6f3b3.jpg)  
图9-29 无阻尼自由电磁振荡

![](../images_vol2/pages_0_50_7b9ce3e2565d9290d65a84db78cab443d252113637415c3afa3ffa8aa25f86e9.jpg)

![](../images_vol2/pages_0_50_70a0196e09d4c6a65dcf47db6c99abd8114266a253da1f7ff8eede0745cbe13a.jpg)

![](../images_vol2/pages_0_50_85d294d9e70817ea5effcaaab0a1854320c8eacda18da8131b1c1e63a2822d54.jpg)

![](../images_vol2/pages_0_50_f3b0f310bc61dfa377fa97d825fbae3e571d3d2a9771aeb0627c4fffe7fef0b9.jpg)

![](../images_vol2/pages_0_50_8b6ded44bb16061a533b747db15a614f7f5db3c5853ac3dacda32905a8012223.jpg)

此后，电容器又被充电，恢复到原状态，完成了一个完全的振荡过程.

由上所述可知，在只有电容C和自感L组成的LC电路中，电荷和电流都随时间作周期性的变化，相应地电场能量和磁场能量也都随时间作周期性变化，而且不断地相互转化着：这种电荷和电流、电场和磁场随时间作周期性变化的现象，叫做电磁振荡.如电路中没有任何能量耗散(转化为焦耳热、电磁辐射等），那么这种变化过程将在电路中一直继续下去，这种电磁振荡叫做无阻尼自由电磁振荡，亦称LC电磁振荡.

### 二、无阻尼电磁振荡的方程

下面来定量讨论LC电磁振荡电路中，电荷和电流随时间变化的规律.在图9-28中，设某一时刻电路中的电流为i.根据欧姆定律，在无阻尼的情形下，任一瞬时的自感电动势为

- L { \frac { \mathrm { d } i } { \mathrm { d } t } } { = } V _ { \mathrm { A } } - V _ { \mathrm { B } } = { \frac { q } { C } }

由于 $i = \mathrm { d } q / \mathrm { d } t$ ，上式可写成

{ \frac { \mathrm { d } ^ { 2 } q } { { \mathrm { d } } t ^ { 2 } } } = - { \frac { 1 } { L C } } q\tag{9-40}

$\omega ^ { 2 } = 1 / L C$ ,有

{ \frac { \operatorname { d } ^ { 2 } q } { \operatorname { d } t ^ { 2 } } } = - \omega ^ { 2 } q

这正是我们已在第9-1节中所熟知的简谐振动微分方程，其解为

q = Q _ { \mathrm { 0 } } \cos ( \omega t { + } \varphi )\tag{9-41}

式中q为任一时刻电容器极板上的电荷，Q。是其最大值，叫做电荷振幅，φ是初 $qQ _ { \mathfrak { d } }\varphi$ 相，Q。和φ的数值是由初始条件决定的；ω是振荡的角频率，而频率和周期分 $Q _ { 0 }\varphi\omega$ 别为

\nu = \frac { \omega } { 2 \pi } = \frac { 1 } { 2 \pi \sqrt { L C } } , T = 2 \pi \sqrt { L C }\tag{9-42}

将q对时间求导数，可得电路中任意时刻的电流为 $q$
i = \frac { \mathrm { d } q } { \mathrm { d } t } { = } - \omega Q _ { \mathrm { 0 } } \sin ( \omega t { + } \varphi )

令 ${ \bar { I } } _ { 0 }$ 为电流的最大值，叫做电流振幅，则 $\omega Q _ { 0 } = I _ { 0 }$ ,上式为

i = - I _ { 0 } \sin \left( \omega t + \varphi \right) = I _ { 0 } \cos \left( \omega t + \varphi + \frac { \pi } { 2 } \right)\tag{9-43}

由式(9-41)和式(9-43)可以看出，在LC电磁振荡电路中，电荷和电流都随时间作相同周期的变化，但电流的相位比电荷的相位超前π/2.当电容器的两 $\overline { { \mathfrak { M } } } / 2 .$ 板上所带的电荷最大时，电路中的电流为零，反之，电流最大时，电荷为零图9-30表示电荷和电流随时间变化的情况.

由式(9-42)可以看出，LC电路电磁振荡的频率ν是由振荡电路本身的性质，即由线圈的自感L和电容器的电容C所决定的.图9-31为一简单的半导体收音机调谐电路，改变电路中的电容C或自感L就可得到所需的频率或周期.

![](../images_vol2/pages_0_50_23e4ad9fc96e5f328578482e3437f022569e02bc9ddfc3065839d5d54b2437fb.jpg)  
图9-30无阻尼电磁振荡中的电荷和电流随时间的变化

![](../images_vol2/pages_0_50_65f3ad78aac405ea11f8486cabe85744384fb1fdee4dda58ac432c3e7e5332f2.jpg)  
图9-31 调谐电路

### 三、无阻尼电磁振荡的能量

我们进而可定量讨论LC电磁振荡电路中的电场能量、磁场能量和总能量.设电容器的极板上带有电荷q,则电容器中的电场能量为

{ \mathbb { W } } _ { \mathrm { e } } = { \frac { q ^ { 2 } } { 2 C } } = { \frac { Q _ { 0 } ^ { 2 } } { 2 C } } \cos ^ { 2 } ( \ \omega t + \varphi )\tag{9-44}

上式表明LC振荡电路中电场能量是随时间作周期性变化的.当自感线圈中通过电流i时，线圈中的磁场能量为

\ b { W } _ { \mathrm { { m } } } = \frac { 1 } { 2 } \ b { L i } ^ { 2 } = \frac { 1 } { 2 } \ b { L I } _ { 0 } ^ { 2 } \sin ^ { 2 } ( \omega t + \varphi ) = \frac { Q _ { 0 } ^ { 2 } } { 2 C } \mathrm { s i n } ^ { 2 } ( \omega t + \varphi )\tag{9-45}

这表明，LC振荡电路中的磁场能量也是随时间作周期性变化的.于是LC振荡电路中的总能量为

![](../images_vol2/pages_0_50_9bdd10b9feeb3f5750a3f536632e69fdea10e385ad24454488f89d63e04f6b91.jpg)

![](../images_vol2/pages_0_50_62756156cc4986b182f19ffdede43bc169e05ac55a092e87ac78d491135e37f3.jpg)

![](../images_vol2/pages_0_50_6e9101e815d9c424040da0deac7c01d172894b49c0842dc5d461e36aee8dddda.jpg)

![](../images_vol2/pages_0_50_5396cd97058f12ea6773340cc9088b4952403d65bdbfcd774dbfe40df4ebbc05.jpg)

![](../images_vol2/pages_0_50_916de7f299f728d8f84924f1b8dbeb989e34689dd2c2d6612b69aa8e41c4d8a2.jpg)

\boldsymbol { W } _ { \mathrm { s s } } = \boldsymbol { W } _ { \mathrm { e } } + \boldsymbol { W } _ { \mathrm { m } } = \frac { 1 } { 2 } L \boldsymbol { I } _ { 0 } ^ { 2 } = \frac { Q _ { 0 } ^ { 2 } } { 2 C }\tag{9-46}

可见，在无阻尼自由电磁振荡过程中，电场能量和磁场能量不断地相互转化，但在任何时刻，其总和保持不变.在电场能量最大时，磁场能量为零；反之，在磁场能量最大时，电场能量为零.

应当指出， $_ { L C }$ 振荡电路中的电磁场能量守恒是有条件的.首先，电路中的电阻必须为零，这样在电路中才能避免因电阻产生的焦耳热而损耗电磁能；其次，电路中不存在任何电动势，即没有其他形式的能量在电路中交换；最后，电磁能还不能以电磁波的形式辐射出去.但实际上任何振荡电路都有电阻，电磁能量不断地转化为焦耳热，而且在振荡过程中，电磁能量不可避免地还会以电磁波的形式辐射出去.因此LC电磁振荡电路是一个理想化的振荡电路模型.

### 例

在LC 电路中，已知 $L = 2 6 0 ~ { \mu \mathrm { H } } , C = 1 2 0 ~ \mathrm { p F }$ ，初始时电容器两极板间的电势差 $U _ { 0 } = 1 \mathrm { ~ V ~ }$ 且电流为零.试求：

(1)振荡频率；

(2) 最大电流；

(3)电容器两极板间的电场能量随时间变化的关系；

(4) 自感线圈中的磁场能量随时间变化的关系；

(5）试证明在任意时刻电场能量与磁场能量之和总是等于初始时的电场能量.

解(1)由式(9-42)得振荡频率为

\nu = \frac { 1 } { 2 \pi \sqrt { L C } }

将已知数据代入，得

\nu = 9 . 0 1 \times 10^ { 5 } ~ \mathrm { H z }

(2) 已知 $t = 0$ 时， $i _ { 0 } = 0 , q _ { 0 } = C U _ { 0 }$ ,代入式(9-41)和式(9-43),得

C U _ { 0 } = Q _ { 0 } \cos \varphi , 0 = - \omega Q _ { 0 } \sin \varphi

解得

\varphi = 0 , \quad Q _ { \scriptscriptstyle 0 } = C U _ { \scriptscriptstyle 0 }

而电流的最大值 $I _ { 0 } = \omega Q _ { 0 } = \omega C U _ { 0 } = \sqrt { \frac { C } { L } } U _ { 0 }$ ，代人数据，有

I _ { 0 } = 0 . 6 7 9 \mathrm { \ m A }

(3)由式(9-44)可知，电容器两极板间的电场能量为

{ \boldsymbol { W } } _ { \mathrm { e } } = { \frac { 1 } { 2 } } C { \boldsymbol { U } } _ { 0 } ^ { 2 } { \cos ^ { 2 } { \omega t } } = \left( 6 . \ 0 { \times } 10^ { - 1 1 } \ \mathbf { J } \right) { \cos ^ { 2 } } { \omega t }

(4)由式(9-45)可知，线圈中的磁场能量为

\begin{array} { l } { { \displaystyle { \cal W } _ { \mathrm { \scriptsize ~ { s } ~ } } = \frac { 1 } { 2 } { \cal L } I _ { 0 } ^ { 2 } \sin ^ { 2 } \omega t } } \\ { { \displaystyle ~ \ = ( 6 . 0 \times 10^ { - 1 1 } \mathrm {  ~ J } ) \sin ^ { 2 } \omega t } } \end{array}

(5)由以上计算结果可知

\varPsi _ { \mathrm { e } } + \varPsi _ { \mathrm { m } } = 6 . 0 { \times } 10^ { - 1 1 } \mathrm { ~ J }

而初始电场能量 $\boldsymbol { W } _ { \mathrm { e 0 } } = \frac { 1 } { 2 } \boldsymbol { C } \boldsymbol { U } _ { 0 } ^ { 2 } = 6 . \boldsymbol { 0 \times } 10^ { - 1 1 }$ J.所以在任一时刻电场能量与磁场能量之和总是等于初始电场能量

## 9-8 简述非线性系统

人们时常习惯于这样的结果：使用两台功率相同的扬声器，在同一广播条件下，收听到的声音强度是其中任意一台的两倍.依此类推：若质量为m的物体，受力F作用而获得的加速度为a，则当n个同样大小、方向相同的力F同时作用在此物体上，所获得的加速度就应是na，这也是依照牛顿第二定律得出的结论.其实上述结果之所以成立，更深一层的原因就在于它们都属于线性系统凡线性系统均有如下特征：动力学行为可由(一组)线性微分方程表示，其解满足线性叠加原理；结合初始条件或边界条件，其解能够精确反映动力学的过程.

例如，在第9-3节中介绍过的小角度单摆就是一个线性系统.其线性微分方程为

\frac { \mathrm { d } ^ { 2 } \theta } { { \mathrm { d } t } ^ { 2 } } { + \omega } _ { 0 } ^ { 2 } \theta = 0

若此摆同时参与两个振动，并各自满足上式，即对 $\theta _ { 1 }$ 有

\frac { \mathrm { d } ^ { 2 } \theta _ { 1 } } { \mathrm { d } t ^ { 2 } } { + } \omega _ { 0 } ^ { 2 } \theta _ { 1 } = 0\tag{9-47}

对 $\theta _ { 2 }$ 有

\frac { \mathrm { d } ^ { 2 } \theta _ { 2 } } { \mathrm { d } t ^ { 2 } } { + } \omega _ { 0 } ^ { 2 } \theta _ { 2 } = 0\tag{9-48}

当将式(9-47)与式(9-48)相加并令 $\boldsymbol { \theta } = \boldsymbol { \theta } _ { 1 } + \boldsymbol { \theta } _ { 2 }$ 时，则θ仍满足

\frac { \mathrm { d } ^ { 2 } \theta } { { \mathrm { d } t } ^ { 2 } } { + } { \omega } _ { 0 } ^ { 2 } \theta = 0

这就是线性叠加原理，此外，上述线性方程的解为

\theta { = } \theta _ { 0 } \cos \left( \omega _ { 0 } t { + } \varphi \right)

当由任一初始条件决定了θ和φ的值以后，此式就能精确地描述以后所有时刻该线性系统 $\theta _ { 0 }\varphi$

![](../images_vol2/pages_0_50_322135176b4f06b4b098619151897aa122c416f2b8c6d28fab44c24b7cbbac9b.jpg)

![](../images_vol2/pages_0_50_bfa72db6fe051a4acdc3dded031372997748fb763f4c5ced8018ede5dfba90e4.jpg)

![](../images_vol2/pages_0_50_41e8badd9611f8ad77abf53d98a73102d51f6abea18a7260010d5627c9c29b49.jpg)

![](../images_vol2/pages_0_50_e721493df1fe0e48f85b66a9a8ca8cfae3283e6912da7ee1e49c8ca0c2d4a612.jpg)

![](../images_vol2/pages_0_50_bf3b694df6720aac717131a43a1b76d67b9cac6dfe819c3945ea986705dcd9e6.jpg)

的一切物理状态(位置、速度、加速度、能量等).

但是，线性系统只是理想的或者说是近似的(上例中就是小角度近似），它是真实系统在特定状态附近的线性化结果.绝大多数实际系统是非线性的，比如大角度摆.那么，非线性会有些什么特点呢？

下面就以大角度摆为例来讨论.由于大角度摆的θ较大，这时sinθ并不近似等于θ,所以式(9-16)或式(9-18)应写成

\frac { \mathrm { d } ^ { 2 } \theta } { \mathrm { d } t ^ { 2 } } { + } \omega _ { 0 } ^ { 2 } \sin \ \theta = 0\tag{9-49}

式中 $\omega _ { 0 }$ 是由式(9-17)或式(9-19)表示的角频率.将sinθ展开为级数：

\sin \ \theta = \theta - \frac { \theta ^ { 3 } } { 3 ! } + \frac { \theta ^ { 5 } } { 5 ! } + \cdots

上式第三项及以后的各项，相对前两项都是很小的量，可以忽略不计，故可仅取前两项并代入式(9-49),得

\frac { \mathrm { d } ^ { 2 } \theta } { { \mathrm { d } \ t } ^ { 2 } } { + } { \omega } _ { 0 } ^ { 2 } \theta = { \omega } _ { 0 } ^ { 2 } \frac { \theta ^ { 3 } } { 6 }\tag{9-50}

式(9-49)或式(9-50)均已是非线性方程了，显然已不再满足叠加原理，而且很难求得精确的解析解.但研究表明可以应用迭代法求得其一次迭代的近似解为

\theta = A \cos \ \omega t + { \frac { A ^ { 3 } } { 1 9 2 } } \cos \ 3 \omega t\tag{9-51}

式中

\omega = \omega _ { \scriptscriptstyle 0 } \bigg ( 1 { - } \frac { A ^ { 2 } } { 1 6 } \bigg )

式(9-51)表明，此时摆的运动已不是前述那种单一的简谐振动，而是一种较为复杂的、由两种振动组成的合振动，即由一个以ω为角频率的简谐振动与一个以3ω为角频率的振动叠加而成的合振动，并且初始条件将会影响摆的运动形式.

图9-32示出了三种不同的起始能量所导致的摆的三种不同运动.图(a)是起始能量较小的情况，摆在偏离一定角度θ后，摆锤将沿原路摆回作往复性运动；图(b)所示的起始能量较大，摆锤将不会沿原路返回，运动将不再具有往复性；图(c)表示起始能量更大时，摆锤将在竖直平面内作圆周运动，而这已不是通常意义上的摆动了.

![](../images_vol2/pages_0_50_6c4d6e0a6496ac8b9f6b1518be534c77273901e585fe879e4c9b3979a5f13765.jpg)  
(a)

![](../images_vol2/pages_0_50_14fd75e97c60aa674a77ab40d9ef4bf9866583bc1d44b0b94006585eee0385e4.jpg)  
(b)

![](../images_vol2/pages_0_50_050288fcd1a2f8a523cd9e8919cab504592b43d869ef5f8c8b0a6c96d359f6c9.jpg)  
(c)  
图9-32 起始能量不同导致大角度摆的三种不同运动

物体的运动状态可以在所谓相图中表示出来.因为描述质点运动状态的量是x和v，则以x、v为坐标可作如图9-33所示的相图.图中点 $P ( x , v )$ 表示质点在某一时刻的运动状态，而图中的曲线则描述了质点在给定时间内运动状态的变化.于是可用相图9-34中的(a)、(c)来表示图9-32中的(a)、(c)两种运动(振动和转动)，而轨迹(b)是振动(a)和转动(c)两种运动形式的分界线.

![](../images_vol2/pages_0_50_2f135cb15e91a2bede0b3dd050f4850c51c469cbe38d2859134752bf247fd653.jpg)  
图 9-33 相图

![](../images_vol2/pages_0_50_dd531ea6e05a50303413c4762f24a9172c596af4be0b5a02d1bbd0d7ca5991d4.jpg)  
图9-34不同初始条件的相轨迹

对于非线性系统，可能还会出现更复杂的“混沌”运动状态.这是在确定性动力学系统中存在的一种随机运动，其特征是：初始条件的微小差异就会导致极不相同的后果，使系统的未来运动状态无法预料而呈现为随机的运动.

当然，不是所有非线性系统都会出现混沌，比如式(9-49)或式(9-50)所描述的运动系统并不会出现混沌，即便考虑了该系统具有的阻尼也不会出现混沌.为了看到混沌，可以对摆施加周期性的外力，使它成为受迫摆.施加周期性外力的方法很多，如果质点由铁磁材料制成，可以把摆放在交变外磁场里；也可以设法周期性地改变摆的有效长度，小孩荡秋千时不断地蹲下和立起，就是在改变摆的有效长度使摆的频率发生周期性的变化，相当于对摆施加了周期性外力.当周期性外力沿重力方向，则大摆角方程式(9-49)成为

\frac { \mathrm { d } ^ { 2 } \theta } { \mathrm { d } t ^ { 2 } } { + 2 \delta } \frac { \mathrm { d } \theta } { \mathrm { d } t } { + \omega _ { 0 } ^ { 2 } } \bigl [ 1 { + A } \sin \left( \varOmega t \right) \bigr ] \sin \theta = 0\tag{9-52}

这是一个由参量A(即外驱动力的力幅，代表着能量，体现了初始条件)驱动的阻尼摆，Ω是外驱动力的角频率.研究表明，当参量A在某些区域里，可以出现不同的振动或转动，或者两者

交替出现；但在另外一些区域内，则可能出现很随机的混沌运动.图9-35就是相平面上一条混沌轨道的一小段，对比图9-34可以看到，在A值的某些区域内，摆的运动形式已不能严格区分了，而状态则呈现为永不重复的绕来绕去，并最终会把相平面的一大片涂成黑色.这意味着大角度摆此时的运动已经无法预料.

归纳起来，非线性系统具有如下特征：

（1）叠加原理不再成立；

![](../images_vol2/pages_0_50_c9d3d1160c01bafbbfbe290aff4e300457d9d4e988fcc3d5e8e2afe7820cebd3.jpg)  
图 9-35 混沌图

![](../images_vol2/pages_0_50_f1fa49327e61462ad810ddc9a70cde8381ae1abfbf3fb7d803a9ae5aae51c23d.jpg)

![](../images_vol2/pages_0_50_c2596a23f5b9a21c170b9e1983e790934cd2347d07fb2f1d4b5e0bf424ae1f0d.jpg)

![](../images_vol2/pages_0_50_7045680615b83aa2107fc84c0bf70a45b5a1e99be7a4f4082fc364692ea61a99.jpg)

![](../images_vol2/pages_0_50_4be32e5b4e4173e6bfd80fd4cca5b8ad70e0051064f0a1f62cb0ea1943c6d1f8.jpg)

![](../images_vol2/pages_0_50_3c74eb23d6133fc2e7597d80871da8063acccf748eec1585bec2331ba2ce68f6.jpg)

（2）初始条件的不同，会导致很不相同的运动形式；

(3) 可能出现完全随机的混沌运动.

应当指出，对于多数显示出混沌的非线性系统来说，要给它精确选定初始条件并确定其结果，在实际上是办不到的，因为这种系统的运动具有显著的随机性.例如地球表面附近的大气层就是个相当复杂的非线性系统，而大气环流、海洋潮汐、太阳活动等因素的某些偶然变化，都会使仅仅靠求解气象方程来精确预报长期天气成为不可能和不现实的事.

## 问题

9-1有人说谐振子是指作简谐振动的物体；也有人说谐振子是指一个振动系统.你的看法如何？试表述之.

9-2 符合什么规律的运动是简谐振动？说明下列运动是不是简谐振动：(1）完全弹性球在硬地面上的跳动；(2)活塞的往复运动；(3)如图所示，一小球沿半径很大的光滑凹球面滚动(设小球所经过的弧线很短)；(4)竖直悬挂的弹簧上

![](../images_vol2/pages_0_50_26b4d1e1c8a8d2878c208c7a0c7f7ca4fa0bf91cb93d5a4beb046468914e15c7.jpg)  
问题9-2图

挂一重物，把重物从静止位置拉下一段距离(在弹性限度内），然后放手任其运动.

9-3一质量未知的物体挂在一弹性系数未知的弹簧上，只要测得此物体所引起的弹簧的静平衡伸长量，就可以知道此弹性系统的振动周期，试讨论其原因，并阐述其科学方法的意义所在.

9-4 弹簧的弹性系数k是材料常量吗？若把一个弹簧均分为两段，则每段弹簧的弹性系数还是k吗？将一质量为m的物体分别挂在分割前、后的弹簧下面，问分割前、后两个弹簧振子的振动频率是否一样？其关系如何？

9-5如果弹簧的质量不像轻弹簧那样可以略去不计，那么该弹簧的周期与轻弹簧的周 期相比是否有变化，试定性说明之.

9-6 同一弹簧振子，在光滑水平面上作一维简谐振动与在竖直悬挂情况下作简谐振动，其振动频率是否相同？如把它放在光滑斜面上，是否还作简谐振动，振动频率是否改变？当斜面倾角不同时又如何？

9-7伽利略曾提出和解决了这样一个问题：一根线挂在又高又暗的城堡中，看不见它的上端而只能看见它的下端，如何测量此线的长度？此测量方式有何实际意义？

9-8 把一单摆从其平衡位置拉开，使悬线与竖直方向成一小角度φ，然后放手任其摆动.如果从放手时开始计算时间，此角φ是否为振动的初相？单摆的角速度是否为振动的角频率？

9-9 把单摆从平衡位置拉开，使摆线与竖直方向成θ角，然后放手任其振动，试判断图中所示五种运动状态所对应的相位.

9-10指出在弹簧振子中，物体处在下列位置时的位移、速度、加速度和所受的弹性力的数值和方向：(1）正方向的端点；(2）平衡位置且向负方向运动；(3)平衡位置且向正方向运动；(4）负方向的端点.

![](../images_vol2/pages_0_50_412dbd60cbf82c5dffb51183e5e96d2111a85c0ed2a71935f66dfd01c2d69b5d.jpg)  
t=0

![](../images_vol2/pages_0_50_201c5b8937a5a683882255255b284260d8fd4b9cb38a8400863b53f30f746cfb.jpg)

![](../images_vol2/pages_0_50_a81c1224cffeca5a5aad15b553c47323f10979efa27d098397bf1f09f4bc01de.jpg)  
问题9-9图

![](../images_vol2/pages_0_50_283b2db1297645669fdb7d955da53e0063ceb3812dffa76cdb45be0bb0c35414.jpg)

![](../images_vol2/pages_0_50_65a1f65fd57f6c710881f49f340b280775f44a3e8765a86fd60a1d8bd6168bdb.jpg)  
t=T

9-11一个单摆的摆长为l,摆球的质量为m，当其作小角度摆动时，试问在下列情况下的周期各为多少(设地球上的重力加速度为g)：(1）在月球上，已知月球上的重力加速度${ { g } _ { 0 } } = \frac { 1 } { 6 } { { g } } ; \left( 2 \right)$ 在环绕地球的同步卫星上；(3）在以加速度a上升的升降机中；(4)在以加速度g下降的升降机中.

9-12两个相同的弹簧挂着质量不同的物体，当它们以相同的振幅作简谐振动时，振动的能量是否相同？这说明了什么？请在同一张图中画出各自振动能与位移的定性关系图.

9-13弹簧振子作简谐振动时，如果振幅增为原来的两倍而频率减小为原来的一半，它的总能量怎样改变？

9-14怎样利用拍音来测定一音叉的频率？

9-15受迫振动的稳定状态频率由什么决定？这个频率与振动系统本身的性质有何关系？

9-16弹簧振子的无阻尼自由振动是简谐振动，同一弹簧在简谐驱动力的作用下的稳态受迫振动也是简谐振动，这两种简谐振动有什么不同？

9-17 在LC电磁振荡中，电场能量和磁场能量是怎样交替转化的？

9-18无阻尼自由电磁振荡系统在振荡过程中，哪些量随时间作正弦(或余弦)变化？哪些量是常量？与弹簧振子简谐振动比较的对应关系是哪些？请列举.

习题

9-1一个质点作简谐振动，振幅为A，在起始时刻质点的位移为-A/2,且向x轴正方向运动，代表此简谐振动的旋转矢量为()

![](../images_vol2/pages_0_50_6c7b58d4379145586e44e7e376168362e88bb7b7a1ce665c3a975152c7b00502.jpg)  
(A)

![](../images_vol2/pages_0_50_144e503bd5cf052e3567b220252e74838ecffd0a1806f0268009f41fda94b964.jpg)  
(B)

![](../images_vol2/pages_0_50_e9acd9db1ae5639ddc5d84700fd1c7021c90e41fd5f7cd12fc2041f136bb6a5e.jpg)  
习题9-1图  
(C)

![](../images_vol2/pages_0_50_53d02629e64326cd4e4fa09e41aaefd11aae46b1ce8b55c6e714fe4b5a397c13.jpg)  
(D)

![](../images_vol2/pages_0_50_93afd459a0c117be2c730dee31358839c588f290be973555d1bfd7ad6e74f2b5.jpg)

![](../images_vol2/pages_0_50_0891b5dfcb583bdd42aac6b1e248acd39fc29300fa4201a38b741c9167107c8f.jpg)

![](../images_vol2/pages_0_50_0c1382a6c77af90cf2fb65d5ba2292f8542a2228a228fc6fa4cb1c20be1deaaa.jpg)

![](../images_vol2/pages_0_50_2379bc3926027198ae566b0792e5eb16ae7d56754d30710992712e850fa6ad06.jpg)

![](../images_vol2/pages_0_50_92f8df8445aff0130e5634a77b8c40031aeb5bf2a49cf54753c67d4d2a373bd1.jpg)

9-2 已知某简谐振动的振动曲线如图所示，则此简谐振动的运动方程(x的单位为cm，t 的单位为 s)为()(A) $x = 2 \cos \left( { \frac { 2 } { 3 } } \pi t - { \frac { 2 } { 3 } } \pi \right)$ (B) $x = 2 \cos ( \frac { 2 } { 3 } \pi t + \frac { 2 } { 3 } \pi )$ (C) $x = 2 \cos \left( { \frac { 4 } { 3 } } \pi t - { \frac { 2 } { 3 } } \pi \right)$ (D) $x = 2 \cos ( \frac { 4 } { 3 } \pi t + \frac { 2 } { 3 } \pi )$

![](../images_vol2/pages_0_50_d888ad74a4881c7a65b90e334f8de10699e6d23a078ea7908bdc22391ab5613f.jpg)  
习题9-2图

![](../images_vol2/pages_0_50_082b887cc652886ced5a31d41d896f482a58de683509320d58f335ff6ae2f6c9.jpg)  
习题9-3图

9-3 两个同周期简谐振动的曲线如图所示，x₁的相位比 x2的相位() $, x _ { 1 }x _ { 2 }$ (A) 落后 $\frac { \pi } { 2 }$ (B) 超前 $\frac { \pi } { 2 }$ (C)落后π（D)超前π

9-4 一质点作简谐振动，其周期为T. 当质点由平衡位置向 x轴正方向运动时，从1/2最大位移处运动到最大位移处这段路程所需要的时间为()(A) T/12 (B) $T / 8$ (C) T/6 (D) T/4

9-5 当质点以频率ν作简谐振动时，它的动能的变化频率为()(A) $\frac { \nu } { 2 }$ (B) ν (C) $_ { 2 \nu }$ (D) $_ { 4 \nu }$

9-6 图中所示为两个简谐振动的曲线，若这两个简谐振动叠加，则合成的余弦振动的初相位为()(A) ${ \frac { 3 } { 2 } } \pi$ (B) ${ \frac { 1 } { 2 } } \pi$ (C) $\pi$ (D) 0

![](../images_vol2/pages_0_50_fe927f96537771185b2b80d211bc6d404b92e4d62285ba2ec4f701118d050917.jpg)

9-7 一弹簧振子的振幅 $A = 2 . 0 \times 10^ { - 2 }$ m,周期 $T =1 . 0 \ \mathrm { s }$ ,初相 $\varphi = 3 \pi / 4$ 试写出它的运动方程，并作出x-t图、v-t 图和 a-t 图.

习题9-6图

9-8 若简谐振动方程为 $x = 0 . 1 0 \mathrm { c o s } \left( 2 0 \pi t + \frac { \pi } { 4 } \right)$ ，式中 x的单位为m,t的单位为s,求：(1)振幅、频率、角频率、周期和初相；(2)t=2 s时的位移、速度和加速度.

9-9一远洋货轮的质量为m，浮在水面时其水平截面积为S.设在水面附近货轮的水平截面积近似相等，水的密度为ρ，且不计水的黏性阻力，证明货轮在水中作的振幅较小的竖直 $\rho _ { ; }$ 自由运动是简谐振动，并求振动周期.

9-10设地球是一个半径为R的均匀球体，密度 $\rho = 5 . 5 \times 10^ { 3 } \mathrm { ~ k g ~ } \cdot \mathrm { ~ m ~ } ^ { - 3 }$ .现假定沿直径凿通一条隧道，一质量为m的质点在此隧道内只受地球的引力作用.(1）证明此质点的运动是简谐振动；(2)计算其周期.

9-11如图所示，两个轻弹簧的弹性系数分别为k，和k2，物体在光滑斜面上振动. $k _ { \parallel }k _ { 2 }$ （1）证明其运动仍是简谐振动；(2)求系统的振动频率.

9-12在如图所示的装置中，一弹性系数为k的轻弹簧，一端固定在墙上，另一端连接一质量为m，的物体A，置于光滑水平桌面上.现通过一质量为m、半径为R的定滑轮B(可视 $m _ { 1 }$ 为匀质圆盘)用细绳连接另一质量为m,的物体C.设细绳不可伸长，且与滑轮间无相对滑动， $m _ { 2 }$ 求系统的振动角频率.

![](../images_vol2/pages_0_50_fa71f500550951823355e1240b253a8124245287278e2be8833754eea3ec86a5.jpg)  
习题9-11图

![](../images_vol2/pages_0_50_1d9bbba4d781605dd88e0dc0f1262051b974897e30e83f440567c9060a8539f1.jpg)  
习题9-12图

9-13一放置在水平桌面上的弹簧振子，振幅 $\varLambda = 2 . 0 \times 10^ { - 2 } \mathrm { ~ m ~ }$ ,周期 $T = 0 . 5 0 \mathrm { ~ s } .$ 当 $t = 0$ 时：(1）物体在正方向端点；(2）物体在平衡位置，向负方向运动；（3）物体在 $x = 1 . 0 \times10^ { - 2 } \mathrm { ~ m ~ }$ 处，向负方向运动；(4)物体在 $\ x = - 1 . 0 \times 10^ { - 2 } \textrm { m }$ 处，向正方向运动.求以上各种情况的运动方程.

9-14一弹簧下端挂一质量为m的物体时，伸长量为 $9 . 8 \times 10^ { - 2 }$ m.使物体上下振动，且规定向下为正方向.(1）当t=0时，物体在平衡位置上方 $8 . 0 \times { { 1 0 } ^ { - 2 }$ m处，由静止开始向下运动，求运动方程；(2)当t=0时，物体在平衡位置并以 $0 . 6 0 \mathrm { ~ m ~ } \cdot \mathrm { ~ s ~ } ^ { - 1 }$ 的速度向上运动，求运动方程.

9-15某振动质点的x-t曲线如图所示，试求：（1)运动方程；(2)点P对应的相位；(3)到达点P相应位置所需的时间。

9-16作简谐振动的物体，由平衡位置向x轴正方向运动，试问经过下列路程所需的最短时间各为周期的几分之几？（1）由平衡位置到最大位移处；(2）由平衡位置到 $x = A / 2$ 处；(3)由 $x = A / 2$ 处到最大位移处.

![](../images_vol2/pages_0_50_015bc71ca18745e0d3df6fd49fb9080e06ac1c54720be1bb8331fa8001134e6c.jpg)  
习题9-15图

9-17 在一块平板下装有弹簧，平板上放一质量为1.0kg的重物.现使平板沿竖直方向作上下简谐振动，周期为0.50s,振幅为 $2 . 0 \times { { 1 0 } ^ { - 2 } } \mathrm { ~ } { _ { 1 }$ n.求：（1）平板到最低点时，重物对平板的作用力；(2）若频率不变，则平板以多大的振幅振动时，重物会跳离平板？（3）若振幅不变，则平板以多大的频率振动时，重物会跳离平板？

9-18一个物体放在水平木板上，木板沿水平直线作简谐振动，运动方程为 $y =0 . 0 3 \mathrm { c o s } \left( \pi t + \pi \right)$ ,式中y的单位为m,t的单位为s.求物体在木板上不产生相对滑动需要的静

![](../images_vol2/pages_0_50_8e81ae321987c63b65326b610a3abca98e799f26321832a15af3a89c1ddf21ff.jpg)

![](../images_vol2/pages_0_50_f89848a0914fd4e7f7eb8099c3ad31e314a2c08781fd8abd48f4e28a20b04bea.jpg)

![](../images_vol2/pages_0_50_e3ad3a4f43cffe8d4eaffe3a67c071bac8cd2ec5d8ce864ee4b1d08040b00309.jpg)

![](../images_vol2/pages_0_50_11fce5957a7f13115a939eb8035915e7fa561aabc529794c4c2273aee861fce5.jpg)

![](../images_vol2/pages_0_50_1100104ca8014c9a0779c93103bffcd735ac56c07a41f7d82841f9e198585d7e.jpg)

摩擦因数 $\mathbf{ \mu } _ { \mathrm { s }$ 的值.

9-19 两质点作同频率同振幅的简谐振动.第一个质点的运动方程为 $x _ { 1 } = A \cos \left( \omega t + \varphi \right)$ 当第一个质点自振动正方向回到平衡位置时，第二个质点恰在振动正方向的端点.试用旋转矢量图表示它们，并求第二个质点的运动方程及它们的相位差.

9-20如图所示为一简谐振动质点的速度与时间的关系曲线，且振幅为2cm，求：(1) 振动周期；(2) 加速度的最大值；(3)运动方程.

9-21一单摆摆长为1.0m，最大摆角为5°，如图所示.（1）求摆的角频率和周期； $5 ^ { \circ }$ (2)设开始时摆角最大，试写出此单摆的运动方程；(3)当摆角为3°时，摆球的角速度和线 $3 ^ { \circ }$ 速度各为多少？

![](../images_vol2/pages_0_50_1f7ab94c28b3262e5e13a19d1956570a40a9abf0c73608c791b6521664555eea.jpg)  
习题9-20图

![](../images_vol2/pages_0_50_8e9b02d2eede990147c7ff27acf7bd714c6a61d651d6d8278d31158fd8669143.jpg)  
习题9-21图

9-22 为了测月球表面的重力加速度，宇航员将地球上的“秒摆”(周期为2.00s)拿到月球上去，如测得周期为4.90s，则月球表面的重力加速度是多少？（地球表面的重力加速度为 $g = 9 . 8 0 \mathrm { ~ m ~ } \cdot \mathrm { ~ s ~ } ^ { - 2 } .$

9-23 如图所示，将质量为m、半径为R的均匀 $m$ 圆柱体中心系于一水平的轻弹簧上，使它可以在水平面上无滑动地滚动．弹簧的弹性系数为 $k = 3 \mathrm { ~ N ~ } \cdot \mathrm { ~ m ~ } ^ { - 1 }$ 假设将圆柱体从弹簧原长处拉开 $x _ { 0 } = 0 . 2 0 \mathrm { ~ m ~ }$ 后，由静止释放.

![](../images_vol2/pages_0_50_201b0bfb9b254486d396761edc812ea46ddb8c6dbfbc7693e3e8a08dfb43a4a0.jpg)  
习题9-23图

(1)求圆柱体通过平衡位置时的平动动能和转动动能；

(2)证明圆柱体质心0的运动是简谐振动，并求振动周期.

9-24 如图所示，一弹性系数为k的轻弹簧，其下挂有一质量为m₁的空盘.现有一质量 $m _ { 1 }$ 为m₂的物体从盘上方高为h处自由落到盘中，并和盘黏在一起振动.问：(1）此时的振动周 $m _ { 2 }$ 期与空盘作振动的周期有何不同？（2）此时的振幅为多大？

9-25 如图所示，弹性系数为k的轻弹簧系一质量为m1的物体，在水平面上作振幅为 $m _ { 1 }$ A的简谐振动.一质量为m₂的黏土从高度为h处自由下落，正好在（a）物体通过平衡位置 $m _ { 2 }$ 时，(b）物体在最大位移处时，落在物体上.在这两种情况下，问：(1）振动周期有何变化？(2)振幅有何变化？

摩擦因数 $\mathbf{ \mu } _ { \mathrm { s }$ 的值.

9-19 两质点作同频率同振幅的简谐振动.第一个质点的运动方程为 $x _ { 1 } = A \cos \left( \omega t + \varphi \right)$ 当第一个质点自振动正方向回到平衡位置时，第二个质点恰在振动正方向的端点.试用旋转矢量图表示它们，并求第二个质点的运动方程及它们的相位差.

9-20如图所示为一简谐振动质点的速度与时间的关系曲线，且振幅为2cm，求：(1) 振动周期；(2) 加速度的最大值；(3) 运动方程.

9-21一单摆摆长为1.0m，最大摆角为5°，如图所示.(1）求摆的角频率和周期； $5 ^ { \circ }$ (2)设开始时摆角最大，试写出此单摆的运动方程；(3)当摆角为3°时，摆球的角速度和线 $3 ^ { \circ }$ 速度各为多少？

![](../images_vol2/pages_50_100_77042afb7ad6adb94f5eb86317241d2b9b7c70158f535e52aaf43151dbb13cef.jpg)  
习题9-20图

![](../images_vol2/pages_50_100_416b804e0c34ce63e1a454184742d101e21ccf69efe880fa327b14d6508eef17.jpg)  
习题9-21图

9-22 为了测月球表面的重力加速度，宇航员将地球上的“秒摆”(周期为2.00s)拿到月球上去，如测得周期为4.90s，则月球表面的重力加速度是多少？（地球表面的重力加速度为 $g = 9 . 8 0 \mathrm { ~ m ~ } \cdot \mathrm { ~ s ~ } ^ { - 2 } .$

9-23 如图所示，将质量为m、半径为R的均匀 $m$ 圆柱体中心系于一水平的轻弹簧上，使它可以在水平面上无滑动地滚动．弹簧的弹性系数为 $k = 3 \mathrm { ~ N ~ } \cdot \mathrm { ~ m ~ } ^ { - 1 }$ 假设将圆柱体从弹簧原长处拉开 $x _ { 0 } = 0 . 2 0 \mathrm { ~ m ~ }$ 后，由静止释放.

![](../images_vol2/pages_50_100_f4d350896f412d3c73f7c4428e493feeaecba37b25ac7de620ce25a564fb47a8.jpg)  
习题9-23图

(1)求圆柱体通过平衡位置时的平动动能和转动动能；

(2)证明圆柱体质心0的运动是简谐振动，并求振动周期.

9-24 如图所示，一弹性系数为k的轻弹簧，其下挂有一质量为m₁的空盘.现有一质量 $m _ { 1 }$ 为m₂的物体从盘上方高为h处自由落到盘中，并和盘黏在一起振动.问：(1）此时的振动周 $m _ { 2 }$ 期与空盘作振动的周期有何不同？（2）此时的振幅为多大？

9-25 如图所示，弹性系数为k的轻弹簧系一质量为m1的物体，在水平面上作振幅为 $m _ { 1 }$ A的简谐振动.一质量为m₂的黏土从高度为h处自由下落，正好在（a）物体通过平衡位置 $m _ { 2 }$ 时，(b）物体在最大位移处时，落在物体上.在这两种情况下，问：(1）振动周期有何变化？(2) 振幅有何变化？

![](../images_vol2/pages_50_100_d7beaf20c25f59c7efcf8d87d202d34d72962bef7b3c18beac2d84c8dd04b835.jpg)  
习题9-24图

![](../images_vol2/pages_50_100_c9b6695df11a4c6da27958e0c2c979c7fe04d50a4abcf038bad88fdeb6ef51d6.jpg)  
习题9-25图

9-26一飞轮质量为12kg，内缘半径 $r = 0 . 6 \mathrm { ~ m ~ }$ ,如图所示.为了测定其对质心轴的转动惯量，现让其绕内缘刃口摆动，在摆角较小时，测得周期为2.0s，试求其绕质心轴的转动惯量

9-27如图所示，质量为 $1 . 0 0 \times { 1 0 } ^ { - 2 } \ \mathrm { k g }$ 的子弹以 $5 0 0 \mathrm { ~ m ~ } \cdot \mathrm { ~ s ~ } ^ { - 1 }$ 的速度射入并嵌在木块中.同时使弹簧压缩从而开始作简谐振动.设木块的质量为4.99kg，弹簧的弹性系数为$8 . 0 0 \times 10^ { 3 } \mathrm { ~ N ~ } \cdot \mathrm { ~ m ~ } ^ { - 1 }$ .若以弹簧原长时物体所在处为坐标原点，向左为x轴正向，求简谐振动的运动方程.

![](../images_vol2/pages_50_100_bb0c50dae299bae0202ee28bd872a9e19216ea7b07afdaaeb078061308053f81.jpg)  
习题9-26图

![](../images_vol2/pages_50_100_4dee2939c0e0e1f18153e8827df2914a2e69c5e27de69ee62416c81cfe1c29b9.jpg)  
习题9-27图

9-28质量为0.10 kg的物体以振幅 $1 . 0 \times { { 1 0 } ^ { - 2 } } { { \mathrm { ~ m }$ 作简谐振动，其最大加速度为4 $. 0 \mathrm { ~ m ~ } \cdot \mathrm { ~ s ~ } ^ { - 2 }$ 求：（1）振动的周期：（2）物体通过平衡位置时的总能量与动能；（3）物体在何处时其动能和势能相等？（4）当物体的位移大小为振幅的一半时，动能、势能各占总能量的多少？

929一氢原子在分子中的振动可视为简谐振动.已知氢原子质量 $m = 1 . 6 8 \times { 1 0 } ^ { - 2 7 }$ kg,振动频率 $\nu = 1 . 0 \times 10^ { 1 4 }$ Hz,振幅 $A = 1 . 0 \times 10^ { - 1 1 }$ m.试计算：（1）此氢原子的最大速度；(2）与此振动相联系的能量.

9-30 质量 $m = 1 0 \textrm { g }$ 的小球与轻弹簧组成一振动系统，按 $x = 0 . 5 \mathrm { c o s } \Bigg ( 8 \pi t + \frac { \pi } { 3 } \Bigg )$ (式中 x的单位为cm，t的单位为s)的规律作自由振动，求：(1)振动的角频率、周期、振幅和初相；(2)振动的能量；(3)一个周期内的平均动能和平均势能

9-31已知两同方向同频率的简谐振动的运动方程分别为 $x _ { 1 } = 0 . 0 5 \cos ( 1 0 t + 0 . 7 5 \pi ) , x _ { 2 } =0 . 0 6 \cos ( 1 0 t + 0 . 2 5 \pi )$ ，式中 $x _ { 1 } \setminus x _ { 2 }$ 的单位为m，t的单位为s.求：(1）合振动的振幅及初相；

![](../images_vol2/pages_50_100_12dee56c222e709bba64bea7fe68273be184c5f2f07723a09fcad1ffbf0edef8.jpg)

![](../images_vol2/pages_50_100_31267f11f6363abc070f86cf823988865bb06978e50bc76e66c31c2eed7d81aa.jpg)

![](../images_vol2/pages_50_100_da50106954fc691d83964e10a1da92bdc8ddf6d9736c32c8d245d1b2d7acb5ae.jpg)

![](../images_vol2/pages_50_100_282e046a33064fbac8323fb2b380c389f237643c380fae2d81638bedbd82c414.jpg)

![](../images_vol2/pages_50_100_fdfab2d091181869b7c1a0dd922a4704fd4e987b80be13edd4617a0592ff917e.jpg)

![](../images_vol2/pages_50_100_193f3ed79d427ff7f50219e10c1047e7fe6ef377f02b61a1f1c42f09db7c1404.jpg)

（2)若有另一同方向同频率的简谐振动 $x _ { 3 } = 0 . 0 7 \cos ( 1 0 t + \varphi _ { 3 } )$ ,式中 $x _ { 3 }$ 的单位为m,t的单位为s,则 $\varphi _ { 3 }$ 为多少时， $\boldsymbol { \mathbf { \rho } } _ { x _ { 1 } } + \boldsymbol { \mathbf { \rho } } _ { x _ { 3 }$ 的振幅最大？又 $\varphi _ { 3 }$ 为多少时 $, x _ { 2 } + x _ { 3 }$ 的振幅最小？

9-32 将频率为348Hz的标准音叉振动和一待测频率的音叉振动合成，测得拍频为3.0Hz.若在待测频率音叉的一端加上一小块物体，则拍频将减小，求待测音叉的固有频率.

9-33 示波管的电子束受到两个互相垂直的电场的作用.电子在两个方向上的位移分别为 ${ \boldsymbol { x } } = A \cos \omega t$ 和 $\gamma = A \cos ( \omega t + \varphi )$ .求在 $\varphi = 0 \ : , \varphi = 30^ { \circ }$ 及 $\varphi = 90^ { \circ }$ 各种情况下，电子在荧光屏上的轨迹方程.

9-34 手电筒和屏幕质量均为m，且均被弹性系数为k的轻弹簧悬挂于同一水平面上，

如图所示.平衡时，手电筒的光恰好照在屏幕中心.设手电筒和屏幕相对于地面上下振动的表达式分别为 $x _ { 1 } =A \cos ( \omega t + \varphi _ { 1 } )$ 和 $x _ { 2 } = A \cos \left( \omega t + \varphi _ { 2 } \right)$ .试求在下述两种情况下初相位 $\varphi _ { 1 }$ 和 $\varphi _ { 2 }$ 应满足什么条件？（1）光点在屏幕上相对于屏静止不动；(2)光点在屏幕上相对于屏作振幅$A ^ { \prime } { = } 2 A$ 的振动.并说明用何种方式启动，才能得到上述结果.

![](../images_vol2/pages_50_100_a749dd53bdbc9cd8e08e61178dda85229bf33f28a62a4c7e7b78f61732ee7cc4.jpg)

9-35 两个同频率简谐振动1和2的振动曲线如图所示，求：(1)两简谐振动的运动方程 $x _ { 1 }$ 和 $x _ { 2 } ; ( 2 )$ 在

习题9-34图

同一图中画出两简谐振动的旋转矢量，并比较两振动的相位关系；(3)若两简谐振动叠加，求合振动的运动方程.

9-36测量液体阻尼系数的装置简图如图所示，将一质量为m的物体挂在轻弹簧上，在空气中测得振动的频率为 $\nu _ { 1 }$ ，置于液体中测得振动的频率为 $\nu _ { 2 }$ ,求此液体的阻尼系数.

![](../images_vol2/pages_50_100_a52ad2b28a2e31d0f3eea447a19f8663a9a5c29f96ba01820cb6d95777595ac1.jpg)  
习题9-35图

![](../images_vol2/pages_50_100_b894f0deb369477879c760bce2d9b06dbb294b9e7febdf13a89efa9b43085c11.jpg)  
习题9-36图

9-37一弹簧振子系统中，物体的质量 $m = 1 . 0 ~ \mathrm { k g }$ 弹簧的弹性系数 $k = 9 0 0 \mathrm { ~ N ~ } \cdot \mathrm { ~ m ~ } ^ { - 1 }$ .系统振动时受到阻尼作用，其阻尼系数为 $\delta = 1 0 . 0 \mathrm { ~ ~ s ~ } ^ { - 1 }$ .为了使振动持续，现加一周期性外力$F = 1 0 0 \mathrm { c o s } \left( 3 0 t \right)$ (式中F的单位为N,t的单位为s).(1)求振子达到稳定时的振动角频率；(2)若外力的角频率可以改变，则当其值为多少时系统出现共振现象？系统共振的振幅为多少？

9-38在铁轨上行驶的火车，每次经过铁轨连接处即受到一次振动，并引起车厢在消振弹簧上振动．设弹簧的弹性系数为 $k = 3 . 9 0 \times { 10^ { 6 } } \mathrm { ~ N ~ } \cdot { \mathrm { ~ m ~ } ^ { - 1 }$ ，所承受的车厢负载为 $3 . 4 4 \times 10^ { 4 }$ kg,系统阻尼系数约为 $\delta = 2 . 5 \mathrm { ~ s ~ } ^ { - 1 }$ ，每段铁轨长为12.5m.问：火车速度多大时振动最强烈？

9-39 在一个LC振荡电路中，若电容器两极板上的交变电压 $u = 5 0 \cos { ( 10^ { 4 } \pi t ) }$ (式中u的单位为V,t的单位为s)，电容 $\boldsymbol { C } = 1 . 0 { \times } 10^ { - 7 } \mathrm { ~ F ~ }$ ，电路中的电阻可以忽略不计，求：（1）振荡的周期；(2)电路的自感；(3)电路中电流随时间变化的规律.

9-40 用一个电容可在10.0 pF到 $3 6 0 . 0 \ \mathrm { p F }$ 范围内变化的电容器和一个自感线圈并联组成无线电收音机的调谐电路.(1）求该调谐电路可以接收的最大和最小频率之比是多少？(2）为了使调谐频率能在 $5 . 0 \times 10^ { 5 }$ Hz到 $1 . 5 { \times } 10^ { 6 } ~ \mathrm { H z }$ 的范围内，需在原电容器上并联一个多大的电容？此电路选用的自感应为多大？

9-41 已知一振荡电路 $C = 0 . 0 2 5 ~ \mu \mathrm { F } , L = 1 . 0 1 5 ~ \mathrm { H }$ ，电路中的电阻可忽略不计，电容器上电荷的最大值为 $Q _ { 0 } = 2 . 5 { \times } 10^ { - 6 } \ \mathrm { C } . \left( \mathrm { ~ 1 } \right)$ 写出电路接通后，电容器两极板间的电势差随时间而变化的方程和电路中电流随时间而变化的方程；(2)写出电场能量、磁场能量及总能量随时间而变化的方程；(3）求 $t _ { 1 } = T / 8$ 和 $t _ { 2 } = T / 4$ 时，电容器两极板间的电势差、电路中的电流、电场能、磁场能.

9-42如图所示，电容 $C _ { _ { 1 } } { = } 1 6 0 0 \ \mu \mathrm { F } , C _ { _ { 2 } } { = } 1 0 0 \ \mu \mathrm { F }$ 先将电容器 $C _ { 1 }$ 充电到100V，然后通过图示中的开关 $ _ { 1 } \setminus  _ { 2 }$ 给电容器 $C _ { 2 }$ 充电.设电容器 $C _ { 1 }$ 上的电能全部转化为电容器 $C _ { 2 }$ 上的电能.问 $C _ { 2 }$ 两端的电压为多少？如何调节 $ _ { 1 } \setminus  _ { 2 }$ 才能实现电能的上述转化？

9-43 如图所示，一电荷量为 $Q = - 3 . 0 0 \times 10^ { - 6 } \mathrm { C }$ 、质量为 $m = 0 . 8 0 0 ~ \mathrm { k g }$ 的小球外表面包裹一层绝缘塑料，被竖直悬挂在弹性系数为 $k = 1 2 6 \mathrm { ~ N ~ } \cdot \mathrm { ~ m ~ } ^ { - 1 }$ 的轻质弹簧下面，小球正下方有一桌子，当系统初始保持平衡状态时，小球的中心位于桌面上方15cm处.现将小球从平衡位置正上方5cm处静止释放，当不考虑电荷的运动效应时，写出小球正下方桌面上点P处的电场强度关于时间的函数表达式．思考：若点P处放置一半径可忽略、电荷量为 $q = 1 . 5 0 \times { 1 0 } ^ { - 1 0 }$ C、质量为 $m ^ { \prime }$ 的小球，问如果该小球恰好能周期性地脱离桌面，小球质量的最大值 $m _ { \mathrm { { m a x } } } ^ { \prime }$ 应等于多少？

![](../images_vol2/pages_50_100_95db6ea44d62afd6fa32fc235915c022ff5aaadfc5f08cfb6eb6bde4eba5929c.jpg)  
习题9-42图

![](../images_vol2/pages_50_100_3da5d3769217d588f7675886d40e5d3ef8ad1f0d0c70834e6a69513839751a82.jpg)  
习题9-43图

![](../images_vol2/pages_50_100_397f65a6163d76769e8cc0e99bc584b885a82a83263580bdf7d52c54270eb1e8.jpg)

![](../images_vol2/pages_50_100_789be53eebcb5bbc81c2a85ba479d13b0ca966510ccf35ce0975c434944046e4.jpg)

![](../images_vol2/pages_50_100_eb44685649a1cbe2d4b2f7f6dcd26e7a0c818f3730a333a08718659e41703d9d.jpg)

![](../images_vol2/pages_50_100_23e401346eff2e94328b043f68fb292ec815a9ec5e347ec18f30b82c9e7fd35e.jpg)

![](../images_vol2/pages_50_100_62bed5a190ee5ed01df1959d00c9592d5c3ae02b998f1845d4e55561efa1a453.jpg)
