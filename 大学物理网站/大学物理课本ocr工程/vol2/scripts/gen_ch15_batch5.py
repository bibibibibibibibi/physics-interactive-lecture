#!/usr/bin/env python3
"""Generate TikZ source for vol2 chapter 15 figures batch 5 (61-75)."""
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

# ---------- 61. stimulated emission ----------
write("pages_350_400_7d1c3c1d91430125b8ecf200254d6f6b301778223a872d06f7ebfc7d1a084d4c", r"""
  \fill[blue] (0.5,1.5) circle (5pt);
  \draw[->] (1.5,0) -- (1.5,3) node[above] {$E$};
  \draw[thick] (1.7,2.5) -- (3.2,2.5) node[right] {$E_2$};
  \draw[thick] (1.7,0.5) -- (3.2,0.5) node[right] {$E_1$};
  \draw[->,red,very thick] (0.2,2.8) -- (0.8,1.6);
  \draw[->,red,very thick] (0.8,1.4) -- (2.2,2.8);
  \draw[->,red,very thick] (2.0,2.5) -- (2.0,0.5);
  \node[above] at (0.2,2.95) {$h\nu$};
  \node[above] at (2.0,2.95) {$h\nu$};
""")

# ---------- 62. light amplification ----------
write("pages_350_400_a0a470988057c7d4c65d459541faca689e26873e20886a6f92bcbc6ba9e27ea4", r"""
  % active medium
  \draw[thick,fill=blue!10] (0,0) rectangle (5,2.5);
  \node at (2.5,1.25) {\small active medium};
  % incoming photon
  \draw[->,red,very thick] (-1.0,1.25) -- (0.2,1.25);
  % cascade
  \draw[->,red,very thick] (0.8,1.25) -- (1.8,1.25);
  \draw[->,red,very thick] (1.8,1.25) -- (2.8,1.25);
  \draw[->,red,very thick] (2.8,1.25) -- (3.8,1.25);
  \draw[->,red,very thick] (3.8,1.25) -- (5.0,1.25);
  \draw[->,red,very thick] (5.0,1.25) -- (6.2,1.25);
  % atoms symbolically
  \fill[blue] (1.0,0.5) circle (2pt);
  \fill[blue] (2.0,2.0) circle (2pt);
  \fill[blue] (3.0,0.5) circle (2pt);
  \fill[blue] (4.0,2.0) circle (2pt);
""")

# ---------- 63. normal population ----------
write("pages_350_400_b1d1ad7f9f837488a12db6ce13332ae69bcda7566511c8b6d1051a1c08923135", r"""
  \draw[->] (0,0) -- (0,3) node[above] {$E$};
  \draw[thick] (0.5,2.5) -- (2.0,2.5) node[right] {$E_2$};
  \draw[thick] (0.5,0.5) -- (2.0,0.5) node[right] {$E_1$};
  % population dots
  \foreach \x in {0.6,0.9,1.2,1.5,1.8} \fill[blue] (\x,0.4) circle (2pt);
  \foreach \x in {1.0,1.5} \fill[blue] (\x,2.6) circle (2pt);
  \node[right] at (2.2,1.5) {$N_1>N_2$};
""")

# ---------- 64. inverted population ----------
write("pages_350_400_3dfbb473be7d862622bff1ab2784b9865404f71c826ea8d92e40b2b5999b1d88", r"""
  \draw[->] (0,0) -- (0,3) node[above] {$E$};
  \draw[thick] (0.5,2.5) -- (2.0,2.5) node[right] {$E_2$};
  \draw[thick] (0.5,0.5) -- (2.0,0.5) node[right] {$E_1$};
  \foreach \x in {0.6,0.9,1.2,1.5,1.8} \fill[blue] (\x,2.6) circle (2pt);
  \foreach \x in {1.0,1.5} \fill[blue] (\x,0.4) circle (2pt);
  \node[right] at (2.2,1.5) {$N_2>N_1$};
""")

# ---------- 65. ruby Cr3+ energy levels ----------
write("pages_350_400_d1d2aa10b1cdce2e2243f98379596af03ff369966dd4dc66f767d00f0fa50b48", r"""
  \draw[->] (0,0) -- (0,4.5) node[above] {$E$};
  \draw[thick] (0.5,0.5) -- (2.5,0.5) node[right] {$^{4}A_2$ ground};
  \draw[thick] (0.5,3.2) -- (2.5,3.2) node[right] {$^{4}F_1$ pump band};
  \draw[thick] (0.5,3.8) -- (2.5,3.8) node[right] {$^{4}F_2$ pump band};
  \draw[thick] (0.5,2.2) -- (2.5,2.2) node[right] {$E$ metastable};
  \draw[->,red,thick] (1.5,3.2) -- (1.5,2.2);
  \draw[->,red,thick] (1.5,2.2) -- (1.5,0.5);
  \node[right] at (2.6,2.7) {\small non-radiative};
  \node[right] at (2.6,1.3) {$694.3\,\mathrm{nm}$};
  % pump arrows from ground
  \draw[->,blue,thick] (0.3,0.5) -- (0.3,3.2);
  \draw[->,blue,thick] (0.4,0.5) -- (0.4,3.8);
""")

