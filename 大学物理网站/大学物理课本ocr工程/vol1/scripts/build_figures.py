#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
vol1 figure build pipeline.
对 figures_src/<name>.tex (standalone TikZ):
  1. pdflatex 编译 -> <name>.pdf  ->  vol1/tex_output/figures/   (正文 TeX 引用)
  2. fitz 栅格化 150DPI -> <name>.png -> vol1/chapters/figures/  (md 预览引用)
用法:
  python3 build_figures.py                 # 全部
  python3 build_figures.py stem1 stem2 ... # 指定 stem（不含扩展名）
"""
import os, sys, subprocess, glob, shutil

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FIG_SRC = os.path.join(BASE, "figures_src")
PDF_OUT = os.path.join(BASE, "tex_output", "figures")
PNG_OUT = os.path.join(BASE, "chapters", "figures")
TEXBIN = "/Library/TeX/texbin/xelatex"
DPI = 150


def find_tex(stems):
    if stems:
        expanded = []
        for a in stems:
            if a.startswith('@'):
                with open(a[1:], encoding='utf-8') as fh:
                    expanded += [l.strip() for l in fh if l.strip()]
            else:
                expanded.append(a)
        return [s if s.endswith(".tex") else s + ".tex" for s in expanded]
    return sorted(glob.glob(os.path.join(FIG_SRC, "*.tex")))


def crop_to_content(in_path, out_path, margin_pt=5):
    """用 fitz 按内容包围盒裁切（等效 standalone 紧致边框）。
    关键：必须用 show_pdf_page+clip 重建页面。直接 set_mediabox 在 xelatex
    输出上会导致内容渲染空白（PyMuPDF 已知问题）。"""
    import fitz
    doc = fitz.open(in_path)
    page = doc[0]
    bbox = None
    for d in page.get_drawings():
        r = fitz.Rect(d["rect"])
        bbox = r if bbox is None else bbox | r
    for w in page.get_text("words"):
        r = fitz.Rect(w[:4])
        bbox = r if bbox is None else bbox | r
    if bbox is None:
        # 无内容，原样复制
        doc.save(out_path)
        doc.close()
        return
    m = margin_pt
    expanded = fitz.Rect(bbox.x0 - m, bbox.y0 - m,
                         bbox.x1 + m, bbox.y1 + m)
    clip = expanded & page.rect
    new = fitz.open()
    np = new.new_page(width=clip.width, height=clip.height)
    np.show_pdf_page(np.rect, doc, 0, clip=clip)
    new.save(out_path)
    doc.close()
    new.close()


def compile_one(tex_path):
    name = os.path.splitext(os.path.basename(tex_path))[0]
    env = os.environ.copy()
    env["TEXINPUTS"] = f"{FIG_SRC}:" + env.get("TEXINPUTS", "")
    r = subprocess.run(
        [TEXBIN, "-interaction=nonstopmode", "-halt-on-error",
         "-output-directory", FIG_SRC, tex_path],
        capture_output=True, text=True, timeout=90, env=env
    )
    src_pdf = os.path.join(FIG_SRC, f"{name}.pdf")
    if r.returncode != 0 or not os.path.exists(src_pdf):
        print(f"  FAIL {name}: xelatex rc={r.returncode}")
        log = os.path.join(FIG_SRC, f"{name}.log")
        if os.path.exists(log):
            with open(log, errors="replace") as lf:
                errs = [l for l in lf.readlines() if "!" in l or "Error" in l][-8:]
                if errs:
                    print("  " + "".join(errs)[-400:])
        return False
    # 紧致裁切（show_pdf_page+clip，避免 set_mediabox 致空白的 bug）
    crop_pdf = os.path.join(FIG_SRC, f"{name}_crop.pdf")
    try:
        crop_to_content(src_pdf, crop_pdf)
    except Exception as e:
        print(f"  WARN {name}: 裁切失败，回退原始 PDF {e}")
        shutil.copy2(src_pdf, crop_pdf)
    final_pdf = crop_pdf
    os.makedirs(PDF_OUT, exist_ok=True)
    os.makedirs(PNG_OUT, exist_ok=True)
    shutil.copy2(final_pdf, os.path.join(PDF_OUT, f"{name}.pdf"))
    # PNG: 用 fitz 渲染（保留完整 A4，白边不影响 md 预览）
    png_out = os.path.join(PNG_OUT, f"{name}.png")
    try:
        import fitz
        doc = fitz.open(os.path.join(PDF_OUT, f"{name}.pdf"))
        pix = doc[0].get_pixmap(matrix=fitz.Matrix(DPI / 72, DPI / 72))
        pix.save(png_out)
        doc.close()
    except Exception as e:
        print(f"  WARN {name}: PNG 生成失败 {e}")
        return False
    for ext in (".aux", ".log", "_crop.pdf"):
        f = os.path.join(FIG_SRC, f"{name}{ext}")
        if os.path.exists(f):
            try: os.remove(f)
            except OSError: pass
    print(f"  OK   {name}  PDF+{DPI}dpi PNG")
    return True


def main():
    stems = [os.path.splitext(os.path.basename(x))[0]
             for x in find_tex(sys.argv[1:])]
    if not stems:
        print("无 .tex"); return
    ok = fail = 0
    for s in stems:
        if compile_one(os.path.join(FIG_SRC, s + ".tex")):
            ok += 1
        else:
            fail += 1
    print(f"\n完成: {ok} 成功, {fail} 失败, 共 {ok+fail}")


if __name__ == "__main__":
    main()
