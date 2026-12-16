#!/usr/bin/env python3
"""Generate TikZ source for vol2 chapter 15 quantum-physics figures batch 1 (1-17)."""
import os, math

SRC_DIR = "/Users/xm/Desktop/大学物理课本ocr工程/vol2/figures_src"
os.makedirs(SRC_DIR, exist_ok=True)

C2 = 1.4388e7  # nm*K  (hc/k_B)

def planck_lam(lam, T):
    if lam <= 0: return 0
    return (lam**-5) / (math.exp(C2/(lam*T)) - 1)

def rj_lam(lam, T):
    if lam <= 0: return 0
    return T * (lam**-4)

C_NU = 4.799e-11  # h/k_B in Hz^{-1} K^{-1}
def planck_nu(nu, T):
    if nu <= 0: return 0
    return (nu**3) / (math.exp(C_NU*nu/T) - 1)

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

# ---------- 1. pages_300_350_047d95e0... ----------
write("pages_300_350_047d95e04ec8154482442cd0c7a4587d060267fe4512d0c8690bc29ee5644e1d", r"""
  % blackbody cavity with a small hole
  \draw[thick] (0,0) rectangle (5,3.5);
  \draw[dashed,gray] (0.6,0.6) rectangle (4.4,2.9);
  \draw[fill=black] (2.5,3.5) ellipse (0.35 and 0.08);
  \draw[->,red] (2.5,3.55) -- (2.5,4.4);
  \draw[->,red] (2.55,3.55) -- (3.2,4.25);
  \draw[->,red] (2.45,3.55) -- (1.8,4.25);
  \node at (2.5,1.75) {$T$};
  \node[right] at (5.1,3.5) {\small cavity};
""", width="7cm", height="6cm")

# ---------- 2. M_lambda vs lambda (subfig a) ----------
lam = [50 + i*(2000-50)/120 for i in range(121)]
T1, T2 = 6000, 3000
mx = max(planck_lam(x, T1) for x in lam)
def norm_lam(x,T):
    return planck_lam(x,T)/mx
pts6000 = " ".join(f"({x/1000:.3f},{norm_lam(x,T1):.3f})" for x in lam)
pts3000 = " ".join(f"({x/1000:.3f},{norm_lam(x,T2):.3f})" for x in lam)
write("pages_300_350_a6db26b98c219186dfc165e0e13e3b8adf196dd2421820ee20c3474194debfb2", rf"""
  \draw[->] (-0.1,0) -- (2.3,0) node[right] {{$\lambda/\mathrm{{nm}}\times 10^{{3}}$}};
  \draw[->] (0,-0.1) -- (0,1.35) node[above] {{$M_\lambda(T)$}};
  \foreach \x in {{0.5,1.0,1.5,2.0}} \draw (\x,0.03) -- (\x,-0.03) node[below] {{\small \x}};
  \foreach \y in {{0.5,1.0}} \draw (0.03,\y) -- (-0.03,\y) node[left] {{\small \y}};
  \fill[blue!10] (0.38,0) rectangle (0.76,1.05);
  \draw (0.57,1.08) -- (0.9,1.08) node[right] {{\small visible}};
  \draw[thick,gray,smooth] plot coordinates {{{pts6000}}};
  \draw[thick,gray!60!black,smooth] plot coordinates {{{pts3000}}};
  \node at (1.4,0.92) {{$6000\,\mathrm{{K}}$}};
  \node at (1.15,0.10) {{$3000\,\mathrm{{K}}$}};
""", width="8cm", height="5.5cm")

