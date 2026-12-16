"""analyze_vol2_images.py - 统计+修复+分类下册图片"""
import re, pathlib, collections

ROOT = pathlib.Path(__file__).parent
MD = ROOT / "vol2" / "physics_vol2_final.md"
IMAGES_DIR = ROOT / "vol2" / "images_vol2"

text = MD.read_text(encoding="utf-8")
lines = text.split("\n")

# --- 1. Extract all image references ---
img_refs = []  # (line_num, chapter, filename)
current_chapter = "前言"
for i, line in enumerate(lines):
    m = re.match(r"^##\s*(第[一二三四五六七八九十百]+章\s*.+)", line)
    if m:
        current_chapter = m.group(1).strip()
    for m in re.finditer(r"!\[\]\(([^)]+)\)", line):
        path = m.group(1)
        # Extract just the filename
        filename = path.replace("\\", "/").split("/")[-1]
        img_refs.append((i, current_chapter, filename))

# --- 2. Count unique images ---
all_filenames = [r[2] for r in img_refs]
unique = sorted(set(all_filenames))
by_chapter = collections.defaultdict(set)
for _, ch, fn in img_refs:
    by_chapter[ch].add(fn)

print(f"图片引用总数: {len(img_refs)}")
print(f"唯一图片数: {len(unique)}")
print(f"images_vol2/ 实际文件数: {len(list(IMAGES_DIR.glob('*.jpg')))}")
print()
for ch in sorted(by_chapter.keys()):
    print(f"  {ch}: {len(by_chapter[ch])} 张")

# --- 3. Fix absolute paths to relative ---
old_root = r"C:\Users\Administrator\Desktop\大学物理课本ocr工程\images_vol2"
alt_root = r"C:\\Users\\Administrator\\Desktop\\大学物理课本ocr工程\\images_vol2"

fixed_text = text.replace(f"{old_root}/", "images_vol2/")
fixed_text = fixed_text.replace(f"{alt_root}\\", "images_vol2/")
# Also fix any remaining absolute Windows paths with backslash-separated dirs
fixed_text = re.sub(
    r"C:\\Users\\Administrator\\Desktop\\大学物理课本ocr工程\\images_vol2\\",
    "images_vol2/", fixed_text
)

# Check if anything changed
if fixed_text != text:
    MD.write_text(fixed_text, encoding="utf-8")
    print(f"\n已修复图片路径: 绝对路径 → 相对路径 (images_vol2/...)")
else:
    print(f"\n图片路径无需修复（已是相对路径）")

# --- 4. Write image inventory ---
out = ROOT / "vol2" / "images_vol2_inventory.md"
with open(out, "w", encoding="utf-8") as f:
    f.write(f"# 下册图片清单\n\n")
    f.write(f"- 引用总数: {len(img_refs)}\n")
    f.write(f"- 唯一图片: {len(unique)}\n")
    f.write(f"- 实际文件: {len(list(IMAGES_DIR.glob('*.jpg')))}\n\n")
    f.write(f"## 按章节分布\n\n")
    for ch in sorted(by_chapter.keys()):
        f.write(f"### {ch} ({len(by_chapter[ch])} 张)\n\n")
        for fn in sorted(by_chapter[ch]):
            f.write(f"- [ ] `{fn}`\n")
        f.write("\n")

print(f"\n输出清单: vol2/images_vol2_inventory.md")
