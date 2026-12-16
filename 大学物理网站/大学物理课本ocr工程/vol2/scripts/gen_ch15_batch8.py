#!/usr/bin/env python3
"""Generate TikZ source for vol2 chapter 15 figures batch 8 (106-122)."""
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

# ---------- 106. AFM probe structure ----------
write("pages_400_449_65009626ab531fa60f75668c3ea20bd8001f55a99d408d726ce201beef75905d", r"""
  % cantilever
  \draw[thick,fill=gray!40] (0,2.5) -- (3.0,2.5) -- (3.0,2.8) -- (0.3,2.8) -- cycle;
  % tip
  \draw[thick,fill=gray!60] (3.0,2.5) -- (3.2,1.8) -- (3.4,2.5) -- cycle;
  % sample
  \draw[thick,fill=blue!10] (0.5,0.5) rectangle (5.0,1.0);
  \fill[blue] (3.3,1.0) circle (2pt);
  % laser and detector
  \draw[->,red,thick] (0,3.8) -- (1.5,2.8);
  \draw[->,red,thick] (1.5,2.8) -- (0.2,3.0);
  \draw[thick,fill=black] (-0.2,2.9) rectangle (0.2,3.5);
  \node[right] at (0.3,3.3) {\small detector};
""")

# ---------- 107. AFM force vs distance ----------
write("pages_400_449_4cf1ea92d58c7d2acc835646ce730c0a633662f26c4b1cc47ea572f82d9d6f6c", r"""
  \draw[->] (-0.2,0) -- (5,0) node[right] {$d$};
  \draw[->] (0,-2) -- (0,2.5) node[above] {$F$};
  % force curve: attractive negative then repulsive positive
  \draw[thick,blue,smooth] plot coordinates {
    (0.5,0.1) (1.0,-0.3) (1.5,-0.9) (2.0,-1.6) (2.3,-1.4) (2.5,0.0) (2.7,1.5) (3.0,2.0) (4.0,2.3)
  };
  \node[right] at (3.5,1.5) {repulsive};
  \node[right] at (1.5,-1.3) {attractive};
""")

# ---------- 108. PSTM principle ----------
write("pages_400_449_9aa3ec2653c17c14b55b758a36bad75ed45556875432f338ffb882aec00229bf", r"""
  % sample surface with evanescent wave
  \draw[thick,fill=blue!10] (0,0) rectangle (5,1.2);
  \node at (2.5,0.6) {\small sample};
  % optical fiber tip
  \draw[thick,fill=gray!40] (3.5,2.0) -- (3.7,2.8) -- (4.1,2.8) -- (4.3,2.0) -- cycle;
  \node at (3.9,2.4) {\small tip};
  % evanescent wave arrows
  \draw[->,red,thick] (2.0,1.3) -- (3.6,2.0);
  \draw[->,red,thick] (2.5,1.3) -- (3.8,2.0);
  \draw[->,red,thick] (3.0,1.3) -- (4.0,2.0);
  \node at (1.5,1.7) {\small evanescent};
""")

# ---------- 109. grain structure ----------
write("pages_400_449_b565621764df3c5b170b34f0ebc4599b94345dc025f1b4c3d8673fcd84b60c4c", r"""
  % irregular grains
  \draw[thick] (0,0) -- (2,0.2) -- (2.5,1.5) -- (1.0,2.0) -- (-0.3,1.2) -- cycle;
  \draw[thick] (2,0.2) -- (4.5,0) -- (5.0,1.8) -- (2.5,1.5);
  \draw[thick] (2.5,1.5) -- (5.0,1.8) -- (4.8,3.5) -- (1.0,2.0);
  \draw[thick] (-0.3,1.2) -- (1.0,2.0) -- (0.5,3.5) -- (-0.5,2.5) -- cycle;
  \node at (1.0,1.0) {\small grain};
  \node at (3.8,1.2) {\small grain};
  \node at (2.8,2.6) {\small grain};
  \node at (0.2,2.3) {\small grain};
""")

