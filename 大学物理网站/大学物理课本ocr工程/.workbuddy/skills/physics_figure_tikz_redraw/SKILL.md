---
name: physics_figure_tikz_redraw
description: >
  This skill should be used when converting OCR-scanned textbook figure images (jpg/png scans of
  physics/engineering diagrams) into clean LaTeX/TikZ vector graphics. It applies when a project
  needs figures redrawn as exact vector art (not raster auto-tracing) so that text renders as real
  LaTeX math and geometry is crisp at any zoom. Triggers: "redraw figure as TikZ", "vectorize
  figure", "矢量化插图", "TikZ 重绘图", or any task where an OCR scan figure must become a vector
  PDF+PNG with proper math labels. It encodes the vol1 textbook pipeline: figures_src/*.tex →
  pdflatex → PDF → PNG@150DPI, with the iron rule that figure labels use Latin/Greek math only
  (no Chinese inside the figure).
---

# Physics Figure TikZ Redraw

## Overview

Rebuild OCR-scanned textbook figures as clean **TikZ vector graphics** (not raster auto-tracing).
The output is a PDF (vector, for TeX compilation) and a 150-DPI PNG (for markdown preview), named
by the original scan's hash so the markdown/TeX reference path can be swapped from `jpg` to `png`.

**Critical distinction:** auto-tracing tools (vtracer, potrace) are the *wrong* approach for
figures containing text labels — they fragment/distort glyphs and geometry. The correct approach is
to *redraw* the figure by hand/LLM as TikZ, with real LaTeX math labels. This matches the vol1
textbook project's `figures_src/` convention (236 hand-authored TikZ, 0 used `\includegraphics`,
0 contained Chinese).

## When To Use

- An OCR project has scan figures (`images_vol2/*.jpg`) that should become vector art.
- The user says "vectorize figure", "矢量化插图", "redraw as TikZ", etc.
- You need figures where labels are real, searchable LaTeX math (crisp at any scale).

Do **NOT** use this skill for: pure photographs (keep as jpg), or figures whose exact content
(data values, specific apparatus) cannot be known without viewing the scan (flag those for a
multimodal model or keep the original jpg).

## Conventions (Iron Rules)

1. **No Chinese inside the figure.** Labels must be Latin/Greek math/Latin words only
   (e.g. `$x$`, `$O$`, `$\varphi$`, `$F_{\mathrm{T}}$`, `$E_{\mathrm{p}}$`). Chinese descriptions
   stay in the markdown caption, never in the TikZ. (Compiling Chinese in a `pdflatex` figure
   without `ctex` aborts with a Unicode error.)
2. **Filename = original scan hash.** Name the source `<pages_RANGE_HASH>.tex` to match the scan it
   replaces, so the reference swap is 1:1.
3. **Double-track references:** markdown references `figures/<hash>.png`; TeX output references
   `figures/<hash>.pdf`. Both come from the same TikZ source.
4. **Compile with `pdflatex`** (not xelatex) — figures are ASCII math only.
5. **DPI = 150** for the PNG (matches vol1 standard: ~665px wide for a 4.4in figure).

## Workflow

### Step 1 — Locate the source scan and its caption
Grep the keep-list CSV / markdown to find the figure's full hash filename and its caption text.
The caption tells you what the figure shows; for *standard* physics diagrams (coordinate systems,
vectors, x-t curves, ray/optics diagrams, simple circuits, pendulums, energy curves) you can
reconstruct the figure from physics knowledge + the caption. For figures with no caption, only
"(a)/(b)" sublabels, photos, or specific data plots, **do not guess** — leave as jpg or flag for
a multimodal model.

### Step 2 — Write the TikZ source
Create `figures_src/<hash>.tex`. Use this header pattern:

```latex
\documentclass{article}
\usepackage[margin=5pt, paperwidth=9cm, paperheight=6cm]{geometry}
\usepackage{amsmath,amssymb}
\usepackage{tikz}
\usetikzlibrary{arrows.meta,calc}   % add patterns / decorations.pathmorphing as needed
\begin{document}
\begin{tikzpicture}[>=Stealth,scale=1.0,line cap=round,line join=round]
  % ... draw ...
\end{tikzpicture}
\end{document}
```

Notes:
- If the system has the `standalone` class (full TeX Live), prefer
  `\documentclass[border=5pt]{standalone}` instead of `article`+`geometry` (identical result,
  tighter crop). BasicTeX lacks `standalone` and cannot `sudo tlmgr install` it — use the
  `article`+`geometry` fallback (verified equivalent).
- Common TikZ idioms: `\draw[->]` arrows, `\coordinate`, `\node`, `\fill`, `plot (\x,{f(\x)})`
  for curves, `rotate around={angle:(p)}` for rotated bodies, `pattern=north east lines` for
  hatched supports (requires `\usetikzlibrary{patterns}`).

### Step 3 — Compile + rasterize
Run the bundled `scripts/build_figures.py`:

```bash
python build_figures.py                      # build ALL .tex in figures_src/
python build_figures.py <name>               # build one (name with or without .tex)
```

It compiles each `.tex` with `pdflatex` to a PDF, then rasterizes the PDF to a 150-DPI PNG via
PyMuPDF (falls back to `pdftoppm`). Outputs both to `chapters_vol2/figures/` (or the project's
figure output dir). On failure it prints the offending `.log` error lines.

### Step 4 — Swap the markdown reference
Replace `![...](../images_vol2/<hash>.jpg)` with `![...](figures/<hash>.png)` in the chapter
markdown. The TeX converter should map `png`→`pdf` automatically (mirror vol1's `md2tex`).

### Step 5 — Verify
Recompile the chapter TeX and confirm 0 missing-figure / 0 LaTeX errors. Keep the original jpg in
`images_vol2/` as backup; never delete scan sources.

## Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| `File 'standalone.cls' not found` | BasicTeX missing it | Use `article`+`geometry` header (above) |
| `Unicode character X` compile abort | Chinese in figure | Remove Chinese; keep in caption |
| `You need to say \usetikzlibrary{patterns}` | used hatch w/o lib | add `patterns` to `\usetikzlibrary` |
| Fragmented/distorted text in output | used auto-tracer | Redraw as TikZ instead (this skill) |

## Resources

- `scripts/build_figures.py` — compile+rasterize driver (pdflatex → PDF → PNG@150DPI).
