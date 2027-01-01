"""Worked figures whose original diagrams describe other numerical cases."""
import math
import xml.etree.ElementTree as ET

INK, BLUE, TEAL, RED = '#21446b', '#235cb7', '#067b74', '#bd502b'


class Figure:
    def __init__(self, title):
        self.root = ET.Element("svg", {
            "xmlns": "http://www.w3.org/2000/svg", "viewBox": "0 0 680 520",
            "font-family": "system-ui,PingFang SC,sans-serif",
            "text-anchor": "middle", "font-size": "25", "fill": INK,
        })
        self.label(340, 47, title, INK, 30)

    def label(self, x, y, text, color=INK, size=25):
        node = ET.SubElement(self.root, 'text', x=str(x), y=str(y), fill=color)
        node.set('font-size', str(size))
        node.text = text

    def box(self, x, y, w, h, color):
        ET.SubElement(self.root, 'rect', x=str(x), y=str(y), width=str(w), height=str(h),
                      rx="4", fill=color)

    def dot(self, x, y, color=TEAL):
        ET.SubElement(self.root, "circle", cx=str(x), cy=str(y), r='7', fill=color)

    def line(self, coords, color=INK, weight=3, dotted=False):
        points = ' '.join(f'{x:.2f},{y:.2f}' for x, y in coords)
        node = ET.SubElement(self.root, 'polyline', points=points, stroke=color, fill='none')
        node.set('stroke-width', str(weight))
        if dotted:
            node.set('stroke-dasharray', '8 7')


def spacing(step):
    """Plot the cube-root estimates on the same ruler, not molecular diameters."""
    sizes = [(1/2.7e25)**(1/3)*1e9, (18e-6/6.02214076e23)**(1/3)*1e9]
    g = Figure("把平均每个分子占的空间看作立方体")
    g.label(340, 94, "用等间距点表示格心，圆点大小不表示分子直径", INK, 22)
    for i, (name, d) in enumerate(zip(("稀薄气体", "液态水"), sizes)):
        top = 149 + i*154
        g.label(97, top+11, name, BLUE if not i else TEAL)
        g.line([(200, top), (610, top)], "#abc4dc", 2)
        for j in range(1+int(4/d)):
            g.dot(200+j*d*100, top, BLUE if not i else TEAL)
        g.line([(200, top+31), (600, top+31)], INK, 2)
        for nm in range(5):
            x = 200+nm*100
            g.line([(x, top+25), (x, top+39)], INK, 2)
            g.label(x, top+67, str(nm) if nm<4 else '4 nm', INK, 22)
        if step>=2+i:
            g.label(97, top+61, f"{d:.2g} nm", BLUE if not i else TEAL)
    if step>=4:
        g.label(340, 473, "间距相差约 11 倍，数密度相差约 1 200 倍", TEAL, 25)
    elif step:
        g.label(340, 462, "每格体积 1/n，格边长等于体积的立方根", INK, 25)
    else:
        g.label(340, 462, "同一把尺子上，哪一行的格心更密？", INK, 25)
    return g.root


