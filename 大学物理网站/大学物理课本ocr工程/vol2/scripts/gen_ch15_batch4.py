#!/usr/bin/env python3
"""Generate TikZ source for vol2 chapter 15 figures batch 4 (46-60)."""
import os, math

SRC_DIR = "/Users/xm/Desktop/大学物理课本ocr工程/vol2/figures_src"
os.makedirs(SRC_DIR, exist_ok=True)

def write(name, body, width="8cm", height="6cm", extra_libs=None):
    path = os.path.join(SRC_DIR, f"{name}.tex")
    libs = "arrows.meta,calc"
    if extra_libs:
        libs += "," + extra_libs
    tex = f"""\\documentclass{{article}}
\\usepackage[margin=5pt, paperwidth={width}, paperheight={height}]{{geometry}}
\\usepackage{{amsmath,amssymb}}
\\usepackage{{tikz}}
\\usetikzlibrary{{{libs}}}

\\begin{{document}}
\\begin{{tikzpicture}}[>=Stealth,scale=1.0,line cap=round,line join=round]

{body}
\\end{{tikzpicture}}
\\end{{document}}
"""
    with open(path, "w", encoding="utf-8") as f:
        f.write(tex)
    print("wrote", path)

# ---------- 46. blank placeholder: angular coordinate theta ----------
write("pages_350_400_50a82f1c4eb17a11abd66e0299b134e4782277111bfc1dbe8db964e51f59376d", r"""
  \draw[->] (0,0) -- (0,3) node[above] {$z$};
  \draw[->] (0,0) -- (2.5,0) node[right] {$r$};
  \draw[thick,blue] (0,0) -- (1.8,2.2);
  \draw (0,1.0) arc (90:50:1.0);
  \node at (0.35,1.25) {$\theta$};
""")

# ---------- 47. blank placeholder: azimuthal coordinate phi ----------
write("pages_350_400_09ba722d39459b9ca39dfc74d85e4732749ce93595a13d5a331ef543a0dc10f6", r"""
  \draw[->] (0,0) -- (2.8,0) node[right] {$x$};
  \draw[->] (0,0) -- (0,2.5) node[above] {$z$};
  \draw[dashed] (0,0) -- (2.0,1.8);
  \draw (0,0.8) arc (90:40:0.8);
  \node at (0.45,0.9) {$\varphi$};
  \node[right] at (2.0,1.8) {$P$};
""")

# ---------- 48. spherical volume element ----------
write("pages_350_400_506f4070cd4adfab73db422d32930748f0b742b0c08d3972d095109aa9c4793b", r"""
  % origin and radial lines
  \draw[->] (0,0,0) -- (3.5,0,0) node[right] {$x$};
  \draw[->] (0,0,0) -- (0,3,0) node[above] {$z$};
  \draw[->] (0,0,0) -- (0,0,2.5) node[below left] {$y$};
  % point at (r,theta,phi)
  \coordinate (P) at (2.0,2.2,1.4);
  \fill[red] (P) circle (1.5pt);
  \node[above] at (P) {$P$};
  % dr edge
  \draw[thick,blue] (P) -- (2.4,2.6,1.6);
  \node[right] at (2.3,2.5,1.6) {$dr$};
  % theta arc
  \draw[thick,blue] (0,0,0) -- (P);
  \draw (0,1.2,0) arc (90:48:1.2);
  \node at (0.35,1.3,0) {$\theta$};
  % phi arc on xy-ish plane
  \draw[dashed,gray] (0,0,0) -- (2.2,0,1.5);
  \draw (0,0.7,0) arc (90:35:0.7);
  \node at (0.5,0.55,0) {$\varphi$};
  % volume element label
  \node at (1.0,-0.6,0) {$dV=r^2\sin\theta\,dr\,d\theta\,d\varphi$};
""")

# ---------- 49. blank placeholder: n=2 radial probability ----------
write("pages_350_400_365d08df9b2145527b3c488dced88c2c8d8b58cff3077baf06936e20667a655a", r"""
  \draw[->] (-0.2,0) -- (4.5,0) node[right] {$r/a_0$};
  \draw[->] (0,-0.2) -- (0,2.5) node[above] {$P$};
  \draw[thick,blue,smooth] plot coordinates {
    (0,0) (0.3,0.2) (0.8,1.0) (1.5,1.6) (2.5,1.2) (3.5,0.5) (4.0,0.2)
  };
  \node[above] at (1.5,1.7) {$n=2$};
""")

# ---------- 50. ground-state radial probability ----------
write("pages_350_400_1ba2bbbd5926dc55c7159102dd3fd6c04038a49fab93fb7b65ba8684fd0af7bb", r"""
  \draw[->] (-0.2,0) -- (5,0) node[right] {$r/a_0$};
  \draw[->] (0,-0.2) -- (0,2.5) node[above] {$P(r)$};
  \draw[thick,blue,smooth] plot coordinates {
    (0,0) (0.2,0.15) (0.5,0.6) (1.0,1.3) (1.5,1.7) (2.0,1.5) (3.0,0.8) (4.0,0.3) (4.8,0.1)
  };
  \draw[dashed] (1.5,1.7) -- (1.5,-0.15);
  \node[below] at (1.5,-0.25) {$1$};
""")

