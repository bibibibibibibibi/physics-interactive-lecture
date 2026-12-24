#!/usr/bin/env python3
"""Stage the source answers for comparison with the privately edited solutions."""
import argparse
import importlib.util
import json
from pathlib import Path
import re
import sys
import unicodedata
import xml.etree.ElementTree as ET
from zipfile import ZipFile

HERE = Path(__file__).resolve().parent
APP = HERE.parent
spec = importlib.util.spec_from_file_location("exercise_bank", HERE / "import-exercise-bank.py")
bank = importlib.util.module_from_spec(spec)
sys.modules[spec.name] = bank
spec.loader.exec_module(bank)
NS = bank.NS
q = bank.q
name = bank.local_name
CJK = r"[\u3400-\u9fff]"

# Reviewed independently where a cropped diagram, erroneous OCR or the application
# in the original would prevent a useful classroom solution.
REVIEWED = {
    (1, 1): r"""（1）选 B。位移是从起点指向终点的有向线段，路程是沿轨迹走过的弧长。在曲线的一段上，两者大小一般不同。把时间间隔缩小，弧和弦在一阶近似下重合，所以 $|\mathrm d\vec r|=\mathrm ds$。径向变化 $\mathrm dr$ 只是位移沿径向的投影，例如匀速圆周运动中它为零。

（2）选 C。瞬时速率定义为 $v=\mathrm ds/\mathrm dt=|\mathrm d\vec r/\mathrm dt|$，所以它等于瞬时速度的大小。平均速度取总位移除以时间，平均速率取总路程除以时间。曲线运动中弧长一般大于弦长，因此两种平均量的大小一般不同。""",
    (1, 2): r"""选 D，（3）和（4）正确。速率是单位时间内走过的弧长，即 $v=\mathrm ds/\mathrm dt$。在直角坐标中，$\mathrm ds^2=\mathrm dx^2+\mathrm dy^2$，故 $v=\sqrt{(\mathrm dx/\mathrm dt)^2+(\mathrm dy/\mathrm dt)^2}$。

（1）$\mathrm d\vec r/\mathrm dt$ 是速度矢量。（2）$\mathrm d|\vec r|/\mathrm dt$ 是径向速度分量，匀速圆周运动时可以为零，而实际速率大于零。""",
    (1, 3): r"""选 D，仅（3）正确。弧长的变化率满足 $\mathrm ds/\mathrm dt=v$。速率的变化率 $\mathrm dv/\mathrm dt=a_t$ 只给出切向加速度；当轨迹弯曲时，还有法向加速度 $a_n=v^2/\rho$。位置矢量大小的变化率 $\mathrm dr/\mathrm dt$ 只给出径向速度，不一定等于速率。最后，$|\mathrm d\vec v/\mathrm dt|=\sqrt{a_t^2+a_n^2}$，一般不等于 $a_t$。""",
    (1, 19): r"""第一段用时 $0.10\,\mathrm{s}$，路程 $0.010\,\mathrm{m}$，平均速率为 $0.10\,\mathrm{m/s}$。第二段路程是两次读数之差 $0.040-0.010=0.030\,\mathrm{m}$，用时相同，平均速率为 $0.30\,\mathrm{m/s}$。

匀加速运动在每一段的平均速度等于中间时刻的瞬时速度。小球一直向下，两中点相隔 $0.10\,\mathrm{s}$，所以 $a=(0.30-0.10)/0.10=2.0\,\mathrm{m/s^2}$，方向沿斜面向下。代回 $s=at^2/2$ 可同时得到两次路程读数。""",
    (1, 23): r"""取水平方向为 $x$ 正向、竖直向下为 $y$ 正向，则 $\vec v=(u,gt)$、速率 $v=\sqrt{u^2+g^2t^2}$。加速度 $\vec a=(0,g)$ 沿铅直方向，而切向沿瞬时速度方向。把加速度投影到速度方向得 $a_t=\vec a\cdot\vec v/v=g^2t/v$，再由垂直分解得 $a_n=\sqrt{g^2-a_t^2}=gu/v$。这两个分量分别描述速率的改变和轨迹的弯曲。""",
    (5, 1): r"""先确定一块无限大均匀正电荷平板产生的场。关于板面对称，在两侧取等面积 $S$ 的高斯柱底面，通量为 $2ES$，包围电荷为 $\sigma S$。由高斯定律得 $E=\sigma/(2\varepsilon_0)$，两侧场均指离板面。

取向右为正。两板左侧的场均向左，叠加为 $E_x=-\sigma/\varepsilon_0$；两板之间大小相等、方向相反，$E_x=0$；两板右侧的场均向右，$E_x=+\sigma/\varepsilon_0$。正确图像由这三段水平线组成。原解标为 B，但原件右侧选项受到裁切，选择字母以教师补齐的选项为准。""",
    (7, 34): r"""洛伦兹力的垂直分量提供回转所需的向心力。设电子的垂直速率为 $v_\perp$，则 $e v_\perp B=m_e v_\perp^2/r$，故 $r=m_e v_\perp/(eB)$。与磁场平行的速度不影响回转半径。

赤道处应将 $B_1=4.0\times10^{-7}\,\mathrm T$ 和当地的 $v_{\perp1}$ 代入。磁极附近改用 $B_2=2.0\times10^{-5}\,\mathrm T$ 与当地的 $v_{\perp2}$。若题设取两处垂直速度相同，$r_2/r_1=B_1/B_2=1/50$。若按磁场缓慢变化、磁矩守恒处理，则 $v_\perp^2/B$ 为常量，$r_2/r_1=\sqrt{B_1/B_2}=1/\sqrt{50}$。应根据教师补充的运动条件选择模型。原稿速度指数与数值解不相容，不能据此认定唯一的数值半径。""",
    (9, 22): r"""把嵌合过程视为两个物体的完全非弹性碰撞。碰撞时间很短，弹簧的冲量可忽略。合体质量 $M=5.00\,\mathrm{kg}$，初动量大小 $p=0.0100\times 500=5.00\,\mathrm{kg\,m/s}$。按题图取向左为正，合体的初速度 $v(0)=-p/M=-1.00\,\mathrm{m/s}$。碰撞时不使用机械能守恒。

碰后合体在水平弹簧上作简谐运动，$\omega=\sqrt{k/M}=40.0\,\mathrm{rad/s}$。以碰撞结束为零时刻，弹簧处于原长，$x(0)=0$，故 $x(t)=\frac{v(0)}{\omega}\sin(\omega t)=-0.0250\sin(40.0t)\,\mathrm m$。其余弦形式的初相为 $\pi/2$，对位移式求导可核对负的初速度。""",
    (13, 21): r"""单原子理想气体的摩尔定容热容为 $C_{V,m}=3R/2$，所以 $\Delta U=nC_{V,m}(T_2-T_1)=1.00\times (3/2)\times 8.314\times(-60)\,\mathrm J\approx-748\,\mathrm J$。负号表示气体内能减少。

取气体对外做功 $W$ 为正，用第一定律 $\Delta U=Q-W$。绝热使 $Q=0$，故 $W=-\Delta U\approx+748\,\mathrm J$。膨胀输出的这部分能量来自气体内能。""",
}

