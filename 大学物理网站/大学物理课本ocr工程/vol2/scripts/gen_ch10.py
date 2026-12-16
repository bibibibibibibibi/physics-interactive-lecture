# -*- coding: utf-8 -*-
"""
Generator for vol2 Chapter 10 (波动) TikZ sources.

Hard rules:
  - No Chinese text anywhere (Latin/Greek math symbols only).
  - \\documentclass{article} + geometry with margin=5pt and explicit paper size.
  - Loads amsmath,amssymb, tikz, arrows.meta (+ extra libs per figure).
  - NO TikZ `plot` + trig functions (silently fails under pdflatex -> blank PDF).
    Instead all sine/cosine curves are precomputed in Python as explicit
    coordinate lists embedded via `plot coordinates {...}`.  Fully reliable.

Run:  python3 scripts/gen_ch10.py
Produces figures_src/pages_50_100_*.tex for each kept image of chapter 10.

For development, only a subset is written by default (BATCH). Adjust BATCH to
generate more. The build is then run per batch with build_figures.py.
"""
import math
import os

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FIG_SRC = os.path.join(BASE, "figures_src")

# which figure indices (1-based) to generate in this run
BATCH = list(range(1, 13))


# ---------------------------------------------------------------------------
# coordinate helpers (precomputed, no trig inside TeX)
# ---------------------------------------------------------------------------
def sine(x0, x1, dx, A, k, phi=0.0, absv=False):
    pts = []
    x = x0
    n = 0
    while x <= x1 + 1e-9:
        y = A * math.sin(k * x + phi)
        if absv:
            y = abs(y)
        pts.append("({:.2f},{:.3f})".format(x, y))
        x = round(x + dx, 4)
        n += 1
        if n > 6000:
            break
    return " ".join(pts)


def cosc(x0, x1, dx, A, k, phi=0.0):
    pts = []
    x = x0
    n = 0
    while x <= x1 + 1e-9:
        pts.append("({:.2f},{:.3f})".format(x, A * math.cos(k * x + phi)))
        x = round(x + dx, 4)
        n += 1
        if n > 6000:
            break
    return " ".join(pts)


def axes(x0, x1, y0, y1, xt="$x$", yt="$y$"):
    return (
        "\\draw[->] ({:.2f},0) -- ({:.2f},0) node[right] {{{}}};\n".format(x0 - 0.3, x1 + 0.3, xt)
        + "\\draw[->] (0,{:.2f}) -- (0,{:.2f}) node[above] {{{}}};\n".format(y0 - 0.3, y1 + 0.3, yt)
    )


def header(pw, ph, libs=("arrows.meta",)):
    lib = "\n".join("\\usetikzlibrary{%s}" % l for l in libs)
    return (
        "\\documentclass{article}\n"
        "\\usepackage[margin=5pt, paperwidth=%gcm, paperheight=%gcm]{geometry}\n" % (pw, ph)
        + "\\usepackage{amsmath,amssymb}\n"
        "\\usepackage{tikz}\n"
        + lib + "\n"
        "\\begin{document}\n"
        "\\begin{tikzpicture}[>=Stealth,scale=1.0,line cap=round,line join=round]\n"
    )


def footer():
    return "\\end{tikzpicture}\n\\end{document}\n"


def tex(pw, ph, body, libs=("arrows.meta",)):
    return header(pw, ph, libs) + body + footer()


# ---------------------------------------------------------------------------
# Figure builders: each returns (filename, paper_w, paper_h, libs, body)
# ---------------------------------------------------------------------------
FIGS = []


def add(fn, pw, ph, body, libs=("arrows.meta",)):
    FIGS.append((fn, pw, ph, libs, body))


# 1. spherical wavefronts + rays (球面波 波前/波线)
def f1():
    fn = "pages_50_100_c48560ccf2360ed2adf412926be675a59691b7362bb697d1f9d5ce57fae01286"
    b = (
        "\\coordinate (S) at (1.2,2.5);\n"
        "\\foreach \\r in {0.5,1.0,1.5,2.0,2.5} {\n"
        "  \\draw[blue,thin] (S) circle (\\r);\n}\n"
        "\\foreach \\a in {20,70,120,160,210,260,310,350} {\n"
        "  \\draw[->,gray,thin] (S) -- +(\\a:2.7);\n}\n"
        "\\fill (S) circle (2pt) node[above left] {$S$};\n"
        "\\draw[dashed] (S) -- +(0:2.9) node[midway,above] {ray};\n"
        "\\node at (1.2,-0.4) {spherical wave};\n"
    )
    return (fn, 6.0, 5.5, ("arrows.meta",), b)


# 2. 图10-1 机械波的形成 (formation, 4 snapshots)
def f2():
    fn = "pages_50_100_c0a2dd3d485d663f0bec28b673619856c48dec1e6bfebfeb4fa63d458e5a793a"
    b = "\\draw[->] (-0.3,0) -- (6.3,0) node[right] {$x$};\n"
    ys = [7.0, 5.2, 3.4, 1.6]
    labs = ["$t=0$", "$t=T/4$", "$t=T/2$", "$t=3T/4$"]
    for i, y0 in enumerate(ys):
        s = sine(0, 6, 0.1, 0.7, 2 * math.pi / 4.0, -i * math.pi / 2)
        b += "\\draw[thick,blue] plot coordinates {" + s + "};\n"
        b += "\\node[right] at (6.4,{:.1f}) {{{}}};\n".format(y0, labs[i])
    b += "\\draw[->,red,thick] (3,0.2) -- (4.2,0.2) node[above] {$u$};\n"
    b += "\\node at (3,-0.4) {formation of mechanical wave};\n"
    return (fn, 7.5, 9.0, ("arrows.meta",), b)


# 3. (b) 平面波 (plane wavefronts + rays)
def f3():
    fn = "pages_50_100_4dc7182939b427ee2e212be11c5b513be150c56c79990215d473a39c9349e61d"
    b = ""
    for y in [0.8, 1.8, 2.8, 3.8]:
        b += "\\draw[blue,thin] (-0.2,{:.1f}) -- (5.2,{:.1f});\n".format(y, y)
    for y in [1.3, 2.3, 3.3]:
        b += "\\draw[->,gray,thin] (-0.2,{:.1f}) -- (5.4,{:.1f});\n".format(y, y)
    b += "\\draw[->,red,thick] (2.5,0.2) -- (2.5,4.4) node[above] {$u$};\n"
    b += "\\node at (2.5,-0.3) {plane wave};\n"
    return (fn, 6.0, 5.5, ("arrows.meta",), b)


# 4. 图10-3 三个不同的简谐波叠加成复杂波
def f4():
    fn = "pages_50_100_b909181774ff2b705fde077ca9da494f5df73491ba40c2128c823a1899546e8e"
    b = axes(0, 9, -2.2, 2.2, "$t$", "$y$")
    s1 = sine(0, 9, 0.1, 1.0, 2 * math.pi / 3.0, 0)
    s2 = sine(0, 9, 0.1, 0.6, 2 * math.pi / 1.5, 0)
    s3 = sine(0, 9, 0.1, 0.3, 2 * math.pi / 0.75, 0)
    sump = []
    x = 0.0
    while x <= 9 + 1e-9:
        y = (1.0 * math.sin(2 * math.pi / 3.0 * x)
             + 0.6 * math.sin(2 * math.pi / 1.5 * x)
             + 0.3 * math.sin(2 * math.pi / 0.75 * x))
        sump.append("({:.2f},{:.3f})".format(x, y))
        x = round(x + 0.1, 4)
    b += "\\draw[thin,orange] plot coordinates {" + s1 + "};\n"
    b += "\\draw[thin,green!60!black] plot coordinates {" + s2 + "};\n"
    b += "\\draw[thin,purple] plot coordinates {" + s3 + "};\n"
    b += "\\draw[thick,blue] plot coordinates {" + " ".join(sump) + "};\n"
    b += "\\node[blue,above] at (4.5,2.0) {$y=y_1+y_2+y_3$};\n"
    return (fn, 9.5, 5.0, ("arrows.meta",), b)


# 5. 图10-4 平面简谐波 (traveling sine wave + labels)
def f5():
    fn = "pages_50_100_752bcfe86029e7c66bc66bd91d638bcc67fa22025c27c4d9368ccbcf20a2cd22"
    b = axes(0, 9, -1.5, 1.5, "$x$", "$y$")
    s = sine(0, 9, 0.1, 1.0, 2 * math.pi / 3.0, 0)
    b += "\\draw[thick,blue] plot coordinates {" + s + "};\n"
    b += "\\draw[<->,thick] (0,-1.3) -- (3,-1.3) node[midway,fill=white] {$\\lambda$};\n"
    b += "\\draw[->,red,thick] (1.5,1.2) -- (2.7,1.2) node[above] {$u$};\n"
    b += "\\node[above] at (4.5,1.4) {$y=A\\cos(\\omega t-kx)$};\n"
    return (fn, 9.5, 4.5, ("arrows.meta",), b)


