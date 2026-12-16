# OCR Error Patterns → Fix Mapping

Source: 《物理学》第五版 OCR. Apply these substitutions when repairing math.

## Math Delimiters
| OCR Output | Fix |
|-----------|-----|
| `E = ...` (no delimiters) | `$E = ...$` |
| Display math on own line, no `$$` | wrap `$$...$$` |
| `$...\tag{...}$` (tag in inline math) | `\begin{equation}...\end{equation}` |

## Common OCR Garbage
| OCR Output | Correct |
|-----------|---------|
| `\pmb`, `\mathpmb` | `\mathbf` |
| `\overrightharpoon` | `\overrightarrow` or `\mathbf` |
| `\^{}` artifacts | remove |
| `${ \pmb F }` | `$\mathbf{F}$` |
| `\dot{t}`, `\dot{\imath}` | `\mathbf{i}` (unit vector) |
| `\dot{\jmath}` | `\mathbf{j}` |
| `\bar{r}`, `\vec{r}` | `\mathbf{r}` (position) |
| `\varrho` (unit vector e) | `\mathbf{e}` |
| `\mathinner` | remove, normal braces |
| `\cfrac` inline | `\frac` |

## Garbled Arrays
Lines like `\begin{array}...\sum\sum\sum...` with repeated chars are OCR hallucinations. Replace with the actual physics formula inferred from context.

## Number Formatting
| OCR Output | Correct |
|-----------|---------|
| `1 0 ^ { - 1 9 }` | `10^{-19}` |
| `1 . 6 0 2` | `1.602` |
| `{ 1 0 } ^ { 5 }` | `10^{5}` |
| `q _ { 0 }` | `q_0` |

## Units
| OCR Output | Correct |
|-----------|---------|
| `\mathrm { ~ m ~ }` | `\ \mathrm{m}` |
| `\mathrm { ~ V ~ } \circ \mathrm { ~ m ~ } ^ { - 1 }` | `\mathrm{V \cdot m^{-1}}` |
| `\mathbb { N } \cdot \mathbb { C } ^ { - 1 }` | `\mathrm{N \cdot C^{-1}}` |
| `\mathbf { V } ^ { \textcircled { 1 }` | `\mathrm{V}` (drop footnote artifact) |

## Symbols
| OCR Output | Correct |
|-----------|---------|
| `\varepsilon _ { 0 }` | `\varepsilon_0` |
| `\varepsilon _ { \mathrm { r } }` | `\varepsilon_{\mathrm{r}}` |
| `\mu _ { 0 }` | `\mu_0` |
| `\Phi _ { \mathrm { e } }` | `\Phi_{\mathrm{e}}` |
| `\mathbf { \cal E }`, `\mathscr { E }` | `\mathcal{E}` |

## OCR artifact `\tag` (strip these)
`\tag{得}`, `\tag{即}`, `\tag{有}`, `\tag{或}`, `\tag{解}` — Chinese OCR noise, remove entirely.

## Vector Conventions
- `\mathbf{E}` electric field, `\mathbf{B}` magnetic field
- `\mathbf{v}` velocity, `\mathbf{r}` position, `\mathbf{F}` force, `\mathbf{P}` polarization
- `\mathbf{e}_r` unit vectors, `\mathrm{d}\mathbf{l}` line elements
