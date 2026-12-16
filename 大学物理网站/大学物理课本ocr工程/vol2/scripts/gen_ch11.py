#!/usr/bin/env python3
# Generate TikZ .tex sources for vol2 Ch.11 (optics) first 35 figures.
import os, math

SRC = "/Users/xm/Desktop/大学物理课本ocr工程/vol2/figures_src"
os.makedirs(SRC, exist_ok=True)


def wave(x0, y0, amp, period, x1, samples=200, phase=0.0):
    pts = []
    for i in range(samples + 1):
        x = x0 + (x1 - x0) * i / samples
        y = y0 + amp * math.sin(phase + 2 * math.pi * (x - x0) / period)
        pts.append(f"({x:.3f},{y:.3f})")
    return " ".join(pts)


def header(w, h):
    return r"""\documentclass{article}
\usepackage[margin=5pt, paperwidth=__W__cm, paperheight=__H__cm]{geometry}
\usepackage{amsmath,amssymb}
\usepackage{tikz}
\usetikzlibrary{arrows.meta,calc,patterns,decorations.pathmorphing,decorations.markings}

\begin{document}
\begin{tikzpicture}[>=Stealth,scale=1.0,line cap=round,line join=round]
""".replace("__W__", str(w)).replace("__H__", str(h))


footer = r"""\end{tikzpicture}
\end{document}
"""


def write(name, w, h, body):
    tex = header(w, h) + body + footer
    path = os.path.join(SRC, name + ".tex")
    with open(path, "w") as f:
        f.write(tex)
    print("wrote", name)


# ---- figure bodies (raw strings, single backslash for LaTeX) ----
B = {}

B["pages_100_150_029acb83ca2886de03cd974c01a50b8997bcdf635dc086abb7389323d67e1260"] = (11, 6, r"""
\tikzset{wave/.style={decorate,decoration={snake,amplitude=0.18cm,segment length=0.45cm}}}
\draw[wave,gray,thick] (0.3,2.4) -- (2.6,2.4);
\draw[wave,gray,thick] (3.5,2.4) -- (5.8,2.4);
\draw[wave,gray,thick] (6.7,2.4) -- (9.0,2.4);
\node[above] at (1.4,2.9) {atom 1};
\draw[wave,gray,thick] (0.8,1.0) -- (3.1,1.0);
\draw[wave,gray,thick] (4.0,1.0) -- (6.3,1.0);
\draw[wave,gray,thick] (7.2,1.0) -- (9.5,1.0);
\node[below] at (1.9,0.5) {atom 2};
\draw[->,thick,blue] (9.0,2.4) .. controls (10.3,2.0) .. (10.7,1.6);
\draw[->,thick,blue] (9.5,1.0) .. controls (10.4,1.2) .. (10.7,1.55);
\node[right] at (10.7,1.55) {$P$};
\node at (5,-0.1) {independent wave trains $\to$ no interference};
""")

B["pages_100_150_8c07a8ce8d455bac264368fe48bcb4a3b21cf815b6bb43912de5b2a8c8afc0bc"] = (10, 7, r"""
\tikzset{wave/.style={decorate,decoration={snake,amplitude=0.18cm,segment length=0.45cm}}}
\fill[gray!15] (4,1.2) rectangle (9,2.4);
\draw[thick] (4,2.4) -- (9,2.4) node[above]{$M_1$ (A)};
\draw[thick] (4,1.2) -- (9,1.2) node[below]{$M_2$ (B)};
\draw[wave,thick,blue] (0.3,2.4) -- (4,2.4) node[midway,above]{$I$};
\node[above] at (2.1,2.95) {$W$};
\draw[wave,thick,red] (4,2.4) -- (8.6,4.1) node[midway,above right]{$W_1$};
\draw[thick,dashed] (4,2.4) -- (5.6,1.2);
\draw[thick,dashed] (5.6,1.2) -- (7.2,2.4);
\draw[wave,thick,red] (7.2,2.4) -- (9.5,3.6) node[midway,above right]{$W_2$};
\node at (6.5,0.4) {one wave train $W$ split into two coherent trains $W_1,W_2$};
""")

B["pages_100_150_7443fcc7432631c7d3065550a6422b48f15f7ddc4c4e67e1568ff9c5107defb6"] = (6, 9, r"""
\fill[gray!10] (3,0.5) rectangle (5,8.2);
\draw[thick] (3,0.5) rectangle (5,8.2);
\foreach \y in {1.0,1.35,1.8,2.35,2.75,3.35,3.85,4.55,5.1,5.9,6.55,7.2,7.7} {
  \draw[blue!70!black,thick] (3.1,\y) -- (4.9,\y);
}
\node[above] at (4,8.6) {vertical soap film};
\node[right] at (5.2,4) {interference fringes};
""")

