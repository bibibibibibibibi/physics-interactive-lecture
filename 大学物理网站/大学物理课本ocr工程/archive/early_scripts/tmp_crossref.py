import re

with open(r'C:\Users\Administrator\Desktop\大学物理课本ocr工程\IMAGES_REDRAW_PLAN.md', 'r', encoding='utf-8') as f:
    plan = f.read()

with open(r'C:\Users\Administrator\Desktop\大学物理课本ocr工程\chapters\04_第四章_刚体转动和流体运动_fixed.md', 'r', encoding='utf-8') as f:
    md = f.read()

plan_hashes = []
for line in plan.split('\n'):
    if '| V |' in line and 'ch04' in line and '[ ]' in line:
        m = re.search(r'`([0-9a-f]+_[0-9a-f]+)', line)
        if m:
            plan_hashes.append(m.group(1))

md_hashes = re.findall(r'images/pages_(\d+_\d+)_([0-9a-f]+)\.jpg', md)

print(f"Plan hashes: {len(plan_hashes)}, MD images: {len(md_hashes)}")
print()
for ph in plan_hashes[:15]:
    prefix, trunc = ph.split('_')
    for pages, full_hash in md_hashes:
        if full_hash.startswith(trunc):
            print(f"{ph} -> pages_{pages}_{full_hash}")
            break
    else:
        print(f"{ph} -> NOT FOUND")
