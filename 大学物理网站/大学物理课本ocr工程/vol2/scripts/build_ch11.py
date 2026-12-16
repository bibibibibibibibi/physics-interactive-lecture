#!/usr/bin/env python3
# Compile only the 35 Ch.11 figures to chapters_vol2/figures (pdf+png).
# Writes aux/log/pdf/png all into the output dir; does NOT delete anything.
import os, subprocess, glob, shutil, sys

BASE = "/Users/xm/Desktop/大学物理课本ocr工程/vol2"
SRC = os.path.join(BASE, "figures_src")
OUT = os.path.join(BASE, "chapters_vol2", "figures")
os.makedirs(OUT, exist_ok=True)

TEXBIN = "/Library/TeX/texbin/pdflatex"
DPI = 150

# the 35 new hashes (in order)
NAMES = [
"pages_100_150_029acb83ca2886de03cd974c01a50b8997bcdf635dc086abb7389323d67e1260",
"pages_100_150_8c07a8ce8d455bac264368fe48bcb4a3b21cf815b6bb43912de5b2a8c8afc0bc",
"pages_100_150_7443fcc7432631c7d3065550a6422b48f15f7ddc4c4e67e1568ff9c5107defb6",
"pages_100_150_fd6117716bdffb7b6ca17469856795dcdfbd0c63009bfa8a0edb037f8fc92e95",
"pages_100_150_3fc9a0db2e4134ac2096f18370ed23603426bb8063f1f8f9dd01a59898f2362f",
"pages_100_150_8111229985bbbf97139cd0264090da298a9dbdbea4e3fb7961e6ede6959f93de",
"pages_100_150_59c311e5929c0061e3d9b06aea3ad78630763444dd86062fcc1ae4a5d9aa1abe",
"pages_100_150_85b8ba22de1ebfe199df5bb257f3724739779aeaaa461c393bd6034ac3393215",
"pages_100_150_a168baba0b3c2dd18ef1cd53ae8d96807c5ecfce25e54af1cd2678dbde765550",
"pages_100_150_afe193d09f8732b6cc40d64f3bae10d5ce67b3ff158bb074dc3257b2b2eef24e",
"pages_100_150_c229fb37d845b894ea1219e9b70644e860dd08ba2a5dc519fa68492525b7faf7",
"pages_100_150_eb268b64ce4fa32532a8ca9f10f63d0dfb8c1277e4095d42eb870c972df52b66",
"pages_100_150_35102ed84c77f36b38fd02121e29e2f8d4ec9d60b5952de35d6d514fbfae964c",
"pages_100_150_5b19a2d92351c713d4ad80d1b8fdaf7c8e11815130cb0113f020d5d2480b0aac",
"pages_100_150_3c0b3078ccd8af889bfd4447f8686b35826c208740f831db9216687d21e37a02",
"pages_100_150_82beb5523f4fa1899b088ab5586ba04d4552f9de45111025062051d8f38d1245",
"pages_100_150_f56426070d47be50a170d61b05d9f3259680687981736a4aea82527c3cd7d7ad",
"pages_100_150_10411317a415670084df0107c72e309a62e7454337153e94b0523f5dd24a2466",
"pages_100_150_ebe65a8e8e29c1e3398c85e6e8abad159f8eacc4f0ffd921f8c3e87e8f5c794e",
"pages_100_150_01289ea7a1914ea8d903669c4b4b006bb4c1c7d2ae90c36253dd5d486323e348",
"pages_100_150_b52ecc0a898f10836dce0e7d9e86a5a63806af97936a7291397f30f9e2a14958",
"pages_100_150_8b446ebc26fdd6cb064bf781a5bf6ec9675f872ce359ae3119d5033f3328110a",
"pages_100_150_f6e4bce6a0763398ffff8f3da8628c82957797cd5770f0858a48db83be40cdcb",
"pages_100_150_dd6675a6feff124794afd00e418ee986add506b09bb8a24cc342027ff72450c6",
"pages_100_150_dad1f5760069d3a3ee23623e822c9e620f2c64c32bf9a370dd78af728cb8d26c",
"pages_100_150_85fc38d7eaa5a8dd79be10e255af618aea6cd4a634b0aa2acb906c130b19298f",
"pages_100_150_94b93977166dcaca43a22771331b45f7e0493c1802b474d01ec8614475313f41",
"pages_100_150_1226288ed6bbe13a3481aa13a6b3a5ae75a74cae254c915cb39be1ea55e25115",
"pages_100_150_eceaf26c703a3c89d379668eb38f5f06e6dc81cdba9f700e334c9d811285da84",
"pages_100_150_f62fd8ce9cf0b162fb634842b715557348d196a42f3955db408603eb3a0bffed",
"pages_100_150_9e32b3ff292a2be6e9626121ab363ecc3f478cc6e4ad70a82544faaf5080045c",
"pages_100_150_408856cd3dabd58c8411d919924ab9ef6b97056f521411f8bb12330a89d55f9f",
"pages_100_150_4e8ab815fad8346ee3dcee15e4e0ec088b798a563d08d743fd6faebf7bf35d91",
"pages_100_150_3542099e3124685d5640895733164732e24c7e2fe04c2a4f6a5d864eaddf8860",
"pages_100_150_9dd796bb02f9955b4cc6e630bb6a79427af6e999c4e54ff5abe3598f72e2d296",
]

ok = fail = 0
for name in NAMES:
    tex = os.path.join(SRC, name + ".tex")
    if not os.path.exists(tex):
        print("SKIP (no tex)", name); continue
    env = os.environ.copy()
    env["TEXINPUTS"] = f"{SRC}:" + env.get("TEXINPUTS", "")
    r = subprocess.run([TEXBIN, "-interaction=nonstopmode", "-halt-on-error",
                        "-output-directory", OUT, tex],
                       capture_output=True, text=True, timeout=60, env=env)
    pdf = os.path.join(OUT, name + ".pdf")
    if r.returncode != 0 or not os.path.exists(pdf):
        print(f"  FAIL {name}: rc={r.returncode}")
        log = os.path.join(OUT, name + ".log")
        if os.path.exists(log):
            with open(log, errors="replace") as lf:
                lines = [l for l in lf if "!" in l or "Error" in l][-8:]
                if lines: print("   ", "".join(lines)[-400:])
        fail += 1; continue
    # rasterize
    png = os.path.join(OUT, name + ".png")
    try:
        import fitz
        doc = fitz.open(pdf); page = doc[0]
        pix = page.get_pixmap(matrix=fitz.Matrix(DPI/72, DPI/72))
        pix.save(png); doc.close()
        W,H = pix.width, pix.height
    except Exception as e:
        png2 = os.path.join(OUT, name + "-1.png")
        subprocess.run(["pdftoppm","-png","-r",str(DPI),pdf,os.path.join(OUT,name)], check=True)
        if os.path.exists(png2): os.rename(png2, png)
        W,H = 0,0
    print(f"  OK   {name}  ({os.path.getsize(pdf)}B pdf, {W}x{H} png)")
    ok += 1

print(f"\nDone: {ok} built, {fail} failed")