B["pages_100_150_fd6117716bdffb7b6ca17469856795dcdfbd0c63009bfa8a0edb037f8fc92e95"] = (9, 6, r"""
\draw[thick] (0.5,2.5) -- (0.5,4.5);
\node[left] at (0.5,3.5) {laser};
\draw[->,thick,red] (0.5,3.5) -- (3.5,3.5);
\draw[thick] (3.5,1.5) -- (3.5,5.5);
\fill[white] (3.3,2.8) rectangle (3.7,3.2);
\fill[white] (3.3,3.8) rectangle (3.7,4.2);
\node[left] at (3.3,3.0) {$A$}; \node[left] at (3.3,4.0) {$B$};
\draw[->,red,thick] (3.7,3.0) -- (8,2.0);
\draw[->,red,thick] (3.7,3.0) -- (8,3.0);
\draw[->,red,thick] (3.7,3.0) -- (8,4.0);
\draw[->,red,thick] (3.7,4.0) -- (8,2.0);
\draw[->,red,thick] (3.7,4.0) -- (8,3.0);
\draw[->,red,thick] (3.7,4.0) -- (8,4.0);
\draw[thick] (8,1) -- (8,5);
\foreach \y in {1.3,1.7,2.1,2.5,2.9,3.3,3.7,4.1,4.5} {\draw[blue!60!black] (8.05,\y) -- (8.25,\y);}
\node[right] at (8.3,3) {screen $P$};
""")

B["pages_100_150_3fc9a0db2e4134ac2096f18370ed23603426bb8063f1f8f9dd01a59898f2362f"] = (9, 6, r"""
\draw[thick] (0.5,3) circle (0.3); \node at (0.5,3) {$L$};
\draw[->,thick] (0.8,3) -- (2,3);
\draw[thick] (2,2) -- (2,4); \fill[white] (1.85,2.8) rectangle (2.15,3.2);
\node[below] at (2,1.8) {$S$};
\draw[thick] (4,1.5) -- (4,4.5);
\fill[white] (3.85,2.6) rectangle (4.15,2.9);
\fill[white] (3.85,3.1) rectangle (4.15,3.4);
\node[below] at (3.9,2.5) {$S_1$}; \node[below] at (3.9,3.1) {$S_2$};
\draw[->,red,thick] (4.15,2.75) -- (8.5,2);
\draw[->,red,thick] (4.15,2.75) -- (8.5,3);
\draw[->,red,thick] (4.15,2.75) -- (8.5,4);
\draw[->,red,thick] (4.15,3.25) -- (8.5,2);
\draw[->,red,thick] (4.15,3.25) -- (8.5,3);
\draw[->,red,thick] (4.15,3.25) -- (8.5,4);
\draw[thick] (8.5,1) -- (8.5,5);
\foreach \y in {1.4,1.8,2.2,2.6,3.0,3.4,3.8,4.2,4.6} {\draw[blue!60!black] (8.55,\y) -- (8.75,\y);}
\node[right] at (8.8,3) {$P$};
""")

B["pages_100_150_8111229985bbbf97139cd0264090da298a9dbdbea4e3fb7961e6ede6959f93de"] = (9, 6, r"""
\draw[thick] (1,1) -- (1,5.2);
\fill[black] (1,3.7) circle (0.08) node[left]{$S_1$};
\fill[black] (1,2.9) circle (0.08) node[left]{$S_2$};
\draw[<->] (0.7,2.9) -- (0.7,3.7) node[midway,left]{$d$};
\draw[dashed] (1,3.3) -- (9,3.3);
\node[below left] at (1,3.3) {$O_1$};
\draw[thick] (9,0.5) -- (9,6);
\fill[black] (9,4.4) circle (0.08) node[right]{$B$};
\node[right] at (9,3.3) {$O$};
\draw (1,3.7) -- (9,4.4) node[midway,above]{$r_1$};
\draw (1,2.9) -- (9,4.4) node[midway,below]{$r_2$};
\draw (9,3.3) -- (9,4.4);
\draw[<->] (1,0.4) -- (9,0.4) node[midway,below]{$d'$};
\draw[<->] (9.2,3.3) -- (9.2,4.4) node[midway,right]{$x$};
\draw (1,3.3) ++(1.0,0) arc(0:7.1:1.0);
\node at (2.0,2.95) {$\theta$};
\node[blue] at (5,5.5) {$\Delta r = r_2-r_1 \approx d\sin\theta$};
""")

B["pages_100_150_59c311e5929c0061e3d9b06aea3ad78630763444dd86062fcc1ae4a5d9aa1abe"] = (10, 6, r"""
\foreach \x in {1,1.4,1.8,2.2,2.6,3.0,3.4,3.8,4.2,4.6,5.0,5.4,5.8,6.2,6.6,7.0,7.4,7.8,8.2,8.6,9.0} {\draw[blue!70!black,thick] (\x,4.3) -- (\x,4.7);}
\node[above] at (5,5.1) {blue ($\lambda$ small)};
\foreach \x in {1,1.9,2.8,3.7,4.6,5.5,6.4,7.3,8.2,9.0} {\draw[red!70!black,thick] (\x,1.3) -- (\x,1.7);}
\node[below] at (5,0.9) {red ($\lambda$ large)};
\draw[<->] (1,4.0) -- (1.4,4.0) node[midway,above]{$\Delta x_1$};
\draw[<->] (1,1.0) -- (1.9,1.0) node[midway,below]{$\Delta x_2$};
""")

