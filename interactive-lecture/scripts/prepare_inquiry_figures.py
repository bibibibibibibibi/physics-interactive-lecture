"""Compile the per-page reveal plan, leaving the source SVGs and public site intact."""
from copy import deepcopy
from hashlib import sha256
import json
from pathlib import Path
import xml.etree.ElementTree as ET
from inquiry_diagrams import REDRAW, half_slit

ROOT = Path(__file__).resolve().parents[1]
WEB = ROOT.parent / "work/lecture-upgrade/series/site/weblec"
HERE = Path(__file__).parent
ET.register_namespace('', 'http://www.w3.org/2000/svg')
ET.register_namespace('xlink', 'http://www.w3.org/1999/xlink')

# Only the preview changes these labels. The equations use external work W>0.
LABELS = {
    "1-1/21": {9: "左室增 1/11 L"},
    "1-3/18": {4: "同温，各组分的物质的量守恒"},
    "1-5/21": {0: "各向同性模型　1 ns 内碰壁次数"},
    "3-1/16": {2: "按总流量归一  4s(1−s²)"},
    "3-6/11": {4: "气流向右，标记脉冲的左坡上份额向右增大"},
    "3-6/15": {5: "对外做功 R", 6: "一摩尔刚性双原子气体，按每开尔文计"},
    "3-7/17": {0: "条长表示热流率，左列是杆长"},
    "4-3/18": {1: "整份气体（2 mol）", 2: "m = 0.056 kg", 3: "Cₚ = mcₚ", 4: "58.24 J/K",
               6: "M = 0.028 kg/mol", 7: "Cₚ,ₘ = Mcₚ", 8: "29.12 J/(mol·K)"},
    "4-3/21": {0: "两缸各吸热 110 J，电源各做功 90 J",
               3: "体积功为零", 4: "ΔU = 200 J", 7: "对外做功 40 J",
               8: "ΔU = 160 J", 9: "恒压缸  ΔH = ΔU + pΔV = 200 J"},
    "4-5/5": {3: "两条路都升温 10 K"},
    "4-5/27": {0:"一摩尔气体的能量收支", 2: "内能减少 249.43 J", 3: "吸热 166.29 J", 4: "对外做功 415.72 J"},
    "4-8/3": {0: "另举一台制冷机的能量收支"},
    "5-2/17": {2: "νR ln r", 5: "同一体积比 r", 9: "两矩形的面积比等于绝对温度之比"},
    "5-2/27": {3: "正向机 B", 4: "回送机 A"},
    "5-3/3": {2: "Qₕ/Tₕ", 9: "等温段贡献异号，绝热段贡献为零"},
    "5-3/4": {0: "逐段比较热量和热量与温度之比", 3: "Q/T (J/K)"},
    # The path-independent state function S is not defined until page 8.
    "5-3/5": {2: "绝热线编号"},
    "5-3/6": {2: "绝热线编号"},
    "5-4/17": {0: "末温更靠近热容较大一方的初温"},
    "5-5/28": {2: "电阻输入 600 J", 3: "热浴吸收 600 J",
               6: "输入电功消耗", 7: "热浴熵增 2 J/K"},
    "5-6/27": {1: "P / %"},
    "6-4/13": {4: "交点给出均匀态的候选体积"},
    "sp2/17/energy.svg": {1: "动能变化", 3: "忽略其他损耗，匀速下落时势能减少量等于焦耳热"},
    "sp8/8/momentum.svg": {0: "动量守恒（矢量式）　p = p′ + pₑ", 6: "入射动量减去散射动量，得到电子的反冲动量"},
}
# Positions in each source viewBox, indexed in the same order as its reveal
# plan. Keep labels clear of data curves, rays and the edge of the viewport.
PLACEMENT = {
    "1-6/17": {2: (420, 320)},
    "2-3/12": {2: (431, 218), 4: (315, 374)},
    "3-1/5": {1: (351, 169), 2: (361, 350)},
    "3-1/26": {2: (193, 331)},
    "4-1/6": {7: (199, 191)},
    "4-5/20": {4: (615, 296)},
    "4-5/23": {3: (530, 194)},
    "5-3/8": {3: (137, 350)},
    "5-3/9": {3: (137, 350)},
    "6-1/3": {1: (230, 185)},
    "6-1/9": {2: (382, 383)},
    "6-1/17": {3: (231, 224)},
    "6-3/11": {9: (399, 213)},
    "sp2/3/tube-pair.svg": {6: (450, 43)},
    "sp2/10/flux-graph.svg": {7: (168, 290)},
    "sp6/4/geometry.svg": {12: (58, 634)},
    "sp6/6/geometry.svg": {5: (379, 320), 12: (58, 634)},
    "sp6/11/envelope.svg": {0: (405, 59)},
    "sp8/5/classical-wave.svg": {4: (540, 523)},
    "sp6/14/cd-measure.svg": {3: (600, 303)},
    "sp8/8/momentum.svg": {6: (540, 588), 7: (540, 648)},
}
# Reveal on the recorded explanation. A 9 withholds a result until a later page.
# Each digit follows SVG text order, just as in the thermal figure plan.
SPECIAL = {
    "sp2/7/rod.svg": "0"*17+"2",
    "sp2/8/flux.svg": "0001",
    "sp2/11/orientation.svg": "011",
    "sp2/12/lenz-pair.svg": "0000110000220",
    "sp2/13/lenz-flow.svg": "1223",
    "sp2/15/tube-slices.svg": "0000222",
    "sp2/17/energy.svg": "1223",
    "sp2/18/wireless.svg": "00233312",
    "sp5/5/airy-label.svg": "2200",
    "sp5/6/angle-geometry.svg": "001103",
    "sp5/9/airy-curve.svg": "0000011",
    "sp5/13/profile-16.svg": "00002",
    "sp5/13/profile-10.svg": "00003",
    "sp5/13/profile-06.svg": "00003",
    "sp6/4/geometry.svg": "0001190001991",
    "sp6/6/geometry.svg": "0001110011210",
    "sp6/11/envelope.svg": "0003000000300002302",
    "sp6/14/cd-measure.svg": "0000009",
    "sp8/5/classical-wave.svg": "1001112",
    "sp8/8/momentum.svg": "10001121",
}