# 6. 波前/波线 concept (plane wave, wavefront + ray labeled)
def f6():
    fn = "pages_50_100_55a8695362c4b06a7e06bc571a7495d091c6cfaa986f24644b6f683c7b60f39f"
    b = ""
    for y in [1.0, 2.0, 3.0]:
        b += "\\draw[blue,thin] (-0.2,{:.1f}) -- (5.2,{:.1f});\n".format(y, y)
    b += "\\draw[->,gray,thick] (2.0,0.5) -- (2.0,4.0);\n"
    b += "\\node[right] at (2.1,3.6) {ray};\n"
    b += "\\draw[red,thick] (-0.2,2.0) -- (5.2,2.0);\n"
    b += "\\node[right] at (5.3,2.0) {wavefront};\n"
    b += "\\node at (2.5,-0.3) {plane wave};\n"
    return (fn, 6.0, 5.0, ("arrows.meta",), b)


# 7. 横波质点振动方向 (transverse wave, particle vibration vs propagation)
def f7():
    fn = "pages_50_100_c901f263fa6c93c6693cb6b9229cf117804165e8e4e14bdd11b8259456f5f997"
    b = axes(0, 9, -1.5, 1.5, "$x$", "$y$")
    s = sine(0, 9, 0.1, 1.0, 2 * math.pi / 3.0, 0)
    b += "\\draw[thick,blue] plot coordinates {" + s + "};\n"
    b += "\\fill (4.5,{:.3f}) circle (2.5pt);\n".format(1.0 * math.sin(2 * math.pi / 3.0 * 4.5))
    b += "\\draw[->,red,thick] (4.5,1.0) -- (4.5,1.9) node[above] {vibration};\n"
    b += "\\draw[->,red,thick] (4.5,1.0) -- (5.4,1.0) node[right] {propagation};\n"
    return (fn, 9.5, 4.5, ("arrows.meta",), b)


# 8. 横波 vs 纵波 (comparison)
def f8():
    fn = "pages_50_100_c8db4b795a58a48582e5f3e88c7b8cb558182e9516b504cd44d1cab2c1bb551b"
    b = "\\node at (3,4.2) {transverse wave};\n"
    s = sine(0, 6, 0.1, 0.7, 2 * math.pi / 3.0, 0)
    b += "\\draw[thick,blue,yshift=2.5cm] plot coordinates {" + s + "};\n"
    b += "\\draw[->,gray] (-0.3,2.5) -- (6.3,2.5) node[right] {$x$};\n"
    b += "\\draw[->,red] (1.5,3.2) -- (1.5,4.0);\n"
    b += "\\node at (3,1.0) {longitudinal wave};\n"
    b += "\\draw[->,gray] (-0.3,-0.3) -- (6.3,-0.3) node[right] {$x$};\n"
    x = 0.2
    while x <= 6.0:
        disp = 0.25 * math.sin(2 * math.pi / 3.0 * x)
        b += "\\fill[blue] ({:.2f},{:.2f}) circle (2pt);\n".format(x + disp, -0.3)
        x += 0.3
    b += "\\draw[->,red] (3.0,-1.0) -- (3.8,-1.0) node[right] {propagation};\n"
    return (fn, 7.0, 5.0, ("arrows.meta",), b)


# 9. 波长/周期/波速 relation
def f9():
    fn = "pages_50_100_19203fa8f5e14f7f6a4870c7fba0f252501f8c2b38cfc865d5a2f1fa20c0957d"
    b = axes(0, 9, -1.5, 1.5, "$x$", "$y$")
    s = sine(0, 9, 0.1, 1.0, 2 * math.pi / 3.0, 0)
    b += "\\draw[thick,blue] plot coordinates {" + s + "};\n"
    b += "\\draw[<->,thick] (0,-1.3) -- (3,-1.3) node[midway,fill=white] {$\\lambda$};\n"
    b += "\\node[below] at (1.5,-1.5) {one period in space};\n"
    b += "\\draw[->,red] (4.5,1.2) -- (5.7,1.2) node[above] {$u=\\lambda\\nu$};\n"
    return (fn, 9.5, 4.5, ("arrows.meta",), b)


# 10. 图10-5 波线上各质元简谐 (particles each displaced by phase)
def f10():
    fn = "pages_50_100_fe2bd085b82cb7b0feb5fab9aa34bb17a35a7cef7781d5c5627c0c8cdf1955f1"
    b = "\\draw[->] (-0.3,0) -- (9.3,0) node[right] {$x$};\n"
    n = 18
    for i in range(n + 1):
        x = i * 9.0 / n
        y = 1.0 * math.sin(2 * math.pi / 3.0 * x)
        b += "\\draw[thin,gray] ({:.2f},0) -- ({:.2f},{:.3f});\n".format(x, x, y)
        b += "\\fill[blue] ({:.2f},{:.3f}) circle (2pt);\n".format(x, y)
    s = sine(0, 9, 0.1, 1.0, 2 * math.pi / 3.0, 0)
    b += "\\draw[thick,blue] plot coordinates {" + s + "};\n"
    b += "\\node[above] at (4.5,1.4) {each element: SHM};\n"
    return (fn, 9.5, 4.5, ("arrows.meta",), b)


# 11. 图10-6 波形图 (waveform y(x) at an instant)
def f11():
    fn = "pages_50_100_d75486b1c284c670b615b093f27b2179755c50e3dc52158156be2f2426274555"
    b = axes(0, 9, -1.5, 1.5, "$x$", "$y$")
    s = sine(0, 9, 0.1, 1.0, 2 * math.pi / 3.0, 0)
    b += "\\draw[thick,blue] plot coordinates {" + s + "};\n"
    b += "\\node[above] at (4.5,1.6) {$y(x,t)$  waveform};\n"
    return (fn, 9.5, 4.5, ("arrows.meta",), b)


# 12. 图10-7 波形的传播 (two shifted waveforms + arrow)
def f12():
    fn = "pages_50_100_ab29abcea78a82a9d383ada562fc5a9507c5f85d87eafbf806cf587ffc8d252f"
    b = axes(0, 9, -1.6, 1.6, "$x$", "$y$")
    s1 = sine(0, 9, 0.1, 1.0, 2 * math.pi / 3.0, 0)
    s2 = sine(0, 9, 0.1, 1.0, 2 * math.pi / 3.0, -math.pi / 3)
    b += "\\draw[thick,blue] plot coordinates {" + s1 + "};\n"
    b += "\\draw[thick,red,dashed] plot coordinates {" + s2 + "};\n"
    b += "\\draw[->,thick] (4.5,0.2) -- (5.5,0.2) node[above] {propagation};\n"
    b += "\\node[above] at (4.5,1.7) {$t$  and  $t+\\Delta t$};\n"
    return (fn, 9.5, 4.8, ("arrows.meta",), b)


# 13. 图10-8 在 t=1.0s 时的波形图
def f13():
    fn = "pages_50_100_5ba808f0ca540c06e8034cbee5b7aed26eced6b6c7079512f63ac887eff0d080"
    b = axes(0, 9, -1.5, 1.5, "$x$", "$y$")
    s = sine(0, 9, 0.1, 1.0, 2 * math.pi / 3.0, math.pi / 4)
    b += "\\draw[thick,blue] plot coordinates {" + s + "};\n"
    b += "\\node[above] at (4.5,1.7) {$t=1.0\\,\\mathrm{s}$};\n"
    return (fn, 9.5, 4.5, ("arrows.meta",), b)


# 14. 图10-9 x=0.5m 处质元的振动曲线
def f14():
    fn = "pages_50_100_f74a3b30799c22d4a54baf8b269deece119a147bb4444124deb48b477d5b57a2"
    b = axes(0, 9, -1.5, 1.5, "$t$", "$y$")
    phi = -2 * math.pi / 3.0 * 0.5
    s = sine(0, 9, 0.1, 1.0, 2 * math.pi / 3.0, phi)
    b += "\\draw[thick,blue] plot coordinates {" + s + "};\n"
    b += "\\node[above] at (4.5,1.7) {$x=0.5\\,\\mathrm{m}$};\n"
    return (fn, 9.5, 4.5, ("arrows.meta",), b)