# ---------- 110. quantum size effect ----------
write("pages_400_449_d2c1c16cdf5974f8af2b13922d24df5e04b2a22522f42f1aeb047d6f59a2f7ed", r"""
  % bulk continuous band vs nanoparticle discrete levels
  \draw[->] (0,0) -- (0,3.5) node[above] {$E$};
  \fill[blue!20] (0.5,0.5) rectangle (2.0,1.0);
  \fill[red!20] (0.5,2.0) rectangle (2.0,2.5);
  \node at (1.25,0.75) {VB};
  \node at (1.25,2.25) {CB};
  \node[below] at (1.25,-0.2) {bulk};
  % nanoparticle discrete
  \draw[thick] (3.0,0.7) -- (3.5,0.7);
  \draw[thick] (3.0,1.0) -- (3.5,1.0);
  \draw[thick] (3.0,1.4) -- (3.5,1.4);
  \draw[thick] (3.0,2.1) -- (3.5,2.1);
  \draw[thick] (3.0,2.5) -- (3.5,2.5);
  \draw[thick] (3.0,2.9) -- (3.5,2.9);
  \node[below] at (3.25,-0.2) {nanoparticle};
""")

# ---------- 111. carbon nanotube ----------
write("pages_400_449_22f04241dc7ef10d07eca04a8efef4476496efa5c41d3354f5bd2fb848f6c59f", r"""
  % rolled graphene sheet into cylinder
  \draw[thick] (2,1.5) ellipse (0.7 and 1.6);
  \draw[thick] (2,1.5) ellipse (0.7 and 1.6);
  % hexagons on surface
  \foreach \x/\y in {1.6/0.8,2.0/0.8,1.8/1.2,2.2/1.2,1.6/1.6,2.0/1.6,1.8/2.0,2.2/2.0,1.6/2.4} {
    \fill[blue] (\x,\y) circle (1.5pt);
  }
  \draw[thick] (1.6,0.8) -- (2.0,0.8) -- (2.2,1.2) -- (2.0,1.6) -- (1.6,1.6) -- (1.4,1.2) -- cycle;
  \draw[thick] (2.0,0.8) -- (2.4,0.8) -- (2.6,1.2) -- (2.4,1.6) -- (2.0,1.6);
  \draw[->] (2.7,2.8) -- (2.7,0.2);
  \node[right] at (2.8,1.5) {$L$};
""")

# ---------- 112. blank: nanotube chirality vectors ----------
write("pages_400_449_70eae75dc128e48657d674a74721bc535f28ad385e44068ead8a23c78bd63c9e", r"""
  % graphene lattice with chiral vector
  \foreach \x/\y in {0/0,1/0,2/0,0.5/0.866,1.5/0.866,2.5/0.866,0/1.732,1/1.732,2/1.732} {
    \fill[blue] (\x+0.5,\y+0.5) circle (2pt);
  }
  \draw[thick,blue,->] (0.5,0.5) -- (2.5,0.5);
  \node[below] at (1.5,0.4) {$\vec a_1$};
  \draw[thick,red,->] (0.5,0.5) -- (1.5,1.366);
  \node[left] at (1.0,1.0) {$\vec a_2$};
  \draw[thick,green!60!black,->] (0.5,0.5) -- (2.0,1.366);
  \node[above] at (1.3,0.95) {$\vec C_h$};
""")

# ---------- 113. blank: graphene unit cell ----------
write("pages_400_449_0844334a22e3b73a3b68fbe067f9035fe8b6ef1287519bfb49f07910f362638d", r"""
  \foreach \x/\y in {0/0,1/0,2/0,0.5/0.866,1.5/0.866,2.5/0.866,0/1.732,1/1.732,2/1.732} {
    \fill[blue] (\x+0.5,\y+0.5) circle (2pt);
  }
  \draw[thick,blue,->] (0.5,0.5) -- (1.5,0.5);
  \draw[thick,red,->] (0.5,0.5) -- (1.0,1.366);
  \draw[thick,dashed] (0.5,0.5) -- (1.5,0.5) -- (2.0,1.366) -- (1.0,1.366) -- cycle;
""")