def labels(root):
    items = [el for el in root.iter() if el.tag.endswith('text')]
    # The 223 Cartesian plots put ticks and both axis names at fixed anchors.
    if items and (items[0].get('x'), items[0].get('y')) == ('343', '45'):
        return [t for t in items if t.get('x') not in ('64', '492', '62') and t.get('y') != '436']
    return items


def isotherm(step):
    # T constant and pV constant. Axis u is volume relative to the initial
    # volume. The arrow follows the actual 100 -> 200 kPa compression.
    def xy(u):
        return f"{100+450*u:.2f},{436-1.60*100/u:.2f}"
    line = ' '.join(xy(1-i/200) for i in range(101))
    svg = f'''<svg viewBox="0 0 680 520" xmlns="http://www.w3.org/2000/svg" font-family="system-ui,PingFang SC,sans-serif" font-size="25" fill="#21446b" text-anchor="middle">
      <text x="340" y="47" font-size="31">等温压缩　从 A 到 B</text>
      <path d="M100 76V436H635" fill="none" stroke="#21446b" stroke-width="3"/>
      <path d="M100 276H550V436M100 116H325V436" fill="none" stroke="#9eb5d0" stroke-dasharray="8 6" stroke-width="2"/>
      <text x="47" y="86" font-size="22">p / kPa</text><text x="62" y="124">200</text><text x="62" y="284">100</text>
      <text x="550" y="468">V₁</text><text x="626" y="470">V</text>
      <polyline points="{line}" fill="none" stroke="#235cb7" stroke-width="6"/>
      <circle cx="550" cy="276" r="8" fill="#235cb7"/><text x="574" y="267">A</text>
      <circle cx="325" cy="116" r="8" fill="#067b74"/><text x="304" y="103">B</text>
      <path d="M0 0L23 -10L23 10Z" fill="#235cb7" transform="translate({xy(.72)}) rotate(34.5)"/>'''
    if step >= 1:
        svg += '<text x="504" y="140">pV = νRT</text><text x="325" y="468">V₁ / 2</text>'
    if step >= 2:
        svg += '<text x="502" y="184" fill="#067b74">ΔH = 0</text>'
    if step >= 3:
        svg += '<text x="312" y="367" fill="#c54e28" font-size="29">Q = −νRT ln 2</text>'
    return ET.fromstring(svg + '</svg>')


