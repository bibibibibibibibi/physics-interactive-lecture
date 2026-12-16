import os, glob, re

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FIG_SRC = os.path.join(BASE, "figures_src")
OUT = os.path.join(BASE, "chapters_vol2", "figures")

stems = [l.strip() for l in open(os.path.join(BASE, "scripts", "stems_ch10.txt")) if l.strip()]
img_stems = set(os.path.basename(p)[:-4] for p in glob.glob(os.path.join(BASE, "images_vol2", "pages_50_100_*.jpg")))
tex_stems = set(os.path.basename(p)[:-4] for p in glob.glob(os.path.join(FIG_SRC, "pages_50_100_*.tex")))

print("stems:", len(stems), "image stems:", len(img_stems), "tex stems:", len(tex_stems))
miss = [s for s in stems if s not in img_stems]
print("stems not matching an original image hash:", miss)
miss2 = [s for s in stems if s not in tex_stems]
print("stems missing a .tex:", miss2)

nopdf = [s for s in stems if not os.path.exists(os.path.join(OUT, s + ".pdf"))]
nopng = [s for s in stems if not os.path.exists(os.path.join(OUT, s + ".png"))]
print("missing pdf:", len(nopdf), "missing png:", len(nopng))

blank = [s for s in stems if os.path.getsize(os.path.join(OUT, s + ".pdf")) < 3000]
print("suspiciously small pdf (<3kB):", blank)

han = re.compile(r"[一-鿿]")
bad = []
for s in stems:
    t = open(os.path.join(FIG_SRC, s + ".tex"), encoding="utf-8").read()
    if han.search(t):
        bad.append(s)
print("tex files containing Chinese:", bad)

ok = not (miss or miss2 or nopdf or nopng or blank or bad)
print("RESULT:", "ALL OK" if ok else "ISSUES FOUND")
