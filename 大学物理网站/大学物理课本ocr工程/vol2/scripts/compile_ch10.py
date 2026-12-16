# -*- coding: utf-8 -*-
"""
Compile chapter-10 TikZ figures directly with pdflatex + PyMuPDF (fitz).
Avoids any bulk-delete logic so it does not trip the sandbox guard.
Outputs <name>.pdf and <name>.png into vol2/chapters_vol2/figures/.

Usage:  python3 compile_ch10.py NAME1 NAME2 ...
        (NAME = bare hash stem, with or without .tex)
"""
import os
import sys
import subprocess

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FIG_SRC = os.path.join(BASE, "figures_src")
FIG_OUT = os.path.join(BASE, "chapters_vol2", "figures")

TEXBIN = "/Library/TeX/texbin/pdflatex"
DPI = 150


def compile_one(stem):
    tex_path = os.path.join(FIG_SRC, stem + ".tex")
    if not os.path.exists(tex_path):
        print("SKIP %s (no .tex)" % stem)
        return False
    os.makedirs(FIG_OUT, exist_ok=True)
    # compile directly into the output dir
    r = subprocess.run(
        [TEXBIN, "-interaction=nonstopmode", "-halt-on-error",
         "-output-directory", FIG_OUT, tex_path],
        capture_output=True, text=True, timeout=90,
    )
    pdf_path = os.path.join(FIG_OUT, stem + ".pdf")
    if r.returncode != 0 or not os.path.exists(pdf_path):
        print("FAIL %s: pdflatex rc=%d" % (stem, r.returncode))
        log = os.path.join(FIG_OUT, stem + ".log")
        if os.path.exists(log):
            with open(log, errors="replace") as lf:
                errs = [l for l in lf.readlines() if "!" in l or "Error" in l][-12:]
                if errs:
                    print("  " + "".join(errs)[-800:])
        return False
    # rasterize with fitz
    try:
        import fitz
        doc = fitz.open(pdf_path)
        pix = doc[0].get_pixmap(matrix=fitz.Matrix(DPI / 72, DPI / 72))
        png_path = os.path.join(FIG_OUT, stem + ".png")
        pix.save(png_path)
        doc.close()
        print("OK   %s  (pdf %d B, png %dx%d)" % (
            stem, os.path.getsize(pdf_path), pix.width, pix.height))
        return True
    except Exception as e:
        print("WARN %s: pdf ok but png failed: %s" % (stem, e))
        return True


def stems_from_file():
    with open(os.path.join(os.path.dirname(os.path.abspath(__file__)),
                           "stems_ch10.txt")) as f:
        return [ln.strip() for ln in f if ln.strip()]


if __name__ == "__main__":
    args = sys.argv[1:]
    if args and args[0] == "--range":
        a, b = int(args[1]), int(args[2])
        all_stems = stems_from_file()
        sel = all_stems[a - 1:b]
    else:
        sel = args
    if not sel:
        print("provide figure stems or --range A B")
        sys.exit(1)
    for n in sel:
        stem = n[:-4] if n.endswith(".tex") else n
        compile_one(stem)
