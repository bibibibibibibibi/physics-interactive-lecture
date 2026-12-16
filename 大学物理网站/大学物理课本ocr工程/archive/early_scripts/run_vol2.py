"""run_vol2.py - 一键完成下册 OCR 全流程

Usage: python run_vol2.py
Requires: conda activate mineru first
"""
import subprocess, pathlib, sys, os

ROOT = pathlib.Path(__file__).parent

# ---- Config ----
PDF_SRC = str(ROOT / "pdf" / "下册_原版.pdf")
PDF_DEC = str(ROOT / "pdf" / "下册_decrypted.pdf")
OUT_DIR = str(ROOT / "output_vol2")
MERGED = str(ROOT / "physics_vol2_merged.md")
CLEANED = str(ROOT / "physics_vol2_cleaned.md")
CLEANED_V2 = str(ROOT / "physics_vol2_cleaned_v2.md")
FINAL = str(ROOT / "physics_vol2_final.md")
IMAGES = str(ROOT / "images_vol2")
CHAPTERS = str(ROOT / "chapters_vol2")

# Find mineru.exe
MINERU = None
for base in [os.environ.get("CONDA_PREFIX", ""),
             r"C:\ProgramData\anaconda3\envs\mineru",
             r"C:\Users\Administrator\anaconda3\envs\mineru",
             r"C:\Users\Administrator\.conda\envs\mineru"]:
    candidate = os.path.join(base, "Scripts", "mineru.exe")
    if os.path.exists(candidate):
        MINERU = candidate
        break

def run_cmd(cmd, desc):
    """Run a command, print output, return success."""
    print(f"\n--- {desc} ---")
    print(f"  {' '.join(cmd)}")
    r = subprocess.run(cmd, cwd=str(ROOT))
    if r.returncode != 0:
        print(f"  FAILED (exit {r.returncode})")
    return r.returncode == 0


def batch_ocr():
    """Run MinerU in batches of 50 pages using Python directly."""
    import pikepdf
    pdf = pikepdf.open(PDF_DEC)
    pages = len(pdf.pages)
    batch_size = 50

    print(f"\n--- 分段 OCR: {pages} 页, 每批 {batch_size} 页 ---")
    for start in range(0, pages, batch_size):
        end = min(start + batch_size, pages)
        name = f"pages_{start}_{end}"
        print(f"  [{start}-{end}] ...", end=" ", flush=True)
        r = subprocess.run(
            [MINERU, "-p", PDF_DEC, "-o", f"{OUT_DIR}/{name}",
             "-b", "pipeline", "-m", "ocr", "-l", "ch",
             "-s", str(start), "-e", str(end)],
            cwd=str(ROOT),
        )
        if r.returncode != 0:
            print(f"FAILED")
            return False
        print("OK")
    return True


def main():
    # Check mineru
    if not MINERU:
        print("ERROR: 找不到 mineru.exe, 请先 conda activate mineru")
        sys.exit(1)
    print(f"MinerU: {MINERU}")

    # Step 1: Decrypt
    import pikepdf
    try:
        pikepdf.open(PDF_SRC)
        print(f"下册无需解密")
    except pikepdf.PasswordError:
        print("解密中...")
        run_cmd(["python", "scripts/decrypt_pdf.py", PDF_SRC, PDF_DEC], "解密")

    # Step 2: Batch OCR
    if not batch_ocr():
        print("OCR 失败, 终止")
        sys.exit(1)

    # Step 3: Merge
    run_cmd(["python", "scripts/merge_batches.py",
             "-i", OUT_DIR, "-o", MERGED, "--img", IMAGES], "合并")

    # Step 4: Clean V1
    run_cmd(["python", "scripts/clean_formulas.py",
             "-i", MERGED, "-o", CLEANED], "清理 V1")

    # Step 5: Clean V2
    run_cmd(["python", "scripts/clean_formulas_v2.py",
             "-i", CLEANED, "-o", CLEANED_V2], "清理 V2")

    # Step 6: Clean V3
    run_cmd(["python", "scripts/clean_formulas_v3.py",
             "-i", CLEANED_V2, "-o", FINAL], "清理 V3")

    # Step 7: Split chapters
    run_cmd(["python", "split_chapters.py",
             "-i", FINAL, "-o", CHAPTERS], "分章")

    print(f"\n{'='*50}")
    print(f"完成!")
    print(f"  最终文件: {FINAL}")
    print(f"  分章目录: {CHAPTERS}/")
    print(f"  下一步: 搜索 'F。' 手动修正, Typora/VSCode 验看")
    print(f"{'='*50}")


if __name__ == "__main__":
    main()