REVIEWED.update({
    (1, 6): r"""（1）位移由起点和终点决定。由运动方程得 $x(0)=2\,\mathrm m$，$x(4)=2+6\cdot 4^2-2\cdot 4^3=-30\,\mathrm m$。位移分量为 $\Delta x=x(4)-x(0)=-32\,\mathrm m$，方向沿负 $x$ 轴。题目问大小，故答 $|\Delta x|=32\,\mathrm m$。

（2）路程要把每次换向前后走过的距离相加。速度 $v(t)=12t-6t^2=6t(2-t)$ 在 $t=2\,\mathrm s$ 由正变负，此时 $x(2)=10\,\mathrm m$。两段路程为 $|10-2|=8\,\mathrm m$ 和 $|-30-10|=40\,\mathrm m$，共 $48\,\mathrm m$。

（3）加速度 $a(t)=\mathrm dv/\mathrm dt=12-12t$。代入 $t=4.0\,\mathrm s$，得到 $v=-48\,\mathrm{m/s}$，$a=-36\,\mathrm{m/s^2}$。此刻二者同向，质点沿负方向加速。""",
    (1, 7): r"""速度图的斜率给出带正负号的加速度。AB 段速度在 $2\,\mathrm s$ 内从 $-20$ 增至 $+20\,\mathrm{m/s}$，故 $a=+20\,\mathrm{m/s^2}$。BC 段保持 $+20\,\mathrm{m/s}$，故 $a=0$。CD 段在 $2\,\mathrm s$ 内降到零，故 $a=-10\,\mathrm{m/s^2}$。加速度图是在 $0$ 至 $2$、$2$ 至 $4$、$4$ 至 $6\,\mathrm s$ 三段分别取这些值的水平线，折点的左右斜率不同。

位置是速度图的有向面积。从 $x(0)=0$ 出发，依次积分并在分界点接续位置，在 SI 单位下得到 $x=-20t+10t^2$（$0\le t\le2$），$x=20(t-2)$（$2\le t\le4$），$x=40+20(t-4)-5(t-4)^2$（$4\le t\le6$）。

据此画位置图。先向下走到最低点 $(1,-10)$，再回到 $(2,0)$，随后以恒定斜率连到 $(4,40)$，最后曲线向下弯至 $(6,60)$，终点切线水平。横坐标单位为秒，纵坐标单位为米。""",
    (5, 8): r"""（1）中心的氯离子带负电，八个顶点上的铯离子都吸引它。立方体的每一条体对角线上有两个顶点，与中心距离相同，吸引力等大反向。四对力分别抵消，所以合力为零。

（2）缺少一个铯离子后，其余三对仍抵消，只剩缺陷对面的铯离子产生的吸引力。方向从中心沿体对角线指向剩下的对角顶点，也就是背向缺陷。中心到顶点的距离为 $r=\sqrt{3}\,a/2$。取 $a=0.40\,\mathrm{nm}$，库仑定律给出 $F=e^2/(4\pi\varepsilon_0r^2)\approx1.9\times10^{-9}\,\mathrm N$。""",
    (5, 35): r"""（1）电荷 $q$ 经过电势差 $U$ 时释放的能量为 $E=qU=30\times10^9=3.0\times10^{10}\,\mathrm J$。冰和水均为熔点温度，吸收的能量全部用于相变，故 $m=E/L=(3.0\times10^{10})/(3.34\times10^5)\approx8.98\times10^4\,\mathrm{kg}$，约为 $90$ 吨。

（2）一户家庭一年的用能为 $3000\,\mathrm{kW\,h}=3000\times3.6\times10^6\,\mathrm J=1.08\times10^{10}\,\mathrm J$。相除得约 $2.8$ 户一年的用量。若要求每户都供满一年，则能供 $2$ 户，尚有余量。""",
    (6, 2): r"""选 A。外部负电物体靠近时，导体内可移动的电子受排斥，向远端重新分布。近端显正电对应当地电子不足；孤立的导体仍保持原来的总电荷零。

保持外部物体的位置并接地，导体与大地之间有了导电通路。部分电子从导体流入大地，直至导体各处与大地等电势。导体于是带净正电。接线虽然在左端，导体内部各处连通，接线位置并不限制哪一部分电子能流动。""",
    (6, 19): r"""取两线的单位长度电荷分别为 $+\lambda$ 和 $-\lambda$。圆线半径 $R=3.26\,\mathrm{mm}$，中心距 $d=0.50\,\mathrm m$，满足 $R\ll d$，可以近似用两条线电荷表示其外部电场。单条线电荷距轴 $r$ 处的场强为 $|\lambda|/(2\pi\varepsilon_0 r)$。

沿两线的中心连线积分，两根导线对电势差的贡献同号且等大，得到 $U\simeq \lambda\ln(d/R)/(\pi\varepsilon_0)$。故单位长度电容为 $C/L=\lambda/U\simeq\pi\varepsilon_0/\ln(d/R)=5.52\times10^{-12}\,\mathrm{F/m}$。""",
    (7, 8): r"""稳恒时，径向电流通过任意同轴圆柱侧面的总量相同。圆柱侧面积 $S=2\pi rL$，电流密度指向径向，且在同一半径处大小相同，因此 $I=j(r)\,2\pi rL$。

取 $I=10\times10^{-6}\,\mathrm A$、$r=6.0\times10^{-3}\,\mathrm m$、$L=20\,\mathrm m$，得到 $j=I/(2\pi rL)=1.33\times10^{-5}\,\mathrm{A/m^2}$。随半径增大，同一电流摊在更大的圆柱面上，$j$ 按 $1/r$ 减小。""",
    (7, 31): r"""血液中的带电粒子随血流穿过横向磁场，磁力促使正负电荷在血管两侧分离。分离产生横向电场。达到稳态时，横向电场力与磁力平衡，大小满足 $|q|E_H=|q|vB$。

两电极间距近似等于血管直径，故 $U_H=E_Hd=vBd$。将电压、直径换成 SI 单位，可得 $v=(0.10\times10^{-3})/(0.080\times2.0\times10^{-3})=0.625\,\mathrm{m/s}$，按题给有效数字约为 $0.63\,\mathrm{m/s}$。""",
    (8, 2): r"""选 A。两个环都静止，感应电动势满足 $\mathcal E=\oint\vec E\cdot\mathrm d\vec l=-\mathrm d\Phi_B/\mathrm dt$。题给磁通变化率相同，故两环的感应电动势相同。这个量由所取回路上的场决定。

铜环内有可自由移动的载流子，闭环内可以形成感应电流。题目把干木环看作绝缘体，其中没有可观的传导电流。磁通变化率只给出电场环量，不能据此断言铜环或木环某点的场更强。""",
    (8, 3): r"""选 D。对于题设位置固定的两个线圈，在线性互易介质中互感系数相等，即 $M_{12}=M_{21}=M$。互感系数是线圈组合的性质，两个电流的变化率可以不同。

在线圈 1 中，由线圈 2 引起的感应电动势大小为 $|\mathcal E_{12}|=|M|\,|\mathrm di_2/\mathrm dt|$。交换线圈标号得 $|\mathcal E_{21}|=|M|\,|\mathrm di_1/\mathrm dt|$。题给 $|\mathrm di_1/\mathrm dt|<|\mathrm di_2/\mathrm dt|$，所以 $|\mathcal E_{21}|<|\mathcal E_{12}|$。""",
    (8, 5): r"""选 B。变化的磁场可以产生有旋电场，法拉第定律给出 $\oint\vec E\cdot\mathrm d\vec l=-\mathrm d\Phi_B/\mathrm dt$。环量可以非零，所以这种感应电场不是保守场，题中的闭合电场线对应这一性质。

在线性介质中、线圈几何位置固定时，自感系数由线圈结构和磁介质决定。由磁链 $\Psi=LI$ 可见，改变电流会同时改变磁链，不能据此推出自感系数与电流成反比，也不能仅从磁通变大判断自感系数变大。""",
    (8, 7): r"""在正方形中取一条与直导线平行的窄带，宽为 $\mathrm dx$、长为 $d$。设它到较近导线的距离为 $x$，则到另一根的距离为 $x+d$，且 $d\le x\le2d$。两电流相反，在线圈所在一侧产生的磁场方向也相反。

取较近导线在线圈处产生的磁场方向为法向。窄带的磁通为 $\mathrm d\Phi=\frac{\mu_0 I d}{2\pi}\bigl(\frac1x-\frac1{x+d}\bigr)\mathrm dx$。对整个线圈积分得 $\Phi=\frac{\mu_0 I d}{2\pi}\ln(4/3)$。

感应电动势大小为 $|\mathcal E|=\frac{\mu_0 d}{2\pi}\ln(4/3)\,|\mathrm dI/\mathrm dt|$。当两电流增大时，感应电流产生的磁场与所选法向相反。""",
    (8, 10): r"""半圆导线各点都以同一速度平动。正电荷的单位电荷磁力为 $\vec v\times\vec B$，题图中它沿直径从 O 指向 P。开路时正电荷向 P 端聚集，因而 P 端电势高。

匀强磁场中 $\vec v\times\vec B$ 处处相同，可以提出积分号。沿导线从 O 到 P 积分，得 $\mathcal E_{OP}=\int_O^P(\vec v\times\vec B)\cdot\mathrm d\vec l=(\vec v\times\vec B)\cdot(\vec r_P-\vec r_O)$。两端沿该方向相距 $2R$，且速度垂直于磁场，故 $|\mathcal E|=2RBv$。路径虽然是半圆，积分只取两端沿磁力方向的距离。""",
    (8, 28): r"""先将要储存的能量换算为 $W=1\,\mathrm{kW\,h}=3.6\times10^6\,\mathrm J$。近似将线圈内的磁场看成均匀真空磁场。其能量密度为 $u_B=B^2/(2\mu_0)$，所以需要的体积 $V=W/u_B=2\mu_0W/B^2\approx9.0\,\mathrm{m^3}$。

同一能量也可以用线圈的自感描述。由 $W=LI^2/2$，取 $I=500\,\mathrm A$，得到 $L=2W/I^2=28.8\,\mathrm H$，约为 $29\,\mathrm H$。""",
    (8, 29): r"""按真空磁场估算。在建立磁场的过程中，单位体积储存的能量为 $u_B=\int_0^B H\,\mathrm dB'$。真空中 $H=B'/\mu_0$，积分得 $u_B=B^2/(2\mu_0)$。

取 $B=10^8\,\mathrm T$ 和 $\mu_0\simeq4\pi\times10^{-7}\,\mathrm{H/m}$，得 $u_B\simeq 3.98\times10^{21}\,\mathrm{J/m^3}$。这是每立方米的磁能；要求总磁能还需要给出磁场的空间分布。""",
    (9, 3): r"""选 B。读同周期的两条位移曲线时，比较它们到达同一运动状态的先后，例如同向穿过平衡位置的两个时刻。图中 $x_1$ 比 $x_2$ 早四分之一个周期到达相应状态，所以 $x_1$ 超前。

一周期对应相角 $2\pi$，时间差 $T/4$ 对应的相位差大小为 $\omega T/4=(2\pi/T)\,T/4=\pi/2$。因此 $x_1$ 的相位比 $x_2$ 超前 $\pi/2$。""",
    (10, 6): r"""选 C。以波节为坐标原点，可将驻波写作 $y(x,t)=2A\sin(kx)\cos(\omega t)$。在距这个波节同样远的两处 $+x$ 和 $-x$，有 $\sin(-kx)=-\sin(kx)$。

所以这两处的振幅都是 $2A|\sin(kx)|$，而瞬时位移始终反号。只要所选两点本身不在波节，就分别在相反方向达到极值，相位相差 $\pi$。""",
    (13, 39): r"""取杆的低温端为原点，初温为 $T(x)=T_1+(T_2-T_1)x/L$。杆与环境没有净热交换，最终温度为 $T_f=(T_1+T_2)/2$。长度 $\mathrm dx$ 的小段热容为 $C_l\,\mathrm dx$。利用熵是状态函数，可用同一小段从初温变到终温的可逆路径来算 $\mathrm dS=C_l\,\mathrm dx\,\ln[T_f/T(x)]$。

对整根杆积分，并把变量由 $x$ 换为初始温度 $T$，得到 $\Delta S=\frac{C_l L}{T_2-T_1}\int_{T_1}^{T_2}\ln(T_f/T)\,\mathrm dT$。取自然对数，所有温度用开尔文。

积分结果为 $\Delta S=C_l L\left[1-\frac{T_2\ln(T_2/T_f)-T_1\ln(T_1/T_f)}{T_2-T_1}\right]$。热从高温端向低温端传递，相同的热量使低温部分获得的熵大于高温部分失去的熵，故总熵增加。""",
})

