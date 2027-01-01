"""Check the realised local diagrams against independent physical relations."""
import sys
from pathlib import Path
from xml.etree import ElementTree
import math

root = Path(__file__).resolve().parents[2] / 'work' / 'lecture-upgrade' / 'series' / 'site' / 'weblec'
source = '--source' in sys.argv
if not __debug__:
    raise RuntimeError('数值核对不能关闭断言')
if source:
    import json
    from prepare_inquiry_figures import SPECIAL, cases, render
    plans = json.loads(Path(__file__).with_name('inquiry-figures.json').read_text())
    plans.update(SPECIAL)
    records = {key: course / path for key, course, path, _ in cases() if key in plans}
pages, vertices, max_deviation = 0, 0, 0.0


def shape(c, s, p, i):
    global pages
    pages += 1
    folder = root / f'td-c{c:02d}-s{s:02d}' / 'inquiry'
    if source:
        key = f'{c}-{s}/{p}'
        svg = render(key, ElementTree.parse(records[key]).getroot(), plans[key], i)
    else:
        path, = folder.glob(f'p{p}-{i}-figure-board-*.svg')
        svg = ElementTree.parse(path).getroot()
    result = {}
    for el in svg.iter():
        result.setdefault(el.tag.split('}')[-1], []).append(el)
    text = ' '.join(e.text or '' for e in result['text'] if e.get('visibility') != 'hidden')
    return result, text


def check(line, count, reference):
    global max_deviation, vertices
    points = [tuple(map(float, t.split(','))) for t in line.get('points').split()]
    assert len(points) == count
    for u, v in points:
        delta = abs(reference(u) - v)
        assert delta < 0.04, (u, v, reference(u))
        max_deviation = max(max_deviation, delta)
        vertices += 1
    return points