# 15. 图10-10 波动方程 (traveling wave + labels)
def f15():
    fn = "pages_50_100_3a9b87dae88834b686176bcbd7b70e0dd4f7d4f4f6f7d82ce93b28571cdc67"
    b = axes(0, 9, -1.5, 1.5, "$x$", "$y$")
    s = sine(0, 9, 0.1, 1.0, 2 * math.pi / 3.0, 0)
    b += "\\draw[thick,blue] plot coordinates {" + s + "};\n"
    yp = 1.0 * math.sin(0)  # at x=0 it's 0; pick x=4.5
    yp = 1.0 * math.sin(2 * math.pi / 3.0 * 4.5)
    b += "\\fill[red] (4.5,{:.3f}) circle (2.5pt);\n".format(yp)
    b += "\\draw[->,red,thick] (4.5,{:.3f}) -- (4.5,{:.3f}) node[above] {{vibration}};\n".format(yp, yp + 0.9)
    b += "\\node[above] at (4.5,1.8) {$y=A\\cos(\\omega t-kx)$};\n"
    b += "\\draw[<->] (0,-1.3) -- (3,-1.3) node[midway,fill=white] {$\\lambda$};\n"
    return (fn, 9.5, 4.8, ("arrows.meta",), b)


# 16. 图10-11 棒中的纵波 (longitudinal, compression/rarefaction)
def f16():
    fn = "pages_50_100_3184f3df2d40ebaeebf4e032198ed6b6552795328d97109fdce8e02a7043c34c"
    b = "\\draw[->,gray] (-0.3,0) -- (9.3,0) node[right] {$x$};\n"
    b += "\\draw[thick] (0,-0.5) -- (0,0.5);\n"
    b += "\\draw[thick] (9,-0.5) -- (9,0.5);\n"
    x = 0.3
    while x <= 8.7:
        disp = 0.22 * math.sin(2 * math.pi / 3.0 * x)
        b += "\\fill[blue] ({:.2f},{:.2f}) circle (2pt);\n".format(x + disp, 0)
        x += 0.3
    # mark a compression region
    b += "\\draw[<->,red,thick] (1.0,-0.9) -- (1.6,-0.9) node[midway,below] {compression};\n"
    b += "\\draw[<->,red,thick] (2.4,-0.9) -- (3.6,-0.9) node[midway,below] {rarefaction};\n"
    b += "\\draw[->,red,thick] (4.5,1.0) -- (5.5,1.0) node[right] {propagation};\n"
    return (fn, 9.5, 4.0, ("arrows.meta",), b)


# 17. 图10-12 平均能流 (energy flux through area)
def f17():
    fn = "pages_50_100_753fd055a11b68c2f0e0377443c6ee82736f8555f5dd508e6f8501f62d803af2"
    b = "\\draw[->] (-0.3,-2) -- (9.3,-2) node[right] {direction of $u$};\n"
    # area Delta S (vertical plane)
    b += "\\draw[thick,blue] (3,-1.6) -- (3,1.6);\n"
    b += "\\node[right] at (3.1,1.6) {$\\Delta S$};\n"
    # parallel wave rays
    for y in [-1.2, -0.4, 0.4, 1.2]:
        b += "\\draw[->,gray,thin] (0.0,{:.1f}) -- (3.0,{:.1f});\n".format(y, y)
    # cylinder volume Delta S * u Delta t
    b += "\\draw[dashed] (0,-1.6) -- (0,1.6);\n"
    b += "\\draw[dashed] (0,-1.6) -- (3,-1.6);\n"
    b += "\\draw[dashed] (0,1.6) -- (3,1.6);\n"
    b += "\\draw[<->,thick] (0,1.9) -- (3,1.9) node[midway,fill=white] {$u\\Delta t$};\n"
    b += "\\node at (1.5,-2.4) {energy flux};\n"
    return (fn, 9.5, 5.5, ("arrows.meta",), b)


# 18. (a) 球面波
def f18():
    fn = "pages_50_100_9bd1df70c2fdb705473a1218855401c6489f3ca7ca5b7ffab508cffc6a0b66ba"
    b = (
        "\\coordinate (S) at (1.2,2.5);\n"
        "\\foreach \\r in {0.5,1.0,1.5,2.0,2.5} {\n"
        "  \\draw[blue,thin] (S) circle (\\r);\n}\n"
        "\\foreach \\a in {30,90,150,210,270,330} {\n"
        "  \\draw[->,gray,thin] (S) -- +(\\a:2.7);\n}\n"
        "\\fill (S) circle (2pt) node[above left] {$S$};\n"
        "\\node at (1.2,-0.4) {(a) spherical wave};\n"
    )
    return (fn, 6.0, 5.5, ("arrows.meta",), b)


# 19. (b) 平面波
def f19():
    fn = "pages_50_100_8937599d2b19f6e1649f998f3c52687d62099629f4b7d25d478bc915702d8e92"
    b = ""
    for y in [0.8, 1.8, 2.8, 3.8]:
        b += "\\draw[blue,thin] (-0.2,{:.1f}) -- (5.2,{:.1f});\n".format(y, y)
    for y in [1.3, 2.3, 3.3]:
        b += "\\draw[->,gray,thin] (-0.2,{:.1f}) -- (5.4,{:.1f});\n".format(y, y)
    b += "\\draw[->,red,thick] (2.5,0.2) -- (2.5,4.4) node[above] {$u$};\n"
    b += "\\node at (2.5,-0.3) {(b) plane wave};\n"
    return (fn, 6.0, 5.5, ("arrows.meta",), b)


# 20. 图10-15 波的衍射 (plane wave through slit -> spreading)
def f20():
    fn = "pages_50_100_adf6513e5c2c491b535978b6e6bc1470fd2761bced0bf241cf62784604b5931a"
    cx = 3.0
    b = "\\draw[->,gray] (-0.3,0) -- (9.3,0) node[right] {$x$};\n"
    # incident plane wavefronts (vertical lines) on the left
    for x in [0.4, 1.0, 1.6, 2.2]:
        b += "\\draw[blue,thin] ({:.1f},-2.4) -- ({:.1f},2.4);\n".format(x, x)
    # barrier with a central slit
    b += "\\draw[thick] ({:.1f},-2.6) -- ({:.1f},-0.4);\n".format(cx, cx)
    b += "\\draw[thick] ({:.1f},0.4) -- ({:.1f},2.6);\n".format(cx, cx)
    # diffracted circular wavefronts to the right (clipped)
    b += "\\begin{scope}\n"
    b += "  \\clip ({:.1f},-2.6) rectangle (9.2,2.6);\n".format(cx)
    b += "  \\foreach \\r in {0.4,0.8,1.2,1.6,2.0,2.4} {\n"
    b += "    \\draw[blue,thin] ({:.1f},0) circle (\\r);\n".format(cx)
    b += "  }\n"
    b += "\\end{scope}\n"
    b += "\\node at (6,2.9) {diffraction};\n"
    return (fn, 9.5, 6.5, ("arrows.meta",), b)


# 21. 图10-16 水波通过狭缝后的衍射
def f21():
    fn = "pages_50_100_3b5d88754fda26b34d185d134348d5182fea6eb8e91c7b00dcd16e4f70de49be"
    cx = 3.0
    b = "\\draw[->,gray] (-0.3,0) -- (9.3,0) node[right] {$x$};\n"
    # gentle incident ripples on left
    b += "\\begin{scope}\n"
    b += "  \\clip (-0.2,-2.6) rectangle ({:.1f},2.6);\n".format(cx)
    b += "  \\foreach \\r in {0.5,1.0,1.5,2.0,2.5} {\n"
    b += "    \\draw[blue,thin] (0,0) circle (\\r);\n  }\n"
    b += "\\end{scope}\n"
    b += "\\draw[thick] ({:.1f},-2.6) -- ({:.1f},-0.4);\n".format(cx, cx)
    b += "\\draw[thick] ({:.1f},0.4) -- ({:.1f},2.6);\n".format(cx, cx)
    b += "\\begin{scope}\n"
    b += "  \\clip ({:.1f},-2.6) rectangle (9.2,2.6);\n".format(cx)
    b += "  \\foreach \\r in {0.4,0.8,1.2,1.6,2.0,2.4,2.8} {\n"
    b += "    \\draw[blue,thin] ({:.1f},0) circle (\\r);\n".format(cx)
    b += "  }\n\\end{scope}\n"
    b += "\\node at (6,2.9) {water wave diffraction};\n"
    return (fn, 9.5, 6.5, ("arrows.meta",), b)


# 22. (a) aperture -> straight wavefronts (sub-panel)
def f22():
    fn = "pages_50_100_6e85c9777085eb22d5139a68f1c5f4a6571af838dcf35058a160803dd040c37a"
    cx = 3.0
    b = "\\draw[->,gray] (-0.3,0) -- (7.3,0) node[right] {$x$};\n"
    for x in [0.6, 1.3, 2.0]:
        b += "\\draw[blue,thin] ({:.1f},-2.0) -- ({:.1f},2.0);\n".format(x, x)
    b += "\\draw[thick] ({:.1f},-2.2) -- ({:.1f},-0.4);\n".format(cx, cx)
    b += "\\draw[thick] ({:.1f},0.4) -- ({:.1f},2.2);\n".format(cx, cx)
    for x in [3.7, 4.4, 5.1, 5.8, 6.5]:
        b += "\\draw[blue,thin] ({:.1f},-2.0) -- ({:.1f},2.0);\n".format(x, x)
    b += "\\node at (3.5,-2.6) {(a)};\n"
    return (fn, 7.5, 5.5, ("arrows.meta",), b)