REVIEWED.update({
    (1, 15): r"""（1）加速度恒定，从 $t=0$ 起积分，并代入初速度零，得 $\vec v(t)=6t\,\vec i+4t\,\vec j$。再积分并加入初始位置 $\vec r_0=10\vec i$，得 $\vec r(t)=(10+3t^2)\vec i+2t^2\vec j$（SI 单位）。

（2）消去 $x=10+3t^2$ 和 $y=2t^2$ 中的 $t^2$，得到 $y=2(x-10)/3$。从点 $(10,0)$ 向右上方画斜率为 $2/3$ 的射线并加运动方向箭头。由于 $t\ge0$，实际轨迹只占 $x\ge10$ 的这一支。速度与加速度始终平行，所以即使速率增加，轨迹也是直的。""",
    (5, 23): r"""圆柱足够长，电场只沿径向，大小仅与距轴距离有关。取半径 $r$、长 $L$ 的同轴高斯圆柱，通量通过侧面，两端盖的通量为零。故 $E_r\,2\pi rL=Q_{\rm in}/\varepsilon_0$。

在柱内 $0\le r\le R$，包围电荷为 $\rho\pi r^2L$，得 $E_r=\rho r/(2\varepsilon_0)$。在柱外 $r\ge R$，包围电荷固定为 $\rho\pi R^2L$，故 $E_r=\rho R^2/(2\varepsilon_0r)$。正电荷的场向外，负电荷的场向内。

画场强大小时，曲线从原点沿直线升到 $r=R$ 处的最大值 $|\rho|R/(2\varepsilon_0)$，之后按 $1/r$ 下降并趋于零，表面处连续。""",
    (5, 29): r"""按图将正板置于 $x=-a$、负板置于 $x=+a$。单个无限大带电板每侧的场强大小为 $\sigma/(2\varepsilon_0)$。两板的场在外侧相消，在内侧同向叠加，所以板间 $E_x=\sigma/\varepsilon_0$、板外 $E_x=0$。

由 $V(x)-V(0)=-\int_0^x E_x\,\mathrm dx'$，在板间得到 $V=-\sigma x/\varepsilon_0$。板外电势保持各自板面处的值，即左侧 $V=+\sigma a/\varepsilon_0$，右侧 $V=-\sigma a/\varepsilon_0$。

作图时，左侧画正的水平线，从 $x=-a$ 开始沿直线下降并通过原点，到 $x=+a$ 后转为负的水平线。两处折点的电势连续，斜率之变对应电场的跃变。""",
    (5, 31): r"""以棒轴为中心取同轴高斯圆柱。柱内所包电荷正比于 $r^2$，柱外所包电荷固定，因此径向场分量在 $r\le R$ 时为 $E_r=\rho r/(2\varepsilon_0)$，在 $r\ge R$ 时为 $E_r=\rho R^2/(2\varepsilon_0r)$。

取 $V(R)=0$。由 $V(r)=\int_r^R E_{r'}\,\mathrm dr'$，在棒内得 $V(r)=\rho(R^2-r^2)/(4\varepsilon_0)$，在棒外得 $V(r)=(\rho R^2/2\varepsilon_0)\ln(R/r)$。两式在表面的值和斜率都相等。

作图时，若 $\rho>0$，从 $r=0$ 的正最大值开始，沿开口向下的抛物线降到 $(R,0)$，再沿负的对数曲线继续下降，斜率逐渐趋于零。若 $\rho<0$，图线关于横轴翻转。""",
    (5, 38): r"""（1）取无穷远处电势能为零，电子在轨道上的电势能为 $U(r)=-ke^2/r$，其中 $k=1/(4\pi\varepsilon_0)$。克服电场力将电子拉到无穷远需要做功 $W=-U(r)=ke^2/r$。取 $r=0.53\times10^{-10}\,\mathrm m$，得 $W\simeq4.35\times10^{-18}\,\mathrm J\simeq27.2\,\mathrm{eV}$。

（2）电离前电子已经具有动能。由 $mv^2/r=ke^2/r^2$，得 $K=ke^2/(2r)$。初始总能量为 $E=K+U=-ke^2/(2r)$，刚好电离时电子在无穷远静止，总能量为零。所需最小能量为 $-E=ke^2/(2r)\simeq13.6\,\mathrm{eV}$。它等于前一问的一半，因为初始动能承担了另一半。""",
    (7, 17): r"""设内导体半径为 $R_1$，外导体占据 $R_2<r<R_3$。取内导体电流方向为正，两导体的稳恒电流分别在各自截面上均匀分布。圆周对称性给出 $B_\phi(r)=\mu_0I_{\rm enc}(r)/(2\pi r)$，方向按右手定则绕轴。

（1）$r<R_1$，包围电流为 $Ir^2/R_1^2$，故 $B_\phi=\mu_0Ir/(2\pi R_1^2)$。
（2）$R_1<r<R_2$，整个内电流都被包围，$B_\phi=\mu_0I/(2\pi r)$。
（3）$R_2<r<R_3$，需扣去包围的反向电流 $I(r^2-R_2^2)/(R_3^2-R_2^2)$，故 $B_\phi=\frac{\mu_0 I}{2\pi r}\frac{R_3^2-r^2}{R_3^2-R_2^2}$。
（4）$r>R_3$，包围的总电流为零，$B=0$。

由轴心向外画图，先线性上升至 $R_1$ 处的峰值，接着按 $1/r$ 下降，到外导体内继续降至 $R_3$ 处的零值，此后沿横轴。三个界面处曲线相接。""",
    (7, 27): r"""带电粒子的速度与磁场垂直时，磁力的大小 $|q|vB$ 等于向心力 $mv^2/r$。因此 $r=mv/(|q|B)$。两种粒子的速度和磁场相同，而且质子和电子的电荷绝对值均为 $e$，半径之比就是质量之比。

代入 $m_p\simeq1.673\times10^{-27}\,\mathrm{kg}$ 和 $m_e\simeq9.109\times10^{-31}\,\mathrm{kg}$，得 $r_p/r_e\simeq1.84\times10^3$。电荷的正负只改变两粒子的回转方向。""",
    (7, 38): r"""（1）在题设的理想模型中，所有电子磁矩同向，大小可以直接相加。按题给每原子计 27 个电子、盘内原子数取 $6.2\times10^{14}$，得 $m=(6.2\times10^{14})\times27\times(9.3\times10^{-24})\simeq1.56\times10^{-7}\,\mathrm{A\,m^2}$，方向为共同的自旋磁矩方向。

（2）圆盘半径是直径的一半，即 $r=5.0\times10^{-3}\,\mathrm m$。由电流环磁矩 $m=I\pi r^2$，得等效电流 $I=m/(\pi r^2)\simeq2.0\times10^{-3}\,\mathrm A$。其绕行方向由右手定则确定。""",
    (7, 39): r"""取内导体电流沿 $+z$，相应的右手环向记为 $\vec e_\phi$。安培环路定理给出 $H_\phi=I_{\rm free,enc}/(2\pi r)$。设内导体半径为 $R_1$，磁介质位于 $R_1<r<R_2$，回流的外导体位于 $R_2<r<R_3$，导体截面的电流密度均匀。

内导体中 $H_\phi=Ir/(2\pi R_1^2)$；磁介质中 $H_\phi=I/(2\pi r)$；外导体中 $H_\phi=\frac{I}{2\pi r}\frac{R_3^2-r^2}{R_3^2-R_2^2}$；电缆外总自由电流相消，$H_\phi=0$。磁介质内 $\vec B=\mu_0\mu_r\vec H$、$\vec M=(\mu_r-1)\vec H$，其余区域 $\vec B=\mu_0\vec H$、$\vec M=0$。

表面磁化电流密度为 $\vec K_b=\vec M\times\vec n$，$\vec n$ 是从介质指向外部的法向。内界面法向朝轴，故磁化电流沿 $+z$；外界面法向离轴，故磁化电流沿 $-z$。分别沿两界面的周长积分，得两个表面总磁化电流大小均为 $(\mu_r-1)I$，方向相反。""",
    (7, 41): r"""沿环形样品中线取安培回路。磁路长度近似为平均周长 $L=0.10\,\mathrm m$，故 $H\simeq NI/L=200\times0.10/0.10=200\,\mathrm{A/m}$。

截面内平均磁感强度为 $B=\Phi/S=(6.0\times10^{-5})/(0.50\times10^{-4})=1.2\,\mathrm T$。用 $B=\mu_0\mu_rH$ 得 $\mu_r=B/(\mu_0H)\simeq4.8\times10^3$。这是该样品在题给励磁电流下的相对磁导率。""",
    (8, 8): r"""磁通用线圈面积的法线与磁场之间的夹角计算。线圈平面起初垂直于场，所以初始磁链大小为 $NBS$；最后平面与场平行，磁链为零。磁链的改变量大小为 $NBS$。

回路总电阻为 $R+R_i$。将法拉第定律和欧姆定律在整个转动时间内积分，得到 $q=|\int I\,\mathrm dt|=|\Delta\Psi|/(R+R_i)=NBS/(R+R_i)$。据此 $B=q(R+R_i)/(NS)=(4.0\times10^{-5})(80)/(160\times4.0\times10^{-4})=0.050\,\mathrm T$。""",
    (9, 6): r"""角频率为 $\omega=2\pi/T=2\pi\,\mathrm{rad/s}$，取余弦表示。位移为 $x(t)=0.020\cos(2\pi t+3\pi/4)\,\mathrm m$。连续求两次导数得 $v(t)=-0.040\pi\sin(2\pi t+3\pi/4)\,\mathrm{m/s}$，$a(t)=-0.080\pi^2\cos(2\pi t+3\pi/4)\,\mathrm{m/s^2}$。

画三条图线时可共用时间轴和 $1.0\,\mathrm s$ 的周期。零时刻 $x<0$、$v<0$、$a>0$；在 $t=0.125\,\mathrm s$ 时 $x=-A$、$v=0$、$a$ 正向最大。再过四分之一周期振子从负侧通过平衡位置，此时 $v$ 正向最大。加速度图始终与位移图反相，满足 $a=-\omega^2x$。""",
    (10, 12): r"""（1）与正向行波 $y=A\sin(\omega t-kx)$ 比较，读出角频率 $\omega=10\pi\,\mathrm{rad/s}$、波数 $k=2\,\mathrm{rad/m}$。因此 $\lambda=2\pi/k=\pi\,\mathrm m$，$\nu=\omega/(2\pi)=5.0\,\mathrm{Hz}$，$v=\omega/k=5\pi\,\mathrm{m/s}\simeq15.7\,\mathrm{m/s}$，$T=1/\nu=0.20\,\mathrm s$。

（2）固定 $x=0$ 后得到原点处质点随时间的位移 $y(0,t)=0.05\sin(10\pi t)\,\mathrm m$。以 $t$ 为横轴作图，从原点向上出发，经 $(0.05,0.05)$、$(0.10,0)$、$(0.15,-0.05)$、$(0.20,0)$，其后每 $0.20\,\mathrm s$ 重复。横坐标用秒、纵坐标用米。""",
    (12, 33): r"""冰箱内外的稳态温差使热量通过软木壁流入。用平板近似、取传热率的大小，得 $P_{\rm in}=\kappa S\Delta T/d$。代入壁厚 $d=0.090\,\mathrm m$、面积 $5.6\,\mathrm{m^2}$ 和温差 $22.2\,\mathrm K$，得到 $P_{\rm in}=0.05\times5.6\times22.2/0.090\simeq69.1\,\mathrm W$。

热在整个计时期间都流入，制冷只在马达工作时进行。设计时为 $\Delta t$，题取工作时间为该时段的 $15\%$，维持周期平均温度就需 $P_{\rm cool}\,(0.15\Delta t)=P_{\rm in}\Delta t$。所以马达工作时的移热率约为 $4.6\times10^2\,\mathrm W$。""",
})

