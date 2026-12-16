"""triage_vol1_images.py - 分类上册图片, 处理 md 和 tex 文件

vol1 结构特点:
- _fixed.md 文件已被 VSCode Claude 部分处理: figures/xxx.png 是矢量化的, images/xxx.jpg 待清理
- tex 文件中: figures/xxx.pdf 是矢量化的, images/xxx.jpg 待清理
- 图片在 vol1/images/, vol1/chapters/images/, vol1/tex_output/images/ 三个位置有副本

策略(与 vol2 相同):
1. 从每个"图X-X"标题往回查找关联的图片 → 真实插图,保留
2. 其余 images/xxx.jpg → 公式/空白截图,删除
3. figures/xxx.png 和 figures/xxx.pdf → 已矢量化,保留
"""

import pathlib, re, collections

ROOT = pathlib.Path(__file__).parent
CHAPTERS_DIR = ROOT / "vol1" / "chapters"
TEX_DIR = ROOT / "vol1" / "tex_output"
IMAGES_DIRS = [
    ROOT / "vol1" / "images",
    ROOT / "vol1" / "chapters" / "images",
    ROOT / "vol1" / "tex_output" / "images",
]

# ============================================================
# 1. 处理 _fixed.md 文件
# ============================================================
all_md_kept = set()      # images/xxx.jpg that are figures
all_md_deleted = set()   # images/xxx.jpg that are formula/blank
all_md_figures = set()   # figures/xxx.png (already vectorized)

for md_file in sorted(CHAPTERS_DIR.glob("*_fixed.md")):
    text = md_file.read_text(encoding="utf-8")
    lines = text.split("\n")
    ch_name = md_file.stem.replace("_fixed", "")

    # 找到所有图标题行
    fig_caption_lines = set()
    for i, line in enumerate(lines):
        stripped = line.strip()
        if re.match(r"^图\s*\d", stripped):
            fig_caption_lines.add(i)

    # 找到所有图片引用
    line_to_images = collections.defaultdict(list)
    for i, line in enumerate(lines):
        # figures/xxx.png (已矢量化)
        for m in re.finditer(r"!\[\]\(figures/([^)]+\.png)\)", line):
            all_md_figures.add(m.group(1))
        # images/xxx.jpg (待清理)
        for m in re.finditer(r"!\[\]\(images/([^)]+\.jpg)\)", line):
            line_to_images[i].append(("images", m.group(1)))

    # 从图标题往回查找关联的 images/xxx.jpg
    kept_in_chapter = set()
    for cap_line in sorted(fig_caption_lines):
        for lookback in range(1, 11):
            check_line = cap_line - lookback
            if check_line < 0:
                break
            if check_line in line_to_images:
                for img_type, fn in line_to_images[check_line]:
                    if img_type == "images":
                        kept_in_chapter.add(fn)

            stripped = lines[check_line].strip()
            if stripped and check_line not in line_to_images:
                if not re.match(r"^\([a-c]\)\s*$", stripped):
                    break

    # 分类所有 images/xxx.jpg
    for i, line in enumerate(lines):
        for m in re.finditer(r"!\[\]\(images/([^)]+\.jpg)\)", line):
            fn = m.group(1)
            if fn in kept_in_chapter:
                all_md_kept.add(fn)
            else:
                # 额外检查: 下一行是否紧跟子图标记(a)(b)或图标题
                next_line = lines[i+1].strip() if i+1 < len(lines) else ""
                next2 = lines[i+2].strip() if i+2 < len(lines) else ""
                if re.match(r"^\([a-c]\)\s*$", next_line) or re.match(r"^图\s*\d", next_line):
                    all_md_kept.add(fn)
                elif re.match(r"^\([a-c]\)\s*$", next2) or re.match(r"^图\s*\d", next2):
                    all_md_kept.add(fn)
                else:
                    all_md_deleted.add(fn)

    # 在该文件中删除公式图片引用
    new_lines = []
    for i, line in enumerate(lines):
        has_images_ref = bool(re.search(r"!\[\]\(images/([^)]+\.jpg)\)", line))
        if has_images_ref:
            # 移除要删除的图片引用
            modified = line
            for m in re.finditer(r"!\[\]\(images/([^)]+\.jpg)\)", line):
                fn = m.group(1)
                if fn not in all_md_kept:
                    modified = modified.replace(m.group(0), "")
            modified = re.sub(r" +", " ", modified).strip()
            if modified:
                new_lines.append(modified)
            continue
        new_lines.append(line)

    cleaned = "\n".join(new_lines)
    if cleaned != text:
        md_file.write_text(cleaned, encoding="utf-8")
        removed = len(lines) - len(new_lines)
        print(f"  MD {ch_name}: 删除 {removed} 行公式图片引用")
    else:
        print(f"  MD {ch_name}: 无需修改")

print(f"\nMD 统计:")
print(f"  已矢量化 (figures/): {len(all_md_figures)} 个")
print(f"  保留插图 (images/): {len(all_md_kept)} 个")
print(f"  删除公式 (images/): {len(all_md_deleted)} 个")

# ============================================================
# 2. 处理 .tex 文件
# ============================================================
all_tex_kept = set()
all_tex_deleted = set()
all_tex_figures = set()

