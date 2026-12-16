"""classify_vol2_images.py - 按文件大小粗筛图片类型，生成分类清单"""
import pathlib, re, collections, json

ROOT = pathlib.Path(__file__).parent
IMAGES = ROOT / "vol2" / "images_vol2"
MD = ROOT / "vol2" / "physics_vol2_final.md"

# Read md to map image -> chapter context
text = MD.read_text(encoding="utf-8")
lines = text.split("\n")
current_chapter = "前言"
img_context = {}  # filename -> (chapter, context_line)
for i, line in enumerate(lines):
    m = re.match(r"^##\s*(第[一二三四五六七八九十百]+章\s*.+)", line)
    if m:
        current_chapter = m.group(1).strip()
    for m in re.finditer(r"!\[\]\(images_vol2/([^)]+)\)", line):
        fn = m.group(1)
        # Get surrounding context (line before and after)
        ctx_before = lines[i-1].strip()[:80] if i > 0 else ""
        ctx_line = line[:120]
        img_context[fn] = (current_chapter, ctx_before, ctx_line)

# Scan all images
images = sorted(IMAGES.glob("*.jpg"))
print(f"总图片文件: {len(images)}")

# Classify by size
S_SMALL = 15 * 1024   # <15KB = likely formula/text snippet
M_MEDIUM = 50 * 1024  # 15-50KB = uncertain
# >50KB = likely figure

small = []
medium = []
large = []
unreferenced = []

for img in images:
    sz = img.stat().st_size
    info = {
        "file": img.name,
        "size_kb": sz / 1024,
        "size_bytes": sz,
    }
    if img.name in img_context:
        ch, ctx_before, ctx_line = img_context[img.name]
        info["chapter"] = ch
        info["context"] = ctx_line[:100]
        info["context_before"] = ctx_before
    else:
        info["chapter"] = "(未引用)"
        info["context"] = ""
        info["context_before"] = ""
        unreferenced.append(info)

    if sz < S_SMALL:
        small.append(info)
    elif sz < M_MEDIUM:
        medium.append(info)
    else:
        large.append(info)

print(f"\n按大小分类:")
print(f"  <15KB (公式/文字截图): {len(small)} 张 (跳过)")
print(f"  15-50KB (待定):       {len(medium)} 张")
print(f"  >50KB (可能插图):     {len(large)} 张")
print(f"  其中未引用:           {len(unreferenced)} 张")

# Print by chapter for large images
by_ch = collections.defaultdict(list)
for info in large:
    by_ch[info.get("chapter", "?")].append(info)

print(f"\n>50KB 按章节分布:")
for ch in sorted(by_ch.keys()):
    print(f"  {ch}: {len(by_ch[ch])} 张")

# Write detailed CSV for large images
out = ROOT / "vol2" / "images_to_vectorize.csv"
with open(out, "w", encoding="utf-8-sig") as f:
    f.write("分类,文件名,大小KB,章节,上下文\n")
    for info in large:
        f.write(f"V,{info['file']},{info['size_kb']:.1f},{info['chapter']},\"{info.get('context','')}\"\n")
    for info in medium:
        f.write(f"M,{info['file']},{info['size_kb']:.1f},{info['chapter']},\"{info.get('context','')}\"\n")

print(f"\n详细清单: {out}")
print(f"下一步: 查看 large 图片确认哪些是真正的线稿插图")
