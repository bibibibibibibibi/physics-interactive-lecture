#!/usr/bin/env python3
"""Temporary build script that compiles in a temp dir to avoid workspace deletion limits."""
import os, sys, subprocess, glob, shutil, tempfile

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FIG_SRC = os.path.join(BASE, "figures_src")
FIG_OUT = os.path.join(BASE, "chapters_vol2", "figures")

TEXBIN = "/Library/TeX/texbin/pdflatex"
DPI = 150


def find_tex_files():
    if len(sys.argv) > 1:
        return [os.path.basename(f) if not f.endswith(".tex") else f
                for f in sys.argv[1:]]
    return sorted(glob.glob(os.path.join(FIG_SRC, "*.tex")))


def compile_one(tex_path):
    name = os.path.splitext(os.path.basename(tex_path))[0]
    pdf_out = os.path.join(FIG_OUT, f"{name}.pdf")

    with tempfile.TemporaryDirectory() as work_dir:
        env = os.environ.copy()
        env["TEXINPUTS"] = f"{FIG_SRC}:" + env.get("TEXINPUTS", "")
        r = subprocess.run(
            [TEXBIN, "-interaction=nonstopmode", "-halt-on-error",
             "-output-directory", work_dir,
             tex_path],
            capture_output=True, text=True, timeout=60, env=env
        )
        compiled_pdf = os.path.join(work_dir, f"{name}.pdf")
        if r.returncode != 0 or not os.path.exists(compiled_pdf):
            print(f"  FAIL {name}: pdflatex rc={r.returncode}")
            log_file = os.path.join(work_dir, f"{name}.log")
            if os.path.exists(log_file):
                with open(log_file, errors="replace") as lf:
                    lines = lf.readlines()
                    err_lines = [l for l in lines if "!" in l or "Error" in l][-10:]
                    if err_lines:
                        print("  Errors:", "".join(err_lines)[-500:])
            return False

        shutil.copy2(compiled_pdf, pdf_out)
        print(f"  OK   {name} -> {pdf_out} ({os.path.getsize(pdf_out)} bytes)")

        png_out = os.path.join(FIG_OUT, f"{name}.png")
        try:
            import fitz
            doc = fitz.open(pdf_out)
            page = doc[0]
            mat = fitz.Matrix(DPI / 72, DPI / 72)
            pix = page.get_pixmap(matrix=mat)
            pix.save(png_out)
            doc.close()
            print(f"      PNG {png_out} ({pix.width}x{pix.height})")
        except ImportError:
            subprocess.run(
                ["pdftoppm", "-png", "-r", str(DPI), pdf_out, png_out.replace(".png", "")],
                check=True
            )
            generated = png_out.replace(".png", "-1.png")
            if os.path.exists(generated):
                os.rename(generated, png_out)

    return True


def main():
    os.makedirs(FIG_OUT, exist_ok=True)
    tex_list = find_tex_files()
    if not tex_list:
        print("No .tex files found in", FIG_SRC)
        return

    ok = fail = 0
    for tf in tex_list:
        if not tf.endswith(".tex"):
            tf += ".tex"
        full = tf if os.path.isabs(tf) else os.path.join(FIG_SRC, tf)
        if not os.path.exists(full):
            print(f"SKIP {tf} (not found)")
            continue
        if compile_one(full):
            ok += 1
        else:
            fail += 1

    print(f"\nDone: {ok} built, {fail} failed out of {ok + fail}")


if __name__ == "__main__":
    main()
