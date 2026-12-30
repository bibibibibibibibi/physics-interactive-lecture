"""Generate the replacement book figures for pages taught with 3D experiments."""
from itertools import product
import json
from math import hypot, sqrt
from pathlib import Path
import xml.etree.ElementTree as ET


ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / 'public'
WEB = ROOT.parent / 'work/lecture-upgrade/series/site/weblec'
SVG = '{http://www.w3.org/2000/svg}'
ET.register_namespace('', SVG[1:-1])
INK, BLUE, TEAL, RED, GREY = '#21446b', '#235cb7', '#067b74', '#c54e28', '#8096ab'


def label(root, original, replacement=None, **attrs):
    """Match the source caption, so a future change of artwork fails visibly."""
    node, = (n for n in root.findall(SVG + 'text') if n.text == original)
    if replacement is not None:
        node.text = replacement
    node.attrib.update(attrs)
    return node


def add_label(root, x, y, caption, color=INK, size=25):
    text = ET.SubElement(root, SVG + 'text', x=str(x), y=str(y), fill=color)
    text.set('text-anchor', 'middle')
    text.set('font-size', str(size))
    text.text = caption


def dot(root, x, y, color, r=8):
    ET.SubElement(root, SVG + 'circle', cx=str(x), cy=str(y), r=str(r), fill=color)


def wall(root):
    label(root, '平均冲量', '平均法向冲量')
    label(root, '每次冲量变小，通量变大，乘积不变', '平均法向冲量减小，通量增大，压强不变')


def fluctuations(root):
    # The ordinate is the absolute deviation. Mark both samples on that scale.
    q = .25
    dot(root, 112 + 478*q, 398 - 51*sqrt(64*q*(1-q)), BLUE)
    label(root, '独立位置', '独立粒子')
    add_label(root, 351, 333, '相对涨落 = 蓝线读数 / (64q)', BLUE)


def velocity(root):
    # Cross-section through the origin. Keep the same points in both views,
    # but select [0,h) for the component and for the magnitude respectively.
    label(root, '在同一批速度点中取样', '从零开始，取相同的宽度 h')
    label(root, '限制分量', '分量　0 ≤ uₓ < h', fill=RED)
    label(root, '限制速率', '速率　0 ≤ u < h')
    label(root, '图示为过原点的二维截面', '图示为过原点的截面，概率按三维分布计算')
    slab, = root.findall(SVG + 'rect')
    shell, = (c for c in root.findall(SVG + 'circle') if c.get('r') == '65')
    x1, x2, cy, radius = 179, 501, 237, 129
    h = radius * 84 / sqrt(2*8.314462618*300/.028)
    half = sqrt(radius**2 - h**2)
    # Clip the slab at the circular viewing window without external clip IDs.
    slab.tag = SVG + 'path'
    slab.attrib = {
        'd': (f'M{x1} {cy-radius} A{radius} {radius} 0 0 1 {x1+h} {cy-half} '
              f'V{cy+half} A{radius} {radius} 0 0 1 {x1} {cy+radius} Z'),
        'fill': '#fbe3cc', 'stroke': RED, 'stroke-width': '3',
    }
    shell.attrib.update({'r': str(h), 'fill': '#fbe3cc', 'stroke-width': '3'})
    for point in root.findall(SVG + 'circle'):
        if point.get('r') != '4.2':
            continue
        x, y = float(point.get('cx')), float(point.get('cy'))
        value = x-x1 if x < 340 else hypot(x-x2, y-cy)
        point.set('fill', RED if 0 <= value < h else BLUE)


def rotor(root):
    title = label(root, 'x = r/R　同一组读数换横坐标', 'x = r/R')
    subscript = ET.SubElement(title, SVG + 'tspan', dy='6')
    subscript.set('font-size', '21')
    subscript.text = 'c'
    ET.SubElement(title, SVG + 'tspan', dy='-6').text = '　同一组读数换横坐标'