# 23. (b) obstacle -> wave bends around (sub-panel)
def f23():
    fn = "pages_50_100_a36de87c1449e21d6451468b1c6cff93d81269feec6c46c0e3153c80c475ea16"
    cx = 3.5
    b = "\\draw[->,gray] (-0.3,0) -- (7.3,0) node[right] {$x$};\n"
    for x in [0.6, 1.3, 2.0, 2.7]:
        b += "\\draw[blue,thin] ({:.1f},-2.0) -- ({:.1f},2.0);\n".format(x, x)
    # obstacle
    b += "\\draw[thick,fill=gray!30] ({:.1f},-0.6) rectangle ({:.1f},0.6);\n".format(cx, cx + 0.5)
    # bent wavefronts behind obstacle (clip right)
    b += "\\begin{scope}\n"
    b += "  \\clip ({:.1f},-2.2) rectangle (7.2,2.2);\n".format(cx)
    b += "  \\foreach \\r in {0.5,1.0,1.5,2.0} {\n"
    b += "    \\draw[blue,thin] ({:.1f},0.6) circle (\\r);\n".format(cx + 0.5)
    b += "    \\draw[blue,thin] ({:.1f},-0.6) circle (\\r);\n".format(cx + 0.5)
    b += "  }\n\\end{scope}\n"
    b += "\\node at (3.5,-2.6) {(b)};\n"
    return (fn, 7.5, 5.5, ("arrows.meta",), b)


# 24. 图10-18 水波的干涉 (two sources, interference)
def f24():
    fn = "pages_50_100_f3d29380c7440cc204c9ccf0f6a621b78f42ae4db48043982101173e1d98a724"
    s1x, s1y, s2x, s2y = 2.0, 3.0, 2.0, 1.0
    b = ""
    b += "\\coordinate (S1) at ({:.1f},{:.1f});\n".format(s1x, s1y)
    b += "\\coordinate (S2) at ({:.1f},{:.1f});\n".format(s2x, s2y)
    b += "\\fill (S1) circle (2.5pt) node[above left] {$S_1$};\n"
    b += "\\fill (S2) circle (2.5pt) node[below left] {$S_2$};\n"
    b += "\\begin{scope}\n  \\clip (-0.2,-1.5) rectangle (9.2,4.8);\n"
    rs = [0.5, 1.0, 1.5, 2.0, 2.5, 3.0, 3.5, 4.0]
    for r in rs:
        b += "  \\draw[blue,thin] (S1) circle ({:.1f});\n".format(r)
        b += "  \\draw[red,thin] (S2) circle ({:.1f});\n".format(r)
    b += "\\end{scope}\n"
    # a point P
    px, py = 7.0, 2.0
    b += "\\fill (%.1f,%.1f) circle (2.5pt) node[right] {$P$};\n" % (px, py)
    b += "\\draw[dashed] (S1) -- (%.1f,%.1f);\n" % (px, py)
    b += "\\draw[dashed] (S2) -- (%.1f,%.1f);\n" % (px, py)
    b += "\\node[above] at (4.5,4.6) {interference};\n"
    return (fn, 9.5, 6.0, ("arrows.meta",), b)


# Builders keyed by 1-based figure index. Filenames are taken from stems_ch10.txt
# (derived directly from the CSV) so they always exactly match the original hashes.
# 25. 图10-19 波的干涉 (two sources, Delta r)
def f25():
    fn = "pages_50_100_26b596fe7316a3e8aedbcdf9910a0d14be1390cdd2e302738c13529a6648d362"
    s1x, s1y, s2x, s2y = 2.0, 3.2, 2.0, 0.8
    b = "\\coordinate (S1) at ({:.1f},{:.1f});\n".format(s1x, s1y)
    b += "\\coordinate (S2) at ({:.1f},{:.1f});\n".format(s2x, s2y)
    b += "\\fill (S1) circle (2.5pt) node[above left] {$S_1$};\n"
    b += "\\fill (S2) circle (2.5pt) node[below left] {$S_2$};\n"
    b += "\\begin{scope}\n  \\clip (-0.2,-1.8) rectangle (9.2,5.0);\n"
    for r in [0.5, 1.0, 1.5, 2.0, 2.5, 3.0, 3.5, 4.0]:
        b += "  \\draw[blue,thin] (S1) circle ({:.1f});\n".format(r)
        b += "  \\draw[red,thin] (S2) circle ({:.1f});\n".format(r)
    b += "\\end{scope}\n"
    px, py = 7.0, 2.0
    b += "\\fill ({:.1f},{:.1f}) circle (2.5pt) node[right] {{$P$}};\n".format(px, py)
    b += "\\draw[dashed] (S1) -- ({:.1f},{:.1f});\n".format(px, py)
    b += "\\draw[dashed] (S2) -- ({:.1f},{:.1f});\n".format(px, py)
    b += "\\node at (4.5,4.7) {$\\Delta r = r_2-r_1$};\n"
    return (fn, 9.5, 6.0, ("arrows.meta",), b)


# 26. 图10-21 A、B 两列波 superposition
def f26():
    fn = "pages_50_100_ee01e2ebac89ca2268c8c3d1bc86f22e8145eed79902827d9c90c9ec17d33fce"
    b = axes(0, 9, -2.5, 2.5, "$x$", "$y$")
    sA = sine(0, 9, 0.1, 1.0, 2 * math.pi / 3.0)
    sB = sine(0, 9, 0.1, 1.0, 2 * math.pi / 2.0)
    sump = []
    x = 0.0
    while x <= 9 + 1e-9:
        y = 1.0 * math.sin(2 * math.pi / 3.0 * x) + 1.0 * math.sin(2 * math.pi / 2.0 * x)
        sump.append("({:.2f},{:.3f})".format(x, y))
        x = round(x + 0.1, 4)
    b += "\\draw[thin,gray] plot coordinates {" + sA + "};\n"
    b += "\\draw[thin,gray] plot coordinates {" + sB + "};\n"
    b += "\\draw[thick,blue] plot coordinates {" + " ".join(sump) + "};\n"
    b += "\\node[blue,above] at (4.5,2.1) {$A+B$};\n"
    return (fn, 9.5, 5.5, ("arrows.meta",), b)


# 27. 图10-22 弦线驻波实验
def f27():
    fn = "pages_50_100_ce55260d608fc09d91636865991dca62aa02fe0902852aae4d27a299c09b75d8"
    b = ""
    s = sine(0, 9, 0.1, 0.7, 4 * math.pi / 9.0)
    b += "\\draw[thick,blue] plot coordinates {" + s + "};\n"
    b += "\\draw[thick] (0,-1.0) -- (0,1.0);\n"
    b += "\\draw[thick] (9,-1.0) -- (9,1.0);\n"
    b += "\\draw[thick] (-0.9,-0.5) rectangle (-0.1,0.5);\n"
    b += "\\node at (-0.5,-1.1) {vibrator};\n"
    b += "\\node at (0,1.4) {fixed};\n"
    b += "\\node at (4.5,1.5) {standing wave on string};\n"
    return (fn, 9.5, 5.0, ("arrows.meta",), b)


# 28. 图10-23 弦线驻波 (envelope)
def f28():
    fn = "pages_50_100_9998730adebe62579333d0f1a82f8d3c1f4deb04dffbe2b7f62f245ead11e4b8"
    b = axes(0, 9, -1.6, 1.6, "$x$", "$y$")
    k = 3 * math.pi / 9.0
    s = sine(0, 9, 0.1, 1.0, k)
    envp = []
    envn = []
    x = 0.0
    while x <= 9 + 1e-9:
        v = abs(1.0 * math.sin(k * x))
        envp.append("({:.2f},{:.3f})".format(x, v))
        envn.append("({:.2f},{:.3f})".format(x, -v))
        x = round(x + 0.1, 4)
    b += "\\draw[thick,blue] plot coordinates {" + s + "};\n"
    b += "\\draw[dashed,red] plot coordinates {" + " ".join(envp) + "};\n"
    b += "\\draw[dashed,red] plot coordinates {" + " ".join(envn) + "};\n"
    b += "\\node at (4.5,1.8) {nodes and antinodes};\n"
    return (fn, 9.5, 4.8, ("arrows.meta",), b)