# ---------- 3. M_nu vs nu (subfig b) ----------
nu = [1e13 + i*(12e14-1e13)/120 for i in range(121)]
mx2 = max(planck_nu(x,T1) for x in nu)
def norm_nu(x,T): return planck_nu(x,T)/mx2
ptsnu6000 = " ".join(f"({x/1e15:.3f},{norm_nu(x,T1):.3f})" for x in nu)
ptsnu3000 = " ".join(f"({x/1e15:.3f},{norm_nu(x,T2):.3f})" for x in nu)
write("pages_300_350_0cdedc26696c656e1a093418ced79e69aefcab0e477a2703571bcd1240e5d383", rf"""
  \draw[->] (-0.05,0) -- (1.25,0) node[right] {{$\nu/10^{{15}}\mathrm{{Hz}}$}};
  \draw[->] (0,-0.05) -- (0,1.35) node[above] {{$M_\nu(T)$}};
  \foreach \x in {{0.25,0.5,0.75,1.0}} \draw (\x,0.03) -- (\x,-0.03) node[below] {{\small \x}};
  \foreach \y in {{0.5,1.0}} \draw (0.03,\y) -- (-0.03,\y) node[left] {{\small \y}};
  \fill[blue!10] (0.43,0) rectangle (0.75,1.05);
  \draw (0.59,1.08) -- (0.85,1.08) node[right] {{\small visible}};
  \draw[thick,gray,smooth] plot coordinates {{{ptsnu6000}}};
  \draw[thick,gray!60!black,smooth] plot coordinates {{{ptsnu3000}}};
  \node at (0.95,0.92) {{$6000\,\mathrm{{K}}$}};
  \node at (0.6,0.10) {{$3000\,\mathrm{{K}}$}};
""", width="7.5cm", height="5.5cm")

# ---------- 4. Planck vs Rayleigh-Jeans ----------
lam4 = [80 + i*(1500-80)/150 for i in range(151)]
T = 5500
planck = [planck_lam(x,T) for x in lam4]
rj = [rj_lam(x,T) for x in lam4]
mp = max(planck)
pts_p = " ".join(f"({x/1000:.3f},{y/mp:.3f})" for x,y in zip(lam4,planck))
pts_rj = " ".join(f"({x/1000:.3f},{min(y/mp,2.5):.3f})" for x,y in zip(lam4,rj))
write("pages_300_350_5871c4d257f4f1ab8b5d9a1992461821c4499ac80f429cd8285da7fa60bd175a", rf"""
  \draw[->] (-0.1,0) -- (1.8,0) node[right] {{$\lambda/\mathrm{{nm}}\times 10^{{3}}$}};
  \draw[->] (0,-0.1) -- (0,1.6) node[above] {{$M_\lambda(T)$}};
  \foreach \x in {{0.5,1.0,1.5}} \draw (\x,0.03) -- (\x,-0.03) node[below] {{\small \x}};
  \draw[thick,blue,smooth] plot coordinates {{{pts_p}}};
  \draw[thick,red,dashed,smooth] plot coordinates {{{pts_rj}}};
  \node[blue] at (1.2,1.35) {{Planck}};
  \node[red] at (0.5,1.45) {{Rayleigh--Jeans}};
""", width="7.5cm", height="5cm")

# ---------- 5. Planck oscillator discrete energy levels ----------
write("pages_300_350_a0eee0fd02a11fc0cc1a1627e2c789b6c93d88454355f0929422f2668d9c78de", r"""
  \draw[thick,decorate,decoration={coil,aspect=0.6,segment length=4pt,amplitude=4pt}] (0,0) -- (0,1.6);
  \draw[thick,fill=gray!40] (-0.4,1.6) rectangle (0.4,2.1);
  \draw[->] (2.5,-0.3) -- (2.5,4.5) node[above] {$E$};
  \foreach \n in {0,...,5} {
    \draw[thick] (2.0,\n*0.65) -- (3.5,\n*0.65);
    \node[left] at (1.95,\n*0.65) {$\n h\nu$};
  }
  \node[below] at (2.75,-0.3) {$E=0$};
  \draw[<->] (3.7,0) -- (3.7,0.65) node[midway,right] {$h\nu$};
""", extra_libs="decorations.pathmorphing")

# ---------- 6. Planck theory vs experimental dots ----------
T6 = 5000
lam6 = [100 + i*(2000-100)/140 for i in range(141)]
planck6 = [planck_lam(x,T6) for x in lam6]
mp6 = max(planck6)
pts6 = " ".join(f"({x/1000:.3f},{y/mp6:.3f})" for x,y in zip(lam6,planck6))
import random
random.seed(0)
dots = []
for x in [150,250,350,450,550,650,750,950,1150,1350,1650,1900]:
    y0 = planck_lam(x,T6)/mp6
    y = max(0.02, min(0.98, y0 + random.uniform(-0.03,0.03)))
    dots.append(f"\\fill[red] ({x/1000:.3f},{y:.3f}) circle (1.5pt);")