for step in range(5):
    for c, s, p in [(2, 4, 12), (2, 4, 14), (3, 4, 8)]:
        g, _ = shape(c, s, p, step)
        subs = [span.text for span in g['tspan'] if span.get('dy') == '7']
        if c == 2:
            assert subs == ['z']
        else:
            assert subs == ['B', 'A', 'A', 'B']
            equation, = [el for el in g['text'] if el.text == 'g = v']
            assert ''.join(equation.itertext()) == 'g = vA − vB'
            assert [el.get('dy') for el in equation] == ['7', '-7', '7']
            assert (equation.get('visibility') != 'hidden') == (step >= 1)
    # The same 4 nm ruler in both rows. A cubic cell containing one
    # molecule has side n^(-1/3). The implied density must match the given.
    g, t = shape(1, 4, 2, step)
    for row, density in [(149, 2.7e25), (303, 6.02214076e23/18e-6)]:
        axis = sorted(float(e.get('cx')) for e in g['circle'] if float(e.get('cy')) == row)
        assert axis[0] == 200 and axis[-1] <= 600 and len(axis) > 1
        for left, right in zip(axis, axis[1:]):
            assert math.isclose(((right-left)*1e-11)**-3, density, rel_tol=1e-9)
        assert axis[-1] + axis[1]-axis[0] > 600
    assert ('3.3 nm' in t) == (step >= 2)
    assert ('0.31 nm' in t) == (step >= 3)

    g, t = shape(1, 4, 7, step)
    positions = {(float(a.get('cx')), float(a.get('cy'))) for a in g['circle']}
    assert len(positions) == len(g['circle']) == 100
    first = sum(x < 340 for x, _ in positions)
    assert first == (80 if step < 3 else 50)
    if step:
        for n in (first, 100-first):
            assert f'起初 {n} 粒' in t and f'平均 {n//10} 粒' in t
    else:
        assert '平均' not in t
    if step == 2:
        final = first - first//10 + (100-first)//10
        assert f'剩 {final} 粒' in t and f'有 {100-final} 粒' in t

    for page, length, k2 in [(15, 6, 1), (16, 4, 0.5)]:
        g, t = shape(3, 3, page, step)
        bars = g['rect']
        widths = [float(a.get('width')) / 86 for a in bars]
        assert widths == [2, length-2]
        slopes = [a for a in g['polyline'] if a.get('stroke-width') == '6']
        assert ('60 ℃' in t) == (step>=3)
        assert len(slopes) == (2 if step>=3 else 0)
        if slopes:
            hot = check(slopes[0], 2, lambda x: 160+(x-92)*34/86)
            cold = check(slopes[1], 2, lambda x: 228+(x-264)*34/(86*k2))
            assert hot[1] == cold[0] and cold[1] == (92+86*length,364)
            # Reconstruct both heat rates directly from the plotted slopes.
            for ((x1,y1),(x2,y2)), k in zip((hot,cold), (1,k2)):
                power = k*.10*(y2-y1)/3.4/((x2-x1)/86/100)
                assert math.isclose(power, 100)

    g, t = shape(2, 1, 15, step)
    boxes = g['rect']
    groups = {e.get('y') for e in boxes}
    assert len(boxes) == 100 and len(groups) == 10
    for key in groups:
        assert len({e.get('x') for e in boxes if e.get('y') == key}) == 10
    assert ('独立样本数是 10' in t) == (step >= 2)

    g, t = shape(2, 3, 24, step)
    assert len(g['rect']) == 1000
    blue = [e for e in g['rect'] if e.get('fill') == '#235cb7']
    assert len(blue) == 200
    assert (f'= {90000 // len(g["rect"])} m/s' in t) == (step >= 1)
    assert (f'= {90000 // len(blue)} m/s' in t) == (step >= 2)

    g, t = shape(3, 3, 22, step)
    curves = [x for x in g['polyline'] if x.get('stroke') == '#235cb7']
    assert len(curves) == int(step >= 2)
    for curve in curves:
        check(curve, 121, lambda x: 132 + 240 * math.log(1 + (x-112)/446)/math.log(2))
    assert ('10 W' in t) == (step >= 1)
    conductivity = 10 * math.log(2) / (math.pi * 20)
    assert (f'{conductivity:.3f} W/(m·K)' in t) == (step >= 3)

    g, t = shape(3, 5, 12, step)
    curves = [x for x in g['polyline'] if x.get('stroke-width') == '5']
    assert len(curves) == 1 + int(step >= 2)
    p1 = check(curves[0], 301, lambda x: 402 - 270 * math.exp((90-x)/106))
    if step >= 2:
        p2 = check(curves[1], 181, lambda x: 402 - 270 * math.exp((90-x)/106) / math.exp(-2))
        assert abs(p2[0][0] - 302) < .01 and abs(p2[0][1] - 132) < .01
        assert abs(p2[60][0] - 408) < .01 and abs((402-p2[60][1])/270 - math.exp(-1)) < .00003

    g, t = shape(4, 3, 13, step)
    p = check(g['polyline'][0], 101, lambda x: 436 - 160 * 450 / (x-100))
    assert p[0] == (550, 276) and p[-1] == (325, 116)
    assert ('V₁ / 2' in t) == (step >= 1)
    assert ('ΔH = 0' in t) == (step >= 2)
    assert ('−νRT ln 2' in t) == (step >= 3)

    # These questions ask for the numbers shown on the last reveal.
    for c, s, pn, labels in [
        (2, 1, 17, [('泊松分布',3), ('36.8%',3)]),
        (2, 2, 15, [('14%',1), ('28%',2), ('0.0028 s/m',2)]),
        (2, 6, 20, [('权重 1/2',3), ('2∶1',3)]),
        (2, 6, 21, [('ΔE = kT ln 2',3), ('只有基态权重的一半',3), ('1/6',3)]),
        (3, 3, 14, [('467 s',3)]),
        (3, 5, 10, [('4.61 mm',3)]),
    ]:
        g, t = shape(c, s, pn, step)
        for term, start in labels:
            assert (term in t) == (step >= start), (c,s,pn,step,term)
        if (c,s,pn) == (2,6,21):
            assert len(g['circle']) == 5
            assert len({a.get('r') for a in g['circle']}) == 1
            assert 'E₁' in t and 'E₂' in t

assert pages == 90