# 29. 驻波包络 (no caption)
def f29():
    fn = "pages_50_100_08c72770f740718fdff3214f4b886346a63acd666c9b5ed200bf505bea94c0f4"
    b = axes(0, 9, -1.6, 1.6, "$x$", "$y$")
    k = 3 * math.pi / 9.0
    s = sine(0, 9, 0.1, 1.0, k)
    envp = []
    envn = []
    x = 0.0
    while x <= 9 + 1e-9:
        v = abs(1.0 * math.sin(k * x))
        envp.append("({:.2f},{:.3f})".format(x, v))
        envn.append("({:.2f},{:.3f})".format(x, -v))
        x = round(x + 0.1, 4)
    b += "\\draw[dashed,red] plot coordinates {" + " ".join(envp) + "};\n"
    b += "\\draw[dashed,red] plot coordinates {" + " ".join(envn) + "};\n"
    b += "\\draw[thick,blue] plot coordinates {" + s + "};\n"
    b += "\\node at (4.5,1.8) {standing-wave envelope};\n"
    return (fn, 9.5, 4.8, ("arrows.meta",), b)


# 30. 波节/波腹 (no caption)
def f30():
    fn = "pages_50_100_22c1b40f20740ded5c2f07c742c3afaf6bfce4f62081df4c748b9340b707e138"
    b = axes(0, 9, -1.5, 1.5, "$x$", "$y$")
    k = 3 * math.pi / 9.0
    s = sine(0, 9, 0.1, 1.0, k)
    b += "\\draw[thick,blue] plot coordinates {" + s + "};\n"
    for xn in [0, 3, 6, 9]:
        b += "\\fill[black] ({:.1f},0) circle (2.5pt);\n".format(xn)
        b += "\\node[below] at ({:.1f},-0.3) {{N}};\n".format(xn)
    for xa, ya in [(1.5, 1.0), (4.5, 1.0), (7.5, 1.0)]:
        b += "\\fill[red] ({:.1f},{:.1f}) circle (2.5pt);\n".format(xa, ya)
        b += "\\node[above] at ({:.1f},{:.1f}) {{A}};\n".format(xa, ya + 0.1)
    return (fn, 9.5, 4.5, ("arrows.meta",), b)


# 31. 驻波相位 (no caption)
def f31():
    fn = "pages_50_100_7e7d2b585642484ca88ad45761c8c6d54d0942f5f87917c7f2882d7786bde1b5"
    b = axes(0, 9, -1.5, 1.5, "$x$", "$y$")
    k = 3 * math.pi / 9.0
    s = sine(0, 9, 0.1, 1.0, k)
    b += "\\draw[thick,blue] plot coordinates {" + s + "};\n"
    for xa in [1.5, 4.5, 7.5]:
        b += "\\draw[->,red,thick] ({:.1f},0) -- ({:.1f},1.3);\n".format(xa, xa)
        b += "\\draw[->,red,thick] ({:.1f},0) -- ({:.1f},-1.3);\n".format(xa, xa)
    b += "\\node at (4.5,1.8) {segments in phase};\n"
    return (fn, 9.5, 4.8, ("arrows.meta",), b)


# 32. 驻波能量 (no caption)
def f32():
    fn = "pages_50_100_c7de8ce72caa5c6767c382604cd587909fe91c4d2b7ca398587bd0e63cce4167"
    b = axes(0, 9, -1.5, 1.5, "$x$", "$y$")
    k = 3 * math.pi / 9.0
    s = sine(0, 9, 0.1, 1.0, k)
    b += "\\draw[thick,blue] plot coordinates {" + s + "};\n"
    for xn in [0, 3, 6, 9]:
        b += "\\node[below] at ({:.1f},-0.3) {{PE}};\n".format(xn)
    for xa in [1.5, 4.5, 7.5]:
        b += "\\node[above] at ({:.1f},1.2) {{KE}};\n".format(xa)
    b += "\\node at (4.5,1.8) {energy exchange};\n"
    return (fn, 9.5, 4.8, ("arrows.meta",), b)


# 33. 图10-24 驻波 (incident + reflected -> standing)
def f33():
    fn = "pages_50_100_e286ed243a62a4c80413b56264ff78b9cf30a9854f7e7da937e3b5603a9d713a"
    k = 2 * math.pi / 4.0
    s1 = sine(0, 8, 0.1, 0.5, k, 0)        # incident (rightward)
    s2 = sine(0, 8, 0.1, 0.5, k, math.pi)  # reflected (leftward)
    s3 = sine(0, 8, 0.1, 1.0, k, 0)        # standing (2A sin)
    b = "\\draw[->] (-0.3,0) -- (8.3,0);\n"
    b += "\\begin{scope}[yshift=1.8cm]\n"
    b += "  \\draw[thick,blue] plot coordinates {%s};\n" % s1
    b += "  \\node at (4,0.9) {incident};\n"
    b += "\\end{scope}\n"
    b += "\\begin{scope}[yshift=0cm]\n"
    b += "  \\draw[thick,red,dashed] plot coordinates {%s};\n" % s2
    b += "  \\node at (4,0.9) {reflected};\n"
    b += "\\end{scope}\n"
    b += "\\begin{scope}[yshift=-1.8cm]\n"
    b += "  \\draw[thick,blue!80!black] plot coordinates {%s};\n" % s3
    b += "  \\node at (4,1.2) {standing};\n"
    b += "\\end{scope}\n"
    return (fn, 9.5, 6.0, ("arrows.meta",), b)


# 34. 图10-25 两端固定弦简正模式
def f34():
    fn = "pages_50_100_974602d6dcb380e23fd0b86e543d537c149b05da5387b9db351ab3a4793c0b0a"
    b = "\\draw[->] (-0.3,0) -- (9.3,0) node[right] {$x$};\n"
    offs = [4.5, 2.5, 0.5]
    for n in [1, 2, 3]:
        y0 = offs[n - 1]
        s = sine(0, 9, 0.1, 0.6, n * math.pi / 9.0, 0)
        b += "\\draw[thick,blue,yshift=%.1fcm] plot coordinates {%s};\n" % (y0, s)
        b += "\\draw[thick] (0,%.1f) -- (0,%.1f);\n" % (y0 - 0.8, y0 + 0.8)
        b += "\\draw[thick] (9,%.1f) -- (9,%.1f);\n" % (y0 - 0.8, y0 + 0.8)
        b += "\\node[right] at (9.2,%.1f) {$n=%d$};\n" % (y0, n)
    return (fn, 9.5, 5.5, ("arrows.meta",), b)


# 35. 图10-26 一端开口一端封闭的管
def f35():
    fn = "pages_50_100_64604693c4c880429250e42152f3e25058d6bff49572238171eed109dd9a5b53"
    b = "\\draw[thick] (0,-0.9) -- (0,0.9);\n"   # closed (piston) end, node
    b += "\\draw (0,0) -- (9,0);\n"
    b += "\\draw[thick] (9,-0.9) -- (9,0.9);\n"  # open end, antinode
    b += "\\node at (0,-1.3) {closed};\n"
    b += "\\node at (9,-1.3) {open};\n"
    # fundamental: node at x=0, antinode at x=9 -> k*9 = pi/2
    k = math.pi / (2 * 9.0)
    s = sine(0, 9, 0.1, 0.8, k, 0)
    b += "\\draw[thick,blue] plot coordinates {" + s + "};\n"
    b += "\\node at (4.5,1.4) {pipe (one end closed)};\n"
    return (fn, 9.5, 4.0, ("arrows.meta",), b)


# 36. 管模式 (open-open)
def f36():
    fn = "pages_50_100_4770bf989494bcee40ac627c4fca6ef2e1a19fe26c3ad2a8e82156cd041fb8c0"
    b = "\\draw[thick] (0,-0.9) -- (0,0.9);\n"
    b += "\\draw[thick] (9,-0.9) -- (9,0.9);\n"
    b += "\\draw (0,0) -- (9,0);\n"
    b += "\\node at (0,-1.3) {open};\n"
    b += "\\node at (9,-1.3) {open};\n"
    # both ends antinodes -> A cos(kx), cos0=1, cos(k*9)=1 -> k*9=2pi
    k = 2 * math.pi / 9.0
    s = cosc(0, 9, 0.1, 0.8, k, 0)
    b += "\\draw[thick,blue] plot coordinates {" + s + "};\n"
    b += "\\node at (4.5,1.4) {pipe (both ends open)};\n"
    return (fn, 9.5, 4.0, ("arrows.meta",), b)


# 37. 管模式 (closed-open, next harmonic)
def f37():
    fn = "pages_50_100_38a798a79c62bc205ec551682cbf37063e78cc3f61f344604e6b9b7bdb1e2f12"
    b = "\\draw[thick] (0,-0.9) -- (0,0.9);\n"
    b += "\\draw (0,0) -- (9,0);\n"
    b += "\\draw[thick] (9,-0.9) -- (9,0.9);\n"
    b += "\\node at (0,-1.3) {closed};\n"
    b += "\\node at (9,-1.3) {open};\n"
    k = 3 * math.pi / (2 * 9.0)   # 3/4 wavelength fits
    s = sine(0, 9, 0.1, 0.8, k, 0)
    b += "\\draw[thick,blue] plot coordinates {" + s + "};\n"
    b += "\\node at (4.5,1.4) {pipe mode};\n"
    return (fn, 9.5, 4.0, ("arrows.meta",), b)


