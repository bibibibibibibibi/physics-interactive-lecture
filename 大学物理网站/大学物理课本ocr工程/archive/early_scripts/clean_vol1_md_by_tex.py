"""clean_vol1_md_by_tex.py - 对比 TEX (已清理) 和 MD 的 figures 引用，从 MD 中移除多余的公式图片"""
import pathlib, re

ROOT = pathlib.Path(__file__).parent
TEX_DIR = ROOT / "vol1" / "tex_output"
CHAPTERS_DIR = ROOT / "vol1" / "chapters"

# Step 1: 收集 TEX 中所有保留的 figure PDF stems
good_stems = set()
for tex_file in sorted(TEX_DIR.glob("0?_第*章*.tex")):
    text = tex_file.read_text(encoding="utf-8")
    for m in re.finditer(r"\\includegraphics.*\{figures/([^}]+)\.pdf\}", text):
        good_stems.add(m.group(1))

print(f"TEX 中保留的 figures: {len(good_stems)}")

# Step 2: 扫描 MD 文件，移除多余的 figures
total_removed = 0
removed_pngs = set()

for md_file in sorted(CHAPTERS_DIR.glob("*_fixed.md")):
    text = md_file.read_text(encoding="utf-8")
    lines = text.split("\n")
    modified = False

    new_lines = []
    for line in lines:
        figs = list(re.finditer(r"!\[\]\(figures/([^)]+\.png)\)", line))
        if not figs:
            new_lines.append(line)
            continue

        modified_line = line
        for m in figs:
            stem = m.group(1).replace(".png", "")
            if stem not in good_stems:
                modified_line = modified_line.replace(m.group(0), "")
                removed_pngs.add(m.group(1))
                modified = True
                total_removed += 1

        # 清理多余空格和空行
        modified_line = re.sub(r" {2,}", " ", modified_line).strip()
        if modified_line:
            new_lines.append(modified_line)

    if modified:
        cleaned = "\n".join(new_lines)
        md_file.write_text(cleaned, encoding="utf-8")
        print(f"  {md_file.name}: 已清理")
    else:
        print(f"  {md_file.name}: 无需修改")

print(f"\n从 MD 中移除: {total_removed} 个公式图片引用")
print(f"涉及 {len(removed_pngs)} 个唯一 PNG 文件")

# Step 3: 写入删除清单
out_del = ROOT / "vol1" / "formula_pngs_to_delete.txt"
with open(out_del, "w", encoding="utf-8") as f:
    for png in sorted(removed_pngs):
        f.write(f"{png}\n")
print(f"\n待删除 PNG 清单: {out_del}")

# Step 4: 统计磁盘文件
figures_src = ROOT / "vol1" / "figures_src"
chapters_figures = ROOT / "vol1" / "chapters" / "figures"
tex_figures = ROOT / "vol1" / "tex_output" / "figures"

disk_count = 0
for png in removed_pngs:
    stem = png.replace(".png", "")
    for d in [figures_src, chapters_figures, tex_figures]:
        for ext in [".pdf", ".png"]:
            f = d / (stem + ext)
            if f.exists():
                disk_count += 1

print(f"磁盘上待删除: {disk_count} 个文件 (PDF+PNG)")
print(f"  figures_src/: PDF+PNG")
print(f"  chapters/figures/: PNG")
print(f"  tex_output/figures/: PDF")