write("pages_300_350_f3931954e04b9717757d1213d92725a088a6af6cebe332157013d542c9a8fc77", rf"""
  \draw[->] (-0.1,0) -- (2.3,0) node[right] {{$\lambda/\mathrm{{nm}}\times 10^{{3}}$}};
  \draw[->] (0,-0.1) -- (0,1.35) node[above] {{$M_\lambda(T)$}};
  \foreach \x in {{0.5,1.0,1.5,2.0}} \draw (\x,0.03) -- (\x,-0.03) node[below] {{\small \x}};
  \draw[thick,blue,smooth] plot coordinates {{{pts6}}};
  {''.join(dots)}
  \node[blue] at (1.6,1.15) {{Planck}};
  \node[red] at (1.6,0.95) {{\small experiment}};
""", width="8cm", height="5.5cm")

# ---------- 7. Photoelectric apparatus ----------
write("pages_300_350_5ed7ae36766d2220ee887b4523bb4fa80a1c882db1022a5392c764d720430c03", r"""
  \draw[thick] (0,1) rectangle (5,3);
  \node at (2.5,2) {$\bigcirc$};
  \draw[thick] (1.5,1.8) -- (1.5,2.6) node[above] {\small cathode $K$};
  \draw[thick] (3.5,1.8) -- (3.5,2.6) node[above] {\small anode $A$};
  \draw[->,red,very thick] (-1.2,2.5) -- (1.2,2.5);
  \node[above] at (0,2.5) {\small light};
  \draw[thick] (0,1.5) -- (0,2.5);
  \draw[thick] (3.5,1.8) -- (5.5,1.8) -- (5.5,0.5) -- (4.2,0.5);
  \draw[thick] (1.5,1.8) -- (-0.5,1.8) -- (-0.5,0.5) -- (0.8,0.5);
  \draw[thick] (2.0,0.3) rectangle (3.0,0.7) node[midway] {\small A};
  \draw[thick] (3.3,0.3) rectangle (4.3,0.7) node[midway] {\small V};
  \draw[thick] (2.5,0.5) -- (2.5,0.0) -- (5.5,0.0) -- (5.5,0.5);
  \draw[thick] (4.7,-0.2) circle (0.2);
  \draw (4.7,-0.2) -- (4.55,-0.35);
""")

# ---------- 8. Stopping potential U0 vs frequency ----------
write("pages_300_350_100237636540a8a7631f000dacc46095fb24bb414f5d88c6d77ee48309f52a77", r"""
  \draw[->] (0,-1.2) -- (0,2) node[above] {$U_0$};
  \draw[->] (-0.2,0) -- (5.5,0) node[right] {$\nu$};
  \draw[thick,blue] (1.5,-1) -- (5,1.6);
  \draw[dashed] (1.5,-1) -- (1.5,-1.3);
  \node[below] at (1.5,-1.3) {$\nu_0$};
  \draw[dashed] (1.5,0) -- (0,0);
  \node[left] at (-0.1,-1) {$-\phi/e$};
""")

# ---------- 9. Millikan sodium data ----------
write("pages_300_350_01a51cc7dc0a67db51ab7ca28074fabd743895b19c4e7a0456bb5c6b04d7c2e9", r"""
  \draw[->] (0,-1.2) -- (0,2) node[above] {$U_0/\mathrm{V}$};
  \draw[->] (-0.2,0) -- (5.5,0) node[right] {$\nu/10^{14}\,\mathrm{Hz}$};
  \draw[thick,blue] (1.4,-1) -- (5,1.6);
  \foreach \x/\y in {2.0/-0.7,2.6/-0.35,3.2/0.05,3.8/0.45,4.4/0.85,5.0/1.25} {
    \fill[red] (\x,\y) circle (1.5pt);
  }
  \draw[dashed] (1.4,-1) -- (1.4,-1.3);
  \node[below] at (1.4,-1.3) {$\nu_0$};
  \node[blue] at (4.5,1.7) {\small Na};
""")