# 38. 乐器波形 (no caption, timbre waveform)
def f38():
    fn = "pages_50_100_cfedac99d58d26052be3b01cd631d2632f52698b4410c95ed914310af52b2de6"
    b = axes(0, 7, -1.6, 1.6, "$t$", "$y$")
    pts = []
    x = 0.0
    while x <= 7 + 1e-9:
        y = (1.0 * math.sin(2 * math.pi / 3.0 * x)
             + 0.5 * math.sin(2 * 2 * math.pi / 3.0 * x + 0.4)
             + 0.33 * math.sin(3 * 2 * math.pi / 3.0 * x))
        pts.append("({:.2f},{:.3f})".format(x, y))
        x = round(x + 0.1, 4)
    b += "\\draw[thick,blue] plot coordinates {" + " ".join(pts) + "};\n"
    b += "\\node at (3.5,1.8) {waveform};\n"
    return (fn, 7.5, 4.5, ("arrows.meta",), b)


# 39. 图10-27 频谱 (spectrum bars)
def f39():
    fn = "pages_50_100_b0eca49b86813499e58b8b202943542aab115427eee891cda1b474246c279476"
    b = "\\draw[->] (-0.3,0) -- (9.3,0) node[right] {$f$};\n"
    b += "\\draw[->] (0,-0.3) -- (0,3.3) node[above] {$A$};\n"
    harms = [(1.0, 2.6), (2.0, 1.6), (3.0, 1.1), (4.0, 0.8), (5.0, 0.6)]
    for i, (f, h) in enumerate(harms):
        x = 1.0 + (f - 1.0) * 1.4
        b += "\\draw[fill=blue!30,draw=blue] ({:.2f},0) rectangle ({:.2f},{:.2f});\n".format(x - 0.18, x + 0.18, h)
        b += "\\node[below] at (%.2f,-0.2) {%df};\n" % (x, int(f))
    b += "\\node at (4.5,3.6) {spectrum};\n"
    return (fn, 9.5, 5.0, ("arrows.meta",), b)


# 40. 图10-28 拍 (beat)
def f40():
    fn = "pages_50_100_a3887f39fb569701a82532b5e412fc4d48bffc232f438f314a008069e77fc7ff"
    b = axes(0, 9, -1.6, 1.6, "$t$", "$y$")
    carrier = sine(0, 9, 0.05, 1.0, 2 * math.pi / 0.7)
    envp = []
    envn = []
    prod = []
    x = 0.0
    while x <= 9 + 1e-9:
        env = 0.95 * math.cos(2 * math.pi / 4.0 * x)
        car = 1.0 * math.sin(2 * math.pi / 0.7 * x)
        envp.append("({:.2f},{:.3f})".format(x, env))
        envn.append("({:.2f},{:.3f})".format(x, -env))
        prod.append("({:.2f},{:.3f})".format(x, env * car))
        x = round(x + 0.05, 4)
    b += "\\draw[thick,blue] plot coordinates {" + " ".join(prod) + "};\n"
    b += "\\draw[dashed,red] plot coordinates {" + " ".join(envp) + "};\n"
    b += "\\draw[dashed,red] plot coordinates {" + " ".join(envn) + "};\n"
    b += "\\node at (4.5,1.8) {beat};\n"
    return (fn, 9.5, 4.8, ("arrows.meta",), b)


# 41. 图10-29 观察者运动 (observer moving)
def f41():
    fn = "pages_50_100_b25e9a8e7ab242e09c4898a4e8ec64183eeb971bab71012fa221a28c5af2ae59"
    b = "\\draw[->,gray] (-0.3,0) -- (9.3,0) node[right] {$x$};\n"
    # source fixed at left
    b += "\\fill[blue] (1.5,0) circle (3pt) node[below] {source};\n"
    for r in [0.8, 1.6, 2.4, 3.2]:
        b += "\\draw[blue,thin] (1.5,0) circle ({:.1f});\n".format(r)
    # observer moving right (toward source from right? toward source means moving left)
    ox, oy = 7.0, 0.0
    b += "\\fill[red] ({:.1f},{:.1f}) circle (3pt) node[above] {{observer}};\n".format(ox, oy)
    b += "\\draw[->,red,thick] ({:.1f},{:.1f}) -- ({:.1f},{:.1f}) node[above] {{$v_o$}};\n".format(ox, oy, ox - 1.0, oy)
    return (fn, 9.5, 4.5, ("arrows.meta",), b)


# 42. 图10-30 波源运动 (source moving)
def f42():
    fn = "pages_50_100_8333b0283ab5b50871bf82fce5511ca5c525ff8fa50c0f18f2654cf26ac20fbc"
    b = "\\draw[->,gray] (-0.3,0) -- (9.3,0) node[right] {$x$};\n"
    for i in range(7):
        xi = i * 0.9
        r = (6 - i) * 0.6
        b += "\\draw[blue,thin] ({:.1f},0) circle ({:.1f});\n".format(xi, r)
    sx = 6 * 0.9
    b += "\\fill[red] ({:.1f},0) circle (3pt) node[above] {{source}};\n".format(sx)
    b += "\\draw[->,red,thick] ({:.1f},0) -- ({:.1f},0) node[above] {{motion}};\n".format(sx - 0.9, sx + 0.5)
    return (fn, 9.5, 5.0, ("arrows.meta",), b)


# 43. 图10-31 波源前方波长变短
def f43():
    fn = "pages_50_100_7cb6c18212dfe19f01ecef53c837fa48832c876ded90aafb103d8222e47ac0ea"
    b = "\\draw[->,gray] (-0.3,0) -- (9.3,0) node[right] {$x$};\n"
    for i in range(7):
        xi = i * 0.9
        r = (6 - i) * 0.6
        b += "\\draw[blue,thin] ({:.1f},0) circle ({:.1f});\n".format(xi, r)
    sx = 6 * 0.9
    b += "\\fill[red] ({:.1f},0) circle (3pt) node[above] {{source}};\n".format(sx)
    # mark front wavelengths (ahead = right): distances between successive circles on +x
    b += "\\draw[<->,thick,red] ({:.1f},-3.4) -- ({:.1f},-3.4) node[midway,below] {{$\\lambda'$}};\n".format(sx, sx + 0.6)
    b += "\\draw[->,red,thick] ({:.1f},0) -- ({:.1f},0) node[above] {{motion}};\n".format(sx - 0.9, sx + 0.5)
    b += "\\node at (4.5,3.8) {ahead: $\\lambda' < \\lambda$};\n"
    return (fn, 9.5, 5.0, ("arrows.meta",), b)


# 44. 图10-33 波源运动 (wavelength relation)
def f44():
    fn = "pages_50_100_0ab4d30eb608a6c266dd3e8ad24211633452640ff7cef8f27c38f8dc243b985a"
    b = "\\draw[->,gray] (-0.3,0) -- (9.3,0) node[right] {$x$};\n"
    for i in range(7):
        xi = i * 0.9
        r = (6 - i) * 0.6
        b += "\\draw[blue,thin] ({:.1f},0) circle ({:.1f});\n".format(xi, r)
    sx = 6 * 0.9
    b += "\\fill[red] ({:.1f},0) circle (3pt) node[above] {{source}};\n".format(sx)
    b += "\\draw[->,red,thick] ({:.1f},0) -- ({:.1f},0) node[above] {{$v_s$}};\n".format(sx - 0.9, sx + 0.5)
    b += "\\node at (4.5,3.8) {$\\lambda' = \\lambda - v_s T$};\n"
    return (fn, 9.5, 5.0, ("arrows.meta",), b)


# 45. 图10-34 冲击波 (Mach cone)
def f45():
    fn = "pages_50_100_715e8b1b6041e8b2e98bd6203f1577ab5c6b672be9ba5e22b17e1f0f9c872a15"
    xs = 4.0
    b = "\\draw[->,gray] (-2.5,0) -- (6.0,0) node[right] {$x$};\n"
    for cx in [-2, -1, 0, 1, 2, 3]:
        r = 0.6 * (xs - cx)
        b += "\\draw[blue,thin] ({:.1f},0) circle ({:.1f});\n".format(cx, r)
    b += "\\fill[red] ({:.1f},0) circle (3pt) node[above] {{source}};\n".format(xs)
    b += "\\draw[->,red,thick] ({:.1f},0) -- ({:.1f},0) node[above] {{motion}};\n".format(xs - 0.8, xs + 0.6)
    # Mach cone lines: y = +/- 0.75 (x - xs), x < xs
    b += "\\draw[thick,red,dashed] ({:.1f},0) -- (-2.0,{:.2f});\n".format(xs, 0.75 * (-2.0 - xs))
    b += "\\draw[thick,red,dashed] ({:.1f},0) -- (-2.0,{:.2f});\n".format(xs, 0.75 * (2.0 + xs))
    b += "\\node at (2.0,3.4) {shock wave (Mach cone)};\n"
    return (fn, 9.5, 6.5, ("arrows.meta",), b)