REVIEWED.update({
    (5, 4): r"""选 B。棒带负电，电场方向指向棒；棒尖附近的场比远处强。两端电荷受到的力不在同一直线上，形成力矩 $\vec\tau=\vec p\times\vec E$。按图示初始方向，电偶极子逆时针转动，趋向与局部电场同向。

正、负两端所处位置的场强又不相同。偶极矩趋向沿场后，靠近棒尖一端的吸引作用更强，因而还出现向棒尖的平动。图示过程同时包含旋转和平动。""",
    (7, 4): r"""选 C。在真空中，安培环路定理给出 $\oint_L\vec B\cdot\mathrm d\vec l=\mu_0 I_{\rm enc}$。两图中穿过圆面的电流分布相同，额外电流 $I_3$ 在回路外，故它对环量的贡献为零，两条回路的总环量相等。

在某一个对应点处，要把所有电流的磁场作矢量叠加。回路外的 $I_3$ 在 $P_2$ 处也产生磁场，所以两点的磁场矢量一般不同。环量相等只约束整条闭合路径上的积分。""",
    (8, 6): r"""每一匝的磁通都为 $\Phi(t)=8.0\times10^{-5}\sin(100\pi t)\,\mathrm{Wb}$，因此 $N=100$ 匝线圈的磁链是 $N\Phi(t)$。取与题给磁通正向按右手定则对应的回路方向，法拉第定律给出 $\mathcal E=-N\,\mathrm d\Phi/\mathrm dt$。

求导得 $\mathcal E(t)=-0.8\pi\cos(100\pi t)\,\mathrm V$。在 $t=0.010\,\mathrm s$ 时，$\cos\pi=-1$，所以 $\mathcal E=+0.8\pi\,\mathrm V\simeq+2.51\,\mathrm V$。此刻磁通恰为零，但其变化率并不为零。""",
    (8, 17): r"""取与轴同心的圆形回路，环向正方向与螺线管内部的 $\vec B$ 按右手定则对应。由对称性，感生电场沿圆周切向，大小在同一圆周上相等。法拉第定律为 $2\pi rE_\phi=-\mathrm d\Phi/\mathrm dt$。

（1）在管内，回路包围的带磁场面积为 $\pi r^2$，所以 $E_\phi=-(r/2)\,\mathrm dB/\mathrm dt$。在管外，该面积固定为 $\pi R^2$，所以 $E_\phi=-[R^2/(2r)]\,\mathrm dB/\mathrm dt$。电场在管壁处连续，管外随距离按 $1/r$ 衰减。
（2）取 $r=0.050\,\mathrm m$、$R=0.020\,\mathrm m$、$\mathrm dB/\mathrm dt=0.010\,\mathrm{T/s}$，得 $|E_\phi|=4.0\times10^{-5}\,\mathrm{V/m}$。方向阻碍原磁通增加；若沿观察者视线磁场指入纸面，感生电场绕向为逆时针。""",
    (8, 18): r"""圆柱截面中心记为 O，金属棒是连接圆周上 P、Q 两点的弦。将 O 分别与两端相连，构成三角形回路 OPQ。磁场关于轴对称，所以感生电场沿圆周切向，在两段半径上的线积分都为零。整个回路的感应电动势就等于棒上的感应电动势。

圆心到弦的距离为 $h=\sqrt{R^2-(l/2)^2}$，三角形面积为 $lh/2$。磁场在该面积内均匀，法拉第定律立即给出 $|\mathcal E|=\bigl|\mathrm dB/\mathrm dt\bigr|\frac l2\sqrt{R^2-(l/2)^2}$。若棒经过圆心，$l=2R$，此式给出零，与棒沿径向而感生电场沿切向一致。""",
    (8, 21): r"""忽略导线内部磁通。在两根导线之间，两根反向电流产生的磁场方向相同。距一根线轴 $x$ 的窄带同时距另一轴 $d-x$，故 $B(x)=\frac{\mu_0 I}{2\pi}\!\left(\frac1x+\frac1{d-x}\right)$。

长度为 $l$ 的导线对围成一个去、回电流回路。外部磁通为 $\Phi=l\int_a^{d-a}B(x)\,\mathrm dx=(\mu_0 Il/\pi)\ln[(d-a)/a]$，所以 $L=\Phi/I=(\mu_0 l/\pi)\ln[(d-a)/a]$。若 $d\gg a$，可近似为 $(\mu_0 l/\pi)\ln(d/a)$。""",
    (8, 22): r"""两组线圈同样绕在一个筒上，按题图忽略漏磁，二者互感大小为 $M=L$。两组串联时电流大小相同，每一组的磁链都包括自感项和另一组产生的互感项。

（1）A 与 A′ 相接时，两组电流的绕行方向相反，两组产生的磁通抵消。等效自感 $L_1=L+L-2M=0$。
（2）A′ 与 B 相接时，绕行方向相同，磁通相加。等效自感 $L_2=L+L+2M=4L$。这是理想完全耦合的结果；有漏磁时 $M<L$。""",
    (8, 23): r"""（1）选大线圈 B 通电。其中心场为 $B_c=\mu_0N_B I/(2R_B)$，小线圈 A 的面积很小，可以用此中心值计算每一匝的磁通。于是 $M=N_A S_A B_c/I=\mu_0N_A N_B S_A/(2R_B)$。代入 $N_A=50$、$N_B=100$、$S_A=4.0\times10^{-4}\,\mathrm{m^2}$、$R_B=0.20\,\mathrm m$，得 $M=6.28\times10^{-6}\,\mathrm H$。

（2）感应电动势大小为 $|\mathcal E_A|=M|\mathrm dI_B/\mathrm dt|=3.14\times10^{-4}\,\mathrm V$。B 中原电流减小，A 中的感应作用阻碍原磁通下降。从两线圈的同一侧观察，其感应电动势绕向与 B 中原电流绕向相同。""",
    (8, 26): r"""（1）长螺线管内近似为空气，截面积 $S=\pi(0.0050\,\mathrm m)^2$，电感 $L=\mu_0N^2S/l=9.87\times10^{-4}\,\mathrm H$。通电稳定后，电流为 $I_\infty=\mathcal E/R=2.0/7.76=0.258\,\mathrm A$。故储能 $W_\infty=LI_\infty^2/2=3.28\times10^{-5}\,\mathrm J$。忽略端部漏磁，能量分布在 $Sl$ 内，能量密度为 $W_\infty/(Sl)=4.17\,\mathrm{J/m^3}$。

（2）RL 电路接通后的电流为 $I(t)=I_\infty(1-e^{-Rt/L})$。磁能正比于电流平方，达到一半磁能时 $I=I_\infty/\sqrt2$。解得 $t=-(L/R)\ln(1-1/\sqrt2)=1.56\times10^{-4}\,\mathrm s$。""",
    (8, 27): r"""设导线半径为 $R$，材料磁导率为 $\mu$。电流密度均匀，半径 $r<R$ 的安培回路包围电流 $I_{\rm enc}=Ir^2/R^2$。由 $H_\phi(2\pi r)=I_{\rm enc}$，得 $H_\phi=Ir/(2\pi R^2)$ 和 $B_\phi=\mu H_\phi$。

单位体积磁能为 $u_B=BH/2=\mu I^2r^2/(8\pi^2R^4)$。按单位长度，半径 $r$ 到 $r+\mathrm dr$ 的圆环体积为 $2\pi r\,\mathrm dr$。故 $W/l=\int_0^R u_B\,2\pi r\,\mathrm dr=\mu I^2/(16\pi)$。积分上下限只覆盖导线内部。""",
    (10, 30): r"""用两个水声观测平台理解此题。把水作为参考系，两平台相向运动，声速 $u=5470\,\mathrm{km/h}$，平台甲、乙的速率为 $v_A=50.0\,\mathrm{km/h}$ 和 $v_B=70.0\,\mathrm{km/h}$，原频率 $f=1000\,\mathrm{Hz}$。

（1）甲向前运动，使发出的波长变为 $\lambda=(u-v_A)/f$。乙迎向波前，波峰经过乙的相对速率为 $u+v_B$。于是 $f_B=(u+v_B)f/(u-v_A)\simeq1022\,\mathrm{Hz}$。

（2）反射在乙的参考系中保持该频率。把乙看作以 $f_B$ 向甲发波的移动声源，再作一次频移，得到 $f_A'=(u+v_A)f_B/(u-v_B)\simeq1045\,\mathrm{Hz}$。两次接近运动都使频率上升。""",
})