B["pages_100_150_85b8ba22de1ebfe199df5bb257f3724739779aeaaa461c393bd6034ac3393215"] = (9, 6, r"""
\draw[->] (-4.5,0) -- (4.8,0) node[right]{$x$};
\draw[->] (0,0) -- (0,3.2) node[above]{$I$};
\draw[thick,blue,smooth] plot coordinates { __INT__ };
\foreach \x in {-4,-2,0,2,4} {\draw (\x,0.05) -- (\x,-0.05) node[below]{$\x$};}
\node at (0,3.7) {$I=4I_0\cos^2(\pi\Delta r/\lambda)$};
""")

B["pages_100_150_a168baba0b3c2dd18ef1cd53ae8d96807c5ecfce25e54af1cd2678dbde765550"] = (10, 6, r"""
\draw[->] (0,0) -- (9.6,0);
\draw[thick,blue,smooth] plot coordinates { __WVAC__ } node[right]{vacuum $\lambda$};
\draw[thick,red,smooth] plot coordinates { __WMED__ } node[right]{medium $\lambda_n$};
\node[above] at (4.8,1.3) {same frequency, $\lambda_n=\lambda/n$};
""")

B["pages_100_150_afe193d09f8732b6cc40d64f3bae10d5ce67b3ff158bb074dc3257b2b2eef24e"] = (9, 6, r"""
\draw[thick] (0.5,2.5) -- (0.5,4.5);
\fill[black] (0.5,3.0) circle(0.08) node[left]{$S'$};
\fill[black] (0.5,4.0) circle(0.08) node[left]{$S''$};
\node[left] at (0.3,3.5) {$S$};
\draw[thick] (4,1) -- (4,5);
\fill[white] (3.85,2.6) rectangle (4.15,2.9) node[below]{$S_1$};
\fill[white] (3.85,3.6) rectangle (4.15,3.9) node[above]{$S_2$};
\draw[->,red,thick] (0.5,3.0) -- (4,2.75);
\draw[->,red,thick] (0.5,3.0) -- (4,3.75);
\draw[->,blue,thick] (0.5,4.0) -- (4,2.75);
\draw[->,blue,thick] (0.5,4.0) -- (4,3.75);
\draw[thick] (8,0.5) -- (8,5.5);
\foreach \y in {1.0,1.5,2.0,2.5,3.0,3.5,4.0,4.5,5.0} {\draw[red!70!black] (8.05,\y) -- (8.25,\y);}
\foreach \y in {0.8,1.5,2.2,2.9,3.6,4.3,5.0} {\draw[blue!70!black,dashed] (8.05,\y) -- (8.25,\y);}
\node[right] at (8.3,3) {$P$ (blurred)};
""")

B["pages_100_150_c229fb37d845b894ea1219e9b70644e860dd08ba2a5dc519fa68492525b7faf7"] = (9, 6, r"""
\draw[thick] (1,2) -- (9,2);
\fill[gray!30] (1,1.8) rectangle (9,2);
\node[below] at (5,1.5) {mirror $M$};
\fill[black] (2,4) circle(0.1) node[above]{$S_1$};
\fill[black!40] (2,0) circle(0.1) node[below]{$S_2$ (virtual)};
\draw[dashed] (2,4) -- (2,0);
\draw[thick] (9,2) -- (9,6);
\draw[->,red,thick] (2,4) -- (9,4.4) node[midway,above]{1};
\draw[->,red,thick] (2,4) -- (5.5,2);
\draw[->,red,thick] (5.5,2) -- (9,4.4) node[midway,above]{2};
\fill[blue!10] (6,2) -- (9,2) -- (9,6) -- (6,3.8) -- cycle;
\fill[black] (9,2) circle(0.08) node[right]{$L$ (dark)};
""")

B["pages_100_150_eb268b64ce4fa32532a8ca9f10f63d0dfb8c1277e4095d42eb870c972df52b66"] = (9, 6, r"""
\draw[thick,blue] (0.5,3) -- (9,3);
\node[below] at (4.5,2.7) {lake surface};
\draw[thick] (7,3) -- (7,4.2);
\fill[black] (7,4.2) circle(0.1) node[above]{$C$ (receiver)};
\draw[<->] (7.1,3) -- (7.1,4.2) node[midway,right]{$h$};
\draw[->,red,thick] (1.5,5.6) -- (3.0,3.0) node[midway,above]{star};
\draw[->,red,thick] (3.0,3.0) -- (7,4.2);
\draw[->,blue,thick] (3.0,3.0) -- (7,4.2);
\fill[black] (3.0,3.0) circle(0.08) node[below]{$A$};
\draw[->] (3.0,3.0) -- (5.5,5.5);
\draw (3.0,3.0) ++(2.5,0) arc(0:39:2.5);
\node at (4.7,3.7) {$\alpha$};
\node at (2,4.4) {direct + reflected $\to$ interference};
""")

