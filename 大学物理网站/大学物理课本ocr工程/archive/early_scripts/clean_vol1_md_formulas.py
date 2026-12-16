"""clean_vol1_md_formulas.py - 从 _fixed.md 中移除被错误矢量化的公式图片
与 clean_vol1_tex_formulas.py 配合使用
"""

import pathlib, re

ROOT = pathlib.Path(__file__).parent
CHAPTERS_DIR = ROOT / "vol1" / "chapters"
DELETE_LIST = ROOT / "vol1" / "formula_pdfs_to_delete.txt"

if not DELETE_LIST.exists():
    print("请先运行 clean_vol1_tex_formulas.py")
    exit(1)

# 读取要删除的 PDF 列表, 转换为 PNG 名称 (MD 中用 .png)
pdfs_to_delete = set()
for line in DELETE_LIST.read_text().split("\n"):
    line = line.strip()
    if line and line.endswith(".pdf"):
        pdfs_to_delete.add(line.replace(".pdf", ".png"))

print(f"待删除 figures/: {len(pdfs_to_delete)} 个")

for md_file in sorted(CHAPTERS_DIR.glob("*_fixed.md")):
    text = md_file.read_text(encoding="utf-8")
    lines = text.split("\n")
    modified = False

    new_lines = []
    for line in lines:
        has_fig = bool(re.search(r"!\[\]\(figures/[^)]+\.png\)", line))
        if has_fig:
            modified_line = line
            for m in re.finditer(r"!\[\]\(figures/([^)]+\.png)\)", line):
                fn = m.group(1)
                if fn in pdfs_to_delete:
                    modified_line = modified_line.replace(m.group(0), "")
                    modified = True
            modified_line = re.sub(r" +", " ", modified_line).strip()
            if modified_line:
                new_lines.append(modified_line)
            continue
        new_lines.append(line)

    if modified:
        cleaned = "\n".join(new_lines)
        md_file.write_text(cleaned, encoding="utf-8")
        print(f"  {md_file.name}: 已清理")
    else:
        print(f"  {md_file.name}: 无需修改")

# 统计要删除的磁盘文件
figures_dirs = [
    ROOT / "vol1" / "figures_src",
    ROOT / "vol1" / "chapters" / "figures",
]

total = 0
for d in figures_dirs:
    if d.exists():
        for pdf_name in pdfs_to_delete:
            pdf_file = d / (pdf_name.replace(".png", ".pdf"))
            png_file = d / pdf_name
            for f in [pdf_file, png_file]:
                if f.exists():
                    total += 1

print(f"\n磁盘上待删除文件: {total} 个")
print("可手动删除, 或运行:")
for pdf in sorted(pdfs_to_delete):
    print(f"  del vol1\\figures_src\\{pdf.replace('.png', '.pdf')}")
    print(f"  del vol1\\chapters\\figures\\{pdf}")
