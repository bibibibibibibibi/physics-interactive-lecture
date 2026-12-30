#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""export_slides.py —— 把 dist-slides/ 的构建产物打成「双击即开」的单文件幻灯片。

流程：
  1. 先在 interactive-lecture/ 执行  npm run build:slides （vite.slides.config.ts：
     单 chunk + KaTeX 字体内联为 data URL）
  2. 本脚本把 dist-slides/slides.html 引用的 JS/CSS 全部内联，
     并注入 window.__WEBLEC__（课件数据）与 window.__WEBLEC_MEDIA__
     （logo/插图转 base64 data URL），输出一个自包含 HTML——
     file:// 双击可开，无需服务器、无需联网。

用法（在仓库根或任意目录执行均可，路径按脚本位置推导）：
  python lecture_factory/export_slides.py --build --collection  # 整门大学物理离线放映
  python lecture_factory/export_slides.py --build   # 一条命令：构建 + 打包（日常就用这条）
  python lecture_factory/export_slides.py           # 只打包（dist-slides/ 已是最新时）
"""
import argparse
import base64
import json
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent          # 工作区根
APP = ROOT / 'interactive-lecture'
DIST = APP / 'dist-slides'
OUT_DIR = APP / 'slides-export'                  # 成品单文件目录（不在 vite 构建目录内，构建不会清掉它）
WEBLEC = APP / 'public' / 'weblec'                      # 各课程目录（weblec/<课名>/）

# 需要内联进单文件的图片（img 元素 src 引用的文件名 → mime）
IMG_MIME = {'.png': 'image/png', '.gif': 'image/gif', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
            '.svg': 'image/svg+xml', '.webp': 'image/webp'}


def data_url(p: Path) -> str:
    mime = IMG_MIME.get(p.suffix.lower(), 'application/octet-stream')
    return f"data:{mime};base64,{base64.b64encode(p.read_bytes()).decode()}"


def encode(value):
    """嵌入脚本数据时保留公式反斜线，防止模拟页里的结束标签截断外层页面。"""
    return json.dumps(value, ensure_ascii=False, separators=(',', ':')).replace('<', r'\u003c')


def projector_source(course):
    """Keep the questions synchronized with the classroom, including offline."""
    folder = WEBLEC / course
    live = folder / 'live' / 'weblec.json'
    if live.is_file() and course not in ('shm', 'kin5-3'):
        plan = APP / 'public' / 'learn' / 'study-plan.json'
        record = json.loads(plan.read_text(encoding='utf-8'))['lessons'].get(course, {})
        if record.get('edition') == 'live':
            data = json.loads(live.read_text(encoding='utf-8'))
            slides = []
            for page in data['slides']:
                questions = [dict(q, t=0) for q in page.get('interactions', [])]
                slides.append(dict(id=page['id'], heading=page['heading'], kind='lecture',
                                   narration='', elements=[], bullets=[], interactions=questions,
                                   laser=[], stepTimes={}, t_start=0, t_end=0, duration=0))
            return dict(title=data['title'], nav=data['nav'], footer=data['footer'],
                        slides=slides, duration=0, subtitles=[])
    return json.loads((folder / 'weblec.json').read_text(encoding='utf-8'))


def payload(course, cards, collection=False):
    media_dir = WEBLEC / course
    if not (media_dir / 'weblec.json').is_file():
        raise FileNotFoundError(media_dir / 'weblec.json')
    # 3) 课件数据与媒体内联
    weblec = projector_source(course)
    media: dict[str, str] = {}
    used = {e.get('src') for p in weblec['slides'] for e in p['elements'] if e['type'] == 'img'}
    if course in cards:
        # Some diagrams replace older raster images at layout time.
        used.update(f.name for f in media_dir.glob('*.svg'))
    if not collection:
        used.add('logo.png')
    for name in sorted(u for u in used if u):
        f = media_dir / name
        if f.exists():
            media[name] = data_url(f)
        else:
            print(f'! 媒体文件缺失，跳过：{name}')
    # Inline HTML documents can contain </script>; escape '<' in the JSON so
    # the HTML parser cannot close this script before JavaScript reads it.
    # 3b) 内联交互模拟（html 元素）：单文件里没有服务器，iframe 的 src 解析不了，
    #     所以把模拟页整页塞进 srcDoc。模拟页靠 location.search 分模式，而 srcDoc 里
    #     location 是父页面的 → 额外注入 window.__SIM_QUERY__ 把查询串带进去
    #     （模拟页统一读 window.__SIM_QUERY__ || location.search）。
    nsim = 0
    for page in weblec['slides']:
        for el in page['elements']:
            if el.get('type') != 'html' or el.get('srcDoc'):
                continue
            src = el.get('src') or ''
            path_part, _, query = src.partition('?')
            f = media_dir / path_part
            if not f.exists():
                print(f"! 交互模拟缺失，保留相对路径（单文件里打不开）：{src}")
                continue
            doc = f.read_text(encoding='utf-8')
            sim_q = f'<script>window.__SIM_QUERY__={json.dumps("?" + query)};</script>'
            if '<head>' in doc:
                doc = doc.replace('<head>', '<head>\n' + sim_q, 1)
            else:
                doc = sim_q + doc
            el['srcDoc'] = doc
            nsim += 1

    return weblec, media, nsim


def all_lessons(cards):
    """每节只保存数据和媒体，共用一套放映程序和字体。打开时只解析当前讲。"""
    registry = json.loads((APP / 'src/lib/textbook-map.json').read_text(encoding='utf-8'))
    if not cards or set(cards) != set(registry):
        raise ValueError('课堂清单和教材目录不一致，无法生成完整的离线课件。')
    # Use the same verified public headings, page order and equations as
    # the classroom. The student deck is only a bank of selected source
    # elements. Timings, captions, recordings and embedded apps stay out.
    index = json.loads(subprocess.check_output(
        ['node', 'scripts/check-teaching-slides.mjs', '--catalog'], cwd=APP))
    if set(index) != set(registry):
        raise ValueError('请核对离线课件的讲次。')
    directory, scripts = [], []
    for course, card in cards.items():
        if not re.fullmatch(r'[a-z0-9_-]+', course):
            raise ValueError(course)
        item = index[course]
        number, title = item['title'].split(' ', 1)
        material = projector_source(course)
        slides = material['slides']
        if len(slides) != len(item['topics']):
            raise ValueError(f'{course} 的页数与授课提纲不符。')
        for page in slides:
            page.update(narration='', laser=[], stepTimes={}, t_start=0, t_end=0, duration=0)
            for element in page['elements']:
                for key in ('msgs', 'src', 'srcDoc'):
                    element.pop(key, None)
        deck = dict(title=item['title'], nav=material.get('nav'), footer=material['footer'],
                    slides=slides, duration=0, subtitles=[])
        directory.append(dict(id=course, number=number, title=title, chapter=deck['footer'],
                              goal=card['goal'], pages=len(slides)))
        doc = encode(dict(deck=deck, media={}, board=item['topics'], lesson=dict(id=course, card=card)))
        scripts.append(f'<script id="lesson-{course}" type="application/json">{doc}</script>')
    scripts.append('<script>window.__WEBLEC_DIRECTORY__=' + encode(directory) + """;
    const params = new URLSearchParams(location.search);
    const selected = window.__WEBLEC_DIRECTORY__.find(item => item.id === params.get('course'));
    if (selected) {
      const item = JSON.parse(document.getElementById('lesson-' + selected.id).textContent);
      window.__WEBLEC__ = item.deck;
      window.__WEBLEC_LESSON__ = item.lesson;
      window.__WEBLEC_MEDIA__ = item.media;
      params.delete('course');
      params.delete('page');
      params.delete('frame');
      window.__WEBLEC_HOME__ = {href:'?' + params.toString() + '#' + selected.id, label:'放映目录'};
    }
    </script>""")
    return '\n'.join(scripts), sum(v['pages'] for v in directory)


def main() -> int:
    ap = argparse.ArgumentParser(description='导出单文件静态幻灯片')
    target = ap.add_mutually_exclusive_group()
    target.add_argument('--collection', action='store_true', help='将大学物理所有讲次和可搜索的目录放入同一个离线文件')
    target.add_argument('--course', default='shm', help='课程目录名（public/weblec/<课名>/），默认 shm')
    ap.add_argument('--build', action='store_true',
                    help='先执行 npm run build:slides 再打包（日常一条命令走这个）')
    ap.add_argument('--out', default=None, help='输出文件名（默认 大学物理-<标题>-幻灯片.html，放 slides-export/）')
    args = ap.parse_args()

    media_dir = WEBLEC / args.course
    if not args.collection and not (media_dir / 'weblec.json').exists():
        print(f'× 未找到课程数据 {media_dir}/weblec.json（--course 指定课程目录名）')
        return 1

    if args.build:
        r = subprocess.run('npm run build:slides', cwd=APP, shell=True)
        if r.returncode != 0:
            print('× npm run build:slides 失败')
            return 1

    html_path = DIST / 'slides.html'
    if not html_path.exists():
        print('× 未找到 dist-slides/slides.html，请先在 interactive-lecture/ 运行 npm run build:slides')
        return 1
    html = html_path.read_text(encoding='utf-8')

    # 1) 内联 JS（单 chunk，inlineDynamicImports 已保证无外部 import）
    m = re.search(r'<script type="module" crossorigin src="(\./assets/[^"]+)"></script>', html)
    if not m:
        print('× slides.html 中未找到入口 <script>，构建产物结构有变化')
        return 1
    js = (DIST / m.group(1)).read_text(encoding='utf-8')
    if '</script' in js.lower():
        js = re.sub(r'</script', r'<\\/script', js, flags=re.IGNORECASE)

    # 2) 内联 CSS（KaTeX 字体已是 data URL）
    mcss = re.search(r'<link rel="stylesheet" crossorigin href="(\./assets/[^"]+)">', html)
    if not mcss:
        print('× slides.html 中未找到 <link> 样式，构建产物结构有变化')
        return 1
    css = (DIST / mcss.group(1)).read_text(encoding='utf-8')

    card_file = APP / 'public' / 'learn' / 'lesson-cards.json'
    cards = json.loads(card_file.read_text(encoding='utf-8')) if card_file.is_file() else {}
    if args.collection:
        if '__WEBLEC_DIRECTORY__' not in js or 'ct-slide' not in js:
            print('× 请先用 --build 更新离线放映程序。')
            return 1
        inject, count = all_lessons(cards)
        summary = f'{len(cards)} 讲，{count} 页'
        title = '全课程'
    else:
        weblec, media, nsim = payload(args.course, cards)
        lesson = {'id': args.course, 'card': cards[args.course]} if args.course in cards else None
        title = weblec.get('title', '课件')
        summary = f'{len(media)} 个内联媒体、{nsim} 个内联交互模拟'
        data_json = encode(weblec)
        # 本科属于哪个目录页（同目录单文件）：幻灯片右上角「← 目录」用
        #   分析力学 → index-analysis.html；教学节段 sp1–sp8 → index-special.html；
        #   其余（大学物理课程）→ index.html
        if args.course == 'analytical-mechanics':
            home = {'href': 'index-analysis.html', 'label': '分析力学'}
        elif re.fullmatch(r'sp\d+', args.course):
            home = {'href': 'index-special.html', 'label': '教学节段专题'}
        else:
            home = {'href': 'index.html', 'label': '大学物理课程'}
        inject = ('<script>window.__WEBLEC__=' + data_json
                  + ';window.__WEBLEC_MEDIA__=' + encode(media)
                  + ';window.__WEBLEC_LESSON__=' + encode(lesson)
                  + ';window.__WEBLEC_HOME__=' + encode(home) + ';</script>')

    # 4) 拼装：数据注入在最前，保证 React 启动前可用
    html = html.replace(m.group(0), inject + '\n    <script type="module">' + js + '</script>')
    html = html.replace(mcss.group(0), '<style>' + css + '</style>')

    html = html.replace('href="./favicon.svg"', 'href="data:,"')
    out_name = args.out or f"大学物理-{title}-幻灯片.html"
    OUT_DIR.mkdir(exist_ok=True)
    out = OUT_DIR / out_name
    out.write_text(html, encoding='utf-8')
    size_mb = out.stat().st_size / 1024 / 1024
    print(f'√ 单文件幻灯片已导出：{out}')
    print(f'  大小 {size_mb:.1f} MB（含 {summary}、KaTeX 字体）')
    return 0


if __name__ == '__main__':
    sys.exit(main())