B["pages_100_150_35102ed84c77f36b38fd02121e29e2f8d4ec9d60b5952de35d6d514fbfae964c"] = (10, 6.5, r"""
\tikzset{wave/.style={decorate,decoration={snake,amplitude=0.15cm,segment length=0.4cm}}}
\fill[black] (0.5,4) circle(0.1) node[above]{$S$};
\fill[gray!12] (3,2) rectangle (8,3);
\draw[thick] (3,3) -- (8,3) node[above]{$M_1$};
\draw[thick] (3,2) -- (8,2) node[below]{$M_2$};
\draw[->,thick] (0.5,4) -- (4,3);
\fill[black] (4,3) circle(0.08) node[above]{$A$};
\draw[->,wave,red,thick] (4,3) -- (8.5,4.2) node[midway,above]{ray 2};
\draw[->,thick,dashed] (4,3) -- (5.2,2);
\fill[black] (5.2,2) circle(0.08) node[below]{$B$};
\draw[->,thick,dashed] (5.2,2) -- (6.4,3);
\draw[->,wave,red,thick] (6.4,3) -- (9,4.2) node[midway,above]{ray 3};
\draw[thick] (8.5,1) -- (8.5,5.5);
\draw[thick] (8.7,1) -- (8.7,5.5);
\draw[thick] (9.5,1.2) -- (9.5,5);
\node[right] at (9.6,3) {$P$};
\node at (5.5,0.4) {rays 2 and 3 coherent $\to$ interference};
""")

B["pages_100_150_5b19a2d92351c713d4ad80d1b8fdaf7c8e11815130cb0113f020d5d2480b0aac"] = (9, 6, r"""
\fill[gray!12] (1,2.5) rectangle (8,3.5);
\draw[thick] (1,3.5) -- (8,3.5) node[above]{$M_1$};
\draw[thick] (1,2.5) -- (8,2.5) node[below]{$M_2$};
\fill[black] (2,3.5) circle(0.08) node[above]{$A$};
\fill[black] (4,3.5) circle(0.08) node[above]{$C$};
\fill[black] (4,2.5) circle(0.08) node[below]{$B$};
\fill[black] (6,3.5) circle(0.08) node[above]{$D$};
\draw[->,thick,red] (2,3.5) -- (4,2.5);
\draw[->,thick,red] (4,2.5) -- (4,3.5);
\draw[->,thick,red] (4,3.5) -- (6,3.5);
\draw[->,thick,blue] (2,3.5) -- (6,3.5);
\draw[dashed] (4,3.5) -- (4,2.5);
\node[right] at (6.2,3.5) {$CP=DP$};
\draw[thick] (7,1) -- (7,5);
\draw[thick] (7.2,1) -- (7.2,5);
\draw[thick] (8,1.2) -- (8,4.8);
\node[right] at (8.1,3) {$P$};
""")

B["pages_100_150_3c0b3078ccd8af889bfd4447f8686b35826c208740f831db9216687d21e37a02"] = (9, 6, r"""
\tikzset{wave/.style={decorate,decoration={snake,amplitude=0.15cm,segment length=0.4cm}}}
\fill[gray!12] (2,2) rectangle (8,3.2);
\draw[thick] (2,3.2) -- (8,3.2) node[above]{$M_1$};
\draw[thick] (2,2) -- (8,2) node[below]{$M_2$};
\draw[->,thick] (0.5,3.2) -- (3,3.2);
\draw[->,wave,red,thick] (3,3.2) -- (4.2,2);
\draw[->,wave,red,thick] (4.2,2) -- (8.5,2) node[midway,below]{ray 4};
\draw[->,thick,dashed] (3,3.2) -- (4.2,2);
\draw[->,thick,dashed] (4.2,2) -- (5.2,3.2);
\draw[->,thick,dashed] (5.2,3.2) -- (6.4,2);
\draw[->,wave,red,thick] (6.4,2) -- (8.5,2) node[midway,below]{ray 5};
\node at (5,0.5) {transmitted rays 4,5 also interfere};
""")

B["pages_100_150_82beb5523f4fa1899b088ab5586ba04d4552f9de45111025062051d8f38d1245"] = (10, 6.5, r"""
\tikzset{wave/.style={decorate,decoration={snake,amplitude=0.15cm,segment length=0.4cm}}}
\fill[black] (0.5,4.2) circle(0.1) node[above]{$S$};
\fill[gray!12] (3,2) rectangle (9,3.4);
\draw[thick] (3,3.4) -- (9,3.4) node[above]{$M_1$};
\draw[thick] (3,2) -- (9,2) node[below]{$M_2$};
\draw[dashed] (4,3.4) -- (4,5);
\draw[->,thick] (0.5,4.2) -- (4,3.4) node[midway,above]{1};
\fill[black] (4,3.4) circle(0.08) node[above]{$A$};
\draw (4,3.4) ++(0,1.2) arc(90:135:1.2);
\node at (3.2,4.4) {$i$};
\draw[->,wave,red,thick] (4,3.4) -- (8.5,4.6) node[midway,above]{2};
\draw[->,thick,dashed] (4,3.4) -- (5.6,2);
\fill[black] (5.6,2) circle(0.08) node[below]{$B$};
\draw[->,thick,dashed] (5.6,2) -- (7.2,3.4);
\draw[->,wave,red,thick] (7.2,3.4) -- (9.5,4.6) node[midway,above]{3};
\draw[thick] (8.7,1) -- (8.7,5.5);
\draw[thick] (8.9,1) -- (8.9,5.5);
\draw[thick] (9.8,1.2) -- (9.8,5);
\node[right] at (9.9,3) {$P$};
""")

