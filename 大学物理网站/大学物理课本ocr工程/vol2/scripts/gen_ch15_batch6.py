#!/usr/bin/env python3
"""Generate TikZ source for vol2 chapter 15 figures batch 6 (76-90)."""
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

# ---------- 76. intrinsic semiconductor band diagram ----------
write("pages_350_400_d99632b59c5bad8038741a07fa80fa1a411511a81559e4d82c63fda46f655d71", r"""
  \draw[->] (0,0) -- (0,3.5) node[above] {$E$};
  % valence band
  \fill[blue!20] (0.5,0.5) rectangle (3.0,1.2);
  \node at (1.75,0.85) {VB};
  % conduction band
  \fill[red!20] (0.5,2.3) rectangle (3.0,3.0);
  \node at (1.75,2.65) {CB};
  \draw[dashed] (0.5,1.75) -- (3.0,1.75);
  \node[right] at (3.1,1.75) {$E_g$};
  % at T>0 electrons/holes
  \draw[->,blue,thick] (1.0,1.1) -- (1.0,2.4);
  \fill[green!60!black] (1.0,2.4) circle (2pt);
  \draw circle (3pt) (1.0,1.1);
  \node[right] at (3.1,0.9) {$T>0$};
""")

# ---------- 77. electron-hole pair in crystal ----------
write("pages_350_400_4030f516626f43a20a8f702b10d497237aef888631201bf2bac5862fa8a3ff15", r"""
  % 2D lattice of Si atoms
  \foreach \x in {0,1,2,3} {
    \foreach \y in {0,1,2,3} {
      \fill[blue] (\x*1.2,\y*1.0) circle (3pt);
    }
  }
  % bonds
  \foreach \x in {0,1,2,3} {
    \foreach \y in {0,1,2} {
      \draw[thick] (\x*1.2,\y*1.0) -- (\x*1.2,\y*1.0+1.0);
    }
  }
  \foreach \x in {0,1,2} {
    \foreach \y in {0,1,2,3} {
      \draw[thick] (\x*1.2,\y*1.0) -- (\x*1.2+1.2,\y*1.0);
    }
  }
  % electron excited to conduction band
  \fill[red] (2.5,3.5) circle (3pt);
  \node[right] at (2.6,3.5) {$e^-$};
  % hole left behind
  \draw[thick,green!60!black] (1.2,2.0) circle (5pt);
  \node[right] at (1.5,2.0) {$h^+$};
""")

# ---------- 78. As donor in Si lattice ----------
write("pages_350_400_fdf2a37d2fcbf2ae1138039870a5d257e3483dc66375854da4c949a936a5005b", r"""
  \foreach \x in {0,1,2,3} {
    \foreach \y in {0,1,2,3} {
      \fill[blue] (\x*1.2,\y*1.0) circle (3pt);
    }
  }
  \foreach \x in {0,1,2,3} {
    \foreach \y in {0,1,2} {
      \draw[thick] (\x*1.2,\y*1.0) -- (\x*1.2,\y*1.0+1.0);
    }
  }
  \foreach \x in {0,1,2} {
    \foreach \y in {0,1,2,3} {
      \draw[thick] (\x*1.2,\y*1.0) -- (\x*1.2+1.2,\y*1.0);
    }
  }
  % As impurity
  \fill[red] (1.2,2.0) circle (5pt);
  \node[above] at (1.2,2.15) {\small As$^{+}$};
  % extra electron loosely bound
  \fill[green!60!black] (2.0,2.6) circle (3pt);
  \node[right] at (2.1,2.6) {$e^-$};
  \draw[dashed] (1.2,2.0) circle (0.6);
""")

# ---------- 79. extra electron around As ion ----------
write("pages_350_400_c1dc7f6508297e4a96976108b57aa1ad78909550cf6849e046da096a479e3866", r"""
  \fill[red] (0,0) circle (8pt);
  \node[below] at (0,-0.2) {\small As$^{+}$};
  \draw[thick,blue] (0,0) circle (1.2);
  \draw[thick,blue] (0,0) circle (1.9);
  \draw[thick,blue] (0,0) circle (2.6);
  \fill[green!60!black] (1.2,0) circle (3pt);
  \node[right] at (1.3,0) {$e^-$};
""")

# ---------- 80. B acceptor in Ge lattice ----------
write("pages_350_400_196401614a55fe3645bdce420d380dc155cd172f0585ee312f0d702cae3bbd4b", r"""
  \foreach \x in {0,1,2,3} {
    \foreach \y in {0,1,2,3} {
      \fill[blue] (\x*1.2,\y*1.0) circle (3pt);
    }
  }
  \foreach \x in {0,1,2,3} {
    \foreach \y in {0,1,2} {
      \draw[thick] (\x*1.2,\y*1.0) -- (\x*1.2,\y*1.0+1.0);
    }
  }
  \foreach \x in {0,1,2} {
    \foreach \y in {0,1,2,3} {
      \draw[thick] (\x*1.2,\y*1.0) -- (\x*1.2+1.2,\y*1.0);
    }
  }
  % B impurity
  \fill[orange] (2.4,1.0) circle (5pt);
  \node[above] at (2.4,1.15) {\small B$^{-}$};
  % hole nearby
  \draw[thick,green!60!black] (3.3,1.6) circle (5pt);
  \node[right] at (3.5,1.6) {$h^+$};
""")