# ---------- 51. QM vs Bohr radial distribution ----------
write("pages_350_400_8244e0b6c513b3c069f434a2d4bd84246cd5c97a696e6d1ecd1e7884ceb5917b", r"""
  \draw[->] (-0.2,0) -- (5,0) node[right] {$r/a_0$};
  \draw[->] (0,-0.2) -- (0,2.5) node[above] {$P(r)$};
  \draw[thick,blue,smooth] plot coordinates {
    (0,0) (0.2,0.15) (0.5,0.6) (1.0,1.3) (1.5,1.7) (2.0,1.5) (3.0,0.8) (4.0,0.3) (4.8,0.1)
  };
  % Bohr prediction: spike at a0
  \draw[very thick,red] (1.5,0) -- (1.5,2.2);
  \node[blue] at (3.5,1.8) {\small QM};
  \node[red] at (2.0,2.0) {\small Bohr};
""")

# ---------- 52. electron spin quantization ----------
write("pages_350_400_5733d4f5d7a48240fcfb83316c50070f9c307c363324bece53be62d20f951b09", r"""
  \draw[->] (0,0) -- (0,3.2) node[above] {$z$};
  \draw[->,blue,very thick] (0,0) -- (1.3,2.6);
  \node[right] at (1.3,2.6) {$\vec S$};
  \draw[dashed] (0,0) -- (1.3,0);
  \draw[dashed] (1.3,0) -- (1.3,2.6);
  \draw (0,1.0) arc (90:63:1.0);
  \node at (0.35,1.15) {$\theta$};
  \node[right] at (1.45,1.3) {$S_z=+\frac{\hbar}{2}$};
  \node[right] at (1.45,0.9) {$S_z=-\frac{\hbar}{2}$};
""")

# ---------- 53. Stern-Gerlach apparatus ----------
write("pages_350_400_80f6945e8c063b1cca705ed261db99c4b217f31829209da5bbc65f3ed2271ee9", r"""
  % oven
  \draw[thick,fill=gray!30] (0,1.3) rectangle (1.0,2.3);
  \node at (0.5,1.8) {\small oven};
  % collimating slit
  \draw[thick] (1.5,1.4) -- (1.6,1.4);
  \draw[thick] (1.5,2.2) -- (1.6,2.2);
  % magnet with pole pieces
  \draw[thick,fill=gray!50] (2.0,2.3) -- (3.5,2.3) -- (3.5,2.0) -- (2.3,2.0) -- cycle;
  \draw[thick,fill=gray!50] (2.0,1.3) -- (3.5,1.3) -- (3.5,1.0) -- (2.3,1.0) -- cycle;
  \node at (2.8,2.15) {\small N};
  \node at (2.8,1.15) {\small S};
  % beam split
  \draw[->,blue,thick] (1.0,1.8) -- (2.1,1.8);
  \draw[->,blue,thick] (3.3,1.8) -- (4.5,2.4);
  \draw[->,blue,thick] (3.3,1.8) -- (4.5,1.2);
  % screen
  \draw[thick] (4.8,0.8) -- (4.8,2.8);
  \fill[blue] (4.8,2.4) circle (2pt);
  \fill[blue] (4.8,1.2) circle (2pt);
""")

# ---------- 54. multi-electron atom shells ----------
write("pages_350_400_539d160a5c59928b51fa9615ed1512c3f64bfc3d31d3ed3cc251c9f82c545804", r"""
  % nucleus
  \fill[red] (3,1.5) circle (8pt);
  \node at (3,1.5) {\small $+Ze$};
  % shells
  \draw[thick,blue] (3,1.5) circle (0.8);
  \draw[thick,blue] (3,1.5) circle (1.5);
  \draw[thick,blue] (3,1.5) circle (2.2);
  \node[right] at (3.85,1.5) {\small K};
  \node[right] at (4.55,1.5) {\small L};
  \node[right] at (5.25,1.5) {\small M};
  % electrons
  \foreach \a in {30,90,150,210,270,330} {
    \fill[green!60!black] ($(3,1.5)+(\a:0.8)$) circle (2pt);
  }
  \foreach \a in {20,60,100,140,180,220,260,300,340} {
    \fill[green!60!black] ($(3,1.5)+(\a:1.5)$) circle (2pt);
  }
""")