REVIEWED[(10, 31)] = r"""开口端近似为空气质点位移的波腹，封闭端为位移的波节。忽略管口修正时，把满足两端条件的驻波波长换算成频率 $f=u/\lambda$ 即可。

（1）两端开口时，管长包含整数个半波长，$L=n\lambda_n/2$。所以 $f_n=nu/(2L)$，基频为 $340/(2\times0.15)\simeq1133\,\mathrm{Hz}$。基频以上的前四个模态是第 2、3、4、5 次谐波，其频率依次约为 $2267,\ 3400,\ 4533,\ 5667\,\mathrm{Hz}$。

（2）一端封闭、一端开口时，管长只能容纳奇数个四分之一波长，$L=(2n-1)\lambda_n/4$。基频为 $u/(4L)\simeq567\,\mathrm{Hz}$。基频以上的前四个模态是第 3、5、7、9 次谐波，其频率依次约为 $1700,\ 2833,\ 3967,\ 5100\,\mathrm{Hz}$。"""

REVIEWED[(7, 14)] = r"""取两线圈中心的中点为 $x=0$，轴向为 $x$ 轴。单匝半径 $R$ 的圆线圈在距其中心 $z$ 处的轴向场为 $b(z)=\mu_0 I R^2/[2(R^2+z^2)^{3/2}]$。两线圈同向通电，轴线上总场是 $B(x)=b(x-d/2)+b(x+d/2)$。

关于中点对称使 $B(x)$ 为偶函数，所以 $B'(0)=0$。要进一步抑制中点附近的场变化，可令二次项也消失。对上式求两次导数并在中点代入，有 $B''(0)=3\mu_0 I R^2(d^2-R^2)/(R^2+d^2/4)^{7/2}$。

因此在 $d=R$ 时二阶导数也为零。由于奇数阶项由对称性消失，中点附近轴向场的首个变化项是 $x^4$ 项。画轴向磁场曲线时，中点附近是一段很平的曲线，这就是亥姆霍兹线圈局部场均匀的原因。若每个线圈为 $N$ 匝，以上磁场整体乘 $N$，最佳间距不变。"""