B["pages_100_150_f56426070d47be50a170d61b05d9f3259680687981736a4aea82527c3cd7d7ad"] = (9, 6, r"""
\draw[thick] (6,0.5) -- (6,5.5);
\draw[thick] (6.2,0.5) -- (6.2,5.5);
\node[below] at (6.1,0.3) {$L$};
\foreach \y in {1.2,2.2,3.2,4.2} {\draw[->,red,thick] (0.5,\y+1.5) -- (6,\y);}
\draw[thick,dashed] (8.5,0.5) -- (8.5,5.5);
\node[below] at (8.5,0.3) {focal plane};
\fill[black] (8.5,3.2) circle(0.1) node[above right]{$F'$};
\foreach \y in {1.2,2.2,3.2,4.2} {\draw[->,red,thick] (6,\y) -- (8.5,3.2);}
\foreach \y/\lab in {1.2/A,2.7/B,4.2/C} {\node[left] at (5.9,\y) {$\lab$};}
""")

B["pages_100_150_10411317a415670084df0107c72e309a62e7454337153e94b0523f5dd24a2466"] = (9, 7, r"""
\fill[blue!8] (2,1) rectangle (8,4);
\draw[thick] (2,1) -- (8,1);
\draw[thick] (2,4) -- (8,4);
\node[right] at (8.1,2.5) {glass $n_3$};
\fill[red!8] (2,4) rectangle (8,4.6);
\draw[thick] (2,4.6) -- (8,4.6);
\node[right] at (8.1,4.3) {coating $n_2$};
\node[right] at (8.1,4.8) {air $n_1$};
\draw[->,red,thick] (4,6) -- (4,4.6) node[midway,right]{incident};
\draw[->,blue,thick] (4,4.6) -- (3,5.6) node[midway,above]{2};
\draw[->,red,thick] (4,4.6) -- (4,4.0);
\draw[->,blue,thick] (4,4.0) -- (3,4.9) node[midway,above]{3};
\node at (5,0.4) {reflections 2,3 interfere (AR coating)};
""")

B["pages_100_150_ebe65a8e8e29c1e3398c85e6e8abad159f8eacc4f0ffd921f8c3e87e8f5c794e"] = (10, 6, r"""
\fill[black] (0.5,4) circle(0.1) node[above]{$S$};
\fill[gray!12] (3,2.5) rectangle (8,3.3);
\draw[thick] (3,3.3) -- (8,3.3) node[above]{film};
\draw[thick] (3,2.5) -- (8,2.5);
\foreach \x in {3.5,4.5,5.5,6.5} {\draw[->,red,thick] (0.5,4) -- (\x,3.3);}
\foreach \x in {3.5,4.5,5.5,6.5} {\draw[->,blue,thick] (\x,3.3) -- (\x+2.5,4.0);}
\draw[thick] (8,1) -- (8,5.5);
\draw[thick] (8.2,1) -- (8.2,5.5);
\draw[thick] (9.2,1.5) -- (9.2,4.5);
\draw[thick,blue] (9.7,3) circle(0.5);
\draw[thick,blue] (9.7,3) circle(0.25);
\node[right] at (9.9,3) {ring};
\node at (4.5,0.4) {equal angle $i$ $\to$ circular fringe};
""")

B["pages_100_150_01289ea7a1914ea8d903669c4b4b006bb4c1c7d2ae90c36253dd5d486323e348"] = (6.5, 6.5, r"""
\foreach \r in {0.3,0.6,0.9,1.2,1.5,1.8,2.1} {\draw[thick,blue!70!black] (3,3) circle(\r);}
\fill[black] (3,3) circle(0.12);
\node[below] at (3,0.5) {equal-inclination fringes (rings)};
\node at (3,5.6) {screen $P$};
""")

B["pages_100_150_b52ecc0a898f10836dce0e7d9e86a5a63806af97936a7291397f30f9e2a14958"] = (10, 6, r"""
\fill[black] (0.5,3) circle(0.1) node[above]{$S$};
\draw[->,red,thick] (0.5,3) -- (6,4.2);
\draw[->,red,thick] (0.5,3) -- (6,1.8);
\draw[->,red,thick] (0.5,3) -- (6,3.0);
\draw[->,blue,thick] (6,4.2) -- (9,3.5);
\draw[->,blue,thick] (6,1.8) -- (9,2.5);
\draw[->,blue,thick] (6,3.0) -- (9,3.0);
\fill[gray!12] (6,1.6) rectangle (6.1,4.4);
\draw[thick] (6,1.6) -- (6,4.4);
\draw[thick,blue] (9.5,3) circle(0.6);
\node at (3,0.4) {rays at same angle $i$ form a cone $\to$ one ring};
""")

B["pages_100_150_8b446ebc26fdd6cb064bf781a5bf6ec9675f872ce359ae3119d5033f3328110a"] = (6.5, 6.5, r"""
\foreach \r in {0.4,0.8,1.2,1.6,2.0} {\draw[thick,blue!70!black] (3,3) circle(\r);}
\fill[black] (3,3) circle(0.15);
\node[below] at (3,0.4) {interference rings on screen};
""")

