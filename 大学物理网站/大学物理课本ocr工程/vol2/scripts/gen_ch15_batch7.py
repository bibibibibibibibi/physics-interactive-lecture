#!/usr/bin/env python3
"""Generate TikZ source for vol2 chapter 15 figures batch 7 (91-105)."""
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

# ---------- 91. Hg resistance drops to zero at 4.2 K ----------
write("pages_400_449_a5bcee09134546e5dbdfc081ad15d820de67544a8ca6739b73735a9ba27d02a9", r"""
  \draw[->] (-0.2,0) -- (5,0) node[right] {$T/\mathrm{K}$};
  \draw[->] (0,-0.2) -- (0,3.2) node[above] {$R$};
  % normal resistance then drop
  \draw[thick,blue,smooth] plot coordinates {
    (0,2.8) (1.0,2.6) (2.0,2.3) (3.0,2.0) (3.6,1.0) (3.8,0.05) (4.5,0.05) (5.0,0.05)
  };
  \draw[dashed] (3.8,0) -- (3.8,2.8);
  \node[above] at (3.8,2.85) {$4.2\,\mathrm{K}$};
""")

# ---------- 92. blank: B-T phase diagram placeholder ----------
write("pages_400_449_f557f101e178dd3260d57f2c974b0eeda8fb672002fbca1f00a67f825ea91744", r"""
  \draw[->] (-0.2,0) -- (4.5,0) node[right] {$T$};
  \draw[->] (0,-0.2) -- (0,3.2) node[above] {$B$};
  \draw[thick,blue,smooth] plot coordinates {(0.2,2.8) (1.0,2.5) (2.0,1.8) (3.0,0.8) (4.0,0.1)};
  \node at (1.0,0.8) {superconducting};
  \node at (3.0,2.4) {normal};
""")

# ---------- 93. blank: superconducting ring persistent current ----------
write("pages_400_449_437cdf0a18b2be44b9fbd4d6236fb34260cc0eab7ba2a54f18bcbf1184309b07", r"""
  % superconducting ring
  \draw[thick,blue] (2,1.5) circle (1.2);
  \draw[->,red,thick] (2.9,1.0) arc (-30:30:1.2);
  \node at (2,1.5) {$\Phi$};
  \node[right] at (3.3,1.5) {\small persistent $I$};
""")

# ---------- 94. blank: Type-II superconductor vortex ----------
write("pages_400_449_a2c6080e38a234875420f80e6eddcf1ce82117ef844395b53c7ca8aa4a86ba4d", r"""
  \draw[thick] (0,0) rectangle (4,3);
  \fill[blue!10] (0,0) rectangle (4,3);
  % magnetic field lines through vortices
  \foreach \x/\y in {1.0/0.7,2.5/0.9,1.3/2.0,2.8/2.1,3.5/1.5} {
    \draw[->,red,thick] (\x,\y) -- (\x,\y+0.5);
  }
  \node at (2.0,-0.3) {\small mixed state};
""")

# ---------- 95. blank: Cooper pair ----------
write("pages_400_449_de6d958f08237718dcfa79c577a474dbea7d70c620d1c9b0dcce89c70cb4ade8", r"""
  % two electrons with phonon exchange
  \fill[blue] (0,1.5) circle (4pt);
  \node[left] at (-0.1,1.5) {$e^-$};
  \fill[blue] (3,1.5) circle (4pt);
  \node[right] at (3.1,1.5) {$e^-$};
  % phonon wavy line
  \draw[thick,decorate,decoration={coil,aspect=0.5,segment length=3pt,amplitude=3pt}] (0.3,1.5) -- (2.7,1.5);
  \node[below] at (1.5,1.3) {\small phonon};
""", extra_libs="decorations.pathmorphing")

# ---------- 96. Meissner effect ----------
write("pages_400_449_381fa717dd58a479ebd29c052aeac550f0346cfc4cb83b5392aef84b3aa4b31d", r"""
  % magnet above superconductor
  \draw[thick,fill=gray!40] (1.0,2.8) rectangle (4.0,3.4);
  \node at (2.5,3.1) {\small magnet};
  \draw[thick,fill=blue!20] (0.5,0.5) rectangle (4.5,1.5);
  \node at (2.5,1.0) {\small superconductor};
  % field lines bending around
  \draw[thick,red,smooth] plot coordinates {(0.5,3.6) (1.0,4.0) (2.5,4.2) (4.0,4.0) (4.5,3.6)};
  \draw[thick,red,smooth] plot coordinates {(0.5,3.2) (0.8,3.8) (2.5,4.0) (4.2,3.8) (4.5,3.2)};
  \draw[->,red,thick] (0.6,3.65) -- (0.9,3.95);
  \draw[->,red,thick] (4.4,3.95) -- (4.1,3.65);
""")