# ---------- 81. acceptor level ----------
write("pages_350_400_062f2800bb5f9936d9923550a1c129117494a929e1aa48c4ec9b5cc069a1e6af", r"""
  \draw[->] (0,0) -- (0,3.5) node[above] {$E$};
  \fill[blue!20] (0.5,0.3) rectangle (3.0,0.9);
  \node at (1.75,0.6) {VB};
  \fill[red!20] (0.5,2.5) rectangle (3.0,3.1);
  \node at (1.75,2.8) {CB};
  % acceptor levels near VB
  \draw[thick,green!60!black] (0.5,1.3) -- (3.0,1.3);
  \node[right] at (3.1,1.3) {acceptor};
  \draw[->,blue,thick] (1.0,0.8) -- (1.0,1.2);
  \draw circle (3pt) (1.0,0.8);
""")

# ---------- 82. pn junction I-V curve ----------
write("pages_350_400_cdeab159631519e3d6887d1075579c5a4e4bf3141337595a8eca9cc96f7b239d", r"""
  \draw[->] (-3,0) -- (3.5,0) node[right] {$U$};
  \draw[->] (0,-2) -- (0,2.5) node[above] {$I$};
  % forward exponential
  \draw[thick,blue,smooth] plot coordinates {
    (-3,-0.3) (-1,-0.3) (0.2,-0.2) (0.8,0.3) (1.3,1.0) (1.8,1.9)
  };
  % reverse saturation
  \draw[thick,blue,smooth] plot coordinates {
    (-3,-0.5) (-1,-0.5)
  };
  \node[right] at (2.0,1.5) {forward};
  \node[left] at (-2.5,-0.8) {reverse};
""")

# ---------- 83. (a) pn equilibrium ----------
write("pages_350_400_0f951d265d2b625e48f780392d5cbf131179716bd90da271f1a7855f8e9ac5ad", r"""
  % p-side left, n-side right
  \node at (0.8,3.3) {\small p};
  \node at (4.2,3.3) {\small n};
  % valence band (bent)
  \draw[thick,blue] (0,0.8) -- (2.0,0.8) -- (3.0,1.5) -- (5.0,1.5);
  % conduction band (bent)
  \draw[thick,red] (0,2.2) -- (2.0,2.2) -- (3.0,2.9) -- (5.0,2.9);
  % depletion region
  \draw[pattern=north east lines,pattern color=gray] (2.0,0.5) rectangle (3.0,3.2);
  \node[below] at (2.5,0.3) {depletion};
  % Fermi level
  \draw[dashed] (0,1.8) -- (5.0,1.8);
  \node[right] at (5.1,1.8) {$E_F$};
""", extra_libs="patterns")

# ---------- 84. (b) forward bias ----------
write("pages_350_400_b1eac13cd06e0bfed90f67a9e5da9e40c0a89fdbf6d6afdcee302f187f66fa55", r"""
  \node at (0.8,3.3) {\small p};
  \node at (4.2,3.3) {\small n};
  \draw[thick,blue] (0,0.8) -- (2.0,0.8) -- (2.8,1.1) -- (5.0,1.1);
  \draw[thick,red] (0,2.2) -- (2.0,2.2) -- (2.8,2.5) -- (5.0,2.5);
  \draw[pattern=north east lines,pattern color=gray] (2.0,0.5) rectangle (2.8,2.8);
  \draw[dashed] (0,1.5) -- (2.0,1.5) -- (2.8,1.8) -- (5.0,1.8);
  \node[right] at (5.1,1.8) {$E_F$};
  \draw[->,blue,thick] (1.5,1.5) -- (3.5,1.5);
  \node[above] at (2.5,1.6) {$I$};
""", extra_libs="patterns")

# ---------- 85. (c) reverse bias ----------
write("pages_350_400_734c11e3def52778fb74fc4999d77cbb254c4d3a7bec82b0e649bac3e87647a9", r"""
  \node at (0.8,3.3) {\small p};
  \node at (4.2,3.3) {\small n};
  \draw[thick,blue] (0,0.8) -- (2.0,0.8) -- (3.2,1.8) -- (5.0,1.8);
  \draw[thick,red] (0,2.2) -- (2.0,2.2) -- (3.2,3.2) -- (5.0,3.2);
  \draw[pattern=north east lines,pattern color=gray] (2.0,0.5) rectangle (3.2,3.5);
  \draw[dashed] (0,1.5) -- (2.0,1.5) -- (3.2,2.5) -- (5.0,2.5);
  \node[right] at (5.1,2.5) {$E_F$};
  \node at (2.5,0.3) {\small few carriers};
""", extra_libs="patterns")

