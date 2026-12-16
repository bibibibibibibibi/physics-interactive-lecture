"""merge_chapters.py - 合并 MinerU 输出、清理页眉页脚页码残留

用法:
    python merge_chapters.py output/clean/ book_final.md

原理:
    MinerU 处理后 output/clean/ 目录下每个页面一个 .md 文件,
    本脚本按文件名排序拼接,并清理常见 OCR 残留。
"""

import re
import pathlib
import sys


def clean(text: str) -> str:
    """清理 OCR 常见残留,可自定义规则"""
    # 去掉残留页码行(单独成行的 1~4 位数字)
    text = re.sub(r"^\s*\d{1,4}\s*$", "", text, flags=re.MULTILINE)
    # 去掉纯空白行(连续空行合并为单个空行)
    text = re.sub(r"\n{3,}", "\n\n", text)
    # 去掉行首行尾多余空格
    text = re.sub(r"^\s+", "", text, flags=re.MULTILINE)
    text = re.sub(r"\s+$", "", text, flags=re.MULTILINE)

    # === 以下按你书中实际页眉页脚文本定制 ===
    # 例:去掉类似 "第一章 质点运动学" 的页眉行
    # text = re.sub(r"^第[一二三四五六七八九十百]+章\s+.*$", "", text, flags=re.MULTILINE)
    # 例:去掉页脚 "物理学(第七版)上册"
    # text = re.sub(r"^物理学.*上册$", "", text, flags=re.MULTILINE)

    return text


def merge(input_dir: str, output_file: str) -> int:
    """合并目录下所有 .md 文件为单个文件,返回总页数"""
    in_path = pathlib.Path(input_dir)
    if not in_path.is_dir():
        print(f"错误:目录不存在 - {input_dir}")
        return 0

    pages = sorted(in_path.glob("*.md"))
    if not pages:
        print(f"错误:目录下没有 .md 文件 - {input_dir}")
        return 0

    full_text = "\n\n".join(clean(p.read_text(encoding="utf-8")) for p in pages)

    out_path = pathlib.Path(output_file)
    out_path.write_text(full_text, encoding="utf-8")
    print(f"合并完成: {len(pages)} 页 → {out_path}")

    # 统计公式数量,辅助质量判断
    formula_count = len(re.findall(r"\$", full_text)) // 2  # 成对的 $...$
    formula_count += len(re.findall(r"\$\$", full_text)) // 2  # 成对的 $$...$$
    print(f"检测到约 {formula_count} 个 LaTeX 公式")
    return len(pages)


if __name__ == "__main__":
    if len(sys.argv) < 3:
        print("用法: python merge_chapters.py <mineru_output_dir> <output_md>")
        print("示例: python merge_chapters.py output/clean/ book_final.md")
        sys.exit(1)

    merge(sys.argv[1], sys.argv[2])