# ---------- 10. Photoelectric relay ----------
write("pages_300_350_e3bb7467249487fc22d522d3eb391fc65fcd7c988aca6df4da8cc7f892e83658", r"""
  \draw[->,red,very thick] (-1.5,2) -- (-0.2,2);
  \node[above] at (-0.9,2) {\small light};
  \draw[thick] (0,1.2) rectangle (1.2,2.8);
  \draw[thick] (0.3,1.5) -- (0.3,2.5);
  \draw[thick] (0.9,1.5) -- (0.9,2.5);
  \node at (0.6,1.0) {\small photocell};
  \draw[thick] (1.2,2.2) -- (2.5,2.2) -- (2.5,1.5);
  \draw[thick,decorate,decoration={coil,aspect=0.5,segment length=3pt,amplitude=3pt}] (2.5,1.5) -- (2.5,0.5);
  \draw[thick] (2.5,0.5) -- (2.5,0) -- (0.5,0) -- (0.5,1.2);
  \draw[thick] (3.5,1.8) -- (3.5,1.4);
  \draw[thick] (3.2,1.4) -- (3.8,1.4);
  \draw[thick] (3.5,1.4) -- (3.2,0.9);
  \draw[thick] (3.2,0.9) -- (3.2,0.6);
  \draw[thick] (3.8,0.9) -- (3.8,0.6);
  \node at (2.5,1.0) {\small relay};
""", extra_libs="decorations.pathmorphing")

# ---------- 11. Photomultiplier ----------
write("pages_300_350_728735abf0ee692700de24837a42f9c2ba7e2672a8ee2beae976a85775c4335c", r"""
  \draw[thick] (0,0) rectangle (6,3.2);
  \draw[thick] (0.4,0.4) -- (0.4,2.8);
  \node[left] at (0.3,2.8) {\small K};
  \foreach \i/\y in {1/2.5,2/2.0,3/1.5,4/1.0,5/0.6,6/1.2,7/1.8} {
    \draw[thick] (\i*0.75+0.3,\y) -- (\i*0.75+0.8,\y+0.3);
    \node[below] at (\i*0.75+0.55,\y-0.05) {\tiny D\i};
  }
  \draw[->,blue] (0.6,2.0) -- (1.1,2.3);
  \draw[->,blue] (1.1,2.3) -- (1.8,1.8);
  \draw[->,blue] (1.8,1.8) -- (2.55,1.5);
  \draw[->,blue] (2.55,1.5) -- (3.3,1.1);
  \draw[->,blue] (3.3,1.1) -- (4.05,1.0);
  \draw[->,blue] (4.05,1.0) -- (4.8,1.4);
  \draw[->,blue] (4.8,1.4) -- (5.55,1.9);
  \draw[->,red,very thick] (-1.2,2.6) -- (0.2,2.6);
  \draw[thick] (5.8,0.4) -- (5.8,2.8);
  \node[right] at (5.9,2.8) {\small A};
""")

# ---------- 12. Compton scattering apparatus ----------
write("pages_300_350_9c54b51889aac959c37259d2c2b23bbb1f5f05ed7fc67a6fb43b562f518948e5", r"""
  \draw[thick] (0,0) rectangle (1,1);
  \node at (0.5,0.5) {\small X};
  \draw[->,very thick] (1,0.5) -- (2.5,0.5);
  \node[above] at (1.7,0.5) {$\lambda_0$};
  \draw[thick,fill=gray!30] (2.5,-0.2) rectangle (3.2,1.2);
  \node at (2.85,-0.5) {\small scatterer};
  \draw[->,very thick] (3.2,0.5) -- (5.0,1.8);
  \node[above] at (4.3,1.3) {$\lambda$};
  \draw[thick] (5.0,1.8) -- (5.6,2.3);
  \draw[thick,fill=black] (5.55,2.25) rectangle (6.0,2.65);
  \node at (5.8,2.9) {\small detector};
  \draw (3.2,0.5) ++(0:0.8) arc (0:38:0.8);
  \node at (3.9,0.85) {$\theta$};
""")

