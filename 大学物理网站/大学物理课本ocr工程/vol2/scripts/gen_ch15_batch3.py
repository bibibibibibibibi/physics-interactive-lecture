#!/usr/bin/env python3
"""Generate TikZ source for vol2 chapter 15 figures batch 3 (31-45)."""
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

def sin_pts(x0, x1, y0, A, cycles, n=60, phase=0.0):
    pts = []
    for i in range(n+1):
        x = x0 + (x1-x0)*i/n
        y = y0 + A*math.sin(2*math.pi*cycles*i/n + phase)
        pts.append(f"({x:.2f},{y:.2f})")
    return " ".join(pts)

def exp_pts(x0, x1, y0, A, k, n=60):
    pts = []
    for i in range(n+1):
        x = x0 + (x1-x0)*i/n
        y = y0 + A*math.exp(-k*(x-x0))
        pts.append(f"({x:.2f},{y:.2f})")
    return " ".join(pts)

# ---------- 31. Davisson-Germer apparatus ----------
write("pages_350_400_b99eb7d8c6bd6dfdfef8a07d3d8b0b5e09071faeac7360a45a66b142122fe495", r"""
  \draw[thick,fill=gray!30] (0,1.3) rectangle (1.0,2.3);
  \node at (0.5,1.8) {\small gun};
  \draw[->,blue,very thick] (1.0,1.8) -- (2.5,1.8);
  \node[above] at (1.7,1.8) {$e^-$};
  \draw[thick,pattern=north east lines,pattern color=gray] (2.7,1.0) rectangle (3.2,2.6);
  \node[below] at (2.95,0.9) {\small Ni};
  \draw[->,blue,very thick] (3.2,1.8) -- (5.0,2.8);
  \draw[thick] (4.7,2.6) -- (5.5,3.1);
  \draw[thick,fill=black] (5.45,3.05) rectangle (5.85,3.45);
  \node at (5.7,3.7) {\small detector};
  \draw (3.2,1.8) ++(0:1.0) arc (0:35:1.0);
  \node at (4.3,2.1) {$\theta$};
""", extra_libs="patterns")

# ---------- 32. D-G intensity vs voltage ----------
write("pages_350_400_cdd10fd45cd41cca7b123039e60016471562d960ce7e72f23541e1d00d49c119", r"""
  \draw[->] (-0.2,0) -- (6,0) node[right] {$U/\mathrm{V}$};
  \draw[->] (0,-0.2) -- (0,3.2) node[above] {$I$};
  \draw[thick,blue,smooth] plot coordinates {
    (0,0.2) (0.8,0.3) (1.5,0.4) (2.0,0.6) (2.5,1.0) (3.0,2.0)
    (3.3,2.8) (3.6,1.5) (4.2,0.8) (4.8,0.6) (5.3,0.5) (5.8,0.5)
  };
  \draw[dashed] (3.3,2.8) -- (3.3,-0.15);
  \node[below] at (3.3,-0.25) {$54$};
  \node at (4.8,2.2) {$\theta=50^\circ$};
""")

# ---------- 33. Bragg reflection from adjacent crystal planes ----------
write("pages_350_400_73a2b8e30a2d62203fe9fb5c267936f9283bf6f86b45311cf85ba908d9ece145", r"""
  \draw[thick] (0,0) -- (6,0);
  \draw[thick] (0,1.2) -- (6,1.2);
  \node[right] at (6.1,0) {\small plane 2};
  \node[right] at (6.1,1.2) {\small plane 1};
  \draw[->,blue,thick] (0,2.8) -- (2.5,1.2);
  \draw[->,blue,thick] (0,1.6) -- (2.5,0);
  \draw[->,blue,thick] (2.5,1.2) -- (5,2.8);
  \draw[->,blue,thick] (2.5,0) -- (5,1.6);
  \draw[dashed] (1.0,0) -- (1.0,1.2);
  \node[right] at (1.05,0.6) {$d$};
  \draw (2.0,1.2) arc (180:135:0.5);
  \node at (1.75,1.55) {$\theta$};
  \draw[dashed,red] (2.5,0) -- (2.9,0) -- (2.9,1.2) -- (2.5,1.2);
""")

