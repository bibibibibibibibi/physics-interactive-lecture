# Markdown → LaTeX Conversion

Tools in project root:
- `md2tex.py` — convert one `_fixed.md` → `.tex`
- `batch_convert.py` — convert all chapters, build `physics_vol1.tex` master (`\include` per chapter), copy `images/`

## Run
```bash
python md2tex.py chapters/01_第一章_质点运动学_fixed.md     # single
python batch_convert.py                                       # all + master
cd tex_output && xelatex -interaction=nonstopmode physics_vol1.tex   # run twice for cross-refs
```
XeLaTeX on this machine: `C:\texlive\2023\bin\windows\xelatex.exe`.

## Conversion Rules
| Markdown | LaTeX |
|----------|-------|
| `## 第X章 title` | `\chapter{title}` |
| `## N-N title` | `\section{title}` |
| `## 一、title` | `\section{title}` |
| `### N. title` | `\subsection{title}` |
| `### 一、title` | `\subsection{title}` |
| `#### N. title` | `\subsubsection{title}` |
| any other `## x` | `\section*{x}` (bold stripped) |
| any other `### x` | `\subsection*{x}` (bold stripped) |
| `**text**` | `\textbf{text}` |
| `![](path)` | figure env + `\includegraphics` |
| pipe table | `tabular` |
| `---` | removed |
| `$$...\tag{...}$$` | `\begin{equation}...\end{equation}` |
| `$$...$$` (no tag) | kept as `$$...$$` |

Preamble: `\documentclass[12pt,a4paper]{ctexbook}` + amsmath, amssymb, graphicx, hyperref, geometry (margin 2.5cm).

## Critical Converter Pitfalls (already handled in md2tex.py — do not regress)
1. `\tag` is only valid inside `equation`/`align`, NOT `$...$`. So `$...\tag{...}$` MUST become `\begin{equation}...\end{equation}` (`preprocess_math`, uses `re.DOTALL` for multi-line).
2. `fix_single_dollar_displays` MUST skip lines already starting with `$`, else it re-wraps `$$...$$` and creates `$$...$

` triple-dollar corruption.
3. Strip OCR artifact tags `\tag{得}`/`\tag{即}` BEFORE math processing.
4. Catch-all heading handlers (`## `→`\section*`, `### `→`\subsection*`) are required or headings like `## 问题`/`## 习题` leak `#` into vertical mode → `#` error.

## Images
Markdown refs are FLAT: `images/pages_0_50_<hash>.jpg`. Do NOT restructure into subdirs. Copy all images flat into the output folder's `images/`.

## Top Compile Error & Fix
**Symptom:** `\end{equation*}` mismatch, or "Display math should end with $$".
**Cause:** a display equation in the source `.md` is missing its closing `$` (usually a `\tag{X-Y}` line).
**Diagnose:** scan source per line; any line with an ODD `$` count is the offender.
**Fix:** add the trailing `$` in the `_fixed.md`, re-run `batch_convert.py`, recompile.

## Success criterion
`xelatex` finishes with **0 errors, 0 warnings**, full page count, TOC and cross-refs resolved (run twice).
