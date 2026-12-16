#!/usr/bin/env python3
"""
vol2 figure build pipeline — mirrors vol1's figures_src → chapters/figures workflow.
Usage: python build_figures.py [tex_filename ...]   # build specific .tex files
       python build_figures.py                      # build ALL .tex in figures_src/
For each <name>.tex in vol2/figures_src/:
  1. Compile with pdflatex (standalone) → <name>.pdf
  2. Rasterize PDF → PNG @ 150 DPI (matches vol1 standard)
  3. Output both to vol2/chapters_vol2/figures/
"""
import os, sys, subprocess, glob, shutil
import fitz  # PyMuPDF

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


def find_content_page(doc):
    """返回非白像素最多的页面索引（处理内容溢出到第2页的情况）。"""
    best_idx, best_nw = 0, 0
    for i in range(len(doc)):
        pix = doc[i].get_pixmap(matrix=fitz.Matrix(1, 1))
        data = pix.samples
        n = len(data) // 3
        nw = sum(1 for j in range(0, len(data), 3) if data[j] < 245 or data[j+1] < 245 or data[j+2] < 245)
        if nw > best_nw:
            best_nw = nw; best_idx = i
    return best_idx


def content_fits_paper(page):
    """内容是否完全落在固定纸张范围内（无需裁切）。"""
    bbox = None
    for dr in page.get_drawings():
        r = fitz.Rect(dr["rect"]); bbox = r if bbox is None else bbox | r
    for w in page.get_text("words"):
        r = fitz.Rect(w[:4]); bbox = r if bbox is None else bbox | r
    if bbox is None:
        return True  # 无矢量/文字内容，原样保留
    tol = 2.0
    return (bbox.x0 >= -tol and bbox.y0 >= -tol and
            bbox.x1 <= page.rect.width + tol and bbox.y1 <= page.rect.height + tol)


def tight_crop_clip(page, margin_pt=4):
    """基于矢量绘制+文字的真实内容包围盒（可超出固定纸张 mediabox），得到裁切矩形。"""
    bbox = None
    for dr in page.get_drawings():
        r = fitz.Rect(dr["rect"]); bbox = r if bbox is None else bbox | r
    for w in page.get_text("words"):
        r = fitz.Rect(w[:4]); bbox = r if bbox is None else bbox | r
    if bbox is None:
        return None
    m = margin_pt
    return fitz.Rect(bbox.x0 - m, bbox.y0 - m, bbox.x1 + m, bbox.y1 + m)


def compile_one(tex_path):
    name = os.path.splitext(os.path.basename(tex_path))[0]
    work_dir = FIG_SRC  # compile in src dir so aux/log stay there
    pdf_out = os.path.join(FIG_OUT, f"{name}.pdf")

    # Step 1: pdflatex standalone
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
        # Print last few lines of log for debugging
        log_file = os.path.join(work_dir, f"{name}.log")
        if os.path.exists(log_file):
            with open(log_file, errors="replace") as lf:
                lines = lf.readlines()
                err_lines = [l for l in lines if "!" in l or "Error" in l][-10:]
                if err_lines:
                    print("  Errors:", "".join(err_lines)[-500:])
        return False

    # Copy PDF: 处理内容溢出固定纸张的情况 —— 取有内容的页，按真实内容包围盒裁切（避免被纸张裁掉）
    src_doc = fitz.open(compiled_pdf)
    ci = find_content_page(src_doc)
    page = src_doc[ci]
    if content_fits_paper(page) and src_doc.page_count == 1:
        # 正常单页图：原样保留（保持固定纸张尺寸）
        single = fitz.open()
        single.new_page(width=page.rect.width, height=page.rect.height)
        single[0].show_pdf_page(single[0].rect, src_doc, ci)
        single.save(pdf_out); single.close()
    else:
        # 溢出图：按矢量内容包围盒裁切，保留完整图（含超出纸张的部分）
        clip = tight_crop_clip(page, margin_pt=4)
        # 防御：若包围盒尺寸极端（如坐标越界的渐近线），回退到源页原样
        if clip is None or clip.width > 600 or clip.height > 600 or \
           max(clip.width / max(clip.height, 1), clip.height / max(clip.width, 1)) > 8:
            print(f"      WARN {name}: extreme bbox ({clip}) -> fallback to source page")
            single = fitz.open()
            single.new_page(width=page.rect.width, height=page.rect.height)
            single[0].show_pdf_page(single[0].rect, src_doc, ci)
            single.save(pdf_out); single.close()
        else:
            single = fitz.open()
            single.new_page(width=clip.width, height=clip.height)
            single[0].show_pdf_page(single[0].rect, src_doc, ci, clip=clip)
            single.save(pdf_out); single.close()
    src_doc.close()
    print(f"  OK   {name} -> {pdf_out} ({os.path.getsize(pdf_out)} bytes)")

    # Step 2: rasterize PDF -> PNG @ DPI
    png_out = os.path.join(FIG_OUT, f"{name}.png")
    try:
        doc = fitz.open(pdf_out)
        mat = fitz.Matrix(DPI / 72, DPI / 72)
        pix = doc[0].get_pixmap(matrix=mat)
        pix.save(png_out)
        doc.close()
        print(f"      PNG {png_out} ({pix.width}x{pix.height})")
    except ImportError:
        # Fallback: use pdftoppm (poppler)
        subprocess.run(
            ["pdftoppm", "-png", "-r", str(DPI), pdf_out, png_out.replace(".png", "")],
            check=True
        )
        # pdftoppm outputs <stem>-1.png, rename
        generated = png_out.replace(".png", "-1.png")
        if os.path.exists(generated):
            os.rename(generated, png_out)

    # Cleanup aux files in work_dir (never let cleanup abort the build)
    for ext in [".aux", ".log"]:
        f = os.path.join(work_dir, f"{name}{ext}")
        if os.path.exists(f):
            try:
                os.remove(f)
            except OSError:
                pass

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
