#!/usr/bin/env python3
"""Generate TikZ source for vol2 chapter 15 figures batch 2 (18-30)."""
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

def sin_pts(x0, x1, y0, A, cycles, n=60):
    pts = []
    for i in range(n+1):
        x = x0 + (x1-x0)*i/n
        y = y0 + A*math.sin(2*math.pi*cycles*i/n)
        pts.append(f"({x:.2f},{y:.2f})")
    return " ".join(pts)

def ring_wave(R, A, m, n=200):
    pts = []
    for i in range(n+1):
        theta = 2*math.pi*i/n
        r = R + A*math.sin(m*theta)
        x = r*math.cos(theta)
        y = r*math.sin(theta)
        pts.append(f"({x:.3f},{y:.3f})")
    return " ".join(pts)

# ---------- 18. photon-electron collision momentum ----------
write("pages_300_350_51b05e518d094e686b68e95d082101a740d90677d830bffe8e0d96a40f80fcc0", r"""
  % incident photon
  \draw[->,red,very thick] (0,0) -- (2.5,0) node[midway,above] {$h\nu_0$};
  % electron (bound weakly)
  \fill[blue] (3,0) circle (5pt);
  \node[below] at (3,-0.25) {$e^-$};
  % scattered photon
  \draw[->,red,very thick] (3,0) -- (5,1.5) node[midway,above,sloped] {$h\nu$};
  % recoil electron
  \draw[->,blue,very thick] (3,0) -- (5,-1.0) node[midway,below,sloped] {$\vec p_e$};
  % momentum-change vector
  \draw[->,green!60!black,thick,dashed] (2.5,0) -- (5,1.5) node[midway,above,sloped] {$\Delta\vec p$};
  \draw (3.4,0) arc (0:35:0.4);
  \node at (3.7,0.22) {$\theta$};
""")

# ---------- 19. Balmer series ----------
write("pages_300_350_0f0753aba5265d309764c09119ea61613c08e979ae0f2721dfc710caec2cf78d", r"""
  % spectral scale
  \draw[->] (0,0) -- (7.5,0) node[right] {$\lambda/\mathrm{nm}$};
  \foreach \x/\l in {2.0/400,3.0/500,4.0/600,5.0/700,6.0/800} {
    \draw (\x,0.1) -- (\x,-0.1) node[below] {\l};
  }
  % Balmer lines
  \draw[line width=1.2pt,red] (5.56,0.3) -- (5.56,1.2);
  \draw[line width=1.2pt,cyan] (4.86,0.3) -- (4.86,1.2);
  \draw[line width=1.2pt,blue] (4.34,0.3) -- (4.34,1.2);
  \draw[line width=1.2pt,violet] (4.10,0.3) -- (4.10,1.2);
  \node at (5.56,1.5) {\small H$\alpha$};
  \node at (4.86,1.5) {\small H$\beta$};
  \node at (4.34,1.5) {\small H$\gamma$};
  \node at (4.10,1.5) {\small H$\delta$};
  % energy-level inset
  \draw[->] (0.5,2.5) -- (0.5,4.2) node[above] {$E$};
  \draw[thick] (0.8,4.0) -- (2.2,4.0) node[right] {$n=3,4,5$};
  \draw[thick] (0.8,2.7) -- (2.2,2.7) node[right] {$n=2$};
  \draw[->,red] (1.5,4.0) -- (1.5,2.7);
""")

# ---------- 20. Rutherford alpha scattering apparatus ----------
write("pages_300_350_0f910968b91964fc71b772c458e014b0f0691d74175fef45f048bea38ef64d34", r"""
  % alpha source
  \draw[thick,fill=gray!30] (0,1.5) circle (0.5);
  \node at (0,1.5) {\small $\alpha$};
  % lead collimator
  \draw[thick,fill=black!80] (1.3,1.0) rectangle (1.6,2.0);
  \draw[thick,fill=black!80] (1.3,1.35) rectangle (1.6,1.65);
  % gold foil vertical
  \draw[pattern=north east lines, pattern color=gray] (3,0.5) rectangle (3.2,2.5);
  \node[below] at (3.1,0.4) {\small Au foil};
  % scattered alpha to detector
  \draw[->,blue,very thick] (3.3,1.5) -- (5.5,2.8);
  % detector on rotatable arm
  \draw[thick] (5.2,2.5) -- (6.0,3.1);
  \draw[thick,fill=black] (5.95,3.05) rectangle (6.4,3.45);
  \node at (6.2,3.7) {\small detector};
  % microscope maybe
  \draw (6.2,3.25) -- (6.8,3.6);
  \draw[thick] (6.7,3.5) -- (7.2,3.8);
""", extra_libs="patterns")

