"""triage_vol2_images.py - 分类下册图片: 公式截图→删除, 空白图→删除, 插图→保留

改进策略(从图标题反向查找):
1. 先找出所有"图X-X"标题行
2. 从每个标题往回查找最多10行内的图片引用 → 这些是真实插图,保留
3. 其余图片引用 → 公式截图或空白,删除
4. 文件极小(<3KB)的未引用图片也删除

输出:
- physics_vol2_cleaned.md: 清理后的markdown
- images_to_delete.txt: 待删除的图片文件列表
- images_to_keep.csv: 保留的插图列表(用于后续矢量化)
- triage_report.txt: 详细分类报告
"""

import pathlib, re, collections

ROOT = pathlib.Path(__file__).parent
MD = ROOT / "vol2" / "physics_vol2_final.md"
IMAGES_DIR = ROOT / "vol2" / "images_vol2"

text = MD.read_text(encoding="utf-8")
lines = text.split("\n")

# ============================================================
# Pass 1: 找到所有图标题行
# ============================================================
fig_caption_lines = set()  # line indices that are figure captions
for i, line in enumerate(lines):
    stripped = line.strip()
    if re.match(r"^图\s*\d", stripped):
        fig_caption_lines.add(i)

print(f"图标题行数: {len(fig_caption_lines)}")

# ============================================================
# Pass 2: 找到所有图片引用, 标记哪些是被图标题引用的
# ============================================================
current_chapter = "前言"
all_image_refs = []  # list of {line_idx, filename, chapter}

for i, line in enumerate(lines):
    m = re.match(r"^##\s*(第[一二三四五六七八九十百]+章\s*.+)", line)
    if m:
        current_chapter = m.group(1).strip()

    for m in re.finditer(r"!\[\]\(images_vol2/([^)]+)\)", line):
        all_image_refs.append({
            "line_idx": i,
            "filename": m.group(1),
            "chapter": current_chapter,
        })

print(f"图片引用总数: {len(all_image_refs)}")

# ============================================================
# Pass 3: 从每个图标题往回查找关联的图片(最多回溯10行)
# ============================================================
# 构建一个从行号到图片引用的快速查找
line_to_images = collections.defaultdict(list)
for ref in all_image_refs:
    line_to_images[ref["line_idx"]].append(ref["filename"])

# 标记哪些图片是被图标题引用的
kept_filenames = set()

for cap_line in sorted(fig_caption_lines):
    # 往回查找最多10行
    found_images = []
    for lookback in range(1, 11):
        check_line = cap_line - lookback
        if check_line < 0:
            break
        if check_line in line_to_images:
            for fn in line_to_images[check_line]:
                found_images.append(fn)
                kept_filenames.add(fn)
        # 如果遇到文本行(非空行、非图片行、非(a)(b)标记), 停止回溯
        # 但允许穿过空行和(a)(b)标记
        stripped = lines[check_line].strip()
        if stripped and check_line not in line_to_images:
            # 检查是否只是(a)/(b)/(c)标记
            if not re.match(r"^\([a-c]\)\s*$", stripped):
                break  # 遇到实际文本行，停止

# ============================================================
# Pass 4: 额外规则 - 保留某些特殊情况
# ============================================================
# 4a. 图片后紧跟 "(a)" "(b)" 等子图标记 → 很可能是插图的一部分
# 4b. 图片文件名匹配已知的插图模式

for ref in all_image_refs:
    fn = ref["filename"]
    if fn in kept_filenames:
        continue

    i = ref["line_idx"]
    next_line = lines[i+1].strip() if i+1 < len(lines) else ""
    next_next = lines[i+2].strip() if i+2 < len(lines) else ""

    # 检查是否后面跟着图标题(放宽查找范围到3行)
    for offset in range(1, 4):
        check = i + offset
        if check < len(lines) and check in fig_caption_lines:
            kept_filenames.add(fn)
            break

    # 如果下一行是子图标记(a)(b)(c), 再下一行或再下几行有图标题
    if re.match(r"^\([a-c]\)\s*$", next_line):
        # 检查下2-5行是否有图标题
        for offset in range(2, 6):
            check = i + offset
            if check < len(lines) and check in fig_caption_lines:
                kept_filenames.add(fn)
                break

# ============================================================
# Pass 5: 分类每个图片引用
# ============================================================
keep = []
delete = []

for ref in all_image_refs:
    fn = ref["filename"]
    img_path = IMAGES_DIR / fn
    sz = img_path.stat().st_size if img_path.exists() else 0

    i = ref["line_idx"]
    ctx_after = lines[i+1].strip() if i+1 < len(lines) else ""

    if fn in kept_filenames:
        keep.append({**ref, "size_kb": sz/1024, "reason": f"插图: {ctx_after[:60]}"})
    else:
        delete.append({**ref, "size_kb": sz/1024, "reason": f"公式/空白截图 ({sz/1024:.1f}KB)"})

# ============================================================
# 统计
# ============================================================
print(f"\n分类结果:")
print(f"  保留(插图): {len(keep)}")
print(f"  删除(公式/空白): {len(delete)}")

by_ch = collections.defaultdict(lambda: {"keep": 0, "delete": 0})
for ref in keep:
    by_ch[ref["chapter"]]["keep"] += 1
for ref in delete:
    by_ch[ref["chapter"]]["delete"] += 1

print(f"\n按章节分布:")
for ch in sorted(by_ch.keys()):
    k = by_ch[ch]["keep"]
    d = by_ch[ch]["delete"]
    print(f"  {ch}: 保留 {k}, 删除 {d}")