# ---------- 86. pn junction I-V curve (pages_400_449 duplicate) ----------
write("pages_400_449_fdb242bf7b37c7f791dae9ccfd4edfb41e97fcee2ae82b832de22ec9aae37a72", r"""
  \draw[->] (-3,0) -- (3.5,0) node[right] {$U$};
  \draw[->] (0,-2) -- (0,2.5) node[above] {$I$};
  \draw[thick,blue,smooth] plot coordinates {
    (-3,-0.3) (-1,-0.3) (0.2,-0.2) (0.8,0.3) (1.3,1.0) (1.8,1.9)
  };
  \draw[thick,blue,smooth] plot coordinates {(-3,-0.5) (-1,-0.5)};
  \node[right] at (2.0,1.5) {forward};
  \node[left] at (-2.5,-0.8) {reverse};
""")

# ---------- 87. (a) pn equilibrium (400_449 duplicate) ----------
write("pages_400_449_5f2bd478f2aadd309d05ad652c099d76ade6572c400bb516922e2203e2590d6d", r"""
  \node at (0.8,3.3) {\small p};
  \node at (4.2,3.3) {\small n};
  \draw[thick,blue] (0,0.8) -- (2.0,0.8) -- (3.0,1.5) -- (5.0,1.5);
  \draw[thick,red] (0,2.2) -- (2.0,2.2) -- (3.0,2.9) -- (5.0,2.9);
  \draw[pattern=north east lines,pattern color=gray] (2.0,0.5) rectangle (3.0,3.2);
  \node[below] at (2.5,0.3) {depletion};
  \draw[dashed] (0,1.8) -- (5.0,1.8);
  \node[right] at (5.1,1.8) {$E_F$};
""", extra_libs="patterns")

# ---------- 88. (b) forward bias (400_449 duplicate) ----------
write("pages_400_449_08767b80cf65db2fced71f9dab56de1946b2dd97302393cc155dfe18e95ba861", r"""
  \node at (0.8,3.3) {\small p};
  \node at (4.2,3.3) {\small n};
  \draw[thick,blue] (0,0.8) -- (2.0,0.8) -- (2.8,1.1) -- (5.0,1.1);
  \draw[thick,red] (0,2.2) -- (2.0,2.2) -- (2.8,2.5) -- (5.0,2.5);
  \draw[pattern=north east lines,pattern color=gray] (2.0,0.5) rectangle (2.8,2.8);
  \draw[dashed] (0,1.5) -- (2.0,1.5) -- (2.8,1.8) -- (5.0,1.8);
  \node[right] at (5.1,1.8) {$E_F$};
  \draw[->,blue,thick] (1.5,1.5) -- (3.5,1.5);
  \node[above] at (2.5,1.6) {$I$};
""", extra_libs="patterns")

# ---------- 89. (c) reverse bias (400_449 duplicate) ----------
write("pages_400_449_0dce310790b459509a6361f7173d22e48e49be3489058df640db09bf4a71dac7", r"""
  \node at (0.8,3.3) {\small p};
  \node at (4.2,3.3) {\small n};
  \draw[thick,blue] (0,0.8) -- (2.0,0.8) -- (3.2,1.8) -- (5.0,1.8);
  \draw[thick,red] (0,2.2) -- (2.0,2.2) -- (3.2,3.2) -- (5.0,3.2);
  \draw[pattern=north east lines,pattern color=gray] (2.0,0.5) rectangle (3.2,3.5);
  \draw[dashed] (0,1.5) -- (2.0,1.5) -- (3.2,2.5) -- (5.0,2.5);
  \node[right] at (5.1,2.5) {$E_F$};
  \node at (2.5,0.3) {\small few carriers};
""", extra_libs="patterns")

# ---------- 90. photovoltaic effect ----------
write("pages_400_449_85a50fcff89070cf94450822918576886728cabae3a838c68bc43469cc5e0f48", r"""
  % pn junction
  \draw[pattern=north east lines,pattern color=gray] (2.0,0.5) rectangle (3.0,3.0);
  \node at (1.0,2.8) {\small p};
  \node at (4.0,2.8) {\small n};
  % light arrows
  \draw[->,red,very thick] (0.5,3.5) -- (1.5,2.0);
  \draw[->,red,very thick] (1.0,3.5) -- (2.0,2.0);
  \draw[->,red,very thick] (1.5,3.5) -- (2.5,2.0);
  \node[above] at (1.0,3.6) {\small light};
  % electron-hole generation and separation
  \fill[blue] (1.7,1.5) circle (2pt);
  \draw[->,blue,thick] (1.7,1.5) -- (3.8,1.5);
  \draw circle (3pt) (2.3,1.5);
  \draw[->,red,thick] (2.3,1.5) -- (0.2,1.5);
  \draw[thick] (0.2,1.5) -- (0.2,0.5) -- (4.5,0.5) -- (4.5,1.5) -- (3.8,1.5);
  \draw[thick] (0.2,1.5) -- (0.2,1.5);
""", extra_libs="patterns")

print("batch6 done")
