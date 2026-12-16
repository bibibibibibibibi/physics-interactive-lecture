# -*- coding: utf-8 -*-
"""Extract referenced images with context from fixed md files."""
import re, glob, json

records = []
for md in sorted(glob.glob('chapters/0*_fixed.md')):
    chapter = md.replace('\\', '/').split('/')[-1]
    with open(md, 'r', encoding='utf-8') as f:
        lines = f.readlines()
    for i, line in enumerate(lines):
        for m in re.finditer(r'!\[\]\((images/[^)]+)\)', line):
            img = m.group(1)
            # gather context: up to 3 lines before and 2 after, stripped
            ctx_before = [l.strip() for l in lines[max(0,i-4):i] if l.strip()]
            ctx_after = [l.strip() for l in lines[i+1:i+3] if l.strip()]
            records.append({
                'chapter': chapter,
                'line': i+1,
                'image': img,
                'before': ctx_before[-3:],
                'after': ctx_after[:2],
            })

# dedupe by image name, keep first occurrence w/ context
seen = {}
for r in records:
    seen.setdefault(r['image'], r)

with open('image_worklist.json', 'w', encoding='utf-8') as f:
    json.dump(list(seen.values()), f, ensure_ascii=False, indent=1)
print(f"total refs: {len(records)}, unique images: {len(seen)}")