OPERATORS = {
    "、":r"\text{、}", "，":",", "（":"(", "）":")", "＋":"+", "・":r"\cdot ", "’":"'", "△":r"\triangle ",
    "⋅":"\\cdot ", "·":"\\cdot ", "×":"\\times ", "±":"\\pm ", "−":"-", "＝":"=",
    "→":"\\to ", "≈":"\\approx ", "≠":"\\ne ", "∞":"\\infty ", "∫":"\\int ", "∬":"\\iint ",
    "∮":"\\oint ", "∑":"\\sum ", "∏":"\\prod ", "∝":"\\propto ", "≤":"\\le ", "≥":"\\ge ",
    "⩽":"\\le ", "⩾":"\\ge ", "⊥":"\\perp ", "∥":"\\parallel ", "∂":"\\partial ",
    "∇":"\\nabla ", "⋯":"\\cdots ", "…":"\\ldots ", "′":"\\prime ", "″":"\\prime\\prime ",
    "°":"^{\\circ}", "℃":"{}^{\\circ}\\mathrm{C}", "∘":"\\circ ", "ℏ":"\\hbar ", "∆":"\\Delta ", "∼":"\\sim ",
    "∵":"\\because ", "∴":"\\therefore ", "%":"\\%", "#":"\\#", "&":"\\&", "_":"\\_",
    "{":"\\{", "}":"\\}", "$":"\\$", "\\":"\\backslash ", "^":"\\hat{}",
    " ":"\\,", " ":"\\,", "⁡":"", "\u200b":"", "\ufeff":"",
}
for letter, macro in zip("αβγδεζηθικλμνξπρστυφχψωΓΔΘΛΞΠΣΥΦΨΩϕϵϑϱ", "alpha beta gamma delta epsilon zeta eta theta iota kappa lambda mu nu xi pi rho sigma tau upsilon phi chi psi omega Gamma Delta Theta Lambda Xi Pi Sigma Upsilon Phi Psi Omega varphi varepsilon vartheta varrho".split()):
    OPERATORS[letter] = "\\" + macro + " "

SUB = "₀₁₂₃₄₅₆₇₈₉₊₋"
SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻"
def math_chars(text):
    parts = []
    for token in re.findall(r"[" + SUB + r"]+|[" + SUP + r"]+|[\u3400-\u9fff]+|.", text):
        if token[0] in SUB + SUP:
            parts.append(("_" if token[0] in SUB else "^") + "{" + unicodedata.normalize("NFKC",token).replace("−","-") + "}")
        elif re.match(CJK,token):
            parts.append(r"\text{" + token + "}")
        else:
            # Canonicalize styled mathematical letters in Office equations.
            char = unicodedata.normalize("NFKC",token) if ord(token)>=0x1d400 else token
            parts.append(OPERATORS.get(char,char))
    return re.sub(r"(?<![A-Za-z\\])(arctan|arccos|arcsin|sin|cos|tan|cot|ln|log|lim|exp)(?![a-z])",r"\\\1 ", "".join(parts))

def math_latex(el):
    kind = name(el)
    def component(key):
        child = el.find("m:"+key, NS)
        return math_latex(child) if child is not None else ""
    def prop(path,default=""):
        child=el.find(path,NS)
        return child.get(q("m","val"),default) if child is not None else default
    def scripts():
        return "".join(symbol+"{"+value+"}" for key,symbol in (("sub","_"),("sup","^")) if (value:=component(key)))
    if kind=="t":
        return math_chars(el.text or "")
    if kind=="f":
        return r"\frac{"+component("num")+"}{"+component("den")+"}"
    if kind in ("sSub","sSup","sSubSup","sPre"):
        base="{"+component("e")+"}"
        return ("{}"+scripts()+base) if kind=="sPre" else base+scripts()
    if kind=="rad":
        degree=component("deg")
        return r"\sqrt"+("["+degree+"]" if degree else "")+"{"+component("e")+"}"
    if kind=="nary":
        return OPERATORS.get(prop("m:naryPr/m:chr","∫"),r"\int ")+scripts()+" "+component("e")
    if kind=="d":
        delimiters={"":"", "{":r"\{", "}":r"\}", "‖":r"\Vert ", "〈":r"\langle ", "〉":r"\rangle "}
        left=prop("m:dPr/m:begChr","(");right=prop("m:dPr/m:endChr",")")
        return r"\left"+(delimiters.get(left,left) or ".")+" "+", ".join(math_latex(n) for n in el.findall("m:e",NS))+r"\right"+(delimiters.get(right,right) or ".")+" "
    if kind=="bar" or kind=="acc":
        mark=prop("m:accPr/m:chr","\u0302")
        command=({"bot":r"\underline"}.get(prop("m:barPr/m:pos"),r"\overline") if kind=="bar" else
                 {"⃗":r"\vec","→":r"\vec","̇":r"\dot","̈":r"\ddot","̄":r"\bar","̃":r"\tilde"}.get(mark,r"\hat"))
        return command+"{"+component("e")+"}"
    if kind in ("limLow","limUpp"):
        return "{"+component("e")+"}"+("_" if kind=="limLow" else "^")+"{"+component("lim")+"}"
    if kind=="m":
        return r"\begin{matrix}"+r" \\ ".join(" & ".join(math_latex(e) for e in row.findall("m:e",NS)) for row in el.findall("m:mr",NS))+r"\end{matrix}"
    if kind=="eqArr":
        rows = (math_latex(e).replace(r"\&", "&") for e in el.findall("m:e", NS))
        return r"\begin{aligned}" + r" \\ ".join(rows) + r"\end{aligned}"
    result="".join(math_latex(c) for c in bank.children(el))
    if kind=="r":
        # With Office math, a bold italic Latin symbol often denotes a vector.
        if prop("m:rPr/m:sty") in ("b","bi") and re.fullmatch(r"[A-Za-z]",result):
            return r"\boldsymbol{"+result+"}"
    return result