B["pages_100_150_f6e4bce6a0763398ffff8f3da8628c82957797cd5770f0858a48db83be40cdcb"] = (9, 6, r"""
\fill[black] (0.5,1) circle(0.1) node[below]{$S$};
\draw[->,thick] (0.5,1) -- (4,4.5);
\draw[thick,fill=gray!30] (4,3) -- (4.5,3.5) -- (4,4) -- (3.5,3.5) -- cycle;
\node at (4.9,3.7) {$M$ ($45^\circ$)};
\draw[->,thick,red] (4,4) -- (4,2.5);
\fill[gray!12] (2.5,2.5) rectangle (6,3.0);
\draw[thick] (2.5,2.5)--(6,2.5) node[below]{film};
\draw[thick] (2.5,3.0)--(6,3.0);
\draw[thick] (6.5,1) -- (6.5,5);
\draw[thick] (6.7,1) -- (6.7,5);
\draw[thick] (8,1.5) -- (8,4.5);
\foreach \r in {0.3,0.6,0.9} {\draw[blue!70!black,thick] (8.4,3) circle(\r);}
\node[right] at (8.5,3) {rings};
""")

B["pages_100_150_dd6675a6feff124794afd00e418ee986add506b09bb8a24cc342027ff72450c6"] = (9, 6, r"""
\draw[thick] (0.5,1) -- (0.5,2);
\node[below] at (0.5,0.8) {$S$};
\draw[->,thick] (0.5,1.5) -- (4,4);
\draw[thick,fill=gray!30] (4,3) -- (4.4,3.4) -- (4,3.8) -- (3.6,3.4) -- cycle;
\node at (4.8,3.5) {$M$};
\draw[->,red,thick] (4,3.8) -- (4,2.6);
\fill[gray!12] (2.5,2.6) rectangle (5.5,3.0);
\draw[thick] (2.5,2.6)--(5.5,2.6) node[below]{thin film};
\draw[thick] (2.5,3.0)--(5.5,3.0);
\draw[thick] (6,1) -- (6,5);
\draw[thick] (6.2,1) -- (6.2,5);
\node[below] at (6.1,0.8) {$L$};
\draw[thick,dashed] (8,1) -- (8,5);
\node[below] at (8,0.8) {$P$ (focal plane)};
\draw[->,blue,thick] (4,3.0) -- (6,4);
\draw[->,blue,thick] (4,3.0) -- (6,2);
\draw[->,blue,thick] (4,3.0) -- (6,3);
\draw[->,blue,thick] (6,4) -- (8,3);
\draw[->,blue,thick] (6,2) -- (8,3);
\draw[->,blue,thick] (6,3) -- (8,3);
\foreach \r in {0.3,0.6} {\draw[blue!70!black,thick] (8,3) circle(\r);}
\node at (4,0.4) {equal-inclination interference apparatus};
""")

B["pages_100_150_dad1f5760069d3a3ee23623e822c9e620f2c64c32bf9a370dd78af728cb8d26c"] = (10, 6, r"""
\fill[gray!15] (1,2) rectangle (9,2.3);
\fill[gray!15] (1,2.3) -- (9,4.5) -- (9,4.2) -- (1,2.6) -- cycle;
\draw[thick] (1,2) -- (9,2);
\draw[thick] (1,2.3) -- (9,4.5);
\draw[thick] (1,2.6) -- (9,4.2);
\draw[thick,fill=yellow!40] (9,2.3) rectangle (9.3,4.35);
\node[right] at (9.3,3.3) {$D$};
\foreach \y in {2.5,2.9,3.3,3.7,4.1,4.5} {\draw[blue!70!black,thick] (1.05,\y) -- (8.9,\y);}
\fill[black] (1,2.3) circle(0.08);
\node[below] at (1,2) {contact (dark)};
\node at (5,0.4) {air wedge $\to$ straight equal-thickness fringes};
""")

B["pages_100_150_85fc38d7eaa5a8dd79be10e255af618aea6cd4a634b0aa2acb906c130b19298f"] = (10, 6, r"""
\draw[thick] (1,4) -- (9,4);
\fill[gray!15] (1,4) rectangle (9,4.3);
\draw[thick] (1,3.7) -- (9,1.5);
\fill[gray!15] (1,3.4) -- (9,1.2) -- (9,1.5) -- (1,3.7) -- cycle;
\draw[<->] (1,4.3) -- (9,4.3) node[midway,above]{$L$};
\draw[thick,fill=yellow!40] (9,1.5) rectangle (9.3,4);
\node[right] at (9.3,2.7) {$D$};
\draw[dashed] (5,2.9) -- (5,4);
\draw[<->] (5.2,2.9) -- (5.2,4) node[midway,right]{$d$};
\draw[->,red,thick] (5,2.9) -- (6.5,4.1);
\draw[->,red,thick] (5,2.9) -- (3.5,4.1);
\node at (5,0.4) {$\Delta=2nd+\lambda/2$; spacing $b=L\lambda/(2nd)$};
""")