def work(root):
    label(root, '100 kPa', y='376')


def joule(root):
    # At 2 L of added vacuum, the temperature drop is barely above the axis.
    drop = .2*(1000 - 1000/3)/(20 + 4000)
    dot(root, 590, 398 - 306*drop/7, RED, 6)
    label(root, '与水浴平衡', '接入水浴（4000 J/K）', x='392', y='317')
    add_label(root, 392, 360, f'右室 2 L 时温降 {drop:.3f} K', RED)


def processes(root):
    label(root, '同升温', '定容、定压', x='229', y='114')
    add_label(root, 229, 148, '末温 400 K')
    label(root, '同体积', '末体积 4 L', x='470', y='110')
    for i, (name, color) in enumerate([('等温', BLUE), ('多方', RED), ('可逆绝热', TEAL)]):
        add_label(root, 470, 148 + 36*i, name, color)
    # Reserve the three colors above for paths ending at 4 L.
    isochore, = (n for n in root.findall(SVG + 'path') if n.get('d') == 'M112 169V92')
    isochore.set('stroke', GREY)
    for point in root.findall(SVG + 'circle'):
        if point.get('cx') == '590':
            point.set('r', '6')
        else:
            point.set('fill', INK)


def clausius(root):
    label(root, 'Q/T  ·  J/K', 'Q/T (J/K)')


def neighbours(root):
    # All three shells use the same projection in units of the lattice
    # constant a. The simple cubic shell needs a box two periods across.
    label(root, '第一配位壳 · 中心用红色表示')
    for node in list(root):
        if node.tag in (SVG + 'path', SVG + 'circle'):
            root.remove(node)
    for cx, dims in [(113, 1), (338, 3), (563, 2)]:
        def project(p):
            x, y, z = p
            return cx + 78*x + 23*z, 241 + 78*y - 25*z

        def line(a, b, color, width):
            x, y = project(a)
            u, v = project(b)
            node = ET.SubElement(root, SVG + 'path', d=f'M{x} {y}L{u} {v}', stroke=color)
            node.set('stroke-width', str(width))

        half = 1 if dims == 1 else .5
        for corner in product([-half, half], repeat=3):
            for i in range(3):
                if corner[i] < 0:
                    line(corner, corner[:i] + (half,) + corner[i+1:], GREY, 2)
        shell = [p for p in product([-half, 0, half], repeat=3) if sum(v != 0 for v in p) == dims]
        for p in shell:
            line((0, 0, 0), p, TEAL, 3)
        for p in shell:
            dot(root, *project(p), BLUE)
        dot(root, cx, 241, RED, 11)
        add_label(root, cx, 421, '框边长 2a' if dims == 1 else '框边长 a', INK, 23)


REVISIONS = {
    '1-5/14': wall, '2-1/11': fluctuations, '2-4/20': velocity, '2-6/15': rotor,
    '4-2/22': work, '4-4/15': joule, '4-5/26': processes,
    '5-5/25': clausius, '6-1/13': neighbours,
}


def build():
    course = json.loads((PUBLIC / 'thermodynamics/course.json').read_text())
    seen = set()
    for lesson in course['lessons']:
        for page, name in enumerate(lesson['figures'], start=2):
            key = f"{lesson['c']}-{lesson['u']}/{page}"
            if key not in REVISIONS:
                continue
            source = PUBLIC / 'weblec' / lesson['id'] / name
            root = ET.parse(source).getroot()
            REVISIONS[key](root)
            target = WEB / lesson['id'] / 'inquiry' / f'book-p{page}-{name}'
            target.parent.mkdir(parents=True, exist_ok=True)
            ET.ElementTree(root).write(target, encoding='utf-8')
            seen.add(key)
    if seen != set(REVISIONS):
        raise ValueError(f'未找到课本插图 {set(REVISIONS)-seen}')
    print(len(seen), 'revised textbook figures')


if __name__ == '__main__':
    build()