# ---------- 21. Rutherford scattering trajectories (b) ----------
write("pages_300_350_5608a1fac3f96b2139733da7946d83899a3e13317300e473db90c71e3c6dcc03", r"""
  % nucleus
  \fill[red] (3,1.5) circle (6pt);
  \node[below] at (3,1.35) {$+Ze$};
  % incoming alphas (left)
  \foreach \y in {0.5,1.0,1.5,2.0,2.5} {
    \draw[->,blue] (0,\y) -- (1.8,\y);
  }
  % trajectories bending around nucleus
  \draw[blue,smooth,thick] plot coordinates {
    (1.8,2.5) (2.3,2.35) (2.8,1.9) (3.4,1.5) (3.9,1.1) (4.5,0.7) (5.5,0.3)
  };
  \draw[blue,smooth,thick] plot coordinates {
    (1.8,2.0) (2.3,1.85) (2.7,1.6) (3.2,1.5) (3.7,1.4) (4.3,1.2) (5.5,0.9)
  };
  \draw[blue,smooth,thick] plot coordinates {
    (1.8,1.5) (2.3,1.5) (2.8,1.5) (3.9,1.5) (4.9,1.5) (5.5,1.5)
  };
  \draw[blue,smooth,thick] plot coordinates {
    (1.8,1.0) (2.3,1.05) (2.7,1.2) (3.2,1.5) (3.7,1.8) (4.3,2.1) (5.5,2.6)
  };
  \draw[blue,smooth,thick] plot coordinates {
    (1.8,0.5) (2.3,0.75) (2.8,1.1) (3.4,1.5) (3.9,1.9) (4.5,2.3) (5.5,2.9)
  };
""")

# ---------- 22. Rutherford scattering close-up / impact parameter ----------
write("pages_350_400_78c91a265bd9012cde1bf81e2f7b115c001f6eff78f11588c6ce4c09086ab095", r"""
  % nucleus at origin
  \fill[red] (0,0) circle (6pt);
  \node[below right] at (0.1,-0.1) {$+Ze$};
  % hyperbolic trajectory (upper branch)
  \draw[blue,thick,smooth] plot coordinates {
    (-3.5,2.2) (-2.5,1.6) (-1.5,1.0) (-0.7,0.55) (0.1,0.1) (1.0,-0.2) (2.2,-0.5) (3.5,-0.8)
  };
  % asymptotes dashed
  \draw[dashed,gray] (-3.5,1.6) -- (3.5,-1.0);
  % impact parameter b
  \draw[dashed] (0,0) -- (-1.8,0.9);
  \node at (-1.0,0.9) {$b$};
  % scattering angle theta
  \draw (2.5,-0.55) arc (170:130:0.6);
  \node at (2.0,-0.4) {$\theta$};
  % incoming arrow
  \draw[->,blue,thick] (-3.2,2.0) -- (-2.4,1.5);
  % outgoing arrow
  \draw[->,blue,thick] (2.6,-0.58) -- (3.4,-0.78);
""")

# ---------- 23. Bohr hydrogen atom ----------
write("pages_350_400_4048dcf3d0fd5eda3079890cc646e5b333aefba0cffcba657630a61ab542d5c2", r"""
  % nucleus
  \fill[red] (3,1.5) circle (8pt);
  \node[below] at (3,1.35) {$+e$};
  % orbits
  \draw[thick,blue] (3,1.5) circle (1.0);
  \draw[thick,blue] (3,1.5) circle (1.8);
  \draw[thick,blue] (3,1.5) circle (2.6);
  \node[right] at (4.05,1.5) {$n=1$};
  \node[right] at (4.85,1.5) {$n=2$};
  \node[right] at (5.65,1.5) {$n=3$};
  % electron on n=3
  \fill[green!60!black] (3,4.1) circle (3pt);
  \node[above] at (3,4.1) {$e^-$};
  % transition arrow
  \draw[->,red,thick] (3,3.9) -- (3,2.7);
""")