B["pages_100_150_94b93977166dcaca43a22771331b45f7e0493c1802b474d01ec8614475313f41"] = (10, 6, r"""
\draw[thick] (1,4.5) -- (9,4.5);
\draw[thick] (1,1) -- (9,1);
\fill[gray!10] (1,1) rectangle (9,4.5);
\foreach \i in {1,2,...,8} {
  \pgfmathsetmacro{\yy}{1.3+\i*0.38}
  \draw[blue!70!black,thick] plot[smooth] coordinates {(1,\yy) (3,\yy+0.15) (5,\yy-0.2) (7,\yy+0.1) (9,\yy)};
}
\node[above] at (5,5) {$M$ standard plate};
\node[below] at (5,0.6) {$N$ test plate (uneven $\to$ bent fringes)};
""")

B["pages_100_150_1226288ed6bbe13a3481aa13a6b3a5ae75a74cae254c915cb39be1ea55e25115"] = (6.5, 6.5, r"""
\foreach \r in {0.3,0.6,0.9,1.2,1.5,1.8,2.1} {\draw[thick,blue!70!black] (3,3) circle(\r);}
\fill[black] (3,3) circle(0.12);
\node[below] at (3,0.4) {Newton's rings (concentric circles)};
\node[above] at (3,5.6) {screen};
""")

B["pages_100_150_eceaf26c703a3c89d379668eb38f5f06e6dc81cdba9f700e334c9d811285da84"] = (9, 6, r"""
\draw[thick] (0.5,3) circle(0.25); \node at (0.5,3){$S$};
\draw[thick] (1.2,2) -- (1.2,4); \node[below] at (1.2,2){$L$};
\draw[thick,fill=gray!30] (2.5,2.5) -- (3.0,3.0) -- (2.5,3.5) -- (2.0,3.0) -- cycle;
\node at (2.0,3.6) {$G_1$};
\draw[->,red,thick] (2.5,3.0) -- (2.5,5.5);
\draw[thick] (2.2,5.5) -- (2.8,5.5);
\node[left] at (2.2,5.5){$M_1$};
\draw[->,red,thick] (2.5,3.0) -- (6,3.0);
\draw[thick] (6,2.7) -- (6,3.3);
\node[above] at (6,3.3){$M_2$};
\draw[thick,fill=gray!20] (4,2.7) -- (4.3,3.0) -- (4,3.3) -- (3.7,3.0) -- cycle;
\node[below] at (4,2.6){$G_2$};
\draw[->,blue,thick] (2.5,5.5) -- (2.5,3.0);
\draw[->,blue,thick] (6,3.0) -- (2.5,3.0);
\draw[->,blue,thick] (2.5,3.0) -- (8,3.0);
\draw[thick] (8,1.5) -- (8,4.5);
\node[right] at (8.1,3){$E$};
\node at (4.5,0.4) {Michelson interferometer (light path)};
""")

B["pages_100_150_f62fd8ce9cf0b162fb634842b715557348d196a42f3955db408603eb3a0bffed"] = (8, 6, r"""
\draw[thick] (1,4.5) -- (5,4.5);
\node[above] at (3,4.6){$M_2$};
\draw[thick,dashed] (1,3.0) -- (5,3.0);
\node[above] at (3,3.1){$M_2'$ (virtual)};
\draw[thick] (1,2.6) -- (5,2.9);
\node[below] at (3,2.4){$M_1$};
\fill[gray!12] (1,2.6) -- (5,2.9) -- (5,3.0) -- (1,3.0) -- cycle;
\draw[<->] (5.5,2.75) -- (5.5,3.0) node[midway,right]{$d_1$};
\draw[<->] (5.5,3.0) -- (5.5,4.5) node[midway,right]{$d_2$};
\node at (3,0.4) {equivalent air wedge $\to$ equal-thickness fringes};
""")

B["pages_100_150_9e32b3ff292a2be6e9626121ab363ecc3f478cc6e4ad70a82544faaf5080045c"] = (9, 6, r"""
\draw[thick] (2,1) -- (2,2.6);
\draw[thick] (2.2,1) -- (2.2,2.6);
\fill[black] (1.8,1.8) rectangle (2.4,2.2);
\node[below] at (2.1,0.8){$K$};
\draw[->,red,thick] (0.5,1.9) -- (1.8,1.9);
\draw[->,red,thick] (2.2,1.9) -- (8,1.0);
\draw[->,red,thick] (2.2,1.9) -- (8,1.9);
\draw[->,red,thick] (2.2,1.9) -- (8,2.8);
\draw[->,red,thick] (2.2,1.9) -- (8,3.6);
\draw[thick] (8,0.5) -- (8,4);
\fill[blue!30] (8.05,1.5) rectangle (8.25,2.3);
\fill[blue!15] (8.3,1.0) rectangle (8.4,1.4);
\fill[blue!15] (8.3,2.4) rectangle (8.4,2.8);
\fill[blue!8] (8.45,0.7) rectangle (8.52,1.0);
\fill[blue!8] (8.45,2.8) rectangle (8.52,3.1);
\node[right] at (8.6,2) {screen $P$};
\node at (4,4.3) {narrow slit $\to$ diffraction fringes};
""")

