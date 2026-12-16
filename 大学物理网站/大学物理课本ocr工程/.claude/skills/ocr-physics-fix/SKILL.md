---
name: ocr-physics-fix
description: Fix OCR-damaged Chinese physics textbook markdown files where math is corrupted but Chinese text is preserved. Use when the user provides an OCR'd .md file (e.g. from 《物理学》 or similar Chinese STEM textbooks) and asks to repair/restore/clean the formulas, or to convert it to compilable LaTeX. Handles garbled LaTeX, missing $ delimiters, OCR artifacts, and produces a _fixed.md plus optional .tex output.
---

# OCR Physics Textbook Fix

Repair OCR-damaged Chinese university physics textbook markdown. The OCR preserves Chinese prose but severely corrupts math. Your job: restore correct LaTeX math while keeping ALL Chinese text verbatim.

## Golden Rules (non-negotiable)

1. **Chinese text VERBATIM** — never summarize, compress, or paraphrase prose.
2. **Preserve ALL content** — every example, derivation, problem (问题), exercise (习题), table, and `![](images/...)` reference.
3. **Math must be valid LaTeX** — properly delimited and balanced.
4. **Zero OCR garbage** — no garbled arrays or artifact characters may survive.

## Workflow

### 1. Analyze
- Read the whole file. Map structure: `##` sections, `###` subsections, examples, 问题, 习题.
- Note duplicate pages (OCR often re-scans a page twice — dedupe).
- Compressed chapters (200–500 lines) usually need full rewrite; complete ones (800–1500 lines) need targeted fixes.

### 2. Write clean version with Python raw strings
Never use bash heredoc (backticks/`$` break). Write in batches of a few hundred lines:

```python
# -*- coding: utf-8 -*-
content = r"""...markdown with LaTeX..."""   # r-string preserves backslashes
with open('chapters/XX_..._fixed.md', 'a', encoding='utf-8') as f:
    f.write(content)
```
Run with `python script.py` (Windows: `python`, not `python3`). Delete temp scripts when done.

### 3. Apply the error-pattern fixes
See `references/error-patterns.md` for the full OCR-garbage → correct-LaTeX mapping tables (math delimiters, `\pmb`→`\mathbf`, number spacing `1 0 ^ { - 1 9 }`→`10^{-19}`, units, vectors, symbols).

### 4. Verify quality
- `grep` for leftover garbage: `\\pmb`, `\\mathpmb`, `\\overrightharpoon`, `\\^{}`, `\\mathinner`.
- **Balanced `$`**: every line must have an EVEN number of `$`. An odd count = a missing closing `$` (the #1 cause of LaTeX "Display math should end with $" / `\end{equation*}` mismatch errors). Scan per line to find offenders.
- `grep "^## "` to confirm all section headers present.
- Spot-check physics formulas for correctness.

### 5. (Optional) Convert to LaTeX and compile
Use the project's `md2tex.py` (single chapter) or `batch_convert.py` (all chapters + master doc + images). See `references/latex-conversion.md` for the conversion rules, the critical converter pitfalls, and the XeLaTeX validation loop (`xelatex -interaction=nonstopmode`, run twice for cross-refs).

## Naming
- Original: `chapters/XX_第X章_标题.md`
- Fixed: `chapters/XX_第X章_标题_fixed.md`

## Most common failure
Unbalanced `$` from a missing closing delimiter on a `\tag{...}` display equation. Symptom in the .log: `\end{equation*}` mismatch or "Display math should end with $$". Fix by adding the trailing `$` to that source line, then re-run conversion + compile.