# 46. 图10-35 艏波 (bow wave)
def f46():
    fn = "pages_50_100_3175f06cec6459e6c14d9ea019e7b1d7d9e105ab41e4afa7ac224b3a1c6c07c6"
    xs = 4.0
    b = "\\draw[->,gray] (-2.5,0) -- (6.0,0) node[right] {$x$};\n"
    for cx in [-2, -1, 0, 1, 2, 3]:
        r = 0.6 * (xs - cx)
        b += "\\draw[blue,thin] ({:.1f},0) circle ({:.1f});\n".format(cx, r)
    b += "\\fill[red] ({:.1f},0) circle (3pt) node[above] {{source}};\n".format(xs)
    # V-shaped wake
    b += "\\draw[thick,red] ({:.1f},0) -- (-2.0,{:.2f});\n".format(xs, 0.75 * (-2.0 - xs))
    b += "\\draw[thick,red] ({:.1f},0) -- (-2.0,{:.2f});\n".format(xs, 0.75 * (2.0 + xs))
    b += "\\node at (2.0,3.4) {bow wave};\n"
    return (fn, 9.5, 6.5, ("arrows.meta",), b)


# 47. 电磁偶极子发射 (no caption)
def f47():
    fn = "pages_50_100_a3d764c8f428fbdfb51b8b0d18936c1e916610273c059f51485692b309e1884a"
    b = "\\draw[thick] (3,-1.5) -- (3,1.5);\n"
    b += "\\fill[red] (3,1.5) circle (3pt) node[above] {$+$};\n"
    b += "\\fill[blue] (3,-1.5) circle (3pt) node[below] {$-$};\n"
    # E-field loops (horizontal ellipses around axis)
    for yy in [0.6, -0.6]:
        b += "\\draw[blue,thin] (3,{:.1f}) ellipse (2.2 and 0.35);\n".format(yy)
    b += "\\draw[->,red,thick] (3,0.4) -- (3,1.2);\n"
    b += "\\node at (3,3.0) {oscillating dipole};\n"
    return (fn, 7.0, 5.0, ("arrows.meta",), b)


# 48. 图10-37 发射无线电短波的电路
def f48():
    fn = "pages_50_100_944fccff515507f0b484906a5207cfc30d5b152ec35fe03d8ce8614cf99fb62a"
    b = "\\draw[thick] (1,3) -- (1,1) -- (2,1);\n"
    # battery
    b += "\\draw[thick] (1,3) -- (1,3.6);\n"
    b += "\\draw[thick] (0.7,3.0) -- (1.3,3.0);\n"
    b += "\\draw[thick] (0.85,3.3) -- (1.15,3.3);\n"
    b += "\\draw[thick] (0.85,3.6) -- (1.15,3.6);\n"
    # inductor (coil) using sin/cos bumps
    b += "\\draw[thick] (2,1) sin (2.5,1.4) cos (3,1) sin (3.5,0.6) cos (4,1);\n"
    b += "\\node at (3,0.4) {L};\n"
    # capacitor (two plates)
    b += "\\draw[thick] (4,0.7) -- (4,1.3);\n"
    b += "\\draw[thick] (4.4,0.7) -- (4.4,1.3);\n"
    b += "\\node at (4.2,0.2) {C};\n"
    # wire to antenna
    b += "\\draw[thick] (4.4,1) -- (5.5,1) -- (5.5,3);\n"
    b += "\\draw[thick] (5.5,3) -- (5.5,4.5);\n"
    # radiating waves from antenna
    for r in [0.4, 0.8, 1.2]:
        b += "\\draw[blue,thin] (5.5,3.75) circle ({:.1f});\n".format(r)
    b += "\\node at (3,4.6) {radio transmitter};\n"
    return (fn, 8.0, 6.0, ("arrows.meta",), b)


# 49. (e) E-field loops (sub-panel)
def f49():
    fn = "pages_50_100_44455d732b4db8f3518aac20411f49c9dafd67c33762fc3ec44a6102f7725452"
    b = "\\draw[thick] (3,-1.5) -- (3,1.5);\n"
    b += "\\fill[red] (3,1.5) circle (3pt) node[above] {$+$};\n"
    b += "\\fill[blue] (3,-1.5) circle (3pt) node[below] {$-$};\n"
    for yy in [0.6, -0.6]:
        b += "\\draw[blue,thin] (3,%.1f) ellipse (2.0 and 0.3);\n" % yy
    b += "\\node at (3,2.8) {(e) E-field};\n"
    return (fn, 6.5, 5.5, ("arrows.meta",), b)


# 50. 图10-39 振荡电偶极子周围的电磁场
def f50():
    fn = "pages_50_100_ada067d8faeaadf87f7694613d3d3fdd5ee8be3877a963990f940b16e3ad8dcb"
    b = "\\draw[thick] (3.5,-2.0) -- (3.5,2.0);\n"
    b += "\\fill[red] (3.5,2.0) circle (3pt) node[above] {$+$};\n"
    b += "\\fill[blue] (3.5,-2.0) circle (3pt) node[below] {$-$};\n"
    # E-field loops (around axis)
    for yy in [1.2, 0.6, -0.6, -1.2]:
        b += "\\draw[blue,thin] (3.5,%.1f) ellipse (2.2 and 0.28);\n" % yy
    # H-field loops (azimuthal, around axis)
    for xx in [1.5, 2.2, 2.9, 4.1, 4.8, 5.5]:
        b += "\\draw[red,thin] (%.1f,0) ellipse (0.18 and 1.2);\n" % xx
    b += "\\node[blue] at (3.5,2.8) {E};\n"
    b += "\\node[red] at (1.5,1.8) {H};\n"
    return (fn, 7.5, 6.0, ("arrows.meta",), b)


# 51. 图10-40 远离振荡电偶极子 (far-field spherical wave)
def f51():
    fn = "pages_50_100_5919853f8a5f77f273cf816fa1587904bfc4b353dfd1133dc3d8ee982fe76217"
    b = "\\coordinate (O) at (1.0,3.0);\n"
    for r in [0.9, 1.8, 2.7]:
        b += "\\draw[blue,thin] (O) circle (%.1f);\n" % r
    # E (vertical) and H (horizontal) on a wavefront point
    px, py = 3.7, 3.0
    b += "\\draw[->,red,thick] (%.1f,%.1f) -- (%.1f,%.1f) node[above] {E};\n" % (px, py, px, py + 1.0)
    b += "\\draw[->,blue,thick] (%.1f,%.1f) -- (%.1f,%.1f) node[right] {H};\n" % (px, py, px + 1.0, py)
    b += "\\draw[->,thick] (1.0,3.0) -- (%.1f,%.1f) node[midway,above] {propagation};\n" % (px, py)
    return (fn, 7.5, 6.0, ("arrows.meta",), b)


# 52. 处的 E 和 H 的方向
def f52():
    fn = "pages_50_100_a6f1bcbc04b04358594f4a44b06fcd4e2ab35c861c1a1682f6763cbb06d3b984"
    b = "\\draw[->,red,thick] (0,0) -- (0,1.6) node[above] {E};\n"
    b += "\\draw[->,blue,thick] (0,0) -- (1.6,0) node[right] {H};\n"
    b += "\\draw (0,0) circle (0.35);\n"
    b += "\\fill (0,0) circle (1.5pt);\n"
    b += "\\node[below] at (0,-0.6) {S (propagation)};\n"
    b += "\\node at (1.0,1.0) {E $\\perp$ H $\\perp$ S};\n"
    return (fn, 6.0, 5.0, ("arrows.meta",), b)


# 53. 图10-42 E、H 和 S 右手螺旋
def f53():
    fn = "pages_50_100_6b4120080fbd4f9f80366fd17d9c454ca69add5c148c4a835a7cc74debad90d2"
    b = "\\draw[->,red,thick] (3,3) -- (3,4.8) node[above] {E};\n"
    b += "\\draw[->,blue,thick] (3,3) -- (4.8,3) node[right] {H};\n"
    b += "\\draw (3,3) circle (0.3);\n"
    b += "\\fill (3,3) circle (1.5pt);\n"
    b += "\\node[below] at (3,2.5) {S};\n"
    # right-hand sketch
    b += "\\draw[->,thick] (0,1) -- (0,2.5) node[above] {E};\n"
    b += "\\draw[->,thick] (0,1) -- (1.5,1) node[right] {H};\n"
    b += "\\draw (0,1) circle (0.25);\\fill (0,1) circle (1.2pt);\n"
    b += "\\node at (0.7,0.4) {right-hand rule};\n"
    return (fn, 7.0, 6.0, ("arrows.meta",), b)


