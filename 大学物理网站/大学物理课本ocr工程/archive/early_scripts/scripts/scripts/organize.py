"""organize.py - Reorganize the project directory."""
import shutil, pathlib, re

ROOT = pathlib.Path(__file__).parent
moved = []

# Create directories
for d in ["pdf", "scripts", "output"]:
    (ROOT / d).mkdir(exist_ok=True)

# --- PDF files ---
pdf_map = {
    "东南大学等七所工科院校, 马文蔚, 周雨清, 解希顺 - 物理学 （第七版） 上册 (高等教育出版社) - libgen.li.pdf": "pdf/上册_原版.pdf",
    "东南大学等七所工科院校, 马文蔚, 解希顺, 周雨青 - 物理学 （第七版） 下册 (高等教育出版社) - libgen.li.pdf": "pdf/下册_原版.pdf",
    "物理学上册_decrypted.pdf": "pdf/上册_decrypted.pdf",
}
for src, dst in pdf_map.items():
    s, d = ROOT / src, ROOT / dst
    if s.exists():
        s.rename(d)
        moved.append(f"PDF: {src} -> {dst}")

# --- Scripts ---
for s in [
    "decrypt_pdf.py", "fix_pages.py", "qwen_fix_page.py",
    "batch_qwen.py", "batch_mineru.ps1", "merge_batches.py",
    "merge_chapters.py", "run_pipeline.ps1",
    "clean_formulas.py", "clean_formulas_v2.py", "clean_formulas_v3.py",
    "scan_formula_errors.py", "scan_v2.py",
]:
    src, dst = ROOT / s, ROOT / "scripts" / s
    if src.exists():
        src.rename(dst)
        moved.append(f"Script: {s}")

# --- Intermediate outputs -> output/ ---
for f in ["physics_vol1_merged.md", "physics_vol1_cleaned.md", "physics_vol1_cleaned_v2.md"]:
    src, dst = ROOT / f, ROOT / "output" / f
    if src.exists():
        src.rename(dst)
        moved.append(f"Output: {f}")

# --- Keep final.md at root + images at root (paths are relative) ---
# final.md and images/ stay at root level for correct linking

# --- Cleanup temp/garbage ---
for tf in ["page50_small.png", "page50-050.png", "output_test"]:
    p = ROOT / tf
    if p.is_file():
        p.unlink()
        moved.append(f"Removed: {tf}")
    elif p.is_dir() and tf != "output":
        shutil.rmtree(p, ignore_errors=True)
        moved.append(f"Removed: {tf}/")

print("=== Done ===")
for m in moved:
    print(m)

print("\n=== Final Structure ===")
for item in sorted(ROOT.iterdir()):
    if item.name.startswith(".") or item.name == "organize.py":
        continue
    marker = "/" if item.is_dir() else ""
    print(f"  {item.name}{marker}")