# ---------- 34. subfig (a): matter wave packet ----------
write("pages_350_400_6055356c00c4733f975ee32c851a3105fdcab23c6335259e9057571837772f23", r"""
  \draw[->] (-0.2,0) -- (5,0) node[right] {$x$};
  \draw[->] (0,-1.2) -- (0,1.4) node[above] {$\psi$};
  \draw[thick,blue,smooth] plot coordinates {
    (0,0) (0.5,0.1) (1.0,0.4) (1.5,0.9) (2.0,1.1) (2.5,0.8) (3.0,0.3) (3.5,0.1) (4.0,0)
  };
  \draw[thick,blue,smooth] plot coordinates {
    (0,0) (0.5,-0.1) (1.0,-0.4) (1.5,-0.9) (2.0,-1.1) (2.5,-0.8) (3.0,-0.3) (3.5,-0.1) (4.0,0)
  };
  \draw[->,red,thick] (2.0,1.4) -- (3.0,1.4);
  \node[above] at (2.5,1.5) {$v$};
""")

# ---------- 35. subfig (b): plane wave ----------
write("pages_350_400_9223beba00aa17ecbc9aeda32ddc7e0b30e9d7ea1b98efe0145c1d2b0f5d5545", r"""
  \draw[->] (-0.2,0) -- (5.5,0) node[right] {$x$};
  \draw[->] (0,-1.3) -- (0,1.3) node[above] {$\psi$};
  \draw[thick,blue,smooth] plot coordinates {""" + sin_pts(0.2,5.0,0,0.9,2.5) + r"""};
  \draw[->,red,thick] (2.5,1.1) -- (3.5,1.1);
  \node[above] at (3.0,1.2) {$v$};
""")

# ---------- 36. subfig (b): light wave ----------
write("pages_350_400_80733d69b833531a859da29e269a01a4e6b43b6708609a32b6fb78cc6604c7cb", r"""
  \draw[->] (-0.2,0) -- (6,0) node[right] {$x$};
  \draw[thick,red,smooth] plot coordinates {""" + sin_pts(0.2,5.5,0.7,0.6,2.0) + r"""};
  \draw[thick,blue,smooth] plot coordinates {""" + sin_pts(0.2,5.5,-0.7,0.6,2.0, phase=math.pi/2) + r"""};
  \node[right] at (5.7,0.7) {\small $E$};
  \node[right] at (5.7,-0.7) {\small $B$};
""")

# ---------- 37. uncertainty via electron diffraction ----------
write("pages_350_400_32da41f27a17c672a0db683b736c3e18434f0449d9e5db9687065835c5904680", r"""
  % slit of width a
  \draw[thick] (-0.5,2.5) -- (-0.1,2.5);
  \draw[thick] (-0.1,2.5) -- (-0.1,3.5);
  \draw[thick] (-0.1,3.5) -- (-0.5,3.5);
  \draw[thick] (0.5,2.5) -- (0.1,2.5);
  \draw[thick] (0.1,2.5) -- (0.1,3.5);
  \draw[thick] (0.1,3.5) -- (0.5,3.5);
  \draw[<->] (-0.1,2.3) -- (0.1,2.3);
  \node[below] at (0,2.2) {$\Delta x$};
  % incoming electron wave
  \draw[->,blue,thick] (-2.5,3.0) -- (-0.6,3.0);
  \draw[thick,blue,smooth] plot coordinates {(-2.5,3.3) (-1.5,3.6) (-0.6,3.3)};
  \draw[thick,blue,smooth] plot coordinates {(-2.5,2.7) (-1.5,2.4) (-0.6,2.7)};
  % diffraction spread
  \draw[->,blue,thick] (0.1,3.0) -- (2.5,4.0);
  \draw[->,blue,thick] (0.1,3.0) -- (2.5,3.0);
  \draw[->,blue,thick] (0.1,3.0) -- (2.5,2.0);
  \draw (0.6,3.0) arc (0:25:0.5);
  \node at (1.0,3.35) {$\theta$};
  \node at (2.8,3.0) {$\Delta p_x$};
""")

# ---------- 38. one-dimensional infinite square well ----------
write("pages_350_400_4d7a60138b06f91656dc518178f38950fd3f0e8aa25bedbce0266d2f6d39b87d", r"""
  % potential walls at x=0 and x=a
  \draw[->] (-0.2,0) -- (5.2,0) node[right] {$x$};
  \draw[->] (0,-0.2) -- (0,3) node[above] {$V$};
  \draw[very thick,red] (0.5,0) -- (0.5,2.8);
  \draw[very thick,red] (4.5,0) -- (4.5,2.8);
  \draw[thick,blue] (0.5,0) -- (4.5,0);
  \node[below] at (0.5,-0.1) {$0$};
  \node[below] at (4.5,-0.1) {$a$};
  \node[right] at (0.5,2.8) {$\infty$};
  \node[right] at (4.5,2.8) {$\infty$};
  \node at (2.5,1.0) {$V=0$};
""")

