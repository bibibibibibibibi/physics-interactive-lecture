"""merge_batches.py - merge batch MinerU outputs into single md

Usage:
    python merge_batches.py                          # defaults to vol1
    python merge_batches.py -i output_vol2 -o physics_vol2_merged.md --img images_vol2
"""
import re, shutil, pathlib, sys, argparse

parser = argparse.ArgumentParser()
parser.add_argument("-i", "--input", default="output_vol1")
parser.add_argument("-o", "--output", default="physics_vol1_merged.md")
parser.add_argument("--img", default="images")
args = parser.parse_args()

batch_dir = pathlib.Path(args.input)
output_md = pathlib.Path(args.output)
output_img = pathlib.Path(args.img)

output_img.mkdir(exist_ok=True)

batches = sorted(
    [d for d in batch_dir.iterdir() if d.is_dir() and d.name.startswith("pages_")],
    key=lambda d: int(d.name.split("_")[1])
)

print(f"Found {len(batches)} batches in {batch_dir}")
img_count = 0
all_text = []

for batch in batches:
    print(f"  Merging: {batch.name}")
    md_files = list(batch.rglob("*.md"))
    if not md_files:
        continue
    md_file = md_files[0]
    text = md_file.read_text(encoding="utf-8")

    img_src = md_file.parent / "images"
    if img_src.is_dir():
        for img in img_src.iterdir():
            if img.is_file():
                new_name = f"{batch.name}_{img.name}"
                shutil.copy2(img, output_img / new_name)
                text = text.replace(f"images/{img.name}", f"{args.img}/{new_name}")
                img_count += 1

    all_text.append(text)

full = "\n\n".join(all_text)
output_md.write_text(full, encoding="utf-8")

size_kb = output_md.stat().st_size / 1024
print(f"\nDone! -> {output_md} ({size_kb:.0f} KB, {img_count} images)")