# ---------- 66. optical resonator ----------
write("pages_350_400_1638ced991ea20d9ac8b5449cd0aa2dd749080506369b0b0e3188651cd065f4d", r"""
  % active medium
  \draw[thick,fill=blue!10] (1.0,0.8) rectangle (5.0,2.2);
  \node at (3.0,1.5) {\small active medium};
  % mirrors
  \draw[thick,fill=gray!50] (0.8,0.6) -- (0.8,2.4) arc (90:-90:0.2) -- cycle;
  \draw[thick,fill=gray!50] (5.2,0.6) -- (5.2,2.4) arc (90:270:0.2) -- cycle;
  % photons bouncing
  \draw[->,red,very thick] (1.2,1.5) -- (4.8,1.5);
  \draw[->,red,very thick] (4.8,1.1) -- (1.2,1.1);
  \draw[->,red,very thick] (5.0,1.5) -- (6.2,1.5);
""")

# ---------- 67. He-Ne laser tube ----------
write("pages_350_400_9b5dc805f9a64ab570659926058c4299a78eda9b20b6e73381640aaadb9d54e2", r"""
  % glass tube
  \draw[thick] (0,1) rectangle (6,2.5);
  % electrodes
  \draw[thick] (1.5,1) -- (1.5,0.5) -- (1.0,0.5);
  \draw[thick] (4.5,1) -- (4.5,0.5) -- (5.0,0.5);
  % gas
  \node at (3.0,1.75) {\small He--Ne mixture};
  % mirrors
  \draw[thick,fill=gray!50] (-0.1,0.9) -- (-0.1,2.6) arc (90:-90:0.15) -- cycle;
  \draw[thick,fill=gray!50] (6.1,0.9) -- (6.1,2.6) arc (90:270:0.15) -- cycle;
  % output beam
  \draw[->,red,very thick] (6.2,1.75) -- (7.2,1.75);
""")

# ---------- 68. He and Ne energy levels ----------
write("pages_350_400_39f08ee3717be50369c2375558c93c16a9bd3cc7f847bf7ce7131ef24d5b730c", r"""
  \draw[->] (0,0) -- (0,4.5) node[above] {$E$};
  % He levels
  \draw[thick] (0.5,0.5) -- (2.0,0.5) node[right] {\small He $1^1S$};
  \draw[thick] (0.5,3.0) -- (2.0,3.0) node[right] {\small He $2^1S$};
  \draw[->,blue,thick] (1.0,0.5) -- (1.0,3.0);
  % Ne levels
  \draw[thick] (3.5,0.2) -- (5.0,0.2) node[right] {\small Ne ground};
  \draw[thick] (3.5,2.9) -- (5.0,2.9) node[right] {\small Ne $3s_2$};
  \draw[thick] (3.5,1.3) -- (5.0,1.3) node[right] {\small Ne $2p_4$};
  \draw[->,red,thick] (4.2,2.9) -- (4.2,1.3);
  \draw[->,red,thick] (4.2,1.3) -- (4.2,0.2);
  % energy transfer arrow
  \draw[->,green!60!black,thick,dashed] (2.1,3.0) -- (3.4,2.9);
  \node[above] at (2.7,3.05) {\small transfer};
""")

# ---------- 69. ruby laser ----------
write("pages_350_400_83cf686c6019d0b93b416d59bb7005c60e17a8bc3844477fbe57c93ed0192274", r"""
  % ruby rod
  \draw[thick,fill=red!20] (2.5,1.0) rectangle (4.5,2.5);
  \node at (3.5,1.75) {\small ruby rod};
  % flash lamp helix around rod
  \draw[thick,decorate,decoration={coil,aspect=0.5,segment length=4pt,amplitude=5pt}] (1.8,1.0) -- (1.8,2.5);
  \draw[thick,decorate,decoration={coil,aspect=0.5,segment length=4pt,amplitude=5pt}] (5.2,1.0) -- (5.2,2.5);
  % mirrors
  \draw[thick,fill=gray!50] (2.3,1.0) -- (2.3,2.5) arc (90:270:0.15) -- cycle;
  \draw[thick,fill=gray!50] (4.7,1.0) -- (4.7,2.5) arc (90:-90:0.15) -- cycle;
  \draw[->,red,very thick] (4.8,1.75) -- (6.0,1.75);
""", extra_libs="decorations.pathmorphing")

# ---------- 70. two separated H atoms energy levels ----------
write("pages_350_400_7bbf18da02a478e61cfb9a65b68169b39f95f7ec2538713018eda73acee907d7", r"""
  % atom A and B far apart
  \fill[red] (0.5,1.5) circle (4pt);
  \node[below] at (0.5,1.35) {\small H$_A$};
  \draw[thick] (0.2,2.5) -- (0.8,2.5);
  \draw[thick] (0.2,0.5) -- (0.8,0.5);
  \fill[red] (4.5,1.5) circle (4pt);
  \node[below] at (4.5,1.35) {\small H$_B$};
  \draw[thick] (4.2,2.5) -- (4.8,2.5);
  \draw[thick] (4.2,0.5) -- (4.8,0.5);
  \draw[<->] (2.0,2.5) -- (3.0,2.5);
  \node[above] at (2.5,2.5) {large $R$};
  % same energy labels
  \node[right] at (0.85,2.5) {$E$};
  \node[right] at (0.85,0.5) {$E'$};
  \node[right] at (4.85,2.5) {$E$};
  \node[right] at (4.85,0.5) {$E'$};
""")