def rich(el):
    kind=name(el)
    if kind=="oMath":
        formula=math_latex(el).strip()
        return "$"+formula+"$" if formula else ""
    if kind in bank.FIGURES or kind in ("txbxContent","object","del","instrText"):
        return ""
    if el.tag==q("w","r"):
        return bank.flatten(el)
    if kind=="tbl":
        return "\n".join(" ｜ ".join(rich(c).strip() for c in row.findall("w:tc",NS)) for row in el.findall("w:tr",NS))
    return "".join(rich(c) for c in bank.children(el))

def heading_prefix(element):
    # Word places figure labels inside drawing runs. They are not question headings.
    def tokens(node):
        kind = name(node)
        if kind in bank.FIGURES or kind in {"txbxContent", "object", "del", "instrText"}:
            return
        if kind == "t":
            yield node.text or ""
        elif kind in {"tab", "br", "cr", "noBreakHyphen"}:
            yield {"tab": " ", "br": "\n", "cr": "\n", "noBreakHyphen": "-"}[kind]
        else:
            for child in bank.children(node):
                yield from tokens(child)
    prefix = ""
    for token in tokens(element):
        prefix += token[:95-len(prefix)]
        if len(prefix) == 95:
            break
    return prefix


def paragraphs_by_question(archive, chapter):
    body = ET.fromstring(archive.read("word/document.xml")).find("w:body",NS)
    heading = bank.heading_pattern(chapter)
    number=None
    group=[]
    for element in bank.paragraphs(body):
        # Only the start of the paragraph can be a new numbered question.
        prefix = heading_prefix(element)
        match=heading.match(prefix)
        if match and not bank.CAPTION.fullmatch(prefix) and not prefix[match.end():].lstrip().startswith(("节","所示","中,")) and not (prefix.lstrip().startswith("题") and prefix[match.end():].lstrip().startswith("图")):
            if number is not None: yield number,group
            number=int(match[1]);group=[]
        if number is not None and (chapter,number) not in REVIEWED:
            group.append(element)
    if number is not None:yield number,group

def solution(group,chapter,number):
    lines=[]
    started=False
    forced=bank.FORCED_BOUNDARIES.get((chapter,number))
    for idx, el in enumerate(group):
        raw=bank.normalize(bank.flatten(el))
        if not started:
            marker=bank.SOLUTION_INLINE.search(raw)
            if idx and ((forced and raw.startswith(forced)) or bank.SOLUTION_START.match(raw)):
                started=True
                line=rich(el)
            elif marker:
                line=rich(el)
                start=bank.SOLUTION_INLINE.search(line)
                if not start:raise ValueError((chapter,number,"inline solution"))
                line=line[start.start():]
                started=True
            else:
                continue
        else:
            line=rich(el)
        if raw and not bank.CAPTION.fullmatch(raw):
            line=bank.normalize(line)
            if chapter == 8:
                for original, replacement in bank.CHAPTER_EIGHT_OCR.items():
                    line = line.replace(original, replacement)
            if line and not re.fullmatch(r"[\(（][a-d][\)）]", line, re.I):
                lines.append(line)
    if not started or not lines:raise ValueError((chapter,number,"no worked solution"))
    return "\n".join(lines)

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source-dir",type=Path,default=APP.parent/"习题")
    parser.add_argument("--output",type=Path,default=bank.IMPORT_DIR/"exercise-solutions.json")
    args=parser.parse_args()
    if args.output.resolve().parent == (APP/"server").resolve():
        parser.error("原件解析需逐题核对，请使用默认暂存目录或另选 --output。")
    known=json.loads((APP/"server/exercise-bank.json").read_text())
    answers={}
    for document in json.loads((APP/"server/exercises.json").read_text())["documents"]:
        chapter=int(document["chapter"][2:])
        with ZipFile(args.source_dir/document["file"]) as archive:
            for number,group in paragraphs_by_question(archive,chapter):
                key=f"ch{chapter:02d}-{number}"
                if key in answers: raise ValueError("duplicate "+key)
                answer = REVIEWED.get((chapter, number)) or solution(group, chapter, number)
                alternative = bank.COURSE_ALTERNATIVES.get((chapter, number))
                if alternative:
                    answer = "同知识点替代例题\n\n" + alternative + "\n\n" + answer
                answers[key] = answer
    if set(answers)!={q["id"] for q in known}: raise ValueError("Source and question IDs differ: "+str(set(answers)^{q["id"] for q in known}))
    args.output.parent.mkdir(parents=True,exist_ok=True)
    args.output.write_text(json.dumps(answers,ensure_ascii=False,indent=2)+"\n",encoding="utf8")
    print(f"{len(answers)} worked solutions staged for review at {args.output}")

