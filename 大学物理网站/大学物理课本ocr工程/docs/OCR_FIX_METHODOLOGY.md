# OCR Physics Textbook Fix Methodology

## Overview
This guide documents the complete workflow for fixing OCR-damaged Chinese university physics textbook markdown files. The source is 《物理学》第五版 (Physics, 5th Edition), OCR'd from PDF scans. The OCR software severely corrupted mathematical formulas while mostly preserving Chinese text.

## OCR Error Patterns → Fix Mapping

### Math Delimiter Issues
| Pattern | Fix |
|---------|-----|
| `E = ...` (no `$` delimiters) | `$E = ...$` |
| `\mathcal{E}` rendered as garbled char | `$\mathcal{E}$` |
| Display math on separate lines without `$$` | Wrap with `$$...$$` |

### Common OCR Garbage
| OCR Output | Correct |
|-----------|---------|
| `\pmb` or `\mathpmb` | `\mathbf` |
| `\overrightharpoon` | `\overrightarrow` or `\mathbf` |
| `\^{}` artifacts | Remove entirely |
| `${ \pmb F }` | `$\mathbf{F}$` |
| `\mathbf{\nabla}_t` | Remove or fix contextually |
| `\dot{t}` or `\dot{\imath}` | `\mathbf{i}` (unit vector) |
| `\dot{\jmath}` | `\mathbf{j}` |
| `\bar{r}` or `\vec{r}` mixed | Standardize to `\mathbf{r}` for position vector |
| `\varrho` for unit vector e | `\mathbf{e}` |
| `\mathinner` | Remove, use normal braces |
| `\cfrac` in inline | `\frac` |

### Number Formatting
| OCR Output | Correct |
|-----------|---------|
| `1 0 ^ { - 1 9 }` | `10^{-19}` |
| `1 . 6 0 2` | `1.602` |
| `{ 1 0 } ^ { 5 }` | `10^{5}` |

### Equation Numbering
| OCR Output | Correct |
|-----------|---------|
| `\tag{5-1}` scattered as image | `\tag{5-1}` on the equation |

### Garbled Arrays (OCR re-scanning artifacts)
Lines like `\begin{array}...\sum\sum\sum...` with repeated characters are OCR hallucinations. Replace with the actual physics formula based on context.

### Unit Formatting
| OCR Output | Correct |
|-----------|---------|
| `\mathrm { ~ m ~ }` | `\ \mathrm{m}` |
| `\mathrm { ~ V ~ } \circ \mathrm { ~ m ~ } ^ { - 1 }` | `\mathrm{V \cdot m^{-1}}` |
| `\mathbb { N } \cdot \mathbb { C } ^ { - 1 }` | `\mathrm{N \cdot C^{-1}}` |
| `\mathbf { V } ^ { \textcircled { 1 }` | `\mathrm{V}` (remove footnote artifacts) |

### Symbol Standardization
| OCR Output | Correct |
|-----------|---------|
| `\varepsilon _ { 0 }` | `\varepsilon_0` |
| `\varepsilon _ { \mathrm { r } }` | `\varepsilon_{\mathrm{r}}` |
| `\mu _ { 0 }` | `\mu_0` |
| `\Phi _ { \mathrm { e } }` | `\Phi_{\mathrm{e}}` |
| `\mathbf { \cal E }` | `\mathbf{E}` or `\mathcal{E}` (context dependent) |
| `\mathscr { E }` | `\mathcal{E}` |

### Vector Formatting
- Use `\mathbf{E}` for electric field, `\mathbf{B}` for magnetic field
- Use `\mathbf{v}` for velocity, `\mathbf{r}` for position
- Use `\mathbf{F}` for force, `\mathbf{P}` for polarization
- Use `\mathbf{e}_r` for unit vectors
- Use `\mathrm{d}\mathbf{l}` for line elements

## Workflow

### Phase 1: Read & Analyze
1. Read the full OCR original markdown file
2. Identify all section headers (`## ` for sections, `### ` for subsections)
3. Note which sections have heavy math vs mostly text
4. Identify duplicate/redundant content (OCR often re-scans the same page twice)

### Phase 2: Content Planning
1. Map out the chapter structure: sections → subsections → examples → problems → exercises
2. The target line count for a complete chapter is typically 800-1500 lines
3. A chapter that's been compressed to 200-500 lines needs a full rewrite

### Phase 3: Write Clean Version
Use Python scripts to write/append content:
```python
#!/usr/bin/env python3
# -*- coding: utf-8 -*-
content = r"""..."""  # raw string preserves all LaTeX backslashes
with open('chapters/XX_fixed.md', 'a', encoding='utf-8') as f:
    f.write(content)
```
Execute with `python script.py` (Windows uses `python`, not `python3`).

### Phase 4: Quality Checks
1. `grep` for OCR garbage patterns: `\\pmb`, `\\mathpmb`, `\\^{}`, `\\overrightharpoon`
2. Verify all `$...$` and `$$...$$` pairs are balanced
3. Check section headers are complete (`grep "^## "`)
4. Verify line count is reasonable (compare with OCR original, accounting for garbage removal)
5. Spot-check physics formulas for correctness

## Content Rules (CRITICAL)

1. **Chinese text must be preserved VERBATIM** — no summarization, no compression, no paraphrasing
2. **All physics content preserved** — every example, derivation, problem, exercise
3. **Math must be correct LaTeX** — properly delimited, correctly formatted
4. **No OCR garbage** — zero tolerance for garbled arrays, artifact characters
5. **Image references preserved** — all `![](images/...)` links kept as-is
6. **Table data preserved** — OCR'd HTML tables should be converted to clean markdown tables

## File Naming Convention
- Original: `chapters/XX_第X章_中文标题.md`
- Fixed: `chapters/XX_第X章_中文标题_fixed.md`

## Markdown → LaTeX Conversion

Use `md2tex.py` to convert fixed `_fixed.md` to compilable `.tex`:

```bash
python md2tex.py chapters/01_第一章_质点运动学_fixed.md
cd chapters && xelatex 01_第一章_质点运动学.tex
```

### Key conversion rules:
| Markdown | LaTeX |
|----------|-------|
| `## 第X章 title` | `\chapter{title}` |
| `## N-N title` | `\section{title}` |
| `## 一、title` | `\section{title}` |
| `### N. title` | `\subsection{title}` |
| `#### N. title` | `\subsubsection{title}` |
| `**text**` | `\textbf{text}` |
| `![](path)` | `\begin{figure}...\end{figure}` |
| Pipe tables | `\begin{tabular}...\end{tabular}` |
| `---` | removed |
| `$$...\tag{...}$$` | `\begin{equation}...\end{equation}` |
| `$$...$$` (no tag) | kept as `$$...$$` |

### Critical converter bugs fixed:
1. `fix_single_dollar_displays` must skip `$$...$$` lines (only wrap single `$...$`)
2. OCR artifacts like `\tag{得}`, `\tag{即}` must be stripped before math processing  
3. Multi-line `$$...$$` requires `re.DOTALL` flag for regex matching

## Common Pitfalls
- **Never use bash heredoc** for LaTeX content — backticks and special chars break
- **Always use Python raw strings** (`r"""..."""`) for LaTeX
- **Write in batches** — a single Write tool call can't handle 1000+ lines reliably
- **Don't trust OCR equation numbers** — they're often images, need to be reconstructed from context
- **Subscript/superscript artifacts** — OCR often inserts extra spaces like `q _ { 0 }` instead of `q_0`