def crossings(step):
    """Show exactly the count indicated on each side of the interface."""
    balanced = step>=3
    left = 50 if balanced else 80
    g = Figure("等浓度时仍有穿越" if balanced else "相同体积，两侧各有多少粒子？")
    g.box(32, 84, 616, 267, "#eff6fb")
    # Break the interface behind both labels, so the vertical dashes do
    # not look like a stroke between the number and the unit.
    for top,bottom in ([(72,122),(169,232),(279,363)] if step else [(72,363)]):
        g.line([(340,top),(340,bottom)], INK, 3, True)
    for i,n in enumerate((left,100-left)):
        x = 63 + i*388
        color = BLUE if i==0 else TEAL
        for j in range(n):
            # Each population occupies the same available area.
            cols = 8 if n==80 else (5 if n==50 else 4)
            g.dot(x+164*(j%cols)/(cols-1), 111+213*(j//cols)/(n//cols-1), color)
        g.label(x+82, 391, f"起初 {n} 粒", color, 25)
        if step:
            a,b,y = (252,428,182) if not i else (428,252,292)
            dx = (a-b)/10
            g.line([(a,y),(b,y)], color, 5)
            g.line([(b+dx,y-11),(b,y),(b+dx,y+11)], color, 5)
            g.label(340, y-27, f"平均 {n//10} 粒", color, 23)
    if step==2:
        g.label(340, 465, "平均向右净移 6 粒，左侧剩 74 粒，右侧有 26 粒", INK, 24)
    elif balanced:
        g.label(340, 465, "双向平均数相同，单次穿越的粒子数可以不同", INK, 25)
    else:
        g.label(340, 465, "短时间内，每个粒子的穿越概率都是 0.1", INK, 25)
    return g.root


def time_blocks(step):
    g = Figure("每行十次读数，共记录一百秒")
    for j in range(10):
        y = 79 + 33*j
        g.label(87, y+21, f'{10*j+1}–{10*j+10} s', INK, 20)
        for k in range(10):
            g.box(156+40*k, y, 33, 25, ('#8ab5f7' if j%2 else '#75c9bd') if step else '#d7e4ef')
        if step:
            g.label(601, y+21, f'Y{j+1}', TEAL if j%2==0 else BLUE, 22)
    g.label(341, 459, "若各行独立，独立样本数是 10" if step >= 2 else "同一行内的读数能算十份独立信息吗？")
    return g.root


def speed_window(step):
    g = Figure("一千个分子，检测窗内有两百个")
    for i in range(20):
        for j in range(50):
            g.box(41+12*j, 88+10*i, 9, 7, BLUE if j < 10 else '#d3dfed')
    g.label(340, 335, "蓝色部分的速率之和为 90 000 m/s", BLUE, 27)
    if step >= 1:
        g.label(340, 399, "分摊到全体　90 000 ÷ 1 000 = 90 m/s")
    if step >= 2:
        g.label(340, 464, "只对入选者平均　90 000 ÷ 200 = 450 m/s", TEAL)
    return g.root


def layers(step, short):
    """Use identical cm and temperature scales for the two worked samples."""
    length = 4 if short else 6
    k2 = .5 if short else 1
    r1, r2 = .02 / .1, (length - 2)*.01 / (k2*.1)
    power = (80 - 20)/(r1+r2)
    interface = 80 - power*r1
    g = Figure("等厚的两层板" if short else "热导率相同的两层板")
    x = lambda cm: 92 + 86*cm
    y = lambda t: 364 - 3.4*(t-20)
    g.box(x(0), 68, 172, 44, "#ffe9d8")
    g.box(x(2), 68, x(length)-x(2), 44, "#ddecff")
    g.label(x(1), 99, "2 cm", RED, 24)
    g.label(x((length+2)/2), 99, f"{length-2} cm", BLUE, 24)
    g.label(298, 144, "界面", TEAL, 22)
    g.label(46, 135, "T / ℃", INK, 22)
    g.line([(x(0),133),(x(0),y(20)),(x(6),y(20))])
    for t in (20,40,60,80):
        if t>20:
            g.line([(x(0),y(t)),(x(length),y(t))], "#ccdaea", 2, True)
        g.label(58, y(t)+8, str(t), INK, 23)
    g.line([(x(2),114),(x(2),y(20))], TEAL, 2, True)
    g.line([(x(length),127),(x(length),y(20))], BLUE, 2, True)
    for cm in range(7):
        g.line([(x(cm),364),(x(cm),372)], INK, 2)
        g.label(x(cm), 397, str(cm), INK, 22)
    g.label(548, 432, "距热端 / cm", INK, 22)
    if step>=3:
        g.line([(x(0),y(80)),(x(2),y(interface))], RED, 6)
        g.line([(x(2),y(interface)),(x(length),y(20))], BLUE, 6)
        g.dot(x(2),y(interface))
        g.label(318,y(interface)-15,f"{interface:.0f} ℃",TEAL,25)
    if step>=1:
        g.label(235, 432, f"热阻　{r1:.2f} 和 {r2:.2f} K/W", INK, 23)
    g.dot(x(0),y(80), RED)
    g.dot(x(length),y(20), BLUE)
    if step>=4:
        g.label(340,484,"热流率相同，冷侧每厘米降温是热侧的两倍" if short
                else "每厘米降温 10 ℃，界面处斜率不变",TEAL,25)
    elif step==3:
        g.label(340,484,"沿热流方向，热侧降 20 ℃，冷侧降 40 ℃",TEAL,25)
    elif step==2 and not short:
        g.label(340,484,f"热流率 {power:.0f} W，界面在哪个温度？",TEAL,25)
    else:
        g.label(340,484,f"热导率　1 和 {k2} W/(m·K)　　面积 0.10 m²",INK,23)
    return g.root


def insulation(step):
    # T(r) - T(r₂) = (T₁-T₂) ln(r₂/r) / ln(r₂/r₁) at steady radial power.
    g = Figure("同轴测温　两支温度计相差 20 K")
    x = lambda r: 112 + 446*(r-1)
    y = lambda dt: 372-12*dt
    g.label(165, 92, "(T(r) − T₂) / K", INK, 23)
    g.line([(98,107),(98,372),(619,372)])
    for dt in [0,10,20]:
        g.label(65, y(dt)+8, str(dt), INK, 22)
        if dt:
            g.line([(98,y(dt)),(558,y(dt))], '#cbd9e7', 2, True)
    for r in (1,1.5,2):
        g.label(x(r), 405, str(r), INK, 22)
    g.label(623,404,'r / cm',INK,22)
    if step >= 2:
        g.line([(x(1+i/120), y(20*math.log2(2/(1+i/120)))) for i in range(121)], BLUE, 5)
    g.dot(x(1), y(20), RED)
    g.dot(x(2), y(0))
    g.label(378, 175, "H = 0.5 m")
    if step >= 1:
        g.label(426, 224, "12 W − 2 W = 10 W", TEAL)
    if step >= 3:
        g.label(340, 480, "κ = 10 ln 2 / (2π × 0.5 × 20) ≈ 0.110 W/(m·K)", BLUE, 24)
    return g.root


def survival(step):
    g = Figure("先飞过 2λ，再从这里计程")
    x = lambda u: 90 + 106*u
    y = lambda p: 402 - 270*p
    g.line([(90,93),(90,402),(641,402)])
    g.label(110, 82, "存活概率", INK, 22)
    for u in range(6):
        g.label(x(u), 438, str(u))
    g.label(607,481,"路程 / λ",INK,23)
    for level in (0,.5,1):
        g.label(57,y(level)+8,str(level),INK,22)
    g.line([(x(j/60),y(math.exp(-j/60))) for j in range(301)],BLUE,5)
    g.line([(x(2),y(1)),(x(2),y(0))], TEAL, 2, True)
    g.dot(x(2),y(math.exp(-2)),BLUE)
    g.label(194, 212,"从起点算", BLUE, 23)
    if step >= 1:
        g.dot(x(2),y(1),TEAL)
        g.label(463,119,"条件概率从 1 计",TEAL,23)
    if step >= 2:
        g.line([(x(2+j/60),y(math.exp(-j/60))) for j in range(181)],TEAL,5)
        g.dot(x(3),y(math.exp(-1)),TEAL)
        g.label(523,274,"再飞 λ 后",TEAL,23)
        g.label(523,309,"1/e ≈ 0.368",TEAL,23)
    return g.root


def arrow(g, a, b, color, role, width=5):
    """Tip is at b. Store the signed shaft independently of its arrowhead."""
    x, y = b
    angle = math.atan2(y-a[1], x-a[0])
    end = (x-1.6*width*math.cos(angle), y-1.6*width*math.sin(angle))
    g.line([a, end], color, width)
    g.root[-1].set("data-vector", role)
    ends = [(x-3.6*width*math.cos(angle+t), y-3.6*width*math.sin(angle+t))
            for t in (-.50, .50)]
    points = ' '.join(f'{u:.2f},{v:.2f}' for u, v in [b, *ends])
    ET.SubElement(g.root, 'polygon', points=points, fill=color)


def magnet(g, cx, y):
    g.box(cx-33, y, 66, 51, BLUE)
    g.box(cx-33, y+49, 66, 51, '#b8383a')
    g.label(cx, y+35, 'S', 'white', 27)
    g.label(cx, y+85, 'N', 'white', 27)


def lenz_pair(step):
    """The field arrow is on the loop axis. The foreground arc carries I."""
    g = Figure('取向下为正法向，从上方看电流')
    g.line([(340,75),(340,435)], '#cad9e9', 2)
    grey = '#516682'
    for i, cx in enumerate((170,510)):
        g.label(cx, 99, 'N 极远离' if i else 'N 极靠近', BLUE, 28)
        magnet(g, cx, 124)
        sign = 1 if not i else -1
        arrow(g, (cx-86,174-38*sign), (cx-86,174+38*sign), BLUE, 'v')
        g.label(cx-113,182,'v',BLUE,27)
        ET.SubElement(g.root, 'ellipse', cx=str(cx), cy='303', rx='120', ry='38',
                      fill='none', stroke='#af7c46', **{'stroke-width':'7'})
        arrow(g, (cx+58,235), (cx+58,309), grey, 'external')
        g.label(cx+100,255,'原场',grey,22)
        if step >= i+1:
            arrow(g, (cx,274+34*sign), (cx,274-34*sign), RED, 'induced')
            g.label(cx-62,255,'感应场',RED,22)
            # From above, a counterclockwise current runs to the right on
            # the arc nearest us. It reverses only on the receding side.
            def front(u):
                return cx+sign*u, 303+38*math.sqrt(1-(u/120)**2)
            g.line([front(u) for u in range(-80,46)],TEAL,7)
            arrow(g, front(45), front(77), TEAL, 'current', 6)
            g.label(cx,392,'顺时针' if i else '逆时针',TEAL,29)
            g.label(cx,432,'线圈上面相当于 '+('S' if i else 'N')+' 极',INK,24)
        else:
            g.label(cx,410,'感应场朝哪边？',grey,25)
    message = ['先比较向下的磁通量怎样变化', '换到右图，原磁场反向了吗？',
               '左图排斥，右图吸引。两者阻碍什么？', '阻碍的是穿过线圈的磁通量的变化']
    g.label(340,497,message[step],INK,25)
    return g.root


def copper_rings(step):
    """Two open bores in the same conducting wall, forces on the magnet."""
    g = Figure('磁铁下落，分别看上、下两个铜环')
    copper, rim = '#d5a66d','#87542f'
    g.box(67,132,122,257,copper)
    ET.SubElement(g.root,'ellipse',cx='128',cy='389',rx='61',ry='17',fill=copper)
    ET.SubElement(g.root,'ellipse',cx='128',cy='132',rx='61',ry='17',fill=rim)
    ET.SubElement(g.root,'ellipse',cx='128',cy='132',rx='46',ry='10',fill='#f6fbff')
    g.label(128,455,'整根铜管',INK,24)
    for i, y in enumerate((137,389)):
        g.line([(203,y),(304,y)], '#9baec2', 2, True)
        for r, h, fill in [(119,25,rim),(114,21,copper),(94,13,'white')]:
            ET.SubElement(g.root,'ellipse',cx='438',cy=str(y),rx=str(r),ry=str(h),fill=fill)
        name = '下环' if i else '上环'
        relation = ('排斥' if i else '吸引') if step>=2 else ('磁铁靠近' if i else '磁铁远离')
        g.label(438,455 if i else 93,name+'　'+relation,TEAL if i else RED,25)
    magnet(g,438,213)
    arrow(g,(598,213),(598,314),BLUE,'v')
    g.label(624,272,'v',BLUE,28)
    if step >= 2:
        for i,x in enumerate([359,517]):
            color=TEAL if i else RED
            arrow(g,(x,302),(x,225),color,'lower' if i else 'upper')
            g.label(x,202,'下环' if i else '上环',color,23)
    g.label(340,501,'环对磁铁的力都向上，箭头只示方向' if step>=2 else '两个环对磁铁的力会相互抵消吗？',INK,24)
    return g.root


def half_slit():
    """Parallel rays at sin θ=1/2 with a wavefront through each upper point.
    Each highlighted part of the lower ray up to this wavefront has
    geometric length (a/2) sin θ. The chosen angle is illustrative.
    """
    g = Figure('单缝分成两半，给每一点找一个伙伴')
    x, y, a = 138, 190, 208
    s, c = .5, math.sqrt(.75)
    g.box(x-10, y-58, 20, 58, INK)
    g.box(x-10, y+a, 20, 46, INK)
    g.line([(x,y),(x,y+a)], '#7d94ad', 2, True)
    g.line([(x-60,y),(x-60,y+a)], INK, 2)
    for j in range(3):
        t=y+j*a/2
        g.line([(x-72,t),(x-47,t)],INK,2)
    for j in [0,1]:
        g.label(42, y+(j+.5)*a/2+8, 'a/2', INK, 23)
    def along(y0, dist):
        return x+dist*c, y0-dist*s
    for j,color in enumerate([BLUE,TEAL]):
        base=y+j*30
        lower=base+a/2
        tip=along(lower,a*s/2)
        g.line([(x,base),tip],color,2.5,True)
        for u in (base,lower):
            g.dot(x,u,color)
            arrow(g,(x,u),along(u,235),color,'ray',3.5)
        g.line([(x,lower),tip],RED,7)
        g.root[-1].set('data-distance','path')
    g.line([(x,y+a),(375,y+a)],'#7189a1',2,True)
    g.line([(x,y+a),along(y+a,235)],'#7189a1',3)
    g.line([(x+90*math.cos(i*math.pi/120), y+a-90*math.sin(i*math.pi/120))
            for i in range(21)],INK,2)
    g.label(252,380,'θ',INK,25)
    g.label(450,110,'同色两点相距 a/2', INK,24)
    g.label(505,189,'红段表示光程差',RED,24)
    g.label(505,237,'Δ = (a/2) sin θ',INK,26)
    g.label(505,327,'若 a sin θ = λ',INK,26)
    g.label(505,374,'Δ = λ/2',RED,27)
    g.label(340,493,'每一对都相差半个波长，合振幅为零',TEAL,26)
    return g.root


REDRAW = {"1-4/2": spacing, "1-4/7": crossings,
          "2-1/15": time_blocks, "2-3/24": speed_window, "3-3/22": insulation,
          "3-3/15": lambda step: layers(step, False), "3-3/16": lambda step: layers(step, True),
          "3-5/12": survival, "sp2/12/lenz-pair.svg": lenz_pair,
          "sp2/15/tube-slices.svg": copper_rings}
