"""check_figure_captions.py - 检查 tex 文件中哪些 figures/xxx.pdf 缺少图标题
很可能这些就是被错误矢量化的公式图片
"""
import pathlib, re

ROOT = pathlib.Path(__file__).parent
TEX_DIR = ROOT / "vol1" / "tex_output"

# 只检查一组(01_第X章 或 chXX), 它们内容相同
for tex_file in sorted(TEX_DIR.glob("0?_第*章*.tex")):
    text = tex_file.read_text(encoding="utf-8")
    lines = text.split("\n")

    # 找到所有 \includegraphics{figures/xxx.pdf}
    figs = []
    for i, line in enumerate(lines):
        m = re.search(r"\\includegraphics.*\{figures/([^}]+\.pdf)\}", line)
        if m:
            fn = m.group(1)
            # 检查后续3行是否有图标题或(a)(b)标记
            next_lines = []
            for j in range(1, 4):
                if i + j < len(lines):
                    next_lines.append(lines[i+j].strip())

            has_caption = False
            caption_text = ""
            for nl in next_lines:
                if re.match(r"^图\s*\d", nl) or "习题" in nl:
                    has_caption = True
                    caption_text = nl[:60]
                    break
                if re.match(r"^\([a-cA-C]\)", nl):
                    has_caption = True
                    caption_text = nl[:30]
                    break

            figs.append({
                "line": i + 1,
                "filename": fn,
                "has_caption": has_caption,
                "caption": caption_text,
                "next_lines": " | ".join(next_lines[:3]),
            })

    # 分类
    with_caption = [f for f in figs if f["has_caption"]]
    without_caption = [f for f in figs if not f["has_caption"]]

    print(f"\n{'='*60}")
    print(f"{tex_file.name}: {len(figs)} figures total")
    print(f"  有标题: {len(with_caption)}")
    print(f"  无标题: {len(without_caption)} (可能是公式图片)")

    if without_caption:
        for f in without_caption:
            print(f"    行{f['line']}: {f['filename'][:50]}... → [{f['next_lines'][:80]}]")

print(f"\n{'='*60}")
print("无标题的 figure 很可能就是被错误矢量化的公式图片，需要从 tex 中移除。")