def diagram(id, page, name, step):
    global pages
    pages += 1
    key = f'{id}/{page}/{name}.svg'
    if source:
        svg = render(key, ElementTree.parse(records[key]).getroot(), plans[key], step)
    else:
        svg = ElementTree.parse(root / id / 'inquiry' / f'p{page}-{step}-{name}.svg').getroot()
    groups = {}
    for el in svg.iter():
        if el.get('visibility') != 'hidden':
            groups.setdefault(el.tag.split('}')[-1], []).append(el)
    return groups, ' '.join(t.text or '' for t in groups['text'])


def points(line):
    return [tuple(map(float,p.split(','))) for p in line.get('points').split()]


def vectors(graph, key):
    return [points(line) for line in graph.get('polyline',[]) if line.get('data-vector') == key]


for step in range(4):
    g,t = diagram('sp2',12,'lenz-pair',step)
    assert len(g['ellipse']) == 2
    assert len(vectors(g,'v')) == len(vectors(g,'external')) == 2
    assert len(vectors(g,'current')) == len(vectors(g,'induced')) == min(2,step)
    for i,coil in enumerate(g['ellipse']):
        a,b = vectors(g,'external')[i]
        assert b[1] > a[1]
        v1,v2 = vectors(g,'v')[i]
        approach = v2[1] > v1[1]
        assert approach == (i == 0)
        if step <= i:
            continue
        x,y = float(coil.get('cx')),float(coil.get('cy'))
        a,b = vectors(g,'induced')[i]
        assert a[0] == b[0] == x and (b[1]<a[1]) == approach
        # With z pointing up and the front arc towards the viewer, +x
        # on the near edge has positive circulation about +z.
        c,d = vectors(g,'current')[i]
        assert min(c[1],d[1])>y and (d[0]>c[0]) == (b[1]<a[1])
        assert ('逆时针' if approach else '顺时针') in t
        assert ('相当于 N 极' if approach else '相当于 S 极') in t

    g,t = diagram('sp2',15,'tube-slices',step)
    a,b = vectors(g,'v')[0]
    assert a[1] < b[1]
    for role in ('upper','lower'):
        force = vectors(g,role)
        assert len(force) == int(step>=2)
        if force:
            a,b = force[0]
            assert b[1] < a[1] and a[0] == b[0]
    assert ('上环　吸引' in t) == ('下环　排斥' in t) == (step>=2)

    g,t = diagram('sp6',11,'envelope',step)
    if step < 2:
        rays = vectors(g,'ray')
        paths = [points(q) for q in g['polyline'] if q.get('data-distance')=='path']
        assert len(rays)==4 and len(paths)==2 and '缺级' not in t
        for i, (a,b) in enumerate(paths):
            start,end = rays[i*2]
            a2,_ = rays[i*2+1]
            assert a == a2
            sep = math.dist(start,a)
            sine = (start[1]-end[1])/math.dist(start,end)
            assert abs(sine-.5)<.0001 and sep==104
            assert abs(math.dist(a,b)-sep*sine)<.01
            # For each pair, the dashed wavefront is orthogonal to both rays.
            assert abs((b[0]-start[0])*(b[0]-a[0])+(b[1]-start[1])*(b[1]-a[1]))<1
    else:
        assert ('缺级' in t)==(step==3)
        assert len(g['polyline']) == step-1
        for i,line in enumerate(g['polyline']):
            coords = points(line)
            assert len(coords)==6001
            for j,(x,y) in enumerate(coords):
                q = -4.3+8.6*j/6000
                a = math.pi*q/3
                b = math.pi*q
                amp = math.sin(a)/a if abs(a)>1e-9 else 1
                if i:
                    # Use the finite sum of phasors, including at the center.
                    amp *= sum(math.cos((2*k-17)*b) for k in range(18))/18
                err = abs(y-(540-390*amp**2))
                assert abs(x-(95+950*j/6000))<.0051 and err<.0051
                vertices += 1
                max_deviation = max(max_deviation,err)

    g,t = diagram('sp8',5,'classical-wave',step)
    assert ('再辐射频率' in t)==(step>=1)
    assert ('长波峰' in t)==(step>=2)

assert pages == 106
print('views', pages, 'vertices', vertices, 'max vertical error', max_deviation)
