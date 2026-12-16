"""split_chapters.py - Split physics_vol1_final.md into per-chapter files.

Usage:
    python split_chapters.py
    python split_chapters.py -i physics_vol2_final.md -o chapters_vol2
"""
import re, pathlib, argparse

parser = argparse.ArgumentParser()
parser.add_argument("-i", "--input", default="physics_vol1_final.md")
parser.add_argument("-o", "--output", default="chapters")
args = parser.parse_args()

SRC = pathlib.Path(args.input)
OUT = pathlib.Path(args.output)
OUT.mkdir(exist_ok=True)

text = SRC.read_text(encoding="utf-8")
lines = text.split("\n")

# Find all chapter headings
chapters = []  # (line_num, title, clean_name)
for i, line in enumerate(lines):
    m = re.match(r"^##\s*(第[一二三四五六七八九十百]+章\s*.+)", line)
    if m:
        title = m.group(1).strip()
        # Skip the duplicate TOC at the end (章名中间有空格，如 "第 一 章")
        if re.search(r"第\s+[一二三四五六七八九十]+\s+章", title):
            continue
        chapters.append((i, title))

print(f"Found {len(chapters)} chapters:")
for idx, (line_num, title) in enumerate(chapters):
    print(f"  L{line_num+1}: {title}")

# Split
# Front matter (before first chapter)
if chapters:
    first_chap = chapters[0][0]
    front = "\n".join(lines[:first_chap])
    if front.strip():
        (OUT / "00_前言.md").write_text(front, encoding="utf-8")
        print(f"\nSaved: 00_前言.md ({len(front)} chars)")

# Each chapter
for idx, (start, title) in enumerate(chapters):
    end = chapters[idx + 1][0] if idx + 1 < len(chapters) else len(lines)
    content = "\n".join(lines[start:end])

    # Build filename: 01_第一章_质点运动学.md
    num = re.search(r"第([一二三四五六七八九十百]+)章", title)
    num_str = num.group(1) if num else str(idx + 1)

    def cn_to_int(s):
        """Convert Chinese numeral to int: 一->1, 十一->11, etc."""
        m = {"一":1,"二":2,"三":3,"四":4,"五":5,"六":6,"七":7,"八":8,"九":9,"十":10}
        if s in m:
            return m[s]
        if s.startswith("十"):
            return 10 + m.get(s[1:], 0)
        return 0

    prefix = f"{cn_to_int(num_str):02d}" if cn_to_int(num_str) else f"{idx+1:02d}"
    fname = f"{prefix}_{title.replace(' ', '_')}.md"

    (OUT / fname).write_text(content, encoding="utf-8")
    print(f"Saved: {fname} ({len(content)} chars, ~{end-start} lines)")

# Back matter (after last chapter)
if chapters:
    last_chap_end = chapters[-1][0]
    # Find where the actual back matter starts (skip duplicate TOC)
    back_start = last_chap_end
    for i in range(last_chap_end, len(lines)):
        if lines[i].startswith("## 第") and re.search(r"第\s+[一二三四五六七八九十]+\s+章", lines[i]):
            back_start = i
            break
    if back_start > last_chap_end:
        back = "\n".join(lines[back_start:])
        (OUT / "99_附录.md").write_text(back, encoding="utf-8")
        print(f"Saved: 99_附录.md ({len(back)} chars)")

print(f"\nDone! Output: {OUT}/")