# ---------- 24. Classical hydrogen atom electron spirals in ----------
write("pages_350_400_0ae370b1ef438b60262d7930358d42f0f92eb3a54fcb7ff9bd7ea212f690da65", r"""
  % nucleus
  \fill[red] (3,1.5) circle (6pt);
  \node[below] at (3,1.3) {$+e$};
  % spiral inward
  \draw[thick,blue,smooth] plot coordinates {
    (0.5,1.5) (0.8,2.2) (1.4,2.6) (2.2,2.4) (2.8,1.8) (3.1,1.2) (2.9,0.8) (2.6,0.6) (2.4,0.5)
  };
  \draw[->,blue,thick] (0.7,2.0) -- (0.9,2.15);
  % emitted wave arrows
  \draw[->,red] (1.8,2.6) -- (1.0,3.1);
  \draw[->,red] (2.2,2.5) -- (1.9,3.2);
  \draw[->,red] (2.7,1.9) -- (2.6,2.8);
  \node[right] at (3.8,2.5) {\small radiation};
""")

# ---------- 25. Bohr orbital sizes ----------
write("pages_350_400_94dd0bc90376a0391910c984ab7322fd31c5730e1bce4ef873fbbf43c64dd01f", r"""
  % concentric circles labelled a0, 4a0, 9a0, 16a0
  \fill[red] (0,0) circle (5pt);
  \node[below left] at (-0.1,-0.1) {$+e$};
  \foreach \r/\n/\lab in {1.0/1/a_0, 2.0/2/4a_0, 3.0/3/9a_0, 4.0/4/16a_0} {
    \draw[thick,blue] (0,0) circle (\r);
    \node[right] at (\r,0) {$\lab$};
  }
""")

# ---------- 26. Franck-Hertz apparatus ----------
write("pages_350_400_688d5a3b4544fd718f77ab473e85fafd281a474e3a9609d600a29128fee2828d", r"""
  % glass tube envelope
  \draw[thick] (0,1) rectangle (6,3);
  % cathode K with heater
  \draw[thick,decorate,decoration={coil,aspect=0.5,segment length=3pt,amplitude=2.5pt}] (0.6,1.3) -- (0.6,2.7);
  \draw[thick] (0.8,1.5) -- (0.8,2.5);
  \node[left] at (0.5,2.0) {\small K};
  % grid G
  \draw[thick] (2.5,1.5) -- (2.5,2.5);
  \foreach \y in {1.6,1.9,2.2,2.4} \draw (2.5,\y) -- (2.7,\y);
  \node[above] at (2.6,2.5) {\small G};
  % anode A
  \draw[thick] (4.5,1.5) -- (4.5,2.5);
  \node[above] at (4.5,2.5) {\small A};
  % electrons
  \draw[->,blue,thick] (1.0,2.0) -- (2.3,2.0);
  \draw[->,blue,thick] (2.8,2.0) -- (4.3,2.0);
  % circuit
  \draw[thick] (4.5,1.5) -- (6.5,1.5) -- (6.5,0.3) -- (5.5,0.3);
  \draw[thick] (0.8,1.5) -- (-0.5,1.5) -- (-0.5,0.3) -- (0.5,0.3);
  % ammeter and voltmeter
  \draw[thick] (1.0,0.1) rectangle (1.8,0.5) node[midway] {\small A};
  \draw[thick] (2.2,0.1) rectangle (3.0,0.5) node[midway] {\small V};
  \draw[thick] (1.4,0.3) -- (1.4,-0.2) -- (5.5,-0.2) -- (5.5,0.3);
  % variable source
  \draw[thick] (5.0,-0.4) circle (0.2);
  \draw (5.0,-0.4) -- (4.85,-0.55);
""", extra_libs="decorations.pathmorphing")