# 54. 平面电磁波 (E and B traveling)
def f54():
    fn = "pages_50_100_4eb4a00591c7a79fee7b4b6a7bad6ef9661a8c7bfc7b608fbc6927fa386f4a14"
    b = axes(0, 8, -1.8, 1.8, "$x$", "")
    sE = sine(0, 8, 0.1, 0.9, 2 * math.pi / 3.0, 0)
    sB = sine(0, 8, 0.1, 0.9, 2 * math.pi / 3.0, 0)
    b += "\\draw[thick,red] plot coordinates {" + sE + "};\n"
    b += "\\draw[thick,blue] plot coordinates {" + sB + "};\n"
    b += "\\node[red,right] at (8,0.9) {E};\n"
    b += "\\node[blue,right] at (8,-0.9) {B};\n"
    b += "\\draw[->,thick] (4,2.1) -- (5,2.1) node[above] {propagation};\n"
    b += "\\node at (4,2.4) {plane EM wave};\n"
    return (fn, 8.5, 5.5, ("arrows.meta",), b)


# 55. E-H in a plane
def f55():
    fn = "pages_50_100_43bff1ca74d5340b0fcc2bfe4ef77eb61b2f87b1c8f0332790bd6978f922d09b"
    b = "\\draw[->,gray] (-0.3,0) -- (7.3,0) node[right] {$x$};\n"
    b += "\\draw[->,red,thick] (0,0) -- (0,1.2) node[above] {E};\n"
    b += "\\draw[->,blue,thick] (0,0) -- (1.2,0) node[right] {H};\n"
    b += "\\draw (0,0) circle (0.3);\\fill (0,0) circle (1.5pt);\\node[below] at (0,-0.5) {u};\n"
    b += "\\node at (3.5,-1.6) {E, H, u mutually perpendicular};\n"
    return (fn, 7.5, 5.0, ("arrows.meta",), b)


# 56. 圆偏振 (rotating E vector)
def f56():
    fn = "pages_50_100_8fc07309e2102babcc2f03ab538259372e4ca515e951ae3303d53b92d09713f7"
    cx, cy, R = 3.0, 3.0, 1.6
    b = "\\draw[thick] (%.1f,%.1f) circle (%.1f);\n" % (cx, cy, R)
    for deg in range(0, 360, 30):
        a = math.radians(deg)
        ex = cx + R * math.cos(a)
        ey = cy + R * math.sin(a)
        b += "\\draw[->,red,thin] (%.1f,%.1f) -- (%.1f,%.1f);\n" % (cx, cy, ex, ey)
    b += "\\draw[->,red,thick] (%.1f,%.1f) -- (%.1f,%.1f) node[above] {E};\n" % (cx, cy, cx, cy + R)
    b += "\\node at (%.1f,%.1f) {circular polarization};\n" % (cx, cy - R - 0.6)
    return (fn, 7.0, 6.0, ("arrows.meta",), b)


# 57. 线偏振 EM wave panel
def f57():
    fn = "pages_50_100_9660f0c3d5c0e493f5a2c159215bdd94862abec5466f726d59128bd420267db6"
    b = axes(0, 8, -1.6, 1.6, "$x$", "E")
    sE = sine(0, 8, 0.1, 1.0, 2 * math.pi / 3.0, 0)
    b += "\\draw[thick,red] plot coordinates {" + sE + "};\n"
    b += "\\draw[->,thick] (4,2.0) -- (5,2.0) node[above] {propagation};\n"
    b += "\\node at (4,2.4) {linearly polarized};\n"
    return (fn, 8.5, 5.0, ("arrows.meta",), b)


# 58. 图10-43 电磁波谱
def f58():
    fn = "pages_50_100_18155cd3af40f0dbeb809891b31c8d6ea21fec07d0ab30a24c26e6a36ec7cd7"
    bands = [("radio", 0.0, 1.4), ("micro", 1.4, 2.2), ("IR", 2.2, 3.3),
             ("vis", 3.3, 4.0), ("UV", 4.0, 5.2), ("X", 5.2, 7.0), ("$\\gamma$", 7.0, 8.6)]
    b = "\\draw[->] (-0.3,0) -- (9.3,0) node[right] {$\\log f$};\n"
    for name, x0, x1 in bands:
        b += "\\draw[fill=blue!15,draw=blue] (%.1f,-0.4) rectangle (%.1f,0.4);\n" % (x0, x1)
        b += "\\node at (%.1f,0) {%s};\n" % ((x0 + x1) / 2.0, name)
    b += "\\node[below] at (0,-0.9) {$10^3$};\n"
    b += "\\node[below] at (3.0,-0.9) {$10^{10}$};\n"
    b += "\\node[below] at (6.0,-0.9) {$10^{17}$};\n"
    b += "\\node[below] at (8.6,-0.9) {$10^{21}$ Hz};\n"
    b += "\\node at (4.5,1.0) {electromagnetic spectrum};\n"
    return (fn, 9.5, 5.0, ("arrows.meta",), b)


# 59. 图10-44 听觉范围
def f59():
    fn = "pages_50_100_ac0af3340f49ddc8a69cacc72cb31ba7669e6a01a3fd539fc3150af5e75fc819"
    b = "\\draw[->] (-0.3,0) -- (9.3,0) node[right] {$\\log f$};\n"
    # 20 Hz ~ x=0.6, 20 kHz ~ x=6.6 (log scale 10^1..10^5)
    b += "\\draw[fill=green!20,draw=green!60!black] (0.6,-0.5) rectangle (6.6,0.5);\n"
    b += "\\node at (3.6,0) {audible};\n"
    b += "\\node[below] at (0.6,-0.9) {$20$ Hz};\n"
    b += "\\node[below] at (6.6,-0.9) {$20$ kHz};\n"
    b += "\\node[below] at (-0.1,-0.9) {infrasonic};\n"
    b += "\\node[below] at (8.6,-0.9) {ultrasonic};\n"
    b += "\\node at (4.5,1.2) {range of hearing};\n"
    return (fn, 9.5, 5.0, ("arrows.meta",), b)


# 60. 图10-45 超声波探伤脉冲
def f60():
    fn = "pages_50_100_36dcc25109b3c402a248b93203daab5d3e74a1daeba8c8cf66c46154dcdd8a18"
    b = axes(0, 8, -1.4, 1.6, "$t$", "amplitude")
    for x0, lab in [(1.0, "T"), (3.6, "F"), (6.2, "B")]:
        b += "\\draw[thick,blue] (%.1f,0) -- (%.1f,1.3) -- (%.1f,0);\n" % (x0, x0 + 0.12, x0 + 0.24)
        b += "\\node[below] at (%.1f,-0.3) {%s};\n" % (x0 + 0.12, lab)
    b += "\\node at (4,1.6) {T: transmit  B: back  F: flaw};\n"
    return (fn, 8.5, 5.0, ("arrows.meta",), b)


BUILDERS = {1: f1, 2: f2, 3: f3, 4: f4, 5: f5, 6: f6, 7: f7, 8: f8, 9: f9, 10: f10,
            11: f11, 12: f12, 13: f13, 14: f14, 15: f15, 16: f16, 17: f17, 18: f18,
            19: f19, 20: f20, 21: f21, 22: f22, 23: f23, 24: f24, 25: f25, 26: f26,
            27: f27, 28: f28, 29: f29, 30: f30, 31: f31, 32: f32, 33: f33, 34: f34,
            35: f35, 36: f36, 37: f37, 38: f38, 39: f39, 40: f40, 41: f41, 42: f42,
            43: f43, 44: f44, 45: f45, 46: f46, 47: f47, 48: f48, 49: f49, 50: f50,
            51: f51, 52: f52, 53: f53, 54: f54, 55: f55, 56: f56, 57: f57, 58: f58,
            59: f59, 60: f60}

STEMS_FILE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "stems_ch10.txt")


def load_stems():
    with open(STEMS_FILE) as f:
        return [ln.strip() for ln in f if ln.strip()]


if __name__ == "__main__":
    os.makedirs(FIG_SRC, exist_ok=True)
    stems = load_stems()
    for i in sorted(BUILDERS):
        res = BUILDERS[i]()
        fn = stems[i - 1]  # exact original hash
        _, pw, ph, libs, body = res
        path = os.path.join(FIG_SRC, fn + ".tex")
        with open(path, "w") as f:
            f.write(tex(pw, ph, body, libs))
    print("Generated %d figure sources." % len(BUILDERS))
    for i in sorted(BUILDERS):
        print("  " + stems[i - 1])