# ---------- 71. (a) H atoms approach: levels split ----------
write("pages_350_400_d0d9ee94054fe30c7afc66d8eb599155f232c3e56fcab75653e4317ff301e4e3", r"""
  % two nuclei at finite distance
  \fill[red] (1.0,1.5) circle (4pt);
  \fill[red] (4.0,1.5) circle (4pt);
  \draw[<->] (1.2,1.3) -- (3.8,1.3);
  \node[below] at (2.5,1.2) {$R$};
  % split levels
  \draw[thick,blue] (0.5,2.7) -- (1.5,2.9);
  \draw[thick,red] (0.5,2.3) -- (1.5,2.1);
  \draw[thick,blue] (3.5,2.9) -- (4.5,2.7);
  \draw[thick,red] (3.5,2.1) -- (4.5,2.3);
  \node[right] at (4.6,2.8) {$E_+$};
  \node[right] at (4.6,2.2) {$E_-$};
""")

# ---------- 72. blank placeholder: bonding/antibonding curves ----------
write("pages_350_400_0e4fdaaeba85421caf5f38d92eee5ea5b77b2f2a89ceddadb91532bcd5922092", r"""
  \draw[->] (-0.2,0) -- (5,0) node[right] {$R$};
  \draw[->] (0,-0.2) -- (0,3.2) node[above] {$E$};
  % bonding curve
  \draw[thick,blue,smooth] plot coordinates {
    (0.5,2.8) (1.0,2.0) (2.0,0.8) (3.0,1.2) (4.0,1.8)
  };
  % antibonding curve
  \draw[thick,red,smooth] plot coordinates {
    (0.5,0.5) (1.0,0.8) (2.0,2.2) (3.0,2.0) (4.0,1.9)
  };
  \node[blue] at (2.0,0.3) {bonding};
  \node[red] at (2.0,2.6) {antibonding};
""")

# ---------- 73. (c) molecular orbital energy levels ----------
write("pages_350_400_092bb0923822a86268852f7f92120394f7dc944a4320b212bd94c0f992bb9521", r"""
  \draw[->] (0,0) -- (0,4) node[above] {$E$};
  % separated atom levels
  \draw[thick] (0.5,1.0) -- (1.5,1.0) node[right] {$1s$};
  \draw[thick] (0.5,3.0) -- (1.5,3.0) node[right] {$1s$};
  % molecular levels
  \draw[thick,blue] (3.0,0.8) -- (4.0,0.8) node[right] {$\sigma^*_{1s}$};
  \draw[thick,blue] (3.0,3.2) -- (4.0,3.2) node[right] {$\sigma_{1s}$};
  \draw[->,red,thick] (1.0,1.0) -- (3.5,0.8);
  \draw[->,red,thick] (1.0,3.0) -- (3.5,3.2);
""")

# ---------- 74. crystal energy bands ----------
write("pages_350_400_68305c61749df4761fbda832769fd84767a23e3f50ac29678f70fedf7d8060db", r"""
  % left: isolated atoms
  \draw[->] (0,0) -- (0,4) node[above] {$E$};
  \foreach \x in {0.5,1.5,2.5} {
    \draw[thick] (\x,1.0) -- (\x+0.3,1.0);
    \draw[thick] (\x,2.5) -- (\x+0.3,2.5);
  }
  \node[below] at (1.5,-0.2) {isolated atoms};
  % arrow
  \draw[->,very thick] (3.2,2.0) -- (4.2,2.0);
  \node[above] at (3.7,2.0) {closer};
  % right: bands
  \draw[->] (4.5,0) -- (4.5,4) node[above] {$E$};
  \fill[blue!20] (5.0,0.7) rectangle (7.0,1.3);
  \fill[red!20] (5.0,2.2) rectangle (7.0,2.8);
  \node at (6.0,1.0) {valence band};
  \node at (6.0,2.5) {conduction band};
  \draw[dashed] (5.0,1.55) -- (7.0,1.55);
  \node[right] at (7.1,1.55) {$E_g$};
""")

# ---------- 75. blank placeholder: band gap arrow ----------
write("pages_350_400_14ff3039f05d3ca11975a0f16efdd52718f1b8c8db7611ec12902d07f6beb29d", r"""
  \draw[->] (0,0) -- (0,3) node[above] {$E$};
  \fill[blue!20] (0.5,0.3) rectangle (2.5,0.8);
  \fill[red!20] (0.5,2.0) rectangle (2.5,2.5);
  \draw[<->] (2.7,0.8) -- (2.7,2.0);
  \node[right] at (2.8,1.4) {$E_g$};
  \node at (1.5,0.55) {VB};
  \node at (1.5,2.25) {CB};
""")

print("batch5 done")
