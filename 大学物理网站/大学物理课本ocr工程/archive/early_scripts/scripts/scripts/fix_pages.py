"""fix_pages.py - 使用 Ollama Qwen3-VL 定点修复 OCR 错误页

用法:
    python fix_pages.py page45-45.png          # 单页修复
    python fix_pages.py page45-45.png --crop   # 仅修复公式区域(截图需先裁剪好)

要求: Ollama 服务在 localhost:11434 运行,模型 qwen3-vl:32b 已拉取
"""

import requests
import base64
import sys
import argparse


def fix_page(image_path: str, prompt: str = None) -> str:
    """将书页扫描图转录为 Markdown,公式用 LaTeX 表示"""
    prompt = prompt or (
        "把这张书页扫描图完整转录为 Markdown。"
        "要求:1) 所有数学公式用 LaTeX($...$ 或 $$...$$);"
        "2) 表格用 Markdown 表格;3) 逐字转录,不概括不遗漏;"
        "4) 忽略页眉页脚页码;5) 只输出 Markdown,不要任何解释。"
    )
    with open(image_path, "rb") as f:
        img_b64 = base64.b64encode(f.read()).decode()

    r = requests.post(
        "http://localhost:11434/api/generate",
        json={
            "model": "qwen3-vl:32b",
            "prompt": prompt,
            "images": [img_b64],
            "stream": False,
        },
        timeout=300,
    )
    r.raise_for_status()
    return r.json()["response"]


def fix_formula_region(image_path: str, context_before: str = "", context_after: str = "") -> str:
    """修复单个公式区域,提供上下文以提高准确率"""
    prompt = (
        "请只转录图片中的数学公式,用 LaTeX 表示。"
        "不要转录任何其他内容,不要加解释。"
    )
    if context_before or context_after:
        prompt += (
            f"\n\n上下文(仅用于理解,不要转录):\n"
            f"上文: {context_before}\n"
            f"下文: {context_after}"
        )
    return fix_page(image_path, prompt)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Qwen3-VL 定点修复 OCR 错误页")
    parser.add_argument("image", help="待修复的页面截图路径")
    parser.add_argument("--crop", action="store_true", help="图片已裁剪为公式区域")
    parser.add_argument("--before", default="", help="上文上下文")
    parser.add_argument("--after", default="", help="下文上下文")
    args = parser.parse_args()

    if args.crop:
        result = fix_formula_region(args.image, args.before, args.after)
    else:
        result = fix_page(args.image)

    print(result)