def render(key, root, plan, stage):
    if key in REDRAW:
        return REDRAW[key](stage)
    if key == 'sp6/11/envelope.svg' and stage < 2:
        return half_slit()
    if key == '4-3/13':
        return isotherm(stage)
    result = deepcopy(root)
    targets = labels(result)
    for i, (x, y) in PLACEMENT.get(key, {}).items():
        targets[i].set('x', str(x))
        targets[i].set('y', str(y))
    # Use the component and particle names in the adjacent equations.
    # The source glyphs denoted a script z and a subscript Greek beta.
    if key in ('2-4/12', '2-4/14', '3-4/8'):
        def sub(node, letter):
            ET.SubElement(node, '{http://www.w3.org/2000/svg}tspan',
                          {'dy': '7', 'font-size': '20'}).text = letter
        for node in targets:
            if node.text in ('v𝓏', 'vₐ', 'vᵦ'):
                letter = {'v𝓏': 'z', 'vₐ': 'A', 'vᵦ': 'B'}[node.text]
                node.text = 'v'
                sub(node, letter)
            elif node.text == 'g = vₐ − vᵦ':
                node.text = 'g = v'
                sub(node, 'A')
                ET.SubElement(node, '{http://www.w3.org/2000/svg}tspan', {'dy': '-7'}).text = ' − v'
                sub(node, 'B')
    if key == '2-5/4':
        next(e for e in result if e.get('d') == 'M340 30V487').set('d', 'M340 30V463')
    if key == '6-1/3':
        targets[1].set('font-size', '18')
    if key == '2-6/21':
        # A circle denotes one microstate. Keep its area independent of the
        # probability still to be inferred, just as on the preceding page.
        for mark in result:
            if mark.tag.endswith('circle'):
                mark.set('r', '16')
        for y, title in [(154, 'E₂'), (364, 'E₁')]:
            level = deepcopy(targets[0])
            level.set('x','61')
            level.set('y',str(y))
            level.set('font-size','27')
            level.text=title
            result.append(level)
        if stage < 3:
            clue = deepcopy(targets[-1])
            clue.text = ('一个圆点表示一个态。上层共有几个态？' if stage == 0
                         else '若上层总人数为下层的两倍，每个态分到多少？')
            result.append(clue)
    if key == '3-1/5':
        next(t for t in result if t.text == '相对位置 x / L').text = '相对高度 z / L'
    if key == '3-3/13' and stage>=2:
        marker=deepcopy(targets[-1])
        marker.set('x','345')
        marker.set('y','387')
        marker.set('font-size','22')
        marker.set('fill','#21446b')
        marker.text='经过 2τ'
        result.append(marker)
    for i, copy in LABELS.get(key, {}).items():
        targets[i].text = copy
    if key in ('5-3/5','5-3/6'):
        targets[2].set('x','596')
        targets[2].set('font-size','21')
    if key == '5-6/4' and stage < 3:
        for cell in result:
            if cell.tag.endswith('rect') and cell.get('stroke')=='#067b74':
                cell.set('fill','#fff')
                cell.set('stroke','#21446b')
            if cell.tag.endswith('text') and cell.get('fill')=='#067b74':
                cell.set('fill','#21446b')
    gap = 0
    if key in ('2-1/17','2-2/3','2-2/7','3-5/13','5-3/21','5-4/27','5-5/26','5-6/27'):
        gap = 1
    if key in ('3-2/16','6-3/8'):
        gap = 2
    for i, node in enumerate(targets):
        if int(plan[i]) <= stage:
            continue
        node.set('visibility', 'hidden')
        if gap and node in list(result):
            j = list(result).index(node) - gap
            if j>=0 and result[j].tag.endswith('rect'):
                result[j].set('visibility','hidden')
        # Horizontal comparison bars carry the derived numerical results
        # themselves. Suppress the bar as well as its number while predicting.
        if node.get("x") == "568" and node in list(result):
            j = list(result).index(node)
            if j >= 2 and result[j-2].tag.endswith('rect') and result[j-2].get('x') == "184":
                for mark in result[j-2:j]:
                    mark.set('visibility', 'hidden')
    if key == 'sp6/11/envelope.svg' and stage == 2:
        # Keep only the single-slit envelope until we multiply by the
        # interference factor. The missing orders are discussed next.
        targets[0].text = '取 d/a = 3，便于和光栅比较'
        targets[0].set('x', '310')
        targets[16].text = 'I₁(θ) / I₁(0)'
        targets[16].set('visibility','visible')
        _, fine = (el for el in result if el.tag.endswith('polyline'))
        fine.set('visibility','hidden')
        for mark in result:
            if mark.get('stroke') == '#bd6354':
                mark.set('visibility', 'hidden')
    return result


def cases():
    for course in sorted((ROOT / 'public/weblec').iterdir()):
        name = course.name
        thermal = name.startswith('td-c')
        if not thermal and name not in {'sp'+str(i) for i in range(1,9)}:
            continue
        data = json.loads((course/'weblec.json').read_text())
        for p in data['slides'][1:]:
            for e in p['elements']:
                if e['type'] != 'img' or not e['src'].endswith('.svg'):
                    continue
                key = f"{int(name[4:6])}-{int(name[8:10])}/{p['id']}" if thermal else f"{name}/{p['id']}/{e['src']}"
                yield key, course, e['src'], p


def build():
    plans = json.loads((HERE/'inquiry-figures.json').read_text())
    seen, count = set(), 0
    for key, course, src, page in cases():
        root = ET.parse(course / src).getroot()
        nodes = labels(root)
        if key.startswith('sp'):
            sequence = SPECIAL.get(key,'0'*len(nodes))
        else:
            sequence = plans[key]
        if len(nodes) != len(sequence) or set(sequence) - set('012349'):
            raise ValueError(f"{key} 的图签与分步稿不一致 ({len(nodes)} / {sequence})")
        seen.add(key)
        folder = WEB / course.name / 'inquiry'
        folder.mkdir(exist_ok=True,parents=True)
        for step in sorted({0,*map(int,page['stepTimes'])}):
            result = render(key, root, sequence, step)
            dest = folder / f"p{page['id']}-{step}-{src}"
            ET.ElementTree(result).write(dest, encoding='utf-8')
            count += 1
    if not set(plans).union(SPECIAL, LABELS, PLACEMENT).issubset(seen):
        raise ValueError('图稿与当前课节的页号不符')
    print(len(seen), 'diagrams,',count,'staged views')


if __name__ == '__main__':
    build()
