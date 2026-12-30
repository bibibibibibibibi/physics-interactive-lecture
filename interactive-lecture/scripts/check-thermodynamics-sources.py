"""Compare the generated local course against the original timetable and slide order.

Run locally where the nine teaching files are available. This reads the originals
without installing Office, extracting images or copying private timetable fields.
"""
from datetime import date, timedelta
import json
from pathlib import Path
import re
from xml.etree import ElementTree as ET
from zipfile import ZipFile

APP = Path(__file__).resolve().parents[1]
ORIGINALS = APP.parent / 'thermodynamics'
CHAPTERS = '一二三四五六'
# Interpret the calendar independently of the course generator. Repeated IDs
# represent successive periods within one lesson, not extra lessons.
PLAN = [
    ('课程学习模式简介 宏观描述 微观描述 平衡态', [101, 101, 101]),
    ('温度 物态方程 微观模型', [102, 103, 104]),
    ('理想气体微观描述 分子间作用力 真实气体', [105, 105, 106]),
    ('2-7 能量均分 可逆与不可逆', [207, 401, 401]),
    ('功和热量 第一定律 热容与焓', [402, 402, 403]),
    ('第一定律对气体的应用', [404, 405, 406]),
    ('热机 焦-汤效应 制冷机', [407, 407, 408]),
    ('第二定律 卡诺定理', [501, 502, 502]),
    ('熵与熵增加原理', [503, 504, 505]),
    ('五一假期', []),
    ('分子动理学 统计物理学 概率论', [201, 202, 506]),
    ('麦克斯韦速率分布', [203, 203, 203]),
    ('麦克斯韦速度分布 碰壁数', [204, 205, 205]),
    ('外场 玻尔兹曼分布', [206, 206, 206]),
    ('五种物态 液体 表面现象', [601, 602, 602]),
    ('气液相变 一级相变 相图', [603, 604, 605]),
]


def read_calendar():
    with ZipFile(next(ORIGINALS.glob('*.docx'))) as doc:
        root = ET.fromstring(doc.read('word/document.xml'))
    rows = []
    for table in root.findall('.//{*}tbl'):
        for tr in table.findall('{*}tr'):
            cells = [''.join(t.text or '' for t in tc.findall('.//{*}t'))
                     for tc in tr.findall('{*}tc')]
            rows.append([re.sub(r'\s+', '', c) for c in cells])
    assert any('星期三第7节至第9节' in ''.join(row) for row in rows)
    return [(r[2], r[3]) for r in rows if len(r) >= 4 and re.fullmatch(r'\d+\.\d+', r[2])]


def read_slides(chapter):
    with ZipFile(next(ORIGINALS.glob('第' + chapter + '章*.pptx'))) as deck:
        order = ET.fromstring(deck.read('ppt/presentation.xml'))
        rels = ET.fromstring(deck.read('ppt/_rels/presentation.xml.rels'))
        files = {r.get('Id'): r.get('Target') for r in rels}
        targets = [files[s.get('{http://schemas.openxmlformats.org/officeDocument/2006/relationships}id')]
                   for s in order.findall('{*}sldIdLst/{*}sldId')]
        assert len(set(targets)) == len(targets)
        return [ET.fromstring(deck.read('ppt/' + target)).get('show') in ('0', 'false')
                for target in targets]


def check():
    course = json.loads((APP / 'public/thermodynamics/course.json').read_text())
    lessons = {l['id']: l for l in course['lessons']}
    rows = read_calendar()
    assert len(rows) == len(PLAN) == len(course['calendar']) == 16
    count = hidden = reports = total = 0
    for n, ((day, description), (keys, units), w) in enumerate(zip(rows, PLAN, course['calendar']), 1):
        when = date(2024, 2, 28) + timedelta(weeks=n - 1)
        assert day == f'{when.month}.{when.day}' and day.replace('.', '/') == w['date'], n
        assert all(k in description for k in keys.split()), (n, keys)
        slots = w['periods']
        actual = [100 * lessons[p['id']]['c'] + lessons[p['id']]['u'] for p in slots]
        assert actual == units and [p['number'] for p in slots] == ([7, 8, 9] if units else []), n
        assert list(dict.fromkeys(p['id'] for p in slots)) == w['ids'], n
        assert all(sum(p['pace'].values()) == 45 for p in slots), n
        assert all(lessons[p['id']]['week'] == n for p in slots), n
        report = re.search('第([一二三四五])次小组汇报', description)
        speaking = [p for p in slots if p['pace']['talk']]
        assert len(speaking) == int(bool(report)) == int(bool(w.get('report'))), n
        if report:
            reports += 1
            p = speaking[0]
            assert CHAPTERS.index(report[1]) + 1 == reports and f'汇报 {reports}' in p['focus']
            assert bool(p.get('reportFirst')) == (report.start() == 0) == (p['number'] == 7)
        count += len(slots)
    unscheduled = {l['id'] for l in lessons.values() if not l['week']}
    assert unscheduled == {f'td-c03-s{u:02}' for u in range(1, 8)}
    for c, name in enumerate(CHAPTERS, 1):
        slides = read_slides(name)
        pages = []
        for lesson in lessons.values():
            if lesson['c'] == c:
                a, b = map(int, lesson['range'].split('–'))
                pages.extend(range(a, b + 1))
        assert pages == list(range(1, len(slides) + 1)), (name, len(slides))
        print(f'第{name}章　原课件 {len(slides)} 页，含隐藏页 {sum(slides)} 张')
        hidden += sum(slides)
        total += len(slides)
    assert (count, reports, total, hidden) == (45, 5, 279, 15)
    print(f'日历 {len(rows)} 周，{count} 节，{reports} 次汇报。第三章单独自学。')
    print(f'已核对日期、主题、节次对应关系和 {total} 页原课件索引。')


if __name__ == '__main__':
    check()