# ---------- 97. superconducting sphere diamagnetism ----------
write("pages_400_449_11e393c45817553c61da5f099a6d8b788a2532737ecc461fcd8cb6de797ef0f7", r"""
  % magnet
  \draw[thick,fill=gray!40] (1.0,0.2) rectangle (4.0,0.8);
  \node at (2.5,0.5) {\small magnet};
  % levitating sphere
  \draw[thick,fill=blue!30] (2.5,2.0) circle (0.6);
  \node at (2.5,2.0) {\small SC};
  % field lines
  \draw[thick,red,smooth] plot coordinates {(0.5,1.0) (1.0,1.6) (2.5,2.9) (4.0,1.6) (4.5,1.0)};
  \draw[->,red,thick] (0.6,1.05) -- (1.0,1.55);
  \draw[->,red,thick] (4.4,1.55) -- (4.0,1.05);
""")

# ---------- 98. lattice distortion / dislocation ----------
write("pages_400_449_7e578b6753174a1283f50f5921311c71c0de82fd72b9871ce3e518b5c2270219", r"""
  % regular lattice
  \foreach \x in {0,1,2,3,4} {
    \foreach \y in {0,1,2,3} {
      \fill[blue] (\x*0.9,\y*0.8) circle (2pt);
    }
  }
  % dislocation: extra half-plane
  \foreach \y in {0,1,2} {
    \fill[red] (2.7,\y*0.8+1.6) circle (2pt);
  }
  % mark dislocation core
  \draw[->,thick] (2.7,1.2) -- (2.7,0.5);
  \node[right] at (2.8,0.5) {\small dislocation};
""")

# ---------- 99. tunnel effect ----------
write("pages_400_449_dea13bd7d944c0fd18bafdaa8f32e4399411594ffb43b4ae22862552241350de", r"""
  \draw[->] (-0.2,0) -- (6,0) node[right] {$x$};
  \draw[->] (0,-0.2) -- (0,3.2) node[above] {$|\psi|^2$};
  % barrier
  \draw[thick,red] (0,0) -- (2,0) -- (2,2.5) -- (4,2.5) -- (4,0) -- (6,0);
  \node[above] at (3,2.5) {$V_0$};
  % incident wave probability
  \draw[thick,blue,smooth] plot coordinates {""" + sin_pts(0.2,1.8,1.0,0.4,3.0) + r"""};
  % decay inside barrier
  \draw[thick,blue,smooth] plot coordinates {""" + exp_pts(2.05,3.95,1.0,0.4,1.8) + r"""};
  % transmitted small wave
  \draw[thick,blue,smooth] plot coordinates {""" + sin_pts(4.2,5.8,0.5,0.15,2.5) + r"""};
""")

# ---------- 100. Si surface atomic arrangement ----------
write("pages_400_449_41a3764404162d097f39042285f433a9955682bbbe6eab1a972fbe2ce77b6b91", r"""
  % diamond-like (111) surface hexagons
  \foreach \x/\y in {0/0,1/0,2/0,0.5/0.866,1.5/0.866,2.5/0.866,0/1.732,1/1.732,2/1.732} {
    \fill[blue] (\x+1,\y+0.5) circle (3pt);
  }
  % bonds
  \foreach \x/\y in {1/0.5,2/0.5,1.5/1.366,2.5/1.366,1/2.232,2/2.232} {
    \draw[thick] (\x,\y) -- (\x+0.5,\y+0.866);
    \draw[thick] (\x,\y) -- (\x-0.5,\y+0.866);
  }
""")

# ---------- 101. STM constant height mode ----------
write("pages_400_449_318ae94f5ec36762e8f49abb6e0931e65046b0b553e031bdaccc2fdef50e61a7", r"""
  % surface with atoms
  \foreach \x in {0,0.6,1.2,1.8,2.4,3.0,3.6} {
    \fill[blue] (\x,0.3) circle (3pt);
  }
  % tip at fixed height
  \draw[thick,fill=gray!50] (1.5,2.0) -- (1.8,2.5) -- (2.2,2.5) -- (2.5,2.0) -- cycle;
  \draw[dashed] (1.75,2.0) -- (1.75,0.45);
  \draw[dashed] (2.25,2.0) -- (2.25,0.45);
  \node[right] at (2.6,2.25) {\small tip};
  \node[right] at (2.6,1.2) {\small $z=\mathrm{const}$};
  \draw[->,red,thick] (2.5,1.5) -- (3.5,1.5);
  \node[right] at (3.5,1.5) {$I$ varies};
""")