# ---------- 114. blank: nanotube armchair/zigzag ----------
write("pages_400_449_832b8f1d01134e68e4b9f7652e2e58a836048252ab85e7876950de446626bdfc", r"""
  % armchair edge
  \foreach \x/\y in {0/0,1/0,2/0,0.5/0.866,1.5/0.866,2.5/0.866} {
    \fill[blue] (\x,\y) circle (2pt);
  }
  \draw[thick] (0,0) -- (1,0) -- (1.5,0.866) -- (2.5,0.866);
  \draw[thick] (0.5,0.866) -- (1.5,0.866) -- (2,0) -- (3,0);
  \node[below] at (1.5,-0.2) {armchair};
""")

# ---------- 115. blank: zigzag edge ----------
write("pages_400_449_bdb93f517fb8827317498728920459ced7850da7d1161ecf5e09f1f2ec0fb4cd", r"""
  \foreach \x/\y in {0/0,0.5/0.866,1/0,1.5/0.866,2/0,2.5/0.866} {
    \fill[blue] (\x,\y) circle (2pt);
  }
  \draw[thick] (0,0) -- (0.5,0.866) -- (1,0) -- (1.5,0.866) -- (2,0) -- (2.5,0.866);
  \draw[thick] (0.5,0.866) -- (1.5,0.866) -- (2.5,0.866);
  \node[below] at (1.25,-0.2) {zigzag};
""")

# ---------- 116. graphene two-dimensional structure ----------
write("pages_400_449_cd99008109ba54d1d082e312b5a25ade11b694a72a5cad9feace2d5898b1d611", r"""
  % honeycomb lattice
  \foreach \x/\y in {0/0,1/0,2/0,0.5/0.866,1.5/0.866,2.5/0.866,0/1.732,1/1.732,2/1.732,0.5/2.598,1.5/2.598,2.5/2.598} {
    \fill[blue] (\x+0.5,\y+0.5) circle (2pt);
  }
  % hexagons
  \draw[thick] (1.0,0.5) -- (1.5,0.5) -- (1.75,0.933) -- (1.5,1.366) -- (1.0,1.366) -- (0.75,0.933) -- cycle;
  \draw[thick] (1.5,0.5) -- (2.0,0.5) -- (2.25,0.933) -- (2.0,1.366) -- (1.5,1.366);
  \draw[thick] (1.5,1.366) -- (2.0,1.366) -- (2.25,1.799) -- (2.0,2.232) -- (1.5,2.232) -- (1.25,1.799) -- cycle;
  \draw[thick] (1.0,1.366) -- (1.5,1.366) -- (1.75,1.799) -- (1.5,2.232) -- (1.0,2.232) -- (0.75,1.799) -- cycle;
  \draw[thick,blue,->] (0.8,0.2) -- (1.8,0.2);
  \draw[thick,red,->] (0.8,0.2) -- (1.3,1.066);
  \node[right] at (1.85,0.2) {$\vec a_1$};
  \node[left] at (1.05,0.7) {$\vec a_2$};
""")

# ---------- 117. nuclear potential well ----------
write("pages_400_449_b0ff8f4df72154fb4f5e9dd862069cc11a2d5ba6c99e5ace5a77ff8a95f7dedd", r"""
  \draw[->] (-0.2,0) -- (5,0) node[right] {$r$};
  \draw[->] (0,-0.2) -- (0,3.2) node[above] {$V$};
  % square well + Coulomb barrier
  \draw[thick,red] (0,-1.5) -- (1.5,-1.5) -- (1.5,2.0);
  \draw[thick,red] (1.5,2.0) -- (4.5,0.3);
  \node[above] at (0.75,-1.5) {nuclear well};
  \node[right] at (3.0,1.5) {Coulomb barrier};
  % alpha particle energy
  \draw[dashed] (0,0.8) -- (4.5,0.8);
  \node[right] at (4.6,0.8) {$E$};
""")