# ---------- 39. energy levels E_n = n^2 E_1 ----------
write("pages_350_400_92a5c6d4c4b21ccccaa85a053497ea48357858db647a31b220a0f6c3287a6845", r"""
  \draw[->] (-0.3,0) -- (-0.3,4.5) node[above] {$E$};
  \foreach \n/\e in {1/1,2/4,3/9,4/16,5/25} {
    \draw[thick] (0,\n*0.75) -- (3.5,\n*0.75);
    \node[left] at (-0.35,\n*0.75) {$n=\n$};
    \node[right] at (3.55,\n*0.75) {$\e E_1$};
  }
  \node[below] at (1.75,-0.2) {$E=0$};
""")

# ---------- 40. wavefunctions in infinite square well ----------
write("pages_350_400_835e0040a14632128bb645a517f3bdfaaefe99b37a47bc0bd37a7baa8bdb9019", r"""
  % walls
  \draw[very thick,red] (0.5,0) -- (0.5,3.5);
  \draw[very thick,red] (5.5,0) -- (5.5,3.5);
  \draw[->] (0,-0.2) -- (0,3.5) node[above] {$\psi$};
  \draw[->] (0.3,-0.2) -- (6,-0.2) node[right] {$x$};
  \node[below] at (0.5,-0.3) {$0$};
  \node[below] at (5.5,-0.3) {$a$};
  % n=1
  \draw[thick,blue,smooth] plot coordinates {(0.5,0.2) (1.5,0.8) (3.0,1.4) (4.5,0.8) (5.5,0.2)};
  \node[left] at (0.2,1.4) {$n=1$};
  % n=2
  \draw[thick,blue,smooth] plot coordinates {(0.5,1.8) (1.5,2.6) (3.0,1.8) (4.5,2.6) (5.5,1.8)};
  \node[left] at (0.2,2.6) {$n=2$};
  % n=3
  \draw[thick,blue,smooth] plot coordinates {(0.5,2.8) (1.3,3.3) (2.3,2.8) (3.8,3.3) (4.7,2.8) (5.5,2.8)};
  \node[left] at (0.2,3.3) {$n=3$};
""")

# ---------- 41. energy levels + wavefunctions + probability densities ----------
write("pages_350_400_32419152869d7af71babd2efb410b1b2c07415917365848b7d2417b9ad5ac350", r"""
  % left: energy levels
  \draw[->] (0.2,0) -- (0.2,3.5) node[above] {$E$};
  \foreach \n/\e in {1/1,2/4,3/9} {
    \draw[thick] (0.4,\n*0.85) -- (1.8,\n*0.85);
    \node[left] at (0.35,\n*0.85) {$\n$};
    \node[right] at (1.85,\n*0.85) {$\e E_1$};
  }
  \node[below] at (1.1,-0.15) {$E=0$};
  % middle: wavefunctions
  \draw[very thick,red] (2.5,0) -- (2.5,3.2);
  \draw[very thick,red] (5.0,0) -- (5.0,3.2);
  \draw[thick,blue,smooth] plot coordinates {(2.5,0.3) (3.1,1.0) (3.75,1.6) (4.4,1.0) (5.0,0.3)};
  \draw[thick,blue,smooth] plot coordinates {(2.5,1.8) (3.1,2.6) (3.75,1.8) (4.4,2.6) (5.0,1.8)};
  \draw[thick,blue,smooth] plot coordinates {(2.5,2.6) (2.9,3.0) (3.4,2.6) (4.1,3.0) (4.6,2.6) (5.0,2.6)};
  \node[below] at (3.75,-0.15) {$\psi_n$};
  % right: probability densities
  \draw[very thick,red] (5.5,0) -- (5.5,3.2);
  \draw[very thick,red] (8.0,0) -- (8.0,3.2);
  \draw[thick,green!60!black,smooth] plot coordinates {(5.5,0.2) (6.0,0.8) (6.75,2.6) (7.5,0.8) (8.0,0.2)};
  \draw[thick,green!60!black,smooth] plot coordinates {(5.5,1.7) (5.9,2.2) (6.4,1.7) (6.85,2.2) (7.3,1.7) (7.7,2.2) (8.0,1.7)};
  \draw[thick,green!60!black,smooth] plot coordinates {(5.5,2.5) (5.7,2.9) (6.1,2.5) (6.5,2.9) (6.9,2.5) (7.3,2.9) (7.7,2.5) (8.0,2.5)};
  \node[below] at (6.75,-0.15) {$|\psi_n|^2$};
""")

