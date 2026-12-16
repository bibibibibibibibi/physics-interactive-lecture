"""batch_qwen.py - Batch process pages with Qwen3-VL and compare with MinerU.

Usage:
    # Process pages 0-50 (front matter, no formulas - skip)
    # Process pages 50-419 (content pages with formulas)
    python batch_qwen.py --start 50 --end 419

    # Process a small range for testing
    python batch_qwen.py --start 140 --end 145
"""
import subprocess, pathlib, sys, time, argparse, ollama

PDF = "物理学上册_decrypted.pdf"
OUT_DIR = pathlib.Path("qwen_pages")
MINERU_DIR = pathlib.Path("output_vol1")
MERGED_MD = pathlib.Path("physics_vol1_merged.md")

client = ollama.Client(host="http://127.0.0.1:11434")
PROMPT = (
    "把这张书页扫描图完整转录为Markdown。"
    "要求:1)所有数学公式用LaTeX($...$或$$...$$);"
    "2)逐字转录不遗漏;"
    "3)忽略页眉页脚;"
    "4)只输出Markdown,不要解释。"
)


def process_page(page_num: int, model: str = "qwen3-vl:8b") -> str:
    """Extract page image, send to Qwen3-VL, return markdown."""
    img_path = OUT_DIR / f"page_{page_num:04d}.png"
    md_path = OUT_DIR / f"page_{page_num:04d}.md"

    # Skip if already done
    if md_path.exists():
        print(f"  Page {page_num}: already done, skipping")
        return md_path.read_text(encoding="utf-8")

    # Extract page image
    subprocess.run(
        ["pdftoppm", "-f", str(page_num + 1), "-l", str(page_num + 1),
         "-r", "200", "-png", PDF, str(img_path.with_suffix(""))],
        capture_output=True, check=True
    )
    # pdftoppm adds -001 etc, find the actual file
    actual_img = list(OUT_DIR.glob(f"page_{page_num:04d}*.png"))
    if not actual_img:
        raise FileNotFoundError(f"No image generated for page {page_num}")
    actual_img = actual_img[0]

    # Resize if too large
    from PIL import Image
    img = Image.open(actual_img)
    if img.width > 1500:
        img = img.resize((img.width // 2, img.height // 2), Image.LANCZOS)
        img.save(actual_img)

    # Call Qwen3-VL
    print(f"  Page {page_num}: calling {model}...", end=" ", flush=True)
    t0 = time.time()
    try:
        resp = client.chat(
            model=model,
            messages=[{"role": "user", "content": PROMPT, "images": [str(actual_img)]}],
        )
        elapsed = time.time() - t0
        result = resp["message"]["content"]
        md_path.write_text(result, encoding="utf-8")
        print(f"done ({elapsed:.0f}s, {len(result)} chars)")
        return result
    except Exception as e:
        print(f"FAILED: {e}")
        raise


def get_mineru_text(page_num: int) -> str:
    """Extract MinerU's output for a specific page from merged file."""
    # The merged file combines batch outputs; we need to locate the page
    # Each batch covers 50 pages starting from the batch start
    # This is approximate - we match by page position in the merged file
    text = MERGED_MD.read_text(encoding="utf-8")
    # Find page boundaries using image references or ## headers
    # For now, return full text and let comparison happen differently
    return text  # placeholder - we'll compare differently


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--start", type=int, default=0)
    parser.add_argument("--end", type=int, default=419)
    parser.add_argument("--model", default="qwen3-vl:8b")
    args = parser.parse_args()

    OUT_DIR.mkdir(exist_ok=True)

    total = args.end - args.start
    print(f"Processing pages {args.start}-{args.end} ({total} pages) with {args.model}")
    print(f"Output: {OUT_DIR}/")
    print()

    ok = 0
    fail = 0
    t_start = time.time()

    for p in range(args.start, args.end):
        try:
            process_page(p, args.model)
            ok += 1
        except Exception as e:
            print(f"  Page {p}: ERROR - {e}")
            fail += 1
            if fail > 3:
                print("Too many failures, stopping.")
                break

    elapsed = time.time() - t_start
    print(f"\nDone: {ok} ok, {fail} failed in {elapsed/60:.0f} min")