# ---------- 118. binding energy per nucleon ----------
write("pages_400_449_6daa1544720246555f9d7b707cf5ddb625e599883bc9daf50358c44a8909c53a", r"""
  \draw[->] (-0.2,0) -- (5.5,0) node[right] {$A$};
  \draw[->] (0,-0.2) -- (0,3.2) node[above] {$B/A$};
  \draw[thick,blue,smooth] plot coordinates {
    (0.3,1.0) (0.8,2.2) (1.5,3.0) (2.5,3.2) (3.5,2.8) (4.5,2.4) (5.2,2.2)
  };
  \draw[dashed] (2.5,3.2) -- (2.5,-0.15);
  \node[below] at (2.5,-0.25) {$^{56}\mathrm{Fe}$};
  \node[right] at (4.5,2.6) {fusion};
  \node[right] at (4.8,2.2) {fission};
""")

# ---------- 119. ln N vs t ----------
write("pages_400_449_8a42b77ff162ed1b126c6f9992de7c72973946c5d13739b5c8e3caaa3b2d0522", r"""
  \draw[->] (-0.2,0) -- (5,0) node[right] {$t$};
  \draw[->] (0,-0.2) -- (0,3.2) node[above] {$\ln N$};
  \draw[thick,blue] (0.3,2.8) -- (4.5,0.3);
  \draw[dashed] (0.3,2.8) -- (0.3,-0.15);
  \draw[dashed] (2.5,1.5) -- (2.5,-0.15);
  \node[below] at (0.3,-0.25) {$t=0$};
  \node[below] at (2.5,-0.25) {$T_{1/2}$};
  \node[right] at (4.5,0.3) {slope $-\lambda$};
""")

# ---------- 120. electron-electron scattering ----------
write("pages_400_449_6fe5f82ce4d0983694cb866920e74e82ae5e95bb5fb482e892b62b5434e0344b", r"""
  % incoming electrons
  \draw[->,blue,very thick] (0,2.5) -- (1.8,1.5);
  \draw[->,blue,very thick] (0,0.5) -- (1.8,1.5);
  % exchanged photon
  \draw[->,red,very thick] (1.8,1.5) -- (3.0,1.5);
  \node[above] at (2.4,1.5) {$\gamma$};
  % outgoing electrons
  \draw[->,blue,very thick] (3.0,1.5) -- (4.8,2.5);
  \draw[->,blue,very thick] (3.0,1.5) -- (4.8,0.5);
""")

# ---------- 121. pion-nucleon interaction ----------
write("pages_400_449_dcd867114c10ea5d7bac54a9ad4b50c79af94c8113da88e7ef1585ac3d81bff1", r"""
  % nucleon
  \draw[thick,fill=blue!30] (2,1.5) circle (0.5);
  \node at (2,1.5) {$N$};
  % incoming pion
  \draw[->,red,very thick] (0,1.5) -- (1.4,1.5);
  \node[above] at (0.7,1.5) {$\pi$};
  % outgoing pion
  \draw[->,red,very thick] (2.6,1.5) -- (4.5,2.2);
  \node[above] at (3.5,1.95) {$\pi$};
  % nucleon recoil
  \draw[->,blue,very thick] (2.4,1.2) -- (3.5,0.6);
  \node[right] at (3.5,0.6) {$N'$};
""")

# ---------- 122. mirror symmetry / parity ----------
write("pages_400_449_838f8ca6b5a88651af772cd249b5c2b52c1386e3132610f668182d7c01750743", r"""
  % mirror line
  \draw[thick,dashed] (2.5,0) -- (2.5,3.5);
  \node[above] at (2.5,3.5) {mirror};
  % object: rotating arrow
  \draw[->,blue,very thick] (1.2,1.5) arc (0:270:0.5);
  % mirror image
  \draw[->,red,very thick] (3.8,1.5) arc (180:450:0.5);
  \node at (1.2,0.5) {object};
  \node at (3.8,0.5) {image};
""")

print("batch8 done")