# ---------- 55. atomic quantum-state order (Aufbau) ----------
write("pages_350_400_eeafa3f1ccfb6d64f626988dc0dbdf3c7c18ba9f46afad81f76700a30c07c091", r"""
  % energy axis
  \draw[->] (0.5,0) -- (0.5,5) node[above] {$E$};
  % levels (horizontal) and labels
  \draw[thick] (0.7,0.6) -- (2.2,0.6) node[right] {$1s$};
  \draw[thick] (0.7,1.2) -- (2.2,1.2) node[right] {$2s$};
  \draw[thick] (2.6,1.4) -- (4.1,1.4) node[right] {$2p$};
  \draw[thick] (0.7,1.9) -- (2.2,1.9) node[right] {$3s$};
  \draw[thick] (2.6,2.1) -- (4.1,2.1) node[right] {$3p$};
  \draw[thick] (0.7,2.6) -- (2.2,2.6) node[right] {$4s$};
  \draw[thick] (4.5,2.8) -- (6.0,2.8) node[right] {$3d$};
  \draw[thick] (2.6,3.0) -- (4.1,3.0) node[right] {$4p$};
  % filling arrows
  \draw[->,red,thick] (1.2,0.6) -- (1.2,1.2);
  \draw[->,red,thick] (1.2,1.2) -- (3.2,1.4);
  \draw[->,red,thick] (3.2,1.4) -- (1.2,1.9);
  \draw[->,red,thick] (1.2,1.9) -- (3.2,2.1);
  \draw[->,red,thick] (3.2,2.1) -- (1.2,2.6);
  \draw[->,red,thick] (1.2,2.6) -- (5.0,2.8);
""")

# ---------- 56. blank placeholder: energy levels for transitions ----------
write("pages_350_400_441e51df24391b92f6ea97096a6c2e628d99fc62867686a9d854d1a465b48080", r"""
  \draw[->] (0,0) -- (0,3) node[above] {$E$};
  \draw[thick] (0.5,2.5) -- (2.0,2.5) node[right] {$E_2$};
  \draw[thick] (0.5,0.5) -- (2.0,0.5) node[right] {$E_1$};
  \draw[<->] (2.2,0.5) -- (2.2,2.5);
  \node[right] at (2.3,1.5) {$h\nu$};
""")

# ---------- 57. spontaneous emission ----------
write("pages_350_400_e44db26a16c36b8e3cd9c0ffa3db6a0307e6c2d8a770767fa22677ca751de9a6", r"""
  % atom
  \fill[blue] (0.5,1.5) circle (5pt);
  % energy levels
  \draw[->] (1.5,0) -- (1.5,3) node[above] {$E$};
  \draw[thick] (1.7,2.5) -- (3.2,2.5) node[right] {$E_2$};
  \draw[thick] (1.7,0.5) -- (3.2,0.5) node[right] {$E_1$};
  \draw[->,red,very thick] (2.0,2.5) -- (2.0,0.5);
  \draw[->,red,very thick] (0.8,1.5) -- (2.5,2.8);
  \node[above] at (1.8,2.85) {$h\nu$};
""")

# ---------- 58. blank placeholder: photons stimulating ----------
write("pages_350_400_12e0a5facb52b9a225d0c5ff2503807e89c929438c71a68fa8cbe2648c628561", r"""
  \draw[->,red,very thick] (0,2.5) -- (1.2,2.5);
  \fill[blue] (1.5,2.5) circle (4pt);
  \draw[->,red,very thick] (1.8,2.5) -- (3.0,2.5);
  \node[below] at (1.5,2.3) {$h\nu$};
""")

# ---------- 59. absorption ----------
write("pages_350_400_d19cb4bd83f06bf2032cc243ccf0bb1f90edef648127b57f0667739896b1c964", r"""
  \fill[blue] (0.5,1.5) circle (5pt);
  \draw[->] (1.5,0) -- (1.5,3) node[above] {$E$};
  \draw[thick] (1.7,2.5) -- (3.2,2.5) node[right] {$E_2$};
  \draw[thick] (1.7,0.5) -- (3.2,0.5) node[right] {$E_1$};
  \draw[->,red,very thick] (0.8,2.8) -- (1.8,1.6);
  \draw[->,red,very thick] (2.0,0.5) -- (2.0,2.5);
  \node[above] at (0.8,2.95) {$h\nu$};
""")

# ---------- 60. blank placeholder: emission cascade ----------
write("pages_350_400_dfdcdd7f5f777324cde43df2143eca416ca12535c9b763e5f3ef8c065c39ab0f", r"""
  \draw[->] (0,0) -- (0,3) node[above] {$E$};
  \draw[thick] (0.2,2.5) -- (1.7,2.5) node[right] {$E_3$};
  \draw[thick] (0.2,1.5) -- (1.7,1.5) node[right] {$E_2$};
  \draw[thick] (0.2,0.5) -- (1.7,0.5) node[right] {$E_1$};
  \draw[->,red,thick] (0.9,2.5) -- (0.9,1.5);
  \draw[->,red,thick] (0.9,1.5) -- (0.9,0.5);
  \node[right] at (1.0,2.0) {$h\nu_{32}$};
  \node[right] at (1.0,1.0) {$h\nu_{21}$};
""")

print("batch4 done")