# ---------- 13. Compton results Δλ vs θ ----------
write("pages_300_350_d4840adb2d45b05a7da7cd4f18886b0e6276a5a3729756e9f079b9bad6774458", r"""
  \draw[->] (-0.2,0) -- (5,0) node[right] {$\theta$};
  \draw[->] (0,-0.2) -- (0,3) node[above] {$\Delta\lambda$};
  \foreach \x/\l in {0.785/$45^\circ$,1.57/$90^\circ$,2.356/$135^\circ$,3.14/$180^\circ$} {
    \draw (\x,0.08) -- (\x,-0.08) node[below] {\l};
  }
  \draw[thick,blue,smooth] plot coordinates {
    (0,0) (0.3,0.05) (0.785,0.29) (1.2,0.65) (1.57,1.0)
    (2.0,1.4) (2.356,1.71) (2.7,1.92) (3.14,2.0)
  };
  \foreach \x/\y in {(0.785,0.3),(1.57,1.0),(2.356,1.75),(3.14,2.05)} {
    \fill[red] \x circle (1.5pt);
  }
  \node at (3.5,1.0) {\small $\lambda'$};
  \node at (3.5,0.5) {\small $\lambda_0$};
""")

# ---------- 14. Compton subfig: photon before/after ----------
write("pages_300_350_0881d628fe4364f4628cc1e9c4956ab4d98c7c097fe0bac894cc90bf8f5f34a5", r"""
  \draw[->,red,very thick] (0,0) -- (2,0) node[midway,above] {$h\nu_0$};
  \fill[blue] (2.5,0) circle (4pt);
  \node[below] at (2.5,-0.2) {$e^-$};
  \draw[->,red,very thick] (2.5,0) -- (4.2,1.2) node[midway,above,sloped] {$h\nu$};
  \draw[->,blue,very thick] (2.5,0) -- (4.0,-0.8) node[midway,below,sloped] {$p_e$};
  \draw (2.9,0) arc (0:35:0.4);
  \node at (3.15,0.25) {$\theta$};
""")

# ---------- 15. Compton subfig: momentum triangle ----------
write("pages_300_350_b75173c28f399c2425189b00bdb1f76deed4c65d1acead49f584b266f657ed73", r"""
  \draw[->,red,very thick] (0,0) -- (3,0) node[midway,below] {$p_0$};
  \draw[->,red,very thick] (3,0) -- (4.5,1.5) node[midway,above,sloped] {$p$};
  \draw[->,blue,very thick] (0,0) -- (4.5,1.5) node[midway,below,sloped] {$p_e$};
  \draw (3.3,0) arc (0:45:0.3);
  \node at (3.55,0.22) {$\theta$};
  \draw (0.6,0) arc (0:22:0.6);
  \node at (0.95,0.18) {$\varphi$};
""")

# ---------- 16. Compton subfig: wavelength spectrum before ----------
write("pages_300_350_8a5c1a6b0f713788221002d70400be8f145e8ab56cad097e3e79717e5386b85a", r"""
  \draw[->] (-0.2,0) -- (4.5,0) node[right] {$\lambda$};
  \draw[->] (0,-0.2) -- (0,2) node[above] {$I$};
  \draw[thick,blue,smooth] plot coordinates {(2.5,0) (2.6,0.5) (2.7,1.6) (2.8,0.5) (2.9,0)};
  \node[below] at (2.7,-0.15) {$\lambda_0$};
""")

# ---------- 17. Compton subfig: wavelength spectrum after ----------
write("pages_300_350_f99428ea52ceb6de7460a6b78f0e0cb0d5ac1c4d8432d618f361a9bbfdbe0e0e", r"""
  \draw[->] (-0.2,0) -- (4.5,0) node[right] {$\lambda$};
  \draw[->] (0,-0.2) -- (0,2) node[above] {$I$};
  \draw[thick,blue,smooth] plot coordinates {(2.3,0) (2.4,0.5) (2.5,1.2) (2.6,0.5) (2.7,0)};
  \draw[thick,red,smooth] plot coordinates {(3.0,0) (3.1,0.4) (3.2,1.5) (3.3,0.4) (3.4,0)};
  \node[below] at (2.5,-0.15) {\small original};
  \node[below] at (3.2,-0.15) {\small scattered};
""")

print("batch1 done")
