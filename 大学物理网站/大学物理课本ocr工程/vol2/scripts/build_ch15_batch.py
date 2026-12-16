#!/usr/bin/env python3
"""Compile a batch of TikZ sources WITHOUT deleting aux/log (avoids bulk-delete prompts)."""
import os, sys, subprocess, glob

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FIG_SRC = os.path.join(BASE, "figures_src")
FIG_OUT = os.path.join(BASE, "chapters_vol2", "figures")

TEXBIN = "/Library/TeX/texbin/pdflatex"
DPI = 150

def compile_one(name):
    tex_path = os.path.join(FIG_SRC, f"{name}.tex")
    if not os.path.exists(tex_path):
        print(f"SKIP {name}.tex not found")
        return False
    env = os.environ.copy()
    env["TEXINPUTS"] = f"{FIG_SRC}:" + env.get("TEXINPUTS", "")
    r = subprocess.run(
        [TEXBIN, "-interaction=nonstopmode", "-halt-on-error",
         "-output-directory", FIG_SRC, tex_path],
        capture_output=True, text=True, timeout=60, env=env
    )
    compiled_pdf = os.path.join(FIG_SRC, f"{name}.pdf")
    if r.returncode != 0 or not os.path.exists(compiled_pdf):
        print(f"FAIL {name}: pdflatex rc={r.returncode}")
        log_file = os.path.join(FIG_SRC, f"{name}.log")
        if os.path.exists(log_file):
            with open(log_file, errors="replace") as lf:
                lines = lf.readlines()
                err_lines = [l for l in lines if "!" in l or "Error" in l][-10:]
                if err_lines:
                    print("Errors:", "".join(err_lines)[-500:])
        return False
    os.makedirs(FIG_OUT, exist_ok=True)
    pdf_out = os.path.join(FIG_OUT, f"{name}.pdf")
    subprocess.run(["cp", compiled_pdf, pdf_out], check=True)
    png_out = os.path.join(FIG_OUT, f"{name}.png")
    try:
        import fitz
        doc = fitz.open(pdf_out)
        page = doc[0]
        mat = fitz.Matrix(DPI / 72, DPI / 72)
        pix = page.get_pixmap(matrix=mat)
        pix.save(png_out)
        doc.close()
        print(f"OK   {name} -> {png_out} ({pix.width}x{pix.height})")
    except Exception as e:
        print(f"OK pdf but PNG failed {name}: {e}")
        return False
    return True

def main():
    if len(sys.argv) > 1:
        names = sys.argv[1:]
    else:
        names = sorted([os.path.splitext(os.path.basename(p))[0]
                        for p in glob.glob(os.path.join(FIG_SRC, "*.tex"))])
    ok = fail = 0
    for name in names:
        if compile_one(name):
            ok += 1
        else:
            fail += 1
    print(f"\nDone: {ok} built, {fail} failed out of {ok+fail}")

if __name__ == "__main__":
    main()