# ---------- 42. barrier/well wavefunctions regions ----------
write("pages_350_400_e7304a941592ba9805e93d6a1fed71e55fb905a2885b2dac730ae553974a61b4", r"""
  % potential barrier from x=2 to x=4, height V0
  \draw[->] (-0.2,0) -- (7,0) node[right] {$x$};
  \draw[->] (0,-0.2) -- (0,3.2) node[above] {$V$};
  \draw[thick,red] (0,0) -- (2,0) -- (2,2.5) -- (4,2.5) -- (4,0) -- (6.5,0);
  \node[right] at (2,2.5) {$V_0$};
  \node[below] at (2,-0.15) {$0$};
  \node[below] at (4,-0.15) {$a$};
  \node at (1.0,2.7) {\small I};
  \node at (3.0,1.5) {\small II};
  \node at (5.2,2.7) {\small III};
  % region I incident+reflected wave
  \draw[thick,blue,smooth] plot coordinates {""" + sin_pts(0.2,1.8,1.5,0.5,3.0) + r"""};
  % barrier decay
  \draw[thick,blue,smooth] plot coordinates {""" + exp_pts(2.05,3.95,1.5,0.5,1.5) + r"""};
  % region III transmitted
  \draw[thick,blue,smooth] plot coordinates {""" + sin_pts(4.2,6.3,0.8,0.35,2.5) + r"""};
  \node[above] at (1.0,2.1) {$\psi_\mathrm{I}$};
  \node[above] at (3.0,1.7) {$\psi_\mathrm{II}$};
  \node[above] at (5.2,1.2) {$\psi_\mathrm{III}$};
""")

# ---------- 43. spherical coordinates ----------
write("pages_350_400_7373e5630158ca1c9829fd1bd29834130a25c9ae54349170a8fcf8d8f5fd6ab8", r"""
  % 3D-ish axes
  \draw[->] (0,0,0) -- (3.5,0,0) node[right] {$x$};
  \draw[->] (0,0,0) -- (0,3.2,0) node[above] {$z$};
  \draw[->] (0,0,0) -- (0,0,3.2) node[below left] {$y$};
  % point P
  \fill[red] (2.2,2.0,1.5) circle (2pt);
  \node[above] at (2.2,2.0,1.5) {$P$};
  % radius r
  \draw[thick,blue] (0,0,0) -- (2.2,2.0,1.5);
  \node[above] at (1.1,1.0,0.75) {$r$};
  % theta angle to z-axis
  \draw[thick,blue] (0,0,0) -- (0,2.3,0);
  \draw (0,1.0,0) arc (90:45:1.0);
  \node at (0.3,1.2,0) {$\theta$};
  % projection on xy-plane and phi
  \draw[dashed,gray] (2.2,2.0,1.5) -- (2.2,0,1.5);
  \draw[dashed,gray] (0,0,0) -- (2.2,0,1.5);
  \draw (0,0.6,0) arc (90:35:0.6);
  \node at (0.5,0.5,0) {$\varphi$};
""")

# ---------- 44. space quantization ----------
write("pages_350_400_f0fb78610c1132a56b28a79d2229cdefebbb3bc04d5fec844e13883e4294bff6", r"""
  % z-axis
  \draw[->] (0,0) -- (0,4) node[above] {$z$};
  % L vectors for l=1, m=-1,0,1
  \draw[->,blue,very thick] (0,0) -- (1.5,2.5);
  \node[right] at (1.5,2.5) {$m=+1$};
  \draw[->,blue,very thick] (0,0) -- (0,2.8);
  \node[right] at (0.1,2.8) {$m=0$};
  \draw[->,blue,very thick] (0,0) -- (-1.5,2.5);
  \node[left] at (-1.5,2.5) {$m=-1$};
  % angle labels
  \draw (0,1.2) arc (90:60:1.2);
  \node at (0.45,1.5) {$\theta$};
  \draw (0,1.2) arc (90:120:1.2);
  \node at (-0.45,1.5) {$\theta$};
""")

# ---------- 45. normal Zeeman effect ----------
write("pages_350_400_a43fe421bf7937151080c81176b2bd9088c358671294938be07ea57167e8b830", r"""
  % no B field: single line
  \draw[->] (0,0) -- (0,3.5) node[above] {$\lambda$};
  \draw[thick,red] (0.1,2.5) -- (1.0,2.5);
  \node[right] at (1.1,2.5) {$B=0$};
  % with B field: triplet
  \draw[->] (2.5,0) -- (2.5,3.5) node[above] {$\lambda$};
  \draw[thick,blue] (2.6,2.5) -- (3.5,2.5);
  \draw[thick,red] (2.6,2.9) -- (3.5,2.9);
  \draw[thick,red] (2.6,2.1) -- (3.5,2.1);
  \node[right] at (3.6,2.9) {$\sigma^+$};
  \node[right] at (3.6,2.5) {$\pi$};
  \node[right] at (3.6,2.1) {$\sigma^-$};
  \node[right] at (3.6,1.5) {$B\neq 0$};
""")

print("batch3 done")