REVIEWED.update({
    (1, 12): r"""螺丝松脱时和升降机有相同的向上速度，因此它相对轿厢的初速度为零。轿厢向上加速，螺丝受重力向下加速，所以二者接近的相对加速度大小是 $g+a=11.02\,\mathrm{m/s^2}$。落到底面时相对下降了 $h=2.74\,\mathrm m$，由 $h=(g+a)t^2/2$ 得 $t=0.705\,\mathrm s$。

换到固定柱所在的地面系，以松脱点为原点、向上为正。螺丝的初速度是 $v_0=2.44\,\mathrm{m/s}$，触底时 $\Delta y=v_0t-gt^2/2=-0.716\,\mathrm m$。因此触底点比松脱点低约 $0.716\,\mathrm m$。螺丝在松脱后还会先上升约 $v_0^2/(2g)=0.304\,\mathrm m$；若从轨迹最高点开始量实际下落的一段，则约为 $1.02\,\mathrm m$。""",
    (1, 20): r"""以踢球点为原点，忽略空气阻力。水平坐标满足 $x=v_0t\cos\theta$，高度满足 $y=v_0t\sin\theta-gt^2/2$。消去时间，在门线 $x=25.0\,\mathrm m$ 处令 $u=\tan\theta$，得到 $y=25u-7.65625(1+u^2)$，其中高度用米，$g=9.8\,\mathrm{m/s^2}$。

球到门线时需同时满足 $y\ge0$ 和 $y\le3.44$。分别令 $y=0$ 和 $y=3.44$ 解二次方程，前者给出两个落地点恰在门线的边界角 $18.89^\circ$、$71.11^\circ$，后者给出两个恰到横梁高度的边界角 $27.92^\circ$、$69.92^\circ$。

因 $y(u)$ 是开口向下的抛物线，过高的中间区间要剔除。理想质点模型下的允许范围为 $18.89^\circ\le\theta\le27.92^\circ$ 或 $69.92^\circ\le\theta\le71.11^\circ$。若要求严格从横梁下方通过，两个横梁临界角不取等号。""",
    (6, 1): r"""选 A，电势升高。以无穷远为零势，先前没有外场，孤立中性导体 B 的电势为零。正电体 A 靠近后，B 近端的电子增多、远端的电子减少；两端仍属于同一个等势导体。

可以用接地作比较。同样位置的 B 若接地并维持零电势，A 会吸引额外电子从地流到 B，此时 B 的净电荷为负。题设的 B 始终孤立且总电荷为零，比这个接地状态少了电子，所以电势高于零。净电荷为零并不能保证有外电荷时电势也为零。""",
    (7, 3): r"""选 B。对稳恒电流在真空中的磁场，安培环路定理给出 $\oint_C\mathbf B\cdot d\boldsymbol\ell=\mu_0\sum I_{\rm enc}$。若沿回路场处处为零，则左边必为零，右边给出穿过回路所围曲面的电流代数和为零。

A 把代数和为零当成没有电流，一个来回穿过的电流就能贡献相反符号。C 把积分为零当成每点为零，例如在长直载流导线旁取一个没有围住导线的小圆，环流为零而局部仍有磁场。D 也不能由积分推出；非零积分只要求整体切向贡献不抵消，允许有个别点的场为零。""",
    (7, 5): r"""取导线电流沿 $+z$。安培环路定理给出介质一侧 $H_\varphi=I/(2\pi R)$，线性抗磁介质的磁化强度为 $M_\varphi=(\mu_r-1)H_\varphi<0$。以介质作为研究区域，它在内表面的外法线指向轴线，即 $\hat{\mathbf n}=-\hat{\mathbf r}$。

磁化面电流为 $\mathbf K_m=\mathbf M\times\hat{\mathbf n}$。由于 $\hat{\boldsymbol\varphi}\times(-\hat{\mathbf r})=\hat{\mathbf z}$，可得沿原电流正向的有符号分量 $K_{m,z}=(\mu_r-1)I/(2\pi R)$，对应 B。负号表示磁化电流实际反向；若单问其大小，则写成非负值 $(1-\mu_r)I/(2\pi R)$，单位 $\mathrm{A/m}$。""",
    (9, 1): r"""选 B。取逆时针转动、位移为旋转矢量在 $x$ 轴上的投影，$x=A\cos(\omega t+\phi)$。在 $t=0$ 时 $x=-A/2$ 给出 $\cos\phi=-1/2$，因此不能只看初始投影就选图。

再使用运动方向。初速度 $v=-A\omega\sin\phi>0$，所以旋转矢量须同时满足余弦为负、正弦也为负，即位于第三象限，$\phi=4\pi/3$（或 $-2\pi/3$）。图 B 的矢端逆时针移动时，其水平投影正在向右。""",
    (11, 8): r"""选 B。第一界面是空气到玻璃，$\tan i_B=n_{\rm g}/n_{\rm air}$。此时反射和折射光线垂直，所以玻璃内的折射角 $r=90^\circ-i_B$。由于两表面平行，光到第二界面的入射角也等于 $r$。

现在光从玻璃入射到空气，$\tan r=\cot i_B=n_{\rm air}/n_{\rm g}$，恰好仍满足反向界面的布儒斯特条件。因此平行入射面的电场分量不被反射，只留下垂直入射面的分量，反射光为线偏振光。""",
    (11, 44): r"""按实物距取正的薄透镜约定，焦距 $f=35\,\mathrm{cm}$，物距 $s=50\,\mathrm{cm}$。物在一倍和两倍焦距之间，应该在另一侧形成位于两倍焦距以外的实像。

作图时可先在金属丝所在的物平面选一个很靠近主轴的辅助物点。从该点画平行主轴的光线，折射后通过像方焦点，再画一条过光心的光线直行；两线的交点给出像平面，再把辅助点移回轴上。用 $1/s'=1/f-1/s$ 得 $s'=50\times35/(50-35)\,\mathrm{cm}\simeq117\,\mathrm{cm}$，位于透镜另一侧，与图上的范围一致。""",
    (11, 47): r"""按显微镜正常调节、眼睛放松观察的约定，中间实像位于目镜物方焦面。两镜相距 $200\,\mathrm{mm}$，目镜焦距 $5\,\mathrm{mm}$，所以物镜像距 $s'_o=200-5=195\,\mathrm{mm}$。用 $1/f_o=1/s_o+1/s'_o$ 解得 $s_o=7\times195/(195-7)=7.26\,\mathrm{mm}$，物体在物镜前方，略在物方焦点之外。

物镜的横向放大率为 $\beta_o=-s'_o/s_o=-188/7\simeq-26.9$，负号表示中间像倒立。取明视距离 $D=250\,\mathrm{mm}$，目镜对该中间像的视角放大倍数是 $D/f_e=50$。整机视角放大率 $M=\beta_oD/f_e\simeq-1.34\times10^3$，即相对于原物方向倒转、视角放大约 1340 倍。""",
    (6, 26): r"""（1）细胞壁很薄，把两侧看成平行带电面，中间充满均匀电介质。忽略边缘效应，取题给面密度的绝对值 $\sigma=5.2\times10^{-8}\,\mathrm{C/m^2}$ 为自由电荷面密度。由高斯定理，壁内电位移大小 $D=\sigma$。

因此电场从带正电的内表面指向带负电的外表面，大小为
$E=\dfrac{D}{\varepsilon_0\varepsilon_r}=\dfrac{5.2\times10^{-8}}{8.85\times10^{-12}\times6.0}\,\mathrm{V/m}\simeq9.8\times10^2\,\mathrm{V/m}$。

（2）沿电场方向电势降低。取内表面电势减去外表面电势，得到
$V_{\text{内}}-V_{\text{外}}=Ed\simeq9.8\times10^2\times5.2\times10^{-9}\,\mathrm V\simeq5.1\times10^{-6}\,\mathrm V$，即约 $5.1\,\mu\mathrm V$。

勘误说明　原配套解答的数量级与题干给出的电荷面密度不符。这里按题干的 $10^{-8}$ 计算。""",
    (13, 16): r"""取气体吸热为正，气体对外做功为正，第一定律写成 $\Delta E=Q-W$。沿 $ACBDA$ 回到原状态，内能增量为零，因此整个循环的净吸热量等于气体对外做的净功。

先看曲线 $ACB$。图中 $p_AV_A=p_BV_B=400\,\mathrm J$，由 $pV=nRT$ 得 $T_A=T_B$。一定量理想气体的内能只取决于温度，故 $\Delta E_{ACB}=0$，从而 $W_{ACB}=Q_{ACB}=700\,\mathrm J$。只用到了端点温度相等，无须假设全程等温。

$BD$ 等体，$W_{BD}=0$。$DA$ 等压压缩，体积减小，所以 $W_{DA}=p_A(V_A-V_D)=4\times10^5(1-4)\times10^{-3}\,\mathrm J=-1200\,\mathrm J$。

合计 $Q_{\text{净}}=W_{\text{净}}=(700+0-1200)\,\mathrm J=-500\,\mathrm J$，即气体向外界净放热 $500\,\mathrm J$。图上循环沿逆时针方向，压缩时的压强较高，也能判断气体对外做的净功为负。""",
    (13, 22): r"""把氢气近似为刚性双原子理想气体，$C_{V,m}=5R/2$，$C_{p,m}=7R/2$，$\gamma=1.4$。以下取气体对外做功为正，热力学第一定律写为 $Q=\Delta U+W$。

（1）等压时，末体积加倍使温度从 300 K 升到 600 K。气体做功 $W=p(V_2-V_1)=nRT_1\simeq2.49\,\mathrm{kJ}$，吸热 $Q=nC_{p,m}(600-300)\simeq8.73\,\mathrm{kJ}$。

（2）等温时内能不变。沿准静态过程积分压强，$W=nRT_1\ln(V_2/V_1)=R(300)\ln2\simeq1.73\,\mathrm{kJ}$，所以 $Q=W$。

（3）可逆绝热时 $Q=0$，而 $T_2=T_1(V_1/V_2)^{\gamma-1}=300(1/2)^{0.4}\simeq227.4\,\mathrm K$。气体消耗内能对外做功，$W=nC_{V,m}(T_1-T_2)\simeq1.51\,\mathrm{kJ}$。三条路径末体积相同，做功量的差异来自膨胀中不同的压强。""",
})

if __name__=="__main__":
    main()