# ============================================================
# 生成清理后的 markdown
# ============================================================
delete_line_idxs = set(ref["line_idx"] for ref in delete)
# 但小心: 如果同一行有多个图片引用, 且其中一些要保留
# 需要按行处理

new_lines = []
for i, line in enumerate(lines):
    if i not in delete_line_idxs:
        new_lines.append(line)
        continue

    # 该行有要删除的图片引用, 但也可能有要保留的
    # 检查该行所有图片引用
    kept_on_line = [fn for fn in line_to_images.get(i, []) if fn in kept_filenames]

    if kept_on_line:
        # 只删除该行中不在kept_filenames中的图片引用
        modified = line
        for fn in line_to_images[i]:
            if fn not in kept_filenames:
                modified = modified.replace(f"![](images_vol2/{fn})", "")
        # 清理多余空格
        modified = re.sub(r" +", " ", modified).strip()
        if modified:
            new_lines.append(modified)
        # 如果清理后为空行, 跳过
        continue

    # 该行所有图片都要删除
    stripped = line.strip()
    # 检查该行除了图片引用是否还有其他内容
    remaining = re.sub(r"!\[\]\(images_vol2/[^)]+\)\s*", "", stripped)
    if remaining.strip():
        new_lines.append(remaining)
    # 否则跳过整行

cleaned_text = "\n".join(new_lines)
removed_lines = len(lines) - len(new_lines)
print(f"\n清理结果: 移除 {len(delete)} 个图片引用, 减少 {removed_lines} 行")

out_md = ROOT / "vol2" / "physics_vol2_cleaned.md"
out_md.write_text(cleaned_text, encoding="utf-8")
print(f"清理后 markdown: {out_md}")

# ============================================================
# 生成图片删除清单
# ============================================================
delete_files = set()
for ref in delete:
    fn = ref["filename"]
    if fn not in kept_filenames:
        delete_files.add(fn)

# 未引用图片处理
referenced_fns = set(ref["filename"] for ref in all_image_refs)
unreferenced = []
for img in sorted(IMAGES_DIR.glob("*.jpg")):
    if img.name not in referenced_fns:
        sz = img.stat().st_size
        unreferenced.append((img.name, sz))

unreferenced_keep = [(n, s) for n, s in unreferenced if s > 50 * 1024]
unreferenced_delete = [(n, s) for n, s in unreferenced if s <= 50 * 1024]

print(f"\n未引用图片: {len(unreferenced)}")
print(f"  未引用大图(>50KB,保留): {len(unreferenced_keep)}")
print(f"  未引用小图(删除): {len(unreferenced_delete)}")

for n, s in unreferenced_delete:
    delete_files.add(n)

total_delete = len(delete_files)
total_size = sum((IMAGES_DIR / fn).stat().st_size for fn in delete_files if (IMAGES_DIR / fn).exists())
print(f"\n待删除图片: {total_delete} 个文件, 共 {total_size/1024/1024:.1f} MB")

out_del = ROOT / "vol2" / "images_to_delete.txt"
with open(out_del, "w", encoding="utf-8") as f:
    for fn in sorted(delete_files):
        f.write(f"{fn}\n")
print(f"删除清单: {out_del}")

# ============================================================
# 保留插图清单
# ============================================================
out_keep = ROOT / "vol2" / "images_to_keep.csv"
with open(out_keep, "w", encoding="utf-8-sig") as f:
    f.write("文件名,大小KB,章节,标题\n")
    for ref in keep:
        i = ref["line_idx"]
        ctx = lines[i+1].strip() if i+1 < len(lines) else ""
        f.write(f"{ref['filename']},{ref['size_kb']:.1f},{ref['chapter']},\"{ctx[:80]}\"\n")
    for fn, sz in unreferenced_keep:
        f.write(f"{fn},{sz/1024:.1f},(未引用),\"\"\n")

print(f"保留插图清单: {out_keep}")

# ============================================================
# 详细报告
# ============================================================
out_report = ROOT / "vol2" / "triage_report.txt"
with open(out_report, "w", encoding="utf-8") as f:
    f.write(f"图片分类报告\n")
    f.write(f"{'='*60}\n")
    f.write(f"图片引用总数: {len(all_image_refs)}\n")
    f.write(f"保留(插图): {len(keep)}\n")
    f.write(f"删除(公式/空白): {len(delete)}\n\n")

    f.write(f"--- 保留的插图 ---\n")
    for ref in keep:
        f.write(f"  [{ref['chapter']}] {ref['filename']} | {ref['reason']}\n")

    f.write(f"\n--- 删除的公式/空白截图 (前50个) ---\n")
    for ref in delete[:50]:
        f.write(f"  [{ref['chapter']}] {ref['filename']} | {ref['reason']}\n")
    if len(delete) > 50:
        f.write(f"  ... 还有 {len(delete)-50} 个\n")

print(f"详细报告: {out_report}")

# ============================================================
# 样例输出
# ============================================================
print(f"\n--- 保留样例 (前10个) ---")
for ref in keep[:10]:
    print(f"  [{ref['chapter']}] {ref['filename'][:50]}... | {ref['reason']}")

print(f"\n--- 删除样例 (前10个) ---")
for ref in delete[:10]:
    print(f"  [{ref['chapter']}] {ref['filename'][:50]}... | {ref['reason']}")

print(f"\n完成! 请:")
print(f"  1. 检查 {out_md.name} 确认清理正确")
print(f"  2. 检查 {out_del.name} 确认删除清单")
print(f"  3. 运行 delete_vol2_images.py 实际删除图片文件")
