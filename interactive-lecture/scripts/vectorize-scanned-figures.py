#!/usr/bin/env python3
"""Trace reviewed line-art scans to standalone TikZ and SVG with no embedded images.

The manifest is a JSON array of objects with an input path, an output name
without an extension, and an explicit mode (mono, gray, or color). Paths are
relative to the working directory. Review the input images before including
them: photographs, experimental images and halftones need their raster data.
"""

import argparse
from concurrent.futures import ProcessPoolExecutor
from hashlib import sha256
import json
from pathlib import Path, PurePosixPath
import re
import shutil
import subprocess
import sys
import xml.etree.ElementTree as ET

import numpy as np
from PIL import Image, ImageFilter


def layers(rgb, mode, threshold):
    p = rgb.astype(np.float32)
    luminance = .2126 * p[:, :, 0] + .7152 * p[:, :, 1] + .0722 * p[:, :, 2]
    if mode == 'mono':
        return [(tuple([25] * 3), luminance < threshold)]
    if mode == 'gray':
        # Nested masks preserve gray regions as well as dark labels and outlines.
        return [(tuple([value] * 3), luminance < limit)
                for value, limit in [(190, threshold), (113, .74 * threshold), (25, .44 * threshold)]]

    hue = np.asarray(Image.fromarray(rgb).convert('HSV'))[:, :, 0].astype(np.int16)
    chroma = p.max(axis=2) - p.min(axis=2)
    colored = (chroma > 30) & (luminance < 245) & (luminance > 46)
    hue_groups = ((hue + 16) // 32) % 8
    # Steps in anti-aliasing should not split a thin stroke into many colors.
    masks = [(luminance < threshold) & ~colored]
    masks.extend(colored & (hue_groups == group) for group in range(8))
    result = []
    for region in masks:
        if not region.any():
            continue
        tones = luminance[region]
        dark_ink = rgb[region][tones <= np.quantile(tones, .45)]
        color = tuple(map(int, np.median(dark_ink, axis=0).round()))
        result.append((color, region))
    return result


def outline(mask):
    """Walk directed pixel boundaries, keeping filled pixels to the right."""
    height, width = mask.shape
    stride = width + 1
    padded = np.pad(mask, 1, constant_values=False)
    neighbors = (padded[:-2, 1:-1], padded[1:-1, 2:], padded[2:, 1:-1], padded[1:-1, :-2])
    origins = (0, 1, stride + 1, stride)
    step = (1, stride, -1, -stride)
    outgoing = {}
    for direction, neighbor in enumerate(neighbors):
        y, x = np.nonzero(mask & ~neighbor)
        for vertex in (y * stride + x + origins[direction]).tolist():
            outgoing[vertex] = outgoing.get(vertex, 0) | (1 << direction)

    while outgoing:
        origin, available = next(iter(outgoing.items()))
        direction = (available & -available).bit_length() - 1
        vertex = origin
        vertices = [origin]
        while True:
            available = outgoing[vertex] ^ (1 << direction)
            if available:
                outgoing[vertex] = available
            else:
                del outgoing[vertex]
            vertex += step[direction]
            if vertex == origin:
                break
            available = outgoing[vertex]
            # At a diagonal contact, keep both pixel regions separate.
            right = (direction + 1) % 4
            left = (direction - 1) % 4
            next_direction = right if available & (1 << right) else direction if available & (1 << direction) else left
            if direction != next_direction:
                vertices.append(vertex)
            direction = next_direction
        yield [(vertex % stride, height - vertex // stride) for vertex in vertices]


def signed_double_area(points):
    return sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(points, points[1:] + points[:1]))


def bounds(points):
    x, y = zip(*points)
    return min(x), min(y), max(x), max(y)


def inside(point, polygon):
    x, y = point
    hits = 0
    for (x0, y0), (x1, y1) in zip(polygon, polygon[1:] + polygon[:1]):
        if (y0 > y) != (y1 > y) and x < x0 + (x1 - x0) * (y - y0) / (y1 - y0):
            hits += 1
    return bool(hits % 2)


def components(mask, min_area, tolerance):
    outer, inner = [], []
    for contour in outline(mask):
        area = signed_double_area(contour)
        if len(contour) < 3 or abs(area) < 2 * min_area:
            continue
        (outer if area < 0 else inner).append((abs(area), bounds(contour), contour))
    outer.sort(key=lambda entry: entry[0])
    groups = [[contour] for _, _, contour in outer]
    for area, (left, top, right, bottom), hole in inner:
        # Attach a hole to the innermost surrounding outline. Allow islands
        # inside a hole to remain independent filled components.
        for index, (outer_area, (x0, y0, x1, y1), contour) in enumerate(outer):
            if (outer_area > area and x0 <= left and y0 <= top and x1 >= right and y1 >= bottom
                    and inside(hole[0], contour)):
                groups[index].append(hole)
                break
    return [[smooth_contour(contour, tolerance) for contour in group] for group in groups]


def simplify_segment(points, tolerance):
    """Simplify an open contour with a bounded distance from its edge."""
    if len(points) < 3:
        return points
    kept = {0, len(points) - 1}
    stack = [(0, len(points) - 1)]
    tolerance2 = tolerance * tolerance
    while stack:
        start, end = stack.pop()
        x, y = points[start]
        dx, dy = points[end][0] - x, points[end][1] - y
        length2 = dx * dx + dy * dy
        maximum = tolerance2 * length2
        split = None
        for index in range(start + 1, end):
            u, v = points[index][0] - x, points[index][1] - y
            distance = (dx * v - dy * u) ** 2
            if distance > maximum:
                maximum, split = distance, index
        if split is not None:
            kept.add(split)
            stack.extend([(start, split), (split, end)])
    return [points[index] for index in sorted(kept)]


def smooth_contour(points, tolerance):
    if len(points) < 5:
        return points
    x0, y0 = points[0]
    far = max(range(1, len(points)), key=lambda i: (points[i][0] - x0) ** 2 + (points[i][1] - y0) ** 2)
    first = simplify_segment(points[:far + 1], tolerance)
    last = simplify_segment(points[far:] + points[:1], tolerance)
    simplified = first[:-1] + last[:-1]
    return simplified if len(simplified) >= 3 else points


def tikz(input_label, width, height, traced):
    unit = min(.7, 560 / max(width, height))
    lines = [
        '% Coordinates traced from ' + input_label.replace('\n', ' '),
        r'\documentclass[tikz,border=0pt]{standalone}',
        r'\makeatletter',
        r'\def\scan@svgdriver{pgfsys-dvisvgm.def}',
        r'\ifx\pgfsysdriver\scan@svgdriver',
        r'  % Stream the same vector paths directly to the PGF SVG driver.',
        r'  \def\scanmove#1#2{M#1 #2 }',
        r'  \def\scanline#1#2{L#1 #2 }',
        r'  \def\scanclose{Z }',
        r'  \def\scanpath#1#2{\pgfsys@invoke{<path fill="\##1" stroke="none" fill-rule="evenodd" d="#2"/>}}',
        r'\else',
        r'  \def\scanmove#1#2{\pgfpathmoveto{\pgfpoint{#1pt}{#2pt}}}',
        r'  \def\scanline#1#2{\pgfpathlineto{\pgfpoint{#1pt}{#2pt}}}',
        r'  \def\scanclose{\pgfpathclose}',
        r'  \def\scanpath#1#2{\definecolor{scanink}{HTML}{#1}\pgfsetfillcolor{scanink}\pgfseteorule#2\pgfusepath{fill}}',
        r'\fi',
        r'\makeatother',
        r'\begin{document}',
        rf'\begin{{tikzpicture}}[x={unit:.6f}pt,y={unit:.6f}pt]',
        rf'\path[use as bounding box] (0,0) rectangle ({width},{height});',
    ]
    for color, groups in traced:
        ink = ''.join(f'{channel:02X}' for channel in color)
        for group in groups:
            lines.append(rf'\scanpath{{{ink}}}{{')
            for contour in group:
                x, y = contour[0]
                nodes = [rf'\scanmove{{{unit*x:.4f}}}{{{unit*y:.4f}}}']
                nodes.extend(rf'\scanline{{{unit*x:.4f}}}{{{unit*y:.4f}}}' for x, y in contour[1:])
                nodes.append(r'\scanclose')
                lines.extend(''.join(nodes[start:start + 18]) + '%' for start in range(0, len(nodes), 18))
            lines.append('}')
    lines.extend([r'\end{tikzpicture}', r'\end{document}', ''])
    return '\n'.join(lines)


def run(command, directory, log):
    with log.open('w', encoding='utf-8') as output:
        result = subprocess.run(command, cwd=directory, stdout=output, stderr=subprocess.STDOUT, check=False)
    if result.returncode:
        raise ValueError(f'{command[0]} exited with code {result.returncode}; see {log}')


def prepare(entry, out):
    input_file = Path(entry['input']).resolve(strict=True)
    name = PurePosixPath(entry['name'])
    mode = entry['mode']
    threshold = entry.get('threshold', {'mono': 192, 'gray': 224, 'color': 215}[mode])
    tolerance = entry.get('tolerance', .55 if mode == 'color' else .7)
    min_area = entry.get('min_area', 1 if mode == 'color' else 5)
    median = entry.get('median', 0)
    if (not 40 <= threshold <= 249 or not 0 <= tolerance <= 1.5 or not 0 <= min_area <= 40
            or median not in {0, 3, 5}):
        raise ValueError('The threshold, tolerance, min_area or median filter is out of range')
    with Image.open(input_file) as opened:
        alpha = opened.convert('RGBA')
        canvas = Image.new('RGBA', alpha.size, 'white')
        canvas.alpha_composite(alpha)
        canvas = canvas.convert('RGB')
        if median:
            canvas = canvas.filter(ImageFilter.MedianFilter(median))
        rgb = np.asarray(canvas)
    height, width = rgb.shape[:2]
    traced = [(color, components(mask, min_area, tolerance)) for color, mask in layers(rgb, mode, threshold)]
    if not any(contours for _, contours in traced):
        raise ValueError('Tracing produced no line art')

    build = out / 'build' / name
    build.mkdir(parents=True, exist_ok=True)
    tex = (out / 'tex' / name).with_suffix('.tex')
    svg = (out / 'svg' / name).with_suffix('.svg')
    tex.parent.mkdir(parents=True, exist_ok=True)
    svg.parent.mkdir(parents=True, exist_ok=True)
    tex.write_text(tikz(entry['input'], width, height, traced), encoding='utf-8')
    # PGF's dedicated SVG driver emits SVG specials in the XDV stream.
    run(['xelatex', '-no-pdf', '-no-shell-escape', '-halt-on-error', '-interaction=nonstopmode',
         '-file-line-error', '-jobname=figure', '-output-directory=' + str(build),
         rf'\def\pgfsysdriver{{pgfsys-dvisvgm.def}}\input{{{tex.name}}}'], tex.parent, build / 'latex-output.log')
    staged = build / 'figure.svg'
    run(['dvisvgm', '--no-fonts', '--exact-bbox', '--precision=4', '--page=1', '--output=' + str(staged),
         str(build / 'figure.xdv')], build, build / 'svg-output.log')
    root = ET.parse(staged).getroot()
    tags = {element.tag.rsplit('}', 1)[-1] for element in root.iter()}
    if not root.attrib.get('viewBox') or 'path' not in tags or tags & {'image', 'text', 'foreignObject', 'font'}:
        raise ValueError('Unexpected bitmap, text or missing vector paths in SVG export')
    shutil.copyfile(staged, svg)
    return {**entry, 'size': [width, height], 'sha256': sha256(input_file.read_bytes()).hexdigest(),
            'source': str(tex.relative_to(out)), 'svg': str(svg.relative_to(out)),
            'contours': sum(len(group) for _, groups in traced for group in groups)}


def build(job):
    entry, out = job
    try:
        return prepare(entry, out)
    except (OSError, ValueError, ET.ParseError) as error:
        return {**entry, 'error': str(error)}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--manifest', type=Path, required=True)
    parser.add_argument('--out', type=Path, required=True)
    parser.add_argument('--workers', type=int, default=4)
    args = parser.parse_args()
    entries = json.loads(args.manifest.read_text(encoding='utf-8'))
    if not isinstance(entries, list) or not entries:
        parser.error('The manifest must contain at least one figure')
    if args.workers < 1:
        parser.error('--workers must be at least 1')
    seen = set()
    for entry in entries:
        if (not isinstance(entry, dict) or not isinstance(entry.get('name'), str)
                or not re.fullmatch(r'[a-z0-9][a-z0-9-]*(?:/[a-z0-9][a-z0-9-]*)*', entry['name'])
                or not isinstance(entry.get('input'), str) or entry.get('mode') not in {'mono', 'gray', 'color'}):
            parser.error('Each figure needs an input path, a unique extensionless name, and a supported mode')
        if entry['name'] in seen:
            parser.error('Duplicate output name: ' + entry['name'])
        seen.add(entry['name'])
    args.out.mkdir(parents=True, exist_ok=True)
    out = args.out.resolve()
    with ProcessPoolExecutor(max_workers=args.workers) as workers:
        results = list(workers.map(build, ((entry, out) for entry in entries)))
    (out / 'manifest.json').write_text(json.dumps(results, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    failed = [result for result in results if 'error' in result]
    for result in failed:
        print(f"{result['name']}: {result['error']}", file=sys.stderr)
    print(f'{len(results) - len(failed)}/{len(results)} figures traced and exported to {out}')
    return bool(failed)


if __name__ == '__main__':
    sys.exit(main())
