"""clean_vol1_tex_formulas.py - 从 tex 文件中移除被错误矢量化的公式图片

只移除公式图片(前后是公式/文字而非图标题/习题标记/子图标记)
保留习题图(问题X-X图)和子图标记((d)、(e)等)
"""

import pathlib, re

ROOT = pathlib.Path(__file__).parent
TEX_DIR = ROOT / "vol1" / "tex_output"

def is_keep_label(text):
    """检查文本是否是图标题、习题标记、子图标记 - 这些应该保留"""
    text = text.strip()
    if re.match(r"^图\s*\d", text):
        return True
    if "习题" in text and "图" in text:
        return True
    if "问题" in text and "图" in text:
        return True
    if re.match(r"^\([a-cA-C]\)", text):
        return True
    if re.match(r"^\(d\)", text) or re.match(r"^\(e\)", text):
        return True
    return False

all_deleted_pdfs = set()
all_kept_pdfs = set()

for tex_file in sorted(TEX_DIR.glob("*.tex")):
    if tex_file.name == "physics_vol1.tex":
        continue

    text = tex_file.read_text(encoding="utf-8")
    lines = text.split("\n")
    modified = False

    # 找到所有 figure 块: \begin{figure}...\end{figure}
    # 如果其中的 \includegraphics 后没有保留标题, 则整个 figure 块删除
    new_lines = []
    i = 0
    while i < len(lines):
        line = lines[i]

        # 检测 figure 环境开始
        if line.strip() == "\\begin{figure}[htbp]":
            # 收集整个 figure 块
            fig_lines = [line]
            j = i + 1
            while j < len(lines) and lines[j].strip() != "\\end{figure}":
                fig_lines.append(lines[j])
                j += 1
            if j < len(lines):
                fig_lines.append(lines[j])  # \end{figure}
                j += 1

            # 检查块内是否有 \includegraphics{figures/xxx.pdf}
            has_fig_pdf = False
            pdf_name = None
            for fl in fig_lines:
                m = re.search(r"\\includegraphics.*\{figures/([^}]+\.pdf)\}", fl)
                if m:
                    has_fig_pdf = True
                    pdf_name = m.group(1)
                    break

            if has_fig_pdf:
                # 检查后续几行(跳过空行)是否有保留标题
                keep = False
                for k in range(j, min(j + 5, len(lines))):
                    check = lines[k].strip()
                    if not check:
                        continue
                    if is_keep_label(check):
                        keep = True
                        break
                    # 如果遇到实际内容(非空行、非另一个figure环境)
                    if check and check != "\\begin{figure}[htbp]":
                        break

                if keep:
                    all_kept_pdfs.add(pdf_name)
                    new_lines.extend(fig_lines)
                else:
                    all_deleted_pdfs.add(pdf_name)
                    modified = True
                    # 跳过整个 figure 块, 也跳过后面的空行
                    while j < len(lines) and not lines[j].strip():
                        j += 1
                    i = j
                    continue
            else:
                new_lines.extend(fig_lines)
            i = j
            continue

        new_lines.append(line)
        i += 1

    if modified:
        cleaned = "\n".join(new_lines)
        tex_file.write_text(cleaned, encoding="utf-8")
        print(f"  {tex_file.name}: 移除了公式图片")
    else:
        print(f"  {tex_file.name}: 无需修改")

print(f"\n保留的 figures/pdf: {len(all_kept_pdfs)}")
print(f"删除的 figures/pdf: {len(all_deleted_pdfs)}")
for pdf in sorted(all_deleted_pdfs):
    print(f"  {pdf}")

# 写入删除清单
out_del = ROOT / "vol1" / "formula_pdfs_to_delete.txt"
with open(out_del, "w", encoding="utf-8") as f:
    for pdf in sorted(all_deleted_pdfs):
        f.write(f"{pdf}\n")
print(f"\n待删除 PDF 清单: {out_del}")
