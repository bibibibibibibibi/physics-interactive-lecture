"""qwen_fix_page.py - Use Qwen3-VL to transcribe a book page image."""
import sys, argparse, ollama


def fix_page(image_path: str, model: str = "qwen3-vl:8b") -> str:
    prompt = (
        "把这张书页扫描图完整转录为Markdown。"
        "要求:1)所有数学公式用LaTeX($...$或$$...$$);"
        "2)逐字转录不遗漏;"
        "3)忽略页眉页脚;"
        "4)只输出Markdown,不要解释。"
    )
    print(f"Calling {model} with {image_path}...")
    client = ollama.Client(host="http://127.0.0.1:11434")
    resp = client.chat(
        model=model,
        messages=[{"role": "user", "content": prompt, "images": [image_path]}],
    )
    return resp["message"]["content"]


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("image")
    parser.add_argument("--model", default="qwen3-vl:8b")
    args = parser.parse_args()
    print(fix_page(args.image, args.model))