B["pages_100_150_408856cd3dabd58c8411d919924ab9ef6b97056f521411f8bb12330a89d55f9f"] = (8, 6, r"""
\draw[thick] (2,2) -- (3.5,1.5) -- (4,3) -- (2.5,4) -- (1.5,3) -- cycle;
\node[below] at (2.5,1.2){aperture};
\fill[blue!25] (7,2.8) circle(0.9);
\foreach \r in {1.1,1.4,1.7} {\draw[blue!50!black,thick] (7,2.8) circle(\r);}
\node[below] at (7,0.8){diffraction pattern};
\draw[->,red,thick] (3.5,2.4) -- (6,2.8);
""")

B["pages_100_150_4e8ab815fad8346ee3dcee15e4e0ec088b798a563d08d743fd6faebf7bf35d91"] = (9, 6, r"""
\tikzset{wave/.style={decorate,decoration={snake,amplitude=0.15cm,segment length=0.4cm}}}
\draw[wave,thick] (0.5,2) -- (5,2);
\node[below] at (2.7,1.4){wavefront $S$};
\fill[red!50] (2.3,1.7) rectangle (2.7,2.3);
\node[above] at (2.5,2.4){$dS$};
\draw[->,thick] (2.5,2) -- (2.5,4) node[above]{$\mathbf{n}$};
\fill[black] (8,3.5) circle(0.1) node[above]{$P$};
\draw[->,thick,blue] (2.5,2) -- (8,3.5) node[midway,above]{$r$};
\draw (2.5,2) ++(0,1.3) arc(90:54:1.3);
\node at (3.5,3.6){$\theta$};
\node at (4,0.4) {Huygens secondary wavelets coherently superpose at $P$};
""")

B["pages_100_150_3542099e3124685d5640895733164732e24c7e2fe04c2a4f6a5d864eaddf8860"] = (11, 6, r"""
\node at (2,5.2){(a) Fresnel};
\fill[black] (0.5,3) circle(0.1) node[below]{$S$};
\draw[->,red,thick] (0.5,3) -- (3,3.2);
\draw[->,red,thick] (0.5,3) -- (3,2.8);
\draw[thick,fill=gray!30] (3,2.5) -- (3,3.5) -- (3.3,3.5) -- (3.3,2.5) -- cycle;
\node at (3.15,2.3){$R$};
\draw[thick] (5,1.5) -- (5,4.5);
\node[right] at (5.1,3){$P$};
\draw[->,red,thick] (3.3,3.2) -- (5,3.6);
\draw[->,red,thick] (3.3,2.8) -- (5,2.4);
\node at (7.5,5.2){(b) Fraunhofer};
\draw[thick] (6,2) -- (6,4);
\fill[black] (6,3) circle(0.08) node[below]{$S$};
\node[below] at (6,1.8){$L_1$};
\draw[->,red,thick] (6,3) -- (7,3);
\draw[->,red,thick] (7,2.8) -- (8,2.8);
\draw[->,red,thick] (7,3.2) -- (8,3.2);
\draw[thick,fill=gray!30] (8,2.5)--(8,3.5)--(8.3,3.5)--(8.3,2.5)--cycle;
\node at (8.15,2.3){$R$};
\draw[thick] (9,1.5) -- (9,4.5);
\node[below] at (9,1.3){$L_2$};
\draw[thick] (10.5,2.5) -- (10.5,4);
\node[right] at (10.6,3.2){$P$};
\draw[->,red,thick] (8.3,2.8) -- (9,2.8);
\draw[->,red,thick] (8.3,3.2) -- (9,3.2);
\draw[->,red,thick] (9,2.8) -- (10.5,3.25);
\draw[->,red,thick] (9,3.2) -- (10.5,3.25);
""")

B["pages_100_150_9dd796bb02f9955b4cc6e630bb6a79427af6e999c4e54ff5abe3598f72e2d296"] = (9, 6, r"""
\draw[thick] (0.5,3) circle(0.2); \node at (0.5,3){$S$};
\draw[thick] (1.2,2) -- (1.2,4); \node[below] at (1.2,2){$L_1$};
\draw[->,red,thick] (1.2,3) -- (3,3);
\foreach \y in {2.4,2.7,3.0,3.3,3.6} {\draw[->,red,thick] (3,\y) -- (4.5,\y);}
\draw[thick] (4.5,1.5) -- (4.5,2.7);
\draw[thick] (4.7,1.5) -- (4.7,2.7);
\node[below] at (4.6,1.3){$K$};
\draw[->,red,thick] (4.7,2.6) -- (8,1.5);
\draw[->,red,thick] (4.7,2.6) -- (8,3.0);
\draw[->,red,thick] (4.7,2.6) -- (8,4.5);
\draw[thick] (6,1) -- (6,5); \node[below] at (6,0.8){$L$};
\draw[thick] (8,0.5) -- (8,5);
\node[right] at (8.1,3){$P$};
\node at (4,5.4){single-slit diffraction apparatus};
""")

# inject computed wave coordinates where needed
INT = wave(-4.2, 0.0, 2.8, 2.0, 4.2, samples=200)
WVAC = wave(0.5, 3.4, 0.4, 1.4, 9.2, samples=240)
WMED = wave(0.5, 1.2, 0.4, 0.85, 9.2, samples=240)

for name, (w, h, body) in B.items():
    body = body.replace("__INT__", INT).replace("__WVAC__", WVAC).replace("__WMED__", WMED)
    write(name, w, h, body)

print("total", len(B))