# ---------- 102. STM constant current mode ----------
write("pages_400_449_cc26d92186b52f78d53040e2aa52737fe57f655368b49f2d23efa79b7cc50e13", r"""
  % bumpy surface
  \foreach \x/\y in {0/0.3,0.6/0.5,1.2/0.3,1.8/0.6,2.4/0.3,3.0/0.5,3.6/0.3} {
    \fill[blue] (\x,\y) circle (3pt);
  }
  % tip height varying
  \draw[thick,fill=gray!50] (0.6,1.7) -- (0.9,2.2) -- (1.3,2.2) -- (1.6,1.7) -- cycle;
  \draw[thick,fill=gray!50] (2.4,2.0) -- (2.7,2.5) -- (3.1,2.5) -- (3.4,2.0) -- cycle;
  \draw[dashed] (1.1,1.7) -- (1.1,0.55);
  \draw[dashed] (2.9,2.0) -- (2.9,0.35);
  \node[right] at (3.5,2.25) {\small tip};
  \node[right] at (3.5,1.0) {$I=\mathrm{const}$};
""")

# ---------- 103. STM block diagram ----------
write("pages_400_449_cc2a10758f44a3468483c1b5ef43ae200e97677fc9489d494bdd272dcb21ed2f", r"""
  % sample and tip
  \draw[thick,fill=blue!10] (0,0) rectangle (1.5,0.6);
  \node at (0.75,0.3) {\small sample};
  \draw[thick,fill=gray!40] (0.4,1.4) -- (0.7,1.9) -- (1.1,1.9) -- (1.4,1.4) -- cycle;
  \node at (0.9,1.65) {\small tip};
  % piezo
  \draw[thick] (1.6,1.65) -- (2.4,1.65);
  \draw[thick,fill=gray!30] (2.4,1.45) rectangle (3.2,1.85);
  \node at (2.8,1.65) {\small piezo};
  % electronics boxes
  \draw[thick] (3.4,1.45) rectangle (4.6,1.85) node[midway] {\small preamp};
  \draw[thick] (3.4,0.8) rectangle (4.6,1.2) node[midway] {\small feedback};
  \draw[thick] (5.0,0.8) rectangle (6.2,1.2) node[midway] {\small computer};
  % connections
  \draw[thick] (3.2,1.65) -- (3.4,1.65);
  \draw[thick] (4.0,1.45) -- (4.0,1.2);
  \draw[thick] (4.6,1.0) -- (5.0,1.0);
  \draw[thick] (4.0,0.8) -- (4.0,0.3) -- (2.8,0.3) -- (2.8,1.45);
""")

# ---------- 104. moving atoms with STM tip ----------
write("pages_400_449_6a9e8fd68e69b9c3415b0301b12b77fe71fb7be784dcf5569cc10ab5a40bc8d4", r"""
  % surface atoms
  \foreach \x in {0,0.8,1.6,2.4,3.2,4.0} {
    \fill[blue] (\x,0.3) circle (4pt);
  }
  % atom being moved
  \fill[red] (1.6,0.3) circle (5pt);
  % tip
  \draw[thick,fill=gray!50] (1.6,2.0) -- (1.9,2.5) -- (2.3,2.5) -- (2.6,2.0) -- cycle;
  \draw[->,red,thick] (2.2,2.0) -- (2.8,0.6);
  % final position
  \draw[dashed] (3.2,0.3) circle (6pt);
  \draw[->,blue,thick] (1.7,0.3) -- (3.1,0.3);
""")

# ---------- 105. quantum corral standing waves ----------
write("pages_400_449_efc0b01ebab27b25e9d91ccf2bebbc8c15614bd9e3184c6bb8a142fe7e3a45ab", r"""
  % outer ring of Fe atoms
  \foreach \a in {0,20,40,...,340} {
    \fill[blue] ($(2,1.5)+(\a:1.3)$) circle (3pt);
  }
  % concentric standing waves inside
  \draw[thick,red] (2,1.5) circle (0.3);
  \draw[thick,red] (2,1.5) circle (0.7);
  \draw[thick,red] (2,1.5) circle (1.0);
""")

print("batch7 done")