for tex_file in sorted(TEX_DIR.glob("*.tex")):
    if tex_file.name == "physics_vol1.tex":
        continue  # 跳过主文档

    text = tex_file.read_text(encoding="utf-8")
    lines = text.split("\n")

    # 找到所有 \caption{图...} 行
    fig_caption_lines = set()
    for i, line in enumerate(lines):
        if re.search(r"\\caption\{图", line):
            fig_caption_lines.add(i)

    # 找到所有 \includegraphics
    line_to_images = collections.defaultdict(list)
    for i, line in enumerate(lines):
        # figures/xxx.pdf (已矢量化)
        for m in re.finditer(r"\\includegraphics.*\{figures/([^}]+\.pdf)\}", line):
            all_tex_figures.add(m.group(1))
        # images/xxx.jpg
        for m in re.finditer(r"\\includegraphics.*\{images/([^}]+\.jpg)\}", line):
            line_to_images[i].append(("images", m.group(1)))

    # 从 caption 往回查找
    kept_in_chapter = set()
    for cap_line in sorted(fig_caption_lines):
        for lookback in range(1, 11):
            check_line = cap_line - lookback
            if check_line < 0:
                break
            if check_line in line_to_images:
                for img_type, fn in line_to_images[check_line]:
                    if img_type == "images":
                        kept_in_chapter.add(fn)

            stripped = lines[check_line].strip()
            # tex 中, 遇到 \label, \caption, \end, \begin 停止回溯
            if stripped and check_line not in line_to_images:
                if re.match(r"^\\(label|caption|end|begin|section)", stripped):
                    break
                if not re.match(r"^\([a-c]\)", stripped):
                    break

    # 分类
    for i, line in enumerate(lines):
        for m in re.finditer(r"\\includegraphics.*\{images/([^}]+\.jpg)\}", line):
            fn = m.group(1)
            if fn in kept_in_chapter:
                all_tex_kept.add(fn)
            else:
                all_tex_deleted.add(fn)

    # 删除公式图片引用
    new_lines = []
    for i, line in enumerate(lines):
        has_images = bool(re.search(r"\\includegraphics.*\{images/([^}]+\.jpg)\}", line))
        if has_images:
            modified = line
            for m in re.finditer(r"\\includegraphics.*\{images/([^}]+\.jpg)\}", line):
                fn = m.group(1)
                if fn not in all_tex_kept:
                    modified = modified.replace(m.group(0), "")
            modified = modified.strip()
            if modified:
                new_lines.append(modified)
            continue
        new_lines.append(line)

    cleaned = "\n".join(new_lines)
    if cleaned != text:
        tex_file.write_text(cleaned, encoding="utf-8")
        removed = len(lines) - len(new_lines)
        print(f"  TEX {tex_file.name}: 删除 {removed} 行公式图片引用")
    else:
        print(f"  TEX {tex_file.name}: 无需修改")

print(f"\nTEX 统计:")
print(f"  已矢量化 (figures/): {len(all_tex_figures)} 个")
print(f"  保留插图 (images/): {len(all_tex_kept)} 个")
print(f"  删除公式 (images/): {len(all_tex_deleted)} 个")

# ============================================================
# 3. 汇总待删除的图片
# ============================================================
# 所有被引用的 images/xxx.jpg
all_referenced = all_md_kept | all_md_deleted | all_tex_kept | all_tex_deleted

# 需要保留的 images/xxx.jpg
all_kept = all_md_kept | all_tex_kept

# 需要删除的 images/xxx.jpg (在所有文件中都不被保留)
all_deleted = (all_md_deleted | all_tex_deleted) - all_kept

print(f"\n图片汇总:")
print(f"  唯一引用 images/: {len(all_referenced)}")
print(f"  保留: {len(all_kept)}")
print(f"  删除: {len(all_deleted)}")

# 扫描所有图片目录, 找出未引用的图片
all_disk_images = {}
for img_dir in IMAGES_DIRS:
    if img_dir.exists():
        for img in img_dir.glob("*.jpg"):
            fn = img.name
            sz = img.stat().st_size
            all_disk_images[fn] = all_disk_images.get(fn, []) + [str(img)]

# 未引用的图片也加入删除列表
for fn in all_disk_images:
    if fn not in all_referenced:
        all_deleted.add(fn)

# 排除已矢量化对应的源图片(figures/中已有的,images/中的对应jpg可能仍需保留)
# 实际上 figures/xxx.png 和 images/xxx.jpg 是不同文件，不冲突

print(f"  磁盘上 images/ 唯一文件: {len(all_disk_images)}")
print(f"  待删除总计: {len(all_deleted)}")

# 写入删除清单
out_del = ROOT / "vol1" / "images_to_delete.txt"
with open(out_del, "w", encoding="utf-8") as f:
    for fn in sorted(all_deleted):
        f.write(f"{fn}\n")
print(f"\n删除清单: {out_del}")

# ============================================================
# 4. 统计各目录中的文件
# ============================================================
total_to_delete = 0
total_size = 0
for fn in sorted(all_deleted):
    for img_dir in IMAGES_DIRS:
        p = img_dir / fn
        if p.exists():
            total_to_delete += 1
            total_size += p.stat().st_size

print(f"\n实际待删除文件: {total_to_delete} 个, 共 {total_size/1024/1024:.1f} MB")

# 按目录统计
for img_dir in IMAGES_DIRS:
    if img_dir.exists():
        count = sum(1 for fn in all_deleted if (img_dir / fn).exists())
        print(f"  {img_dir.relative_to(ROOT)}: {count} 个")

print(f"\n完成! 请检查后运行 delete_vol1_images.py")