# ---------- 27. Franck-Hertz I-U curve ----------
write("pages_350_400_ac34a585394818426e6274034eb87fbebeeed725dcb274f34a26e233c008f26b", r"""
  \draw[->] (-0.2,0) -- (6,0) node[right] {$U/\mathrm{V}$};
  \draw[->] (0,-0.2) -- (0,3.5) node[above] {$I$};
  % sawtooth-like curve
  \draw[thick,blue,smooth] plot coordinates {
    (0,0.1) (0.8,0.6) (1.3,0.9) (1.6,0.4)
    (2.2,0.8) (2.9,1.4) (3.3,0.5)
    (3.9,1.0) (4.6,1.9) (5.0,0.6)
    (5.4,1.2) (5.8,2.2)
  };
  % peaks and threshold
  \draw[dashed] (1.6,0.4) -- (1.6,-0.2);
  \draw[dashed] (3.3,0.5) -- (3.3,-0.2);
  \draw[dashed] (5.0,0.6) -- (5.0,-0.2);
  \node[below] at (1.6,-0.25) {$4.9$};
  \node[below] at (3.3,-0.25) {$9.8$};
  \node[below] at (5.0,-0.25) {$14.7$};
""")

# ---------- 28. blank / narrow vertical placeholder ----------
write("pages_350_400_60980f8102ef494d82dd5d4b45da11081afbfcacf8828fa5f6c1acae9c4e73c8", r"""
  % small vertical energy-level transition placeholder
  \draw[->] (0,-0.5) -- (0,2.5) node[above] {$E$};
  \draw[thick] (-0.5,2.0) -- (0.5,2.0) node[right] {$E_2$};
  \draw[thick] (-0.5,0.5) -- (0.5,0.5) node[right] {$E_1$};
  \draw[->,red,thick] (0,2.0) -- (0,0.5);
""", width="3cm", height="4cm")

# ---------- 29. Standing wave condition ----------
write("pages_350_400_e8f08f4286378f84948c4e66238730d2dc851f8f1ecc9416c15ae2e295894a1e", r"""
  % string fixed at both ends, n=1,2,3 standing waves
  \draw[thick] (0,2.5) -- (0,3.5);
  \draw[thick] (5,2.5) -- (5,3.5);
  \draw[thick] (0,2.7) -- (5,2.7);
  \draw[thick,blue,smooth] plot coordinates {(0,2.7) (1.25,3.6) (2.5,2.7) (3.75,1.8) (5,2.7)};
  \node[below] at (2.5,1.6) {$n=1$};
  
  \draw[thick] (0,0.5) -- (0,1.5);
  \draw[thick] (5,0.5) -- (5,1.5);
  \draw[thick] (0,0.7) -- (5,0.7);
  \draw[thick,blue,smooth] plot coordinates {(0,0.7) (1.25,1.6) (2.5,0.7) (3.75,-0.2) (5,0.7)};
  \draw[thick,red,smooth] plot coordinates {(0,0.7) (1.25,-0.2) (2.5,0.7) (3.75,1.6) (5,0.7)};
  \node[below] at (2.5,-0.4) {$n=2$};
  
  \draw[thick] (0,-1.5) -- (0,-0.5);
  \draw[thick] (5,-1.5) -- (5,-0.5);
  \draw[thick] (0,-1.3) -- (5,-1.3);
  \draw[thick,blue,smooth] plot coordinates {(0,-1.3) (0.83,-0.4) (1.67,-1.3) (2.5,-2.2) (3.33,-1.3) (4.17,-0.4) (5,-1.3)};
  \node[below] at (2.5,-2.4) {$n=3$};
""")

# ---------- 30. Circumference = 4 wavelengths ----------
pts_ring = ring_wave(1.6, 0.35, 4, n=200)
write("pages_350_400_dd8cb2fa0e2ec6af1c140b2d35d038cf393bcec0ef9d7be9f8d31091eb2ce98d", r"""
  % circle showing 4 wavelengths around circumference
  \draw[thick,dashed,gray] (0,0) circle (1.6);
  \draw[thick,blue,smooth] plot coordinates {""" + pts_ring + r"""};
  \draw[->] (0,0) -- (1.6,0) node[midway,below] {$r$};
  \node at (0,-2.3) {$2\pi r = 4\lambda$};
""")

print("batch2 done")
